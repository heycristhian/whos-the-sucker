<!--
  Revelação (FR-017, FR-018): primeiro os votos, depois a resposta certa (2,5 s),
  e o trouxa só quando o anfitrião tocar no botão. Serve às fases "revelacao" e "trouxa",
  para a tela não piscar quando o anfitrião revela.
-->
<script lang="ts">
  import { onDestroy, untrack } from "svelte";
  import type { FotoRevelacao, FotoTrouxa } from "../../../compartilhado/mensagens.ts";
  import Avatar from "../componentes/Avatar.svelte";
  import CenaTrouxa from "../componentes/CenaTrouxa.svelte";
  import { enviar } from "../conexao.svelte.ts";
  import { comUnidade, jogadorDe, nomeDe } from "../formato.ts";

  let { foto }: { foto: FotoRevelacao | FotoTrouxa } = $props();

  // Quem chega já na fase do trouxa (recarregou a página) não espera nem revê a cena.
  const chegouNoTrouxa = untrack(() => foto.fase === "trouxa");
  let mostrarResposta = $state(chegouNoTrouxa);
  let cenaVista = $state(chegouNoTrouxa);

  const espera = setTimeout(() => (mostrarResposta = true), 2500);
  onDestroy(() => clearTimeout(espera));

  const trouxas = $derived(foto.fase === "trouxa" ? foto.trouxas : []);
  const mostrarCena = $derived(foto.fase === "trouxa" && !cenaVista && trouxas.length > 0);

  // Votos como barras, do mais votado para o menos votado.
  const votos = $derived(
    Object.entries(foto.contagemVotos)
      .map(([id, quantidade]) => ({ jogador: jogadorDe(foto, Number(id)), quantidade }))
      .sort((a, b) => b.quantidade - a.quantidade),
  );
  const maisVotos = $derived(Math.max(1, ...votos.map((v) => v.quantidade)));

  const avisoCriterio = $derived(
    foto.criterioAplicado !== foto.config.criterio
      ? "Nesta pergunta vale a diferença"
      : foto.criterioAplicado === "diferenca" ? "Vale a diferença" : "Vale a proporção",
  );
  // Depois do trouxa vem a tela dos chutes (parte 12). Sem chutes ela não existe: vai direto adiante.
  const textoAvancar = $derived(
    foto.fase === "trouxa" ? "VER OS CHUTES" : foto.ehUltimaRodada ? "VER O PÓDIO 🏆" : "VER PLACAR",
  );
  const podeAvancar = $derived(foto.fase === "trouxa" || foto.semChutes);

  let erro = $state("");
  let enviando = $state(false); // trava o botão até a resposta, contra toque duplo

  async function pedir(evento: "revelarTrouxa" | "avancar") {
    if (enviando) return;
    enviando = true;
    const resposta = evento === "avancar" ? await enviar("avancar", { de: foto.fase }) : await enviar("revelarTrouxa", {});
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }
</script>

{#if mostrarCena}
  <CenaTrouxa
    trouxas={trouxas.map((t) => jogadorDe(foto, t.id))}
    voceId={foto.voce.id}
    aoTerminar={() => (cenaVista = true)}
  />
{/if}

<section class="tela duas">
  <div class="coluna">
    <p class="caixa pergunta">{foto.pergunta.texto}</p>
    <div class="caixa">
      <h2>Os votos</h2>
      <ul class="barras">
        {#each votos as { jogador, quantidade } (jogador.id)}
          <li>
            <span>{nomeDe(foto, jogador.id)}</span>
            <div class="barra" style:--parte="{(quantidade / maisVotos) * 100}%"></div>
            <span>{quantidade}</span>
          </li>
        {:else}
          <li class="nenhum">Ninguém votou.</li>
        {/each}
      </ul>
    </div>
  </div>

  <div class="coluna" aria-live="polite">
    {#if mostrarResposta}
      <div class="caixa amarela surgir">
        <h2>A resposta certa</h2>
        <p class="gigante">{comUnidade(foto.respostaCerta, foto.pergunta)}</p>
        <p>{avisoCriterio}</p>
      </div>

      {#if foto.semChutes}
        <p class="caixa rosa destaque">Ninguém chutou nesta rodada: não tem trouxa!</p>
      {/if}

      <!-- O cartão só entra depois da cena: a cena surge aos poucos e o cartão por baixo
           apareceria nesse meio, entregando o trouxa antes da hora. -->
      {#if foto.fase === "trouxa" && !mostrarCena}
        <div class="caixa rosa surgir">
          <h2>{trouxas.length > 1 ? "Os trouxas são..." : "O trouxa é..."}</h2>
          <div class="trouxas">
            {#each trouxas as trouxa (trouxa.id)}
              {@const quem = jogadorDe(foto, trouxa.id)}
              <div class="trouxa">
                <Avatar jogador={quem} cor="laranja" expressao="susto" suando tamanho={100} />
                <span class="nome">{nomeDe(foto, trouxa.id)}</span>
                <p>chutou {comUnidade(trouxa.chute, foto.pergunta)}</p>
                {#if trouxa.votantes.length}
                  <p class="destaque">
                    {trouxa.votantes.length === 1 ? "1 pessoa sacou" : `${trouxa.votantes.length} pessoas sacaram`} (+1)
                  </p>
                  <ul class="votantes">
                    {#each trouxa.votantes as id (id)}
                      <li>
                        <Avatar jogador={jogadorDe(foto, id)} tamanho={40} />
                        <span class="nome">{nomeDe(foto, id)}</span>
                      </li>
                    {/each}
                  </ul>
                {:else}
                  <p class="destaque">Ninguém desconfiou!</p>
                {/if}
              </div>
            {/each}
          </div>
        </div>
      {/if}

      <p class="erro" role="alert">{erro}</p>
      {#if foto.voce.anfitriao}
        {#if podeAvancar}
          <button class="botao comando" type="button" disabled={enviando} onclick={() => pedir("avancar")}>{textoAvancar}</button>
        {:else}
          <button class="botao anfitriao comando" type="button" disabled={enviando} onclick={() => pedir("revelarTrouxa")}>Anfitrião: revelar o trouxa</button>
        {/if}
      {:else if !podeAvancar}
        <p class="destaque">Esperando o anfitrião revelar o trouxa...</p>
      {/if}
    {:else}
      <p class="destaque">E a resposta certa é...</p>
    {/if}
  </div>
</section>

<style>
  .barras { display: flex; flex-direction: column; gap: 5px; margin-top: 8px; }
  .barras li { display: grid; grid-template-columns: 70px 1fr 24px; align-items: center; gap: 6px; text-align: left; font-weight: 700; }
  .barras li span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .barras .nenhum { display: block; text-align: center; }
  .barra {
    height: 14px;
    width: var(--parte);
    min-width: 6px;
    background: var(--rosa);
    border: 2px solid var(--traco);
    border-radius: 99px;
    animation: crescer .8s ease-out;
  }
  .surgir { animation: surgir .5s ease-out; }
  .trouxas { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 6px; }
  .trouxa { display: flex; flex-direction: column; align-items: center; width: 100%; }
  .trouxa :global(.figura) { animation: sacudir .35s linear 6; }
  .votantes { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 4px; }
  .votantes li { display: flex; flex-direction: column; align-items: center; min-width: 52px; }
  .votantes :global(.figura) { animation: none; }

  @keyframes crescer { from { width: 0; } }
</style>
