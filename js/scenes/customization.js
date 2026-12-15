/* Scene 7: customization, "Попробуйте" (plan scene 7, spec CU). Scrubbed values follow pS or pC (CU: "values settle
   about 300 ms after scroll stops"); the step follower is time based (CU:6-10). Positions are px at 1440x900. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const { clamp, lerp, bezier, r } = T;
  const small = matchMedia('(max-width: 1024px)');
  const scene = document.querySelector('.customization');
  if (!scene) return;
  const $ = (s, root = scene) => root.querySelector(s), $$ = (s, root = scene) => [...root.querySelectorAll(s)];

  const panel = $('.customization__panel'), win = $('.customization__window');
  const steps = $('.customization__steps'), view = $('.customization__view'), list = $('.customization__list');
  const stepEls = $$('.customization__step');
  const ring = $('.customization__ring'), ruler = $('.customization__ruler'), rctx = ruler.getContext('2d');
  const timeline = $('.customization__timeline'), clips = $$('.customization__clip');
  const fills = $$('.cw-fill'), copyDark = $('.cw-habits__copy--dark'), copyLight = $('.cw-habits__copy--light');
  const tasksBlock = $('.cw-tasks'), tasksList = $('.cw-tasks ul'), sumBlock = $('.cw-sum'), habitsBlock = $('.cw-habits');
  const more = $('.customization__more'), arrow = $('.customization__arrow'), lineEls = $$('.customization__line');

  const inOut = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);        // easeInOutQuad
  const inOutB = bezier(.42, 0, .58, 1);
  const outSlow = bezier(0, 0, .58, 1);                                        // CU:50
  const inQ = u => u * u;
  const backOut = u => { const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const span = (y, start, length) => clamp((y - start) / length);

  /* ---------- step follower (CU:6-10) ---------- */
  const THRESH = [19200, 20525, 21400, 23150];
  function pickStep(y, from) {
    let a = from;
    while (a < 3 && y >= THRESH[a + 1]) a++;
    while (a > 0 && y < THRESH[a] - 60) a--;
    return a;
  }
  let active = 0, appliedStep = -1, sized = '', fit = 1, panelW = 0, panelH = 0, winFocus = null;
  let stepH = 0, rulerW = 0, rulerH = 0, drawn = '';

  function measure() {
    panelW = panel.offsetWidth; panelH = panel.offsetHeight;
    fit = panelW / win.offsetWidth;
    const c = el => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth });
    const own = (el) => { // offsets relative to the window (blocks are absolutely placed in it)
      let x = 0, yy = 0, n = el;
      while (n && n !== win) { x += n.offsetLeft; yy += n.offsetTop; n = n.offsetParent; }
      return { x: x + el.offsetWidth / 2, y: yy + el.offsetHeight / 2, w: el.offsetWidth };
    };
    winFocus = { mid: { x: win.offsetWidth / 2, y: win.offsetHeight / 2 }, list: own(tasksBlock), sum: own(sumBlock) };
    stepH = tasksList.firstElementChild ? tasksList.firstElementChild.offsetHeight : 64;
    rulerW = ruler.clientWidth; rulerH = ruler.clientHeight;
    ruler.width = Math.round(rulerW * devicePixelRatio); ruler.height = Math.round(rulerH * devicePixelRatio);
    drawn = '';
  }

  function stepOffsets() {
    const max = Math.max(0, list.offsetHeight - view.clientHeight);
    const top = stepEls[0].offsetTop;
    return stepEls.map(el => Math.min(max, el.offsetTop - top));
  }

  function applyStep(instant) {
    if (instant) { scene.classList.add('is-instant'); requestAnimationFrame(() => scene.classList.remove('is-instant')); }
    const offs = stepOffsets();
    const off = offs[active], max = Math.max(0, list.offsetHeight - view.clientHeight);
    list.style.transform = `translateY(${-off}px)`;
    view.style.setProperty('--fade-top', off > 0 ? '3.3125rem' : '0px');
    view.style.setProperty('--fade-bottom', off < max - 1 ? '3.3125rem' : '0px');
    stepEls.forEach((el, i) => el.classList.toggle('is-active', i === active));
    appliedStep = active;
    drawn = '';
  }
  scene.classList.add('customization--ready');

  /* tick ruler, same form as categories (CA:67-68) */
  function drawRuler(p, u) {
    const c = rulerH * p, key = `${c.toFixed(1)} ${u.toFixed(3)} ${rulerH}`;
    if (key === drawn) return;
    drawn = key;
    rctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    rctx.clearRect(0, 0, rulerW, rulerH);
    for (let y = 3; y < rulerH; y += 11) {
      const d = clamp((Math.abs(y - c) - 50) / 45), t = d * d * (3 - 2 * d);
      rctx.fillStyle = `rgb(${lerp(110, 217, t)},${lerp(110, 217, t)},${lerp(115, 217, t)})`;
      rctx.fillRect(0, y, lerp(20, 10, t) * u, 1);
    }
  }

  /* ---------- window pieces ---------- */
  const rowName = tasksList.children[1] && tasksList.children[1].querySelector('span');
  let letters = [];
  if (rowName) {
    const text = rowName.textContent;
    rowName.textContent = '';
    letters = [...text].map(ch => { const s = document.createElement('span'); s.textContent = ch; s.style.display = 'inline-block'; s.style.whiteSpace = 'pre'; rowName.append(s); return s; });
  }
  const sumTasks = $('[data-sum-tasks]'), sumHabits = $('[data-sum-habits]'), sumWord = $('[data-sum-habits-word]');
  const habitCopies = [copyDark, copyLight].map(c => $$('li', c));
  const swatches = $$('.customization__swatch');
  const word = n => (n % 10 === 1 && n % 100 !== 11) ? 'привычка' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'привычки' : 'привычек';
  function updateSummary() {
    const rows = [...tasksList.children];
    sumTasks.textContent = `${rows.filter(li => li.classList.contains('is-done')).length} из ${rows.length}`;
    const n = swatches.filter(b => b.getAttribute('aria-pressed') === 'true').length;
    sumHabits.textContent = n; sumWord.textContent = word(n);
  }
  updateSummary();

  /* ---------- scrubbed state ---------- */
  const PANEL_TOP = [924, 100];
  function render(y, yc, still) {
    const sp = (v, start, len) => still ? (v >= start ? 1 : 0) : span(v, start, len);
    const spc = (start, len) => sp(yc, start, len);

    /* panel: enters (CU:48), hand-off (CU:84-86, plan scene 7) */
    const enter = inOut(sp(y, 18375, 350));
    const dy0 = (lerp(PANEL_TOP[0], PANEL_TOP[1], enter) - 100) / 16;          // rem
    let tx = 0, ty = dy0, sc = 1, radius = 20;
    if (small.matches) { // mobile: the panel goes below the phrase (spec 390)
      const m = inOut(sp(y, 23400 * 900 / 844, 600 * 900 / 844));
      ty += lerp(0, 292 / 16, m); sc *= lerp(1, 357 / 331, m);
    } else {
      const m = inOut(sp(y, 27608, 1052));
      const s = lerp(1, 6339 / 757, m);
      sc *= s; tx = lerp(0, 356.5, m) / 16; ty += lerp(0, -204, m) / 16; radius = lerp(20, 168, m) / s;
    }
    panel.style.transform = `translate(${tx}rem, ${ty}rem) scale(${sc.toFixed(4)})`;
    panel.style.borderRadius = `${radius.toFixed(2)}px`;
    panel.style.opacity = (1 - sp(y, 27900, 400)).toFixed(3);
    panel.style.visibility = y > 28300 ? 'hidden' : '';

    /* window zoom: ×1 → list (CU:11), list → summary (CU:20), back (CU:23) */
    const a = inOutB(spc(20525, 300)), b = inOutB(spc(23200, 425)), c = inOutB(spc(25075, 575));
    const fitList = .8 * panelW / (winFocus.list.w * fit), fitSum = .62 * panelW / (winFocus.sum.w * fit);
    let z = 1 + (fitList - 1) * a + (fitSum - fitList) * b + (1 - fitSum) * c;
    if (still) z = 1;
    const fx = winFocus.mid.x + (winFocus.list.x - winFocus.mid.x) * a + (winFocus.sum.x - winFocus.list.x) * b + (winFocus.mid.x - winFocus.sum.x) * c;
    const fy = winFocus.mid.y + (winFocus.list.y - winFocus.mid.y) * a + (winFocus.sum.y - winFocus.list.y) * b + (winFocus.mid.y - winFocus.sum.y) * c;
    const s2 = fit * z;
    /* at rest the window sits at the top of the panel; the zoom pulls its focus point to the panel centre */
    const m = clamp((z - 1) / (Math.min(fitList, fitSum) - 1));
    win.style.transform = `translate(${(m * (panelW / 2 - fx * s2)).toFixed(2)}px, ${(m * (panelH / 2 - fy * s2)).toFixed(2)}px) scale(${s2.toFixed(4)})`;

    /* task list pan (CU:59) and the new line (CU:60) */
    tasksList.style.transform = `translateY(${(-1.5 * stepH * (still ? 0 : span(yc, 20525, 875))).toFixed(2)}px)`;
    const wl = sp(yc, 21100, 150);
    letters.forEach((el, i) => { el.style.opacity = (clamp(wl * letters.length - i)).toFixed(2); });

    /* habit fills (CU:61-64), text variants (CU:65-66), ring */
    const p1 = inOut(spc(21450, 450)), p2 = inOut(spc(22050, 450)), p3 = inOut(spc(22600, 500));
    const clip = p => `inset(${((1 - p) * 100).toFixed(2)}% 0 0 0)`;
    fills[0].style.clipPath = clip(p1); fills[1].style.clipPath = clip(p2); fills[2].style.clipPath = clip(p3);
    copyLight.style.clipPath = clip(p3);
    copyDark.style.clipPath = `inset(0 0 ${(p3 * 100).toFixed(2)}% 0)`;
    ring.style.transform = `translateX(${((46 * p1 + 46 * p2 + 46 * p3) / 16).toFixed(3)}rem)`;

    /* timeline (CU:4, 21, 22, 24) */
    timeline.style.opacity = sp(y, 23200, 425).toFixed(3);
    const rightInset = p => `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`;
    clips[0].style.clipPath = rightInset(sp(y, 19375, 200));
    clips[1].style.clipPath = rightInset(.5 * inOutB(sp(y, 23675, 425)));
    clips[2].style.clipPath = rightInset(.3333 * inOutB(sp(y, 25325, 250)));

    /* step reveal (CU:50) and the switch to the phrase (CU:25) */
    stepEls.forEach((el, k) => {
      const p = outSlow(sp(y, 19350 + 100 * k, 200));
      el.style.clipPath = p >= 1 ? '' : `inset(0 0 ${((1 - p) * 100).toFixed(2)}% 0)`;
    });
    const away = y >= 25375;
    steps.classList.toggle('is-away', away || y < 19340);
    const live = !away && y >= 19340;
    if (steps.inert === live) steps.inert = !live;
    drawRulerFor(y);
    renderPhrase(y, still);
  }
  function drawRulerFor(y) { drawRuler((active + .5) / 4, clamp((y - 19340) / 200)); }

  /* ---------- phrase (CU:26-36) ---------- */
  const PHRASE = [
    { in: [25400, 175], out: [27375, 125] },
    { in: [25900, 225], out: [27125, 100] },
    { in: [26150, 175], out: [26975, 125] },
    { in: [26350, 250], out: [26850, 125] },
  ];
  const lines = lineEls.map((el, i) => {
    const chars = $('.customization__chars', el);
    const text = chars.textContent;
    chars.textContent = '';
    const spans = [...text].map(ch => { const s = document.createElement('span'); s.className = 'customization__char'; s.textContent = ch; chars.append(s); return s; });
    const order = spans.map((_, j) => ({ j, v: r(j, 7 + i) })).sort((a, b) => a.v - b.v).map(o => o.j);
    const rank = []; order.forEach((j, k) => { rank[j] = k; });
    return { el, chars, spans, rank, ...PHRASE[i] };
  });
  function renderPhrase(y, still) {
    const L = 90;
    lines.forEach(line => {
      const n = line.spans.length;
      line.spans.forEach((s, j) => {
        const f = n > 1 ? line.rank[j] / (n - 1) : 0;
        const dIn = line.in[1], dOut = line.out[1], len = Math.min(L, dIn), lenOut = Math.min(L, dOut);
        const a = still ? (y >= line.in[0] + dIn / 2 ? 1 : 0) : clamp((y - (line.in[0] + f * (dIn - len))) / len);
        const b = still ? (y >= line.out[0] + dOut / 2 ? 1 : 0) : clamp((y - (line.out[0] + f * (dOut - lenOut))) / lenOut);
        s.style.opacity = (a * (1 - b)).toFixed(2);
      });
    });
    const arrowIn = still ? (y >= 25925 ? 1 : 0) : span(y, 25850, 150), arrowOut = still ? (y >= 27225 ? 1 : 0) : span(y, 27150, 150);
    const g = arrowIn < 1 ? backOut(arrowIn) * 1.0 : 1;
    arrow.style.transform = `scale(${(g * (1 - inQ(arrowOut))).toFixed(3)})`;
    const shift = (still ? arrowIn : 1 - Math.pow(1 - arrowIn, 3)) * 62 * (1 - arrowOut) ;
    lines[0].chars.style.transform = `translateX(${(shift / 16).toFixed(3)}rem)`;
    more.style.visibility = (y >= 25375 && y < 27525) ? '' : 'hidden';
  }

  /* ---------- form (v12 site.js:302-325, behaviour unchanged) ---------- */
  const form = $('#first-task'), input = $('#first-task-title'), err = $('#first-task-error');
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
    li.innerHTML = '<i></i><span></span><small></small>';
    li.children[1].textContent = title; li.children[2].textContent = 'Завтра ' + when;
    tasksList.prepend(li);
    updateSummary();
    if (T.addDemoTask) T.addDemoTask(title, 'Завтра · ' + when);
    if (T.celebrate) T.celebrate($('.customization__submit'), { count: 44 });
    if (T.toast) T.toast('Первый шаг сделан: «' + title + '» — в плане на завтра.');
    input.value = '';
  });

  /* habit swatches (plan scene 7, step 3) */
  swatches.forEach((btn, k) => btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    habitCopies.forEach(items => items[k].classList.toggle('is-done', on));
    updateSummary();
    if (on && T.celebrate) T.celebrate(btn, { count: 24 });
    if (on && swatches.every(b => b.getAttribute('aria-pressed') === 'true') && T.toast) T.toast('Все привычки на сегодня отмечены.');
  }));

  /* focus in a step that is not active scrolls to it (plan scene 7) */
  stepEls.forEach((el, k) => el.addEventListener('focusin', () => {
    if (k !== active && scene.classList.contains('is-on')) T.scrollTo(T.px(Math.max(19400, THRESH[k] + 120)));  // steps are hidden below 19340
  }));

  T.fontsReady.then(() => { sized = ''; T.wake(); });
  function sync(state, y) {
    active = pickStep(y, active);
    const key = state.W + 'x' + state.H;
    if (key !== sized) { sized = key; measure(); applyStep(true); }
    else if (active !== appliedStep) applyStep(false);
  }

  T.scene('customization', {
    update(state) {
      const y = state.yS / state.H * 900, yc = state.yC / state.H * 900;
      sync(state, y);
      render(y, yc, false);
    },
    reducedMotion(state) {
      const y = state.y / state.H * 900;
      sync(state, y);
      render(y, y, true);
    },
  });
})();
