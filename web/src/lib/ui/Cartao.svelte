<script lang="ts">
  import type { Snippet } from 'svelte';
  // Painel com titulo opcional. "folha" usa o papel mais claro e a sombra dura da identidade.
  let { titulo, folha = false, children }: { titulo?: string; folha?: boolean; children: Snippet } = $props();
</script>

<section class="cartao" class:folha>
  {#if titulo}<h3>{titulo}</h3>{/if}
  {@render children()}
</section>

<style>
  .cartao { background: var(--panel); border: 1px solid var(--line); border-radius: var(--raio); padding: var(--e-4); }
  .folha { border-color: var(--txt); box-shadow: 5px 5px 0 var(--txt); }
  h3 { font: 600 12px var(--mono); text-transform: uppercase; letter-spacing: .08em; color: var(--dim); margin: 0 0 var(--e-3); }
</style>
