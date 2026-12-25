# Banda Filarmónica dos Mineiros do Pejão

Experiência one page em React, Vite e React Three Fiber. A cena inicial é construída com geometria procedural: galeria mineira, carris, mesa de madeira e gasómetro.

O brasão da navegação e do ecrã de carregamento é o [original do site da banda](https://www.bandadopejao.com/images/Logo%20ACCMP.png).

## Onde editar os conteúdos

| Secção | Pasta | Uma subpasta por |
| --- | --- | --- |
| [Músicos](#atualizar-os-músicos) | [`musicos/`](musicos/) | Músico |
| [Agenda](#atualizar-a-agenda) | [`calendario/`](calendario/) | Evento |
| [História](#atualizar-a-história) | [`historia/`](historia/) | Ano |
| [Multimédia](#atualizar-a-multimédia) | [`multimedia/fotografias/`](multimedia/fotografias/), [`cartazes/`](multimedia/cartazes/) e [`videos/`](multimedia/videos/) | Álbum, cartaz ou vídeo |
| [Documentos](#atualizar-os-documentos) | [`documentos/`](documentos/) | Publicação ou comunicado |

Para alterar uma entrada, editar o JSON na respetiva subpasta. Para criar uma entrada, copiar o exemplo indicado na secção e juntar os ficheiros necessários. Conservar as aspas duplas e as vírgulas entre campos. As listas são geradas automaticamente durante a publicação.

No GitHub, guardar as alterações em `main` e acompanhar **Actions → Deploy site to GitHub Pages**. Quando terminar, abrir a secção publicada e confirmar a entrada. Se faltar algum conteúdo, consultar os avisos do passo `npm run build` e verificar o nome da pasta e os campos obrigatórios.

## Atualizar os músicos

A pasta [`musicos/`](musicos/) contém uma subpasta por pessoa. O nome da pasta serve para encontrar a ficha. A página lê o nome e o instrumento do ficheiro JSON.

1. Criar uma pasta, por exemplo `musicos/Alfredo/`.
2. Copiar [`apresentacao exemplo.json`](musicos/apresentacao%20exemplo.json) para essa pasta e editar os dados. Pode chamar-se `apresentacao.json`.
3. Colocar uma fotografia na mesma pasta. São aceites JPG, JPEG, PNG, WebP, AVIF e GIF. Sem fotografia, o quadro e a ficha apresentam o mesmo retrato ilustrativo.
4. Guardar as alterações. Em desenvolvimento, recarregar a página. No GitHub, enviar a alteração para `main` e aguardar pela publicação automática do Pages.

```json
{
  "Nome": "Alfredo",
  "Instrumento": "Saxofone",
  "Apresentacao": "Olá, sou o Alfredo."
}
```

`Nome` e `Instrumento` são obrigatórios. A apresentação é opcional. O campo numérico `Ordem` nas fichas existentes preserva a sequência da banda. Sem esse campo, os novos músicos aparecem por ordem alfabética no fim do respetivo naipe. Um instrumento novo cria um novo naipe.

Usar de preferência uma única ficha e uma única fotografia por pessoa. Se houver várias, o site escolhe a ficha válida mais recente e a fotografia mais recente. Sem `Apresentacao`, aparece o texto de demonstração.

Para retirar um músico, apagar a respetiva subpasta. Para mudar o instrumento ou a apresentação, basta editar a ficha. Não é preciso alterar código ou atualizar uma lista à mão.

O site é público. Incluir apenas textos e fotografias autorizados para publicação.

## Atualizar a agenda

Selecionar **Agenda** no menu ou abrir [o calendário](https://xukelho.github.io/Site-Banda-do-Pejao/calendario/). A câmara aproxima-se do calendário na parede à esquerda da mesa, antes dos quadros da História. O calendário abre no mês atual com o dia de hoje assinalado, segundo a hora de Portugal continental. Nos meses sem eventos, um atalho permite consultar o próximo mês com atuações ou o último mês do arquivo. O mês escolhido mantém-se ao mudar de secção. Recarregar a página volta a mostrar o mês atual.

1. Criar uma subpasta em [`calendario/`](calendario/) com o formato `aaaa-mm-dd-nome-do-evento`, por exemplo `calendario/2027-04-25-concerto-de-primavera/`.
2. Copiar [`evento exemplo.json`](calendario/evento%20exemplo.json) para essa pasta e editar a cópia. A pasta deve conter apenas um ficheiro JSON. O nome do ficheiro é livre.
3. Preencher `Titulo`, `Data` (igual à data da pasta) e `Hora` (formato de 24 horas). Os campos `GoogleMaps` (ligação HTTPS do Google Maps) e `Descricao` são opcionais.

```json
{
  "Titulo": "Concerto de primavera",
  "Data": "2027-04-25",
  "Hora": "16:30"
}
```

Para reagendar um evento para outro dia, alterar **a data da pasta e o campo `Data`** na mesma alteração. Se as datas forem diferentes, o evento fica de fora da agenda.

Para vários eventos no mesmo dia, criar pastas com sufixos diferentes. Ao selecionar o dia assinalado, aparecem todos por ordem de hora. Para retirar um evento, apagar a respetiva pasta.

Recarregar a página em desenvolvimento. No GitHub Pages, a publicação automática em `main` atualiza a agenda. As pastas inválidas geram um aviso no terminal ou no registo do GitHub Actions e ficam de fora. O exemplo na raiz nunca aparece no calendário.

## Atualizar a história

**História** (`/historia/carris/`) percorre os quadros à esquerda da mina. Os músicos estão à direita. O menu muda de secção na mesma página, mantendo a cena 3D, o grupo de músicos e o mês da agenda. A entrada História do menu leva a câmara até ao primeiro quadro, de 1933. Os botões de recuar e avançar do navegador recuperam o capítulo visitado.

Para partilhar um capítulo, copiar o endereço completo, por exemplo `/historia/carris/#1962-o-pejao`. A versão anterior do álbum continua acessível em `/historia/album/` e usa os mesmos capítulos.

1. Em [`historia/`](historia/), criar uma pasta por ano com o formato `aaaa-nome-do-capitulo`. Usar apenas letras minúsculas sem acentos, algarismos e hífenes no nome. A sequência segue a ordem dos anos. Se o ano já existir, atualizar o capítulo correspondente.
2. Copiar [`capitulo.json`](historia/1962-o-pejao/capitulo.json) para a nova pasta, mantendo o nome `capitulo.json`. Preencher `titulo`, `local` e `texto`. Escrever cada parágrafo como um elemento da lista `texto`, por exemplo `["Primeiro parágrafo.", "Segundo parágrafo."]`.
3. Na mesma pasta, colocar uma única imagem com o nome `imagem.jpg`, `imagem.png` ou `imagem.webp`. Preencher `legenda`, `credito` e `fonte` (endereço da página de referência). Identificar sempre as recriações.
4. Correr `node --test` antes de publicar. Para retirar um capítulo, remover a respetiva pasta. **Preservar `historia/1962-o-pejao/imagem.jpg` e o capítulo desse ano**. A secção *O Pejão* usa diretamente esse ficheiro e o álbum usa o identificador da pasta.

Os textos foram adaptados da [história da banda](https://www.bandadopejao.com/historia.html) e das páginas indicadas nos capítulos. As ilustrações de 1933, 1947, 1949 e 1995 foram geradas com IA para esta experiência. A capa de *O Pejão*, as capas do disco e do DVD, o cartaz e a fotografia de grupo vêm do site oficial da banda. A letra manuscrita usa Caveat ([licença OFL](public/Caveat-OFL.txt)).

## Explorar a mina

**Explorar** reúne nove secções. Em ecrãs pequenos, abrir o botão de três linhas. As secções têm endereços próprios e partilham a mesma câmara.

| Objeto | Endereços |
| --- | --- |
| Armário | `/associacao/`, `/documentos/` |
| Estante de partituras | `/escola/`, `/banda-juvenil/`, `/coro/` |
| Vagão | `/minas/` |
| Jornal | `/o-pejao/` |
| Projetor | `/multimedia/` |
| Telefone | `/contactos/` |

Os textos adaptam as páginas da [associação](https://www.bandadopejao.com/associacao.html), [minas](https://www.bandadopejao.com/minas.html), [jornal](https://www.bandadopejao.com/pejao.html), [história](https://www.bandadopejao.com/historia.html) e [página inicial](https://www.bandadopejao.com/index.html) do site oficial. A composição dos órgãos sociais é um registo de **2019/2020**. Ao atualizá-la, rever os nomes e o mandato em conjunto. Os pedidos de atuação e de informações sobre inscrições abrem o programa de email do visitante.

- [sections.js](src/arquivo/sections.js) define os endereços, as entradas de menu e as posições na mina.
- [collection.js](src/arquivo/collection.js) contém os fundadores, os órgãos sociais e as leituras sobre as minas e o jornal. [Exhibit.jsx](src/arquivo/Exhibit.jsx) reúne os painéis, os contactos e os textos sobre a associação e a formação.

## Atualizar a Multimédia

Para acrescentar **fotografias a um álbum existente**, colocar os ficheiros na respetiva subpasta em [multimedia/fotografias/](multimedia/fotografias/). A galeria descobre as imagens e atualiza o contador automaticamente. A ordem é a dos nomes dos ficheiros, com `foto2.jpg` antes de `foto10.jpg`. São aceites JPG, JPEG, PNG, WebP, AVIF e GIF.

Para publicar um **novo álbum**, criar uma subpasta por evento, por exemplo `multimedia/fotografias/2027-04-25-concerto/`. Colocar pelo menos uma imagem diretamente na pasta do álbum e juntar uma cópia de [album exemplo.json](multimedia/fotografias/album%20exemplo.json) nessa pasta. Só o título é obrigatório.

```json
{
  "Titulo": "Concerto de primavera",
  "Descricao": "Concerto de primavera em Pedorido",
  "Legendas": {
    "foto2.jpg": "A Banda Juvenil no palco"
  }
}
```

Em `Legendas`, usar o nome exato da fotografia, incluindo a extensão e as maiúsculas. A legenda específica de cada imagem é opcional. Se não existir, aparece a descrição do álbum ou, na sua ausência, o título. A partir do terceiro álbum, o separador **Fotografias** passa a ter um seletor de álbuns. O site carrega apenas a imagem escolhida.

- **Cartaz** — criar uma subpasta em [multimedia/cartazes/](multimedia/cartazes/) com uma imagem e uma cópia de [cartaz exemplo.json](multimedia/cartazes/cartaz%20exemplo.json). Preencher `Titulo`.
- **Vídeo** — criar uma subpasta em [multimedia/videos/](multimedia/videos/) com uma cópia de [video exemplo.json](multimedia/videos/video%20exemplo.json). Preencher `Titulo` com o nome do vídeo. Em `YouTube`, substituir o valor de exemplo pela ligação HTTPS do vídeo no YouTube ou pelo identificador de 11 caracteres. O leitor só abre quando o visitante pede a reprodução.

## Atualizar os Documentos

Criar uma subpasta em [documentos/](documentos/), por exemplo `documentos/2027-03-15-convocatoria/`. Copiar o [exemplo](documentos/documento%20exemplo.json) para essa pasta e preencher `Titulo`. Juntar um único PDF, escrever o campo `Texto` ou incluir ambos.

```json
{
  "Titulo": "Convocatória de março",
  "Seccao": "Assembleia Geral",
  "Texto": "Texto da convocatória.",
  "Detalhe": "1 página"
}
```

O campo opcional `Seccao` agrupa os documentos sob um subtítulo. Sem ele, o documento aparece no início da lista. O campo opcional `Detalhe` acompanha a ligação ao PDF. Para publicar apenas um PDF, retirar o texto de exemplo e deixar no JSON apenas o campo `Titulo`.

### Regras comuns à Multimédia e aos Documentos

- Usar exatamente um JSON por subpasta. O nome do ficheiro é livre. Os exemplos fora das subpastas ficam de fora da publicação.
- Recomenda-se o formato `aaaa-mm-dd-nome` para ordenar as pastas da mais recente para a mais antiga. Para escolher uma sequência, usar o campo numérico opcional `Ordem`. Os números menores vêm primeiro e o valor por omissão é 0.
- Retirar a pasta para remover uma entrada. Publicar apenas imagens e documentos autorizados.
- Em desenvolvimento, recarregar a página. O site gera as listas automaticamente durante a publicação no GitHub Pages. Uma pasta inválida fica de fora e gera um aviso com o caminho no terminal ou no registo do GitHub Actions. Para validar localmente, executar `node --test` e `npm run build`.

## Desenvolvimento local

```sh
npm install
npm run dev
```

Executar os testes e verificar a versão para publicação

```sh
node --test
npm run build
npm run preview
```

O workflow em `.github/workflows/deploy.yml` constrói e publica a pasta `dist` no GitHub Pages sempre que há alterações em `main`. Nas definições do repositório, selecionar **Settings → Pages → Build and deployment → GitHub Actions**.

O Vite usa o caminho base `/Site-Banda-do-Pejao/` no GitHub Actions. Em desenvolvimento local usa `/`.

## Galeria da mina

Abrir `/?mina` no servidor local ou acrescentar `?mina` ao endereço publicado para inspecionar a galeria sem a mesa e a apresentação. Os quatro botões repõem o enquadramento escolhido. Arrastar para rodar a câmara e usar a roda do rato para avançar ou recuar.

A abertura e o modo de inspeção partilham a geometria e a iluminação de `src/mine/`. As texturas locais de carvão, madeira e cascalho foram geradas para o projeto. Os mapas de normais derivam do contraste das texturas. A galeria é uma interpretação artística, sem levantamento histórico ou topográfico.

## Pré-visualização dos objetos

Acrescentar `?modelos` ao endereço local para inspecionar cada um dos sete modelos ou o conjunto com luz de estúdio. Arrastar para rodar e usar a roda do rato ou o gesto de pinça para ajustar a distância. Selecionar de novo o modelo para repor a câmara.

Os modelos de `src/objects/` são os mesmos usados na abertura. A composição em `TableProps.jsx` mantém a escala relativa. A partitura é ilustrativa, com título e notas criados para a cena. O carvão e a madeira usam os mapas da galeria. A textura de metal foi gerada para o projeto.

## Músicos

A [página inicial](https://xukelho.github.io/Site-Banda-do-Pejao/) abre a mina com a barra de navegação. Selecionar **Músicos** ou abrir [a galeria diretamente](https://xukelho.github.io/Site-Banda-do-Pejao/musicos/). As duas entradas partilham a mesma aplicação. Cada músico tem um quadro e uma ficha individual.

Para testar a leitura de descrições longas, as fichas sem apresentação mostram cinco parágrafos de Lorem ipsum. O texto e os nove retratos ilustrativos gerados com IA estão em [`src/musicos/placeholders.js`](src/musicos/placeholders.js) e [`src/musicos/retratos/`](src/musicos/retratos/). Uma fotografia ou apresentação na pasta do músico substitui o respetivo exemplo.

[Site atual da banda e distribuição dos quadros](docs/site-atual.md)
