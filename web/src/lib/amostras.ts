export interface Amostra { id: string; titulo: string; tag: string; meta: string; fonte?: string; texto?: string }
export const AMOSTRAS: Amostra[] = [
  {id: "amostra-farol", titulo: "O Farol da Ilha", tag: "mistério", fonte: "exemplo.txt",
   meta: "2 capítulos · elenco completo"},
  {id: "amostra-carta", titulo: "A Última Carta", tag: "romance", meta: "cena curta",
   texto: `Elisa dobrou a carta pela terceira vez e guardou no bolso do casaco.

— Você vai mesmo embora amanhã? — perguntou Tomé, sem levantar os olhos do café.

— Vou — disse ela. — Mas não é disso que a carta trata.

Ele então olhou. O barulho da chuva enchia a cozinha pequena.

— Então me diz o que ela diz — pediu ele.

— Lê quando o trem sair — respondeu Elisa. — Promete?`},
  {id: "amostra-jardim", titulo: "O Jardim de Vidro", tag: "fantasia", meta: "cena curta",
   texto: `No centro do jardim, as flores de vidro tilintavam com o vento, e cada nota guardava uma voz.

— Não toque nas azuis — avisou o guardião, um menino de olhos prateados.

— Por quê? — perguntou Aila, a mão já no ar.

— Porque elas repetem o que você mais teme ouvir.

Aila retirou a mão devagar. Ao longe, uma flor azul cantou baixinho, com a voz da própria Aila.`},
];
