/* Critically damped spring, Apple-style parameters (damping ratio + response).
   Re-targeting keeps the current value and velocity, so motion is interruptible
   and never jumps. One spring per axis. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const springs = new Set();
  let raf = 0, last = 0;

  function frame(now) {
    const dt = Math.min(1 / 30, (now - last) / 1000 || 1 / 60);
    last = now;
    for (const s of springs) s.step(dt);
    raf = springs.size ? requestAnimationFrame(frame) : 0;
  }

  class Spring {
    constructor(value = 0, { response = 0.35, damping = 1, onUpdate } = {}) {
      this.value = value; this.target = value; this.velocity = 0;
      this.onUpdate = onUpdate || (() => {});
      this.configure(response, damping);
    }
    configure(response, damping) {
      this.k = (TAU / response) ** 2;          // stiffness for mass 1
      this.c = (4 * Math.PI * damping) / response; // damping coefficient
    }
    to(target) {
      this.target = target;
      if (!springs.has(this)) {
        springs.add(this);
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      }
    }
    set(value) { this.value = this.target = value; this.velocity = 0; springs.delete(this); this.onUpdate(value); }
    step(dt) {
      // sub-step for stability on slow frames
      const n = Math.ceil(dt / (1 / 120));
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        const a = -this.k * (this.value - this.target) - this.c * this.velocity;
        this.velocity += a * h;
        this.value += this.velocity * h;
      }
      if (Math.abs(this.velocity) < 0.01 && Math.abs(this.value - this.target) < 0.01) {
        this.value = this.target; this.velocity = 0; springs.delete(this);
      }
      this.onUpdate(this.value);
    }
  }
  window.Spring = Spring;
})();
