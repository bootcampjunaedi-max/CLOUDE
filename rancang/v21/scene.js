// No. 21 — Kandang ayam 1.000 ekor
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const X0 = -4.4, X1 = 2.6, Z0 = -3.2, Z1 = 0.6, CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2, W = X1 - X0, D = Z1 - Z0;
const spec = {
  ownerAt: [3.4, 0, 3.0],
  fence: { x: 5.0, z0: -5, z1: 5, nz: 1.2 },
  build(ctx, O) {
    const { scene } = ctx;
    // floor + stage
    O.stage = new THREE.Group(); scene.add(O.stage);
    const slats = new THREE.Group(); O.stage.add(slats);
    for (let i = 0; i < 24; i++) { const s = box(0.2, 0.06, D, '#c49a6c'); s.position.set(X0 + 0.15 + i * (W / 24), 0, CZ); slats.add(s); }
    O.stLegs = new THREE.Group(); scene.add(O.stLegs);
    for (let i = 0; i <= 4; i++) [Z0 + 0.1, Z1 - 0.1].forEach(z => { const l = box(0.14, 1, 0.14, '#8a5a35'); l.position.set(X0 + i * W / 4, 0.5, z); O.stLegs.add(l); });
    const fl = box(W, 0.12, D, '#d8c9a8'); fl.position.set(CX, 0.06, CZ); scene.add(fl); O.floor = fl;
    // walls (back + sides) and front cut
    O.walls = new THREE.Group(); scene.add(O.walls);
    const wb = box(W, 1, 0.15, '#e8e0cc'); wb.position.set(CX, 0, Z0); O.walls.add(wb);
    const wl = box(0.15, 1, D, '#e8e0cc'); wl.position.set(X0, 0, CZ); O.walls.add(wl);
    const wr = box(0.15, 1, D, '#e8e0cc'); wr.position.set(X1, 0, CZ); O.walls.add(wr);
    O.wallParts = [wb, wl, wr];
    O.vents = new THREE.Group(); scene.add(O.vents);
    for (let i = 0; i < 8; i++) { const v = box(0.5, 0.35, 0.05, '#556070'); v.position.set(X0 + 0.5 + i * 0.85, 0, Z0 + 0.09); O.vents.add(v); }
    O.roof = new THREE.Group(); scene.add(O.roof);
    const rf = C.gableRoof(W + 0.4, D + 0.4, 1.0, '#8e9aa6'); O.roof.add(rf); O.roof.position.set(CX, 1.6, CZ); O.roof.rotation.y = 0;
    O.posts = new THREE.Group(); scene.add(O.posts);
    [X0, CX, X1].forEach(x => [Z0, Z1].forEach(z => { const p = box(0.12, 1, 0.12, '#8a5a35'); p.position.set(x, 0, z); O.posts.add(p); }));
    // curtains (solution 2)
    O.curtains = new THREE.Group(); scene.add(O.curtains);
    const ct = box(0.06, 1, D, '#3f7fd6'); ct.position.set(X1 + 0.12, 0, CZ); O.curtains.add(ct);
    O.buffer = new THREE.Group(); scene.add(O.buffer);
    [-2.6, -0.8, 1.0, 2.8].forEach(z => O.buffer.add(C.tree(4.1, z, 0.9)));
    // chickens
    O.chicks = [];
    const r = C.rng(21);
    for (let i = 0; i < 36; i++) { const c = C.chicken(i % 7 ? '#fffaf0' : '#e3b27a'); c.userData = [X0 + 0.4 + (i % 9) * (W - 0.8) / 8 + (r() - 0.5) * 0.3, Z0 + 0.5 + Math.floor(i / 9) * (D - 1.0) / 3 + (r() - 0.5) * 0.3, r() * 6]; c.scale.setScalar(0.9); scene.add(c); O.chicks.push(c); }
    // droppings
    O.poo = new THREE.Group(); scene.add(O.poo);
    for (let i = 0; i < 30; i++) { const p = ico(0.1 + r() * 0.08, '#6b5a3a'); p.scale.y = 0.4; p.position.set(X0 + 0.3 + r() * (W - 0.6), 0.14, Z0 + 0.3 + r() * (D - 0.6)); O.poo.add(p); }
    O.pooBelow = new THREE.Group(); scene.add(O.pooBelow);
    for (let i = 0; i < 18; i++) { const p = ico(0.14, '#6b5a3a'); p.scale.y = 0.4; p.position.set(X0 + 0.3 + r() * (W - 0.6), 0.14, Z0 + 0.3 + r() * (D - 0.6)); O.pooBelow.add(p); }
    // feeders
    O.troughs = new THREE.Group(); scene.add(O.troughs);
    [-0.6, -1.9].forEach(z => { const t = box(W - 1.2, 0.15, 0.25, '#d9534f'); t.position.set(CX, 0.2, z); O.troughs.add(t); });
    O.hangers = new THREE.Group(); scene.add(O.hangers);
    for (let i = 0; i < 5; i++) for (const z of [-0.6, -1.9]) { const h = new THREE.Group(); h.position.set(X0 + 0.9 + i * 1.3, 0, z); const pan = cyl(0.3, 0.22, 0.12, '#d9534f', 10); pan.position.y = 0.42; h.add(pan); const tube = cyl(0.1, 0.1, 0.5, '#e9eef2', 8); tube.position.y = 0.75; h.add(tube); const str = cyl(0.01, 0.01, 1.3, '#333', 4); str.position.y = 1.6; h.add(str); O.hangers.add(h); }
    O.rats = [];
    for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const b = ico(0.14, '#6f6a66'); b.scale.set(0.8, 0.7, 1.4); b.position.y = 0.1; g.add(b); const tl = cyl(0.015, 0.01, 0.35, '#c99'); tl.rotation.x = Math.PI / 2.4; tl.position.set(0, 0.08, -0.3); g.add(tl); const e = ico(0.06, '#c99'); e.position.set(0.07, 0.22, 0.12); g.add(e); scene.add(g); O.rats.push(g); }
    O.held = C.sign('KANDANG AYAM', 1.5, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    O.mChick = C.chicken(); O.mChick.scale.setScalar(5); O.mChick.position.set(-0.6, -1.0, 0); O.mChick.rotation.y = 0.9; O.micro.add(O.mChick);
  },
  shots: [
    { title: ['RANCANG', 'Kandang *1.000 AYAM*?'], cam: [[6, 5, 14], [1.6, 1.0, 1.4], 46, 0.25] },
    { title: ['PERTAMA', 'Rapat, atap *RENDAH*'], cam: [[5, 6, 14], [-0.9, 1.0, -1.0], 48, 0.12] },
    { title: ['MASALAH', 'Ayam *KEPANASAN*'], cam: [[2, 3.0, 6.5], [-0.6, 0.8, -1.2], 50, 0.15] },
    { title: ['KENAPA?', 'Ayam *TAK BERKERINGAT*'], cam: [[100, 0.8, 9], [100, 0.8, 0], 50, 0.1] },
    { title: ['SOLUSI', 'Atap tinggi + *VENTILASI*'], cam: [[5, 6, 13], [-0.9, 1.6, -1.2], 48, 0.12] },
    { title: ['MASALAH', 'Tetangga *PROTES*'], cam: [[7, 7, 14], [2.0, 1.2, 0], 48, 0.15] },
    { title: ['KENAPA?', 'Gas *AMONIA*'], cam: [[6, 7, 13], [1.4, 0.8, -0.6], 48, 0.12] },
    { title: ['SOLUSI', '*JARAK* + tirai'], cam: [[7, 8, 14], [1.6, 0.8, -0.6], 48, 0.12] },
    { title: ['MASALAH', 'Kotoran *MENUMPUK*'], cam: [[1.6, 2.8, 5.5], [-0.8, 0.2, -1.0], 50, 0.15] },
    { title: ['KENAPA?', 'Satu lantai *BERSAMA*'], cam: [[1.6, 2.6, 5.5], [-0.8, 0.3, -1.0], 50, 0.12] },
    { title: ['SOLUSI', 'Kandang *PANGGUNG*'], cam: [[2.4, 2.0, 7], [-0.8, 0.8, -1.0], 50, 0.12] },
    { title: ['MASALAH', 'Pakan cepat *HABIS*'], cam: [[1.2, 3.2, 5.0], [-1.0, 1.0, -1.0], 50, 0.15] },
    { title: ['KENAPA?', '*TIKUS* ikut makan'], cam: [[0.6, 2.4, 3.6], [-1.0, 0.9, -1.0], 52, 0.12] },
    { title: ['SOLUSI', 'Pakan *DIGANTUNG*'], cam: [[1.2, 3.0, 5.0], [-1.0, 1.4, -1.0], 50, 0.12] },
    { title: ['BERHASIL', 'Sejuk & *RAPI*'], cam: [[6, 6, 14], [-0.6, 1.4, -0.6], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[5, 4.5, 14], [3.6, 1.4, 2.0], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    const built = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0.2, 1.4)) : 1;
    const vis = built > 0.01;
    const floorY = 0.12 + 0.9 * f3;
    const wallH = (1.5 + 1.2 * f1) * Math.max(0.001, built);
    O.held.visible = n === 1;
    [O.walls, O.roof, O.posts, O.floor].forEach(o => o.visible = vis);
    O.wallParts.forEach((w, i) => { w.scale.y = wallH * (i === 0 ? 1 : 1); w.position.y = wallH / 2; });
    O.walls.children.forEach((w, i) => { if (i > 0 && f1 > 0) { w.scale.y = wallH * (1 - 0.55 * f1); w.position.y = wallH - w.scale.y / 2; } });
    O.posts.children.forEach(p => { p.scale.y = wallH; p.position.y = wallH / 2; });
    O.roof.position.y = wallH; O.roof.scale.y = Math.max(0.001, built);
    O.vents.visible = f1 > 0.01; O.vents.children.forEach(v => { v.position.y = wallH - 0.4; v.scale.setScalar(Math.max(0.001, f1)); });
    O.curtains.visible = f2 > 0.01; O.curtains.children.forEach(c => { c.scale.y = wallH * 0.9 * f2; c.position.y = wallH - c.scale.y / 2; });
    O.buffer.visible = f2 > 0.01; O.buffer.scale.set(1, Math.max(0.001, f2), 1);
    O.stage.visible = f3 > 0.01; O.stage.position.y = floorY - 0.03; O.stLegs.visible = f3 > 0.01; O.stLegs.children.forEach(l => { l.scale.y = floorY; l.position.y = floorY / 2; });
    O.poo.visible = vis && (n >= 9 && n <= 10 || (n === 11 && lt < 1.2) || (n >= 6 && n <= 8));
    O.pooBelow.visible = f3 > 0.5;
    O.troughs.visible = vis && f4 < 0.5; O.troughs.children.forEach(t => t.position.y = floorY + 0.1);
    O.hangers.visible = f4 > 0.01; O.hangers.children.forEach(h => { h.position.y = floorY - 0.12 + (1 - f4) * 1.2; });
    O.chicks.forEach((c, i) => {
      const [x, z, ph] = c.userData; c.visible = vis;
      const hot = n === 3 || n === 4;
      c.position.set(x + Math.sin(t * 0.8 + ph) * 0.12, floorY + Math.abs(Math.sin(t * 4 + ph)) * (n === 15 ? 0.25 : 0.03), z + Math.cos(t * 0.6 + ph) * 0.12);
      c.rotation.y = ph + Math.sin(t * 0.5 + ph); c.rotation.z = hot ? Math.sin(t * 8 + ph) * 0.08 : 0;
      c.scale.setScalar(0.9 * Math.max(0.001, built));
    });
    O.rats.forEach((rt, i) => { const on = n >= 12 && n <= 13 || (n === 14 && lt < 1.0); rt.visible = on; const z = i % 2 ? -0.35 : -2.15; rt.position.set(X0 + 1.4 + i * 1.3 + Math.sin(t * 3 + i) * 0.1, floorY, z); rt.rotation.y = i % 2 ? Math.PI : 0; });
  },
};
const heat = (S, t, k = 1) => { for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + i / 6) % 1; S.arrows.push(arr(RED, [X0 + 0.8 + i * 1.1, 0.7 + ph * 0.3, -0.2], [X0 + 0.8 + i * 1.1, 1.4 + ph * 0.3, -0.2], k, 0.09)); } };
const smell = (S, k = 1, far = 5.8) => S.puffs.push({ at: [X1 + 0.3, 1.2, -0.6], color: '#9bd14a', n: 16, spread: 1.4, rise: far - X1, dir: [1, 0.15, 0.3], size: 0.42, speed: 0.4, op: 0.85 * k });
const SETS = [
  (S) => { S.owner.at = [2.4, 0, 3.0]; },
  (S, lt) => { S.owner.at = [3.2, 0, 2.6]; S.owner.pose = 'point'; S.owner.rot = -0.6; S.pills.push(pill('Dinding rapat', [X1, 0.8, 0], 140, -220, lt, 1.2), pill('Atap rendah', [CX, 1.9, Z1], -120, -260, lt, 1.8)); },
  (S, lt, d, t) => { heat(S, t); S.owner.at = [2.0, 0, 2.2]; S.owner.pose = 'panic'; S.owner.sweat = true; S.pills.push(shout('MEGAP-MEGAP!', [-0.8, 2.3, -1], lt, 0.5, -6, 0, -60)); },
  (S, lt, d, t) => {
    S.micro = true; S.badge = 'SKEMA';
    for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; S.arrows.push(arr(RED, [99.6, 1.2, 0.5], [99.6 + 1.6 + ph, 2.0 + ph * 0.4, 0.5], clamp(lt - 0.6), 0.1)); }
    S.pills.push(pill('Tidak berkeringat', [99, 0, 0.6], -60, 340, lt, 0.4), pill('Panas dibuang lewat napas', [101.5, 2.2, 0.5], -40, -360, lt, 1.4));
  },
  (S, lt, d, t) => { heat(S, t, clamp(1 - (lt - 0.6))); for (let i = 0; i < 4; i++) S.arrows.push(arr(RED, [X0 + 1 + i * 1.6, 2.4, Z0 + 0.4], [X0 + 1 + i * 1.6, 2.5, Z0 - 0.7], clamp(lt - 1.2), 0.06)); S.pills.push(pill('Atap lebih tinggi', [CX, 3.2, Z1], -100, -260, lt, 0.6), pill('Ventilasi', [X0 + 1.0, 2.4, Z0], 200, -60, lt, 1.5)); },
  (S, lt) => { smell(S); S.neighbor = { pose: 'coverEars', rot: -1.2, at: [5.8, 0.75, 1.2] }; S.owner.at = [3.0, 0, 2.6]; S.pills.push(shout('BAUNYA!!', [5.8, 2.8, 1.2], lt, 0.5, -8, -40, -80)); },
  (S, lt) => { smell(S); S.arrows.push(arr('#cfe8ff', [-4, 3.2, 2], [5.4, 3.0, 1.5], 1, 0.08)); S.neighbor = { pose: 'coverEars', rot: -1.2, at: [5.8, 0.75, 1.2] }; S.pills.push(pill('Gas amonia', [X1 + 1.2, 1.3, -0.4], -40, 240, lt, 0.4), pill('Terbawa angin', [1.0, 3.1, 1.8], -40, -250, lt, 1.4)); },
  (S, lt) => { smell(S, clamp(1 - lt), X1 + 0.6); S.neighbor = { pose: 'relieved', rot: -1.2, at: [5.8, 0.75, 1.2] }; S.arrows.push(arr(GREEN, [X1 + 0.2, 0.3, 2.0], [4.9, 0.3, 2.0], clamp(lt - 0.6), 0.05), arr(GREEN, [4.9, 0.3, 2.0], [X1 + 0.2, 0.3, 2.0], clamp(lt - 0.6), 0.05)); S.pills.push(pill('Tirai', [X1 + 0.12, 1.4, CZ], -100, -230, lt, 0.8), pill('Jarak + pohon', [3.7, 0.4, 2.0], 40, 220, lt, 1.5)); },
  (S, lt) => { S.owner.at = [1.6, 0, 1.6]; S.owner.pose = 'shocked'; S.puffs.push({ at: [-0.8, 0.3, -1.2], color: '#9bd14a', n: 10, spread: 2.5, rise: 1.0, size: 0.18, op: 0.5 }); S.pills.push(shout('BECEK!', [-0.8, 1.6, -1.2], lt, 0.5, -8, 0, -120)); },
  (S, lt) => { S.arrows.push(arr('#6b5a3a', [-1.4, 1.0, -0.4], [-1.4, 0.2, -0.4], 1, 0.05), arr('#6b5a3a', [0.2, 1.0, -0.8], [0.2, 0.2, -0.8], 1, 0.05)); S.pills.push(pill('Kotoran jatuh', [-1.4, 0.6, -0.4], -140, -220, lt, 0.4), pill('Lantai tempat ayam berdiri', [0.2, 0.15, -0.6], 80, 220, lt, 1.4)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; S.arrows.push(arr('#6b5a3a', [-2.2 + i * 1.2, 0.95, -0.6], [-2.2 + i * 1.2, 0.95 - 0.5 - ph * 0.3, -0.6], clamp(lt - 1.4), 0.04)); } S.pills.push(pill('Lantai bercelah', [-1.0, 1.02, Z1], -60, -240, lt, 0.7), pill('Kotoran jatuh ke bawah', [-0.4, 0.2, -0.6], 120, 200, lt, 1.6)); },
  (S, lt) => { S.owner.at = [1.2, 1.0, 1.2]; S.owner.pose = 'scratch'; S.pills.push(shout('KOK HABIS?', [-1, 2.6, -1], lt, 0.5, -6, 0, -60)); },
  (S, lt) => { S.pills.push(pill('Tikus!', [X0 + 2.7, 1.1, -0.35], 120, -240, lt, 0.4), pill('Makan dari wadah di lantai', [X0 + 1.4, 1.2, -0.35], -60, 230, lt, 1.4)); },
  (S, lt) => { S.owner.at = [1.2, 1.0, 1.2]; S.pills.push(pill('Tempat pakan digantung', [X0 + 2.2, 1.6, -0.6], 60, -260, lt, 0.9), pill('Tikus nggak bisa naik', [X0 + 3.5, 1.1, -0.6], 120, 220, lt, 1.7)); },
  (S) => { S.owner.at = [3.0, 0, 2.6]; },
  (S) => { S.owner.at = [3.0, 0, 2.6]; S.neighbor.at = [5.8, 0.75, 2.8]; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
