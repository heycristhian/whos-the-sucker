<!--
  Foto opcional do jogador (parte 5, research.md §4): tirar na hora ou escolher da galeria, pelo
  seletor do próprio celular. A foto é preparada no aparelho (quadrada, em pé, pequena) e entregue
  pronta a quem usa o componente. Onde não há câmera, "Tirar foto" abre a escolha de arquivo.
  Exemplo: <EscolhaFoto url={previa} aoEscolher={guardar} aoRemover={tirar} />
-->
<script lang="ts">
  import { ERRO_FOTO, prepararFoto } from "../foto.ts";

  interface Props {
    /** Foto atual para mostrar na prévia, ou null. */
    url: string | null;
    /** Recebe a foto preparada; devolve um erro em português, se houver. */
    aoEscolher: (foto: Blob) => Promise<string | null> | void;
    aoRemover: () => Promise<string | null> | void;
  }

  let { url, aoEscolher, aoRemover }: Props = $props();

  let erro = $state("");
  let ocupado = $state(false);

  async function escolheu(evento: Event) {
    const campo = evento.currentTarget as HTMLInputElement;
    const arquivo = campo.files?.[0];
    campo.value = ""; // permite escolher o mesmo arquivo de novo
    if (!arquivo) return;
    ocupado = true;
    erro = "";
    try {
      const falha = await aoEscolher(await prepararFoto(arquivo));
      if (falha) erro = falha;
    } catch {
      erro = ERRO_FOTO;
    } finally {
      ocupado = false;
    }
  }

  async function remover() {
    ocupado = true;
    erro = "";
    const falha = await aoRemover();
    if (falha) erro = falha;
    ocupado = false;
  }
</script>

<fieldset class="escolha-foto">
  <legend class="destaque">Sua foto <small>(opcional)</small></legend>
  <div class="linha">
    {#if url}
      <img class="previa" src={url} alt="Sua foto" />
    {/if}
    <div class="botoes">
      <label class="pilula" class:ocupado>
        📷 Tirar foto
        <input class="escondido" type="file" accept="image/*" capture="user" disabled={ocupado} onchange={escolheu} />
      </label>
      <label class="pilula" class:ocupado>
        🖼️ Escolher foto
        <input class="escondido" type="file" accept="image/*" disabled={ocupado} onchange={escolheu} />
      </label>
      {#if url}
        <button class="pilula" type="button" disabled={ocupado} onclick={remover}>Remover foto</button>
      {/if}
    </div>
  </div>
  {#if ocupado}<p class="aviso" role="status">Preparando a foto...</p>{/if}
  {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
</fieldset>

<style>
  .linha { display: flex; align-items: center; gap: 12px; }
  .botoes { display: flex; flex-wrap: wrap; gap: 8px; }
  .pilula { cursor: pointer; font: inherit; min-height: 44px; display: inline-flex; align-items: center; position: relative; }
  .ocupado { opacity: .5; pointer-events: none; }
  .previa {
    width: 72px;
    height: 72px;
    flex: none;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid var(--traco);
  }
  /* Escondido mas clicável pelo rótulo (no iPhone, display: none pode não abrir o seletor) */
  .escondido { position: absolute; inset: 0; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
  small { font-weight: normal; opacity: .7; }
</style>
