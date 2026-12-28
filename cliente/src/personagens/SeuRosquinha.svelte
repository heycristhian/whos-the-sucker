<!-- Seu Rosquinha: careca com dois fios, cabelo do lado e barba por fazer. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "frente"}
  <path fill="#8a6d4a" stroke="none" opacity=".45" d="M14 38c2 12 10 17 18 17s16-5 18-17c-6 4-12 2-18 2s-12 2-18-2z" />
  <path fill="none" stroke-width="2.5" d="M25 11c1-6 5-6 6 0M31 11c1-6 5-6 6 0" />
  <path fill="none" stroke-width="2.5" d="M12 26l3-3 1 4 3-3 1 4" />
  <g fill="#fff" stroke-width="2"><circle cx="24" cy="30" r="6.5" /><circle cx="40" cy="30" r="6.5" /></g>
{/if}
