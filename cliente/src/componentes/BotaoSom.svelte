<!--
  Botão de som (parte 4, FR-004): liga e desliga o som só deste aparelho. Fica no cabeçalho, que
  aparece por cima das cenas e da pausa, então está sempre ao alcance.
-->
<script lang="ts">
  import { alternarSom, som } from "../som.svelte.ts";
</script>

<button
  class="pilula som"
  type="button"
  aria-pressed={som.ligado}
  aria-label={som.ligado ? "Som ligado. Tocar para desligar" : "Som desligado. Tocar para ligar"}
  onclick={alternarSom}
>
  {som.ligado ? "🔊" : "🔇"}
</button>

<style>
  .som { cursor: pointer; font: inherit; font-size: 1rem; min-width: 44px; min-height: 36px; line-height: 1; }
</style>
