(() => {
  'use strict';

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  if (!window.IntersectionObserver) return;

  const guideSteps = document.querySelectorAll('.guide__body');
  if (guideSteps.length) {
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        reveal.unobserve(target);
        if (!motion.matches || !target.animate) continue;
        target.animate([{ opacity: .7, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], {
          duration: 280, easing: 'cubic-bezier(.22,1,.36,1)'
        });
      }
    }, { threshold: .25 });
    guideSteps.forEach(step => reveal.observe(step));
  }

  const track = document.querySelector('.install__track');
  if (!track) return;

  const part = name => track.querySelector('.install__' + name);
  const [stage, camera, edit, menu, highlight, gallery, search, query, mask, keyboard,
    choice, tile, touch, copy] = ['stage', 'camera', 'edit', 'menu', 'highlight',
      'gallery', 'search', 'query', 'result-mask', 'keyboard', 'choice', 'tile', 'touch', 'copy'].map(part);
  const firstShot = part('first-shot');
  const key = part('key');
  const keyPositions = [[41,67.3],[80.4,67.3],[26.3,73.7],[80.4,67.3],[26.3,73.7],[6.6,73.7],[50.8,67.3]];
  const steps = [...track.querySelectorAll('.install__step')];
  const markers = [...track.querySelectorAll('.install__meter i')];
  const starts = steps.map(step => Number(step.dataset.start));
  const tall = matchMedia('(min-height: 580px)');
  const narrow = matchMedia('(max-width: 759px)');
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => x * x * (3 - 2 * x);
  const move = (x, y, scale = 1) => 'translate3d(' + x + '%, ' + y + '%, 0) scale(' + scale + ')';
  // On the compositor (js/scrub.js) transform and opacity come from keyframes; scroll events then
  // only type the query and move the step marker.
  let live = true;
  const place = (element, opacity, transform = '') => {
    if (!live) return;
    element.style.opacity = opacity;
    element.style.transform = transform;
  };

  // Normalized screen coordinates. Each stop has a travel interval followed by a hold.
  const stops = [
    [0, 0, 55, 56], [.091, .177, 16, 3.7], [.217, .274, 37, 9.3],
    [.32, .414, 44, 44.25], [.44, .485, 30, 17.9], [.573, .615, 27, 27],
    [.652, .75, 54, 57], [.766, .82, 53, 90], [.868, .943, 84, 3.7]
  ];
  const taps = [.057, .186, .294, .429, .626, .754, .828, .949];
  function draw(p) {
    const between = (a, b) => ease(clamp((p - a) / (b - a)));
    const pulse = (center, width) => between(center - width, center) - between(center, center + width);
    const approach = between(.108, .254) - between(.31, .412);
    const focus = between(.33, .415) - between(.434, .51);
    const result = between(.47, .56) - between(.62, .689);
    const flight = between(.842, .938);
    const landing = Math.sin(flight * Math.PI);
    const enterEdit = between(.062, .096);
    const editMode = enterEdit - between(.95, .977);

    // The lens moves inside a fixed bezel, so even at peak zoom the phone fits.
    const zoom = 1 + .35 * approach + .14 * focus + .19 * result + .07 * landing;
    if (live) camera.style.transform = move(-2 * approach - 7 * focus - 1.5 * result - 2 * landing,
      -5.6 * focus - 1.7 * result - 1.4 * landing, zoom);
    // Keep the starting image under the edit frame until the crossfade completes.
    place(firstShot, Number(enterEdit < 1));
    place(edit, editMode);
    const opening = between(.185, .232);
    place(menu, opening - between(.3, .335), 'scale(' + (.6 + .4 * opening + .018 * pulse(.228, .014)) + ')');
    place(highlight, pulse(.295, .018));
    const browse = between(.3, .386);
    const expand = between(.43, .497);
    const select = between(.626, .701);
    const dismiss = between(.837, .916);
    place(gallery, 1 - between(.45, .48), move(0, 62 * (1 - browse) - 26.35 * expand));
    place(search, between(.444, .475) - dismiss, move(0, 26.35 * (1 - expand) + 89 * dismiss));
    place(keyboard, 1 - select, move(0, 39 * (1 - between(.437, .502) + select)));
    const typed = 7 * clamp((p - .493) / .091);
    const word = 'Tododay'.slice(0, Math.floor(typed));
    const [kx, ky] = keyPositions[Math.min(6, Math.floor(typed))];
    place(key, Math.sin(Math.PI * (typed % 1)), move(kx / .083, ky / .051));
    if (query.textContent !== word) query.textContent = word;
    place(mask, 1 - between(.532, .585) + .22 * pulse(.626, .012));
    place(choice, 1 - dismiss, move(0, 88 * (1 - select + dismiss)));

    // One live tile travels from the shelf to its actual slot. The arc and
    // small settling motion are functions of progress, never of elapsed time.
    const enter = between(.66, .719);
    const lift = pulse(.866, .044);
    const scale = .9 + .12 * enter - .02 * flight + .14 * lift - .045 * pulse(.754, .015) - .021 * pulse(.94, .012);
    place(tile, enter, move(55.1 * (1 - flight) + 14 * landing,
      205.7 * (1 - flight) + 50 * (1 - enter) - 7 * landing, scale) + ' rotate(' + (3.2 * landing) + 'deg)');

    let x = stops[0][2], y = stops[0][3];
    for (const [from, to, left, top] of stops.slice(1)) {
      if (p <= from) break;
      const t = between(from, to);
      x = mix(x, left, t) + 3 * Math.sin(t * Math.PI);
      y = mix(y, top, t);
    }
    const tap = taps.reduce((max, at) => Math.max(max, pulse(at, at === .057 ? .039 : .015)), 0);
    const fade = between(0, .028) - between(.443, .472) + between(.568, .603)
      - between(.833, .851) + between(.903, .935) - between(.95, .975);
    place(touch, fade, move(x, y, 1 - .22 * tap));
    if (live) {
      touch.style.setProperty('--pulse', 1 + 1.35 * tap);
      touch.style.setProperty('--intensity', tap);
    }

    // Lift the note above the keyboard, then tuck it into the space below the preview.
    const typing = between(.43, .493) - between(.629, .691);
    const picking = between(.629, .691) - between(.819, .864);
    if (live) copy.style.transform = narrow.matches ? 'translateY(calc(-50% - ' + (28 * typing + 45 * picking) + 'cqh))' : '';
    const active = starts.reduce((last, start, i) => p >= start ? i : last, 0);
    // Scrubbing can stop on the exact cut. Keep one fully legible note there.
    const entering = active ? 1 - between(starts[active], starts[active] + .022) : 0;
    const leaving = active + 1 < starts.length ? between(starts[active + 1] - .022, starts[active + 1]) : 0;
    steps.forEach((step, i) => {
      place(step, +(active === i), active === i ? move(0, 6 * (entering - leaving)) : '');
      markers[i].classList.toggle('is-current', active === i);
    });
  }

  const both = ['transform', 'opacity'];
  const scrub = window.tododay?.scrub?.scene([
    { el: camera, props: ['transform'] },
    ...[firstShot, edit, menu, highlight, gallery, search, keyboard, key, mask, choice, tile, touch, ...steps]
      .map(el => ({ el, props: both })),
    { el: touch, pseudo: '::before', read: () => ({
      transform: 'scale(' + (touch.style.getPropertyValue('--pulse') || 1) + ')',
      opacity: touch.style.getPropertyValue('--intensity') || 0
    }) },
    { el: copy, read: () => ({ transform: copy.style.transform || 'translateY(-50%)' }) }
  ], p => {
    live = true;
    draw(p);
    live = false;
  }, ok => {
    if (!ok) live = true;
    update();
  });

  let nearby = false, enabled = false, failed = false, queued = 0, inset, distance;
  function update() {
    queued = 0;
    if (enabled && nearby) draw(clamp((inset - track.getBoundingClientRect().top) / distance));
  }
  function schedule() {
    if (enabled && nearby && !queued) queued = requestAnimationFrame(update);
  }
  let decoding = false;
  function prepare() {
    if (!enabled || !nearby || decoding) return;
    decoding = true;
    const images = [...camera.querySelectorAll('img')];
    Promise.all(images.map(image => {
      image.loading = 'eager';
      if (image.dataset.src) image.src = image.dataset.src;
      return image.decode();
    })).catch(() => { failed = true; syncMode(); });
  }
  function syncMode() {
    enabled = motion.matches && tall.matches && !failed && CSS.supports('width', '1cqh');
    track.classList.toggle('is-scrubbing', enabled);
    if (enabled) {
      prepare();
      inset = parseFloat(getComputedStyle(stage).top);
      distance = Math.max(1, track.offsetHeight - stage.offsetHeight);
      scrub?.play(() => {
        const from = track.getBoundingClientRect().top + scrollY - inset;
        return [from, from + distance];
      });
      if (!nearby) draw(track.getBoundingClientRect().top < 0 ? 1 : 0);
      schedule();
    } else {
      scrub?.stop();
      live = true;
      [camera, firstShot, tile, copy, ...steps].forEach(el => el.removeAttribute('style'));
    }
  }

  new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    prepare();
    schedule();
  }, { rootMargin: '1100px' }).observe(track);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', syncMode);
  motion.addEventListener('change', syncMode);
  syncMode();
})();
