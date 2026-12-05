<script lang="ts">
  import type { Snippet } from 'svelte';
  // Botao do sistema: "primario" (cheio), "sec" (contorno) ou "texto" (so sublinhado).
  let { tipo = 'primario', pequeno = false, desativado = false, aoClicar, children }:
    { tipo?: 'primario' | 'sec' | 'texto'; pequeno?: boolean; desativado?: boolean; aoClicar?: (e: MouseEvent) => void; children: Snippet } = $props();
</script>

<button class="bt {tipo}" class:pq={pequeno} disabled={desativado} onclick={aoClicar}>{@render children()}</button>

<style>
  .bt { font: 500 var(--t-peq) var(--mono); padding: var(--e-2) var(--e-4); border-radius: var(--raio); cursor: pointer; border: 1px solid var(--txt); }
  .primario { background: var(--txt); color: var(--bg); }
  .primario:hover:not(:disabled) { background: var(--accent); border-color: var(--accent); color: #fff; }
  .sec { background: transparent; color: var(--txt); }
  .sec:hover:not(:disabled) { background: var(--txt); color: var(--bg); }
  .texto { background: transparent; color: var(--txt); border-color: transparent; text-decoration: underline; text-underline-offset: 3px; padding-inline: var(--e-1); }
  .texto:hover:not(:disabled) { background: transparent; color: var(--accent); }
  .pq { padding: var(--e-1) var(--e-3); font-size: 12px; }
  .bt:disabled { opacity: .4; cursor: default; }
</style>
