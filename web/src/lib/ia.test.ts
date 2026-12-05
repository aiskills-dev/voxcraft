import { describe, expect, it } from 'vitest';
import { atribuirCapitulo, chamar, guardarCfg, lerCfg, lerResposta, lotes, montarMensagens, vozSugerida, esquecerCfg } from './ia';
import type { CfgIA } from './ia';
import { novoLivro } from './livro';
import { UNKNOWN } from './parser';

const cfg: CfgIA = { tipo: 'openai', url: 'https://api.exemplo.test/v1/', modelo: 'm', chave: 'SEGREDO' };
const resp = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status });
const openaiOk = (txt: string) => resp({ choices: [{ message: { content: txt } }] });
const mem = () => { const d = new Map<string, string>(); return { getItem: (k: string) => d.get(k) ?? null, setItem: (k: string, v: string) => void d.set(k, v), removeItem: (k: string) => void d.delete(k) } as unknown as Storage; };

describe('resposta da IA', () => {
  it('le JSON dentro de cerca de codigo e valida', () => {
    const r = lerResposta('```json\n{"falas":[{"i":0,"falante":"narrador"},{"i":1,"falante":"Tomé"},{"i":9,"falante":"X"}],"personagens":[{"nome":"Tomé","sexo":"x","idade":"idoso","tom":"grave"}]}\n```', 3);
    expect([...r.falas]).toEqual([[0, 'Narrador'], [1, 'Tomé']]);
    expect(r.personagens[0]).toEqual({ nome: 'Tomé', sexo: 'n', idade: 'idoso', tom: 'grave' });
  });
  it('erra com mensagem clara se nao for JSON', () => {
    expect(() => lerResposta('desculpe, não posso', 2)).toThrow(/JSON/);
    expect(() => lerResposta('{"falas":[]}', 2)).toThrow(/nenhuma/);
  });
});

describe('voz sugerida', () => {
  it('crianca aguda, idoso lento, sempre dentro das faixas', () => {
    const c = vozSugerida({ nome: 'a', sexo: 'f', idade: 'crianca', tom: 'agudo' });
    const i = vozSugerida({ nome: 'b', sexo: 'm', idade: 'idoso', tom: 'grave lento' });
    expect(c.pitch).toBeGreaterThan(1.4); expect(i.pitch).toBeLessThan(0.8); expect(i.rate).toBeLessThan(1);
    for (const v of [c, i]) { expect(v.pitch).toBeGreaterThanOrEqual(0.5); expect(v.pitch).toBeLessThanOrEqual(1.6); }
  });
});

describe('chamada ao provedor (API simulada)', () => {
  it('openai: URL, cabecalho e corpo', async () => {
    let visto: { u: string; init: RequestInit } | null = null;
    const f = (async (u: string, init: RequestInit) => { visto = { u, init }; return openaiOk('oi'); }) as unknown as typeof fetch;
    expect(await chamar(cfg, { sistema: 's', usuario: 'u' }, f)).toBe('oi');
    expect(visto!.u).toBe('https://api.exemplo.test/v1/chat/completions');
    expect((visto!.init.headers as Record<string, string>).authorization).toBe('Bearer SEGREDO');
    expect(JSON.parse(visto!.init.body as string).messages[1].content).toBe('u');
  });
  it('anthropic: formato proprio', async () => {
    let visto: { u: string; init: RequestInit } | null = null;
    const f = (async (u: string, init: RequestInit) => { visto = { u, init }; return resp({ content: [{ text: 'ola' }] }); }) as unknown as typeof fetch;
    expect(await chamar({ ...cfg, tipo: 'anthropic', url: 'https://a.test' }, { sistema: 's', usuario: 'u' }, f)).toBe('ola');
    expect(visto!.u).toBe('https://a.test/v1/messages');
    expect((visto!.init.headers as Record<string, string>)['x-api-key']).toBe('SEGREDO');
  });
  it('mensagens de erro: chave, limite, rede', async () => {
    await expect(chamar(cfg, { sistema: '', usuario: '' }, (async () => resp({}, 401)) as unknown as typeof fetch)).rejects.toThrow(/chave/);
    await expect(chamar(cfg, { sistema: '', usuario: '' }, (async () => resp({}, 429)) as unknown as typeof fetch)).rejects.toThrow(/Limite/);
    await expect(chamar(cfg, { sistema: '', usuario: '' }, (async () => { throw new TypeError('x'); }) as unknown as typeof fetch)).rejects.toThrow(/provedor/);
  });
  it('a chave nunca vai dentro do prompt', () => {
    const m = montarMensagens([{ speaker: UNKNOWN, text: 'Oi.' }], ['Ana']);
    expect(m.usuario + m.sistema).not.toContain('SEGREDO');
  });
});

describe('atribuir capitulo', () => {
  const livro = () => novoLivro('t', 'Chegou a noite.\n\n— Quem está aí?\n\n— Eu — disse Tomé.\n\nElisa riu.');
  it('so muda falas sem dono e sugere voz', async () => {
    const l = livro();
    const antes = l.capitulos[0].trechos.map((t) => t.speaker);
    const idx = antes.indexOf(UNKNOWN);
    const f = (async () => openaiOk(JSON.stringify({ falas: antes.map((_, i) => ({ i, falante: i === idx ? 'Elisa' : 'Outro' })), personagens: [{ nome: 'Elisa', sexo: 'f', idade: 'jovem', tom: 'doce' }] }))) as unknown as typeof fetch;
    const r = await atribuirCapitulo(l, 0, cfg, { f });
    const depois = l.capitulos[0].trechos.map((t) => t.speaker);
    antes.forEach((a, i) => { if (a !== UNKNOWN) expect(depois[i]).toBe(a); });
    if (idx >= 0) expect(depois[idx]).toBe('Elisa');
    expect(r.personagens[0].nome).toBe('Elisa');
    expect(l.config.vozes.Elisa.pitch).toBeGreaterThan(1);
  });
  it('divide capitulos grandes em lotes', () => {
    const t = Array.from({ length: 10 }, (_, i) => ({ speaker: 'x', text: 'a'.repeat(1500) + i }));
    expect(lotes(t).map((g) => g.length)).toEqual([3, 3, 3, 1]);
  });
});

describe('guardar a chave', () => {
  it('sessao por padrao, local so se pedir, e esquecer apaga os dois', () => {
    const st = { s: mem(), l: mem() };
    guardarCfg(cfg, false, st);
    expect(st.s.getItem('voxcraft-ia')).toContain('SEGREDO'); expect(st.l.getItem('voxcraft-ia')).toBeNull();
    guardarCfg(cfg, true, st);
    expect(st.s.getItem('voxcraft-ia')).toBeNull(); expect(lerCfg(st)?.lembrar).toBe(true);
    esquecerCfg(st);
    expect(lerCfg(st)).toBeNull();
  });
});
