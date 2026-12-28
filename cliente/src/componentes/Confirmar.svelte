<!--
  Caixa de confirmação por cima da tela (parte 2): usada para sair, remover alguém e encerrar a partida.
  Exemplo:
    {#if perguntando}
      <Confirmar texto="Sair da sala?" confirmar="SAIR" onconfirmar={sair} oncancelar={() => (perguntando = false)} />
    {/if}
-->
<script lang="ts">
  interface Props {
    texto: string;
    /** Texto do botão que confirma, ex.: "SAIR". */
    confirmar: string;
    onconfirmar: () => void;
    oncancelar: () => void;
  }

  let { texto, confirmar, onconfirmar, oncancelar }: Props = $props();
</script>

<!-- O fundo escuro também cancela: tocar fora da caixa é o mesmo que "Cancelar". -->
<div class="fundo" role="presentation" onclick={oncancelar}>
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div class="caixa janela" role="alertdialog" aria-modal="true" aria-label={texto} tabindex="-1" onclick={(e) => e.stopPropagation()}>
    <p class="destaque">{texto}</p>
    <button class="botao rosa" type="button" onclick={onconfirmar}>{confirmar}</button>
    <button class="botao menor" type="button" onclick={oncancelar}>Cancelar</button>
  </div>
</div>

<style>
  .fundo {
    position: fixed;
    inset: 0;
    z-index: 20;
    background: #1b133099;
    display: grid;
    place-items: center;
    padding: 16px;
  }
  .janela { width: 100%; max-width: 340px; display: flex; flex-direction: column; gap: 12px; text-align: center; }
</style>
