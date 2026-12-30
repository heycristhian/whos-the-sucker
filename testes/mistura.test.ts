// Parte 6: as contas da mistura (data-model.md: Mistura).
import { describe, expect, it } from "vitest";
import { ABAIXAR, ALCANCE, curvaLimitador, EFEITOS, JOELHO, MESTRE, MUSICA, pontosDoLimitador, TETO } from "../cliente/src/mistura.ts";
import { ATAQUE_SECO, ATAQUE_SUAVE, entradaDaNota } from "../cliente/src/mistura.ts";

// Como era antes da parte 6: efeitos direto no mestre e a música num barramento dentro dele.
const MESTRE_ANTES = 0.5;
const MUSICA_ANTES = 0.6;

describe("mistura (T004)", () => {
  it("efeitos no dobro de antes (FR-008)", () => {
    expect(MESTRE * EFEITOS).toBeCloseTo(2 * MESTRE_ANTES);
  });

  it("músicas do chute e do duelo iguais a antes (FR-010)", () => {
    expect(MESTRE * MUSICA).toBeCloseTo(MESTRE_ANTES * MUSICA_ANTES);
  });

  it("abaixar a música durante um efeito", () => {
    expect(ABAIXAR).toBeGreaterThan(0);
    expect(ABAIXAR).toBeLessThan(1);
  });

  it("limitador: igual até o joelho, nunca passa do teto (abaixo de 1), sempre crescente (FR-009)", () => {
    expect(TETO).toBeLessThan(1);
    expect(TETO).toBeGreaterThan(JOELHO);
    for (const x of [0, 0.1, -0.3, 0.5, JOELHO, -JOELHO]) expect(curvaLimitador(x)).toBe(x);
    let anterior = -Infinity;
    for (let x = -3; x <= 3; x += 0.01) {
      const y = curvaLimitador(x);
      expect(Math.abs(y)).toBeLessThanOrEqual(TETO);
      expect(y).toBeGreaterThanOrEqual(anterior);
      anterior = y;
    }
    expect(curvaLimitador(0.85)).toBeGreaterThan(0.83); // perto do joelho quase não mexe
  });

  it("pontos da curva cobrem de -ALCANCE a ALCANCE, com o meio em zero", () => {
    const pontos = pontosDoLimitador(2049);
    expect(pontos.length).toBe(2049);
    expect(pontos[1024]).toBe(0);
    expect(pontos[0]).toBeCloseTo(curvaLimitador(-ALCANCE), 6);
    expect(pontos[2048]).toBeCloseTo(curvaLimitador(ALCANCE), 6);
    expect(ALCANCE).toBeGreaterThanOrEqual(2); // a soma dos efeitos chega a ~1,2 antes do limitador
  });
});

describe("entrada das notas (parte 10)", () => {
  it("seca em 0,02 s e suave em 0,05 s", () => {
    expect(ATAQUE_SECO).toBe(0.02);
    expect(ATAQUE_SUAVE).toBe(0.05);
  });

  it("usa o alvo quando a nota é longa", () => {
    expect(entradaDaNota(1.1, ATAQUE_SUAVE)).toBe(0.05);
    expect(entradaDaNota(0.35, ATAQUE_SECO)).toBe(0.02);
  });

  it("nunca passa de 40% da nota, para a nota curta não perder o som", () => {
    expect(entradaDaNota(0.07, ATAQUE_SUAVE)).toBeCloseTo(0.028);
    expect(entradaDaNota(0.09, ATAQUE_SUAVE)).toBeCloseTo(0.036);
    expect(entradaDaNota(0.04, ATAQUE_SECO)).toBeCloseTo(0.016);
  });
});
