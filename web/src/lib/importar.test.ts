import { describe, expect, it } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import { decodificar, htmlParaTexto, lerEpub, reflowPdf } from './importar';
import { novoLivro } from './livro';

const xhtml = (t: string, corpo: string) => `<?xml version="1.0"?><html><head><title>x</title><style>p{}</style></head><body><h1>${t}</h1>${corpo}</body></html>`;
function epub(extra: Record<string, string> = {}) {
  const p1 = '<p>Elisa dobrou a carta pela terceira vez.</p><p>&#8212; Voc&ecirc; vai mesmo? &#8212; perguntou Tom&eacute;.</p>';
  const p2 = '<p>A chuva batia na janela da cozinha pequena e escura.</p>';
  return zipSync({
    'mimetype': strToU8('application/epub+zip'),
    'META-INF/container.xml': strToU8('<container><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'),
    'OEBPS/content.opf': strToU8(`<package><metadata><dc:title>A Última Carta</dc:title></metadata><manifest>
      <item id="capa" href="capa.xhtml" media-type="application/xhtml+xml"/>
      <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
      <item id="c1" href="t/c1.xhtml" media-type="application/xhtml+xml"/>
      <item id="c2" href="t/c2.xhtml" media-type="application/xhtml+xml"/></manifest>
      <spine><itemref idref="capa"/><itemref idref="nav"/><itemref idref="c1"/><itemref idref="c2"/></spine></package>`),
    'OEBPS/capa.xhtml': strToU8(xhtml('Capa', '<img src="c.jpg"/>')),
    'OEBPS/nav.xhtml': strToU8(xhtml('Sumário', '<p>Capítulo 1 ........ Capítulo 2 ........ o resto do sumário</p>')),
    'OEBPS/t/c1.xhtml': strToU8(xhtml('A carta', p1)),
    'OEBPS/t/c2.xhtml': strToU8(xhtml('O trem', p2)),
    ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, strToU8(v)])),
  });
}

describe('EPUB', () => {
  it('le titulo, pula capa e sumario, separa capitulos na ordem', () => {
    const r = lerEpub(epub());
    expect(r.titulo).toBe('A Última Carta');
    expect(r.capitulos).toBe(2);
    expect(r.texto.indexOf('# A carta')).toBeLessThan(r.texto.indexOf('# O trem'));
    expect(r.texto).not.toContain('Sumário');
    expect(r.texto).toContain('— Você vai mesmo? — perguntou Tomé.');
  });
  it('vira livro com 2 capitulos e fala atribuida', () => {
    const l = novoLivro('x', lerEpub(epub()).texto);
    expect(l.capitulos.map((c) => c.titulo)).toEqual(['A carta', 'O trem']);
    expect(l.capitulos[0].trechos.some((t) => t.speaker === 'Tomé')).toBe(true);
  });
  it('rejeita arquivo que nao e epub', () => {
    expect(() => lerEpub(strToU8('isto nao e zip'))).toThrow(/EPUB/);
    expect(() => lerEpub(zipSync({ 'a.txt': strToU8('oi') }))).toThrow(/EPUB/);
  });
  it('rejeita DRM', () => {
    expect(() => lerEpub(epub({ 'META-INF/encryption.xml': '<encryption><EncryptedData/></encryption>' }))).toThrow(/DRM/);
  });
});

describe('HTML', () => {
  it('decodifica entidades e tira script', () => {
    expect(decodificar('a&amp;b &#233; &#x2014; &nbsp;x')).toBe('a&b é —  x');
    expect(htmlParaTexto('<body><script>alert(1)</script><p>Oi<br/>mundo</p></body>').texto).toBe('Oi\n\nmundo');
  });
});

describe('PDF reflow', () => {
  it('junta linhas quebradas e separa falas', () => {
    const r = reflowPdf(['Elisa dobrou a carta pela terceira', 'vez e guardou no bolso.', '— Você vai mesmo embora?', '— Vou — disse ela.']);
    expect(r.split('\n\n')).toEqual(['Elisa dobrou a carta pela terceira vez e guardou no bolso.', '— Você vai mesmo embora?', '— Vou — disse ela.']);
  });
  it('titulo de capitulo fica sozinho na linha', () => {
    expect(reflowPdf(['Capítulo 1', 'Elisa dobrou a carta.']).split('\n\n')).toEqual(['Capítulo 1', 'Elisa dobrou a carta.']);
  });
  it('desfaz hifenizacao', () => {
    expect(reflowPdf(['uma conver-', 'sa longa'])).toBe('uma conversa longa');
  });
});
