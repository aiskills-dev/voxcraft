<script lang="ts">
  // Rotulo + deslizante, usado no mix e no painel de voz.
  let { rotulo, valor = $bindable(), min = 0, max = 1, passo = 0.05, unidade = '', aoMudar }:
    { rotulo: string; valor: number; min?: number; max?: number; passo?: number; unidade?: string; aoMudar?: () => void } = $props();
</script>

<label class="ctl">
  <span class="rot">{rotulo}</span>
  <input type="range" {min} {max} step={passo} bind:value={valor} onchange={aoMudar} />
  <span class="val">{valor.toFixed(2)}{unidade}</span>
</label>

<style>
  .ctl { display: grid; grid-template-columns: 112px 1fr 52px; gap: var(--e-3); align-items: center; font: 400 12.5px var(--mono); color: var(--dim); margin: var(--e-2) 0; }
  input { accent-color: var(--accent); width: 100%; }
  .val { text-align: right; color: var(--txt); }
</style>
