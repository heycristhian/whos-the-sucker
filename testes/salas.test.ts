// Testes da sala e do lobby (tasks.md T013).
// Os pedidos são chamados direto na classe Salas, com conexões falsas no lugar do Socket.IO.
import { beforeEach, describe, expect, it } from "vitest";
import type { Config, Foto, FotoChute, FotoLobby, FotoRevelacao, FotoVotacao } from "../compartilhado/mensagens.ts";
import { DURACAO_CHUTE_MS, ERROS, PAUSA_FIM_CHUTE_MS } from "../compartilhado/mensagens.ts";
import { type Canal, gerarCodigo, Salas } from "../servidor/salas.ts";
import { avancar, bancoFalso, montarMesa, seguirDoTrouxa } from "./apoio.ts";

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
  salas = new Salas({ agora: () => agora });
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
    expect(foto.voce).toEqual({ anfitriao: true, espectador: false, id: 1, atrasado: false, aguardando: false });
    expect(foto.jogadores).toEqual([{ id: 1, apelido: "Ana", boneco: "menina", situacao: "conectado", foto: null }]);
    expect(foto.anfitriaoId).toBe(1);
  });

  it("cria com o anfitrião só assistindo, sem ocupar vaga", () => {
    const canal = novoCanal();
    const resposta = salas.criarSala(canal, { config: config({ anfitriaoJoga: false }) });
    expect(resposta.ok).toBe(true);
    const foto = canal.ultimaFoto();
    expect(foto.voce).toEqual({ anfitriao: true, espectador: true, id: null, atrasado: false, aguardando: false });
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
    expect(canal.ultimaFoto().voce).toEqual({ anfitriao: false, espectador: false, id: 2, atrasado: false, aguardando: false });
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

  it("a mesma conexão entrando de novo troca de lugar, sem deixar jogador sobrando", () => {
    const { canal: anfitriao, codigo } = criarComAnfitriao();
    const canal = novoCanal();
    expect(entrar(codigo, "Bia", canal).resposta.ok).toBe(true);
    // A resposta demorou e a pessoa tentou de novo, com o mesmo apelido ou outro.
    expect(entrar(codigo, "Bia", canal).resposta.ok).toBe(true);
    expect(entrar(codigo, "Bia2", canal).resposta.ok).toBe(true);
    expect(anfitriao.ultimaFoto().jogadores.map((j) => j.apelido)).toEqual(["Ana", "Bia2"]);
    expect(canal.ultimaFoto().voce.id).toBe(salas.buscar(codigo)!.jogadores[1]!.id);
  });

  it("criar outra sala libera o lugar no lobby da primeira", () => {
    const { canal: anfitriao, codigo } = criarComAnfitriao();
    const canal = novoCanal();
    entrar(codigo, "Bia", canal);
    salas.criarSala(canal, { config: config(), apelido: "Bia", boneco: "menina" });
    expect(anfitriao.ultimaFoto().jogadores.map((j) => j.apelido)).toEqual(["Ana"]);
  });

  it("pedido recusado não tira a pessoa do lugar que ela já tinha (revisão)", () => {
    const { canal: anfitriao, codigo } = criarComAnfitriao();
    const canal = novoCanal();
    entrar(codigo, "Bia", canal);
    expect(entrar(codigo, "Ana", canal).resposta).toEqual({ ok: false, erro: ERROS.apelidoRepetido });
    expect(entrar(codigo, "Nome Longo Demais", canal).resposta).toEqual({ ok: false, erro: ERROS.apelidoInvalido });
    expect(salas.criarSala(canal, { config: { ...config(), rodadas: 4 } } as never)).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
    expect(anfitriao.ultimaFoto().jogadores.map((j) => j.apelido)).toEqual(["Ana", "Bia"]);
    expect(salas.exigir(canal)).not.toBe("semSala"); // continua ligada à sala
  });

  it("a mesma conexão tentando de novo com o mesmo apelido não esbarra no próprio lugar", () => {
    const { codigo } = criarComAnfitriao();
    const canal = novoCanal();
    entrar(codigo, "Bia", canal);
    expect(entrar(codigo, "BIA", canal).resposta.ok).toBe(true);
    expect(salas.buscar(codigo)!.jogadores.map((j) => j.apelido)).toEqual(["Ana", "BIA"]);
  });

  it("anfitrião que cria outra sala passa o comando a um dos que ficaram, sorteado (parte 2, FR-014)", () => {
    salas = new Salas({ agora: () => agora, aleatorio: () => 0 });
    const { canal: anfitriao, codigo } = criarComAnfitriao();
    const { canal: bia } = entrar(codigo, "Bia");
    entrar(codigo, "Caio");
    salas.criarSala(anfitriao, { config: config(), apelido: "Ana", boneco: "menina" });
    const sala = salas.buscar(codigo)!;
    expect(sala.jogadores.map((j) => j.apelido)).toEqual(["Bia", "Caio"]);
    expect(bia.ultimaFoto().voce).toEqual({ anfitriao: true, espectador: false, id: 2, atrasado: false, aguardando: false });
    expect(salas.configurar(bia, { categoria: "gerais", rodadas: 3, criterio: "diferenca" })).toEqual({ ok: true });
  });

  it("anfitrião sozinho que cria outra sala encerra a primeira", () => {
    const { canal: anfitriao, codigo } = criarComAnfitriao();
    salas.criarSala(anfitriao, { config: config(), apelido: "Ana", boneco: "menina" });
    expect(salas.buscar(codigo)).toBeUndefined();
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

  it("com a partida em andamento, entra como espectador atrasado (parte 2, FR-020)", () => {
    const { codigo } = criarComAnfitriao();
    salas.buscar(codigo)!.fase = "fim";
    expect(entrar(codigo, "Atrasado").resposta.ok).toBe(true);
    expect(salas.buscar(codigo)!.espectadores.map((e) => [e.apelido, e.atrasado])).toEqual([["Atrasado", true]]);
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
    expect(nova.ultimaFoto().voce).toEqual({ anfitriao: false, espectador: false, id: 2, atrasado: false, aguardando: false });
  });

  it("devolve o comando ao anfitrião que só assiste", () => {
    const canal = novoCanal();
    const criada = salas.criarSala(canal, { config: config({ anfitriaoJoga: false }) });
    if (!criada.ok) throw new Error(criada.erro);
    const nova = novoCanal();
    expect(salas.retomar(nova, { codigo: criada.codigo, token: criada.token })).toEqual({ ok: true });
    expect(nova.ultimaFoto().voce).toEqual({ anfitriao: true, espectador: true, id: null, atrasado: false, aguardando: false });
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

/* ======================================================================
   Rodada (tasks.md T024): fases, cronômetro, chutes, votos e pontos.
   ====================================================================== */

describe("começar a partida", () => {
  it("recusa com menos de 4 jogadores", () => {
    const mesa = montarMesa(3);
    expect(mesa.salas.comecar(mesa.anfitriao, {})).toEqual({ ok: false, erro: ERROS.poucosJogadores });
    expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("lobby");
  });

  it("só o anfitrião começa", () => {
    const mesa = montarMesa(4);
    expect(mesa.salas.comecar(mesa.jogadores[1]!, {})).toEqual({ ok: false, erro: ERROS.soAnfitriao });
  });

  it("abre a rodada 1 com a pergunta e o cronômetro", () => {
    const mesa = montarMesa(4);
    expect(mesa.salas.comecar(mesa.anfitriao, {})).toEqual({ ok: true });
    const foto = mesa.jogadores[2]!.ultimaFoto() as FotoChute;
    expect(foto.fase).toBe("chute");
    expect(foto.numeroRodada).toBe(1);
    expect(foto.totalRodadas).toBe(3);
    expect(foto.restanteMs).toBe(DURACAO_CHUTE_MS);
    expect(foto.encerramento).toBeNull();
  });

  it("não começa duas vezes", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    expect(mesa.salas.comecar(mesa.anfitriao, {})).toEqual({ ok: false, erro: ERROS.foraDeFase });
  });
});

describe("fase de chute", () => {
  function emChute(total = 4) {
    const mesa = montarMesa(total);
    mesa.salas.comecar(mesa.anfitriao, {});
    return mesa;
  }

  it("aceita um chute por jogador, sem troca", () => {
    const mesa = emChute();
    const [j1] = mesa.jogadores;
    expect(mesa.salas.chutar(j1!, { texto: "4,5" })).toEqual({ ok: true });
    expect(mesa.salas.chutar(j1!, { texto: "10" })).toEqual({ ok: false, erro: ERROS.jaEnviado });
    expect((j1!.ultimaFoto() as FotoChute).seuChute).toBe(4.5);
  });

  it("recusa chute inválido ou com ponto de milhar, sem gastar a vez", () => {
    const mesa = emChute();
    const [j1] = mesa.jogadores;
    expect(mesa.salas.chutar(j1!, { texto: "abc" })).toEqual({ ok: false, erro: ERROS.chuteInvalido });
    expect(mesa.salas.chutar(j1!, { texto: "1.500" })).toEqual({ ok: false, erro: ERROS.chuteComMilhar });
    expect(mesa.salas.chutar(j1!, { texto: "1500" })).toEqual({ ok: true });
  });

  it("todos chutaram: a contagem para, há a pausa de 2,5 s e só então a votação", () => {
    const mesa = emChute();
    mesa.relogio.avancar(5_000);
    mesa.jogadores.forEach((c, i) => mesa.salas.chutar(c, { texto: String(i + 1) }));
    const foto = mesa.jogadores[0]!.ultimaFoto() as FotoChute;
    expect(foto.fase).toBe("chute");
    expect(foto.encerramento).toBe("todos");
    expect(foto.restanteMs).toBe(25_000); // congelado onde parou

    mesa.relogio.avancar(PAUSA_FIM_CHUTE_MS - 1);
    expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("chute");
    mesa.relogio.avancar(1);
    expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("votacao");
  });

  it("o tempo acaba aos 30 s, com a pausa antes da votação", () => {
    const mesa = emChute();
    mesa.salas.chutar(mesa.jogadores[0]!, { texto: "1" });
    mesa.relogio.avancar(DURACAO_CHUTE_MS);
    const foto = mesa.jogadores[1]!.ultimaFoto() as FotoChute;
    expect(foto.encerramento).toBe("tempo");
    expect(foto.restanteMs).toBe(0);
    mesa.relogio.avancar(PAUSA_FIM_CHUTE_MS);
    expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("votacao");
  });

  it("durante a pausa, ninguém chuta mais", () => {
    const mesa = emChute();
    mesa.relogio.avancar(DURACAO_CHUTE_MS);
    expect(mesa.salas.chutar(mesa.jogadores[0]!, { texto: "1" })).toEqual({ ok: false, erro: ERROS.foraDeFase });
  });

  it("o anfitrião não tem como encerrar o chute antes da hora", () => {
    const mesa = emChute();
    for (const pedido of ["encerrarVotacao", "revelarTrouxa", "avancar"] as const) {
      expect(mesa.salas[pedido](mesa.anfitriao, {})).toEqual({ ok: false, erro: ERROS.foraDeFase });
    }
    expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("chute");
  });

  it("o anfitrião que só assiste não chuta", () => {
    const mesa = montarMesa(4, { anfitriaoJoga: false });
    mesa.salas.comecar(mesa.anfitriao, {});
    expect(mesa.salas.chutar(mesa.anfitriao, { texto: "1" })).toEqual({ ok: false, erro: ERROS.soJogador });
  });

  it("votar durante o chute é recusado", () => {
    const mesa = emChute();
    expect(mesa.salas.votar(mesa.jogadores[0]!, { id: 2 })).toEqual({ ok: false, erro: ERROS.foraDeFase });
  });
});

/** Leva a mesa até a votação com os chutes dados (null = não chutou). */
function ateVotacao(mesa: ReturnType<typeof montarMesa>, chutes: (string | null)[]) {
  mesa.salas.comecar(mesa.anfitriao, {});
  chutes.forEach((texto, i) => {
    if (texto !== null) mesa.salas.chutar(mesa.jogadores[i]!, { texto });
  });
  mesa.relogio.avancar(DURACAO_CHUTE_MS + PAUSA_FIM_CHUTE_MS);
  expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("votacao");
}

describe("votação", () => {
  it("um voto por jogador, sem troca e nunca em si mesmo", () => {
    const mesa = montarMesa(4);
    ateVotacao(mesa, ["1", "2", "3", "4"]);
    const [j1] = mesa.jogadores;
    expect(mesa.salas.votar(j1!, { id: 1 })).toEqual({ ok: false, erro: ERROS.votoEmSiMesmo });
    expect(mesa.salas.votar(j1!, { id: 99 })).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
    expect(mesa.salas.votar(j1!, { id: "2" } as never)).toEqual({ ok: false, erro: ERROS.pedidoInvalido });
    expect(mesa.salas.votar(j1!, { id: 2 })).toEqual({ ok: true });
    expect(mesa.salas.votar(j1!, { id: 3 })).toEqual({ ok: false, erro: ERROS.jaEnviado });
    expect((j1!.ultimaFoto() as FotoVotacao).seuVoto).toBe(2);
  });

  it("quem não chutou também vota", () => {
    const mesa = montarMesa(4);
    ateVotacao(mesa, ["1", "2", "3", null]);
    expect(mesa.salas.votar(mesa.jogadores[3]!, { id: 1 })).toEqual({ ok: true });
  });

  it("todos votaram: vai para a revelação", () => {
    const mesa = montarMesa(4);
    ateVotacao(mesa, ["1", "2", "3", "4"]);
    mesa.jogadores.forEach((c, i) => mesa.salas.votar(c, { id: i === 0 ? 2 : 1 }));
    expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("revelacao");
  });

  it("o anfitrião encerra com votos faltando; quem não votou fica sem o ponto", () => {
    const mesa = montarMesa(4);
    ateVotacao(mesa, ["100", "200", "300", "900"]); // resposta 707707: o trouxa é o 1
    mesa.salas.votar(mesa.jogadores[1]!, { id: 1 });
    expect(mesa.salas.encerrarVotacao(mesa.jogadores[1]!, {})).toEqual({ ok: false, erro: ERROS.soAnfitriao });
    expect(mesa.salas.encerrarVotacao(mesa.anfitriao, {})).toEqual({ ok: true });
    const sala = mesa.salas.buscar(mesa.codigo)!;
    expect(sala.fase).toBe("revelacao");
    expect(sala.jogadores[1]!.votosCertos).toBe(1);
    expect(sala.jogadores[2]!.votosCertos).toBe(0);
  });

  it("chutar durante a votação é recusado", () => {
    const mesa = montarMesa(4);
    ateVotacao(mesa, ["1", "2", "3", null]);
    expect(mesa.salas.chutar(mesa.jogadores[3]!, { texto: "5" })).toEqual({ ok: false, erro: ERROS.foraDeFase });
  });
});

describe("revelação, trouxa e placar", () => {
  /** Rodada completa: resposta 707707; o jogador 1 chuta mais longe e é o trouxa. */
  function ateRevelacao(total = 4, extra: Partial<Config> = {}) {
    const mesa = montarMesa(total, extra);
    ateVotacao(mesa, mesa.jogadores.map((_, i) => String(707707 - (total - i) * 100)));
    mesa.jogadores.forEach((c, i) => mesa.salas.votar(c, { id: i === 0 ? 2 : 1 }));
    return mesa;
  }

  it("soma os pontos uma única vez, ao entrar na revelação", () => {
    const mesa = ateRevelacao();
    const sala = mesa.salas.buscar(mesa.codigo)!;
    const pontos = () => sala.jogadores.map((j) => j.pontos);
    // Distâncias 400, 300, 200, 100: o 4 é o 1º (3), o 3 é o 2º (2), o 2 é o 3º (1).
    // Votos: 2, 3 e 4 votaram no 1, que é o trouxa (+1 cada).
    expect(pontos()).toEqual([0, 2, 3, 4]);
    expect(sala.jogadores[0]!.vezesTrouxa).toBe(1);

    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    mesa.salas.retomar(novoCanal(), { codigo: mesa.codigo, token: sala.anfitriaoToken });
    seguirDoTrouxa(mesa);
    expect(pontos()).toEqual([0, 2, 3, 4]);
  });

  it("só o anfitrião revela o trouxa, e só na revelação", () => {
    const mesa = ateRevelacao();
    expect(mesa.salas.revelarTrouxa(mesa.jogadores[1]!, {})).toEqual({ ok: false, erro: ERROS.soAnfitriao });
    expect(avancar(mesa)).toEqual({ ok: false, erro: ERROS.foraDeFase });
    expect(mesa.salas.revelarTrouxa(mesa.anfitriao, {})).toEqual({ ok: true });
    expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("trouxa");
    expect(mesa.salas.revelarTrouxa(mesa.anfitriao, {})).toEqual({ ok: false, erro: ERROS.foraDeFase });
  });

  it("depois do trouxa vêm os chutes, o placar e a rodada seguinte com outra pergunta", () => {
    const mesa = ateRevelacao();
    const sala = mesa.salas.buscar(mesa.codigo)!;
    const primeira = sala.rodada!.pergunta.id;
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    expect(avancar(mesa)).toEqual({ ok: true });
    expect(sala.fase).toBe("distancias");
    expect(avancar(mesa)).toEqual({ ok: true });
    expect(sala.fase).toBe("placar");
    expect(avancar(mesa)).toEqual({ ok: true });
    expect(sala.fase).toBe("chute");
    expect(sala.numeroRodada).toBe(2);
    expect(sala.rodada!.pergunta.id).not.toBe(primeira);
    expect(sala.rodada!.chutes.size).toBe(0);
  });

  it("toque duplo em VER OS CHUTES e em VER PLACAR não pula nenhuma tela", () => {
    const mesa = ateRevelacao();
    const sala = mesa.salas.buscar(mesa.codigo)!;
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    for (const [de, para] of [["trouxa", "distancias"], ["distancias", "placar"]] as const) {
      expect(mesa.salas.avancar(mesa.anfitriao, { de })).toEqual({ ok: true });
      expect(mesa.salas.avancar(mesa.anfitriao, { de })).toEqual({ ok: false, erro: ERROS.foraDeFase });
      expect(sala.fase).toBe(para);
    }
    expect(sala.numeroRodada).toBe(1);
  });

  it("na tela dos chutes só o anfitrião segue, e quem recarrega volta a ela (parte 12)", () => {
    const mesa = ateRevelacao();
    const sala = mesa.salas.buscar(mesa.codigo)!;
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    avancar(mesa);
    expect(mesa.salas.avancar(mesa.jogadores[1]!, { de: "distancias" })).toEqual({ ok: false, erro: ERROS.soAnfitriao });
    const nova = novoCanal();
    expect(mesa.salas.retomar(nova, { codigo: mesa.codigo, token: sala.jogadores[2]!.token })).toEqual({ ok: true });
    expect(nova.ultimaFoto()).toMatchObject({ fase: "distancias", voce: { id: 3 } });
  });

  it("na última rodada com empate no pódio, dos chutes vai ao duelo (parte 12)", () => {
    const mesa = ateRevelacao();
    const sala = mesa.salas.buscar(mesa.codigo)!;
    sala.numeroRodada = sala.config.rodadas;
    sala.jogadores.forEach((j) => (j.pontos = 5));
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    avancar(mesa);
    expect(mesa.jogadores[1]!.ultimaFoto()).toMatchObject({ fase: "distancias", ehUltimaRodada: true });
    expect(avancar(mesa)).toEqual({ ok: true });
    expect(sala.fase).toBe("duelo");
  });

  it("avançar sem dizer de qual fase sai é recusado", () => {
    const mesa = ateRevelacao();
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    expect(mesa.salas.avancar(mesa.anfitriao, {} as never)).toEqual({ ok: false, erro: ERROS.foraDeFase });
    expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("trouxa");
  });

  it("na última rodada, depois dos chutes vai direto ao fim, sem placar", () => {
    const mesa = montarMesa(4, { rodadas: 3 });
    const sala = mesa.salas.buscar(mesa.codigo)!;
    mesa.salas.comecar(mesa.anfitriao, {});
    for (let rodada = 1; rodada <= 3; rodada++) {
      mesa.jogadores.forEach((c, i) => mesa.salas.chutar(c, { texto: String(i) }));
      mesa.relogio.avancar(PAUSA_FIM_CHUTE_MS);
      mesa.jogadores.forEach((c, i) => mesa.salas.votar(c, { id: i === 0 ? 2 : 1 }));
      mesa.salas.revelarTrouxa(mesa.anfitriao, {});
      avancar(mesa);
      expect(sala.fase).toBe("distancias");
      avancar(mesa);
      if (rodada < 3) {
        expect(sala.fase).toBe("placar");
        avancar(mesa);
      }
    }
    expect(sala.fase).toBe("fim");
  });

  it("rodada sem nenhum chute: sem trouxa, e o anfitrião avança direto da revelação", () => {
    const mesa = montarMesa(4);
    ateVotacao(mesa, [null, null, null, null]);
    mesa.jogadores.forEach((c, i) => mesa.salas.votar(c, { id: i === 0 ? 2 : 1 }));
    const foto = mesa.jogadores[0]!.ultimaFoto() as FotoRevelacao;
    expect(foto.fase).toBe("revelacao");
    expect(foto.semChutes).toBe(true);
    expect(mesa.salas.revelarTrouxa(mesa.anfitriao, {})).toEqual({ ok: false, erro: ERROS.foraDeFase });
    expect(avancar(mesa)).toEqual({ ok: true });
    expect(mesa.salas.buscar(mesa.codigo)!.fase).toBe("placar");
    expect(mesa.salas.buscar(mesa.codigo)!.jogadores.every((j) => j.pontos === 0)).toBe(true);
  });

  it("rodada sem chutes na última rodada termina a partida", () => {
    const mesa = montarMesa(4, { rodadas: 3 });
    const sala = mesa.salas.buscar(mesa.codigo)!;
    mesa.salas.comecar(mesa.anfitriao, {});
    sala.numeroRodada = 3; // atalho: já na última
    sala.jogadores.forEach((j, i) => (j.pontos = 10 - i)); // sem empate no pódio
    mesa.relogio.avancar(DURACAO_CHUTE_MS + PAUSA_FIM_CHUTE_MS);
    mesa.salas.encerrarVotacao(mesa.anfitriao, {});
    expect(avancar(mesa)).toEqual({ ok: true });
    expect(sala.fase).toBe("fim");
  });

  it("com todos empatados no fim, vem o duelo e não o pódio (parte 3)", () => {
    const mesa = montarMesa(4, { rodadas: 3 });
    const sala = mesa.salas.buscar(mesa.codigo)!;
    mesa.salas.comecar(mesa.anfitriao, {});
    sala.numeroRodada = 3;
    mesa.relogio.avancar(DURACAO_CHUTE_MS + PAUSA_FIM_CHUTE_MS);
    mesa.salas.encerrarVotacao(mesa.anfitriao, {});
    expect(avancar(mesa)).toEqual({ ok: true });
    expect(sala.fase).toBe("duelo");
  });
});

describe("retomar no meio da partida", () => {
  it("volta à fase atual com o próprio chute", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    expect(mesa.salas.chutar(mesa.jogadores[2]!, { texto: "42" })).toEqual({ ok: true });
    const sala = mesa.salas.buscar(mesa.codigo)!;
    const nova = novoCanal();
    mesa.salas.desligar(mesa.jogadores[2]!);
    expect(mesa.salas.retomar(nova, { codigo: mesa.codigo, token: sala.jogadores[2]!.token })).toEqual({ ok: true });
    const foto = nova.ultimaFoto() as FotoChute;
    expect(foto.fase).toBe("chute");
    expect(foto.seuChute).toBe(42);
    expect(foto.voce.id).toBe(3);
  });
});

describe("cronômetro e atividade", () => {
  it("apagar a sala no meio do chute cancela o cronômetro", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.salas.encerrar(mesa.salas.buscar(mesa.codigo)!);
    expect(mesa.relogio.pendentes()).toBe(0);
  });

  it("chutar conta como atividade", () => {
    const mesa = montarMesa(4);
    mesa.salas.comecar(mesa.anfitriao, {});
    mesa.relogio.avancar(10_000);
    mesa.salas.chutar(mesa.jogadores[0]!, { texto: "1" });
    expect(mesa.salas.buscar(mesa.codigo)!.ultimaAtividade).toBe(mesa.relogio.agora);
  });
});

/* ======================================================================
   Fim da partida (tasks.md T037)
   ====================================================================== */

/** Joga a partida inteira: em cada rodada os jogadores chutam 0, 1, 2, 3 e votam no 1. */
function jogarAteOFim(mesa: ReturnType<typeof montarMesa>) {
  const sala = mesa.salas.buscar(mesa.codigo)!;
  mesa.salas.comecar(mesa.anfitriao, {});
  for (let rodada = 1; rodada <= sala.config.rodadas; rodada++) {
    mesa.jogadores.forEach((c, i) => mesa.salas.chutar(c, { texto: String(i) }));
    mesa.relogio.avancar(PAUSA_FIM_CHUTE_MS);
    mesa.jogadores.forEach((c, i) => mesa.salas.votar(c, { id: i === 0 ? 2 : 1 }));
    mesa.salas.revelarTrouxa(mesa.anfitriao, {});
    seguirDoTrouxa(mesa);
    if (sala.fase === "placar") avancar(mesa);
  }
  expect(sala.fase).toBe("fim");
  return sala;
}

describe("fim da partida e jogar de novo", () => {
  it("só o anfitrião joga de novo, e só no fim", () => {
    const mesa = montarMesa(4);
    expect(mesa.salas.jogarDeNovo(mesa.anfitriao, {})).toEqual({ ok: false, erro: ERROS.foraDeFase });
    jogarAteOFim(mesa);
    expect(mesa.salas.jogarDeNovo(mesa.jogadores[1]!, {})).toEqual({ ok: false, erro: ERROS.soAnfitriao });
  });

  it("jogar de novo volta ao lobby com pontos e prêmios zerados (FR-029)", () => {
    const mesa = montarMesa(4);
    const sala = jogarAteOFim(mesa);
    expect(sala.jogadores.some((j) => j.pontos > 0)).toBe(true);
    expect(mesa.salas.jogarDeNovo(mesa.anfitriao, {})).toEqual({ ok: true });
    expect(sala.fase).toBe("lobby");
    expect(sala.rodada).toBeNull();
    expect(sala.numeroRodada).toBe(0);
    for (const j of sala.jogadores) expect([j.pontos, j.vezesTrouxa, j.votosCertos]).toEqual([0, 0, 0]);
    expect(mesa.jogadores[2]!.ultimaFoto().fase).toBe("lobby");
  });

  it("depois de jogar de novo, a partida seguinte traz perguntas novas (FR-009a)", () => {
    const mesa = montarMesa(4, { rodadas: 3 }, bancoFalso(10));
    const sala = jogarAteOFim(mesa);
    const primeira = sala.perguntasDaPartida.map((p) => p.id);
    mesa.salas.jogarDeNovo(mesa.anfitriao, {});
    mesa.salas.comecar(mesa.anfitriao, {});
    const segunda = sala.perguntasDaPartida.map((p) => p.id);
    expect(segunda.filter((id) => primeira.includes(id))).toEqual([]);
  });

  it("no lobby depois do fim, novos amigos podem entrar e o anfitrião muda as opções", () => {
    const mesa = montarMesa(4);
    jogarAteOFim(mesa);
    mesa.salas.jogarDeNovo(mesa.anfitriao, {});
    expect(salasDe(mesa).entrarSala(novoCanal(), { codigo: mesa.codigo, apelido: "Nova", boneco: "menina" }).ok).toBe(true);
    expect(salasDe(mesa).configurar(mesa.anfitriao, { categoria: "gerais", rodadas: 10, criterio: "proporcao" })).toEqual({ ok: true });
  });
});

const salasDe = (mesa: ReturnType<typeof montarMesa>) => mesa.salas;

describe("categoria da sala (revisão)", () => {
  it("o sorteio só usa perguntas da categoria da sala", () => {
    const banco = [...bancoFalso(5), ...bancoFalso(10).map((p) => ({ ...p, id: `outra-${p.id}`, categoria: "outra" as never }))];
    const mesa = montarMesa(4, { rodadas: 5 }, banco);
    mesa.salas.comecar(mesa.anfitriao, {});
    const sala = mesa.salas.buscar(mesa.codigo)!;
    expect(sala.perguntasDaPartida.every((p) => p.categoria === "gerais")).toBe(true);
  });
});
