<script lang="ts">
  import { corDaCapa } from './cores';
  import type { Amostra } from './amostras';
  let { amostras, aoAbrir }: { amostras: Amostra[]; aoAbrir: (a: Amostra) => void } = $props();
  let busca = $state('');
  let tag = $state('todas');
  const tags = $derived(['todas', ...new Set(amostras.map((a) => a.tag))]);
  const visiveis = $derived(amostras.filter((a) =>
    (tag === 'todas' || a.tag === tag) && (!busca || a.titulo.toLowerCase().includes(busca.toLowerCase()))));
</script>

<section class="estante">
  <h2>Amostras</h2>
  <input type="text" placeholder="buscar por título" bind:value={busca} />
  <div class="tags">
    {#each tags as t}
      <button class="tag" class:on={t === tag} onclick={() => (tag = t)}>{t}</button>
    {/each}
  </div>
  <div class="grade">
    {#each visiveis as a (a.id)}
      <button class="amostra" onclick={() => aoAbrir(a)}>
        <span class="capa" style:background={corDaCapa(a.titulo)}>{a.titulo}</span>
        <span class="t">{a.titulo}</span>
        <span class="meta">{a.tag} · {a.meta}</span>
      </button>
    {:else}
      <p class="hint">Nada por aqui com esse filtro.</p>
    {/each}
  </div>
  <p class="hint">Textos originais do projeto. Os livros ficam guardados só neste navegador.</p>
</section>

<style>
  .estante { border-top: 1.5px solid var(--txt); padding-top: 20px; margin-top: 10px; }
  h2 { font-size: 24px; margin: 0 0 12px; }
  input { width: 320px; max-width: 100%; padding: 8px 10px; }
  .tags { display: flex; gap: 8px; margin: 12px 0; }
  .tag { background: transparent; color: var(--dim); border: 1px solid var(--line); padding: 2px 10px; font: 400 12px var(--mono); }
  .tag.on { color: var(--accent); border-color: var(--accent); background: transparent; }
  .grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(176px, 1fr)); gap: 18px; align-items: start; margin-bottom: 12px; }
  .amostra { background: transparent; color: var(--txt); border: 0; padding: 0; text-align: left; display: block; }
  .amostra:hover:not(:disabled) { background: transparent; color: var(--accent); }
  .capa { display: flex; align-items: flex-end; height: 132px; padding: 12px; color: #fff; border-radius: 2px;
    font: 600 16px/1.2 var(--serif); position: relative; box-shadow: inset 0 0 0 6px transparent; outline: 1px solid rgba(255,255,255,.3); outline-offset: -6px; }
  .t { display: block; font: 600 16px var(--serif); padding-top: 8px; }
  .meta { display: block; font: 400 11.5px var(--mono); color: var(--dim); }
</style>
