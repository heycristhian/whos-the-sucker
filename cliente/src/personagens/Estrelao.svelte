<!-- Estrelão: estrela-do-mar bobona, sobrancelhas grossas. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "rosto"}
  <path fill="var(--pele)" d="M32 1l8.5 20.5 22 1.5-17 14.5 5.5 21.5L32 47.5 13 59l5.5-21.5-17-14.5 22-1.5z" />
{:else if camada === "frente"}
  <path fill="none" stroke-width="4" d="M21 25l6 1M43 25l-6 1" />
{/if}
