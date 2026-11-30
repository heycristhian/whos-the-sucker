<!--
  Escolhe a tela pela fase que veio do servidor.
  Por enquanto (fase 2 das tarefas) só mostra se a conexão está de pé.
-->
<script lang="ts">
  import Boneco from "./componentes/Boneco.svelte";
  import { jogo } from "./conexao.svelte.ts";
</script>

<header>
  <h1>QUEM É O<br />TROUXA?</h1>
</header>

<main class="tela">
  <div class="caixa">
    <div class="bonecos">
      <Boneco tipo="menina" />
      <Boneco tipo="menino" cor="laranja" expressao="susto" suando />
      <Boneco tipo="menina" cor="cinza" expressao="seria" />
    </div>
    <p class="destaque">{jogo.conectado ? "Conectado ao servidor" : "Conectando..."}</p>
  </div>
</main>

<style>
  .bonecos { display: flex; justify-content: center; gap: 12px; margin-bottom: 8px; }
</style>
