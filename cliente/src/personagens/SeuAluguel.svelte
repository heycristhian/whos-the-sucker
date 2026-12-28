<!-- Seu Aluguel: chapéu de aba e bigode fino. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "frente"}
  <path fill="#4a4a4a" d="M18 16c0-10 4-14 14-14s14 4 14 14z" />
  <path fill="none" stroke="#c9a34e" stroke-width="3" d="M19 13h26" />
  <ellipse fill="#4a4a4a" cx="32" cy="17" rx="25" ry="4" />
  <path fill="none" stroke-width="2.5" d="M22 25l6 2M42 25l-6 2" />
{:else if camada === "cima"}
  <path fill="var(--traco)" stroke-width="1.5" d="M22 38c4-3 7-3 10-1 3-2 6-2 10 1-4 0-7 1-10 2-3-1-6-2-10-2z" />
{/if}
