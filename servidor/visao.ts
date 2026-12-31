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
  FotoDuelo,
  FotoFim,
  FotoRevelacao,
  JogadorVisivel,
  LinhaDistancia,
  LinhaPlacar,
  PerguntaVisivel,
  Voce,
} from "../compartilhado/mensagens.ts";
import { CHUTES_VISIVEIS_DUELO, MAX_JOGADORES, MIN_JOGADORES } from "../compartilhado/mensagens.ts";
import { classificar, criterioAplicado, posicoesPorDistancia, premios } from "../compartilhado/regras.ts";
import { conectados } from "./presenca.ts";
import type { Duelo, Rodada, Sala } from "./salas.ts";

export function montarFoto(sala: Sala, token: string, agora: number): Foto {
  const jogador = sala.jogadores.find((j) => j.token === token) ?? null;
  const anfitriao = token === sala.anfitriaoToken;
  const espectador = sala.espectadores.find((e) => e.token === token) ?? null;
  const aguardando = jogador?.situacao === "aguardando";

  // Campos que todas as fases têm.
  const voce: Voce = {
    anfitriao,
    // Todo aparelho que não é jogador na mesa vê a tela de espectador (parte 2).
    espectador: !jogador || aguardando,
    id: jogador?.id ?? null,
    atrasado: espectador?.atrasado ?? false,
    aguardando,
  };
  const jogadores: JogadorVisivel[] = sala.jogadores.map((j) => ({
    id: j.id,
    apelido: j.apelido,
    boneco: j.boneco,
    situacao: j.situacao,
    // Só a versão: a imagem viaja à parte, uma vez por aparelho (parte 5, research.md §1).
    foto: j.foto ? j.versaoFoto : null,
  }));
  const base = {
    codigo: sala.codigo,
    config: { ...sala.config },
    voce,
    jogadores,
    anfitriaoId: sala.jogadores.find((j) => j.token === sala.anfitriaoToken)?.id ?? null,
    pausa: sala.pausa ? { quem: [...sala.pendentes], esperando: sala.pausa.esperando } : null,
    // Pedidos de volta por outro aparelho: só o anfitrião vê, e só quando há algum (parte 2, US5).
    ...(anfitriao && sala.pedidosVolta.length > 0
      ? { pedidosVolta: sala.pedidosVolta.map(({ pedido, id }) => ({ pedido, id })) }
      : {}),
  };

  if (sala.fase === "lobby") {
    // Começar exige de 4 a 16 jogadores na mesa; o anfitrião espectador não conta (FR-007).
    // Quem está fora (saiu da partida parada) some da lista do lobby (parte 2, FR-006).
    // Parte 8: só os conectados contam; o caído espera na lista, sem prazo.
    const total = conectados(sala.jogadores).length;
    const parada = sala.partidaParada;
    return {
      ...base,
      jogadores: jogadores.filter((j) => j.situacao !== "fora"),
      fase: "lobby",
      podeComecar: total >= MIN_JOGADORES && total <= MAX_JOGADORES,
      partidaParada: parada ? { rodadasJogadas: parada.rodadasJogadas, totalRodadas: sala.config.rodadas } : null,
    };
  }

  if (sala.fase === "fim") return { ...base, fase: "fim", ...classificacaoFinal(sala) };
  if (sala.fase === "duelo") {
    if (!sala.duelo) throw new Error('A fase "duelo" precisa de um duelo.');
    return { ...base, ...fotoDoDuelo(sala, sala.duelo) };
  }

  // Daqui para baixo a partida está numa rodada.
  const rodada = sala.rodada;
  if (!rodada) throw new Error(`A fase "${sala.fase}" precisa de uma rodada.`);
  const pergunta = perguntaSemResposta(rodada);
  if (sala.fase === "placar") {
    return { ...base, fase: "placar", pergunta, respostaCerta: rodada.pergunta.certa, linhas: linhasDoPlacar(sala) };
  }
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
        // Congelado no fim do chute e durante a pausa (parte 2: o tempo que faltava quando pausou).
        restanteMs:
          rodada.restanteAoEncerrar ?? sala.pausa?.guardado?.restanteMs ?? Math.max(0, rodada.prazo - agora),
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
        // Só os conectados: um ausente não segura a votação (parte 2, FR-004).
        quemFalta: sala.jogadores.filter((j) => j.situacao === "conectado" && !rodada.votos.has(j.id)).map((j) => j.id),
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

    case "distancias":
      // O trouxa já foi revelado: os chutes ganham dono. Os pontos esperam o placar (ou o fim).
      return {
        ...base,
        fase: "distancias",
        pergunta,
        respostaCerta: rodada.pergunta.certa,
        criterioAplicado: criterioAplicado(rodada.pergunta, sala.config.criterio),
        ehUltimaRodada: sala.numeroRodada >= sala.config.rodadas,
        linhas: linhasDosChutes(sala, rodada),
      };
  }
}

/**
 * Foto do duelo (parte 3, contracts/mensagens.md). Nunca leva a bomba: nem o momento da explosão,
 * nem o tempo queimado, nem tempo restante (Princípio IV, FR-019, FR-026). A resposta certa só vai
 * na etapa "acerto", quando já foi acertada.
 */
function fotoDoDuelo(sala: Sala, duelo: Duelo): Pick<FotoDuelo, "fase" | DoDuelo> {
  const dono = duelo.comBomba === null ? undefined : sala.jogadores.find((j) => j.id === duelo.comBomba);
  const comPergunta = duelo.etapa === "pergunta" || duelo.etapa === "acerto";
  const pergunta = comPergunta && duelo.pergunta ? duelo.pergunta : null;
  return {
    fase: "duelo",
    etapa: duelo.etapa,
    lugar: duelo.lugar,
    ultimoDuelo: sala.filaDuelos.length === 0,
    duelistas: [...duelo.ordem],
    vivos: [...duelo.vivos],
    eliminados: duelo.eliminados.map((e) => ({ ...e })),
    comBomba: duelo.comBomba,
    bombaParada: dono !== undefined && duelo.etapa === "pergunta" && dono.situacao !== "conectado",
    pergunta: pergunta ? { texto: pergunta.texto, unidade: pergunta.unidade, ano: pergunta.ano } : null,
    // Só os últimos, do mais recente ao mais antigo (FR-018).
    chutes: comPergunta ? duelo.chutes.slice(-CHUTES_VISIVEIS_DUELO).reverse().map((c) => ({ ...c })) : [],
    respostaCerta: duelo.etapa === "acerto" && pergunta ? pergunta.certa : null,
    explodiu: duelo.etapa === "explosao" || duelo.etapa === "vencedor" ? duelo.explodiu : null,
    vencedor: duelo.etapa === "vencedor" ? (duelo.vivos[0] ?? null) : null,
  };
}

type DoDuelo =
  | "etapa" | "lugar" | "ultimoDuelo" | "duelistas" | "vivos" | "eliminados" | "comBomba"
  | "bombaParada" | "pergunta" | "chutes" | "respostaCerta" | "explodiu" | "vencedor";

function perguntaSemResposta(rodada: Rodada): PerguntaVisivel {
  const { texto, unidade, ano } = rodada.pergunta;
  return { texto, unidade, ano };
}

/** Campos da revelação, repetidos na fase do trouxa. Os votos aparecem só como contagem. */
function revelacao(
  sala: Sala,
  rodada: Rodada,
  pergunta: PerguntaVisivel,
): Omit<FotoRevelacao, "fase" | "codigo" | "config" | "voce" | "jogadores" | "anfitriaoId" | "pausa" | "pedidosVolta"> {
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

/** Quem chutou, do mais perto ao mais longe, com a mesma conta da pontuação (parte 12). */
function linhasDosChutes(sala: Sala, rodada: Rodada): LinhaDistancia[] {
  return posicoesPorDistancia(rodada.chutes, rodada.pergunta, sala.config.criterio).map(({ id, posicao }) => ({
    id,
    posicao,
    chute: rodada.chutes.get(id)!,
    maisPerto: posicao === 1,
    trouxa: rodada.resultado?.trouxas.includes(id) ?? false,
  }));
}

function linhasDoPlacar(sala: Sala): LinhaPlacar[] {
  const rodada = sala.rodada;
  return classificar(sala.jogadores).map(({ id, posicao, pontos }) => ({
    id,
    posicao,
    pontos,
    chute: rodada?.chutes.get(id) ?? null,
    motivos: (rodada?.resultado?.ganhos.get(id) ?? []).map((m) => ({ ...m })),
  }));
}

/** Pódio (1º a 3º, com empates), os demais em lista e os prêmios da noite (FR-027, FR-028). */
function classificacaoFinal(sala: Sala): Pick<FotoFim, "podio" | "demais" | "premios"> {
  // Entre empatados em pontos, vale a posição decidida nos duelos (parte 3, FR-022).
  const todos: Colocado[] = classificar(sala.jogadores, sala.desempate);
  return {
    podio: todos.filter((c) => c.posicao <= 3),
    demais: todos.filter((c) => c.posicao > 3),
    premios: premios(sala.jogadores),
  };
}
