// Música de fundo (parte 6, research.md §6): leve e animada, clima de programa de auditório.
// Puro: só diz que notas tocam em cada passo; quem toca é o motor (som.svelte.ts).
//
// Fá maior, ~126 batidas por minuto, passos de colcheia. Cada compasso tem 8 passos: baixo "pum-pá"
// (tônica no 1º tempo, quinta no 3º), acordes curtos no contratempo e a melodia. O ciclo tem 16
// compassos em quatro frases (A, A', B, A''), cerca de 30 s, antes de repetir.

export interface NotaFundo {
  freq: number; // Hz
  duracao: number; // s
  volume: number; // relativo ao barramento do fundo
  tipo: OscillatorType;
}

/** Duração de um passo (colcheia a ~126 bpm). */
export const PASSO_FUNDO_S = 60 / 126 / 2;

const PASSOS_POR_COMPASSO = 8;
const COMPASSOS = 16;

/** Passos até a música repetir. */
export const CICLO_FUNDO = PASSOS_POR_COMPASSO * COMPASSOS;

/** Maior volume de uma nota do fundo (o teste confere). */
export const VOLUME_MAXIMO_NOTA = 0.4;

const MAIOR = [0, 4, 7];
const MENOR = [0, 3, 7];

/** Acordes pela nota mais grave do acorde curto (número MIDI) e o tipo. */
const ACORDES = {
  F: { raiz: 53, tipo: MAIOR },
  Gm: { raiz: 55, tipo: MENOR },
  Am: { raiz: 57, tipo: MENOR },
  Bb: { raiz: 58, tipo: MAIOR },
  C: { raiz: 60, tipo: MAIOR },
  Dm: { raiz: 62, tipo: MENOR },
} as const;
type Acorde = keyof typeof ACORDES;

/** Um acorde por compasso: frases A, A', B, A''. */
const HARMONIA: Acorde[] = [
  "F", "Dm", "Bb", "C",
  "F", "Dm", "Bb", "C",
  "Bb", "C", "Am", "Dm",
  "F", "Dm", "Gm", "C",
];

// Melodia: um número MIDI por passo; `_` segura a nota anterior. Uma linha por compasso.
const _ = null;
const MELODIA: (number | null)[] = [
  // A
  72, _, 77, _, 76, _, 72, _,
  74, _, 72, _, 69, _, _, _,
  70, _, 74, _, 77, _, 74, _,
  76, _, _, 74, 72, _, _, _,
  // A'
  72, _, 77, _, 76, _, 77, 79,
  81, _, 77, _, 74, _, _, _,
  70, _, 74, 77, 81, _, 79, _,
  77, _, 76, _, 79, _, _, _,
  // B
  74, 74, _, 77, _, 74, _, 70,
  72, 72, _, 76, _, 72, _, 67,
  69, _, 72, _, 76, _, 72, _,
  74, _, _, _, 77, _, 76, _,
  // A''
  77, _, 76, _, 77, _, 72, _,
  74, _, 77, _, 81, _, _, _,
  79, _, 77, _, 74, _, 70, _,
  72, _, 76, _, 79, _, 76, _,
];

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/** Quantos passos a nota da melodia que começa em `i` dura (até a próxima nota, no máximo 4). */
function passosSegurados(i: number): number {
  let n = 1;
  while (n < 4 && MELODIA[(i + n) % CICLO_FUNDO] === null) n++;
  return n;
}

/** As notas que começam no passo `passo` (qualquer inteiro; o ciclo se repete). */
export function notasDoFundo(passo: number): NotaFundo[] {
  const p = ((passo % CICLO_FUNDO) + CICLO_FUNDO) % CICLO_FUNDO;
  const noCompasso = p % PASSOS_POR_COMPASSO;
  const acorde = ACORDES[HARMONIA[Math.floor(p / PASSOS_POR_COMPASSO)]!];
  const baixo = (acorde.raiz % 12) + 36; // oitava grave
  const notas: NotaFundo[] = [];

  // Baixo "pum-pá": tônica no 1º tempo, quinta no 3º.
  if (noCompasso === 0) notas.push({ freq: hz(baixo), duracao: 0.35, volume: 0.4, tipo: "sine" });
  if (noCompasso === 4) notas.push({ freq: hz(baixo + 7), duracao: 0.35, volume: 0.32, tipo: "sine" });

  // Acorde curto no contratempo, baixinho, lembrando metais.
  if (noCompasso === 2 || noCompasso === 6) {
    for (const intervalo of acorde.tipo) {
      notas.push({ freq: hz(acorde.raiz + intervalo), duracao: 0.09, volume: 0.05, tipo: "square" });
    }
  }

  // Melodia.
  const m = MELODIA[p];
  if (m !== null && m !== undefined) {
    notas.push({ freq: hz(m), duracao: passosSegurados(p) * PASSO_FUNDO_S * 0.9, volume: 0.28, tipo: "triangle" });
  }
  return notas;
}

/** As quatro frases da melodia, para o teste conferir que não são todas iguais. */
export function frasesDaMelodia(): (number | null)[][] {
  const tamanho = CICLO_FUNDO / 4;
  return [0, 1, 2, 3].map((i) => MELODIA.slice(i * tamanho, (i + 1) * tamanho));
}
