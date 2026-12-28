<!-- Lorde Respirador: capacete preto, lentes escuras e grade de respirar. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "atras"}
  <path fill="#1d1d24" d="M4 56C4 40 6 30 8 24 10 10 20 3 32 3s22 7 24 21c2 6 4 16 4 32l-10-4H14z" />
{:else if camada === "frente"}
  <path fill="#1d1d24" d="M10 26C12 14 21 8 32 8s20 6 22 18l-11-2-11 6-11-6z" />
{:else if camada === "cima"}
  <g fill="#1d1d24">
    <path d="M17 29l12 2-3 6-9-2z" /><path d="M47 29l-12 2 3 6 9-2z" />
  </g>
  <path fill="#1d1d24" stroke-width="2.5" d="M27 49h10l-2 6h-6z" />
  <path fill="none" stroke="#999" stroke-width="1.2" d="M30 50v4M32 50v4M34 50v4" />
{/if}
