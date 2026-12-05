<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { charList } from './parser';
  import { corDoFalante, corDaCapa } from './cores';
  import { falar, parar, temFala } from './leitura';
  import { posicaoGlobal, totalTrechos, elencoDe } from './livro';
  import type { Livro } from './livro';
  import { tocarAmbiente, pararAmbiente, volumeAmbiente } from './ambiente';
  import { gerarMp3, servidorOn } from './servidor';
  import Botao from './ui/Botao.svelte';
  import Chip from './ui/Chip.svelte';
  import Cartao from './ui/Cartao.svelte';
  import Controle from './ui/Controle.svelte';
  import BarraFixa from './ui/BarraFixa.svelte';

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
  let aba = $state<'texto' | 'capitulos' | 'mix'>('texto');
  onMount(async () => (online = await servidorOn()));

  // Mantem a linha que esta tocando visivel no centro da coluna de texto.
  $effect(() => { i; cap; document.querySelector('.linha.atual')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });

  const trechos = $derived(livro.capitulos[cap].trechos);
  const seg = $derived(trechos[Math.min(i, trechos.length - 1)]);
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

<div class="player">
  <div class="abas" role="tablist">
    {#each [['texto', 'Texto'], ['capitulos', 'Capítulos'], ['mix', 'Elenco e mix']] as [id, nome]}
      <Chip ativo={aba === id} aoClicar={() => (aba = id as typeof aba)}>{nome}</Chip>
    {/each}
  </div>

  <div class="colunas">
    <aside class="col sumario" class:ver={aba === 'capitulos'} aria-label="Capítulos">
      <h3>Capítulos</h3>
      <ol>
        {#each livro.capitulos as c, k}
          <li><button class="cap" class:on={k === cap} onclick={() => irCap(k)}>
            <span class="n">{k + 1}</span><span class="t">{c.titulo}</span><span class="q">{c.trechos.length}</span>
          </button></li>
        {/each}
      </ol>
    </aside>

    <article class="col texto" class:ver={aba === 'texto'} aria-label="Texto do capítulo">
      <p class="agora">{livro.titulo}</p>
      <h2>{livro.capitulos[cap].titulo}</h2>
      {#each trechos as t, n}
        <button class="linha" class:atual={n === i} class:narr={t.speaker === 'Narrador'} onclick={() => { parou(); tocarAmbiente(amb); tocar(cap, n); }}>
          {#if t.speaker !== 'Narrador'}<span class="quem" style:color={corDoFalante(t.speaker)}>{t.speaker}</span>{/if}
          {#if n === i}
            <span class="fala">{#each palavras as p}{#if p.esp}{p.t}{:else}<span class="w" class:lendo={p.off === atual}>{p.t}</span>{/if}{/each}</span>
          {:else}
            <span class="fala">{t.text}</span>
          {/if}
        </button>
      {/each}
    </article>

    <aside class="col lateral" class:ver={aba === 'mix'} aria-label="Personagem e mix">
      <Cartao titulo="Falando agora">
        <div class="quem-agora">
          <span class="bolha" style:background={corDoFalante(seg.speaker)}>{seg.speaker.slice(0, 1)}</span>
          <div><b>{seg.speaker}</b><span class="hint">{seg.speaker === 'Narrador' ? 'narração' : 'personagem'}{seg.emocao && seg.emocao !== 'neutra' ? ' · ' + seg.emocao : ''}</span></div>
        </div>
      </Cartao>
      <Cartao titulo="Elenco">
        <div class="elenco">{#each elenco as nome}<Chip cor={corDoFalante(nome)}>{nome}</Chip>{/each}</div>
      </Cartao>
      <Cartao titulo="Seu mix">
        <label class="amb">ambiente
          <select value={amb.tipo} onchange={(e) => mudarAmb(e.currentTarget.value)}>
            <option value="nenhum">nenhum</option><option value="chuva">chuva</option><option value="vento">vento</option><option value="fogueira">fogueira</option>
          </select></label>
        <Controle rotulo="ambiente" bind:valor={amb.vol} aoMudar={() => { volumeAmbiente(amb.vol); guardar(); }} />
        <Controle rotulo="voz" bind:valor={volVoz} min={0.2} aoMudar={guardar} />
        <div class="mp3">
          <Botao tipo="sec" pequeno desativado={!online} aoClicar={baixar}>Baixar MP3</Botao>
          <span class="hint">{online ? mp3 : 'servidor local desligado'}</span>
        </div>
        <p class="hint">O ambiente é gerado no navegador; no MP3 entram vozes, ritmo e emoção.</p>
      </Cartao>
    </aside>
  </div>

  <BarraFixa>
    <Botao tipo="sec" pequeno desativado={cap === 0 && i === 0} aoClicar={() => ir(i - 1)}>Anterior</Botao>
    <Botao aoClicar={alternar} desativado={!temFala()}>{tocando ? 'Parar' : 'Ouvir'}</Botao>
    <Botao tipo="sec" pequeno desativado={cap === livro.capitulos.length - 1 && i >= trechos.length - 1} aoClicar={() => ir(i + 1)}>Próxima</Botao>
    <div class="prog" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100" aria-label="Progresso do livro"><span style:width="{pct}%"></span></div>
    <span class="info">Cap. {cap + 1} · trecho {i + 1}/{trechos.length} · {pct}%</span>
    <label class="vel">vel.
      <select value={vel} onchange={(e) => { vel = Number(e.currentTarget.value); guardar(); }}>
        {#each [0.75, 1, 1.25, 1.5] as v}<option value={v}>{v}x</option>{/each}
      </select></label>
  </BarraFixa>
</div>

<style>
  .player { margin: var(--e-4) 0 var(--e-5); }
  .abas { display: none; gap: var(--e-2); margin-bottom: var(--e-3); }
  .colunas { display: grid; grid-template-columns: 230px minmax(0, 1fr) 300px; gap: var(--e-5); align-items: start; padding-bottom: var(--e-5); }
  .col h3 { font: 600 12px var(--mono); text-transform: uppercase; letter-spacing: .08em; color: var(--dim); margin: 0 0 var(--e-3); }
  .sumario { position: sticky; top: var(--e-4); }
  ol { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--e-1); }
  .cap { all: unset; box-sizing: border-box; display: grid; grid-template-columns: 22px 1fr auto; gap: var(--e-2); width: 100%; padding: var(--e-2); border-left: 2px solid var(--line); cursor: pointer; font: 400 14px/1.3 var(--serif); color: var(--txt); }
  .cap:hover { background: var(--panel2); }
  .cap.on { border-left-color: var(--accent); background: var(--panel); font-weight: 600; }
  .cap:focus-visible { outline: 2px solid var(--accent); }
  .cap .n, .cap .q { font: 400 11px var(--mono); color: var(--dim); }
  .texto { background: var(--panel); border: 1px solid var(--line); padding: var(--e-5) var(--e-6); min-height: 420px; }
  .agora { font: 500 11px var(--mono); text-transform: uppercase; letter-spacing: .12em; color: var(--accent); margin: 0; }
  h2 { font-size: 28px; margin: var(--e-1) 0 var(--e-4); }
  .linha { all: unset; box-sizing: border-box; display: block; width: 100%; padding: var(--e-2) var(--e-3); margin: 0 calc(var(--e-3) * -1); width: calc(100% + var(--e-3) * 2); border-left: 3px solid transparent; cursor: pointer; border-radius: var(--raio); }
  .linha:hover { background: var(--panel2); }
  .linha:focus-visible { outline: 2px solid var(--accent); }
  .linha.atual { background: var(--hl); border-left-color: var(--accent); }
  .quem { display: block; font: 600 11px var(--mono); text-transform: uppercase; letter-spacing: .1em; margin-bottom: 2px; }
  .fala { font: 400 18px/1.7 var(--serif); }
  .narr .fala { font-style: italic; color: var(--dim); }
  .narr.atual .fala { color: var(--txt); }
  .w { border-radius: 3px; padding: 0 1px; }
  .w.lendo { background: var(--accent); color: #fff; }
  .lateral { display: grid; gap: var(--e-4); }
  .quem-agora { display: flex; gap: var(--e-3); align-items: center; }
  .quem-agora b { display: block; font: 600 17px var(--serif); }
  .bolha { width: 38px; height: 38px; border-radius: 50%; color: #fff; display: grid; place-items: center; font: 600 17px var(--serif); text-transform: uppercase; }
  .elenco { display: flex; flex-wrap: wrap; gap: var(--e-2); }
  .amb { display: flex; justify-content: space-between; align-items: center; font: 400 12.5px var(--mono); color: var(--dim); }
  select { padding: 4px 6px; }
  .mp3 { display: flex; gap: var(--e-3); align-items: center; margin-top: var(--e-3); }
  .prog { flex: 1; height: 4px; background: var(--line); min-width: 60px; } .prog span { display: block; height: 100%; background: var(--accent); }
  .info { font: 400 12px var(--mono); color: var(--dim); white-space: nowrap; }
  .vel { font: 400 12px var(--mono); color: var(--dim); display: flex; gap: var(--e-2); align-items: center; }
  @media (max-width: 960px) {
    .abas { display: flex; }
    .colunas { grid-template-columns: 1fr; }
    .col { display: none; } .col.ver { display: block; }
    .lateral.ver { display: grid; }
    .sumario { position: static; }
    .texto { padding: var(--e-4); }
    .info { display: none; }
    .prog { order: 10; flex-basis: 100%; }
  }
</style>
