// Ajudantes dos testes: conexões falsas, relógio falso e banco de perguntas fixo.
// Não é um arquivo de teste (não termina em .test.ts): só é importado por eles.
import type { Config, Foto, Pergunta } from "../compartilhado/mensagens.ts";
import { type Canal, Salas } from "../servidor/salas.ts";

/* ---------- Conexão falsa ---------- */

export interface CanalFalso extends Canal {
  recebidos: { evento: string; dados: unknown }[];
  ultimaFoto(): Foto;
}

let proximoCanal = 1;

export function novoCanal(): CanalFalso {
  const recebidos: { evento: string; dados: unknown }[] = [];
  return {
    id: `canal-${proximoCanal++}`,
    recebidos,
    emit(evento: string, ...dados: unknown[]) {
      recebidos.push({ evento, dados: dados[0] });
      return true;
    },
    ultimaFoto() {
      const ultima = recebidos.filter((r) => r.evento === "estado").at(-1);
      if (!ultima) throw new Error("Nenhuma foto recebida");
      return ultima.dados as Foto;
    },
  };
}

/* ---------- Relógio falso ---------- */

/** Faz o tempo andar só quando o teste manda, disparando os alarmes vencidos. */
export class RelogioFalso {
  agora = 1_000_000;
  #alarmes: { quando: number; acao: () => void; ativo: boolean }[] = [];

  ler = (): number => this.agora;

  agendar = (ms: number, acao: () => void): (() => void) => {
    const alarme = { quando: this.agora + ms, acao, ativo: true };
    this.#alarmes.push(alarme);
    return () => {
      alarme.ativo = false;
    };
  };

  avancar(ms: number): void {
    const fim = this.agora + ms;
    for (;;) {
      const proximo = this.#alarmes
        .filter((a) => a.ativo && a.quando <= fim)
        .sort((a, b) => a.quando - b.quando)[0];
      if (!proximo) break;
      this.agora = proximo.quando;
      proximo.ativo = false;
      proximo.acao();
    }
    this.agora = fim;
  }

  /** Quantos alarmes ainda vão disparar (para conferir que nada ficou pendurado). */
  pendentes(): number {
    return this.#alarmes.filter((a) => a.ativo).length;
  }
}

/* ---------- Banco de perguntas fixo ---------- */

export function bancoFalso(n = 20, extra: Partial<Pergunta> = {}): Pergunta[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `p${i + 1}`,
    texto: `Pergunta ${i + 1}?`,
    unidade: "coisas",
    certa: 707707,
    ano: false,
    categoria: "gerais" as const,
    fonte: "https://exemplo.org",
    ...extra,
  }));
}

/* ---------- Sala pronta para jogar ---------- */

export const configPadrao = (extra: Partial<Config> = {}): Config => ({
  categoria: "gerais",
  rodadas: 3,
  criterio: "diferenca",
  anfitriaoJoga: true,
  ...extra,
});

export interface Mesa {
  salas: Salas;
  relogio: RelogioFalso;
  codigo: string;
  /** Conexão do anfitrião (que é o jogador 1, se ele joga). */
  anfitriao: CanalFalso;
  /** Conexões dos jogadores, na ordem dos ids: jogadores[0] tem id 1. */
  jogadores: CanalFalso[];
}

/** O anfitrião toca em "seguir" na fase em que a sala está, como faz a tela. */
export function avancar(mesa: Mesa) {
  const fase = mesa.salas.buscar(mesa.codigo)!.fase;
  return mesa.salas.avancar(mesa.anfitriao, { de: fase });
}

/**
 * Cria uma sala com `total` jogadores no lobby.
 * Se o anfitrião só assiste, ele não entra em `jogadores`.
 */
export function montarMesa(total = 4, extra: Partial<Config> = {}, banco = bancoFalso()): Mesa {
  const relogio = new RelogioFalso();
  const salas = new Salas({ agora: relogio.ler, agendar: relogio.agendar, banco });
  const config = configPadrao(extra);
  const anfitriao = novoCanal();
  const criada = salas.criarSala(anfitriao, { config, apelido: "J1", boneco: "menina" });
  if (!criada.ok) throw new Error(criada.erro);

  const jogadores = config.anfitriaoJoga ? [anfitriao] : [];
  while (jogadores.length < total) {
    const canal = novoCanal();
    const r = salas.entrarSala(canal, { codigo: criada.codigo, apelido: `J${jogadores.length + 1}`, boneco: "menino" });
    if (!r.ok) throw new Error(r.erro);
    jogadores.push(canal);
  }
  return { salas, relogio, codigo: criada.codigo, anfitriao, jogadores };
}
