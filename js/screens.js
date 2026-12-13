/* Shared live screens (plan 4.1): streak and plural from demo.js, notes folders and the
   focus timer from archive/v12/js/site.js, and the contents of the categories previews. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  T.streak = h => { const days = [...h.week, h.today ? 1 : 0]; let i = days.length - 1, n = 0; if (!days[i]) i--; while (i >= 0 && days[i]) { n++; i--; } return n; };
  T.plural = n => (n % 10 === 1 && n % 100 !== 11) ? 'день' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'дня' : 'дней';

  T.notesFilter = root => {
    const folders = $$('[data-folder]', root);
    folders.forEach(f => f.addEventListener('click', () => {
      folders.forEach(x => x.setAttribute('aria-pressed', String(x === f)));
      $$('.nt-list li', root).forEach(li => { li.hidden = f.dataset.folder !== 'all' && li.dataset.f !== f.dataset.folder; });
    }));
  };

  /* a real 25-minute timer */
  T.focusTimer = fx => {
    const fxTime = $('[data-focus-time]', fx), fxState = $('[data-focus-state]', fx), fxBtn = $('[data-focus-toggle]', fx), fxRing = $('.fx-fg', fx);
    fxState.setAttribute('aria-live', 'polite');
    let fxLeft = 1500, fxRun = 0;
    const fxDraw = () => {
      fxTime.textContent = String(Math.floor(fxLeft / 60)).padStart(2, '0') + ':' + String(fxLeft % 60).padStart(2, '0');
      fxRing.style.setProperty('--off', ((1 - fxLeft / 1500) * 100).toFixed(2));
    };
    const fxLabel = (run) => {
      $('span', fxBtn).textContent = run ? 'Пауза' : (fxLeft < 1500 ? 'Продолжить' : 'Начать');
      $('use', fxBtn).setAttribute('href', run ? '#i-pause' : '#i-play');
    };
    fxBtn.addEventListener('click', () => {
      if (fxRun) { clearInterval(fxRun); fxRun = 0; fxState.textContent = 'на паузе'; fxLabel(false); return; }
      fxState.textContent = 'идёт фокус'; fxLabel(true);
      fxRun = setInterval(() => {
        fxLeft = Math.max(0, fxLeft - 1); fxDraw();
        if (!fxLeft) {
          clearInterval(fxRun); fxRun = 0; fxState.textContent = 'сессия завершена'; fxLabel(false);
          if (T.celebrate) T.celebrate(fxBtn, { count: 50 });
          T.toast && T.toast('Фокус-сессия завершена. Сделайте перерыв.');
        }
      }, 1000);
    });
    $('[data-focus-reset]', fx).addEventListener('click', () => {
      clearInterval(fxRun); fxRun = 0; fxLeft = 1500; fxDraw(); fxState.textContent = 'готово к старту'; fxLabel(false);
    });
    fxDraw();
  };

  /* ---------- categories previews ---------- */
  function tasksPreview(panel) {
    const list = $('.dp-tasks', panel), progress = $('[data-progress]', panel), meter = $('.meter i', panel);
    const tasks = [
      { title: 'Собрать презентацию', done: false, meta: 'Работа · 10:00' },
      { title: 'Обсудить новый проект', done: false, meta: 'Команда · 13:30' },
      { title: 'Прочитать 10 страниц', done: true, meta: 'Привычка' },
    ];
    const update = () => {
      const n = tasks.filter(t => t.done).length;
      progress.textContent = n + ' из ' + tasks.length + ' готово';
      meter.style.width = n / tasks.length * 100 + '%';
    };
    tasks.forEach(task => {
      const li = T.taskRow(task.title, task.done, task.meta);
      const btn = $('.check', li);
      btn.addEventListener('click', () => {
        task.done = !task.done;
        li.classList.toggle('done', task.done); btn.setAttribute('aria-pressed', String(task.done));
        update();
        if (task.done) { T.pop(btn); if (T.celebrate) T.celebrate(btn, { count: 26 }); }
      });
      list.append(li);
    });
    update();
  }

  /* rolling week ending today, own state, not shared with the demo */
  function habitsPreview(grid) {
    const DAYS = ['П', 'С', 'В', 'П', 'В', 'С', 'Ч'];
    const habits = [
      { name: 'Прочитать 10 страниц', week: [1, 1, 1, 1, 1, 1], today: false },
      { name: 'Выйти на прогулку', week: [1, 1, 1, 1, 1, 0], today: false },
      { name: 'Выпить стакан воды', week: [1, 1, 1, 1, 0, 0], today: true },
    ];
    const caption = h => { const s = T.streak(h); return s ? 'серия ' + s + ' ' + T.plural(s) : 'начните серию сегодня'; };
    const head = document.createElement('div'); head.className = 'dh-row head'; head.setAttribute('aria-hidden', 'true');
    head.innerHTML = '<span></span>' + DAYS.map(d => `<span>${d}</span>`).join('');
    grid.append(head);
    habits.forEach(h => {
      const row = document.createElement('div'); row.className = 'dh-row';
      const name = document.createElement('span'); name.className = 'dh-name';
      name.innerHTML = '<span></span><small></small>';
      name.firstChild.textContent = h.name;
      name.lastChild.textContent = caption(h);
      row.append(name);
      h.week.forEach(on => { const i = document.createElement('i'); if (on) i.className = 'on'; row.append(i); });
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hg-today';
      b.setAttribute('aria-pressed', String(h.today));
      b.innerHTML = '<span class="sr-only"></span>'; b.firstChild.textContent = 'Отметить сегодня: ' + h.name;
      b.addEventListener('click', () => {
        h.today = !h.today; b.setAttribute('aria-pressed', String(h.today));
        name.lastChild.textContent = caption(h);
        if (h.today && T.celebrate) T.celebrate(b, { count: 24 });
        if (h.today && habits.every(x => x.today)) T.toast && T.toast('Все привычки на сегодня отмечены.');
      });
      row.append(b);
      grid.append(row);
    });
  }

  /* after all deferred scripts: T.taskRow and T.pop come from demo.js */
  document.addEventListener('DOMContentLoaded', () => {
    const panel = n => document.getElementById('categories-preview-' + n);
    if (!panel(1)) return;
    if (T.taskRow) tasksPreview(panel(1));
    habitsPreview($('.dh-grid', panel(2)));
    T.notesFilter(panel(5));
    T.focusTimer($('[data-focus]', panel(6)));
  });
})();
