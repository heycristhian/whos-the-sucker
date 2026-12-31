// Parte 7: quando cada efeito de momento toca (specs/007-efeitos-de-transicao/contracts/som.md).
import { describe, expect, it } from "vitest";
import type { Foto } from "../compartilhado/mensagens.ts";
import { momentosDaFoto } from "../cliente/src/momentos.ts";

/** Só os campos que a regra lê. */
const jogadores = (...ids: number[]) => ids.map((id) => ({ id }));
const foto = (campos: Record<string, unknown>) =>
  ({ codigo: "ABCD", pausa: null, jogadores: jogadores(1, 2, 3, 4), ...campos }) as unknown as Foto;
const lobby = (...ids: number[]) => foto({ fase: "lobby", jogadores: jogadores(...ids) });
const chute = (numeroRodada: number, encerramento: string | null = null) => foto({ fase: "chute", numeroRodada, encerramento });
const fase = (nome: string) => foto({ fase: nome });

describe("momentosDaFoto (T005, T009)", () => {
  it("sem foto anterior, sem nova ou de outra sala: nada (FR-010)", () => {
    expect(momentosDaFoto(null, chute(1))).toEqual([]);
    expect(momentosDaFoto(chute(1), null)).toEqual([]);
    expect(momentosDaFoto(foto({ fase: "lobby", codigo: "ZZZZ" }), chute(1))).toEqual([]);
  });

  it("plim quando a pergunta de uma rodada nova aparece (FR-003)", () => {
    expect(momentosDaFoto(lobby(1, 2, 3, 4), chute(1))).toEqual(["plim"]);
    expect(momentosDaFoto(fase("placar"), chute(2))).toEqual(["plim"]);
    expect(momentosDaFoto(chute(1), chute(1))).toEqual([]); // a mesma rodada, foto nova
  });

  it("campainha quando o chute que corria acaba (FR-004)", () => {
    expect(momentosDaFoto(chute(1), chute(1, "todos"))).toEqual(["campainha"]);
    expect(momentosDaFoto(chute(1), chute(1, "tempo"))).toEqual(["campainha"]);
    expect(momentosDaFoto(chute(1), fase("votacao"))).toEqual(["campainha"]);
    expect(momentosDaFoto(chute(1), fase("revelacao"))).toEqual(["campainha", "tada"]); // rodada sem chutes
  });

  it("campainha não toca de novo depois que o chute já tinha acabado", () => {
    expect(momentosDaFoto(chute(1, "todos"), fase("votacao"))).toEqual([]);
    expect(momentosDaFoto(chute(1, "tempo"), chute(1, "tempo"))).toEqual([]);
  });

  it("ta-dã quando a revelação aparece, não ao voltar da cena do trouxa (FR-005)", () => {
    expect(momentosDaFoto(fase("votacao"), fase("revelacao"))).toEqual(["tada"]);
    expect(momentosDaFoto(fase("trouxa"), fase("revelacao"))).toEqual([]);
    expect(momentosDaFoto(fase("revelacao"), fase("revelacao"))).toEqual([]);
    expect(momentosDaFoto(fase("revelacao"), fase("trouxa"))).toEqual([]); // a cena tem o efeito dela
  });

  it("placar e fanfarra ao entrar no placar e no pódio (FR-006, FR-007)", () => {
    expect(momentosDaFoto(fase("trouxa"), fase("distancias"))).toEqual([]); // a tela dos chutes é muda (parte 12)
    expect(momentosDaFoto(fase("distancias"), fase("placar"))).toEqual(["placar"]);
    expect(momentosDaFoto(fase("distancias"), fase("fim"))).toEqual(["fanfarra"]);
    expect(momentosDaFoto(fase("placar"), fase("placar"))).toEqual([]);
    expect(momentosDaFoto(fase("revelacao"), fase("fim"))).toEqual(["fanfarra"]);
    expect(momentosDaFoto(foto({ fase: "duelo" }), fase("fim"))).toEqual(["fanfarra"]); // pódio depois do duelo
    expect(momentosDaFoto(fase("fim"), fase("fim"))).toEqual([]);
  });

  it("partida parada (volta ao lobby) e votação comum não tocam nada", () => {
    expect(momentosDaFoto(chute(2, "todos"), lobby(1, 2, 3, 4))).toEqual([]);
    expect(momentosDaFoto(fase("votacao"), fase("votacao"))).toEqual([]);
  });

  it("pop quando jogador novo entra no lobby, um só mesmo com dois (FR-009)", () => {
    expect(momentosDaFoto(lobby(1), lobby(1, 2))).toEqual(["pop"]);
    expect(momentosDaFoto(lobby(1), lobby(1, 2, 3))).toEqual(["pop"]);
  });

  it("pop não toca na reconexão, quando alguém sai, nem fora do lobby", () => {
    expect(momentosDaFoto(lobby(1, 2), lobby(1, 2))).toEqual([]); // mesma lista (reconexão)
    expect(momentosDaFoto(lobby(1, 2, 3), lobby(1, 2))).toEqual([]); // alguém saiu
    expect(momentosDaFoto(chute(1), foto({ fase: "chute", numeroRodada: 1, encerramento: null, jogadores: jogadores(1, 2, 3, 4) }))).toEqual([]);
  });

  it("espectador atrasado não está na lista de jogadores: nenhum pop no meio da partida", () => {
    const antes = foto({ fase: "votacao", jogadores: jogadores(1, 2, 3, 4) });
    const depois = foto({ fase: "votacao", jogadores: jogadores(1, 2, 3, 4) });
    expect(momentosDaFoto(antes, depois)).toEqual([]);
  });
});
