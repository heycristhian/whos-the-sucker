<!-- Mestre Orelha: orelhas pontudas enormes, rugas e fiapos de cabelo. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "atras"}
  <g fill="var(--pele)">
    <path d="M13 26L-6 16c2 10 8 18 19 20z" />
    <path d="M51 26l19-10c-2 10-8 18-19 20z" />
  </g>
{:else if camada === "frente"}
  <path fill="none" stroke-width="2" d="M24 17c5-2 11-2 16 0M26 21c4-1 8-1 12 0" />
  <path fill="none" stroke="#ddd" stroke-width="2" d="M30 10c-2-4-5-5-8-4M34 10c2-4 5-5 8-4" />
{/if}
