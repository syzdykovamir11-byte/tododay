/* Wheel smoothing (plan 3.1), one ticker with the pS / pC channels (3.2, 1.4),
   scene visibility (3.4), anchors (3.5), --H and the ?debug=1 plate. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const { clamp } = T;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 1024px)');
  const dialogOpen = () => !!document.querySelector('dialog[open]');
  const ease = u => 1 - Math.pow(1 - u, 3);

  let H = innerHeight, W = innerWidth, max = 0;
  const measure = () => { max = Math.max(0, root.scrollHeight - innerHeight); };
  const setH = () => { H = innerHeight; root.style.setProperty('--H', H + 'px'); };
  setH();

  /* ---------- smooth scroll ---------- */
  let anim = null, target = scrollY, last = scrollY;
  function animate(to, dur) {
    anim = { from: scrollY, to, dur, t0: performance.now() };
    last = scrollY;
    root.classList.add('lenis-scrolling');
    wake();
  }
  function stop() {
    anim = null;
    target = scrollY;
    root.classList.remove('lenis-scrolling');
  }
  T.scrollTo = y => {
    measure();
    target = clamp(y, 0, max);
    if (reduced.matches) { anim = null; scrollTo(0, target); return; }
    animate(target, 1000);
  };

  function ownScroller(el, dy) {
    for (; el && el !== document.body && el !== root; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight) continue;
      if (!/auto|scroll/.test(getComputedStyle(el).overflowY)) continue;
      if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
    }
    return false;
  }
  addEventListener('wheel', e => {
    if (root.classList.contains('is-loading')) { e.preventDefault(); return; }
    if (e.ctrlKey || e.defaultPrevented || reduced.matches || dialogOpen()) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1);
    if (ownScroller(e.target, dy)) return;
    e.preventDefault();
    measure();
    target = clamp((anim ? target : scrollY) + dy, 0, max);
    animate(target, 500);
  }, { passive: false });
  /* plan 7.9: the loader also holds touch and keyboard scrolling */
  const scrollKeys = [' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'];
  addEventListener('touchmove', e => {
    if (root.classList.contains('is-loading')) e.preventDefault();
  }, { passive: false });
  addEventListener('keydown', e => {
    if (root.classList.contains('is-loading') && scrollKeys.includes(e.key)
      && !e.target.closest('input, textarea, [contenteditable]')) e.preventDefault();
  });
  addEventListener('scroll', () => {
    if (!anim) target = scrollY;
    else if (Math.abs(scrollY - last) > 2) stop(); // touch, keys, scrollbar or native anchor took over
    wake();
  }, { passive: true });

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const mark = document.getElementById(a.hash.slice(1));
    if (!mark || !mark.classList.contains('story__mark')) return;
    e.preventDefault();
    history.pushState(null, '', a.hash);
    T.scrollTo(mark.getBoundingClientRect().top + scrollY);
  });

  /* ---------- scenes ---------- */
  const scenes = [...document.querySelectorAll('[data-scene]')].map(el => ({
    name: el.dataset.scene, el, range: el.dataset.range.split(',').map(Number), module: null,
  }));
  /* module = { update(state), reset(), reducedMotion(state) }; positions inside it are px at 1440x900 */
  T.scene = (name, module) => {
    const s = scenes.find(s => s.name === name);
    s.module = module;
    if (module.init) module.init(s.el);
    wake();
  };
  T.px = y1440 => y1440 / 900 * H;

  /* ---------- ticker ---------- */
  const debug = /[?&]debug=1\b/.test(location.search);
  let plate = null;
  if (debug) {
    plate = document.createElement('pre');
    plate.setAttribute('aria-hidden', 'true');
    plate.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:400;padding:8px;background:#000;color:#fff;font:12px/1.4 ui-monospace,monospace;pointer-events:none';
    document.body.append(plate);
  }

  let raf = 0, before = 0, pS = scrollY, pC = scrollY, seenY = -1, changed = 0;
  const cost = []; // ms spent in the last 60 frames, ?debug=1 only
  function frame(now) {
    raf = 0;
    const began = plate && performance.now();
    const dt = clamp(now - (before || now), 0, 64);
    before = now;

    if (anim) {
      if (dialogOpen()) stop();
      else {
        const u = clamp((now - anim.t0) / anim.dur);
        scrollTo(0, anim.from + (anim.to - anim.from) * ease(u));
        last = scrollY;
        if (u === 1) stop();
      }
    }
    const y = scrollY;
    pS += (y - pS) * (1 - Math.exp(-dt / 120));
    pC += (y - pC) * (1 - Math.exp(-dt / 360));
    if (Math.abs(y - pS) < .05) pS = y;
    if (Math.abs(y - pC) < .05) pC = y;
    if (y !== seenY || pS !== y || pC !== y) changed = now;
    seenY = y;
    root.classList.toggle('is-landing', y === 0 && !root.classList.contains('is-loading'));

    const state = { y, yS: pS, yC: pC, H, W, dt, now, mobile: small.matches };
    const at = Math.max(0, pS / H * 900); // in 1440x900 px; clamped so rubber-banding keeps the hero
    let busy = !!anim;
    for (const s of scenes) {
      const [a, b] = s.range;
      s.el.classList.toggle('is-on', at >= a && at < b);
      s.el.classList.toggle('is-far', at < a - 900 || at > b + 900);
      if (s.module && at >= a - 900 && at <= b + 900) {
        if (reduced.matches && s.module.reducedMotion) s.module.reducedMotion(state);
        else if (s.module.update(state)) busy = true;
      }
    }
    if (plate) {
      if (cost.push(performance.now() - began) > 60) cost.shift();
      plate.textContent =`scrollY ${Math.round(y)}\nS ${(y / H).toFixed(3)}\nscene ${scenes.filter(s => s.el.classList.contains('is-on')).map(s => s.el.dataset.phase ? `${s.name} phase ${s.el.dataset.phase}` : s.name).join(' + ') || '-'}\npS ${pS.toFixed(1)}\npC ${pC.toFixed(1)}\nframe ${(cost.reduce((a, b) => a + b, 0) / cost.length).toFixed(2)} ms`;
    }
    if (busy || now - changed < 1000) raf = requestAnimationFrame(frame);
    else before = 0;
  }
  function wake() {
    changed = performance.now();
    if (!raf) raf = requestAnimationFrame(frame);
  }
  T.wake = wake;

  addEventListener('resize', () => {
    const sameWidth = innerWidth === W;
    const typing = document.activeElement && document.activeElement.matches('input, textarea');
    W = innerWidth;
    if (!(typing || (sameWidth && Math.abs(innerHeight - H) < 120))) setH();
    measure();
    wake();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { before = 0; wake(); } });
  measure();
  wake();
})();
