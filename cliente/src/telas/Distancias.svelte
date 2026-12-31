<!--
  Tela dos chutes (parte 12): depois do trouxa e antes do placar (ou do fim, na última rodada).
  A resposta certa em cima e quem chutou, do mais perto (verde) ao mais longe (o trouxa, em rosa).
  A ordem, o mais perto e o trouxa vêm do servidor: são os mesmos da pontuação.
-->
<script lang="ts">
  import { onMount } from "svelte";
  import type { FotoDistancias } from "../../../compartilhado/mensagens.ts";
  import Avatar from "../componentes/Avatar.svelte";
  import { enviar } from "../conexao.svelte.ts";
  import { comUnidade, descreverErro, jogadorDe, nomeDe, numero } from "../formato.ts";

  let { foto }: { foto: FotoDistancias } = $props();

  // O botão da tela anterior fica no fim da página: sem isto, a lista abriria pelo meio.
  onMount(() => window.scrollTo(0, 0));

  const ano = $derived(foto.pergunta.ano);
  const textoAvancar = $derived(foto.ehUltimaRodada ? "VER O PÓDIO 🏆" : "VER PLACAR");

  // Quem estava na mesa e deixou o tempo passar. Quem já tinha saído antes não entra no aviso.
  const semChute = $derived(
    foto.jogadores
      .filter((j) => j.situacao !== "fora" && j.situacao !== "aguardando" && !foto.linhas.some((l) => l.id === j.id))
      .map((j) => nomeDe(foto, j.id)),
  );

  /** Chutes compridos (até 15 dígitos) usam letra menor, para caber ao lado do nome. */
  function tamanho(texto: string): string {
    return texto.length <= 8 ? "1.15rem" : texto.length <= 12 ? ".95rem" : ".75rem";
  }

  let erro = $state("");
  let enviando = $state(false); // trava o botão até a resposta, contra toque duplo

  async function seguir() {
    if (enviando) return;
    enviando = true;
    const resposta = await enviar("avancar", { de: "distancias" });
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }
</script>

<section class="tela duas">
  <div class="coluna">
    <p class="caixa pergunta">{foto.pergunta.texto}</p>
    <div class="caixa amarela resposta">
      <small>RESPOSTA CERTA</small>
      <p class="valor">{comUnidade(foto.respostaCerta, foto.pergunta)}</p>
    </div>
  </div>

  <div class="coluna">
    <h2>Os chutes</h2>
    <ol class="chutes">
      {#each foto.linhas as linha (linha.id)}
        {@const valor = numero(linha.chute, ano)}
        <li class:perto={linha.maisPerto} class:longe={linha.trouxa} class:eu={linha.id === foto.voce.id}>
          <span class="posicao">{linha.posicao}º</span>
          <Avatar
            jogador={jogadorDe(foto, linha.id)}
            tamanho={34}
            cor={linha.trouxa ? "laranja" : "verde"}
            expressao={linha.trouxa ? "susto" : "feliz"}
          />
          <span class="quem">
            <span class="apelido">{nomeDe(foto, linha.id)}</span>
            {#if linha.maisPerto}<span class="selo">🎯 mais perto</span>{/if}
            {#if linha.trouxa}<span class="selo">🎩 trouxa</span>{/if}
            <small>chutou {valor} · {descreverErro(linha.chute, foto.respostaCerta, foto.criterioAplicado, ano)}</small>
          </span>
          <b style:font-size={tamanho(valor)}>{valor}</b>
        </li>
      {/each}
    </ol>
    {#if semChute.length}
      <p class="aviso">{semChute.length === 1 ? "Não chutou" : "Não chutaram"}: {semChute.join(", ")}</p>
    {/if}

    <p class="erro" role="alert">{erro}</p>
    {#if foto.voce.anfitriao}
      <button class="botao comando" type="button" disabled={enviando} onclick={seguir}>{textoAvancar}</button>
    {:else}
      <p class="destaque">Esperando o anfitrião seguir...</p>
    {/if}
  </div>
</section>

<style>
  .resposta { padding: 8px 12px; }
  .resposta small { font-size: .75rem; font-weight: 700; letter-spacing: .5px; }
  .valor { font: 1.7rem/1.1 var(--titulo); overflow-wrap: anywhere; }

  .chutes { display: flex; flex-direction: column; gap: 6px; }
  .chutes li {
    display: grid;
    grid-template-columns: 28px 34px 1fr auto;
    align-items: center;
    gap: 7px;
    background: var(--branco);
    border: 3px solid var(--traco);
    border-radius: 12px;
    padding: 4px 10px 4px 7px;
    text-align: left;
    font-weight: 700;
    animation: surgir .3s ease-out backwards;
  }
  .chutes li.eu { box-shadow: 4px 4px 0 var(--traco); }
  .chutes li.perto { background: var(--verde); }
  /* Depois de .perto de propósito: quem é os dois (só um chutou, todos iguais) fica rosa. */
  .chutes li.longe { background: var(--rosa-claro); }
  .posicao { font: .95rem var(--titulo); text-align: center; }
  .quem { min-width: 0; line-height: 1.25; overflow-wrap: anywhere; }
  .quem small { display: block; font-weight: 500; font-size: .75rem; }
  .selo {
    display: inline-block;
    background: var(--branco);
    border: 2px solid var(--traco);
    border-radius: 99px;
    padding: 0 6px;
    margin-left: 2px;
    font-size: .66rem;
    line-height: 1.35;
    white-space: nowrap;
    vertical-align: middle;
  }
  .chutes b { font-family: var(--titulo); font-weight: 400; text-align: right; max-width: 125px; overflow-wrap: anywhere; }
</style>
