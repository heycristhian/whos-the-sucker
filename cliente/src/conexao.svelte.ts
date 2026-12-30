// Único arquivo que conversa com o servidor.
// As telas leem `jogo.foto` para desenhar e chamam `enviar(...)` para agir.
//
// O nome termina em .svelte.ts porque usa `$state`: assim, quando a foto muda,
// todas as telas que a leem se redesenham sozinhas.
import { io, type Socket } from "socket.io-client";
import { BONECOS, ERROS } from "../../compartilhado/mensagens.ts";
import type {
  Boneco,
  ClienteParaServidor,
  Foto,
  NomePedido,
  Pedidos,
  ServidorParaCliente,
  Sessao,
} from "../../compartilhado/mensagens.ts";
import { receberFoto, trocarDeSala } from "./fotos.svelte.ts";

const SEM_RESPOSTA = "Sem resposta do servidor. Confira a conexão e tente de novo.";
const CHAVE_SESSAO = "quem-e-o-trouxa:sessao";
const ESPERA_MS = 8000;

/** Estado que as telas leem. */
export const jogo = $state({
  foto: null as Foto | null, // o que o servidor mandou por último
  conectado: false,
  salaEncerrada: false, // a sala foi apagada (1 h parada)
  retomando: false, // reconectou e ainda está pedindo o lugar de volta
  aviso: "", // recado para a tela de início: removido, lugar assumido em outro aparelho
  voltaRecusada: "", // motivo da recusa do pedido de volta por outro aparelho
  avisoFoto: "", // a foto escolhida na entrada não foi (parte 5): o lobby avisa para tentar de novo
});

const socket: Socket<ServidorParaCliente, ClienteParaServidor> = io();

/* ---------- Sessão: o lugar deste aparelho na sala ---------- */
// Fica no localStorage, que dura mesmo depois de fechar a aba ou o navegador: abrir o link de
// novo devolve o lugar (parte 2, research.md §1). Efeito: várias abas do mesmo navegador são o
// mesmo jogador. A marca `saiu` impede que o aparelho de quem saiu volte sozinho para a sala.

/** Sessão guardada no aparelho: o lugar na sala, o apelido e se a pessoa saiu de propósito. */
export interface SessaoGuardada extends Sessao {
  saiu: boolean;
  apelido: string | null; // para o botão "Voltar para a sala como (apelido)"
  boneco: Boneco | null; // parte 8: para entrar de novo com o mesmo personagem
}

export function lerSessao(): SessaoGuardada | null {
  try {
    const texto = localStorage.getItem(CHAVE_SESSAO);
    const sessao: unknown = texto ? JSON.parse(texto) : null;
    if (
      sessao && typeof sessao === "object" &&
      "codigo" in sessao && typeof sessao.codigo === "string" &&
      "token" in sessao && typeof sessao.token === "string"
    ) {
      const saiu = "saiu" in sessao && sessao.saiu === true;
      const apelido = "apelido" in sessao && typeof sessao.apelido === "string" ? sessao.apelido : null;
      const boneco = "boneco" in sessao && BONECOS.includes(sessao.boneco as Boneco) ? (sessao.boneco as Boneco) : null;
      return { codigo: sessao.codigo, token: sessao.token, saiu, apelido, boneco };
    }
  } catch {
    // Sem acesso ao armazenamento (janela anônima restrita): segue sem sessão.
  }
  return null;
}

/** Guarda o lugar recém-conquistado (criar, entrar, voltar). Desliga a marca `saiu`. */
export function guardarSessao(sessao: Sessao, apelido: string | null = null, boneco: Boneco | null = null): void {
  escrever({ codigo: sessao.codigo, token: sessao.token, saiu: false, apelido, boneco });
}

function escrever(sessao: SessaoGuardada): void {
  try {
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  } catch {
    // Sem armazenamento, o jogo funciona, mas não volta ao lugar se a conexão cair.
  }
}

/**
 * A pessoa saiu (ou foi removida): guarda a marca `saiu`, sem esquecer o lugar.
 * Assim o aparelho não volta sozinho, mas a tela de início pode oferecer "Voltar para a sala".
 */
export function marcarSaida(): void {
  const sessao = lerSessao();
  if (sessao) escrever({ ...sessao, saiu: true });
}

/** Sai da sala depois da confirmação (FR-007): avisa o servidor e volta ao início. */
export async function sairDaSala(): Promise<void> {
  await enviar("sair", {});
  marcarSaida();
  sairDaFoto();
}

/** O aparelho deixou a sala: some a foto do estado e as fotos dos jogadores (parte 5). */
function sairDaFoto(): void {
  jogo.foto = null;
  trocarDeSala(null);
}

/**
 * Envia (ou remove, com null) a própria foto, já preparada (parte 5, contracts/mensagens.md).
 * Devolve o erro em português, ou null se deu certo.
 */
export async function enviarFoto(foto: Blob | null): Promise<string | null> {
  const imagem = foto ? await foto.arrayBuffer() : null;
  const resposta = await enviar("definirFoto", { imagem });
  return resposta.ok ? null : resposta.erro;
}

export function esquecerSessao(): void {
  try {
    localStorage.removeItem(CHAVE_SESSAO);
  } catch {
    // nada a fazer
  }
}

/* ---------- Pedidos ao servidor ---------- */

/**
 * Envia um pedido e espera a resposta.
 * Nunca quebra: se o servidor não responder, devolve um erro em português.
 */
export async function enviar<E extends NomePedido>(evento: E, dados: Pedidos[E][0]): Promise<Pedidos[E][1]> {
  // O Socket.IO não consegue conferir o tipo de um evento genérico; os tipos de `Pedidos` garantem.
  const comPrazo = socket.timeout(ESPERA_MS) as unknown as {
    emitWithAck(evento: string, dados: unknown): Promise<Pedidos[E][1]>;
  };
  try {
    return await comPrazo.emitWithAck(evento, dados);
  } catch {
    return { ok: false, erro: SEM_RESPOSTA };
  }
}

/**
 * Como `enviar`, mas sem desistir depois de 8 s: espera a resposta enquanto a conexão estiver de pé.
 * Usado para criar e entrar na sala. Se a resposta chegasse depois de desistir, a pessoa ficaria
 * na sala sem a sessão guardada e não conseguiria voltar ao lugar ao recarregar.
 */
export function enviarSemDesistir<E extends "criarSala" | "entrarSala">(evento: E, dados: Pedidos[E][0]): Promise<Pedidos[E][1]> {
  // A falha também é uma resposta válida de criar e entrar; o TypeScript só não deduz isso sozinho.
  const semResposta = { ok: false, erro: SEM_RESPOSTA } as Pedidos[E][1];
  return new Promise((pronto) => {
    if (!socket.connected) return pronto(semResposta);
    const caiu = () => pronto(semResposta);
    socket.once("disconnect", caiu);
    const semTipo = socket as unknown as { emit(evento: string, dados: unknown, responder: (r: Pedidos[E][1]) => void): void };
    semTipo.emit(evento, dados, (resposta) => {
      socket.off("disconnect", caiu);
      pronto(resposta);
    });
  });
}

/* ---------- Avisos do servidor ---------- */

let tentativaAtual = 0; // cada reconexão começa uma rodada nova de tentativas

/**
 * Pede o mesmo lugar na sala até conseguir. Enquanto não consegue, o servidor não sabe
 * que esta conexão é deste jogador e não manda mais nada: por isso insiste, esperando
 * cada vez mais entre as tentativas (1 s, 2 s, 4 s... até 10 s).
 */
async function retomarLugar(): Promise<void> {
  const esta = ++tentativaAtual;
  jogo.retomando = true;
  for (let vez = 0; socket.connected && esta === tentativaAtual; vez++) {
    const sessao = lerSessao();
    if (!sessao || sessao.saiu) break; // quem saiu só volta tocando em "Voltar para a sala"
    const resposta = await enviar("retomar", { codigo: sessao.codigo, token: sessao.token });
    if (resposta.ok) break;
    if (resposta.erro === ERROS.voceSaiu) {
      // Saiu (ou foi removido) por outro caminho: guarda a marca, sem esquecer o lugar,
      // para a tela de início oferecer "Voltar para a sala".
      marcarSaida();
      sairDaFoto();
      break;
    }
    if (resposta.erro === ERROS.semSala) {
      // O lugar deixou de valer, mas a sala pode existir (parte 8): guarda a marca de saída, e a
      // tela de início oferece "Voltar para a sala (código) como (apelido)".
      marcarSaida();
      sairDaFoto();
      break;
    }
    if (resposta.erro !== SEM_RESPOSTA) {
      // A sala não existe mais ou o lugar foi assumido em outro aparelho: volta ao início.
      if (resposta.erro === ERROS.lugarAssumido) jogo.aviso = resposta.erro;
      esquecerSessao();
      sairDaFoto();
      break;
    }
    await new Promise((pronto) => setTimeout(pronto, Math.min(1000 * 2 ** vez, 10_000)));
  }
  if (esta === tentativaAtual) jogo.retomando = false;
}

socket.on("connect", () => {
  jogo.conectado = true;
  // Voltou a conexão (ou a página recarregou): pede o mesmo lugar na sala.
  void retomarLugar();
});

socket.on("disconnect", () => {
  jogo.conectado = false;
});

socket.on("estado", (foto) => {
  trocarDeSala(foto.codigo); // outra sala: as fotos da anterior saem antes de chegarem as novas
  jogo.foto = foto;
  jogo.salaEncerrada = false;
  jogo.aviso = "";
  lembrarApelido(foto);
});

/**
 * Guarda o apelido e o personagem junto da sessão, para a tela de início oferecer "Voltar para a
 * sala como (apelido)" e entrar de novo com o mesmo personagem (parte 8).
 */
function lembrarApelido(foto: Foto): void {
  const sessao = lerSessao();
  const eu = foto.jogadores.find((j) => j.id === foto.voce.id);
  if (!sessao || sessao.codigo !== foto.codigo || !eu) return;
  if (sessao.apelido !== eu.apelido || sessao.boneco !== eu.boneco) escrever({ ...sessao, apelido: eu.apelido, boneco: eu.boneco });
}

// O anfitrião removeu este aparelho, ou a pessoa saiu por outra aba do mesmo navegador.
socket.on("removido", ({ motivo }) => {
  marcarSaida();
  sairDaFoto();
  if (motivo === "removido") jogo.aviso = "Você foi removido da sala.";
});

// Pedido de volta por outro aparelho (parte 2, FR-024).
socket.on("voltaAprovada", (sessao) => {
  guardarSessao(sessao);
  jogo.voltaRecusada = "";
});

socket.on("voltaRecusada", ({ motivo }) => {
  jogo.voltaRecusada = motivo;
});

socket.on("salaEncerrada", () => {
  esquecerSessao();
  sairDaFoto();
  jogo.salaEncerrada = true;
});

// Foto de um jogador da sala (parte 5): chega uma vez, à parte do estado.
socket.on("fotoJogador", ({ id, versao, imagem }) => receberFoto(id, versao, imagem));
