// Testes do banco de perguntas e do sorteio (tasks.md T022).
// Constituição, Princípio VI: toda pergunta tem resposta numérica, unidade e fonte conferida.
import { describe, expect, it } from "vitest";
import type { Pergunta } from "../compartilhado/mensagens.ts";
import { BANCO, carregarBanco, sortear, validarPergunta } from "../servidor/perguntas.ts";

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

describe("sortear", () => {
  it("sorteia a quantidade pedida, sem repetir na partida", () => {
    const usadas = new Set<string>();
    const sorteadas = sortear(bancoDe(20), 15, usadas);
    expect(sorteadas).toHaveLength(15);
    expect(new Set(sorteadas.map((p) => p.id)).size).toBe(15);
  });

  it("marca as sorteadas como usadas", () => {
    const usadas = new Set<string>();
    const sorteadas = sortear(bancoDe(20), 5, usadas);
    expect([...usadas].sort()).toEqual(sorteadas.map((p) => p.id).sort());
  });

  it("na partida seguinte, evita as já usadas na sala (FR-009a)", () => {
    const banco = bancoDe(20);
    const usadas = new Set<string>();
    const primeira = sortear(banco, 10, usadas);
    const segunda = sortear(banco, 10, usadas);
    const ids = new Set([...primeira, ...segunda].map((p) => p.id));
    expect(ids.size).toBe(20);
  });

  it("quando faltam inéditas, recomeça o baralho, ainda sem repetir dentro da partida", () => {
    const banco = bancoDe(20);
    const usadas = new Set<string>();
    const primeira = sortear(banco, 15, usadas);
    const ineditas = banco.filter((p) => !primeira.includes(p)); // sobram 5
    const segunda = sortear(banco, 10, usadas);
    expect(segunda).toHaveLength(10);
    expect(new Set(segunda.map((p) => p.id)).size).toBe(10);
    // As 5 inéditas entram com certeza; as outras 5 vêm do baralho recomeçado.
    for (const p of ineditas) expect(segunda).toContain(p);
  });

  it("depois de recomeçar, as usadas passam a ser só as da nova volta do baralho", () => {
    const banco = bancoDe(20);
    const usadas = new Set<string>();
    sortear(banco, 15, usadas);
    const segunda = sortear(banco, 10, usadas);
    expect([...usadas].sort()).toEqual(segunda.map((p) => p.id).sort());
  });

  it("a ordem é sorteada", () => {
    // Com um sorteio fixo que sempre escolhe o primeiro item, a ordem é a do banco;
    // com o sorteio de verdade, 15 perguntas quase nunca saem na mesma ordem duas vezes.
    const banco = bancoDe(20);
    const ordens = new Set(Array.from({ length: 5 }, () => sortear(banco, 15, new Set()).map((p) => p.id).join()));
    expect(ordens.size).toBeGreaterThan(1);
  });

  it("recusa pedir mais perguntas do que o banco tem", () => {
    expect(() => sortear(bancoDe(3), 5, new Set())).toThrow();
  });
});
