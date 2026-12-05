import os, shutil, subprocess, sys, tempfile
import pytest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import server

pytestmark = pytest.mark.skipif(not shutil.which("ffmpeg"), reason="sem ffmpeg")


def _dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", p], capture_output=True, text=True)
    return float(r.stdout.strip())


def test_todos_os_efeitos_geram_audio():
    tmp = tempfile.mkdtemp()
    for nome in server.FX_LAVFI:
        p = server._fx_file(nome, tmp)
        assert p and _dur(p) > 1, nome
    assert server._fx_file("inexistente", tmp) is None


def test_ambiente_mantem_duracao():
    tmp = tempfile.mkdtemp()
    base = f"{tmp}/base.mp3"
    subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", "sine=f=300:d=3", "-q:a", "4", base],
                   capture_output=True)
    for tipo in server.AMBIENTE_LAVFI:
        out = server._mix_ambiente(base, tipo, 0.3, tmp)
        assert out != base and abs(_dur(out) - _dur(base)) < 0.3, tipo
    assert server._mix_ambiente(base, "nada", 0.3, tmp) == base
