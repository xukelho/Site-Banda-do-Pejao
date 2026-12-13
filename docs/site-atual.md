# Site atual da Banda Filarmónica dos Mineiros do Pejão

[Página inicial oficial](https://www.bandadopejao.com/index.html)

O endereço é a referência para a migração de conteúdos. O acesso ao domínio foi bloqueado no ambiente de desenvolvimento (HTTP 403). Falta confirmar o mapa de secções e recolher os retratos. Este documento guarda a ligação, sem cópia das páginas.

## Correspondência com a mina

| Secção | Objeto 3D | Ficheiros |
| --- | --- | --- |
| Início | Mesa e gasómetro | `src/MineSceneV3.jsx`, `src/TableProps.jsx` |
| Músicos | Quadros na parede direita | `musicos/src/gallery.js`, `musicos/src/PortraitWall.jsx` |

## Quadros individuais

Cada um dos 76 músicos tem um quadro. A distribuição segue a ordem dos 14 instrumentos e dos nomes em `musicos/src/roster.js`. Cada vão recebe até quatro colunas e duas filas. As molduras de 36 × 45 cm têm 10 cm de intervalo. A primeira grelha fica à direita da mesa. As posições das escoras vêm de `src/mine/geometry.js`.

Clicar num quadro abre a ficha. As setas da ficha percorrem os músicos. Ao fechar, a câmara fica na grelha da última pessoa consultada. Com a ficha fechada, a roda do rato e as setas esquerda e direita percorrem os vãos. A pesquisa aceita nomes e instrumentos com ou sem acentos.

## Fotografias e apresentações

O quadro mostra as iniciais até existir uma fotografia. A ficha mostra o nome completo, o instrumento e uma apresentação breve baseada no naipe. Para personalizar uma ficha, colocar a fotografia em `musicos/src/assets/`, importá-la no início de `musicos/src/roster.js` e substituir apenas o nome correspondente por um objeto. Exemplo de formato para uma fotografia futura

```js
import retrato from "./assets/retrato.webp";

// Na lista do instrumento, em vez da entrada de texto simples
{ name: "Nome completo", photo: retrato, bio: "Texto de apresentação aprovado pelo músico." },
```

Os campos `photo` e `bio` são independentes e opcionais. Usar uma imagem com o rosto centrado para o recorte no quadro e na ficha. O Vite gere o caminho do ficheiro no GitHub Pages.

Executar `node --test` após editar a formação para verificar a distribuição e as colisões com a mina.
