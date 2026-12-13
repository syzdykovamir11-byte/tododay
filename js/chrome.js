/* Fixed layers, stage 1: nav hide on scroll direction and the mobile menu (ST:146-148, plan 2).
   The scroll ruler and handoff come with build step 14. */
(() => {
  'use strict';
  const nav = document.querySelector('.app-nav');
  const button = nav.querySelector('.app-nav__menu-button');
  const menu = nav.querySelector('.app-nav__menu');

  function setMenu(open) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }
  button.addEventListener('click', () => setMenu(menu.hidden));
  const closeToButton = () => { setMenu(false); button.focus({ preventScroll: true }); };
  menu.addEventListener('click', e => { if (e.target.closest('a')) closeToButton(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) closeToButton(); });
  matchMedia('(min-width: 1025px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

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
