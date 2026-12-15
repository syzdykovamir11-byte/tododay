/* Liquid glass, the same as on ranari (js/main.js, setupLiquidGlass), made to serve many elements.
   Each .glass element gets its own SVG filter: a displacement map drawn on a canvas
   (a rounded-rect distance field; the edge band bends the backdrop outwards), split into
   R, G and B with slightly different strengths for the coloured rim, then blurred.
   Only Chromium applies an SVG filter as a backdrop-filter; elsewhere .glass keeps
   the blur + saturate fallback from css/glass.css. */
(() => {
  'use strict';
  const chromium = !!(navigator.userAgentData && navigator.userAgentData.brands &&
    navigator.userAgentData.brands.some(brand => /Chromium|Google Chrome|Microsoft Edge|Opera/.test(brand.brand)));
  if (!chromium || matchMedia('(prefers-reduced-transparency: reduce)').matches) return;

  const NS = 'http://www.w3.org/2000/svg';
  const host = document.createElementNS(NS, 'svg');
  host.setAttribute('class', 'glass-filter');
  host.setAttribute('aria-hidden', 'true');
  host.setAttribute('focusable', 'false');
  const defs = document.createElementNS(NS, 'defs');
  host.append(defs);
  document.body.append(host);

  /* the filter chain from ranari, unchanged */
  const CHAIN = `
    <feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" href=""/>
    <feDisplacementMap in="SourceGraphic" in2="map" result="dispRed" scale="-20" xChannelSelector="R" yChannelSelector="G"/>
    <feColorMatrix in="dispRed" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="red"/>
    <feDisplacementMap in="SourceGraphic" in2="map" result="dispGreen" scale="-24" xChannelSelector="R" yChannelSelector="G"/>
    <feColorMatrix in="dispGreen" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="green"/>
    <feDisplacementMap in="SourceGraphic" in2="map" result="dispBlue" scale="-28" xChannelSelector="R" yChannelSelector="G"/>
    <feColorMatrix in="dispBlue" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="blue"/>
    <feBlend in="red" in2="green" mode="screen" result="rg"/>
    <feBlend in="rg" in2="blue" mode="screen" result="output"/>
    <feGaussianBlur in="output" stdDeviation="3"/>`;

  let count = 0;
  function liquid(glass) {
    const id = 'glass-filter-' + (++count);
    const filter = document.createElementNS(NS, 'filter');
    filter.id = id;
    filter.setAttribute('color-interpolation-filters', 'sRGB');
    ['x', 'y'].forEach(a => filter.setAttribute(a, '0%'));
    ['width', 'height'].forEach(a => filter.setAttribute(a, '100%'));
    filter.innerHTML = CHAIN;
    defs.append(filter);
    const image = filter.querySelector('feImage');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    let lastKey = '';

    function draw() {
      // Layout size, not the transformed box, so an opening animation does not distort the map.
      const w = Math.max(2, Math.round(glass.offsetWidth / 2));
      const h = Math.max(2, Math.round(glass.offsetHeight / 2));
      const radius = parseFloat(getComputedStyle(glass).borderTopLeftRadius) || 0;
      const key = `${w}x${h}x${radius}`;
      if (key === lastKey || glass.offsetWidth === 0) return;
      lastKey = key;
      canvas.width = w;
      canvas.height = h;
      const data = context.createImageData(w, h);
      const r = Math.min(h / 2, w / 2, radius / 2);
      const band = Math.min(h * 0.42, 14);
      const cx = w / 2;
      const cy = h / 2;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const px = x + 0.5 - cx;
          const py = y + 0.5 - cy;
          const qx = Math.abs(px) - (w / 2 - r);
          const qy = Math.abs(py) - (h / 2 - r);
          const ox = Math.max(qx, 0);
          const oy = Math.max(qy, 0);
          const outside = Math.hypot(ox, oy);
          const sdf = outside + Math.min(Math.max(qx, qy), 0) - r;
          const depth = -sdf;
          let dx = 0;
          let dy = 0;
          if (depth > 0 && depth < band) {
            let nx;
            let ny;
            if (qx > 0 && qy > 0) { nx = ox / (outside || 1); ny = oy / (outside || 1); }
            else if (qx > qy) { nx = 1; ny = 0; }
            else { nx = 0; ny = 1; }
            nx *= Math.sign(px) || 1;
            ny *= Math.sign(py) || 1;
            const t = 1 - depth / band;
            const strength = t * t;
            dx = nx * strength;
            dy = ny * strength;
          }
          const i = (y * w + x) * 4;
          data.data[i] = Math.round(128 + dx * 127);
          data.data[i + 1] = Math.round(128 + dy * 127);
          data.data[i + 2] = 128;
          data.data[i + 3] = 255;
        }
      }
      context.putImageData(data, 0, 0);
      image.setAttribute('href', canvas.toDataURL());
      glass.style.setProperty('--glass-url', `url(#${id})`);
      glass.classList.add('is-liquid');
    }

    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(glass);
    else addEventListener('resize', draw);
  }

  document.querySelectorAll('.glass:not(.glass--icon)').forEach(liquid);
  document.documentElement.classList.add('liquid');
})();
