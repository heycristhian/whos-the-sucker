<!--
  Lobby: código e link da sala, quem já entrou e, para o anfitrião, as opções e o botão de começar.
  Parte 2: a coroa mostra quem comanda; o anfitrião remove alguém tocando no boneco; no lobby da
  partida parada (menos de 4 na mesa), o anfitrião continua a partida ou a encerra (FR-017 a FR-018a).
  Parte 5: cada jogador adiciona, troca ou remove a própria foto aqui, antes de a partida começar.
  Parte 12: o cartão "Como pontuar" explica a pontuação a todos antes de começar.
-->
<script lang="ts">
  import type { Criterio, FotoLobby, JogadorVisivel, Rodadas } from "../../../compartilhado/mensagens.ts";
  import { MAX_JOGADORES, MIN_JOGADORES } from "../../../compartilhado/mensagens.ts";
  import Avatar from "../componentes/Avatar.svelte";
  import ComoPontuar from "../componentes/ComoPontuar.svelte";
  import Confirmar from "../componentes/Confirmar.svelte";
  import EscolhaFoto from "../componentes/EscolhaFoto.svelte";
  import Opcoes from "../componentes/Opcoes.svelte";
  import Remover from "../componentes/Remover.svelte";
  import { enviar, enviarFoto, jogo } from "../conexao.svelte.ts";
  import { urlDaFoto } from "../fotos.svelte.ts";

  let { foto }: { foto: FotoLobby } = $props();

  // Link que leva direto à sala. Na rede local, sai com o IP de quem abriu o jogo.
  const link = $derived(`${location.origin}/?sala=${foto.codigo}`);

  // Copiar só funciona em HTTPS ou localhost (research.md §6); fora disso o botão some.
  const podeCopiar = typeof navigator !== "undefined" && !!navigator.clipboard && window.isSecureContext;
  let copiado = $state(false);
  let erro = $state("");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      copiado = true;
      setTimeout(() => (copiado = false), 2000);
    } catch {
      erro = "Não deu para copiar. Toque no link acima, selecione e copie.";
    }
  }

  // Cópia local das opções, para o anfitrião mexer.
  // O $effect.pre copia o que vem do servidor antes de desenhar, a cada foto nova.
  let rodadas: Rodadas = $state(5);
  let criterio: Criterio = $state("diferenca");
  $effect.pre(() => {
    rodadas = foto.config.rodadas;
    criterio = foto.config.criterio;
  });

  async function salvarOpcoes() {
    const resposta = await enviar("configurar", { categoria: "gerais", rodadas, criterio });
    erro = resposta.ok ? "" : resposta.erro;
  }

  let comecando = $state(false); // trava o botão até a resposta, contra toque duplo

  async function comecar() {
    if (comecando) return;
    comecando = true;
    const resposta = await enviar("comecar", {});
    comecando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }

  const textoCriterio = $derived(foto.config.criterio === "diferenca" ? "diferença" : "proporção");

  // Quem está na mesa (caído há pouco ainda conta) e quem só espera vaga.
  const naMesa = $derived(foto.jogadores.filter((j) => j.situacao !== "aguardando").length);
  // Para começar contam só os conectados: quem está apagado espera na lista (parte 8).
  const prontos = $derived(foto.jogadores.filter((j) => j.situacao === "conectado").length);
  const parada = $derived(foto.partidaParada);
  const tv = $derived(foto.voce.espectador && !foto.voce.aguardando);

  // A própria foto (parte 5, FR-015): só quem joga, e só a sua.
  const eu = $derived(foto.voce.espectador ? null : (foto.jogadores.find((j) => j.id === foto.voce.id) ?? null));
  const minhaFoto = $derived(eu ? urlDaFoto(eu.id, eu.foto) : null);
  async function trocarFoto(nova: Blob | null) {
    const falha = await enviarFoto(nova);
    if (!falha) jogo.avisoFoto = "";
    return falha;
  }

  let removendo: JogadorVisivel | null = $state(null);
  let perguntandoEncerrar = $state(false);

  async function encerrarPartida() {
    perguntandoEncerrar = false;
    const resposta = await enviar("encerrarPartida", {});
    erro = resposta.ok ? "" : resposta.erro;
  }
</script>

<!-- Na TV (espectador), duas colunas: código e jogadores de um lado, opções e botão do outro. -->
<section class="tela" class:duas={tv}>
  <div class="coluna">
  <div class="caixa amarela">
    <p class="destaque">Código da sala</p>
    <p class="gigante codigo">{foto.codigo}</p>
    <p class="link">{link}</p>
    {#if podeCopiar}
      <button class="botao menor" type="button" onclick={copiar}>{copiado ? "Copiado!" : "Copiar link"}</button>
    {/if}
  </div>

  {#if parada}
    <div class="caixa rosa">
      <p class="destaque">Partida parada: esperando mais gente</p>
      <p>Rodadas jogadas: {parada.rodadasJogadas} de {parada.totalRodadas}. Os pontos estão guardados.</p>
    </div>
  {/if}

  <div class="caixa">
    <h2>Na sala ({naMesa} de {MAX_JOGADORES})</h2>
    <ul class="grade">
      {#each foto.jogadores as jogador (jogador.id)}
        {@const nome = jogador.id === foto.voce.id ? "Você" : jogador.apelido}
        {@const comanda = jogador.id === foto.anfitriaoId}
        <li>
          {#if foto.voce.anfitriao && jogador.id !== foto.voce.id}
            <button class="tocavel" type="button" aria-label="{nome}: tocar para remover" onclick={() => (removendo = jogador)}>
              <Avatar jogador={jogador} apagado={jogador.situacao !== "conectado"} />
            </button>
          {:else}
            <Avatar jogador={jogador} apagado={jogador.situacao !== "conectado"} />
          {/if}
          <span class="nome">{comanda ? "👑 " : ""}{nome}</span>
          {#if comanda}<span class="sr-only">(anfitrião)</span>{/if}
          {#if jogador.situacao === "aguardando"}<span class="nota">esperando vaga</span>{/if}
        </li>
      {/each}
    </ul>
    {#if prontos < MIN_JOGADORES}
      <p class="falta">
        Faltam {MIN_JOGADORES - prontos} para {parada ? "continuar" : "começar"}{naMesa > prontos ? " (quem está apagado não conta)" : ""}.
      </p>
    {/if}
  </div>

  <ComoPontuar />
  </div>

  <div class="coluna">
  <p class="erro" role="alert">{erro}</p>

  {#if eu}
    {#if jogo.avisoFoto}<p class="caixa rosa" role="status">{jogo.avisoFoto}</p>{/if}
    <EscolhaFoto url={minhaFoto} aoEscolher={trocarFoto} aoRemover={() => trocarFoto(null)} />
  {/if}

  {#if foto.voce.anfitriao && parada}
    <button class="botao comando" type="button" disabled={!foto.podeComecar || comecando} onclick={comecar}>CONTINUAR A PARTIDA</button>
    <button class="botao menor" type="button" onclick={() => (perguntandoEncerrar = true)}>Encerrar a partida</button>
  {:else if foto.voce.anfitriao}
    <Opcoes bind:rodadas bind:criterio aoMudar={salvarOpcoes} />
    <button class="botao comando" type="button" disabled={!foto.podeComecar || comecando} onclick={comecar}>COMEÇAR</button>
  {:else if parada}
    <p class="destaque">Esperando o anfitrião continuar...</p>
  {:else}
    <p class="caixa">
      {foto.config.rodadas} rodadas · vale a {textoCriterio}
    </p>
    <p class="destaque">Esperando o anfitrião começar...</p>
  {/if}
  </div>
</section>

{#if removendo}
  <Remover jogador={removendo} onfechar={() => (removendo = null)} />
{/if}
{#if perguntandoEncerrar}
  <Confirmar
    texto="Encerrar a partida e ir ao pódio com os pontos até aqui?"
    confirmar="ENCERRAR"
    onconfirmar={encerrarPartida}
    oncancelar={() => (perguntandoEncerrar = false)}
  />
{/if}

<style>
  .codigo { letter-spacing: .15em; }
  .link { font-size: .8rem; overflow-wrap: anywhere; user-select: all; margin: 4px 0 8px; }
  .grade { margin-top: 8px; }
  .falta { margin-top: 8px; font-weight: 700; }
  .tocavel { background: none; border: 0; padding: 0; cursor: pointer; }
  .nota { font-size: .75rem; }
  .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
