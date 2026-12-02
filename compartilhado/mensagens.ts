// Tipos das mensagens entre aparelho e servidor.
// Fonte: specs/001-partida-basica/contracts/mensagens.md e data-model.md.
// Este arquivo só tem tipos e textos: nada aqui guarda segredo.

/* ---------- Valores básicos (data-model.md) ---------- */

export type Categoria = "gerais"; // Config.categoria
export type Rodadas = 3 | 5 | 10 | 15; // Config.rodadas
export type Criterio = "diferenca" | "proporcao"; // Config.criterio
export type Boneco = "menino" | "menina"; // Jogador.boneco
export type Fase = "lobby" | "chute" | "votacao" | "revelacao" | "trouxa" | "placar" | "fim"; // Sala.fase
export type Encerramento = "todos" | "tempo"; // Sala.encerramentoChute

export const CATEGORIAS: readonly Categoria[] = ["gerais"];
export const OPCOES_RODADAS: readonly Rodadas[] = [3, 5, 10, 15];
export const CRITERIOS: readonly Criterio[] = ["diferenca", "proporcao"];
export const BONECOS: readonly Boneco[] = ["menino", "menina"];

export const MIN_JOGADORES = 4;
export const MAX_JOGADORES = 16;
export const MAX_APELIDO = 8;
export const DURACAO_CHUTE_MS = 30_000;
export const PAUSA_FIM_CHUTE_MS = 2_500;

export interface Config {
  categoria: Categoria;
  rodadas: Rodadas;
  criterio: Criterio;
  anfitriaoJoga: boolean; // Config.anfitriaoJoga
}

export const CONFIG_PADRAO: Omit<Config, "anfitriaoJoga"> = {
  categoria: "gerais",
  rodadas: 5,
  criterio: "diferenca",
};

/** Pergunta como está no banco. Só o servidor tem a resposta (`certa`). */
export interface Pergunta {
  id: string;
  texto: string;
  unidade: string;
  certa: number;
  ano: boolean;
  categoria: Categoria;
  fonte: string;
}

/* ---------- Erros ---------- */

// Textos que aparecem na tela quando o servidor recusa um pedido.
export const ERROS = {
  salaInexistente: "Não achamos essa sala. Confira o código.",
  salaCheia: "A sala está cheia (16 jogadores).",
  apelidoInvalido: `O apelido precisa ter de 1 a ${MAX_APELIDO} letras.`,
  apelidoRepetido: "Já tem alguém com esse apelido na sala.",
  partidaEmAndamento: "A partida já começou.",
  poucosJogadores: `Precisa de pelo menos ${MIN_JOGADORES} jogadores para começar.`,
  chuteInvalido: "Digite um número. Ex.: 1500 ou 4,5.",
  chuteComMilhar: "Digite sem ponto de milhar. Ex.: 1500.",
  votoEmSiMesmo: "Não dá para votar em você mesmo.",
  jaEnviado: "Você já enviou.",
  foraDeFase: "Agora não dá para fazer isso.",
  soAnfitriao: "Só o anfitrião pode fazer isso.",
  soJogador: "Só quem está jogando pode fazer isso.",
  pedidoInvalido: "Pedido inválido.",
  semSala: "Você não está numa sala.",
} as const;

export type CodigoErro = keyof typeof ERROS;

/* ---------- Pedidos do aparelho ao servidor ---------- */

/** Toda resposta é ok com dados extras, ou um erro em português. */
export type Resposta<T extends object = object> = ({ ok: true } & T) | { ok: false; erro: string };

export type Vazio = Record<string, never>;

export interface DadosCriarSala {
  config: Config;
  apelido?: string; // só quando o anfitrião joga
  boneco?: Boneco;
}

export interface DadosEntrarSala {
  codigo: string;
  apelido: string;
  boneco: Boneco;
}

export interface Sessao {
  codigo: string;
  token: string;
}

/** Cada pedido: [dados enviados, resposta recebida]. */
export interface Pedidos {
  criarSala: [DadosCriarSala, Resposta<Sessao>];
  entrarSala: [DadosEntrarSala, Resposta<Sessao>];
  retomar: [Sessao, Resposta];
  configurar: [Omit<Config, "anfitriaoJoga">, Resposta];
  comecar: [Vazio, Resposta];
  chutar: [{ texto: string }, Resposta];
  votar: [{ id: number }, Resposta];
  encerrarVotacao: [Vazio, Resposta];
  revelarTrouxa: [Vazio, Resposta];
  avancar: [{ de: Fase }, Resposta]; // a fase que o anfitrião viu ao tocar: evita toque duplo
  jogarDeNovo: [Vazio, Resposta];
}

export type NomePedido = keyof Pedidos;

/** Formato que o Socket.IO usa para tipar os eventos do aparelho para o servidor. */
export type ClienteParaServidor = {
  [E in NomePedido]: (dados: Pedidos[E][0], responder: (resposta: Pedidos[E][1]) => void) => void;
};

export interface ServidorParaCliente {
  estado: (foto: Foto) => void;
  salaEncerrada: () => void;
}

/* ---------- A foto (o que cada aparelho pode ver) ---------- */

export interface JogadorVisivel {
  id: number;
  apelido: string;
  boneco: Boneco;
}

export interface Voce {
  anfitriao: boolean;
  espectador: boolean;
  id: number | null; // null para o anfitrião que só assiste
}

/** Pergunta sem a resposta certa. */
export interface PerguntaVisivel {
  texto: string;
  unidade: string;
  ano: boolean;
}

export interface Motivo {
  pontos: number;
  texto: string;
}

interface FotoBase {
  codigo: string;
  config: Config;
  voce: Voce;
  jogadores: JogadorVisivel[];
}

export interface FotoLobby extends FotoBase {
  fase: "lobby";
  podeComecar: boolean;
}

export interface FotoChute extends FotoBase {
  fase: "chute";
  numeroRodada: number;
  totalRodadas: number;
  pergunta: PerguntaVisivel;
  restanteMs: number;
  quemChutou: number[];
  seuChute: number | null;
  encerramento: Encerramento | null;
}

export interface FotoVotacao extends FotoBase {
  fase: "votacao";
  pergunta: PerguntaVisivel;
  chutes: number[]; // só valores, do menor para o maior
  quemFalta: number[];
  seuChute: number | null;
  seuVoto: number | null;
}

export interface FotoRevelacao extends FotoBase {
  fase: "revelacao";
  pergunta: PerguntaVisivel;
  contagemVotos: Record<number, number>;
  respostaCerta: number;
  criterioAplicado: Criterio;
  semChutes: boolean;
  ehUltimaRodada: boolean;
}

export interface TrouxaVisivel {
  id: number;
  chute: number;
  votantes: number[];
}

export interface FotoTrouxa extends Omit<FotoRevelacao, "fase"> {
  fase: "trouxa";
  trouxas: TrouxaVisivel[];
}

export interface LinhaPlacar {
  id: number;
  posicao: number;
  pontos: number;
  chute: number | null;
  motivos: Motivo[];
}

export interface FotoPlacar extends FotoBase {
  fase: "placar";
  pergunta: PerguntaVisivel; // para mostrar os chutes no formato certo (ano sem ponto)
  linhas: LinhaPlacar[];
}

export interface Colocado {
  posicao: number;
  id: number;
  pontos: number;
}

export interface Premio {
  tipo: "maiorTrouxa" | "detector";
  ids: number[];
  quantidade: number;
}

export interface FotoFim extends FotoBase {
  fase: "fim";
  podio: Colocado[];
  demais: Colocado[];
  premios: Premio[];
}

export type Foto =
  | FotoLobby
  | FotoChute
  | FotoVotacao
  | FotoRevelacao
  | FotoTrouxa
  | FotoPlacar
  | FotoFim;
