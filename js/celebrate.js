/* Reward moment: palette confetti on one canvas, plus a short toast.
   Ported from the v10 burst; colours limited to moss, sage, olive, forest and ivory.
   Under reduced motion only the toast appears. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PALETTE = [['#5F7A52', 28], ['#9CB08C', 20], ['#C9D3BC', 16], ['#1F2B1D', 14], ['#6A6840', 12], ['#FBFBF8', 10]];
  const pick = () => { let r = Math.random() * 100; for (const [c, w] of PALETTE) { if ((r -= w) < 0) return c; } return PALETTE[0][0]; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  let parts = [], cv = null, cx = null, running = false, last = 0, dpr = 1;

  function size() { dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }
  function host() { return document.querySelector('dialog[open]') || document.body; }

  function celebrate(origin, { count } = {}) {
    if (reduced.matches || !origin) return;
    const h = host();
    if (!cv || cv.parentNode !== h) {
      if (cv) cv.remove();
      cv = document.createElement('canvas'); cv.className = 'burst'; cv.setAttribute('aria-hidden', 'true');
      h.append(cv); cx = cv.getContext('2d'); size();
    }
    const r = origin.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const small = innerWidth <= 640;
    const n = Math.min(count || (small ? 40 : 60), 90 - parts.length);
    for (let i = 0; i < n; i++) {
      const a = (-90 + rnd(-40, 40)) * Math.PI / 180, v = rnd(560, 1000), k = Math.random();
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: pick(), shape: k < .45 ? 0 : k < .8 ? 1 : 2,
        rot: rnd(0, 6.28), vr: rnd(-6, 6), tilt: rnd(0, 6.28), vt: rnd(8, 15), wob: rnd(0, 6.28), vw: rnd(5, 7), life: rnd(1.3, 1.8), age: 0 });
    }
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
  }

  function draw(p) {
    const t = p.age / p.life, o = t < .55 ? 1 : Math.max(0, 1 - (t - .55) / .45);
    cx.globalAlpha = o; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.scale(Math.cos(p.tilt), 1); cx.fillStyle = p.c;
    if (p.shape === 0) cx.fillRect(-3.5, -5.5, 7, 11);
    else if (p.shape === 1) { cx.beginPath(); cx.roundRect ? cx.roundRect(-1.5, -7, 3, 14, 1.5) : cx.rect(-1.5, -7, 3, 14); cx.fill(); }
    else { cx.beginPath(); cx.arc(0, 0, 3, 0, 6.283); cx.fill(); }
    if (p.c === '#FBFBF8') { cx.lineWidth = 1; cx.strokeStyle = 'rgba(26,32,22,.18)'; if (p.shape === 0) cx.strokeRect(-3.5, -5.5, 7, 11); else cx.stroke(); }
    cx.restore();
  }

  function loop(now) {
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    if (cv.width !== Math.round(innerWidth * dpr)) size();
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
    const drag = Math.pow(.9, dt * 60);
    parts = parts.filter(p => (p.age += dt) < p.life);
    for (const p of parts) {
      p.vy += 1500 * dt; p.vx *= drag; p.vy *= drag; p.wob += p.vw * dt;
      p.x += p.vx * dt + Math.cos(p.wob) * .9; p.y += p.vy * dt; p.tilt += p.vt * dt; p.rot += p.vr * dt; draw(p);
    }
    cx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(loop); else { running = false; cv.remove(); cv = null; }
  }

  /* Toast: one at a time, pauses while hovered, Escape-free (it is a status, not a dialog). */
  const toast = document.querySelector('.toast');
  let tid = 0;
  function say(text, ms = 3200) {
    if (!toast) return;
    toast.querySelector('.toast-text').textContent = text;
    const h = host(); if (toast.parentNode !== h) h.append(toast);
    toast.hidden = false;
    toast.classList.remove('is-out', 'is-in'); void toast.offsetWidth; toast.classList.add('is-in');
    clearTimeout(tid); tid = setTimeout(hide, ms);
  }
  function hide() {
    if (toast.hidden) return;
    if (reduced.matches || !document.documentElement.classList.contains('motion')) { toast.hidden = true; return; }
    toast.classList.remove('is-in'); toast.classList.add('is-out');
  }
  function finishHide() {
    if (!toast.classList.contains('is-out')) return;
    toast.hidden = true;
    toast.classList.remove('is-out');
  }
  if (toast) {
    toast.addEventListener('animationend', finishHide);
    reduced.addEventListener('change', () => { if (reduced.matches) finishHide(); });
    toast.addEventListener('pointerenter', () => clearTimeout(tid));
    toast.addEventListener('pointerleave', () => { tid = setTimeout(hide, 1600); });
  }

  T.celebrate = celebrate;
  T.toast = say;
})();
