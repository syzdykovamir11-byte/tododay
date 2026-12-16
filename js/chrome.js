/* The mobile menu. The nav stays in place while the page scrolls. */
(() => {
  'use strict';
  const nav = document.querySelector('.app-nav');
  const button = nav.querySelector('.app-nav__menu-button');
  const menu = nav.querySelector('.app-nav__menu');
  const scrim = nav.querySelector('.app-nav__scrim');
  const outside = document.querySelectorAll('main, .app-footer');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal.unobserve(entry.target);
        if (!reduced.matches) entry.target.classList.add('arriving');
      }
    }, { threshold: .15 });
    document.querySelectorAll('.sizes__controls, .final__copy, .install .block__head').forEach(el => reveal.observe(el));
  }

  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  let motion;

  function setMenu(open) {
    if (open === isOpen()) return;
    motion?.cancel();
    button.setAttribute('aria-expanded', String(open));
    menu.inert = !open;
    outside.forEach(el => { el.inert = open; });
    menu.hidden = scrim.hidden = !open;
    if (open && !reduced.matches && menu.animate) {
      motion = menu.animate([
        { opacity: 0, transform: 'translateY(-8px) scale(.985)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  }

  const dismiss = () => {
    setMenu(false);
    button.focus({ preventScroll: true });
  };
  button.addEventListener('click', () => setMenu(!isOpen()));
  scrim.addEventListener('click', dismiss);
  nav.addEventListener('click', e => {
    if (!isOpen()) return;
    if (e.target.closest('a[target="_blank"]')) dismiss();
    else if (e.target.closest('a, .app-button')) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) dismiss();
  });
  matchMedia('(min-width: 900px)').addEventListener('change', e => {
    if (e.matches) setMenu(false);
  });
})();
