/* Demo window. Tick or add a task here and every widget on the page redraws
   (events tododay:tasks and tododay:habits). Logic ported from the v10 demo dialog: tasks (add, complete, reset),
   habits (now a week grid with today's mark and streaks) and the budget summary.
   All state is local to the open page. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Shared task row, same markup as the static rows on the page. */
  T.taskRow = (title, done = false, meta = '') => {
    const li = document.createElement('li');
    li.className = 'task' + (done ? ' done' : '');
    li.innerHTML = '<button class="check" type="button"><svg aria-hidden="true"><use href="#i-check"/></svg><span class="sr-only"></span></button><div class="t-body"><span class="t-title"></span></div>';
    $('.sr-only', li).textContent = 'Отметить: ' + title;
    $('.t-title', li).textContent = title;
    $('.check', li).setAttribute('aria-pressed', String(done));
    if (meta) { const m = document.createElement('span'); m.className = 't-meta'; m.textContent = meta; $('.t-body', li).append(m); }
    return li;
  };
  T.pop = el => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };

  const dialog = $('#demo');
  if (!dialog || typeof dialog.showModal !== 'function') {
    document.documentElement.classList.add('no-demo');
    $$('button[data-open-demo]').forEach(button => { button.disabled = true; });
    return;
  }
  let opener = null;

  /* ---------- open / close: same path in and out ---------- */
  function open(from) {
    if (dialog.open) return;
    opener = from || document.activeElement;
    dialog.classList.remove('is-closing');
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    moveSeg(current, true);
    $('[data-close-demo]', dialog).focus();
  }
  function close() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    let timeout;
    const done = event => {
      if (event && (event.target !== dialog || event.animationName !== 'sheet-out')) return;
      clearTimeout(timeout);
      dialog.removeEventListener('animationend', done);
      dialog.classList.remove('is-closing');
      dialog.close();
    };
    if (reduced.matches || !document.documentElement.classList.contains('motion')) { done(); return; }
    dialog.classList.add('is-closing');
    dialog.addEventListener('animationend', done);
    timeout = setTimeout(done, 400);
  }
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  });
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); }); // Escape
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  $$('[data-close-demo]', dialog).forEach(b => b.addEventListener('click', close));
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open-demo]');
    if (!b) return;
    e.preventDefault();
    const tab = { tasks: 0, habits: 1, budget: 2 }[b.dataset.openDemo];
    if (tab !== undefined) select(tab);
    open(b);
  });
  /* Keep Tab inside the sheet (the modal already makes the page inert; this also
     stops focus escaping to the browser chrome). */
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('button, input, [tabindex="0"], a[href]', dialog).filter(el => !el.disabled && el.offsetParent !== null && !el.closest('[hidden]'));
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- tabs: segmented control with a spring-driven pill ---------- */
  const tabs = $$('[role=tab]', dialog);
  const seg = $('.seg-pill', dialog);
  const segSpring = window.Spring ? new Spring(0, { response: .32, onUpdate: v => { seg.style.transform = `translateX(${v * 100}%)`; } }) : null;
  let current = 0;
  function moveSeg(i, instant) {
    if (!segSpring || instant || reduced.matches) { segSpring ? segSpring.set(i) : (seg.style.transform = `translateX(${i * 100}%)`); return; }
    segSpring.to(i);
  }
  function select(i, focus) {
    current = i;
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    moveSeg(i);
    if (focus) tabs[i].focus();
    if (tabs[i].id === 'tab-budget') animateBudget();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', e => {
      let n = i;
      if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') n = (i + tabs.length - 1) % tabs.length;
      else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = tabs.length - 1; else return;
      e.preventDefault(); select(n, true);
    });
  });

  /* ---------- tasks ---------- */
  const list = $('#demo-task-list'), progress = $('#demo-progress'), meter = $('#demo-meter');
  const announce = t => { $('#demo-announcement').textContent = t; };
  let tasks = [];
  function update() {
    const n = tasks.filter(t => t.done).length;
    progress.textContent = n + ' из ' + tasks.length + ' готово';
    meter.style.width = (tasks.length ? n / tasks.length * 100 : 0) + '%';
    document.dispatchEvent(new CustomEvent('tododay:tasks', { detail: tasks }));
  }
  T.tasks = () => tasks;
  function render(newIndex = -1) {
    list.replaceChildren();
    tasks.forEach((task, i) => {
      const li = T.taskRow(task.title, task.done, task.meta);
      if (i === newIndex) li.classList.add('is-new');
      const btn = $('.check', li);
      btn.addEventListener('click', () => {
        task.done = !task.done;
        li.classList.toggle('done', task.done); btn.setAttribute('aria-pressed', String(task.done));
        update();
        if (task.done) {
          T.pop(btn);
          const all = tasks.every(t => t.done);
          if (T.celebrate) T.celebrate(btn, { count: all ? 70 : 26 });
          if (all) { T.toast && T.toast('Все дела на сегодня готовы. Время для себя.'); announce('Все дела готовы'); }
          else announce('Готово: ' + task.title);
        } else announce('Отметка снята: ' + task.title);
      });
      list.append(li);
    });
    update();
  }
  function reset() {
    tasks = [
      { title: 'Прочитать 10 страниц', done: true, meta: 'Привычка · 08:30' },
      { title: 'Сверить смету', done: false, meta: 'Работа · 10:00' },
      { title: 'Обсудить план', done: false, meta: 'Команда · 13:30' },
      { title: 'Купить продукты', done: false, meta: 'Дом · 18:00' },
      { title: 'Позвонить маме', done: false, meta: 'Семья · 20:00' }];
    render();
    $('#new-task').value = '';
    $('#new-task').removeAttribute('aria-invalid');
    $('#add-error').textContent = '';
    $('#try-error').textContent = '';
    resetHabits();
    select(0);
  }
  const limit = 12;
  T.addDemoTask = (title, meta) => {
    if (tasks.length >= limit) return false;
    tasks.unshift({ title, done: false, meta, first: true });
    render(0);
    return true;
  };

  $('#try-task').addEventListener('submit', event => {
    event.preventDefault();
    const input = $('#first-task');
    const title = input.value.trim();
    if (title && !T.addDemoTask(title, 'Сегодня')) {
      $('#try-error').textContent = 'В демо уже 12 дел. Очистите поле, откройте демо и нажмите «Начать заново».';
      input.focus();
      return;
    }
    input.value = '';
    $('#try-error').textContent = '';
    select(0);
    open(event.submitter || input);
    $('.demo-body').scrollTop = 0;
    if (title) announce('Добавлено дело: ' + title);
  });
  $('#first-task').addEventListener('input', () => { $('#try-error').textContent = ''; });

  $('#add-task').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#new-task'), err = $('#add-error'), title = input.value.trim();
    if (!title) { err.textContent = 'Напишите, что нужно сделать.'; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
    if (tasks.length >= limit) { err.textContent = 'В демо помещается 12 дел. Нажмите «Начать заново», чтобы освободить место.'; return; }
    err.textContent = ''; input.removeAttribute('aria-invalid');
    tasks.push({ title, done: false, meta: 'Сегодня' });
    render(tasks.length - 1);
    const btn = $('#add-task button');
    if (T.celebrate) T.celebrate(btn, { count: 40 });
    T.toast && T.toast('«' + title + '» — в плане на сегодня.');
    input.value = ''; input.focus();
    announce('Добавлено дело: ' + title);
  });
  $('#new-task').addEventListener('input', () => { $('#add-error').textContent = ''; $('#new-task').removeAttribute('aria-invalid'); });
  $('#reset-demo').addEventListener('click', () => { reset(); announce('Демо начато заново'); });

  /* The demo and the widgets show the same seven days ending today. */
  const dates = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' });
  function setWeek(today) {
    T.today = today;
    T.week = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + index);
      return 'ВПВСЧПС'[date.getDay()];
    });
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
    $('#habit-week').textContent = dates.formatRange
      ? dates.formatRange(start, today)
      : dates.format(start) + ' – ' + dates.format(today);
  }
  setWeek(new Date());
  const HABITS = [
    { name: 'Прочитать 10 страниц', week: [1, 1, 1, 1, 1, 1], today: false },
    { name: 'Выйти на прогулку', week: [1, 1, 1, 1, 1, 0], today: false },
    { name: 'Выпить стакан воды', week: [1, 1, 1, 1, 0, 0], today: true },
  ];
  let habits = [];
  const grid = $('#demo-habits');
  const streak = T.streak || (h => { const days = [...h.week, h.today ? 1 : 0]; let i = days.length - 1, n = 0; if (!days[i]) i--; while (i >= 0 && days[i]) { n++; i--; } return n; });
  const plural = T.plural || (n => (n % 10 === 1 && n % 100 !== 11) ? 'день' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'дня' : 'дней');
  function renderHabits() {
    grid.replaceChildren();
    const head = document.createElement('div'); head.className = 'dh-row head'; head.setAttribute('aria-hidden', 'true');
    head.innerHTML = '<span></span>' + T.week.map(d => `<span>${d}</span>`).join('');
    grid.append(head);
    habits.forEach(h => {
      const row = document.createElement('div'); row.className = 'dh-row';
      const name = document.createElement('span'); name.className = 'dh-name';
      name.innerHTML = '<span></span><small></small>';
      name.firstChild.textContent = h.name;
      const s = streak(h); name.lastChild.textContent = s ? 'серия ' + s + ' ' + plural(s) : 'начните серию сегодня';
      row.append(name);
      h.week.forEach(on => { const i = document.createElement('i'); if (on) i.className = 'on'; row.append(i); });
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hg-today';
      b.setAttribute('aria-pressed', String(h.today));
      b.innerHTML = '<span class="sr-only"></span>'; b.firstChild.textContent = 'Отметить сегодня: ' + h.name;
      b.addEventListener('click', () => {
        h.today = !h.today; b.setAttribute('aria-pressed', String(h.today));
        const s2 = streak(h); name.lastChild.textContent = s2 ? 'серия ' + s2 + ' ' + plural(s2) : 'начните серию сегодня';
        if (h.today) { if (T.celebrate) T.celebrate(b, { count: 24 }); announce(h.name + ' — готово, серия ' + s2 + ' ' + plural(s2)); }
        else announce(h.name + ' — отметка снята');
        if (h.today && habits.every(x => x.today)) T.toast && T.toast('Все привычки на сегодня отмечены.');
        habitsChanged();
      });
      row.append(b);
      grid.append(row);
    });
  }
  /* the home-screen widgets listen for this, as they do for tododay:tasks */
  const habitsChanged = () => document.dispatchEvent(new CustomEvent('tododay:habits', { detail: habits }));
  function resetHabits() { habits = HABITS.map(h => ({ ...h, week: [...h.week] })); renderHabits(); habitsChanged(); }
  T.habits = () => habits;

  /* ---------- budget ---------- */
  function animateBudget() {
    const fg = $('.db-fg', dialog);
    if (reduced.matches) return;
    fg.classList.add('is-reset'); void fg.getBoundingClientRect();
    requestAnimationFrame(() => fg.classList.remove('is-reset'));
  }

  const calendarDay = date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  function refreshDay() {
    const now = new Date();
    const elapsed = calendarDay(now) - calendarDay(T.today);
    if (!elapsed) return;
    if (elapsed > 0) {
      for (const habit of habits) {
        const missed = Array(Math.min(elapsed - 1, 6)).fill(0);
        habit.week = [...habit.week, Number(habit.today), ...missed].slice(-6);
        habit.today = false;
      }
    }
    setWeek(now);
    renderHabits();
    document.dispatchEvent(new CustomEvent('tododay:date'));
  }
  document.addEventListener('visibilitychange', refreshDay);
  window.addEventListener('focus', refreshDay);
  dialog.addEventListener('beforetoggle', refreshDay);
  reset();
  $('#try-task').hidden = false;
  $('.final__text').hidden = false;
  $('.final__fallback').hidden = true;
  T.openDemo = open; T.closeDemo = close;
})();
