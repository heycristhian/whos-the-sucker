<!--
  Sem foto: tela de início. Com foto: a tela da fase atual (Fase.svelte),
  ou o modo TV para o anfitrião que só assiste (Espectador.svelte).
-->
<script lang="ts">
  import Pausa from "./componentes/Pausa.svelte";
  import { jogo } from "./conexao.svelte.ts";
  import Espectador from "./telas/Espectador.svelte";
  import Fase from "./telas/Fase.svelte";
  import Inicio from "./telas/Inicio.svelte";

  function voltarAoInicio() {
    jogo.salaEncerrada = false;
    history.replaceState(null, "", "/"); // tira o ?sala= do endereço
  }
</script>

<header>
  <h1>QUEM É O<br />TROUXA?</h1>
  {#if !jogo.conectado || jogo.retomando}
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
  {:else if jogo.foto.voce.espectador}
    <!-- Anfitrião que só assiste: a mesma partida, em tamanho de TV. -->
    <Espectador foto={jogo.foto} />
  {:else}
    <Fase foto={jogo.foto} />
  {/if}

  <!-- Avisos por cima de qualquer tela: nenhuma tela precisa saber deles (plan.md). -->
  {#if jogo.foto?.pausa}
    <Pausa foto={jogo.foto} />
  {/if}
</main>

<style>
  header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
</style>
