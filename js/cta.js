/* Calls to action: a light that follows the pointer and a small pull towards it.
   Pointer only (mouse or pen); touch gets the press state from css/page.css.
   Off under reduced motion. Nothing here follows the scroll position. */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const PULL = 0.18, MAX = 8;
  document.querySelectorAll('.cta').forEach(el => {
    let raf = 0;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const dx = Math.max(-MAX, Math.min(MAX, (x - r.width / 2) * PULL));
        const dy = Math.max(-MAX, Math.min(MAX, (y - r.height / 2) * PULL));
        el.style.setProperty('--mx', x + 'px');
        el.style.setProperty('--my', y + 'px');
        el.style.setProperty('--tx', dx.toFixed(1) + 'px');
        el.style.setProperty('--ty', dy.toFixed(1) + 'px');
      });
    });
    el.addEventListener('pointerleave', () => {
      cancelAnimationFrame(raf);
      el.style.setProperty('--tx', '0px');
      el.style.setProperty('--ty', '0px');
    });
  });
})();
