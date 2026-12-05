// Som ambiente sintetizado na hora com WebAudio (ruido filtrado). Sem arquivos de audio.
import type { Ambiente } from './livro';

let ctx: AudioContext | null = null;
let no: { fonte: AudioBufferSourceNode; ganho: GainNode; lfo?: OscillatorNode } | null = null;

function ruido(c: AudioContext): AudioBuffer {
  const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
  const d = b.getChannelData(0);
  let m = 0;
  for (let i = 0; i < d.length; i++) { m = (m + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = m * 3.5; } // ruido marrom
  return b;
}

export function pararAmbiente() {
  if (!no) return;
  try { no.fonte.stop(); no.lfo?.stop(); } catch { /* ja parado */ }
  no = null;
}

export function tocarAmbiente(a: Ambiente) {
  pararAmbiente();
  if (a.tipo === 'nenhum' || typeof AudioContext === 'undefined') return;
  ctx ??= new AudioContext();
  void ctx.resume();
  const fonte = ctx.createBufferSource();
  fonte.buffer = ruido(ctx);
  fonte.loop = true;
  const filtro = ctx.createBiquadFilter();
  const ganho = ctx.createGain();
  ganho.gain.value = a.vol;
  let lfo: OscillatorNode | undefined;
  if (a.tipo === 'chuva') { filtro.type = 'highpass'; filtro.frequency.value = 900; ganho.gain.value = a.vol * 0.6; }
  if (a.tipo === 'vento') {
    filtro.type = 'bandpass'; filtro.frequency.value = 420; filtro.Q.value = 0.8;
    lfo = ctx.createOscillator(); lfo.frequency.value = 0.15;
    const prof = ctx.createGain(); prof.gain.value = 260;
    lfo.connect(prof); prof.connect(filtro.frequency); lfo.start();
  }
  if (a.tipo === 'fogueira') {
    filtro.type = 'lowpass'; filtro.frequency.value = 1800;
    lfo = ctx.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 7;
    const prof = ctx.createGain(); prof.gain.value = a.vol * 0.35;
    lfo.connect(prof); prof.connect(ganho.gain); lfo.start();
  }
  fonte.connect(filtro); filtro.connect(ganho); ganho.connect(ctx.destination);
  fonte.start();
  no = { fonte, ganho, lfo };
}

export function volumeAmbiente(v: number) { if (no && ctx) no.ganho.gain.setTargetAtTime(v, ctx.currentTime, 0.05); }
