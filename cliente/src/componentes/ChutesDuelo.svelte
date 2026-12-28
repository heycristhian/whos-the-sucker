<!--
  Chutes da pergunta atual do duelo (FR-018): o mais recente em cima e maior, os mais antigos
  esmaecendo. O servidor manda no máximo 4, então não há barra de rolagem.
-->
<script lang="ts">
  import type { ChuteDueloVisivel, PerguntaVisivel } from "../../../compartilhado/mensagens.ts";
  import { comUnidade } from "../formato.ts";

  let { chutes, pergunta }: { chutes: ChuteDueloVisivel[]; pergunta: PerguntaVisivel } = $props();

  const TEXTO = { mais: "é mais ▲", menos: "é menos ▼", acertou: "acertou! ✔" } as const;
</script>

<ol class="tentativas" aria-label="Chutes desta pergunta, do mais recente ao mais antigo">
  {#each chutes as chute (chute.valor)}
    <li class={chute.dica}>
      {comUnidade(chute.valor, pergunta)}
      <span>{TEXTO[chute.dica]}</span>
    </li>
  {/each}
</ol>

<style>
  .tentativas { display: flex; flex-direction: column; gap: 6px; padding: 0 4px; min-height: 0; }
  .tentativas li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    background: var(--branco);
    border: 3px solid var(--traco);
    border-radius: 12px;
    padding: 2px 14px;
    font-weight: 700;
    transition: opacity .5s, transform .5s;
  }
  /* Quanto mais antigo, mais apagado e menor */
  .tentativas li:nth-child(2) { opacity: .65; transform: scale(.97); }
  .tentativas li:nth-child(3) { opacity: .4; transform: scale(.93); }
  .tentativas li:nth-child(4) { opacity: .15; transform: scale(.89); }
  .tentativas li:first-child { font-size: 1.4rem; padding: 8px 14px; animation: surgir .3s ease-out; }
  .mais span { color: #0a6b2d; }
  .menos span { color: #b0123c; }
  .acertou { background: var(--verde); }

  @keyframes surgir { from { opacity: 0; transform: translateY(-12px); } }
  @media (prefers-reduced-motion: reduce) {
    .tentativas li:first-child { animation: none; }
  }
</style>
