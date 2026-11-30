// Único arquivo que conversa com o servidor.
// As telas leem `jogo.foto` para desenhar e chamam `enviar(...)` para agir.
//
// O nome termina em .svelte.ts porque usa `$state`: assim, quando a foto muda,
// todas as telas que a leem se redesenham sozinhas.
import { io, type Socket } from "socket.io-client";
import type {
  ClienteParaServidor,
  Foto,
  NomePedido,
  Pedidos,
  ServidorParaCliente,
  Sessao,
} from "../../compartilhado/mensagens.ts";

const SEM_RESPOSTA = "Sem resposta do servidor. Confira a conexão e tente de novo.";
const CHAVE_SESSAO = "quem-e-o-trouxa:sessao";
const ESPERA_MS = 8000;

/** Estado que as telas leem. */
export const jogo = $state({
  foto: null as Foto | null, // o que o servidor mandou por último
  conectado: false,
  salaEncerrada: false, // a sala foi apagada (1 h parada)
});

const socket: Socket<ServidorParaCliente, ClienteParaServidor> = io();

/* ---------- Sessão: o lugar deste aparelho na sala ---------- */
// Fica no sessionStorage, que é separado por aba: cada aba é um jogador (research.md §5).

export function lerSessao(): Sessao | null {
  try {
    const texto = sessionStorage.getItem(CHAVE_SESSAO);
    const sessao: unknown = texto ? JSON.parse(texto) : null;
    if (
      sessao && typeof sessao === "object" &&
      "codigo" in sessao && typeof sessao.codigo === "string" &&
      "token" in sessao && typeof sessao.token === "string"
    ) {
      return { codigo: sessao.codigo, token: sessao.token };
    }
  } catch {
    // Sem acesso ao armazenamento (janela anônima restrita): segue sem sessão.
  }
  return null;
}

export function guardarSessao(sessao: Sessao): void {
  try {
    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  } catch {
    // Sem armazenamento, o jogo funciona, mas não volta ao lugar se a conexão cair.
  }
}

export function esquecerSessao(): void {
  try {
    sessionStorage.removeItem(CHAVE_SESSAO);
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

/* ---------- Avisos do servidor ---------- */

socket.on("connect", async () => {
  jogo.conectado = true;
  // Voltou a conexão (ou a página recarregou): pede o mesmo lugar na sala.
  const sessao = lerSessao();
  if (!sessao) return;
  const resposta = await enviar("retomar", sessao);
  if (!resposta.ok && resposta.erro !== SEM_RESPOSTA) {
    esquecerSessao();
    jogo.foto = null;
  }
});

socket.on("disconnect", () => {
  jogo.conectado = false;
});

socket.on("estado", (foto) => {
  jogo.foto = foto;
  jogo.salaEncerrada = false;
});

socket.on("salaEncerrada", () => {
  esquecerSessao();
  jogo.foto = null;
  jogo.salaEncerrada = true;
});
