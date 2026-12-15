/* Flow sections after the story (css/flow.css): segmented tabs, once-only reveal, "Первое дело". */
(() => {
  'use strict';

  /* ---------- segmented tablists: arrows, Home, End move and select (as in demo.js) ---------- */
  function tablist(list, onSelect) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const pill = list.querySelector('.seg__pill');
    let current = Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'));
    const place = () => {
      const t = tabs[current];
      pill.style.setProperty('--x', t.offsetLeft + 'px');
      pill.style.setProperty('--w', t.offsetWidth + 'px');
    };
    const select = (i, focus) => {
      if (i === current) { if (focus) tabs[i].focus(); return; }
      current = i;
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
      });
      if (focus) tabs[i].focus();
      place();
      onSelect(i, tabs[i]);
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => select(i, false)));
    list.addEventListener('keydown', e => {
      const n = tabs.length;
      const to = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select((to + n) % n, true);
    });
    place();
    addEventListener('resize', place);
    if (document.fonts) document.fonts.ready.then(place);
  }

  /* shows view i of a group and replays its entry animation */
  function swap(views, i) {
    views.forEach((v, k) => {
      v.hidden = k !== i;
      v.classList.remove('is-entering');
    });
    void views[i].offsetWidth;
    views[i].classList.add('is-entering');
  }

  const fmt = document.querySelector('.formats');
  if (fmt) {
    const views = [...fmt.querySelectorAll('.formats__view')];
    const kinds = [...fmt.querySelectorAll('.formats__kinds span')];
    const panel = fmt.querySelector('[role="tabpanel"]');
    kinds[0].classList.add('is-on');
    tablist(fmt.querySelector('[role="tablist"]'), (i, tab) => {
      swap(views, i);
      kinds.forEach((k, j) => k.classList.toggle('is-on', j === i));
      panel.setAttribute('aria-labelledby', tab.id);
    });
  }

  const faq = document.querySelector('.faq');
  if (faq) {
    const sets = [...faq.querySelectorAll('.faq__set')];
    const panel = faq.querySelector('[role="tabpanel"]');
    tablist(faq.querySelector('[role="tablist"]'), (i, tab) => {
      swap(sets, i);
      panel.setAttribute('aria-labelledby', tab.id);
    });
  }

  /* ---------- reveal once on entry ---------- */
  const items = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -10% 0px', threshold: .1 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add('is-in'));

  /* ---------- "Первое дело": scroll to where step 1 is open (customization: steps show from 19340), then focus its field ---------- */
  const T = window.tododay;
  let wait = 0;
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-first-task]');
    const field = document.getElementById('first-task-title');
    if (!a || !field || !T.scrollTo) return;
    e.preventDefault();
    T.scrollTo(T.px(19400));
    clearInterval(wait);
    const t0 = performance.now();
    wait = setInterval(() => {
      const shown = field.checkVisibility ? field.checkVisibility({ visibilityProperty: true }) : field.offsetParent !== null;
      if (shown) field.focus({ preventScroll: true });
      if (document.activeElement === field || performance.now() - t0 > 3000) clearInterval(wait);
    }, 100);
  });
})();
