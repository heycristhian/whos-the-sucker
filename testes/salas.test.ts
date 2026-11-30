// Testes da sala e do lobby (tasks.md T013).
// Os pedidos são chamados direto na classe Salas, com conexões falsas no lugar do Socket.IO.
import { beforeEach, describe, expect, it } from "vitest";
import type { Config, Foto, FotoLobby } from "../compartilhado/mensagens.ts";
import { ERROS } from "../compartilhado/mensagens.ts";
import { type Canal, gerarCodigo, Salas } from "../servidor/salas.ts";

/* ---------- Ajudantes ---------- */

interface CanalFalso extends Canal {
  recebidos: { evento: string; dados: unknown }[];
  ultimaFoto(): Foto;
}

let proximoCanal = 1;
function novoCanal(): CanalFalso {
  const recebidos: { evento: string; dados: unknown }[] = [];
  return {
    id: `canal-${proximoCanal++}`,
    recebidos,
    emit(evento: string, ...dados: unknown[]) {
      recebidos.push({ evento, dados: dados[0] });
      return true;
    },
    ultimaFoto() {
      const fotos = recebidos.filter((r) => r.evento === "estado");
      const ultima = fotos.at(-1);
      if (!ultima) throw new Error("Nenhuma foto recebida");
      return ultima.dados as Foto;
    },
  };
}

const UMA_HORA = 60 * 60 * 1000;
const config = (extra: Partial<Config> = {}): Config => ({
  categoria: "gerais",
  rodadas: 5,
  criterio: "diferenca",
  anfitriaoJoga: true,
  ...extra,
});

let agora: number;
let salas: Salas;

beforeEach(() => {
  agora = 1_000_000;
  salas = new Salas(() => agora);
});

/** Cria uma sala com o anfitrião jogando e devolve o código e a conexão dele. */
function criarComAnfitriao(extra: Partial<Config> = {}) {
  const canal = novoCanal();
  const resposta = salas.criarSala(canal, { config: config(extra), apelido: "Ana", boneco: "menina" });
  if (!resposta.ok) throw new Error(resposta.erro);
  return { canal, codigo: resposta.codigo, token: resposta.token };
}

function entrar(codigo: string, apelido: string, canal = novoCanal()) {
  return { canal, resposta: salas.entrarSala(canal, { codigo, apelido, boneco: "menino" }) };
}

/** Enche a sala até `total` jogadores (contando o anfitrião, se ele joga). */
function encher(codigo: string, total: number) {
  const sala = salas.buscar(codigo)!;
  while (sala.jogadores.length < total) {
    const { resposta } = entrar(codigo, `J${sala.jogadores.length + 1}`);
    if (!resposta.ok) throw new Error(resposta.erro);
  }
}

/* ---------- Criação ---------- */

describe("criar sala", () => {
  it("cria com o anfitrião jogando e manda a foto do lobby", () => {
    const { canal, codigo } = criarComAnfitriao();
    const foto = canal.ultimaFoto() as FotoLobby;
    expect(codigo).toMatch(/^[A-HJ-NP-Z]{4}$/); // 4 letras, sem I e O
    expect(foto.fase).toBe("lobby");
    expect(foto.voce).toEqual({ anfitriao: true, espectador: false, id: 1 });
    expect(foto.jogadores).toEqual([{ id: 1, apelido: "Ana", boneco: "menina" }]);
  });

  it("cria com o anfitrião só assistindo, sem ocupar vaga", () => {
    const canal = novoCanal();
    const resposta = salas.criarSala(canal, { config: config({ anfitriaoJoga: false }) });
    expect(resposta.ok).toBe(true);
    const foto = canal.ultimaFoto();
    expect(foto.voce).toEqual({ anfitriao: true, espectador: true, id: null });
    expect(foto.jogadores).toEqual([]);
  });

  it("recusa configuração inválida", () => {
    const canal = novoCanal();
    const ruins = [
      { ...config(), rodadas: 7 },
      { ...config(), criterio: "chute" },
      { ...config(), categoria: "esportes" },
      { ...config(), anfitriaoJoga: "sim" },
      null,
    ];
    for (const ruim of ruins) {
      const resposta = salas.criarSala(canal, { config: ruim, apelido: "Ana", boneco: "menina" } as never);
      expect(resposta).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
    }
    expect(salas.salas.size).toBe(0);
  });

  it("exige apelido e boneco quando o anfitrião joga", () => {
    const resposta = salas.criarSala(novoCanal(), { config: config() });
    expect(resposta).toEqual({ ok: false, erro: ERROS.apelidoInvalido });
  });

  it("gera códigos diferentes para cada sala", () => {
    const codigos = new Set<string>();
    for (let i = 0; i < 300; i++) codigos.add(criarComAnfitriao().codigo);
    expect(codigos.size).toBe(300);
  });

  it("gerarCodigo pula códigos em uso", () => {
    let tentativas = 0;
    const codigo = gerarCodigo(() => ++tentativas < 5);
    expect(tentativas).toBe(5);
    expect(codigo).toHaveLength(4);
  });
});

/* ---------- Entrada ---------- */

describe("entrar na sala", () => {
  it("entra pelo código, mesmo minúsculo e com espaços", () => {
    const { canal: anfitriao, codigo } = criarComAnfitriao();
    const { canal, resposta } = entrar(` ${codigo.toLowerCase()} `, "Bia");
    expect(resposta.ok).toBe(true);
    if (resposta.ok) expect(resposta.codigo).toBe(codigo);
    expect(canal.ultimaFoto().voce).toEqual({ anfitriao: false, espectador: false, id: 2 });
    // Todo mundo recebe a foto atualizada (US2, cenário 5).
    expect(anfitriao.ultimaFoto().jogadores.map((j) => j.apelido)).toEqual(["Ana", "Bia"]);
  });

  it("recusa sala inexistente", () => {
    expect(entrar("ZZZZ", "Bia").resposta).toEqual({ ok: false, erro: ERROS.salaInexistente });
    expect(entrar(42 as never, "Bia").resposta).toEqual({ ok: false, erro: ERROS.salaInexistente });
  });

  it("recusa apelido vazio, longo demais ou que não é texto", () => {
    const { codigo } = criarComAnfitriao();
    for (const apelido of ["", "   ", "Ana Maria", "Conceição", 12345]) {
      expect(entrar(codigo, apelido as string).resposta).toEqual({ ok: false, erro: ERROS.apelidoInvalido });
    }
  });

  it("aceita apelido de até 8 letras, com acento, e tira espaços das pontas", () => {
    const { canal: anfitriao, codigo } = criarComAnfitriao();
    expect(entrar(codigo, "  João  ").resposta.ok).toBe(true);
    expect(entrar(codigo, "Fernanda").resposta.ok).toBe(true);
    expect(anfitriao.ultimaFoto().jogadores.map((j) => j.apelido)).toEqual(["Ana", "João", "Fernanda"]);
  });

  it("recusa apelido repetido, sem diferenciar maiúsculas", () => {
    const { codigo } = criarComAnfitriao();
    expect(entrar(codigo, "ANA").resposta).toEqual({ ok: false, erro: ERROS.apelidoRepetido });
  });

  it("recusa boneco inválido", () => {
    const { codigo } = criarComAnfitriao();
    const resposta = salas.entrarSala(novoCanal(), { codigo, apelido: "Bia", boneco: "robô" } as never);
    expect(resposta).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
  });

  it("recusa o 17º jogador", () => {
    const { codigo } = criarComAnfitriao();
    encher(codigo, 16);
    expect(entrar(codigo, "Sobra").resposta).toEqual({ ok: false, erro: ERROS.salaCheia });
  });

  it("o anfitrião espectador não conta no limite de 16", () => {
    const canal = novoCanal();
    const criada = salas.criarSala(canal, { config: config({ anfitriaoJoga: false }) });
    if (!criada.ok) throw new Error(criada.erro);
    encher(criada.codigo, 16);
    expect(salas.buscar(criada.codigo)!.jogadores).toHaveLength(16);
  });

  it("recusa entrada com a partida em andamento", () => {
    const { codigo } = criarComAnfitriao();
    salas.buscar(codigo)!.fase = "chute";
    expect(entrar(codigo, "Atrasado").resposta).toEqual({ ok: false, erro: ERROS.partidaEmAndamento });
  });
});

/* ---------- Lobby ---------- */

describe("lobby", () => {
  it("só libera começar com 4 jogadores ou mais (FR-007)", () => {
    const { canal, codigo } = criarComAnfitriao();
    encher(codigo, 3);
    expect((canal.ultimaFoto() as FotoLobby).podeComecar).toBe(false);
    encher(codigo, 4);
    expect((canal.ultimaFoto() as FotoLobby).podeComecar).toBe(true);
  });

  it("o anfitrião muda rodadas e critério, e todos veem", () => {
    const { canal, codigo } = criarComAnfitriao();
    const { canal: outro } = entrar(codigo, "Bia");
    const resposta = salas.configurar(canal, { categoria: "gerais", rodadas: 10, criterio: "proporcao" });
    expect(resposta).toEqual({ ok: true });
    expect(outro.ultimaFoto().config).toEqual(config({ rodadas: 10, criterio: "proporcao" }));
  });

  it("só o anfitrião configura, e só com valores válidos", () => {
    const { canal, codigo } = criarComAnfitriao();
    const { canal: outro } = entrar(codigo, "Bia");
    expect(salas.configurar(outro, { categoria: "gerais", rodadas: 10, criterio: "diferenca" }))
      .toEqual({ ok: false, erro: ERROS.soAnfitriao });
    expect(salas.configurar(canal, { categoria: "gerais", rodadas: 4, criterio: "diferenca" } as never))
      .toEqual({ ok: false, erro: ERROS.pedidoInvalido });
    expect(salas.buscar(codigo)!.config.rodadas).toBe(5);
  });

  it("não configura fora do lobby", () => {
    const { canal, codigo } = criarComAnfitriao();
    salas.buscar(codigo)!.fase = "chute";
    expect(salas.configurar(canal, { categoria: "gerais", rodadas: 3, criterio: "diferenca" }))
      .toEqual({ ok: false, erro: ERROS.foraDeFase });
  });

  it("nenhuma foto leva tokens (Princípio IV)", () => {
    const { canal, codigo, token } = criarComAnfitriao();
    const { canal: outro, resposta } = entrar(codigo, "Bia");
    if (!resposta.ok) throw new Error(resposta.erro);
    for (const foto of [canal.ultimaFoto(), outro.ultimaFoto()]) {
      const texto = JSON.stringify(foto);
      expect(texto).not.toContain(token);
      expect(texto).not.toContain(resposta.token);
    }
  });
});

/* ---------- Retomar ---------- */

describe("retomar", () => {
  it("devolve o mesmo lugar numa conexão nova", () => {
    const { codigo } = criarComAnfitriao();
    const { resposta } = entrar(codigo, "Bia");
    if (!resposta.ok) throw new Error(resposta.erro);

    const nova = novoCanal();
    expect(salas.retomar(nova, { codigo, token: resposta.token })).toEqual({ ok: true });
    expect(nova.ultimaFoto().voce).toEqual({ anfitriao: false, espectador: false, id: 2 });
  });

  it("devolve o comando ao anfitrião que só assiste", () => {
    const canal = novoCanal();
    const criada = salas.criarSala(canal, { config: config({ anfitriaoJoga: false }) });
    if (!criada.ok) throw new Error(criada.erro);
    const nova = novoCanal();
    expect(salas.retomar(nova, { codigo: criada.codigo, token: criada.token })).toEqual({ ok: true });
    expect(nova.ultimaFoto().voce).toEqual({ anfitriao: true, espectador: true, id: null });
  });

  it("recusa token errado ou sala de outro código", () => {
    const { codigo, token } = criarComAnfitriao();
    const outra = criarComAnfitriao();
    expect(salas.retomar(novoCanal(), { codigo, token: "inventado" })).toEqual({ ok: false, erro: ERROS.semSala });
    expect(salas.retomar(novoCanal(), { codigo: outra.codigo, token })).toEqual({ ok: false, erro: ERROS.semSala });
    expect(salas.retomar(novoCanal(), { codigo: "ZZZZ", token })).toEqual({ ok: false, erro: ERROS.salaInexistente });
    expect(salas.retomar(novoCanal(), null as never)).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
  });

  it("depois de desligar, a conexão antiga não recebe mais nada", () => {
    const { canal, codigo } = criarComAnfitriao();
    salas.desligar(canal);
    const antes = canal.recebidos.length;
    entrar(codigo, "Bia");
    expect(canal.recebidos.length).toBe(antes);
  });
});

/* ---------- Sala parada ---------- */

describe("sala parada por 1 hora (FR-006a)", () => {
  it("é apagada e avisa quem estava nela", () => {
    const { canal, codigo } = criarComAnfitriao();
    agora += UMA_HORA - 1;
    salas.limparParadas();
    expect(salas.buscar(codigo)).toBeDefined();

    agora += 1;
    salas.limparParadas();
    expect(salas.buscar(codigo)).toBeUndefined();
    expect(canal.recebidos.at(-1)?.evento).toBe("salaEncerrada");
    expect(entrar(codigo, "Bia").resposta).toEqual({ ok: false, erro: ERROS.salaInexistente });
  });

  it("qualquer atividade reinicia a contagem", () => {
    const { codigo } = criarComAnfitriao();
    agora += UMA_HORA - 10;
    entrar(codigo, "Bia");
    agora += 20;
    salas.limparParadas();
    expect(salas.buscar(codigo)).toBeDefined();
  });

  it("o código pode voltar a ser usado depois", () => {
    const { codigo } = criarComAnfitriao();
    agora += UMA_HORA;
    salas.limparParadas();
    expect(gerarCodigo((c) => salas.salas.has(c))).toHaveLength(4);
    expect(salas.salas.has(codigo)).toBe(false);
  });
});
