<!--
  Primeira tela: criar uma sala ou entrar numa.
  Se o endereço tiver ?sala=ABCD (link da sala), já abre em "entrar" com o código preenchido.
-->
<script lang="ts">
  import type { Boneco, Criterio, Rodadas } from "../../../compartilhado/mensagens.ts";
  import { ERROS } from "../../../compartilhado/mensagens.ts";
  import EscolhaBoneco from "../componentes/EscolhaBoneco.svelte";
  import Opcoes from "../componentes/Opcoes.svelte";
  import { enviarSemDesistir, guardarSessao } from "../conexao.svelte.ts";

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
  let demorando = $state(false); // a resposta passou de 8 s: avisa, mas continua esperando

  /** Envia criar ou entrar e avisa se demorar; nunca desiste antes da resposta. */
  async function pedir<E extends "criarSala" | "entrarSala">(evento: E, dados: Parameters<typeof enviarSemDesistir<E>>[1]) {
    enviando = true;
    erro = "";
    const aviso = setTimeout(() => (demorando = true), 8000);
    const resposta = await enviarSemDesistir(evento, dados);
    clearTimeout(aviso);
    demorando = false;
    enviando = false;
    return resposta;
  }

  // Com o link da sala, o código vem pronto. Se a sala não existir mais (ou já começou),
  // o campo do código volta a aparecer para a pessoa tentar outro.
  let codigoFixo = $state(codigoDoLink !== "");
  const ERROS_DA_SALA: string[] = [ERROS.salaInexistente, ERROS.partidaEmAndamento, ERROS.salaCheia];

  function esquecerLink() {
    codigoFixo = false;
    history.replaceState(null, "", "/"); // tira o ?sala= do endereço
  }

  async function criar(evento: SubmitEvent) {
    evento.preventDefault();
    const resposta = await pedir("criarSala", {
      config: { categoria: "gerais", rodadas, criterio, anfitriaoJoga },
      ...(anfitriaoJoga ? { apelido, boneco } : {}),
    });
    if (resposta.ok) guardarSessao({ codigo: resposta.codigo, token: resposta.token });
    else erro = resposta.erro;
    // Deu certo: o servidor manda a foto do lobby e o App troca de tela sozinho.
  }

  async function entrar(evento: SubmitEvent) {
    evento.preventDefault();
    const resposta = await pedir("entrarSala", { codigo, apelido, boneco });
    if (resposta.ok) guardarSessao({ codigo: resposta.codigo, token: resposta.token });
    else {
      erro = resposta.erro;
      if (ERROS_DA_SALA.includes(resposta.erro)) esquecerLink();
    }
  }

  function voltar() {
    modo = "escolher";
    erro = "";
    codigo = "";
    esquecerLink();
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
          <input bind:value={apelido} autocomplete="off" required />
        </label>
        <EscolhaBoneco bind:valor={boneco} />
      {/if}

      <p class="erro" role="alert">{erro}</p>
      {#if demorando}<p class="aviso" role="status">Demorando mais que o normal... esperando o servidor.</p>{/if}
      <button class="botao" type="submit" disabled={enviando}>CRIAR</button>
      <button class="botao menor" type="button" onclick={voltar}>Voltar</button>
    </form>

  {:else}
    <form class="tela" onsubmit={entrar}>
      <h2>Entrar na sala</h2>

      {#if codigoFixo}
        <p class="caixa destaque">Sala {codigo}</p>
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
        <input bind:value={apelido} autocomplete="off" required />
      </label>
      <EscolhaBoneco bind:valor={boneco} />

      <p class="erro" role="alert">{erro}</p>
      {#if demorando}<p class="aviso" role="status">Demorando mais que o normal... esperando o servidor.</p>{/if}
      <button class="botao" type="submit" disabled={enviando}>ENTRAR</button>
      <button class="botao menor" type="button" onclick={voltar}>{codigoFixo ? "Outra sala" : "Voltar"}</button>
    </form>
  {/if}
</section>

<style>
  .campo { display: flex; flex-direction: column; gap: 6px; }
</style>
