<!--
  Pedidos de volta por outro aparelho, só para o anfitrião (parte 2, FR-024).
  Alguém abriu o link num aparelho novo e tocou no boneco de um ausente: o anfitrião aprova ou recusa.
  Aparece por cima de qualquer tela (App.svelte), um pedido por vez.
-->
<script lang="ts">
  import type { Foto } from "../../../compartilhado/mensagens.ts";
  import { enviar } from "../conexao.svelte.ts";
  import Boneco from "./Boneco.svelte";

  let { foto }: { foto: Foto } = $props();

  const pedido = $derived(foto.pedidosVolta?.[0]);
  const jogador = $derived(foto.jogadores.find((j) => j.id === pedido?.id));

  let enviando = $state(false);
  let erro = $state("");

  async function responder(aprovar: boolean) {
    if (!pedido) return;
    enviando = true;
    const resposta = await enviar("responderVolta", { pedido: pedido.pedido, aprovar });
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }
</script>

{#if pedido && jogador}
  <div class="fundo" role="presentation">
    <div class="caixa janela" role="alertdialog" aria-modal="true" aria-label="Pedido de volta" tabindex="-1">
      <Boneco tipo={jogador.boneco} cor="cinza" expressao="seria" />
      <p class="destaque">{jogador.apelido} quer voltar por outro aparelho.</p>
      <p class="aviso">Aprove só se for mesmo {jogador.apelido}: o aparelho antigo deixa de valer.</p>
      <button class="botao verde" type="button" disabled={enviando} onclick={() => responder(true)}>APROVAR</button>
      <button class="botao menor" type="button" disabled={enviando} onclick={() => responder(false)}>Recusar</button>
      <p class="erro" role="alert">{erro}</p>
    </div>
  </div>
{/if}

<style>
  .fundo {
    position: fixed;
    inset: 0;
    z-index: 18;
    background: #1b1330b3;
    display: grid;
    place-items: center;
    padding: 16px;
  }
  .janela { width: 100%; max-width: 340px; display: flex; flex-direction: column; align-items: center; gap: 12px; text-align: center; }
</style>
