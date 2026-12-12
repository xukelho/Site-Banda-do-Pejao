# Banda Filarmónica dos Mineiros do Pejão

Experiência one page em React, Vite e React Three Fiber. A cena inicial é construída com geometria procedural: galeria mineira, carris, mesa de madeira e gasómetro.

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
