<!--
  Tela de quem assiste sem jogar. Mostra as mesmas telas da partida, que já escondem o chute e o
  voto de quem não joga; o segredo não depende desta tela: o servidor nem manda o que o
  espectador não pode ver (Princípio IV).
  - Anfitrião que só assiste (US5 da parte 1, FR-030): "modo TV", letras maiores e, com o celular
    deitado, duas colunas para caber na TV.
  - Quem chegou com a partida em andamento (parte 2, FR-020) e quem voltou com a sala cheia
    (FR-022a): tela normal do celular, com um aviso, sem os botões do anfitrião.
-->
<script lang="ts">
  import type { Foto } from "../../../compartilhado/mensagens.ts";
  import Fase from "./Fase.svelte";

  let { foto }: { foto: Foto } = $props();

  const tv = $derived(!foto.voce.atrasado && !foto.voce.aguardando);

  // O "modo TV" muda o tamanho base das letras da página inteira (veja estilos.css).
  $effect(() => {
    if (!tv) return;
    document.documentElement.classList.add("tv");
    return () => document.documentElement.classList.remove("tv");
  });
</script>

{#if foto.voce.atrasado}
  <p class="caixa amarela destaque aviso-topo" role="status">Você está assistindo: entra na próxima partida.</p>
{:else if foto.voce.aguardando}
  <p class="caixa amarela destaque aviso-topo" role="status">Sala cheia: você volta ao jogo quando abrir uma vaga.</p>
{:else}
  <p class="selo">📺 Modo TV · {foto.voce.anfitriao ? "comando do anfitrião" : "só assistindo"}</p>
{/if}
<Fase {foto} />

<style>
  .selo { align-self: center; font-size: .8rem; font-weight: 700; opacity: .8; }
  .aviso-topo { text-align: center; margin-bottom: 12px; }
</style>
