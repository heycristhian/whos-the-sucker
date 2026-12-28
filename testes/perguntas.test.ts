// Testes do banco de perguntas e do sorteio (tasks.md T022).
// Constituição, Princípio VI: toda pergunta tem resposta numérica, unidade e fonte conferida.
import { describe, expect, it } from "vitest";
import type { Pergunta } from "../compartilhado/mensagens.ts";
import { BANCO, bancoDoDuelo, carregarBanco, sortearDoDuelo, sortearUma, validarPergunta } from "../servidor/perguntas.ts";

const valida: Pergunta = {
  id: "teste",
  texto: "Quantos dedos tem uma mão?",
  unidade: "dedos",
  certa: 5,
  ano: false,
  categoria: "gerais",
  fonte: "https://exemplo.org/maos",
};

/** Banco falso com `n` perguntas: p1, p2, ... */
const bancoDe = (n: number): Pergunta[] =>
  Array.from({ length: n }, (_, i) => ({ ...valida, id: `p${i + 1}` }));

describe("validarPergunta", () => {
  it("aceita uma pergunta completa", () => {
    expect(validarPergunta(valida)).toEqual([]);
    expect(validarPergunta({ ...valida, ano: true, unidade: "", certa: 1969 })).toEqual([]);
  });

  it.each(["id", "texto", "unidade", "certa", "ano", "categoria", "fonte"])("recusa sem o campo %s", (campo) => {
    const incompleta: Record<string, unknown> = { ...valida };
    delete incompleta[campo];
    expect(validarPergunta(incompleta)).not.toEqual([]);
  });

  it.each([0, -1, Number.NaN, Infinity, "5"])("recusa resposta %j", (certa) => {
    expect(validarPergunta({ ...valida, certa })).not.toEqual([]);
  });

  it.each(["", "  ", "exemplo.org", "ftp://exemplo.org", "javascript:alert(1)", "conferir depois"])(
    "recusa fonte %j, que não é um endereço da web",
    (fonte) => {
      expect(validarPergunta({ ...valida, fonte })).not.toEqual([]);
    },
  );

  it("exige unidade em pergunta que não é de ano", () => {
    expect(validarPergunta({ ...valida, unidade: "" })).not.toEqual([]);
  });

  it("recusa categoria desconhecida e texto vazio", () => {
    expect(validarPergunta({ ...valida, categoria: "esportes" })).not.toEqual([]);
    expect(validarPergunta({ ...valida, texto: "   " })).not.toEqual([]);
  });
});

describe("carregarBanco", () => {
  it("recusa ids repetidos", () => {
    expect(() => carregarBanco([valida, valida])).toThrow(/repetido/);
  });

  it("recusa o banco inteiro se uma pergunta estiver errada", () => {
    expect(() => carregarBanco([valida, { ...valida, id: "outra", fonte: "" }])).toThrow(/outra/);
  });

  it("recusa o que não é uma lista", () => {
    expect(() => carregarBanco({})).toThrow();
  });
});

describe("banco do jogo (servidor/perguntas.json)", () => {
  it("tem pelo menos 15 perguntas, todas válidas e com ids únicos", () => {
    expect(BANCO.length).toBeGreaterThanOrEqual(15);
    expect(new Set(BANCO.map((p) => p.id)).size).toBe(BANCO.length);
  });

  it("tem algumas perguntas de ano", () => {
    expect(BANCO.filter((p) => p.ano).length).toBeGreaterThanOrEqual(3);
  });

  it("perguntas de ano têm resposta inteira", () => {
    for (const p of BANCO.filter((q) => q.ano)) expect(Number.isInteger(p.certa)).toBe(true);
  });
});

describe("sortearUma (parte 2: uma pergunta por rodada)", () => {
  /** Sorteia `n` rodadas seguidas da mesma partida, como faz a sala. */
  function partida(banco: Pergunta[], n: number, usadas: Set<string>): string[] {
    const daPartida = new Set<string>();
    for (let i = 0; i < n; i++) daPartida.add(sortearUma(banco, usadas, daPartida).id);
    return [...daPartida];
  }

  it("não repete pergunta dentro da partida (FR-009)", () => {
    expect(partida(bancoDe(20), 15, new Set())).toHaveLength(15);
  });

  it("marca as sorteadas como usadas", () => {
    const usadas = new Set<string>();
    const ids = partida(bancoDe(20), 5, usadas);
    expect([...usadas].sort()).toEqual(ids.sort());
  });

  it("na partida seguinte, evita as já usadas na sala (FR-009a)", () => {
    const banco = bancoDe(20);
    const usadas = new Set<string>();
    const primeira = partida(banco, 10, usadas);
    const segunda = partida(banco, 10, usadas);
    expect(new Set([...primeira, ...segunda]).size).toBe(20);
  });

  it("quando faltam inéditas, recomeça o baralho, ainda sem repetir dentro da partida", () => {
    const banco = bancoDe(20);
    const usadas = new Set<string>();
    const primeira = partida(banco, 15, usadas);
    const ineditas = banco.map((p) => p.id).filter((id) => !primeira.includes(id)); // sobram 5
    const segunda = partida(banco, 10, usadas);
    expect(new Set(segunda).size).toBe(10);
    // As 5 inéditas saem primeiro; as outras 5 vêm do baralho recomeçado.
    for (const id of ineditas) expect(segunda).toContain(id);
  });

  it("depois de recomeçar, as usadas passam a ser só as da nova volta do baralho", () => {
    const banco = bancoDe(20);
    const usadas = new Set<string>();
    partida(banco, 15, usadas);
    const segunda = partida(banco, 10, usadas);
    expect([...usadas].sort()).toEqual([...segunda].sort());
  });

  it("a escolha é sorteada", () => {
    const banco = bancoDe(20);
    const primeiras = new Set(Array.from({ length: 10 }, () => sortearUma(banco, new Set(), new Set()).id));
    expect(primeiras.size).toBeGreaterThan(1);
  });

  it("com o banco inteiro já usado nesta partida, repete em vez de travar", () => {
    const banco = bancoDe(3);
    const ids = new Set(banco.map((p) => p.id));
    expect(ids.has(sortearUma(banco, new Set(ids), ids).id)).toBe(true);
  });

  it("recusa banco vazio", () => {
    expect(() => sortearUma([], new Set(), new Set())).toThrow();
  });
});

describe("perguntas do duelo (parte 3, FR-015 e FR-016)", () => {
  const misturado: Pergunta[] = [
    { ...valida, id: "inteira" },
    { ...valida, id: "ano", ano: true, unidade: "", certa: 1969 },
    { ...valida, id: "quebrada", certa: 4.5 },
  ];

  it("o banco do duelo tem só respostas inteiras e nenhuma de ano", () => {
    expect(bancoDoDuelo(misturado).map((p) => p.id)).toEqual(["inteira"]);
  });

  it("o banco do jogo tem perguntas suficientes para o duelo", () => {
    expect(bancoDoDuelo(BANCO).length).toBeGreaterThanOrEqual(100);
  });

  it("não repete as da partida nem as do próprio duelo", () => {
    const banco = bancoDe(5);
    const daPartida = new Set(["p1", "p2"]);
    const doDuelo = new Set(["p3", "p4"]);
    expect(sortearDoDuelo(banco, new Set(), daPartida, doDuelo).id).toBe("p5");
  });

  it("quando acabam, voltam as da partida, mas não as do mesmo duelo", () => {
    const banco = bancoDe(3);
    const daPartida = new Set(["p1", "p2", "p3"]);
    const doDuelo = new Set(["p1", "p2"]);
    expect(sortearDoDuelo(banco, new Set(), daPartida, doDuelo).id).toBe("p3");
  });

  it("com o banco inteiro já usado no duelo, repete em vez de travar", () => {
    const banco = bancoDe(2);
    const doDuelo = new Set(["p1", "p2"]);
    expect(["p1", "p2"]).toContain(sortearDoDuelo(banco, new Set(), doDuelo, doDuelo).id);
  });
});
