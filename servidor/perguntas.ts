// Banco de perguntas: carrega, confere e sorteia.
// Constituição, Princípio VI: só entra pergunta com resposta numérica, unidade e fonte.
// As perguntas ficam em servidor/perguntas.json, que nunca vai para o navegador.
import type { Pergunta } from "../compartilhado/mensagens.ts";
import { CATEGORIAS } from "../compartilhado/mensagens.ts";
import dados from "./perguntas.json" with { type: "json" };

/** Lista os problemas de uma pergunta. Vazia quando está tudo certo (data-model.md: Pergunta). */
export function validarPergunta(valor: unknown): string[] {
  if (typeof valor !== "object" || valor === null) return ["não é um objeto"];
  const p = valor as Record<string, unknown>;
  const problemas: string[] = [];
  const textoCheio = (v: unknown) => typeof v === "string" && v.trim() !== "";

  if (!textoCheio(p.id)) problemas.push("sem id");
  if (!textoCheio(p.texto)) problemas.push("sem texto");
  if (typeof p.ano !== "boolean") problemas.push("sem a marcação de ano");
  if (typeof p.unidade !== "string") problemas.push("sem unidade");
  else if (p.ano === false && p.unidade.trim() === "") problemas.push("sem unidade (só pergunta de ano pode ficar sem)");
  if (typeof p.certa !== "number" || !Number.isFinite(p.certa) || p.certa <= 0) {
    problemas.push("resposta precisa ser um número maior que zero");
  }
  if (!CATEGORIAS.includes(p.categoria as never)) problemas.push("categoria desconhecida");
  if (!ehEnderecoWeb(p.fonte)) problemas.push("fonte precisa ser um endereço da web (http ou https)");
  return problemas;
}

function ehEnderecoWeb(valor: unknown): boolean {
  if (typeof valor !== "string") return false;
  try {
    const url = new URL(valor);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Confere o banco inteiro. Se houver qualquer problema, recusa tudo e diz qual pergunta está errada. */
export function carregarBanco(lista: unknown): Pergunta[] {
  if (!Array.isArray(lista)) throw new Error("O banco de perguntas precisa ser uma lista.");
  const problemas: string[] = [];
  const ids = new Set<string>();
  lista.forEach((item, posicao) => {
    const nome = typeof item?.id === "string" ? item.id : `#${posicao + 1}`;
    for (const problema of validarPergunta(item)) problemas.push(`${nome}: ${problema}`);
    if (typeof item?.id === "string") {
      if (ids.has(item.id)) problemas.push(`${item.id}: id repetido`);
      ids.add(item.id);
    }
  });
  if (problemas.length) throw new Error(`Banco de perguntas com problemas:\n- ${problemas.join("\n- ")}`);
  return lista as Pergunta[];
}

/** O banco do jogo, conferido ao subir o servidor: se tiver erro, o servidor nem sobe. */
export const BANCO: readonly Pergunta[] = carregarBanco(dados);

/**
 * Sorteia a pergunta de uma rodada (parte 2, research.md §7): uma por vez, porque uma rodada
 * descartada gasta a pergunta sem gastar a rodada.
 * - Nunca repete uma pergunta desta partida (FR-009), enquanto houver outra no banco.
 * - Evita as já usadas na sala (FR-009a). Quando as inéditas acabam, recomeça o baralho:
 *   `usadas` passa a ter só as desta partida, e as de partidas anteriores voltam a valer.
 * `usadas` é atualizado (data-model.md: Sala.perguntasUsadas).
 */
export function sortearUma(
  banco: readonly Pergunta[],
  usadas: Set<string>,
  daPartida: ReadonlySet<string>,
  aleatorio: () => number = Math.random,
): Pergunta {
  if (banco.length === 0) throw new Error("O banco não tem perguntas desta categoria.");
  let candidatas = banco.filter((p) => !usadas.has(p.id) && !daPartida.has(p.id));
  if (candidatas.length === 0) {
    // Recomeça o baralho, ainda sem repetir as desta partida.
    usadas.clear();
    for (const id of daPartida) usadas.add(id);
    candidatas = banco.filter((p) => !daPartida.has(p.id));
  }
  // Só com o banco inteiro já usado nesta partida (muitas rodadas descartadas) repete uma dela.
  if (candidatas.length === 0) candidatas = [...banco];
  const escolhida = candidatas[Math.floor(aleatorio() * candidatas.length)]!;
  usadas.add(escolhida.id);
  return escolhida;
}

/* ---------- Duelo da bomba (parte 3, research.md §6) ---------- */

/** O banco do duelo: só perguntas de resposta inteira e que não são de ano (FR-015). */
export function bancoDoDuelo(banco: readonly Pergunta[]): Pergunta[] {
  return banco.filter((p) => !p.ano && Number.isInteger(p.certa));
}

/**
 * Sorteia a pergunta seguinte do duelo (FR-016), reaproveitando `sortearUma`: o "da partida" são as
 * perguntas da partida mais as já usadas nos duelos dela. Quando essas acabam, voltam as da partida,
 * mas nunca uma do mesmo duelo enquanto houver outra.
 */
export function sortearDoDuelo(
  banco: readonly Pergunta[],
  usadas: Set<string>,
  daPartida: ReadonlySet<string>,
  doDuelo: ReadonlySet<string>,
  aleatorio: () => number = Math.random,
): Pergunta {
  const doBanco = bancoDoDuelo(banco);
  if (doBanco.length === 0) throw new Error("O banco não tem perguntas que sirvam para o duelo.");
  const semEsteDuelo = doBanco.filter((p) => !doDuelo.has(p.id));
  return sortearUma(semEsteDuelo.length > 0 ? semEsteDuelo : doBanco, usadas, daPartida, aleatorio);
}
