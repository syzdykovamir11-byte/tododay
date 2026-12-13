/* Scene 1: loader (HE:82-90), heading and paragraph entrance (HE:91-101),
   scroll exit (HE:117-122). Entrance runs on the clock, exit on pS; they add up (plan 1.3). */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const { clamp, lerp, spring, bezier } = T;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 1024px)');
  const $ = s => document.querySelector(s);

  const hero = $('.hero'), box = $('.hero__container');
  const out3 = bezier(.165, .84, .44, 1), inOut3 = bezier(.77, 0, .175, 1), outSine = bezier(.61, 1, .88, 1);
  const in1 = bezier(.55, .085, .68, .53), in2 = bezier(.55, .055, .675, .19), inSine = bezier(.12, 0, .39, 0);
  const at = (now, t0, dur, ease) => ease(clamp((now - t0) / dur));

  let chars = [], lines = [];
  function collect() {
    chars = [...hero.querySelectorAll('.hero__title .reveal-char')];
    lines = [...hero.querySelectorAll('.hero__texts p')].flatMap((p, k) =>
      [...p.querySelectorAll('.reveal-line')].map((el, j, all) => ({ el, k, j, n: all.length, delay: [0, 148, 286][k] + 33 * j })));
  }

  /* clock: titleAt / textAt are absolute rAF times; -Infinity means already at rest */
  let titleAt = -Infinity, textAt = -Infinity, entering = false, yS = scrollY, H = innerHeight;

  function render(now) {
    /* plan 9b: the safety timer released the loader, so the entrance will never be scheduled */
    if (T.loaderReleased && (titleAt === Infinity || textAt === Infinity)) { titleAt = textAt = -Infinity; entering = false; }
    const y = yS / H * 900; // px at 1440x900
    chars.forEach((el, i) => {
      const t = titleAt + 20.8 * i;
      const sp = now - t > 2000 ? 1 : spring((now - t) / 1000, .5, 9.3);
      const end = 642 - 6.77 * i, start = Math.max(122, end - 380);
      const p = in1(clamp((y - start) / (end - start)));
      el.style.transform = `translateY(${(50 * (1 - sp) + 50 * p).toFixed(3)}%) scaleY(${((1 + .4 * (1 - sp)) * (1 + .4 * p)).toFixed(4)})`;
      el.style.opacity = (at(now, t + 110, 235, outSine) * (1 - inSine(clamp((y - start - 170) / 140)))).toFixed(3);
    });
    lines.forEach(({ el, k, j, n, delay }) => {
      const t = textAt + delay;
      /* plan 7.5: the last line of paragraph k leaves at the base value, lines above it later */
      const start = small.matches
        ? ([234, 190, 166][k] + 10 * (n - 1 - j)) * 900 / 844
        : [250, 208, 174][k] + 11 * (n - 1 - j);
      const p = in2(clamp((y - start) / 178));
      el.style.transform = `translateY(${(120 * (1 - at(now, t, 670, out3)) + 120 * p).toFixed(3)}%)`;
      el.style.opacity = (at(now, t, 730, out3) * (1 - in2(clamp((y - start + 16) / 195)))).toFixed(3);
    });
  }

  T.scene('hero', {
    update(state) {
      yS = state.yS; H = state.H;
      box.style.opacity = '';
      render(state.now);
      return entering;
    },
    reducedMotion(state) {
      titleAt = textAt = -Infinity;
      chars.concat(lines.map(l => l.el)).forEach(el => { el.style.transform = el.style.opacity = ''; });
      box.style.opacity = state.y / state.H * 900 >= 600 ? '0' : '1';
    },
  });
  const resplit = () => { collect(); if (!reduced.matches) render(performance.now()); };
  document.addEventListener('tododay:split', resplit);
  T.splitReady.then(resplit); // the first split may fire before this script has run

  /* ---------- loader ---------- */
  const loader = $('.app-loader');
  if (!root.classList.contains('is-loading')) { loader?.remove(); return; } // the head safety timer may have removed it
  try { sessionStorage.setItem('tododay-loader', '1'); } catch (e) { /* private mode: the loader simply repeats */ }

  const ground = $('.app-loader__ground'), mark = $('.app-loader__mark'), count = $('.app-loader__count');
  const navMark = $('.app-nav__logo svg'), button = $('.app-nav__right .app-button');
  /* plan 7.10: 3000 font wait + 1311 loader removal + 689 spare */
  clearTimeout(T.loaderSafety);
  T.loaderSafety = setTimeout(T.releaseLoader, 5000);
  loader.classList.add('is-running');
  entering = true;
  titleAt = textAt = Infinity;

  let ready = false;
  T.splitReady.then(() => { ready = true; });

  let t0 = 0, released = 0, digits = null, flight = null, buttonSet = false, navShown = false;

  /* offsets ignore the hidden bar's translate, so this is the mark's resting centre */
  function restingRect(el) {
    const own = el.getBoundingClientRect(), link = el.parentElement.getBoundingClientRect();
    let x = own.left - link.left, y = own.top - link.top;
    for (let node = el.parentElement; node; node = node.offsetParent) {
      x += node.offsetLeft + node.clientLeft;
      y += node.offsetTop + node.clientTop;
    }
    return { x: x + own.width / 2, y: y + own.height / 2, size: own.width };
  }

  function step(now) {
    if (!t0) t0 = now;
    if (!released) {
      const t = now - t0;
      /* plan 1.21: hold at 99 until the fonts are ready, but no longer than 3000 ms */
      const value = Math.min(!ready && t < 3000 ? 99 : 100, Math.floor(t / 1220 * 100));
      count.firstElementChild.textContent = value;
      if (value === 100) {
        released = now;
        digits = [...'100'].map(c => { const s = document.createElement('span'); s.textContent = c; return s; });
        count.replaceChildren(...digits);
        if (!T.loaderReleased) { // a revived tab must not replay the entrance (plan 9b)
          titleAt = released + (small.matches ? 1056 : 1019);
          textAt = released + (small.matches ? 1628 : 1612);
        }
      }
    } else {
      /* times after "100" = HE:83-90 minus 1360 */
      const t = now - released;
      digits.forEach((el, i) => {
        const p = at(t, 261 + 25 * i, 450, out3);
        el.style.transform = `translateY(${-135 * p}%) scaleY(${1 + .3 * p})`;
      });
      if (t >= 412) {
        if (!flight) {
          const to = restingRect(navMark), from = mark.getBoundingClientRect();
          flight = { x: to.x - (from.left + from.width / 2), y: to.y - (from.top + from.height / 2), s: to.size / from.width };
          ground.style.display = 'none';
          root.classList.add('is-nav-in');
        }
        const p = at(t, 412, 900, inOut3);
        mark.style.transform = `translate(${flight.x * p}px, ${flight.y * p}px) scale(${lerp(1, flight.s, p)})`;
      }
      if (t >= 1210) { buttonSet = true; button.style.transform = `translateY(${110 * (1 - at(t, 1523, 700, out3))}%)`; }
      if (t >= 1311 && !navShown) {
        navShown = true;
        clearTimeout(T.loaderSafety);
        root.classList.remove('is-loading', 'is-nav-in');
        T.wake(); // library may start under the loader's place right away (plan 10c)
        loader.remove();
      }
    }
    render(now);
    /* last title spring and last text line are at rest, the button too (ends at 2223) */
    if (released && now - released > 2300 && now - textAt > 1200) {
      if (buttonSet) button.style.transform = '';
      entering = false;
      T.wake();
      return;
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
})();
