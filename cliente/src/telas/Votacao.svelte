<!--
  Votação: "Quem é o trouxa?" (FR-013 a FR-016).
  Chutes sem dono, do menor para o maior; a lista de jogadores para escolher e confirmar;
  quem ainda falta votar (nunca em quem cada um votou).
-->
<script lang="ts">
  import type { FotoVotacao } from "../../../compartilhado/mensagens.ts";
  import Avatar from "../componentes/Avatar.svelte";
  import { enviar } from "../conexao.svelte.ts";
  import { PONTO_DO_VOTO } from "../../../compartilhado/regras.ts";
  import { jogadorDe, numero } from "../formato.ts";
  import { tocarEfeito } from "../som.svelte.ts";

  let { foto }: { foto: FotoVotacao } = $props();

  let escolhido: number | null = $state(null);
  let erro = $state("");
  let enviando = $state(false);

  const jaVotou = $derived(foto.seuVoto !== null);
  const podeVotar = $derived(!foto.voce.espectador && !jaVotou);
  const outros = $derived(foto.jogadores.filter((j) => j.id !== foto.voce.id));
  const faltam = $derived(foto.quemFalta.map((id) => jogadorDe(foto, id)));

  // Lembrete de que o voto vale ponto (parte 12). Sem nenhum chute não há trouxa: não se promete nada.
  const lembrarPonto = $derived(!jaVotou && foto.chutes.length > 0);

  async function votar() {
    if (escolhido === null) return;
    enviando = true;
    const resposta = await enviar("votar", { id: escolhido });
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
    if (resposta.ok) tocarEfeito("clique"); // só neste aparelho (parte 7, FR-008)
  }

  async function encerrar() {
    if (enviando) return;
    enviando = true;
    const resposta = await enviar("encerrarVotacao", {});
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }
</script>

{#snippet lembrete()}
  <p class="lembrete">🎩 <strong>+{PONTO_DO_VOTO} ponto</strong> se acertar o trouxa</p>
{/snippet}

<section class="tela duas">
  <h2 class="faixa" class:votado={jaVotou} aria-live="polite">
    {jaVotou ? `Você votou em ${jogadorDe(foto, foto.seuVoto!).apelido}` : "QUEM É O TROUXA?"}
  </h2>

  <div class="coluna">
    <p class="caixa pergunta">{foto.pergunta.texto}</p>
    <p class="destaque">Os chutes da mesa, sem nome:</p>
    <p class="aviso-ordem">Do menor para o maior. A ordem não tem nada a ver com a ordem dos jogadores.</p>
    <ul class="chutes" aria-label="Chutes sem nome, do menor para o maior">
      {#each foto.chutes as valor, i (i)}
        <li><span aria-hidden="true">?</span>{numero(valor, foto.pergunta.ano)}</li>
      {:else}
        <li class="vazio">Ninguém chutou nesta rodada.</li>
      {/each}
    </ul>
  </div>

  <div class="coluna">
    {#if podeVotar}
      <p class="destaque" id="titulo-votaveis">De quem é o pior chute?</p>
      {#if lembrarPonto}{@render lembrete()}{/if}
      <ul class="grade" aria-labelledby="titulo-votaveis">
        {#each outros as jogador (jogador.id)}
          <li>
            <button type="button" aria-pressed={escolhido === jogador.id} onclick={() => (escolhido = jogador.id)}>
              <Avatar jogador={jogador} />
              <span class="nome">{jogador.apelido}</span>
            </button>
          </li>
        {/each}
      </ul>
      <button class="botao" type="button" disabled={escolhido === null || enviando} onclick={votar}>VOTAR</button>
    {/if}

    <p class="erro" role="alert">{erro}</p>

    {#if lembrarPonto && !podeVotar}{@render lembrete()}{/if}
    <p class="destaque" aria-live="polite">
      {#if faltam.length}
        {foto.voce.espectador ? "Votem no celular! " : ""}Falta votar ({faltam.length} de {foto.jogadores.length}):
      {:else}
        Todo mundo votou!
      {/if}
    </p>
    <ul class="faltam" aria-label="Quem ainda não votou">
      {#each faltam as jogador (jogador.id)}
        <li>
          <Avatar jogador={jogador} cor="cinza" expressao="seria" tamanho={42} />
          <span class="nome">{jogador.id === foto.voce.id ? "Você" : jogador.apelido}</span>
        </li>
      {/each}
    </ul>

    {#if foto.voce.anfitriao}
      <button class="botao anfitriao comando" type="button" disabled={enviando} onclick={encerrar}>Anfitrião: encerrar votação</button>
    {/if}
  </div>
</section>

<style>
  /* Chamada da votação: precisa saltar aos olhos */
  .faixa {
    font-size: 2.3rem;
    line-height: 1.05;
    background: var(--rosa);
    color: var(--amarelo);
    -webkit-text-stroke: 7px var(--traco);
    paint-order: stroke fill;
    border: 4px solid var(--traco);
    border-radius: 18px;
    box-shadow: 5px 5px 0 var(--traco);
    padding: 12px 8px;
    transform: rotate(-2deg);
    animation: chamar 1.2s ease-in-out infinite;
  }
  .faixa.votado { font-size: 1.5rem; background: var(--verde); color: var(--branco); animation: none; }
  :global(.tela.duas) > .faixa { grid-column: 1 / -1; }

  .chutes { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
  .chutes li {
    display: flex;
    align-items: center;
    gap: 6px;
    background: var(--branco);
    border: 3px dashed var(--traco);
    border-radius: 12px;
    padding: 2px 12px 2px 6px;
    font: 1.4rem var(--titulo);
  }
  .chutes li.vazio { font: 700 1rem var(--texto); padding: 6px 12px; }
  /* "?" no lugar do dono: o chute é anônimo */
  .chutes li > span {
    display: grid;
    place-items: center;
    width: 1.2em;
    height: 1.2em;
    border-radius: 50%;
    background: var(--pele-cinza);
    border: 2px solid var(--traco);
    font-size: .7em;
  }
  .aviso-ordem { font-size: .85rem; font-weight: 600; opacity: .8; margin-top: -4px; }

  .lembrete {
    align-self: center;
    background: var(--amarelo);
    border: 2px solid var(--traco);
    border-radius: 99px;
    padding: 1px 12px;
    margin-top: -6px;
    font-size: .9rem;
  }

  .faltam { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
  .faltam li { display: flex; flex-direction: column; align-items: center; min-width: 52px; }
</style>
