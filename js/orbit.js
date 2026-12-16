/* One native scroll track: tip the phone, dolly into its widget, turn the orbit. */
(() => {
  'use strict';
  const flight = document.querySelector('.flight');
  if (!flight) return;
  const get = s => flight.querySelector(s);
  const stage = get('.flight__stage');
  const copy = get('.hero__copy');
  const device = get('.device');
  const phone = get('.device__model');
  const source = get('.phone__over');
  const orbit = get('.orbit');
  const sky = get('.orbit__sky');
  const picks = get('.orbit__picks');
  const explore = get('.hero__explore');
  const items = [...flight.querySelectorAll('.orbit__item')].map(el => ({
    el, slot: el.querySelector('.orbit__slot'), model: el.querySelector('.orbit__model'), title: el.querySelector('h2'),
    text: el.querySelector('p'), button: el.querySelector('button')
  }));
  const controls = [...picks.children];
  const reduced = matchMedia('(prefers-reduced-motion: reduce), (max-height: 539px)');
  const { clamp, lerp } = window.tododay;
  const smooth = (a, b, t) => {
    const x = clamp((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const stops = [1.08, 1.95, 2.82];
  const length = 3.86;
  let scene, frame = 0, active = -1, last = -1;
  // On the compositor (js/scrub.js) transform and opacity come from keyframes; scroll events
  // then keep only the discrete state: visibility, inert, stacking, pressed buttons.
  let live = true;
  const scrub = window.tododay.scrub?.scene([
    { el: copy, props: ['transform', 'opacity'] }, { el: phone, props: ['transform'] },
    { el: sky, props: ['opacity'] }, { el: picks, props: ['opacity'] },
    ...items.flatMap(({ slot, model, title, text }) => [
      { el: model, props: ['transform'] }, { el: slot, props: ['opacity'] },
      { el: title, props: ['transform', 'opacity'] }, { el: text, props: ['transform', 'opacity'] }
    ])
  ], p => {
    const { unit, size, zoom, dx, dy, radius, drift, drop, shrink } = scene;
    live = true;
    updatePhone(p * length, unit, zoom, dx, dy, drift, drop, shrink);
    updateOrbit(p * length, size, radius);
    live = false;
  }, ok => {
    if (!ok) live = true;
    last = -1;
    draw();
  });

  // Ignore all transforms when finding the two ends of the camera move.
  function center(el) {
    let x = el.offsetWidth / 2, y = el.offsetHeight / 2;
    while (el && el !== stage) {
      x += el.offsetLeft;
      y += el.offsetTop;
      el = el.offsetParent;
    }
    return { x, y };
  }

  function measure() {
    active = -1;
    const anchor = get('.flight__anchor');
    if (reduced.matches) {
      anchor.removeAttribute('id');
      orbit.id = 'widget';
    } else {
      orbit.removeAttribute('id');
      anchor.id = 'widget';
    }
    flight.classList.toggle('is-flying', !reduced.matches);
    if (reduced.matches) {
      scene = null;
      scrub?.stop();
      live = true;
      [copy, device, phone, orbit, sky, picks, ...items.flatMap(i => [i.el, i.slot, i.model, i.title, i.text])].forEach(el => {
        el.removeAttribute('style');
        el.inert = false;
      });
      items.forEach(({ button }) => button.removeAttribute('tabindex'));
      return;
    }
    const unit = orbit.offsetHeight;
    const inset = flight.offsetTop;
    const lead = stage.offsetHeight - unit;
    const target = center(get('.orbit__slot'));
    const from = center(source), pivot = center(phone);
    const size = get('.orbit__slot').offsetWidth;
    const zoom = size / source.offsetWidth;
    const width = stage.clientWidth;
    scene = {
      start: lead, unit, size, zoom,
      dx: target.x - pivot.x - (from.x - pivot.x) * zoom,
      dy: target.y - pivot.y - (from.y - pivot.y) * zoom,
      radius: Math.min(width * .38, size * 1.36),
      drift: target.x - pivot.x - (width < 500 ? 22 : 0),
      shrink: clamp(1 - (width - 32) / 425, .16, .42),
      drop: target.y - pivot.y + unit * .105
    };
    flight.style.setProperty('--travel', length * unit + 'px');
    flight.style.setProperty('--pin', inset - lead + 'px');
    flight.style.setProperty('--anchor', lead + stops[0] * unit + 'px');
    scrub?.play(() => [scene.start, scene.start + length * scene.unit]);
    last = -1;
    draw();
  }

  function draw() {
    frame = 0;
    if (!scene) return;
    const { start, unit, size, zoom, dx, dy, radius, drift, drop, shrink } = scene;
    const t = clamp((scrollY - start) / unit, 0, length);
    if (t === last) return;
    const previous = last;
    last = t;
    if (previous < 0 || previous < 1 || t < 1) updatePhone(t, unit, zoom, dx, dy, drift, drop, shrink);
    if (previous >= 0 && previous < .89 && t < .89) return;
    updateOrbit(t, size, radius);
  }

  function updatePhone(t, unit, zoom, dx, dy, drift, drop, shrink) {
    const fall = smooth(0, .52, t), push = smooth(.40, .88, t);
    const tilt = fall * (1 - push);
    const fade = smooth(.9, 1, t);
    const intro = smooth(.06, .43, t);
    if (live) {
      copy.style.transform = 'translateY(' + (-intro * unit * .25) + 'px)';
      copy.style.opacity = 1 - intro;
    }
    copy.style.visibility = intro === 1 ? 'hidden' : '';
    orbit.style.visibility = t < .89 ? 'hidden' : '';
    if (copy.inert !== (intro > .8)) copy.inert = intro > .8;
    const x = dx * push + tilt * drift;
    const y = dy * push + drop * tilt;
    if (live) phone.style.transform = 'perspective(1200px) translate3d(' + x + 'px,' + y + 'px,0)' +
      ' rotateX(' + (5 + 38 * fall) * (1 - push) + 'deg)' +
      ' rotateY(' + (-16 - 14 * fall) * (1 - push) + 'deg)' +
      ' rotateZ(' + (5 - 29 * fall) * (1 - push) + 'deg) scale(' + (lerp(1, zoom, push) - shrink * tilt) + ')';
    device.style.visibility = fade === 1 ? 'hidden' : '';
    const lifted = t >= .89;
    if (device.inert !== lifted) device.inert = lifted;
    if (live) sky.style.opacity = smooth(.92, 1, t);
  }

  function updateOrbit(t, size, radius) {
    const lifted = t >= .89;
    const reveal = smooth(.94, 1.08, t);
    const turn = smooth(1.23, 1.84, t) + smooth(2.10, 2.71, t) + smooth(2.97, 3.58, t);
    const current = Math.round(turn) % items.length;
    if (current !== active || picks.inert !== (reveal < .5) || items[0].el.inert === lifted) {
      active = current;
      picks.inert = reveal < .5;
      controls.forEach((control, i) => control.setAttribute('aria-pressed', String(i === active)));
      items.forEach(({ el, button }, i) => {
        el.inert = i === 0 ? !lifted : picks.inert;
        button.tabIndex = i === active ? 0 : -1;
      });
    }
    if (live) picks.style.opacity = reveal;
    picks.style.pointerEvents = picks.inert ? 'none' : '';
    items.forEach(({ slot, model, title, text }, i) => {
      const depth = (1 - Math.cos((i - turn) * Math.PI * 2 / 3)) / 2;
      slot.style.zIndex = 100 - Math.round(depth * 100);
      if (!live) return;
      const angle = (i - turn) * Math.PI * 2 / 3;
      const side = Math.sin(angle);
      // Project the centres separately so intersecting 3D planes cannot slice the type.
      const z = -size * depth * 2.8;
      const distance = size * 2.9;
      const projection = 1 - z / distance;
      const px = side * radius * projection;
      const py = -size * depth * (.18 + side * .08) * projection;
      model.style.transform = 'perspective(' + distance + 'px) translate3d(' + px + 'px,' + py + 'px,' + z + 'px)' +
        ' rotateY(' + (-side * 38) + 'deg) rotateX(' + (depth * 14) + 'deg) rotateZ(' + (side * 9) + 'deg)';
      slot.style.opacity = (i === 0 ? 1 : reveal) * (1 - .18 * depth);
      const offset = Math.round(turn) - turn;
      const amount = i === current ? 1 - .25 * smooth(.28, .5, Math.abs(offset)) : 0;
      title.style.opacity = text.style.opacity = reveal * amount;
      title.style.transform = text.style.transform = 'translateY(' + offset * 20 + 'px)';
    });
  }

  explore.addEventListener('click', e => {
    if (!scene || e.detail !== 0) return;
    e.preventDefault();
    if (location.hash !== explore.hash) history.pushState(null, '', explore.hash);
    scrollTo({ top: scene.start + scene.unit * stops[0], behavior: 'instant' });
    draw();
    items[0].button.focus({ preventScroll: true });
  });
  controls.forEach((control, i) => control.addEventListener('click', () => {
    if (!scene) return;
    const stop = i === 0 && last > (3.7 + stops[0]) / 2 ? 3.7 : stops[i];
    scrollTo({ top: scene.start + scene.unit * stop, behavior: 'smooth' });
  }));
  addEventListener('scroll', () => {
    if (scene && !frame) frame = requestAnimationFrame(draw);
  }, { passive: true });
  reduced.addEventListener('change', () => {
    const reading = scene && last >= .89 && last < length;
    const selected = active;
    measure();
    if (reading) items[selected].el.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  if (!window.ResizeObserver) return;
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(orbit);
  measure();
})();
