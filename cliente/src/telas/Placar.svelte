<!--
  Placar entre rodadas (FR-019): posição, chute, pontos da rodada com o motivo e o total.
  Parte 11: um selo verde diz quanto ganhou nesta rodada; embaixo, selos cinza com cada parcela
  (que somam o verde); o número grande é o TOTAL da partida (antes parecia a soma da linha).
  Parte 12: uma faixa no topo lembra a resposta certa.
  Na última rodada não aparece: o jogo vai direto ao pódio.
-->
<script lang="ts">
  import { onMount } from "svelte";
  import type { FotoPlacar } from "../../../compartilhado/mensagens.ts";
  import Avatar from "../componentes/Avatar.svelte";
  import { enviar } from "../conexao.svelte.ts";
  import { comUnidade, descreverLinha, jogadorDe, nomeDe } from "../formato.ts";

  let { foto }: { foto: FotoPlacar } = $props();

  // O botão da tela anterior fica no fim da página: sem isto, o placar abriria pelo meio.
  onMount(() => window.scrollTo(0, 0));

  let erro = $state("");
  let enviando = $state(false); // trava o botão até a resposta, contra toque duplo

  async function proxima() {
    if (enviando) return;
    enviando = true;
    const resposta = await enviar("avancar", { de: "placar" });
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }

</script>

<section class="tela">
  <p class="caixa amarela lembrete">Resposta certa: <strong>{comUnidade(foto.respostaCerta, foto.pergunta)}</strong></p>
  <h2 class="destaque">Placar</h2>
  <ol class="placar">
    {#each foto.linhas as linha (linha.id)}
      {@const jogador = jogadorDe(foto, linha.id)}
      {@const texto = descreverLinha(linha, foto.pergunta.ano)}
      <li class:eu={linha.id === foto.voce.id}>
        <span>{linha.posicao}º</span>
        <Avatar jogador={jogador} tamanho={42} />
        <span class="quem">
          <span class="apelido">{nomeDe(foto, linha.id)}</span>
          <small class="rodada">{texto.chute}</small>
          <span class="ganho" class:zero={!texto.pontuou}>{texto.ganho}</span>
          {#if texto.motivos.length}
            <span class="motivos">
              {#each texto.motivos as motivo, i (i)}<span class="motivo">{motivo.texto} <strong>{motivo.pontos}</strong></span>{/each}
            </span>
          {/if}
        </span>
        <span class="total"><b>{linha.pontos}</b><small>TOTAL</small></span>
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
  .lembrete { padding: 6px 10px; font-weight: 700; overflow-wrap: anywhere; }
  .lembrete strong { font: 1.15rem var(--titulo); }
  .placar { display: flex; flex-direction: column; gap: 8px; }
  .placar li {
    display: grid;
    grid-template-columns: 24px 42px 1fr auto;
    align-items: center;
    gap: 6px;
    background: var(--branco);
    border: 3px solid var(--traco);
    border-radius: 14px;
    padding: 4px 10px;
    text-align: left;
    font-weight: 700;
    animation: surgir .3s ease-out backwards;
  }
  .placar li.eu { background: var(--amarelo); }
  .quem { min-width: 0; overflow-wrap: anywhere; }
  .apelido { display: block; }
  .placar small { display: block; font-weight: 500; font-size: .75rem; line-height: 1.25; }
  .ganho, .motivo {
    display: inline-block;
    border: 2px solid var(--traco);
    border-radius: 99px;
    padding: 0 5px;
    font-size: .66rem;
    line-height: 1.35;
  }
  .ganho { margin-top: 2px; background: var(--verde); }
  .ganho.zero { background: #ebe9f1; font-weight: 500; opacity: .75; }
  .motivos { display: flex; flex-wrap: wrap; gap: 2px; margin-top: 2px; }
  .motivo { background: #ebe9f1; font-weight: 500; }
  .motivo strong { font-weight: 700; }
  .total { display: flex; flex-direction: column; align-items: center; line-height: 1; }
  .total b { font: 1.5rem var(--titulo); font-weight: 400; }
  .placar .total small { font-size: .6rem; letter-spacing: .5px; }
</style>
