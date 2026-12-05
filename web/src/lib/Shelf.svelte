<script lang="ts">
  import { corDaCapa } from './cores';
  import type { Amostra } from './amostras';
  import type { Livro } from './livro';
  import { totalTrechos, posicaoGlobal } from './livro';
  let { amostras, aoAbrir, meus = [], aoRetomar, aoApagar }: { amostras: Amostra[]; aoAbrir: (a: Amostra) => void; meus?: Livro[]; aoRetomar: (l: Livro) => void; aoApagar: (l: Livro) => void } = $props();
  const pct = (l: Livro) => Math.round((posicaoGlobal(l) / Math.max(1, totalTrechos(l))) * 100);
  let busca = $state('');
  let tag = $state('todas');
  const tags = $derived(['todas', ...new Set(amostras.map((a) => a.tag))]);
  const visiveis = $derived(amostras.filter((a) =>
    (tag === 'todas' || a.tag === tag) && (!busca || a.titulo.toLowerCase().includes(busca.toLowerCase()))));
</script>

<section class="estante">
  {#if meus.length}
    <h2>Minha estante</h2>
    <div class="grade">
      {#each meus as l (l.id)}
        <div class="amostra">
          <button class="abre" onclick={() => aoRetomar(l)}>
            <span class="capa" style:background={corDaCapa(l.titulo)}>{l.titulo}</span>
            <span class="t">{l.titulo}</span>
            <span class="meta">{l.capitulos.length} cap. · {pct(l)}% ouvido · continuar</span>
          </button>
          <button class="rm" onclick={() => aoApagar(l)}>apagar</button>
        </div>
      {/each}
    </div>
  {/if}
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
        {#if a.credito}<span class="credito">{a.credito}</span>{/if}
      </button>
    {:else}
      <p class="hint">Nada por aqui com esse filtro.</p>
    {/each}
  </div>
  <p class="hint">Textos originais do projeto e contos em domínio público (créditos em cada capa). Os livros ficam guardados só neste navegador.</p>
</section>

<style>
  .estante { border-top: 1.5px solid var(--txt); padding-top: 20px; margin-top: 10px; }
  h2 { font-size: 24px; margin: 0 0 12px; }
  input { width: 320px; max-width: 100%; padding: 8px 10px; }
  .tags { display: flex; gap: 8px; margin: 12px 0; }
  .tag { background: transparent; color: var(--dim); border: 1px solid var(--line); padding: 2px 10px; font: 400 12px var(--mono); }
  .tag.on { color: var(--accent); border-color: var(--accent); background: transparent; }
  .grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(176px, 1fr)); gap: 18px; align-items: start; margin-bottom: 12px; }
  .rm { background: transparent; color: var(--dim); border: 0; padding: 2px 0; font: 400 11px var(--mono); text-decoration: underline; }
  .abre { background: transparent; color: var(--txt); border: 0; padding: 0; text-align: left; display: block; width: 100%; }
  .abre:hover:not(:disabled) { background: transparent; color: var(--accent); }
  .amostra { background: transparent; color: var(--txt); border: 0; padding: 0; text-align: left; display: block; }
  .amostra:hover:not(:disabled) { background: transparent; color: var(--accent); }
  .capa { display: flex; align-items: flex-end; height: 132px; padding: 12px; color: #fff; border-radius: 2px;
    font: 600 16px/1.2 var(--serif); position: relative; box-shadow: inset 0 0 0 6px transparent; outline: 1px solid rgba(255,255,255,.3); outline-offset: -6px; }
  .t { display: block; font: 600 16px var(--serif); padding-top: 8px; }
  .credito { display: block; font: 400 10.5px var(--mono); color: var(--dim); opacity: .85; padding-top: 2px; }
  .meta { display: block; font: 400 11.5px var(--mono); color: var(--dim); }
</style>
