# Audora × voxcraft: o que já temos e o que falta

Comparação funcional. O voxcraft é open source e gratuito; tudo é implementado com código próprio e peças livres (Edge TTS como CLI externo, vozes do navegador, WebAudio). Não copiamos texto, arte, marca nem código.

## Já temos (v3)

- Entrada por texto colado, arquivo (.txt/.md) ou link.
- Identificação automática de narrador e personagens (parser próprio PT-BR/EN).
- Revisão do elenco com cores e iniciais; escolha de voz por personagem; "ouvir voz".
- Controles de ritmo e tom por personagem.
- Amostra de 30 segundos; play linha a linha; resumo com chips (trechos, personagens, duração estimada).
- Livro aberto com karaokê palavra a palavra (capa gerada, título editável, navegação de páginas).
- Geração de MP3 com vozes neurais (Edge TTS); download.
- Temas escuro e papel.

## O que a Audora tem e o voxcraft ainda não

| Funcionalidade | Plano para o voxcraft |
| --- | --- |
| Capítulos com sumário lateral | Detectar capítulos no texto e navegar pelo livro |
| Estante/biblioteca | Salvar livros gerados no navegador (localStorage/IndexedDB), com "continuar ouvindo" |
| Efeitos sonoros por linha | Marcar linhas de efeito e tocar efeitos sintetizados via WebAudio (sem assets externos) |
| Mix (vozes/efeitos/música) | Três volumes independentes no player |
| Música de fundo | Camada ambiente gerada por WebAudio |
| Tomadas de emoção por linha | Predefinições de emoção que ajustam ritmo/tom da linha e regravam |
| Dicionário de pronúncia | Mapa palavra → pronúncia por livro, aplicado antes da síntese |
| Um narrador ou elenco | Alternância que remapeia todas as falas |
| Velocidade de reprodução | Controle 0,75×–2× no player |
| Progresso da geração | Etapas visíveis enquanto o MP3 é produzido |
| Idiomas | Seletor de idioma listando vozes Edge disponíveis |
| Landing com demo | Hero no topo com o livro aberto tocando a amostra |

## Fora de escopo de propósito

- Pagamentos, planos, participação de autores, conta com Google: a Audora é um negócio; o voxcraft é ferramenta open source. A estante local cobre a continuidade sem conta.
- Catálogo com milhares de livros e comunidade com votação: depende de backend e licenciamento; fora do MVP.
- Labs (quadrinhos, visual novel, anime): fora do escopo de áudio.
- Publicação/sindicação: o voxcraft entrega o arquivo MP3, que o autor publica onde quiser.
