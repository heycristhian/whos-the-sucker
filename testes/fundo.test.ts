// Parte 6: a música de fundo (data-model.md: Fundo; research.md §6).
import { describe, expect, it } from "vitest";
import { CICLO_FUNDO, frasesDaMelodia, notasDoFundo, PASSO_FUNDO_S, VOLUME_MAXIMO_NOTA } from "../cliente/src/fundo.ts";

const ciclo = Array.from({ length: CICLO_FUNDO }, (_, p) => notasDoFundo(p));

describe("música de fundo (T010)", () => {
  it("o ciclo tem 16 compassos de 8 passos e cerca de 30 s", () => {
    expect(CICLO_FUNDO).toBe(128);
    expect(CICLO_FUNDO * PASSO_FUNDO_S).toBeGreaterThan(25);
    expect(CICLO_FUNDO * PASSO_FUNDO_S).toBeLessThan(40);
  });

  it("o ciclo fecha: o passo p e o p + ciclo tocam o mesmo, inclusive para passos negativos", () => {
    for (let p = 0; p < CICLO_FUNDO; p++) {
      expect(notasDoFundo(p + CICLO_FUNDO)).toEqual(ciclo[p]);
      expect(notasDoFundo(p + 5 * CICLO_FUNDO)).toEqual(ciclo[p]);
    }
    expect(notasDoFundo(-1)).toEqual(ciclo[CICLO_FUNDO - 1]);
  });

  it("no máximo 4 notas por passo (custo no celular)", () => {
    for (const notas of ciclo) expect(notas.length).toBeLessThanOrEqual(4);
  });

  it("notas entre 40 Hz e 2 kHz, com volume e duração razoáveis", () => {
    for (const nota of ciclo.flat()) {
      expect(nota.freq).toBeGreaterThanOrEqual(40);
      expect(nota.freq).toBeLessThanOrEqual(2000);
      expect(nota.volume).toBeGreaterThan(0);
      expect(nota.volume).toBeLessThanOrEqual(VOLUME_MAXIMO_NOTA);
      expect(nota.duracao).toBeGreaterThan(0);
      expect(nota.duracao).toBeLessThanOrEqual(4 * PASSO_FUNDO_S);
    }
  });

  it("todo compasso tem baixo no 1º tempo e alguma melodia (sem buracos)", () => {
    for (let compasso = 0; compasso < 16; compasso++) {
      const passos = ciclo.slice(compasso * 8, compasso * 8 + 8);
      expect(passos[0]!.some((n) => n.tipo === "sine")).toBe(true);
      expect(passos.some((notas) => notas.some((n) => n.tipo === "triangle"))).toBe(true);
    }
  });

  it("as quatro frases da melodia não são todas iguais (FR-006)", () => {
    const diferentes = new Set(frasesDaMelodia().map((f) => JSON.stringify(f)));
    expect(diferentes.size).toBe(4);
  });
});
