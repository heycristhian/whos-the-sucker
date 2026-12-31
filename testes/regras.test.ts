// Testes das regras de pontuação (tasks.md T020).
// Exemplos da spec (US3 e casos de borda) e do data-model.md ("Regras de cálculo").
import { describe, expect, it } from "vitest";
import {
  acertouNoDuelo,
  classificar,
  dicaDoDuelo,
  distancia,
  gruposDeEmpate,
  lerChute,
  pontuarRodada,
  posicoesPorDistancia,
  premios,
  trouxas,
} from "../compartilhado/regras.ts";

/* ---------- Ajudantes ---------- */

const pergunta = (certa: number, ano = false) => ({ certa, ano });

/** Monta os chutes a partir de uma lista: o 1º valor é do jogador 1, o 2º do jogador 2... */
const chutesDe = (...valores: number[]) => new Map(valores.map((v, i) => [i + 1, v]));

/** Pontos totais de cada jogador na rodada. */
function totais(ganhos: Map<number, { pontos: number }[]>) {
  return Object.fromEntries([...ganhos].map(([id, motivos]) => [id, motivos.reduce((s, m) => s + m.pontos, 0)]));
}

/* ---------- Distância ---------- */

describe("distancia", () => {
  it("diferença: quanto faltou ou sobrou", () => {
    expect(distancia(150, pergunta(120), "diferenca")).toBe(30);
    expect(distancia(100, pergunta(120), "diferenca")).toBe(20);
  });

  it("proporção: quantas vezes errou, para mais ou para menos", () => {
    expect(distancia(50, pergunta(100), "proporcao")).toBe(2);
    expect(distancia(180, pergunta(100), "proporcao")).toBe(1.8);
    expect(distancia(100, pergunta(100), "proporcao")).toBe(1);
  });

  it("proporção: chute zero ou negativo é o mais longe possível", () => {
    expect(distancia(0, pergunta(100), "proporcao")).toBe(Infinity);
    expect(distancia(-5, pergunta(100), "proporcao")).toBe(Infinity);
  });

  it("pergunta de ano usa sempre a diferença (US3, cenário 3)", () => {
    expect(distancia(1960, pergunta(1969, true), "proporcao")).toBe(9);
  });

  it("não se perde em contas com decimais", () => {
    // 1,2 e 1,0 estão igualmente longe de 1,1, mas sem arredondar o computador calcula
    // 0,09999999999999987 para um e 0,10000000000000009 para o outro.
    expect(distancia(1.2, pergunta(1.1), "diferenca")).toBe(distancia(1.0, pergunta(1.1), "diferenca"));
    expect(trouxas(chutesDe(1.2, 1.0, 1.1), pergunta(1.1), "diferenca")).toEqual([1, 2]);
    // 0,5 e 2 estão igualmente longe de 1 na proporção.
    expect(distancia(0.5, pergunta(1), "proporcao")).toBe(distancia(2, pergunta(1), "proporcao"));
  });
});

/* ---------- Trouxa ---------- */

describe("trouxas", () => {
  it("é quem chutou mais longe", () => {
    expect(trouxas(chutesDe(100, 150, 900), pergunta(120), "diferenca")).toEqual([3]);
  });

  it("empatados no mais longe são todos trouxas", () => {
    expect(trouxas(chutesDe(100, 140, 120), pergunta(120), "diferenca")).toEqual([1, 2]);
  });

  it("ninguém chutou: não há trouxa", () => {
    expect(trouxas(new Map(), pergunta(120), "diferenca")).toEqual([]);
  });

  it("o critério muda quem é o trouxa", () => {
    // Resposta 100: na diferença, 180 está mais longe (80 contra 50);
    // na proporção, 50 está mais longe (2 vezes contra 1,8).
    expect(trouxas(chutesDe(50, 180), pergunta(100), "diferenca")).toEqual([2]);
    expect(trouxas(chutesDe(50, 180), pergunta(100), "proporcao")).toEqual([1]);
  });
});

/* ---------- Pontuação: cenários de aceitação da US3 ---------- */

/* ---------- Posições (parte 12) ---------- */

describe("posicoesPorDistancia (parte 12)", () => {
  const ordem = (...args: Parameters<typeof posicoesPorDistancia>) => posicoesPorDistancia(...args).map((l) => [l.id, l.posicao]);

  it("do mais perto ao mais longe, para mais ou para menos", () => {
    expect(ordem(chutesDe(15000, 5500, 5700), pergunta(5571), "diferenca")).toEqual([[2, 1], [3, 2], [1, 3]]);
  });

  it("empatados dividem a posição, na ordem de entrada, e a seguinte é pulada", () => {
    expect(ordem(chutesDe(200, 110, 90, 130), pergunta(100), "diferenca")).toEqual([[2, 1], [3, 1], [4, 3], [1, 4]]);
  });

  it("segue o critério: na proporção, metade é mais longe que 1,8 vez", () => {
    expect(ordem(chutesDe(50, 180), pergunta(100), "diferenca")).toEqual([[1, 1], [2, 2]]);
    expect(ordem(chutesDe(50, 180), pergunta(100), "proporcao")).toEqual([[2, 1], [1, 2]]);
    expect(ordem(chutesDe(1950, 1990), pergunta(1969, true), "proporcao")).toEqual([[1, 1], [2, 2]]); // ano: diferença
  });

  it("na proporção, chutes zero e negativos empatam no mais longe", () => {
    expect(ordem(chutesDe(0, 1000, -5), pergunta(10), "proporcao")).toEqual([[2, 1], [1, 2], [3, 2]]);
  });

  it("sem chutes, lista vazia; todos iguais, todos em 1º", () => {
    expect(ordem(new Map(), pergunta(10), "diferenca")).toEqual([]);
    expect(ordem(chutesDe(7, 7, 7), pergunta(10), "diferenca")).toEqual([[1, 1], [2, 1], [3, 1]]);
  });

  it("quem chutou por último mas entrou antes vem primeiro no empate", () => {
    expect(ordem(new Map([[3, 5], [1, 5]]), pergunta(5), "diferenca")).toEqual([[1, 1], [3, 1]]);
  });
});

describe("pontuarRodada (US3)", () => {
  it("1. resposta 120, diferença, chutes 100, 150 e 900: 3, 2 e 1 ponto; o trouxa é quem chutou 900", () => {
    const { trouxas: t, ganhos } = pontuarRodada(chutesDe(100, 150, 900), new Map(), pergunta(120), "diferenca");
    expect(t).toEqual([3]);
    expect(totais(ganhos)).toEqual({ 1: 3, 2: 2, 3: 1 });
  });

  it("2. resposta 100, proporção, chutes 50 e 180: o trouxa é quem chutou 50", () => {
    const { trouxas: t } = pontuarRodada(chutesDe(50, 180), new Map(), pergunta(100), "proporcao");
    expect(t).toEqual([1]);
  });

  it("3. pergunta de ano com proporção: vale a diferença", () => {
    // Resposta 1969: 1900 erra por 69 e 2000 por 31. Na proporção daria quase empate.
    const { trouxas: t, ganhos } = pontuarRodada(chutesDe(1900, 2000), new Map(), pergunta(1969, true), "proporcao");
    expect(t).toEqual([1]);
    expect(totais(ganhos)).toEqual({ 1: 2, 2: 3 });
  });

  it("4. dois empatados como mais próximos ganham 3 cada, e o seguinte ganha 1", () => {
    const { ganhos } = pontuarRodada(chutesDe(110, 130, 150, 900), new Map(), pergunta(120), "diferenca");
    expect(totais(ganhos)).toEqual({ 1: 3, 2: 3, 3: 1, 4: 0 });
  });

  it("5. acertar o valor exato dá +1 além da proximidade", () => {
    const { ganhos } = pontuarRodada(chutesDe(120, 150, 900), new Map(), pergunta(120), "diferenca");
    expect(totais(ganhos)[1]).toBe(4);
    expect(ganhos.get(1)).toEqual([
      { pontos: 3, texto: "1º mais perto" },
      { pontos: 1, texto: "na mosca" },
    ]);
  });

  it("6. dois trouxas empatados: votar em qualquer um deles vale +1", () => {
    // Jogadores 3 e 4 empatam no mais longe; 1 vota no 3 e 2 vota no 4.
    const votos = new Map([[1, 3], [2, 4], [3, 1], [4, 1]]);
    const { trouxas: t, ganhos } = pontuarRodada(chutesDe(120, 125, 100, 140), votos, pergunta(120), "diferenca");
    expect(t).toEqual([3, 4]);
    expect(ganhos.get(1)).toContainEqual({ pontos: 1, texto: "achou o trouxa" });
    expect(ganhos.get(2)).toContainEqual({ pontos: 1, texto: "achou o trouxa" });
    expect(ganhos.get(3)).not.toContainEqual({ pontos: 1, texto: "achou o trouxa" });
  });

  it("7. quem não chutou não pontua pela resposta e não é trouxa, mas ganha pelo voto certo", () => {
    // Jogador 4 não chutou e votou no 3, que é o trouxa.
    const chutes = chutesDe(100, 150, 900);
    const votos = new Map([[4, 3]]);
    const { trouxas: t, ganhos } = pontuarRodada(chutes, votos, pergunta(120), "diferenca");
    expect(t).not.toContain(4);
    expect(ganhos.get(4)).toEqual([{ pontos: 1, texto: "achou o trouxa" }]);
  });

  it("8. o trouxa entre os três mais próximos recebe a proximidade e nunca perde pontos", () => {
    const { trouxas: t, ganhos } = pontuarRodada(chutesDe(100, 150, 900), new Map(), pergunta(120), "diferenca");
    expect(t).toEqual([3]);
    expect(ganhos.get(3)).toEqual([{ pontos: 1, texto: "3º mais perto" }]);
    for (const motivos of ganhos.values()) for (const m of motivos) expect(m.pontos).toBeGreaterThan(0);
  });
});

/* ---------- Pontuação: casos de borda da spec ---------- */

describe("pontuarRodada (casos de borda)", () => {
  it("ninguém chutou: sem trouxa e ninguém ganha pelo voto", () => {
    const votos = new Map([[1, 2], [2, 1]]);
    const { trouxas: t, ganhos } = pontuarRodada(new Map(), votos, pergunta(120), "diferenca");
    expect(t).toEqual([]);
    expect(totais(ganhos)).toEqual({ 1: 0, 2: 0 });
  });

  it("só um chutou: ele é o mais próximo e também o trouxa", () => {
    const { trouxas: t, ganhos } = pontuarRodada(chutesDe(500), new Map(), pergunta(120), "diferenca");
    expect(t).toEqual([1]);
    expect(ganhos.get(1)).toEqual([{ pontos: 3, texto: "1º mais perto" }]);
  });

  it("todos chutaram igual: todos ganham 3 e todos são trouxas", () => {
    const { trouxas: t, ganhos } = pontuarRodada(chutesDe(80, 80, 80, 80), new Map(), pergunta(120), "diferenca");
    expect(t).toEqual([1, 2, 3, 4]);
    expect(totais(ganhos)).toEqual({ 1: 3, 2: 3, 3: 3, 4: 3 });
  });

  it("voto em quem não chutou nunca acerta", () => {
    // Jogador 4 não chutou; o 1 vota nele.
    const votos = new Map([[1, 4]]);
    const { ganhos } = pontuarRodada(chutesDe(100, 150, 900), votos, pergunta(120), "diferenca");
    expect(ganhos.get(1)).not.toContainEqual({ pontos: 1, texto: "achou o trouxa" });
  });

  it("proporção com chute zero ou negativo: ele é o trouxa", () => {
    const { trouxas: t } = pontuarRodada(chutesDe(0, 5000, -3), new Map(), pergunta(100), "proporcao");
    expect(t).toEqual([1, 3]);
  });

  it("devolve uma linha para cada jogador que chutou ou votou, mesmo sem pontos", () => {
    const votos = new Map([[5, 1]]);
    const { ganhos } = pontuarRodada(chutesDe(110, 130, 150, 900), votos, pergunta(120), "diferenca");
    expect([...ganhos.keys()].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(ganhos.get(4)).toEqual([]);
  });
});

/* ---------- Leitura do chute (data-model.md: lerChute) ---------- */

describe("lerChute", () => {
  it.each([
    ["4", 4],
    ["4,5", 4.5],
    ["4.5", 4.5],
    ["-3", -3],
    ["1500", 1500],
    ["  1500  ", 1500],
    ["2,725", 2.725],
    ["0", 0],
    ["0,5", 0.5],
    ["1969", 1969],
    ["0.125", 0.125],
    ["0.500", 0.5],
    ["-0.250", -0.25],
  ])("aceita %j como %d", (texto, valor) => {
    expect(lerChute(texto)).toEqual({ ok: true, valor });
  });

  it.each(["1.500", "1.500,5", "2.725", "12.345.678"])("recusa %j por ter ponto de milhar", (texto) => {
    expect(lerChute(texto)).toEqual({ ok: false, erro: "chuteComMilhar" });
  });

  it.each(["", "   ", "abc", "1 500", "4,5,6", "1e5", "+3", ",5", "5,", "--3", "Infinity", "NaN", "12345678901234567890"])(
    "recusa %j",
    (texto) => {
      expect(lerChute(texto)).toEqual({ ok: false, erro: "chuteInvalido" });
    },
  );

  it("recusa o que não é texto", () => {
    expect(lerChute(42 as never)).toEqual({ ok: false, erro: "chuteInvalido" });
    expect(lerChute(null as never)).toEqual({ ok: false, erro: "chuteInvalido" });
  });
});

/* ---------- Fim da partida (tasks.md T036) ---------- */

describe("classificar (FR-027)", () => {
  const com = (...pontos: number[]) => pontos.map((p, i) => ({ id: i + 1, pontos: p }));

  it("ordena por pontos, do maior para o menor", () => {
    expect(classificar(com(3, 9, 5))).toEqual([
      { id: 2, pontos: 9, posicao: 1 },
      { id: 3, pontos: 5, posicao: 2 },
      { id: 1, pontos: 3, posicao: 3 },
    ]);
  });

  it("empatados dividem a posição e a seguinte é pulada (1º, 1º, 3º)", () => {
    expect(classificar(com(7, 7, 4, 1)).map((c) => c.posicao)).toEqual([1, 1, 3, 4]);
  });

  it("mais de 3 empatados ficam todos na mesma posição", () => {
    expect(classificar(com(5, 5, 5, 5, 2)).map((c) => c.posicao)).toEqual([1, 1, 1, 1, 5]);
  });

  it("empate no meio da tabela", () => {
    expect(classificar(com(9, 4, 4, 1)).map((c) => c.posicao)).toEqual([1, 2, 2, 4]);
  });

  it("todos zerados empatam em 1º", () => {
    expect(classificar(com(0, 0, 0, 0)).map((c) => c.posicao)).toEqual([1, 1, 1, 1]);
  });

  it("empatados aparecem na ordem de entrada (id)", () => {
    expect(classificar(com(2, 8, 8)).map((c) => c.id)).toEqual([2, 3, 1]);
  });
});

describe("premios (FR-028)", () => {
  const jogadores = (...valores: [number, number][]) =>
    valores.map(([vezesTrouxa, votosCertos], i) => ({ id: i + 1, vezesTrouxa, votosCertos }));

  it("maior trouxa é quem foi trouxa mais vezes; detector, quem mais acertou votos", () => {
    expect(premios(jogadores([3, 0], [1, 4], [0, 2]))).toEqual([
      { tipo: "maiorTrouxa", ids: [1], quantidade: 3 },
      { tipo: "detector", ids: [2], quantidade: 4 },
    ]);
  });

  it("empatados recebem o prêmio juntos", () => {
    expect(premios(jogadores([2, 1], [2, 1], [0, 0]))).toEqual([
      { tipo: "maiorTrouxa", ids: [1, 2], quantidade: 2 },
      { tipo: "detector", ids: [1, 2], quantidade: 1 },
    ]);
  });

  it("ninguém acertou voto: não há detector", () => {
    expect(premios(jogadores([1, 0], [0, 0]))).toEqual([{ tipo: "maiorTrouxa", ids: [1], quantidade: 1 }]);
  });

  it("ninguém foi trouxa (nenhum chute na partida): não há maior trouxa", () => {
    expect(premios(jogadores([0, 0], [0, 0]))).toEqual([]);
  });
});

/* ---------- Duelo da bomba (parte 3, tasks.md T004) ---------- */

/** Classificação a partir dos pontos de cada jogador (o 1º valor é do jogador 1...). */
const classificacaoDe = (...pontos: number[]) => classificar(pontos.map((p, i) => ({ id: i + 1, pontos: p })));

describe("gruposDeEmpate (FR-001 a FR-003)", () => {
  it("empate no 1º lugar vira um grupo valendo o 1º", () => {
    expect(gruposDeEmpate(classificacaoDe(10, 10, 5, 3))).toEqual([{ lugar: 1, ids: [1, 2] }]);
  });

  it("empates no 2º e no 3º entram; o do pior lugar vem primeiro", () => {
    // 10 (1º) | 8, 8 (2º, disputam o 2º e o 3º) | 5, 5 (4º, sem duelo)
    expect(gruposDeEmpate(classificacaoDe(10, 8, 8, 5, 5))).toEqual([{ lugar: 2, ids: [2, 3] }]);
    expect(gruposDeEmpate(classificacaoDe(10, 10, 6, 6, 1))).toEqual([
      { lugar: 3, ids: [3, 4] },
      { lugar: 1, ids: [1, 2] },
    ]);
  });

  it("empate que começa no 4º lugar não tem duelo (FR-002)", () => {
    expect(gruposDeEmpate(classificacaoDe(10, 9, 8, 3, 3))).toEqual([]);
  });

  it("grupo que começa no 3º e passa dele entra inteiro", () => {
    expect(gruposDeEmpate(classificacaoDe(10, 9, 4, 4, 4, 4))).toEqual([{ lugar: 3, ids: [3, 4, 5, 6] }]);
  });

  it("três empatados no 1º formam um grupo só", () => {
    expect(gruposDeEmpate(classificacaoDe(7, 7, 7, 2))).toEqual([{ lugar: 1, ids: [1, 2, 3] }]);
  });

  it("sem empate no pódio, nenhum grupo", () => {
    expect(gruposDeEmpate(classificacaoDe(5, 4, 3, 2))).toEqual([]);
  });
});

describe("acertouNoDuelo e dicaDoDuelo (FR-008, FR-009)", () => {
  it("exatamente 10% de distância vale; um pouco mais, não", () => {
    expect(acertouNoDuelo(110, 100)).toBe(true);
    expect(acertouNoDuelo(90, 100)).toBe(true);
    expect(acertouNoDuelo(110.1, 100)).toBe(false);
    expect(acertouNoDuelo(89.9, 100)).toBe(false);
  });

  it("com resposta pequena, chute inteiro só vale se for o exato", () => {
    expect(acertouNoDuelo(2, 2)).toBe(true);
    expect(acertouNoDuelo(3, 2)).toBe(false);
    expect(acertouNoDuelo(1, 2)).toBe(false);
  });

  it("10% sem erro de conta com vírgula: 1,1 para 1", () => {
    expect(acertouNoDuelo(1.1, 1)).toBe(true);
  });

  it("dica: 'mais' quando a resposta é maior, 'menos' quando é menor", () => {
    expect(dicaDoDuelo(50, 100)).toBe("mais");
    expect(dicaDoDuelo(200, 100)).toBe("menos");
    expect(dicaDoDuelo(105, 100)).toBe("acertou");
  });
});

describe("classificar com desempate (FR-022)", () => {
  it("o desempate tira o empate e mantém os pontos", () => {
    const jogadores = [
      { id: 1, pontos: 10 },
      { id: 2, pontos: 10 },
      { id: 3, pontos: 4 },
    ];
    expect(classificar(jogadores, new Map([[2, 1], [1, 2]]))).toEqual([
      { id: 2, pontos: 10, posicao: 1 },
      { id: 1, pontos: 10, posicao: 2 },
      { id: 3, pontos: 4, posicao: 3 },
    ]);
  });
});
