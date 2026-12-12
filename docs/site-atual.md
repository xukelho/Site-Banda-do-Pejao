# Site atual da Banda Filarmónica dos Mineiros do Pejão

[Página inicial oficial](https://www.bandadopejao.com/index.html)

O endereço é a referência para a migração de conteúdos. O acesso ao domínio foi bloqueado no ambiente de desenvolvimento (HTTP 403). Falta confirmar o mapa de secções e recolher a lista de músicos, a ordem dos instrumentos e os retratos. Este documento guarda a ligação, sem cópia das páginas.

## Correspondência com a mina

| Secção | Objeto 3D | Ficheiros |
| --- | --- | --- |
| Início | Mesa e gasómetro | `musicos/src/MineSceneV3.jsx`, `musicos/src/TableProps.jsx` |
| Músicos | Quadros na parede direita | `musicos/src/gallery.js`, `musicos/src/PortraitWall.jsx` |

A galeria inicial apresenta 12 ilustrações geradas por instrumento. As figuras são fictícias. A lista de instrumentos e a ordem são provisórias.

A grelha começa no vão à direita da mesa, entre a quinta e a sexta escora. Cada vão tem 1,80 m entre eixos. Duas molduras de 68 × 86 cm deixam 10 cm entre si e 10 cm até à face de cada escora. A cena e a grelha usam a mesma função `supportZ`. Executar `node --test` para verificar as folgas após alterações.

Na pré-visualização, a barra superior permite regressar à mesa ou visitar os músicos. Na galeria, clicar num quadro visível ou escolher o instrumento pelo nome. A roda do rato e as setas esquerda e direita percorrem a parede. Escape volta ao início.
