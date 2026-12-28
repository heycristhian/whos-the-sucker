// Desenho de cada personagem (parte 5, research.md §9 e §10). Os nomes ficam em
// compartilhado/mensagens.ts (PERSONAGENS), que o servidor também usa.
import type { Boneco } from "../../../compartilhado/mensagens.ts";
import type { Desenho } from "./tipos.ts";
import CaoMedroso from "./CaoMedroso.svelte";
import CincoFios from "./CincoFios.svelte";
import Dentucinha from "./Dentucinha.svelte";
import Esponjoso from "./Esponjoso.svelte";
import Estrelao from "./Estrelao.svelte";
import LordeRespirador from "./LordeRespirador.svelte";
import Menina from "./Menina.svelte";
import Menino from "./Menino.svelte";
import MeninoDoBarril from "./MeninoDoBarril.svelte";
import MestreOrelha from "./MestreOrelha.svelte";
import Morcegao from "./Morcegao.svelte";
import Ograo from "./Ograo.svelte";
import PicaDoido from "./PicaDoido.svelte";
import Pilula from "./Pilula.svelte";
import SeuAluguel from "./SeuAluguel.svelte";
import SeuRosquinha from "./SeuRosquinha.svelte";

/** O desenho de cada personagem, pelo id (os nomes vêm de PERSONAGENS). */
export const DESENHOS: Record<Boneco, Desenho> = {
  menina: { desenho: Menina },
  menino: { desenho: Menino },
  esponjoso: { desenho: Esponjoso, rostoProprio: true, olhoY: 28, olhoDx: 9 },
  estrelao: { desenho: Estrelao, rostoProprio: true, olhoY: 30, olhoDx: 6, bocaDy: -1 },
  picadoido: { desenho: PicaDoido, olhoY: 26, olhoDx: 7, bocaDy: 6 },
  seurosquinha: { desenho: SeuRosquinha, olhoY: 30 },
  ograo: { desenho: Ograo },
  caomedroso: { desenho: CaoMedroso, olhoY: 25, bocaDy: 3 },
  meninodobarril: { desenho: MeninoDoBarril, olhoY: 33 },
  seualuguel: { desenho: SeuAluguel, bocaDy: 3 },
  dentucinha: { desenho: Dentucinha },
  cincofios: { desenho: CincoFios },
  mestreorelha: { desenho: MestreOrelha },
  lorderespirador: { desenho: LordeRespirador, olhos: "nenhum", bocaDy: -2 },
  pilula: { desenho: Pilula, rostoProprio: true, olhos: "um", olhoY: 29, bocaDy: 1 },
  morcegao: { desenho: Morcegao, olhos: "nenhum", bocaDy: 1 },
};

