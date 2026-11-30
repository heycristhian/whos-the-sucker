<!--
  Tela do anfitrião que só assiste, feita para espelhar numa TV (US5, FR-030).
  Mostra as mesmas telas da partida, que já escondem o chute e o voto de quem não joga,
  mas com letras maiores e, com o celular deitado, em duas colunas para caber na TV.
  O segredo não depende desta tela: o servidor nem manda o que o espectador não pode ver.
-->
<script lang="ts">
  import type { Foto } from "../../../compartilhado/mensagens.ts";
  import Fase from "./Fase.svelte";

  let { foto }: { foto: Foto } = $props();

  // O "modo TV" muda o tamanho base das letras da página inteira (veja estilos.css).
  $effect(() => {
    document.documentElement.classList.add("tv");
    return () => document.documentElement.classList.remove("tv");
  });
</script>

<p class="selo">📺 Modo TV · comando do anfitrião</p>
<Fase {foto} />

<style>
  .selo { align-self: center; font-size: .8rem; font-weight: 700; opacity: .8; }
</style>
