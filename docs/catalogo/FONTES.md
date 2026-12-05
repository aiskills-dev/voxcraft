# Catalogue sources

Only public-domain works and original texts written for the project go into the catalogue. Nothing from third-party or commercial catalogues.

| File | Work | Author (died) | Source | Revision | Status |
|---|---|---|---|---|---|
| `web/public/textos/missa-do-galo.txt` | Missa do galo (1894) | Machado de Assis (1908) | https://pt.wikisource.org/wiki/Missa_do_galo | revid 298722 | public domain |
| `web/public/textos/um-apologo.txt` | Um apólogo (1885) | Machado de Assis (1908) | https://pt.wikisource.org/wiki/Um_ap%C3%B3logo | revid 518415 | public domain |
| `web/public/textos/a-cartomante.txt` | A cartomante (1884) | Machado de Assis (1908) | https://pt.wikisource.org/wiki/A_Cartomante | revid 518402 | public domain |

Machado de Assis died in 1908, so his works are in the public domain in Brazil (70 years after death) and in the countries that use life+70 or less.

Texts were fetched on 2026-12-05 through the Wikisource API (page text only) and cleaned: page header and navigation removed, soft hyphens removed, one missing space restored in "Um apólogo" ("linha ordinária"). The original spelling of the edition is kept. Wikisource transcriptions are credited on each cover; check the current Wikisource licence terms if you redistribute the files outside this project.

To add a work: confirm the author's death year (life + 70 or earlier), find a text with a public source, record the URL and revision here, and add the entry to `web/src/lib/amostras.ts` with `credito`.
