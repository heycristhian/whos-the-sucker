<!--
  Boneco de um jogador, desenhado em SVG (vem de prototipo/jogo.js; parte 5, research.md §9).
  O rosto tem a cor da situação; olhos, boca e suor são de todos; o resto vem do personagem.
  Exemplo: <Boneco tipo="menina" cor="cinza" expressao="seria" />
-->
<script lang="ts">
  import type { Boneco } from "../../../compartilhado/mensagens.ts";
  import { DESENHOS } from "../personagens/index.ts";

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

  // Um id desconhecido (versão antiga do servidor, por exemplo) vira o menino, em vez de quebrar.
  const personagem = $derived(DESENHOS[tipo] ?? DESENHOS.menino);
  const Desenho = $derived(personagem.desenho);
  const olhoY = $derived(personagem.olhoY ?? 32);
  const olhoDx = $derived(personagem.olhoDx ?? 8);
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
  <Desenho camada="atras" />
  {#if personagem.rostoProprio}
    <Desenho camada="rosto" />
  {:else}
    <circle class="rosto" cx="32" cy="32" r="22" />
  {/if}
  <Desenho camada="frente" />

  {#if (personagem.olhos ?? "par") === "par"}
    <ellipse class="olho" cx={32 - olhoDx} cy={olhoY} rx="3" ry="4" />
    <ellipse class="olho" cx={32 + olhoDx} cy={olhoY} rx="3" ry="4" />
  {:else if personagem.olhos === "um"}
    <ellipse class="olho" cx="32" cy={olhoY} rx="3.5" ry="4.5" />
  {/if}

  <g transform="translate(0 {personagem.bocaDy ?? 0})">
    {#if expressao === "feliz"}
      <path class="boca-cheia" d="M23 40h18c0 12-18 12-18 0z" />
    {:else if expressao === "seria"}
      <path class="boca-linha" d="M25 44h14" />
    {:else}
      <circle class="boca-cheia" cx="32" cy="44" r="5" />
    {/if}
  </g>

  <Desenho camada="cima" />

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
  .olho, .boca-cheia { fill: var(--traco); }
  .boca-linha { fill: none; }
  .suor { fill: #aee9ff; stroke-width: 2.5; }
</style>
