// No. 9 — Atap tembus cahaya di dapur
import * as THREE from 'three';
import * as E from '../engine.js';
const { box, cyl, ico, mat, arrow, setArrow, person, pose, popIn, prog, eio, eo, lerp, clamp } = E;

export function build(ctx) {
  const { scene } = ctx;
  const O = {};
  // ground + lot
  O.ground = E.groundBlock(13, 10.5);
  scene.add(O.ground);
  // path tiles
  for (let i = 0; i < 5; i++) { const s = box(0.9, 0.06, 0.9, '#d9d2c3'); s.position.set(-0.5 + (i % 2) * 0.15, 0.03, 3.0 + i * 0.0); s.position.x = -2.6 + i * 1.05; scene.add(s); }

  // house (kitchen cutaway)
  const house = new THREE.Group(); scene.add(house); O.house = house;
  const wallC = '#ffd9a8', cutC = '#ff9fb8';
  const parts = [];
  const add = (m, order) => { house.add(m); parts.push([m, order, m.scale.clone()]); return m; };
  const floor = add(box(6.4, 0.15, 4.9, '#e8e3da'), 0); floor.position.set(-0.5, 0.075, -0.25);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) { const t = box(0.88, 0.02, 0.9, '#d6cfc2'); t.position.set(-3.4 + i * 0.92 + 0.46, 0.16, -2.5 + j * 0.92 + 0.45); floor.add(t); t.position.sub(floor.position); }
  const back = add(box(6.4, 3.75, 0.22, wallC), 1); back.position.set(-0.5, 1.875, -2.6); O.back = back;
  const left = add(box(0.22, 3.0, 4.9, wallC), 1); left.position.set(-3.6, 1.5, -0.25);
  const right = add(box(0.22, 3.0, 4.9, wallC), 1); right.position.set(2.6, 1.5, -0.25);
  // cut faces (cross-section) on the front ends
  [[-3.6, 1.5], [2.6, 1.5]].forEach(([x, y]) => { const c = box(0.24, 3.02, 0.04, cutC); c.position.set(x, y, 2.2); add(c, 1); });
  const cutFloor = box(6.42, 0.16, 0.04, cutC); cutFloor.position.set(-0.5, 0.08, 2.2); add(cutFloor, 0);
  // window on back wall
  const win = box(1.4, 1.0, 0.05, '#9ad8ff'); win.position.set(1.2, 1.9, -2.47); add(win, 2);
  // kitchen counter + stove + wok
  const counter = add(box(3.2, 0.9, 0.8, '#5aa9a0'), 2); counter.position.set(-1.9, 0.45, -2.05);
  const top = box(3.25, 0.08, 0.85, '#f4f1ea'); top.position.set(0, 0.49, 0); counter.add(top);
  const stove = box(0.9, 0.1, 0.55, '#333'); stove.position.set(0.4, 0.58, 0.05); counter.add(stove);
  const wok = new THREE.Mesh(new THREE.SphereGeometry(0.33, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#2b2b2b', { side: THREE.DoubleSide }));
  wok.position.set(0.4, 0.95, 0.05); counter.add(wok); O.wokWorld = [-1.5, 1.4, -2.0];
  for (let i = 0; i < 6; i++) { const v = ico(0.08, '#3fa34d'); v.position.set(0.4 + Math.cos(i) * 0.15, 0.86, 0.05 + Math.sin(i * 2) * 0.12); counter.add(v); }
  const shelf = add(box(1.6, 0.08, 0.35, '#b07a4f'), 2); shelf.position.set(-2.4, 2.2, -2.35);
  for (let i = 0; i < 3; i++) { const j = cyl(0.12, 0.12, 0.3, ['#ff7a59', '#ffd23f', '#6cc6ff'][i], 8); j.position.set(-0.5 + i * 0.5, 0.2, 0); shelf.add(j); }
  const table = add(box(1.2, 0.08, 0.8, '#c98d5a'), 2); table.position.set(1.3, 0.8, 0.2);
  [[-0.5, -0.32], [0.5, -0.32], [-0.5, 0.32], [0.5, 0.32]].forEach(([x, z]) => { const l = box(0.08, 0.76, 0.08, '#a06b3f'); l.position.set(x, -0.4, z); table.add(l); });
  // vents on top of back wall (hidden until solution)
  O.vents = new THREE.Group(); O.vents.position.set(-0.5, 3.35, -2.48); house.add(O.vents);
  for (let i = 0; i < 6; i++) { const s = box(0.9, 0.08, 0.12, '#5f6b7a'); s.position.set(-2.4 + i * 0.95, 0, 0.02); s.rotation.x = 0.5; O.vents.add(s); }
  O.ventHole = box(5.8, 0.45, 0.05, '#2a3440'); O.ventHole.position.set(0, 0, -0.02); O.vents.add(O.ventHole);

  // roof: pivot at back-top edge, slopes down toward +z
  O.roofPivot = new THREE.Group(); O.roofPivot.position.set(-0.5, 3.78, -2.75); house.add(O.roofPivot);
  O.roof = new THREE.Group(); O.roofPivot.add(O.roof);
  O.panels = []; O.tiles = [];
  const clearM = new THREE.MeshLambertMaterial({ color: '#bfe9ff', transparent: true, opacity: 0.42, flatShading: true, side: THREE.DoubleSide });
  const tintM = new THREE.MeshLambertMaterial({ color: '#8fb6cf', transparent: true, opacity: 0.7, flatShading: true, side: THREE.DoubleSide });
  O.clearM = clearM; O.tintM = tintM;
  const PW = 1.72, L = 5.6;
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group();
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(PW - 0.04, 0.04, L), clearM); sheet.position.z = L / 2; p.add(sheet);
    for (let r = 0; r < 4; r++) { const rib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, L), clearM); rib.position.set(-PW / 2 + 0.2 + r * 0.43, 0.04, L / 2); p.add(rib); }
    p.position.x = -1.5 * PW + i * PW; p.userData.sheet = sheet;
    O.roof.add(p); O.panels.push(p);
    // tiles version
    const tg = new THREE.Group(); tg.position.copy(p.position);
    for (let r = 0; r < 9; r++) { const tl = box(PW, 0.12, 0.68, r % 2 ? '#c8553d' : '#b94a34'); tl.position.set(0, 0.06 + (r % 2) * 0.02, 0.32 + r * 0.62); tl.rotation.x = -0.08; tg.add(tl); }
    O.roof.add(tg); O.tiles.push(tg);
  }
  // seal strips between panels
  O.seals = [];
  for (let i = 0; i < 3; i++) { const s = box(0.12, 0.1, L, '#1d1d1d'); s.position.set(-PW + i * PW, 0.05, L / 2); O.roof.add(s); O.seals.push(s); }
  // damper layer under roof
  O.damper = box(4 * PW, 0.12, L - 0.2, '#c9ccd3'); O.damper.position.set(0, -0.14, L / 2); O.roof.add(O.damper);
  // gutter at the low edge
  O.gutter = cyl(0.16, 0.16, 4 * PW + 0.3, '#8e9aa6', 8); O.gutter.rotation.z = Math.PI / 2; O.gutter.position.set(0, -0.12, L + 0.05); O.roof.add(O.gutter);
  // moss + puddles + dust on roof
  O.moss = []; const r = E.rng(9);
  for (let i = 0; i < 46; i++) { const m = ico(0.12 + r() * 0.16, i % 2 ? '#3f8f3a' : '#5aa845'); m.scale.y = 0.35; m.position.set((r() - 0.5) * 6.4, 0.07, 0.4 + r() * 5); m.userData.th = r(); O.roof.add(m); O.moss.push(m); }
  O.puddles = [];
  for (let i = 0; i < 9; i++) { const p = cyl(0.3 + r() * 0.25, 0.3, 0.02, '#5fb2ff', 10, { transparent: true, opacity: 0.8 }); p.position.set((r() - 0.5) * 6, 0.06, 1 + r() * 4); O.roof.add(p); O.puddles.push(p); }
  O.parts = parts;

  // sun
  O.sun = new THREE.Group(); O.sun.position.set(-5.5, 11.5, -5);
  const sb = ico(1.1, '#ffd23f', 1, { emissive: '#ffb300', emissiveIntensity: 0.9 }); O.sun.add(sb);
  for (let i = 0; i < 10; i++) { const ray = box(0.18, 0.7, 0.18, '#ffd23f', { emissive: '#ffb300', emissiveIntensity: 0.8 }); const a = i / 10 * Math.PI * 2; ray.position.set(Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0); ray.rotation.z = a - Math.PI / 2; O.sun.add(ray); }
  scene.add(O.sun);
  O.sunArrows = [0, 1, 2].map(() => { const a = arrow('#ffc400'); scene.add(a); return a; });
  O.heatArrows = [0, 1, 2, 3].map(() => { const a = arrow('#ff4b3a'); scene.add(a); return a; });
  O.waterArrows = [0, 1, 2].map(() => { const a = arrow('#2d8cff'); scene.add(a); return a; });
  O.heatLight = new THREE.PointLight('#ff5a2a', 0, 9, 1.5); O.heatLight.position.set(-0.5, 2.2, 0); scene.add(O.heatLight);
  O.beamLight = new THREE.PointLight('#fff1b0', 0, 8, 1.5); O.beamLight.position.set(-0.5, 2.8, -0.5); scene.add(O.beamLight);
  // light beams through roof
  O.beams = new THREE.Group(); scene.add(O.beams);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.9, 3.2, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); b.position.set(-2.4 + i * 1.6, 1.8, -0.6); O.beams.add(b); }
  // drip
  O.drop = ico(0.09, '#2d8cff', 1); O.drop.scale.y = 1.4; scene.add(O.drop);
  O.splash = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 16), mat('#2d8cff')); O.splash.rotation.x = Math.PI / 2; scene.add(O.splash);
  // sound rings
  O.rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 28), new THREE.MeshBasicMaterial({ color: '#ffe14d', transparent: true })); m.rotation.x = Math.PI / 2; scene.add(m); return m; });
  // rain
  O.rain = E.rain(650, [13, 13, 10.5]); scene.add(O.rain);

  // fence + neighbor
  O.fence = new THREE.Group(); scene.add(O.fence);
  for (let i = 0; i < 9; i++) { const b = box(0.35, 2.0, 1.15, i % 2 ? '#d98a6a' : '#cf7c5c'); b.position.set(4.3, 1.0, -4.6 + i * 1.15); O.fence.add(b); }
  const cap = box(0.5, 0.12, 10.4, '#b9b2a6'); cap.position.set(4.3, 2.06, 0); O.fence.add(cap);
  O.owner = person({ shirt: '#ff7a59', pants: '#2f4a7a' }); scene.add(O.owner.g);
  O.neighbor = person({ shirt: '#8e6cff', pants: '#3b3b3b', hair: '#5a3a1a', skin: '#e8b48a' }); scene.add(O.neighbor.g);
  O.heldSheet = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 1.1), clearM); O.owner.root.add(O.heldSheet); O.heldSheet.position.set(0, 2.25, 0);
  O.confetti = new THREE.Group(); scene.add(O.confetti);
  const cr = E.rng(4);
  for (let i = 0; i < 70; i++) { const c = box(0.12, 0.02, 0.08, ['#ff4b4b', '#ffd23f', '#18b36b', '#5b6cff', '#ff6fa3'][i % 5]); c.userData = [(cr() - 0.5) * 10, cr() * 8, (cr() - 0.5) * 6, cr() * 6]; O.confetti.add(c); }

  // micro world (far away)
  O.micro = new THREE.Group(); O.micro.position.set(100, 0, 0); scene.add(O.micro);
  O.microBg = box(16, 0.2, 10, '#1f2a44'); O.microBg.position.set(0, -4, 0); O.micro.add(O.microBg);
  const slabGeo = new THREE.BoxGeometry(10, 0.8, 4, 40, 1, 1);
  O.slab = new THREE.Mesh(slabGeo, new THREE.MeshLambertMaterial({ color: '#9fdcff', transparent: true, opacity: 0.8, flatShading: true, emissive: '#2a6a8a', emissiveIntensity: 0.4 }));
  O.slab.position.y = 2; O.micro.add(O.slab); O.slabBase = slabGeo.attributes.position.array.slice();
  O.microFloor = box(10, 0.6, 4, '#e8c9a0'); O.microFloor.position.y = -2.4; O.micro.add(O.microFloor);
  O.microArrows = [0, 1, 2, 3, 4, 5].map((i) => { const a = arrow(i < 3 ? '#ffc400' : '#ff4b3a'); O.micro.add(a); return a; });
  O.microDrops = [0, 1, 2, 3, 4].map(() => { const d = ico(0.25, '#5fb2ff', 1); d.scale.y = 1.3; O.micro.add(d); return d; });
  return O;
}

// ------------------------------------------------------------------ per-frame state
export const COUNTER_AT = [3, 6, 9, 12];
export const TOTAL_FAILS = 4;

export const SHOTS = {
  1: { title: ['RANCANG', 'Atap *TEMBUS CAHAYA*?'], cam: [[6.5, 6.5, 16], [0, 1.0, 0.5], 46, 0.25] },
  2: { title: ['PERTAMA', 'Atap *BENING*'], cam: [[9, 8.5, 18], [-0.3, 1.6, 0], 46, 0.12] },
  3: { title: ['MASALAH', 'Dapur jadi *SAUNA*'], cam: [[2.2, 3.4, 8.5], [-1.4, 1.5, -0.8], 50, 0.2] },
  4: { title: ['KENAPA?', 'Panas *TERJEBAK*'], cam: [[100, 1, 15], [100, 0, 0], 50, 0.15], micro: 'heat' },
  5: { title: ['SOLUSI', 'Penahan panas + *VENTILASI*'], cam: [[7.5, 7, 12], [-0.6, 2.4, -1], 48, 0.15] },
  6: { title: ['MASALAH', 'Atap *BOCOR*'], cam: [[1.0, 2.9, 5.6], [-1.6, 1.7, -1.6], 50, 0.2] },
  7: { title: ['KENAPA?', 'Atap *MEMUAI*'], cam: [[1.5, 7.2, 4.0], [-0.5, 4.0, 0.3], 50, 0.18] },
  8: { title: ['SOLUSI', 'Karet *SEAL*'], cam: [[-2.5, 7.5, 4.5], [-0.5, 4.0, 0.3], 50, 0.15] },
  9: { title: ['MASALAH', 'Atap *BERLUMUT*'], cam: [[4, 10, 8.5], [-0.5, 3.2, 0], 48, 0.15] },
  10: { title: ['KENAPA?', 'Terlalu *LANDAI*'], cam: [[12, 8.0, 3.5], [-0.5, 3.4, 0], 46, 0.12] },
  11: { title: ['SOLUSI', 'Lebih *MIRING*'], cam: [[12, 8.0, 3.5], [-0.5, 3.4, 0], 46, 0.12] },
  12: { title: ['MASALAH', 'Berisik kayak *KONSER DRUM*'], cam: [[4.5, 4.6, 9.5], [-1.0, 2.4, -0.6], 50, 0.2] },
  13: { title: ['KENAPA?', 'Atap tipis *BERGETAR*'], cam: [[100, 6.5, 12], [100, 1.5, 0], 50, 0.15], micro: 'vibrate' },
  14: { title: ['SOLUSI', 'Lapisan *PEREDAM*'], cam: [[2.2, 2.4, 6.5], [-1.0, 3.9, -1.0], 52, 0.12] },
  15: { title: ['BERHASIL', 'Terang, adem, *SUNYI*'], cam: [[9.5, 8.5, 18], [-0.2, 1.6, 0], 46, 0.12] },
  16: { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[4.5, 2.6, 9.5], [-0.8, 1.4, -0.6], 48, 0.05] },
};

export function frame(ctx, O, line, lt, t) {
  const { camera, sun } = ctx;
  const n = line.i, d = line.end - line.start, p = lt / d;
  const env = ctx.amp(t);
  // ---------- defaults
  const S = {
    build: 1, roof: 'clear', tint: false, angle: 8, vents: false, ventFlow: false, seal: false, gap: 0, moss: 0, damper: 0,
    sunOn: true, sunRays: 0, heat: 0, rain: 0, drip: false, puddles: 0, slide: 0, rings: 0, beams: 0,
    owner: ['idle', [-1.3, 0.15, 0.4], 0.25, {}], neighbor: null, held: false, micro: null, pills: [], confetti: 0, crane: 0, bigText: null, badge: null,
  };
  if (n >= 5) { S.tint = true; S.vents = true; }
  if (n >= 8) S.seal = true;
  if (n >= 11) S.angle = 22;
  if (n >= 14) S.damper = 1;

  switch (n) {
    case 1:
      S.build = 0; S.held = true; S.owner = ['hold', [0, 0.0, 0.8], 0.15, {}];
      break;
    case 2:
      S.build = eo(prog(lt, 0.0, 1.6)); S.beams = prog(lt, 1.4, 2.0); S.owner = ['cheer', [-1.3, 0.15, 0.6], 0.3, {}];
      S.neighbor = ['shocked', [5.3, 0.55, 0.2], -1.2];
      S.pills.push({ text: 'Atap bening', at: [-0.5, 3.6, 0.5], dx: -170, dy: -170, k: popIn(lt, 1.6) });
      break;
    case 3:
      S.sunRays = 1; S.heat = eio(prog(lt, 0.2, 1.2)); S.owner = ['panic', [-1.3, 0.15, 0.2], 0.4, { sweat: 1, red: 0.45 * S.heat }];
      S.pills.push({ text: '🌡 Panas!', at: [-1.3, 2.0, 0.2], dx: 230, dy: -160, k: popIn(lt, 0.6) });
      S.pills.push({ text: 'Sayur bayam', at: O.wokWorld, dx: 200, dy: 120, k: popIn(lt, 2.4) });
      break;
    case 4:
      S.micro = 'heat'; S.badge = '×1000';
      S.pills.push({ text: 'Cahaya masuk', at: [98.2, 4.2, 0], dx: 260, dy: -120, k: popIn(lt, 0.4) });
      S.pills.push({ text: 'Jadi panas', at: [101.5, -2.1, 0], dx: 150, dy: 180, k: popIn(lt, 2.2) });
      S.pills.push({ text: 'Terjebak!', at: [103.5, 1.4, 0], dx: 40, dy: -260, k: popIn(lt, 3.6) });
      break;
    case 5:
      S.ventFlow = true; S.owner = ['relieved', [-1.3, 0.15, 0.4], 0.3, {}];
      S.pills.push({ text: 'Lapisan penahan panas', at: [0.6, 3.5, 0.4], dx: 150, dy: -330, k: popIn(lt, 0.5) });
      S.pills.push({ text: 'Ventilasi atas', at: [-2.0, 3.35, -2.5], dx: -60, dy: -110, k: popIn(lt, 2.2) });
      break;
    case 6:
      S.rain = 1; S.drip = true; S.sunOn = false; S.owner = ['shocked', [-0.6, 0.15, -0.6], -0.3, {}];
      S.pills.push({ text: 'Netes ke wajan!', at: O.wokWorld, dx: 120, dy: -240, k: popIn(lt, 0.9) });
      break;
    case 7:
      S.sunRays = 1; S.gap = 0.22 * eio(prog(lt, 0.3, 2.0));
      S.pills.push({ text: 'Memuai kena panas', at: [-0.5, 3.75, 1.4], dx: -40, dy: -270, k: popIn(lt, 0.4) });
      S.pills.push({ text: 'Sambungan renggang', at: [-0.5, 3.6, 2.6], dx: 20, dy: 250, k: popIn(lt, 1.6) });
      break;
    case 8:
      S.rain = 0.6; S.sunOn = false; S.gap = 0.22 * (1 - eio(prog(lt, 0.2, 0.9)));
      S.pills.push({ text: 'Karet seal', at: [-0.5, 3.75, 1.5], dx: 140, dy: -240, k: popIn(lt, 0.7) });
      break;
    case 9:
      S.moss = eo(prog(lt, 0.0, 2.6)); S.owner = ['scratch', [-1.3, 0.15, 0.4], 0.3, {}];
      S.pills.push({ text: 'Lumut', at: [0.4, 3.4, 0.8], dx: 220, dy: -180, k: popIn(lt, 1.4) });
      break;
    case 10:
      S.moss = 1; S.puddles = eo(prog(lt, 0.4, 1.4)); S.angle = 6;
      S.pills.push({ text: 'Terlalu landai', at: [2.3, 3.5, -1.5], dx: -120, dy: -330, k: popIn(lt, 0.4) });
      S.pills.push({ text: 'Air & debu diam', at: [0.5, 3.4, 0.8], dx: 150, dy: -180, k: popIn(lt, 2.2) });
      break;
    case 11:
      S.angle = lerp(6, 22, eio(prog(lt, 0.2, 1.4))); S.moss = 1 - eio(prog(lt, 1.0, 2.6)); S.puddles = 1 - eio(prog(lt, 0.2, 1.0)); S.slide = prog(lt, 1.2, 1.6); S.rain = 0.4; S.sunOn = false;
      S.pills.push({ text: 'Lebih miring', at: [2.3, 3.2, -0.6], dx: -60, dy: -280, k: popIn(lt, 0.8) });
      S.pills.push({ text: 'Talang', at: [2.3, 2.9, 2.9], dx: -60, dy: 170, k: popIn(lt, 2.0) });
      break;
    case 12:
      S.rain = 1; S.sunOn = false; S.rings = 1; S.owner = ['coverEars', [-1.3, 0.15, 0.4], 0.35, {}];
      ['DUG!', 'DUG!', 'DRRR!'].forEach((tx, i) => S.pills.push({ kind: 'shout', text: tx, at: [-2.6 + i * 2.0, 3.0, 0.8], dx: [-160, 60, 200][i], dy: [380, 560, 380][i], rot: [-10, 6, -4][i], k: popIn(lt, 0.3 + i * 0.5) * (1 + 0.08 * Math.sin(t * 20 + i)) }));
      break;
    case 13:
      S.micro = 'vibrate'; S.badge = '×50';
      S.pills.push({ text: 'Tipis & ringan', at: [96, 2.4, 0], dx: 40, dy: -230, k: popIn(lt, 0.4) });
      S.pills.push({ text: 'Bergetar', at: [102.5, 1.9, 0], dx: -60, dy: -260, k: popIn(lt, 1.8) });
      break;
    case 14:
      S.rain = 1; S.sunOn = false; S.damper = eo(prog(lt, 0.1, 1.0)); S.rings = 1 - prog(lt, 0.6, 1.4); S.owner = ['relieved', [-1.3, 0.15, 0.4], 0.35, {}];
      S.pills.push({ text: 'Lapisan peredam', at: [-0.5, 3.8, 0.2], dx: 80, dy: 260, k: popIn(lt, 0.7) });
      break;
    case 15:
      S.ventFlow = true; S.beams = 1; S.owner = ['cheer', [-1.3, 0.15, 0.6], 0.3, {}]; S.confetti = prog(lt, 0.1, 3.5);
      S.neighbor = ['shocked', [5.3, 0.55, 0.2], -1.2];
      S.pills.push({ text: 'Terang', at: [-0.5, 1.2, 0.0], dx: -200, dy: 230, k: popIn(lt, 0.3) });
      S.pills.push({ text: 'Adem', at: [-2.0, 4.5, -2.5], dx: -60, dy: -200, k: popIn(lt, 0.9) });
      S.pills.push({ text: 'Sunyi', at: [0.8, 4.4, 0.0], dx: 220, dy: -150, k: popIn(lt, 1.6) });
      break;
    case 16:
      S.ventFlow = true; S.beams = 1;
      S.owner = ['cheer', [-0.2, 0.15, 0.8], 0.0, {}];
      S.neighbor = lt < 2.2 ? ['envy', [5.3, 0.55, 0.2], -1.2] : ['cook', [-1.5, 0.15, -1.3], 0.0];
      S.crane = eio(prog(lt, 3.4, d - 0.3));
      S.bigText = lt > 3.4 ? 'Habis ini,<br>mau kita <span style="color:#ffd23f">rancang</span> apa?' : null;
      break;
  }

  // ---------- apply
  // build animation (house parts pop by order)
  for (const [m, order, sc] of O.parts) {
    const k = S.build >= 1 ? 1 : clamp((S.build * 3.2 - order * 0.7));
    m.visible = k > 0.01; m.scale.copy(sc).multiplyScalar(Math.max(0.001, k < 1 ? E.backOut(k) : 1));
  }
  const roofK = S.build >= 1 ? 1 : clamp(S.build * 3.2 - 2.4);
  O.roofPivot.visible = roofK > 0.01; O.roofPivot.scale.setScalar(Math.max(0.001, roofK < 1 ? E.backOut(roofK) : 1));
  O.vents.visible = S.vents && S.build >= 1;
  const angR = THREE.MathUtils.degToRad(S.angle);
  const pivotY = 2.95 + Math.sin(angR) * 5.6; O.pivotY = pivotY;
  O.roofPivot.rotation.x = angR; O.roofPivot.position.y = pivotY;
  if (O.back.visible) { O.back.scale.y *= pivotY / 3.75; O.back.position.y = pivotY / 2; }
  O.vents.position.y = pivotY - 0.42;
  O.panels.forEach((pn, i) => { pn.visible = S.roof === 'clear'; pn.userData.sheet.material = S.tint ? O.tintM : O.clearM; pn.position.x = -1.5 * 1.72 + i * 1.72 + (i - 1.5) * S.gap * 0.9; });
  O.tiles.forEach(tg => tg.visible = S.roof === 'tile');
  O.seals.forEach((s, i) => { s.visible = S.seal || (n === 8 && lt > 0.6); s.scale.y = s.visible && n === 8 ? Math.max(0.01, popIn(lt, 0.6 + i * 0.25)) : 1; s.visible = s.visible && s.scale.y > 0.02; });
  O.damper.visible = S.damper > 0.01; O.damper.position.x = (1 - S.damper) * -7;
  O.moss.forEach(m => { const k = clamp(S.moss * 1.6 - m.userData.th * 0.6); m.visible = k > 0.02; m.scale.set(k, k * 0.35, k); });
  O.puddles.forEach(pd => { pd.visible = S.puddles > 0.02; pd.scale.set(S.puddles, 1, S.puddles); });
  O.beams.visible = S.beams > 0.01; O.beams.children.forEach(b => b.material.opacity = 0.22 * S.beams);
  O.beamLight.intensity = 6 * S.beams;
  O.heatLight.intensity = 30 * S.heat * (0.85 + 0.15 * Math.sin(t * 8));
  O.sun.visible = S.sunOn; O.sun.rotation.z = t * 0.4;
  sun.intensity = S.sunOn ? 2.2 : 0.9;
  ctx.hemi.intensity = S.sunOn ? 1.1 : 0.8;
  ctx.scene.background.set(S.micro ? '#1b2440' : (S.sunOn ? '#bfe6ff' : '#8fa3b8'));
  if (n === 9 || n === 10) { sun.intensity *= 0.75; }
  // sun arrows
  O.sunArrows.forEach((a, i) => { const k = S.sunRays * clamp(lt * 1.5 - i * 0.3); setArrow(a, [-4.6 + i * 0.6, 10.3 - i * 0.2, -4.3], [-2.3 + i * 1.5, 3.9 - i * 0.2, -1.2 + i * 0.7], 0.09, k); });
  // heat arrows (inside, rising) or vent flow (out of vents)
  O.heatArrows.forEach((a, i) => {
    if (S.heat > 0) { const ph = (t * 0.8 + i / 4) % 1; const x = -2.8 + i * 1.3; setArrow(a, [x, 0.8 + ph * 1.2, -0.6 + (i % 2) * 0.8], [x + 0.2 * Math.sin(t * 5 + i), 1.9 + ph * 1.2, -0.6 + (i % 2) * 0.8], 0.07, S.heat); }
    else if (S.ventFlow && i < 3) { const ph = (t * 0.7 + i / 3) % 1; const x = -2.4 + i * 1.9; setArrow(a, [x, 2.6 + ph * 0.3, -1.8], [x, 3.4 + ph * 0.3, -3.3 - ph * 0.8], 0.08, 1); }
    else a.visible = false;
  });
  // water arrows sliding down the roof
  O.waterArrows.forEach((a, i) => {
    if (S.slide > 0) { const ph = (t * 0.9 + i / 3) % 1; const z0 = -2.3 + ph * 2, ang = THREE.MathUtils.degToRad(S.angle); const y0 = O.pivotY + 0.15 - Math.tan(ang) * (z0 + 2.75);
      const z1 = z0 + 1.8; const y1 = O.pivotY + 0.15 - Math.tan(ang) * (z1 + 2.75); setArrow(a, [-2.4 + i * 1.9, y0, z0], [-2.4 + i * 1.9, y1, z1], 0.08, S.slide); }
    else a.visible = false;
  });
  // drip
  if (S.drip) { const ph = (lt * 0.8) % 1; const top = 3.35, bot = 1.45; O.drop.visible = true; O.drop.position.set(-1.5, lerp(top, bot, ph * ph), -2.0); O.splash.visible = ph > 0.85; O.splash.position.set(-1.5, 1.42, -2.0); O.splash.scale.setScalar(1 + (ph - 0.85) * 6); }
  else { O.drop.visible = false; O.splash.visible = false; }
  O.rings.forEach((r, i) => { const ph = (t * 1.3 + i / 3) % 1; r.visible = false; r.position.set(-1.8 + i * 1.6, 4.0 + ph * 0.3, -0.2); r.scale.setScalar(0.6 + ph * 1.8); r.material.opacity = (1 - ph) * S.rings; });
  E.updateRain(O.rain, t, S.rain);
  // people
  const [on, op, orot, oex] = S.owner;
  O.owner.g.visible = true; O.owner.g.position.set(...op); O.owner.g.rotation.y = orot; pose(O.owner, on, t, oex);
  O.heldSheet.visible = S.held;
  if (S.neighbor) { const [nn, np, nr] = S.neighbor; O.neighbor.g.visible = true; O.neighbor.g.position.set(...np); O.neighbor.g.rotation.y = nr; pose(O.neighbor, nn, lt); }
  else O.neighbor.g.visible = false;
  // confetti
  O.confetti.visible = S.confetti > 0;
  O.confetti.children.forEach((c, i) => { const [x, y0, z, s] = c.userData; c.position.set(x, 9 - ((y0 + S.confetti * 9 + s) % 9), z); c.rotation.set(t * 3 + s, t * 2 + i, 0); });
  // micro worlds
  O.micro.visible = !!S.micro;
  if (S.micro === 'heat') {
    O.slab.scale.y = 1; resetSlab(O);
    O.microArrows.forEach((a, i) => {
      if (i < 3) { const k = clamp(lt * 1.2 - i * 0.25); setArrow(a, [-3 + i * 2.2, 6.5, 0], [-2.2 + i * 2.2, -1.9, 0], 0.16, k); }
      else { const j = i - 3; const k = clamp((lt - 1.8) * 1.2 - j * 0.25); const x = -2.6 + j * 2.6 + 0.6 * Math.sin(t * 4 + j);
        setArrow(a, [x, -1.9, 0.6], [x + 0.8, 1.45, 0.6], 0.16, k); }
    });
    O.microDrops.forEach(dr => dr.visible = false);
    O.microFloor.material.color.set('#e8c9a0').lerp(new THREE.Color('#ff6a3a'), prog(lt, 1.6, 3.5));
  } else if (S.micro === 'vibrate') {
    const pos = O.slab.geometry.attributes.position; const base = O.slabBase;
    for (let k = 0; k < pos.count; k++) { const x = base[k * 3]; pos.array[k * 3 + 1] = base[k * 3 + 1] * 0.25 + 0.28 * Math.sin(x * 1.6 - t * 18) * Math.exp(-((x + 1) ** 2) / 30); }
    pos.needsUpdate = true; O.slab.geometry.computeVertexNormals();
    O.microArrows.forEach(a => a.visible = false);
    O.microDrops.forEach((dr, i) => { const ph = (t * 1.6 + i / 5) % 1; dr.visible = true; dr.position.set(-4 + i * 2, lerp(8, 2.3, ph), 0); });
    O.microFloor.material.color.set('#e8c9a0');
  }
  // ---------- camera
  const sh = SHOTS[n];
  const [cp, ct, fov, push] = sh.cam;
  const k = eio(clamp(p)) * push;
  const pos = new THREE.Vector3(...cp), tgt = new THREE.Vector3(...ct);
  pos.lerp(tgt, k);
  if (S.crane > 0) { pos.lerp(new THREE.Vector3(7, 26, 16), S.crane); tgt.lerp(new THREE.Vector3(0, 0, 0), S.crane); }
  camera.position.copy(pos); camera.fov = fov; camera.updateProjectionMatrix(); camera.lookAt(tgt); camera.updateMatrixWorld();

  // ---------- overlay
  E.setTitle(sh.title[0], sh.title[1], popIn(lt, 0.0, 0.3));
  const fails = COUNTER_AT.filter(c => n > c || (n === c && lt > 0.3)).length;
  const flash = COUNTER_AT.includes(n) ? Math.max(0, 1 - Math.abs(lt - 0.45) * 4) : 0;
  E.setCounter(fails, TOTAL_FAILS, n === 1 ? popIn(lt, d * 0.72) : 1, flash);
  E.setBadge(S.badge, S.badge ? popIn(lt, 0.1) : 0);
  E.setPills(camera, S.pills);
  E.setBig(S.bigText, S.bigText ? popIn(lt, 3.5, 0.5) : 0);
  // captions by sentence
  const sents = line.teks.match(/[^.!?]+[.!?]+/g) || [line.teks];
  const tot = sents.reduce((a, s) => a + s.length, 0); let acc = 0, cur = sents[0];
  for (const s of sents) { if (lt <= (acc + s.length) / tot * line.vo + 0.05) { cur = s; break; } acc += s.length; cur = s; }
  E.setCaption(cur.trim(), S.bigText ? 0 : (lt < line.vo + 0.15 ? 1 : 0));
}

function resetSlab(O) {
  const pos = O.slab.geometry.attributes.position;
  pos.array.set(O.slabBase); pos.needsUpdate = true; O.slab.geometry.computeVertexNormals();
}
