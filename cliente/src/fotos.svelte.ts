// Fotos dos jogadores da sala atual (parte 5, data-model.md: "Estado no cliente").
// Chegam à parte, uma vez cada (evento fotoJogador). Cada uma vira um endereço local de imagem
// (URL de objeto), revogado quando a foto é trocada, removida ou quando o aparelho deixa a sala.
import type { Imagem } from "../../compartilhado/mensagens.ts";

interface FotoGuardada {
  versao: number;
  url: string;
}

/** id do jogador → foto. As telas leem pelo Avatar. */
export const fotos: Record<number, FotoGuardada> = $state({});

let salaDasFotos: string | null = null;

/** Recebeu uma foto nova (ou a remoção, com imagem null) de um jogador desta sala. */
export function receberFoto(id: number, versao: number, imagem: Imagem | null): void {
  const anterior = fotos[id];
  if (anterior && anterior.versao > versao) return; // chegou atrasada: já há uma mais nova
  if (anterior) URL.revokeObjectURL(anterior.url);
  if (imagem) fotos[id] = { versao, url: urlDeImagem(imagem) };
  else delete fotos[id];
}

/** Endereço local de uma imagem recebida do servidor (no navegador, ela chega como ArrayBuffer). */
export function urlDeImagem(imagem: Imagem): string {
  return URL.createObjectURL(new Blob([imagem as BlobPart], { type: "image/jpeg" }));
}

/** A sala mudou (ou o aparelho saiu dela): as fotos da sala anterior deixam de existir aqui. */
export function trocarDeSala(codigo: string | null): void {
  if (codigo === salaDasFotos) return;
  salaDasFotos = codigo;
  for (const [id, foto] of Object.entries(fotos)) {
    URL.revokeObjectURL(foto.url);
    delete fotos[Number(id)];
  }
}

/** Endereço da foto do jogador, se o aparelho já tem a versão que o estado anuncia. */
export function urlDaFoto(id: number, versao: number | null): string | null {
  if (versao === null) return null;
  const foto = fotos[id];
  return foto && foto.versao === versao ? foto.url : null;
}
