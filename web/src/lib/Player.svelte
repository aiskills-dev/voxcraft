<script lang="ts">
  import { onDestroy } from 'svelte';
  import { parseText, charList } from './parser';
  import { corDoFalante, corDaCapa } from './cores';
  import { falar, parar, temFala } from './leitura';

  let { titulo, texto }: { titulo: string; texto: string } = $props();
  const segmentos = parseText(texto).filter((s) => s.text.trim());
  const elenco = ['Narrador', ...charList(segmentos)];

  let i = $state(0);
  let lendo = $state(-1); // indice do caractere em leitura
  let tocando = $state(false);

  const seg = $derived(segmentos[i]);
  const proximo = $derived(segmentos[i + 1]);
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

  function ir(n: number) { parar(); tocando = false; lendo = -1; i = Math.max(0, Math.min(n, segmentos.length - 1)); }
  function tocar(n: number) {
    if (n >= segmentos.length) { tocando = false; lendo = -1; return; }
    i = n; tocando = true; lendo = 0;
    falar(segmentos[n], (c) => (lendo = c), () => { if (tocando) tocar(n + 1); });
  }
  function alternar() { if (tocando) { parar(); tocando = false; lendo = -1; } else tocar(i); }
  onDestroy(parar);
</script>

<article class="livro">
  <div class="pagina esq">
    <div class="capa" style:background={corDaCapa(titulo)}>
      <div class="titulo">{titulo}</div>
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
      <button class="sec" disabled={i === 0} onclick={() => ir(i - 1)}>Página anterior</button>
      <button onclick={alternar} disabled={!temFala()}>{tocando ? 'Parar' : 'Ouvir'}</button>
      <button class="sec" disabled={i >= segmentos.length - 1} onclick={() => ir(i + 1)}>Próxima página</button>
    </div>
  </div>
</article>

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
</style>
