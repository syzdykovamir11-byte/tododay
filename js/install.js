/* The source clip is packed into five static sheets. Only scroll position picks a frame. */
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

  const stage = track.querySelector('.install__stage');
  const screen = track.querySelector('.install__screen');
  const canvas = screen.querySelector('canvas');
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return;

  const steps = [...track.querySelectorAll('.install__step')];
  const markers = [...track.querySelectorAll('.install__meter i')];
  const minHeight = matchMedia('(min-height: 620px)');
  const columns = 4;
  const perSheet = columns * 4;
  const frameCount = 75;
  const sheets = Array(Math.ceil(frameCount / perSheet));
  let queued = 0;
  let currentStep = -1;
  let drawnFrame = -1;
  let nearby = false;
  let sheetsReady = false;
  let deferredActivation = false;

  function draw() {
    queued = 0;
    if (!nearby || !track.classList.contains('is-scrubbing')) return;
    const top = parseFloat(getComputedStyle(stage).top);
    const distance = track.offsetHeight - stage.offsetHeight;
    const progress = Math.max(0, Math.min(1, (top - track.getBoundingClientRect().top) / distance));
    const frame = Math.round(progress * (frameCount - 1));
    const stepIndex = steps.reduce((active, step, index) => frame >= Number(step.dataset.frame) ? index : active, 0);

    if (stepIndex !== currentStep) {
      steps[currentStep]?.classList.remove('is-current');
      markers[currentStep]?.classList.remove('is-current');
      steps[stepIndex].classList.add('is-current');
      markers[stepIndex].classList.add('is-current');
      currentStep = stepIndex;
    }

    const sheet = sheets[Math.floor(frame / perSheet)];
    if (!sheet || frame === drawnFrame) return;
    const cell = frame % perSheet;
    const { width, height } = canvas;
    context.drawImage(sheet, cell % columns * width, Math.floor(cell / columns) * height,
      width, height, 0, 0, width, height);
    screen.classList.add('has-frame');
    drawnFrame = frame;
  }

  function queueDraw() {
    if (!queued && nearby && track.classList.contains('is-scrubbing')) queued = requestAnimationFrame(draw);
  }

  let started = false;
  function loadSheets() {
    if (started || !nearby || !motion.matches || !minHeight.matches) return;
    started = true;
    const loading = Array.from(sheets, (_, index) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = 'img/install/frames-' + (index + 1) + '.webp';
      return image.decode().then(() => { sheets[index] = image; });
    });
    Promise.all(loading).then(() => {
      sheetsReady = true;
      syncMode();
    }).catch(() => {
      // The static poster and all four steps remain available if any sheet fails.
    });
  }

  function syncMode() {
    const scrubbing = track.classList.contains('is-scrubbing');
    const ready = sheetsReady && motion.matches && minHeight.matches;
    const rect = stage.getBoundingClientRect();
    deferredActivation = ready && !scrubbing && rect.top < 0 && rect.bottom > 0;
    track.classList.toggle('is-scrubbing', ready && !deferredActivation);
    if (track.classList.contains('is-scrubbing')) {
      const top = parseFloat(getComputedStyle(stage).top);
      if (stage.offsetHeight + top + 12 > window.innerHeight) track.classList.remove('is-scrubbing');
    }
    if (!track.classList.contains('is-scrubbing')) screen.classList.remove('has-frame');
    drawnFrame = -1;
    loadSheets();
    queueDraw();
  }

  // Set the first card before the observer's first delivery.
  steps[0].classList.add('is-current');
  markers[0].classList.add('is-current');
  currentStep = 0;
  new IntersectionObserver(([entry]) => {
    nearby = entry.isIntersecting;
    if (nearby) syncMode();
  }, { rootMargin: '900px' }).observe(track);
  window.addEventListener('scroll', () => {
    if (deferredActivation && stage.getBoundingClientRect().top >= 0) syncMode();
    queueDraw();
  }, { passive: true });
  window.addEventListener('resize', syncMode);
  motion.addEventListener('change', syncMode);
  minHeight.addEventListener('change', syncMode);
  document.fonts?.ready.then(syncMode);
  syncMode();
})();
