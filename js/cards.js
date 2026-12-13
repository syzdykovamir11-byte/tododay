/* Card system (plan 2.2, 9e): 37 DOM cards, phases 0-8 driven by pS in px at 1440x900. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const { clamp, lerp, r, bezier } = T;
  const layer = document.querySelector('.cards');
  const screens = document.querySelectorAll('template.card-screen');
  const small = matchMedia('(max-width: 1024px)');

  const div = cls => { const el = document.createElement('div'); el.className = cls; return el; };
  const cards = Array.from({ length: 37 }, (_, k) => {
    const card = div('card'), face = div('card__face');
    face.append(screens[k % 6].content.cloneNode(true));
    face.firstElementChild.classList.add('card__screen--v' + Math.floor(k / 6) % 3);
    card.append(face, div('card__back'));
    card.setAttribute('aria-hidden', 'true');
    card.inert = true;
    return card;
  });
  layer.append(...cards);

  const phase1 = bezier(.55, .085, .68, .53), phase2 = bezier(.455, .03, .515, .955);
  const phase4 = bezier(.37, 0, .63, 1), out = bezier(.25, .46, .45, .94);
  const STARTS = [600, 1000, 1450, 2400, 2900, 3300, 5800, 7300];
  const phaseOf = y => STARTS.filter(s => y >= s).length;
  const span = (y, start, length) => clamp((y - start) / length);

  let theta = 0, sized = '', drawn = '', W = 0, H = 0, cardW = 0, cardH = 0;

  function place(card, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, o = 1 }) {
    card.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${s})`;
    card.style.opacity = o;
  }

  /* component lerp between two poses; angles take the shortest way */
  const REST = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1 };
  function mix(from, to, u) {
    const a = { ...REST, ...from }, b = { ...REST, ...to }, p = {};
    for (const key in REST) {
      let d = b[key] - a[key];
      if (key[0] === 'r') d = (d % 360 + 540) % 360 - 180;
      p[key] = a[key] + d * u;
    }
    return p;
  }

  function circle(deg, R, tilt) {
    const a = deg * Math.PI / 180, t = tilt * Math.PI / 180;
    return { x: R * Math.sin(a), y: -R * Math.cos(a) * Math.sin(t), z: R * Math.cos(a) * Math.cos(t) - 1.2 * R, ry: deg };
  }
  const ring = k => {
    const R = (small.matches ? .55 : .3) * W;
    return k < 26 ? circle(theta + k * 360 / 26, R, 12) : { ...circle(theta + k * 360 / 37, R, 12), o: 0 };
  };
  const burst = k => circle(theta + k * 360 / 37, 1.9 * W, 0);

  /* card 36 waits here, unseen, from the drum to its fly-by */
  const PARKED = { z: 200, o: 0 };
  function drum(k, u) {
    if (k === 36) return PARKED;
    const row = Math.floor(k / 12), deg = theta + k % 12 * 30 + row * 15 + 180 * u;
    const R = (small.matches ? lerp(.29, .48, u) : lerp(.16, .26, u)) * W, a = deg * Math.PI / 180;
    return { x: R * Math.sin(a), y: (row - 1) * (cardH + 24), z: R * Math.cos(a) - R, ry: deg };
  }

  /* TR:70 overshoot of the wall to the left, 9e */
  function shift(y) {
    if (small.matches || y <= 2850) return 0;
    if (y < 3115) return -.0694 * W * out(span(y, 2850, 265));
    return lerp(-.0694, -.0229, phase2(span(y, 3115, 185))) * W;
  }
  function wallMatrix(y) {
    const mobile = small.matches;
    return new DOMMatrix()
      .translate(mobile ? 0 : -.22 * W + shift(y), mobile ? -.22 * H : 0, (mobile ? -.3 : -.25) * W)
      .rotateAxisAngle(1, 0, 0, 18).rotateAxisAngle(0, 1, 0, 24).rotateAxisAngle(0, 0, 1, -12);
  }
  function wall(y) {
    const g = .0139 * W, m = wallMatrix(y);
    return k => {
      if (k === 36) return PARKED;
      const p = m.transformPoint({ x: (k % 6 - 2.5) * (cardW + g), y: (Math.floor(k / 6) - 2.5) * (cardH + g), z: 0 });
      return { x: p.x, y: p.y, z: p.z, rx: 18, ry: 24, rz: -12 };
    };
  }
  function flyBy(y) {
    if (y < 3140 || y >= 3270) return PARKED;
    return mix({ x: .15 * W, y: -.2 * H, z: 300, rz: -8 }, { x: .6 * W, y: .7 * H, z: 400, rz: 6 }, span(y, 3140, 130));
  }

  /* returns k => pose at scroll position y */
  function poses(y, phase) {
    if (phase === 0) return ring;
    if (phase === 1) {
      const u = phase1(span(y, 600, 400));
      return k => ({ ...mix(ring(k), burst(k), u), o: k < 26 ? 1 : span(y, 600 + 20 * (k - 26), 20) });
    }
    if (phase === 2) { const u = phase2(span(y, 1000, 450)); return k => mix(burst(k), drum(k, 0), u); }
    if (phase === 3) { const u = span(y, 1450, 950); return k => drum(k, u); }
    if (phase === 4) {
      const u = phase4(span(y, 2400, 500)), to = wall(y);
      return k => mix(drum(k, 1), to(k), u);
    }
    const at = wall(y);
    if (phase < 7) return k => k === 36 ? flyBy(y) : at(k);
    const u = phase1(span(y, 5800, 1500)), o = 1 - span(y, 6900, 400);
    return k => {
      if (k === 36) return PARKED;
      const from = at(k);
      const to = { x: (.75 + .2 * r(k, 1)) * W, y: (-.9 - .3 * r(k, 2)) * H, z: -200, rx: 18, ry: from.ry + 40, rz: from.rz + 20 };
      return { ...mix(from, to, u), o };
    };
  }

  /* layout is read only when the viewport changes (plan 5.5) */
  function measure(state) {
    const size = state.W + 'x' + state.H;
    if (size === sized) return;
    sized = size;
    W = layer.clientWidth;
    H = layer.clientHeight;
    const style = getComputedStyle(cards[0]);
    cardW = parseFloat(style.width);
    cardH = parseFloat(style.height);
    layer.style.setProperty('--card-scale', cardW / 300);
    fit();
  }

  /* plan 10e: on <= 1024 the wall is fitted above the library title */
  const frame = document.querySelector('.library__frame'), title = document.querySelector('.library__title');
  let fitS = 1, fitA = 0;
  function fit() {
    fitS = 1;
    fitA = 0;
    if (!W || !small.matches) return;
    const limit = frame.offsetTop + title.offsetTop - 32;
    const g = .0139 * W, lx = 2.5 * (cardW + g) + cardW / 2, ly = 2.5 * (cardH + g) + cardH / 2;
    const m = wallMatrix(0);
    const ys = [[-lx, -ly], [lx, -ly], [-lx, ly], [lx, ly]].map(([x, y]) => {
      const p = m.transformPoint({ x, y, z: 0 });
      return H / 2 + p.y * 1000 / (1000 - p.z); // 1000 = .cards perspective on <= 1024
    });
    const top = Math.min(...ys);
    fitS = Math.min(1, limit / (Math.max(...ys) - top));
    fitA = -top * fitS;
  }
  /* line wrapping moves the title */
  const refit = () => { fit(); if (T.wake) T.wake(); };
  document.addEventListener('tododay:split', refit);
  T.splitReady.then(refit); // the first split may fire before this script has run

  function draw(y) {
    const phase = phaseOf(y);
    const still = phase === 0 || phase === 6 || phase === 8; // nothing there depends on y
    const key = `${phase} ${still ? '' : y} ${theta} ${sized} ${fitS} ${fitA}`;
    if (key === drawn) return;
    drawn = key;
    const k = y < 2400 ? 0 : phase4(span(y, 2400, 500));
    layer.style.transform = k ? `translateY(${(fitA * k).toFixed(2)}px) scale(${(1 + (fitS - 1) * k).toFixed(4)})` : '';
    const pose = poses(y, phase);
    cards.forEach((card, k) => place(card, pose(k)));
    layer.dataset.phase = phase;
  }

  let shown = null, fading = 0;
  T.scene('cards', {
    update(state) {
      measure(state);
      const y = state.yS / state.H * 900; // px at 1440x900
      if (y < 600) theta = (theta + 360 * state.dt / 40000) % 360;
      shown = null;
      layer.style.visibility = layer.style.opacity = '';
      draw(y);
      return y < 600;
    },
    reducedMotion(state) {
      measure(state);
      const y = state.y / state.H * 900;
      const next = y < 1700 ? 0 : 3300; // phase 0 or phase 6 pose
      theta = 0;
      layer.style.visibility = y >= 5800 ? 'hidden' : '';
      if (shown === null || next === shown) {
        shown = next;
        if (!fading) draw(shown);
        return;
      }
      shown = next;
      layer.style.opacity = '0';
      clearTimeout(fading);
      fading = setTimeout(() => { fading = 0; draw(shown); layer.style.opacity = ''; }, 100);
    },
  });

  if (/[?&]debug=1\b/.test(location.search)) {
    console.assert(phaseOf(590) === 0 && phaseOf(600) === 1 && phaseOf(5810) === 7 && phaseOf(7310) === 8, 'card phases');
    console.assert(mix({ ry: 350 }, { ry: 10 }, .5).ry === 360, 'shortest angle');
  }
})();
