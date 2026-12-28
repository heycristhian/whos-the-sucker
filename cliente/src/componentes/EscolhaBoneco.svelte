<!--
  Grade com todos os personagens (parte 5, research.md §11): 4 colunas, desenho e nome, o escolhido
  em verde e os outros em cinza. Se não couber, só a grade rola. O valor fica em `valor` (bind:valor).
  Exemplo: <EscolhaBoneco bind:valor={boneco} />
-->
<script lang="ts">
  import { BONECOS, PERSONAGENS, type Boneco as TipoBoneco } from "../../../compartilhado/mensagens.ts";
  import Boneco from "./Boneco.svelte";

  let { valor = $bindable(BONECOS[0]) }: { valor?: TipoBoneco } = $props();
</script>

<fieldset>
  <legend class="destaque">Seu personagem</legend>
  <div class="grade">
    {#each BONECOS as tipo (tipo)}
      <label class="escolha personagem">
        <input type="radio" name="boneco" value={tipo} bind:group={valor} />
        <Boneco {tipo} cor={valor === tipo ? "verde" : "cinza"} tamanho={48} />
        <span class="rotulo">{PERSONAGENS[tipo].nome}</span>
      </label>
    {/each}
  </div>
</fieldset>

<style>
  fieldset { display: block; }
  .grade {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    max-height: 46vh;
    overflow-y: auto;
    padding: 3px;
  }
  .personagem { padding: 4px 2px; border-radius: 12px; min-height: 70px; justify-content: flex-start; }
  .rotulo { font-size: .68rem; font-weight: 700; line-height: 1.1; text-align: center; overflow-wrap: anywhere; }
</style>
