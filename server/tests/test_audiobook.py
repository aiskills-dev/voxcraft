import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile

import pytest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

pytestmark = pytest.mark.skipif(not shutil.which("ffmpeg"), reason="sem ffmpeg")


@pytest.fixture
def client(monkeypatch):
    """edge-tts falso: grava os argumentos e escreve 1s de tom como MP3 de verdade."""
    tmp = tempfile.mkdtemp()
    log = os.path.join(tmp, "calls.log")
    script = os.path.join(tmp, "edge-tts")
    with open(script, "w") as f:
        f.write(f'''#!/bin/sh
echo "$@" >> "{log}"
case "$*" in *FALHA*) echo boom >&2; exit 1;; esac
for a; do [ "$prev" = "--write-media" ] && out="$a"; prev="$a"; done
[ -n "$out" ] && ffmpeg -y -loglevel error -f lavfi -i sine=f=300:d=1 -q:a 4 "$out"
exit 0
''')
    os.chmod(script, os.stat(script).st_mode | stat.S_IEXEC)
    monkeypatch.setenv("PATH", tmp + os.pathsep + os.environ["PATH"])
    import server
    c = server.app.test_client()
    c.calls = lambda: [l for l in (open(log).read().splitlines() if os.path.exists(log) else []) if l != "--help"]
    return c


def _duracao(data):
    p = tempfile.mktemp(suffix=".mp3")
    with open(p, "wb") as f:
        f.write(data)
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", p], capture_output=True, text=True)
    return float(r.stdout.strip())


def test_sem_segmentos_da_400(client):
    assert client.post("/api/audiobook", json={"segments": []}).status_code == 400


def test_junta_trechos_em_um_mp3(client):
    segs = [{"text": "Um", "speaker": "Narrador"}, {"text": "Dois", "speaker": "Ana"}]
    r = client.post("/api/audiobook", json={"segments": segs, "voices": {
        "Narrador": "pt-BR-FranciscaNeural", "Ana": {"voice": "pt-BR-AntonioNeural"}}})
    assert r.status_code == 200 and r.mimetype == "audio/mpeg"
    assert 1.8 < _duracao(r.data) < 2.4
    calls = client.calls()
    assert any("pt-BR-FranciscaNeural" in c for c in calls)
    assert any("pt-BR-AntonioNeural" in c for c in calls)


def test_tom_ritmo_e_emocao_somam_e_sao_limitados(client):
    segs = [{"text": "Oi", "speaker": "Ana", "drate": 30, "dpitch": 20}]
    voices = {"Ana": {"voice": "pt-BR-AntonioNeural", "rate": 30, "pitch": 20}}
    r = client.post("/api/audiobook", json={"segments": segs, "voices": voices})
    assert r.status_code == 200
    call = client.calls()[0]
    assert "--rate=+40%" in call and "--pitch=+30Hz" in call


def test_pronuncia_troca_palavra(client):
    segs = [{"text": "Fui a Hogwarts", "speaker": "Narrador"}]
    client.post("/api/audiobook", json={"segments": segs, "pronunciations": {"Hogwarts": "Rogüarts"}})
    assert "Rogüarts" in client.calls()[0]


def test_efeito_entra_no_mp3(client):
    segs = [{"text": "Um", "speaker": "Narrador"}, {"fx": "sino", "text": ""}]
    r = client.post("/api/audiobook", json={"segments": segs})
    assert r.status_code == 200 and _duracao(r.data) > 2.2


def test_falha_do_edge_tts_vira_502(client):
    segs = [{"text": "FALHA aqui", "speaker": "Narrador"}]
    r = client.post("/api/audiobook", json={"segments": segs})
    assert r.status_code == 502 and "trecho 0" in r.get_json()["error"]
