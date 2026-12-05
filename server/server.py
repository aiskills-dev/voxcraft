"""Backend opcional do voxcraft: gera MP3 do audiobook com vozes neurais.

Rode com:  python server.py   (depois abra http://localhost:8000)

Dependencias: flask (API), edge-tts (vozes neurais, usado como ferramenta
externa via linha de comando) e ffmpeg (juntar os trechos em um MP3 so).
"""
import re
import shutil
import subprocess
import tempfile
import urllib.request
from html.parser import HTMLParser

from flask import Flask, jsonify, request, send_file, send_from_directory

from parser import parse_text, characters

import os as _os
ROOT = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), ".."))
app = Flask(__name__, static_folder=ROOT, static_url_path="")


def _edge_cmd():
    """Localiza o CLI do edge-tts (PATH, ~/.local/bin ou python -m)."""
    import os
    import sys
    found = shutil.which("edge-tts")
    if found:
        return [found]
    local = os.path.expanduser("~/.local/bin/edge-tts")
    if os.path.exists(local):
        return [local]
    return [sys.executable, "-m", "edge_tts"]


def _edge_available():
    try:
        r = subprocess.run(_edge_cmd() + ["--help"],
                           capture_output=True, timeout=15)
        return r.returncode == 0
    except Exception:
        return False

# Vozes neurais com PT-BR (lista curada; `edge-tts --list-voices` mostra todas).
EDGE_VOICES = {
    "pt-BR": ["pt-BR-AntonioNeural", "pt-BR-FranciscaNeural",
              "pt-BR-ThalitaMultilingualNeural"],
    "pt-PT": ["pt-PT-DuarteNeural", "pt-PT-RaquelNeural", "pt-PT-FernandaNeural"],
    "en-US": ["en-US-GuyNeural", "en-US-AriaNeural", "en-US-ChristopherNeural",
              "en-US-JennyNeural", "en-US-EricNeural", "en-US-MichelleNeural"],
}


class _TextExtractor(HTMLParser):
    """Extrai texto visivel de HTML simples (paginas de fanfic/livro)."""
    SKIP = {"script", "style", "noscript", "head", "nav", "footer"}

    def __init__(self):
        super().__init__()
        self.parts, self._skip = [], 0

    def handle_starttag(self, tag, attrs):
        if tag in self.SKIP:
            self._skip += 1
        if tag in ("p", "br", "div", "li", "h1", "h2", "h3", "h4"):
            self.parts.append("\n\n")

    def handle_endtag(self, tag):
        if tag in self.SKIP and self._skip:
            self._skip -= 1

    def handle_data(self, data):
        if not self._skip:
            self.parts.append(data)

    def text(self):
        raw = "".join(self.parts)
        return re.sub(r"\n{3,}", "\n\n", re.sub(r"[ \t]+", " ", raw)).strip()


@app.get("/")
def index():
    return send_from_directory(ROOT, "index.html")


@app.get("/api/health")
def health():
    return jsonify({
        "ok": True,
        "edge_tts": _edge_available(),
        "ffmpeg": shutil.which("ffmpeg") is not None,
    })


@app.post("/api/parse")
def api_parse():
    text = (request.json or {}).get("text", "")[:500_000]
    segs = parse_text(text)
    return jsonify({"segments": segs, "characters": characters(segs)})


_voices_cache = {}


def _list_edge_voices(lang):
    """Lista vozes do edge-tts para um idioma (com cache), com reserva estatica."""
    if lang in _voices_cache:
        return _voices_cache[lang]
    out = []
    try:
        r = subprocess.run(_edge_cmd() + ["--list-voices"],
                           capture_output=True, text=True, timeout=30)
        for line in r.stdout.splitlines():
            parts = line.split()
            if len(parts) >= 2 and parts[0].startswith(lang + "-"):
                out.append({"name": parts[0], "gender": parts[1]})
    except Exception:
        pass
    if not out:  # reserva: lista estatica curada
        out = [{"name": n, "gender": "Female" if any(
            k in n for k in ("Thalita", "Francisca", "Elza", "Giovanna",
                             "Leila", "Manuela", "Yara", "Brenda", "Leticia",
                             "Raquel", "Fernanda", "Aria", "Jenny", "Michelle"))
            else "Male"} for n in EDGE_VOICES.get(lang, [])]
    _voices_cache[lang] = out
    return out


@app.get("/api/voices")
def api_voices():
    lang = request.args.get("lang", "pt-BR")
    return jsonify({"lang": lang, "voices": _list_edge_voices(lang)})


@app.post("/api/fetch")
def api_fetch():
    url = (request.json or {}).get("url", "").strip()
    if not re.match(r"^https?://", url):
        return jsonify({"error": "URL invalida"}), 400
    req = urllib.request.Request(url, headers={"User-Agent": "voxcraft/0.1"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            raw = r.read(2_000_000)
    except Exception as e:
        return jsonify({"error": f"Nao consegui abrir a URL: {e}"}), 502
    ct = r.headers.get_content_charset() or "utf-8"
    html = raw.decode(ct, errors="replace")
    if "<html" in html.lower():
        p = _TextExtractor()
        p.feed(html)
        text = p.text()
    else:
        text = html
    return jsonify({"text": text[:400_000]})


@app.post("/api/segment")
def api_segment():
    """Sintetiza UM trecho e devolve o MP3. Usado para ouvir enquanto gera."""
    data = request.json or {}
    seg = data.get("segment") or {}
    voices = data.get("voices", {})
    text = (seg.get("text") or "").strip()
    if not text:
        return jsonify({"error": "trecho vazio"}), 400
    text = text[:3000]
    if not _edge_available():
        return jsonify({"error": "edge-tts nao instalado (pip install edge-tts)"}), 500
    for word, say in (data.get("pronunciations") or {}).items():
        text = re.sub(r"\b" + re.escape(word) + r"\b", say, text, flags=re.IGNORECASE)
    v = voices.get(seg.get("speaker"), voices.get("Narrador", "pt-BR-FranciscaNeural"))
    if isinstance(v, dict):
        voice = v.get("voice", "pt-BR-FranciscaNeural")
        rate, pitch = int(v.get("rate", 0) or 0), int(v.get("pitch", 0) or 0)
    else:
        voice, rate, pitch = v, 0, 0
    rate = max(-40, min(40, rate + int(seg.get("drate", 0) or 0)))
    pitch = max(-30, min(30, pitch + int(seg.get("dpitch", 0) or 0)))
    tmp = tempfile.mkdtemp(prefix="voxcraft-seg-")
    out = f"{tmp}/seg.mp3"
    cmd = _edge_cmd() + ["--voice", voice]
    if rate:
        cmd += [f"--rate={'+' if rate > 0 else ''}{rate}%"]
    if pitch:
        cmd += [f"--pitch={'+' if pitch > 0 else ''}{pitch}Hz"]
    cmd += ["--text", text, "--write-media", out]
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
        if r.returncode != 0:
            return jsonify({"error": f"edge-tts falhou: {r.stderr[-300:]}"}), 502
        with open(out, "rb") as f:
            body = f.read()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return app.response_class(body, mimetype="audio/mpeg")


@app.post("/api/audiobook")
def api_audiobook():
    data = request.json or {}
    segments = data.get("segments", [])[:3000]
    voices = data.get("voices", {})
    if not segments:
        return jsonify({"error": "sem segmentos"}), 400
    if not _edge_available():
        return jsonify({"error": "edge-tts nao instalado (pip install edge-tts)"}), 500

    pronunciations = data.get("pronunciations", {})

    def _apply_pron(text):
        for word, say in pronunciations.items():
            text = re.sub(r"\b" + re.escape(word) + r"\b", say, text,
                          flags=re.IGNORECASE)
        return text

    tmp = tempfile.mkdtemp(prefix="voxcraft-")
    parts = []
    try:
        silence = None
        for i, seg in enumerate(segments):
            if seg.get("fx"):
                # Efeito sonoro: no MP3 entra uma pausa curta no lugar.
                if shutil.which("ffmpeg"):
                    if silence is None:
                        silence = f"{tmp}/silence.mp3"
                        subprocess.run(
                            ["ffmpeg", "-y", "-f", "lavfi", "-i",
                             "anullsrc=r=44100:cl=mono", "-t", "1.4",
                             "-q:a", "4", silence],
                            capture_output=True, timeout=60)
                    parts.append(silence)
                continue
            text = (seg.get("text") or "").strip()
            if not text:
                continue
            text = _apply_pron(text)
            v = voices.get(seg.get("speaker"),
                           voices.get("Narrador", "pt-BR-FranciscaNeural"))
            # Aceita "voz" (string) ou {"voice", "rate" (-40..40), "pitch" (-30..30)}
            if isinstance(v, dict):
                voice = v.get("voice", "pt-BR-FranciscaNeural")
                rate = max(-40, min(40, int(v.get("rate", 0) or 0)))
                pitch = max(-30, min(30, int(v.get("pitch", 0) or 0)))
            else:
                voice, rate, pitch = v, 0, 0
            # Emocao do trecho: deslocamentos somados aos do personagem.
            rate = max(-40, min(40, rate + int(seg.get("drate", 0) or 0)))
            pitch = max(-30, min(30, pitch + int(seg.get("dpitch", 0) or 0)))
            out = f"{tmp}/part_{i:05d}.mp3"
            cmd = _edge_cmd() + ["--voice", voice]
            if rate:
                cmd += [f"--rate={'+' if rate > 0 else ''}{rate}%"]
            if pitch:
                cmd += [f"--pitch={'+' if pitch > 0 else ''}{pitch}Hz"]
            cmd += ["--text", text, "--write-media", out]
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
            if r.returncode != 0:
                return jsonify({"error": f"edge-tts falhou no trecho {i}: "
                                f"{r.stderr[-300:]}"}), 502
            parts.append(out)

        if not parts:
            return jsonify({"error": "nada para sintetizar"}), 400

        final = f"{tmp}/audiobook.mp3"
        if shutil.which("ffmpeg") and len(parts) > 1:
            lst = f"{tmp}/list.txt"
            with open(lst, "w") as f:
                f.write("".join(f"file '{p}'\n" for p in parts))
            r = subprocess.run(
                ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                 "-c:a", "libmp3lame", "-q:a", "4", final],
                capture_output=True, text=True, timeout=600)
            if r.returncode != 0:
                return jsonify({"error": f"ffmpeg falhou: {r.stderr[-300:]}"}), 500
        else:
            shutil.copy(parts[0], final)

        return send_file(final, mimetype="audio/mpeg",
                         as_attachment=True, download_name="audiobook.mp3")
    except Exception as e:  # limpa o temp em erro inesperado
        shutil.rmtree(tmp, ignore_errors=True)
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, threaded=True)

