// Testes do Duelo da bomba na sala (tasks.md T010, T021, T025, T027).
// Cenários de aceitação de specs/003-duelo-da-bomba/spec.md; estados em data-model.md.
//
// O banco falso tem a resposta 707707 em todas as perguntas. O sorteador da sala é fixo:
// - `ultimo` (n => n − 1): a ordem do duelo fica como veio (1, 2, ...) e o pavio é o maior, 75 s;
// - `zero` (() => 0): a ordem fica embaralhada de um jeito conhecido e o pavio é o menor, 40 s.
import { describe, expect, it } from "vitest";
import type { FotoDuelo, FotoFim } from "../compartilhado/mensagens.ts";
import {
  ABERTURA_DUELO_MS,
  ERROS,
  EXPLOSAO_DUELO_MS,
  PAVIO_MAX_MS,
  PAVIO_MIN_MS,
  RESPOSTA_DUELO_MS,
  TOLERANCIA_QUEDA_MS,
} from "../compartilhado/mensagens.ts";
import { bancoFalso, decidir, type Mesa, montarMesa, novoCanalAtendido, religar, remover, sair, terminarComPontos } from "./apoio.ts";

const CERTA = "707707";
const ultimo = (n: number) => n - 1;
const zero = () => 0;

function mesaDoDuelo(pontos: number[], aleatorio: (n: number) => number = ultimo, total = pontos.length) {
  const mesa = montarMesa(total, {}, bancoFalso(40), aleatorio);
  terminarComPontos(mesa, pontos);
  return mesa;
}

const sala = (mesa: Mesa) => mesa.salas.buscar(mesa.codigo)!;
const foto = (mesa: Mesa, i = 0) => mesa.jogadores[i]!.ultimaFoto() as FotoDuelo;
/** O jogador de id `id` chuta no duelo (os ids começam em 1). */
const chutar = (mesa: Mesa, id: number, texto: string) => mesa.salas.chutarDuelo(mesa.jogadores[id - 1]!, { texto });
const avancarDuelo = (mesa: Mesa) => mesa.salas.avancar(mesa.anfitriao, { de: "duelo" });

describe("US1: desempatar o 1º lugar com a bomba", () => {
  it("empate no 1º: o placar não aparece e todos vão para a abertura do duelo (cenário 1)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1]);
    for (let i = 0; i < 4; i++) {
      const f = foto(mesa, i);
      expect(f.fase).toBe("duelo");
      expect(f).toMatchObject({ etapa: "abertura", lugar: 1, duelistas: [1, 2], comBomba: null, pergunta: null });
    }
    expect(mesa.jogadores[0]!.recebidos.some((r) => (r.dados as { fase?: string })?.fase === "placar")).toBe(false);
  });

  it("sem empate no pódio, vai direto ao pódio", () => {
    const mesa = mesaDoDuelo([9, 8, 7, 1]);
    expect(sala(mesa).fase).toBe("fim");
  });

  it("depois da abertura, o primeiro da ordem sorteada está com a bomba e vê a pergunta (cenário 2)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1], zero);
    expect(chutar(mesa, 2, "5")).toEqual({ ok: false, erro: ERROS.foraDeFase }); // ainda na abertura
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    const f = foto(mesa, 3);
    expect(f.duelistas).toEqual([2, 1]); // embaralhado com o sorteador fixo
    expect(f).toMatchObject({ etapa: "pergunta", comBomba: 2, bombaParada: false });
    expect(f.pergunta?.texto).toMatch(/Pergunta/);
  });

  it("só quem está com a bomba chuta; erros entram com a dica; repetido é recusado (cenários 3 e 4)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    expect(chutar(mesa, 2, "5")).toEqual({ ok: false, erro: ERROS.soComBomba });
    expect(chutar(mesa, 3, "5")).toEqual({ ok: false, erro: ERROS.soComBomba });
    expect(chutar(mesa, 1, "abc")).toEqual({ ok: false, erro: ERROS.chuteInvalido });
    expect(chutar(mesa, 1, "5")).toEqual({ ok: true });
    expect(chutar(mesa, 1, "5")).toEqual({ ok: false, erro: ERROS.chuteRepetido });
    expect(chutar(mesa, 1, "9000000")).toEqual({ ok: true });
    expect(foto(mesa, 2).chutes).toEqual([
      { valor: 9000000, dica: "menos" },
      { valor: 5, dica: "mais" },
    ]);
  });

  it("no acerto, a resposta aparece por 2 s e a bomba passa com pergunta nova (cenário 4)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    const primeira = foto(mesa).pergunta!.texto;
    expect(chutar(mesa, 1, "700000")).toEqual({ ok: true }); // a menos de 10%
    expect(foto(mesa, 3)).toMatchObject({ etapa: "acerto", respostaCerta: 707707, comBomba: 1 });
    expect(chutar(mesa, 1, "1")).toEqual({ ok: false, erro: ERROS.foraDeFase });
    mesa.relogio.avancar(RESPOSTA_DUELO_MS);
    const f = foto(mesa, 3);
    expect(f).toMatchObject({ etapa: "pergunta", comBomba: 2, chutes: [], respostaCerta: null });
    expect(f.pergunta!.texto).not.toBe(primeira);
  });

  it("a bomba explode com 75 s acesa, sem contar a abertura nem a resposta do acerto (cenário 5)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1]); // pavio de 75 s
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    mesa.relogio.avancar(30_000);
    chutar(mesa, 1, CERTA);
    mesa.relogio.avancar(RESPOSTA_DUELO_MS); // bomba parada: não conta
    mesa.relogio.avancar(PAVIO_MAX_MS - 30_000 - 1);
    expect(foto(mesa).etapa).toBe("pergunta");
    mesa.relogio.avancar(1);
    expect(foto(mesa, 3)).toMatchObject({ etapa: "explosao", explodiu: 2, comBomba: null });
  });

  it("com o menor pavio, explode aos 40 s na mão do primeiro", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1], zero);
    mesa.relogio.avancar(ABERTURA_DUELO_MS + PAVIO_MIN_MS - 1);
    expect(foto(mesa).etapa).toBe("pergunta");
    mesa.relogio.avancar(1);
    expect(foto(mesa)).toMatchObject({ etapa: "explosao", explodiu: 2 });
  });

  it("depois da explosão: vencedor, e o anfitrião leva ao pódio sem empate (cenários 6 e 7)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1], zero);
    expect(avancarDuelo(mesa)).toEqual({ ok: false, erro: ERROS.foraDeFase }); // ainda não acabou
    mesa.relogio.avancar(ABERTURA_DUELO_MS + PAVIO_MIN_MS);
    expect(avancarDuelo(mesa)).toEqual({ ok: false, erro: ERROS.foraDeFase }); // a explosão não pula
    mesa.relogio.avancar(EXPLOSAO_DUELO_MS);
    const f = foto(mesa, 3);
    expect(f).toMatchObject({ etapa: "vencedor", vencedor: 1, explodiu: 2, ultimoDuelo: true, pergunta: null });
    expect(f.eliminados).toEqual([{ id: 2, posicao: 2, motivo: "explodiu" }]);
    expect(mesa.salas.avancar(mesa.jogadores[1]!, { de: "duelo" })).toEqual({ ok: false, erro: ERROS.soAnfitriao });
    expect(avancarDuelo(mesa)).toEqual({ ok: true });
    expect(avancarDuelo(mesa)).toEqual({ ok: false, erro: ERROS.foraDeFase }); // toque duplo
    const fim = mesa.jogadores[2]!.ultimaFoto() as FotoFim;
    expect(fim.fase).toBe("fim");
    expect(fim.podio).toEqual([
      { id: 1, posicao: 1, pontos: 9 },
      { id: 2, posicao: 2, pontos: 9 },
      { id: 3, posicao: 3, pontos: 3 },
    ]);
  });

  it("nenhum alarme fica pendurado depois do duelo", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1], zero);
    mesa.relogio.avancar(ABERTURA_DUELO_MS + PAVIO_MIN_MS + EXPLOSAO_DUELO_MS);
    avancarDuelo(mesa);
    expect(mesa.relogio.pendentes()).toBe(0);
  });

  it("jogar de novo depois do duelo começa sem desempate", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1], zero);
    mesa.relogio.avancar(ABERTURA_DUELO_MS + PAVIO_MIN_MS + EXPLOSAO_DUELO_MS);
    avancarDuelo(mesa);
    expect(mesa.salas.jogarDeNovo(mesa.anfitriao, {})).toEqual({ ok: true });
    const s = sala(mesa);
    expect(s.desempate.size).toBe(0);
    expect(s.duelo).toBeNull();
  });
});

describe("US2: vários empates e mais de dois duelistas", () => {
  /** Deixa explodir a bomba de quem estiver com ela (pavio de 75 s com `ultimo`) e passa a cena. */
  const explodirAgora = (mesa: Mesa) => {
    mesa.relogio.avancar(PAVIO_MAX_MS);
    mesa.relogio.avancar(EXPLOSAO_DUELO_MS);
  };

  it("dois grupos: o do 3º lugar duela primeiro, depois o do 1º (cenário 1)", () => {
    const mesa = mesaDoDuelo([9, 9, 5, 5, 1]);
    expect(foto(mesa)).toMatchObject({ etapa: "abertura", lugar: 3, duelistas: [3, 4], ultimoDuelo: false });
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    explodirAgora(mesa);
    expect(foto(mesa)).toMatchObject({ etapa: "vencedor", vencedor: 4, lugar: 3, ultimoDuelo: false });
    expect(avancarDuelo(mesa)).toEqual({ ok: true });
    expect(foto(mesa, 4)).toMatchObject({ etapa: "abertura", lugar: 1, duelistas: [1, 2], ultimoDuelo: true, eliminados: [] });
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    explodirAgora(mesa);
    expect(avancarDuelo(mesa)).toEqual({ ok: true });
    const fim = mesa.jogadores[0]!.ultimaFoto() as FotoFim;
    expect(fim.podio).toEqual([
      { id: 2, posicao: 1, pontos: 9 },
      { id: 1, posicao: 2, pontos: 9 },
      { id: 4, posicao: 3, pontos: 5 },
    ]);
  });

  it("empate do 4º lugar para baixo não tem duelo (cenário 2)", () => {
    const mesa = mesaDoDuelo([9, 8, 7, 5, 5]);
    expect(sala(mesa).fase).toBe("fim");
  });

  it("grupo que começa no 3º e passa do pódio duela pelo 3º (cenário 3)", () => {
    const mesa = mesaDoDuelo([9, 8, 5, 5, 5]);
    expect(foto(mesa)).toMatchObject({ lugar: 3, duelistas: [3, 4, 5], ultimoDuelo: true });
  });

  it("três duelistas: duas explosões, a primeira fica com o 3º e a segunda com o 2º (cenário 4)", () => {
    const mesa = mesaDoDuelo([9, 9, 9, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    mesa.relogio.avancar(PAVIO_MAX_MS);
    expect(foto(mesa)).toMatchObject({ etapa: "explosao", explodiu: 1, vivos: [2, 3] });
    mesa.relogio.avancar(EXPLOSAO_DUELO_MS);
    // Bomba nova, com pavio novo, começando pelo próximo depois de quem explodiu.
    expect(foto(mesa)).toMatchObject({ etapa: "pergunta", comBomba: 2, chutes: [] });
    mesa.relogio.avancar(PAVIO_MAX_MS - 1);
    expect(foto(mesa).etapa).toBe("pergunta");
    mesa.relogio.avancar(1);
    expect(foto(mesa)).toMatchObject({ etapa: "explosao", explodiu: 2 });
    mesa.relogio.avancar(EXPLOSAO_DUELO_MS);
    expect(foto(mesa, 3)).toMatchObject({ etapa: "vencedor", vencedor: 3, vivos: [3] });
    expect(foto(mesa, 3).eliminados).toEqual([
      { id: 1, posicao: 3, motivo: "explodiu" },
      { id: 2, posicao: 2, motivo: "explodiu" },
    ]);
    avancarDuelo(mesa);
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoFim).podio.map((p) => [p.id, p.posicao])).toEqual([[3, 1], [2, 2], [1, 3]]);
  });

  it("no acerto, a bomba segue a ordem pulando quem já explodiu (cenário 5)", () => {
    const mesa = mesaDoDuelo([9, 9, 9, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    explodirAgora(mesa); // o 1 sai
    expect(chutar(mesa, 1, CERTA)).toEqual({ ok: false, erro: ERROS.soComBomba });
    expect(chutar(mesa, 2, CERTA)).toEqual({ ok: true });
    mesa.relogio.avancar(RESPOSTA_DUELO_MS);
    expect(foto(mesa).comBomba).toBe(3);
    expect(chutar(mesa, 3, CERTA)).toEqual({ ok: true });
    mesa.relogio.avancar(RESPOSTA_DUELO_MS);
    expect(foto(mesa).comBomba).toBe(2);
  });

  it("as perguntas não se repetem entre os duelos nem com as da partida (cenário 6)", () => {
    const mesa = mesaDoDuelo([9, 9, 5, 5, 1]);
    const textos: string[] = [];
    const anotar = () => textos.push(foto(mesa).pergunta!.texto);
    for (let duelo = 0; duelo < 2; duelo++) {
      mesa.relogio.avancar(ABERTURA_DUELO_MS);
      for (let i = 0; i < 4; i++) {
        anotar();
        chutar(mesa, foto(mesa).comBomba!, CERTA);
        mesa.relogio.avancar(RESPOSTA_DUELO_MS);
      }
      anotar();
      explodirAgora(mesa);
      avancarDuelo(mesa);
    }
    expect(textos).toHaveLength(10);
    expect(new Set(textos).size).toBe(10);
    const daPartida = sala(mesa).perguntasDaPartida.map((p) => p.texto);
    expect(textos.some((t) => daPartida.includes(t))).toBe(false);
  });
});

describe("US3: assistir ao duelo", () => {
  /** A foto sem o bloco `voce`, que é o único que muda de um aparelho para outro. */
  const semVoce = (f: FotoDuelo) => {
    const { voce: _voce, ...resto } = f as FotoDuelo & { voce: unknown };
    return resto;
  };

  it("quem não duela, quem explodiu e um espectador atrasado veem o mesmo duelo e não chutam", () => {
    const mesa = mesaDoDuelo([9, 9, 9, 1]);
    const atrasado = novoCanalAtendido(mesa.salas);
    expect(mesa.salas.entrarSala(atrasado, { codigo: mesa.codigo, apelido: "Tarde", boneco: "menino" }).ok).toBe(true);
    expect(sala(mesa).espectadores.map((e) => e.atrasado)).toEqual([true]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    mesa.relogio.avancar(PAVIO_MAX_MS + EXPLOSAO_DUELO_MS); // o 1 explode
    chutar(mesa, 2, "5");
    const daMesa = semVoce(foto(mesa, 1));
    expect(daMesa).toMatchObject({ comBomba: 2, chutes: [{ valor: 5, dica: "mais" }] });
    for (const f of [foto(mesa, 0), foto(mesa, 2), foto(mesa, 3), atrasado.ultimaFoto() as FotoDuelo]) {
      expect(semVoce(f)).toEqual(daMesa);
    }
    expect(chutar(mesa, 1, "6")).toEqual({ ok: false, erro: ERROS.soComBomba }); // explodiu
    expect(chutar(mesa, 4, "6")).toEqual({ ok: false, erro: ERROS.soComBomba }); // não duela
    expect(mesa.salas.chutarDuelo(atrasado, { texto: "6" })).toEqual({ ok: false, erro: ERROS.soJogador });
  });

  it("o anfitrião que só assiste vê o duelo e não chuta, mas leva ao pódio", () => {
    const mesa = montarMesa(4, { anfitriaoJoga: false }, bancoFalso(40), zero);
    terminarComPontos(mesa, [9, 9, 3, 1]);
    const daTv = mesa.anfitriao.ultimaFoto() as FotoDuelo;
    expect(daTv).toMatchObject({ fase: "duelo", etapa: "abertura", lugar: 1 });
    expect(semVoce(daTv)).toEqual(semVoce(foto(mesa, 3)));
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    expect(mesa.salas.chutarDuelo(mesa.anfitriao, { texto: "6" })).toEqual({ ok: false, erro: ERROS.soJogador });
    mesa.relogio.avancar(PAVIO_MIN_MS + EXPLOSAO_DUELO_MS);
    expect(avancarDuelo(mesa)).toEqual({ ok: true });
    expect(sala(mesa).fase).toBe("fim");
  });
});

describe("US4: saídas e quedas no duelo", () => {
  const cair = (mesa: Mesa, id: number) => mesa.salas.desligar(mesa.jogadores[id - 1]!);
  const jogador = (mesa: Mesa, id: number) => sala(mesa).jogadores.find((j) => j.id === id)!;

  it("o dono cai: a bomba para na hora e o tempo parado não conta; volta e ela continua (cenário 1)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1]); // 1 com a bomba, pavio de 75 s
    mesa.relogio.avancar(ABERTURA_DUELO_MS + 30_000);
    cair(mesa, 1);
    expect(foto(mesa, 1)).toMatchObject({ etapa: "pergunta", comBomba: 1, bombaParada: true });
    mesa.relogio.avancar(10_000);
    religar(mesa, 0);
    expect(foto(mesa, 1).bombaParada).toBe(false);
    mesa.relogio.avancar(45_000 - 1);
    expect(foto(mesa).etapa).toBe("pergunta");
    mesa.relogio.avancar(1);
    expect(foto(mesa, 1)).toMatchObject({ etapa: "explosao", explodiu: 1 });
  });

  it("a bomba passa para um duelista sem sinal e fica parada até ele voltar (cenário 2)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    cair(mesa, 2);
    chutar(mesa, 1, CERTA);
    mesa.relogio.avancar(RESPOSTA_DUELO_MS);
    expect(foto(mesa)).toMatchObject({ etapa: "pergunta", comBomba: 2, bombaParada: true });
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS - 1);
    religar(mesa, 1);
    mesa.relogio.avancar(PAVIO_MAX_MS - 1);
    expect(foto(mesa).etapa).toBe("pergunta");
    mesa.relogio.avancar(1);
    expect(foto(mesa)).toMatchObject({ etapa: "explosao", explodiu: 2 });
  });

  it("15 s fora pausa a sala; esperar e voltar continua com o tempo que faltava (cenários 3 e 4)", () => {
    const mesa = mesaDoDuelo([1, 9, 9, 3]); // duelam 2 e 3; o 2 com a bomba (o anfitrião não duela)
    mesa.relogio.avancar(ABERTURA_DUELO_MS + 5_000);
    cair(mesa, 2);
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(jogador(mesa, 2).situacao).toBe("pendente");
    expect(sala(mesa).pausa).not.toBeNull();
    expect(decidir(mesa, true)).toEqual({ ok: true });
    mesa.relogio.avancar(120_000); // muito além do pavio: parada, não explode
    expect(foto(mesa).etapa).toBe("pergunta");
    religar(mesa, 1);
    expect(sala(mesa).pausa).toBeNull();
    mesa.relogio.avancar(70_000 - 1);
    expect(foto(mesa).etapa).toBe("pergunta");
    mesa.relogio.avancar(1);
    expect(foto(mesa)).toMatchObject({ etapa: "explosao", explodiu: 2 });
  });

  it("continuar sem o dono: ele fica com a pior posição e a bomba passa com pergunta nova e o mesmo pavio (cenário 5)", () => {
    const mesa = mesaDoDuelo([1, 9, 9, 9]); // ordem 2, 3, 4
    mesa.relogio.avancar(ABERTURA_DUELO_MS + 20_000);
    const antes = foto(mesa).pergunta!.texto;
    cair(mesa, 2);
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(decidir(mesa, false)).toEqual({ ok: true });
    const f = foto(mesa);
    expect(f).toMatchObject({ etapa: "pergunta", comBomba: 3, vivos: [3, 4], chutes: [] });
    expect(f.eliminados).toEqual([{ id: 2, posicao: 3, motivo: "saiu" }]);
    expect(f.pergunta!.texto).not.toBe(antes);
    mesa.relogio.avancar(55_000 - 1);
    expect(foto(mesa).etapa).toBe("pergunta");
    mesa.relogio.avancar(1);
    expect(foto(mesa)).toMatchObject({ etapa: "explosao", explodiu: 3 });
  });

  it("o duelista que sai e não é esperado perde; sobrando um, ele vence (cenário 6)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    expect(sair(mesa, 1)).toEqual({ ok: true }); // o 2 sai: pausa na hora
    expect(sala(mesa).pausa).not.toBeNull();
    decidir(mesa, false);
    const f = foto(mesa, 2);
    expect(f).toMatchObject({ etapa: "vencedor", vencedor: 1 });
    expect(f.eliminados).toEqual([{ id: 2, posicao: 2, motivo: "saiu" }]);
    expect(sala(mesa).pausa).toBeNull();
    avancarDuelo(mesa);
    expect(mesa.relogio.pendentes()).toBe(0);
  });

  it("quem não duela cai ou sai sem pausar; a regra dos 4 não vale no duelo (cenário 7)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    expect(sair(mesa, 2)).toEqual({ ok: true });
    cair(mesa, 4);
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(sala(mesa).pausa).toBeNull();
    expect([jogador(mesa, 3).situacao, jogador(mesa, 4).situacao]).toEqual(["fora", "fora"]);
    expect(sala(mesa).fase).toBe("duelo"); // só 2 na mesa, mas o duelo segue
    mesa.relogio.avancar(PAVIO_MAX_MS - TOLERANCIA_QUEDA_MS);
    expect(foto(mesa)).toMatchObject({ etapa: "explosao", explodiu: 1 });
  });

  it("o anfitrião remove um duelista: ele sai do duelo, sem pausa; se tinha a bomba, ela passa", () => {
    const mesa = mesaDoDuelo([9, 9, 9, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    chutar(mesa, 1, CERTA);
    mesa.relogio.avancar(RESPOSTA_DUELO_MS); // bomba com o 2
    expect(remover(mesa, 2)).toEqual({ ok: true });
    expect(foto(mesa)).toMatchObject({ etapa: "pergunta", comBomba: 3, vivos: [1, 3] });
    expect(foto(mesa).eliminados).toEqual([{ id: 2, posicao: 3, motivo: "saiu" }]);
    expect(sala(mesa).pausa).toBeNull();
  });

  it("a bomba nunca explode com o dono sem sinal (SC-002a)", () => {
    const mesa = mesaDoDuelo([9, 9, 3, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS + PAVIO_MAX_MS - 1);
    cair(mesa, 1);
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    decidir(mesa, true);
    mesa.relogio.avancar(10 * 60_000);
    expect(foto(mesa, 1).etapa).toBe("pergunta");
    expect(mesa.jogadores.some((c) => c.recebidos.some((r) => (r.dados as { etapa?: string })?.etapa === "explosao"))).toBe(false);
  });
});

describe("estabilidade do duelo (T033)", () => {
  it("apagar a sala no meio do duelo, com a bomba acesa e uma queda, não deixa alarme pendurado", () => {
    const mesa = mesaDoDuelo([9, 9, 9, 1]);
    mesa.relogio.avancar(ABERTURA_DUELO_MS + 10_000); // bomba acesa
    mesa.salas.desligar(mesa.jogadores[3]!); // queda de quem não duela, ainda na tolerância
    chutar(mesa, 1, CERTA); // alarme da resposta
    mesa.salas.encerrar(sala(mesa));
    expect(mesa.relogio.pendentes()).toBe(0);
  });

  it("apagar a sala na abertura e na explosão também não deixa alarme", () => {
    for (const espera of [0, ABERTURA_DUELO_MS + PAVIO_MAX_MS]) {
      const mesa = mesaDoDuelo([9, 9, 9, 1]);
      mesa.relogio.avancar(espera);
      mesa.salas.encerrar(sala(mesa));
      expect(mesa.relogio.pendentes()).toBe(0);
    }
  });
});
