// Contas de presença: quem está conectado, quem está na mesa e quem ocupa vaga.
// Termos de specs/002-entradas-e-saidas/data-model.md (seção "Termos").
//
// Funções puras: recebem as listas e devolvem a conta, sem mexer em nada.
import type { Situacao } from "../compartilhado/mensagens.ts";
import { MAX_JOGADORES } from "../compartilhado/mensagens.ts";

interface ComSituacao {
  situacao: Situacao;
}

interface ComAtraso {
  atrasado: boolean;
}

/** Jogadores com pelo menos uma conexão aberta. Só eles contam em "todos chutaram" e "todos votaram" (FR-004). */
export function conectados<T extends ComSituacao>(jogadores: readonly T[]): T[] {
  return jogadores.filter((j) => j.situacao === "conectado");
}

/** Conectados mais os que caíram há menos de 15 s. É a conta da regra dos 4 (FR-016). */
export function naMesa<T extends ComSituacao>(jogadores: readonly T[]): T[] {
  return jogadores.filter((j) => j.situacao === "conectado" || j.situacao === "caiu");
}

/**
 * Quantas vagas estão ocupadas (FR-022): jogadores na mesa ou sendo esperados, mais os
 * espectadores atrasados. Quem está fora não ocupa. Quem aguarda vaga também não: é
 * justamente uma vaga que ele está esperando. O antigo anfitrião espectador (não atrasado) não conta.
 */
export function ocupamVaga(jogadores: readonly ComSituacao[], espectadores: readonly ComAtraso[]): number {
  const jogando = jogadores.filter((j) => j.situacao !== "fora" && j.situacao !== "aguardando").length;
  return jogando + espectadores.filter((e) => e.atrasado).length;
}

/** Ainda cabe mais uma pessoa na sala (limite de 16). */
export function cabeMais(jogadores: readonly ComSituacao[], espectadores: readonly ComAtraso[]): boolean {
  return ocupamVaga(jogadores, espectadores) < MAX_JOGADORES;
}
