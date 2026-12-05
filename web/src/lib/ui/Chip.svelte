<script lang="ts">
  import type { Snippet } from 'svelte';
  // Etiqueta curta. Com "cor" vira o chip de um personagem; sem ela, e neutra.
  let { cor, ativo = false, aoClicar, children }: { cor?: string; ativo?: boolean; aoClicar?: () => void; children: Snippet } = $props();
</script>

{#if aoClicar}
  <button class="chip filtro" class:on={ativo} onclick={aoClicar}>{@render children()}</button>
{:else}
  <span class="chip" style:background={cor ?? 'var(--dim)'}>{@render children()}</span>
{/if}

<style>
  .chip { display: inline-block; color: #fff; border-radius: var(--raio); padding: 0 var(--e-2); font: 500 11px/1.7 var(--mono); letter-spacing: .06em; text-transform: uppercase; }
  .filtro { background: transparent; color: var(--dim); border: 1px solid var(--line); text-transform: none; letter-spacing: 0; font-weight: 400; font-size: 12px; padding: 1px var(--e-3); cursor: pointer; }
  .filtro:hover { color: var(--txt); border-color: var(--txt); }
  .filtro.on { color: var(--accent); border-color: var(--accent); }
</style>
