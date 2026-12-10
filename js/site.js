/* Page interactions that work without GSAP: navigation, hero product UI,
   bento widgets, walkthrough, first-task form, FAQ and reveal-on-scroll. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motion = () => !reduced.matches;

  /* ---------- navigation ---------- */
  const navWrap = $('.nav-wrap'), links = $('.nav-links'), pill = $('.nav-pill');
  const navLinks = $$('a', links);
  const px = new Spring(0, { response: .34, onUpdate: v => { pill.style.transform = `translateX(${v}px)`; } });
  const pw = new Spring(0, { response: .34, onUpdate: v => { pill.style.width = v + 'px'; } });
  let activeLink = null, hovering = null;
  function pillTo(a, instant) {
    if (!a) { pill.style.opacity = 0; return; }
    const wasHidden = pill.style.opacity !== '1';
    pill.style.opacity = 1;
    if (instant || wasHidden || reduced.matches) { px.set(a.offsetLeft); pw.set(a.offsetWidth); }
    else { px.to(a.offsetLeft); pw.to(a.offsetWidth); }
  }
  navLinks.forEach(a => {
    a.addEventListener('pointerenter', () => { hovering = a; pillTo(a); });
    a.addEventListener('focus', () => { hovering = a; pillTo(a); });
  });
  links.addEventListener('pointerleave', () => { hovering = null; pillTo(activeLink); });
  links.addEventListener('focusout', () => { hovering = null; pillTo(activeLink); });

  // Active section follows reading position.
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const a = navLinks.find(l => l.getAttribute('href') === '#' + en.target.id);
      if (en.isIntersecting) {
        navLinks.forEach(l => l.removeAttribute('aria-current'));
        a.setAttribute('aria-current', 'true'); activeLink = a;
      } else if (a === activeLink) { a.removeAttribute('aria-current'); activeLink = null; }
    });
    if (!hovering) pillTo(activeLink);
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));

  // Compact after the first screen; hide while reading down, return on the way up.
  let lastY = scrollY, ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, dy = y - lastY;
    navWrap.classList.toggle('is-scrolled', y > 24);
    const focusInside = navWrap.contains(document.activeElement);
    if (y > innerHeight * .9 && dy > 6 && !focusInside) navWrap.classList.add('is-hidden');
    else if (dy < -6 || y < innerHeight * .5) navWrap.classList.remove('is-hidden');
    if (Math.abs(dy) > 6) lastY = y;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  navWrap.addEventListener('focusin', () => navWrap.classList.remove('is-hidden'));
  onScroll();

  /* ---------- buttons: press on pointerdown, spring magnet on fine pointers ---------- */
  $$('.btn').forEach(b => {
    b.addEventListener('pointerdown', () => b.classList.add('is-pressed'));
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(t => b.addEventListener(t, () => b.classList.remove('is-pressed')));
  });
  if (fine.matches) {
    $$('.btn-dusk:not(.btn-sm), .btn-light').forEach(b => {
      const sx = new Spring(0, { response: .4, onUpdate: v => b.style.setProperty('--mx', v.toFixed(2) + 'px') });
      const sy = new Spring(0, { response: .4, onUpdate: v => b.style.setProperty('--my', v.toFixed(2) + 'px') });
      b.addEventListener('pointermove', e => {
        if (!motion()) return;
        const r = b.getBoundingClientRect();
        sx.to(Math.max(-8, Math.min(8, (e.clientX - r.left - r.width / 2) * .18)));
        sy.to(Math.max(-6, Math.min(6, (e.clientY - r.top - r.height / 2) * .3)));
      });
      b.addEventListener('pointerleave', () => { sx.to(0); sy.to(0); });
    });
  }

  /* ---------- hero: tickable phone, live focus chip, depth on pointer ---------- */
  const today = $('[data-today]');
  const heroItems = $$('.task', today);
  const doneEl = $('[data-done]', today), totalEl = $('[data-total]', today), meterEl = $('[data-meter]', today);
  function syncHero() {
    const shown = heroItems.filter(i => i.offsetParent !== null);
    const n = shown.filter(i => i.classList.contains('done')).length;
    doneEl.textContent = n; totalEl.textContent = shown.length;
    meterEl.style.setProperty('--p', (n / shown.length * 100) + '%');
  }
  function toggleRow(li, on, user) {
    on = on ?? !li.classList.contains('done');
    const btn = $('.check', li);
    li.classList.toggle('done', on); btn.setAttribute('aria-pressed', String(on));
    if (on) T.pop(btn);
    if (on && user && T.celebrate) T.celebrate(btn, { count: 22 });
  }
  heroItems.forEach(li => $('.check', li).addEventListener('click', () => { li.dataset.touched = 1; toggleRow(li, null, true); syncHero(); }));
  addEventListener('resize', syncHero);
  syncHero();
  T.heroAutoplay = () => {
    [0, 1].forEach((i, k) => setTimeout(() => { if (!heroItems[i].dataset.touched) { toggleRow(heroItems[i], true); syncHero(); } }, reduced.matches ? 0 : 1500 + k * 900));
  };
  if (!document.documentElement.classList.contains('js-motion')) T.heroAutoplay();

  // Focus chip counts down in real time while visible.
  const chipTime = $('[data-hero-timer]'), chipRing = $('.chip-focus .ring-fg');
  let chipLeft = 25 * 60, chipVisible = true;
  new IntersectionObserver(e => { chipVisible = e[0].isIntersecting; }).observe($('.hero'));
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  setInterval(() => {
    if (!chipVisible || document.hidden) return;
    chipLeft = chipLeft > 0 ? chipLeft - 1 : 25 * 60;
    chipTime.textContent = fmt(chipLeft);
    chipRing.style.setProperty('--off', ((1 - chipLeft / 1500) * 100).toFixed(2));
  }, 1000);

  // Layers drift with the pointer at different depths (springs, so it never jumps).
  const stage = $('[data-stage]');
  if (stage && fine.matches) {
    const layers = $$('[data-depth]', stage).map(el => {
      const d = parseFloat(el.dataset.depth);
      const x = new Spring(0, { response: .9 }), y = new Spring(0, { response: .9 });
      const apply = () => { el.style.translate = `${x.value.toFixed(2)}px ${y.value.toFixed(2)}px`; };
      x.onUpdate = apply; y.onUpdate = apply;
      return { d, x, y };
    });
    addEventListener('pointermove', e => {
      if (!motion() || scrollY > innerHeight) return;
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      layers.forEach(l => { l.x.to(-nx * 10 * l.d); l.y.to(-ny * 8 * l.d); });
    }, { passive: true });
  }

  /* ---------- bento: three main tasks ---------- */
  const mini = $('[data-mini-tasks]');
  if (mini) {
    const rows = $$('.task', mini), c = $('[data-c]', mini);
    const sync = () => { c.textContent = rows.filter(r => r.classList.contains('done')).length; };
    rows.forEach(li => $('.check', li).addEventListener('click', () => {
      toggleRow(li, null, false); sync();
      const btn = $('.check', li);
      if (li.classList.contains('done') && T.celebrate) T.celebrate(btn, { count: rows.every(r => r.classList.contains('done')) ? 60 : 22 });
      if (rows.every(r => r.classList.contains('done')) && T.toast) T.toast('Три главных дела сделаны.');
    }));
  }

  /* ---------- bento: habits ---------- */
  const habitNote = $('[data-habit-note]');
  $$('[data-habits] .hg-today').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    const name = b.closest('[data-habit]').dataset.habit;
    const row = b.closest('.hg-row'); let n = on ? 1 : 0;
    for (const i of $$('i', row).reverse()) { if (i.classList.contains('on')) n++; else break; }
    habitNote.textContent = on ? `${name}: серия ${n} ${n === 1 ? 'день' : n < 5 ? 'дня' : 'дней'}.` : `${name}: отметка снята.`;
    if (on && T.celebrate) T.celebrate(b, { count: 20 });
  }));

  /* ---------- bento: focus session ---------- */
  const fz = $('[data-focus]');
  if (fz) {
    const time = $('[data-focus-time]', fz), btn = $('[data-focus-toggle]', fz), ring = $('.fz-fg', fz);
    const label = $('span', btn), icon = $('use', btn);
    let left = 1500, timer = 0;
    const draw = () => { time.textContent = fmt(left); ring.style.setProperty('--off', ((1 - left / 1500) * 100).toFixed(2)); };
    const stop = () => { clearInterval(timer); timer = 0; btn.setAttribute('aria-pressed', 'false'); label.textContent = left < 1500 ? 'Продолжить' : 'Начать'; icon.setAttribute('href', '#i-play'); };
    btn.addEventListener('click', () => {
      if (timer) { stop(); return; }
      btn.setAttribute('aria-pressed', 'true'); label.textContent = 'Пауза'; icon.setAttribute('href', '#i-pause');
      timer = setInterval(() => {
        left--; draw();
        if (left <= 0) { stop(); left = 1500; draw(); label.textContent = 'Начать'; T.toast && T.toast('Фокус-сессия завершена. Сделайте паузу.'); }
      }, 1000);
    });
    draw();
  }

  /* ---------- bento: note folders (tabs filter the list) ---------- */
  const ntTabs = $$('[data-note-tabs] [role=tab]'), notes = $$('[data-notes] li');
  function folder(i, focus) {
    ntTabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    const f = ntTabs[i].dataset.folder;
    notes.forEach(n => { n.hidden = f !== 'all' && n.dataset.f !== f; });
    if (focus) ntTabs[i].focus();
  }
  ntTabs.forEach((t, i) => {
    t.addEventListener('click', () => folder(i));
    t.addEventListener('keydown', e => {
      let n = i;
      if (e.key === 'ArrowRight') n = (i + 1) % ntTabs.length; else if (e.key === 'ArrowLeft') n = (i + ntTabs.length - 1) % ntTabs.length; else return;
      e.preventDefault(); folder(n, true);
    });
  });

  /* ---------- walkthrough ---------- */
  const walk = $('.walk');
  const steps = $$('.step', walk), screens = $$('.walk-device .scr', walk);
  // Mobile: every step carries its own small screen (a static copy).
  steps.forEach((s, i) => {
    const shot = document.createElement('div'); shot.className = 'step-shot'; shot.setAttribute('aria-hidden', 'true');
    const scr = screens[i].cloneNode(true); scr.classList.add('is-on');
    $$('[data-typed]', scr).forEach(t => { t.textContent = 'Новое дело'; t.style.color = 'var(--ink-3)'; t.removeAttribute('data-typed'); });
    $$('[data-typed-item]', scr).forEach(t => { t.classList.add('is-in'); t.removeAttribute('data-typed-item'); });
    $$('.caret', scr).forEach(c => c.remove());
    shot.append(scr); s.append(shot);
  });
  const typed = $('[data-typed]', walk), typedItem = $('[data-typed-item]', walk);
  let typeTimer = 0;
  function playTyping() {
    clearInterval(typeTimer);
    const text = 'Позвонить в банк';
    typedItem.classList.remove('is-in');
    if (reduced.matches) { typed.textContent = text; typedItem.classList.add('is-in'); return; }
    let i = 0; typed.textContent = '';
    typeTimer = setInterval(() => {
      typed.textContent = text.slice(0, ++i);
      if (i >= text.length) { clearInterval(typeTimer); setTimeout(() => { typedItem.classList.add('is-in'); typed.textContent = ''; }, 380); }
    }, 70);
  }
  let stepNow = -1;
  function setStep(i) {
    if (i === stepNow) return;
    stepNow = i;
    steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
    screens.forEach((s, k) => s.classList.toggle('is-on', k === i));
    if (i === 0) playTyping();
  }
  // The step crossing the middle of the viewport drives the sticky phone.
  const stepIO = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) setStep(steps.indexOf(en.target)); });
  }, { rootMargin: '-48% 0px -48% 0px' });
  steps.forEach(s => stepIO.observe(s));
  setStep(0);

  /* ---------- first task form ---------- */
  const form = $('#first-task');
  if (form) {
    const input = $('#first-task-title'), err = $('#first-task-error'), submit = $('.ff-submit', form), out = $('.ff-list', form), live = $('#first-task-live');
    const WHEN = { morning: ['Утром', 'завтра утром'], day: ['Днём', 'завтра днём'], evening: ['Вечером', 'завтра вечером'] };
    let added = 0, busy = false;
    const setErr = msg => {
      err.textContent = msg;
      if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', 'first-task-error first-task-hint'); }
      else { input.removeAttribute('aria-invalid'); input.setAttribute('aria-describedby', 'first-task-hint'); }
    };
    input.addEventListener('input', () => { if (err.textContent) setErr(''); });
    form.addEventListener('submit', e => {
      e.preventDefault(); if (busy) return;
      const v = input.value.trim();
      if (v.length < 2) {
        setErr('Напишите, что хотите сделать, хотя бы пару слов.');
        if (window.gsap && motion()) gsap.fromTo(input, { x: 0 }, { keyframes: { x: [0, -6, 6, -3, 0] }, duration: .3, ease: 'none' });
        input.focus(); return;
      }
      if (added >= 5) { setErr('В демо можно добавить до пяти дел.'); return; }
      setErr(''); busy = true; added++;
      const w = WHEN[(form.querySelector('input[name=when]:checked') || {}).value] || WHEN.morning;
      submit.classList.add('is-done');
      const li = T.taskRow(v, false, 'Завтра · ' + w[0].toLowerCase());
      $('.check', li).addEventListener('click', () => toggleRow(li, null, true));
      out.append(li);
      if (window.gsap && motion()) gsap.from(li, { y: 10, opacity: 0, duration: .36, ease: 'power3.out' });
      live.textContent = 'Добавлено дело: ' + v;
      if (T.addDemoTask) T.addDemoTask(v, 'Завтра · ' + w[0].toLowerCase());
      setTimeout(() => {
        toggleRow(li, true);
        if (T.celebrate) T.celebrate($('.check', li), { count: added === 1 ? 64 : 36 });
        T.toast && T.toast(added === 1 ? `Первый шаг сделан: «${v}» — в плане на ${w[1]}.` : `«${v}» — в плане на ${w[1]}.`, 4200);
      }, motion() ? 380 : 0);
      setTimeout(() => { submit.classList.remove('is-done'); input.value = ''; input.focus({ preventScroll: true }); busy = false; }, motion() ? 1800 : 300);
    });
  }

  /* ---------- FAQ: smooth open/close; plain <details> without JS ---------- */
  $$('.faq-list details').forEach(d => {
    const sum = $('summary', d);
    sum.addEventListener('click', e => {
      if (!document.documentElement.classList.contains('js-motion')) return;
      e.preventDefault();
      if (d.open) {
        d.classList.remove('is-open');
        setTimeout(() => { if (!d.classList.contains('is-open')) d.open = false; }, 420);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
      }
    });
  });

  /* ---------- reveal on scroll ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, sib = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
      el.style.setProperty('--delay', Math.min(sib.indexOf(el), 5) * 70 + 'ms');
      el.classList.add('is-in'); revealIO.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach(el => revealIO.observe(el));
})();
