// Entradas e saídas (specs/002-entradas-e-saidas): quedas, voltas, pausa, saídas e anfitrião.
// Usa o relógio falso e as conexões falsas de testes/apoio.ts.
import { describe, expect, it } from "vitest";
import type { FotoChute, FotoDistancias, FotoFim, FotoLobby, FotoVotacao, Situacao } from "../compartilhado/mensagens.ts";
import { DURACAO_CHUTE_MS, ERROS, PAUSA_FIM_CHUTE_MS, TOLERANCIA_QUEDA_MS } from "../compartilhado/mensagens.ts";
import {
  avancar,
  bancoFalso,
  type CanalFalso,
  decidir,
  type Mesa,
  montarMesa,
  novoCanalAtendido,
  religar,
  remover,
  sair,
  voltar,
  seguirDoTrouxa,
} from "./apoio.ts";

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
    const mesa = montarMesa(5); // sobram 4 na mesa depois de continuar sem o J3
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

/* ---------- US2: sair, remover e o anfitrião ---------- */

const PRIMEIRO = () => 0; // o sorteio do novo anfitrião pega o primeiro conectado

/** Conexão nova (sem sessão) que entra na sala com este apelido. */
function entrarNova(mesa: Mesa, apelido: string): { canal: CanalFalso; resposta: ReturnType<Mesa["salas"]["entrarSala"]> } {
  const canal = novoCanalAtendido(mesa.salas);
  return { canal, resposta: mesa.salas.entrarSala(canal, { codigo: mesa.codigo, apelido, boneco: "menina" }) };
}

describe("US2: sair e remover (T021)", () => {
  it("sair durante a partida pausa na hora, com motivo 'saiu'", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    expect(sair(mesa, 2)).toEqual({ ok: true });
    const j3 = sala(mesa).jogadores[2]!;
    expect([j3.situacao, j3.motivoFora]).toEqual(["pendente", "saiu"]);
    expect(mesa.jogadores[0]!.ultimaFoto().pausa).toEqual({ quem: [3], esperando: false });
  });

  it("depois de sair, a conexão não recebe mais nada e não age mais", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    const saiu = mesa.jogadores[2]!;
    sair(mesa, 2);
    const antes = saiu.recebidos.length;
    decidir(mesa, false);
    expect(saiu.recebidos.length).toBe(antes);
    expect(mesa.salas.chutar(saiu, { texto: "1" })).toEqual({ ok: false, erro: ERROS.semSala });
  });

  it("as outras abas do mesmo navegador recebem 'removido' com motivo 'saiu'", () => {
    const mesa = montarMesa(4);
    const outraAba = novoCanalAtendido(mesa.salas);
    mesa.salas.retomar(outraAba, mesa.sessoes[2]!);
    sair(mesa, 2);
    expect(outraAba.ultimo("removido")).toEqual({ motivo: "saiu" });
    expect(mesa.jogadores[2]!.ultimo("removido")).toBeUndefined(); // quem tocou já sabe
  });

  it("sair no lobby sem partida tira da lista", () => {
    const mesa = montarMesa(4);
    sair(mesa, 2);
    expect(sala(mesa).jogadores.map((j) => j.id)).toEqual([1, 2, 4]);
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoLobby).podeComecar).toBe(false);
  });

  it("remover: fora com motivo 'removido', avisa o removido e não pausa", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    expect(remover(mesa, 3)).toEqual({ ok: true });
    const j3 = sala(mesa).jogadores[2]!;
    expect([j3.situacao, j3.motivoFora]).toEqual(["fora", "removido"]);
    expect(mesa.jogadores[2]!.ultimo("removido")).toEqual({ motivo: "removido" });
    expect(sala(mesa).pausa).toBeNull();
    expect(mesa.jogadores[0]!.ultimaFoto().jogadores[2]!.situacao).toBe("fora");
  });

  it("remover quem estava sendo esperado tira da pausa; se era o último, a pausa acaba", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    remover(mesa, 3);
    expect(sala(mesa).pausa).toBeNull();
    expect(sala(mesa).fase).toBe("chute");
  });

  it("remover no lobby sem partida tira da lista", () => {
    const mesa = montarMesa(4);
    remover(mesa, 4);
    expect(sala(mesa).jogadores.map((j) => j.id)).toEqual([1, 2, 3]);
    expect(mesa.jogadores[3]!.ultimo("removido")).toEqual({ motivo: "removido" });
  });

  it("só o anfitrião remove, e nunca a si mesmo", () => {
    const mesa = montarMesa(4);
    expect(remover(mesa, 1)).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
    expect(remover(mesa, 99)).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
    expect(mesa.salas.remover(mesa.jogadores[1]!, { id: 3 })).toEqual({ ok: false, erro: ERROS.soAnfitriao });
  });

  it("quem saiu não volta sozinho (retomar), mas volta pelo 'Voltar para a sala', com os pontos", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    sala(mesa).jogadores[2]!.pontos = 6;
    sair(mesa, 2);
    decidir(mesa, false);
    expect(mesa.salas.retomar(novoCanalAtendido(mesa.salas), mesa.sessoes[2]!)).toEqual({ ok: false, erro: ERROS.voceSaiu });
    expect(voltar(mesa, 2)).toEqual({ ok: true });
    const j3 = sala(mesa).jogadores[2]!;
    expect([j3.situacao, j3.motivoFora, j3.pontos]).toEqual(["conectado", null, 6]);
    expect(mesa.jogadores[2]!.ultimaFoto().voce.id).toBe(3);
  });

  it("quem saiu e ainda está sendo esperado volta e a pausa acaba", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    sair(mesa, 2);
    decidir(mesa, true);
    voltar(mesa, 2);
    expect(sala(mesa).pausa).toBeNull();
    expect(situacao(mesa, 3)).toBe("conectado");
  });

  it("o removido também volta pelo link; o anfitrião pode remover de novo", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    remover(mesa, 3);
    expect(voltar(mesa, 2)).toEqual({ ok: true });
    expect(situacao(mesa, 3)).toBe("conectado");
    expect(remover(mesa, 3)).toEqual({ ok: true });
    expect(situacao(mesa, 3)).toBe("fora");
  });

  it("no lobby sem partida, 'voltar' responde semSala: é entrar de novo", () => {
    const mesa = montarMesa(4);
    sair(mesa, 2);
    expect(voltar(mesa, 2)).toEqual({ ok: false, erro: ERROS.semSala });
  });

  it("o apelido de quem saiu continua reservado durante a partida (FR-015)", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    sair(mesa, 2);
    decidir(mesa, false);
    expect(entrarNova(mesa, "j3").resposta).toEqual({ ok: false, erro: ERROS.apelidoRepetido });
  });

  // Parte 8: no lobby sem partida, a queda não tem prazo (specs/008, contracts/regras.md).
  it("no lobby, caído não sai da lista com o tempo e não conta para começar (parte 8)", () => {
    const mesa = montarMesa(4);
    mesa.jogadores[3]!.derrubar();
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoLobby).podeComecar).toBe(false); // só 3 conectados
    mesa.relogio.avancar(10 * 60_000);
    expect(sala(mesa).jogadores.map((j) => j.id)).toEqual([1, 2, 3, 4]);
    expect(situacao(mesa, 4)).toBe("caiu");
    expect(situacaoVista(mesa, 0, 4)).toBe("caiu");
    expect(mesa.salas.comecar(mesa.anfitriao, {})).toEqual({ ok: false, erro: ERROS.poucosJogadores });
    expect(religar(mesa, 3)).toEqual({ ok: true }); // volta sozinho, no mesmo lugar
    expect(situacao(mesa, 4)).toBe("conectado");
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoLobby).podeComecar).toBe(true);
  });

  it("no lobby, 5 na lista com 1 caído: começa com os 4 conectados (parte 8)", () => {
    const mesa = montarMesa(5);
    mesa.jogadores[4]!.derrubar();
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoLobby).podeComecar).toBe(true);
    expect(mesa.salas.comecar(mesa.anfitriao, {})).toEqual({ ok: true });
  });

  it("começar com alguém caído: 15 s depois ele fica pendente e a sala pausa (parte 8)", () => {
    const mesa = montarMesa(5);
    mesa.jogadores[4]!.derrubar();
    mesa.relogio.avancar(60_000);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS - 1);
    expect(sala(mesa).pausa).toBeNull();
    mesa.relogio.avancar(1);
    expect(situacao(mesa, 5)).toBe("pendente");
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoChute).pausa).toEqual({ quem: [5], esperando: false });
    expect(religar(mesa, 4)).toEqual({ ok: true });
    expect(sala(mesa).pausa).toBeNull();
  });

  it("começar com alguém caído que volta a tempo: nada pausa (parte 8)", () => {
    const mesa = montarMesa(5);
    mesa.jogadores[4]!.derrubar();
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.relogio.avancar(5_000);
    religar(mesa, 4);
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(situacao(mesa, 5)).toBe("conectado");
    expect(sala(mesa).pausa).toBeNull();
  });

  it("o espectador também sai", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    const { canal } = entrarNova(mesa, "Zé");
    expect(mesa.salas.sair(canal, {})).toEqual({ ok: true });
    expect(sala(mesa).espectadores).toEqual([]);
  });
});

describe("US2: o anfitrião sempre presente (T022)", () => {
  it("anfitrião que sai passa o comando a um jogador conectado sorteado", () => {
    const mesa = montarMesa(5, {}, bancoFalso(), () => 1); // sorteia o 2º conectado: J3
    mesa.salas.comecar(mesa.anfitriao, {});
    sair(mesa, 0);
    const foto = mesa.jogadores[2]!.ultimaFoto();
    expect(foto.anfitriaoId).toBe(3);
    expect(foto.voce.anfitriao).toBe(true);
    expect(mesa.jogadores[1]!.ultimaFoto().anfitriaoId).toBe(3);
    // A pergunta de esperar pela saída do antigo anfitrião é do novo.
    expect(foto.pausa).toEqual({ quem: [1], esperando: false });
    expect(mesa.salas.decidirEspera(mesa.jogadores[2]!, { esperar: false })).toEqual({ ok: true });
  });

  it("anfitrião caído há 15 s também passa o comando, e a pergunta aberta vai junto", () => {
    const mesa = montarMesa(5, {}, bancoFalso(), PRIMEIRO);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.anfitriao.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS - 1);
    expect(mesa.jogadores[1]!.ultimaFoto().anfitriaoId).toBe(1); // ainda na tolerância
    mesa.relogio.avancar(1);
    expect(mesa.jogadores[1]!.ultimaFoto().anfitriaoId).toBe(2);
    expect(mesa.salas.decidirEspera(mesa.jogadores[1]!, { esperar: true })).toEqual({ ok: true });
    // Ao voltar, o antigo anfitrião é um jogador comum.
    religar(mesa, 0);
    expect(mesa.jogadores[0]!.ultimaFoto().voce).toMatchObject({ anfitriao: false, id: 1 });
  });

  it("anfitrião no lobby que sai passa o comando; sozinho, a sala é encerrada", () => {
    const mesa = montarMesa(4, {}, bancoFalso(), PRIMEIRO);
    sair(mesa, 0);
    expect(mesa.jogadores[1]!.ultimaFoto()).toMatchObject({ anfitriaoId: 2, voce: { anfitriao: true } });

    const sozinho = montarMesa(1);
    sair(sozinho, 0);
    expect(sozinho.salas.buscar(sozinho.codigo)).toBeUndefined();
  });

  it("anfitrião jogador caído no lobby continua anfitrião, por qualquer tempo (parte 8)", () => {
    const mesa = montarMesa(5, {}, bancoFalso(), PRIMEIRO);
    mesa.anfitriao.derrubar();
    mesa.relogio.avancar(10 * 60_000);
    expect(mesa.jogadores[1]!.ultimaFoto().anfitriaoId).toBe(1);
    expect(mesa.salas.comecar(mesa.jogadores[1]!, {})).toEqual({ ok: false, erro: ERROS.soAnfitriao });
    religar(mesa, 0);
    expect(mesa.jogadores[0]!.ultimaFoto().voce).toMatchObject({ anfitriao: true, id: 1 });
    expect(mesa.salas.comecar(mesa.anfitriao, {})).toEqual({ ok: true });
  });

  it("anfitrião só assistindo, caído no lobby, continua anfitrião (parte 8)", () => {
    const mesa = montarMesa(4, { anfitriaoJoga: false }, bancoFalso(), PRIMEIRO);
    mesa.anfitriao.derrubar();
    mesa.relogio.avancar(10 * 60_000);
    expect(mesa.jogadores[0]!.ultimaFoto().anfitriaoId).toBeNull();
    const tv = novoCanalAtendido(mesa.salas);
    expect(mesa.salas.retomar(tv, mesa.sessaoAnfitriao)).toEqual({ ok: true });
    expect(tv.ultimaFoto().voce).toMatchObject({ anfitriao: true, espectador: true });
    expect(mesa.salas.comecar(tv, {})).toEqual({ ok: true });
  });

  it("anfitrião espectador que some passa o comando e, ao voltar, assiste sem comando", () => {
    const mesa = montarMesa(4, { anfitriaoJoga: false }, bancoFalso(), PRIMEIRO);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.anfitriao.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(sala(mesa).pausa).toBeNull(); // quem só assiste não pausa o jogo
    expect(mesa.jogadores[0]!.ultimaFoto()).toMatchObject({ anfitriaoId: 1, voce: { anfitriao: true } });
    const tv = novoCanalAtendido(mesa.salas);
    expect(mesa.salas.retomar(tv, mesa.sessaoAnfitriao)).toEqual({ ok: true });
    expect(tv.ultimaFoto().voce).toEqual({ anfitriao: false, espectador: true, id: null, atrasado: false, aguardando: false });
    expect(mesa.salas.avancar(tv, { de: "chute" })).toEqual({ ok: false, erro: ERROS.soAnfitriao });
  });

  it("anfitrião espectador que volta antes de 15 s continua no comando", () => {
    const mesa = montarMesa(4, { anfitriaoJoga: false });
    mesa.anfitriao.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS - 1000);
    const tv = novoCanalAtendido(mesa.salas);
    mesa.salas.retomar(tv, mesa.sessaoAnfitriao);
    mesa.relogio.avancar(5000);
    expect(tv.ultimaFoto().voce.anfitriao).toBe(true);
  });

  it("sem ninguém conectado, o comando passa a quem voltar primeiro", () => {
    const mesa = montarMesa(4, {}, bancoFalso(), PRIMEIRO);
    mesa.salas.comecar(mesa.anfitriao, {});
    for (const canal of mesa.jogadores) canal.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    expect(sala(mesa).anfitriaoToken).toBe(mesa.sessoes[0]!.token); // ninguém para receber
    religar(mesa, 2);
    expect(mesa.jogadores[2]!.ultimaFoto()).toMatchObject({ anfitriaoId: 3, voce: { anfitriao: true } });
  });
});

/* ---------- US3: menos de 4 jogadores ---------- */

/** Joga a rodada aberta até o placar (ou o fim, na última). Cada um vota no seguinte. */
function jogarRodada(mesa: Mesa) {
  const n = mesa.jogadores.length;
  chutarTodos(mesa);
  mesa.relogio.avancar(PAUSA_FIM_CHUTE_MS);
  mesa.jogadores.forEach((canal, i) => mesa.salas.votar(canal, { id: ((i + 1) % n) + 1 }));
  if (sala(mesa).fase === "votacao") mesa.salas.encerrarVotacao(mesa.anfitriao, {});
  mesa.salas.revelarTrouxa(mesa.anfitriao, {});
  seguirDoTrouxa(mesa);
}

const pontosDe = (mesa: Mesa) => sala(mesa).jogadores.map((j) => j.pontos);

describe("US3: a regra dos 4 (T032)", () => {
  it("no chute, a rodada é descartada: lobby da partida parada, sem pontos e sem contar", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    chutarTodos(mesa, [3]);
    sair(mesa, 3);
    expect(sala(mesa).fase).toBe("chute"); // pendente: o anfitrião decide primeiro
    decidir(mesa, false);
    expect(sala(mesa).fase).toBe("lobby");
    const foto = mesa.jogadores[0]!.ultimaFoto() as FotoLobby;
    expect(foto.partidaParada).toEqual({ rodadasJogadas: 0, totalRodadas: 3 });
    expect(foto.pausa).toBeNull();
    expect(pontosDe(mesa)).toEqual([0, 0, 0, 0]);
    expect(mesa.relogio.pendentes()).toBe(0); // o cronômetro parou
  });

  it("na votação também descarta, e a pergunta descartada não volta", () => {
    const mesa = montarMesa(4, {}, bancoFalso(2));
    ateVotacao(mesa);
    const descartada = sala(mesa).rodada!.pergunta.id;
    remover(mesa, 4);
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoLobby).partidaParada).toEqual({ rodadasJogadas: 0, totalRodadas: 3 });
    expect(pontosDe(mesa)).toEqual([0, 0, 0, 0]);
    entrarNova(mesa, "Novo");
    expect(mesa.salas.comecar(mesa.anfitriao, {})).toEqual({ ok: true });
    expect(sala(mesa).numeroRodada).toBe(1);
    expect(sala(mesa).rodada!.pergunta.id).not.toBe(descartada);
  });

  it("da revelação em diante, a rodada vale", () => {
    for (const ate of ["revelacao", "trouxa", "distancias", "placar"] as const) {
      const mesa = montarMesa(4);
      ateVotacao(mesa);
      mesa.jogadores.forEach((canal, i) => mesa.salas.votar(canal, { id: ((i + 1) % 4) + 1 }));
      if (ate !== "revelacao") mesa.salas.revelarTrouxa(mesa.anfitriao, {});
      if (ate === "distancias") avancar(mesa);
      if (ate === "placar") seguirDoTrouxa(mesa);
      expect(sala(mesa).fase).toBe(ate);
      const pontos = pontosDe(mesa);
      remover(mesa, 4);
      expect((mesa.jogadores[0]!.ultimaFoto() as FotoLobby).partidaParada, ate).toEqual({ rodadasJogadas: 1, totalRodadas: 3 });
      expect(pontosDe(mesa), ate).toEqual(pontos);
    }
  });

  it("sair na tela dos chutes pausa; ao continuar sem a pessoa, o anfitrião segue e o chute dela fica (parte 12)", () => {
    const mesa = montarMesa(5);
    ateVotacao(mesa);
    mesa.salas.encerrarVotacao(mesa.anfitriao, {});
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    avancar(mesa);
    sair(mesa, 4);
    expect(mesa.jogadores[0]!.ultimaFoto()).toMatchObject({ fase: "distancias", pausa: { quem: [5] } });
    expect(avancar(mesa)).toEqual({ ok: false, erro: ERROS.pausado });
    decidir(mesa, false);
    const foto = mesa.jogadores[0]!.ultimaFoto() as FotoDistancias;
    expect(foto.pausa).toBeNull();
    expect(foto.linhas.map((l) => l.id).sort()).toEqual([1, 2, 3, 4, 5]);
    expect(avancar(mesa)).toEqual({ ok: true });
    expect(sala(mesa).fase).toBe("placar");
  });

  it("na última rodada vai direto ao pódio (FR-019)", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    jogarRodada(mesa);
    avancar(mesa);
    jogarRodada(mesa);
    avancar(mesa);
    expect(sala(mesa).numeroRodada).toBe(3);
    remover(mesa, 4);
    expect(sala(mesa).fase).toBe("fim");
    const fim = mesa.jogadores[0]!.ultimaFoto() as FotoFim;
    expect([...fim.podio, ...fim.demais].map((c) => c.id).sort()).toEqual([1, 2, 3, 4]); // o pódio inclui quem está fora
  });

  it("caído há menos de 15 s ainda conta na mesa", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[4]!.derrubar();
    remover(mesa, 4); // J1, J2, J3 conectados + J5 caído = 4
    expect(sala(mesa).fase).toBe("chute");
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS); // J5 vira pendente: o anfitrião decide
    expect(sala(mesa).fase).toBe("chute");
    decidir(mesa, false);
    expect(sala(mesa).fase).toBe("lobby");
  });

  it("a pergunta de esperar aberta deixa de valer", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[4]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    decidir(mesa, true);
    remover(mesa, 4);
    expect(sala(mesa).fase).toBe("lobby");
    expect(sala(mesa).pausa).toBeNull();
    expect(mesa.jogadores[0]!.ultimaFoto().pausa).toBeNull();
    const j5 = sala(mesa).jogadores[4]!;
    expect([j5.situacao, j5.motivoFora]).toEqual(["fora", "dispensado"]);
  });

  it("retomar no lobby da partida parada mantém os pontos e completa as rodadas", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    jogarRodada(mesa); // rodada 1 vale
    const pontos = pontosDe(mesa);
    remover(mesa, 4);
    expect(mesa.salas.comecar(mesa.anfitriao, {})).toEqual({ ok: false, erro: ERROS.poucosJogadores });
    const novo = entrarNova(mesa, "Novo");
    expect(novo.canal.ultimaFoto().voce).toMatchObject({ espectador: false, id: 5 });
    expect(sala(mesa).jogadores[4]!.pontos).toBe(0);
    expect(mesa.salas.comecar(mesa.anfitriao, {})).toEqual({ ok: true });
    expect(sala(mesa).numeroRodada).toBe(2);
    expect(pontosDe(mesa)).toEqual([...pontos, 0]);
    mesa.jogadores.splice(3, 1, novo.canal); // a conexão do J4 removido dá lugar à do Novo
    jogarRodada(mesa);
    avancar(mesa);
    jogarRodada(mesa);
    expect(sala(mesa).fase).toBe("fim");
  });

  it("no lobby da partida parada, quem sai fica fora (sem pausa) e some da lista", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    remover(mesa, 5);
    remover(mesa, 4);
    expect(sala(mesa).fase).toBe("lobby");
    sair(mesa, 2);
    expect(situacao(mesa, 3)).toBe("fora");
    const foto = mesa.jogadores[0]!.ultimaFoto() as FotoLobby;
    expect(foto.jogadores.map((j) => j.id)).toEqual([1, 2]);
    expect(foto.pausa).toBeNull();
  });

  it("no lobby da partida parada, caído há 15 s fica fora, com os pontos", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    remover(mesa, 5);
    remover(mesa, 4);
    sala(mesa).jogadores[2]!.pontos = 3;
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    const j3 = sala(mesa).jogadores[2]!;
    expect([j3.situacao, j3.motivoFora, j3.pontos]).toEqual(["fora", "dispensado", 3]);
    expect(religar(mesa, 2)).toEqual({ ok: true }); // volta sozinho
    expect(situacao(mesa, 3)).toBe("conectado");
  });

  it("encerrarPartida vai ao pódio com os pontos até ali (FR-018a)", () => {
    const mesa = montarMesa(4);
    expect(mesa.salas.encerrarPartida(mesa.anfitriao, {})).toEqual({ ok: false, erro: ERROS.foraDeFase });
    mesa.salas.comecar(mesa.anfitriao, {});
    jogarRodada(mesa);
    const pontos = pontosDe(mesa);
    remover(mesa, 4);
    expect(mesa.salas.encerrarPartida(mesa.jogadores[1]!, {})).toEqual({ ok: false, erro: ERROS.soAnfitriao });
    expect(mesa.salas.encerrarPartida(mesa.anfitriao, {})).toEqual({ ok: true });
    expect(sala(mesa).fase).toBe("fim");
    expect(pontosDe(mesa)).toEqual(pontos);
  });
});

/* ---------- US4: chegar atrasado e vagas ---------- */

describe("US4: entrada tardia e vagas (T037)", () => {
  it("com a partida em andamento, entra como espectador atrasado", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    const { canal, resposta } = entrarNova(mesa, "Zé");
    expect(resposta.ok).toBe(true);
    expect(canal.ultimaFoto().voce).toEqual({ anfitriao: false, espectador: true, id: null, atrasado: true, aguardando: false });
    expect(sala(mesa).jogadores).toHaveLength(4);
    expect(mesa.salas.chutar(canal, { texto: "1" })).toEqual({ ok: false, erro: ERROS.soJogador });
  });

  it("o apelido não repete com jogadores (inclusive fora) nem com espectadores", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    remover(mesa, 5);
    entrarNova(mesa, "Zé");
    for (const apelido of ["J2", "J5", "ZÉ"]) {
      expect(entrarNova(mesa, apelido).resposta, apelido).toEqual({ ok: false, erro: ERROS.apelidoRepetido });
    }
  });

  it("o limite de 16 conta quem ocupa vaga: quem está fora não conta, o atrasado conta", () => {
    const mesa = montarMesa(16);
    mesa.salas.comecar(mesa.anfitriao, {});
    expect(entrarNova(mesa, "Zé").resposta).toEqual({ ok: false, erro: ERROS.salaCheia });
    remover(mesa, 16);
    expect(entrarNova(mesa, "Zé").resposta.ok).toBe(true);
    expect(entrarNova(mesa, "Bia").resposta).toEqual({ ok: false, erro: ERROS.salaCheia });
  });

  it("quando a partida para no lobby, os atrasados viram jogadores com zero pontos", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    jogarRodada(mesa);
    const { canal } = entrarNova(mesa, "Zé");
    remover(mesa, 4);
    expect(sala(mesa).espectadores).toEqual([]);
    const ze = sala(mesa).jogadores.at(-1)!;
    expect([ze.apelido, ze.pontos, ze.situacao]).toEqual(["Zé", 0, "conectado"]);
    expect(canal.ultimaFoto().voce).toEqual({ anfitriao: false, espectador: false, id: ze.id, atrasado: false, aguardando: false });
  });

  it("no jogar de novo, atrasados entram e quem está fora sai da lista", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    entrarNova(mesa, "Zé");
    remover(mesa, 5);
    mesa.jogadores.pop();
    jogarRodada(mesa);
    avancar(mesa);
    jogarRodada(mesa);
    avancar(mesa);
    jogarRodada(mesa);
    expect(sala(mesa).fase).toBe("fim");
    expect(mesa.salas.jogarDeNovo(mesa.anfitriao, {})).toEqual({ ok: true });
    expect(sala(mesa).jogadores.map((j) => j.apelido)).toEqual(["J1", "J2", "J3", "J4", "Zé"]);
    expect(sala(mesa).espectadores).toEqual([]);
  });

  it("quem volta com a sala cheia aguarda e entra quando abrir vaga, na ordem de chegada (FR-022a)", () => {
    const mesa = montarMesa(16);
    mesa.salas.comecar(mesa.anfitriao, {});
    sala(mesa).jogadores[15]!.pontos = 9;
    remover(mesa, 16);
    remover(mesa, 15);
    const ze = entrarNova(mesa, "Zé");
    entrarNova(mesa, "Bia"); // 14 jogadores + 2 atrasados: cheia
    expect(voltar(mesa, 15)).toEqual({ ok: true }); // J16 chega primeiro
    expect(voltar(mesa, 14)).toEqual({ ok: true });
    expect([situacao(mesa, 16), situacao(mesa, 15)]).toEqual(["aguardando", "aguardando"]);
    expect(mesa.jogadores[15]!.ultimaFoto().voce).toEqual({ anfitriao: false, espectador: true, id: 16, atrasado: false, aguardando: true });
    expect(mesa.salas.chutar(mesa.jogadores[15]!, { texto: "1" })).toEqual({ ok: false, erro: ERROS.soJogador });
    mesa.salas.sair(ze.canal, {});
    expect([situacao(mesa, 16), situacao(mesa, 15)]).toEqual(["conectado", "aguardando"]);
    expect(sala(mesa).jogadores[15]!.pontos).toBe(9);
    expect(mesa.salas.chutar(mesa.jogadores[15]!, { texto: "1" })).toEqual({ ok: true });
  });
});

/* ---------- US5: voltar por outro aparelho ---------- */

/** Aparelho novo (outro navegador) que pede para voltar no lugar do jogador `id`. */
function pedirVolta(mesa: Mesa, id: number) {
  const canal = novoCanalAtendido(mesa.salas);
  const resposta = mesa.salas.pedirVolta(canal, { codigo: mesa.codigo, id });
  return { canal, resposta, pedido: resposta.ok ? resposta.pedido : -1 };
}

describe("US5: pedido de volta (T042)", () => {
  it("consultarSala lista só apelido, boneco e foto de quem não está conectado", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[3]!.derrubar();
    remover(mesa, 5);
    const info = mesa.salas.consultarSala(novoCanalAtendido(mesa.salas), { codigo: mesa.codigo.toLowerCase() });
    expect(info).toEqual({
      ok: true,
      emAndamento: true,
      cheia: false,
      ausentes: [
        { id: 4, apelido: "J4", boneco: "menino", foto: null },
        { id: 5, apelido: "J5", boneco: "menino", foto: null },
      ],
    });
    expect(mesa.salas.consultarSala(novoCanalAtendido(mesa.salas), { codigo: "ZZZZ" })).toEqual({ ok: false, erro: ERROS.salaInexistente });
  });

  it("pedir volta para quem está conectado responde jogadorPresente", () => {
    const mesa = montarMesa(4);
    expect(pedirVolta(mesa, 2).resposta).toEqual({ ok: false, erro: ERROS.jogadorPresente });
    expect(pedirVolta(mesa, 99).resposta).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
  });

  it("aprovado: token novo só para quem pediu, mesmo lugar e pontos; o token antigo não vale mais", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    sala(mesa).jogadores[3]!.pontos = 5;
    mesa.jogadores[3]!.derrubar();
    const { canal, pedido } = pedirVolta(mesa, 4);
    expect(mesa.anfitriao.ultimaFoto().pedidosVolta).toEqual([{ pedido, id: 4 }]);
    expect(mesa.jogadores[1]!.ultimaFoto().pedidosVolta).toBeUndefined();

    expect(mesa.salas.responderVolta(mesa.anfitriao, { pedido, aprovar: true })).toEqual({ ok: true });
    const sessao = canal.ultimo("voltaAprovada") as { codigo: string; token: string };
    expect(sessao.codigo).toBe(mesa.codigo);
    expect(sessao.token).not.toBe(mesa.sessoes[3]!.token);
    expect(mesa.jogadores[1]!.ultimo("voltaAprovada")).toBeUndefined();
    const j4 = sala(mesa).jogadores[3]!;
    expect([j4.situacao, j4.pontos, j4.token]).toEqual(["conectado", 5, sessao.token]);
    expect(canal.ultimaFoto().voce.id).toBe(4);
    expect(mesa.anfitriao.ultimaFoto().pedidosVolta).toBeUndefined();

    const antigo = novoCanalAtendido(mesa.salas);
    expect(mesa.salas.retomar(antigo, mesa.sessoes[3]!)).toEqual({ ok: false, erro: ERROS.lugarAssumido });
    expect(mesa.salas.voltar(antigo, mesa.sessoes[3]!)).toEqual({ ok: false, erro: ERROS.lugarAssumido });
  });

  it("recusado: quem pediu recebe voltaRecusada", () => {
    const mesa = montarMesa(4);
    mesa.jogadores[3]!.derrubar();
    const { canal, pedido } = pedirVolta(mesa, 4);
    expect(mesa.salas.responderVolta(mesa.jogadores[1]!, { pedido, aprovar: true })).toEqual({ ok: false, erro: ERROS.soAnfitriao });
    expect(mesa.salas.responderVolta(mesa.anfitriao, { pedido, aprovar: false })).toEqual({ ok: true });
    expect(canal.ultimo("voltaRecusada")).toEqual({ motivo: "O anfitrião recusou o pedido." });
    expect(mesa.salas.responderVolta(mesa.anfitriao, { pedido, aprovar: true })).toEqual({ ok: false, erro: ERROS.pedidoEncerrado });
  });

  it("o jogador que volta sozinho cancela os pedidos para ele", () => {
    const mesa = montarMesa(4);
    mesa.jogadores[3]!.derrubar();
    const { canal, pedido } = pedirVolta(mesa, 4);
    religar(mesa, 3);
    expect(canal.ultimo("voltaRecusada")).toEqual({ motivo: "Esse jogador já voltou à sala." });
    expect(mesa.salas.responderVolta(mesa.anfitriao, { pedido, aprovar: true })).toEqual({ ok: false, erro: ERROS.pedidoEncerrado });
  });

  it("a conexão que pediu cai: o pedido some da tela do anfitrião", () => {
    const mesa = montarMesa(4);
    mesa.jogadores[3]!.derrubar();
    const { canal } = pedirVolta(mesa, 4);
    canal.derrubar();
    expect(mesa.anfitriao.ultimaFoto().pedidosVolta).toBeUndefined();
    expect(sala(mesa).pedidosVolta).toEqual([]);
  });

  it("quem já está noutra sala pode pedir; aprovado, sai da outra", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[3]!.derrubar();
    const canal = novoCanalAtendido(mesa.salas);
    const outra = mesa.salas.criarSala(canal, { config: { categoria: "gerais", rodadas: 3, criterio: "diferenca", anfitriaoJoga: true }, apelido: "Eu", boneco: "menino" });
    if (!outra.ok) throw new Error(outra.erro);
    const resposta = mesa.salas.pedirVolta(canal, { codigo: mesa.codigo, id: 4 });
    if (!resposta.ok) throw new Error(resposta.erro);
    mesa.salas.responderVolta(mesa.anfitriao, { pedido: resposta.pedido, aprovar: true });
    expect(canal.ultimaFoto()).toMatchObject({ codigo: mesa.codigo, voce: { id: 4 } });
    expect(mesa.salas.buscar(outra.codigo)).toBeUndefined(); // ficou vazia e foi encerrada
  });

  it("apagar a sala recusa os pedidos abertos", () => {
    const mesa = montarMesa(4);
    mesa.jogadores[3]!.derrubar();
    const { canal } = pedirVolta(mesa, 4);
    mesa.salas.encerrar(sala(mesa));
    expect(canal.ultimo("voltaRecusada")).toEqual({ motivo: "A sala foi encerrada." });
    expect(mesa.relogio.pendentes()).toBe(0);
  });
});

describe("estabilidade (T049)", () => {
  it("apagar uma sala com quedas, pausa e o anfitrião espectador caído não deixa alarme pendurado", () => {
    const mesa = montarMesa(5, { anfitriaoJoga: false });
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.anfitriao.derrubar();
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS); // pausa pelo J3; o comando passou adiante
    mesa.jogadores[3]!.derrubar(); // nova queda, ainda na tolerância
    mesa.salas.encerrar(sala(mesa));
    expect(mesa.relogio.pendentes()).toBe(0);
    expect(mesa.salas.salas.size).toBe(0);
  });
});
