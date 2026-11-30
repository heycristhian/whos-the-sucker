<!--
  Escolhe a tela pela fase que veio do servidor.
  Sem foto: tela de início. Com foto: a tela da fase atual.
-->
<script lang="ts">
  import { jogo } from "./conexao.svelte.ts";
  import Chute from "./telas/Chute.svelte";
  import Inicio from "./telas/Inicio.svelte";
  import Lobby from "./telas/Lobby.svelte";
  import Placar from "./telas/Placar.svelte";
  import Revelacao from "./telas/Revelacao.svelte";
  import Votacao from "./telas/Votacao.svelte";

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
  {:else if jogo.foto.fase === "lobby"}
    <Lobby foto={jogo.foto} />
  {:else if jogo.foto.fase === "chute"}
    <Chute foto={jogo.foto} />
  {:else if jogo.foto.fase === "votacao"}
    <Votacao foto={jogo.foto} />
  {:else if jogo.foto.fase === "revelacao" || jogo.foto.fase === "trouxa"}
    <!-- Uma tela só para as duas fases: a cena do trouxa entra por cima, sem recarregar a tela. -->
    <Revelacao foto={jogo.foto} />
  {:else if jogo.foto.fase === "placar"}
    <Placar foto={jogo.foto} />
  {:else}
    <!-- O pódio entra na próxima etapa (tasks.md T040 e T041). -->
    <section class="tela">
      <p class="caixa destaque">Fim da partida! O pódio aparece na próxima versão.</p>
    </section>
  {/if}
</main>

<style>
  header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
</style>
