/* Curves, springs and the tail-scene character window (plan 3.3). */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const r = (k, n) => { const s = Math.sin(k * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); };

  /* cubic-bezier(x1, y1, x2, y2) as progress -> eased; x solved by Newton, 8 steps */
  function bezier(x1, y1, x2, y2) {
    const at = (t, a, b) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
    const slope = (t, a, b) => 3 * (1 - 3 * b + 3 * a) * t * t + 2 * (3 * b - 6 * a) * t + 3 * a;
    return x => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) {
        const d = slope(t, x1, x2);
        if (Math.abs(d) < 1e-6) break;
        t = clamp(t - (at(t, x1, x2) - x) / d);
      }
      return at(t, y1, y2);
    };
  }

  /* underdamped step response; t in seconds (or px for the distance spring, SH:46) */
  function spring(t, zeta, wn) {
    if (t <= 0) return 0;
    const wd = wn * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * wn * t) * (Math.cos(wd * t) + zeta / Math.sqrt(1 - zeta * zeta) * Math.sin(wd * t));
  }

  /* AG "Reveal заголовков": px from the window start -> [translateY px, scaleY, opacity] */
  const WINDOW = [
    [0, 45, 1.4, .001], [10, 44.8, 1.398, .001], [20, 43, 1.382, .001], [30, 40, 1.355, .001], [40, 36.3, 1.323, .001],
    [50, 31.2, 1.277, .012], [60, 24.9, 1.222, .084], [70, 18.6, 1.165, .238], [80, 13.8, 1.122, .401], [90, 9.7, 1.086, .532],
    [100, 5.3, 1.047, .648], [110, 1.1, 1.01, .769], [120, -2.2, .98, .874], [130, -4.2, .962, .938], [140, -5.6, .95, .979],
    [150, -6.6, .941, .999], [160, -7.2, .936, 1], [170, -7.3, .935, 1], [190, -6.5, .942, 1], [210, -4.8, .957, 1],
    [230, -3, .974, 1], [250, -1.5, .987, 1], [270, 0, 1, 1], [290, .7, 1.006, 1], [310, 1.1, 1.01, 1], [330, 1.2, 1.011, 1],
    [350, 1.1, 1.009, 1], [370, .7, 1.006, 1], [390, .5, 1.004, 1], [410, .2, 1.002, 1], [430, 0, 1, 1], [450, -.1, 1, 1],
    [470, 0, 1, 1],
  ];
  function charWindow(px) {
    const x = clamp(px, 0, 470);
    let i = 1;
    while (WINDOW[i][0] < x) i++;
    const a = WINDOW[i - 1], b = WINDOW[i], k = (x - a[0]) / (b[0] - a[0]);
    return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
  }

  Object.assign(T, { clamp, lerp, r, bezier, spring, charWindow });

  if (/[?&]debug=1\b/.test(location.search)) {
    const near = (a, b, e = 1e-3) => Math.abs(a - b) <= e;
    const peak = Math.PI / (9.3 * Math.sqrt(.75)); // first overshoot of the hero spring, HE:91
    console.assert(spring(0, .5, 9.3) === 0, 'spring start');
    console.assert(near(spring(peak, .5, 9.3), 1.163), 'spring overshoot 16.3 %');
    console.assert(near(spring(3, .5, 9.3), 1), 'spring settles');
    console.assert(near(charWindow(0)[0], 45) && near(charWindow(0)[1], 1.4), 'window start');
    console.assert(near(charWindow(170)[0], -7.3) && near(charWindow(170)[1], .935), 'window overshoot');
    console.assert(near(charWindow(55)[0], 28.05), 'window interpolation');
    console.assert(near(charWindow(999)[0], 0) && near(charWindow(999)[2], 1), 'window end');
    console.assert(near(bezier(0, 0, 1, 1)(.3), .3), 'linear bezier');
    console.log('motion self-check done');
  }
})();
