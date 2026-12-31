// Como números e nomes aparecem na tela (FR-008a, data-model.md "Exibição de números").
import type { Foto, JogadorVisivel, LinhaPlacar, PerguntaVisivel } from "../../compartilhado/mensagens.ts";

/** Número no formato brasileiro: 1.500 · 4,5 · 2,725. Anos ficam sem ponto: 1969. */
export function numero(valor: number, ano = false): string {
  if (ano) return String(valor);
  // Até 15 casas, o mesmo limite de dígitos do chute: dois chutes diferentes nunca aparecem iguais.
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: 15 });
}

/** Número com a unidade da pergunta: "206 ossos", "1969". */
export function comUnidade(valor: number, pergunta: PerguntaVisivel): string {
  const texto = numero(valor, pergunta.ano);
  return pergunta.unidade ? `${texto} ${pergunta.unidade}` : texto;
}

/** O jogador com esse id, ou um substituto se ele não estiver mais na foto. */
export function jogadorDe(foto: Foto, id: number): JogadorVisivel {
  return foto.jogadores.find((j) => j.id === id) ?? { id, apelido: "?", boneco: "menino", situacao: "fora", foto: null };
}

/** Apelido para mostrar: "Você" quando é a própria pessoa. */
export function nomeDe(foto: Foto, id: number): string {
  return id === foto.voce.id ? "Você" : jogadorDe(foto, id).apelido;
}

/**
 * Texto de um cartão do placar (parte 11): o chute, o selo verde com o ganho da rodada e os selos
 * cinza com cada parcela, que somam o verde. Na parcela, o motivo vem antes e os pontos no fim
 * ("2º mais perto +2"), para os números não ficarem colados. O número grande é o total da partida.
 */
export function descreverLinha(linha: LinhaPlacar, ano = false): { chute: string; ganho: string; pontuou: boolean; motivos: { texto: string; pontos: string }[] } {
  const ganhou = linha.motivos.reduce((soma, m) => soma + m.pontos, 0);
  return {
    chute: linha.chute === null ? "não chutou" : `chutou ${numero(linha.chute, ano)}`,
    ganho: `+${ganhou} nesta rodada`,
    pontuou: ganhou > 0,
    motivos: linha.motivos.map((m) => ({ texto: m.texto, pontos: `+${m.pontos}` })),
  };
}
