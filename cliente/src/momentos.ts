// Quais efeitos tocar quando a foto muda (parte 7, research.md §2, contracts/som.md).
// Puro: compara a foto anterior com a nova, sem Svelte e sem áudio, para ser testado.
// Usa só o que o aparelho já mostra: não adianta nenhum segredo (FR-014, Princípio IV).
import type { Foto } from "../../compartilhado/mensagens.ts";
import type { Efeito } from "./som.svelte.ts";

/**
 * Os efeitos dos momentos entre duas fotos seguidas do mesmo aparelho. Sem foto anterior (acabou de
 * entrar, recarregou ou voltou sem sinal) ou de outra sala, nada: o efeito de um momento não toca
 * atrasado (FR-010). Cada efeito aparece no máximo uma vez.
 */
export function momentosDaFoto(anterior: Foto | null, nova: Foto | null): Efeito[] {
  if (!anterior || !nova || anterior.codigo !== nova.codigo) return [];
  const efeitos: Efeito[] = [];

  // Plim: a pergunta de uma rodada nova apareceu (FR-003).
  if (nova.fase === "chute" && (anterior.fase !== "chute" || anterior.numeroRodada !== nova.numeroRodada)) efeitos.push("plim");

  // Campainha: o chute que corria acabou, por tempo ou porque todos chutaram (FR-004).
  const chuteCorria = anterior.fase === "chute" && !anterior.encerramento;
  const chuteAcabou =
    (nova.fase === "chute" && nova.encerramento !== null && anterior.fase === "chute" && anterior.numeroRodada === nova.numeroRodada) ||
    nova.fase === "votacao" ||
    nova.fase === "revelacao";
  if (chuteCorria && chuteAcabou) efeitos.push("campainha");

  // Ta-dã: a resposta certa apareceu (FR-005).
  if (nova.fase === "revelacao" && anterior.fase !== "revelacao" && anterior.fase !== "trouxa") efeitos.push("tada");

  // Placar e pódio (FR-006, FR-007).
  if (nova.fase === "placar" && anterior.fase !== "placar") efeitos.push("placar");
  if (nova.fase === "fim" && anterior.fase !== "fim") efeitos.push("fanfarra");

  // Pop: jogador novo no lobby (FR-009). Quem reconecta já estava na lista; o espectador atrasado não
  // está na lista de jogadores.
  if (nova.fase === "lobby" && anterior.fase === "lobby") {
    const antes = new Set(anterior.jogadores.map((j) => j.id));
    if (nova.jogadores.some((j) => !antes.has(j.id))) efeitos.push("pop");
  }
  return efeitos;
}
