<!-- Morcegão: máscara escura com orelhas de morcego e olhos brancos. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "frente"}
  <path fill="#2b2b3a" d="M10 38C10 22 12 9 15 1l7 11c6-2 14-2 20 0l7-11c3 8 5 21 5 37-7-4-14-4-22-1-8-3-15-3-22 1z" />
  <g fill="#fff" stroke-width="2.5">
    <path d="M17 29l11 1-2 4-8-1z" /><path d="M47 29l-11 1 2 4 8-1z" />
  </g>
{/if}
