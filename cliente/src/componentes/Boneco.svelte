<!--
  Boneco de um jogador, desenhado em SVG (vem de prototipo/jogo.js).
  Exemplo: <Boneco tipo="menina" cor="cinza" expressao="seria" />
-->
<script lang="ts">
  import type { Boneco } from "../../../compartilhado/mensagens.ts";

  interface Props {
    tipo: Boneco;
    /** Cor da pele, conforme o estado: verde (normal), cinza (esperando), laranja (nervoso), vermelho (tempo acabou). */
    cor?: "verde" | "cinza" | "laranja" | "vermelho";
    expressao?: "feliz" | "seria" | "susto";
    suando?: boolean;
    /** Largura e altura em pixels. */
    tamanho?: number;
    /** Sem sinal ou fora da sala: boneco cinza e transparente (parte 2, FR-001). */
    apagado?: boolean;
  }

  let { tipo, cor = "verde", expressao = "feliz", suando = false, tamanho = 54, apagado = false }: Props = $props();
</script>

<svg
  class="figura"
  class:apagado
  viewBox="0 0 64 64"
  width={tamanho}
  height={tamanho}
  style:--pele={`var(--pele-${cor === "vermelho" ? "vermelha" : cor})`}
  aria-hidden="true"
>
  {#if tipo === "menina"}
    <path class="cabelo" d="M8 34C6 12 18 4 32 4s26 8 24 30c-1 10 3 18 3 22-7 3-13 1-16-3H21c-3 4-9 6-16 3 0-4 4-12 3-22z" />
  {/if}

  <circle class="rosto" cx="32" cy="32" r="22" />

  {#if tipo === "menina"}
    <path class="cabelo" d="M11 28C12 14 21 9 32 9s20 5 21 19c-9-1-16-5-20-11-4 6-12 11-22 11z" />
    <path class="laco" d="M46 11l-10-6v13zM46 11l10-6v13z" />
    <circle class="laco" cx="46" cy="11" r="3.5" />
  {:else}
    <path class="cabelo" d="M10 29C8 14 18 6 29 8c2-4 8-6 12-3-2 1-3 2-3 4 11 2 18 9 16 20-5-2-8-6-9-10-8 5-23 7-30 3-2 2-4 5-5 7z" />
  {/if}

  <ellipse class="olho" cx="24" cy="32" rx="3" ry="4" />
  <ellipse class="olho" cx="40" cy="32" rx="3" ry="4" />
  {#if tipo === "menina"}
    <path class="cilios" d="M18 28l4 2M46 28l-4 2" />
  {/if}

  {#if expressao === "feliz"}
    <path class="boca-cheia" d="M23 40h18c0 12-18 12-18 0z" />
  {:else if expressao === "seria"}
    <path class="boca-linha" d="M25 44h14" />
  {:else}
    <circle class="boca-cheia" cx="32" cy="44" r="5" />
  {/if}

  {#if suando}
    <path class="suor" d="M55 22c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" />
  {/if}
</svg>

<style>
  .figura {
    flex: none;
    overflow: visible;
    stroke: var(--traco);
    stroke-width: 3.5;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .apagado { opacity: 0.35; filter: grayscale(1); }
  .rosto { fill: var(--pele); }
  .cabelo { fill: #7a4a24; }
  .laco { fill: var(--rosa); stroke-width: 2.5; }
  .olho, .boca-cheia { fill: var(--traco); }
  .cilios, .boca-linha { fill: none; }
  .suor { fill: #aee9ff; stroke-width: 2.5; }
</style>
