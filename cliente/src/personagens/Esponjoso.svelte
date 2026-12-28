<!-- Esponjoso: esponja quadrada, furinhos, olhos enormes, dentões e gravata. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "atras"}
  <path fill="#fff" d="M18 52h28v8H18z" />
  <path fill="#e23b3b" stroke-width="2.5" d="M32 54l-3 3 3 7 3-7z" />
{:else if camada === "rosto"}
  <path fill="var(--pele)" d="M11 6c7 3 14-2 21 1s14-2 21 1c-2 9 2 17 0 25s2 16 0 23c-7-2-14 2-21 0s-14 2-21-1c2-7-2-15 0-23s-2-17 0-26z" />
  <g fill="rgba(0,0,0,.18)" stroke="none">
    <ellipse cx="16" cy="14" rx="2.5" ry="3" /><ellipse cx="47" cy="47" rx="3" ry="2.5" />
    <ellipse cx="17" cy="47" rx="2" ry="2.5" /><ellipse cx="48" cy="16" rx="2" ry="2" />
    <ellipse cx="44" cy="40" rx="1.5" ry="2" />
  </g>
{:else if camada === "frente"}
  <g fill="#fff" stroke-width="2.5">
    <circle cx="23" cy="28" r="8" /><circle cx="41" cy="28" r="8" />
  </g>
  <path fill="none" stroke-width="2.5" d="M17 18l-2-4M22 17v-4M27 18l2-4M37 18l-2-4M42 17v-4M47 18l2-4" />
{:else if camada === "cima"}
  <path fill="#fff" stroke-width="2.5" d="M27 40h5v6h-5zM32 40h5v6h-5z" />
{/if}
