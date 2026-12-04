// Leitura em voz alta pelo navegador (Web Speech API), uma fala por vez.
import { hash } from './cores';
import { NARRATOR } from './parser';
import type { Segment } from './parser';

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

export function falar(seg: Segment, aoPalavra: (charIndex: number) => void, aoFim: () => void) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(seg.text);
  const p = paramsDoFalante(seg.speaker);
  if (p.voz) u.voice = p.voz;
  u.lang = p.voz?.lang ?? 'pt-BR';
  u.pitch = p.pitch;
  u.rate = p.rate;
  u.onboundary = (e) => { if (typeof e.charIndex === 'number') aoPalavra(e.charIndex); };
  u.onend = aoFim;
  u.onerror = aoFim;
  speechSynthesis.speak(u);
}
export const parar = () => { if (temFala()) speechSynthesis.cancel(); };
