<!--
  "Como pontuar" (parte 12): os jeitos de ganhar ponto, no lobby, antes da primeira rodada.
  Os valores vêm das regras: se a pontuação mudar, o cartão muda junto.
-->
<script lang="ts">
  import { PONTO_DO_VOTO, PONTO_NA_MOSCA, PONTOS_POR_POSICAO } from "../../../compartilhado/regras.ts";

  const BONUS = [
    { emoji: "🎯", texto: "Acertou na mosca", pontos: PONTO_NA_MOSCA },
    { emoji: "🎩", texto: "Votou no trouxa", pontos: PONTO_DO_VOTO },
  ];
</script>

<div class="caixa como">
  <h2>Como pontuar</h2>
  <ul class="lugares">
    {#each PONTOS_POR_POSICAO as pontos, i (i)}
      <li><span>{i + 1}º mais perto</span><b>+{pontos}</b></li>
    {/each}
  </ul>
  <ul class="bonus">
    {#each BONUS as { emoji, texto, pontos } (texto)}
      <li><span><span aria-hidden="true">{emoji}</span> {texto}</span><b>+{pontos}</b></li>
    {/each}
  </ul>
  <p>Trouxa é quem chuta mais longe da resposta. Ele não perde pontos.</p>
</div>

<style>
  .como { display: flex; flex-direction: column; gap: 6px; }
  .lugares { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
  .bonus { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  li {
    display: flex;
    flex-direction: column;
    align-items: center;
    border: 2px solid var(--traco);
    border-radius: 12px;
    padding: 3px 4px;
    font-size: .8rem;
    font-weight: 700;
    line-height: 1.25;
  }
  .lugares li { background: var(--verde); }
  .bonus li { background: var(--amarelo); }
  b { font: 1.2rem var(--titulo); }
  p { font-size: .8rem; line-height: 1.3; }
</style>
