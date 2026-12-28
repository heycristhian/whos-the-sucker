<!-- Menino do Barril: gorro listrado de abas e sardas. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "frente"}
  <path fill="#c9a34e" d="M9 30C8 15 19 7 32 7s24 8 23 23l-4 1v9l-5-2v-9c-9-3-19-3-28 0v9l-5 2v-9z" />
  <path fill="none" stroke-width="2" d="M13 20h38M11 25h42" />
{:else if camada === "cima"}
  <g fill="#b5653a" stroke="none">
    <circle cx="20" cy="39" r="1.3" /><circle cx="23" cy="41" r="1.3" /><circle cx="18" cy="42" r="1.3" />
    <circle cx="44" cy="39" r="1.3" /><circle cx="41" cy="41" r="1.3" /><circle cx="46" cy="42" r="1.3" />
  </g>
{/if}
