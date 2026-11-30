// Monta a "foto" que cada aparelho recebe: só o que ele pode ver agora.
// É o guardião do segredo (constituição, Princípio IV). Regras do que pode sair e quando:
// specs/001-partida-basica/contracts/mensagens.md, seção "O que nunca sai antes da hora".
//
// Função pura: recebe a sala, quem pediu e a hora, e devolve um objeto novo.
// Nunca devolve tokens nem referências para os objetos internos da sala.
import type { Foto, JogadorVisivel, Voce } from "../compartilhado/mensagens.ts";
import { MAX_JOGADORES, MIN_JOGADORES } from "../compartilhado/mensagens.ts";
import type { Sala } from "./salas.ts";

export function montarFoto(sala: Sala, token: string, agora: number): Foto {
  const jogador = sala.jogadores.find((j) => j.token === token) ?? null;
  const anfitriao = token === sala.anfitriaoToken;

  // Campos que todas as fases têm.
  const voce: Voce = { anfitriao, espectador: anfitriao && !jogador, id: jogador?.id ?? null };
  const jogadores: JogadorVisivel[] = sala.jogadores.map((j) => ({ id: j.id, apelido: j.apelido, boneco: j.boneco }));
  const base = { codigo: sala.codigo, config: { ...sala.config }, voce, jogadores };

  switch (sala.fase) {
    case "lobby": {
      // Começar exige de 4 a 16 jogadores; o anfitrião espectador não conta (FR-007).
      const total = sala.jogadores.length;
      return { ...base, fase: "lobby", podeComecar: total >= MIN_JOGADORES && total <= MAX_JOGADORES };
    }
    default:
      // As outras fases entram nas próximas etapas (tasks.md T028 e T039).
      void agora;
      throw new Error(`A foto da fase "${sala.fase}" ainda não existe.`);
  }
}
