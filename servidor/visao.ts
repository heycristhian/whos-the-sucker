// Monta a "foto" que cada aparelho recebe: só o que ele pode ver agora.
// É o guardião do segredo (constituição, Princípio IV). Regras do que pode sair e quando:
// specs/001-partida-basica/contracts/mensagens.md, seção "O que nunca sai antes da hora".
//
// Função pura: recebe a sala, quem pediu e a hora, e devolve um objeto novo.
// Nunca devolve tokens nem referências para os objetos internos da sala.
// Cada fase lista seus campos um a um, de propósito: nada entra na foto sem ser escrito aqui.
import type {
  Colocado,
  Foto,
  FotoRevelacao,
  JogadorVisivel,
  LinhaPlacar,
  PerguntaVisivel,
  Voce,
} from "../compartilhado/mensagens.ts";
import { MAX_JOGADORES, MIN_JOGADORES } from "../compartilhado/mensagens.ts";
import { criterioAplicado } from "../compartilhado/regras.ts";
import type { Rodada, Sala } from "./salas.ts";

export function montarFoto(sala: Sala, token: string, agora: number): Foto {
  const jogador = sala.jogadores.find((j) => j.token === token) ?? null;
  const anfitriao = token === sala.anfitriaoToken;

  // Campos que todas as fases têm.
  const voce: Voce = { anfitriao, espectador: anfitriao && !jogador, id: jogador?.id ?? null };
  const jogadores: JogadorVisivel[] = sala.jogadores.map((j) => ({ id: j.id, apelido: j.apelido, boneco: j.boneco }));
  const base = { codigo: sala.codigo, config: { ...sala.config }, voce, jogadores };

  if (sala.fase === "lobby") {
    // Começar exige de 4 a 16 jogadores; o anfitrião espectador não conta (FR-007).
    const total = sala.jogadores.length;
    return { ...base, fase: "lobby", podeComecar: total >= MIN_JOGADORES && total <= MAX_JOGADORES };
  }

  if (sala.fase === "fim") return { ...base, fase: "fim", ...classificacaoFinal(sala) };

  // Daqui para baixo a partida está numa rodada.
  const rodada = sala.rodada;
  if (!rodada) throw new Error(`A fase "${sala.fase}" precisa de uma rodada.`);
  const pergunta = perguntaSemResposta(rodada);
  if (sala.fase === "placar") return { ...base, fase: "placar", pergunta, linhas: linhasDoPlacar(sala) };
  const meuId = jogador?.id;
  const seuChute = meuId === undefined ? null : (rodada.chutes.get(meuId) ?? null);

  switch (sala.fase) {
    case "chute":
      return {
        ...base,
        fase: "chute",
        numeroRodada: sala.numeroRodada,
        totalRodadas: sala.config.rodadas,
        pergunta,
        restanteMs: rodada.restanteAoEncerrar ?? Math.max(0, rodada.prazo - agora),
        quemChutou: [...rodada.chutes.keys()], // só quem, nunca quanto
        seuChute,
        encerramento: sala.encerramentoChute,
      };

    case "votacao":
      return {
        ...base,
        fase: "votacao",
        pergunta,
        // Só os valores, ordenados por valor: a ordem não pode lembrar quem chutou.
        chutes: [...rodada.chutes.values()].sort((a, b) => a - b),
        quemFalta: sala.jogadores.filter((j) => !rodada.votos.has(j.id)).map((j) => j.id),
        seuChute,
        seuVoto: meuId === undefined ? null : (rodada.votos.get(meuId) ?? null),
      };

    case "revelacao":
      return { ...base, fase: "revelacao", ...revelacao(sala, rodada, pergunta) };

    case "trouxa": {
      const trouxas = (rodada.resultado?.trouxas ?? []).map((id) => ({
        id,
        chute: rodada.chutes.get(id)!,
        // Só os eleitores dos trouxas; em quem os outros votaram continua em segredo.
        votantes: [...rodada.votos].filter(([, alvo]) => alvo === id).map(([quem]) => quem),
      }));
      return { ...base, fase: "trouxa", ...revelacao(sala, rodada, pergunta), trouxas };
    }
  }
}

function perguntaSemResposta(rodada: Rodada): PerguntaVisivel {
  const { texto, unidade, ano } = rodada.pergunta;
  return { texto, unidade, ano };
}

/** Campos da revelação, repetidos na fase do trouxa. Os votos aparecem só como contagem. */
function revelacao(sala: Sala, rodada: Rodada, pergunta: PerguntaVisivel): Omit<FotoRevelacao, "fase" | "codigo" | "config" | "voce" | "jogadores"> {
  const contagemVotos: Record<number, number> = {};
  for (const alvo of rodada.votos.values()) contagemVotos[alvo] = (contagemVotos[alvo] ?? 0) + 1;
  return {
    pergunta,
    contagemVotos,
    respostaCerta: rodada.pergunta.certa,
    criterioAplicado: criterioAplicado(rodada.pergunta, sala.config.criterio),
    semChutes: rodada.chutes.size === 0,
    ehUltimaRodada: sala.numeroRodada >= sala.config.rodadas,
  };
}

/** Posição de cada um: 1 + quantos têm mais pontos. Empatados dividem a posição. */
function posicoes(sala: Sala): Colocado[] {
  return sala.jogadores
    .map((j) => ({ id: j.id, pontos: j.pontos }))
    .map((j, _, todos) => ({ ...j, posicao: 1 + todos.filter((o) => o.pontos > j.pontos).length }))
    .sort((a, b) => a.posicao - b.posicao || a.id - b.id);
}

function linhasDoPlacar(sala: Sala): LinhaPlacar[] {
  const rodada = sala.rodada;
  return posicoes(sala).map(({ id, posicao, pontos }) => ({
    id,
    posicao,
    pontos,
    chute: rodada?.chutes.get(id) ?? null,
    motivos: (rodada?.resultado?.ganhos.get(id) ?? []).map((m) => ({ ...m })),
  }));
}

// O pódio com os prêmios é completado na história do fim da partida (tasks.md T038 e T039).
function classificacaoFinal(sala: Sala): { podio: Colocado[]; demais: Colocado[]; premios: [] } {
  const todos = posicoes(sala);
  return { podio: todos.filter((c) => c.posicao <= 3), demais: todos.filter((c) => c.posicao > 3), premios: [] };
}
