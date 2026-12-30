<!--
  Sem foto: tela de início. Com foto: a tela da fase atual (Fase.svelte),
  ou a tela de quem assiste (Espectador.svelte): o anfitrião que só assiste, quem chegou com a
  partida em andamento e quem voltou com a sala cheia.
-->
<script lang="ts">
  import BotaoSom from "./componentes/BotaoSom.svelte";
  import Confirmar from "./componentes/Confirmar.svelte";
  import Pausa from "./componentes/Pausa.svelte";
  import PedidoVolta from "./componentes/PedidoVolta.svelte";
  import { jogo, sairDaSala } from "./conexao.svelte.ts";
  import Espectador from "./telas/Espectador.svelte";
  import Fase from "./telas/Fase.svelte";
  import Inicio from "./telas/Inicio.svelte";
  import type { Foto } from "../../compartilhado/mensagens.ts";
  import { momentosDaFoto } from "./momentos.ts";
  import { som, tocarEfeito, tocarTrilha } from "./som.svelte.ts";
  import { trilhaDaFoto } from "./trilha.ts";

  // A música acompanha a foto (parte 4, contracts/som.md): roda a cada foto nova e a cada mudança
  // de conexão. O instante de agora é quando a foto chegou, para o tempo do chute bater com a tela.
  $effect(() => tocarTrilha(trilhaDaFoto(jogo.foto, jogo.conectado, performance.now())));

  // Efeitos dos momentos (parte 7, research.md §2): compara cada foto nova com a anterior. Sem
  // conexão ou sem foto, a anterior é esquecida, para nada tocar atrasado na volta (FR-010).
  let fotoAnterior: Foto | null = null; // comum, não reativa: só lembra a última foto vista
  $effect(() => {
    const nova = jogo.conectado ? jogo.foto : null;
    for (const efeito of momentosDaFoto(fotoAnterior, nova)) tocarEfeito(efeito);
    fotoAnterior = nova;
  });

  function voltarAoInicio() {
    jogo.salaEncerrada = false;
    history.replaceState(null, "", "/"); // tira o ?sala= do endereço
  }

  // Sair, com confirmação (parte 2, FR-007). No lobby sem partida não há pontos a guardar.
  let perguntandoSair = $state(false);
  const textoSair = $derived(
    jogo.foto?.fase === "lobby" && !jogo.foto.partidaParada
      ? "Sair da sala?"
      : "Sair da sala? Seus pontos ficam guardados e você pode voltar pelo link.",
  );

  async function sair() {
    perguntandoSair = false;
    await sairDaSala();
  }
</script>

<header>
  <h1>QUEM É O<br />TROUXA?</h1>
  <div class="direita">
    {#if !jogo.conectado || jogo.retomando}
      <span class="pilula" role="status">Conectando...</span>
    {/if}
    <BotaoSom />
    {#if jogo.foto}
      <button class="pilula sair" type="button" onclick={() => (perguntandoSair = true)}>Sair</button>
    {/if}
  </div>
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
    <Espectador foto={jogo.foto} />
  {:else}
    <Fase foto={jogo.foto} />
  {/if}

  <!-- Avisos por cima de qualquer tela: nenhuma tela precisa saber deles (plan.md). -->
  {#if jogo.foto?.pausa}
    <Pausa foto={jogo.foto} />
  {/if}
  {#if jogo.foto?.voce.anfitriao && jogo.foto.pedidosVolta?.length}
    <PedidoVolta foto={jogo.foto} />
  {/if}
  <!-- Parte 8: o som está ligado, mas o navegador espera um toque. O toque passa direto para o jogo. -->
  {#if som.travado && jogo.foto}
    <p class="pilula travado" role="status">🔇 Toque na tela para ligar o som</p>
  {/if}
  {#if perguntandoSair && jogo.foto}
    <Confirmar texto={textoSair} confirmar="SAIR" onconfirmar={sair} oncancelar={() => (perguntandoSair = false)} />
  {/if}
</main>

<style>
  /* Acima do aviso de pausa: sair continua valendo durante a pausa. */
  header { display: flex; align-items: center; justify-content: space-between; gap: 8px; position: relative; z-index: 16; }
  .direita { display: flex; align-items: center; gap: 6px; }
  .sair { cursor: pointer; font: inherit; font-size: .85rem; font-weight: 700; }
  .travado {
    position: fixed; left: 50%; bottom: 12px; transform: translateX(-50%); z-index: 15; margin: 0;
    pointer-events: none; font-size: .85rem; font-weight: 700; white-space: nowrap;
  }
</style>
