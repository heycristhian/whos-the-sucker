<!--
  Cronômetro em forma de bomba, com o pavio queimando.
  Só desenha: quem conta o tempo é a tela de chute.
-->
<script lang="ts">
  import { DURACAO_CHUTE_MS } from "../../../compartilhado/mensagens.ts";

  interface Props {
    restanteMs: number;
    /** Encolhe a bomba depois que a pessoa já chutou. */
    pequena?: boolean;
  }

  let { restanteMs, pequena = false }: Props = $props();

  const segundos = $derived(Math.ceil(restanteMs / 1000));
  const tenso = $derived(segundos <= 10 && segundos > 0);
  const acabou = $derived(segundos === 0);
</script>

<div class="bomba-area" class:tenso class:acabou class:pequena role="timer" aria-label="{segundos} segundos restantes">
  <div class="bomba"><span>{segundos}</span></div>
  <div class="trilho" aria-hidden="true">
    <div class="pavio" style:--restante={restanteMs / DURACAO_CHUTE_MS}></div>
  </div>
</div>

<style>
  .bomba-area { display: flex; align-items: center; padding: 0 8px; }
  .bomba {
    flex: none;
    width: 78px;
    height: 78px;
    border-radius: 50%;
    background: radial-gradient(circle at 32% 30%, #7b6fa0 0 9%, var(--traco) 11%);
    color: var(--branco);
    display: grid;
    place-items: center;
    font: 2.1rem var(--titulo);
    transition: width .3s, height .3s;
  }
  .pequena .bomba { width: 60px; height: 60px; font-size: 1.6rem; }
  .trilho { flex: 1; }
  .pavio {
    height: 10px;
    width: calc(var(--restante, 1) * 100%);
    background: repeating-linear-gradient(60deg, #8a5a2e 0 6px, #c9904f 6px 12px);
    border-block: 2px solid var(--traco);
    position: relative;
    transition: width .25s linear;
  }
  /* A faísca na ponta do pavio */
  .pavio::after {
    content: "";
    position: absolute;
    right: -13px;
    top: -10px;
    width: 26px;
    height: 26px;
    background: radial-gradient(circle, #fff 15%, var(--amarelo) 40%, #ff6a1f 70%);
    clip-path: polygon(50% 0, 62% 32%, 98% 22%, 72% 52%, 95% 85%, 60% 70%, 45% 100%, 36% 68%, 2% 76%, 27% 48%, 5% 18%, 40% 30%);
    animation: faiscar .25s steps(2) infinite;
  }
  .tenso .bomba { background: var(--pele-vermelha); animation: sacudir .25s linear infinite; }
  .acabou .bomba { background: var(--pele-vermelha); }
  .acabou .pavio::after { display: none; }

  @keyframes faiscar { 50% { transform: scale(.7) rotate(25deg); } }
</style>
