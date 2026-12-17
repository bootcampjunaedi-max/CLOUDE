// Generic RANCANG video runner + prop kit. A video = spec {build, shots[16], apply}.
import * as THREE from 'three';
import * as E from './engine.js';
export * from './engine.js';
export { THREE };
const { box, cyl, ico, mat, clamp, prog, eio, eo, popIn, lerp } = E;

export const FIX_LINES = [5, 8, 11, 14];
export const PROB_LINES = [3, 6, 9, 12];
// 0..1 growth of solution idx (0..3): 1 after its line, animated during it
export function fixK(n, lt, idx, t0 = 0.3, t1 = 1.2) {
  const L = FIX_LINES[idx];
  if (n > L) return 1; if (n === L) return eo(prog(lt, t0, t1)); return 0;
}
export const after = (n, line) => n >= line;

// ------------------------------------------------------------------ prop kit
export function room({ x = 0, z = 0, w = 6, d = 4.6, h = 3, wall = '#ffd9a8', floor = '#e8e3da', cut = '#ff9fb8', front = false, tiles = true } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const f = box(w + 0.2, 0.15, d + 0.2, floor); f.position.y = 0.075; g.add(f);
  if (tiles) for (let i = 0; i < Math.floor(w); i++) for (let j = 0; j < Math.floor(d); j++) if ((i + j) % 2) { const t = box(0.95, 0.02, 0.95, E.rng(i * 7 + j)() > 2 ? '#000' : '#d6cfc2'); t.position.set(-w / 2 + i + 0.5, 0.16, -d / 2 + j + 0.5); g.add(t); }
  const back = box(w + 0.2, h, 0.2, wall); back.position.set(0, h / 2, -d / 2); g.add(back);
  const l = box(0.2, h, d, wall); l.position.set(-w / 2, h / 2, 0); g.add(l);
  const r = box(0.2, h, d, wall); r.position.set(w / 2, h / 2, 0); g.add(r);
  if (front) { const fr = box(w + 0.2, h, 0.2, wall); fr.position.set(0, h / 2, d / 2); g.add(fr); }
  else [[-w / 2], [w / 2]].forEach(([xx]) => { const c = box(0.22, h + 0.02, 0.04, cut); c.position.set(xx, h / 2, d / 2 + 0.01); g.add(c); });
  const cf = box(w + 0.22, 0.16, 0.04, cut); cf.position.set(0, 0.08, d / 2 + 0.11); g.add(cf);
  g.userData = { back, l, r, w, d, h };
  return g;
}
export function gableRoof(w, d, rise, color = '#c8553d', over = 0.3) {
  const g = new THREE.Group();
  const half = d / 2 + over, slope = Math.hypot(half, rise), ang = Math.atan2(rise, half);
  [-1, 1].forEach(s => { const p = box(w + over * 2, 0.12, slope, color); p.position.set(0, rise / 2, s * half / 2); p.rotation.x = s * ang; g.add(p); });
  return g;
}
export function shedRoof(w, d, drop, color = '#8e9aa6') {
  const g = new THREE.Group(); const ang = Math.atan2(drop, d);
  const p = box(w, 0.1, Math.hypot(d, drop), color); p.rotation.x = ang; p.position.y = -drop / 2; g.add(p);
  return g;
}
export function pipeBetween(a, b, r = 0.08, color = '#e9eef2') {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const m = cyl(r, r, A.distanceTo(B), color, 8);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}
export function pipePath(pts, r = 0.08, color = '#e9eef2') {
  const g = new THREE.Group();
  for (let i = 0; i < pts.length - 1; i++) g.add(pipeBetween(pts[i], pts[i + 1], r, color));
  for (let i = 1; i < pts.length - 1; i++) { const j = ico(r * 1.25, color, 1); j.position.set(...pts[i]); g.add(j); }
  return g;
}
export function tree(x, z, s = 1, leaf = '#4fae4a') {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
  const tr = cyl(0.16, 0.22, 1.6, '#8a5a35', 6); tr.position.y = 0.8; g.add(tr);
  [[0, 2.1, 0, 0.95], [0.45, 1.75, 0.2, 0.65], [-0.4, 1.8, -0.2, 0.7]].forEach(([a, b, c, r]) => { const l = ico(r, leaf); l.position.set(a, b, c); g.add(l); });
  return g;
}
export function bush(x, z, s = 1) { const b = ico(0.5 * s, '#5bb84f'); b.position.set(x, 0.35 * s, z); b.scale.y = 0.75; return b; }
export function waterBox(w, h, d, color = '#5fb2ff', op = 0.75) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, transparent: true, opacity: op, flatShading: true }));
  return m;
}
export function tank(color = '#2f6fd6') { // water tower (toren)
  const g = new THREE.Group();
  const b = cyl(0.55, 0.55, 1.1, color, 10); b.position.y = 0.55; g.add(b);
  const lid = cyl(0.3, 0.58, 0.18, color, 10); lid.position.y = 1.19; g.add(lid);
  for (let i = 0; i < 3; i++) { const r = cyl(0.57, 0.57, 0.05, '#1d4fa6', 10); r.position.y = 0.25 + i * 0.3; g.add(r); }
  return g;
}
export function car(color = '#ff5a4a') {
  const g = new THREE.Group();
  const b = box(1.8, 0.55, 3.6, color); b.position.y = 0.55; g.add(b);
  const c = box(1.6, 0.5, 1.9, color); c.position.set(0, 1.05, -0.2); g.add(c);
  const w1 = box(1.62, 0.36, 1.7, '#9ad8ff'); w1.position.set(0, 1.07, -0.2); g.add(w1);
  [[-0.9, 1.1], [0.9, 1.1], [-0.9, -1.1], [0.9, -1.1]].forEach(([x, z]) => { const w = cyl(0.33, 0.33, 0.25, '#222', 10); w.rotation.z = Math.PI / 2; w.position.set(x, 0.33, z); g.add(w); });
  [[-0.55, 1.81], [0.55, 1.81]].forEach(([x, z]) => { const l = box(0.35, 0.15, 0.05, '#fff6a0', { emissive: '#fff0a0', emissiveIntensity: 0.4 }); l.position.set(x, 0.65, z); g.add(l); });
  return g;
}
export function motor(color = '#2d6cdf') {
  const g = new THREE.Group();
  [[0.75], [-0.75]].forEach(([z]) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 6, 12), mat('#222')); w.rotation.y = Math.PI / 2; w.position.set(0, 0.32, z); g.add(w); });
  const b = box(0.35, 0.35, 1.2, color); b.position.set(0, 0.6, 0); g.add(b);
  const s = box(0.38, 0.12, 0.7, '#222'); s.position.set(0, 0.84, -0.2); g.add(s);
  const h = box(0.7, 0.06, 0.06, '#333'); h.position.set(0, 1.1, 0.62); g.add(h);
  const st = cyl(0.04, 0.04, 0.55, '#444'); st.position.set(0, 0.85, 0.6); st.rotation.x = -0.4; g.add(st);
  return g;
}
export function chicken(color = '#fffaf0') {
  const g = new THREE.Group();
  const b = ico(0.22, color); b.scale.set(1, 0.85, 1.2); b.position.y = 0.3; g.add(b);
  const h = ico(0.12, color); h.position.set(0, 0.5, 0.2); g.add(h);
  const c = box(0.04, 0.08, 0.1, '#e33'); c.position.set(0, 0.63, 0.2); g.add(c);
  const k = box(0.05, 0.04, 0.08, '#f5a623'); k.position.set(0, 0.48, 0.33); g.add(k);
  [-0.07, 0.07].forEach(x => { const l = cyl(0.02, 0.02, 0.18, '#f5a623', 4); l.position.set(x, 0.09, 0); g.add(l); });
  return g;
}
export function goat(color = '#f2efe6') {
  const g = new THREE.Group();
  const b = box(0.5, 0.45, 0.9, color); b.position.y = 0.75; g.add(b);
  const h = box(0.3, 0.32, 0.38, color); h.position.set(0, 1.05, 0.55); g.add(h);
  [-0.09, 0.09].forEach(x => { const hn = cyl(0.02, 0.05, 0.25, '#8a7a60', 4); hn.position.set(x, 1.3, 0.48); hn.rotation.x = -0.5; g.add(hn); });
  const beard = box(0.08, 0.14, 0.05, '#ddd'); beard.position.set(0, 0.85, 0.72); g.add(beard);
  [[-0.17, 0.3], [0.17, 0.3], [-0.17, -0.3], [0.17, -0.3]].forEach(([x, z]) => { const l = cyl(0.05, 0.05, 0.55, '#d8d2c4', 5); l.position.set(x, 0.27, z); g.add(l); });
  [-0.08, 0.08].forEach(x => { const e = ico(0.03, '#111'); e.position.set(x, 1.1, 0.75); g.add(e); });
  return g;
}
export function cat(color = '#ff9f43') {
  const g = new THREE.Group();
  const b = box(0.3, 0.25, 0.6, color); b.position.y = 0.3; g.add(b);
  const h = box(0.28, 0.24, 0.24, color); h.position.set(0, 0.52, 0.33); g.add(h);
  [-0.09, 0.09].forEach(x => { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), mat(color)); ear.position.set(x, 0.7, 0.33); g.add(ear); const e = ico(0.025, '#111'); e.position.set(x * 0.7, 0.55, 0.46); g.add(e); });
  const tail = cyl(0.03, 0.03, 0.45, color, 4); tail.position.set(0, 0.5, -0.38); tail.rotation.x = -0.6; g.add(tail);
  [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.2], [0.1, -0.2]].forEach(([x, z]) => { const l = cyl(0.035, 0.035, 0.2, color, 4); l.position.set(x, 0.1, z); g.add(l); });
  return g;
}
export function fish(color = '#ff8c2a') {
  const g = new THREE.Group();
  const b = ico(0.12, color); b.scale.set(0.6, 0.8, 1.6); g.add(b);
  const t = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 4), mat(color)); t.rotation.x = -Math.PI / 2; t.position.z = -0.25; g.add(t);
  return g;
}
export function lampPost(h = 4, color = '#4a4f5a') {
  const g = new THREE.Group();
  const p = cyl(0.07, 0.1, h, color, 6); p.position.y = h / 2; g.add(p);
  const head = box(0.5, 0.18, 0.35, color); head.position.set(0, h, 0.15); g.add(head);
  const bulb = box(0.42, 0.05, 0.28, '#fff7c0', { emissive: '#fff2a0', emissiveIntensity: 0 }); bulb.position.set(0, h - 0.1, 0.15); g.add(bulb);
  g.userData.bulb = bulb;
  return g;
}
export function netWall(w, h, color = '#e9eef2') { // grid of thin bars
  const g = new THREE.Group();
  const n = Math.round(w / 0.4), m = Math.round(h / 0.4);
  for (let i = 0; i <= n; i++) { const b = box(0.025, h, 0.025, color); b.position.set(-w / 2 + i * w / n, h / 2, 0); b.castShadow = false; g.add(b); }
  for (let j = 0; j <= m; j++) { const b = box(w, 0.025, 0.025, color); b.position.set(0, j * h / m, 0); b.castShadow = false; g.add(b); }
  return g;
}

// ------------------------------------------------------------------ dunia di sekitar diorama
function buildWorld(scene, O, gw, gd, clear, depth = 2.75) {
  const r = E.rng(77); const GY = -Math.max(2.9, depth + 0.1);
  O.world = new THREE.Group(); scene.add(O.world);
  const meadow = new THREE.Mesh(new THREE.CircleGeometry(160, 40), mat('#8fd17a')); meadow.rotation.x = -Math.PI / 2; meadow.position.y = GY; meadow.receiveShadow = true; O.world.add(meadow);
  // bukit jauh
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * Math.PI * 2 + r() * 0.2, R = 55 + r() * 35;
    const h = ico(8 + r() * 10, ['#6fbf62', '#5fae58', '#7fca6a', '#86b8d8'][i % 4 === 3 ? 3 : i % 3], 1);
    h.scale.y = 0.45 + r() * 0.3; h.position.set(Math.cos(a) * R, GY, Math.sin(a) * R); h.castShadow = false; O.world.add(h);
  }
  // pohon di sekeliling
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2, R = Math.max(gw, gd) * 0.75 + 3 + r() * 22;
    const tr = tree(Math.cos(a) * R, Math.sin(a) * R, 0.9 + r() * 0.9, ['#4fae4a', '#3f9c45', '#66bb55', '#8cc84b'][i % 4]);
    tr.position.y = GY; tr.rotation.y = r() * 6; O.world.add(tr);
  }
  // awan
  O.clouds = [];
  for (let i = 0; i < 12; i++) {
    const c = new THREE.Group(); const n = 3 + Math.floor(r() * 3);
    for (let j = 0; j < n; j++) { const p = ico(1.2 + r() * 1.3, '#ffffff', 1); p.position.set(j * 1.5 - n * 0.7, r() * 0.6, r() * 0.8); p.scale.y = 0.7; p.castShadow = false; p.receiveShadow = false; c.add(p); }
    c.userData = { x: (r() - 0.5) * 90, v: 0.25 + r() * 0.35 };
    c.position.set(c.userData.x, 16 + r() * 10, -25 - r() * 45); O.world.add(c); O.clouds.push(c);
  }
  // burung
  O.birds = [];
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Group();
    [-1, 1].forEach(sd => { const w = box(0.5, 0.03, 0.18, '#2b2b35'); w.geometry.translate(sd * 0.25, 0, 0); b.add(w); });
    O.world.add(b); O.birds.push(b);
  }
  // rumput, bunga & batu di tepi tanah diorama (pita 0,8 m) + zona tambahan
  const inClear = (x, z) => clear.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  const tuftGeo = new THREE.ConeGeometry(0.035, 0.12, 4);
  const tufts = new THREE.InstancedMesh(tuftGeo, mat('#5cb84e'), 900); let ti = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < 4000 && ti < 900; i++) {
    const x = (r() - 0.5) * (gw - 0.2), z = (r() - 0.5) * (gd - 0.2);
    const edge = Math.min(gw / 2 - Math.abs(x), gd / 2 - Math.abs(z));
    if (edge > 0.8 || inClear(x, z)) continue;
    for (let k = 0; k < 3 && ti < 900; k++) {
      e.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(x + (r() - 0.5) * 0.12, 0.07, z + (r() - 0.5) * 0.12), q, new THREE.Vector3(1, 0.7 + r() * 0.8, 1));
      tufts.setMatrixAt(ti++, m4);
    }
  }
  tufts.count = ti; tufts.castShadow = false; tufts.receiveShadow = true; scene.add(tufts);
  for (let i = 0; i < 400; i++) {
    const x = (r() - 0.5) * (gw - 0.3), z = (r() - 0.5) * (gd - 0.3);
    const edge = Math.min(gw / 2 - Math.abs(x), gd / 2 - Math.abs(z));
    if (edge > 0.7 || inClear(x, z) || r() > 0.25) continue;
    if (r() < 0.6) { const f = new THREE.Group(); const st = cyl(0.012, 0.012, 0.18, '#3f8f3a', 4); st.position.y = 0.09; f.add(st); const bl = ico(0.05, ['#ff6fa3', '#ffd23f', '#ffffff', '#b07cff'][i % 4]); bl.position.y = 0.19; f.add(bl); f.position.set(x, 0, z); scene.add(f); }
    else { const s = ico(0.07 + r() * 0.08, '#b8b2a8'); s.scale.y = 0.5; s.position.set(x, 0.02, z); scene.add(s); }
  }
}

// ------------------------------------------------------------------ runner
export function makeVideo(spec) {
  const build = (ctx) => {
    const { scene } = ctx; const O = {};
    const G = spec.ground || {};
    O.ground = E.groundBlock(G.w || 13, G.d || 10.5, G.layers); scene.add(O.ground);
    buildWorld(scene, O, G.w || 13, G.d || 10.5, spec.clear || [], G.layers ? G.layers.reduce((a, l) => a + l[1], 0) : 2.75);
    O.owner = E.person(spec.ownerLook || { shirt: '#ff7a59', pants: '#2f4a7a' }); scene.add(O.owner.g);
    O.neighbor = E.person({ shirt: '#8e6cff', pants: '#3b3b3b', hair: '#5a3a1a', skin: '#e8b48a' }); scene.add(O.neighbor.g);
    const F = spec.fence || { x: 5.0, z0: -5.0, z1: 5.0 };
    O.fence = new THREE.Group(); scene.add(O.fence);
    const nseg = Math.round((F.z1 - F.z0) / 1.15);
    for (let i = 0; i < nseg; i++) { const b = box(0.35, 2.0, (F.z1 - F.z0) / nseg, i % 2 ? '#d98a6a' : '#cf7c5c'); b.position.set(F.x, 1.0, F.z0 + (i + 0.5) * (F.z1 - F.z0) / nseg); O.fence.add(b); }
    const cap = box(0.5, 0.12, F.z1 - F.z0 + 0.2, '#b9b2a6'); cap.position.set(F.x, 2.06, (F.z0 + F.z1) / 2); O.fence.add(cap);
    for (let i = 0; i <= nseg; i++) { const z = F.z0 + i * (F.z1 - F.z0) / nseg; const pl = box(0.48, 2.25, 0.32, '#bf6e50'); pl.position.set(F.x, 1.12, z); O.fence.add(pl); const pc = box(0.58, 0.1, 0.42, '#a9a296'); pc.position.set(F.x, 2.28, z); O.fence.add(pc); }
    for (let i = 0; i < nseg; i++) for (let r = 0; r < 4; r++) { const ln = box(0.37, 0.025, (F.z1 - F.z0) / nseg - 0.34, '#e8a487'); ln.position.set(F.x, 0.4 + r * 0.42, F.z0 + (i + 0.5) * (F.z1 - F.z0) / nseg); ln.castShadow = false; O.fence.add(ln); }
    O.neighborAt = [F.x + 0.8, 0.75, (F.z0 + F.z1) / 2 * 0 + (F.nz ?? 0.5)];
    // sun
    O.sun = new THREE.Group(); O.sun.position.set(...(spec.sunAt || [-5.5, 12, -5]));
    O.sun.add(ico(1.1, '#ffd23f', 1, { emissive: '#ffb300', emissiveIntensity: 0.9 }));
    for (let i = 0; i < 10; i++) { const ray = box(0.18, 0.7, 0.18, '#ffd23f', { emissive: '#ffb300', emissiveIntensity: 0.8 }); const a = i / 10 * Math.PI * 2; ray.position.set(Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0); ray.rotation.z = a - Math.PI / 2; O.sun.add(ray); }
    scene.add(O.sun);
    O.moon = ico(0.8, '#fff6c8', 1, { emissive: '#fff0b0', emissiveIntensity: 0.8 }); O.moon.position.set(...(spec.sunAt || [-5.5, 12, -5])); scene.add(O.moon);
    // pools
    O.arrows = Array.from({ length: 16 }, () => { const a = E.arrow('#ffffff'); a.children.forEach(c => c.material = c.material.clone()); scene.add(a); return a; });
    O.puffs = Array.from({ length: 70 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: '#fff', transparent: true, flatShading: true, depthWrite: false })); scene.add(m); return m; });
    O.rain = E.rain(650, [13, 13, 10.5]); scene.add(O.rain);
    O.confetti = new THREE.Group(); scene.add(O.confetti);
    const cr = E.rng(4);
    for (let i = 0; i < 70; i++) { const c = box(0.12, 0.02, 0.08, ['#ff4b4b', '#ffd23f', '#18b36b', '#5b6cff', '#ff6fa3'][i % 5]); c.userData = [(cr() - 0.5) * 10, cr() * 8, (cr() - 0.5) * 6, cr() * 6]; O.confetti.add(c); }
    O.micro = new THREE.Group(); O.micro.position.set(100, 0, 0); scene.add(O.micro);
    const mf = box(18, 0.2, 12, '#1f2a44'); mf.position.y = -4.5; O.micro.add(mf);
    O.nightLight = new THREE.PointLight('#fff2c0', 0, 16, 1.2); scene.add(O.nightLight);
    spec.build(ctx, O);
    return O;
  };

  const frame = (ctx, O, line, lt, t) => {
    const { camera } = ctx;
    const n = line.i, d = line.end - line.start, p = clamp(lt / d);
    const S = {
      owner: { pose: 'idle', at: spec.ownerAt || [0, 0.15, 1.5], rot: 0 }, neighbor: null,
      rain: 0, sun: true, night: 0, arrows: [], puffs: [], pills: [], confetti: 0, crane: 0, bigText: null, badge: null, micro: false,
      held: false, sky: null,
    };
    // generic beats
    if (n === 2) S.neighbor = { pose: 'shocked', rot: -1.2 };
    if (n === 15) { S.owner.pose = 'cheer'; S.confetti = prog(lt, 0.1, 3.5); S.neighbor = { pose: 'shocked', rot: -1.2 }; }
    if (n === 16) { S.owner.pose = 'cheer'; S.neighbor = { pose: 'envy', rot: -1.2 }; S.crane = eio(prog(lt, d * 0.35, d + 1.2)) * 0.8; }
    if (PROB_LINES.includes(n)) S.owner.pose = 'panic';
    if ([4, 7, 10, 13].includes(n)) S.owner.pose = 'scratch';
    if (FIX_LINES.includes(n)) S.owner.pose = 'relieved';
    if (n === 1) S.owner.pose = 'hold';
    const shot = spec.shots[n - 1];
    shot.set && shot.set(S, lt, d, t, O, n);
    spec.apply && spec.apply(S, O, n, lt, t, d, ctx);

    // people
    const ow = S.owner; O.owner.g.visible = !ow.hidden; O.owner.g.position.set(...ow.at); O.owner.g.rotation.y = ow.rot || 0; E.pose(O.owner, ow.pose, t * 0.7, ow);
    if (S.neighbor) { const nb = S.neighbor; O.neighbor.g.visible = true; O.neighbor.g.position.set(...(nb.at || O.neighborAt)); O.neighbor.g.rotation.y = nb.rot ?? -1.2; E.pose(O.neighbor, nb.pose, lt * 0.8, nb); }
    else O.neighbor.g.visible = false;
    // sky / light
    const day = new THREE.Color(S.sky || (S.rain > 0.3 ? '#8fa3b8' : '#bfe6ff'));
    const bg = S.micro ? new THREE.Color('#1b2440') : day.lerp(new THREE.Color('#1a2140'), S.night);
    ctx.scene.background.copy(bg);
    const topC = bg.clone().lerp(new THREE.Color(S.night > 0.5 || S.micro ? '#0b1030' : '#3a9cff'), S.micro ? 0.4 : 0.45);
    const botC = bg.clone().lerp(new THREE.Color('#ffffff'), S.night > 0.5 || S.micro ? 0.05 : 0.5);
    ctx.sky.material.uniforms.top.value.copy(topC); ctx.sky.material.uniforms.bot.value.copy(botC);
    ctx.scene.fog.color.copy(botC);
    O.world.visible = !S.micro; O.clouds.forEach((c, i) => { c.position.x = c.userData.x + ((t * c.userData.v) % 60) - 30; });
    O.birds.forEach((b, i) => { const a = t * 0.12 + i * 2.1; b.position.set(Math.cos(a) * (18 + i * 3), 11 + i * 1.3 + Math.sin(t + i), Math.sin(a) * (14 + i * 2) - 8); b.rotation.y = -a; b.children.forEach((w, j) => w.rotation.z = (j ? -1 : 1) * (0.3 + 0.5 * Math.sin(t * 9 + i))); b.visible = S.night < 0.5 && S.rain < 0.3; });
    ctx.sun.intensity = (S.rain > 0.3 ? 0.9 : 2.2) * (1 - 0.85 * S.night);
    ctx.hemi.intensity = (S.rain > 0.3 ? 0.8 : 1.1) * (1 - 0.6 * S.night);
    O.sun.visible = S.sun && S.rain < 0.3 && S.night < 0.5; O.sun.rotation.z = t * 0.4;
    O.moon.visible = S.night > 0.5;
    O.nightLight.intensity = 0;
    E.updateRain(O.rain, t, S.rain);
    // arrows
    O.arrows.forEach((a, i) => {
      const s = S.arrows[i];
      if (!s) { a.visible = false; return; }
      a.children.forEach(c => { c.material.color.set(s.c); c.material.emissive.set(s.c); });
      E.setArrow(a, s.from, s.to, s.r || 0.08, s.k ?? 1);
    });
    // puffs
    let pi = 0;
    for (const pf of S.puffs) {
      const cnt = pf.n || 8;
      for (let j = 0; j < cnt && pi < O.puffs.length; j++, pi++) {
        const m = O.puffs[pi]; const ph = (t * (pf.speed || 0.45) + j / cnt) % 1;
        const r = E.rng(j * 13 + 7)(); const r2 = E.rng(j * 31 + 3)();
        const dir = pf.dir || [0, 1, 0];
        m.visible = (pf.k ?? 1) > 0.02;
        m.position.set(pf.at[0] + (r - 0.5) * (pf.spread || 0.8) + dir[0] * ph * (pf.rise || 1.6), pf.at[1] + dir[1] * ph * (pf.rise || 1.6), pf.at[2] + (r2 - 0.5) * (pf.spread || 0.8) + dir[2] * ph * (pf.rise || 1.6));
        m.scale.setScalar((pf.size || 0.25) * (0.5 + ph) * (pf.k ?? 1));
        m.material.color.set(pf.color || '#ffffff'); m.material.opacity = (1 - ph) * (pf.op || 0.75);
      }
    }
    for (; pi < O.puffs.length; pi++) O.puffs[pi].visible = false;
    // confetti
    O.confetti.visible = S.confetti > 0;
    O.confetti.children.forEach((c, i) => { const [x, y0, z, s] = c.userData; c.position.set(x, 9 - ((y0 + S.confetti * 9 + s) % 9), z); c.rotation.set(t * 3 + s, t * 2 + i, 0); });
    O.micro.visible = !!S.micro;
    // camera
    const [cp, ct, fov, push] = shot.cam;
    const k = eio(p) * (push ?? 0.12);
    const pos = new THREE.Vector3(...cp), tgt = new THREE.Vector3(...ct);
    pos.lerp(tgt, k);
    { const ang = (eio(p) - 0.5) * (shot.orbit ?? 0.1); const dx = pos.x - tgt.x, dz = pos.z - tgt.z; pos.x = tgt.x + dx * Math.cos(ang) - dz * Math.sin(ang); pos.z = tgt.z + dx * Math.sin(ang) + dz * Math.cos(ang); }
    if (S.crane > 0) { pos.lerp(new THREE.Vector3(7, 26, 16), S.crane); tgt.lerp(new THREE.Vector3(0, 0, 0), S.crane); }
    camera.position.copy(pos); camera.fov = fov || 48; camera.updateProjectionMatrix(); camera.lookAt(tgt); camera.updateMatrixWorld();
    // overlay
    E.setTitle(shot.title[0], shot.title[1], n === 1 ? 1 : popIn(lt, 0.05, 0.5));
    E.setFlash(n === 1 ? 0 : 0.45 * Math.max(0, 1 - lt / 0.3));
    const fails = PROB_LINES.filter(c => n > c || (n === c && lt > 0.3)).length;
    const flash = PROB_LINES.includes(n) ? Math.max(0, 1 - Math.abs(lt - 0.45) * 4) : 0;
    E.setCounter(fails, 4, n === 1 ? popIn(lt, d * 0.62) : 1, flash);
    E.setBadge(S.badge, S.badge ? popIn(lt, 0.1) : 0);
    E.setPills(camera, S.pills, t);
    E.setBig(S.bigText, S.bigText ? popIn(lt, d * 0.42 + 0.1, 0.5) : 0);
    E.setCaption(line.words, lt, S.bigText ? 0 : 1);
  };
  return { build, frame };
}

// convenience: pill
export const pill = (text, at, dx, dy, lt, t0 = 0.5) => ({ text, at, dx, dy, k: popIn(lt, t0 * 1.15 + 0.15, 0.5) });
export const shout = (text, at, lt, t0 = 0.3, rot = -8, dx = 0, dy = 0) => ({ kind: 'shout', text, at, dx, dy, rot, k: popIn(lt, t0 * 1.15 + 0.1, 0.45) });
export const arr = (c, from, to, k = 1, r = 0.08) => ({ c, from, to, k, r });
export const BLUE = '#2d8cff', YELLOW = '#ffc400', RED = '#ff4b3a', GREEN = '#2fbf5a', GRAY = '#9aa3ad';

// 3D signboard with text (canvas texture)
export function sign(text, w = 1.6, h = 0.6, bg = '#ffd23f', fg = '#222') {
  const cw = 512, ch = Math.round(512 * h / w);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const x = c.getContext('2d');
  x.fillStyle = '#222'; x.fillRect(0, 0, cw, ch);
  x.fillStyle = bg; x.fillRect(10, 10, cw - 20, ch - 20);
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
  let fs = ch * 0.62; x.font = `600 ${fs}px Poppins`;
  while (x.measureText(text).width > cw - 50 && fs > 10) { fs -= 2; x.font = `600 ${fs}px Poppins`; }
  x.fillText(text, cw / 2, ch / 2 + fs * 0.05);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const side = mat('#222');
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), [side, side, side, side, new THREE.MeshLambertMaterial({ map: tex }), side]);
  m.castShadow = true;
  return m;
}
