/* Scroll meter for phones, only with ?perf in the address. Counts frames while the page scrolls
   and lets one switch off a suspect at a time, to find what makes the scroll stutter. */
(() => {
  'use strict';
  if (!/[?&]perf\b/.test(location.search)) return;

  const suspects = [
    ['rim', 'Рамка', '.device__rim i, .device__volume, .device__lock { display: none !important; }'],
    ['glass', 'Стекло', '.glass { -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }'],
    ['shadow', 'Тени', '.device__rim i, .orbit__model::before, .install__phone, .install__stage, .glass, .crystal, .widget { box-shadow: none !important; }'],
    ['hint', 'will-change', '.device__model, .orbit__model, .install__camera, .install__tile { will-change: transform; }'],
    ['flat', 'Без 3D', '.device__model, .device__rim, .orbit__model { transform-style: flat !important; }']
  ];
  const style = document.createElement('style');
  document.head.append(style);
  const on = new Set();
  const apply = () => { style.textContent = suspects.filter(([k]) => on.has(k)).map(s => s[2]).join('\n'); };

  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;padding:8px 10px;border-radius:14px;' +
    'background:#000c;color:#fff;font:600 13px/1.35 -apple-system,system-ui,sans-serif;pointer-events:auto';
  const out = document.createElement('div');
  out.textContent = 'Прокрутите страницу';
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:6px';
  suspects.forEach(([key, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'font:inherit;color:#fff;background:#fff2;border:0;border-radius:9px;padding:6px 9px';
    b.addEventListener('click', () => {
      on.has(key) ? on.delete(key) : on.add(key);
      b.style.background = on.has(key) ? '#e5484d' : '#fff2';
      apply();
    });
    row.append(b);
  });
  box.append(out, row);
  document.body.append(box);

  // One sample per scroll gesture: from the first scroll event to 400 ms after the last.
  const zone = () => {
    const y = scrollY;
    const flight = document.querySelector('.flight'), kak = document.querySelector('#kak');
    if (flight && y < flight.offsetTop + flight.offsetHeight - innerHeight) return 'первый экран';
    if (kak && y > kak.offsetTop - innerHeight && y < kak.offsetTop + kak.offsetHeight) return 'установка';
    return 'остальное';
  };
  let running = false, idle = 0, last = 0, gaps = [], where = '';
  function tick(now) {
    if (last) gaps.push(now - last);
    last = now;
    if (running) requestAnimationFrame(tick);
  }
  function finish() {
    running = false;
    last = 0;
    if (gaps.length < 10) return;
    const time = gaps.reduce((a, b) => a + b, 0);
    const fps = Math.round(gaps.length / time * 1000);
    const long = gaps.filter(g => g > 34).length;
    const worst = Math.round(Math.max(...gaps));
    const off = [...on].map(k => suspects.find(s => s[0] === k)[1]).join(', ') || 'ничего';
    out.textContent = where + ': ' + fps + ' кадр/с, рывков ' + long + ', худший кадр ' + worst + ' мс. Выключено: ' + off;
  }
  addEventListener('scroll', () => {
    if (!running) {
      running = true;
      gaps = [];
      where = zone();
      requestAnimationFrame(tick);
    }
    clearTimeout(idle);
    idle = setTimeout(finish, 400);
  }, { passive: true });
})();
