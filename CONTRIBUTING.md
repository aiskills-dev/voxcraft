# Contribuindo com o voxcraft

O voxcraft é um projeto pequeno, mantido por uma pessoa. Ajuda útil: correções, idiomas novos, textos em que o parser erra o falante, relatos de bug.

## Como rodar localmente

```bash
pip install -r server/requirements.txt   # flask, edge-tts, requests
python server/server.py                  # abre em http://localhost:8000
```

Também funciona sem servidor: abra o `index.html` direto no navegador (modo só-navegador, sem geração de MP3).

## Como contribuir

1. Abra uma **issue** descrevendo o bug ou a ideia antes de mudanças grandes.
2. Faça um **fork**, crie uma branch (`minha-mudanca`) e mande um **pull request**.
3. Rode o app e teste seu fluxo antes de enviar. Mudanças no parser (`parser.py`) devem continuar funcionando com o `exemplo.txt`.
4. Escreva em português ou inglês — os dois são bem-vindos.

## Diretrizes

- Código simples, sem dependências pesadas: o projeto roda em qualquer máquina.
- Nada de assets, textos ou marcas de terceiros: arte e código sempre originais.
- Comentários e revisões educados. Não há código de conduta formal.

## Estrutura

- `index.html` — todo o front-end (landing + app)
- `parser.py` — detecção de quem fala (narrador/personagem) em PT-BR e EN
- `server.py` — API Flask: geração de MP3 com edge-tts, lista de vozes por idioma
- `docs/audora/` — estudo público de UX que inspirou o projeto
