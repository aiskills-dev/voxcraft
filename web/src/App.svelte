<script lang="ts">
  import { onMount } from 'svelte';
  import { aplicarTema, temaSalvo } from './lib/tema';
  import { iniciarRotas, rota } from './lib/rota.svelte';
  import { recarregar } from './lib/estado.svelte';
  import Topo from './lib/Topo.svelte';
  import Design from './lib/Design.svelte';
  import Inicio from './paginas/Inicio.svelte';
  import Ouvir from './paginas/Ouvir.svelte';
  import Estudio from './paginas/Estudio.svelte';
  import Sobre from './paginas/Sobre.svelte';

  let tema = $state<'papel' | 'noite'>('papel');
  onMount(() => { tema = temaSalvo(); aplicarTema(tema); recarregar(); return iniciarRotas(); });
  const alternar = () => { tema = tema === 'papel' ? 'noite' : 'papel'; aplicarTema(tema); };
</script>

<Topo {tema} aoAlternar={alternar} />

<main>
  {#if rota.pagina === 'ouvir'}<Ouvir />
  {:else if rota.pagina === 'estudio'}<Estudio />
  {:else if rota.pagina === 'sobre'}<Sobre />
  {:else if rota.pagina === 'design'}<Design />
  {:else}<Inicio />{/if}
</main>

<footer>voxcraft · licença MIT · fontes Newsreader e IBM Plex Mono (OFL) · sem vínculo com empresa alguma</footer>

<style>
  main { max-width: var(--largura); margin: 0 auto; padding: 0 var(--e-4) var(--e-6); min-height: 60vh; }
  footer { font: 400 12px var(--mono); color: var(--dim); max-width: var(--largura); margin: 0 auto;
    border-top: 1px solid var(--line); padding: var(--e-4) var(--e-4) var(--e-6); }
</style>
