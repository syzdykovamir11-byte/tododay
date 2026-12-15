/* The install video in #kak follows the scroll, and the step it shows lights up beside it.
   Only with motion allowed; otherwise the video rests on its last frame and every step is shown.
   video/install.mp4 is all keyframes, so any time can be shown at once. */
(() => {
  'use strict';
  const root = document.querySelector('[data-install]');
  if (!root) return;
  const track = root.querySelector('.steps__track');
  const stage = root.querySelector('.steps__stage');
  const video = root.querySelector('.steps__video');
  const items = [...root.querySelectorAll('.steps__row li')];
  const starts = items.map(li => parseFloat(li.dataset.at) || 0);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const endPoster = video.getAttribute('poster');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  let on = false, loaded = false, raf = 0, active = -1;
  let target = 0, shown = 0;
  const duration = () => (isFinite(video.duration) && video.duration > 0 ? video.duration : 6.27);

  function light(t) {
    let i = 0;
    while (i + 1 < starts.length && t >= starts[i + 1]) i++;
    if (i !== active) {
      items.forEach((li, k) => {
        li.classList.toggle('is-active', k === i);
        if (k === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      });
      active = i;
    }
    const end = i + 1 < starts.length ? starts[i + 1] : duration();
    items[i].style.setProperty('--p', clamp((t - starts[i]) / (end - starts[i])).toFixed(4));
  }

  /* ease the shown time toward the scroll's time; seek only when the last seek has landed */
  function tick() {
    raf = 0;
    if (!on) return;
    shown += (target - shown) * .22;
    if (Math.abs(target - shown) < .004) shown = target;
    if (loaded && !video.seeking && Math.abs(video.currentTime - shown) > .5 / 30) video.currentTime = shown;
    light(shown);
    if (shown !== target || (loaded && Math.abs(video.currentTime - shown) > .5 / 30)) raf = requestAnimationFrame(tick);
  }
  const wake = () => { if (on && !raf) raf = requestAnimationFrame(tick); };
  /* upright screens put the video under the text: give it the height that is left, no more than the width allows */
  const wrap = root.querySelector('.steps__wrap');
  const upright = matchMedia('(max-aspect-ratio: 1/1)');
  function fit() {
    if (!on || !upright.matches) { stage.style.removeProperty('--room'); return; }
    /* the video's top tenth is backdrop and fades out (css mask), so it may slide under the text */
    const left = (stage.clientHeight - (wrap.offsetTop + wrap.offsetHeight)) / .9;
    const room = Math.max(160, Math.min(left, stage.clientWidth * 16 / 9));
    stage.style.setProperty('--room', `${Math.round(room)}px`);
  }

  /* the scroll's time: 0 when the panel pins, the video's end when it lets go */
  function onScroll() {
    if (!on) return;
    const box = track.getBoundingClientRect();
    const span = box.height - stage.offsetHeight;
    target = (span > 0 ? clamp((parseFloat(getComputedStyle(stage).top) || 0) - box.top, 0, span) / span : 0) * duration();
    wake();
  }

  function load() {
    if (loaded) return;
    video.preload = 'auto';
    video.load();
    video.addEventListener('loadeddata', () => {
      loaded = true;
      /* iOS paints seeks only after the video has played once; it is muted, so this is allowed */
      const p = video.play();
      if (p && p.then) p.then(() => { video.pause(); onScroll(); }).catch(() => onScroll()); else { video.pause(); onScroll(); }
    }, { once: true });
  }

  const near = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) { load(); near.disconnect(); }
  }, { rootMargin: '150% 0px' });

  function set() {
    const want = !reduced.matches;
    if (want === on) return;
    on = want;
    root.classList.toggle('is-scrub', on);
    if (on) {
      video.setAttribute('poster', video.dataset.startPoster);
      near.observe(root);
      onScroll();
      shown = target;
      light(shown);
      fit();
    } else {
      fit();
      cancelAnimationFrame(raf); raf = 0; active = -1;
      items.forEach(li => { li.classList.remove('is-active'); li.removeAttribute('aria-current'); li.style.removeProperty('--p'); });
      video.setAttribute('poster', endPoster);
      if (loaded) video.currentTime = duration();
    }
  }

  video.addEventListener('seeked', wake);
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { fit(); onScroll(); });
  if (document.fonts) document.fonts.ready.then(fit);
  reduced.addEventListener('change', set);
  upright.addEventListener('change', fit);
  set();
})();
