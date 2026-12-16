// No. 44 — Gazebo di atas kolam
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const FACE = 5.27, PY = -1.3; // pond bottom y
const PX0 = -4.0, PX1 = 3.0, PZ0 = -2.0, PZ1 = 5.25; // pond extents (cut at front face)
const GX = -0.6, GZ = 2.2; // gazebo center
const LEGS = [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]];
const spec = {
  ownerAt: [3.8, 0, 3.6],
  fence: { x: 5.0, z0: -5, z1: 5, nz: 2.0 },
  build(ctx, O) {
    const { scene } = ctx;
    // pond: carve by covering the ground top with water + a dark pit on the front face
    const pit = box(PX1 - PX0, -PY, 0.05, '#3f86b8'); pit.position.set((PX0 + PX1) / 2, PY / 2, FACE); scene.add(pit);
    O.mudF = box(PX1 - PX0, 0.35, 0.06, '#5a4a32'); O.mudF.position.set((PX0 + PX1) / 2, PY + 0.17, FACE + 0.01); scene.add(O.mudF);
    O.water = C.waterBox(PX1 - PX0, -PY - 0.35, PZ1 - PZ0, '#4aa3d8', 0.6); O.water.position.set((PX0 + PX1) / 2, (PY + 0.35) / 2 - 0.05, (PZ0 + PZ1) / 2); scene.add(O.water);
    const rim = box(PX1 - PX0 + 0.3, 0.12, 0.3, '#b9b2a6'); rim.position.set((PX0 + PX1) / 2, 0.06, PZ0 - 0.1); scene.add(rim);
    // cover grass over pond area so it looks dug: place a pond-colored slab slightly above ground
    const top = box(PX1 - PX0, 0.02, PZ1 - PZ0, '#3a87b8'); top.position.set((PX0 + PX1) / 2, 0.01, (PZ0 + PZ1) / 2); scene.add(top); O.top = top;
    O.lilies = new THREE.Group(); scene.add(O.lilies);
    const r = C.rng(44);
    for (let i = 0; i < 6; i++) { const l = cyl(0.22, 0.22, 0.02, '#4fae4a', 8); l.position.set(PX0 + 0.4 + r() * (PX1 - PX0 - 0.8), 0.04, PZ0 + 0.4 + r() * 2.0); O.lilies.add(l); }
    // gazebo
    O.gz = new THREE.Group(); O.gz.position.set(GX, 0, GZ); scene.add(O.gz);
    O.legs = LEGS.map(([x, z]) => { const l = box(0.18, 3.6 - PY, 0.18, '#8a5a35'); l.position.set(x, (3.6 + PY) / 2, z); O.gz.add(l); return l; });
    O.deck = new THREE.Group(); O.deck.position.y = 0.5; O.gz.add(O.deck);
    for (let i = 0; i < 9; i++) { const b = box(0.28, 0.08, 2.6, '#c49a6c'); b.position.set(-1.12 + i * 0.28, 0, 0); O.deck.add(b); O.deckBoards = O.deckBoards || []; O.deckBoards.push(b); }
    O.rough = new THREE.Group(); O.deck.add(O.rough);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const g = box(0.2, 0.015, 0.05, '#8a6a43'); g.position.set(-1.12 + i * 0.28, 0.05, -1.1 + j * 0.44); O.rough.add(g); }
    O.moss = new THREE.Group(); O.deck.add(O.moss);
    for (let i = 0; i < 10; i++) { const m = cyl(0.25, 0.25, 0.01, '#6fae3a', 8); m.position.set((r() - 0.5) * 2.2, 0.05, (r() - 0.5) * 2.2); O.moss.add(m); }
    const bridge = box(0.9, 0.08, 2.6, '#c49a6c'); bridge.position.set(0, 0.5 - 0.05, 2.4); O.gz.add(bridge); O.bridge = bridge;
    O.roofPiv = new THREE.Group(); O.roofPiv.position.y = 3.0; O.gz.add(O.roofPiv);
    O.roof = new THREE.Group(); O.roofPiv.add(O.roof);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1, 4), mat('#7a4a25')); cone.rotation.y = Math.PI / 4; cone.position.y = 0.5; O.roof.add(cone); O.cone = cone;
    const rails = box(2.4, 0.06, 0.06, '#8a5a35'); rails.position.set(0, 1.4, -1.1); O.gz.add(rails);
    // footings
    O.faceLegs = new THREE.Group(); scene.add(O.faceLegs);
    [-1.1, 1.1].forEach(x => { const l = box(0.18, -PY - 0.1, 0.03, '#8a5a35'); l.position.set(GX + x, (PY + 0.1) / 2, FACE + 0.04); O.faceLegs.add(l); });
    O.faceFoots = new THREE.Group(); scene.add(O.faceFoots);
    [-1.1, 1.1].forEach(x => { const f = box(0.7, 0.5, 0.03, '#9b968c'); f.position.set(GX + x, PY + 0.25, FACE + 0.05); O.faceFoots.add(f); });
    O.foots = LEGS.map(([x, z]) => { const f = box(0.7, 0.5, 0.7, '#9b968c'); f.position.set(GX + x, PY + 0.25, GZ + z); scene.add(f); return f; });
    // fish
    O.fish = []; for (let i = 0; i < 6; i++) { const f = C.fish(i % 2 ? '#ff8c2a' : '#5bc0ff'); scene.add(f); O.fish.push(f); }
    O.mosq = []; for (let i = 0; i < 10; i++) { const m = ico(0.04, '#222'); scene.add(m); O.mosq.push(m); }
    O.held = C.sign('GAZEBO', 1.0, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    O.drip = ico(0.08, '#5fb2ff'); scene.add(O.drip);
    // micro: larvae
    O.m7 = new THREE.Group(); O.micro.add(O.m7);
    const ws = box(12, 0.1, 1, '#4aa3d8'); ws.position.y = 1.5; O.m7.add(ws);
    const wb = box(12, 4, 0.5, '#2f6a8f'); wb.position.set(0, -0.6, -0.4); O.m7.add(wb);
    O.larvae = []; for (let i = 0; i < 6; i++) { const l = cyl(0.08, 0.04, 0.7, '#ddd', 5); l.position.set(-3 + i * 1.2, 1.1, 0.3); l.rotation.z = 0.3; O.m7.add(l); O.larvae.push(l); }
    O.mfish = C.fish('#ff8c2a'); O.mfish.scale.setScalar(5); O.mfish.rotation.y = Math.PI / 2; O.m7.add(O.mfish);
  },
  shots: [
    { title: ['RANCANG', 'Gazebo *DI ATAS KOLAM*?'], cam: [[6, 5, 14], [1.0, 0.8, 2.6], 46, 0.25] },
    { title: ['PERTAMA', 'Gazebo *KAYU*'], cam: [[5, 5, 13], [GX, 1.4, GZ], 48, 0.12] },
    { title: ['MASALAH', 'Gazebo *MIRING*'], cam: [[4, 3.4, 11], [GX, 1.2, GZ], 48, 0.15] },
    { title: ['KENAPA?', 'Lumpur *LEMBEK*'], cam: [[2.4, -0.2, 11], [GX, -0.6, 4.4], 46, 0.12] },
    { title: ['SOLUSI', 'Fondasi *BETON*'], cam: [[2.4, -0.2, 11], [GX, -0.6, 4.4], 46, 0.12] },
    { title: ['MASALAH', 'Santapan *NYAMUK*'], cam: [[2.2, 2.6, 6.6], [GX, 1.4, GZ], 50, 0.15] },
    { title: ['KENAPA?', 'Air *TENANG*'], cam: [[100, 0.6, 11], [100, 0.3, 0], 50, 0.1] },
    { title: ['SOLUSI', 'Ikan *PEMAKAN JENTIK*'], cam: [[2.4, 4.6, 8.5], [GX, 0.2, 1.6], 48, 0.12] },
    { title: ['MASALAH', 'Lantai *LICIN*'], cam: [[3.0, 2.2, 5.4], [GX, 0.7, GZ], 50, 0.15] },
    { title: ['KENAPA?', 'Lumut *TIPIS*'], cam: [[2.6, 1.9, 4.9], [GX, 0.5, GZ], 50, 0.12] },
    { title: ['SOLUSI', 'Kayu *BERTEKSTUR*'], cam: [[2.6, 1.9, 4.9], [GX, 0.5, GZ], 50, 0.12] },
    { title: ['MASALAH', 'Atap *BOCOR*'], cam: [[2.6, 3.2, 6.4], [GX, 2.2, GZ], 50, 0.15] },
    { title: ['KENAPA?', 'Atap *LANDAI*'], cam: [[3.2, 4.8, 7.4], [GX, 3.2, GZ], 50, 0.12] },
    { title: ['SOLUSI', 'Atap *LEBIH CURAM*'], cam: [[3.6, 4.8, 8.4], [GX, 3.2, GZ], 50, 0.12] },
    { title: ['BERHASIL', 'Kokoh & *NYAMAN*'], cam: [[6, 5, 14], [GX, 1.4, GZ], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[5, 5, 14], [2.6, 1.4, 2.2], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.held.visible = n === 1;
    const built = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0.2, 1.4)) : 1;
    O.gz.visible = built > 0.01; O.gz.scale.y = Math.max(0.001, built);
    const tilt = (n >= 3 && n <= 4 || (n === 5 && lt < 1.2)) ? 0.09 * (n === 3 ? eo(prog(lt, 0, 1.2)) : 1) : 0;
    O.gz.rotation.z = -tilt; O.gz.position.y = -tilt * 3;
    O.foots.forEach(f => { f.visible = f1 > 0.01; f.scale.y = Math.max(0.001, f1); }); O.faceFoots.visible = f1 > 0.01; O.faceFoots.scale.y = Math.max(0.001, f1); O.faceLegs.visible = built > 0.5; O.faceLegs.position.x = -tilt * 6;
    O.moss.visible = n >= 9 && n <= 10 || (n === 11 && lt < 1.2);
    O.rough.visible = f3 > 0.01; O.rough.scale.y = Math.max(0.001, f3);
    O.roof.scale.y = 1 + 1.1 * f4; O.roof.position.y = 0;
    O.cone.scale.y = 0.6;
    // fish
    O.fish.forEach((f, i) => { f.visible = f2 > 0.01 || n >= 15; const a = t * 0.6 + i; f.position.set(-0.5 + Math.cos(a) * 2.6, 0.07, 1.0 + Math.sin(a) * 2.2); f.rotation.y = -a; f.scale.setScalar(Math.max(0.001, n === 8 ? f2 : 1) * 1.4); });
    // mosquitoes
    const mq = n === 6 || n === 7 || (n === 8 && lt < 1.6);
    O.mosq.forEach((m, i) => { m.visible = mq && n !== 7; m.position.set(GX + Math.sin(t * 5 + i * 2) * 0.8, 1.6 + Math.sin(t * 7 + i) * 0.4 + (i % 3) * 0.2, GZ + Math.cos(t * 6 + i) * 0.8); });
    // micro
    O.m7.visible = n === 7;
    O.larvae.forEach((l, i) => l.position.y = 1.1 + Math.sin(t * 3 + i) * 0.1);
    O.mfish.visible = false;
    // drip when leaking
    const leak = n === 12 || n === 13;
    O.drip.visible = leak; if (leak) { const ph = (t * 1.2) % 1; O.drip.position.set(GX + 0.3, 2.9 - ph * 1.0, GZ); }
    if (n === 12 || n === 13) S.rain = 1;
  },
};
const SETS = [
  (S) => { S.owner.at = [3.6, 0, 3.4]; },
  (S, lt) => { S.owner.pose = 'point'; S.owner.rot = -0.8; S.pills.push(pill('Gazebo kayu', [GX, 3.2, GZ], 100, -240, lt, 1.2), pill('Tengah kolam', [GX - 1.8, 0.05, GZ + 1.8], -80, 220, lt, 1.8)); },
  (S, lt) => { S.owner.pose = 'shocked'; S.owner.rot = -0.8; S.pills.push(shout('KOK MIRING?!', [GX, 4.0, GZ], lt, 0.6, -10, 0, -60)); },
  (S, lt) => { S.arrows.push(arr(RED, [GX + 1.1, 0.6, GZ + 1.1], [GX + 1.1, PY + 0.2, GZ + 1.1], 1, 0.06)); S.pills.push(pill('Tiang ditancap di lumpur', [GX + 1.1, PY + 0.4, FACE + 0.05], 100, 200, lt, 0.4), pill('Lumpur lembek', [GX - 2.0, PY + 0.17, FACE], -40, -240, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Fondasi beton', [GX + 1.1, PY + 0.25, FACE + 0.05], 120, 200, lt, 0.8)); },
  (S, lt, d, t) => { S.owner.at = [GX + 0.4, 0.55, GZ + 0.3]; S.owner.pose = 'panic'; S.owner.rot = 0.4; S.pills.push(shout('NGIIING!', [GX, 2.8, GZ], lt, 0.5, -8, 0, -60)); },
  (S, lt) => { S.micro = true; S.badge = '×50'; S.pills.push(pill('Air tenang', [100, 1.5, 0.5], 0, -360, lt, 0.4), pill('Jentik nyamuk', [100.6, 1.1, 0.3], 100, 300, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Ikan guppy / cupang', [GX + 1.4, 0.1, 1.4], 80, 230, lt, 0.9)); },
  (S, lt, d, t) => { S.owner.at = [GX - 0.4, 0.55, GZ - 0.3]; S.owner.pose = 'panic'; S.owner.rot = 0.6; S.pills.push(shout('HAMPIR NYEMPLUNG!', [GX, 2.6, GZ], lt, 0.4, -6, 0, -80)); },
  (S, lt) => { S.pills.push(pill('Kayu lembap', [GX + 0.6, 0.55, GZ + 0.8], 120, 200, lt, 0.4), pill('Lumut tipis yang licin', [GX - 0.4, 0.55, GZ - 0.2], -80, -240, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Papan kayu bertekstur kasar', [GX, 0.57, GZ + 0.6], 0, 240, lt, 0.9)); },
  (S, lt) => { S.owner.at = [GX + 0.3, 0.55, GZ]; S.owner.pose = 'shocked'; S.owner.rot = 0.5; S.pills.push(shout('BOCOR!', [GX, 3.6, GZ], lt, 0.5, -8, 0, -60)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; S.arrows.push(arr(BLUE, [GX - 0.9 + i * 0.4 + ph * 0.6, 3.6 - ph * 0.15, GZ + 1.0], [GX - 0.6 + i * 0.4 + ph * 0.6, 3.5 - ph * 0.15, GZ + 1.0], 1, 0.05)); } S.pills.push(pill('Atap terlalu landai', [GX, 3.5, GZ + 1.1], 100, -240, lt, 0.4), pill('Air merembes', [GX + 0.3, 2.9, GZ], 140, 220, lt, 1.4)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i / 3) % 1; S.arrows.push(arr(BLUE, [GX - 0.2 + i * 0.2, 4.4 - ph * 1.2, GZ + 0.4 + ph * 1.2], [GX - 0.2 + i * 0.2, 4.0 - ph * 1.2, GZ + 0.8 + ph * 1.2], clamp(lt - 1.2), 0.05)); } S.pills.push(pill('Atap lebih curam', [GX, 4.6, GZ], 100, -220, lt, 0.8)); },
  (S) => { S.owner.at = [GX + 0.3, 0.55, GZ]; },
  (S) => { S.owner.at = [GX + 0.3, 0.55, GZ]; S.neighbor = { pose: 'envy', rot: -1.6, at: [5.6, 0.75, 3.2] }; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
