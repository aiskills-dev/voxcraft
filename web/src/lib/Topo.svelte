<script lang="ts">
  import { PAGINAS, rota } from './rota.svelte';
  let { tema, aoAlternar }: { tema: 'papel' | 'noite'; aoAlternar: () => void } = $props();
</script>

<header class="topo">
  <a class="marca" href="#/" aria-label="voxcraft, início"><span class="vox">vox</span><span class="craft">craft</span></a>
  <nav aria-label="Principal">
    {#each PAGINAS.filter((p) => p.nav) as p}
      <a href={p.id === 'inicio' ? '#/' : '#/' + p.id} class:on={rota.pagina === p.id} aria-current={rota.pagina === p.id ? 'page' : undefined}>{p.rotulo}</a>
    {/each}
  </nav>
  <div class="dir">
    <a href="https://github.com/aiskills-dev/voxcraft">GitHub</a>
    <button class="sec" onclick={aoAlternar}>{tema === 'papel' ? 'Modo noite' : 'Modo papel'}</button>
  </div>
</header>

<style>
  .topo { display: flex; align-items: baseline; justify-content: space-between; gap: var(--e-4); flex-wrap: wrap; max-width: var(--largura);
    margin: 0 auto; padding: var(--e-5) var(--e-4) var(--e-3); border-bottom: 1.5px solid var(--txt); }
  .marca { font: 600 30px/1 var(--serif); color: var(--txt); text-decoration: none; }
  .vox { font: 500 24px var(--mono); color: var(--accent); }
  nav { display: flex; gap: var(--e-5); font: 500 13px var(--mono); }
  nav a { color: var(--dim); text-decoration: none; padding: var(--e-1) 0; border-bottom: 2px solid transparent; }
  nav a:hover { color: var(--txt); }
  nav a.on { color: var(--txt); border-bottom-color: var(--accent); }
  .dir { display: flex; gap: var(--e-4); align-items: center; font: 400 13px var(--mono); }
  .dir a { color: var(--txt); text-underline-offset: 3px; }
  .dir button { padding: 6px 12px; font-size: 12px; }
</style>
