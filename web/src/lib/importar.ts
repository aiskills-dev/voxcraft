// Importacao de EPUB e PDF. Tudo roda no navegador: o arquivo nao sai da maquina.
import { unzipSync, strFromU8 } from 'fflate';

export interface Importado { titulo: string; texto: string; capitulos: number; aviso?: string }

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’' };
const ACENTOS: Record<string, string> = {};
for (const [nome, letras] of Object.entries({ acute: 'áéíóúÁÉÍÓÚ', grave: 'àèìòùÀÈÌÒÙ', circ: 'âêîôûÂÊÎÔÛ', tilde: 'ãõñÃÕÑ', uml: 'äëïöüÄËÏÖÜ' })) {
  for (const c of letras) ACENTOS[c.normalize('NFD')[0] + nome] = c;
}
ACENTOS.ccedil = 'ç'; ACENTOS.Ccedil = 'Ç';
Object.assign(ENTIDADES, ACENTOS);
export function decodificar(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return ENTIDADES[e] ?? ENTIDADES[e.toLowerCase()] ?? m;
  });
}

/** XHTML de um capitulo -> { titulo, texto } com um paragrafo por linha. */
export function htmlParaTexto(html: string): { titulo: string; texto: string } {
  let h = html.replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
  const m = h.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
  const titulo = m ? decodificar(m[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim() : '';
  if (m) h = h.replace(m[0], '');
  const texto = decodificar(
    h.replace(/<(br|hr)\s*\/?>/gi, '\n').replace(/<\/(p|div|h[1-6]|li|blockquote|tr|section)>/gi, '\n\n').replace(/<[^>]+>/g, ''),
  ).split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n\n');
  return { titulo, texto };
}

const dir = (p: string) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '');
function caminho(base: string, rel: string): string {
  const partes = (base + decodeURIComponent(rel.split('#')[0])).split('/');
  const out: string[] = [];
  for (const p of partes) { if (p === '..') out.pop(); else if (p && p !== '.') out.push(p); }
  return out.join('/');
}
const attr = (tag: string, nome: string) => tag.match(new RegExp(`\\b${nome}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1];

export function lerEpub(dados: Uint8Array, nomeArquivo = 'livro'): Importado {
  let zip: Record<string, Uint8Array>;
  try { zip = unzipSync(dados); } catch { throw new Error('Esse arquivo não parece um EPUB válido.'); }
  const container = zip['META-INF/container.xml'];
  if (!container) throw new Error('Esse arquivo não parece um EPUB válido (sem container.xml).');
  const opfCaminho = attr(strFromU8(container).match(/<rootfile\b[^>]*>/i)?.[0] ?? '', 'full-path');
  if (!opfCaminho || !zip[opfCaminho]) throw new Error('EPUB sem arquivo de pacote (OPF).');
  if (/encryption\.xml/.test(Object.keys(zip).join('\n')) && /<EncryptedData/i.test(strFromU8(zip['META-INF/encryption.xml'] ?? new Uint8Array()))) {
    throw new Error('Esse EPUB tem proteção (DRM) e não pode ser lido.');
  }
  const opf = strFromU8(zip[opfCaminho]);
  const base = dir(opfCaminho);
  const itens = new Map<string, { href: string; tipo: string; props: string }>();
  for (const t of opf.match(/<item\b[^>]*>/gi) ?? []) {
    const id = attr(t, 'id'), href = attr(t, 'href');
    if (id && href) itens.set(id, { href, tipo: attr(t, 'media-type') ?? '', props: attr(t, 'properties') ?? '' });
  }
  const titulo = decodificar((opf.match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i)?.[1] ?? '').replace(/<[^>]+>/g, '')).trim()
    || nomeArquivo.replace(/\.[^.]+$/, '');
  const ordem = (opf.match(/<itemref\b[^>]*>/gi) ?? []).map((t) => attr(t, 'idref')).filter(Boolean) as string[];
  const partes: string[] = [];
  let n = 0;
  for (const id of ordem) {
    const it = itens.get(id);
    if (!it || !/html/.test(it.tipo) || /\bnav\b/.test(it.props)) continue;
    const arq = zip[caminho(base, it.href)];
    if (!arq) continue;
    const { titulo: t, texto } = htmlParaTexto(strFromU8(arq));
    if (texto.length < 40) continue; // capa, folha de rosto, indice vazio
    n++;
    partes.push(`# ${t || 'Capítulo ' + n}\n\n${texto}`);
  }
  if (!partes.length) throw new Error('Não encontrei texto nesse EPUB.');
  return { titulo, texto: partes.join('\n\n'), capitulos: n };
}

/** Junta linhas quebradas pelo layout do PDF em paragrafos. */
export function reflowPdf(linhas: string[]): string {
  const out: string[] = [];
  let atual = '';
  const fecha = () => { if (atual.trim()) out.push(atual.trim()); atual = ''; };
  for (const bruta of linhas) {
    const l = bruta.replace(/\s+/g, ' ').trim();
    if (!l) { fecha(); continue; }
    if (/^(cap[ií]tulo|chapter)\s+\S+/i.test(l) && l.length < 60) { fecha(); out.push(l); continue; } // titulo de capitulo
    if (/^[—–-]\s/.test(l) || /^[—–]/.test(l)) fecha(); // nova fala
    if (atual && /[a-zà-ú]-$/i.test(atual)) atual = atual.slice(0, -1) + l; // hifenizacao
    else if (atual) {
      if (/[.!?…"”»]$/.test(atual) && /^[A-ZÀ-Ú"“«—]/.test(l) && atual.length < 50) fecha();
      atual += (atual ? ' ' : '') + l;
    } else atual = l;
  }
  fecha();
  return out.join('\n\n');
}

export async function lerPdf(dados: Uint8Array, nomeArquivo = 'livro'): Promise<Importado> {
  const pdfjs = await import('pdfjs-dist');
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  let doc;
  try { doc = await pdfjs.getDocument({ data: dados }).promise; } catch (e) {
    const nome = (e as { name?: string }).name;
    throw new Error(nome === 'PasswordException' ? 'Esse PDF tem senha e não pode ser lido.' : 'Esse arquivo não parece um PDF válido.');
  }
  const linhas: string[] = [];
  let chars = 0;
  for (let p = 1; p <= doc.numPages; p++) {
    const conteudo = await (await doc.getPage(p)).getTextContent();
    let l = '';
    for (const it of conteudo.items) {
      if (!('str' in it)) continue;
      l += it.str;
      if (it.hasEOL) { linhas.push(l); l = ''; }
    }
    if (l) linhas.push(l);
    linhas.push(''); // fim de pagina nao e fim de paragrafo, mas separa blocos soltos
    chars += conteudo.items.reduce((a, it) => a + ('str' in it ? it.str.trim().length : 0), 0);
  }
  if (chars < 30 * Math.min(doc.numPages, 3)) {
    throw new Error('Esse PDF parece escaneado: não tem texto selecionável, só imagens. O voxcraft ainda não faz OCR; use uma versão com texto ou cole o texto.');
  }
  const meta = await doc.getMetadata().catch(() => null);
  const t = (meta?.info as { Title?: string } | undefined)?.Title?.trim();
  // linhas em branco de fim de pagina viram junção: so mantemos quebra se a pagina terminou em ponto final
  const ajust: string[] = [];
  for (let i = 0; i < linhas.length; i++) {
    if (linhas[i] === '' && i > 0 && linhas[i - 1] && !/[.!?…"”»]$/.test(linhas[i - 1].trim())) continue;
    ajust.push(linhas[i]);
  }
  const texto = reflowPdf(ajust);
  return { titulo: t || nomeArquivo.replace(/\.[^.]+$/, ''), texto, capitulos: 0, aviso: 'PDF não traz capítulos: o texto foi dividido só onde há títulos como "Capítulo 1".' };
}

export async function importarArquivo(f: File): Promise<Importado> {
  const nome = f.name.toLowerCase();
  const dados = new Uint8Array(await f.arrayBuffer());
  if (nome.endsWith('.epub')) return lerEpub(dados, f.name);
  if (nome.endsWith('.pdf')) return lerPdf(dados, f.name);
  return { titulo: f.name.replace(/\.[^.]+$/, ''), texto: new TextDecoder().decode(dados), capitulos: 0 };
}
