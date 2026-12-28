<!--
  Mesa redonda com um boneco por jogador (FR-012):
  cinza esperando, verde quando chutou, suando nos últimos 10 s, vermelho se o tempo acabar.
  Quem está olhando fica embaixo; os outros seguem em volta.
  O anfitrião pode tocar no boneco de outro jogador para removê-lo (parte 2, FR-012).
-->
<script lang="ts">
  import type { JogadorVisivel } from "../../../compartilhado/mensagens.ts";
  import Boneco from "./Boneco.svelte";
  import Remover from "./Remover.svelte";

  interface Props {
    jogadores: JogadorVisivel[];
    quemChutou: number[];
    voceId: number | null;
    tenso: boolean; // últimos 10 segundos
    acabou: boolean; // tempo esgotado
    podeRemover?: boolean; // quem olha é o anfitrião
  }

  let { jogadores, quemChutou, voceId, tenso, acabou, podeRemover = false }: Props = $props();
  let removendo: JogadorVisivel | null = $state(null);

  // Começa por quem está olhando, para ficar embaixo da mesa.
  const emVolta = $derived.by(() => {
    const inicio = Math.max(0, jogadores.findIndex((j) => j.id === voceId));
    return [...jogadores.slice(inicio), ...jogadores.slice(0, inicio)];
  });
  const cheia = $derived(jogadores.length > 10);

  /** Posição em volta da mesa, em porcentagem: o primeiro fica embaixo (ângulo de 90°). */
  function posicao(indice: number, total: number) {
    const angulo = Math.PI / 2 + (indice * 2 * Math.PI) / total;
    return { esquerda: 50 + 40 * Math.cos(angulo), topo: 50 + 41 * Math.sin(angulo) };
  }

  /** Sem sinal, sendo esperado ou fora da sala: boneco apagado (parte 2, FR-001). */
  const ausente = (j: JogadorVisivel) => j.situacao === "caiu" || j.situacao === "pendente" || j.situacao === "fora";

  function estado(id: number) {
    if (quemChutou.includes(id)) return { cor: "verde", expressao: "feliz", suando: false, texto: "já chutou" } as const;
    if (acabou) return { cor: "vermelho", expressao: "susto", suando: false, texto: "ficou sem chutar" } as const;
    if (tenso) return { cor: "laranja", expressao: "susto", suando: true, texto: "ainda não chutou" } as const;
    return { cor: "cinza", expressao: "seria", suando: false, texto: "ainda não chutou" } as const;
  }
</script>

<div class="mesa" aria-label="Mesa dos jogadores">
  <div class="tampo">{quemChutou.length}/{jogadores.length}</div>
  {#each emVolta as jogador, i (jogador.id)}
    {@const lugar = posicao(i, emVolta.length)}
    {@const agora = estado(jogador.id)}
    {@const removivel = podeRemover && jogador.id !== voceId && jogador.situacao !== "fora"}
    <svelte:element
      this={removivel ? "button" : "div"}
      type={removivel ? "button" : undefined}
      class="lugar"
      class:removivel
      class:chutou={agora.cor === "verde"}
      class:nervoso={agora.suando}
      style:left="{lugar.esquerda}%"
      style:top="{lugar.topo}%"
      role={removivel ? undefined : "img"}
      aria-label="{jogador.id === voceId ? 'Você' : jogador.apelido}: {ausente(jogador) ? 'sem sinal' : agora.texto}{removivel ? ' (tocar para remover)' : ''}"
      onclick={removivel ? () => (removendo = jogador) : undefined}
    >
      <Boneco
        tipo={jogador.boneco}
        cor={agora.cor}
        expressao={agora.expressao}
        suando={agora.suando && !ausente(jogador)}
        tamanho={cheia ? 40 : 50}
        apagado={ausente(jogador)}
      />
      <span class="nome">{jogador.id === voceId ? "Você" : jogador.apelido}</span>
    </svelte:element>
  {/each}
</div>

{#if removendo}
  <Remover jogador={removendo} onfechar={() => (removendo = null)} />
{/if}

<style>
  .mesa { position: relative; width: 100%; max-width: 340px; aspect-ratio: 1; margin: 0 auto; }
  .tampo {
    position: absolute;
    inset: 25%;
    border-radius: 50%;
    border: 4px solid var(--traco);
    background: #e8a45c;
    box-shadow: 0 8px 0 var(--traco), inset 0 0 0 8px #c9823d;
    display: grid;
    place-items: center;
    font: 1.8rem var(--titulo);
  }
  .lugar { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column; align-items: center; }
  .removivel { background: none; border: 0; padding: 0; font: inherit; color: inherit; cursor: pointer; }
  .lugar.chutou :global(.figura) { animation: pular .45s ease-out; }
  .lugar.nervoso :global(.figura) { animation: sacudir .3s linear infinite; }
</style>
