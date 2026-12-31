// Parte 5: foto do jogador. Validação (data-model.md, "Foto válida") e garantias de privacidade
// (contracts/mensagens.md, "Garantias").
import { describe, expect, it } from "vitest";
import type { InfoSala } from "../compartilhado/mensagens.ts";
import { ERROS, MAX_FOTO_BYTES, PAUSA_FIM_CHUTE_MS, TOLERANCIA_QUEDA_MS } from "../compartilhado/mensagens.ts";
import { lerFoto } from "../servidor/fotos.ts";
import {
  avancar,
  type CanalFalso,
  configPadrao,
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

/**
 * Bytes mínimos de um JPEG: início da imagem, um segmento APP0 qualquer, o cabeçalho de quadro
 * (SOF0) com a largura e a altura, e o fim. O servidor só lê o cabeçalho, então basta isso.
 */
export function jpeg(largura: number, altura: number, opcoes: { marcadorQuadro?: number; preencher?: number } = {}): Uint8Array {
  const { marcadorQuadro = 0xc0, preencher = 0 } = opcoes;
  const app0 = [0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00];
  const sof = [0xff, marcadorQuadro, 0x00, 0x11, 0x08, altura >> 8, altura & 0xff, largura >> 8, largura & 0xff, 0x03, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1];
  const resto = new Array<number>(preencher).fill(0x55);
  return Uint8Array.from([0xff, 0xd8, ...app0, ...sof, ...resto, 0xff, 0xd9]);
}

describe("lerFoto (T016)", () => {
  it("aceita JPEG quadrado de 256 e de 128", () => {
    expect(lerFoto(jpeg(256, 256))).toEqual(jpeg(256, 256));
    expect(lerFoto(jpeg(128, 128))).not.toBeNull();
  });

  it("aceita também quadro progressivo (SOF2) e ArrayBuffer", () => {
    expect(lerFoto(jpeg(200, 200, { marcadorQuadro: 0xc2 }))).not.toBeNull();
    expect(lerFoto(jpeg(256, 256).buffer)).not.toBeNull();
  });

  it("devolve uma cópia, sem guardar o buffer que veio da rede", () => {
    const original = jpeg(64, 64);
    const lida = lerFoto(original)!;
    original[0] = 0;
    expect(lida[0]).toBe(0xff);
  });

  it("recusa foto que não é quadrada, grande demais ou pequena demais", () => {
    expect(lerFoto(jpeg(256, 200))).toBeNull();
    expect(lerFoto(jpeg(512, 512))).toBeNull();
    expect(lerFoto(jpeg(257, 257))).toBeNull();
    expect(lerFoto(jpeg(8, 8))).toBeNull();
  });

  it("recusa acima de 64 KB", () => {
    expect(lerFoto(jpeg(256, 256, { preencher: MAX_FOTO_BYTES }))).toBeNull();
  });

  it("recusa o que não é JPEG ou não tem cabeçalho de quadro", () => {
    const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(lerFoto(png)).toBeNull();
    expect(lerFoto(Uint8Array.from([0xff, 0xd8, 0xff, 0xd9]))).toBeNull();
    expect(lerFoto(new Uint8Array(0))).toBeNull();
    const semQuadro = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, 0xff, 0xda, 0x00, 0x02]);
    expect(lerFoto(semQuadro)).toBeNull();
  });

  it("recusa o que nem é bytes", () => {
    for (const valor of ["foto", 42, null, undefined, {}, [0xff, 0xd8, 0xff]]) expect(lerFoto(valor)).toBeNull();
  });
});

/* ---------- Ajudantes ---------- */

const sala = (mesa: Mesa) => mesa.salas.buscar(mesa.codigo)!;
const FOTO = jpeg(256, 256);
const OUTRA = jpeg(128, 128);

type FotoRecebida = { id: number; versao: number; imagem: Uint8Array | null };
/** Fotos recebidas por uma conexão, na ordem. */
const fotosDe = (canal: CanalFalso) => canal.recebidos.filter((r) => r.evento === "fotoJogador").map((r) => r.dados as FotoRecebida);
/** A última foto que uma conexão recebeu do jogador `id`. */
const ultimaDe = (canal: CanalFalso, id: number) => fotosDe(canal).filter((f) => f.id === id).at(-1);
const versaoNoEstado = (canal: CanalFalso, id: number) => canal.ultimaFoto().jogadores.find((j) => j.id === id)?.foto;

function definir(mesa: Mesa, i: number, imagem: Uint8Array | null) {
  return mesa.salas.definirFoto(mesa.jogadores[i]!, { imagem });
}

/** Rodada inteira com todos chutando e votando (como em entradas.test.ts). */
function jogarRodada(mesa: Mesa) {
  const n = mesa.jogadores.length;
  mesa.jogadores.forEach((canal, i) => mesa.salas.chutar(canal, { texto: String(100 + i) }));
  mesa.relogio.avancar(PAUSA_FIM_CHUTE_MS);
  mesa.jogadores.forEach((canal, i) => mesa.salas.votar(canal, { id: ((i + 1) % n) + 1 }));
  if (sala(mesa).fase === "votacao") mesa.salas.encerrarVotacao(mesa.anfitriao, {});
  mesa.salas.revelarTrouxa(mesa.anfitriao, {});
  seguirDoTrouxa(mesa);
}

/* ---------- US2: definir e entregar (T019) ---------- */

describe("definirFoto e entrega (T019)", () => {
  it("no lobby, o jogador define a foto e toda a sala recebe, com a versão no estado", () => {
    const mesa = montarMesa(4);
    expect(definir(mesa, 1, FOTO)).toEqual({ ok: true });
    for (const canal of mesa.jogadores) {
      expect(ultimaDe(canal, 2)).toEqual({ id: 2, versao: 1, imagem: FOTO });
      expect(versaoNoEstado(canal, 2)).toBe(1);
      expect(versaoNoEstado(canal, 1)).toBeNull();
    }
  });

  it("trocar sobe a versão; remover manda imagem nula e o estado volta a null", () => {
    const mesa = montarMesa(4);
    definir(mesa, 1, FOTO);
    definir(mesa, 1, OUTRA);
    expect(ultimaDe(mesa.jogadores[3]!, 2)).toEqual({ id: 2, versao: 2, imagem: OUTRA });
    definir(mesa, 1, null);
    expect(ultimaDe(mesa.jogadores[3]!, 2)).toEqual({ id: 2, versao: 3, imagem: null });
    expect(versaoNoEstado(mesa.jogadores[3]!, 2)).toBeNull();
  });

  it("o estado nunca leva bytes de imagem", () => {
    const mesa = montarMesa(4);
    definir(mesa, 0, FOTO);
    for (const canal of mesa.jogadores) {
      for (const r of canal.recebidos.filter((x) => x.evento === "estado")) {
        expect(JSON.stringify(r.dados)).not.toMatch(/imagem|"0":255/);
        expect(Object.values(r.dados as object).some((v) => v instanceof Uint8Array)).toBe(false);
      }
    }
  });

  it("recusa foto inválida, pedido sem imagem e aparelho sem sala", () => {
    const mesa = montarMesa(4);
    expect(definir(mesa, 0, jpeg(300, 300))).toEqual({ ok: false, erro: ERROS.fotoInvalida });
    expect(mesa.salas.definirFoto(mesa.jogadores[0]!, {})).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
    expect(mesa.salas.definirFoto(novoCanalAtendido(mesa.salas), { imagem: FOTO })).toEqual({ ok: false, erro: ERROS.semSala });
    expect(sala(mesa).jogadores[0]!.foto).toBeNull();
  });

  it("o anfitrião que só assiste não tem foto", () => {
    const mesa = montarMesa(4, { anfitriaoJoga: false });
    expect(mesa.salas.definirFoto(mesa.anfitriao, { imagem: FOTO })).toEqual({ ok: false, erro: ERROS.soJogador });
  });

  it("quem entra depois recebe todas as fotos, logo depois do primeiro estado", () => {
    const mesa = montarMesa(4);
    definir(mesa, 0, FOTO);
    definir(mesa, 2, OUTRA);
    const nova = novoCanalAtendido(mesa.salas);
    mesa.salas.entrarSala(nova, { codigo: mesa.codigo, apelido: "Zé", boneco: "menina" });
    const eventos = nova.recebidos.map((r) => r.evento);
    expect(eventos.indexOf("estado")).toBeLessThan(eventos.indexOf("fotoJogador"));
    expect(fotosDe(nova)).toEqual([
      { id: 1, versao: 1, imagem: FOTO },
      { id: 3, versao: 1, imagem: OUTRA },
    ]);
  });

  it("quem retoma recebe as fotos de novo, uma vez só", () => {
    const mesa = montarMesa(4);
    definir(mesa, 0, FOTO);
    mesa.jogadores[3]!.derrubar();
    religar(mesa, 3);
    mesa.salas.configurar(mesa.anfitriao, { ...configPadrao(), rodadas: 3 }); // mais um estado
    expect(fotosDe(mesa.jogadores[3]!)).toEqual([{ id: 1, versao: 1, imagem: FOTO }]);
  });

  it("a TV (anfitrião que só assiste) recebe as fotos dos jogadores", () => {
    const mesa = montarMesa(4, { anfitriaoJoga: false });
    definir(mesa, 0, FOTO);
    expect(ultimaDe(mesa.anfitriao, 1)?.imagem).toEqual(FOTO);
  });
});

/* ---------- US4: privacidade (T030) ---------- */

describe("privacidade da foto (T030)", () => {
  it("nenhuma foto cruza de uma sala para outra", () => {
    const a = montarMesa(4);
    const b = montarMesa(4);
    definir(a, 0, FOTO);
    definir(b, 1, OUTRA);
    // Cada sala recebe só a própria foto: a da sala A nunca aparece nos aparelhos da sala B.
    for (const canal of a.jogadores) expect(fotosDe(canal)).toEqual([{ id: 1, versao: 1, imagem: FOTO }]);
    for (const canal of b.jogadores) expect(fotosDe(canal)).toEqual([{ id: 2, versao: 1, imagem: OUTRA }]);
    // E quem entra na sala B depois também só recebe a da B.
    const nova = novoCanalAtendido(b.salas);
    b.salas.entrarSala(nova, { codigo: b.codigo, apelido: "Zé", boneco: "menina" });
    expect(fotosDe(nova)).toEqual([{ id: 2, versao: 1, imagem: OUTRA }]);
  });

  it("a foto continua na queda, na dispensa e na volta pelo mesmo aparelho", () => {
    const mesa = montarMesa(5);
    definir(mesa, 2, FOTO);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[2]!.derrubar();
    mesa.relogio.avancar(TOLERANCIA_QUEDA_MS);
    decidir(mesa, false); // dispensado
    expect(sala(mesa).jogadores[2]!.foto).toEqual(FOTO);
    expect(religar(mesa, 2)).toEqual({ ok: true });
    expect(versaoNoEstado(mesa.jogadores[0]!, 3)).toBe(1);
    expect(ultimaDe(mesa.jogadores[2]!, 3)?.imagem).toEqual(FOTO);
  });

  it("a foto continua quando a volta por outro aparelho é aprovada", () => {
    const mesa = montarMesa(4);
    definir(mesa, 3, FOTO);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.jogadores[3]!.derrubar();
    const outro = novoCanalAtendido(mesa.salas);
    const info = mesa.salas.consultarSala(outro, { codigo: mesa.codigo }) as { ok: true } & InfoSala;
    expect(info.ausentes).toEqual([{ id: 4, apelido: "J4", boneco: "menino", foto: FOTO }]);
    const pedido = mesa.salas.pedirVolta(outro, { codigo: mesa.codigo, id: 4 });
    if (!pedido.ok) throw new Error(pedido.erro);
    mesa.salas.responderVolta(mesa.anfitriao, { pedido: pedido.pedido, aprovar: true });
    const sessao = outro.ultimo("voltaAprovada") as { codigo: string; token: string };
    const novo = novoCanalAtendido(mesa.salas);
    expect(mesa.salas.retomar(novo, sessao)).toEqual({ ok: true });
    expect(sala(mesa).jogadores[3]!.foto).toEqual(FOTO);
    expect(ultimaDe(novo, 4)?.imagem).toEqual(FOTO);
  });

  it("quem sai de vez leva a foto: a sala recebe imagem nula, e volta sem foto", () => {
    const mesa = montarMesa(5);
    definir(mesa, 2, FOTO);
    mesa.salas.comecar(mesa.anfitriao, {});
    sair(mesa, 2);
    expect(sala(mesa).jogadores[2]!.foto).toBeNull();
    expect(ultimaDe(mesa.jogadores[0]!, 3)).toEqual({ id: 3, versao: 2, imagem: null });
    decidir(mesa, false);
    expect(voltar(mesa, 2)).toEqual({ ok: true });
    expect(sala(mesa).jogadores[2]!.foto).toBeNull();
    expect(fotosDe(mesa.jogadores[2]!)).toEqual([]);
  });

  it("quem é removido leva a foto", () => {
    const mesa = montarMesa(5);
    definir(mesa, 4, FOTO);
    mesa.salas.comecar(mesa.anfitriao, {});
    remover(mesa, 5);
    expect(sala(mesa).jogadores[4]!.foto).toBeNull();
    expect(ultimaDe(mesa.jogadores[1]!, 5)?.imagem).toBeNull();
  });

  it("quem sai da lista no lobby leva a foto", () => {
    const mesa = montarMesa(4);
    definir(mesa, 3, FOTO);
    sair(mesa, 3);
    expect(sala(mesa).jogadores).toHaveLength(3);
    expect(ultimaDe(mesa.jogadores[0]!, 4)?.imagem).toBeNull();
  });

  it("sala encerrada ou apagada por inatividade não guarda mais nenhuma foto", () => {
    const mesa = montarMesa(4);
    definir(mesa, 0, FOTO);
    const guardada = sala(mesa);
    mesa.salas.encerrar(guardada);
    expect(mesa.salas.buscar(mesa.codigo)).toBeUndefined();

    const outra = montarMesa(4);
    definir(outra, 1, FOTO);
    outra.relogio.avancar(60 * 60 * 1000);
    outra.salas.limparParadas();
    expect(outra.salas.buscar(outra.codigo)).toBeUndefined();
  });

  it("o espectador atrasado escolhe a foto e entra com ela no próximo lobby", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    jogarRodada(mesa);
    const ze = novoCanalAtendido(mesa.salas);
    mesa.salas.entrarSala(ze, { codigo: mesa.codigo, apelido: "Zé", boneco: "menina" });
    expect(mesa.salas.definirFoto(ze, { imagem: FOTO })).toEqual({ ok: true });
    expect(fotosDe(mesa.jogadores[0]!)).toEqual([]); // sem id ainda: ninguém recebe
    remover(mesa, 4); // menos de 4: a partida para no lobby e o Zé vira jogador
    const jogador = sala(mesa).jogadores.at(-1)!;
    expect([jogador.apelido, jogador.foto]).toEqual(["Zé", FOTO]);
    expect(ultimaDe(mesa.jogadores[0]!, jogador.id)?.imagem).toEqual(FOTO);
    expect(versaoNoEstado(ze, jogador.id)).toBe(1);
  });
});

/* ---------- US3: só no lobby, só a própria (T033) ---------- */

describe("trocar a foto só no lobby (T033)", () => {
  it("com a partida em andamento o jogador não troca; no lobby da partida parada volta a valer", () => {
    const mesa = montarMesa(5);
    mesa.salas.comecar(mesa.anfitriao, {});
    expect(definir(mesa, 1, FOTO)).toEqual({ ok: false, erro: ERROS.partidaEmAndamento });
    expect(definir(mesa, 1, null)).toEqual({ ok: false, erro: ERROS.partidaEmAndamento });
    remover(mesa, 5);
    remover(mesa, 4); // 3 na mesa: a rodada é descartada e a partida para no lobby
    expect([sala(mesa).fase, sala(mesa).partidaParada]).toEqual(["lobby", { rodadasJogadas: 0 }]);
    expect(definir(mesa, 1, FOTO)).toEqual({ ok: true });
  });

  it("o pedido vale sempre para quem envia: não há como mexer na foto de outro", () => {
    const mesa = montarMesa(4);
    definir(mesa, 0, FOTO);
    mesa.salas.definirFoto(mesa.jogadores[1]!, { imagem: null, id: 1 } as never);
    expect(sala(mesa).jogadores[0]!.foto).toEqual(FOTO);
    expect(sala(mesa).jogadores[1]!.versaoFoto).toBe(1);
  });
});
