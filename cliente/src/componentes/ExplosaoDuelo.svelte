<!--
  Explosão da bomba em tela cheia (FR-020): clarão, tela tremendo, onda de choque, estilhaços,
  "BUM!" e o boneco de quem perdeu arremessado e chamuscado. Não pode ser pulada: ela mostra o
  resultado do duelo (plan.md, Princípio V). Dura o que o servidor mandar (cerca de 3 s).
  Referência visual: prototipo/jogo.css.
-->
<script lang="ts">
  import type { JogadorVisivel } from "../../../compartilhado/mensagens.ts";
  import { tocarEfeito } from "../som.svelte.ts";
  import Avatar from "./Avatar.svelte";

  let { perdeu, voceId }: { perdeu: JogadorVisivel; voceId: number | null } = $props();

  // O BUM (parte 4, FR-018). A cena não é pulável, então o som não é cortado ao sair dela.
  tocarEfeito("bum");

  // 16 estilhaços em volta, a distâncias diferentes.
  const estilhacos = Array.from({ length: 16 }, (_, i) => ({ angulo: i * 22.5, longe: 130 + (i % 3) * 50 }));
</script>

<div class="cena" role="alert" aria-label={`A bomba explodiu com ${perdeu.id === voceId ? "você" : perdeu.apelido}`}>
  <div class="clarao" aria-hidden="true"></div>
  <div class="miolo">
    <div class="onda" aria-hidden="true"></div>
    <div class="estilhacos" aria-hidden="true">
      {#each estilhacos as e, i (i)}
        <i style:--angulo={`${e.angulo}deg`} style:--longe={`${e.longe}px`}></i>
      {/each}
    </div>
    <p class="bum">BUM!</p>
    <div class="chamuscado">
      <Avatar jogador={perdeu} cor="cinza" expressao="susto" fuligem tamanho={110} />
      <span class="nome">{perdeu.id === voceId ? "Você" : perdeu.apelido}</span>
    </div>
  </div>
</div>

<style>
  .cena {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    color: var(--branco);
    background: radial-gradient(circle, #ffb300 0%, #e5262f 45%, #1b1330 90%);
    animation: tremor .12s linear 8;
  }
  .clarao { position: absolute; inset: 0; background: var(--branco); opacity: 0; animation: clarao .7s ease-out; }
  .miolo { position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .onda {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 80px;
    height: 80px;
    margin: -40px;
    border-radius: 50%;
    border: 12px solid var(--amarelo);
    opacity: 0;
    animation: onda .8s ease-out;
  }
  .estilhacos { position: absolute; top: 50%; left: 50%; }
  .estilhacos i {
    position: absolute;
    width: 18px;
    height: 18px;
    background: var(--amarelo);
    border: 3px solid var(--traco);
    border-radius: 4px;
    opacity: 0;
    animation: estilhaco 1.1s ease-out;
  }
  .estilhacos i:nth-child(even) { background: var(--rosa); }
  .bum {
    position: relative;
    font: clamp(5rem, 28vw, 9rem) var(--titulo);
    color: var(--amarelo);
    -webkit-text-stroke: 8px var(--traco);
    paint-order: stroke fill;
    animation: carimbar .45s cubic-bezier(.2, 1.8, .4, 1);
  }
  /* Chamuscado: pele cinza-escura e fuligem por cima */
  .chamuscado { position: relative; display: flex; flex-direction: column; align-items: center; animation: arremessado 1.4s .5s ease-out backwards; }
  .chamuscado :global(.figura) { filter: brightness(.55) sepia(.4); }
  .nome { color: var(--traco); font-size: 1rem; }

  @keyframes tremor { 25% { transform: translate(-10px, 6px); } 75% { transform: translate(10px, -6px); } }
  @keyframes clarao { from { opacity: 1; } }
  @keyframes onda { from { opacity: 1; transform: scale(0); } to { opacity: 0; transform: scale(9); } }
  @keyframes estilhaco {
    from { opacity: 1; transform: rotate(var(--angulo)) translateX(0); }
    to { opacity: 0; transform: rotate(var(--angulo)) translateX(var(--longe)) rotate(300deg); }
  }
  @keyframes carimbar { from { opacity: 0; transform: scale(4) rotate(-12deg); } }
  @keyframes arremessado { from { opacity: 0; transform: translateY(-60px) rotate(-540deg) scale(.2); } }
  @keyframes aparecer { from { opacity: 0; } }

  /* Movimento reduzido: sem tremer, voar nem piscar; o resultado aparece de uma vez. */
  @media (prefers-reduced-motion: reduce) {
    .cena, .bum, .chamuscado { animation: aparecer .3s ease-out; }
    .clarao, .onda, .estilhacos { display: none; }
  }
</style>
