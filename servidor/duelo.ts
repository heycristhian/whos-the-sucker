// Decisões do duelo da bomba que não dependem de relógio nem de rede: quem duela, a ordem,
// quem fica com qual lugar e para quem a bomba passa.
// Fonte: specs/003-duelo-da-bomba/data-model.md ("Funções puras do duelo") e research.md §4 e §5.
//
// Funções puras, como as de presenca.ts: recebem os dados e devolvem o resultado.
// `eliminar` é a exceção: muda o duelo que recebe, porque é o único dono daquela lista.
import type { EliminadoDuelo } from "../compartilhado/mensagens.ts";
import { type GrupoEmpate, gruposDeEmpate } from "../compartilhado/regras.ts";

/** O que as funções precisam saber de um duelo (data-model.md: Duelo). */
export interface Duelistas {
  lugar: number;
  ordem: number[]; // sorteada no começo; não muda
  vivos: number[]; // quem ainda está no duelo, na ordem
  eliminados: EliminadoDuelo[]; // na ordem em que saíram
}

/** Os grupos de empate do pódio, do pior lugar para o melhor (FR-001 a FR-003). */
export function montarFila(classificacao: readonly { id: number; posicao: number }[]): GrupoEmpate[] {
  return gruposDeEmpate(classificacao);
}

/**
 * Separa quem duela de quem fica com um lugar sem duelar (FR-005, research.md §4).
 * - Quem não está na mesa fica com os piores lugares do grupo, na ordem de id.
 * - Se sobrar um só na mesa, ele fica com o melhor lugar, sem duelo.
 * - Se ninguém estiver na mesa, não há quem duele: o grupo continua empatado.
 */
export function prepararGrupo(
  grupo: GrupoEmpate,
  naMesa: ReadonlySet<number>,
): { duelistas: number[]; fixos: Map<number, number> } {
  const duelistas = grupo.ids.filter((id) => naMesa.has(id));
  const fora = grupo.ids.filter((id) => !naMesa.has(id)).sort((a, b) => a - b);
  const fixos = new Map<number, number>();
  if (duelistas.length === 0) return { duelistas, fixos };
  fora.forEach((id, i) => fixos.set(id, grupo.lugar + duelistas.length + i));
  if (duelistas.length === 1) {
    fixos.set(duelistas[0]!, grupo.lugar);
    return { duelistas: [], fixos };
  }
  return { duelistas, fixos };
}

/** Embaralha (Fisher-Yates) com o sorteador da sala: `aleatorio(n)` dá de 0 a n − 1. */
export function embaralhar(ids: readonly number[], aleatorio: (n: number) => number): number[] {
  const lista = [...ids];
  for (let i = lista.length - 1; i > 0; i--) {
    const j = aleatorio(i + 1);
    [lista[i], lista[j]] = [lista[j]!, lista[i]!];
  }
  return lista;
}

/** O próximo vivo depois de `id` na ordem, dando a volta. Funciona também se `id` já saiu. */
export function proximoDaOrdem(duelo: Duelistas, id: number): number | null {
  const inicio = duelo.ordem.indexOf(id);
  for (let k = 1; k <= duelo.ordem.length; k++) {
    const candidato = duelo.ordem[(inicio + k) % duelo.ordem.length]!;
    if (duelo.vivos.includes(candidato)) return candidato;
  }
  return null;
}

/** A pior posição ainda em disputa no grupo (data-model.md: "Pior posição em disputa"). */
export function piorPosicao(duelo: Duelistas): number {
  return duelo.lugar + duelo.vivos.length - 1;
}

/** Tira `id` do duelo com a pior posição em disputa (FR-012, FR-024). Devolve se tirou. */
export function eliminar(duelo: Duelistas, id: number, motivo: EliminadoDuelo["motivo"]): boolean {
  if (!duelo.vivos.includes(id)) return false;
  duelo.eliminados.push({ id, posicao: piorPosicao(duelo), motivo });
  duelo.vivos = duelo.vivos.filter((outro) => outro !== id);
  return true;
}
