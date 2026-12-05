import os, stat, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))


def _fake_edge(tmp):
    p = os.path.join(tmp, "edge-tts")
    with open(p, "w") as f:
        f.write('#!/bin/sh\nfor a; do [ "$prev" = "--write-media" ] && echo FAKE > "$a"; prev=$a; done\n')
    os.chmod(p, os.stat(p).st_mode | stat.S_IEXEC)


def test_segment_returns_mp3_and_rejects_empty(monkeypatch):
    tmp = tempfile.mkdtemp()
    _fake_edge(tmp)
    monkeypatch.setenv("PATH", tmp + os.pathsep + os.environ["PATH"])
    import server
    c = server.app.test_client()
    r = c.post("/api/segment", json={"segment": {"text": "Oi", "speaker": "Ana"},
                                       "voices": {"Ana": {"voice": "pt-BR-FranciscaNeural"}}})
    assert r.status_code == 200 and r.mimetype == "audio/mpeg" and r.data
    assert c.post("/api/segment", json={"segment": {"text": " "}}).status_code == 400
