// Tipos das mensagens entre aparelho e servidor.
// Fonte: specs/001-partida-basica/contracts/mensagens.md e data-model.md,
// ampliados por specs/002-entradas-e-saidas/contracts/mensagens.md e data-model.md,
// por specs/003-duelo-da-bomba/contracts/mensagens.md e data-model.md,
// e por specs/005-personagens-e-foto/contracts/mensagens.md e data-model.md.
// Este arquivo só tem tipos e textos: nada aqui guarda segredo.

/* ---------- Valores básicos (data-model.md) ---------- */

export type Categoria = "gerais"; // Config.categoria
export type Rodadas = 3 | 5 | 10 | 15; // Config.rodadas
export type Criterio = "diferenca" | "proporcao"; // Config.criterio
/** Personagem do jogador (parte 5, data-model.md: Personagem.id; Jogador.boneco). */
export type Boneco =
  | "menina"
  | "menino"
  | "esponjoso"
  | "estrelao"
  | "picadoido"
  | "seurosquinha"
  | "ograo"
  | "caomedroso"
  | "meninodobarril"
  | "seualuguel"
  | "dentucinha"
  | "cincofios"
  | "mestreorelha"
  | "lorderespirador"
  | "pilula"
  | "morcegao";
export type Fase = "lobby" | "chute" | "votacao" | "revelacao" | "trouxa" | "distancias" | "placar" | "duelo" | "fim"; // Sala.fase
export type Encerramento = "todos" | "tempo"; // Sala.encerramentoChute

/**
 * Situação do jogador na sala (parte 2, data-model.md: Jogador.situacao):
 * conectado; caiu (sem conexão há menos de 15 s); pendente (o jogo pausou por ele);
 * fora (saiu, removido ou dispensado: mantém os pontos); aguardando (voltou com a sala cheia).
 */
export type Situacao = "conectado" | "caiu" | "pendente" | "fora" | "aguardando";
export type MotivoFora = "saiu" | "removido" | "dispensado"; // Jogador.motivoFora

export const CATEGORIAS: readonly Categoria[] = ["gerais"];
export const OPCOES_RODADAS: readonly Rodadas[] = [3, 5, 10, 15];
export const CRITERIOS: readonly Criterio[] = ["diferenca", "proporcao"];
/** Personagens, na ordem da escolha; o primeiro vem marcado (parte 5, data-model.md: Personagem). */
export const PERSONAGENS: Record<Boneco, { nome: string }> = {
  menina: { nome: "Menina" },
  menino: { nome: "Menino" },
  esponjoso: { nome: "Esponjoso" },
  estrelao: { nome: "Estrelão" },
  picadoido: { nome: "Pica-Doido" },
  seurosquinha: { nome: "Seu Rosquinha" },
  ograo: { nome: "Ogrão" },
  caomedroso: { nome: "Cão Medroso" },
  meninodobarril: { nome: "Menino do Barril" },
  seualuguel: { nome: "Seu Aluguel" },
  dentucinha: { nome: "Dentucinha" },
  cincofios: { nome: "Cinco-Fios" },
  mestreorelha: { nome: "Mestre Orelha" },
  lorderespirador: { nome: "Lorde Respirador" },
  pilula: { nome: "Pílula" },
  morcegao: { nome: "Morcegão" },
};
/** Personagens, na ordem da escolha; o primeiro vem marcado (parte 5, data-model.md: Personagem). */
export const BONECOS = Object.keys(PERSONAGENS) as readonly Boneco[];
/** Teto da lista de personagens (parte 5, FR-001). */
export const MAX_PERSONAGENS = 16;

/* Foto do jogador (parte 5, data-model.md: "Constantes novas"). */
/** Lado, em pixels, da foto quadrada preparada no aparelho, e o maior aceito pelo servidor. */
export const LADO_FOTO = 256;
/** Maior foto aceita, em bytes. */
export const MAX_FOTO_BYTES = 65_536;

export const MIN_JOGADORES = 4;
export const MAX_JOGADORES = 16;
export const MAX_APELIDO = 8;
export const DURACAO_CHUTE_MS = 30_000;
export const PAUSA_FIM_CHUTE_MS = 2_500;
/** Quanto tempo sem conexão ainda conta como queda de sinal, e não como ausência (parte 2). */
export const TOLERANCIA_QUEDA_MS = 15_000;

/* Duelo da bomba (parte 3, data-model.md: "Constantes novas"). */
/** Menor e maior tempo aceso de uma bomba. O momento sorteado nunca sai do servidor. */
export const PAVIO_MIN_MS = 40_000;
export const PAVIO_MAX_MS = 75_000;
export const ABERTURA_DUELO_MS = 5_000;
/** A resposta certa fica na tela depois do acerto, com a bomba parada. */
export const RESPOSTA_DUELO_MS = 2_000;
export const EXPLOSAO_DUELO_MS = 3_000;
/** Acerto no duelo: até 10% de distância da resposta. */
export const MARGEM_DUELO = 0.1;
/** Quantos chutes da pergunta atual vão na foto. */
export const CHUTES_VISIVEIS_DUELO = 4;

/** Etapas da fase "duelo" (data-model.md: Duelo.etapa). */
export type EtapaDuelo = "abertura" | "pergunta" | "acerto" | "explosao" | "vencedor";
/** "mais": a resposta é maior que o chute (data-model.md: ChuteDuelo.dica). */
export type DicaDuelo = "mais" | "menos" | "acertou";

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
  pausado: "O jogo está pausado.",
  voceSaiu: "Você saiu desta sala.",
  lugarAssumido: "Seu lugar foi assumido em outro aparelho.",
  jogadorPresente: "Esse jogador já está na sala.",
  pedidoEncerrado: "Esse pedido não vale mais.",
  soComBomba: "Só quem está com a bomba pode chutar.",
  chuteRepetido: "Esse número já foi chutado nesta pergunta.",
  fotoInvalida: "Não deu para usar essa foto. Tente outra.",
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
  // Parte 2: entradas e saídas (specs/002-entradas-e-saidas/contracts/mensagens.md)
  voltar: [Sessao, Resposta]; // quem saiu ou foi removido toca em "Voltar para a sala"
  sair: [Vazio, Resposta];
  remover: [{ id: number }, Resposta];
  decidirEspera: [{ esperar: boolean }, Resposta]; // não esperar = continuar sem, ou desistir de esperar
  consultarSala: [{ codigo: string }, Resposta<InfoSala>];
  pedirVolta: [{ codigo: string; id: number }, Resposta<{ pedido: number }>];
  responderVolta: [{ pedido: number; aprovar: boolean }, Resposta];
  encerrarPartida: [Vazio, Resposta];
  // Parte 3: duelo da bomba (specs/003-duelo-da-bomba/contracts/mensagens.md)
  chutarDuelo: [{ texto: string }, Resposta]; // só quem está com a bomba
  // Parte 5: foto do jogador (specs/005-personagens-e-foto/contracts/mensagens.md)
  definirFoto: [{ imagem: Imagem | null }, Resposta]; // a própria foto; null remove
}

/** Bytes de uma foto JPEG (no servidor chega como Buffer, que é um Uint8Array). */
export type Imagem = Uint8Array | ArrayBuffer;

/** O que um aparelho sem lugar na sala pode saber antes de entrar (consultarSala). */
export interface InfoSala {
  emAndamento: boolean;
  cheia: boolean;
  ausentes: { id: number; apelido: string; boneco: Boneco; foto: Imagem | null }[];
}

/** Motivo do aviso `removido`: o anfitrião removeu, ou a pessoa saiu por outra aba. */
export type MotivoRemovido = "removido" | "saiu";

export type NomePedido = keyof Pedidos;

/** Formato que o Socket.IO usa para tipar os eventos do aparelho para o servidor. */
export type ClienteParaServidor = {
  [E in NomePedido]: (dados: Pedidos[E][0], responder: (resposta: Pedidos[E][1]) => void) => void;
};

export interface ServidorParaCliente {
  estado: (foto: Foto) => void;
  salaEncerrada: () => void;
  removido: (dados: { motivo: MotivoRemovido }) => void;
  voltaAprovada: (sessao: Sessao) => void; // só para a conexão que pediu
  voltaRecusada: (dados: { motivo: string }) => void;
  /** Foto de um jogador da sala, nova ou removida (imagem null). Nunca vai para outra sala. */
  fotoJogador: (dados: { id: number; versao: number; imagem: Imagem | null }) => void;
}

/* ---------- A foto (o que cada aparelho pode ver) ---------- */

export interface JogadorVisivel {
  id: number;
  apelido: string;
  boneco: Boneco;
  situacao: Situacao; // caiu, pendente e fora aparecem com o boneco apagado
  foto: number | null; // versão da foto (chega à parte, em fotoJogador), ou null sem foto
}

export interface Voce {
  anfitriao: boolean;
  espectador: boolean; // todo aparelho que não é jogador na mesa: vê a tela de espectador
  id: number | null; // null para quem não é jogador
  atrasado: boolean; // chegou com a partida em andamento: joga na próxima
  aguardando: boolean; // voltou com a sala cheia: entra quando abrir vaga
}

/** Quem o jogo está esperando e se o anfitrião já decidiu esperar. */
export interface PausaVisivel {
  quem: number[];
  esperando: boolean;
}

/** Pedido de volta por outro aparelho, só na foto do anfitrião. */
export interface PedidoVoltaVisivel {
  pedido: number;
  id: number;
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
  anfitriaoId: number | null; // jogador que comanda; null se o anfitrião só assiste
  pausa: PausaVisivel | null;
  pedidosVolta?: PedidoVoltaVisivel[]; // só na foto do anfitrião
}

export interface FotoLobby extends FotoBase {
  fase: "lobby";
  podeComecar: boolean;
  partidaParada: { rodadasJogadas: number; totalRodadas: number } | null;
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

/** Uma linha da tela dos chutes (parte 12, data-model.md: LinhaDistancia). */
export interface LinhaDistancia {
  id: number;
  posicao: number; // 1 + quantos ficaram estritamente mais perto
  chute: number;
  maisPerto: boolean;
  trouxa: boolean;
}

/** A tela dos chutes, depois do trouxa: aqui todos os chutes ganham dono, mas ainda sem pontos. */
export interface FotoDistancias extends FotoBase {
  fase: "distancias";
  pergunta: PerguntaVisivel;
  respostaCerta: number;
  criterioAplicado: Criterio;
  ehUltimaRodada: boolean;
  linhas: LinhaDistancia[]; // só quem chutou, do mais perto ao mais longe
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
  respostaCerta: number; // faixa no topo (parte 12)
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

/** Duelista que saiu do duelo e a posição com que ficou. */
export interface EliminadoDuelo {
  id: number;
  posicao: number;
  motivo: "explodiu" | "saiu";
}

/** Chute do duelo, sem o nome: só quem tem a bomba chuta. */
export interface ChuteDueloVisivel {
  valor: number;
  dica: DicaDuelo;
}

/** Duelo da bomba (parte 3). Nunca leva o momento da explosão nem tempo restante. */
export interface FotoDuelo extends FotoBase {
  fase: "duelo";
  etapa: EtapaDuelo;
  lugar: number; // lugar em disputa (o melhor do grupo)
  ultimoDuelo: boolean; // depois deste vem o pódio
  duelistas: number[]; // ordem sorteada, todos os do duelo
  vivos: number[];
  eliminados: EliminadoDuelo[];
  comBomba: number | null; // null na abertura e no vencedor
  bombaParada: boolean; // o dono está sem sinal: a bomba espera por ele
  pergunta: PerguntaVisivel | null; // null na abertura e no vencedor
  chutes: ChuteDueloVisivel[]; // até 4, do mais recente ao mais antigo
  respostaCerta: number | null; // só na etapa "acerto"
  explodiu: number | null; // nas etapas "explosao" e "vencedor"
  vencedor: number | null; // só na etapa "vencedor"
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
  | FotoDistancias
  | FotoPlacar
  | FotoDuelo
  | FotoFim;
