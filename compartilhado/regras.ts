// Regras de cálculo do jogo: distância, trouxa, pontos e leitura do chute.
// Fonte: specs/001-partida-basica/data-model.md ("Regras de cálculo") e REGRAS.md.
//
// Funções puras: recebem dados e devolvem resultado, sem rede, tela ou relógio.
// Por isso são fáceis de testar (testes/regras.test.ts), como pede a constituição.
import type { CodigoErro, Criterio, Motivo, Pergunta, Premio } from "./mensagens.ts";

/** O que as regras precisam saber da pergunta (data-model.md: Pergunta.certa, Pergunta.ano). */
export type PerguntaDaConta = Pick<Pergunta, "certa" | "ano">;

/** Resultado de uma rodada: quem é trouxa e o que cada jogador ganhou, com o motivo. */
export interface ResultadoRodada {
  trouxas: number[];
  ganhos: Map<number, Motivo[]>;
}

/** Pontos por posição: 1º mais perto 3, 2º 2, 3º 1 (FR-023). */
const PONTOS_POR_POSICAO = [3, 2, 1] as const;

/**
 * Arredonda a 9 casas para que distâncias iguais na conta de papel sejam iguais no computador.
 * Sem isso, 4,6 − 4,5 e 4,5 − 4,4 dão 0,0999... diferentes e quebram empates.
 */
function arredondar(valor: number): number {
  return Number.isFinite(valor) ? Number(valor.toFixed(9)) : valor;
}

/** O critério que vale nesta pergunta: ano (ou resposta zero) usa sempre a diferença. */
export function criterioAplicado(pergunta: PerguntaDaConta, criterio: Criterio): Criterio {
  return criterio === "proporcao" && !pergunta.ano && pergunta.certa > 0 ? "proporcao" : "diferenca";
}

/**
 * Quão longe o chute ficou da resposta certa (FR-021).
 * - diferença: quanto faltou ou sobrou;
 * - proporção: quantas vezes errou, para mais ou para menos; chute ≤ 0 é o mais longe possível.
 * Pergunta de ano usa sempre a diferença. Resposta zero também, porque não há proporção.
 */
export function distancia(chute: number, pergunta: PerguntaDaConta, criterio: Criterio): number {
  if (criterioAplicado(pergunta, criterio) === "diferenca") return arredondar(Math.abs(chute - pergunta.certa));
  if (chute <= 0) return Infinity;
  return arredondar(Math.max(chute / pergunta.certa, pergunta.certa / chute));
}

/** Quem chutou mais longe (FR-020). Empatados são todos trouxas; sem chutes, ninguém é. */
export function trouxas(chutes: Map<number, number>, pergunta: PerguntaDaConta, criterio: Criterio): number[] {
  if (chutes.size === 0) return [];
  const distancias = [...chutes].map(([id, chute]) => [id, distancia(chute, pergunta, criterio)] as const);
  const maior = Math.max(...distancias.map(([, d]) => d));
  return distancias.filter(([, d]) => d === maior).map(([id]) => id).sort((a, b) => a - b);
}

/**
 * Pontos da rodada para cada jogador que chutou ou votou (FR-022 a FR-025).
 * - Posição = quantos ficaram estritamente mais perto. Empatados dividem a posição
 *   e as seguintes são puladas (dois em 1º: 3 cada; o próximo é o 3º).
 * - Acerto exato: +1. Voto em um trouxa: +1. Ninguém perde pontos.
 * - Quem não chutou não pontua pela resposta e não pode ser trouxa.
 */
export function pontuarRodada(
  chutes: Map<number, number>,
  votos: Map<number, number>,
  pergunta: PerguntaDaConta,
  criterio: Criterio,
): ResultadoRodada {
  const listaTrouxas = trouxas(chutes, pergunta, criterio);
  const distancias = new Map([...chutes].map(([id, chute]) => [id, distancia(chute, pergunta, criterio)]));
  const ids = [...new Set([...chutes.keys(), ...votos.keys()])].sort((a, b) => a - b);

  const ganhos = new Map<number, Motivo[]>();
  for (const id of ids) {
    const motivos: Motivo[] = [];
    const minha = distancias.get(id);
    if (minha !== undefined) {
      const posicao = [...distancias.values()].filter((outra) => outra < minha).length;
      const pontos = PONTOS_POR_POSICAO[posicao];
      if (pontos) motivos.push({ pontos, texto: `${posicao + 1}º mais perto` });
      if (chutes.get(id) === pergunta.certa) motivos.push({ pontos: 1, texto: "na mosca" });
    }
    const votado = votos.get(id);
    if (votado !== undefined && listaTrouxas.includes(votado)) motivos.push({ pontos: 1, texto: "achou o trouxa" });
    ganhos.set(id, motivos);
  }
  return { trouxas: listaTrouxas, ganhos };
}

/* ---------- Leitura do chute digitado ---------- */

export type ChuteLido = { ok: true; valor: number } | { ok: false; erro: Extract<CodigoErro, "chuteInvalido" | "chuteComMilhar"> };

// Número com sinal opcional e decimal com vírgula ou ponto: 4 · 4,5 · 4.5 · -3
const NUMERO = /^-?\d+(?:[.,]\d+)?$/;
// Ponto seguido de exatamente 3 dígitos é milhar: 1.500 · 1.500,5 · 12.345.678.
// Começando com zero não pode ser milhar: 0.125 é decimal.
const COM_MILHAR = /^-?[1-9]\d{0,2}(?:\.\d{3})+(?:,\d+)?$/;
// Mais que isso não é chute, é tecla presa.
const MAX_DIGITOS = 15;

/**
 * Converte o texto digitado em número (data-model.md: lerChute).
 * Ponto de milhar é recusado com uma mensagem própria; sem isso, "1.500" viraria 1,5 em silêncio.
 * Para 3 casas decimais, usa-se vírgula: "2,725".
 */
export function lerChute(texto: unknown): ChuteLido {
  if (typeof texto !== "string") return { ok: false, erro: "chuteInvalido" };
  const limpo = texto.trim();
  if (COM_MILHAR.test(limpo)) return { ok: false, erro: "chuteComMilhar" };
  if (!NUMERO.test(limpo) || limpo.replace(/\D/g, "").length > MAX_DIGITOS) return { ok: false, erro: "chuteInvalido" };
  return { ok: true, valor: Number(limpo.replace(",", ".")) };
}

/* ---------- Fim da partida ---------- */

/**
 * Classificação por pontos (FR-027). Posição = 1 + quantos têm mais pontos:
 * empatados dividem a posição e a seguinte é pulada (1º, 1º, 3º). Empatados ficam na ordem de entrada.
 */
export function classificar<T extends { id: number; pontos: number }>(jogadores: readonly T[]): (Pick<T, "id" | "pontos"> & { posicao: number })[] {
  return jogadores
    .map((j) => ({ id: j.id, pontos: j.pontos, posicao: 1 + jogadores.filter((o) => o.pontos > j.pontos).length }))
    .sort((a, b) => a.posicao - b.posicao || a.id - b.id);
}

/**
 * Prêmios da noite (FR-028): "Maior trouxa" (quem foi trouxa mais vezes) e "Detector de trouxas"
 * (quem mais acertou votos). Empatados ganham juntos. Sem ninguém com pelo menos 1, o prêmio não aparece.
 */
export function premios(jogadores: readonly { id: number; vezesTrouxa: number; votosCertos: number }[]): Premio[] {
  const lista: Premio[] = [];
  const campos = [["maiorTrouxa", "vezesTrouxa"], ["detector", "votosCertos"]] as const;
  for (const [tipo, campo] of campos) {
    const quantidade = Math.max(0, ...jogadores.map((j) => j[campo]));
    if (quantidade > 0) {
      const ids = jogadores.filter((j) => j[campo] === quantidade).map((j) => j.id).sort((a, b) => a - b);
      lista.push({ tipo, ids, quantidade });
    }
  }
  return lista;
}
