// Testes do segredo (tasks.md T023, constituição Princípio IV, FR-031, SC-005).
// Para cada fase e para jogador, anfitrião e espectador, confere que a foto traz só os campos
// do contrato (contracts/mensagens.md) e nada da tabela "O que nunca sai antes da hora".
//
// Valores escolhidos para serem fáceis de achar no texto da foto:
//   resposta certa 707707; chutes 101101 (J1), 202202 (J2), 303303 (J3); J4 não chuta.
//   Diferença: o J1 passa mais longe e é o trouxa. Votos: J1→J2, J2→J1, J3→J1, J4→J3.
import { describe, expect, it } from "vitest";
import type { Foto, FotoDistancias, FotoDuelo, FotoFim, FotoLobby, FotoPlacar, FotoTrouxa, FotoVotacao } from "../compartilhado/mensagens.ts";
import {
  ABERTURA_DUELO_MS,
  DURACAO_CHUTE_MS,
  ERROS,
  EXPLOSAO_DUELO_MS,
  PAUSA_FIM_CHUTE_MS,
  RESPOSTA_DUELO_MS,
} from "../compartilhado/mensagens.ts";
import {
  avancar,
  bancoFalso,
  type CanalFalso,
  type Mesa,
  montarMesa,
  novoCanalAtendido,
  remover,
  seguirDoTrouxa,
  terminarComPontos,
  voltar,
} from "./apoio.ts";

const CERTA = "707707";
const CHUTES = ["101101", "202202", "303303"];

const BASE = ["anfitriaoId", "codigo", "config", "fase", "jogadores", "pausa", "voce"];
const CAMPOS: Record<Foto["fase"], string[]> = {
  lobby: [...BASE, "partidaParada", "podeComecar"],
  chute: [...BASE, "encerramento", "numeroRodada", "pergunta", "quemChutou", "restanteMs", "seuChute", "totalRodadas"],
  votacao: [...BASE, "chutes", "pergunta", "quemFalta", "seuChute", "seuVoto"],
  revelacao: [...BASE, "contagemVotos", "criterioAplicado", "ehUltimaRodada", "pergunta", "respostaCerta", "semChutes"],
  trouxa: [...BASE, "contagemVotos", "criterioAplicado", "ehUltimaRodada", "pergunta", "respostaCerta", "semChutes", "trouxas"],
  distancias: [...BASE, "criterioAplicado", "ehUltimaRodada", "linhas", "pergunta", "respostaCerta"],
  placar: [...BASE, "linhas", "pergunta", "respostaCerta"],
  duelo: [
    ...BASE, "bombaParada", "chutes", "comBomba", "duelistas", "eliminados", "etapa", "explodiu", "lugar",
    "pergunta", "respostaCerta", "ultimoDuelo", "vencedor", "vivos",
  ],
  fim: [...BASE, "demais", "podio", "premios"],
};

/** Mesa com anfitrião espectador e 4 jogadores. Devolve quem olha: J1, J2 e o espectador. */
function mesaComEspectador(rodadas: 3 | 5 = 3) {
  const mesa = montarMesa(4, { anfitriaoJoga: false, rodadas });
  const olhos = { j1: mesa.jogadores[0]!, j2: mesa.jogadores[1]!, espectador: mesa.anfitriao };
  return { mesa, olhos };
}

/** Mesa com o anfitrião jogando (ele é o J1). */
function mesaComAnfitriaoJogando() {
  const mesa = montarMesa(4, { anfitriaoJoga: true });
  const olhos = { anfitriao: mesa.jogadores[0]!, j2: mesa.jogadores[1]! };
  return { mesa, olhos };
}

function fotosDe(olhos: Record<string, CanalFalso>) {
  return Object.entries(olhos).map(([quem, canal]) => ({ quem, foto: canal.ultimaFoto() }));
}

function semTokens(mesa: Mesa, foto: Foto) {
  const sala = mesa.salas.buscar(mesa.codigo)!;
  const texto = JSON.stringify(foto);
  expect(texto).not.toContain(sala.anfitriaoToken);
  for (const j of sala.jogadores) expect(texto).not.toContain(j.token);
  for (const e of sala.espectadores) expect(texto).not.toContain(e.token);
  for (const antigo of sala.tokensAssumidos) expect(texto).not.toContain(antigo);
}

function conferirCampos(foto: Foto) {
  expect(Object.keys(foto).sort()).toEqual(CAMPOS[foto.fase].slice().sort());
}

/* ---------- Passos da rodada ---------- */

function chutar(mesa: Mesa) {
  CHUTES.forEach((texto, i) => mesa.salas.chutar(mesa.jogadores[i]!, { texto }));
}

function irParaVotacao(mesa: Mesa) {
  mesa.relogio.avancar(DURACAO_CHUTE_MS + PAUSA_FIM_CHUTE_MS);
}

function votar(mesa: Mesa) {
  [2, 1, 1, 3].forEach((id, i) => mesa.salas.votar(mesa.jogadores[i]!, { id }));
}

describe.each([
  ["anfitrião espectador", mesaComEspectador],
  ["anfitrião jogando", mesaComAnfitriaoJogando],
])("o segredo com %s", (_, montar) => {
  it("lobby: só os campos do contrato", () => {
    const { mesa, olhos } = montar();
    for (const { foto } of fotosDe(olhos)) {
      conferirCampos(foto);
      semTokens(mesa, foto);
    }
  });

  it("chute: ninguém vê o chute alheio nem a resposta", () => {
    const { mesa, olhos } = montar();
    mesa.salas.comecar(mesa.anfitriao, {});
    chutar(mesa);
    for (const { quem, foto } of fotosDe(olhos)) {
      conferirCampos(foto);
      semTokens(mesa, foto);
      const texto = JSON.stringify(foto);
      expect(texto, quem).not.toContain(CERTA);
      const meu = quem === "j1" || quem === "anfitriao" ? CHUTES[0] : quem === "j2" ? CHUTES[1] : null;
      for (const valor of CHUTES) {
        if (valor !== meu) expect(texto, `${quem} viu o chute ${valor}`).not.toContain(valor);
      }
    }
  });

  it("votação: chutes sem dono, do menor para o maior, sem resposta e sem votos alheios", () => {
    const { mesa, olhos } = montar();
    mesa.salas.comecar(mesa.anfitriao, {});
    chutar(mesa);
    irParaVotacao(mesa);
    mesa.salas.votar(mesa.jogadores[2]!, { id: 1 }); // J3 vota no J1
    for (const { quem, foto } of fotosDe(olhos)) {
      conferirCampos(foto);
      semTokens(mesa, foto);
      const votacao = foto as FotoVotacao;
      expect(votacao.chutes).toEqual([101101, 202202, 303303]);
      // Fora da lista anônima (e do próprio chute), nenhum valor aparece.
      const { chutes: _lista, seuChute: _meu, ...resto } = votacao;
      const texto = JSON.stringify(resto);
      for (const valor of CHUTES) expect(texto, quem).not.toContain(valor);
      expect(JSON.stringify(foto), quem).not.toContain(CERTA);
      expect(votacao.quemFalta).toEqual([1, 2, 4]);
      expect(votacao.seuVoto, quem).toBeNull(); // o voto do J3 não aparece para ninguém aqui
    }
  });

  it("revelação: resposta e contagem de votos, sem dono de chute e sem quem votou em quem", () => {
    const { mesa, olhos } = montar();
    mesa.salas.comecar(mesa.anfitriao, {});
    chutar(mesa);
    irParaVotacao(mesa);
    votar(mesa);
    for (const { quem, foto } of fotosDe(olhos)) {
      conferirCampos(foto);
      semTokens(mesa, foto);
      expect(foto).toMatchObject({ respostaCerta: 707707, contagemVotos: { 1: 2, 2: 1, 3: 1 }, semChutes: false });
      const texto = JSON.stringify(foto);
      for (const valor of CHUTES) expect(texto, quem).not.toContain(valor);
    }
  });

  it("trouxa: só o chute e os eleitores dos trouxas", () => {
    const { mesa, olhos } = montar();
    mesa.salas.comecar(mesa.anfitriao, {});
    chutar(mesa);
    irParaVotacao(mesa);
    votar(mesa);
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    for (const { quem, foto } of fotosDe(olhos)) {
      conferirCampos(foto);
      semTokens(mesa, foto);
      expect((foto as FotoTrouxa).trouxas).toEqual([{ id: 1, chute: 101101, votantes: [2, 3] }]);
      const texto = JSON.stringify(foto);
      expect(texto, quem).not.toContain(CHUTES[1]);
      expect(texto, quem).not.toContain(CHUTES[2]);
      expect(texto, quem).not.toContain('"pontos"');
    }
  });

  it("chutes: todos com dono, do mais perto ao mais longe, sem pontos nem votos (parte 12)", () => {
    const { mesa, olhos } = montar();
    mesa.salas.comecar(mesa.anfitriao, {});
    chutar(mesa);
    irParaVotacao(mesa);
    votar(mesa);
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    avancar(mesa);
    for (const { quem, foto } of fotosDe(olhos)) {
      conferirCampos(foto);
      semTokens(mesa, foto);
      expect((foto as FotoDistancias).respostaCerta).toBe(707707);
      expect((foto as FotoDistancias).linhas, quem).toEqual([
        { id: 3, posicao: 1, chute: 303303, maisPerto: true, trouxa: false },
        { id: 2, posicao: 2, chute: 202202, maisPerto: false, trouxa: false },
        { id: 1, posicao: 3, chute: 101101, maisPerto: false, trouxa: true },
      ]); // o J4 não chutou: fora da lista
      const texto = JSON.stringify(foto);
      for (const campo of ['"pontos"', '"motivos"', '"votantes"', '"contagemVotos"']) expect(texto, quem).not.toContain(campo);
    }
  });

  it("placar: aí sim, chutes, pontos e motivos de todos", () => {
    const { mesa, olhos } = montar();
    mesa.salas.comecar(mesa.anfitriao, {});
    chutar(mesa);
    irParaVotacao(mesa);
    votar(mesa);
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    seguirDoTrouxa(mesa);
    for (const { foto } of fotosDe(olhos)) {
      conferirCampos(foto);
      semTokens(mesa, foto);
      expect((foto as FotoPlacar).respostaCerta).toBe(707707);
      const texto = JSON.stringify(foto);
      for (const valor of CHUTES) expect(texto).toContain(valor);
    }
  });
});

describe("detalhes da foto", () => {
  it("a lista anônima segue o valor, não a ordem de envio", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    ["50", "-3", "1000", "7,5"].forEach((texto, i) => mesa.salas.chutar(mesa.jogadores[i]!, { texto }));
    mesa.relogio.avancar(PAUSA_FIM_CHUTE_MS);
    expect((mesa.jogadores[0]!.ultimaFoto() as FotoVotacao).chutes).toEqual([-3, 7.5, 50, 1000]);
  });

  it("o espectador é reconhecido em todas as fases e nunca chuta nem vota (US5)", () => {
    const { mesa, olhos } = mesaComEspectador(3);
    const espectador = olhos.espectador;
    const vistas: string[] = [];
    const conferir = () => {
      const foto = espectador.ultimaFoto();
      vistas.push(foto.fase);
      expect(foto.voce, foto.fase).toEqual({ anfitriao: true, espectador: true, id: null, atrasado: false, aguardando: false });
      if ("seuChute" in foto) expect(foto.seuChute, foto.fase).toBeNull();
      if ("seuVoto" in foto) expect(foto.seuVoto, foto.fase).toBeNull();
      semTokens(mesa, foto);
    };

    conferir(); // lobby
    mesa.salas.comecar(mesa.anfitriao, {});
    for (let rodada = 1; rodada <= 3; rodada++) {
      conferir(); // chute
      expect(mesa.salas.chutar(espectador, { texto: "1" })).toEqual({ ok: false, erro: ERROS.soJogador });
      chutar(mesa);
      irParaVotacao(mesa);
      conferir(); // votação
      expect(mesa.salas.votar(espectador, { id: 1 })).toEqual({ ok: false, erro: ERROS.soJogador });
      votar(mesa);
      conferir(); // revelação
      mesa.salas.revelarTrouxa(mesa.anfitriao, {});
      conferir(); // trouxa
      avancar(mesa);
      conferir(); // chutes
      avancar(mesa);
      conferir(); // placar ou fim
      if (rodada < 3) avancar(mesa);
    }
    expect(new Set(vistas)).toEqual(new Set(["lobby", "chute", "votacao", "revelacao", "trouxa", "distancias", "placar", "fim"]));
  });

  it("chutes: só um chutou é o mais perto e o trouxa; todos iguais também (parte 12)", () => {
    for (const [textos, ids] of [[["10"], [1]], [["10", "10", "10", "10"], [1, 2, 3, 4]]] as const) {
      const mesa = montarMesa(4);
      mesa.salas.comecar(mesa.anfitriao, {});
      textos.forEach((texto, i) => mesa.salas.chutar(mesa.jogadores[i]!, { texto }));
      irParaVotacao(mesa);
      mesa.salas.encerrarVotacao(mesa.anfitriao, {});
      mesa.salas.revelarTrouxa(mesa.anfitriao, {});
      avancar(mesa);
      expect((mesa.jogadores[1]!.ultimaFoto() as FotoDistancias).linhas).toEqual(
        ids.map((id) => ({ id, posicao: 1, chute: 10, maisPerto: true, trouxa: true })),
      );
    }
  });

  it("o espectador não tem chute nem voto", () => {
    const { mesa, olhos } = mesaComEspectador();
    mesa.salas.comecar(mesa.anfitriao, {});
    chutar(mesa);
    irParaVotacao(mesa);
    const foto = olhos.espectador.ultimaFoto() as FotoVotacao;
    expect(foto.voce).toEqual({ anfitriao: true, espectador: true, id: null, atrasado: false, aguardando: false });
    expect(foto.seuChute).toBeNull();
    expect(foto.seuVoto).toBeNull();
  });

  it("revelação com proporção numa pergunta de ano avisa que valeu a diferença", () => {
    const mesa = montarMesa(4, { criterio: "proporcao" }, Array.from({ length: 5 }, (_, i) => ({
      id: `a${i}`, texto: "Ano?", unidade: "", certa: 1969, ano: true, categoria: "gerais" as const, fonte: "https://exemplo.org",
    })));
    mesa.salas.comecar(mesa.anfitriao, {});
    irParaVotacao(mesa);
    mesa.salas.encerrarVotacao(mesa.anfitriao, {});
    expect(mesa.jogadores[0]!.ultimaFoto()).toMatchObject({ criterioAplicado: "diferenca", semChutes: true });
  });

  it("na última rodada, a revelação avisa; na anterior, não", () => {
    const mesa = montarMesa(4, { rodadas: 3 });
    const sala = mesa.salas.buscar(mesa.codigo)!;
    mesa.salas.comecar(mesa.anfitriao, {});
    irParaVotacao(mesa);
    mesa.salas.encerrarVotacao(mesa.anfitriao, {});
    expect(mesa.jogadores[0]!.ultimaFoto()).toMatchObject({ ehUltimaRodada: false });
    avancar(mesa); // placar
    sala.numeroRodada = 2;
    avancar(mesa); // rodada 3
    irParaVotacao(mesa);
    mesa.salas.encerrarVotacao(mesa.anfitriao, {});
    expect(mesa.jogadores[0]!.ultimaFoto()).toMatchObject({ ehUltimaRodada: true });
  });
});

/* ---------- Fim da partida (tasks.md T037) ---------- */

describe("o fim guarda a surpresa", () => {
  /** Leva até a revelação da última rodada (3 rodadas; chutes 0..3; votos no 1). */
  function ateUltimaRevelacao() {
    const { mesa, olhos } = mesaComEspectador(3);
    const sala = mesa.salas.buscar(mesa.codigo)!;
    mesa.salas.comecar(mesa.anfitriao, {});
    for (let rodada = 1; rodada <= 3; rodada++) {
      mesa.jogadores.forEach((c, i) => mesa.salas.chutar(c, { texto: String(i) }));
      mesa.relogio.avancar(PAUSA_FIM_CHUTE_MS);
      mesa.jogadores.forEach((c, i) => mesa.salas.votar(c, { id: i === 0 ? 2 : 1 }));
      if (rodada < 3) {
        mesa.salas.revelarTrouxa(mesa.anfitriao, {});
        seguirDoTrouxa(mesa);
        avancar(mesa);
      }
    }
    expect(sala.fase).toBe("revelacao");
    return { mesa, olhos, sala };
  }

  it("na última rodada, revelação, trouxa e chutes não trazem totais de pontos", () => {
    const { mesa, olhos } = ateUltimaRevelacao();
    for (const { foto } of fotosDe(olhos)) expect(JSON.stringify(foto)).not.toContain('"pontos"');
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    for (const { foto } of fotosDe(olhos)) {
      expect(foto.fase).toBe("trouxa");
      expect(JSON.stringify(foto)).not.toContain('"pontos"');
    }
    avancar(mesa);
    for (const { foto } of fotosDe(olhos)) {
      expect(foto).toMatchObject({ fase: "distancias", ehUltimaRodada: true });
      expect(JSON.stringify(foto)).not.toContain('"pontos"');
    }
  });

  it("depois do trouxa da última rodada vem o fim, com pódio, demais e prêmios", () => {
    const { mesa, olhos, sala } = ateUltimaRevelacao();
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    seguirDoTrouxa(mesa);
    for (const { foto } of fotosDe(olhos)) {
      conferirCampos(foto);
      semTokens(mesa, foto);
      const fim = foto as FotoFim;
      expect(fim.fase).toBe("fim");
      expect([...fim.podio, ...fim.demais].map((c) => c.id).sort()).toEqual([1, 2, 3, 4]);
      expect(fim.podio.every((c) => c.posicao <= 3)).toBe(true);
      expect(fim.demais.every((c) => c.posicao > 3)).toBe(true);
    }
    // Chutes 0..3 com resposta 707707: o 4 é sempre o mais perto e o 1 é sempre o trouxa.
    const fim = olhos.j1.ultimaFoto() as FotoFim;
    expect(fim.podio[0]).toMatchObject({ id: 4, posicao: 1 });
    expect(fim.premios).toContainEqual({ tipo: "maiorTrouxa", ids: [1], quantidade: 3 });
    expect(fim.premios).toContainEqual({ tipo: "detector", ids: [2, 3, 4], quantidade: 3 });
    expect(sala.jogadores.find((j) => j.id === 4)!.pontos).toBe(fim.podio[0]!.pontos);
  });
});

describe("pausa (parte 2, T018)", () => {
  it("a foto pausada traz só os ids de quem é esperado e o cronômetro congelado, sem segredos", () => {
    const { mesa, olhos } = mesaComEspectador();
    mesa.salas.comecar(mesa.anfitriao, {});
    // J1 e J2 chutam; J3 ainda pensa (senão o chute encerraria na hora, FR-004) e J4 cai.
    CHUTES.slice(0, 2).forEach((texto, i) => mesa.salas.chutar(mesa.jogadores[i]!, { texto }));
    mesa.relogio.avancar(5000);
    mesa.jogadores[3]!.derrubar();
    mesa.relogio.avancar(15_000);
    for (const { quem, foto } of fotosDe(olhos)) {
      expect(foto.fase, quem).toBe("chute");
      expect(foto.pausa, quem).toEqual({ quem: [4], esperando: false });
      expect(foto.fase === "chute" && foto.restanteMs, quem).toBe(10_000);
      conferirCampos(foto);
      semTokens(mesa, foto);
      const texto = JSON.stringify(foto);
      expect(texto, quem).not.toContain(CERTA);
      // Cada um só vê o próprio chute.
      if (quem !== "j1") expect(texto, quem).not.toContain(CHUTES[0]);
      if (quem !== "j2") expect(texto, quem).not.toContain(CHUTES[1]);
    }
  });
});

describe("atrasados e quem aguarda vaga (parte 2, T038)", () => {
  /**
   * Sala cheia com a partida em andamento: o J16 é removido, o Zé entra atrasado e o J16 volta
   * sem vaga (aguardando). J1 a J3 chutam e votam como nos outros testes.
   */
  function mesaCheia() {
    const mesa = montarMesa(16);
    mesa.salas.comecar(mesa.anfitriao, {});
    remover(mesa, 16);
    const ze = novoCanalAtendido(mesa.salas);
    mesa.salas.entrarSala(ze, { codigo: mesa.codigo, apelido: "Zé", boneco: "menino" });
    voltar(mesa, 15);
    const olhos = { atrasado: ze, aguardando: mesa.jogadores[15]! };
    return { mesa, olhos };
  }

  const VOCE = {
    atrasado: { anfitriao: false, espectador: true, id: null, atrasado: true, aguardando: false },
    aguardando: { anfitriao: false, espectador: true, id: 16, atrasado: false, aguardando: true },
  };

  it("em todas as fases: sem dono de chute, voto alheio, resposta antes da hora nem comando", () => {
    const { mesa, olhos } = mesaCheia();
    const conferir = (antesDaRevelacao: boolean, comDono: boolean) => {
      for (const { quem, foto } of fotosDe(olhos)) {
        expect(foto.voce, `${quem} ${foto.fase}`).toEqual(VOCE[quem as keyof typeof VOCE]);
        conferirCampos(foto);
        semTokens(mesa, foto);
        const { chutes: _lista, ...resto } = foto as FotoVotacao; // a lista anônima todos veem
        const texto = JSON.stringify(resto);
        if (antesDaRevelacao) expect(texto, `${quem} ${foto.fase}`).not.toContain(CERTA);
        if (!comDono) for (const valor of CHUTES) expect(texto, `${quem} ${foto.fase}`).not.toContain(valor);
        if ("seuChute" in foto) expect(foto.seuChute).toBeNull();
        if ("seuVoto" in foto) expect(foto.seuVoto).toBeNull();
      }
    };
    chutar(mesa);
    conferir(true, false); // chute
    irParaVotacao(mesa);
    votar(mesa);
    conferir(true, false); // votação
    mesa.salas.encerrarVotacao(mesa.anfitriao, {});
    conferir(false, false); // revelação
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    const trouxa = olhos.atrasado.ultimaFoto() as FotoTrouxa;
    expect(trouxa.trouxas.map((t) => t.id)).toEqual([1]); // só o chute do trouxa aparece
    avancar(mesa);
    conferir(false, true); // chutes: agora todos veem quem chutou o quê
    avancar(mesa);
    conferir(false, true); // placar
  });
});

describe("pedidos de volta na foto (parte 2, T044)", () => {
  it("só o anfitrião vê os pedidos, e nenhum token aparece", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[3]!.derrubar();
    const pediu = novoCanalAtendido(mesa.salas);
    const resposta = mesa.salas.pedirVolta(pediu, { codigo: mesa.codigo, id: 4 });
    if (!resposta.ok) throw new Error(resposta.erro);
    expect(mesa.anfitriao.ultimaFoto().pedidosVolta).toEqual([{ pedido: resposta.pedido, id: 4 }]);
    for (const canal of mesa.jogadores.slice(1, 3)) expect("pedidosVolta" in canal.ultimaFoto()).toBe(false);
    semTokens(mesa, mesa.anfitriao.ultimaFoto());

    mesa.salas.responderVolta(mesa.anfitriao, { pedido: resposta.pedido, aprovar: true });
    for (const canal of [...mesa.jogadores.slice(0, 3), pediu]) semTokens(mesa, canal.ultimaFoto());
  });

  it("consultarSala não traz chutes, votos, pontos nem tokens", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.salas.chutar(mesa.jogadores[3]!, { texto: CHUTES[0]! });
    mesa.jogadores[3]!.derrubar();
    const info = mesa.salas.consultarSala(novoCanalAtendido(mesa.salas), { codigo: mesa.codigo });
    const texto = JSON.stringify(info);
    expect(texto).not.toContain(CHUTES[0]);
    expect(texto).not.toContain(CERTA);
    expect(texto).not.toContain('"pontos"');
    for (const j of mesa.salas.buscar(mesa.codigo)!.jogadores) expect(texto).not.toContain(j.token);
  });
});

describe("lobby da partida parada (parte 2, T035)", () => {
  it("partidaParada com as rodadas, lista sem quem está fora e podeComecar só com a mesa", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    remover(mesa, 5);
    remover(mesa, 4);
    const foto = mesa.jogadores[0]!.ultimaFoto() as FotoLobby;
    conferirCampos(foto);
    expect(foto.partidaParada).toEqual({ rodadasJogadas: 0, totalRodadas: 3 });
    expect(foto.jogadores.map((j) => j.id)).toEqual([1, 2, 3]);
    expect(foto.podeComecar).toBe(false);
  });
});

describe("pódio com o desempate dos duelos (parte 3, T009)", () => {
  it("entre empatados em pontos, vale a posição do desempate, e os pontos não mudam", () => {
    const mesa = montarMesa(4);
    terminarComPontos(mesa, [5, 9, 9, 1]);
    const sala = mesa.salas.buscar(mesa.codigo)!;
    // Como se o duelo já tivesse acontecido: o 3 ganhou o 1º lugar.
    sala.duelo = null;
    sala.filaDuelos = [];
    sala.desempate = new Map([[3, 1], [2, 2]]);
    sala.fase = "fim";
    mesa.salas.transmitir(sala);
    const fim = mesa.jogadores[0]!.ultimaFoto() as FotoFim;
    expect(fim.podio).toEqual([
      { id: 3, posicao: 1, pontos: 9 },
      { id: 2, posicao: 2, pontos: 9 },
      { id: 1, posicao: 3, pontos: 5 },
    ]);
    expect(fim.demais).toEqual([{ id: 4, posicao: 4, pontos: 1 }]);
  });
});

describe("segredo do duelo (parte 3, T011)", () => {
  /**
   * Duelo de dois (J1 e J2) com o anfitrião só assistindo, pavio de 75 s. Passa por todas as etapas:
   * abertura, pergunta com 5 chutes errados, acerto, pergunta nova, explosão e vencedor.
   * Devolve todas as fotos que cada aparelho recebeu durante o duelo.
   */
  function duelo() {
    const mesa = montarMesa(4, { anfitriaoJoga: false }, bancoFalso(40), (n) => n - 1);
    terminarComPontos(mesa, [9, 9, 3, 1]);
    const olhos = { j1: mesa.jogadores[0]!, j2: mesa.jogadores[1]!, j3: mesa.jogadores[2]!, tv: mesa.anfitriao };
    const desde = Object.fromEntries(Object.entries(olhos).map(([k, c]) => [k, c.recebidos.length - 1]));
    mesa.relogio.avancar(ABERTURA_DUELO_MS);
    for (const texto of ["1", "2", "3", "4", "5"]) mesa.salas.chutarDuelo(olhos.j1, { texto });
    mesa.salas.chutarDuelo(olhos.j1, { texto: "707707" });
    mesa.relogio.avancar(RESPOSTA_DUELO_MS);
    mesa.relogio.avancar(80_000);
    mesa.relogio.avancar(EXPLOSAO_DUELO_MS);
    const fotos = Object.entries(olhos).flatMap(([quem, canal]) =>
      canal.recebidos
        .slice(desde[quem])
        .filter((r) => r.evento === "estado" && (r.dados as Foto).fase === "duelo")
        .map((r) => ({ quem, foto: r.dados as FotoDuelo })),
    );
    return { mesa, fotos };
  }

  it("passa por todas as etapas, para todos os aparelhos", () => {
    const { fotos } = duelo();
    for (const quem of ["j1", "j2", "j3", "tv"]) {
      const etapas = new Set(fotos.filter((f) => f.quem === quem).map((f) => f.foto.etapa));
      expect([...etapas].sort()).toEqual(["abertura", "acerto", "explosao", "pergunta", "vencedor"]);
    }
  });

  it("nenhuma foto tem o momento da explosão, o tempo queimado ou tempo restante", () => {
    const { mesa, fotos } = duelo();
    for (const { foto } of fotos) {
      conferirCampos(foto);
      semTokens(mesa, foto);
      const texto = JSON.stringify(foto);
      expect(texto).not.toMatch(/pavio|queimado|restante|acesaDesde|75000/i);
    }
  });

  it("a resposta certa só aparece na etapa de acerto, e a pergunta nunca leva a resposta", () => {
    const { fotos } = duelo();
    for (const { foto } of fotos) {
      if (foto.pergunta) expect(Object.keys(foto.pergunta).sort()).toEqual(["ano", "texto", "unidade"]);
      const texto = JSON.stringify(foto);
      if (foto.etapa === "acerto") {
        expect(foto.respostaCerta).toBe(707707);
      } else {
        expect(foto.respostaCerta).toBeNull();
        expect(texto).not.toContain(CERTA);
      }
    }
  });

  it("a lista leva no máximo 4 chutes, do mais recente ao mais antigo", () => {
    const { fotos } = duelo();
    const comCinco = fotos.find((f) => f.foto.etapa === "pergunta" && f.foto.chutes[0]?.valor === 5)!;
    expect(comCinco.foto.chutes.map((c) => c.valor)).toEqual([5, 4, 3, 2]);
  });
});
