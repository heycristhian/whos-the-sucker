// Testes da trilha do som (parte 4, tasks.md T003; parte 6, T008): qual música toca em cada situação
// e a curva de tensão do chute. Referência: specs/006-som-mais-cheio/contracts/som.md.
import { describe, expect, it } from "vitest";
import type { Foto } from "../compartilhado/mensagens.ts";
import { tensaoDoChute, trilhaDaFoto } from "../cliente/src/trilha.ts";

/** Só os campos que a trilha lê; o resto da foto não importa para o som. */
const foto = (campos: Record<string, unknown>) => ({ pausa: null, ...campos }) as unknown as Foto;
const PAUSA = { esperando: false };

describe("trilhaDaFoto", () => {
  it("fora do chute e do duelo toca o fundo, sem nenhum dado (parte 6, FR-001)", () => {
    for (const fase of ["lobby", "votacao", "revelacao", "trouxa", "placar", "fim"]) {
      expect(trilhaDaFoto(foto({ fase }), true, 0)).toEqual({ musica: "fundo" });
    }
  });

  it("sem foto (tela inicial, sala encerrada) nada toca (FR-002)", () => {
    expect(trilhaDaFoto(null, true, 0)).toEqual({ musica: "nenhuma" });
    expect(trilhaDaFoto(null, false, 0)).toEqual({ musica: "nenhuma" });
  });

  it("sem conexão nada toca, nem o fundo", () => {
    for (const fase of ["lobby", "votacao", "placar", "fim"]) {
      expect(trilhaDaFoto(foto({ fase }), false, 0).musica).toBe("nenhuma");
    }
  });

  it("chute com o tempo correndo toca a música do chute, com o restante e a hora em que a foto chegou", () => {
    const f = foto({ fase: "chute", restanteMs: 21_000, encerramento: null });
    expect(trilhaDaFoto(f, true, 1234)).toEqual({ musica: "chute", restanteMs: 21_000, recebidaEm: 1234 });
  });

  it("chute encerrado (tempo ou todos) ou sem tempo não toca", () => {
    expect(trilhaDaFoto(foto({ fase: "chute", restanteMs: 9_000, encerramento: "todos" }), true, 0).musica).toBe("nenhuma");
    expect(trilhaDaFoto(foto({ fase: "chute", restanteMs: 0, encerramento: "tempo" }), true, 0).musica).toBe("nenhuma");
    expect(trilhaDaFoto(foto({ fase: "chute", restanteMs: 0, encerramento: null }), true, 0).musica).toBe("nenhuma");
  });

  it("sala pausada toca o fundo em qualquer fase, inclusive no chute e no duelo (FR-001)", () => {
    expect(trilhaDaFoto(foto({ fase: "chute", restanteMs: 9_000, encerramento: null, pausa: PAUSA }), true, 0).musica).toBe("fundo");
    expect(trilhaDaFoto(foto({ fase: "duelo", etapa: "pergunta", bombaParada: false, pausa: PAUSA }), true, 0).musica).toBe("fundo");
    expect(trilhaDaFoto(foto({ fase: "votacao", pausa: PAUSA }), true, 0).musica).toBe("fundo");
  });

  it("aparelho sem conexão não toca nada, nem com a sala pausada", () => {
    expect(trilhaDaFoto(foto({ fase: "chute", restanteMs: 9_000, encerramento: null }), false, 0).musica).toBe("nenhuma");
    expect(trilhaDaFoto(foto({ fase: "duelo", etapa: "pergunta", bombaParada: false }), false, 0).musica).toBe("nenhuma");
    expect(trilhaDaFoto(foto({ fase: "chute", restanteMs: 9_000, encerramento: null, pausa: PAUSA }), false, 0).musica).toBe("nenhuma");
  });

  it("no duelo, só toca com a pergunta na tela e a bomba acesa", () => {
    for (const etapa of ["abertura", "acerto", "explosao", "vencedor"]) {
      expect(trilhaDaFoto(foto({ fase: "duelo", etapa, bombaParada: false }), true, 0).musica).toBe("nenhuma");
    }
    expect(trilhaDaFoto(foto({ fase: "duelo", etapa: "pergunta", bombaParada: true }), true, 0).musica).toBe("nenhuma");
    expect(trilhaDaFoto(foto({ fase: "duelo", etapa: "pergunta", bombaParada: false }), true, 0).musica).toBe("duelo");
  });

  it("a trilha do fundo não leva dado nenhum (FR-013)", () => {
    expect(Object.keys(trilhaDaFoto(foto({ fase: "revelacao" }), true, 999))).toEqual(["musica"]);
  });

  it("a trilha do duelo não leva nenhum dado de tempo (FR-019)", () => {
    const trilha = trilhaDaFoto(foto({ fase: "duelo", etapa: "pergunta", bombaParada: false }), true, 999);
    expect(Object.keys(trilha)).toEqual(["musica"]);
  });
});

describe("tensaoDoChute", () => {
  it("calma no começo, tensa no fim", () => {
    expect(tensaoDoChute(30_000)).toEqual({ intervaloMs: 520, semitons: 0, volume: 0.25, tiqueTaque: false, alarme: false });
    const fim = tensaoDoChute(0);
    expect(fim.intervaloMs).toBeCloseTo(180);
    expect(fim).toMatchObject({ semitons: 8, tiqueTaque: true, alarme: true });
    expect(fim.volume).toBeCloseTo(0.4);
  });

  it("tique-taque a partir de 10 s e alarme a partir de 5 s", () => {
    expect(tensaoDoChute(10_001).tiqueTaque).toBe(false);
    expect(tensaoDoChute(10_000).tiqueTaque).toBe(true);
    expect(tensaoDoChute(5_001).alarme).toBe(false);
    expect(tensaoDoChute(5_000).alarme).toBe(true);
  });

  it("sobe sempre, sem passar dos limites, mesmo com valores fora da faixa", () => {
    let anterior = tensaoDoChute(40_000);
    for (let ms = 30_000; ms >= -1_000; ms -= 500) {
      const atual = tensaoDoChute(ms);
      expect(atual.intervaloMs).toBeLessThanOrEqual(anterior.intervaloMs);
      expect(atual.semitons).toBeGreaterThanOrEqual(anterior.semitons);
      expect(atual.intervaloMs).toBeGreaterThanOrEqual(180 - 1e-9);
      expect(atual.semitons).toBeLessThanOrEqual(8);
      anterior = atual;
    }
  });
});
