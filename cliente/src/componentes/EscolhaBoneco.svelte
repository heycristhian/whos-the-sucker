<!--
  Escolha entre menino e menina. O valor escolhido fica em `valor` (bind:valor).
  Exemplo: <EscolhaBoneco bind:valor={boneco} />
-->
<script lang="ts">
  import type { Boneco as TipoBoneco } from "../../../compartilhado/mensagens.ts";
  import Boneco from "./Boneco.svelte";

  let { valor = $bindable("menina") }: { valor?: TipoBoneco } = $props();

  const opcoes: { tipo: TipoBoneco; rotulo: string }[] = [
    { tipo: "menina", rotulo: "Menina" },
    { tipo: "menino", rotulo: "Menino" },
  ];
</script>

<fieldset>
  <legend class="destaque">Seu boneco</legend>
  {#each opcoes as opcao (opcao.tipo)}
    <label class="escolha">
      <input type="radio" name="boneco" value={opcao.tipo} bind:group={valor} />
      <Boneco tipo={opcao.tipo} cor={valor === opcao.tipo ? "verde" : "cinza"} tamanho={64} />
      <span>{opcao.rotulo}</span>
    </label>
  {/each}
</fieldset>
