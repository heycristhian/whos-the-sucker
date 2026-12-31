<!--
  Escolhe a tela da fase atual da partida.
  Usada pelo App (jogadores) e pelo Espectador (anfitrião que só assiste, na TV).
-->
<script lang="ts">
  import type { Foto } from "../../../compartilhado/mensagens.ts";
  import Chute from "./Chute.svelte";
  import Distancias from "./Distancias.svelte";
  import Duelo from "./Duelo.svelte";
  import Fim from "./Fim.svelte";
  import Lobby from "./Lobby.svelte";
  import Placar from "./Placar.svelte";
  import Revelacao from "./Revelacao.svelte";
  import Votacao from "./Votacao.svelte";

  let { foto }: { foto: Foto } = $props();
</script>

{#if foto.fase === "lobby"}
  <Lobby {foto} />
{:else if foto.fase === "chute"}
  <Chute {foto} />
{:else if foto.fase === "votacao"}
  <Votacao {foto} />
{:else if foto.fase === "revelacao" || foto.fase === "trouxa"}
  <!-- Uma tela só para as duas fases: a cena do trouxa entra por cima, sem recarregar a tela. -->
  <Revelacao {foto} />
{:else if foto.fase === "distancias"}
  <Distancias {foto} />
{:else if foto.fase === "placar"}
  <Placar {foto} />
{:else if foto.fase === "duelo"}
  <Duelo {foto} />
{:else if foto.fase === "fim"}
  <Fim {foto} />
{/if}
