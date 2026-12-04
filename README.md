# voxfic

**Transforme livros e fanfics em audiolivros onde cada personagem tem a própria voz.**

O voxfic lê o texto, identifica quem está falando cada trecho (narrador ou personagem), deixa você revisar e corrigir o elenco linha por linha, e gera um audiolivro com vozes diferentes para cada personagem — em português do Brasil de verdade.

![tela do voxfic](screenshot.png)

## Por que existe

Ferramentas que fazem algo parecido são de linha de comando e difíceis de instalar. O voxfic nasceu para cobrir quatro lacunas:

- **Versão web, sem instalar nada** — abra a página e ouça na hora, direto no navegador;
- **Fanfic como entrada** — cole o texto, envie um `.txt`/`.md` ou informe o link do capítulo;
- **Revisão de quem fala** — tela para corrigir o falante de cada linha antes de gerar o áudio;
- **Português do Brasil bem feito** — parser de falas treinado nos padrões do português (travessão, aspas, "disse ela") e vozes neurais pt-BR.

## Recursos

- **Amostra de 30 segundos** logo após a análise — ouça antes de revisar qualquer coisa
- **Elenco com identidade visual** — cada personagem ganha cor e bolha com inicial
- **Controle por voz** — sliders de Ritmo e Tom por personagem + botão "Ouvir voz"
- **Play por trecho** — ouça qualquer fala isolada com um clique
- **Duração estimada** do audiolivro após a análise
- **Entrada em abas** — colar texto, arquivo ou link
- **Títulos serifados** (Lora) e **modo papel** opcional (tema escuro é o padrão)
- **Livro aberto** — página dupla estilo livro (capa gerada + texto), com **karaoke**: a palavra falada fica destacada durante a leitura
- **Capítulos** — detecta "Capítulo 1", "Chapter 2" etc. e navega por eles
- **Estante local** — os livros gerados ficam salvos no navegador (sem conta), para continuar de onde parou
- **Pronúncias** — dicionário palavra → como soa, aplicado no navegador e no MP3
- **Emoção por trecho** — neutra, alegre, triste, furiosa, sussurrada ou tensa, ajustando ritmo e tom
- **Efeitos sonoros** — trovão, chuva, vento, mar, batida, sino e passos, sintetizados na hora com WebAudio (sem arquivos externos); no MP3 entram como pausa
- **Seu mix** — volumes independentes de vozes, efeitos e música ambiente (gerada por WebAudio), mais velocidade de 0,75× a 2×
- **Um narrador ou elenco** — alterne entre uma voz para tudo ou uma por personagem
- **10 idiomas de vozes** — pt-BR, pt-PT, en-US, en-GB, es-ES, es-MX, fr, de, it e ja (vozes listadas ao vivo pelo edge-tts)
- **Geração em etapas** — progresso visível enquanto o MP3 é produzido
- Destaque do trecho que está sendo lido, revisão linha a linha, MP3 com vozes neurais pt-BR

## Como usar

### Modo 1 — só o navegador (zero instalação)

Abra o `index.html` (ou a versão hospedada no GitHub Pages). Cole o texto, clique em **Identificar quem fala**, revise o elenco e aperte **Ouvir no navegador**. Usa as vozes do seu sistema (Web Speech API).

### Modo 2 — com backend (MP3 com vozes neurais)

```bash
pip install -r requirements.txt   # flask + edge-tts
# ffmpeg também é necessário para juntar os trechos (sudo apt install ffmpeg)
python server.py
```

Abra http://localhost:8000 — além do modo navegador, aparece o botão **Gerar MP3**, que cria o audiolivro completo com vozes neurais de pt-BR (Thalita, Antônio, Francisca…) e o campo para **buscar um link** de fanfic/livro.

## Referência de produto

O voxfic é inspirado (só em UX e estrutura, sem copiar texto, arte, marca ou código) por produtos comerciais de audiolivros com IA. A análise pública que orientou o design está em [docs/audora/](docs/audora/).

## Como funciona

1. **Parser de falas** (`parser.py`, e a mesma lógica em JavaScript no `index.html`): regras de atribuição de fala para PT-BR e EN — aspas, travessão e verbos dicendi ("disse", "perguntou", "gritou"… + nome próprio). O que não é fala vira narração; o que não dá para atribuir fica marcado como `???` para você revisar.
2. **Casting de vozes**: cada personagem recebe uma voz (sugestão automática por nome; você troca no painel de elenco).
3. **Síntese**: no navegador via Web Speech API; no backend via [edge-tts](https://github.com/rany2/edge-tts) (vozes neurais, usado como ferramenta externa de linha de comando) + `ffmpeg` para juntar tudo em um único MP3.

## Estrutura

```
index.html        app web completo (UI + parser JS + leitura no navegador)
server.py         backend opcional (Flask): parse, busca de link e geração de MP3
parser.py         parser de falas em Python (usado pelo backend)
exemplo.txt       capítulo de exemplo original em PT-BR
screenshot.png    captura de tela do app
requirements.txt  dependências do backend
```

## Originalidade e licenças

Todo o código deste repositório é **original**, escrito para este projeto — nenhuma parte foi copiada de outros projetos de audiobook. O edge-tts (GPLv3) é uma dependência externa opcional, invocada como programa separado; o código do voxfic é distribuído sob a **licença MIT** (veja `LICENSE`).

Projeto pessoal e independente, **sem afiliação** com nenhuma empresa ou startup de audiobooks.

## Roadmap

- [ ] Resolução de pronomes na atribuição ("perguntou ela" → personagem)
- [ ] Estrutura de capítulos
- [ ] Suporte a EPUB
- [ ] Direção emocional por fala (sussurrado, furioso…) e novas tomadas
- [ ] Efeitos sonoros entre falas
- [ ] Mini-player persistente enquanto edita
- [ ] Mais idiomas além de PT/EN
