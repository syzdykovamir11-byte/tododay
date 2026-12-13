/* data-split="chars" | "lines" (plan 3.6). Lines come from word offsetTop after fonts are ready.
   Fires "tododay:split" on document after every (re)build. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};

  const span = (cls, text) => {
    const s = document.createElement('span');
    if (cls) s.className = cls;
    if (text !== undefined) s.textContent = text;
    return s;
  };
  const items = [...document.querySelectorAll('[data-split]')].map(el => {
    const text = el.textContent.trim();
    const hidden = !!el.parentElement.closest('[aria-hidden="true"]'); // the heading already has its sr-only copy
    const view = span();
    view.setAttribute('aria-hidden', 'true');
    view.style.display = 'block';
    el.replaceChildren(...(hidden ? [view] : [span('sr-only', text), view]));
    return { view, text, mode: el.dataset.split };
  });

  function build({ view, text, mode }) {
    /* split on plain spaces only, so &nbsp; keeps words together */
    const words = text.split(/[ \n\t]+/).map(w => span('reveal-word', w));
    view.replaceChildren(...words.flatMap((w, i) => i ? [' ', w] : [w]));
    view.style.whiteSpace = 'normal';
    const lines = [];
    let top = null;
    words.forEach(w => {
      if (w.offsetTop !== top) { top = w.offsetTop; lines.push([]); }
      lines[lines.length - 1].push(w.textContent);
    });
    view.replaceChildren(...lines.map(words => {
      const mask = span('reveal-line-mask'), line = span('reveal-line');
      if (mode === 'chars') {
        words.forEach((w, i) => {
          const word = span('reveal-word');
          word.append(...[...w].map(c => c === ' ' ? c : span('reveal-char', c))); // nbsp takes no stagger slot (plan 8.3)
          if (i) line.append(' ');
          line.append(word);
        });
      } else line.textContent = words.join(' ');
      mask.append(line);
      return mask;
    }));
  }
  const buildAll = () => { items.forEach(build); document.dispatchEvent(new Event('tododay:split')); };

  let width = innerWidth, timer = 0;
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    clearTimeout(timer);
    timer = setTimeout(() => { buildAll(); if (T.wake) T.wake(); }, 150);
  });

  T.fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  T.splitReady = T.fontsReady.then(buildAll);
})();
