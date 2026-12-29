<!--
  Fase de chute: bomba, pergunta, campo para chutar e a mesa.
  Depois do chute, a pergunta encolhe e a mesa vira o destaque (FR-012a).
  Ao terminar, mostra o motivo e "Hora de votar" durante a pausa de 2,5 s (FR-010a).
-->
<script lang="ts">
  import { onDestroy } from "svelte";
  import type { FotoChute } from "../../../compartilhado/mensagens.ts";
  import Bomba from "../componentes/Bomba.svelte";
  import Mesa from "../componentes/Mesa.svelte";
  import { enviar } from "../conexao.svelte.ts";
  import { comUnidade } from "../formato.ts";
  import { tocarEfeito } from "../som.svelte.ts";

  let { foto }: { foto: FotoChute } = $props();

  /* ---------- Cronômetro ----------
     O servidor manda quanto falta. Entre uma foto e outra, a tela desconta sozinha
     só para a bomba andar; quem encerra a fase é sempre o servidor (research.md §9). */
  let base = $state(0); // restanteMs da última foto
  let recebidaEm = $state(0); // quando ela chegou
  let agora = $state(performance.now());

  $effect.pre(() => {
    base = foto.restanteMs;
    recebidaEm = performance.now();
  });

  const relogio = setInterval(() => (agora = performance.now()), 200);
  onDestroy(() => clearInterval(relogio));

  // Parado no fim do chute e durante a pausa: mostra o que o servidor mandou.
  const congelado = $derived(foto.encerramento !== null || foto.pausa !== null);
  const restanteMs = $derived(congelado ? base : Math.max(0, base - (agora - recebidaEm)));
  const acabou = $derived(foto.encerramento === "tempo" || restanteMs === 0);
  const tenso = $derived(!congelado && restanteMs > 0 && restanteMs <= 10_000);

  /* ---------- Chute ---------- */
  let texto = $state("");
  let erro = $state("");
  let enviando = $state(false);

  const jaChutou = $derived(foto.seuChute !== null);
  const podeChutar = $derived(!foto.voce.espectador && !jaChutou && !foto.encerramento);
  // Depois do chute, a mesa vira o destaque. Na TV (espectador) a pergunta continua grande para todos lerem.
  const acompanhando = $derived(jaChutou || (foto.encerramento !== null && !foto.voce.espectador));
  const rotulo = $derived(foto.pergunta.ano ? "Chuta aí o ano!" : `Chuta aí, em ${foto.pergunta.unidade}!`);

  async function chutar(evento: SubmitEvent) {
    evento.preventDefault();
    enviando = true;
    const resposta = await enviar("chutar", { texto });
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
    if (resposta.ok) {
      tocarEfeito("clique"); // só neste aparelho (parte 7, FR-008)
      (document.activeElement as HTMLElement | null)?.blur(); // fecha o teclado do celular
    }
  }

  const aviso = $derived.by(() => {
    if (foto.encerramento === "todos") return "Todo mundo chutou! Hora de votar.";
    if (foto.encerramento === "tempo") {
      return !foto.voce.espectador && !jaChutou
        ? "Tempo esgotado! Você ficou sem chutar. Hora de votar."
        : "Tempo esgotado! Hora de votar.";
    }
    return "";
  });
</script>

<section class="tela duas" class:acompanhando>
  <div class="coluna">
    <p class="pilula rodada">Rodada {foto.numeroRodada}/{foto.totalRodadas}</p>
    <Bomba {restanteMs} pequena={acompanhando} />
    <p class="caixa pergunta">{foto.pergunta.texto}</p>

    {#if podeChutar}
      <form class="coluna" onsubmit={chutar} novalidate>
        <label for="chute" class="destaque">{rotulo}</label>
        <input id="chute" bind:value={texto} inputmode="decimal" autocomplete="off" placeholder="?" disabled={acabou} />
        <button class="botao" type="submit" disabled={enviando || acabou || texto.trim() === ""}>CHUTAR!</button>
      </form>
    {:else if jaChutou}
      <p class="caixa verde destaque">Seu chute: {comUnidade(foto.seuChute!, foto.pergunta)}</p>
    {/if}

    <p class="erro" role="alert">{erro}</p>
    {#if aviso}<p class="erro" role="status">{aviso}</p>{/if}
  </div>

  <Mesa jogadores={foto.jogadores} quemChutou={foto.quemChutou} voceId={foto.voce.id} {tenso} {acabou} podeRemover={foto.voce.anfitriao} />
</section>

<style>
  .rodada { align-self: flex-start; }
  /* Depois do chute a pergunta encolhe e a mesa cresce */
  .acompanhando .pergunta { font-size: .95rem; padding: 8px; }
  .acompanhando :global(.mesa) { max-width: clamp(270px, calc(100dvh - 330px), 400px); }
</style>
