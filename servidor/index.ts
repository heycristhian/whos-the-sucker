// Sobe o jogo: um único servidor HTTP que entrega as telas e o tempo real (research.md §4).
//   npm run dev   → telas pelo Vite, com recarga automática
//   npm start     → telas já compiladas em dist/ (argumento --producao)
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { networkInterfaces } from "node:os";
import { fileURLToPath } from "node:url";
import { Server } from "socket.io";
import type { ClienteParaServidor, ServidorParaCliente } from "../compartilhado/mensagens.ts";
import { Salas } from "./salas.ts";

const producao = process.argv.includes("--producao");
const porta = Number(process.env.PORT) || 3000;
const raiz = fileURLToPath(new URL("../", import.meta.url));

type Tratador = (req: IncomingMessage, res: ServerResponse) => void;

const http = createServer();

function naoEncontrado(res: ServerResponse): void {
  res.statusCode = 404;
  res.end("Não encontrado");
}

let tratarPagina: Tratador;
if (producao) {
  const { default: sirv } = await import("sirv");
  const servir = sirv(`${raiz}dist`, { single: true, gzip: true });
  tratarPagina = (req, res) => servir(req, res, () => naoEncontrado(res));
} else {
  const { createServer: criarVite } = await import("vite");
  const vite = await criarVite({
    configFile: `${raiz}vite.config.ts`,
    // Lê a configuração direto pelo Node, sem gravar arquivo temporário
    // (o arquivo temporário fazia o modo de vigiar reiniciar o servidor sem parar).
    configLoader: "native",
    appType: "spa",
    // O Vite usa o mesmo servidor HTTP, inclusive para a recarga automática.
    server: { middlewareMode: true, ws: { server: http } },
  });
  tratarPagina = (req, res) => vite.middlewares(req, res, () => naoEncontrado(res));
}
http.on("request", tratarPagina);

const io = new Server<ClienteParaServidor, ServidorParaCliente>(http, {
  // Não derruba conexões que não são do Socket.IO (a recarga automática do Vite).
  destroyUpgrade: false,
  // Celular que perde o sinal de repente não avisa: o servidor só percebe quando a conexão
  // para de responder. O padrão (25 s + 20 s) faria a queda demorar até 45 s para aparecer;
  // assim leva no máximo 10 s, e os 15 s de tolerância começam logo (parte 2, research.md §2).
  pingInterval: 5_000,
  pingTimeout: 5_000,
});
const salas = new Salas();
io.on("connection", (socket) => salas.atender(socket));

// A cada minuto, apaga as salas paradas há 1 hora (FR-006a).
setInterval(() => salas.limparParadas(), 60_000).unref();

/** Endereços IPv4 desta máquina na rede local, para abrir nos celulares. */
function enderecosNaRede(): string[] {
  return Object.values(networkInterfaces())
    .flat()
    .filter((rede) => rede && rede.family === "IPv4" && !rede.internal)
    .map((rede) => rede!.address);
}

// Ao reiniciar no desenvolvimento, o processo anterior pode ainda estar soltando a porta:
// tenta de novo algumas vezes antes de desistir.
let tentativas = 0;
http.on("error", (erro: NodeJS.ErrnoException) => {
  if (erro.code === "EADDRINUSE" && tentativas < 20) {
    tentativas += 1;
    setTimeout(() => http.listen(porta), 250);
    return;
  }
  if (erro.code === "EADDRINUSE") {
    console.error(`A porta ${porta} está ocupada. Feche o outro servidor ou use outra porta (PORT=3001).`);
    process.exit(1);
  }
  throw erro;
});

http.on("listening", () => {
  console.log(`\nQuem é o trouxa? ${producao ? "(produção)" : "(desenvolvimento)"}`);
  console.log(`  Neste computador: http://localhost:${porta}`);
  for (const ip of enderecosNaRede()) console.log(`  Na rede (celulares): http://${ip}:${porta}`);
  console.log("");
});

http.listen(porta);
