<!--
  Primeira tela: criar uma sala ou entrar numa.
  Se o endereço tiver ?sala=ABCD (link da sala), já abre em "entrar" com o código preenchido.
  Parte 2:
  - Quem saiu ou foi removido vê "Voltar para a sala como (apelido)" (FR-013).
  - Num aparelho sem sessão, com gente ausente na sala, aparece "Já estava jogando?": tocar no
    boneco pede ao anfitrião para voltar por este aparelho (FR-023, FR-024).
-->
<script lang="ts">
  import type { Boneco, Criterio, InfoSala, Rodadas } from "../../../compartilhado/mensagens.ts";
  import { ERROS } from "../../../compartilhado/mensagens.ts";
  import Avatar from "../componentes/Avatar.svelte";
  import EscolhaBoneco from "../componentes/EscolhaBoneco.svelte";
  import EscolhaFoto from "../componentes/EscolhaFoto.svelte";
  import Opcoes from "../componentes/Opcoes.svelte";
  import { urlDeImagem } from "../fotos.svelte.ts";
  import { enviar, enviarFoto, enviarSemDesistir, esquecerSessao, guardarSessao, jogo, lerSessao } from "../conexao.svelte.ts";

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

  // Foto opcional (parte 5): preparada aqui, enviada logo depois de entrar (research.md §5).
  let foto: Blob | null = $state(null);
  let previa: string | null = $state(null);
  function escolherFoto(nova: Blob | null) {
    if (previa) URL.revokeObjectURL(previa);
    foto = nova;
    previa = nova ? URL.createObjectURL(nova) : null;
  }
  $effect(() => () => {
    if (previa) URL.revokeObjectURL(previa);
  });

  /** Já está na sala: manda a foto escolhida. Se falhar, entra mesmo assim e o lobby avisa (FR-014). */
  async function mandarFoto() {
    if (!foto) return;
    const erroFoto = await enviarFoto(foto);
    jogo.avisoFoto = erroFoto ? "Não deu para enviar sua foto. Tente de novo aqui no lobby." : "";
  }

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
  const ERROS_DA_SALA: string[] = [ERROS.salaInexistente, ERROS.salaCheia];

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
    if (resposta.ok) {
      guardarSessao({ codigo: resposta.codigo, token: resposta.token }, anfitriaoJoga ? apelido.trim() : null, anfitriaoJoga ? boneco : null);
      if (anfitriaoJoga) await mandarFoto();
    } else erro = resposta.erro;
    // Deu certo: o servidor manda a foto do lobby e o App troca de tela sozinho.
  }

  async function entrar(evento: SubmitEvent) {
    evento.preventDefault();
    const resposta = await pedir("entrarSala", { codigo, apelido, boneco });
    if (resposta.ok) {
      guardarSessao({ codigo: resposta.codigo, token: resposta.token }, apelido.trim(), boneco);
      await mandarFoto();
    } else {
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

  /* ---------- Voltar para a sala (parte 2) ---------- */

  // Sessão de quem saiu ou perdeu o lugar: vale para a sala do link ou, sem link, para a última sala.
  let saida = $state(lerSessao());
  let salaConferida = $state(false); // parte 8: o botão só aparece se a sala ainda existe
  const podeVoltar = $derived(salaConferida && !!saida?.saiu && (!codigoDoLink || saida.codigo === codigoDoLink));

  $effect(() => {
    const codigoSaida = saida?.saiu ? saida.codigo : null;
    if (!codigoSaida) return;
    void enviar("consultarSala", { codigo: codigoSaida }).then((resposta) => {
      if (resposta.ok) salaConferida = true;
      else if (resposta.erro === ERROS.salaInexistente) {
        // A sala acabou: esquece a lembrança e não oferece a volta (FR-008).
        esquecerSessao();
        saida = null;
      }
    });
  });

  async function voltarParaSala() {
    if (!saida) return;
    enviando = true;
    erro = "";
    const resposta = await enviar("voltar", { codigo: saida.codigo, token: saida.token });
    enviando = false;
    if (resposta.ok) {
      guardarSessao(saida, saida.apelido, saida.boneco); // desliga a marca: a foto da sala chega em seguida
      jogo.aviso = "";
      return;
    }
    // Sem lugar para voltar (lobby sem partida, sala apagada, lugar assumido): entra de novo.
    const { codigo: sala, apelido: nome, boneco: personagem } = saida;
    esquecerSessao();
    saida = null;
    if (resposta.erro !== ERROS.semSala) {
      erro = resposta.erro;
      return;
    }
    codigo = sala;
    if (nome) apelido = nome;
    if (personagem) boneco = personagem;
    if (!nome || !personagem) {
      modo = "entrar"; // anfitrião que só assistia: escolhe apelido e personagem para jogar
      return;
    }
    // Parte 8: entra de novo, com o mesmo apelido e personagem, sem digitar nada (FR-009).
    const entrada = await pedir("entrarSala", { codigo: sala, apelido: nome, boneco: personagem });
    if (entrada.ok) {
      guardarSessao({ codigo: entrada.codigo, token: entrada.token }, nome, personagem);
      jogo.aviso = "";
      await mandarFoto();
      return;
    }
    // Recusada (apelido pego, sala cheia...): o aviso e o formulário já preenchidos (FR-010).
    modo = "entrar";
    erro = entrada.erro;
  }

  /* ---------- Já estava jogando? (parte 2, US5) ---------- */

  let info: InfoSala | null = $state(null);

  // Fotos dos ausentes (parte 5): vêm na consulta, só para mostrar quem é quem aqui.
  const fotosAusentes = $derived.by(() => {
    const urls = new Map<number, string>();
    for (const ausente of info?.ausentes ?? []) {
      if (ausente.foto) urls.set(ausente.id, urlDeImagem(ausente.foto));
    }
    return urls;
  });
  $effect(() => {
    const urls = fotosAusentes;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  });
  let pedindo = $state(false); // esperando o anfitrião aprovar

  // Link de uma sala onde este aparelho não tem lugar: pergunta quem está ausente.
  $effect(() => {
    if (!codigoDoLink || (saida && saida.codigo === codigoDoLink)) return;
    void enviar("consultarSala", { codigo: codigoDoLink }).then((resposta) => {
      if (resposta.ok) info = resposta;
    });
  });

  async function pedirVolta(id: number) {
    erro = "";
    const resposta = await enviar("pedirVolta", { codigo: codigoDoLink, id });
    if (resposta.ok) pedindo = true;
    else erro = resposta.erro;
  }

  // O anfitrião recusou (ou o pedido deixou de valer): volta ao formulário com o motivo.
  $effect(() => {
    if (!jogo.voltaRecusada) return;
    erro = jogo.voltaRecusada;
    jogo.voltaRecusada = "";
    pedindo = false;
    void enviar("consultarSala", { codigo: codigoDoLink }).then((resposta) => {
      info = resposta.ok ? resposta : null;
    });
  });
</script>

<section class="tela">
  {#if jogo.aviso}
    <p class="caixa rosa destaque" role="status">{jogo.aviso}</p>
  {/if}

  {#if podeVoltar && saida}
    <button class="botao verde" type="button" disabled={enviando} onclick={voltarParaSala}>
      VOLTAR PARA A SALA {saida.codigo}{saida.apelido ? ` COMO ${saida.apelido.toUpperCase()}` : ""}
    </button>
  {/if}

  {#if pedindo}
    <p class="caixa destaque" role="status">Esperando o anfitrião aprovar...</p>
    <button class="botao menor" type="button" onclick={() => (pedindo = false)}>Entrar como novo</button>

  {:else if modo === "escolher"}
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
        <EscolhaFoto url={previa} aoEscolher={escolherFoto} aoRemover={() => escolherFoto(null)} />
      {/if}

      <p class="erro" role="alert">{erro}</p>
      {#if demorando}<p class="aviso" role="status">Demorando mais que o normal... esperando o servidor.</p>{/if}
      <button class="botao" type="submit" disabled={enviando}>CRIAR</button>
      <button class="botao menor" type="button" onclick={voltar}>Voltar</button>
    </form>

  {:else}
    <form class="tela" onsubmit={entrar}>
      <h2>Entrar na sala</h2>

      {#if codigoFixo && info && info.ausentes.length > 0}
        <div class="caixa amarela">
          <p class="destaque">Já estava jogando?</p>
          <p>Toque em você para voltar por este aparelho.</p>
          <ul class="grade">
            {#each info.ausentes as ausente (ausente.id)}
              <li>
                <button type="button" onclick={() => pedirVolta(ausente.id)}>
                  <Avatar jogador={{ ...ausente, foto: null }} url={fotosAusentes.get(ausente.id) ?? null} cor="cinza" expressao="seria" />
                  <span class="nome">{ausente.apelido}</span>
                </button>
              </li>
            {/each}
          </ul>
        </div>
        <p class="destaque">Ou entre como novo:</p>
      {/if}

      {#if codigoFixo && info?.emAndamento}
        <p class="aviso">A partida já começou: você assiste e joga na próxima.</p>
      {/if}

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
      <EscolhaFoto url={previa} aoEscolher={escolherFoto} aoRemover={() => escolherFoto(null)} />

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
