# Tododay next: hero prototype

First screen of the new direction: dark page, four day gradients (Туман, Абрикос, Мох, Сумерки), a Three.js aluminium phone lit by a moving sun.

- Open `next/index.html` directly or serve the repo root: `python3 -m http.server 8765`, then http://127.0.0.1:8765/next/
- Compare the accent: add `?accent=coral` to the URL.
- `src/hero.js` is the source; `hero.js` is the bundle (Three.js 0.170 inside, no network requests). Rebuild:
  `npx esbuild next/src/hero.js --bundle --minify --format=iife --target=es2020 --outfile=next/hero.js` (needs `three@0.170.0` installed).

Gradient values: Moss and Dusk are taken from the reference images; Fog and Apricot are proposals.
