<!--
  Duelo da bomba (parte 3, FR-017 a FR-021). Uma tela só para o duelo inteiro: a etapa da foto
  diz o que mostrar. Quem comanda tudo é o servidor; esta tela só desenha e envia o chute.
  - abertura: cena de abertura (pulável só aqui) e, depois de pulada, "Prepare-se...";
  - pergunta: pergunta, duelistas, bomba acesa (sem tempo: ninguém sabe quando explode),
    últimos chutes e o campo de chute só para quem está com a bomba;
  - acerto: a resposta certa por 2 s, com a bomba parada;
  - explosao: a cena da explosão, que não pode ser pulada;
  - vencedor: quem ganhou e o lugar, e o botão do anfitrião.
-->
<script lang="ts">
  import type { FotoDuelo } from "../../../compartilhado/mensagens.ts";
  import AberturaDuelo from "../componentes/AberturaDuelo.svelte";
  import Avatar from "../componentes/Avatar.svelte";
  import ChutesDuelo from "../componentes/ChutesDuelo.svelte";
  import ExplosaoDuelo from "../componentes/ExplosaoDuelo.svelte";
  import { enviar } from "../conexao.svelte.ts";
  import { tocarEfeito } from "../som.svelte.ts";
  import { comUnidade, jogadorDe, nomeDe } from "../formato.ts";

  let { foto }: { foto: FotoDuelo } = $props();

  /* ---------- Abertura pulada neste aparelho ----------
     Vale para um duelo só: cada duelo novo (outro lugar ou outros duelistas) mostra a abertura de novo. */
  let pulouDuelo = $state("");
  const chaveDuelo = $derived(`${foto.lugar}:${foto.duelistas.join(",")}`);
  const mostrarAbertura = $derived(foto.etapa === "abertura" && pulouDuelo !== chaveDuelo);

  /* ---------- Chute ---------- */
  let texto = $state("");
  let erro = $state("");
  let enviando = $state(false);

  const minhaVez = $derived(foto.etapa === "pergunta" && foto.comBomba !== null && foto.comBomba === foto.voce.id);
  const ultimaDica = $derived(foto.chutes[0]?.dica);

  // Pergunta nova ou bomba em outra mão: o campo começa limpo. Compara com a vez anterior, porque
  // cada foto é um objeto novo (outras mudanças, como alguém cair, não podem apagar o que se digita).
  let vezAnterior = "";
  $effect.pre(() => {
    const vez = `${foto.pergunta?.texto ?? ""}|${foto.comBomba ?? ""}`;
    if (vez === vezAnterior) return;
    vezAnterior = vez;
    texto = "";
    erro = "";
  });

  // Parte 9: o campo guarda o foco entre os chutes, para o teclado do celular não fechar.
  let campo: HTMLInputElement | null = $state(null);

  async function chutar(evento: SubmitEvent) {
    evento.preventDefault();
    campo?.focus(); // ainda dentro do toque: o Safari do iPhone só mantém o teclado assim
    if (enviando) return;
    enviando = true;
    const resposta = await enviar("chutarDuelo", { texto });
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
    if (resposta.ok) texto = ""; // o teclado fica aberto para o próximo chute
    campo?.focus(); // se a vez continua, o campo segue pronto (se a bomba passou, ele já sumiu)
  }

  /* ---------- Botão do anfitrião ---------- */
  let avancando = $state(false);
  async function avancar() {
    if (avancando) return;
    avancando = true;
    const resposta = await enviar("avancar", { de: "duelo" });
    avancando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }

  // Efeito de acerto, uma vez por pergunta: cada foto é um objeto novo, então compara com a última
  // pergunta que já tocou (parte 4, FR-017).
  let acertoTocado = "";
  $effect(() => {
    if (foto.etapa !== "acerto" || !foto.pergunta || foto.pergunta.texto === acertoTocado) return;
    acertoTocado = foto.pergunta.texto;
    tocarEfeito("acerto");
  });

  const posicaoDe = (id: number) => foto.eliminados.find((e) => e.id === id)?.posicao;
</script>

<section class="tela">
  <h2 class="faixa">💣 DUELO DA BOMBA</h2>
  <p class="destaque centro">Valendo o {foto.lugar}º lugar</p>

  <ul class="duelistas" aria-label="Duelistas">
    {#each foto.duelistas as id (id)}
      {@const jogador = jogadorDe(foto, id)}
      {@const posicao = posicaoDe(id)}
      {@const comBomba = foto.comBomba === id}
      <li class:com-bomba={comBomba} class:fora={posicao !== undefined}>
        <Avatar
          jogador={jogador}
          cor={comBomba ? "laranja" : "verde"}
          expressao={comBomba ? "susto" : "feliz"}
          suando={comBomba}
          tamanho={foto.duelistas.length > 4 ? 52 : 70}
          apagado={posicao !== undefined || jogador.situacao !== "conectado"}
        />
        <span class="nome">{nomeDe(foto, id)}</span>
        {#if posicao !== undefined}<small class="pilula">{posicao}º</small>{/if}
        {#if comBomba}<span class="bomba-mao" aria-label="está com a bomba">💣</span>{/if}
      </li>
    {/each}
  </ul>

  {#if foto.etapa === "abertura" && !mostrarAbertura}
    <p class="caixa amarela destaque centro" role="status">Prepare-se...</p>
  {/if}

  {#if (foto.etapa === "pergunta" || foto.etapa === "acerto") && foto.pergunta}
    <p class="caixa pergunta">{foto.pergunta.texto}</p>

    {#if foto.etapa === "acerto" && foto.respostaCerta !== null}
      <p class="caixa verde destaque centro" role="status">
        Acertou! Resposta: {comUnidade(foto.respostaCerta, foto.pergunta)}. A bomba vai passar...
      </p>
    {:else if foto.bombaParada}
      <p class="caixa amarela destaque centro" role="status">
        A bomba espera {nomeDe(foto, foto.comBomba!)} voltar.
      </p>
    {/if}

    {#if ultimaDica === "mais" || ultimaDica === "menos"}
      <p class="dica" class:menos={ultimaDica === "menos"} aria-live="assertive">
        {ultimaDica === "mais" ? "É MAIS!" : "É MENOS!"}
      </p>
    {/if}

    {#if minhaVez}
      <form class="coluna" onsubmit={chutar} novalidate>
        <label for="chute-duelo" class="destaque">
          A bomba está com você! Chuta, em {foto.pergunta.unidade}!
        </label>
        <!-- svelte-ignore a11y_autofocus: é a única ação possível de quem está com a bomba -->
        <input id="chute-duelo" bind:this={campo} bind:value={texto} inputmode="numeric" autocomplete="off" placeholder="?" autofocus />
        <!-- O toque no botão não tira o foco do campo (parte 9): o teclado continua aberto. -->
        <button class="botao" type="submit" disabled={enviando || texto.trim() === ""} onmousedown={(e) => e.preventDefault()}>CHUTAR!</button>
      </form>
    {:else if foto.etapa === "pergunta" && foto.comBomba !== null}
      <p class="aviso centro">Vez de {nomeDe(foto, foto.comBomba)}: só quem está com a bomba chuta.</p>
    {/if}

    <ChutesDuelo chutes={foto.chutes} pergunta={foto.pergunta} />
  {/if}

  {#if foto.etapa === "vencedor" && foto.vencedor !== null}
    {@const vencedor = jogadorDe(foto, foto.vencedor)}
    <div class="vencedor" role="status">
      <Avatar jogador={vencedor} expressao="feliz" tamanho={120} />
      <p class="gigante">{nomeDe(foto, foto.vencedor)}</p>
      <p class="destaque">ficou com o {foto.lugar}º lugar!</p>
    </div>
    {#if foto.voce.anfitriao}
      <button class="botao" type="button" onclick={avancar} disabled={avancando}>
        {foto.ultimoDuelo ? "VER O PÓDIO" : "PRÓXIMO DUELO"}
      </button>
    {:else}
      <p class="aviso centro">Esperando o anfitrião seguir.</p>
    {/if}
  {/if}

  <p class="erro" role="alert">{erro}</p>
</section>

{#if mostrarAbertura}
  <AberturaDuelo
    lugar={foto.lugar}
    duelistas={foto.duelistas.map((id) => jogadorDe(foto, id))}
    voceId={foto.voce.id}
    aoPular={() => (pulouDuelo = chaveDuelo)}
  />
{/if}

{#if foto.etapa === "explosao" && foto.explodiu !== null}
  <ExplosaoDuelo perdeu={jogadorDe(foto, foto.explodiu)} voceId={foto.voce.id} />
{/if}

<style>
  .centro { text-align: center; }
  .duelistas { list-style: none; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 0; margin: 0; }
  .duelistas li {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 84px;
    padding: 6px;
    border-radius: 16px;
    border: 3px solid transparent;
  }
  .duelistas .com-bomba { background: var(--amarelo); border-color: var(--traco); animation: sacudir .3s linear infinite; }
  .duelistas .fora { opacity: .6; }
  .bomba-mao { position: absolute; top: -10px; right: -4px; font-size: 2rem; }
  .dica { text-align: center; font: 2rem var(--titulo); color: #0a6b2d; -webkit-text-stroke: 1px var(--traco); }
  .dica.menos { color: #b0123c; }
  .vencedor {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    background: var(--amarelo);
    border: 3px solid var(--traco);
    border-radius: 18px;
    box-shadow: 4px 4px 0 var(--traco);
    padding: 18px;
    animation: surgir .5s ease-out;
  }

  @keyframes sacudir { 25% { transform: rotate(-3deg); } 75% { transform: rotate(3deg); } }
  @keyframes surgir { from { opacity: 0; transform: scale(.8); } }
  @media (prefers-reduced-motion: reduce) {
    .duelistas .com-bomba, .vencedor { animation: none; }
  }
</style>
