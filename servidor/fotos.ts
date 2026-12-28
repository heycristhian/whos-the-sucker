// Foto válida (parte 5, data-model.md: "Foto válida"; research.md §2).
// Função pura: confere que os bytes recebidos são um JPEG quadrado e pequeno, sem decodificar a
// imagem. Assim ninguém usa a foto para mandar outra coisa nem para pesar a sala dos outros.
import { LADO_FOTO, MAX_FOTO_BYTES } from "../compartilhado/mensagens.ts";

/** Menor lado aceito: menos que isso não é uma foto de verdade. */
const LADO_MINIMO = 16;

/** Devolve os bytes da foto se ela for válida, ou null. */
export function lerFoto(valor: unknown): Uint8Array | null {
  let bytes: Uint8Array;
  if (valor instanceof Uint8Array) bytes = valor;
  else if (valor instanceof ArrayBuffer) bytes = new Uint8Array(valor);
  else return null;
  if (bytes.length === 0 || bytes.length > MAX_FOTO_BYTES) return null;
  // Assinatura do JPEG: início da imagem (FF D8) seguido de um marcador (FF).
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return null;
  const tamanho = ladoDoQuadro(bytes);
  if (tamanho === null) return null;
  const { largura, altura } = tamanho;
  if (largura !== altura || largura < LADO_MINIMO || largura > LADO_FOTO) return null;
  // Cópia própria: o servidor não guarda referência a um buffer que veio da rede.
  return Uint8Array.from(bytes);
}

/** Largura e altura do cabeçalho de quadro (SOF0, SOF1 ou SOF2), ou null se não houver. */
function ladoDoQuadro(bytes: Uint8Array): { largura: number; altura: number } | null {
  let i = 2;
  while (i + 4 <= bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marcador = bytes[i + 1]!;
    // Preenchimento entre segmentos: vários FF seguidos.
    if (marcador === 0xff) {
      i += 1;
      continue;
    }
    // Início dos dados da imagem: não houve quadro antes.
    if (marcador === 0xda || marcador === 0xd9) return null;
    const comprimento = (bytes[i + 2]! << 8) | bytes[i + 3]!;
    if (comprimento < 2) return null;
    if (marcador >= 0xc0 && marcador <= 0xc2) {
      if (i + 9 > bytes.length) return null;
      const altura = (bytes[i + 5]! << 8) | bytes[i + 6]!;
      const largura = (bytes[i + 7]! << 8) | bytes[i + 8]!;
      return { largura, altura };
    }
    i += 2 + comprimento;
  }
  return null;
}
