<!--
  Fim da partida (FR-026 a FR-029): pódio, os demais em lista, os prêmios da noite
  e o botão do anfitrião para jogar de novo na mesma sala.
-->
<script lang="ts">
  import type { FotoFim, Premio } from "../../../compartilhado/mensagens.ts";
  import Boneco from "../componentes/Boneco.svelte";
  import Podio from "../componentes/Podio.svelte";
  import { enviar } from "../conexao.svelte.ts";
  import { jogadorDe, nomeDe } from "../formato.ts";

  let { foto }: { foto: FotoFim } = $props();

  const TEXTOS: Record<Premio["tipo"], { titulo: string; unidade: (n: number) => string; cor: string }> = {
    maiorTrouxa: { titulo: "Maior trouxa da noite", unidade: (n) => (n === 1 ? "vez trouxa" : "vezes trouxa"), cor: "rosa" },
    detector: { titulo: "Detector de trouxas", unidade: (n) => (n === 1 ? "voto certeiro" : "votos certeiros"), cor: "verde" },
  };

  let erro = $state("");
  let enviando = $state(false); // trava o botão até a resposta, contra toque duplo

  async function jogarDeNovo() {
    if (enviando) return;
    enviando = true;
    const resposta = await enviar("jogarDeNovo", {});
    enviando = false;
    erro = resposta.ok ? "" : resposta.erro;
  }
</script>

<section class="tela">
  <h2 class="faixa">FIM DE JOGO!</h2>

  <Podio podio={foto.podio} {foto} />

  {#if foto.demais.length}
    <ol class="demais">
      {#each foto.demais as colocado (colocado.id)}
        <li class:eu={colocado.id === foto.voce.id}>
          <span>{colocado.posicao}º</span>
          <Boneco tipo={jogadorDe(foto, colocado.id).boneco} tamanho={36} />
          <span>{nomeDe(foto, colocado.id)}</span>
          <b>{colocado.pontos}</b>
        </li>
      {/each}
    </ol>
  {/if}

  {#each foto.premios as premio (premio.tipo)}
    {@const texto = TEXTOS[premio.tipo]}
    <div class="caixa premio {texto.cor}">
      <h2>{texto.titulo}</h2>
      <div class="ganhadores">
        {#each premio.ids as id (id)}
          <div>
            <Boneco tipo={jogadorDe(foto, id).boneco} cor={premio.tipo === "maiorTrouxa" ? "laranja" : "verde"} expressao={premio.tipo === "maiorTrouxa" ? "susto" : "feliz"} tamanho={48} />
            <span class="nome">{nomeDe(foto, id)}</span>
          </div>
        {/each}
      </div>
      <p>{premio.quantidade} {texto.unidade(premio.quantidade)}</p>
    </div>
  {/each}

  <p class="erro" role="alert">{erro}</p>
  {#if foto.voce.anfitriao}
    <button class="botao comando" type="button" disabled={enviando} onclick={jogarDeNovo}>JOGAR DE NOVO</button>
  {:else}
    <p class="destaque">Quer mais? Peça ao anfitrião para jogar de novo!</p>
  {/if}
</section>

<style>
  .faixa {
    font-size: 2.3rem;
    background: var(--rosa);
    color: var(--amarelo);
    -webkit-text-stroke: 7px var(--traco);
    paint-order: stroke fill;
    border: 4px solid var(--traco);
    border-radius: 18px;
    box-shadow: 5px 5px 0 var(--traco);
    padding: 10px 8px;
    transform: rotate(-2deg);
  }
  .demais { display: flex; flex-direction: column; gap: 6px; }
  .demais li {
    display: grid;
    grid-template-columns: 28px 40px 1fr auto;
    align-items: center;
    gap: 8px;
    background: var(--branco);
    border: 3px solid var(--traco);
    border-radius: 14px;
    padding: 2px 10px;
    text-align: left;
    font-weight: 700;
  }
  .demais li.eu { background: var(--amarelo); }
  .demais b { font: 1.3rem var(--titulo); }
  .premio { display: flex; flex-direction: column; align-items: center; gap: 6px; animation: surgir .5s 2.2s ease-out backwards; }
  .ganhadores { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
  .ganhadores div { display: flex; flex-direction: column; align-items: center; }
</style>
