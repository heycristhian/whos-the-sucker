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

/** Todos os desenhos prontos, aprovados ou não (a vitrine mostra todos; o jogo só os de BONECOS). */
export const RASCUNHOS: Record<string, Desenho & { nome: string }> = {
  menina: { nome: "Menina", desenho: Menina },
  menino: { nome: "Menino", desenho: Menino },
  esponjoso: { nome: "Esponjoso", desenho: Esponjoso, rostoProprio: true, olhoY: 28, olhoDx: 9 },
  estrelao: { nome: "Estrelão", desenho: Estrelao, rostoProprio: true, olhoY: 30, olhoDx: 6, bocaDy: -1 },
  picadoido: { nome: "Pica-Doido", desenho: PicaDoido, olhoY: 26, olhoDx: 7, bocaDy: 6 },
  seurosquinha: { nome: "Seu Rosquinha", desenho: SeuRosquinha, olhoY: 30 },
  ograo: { nome: "Ogrão", desenho: Ograo },
  caomedroso: { nome: "Cão Medroso", desenho: CaoMedroso, olhoY: 25, bocaDy: 3 },
  meninodobarril: { nome: "Menino do Barril", desenho: MeninoDoBarril, olhoY: 33 },
  seualuguel: { nome: "Seu Aluguel", desenho: SeuAluguel, bocaDy: 3 },
  dentucinha: { nome: "Dentucinha", desenho: Dentucinha },
  cincofios: { nome: "Cinco-Fios", desenho: CincoFios },
  mestreorelha: { nome: "Mestre Orelha", desenho: MestreOrelha },
  lorderespirador: { nome: "Lorde Respirador", desenho: LordeRespirador, olhos: "nenhum", bocaDy: -2 },
  pilula: { nome: "Pílula", desenho: Pilula, rostoProprio: true, olhos: "um", olhoY: 29, bocaDy: 1 },
  morcegao: { nome: "Morcegão", desenho: Morcegao, olhos: "nenhum", bocaDy: 1 },
};

/** Os desenhos que o jogo usa, pelo id do personagem. */
export const DESENHOS: Record<Boneco, Desenho> = RASCUNHOS as Record<Boneco, Desenho>;
