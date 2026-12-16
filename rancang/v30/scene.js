// No. 30 — Kandang kambing
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const X0 = -3.4, X1 = 1.4, Z0 = -2.6, Z1 = 0.8, CX = (X0 + X1) / 2, CZ = (Z0 + Z1) / 2, W = X1 - X0, D = Z1 - Z0;
const GOATS = [[-2.6, -1.8], [-1.2, -0.4], [0.2, -1.6], [-0.4, 0.1]];
const spec = {
  ownerAt: [2.6, 0, 2.6],
  fence: { x: 4.4, z0: -5, z1: 5, nz: 1.6 },
  build(ctx, O) {
    const { scene } = ctx;
    O.dirt = box(W, 0.06, D, '#8a6a43'); O.dirt.position.set(CX, 0.03, CZ); scene.add(O.dirt);
    O.wetSpots = new THREE.Group(); scene.add(O.wetSpots);
    const r = C.rng(30);
    for (let i = 0; i < 14; i++) { const p = ico(0.1 + r() * 0.06, '#4a3a22'); p.scale.y = 0.4; p.position.set(X0 + 0.3 + r() * (W - 0.6), 0.07, Z0 + 0.3 + r() * (D - 0.6)); O.wetSpots.add(p); }
    for (let i = 0; i < 4; i++) { const w = cyl(0.35, 0.35, 0.01, '#5a4a32', 10); w.position.set(X0 + 0.6 + r() * (W - 1.2), 0.07, Z0 + 0.5 + r() * (D - 1)); O.wetSpots.add(w); }
    // stage floor
    O.deck = new THREE.Group(); scene.add(O.deck);
    for (let i = 0; i < 20; i++) { const s = box(0.18, 0.06, D, '#c49a6c'); s.position.set(X0 + 0.12 + i * (W / 20), 0, CZ); O.deck.add(s); }
    O.legs = new THREE.Group(); scene.add(O.legs);
    for (let i = 0; i <= 3; i++) [Z0 + 0.1, Z1 - 0.1].forEach(z => { const l = box(0.14, 1, 0.14, '#8a5a35'); l.position.set(X0 + i * W / 3, 0, z); O.legs.add(l); });
    // kolong: sloped concrete + pile
    O.kolong = new THREE.Group(); scene.add(O.kolong);
    const kc = box(W, 0.08, D, '#bfc3c7'); kc.position.set(CX, 0.1, CZ); kc.rotation.x = 0.05; O.kolong.add(kc);
    const ch = box(W, 0.06, 0.25, '#3d4a52'); ch.position.set(CX, 0.04, Z1 + 0.2); O.kolong.add(ch);
    O.pile = new THREE.Group(); scene.add(O.pile);
    for (let i = 0; i < 24; i++) { const p = ico(0.16, '#5a4a2a'); p.scale.y = 0.5; p.position.set(X0 + 0.3 + r() * (W - 0.6), 0.1 + r() * 0.08, Z0 + 0.3 + r() * (D - 0.6)); O.pile.add(p); }
    // walls (slats) group, height scaled
    O.walls = new THREE.Group(); scene.add(O.walls);
    const addSlats = (x0, z0, x1, z1, n) => { for (let i = 0; i <= n; i++) { const f = i / n; const s = box(0.1, 1, 0.1, '#a0683a'); s.position.set(x0 + (x1 - x0) * f, 0.5, z0 + (z1 - z0) * f); O.walls.add(s); } [0.25, 0.85].forEach(y => { const rail = C.pipeBetween([x0, y, z0], [x1, y, z1], 0.04, '#8a5a35'); O.walls.add(rail); }); };
    addSlats(X0, Z0, X1, Z0, 16); addSlats(X0, Z0, X0, Z1, 10); addSlats(X1, Z0, X1, Z1, 10); addSlats(X0, Z1, X1 - 1.2, Z1, 12);
    // posts + roof
    O.posts = new THREE.Group(); scene.add(O.posts);
    [[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]].forEach(([x, z]) => { const p = box(0.14, 1, 0.14, '#7a4a25'); p.position.set(x, 0.5, z); O.posts.add(p); });
    O.roof = new THREE.Group(); O.roof.position.set(CX, 2.4, CZ); scene.add(O.roof);
    const rf = C.gableRoof(W + 0.2, D + 0.2, 0.8, '#b85c38', 0.05); O.roof.add(rf);
    // goats
    O.goats = GOATS.map(([x, z], i) => { const g = C.goat(i === 2 ? '#e0d3b8' : '#f2efe6'); g.position.set(x, 0, z); g.rotation.y = i * 1.3; scene.add(g); return g; });
    // neighbor plants beyond fence
    O.plants = new THREE.Group(); scene.add(O.plants);
    for (let i = 0; i < 6; i++) { const b = C.bush(5.3 + (i % 2) * 0.7, -1.5 + i * 0.7, 0.7); O.plants.add(b); }
    O.hose = C.pipePath([[2.2, 0.05, 1.6], [1.8, 0.4, 1.4], [1.6, 0.4, 0.9]], 0.04, '#18b36b'); scene.add(O.hose);
    O.held = C.sign('KANDANG KAMBING', 1.6, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
  },
  shots: [
    { title: ['RANCANG', 'Kandang *KAMBING*?'], cam: [[5, 4.5, 13], [0.6, 1.0, 1.4], 46, 0.25] },
    { title: ['PERTAMA', 'Langsung di *TANAH*'], cam: [[4.5, 5, 11], [-1.0, 0.8, -0.8], 48, 0.12] },
    { title: ['MASALAH', 'Becek & *SAKIT*'], cam: [[1.8, 3.2, 5.6], [-1.0, 0.4, -0.8], 50, 0.15] },
    { title: ['KENAPA?', 'Kotoran *TERCAMPUR*'], cam: [[1.6, 3.0, 5.2], [-1.0, 0.2, -0.8], 50, 0.12] },
    { title: ['SOLUSI', 'Kandang *PANGGUNG*'], cam: [[3.2, 2.8, 7.5], [-1.0, 1.0, -0.8], 48, 0.12] },
    { title: ['MASALAH', 'Tetangga *PINGSAN*'], cam: [[6.5, 5, 12], [2.4, 1.2, 0.4], 48, 0.15] },
    { title: ['KENAPA?', 'Kolong *MENUMPUK*'], cam: [[2.0, 1.2, 6.2], [-1.0, 0.4, -0.8], 48, 0.12] },
    { title: ['SOLUSI', 'Kolong *BISA DISIRAM*'], cam: [[2.2, 1.3, 6.4], [-1.0, 0.4, -0.6], 48, 0.12] },
    { title: ['MASALAH', 'Kambing *KABUR*'], cam: [[0.5, 7.5, 9.5], [4.0, 0.6, -0.6], 50, 0.12] },
    { title: ['KENAPA?', 'Pagar *KEPENDEKAN*'], cam: [[2.6, 2.6, 5.5], [0.0, 1.6, -0.8], 50, 0.12] },
    { title: ['SOLUSI', 'Pagar *LEBIH TINGGI*'], cam: [[3.4, 3.4, 7.5], [-0.6, 1.6, -0.8], 48, 0.12] },
    { title: ['MASALAH', 'Basah *KUYUP*'], cam: [[3, 3.4, 7], [-1.0, 1.6, -0.8], 50, 0.15] },
    { title: ['KENAPA?', 'Atap *SEMPIT*'], cam: [[4, 3.0, 6.5], [-0.8, 2.0, -0.8], 50, 0.12] },
    { title: ['SOLUSI', 'Atap *LEBIH LEBAR*'], cam: [[5, 4, 9], [-1.0, 2.0, -0.8], 48, 0.12] },
    { title: ['BERHASIL', 'Bersih & *NGGAK BAU*'], cam: [[5.5, 5, 13], [-0.6, 1.4, -0.6], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[4.5, 4.5, 13], [3.0, 1.4, 1.6], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.held.visible = n === 1;
    const built = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0.2, 1.4)) : 1; const vis = built > 0.01;
    const fy = 0.06 + 1.0 * f1; const wallH = (0.9 + 0.8 * f3) * Math.max(0.001, built);
    O.dirt.visible = true; O.wetSpots.visible = vis && f1 < 0.5 && n >= 3;
    O.deck.visible = O.legs.visible = f1 > 0.01; O.deck.position.y = fy - 0.03;
    O.legs.children.forEach(l => { l.scale.y = fy; l.position.y = fy / 2; });
    O.walls.visible = O.posts.visible = O.roof.visible = vis;
    O.walls.position.y = fy; O.walls.scale.y = wallH;
    const roofY = fy + Math.max(1.5, wallH) + 0.9;
    O.posts.children.forEach(p => { p.scale.y = roofY; p.position.y = roofY / 2; });
    O.roof.position.y = roofY; const wide = 1 + 0.45 * f4; O.roof.scale.set(wide, Math.max(0.001, built), wide);
    O.pile.visible = f1 > 0.5 && (n >= 6 && n <= 7 || (n === 8 && lt < 1.4));
    O.kolong.visible = f2 > 0.01; O.kolong.scale.set(1, Math.max(0.001, f2), 1);
    O.hose.visible = n === 8;
    O.goats.forEach((g, i) => {
      g.visible = vis; const [x, z] = GOATS[i];
      g.position.set(x + Math.sin(t * 0.5 + i) * 0.2, fy, z + Math.cos(t * 0.4 + i) * 0.15);
      g.rotation.set(0, i * 1.3 + Math.sin(t * 0.3 + i) * 0.4, 0);
      if ((n === 3 || n === 4) && i === 2) { g.rotation.z = Math.PI / 2.2; g.position.y = fy + 0.3; }
      if (n === 9 && i === 1) { const k = prog(lt, 0.3, 1.8); g.position.set(-1.2 + k * 6.6, fy + Math.sin(k * Math.PI) * 1.6 + (k > 0.5 ? 0 : 0), -0.4 + k * 0.4); g.rotation.y = Math.PI / 2; if (lt > 1.8) { g.position.set(5.5, 0, 0); g.rotation.y = Math.sin(t * 6) * 0.3 + 1.5; } }
      if (n === 10 && i === 1) { const k = (lt * 0.6) % 1; g.position.set(0.6 + k * 1.2, fy + Math.sin(k * Math.PI) * 1.3, -0.4); g.rotation.y = Math.PI / 2; }
      if (n >= 15 && i === 1) g.position.y = fy + Math.abs(Math.sin(t * 5)) * 0.3;
    });
    O.plants.children.forEach((b, i) => b.scale.setScalar(n >= 9 && n <= 10 && lt > 1.8 + i * 0.2 ? 0.7 * 0.5 : 0.7));
    if (n === 12 || n === 13) S.rain = 1;
  },
};
const SETS = [
  (S) => { S.owner.at = [2.2, 0, 2.4]; },
  (S, lt) => { S.owner.at = [2.6, 0, 2.4]; S.owner.pose = 'point'; S.owner.rot = -0.6; S.pills.push(pill('Langsung di atas tanah', [-1.0, 0.1, Z1], -60, 230, lt, 1.4)); },
  (S, lt) => { S.owner.at = [2.4, 0, 1.6]; S.pills.push(shout('BECEK!', [-1.0, 1.8, -0.8], lt, 0.5, -8, 0, -80), pill('Kambing sakit', [0.2, 0.4, -1.6], 120, -200, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Kotoran + air kencing', [-1.6, 0.1, -0.2], -60, 230, lt, 0.4), pill('Lantai tanah', [-0.2, 0.05, 0.6], 120, 200, lt, 1.4)); },
  (S, lt) => { S.owner.at = [2.6, 0, 1.8]; S.pills.push(pill('Kandang panggung', [-1.0, 1.0, Z1], -60, -260, lt, 0.8), pill('Lantai bercelah', [0.6, 1.06, Z1], 120, 220, lt, 1.6)); },
  (S, lt) => { S.puffs.push({ at: [-0.2, 0.4, 0], color: '#9bd14a', n: 16, spread: 1.8, rise: 5.6, dir: [1, 0.12, 0.2], size: 0.4, speed: 0.35, op: 0.8 }); S.neighbor = { pose: 'shocked', rot: -1.4, at: [5.2, 0.75, 1.6] }; S.pills.push(shout('UGH!!', [5.2, 2.8, 1.6], lt, 0.6, -8, -40, -60)); },
  (S, lt) => { S.puffs.push({ at: [-1.0, 0.3, -0.6], color: '#9bd14a', n: 10, spread: 2.5, rise: 1.4, size: 0.22, op: 0.6 }); S.pills.push(pill('Kotoran menumpuk di kolong', [-1.0, 0.2, 0.3], -40, 220, lt, 0.4), pill('Gas amonia', [-1.0, 0.9, -0.6], 120, -220, lt, 1.4)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i / 3) % 1; S.arrows.push(arr(BLUE, [-2.6 + i * 1.2, 0.2, -2.2 + ph * 1.2], [-2.6 + i * 1.2, 0.15, -1.2 + ph * 2.2], clamp(lt - 0.6), 0.05)); } S.pills.push(pill('Kolong miring, bisa disiram', [-1.0, 0.15, 0.4], -20, 230, lt, 0.8)); },
  (S, lt) => { S.neighbor = { pose: 'shocked', rot: -1.6, at: [6.2, 0.75, -1.6] }; S.owner.at = [2.6, 0, 2.4]; S.owner.pose = 'panic'; S.pills.push(shout('TANAMANKU!', [5.6, 2.4, -0.6], lt, 1.6, -6, 0, -120)); },
  (S, lt) => { S.arrows.push(arr(RED, [1.6, 1.06, -0.4], [1.6, 1.06 + 0.9, -0.4], 1, 0.04)); S.pills.push(pill('Kambing jago lompat', [1.2, 2.4, -0.4], 60, -240, lt, 0.4), pill('Pagar terlalu pendek', [1.4, 1.9, Z0 + 0.2], 140, 220, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Pagar lebih tinggi', [X1, 2.6, CZ], 100, -220, lt, 0.9)); },
  (S, lt) => { S.owner.at = [2.6, 0, 2.0]; S.owner.pose = 'panic'; S.pills.push(shout('BASAH KUYUP!', [-1, 3.2, -0.8], lt, 0.5, -6, 0, -60)); },
  (S, lt, d, t) => { for (let i = 0; i < 4; i++) { const ph = (t * 1.2 + i / 4) % 1; S.arrows.push(arr(BLUE, [X1 + 1.6 - ph * 0.6, 3.6 - ph * 1.6, -2.2 + i * 0.9], [X1 + 0.6 - ph * 0.6, 2.2 - ph * 0.8, -2.2 + i * 0.9], 1, 0.05)); } S.pills.push(pill('Atap sempit', [X1, 3.6, CZ], 60, -240, lt, 0.4), pill('Hujan tampias masuk', [X1 + 0.4, 2.0, 0], 120, 220, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Atap lebih lebar', [X1 + 0.9, 3.4, CZ], 80, -220, lt, 0.9)); },
  (S) => { S.owner.at = [2.6, 0, 2.4]; },
  (S) => { S.owner.at = [2.2, 0, 2.6]; S.neighbor.at = [5.3, 0.75, 2.4]; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
