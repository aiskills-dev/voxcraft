<script lang="ts">
  import { novoLivro, elencoDe, EMOCOES } from './livro';
  import type { Livro } from './livro';
  import { corDoFalante } from './cores';
  import { NARRATOR, UNKNOWN } from './parser';
  import { buscarLink, servidorOn } from './servidor';
  import { listaVozes, paramsDoFalante } from './leitura';
  import { importarArquivo } from './importar';
  import ElencoIA from './ElencoIA.svelte';
  import { onMount } from 'svelte';

  let { aoSalvar }: { aoSalvar: (l: Livro) => void } = $props();
  let etapa = $state<'texto' | 'revisao'>('texto');
  let titulo = $state('');
  let texto = $state('');
  let link = $state('');
  let erro = $state('');
  let aviso = $state('');
  let lendo = $state(false);
  let notaIA = $state('');
  let online = $state(false);
  let livro = $state<Livro | null>(null);
  let capAberto = $state(0);
  let novaPalavra = $state('');
  let novaFala = $state('');
  let vozes = $state<SpeechSynthesisVoice[]>([]);

  onMount(async () => {
    online = await servidorOn();
    vozes = listaVozes();
    if (typeof speechSynthesis !== 'undefined') speechSynthesis.onvoiceschanged = () => (vozes = listaVozes());
  });

  async function arquivo(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const f = input.files?.[0];
    if (!f) return;
    erro = ''; aviso = ''; lendo = true;
    try {
      const r = await importarArquivo(f);
      texto = r.texto;
      if (!titulo) titulo = r.titulo;
      if (r.aviso) aviso = r.aviso;
      else if (r.capitulos) aviso = `${r.capitulos} ${r.capitulos === 1 ? 'capítulo' : 'capítulos'} encontrados no arquivo.`;
    } catch (x) { erro = (x as Error).message; }
    finally { lendo = false; input.value = ''; }
  }
  async function trazerLink() {
    erro = '';
    try { texto = await buscarLink(link); if (!titulo) titulo = new URL(link).hostname; } catch (e) { erro = (e as Error).message; }
  }
  function revisar() {
    erro = '';
    if (texto.trim().length < 20) { erro = 'Cole ou carregue um texto com pelo menos uma frase.'; return; }
    livro = novoLivro(titulo.trim() || 'Sem título', texto);
    capAberto = 0; etapa = 'revisao';
  }
  const elenco = $derived(livro ? elencoDe(livro).filter((n) => n !== UNKNOWN) : []);
  const pendentes = $derived(livro ? livro.capitulos.reduce((n, c) => n + c.trechos.filter((t) => t.speaker === UNKNOWN).length, 0) : 0);

  function vozDe(n: string) {
    if (!livro) return { voz: '', pitch: 1, rate: 1 };
    return livro.config.vozes[n] ?? { voz: '', ...(({ pitch, rate }) => ({ pitch, rate }))(paramsDoFalante(n)) };
  }
  function ajustar(n: string, campo: 'voz' | 'pitch' | 'rate', v: string | number) {
    if (!livro) return;
    livro.config.vozes[n] = { ...vozDe(n), [campo]: v };
  }
  function addPron() {
    if (!livro || !novaPalavra.trim() || !novaFala.trim()) return;
    livro.config.pron[novaPalavra.trim()] = novaFala.trim();
    novaPalavra = ''; novaFala = '';
  }
  function salvar() { if (livro) aoSalvar($state.snapshot(livro) as Livro); }
</script>

<section class="studio" id="studio">
  <h2>Estúdio</h2>
  {#if etapa === 'texto'}
    <p class="hint">Cole um texto, abra um .txt, .epub ou .pdf (lidos aqui no navegador, sem enviar o arquivo) ou traga uma página pelo link (o link usa o servidor local).</p>
    <input class="titulo" type="text" placeholder="título do livro" bind:value={titulo} />
    <textarea rows="10" placeholder="Capítulo 1&#10;&#10;— Quem está aí? — perguntou Lia." bind:value={texto}></textarea>
    <div class="linha">
      <label class="arq">{lendo ? "lendo…" : "abrir .txt, .epub ou .pdf"}<input type="file" accept=".txt,.epub,.pdf,text/plain,application/epub+zip,application/pdf" disabled={lendo} onchange={arquivo} /></label>
      <input class="url" type="url" placeholder="https://… (precisa do servidor local)" bind:value={link} disabled={!online} />
      <button class="sec" onclick={trazerLink} disabled={!online || !link}>Trazer</button>
    </div>
    {#if !online}<p class="hint">Servidor local não encontrado: o link fica desligado. Rode python3 server/server.py para ligar.</p>{/if}
    {#if erro}<p class="erro">{erro}</p>{:else if aviso}<p class="hint">{aviso}</p>{/if}
    <div class="linha"><button onclick={revisar}>Separar falas</button></div>
  {:else if livro}
    <div class="topo-rev">
      <p class="hint">{livro.capitulos.length} capítulo(s), {elenco.length - 1} personagem(ns).
        {#if pendentes}<b class="aviso">{pendentes} fala(s) sem dono (???). Escolha quem fala.</b>{:else}Todas as falas têm dono.{/if}</p>
      <button class="sec" onclick={() => (etapa = 'texto')}>Voltar ao texto</button>
    </div>

    <ElencoIA livro={livro} cap={capAberto} aoTerminar={(m) => (notaIA = m)} />
    {#if notaIA}<p class="hint">{notaIA}</p>{/if}

    <div class="grade">
      <div class="col">
        <h3>Revisão de falantes</h3>
        <div class="caps">
          {#each livro.capitulos as c, i}
            <button class="tag" class:on={i === capAberto} onclick={() => (capAberto = i)}>{c.titulo}</button>
          {/each}
        </div>
        <ol class="trechos">
          {#each livro.capitulos[capAberto].trechos as t, k}
            <li class:pend={t.speaker === UNKNOWN}>
              <select value={t.speaker} aria-label="quem fala" onchange={(e) => (t.speaker = e.currentTarget.value)}
                style:border-left="5px solid {corDoFalante(t.speaker)}">
                {#each [...elenco, UNKNOWN] as n}<option value={n}>{n}</option>{/each}
              </select>
              <select value={t.emocao ?? 'neutra'} aria-label="emoção" onchange={(e) => (t.emocao = e.currentTarget.value)}>
                {#each EMOCOES as m}<option value={m.id}>{m.nome}</option>{/each}
              </select>
              <span class="tx">{t.text}</span>
            </li>
          {/each}
        </ol>
      </div>

      <div class="col">
        <h3>Vozes</h3>
        {#each elenco as n}
          {@const v = vozDe(n)}
          <div class="voz">
            <span class="chip" style:background={corDoFalante(n)}>{n}</span>
            <select value={v.voz} onchange={(e) => ajustar(n, 'voz', e.currentTarget.value)} aria-label="voz de {n}">
              <option value="">automática</option>
              {#each vozes as vz}<option value={vz.name}>{vz.name}</option>{/each}
            </select>
            <label>tom <input type="range" min="0.5" max="1.6" step="0.05" value={v.pitch} oninput={(e) => ajustar(n, 'pitch', +e.currentTarget.value)} /></label>
            <label>ritmo <input type="range" min="0.7" max="1.4" step="0.05" value={v.rate} oninput={(e) => ajustar(n, 'rate', +e.currentTarget.value)} /></label>
          </div>
        {/each}
        {#if !vozes.length}<p class="hint">Este navegador não listou vozes em português; a leitura usa a voz padrão.</p>{/if}

        <h3>Pronúncias</h3>
        <div class="linha">
          <input type="text" placeholder="como está escrito" bind:value={novaPalavra} />
          <input type="text" placeholder="como se fala" bind:value={novaFala} />
          <button class="sec" onclick={addPron}>Adicionar</button>
        </div>
        <ul class="pron">
          {#each Object.entries(livro.config.pron) as [de, para]}
            <li><code>{de}</code> → <code>{para}</code> <button class="x" aria-label="remover" onclick={() => delete livro!.config.pron[de]}>remover</button></li>
          {/each}
        </ul>
      </div>
    </div>
    <div class="linha"><button onclick={salvar}>Guardar na estante e ouvir</button></div>
  {/if}
</section>

<style>
  .studio { border-top: 1.5px solid var(--txt); padding-top: 20px; margin-top: 28px; }
  h2 { font-size: 24px; margin: 0 0 6px; }
  h3 { font: 600 15px var(--mono); margin: 18px 0 8px; text-transform: uppercase; letter-spacing: .06em; }
  textarea { width: 100%; padding: 12px; font: 400 14px/1.6 var(--mono); resize: vertical; margin: 10px 0; }
  .titulo { width: 100%; max-width: 420px; padding: 8px 10px; }
  .linha { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin: 10px 0; }
  .url { flex: 1; min-width: 200px; padding: 8px 10px; }
  .arq { border: 1px solid var(--txt); padding: 8px 14px; font: 500 13px var(--mono); cursor: pointer; border-radius: 2px; }
  .arq input { display: none; }
  .erro { color: var(--accent); font: 500 13px var(--mono); }
  .aviso { color: var(--accent); }
  .topo-rev { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .grade { display: grid; grid-template-columns: 1.3fr 1fr; gap: 28px; align-items: start; }
  .caps { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  .tag { background: transparent; color: var(--dim); border: 1px solid var(--line); padding: 2px 10px; font: 400 12px var(--mono); }
  .tag.on { color: var(--accent); border-color: var(--accent); background: transparent; }
  .trechos { list-style: none; margin: 0; padding: 0; max-height: 420px; overflow: auto; border: 1px solid var(--line); background: var(--panel); }
  .trechos li { display: grid; grid-template-columns: 130px 88px 1fr; gap: 8px; padding: 8px 10px; border-bottom: 1px solid var(--line); align-items: start; }
  .trechos li.pend { background: var(--hl); }
  .trechos select { padding: 4px; font-size: 12px; }
  .tx { font: 400 14.5px/1.5 var(--serif); }
  .voz { display: grid; grid-template-columns: 100px 1fr; gap: 6px 10px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--line); }
  .voz select { padding: 4px; }
  .voz label { grid-column: 2; font: 400 12px var(--mono); color: var(--dim); display: flex; gap: 8px; align-items: center; }
  .voz input[type=range] { flex: 1; accent-color: var(--accent); }
  .pron { list-style: none; padding: 0; font: 400 13px var(--mono); }
  .x { background: transparent; color: var(--dim); border: 0; padding: 0 6px; font-size: 11px; text-decoration: underline; }
  .linha input[type=text] { padding: 7px 9px; width: 160px; }
  @media (max-width: 800px) { .grade { grid-template-columns: 1fr; } .trechos li { grid-template-columns: 1fr; } }
</style>
