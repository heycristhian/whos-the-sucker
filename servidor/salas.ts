// Salas em memória e a ligação entre cada conexão e o seu lugar na sala.
// Modelo: specs/001-partida-basica/data-model.md. Mensagens: contracts/mensagens.md.
// Parte 2 (presença, pausa, saídas): specs/002-entradas-e-saidas/data-model.md e research.md.
import { randomBytes, randomInt } from "node:crypto";
import type {
  Boneco,
  ClienteParaServidor,
  CodigoErro,
  Config,
  Encerramento,
  Fase,
  MotivoFora,
  NomePedido,
  Pedidos,
  Pergunta,
  Resposta,
  ServidorParaCliente,
  Situacao,
} from "../compartilhado/mensagens.ts";
import {
  BONECOS,
  CATEGORIAS,
  CRITERIOS,
  DURACAO_CHUTE_MS,
  ERROS,
  MAX_APELIDO,
  MAX_JOGADORES,
  MIN_JOGADORES,
  OPCOES_RODADAS,
  PAUSA_FIM_CHUTE_MS,
  TOLERANCIA_QUEDA_MS,
} from "../compartilhado/mensagens.ts";
import { lerChute, pontuarRodada, type ResultadoRodada } from "../compartilhado/regras.ts";
import { BANCO, sortearUma } from "./perguntas.ts";
import { conectados } from "./presenca.ts";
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
}

/** Quem assiste sem jogar (data-model.md: Espectador). */
export interface Espectador {
  token: string;
  apelido: string | null; // null para o antigo anfitrião espectador
  boneco: Boneco | null;
  atrasado: boolean; // chegou com a partida em andamento: entra como jogador no próximo lobby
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
  readonly #quedas = new Map<string, () => void>(); // alarme de 15 s de quem caiu, por "codigo:token"
  readonly agora: () => number;
  readonly #agendar: Agendar;
  readonly #banco: readonly Pergunta[];

  constructor(opcoes: OpcoesSalas = {}) {
    this.agora = opcoes.agora ?? Date.now;
    this.#agendar = opcoes.agendar ?? agendarDeVerdade;
    this.#banco = opcoes.banco ?? BANCO;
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
   * Se o jogador tinha caído, volta a ficar conectado. Devolve se a situação dele mudou,
   * para quem chamou saber se precisa avisar a sala toda (o boneco acende de novo).
   */
  ligar(canal: Canal, sala: Sala, token: string): boolean {
    this.#ligacoes.set(canal.id, { canal, codigo: sala.codigo, token });
    const jogador = sala.jogadores.find((j) => j.token === token);
    return jogador ? this.#marcarConectado(sala, jogador) : false;
  }

  /**
   * O jogador está de volta (data-model.md: transições de Jogador.situacao): caído, pendente ou
   * dispensado voltam a "conectado". Se era o último que o jogo esperava, a pausa acaba sozinha (FR-010).
   */
  #marcarConectado(sala: Sala, jogador: Jogador): boolean {
    if (jogador.situacao === "conectado" || jogador.situacao === "aguardando") return false;
    jogador.situacao = "conectado";
    jogador.caiuEm = null;
    jogador.motivoFora = null;
    this.#cancelarQueda(sala, jogador.token);
    if (sala.pendentes.delete(jogador.id) && sala.pendentes.size === 0) this.#despausar(sala);
    return true;
  }

  /**
   * Solta a conexão (ela caiu, a aba fechou ou o aparelho foi para outra sala).
   * Quando era a última conexão de um jogador, ele passa a "caiu" (research.md §2): o jogo
   * segue e o boneco dele fica apagado. Várias abas do mesmo navegador são o mesmo jogador.
   */
  desligar(canal: Canal): void {
    const ligacao = this.#ligacoes.get(canal.id);
    if (!ligacao) return;
    this.#ligacoes.delete(canal.id);
    const sala = this.salas.get(ligacao.codigo);
    if (!sala || this.#temConexao(sala, ligacao.token)) return;
    const jogador = sala.jogadores.find((j) => j.token === ligacao.token);
    if (jogador?.situacao !== "conectado") return;
    jogador.situacao = "caiu";
    jogador.caiuEm = this.agora();
    // Se não voltar em 15 s, o anfitrião é perguntado (FR-003).
    this.#cancelarQueda(sala, jogador.token);
    this.#quedas.set(`${sala.codigo}:${jogador.token}`, this.#agendar(TOLERANCIA_QUEDA_MS, () => this.#venceuQueda(sala, jogador)));
    // Um ausente nunca segura a fase (FR-004): pode ter sido o último que faltava.
    if (!this.#conferirFimDaFase(sala)) this.transmitir(sala);
  }

  #cancelarQueda(sala: Sala, token: string): void {
    const chave = `${sala.codigo}:${token}`;
    this.#quedas.get(chave)?.();
    this.#quedas.delete(chave);
  }

  /**
   * 15 s sem voltar. Com a partida em andamento, o jogador vira pendente e a sala pausa até o
   * anfitrião decidir (FR-003, pergunta 1 do clarify). No lobby e no fim não há o que pausar.
   */
  #venceuQueda(sala: Sala, jogador: Jogador): void {
    this.#quedas.delete(`${sala.codigo}:${jogador.token}`);
    if (this.salas.get(sala.codigo) !== sala || jogador.situacao !== "caiu") return;
    if (sala.fase === "lobby" || sala.fase === "fim") return;
    jogador.situacao = "pendente";
    this.#esperarPor(sala, jogador);
    this.transmitir(sala);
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
    if (regras.jogador && !jogador) return "soJogador";
    if (regras.fases && !regras.fases.includes(sala.fase)) return "foraDeFase";
    // Na pausa, nenhuma ação de jogo vale (FR-009). Sair, remover e decidir a espera não pedem fase.
    if (regras.fases && sala.pausa) return "pausado";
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
    this.#pararAlarme(sala);
    for (const jogador of sala.jogadores) this.#cancelarQueda(sala, jogador.token);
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

  entrarSala(canal: Canal, dados: unknown): Pedidos["entrarSala"][1] {
    if (!ehObjeto(dados)) return falha("pedidoInvalido");
    const sala = typeof dados.codigo === "string" ? this.buscar(dados.codigo) : undefined;
    if (!sala) return falha("salaInexistente");
    if (sala.fase !== "lobby") return falha("partidaEmAndamento");

    // Se este aparelho já tem um lugar nesta sala (a resposta anterior demorou e a pessoa tentou
    // de novo), esse lugar não conta: ele vai ser trocado pelo novo.
    const meu = this.exigir(canal);
    const outros = sala.jogadores.filter((j) => typeof meu === "string" || meu.sala !== sala || j !== meu.jogador);
    if (outros.length >= MAX_JOGADORES) return falha("salaCheia");

    const apelido = lerApelido(dados.apelido);
    if (!apelido) return falha("apelidoInvalido");
    const igual = (outro: string) => outro.toLocaleLowerCase("pt-BR") === apelido.toLocaleLowerCase("pt-BR");
    if (outros.some((j) => igual(j.apelido))) return falha("apelidoRepetido");
    const boneco = lerBoneco(dados.boneco);
    if (!boneco) return falha("pedidoInvalido");

    // Tudo certo: só agora solta o lugar antigo, para não sobrar jogador sem aparelho.
    this.#liberarLugarAnterior(canal);
    const token = gerarToken();
    this.#adicionarJogador(sala, token, apelido, boneco);
    this.ligar(canal, sala, token);
    this.tocar(sala);
    this.transmitir(sala);
    return { ok: true, codigo: sala.codigo, token };
  }

  /** Volta ao mesmo lugar depois que a conexão caiu ou a página recarregou (research.md §5). */
  retomar(canal: Canal, dados: unknown): Pedidos["retomar"][1] {
    if (!ehObjeto(dados) || typeof dados.codigo !== "string" || typeof dados.token !== "string") {
      return falha("pedidoInvalido");
    }
    const sala = this.buscar(dados.codigo);
    if (!sala) return falha("salaInexistente");
    const token = dados.token;
    const jogador = sala.jogadores.find((j) => j.token === token);
    const temLugar = token === sala.anfitriaoToken || jogador;
    if (!temLugar) return falha("semSala");
    // Quem saiu ou foi removido só volta tocando em "Voltar para a sala" (FR-013), nunca sozinho.
    if (jogador?.situacao === "fora" && jogador.motivoFora !== "dispensado") return falha("voceSaiu");

    const voltou = this.ligar(canal, sala, token);
    this.tocar(sala);
    // Se o jogador estava caído, todos precisam ver o boneco acender; senão, só ele recebe a foto.
    if (voltou) this.transmitir(sala);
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

  /* ---------- Pedidos da rodada (US1) ---------- */
  // Estados e transições: data-model.md, seção "Estados da sala".

  comecar(canal: Canal, _dados: unknown): Pedidos["comecar"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["lobby"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    const total = sala.jogadores.length;
    if (total < MIN_JOGADORES || total > MAX_JOGADORES) return falha("poucosJogadores");

    for (const j of sala.jogadores) Object.assign(j, { pontos: 0, vezesTrouxa: 0, votosCertos: 0 });
    sala.perguntasDaPartida = []; // sorteadas uma por rodada, ao abrir cada uma
    sala.numeroRodada = 1;
    this.tocar(sala);
    this.#abrirRodada(sala);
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
    this.#despausar(sala);
    this.transmitir(sala);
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
   * trouxa (ou revelação sem chutes) → placar, ou fim na última rodada; placar → próxima rodada.
   */
  avancar(canal: Canal, dados: unknown): Pedidos["avancar"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["trouxa", "placar", "revelacao"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    // O anfitrião diz de qual fase quer sair. Um segundo toque chega com a fase antiga e é recusado,
    // em vez de pular o placar ou a rodada seguinte.
    if (!ehObjeto(dados) || dados.de !== sala.fase) return falha("foraDeFase");
    if (sala.fase === "revelacao" && sala.rodada!.chutes.size > 0) return falha("foraDeFase");

    this.tocar(sala);
    if (sala.fase === "placar") {
      sala.numeroRodada += 1;
      this.#abrirRodada(sala);
    } else {
      sala.fase = sala.numeroRodada >= sala.config.rodadas ? "fim" : "placar";
      this.transmitir(sala);
    }
    return { ok: true };
  }

  /**
   * Fim da partida: volta todos ao lobby da mesma sala, com pontos e prêmios zerados (FR-029).
   * As perguntas usadas continuam marcadas, para a próxima partida trazer outras (FR-009a).
   */
  jogarDeNovo(canal: Canal, _dados: unknown): Pedidos["jogarDeNovo"][1] {
    const contexto = this.exigir(canal, { anfitriao: true, fases: ["fim"] });
    if (typeof contexto === "string") return falha(contexto);
    const { sala } = contexto;
    for (const j of sala.jogadores) Object.assign(j, { pontos: 0, vezesTrouxa: 0, votosCertos: 0 });
    sala.fase = "lobby";
    sala.rodada = null;
    sala.numeroRodada = 0;
    sala.perguntasDaPartida = [];
    sala.encerramentoChute = null;
    this.tocar(sala);
    this.transmitir(sala);
    return { ok: true };
  }

  /* ---------- Passagem de fase ---------- */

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
   * No lobby, o jogador antigo sai da sala. Com a partida em andamento o lugar fica:
   * quem cuida disso é a feature "Entradas e saídas".
   */
  #liberarLugarAnterior(canal: Canal): void {
    const anterior = this.exigir(canal);
    if (typeof anterior === "string") return;
    this.desligar(canal);
    const { sala, jogador, anfitriao } = anterior;
    if (sala.fase !== "lobby") return;
    if (jogador) sala.jogadores = sala.jogadores.filter((j) => j !== jogador);
    if (anfitriao) {
      // O anfitrião foi para outra sala: o comando passa para quem entrou primeiro.
      // Sem ninguém na sala, ela é encerrada.
      const proximo = sala.jogadores[0];
      if (!proximo) return this.encerrar(sala);
      sala.anfitriaoToken = proximo.token;
      sala.config.anfitriaoJoga = true;
    }
    this.transmitir(sala);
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
    };
    sala.jogadores.push(jogador);
    return jogador;
  }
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
