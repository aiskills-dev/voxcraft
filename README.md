# voxcraft

Motor e leitor neural multi-voz com IA para roteiros, diálogos e audiolivros — parte do laboratório [**CraftLab AI**](https://github.com/craftlab-ai). Separa narrador e personagens automaticamente, permite revisar quem fala cada linha e sintetiza o áudio com uma voz neural diferente por personagem.

![tela do voxcraft](screenshot.png)

Site: https://craftlab-ai.github.io/voxcraft/ · Guia para agentes: [`SKILL.md`](SKILL.md)

## Para que serve

Eu queria ouvir fanfics e rascunhos meus com mais de uma voz, sem pagar assinatura e sem instalar um programa de linha de comando. O que existe hoje no repositório:

- Roda no navegador. Abrir o `index.html` já basta para ouvir com as vozes do sistema.
- Aceita texto colado, arquivo `.txt`/`.md` ou link de capítulo (o link precisa do servidor local).
- Tela para corrigir o falante de cada linha antes de gerar o áudio.
- Parser feito para português: travessão, aspas e "disse ela". Também lê inglês.

## O que ele faz

- Divide por capítulos ("Capítulo 1", "Chapter 2") e mostra o texto em página dupla, com a palavra falada marcada.
- Dá uma voz a cada personagem, com ritmo e tom ajustáveis, e uma voz de narrador.
- Emoção por trecho (neutra, alegre, triste, furiosa, sussurrada, tensa). Ela muda ritmo e tom, nada além disso.
- Dicionário de pronúncia: palavra e como ela soa, valendo no navegador e no MP3.
- Efeitos sonoros simples (trovão, chuva, vento, mar, batida, sino, passos), sintetizados no navegador. No MP3 viram pausa.
- Mix de vozes, efeitos e música ambiente, e velocidade de 0,75x a 2x.
- Estante local: os livros ficam guardados no navegador, sem conta.
- Vozes em 10 idiomas listadas pelo edge-tts (pt-BR, pt-PT, en-US, en-GB, es-ES, es-MX, fr, de, it, ja).
- MP3 completo com vozes neurais, gerado pelo servidor local.

## Comparação

| | voxcraft | Plataformas comerciais de audiolivro com IA | TTS simples (uma voz) |
|---|---|---|---|
| Preço | Grátis | Assinatura ou pagamento por capítulo | Grátis ou barato |
| Código aberto | Sim (MIT) | Não | Varia |
| Uma voz por personagem | Sim, com revisão do elenco | Sim | Não |
| Onde o texto vai | Modo navegador: fica na máquina. MP3 neural: passa pelo serviço de voz da Microsoft (edge-tts) | Servidor da empresa | Varia |
| Palavra marcada na página | Sim | Raro | Não |
| Catálogo pronto | Não, você gera os seus | Sim | Não |
| Clonagem de voz, produção de estúdio | Não | Sim | Não |

Se você quer um catálogo pronto com produção de estúdio, uma plataforma comercial serve melhor. O voxcraft serve para quem tem o próprio texto e quer ouvi-lo. A tela de várias vozes e a estante foram pensadas olhando produtos assim, só na ideia de uso. Código, texto e arte aqui são próprios e não há vínculo com nenhuma empresa. A análise está em [docs/audora/](docs/audora/).

## Palavras-chave

Gerador de audiolivros de código aberto (open-source audiobook generator), com várias vozes (multi-voice text-to-speech, TTS), pensado para fanfics e textos longos. Usa edge-tts, roda no navegador ou com Python e Flask, e funciona em português do Brasil, inglês, espanhol e outros idiomas.

## Como usar

### Modo 1 — só o navegador (zero instalação)

Abra o `index.html` (ou a versão hospedada no GitHub Pages). Cole o texto, clique em **Separar as falas**, revise o elenco e aperte **Ouvir no navegador**. Usa as vozes do seu sistema (Web Speech API).

### Modo 2 — com backend (MP3 com vozes neurais)

```bash
pip install -r server/requirements.txt   # flask + edge-tts
# ffmpeg também é necessário para juntar os trechos (sudo apt install ffmpeg)
python server/server.py
```

Abra http://localhost:8000. Além do modo navegador, aparecem o botão **Gerar MP3** (vozes neurais de pt-BR como Thalita, Antônio e Francisca) e o campo para buscar um link.

## Como funciona

1. **Parser de falas** (`server/parser.py`, e a mesma lógica em JavaScript no `index.html`): regras de atribuição de fala para PT-BR e EN — aspas, travessão e verbos dicendi ("disse", "perguntou", "gritou"… + nome próprio). O que não é fala vira narração; o que não dá para atribuir fica marcado como `???` para você revisar.
2. **Casting de vozes**: cada personagem recebe uma voz (sugestão automática por nome; você troca no painel de elenco).
3. **Síntese**: no navegador via Web Speech API; no backend via [edge-tts](https://github.com/rany2/edge-tts) (vozes neurais, usado como ferramenta externa de linha de comando) + `ffmpeg` para juntar tudo em um único MP3.

## Estrutura

```
index.html        app web completo (UI + parser JS + leitura no navegador)
server/server.py         backend opcional (Flask): parse, busca de link e geração de MP3
server/parser.py  parser de falas em Python (usado pelo backend)
exemplo.txt       capítulo de exemplo original em PT-BR
screenshot.png    captura de tela do app
server/requirements.txt  dependências do backend
```

## Originalidade e licenças

Todo o código deste repositório é original, escrito para o projeto. O edge-tts (GPLv3) é uma dependência externa opcional, invocada como programa separado; o código do voxcraft é distribuído sob a **licença MIT** (veja `LICENSE`).

Projeto pessoal, sem afiliação com empresa alguma. Fontes: Newsreader e IBM Plex Mono, licença OFL, na pasta `fonts/`.

## Roadmap

- [ ] Resolução de pronomes na atribuição ("perguntou ela" → personagem)
- [ ] Suporte a EPUB
- [ ] Mini-player persistente enquanto edita
- [ ] Vozes offline com modelos abertos
