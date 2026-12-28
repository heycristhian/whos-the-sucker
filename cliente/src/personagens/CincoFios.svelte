<!-- Cinco-Fios: cinco fios de cabelo espetados. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "atras"}
  <path fill="none" d="M20 14L13 1M26 11L23-2M32 10V-3M38 11l3-13M44 14l7-13" />
{/if}
