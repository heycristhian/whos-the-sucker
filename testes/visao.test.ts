// Testes do segredo (tasks.md T023, constituição Princípio IV, FR-031, SC-005).
// Para cada fase e para jogador, anfitrião e espectador, confere que a foto traz só os campos
// do contrato (contracts/mensagens.md) e nada da tabela "O que nunca sai antes da hora".
//
// Valores escolhidos para serem fáceis de achar no texto da foto:
//   resposta certa 707707; chutes 101101 (J1), 202202 (J2), 303303 (J3); J4 não chuta.
//   Diferença: o J1 passa mais longe e é o trouxa. Votos: J1→J2, J2→J1, J3→J1, J4→J3.
import { describe, expect, it } from "vitest";
import type { Foto, FotoTrouxa, FotoVotacao } from "../compartilhado/mensagens.ts";
import { DURACAO_CHUTE_MS, PAUSA_FIM_CHUTE_MS } from "../compartilhado/mensagens.ts";
import { type CanalFalso, type Mesa, montarMesa } from "./apoio.ts";

const CERTA = "707707";
const CHUTES = ["101101", "202202", "303303"];

const BASE = ["codigo", "config", "fase", "jogadores", "voce"];
const CAMPOS: Record<Foto["fase"], string[]> = {
  lobby: [...BASE, "podeComecar"],
  chute: [...BASE, "encerramento", "numeroRodada", "pergunta", "quemChutou", "restanteMs", "seuChute", "totalRodadas"],
  votacao: [...BASE, "chutes", "pergunta", "quemFalta", "seuChute", "seuVoto"],
  revelacao: [...BASE, "contagemVotos", "criterioAplicado", "ehUltimaRodada", "pergunta", "respostaCerta", "semChutes"],
  trouxa: [...BASE, "contagemVotos", "criterioAplicado", "ehUltimaRodada", "pergunta", "respostaCerta", "semChutes", "trouxas"],
  placar: [...BASE, "linhas", "pergunta"],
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

  it("placar: aí sim, chutes, pontos e motivos de todos", () => {
    const { mesa, olhos } = montar();
    mesa.salas.comecar(mesa.anfitriao, {});
    chutar(mesa);
    irParaVotacao(mesa);
    votar(mesa);
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    mesa.salas.avancar(mesa.anfitriao, {});
    for (const { foto } of fotosDe(olhos)) {
      conferirCampos(foto);
      semTokens(mesa, foto);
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

  it("o espectador não tem chute nem voto", () => {
    const { mesa, olhos } = mesaComEspectador();
    mesa.salas.comecar(mesa.anfitriao, {});
    chutar(mesa);
    irParaVotacao(mesa);
    const foto = olhos.espectador.ultimaFoto() as FotoVotacao;
    expect(foto.voce).toEqual({ anfitriao: true, espectador: true, id: null });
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
    mesa.salas.avancar(mesa.anfitriao, {}); // placar
    sala.numeroRodada = 2;
    mesa.salas.avancar(mesa.anfitriao, {}); // rodada 3
    irParaVotacao(mesa);
    mesa.salas.encerrarVotacao(mesa.anfitriao, {});
    expect(mesa.jogadores[0]!.ultimaFoto()).toMatchObject({ ehUltimaRodada: true });
  });
});
