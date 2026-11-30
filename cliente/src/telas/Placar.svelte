<!--
  Placar entre rodadas (FR-019): posição, chute, pontos da rodada com o motivo e o total.
  Na última rodada não aparece: o jogo vai direto ao pódio.
-->
<script lang="ts">
  import type { FotoPlacar } from "../../../compartilhado/mensagens.ts";
  import Boneco from "../componentes/Boneco.svelte";
  import { enviar } from "../conexao.svelte.ts";
  import { jogadorDe, nomeDe, numero } from "../formato.ts";

  let { foto }: { foto: FotoPlacar } = $props();

  let erro = $state("");
  let enviando = $state(false); // trava o botão até a resposta, contra toque duplo

  async function proxima() {
    if (enviando) return;
    enviando = true;
    const resposta = await enviar("avancar", { de: "placar" });
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }

  function detalhe(linha: FotoPlacar["linhas"][number]): string {
    const chute = linha.chute === null ? "não chutou" : `chutou ${numero(linha.chute, foto.pergunta.ano)}`;
    const motivos = linha.motivos.map((m) => `+${m.pontos} ${m.texto}`).join(", ");
    return motivos ? `${chute}: ${motivos}` : chute;
  }
</script>

<section class="tela">
  <h2 class="destaque">Placar</h2>
  <ol class="placar">
    {#each foto.linhas as linha (linha.id)}
      {@const jogador = jogadorDe(foto, linha.id)}
      <li class:eu={linha.id === foto.voce.id}>
        <span>{linha.posicao}º</span>
        <Boneco tipo={jogador.boneco} tamanho={42} />
        <span>
          {nomeDe(foto, linha.id)}
          <small>{detalhe(linha)}</small>
        </span>
        <b>{linha.pontos}</b>
      </li>
    {/each}
  </ol>

  <p class="erro" role="alert">{erro}</p>
  {#if foto.voce.anfitriao}
    <button class="botao comando" type="button" disabled={enviando} onclick={proxima}>PRÓXIMA RODADA</button>
  {:else}
    <p class="destaque">Esperando o anfitrião seguir...</p>
  {/if}
</section>

<style>
  .placar { display: flex; flex-direction: column; gap: 8px; }
  .placar li {
    display: grid;
    grid-template-columns: 28px 46px 1fr auto;
    align-items: center;
    gap: 8px;
    background: var(--branco);
    border: 3px solid var(--traco);
    border-radius: 14px;
    padding: 4px 10px;
    text-align: left;
    font-weight: 700;
    animation: surgir .3s ease-out backwards;
  }
  .placar li.eu { background: var(--amarelo); }
  .placar small { display: block; font-weight: 500; font-size: .75rem; }
  .placar b { font: 1.5rem var(--titulo); font-weight: 400; }
</style>
