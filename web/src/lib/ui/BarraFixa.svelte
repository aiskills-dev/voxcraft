<script lang="ts">
  import type { Snippet } from 'svelte';
  // Faixa fixa no pe da tela (barra do player). O conteudo e livre. "solta" tira a fixacao (para demonstracao).
  let { solta = false, children }: { solta?: boolean; children: Snippet } = $props();
</script>

<div class="barra" class:solta role="region" aria-label="Controles de reprodução">
  <div class="in">{@render children()}</div>
</div>

<style>
  .barra { position: sticky; bottom: 0; z-index: 5; background: var(--panel); border-top: 1.5px solid var(--txt); }
  .solta { position: static; border: 1px solid var(--line); }
  .in { max-width: var(--largura); margin: 0 auto; padding: var(--e-3) var(--e-4); display: flex; flex-wrap: wrap; align-items: center; gap: var(--e-3) var(--e-4); }
</style>
