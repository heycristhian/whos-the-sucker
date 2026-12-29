// Qual música deve tocar agora, a partir da foto que o aparelho já tem (parte 4).
// Puro: sem Svelte e sem áudio, para ser testado como as regras do servidor.
// O som nunca usa nada além da foto, então não pode entregar segredo (FR-021, Princípio IV).
import { DURACAO_CHUTE_MS, type Foto } from "../../compartilhado/mensagens.ts";

/**
 * A música da situação atual (data-model.md, "Trilha"). A do duelo não tem nenhum dado de tempo:
 * sem isso, ela não tem como mudar perto da explosão (FR-019, research.md §6).
 */
export type Trilha =
  | { musica: "nenhuma" }
  | { musica: "chute"; restanteMs: number; recebidaEm: number }
  | { musica: "duelo" }
  | { musica: "fundo" }; // parte 6: leve, onde não há tensão; sem dado nenhum (FR-013)

const NENHUMA: Trilha = { musica: "nenhuma" };
const FUNDO: Trilha = { musica: "fundo" };

/**
 * Regras em ordem (specs/006-som-mais-cheio/contracts/som.md, research.md §3):
 * sem foto ou sem conexão, nada; sala pausada, o fundo; chute com o tempo correndo, a música do
 * chute, e chute encerrado, nada; duelo com a bomba acesa, a música do duelo, e o resto do duelo,
 * nada; lobby, votação, revelação, cena do trouxa, placar e fim, o fundo.
 * `recebidaEm` é o instante (relógio do aparelho) em que a foto chegou, para descontar o tempo
 * passado desde então, como faz o cronômetro da tela.
 */
export function trilhaDaFoto(foto: Foto | null, conectado: boolean, recebidaEm: number): Trilha {
  if (!foto || !conectado) return NENHUMA;
  if (foto.pausa) return FUNDO;
  if (foto.fase === "chute") {
    if (foto.encerramento || foto.restanteMs <= 0) return NENHUMA;
    return { musica: "chute", restanteMs: foto.restanteMs, recebidaEm };
  }
  if (foto.fase === "duelo") return foto.etapa === "pergunta" && !foto.bombaParada ? { musica: "duelo" } : NENHUMA;
  return FUNDO;
}

/** Quanto a música do chute está tensa (data-model.md, `tensaoDoChute`). */
export interface Tensao {
  intervaloMs: number; // entre uma batida e a próxima
  semitons: number; // quanto o tom subiu
  volume: number; // relativo à música
  tiqueTaque: boolean; // últimos 10 s
  alarme: boolean; // últimos 5 s
}

/** A música acelera, sobe de tom e de volume conforme o tempo acaba (FR-011, FR-012). */
export function tensaoDoChute(restanteMs: number): Tensao {
  const restante = Math.min(Math.max(restanteMs, 0), DURACAO_CHUTE_MS);
  const t = 1 - restante / DURACAO_CHUTE_MS; // 0 no começo, 1 no fim
  return {
    intervaloMs: 520 - 340 * t,
    semitons: Math.min(8, Math.floor(8 * t)),
    volume: 0.25 + 0.15 * t,
    tiqueTaque: restante <= 10_000,
    alarme: restante <= 5_000,
  };
}
