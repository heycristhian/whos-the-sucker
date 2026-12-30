// Volumes do som (parte 6, data-model.md: Mistura). Puro, para o teste conferir as contas.
//
//   efeito ──► EFEITOS ─┬─► MESTRE ─► limitador (curva) ─► saída
//   chute/duelo ► MUSICA ┘
//
// Antes da parte 6 era: efeitos direto no mestre (0,5) e música 0,6 × 0,5 = 0,30.

/** Ganho final, antes do limitador. */
export const MESTRE = 1;

/** Efeitos: MESTRE × EFEITOS = 1,0, o dobro do 0,5 de antes (FR-008). */
export const EFEITOS = 1;

/** Músicas do chute e do duelo: MESTRE × MUSICA = 0,30, igual a antes (FR-010). */
export const MUSICA = 0.3;

/** Enquanto um efeito toca, a música fica neste fator (parte 6, FR-005). */
export const ABAIXAR = 0.5;

/**
 * Limitador no fim da cadeia (FR-009, research.md §2): até `JOELHO` o som passa idêntico; acima,
 * arredonda suavemente e nunca passa de `TETO`. É uma curva fixa, sem ganho de compensação, então as
 * músicas (bem abaixo do joelho) saem exatamente como entram. O teto fica abaixo de 1 porque o
 * arredondamento do navegador (oversample) pode passar um fio da curva.
 */
export const JOELHO = 0.8;
export const TETO = 0.95;

export function curvaLimitador(x: number): number {
  const m = Math.abs(x);
  if (m <= JOELHO) return x;
  const folga = TETO - JOELHO;
  return Math.sign(x) * (JOELHO + folga * Math.tanh((m - JOELHO) / folga));
}

/**
 * Até onde a curva vai. O navegador só aceita entrada de -1 a 1 na curva e corta em seco o que passar
 * disso; como a soma dos efeitos chega a ~1,2, a entrada é dividida por `ALCANCE` antes (no mestre) e
 * a curva desfaz a divisão. Assim, de -2 a 2 tudo é arredondado, nada é cortado.
 */
export const ALCANCE = 2;

/** A curva em pontos, como o navegador pede (`WaveShaperNode.curve`): o ponto i vale a entrada i × ALCANCE. */
export function pontosDoLimitador(quantos = 2049): Float32Array<ArrayBuffer> {
  const pontos = new Float32Array(quantos);
  for (let i = 0; i < quantos; i++) pontos[i] = curvaLimitador(((i / (quantos - 1)) * 2 - 1) * ALCANCE);
  return pontos;
}

/* ---------- Entrada das notas (parte 10, research.md) ---------- */

/** Entrada seca: a nota chega ao volume em 0,02 s (música, clique, impactos). */
export const ATAQUE_SECO = 0.02;
/** Entrada suave dos efeitos: 0,05 s tira o estalo do começo sem soar atrasado. */
export const ATAQUE_SUAVE = 0.05;

/** Tempo de entrada de uma nota: o alvo, mas nunca mais de 40% da nota (notas curtas não somem). */
export function entradaDaNota(duracao: number, alvo: number): number {
  return Math.min(alvo, duracao * 0.4);
}
