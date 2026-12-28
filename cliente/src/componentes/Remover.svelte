<!--
  Confirmação de remoção (parte 2, FR-012): o anfitrião tocou no boneco de alguém.
  Quem usa guarda o jogador escolhido e mostra este componente enquanto ele existir:
    {#if removendo}<Remover jogador={removendo} onfechar={() => (removendo = null)} />{/if}
-->
<script lang="ts">
  import type { JogadorVisivel } from "../../../compartilhado/mensagens.ts";
  import { enviar } from "../conexao.svelte.ts";
  import Confirmar from "./Confirmar.svelte";

  let { jogador, onfechar }: { jogador: JogadorVisivel; onfechar: () => void } = $props();

  async function remover() {
    const id = jogador.id; // ao fechar, quem usa apaga o jogador escolhido
    onfechar();
    await enviar("remover", { id });
  }
</script>

<Confirmar
  texto="Remover {jogador.apelido} da sala? Os pontos ficam guardados e dá para voltar pelo link."
  confirmar="REMOVER"
  onconfirmar={remover}
  oncancelar={onfechar}
/>
