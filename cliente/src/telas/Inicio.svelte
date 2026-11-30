<!--
  Primeira tela: criar uma sala ou entrar numa.
  Se o endereço tiver ?sala=ABCD (link da sala), já abre em "entrar" com o código preenchido.
-->
<script lang="ts">
  import type { Boneco, Criterio, Rodadas } from "../../../compartilhado/mensagens.ts";
  import { MAX_APELIDO } from "../../../compartilhado/mensagens.ts";
  import EscolhaBoneco from "../componentes/EscolhaBoneco.svelte";
  import Opcoes from "../componentes/Opcoes.svelte";
  import { enviar, guardarSessao } from "../conexao.svelte.ts";

  // Código vindo do link da sala, se houver.
  const codigoDoLink = (new URLSearchParams(location.search).get("sala") ?? "").trim().toUpperCase();

  let modo: "escolher" | "criar" | "entrar" = $state(codigoDoLink ? "entrar" : "escolher");

  // Campos dos formulários
  let codigo = $state(codigoDoLink);
  let apelido = $state("");
  let boneco: Boneco = $state("menina");
  let rodadas: Rodadas = $state(5);
  let criterio: Criterio = $state("diferenca");
  let anfitriaoJoga = $state(true);

  let erro = $state("");
  let enviando = $state(false);

  async function criar(evento: SubmitEvent) {
    evento.preventDefault();
    enviando = true;
    erro = "";
    const resposta = await enviar("criarSala", {
      config: { categoria: "gerais", rodadas, criterio, anfitriaoJoga },
      ...(anfitriaoJoga ? { apelido, boneco } : {}),
    });
    enviando = false;
    if (resposta.ok) guardarSessao({ codigo: resposta.codigo, token: resposta.token });
    else erro = resposta.erro;
    // Deu certo: o servidor manda a foto do lobby e o App troca de tela sozinho.
  }

  async function entrar(evento: SubmitEvent) {
    evento.preventDefault();
    enviando = true;
    erro = "";
    const resposta = await enviar("entrarSala", { codigo, apelido, boneco });
    enviando = false;
    if (resposta.ok) guardarSessao({ codigo: resposta.codigo, token: resposta.token });
    else erro = resposta.erro;
  }

  function voltar() {
    modo = "escolher";
    erro = "";
  }
</script>

<section class="tela">
  {#if modo === "escolher"}
    <p class="caixa destaque">Quem chutar mais longe da resposta certa é o trouxa!</p>
    <button class="botao" type="button" onclick={() => (modo = "criar")}>CRIAR SALA</button>
    <button class="botao amarela" type="button" onclick={() => (modo = "entrar")}>ENTRAR NUMA SALA</button>

  {:else if modo === "criar"}
    <form class="tela" onsubmit={criar}>
      <h2>Nova sala</h2>
      <Opcoes bind:rodadas bind:criterio />

      <fieldset>
        <legend class="destaque">Você vai...</legend>
        <label class="escolha">
          <input type="radio" name="papel" value={true} bind:group={anfitriaoJoga} />
          <strong>Jogar</strong>
        </label>
        <label class="escolha">
          <input type="radio" name="papel" value={false} bind:group={anfitriaoJoga} />
          <strong>Só assistir</strong>
        </label>
      </fieldset>
      <p class="aviso">Vai espelhar o celular numa TV? Escolha <strong>Só assistir</strong>.</p>

      {#if anfitriaoJoga}
        <label class="campo">
          <span class="destaque">Seu apelido</span>
          <input bind:value={apelido} maxlength={MAX_APELIDO} autocomplete="off" required />
        </label>
        <EscolhaBoneco bind:valor={boneco} />
      {/if}

      <p class="erro" role="alert">{erro}</p>
      <button class="botao" type="submit" disabled={enviando}>CRIAR</button>
      <button class="botao menor" type="button" onclick={voltar}>Voltar</button>
    </form>

  {:else}
    <form class="tela" onsubmit={entrar}>
      <h2>Entrar na sala</h2>

      {#if codigoDoLink}
        <p class="caixa destaque">Sala {codigoDoLink}</p>
      {:else}
        <label class="campo">
          <span class="destaque">Código da sala</span>
          <input
            bind:value={codigo}
            oninput={() => (codigo = codigo.toUpperCase())}
            maxlength="4"
            autocomplete="off"
            autocapitalize="characters"
            required
          />
        </label>
      {/if}

      <label class="campo">
        <span class="destaque">Seu apelido</span>
        <input bind:value={apelido} maxlength={MAX_APELIDO} autocomplete="off" required />
      </label>
      <EscolhaBoneco bind:valor={boneco} />

      <p class="erro" role="alert">{erro}</p>
      <button class="botao" type="submit" disabled={enviando}>ENTRAR</button>
      {#if !codigoDoLink}
        <button class="botao menor" type="button" onclick={voltar}>Voltar</button>
      {/if}
    </form>
  {/if}
</section>

<style>
  .campo { display: flex; flex-direction: column; gap: 6px; }
</style>
