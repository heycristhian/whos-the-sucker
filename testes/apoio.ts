// Ajudantes dos testes: conexões falsas, relógio falso e banco de perguntas fixo.
// Não é um arquivo de teste (não termina em .test.ts): só é importado por eles.
import type { Config, Foto, Pergunta, Sessao } from "../compartilhado/mensagens.ts";
import { DURACAO_CHUTE_MS, PAUSA_FIM_CHUTE_MS } from "../compartilhado/mensagens.ts";
import { type CanalComPedidos, Salas } from "../servidor/salas.ts";

/* ---------- Conexão falsa ---------- */

export interface CanalFalso extends CanalComPedidos {
  recebidos: { evento: string; dados: unknown }[];
  ultimaFoto(): Foto;
  /** Último aviso recebido com este nome (ex.: "removido"), ou undefined. */
  ultimo(evento: string): unknown;
  /** Simula a queda da conexão (aba fechada, sinal perdido): avisa a sala, como o Socket.IO faz. */
  derrubar(): void;
}

let proximoCanal = 1;

export function novoCanal(): CanalFalso {
  const recebidos: { evento: string; dados: unknown }[] = [];
  const ouvintes = new Map<string, (...args: unknown[]) => void>();
  return {
    id: `canal-${proximoCanal++}`,
    recebidos,
    emit(evento: string, ...dados: unknown[]) {
      recebidos.push({ evento, dados: dados[0] });
      return true;
    },
    on(evento: string, tratar: (...args: unknown[]) => void) {
      ouvintes.set(evento, tratar);
      return this;
    },
    ultimaFoto() {
      const ultima = recebidos.filter((r) => r.evento === "estado").at(-1);
      if (!ultima) throw new Error("Nenhuma foto recebida");
      return ultima.dados as Foto;
    },
    ultimo(evento: string) {
      return recebidos.filter((r) => r.evento === evento).at(-1)?.dados;
    },
    derrubar() {
      const caiu = ouvintes.get("disconnect");
      if (!caiu) throw new Error("Conexão sem salas.atender(): não há como avisar a queda");
      caiu();
    },
  } as CanalFalso;
}

/** Conexão nova já atendida pela sala, como uma conexão de verdade do Socket.IO. */
export function novoCanalAtendido(salas: Salas): CanalFalso {
  const canal = novoCanal();
  salas.atender(canal);
  return canal;
}

/* ---------- Relógio falso ---------- */

/** Faz o tempo andar só quando o teste manda, disparando os alarmes vencidos. */
export class RelogioFalso {
  agora = 1_000_000;
  #alarmes: { quando: number; acao: () => void; ativo: boolean }[] = [];

  ler = (): number => this.agora;

  agendar = (ms: number, acao: () => void): (() => void) => {
    const alarme = { quando: this.agora + ms, acao, ativo: true };
    this.#alarmes.push(alarme);
    return () => {
      alarme.ativo = false;
    };
  };

  avancar(ms: number): void {
    const fim = this.agora + ms;
    for (;;) {
      const proximo = this.#alarmes
        .filter((a) => a.ativo && a.quando <= fim)
        .sort((a, b) => a.quando - b.quando)[0];
      if (!proximo) break;
      this.agora = proximo.quando;
      proximo.ativo = false;
      proximo.acao();
    }
    this.agora = fim;
  }

  /** Quantos alarmes ainda vão disparar (para conferir que nada ficou pendurado). */
  pendentes(): number {
    return this.#alarmes.filter((a) => a.ativo).length;
  }
}

/* ---------- Banco de perguntas fixo ---------- */

export function bancoFalso(n = 20, extra: Partial<Pergunta> = {}): Pergunta[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `p${i + 1}`,
    texto: `Pergunta ${i + 1}?`,
    unidade: "coisas",
    certa: 707707,
    ano: false,
    categoria: "gerais" as const,
    fonte: "https://exemplo.org",
    ...extra,
  }));
}

/* ---------- Sala pronta para jogar ---------- */

export const configPadrao = (extra: Partial<Config> = {}): Config => ({
  categoria: "gerais",
  rodadas: 3,
  criterio: "diferenca",
  anfitriaoJoga: true,
  ...extra,
});

export interface Mesa {
  salas: Salas;
  relogio: RelogioFalso;
  codigo: string;
  /** Conexão do anfitrião (que é o jogador 1, se ele joga). */
  anfitriao: CanalFalso;
  /** Conexões dos jogadores, na ordem dos ids: jogadores[0] tem id 1. */
  jogadores: CanalFalso[];
  /** Sessão (código e token) guardada por cada aparelho, na mesma ordem de `jogadores`. */
  sessoes: Sessao[];
  /** Sessão do anfitrião (igual a sessoes[0] se ele joga). */
  sessaoAnfitriao: Sessao;
}

/** O anfitrião responde à pergunta "esperar ou continuar?" (parte 2). */
export function decidir(mesa: Mesa, esperar: boolean) {
  return mesa.salas.decidirEspera(mesa.anfitriao, { esperar });
}

/**
 * O aparelho do jogador `i` reconecta (sinal voltou, aba reaberta): conexão nova que envia
 * `retomar` com a sessão guardada. A conexão nova passa a ser a do jogador na mesa.
 */
export function religar(mesa: Mesa, i: number) {
  const antiga = mesa.jogadores[i]!;
  const nova = novoCanalAtendido(mesa.salas);
  const resposta = mesa.salas.retomar(nova, mesa.sessoes[i]!);
  mesa.jogadores[i] = nova;
  if (mesa.anfitriao === antiga) mesa.anfitriao = nova;
  return resposta;
}

/** O jogador `i` toca em "Sair" e confirma (parte 2). */
export function sair(mesa: Mesa, i: number) {
  return mesa.salas.sair(mesa.jogadores[i]!, {});
}

/** O anfitrião toca no boneco do jogador `id` e confirma a remoção (parte 2). */
export function remover(mesa: Mesa, id: number) {
  return mesa.salas.remover(mesa.anfitriao, { id });
}

/**
 * Quem saiu ou foi removido toca em "Voltar para a sala" no mesmo aparelho: conexão nova que
 * envia `voltar` com a sessão guardada (parte 2, FR-013).
 */
export function voltar(mesa: Mesa, i: number) {
  const nova = novoCanalAtendido(mesa.salas);
  const resposta = mesa.salas.voltar(nova, mesa.sessoes[i]!);
  if (resposta.ok) mesa.jogadores[i] = nova;
  return resposta;
}

/** O anfitrião toca em "seguir" na fase em que a sala está, como faz a tela. */
export function avancar(mesa: Mesa) {
  const fase = mesa.salas.buscar(mesa.codigo)!.fase;
  return mesa.salas.avancar(mesa.anfitriao, { de: fase });
}

/** Do resumo do trouxa ao placar (ou ao fim, na última rodada), passando pela tela dos chutes (parte 12). */
export function seguirDoTrouxa(mesa: Mesa) {
  const paraOsChutes = avancar(mesa);
  if (!paraOsChutes.ok) throw new Error(paraOsChutes.erro);
  return avancar(mesa);
}

/**
 * Cria uma sala com `total` jogadores no lobby.
 * Se o anfitrião só assiste, ele não entra em `jogadores`.
 */
export function montarMesa(
  total = 4,
  extra: Partial<Config> = {},
  banco = bancoFalso(),
  aleatorio?: (n: number) => number,
): Mesa {
  const relogio = new RelogioFalso();
  const salas = new Salas({ agora: relogio.ler, agendar: relogio.agendar, banco, aleatorio });
  const config = configPadrao(extra);
  const anfitriao = novoCanalAtendido(salas);
  const criada = salas.criarSala(anfitriao, { config, apelido: "J1", boneco: "menina" });
  if (!criada.ok) throw new Error(criada.erro);
  const sessaoAnfitriao = { codigo: criada.codigo, token: criada.token };

  const jogadores = config.anfitriaoJoga ? [anfitriao] : [];
  const sessoes = config.anfitriaoJoga ? [sessaoAnfitriao] : [];
  while (jogadores.length < total) {
    const canal = novoCanalAtendido(salas);
    const r = salas.entrarSala(canal, { codigo: criada.codigo, apelido: `J${jogadores.length + 1}`, boneco: "menino" });
    if (!r.ok) throw new Error(r.erro);
    jogadores.push(canal);
    sessoes.push({ codigo: r.codigo, token: r.token });
  }
  return { salas, relogio, codigo: criada.codigo, anfitriao, jogadores, sessoes, sessaoAnfitriao };
}

/* ---------- Fim da partida com empate (parte 3) ---------- */

/**
 * Começa a partida e pula direto para a última rodada, com os pontos escolhidos (o 1º valor é do
 * jogador de id 1...). Ninguém chuta, para os pontos não mudarem; a votação é encerrada e o
 * anfitrião avança da revelação sem chutes, que é o fim da partida (e o começo do duelo, se houver
 * empate no pódio). O banco falso só tem perguntas inteiras e sem ano, que servem para o duelo.
 */
export function terminarComPontos(mesa: Mesa, pontos: number[]) {
  const sala = mesa.salas.buscar(mesa.codigo)!;
  const comecou = mesa.salas.comecar(mesa.anfitriao, {});
  if (!comecou.ok) throw new Error(comecou.erro);
  sala.numeroRodada = sala.config.rodadas;
  sala.jogadores.forEach((j, i) => (j.pontos = pontos[i] ?? 0));
  mesa.relogio.avancar(DURACAO_CHUTE_MS + PAUSA_FIM_CHUTE_MS);
  mesa.salas.encerrarVotacao(mesa.anfitriao, {});
  return mesa.salas.avancar(mesa.anfitriao, { de: "revelacao" });
}
