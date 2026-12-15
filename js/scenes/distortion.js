/* Scene 8: distortion, "Режим фокуса" (plan scene 8, spec DI). A canvas 2D wall of task cards is the texture;
   one WebGL2 fragment pass bends, smears and splits it. The shader is written from the description in DI:70-85.
   Without a hardware WebGL2 context the same canvas shows the undistorted wall with a scrim (DI:85). */
(() => {
  'use strict';
  const T = window.tododay = window.tododay || {};
  const { clamp, lerp, bezier, charWindow } = T;
  const scene = document.querySelector('.distortion');
  const canvas = document.querySelector('.focus-gl');
  if (!scene || !canvas) return;
  const $ = s => scene.querySelector(s), $$ = s => [...scene.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 1024px)');

  const inOut = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
  const inOutB = bezier(.42, 0, .58, 1), inB = bezier(.42, 0, 1, 1), outB = bezier(0, 0, .58, 1);
  const span = (y, a, l) => clamp((y - a) / l);
  const smoother = t => t * t * t * (t * (t * 6 - 15) + 10);
  const pOf = y => (y - 27560) / 3775;

  /* ---------- amount keys (DI:4-7), smootherstep between keys ---------- */
  const KEYS = {
    bend: [[0, 0], [.3, 1.9], [.45, 1.37]],
    prism: [[.45, 1.63], [.54, 2.19], [.62, 1.59]],
    flare: [[.62, 2.03], [.71, 2.6], [.8, 1.87]],
    tunnel: [[.8, .88], [.9, 1.2], [1, .87]],
  };
  function amount(keys, p) {
    if (p <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (p <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], smoother((p - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
    }
    return keys[keys.length - 1][1];
  }
  const ss = (a, b, x) => smoother(clamp((x - a) / (b - a)));
  function weights(p) {
    const wb = 1 - ss(.41, .49, p), wp = ss(.41, .49, p) * (1 - ss(.58, .66, p));
    const wf = ss(.58, .66, p) * (1 - ss(.76, .84, p)), wt = ss(.76, .84, p);
    return [wb, wp, wf, wt];
  }
  const dimAt = y => .2 * span(y, 27900, 830) * (1 - span(y, 31370, 365));

  /* ---------- picture: wall of task cards in a 2D canvas ---------- */
  const CARDS = [['Собрать презентацию', '10:00'], ['Обсудить новый проект', '13:30'], ['Прочитать 10 страниц', ''],
    ['Выйти на прогулку', ''], ['Позвонить в банк', '15:00'], ['Купить продукты', ''], ['Ответить на письма', ''],
    ['Выпить стакан воды', ''], ['Итоги встречи', ''], ['Подарки к Новому году', '']];
  const tex = document.createElement('canvas'), tctx = tex.getContext('2d');
  const wall = document.createElement('canvas'), wctx = wall.getContext('2d');
  let bw = 0, bh = 0, ks = 1, maxShift = 0;

  function paintBackground(ctx, w, h, clipRects) {
    ctx.save();
    if (clipRects) { ctx.beginPath(); clipRects.forEach(([x, y, rw, rh]) => ctx.rect(x, y, rw, rh)); ctx.clip(); }
    const lin = ctx.createLinearGradient(w * .5 - Math.sin(.17 * Math.PI) * h, 0, w * .5 + Math.sin(.17 * Math.PI) * h, h); // 170deg
    lin.addColorStop(0, '#4A5169'); lin.addColorStop(.45, '#2D3047'); lin.addColorStop(1, '#23253A');
    ctx.fillStyle = lin; ctx.fillRect(0, 0, w, h);
    const rad = ctx.createRadialGradient(w * .12, 0, 0, w * .12, 0, Math.max(w, h) * .7);
    rad.addColorStop(0, 'rgba(141,153,174,.55)'); rad.addColorStop(1, 'rgba(141,153,174,0)');
    ctx.fillStyle = rad; ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  const roundRect = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };

  function buildWall() {
    bw = Math.min(innerWidth, 1440); bh = Math.round(bw * innerHeight / innerWidth);
    tex.width = bw; tex.height = bh;
    const mobile = small.matches;
    ks = bh / 900;
    maxShift = Math.ceil((31700 - 28660) * .7 * ks);
    const cols = mobile ? 2 : 5, pitch = bw / cols, cw = pitch * (mobile ? .8 : .764), ch = cw * 120 / 220;
    const rowPitch = ch * (mobile ? 1.3 : 1.4), rows = Math.ceil((bh + maxShift) / rowPitch) + 2;
    wall.width = bw; wall.height = bh + maxShift + Math.ceil(rowPitch);
    wctx.clearRect(0, 0, wall.width, wall.height);
    const fs = cw * .082, f2 = cw * .068, pad = cw * .09;
    for (let r = 0; r < rows; r++) {
      for (let c = -1; c <= cols; c++) {
        const x = c * pitch + (r % 2 ? pitch / 2 : 0) + (pitch - cw) / 2, y = r * rowPitch;
        const [name, time] = CARDS[(r * 3 + c + 2 + CARDS.length * 4) % CARDS.length];
        wctx.save();
        wctx.shadowColor = 'rgba(0,0,0,.18)'; wctx.shadowBlur = cw * .06; wctx.shadowOffsetY = cw * .03;
        wctx.fillStyle = '#fff'; roundRect(wctx, x, y, cw, ch, ch * .133); wctx.fill();
        wctx.restore();
        wctx.fillStyle = '#1D1D1F'; wctx.font = `600 ${fs}px Onest, system-ui, sans-serif`; wctx.textBaseline = 'top';
        wctx.fillText(name, x + pad, y + pad, cw - 2 * pad);
        if (time) { wctx.fillStyle = '#6E6E73'; wctx.font = `500 ${f2}px Onest, system-ui, sans-serif`; wctx.fillText(time, x + pad, y + pad + fs * 1.5); }
      }
    }
    buildZones();
    lastShift = -1;
  }

  /* the title zone and the controls zone stay empty: the plain background, feathered at the edges, is laid over the wall */
  const zoneBg = document.createElement('canvas');
  let lastShift = -1;
  function buildZones() {
    zoneBg.width = bw; zoneBg.height = bh;
    const z = zoneBg.getContext('2d'), mask = document.createElement('canvas');
    mask.width = bw; mask.height = bh;
    const m = mask.getContext('2d'), k = bw / 1440, f = Math.max(24, 60 * k);
    const zones = small.matches ? [[-f, -f, bw + 2 * f, bh * .34 + f], [-f, bh * .8, bw + 2 * f, bh * .2 + f]]
      : [[-f, -f, 520 * k + f, 300 * ks + f], [-f, 715 * ks, 870 * k + f, bh - 715 * ks + f]];
    m.fillStyle = '#000'; m.shadowColor = '#000'; m.shadowBlur = f; m.shadowOffsetX = 20000;
    zones.forEach(([x, y, w, h]) => m.fillRect(x - 20000, y, w, h));
    paintBackground(z, bw, bh);
    z.globalCompositeOperation = 'destination-in';
    z.drawImage(mask, 0, 0);
  }
  function paintTexture(y) {
    const shift = Math.round(clamp((y - 28660) * .7, 0, maxShift / ks) * ks);
    if (shift === lastShift) return false;
    lastShift = shift;
    paintBackground(tctx, bw, bh);
    tctx.drawImage(wall, 0, shift, bw, bh, 0, 0, bw, bh);
    tctx.drawImage(zoneBg, 0, 0);
    return true;
  }

  /* ---------- WebGL2 pass ---------- */
  let gl = null, prog = null, loc = {}, texture = null, mode = 'none';
  const VS = `#version 300 es
  out vec2 vUv;
  void main() {
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    vUv = vec2(p.x, 1.0 - p.y);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
  }`;
  const FS = `#version 300 es
  precision highp float;
  uniform sampler2D uTex;
  uniform float uAspect;
  uniform vec4 uW;      // weights: bend, prism, flare, tunnel
  uniform vec4 uS;      // strengths
  uniform float uDim;
  in vec2 vUv;
  out vec4 outColor;
  vec2 fl(vec2 uv) { return vec2(uv.x, 1.0 - uv.y); } // the picture framebuffer is stored bottom-up
  void main() {
    vec2 d = vUv - 0.5;
    float rr = clamp(length(d * vec2(uAspect, 1.0)) / (0.5 * length(vec2(uAspect, 1.0))), 0.0, 1.0);
    // Bend: barrel scaling, corners stay in place, the centre bulges
    float kb = min(0.2 * uS.x * 1.2, 0.8);
    vec2 dBend = -d * kb * (1.0 - rr * rr);
    // Prism: samples spread outward along the radius near the rim
    float tp = smoothstep(1.0 - 0.55, 1.0, rr);
    vec2 dPrism = d * tp * 0.11 * uS.y;
    // Flare: vertical stretch in the side bands and a horizontal smear
    float band = smoothstep(1.0 - 0.42, 1.0, abs(d.x) * 2.0);
    vec2 dFlare = vec2(sign(d.x) * band * 0.035 * uS.z, -d.y * band * 0.26 * uS.z);
    // Tunnel: strong zoom of the centre, edges pulled in
    float ft = mix(1.0, max(pow(max(rr, 0.02), 0.45 * uS.w * 1.2), 0.09), 0.9);
    vec2 dTunnel = d * (ft - 1.0);
    vec2 disp = uW.x * dBend + uW.y * dPrism + uW.z * dFlare + uW.w * dTunnel;
    float streak = uW.x * 0.0278 * min(1.0, uS.x) + uW.y * 0.0648 * uS.y * 0.5 + uW.z * 0.0704 * 0.55 + uW.w * 0.0148;
    float ca = uW.y * 0.045 * uS.y;
    vec2 dir = disp / max(length(disp), 1e-4);
    vec3 acc = vec3(0.0);
    const int N = 8;
    // 8 taps with a per-pixel jitter: as smooth as 16 fixed taps, half the texture reads
    float j = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    for (int i = 0; i < N; i++) {
      float t = (float(i) + 0.5 + j) / float(N) - 0.5;
      vec2 uv = vUv + disp + dir * streak * t;
      acc.r += texture(uTex, fl(uv + disp * ca * 2.0)).r;
      acc.g += texture(uTex, fl(uv)).g;
      acc.b += texture(uTex, fl(uv - disp * ca * 2.0)).b;
    }
    acc /= float(N);
    outColor = vec4(acc * (1.0 - uDim), 1.0);
  }`;

  /* pass 1: background, the tall wall at its scroll offset and the empty zones, composed on the GPU into a
     framebuffer only when the wall moves. All three textures are uploaded once per resize. */
  const FS_PIC = `#version 300 es
  precision highp float;
  uniform sampler2D uBg, uWall, uZone;
  uniform float uShift;   // wall offset in wall-texture v
  uniform float uSpan;    // screen height in wall-texture v
  in vec2 vUv;
  out vec4 outColor;
  void main() {
    vec3 c = texture(uBg, vUv).rgb;
    vec4 w = texture(uWall, vec2(vUv.x, uShift + vUv.y * uSpan));
    c = mix(c, w.rgb, w.a);
    vec4 z = texture(uZone, vUv);
    outColor = vec4(mix(c, z.rgb, z.a), 1.0);
  }`;
  let picProg = null, picLoc = {}, texBg = null, texWall = null, texZone = null, texPic = null, fbo = null, gw = 0, gh = 0;
  const bgCanvas = document.createElement('canvas');

  function initGL() {
    const force = /[?&]gl=force\b/.test(location.search), off = /[?&]gl=off\b/.test(location.search);
    try {
      gl = off ? null : canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !force });
    } catch (e) { gl = null; }
    if (gl) {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      try {
        const link = fs => {
          const p = gl.createProgram();
          gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
          gl.linkProgram(p);
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
          return p;
        };
        prog = link(FS); picProg = link(FS_PIC);
        ['uTex', 'uAspect', 'uW', 'uS', 'uDim'].forEach(n => { loc[n] = gl.getUniformLocation(prog, n); });
        ['uBg', 'uWall', 'uZone', 'uShift', 'uSpan'].forEach(n => { picLoc[n] = gl.getUniformLocation(picProg, n); });
        const make = wrap => {
          const t = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
          return t;
        };
        texBg = make(gl.CLAMP_TO_EDGE); texWall = make(gl.CLAMP_TO_EDGE); texZone = make(gl.CLAMP_TO_EDGE);
        texPic = make(gl.MIRRORED_REPEAT); texture = texPic;
        fbo = gl.createFramebuffer();
        gl.useProgram(picProg);
        gl.uniform1i(picLoc.uBg, 0); gl.uniform1i(picLoc.uWall, 1); gl.uniform1i(picLoc.uZone, 2);
        gl.useProgram(prog);
        gl.uniform1i(loc.uTex, 0);
        mode = 'gl';
        return;
      } catch (e) { gl = null; console.warn('distortion: shader failed, using the 2D picture', e.message); }
    }
    mode = '2d';
  }
  let ctx2d = null;
  /* the distorted output is drawn at most 1200 px wide and scaled up by CSS: the smear hides the difference */
  const outScale = () => Math.min(1, 1200 / bw);
  function upload(t, unit, source) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  }
  function size() {
    buildWall();
    if (mode === 'gl' && wall.height > gl.getParameter(gl.MAX_TEXTURE_SIZE)) mode = '2d';
    if (mode === 'gl') {
      bgCanvas.width = bw; bgCanvas.height = bh;
      paintBackground(bgCanvas.getContext('2d'), bw, bh);
      upload(texBg, 0, bgCanvas); upload(texWall, 1, wall); upload(texZone, 2, zoneBg);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texPic);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texPic, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gw = Math.round(bw * outScale()); gh = Math.round(bh * outScale());
      canvas.width = gw; canvas.height = gh;
    } else {
      canvas.width = bw; canvas.height = bh;
    }
    painted = ''; picShift = -1;
  }

  let painted = '', picShift = -1;
  const shiftAt = y => Math.round(clamp((y - 28660) * .7, 0, maxShift / ks) * ks);
  function drawFrame(y, dim, p) {
    const [wb, wp, wf, wt] = weights(p);
    const S = [amount(KEYS.bend, p), amount(KEYS.prism, p), amount(KEYS.flare, p), amount(KEYS.tunnel, p)];
    const shift = shiftAt(y);
    const key = `${shift}|${p.toFixed(4)}|${dim.toFixed(3)}|${bw}x${bh}`;
    if (key === painted) return S;
    painted = key;
    if (mode === 'gl') {
      if (shift !== picShift) {
        picShift = shift;
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, bw, bh);
        gl.useProgram(picProg);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texBg);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texWall);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, texZone);
        gl.uniform1f(picLoc.uShift, shift / wall.height);
        gl.uniform1f(picLoc.uSpan, bh / wall.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.viewport(0, 0, gw, gh);
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texPic);
      gl.uniform1f(loc.uAspect, bw / bh);
      gl.uniform4f(loc.uW, wb, wp, wf, wt);
      gl.uniform4f(loc.uS, S[0], S[1], S[2], S[3]);
      gl.uniform1f(loc.uDim, dim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else {
      if (paintTexture(y) || !ctx2d) {
        if (!ctx2d) ctx2d = canvas.getContext('2d');
        ctx2d.drawImage(tex, 0, 0);
      }
    }
    return S;
  }

  /* ---------- DOM: title, controls, switch ---------- */
  let chars = [];
  const collect = () => { chars = $$('.distortion__title .reveal-char'); };
  document.addEventListener('tododay:split', collect);
  T.splitReady.then(collect);
  const controls = $('.distortion__controls'), sw = $('.app-switch'), pill = $('.app-switch__pill');
  const options = $$('.app-switch__option'), amountEl = $('.distortion__amount'), valueEl = $('.distortion__value'), scrim = $('.distortion__scrim');
  const SLOT = { stop: 0, pause: 1, focus: 2, start: 3 };
  let geo = [], geoKey = '';
  function measureSwitch() {
    const key = innerWidth + 'x' + innerHeight;
    if (key === geoKey) return;
    geoKey = key;
    geo = options.map(o => ({ left: o.offsetLeft, width: o.offsetWidth }));
  }
  T.fontsReady.then(() => { geoKey = ''; T.wake(); });
  function pillAt(y) {
    // start slot (Bend and Tunnel) -> focus (Prism) -> pause (Flare) -> start (DI:15-17)
    const a = inOut(span(y, 29100, 300)), b = inOut(span(y, 29750, 300)), c = inOut(span(y, 30450, 300));
    const s = SLOT.start, f = SLOT.focus, p = SLOT.pause;
    const left = lerp(lerp(lerp(geo[s].left, geo[f].left, a), geo[p].left, b), geo[s].left, c);
    const width = lerp(lerp(lerp(geo[s].width, geo[f].width, a), geo[p].width, b), geo[s].width, c);
    return { left, width };
  }

  const mmss = p => { const t = Math.round(1500 * (1 - clamp(p))); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };

  function dom(y, still) {
    const k = (a, l) => still ? (y >= a ? 1 : 0) : span(y, a, l);
    const n = chars.length;
    chars.forEach((el, i) => {
      const inA = still ? (y >= 28075 ? 1 : 0) : (y - (28075 + 16 * i)) / 800 * 470;
      const [ty, sy] = still ? [0, 1] : charWindow(clamp(inA, 0, 470));
      const op = still ? (y >= 28075 ? 1 : 0) : outB(span(y, 28125 + 16 * i, 175));
      const outStart = 31475 + 50 * (1 - i / Math.max(1, n - 1));
      const eo = still ? (y >= 31475 ? 1 : 0) : inB(span(y, outStart, 350)), eop = still ? (y >= 31475 ? 1 : 0) : inB(span(y, outStart, 125));
      el.style.transform = `translateY(${(ty + 50 * eo).toFixed(3)}%) scaleY(${sy.toFixed(4)})`;
      el.style.opacity = (op * (1 - eop)).toFixed(3);
    });
    const ci = inOutB(k(28325, 425)), co = inB(k(31350, 325));
    controls.style.opacity = (ci * (1 - co)).toFixed(3);
    controls.style.transform = `translateY(${(60 * (1 - ci) - 40 * co).toFixed(2)}%)`;
    measureSwitch();
    const { left, width } = pillAt(y);
    pill.style.transform = `translateX(${left}px)`; pill.style.width = width + 'px';
    const center = left + width / 2;
    options.forEach((o, i) => {
      const hit = center >= geo[i].left && center <= geo[i].left + geo[i].width;
      o.classList.toggle('is-on', hit);
      o.setAttribute('aria-checked', String(hit));
    });
  }

  /* ---------- scene ---------- */
  const live = y => y >= 27575 && y < 31750;
  let ready = false;
  function boot() {
    if (ready) return;
    ready = true;
    initGL(); size();
    scene.dataset.render = mode;
  }
  let sized = '';
  function frame(state, still) {
    const y = (still ? state.y : state.yS) / state.H * 900;
    const on = live(y);
    canvas.classList.toggle('is-live', on);
    scene.classList.toggle('is-lit', on);
    if (!on) return;
    boot();
    const key = state.W + 'x' + state.H;
    if (key !== sized) { sized = key; size(); }
    const p = clamp(pOf(y));
    const dim = still ? (y >= 28660 && y < 31370 ? .2 : 0) : dimAt(y);
    const S = drawFrame(y, mode === 'gl' && !still ? dim : mode === 'gl' ? dim : 0, still ? 0 : p);
    scrim.style.opacity = mode === 'gl' ? '0' : (still ? (y >= 28660 && y < 31330 ? '1' : '0') : (span(y, 27860, 830) * (1 - span(y, 31330, 350))).toFixed(3));
    dom(y, still);
    // amount field: fill follows the active effect, number counts the session (DI:14, plan scene 8)
    const w = weights(p), act = w.indexOf(Math.max(...w));
    amountEl.style.setProperty('--full', clamp(S[act] / 3).toFixed(4));
    valueEl.textContent = mmss(p);
  }
  /* build the wall and upload the textures in idle time after load, so entering the scene does not stall */
  const idle = window.requestIdleCallback || (f => setTimeout(f, 200));
  T.fontsReady.then(() => idle(() => {
    if (reduced.matches) return;
    boot(); sized = innerWidth + 'x' + innerHeight;
  }, { timeout: 3000 }));

  T.scene('distortion', {
    update(state) { frame(state, false); return false; },
    reducedMotion(state) { frame(state, true); },
  });
  addEventListener('resize', () => { sized = ''; });

  /* the switch scrolls to the stage where it is active (plan scene 8) */
  const GO = { start: 28717, focus: 29627, pause: 30300, stop: 31750 };
  options.forEach(o => o.addEventListener('click', () => T.scrollTo(T.px(GO[o.dataset.stage]))));
})();
