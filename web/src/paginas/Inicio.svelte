<script lang="ts">
  import Hero from '../lib/Hero.svelte';
  import Cartao from '../lib/ui/Cartao.svelte';
  import { AMOSTRAS } from '../lib/amostras';
  import { abrirAmostra, estado } from '../lib/estado.svelte';
  import { ir } from '../lib/rota.svelte';
</script>

<Hero aoOuvir={() => abrirAmostra(AMOSTRAS[0])} aoUsarTexto={() => ir('estudio')} />

<div class="tres">
  <Cartao titulo="1. Cole o texto">
    <p>Um capítulo, um arquivo ou o texto de um link. O voxcraft separa o narrador de cada personagem.</p>
    <a href="#/estudio">Abrir o Estúdio</a>
  </Cartao>
  <Cartao titulo="2. Revise o elenco">
    <p>Corrija quem diz cada linha, escolha uma voz por personagem e ajuste tom, ritmo e emoção.</p>
  </Cartao>
  <Cartao titulo="3. Ouça ou exporte">
    <p>Ouça no navegador com a palavra marcada na página. Com o servidor local, gere o MP3 com vozes neurais.</p>
    <a href="#/ouvir">{estado.meus.length ? 'Ir para a estante' : 'Ouvir uma amostra'}</a>
  </Cartao>
</div>

<style>
  .tres { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--e-4); margin: var(--e-2) 0 var(--e-6); }
  p { margin: 0 0 var(--e-3); font-size: 15.5px; }
  a { font: 500 13px var(--mono); color: var(--accent); text-underline-offset: 3px; }
</style>
