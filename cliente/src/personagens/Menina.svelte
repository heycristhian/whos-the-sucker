<!-- Menina: cabelo comprido e laço (o boneco de sempre). -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "atras"}
  <path fill="#7a4a24" d="M8 34C6 12 18 4 32 4s26 8 24 30c-1 10 3 18 3 22-7 3-13 1-16-3H21c-3 4-9 6-16 3 0-4 4-12 3-22z" />
{:else if camada === "frente"}
  <path fill="#7a4a24" d="M11 28C12 14 21 9 32 9s20 5 21 19c-9-1-16-5-20-11-4 6-12 11-22 11z" />
  <g fill="var(--rosa)" stroke-width="2.5">
    <path d="M46 11l-10-6v13zM46 11l10-6v13z" />
    <circle cx="46" cy="11" r="3.5" />
  </g>
{:else if camada === "cima"}
  <path fill="none" d="M18 28l4 2M46 28l-4 2" />
{/if}
