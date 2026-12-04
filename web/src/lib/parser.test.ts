import { describe, expect, it } from 'vitest';
import { NARRATOR, parseText, charList } from './parser';

describe('parser de falas', () => {
  it('atribui fala com travessao e verbo', () => {
    const segs = parseText('— Vamos embora — disse Marina.');
    expect(segs.some((s) => s.speaker === 'Marina')).toBe(true);
  });
  it('trata aspas em ingles', () => {
    const segs = parseText('"Where are you going?" asked Tom.');
    expect(segs.some((s) => s.speaker === 'Tom')).toBe(true);
  });
  it('narracao fica com o narrador', () => {
    const segs = parseText('A chuva caia sobre a ilha.');
    expect(segs.every((s) => s.speaker === NARRATOR)).toBe(true);
  });
  it('lista personagens', () => {
    const nomes = charList(parseText('— Oi — disse Ana.\n\n— Tchau — respondeu Beto.'));
    expect(nomes).toEqual(['Ana', 'Beto']);
  });
});
