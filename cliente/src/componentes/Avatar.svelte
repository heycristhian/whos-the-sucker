<!--
  Quem aparece no lugar do jogador: a foto dele, se tiver, ou o personagem (parte 5, research.md §7).
  É o único lugar que decide entre os dois; as telas só passam o jogador e a situação.
  Exemplo: <Avatar jogador={jogador} cor="cinza" expressao="seria" />
-->
<script lang="ts">
  import type { Boneco as TipoBoneco } from "../../../compartilhado/mensagens.ts";
  import Boneco from "./Boneco.svelte";

  interface Props {
    /** O jogador como vem na foto do estado (ou um ausente da consulta da sala). */
    jogador: { id: number; boneco: TipoBoneco; foto: number | null };
    cor?: "verde" | "cinza" | "laranja" | "vermelho";
    expressao?: "feliz" | "seria" | "susto";
    suando?: boolean;
    tamanho?: number;
    apagado?: boolean;
  }

  let { jogador, cor = "verde", expressao = "feliz", suando = false, tamanho = 54, apagado = false }: Props = $props();
</script>

<Boneco tipo={jogador.boneco} {cor} {expressao} {suando} {tamanho} {apagado} />
