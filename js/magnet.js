/* «Открыть демо»: the button reaches for the pointer on a spring and flows back with a soft overshoot.
   It stretches a little along its own motion, the arrow travels further than the button, and
   --mx/--my carry the pointer for the light inside it. Mouse or pen only; off under reduced motion.
   Uses the translate and scale properties, so the buttons' own hover and press transforms still apply. */
(() => {
  'use strict';
  const els = [...document.querySelectorAll('[data-magnet]')];
  if (!els.length) return;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const RANGE = 80;            // px around the button where the pull begins
  const PULL = .34;            // share of the pointer's offset from the centre
  const MAX_X = 14, MAX_Y = 10; // px: the hero keeps 12–28 px between this button and the next link
  const K = 260, C = 18;       // spring: stiffness and damping, ζ ≈ .56
  const ARROW = .5;            // the arrow's extra travel, as a share of the button's
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const items = els.map(el => ({ el, arrow: el.querySelector('svg'), x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }));
  let on = false, px = -1e5, py = -1e5, moved = false, raf = 0, last = 0;

  /* where each button wants to be for the current pointer */
  function aim() {
    for (const it of items) {
      const r = it.el.getBoundingClientRect();
      if (!r.width || it.el.disabled) { it.tx = it.ty = 0; continue; }
      const left = r.left - it.x, top = r.top - it.y;           // the button's resting box
      const cx = left + r.width / 2, cy = top + r.height / 2;
      const dx = Math.max(left - px, 0, px - (left + r.width));
      const dy = Math.max(top - py, 0, py - (top + r.height));
      const d = Math.hypot(dx, dy);
      const f = d >= RANGE ? 0 : 1 - (d / RANGE) ** 2;            // full inside, easing out to the edge of the range
      it.tx = clamp((px - cx) * PULL, -MAX_X, MAX_X) * f;
      it.ty = clamp((py - cy) * PULL, -MAX_Y, MAX_Y) * f;
      it.el.style.setProperty('--mx', `${(px - r.left).toFixed(1)}px`);
      it.el.style.setProperty('--my', `${(py - r.top).toFixed(1)}px`);
    }
  }

  function paint(it) {
    const sx = 1 + Math.min(.1, Math.abs(it.vx) * .00035) - Math.min(.05, Math.abs(it.vy) * .00018);
    const sy = 1 + Math.min(.1, Math.abs(it.vy) * .00035) - Math.min(.05, Math.abs(it.vx) * .00018);
    it.el.style.translate = `${it.x.toFixed(2)}px ${it.y.toFixed(2)}px`;
    it.el.style.scale = `${sx.toFixed(4)} ${sy.toFixed(4)}`;
    if (it.arrow) it.arrow.style.translate = `${(it.x * ARROW).toFixed(2)}px ${(it.y * ARROW).toFixed(2)}px`;
  }

  function step(t) {
    raf = 0;
    const dt = last ? Math.min(1 / 30, (t - last) / 1000) : 1 / 60;
    last = t;
    if (moved) { aim(); moved = false; }
    let busy = false;
    for (const it of items) {
      it.vx += (K * (it.tx - it.x) - C * it.vx) * dt; it.x += it.vx * dt;
      it.vy += (K * (it.ty - it.y) - C * it.vy) * dt; it.y += it.vy * dt;
      if (Math.abs(it.tx - it.x) < .03 && Math.abs(it.ty - it.y) < .03 && Math.abs(it.vx) < .5 && Math.abs(it.vy) < .5) {
        it.x = it.tx; it.y = it.ty; it.vx = it.vy = 0;
      } else busy = true;
      paint(it);
    }
    if (busy || moved) raf = requestAnimationFrame(step); else last = 0;
  }
  const kick = () => { if (on && !raf) raf = requestAnimationFrame(step); };

  const onMove = e => { px = e.clientX; py = e.clientY; moved = true; kick(); };
  const onAway = e => { if (!e.relatedTarget) { px = py = -1e5; moved = true; kick(); } };
  const onScroll = () => { moved = true; kick(); };

  function set() {
    const want = fine.matches && !reduced.matches;
    if (want === on) return;
    on = want;
    if (on) {
      addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerout', onAway);
      addEventListener('scroll', onScroll, { passive: true });
    } else {
      removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onAway);
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf); raf = 0; last = 0;
      for (const it of items) {
        Object.assign(it, { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 });
        it.el.style.translate = it.el.style.scale = '';
        if (it.arrow) it.arrow.style.translate = '';
      }
    }
  }
  fine.addEventListener('change', set);
  reduced.addEventListener('change', set);
  set();
})();
