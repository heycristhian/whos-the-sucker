<!-- Menino: cabelo curto com topete (o boneco de sempre). -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "frente"}
  <path fill="#7a4a24" d="M10 29C8 14 18 6 29 8c2-4 8-6 12-3-2 1-3 2-3 4 11 2 18 9 16 20-5-2-8-6-9-10-8 5-23 7-30 3-2 2-4 5-5 7z" />
{/if}
