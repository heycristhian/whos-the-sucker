<!--
  Opções da partida: número de rodadas e critério de distância, com explicação.
  Usado ao criar a sala e no lobby (pelo anfitrião).
  Exemplo: <Opcoes bind:rodadas bind:criterio aoMudar={salvar} />
-->
<script lang="ts">
  import type { Criterio, Rodadas } from "../../../compartilhado/mensagens.ts";
  import { OPCOES_RODADAS } from "../../../compartilhado/mensagens.ts";

  interface Props {
    rodadas?: Rodadas;
    criterio?: Criterio;
    /** Chamado depois de cada mudança (o lobby usa para avisar o servidor). */
    aoMudar?: () => void;
  }

  let { rodadas = $bindable(5), criterio = $bindable("diferenca"), aoMudar }: Props = $props();

  function escolherRodadas(valor: Rodadas) {
    rodadas = valor;
    aoMudar?.();
  }
</script>

<div class="caixa opcoes">
  <p class="destaque">Categoria: Conhecimentos gerais</p>

  <div class="rodadas" role="group" aria-label="Número de rodadas">
    <span class="destaque">Rodadas</span>
    {#each OPCOES_RODADAS as valor (valor)}
      <button type="button" aria-pressed={rodadas === valor} onclick={() => escolherRodadas(valor)}>
        {valor}
      </button>
    {/each}
  </div>

  <fieldset class="criterios">
    <legend class="destaque">Como medir quem passou mais longe?</legend>

    <label class="escolha criterio">
      <input type="radio" name="criterio" value="diferenca" bind:group={criterio} onchange={() => aoMudar?.()} />
      <strong>Diferença</strong>
      <small>
        Conta quanto faltou ou sobrou. Resposta 100: chutar 150 erra por 50, chutar 30 erra por 70.
        Quem chutou 30 passou mais longe.
      </small>
    </label>

    <label class="escolha criterio">
      <input type="radio" name="criterio" value="proporcao" bind:group={criterio} onchange={() => aoMudar?.()} />
      <strong>Proporção</strong>
      <small>
        Conta quantas vezes errou. Resposta 100: chutar 50 é metade (2 vezes menor), chutar 180 é
        1,8 vez maior. Quem chutou 50 passou mais longe.
      </small>
    </label>

    <p class="nota">Em perguntas de ano vale sempre a diferença.</p>
  </fieldset>
</div>

<style>
  .opcoes { display: flex; flex-direction: column; gap: 12px; }
  .rodadas { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; font-weight: 700; }
  .rodadas span { grid-column: 1 / -1; }
  .rodadas button { background: var(--branco); border: 3px solid var(--traco); border-radius: 12px; padding: 6px; font-weight: 700; }
  .rodadas button[aria-pressed="true"] { background: var(--amarelo); box-shadow: 3px 3px 0 var(--traco); }

  .criterios { grid-template-columns: 1fr; gap: 8px; }
  .criterio { align-items: flex-start; text-align: left; gap: 2px; }
  .criterio small { font-size: .85rem; line-height: 1.3; }
  .nota { font-size: .8rem; }
</style>
