"""Identificacao de quem fala cada trecho de um texto (PT-BR e EN).

Codigo original do projeto voxcraft. Nenhuma parte foi copiada de outros
repositorios: e uma implementacao de regras classicas de atribuicao de fala
(aspas, travessao e verbos dicendi) escrita do zero.

Uso:
    from parser import parse_text
    segments = parse_text(texto)  # [{"speaker": str, "text": str, "kind": str}]
"""
import re

NARRATOR = "Narrador"
UNKNOWN = "???"

# Verbos de fala comuns em PT-BR e EN (verbos dicendi).
DIALOGUE_VERBS = [
    "disse", "falou", "perguntou", "respondeu", "gritou", "sussurrou",
    "murmurou", "exclamou", "declarou", "afirmou", "indagou", "retrucou",
    "completou", "continuou", "pediu", "ordenou", "berrou", "chamou",
    "resmungou", "riu", "suspirou", "gemeu", "choramingou", "rosnou",
    "insistiu", "concordou", "negou", "prometeu", "observou", "comentou",
    "questionou", "explicou", "contou", "revelou", "confessou", "admitiu",
    "avisou", "alertou", "reclamou", "sugeriu", "lembrou", "acrescentou",
    "anunciou", "cochichou", "grunhiu", "chorou", "gritava", "dizia",
    "falava", "perguntava", "respondia", "sussurrava", "murmurava",
    "said", "asked", "replied", "whispered", "shouted", "yelled",
    "cried", "muttered", "murmured", "exclaimed", "answered", "added",
    "continued", "explained", "told", "screamed", "begged", "called",
]

_VERB = "|".join(DIALOGUE_VERBS)
_CAP = r"[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ][A-Za-záàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ'’\-]*"
# Nome proprio: 1 a 3 tokens capitalizados, permitindo "de/da/do" no meio.
_NAME = rf"{_CAP}(?:\s+(?:de|da|do|dos|das|e)\s+{_CAP}|\s+{_CAP}){{0,2}}"
_PRONOUN = r"(?:ele|ela|eles|elas|o rapaz|a moça|a garota|o garoto|a menina|o menino|o velho|a velha|todos|ninguém|he|she|they)"

# "<verbo> <Nome>" ou "<verbo> <pronome>" logo depois/antes da fala.
_RE_AFTER = re.compile(
    rf"^\s*[,.!?\u2014\u2013\-]*\s*({_VERB})\s+(?:com\s+\w+\s+|para\s+\w+\s+|em\s+\w+\s+)?({_NAME}|{_PRONOUN})",
    re.IGNORECASE)
_RE_BEFORE = re.compile(
    rf"({_NAME})\s+({_VERB})[^.]*$", re.IGNORECASE)
# Abertura estilo "Maria disse: — fala" ou 'Maria disse: "fala"'
_RE_INTRO = re.compile(rf"({_NAME})\s+({_VERB})\s*[,:]?\s*$", re.IGNORECASE)

_QUOTE_RE = re.compile(r"[\u201c\u00ab\"]([^\u201d\u00bb\"]+)[\u201d\u00bb\"]")
_DASH_LINE = re.compile(r"^\s*[\u2014\u2013]\s+")


def _clean_name(name: str) -> str:
    name = re.sub(r"\s+", " ", name.strip())
    return name[:1].upper() + name[1:]


def _find_speaker(context: str) -> str | None:
    """Procura atribuicao de fala num contexto curto ao redor da citacao."""
    if not context:
        return None
    m = _RE_AFTER.search(context)
    if m:
        name = m.group(2)
        if re.fullmatch(_PRONOUN, name, re.IGNORECASE):
            return None
        return _clean_name(name)
    m = _RE_BEFORE.search(context.strip())
    if m:
        return _clean_name(m.group(1))
    return None


def _emit(out: list, speaker: str, text: str, kind: str) -> None:
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        return
    # Falas "???" de paragrafos diferentes ficam separadas: cada uma pode ser de uma pessoa.
    quebra = speaker == UNKNOWN and out and out[-1].get("_fim_par")
    if out and not quebra and out[-1]["speaker"] == speaker and out[-1]["kind"] == kind:
        prev = out[-1]["text"]
        sep = " " if prev.endswith((".", "!", "?", "\u2026")) else ". "
        out[-1]["text"] += sep + text
    else:
        out.append({"speaker": speaker, "text": text, "kind": kind})


def _parse_paragraph(par: str, out: list) -> None:
    par = par.strip()
    if not par:
        return

    # Fala em travessao (estilo brasileiro classico):
    # "- Fala - disse Maria. - Mais fala da Maria." (alterna fala/atribuicao)
    if _DASH_LINE.match(par):
        body = _DASH_LINE.sub("", par)
        parts = re.split(r"\s+[\u2014\u2013]\s+", body)
        speaker = None
        i = 0
        while i < len(parts):
            speech = parts[i].strip()
            attrib = ""
            # A parte seguinte e atribuicao se tiver verbo dicendi.
            if i + 1 < len(parts) and re.search(
                    rf"\b({_VERB})\b", parts[i + 1], re.IGNORECASE):
                attrib = parts[i + 1].strip().rstrip(".")
                found = _find_speaker(attrib)
                if found:
                    speaker = found
                i += 1
            _emit(out, speaker or UNKNOWN, speech, "dialogue")
            i += 1
        return

    quotes = list(_QUOTE_RE.finditer(par))
    if not quotes:
        # "Maria disse: ..." seguido de fala sem aspas? Mantemos como narracao.
        _emit(out, NARRATOR, par, "narration")
        return

    cursor = 0
    prev_speaker = None
    for i, q in enumerate(quotes):
        before = par[cursor:q.start()]
        after_start = q.end()
        after = par[after_start: after_start + 120]
        # Narracao antes da fala.
        intro = _RE_INTRO.search(before.strip()) if before.strip() else None
        if before.strip() and not intro:
            _emit(out, NARRATOR, before, "narration")
        elif before.strip() and intro:
            lead = before.strip()[: intro.start()].strip()
            if lead:
                _emit(out, NARRATOR, lead, "narration")
        # Quem fala: "Maria disse:" antes, ou "disse Maria" depois.
        speaker = None
        if intro:
            speaker = _clean_name(intro.group(1))
        if not speaker:
            speaker = _find_speaker(after)
        if not speaker and prev_speaker:
            # Fala emendada do mesmo personagem ("..." "..." sem narracao).
            gap = par[after_start:q.start()].strip()
            speaker = prev_speaker if not gap else None
        _emit(out, speaker or UNKNOWN, q.group(1), "dialogue")
        prev_speaker = speaker or prev_speaker
        cursor = after_start
    tail = par[cursor:]
    # Remove a atribuicao final ("disse Maria.") da narracao que sobra.
    m = _RE_AFTER.match(tail)
    if m:
        rest = tail[m.end():]
        # Se era so atribuicao ("disse Maria."), nao emite narracao.
        m2 = re.match(rf"^({_VERB})\s+{_PRONOUN}?[^.]*\.?\s*$", tail.strip(), re.IGNORECASE)
        if m2 and not _QUOTE_RE.search(tail):
            return
        tail = rest
    if tail.strip():
        _emit(out, NARRATOR, tail, "narration")


def _resolver_alternancia(segs: list, max_narracao: int = 200) -> None:
    """Resolve falas sem atribuicao pela alternancia de uma conversa a dois.

    Se a fala "???" vem logo depois da fala de A e, antes disso, B falou com A,
    entao quem responde e B. So vale quando as duas falas anteriores sao de
    pessoas diferentes e com no maximo `max_narracao` caracteres de narracao entre
    elas. Marca o trecho com "inferido": True para a interface poder destacar.
    """
    recentes: list = []   # ultimos falantes nomeados, mais recente por ultimo
    narracao = 0
    for seg in segs:
        if seg["kind"] != "dialogue":
            narracao += len(seg["text"])
            continue
        if narracao > max_narracao:
            recentes = []
        narracao = 0
        sp = seg["speaker"]
        if sp == UNKNOWN:
            if len(recentes) >= 2 and recentes[-1] != recentes[-2]:
                seg["speaker"] = recentes[-2]
                seg["inferido"] = True
                sp = seg["speaker"]
            else:
                continue
        if not recentes or recentes[-1] != sp:
            recentes.append(sp)
            recentes = recentes[-2:]


def parse_text(text: str) -> list:
    """Divide o texto em segmentos de narracao e fala com o falante."""
    out: list = []
    for par in re.split(r"\n\s*\n|\n", text):
        _parse_paragraph(par, out)
        if out:
            out[-1]["_fim_par"] = True
    _resolver_alternancia(out)
    for seg in out:
        seg.pop("_fim_par", None)
    return out


def characters(segments: list) -> list:
    """Lista de personagens na ordem de aparecimento (sem Narrador/???)."""
    seen, chars = set(), []
    for s in segments:
        sp = s["speaker"]
        if sp not in (NARRATOR, UNKNOWN) and sp not in seen:
            seen.add(sp)
            chars.append(sp)
    return chars


if __name__ == "__main__":
    import json, sys
    data = sys.stdin.read()
    print(json.dumps(parse_text(data), ensure_ascii=False, indent=2))
