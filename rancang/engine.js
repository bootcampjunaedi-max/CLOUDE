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
  document.getElementById('stage').appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 400);
  const hemi = new THREE.HemisphereLight('#ffffff', '#8a7a60', 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff3dc', 2.2);
  sun.position.set(-8, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 });
  sun.shadow.bias = -0.0008;
  scene.add(sun);
  return { renderer, scene, camera, hemi, sun };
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
  const mkArm = (side) => {
    const a = new THREE.Group(); a.position.set(side * 0.33, 1.32, 0);
    const sl = cyl(0.085, 0.075, 0.55, shirt, 6); sl.position.y = -0.27; a.add(sl);
    const hd = ico(0.08, skin); hd.position.y = -0.58; a.add(hd);
    return a;
  };
  const armL = mkArm(-1), armR = mkArm(1);
  const sweat = new THREE.Group();
  [[0.27, 0.12], [-0.25, 0.18]].forEach(([x, y]) => { const s = ico(0.05, '#6cc6ff'); s.position.set(x, y, 0.1); s.scale.y = 1.5; sweat.add(s); });
  headG.add(sweat);
  root.add(legL, legR, shoeL, shoeR, body, neck, headG, armL, armR);
  g.scale.setScalar(scale);
  return { g, root, legL, legR, body, headG, head, headMat, armL, armR, mouth, sweat, skin: new THREE.Color(skin) };
}

// pose: idle | panic | scratch | cheer | coverEars | shocked | envy | hold | cook | point | relieved | walk
export function pose(p, name, t, extra = {}) {
  const { root, armL, armR, headG, legL, legR, mouth, sweat } = p;
  root.position.set(0, 0, 0); root.rotation.set(0, 0, 0);
  armL.rotation.set(0, 0, 0.12); armR.rotation.set(0, 0, -0.12);
  headG.rotation.set(0, 0, 0); legL.rotation.set(0, 0, 0); legR.rotation.set(0, 0, 0);
  mouth.scale.set(1, 1, 1); sweat.visible = !!extra.sweat;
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
export function overlayInit() {
  ov().innerHTML = `
  <div id="title"><span id="ttag"></span><span id="ttext"></span></div>
  <div id="counter"><b>GAGAL</b><span id="dots"></span></div>
  <svg id="lines" width="${W}" height="${H}"></svg>
  <div id="pills"></div>
  <div id="cap"></div>
  <div id="badge"></div>
  <div id="big"></div>`;
}
const TAGC = { MASALAH: '#ff4b4b', 'KENAPA?': '#5b6cff', SOLUSI: '#18b36b', PERTAMA: '#ff9f1c', RANCANG: '#ff9f1c', BERHASIL: '#18b36b', SELAMAT: '#18b36b' };
export function setTitle(tag, text, k) {
  const el = document.getElementById('title');
  el.style.opacity = k > 0.01 ? 1 : 0;
  el.style.transform = `translateX(-50%) scale(${0.6 + 0.4 * k})`;
  const tg = document.getElementById('ttag');
  tg.textContent = tag; tg.style.background = TAGC[tag] || '#ff9f1c';
  document.getElementById('ttext').innerHTML = (text || '').replace(/\*(.+?)\*/g, `<em style="color:${TAGC[tag] || '#ff9f1c'}">$1</em>`);
}
export function setCounter(n, total, k, flash = 0) {
  const el = document.getElementById('counter');
  el.style.opacity = k; el.style.transform = `scale(${0.5 + 0.5 * k + 0.25 * flash})`;
  document.getElementById('dots').innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
}
export function setCaption(text, k) {
  const el = document.getElementById('cap');
  el.style.opacity = k; el.textContent = text || '';
}
export function setBadge(text, k) {
  const el = document.getElementById('badge');
  el.style.opacity = k; el.style.transform = `scale(${k})`; el.textContent = text || '';
}
export function setBig(html, k) {
  const el = document.getElementById('big');
  el.style.opacity = k; el.style.transform = `translate(-50%,-50%) scale(${0.7 + 0.3 * k})`; el.innerHTML = html || '';
}
const _v = new THREE.Vector3();
export function toScreen(camera, p) {
  _v.set(...p).project(camera);
  return [(_v.x * 0.5 + 0.5) * W, (-_v.y * 0.5 + 0.5) * H, _v.z < 1];
}
// pills: [{text, at:[x,y,z], dx, dy, k, kind:'pill'|'shout'}]
export function setPills(camera, pills) {
  const box = document.getElementById('pills'); const svg = document.getElementById('lines');
  let html = '', lines = '';
  for (const p of pills) {
    if (p.k <= 0.01) continue;
    const [x, y, ok] = toScreen(camera, p.at); if (!ok) continue;
    let px = x + (p.dx || 0), py = y + (p.dy || 0);
    const hw = (p.kind === 'shout' ? 60 * p.text.length : 23 * p.text.length + 50) / 2;
    px = Math.max(hw + 24, Math.min(W - hw - 24, px)); py = Math.max(330, Math.min(1400, py));
    if (p.kind === 'shout') {
      html += `<div class="shout" style="left:${px}px;top:${py}px;transform:translate(-50%,-50%) rotate(${p.rot || -8}deg) scale(${p.k})">${p.text}</div>`;
      continue;
    }
    lines += `<line x1="${x}" y1="${y}" x2="${lerp(x, px, Math.min(1, p.k))}" y2="${lerp(y, py, Math.min(1, p.k))}" stroke="#ff6fa3" stroke-width="7" stroke-linecap="round" opacity="${Math.min(1, p.k)}"/><circle cx="${x}" cy="${y}" r="${12 * Math.min(1, p.k)}" fill="#ff6fa3" stroke="#222" stroke-width="4"/>`;
    html += `<div class="pill" style="left:${px}px;top:${py}px;transform:translate(-50%,-50%) scale(${p.k})">${p.text}</div>`;
  }
  box.innerHTML = html; svg.innerHTML = lines;
}

export const OVERLAY_CSS = `
@font-face{font-family:'Poppins';font-weight:600;src:url('./node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff2') format('woff2')}
#overlay{position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;font-family:'Segoe UI Black','Segoe UI',sans-serif}
#title{position:absolute;left:50%;top:150px;transform:translateX(-50%);display:flex;align-items:center;gap:18px;background:#fff;border:7px solid #222;border-radius:60px;padding:14px 34px 14px 14px;box-shadow:10px 12px 0 #222;white-space:nowrap}
#ttag{color:#fff;font-size:40px;padding:10px 24px;border-radius:40px;border:5px solid #222;letter-spacing:1px}
#ttext{font-size:48px;color:#222}
#ttext em{font-style:normal}
#counter{position:absolute;right:40px;top:40px;background:#222;color:#fff;border-radius:40px;padding:12px 24px;display:flex;align-items:center;gap:14px;font-size:34px;transform-origin:100% 0}
#dots i{display:inline-block;width:30px;height:30px;border-radius:50%;border:5px solid #fff;margin:0 4px;vertical-align:middle}
#dots i.on{background:#ff3b3b;border-color:#ff9a9a}
#lines{position:absolute;left:0;top:0}
.pill{position:absolute;background:#ffd84d;border:6px solid #ff6fa3;color:#222;font-size:40px;padding:12px 30px;border-radius:50px;white-space:nowrap;box-shadow:7px 8px 0 #222}
.shout{position:absolute;color:#ffe14d;font-size:96px;-webkit-text-stroke:6px #222;text-shadow:8px 9px 0 #222;white-space:nowrap}
#cap{position:absolute;left:70px;right:70px;bottom:250px;text-align:center;color:#fff;font-size:50px;line-height:1.22;text-shadow:0 0 6px #000,0 0 14px #000,4px 5px 0 #222;font-family:'Poppins';font-weight:600}
#badge{position:absolute;left:60px;top:300px;background:#222;color:#7ff7ff;font-size:64px;padding:10px 30px;border-radius:24px;border:6px solid #7ff7ff;transform-origin:0 0}
#big{position:absolute;left:50%;top:44%;text-align:center;color:#fff;font-size:92px;line-height:1.1;-webkit-text-stroke:7px #222;text-shadow:10px 12px 0 #222;width:960px}
`;
