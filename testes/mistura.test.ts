// Parte 6: as contas da mistura (data-model.md: Mistura).
import { describe, expect, it } from "vitest";
import { ABAIXAR, ALCANCE, curvaLimitador, EFEITOS, FUNDO, JOELHO, MESTRE, MUSICA, pontosDoLimitador, TETO, TROCA_S } from "../cliente/src/mistura.ts";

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

  it("fundo no máximo na metade da música (FR-003)", () => {
    expect(FUNDO).toBeGreaterThan(0);
    expect(FUNDO).toBeLessThanOrEqual(MUSICA / 2);
  });

  it("abaixar durante efeito e troca de ~1 s", () => {
    expect(ABAIXAR).toBeGreaterThan(0);
    expect(ABAIXAR).toBeLessThan(1);
    expect(TROCA_S * 4).toBeLessThanOrEqual(1); // 4 constantes de tempo: ~98% do caminho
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
