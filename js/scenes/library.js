/* Scene 3: library text. Entrance runs on the clock (LI:70-91, plan 9e),
   exit is scrub on pS (LI:95-108); translateY adds up, scaleY and opacity multiply (plan 1.3). */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const { clamp, spring, bezier } = T;
  const small = matchMedia('(max-width: 1024px)');

  const scene = document.querySelector('.library'), frame = scene.querySelector('.library__frame');
  const button = scene.querySelector('.library__action .app-button');
  const outSine = bezier(.61, 1, .88, 1), out4 = bezier(.23, 1, .32, 1), outExpo = bezier(.16, 1, .3, 1);
  const in2 = bezier(.55, .055, .675, .19), in1 = bezier(.55, .085, .68, .53);
  const at = (t, start, dur, ease) => ease(clamp((t - start) / dur));
  /* title clock: timeScale 0 -> 1 over 415 ms (LI:74) */
  const tau = t => t <= 415 ? t * t / 830 : t - 207.5;

  let chars = [], lines = [];
  function collect() {
    chars = [...scene.querySelectorAll('.library__title .reveal-char')];
    lines = [1, 2].flatMap(block =>
      [...scene.querySelectorAll(`.library__copy-${block} .reveal-line`)].map((el, j) => ({ el, block, j })));
  }

  /* idle -> play -> done; t0 is the rAF time of the start */
  let phase = 'idle', t0 = 0, shown = false;

  /* plan 10b: an invisible button takes neither Tab nor clicks */
  const setInert = off => { if (button.inert !== off) button.inert = off; };

  function render(now, y) {
    const t = phase === 'idle' ? 0 : phase === 'done' ? Infinity : now - t0;
    const time = tau(t), mobile = small.matches;
    chars.forEach((el, k) => {
      const s = time - 15 * k;
      const sp = s > 2000 ? 1 : spring(s / 1000, .5, 12.7);
      const p = at(y, 5360 - 7.9 * k, 430, in1);
      el.style.transform = `translateY(${(50 * (1 - sp) + 50 * p).toFixed(3)}%) scaleY(${((1 + .4 * (1 - sp)) * (1 + .4 * p)).toFixed(4)})`;
      el.style.opacity = (at(s, 100, 200, outSine) * (1 - at(y, 5550 - 7.9 * k, 160, in1))).toFixed(3);
    });
    lines.forEach(({ el, block, j }) => {
      const first = block === 1;
      const start = (first ? (mobile ? 573 : 617) : (mobile ? 662 : 717)) + 33 * j;
      const exit = first ? 5410 : 5360;
      el.style.transform = `translateY(${(120 * (1 - at(t, start, first ? 500 : 510, out4)) + 120 * at(y, exit, 180, in2)).toFixed(3)}%)`;
      el.style.opacity = (at(t, start, first ? 560 : 580, out4) * (1 - at(y, exit, 190, in2))).toFixed(3);
    });
    const start = mobile ? 856 : 933;
    button.style.transform = `translateY(${(110 * (1 - at(t, start, 770, outExpo)) + 110 * at(y, 5230, 210, in2)).toFixed(3)}%)`;
    const opacity = at(t, start, 870, outExpo) * (1 - at(y, 5250, 200, in2));
    button.style.opacity = opacity.toFixed(3);
    setInert(opacity < .5);
  }

  T.scene('library', {
    update(state) {
      const y = state.yS / state.H * 900; // px at 1440x900
      frame.style.opacity = chars.length ? '' : '0'; // unsplit title must not flash (plan 10d)
      if (y < 2900) phase = 'idle';
      else if (phase === 'idle' && y >= 3260 && y < 5800 && chars.length > 0
        && !document.documentElement.classList.contains('is-loading')) { phase = 'play'; t0 = state.now; }
      const t = state.now - t0;
      /* last spring settled for 2000 ms of title time and the button has arrived */
      if (phase === 'play' && tau(t) >= 15 * (chars.length - 1) + 2000 && t >= 933 + 870) phase = 'done';
      render(state.now, y);
      return phase === 'play';
    },
    reducedMotion(state) {
      const y = state.y / state.H * 900;
      if (y >= 3260) shown = true;
      else if (y < 2900) shown = false;
      phase = 'idle';
      [...chars, ...lines.map(l => l.el), button].forEach(el => { el.style.transform = el.style.opacity = ''; });
      frame.style.opacity = shown ? '1' : '0';
      setInert(!shown);
    },
  });
  const resplit = () => { collect(); T.wake(); };
  document.addEventListener('tododay:split', resplit);
  T.splitReady.then(resplit); // the first split may fire before this script has run
})();
