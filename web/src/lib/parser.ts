// Parser de falas (PT-BR e EN). Mesma logica do server/parser.py e do index.html.
// Codigo original do voxcraft.
/* eslint-disable */
export interface Segment { speaker: string; text: string; kind?: string; fx?: string | null }
export const NARRATOR = "Narrador";
export const UNKNOWN = "???";
const DIALOGUE_VERBS = [
 "disse","falou","perguntou","respondeu","gritou","sussurrou","murmurou",
 "exclamou","declarou","afirmou","indagou","retrucou","completou","continuou",
 "pediu","ordenou","berrou","chamou","resmungou","riu","suspirou","gemeu",
 "choramingou","rosnou","insistiu","concordou","negou","prometeu","observou",
 "comentou","questionou","explicou","contou","revelou","confessou","admitiu",
 "avisou","alertou","reclamou","sugeriu","lembrou","acrescentou","anunciou",
 "cochichou","grunhiu","chorou","dizia","falava","perguntava","respondia",
 "sussurrava","murmurava",
 "said","asked","replied","whispered","shouted","yelled","cried","muttered",
 "murmured","exclaimed","answered","added","continued","explained","told",
 "screamed","begged","called"];
const VERB = DIALOGUE_VERBS.join("|");
const CAP = "[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][A-Za-záàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ'’\\-]*";
const NAME = CAP + "(?:\\s+(?:de|da|do|dos|das|e)\\s+" + CAP + "|\\s+" + CAP + "){0,2}";
const PRONOUN = "(?:ele|ela|eles|elas|o rapaz|a moça|a garota|o garoto|a menina|o menino|o velho|a velha|todos|ninguém|he|she|they)";
const RE_AFTER = new RegExp("^\\s*[,.!?—–\\-]*\\s*(" + VERB + ")\\s+(?:com\\s+\\w+\\s+|para\\s+\\w+\\s+|em\\s+\\w+\\s+)?(" + NAME + "|" + PRONOUN + ")", "i");
const RE_BEFORE = new RegExp("(" + NAME + ")\\s+(" + VERB + ")[^.]*$", "i");
const RE_INTRO = new RegExp("(" + NAME + ")\\s+(" + VERB + ")\\s*[,:]?\\s*$", "i");
const QUOTE_RE = /[“«"]([^”»"]+)[”»"]/g;
const DASH_LINE = /^\s*[—–]\s+/;
const VERB_ANY = new RegExp("\\b(" + VERB + ")\\b", "i");
const PRONOUN_FULL = new RegExp("^" + PRONOUN + "$", "i");

function cleanName(n){ n = n.replace(/\s+/g," ").trim(); return n[0].toUpperCase()+n.slice(1); }
function findSpeaker(ctx){
  if(!ctx) return null;
  let m = RE_AFTER.exec(ctx);
  if(m){ if(PRONOUN_FULL.test(m[2])) return null; return cleanName(m[2]); }
  m = RE_BEFORE.exec(ctx.trim());
  if(m) return cleanName(m[1]);
  return null;
}
function emit(out, speaker, text, kind){
  text = text.replace(/\s+/g," ").trim();
  if(!text) return;
  const last = out[out.length-1];
  // "???" de paragrafos diferentes ficam separadas: cada uma pode ser de uma pessoa.
  const quebra = speaker===UNKNOWN && last && last.fimPar;
  if(last && !quebra && last.speaker===speaker && last.kind===kind){
    const sep = /[.!?…]$/.test(last.text) ? " " : ". ";
    last.text += sep + text;
  } else out.push({speaker, text, kind});
}
function parseParagraph(par, out){
  par = par.trim();
  if(!par) return;
  if(DASH_LINE.test(par)){
    const body = par.replace(DASH_LINE,"");
    const parts = body.split(/\s+[—–]\s+/);
    let speaker = null;
    for(let i=0;i<parts.length;i++){
      const speech = parts[i].trim();
      if(i+1<parts.length && VERB_ANY.test(parts[i+1])){
        const found = findSpeaker(parts[i+1].trim().replace(/\.$/,""));
        if(found) speaker = found;
        i++;
      }
      emit(out, speaker||UNKNOWN, speech, "dialogue");
    }
    return;
  }
  const quotes = [...par.matchAll(QUOTE_RE)];
  if(!quotes.length){ emit(out, NARRATOR, par, "narration"); return; }
  let cursor = 0, prevSpeaker = null;
  for(const q of quotes){
    const before = par.slice(cursor, q.index);
    const after = par.slice(q.index+q[0].length, q.index+q[0].length+120);
    const intro = before.trim() ? RE_INTRO.exec(before.trim()) : null;
    if(before.trim() && !intro) emit(out, NARRATOR, before, "narration");
    else if(before.trim() && intro){
      const lead = before.trim().slice(0, intro.index).trim();
      if(lead) emit(out, NARRATOR, lead, "narration");
    }
    let speaker = intro ? cleanName(intro[1]) : findSpeaker(after);
    if(!speaker && prevSpeaker){
      const gap = par.slice(q.index+q[0].length, q.index).trim();
      if(!gap) speaker = prevSpeaker;
    }
    emit(out, speaker||UNKNOWN, q[1], "dialogue");
    prevSpeaker = speaker || prevSpeaker;
    cursor = q.index + q[0].length;
  }
  let tail = par.slice(cursor);
  const m = RE_AFTER.exec(tail);
  if(m){
    if(new RegExp("^(" + VERB + ")\\s+" + PRONOUN + "?[^.]*\\.?\\s*$","i").test(tail.trim()) && !QUOTE_RE.test(tail)) return;
    tail = tail.slice(m[0].length);
  }
  if(tail.trim()) emit(out, NARRATOR, tail, "narration");
}
function resolverAlternancia(segs: any[], maxNarracao = 200){
  // Fala "???" logo depois da fala de A, com B falando antes com A: quem responde e B.
  let recentes: string[] = [], narracao = 0;
  for(const seg of segs){
    if(seg.kind !== "dialogue"){ narracao += seg.text.length; continue; }
    if(narracao > maxNarracao) recentes = [];
    narracao = 0;
    let sp: string = seg.speaker;
    if(sp === UNKNOWN){
      if(recentes.length >= 2 && recentes[recentes.length-1] !== recentes[recentes.length-2]){
        seg.speaker = sp = recentes[recentes.length-2];
        seg.inferido = true;
      } else continue;
    }
    if(!recentes.length || recentes[recentes.length-1] !== sp){
      recentes.push(sp);
      recentes = recentes.slice(-2);
    }
  }
}
export function parseText(text){
  const out: any[] = [];
  for(const par of text.split(/\n\s*\n|\n/)){
    parseParagraph(par, out);
    if(out.length) out[out.length-1].fimPar = true;
  }
  resolverAlternancia(out);
  for(const s of out) delete s.fimPar;
  return out as Segment[];
}
export function charList(segments){
  const seen = new Set(), chars = [];
  for(const s of segments){
    if(s.speaker!==NARRATOR && s.speaker!==UNKNOWN && !seen.has(s.speaker)){
      seen.add(s.speaker); chars.push(s.speaker);
    }
  }
  return chars;
}
