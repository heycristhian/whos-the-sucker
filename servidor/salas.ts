// Salas em memória e a ligação entre cada conexão e o seu lugar na sala.
// Modelo: specs/001-partida-basica/data-model.md. Mensagens: contracts/mensagens.md.
import { randomBytes, randomInt } from "node:crypto";
import type {
  Boneco,
  ClienteParaServidor,
  CodigoErro,
  Config,
  Encerramento,
  Fase,
  Motivo,
  NomePedido,
  Pedidos,
  Pergunta,
  Resposta,
  ServidorParaCliente,
} from "../compartilhado/mensagens.ts";
import { ERROS } from "../compartilhado/mensagens.ts";
import { montarFoto } from "./visao.ts";

/* ---------- Modelo (data-model.md) ---------- */

export interface Jogador {
  id: number; // público, sequencial na sala
  token: string; // secreto: nunca sai na foto
  apelido: string;
  boneco: Boneco;
  pontos: number;
  vezesTrouxa: number;
  votosCertos: number;
}

export interface Resultado {
  trouxas: number[];
  ganhos: Map<number, Motivo[]>; // id do jogador → pontos da rodada, com o motivo
}

export interface Rodada {
  pergunta: Pergunta;
  prazo: number; // horário em ms em que a fase de chute acaba
  chutes: Map<number, number>; // id do jogador → valor
  votos: Map<number, number>; // id de quem votou → id do votado
  resultado: Resultado | null;
}

export interface Sala {
  codigo: string;
  config: Config;
  anfitriaoToken: string;
  jogadores: Jogador[];
  fase: Fase;
  rodada: Rodada | null;
  numeroRodada: number;
  perguntasUsadas: Set<string>;
  ultimaAtividade: number;
  encerramentoChute: Encerramento | null;
  proximoId: number;
}

/* ---------- Identificadores ---------- */

// Sem I e O, que se confundem com 1 e 0 (data-model.md: Sala.codigo).
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ";

export function gerarCodigo(emUso: (codigo: string) => boolean): string {
  for (;;) {
    let codigo = "";
    for (let i = 0; i < 4; i++) codigo += LETRAS[randomInt(LETRAS.length)];
    if (!emUso(codigo)) return codigo;
  }
}

/** Token secreto de cada aparelho (data-model.md: Jogador.token, Sala.anfitriaoToken). */
export function gerarToken(): string {
  return randomBytes(18).toString("base64url");
}

/* ---------- Conexões ---------- */

/** O que o servidor precisa de uma conexão. Um socket do Socket.IO serve; nos testes, um objeto falso. */
export interface Canal {
  id: string;
  emit<E extends keyof ServidorParaCliente>(evento: E, ...dados: Parameters<ServidorParaCliente[E]>): unknown;
}

/** Conexão que recebe pedidos (um socket do Socket.IO). */
export interface CanalComPedidos extends Canal {
  on(evento: "disconnect", tratar: () => void): unknown;
  on<E extends NomePedido>(evento: E, tratar: ClienteParaServidor[E]): unknown;
}

interface Ligacao {
  canal: Canal;
  codigo: string;
  token: string;
}

export interface Contexto {
  sala: Sala;
  token: string;
  anfitriao: boolean;
  jogador: Jogador | null; // null para o anfitrião que só assiste
}

export interface Exigencias {
  fases?: readonly Fase[];
  anfitriao?: boolean; // só o anfitrião pode
  jogador?: boolean; // só quem joga pode
}

export class Salas {
  readonly salas = new Map<string, Sala>();
  readonly #ligacoes = new Map<string, Ligacao>(); // por id da conexão
  readonly agora: () => number;

  constructor(agora: () => number = Date.now) {
    this.agora = agora;
  }

  /** Cria a sala no lobby. Quem a criou vira anfitrião. */
  novaSala(config: Config, anfitriaoToken: string): Sala {
    const sala: Sala = {
      codigo: gerarCodigo((c) => this.salas.has(c)),
      config: { ...config },
      anfitriaoToken,
      jogadores: [],
      fase: "lobby",
      rodada: null,
      numeroRodada: 0,
      perguntasUsadas: new Set(),
      ultimaAtividade: this.agora(),
      encerramentoChute: null,
      proximoId: 1,
    };
    this.salas.set(sala.codigo, sala);
    return sala;
  }

  buscar(codigo: string): Sala | undefined {
    return this.salas.get(codigo.trim().toUpperCase());
  }

  /** Marca atividade: 1 h sem nenhuma apaga a sala (data-model.md: Sala.ultimaAtividade). */
  tocar(sala: Sala): void {
    sala.ultimaAtividade = this.agora();
  }

  /** Liga a conexão a um lugar na sala. Uma conexão fica em uma sala só. */
  ligar(canal: Canal, sala: Sala, token: string): void {
    this.#ligacoes.set(canal.id, { canal, codigo: sala.codigo, token });
  }

  desligar(canal: Canal): void {
    this.#ligacoes.delete(canal.id);
  }

  /**
   * Confere se quem pediu pode fazer a ação agora.
   * Devolve o contexto ou o código do erro, sem mudar nada na sala.
   */
  exigir(canal: Canal, regras: Exigencias = {}): Contexto | CodigoErro {
    const ligacao = this.#ligacoes.get(canal.id);
    const sala = ligacao && this.salas.get(ligacao.codigo);
    if (!ligacao || !sala) return "semSala";
    const anfitriao = ligacao.token === sala.anfitriaoToken;
    const jogador = sala.jogadores.find((j) => j.token === ligacao.token) ?? null;
    if (regras.anfitriao && !anfitriao) return "soAnfitriao";
    if (regras.jogador && !jogador) return "foraDeFase";
    if (regras.fases && !regras.fases.includes(sala.fase)) return "foraDeFase";
    return { sala, token: ligacao.token, anfitriao, jogador };
  }

  /** Envia a cada aparelho da sala a sua própria foto (Princípio IV). */
  transmitir(sala: Sala): void {
    const agora = this.agora();
    for (const { canal, codigo, token } of this.#ligacoes.values()) {
      if (codigo === sala.codigo) canal.emit("estado", montarFoto(sala, token, agora));
    }
  }

  /** Apaga a sala e avisa quem estava nela. */
  encerrar(sala: Sala): void {
    for (const [id, ligacao] of this.#ligacoes) {
      if (ligacao.codigo !== sala.codigo) continue;
      ligacao.canal.emit("salaEncerrada");
      this.#ligacoes.delete(id);
    }
    this.salas.delete(sala.codigo);
  }

  /**
   * Prepara uma conexão nova. Cada pedido é atendido por `tratar`, que
   * garante uma resposta mesmo quando os dados chegam errados.
   */
  atender(canal: CanalComPedidos): void {
    canal.on("disconnect", () => this.desligar(canal));
    // Os pedidos do jogo entram aqui nas próximas fases (tasks.md T014 em diante).
  }
}

/* ---------- Ajudantes para tratar pedidos ---------- */

/** Resposta de erro com o texto em português. */
export function falha(codigo: CodigoErro): { ok: false; erro: string } {
  return { ok: false, erro: ERROS[codigo] };
}

/**
 * Registra o tratamento de um pedido. Se o aparelho mandar algo sem resposta
 * ou o tratamento quebrar, o servidor não cai e o aparelho recebe um erro.
 */
export function tratar<E extends NomePedido>(
  canal: CanalComPedidos,
  evento: E,
  acao: (dados: unknown) => Pedidos[E][1],
): void {
  const ouvinte = ((dados: unknown, responder: unknown) => {
    if (typeof responder !== "function") return;
    let resposta: Resposta;
    try {
      resposta = acao(dados);
    } catch (erro) {
      console.error(`Erro ao tratar "${evento}":`, erro);
      resposta = falha("pedidoInvalido");
    }
    responder(resposta);
  }) as ClienteParaServidor[E];
  canal.on(evento, ouvinte);
}
