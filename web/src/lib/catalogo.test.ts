import { describe, expect, it } from 'vitest';
import { AMOSTRAS } from './amostras';
import { novoLivro } from './livro';

const arquivos = import.meta.glob('../../public/textos/*.txt', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const doCatalogo = AMOSTRAS.filter((a) => a.fonte?.startsWith('textos/'));
describe('catalogo de dominio publico', () => {
  it('tem as obras esperadas', () => { expect(doCatalogo.length).toBeGreaterThanOrEqual(3); });
  for (const a of doCatalogo) {
    it(`${a.titulo}: arquivo existe, tem credito e vira livro com falas`, () => {
      const txt = arquivos['../../public/' + a.fonte];
      expect(txt).toBeTruthy();
      expect(a.credito).toMatch(/dom[ií]nio p[uú]blico/);
      expect(txt.length).toBeGreaterThan(2000);
      expect(txt).not.toMatch(/\u00ad/);
      const l = novoLivro(a.titulo, txt);
      expect(l.capitulos.length).toBe(1);
      expect(l.capitulos[0].trechos.length).toBeGreaterThan(5);
    });
  }
  it('ids unicos', () => { expect(new Set(AMOSTRAS.map((a) => a.id)).size).toBe(AMOSTRAS.length); });
});
