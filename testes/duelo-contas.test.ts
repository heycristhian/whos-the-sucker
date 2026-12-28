// Testes das funções puras do duelo (tasks.md T006).
// Regras: specs/003-duelo-da-bomba/data-model.md ("Funções puras do duelo") e research.md §4 e §5.
import { describe, expect, it } from "vitest";
import { type Duelistas, eliminar, embaralhar, prepararGrupo, proximoDaOrdem } from "../servidor/duelo.ts";

const duelo = (ordem: number[], lugar = 1): Duelistas => ({ lugar, ordem, vivos: [...ordem], eliminados: [] });

describe("prepararGrupo (FR-005)", () => {
  const grupo = { lugar: 1, ids: [1, 2, 3] };

  it("todos na mesa: todos duelam, ninguém tem lugar fixo", () => {
    const { duelistas, fixos } = prepararGrupo(grupo, new Set([1, 2, 3]));
    expect(duelistas).toEqual([1, 2, 3]);
    expect([...fixos]).toEqual([]);
  });

  it("quem está fora fica com o pior lugar do grupo, sem duelar", () => {
    const { duelistas, fixos } = prepararGrupo(grupo, new Set([1, 3]));
    expect(duelistas).toEqual([1, 3]);
    expect([...fixos]).toEqual([[2, 3]]);
  });

  it("um só na mesa fica com o melhor lugar, sem duelo", () => {
    const { duelistas, fixos } = prepararGrupo(grupo, new Set([2]));
    expect(duelistas).toEqual([]);
    expect(new Map(fixos)).toEqual(new Map([[2, 1], [1, 2], [3, 3]]));
  });

  it("ninguém na mesa: o grupo continua empatado", () => {
    const { duelistas, fixos } = prepararGrupo(grupo, new Set());
    expect(duelistas).toEqual([]);
    expect(fixos.size).toBe(0);
  });

  it("os lugares fixos seguem o lugar do grupo", () => {
    const { fixos } = prepararGrupo({ lugar: 3, ids: [4, 5, 6] }, new Set([4, 5]));
    expect([...fixos]).toEqual([[6, 5]]);
  });
});

describe("embaralhar", () => {
  it("com sorteador fixo, o resultado é sempre o mesmo e tem os mesmos ids", () => {
    const sempreZero = () => 0;
    expect(embaralhar([1, 2, 3], sempreZero)).toEqual([2, 3, 1]);
    expect(embaralhar([1, 2, 3], (n) => n - 1)).toEqual([1, 2, 3]);
  });
});

describe("proximoDaOrdem", () => {
  it("passa para o próximo e dá a volta", () => {
    const d = duelo([3, 1, 2]);
    expect(proximoDaOrdem(d, 3)).toBe(1);
    expect(proximoDaOrdem(d, 2)).toBe(3);
  });

  it("pula quem já saiu, inclusive quando quem passa já saiu", () => {
    const d = duelo([3, 1, 2]);
    eliminar(d, 1, "explodiu");
    expect(proximoDaOrdem(d, 3)).toBe(2);
    expect(proximoDaOrdem(d, 1)).toBe(2);
  });

  it("com um vivo só, o próximo é ele mesmo", () => {
    const d = duelo([1, 2]);
    eliminar(d, 2, "saiu");
    expect(proximoDaOrdem(d, 1)).toBe(1);
  });
});

describe("eliminar (FR-012, FR-024)", () => {
  it("cada eliminado fica com a pior posição ainda em disputa", () => {
    const d = duelo([1, 2, 3], 1);
    expect(eliminar(d, 2, "explodiu")).toBe(true);
    expect(eliminar(d, 3, "saiu")).toBe(true);
    expect(d.eliminados).toEqual([
      { id: 2, posicao: 3, motivo: "explodiu" },
      { id: 3, posicao: 2, motivo: "saiu" },
    ]);
    expect(d.vivos).toEqual([1]);
  });

  it("não elimina duas vezes", () => {
    const d = duelo([1, 2], 2);
    eliminar(d, 1, "explodiu");
    expect(eliminar(d, 1, "saiu")).toBe(false);
    expect(d.eliminados).toEqual([{ id: 1, posicao: 3, motivo: "explodiu" }]);
  });
});
