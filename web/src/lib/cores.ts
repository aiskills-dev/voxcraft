import { NARRATOR, UNKNOWN } from './parser';
export const TINTAS = ['#8a3b2a', '#2f4f6b', '#4a5d3a', '#8a6a1f', '#5e3a5c', '#2d5c58', '#6b4a2e', '#4a4a6b'];
export function hash(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}
export function corDoFalante(nome: string): string {
  if (nome === NARRATOR) return '#5f574a';
  if (nome === UNKNOWN) return '#a8402a';
  return TINTAS[hash(nome) % TINTAS.length];
}
export const corDaCapa = (titulo: string) => TINTAS[hash(titulo) % TINTAS.length];
