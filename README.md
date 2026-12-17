# Banda Filarmónica dos Mineiros do Pejão

Experiência one page em React, Vite e React Three Fiber. A cena inicial é construída com geometria procedural: galeria mineira, carris, mesa de madeira e gasómetro.

## Atualizar os músicos

A pasta [`musicos/`](musicos/) contém uma subpasta por pessoa. O nome da pasta serve para encontrar a ficha. A página lê o nome e o instrumento do ficheiro JSON.

1. Criar uma pasta, por exemplo `musicos/Alfredo/`.
2. Copiar [`apresentacao exemplo.json`](musicos/apresentacao%20exemplo.json) para essa pasta e editar os dados. Pode chamar-se `apresentacao.json`.
3. Colocar uma fotografia na mesma pasta. São aceites JPG, JPEG, PNG, WebP, AVIF e GIF. Sem fotografia, o quadro mostra as iniciais.
4. Guardar as alterações. Em desenvolvimento, recarregar a página. No GitHub, enviar a alteração para `main` e aguardar pela publicação automática do Pages.

```json
{
  "Nome": "Alfredo",
  "Instrumento": "Saxofone",
  "Apresentacao": "Olá, sou o Alfredo."
}
```

`Nome` e `Instrumento` são obrigatórios. A apresentação é opcional. O campo numérico `Ordem` nas fichas existentes preserva a sequência da banda. Sem esse campo, os novos músicos aparecem por ordem alfabética no fim do respetivo naipe. Um instrumento novo cria um novo naipe.

Para retirar um músico, apagar a respetiva subpasta. Para mudar o instrumento ou a apresentação, basta editar a ficha. Não é preciso alterar código ou atualizar uma lista à mão.

O site é público. Incluir apenas textos e fotografias autorizados para publicação.

## Atualizar a agenda

Selecionar **Agenda** no menu ou abrir [o calendário](https://xukelho.github.io/Site-Banda-do-Pejao/calendario/). O calendário abre no mês atual em Portugal continental.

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

Para vários eventos no mesmo dia, criar pastas com sufixos diferentes. Ao selecionar o dia assinalado, aparecem todos por ordem de hora. Para retirar um evento, apagar a respetiva pasta.

Recarregar a página em desenvolvimento. No GitHub Pages, a publicação automática em `main` atualiza a agenda. As pastas inválidas geram um aviso no terminal ou no registo do GitHub Actions e ficam de fora. O exemplo na raiz nunca aparece no calendário.

## Desenvolvimento local

```sh
npm install
npm run dev
```

Criar uma versão para publicação:

```sh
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

A [página inicial](https://xukelho.github.io/Site-Banda-do-Pejao/) abre a mina com a barra de navegação. Selecionar **Músicos** ou abrir [a galeria diretamente](https://xukelho.github.io/Site-Banda-do-Pejao/musicos/). As duas entradas partilham a mesma aplicação. Cada músico tem um quadro com as iniciais ou a fotografia e uma ficha individual.

[Site atual da banda e distribuição dos quadros](docs/site-atual.md)
