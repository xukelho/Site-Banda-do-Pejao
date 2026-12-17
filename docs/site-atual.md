# Site atual da Banda Filarmónica dos Mineiros do Pejão

[Página inicial oficial](https://www.bandadopejao.com/index.html)

## Agenda de 2026

A [agenda oficial](https://www.bandadopejao.com/agenda.html) consultada em 17 de dezembro de 2026 apresenta 19 atuações em 17 dias, entre 25 de abril e 23 de agosto. Os dias 7 de junho e 26 de julho têm duas atuações cada.

Cada [ficha](../calendario/) usa o tipo de atuação e a localidade como título. O campo `Hora` indica o início. A descrição inclui o fim e a outra banda quando a tabela os indica. A agenda não fornece ligações de localização.

A importação é pontual. Para alterar a programação, seguir o [guia de edição da agenda](../README.md#atualizar-a-agenda).

## Correspondência com a mina

| Secção | Objeto 3D | Ficheiros |
| --- | --- | --- |
| Início | Mesa e gasómetro | `src/MineSceneV3.jsx`, `src/TableProps.jsx` |
| Músicos | Quadros na parede direita | `src/musicos/gallery.js`, `src/musicos/PortraitWall.jsx` |

## Quadros individuais

A [pasta de músicos](../musicos/) contém uma subpasta por pessoa. O [guia de edição](../README.md#atualizar-os-músicos) explica como acrescentar, alterar ou retirar uma ficha.

A distribuição respeita os naipes e o campo opcional `Ordem`. Cada vão recebe até quatro colunas e duas filas. As molduras de 36 × 45 cm têm 10 cm de intervalo. A primeira grelha fica à direita da mesa. As posições das escoras vêm de `src/mine/geometry.js`. Quando necessário, a galeria acrescenta vãos de 2,5 m ao fundo da mina.

Clicar num quadro abre a ficha. As setas da ficha percorrem os músicos. Ao fechar, a câmara fica na grelha da última pessoa consultada. Com a ficha fechada, a roda do rato e as setas esquerda e direita percorrem os vãos. A pesquisa aceita nomes e instrumentos com ou sem acentos.

## Leitura e publicação das fichas

Em desenvolvimento, o Vite volta a ler as subpastas a cada pedido de `musicos/lista.json`. No GitHub Pages, o site é estático. O processo de publicação em `main` gera o índice com os dados das fichas e copia as imagens escolhidas. A página pede esse índice a cada carregamento e gera os quadros. O ficheiro de exemplo na raiz fica fora do índice.

- A leitura abrange apenas os ficheiros diretamente dentro de cada subpasta. Nomes de ficheiros e pastas ocultos são ignorados.
- A seleção da apresentação e da fotografia é independente. Com duplicados, tem prioridade o ficheiro mais recente. Em desenvolvimento conta a data de modificação local. No Pages conta a data do último commit que alterou o ficheiro. Em caso de empate, prevalece o primeiro nome por ordem alfabética.
- Uma apresentação inválida gera um aviso no terminal ou no registo do GitHub Actions. A leitura tenta a apresentação seguinte por ordem de prioridade. Sem uma ficha válida, a pasta é ignorada.
- Sem texto de apresentação, a ficha indica o naipe do músico. Sem fotografia utilizável, a ficha e o quadro mantêm as iniciais. Usar uma imagem com o rosto centrado para o recorte.

Executar `node --test` após editar a formação para verificar a distribuição e as colisões com a mina.
