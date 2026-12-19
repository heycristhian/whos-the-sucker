// Entradas e saídas (specs/002-entradas-e-saidas): quedas, voltas, pausa, saídas e anfitrião.
// Usa o relógio falso e as conexões falsas de testes/apoio.ts.
import { describe, expect, it } from "vitest";
import type { FotoChute, Situacao } from "../compartilhado/mensagens.ts";
import { DURACAO_CHUTE_MS } from "../compartilhado/mensagens.ts";
import { type Mesa, montarMesa, novoCanalAtendido, religar } from "./apoio.ts";

/** Situação do jogador `id` como a sala guarda. */
function situacao(mesa: Mesa, id: number): Situacao {
  return mesa.salas.buscar(mesa.codigo)!.jogadores.find((j) => j.id === id)!.situacao;
}

/** Situação do jogador `id` como outro aparelho vê na foto. */
function situacaoVista(mesa: Mesa, quemOlha: number, id: number): Situacao {
  return mesa.jogadores[quemOlha]!.ultimaFoto().jogadores.find((j) => j.id === id)!.situacao;
}

describe("base: presença (Foundational, T007 e T008)", () => {
  it("a última conexão que cai deixa o jogador 'caiu', e todos veem o boneco apagado", () => {
    const mesa = montarMesa(4);
    mesa.jogadores[2]!.derrubar();
    expect(situacao(mesa, 3)).toBe("caiu");
    expect(situacaoVista(mesa, 0, 3)).toBe("caiu");
    expect(situacaoVista(mesa, 1, 3)).toBe("caiu");
  });

  it("ao reconectar, volta a 'conectado' e todos veem o boneco aceso", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.salas.chutar(mesa.jogadores[2]!, { texto: "42" });
    mesa.jogadores[2]!.derrubar();
    expect(religar(mesa, 2)).toEqual({ ok: true });
    expect(situacao(mesa, 3)).toBe("conectado");
    expect(situacaoVista(mesa, 0, 3)).toBe("conectado");
    const foto = mesa.jogadores[2]!.ultimaFoto() as FotoChute;
    expect([foto.fase, foto.seuChute, foto.voce.id]).toEqual(["chute", 42, 3]);
  });

  it("várias abas do mesmo navegador: só cai quando a última fecha", () => {
    const mesa = montarMesa(4);
    const outraAba = novoCanalAtendido(mesa.salas);
    expect(mesa.salas.retomar(outraAba, mesa.sessoes[2]!)).toEqual({ ok: true });
    mesa.jogadores[2]!.derrubar();
    expect(situacao(mesa, 3)).toBe("conectado");
    outraAba.derrubar();
    expect(situacao(mesa, 3)).toBe("caiu");
  });

  it("as duas abas do mesmo jogador recebem a foto", () => {
    const mesa = montarMesa(4);
    const outraAba = novoCanalAtendido(mesa.salas);
    mesa.salas.retomar(outraAba, mesa.sessoes[2]!);
    mesa.salas.comecar(mesa.anfitriao, {});
    expect(outraAba.ultimaFoto().fase).toBe("chute");
    expect(outraAba.ultimaFoto().voce.id).toBe(3);
  });

  it("a queda sozinha não trava nem pausa: o cronômetro segue (FR-001)", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[3]!.derrubar();
    mesa.relogio.avancar(DURACAO_CHUTE_MS);
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoChute).encerramento).toBe("tempo");
  });

  it("a foto diz quem comanda (anfitriaoId), e nada se o anfitrião só assiste", () => {
    expect(montarMesa(4).jogadores[1]!.ultimaFoto().anfitriaoId).toBe(1);
    expect(montarMesa(4, { anfitriaoJoga: false }).jogadores[1]!.ultimaFoto().anfitriaoId).toBeNull();
  });
});
