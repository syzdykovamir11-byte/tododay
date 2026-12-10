/* Scroll and entrance choreography (GSAP + ScrollTrigger).
   Everything here is decoration: without it the page is complete and visible. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const root = document.documentElement;
  window.__motionReady = true;
  if (!window.gsap || !window.ScrollTrigger || !root.classList.contains('js-motion')) {
    root.classList.remove('js-motion');
    if (T.heroAutoplay) T.heroAutoplay();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  // Hero entrance runs now; scroll scenes are built after the first frame so the
  // initial render is not one long task.
  const later = fn => requestAnimationFrame(() => setTimeout(fn, 0));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EASE = 'expo.out';

  /* ---------- hero entrance ---------- */
  const tl = gsap.timeline({ defaults: { ease: EASE }, onComplete: () => T.heroAutoplay && T.heroAutoplay() });
  tl.fromTo('.nav', { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: .9 }, 0)
    .fromTo('[data-hero="0"]', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .9 }, .1)
    .fromTo('[data-hero="1"], [data-hero="2"]', { yPercent: 108 }, { yPercent: 0, opacity: 1, duration: 1.1, stagger: .09 }, .16)
    .fromTo('[data-hero="3"], [data-hero="4"], [data-hero="5"]', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .07 }, .42)
    .fromTo('[data-hero-layer="0"]', { y: 80, opacity: 0, rotation: -2 }, { y: 0, opacity: 1, rotation: 0, duration: 1.4 }, .25)
    .fromTo('[data-hero-layer="2"], [data-hero-layer="3"], [data-hero-layer="4"]', { y: 40, opacity: 0, scale: .94 }, { y: 0, opacity: 1, scale: 1, duration: 1.1, stagger: .12 }, .7);

  // Quiet idle float of the floating cards (slow, small, out of phase).
  if (matchMedia('(min-width: 901px)').matches) $$('.card-float, .chip-focus').forEach((el, i) => {
    gsap.to(el, { y: i % 2 ? 7 : -7, duration: 4 + i * .7, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.8 + i * .3 });
  });

  // Hero recedes as the page moves on: copy lifts slightly faster than the stage.
  gsap.to('.hero-copy', { yPercent: -10, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('[data-stage]', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  later(() => {
  /* ---------- showcase: the window straightens and opens ---------- */
  const win = $('[data-window]');
  gsap.fromTo(win, { rotateX: 22, scale: .86, y: 60 }, {
    rotateX: 0, scale: 1, y: 0, ease: 'none',
    scrollTrigger: { trigger: '[data-window-stage]', start: 'top 98%', end: 'top 30%', scrub: .5 }
  });
  gsap.from($$('.wm-card', win), {
    y: 24, opacity: 0, duration: .9, ease: EASE, stagger: .08,
    scrollTrigger: { trigger: win, start: 'top 60%', once: true }
  });
  gsap.from($$('.win-side li', win), {
    x: -10, opacity: 0, duration: .7, ease: EASE, stagger: .05,
    scrollTrigger: { trigger: win, start: 'top 60%', once: true }
  });

  /* ---------- bars fill when they enter ---------- */
  $$('.features .bar i, .card-budget .bar i').forEach(b => {
    gsap.from(b, { scaleX: 0, duration: 1.2, ease: EASE, scrollTrigger: { trigger: b, start: 'top 92%', once: true } });
  });

  /* ---------- statement: words rise one by one, tied to scroll ---------- */
  const st = $('[data-split]');
  if (st) {
    const words = [];
    [...st.childNodes].forEach(node => {
      const parts = node.textContent.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      parts.forEach(p => {
        if (!p.trim()) { frag.append(p); return; }
        const w = document.createElement('span'); w.className = 'w'; w.textContent = p; words.push(w); frag.append(w);
      });
      if (node.nodeType === 1) { node.textContent = ''; node.append(frag); } else node.replaceWith(frag);
    });
    // Colour, not opacity: the start tone keeps 3:1 against the paper (large text),
    // so the line stays readable at any scroll position.
    gsap.fromTo(words, { color: '#858C7F', y: 24 }, {
      color: (i, el) => getComputedStyle(el.parentNode).color, y: 0, stagger: .12, ease: 'none',
      scrollTrigger: { trigger: st, start: 'top 85%', end: 'bottom 55%', scrub: .4 }
    });
  }

  /* ---------- walkthrough phone: slight lift while the section is pinned by CSS sticky ---------- */
  gsap.fromTo('.walk-device .device', { y: 40, rotation: -3 }, {
    y: 0, rotation: 0, ease: 'none',
    scrollTrigger: { trigger: '.walk-grid', start: 'top 90%', end: 'top 30%', scrub: .5 }
  });

  /* ---------- final panel: Dusk opens out from the page ---------- */
  gsap.fromTo('.final-panel', { scale: .94, borderRadius: 64 }, {
    scale: 1, borderRadius: 40, ease: 'none',
    scrollTrigger: { trigger: '.final', start: 'top 95%', end: 'top 45%', scrub: .5 }
  });
  gsap.fromTo('.footer-word', { yPercent: 30, opacity: 0 }, {
    yPercent: 0, opacity: 1, ease: 'none',
    scrollTrigger: { trigger: '.footer', start: 'top 95%', end: 'top 50%', scrub: .5 }
  });

  // Fonts can change line breaks; re-measure once they are in.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  });
})();
