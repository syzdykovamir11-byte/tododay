/* Scroll scenes on the compositor. A scene's own draw code is run once for a few hundred scroll
   positions; the inline styles it writes become keyframes on a ScrollTimeline. The browser then
   moves transform and opacity in step with the scroll, off the main thread, so a phone that
   scrolls at 120 Hz no longer waits for script. Without ScrollTimeline the scenes keep drawing
   from scroll events, as before. */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  let supported = 'ScrollTimeline' in window && 'animate' in Element.prototype;
  const scenes = new Set();
  let timeline = null;

  const root = () => document.scrollingElement || document.documentElement;
  const range = () => Math.max(1, root().scrollHeight - innerHeight);

  /* tracks: [{ el, props: ['transform', 'opacity'] } | { el, pseudo, read: () => keyframe }]
     record(p): draw the scene at progress p (0..1) into inline styles.
     after(ok): restore the scene's discrete state for the current scroll position; ok is false
     when the browser refused the animations and the scene must draw from scroll events again. */
  function scene(tracks, record, after) {
    let span = null, animations = [], pending = 0;
    const read = track => track.read ? track.read()
      : Object.fromEntries(track.props.map(prop => [prop, track.el.style[prop] || (prop === 'opacity' ? '1' : 'none')]));

    function clear() {
      animations.forEach(a => a.cancel());
      animations = [];
    }
    function build() {
      clear();
      if (!span) return;
      const [from, to] = span(), max = range();
      const steps = Math.min(600, Math.max(60, Math.ceil(Math.abs(to - from) / 10)));
      const frames = tracks.map(() => []);
      for (let i = 0; i <= steps; i++) {
        const p = i / steps;
        record(p);
        const offset = Math.min(1, Math.max(0, (from + (to - from) * p) / max));
        tracks.forEach((track, k) => frames[k].push({ ...read(track), offset }));
      }
      try {
        timeline = timeline || new ScrollTimeline({ source: root(), axis: 'block' });
        tracks.forEach((track, k) => {
          const list = frames[k];
          if (list[0].offset > 0) list.unshift({ ...list[0], offset: 0 });
          if (list[list.length - 1].offset < 1) list.push({ ...list[list.length - 1], offset: 1 });
          const options = { timeline, fill: 'both' };
          if (track.pseudo) options.pseudoElement = track.pseudo;
          animations.push(track.el.animate(list, options));
        });
      } catch {
        supported = false;
        handle.stop();
        after?.(false);
        return;
      }
      after?.(true);
    }
    // Several layout changes in one frame cost one build, in the next frame before it paints.
    // Until then the scene keeps drawing from scroll events.
    function request() {
      if (!pending) pending = requestAnimationFrame(() => { pending = 0; build(); });
    }
    const handle = {
      /* where(): [from, to], the scroll positions where progress is 0 and 1, read again on every
         rebuild. Returns false when unsupported. */
      play(where) {
        if (!supported) return false;
        span = where;
        scenes.add(handle);
        request();
        return true;
      },
      stop() {
        span = null;
        scenes.delete(handle);
        cancelAnimationFrame(pending);
        pending = 0;
        clear();
      },
      request
    };
    return handle;
  }

  // Keyframe offsets are fractions of the whole scroll range, so rebuild when it changes:
  // the page grows (fonts, images) or the phone's toolbar shows and hides.
  if (supported) {
    let known = range(), queued = 0;
    const check = () => {
      queued = 0;
      const max = range();
      if (max === known) return;
      known = max;
      scenes.forEach(s => s.request());
    };
    const later = () => { if (!queued) queued = requestAnimationFrame(check); };
    addEventListener('resize', later);
    if (window.ResizeObserver) new ResizeObserver(later).observe(document.body);
  }

  T.scrub = { scene };
})();
