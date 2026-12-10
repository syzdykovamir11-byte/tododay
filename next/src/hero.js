import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Day phases: time label, sun colour (warm to cool), screen theme.
const PHASES = [
  { t: 6,  sun: '#f4f1ec', dark: false },
  { t: 9,  sun: '#ffd2a8', dark: false },
  { t: 14, sun: '#fff6e0', dark: false },
  { t: 20, sun: '#a9b6d6', dark: true  },
];
const TASKS = ['Позвонить маме', 'Собрать презентацию', 'Тренировка в 19:00'];

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.querySelector('.hero');
const stage = document.querySelector('.stage');
const canvas = document.querySelector('#scene');
const layers = [...document.querySelectorAll('.grad')];
const phaseItems = [...document.querySelectorAll('.phases li')];
const clock = document.querySelector('.clock');
const sunGlow = document.querySelector('.sun');

function webglOk() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

// ---------- progress through the pinned hero ----------
let target = reduce ? 0.34 : 0, prog = target;
function readScroll() {
  if (reduce) return;
  const r = hero.getBoundingClientRect();
  const span = hero.offsetHeight - innerHeight;
  target = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
}
addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', readScroll);
readScroll(); prog = target;

const lerp = (a, b, k) => a + (b - a) * k;
const smooth = x => x * x * (3 - 2 * x);
function phaseAt(p) { // continuous index 0..3
  return Math.min(3, Math.max(0, p * 3.2 - 0.1));
}
function fmtTime(h) {
  const hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 5) * 5;
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

// ---------- DOM: gradients, phase list, clock ----------
let lastIdx = -1;
function updateDom(p) {
  const f = phaseAt(p);
  layers.forEach((el, i) => { el.style.opacity = Math.max(0, 1 - Math.abs(f - i)).toFixed(3); });
  const idx = Math.round(f);
  if (idx !== lastIdx) {
    phaseItems.forEach((li, i) => li.toggleAttribute('data-on', i === idx));
    lastIdx = idx;
  }
  const i0 = Math.floor(f), i1 = Math.min(3, i0 + 1);
  const hours = lerp(PHASES[i0].t, PHASES[i1].t, f - i0);
  clock.textContent = fmtTime(hours);
  stage.classList.toggle('is-dusk', f > 2.6);
  // Sun travels an arc across the stage: rises left, sets right.
  const a = Math.PI * (0.15 + 0.7 * p);
  sunGlow.style.transform = `translate3d(${(50 - Math.cos(a) * 42).toFixed(2)}vw, ${(62 - Math.sin(a) * 52).toFixed(2)}vh, 0)`;
  return { f, hours };
}

if (!webglOk()) {
  document.documentElement.classList.add('no-webgl');
  const loop = () => { prog = lerp(prog, target, 0.12); updateDom(prog); requestAnimationFrame(loop); };
  reduce ? updateDom(prog) : loop();
} else {
  start();
}

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 6);

  const sun = new THREE.DirectionalLight('#ffffff', 2.6);
  scene.add(sun);
  const fill = new THREE.DirectionalLight('#dfe6ff', 0.5);
  fill.position.set(-3, -1, 2);
  scene.add(fill);

  // ---------- phone ----------
  const W = 0.78, H = 1.6, D = 0.085, R = 0.12;
  const phone = new THREE.Group();
  const rig = new THREE.Group();
  rig.add(phone); scene.add(rig);

  const alu = new THREE.MeshPhysicalMaterial({ color: '#d9dce0', metalness: 1, roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.25 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, D, 10, R), alu);
  phone.add(body);

  function roundedRect(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ShapeGeometry(s, 24), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h);
    return g;
  }

  // Screen texture drawn with 2D canvas; bezel is part of the texture.
  const TW = 720, TH = Math.round(720 * (H - 0.03) / (W - 0.03));
  const tc = document.createElement('canvas'); tc.width = TW; tc.height = TH;
  const ctx = tc.getContext('2d');
  const tex = new THREE.CanvasTexture(tc);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  // Screen is unlit so the UI stays crisp; a faint glossy sheet on top picks up the sun.
  const screen = new THREE.Mesh(roundedRect(W - 0.03, H - 0.03, R - 0.015),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screen.position.z = D / 2 + 0.0015;
  phone.add(screen);
  const sheen = new THREE.Mesh(roundedRect(W - 0.03, H - 0.03, R - 0.015),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0.06, transparent: true, opacity: 0.1, depthWrite: false }));
  sheen.position.z = D / 2 + 0.003;
  phone.add(sheen);

  // Side keys
  const keyMat = alu.clone(); keyMat.roughness = 0.22;
  [[-1, 0.38, 0.12], [-1, 0.2, 0.16], [-1, -0.0, 0.16], [1, 0.28, 0.24]].forEach(([side, y, len]) => {
    const k = new THREE.Mesh(new RoundedBoxGeometry(0.02, len, 0.035, 3, 0.009), keyMat);
    k.position.set(side * (W / 2 + 0.004), y, 0);
    phone.add(k);
  });

  // Soft contact shadow under the phone
  const sh = document.createElement('canvas'); sh.width = sh.height = 128;
  const sg = sh.getContext('2d'), grd = sg.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, 'rgba(20,22,30,0.45)'); grd.addColorStop(1, 'rgba(20,22,30,0)');
  sg.fillStyle = grd; sg.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.position.set(0, -H / 2 - 0.22, -0.3);
  rig.add(shadow);

  // ---------- screen drawing ----------
  let drawnKey = '';
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function drawScreen(hours, done, dark) {
    const key = fmtTime(hours) + done + dark;
    if (key === drawnKey) return;
    drawnKey = key;
    const s = TW / 720;
    const bg = dark ? '#15171e' : '#f6f4f0', ink = dark ? '#eef0f4' : '#16181f', muted = dark ? '#8f96a6' : '#6b7078';
    const card = dark ? '#1f222b' : '#ffffff', line = dark ? '#2c303b' : '#e7e4de';
    ctx.fillStyle = '#050608'; ctx.fillRect(0, 0, TW, TH);              // bezel
    const b = 22 * s; rr(b, b, TW - 2 * b, TH - 2 * b, 92 * s); ctx.fillStyle = bg; ctx.fill();
    ctx.save(); rr(b, b, TW - 2 * b, TH - 2 * b, 92 * s); ctx.clip();
    // status bar
    ctx.fillStyle = ink; ctx.font = `600 ${34 * s}px Manrope, system-ui, sans-serif`;
    ctx.fillText(fmtTime(hours), 86 * s, 98 * s);
    rr(TW - 150 * s, 74 * s, 56 * s, 26 * s, 8 * s); ctx.strokeStyle = ink; ctx.lineWidth = 3 * s; ctx.stroke();
    rr(TW - 146 * s, 78 * s, 40 * s, 18 * s, 5 * s); ctx.fill();
    // island
    rr(TW / 2 - 110 * s, 50 * s, 220 * s, 64 * s, 32 * s); ctx.fillStyle = '#050608'; ctx.fill();
    // header
    ctx.fillStyle = muted; ctx.font = `600 ${26 * s}px Manrope, system-ui, sans-serif`;
    ctx.fillText('ЧЕТВЕРГ, 10 ДЕКАБРЯ', 64 * s, 200 * s);
    ctx.fillStyle = ink; ctx.font = `700 ${68 * s}px Manrope, system-ui, sans-serif`;
    ctx.fillText('Сегодня', 60 * s, 276 * s);
    // progress
    ctx.fillStyle = muted; ctx.font = `500 ${28 * s}px Manrope, system-ui, sans-serif`;
    ctx.fillText(`${done} из ${TASKS.length} готово`, 64 * s, 336 * s);
    rr(64 * s, 360 * s, TW - 128 * s, 12 * s, 6 * s); ctx.fillStyle = line; ctx.fill();
    rr(64 * s, 360 * s, (TW - 128 * s) * done / TASKS.length, 12 * s, 6 * s); ctx.fillStyle = ink; ctx.fill();
    // task card
    const cy = 412 * s, rowH = 132 * s;
    rr(44 * s, cy, TW - 88 * s, rowH * TASKS.length + 24 * s, 44 * s); ctx.fillStyle = card; ctx.fill();
    TASKS.forEach((t, i) => {
      const y = cy + 12 * s + i * rowH, isDone = i < done;
      if (i) { ctx.fillStyle = line; ctx.fillRect(84 * s, y, TW - 168 * s, 2 * s); }
      ctx.beginPath(); ctx.arc(112 * s, y + rowH / 2, 26 * s, 0, Math.PI * 2);
      if (isDone) { ctx.fillStyle = ink; ctx.fill();
        ctx.strokeStyle = bg; ctx.lineWidth = 6 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(100 * s, y + rowH / 2); ctx.lineTo(109 * s, y + rowH / 2 + 10 * s); ctx.lineTo(126 * s, y + rowH / 2 - 10 * s); ctx.stroke();
      } else { ctx.strokeStyle = muted; ctx.lineWidth = 4 * s; ctx.stroke(); }
      ctx.fillStyle = isDone ? muted : ink; ctx.font = `600 ${34 * s}px Manrope, system-ui, sans-serif`;
      ctx.fillText(t, 164 * s, y + rowH / 2 + 12 * s);
      if (isDone) { const tw = ctx.measureText(t).width; ctx.fillRect(164 * s, y + rowH / 2, tw, 3 * s); }
    });
    // next block
    const ny = cy + rowH * TASKS.length + 72 * s;
    rr(44 * s, ny, TW - 88 * s, 200 * s, 44 * s); ctx.fillStyle = card; ctx.fill();
    ctx.fillStyle = muted; ctx.font = `600 ${26 * s}px Manrope, system-ui, sans-serif`;
    ctx.fillText(done >= TASKS.length ? 'ДЕНЬ СОБРАН' : 'ДАЛЬШЕ', 84 * s, ny + 64 * s);
    ctx.fillStyle = ink; ctx.font = `700 ${40 * s}px Manrope, system-ui, sans-serif`;
    ctx.fillText(done >= TASKS.length ? 'Время для себя' : TASKS[done], 84 * s, ny + 128 * s);
    // tab bar
    const ty = TH - 230 * s;
    rr(70 * s, ty, TW - 140 * s, 116 * s, 58 * s); ctx.fillStyle = card; ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(150 * s + i * 140 * s, ty + 58 * s, i === 0 ? 14 * s : 10 * s, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? ink : muted; ctx.fill();
    }
    rr(TW / 2 - 100 * s, TH - 64 * s, 200 * s, 9 * s, 5 * s); ctx.fillStyle = ink; ctx.fill();
    ctx.restore();
    tex.needsUpdate = true;
  }

  // ---------- layout ----------
  let wide = true;
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    wide = w / h > 1.05;
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  // ---------- pointer ----------
  let px = 0, py = 0, tpx = 0, tpy = 0;
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', e => { tpx = e.clientX / innerWidth - 0.5; tpy = e.clientY / innerHeight - 0.5; }, { passive: true });
  }

  const sunCol = new THREE.Color(), c0 = new THREE.Color(), c1 = new THREE.Color();
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);

  const clockT = new THREE.Clock();
  function frame() {
    const t = clockT.getElapsedTime();
    prog = lerp(prog, target, reduce ? 1 : 0.085);
    const { f, hours } = updateDom(prog);
    const i0 = Math.floor(f), i1 = Math.min(3, i0 + 1);
    c0.set(PHASES[i0].sun); c1.set(PHASES[i1].sun);
    sunCol.copy(c0).lerp(c1, f - i0);
    sun.color.copy(sunCol);
    const a = Math.PI * (0.15 + 0.7 * prog);
    sun.position.set(-Math.cos(a) * 5, Math.sin(a) * 4 - 0.6, 3.2);
    sun.intensity = lerp(2.8, 1.6, smooth(Math.max(0, f - 2)));

    const done = Math.min(TASKS.length, Math.floor(prog * 3.6 + 0.15));
    drawScreen(hours, done, f > 2.5);

    px = lerp(px, tpx, 0.06); py = lerp(py, tpy, 0.06);
    const sway = Math.sin(prog * Math.PI * 2);
    if (wide) {
      rig.position.set(lerp(1.0, 0.8, prog) + sway * 0.32, -0.04, 0);
      rig.scale.setScalar(1.18);
    } else {
      rig.position.set(sway * 0.14, -0.66, 0);
      rig.scale.setScalar(0.8);
    }
    const idle = reduce ? 0 : Math.sin(t * 0.8) * 0.025;
    phone.rotation.set(
      0.08 + py * 0.12 + idle,
      -0.48 + prog * 0.96 + sway * 0.34 + px * 0.24,
      0.05 - prog * 0.08 + sway * 0.03
    );
    phone.position.y = reduce ? 0 : Math.sin(t * 1.1) * 0.02;
    shadow.material.opacity = 0.9 - Math.abs(sway) * 0.25;

    renderer.render(scene, camera);
  }
  function loop() { if (visible) frame(); requestAnimationFrame(loop); }
  document.fonts.ready.then(() => { drawnKey = ''; });
  if (reduce) { frame(); addEventListener('resize', () => requestAnimationFrame(frame)); }
  else loop();
}
