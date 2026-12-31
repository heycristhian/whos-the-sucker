// Parte 11: o texto de cada cartão do placar (spec.md, cenários 1 a 4).
import { describe, expect, it } from "vitest";
import { descreverLinha } from "../cliente/src/formato.ts";

const linha = (chute: number | null, motivos: { pontos: number; texto: string }[]) => ({ id: 1, posicao: 1, pontos: 15, chute, motivos });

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
