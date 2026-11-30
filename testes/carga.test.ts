// Teste de carga (tasks.md T047, SC-008 e SC-003): 10 salas de 16 jogadores jogando ao mesmo tempo,
// com conexões de verdade pelo Socket.IO. Cada mudança precisa chegar a todos em até 1 segundo.
import { createServer, type Server as ServidorHttp } from "node:http";
import type { AddressInfo } from "node:net";
import { Server } from "socket.io";
import { io as conectar, type Socket } from "socket.io-client";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ClienteParaServidor, Foto, ServidorParaCliente } from "../compartilhado/mensagens.ts";
import { Salas } from "../servidor/salas.ts";

const SALAS = 10;
const JOGADORES = 16;
const LIMITE_MS = 1000;

type Cliente = Socket<ServidorParaCliente, ClienteParaServidor>;

let http: ServidorHttp;
let servidor: Server<ClienteParaServidor, ServidorParaCliente>;
let salas: Salas;
let endereco: string;
const clientes: Cliente[] = [];

beforeAll(async () => {
  http = createServer();
  servidor = new Server(http);
  salas = new Salas();
  servidor.on("connection", (socket) => salas.atender(socket));
  await new Promise<void>((pronto) => http.listen(0, "127.0.0.1", pronto));
  endereco = `http://127.0.0.1:${(http.address() as AddressInfo).port}`;
});

afterAll(async () => {
  for (const c of clientes) c.close();
  for (const sala of [...salas.salas.values()]) salas.encerrar(sala); // para os cronômetros
  await new Promise<void>((pronto) => servidor.close(() => pronto()));
});

/** Abre uma conexão e guarda a última foto recebida. */
async function novoCliente() {
  const socket: Cliente = conectar(endereco, { transports: ["websocket"], forceNew: true });
  clientes.push(socket);
  const estado = { foto: null as Foto | null };
  socket.on("estado", (foto) => (estado.foto = foto));
  await new Promise<void>((pronto) => socket.once("connect", () => pronto()));
  return { socket, estado };
}

/** Espera até a condição valer para a foto do cliente e devolve quando aconteceu. */
function quando(cliente: Awaited<ReturnType<typeof novoCliente>>, condicao: (foto: Foto) => boolean): Promise<number> {
  return new Promise((pronto) => {
    if (cliente.estado.foto && condicao(cliente.estado.foto)) return pronto(performance.now());
    const ouvir = (foto: Foto) => {
      if (!condicao(foto)) return;
      cliente.socket.off("estado", ouvir);
      pronto(performance.now());
    };
    cliente.socket.on("estado", ouvir);
  });
}

describe("carga: 10 salas de 16 jogadores ao mesmo tempo", () => {
  const mesas: Awaited<ReturnType<typeof novoCliente>>[][] = [];

  it("monta as salas (160 conexões)", async () => {
    for (let s = 0; s < SALAS; s++) {
      const anfitriao = await novoCliente();
      const criada = await anfitriao.socket.emitWithAck("criarSala", {
        config: { categoria: "gerais", rodadas: 5, criterio: "diferenca", anfitriaoJoga: true },
        apelido: `A${s}`,
        boneco: "menina",
      });
      if (!criada.ok) throw new Error(criada.erro);
      const mesa = [anfitriao];
      await Promise.all(
        Array.from({ length: JOGADORES - 1 }, async (_, i) => {
          const cliente = await novoCliente();
          const r = await cliente.socket.emitWithAck("entrarSala", { codigo: criada.codigo, apelido: `J${i}`, boneco: "menino" });
          if (!r.ok) throw new Error(r.erro);
          mesa.push(cliente);
        }),
      );
      mesas.push(mesa);
    }
    expect(clientes).toHaveLength(SALAS * JOGADORES);
    expect(salas.salas.size).toBe(SALAS);
  }, 30_000);

  it("começar chega a todos os 160 em até 1 s", async () => {
    const inicio = performance.now();
    const chegadas = mesas.flatMap((mesa) => mesa.map((c) => quando(c, (f) => f.fase === "chute")));
    await Promise.all(mesas.map((mesa) => mesa[0]!.socket.emitWithAck("comecar", {})));
    const pior = Math.max(...(await Promise.all(chegadas))) - inicio;
    console.log(`começar: o último dos 160 recebeu em ${pior.toFixed(0)} ms`);
    expect(pior).toBeLessThan(LIMITE_MS);
  });

  it("160 chutes ao mesmo tempo: o fim do chute chega a todos em até 1 s", async () => {
    const inicio = performance.now();
    const chegadas = mesas.flatMap((mesa) =>
      mesa.map((c) => quando(c, (f) => f.fase === "chute" && f.encerramento === "todos")));
    const respostas = await Promise.all(
      mesas.flatMap((mesa) => mesa.map((c, i) => c.socket.emitWithAck("chutar", { texto: String(i * 10) }))),
    );
    expect(respostas.every((r) => r.ok)).toBe(true);
    const pior = Math.max(...(await Promise.all(chegadas))) - inicio;
    console.log(`chutes: o último dos 160 viu o fim do chute em ${pior.toFixed(0)} ms`);
    expect(pior).toBeLessThan(LIMITE_MS);
  });

  it("cada sala só recebe a própria partida", () => {
    const codigos = mesas.map((mesa) => new Set(mesa.map((c) => c.estado.foto?.codigo)));
    for (const conjunto of codigos) expect(conjunto.size).toBe(1);
    expect(new Set(codigos.map((c) => [...c][0])).size).toBe(SALAS);
  });
});
