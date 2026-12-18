# Publicar el sitio

El sitio se publica gratis en GitHub Pages. El repositorio debe ser público.

## La primera vez

1. En el repositorio, entra a **Settings → Pages**.
2. En **Source**, elige **GitHub Actions**.
3. Crea el archivo `.github/workflows/publicar.yml` con el contenido de abajo.
4. Haz commit y push a `main`.
5. En la pestaña **Actions**, espera a que "Probar y publicar" termine en verde.
6. Abre `https://karlabedregal.github.io/Mollendo365/` en otro celular.

Después, cada push a `main` prueba el proyecto y lo vuelve a publicar.

## Archivo `publicar.yml`

```yaml
name: Probar y publicar

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  probar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        if: github.event_name != 'pull_request'
        with:
          path: dist

  publicar:
    if: github.event_name != 'pull_request'
    needs: probar
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.sitio.outputs.page_url }}
    steps:
      - id: sitio
        uses: actions/deploy-pages@v4
```

## Si algo falla

| Mensaje | Causa probable |
|---|---|
| Falla `deploy-pages` | Falta elegir GitHub Actions en Settings → Pages |
| Falla `npm ci` | `package.json` y `package-lock.json` no coinciden: ejecuta `npm install` y sube ambos |
| Falla `npm test` | Un cambio rompió una regla: ejecuta `npm test` en tu computadora |
| Página 404 | La publicación no terminó o la dirección está mal escrita |

## Plan de respaldo para el pitch

Sin internet, el prototipo funciona en la laptop con `npm run dev`. Solo falta el fondo del mapa.
