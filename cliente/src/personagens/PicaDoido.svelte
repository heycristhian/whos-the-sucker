<!-- Pica-Doido: pássaro com topete vermelho alto e bico comprido. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "atras"}
  <path fill="#e23b3b" d="M16 20C14 8 20-4 24 2c0-8 8-10 10-2 3-7 11-5 10 3 6-3 11 3 6 9 5 1 6 6 2 9z" />
{:else if camada === "frente"}
  <path fill="#fff" stroke="none" d="M20 44c4 8 20 8 24 0-4 4-20 4-24 0z" />
{:else if camada === "cima"}
  <path fill="#f5c542" d="M37 32l26 4-26 6z" />
{/if}
