// Salas em memória e a ligação entre cada conexão e o seu lugar na sala.
// Modelo: specs/001-partida-basica/data-model.md. Mensagens: contracts/mensagens.md.
// Parte 2 (presença, pausa, saídas): specs/002-entradas-e-saidas/data-model.md e research.md.
// Parte 3 (duelo da bomba): specs/003-duelo-da-bomba/data-model.md e research.md.
import { randomBytes, randomInt } from "node:crypto";
import type {
  Boneco,
  ClienteParaServidor,
  CodigoErro,
  Config,
  Encerramento,
  Fase,
  MotivoFora,
  MotivoRemovido,
  NomePedido,
  Pedidos,
  Pergunta,
  Resposta,
  ServidorParaCliente,
  Situacao,
  DicaDuelo,
  EtapaDuelo,
} from "../compartilhado/mensagens.ts";
import {
  ABERTURA_DUELO_MS,
  BONECOS,
  CATEGORIAS,
  CRITERIOS,
  DURACAO_CHUTE_MS,
  ERROS,
  EXPLOSAO_DUELO_MS,
  MAX_APELIDO,
  MAX_JOGADORES,
  MIN_JOGADORES,
  OPCOES_RODADAS,
  PAUSA_FIM_CHUTE_MS,
  PAVIO_MAX_MS,
  PAVIO_MIN_MS,
  RESPOSTA_DUELO_MS,
  TOLERANCIA_QUEDA_MS,
} from "../compartilhado/mensagens.ts";
import {
  classificar,
  dicaDoDuelo,
  type GrupoEmpate,
  lerChute,
  pontuarRodada,
  type ResultadoRodada,
} from "../compartilhado/regras.ts";
import { type Duelistas, eliminar, embaralhar, montarFila, prepararGrupo, proximoDaOrdem } from "./duelo.ts";
import { BANCO, sortearDoDuelo, sortearUma } from "./perguntas.ts";
import { lerFoto } from "./fotos.ts";
import { cabeMais, conectados, naMesa } from "./presenca.ts";
import { montarFoto } from "./visao.ts";

/** Sala sem nenhuma atividade por este tempo é apagada (FR-006a). */
export const TEMPO_MAXIMO_PARADA_MS = 60 * 60 * 1000;

/* ---------- Modelo (data-model.md) ---------- */

export interface Jogador {
  id: number; // público, sequencial na sala
  token: string; // secreto: nunca sai na foto
  apelido: string;
  boneco: Boneco;
  pontos: number;
  vezesTrouxa: number;
  votosCertos: number;
  // Parte 2 (data-model.md: Jogador.situacao, Jogador.caiuEm, Jogador.motivoFora)
  situacao: Situacao;
  caiuEm: number | null; // quando a última conexão fechou
  motivoFora: MotivoFora | null; // saiu e removido não voltam sozinhos (FR-013)
  // Parte 5 (data-model.md: Jogador.foto, Jogador.versaoFoto). Só memória, nunca em disco.
  foto: Uint8Array | null;
  versaoFoto: number; // sobe a cada troca ou remoção; é o que vai na foto do estado
}

/** Quem assiste sem jogar (data-model.md: Espectador). */
export interface Espectador {
  token: string;
  apelido: string | null; // null para o antigo anfitrião espectador
  boneco: Boneco | null;
  atrasado: boolean; // chegou com a partida em andamento: entra como jogador no próximo lobby
  foto: Uint8Array | null; // só o atrasado (parte 5): passa para o Jogador quando ele entra
}

/** Relógio em andamento da sala: o fim do chute ou os 2,5 s antes da votação (research.md §3). */
export interface Alarme {
  prazo: number;
  acao: () => void;
  cancelar: () => void;
}

/** Alarme parado pela pausa: o que faltava e o que fazer quando vencer. */
export interface AlarmeGuardado {
  restanteMs: number;
  acao: () => void;
}

/** A sala pausada esperando alguém (data-model.md: Sala.pausa). */
export interface Pausa {
  esperando: boolean; // falso enquanto o anfitrião decide
  guardado: AlarmeGuardado | null;
}

/** Pedido de volta por outro aparelho (data-model.md: Sala.pedidosVolta). */
export interface PedidoVolta {
  pedido: number;
  id: number; // jogador que a pessoa diz ser
  canal: Canal; // conexão que pediu
}

/** Trouxas e pontos da rodada, calculados por compartilhado/regras.ts. */
export type Resultado = ResultadoRodada;

export interface Rodada {
  pergunta: Pergunta;
  prazo: number; // horário em ms em que a fase de chute acaba
  chutes: Map<number, number>; // id do jogador → valor
  votos: Map<number, number>; // id de quem votou → id do votado
  resultado: Resultado | null;
  restanteAoEncerrar: number | null; // onde o cronômetro parou, para mostrar congelado
}

/* ---------- Duelo da bomba (parte 3, data-model.md) ---------- */

/** A bomba acesa (data-model.md: Bomba). Nada daqui entra na foto além de "acesa" ou "parada". */
export interface Bomba {
  pavioMs: number; // o momento secreto da explosão, em tempo aceso
  queimadoMs: number; // tempo aceso já gasto, sem pausas, respostas e quedas do dono
  acesaDesde: number | null; // hora em que voltou a queimar; null quando parada
  cancelar: (() => void) | null; // cancela o alarme da explosão
}

/** Chute do duelo (data-model.md: ChuteDuelo). */
export interface ChuteDuelo {
  valor: number;
  dica: DicaDuelo;
}

/** O duelo em andamento (data-model.md: Duelo). */
export interface Duelo extends Duelistas {
  comBomba: number | null;
  etapa: EtapaDuelo;
  pergunta: Pergunta | null;
  chutes: ChuteDuelo[]; // da pergunta atual, do mais antigo para o mais recente
  bomba: Bomba | null;
  usadas: Set<string>;
  explodiu: number | null;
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
  perguntasDaPartida: Pergunta[]; // uma por rodada aberta, inclusive as descartadas
  alarme: Alarme | null; // cronômetro em andamento (fim do chute ou da pausa antes da votação)
  // Parte 2 (data-model.md: Sala)
  espectadores: Espectador[];
  pendentes: Set<number>; // ids de quem o jogo está esperando
  pausa: Pausa | null;
  partidaParada: { rodadasJogadas: number } | null;
  pedidosVolta: PedidoVolta[];
  filaVaga: number[]; // ids de quem aguarda vaga, na ordem de chegada (FR-022a)
  tokensAssumidos: Set<string>; // tokens trocados por um pedido de volta aprovado: não valem mais
  proximoPedido: number;
  // Parte 3 (data-model.md: Sala, campos novos)
  filaDuelos: GrupoEmpate[]; // grupos que ainda faltam, do pior lugar para o melhor
  duelo: Duelo | null;
  desempate: Map<number, number>; // id → posição decidida no duelo
  perguntasDosDuelos: Set<string>;
}

/** Agenda uma ação para daqui a `ms` e devolve como cancelar. Nos testes, um relógio falso. */
export type Agendar = (ms: number, acao: () => void) => () => void;

const agendarDeVerdade: Agendar = (ms, acao) => {
  const id = setTimeout(acao, ms);
  return () => clearTimeout(id);
};

export interface OpcoesSalas {
  agora?: () => number;
  agendar?: Agendar;
  banco?: readonly Pergunta[];
  /** Sorteia de 0 a n-1 (novo anfitrião). Nos testes, pode ser fixo. */
  aleatorio?: (n: number) => number;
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
  /** Já recebeu as fotos da sala (parte 5): elas vão uma vez, logo depois do primeiro estado. */
  fotosEnviadas: boolean;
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
  readonly #quedas = new Map<string, () => void>(); // alarme de 15 s de quem caiu, por "codigo:token"
  readonly agora: () => number;
  readonly #agendar: Agendar;
  readonly #banco: readonly Pergunta[];
  readonly #aleatorio: (n: number) => number;

  constructor(opcoes: OpcoesSalas = {}) {
    this.agora = opcoes.agora ?? Date.now;
    this.#agendar = opcoes.agendar ?? agendarDeVerdade;
    this.#banco = opcoes.banco ?? BANCO;
    this.#aleatorio = opcoes.aleatorio ?? randomInt;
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
      perguntasDaPartida: [],
      alarme: null,
      espectadores: [],
      pendentes: new Set(),
      pausa: null,
      partidaParada: null,
      pedidosVolta: [],
      filaVaga: [],
      tokensAssumidos: new Set(),
      proximoPedido: 1,
      filaDuelos: [],
      duelo: null,
      desempate: new Map(),
      perguntasDosDuelos: new Set(),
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

  /**
   * Liga a conexão a um lugar na sala. Uma conexão fica em uma sala só.
   * Se o jogador tinha caído ou estava fora, volta. Devolve se a situação dele mudou,
   * para quem chamou saber se precisa avisar a sala toda (o boneco acende de novo).
   */
  ligar(canal: Canal, sala: Sala, token: string): boolean {
    this.#ligacoes.set(canal.id, { canal, codigo: sala.codigo, token, fotosEnviadas: false });
    this.#cancelarQueda(sala, token); // vale também para o anfitrião que só assiste
    const jogador = sala.jogadores.find((j) => j.token === token);
    return jogador ? this.#marcarConectado(sala, jogador) : false;
  }

  /**
   * O jogador está de volta (data-model.md: transições de Jogador.situacao). Caído e pendente
   * voltam a "conectado"; se era o último que o jogo esperava, a pausa acaba sozinha (FR-010).
   * Quem estava fora volta se houver vaga; senão fica aguardando, com os pontos (FR-022a).
   */
  #marcarConectado(sala: Sala, jogador: Jogador): boolean {
    if (jogador.situacao === "conectado" || jogador.situacao === "aguardando") return false;
    const estavaFora = jogador.situacao === "fora";
    jogador.caiuEm = null;
    jogador.motivoFora = null;
    this.#cancelarQueda(sala, jogador.token);
    this.#cancelarPedidosPara(sala, jogador.id, "Esse jogador já voltou à sala.");
    if (estavaFora && !cabeMais(sala.jogadores, sala.espectadores)) {
      jogador.situacao = "aguardando";
      sala.filaVaga.push(jogador.id);
      return true;
    }
    jogador.situacao = "conectado";
    if (sala.pendentes.delete(jogador.id) && sala.pendentes.size === 0) this.#despausar(sala);
    return true;
  }

  /**
   * Solta a conexão (ela caiu, a aba fechou ou o aparelho foi para outra sala).
   * Quando era a última conexão de um jogador, ele passa a "caiu" (research.md §2): o jogo
   * segue e o boneco dele fica apagado. Várias abas do mesmo navegador são o mesmo jogador.
   */
  desligar(canal: Canal): void {
    this.#cancelarPedidosDoCanal(canal);
    const ligacao = this.#ligacoes.get(canal.id);
    if (!ligacao) return;
    this.#ligacoes.delete(canal.id);
    const sala = this.salas.get(ligacao.codigo);
    if (!sala || this.#temConexao(sala, ligacao.token)) return;
    const jogador = sala.jogadores.find((j) => j.token === ligacao.token);
    // Parte 8: no lobby sem partida, a queda não tem prazo; o lugar e o comando esperam a volta.
    const semPrazo = this.#lobbySemPartida(sala);
    if (!jogador) {
      // O anfitrião que só assiste também tem 15 s para voltar antes de perder o comando (FR-014).
      if (ligacao.token === sala.anfitriaoToken && !semPrazo) {
        this.#armarQueda(sala, ligacao.token, () => this.#mudouPresenca(sala));
      }
      return;
    }
    if (jogador.situacao !== "conectado") return;
    jogador.situacao = "caiu";
    jogador.caiuEm = this.agora();
    // Se não voltar em 15 s, o anfitrião é perguntado (FR-003).
    if (!semPrazo) this.#armarQueda(sala, jogador.token, () => this.#venceuQueda(sala, jogador));
    // Um ausente nunca segura a fase (FR-004): pode ter sido o último que faltava.
    if (!this.#conferirFimDaFase(sala)) this.transmitir(sala);
  }

  #armarQueda(sala: Sala, token: string, acao: () => void): void {
    const chave = `${sala.codigo}:${token}`;
    this.#cancelarQueda(sala, token);
    this.#quedas.set(
      chave,
      this.#agendar(TOLERANCIA_QUEDA_MS, () => {
        this.#quedas.delete(chave);
        if (this.salas.get(sala.codigo) === sala) acao(); // a sala pode ter sido apagada
      }),
    );
  }

  #cancelarQueda(sala: Sala, token: string): void {
    const chave = `${sala.codigo}:${token}`;
    this.#quedas.get(chave)?.();
    this.#quedas.delete(chave);
  }

  /**
   * 15 s sem voltar (data-model.md: transições de Jogador.situacao). Com a partida em andamento,
   * o jogador vira pendente e a sala pausa até o anfitrião decidir (FR-003). No lobby sem partida,
   * sai da lista (FR-006). No lobby da partida parada e no fim, fica fora, com os pontos.
   */
  #venceuQueda(sala: Sala, jogador: Jogador): void {
    if (jogador.situacao !== "caiu" || !sala.jogadores.includes(jogador)) return;
    // Parte 8: no lobby sem partida o caído fica na lista (um alarme armado antes, no pódio, por
    // exemplo, pode disparar depois do "jogar de novo").
    if (this.#lobbySemPartida(sala)) return;
    if (sala.fase === "lobby" || sala.fase === "fim" || this.#soAssisteAoDuelo(sala, jogador)) {
      jogador.situacao = "fora";
      jogador.motivoFora = "dispensado";
    } else {
      jogador.situacao = "pendente";
      this.#esperarPor(sala, jogador);
    }
    this.#mudouPresenca(sala);
  }

  /** Coloca o jogador na lista de quem o jogo espera e pausa a sala (research.md §4). */
  #esperarPor(sala: Sala, jogador: Jogador): void {
    sala.pendentes.add(jogador.id);
    if (sala.pausa) {
      sala.pausa.esperando = false; // alguém novo: o anfitrião decide de novo, sobre todos (FR-011)
      return;
    }
    sala.pausa = { esperando: false, guardado: this.#pausarAlarme(sala) };
  }

  /** Fim da pausa: o cronômetro volta de onde parou, e a fase pode acabar se ninguém mais faltar. */
  #despausar(sala: Sala): void {
    const pausa = sala.pausa;
    if (!pausa) return;
    sala.pausa = null;
    this.#retomarAlarme(sala, pausa.guardado);
    this.#conferirFimDaFase(sala);
  }

  /**
   * Depois de toda mudança de presença (data-model.md, "Estados da sala"): garante o anfitrião,
   * dá a vaga aberta a quem aguarda, confere a regra dos 4 quando alguém ficou fora e se a fase
   * pode acabar. Termina avisando a sala.
   */
  #mudouPresenca(sala: Sala): void {
    if (this.salas.get(sala.codigo) !== sala) return;
    this.#garantirAnfitriao(sala);
    this.#promoverAguardando(sala);
    if (!this.#conferirFimDaFase(sala)) this.transmitir(sala);
  }

  /**
   * Alguém ficou fora (continuar sem, desistir de esperar, remoção). A regra dos 4 é conferida
   * antes de o jogo seguir: a rodada interrompida não chega a pontuar (FR-016a).
   */
  #depoisDeFicarFora(sala: Sala): void {
    this.#promoverAguardando(sala);
    if (this.#conferirRegraDos4(sala)) return;
    if (sala.pausa && sala.pendentes.size === 0) this.#despausar(sala);
    if (sala.fase === "duelo") this.#tirarAusentesDoDuelo(sala);
    this.#mudouPresenca(sala);
  }

  /** Sala sem ninguém: nem jogadores, nem espectadores, nem o anfitrião que só assiste conectado. */
  #vazia(sala: Sala): boolean {
    return sala.jogadores.length === 0 && sala.espectadores.length === 0 && !this.#temConexao(sala, sala.anfitriaoToken);
  }

  /**
   * O anfitrião sempre presente (research.md §5, FR-014, FR-026). Se ele saiu, ou caiu há 15 s,
   * o comando passa para um jogador conectado sorteado. Sem ninguém conectado, nada muda: a conta
   * roda de novo quando alguém voltar. O anfitrião que só assistia vira um espectador sem comando.
   */
  #garantirAnfitriao(sala: Sala): void {
    const token = sala.anfitriaoToken;
    const jogador = sala.jogadores.find((j) => j.token === token);
    const assistia = !jogador && !sala.config.anfitriaoJoga;
    let presente: boolean;
    if (jogador) presente = jogador.situacao === "conectado" || jogador.situacao === "caiu";
    else if (assistia) {
      presente = this.#temConexao(sala, token) || this.#quedas.has(`${sala.codigo}:${token}`) || this.#lobbySemPartida(sala);
    }
    else presente = false; // era jogador e saiu da lista
    if (presente) return;

    const candidatos = conectados(sala.jogadores);
    if (candidatos.length === 0) return;
    const novo = candidatos[this.#aleatorio(candidatos.length)]!;
    if (assistia) sala.espectadores.push({ token, apelido: null, boneco: null, atrasado: false, foto: null });
    sala.anfitriaoToken = novo.token;
    sala.config.anfitriaoJoga = true;
  }

  /** Abre a vaga para quem voltou com a sala cheia, na ordem de chegada (FR-022a). */
  #promoverAguardando(sala: Sala): void {
    for (const id of [...sala.filaVaga]) {
      if (!cabeMais(sala.jogadores, sala.espectadores)) return;
      const jogador = sala.jogadores.find((j) => j.id === id);
      if (!jogador || jogador.situacao !== "aguardando") {
        sala.filaVaga = sala.filaVaga.filter((outro) => outro !== id);
        continue;
      }
      if (!this.#temConexao(sala, jogador.token)) continue; // foi embora enquanto aguardava
      sala.filaVaga = sala.filaVaga.filter((outro) => outro !== id);
      jogador.situacao = "conectado";
    }
  }

  /**
   * Regra dos 4 (FR-016 a FR-019): com menos de 4 na mesa, a partida para. Antes da revelação, a
   * rodada é descartada (sem pontos, não conta, a pergunta não volta); da revelação em diante, vale.
   * Na última rodada vai ao pódio; senão, ao lobby da partida parada. Devolve se parou.
   */
  #conferirRegraDos4(sala: Sala): boolean {
    if (!EM_JOGO.includes(sala.fase) || naMesa(sala.jogadores).length >= MIN_JOGADORES) return false;
    const descartada = sala.fase === "chute" || sala.fase === "votacao";
    const rodadasJogadas = sala.numeroRodada - (descartada ? 1 : 0);

    this.#pararAlarme(sala);
    for (const jogador of sala.jogadores) {
      if (!sala.pendentes.has(jogador.id)) continue;
      jogador.situacao = "fora"; // a pergunta de esperar deixa de valer
      jogador.motivoFora ??= "dispensado";
    }
    sala.pendentes.clear();
    sala.pausa = null;
    sala.rodada = null;
    sala.encerramentoChute = null;

    if (sala.numeroRodada >= sala.config.rodadas) {
      this.#garantirAnfitriao(sala);
      this.#terminarPartida(sala);
      return true;
    } else {
      sala.fase = "lobby";
      sala.partidaParada = { rodadasJogadas };
      this.#atrasadosViramJogadores(sala); // FR-017
    }
    this.#garantirAnfitriao(sala);
    this.transmitir(sala);
    return true;
  }

  /** Os espectadores atrasados entram como jogadores, com zero pontos (FR-017, FR-021). */
  #atrasadosViramJogadores(sala: Sala): void {
    const atrasados = sala.espectadores.filter((e) => e.atrasado);
    sala.espectadores = sala.espectadores.filter((e) => !e.atrasado);
    for (const espectador of atrasados) {
      const jogador = this.#adicionarJogador(sala, espectador.token, espectador.apelido!, espectador.boneco!);
      // A foto escolhida enquanto assistia vem junto (parte 5, data-model.md: Espectador.foto).
      if (espectador.foto) this.#mudarFoto(sala, jogador, espectador.foto);
      if (this.#temConexao(sala, jogador.token)) continue;
      // Já tinha ido embora: entra como caído, e sai da lista se não voltar em 15 s.
      jogador.situacao = "caiu";
      jogador.caiuEm = this.agora();
      this.#armarQueda(sala, jogador.token, () => this.#venceuQueda(sala, jogador));
    }
  }

  /**
   * "Todos chutaram" e "todos votaram" contam só os conectados (FR-004).
   * Avança a fase se for o caso e devolve se avançou (quem avança já avisa a sala).
   */
  #conferirFimDaFase(sala: Sala): boolean {
    const rodada = sala.rodada;
    if (!rodada || sala.pausa) return false;
    const presentes = conectados(sala.jogadores);
    if (presentes.length === 0) return false; // ninguém conectado: espera o tempo ou alguém voltar
    if (sala.fase === "chute" && !sala.encerramentoChute && presentes.every((j) => rodada.chutes.has(j.id))) {
      this.#encerrarChute(sala, "todos");
      return true;
    }
    if (sala.fase === "votacao" && presentes.every((j) => rodada.votos.has(j.id))) {
      this.#abrirRevelacao(sala);
      return true;
    }
    return false;
  }

  /** Este aparelho (token) tem alguma conexão aberta nesta sala? */
  #temConexao(sala: Sala, token: string): boolean {
    for (const ligacao of this.#ligacoes.values()) {
      if (ligacao.codigo === sala.codigo && ligacao.token === token) return true;
    }
    return false;
  }

  /**
   * Desliga todas as conexões deste aparelho na sala, sem tratar como queda.
   * Com `aviso`, cada uma (menos `exceto`, quem pediu) recebe `removido` e volta ao início.
   */
  #soltarConexoes(sala: Sala, token: string, aviso: MotivoRemovido | null, exceto?: Canal): void {
    for (const [id, ligacao] of this.#ligacoes) {
      if (ligacao.codigo !== sala.codigo || ligacao.token !== token) continue;
      if (aviso && ligacao.canal !== exceto) ligacao.canal.emit("removido", { motivo: aviso });
      this.#ligacoes.delete(id);
    }
  }

  /** Tira o jogador da lista (lobby sem partida: lá ninguém tem pontos para guardar). */
  #tirarDaLista(sala: Sala, jogador: Jogador): void {
    this.#apagarFoto(sala, jogador);
    sala.jogadores = sala.jogadores.filter((j) => j !== jogador);
    sala.filaVaga = sala.filaVaga.filter((id) => id !== jogador.id);
    this.#cancelarQueda(sala, jogador.token);
    this.#cancelarPedidosPara(sala, jogador.id, ERROS.pedidoEncerrado);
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
    // Quem aguarda vaga assiste: não chuta nem vota (FR-022a).
    if (regras.jogador && (!jogador || jogador.situacao === "aguardando")) return "soJogador";
    if (regras.fases && !regras.fases.includes(sala.fase)) return "foraDeFase";
    // Na pausa, nenhuma ação de jogo vale (FR-009). Sair, remover e decidir a espera não pedem fase.
    if (regras.fases && sala.pausa) return "pausado";
    return { sala, token: ligacao.token, anfitriao, jogador };
  }

  /** Envia a cada aparelho da sala a sua própria foto (Princípio IV). */
  transmitir(sala: Sala): void {
    // Toda mudança de estado termina aqui: é o ponto único que acende ou para a bomba conforme a
    // etapa, a pausa e a presença do dono (parte 3, research.md §3). Nunca queima com o dono sem sinal.
    this.#ajustarBomba(sala);
    const agora = this.agora();
    for (const ligacao of this.#ligacoes.values()) {
      if (ligacao.codigo !== sala.codigo) continue;
      ligacao.canal.emit("estado", montarFoto(sala, ligacao.token, agora));
      this.#enviarFotosSeFaltam(sala, ligacao);
    }
  }

  /* ---------- Fotos dos jogadores (parte 5) ---------- */

  /**
   * Quem acabou de chegar (criar, entrar, retomar, voltar) recebe todas as fotos da sala, uma vez,
   * logo depois do primeiro estado: assim o aparelho já sabe em que sala está (research.md §1).
   */
  #enviarFotosSeFaltam(sala: Sala, ligacao: Ligacao): void {
    if (ligacao.fotosEnviadas) return;
    ligacao.fotosEnviadas = true;
    for (const jogador of sala.jogadores) {
      if (jogador.foto) ligacao.canal.emit("fotoJogador", { id: jogador.id, versao: jogador.versaoFoto, imagem: jogador.foto });
    }
  }

  /** Avisa a sala inteira (e só ela) da foto nova ou removida de um jogador (FR-018). */
  #avisarFoto(sala: Sala, jogador: Jogador): void {
    const dados = { id: jogador.id, versao: jogador.versaoFoto, imagem: jogador.foto };
    for (const ligacao of this.#ligacoes.values()) {
      if (ligacao.codigo === sala.codigo && ligacao.fotosEnviadas) ligacao.canal.emit("fotoJogador", dados);
    }
  }

  /** Troca ou tira a foto de um jogador e avisa a sala. */
  #mudarFoto(sala: Sala, jogador: Jogador, foto: Uint8Array | null): void {
    jogador.foto = foto;
    jogador.versaoFoto += 1;
    this.#avisarFoto(sala, jogador);
  }

  /** Quem sai de vez ou é removido leva a foto junto (FR-019, data-model.md: Jogador.foto). */
  #apagarFoto(sala: Sala, jogador: Jogador): void {
    if (jogador.foto) this.#mudarFoto(sala, jogador, null);
  }

  /**
   * A própria foto (contracts/mensagens.md, definirFoto): o jogador no lobby, ou o espectador
   * atrasado, que ainda não joga. Ninguém mexe na foto de outra pessoa (FR-016, FR-017).
   */
  definirFoto(canal: Canal, dados: unknown): Pedidos["definirFoto"][1] {
    const contexto = this.exigir(canal);
    if (typeof contexto === "string") return falha(contexto);
    if (!ehObjeto(dados) || !("imagem" in dados)) return falha("pedidoInvalido");
    let foto: Uint8Array | null = null;
    if (dados.imagem !== null) {
      foto = lerFoto(dados.imagem);
      if (!foto) return falha("fotoInvalida");
    }
    const { sala, token, jogador } = contexto;
    if (jogador) {
      if (sala.fase !== "lobby") return falha("partidaEmAndamento");
      this.tocar(sala);
      this.#mudarFoto(sala, jogador, foto);
      this.transmitir(sala);
      return { ok: true };
    }
    const atrasado = sala.espectadores.find((e) => e.token === token && e.atrasado);
    if (!atrasado) return falha("soJogador");
    this.tocar(sala);
    atrasado.foto = foto;
    return { ok: true };
  }

  /** Apaga a sala e avisa quem estava nela (e quem esperava aprovação para voltar). */
  encerrar(sala: Sala): void {
    this.#pararAlarme(sala);
    this.#apagarBomba(sala);
    for (const [chave, cancelar] of this.#quedas) {
      if (!chave.startsWith(`${sala.codigo}:`)) continue;
      cancelar();
      this.#quedas.delete(chave);
    }
    for (const pedido of sala.pedidosVolta) pedido.canal.emit("voltaRecusada", { motivo: "A sala foi encerrada." });
    sala.pedidosVolta = [];
    for (const [id, ligacao] of this.#ligacoes) {
      if (ligacao.codigo !== sala.codigo) continue;
      ligacao.canal.emit("salaEncerrada");
      this.#ligacoes.delete(id);
    }
    this.salas.delete(sala.codigo);
  }

  /** Envia a foto só para uma conexão (quem acabou de retomar). */
  #enviarPara(canal: Canal, sala: Sala, token: string): void {
    canal.emit("estado", montarFoto(sala, token, this.agora()));
    const ligacao = this.#ligacoes.get(canal.id);
    if (ligacao) this.#enviarFotosSeFaltam(sala, ligacao);
  }

  /** Apaga as salas sem atividade há 1 hora ou mais (FR-006a). */
  limparParadas(): void {
    const agora = this.agora();
    for (const sala of [...this.salas.values()]) {
      if (agora - sala.ultimaAtividade >= TEMPO_MAXIMO_PARADA_MS) this.encerrar(sala);
    }
  }

  /**
   * Prepara uma conexão nova. Cada pedido é atendido por `tratar`, que
   * garante uma resposta mesmo quando os dados chegam errados.
   */
  atender(canal: CanalComPedidos): void {
    canal.on("disconnect", () => this.desligar(canal));
    tratar(canal, "criarSala", (dados) => this.criarSala(canal, dados));
    tratar(canal, "entrarSala", (dados) => this.entrarSala(canal, dados));
    tratar(canal, "retomar", (dados) => this.retomar(canal, dados));
    tratar(canal, "configurar", (dados) => this.configurar(canal, dados));
    tratar(canal, "comecar", (dados) => this.comecar(canal, dados));
    tratar(canal, "chutar", (dados) => this.chutar(canal, dados));
    tratar(canal, "votar", (dados) => this.votar(canal, dados));
    tratar(canal, "encerrarVotacao", (dados) => this.encerrarVotacao(canal, dados));
    tratar(canal, "revelarTrouxa", (dados) => this.revelarTrouxa(canal, dados));
    tratar(canal, "avancar", (dados) => this.avancar(canal, dados));
    tratar(canal, "jogarDeNovo", (dados) => this.jogarDeNovo(canal, dados));
    tratar(canal, "decidirEspera", (dados) => this.decidirEspera(canal, dados));
    tratar(canal, "sair", (dados) => this.sair(canal, dados));
    tratar(canal, "remover", (dados) => this.remover(canal, dados));
    tratar(canal, "voltar", (dados) => this.voltar(canal, dados));
    tratar(canal, "encerrarPartida", (dados) => this.encerrarPartida(canal, dados));
    tratar(canal, "consultarSala", (dados) => this.consultarSala(canal, dados));
    tratar(canal, "pedirVolta", (dados) => this.pedirVolta(canal, dados));
    tratar(canal, "responderVolta", (dados) => this.responderVolta(canal, dados));
    tratar(canal, "chutarDuelo", (dados) => this.chutarDuelo(canal, dados));
    tratar(canal, "definirFoto", (dados) => this.definirFoto(canal, dados));
  }

  /* ---------- Pedidos da sala e do lobby (US2) ---------- */
  // Os dados chegam da rede: são `unknown` até serem conferidos.

  criarSala(canal: Canal, dados: unknown): Pedidos["criarSala"][1] {
    if (!ehObjeto(dados)) return falha("pedidoInvalido");
    const bruto = dados.config;
    const config = lerConfig(bruto);
    if (!config || !ehObjeto(bruto) || !ehBooleano(bruto.anfitriaoJoga)) return falha("pedidoInvalido");
    const anfitriaoJoga = bruto.anfitriaoJoga;

    let apelido: string | null = null;
    let boneco: Boneco | null = null;
    if (anfitriaoJoga) {
      apelido = lerApelido(dados.apelido);
      if (!apelido) return falha("apelidoInvalido");
      boneco = lerBoneco(dados.boneco);
      if (!boneco) return falha("pedidoInvalido");
    }

    // Tudo certo: só agora solta o lugar que esta conexão tinha em outra sala.
    this.#liberarLugarAnterior(canal);
    const token = gerarToken();
    const sala = this.novaSala({ ...config, anfitriaoJoga }, token);
    if (apelido && boneco) this.#adicionarJogador(sala, token, apelido, boneco);
    this.ligar(canal, sala, token);
    this.transmitir(sala);
    return { ok: true, codigo: sala.codigo, token };
  }

  /**
   * Entrar com apelido e boneco. No lobby (inclusive o da partida parada) entra como jogador, com
   * zero pontos; com a partida em andamento, como espectador atrasado que joga na próxima (FR-020).
   */
  entrarSala(canal: Canal, dados: unknown): Pedidos["entrarSala"][1] {
    if (!ehObjeto(dados)) return falha("pedidoInvalido");
    const sala = typeof dados.codigo === "string" ? this.buscar(dados.codigo) : undefined;
    if (!sala) return falha("salaInexistente");

    // Se este aparelho já tem um lugar nesta sala (a resposta anterior demorou e a pessoa tentou
    // de novo), esse lugar não conta: ele vai ser trocado pelo novo.
    const meu = this.exigir(canal);
    const meuToken = typeof meu !== "string" && meu.sala === sala ? meu.token : null;
    const jogadores = sala.jogadores.filter((j) => j.token !== meuToken);
    const espectadores = sala.espectadores.filter((e) => e.token !== meuToken);
    if (!cabeMais(jogadores, espectadores)) return falha("salaCheia"); // FR-022

    const apelido = lerApelido(dados.apelido);
    if (!apelido) return falha("apelidoInvalido");
    const igual = (outro: string | null) => outro?.toLocaleLowerCase("pt-BR") === apelido.toLocaleLowerCase("pt-BR");
    // O apelido de quem saiu continua reservado (FR-015): a lista inclui quem está fora.
    if (jogadores.some((j) => igual(j.apelido)) || espectadores.some((e) => igual(e.apelido))) {
      return falha("apelidoRepetido");
    }
    const boneco = lerBoneco(dados.boneco);
    if (!boneco) return falha("pedidoInvalido");

    // Tudo certo: só agora solta o lugar antigo, para não sobrar jogador sem aparelho.
    this.#liberarLugarAnterior(canal);
    const token = gerarToken();
    if (sala.fase === "lobby") this.#adicionarJogador(sala, token, apelido, boneco);
    else sala.espectadores.push({ token, apelido, boneco, atrasado: true, foto: null });
    this.ligar(canal, sala, token);
    this.tocar(sala);
    this.#mudouPresenca(sala);
    return { ok: true, codigo: sala.codigo, token };
  }

  /** Volta ao mesmo lugar depois que a conexão caiu ou a página recarregou (research.md §5). */
  retomar(canal: Canal, dados: unknown): Pedidos["retomar"][1] {
    const lido = lerSessao(dados);
    if (!lido) return falha("pedidoInvalido");
    const sala = this.buscar(lido.codigo);
    if (!sala) return falha("salaInexistente");
    const { token } = lido;
    if (sala.tokensAssumidos.has(token)) return falha("lugarAssumido");
    const jogador = sala.jogadores.find((j) => j.token === token);
    const temLugar = token === sala.anfitriaoToken || jogador || sala.espectadores.some((e) => e.token === token);
    if (!temLugar) return falha("semSala");
    // Quem saiu ou foi removido só volta tocando em "Voltar para a sala" (FR-013), nunca sozinho.
    if (jogador?.motivoFora === "saiu" || jogador?.motivoFora === "removido") return falha("voceSaiu");
    return this.#voltarAoLugar(canal, sala, token);
  }

  /**
   * "Voltar para a sala" de quem saiu ou foi removido (FR-013): mesmo lugar, mesmos pontos, sem
   * aprovação. No lobby sem partida quem saiu já não está na lista: responde `semSala`, e a tela
   * oferece entrar de novo.
   */
  voltar(canal: Canal, dados: unknown): Pedidos["voltar"][1] {
    const lido = lerSessao(dados);
    if (!lido) return falha("pedidoInvalido");
    const sala = this.buscar(lido.codigo);
    if (!sala) return falha("salaInexistente");
    const { token } = lido;
    if (sala.tokensAssumidos.has(token)) return falha("lugarAssumido");
    if (!sala.jogadores.some((j) => j.token === token)) return falha("semSala");
    return this.#voltarAoLugar(canal, sala, token);
  }

  #voltarAoLugar(canal: Canal, sala: Sala, token: string): Resposta {
    const anterior = this.exigir(canal);
    if (typeof anterior !== "string" && (anterior.sala !== sala || anterior.token !== token)) this.desligar(canal);
    const voltou = this.ligar(canal, sala, token);
    this.tocar(sala);
    // Se a situação mudou, todos precisam ver o boneco acender; senão, só ele recebe a foto.
    if (voltou) this.#mudouPresenca(sala);
    else this.#enviarPara(canal, sala, token);
    return { ok: true };
  }

  configurar(canal: Canal, dados: unknown): Pedidos["configurar"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["lobby"] });
    if (typeof contexto === "string") return falha(contexto);
    const config = lerConfig(dados);
    if (!config) return falha("pedidoInvalido");

    const { sala } = contexto;
    sala.config = { ...config, anfitriaoJoga: sala.config.anfitriaoJoga };
    this.tocar(sala);
    this.transmitir(sala);
    return { ok: true };
  }

  /* ---------- Saídas e remoções (parte 2, US2) ---------- */

  /**
   * Sair da sala, depois da confirmação na tela (FR-007). No lobby sem partida, sai da lista. Com a
   * partida em andamento, a sala pausa na hora e o anfitrião decide (FR-008). No lobby da partida
   * parada e no fim, fica fora, com os pontos. As outras abas do mesmo navegador também saem.
   */
  sair(canal: Canal, _dados: unknown): Pedidos["sair"][1] {
    const contexto = this.exigir(canal);
    if (typeof contexto === "string") return falha(contexto);
    const { sala, token, jogador } = contexto;
    this.tocar(sala);
    this.#soltarConexoes(sala, token, "saiu", canal);
    this.#cancelarQueda(sala, token);

    if (!jogador) {
      sala.espectadores = sala.espectadores.filter((e) => e.token !== token);
      // O anfitrião que só assistia foi embora: o comando passa adiante (#garantirAnfitriao).
      if (token === sala.anfitriaoToken) sala.config.anfitriaoJoga = true;
    } else if (sala.fase === "lobby" && !sala.partidaParada) {
      this.#tirarDaLista(sala, jogador);
    } else if (
      sala.fase === "lobby" ||
      sala.fase === "fim" ||
      jogador.situacao === "aguardando" ||
      this.#soAssisteAoDuelo(sala, jogador)
    ) {
      jogador.situacao = "fora";
      jogador.motivoFora = "saiu";
      sala.filaVaga = sala.filaVaga.filter((id) => id !== jogador.id);
      this.#apagarFoto(sala, jogador);
    } else {
      jogador.situacao = "pendente";
      jogador.motivoFora = "saiu";
      this.#apagarFoto(sala, jogador);
      this.#esperarPor(sala, jogador);
    }

    // Ninguém mais na sala: ela é encerrada, como quando o anfitrião sozinho vai para outra sala.
    if (this.#vazia(sala)) this.encerrar(sala);
    else this.#mudouPresenca(sala);
    return { ok: true };
  }

  /**
   * O anfitrião remove um jogador tocando no boneco dele (FR-012), nunca a si mesmo. O removido
   * fica fora, com os pontos, e pode voltar pelo link (FR-013). Não gera a pergunta de esperar.
   */
  remover(canal: Canal, dados: unknown): Pedidos["remover"][1] {
    const contexto = this.exigir(canal, { anfitriao: true });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    const id = ehObjeto(dados) ? dados.id : undefined;
    const alvo = sala.jogadores.find((j) => j.id === id);
    if (!alvo || alvo.token === sala.anfitriaoToken) return falha("pedidoInvalido");

    this.tocar(sala);
    this.#soltarConexoes(sala, alvo.token, "removido");
    this.#cancelarQueda(sala, alvo.token);
    this.#cancelarPedidosPara(sala, alvo.id, "O anfitrião removeu esse jogador.");
    if (sala.fase === "lobby" && !sala.partidaParada) {
      this.#tirarDaLista(sala, alvo);
    } else {
      alvo.situacao = "fora";
      alvo.motivoFora = "removido";
      this.#apagarFoto(sala, alvo);
      sala.filaVaga = sala.filaVaga.filter((outro) => outro !== alvo.id);
      sala.pendentes.delete(alvo.id);
    }
    this.#depoisDeFicarFora(sala);
    return { ok: true };
  }

  /* ---------- Pedidos da rodada (US1) ---------- */
  // Estados e transições: data-model.md, seção "Estados da sala".

  /**
   * Começa a partida. No lobby da partida parada, retoma: os pontos ficam e a partida segue na
   * rodada seguinte, até completar as rodadas escolhidas (FR-018). Contam só os jogadores na mesa.
   */
  comecar(canal: Canal, _dados: unknown): Pedidos["comecar"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["lobby"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    // Parte 8: conta só os conectados; quem caiu no lobby espera na lista, sem prazo.
    const total = conectados(sala.jogadores).length;
    if (total < MIN_JOGADORES || total > MAX_JOGADORES) return falha("poucosJogadores");
    const caidos = sala.jogadores.filter((j) => j.situacao === "caiu");

    const parada = sala.partidaParada;
    if (parada) {
      sala.partidaParada = null;
      sala.numeroRodada = parada.rodadasJogadas + 1;
    } else {
      for (const j of sala.jogadores) Object.assign(j, { pontos: 0, vezesTrouxa: 0, votosCertos: 0 });
      sala.perguntasDaPartida = []; // sorteadas uma por rodada, ao abrir cada uma
      sala.numeroRodada = 1;
    }
    this.tocar(sala);
    this.#abrirRodada(sala);
    // Com a partida andando, quem estava caído ganha a tolerância de 15 s, como em qualquer queda.
    for (const jogador of caidos) this.#armarQueda(sala, jogador.token, () => this.#venceuQueda(sala, jogador));
    return { ok: true };
  }

  /** Lobby sem partida parada: lá a queda não tem prazo (parte 8). */
  #lobbySemPartida(sala: Sala): boolean {
    return sala.fase === "lobby" && !sala.partidaParada;
  }

  /** No lobby da partida parada, o anfitrião desiste e vai ao pódio com os pontos até ali (FR-018a). */
  encerrarPartida(canal: Canal, _dados: unknown): Pedidos["encerrarPartida"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["lobby"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    if (!sala.partidaParada) return falha("foraDeFase");
    sala.partidaParada = null;
    this.tocar(sala);
    this.#terminarPartida(sala);
    return { ok: true };
  }

  chutar(canal: Canal, dados: unknown): Pedidos["chutar"][1] {
    const contexto = this.exigir(canal, { jogador: true, fases: ["chute"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    const jogador = contexto.jogador!;
    const rodada = sala.rodada!;
    if (sala.encerramentoChute) return falha("foraDeFase"); // na pausa antes da votação
    if (rodada.chutes.has(jogador.id)) return falha("jaEnviado");

    const lido = lerChute(ehObjeto(dados) ? dados.texto : undefined);
    if (!lido.ok) return falha(lido.erro);

    rodada.chutes.set(jogador.id, lido.valor);
    this.tocar(sala);
    if (!this.#conferirFimDaFase(sala)) this.transmitir(sala);
    return { ok: true };
  }

  votar(canal: Canal, dados: unknown): Pedidos["votar"][1] {
    const contexto = this.exigir(canal, { jogador: true, fases: ["votacao"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    const jogador = contexto.jogador!;
    const rodada = sala.rodada!;
    if (rodada.votos.has(jogador.id)) return falha("jaEnviado");

    const alvo = ehObjeto(dados) ? dados.id : undefined;
    if (alvo === jogador.id) return falha("votoEmSiMesmo");
    if (typeof alvo !== "number" || !sala.jogadores.some((j) => j.id === alvo)) return falha("pedidoInvalido");

    rodada.votos.set(jogador.id, alvo);
    this.tocar(sala);
    if (!this.#conferirFimDaFase(sala)) this.transmitir(sala);
    return { ok: true };
  }

  /**
   * Chute no duelo (parte 3, data-model.md: "Validação dos pedidos novos"). Só quem está com a bomba
   * chuta, quantas vezes quiser. No acerto, a resposta aparece por 2 s com a bomba parada e depois a
   * bomba passa ao próximo da ordem, com pergunta nova (FR-007 a FR-010).
   */
  chutarDuelo(canal: Canal, dados: unknown): Pedidos["chutarDuelo"][1] {
    const contexto = this.exigir(canal, { jogador: true, fases: ["duelo"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    const jogador = contexto.jogador!;
    const duelo = sala.duelo!;
    if (duelo.etapa !== "pergunta" || !duelo.pergunta) return falha("foraDeFase");
    if (duelo.comBomba !== jogador.id) return falha("soComBomba");

    const lido = lerChute(ehObjeto(dados) ? dados.texto : undefined);
    if (!lido.ok) return falha(lido.erro);
    if (duelo.chutes.some((c) => c.valor === lido.valor)) return falha("chuteRepetido");

    const dica = dicaDoDuelo(lido.valor, duelo.pergunta.certa);
    duelo.chutes.push({ valor: lido.valor, dica });
    this.tocar(sala);
    if (dica === "acertou") {
      duelo.etapa = "acerto";
      this.#ajustarBomba(sala);
      // O próximo é calculado quando a resposta sai da tela: alguém pode ter saído do duelo nesse meio.
      this.#armarAlarme(sala, RESPOSTA_DUELO_MS, () => this.#abrirPerguntaDuelo(sala, proximoDaOrdem(duelo, jogador.id)!));
    }
    this.transmitir(sala);
    return { ok: true };
  }

  /* ---------- Pausa (parte 2, US1 e US2) ---------- */

  /**
   * Resposta do anfitrião à pergunta "esperar ou continuar?" (FR-008 a FR-011).
   * Esperar: a pausa continua até todos voltarem. Não esperar (continuar, ou desistir de esperar):
   * todos os pendentes ficam fora, com os pontos, e o jogo segue de onde parou.
   */
  decidirEspera(canal: Canal, dados: unknown): Pedidos["decidirEspera"][1] {
    const contexto = this.exigir(canal, { anfitriao: true });
    if (typeof contexto === "string") return falha(contexto);
    if (!ehObjeto(dados) || !ehBooleano(dados.esperar)) return falha("pedidoInvalido");
    const { sala } = contexto;
    if (!sala.pausa) return falha("foraDeFase");

    this.tocar(sala);
    if (dados.esperar) {
      sala.pausa.esperando = true;
      this.transmitir(sala);
      return { ok: true };
    }
    for (const jogador of sala.jogadores) {
      if (!sala.pendentes.has(jogador.id)) continue;
      jogador.situacao = "fora";
      jogador.motivoFora ??= "dispensado"; // quem saiu de propósito continua "saiu"
    }
    sala.pendentes.clear();
    this.#depoisDeFicarFora(sala);
    return { ok: true };
  }

  encerrarVotacao(canal: Canal, _dados: unknown): Pedidos["encerrarVotacao"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["votacao"] });
    if (typeof contexto === "string") return falha(contexto);
    this.tocar(contexto.sala);
    this.#abrirRevelacao(contexto.sala);
    return { ok: true };
  }

  revelarTrouxa(canal: Canal, _dados: unknown): Pedidos["revelarTrouxa"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["revelacao"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    if (sala.rodada!.chutes.size === 0) return falha("foraDeFase"); // sem chutes não há trouxa
    sala.fase = "trouxa";
    this.tocar(sala);
    this.transmitir(sala);
    return { ok: true };
  }

  /**
   * Botão de seguir do anfitrião:
   * trouxa → chutes (parte 12); chutes (ou revelação sem chutes) → placar, ou fim na última rodada;
   * placar → próxima rodada.
   */
  avancar(canal: Canal, dados: unknown): Pedidos["avancar"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["trouxa", "distancias", "placar", "revelacao", "duelo"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    // O anfitrião diz de qual fase quer sair. Um segundo toque chega com a fase antiga e é recusado,
    // em vez de pular o placar ou a rodada seguinte.
    if (!ehObjeto(dados) || dados.de !== sala.fase) return falha("foraDeFase");
    // No duelo, só da tela do vencedor: vai ao próximo duelo ou ao pódio (parte 3, FR-021).
    if (sala.fase === "duelo") {
      if (sala.duelo?.etapa !== "vencedor") return falha("foraDeFase");
      this.tocar(sala);
      this.#proximoDuelo(sala);
      return { ok: true };
    }
    if (sala.fase === "revelacao" && sala.rodada!.chutes.size > 0) return falha("foraDeFase");

    this.tocar(sala);
    if (sala.fase === "placar") {
      sala.numeroRodada += 1;
      this.#abrirRodada(sala);
    } else if (sala.fase === "trouxa") {
      sala.fase = "distancias"; // também na última rodada
      this.transmitir(sala);
    } else if (sala.numeroRodada >= sala.config.rodadas) {
      this.#terminarPartida(sala);
    } else {
      sala.fase = "placar";
      this.transmitir(sala);
    }
    return { ok: true };
  }

  /**
   * Fim da partida: volta todos ao lobby da mesma sala, com pontos e prêmios zerados (FR-029).
   * Quem está fora sai da lista; atrasados e quem aguarda vaga viram jogadores (FR-021, FR-022a).
   * As perguntas usadas continuam marcadas, para a próxima partida trazer outras (FR-009a).
   */
  jogarDeNovo(canal: Canal, _dados: unknown): Pedidos["jogarDeNovo"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["fim"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    const foram = sala.jogadores.filter(
      (j) => j.situacao === "fora" || (j.situacao === "aguardando" && !this.#temConexao(sala, j.token)),
    );
    for (const jogador of foram) this.#tirarDaLista(sala, jogador);
    for (const j of sala.jogadores) Object.assign(j, { pontos: 0, vezesTrouxa: 0, votosCertos: 0 });
    sala.fase = "lobby";
    sala.rodada = null;
    sala.numeroRodada = 0;
    sala.perguntasDaPartida = [];
    sala.encerramentoChute = null;
    sala.partidaParada = null;
    sala.pendentes.clear();
    sala.pausa = null;
    sala.filaDuelos = [];
    sala.duelo = null;
    sala.desempate = new Map();
    sala.perguntasDosDuelos = new Set();
    this.#atrasadosViramJogadores(sala);
    this.tocar(sala);
    this.#mudouPresenca(sala);
    return { ok: true };
  }

  /* ---------- Voltar por outro aparelho (parte 2, US5) ---------- */

  /**
   * O que um aparelho sem lugar na sala pode saber antes de entrar (FR-023): se a partida está em
   * andamento, se está cheia e quem está ausente, só com apelido e boneco, que todos na sala já veem.
   */
  consultarSala(_canal: Canal, dados: unknown): Pedidos["consultarSala"][1] {
    const sala = ehObjeto(dados) && typeof dados.codigo === "string" ? this.buscar(dados.codigo) : undefined;
    if (!sala) return falha("salaInexistente");
    return {
      ok: true,
      emAndamento: sala.fase !== "lobby",
      cheia: !cabeMais(sala.jogadores, sala.espectadores),
      ausentes: sala.jogadores.filter(ausente).map(({ id, apelido, boneco, foto }) => ({ id, apelido, boneco, foto })),
    };
  }

  /** Tocar no boneco de um ausente pede ao anfitrião para voltar no lugar dele (FR-024). */
  pedirVolta(canal: Canal, dados: unknown): Pedidos["pedirVolta"][1] {
    if (!ehObjeto(dados) || typeof dados.codigo !== "string" || typeof dados.id !== "number") {
      return falha("pedidoInvalido");
    }
    const sala = this.buscar(dados.codigo);
    if (!sala) return falha("salaInexistente");
    const meu = this.exigir(canal);
    if (typeof meu !== "string" && meu.sala === sala) return falha("pedidoInvalido"); // já tem lugar aqui
    const alvo = sala.jogadores.find((j) => j.id === dados.id);
    if (!alvo) return falha("pedidoInvalido");
    if (!ausente(alvo)) return falha("jogadorPresente");

    // Um pedido por aparelho: tocar em outro boneco troca o pedido.
    sala.pedidosVolta = sala.pedidosVolta.filter((p) => p.canal.id !== canal.id);
    const pedido = sala.proximoPedido++;
    sala.pedidosVolta.push({ pedido, id: alvo.id, canal });
    this.tocar(sala);
    this.transmitir(sala);
    return { ok: true, pedido };
  }

  /**
   * O anfitrião aprova ou recusa. Aprovado, o jogador ganha um token novo, que vai só para a
   * conexão que pediu; o antigo deixa de valer (research.md §6), e quem tentar com ele recebe
   * `lugarAssumido`.
   */
  responderVolta(canal: Canal, dados: unknown): Pedidos["responderVolta"][1] {
    const contexto = this.exigir(canal, { anfitriao: true });
    if (typeof contexto === "string") return falha(contexto);
    if (!ehObjeto(dados) || typeof dados.pedido !== "number" || !ehBooleano(dados.aprovar)) {
      return falha("pedidoInvalido");
    }
    const { sala } = contexto;
    const pedido = sala.pedidosVolta.find((p) => p.pedido === dados.pedido);
    if (!pedido) return falha("pedidoEncerrado");
    sala.pedidosVolta = sala.pedidosVolta.filter((p) => p !== pedido);
    this.tocar(sala);

    const alvo = sala.jogadores.find((j) => j.id === pedido.id);
    if (!dados.aprovar || !alvo || !ausente(alvo)) {
      const motivo = dados.aprovar ? ERROS.jogadorPresente : "O anfitrião recusou o pedido.";
      pedido.canal.emit("voltaRecusada", { motivo });
      this.transmitir(sala);
      return dados.aprovar ? falha("pedidoEncerrado") : { ok: true };
    }

    const antigo = alvo.token;
    this.#soltarConexoes(sala, antigo, null);
    this.#cancelarQueda(sala, antigo);
    sala.tokensAssumidos.add(antigo);
    const novo = gerarToken();
    alvo.token = novo;
    if (sala.anfitriaoToken === antigo) sala.anfitriaoToken = novo;

    this.#liberarLugarAnterior(pedido.canal);
    pedido.canal.emit("voltaAprovada", { codigo: sala.codigo, token: novo });
    this.ligar(pedido.canal, sala, novo);
    this.#mudouPresenca(sala);
    return { ok: true };
  }

  /** Recusa os pedidos de volta para este jogador, com o motivo. */
  #cancelarPedidosPara(sala: Sala, id: number, motivo: string): void {
    for (const pedido of sala.pedidosVolta) {
      if (pedido.id === id) pedido.canal.emit("voltaRecusada", { motivo });
    }
    sala.pedidosVolta = sala.pedidosVolta.filter((p) => p.id !== id);
  }

  /** A conexão que pediu para voltar caiu: o pedido some da tela do anfitrião. */
  #cancelarPedidosDoCanal(canal: Canal): void {
    for (const sala of this.salas.values()) {
      const antes = sala.pedidosVolta.length;
      sala.pedidosVolta = sala.pedidosVolta.filter((p) => p.canal.id !== canal.id);
      if (sala.pedidosVolta.length !== antes) this.transmitir(sala);
    }
  }

  /* ---------- Passagem de fase ---------- */

  /**
   * Fim da última rodada, regra dos 4 na última rodada ou partida parada encerrada: todos os
   * caminhos para o pódio passam por aqui (research.md §2), para nenhum pular o duelo.
   */
  #terminarPartida(sala: Sala): void {
    this.#pararAlarme(sala);
    sala.filaDuelos = montarFila(classificar(sala.jogadores));
    sala.desempate = new Map();
    sala.perguntasDosDuelos = new Set();
    this.#proximoDuelo(sala);
  }

  /* ---------- Duelo da bomba (parte 3, data-model.md: "Estados do duelo") ---------- */

  /**
   * Abre o próximo grupo da fila (FR-003). Quem não está na mesa fica com os piores lugares sem
   * duelar; com menos de dois na mesa não há duelo (FR-005, research.md §4). Sem grupos, vai ao pódio.
   */
  #proximoDuelo(sala: Sala): void {
    this.#apagarBomba(sala);
    sala.duelo = null;
    const naMesaIds = new Set(naMesa(sala.jogadores).map((j) => j.id));
    for (let grupo = sala.filaDuelos.shift(); grupo; grupo = sala.filaDuelos.shift()) {
      const { duelistas, fixos } = prepararGrupo(grupo, naMesaIds);
      for (const [id, posicao] of fixos) sala.desempate.set(id, posicao);
      if (duelistas.length < 2) continue;

      const ordem = embaralhar(duelistas, this.#aleatorio); // FR-006
      const duelo: Duelo = {
        lugar: grupo.lugar,
        ordem,
        vivos: [...ordem],
        eliminados: [],
        comBomba: null,
        etapa: "abertura",
        pergunta: null,
        chutes: [],
        bomba: null,
        usadas: new Set(),
        explodiu: null,
      };
      sala.duelo = duelo;
      sala.fase = "duelo";
      this.#armarAlarme(sala, ABERTURA_DUELO_MS, () => this.#abrirPerguntaDuelo(sala, duelo.vivos[0]!));
      this.transmitir(sala);
      return;
    }
    sala.fase = "fim";
    this.transmitir(sala);
  }

  /** Pergunta nova do duelo, com a bomba em `dono`. A primeira pergunta acende a bomba (FR-011). */
  #abrirPerguntaDuelo(sala: Sala, dono: number): void {
    const duelo = sala.duelo;
    if (!duelo || duelo.vivos.length < 2) return;
    const daCategoria = this.#banco.filter((p) => p.categoria === sala.config.categoria);
    const daPartida = new Set([...sala.perguntasDaPartida.map((p) => p.id), ...sala.perguntasDosDuelos]);
    const pergunta = sortearDoDuelo(daCategoria, sala.perguntasUsadas, daPartida, duelo.usadas);
    duelo.usadas.add(pergunta.id);
    sala.perguntasDosDuelos.add(pergunta.id);
    duelo.pergunta = pergunta;
    duelo.chutes = [];
    duelo.comBomba = dono;
    duelo.etapa = "pergunta";
    duelo.bomba ??= this.#novaBomba();
    this.#ajustarBomba(sala);
    this.transmitir(sala);
  }

  /** Bomba nova, com o momento da explosão sorteado entre 40 e 75 s de tempo aceso (FR-011). */
  #novaBomba(): Bomba {
    const pavioMs = PAVIO_MIN_MS + this.#aleatorio(PAVIO_MAX_MS - PAVIO_MIN_MS + 1);
    return { pavioMs, queimadoMs: 0, acesaDesde: null, cancelar: null };
  }

  /**
   * A bomba queima se, e só se, há uma pergunta aberta, a sala não está pausada e quem a segura
   * está conectado (data-model.md: Bomba; research.md §3). Chamado depois de toda mudança de
   * etapa, de presença e de pausa: acende ou para conforme a regra, guardando o que já queimou.
   */
  #ajustarBomba(sala: Sala): void {
    const duelo = sala.duelo;
    const bomba = duelo?.bomba;
    if (!duelo || !bomba) return;
    const dono = sala.jogadores.find((j) => j.id === duelo.comBomba);
    const queima = sala.fase === "duelo" && duelo.etapa === "pergunta" && !sala.pausa && dono?.situacao === "conectado";
    if (queima && bomba.acesaDesde === null) {
      bomba.acesaDesde = this.agora();
      bomba.cancelar = this.#agendar(Math.max(0, bomba.pavioMs - bomba.queimadoMs), () => {
        bomba.cancelar = null;
        // A sala pode ter sido apagada, ou a bomba trocada, enquanto o alarme esperava.
        if (this.salas.get(sala.codigo) === sala && sala.duelo === duelo && duelo.bomba === bomba) this.#explodir(sala);
      });
    } else if (!queima && bomba.acesaDesde !== null) {
      bomba.queimadoMs += this.agora() - bomba.acesaDesde;
      bomba.acesaDesde = null;
      bomba.cancelar?.();
      bomba.cancelar = null;
    }
  }

  /** Cancela o alarme da bomba, se houver (fim do duelo, sala apagada). */
  #apagarBomba(sala: Sala): void {
    const bomba = sala.duelo?.bomba;
    if (!bomba) return;
    bomba.cancelar?.();
    bomba.cancelar = null;
    bomba.acesaDesde = null;
  }

  /** BUM: quem estava com a bomba sai com a pior posição em disputa (FR-012). */
  #explodir(sala: Sala): void {
    const duelo = sala.duelo!;
    const quem = duelo.comBomba!;
    this.#apagarBomba(sala);
    duelo.bomba = null;
    duelo.comBomba = null;
    duelo.explodiu = quem;
    this.#eliminarDuelista(sala, quem, "explodiu");
    duelo.etapa = "explosao";
    this.#armarAlarme(sala, EXPLOSAO_DUELO_MS, () => this.#depoisDaExplosao(sala, quem));
    this.transmitir(sala);
  }

  /** Depois da cena: bomba nova no próximo depois de quem explodiu (FR-013), ou o vencedor (FR-014). */
  #depoisDaExplosao(sala: Sala, quem: number): void {
    const duelo = sala.duelo!;
    if (duelo.vivos.length >= 2) this.#abrirPerguntaDuelo(sala, proximoDaOrdem(duelo, quem)!);
    else this.#declararVencedor(sala);
  }

  /** Tira o duelista do duelo e grava a posição que ele ganhou (FR-012, FR-024). */
  #eliminarDuelista(sala: Sala, id: number, motivo: "explodiu" | "saiu"): void {
    const duelo = sala.duelo!;
    if (!eliminar(duelo, id, motivo)) return;
    sala.desempate.set(id, duelo.eliminados.at(-1)!.posicao);
  }

  /**
   * No duelo, só quem ainda disputa segura o jogo (FR-023): quem não duela, quem já explodiu e todos
   * na tela do vencedor só assistem, e cair ou sair os deixa fora, sem pausa.
   */
  #soAssisteAoDuelo(sala: Sala, jogador: Jogador): boolean {
    const duelo = sala.duelo;
    if (sala.fase !== "duelo" || !duelo) return false;
    return duelo.etapa === "vencedor" || !duelo.vivos.includes(jogador.id);
  }

  /**
   * Duelista que ficou fora (continuar sem ele, remoção) sai do duelo com a pior posição em disputa
   * (FR-024). Se estava com a bomba, ela passa ao próximo com pergunta nova e o mesmo pavio; se
   * sobrar um, ele vence (FR-025, research.md §5).
   */
  #tirarAusentesDoDuelo(sala: Sala): void {
    const duelo = sala.duelo;
    if (!duelo || duelo.etapa === "vencedor") return;
    const dono = duelo.comBomba;
    let saiuODono = false;
    for (const id of [...duelo.vivos]) {
      if (duelo.vivos.length < 2) break; // o último que sobra é o vencedor, mesmo ausente
      const jogador = sala.jogadores.find((j) => j.id === id);
      if (jogador && jogador.situacao !== "fora") continue;
      this.#eliminarDuelista(sala, id, "saiu");
      if (id === dono) saiuODono = true;
    }
    if (duelo.vivos.length < 2) this.#declararVencedor(sala);
    else if (saiuODono && duelo.etapa === "pergunta") this.#abrirPerguntaDuelo(sala, proximoDaOrdem(duelo, dono!)!);
  }

  /** Sobrou um: ele fica com o melhor lugar do grupo (FR-014). */
  #declararVencedor(sala: Sala): void {
    const duelo = sala.duelo!;
    this.#pararAlarme(sala);
    this.#apagarBomba(sala);
    duelo.bomba = null;
    duelo.comBomba = null;
    duelo.pergunta = null;
    duelo.chutes = [];
    const vencedor = duelo.vivos[0];
    if (vencedor !== undefined) sala.desempate.set(vencedor, duelo.lugar);
    duelo.etapa = "vencedor";
    this.transmitir(sala);
  }

  #abrirRodada(sala: Sala): void {
    // Uma pergunta nova por rodada aberta, sem repetir as desta partida (research.md §7).
    const daCategoria = this.#banco.filter((p) => p.categoria === sala.config.categoria);
    const daPartida = new Set(sala.perguntasDaPartida.map((p) => p.id));
    const pergunta = sortearUma(daCategoria, sala.perguntasUsadas, daPartida);
    sala.perguntasDaPartida.push(pergunta);
    sala.rodada = {
      pergunta,
      prazo: this.agora() + DURACAO_CHUTE_MS,
      chutes: new Map(),
      votos: new Map(),
      resultado: null,
      restanteAoEncerrar: null,
    };
    sala.fase = "chute";
    sala.encerramentoChute = null;
    this.#armarAlarme(sala, DURACAO_CHUTE_MS, () => this.#encerrarChute(sala, "tempo"));
    this.transmitir(sala);
  }

  /** Fim do chute: congela o cronômetro, mostra o motivo e espera 2,5 s antes da votação (FR-010a). */
  #encerrarChute(sala: Sala, motivo: Encerramento): void {
    const rodada = sala.rodada!;
    rodada.restanteAoEncerrar = Math.max(0, rodada.prazo - this.agora());
    sala.encerramentoChute = motivo;
    this.#armarAlarme(sala, PAUSA_FIM_CHUTE_MS, () => this.#abrirVotacao(sala));
    this.transmitir(sala);
  }

  #abrirVotacao(sala: Sala): void {
    sala.fase = "votacao";
    sala.encerramentoChute = null;
    this.transmitir(sala);
  }

  /** Calcula o resultado e soma os pontos. Só acontece uma vez por rodada, ao sair da votação. */
  #abrirRevelacao(sala: Sala): void {
    const rodada = sala.rodada!;
    const resultado = pontuarRodada(rodada.chutes, rodada.votos, rodada.pergunta, sala.config.criterio);
    rodada.resultado = resultado;
    for (const jogador of sala.jogadores) {
      const motivos = resultado.ganhos.get(jogador.id) ?? [];
      jogador.pontos += motivos.reduce((soma, m) => soma + m.pontos, 0);
      if (motivos.some((m) => m.texto === "achou o trouxa")) jogador.votosCertos += 1;
      if (resultado.trouxas.includes(jogador.id)) jogador.vezesTrouxa += 1;
    }
    sala.fase = "revelacao";
    this.transmitir(sala);
  }

  #armarAlarme(sala: Sala, ms: number, acao: () => void): void {
    this.#pararAlarme(sala);
    const cancelar = this.#agendar(ms, () => {
      sala.alarme = null;
      if (this.salas.get(sala.codigo) === sala) acao(); // a sala pode ter sido apagada
    });
    sala.alarme = { prazo: this.agora() + ms, acao, cancelar };
  }

  #pararAlarme(sala: Sala): void {
    sala.alarme?.cancelar();
    sala.alarme = null;
  }

  /** Para o alarme e devolve o que faltava, para retomar depois com o mesmo tempo (research.md §3). */
  #pausarAlarme(sala: Sala): AlarmeGuardado | null {
    const alarme = sala.alarme;
    if (!alarme) return null;
    this.#pararAlarme(sala);
    return { restanteMs: Math.max(0, alarme.prazo - this.agora()), acao: alarme.acao };
  }

  /**
   * Arma de novo o alarme guardado pela pausa. No chute ainda aberto, o prazo da rodada
   * é empurrado para a frente: o cronômetro continua de onde parou.
   */
  #retomarAlarme(sala: Sala, guardado: AlarmeGuardado | null): void {
    if (!guardado) return;
    if (sala.fase === "chute" && !sala.encerramentoChute && sala.rodada) {
      sala.rodada.prazo = this.agora() + guardado.restanteMs;
    }
    this.#armarAlarme(sala, guardado.restanteMs, guardado.acao);
  }

  /**
   * Antes de criar ou entrar numa sala, solta o lugar que esta conexão já ocupava.
   * No lobby sem partida, o jogador antigo sai da lista; um espectador sai sempre. Com a partida
   * em andamento o lugar do jogador fica, como numa queda: ele pode voltar pelo link.
   */
  #liberarLugarAnterior(canal: Canal): void {
    this.#cancelarPedidosDoCanal(canal); // pediu para voltar e desistiu: entrou como novo
    const anterior = this.exigir(canal);
    if (typeof anterior === "string") return;
    this.desligar(canal);
    const { sala, jogador, token } = anterior;
    if (!jogador) {
      sala.espectadores = sala.espectadores.filter((e) => e.token !== token);
      if (token === sala.anfitriaoToken) sala.config.anfitriaoJoga = true; // foi embora: o comando passa
    } else if (sala.fase === "lobby" && !sala.partidaParada) {
      this.#tirarDaLista(sala, jogador);
    }
    // Sem ninguém na sala, ela é encerrada.
    if (this.#vazia(sala)) return this.encerrar(sala);
    this.#mudouPresenca(sala);
  }

  #adicionarJogador(sala: Sala, token: string, apelido: string, boneco: Boneco): Jogador {
    const jogador: Jogador = {
      id: sala.proximoId++,
      token,
      apelido,
      boneco,
      pontos: 0,
      vezesTrouxa: 0,
      votosCertos: 0,
      situacao: "conectado",
      caiuEm: null,
      motivoFora: null,
      foto: null,
      versaoFoto: 0,
    };
    sala.jogadores.push(jogador);
    return jogador;
  }
}

/** Fases com uma rodada em andamento: é nelas que valem a pausa e a regra dos 4. */
const EM_JOGO: readonly Fase[] = ["chute", "votacao", "revelacao", "trouxa", "distancias", "placar"];

/** Ausente: sem conexão (caiu ou pendente) ou fora. Quem aguarda vaga está assistindo. */
function ausente(jogador: Jogador): boolean {
  return jogador.situacao === "caiu" || jogador.situacao === "pendente" || jogador.situacao === "fora";
}

/* ---------- Conferência dos dados que chegam da rede ---------- */

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function ehBooleano(valor: unknown): valor is boolean {
  return typeof valor === "boolean";
}

function umDe<T>(opcoes: readonly T[], valor: unknown): valor is T {
  return opcoes.includes(valor as T);
}

/** Categoria, rodadas e critério válidos (data-model.md: Config). */
function lerConfig(valor: unknown): Omit<Config, "anfitriaoJoga"> | null {
  if (!ehObjeto(valor)) return null;
  const { categoria, rodadas, criterio } = valor;
  if (!umDe(CATEGORIAS, categoria) || !umDe(OPCOES_RODADAS, rodadas) || !umDe(CRITERIOS, criterio)) return null;
  return { categoria, rodadas, criterio };
}

/** Apelido de 1 a 8 caracteres, sem espaços nas pontas (data-model.md: Jogador.apelido). */
function lerApelido(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const apelido = valor.trim().replace(/\s+/g, " ");
  // Conta letras de verdade: "ç" e emojis valem um caractere cada.
  const tamanho = [...new Intl.Segmenter("pt-BR").segment(apelido)].length;
  if (tamanho < 1 || tamanho > MAX_APELIDO) return null;
  if (/[\p{Cc}\p{Cf}]/u.test(apelido)) return null; // caracteres invisíveis ou de controle
  return apelido;
}

/** Código e token de um aparelho (retomar e voltar). */
function lerSessao(valor: unknown): { codigo: string; token: string } | null {
  if (!ehObjeto(valor) || typeof valor.codigo !== "string" || typeof valor.token !== "string") return null;
  return { codigo: valor.codigo, token: valor.token };
}

function lerBoneco(valor: unknown): Boneco | null {
  return umDe(BONECOS, valor) ? valor : null;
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
