// Servidor local opcional (python3 server/server.py): link, vozes neurais e MP3.
import { hash } from './cores';
import { aplicarPron, elencoDe, EMOCOES } from './livro';
import type { Livro } from './livro';
import { NARRATOR } from './parser';

const BASE = (import.meta.env.VITE_API ?? '') as string;

export async function servidorOn(): Promise<boolean> {
  try { const r = await fetch(BASE + '/api/health', { signal: AbortSignal.timeout(1500) }); return r.ok; } catch { return false; }
}
export async function buscarLink(url: string): Promise<string> {
  const r = await fetch(BASE + '/api/fetch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error ?? 'falha ao abrir o link');
  return j.text as string;
}
export async function gerarMp3(l: Livro): Promise<Blob> {
  const vs: { name: string }[] = (await (await fetch(BASE + '/api/voices?lang=pt-BR')).json()).voices;
  const voices: Record<string, unknown> = {};
  for (const nome of elencoDe(l)) {
    const c = l.config.vozes[nome];
    voices[nome] = {
      voice: nome === NARRATOR ? 'pt-BR-FranciscaNeural' : (vs.length ? vs[hash(nome) % vs.length].name : 'pt-BR-AntonioNeural'),
      rate: Math.round(((c?.rate ?? 1) * l.config.velocidade - 1) * 100),
      pitch: Math.round(((c?.pitch ?? 1) - 1) * 30),
    };
  }
  const segments = l.capitulos.flatMap((c) => c.trechos.map((t) => {
    const emo = EMOCOES.find((e) => e.id === t.emocao) ?? EMOCOES[0];
    // A emocao vira deslocamento de ritmo (%) e tom (Hz), somado ao da voz no servidor.
    return { speaker: t.speaker, text: aplicarPron(t.text, l.config.pron), drate: Math.round(emo.rate * 100), dpitch: Math.round(emo.pitch * 30) };
  }));
  const r = await fetch(BASE + '/api/audiobook', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ segments, voices, ambiente: l.config.ambiente.tipo === 'nenhum' ? null : l.config.ambiente }) });
  if (!r.ok) throw new Error((await r.json()).error ?? 'falha ao gerar MP3');
  return r.blob();
}
