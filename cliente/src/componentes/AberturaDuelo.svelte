<!--
  Abertura do duelo em tela cheia (FR-017): tarjas de cinema, "EMPATE!", o lugar em disputa,
  os duelistas entrando de lados opostos com "VS" e a bomba caindo.
  Um toque esconde a cena só neste aparelho: o duelo começa para todos ao mesmo tempo,
  quando o servidor muda a etapa (research.md §8). Referência visual: prototipo/jogo.css.
-->
<script lang="ts">
  import { onDestroy } from "svelte";
  import type { JogadorVisivel } from "../../../compartilhado/mensagens.ts";
  import { tocarEfeito } from "../som.svelte.ts";
  import Boneco from "./Boneco.svelte";

  interface Props {
    lugar: number;
    duelistas: JogadorVisivel[];
    voceId: number | null;
    aoPular: () => void;
  }

  let { lugar, duelistas, voceId, aoPular }: Props = $props();

  // O efeito vive com a cena: pular a abertura (a cena some) corta o som (parte 4, FR-014).
  onDestroy(tocarEfeito("abertura"));
</script>

<div
  class="cena"
  role="button"
  tabindex="0"
  aria-label="Pular a abertura do duelo"
  onclick={aoPular}
  onkeydown={(e) => ["Enter", " ", "Escape"].includes(e.key) && aoPular()}
>
  <p class="titulo">EMPATE!</p>
  <p class="valendo">Valendo o {lugar}º lugar</p>
  <div class="arena">
    {#each duelistas as duelista, i (duelista.id)}
      {#if i > 0}<span class="versus">VS</span>{/if}
      <div class="lutador" class:direita={i % 2 === 1}>
        <Boneco tipo={duelista.boneco} cor="laranja" expressao="seria" tamanho={duelistas.length > 3 ? 64 : 90} />
        <span class="nome">{duelista.id === voceId ? "Você" : duelista.apelido}</span>
      </div>
    {/each}
  </div>
  <p class="bomba-caindo" aria-hidden="true">💣</p>
  <p class="chamada">DUELO DA BOMBA</p>
  <small>Toque para pular</small>
</div>

<style>
  .cena {
    position: fixed;
    inset: 0;
    z-index: 10;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 16px;
    overflow: hidden;
    color: var(--branco);
    background: radial-gradient(circle, #4a2a8a 0%, #1b1330 70%);
    animation: escurecer .4s ease-out;
  }
  /* Tarjas de cinema */
  .cena::before, .cena::after { content: ""; position: absolute; left: 0; right: 0; height: 8vh; background: #000; animation: tarja .6s ease-out; }
  .cena::before { top: 0; }
  .cena::after { bottom: 0; }
  .titulo, .chamada { font-family: var(--titulo); -webkit-text-stroke: 8px var(--traco); paint-order: stroke fill; }
  .titulo { font-size: clamp(3.5rem, 18vw, 6rem); color: var(--amarelo); animation: carimbar .5s .3s cubic-bezier(.2, 1.6, .4, 1) backwards; }
  .valendo { font-size: 1.3rem; font-weight: 700; animation: surgir .4s 1s backwards; }
  .arena { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; }
  .lutador { display: flex; flex-direction: column; align-items: center; animation: da-esquerda .6s 1.5s cubic-bezier(.2, 1.4, .4, 1) backwards; }
  .lutador.direita { animation-name: da-direita; }
  .nome { color: var(--traco); font-size: 1rem; }
  .versus { font: 2.6rem var(--titulo); color: var(--rosa); animation: carimbar .4s 2.2s backwards; }
  .bomba-caindo { font-size: 4rem; animation: cair .8s 2.7s cubic-bezier(.3, 1.5, .5, 1) backwards, sacudir .3s 3.5s linear infinite; }
  .chamada { font-size: 2.2rem; color: var(--rosa); animation: carimbar .5s 3.4s backwards; }
  small { position: absolute; bottom: calc(8vh + 12px); left: 0; right: 0; opacity: .7; }

  @keyframes escurecer { from { opacity: 0; } }
  @keyframes tarja { from { height: 0; } }
  @keyframes carimbar { from { opacity: 0; transform: scale(4) rotate(-12deg); } }
  @keyframes surgir { from { opacity: 0; transform: translateY(12px); } }
  @keyframes da-esquerda { from { opacity: 0; transform: translateX(-100vw); } }
  @keyframes da-direita { from { opacity: 0; transform: translateX(100vw); } }
  @keyframes cair { from { opacity: 0; transform: translateY(-100vh); } }
  @keyframes sacudir { 25% { transform: rotate(-8deg); } 75% { transform: rotate(8deg); } }

  /* Movimento reduzido: tudo aparece de uma vez, sem voar nem tremer. */
  @media (prefers-reduced-motion: reduce) {
    .cena *, .cena::before, .cena::after { animation: surgir .3s ease-out backwards !important; }
  }
</style>
