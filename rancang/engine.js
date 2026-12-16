// RANCANG engine: low-poly diorama kit + overlay + deterministic renderAt(t)
import * as THREE from 'three';

export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const eio = x => x * x * (3 - 2 * x);
export const eo = x => 1 - Math.pow(1 - x, 3);
export const backOut = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const popIn = (t, t0, d = 0.35) => t < t0 ? 0 : Math.max(0, backOut(prog(t, t0, t0 + d)));
export const lerp = (a, b, x) => a + (b - a) * x;
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export const mat = (color, opts = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts });

// ------------------------------------------------------------------ renderer / scene
export function setup(bg = '#bfe6ff') {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
  document.getElementById('stage').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 400);
  // langit gradasi (kubah) + kabut tipis di kejauhan
  const sky = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#5fb4ff') }, bot: { value: new THREE.Color('#e6f6ff') } },
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float h; void main(){ float k = smoothstep(-0.05, 0.55, h); gl_FragColor = vec4(mix(bot, top, k), 1.0);\n#include <colorspace_fragment>\n}',
  }));
  sky.renderOrder = -1; scene.add(sky);
  scene.fog = new THREE.Fog('#e6f6ff', 45, 150);
  const hemi = new THREE.HemisphereLight('#ffffff', '#8a7a60', 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff3dc', 2.2);
  sun.position.set(-8, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 });
  sun.shadow.bias = -0.0008;
  scene.add(sun);
  return { renderer, scene, camera, hemi, sun, sky };
}

export function box(w, h, d, color, opts) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'object' ? color : mat(color, opts));
  m.castShadow = true; m.receiveShadow = true; return m;
}
export function cyl(rt, rb, h, color, seg = 8, opts) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'object' ? color : mat(color, opts));
  m.castShadow = true; m.receiveShadow = true; return m;
}
export function ico(r, color, detail = 0, opts) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), typeof color === 'object' ? color : mat(color, opts));
  m.castShadow = true; m.receiveShadow = true; return m;
}

// diorama ground block with cross-section layers on the front face
export function groundBlock(w = 12, d = 10, layers = [['#7ccf6a', 0.35], ['#9a6a43', 0.9], ['#7d5233', 0.8], ['#5f3d26', 0.7]]) {
  const g = new THREE.Group();
  let y = 0;
  layers.forEach(([c, th], i) => {
    const b = box(w, th, d, c);
    b.position.y = y - th / 2;
    g.add(b); y -= th;
  });
  // pebbles in soil (cross-section detail)
  const r = rng(11);
  for (let i = 0; i < 26; i++) {
    const p = ico(0.08 + r() * 0.1, i % 3 ? '#b9a48c' : '#8b7a66');
    p.position.set((r() - 0.5) * (w - 0.4), -0.5 - r() * 1.9, d / 2 + 0.02);
    p.scale.z = 0.3; g.add(p);
  }
  return g;
}

// ------------------------------------------------------------------ people
export function person({ shirt = '#ff7a59', pants = '#33415c', skin = '#f2c29b', hair = '#2b1d16', scale = 1 } = {}) {
  const g = new THREE.Group();
  const root = new THREE.Group(); g.add(root);
  const legL = cyl(0.11, 0.1, 0.75, pants, 6); legL.position.set(-0.13, 0.375, 0);
  const legR = cyl(0.11, 0.1, 0.75, pants, 6); legR.position.set(0.13, 0.375, 0);
  const shoeL = box(0.2, 0.1, 0.3, '#222'); shoeL.position.set(-0.13, 0.05, 0.05);
  const shoeR = box(0.2, 0.1, 0.3, '#222'); shoeR.position.set(0.13, 0.05, 0.05);
  const body = cyl(0.26, 0.3, 0.62, shirt, 7); body.position.y = 1.06;
  const neck = cyl(0.07, 0.07, 0.1, skin, 6); neck.position.y = 1.42;
  const headG = new THREE.Group(); headG.position.y = 1.62;
  const headMat = mat(skin);
  const head = ico(0.25, headMat, 1);
  const hairM = ico(0.27, hair, 1); hairM.scale.set(1, 0.6, 1); hairM.position.set(0, 0.1, -0.03);
  const eyeL = ico(0.035, '#111'); eyeL.position.set(-0.09, 0.03, 0.225);
  const eyeR = ico(0.035, '#111'); eyeR.position.set(0.09, 0.03, 0.225);
  const mouth = box(0.1, 0.03, 0.02, '#7a2a2a'); mouth.position.set(0, -0.1, 0.235);
  headG.add(head, hairM, eyeL, eyeR, mouth);
  // detail wajah: kilau mata, alis, hidung, pipi merona, telinga, jambul
  [eyeL, eyeR].forEach(e => { const g2 = ico(0.012, '#ffffff'); g2.position.set(0.012, 0.014, 0.03); e.add(g2); });
  const browL = box(0.09, 0.022, 0.02, hair); browL.position.set(-0.09, 0.1, 0.225); browL.rotation.z = 0.12;
  const browR = box(0.09, 0.022, 0.02, hair); browR.position.set(0.09, 0.1, 0.225); browR.rotation.z = -0.12;
  const nose = ico(0.03, skin); nose.position.set(0, -0.02, 0.25);
  const blush = mat('#ff8f8f', { transparent: true, opacity: 0.55 });
  [-0.15, 0.15].forEach(x => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.035, 8), blush); b.position.set(x, -0.05, 0.215); b.rotation.y = x * 2.2; headG.add(b); });
  [-0.25, 0.25].forEach(x => { const ear = ico(0.055, skin); ear.position.set(x, 0, 0); ear.scale.x = 0.6; headG.add(ear); });
  const tuft = ico(0.11, hair); tuft.position.set(0.06, 0.25, 0.1); tuft.scale.set(1.2, 0.6, 1); headG.add(browL, browR, nose, tuft);
  const shirtC = new THREE.Color(shirt);
  const collar = cyl(0.13, 0.17, 0.06, '#' + shirtC.clone().multiplyScalar(0.75).getHexString(), 8); collar.position.y = 1.37;
  const hem = cyl(0.305, 0.305, 0.07, '#' + shirtC.clone().multiplyScalar(0.8).getHexString(), 7); hem.position.y = 0.78;
  const belt = cyl(0.25, 0.25, 0.06, '#3a2a20', 7); belt.position.y = 0.74;
  const mkArm = (side) => {
    const a = new THREE.Group(); a.position.set(side * 0.33, 1.32, 0);
    const sh = ico(0.1, shirt); sh.position.y = -0.02; a.add(sh);
    const sl = cyl(0.085, 0.075, 0.55, shirt, 6); sl.position.y = -0.27; a.add(sl);
    const cuff = cyl(0.08, 0.08, 0.05, skin, 6); cuff.position.y = -0.52; a.add(cuff);
    const hd = ico(0.09, skin, 1); hd.position.y = -0.6; a.add(hd);
    return a;
  };
  const armL = mkArm(-1), armR = mkArm(1);
  const sweat = new THREE.Group();
  [[0.27, 0.12], [-0.25, 0.18]].forEach(([x, y]) => { const s = ico(0.05, '#6cc6ff'); s.position.set(x, y, 0.1); s.scale.y = 1.5; sweat.add(s); });
  headG.add(sweat);
  const soleL = box(0.21, 0.035, 0.31, '#f4f4f4'); soleL.position.set(-0.13, 0.0175, 0.05);
  const soleR = box(0.21, 0.035, 0.31, '#f4f4f4'); soleR.position.set(0.13, 0.0175, 0.05);
  root.add(legL, legR, shoeL, shoeR, soleL, soleR, body, collar, hem, belt, neck, headG, armL, armR);
  g.scale.setScalar(scale);
  return { g, root, legL, legR, body, headG, head, headMat, armL, armR, mouth, sweat, browL, browR, skin: new THREE.Color(skin) };
}

// pose: idle | panic | scratch | cheer | coverEars | shocked | envy | hold | cook | point | relieved | walk
export function pose(p, name, t, extra = {}) {
  const { root, armL, armR, headG, legL, legR, mouth, sweat } = p;
  root.position.set(0, 0, 0); root.rotation.set(0, 0, 0);
  armL.rotation.set(0, 0, 0.12); armR.rotation.set(0, 0, -0.12);
  headG.rotation.set(0, 0, 0); legL.rotation.set(0, 0, 0); legR.rotation.set(0, 0, 0);
  mouth.scale.set(1, 1, 1); sweat.visible = !!extra.sweat;
  const worried = ['panic', 'shocked', 'coverEars', 'scratch'].includes(name), angry = name === 'envy';
  p.browL.position.y = p.browR.position.y = worried ? 0.125 : 0.1;
  p.browL.rotation.z = angry ? -0.35 : worried ? 0.35 : 0.12; p.browR.rotation.z = -p.browL.rotation.z;
  p.headMat.color.copy(p.skin).lerp(new THREE.Color('#ff5a4a'), extra.red || 0);
  const s = Math.sin;
  switch (name) {
    case 'panic':
      armL.rotation.z = 2.6 + 0.35 * s(t * 18); armR.rotation.z = -2.6 - 0.35 * s(t * 18 + 1);
      root.position.y = Math.abs(s(t * 9)) * 0.12; root.position.x = 0.05 * s(t * 23);
      mouth.scale.set(1.1, 4, 1); headG.rotation.z = 0.15 * s(t * 11); break;
    case 'scratch':
      armR.rotation.z = -2.3; armR.rotation.x = -0.5 + 0.15 * s(t * 14);
      headG.rotation.z = 0.2; mouth.scale.set(0.7, 1, 1); break;
    case 'cheer':
      root.position.y = Math.abs(s(t * 6)) * 0.45;
      armL.rotation.z = 2.7 + 0.2 * s(t * 12); armR.rotation.z = -2.7 - 0.2 * s(t * 12);
      mouth.scale.set(1.4, 4, 1); legL.rotation.x = 0.3 * s(t * 6); legR.rotation.x = -0.3 * s(t * 6); break;
    case 'coverEars':
      armL.rotation.z = 2.75; armL.rotation.x = 0.25; armR.rotation.z = -2.75; armR.rotation.x = 0.25;
      root.position.x = 0.04 * s(t * 30); mouth.scale.set(1, 3, 1); headG.rotation.z = 0.1 * s(t * 7); break;
    case 'shocked':
      armL.rotation.z = 1.25; armR.rotation.z = -1.25; headG.rotation.x = -0.25;
      root.position.y = Math.max(0, s(Math.min(t, 0.5) * Math.PI * 2)) * 0.25; mouth.scale.set(1, 5, 1); break;
    case 'envy':
      armL.rotation.set(-1.2, 0, 0.6); armR.rotation.set(-1.2, 0, -0.6);
      headG.rotation.z = -0.25 + 0.05 * s(t * 3); headG.rotation.x = 0.1; mouth.scale.set(1.2, 0.6, 1); break;
    case 'hold':
      armL.rotation.z = 2.95; armR.rotation.z = -2.95; root.position.y = Math.abs(s(t * 4)) * 0.06;
      mouth.scale.set(1.3, 3, 1); break;
    case 'cook':
      armR.rotation.x = -1.3 + 0.2 * s(t * 8); armR.rotation.z = -0.3 + 0.15 * s(t * 8);
      armL.rotation.x = -0.9; mouth.scale.set(1.2, 2.5, 1); headG.rotation.x = 0.25; break;
    case 'point':
      armR.rotation.z = -1.6; armR.rotation.x = -0.6; mouth.scale.set(1, 2.5, 1); break;
    case 'relieved':
      armL.rotation.z = 0.35; armR.rotation.z = -0.35; root.scale.y = 1 + 0.03 * s(t * 2.5);
      headG.rotation.x = -0.15; mouth.scale.set(1.3, 1.5, 1); break;
    case 'walk':
      root.position.y = Math.abs(s(t * 10)) * 0.08; legL.rotation.x = 0.5 * s(t * 10); legR.rotation.x = -0.5 * s(t * 10);
      armL.rotation.x = -0.5 * s(t * 10); armR.rotation.x = 0.5 * s(t * 10); break;
    default:
      root.scale.y = 1 + 0.015 * s(t * 2.2); headG.rotation.y = 0.15 * s(t * 0.9);
  }
  if (name !== 'relieved') root.scale.y = root.scale.y || 1;
}

// ------------------------------------------------------------------ arrows, rain, rings
export function arrow(color) {
  const g = new THREE.Group();
  const m = mat(color, { emissive: color, emissiveIntensity: 0.35 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8), m);
  const head = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 10), m);
  g.add(shaft, head); g.userData = { shaft, head };
  return g;
}
export function setArrow(a, from, to, r = 0.07, vis = 1) {
  const f = new THREE.Vector3(...from), e = new THREE.Vector3(...to);
  const dir = e.clone().sub(f); const len = dir.length() * vis;
  a.visible = len > 0.02; if (!a.visible) return;
  const hl = Math.min(len * 0.45, r * 5);
  const { shaft, head } = a.userData;
  shaft.scale.set(r, Math.max(0.001, len - hl), r); shaft.position.y = (len - hl) / 2;
  head.scale.set(r * 2.6, hl, r * 2.6); head.position.y = len - hl / 2;
  a.position.copy(f);
  a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
}

export function rain(n = 500, area = [14, 14, 12]) {
  const geo = new THREE.BoxGeometry(0.025, 0.45, 0.025);
  const m = new THREE.MeshBasicMaterial({ color: '#7fb8ff', transparent: true, opacity: 0.75 });
  const inst = new THREE.InstancedMesh(geo, m, n);
  const r = rng(5); const data = [];
  for (let i = 0; i < n; i++) data.push([(r() - 0.5) * area[0], r(), (r() - 0.5) * area[2]]);
  inst.userData = { data, area };
  return inst;
}
const _m4 = new THREE.Matrix4();
export function updateRain(inst, t, amount, speed = 14) {
  const { data, area } = inst.userData;
  const n = Math.floor(data.length * clamp(amount));
  inst.count = n; inst.visible = n > 0;
  for (let i = 0; i < n; i++) {
    const [x, o, z] = data[i];
    const y = area[1] - ((o * area[1] + t * speed) % area[1]);
    _m4.makeTranslation(x, y, z); inst.setMatrixAt(i, _m4);
  }
  inst.instanceMatrix.needsUpdate = true;
}

// ------------------------------------------------------------------ overlay (HTML)
const ov = () => document.getElementById('overlay');
const $ = id => document.getElementById(id);
export function overlayInit(ep = '') {
  ov().innerHTML = `
  <div id="vig"></div>
  <div id="title"><span id="ttag"><i id="ticon"></i><b id="tlabel"></b></span><span id="ttext"></span></div>
  <div id="counter"><b>GAGAL</b><span id="dots"></span></div>
  <svg id="lines" width="${W}" height="${H}"></svg>
  <div id="pills"></div>
  <div id="cap"></div>
  <div id="badge"></div>
  <div id="big"></div>
  <div id="flash"></div>
  <div id="intro"><div class="bp"></div>
    <svg id="ihouse" viewBox="0 0 420 300"><path pathLength="1" d="M40 280 H380 M70 280 V140 L210 40 L350 140 V280 M150 280 V190 H210 V280 M250 170 H310 V220 H250 Z M30 150 L210 22 L390 150"/></svg>
    <div id="ilogo">${[...'RANCANG'].map(c => `<span>${c}</span>`).join('')}</div>
    <div id="isub">gagal dulu, baru jadi!</div>
    <div id="iep">EPISODE ${ep}</div>
  </div>
  <div id="outro"><div class="bp"></div>
    <svg id="ohouse" viewBox="0 0 420 300"><path d="M40 280 H380 M70 280 V140 L210 40 L350 140 V280 M150 280 V190 H210 V280 M250 170 H310 V220 H250 Z M30 150 L210 22 L390 150"/></svg>
    <div id="o1">Habis ini,</div>
    <div id="o2">mau kita</div>
    <div id="o3">${[...'RANCANG'].map(c => `<span>${c}</span>`).join('')}</div>
    <div id="o4">${[...'APA?'].map(c => `<span>${c}</span>`).join('')}</div>
    <div id="o5"><svg viewBox="0 0 24 24"><path d="M4 4h16v11H8l-4 4z"/></svg>Tulis idemu di komentar</div>
    <div id="ologo">RANCANG</div>
  </div>`;
}
const TAGC = { MASALAH: '#ff4b4b', 'KENAPA?': '#5b6cff', SOLUSI: '#18b36b', PERTAMA: '#ff9f1c', RANCANG: '#ff9f1c', BERHASIL: '#18b36b', SELAMAT: '#18b36b' };
const TAGI = { MASALAH: '!', 'KENAPA?': '?', SOLUSI: '✔', BERHASIL: '★', SELAMAT: '★', PERTAMA: '1', RANCANG: '✎' };
export function setTitle(tag, text, k) {
  const el = $('title');
  el.style.opacity = Math.min(1, k * 1.5);
  el.style.transform = `translateX(calc(-50% + ${(1 - Math.min(1, k)) * -260}px)) scale(${0.85 + 0.15 * k})`;
  const c = TAGC[tag] || '#ff9f1c';
  $('ttag').style.background = c;
  $('tlabel').textContent = tag; $('ticon').textContent = TAGI[tag] || '★'; $('ticon').style.color = c;
  $('ttext').innerHTML = (text || '').replace(/\*(.+?)\*/g, `<em style="color:${c}">$1</em>`);
}
export function setCounter(n, total, k, flash = 0) {
  const el = $('counter');
  el.style.opacity = k; el.style.transform = `scale(${0.5 + 0.5 * k + 0.3 * flash}) rotate(${flash * 6 * Math.sin(flash * 20)}deg)`;
  $('dots').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : ''}">${i < n ? '✕' : ''}</i>`).join('');
}
// teks karaoke: kata yang sedang diucapkan disorot kuning
function chunks(words) {
  const out = []; let cur = [];
  words.forEach((w, i) => {
    cur.push(i);
    const len = cur.reduce((a, j) => a + words[j][0].length + 1, 0);
    if (/[.!?,]$/.test(w[0]) && cur.length >= 2 || len > 24 || cur.length >= 5) { out.push(cur); cur = []; }
  });
  if (cur.length) { if (cur.length === 1 && out.length) out[out.length - 1].push(...cur); else out.push(cur); }
  return out;
}
export function setCaption(words, lt, k) {
  const el = $('cap');
  el.style.opacity = k;
  if (!words || !words.length) { el.innerHTML = ''; return; }
  let ai = -1; words.forEach((w, i) => { if (lt >= w[1] - 0.04) ai = i; });
  const cs = chunks(words);
  const ci = Math.max(0, cs.findIndex(c => c.includes(Math.max(0, ai))));
  const c = cs[ci]; const c0 = words[c[0]][1];
  const kk = ci === 0 ? 1 : backOut(clamp((lt - c0 + 0.05) / 0.25));
  el.style.transform = `translateX(-50%) scale(${0.85 + 0.15 * kk})`;
  el.innerHTML = c.map(i => {
    const w = words[i][0];
    const on = i === ai && lt <= words[i][2] + 0.25 || (i === ai && i === c[c.length - 1]);
    const cls = on ? 'on' : i <= ai ? 'past' : 'fut';
    return `<span class="${cls}">${w}</span>`;
  }).join(' ');
}
export function setBadge(text, k) {
  const el = $('badge');
  el.style.opacity = k; el.style.transform = `scale(${k})`; el.textContent = text || '';
}
export function setBig(html, k) {
  const el = $('big');
  el.style.opacity = k; el.style.transform = `translate(-50%,-50%) scale(${0.7 + 0.3 * k})`; el.innerHTML = html || '';
}
export function setFlash(a) { $('flash').style.opacity = a; }
// intro seragam (0..dur detik)
export function setIntro(t, dur = 3) {
  const el = $('intro');
  if (t >= dur) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  const out = eio(prog(t, dur - 0.5, dur));
  el.style.transform = `translateY(${-out * 105}%)`;
  el.querySelector('.bp').style.transform = `scale(${1.15 - 0.15 * eo(prog(t, 0, 1.2))})`;
  const hp = $('ihouse'); hp.style.strokeDashoffset = 1 - eo(prog(t, 0.05, 1.2));
  hp.style.transform = `translateX(-50%) scale(${0.9 + 0.1 * eo(prog(t, 0, 1.2))})`;
  [...$('ilogo').children].forEach((s, i) => {
    const k = prog(t, 0.45 + i * 0.11, 0.8 + i * 0.11);
    s.style.opacity = k > 0 ? 1 : 0;
    s.style.transform = `translateY(${(1 - backOut(k)) * -260}px) rotate(${(1 - k) * (i % 2 ? 25 : -25)}deg)`;
  });
  const pulse = Math.max(0, 1 - Math.abs(t - 1.42) * 5);
  $('ilogo').style.transform = `translateX(-50%) scale(${1 + 0.08 * pulse})`;
  const s = $('isub'), sk = eo(prog(t, 1.45, 1.85)); s.style.opacity = sk; s.style.transform = `translateX(-50%) translateY(${(1 - sk) * 40}px)`;
  const e = $('iep'), ek = popIn(t, 1.75, 0.35); e.style.opacity = Math.min(1, ek); e.style.transform = `translateX(-50%) scale(${ek}) rotate(-3deg)`;
}
// outro seragam: u = detik sejak outro mulai; ws = waktu kata narasi outro (relatif ke vo)
export function setOutro(u, vo, ws) {
  const el = $('outro');
  if (u < 0) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  const ink = backOut(clamp(u / 0.55));
  el.style.transform = `translateY(${(1 - ink) * -105}%)`;
  const at = (i, fb) => (ws && ws[i] ? vo + ws[i][1] : fb);
  const show = (id, t0, dy = 50) => { const k = eo(prog(u, t0, t0 + 0.35)); const e = $(id); e.style.opacity = k; e.style.transform = `translateX(-50%) translateY(${(1 - k) * dy}px)`; };
  show('o1', at(0, 0.7) - 0.05);
  show('o2', at(2, 1.2) - 0.05);
  const tr = at(4, 1.6) - 0.08, ta = at(5, 2.0) - 0.05;
  [...$('o3').children].forEach((s, i) => { const k = prog(u, tr + i * 0.05, tr + 0.35 + i * 0.05); s.style.opacity = k > 0 ? 1 : 0; s.style.transform = `translateY(${(1 - backOut(k)) * 160 + Math.sin(u * 4 + i * 0.8) * 8}px) scale(${0.4 + 0.6 * backOut(k)})`; });
  [...$('o4').children].forEach((s, i) => { const k = prog(u, ta + i * 0.06, ta + 0.35 + i * 0.06); s.style.opacity = k > 0 ? 1 : 0; s.style.transform = `translateY(${(1 - backOut(k)) * 160 + Math.sin(u * 4 + i * 0.8 + 3) * 8}px) rotate(${Math.sin(u * 3 + i) * 4}deg) scale(${0.4 + 0.6 * backOut(k)})`; });
  const ck = popIn(u, at(6, 2.6) - 0.1, 0.4); const c = $('o5'); c.style.opacity = Math.min(1, ck); c.style.transform = `translateX(-50%) scale(${ck * (1 + 0.03 * Math.sin(u * 6))})`;
  const lg = $('ologo'); lg.style.opacity = eo(prog(u, 0.4, 0.9));
  const oh = $('ohouse'); const hk = popIn(u, 0.35, 0.5); oh.style.opacity = Math.min(1, hk); oh.style.transform = `translateX(-50%) scale(${hk}) rotate(${Math.sin(u * 2.5) * 3}deg)`;
}
const _v = new THREE.Vector3();
export function toScreen(camera, p) {
  _v.set(...p).project(camera);
  return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1];
}
// pills: [{text, at:[x,y,z], dx, dy, k, kind:'pill'|'shout'}]
export function setPills(camera, pills, t = 0) {
  const box = $('pills'); const svg = $('lines');
  let html = '', lines = '';
  pills.forEach((p, idx) => {
    if (p.k <= 0.01) return;
    const [x, y, ok] = toScreen(camera, p.at); if (!ok) return;
    const bob = Math.sin(t * 2.2 + idx * 1.7) * 6;
    let px = x + (p.dx || 0), py = y + (p.dy || 0) + bob;
    const hw = (p.kind === 'shout' ? 62 * p.text.length : 25 * p.text.length + 60) / 2;
    px = Math.max(hw + 24, Math.min(W - hw - 24, px)); py = Math.max(340, Math.min(1380, py));
    if (p.kind === 'shout') {
      html += `<div class="shout" style="left:${px}px;top:${py}px;transform:translate(-50%,-50%) rotate(${(p.rot || -8) + Math.sin(t * 5 + idx) * 2}deg) scale(${p.k})">${p.text}</div>`;
      return;
    }
    const kk = Math.min(1, p.k);
    lines += `<line x1="${x}" y1="${y}" x2="${lerp(x, px, kk)}" y2="${lerp(y, py, kk)}" stroke="#222" stroke-width="11" stroke-linecap="round" opacity="${kk}"/><line x1="${x}" y1="${y}" x2="${lerp(x, px, kk)}" y2="${lerp(y, py, kk)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${kk}"/><circle cx="${x}" cy="${y}" r="${(13 + 3 * Math.sin(t * 6 + idx)) * kk}" fill="#ffd84d" stroke="#222" stroke-width="5"/>`;
    html += `<div class="pill" style="left:${px}px;top:${py}px;transform:translate(-50%,-50%) scale(${p.k})"><i></i>${p.text}</div>`;
  });
  box.innerHTML = html; svg.innerHTML = lines;
}

const F = './node_modules/@fontsource';
export const OVERLAY_CSS = `
${[600, 700, 800, 900].map(w => `@font-face{font-family:'Poppins';font-weight:${w};src:url('${F}/poppins/files/poppins-latin-${w}-normal.woff2') format('woff2')}`).join('\n')}
@font-face{font-family:'Lilita';src:url('${F}/lilita-one/files/lilita-one-latin-400-normal.woff2') format('woff2')}
#overlay{position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;font-family:'Poppins',sans-serif;font-weight:700;overflow:hidden}
#vig{position:absolute;inset:0;background:radial-gradient(ellipse 85% 70% at 50% 48%,rgba(0,0,0,0) 60%,rgba(10,20,40,.38) 100%),linear-gradient(180deg,rgba(10,20,40,.28) 0,rgba(10,20,40,0) 360px,rgba(10,20,40,0) 1380px,rgba(10,20,40,.45) 100%)}
#flash{position:absolute;inset:0;background:#fff;opacity:0}
#title{position:absolute;left:50%;top:150px;transform:translateX(-50%);display:flex;align-items:center;gap:20px;background:#fff;border:7px solid #222;border-radius:64px;padding:12px 38px 12px 12px;box-shadow:0 12px 0 #222;white-space:nowrap}
#ttag{display:flex;align-items:center;gap:12px;color:#fff;font-size:38px;font-weight:800;padding:8px 26px 8px 8px;border-radius:44px;border:5px solid #222;letter-spacing:1px}
#ticon{display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;background:#fff;font-style:normal;font-size:34px;font-weight:900;border:4px solid #222;font-family:'Poppins','Segoe UI Symbol',sans-serif}
#ttext{font-size:50px;font-weight:800;color:#222}
#ttext em{font-style:normal}
#counter{position:absolute;right:40px;top:40px;background:#222;color:#fff;border-radius:40px;padding:10px 22px;display:flex;align-items:center;gap:14px;font-size:32px;font-weight:800;transform-origin:100% 0;border:4px solid #fff;box-shadow:0 6px 0 rgba(0,0,0,.35)}
#dots i{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;border:5px solid #666;margin:0 3px;vertical-align:middle;font-style:normal;font-size:22px;font-family:'Segoe UI Symbol',sans-serif;color:#fff}
#dots i.on{background:#ff3b3b;border-color:#ffb3b3}
#lines{position:absolute;left:0;top:0}
.pill{position:absolute;display:flex;align-items:center;gap:12px;background:#ffd84d;border:6px solid #222;color:#222;font-size:40px;font-weight:800;padding:10px 30px 10px 18px;border-radius:22px;white-space:nowrap;box-shadow:0 9px 0 #222}
.pill i{width:18px;height:18px;border-radius:50%;background:#ff4b8b;border:4px solid #222}
.shout{position:absolute;font-family:'Lilita',sans-serif;font-size:112px;letter-spacing:2px;white-space:nowrap;color:transparent;background:linear-gradient(180deg,#fff7a8 0,#ffd23f 45%,#ff9f1c 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-stroke:7px #222;paint-order:stroke fill;filter:drop-shadow(0 10px 0 #222)}
#cap{position:absolute;left:50%;bottom:235px;width:960px;transform:translateX(-50%);text-align:center;font-size:62px;font-weight:800;line-height:1.35;transform-origin:50% 100%}
#cap span{display:inline-block;padding:0 12px;border-radius:16px;color:#fff;text-shadow:-3px -3px 0 #111,3px -3px 0 #111,-3px 3px 0 #111,3px 3px 0 #111,0px -4px 0 #111,0px 4px 0 #111,-4px 0px 0 #111,4px 0px 0 #111,0 8px 0 #111,0 0 22px rgba(0,0,0,.6)}
#cap span.fut{color:#d9dee8}
#cap span.on{background:#ffd23f;color:#111;-webkit-text-stroke:0;text-shadow:none;border:5px solid #111;box-shadow:0 7px 0 #111;transform:scale(1.08) rotate(-2deg)}
#badge{position:absolute;left:60px;top:300px;background:#222;color:#7ff7ff;font-size:64px;font-weight:800;padding:10px 30px;border-radius:24px;border:6px solid #7ff7ff;transform-origin:0 0}
#big{position:absolute;left:50%;top:44%;text-align:center;color:#fff;font-size:92px;line-height:1.1;-webkit-text-stroke:7px #222;text-shadow:10px 12px 0 #222;width:960px}
#intro,#outro{position:absolute;inset:0;display:none;overflow:hidden}
.bp{position:absolute;inset:-60px;background-color:#1f5fd8;background-image:linear-gradient(rgba(255,255,255,.22) 3px,transparent 3px),linear-gradient(90deg,rgba(255,255,255,.22) 3px,transparent 3px),linear-gradient(rgba(255,255,255,.09) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.09) 2px,transparent 2px);background-size:180px 180px,180px 180px,36px 36px,36px 36px;box-shadow:inset 0 0 260px rgba(0,10,60,.55)}
#ihouse{position:absolute;left:50%;top:420px;width:640px;height:460px;transform:translateX(-50%);fill:none;stroke:#fff;stroke-width:9;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;filter:drop-shadow(0 0 14px rgba(160,220,255,.9))}
#ilogo{position:absolute;left:50%;top:930px;transform:translateX(-50%);white-space:nowrap;font-family:'Lilita',sans-serif;font-size:210px;letter-spacing:4px}
#ilogo span,#o3 span,#o4 span{display:inline-block;color:#ffd23f;-webkit-text-stroke:10px #111;paint-order:stroke fill;text-shadow:0 8px 0 #111,0 16px 0 #ff6f3c,0 22px 0 #111}
#isub{position:absolute;left:50%;top:1215px;transform:translateX(-50%);white-space:nowrap;color:#fff;font-size:54px;font-weight:800;letter-spacing:1px;text-shadow:0 5px 0 rgba(0,0,0,.35)}
#iep{position:absolute;left:50%;top:1340px;transform:translateX(-50%);white-space:nowrap;background:#ff4b8b;color:#fff;font-size:46px;font-weight:900;padding:12px 40px;border-radius:50px;border:6px solid #111;box-shadow:0 9px 0 #111;letter-spacing:3px}
#o1,#o2{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;color:#fff;font-weight:900;text-shadow:0 7px 0 #0b2d75}
#o1{top:470px;font-size:96px}
#o2{top:600px;font-size:110px}
#o3{position:absolute;left:0;right:0;top:790px;text-align:center;white-space:nowrap;font-family:'Lilita',sans-serif;font-size:200px;letter-spacing:2px}
#o4{position:absolute;left:0;right:0;top:1010px;text-align:center;white-space:nowrap;font-family:'Lilita',sans-serif;font-size:240px;letter-spacing:8px}
#ohouse{position:absolute;left:50%;top:170px;width:330px;height:236px;transform:translateX(-50%);fill:none;stroke:#fff;stroke-width:10;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 12px rgba(160,220,255,.9))}
#o4 span{color:#fff;text-shadow:0 8px 0 #111,0 16px 0 #ff4b8b,0 22px 0 #111}
#o5{position:absolute;left:50%;top:1390px;transform:translateX(-50%);display:flex;align-items:center;gap:18px;white-space:nowrap;background:#fff;color:#111;font-size:50px;font-weight:800;padding:18px 44px;border-radius:60px;border:7px solid #111;box-shadow:0 11px 0 #111}
#o5 svg{width:56px;height:56px;fill:#ff4b8b;stroke:#111;stroke-width:2}
#ologo{position:absolute;left:50%;bottom:150px;transform:translateX(-50%);font-family:'Lilita',sans-serif;font-size:60px;color:#fff;letter-spacing:6px;opacity:.85}
`;
