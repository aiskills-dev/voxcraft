// Estado compartilhado entre as paginas: livro aberto e estante.
import { novoLivro } from './livro';
import type { Livro } from './livro';
import type { Amostra } from './amostras';
import { listarLivros, salvarLivro, apagarLivro } from './db';
import { ir } from './rota.svelte';

export const estado = $state<{ aberto: Livro | null; meus: Livro[] }>({ aberto: null, meus: [] });

export async function recarregar() { try { estado.meus = await listarLivros(); } catch { estado.meus = []; } }

export async function abrirAmostra(a: Amostra) {
  const texto = a.texto ?? (await (await fetch('./' + a.fonte)).text());
  estado.aberto = novoLivro(a.titulo, texto);
  ir('ouvir');
}
export async function guardarNovo(l: Livro) { await salvarLivro(l); await recarregar(); estado.aberto = l; ir('ouvir'); }
export function retomar(l: Livro) { estado.aberto = l; ir('ouvir'); }
export async function apagar(l: Livro) { await apagarLivro(l.id); if (estado.aberto?.id === l.id) estado.aberto = null; await recarregar(); }
export async function atualizar(l: Livro) { await salvarLivro(l); await recarregar(); }
