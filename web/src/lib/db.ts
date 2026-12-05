// Estante local: IndexedDB. Nada sai do navegador.
import type { Livro } from './livro';
const NOME = 'voxcraft', LOJA = 'livros';

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, erro) => {
    const r = indexedDB.open(NOME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(LOJA, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => erro(r.error);
  });
}
async function tx<T>(modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const req = f(db.transaction(LOJA, modo).objectStore(LOJA));
    req.onsuccess = () => ok(req.result);
    req.onerror = () => erro(req.error);
  });
}
export const listarLivros = async (): Promise<Livro[]> =>
  (await tx<Livro[]>('readonly', (s) => s.getAll() as IDBRequest<Livro[]>)).sort((a, b) => b.atualizado - a.atualizado);
export const salvarLivro = (l: Livro) => tx('readwrite', (s) => s.put({ ...JSON.parse(JSON.stringify(l)), atualizado: Date.now() }));
export const apagarLivro = (id: string) => tx('readwrite', (s) => s.delete(id));
