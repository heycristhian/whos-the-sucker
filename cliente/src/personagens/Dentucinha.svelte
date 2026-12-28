<!-- Dentucinha: cabelo curto armado e dentes da frente grandes. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "atras"}
  <path fill="#222" d="M6 36C3 16 15 4 32 4s29 12 26 32c-2 6-6 6-8 4V22H14v18c-2 2-6 2-8-4z" />
{:else if camada === "frente"}
  <path fill="#222" d="M10 28C10 15 20 8 32 8s22 7 22 20c-4-6-8-7-11-6l-3-5-3 5-5-6-5 6-3-5-3 5c-3-1-7 0-11 6z" />
{:else if camada === "cima"}
  <path fill="#fff" stroke-width="2.5" d="M28 40h4v7h-4zM32 40h4v7h-4z" />
{/if}
