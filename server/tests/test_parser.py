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


def test_alternancia_resolve_fala_sem_atribuicao():
    txt = ("— Você viu? — perguntou Ana.\n\n— Vi — disse Beto.\n\n"
           "— E agora?\n\n— Agora a gente espera.\n\n— Tá.")
    segs = [s for s in parse_text(txt) if s["kind"] == "dialogue"]
    assert [s["speaker"] for s in segs] == ["Ana", "Beto", "Ana", "Beto", "Ana"]
    assert segs[2].get("inferido") and not segs[0].get("inferido")


def test_alternancia_nao_chuta_sem_dois_falantes():
    segs = parse_text("— Quem está aí?\n\n— Ninguém.")
    assert all(s["speaker"] == "???" for s in segs if s["kind"] == "dialogue")


def test_alternancia_para_apos_cena_longa():
    txt = ("— Oi — disse Ana.\n\n— Oi — disse Beto.\n\n"
           "A noite passou devagar, e o vento bateu na janela do farol por horas, sem parar, \n"
           "até que o dia nasceu cinzento sobre o mar e a ilha inteira pareceu acordar de um sono pesado, \n"
           "cheio de sonhos ruins que ninguém quis contar a ninguém durante o café da manhã.\n\n— E então?")
    ultima = [s for s in parse_text(txt) if s["kind"] == "dialogue"][-1]
    assert ultima["speaker"] == "???"
