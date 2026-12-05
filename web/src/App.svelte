<script lang="ts">
  import { onMount } from 'svelte';
  import { aplicarTema, temaSalvo } from './lib/tema';
  import { AMOSTRAS } from './lib/amostras';
  import type { Amostra } from './lib/amostras';
  import { novoLivro } from './lib/livro';
  import type { Livro } from './lib/livro';
  import { listarLivros, salvarLivro, apagarLivro } from './lib/db';
  import Hero from './lib/Hero.svelte';
  import Shelf from './lib/Shelf.svelte';
  import Player from './lib/Player.svelte';
  import Studio from './lib/Studio.svelte';

  let tema = $state<'papel' | 'noite'>('papel');
  let aberto = $state<Livro | null>(null);
  let meus = $state<Livro[]>([]);

  const recarregar = async () => { try { meus = await listarLivros(); } catch { meus = []; } };
  onMount(() => { tema = temaSalvo(); aplicarTema(tema); recarregar(); });
  const alternar = () => { tema = tema === 'papel' ? 'noite' : 'papel'; aplicarTema(tema); };
  const rolar = () => queueMicrotask(() => document.getElementById('leitor')?.scrollIntoView({ behavior: 'smooth' }));

  async function abrir(a: Amostra) {
    const texto = a.texto ?? (await (await fetch('./' + a.fonte)).text());
    aberto = novoLivro(a.titulo, texto);
    rolar();
  }
  async function guardarNovo(l: Livro) { await salvarLivro(l); await recarregar(); aberto = l; rolar(); }
  async function apagar(l: Livro) { await apagarLivro(l.id); if (aberto?.id === l.id) aberto = null; await recarregar(); }
</script>

<header class="topo">
  <div class="marca"><span class="vox">vox</span><span class="craft">craft</span></div>
  <div class="dir">
    <a href="https://github.com/aiskills-dev/voxcraft">código no GitHub</a>
    <button class="sec" onclick={alternar}>{tema === 'papel' ? 'Modo noite' : 'Modo papel'}</button>
  </div>
</header>

<main>
  <Hero aoOuvir={() => abrir(AMOSTRAS[0])} />
  <section id="leitor">
    {#if aberto}
      {#key aberto.id}<Player livro={aberto} aoMudar={(l) => salvarLivro(l).then(recarregar)} />{/key}
    {/if}
  </section>
  <Shelf amostras={AMOSTRAS} aoAbrir={abrir} {meus} aoRetomar={(l) => { aberto = l; rolar(); }} aoApagar={apagar} />
  <Studio aoSalvar={guardarNovo} />
</main>

<footer>voxcraft · licença MIT · fontes Newsreader e IBM Plex Mono (OFL) · sem vínculo com empresa alguma</footer>

<style>
  .topo { display: flex; align-items: baseline; justify-content: space-between; max-width: 1040px;
    margin: 0 auto; padding: 22px 20px 14px; border-bottom: 1.5px solid var(--txt); }
  .marca { font: 600 30px/1 var(--serif); }
  .vox { font: 500 24px var(--mono); color: var(--accent); }
  .dir { display: flex; gap: 18px; align-items: center; font: 400 13px var(--mono); }
  .dir a { color: var(--txt); text-underline-offset: 3px; }
  .dir button { padding: 6px 12px; font-size: 12px; }
  main { max-width: 1040px; margin: 0 auto; padding: 0 20px 40px; }
  footer { font: 400 12px var(--mono); color: var(--dim); max-width: 1040px; margin: 0 auto;
    border-top: 1px solid var(--line); padding: 18px 20px 40px; }
</style>
