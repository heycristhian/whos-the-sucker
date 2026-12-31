// Como números e nomes aparecem na tela (FR-008a, data-model.md "Exibição de números").
import type { Criterio, Foto, JogadorVisivel, LinhaPlacar, PerguntaVisivel } from "../../compartilhado/mensagens.ts";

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
 * Quanto o chute errou, na mesma conta que ordena a tela dos chutes (parte 12, research.md §3):
 * "faltou 71", "passou 129", "3 anos antes", "1,8× maior", "na mosca!".
 */
export function descreverErro(chute: number, certa: number, criterioAplicado: Criterio, ano = false): string {
  if (chute === certa) return "na mosca!";
  const menor = chute < certa;
  if (criterioAplicado === "proporcao") {
    if (chute <= 0) return "longe demais"; // não existe proporção: é o mais longe possível
    const vezes = Math.max(chute / certa, certa / chute);
    if (vezes < 1.01) return "quase na mosca"; // senão apareceria "1× menor"
    const casas = vezes < 2 ? 2 : vezes < 100 ? 1 : 0;
    return `${vezes.toLocaleString("pt-BR", { maximumFractionDigits: casas })}× ${menor ? "menor" : "maior"}`;
  }
  const quanto = Number(Math.abs(chute - certa).toFixed(9)); // 4,6 − 4,5 = 0,1, como nas regras
  if (quanto === 0) return "quase na mosca";
  if (ano) return `${numero(quanto)} ${quanto < 2 ? "ano" : "anos"} ${menor ? "antes" : "depois"}`;
  return `${menor ? "faltou" : "passou"} ${numero(quanto)}`;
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
