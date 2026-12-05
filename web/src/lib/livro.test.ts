import { describe, expect, it } from 'vitest';
import { aplicarPron, dividirCapitulos, novoLivro, elencoDe, totalTrechos } from './livro';

describe('livro', () => {
  it('divide capitulos pelos titulos', () => {
    const c = dividirCapitulos('Capítulo 1 — A\n\nOlá.\n\nCapítulo 2 — B\n\nTchau.');
    expect(c.map((x) => x.titulo)).toEqual(['Capítulo 1 — A', 'Capítulo 2 — B']);
  });
  it('texto sem titulo vira um capitulo', () => {
    expect(dividirCapitulos('Só um texto.')).toHaveLength(1);
  });
  it('aplica pronuncias por palavra inteira', () => {
    expect(aplicarPron('O Wi-Fi caiu. Wi-Fis não.', { 'Wi-Fi': 'uai fai' })).toBe('O uai fai caiu. Wi-Fis não.');
  });
  it('monta elenco e conta trechos', () => {
    const l = novoLivro('T', '# Um\n\n— Oi — disse Ana.\n\n# Dois\n\nA noite caiu.');
    expect(l.capitulos).toHaveLength(2);
    expect(elencoDe(l)).toContain('Ana');
    expect(totalTrechos(l)).toBeGreaterThanOrEqual(2);
  });
});
