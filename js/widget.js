/* The «Задачи на сегодня» widget in three iPhone sizes.
   Every [data-widget] draws from the demo's task list (js/demo.js, event tododay:tasks),
   so a tick in the demo shows up in every widget on the page.
   Tapping a widget opens the demo, as a tap on a real widget opens the app.
   Also: the status-bar clock and the size switcher. Nothing follows the scroll position. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? few : many;
  };
  const time = t => ((t.meta || '').match(/\d{1,2}:\d{2}/) || [''])[0];
  const byTime = (a, b) => (time(a) || '99:99').padStart(5, '0').localeCompare((time(b) || '99:99').padStart(5, '0'));

  const today = () => {
    const d = new Date();
    return d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\.$/, '');
  };
  const mark = '<svg class="w-mark" aria-hidden="true" viewBox="0 0 32 32"><use href="#i-mark"/></svg>';
  const tick = '<svg aria-hidden="true"><use href="#i-check"/></svg>';
  const row = (t, withCheck) => `<li class="w-task${t.done ? ' is-done' : ''}">` +
    (withCheck ? `<i class="w-check">${tick}</i>` : '<i class="w-dot"></i>') +
    `<span class="w-title">${esc(t.title)}</span><time>${esc(time(t))}</time></li>`;

  function render(el, tasks) {
    const size = el.dataset.size;
    const done = tasks.filter(t => t.done).length, total = tasks.length, left = total - done;
    const next = tasks.filter(t => !t.done).sort(byTime);
    const pct = total ? Math.round(done / total * 100) : 0;
    const bar = `<span class="w-bar"><i style="width:${pct}%"></i></span>`;
    const allDone = '<p class="w-empty">Все дела на&nbsp;сегодня готовы</p>';
    let html;
    if (size === 's') {
      html = `<span class="w-head">${mark}<span>Сегодня</span></span>` +
        `<span class="w-big">${left}<small>${plural(left, 'дело', 'дела', 'дел')}<br>осталось</small></span>` +
        (next[0] ? `<span class="w-next"><time>${esc(time(next[0]) || 'Дальше')}</time><span>${esc(next[0].title)}</span></span>` : allDone);
    } else if (size === 'm') {
      html = `<span class="w-side"><span class="w-head">${mark}<span>${esc(today())}</span></span>` +
        `<span class="w-count">${done}<small>/${total}</small></span><span class="w-cap">готово</span>${bar}</span>` +
        (next.length ? `<ul class="w-list">${next.slice(0, 3).map(t => row(t, false)).join('')}</ul>` : allDone);
    } else {
      const list = [...tasks].sort(byTime).slice(0, 6);
      html = `<span class="w-head">${mark}<span>Задачи на&nbsp;сегодня</span><span class="w-date">${esc(today())}</span></span>` +
        `<span class="w-progress"><b>${done} из ${total}</b> готово${bar}</span>` +
        `<ul class="w-list w-list--all">${list.map(t => row(t, true)).join('')}</ul>`;
    }
    el.querySelector('[data-widget-body]').innerHTML = html;
    if (el.tagName === 'BUTTON') el.setAttribute('aria-label', `Виджет «Задачи на сегодня»: ${done} из ${total} готово` +
      (next[0] ? `, дальше ${next[0].title}` : '') + '. Открыть демо');
  }

  const draw = tasks => $$('[data-widget]').forEach(el => render(el, tasks));
  document.addEventListener('tododay:tasks', e => draw(e.detail));
  if (T.tasks) draw(T.tasks());

  /* the status bar shows the local time, like the lock screen would */
  const clocks = $$('[data-clock]');
  const tickClock = () => {
    const d = new Date();
    clocks.forEach(c => { c.textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); });
  };
  tickClock();
  setInterval(tickClock, 20000);

  /* ---------- «Один взгляд»: each switch brings one part of the widget forward ---------- */
  const focusZoom = document.querySelector('.glance .zoom');
  $$('[data-focus-pick]').forEach(b => b.addEventListener('click', () => {
    $$('[data-focus-pick]').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    focusZoom.dataset.focus = '';
    void focusZoom.offsetWidth;  // replays the tap hint on a second press
    focusZoom.dataset.focus = b.dataset.focusPick;
  }));

  /* ---------- size switcher: one phone, three widget sizes ---------- */
  const list = document.querySelector('.sizes [role="tablist"]');
  if (!list) return;
  const tabs = $$('[role="tab"]', list);
  const pill = list.querySelector('.seg__pill');
  const panel = document.getElementById('sizes-panel');
  const widget = panel.querySelector('[data-widget]');
  const texts = $$('[data-size-text]');
  let current = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  const place = () => {
    const t = tabs[current];
    pill.style.setProperty('--x', t.offsetLeft + 'px');
    pill.style.setProperty('--w', t.offsetWidth + 'px');
  };
  function select(i, focus) {
    if (focus) tabs[i].focus();
    if (i === current) return;
    current = i;
    const size = tabs[i].dataset.sizePick;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', tabs[i].id);
    texts.forEach(p => { p.hidden = p.dataset.sizeText !== size; });
    widget.dataset.size = size;
    widget.className = widget.className.replace(/widget--\w/, 'widget--' + size);
    widget.classList.remove('is-entering'); void widget.offsetWidth; widget.classList.add('is-entering');
    if (T.tasks) render(widget, T.tasks());
    place();
  }
  tabs.forEach((t, i) => t.addEventListener('click', () => select(i)));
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
})();
