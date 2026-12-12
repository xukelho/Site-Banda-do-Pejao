# Site atual da Banda Filarmónica dos Mineiros do Pejão

[Página inicial oficial](https://www.bandadopejao.com/index.html)

O endereço é a referência para a migração de conteúdos. O acesso ao domínio foi bloqueado no ambiente de desenvolvimento (HTTP 403). Falta confirmar o mapa de secções e recolher os retratos. Este documento guarda a ligação, sem cópia das páginas.

## Correspondência com a mina

| Secção | Objeto 3D | Ficheiros |
| --- | --- | --- |
| Início | Mesa e gasómetro | `src/MineSceneV3.jsx`, `src/TableProps.jsx` |
| Músicos | Quadros na parede direita | `musicos/src/gallery.js`, `musicos/src/PortraitWall.jsx` |

A formação fornecida inclui 76 músicos em 14 grupos. Os nomes estão em `musicos/src/roster.js`, pela ordem recebida dentro de cada grupo. Os três saxofones estão juntos no percurso. Cada quadro mostra a contagem do grupo. As gravuras são ilustrativas e os instrumentos da mesma família podem partilhar a mesma imagem.

Para alterar os nomes, editar a lista do instrumento. Para acrescentar um grupo, incluir também a respetiva ilustração em `musicos/src/gallery.js` e verificar o espaço entre as escoras.

A grelha começa no vão à direita da mesa, entre a quinta e a sexta escora. A cena e a grelha partilham as posições das escoras em `src/mine/geometry.js`. Cada par de molduras de 68 × 86 cm fica centrado no respetivo vão, com 18 cm entre molduras. Executar `node --test` para verificar as folgas após alterações.

Na pré-visualização, a barra superior permite regressar à mesa ou visitar os músicos. Na galeria, clicar num quadro visível ou escolher o instrumento pelo nome. A pesquisa abrange toda a banda e aceita nomes sem acentos. Selecionar um resultado abre o quadro e destaca o nome. As setas esquerda e direita ou a roda do rato sobre a mina percorrem a parede. Escape volta ao início.
