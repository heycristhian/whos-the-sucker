// Parte 11: o texto de cada cartão do placar (spec.md, cenários 1 a 4). Parte 12: quanto cada chute errou.
import { describe, expect, it } from "vitest";
import { descreverErro, descreverLinha } from "../cliente/src/formato.ts";

const linha = (chute: number | null, motivos: { pontos: number; texto: string }[]) => ({ id: 1, posicao: 1, pontos: 15, chute, motivos });

describe("descreverErro (parte 12)", () => {
  it("diferença: faltou ou passou, com ponto de milhar e sem sobra de conta", () => {
    expect(descreverErro(5500, 5571, "diferenca")).toBe("faltou 71");
    expect(descreverErro(15000, 5571, "diferenca")).toBe("passou 9.429");
    expect(descreverErro(4.6, 4.5, "diferenca")).toBe("passou 0,1");
    expect(descreverErro(-5, 10, "diferenca")).toBe("faltou 15");
    expect(descreverErro(999999999999999, 5, "diferenca")).toBe("passou 999.999.999.999.994");
  });

  it("acerto exato, e quase exato além das casas da conta", () => {
    expect(descreverErro(5571, 5571, "diferenca")).toBe("na mosca!");
    expect(descreverErro(1969, 1969, "diferenca", true)).toBe("na mosca!");
    expect(descreverErro(10, 10, "proporcao")).toBe("na mosca!");
    expect(descreverErro(1.0000000001, 1, "diferenca")).toBe("quase na mosca");
  });

  it("ano: antes ou depois, com singular", () => {
    expect(descreverErro(1966, 1969, "diferenca", true)).toBe("3 anos antes");
    expect(descreverErro(1970, 1969, "diferenca", true)).toBe("1 ano depois");
    expect(descreverErro(500, 1969, "diferenca", true)).toBe("1.469 anos antes");
  });

  it("proporção: quantas vezes, a mesma conta que ordena a lista", () => {
    expect(descreverErro(50, 100, "proporcao")).toBe("2× menor");
    expect(descreverErro(180, 100, "proporcao")).toBe("1,8× maior");
    expect(descreverErro(5570, 5571, "proporcao")).toBe("quase na mosca");
    expect(descreverErro(102, 100, "proporcao")).toBe("1,02× maior");
    expect(descreverErro(100000, 7, "proporcao")).toBe("14.286× maior");
    expect(descreverErro(0, 100, "proporcao")).toBe("longe demais");
    expect(descreverErro(-3, 100, "proporcao")).toBe("longe demais");
  });
});

describe("descreverLinha", () => {
  it("vários motivos: selo verde com a soma e um selo cinza por parcela", () => {
    const d = descreverLinha(linha(32, [
      { pontos: 3, texto: "1º mais perto" },
      { pontos: 1, texto: "na mosca" },
      { pontos: 1, texto: "achou o trouxa" },
    ]));
    expect(d).toEqual({
      chute: "chutou 32",
      ganho: "+5 nesta rodada",
      pontuou: true,
      motivos: [
        { texto: "1º mais perto", pontos: "+3" },
        { texto: "na mosca", pontos: "+1" },
        { texto: "achou o trouxa", pontos: "+1" },
      ],
    });
  });

  it("chutou e não pontuou: +0 e nenhuma parcela", () => {
    expect(descreverLinha(linha(900, []))).toEqual({ chute: "chutou 900", ganho: "+0 nesta rodada", pontuou: false, motivos: [] });
  });

  it("não chutou e não pontuou", () => {
    expect(descreverLinha(linha(null, []))).toEqual({ chute: "não chutou", ganho: "+0 nesta rodada", pontuou: false, motivos: [] });
  });

  it("não chutou mas achou o trouxa", () => {
    expect(descreverLinha(linha(null, [{ pontos: 1, texto: "achou o trouxa" }]))).toEqual({
      chute: "não chutou",
      ganho: "+1 nesta rodada",
      pontuou: true,
      motivos: [{ texto: "achou o trouxa", pontos: "+1" }],
    });
  });

  it("chute formatado como hoje: milhar com ponto, ano sem ponto", () => {
    expect(descreverLinha(linha(1500, [])).chute).toBe("chutou 1.500");
    expect(descreverLinha(linha(1969, []), true).chute).toBe("chutou 1969");
  });
});
