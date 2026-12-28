// Contas de presença (tasks.md T004; data-model.md da parte 2, seção "Termos").
import { describe, expect, it } from "vitest";
import type { Situacao } from "../compartilhado/mensagens.ts";
import { cabeMais, conectados, naMesa, ocupamVaga } from "../servidor/presenca.ts";

const TODAS: Situacao[] = ["conectado", "caiu", "pendente", "fora", "aguardando"];
const jogador = (situacao: Situacao, id = 1) => ({ id, situacao });
const umDeCada = TODAS.map((s, i) => jogador(s, i + 1));

describe("contas de presença", () => {
  it("conectados: só quem tem conexão aberta (FR-004)", () => {
    expect(conectados(umDeCada).map((j) => j.situacao)).toEqual(["conectado"]);
  });

  it("na mesa: conectados e caídos há menos de 15 s (FR-016)", () => {
    expect(naMesa(umDeCada).map((j) => j.situacao)).toEqual(["conectado", "caiu"]);
  });

  it.each([
    ["conectado", 1],
    ["caiu", 1],
    ["pendente", 1],
    ["fora", 0],
    ["aguardando", 0],
  ] as const)("ocupa vaga: %s conta %i (FR-022)", (situacao, vagas) => {
    expect(ocupamVaga([jogador(situacao)], [])).toBe(vagas);
  });

  it("espectador atrasado ocupa vaga; o antigo anfitrião espectador não", () => {
    expect(ocupamVaga([], [{ atrasado: true }])).toBe(1);
    expect(ocupamVaga([], [{ atrasado: false }])).toBe(0);
  });

  it("cabe mais até 15 ocupados; com 16, não", () => {
    const quinze = Array.from({ length: 14 }, (_, i) => jogador("conectado", i + 1));
    expect(cabeMais(quinze, [{ atrasado: true }])).toBe(true);
    expect(cabeMais([...quinze, jogador("caiu", 99)], [{ atrasado: true }])).toBe(false);
    // Quem está fora libera a vaga.
    expect(cabeMais([...quinze, jogador("fora", 99)], [{ atrasado: true }])).toBe(true);
  });
});
