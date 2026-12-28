<!-- Cão Medroso: cachorro de orelhas caídas, focinho e coleira com medalha. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "atras"}
  <path fill="#3b82f6" d="M17 50h30v7H17z" />
  <path fill="#f5c542" stroke-width="2.5" d="M32 53l4 4-4 5-4-5z" />
{:else if camada === "frente"}
  <g fill="#8a5a2b">
    <path d="M14 18C6 20 3 34 6 44c2 5 8 4 9-1 2-8 1-16 3-22z" />
    <path d="M50 18c8 2 11 16 8 26-2 5-8 4-9-1-2-8-1-16-3-22z" />
  </g>
  <ellipse fill="#f2e2c4" cx="32" cy="43" rx="12" ry="9" />
  <ellipse fill="var(--traco)" cx="32" cy="33" rx="3.5" ry="2.5" />
{/if}
