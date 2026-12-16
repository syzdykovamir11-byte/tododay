/* Scroll meter for phones, only with ?perf in the address. Counts frames per part of the page
   while it scrolls, and switches off one suspect at a time. To be removed after the fix. */
(() => {
  'use strict';
  if (!/[?&]perf\b/.test(location.search)) return;

  // Scene scripts write transform and opacity inline every frame. Catch those writes so a
  // switch can drop the scale, or skip the writes altogether.
  let mode = '';
  const scenes = document.querySelectorAll('.hero__copy, .device__model, .orbit__sky, .orbit__picks, .orbit__model, ' +
    '.orbit__slot, .orbit__item h2, .orbit__item p, .install__track [class^="install__"], .install__track .install__step');
  scenes.forEach(el => {
    const s = el.style;
    for (const prop of ['transform', 'opacity']) {
      Object.defineProperty(s, prop, {
        configurable: true,
        get: () => s.getPropertyValue(prop),
        set: value => {
          if (mode === 'freeze') return;
          if (mode === 'noscale' && prop === 'transform') value = String(value).replace(/scale\([^)]*\)/g, '');
          s.setProperty(prop, value);
        }
      });
    }
  });

  const css = {
    rim: '.device__rim i, .device__volume, .device__lock { display: none !important; }',
    glass: '.glass { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }',
    clip: '.install__track * { clip-path: none !important; } .flight__stage, .install__stage, .install__screen { overflow: visible !important; }'
  };
  const switches = [
    ['freeze', 'Замереть'], ['noscale', 'Без масштаба'], ['clip', 'Без обрезки'], ['rim', 'Рамка'], ['glass', 'Стекло']
  ];
  const style = document.createElement('style');
  document.head.append(style);
  const on = new Set();

  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;padding:8px 10px;border-radius:14px;' +
    'background:#000d;color:#fff;font:600 13px/1.35 -apple-system,system-ui,sans-serif';
  const out = document.createElement('div');
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:6px';
  const buttons = switches.map(([key, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'font:inherit;color:#fff;background:#fff2;border:0;border-radius:9px;padding:6px 9px';
    b.addEventListener('click', () => {
      // One switch at a time, so each scroll measures one suspect.
      const was = on.has(key);
      on.clear();
      if (!was) on.add(key);
      buttons.forEach((x, i) => { x.style.background = on.has(switches[i][0]) ? '#e5484d' : '#fff2'; });
      mode = on.has('freeze') ? 'freeze' : on.has('noscale') ? 'noscale' : '';
      style.textContent = [...on].map(k => css[k] || '').join('\n');
      reset();
    });
    row.append(b);
    return b;
  });
  box.append(out, row);
  document.body.append(box);

  const parts = ['Первый экран', 'Установка', 'Остальное'];
  const zone = () => {
    const y = scrollY + innerHeight / 2;
    const flight = document.querySelector('.flight'), track = document.querySelector('.install__track');
    if (flight && y < flight.offsetTop + flight.offsetHeight) return 0;
    if (track) {
      const top = track.getBoundingClientRect().top + scrollY;
      if (y > top && y < top + track.offsetHeight) return 1;
    }
    return 2;
  };
  let stats;
  function reset() {
    stats = parts.map(() => ({ time: 0, frames: 0, long: 0, worst: 0 }));
    show();
  }
  function show() {
    const off = on.size ? switches.find(s => on.has(s[0]))[1] : 'ничего';
    out.innerHTML = 'Выключено: ' + off + '<br>' + parts.map((name, i) => {
      const s = stats[i];
      return s.frames < 10 ? name + ': —'
        : name + ': ' + Math.round(s.frames / s.time * 1000) + ' к/с, рывков ' + s.long + ', худший ' + Math.round(s.worst) + ' мс';
    }).join('<br>');
  }
  reset();

  let running = false, idle = 0, last = 0;
  function tick(now) {
    if (last) {
      const gap = now - last, s = stats[zone()];
      s.time += gap;
      s.frames++;
      if (gap > 34) s.long++;
      if (gap > s.worst) s.worst = gap;
    }
    last = now;
    if (running) requestAnimationFrame(tick);
    else last = 0;
  }
  let shown = 0;
  addEventListener('scroll', () => {
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
    clearTimeout(idle);
    idle = setTimeout(() => { running = false; show(); }, 300);
    clearTimeout(shown);
    shown = setTimeout(show, 120);
  }, { passive: true });
})();
