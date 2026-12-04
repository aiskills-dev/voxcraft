# Páginas públicas da Audora

Estrutura de navegação: site de marketing em `audora.art` e aplicativo em `app.audora.art` (biblioteca, player completo, planos).

## Navegação global (site)

Topo: logo, links Listen / For authors / Studio / Community, seletor de idioma, "Sign in", e botão de destaque "Convert your book". Rodapé: logo, chamada para converter, convite do Discord, e links de Privacidade, Termos e Contato (e-mail).

## `/` — Landing

Seções observadas, em ordem:

1. Demonstração de livro aberto: capa e informações de um lado, texto do outro, com a palavra destacada enquanto toca. Filtros da demo: gênero, tamanho, tipo de performance (elenco completo). Passe o mouse para ouvir; clique começa do capítulo 1. Chamada: primeiros 30 minutos grátis, sem conta.
2. Formatos de entrada aceitos: Wattpad, Royal Road, Substack, Google Docs, EPUB, PDF, "a maioria dos sites de histórias", além de arquivo ou texto colado.
3. Proposta para autores e leitores + participação do autor (70%/90%), com comparativo de taxas ACX em barras.
4. Comunidade no Discord (contador de leitores).
5. Demonstração interativa de elenco: uma página de um livro clássico em que cada personagem fala com a própria voz, com lista de efeitos sonoros que "caem" na linha certa; alternância entre um narrador e elenco completo; efeitos ligados/desligados; amostra curta de áudio.
6. Vozes impossíveis: exemplos de personagens não humanos (robô, dragão) e de idiomas (mesma voz em vários idiomas); seletor de idiomas para ouvir.
7. Pronúncia perfeita: exemplos de nomes difíceis com grafia fonética e IPA.
8. Labs: quadrinhos, visual novels e anime (acesso antecipado).
9. Seção para autores com comparativo de participação.

## `/listen` — Catálogo

- Busca por título, autor ou tag, com contador de livros no placeholder.
- Ordenação: Popular / Mais novos / A–Z.
- Filtros: tags (chips), licença (dropdown), idioma.
- "Spotlight da semana": livro em destaque com capa, autor, chips (idioma, licença, completo).
- Lista "Ouça amostras": cartões com capa, título, autor, duração da amostra, sinopse curta, licença e link para o texto original, botão de play na amostra.
- Seções por categoria (ex.: Ficção) e rodapé de chamada para autores.
- Estatística: dezenas de milhares de livros em licenças abertas.

## `/listen/<livro>` — Página do livro

- Capa, título, autor, migalha de pão (Listen / categoria / livro).
- Lista de fatos: elenco completo, efeitos sonoros, idioma, "elenco desenhado".
- Sinopse curta; botão para tocar a amostra; botão para ouvir o livro inteiro (leva ao app).
- Crédito da fonte do texto (ex.: domínio público, Project Gutenberg) com link para o original.
- Compartilhar; denunciar (mailto).
- Elenco: lista de personagens; clicar toca a partir da primeira fala daquele personagem.
- Bloco da amostra com duração; "Mais como este" com outros livros; chamada para autores.

## Player completo (app.audora.art)

- Ao abrir um livro: tela de progresso da produção com etapas (adquirido, lido, elenco, trilha, performado, liberado) e percentual.
- Leitor em 3 colunas:
  - Esquerda: sumário com capítulos; capítulos bloqueados marcados com cadeado.
  - Centro: "Now performing", título, capítulo; cada linha é clicável (toca dali); nome do personagem em maiúsculas sobre as falas; narração em itálico; palavras destacadas em sincronia com o áudio.
  - Direita: mapa de progresso ("rota até aqui"), cartão do personagem que está falando, oferta para comprar o livro, e "Seu mix" com controles de Vozes / Efeitos / Música de fundo.
- Barra de player persistente embaixo: play/pause, tempo decorrido/total, barra de progresso, velocidade (1× etc.).
- Topo: seletor de capítulo; selo de "amostra grátis" com tempo restante.
- Biblioteca: prateleira salva no navegador (sem conta), "continuar ouvindo", abas Todos/Seus/Presentes/Amostras, ordenação; convite para entrar e sincronizar.
- Entrada apenas com Google.

## `/authors` — Para autores

- Proposta: converter de graça e ganhar; passo a passo (enviar manuscrito em EPUB/PDF/DOCX; a plataforma desenha as vozes e performa; publicar e ganhar).
- Tabela de participação com comparativo ACX e simulador de ganhos (valores ilustrativos).
- Modalidades padrão (70%, publica onde quiser) e exclusiva (90%, só na plataforma, saída com 14 dias de aviso).
- O que o autor controla: um narrador ou elenco completo, efeitos ligados/desligados, pronúncias, 135 idiomas.
- Direitos ficam com o autor; FAQ; Studio para parceiros.

## `/authors/convert` — Conversão

- Formulário único com três entradas: arquivo (EPUB/PDF/DOCX), link ou texto colado.
- Seção "Publishing" marcada como em breve: capa, título e autor, narrador ou elenco, idioma, visibilidade, exclusividade.
- Barra lateral de resumo ao vivo: o que você mantém (70%/90%), custo zero, estado do envio.
- Resultado hoje: uma prévia ouvível do livro.

## `/studio` e `/studio/editor` — Studio

- Página de marketing do Studio: descrever a voz em palavras e ajustar idade, aspereza e ritmo; direção linha a linha (emoção, sotaque, pronúncia) com nova tomada; publicar e sindicar (em breve).
- Editor demo aberto (sem salvar), em 3 colunas:
  - Esquerda: capítulos com estado de renderização (pronto, renderizando, não renderizado).
  - Centro: linhas do capítulo; falas com chip do personagem; botões de tomada de emoção (ex.: sussurrado, furioso, desabando, rindo); adicionar efeito sonoro por linha; efeitos aparecem como cartões entre as linhas.
  - Direita: painel de voz do personagem selecionado: descrição em texto livre, controles de idade, aspereza e ritmo, sotaque (lista), dicionário de pronúncias (adicionar palavra, forma falada sílaba a sílaba), botão "ouvir esta voz".
- Barra inferior: amostra do capítulo com progresso e tempo; aviso de que nada é salvo no demo.

## `/community` — Comunidade

- Proposta: leitores escolhem o que será produzido, via Discord.
- Números: leitores no Discord, downloads acumulados.
- "Como um livro é produzido" em 4 passos (ler/baixar, votar, os mais votados primeiro, uma cópia para todos).
- Pedidos e rankings semanais marcados como em breve.
- O que acontece no Discord: recomendações, pedidos com votos, espiadas nos Labs.

## Planos (app.audora.art/billing)

- Avulso US$ 7,99 (um livro, para sempre); semanal US$ 5,99 (1 livro/sem); mensal US$ 19,99 (3 livros/mês, marcado como recomendado); anual US$ 209,99 (3 livros/mês, 12% mais barato). Todos para uso pessoal; assinaturas perdem acesso ao cancelar; livros longos contam como mais de um.
- Uso comercial (autores): sob consulta, por tamanho do texto.

## Legais e conta

- `/privacy` e `/terms`: páginas legais padrão; contato por e-mail.
- Login: apenas "Sign in with Google" no app.
