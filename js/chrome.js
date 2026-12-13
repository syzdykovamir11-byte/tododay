/* Fixed layers, stage 1: nav hide on scroll direction and the mobile menu (ST:146-148, plan 2).
   The scroll ruler and handoff come with build step 14. */
(() => {
  'use strict';
  const nav = document.querySelector('.app-nav');
  const button = nav.querySelector('.app-nav__menu-button');
  const menu = nav.querySelector('.app-nav__menu');
  const scrim = nav.querySelector('.app-nav__scrim');
  const outside = document.querySelectorAll('main.home, .app-footer, .handoff');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { clamp, lerp, spring, bezier } = window.tododay;

  /* plan 9a: [ms, px] of the side inset and the corner radius while opening */
  const SIDES = [[0, 0], [60, 0], [139, 4], [210, 5.88], [284, 2.9], [354, -1.09], [422, -1.03], [494, 0]];
  const RADIUS = [[0, 28], [60, 28], [139, 25.87], [210, 23.62], [284, 21.75], [354, 20.82], [422, 20.3], [494, 20.07], [568, 20]];
  const fadeIn = bezier(.25, .46, .45, .94), fadeOut = bezier(.55, .085, .68, .53);
  const track = (points, t) => {
    const i = points.findIndex(p => p[0] >= t);
    if (i < 1) return points[i < 0 ? points.length - 1 : 0][1];
    const [a, b] = [points[i - 1], points[i]];
    return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
  };

  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  let raf = 0;
  function rest() {
    cancelAnimationFrame(raf);
    menu.style.transform = menu.style.clipPath = menu.style.opacity = scrim.style.opacity = '';
    menu.hidden = scrim.hidden = !isOpen();
  }
  const clip = (bottom, side, radius) => `inset(0px ${side}px ${bottom} round ${radius}px)`;

  /* draws one frame t ms after the tap; returns false when done */
  function frame(open, t) {
    if (reduced.matches) {
      const p = clamp(t / 200);
      menu.style.opacity = scrim.style.opacity = open ? p : 1 - p;
      return t < 200;
    }
    if (open) {
      const y = t < 225 ? -64 : -64 * (1 - spring((t - 225) / 1000, .53, 19));
      const bottom = t < 229 ? `${100 * (1 - clamp((t - 27) / 202))}%` : `${Math.max(0, y)}px`;
      scrim.style.opacity = fadeIn(clamp((t - 60) / 340));
      menu.style.transform = `translateY(${y}px)`;
      menu.style.clipPath = clip(bottom, track(SIDES, t), track(RADIUS, t));
      return t < 900;
    }
    scrim.style.opacity = 1 - fadeOut(clamp(t / 340));
    menu.style.transform = 'translateY(0px)';
    menu.style.clipPath = clip(`${100 * clamp(t / 200)}%`, 0, 20);
    return t < 700;
  }

  function setMenu(open, instant) {
    if (open === isOpen() && !instant) return;
    button.setAttribute('aria-expanded', String(open));
    menu.inert = !open;
    outside.forEach(el => { el.inert = open; });
    rest();
    if (instant) return;
    menu.hidden = scrim.hidden = false;
    const t0 = performance.now();
    const step = now => {
      if (frame(open, Math.max(0, now - t0))) raf = requestAnimationFrame(step);
      else rest();
    };
    step(t0);
  }
  button.addEventListener('click', () => setMenu(!isOpen()));
  scrim.addEventListener('click', () => setMenu(false));
  const closeToButton = () => { setMenu(false); button.focus({ preventScroll: true }); };
  menu.addEventListener('click', e => { if (e.target.closest('a')) closeToButton(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) closeToButton(); });
  matchMedia('(min-width: 1025px)').addEventListener('change', e => { if (e.matches) setMenu(false, true); });

  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = Math.max(0, scrollY);
    if (y === lastY) return;
    const down = y > lastY;
    lastY = y;
    const keep = !menu.hidden || !!nav.querySelector(':focus-visible');
    nav.classList.toggle('is-hidden', down && !keep);
  }, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
})();
