// Leitura em voz alta pelo navegador (Web Speech API), uma fala por vez.
import { hash } from './cores';
import { NARRATOR } from './parser';
import type { Segment } from './parser';
import { aplicarPron, EMOCOES } from './livro';
import type { Config } from './livro';

export const temFala = () => typeof speechSynthesis !== 'undefined';

function vozesPt(): SpeechSynthesisVoice[] {
  return speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('pt'));
}

/** Escolhe voz e tom estaveis por personagem. */
export function paramsDoFalante(nome: string) {
  const vs = vozesPt();
  const h = hash(nome);
  return {
    voz: vs.length ? vs[h % vs.length] : null,
    pitch: nome === NARRATOR ? 1 : 0.8 + (h % 9) / 10,
    rate: 1,
  };
}

export function listaVozes(): SpeechSynthesisVoice[] {
  return typeof speechSynthesis === 'undefined' ? [] : vozesPt();
}

export function falar(seg: Segment & { emocao?: string }, cfg: Config, aoPalavra: (charIndex: number) => void, aoFim: () => void) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(aplicarPron(seg.text, cfg.pron));
  const p = paramsDoFalante(seg.speaker);
  const mia = cfg.vozes[seg.speaker];
  const emo = EMOCOES.find((e) => e.id === seg.emocao) ?? EMOCOES[0];
  const voz = (mia?.voz && speechSynthesis.getVoices().find((v) => v.name === mia.voz)) || p.voz;
  if (voz) u.voice = voz;
  u.lang = voz?.lang ?? 'pt-BR';
  u.pitch = Math.max(0, Math.min(2, (mia ? mia.pitch : p.pitch) + emo.pitch));
  u.rate = Math.max(0.5, Math.min(2, ((mia ? mia.rate : p.rate) + emo.rate) * cfg.velocidade));
  u.volume = cfg.volVoz;
  u.onboundary = (e) => { if (typeof e.charIndex === 'number') aoPalavra(e.charIndex); };
  u.onend = aoFim;
  u.onerror = aoFim;
  speechSynthesis.speak(u);
}
export const parar = () => { if (temFala()) speechSynthesis.cancel(); };
