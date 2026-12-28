// Como cada personagem se encaixa no boneco (parte 5, research.md §9).
// O boneco desenha o rosto na cor da situação, os olhos, a boca e o suor. O personagem traz só o
// que o diferencia, em camadas, e diz onde ficam os olhos e a boca se não for no lugar de sempre.
import type { Component } from "svelte";

/** Camadas do desenho, de trás para a frente. */
export type Camada =
  | "atras" // atrás do rosto: orelhas, topete, capacete
  | "rosto" // formato próprio do rosto (só se `rostoProprio`), na cor da situação
  | "frente" // sobre o rosto, antes dos olhos: cabelo, chapéu, máscara, olhos grandes
  | "cima"; // sobre os olhos e a boca: dentes, bico, bigode, lentes

export interface Desenho {
  /** Componente que desenha uma camada por vez (prop `camada`). */
  desenho: Component<{ camada: Camada }>;
  /** Desenha o próprio formato de rosto na camada "rosto" (senão, o círculo de sempre). */
  rostoProprio?: boolean;
  /** Olhos: "par" no lugar de sempre (ou deslocados), "um" no centro, ou "nenhum" (o desenho faz). */
  olhos?: "par" | "um" | "nenhum";
  /** Altura dos olhos (padrão 32) e distância do centro (padrão 8). */
  olhoY?: number;
  olhoDx?: number;
  /** Quanto descer (ou subir, negativo) a boca em relação ao lugar de sempre. */
  bocaDy?: number;
}
