<!--
  Pódio (FR-027): degraus na ordem 2º, 1º, 3º, revelados do 3º ao 1º.
  Empatados dividem o mesmo degrau. Coroa no campeão, medalhas de ouro, prata e bronze.
  A animação pula com um toque.
-->
<script lang="ts">
  import type { Colocado, Foto } from "../../../compartilhado/mensagens.ts";
  import { jogadorDe, nomeDe } from "../formato.ts";
  import Boneco from "./Boneco.svelte";

  interface Props {
    podio: Colocado[];
    foto: Foto; // para os nomes e bonecos
    grande?: boolean; // tela da TV
  }

  let { podio, foto, grande = false }: Props = $props();

  // Ordem dos degraus na tela: 2º à esquerda, 1º no meio, 3º à direita.
  const degraus = [
    { lugar: 2, medalha: "🥈", nome: "prata" },
    { lugar: 1, medalha: "🥇", nome: "ouro" },
    { lugar: 3, medalha: "🥉", nome: "bronze" },
  ];

  let pulado = $state(false);
</script>

<!-- Tocar no pódio mostra tudo de uma vez (no teclado: Enter ou Espaço). -->
<div
  class="podio"
  class:pulado
  class:grande
  role="button"
  tabindex="0"
  aria-label="Pódio. Toque para mostrar tudo."
  onclick={() => (pulado = true)}
  onkeydown={(e) => (e.key === "Enter" || e.key === " ") && (pulado = true)}
>
  {#each degraus as { lugar, medalha, nome } (lugar)}
    {@const aqui = podio.filter((c) => c.posicao === lugar)}
    {#if aqui.length}
      <div class="degrau lugar{lugar}">
        <ul>
          {#each aqui as colocado (colocado.id)}
            <li>
              {#if lugar === 1}
                <svg class="coroa" viewBox="0 0 40 26" aria-hidden="true"><path d="M4 23L2 5l10 8 8-11 8 11 10-8-2 18z" /></svg>
              {/if}
              <Boneco tipo={jogadorDe(foto, colocado.id).boneco} tamanho={(lugar === 1 ? 66 : 50) * (grande ? 1.5 : 1)} />
              <span class="nome">{nomeDe(foto, colocado.id)}</span>
            </li>
          {/each}
        </ul>
        <div class="bloco">
          <span class="medalha" role="img" aria-label="Medalha de {nome}">{medalha}</span>
          <b>{lugar}º</b>
          <span>{aqui[0]!.pontos} pts</span>
        </div>
      </div>
    {/if}
  {/each}
</div>

<style>
  .podio { display: flex; justify-content: center; align-items: flex-end; gap: 6px; cursor: pointer; }
  .degrau { flex: 1; max-width: 130px; display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; animation: surgir .6s ease-out backwards; }
  .grande .degrau { max-width: 220px; }
  .degrau ul { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 4px; }
  .degrau li { display: flex; flex-direction: column; align-items: center; }
  .coroa { width: 40px; height: 26px; fill: #ffd21f; stroke: var(--traco); stroke-width: 3; stroke-linejoin: round; margin-bottom: -4px; position: relative; z-index: 1; }
  .bloco {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: 3px solid var(--traco);
    border-radius: 12px 12px 4px 4px;
    box-shadow: 4px 4px 0 var(--traco);
    font-weight: 700;
  }
  .bloco b { font: 400 1.8rem var(--titulo); }
  .medalha { font-size: 1.8rem; }
  .lugar1 .bloco { min-height: 150px; background: #ffd21f; }
  .lugar2 .bloco { min-height: 128px; background: #dfe6ee; }
  .lugar3 .bloco { min-height: 112px; background: #e09a5b; }
  .grande .bloco { font-size: 1.4rem; }
  .grande .bloco b { font-size: 2.6rem; }

  /* Suspense: o 3º aparece primeiro e o campeão por último */
  .lugar2 { animation-delay: .8s; }
  .lugar1 { animation-delay: 1.6s; }
  .pulado .degrau { animation: none; }
</style>
