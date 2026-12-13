/* Scene 5: categories (CA:38-72, plan scene 5, 10f, 10g). Entrance and exit are scrub on pS;
   the active row switches on a threshold and then moves on CSS transitions. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const { clamp, lerp, bezier } = T;
  const small = matchMedia('(max-width: 1024px)');

  const scene = document.querySelector('.categories');
  const $ = s => scene.querySelector(s), $$ = s => [...scene.querySelectorAll(s)];
  const body = $('.categories__body'), rows = $('.categories__rows');
  const arrow = $('.categories__arrow'), glyph = arrow.firstElementChild;
  const items = $$('.categories__item').map(el => ({
    el, button: el.querySelector('button'), line: el.querySelector('.reveal-line'),
    letters: [...el.querySelectorAll('.categories__letter')],
  }));
  const still = $('.categories__still'), panels = $$('.categories__preview');
  const canvas = $('.categories__ruler canvas'), ctx = canvas.getContext('2d');

  const enter = bezier(.25, 1, .5, 1), leave = bezier(.5, 0, .75, 0);
  const span = (y, start, length) => clamp((y - start) / length);
  const threshold = k => 7964 + k * 1322.83; // plan 1.7
  function pick(y, from) {
    let a = from;
    while (a < 5 && y >= threshold(a + 1)) a++;
    while (a > 0 && y < threshold(a) - 115) a--; // hysteresis, CA:63
    return a;
  }

  const setInert = (el, off) => { if (el.inert !== off) el.inert = off; };

  let active = 0, applied = -1, sized = '', step = 0, shift = 0, w = 0, h = 0, drawn = '';

  /* letter timing, CA:65-66 and plan 10g */
  const letterMove = u => `transform ${380 + 85 * u}ms ${u < .5 ? 'cubic-bezier(.4,0,.2,1)' : 'cubic-bezier(.25,.1,.25,1)'} ${63 * u}ms`;
  const COLORS = ['#1D1D1F', '#3A3A3D', '#48484B', '#555558', '#616165', '#6E6E73']; // plan 1.9

  function apply(instant) {
    if (instant) {
      scene.classList.add('is-instant');
      requestAnimationFrame(() => scene.classList.remove('is-instant'));
    }
    arrow.style.transform = `translateY(${active * step}px)`;
    rows.style.transform = small.matches ? `translateY(${-active * step}px)` : '';
    items.forEach(({ el, button, letters }, i) => {
      const on = i === active;
      el.style.color = COLORS[Math.abs(i - active)];
      letters.forEach((letter, j) => {
        const f = j / (letters.length - 1);
        letter.style.transition = letterMove(on ? 1 - f : f);
        letter.style.transform = `translateX(${on ? shift : 0}px)`;
      });
      if (on) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    panels.forEach((panel, i) => {
      const on = i === active;
      if (on) panel.classList.remove('is-up');
      else if (!panel.inert && !instant) panel.classList.add('is-up'); // the leaving one goes up
      panel.inert = !on;
      if (on) panel.removeAttribute('aria-hidden');
      else panel.setAttribute('aria-hidden', 'true');
    });
    applied = active;
  }
  /* once gone, a panel returns below, unseen, so it enters from +24px next time */
  still.addEventListener('transitionend', e => { if (e.target.inert) e.target.classList.remove('is-up'); });

  /* layout is read only when the viewport or fonts change (plan 5.5) */
  function sync(state, y) {
    active = pick(y, active);
    const size = state.W + 'x' + state.H;
    if (size !== sized) {
      sized = size;
      step = items[1].el.offsetTop - items[0].el.offsetTop;
      shift = arrow.offsetWidth;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * devicePixelRatio);
      canvas.height = Math.round(h * devicePixelRatio);
      drawn = '';
      apply(true);
    } else if (active !== applied) apply(false);
  }
  T.fontsReady.then(() => { sized = ''; T.wake(); });

  /* CA:67-68 and plan 10g: p places the dark band, u scales every tick */
  function ruler(p, u) {
    const c = h * p, key = `${c.toFixed(2)} ${u.toFixed(4)}`;
    if (key === drawn) return;
    drawn = key;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (let y = 3; y < h; y += 11) { // 63 ticks at 690, 32 at 350
      const d = clamp((Math.abs(y - c) - 50) / 45), t = d * d * (3 - 2 * d);
      ctx.fillStyle = `rgb(${lerp(110, 217, t)},${lerp(110, 217, t)},${lerp(115, 217, t)})`;
      ctx.fillRect(0, y, lerp(20, 10, t) * u, 1);
    }
  }

  items.forEach(({ button }, k) => button.addEventListener('click', () => T.scrollTo(T.px(threshold(k + .5)))));

  T.scene('categories', {
    update(state) {
      const y = state.yS / state.H * 900; // px at 1440x900
      sync(state, y);
      body.style.opacity = '';
      items.forEach(({ button, line }, i) => {
        const a = enter(span(y, 7501 + 105 * i, 413 + 6.2 * i)), b = leave(span(y, 15987 + 64 * (5 - i), 268));
        const opacity = a * (1 - b);
        line.style.transform = `translateY(${(120 * (1 - a) + 120 * b).toFixed(3)}%)`;
        line.style.opacity = opacity.toFixed(3);
        setInert(button, opacity < .5);
      });
      const a = enter(span(y, 7994, 308)), b = leave(span(y, 16016, 270));
      glyph.style.transform = `translateY(${(110 * (1 - a) + 110 * b).toFixed(3)}%)`;
      glyph.style.opacity = (a * (1 - b)).toFixed(3);
      still.style.opacity = (span(y, 7333, 630) * (1 - span(y, 15901, 615))).toFixed(3);
      ruler(span(y, 7964, 7937), span(y, 7400, 590) * (1 - span(y, 15901, 615)));
    },
    reducedMotion(state) {
      const y = state.y / state.H * 900;
      const shown = y >= 7501 && y < 15987;
      sync(state, y);
      [...items.map(i => i.line), glyph, still].forEach(el => { el.style.transform = el.style.opacity = ''; });
      items.forEach(({ button }) => setInert(button, !shown));
      body.style.opacity = shown ? '1' : '0';
      ruler((active + .5) / 6, 1);
    },
  });

  if (/[?&]debug=1\b/.test(location.search)) {
    [9286.83, 10609.66, 11932.49, 13255.32, 14578.15].forEach((v, i) =>
      console.assert(Math.abs(threshold(i + 1) - v) <= .01, 'categories threshold', i + 1));
    console.assert(pick(9286, 0) === 0 && pick(9287, 0) === 1 && pick(9171, 1) === 0, 'categories pick');
  }
})();
