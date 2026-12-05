<script lang="ts">
  import Player from '../lib/Player.svelte';
  import Shelf from '../lib/Shelf.svelte';
  import { AMOSTRAS } from '../lib/amostras';
  import { estado, abrirAmostra, retomar, apagar, atualizar } from '../lib/estado.svelte';
</script>

<section id="leitor">
  {#if estado.aberto}
    {#key estado.aberto.id}<Player livro={estado.aberto} aoMudar={atualizar} />{/key}
  {:else}
    <p class="vazio">Escolha uma amostra ou retome um livro da estante para começar a ouvir.</p>
  {/if}
</section>
<Shelf amostras={AMOSTRAS} aoAbrir={abrirAmostra} meus={estado.meus} aoRetomar={retomar} aoApagar={apagar} />

<style>
  .vazio { font: 400 14px var(--mono); color: var(--dim); border: 1px dashed var(--line); padding: var(--e-5); text-align: center; margin: var(--e-5) 0; }
</style>
