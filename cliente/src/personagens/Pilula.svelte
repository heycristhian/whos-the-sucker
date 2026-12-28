<!-- Pílula: ajudante em forma de cápsula, óculos de mergulho com um olho só e macacão. -->
<script lang="ts">
  import type { Camada } from "./tipos.ts";
  let { camada }: { camada: Camada } = $props();
</script>

{#if camada === "rosto"}
  <rect fill="var(--pele)" x="14" y="3" width="36" height="58" rx="18" />
  <path fill="#2f6db5" d="M15 52h34c-1 6-7 9-17 9s-16-3-17-9z" />
{:else if camada === "frente"}
  <path fill="none" stroke-width="2.5" d="M29 4l-2-4M32 3V-1M35 4l2-4" />
  <path fill="var(--traco)" d="M14 26h36v7H14z" />
  <circle fill="#fff" stroke="#9aa0a6" stroke-width="5" cx="32" cy="29" r="10" />
{/if}
