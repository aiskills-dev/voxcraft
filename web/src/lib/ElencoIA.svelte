<script lang="ts">
  import { PRESETS, lerCfg, guardarCfg, esquecerCfg, atribuirCapitulo } from './ia';
  import type { CfgIA } from './ia';
  import type { Livro } from './livro';
  let { livro, cap, aoTerminar }: { livro: Livro; cap: number; aoTerminar: (msg: string) => void } = $props();
  const salvo = lerCfg();
  let preset = $state(salvo ? 'custom' : 'openai');
  let cfg = $state<CfgIA>(salvo?.cfg ?? { ...PRESETS.openai, chave: '' });
  let lembrar = $state(salvo?.lembrar ?? false);
  let tudo = $state(false);
  let aberto = $state(false);
  let rodando = $state(false);
  let erro = $state('');
  let prog = $state('');
  function escolher(p: string) { preset = p; if (PRESETS[p]) cfg = { ...PRESETS[p], chave: cfg.chave }; }
  const pronto = $derived(!!cfg.url && !!cfg.modelo && (!!cfg.chave || cfg.url.startsWith('http://localhost')));
  async function rodar() {
    erro = ''; rodando = true; prog = '';
    guardarCfg($state.snapshot(cfg) as CfgIA, lembrar);
    try {
      const r = await atribuirCapitulo(livro, cap, $state.snapshot(cfg) as CfgIA, { tudo, progresso: (a, b) => (prog = `${a}/${b}`) });
      aoTerminar(`IA: ${r.mudou} fala(s) atribuída(s), ${r.personagens.length} personagem(ns) com voz sugerida. Confira antes de guardar.`);
      aberto = false;
    } catch (e) { erro = (e as Error).message; }
    finally { rodando = false; }
  }
  function limpar() { esquecerCfg(); cfg = { ...PRESETS.openai, chave: '' }; preset = 'openai'; lembrar = false; }
</script>

<div class="ia">
  <button class="sec" onclick={() => (aberto = !aberto)} aria-expanded={aberto}>Elenco com IA (opcional)</button>
  {#if aberto}
    <div class="painel">
      <p class="aviso"><b>O texto deste capítulo será enviado ao provedor que você escolher.</b> Sem chave, o voxcraft continua separando as falas só com regras, no seu navegador.</p>
      <div class="linha">
        <label>provedor
          <select value={preset} onchange={(e) => escolher(e.currentTarget.value)}>
            <option value="openai">OpenAI</option><option value="anthropic">Anthropic</option><option value="local">Local (Ollama)</option><option value="custom">Outro (compatível com OpenAI)</option>
          </select>
        </label>
        <label>modelo <input type="text" bind:value={cfg.modelo} /></label>
      </div>
      <label>URL <input type="text" bind:value={cfg.url} oninput={() => (preset = 'custom')} /></label>
      <label>chave de API <input type="password" autocomplete="off" bind:value={cfg.chave} placeholder={cfg.url.startsWith('http://localhost') ? 'não precisa em modo local' : 'sua chave'} /></label>
      <label class="chk"><input type="checkbox" bind:checked={lembrar} /> lembrar a chave neste navegador (senão some ao fechar a aba)</label>
      <label class="chk"><input type="checkbox" bind:checked={tudo} /> a IA também pode corrigir falas que as regras já atribuíram</label>
      <p class="hint">A chave fica só neste navegador e só é enviada ao provedor acima. Não entra no livro nem no repositório.</p>
      <div class="linha">
        <button onclick={rodar} disabled={!pronto || rodando}>{rodando ? `analisando… ${prog}` : 'Atribuir falas deste capítulo'}</button>
        <button class="sec" onclick={limpar} disabled={rodando}>esquecer chave</button>
      </div>
      {#if erro}<p class="erro">{erro}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .ia { margin: var(--e-3, 12px) 0; }
  .painel { border: 1px solid var(--line); padding: 14px; margin-top: 8px; display: grid; gap: 10px; background: color-mix(in srgb, var(--bg) 70%, #fff); }
  label { display: grid; gap: 4px; font: 400 12px var(--mono); color: var(--dim); }
  label input[type=text], label input[type=password], label select { padding: 7px 9px; }
  .linha { display: flex; gap: 12px; flex-wrap: wrap; align-items: end; }
  .chk { display: flex; gap: 8px; align-items: center; }
  .aviso { font: 400 13px/1.45 var(--mono); margin: 0; color: var(--txt); border-left: 3px solid var(--accent); padding-left: 10px; }
  .hint { font: 400 12px var(--mono); color: var(--dim); margin: 0; }
  .erro { color: var(--accent); font: 500 13px var(--mono); margin: 0; }
</style>
