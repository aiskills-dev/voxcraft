import { describe, expect, it } from 'vitest';
import { paginaDoHash } from './rota.svelte';

describe('rotas por hash', () => {
  it('reconhece as paginas', () => {
    expect(paginaDoHash('#/ouvir')).toBe('ouvir');
    expect(paginaDoHash('#/estudio')).toBe('estudio');
    expect(paginaDoHash('#/design')).toBe('design');
  });
  it('hash vazio ou desconhecido vai para o inicio', () => {
    expect(paginaDoHash('')).toBe('inicio');
    expect(paginaDoHash('#/')).toBe('inicio');
    expect(paginaDoHash('#/nao-existe')).toBe('inicio');
  });
  it('ignora subcaminho', () => {
    expect(paginaDoHash('#/ouvir/livro-1')).toBe('ouvir');
  });
});
