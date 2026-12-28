<!--
  Quem aparece no lugar do jogador: a foto dele, se tiver, ou o personagem (parte 5, research.md §7).
  É o único lugar que decide entre os dois; as telas só passam o jogador e a situação.
  A foto fica num círculo com o contorno na cor da situação e ganha os enfeites por cima: gota de
  suor e fuligem (research.md §8). Ela usa a mesma classe `figura` do boneco, então as animações e
  filtros das telas (pular, sacudir, chamuscar) valem para os dois.
  Exemplo: <Avatar jogador={jogador} cor="cinza" expressao="seria" />
-->
<script lang="ts">
  import type { Boneco as TipoBoneco } from "../../../compartilhado/mensagens.ts";
  import { urlDaFoto } from "../fotos.svelte.ts";
  import Boneco from "./Boneco.svelte";

  interface Props {
    /** O jogador como vem na foto do estado. */
    jogador: { id: number; boneco: TipoBoneco; foto: number | null };
    cor?: "verde" | "cinza" | "laranja" | "vermelho";
    expressao?: "feliz" | "seria" | "susto";
    suando?: boolean;
    tamanho?: number;
    apagado?: boolean;
    /** Manchas de fuligem por cima da foto (explosão do duelo). */
    fuligem?: boolean;
    /** Foto que não está na sala atual (ausentes do pedido de volta). */
    url?: string | null;
  }

  let {
    jogador,
    cor = "verde",
    expressao = "feliz",
    suando = false,
    tamanho = 54,
    apagado = false,
    fuligem = false,
    url = null,
  }: Props = $props();

  const foto = $derived(url ?? urlDaFoto(jogador.id, jogador.foto));
</script>

{#if foto}
  <span
    class="figura foto"
    class:apagado
    style:width="{tamanho}px"
    style:height="{tamanho}px"
    style:--situacao={`var(--pele-${cor === "vermelho" ? "vermelha" : cor})`}
    style:--anel="{Math.max(3, Math.round(tamanho * 0.1))}px"
  >
    <img src={foto} alt="" draggable="false" />
    {#if fuligem || suando}
      <svg viewBox="0 0 64 64" aria-hidden="true">
        {#if fuligem}
          <g fill="#2a2018" opacity=".55" stroke="none">
            <ellipse cx="20" cy="22" rx="9" ry="6" /><ellipse cx="44" cy="40" rx="10" ry="7" />
            <ellipse cx="28" cy="48" rx="6" ry="4" /><ellipse cx="46" cy="18" rx="4" ry="3" />
          </g>
        {/if}
        {#if suando}
          <path class="suor" d="M55 22c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" />
        {/if}
      </svg>
    {/if}
  </span>
{:else}
  <Boneco tipo={jogador.boneco} {cor} {expressao} {suando} {tamanho} {apagado} />
{/if}

<style>
  .foto {
    position: relative;
    display: inline-block;
    flex: none;
    box-sizing: border-box;
    border-radius: 50%;
    /* Anel na cor da situação, com o contorno escuro do traço dos bonecos por fora */
    border: var(--anel) solid var(--situacao);
    box-shadow: 0 0 0 2.5px var(--traco);
    background: var(--situacao);
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    user-select: none;
  }
  svg {
    position: absolute;
    inset: calc(-1 * var(--anel));
    width: calc(100% + 2 * var(--anel));
    height: calc(100% + 2 * var(--anel));
    overflow: visible;
    stroke: var(--traco);
    stroke-width: 3.5;
    stroke-linejoin: round;
  }
  .suor { fill: #aee9ff; stroke-width: 2.5; }
  .apagado { opacity: 0.35; filter: grayscale(1); }
</style>
