<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { charList } from './parser';
  import { corDoFalante, corDaCapa } from './cores';
  import { falar, parar, temFala } from './leitura';
  import { posicaoGlobal, totalTrechos, elencoDe } from './livro';
  import type { Livro } from './livro';
  import { tocarAmbiente, pararAmbiente, volumeAmbiente } from './ambiente';
  import { gerarMp3, servidorOn } from './servidor';

  let { livro, aoMudar }: { livro: Livro; aoMudar: (l: Livro) => void } = $props();
  const elenco = elencoDe(livro).filter((n) => n !== '???');

  let cap = $state(livro.progresso.cap);
  let i = $state(livro.progresso.seg);
  let lendo = $state(-1);
  let tocando = $state(false);
  let amb = $state({ ...livro.config.ambiente });
  let volVoz = $state(livro.config.volVoz);
  let vel = $state(livro.config.velocidade);
  let online = $state(false);
  let mp3 = $state('');
  onMount(async () => (online = await servidorOn()));

  const trechos = $derived(livro.capitulos[cap].trechos);
  const seg = $derived(trechos[Math.min(i, trechos.length - 1)]);
  const proximo = $derived(trechos[i + 1]);
  const pct = $derived(Math.round((posicaoGlobal({ ...livro, progresso: { cap, seg: i } }) / totalTrechos(livro)) * 100));
  const cfg = $derived({ ...livro.config, ambiente: amb, volVoz, velocidade: vel });

  const palavras = $derived.by(() => {
    const out: { t: string; off: number; esp: boolean }[] = [];
    let off = 0;
    for (const p of seg.text.split(/(\s+)/)) {
      if (!p) continue;
      out.push({ t: p, off, esp: /^\s+$/.test(p) });
      off += p.length;
    }
    return out;
  });
  const atual = $derived.by(() => {
    let alvo = -1;
    for (const p of palavras) { if (!p.esp && p.off <= lendo) alvo = p.off; }
    return alvo;
  });

  function guardar() { aoMudar({ ...livro, config: { ...livro.config, ambiente: { ...amb }, volVoz, velocidade: vel }, progresso: { cap, seg: i } }); }
  function parou() { parar(); pararAmbiente(); tocando = false; lendo = -1; }
  function irCap(c: number) { parou(); cap = c; i = 0; guardar(); }
  function ir(n: number) {
    parou();
    if (n < 0) { if (cap > 0) { cap--; i = livro.capitulos[cap].trechos.length - 1; } else i = 0; }
    else if (n >= trechos.length) { if (cap < livro.capitulos.length - 1) { cap++; i = 0; } }
    else i = n;
    guardar();
  }
  function tocar(c: number, n: number) {
    if (n >= livro.capitulos[c].trechos.length) {
      if (c + 1 < livro.capitulos.length) return tocar(c + 1, 0);
      parou(); return;
    }
    cap = c; i = n; tocando = true; lendo = 0; guardar();
    falar(livro.capitulos[c].trechos[n], cfg, (x) => (lendo = x), () => { if (tocando) tocar(c, n + 1); });
  }
  function alternar() {
    if (tocando) parou(); else { tocarAmbiente(amb); tocar(cap, i); }
  }
  function mudarAmb(tipo?: string) {
    if (tipo) amb.tipo = tipo as typeof amb.tipo;
    if (tocando) tocarAmbiente(amb);
    guardar();
  }
  async function baixar() {
    mp3 = 'gerando… pode levar alguns minutos';
    try {
      const b = await gerarMp3({ ...livro, config: { ...livro.config, velocidade: vel } });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = livro.titulo + '.mp3'; a.click();
      mp3 = 'pronto';
    } catch (e) { mp3 = (e as Error).message; }
  }
  onDestroy(() => { parar(); pararAmbiente(); });
</script>

<article class="livro">
  <div class="pagina esq">
    <div class="capa" style:background={corDaCapa(livro.titulo)}>
      <div class="titulo">{livro.titulo}</div>
      <div class="sub">audiolivro gerado com voxcraft</div>
    </div>
    <div class="elenco">
      {#each elenco as nome}<span class="chip" style:background={corDoFalante(nome)}>{nome}</span>{/each}
    </div>
  </div>
  <div class="pagina dir">
    <div class="fala">
      <span class="chip" style:background={corDoFalante(seg.speaker)}>{seg.speaker}</span>
      <p>
        {#each palavras as p}{#if p.esp}{p.t}{:else}<span class="w" class:lendo={p.off === atual}>{p.t}</span>{/if}{/each}
      </p>
    </div>
    {#if proximo}
      <div class="fala prox"><span class="chip" style:background={corDoFalante(proximo.speaker)}>{proximo.speaker}</span><p>{proximo.text}</p></div>
    {/if}
    <div class="nav">
      <button class="sec" disabled={cap === 0 && i === 0} onclick={() => ir(i - 1)}>Página anterior</button>
      <button onclick={alternar} disabled={!temFala()}>{tocando ? 'Parar' : 'Ouvir'}</button>
      <button class="sec" disabled={cap === livro.capitulos.length - 1 && i >= trechos.length - 1} onclick={() => ir(i + 1)}>Próxima página</button>
    </div>
    <div class="prog"><span style:width="{pct}%"></span></div>
    <p class="pg">{livro.capitulos[cap].titulo} · trecho {i + 1} de {trechos.length} · {pct}% do livro</p>
  </div>
</article>

<section class="mesa">
  <div class="faixa">
    <h3>Capítulos</h3>
    <div class="caps">
      {#each livro.capitulos as c, k}<button class="tag" class:on={k === cap} onclick={() => irCap(k)}>{c.titulo}</button>{/each}
    </div>
  </div>
  <div class="faixa">
    <h3>Mix</h3>
    <label>ambiente
      <select value={amb.tipo} onchange={(e) => mudarAmb(e.currentTarget.value)}>
        <option value="nenhum">nenhum</option><option value="chuva">chuva</option><option value="vento">vento</option><option value="fogueira">fogueira</option>
      </select></label>
    <label>volume do ambiente <input type="range" min="0" max="1" step="0.05" bind:value={amb.vol} oninput={() => { volumeAmbiente(amb.vol); }} onchange={guardar} /></label>
    <label>volume da voz <input type="range" min="0.2" max="1" step="0.05" bind:value={volVoz} onchange={guardar} /></label>
    <label>velocidade <input type="range" min="0.7" max="1.5" step="0.05" bind:value={vel} onchange={guardar} /> <span>{vel.toFixed(2)}x</span></label>
    <div class="mp3">
      <button class="sec" onclick={baixar} disabled={!online}>Baixar MP3 (servidor local)</button>
      <span class="hint">{online ? mp3 : 'servidor local desligado'}</span>
    </div>
    <p class="hint">O ambiente é gerado no navegador. No MP3 só entram vozes e ritmo; o ambiente fica de fora.</p>
  </div>
</section>

<style>
  .livro { display: flex; max-width: 780px; margin: 24px auto 34px; box-shadow: 0 1px 0 var(--line), 0 10px 24px -14px rgba(31,27,22,.5); border-radius: 3px; }
  .pagina { flex: 1; min-height: 340px; padding: 26px 24px; background: #f8f2e3; color: #2e2a22; }
  .esq { display: flex; flex-direction: column; gap: 14px; border-right: 1px solid #e0d4b8; background: linear-gradient(105deg, #efe6cf, #f8f2e3 60%); }
  .dir { box-shadow: inset 12px 0 18px -14px rgba(0,0,0,.35); }
  .capa { border-radius: 2px; padding: 22px 16px; min-height: 150px; color: #fff; display: flex; flex-direction: column; justify-content: flex-end; gap: 4px; position: relative; }
  .capa::after { content: ""; position: absolute; inset: 8px; border: 1px solid rgba(255,255,255,.35); pointer-events: none; }
  .titulo { font: 600 21px/1.25 var(--serif); }
  .sub { font: 400 10.5px var(--mono); letter-spacing: .04em; opacity: .85; }
  .elenco { display: flex; flex-wrap: wrap; gap: 6px; }
  .fala p { font-size: 16.5px; line-height: 1.75; margin: 8px 0 0; text-align: justify; }
  .prox { opacity: .45; margin-top: 18px; }
  .w { border-radius: 3px; padding: 0 1px; transition: background .12s; }
  .w.lendo { background: rgba(168,64,42,.22); color: #5a1d10; }
  .nav { display: flex; justify-content: space-between; gap: 8px; margin-top: 18px; }
  .nav button { padding: 5px 12px; font-size: 12px; }
  .nav button.sec { color: #6b6149; border-color: #cfc3a4; }
  @media (max-width: 640px) { .livro { flex-direction: column; } }
  .prog { height: 3px; background: #dccfae; margin-top: 14px; } .prog span { display: block; height: 100%; background: var(--accent); }
  .pg { font: 400 11px var(--mono); color: #6b6149; margin: 6px 0 0; }
  .mesa { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; max-width: 780px; margin: 0 auto 30px; }
  h3 { font: 600 13px var(--mono); text-transform: uppercase; letter-spacing: .06em; margin: 0 0 8px; }
  .caps { display: flex; gap: 6px; flex-wrap: wrap; }
  .tag { background: transparent; color: var(--dim); border: 1px solid var(--line); padding: 2px 10px; font: 400 12px var(--mono); }
  .tag.on { color: var(--accent); border-color: var(--accent); background: transparent; }
  .faixa label { display: flex; gap: 10px; align-items: center; font: 400 12.5px var(--mono); color: var(--dim); margin: 8px 0; }
  .faixa input[type=range] { flex: 1; accent-color: var(--accent); }
  .faixa select { padding: 4px 6px; }
  .mp3 { display: flex; gap: 10px; align-items: center; margin-top: 10px; }
  @media (max-width: 700px) { .mesa { grid-template-columns: 1fr; } }
</style>
