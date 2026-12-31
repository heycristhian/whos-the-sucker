// Parte 11: o texto de cada cartão do placar (spec.md, cenários 1 a 4).
import { describe, expect, it } from "vitest";
import { descreverLinha } from "../cliente/src/formato.ts";

const linha = (chute: number | null, motivos: { pontos: number; texto: string }[]) => ({ id: 1, posicao: 1, pontos: 15, chute, motivos });

describe("descreverLinha", () => {
  it("vários motivos: soma na 1ª linha e cada motivo na 2ª", () => {
    const d = descreverLinha(linha(32, [
      { pontos: 3, texto: "1º mais perto" },
      { pontos: 1, texto: "na mosca" },
      { pontos: 1, texto: "achou o trouxa" },
    ]));
    expect(d).toEqual({ chute: "chutou 32", ganho: "ganhou +5 agora", motivos: "+3 1º mais perto · +1 na mosca · +1 achou o trouxa" });
  });

  it("chutou e não pontuou: sem 2ª linha", () => {
    expect(descreverLinha(linha(900, []))).toEqual({ chute: "chutou 900", ganho: "não pontuou agora", motivos: "" });
  });

  it("não chutou e não pontuou", () => {
    expect(descreverLinha(linha(null, []))).toEqual({ chute: "não chutou", ganho: "não pontuou agora", motivos: "" });
  });

  it("não chutou mas achou o trouxa", () => {
    expect(descreverLinha(linha(null, [{ pontos: 1, texto: "achou o trouxa" }]))).toEqual({
      chute: "não chutou",
      ganho: "ganhou +1 agora",
      motivos: "+1 achou o trouxa",
    });
  });

  it("chute formatado como hoje: milhar com ponto, ano sem ponto", () => {
    expect(descreverLinha(linha(1500, [])).chute).toBe("chutou 1.500");
    expect(descreverLinha(linha(1969, []), true).chute).toBe("chutou 1969");
  });
});
