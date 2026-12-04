import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from parser import parse_text, characters, NARRATOR  # noqa: E402


def test_travessao_com_verbo_de_fala():
    segs = parse_text("— Vamos embora — disse Marina.")
    falas = [s for s in segs if s["speaker"] != NARRATOR]
    assert falas and falas[0]["speaker"] == "Marina"


def test_aspas_en():
    segs = parse_text('"Where are you going?" asked Tom.')
    assert any(s["speaker"] == "Tom" for s in segs)


def test_narracao_vira_narrador():
    segs = parse_text("A chuva caia sobre a ilha.")
    assert segs and all(s["speaker"] == NARRATOR for s in segs)


def test_characters_lista_falantes():
    segs = parse_text("— Oi — disse Ana.\n\n— Tchau — respondeu Beto.")
    nomes = characters(segs)
    assert "Ana" in str(nomes) and "Beto" in str(nomes)


def test_exemplo_do_projeto_roda():
    here = os.path.dirname(__file__)
    with open(os.path.join(here, "..", "..", "exemplo.txt"), encoding="utf-8") as f:
        segs = parse_text(f.read())
    assert len(segs) > 3
