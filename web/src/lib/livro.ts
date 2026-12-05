// Modelo do livro: capitulos, emocao, pronuncias e configuracao de leitura.
// Codigo original do voxcraft.
import { parseText, NARRATOR } from './parser';
import type { Segment } from './parser';

export interface Emocao { id: string; nome: string; rate: number; pitch: number }
export const EMOCOES: Emocao[] = [
  { id: 'neutra', nome: 'neutra', rate: 0, pitch: 0 },
  { id: 'alegre', nome: 'alegre', rate: 0.12, pitch: 0.2 },
  { id: 'triste', nome: 'triste', rate: -0.15, pitch: -0.2 },
  { id: 'tensa', nome: 'tensa', rate: 0.2, pitch: 0.1 },
  { id: 'sussurro', nome: 'sussurro', rate: -0.2, pitch: -0.1 },
];

export interface VozCfg { voz: string; pitch: number; rate: number }
export interface Ambiente { tipo: 'nenhum' | 'chuva' | 'vento' | 'fogueira'; vol: number }
export interface Trecho extends Segment { emocao?: string }
export interface Capitulo { titulo: string; trechos: Trecho[] }
export interface Config {
  vozes: Record<string, VozCfg>;
  pron: Record<string, string>;
  ambiente: Ambiente;
  volVoz: number;
  velocidade: number;
}
export interface Livro {
  id: string; titulo: string; capitulos: Capitulo[]; config: Config;
  progresso: { cap: number; seg: number }; atualizado: number;
}

const TITULO = /^\s*(#{1,3}\s+.+|cap[ií]tulo\s+\S+.*|chapter\s+\S+.*)$/i;

/** Divide o texto em capitulos pelos titulos "Capitulo N", "Chapter N" ou "# ...". */
export function dividirCapitulos(texto: string): { titulo: string; texto: string }[] {
  const out: { titulo: string; texto: string[] }[] = [];
  for (const linha of texto.split(/\r?\n/)) {
    if (TITULO.test(linha) && linha.trim().length < 90) {
      out.push({ titulo: linha.replace(/^#+\s*/, '').trim(), texto: [] });
    } else {
      if (!out.length) out.push({ titulo: 'Início', texto: [] });
      out[out.length - 1].texto.push(linha);
    }
  }
  return out.filter((c) => c.texto.join('').trim()).map((c) => ({ titulo: c.titulo, texto: c.texto.join('\n') }));
}

export function configPadrao(): Config {
  return { vozes: {}, pron: {}, ambiente: { tipo: 'nenhum', vol: 0.3 }, volVoz: 1, velocidade: 1 };
}

export function novoLivro(titulo: string, texto: string): Livro {
  const caps = dividirCapitulos(texto).map((c) => ({
    titulo: c.titulo,
    trechos: parseText(c.texto).filter((s) => s.text.trim()) as Trecho[],
  }));
  return {
    id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    titulo, capitulos: caps, config: configPadrao(),
    progresso: { cap: 0, seg: 0 }, atualizado: Date.now(),
  };
}

export function elencoDe(l: Livro): string[] {
  const vistos = new Set<string>([NARRATOR]);
  for (const c of l.capitulos) for (const t of c.trechos) vistos.add(t.speaker);
  return [...vistos];
}

/** Troca palavras pela grafia falada (ex.: "Wi-Fi" -> "uai fai"). */
export function aplicarPron(texto: string, pron: Record<string, string>): string {
  let out = texto;
  for (const [de, para] of Object.entries(pron)) {
    if (!de.trim()) continue;
    const esc = de.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out.replace(new RegExp('(?<![\\p{L}\\p{N}])' + esc + '(?![\\p{L}\\p{N}])', 'giu'), para);
  }
  return out;
}

export function totalTrechos(l: Livro): number {
  return l.capitulos.reduce((n, c) => n + c.trechos.length, 0);
}
export function posicaoGlobal(l: Livro): number {
  let n = 0;
  for (let i = 0; i < l.progresso.cap; i++) n += l.capitulos[i]?.trechos.length ?? 0;
  return n + l.progresso.seg;
}
