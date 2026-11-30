<!--
  Escolhe a tela pela fase que veio do servidor.
  Sem foto: tela de início. Com foto: a tela da fase atual.
-->
<script lang="ts">
  import { jogo } from "./conexao.svelte.ts";
  import Inicio from "./telas/Inicio.svelte";
  import Lobby from "./telas/Lobby.svelte";

  function voltarAoInicio() {
    jogo.salaEncerrada = false;
    history.replaceState(null, "", "/"); // tira o ?sala= do endereço
  }
</script>

<header>
  <h1>QUEM É O<br />TROUXA?</h1>
  {#if !jogo.conectado}
    <span class="pilula" role="status">Conectando...</span>
  {/if}
</header>

<main>
  {#if jogo.salaEncerrada}
    <section class="tela">
      <p class="caixa destaque">A sala foi encerrada depois de 1 hora parada.</p>
      <button class="botao" type="button" onclick={voltarAoInicio}>VOLTAR AO INÍCIO</button>
    </section>
  {:else if !jogo.foto}
    <Inicio />
  {:else if jogo.foto.fase === "lobby"}
    <Lobby foto={jogo.foto} />
  {:else}
    <!-- As outras fases entram nas próximas etapas (tasks.md T030 em diante). -->
    <p class="caixa">A partida começou (fase "{jogo.foto.fase}"). Esta tela ainda não existe.</p>
  {/if}
</main>

<style>
  header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
</style>
