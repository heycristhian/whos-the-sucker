<!--
  Lobby: código e link da sala, quem já entrou e, para o anfitrião, as opções e o botão de começar.
-->
<script lang="ts">
  import type { Criterio, FotoLobby, Rodadas } from "../../../compartilhado/mensagens.ts";
  import { MAX_JOGADORES, MIN_JOGADORES } from "../../../compartilhado/mensagens.ts";
  import Boneco from "../componentes/Boneco.svelte";
  import Opcoes from "../componentes/Opcoes.svelte";
  import { enviar } from "../conexao.svelte.ts";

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
</script>

<!-- Na TV (espectador), duas colunas: código e jogadores de um lado, opções e botão do outro. -->
<section class="tela" class:duas={foto.voce.espectador}>
  <div class="coluna">
  <div class="caixa amarela">
    <p class="destaque">Código da sala</p>
    <p class="gigante codigo">{foto.codigo}</p>
    <p class="link">{link}</p>
    {#if podeCopiar}
      <button class="botao menor" type="button" onclick={copiar}>{copiado ? "Copiado!" : "Copiar link"}</button>
    {/if}
  </div>

  <div class="caixa">
    <h2>Na sala ({foto.jogadores.length} de {MAX_JOGADORES})</h2>
    <ul class="grade">
      {#each foto.jogadores as jogador (jogador.id)}
        <li>
          <Boneco tipo={jogador.boneco} />
          <span class="nome">{jogador.id === foto.voce.id ? "Você" : jogador.apelido}</span>
        </li>
      {/each}
    </ul>
    {#if foto.jogadores.length < MIN_JOGADORES}
      <p class="falta">Faltam {MIN_JOGADORES - foto.jogadores.length} para começar.</p>
    {/if}
  </div>
  </div>

  <div class="coluna">
  <p class="erro" role="alert">{erro}</p>

  {#if foto.voce.anfitriao}
    <Opcoes bind:rodadas bind:criterio aoMudar={salvarOpcoes} />
    <button class="botao comando" type="button" disabled={!foto.podeComecar || comecando} onclick={comecar}>COMEÇAR</button>
  {:else}
    <p class="caixa">
      {foto.config.rodadas} rodadas · vale a {textoCriterio}
    </p>
    <p class="destaque">Esperando o anfitrião começar...</p>
  {/if}
  </div>
</section>

<style>
  .codigo { letter-spacing: .15em; }
  .link { font-size: .8rem; overflow-wrap: anywhere; user-select: all; margin: 4px 0 8px; }
  .grade { margin-top: 8px; }
  .falta { margin-top: 8px; font-weight: 700; }
</style>
