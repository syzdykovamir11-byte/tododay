/* Card system (plan 2.2, 9e): 37 DOM cards, poses of phases 0 and 6.
   shortcut: stage 2a holds poses between phases, 2b adds the kinematics */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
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

  let theta = 0, sized = '', drawn = '', W = 0, H = 0, cardW = 0, cardH = 0;

  /* one string shape for every pose, so 2b can interpolate components */
  function place(card, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, o = 1 }) {
    card.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateX(${rx}deg) rotateY(${ry.toFixed(3)}deg) rotateZ(${rz}deg) scale(${s})`;
    card.style.opacity = o;
  }

  function ring(k) {
    if (k >= 26) return { o: 0 };
    const R = (small.matches ? .55 : .3) * W, tilt = 12 * Math.PI / 180;
    const deg = theta + k * 360 / 26, a = deg * Math.PI / 180;
    return { x: R * Math.sin(a), y: -R * Math.cos(a) * Math.sin(tilt), z: R * Math.cos(a) * Math.cos(tilt) - 1.2 * R, ry: deg };
  }

  function wall() {
    const mobile = small.matches, g = .0139 * W;
    const m = new DOMMatrix()
      .translate(mobile ? 0 : (-.22 - .0229) * W, mobile ? -.22 * H : 0, (mobile ? -.3 : -.25) * W)
      .rotateAxisAngle(1, 0, 0, 18).rotateAxisAngle(0, 1, 0, 24).rotateAxisAngle(0, 0, 1, -12);
    return k => {
      if (k === 36) return { o: 0 };
      const p = m.transformPoint({ x: (k % 6 - 2.5) * (cardW + g), y: (Math.floor(k / 6) - 2.5) * (cardH + g), z: 0 });
      return { x: p.x, y: p.y, z: p.z, rx: 18, ry: 24, rz: -12 };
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
  }

  function draw(phase) {
    const key = `${phase} ${phase ? '' : theta} ${sized}`;
    if (key === drawn) return;
    drawn = key;
    const pose = phase ? wall() : ring;
    cards.forEach((card, k) => place(card, pose(k)));
    layer.dataset.phase = phase;
  }

  let shown = null, fading = 0;
  T.scene('cards', {
    update(state) {
      measure(state);
      const y = state.yS / state.H * 900; // px at 1440x900
      if (y < 600) theta = (theta + 360 * state.dt / 40000) % 360;
      shown = y < 2900 ? 0 : 6;
      layer.style.visibility = layer.style.opacity = '';
      draw(shown);
      return y < 600;
    },
    reducedMotion(state) {
      measure(state);
      const y = state.y / state.H * 900;
      const next = y < 1700 ? 0 : 6;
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
})();
