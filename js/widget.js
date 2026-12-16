/* Tododay home-screen widgets, our own redesign: «Задачи», «Привычки», «Финансы», each in three
   iPhone sizes (the app ships the same nine). [data-widget][data-kind][data-size] picks one.
   Tasks and habits draw from the demo (js/demo.js: events tododay:tasks and tododay:habits), so a tick
   in the demo shows up in every widget on the page. Finance uses the demo's example budget.
   Tapping a widget opens the demo on its tab, as a tap on a real widget opens the app.
   The orbit and the hero share a square display with the same live values. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? few : many;
  };
  const money = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';
  const today = () => (T.today || new Date()).toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\.$/, '');
  const mark = '<svg class="w-mark" aria-hidden="true" viewBox="0 0 32 32"><use href="#i-mark"/></svg>';
  const tick = '<svg aria-hidden="true"><use href="#i-check"/></svg>';
  const head = (label, date) => `<span class="w-head">${mark}<span>${label}</span>${date ? `<span class="w-date">${esc(today())}</span>` : ''}</span>`;
  const bar = pct => `<span class="w-bar"><i style="width:${pct}%"></i></span>`;
  const ring = pct => `<svg class="w-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5" pathLength="100"/><circle class="w-ring__fg" cx="18" cy="18" r="15.5" pathLength="100" style="stroke-dasharray:${pct} 100"/></svg>`;

  /* ---------- «Задачи» ---------- */
  const time = t => ((t.meta || '').match(/\d{1,2}:\d{2}/) || [''])[0];
  const byTime = (a, b) => Number(!!b.first) - Number(!!a.first) || (time(a) || '99:99').padStart(5, '0').localeCompare((time(b) || '99:99').padStart(5, '0'));
  const taskRow = (t, withCheck) => `<li class="w-task${t.done ? ' is-done' : ''}">` +
    (withCheck ? `<i class="w-check">${tick}</i>` : '<i class="w-dot"></i>') +
    `<span class="w-title">${esc(t.title)}</span><time>${esc(time(t))}</time></li>`;
  function tasksWidget(size, tasks) {
    const done = tasks.filter(t => t.done).length, total = tasks.length, left = total - done;
    const next = tasks.filter(t => !t.done).sort(byTime);
    const pct = total ? Math.round(done / total * 100) : 0;
    const allDone = '<p class="w-empty">Все дела на&nbsp;сегодня готовы</p>';
    const label = `Виджет «Задачи»: ${done} из ${total} готово` + (next[0] ? `, дальше ${next[0].title}` : '');
    if (size === 's') return [label, head('Сегодня') +
      `<span class="w-big">${left}<small>${plural(left, 'дело', 'дела', 'дел')}<br>осталось</small></span>` +
      (next[0] ? `<span class="w-next"><time>${esc(time(next[0]) || 'Дальше')}</time><span>${esc(next[0].title)}</span></span>` : allDone)];
    if (size === 'm') return [label, `<span class="w-side">${head(esc(today()))}` +
      `<span class="w-count">${done}<small>/${total}</small></span><span class="w-cap">готово</span>${bar(pct)}</span>` +
      (next.length ? `<ul class="w-list">${next.slice(0, 3).map(t => taskRow(t, false)).join('')}</ul>` : allDone)];
    return [label, head('Задачи на&nbsp;сегодня', true) +
      `<span class="w-progress"><b>${done} из ${total}</b> готово${bar(pct)}</span>` +
      `<ul class="w-list w-list--all">${[...tasks].sort(byTime).slice(0, 6).map(t => taskRow(t, true)).join('')}</ul>`];
  }

  /* ---------- «Привычки»: the week ends today, today's mark is the last dot ---------- */
  const weekLetters = () => '<li class="w-habit w-habit--days" aria-hidden="true"><span></span><span class="w-week">' +
    (T.week || []).map(day => '<i>' + day + '</i>').join('') + '</span></li>';
  const streak = h => { const d = [...h.week, h.today ? 1 : 0]; let i = d.length - 1, n = 0; if (!d[i]) i--; while (i >= 0 && d[i]) { n++; i--; } return n; };
  const dots = h => `<span class="w-week">${[...h.week, h.today ? 1 : 0].map((on, i, a) =>
    `<i class="${on ? 'on' : ''}${i === a.length - 1 ? ' is-today' : ''}"></i>`).join('')}</span>`;
  function habitsWidget(size, habits) {
    const done = habits.filter(h => h.today).length, total = habits.length;
    const label = `Виджет «Привычки»: сегодня отмечено ${done} из ${total}`;
    if (size === 's') return [label, head('Привычки') +
      `<span class="w-ringbox">${ring(total ? done / total * 100 : 0)}<b>${done}<small>/${total}</small></b></span>` +
      `<span class="w-cap w-cap--c">сегодня</span>`];
    const rows = habits.map(h => `<li class="w-habit"><span class="w-title">${esc(h.name)}</span>` +
      (size === 'l' ? `<small>${streak(h) ? 'серия ' + streak(h) + ' ' + plural(streak(h), 'день', 'дня', 'дней') : 'начните сегодня'}</small>` : '') +
      `${dots(h)}</li>`).join('');
    if (size === 'm') return [label, head('Привычки · неделя') + `<ul class="w-habits">${rows}</ul>`];
    return [label, head('Привычки', true) +
      `<span class="w-progress"><b>${done} из ${total}</b> сегодня${bar(total ? done / total * 100 : 0)}</span>` +
      `<ul class="w-habits w-habits--l">${weekLetters()}${rows}</ul>`];
  }

  /* ---------- «Финансы»: the same example budget as the demo's «Бюджет» tab ---------- */
  const BUDGET = { limit: 100000, spent: 57200, cats: [['Продукты', 32000], ['Транспорт', 15200], ['Другое', 10000]], recent: [['Продукты', 4500], ['Транспорт', 1200]] };
  function financeWidget(size) {
    const left = BUDGET.limit - BUDGET.spent, pct = Math.round(BUDGET.spent / BUDGET.limit * 100);
    const label = `Виджет «Финансы»: осталось ${money(left)} из ${money(BUDGET.limit)}`;
    if (size === 's') return [label, head('Бюджет') +
      `<span class="w-fs"><span class="w-sum">${money(left)}</span><span class="w-cap">осталось из&nbsp;${money(BUDGET.limit)}</span></span>${bar(100 - pct)}`];
    const lines = `<ul class="w-money"><li><span>Потрачено</span><b>${money(BUDGET.spent)}</b></li>` +
      `<li><span>Бюджет</span><b>${money(BUDGET.limit)}</b></li><li class="is-left"><span>Осталось</span><b>${money(left)}</b></li></ul>`;
    if (size === 'm') return [label, `<span class="w-side">${head('Бюджет')}<span class="w-ringbox">${ring(pct)}<b>${pct}<small>%</small></b></span></span>${lines}`];
    return [label, head('Бюджет', true) + `<span class="w-fin"><span class="w-ringbox">${ring(pct)}<b>${pct}<small>%</small></b></span>${lines}</span>` +
      `<ul class="w-cats">${BUDGET.cats.map(([n, v]) => `<li><span>${n}</span><span class="w-bar"><i style="width:${Math.round(v / BUDGET.spent * 100)}%"></i></span><b>${money(v)}</b></li>`).join('')}</ul>` +
      `<span class="w-sub">Последние</span><ul class="w-money w-recent">${BUDGET.recent.map(([n, v]) => `<li><span>${n}</span><b>−${money(v)}</b></li>`).join('')}</ul>`];
  }

  function crystal(kind) {
    const action = '<span class="crystal__action">Открыть демо <svg aria-hidden="true"><use href="#i-arrow"/></svg></span>';
    const summary = (title, value, caption, chart) =>
      '<span class="crystal__head">' + mark + title + '</span>' +
      '<span class="crystal__metric"><span><b>' + value + '</b><small>' + caption + '</small></span>' + chart + '</span>';
    if (kind === 'finance') {
      const { limit, spent, cats } = BUDGET;
      return summary('Финансы', money(limit - spent), 'осталось из ' + money(limit), '') +
        '<span class="crystal__rows">' + cats.map(([name, n]) =>
          '<span class="crystal__row"><span>' + name + '</span>' + bar(n / spent * 100) + '<b>' + money(n) + '</b></span>'
        ).join('') + '</span>' + action;
    }
    if (kind === 'habits') {
      const habits = T.habits?.() || [];
      const done = habits.filter(h => h.today).length;
      return summary('Привычки', done + ' из ' + habits.length, 'сегодня отмечено', ring(100 * done / (habits.length || 1))) +
        '<span class="crystal__rows">' + habits.map(h =>
          '<span class="crystal__row"><span class="w-title">' + esc(h.name) + '</span>' + dots(h) + '</span>'
        ).join('') + '</span>' + action;
    }
    const tasks = T.tasks?.() || [];
    const next = tasks.filter(t => !t.done).sort(byTime);
    const done = tasks.length - next.length;
    return summary('Задачи', done + ' из ' + tasks.length, 'готово сегодня', ring(100 * done / (tasks.length || 1))) +
      '<span class="crystal__rows">' + (next.slice(0, 3).map(t =>
        '<span class="crystal__row"><i class="w-dot"></i><span class="w-title">' + esc(t.title) +
        '</span><time>' + esc(time(t)) + '</time></span>'
      ).join('') || 'Все дела на сегодня готовы') + '</span>' + action;
  }

  function render(el) {
    const kind = el.dataset.kind || 'tasks', size = el.dataset.size;
    const body = el.querySelector('[data-widget-body]');
    if (el.classList.contains('crystal')) {
      if (body.classList.contains('compact')) {
        const habits = T.habits?.() || [];
        const done = habits.filter(h => h.today).length;
        body.innerHTML = '<span>Привычки<span class="w-ringbox">' + ring(100 * done / (habits.length || 1)) +
          '<b>' + done + '<small>/' + habits.length + '</small></b></span></span><span class="sr-only">Открыть демо</span>';
      } else {
        body.innerHTML = crystal(kind);
      }
      return;
    }
    const [label, html] = kind === 'habits' ? habitsWidget(size, T.habits ? T.habits() : [])
      : kind === 'finance' ? financeWidget(size) : tasksWidget(size, T.tasks ? T.tasks() : []);
    body.innerHTML = html;
    if (el.tagName === 'BUTTON') body.insertAdjacentHTML('beforeend', '<span class="sr-only">' + esc(label.split(':')[0]) + '. Открыть демо</span>');
  }
  const draw = kind => $$('[data-widget]').filter(el => !kind || (el.dataset.kind || 'tasks') === kind).forEach(render);
  document.addEventListener('tododay:date', () => draw());
  document.addEventListener('tododay:tasks', () => draw('tasks'));
  document.addEventListener('tododay:habits', () => draw('habits'));
  draw();

  /* ---------- «Три виджета. Три размера.»: two segmented controls, one phone ---------- */
  const panel = document.getElementById('sizes-panel');
  if (!panel) return;
  const widget = panel.querySelector('[data-widget]');
  const about = document.querySelector('[data-widget-about]');
  const openDemo = document.querySelector('.sizes__open');
  const ABOUT = {
    tasks: { s: 'Остаток дел и ближайшая задача', m: 'Прогресс и&nbsp;три ближайших дела', l: 'До шести дел на&nbsp;сегодня' },
    habits: { s: 'Сколько привычек отмечено сегодня', m: 'Неделя по&nbsp;каждой привычке', l: 'Неделя и&nbsp;серии дней подряд' },
    finance: { s: 'Сколько осталось в&nbsp;бюджете', m: 'Потрачено, бюджет и&nbsp;остаток', l: 'Остаток и&nbsp;траты по&nbsp;категориям' },
  };
  const DEMO_TAB = { tasks: 'tasks', habits: 'habits', finance: 'budget' };
  function update() {
    const { kind, size } = widget.dataset;
    widget.className = widget.className.replace(/widget--\w/, 'widget--' + size);
    panel.setAttribute('aria-labelledby', `kind-${kind} size-${size}`);
    openDemo.dataset.openDemo = widget.dataset.openDemo = DEMO_TAB[kind];
    widget.classList.remove('is-entering'); void widget.offsetWidth; widget.classList.add('is-entering');
    render(widget);
    about.innerHTML = ABOUT[kind][size];
  }
  function seg(list, key) {
    const tabs = $$('[role="tab"]', list);
    const pill = list.querySelector('.seg__pill');
    let current = tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
    const place = () => {
      pill.style.setProperty('--x', tabs[current].offsetLeft + 'px');
      pill.style.setProperty('--w', tabs[current].offsetWidth + 'px');
    };
    const select = (i, focus) => {
      if (focus) tabs[i].focus();
      if (i === current) return;
      current = i;
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      widget.dataset[key] = tabs[i].dataset.pick;
      place();
      update();
    };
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
  }
  $$('[data-seg]', document.querySelector('.sizes')).forEach(list => seg(list, list.dataset.seg));
})();
