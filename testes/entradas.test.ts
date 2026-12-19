// Entradas e saídas (specs/002-entradas-e-saidas): quedas, voltas, pausa, saídas e anfitrião.
// Usa o relógio falso e as conexões falsas de testes/apoio.ts.
import { describe, expect, it } from "vitest";
import type { FotoChute, FotoVotacao, Situacao } from "../compartilhado/mensagens.ts";
import { DURACAO_CHUTE_MS, ERROS, PAUSA_FIM_CHUTE_MS, TOLERANCIA_QUEDA_MS } from "../compartilhado/mensagens.ts";
import { avancar, decidir, type Mesa, montarMesa, novoCanalAtendido, religar } from "./apoio.ts";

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

  it("a queda curta não trava nem pausa: o cronômetro segue (FR-001)", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.relogio.avancar(DURACAO_CHUTE_MS - 10_000);
    mesa.jogadores[3]!.derrubar(); // 10 s sem sinal: menos que a tolerância
    mesa.relogio.avancar(10_000);
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoChute).encerramento).toBe("tempo");
  });

  it("a foto diz quem comanda (anfitriaoId), e nada se o anfitrião só assiste", () => {
    expect(montarMesa(4).jogadores[1]!.ultimaFoto().anfitriaoId).toBe(1);
    expect(montarMesa(4, { anfitriaoJoga: false }).jogadores[1]!.ultimaFoto().anfitriaoId).toBeNull();
  });
});

/* ---------- US1: cair e voltar sem perder o lugar ---------- */

const sala = (mesa: Mesa) => mesa.salas.buscar(mesa.codigo)!;
const PAUSADO = { ok: false, erro: ERROS.pausado };

/** Começa a partida e todos chutam, menos os índices em `menos`. */
function chutarTodos(mesa: Mesa, menos: number[] = []) {
  mesa.jogadores.forEach((canal, i) => {
    if (!menos.includes(i)) mesa.salas.chutar(canal, { texto: String(100 + i) });
  });
}

/** Leva a partida até a votação, com todos chutando. */
function ateVotacao(mesa: Mesa) {
  mesa.salas.comecar(mesa.anfitriao, {});
  chutarTodos(mesa);
  mesa.relogio.avancar(PAUSA_FIM_CHUTE_MS);
  expect(sala(mesa).fase).toBe("votacao");
}

describe("US1: queda de sinal (T012)", () => {
  it("volta antes de 15 s: sem pausa, mesmo lugar, mesmos pontos", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    sala(mesa).jogadores[2]!.pontos = 7;
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS - 1000);
    expect(religar(mesa, 2)).toEqual({ ok: true });
    mesa.relogio.avancar(5000);
    expect(sala(mesa).pausa).toBeNull();
    expect(situacao(mesa, 3)).toBe("conectado");
    expect(sala(mesa).jogadores[2]!.pontos).toBe(7);
  });

  it("todos os conectados chutaram: o chute encerra na hora, sem esperar o caído (FR-004)", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[3]!.derrubar();
    chutarTodos(mesa, [3]);
    expect(sala(mesa).encerramentoChute).toBe("todos");
  });

  it("quem cai por último, depois de todos os outros chutarem, também encerra o chute", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    chutarTodos(mesa, [3]);
    expect(sala(mesa).encerramentoChute).toBeNull();
    mesa.jogadores[3]!.derrubar();
    expect(sala(mesa).encerramentoChute).toBe("todos");
  });

  it("na votação, todos os conectados votaram: segue para a revelação (FR-004)", () => {
    const mesa = montarMesa(4);
    ateVotacao(mesa);
    mesa.jogadores[3]!.derrubar();
    for (const [i, alvo] of [[0, 2], [1, 1], [2, 1]] as const) mesa.salas.votar(mesa.jogadores[i]!, { id: alvo });
    expect(sala(mesa).fase).toBe("revelacao");
  });

  it("quemFalta mostra só os conectados que não votaram", () => {
    const mesa = montarMesa(4);
    ateVotacao(mesa);
    mesa.jogadores[3]!.derrubar();
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoVotacao).quemFalta).toEqual([1, 2, 3]);
  });

  it("quem volta com o chute aberto ainda chuta; com a votação aberta ainda vota (FR-005)", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[3]!.derrubar();
    religar(mesa, 3);
    expect(mesa.salas.chutar(mesa.jogadores[3]!, { texto: "5" })).toEqual({ ok: true });

    const outra = montarMesa(4);
    ateVotacao(outra);
    outra.jogadores[3]!.derrubar();
    religar(outra, 3);
    expect(outra.salas.votar(outra.jogadores[3]!, { id: 1 })).toEqual({ ok: true });
  });
});

describe("US1: pausa depois de 15 s (T013)", () => {
  it("caído há 15 s vira pendente, a sala pausa e todos veem quem é esperado", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(situacao(mesa, 3)).toBe("pendente");
    expect(mesa.jogadores[1]!.ultimaFoto().pausa).toEqual({ quem: [3], esperando: false });
  });

  it("durante a pausa, as ações de jogo respondem 'pausado'", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(mesa.salas.chutar(mesa.jogadores[1]!, { texto: "1" })).toEqual(PAUSADO);

    const outra = montarMesa(6); // sobram 4 na mesa depois de duas quedas
    ateVotacao(outra);
    outra.jogadores[2]!.derrubar();
    outra.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(outra.salas.votar(outra.jogadores[1]!, { id: 1 })).toEqual(PAUSADO);
    expect(outra.salas.encerrarVotacao(outra.anfitriao, {})).toEqual(PAUSADO);
    outra.salas.decidirEspera(outra.anfitriao, { esperar: false });
    outra.salas.encerrarVotacao(outra.anfitriao, {});
    outra.jogadores[1]!.derrubar();
    outra.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(outra.salas.revelarTrouxa(outra.anfitriao, {})).toEqual(PAUSADO);
    expect(avancar(outra)).toEqual(PAUSADO);
  });

  it("o cronômetro do chute para na pausa e retoma com o tempo que faltava", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.relogio.avancar(5000);
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS); // pausa aos 20 s: faltam 10 s
    const pausada = mesa.jogadores[0]!.ultimaFoto() as FotoChute;
    expect(pausada.restanteMs).toBe(10_000);
    mesa.relogio.avancar(60_000); // pausado: o tempo não corre
    expect(sala(mesa).encerramentoChute).toBeNull();
    expect((mesa.jogadores[1]!.ultimaFoto() as FotoChute).restanteMs).toBe(10_000);
    expect(decidir(mesa, false)).toEqual({ ok: true });
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoChute).restanteMs).toBe(10_000);
    mesa.relogio.avancar(9_999);
    expect(sala(mesa).encerramentoChute).toBeNull();
    mesa.relogio.avancar(1);
    expect(sala(mesa).encerramentoChute).toBe("tempo");
  });

  it("os 2,5 s do 'Hora de votar' também param e continuam", () => {
    const outra = montarMesa(5);
    outra.salas.comecar(outra.anfitriao, {});
    outra.jogadores[3]!.derrubar();
    outra.relogio.avancar(TOLERANCIA_QUEDA_MS - 1000);
    chutarTodos(outra, [3]); // todos os conectados chutaram: começa o "Hora de votar" (2,5 s)
    outra.relogio.avancar(1000); // vence a queda do J4: pausa com 1,5 s faltando
    expect(sala(outra).pausa).not.toBeNull();
    outra.relogio.avancar(10_000);
    expect(sala(outra).fase).toBe("chute");
    decidir(outra, false);
    outra.relogio.avancar(1_499);
    expect(sala(outra).fase).toBe("chute");
    outra.relogio.avancar(1);
    expect(sala(outra).fase).toBe("votacao");
  });

  it("esperar mantém a pausa; quando ele volta, a pausa acaba sozinha", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(decidir(mesa, true)).toEqual({ ok: true });
    expect(mesa.jogadores[1]!.ultimaFoto().pausa).toEqual({ quem: [3], esperando: true });
    mesa.relogio.avancar(120_000);
    expect(sala(mesa).pausa).not.toBeNull();
    religar(mesa, 2);
    expect(sala(mesa).pausa).toBeNull();
    expect(situacao(mesa, 3)).toBe("conectado");
    expect(mesa.jogadores[1]!.ultimaFoto().pausa).toBeNull();
  });

  it("uma queda durante a espera de outro jogador entra na mesma pausa", () => {
    const mesa = montarMesa(6);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.relogio.avancar(5000);
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    // O cronômetro guardado continua o mesmo: faltavam 10 s quando a pausa começou.
    mesa.jogadores[3]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    decidir(mesa, false);
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoChute).restanteMs).toBe(10_000);
  });

  it("continuar (ou desistir de esperar) dispensa: fica fora, com motivo 'dispensado'", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    decidir(mesa, true);
    expect(decidir(mesa, false)).toEqual({ ok: true }); // desistiu de esperar
    const j3 = sala(mesa).jogadores[2]!;
    expect([j3.situacao, j3.motivoFora]).toEqual(["fora", "dispensado"]);
    expect(sala(mesa).pausa).toBeNull();
    expect(mesa.jogadores[1]!.ultimaFoto().jogadores[2]!.situacao).toBe("fora");
  });

  it("duas quedas juntas viram uma pausa só, com os dois nomes", () => {
    const mesa = montarMesa(6);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[2]!.derrubar();
    mesa.jogadores[3]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(mesa.jogadores[0]!.ultimaFoto().pausa).toEqual({ quem: [3, 4], esperando: false });
    religar(mesa, 2);
    expect(mesa.jogadores[0]!.ultimaFoto().pausa).toEqual({ quem: [4], esperando: false });
    decidir(mesa, false);
    expect(sala(mesa).pausa).toBeNull();
  });

  it("uma nova queda durante a espera volta a perguntar ao anfitrião", () => {
    const mesa = montarMesa(6);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    decidir(mesa, true);
    mesa.jogadores[3]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(mesa.jogadores[0]!.ultimaFoto().pausa).toEqual({ quem: [3, 4], esperando: false });
  });

  it("o dispensado volta sozinho pelo retomar, com os pontos", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    sala(mesa).jogadores[2]!.pontos = 4;
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    decidir(mesa, false);
    expect(religar(mesa, 2)).toEqual({ ok: true });
    const j3 = sala(mesa).jogadores[2]!;
    expect([j3.situacao, j3.motivoFora, j3.pontos]).toEqual(["conectado", null, 4]);
  });

  it("só o anfitrião decide, e só com a sala pausada", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    expect(decidir(mesa, true)).toEqual({ ok: false, erro: ERROS.foraDeFase });
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(mesa.salas.decidirEspera(mesa.jogadores[1]!, { esperar: false })).toEqual({ ok: false, erro: ERROS.soAnfitriao });
    expect(mesa.salas.decidirEspera(mesa.anfitriao, { esperar: "sim" })).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
  });

  it("apagar a sala cancela o alarme da queda: nada fica pendurado", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[2]!.derrubar();
    mesa.salas.encerrar(sala(mesa));
    expect(mesa.relogio.pendentes()).toBe(0);
  });
});
