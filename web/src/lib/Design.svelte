<script lang="ts">
  import Botao from './ui/Botao.svelte';
  import Chip from './ui/Chip.svelte';
  import Cartao from './ui/Cartao.svelte';
  import Controle from './ui/Controle.svelte';
  import BarraFixa from './ui/BarraFixa.svelte';
  import { corDoFalante } from './cores';
  let vol = $state(0.8);
  let vel = $state(1);
  let filtro = $state('todas');
  const cores = ['bg', 'panel', 'panel2', 'line', 'txt', 'dim', 'accent', 'accent2'];
</script>

<div class="ds">
  <h2>Design system do voxcraft</h2>
  <p class="hint">Papel quente, tipografia Newsreader + IBM Plex Mono, vermelho-tijolo como acento. Todas as telas usam estes componentes e variáveis.</p>

  <Cartao titulo="Cores (variáveis CSS)">
    <div class="cores">
      {#each cores as c}<div><span class="amostra" style:background="var(--{c})"></span><code>--{c}</code></div>{/each}
    </div>
  </Cartao>

  <Cartao titulo="Tipografia">
    <p class="t-titulo">Cada personagem fala com a própria voz</p>
    <p class="t-corpo">Texto de leitura em Newsreader, 17px, entrelinha 1,6. O karaokê marca a palavra que está sendo lida.</p>
    <p class="t-mono">Rótulos, botões e metadados em IBM Plex Mono.</p>
  </Cartao>

  <Cartao titulo="Botões">
    <div class="linha">
      <Botao>Ouvir</Botao><Botao tipo="sec">Parar</Botao><Botao tipo="texto">apagar</Botao>
      <Botao pequeno>Pequeno</Botao><Botao desativado>Desativado</Botao>
    </div>
  </Cartao>

  <Cartao titulo="Chips e filtros">
    <div class="linha">
      <Chip cor={corDoFalante('Narrador')}>Narrador</Chip><Chip cor={corDoFalante('Marina')}>Marina</Chip><Chip cor={corDoFalante('Caio')}>Caio</Chip><Chip>neutro</Chip>
    </div>
    <div class="linha">
      {#each ['todas', 'mistério', 'romance'] as t}<Chip ativo={filtro === t} aoClicar={() => (filtro = t)}>{t}</Chip>{/each}
    </div>
  </Cartao>

  <Cartao titulo="Controles">
    <Controle rotulo="volume da voz" bind:valor={vol} />
    <Controle rotulo="velocidade" bind:valor={vel} min={0.7} max={1.5} unidade="x" />
  </Cartao>

  <Cartao titulo="Cartão em folha" folha>
    <p class="t-corpo">Usado onde a tela precisa de destaque: folha de gravação, página do livro.</p>
  </Cartao>

  <h3 class="sub">Barra fixa (player)</h3>
  <BarraFixa solta>
    <Botao>Ouvir</Botao>
    <span class="hint">trecho 3 de 15 · 20%</span>
    <Controle rotulo="velocidade" bind:valor={vel} min={0.7} max={1.5} unidade="x" />
  </BarraFixa>
</div>

<style>
  .ds { display: grid; gap: var(--e-4); padding: var(--e-5) 0; }
  h2 { font-size: 30px; margin: 0; }
  .sub { font: 600 12px var(--mono); text-transform: uppercase; letter-spacing: .08em; color: var(--dim); margin: var(--e-3) 0 0; }
  .cores { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: var(--e-3); }
  .amostra { display: block; height: 40px; border: 1px solid var(--line); border-radius: var(--raio); margin-bottom: 4px; }
  code { font: 400 11.5px var(--mono); color: var(--dim); }
  .linha { display: flex; gap: var(--e-3); flex-wrap: wrap; align-items: center; margin: var(--e-2) 0; }
  .t-titulo { font: 500 30px/1.15 var(--serif); margin: 0 0 var(--e-2); }
  .t-corpo { margin: 0 0 var(--e-2); } .t-mono { font: 400 13px var(--mono); color: var(--dim); margin: 0; }
</style>
