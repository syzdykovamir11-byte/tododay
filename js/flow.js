/* Page behaviour (css/flow.css): hero tasks, tabbed blocks, footer links to a section tab.
   Nothing here follows the scroll position. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};

  /* ---------- tablists: arrows, Home, End move and select (as in demo.js) ---------- */
  function tablist(list, onSelect) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const pill = list.querySelector('.seg__pill');
    let current = Math.max(0, tabs.findIndex(t => t.getAttribute('aria-selected') === 'true'));
    const place = () => {
      if (!pill) return;
      const t = tabs[current];
      pill.style.setProperty('--x', t.offsetLeft + 'px');
      pill.style.setProperty('--w', t.offsetWidth + 'px');
    };
    const select = (i, focus) => {
      if (focus) tabs[i].focus();
      tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (i === current) return;
      current = i;
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', String(k === i));
        t.tabIndex = k === i ? 0 : -1;
      });
      place();
      onSelect(i, tabs[i]);
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => select(i, false)));
    list.addEventListener('keydown', e => {
      const n = tabs.length;
      const to = { ArrowRight: current + 1, ArrowDown: current + 1, ArrowLeft: current - 1, ArrowUp: current - 1, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select((to + n) % n, true);
    });
    place();
    addEventListener('resize', place);
    if (document.fonts) document.fonts.ready.then(place);
    return select;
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

  /* ---------- sections: six tabs, live previews from screens.js ---------- */
  const sections = document.querySelector('.sections');
  if (sections) {
    const panels = [...sections.querySelectorAll('.categories__preview')];
    const select = tablist(sections.querySelector('[role="tablist"]'), i => swap(panels, i));
    /* footer links "Задачи" … "Фокус" open their tab, then the anchor scrolls to the block */
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-razdel]');
      if (a) select(Number(a.dataset.razdel) - 1, false);
    });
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

  /* ---------- hero card: tasks can be ticked ---------- */
  const card = document.querySelector('.hero__card');
  if (card) {
    const checks = [...card.querySelectorAll('.hero__check')];
    const progress = card.querySelector('[data-hero-progress]');
    const bar = card.querySelector('[data-hero-bar]');
    const update = () => {
      const n = checks.filter(c => c.getAttribute('aria-pressed') === 'true').length;
      progress.textContent = n + ' из ' + checks.length + ' готово';
      bar.style.setProperty('--p', (n / checks.length * 100).toFixed(1) + '%');
      return n;
    };
    checks.forEach(c => c.addEventListener('click', () => {
      const on = c.getAttribute('aria-pressed') !== 'true';
      c.setAttribute('aria-pressed', String(on));
      const n = update();
      if (on && T.celebrate) T.celebrate(c, { count: 26 });
      if (on && n === checks.length && T.toast) T.toast('Все дела на сегодня готовы.');
    }));
    update();
  }
})();
