# Contribuindo com o voxcraft

Obrigado por querer contribuir! O voxcraft é um projeto pequeno e amigável — toda ajuda é bem-vinda: correções, novas vozes, idiomas, ideias de UX, relatórios de bug.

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
- Seja gentil nos comentários e revisões. Sem código de conduta formal, mas vale o bom senso.

## Estrutura

- `index.html` — todo o front-end (landing + app)
- `parser.py` — detecção de quem fala (narrador/personagem) em PT-BR e EN
- `server.py` — API Flask: geração de MP3 com edge-tts, lista de vozes por idioma
- `docs/audora/` — estudo público de UX que inspirou o projeto
