<!--
  Aviso de pausa por cima de qualquer tela (parte 2, FR-008 a FR-011).
  Todos veem quem o jogo está esperando. O anfitrião decide: esperar ou continuar sem;
  enquanto espera, pode desistir a qualquer momento.
  O fundo escuro cobre a tela: durante a pausa nenhum botão do jogo funciona.
-->
<script lang="ts">
  import type { Foto } from "../../../compartilhado/mensagens.ts";
  import { enviar } from "../conexao.svelte.ts";
  import { nomeDe } from "../formato.ts";
  import Boneco from "./Boneco.svelte";

  let { foto }: { foto: Foto } = $props();

  const pausa = $derived(foto.pausa!);
  const esperados = $derived(pausa.quem.map((id) => foto.jogadores.find((j) => j.id === id)).filter((j) => j !== undefined));
  const nomes = $derived(pausa.quem.map((id) => nomeDe(foto, id)).join(", "));

  let erro = $state("");
  let enviando = $state(false);

  async function decidir(esperar: boolean) {
    enviando = true;
    const resposta = await enviar("decidirEspera", { esperar });
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }
</script>

<div class="fundo" role="presentation">
  <div class="caixa janela" role="alertdialog" aria-modal="true" aria-label="Jogo pausado" tabindex="-1">
    <h2>JOGO PAUSADO</h2>
    <div class="bonecos">
      {#each esperados as jogador (jogador.id)}
        <div class="coluna">
          <Boneco tipo={jogador.boneco} cor="cinza" expressao="seria" apagado />
          <span class="nome">{jogador.apelido}</span>
        </div>
      {/each}
    </div>

    {#if foto.voce.anfitriao}
      {#if pausa.esperando}
        <p class="destaque">Esperando {nomes} voltar...</p>
        <button class="botao menor" type="button" disabled={enviando} onclick={() => decidir(false)}>
          Desistir de esperar
        </button>
      {:else}
        <p class="destaque">{nomes} {pausa.quem.length > 1 ? "saíram ou estão sem sinal" : "saiu ou está sem sinal"}. E agora?</p>
        <button class="botao amarela" type="button" disabled={enviando} onclick={() => decidir(true)}>ESPERAR</button>
        <button class="botao" type="button" disabled={enviando} onclick={() => decidir(false)}>CONTINUAR SEM</button>
        <p class="aviso">Quem ficar de fora mantém os pontos e pode voltar depois.</p>
      {/if}
      <p class="erro" role="alert">{erro}</p>
    {:else if pausa.esperando}
      <p class="destaque">Esperando {nomes} voltar...</p>
    {:else}
      <p class="destaque">{nomes} {pausa.quem.length > 1 ? "saíram ou estão sem sinal" : "saiu ou está sem sinal"}.</p>
      <p>O anfitrião está decidindo se espera.</p>
    {/if}
  </div>
</div>

<style>
  .fundo {
    position: fixed;
    inset: 0;
    z-index: 15;
    background: #1b1330b3;
    display: grid;
    place-items: center;
    padding: 16px;
  }
  .janela { width: 100%; max-width: 360px; display: flex; flex-direction: column; gap: 12px; text-align: center; }
  .bonecos { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
  .coluna { align-items: center; gap: 4px; }
</style>
