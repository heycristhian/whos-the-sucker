<!-- Ogrão: ogro com orelhas em forma de corneta. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "atras"}
  <g fill="var(--pele)">
    <path d="M13 21L3 15v16l10-3z" /><ellipse cx="3" cy="23" rx="2.5" ry="8" />
    <path d="M51 21l10-6v16l-10-3z" /><ellipse cx="61" cy="23" rx="2.5" ry="8" />
  </g>
{:else if camada === "frente"}
  <path fill="none" stroke-width="4" d="M19 25c3-3 7-3 10 0M35 25c3-3 7-3 10 0" />
{/if}
