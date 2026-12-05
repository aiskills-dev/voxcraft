// Rotas por hash (#/ouvir, #/estudio, ...): funcionam no GitHub Pages sem servidor.
export type Pagina = 'inicio' | 'ouvir' | 'estudio' | 'sobre' | 'design';
export const PAGINAS: { id: Pagina; rotulo: string; nav: boolean }[] = [
  { id: 'inicio', rotulo: 'Início', nav: true },
  { id: 'ouvir', rotulo: 'Ouvir', nav: true },
  { id: 'estudio', rotulo: 'Estúdio', nav: true },
  { id: 'sobre', rotulo: 'Sobre', nav: true },
  { id: 'design', rotulo: 'Design', nav: false },
];

/** "#/ouvir" -> "ouvir". Hash vazio ou desconhecido cai em "inicio". */
export function paginaDoHash(hash: string): Pagina {
  const nome = hash.replace(/^#\/?/, '').split('/')[0];
  return PAGINAS.some((p) => p.id === nome) ? (nome as Pagina) : 'inicio';
}

export const rota = $state<{ pagina: Pagina }>({ pagina: 'inicio' });

export function iniciarRotas(): () => void {
  const ler = () => { rota.pagina = paginaDoHash(location.hash); window.scrollTo(0, 0); };
  rota.pagina = paginaDoHash(location.hash);
  addEventListener('hashchange', ler);
  return () => removeEventListener('hashchange', ler);
}

export function ir(pagina: Pagina) { location.hash = pagina === 'inicio' ? '#/' : '#/' + pagina; }
