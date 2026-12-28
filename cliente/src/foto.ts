// Prepara a foto do jogador no próprio aparelho, antes de enviar (parte 5, research.md §3).
// Recorta o maior quadrado do centro, deixa em pé e diminui para 256 × 256, em JPEG. Os navegadores
// atuais já aplicam a orientação gravada pela câmera ao desenhar a imagem, então ela sai em pé.
import { LADO_FOTO, MAX_FOTO_BYTES } from "../../compartilhado/mensagens.ts";

export const ERRO_FOTO = "Não deu para usar essa foto. Tente outra.";

/** Qualidades tentadas, da melhor para a menor, até caber no tamanho máximo. */
const QUALIDADES = [0.8, 0.65, 0.5, 0.35];

export async function prepararFoto(arquivo: Blob): Promise<Blob> {
  const imagem = await abrir(arquivo);
  const largura = imagem.naturalWidth;
  const altura = imagem.naturalHeight;
  if (!largura || !altura) throw new Error(ERRO_FOTO);
  const lado = Math.min(largura, altura);

  const tela = document.createElement("canvas");
  tela.width = LADO_FOTO;
  tela.height = LADO_FOTO;
  const pincel = tela.getContext("2d");
  if (!pincel) throw new Error(ERRO_FOTO);
  // Fundo branco: imagem com transparência não vira preto no JPEG.
  pincel.fillStyle = "#fff";
  pincel.fillRect(0, 0, LADO_FOTO, LADO_FOTO);
  pincel.imageSmoothingQuality = "high";
  pincel.drawImage(imagem, (largura - lado) / 2, (altura - lado) / 2, lado, lado, 0, 0, LADO_FOTO, LADO_FOTO);

  for (const qualidade of QUALIDADES) {
    const jpeg = await new Promise<Blob | null>((pronto) => tela.toBlob(pronto, "image/jpeg", qualidade));
    if (jpeg && jpeg.size <= MAX_FOTO_BYTES) return jpeg;
  }
  throw new Error(ERRO_FOTO);
}

/** Abre o arquivo como imagem do navegador; falha se não for uma imagem que ele saiba abrir. */
async function abrir(arquivo: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(arquivo);
  try {
    const imagem = new Image();
    imagem.src = url;
    await imagem.decode();
    return imagem;
  } catch {
    throw new Error(ERRO_FOTO);
  } finally {
    // A imagem já foi decodificada: o endereço temporário não é mais preciso.
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
