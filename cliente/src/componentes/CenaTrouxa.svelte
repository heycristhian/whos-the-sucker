<!--
  Cena do trouxa em tela cheia (FR-018): escuro, holofote e o trouxa caindo com chapéu de burro.
  Dura cerca de 4,5 s e some com um toque. Tem um efeito de "fracasso" (parte 4), que para junto com a cena.
-->
<script lang="ts">
  import { onDestroy } from "svelte";
  import type { JogadorVisivel } from "../../../compartilhado/mensagens.ts";
  import { tocarEfeito } from "../som.svelte.ts";
  import Boneco from "./Boneco.svelte";

  interface Props {
    trouxas: JogadorVisivel[];
    voceId: number | null;
    aoTerminar: () => void;
  }

  let { trouxas, voceId, aoTerminar }: Props = $props();

  const DURACAO_MS = 4500;
  const fim = setTimeout(() => aoTerminar(), DURACAO_MS);
  onDestroy(() => clearTimeout(fim));

  // O efeito vive com a cena: pular a cena corta o som (parte 4, FR-020).
  onDestroy(tocarEfeito("trouxa"));
</script>

<!-- Tocar em qualquer lugar da cena pula (no teclado: Enter, Espaço ou Esc). -->
<div
  class="cena"
  role="button"
  tabindex="0"
  aria-label="Pular a cena"
  onclick={aoTerminar}
  onkeydown={(e) => ["Enter", " ", "Escape"].includes(e.key) && aoTerminar()}
>
  <div class="holofote" aria-hidden="true"></div>
  <p class="suspense">{trouxas.length > 1 ? "Os trouxas são..." : "O trouxa é..."}</p>
  <div class="arena">
    {#each trouxas as trouxa (trouxa.id)}
      <div class="coroado">
        <svg class="chapeu" viewBox="0 0 60 64" aria-hidden="true"><path d="M30 3L54 60H6z" /><text x="30" y="48">T</text></svg>
        <Boneco tipo={trouxa.boneco} cor="laranja" expressao="susto" suando tamanho={trouxas.length > 2 ? 90 : 130} />
        <span class="nome">{trouxa.id === voceId ? "Você" : trouxa.apelido}</span>
      </div>
    {/each}
  </div>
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
    background: #120c24;
    animation: escurecer .2s ease-out;
  }
  .holofote {
    position: absolute;
    top: 0;
    left: 50%;
    width: 320px;
    margin-left: -160px;
    height: 78%;
    background: linear-gradient(#fff9c4cc, #fff9c433);
    clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%);
    animation: acender .5s 1.8s backwards;
  }
  .suspense {
    position: relative;
    font: 2.2rem var(--titulo);
    color: var(--branco);
    -webkit-text-stroke: 6px var(--traco);
    paint-order: stroke fill;
  }
  .arena { position: relative; display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 10px; min-height: 210px; }
  .coroado { display: flex; flex-direction: column; align-items: center; animation: cair .8s 2.1s cubic-bezier(.3, 1.6, .5, 1) backwards; }
  .chapeu {
    width: 64px;
    height: 68px;
    margin-bottom: -20px;
    position: relative;
    z-index: 1;
    transform: rotate(-8deg);
    fill: var(--branco);
    stroke: var(--traco);
    stroke-width: 4;
    stroke-linejoin: round;
  }
  .chapeu text { fill: var(--pele-vermelha); stroke: none; font: 26px var(--titulo); text-anchor: middle; }
  .nome { color: var(--traco); font-size: 1rem; }
  /* Fica no rodapé, longe dos bonecos, qualquer que seja o tamanho deles */
  small { position: absolute; bottom: 24px; left: 0; right: 0; opacity: .7; }

  @keyframes escurecer { from { opacity: 0; } }
  @keyframes acender { from { opacity: 0; } }
  @keyframes cair { from { opacity: 0; transform: translateY(-100vh); } }
</style>
