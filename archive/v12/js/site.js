/* Page behaviour for v12. No animation library: one rAF-throttled scroll loop
   drives the navigation, the product film and the statement; everything else
   is events, IntersectionObserver and CSS transitions. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = () => root.classList.contains('motion') && !reduced.matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const days = n => (n % 10 === 1 && n % 100 !== 11) ? 'день' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'дня' : 'дней';
  const marks = n => (n % 10 === 1 && n % 100 !== 11) ? 'отметка' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'отметки' : 'отметок';
  const celebrate = (el, o) => T.celebrate && T.celebrate(el, o);
  const toast = t => T.toast && T.toast(t);

  /* ---------- navigation ---------- */
  const nav = $('[data-nav]');
  let lastY = scrollY;
  let navHold = 0;   // an anchor jump scrolls down; keep the nav visible meanwhile
  function navUpdate(y) {
    nav.classList.toggle('is-scrolled', y > 12);
    if (y > lastY + 6 && y > 480 && performance.now() > navHold && !nav.contains(document.activeElement)) nav.classList.add('is-hidden');
    else if (y < lastY - 6 || y < 480) nav.classList.remove('is-hidden');
    lastY = y;
  }
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  nav.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) navHold = performance.now() + 1400; });
  const navLinks = $$('.nav-links a');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const navIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => {
        if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navIO.observe(s));

  /* ---------- reveal ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  $$('[data-reveal]').forEach(el => revealIO.observe(el));

  /* ---------- 3. product film ---------- */
  const film = $('[data-film]');
  const stage = $('.film-stage', film), head = $('.film-head', film), fw = $('[data-fw]', film);
  const caps = $$('.cap', film), scenes = $$('.scene', film), mods = $$('.win-side li', film);
  const clock = $('[data-clock]', film), place = $('[data-win-place]', film);
  const TIMES = [480, 670, 1110, 1290], END = 1320, START = 480;
  const PLACES = ['Сегодня', 'Фокус', 'Привычки', 'Итоги'];
  let ch = -1, shown = TIMES[0], clockRaf = 0;
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');

  function fit() {
    const cs = getComputedStyle(stage), fcs = getComputedStyle(fw);
    const ww = parseFloat(fcs.getPropertyValue('--ww')), wh = parseFloat(fcs.getPropertyValue('--wh'));
    const availW = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const availH = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - head.offsetHeight - parseFloat(cs.rowGap || 0);
    fw.style.setProperty('--s', clamp(Math.min(availW / ww, availH / wh), .4, 1).toFixed(4));
  }
  function runClock(to) {
    cancelAnimationFrame(clockRaf);
    if (!motion()) { shown = to; clock.textContent = hhmm(to); return; }
    const from = shown, t0 = performance.now(), dur = 700;
    const step = now => {
      const k = clamp((now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      shown = from + (to - from) * e;
      clock.textContent = hhmm(Math.round(shown / 5) * 5);
      if (k < 1) clockRaf = requestAnimationFrame(step); else clock.textContent = hhmm(to);
    };
    clockRaf = requestAnimationFrame(step);
  }
  function setChapter(i) {
    if (i === ch) return;
    ch = i; film.dataset.ch = i;
    caps.forEach((c, k) => c.classList.toggle('is-on', k === i));
    scenes.forEach((s, k) => {
      const was = s.classList.contains('is-on');
      s.classList.toggle('is-on', k === i); s.inert = k !== i;
      // the outgoing scene keeps rendering for its fade, then is skipped entirely
      if (was && k !== i) { s.classList.add('is-leaving'); clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('is-leaving'), 700); }
    });
    mods.forEach(m => m.classList.toggle('on', (m.dataset.mod || '').split(' ').includes(String(i))));
    place.textContent = PLACES[i];
    runClock(TIMES[i]);
  }
  function filmUpdate() {
    const r = film.getBoundingClientRect();
    const total = film.offsetHeight - innerHeight;
    const p = clamp(-r.top / total);
    film.classList.toggle('is-live', r.top < -20);
    const i = Math.min(3, Math.floor(p * 4));
    setChapter(i);
    // the sun moves continuously between chapter times
    const local = clamp(p * 4 - i), next = i < 3 ? TIMES[i + 1] : END;
    const minutes = TIMES[i] + (next - TIMES[i]) * local;
    stage.style.setProperty('--day', ((minutes - START) / (END - START)).toFixed(4));
  }
  setChapter(0);

  // hero chip: a real 25-minute countdown while the hero is on screen
  const chipT = $('[data-chip-timer]'), chipRing = $('.fl-ring-fg');
  const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  let chipLeft = 25 * 60 - 1;
  if (chipT && chipRing) setInterval(() => {
    if (document.hidden || film.classList.contains('is-live') || scrollY > innerHeight) return;
    chipLeft = chipLeft > 0 ? chipLeft - 1 : 25 * 60;
    chipT.textContent = mmss(chipLeft);
    chipRing.style.setProperty('--off', ((1 - chipLeft / 1500) * 100).toFixed(2));
  }, 1000);

  /* ---------- 4. statement: words light up with scroll ---------- */
  const st = $('[data-words]');
  const words = [];
  (function split(node) {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (!part.trim()) { frag.append(part); return; }
          const w = document.createElement('span'); w.className = 'w'; w.textContent = part; words.push(w); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) split(n);
    });
  })(st);
  function wordsUpdate() {
    if (!motion()) { words.forEach(w => w.classList.add('is-lit')); return; }
    const r = st.getBoundingClientRect();
    const p = clamp((innerHeight * .88 - r.top) / (r.height + innerHeight * .3));
    const n = Math.round(p * words.length);
    words.forEach((w, k) => w.classList.toggle('is-lit', k < n));
  }

  /* ---------- one scroll loop ---------- */
  let near = { film: true, words: false }, ticking = false;
  new IntersectionObserver(es => es.forEach(e => { near[e.target === film ? 'film' : 'words'] = e.isIntersecting; }), { rootMargin: '200px 0px' })
    .observe(film);
  new IntersectionObserver(es => es.forEach(e => { near.words = e.isIntersecting; if (e.isIntersecting) wordsUpdate(); }), { rootMargin: '100px 0px' }).observe(st);
  function frame() {
    ticking = false;
    navUpdate(scrollY);
    if (near.film) filmUpdate();
    if (near.words) wordsUpdate();
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', () => { fit(); frame(); });
  fit(); frame(); wordsUpdate();
  if (document.fonts) document.fonts.ready.then(() => { fit(); frame(); });

  /* ---------- 5. day sheet ---------- */
  const sheet = $('[data-sheet]');
  const sheetTasks = $$('.task', sheet);
  const sDone = $('[data-sheet-done]', sheet), sMeter = $('[data-sheet-meter]', sheet), sLive = $('[data-sheet-live]', sheet);
  function sheetSync() {
    const n = sheetTasks.filter(t => t.classList.contains('done')).length;
    sDone.textContent = n;
    sMeter.style.setProperty('--p', (n / sheetTasks.length * 100) + '%');
    return n;
  }
  sheetTasks.forEach(li => {
    const btn = $('.check', li), title = $('.t-title', li).textContent;
    btn.addEventListener('click', () => {
      const on = !li.classList.contains('done');
      li.classList.toggle('done', on); btn.setAttribute('aria-pressed', String(on));
      const n = sheetSync();
      if (on) {
        T.pop && T.pop(btn);
        if (n === sheetTasks.length) { celebrate(btn, { count: 70 }); toast('Все дела на сегодня готовы. Время для себя.'); }
        else celebrate(btn, { count: 22 });
        sLive.textContent = 'Готово: ' + title + '. ' + n + ' из ' + sheetTasks.length;
      } else sLive.textContent = 'Отметка снята: ' + title;
    });
  });

  /* ---------- 6. habits ---------- */
  const HABITS = [
    { name: 'Прочитать 10 страниц', week: [1, 1, 1, 1, 1, 1], today: false, main: true },
    { name: 'Выйти на прогулку', week: [1, 1, 1, 1, 1, 0], today: false },
    { name: 'Выпить стакан воды', week: [1, 1, 1, 1, 0, 0], today: true },
  ];
  const streakOf = h => { const d = [...h.week, h.today ? 1 : 0]; let i = d.length - 1, n = 0; if (!d[i]) i--; while (i >= 0 && d[i]) { n++; i--; } return n; };
  const streakText = n => n ? 'серия ' + n + ' ' + days(n) : 'начните серию сегодня';

  // 24 weeks x 7 days of the reading habit; columns are weeks, today is Thursday of the last one
  const yearEl = $('[data-year]'), yearCount = $('[data-year-count]'), yearWord = $('[data-year-word]');
  const WEEKS = 24, TODAY = (WEEKS - 1) * 7 + 3;
  const cells = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let k = 0; k < WEEKS * 7; k++) {
    const i = document.createElement('i');
    if (k > TODAY) i.className = 'fut';
    else if (k === TODAY) i.className = 'today';
    else if (k >= TODAY - 6) i.className = 'on';          // the current six-day streak
    else if (k === TODAY - 7) i.className = '';            // the gap before it
    else if (rnd() < .74) i.className = 'on';
    cells.push(i); yearEl.append(i);
  }
  const yearSync = () => { const n = cells.filter(c => c.classList.contains('on')).length; yearCount.textContent = n; yearWord.textContent = marks(n); };
  yearSync();

  const streakNum = $('[data-streak]'), streakTxt = $('[data-streak-text]'), hLive = $('[data-habit-live]');
  const weekEl = $('[data-week]');
  const headRow = document.createElement('div'); headRow.className = 'wk-row wk-head'; headRow.setAttribute('aria-hidden', 'true');
  headRow.innerHTML = '<span></span>' + ['П', 'С', 'В', 'П', 'В', 'С', 'Ч'].map(d => `<span>${d}</span>`).join('');
  weekEl.append(headRow);
  HABITS.forEach(h => {
    const row = document.createElement('div'); row.className = 'wk-row';
    const name = document.createElement('span'); name.className = 'wk-name';
    name.innerHTML = '<span></span><small></small>'; name.firstChild.textContent = h.name; name.lastChild.textContent = streakText(streakOf(h));
    row.append(name);
    h.week.forEach(on => { const i = document.createElement('i'); if (on) i.className = 'on'; row.append(i); });
    const b = document.createElement('button'); b.type = 'button'; b.className = 'wk-today'; b.setAttribute('aria-pressed', String(h.today));
    b.innerHTML = '<svg aria-hidden="true"><use href="#i-check"/></svg><span class="sr-only"></span>';
    $('.sr-only', b).textContent = 'Отметить сегодня: ' + h.name;
    b.addEventListener('click', () => {
      h.today = !h.today; b.setAttribute('aria-pressed', String(h.today));
      const s = streakOf(h); name.lastChild.textContent = streakText(s);
      if (h.main) {
        cells[TODAY].classList.toggle('on', h.today); yearSync();
        streakNum.textContent = s || 0; streakTxt.textContent = s + ' ' + days(s) + ' подряд';
        if (motion()) { streakNum.classList.remove('is-bump'); void streakNum.offsetWidth; streakNum.classList.add('is-bump'); }
      }
      if (h.today) { celebrate(b, { count: 26 }); hLive.textContent = h.name + ': готово, ' + streakText(s); }
      else hLive.textContent = h.name + ': отметка снята';
      if (h.today && HABITS.every(x => x.today)) toast('Все привычки на сегодня отмечены.');
    });
    row.append(b);
    weekEl.append(row);
  });

  /* ---------- 7. index with previews ---------- */
  const ixBtns = $$('.ix-btn');
  const pvBox = $('[data-previews]');
  const pvs = ixBtns.map(b => $('#' + b.getAttribute('aria-controls')));
  const small = matchMedia('(max-width: 960px)');
  let ix = 0;
  function placePreviews() {
    pvs.forEach((pv, k) => {
      const slot = $('.ix-slot', ixBtns[k].parentNode);
      if (small.matches) slot.append(pv); else pvBox.append(pv);
    });
  }
  function showIx(i, toggle) {
    const closing = toggle && small.matches && i === ix && ixBtns[i].getAttribute('aria-expanded') === 'true';
    ix = i;
    ixBtns.forEach((b, k) => {
      const on = k === i && !closing;
      b.setAttribute('aria-expanded', String(on));
      pvs[k].hidden = !on; pvs[k].classList.toggle('is-on', on);
    });
  }
  ixBtns.forEach((b, i) => {
    b.addEventListener('click', () => showIx(i, true));
    let t = 0;
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !small.matches) { clearTimeout(t); t = setTimeout(() => showIx(i), 140); } });
    b.addEventListener('pointerleave', () => clearTimeout(t));
  });
  placePreviews();
  small.addEventListener('change', placePreviews);

  // notes folders
  const folders = $$('[data-folder]');
  folders.forEach(f => f.addEventListener('click', () => {
    folders.forEach(x => x.setAttribute('aria-pressed', String(x === f)));
    $$('.nt-list li').forEach(li => { li.hidden = f.dataset.folder !== 'all' && li.dataset.f !== f.dataset.folder; });
  }));

  // focus session: a real 25-minute timer
  const fx = $('[data-focus]');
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
      if (!fxLeft) { clearInterval(fxRun); fxRun = 0; fxState.textContent = 'сессия завершена'; fxLabel(false); celebrate(fxBtn, { count: 50 }); toast('Фокус-сессия завершена. Сделайте перерыв.'); }
    }, 1000);
  });
  $('[data-focus-reset]', fx).addEventListener('click', () => {
    clearInterval(fxRun); fxRun = 0; fxLeft = 1500; fxDraw(); fxState.textContent = 'готово к старту'; fxLabel(false);
  });
  fxDraw();

  /* ---------- 8. first task, written as a sentence ---------- */
  const form = $('#first-task');
  const input = $('#first-task-title', form), err = $('#first-task-error', form), list = $('[data-first-list]', form);
  const WHEN = { morning: 'утром', day: 'днём', evening: 'вечером' };
  let added = 0;
  const setErr = t => { err.textContent = t; if (t) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); };
  input.addEventListener('input', () => { if (err.textContent) setErr(''); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim().replace(/\s+/g, ' ');
    if (v.length < 2) { setErr('Напишите, что нужно сделать.'); input.focus(); return; }
    if (added >= 5) { setErr('В демо можно добавить до пяти дел. Откройте демо, чтобы отметить их.'); return; }
    setErr(''); added++;
    const when = WHEN[new FormData(form).get('when')] || 'утром';
    const title = v.charAt(0).toUpperCase() + v.slice(1);
    const li = document.createElement('li');
    li.innerHTML = '<svg aria-hidden="true"><use href="#i-check"/></svg><span></span><small></small>';
    li.children[1].textContent = title; li.children[2].textContent = 'Завтра ' + when;
    list.prepend(li);
    if (T.addDemoTask) T.addDemoTask(title, 'Завтра · ' + when);
    celebrate($('button[type=submit]', form), { count: 44 });
    toast('Первый шаг сделан: «' + title + '» — в плане на завтра.');
    input.value = '';
  });
})();
