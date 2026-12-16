// No. 19 — Air mancur taman
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const FX = 0.6, FZ = 1.6; // fountain center
const spec = {
  ownerAt: [2.6, 0, 3.8],
  fence: { x: 5.4, z0: -5, z1: 5, nz: 3.4 },
  build(ctx, O) {
    const { scene } = ctx;
    const house = C.room({ x: -2.6, z: -3.2, w: 6.0, d: 3.4, h: 3.0, front: true, tiles: false, wall: '#ffe9c8' }); scene.add(house);
    const hr = C.gableRoof(6.4, 3.8, 1.2, '#c8553d'); hr.position.set(-2.6, 3.0, -3.2); scene.add(hr);
    const win = box(1.2, 0.9, 0.05, '#9ad8ff'); win.position.set(-1.2, 1.6, -1.47); scene.add(win);
    O.teras = box(6.0, 0.2, 1.4, '#e8d9c4'); O.teras.position.set(-2.6, 0.1, -0.8); scene.add(O.teras);
    O.wet = new THREE.Group(); scene.add(O.wet);
    const wr = C.rng(8); for (let i = 0; i < 8; i++) { const w = cyl(0.2 + wr() * 0.2, 0.2 + wr() * 0.2, 0.01, '#9c8d78', 10); w.position.set(-1.2 + wr() * 2.8, 0.21, -1.2 + wr() * 0.8); O.wet.add(w); }
    const bench = new THREE.Group(); bench.position.set(-2.2, 0.2, -0.9); scene.add(bench); const bs = box(1.6, 0.08, 0.45, '#a0683a'); bs.position.y = 0.45; bench.add(bs); [-0.7, 0.7].forEach(x => { const l = box(0.08, 0.45, 0.4, '#7a4a25'); l.position.set(x, 0.22, 0); bench.add(l); });
    // basin (ring of segments) — scalable
    O.basin = new THREE.Group(); O.basin.position.set(FX, 0, FZ); scene.add(O.basin);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const s = box(0.55, 0.5, 0.18, i % 2 ? '#c9c4bb' : '#bdb7ad'); s.position.set(Math.cos(a) * 1.3, 0.25, Math.sin(a) * 1.3); s.rotation.y = -a + Math.PI / 2; O.basin.add(s); }
    const floor = cyl(1.3, 1.3, 0.05, '#7f8c99', 16); floor.position.y = 0.03; O.basin.add(floor);
    O.water = C.waterBox(1, 1, 1, '#5fb2ff', 0.75); O.water.geometry = new THREE.CylinderGeometry(1.22, 1.22, 1, 16); O.basin.add(O.water);
    const ped = cyl(0.18, 0.28, 0.9, '#d8d3ca', 8); ped.position.y = 0.45; O.basin.add(ped);
    const bowl = cyl(0.55, 0.25, 0.18, '#d8d3ca', 10); bowl.position.y = 0.95; O.basin.add(bowl);
    O.pump = box(0.32, 0.22, 0.26, '#2d6cdf'); O.pump.position.set(0.7, 0.14, 0.2); O.basin.add(O.pump);
    O.strainer = new THREE.Group(); O.strainer.position.copy(O.pump.position); O.basin.add(O.strainer);
    for (let i = 0; i < 5; i++) { const b = box(0.5, 0.02, 0.02, '#ffd23f'); b.position.set(0, 0.02 + i * 0.09, 0.2); O.strainer.add(b); const b2 = b.clone(); b2.position.z = -0.2; O.strainer.add(b2); const b3 = box(0.02, 0.02, 0.42, '#ffd23f'); b3.position.set(0.25, 0.02 + i * 0.09, 0); O.strainer.add(b3); const b4 = b3.clone(); b4.position.x = -0.25; O.strainer.add(b4); }
    O.sensor = new THREE.Group(); O.sensor.position.set(-0.75, 0, 0.3); O.basin.add(O.sensor);
    const rod = cyl(0.03, 0.03, 0.6, '#555'); rod.position.y = 0.3; O.sensor.add(rod); const flt = ico(0.09, '#ffd23f'); flt.position.y = 0.38; O.sensor.add(flt); O.float = flt;
    O.wire = C.pipePath([[FX - 0.75, 0.6, FZ + 0.3], [FX - 0.75, 0.6, FZ + 1.6], [FX + 0.7, 0.6, FZ + 1.6], [FX + 0.7, 0.2, FZ + 0.25]], 0.02, '#ff4b3a'); scene.add(O.wire);
    O.leaves = new THREE.Group(); O.basin.add(O.leaves);
    const lr = C.rng(2); for (let i = 0; i < 14; i++) { const l = box(0.16, 0.01, 0.1, ['#a8742a', '#c99a3a', '#8a5a25'][i % 3]); l.position.set((lr() - 0.5) * 2, 0.42, (lr() - 0.5) * 2); l.rotation.y = lr() * 3; O.leaves.add(l); }
    O.filterBox = box(0.6, 0.6, 0.6, '#18b36b'); O.filterBox.position.set(FX + 2.2, 0.3, FZ - 0.6); scene.add(O.filterBox);
    O.fpipe = C.pipePath([[FX + 1.9, 0.4, FZ - 0.6], [FX + 1.2, 0.4, FZ - 0.4]], 0.05); scene.add(O.fpipe);
    O.shadeTree = C.tree(FX - 2.4, FZ + 0.6, 1.5); scene.add(O.shadeTree);
    O.bigTree = C.tree(-4.6, 3.6, 1.2); scene.add(O.bigTree);
    O.algae = new THREE.Group(); O.basin.add(O.algae);
    for (let i = 0; i < 12; i++) { const a = ico(0.12, '#3f8f2a'); a.position.set((lr() - 0.5) * 2, 0.3, (lr() - 0.5) * 2); a.scale.y = 0.4; O.algae.add(a); }
    O.held = C.sign('AIR MANCUR', 1.3, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    // micro: pump intake
    O.m16 = new THREE.Group(); O.micro.add(O.m16);
    const pb = box(5, 3, 3, '#2d6cdf'); pb.position.set(1.5, 0, 0); O.m16.add(pb);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const h = box(0.45, 0.45, 0.05, '#0d2350'); h.position.set(-0.3 + i * 0.9, -0.8 + j * 0.8, 1.53); O.m16.add(h); }
    O.mLeaves = []; for (let i = 0; i < 6; i++) { const l = box(0.9, 0.7, 0.06, ['#a8742a', '#c99a3a', '#8a5a25'][i % 3]); O.m16.add(l); O.mLeaves.push(l); }
  },
  shots: [
    { title: ['RANCANG', 'Bikin *AIR MANCUR*?'], cam: [[6, 4.5, 13], [1.2, 1.0, 2.0], 46, 0.25] },
    { title: ['PERTAMA', 'Kolam + *POMPA*'], cam: [[5, 5, 11], [0.6, 0.8, 1.4], 46, 0.12] },
    { title: ['MASALAH', 'Pompa *GOSONG*'], cam: [[3.4, 3.2, 5.6], [0.9, 0.4, 1.6], 46, 0.15] },
    { title: ['KENAPA?', 'Air *MENGUAP*'], cam: [[3.4, 3.4, 6.2], [0.6, 0.6, 1.6], 46, 0.12] },
    { title: ['SOLUSI', 'Sensor *LEVEL AIR*'], cam: [[2.8, 3.0, 6.4], [0.4, 0.5, 1.8], 46, 0.12] },
    { title: ['MASALAH', 'Air *HIJAU*'], cam: [[3.4, 4.0, 6.4], [0.6, 0.4, 1.6], 46, 0.15] },
    { title: ['KENAPA?', 'Matahari + *ALGA*'], cam: [[4.5, 4.8, 10], [0.0, 2.2, 0.5], 50, 0.12] },
    { title: ['SOLUSI', 'Filter + *PENEDUH*'], cam: [[5, 4.5, 10], [0.4, 1.4, 1.2], 48, 0.12] },
    { title: ['MASALAH', 'Teras *BASAH*'], cam: [[5, 4, 9.5], [-0.8, 1.0, 0.4], 48, 0.15] },
    { title: ['KENAPA?', '*ANGIN* bawa cipratan'], cam: [[5, 4, 9.5], [-0.6, 1.4, 0.6], 48, 0.12] },
    { title: ['SOLUSI', 'Mangkuk *LEBIH LEBAR*'], cam: [[5.5, 5.5, 10], [0.4, 0.6, 1.4], 48, 0.12] },
    { title: ['MASALAH', 'Semburan *LEMAH*'], cam: [[4, 3.4, 7], [0.6, 0.8, 1.6], 46, 0.15] },
    { title: ['KENAPA?', 'Daun *MENYUMBAT*'], cam: [[100, 0.5, 11], [100, 0, 0], 50, 0.1] },
    { title: ['SOLUSI', '*SARINGAN* pompa'], cam: [[3.0, 2.4, 5.2], [1.4, 0.3, 1.8], 46, 0.15] },
    { title: ['BERHASIL', 'Jernih & *SANTAI*'], cam: [[6.5, 5, 13], [0.6, 1.2, 1.4], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[5, 4.5, 14], [4.0, 1.4, 2.5], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    const built = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0.2, 1.4)) : 1;
    O.basin.visible = built > 0.01; O.basin.scale.set(Math.max(0.001, built) * (1 + 0.6 * f3), Math.max(0.001, built), Math.max(0.001, built) * (1 + 0.6 * f3));
    [O.basin.children.find(c => c.geometry && c.geometry.type === 'CylinderGeometry' && c !== O.water)];
    O.held.visible = n === 1;
    // water level
    let lvl = 0.38; if (n === 3) lvl = 0.38 * (1 - prog(lt, 0, 1.2)) + 0.02; if (n === 4) lvl = 0.38 * (1 - prog(lt, 0.3, 2.5)) + 0.02; if (n === 5) lvl = 0.02 + 0.36 * prog(lt, 0.3, 1.5);
    O.water.scale.y = lvl; O.water.position.y = lvl / 2 + 0.05;
    O.float.position.y = lvl + 0.06;
    const green = (n >= 6 && n <= 7) || (n === 8 && lt < 1.6);
    O.water.material.color.set(green ? '#4f9b3a' : '#5fb2ff'); O.water.material.opacity = green ? 0.9 : 0.72;
    O.algae.visible = green;
    O.sensor.visible = f1 > 0.01; O.sensor.scale.setScalar(Math.max(0.001, f1)); O.wire.visible = f1 > 0.6;
    O.filterBox.visible = O.fpipe.visible = f2 > 0.01; O.filterBox.scale.setScalar(Math.max(0.001, f2));
    O.shadeTree.visible = f2 > 0.01; O.shadeTree.scale.setScalar(1.5 * Math.max(0.001, f2));
    O.wet.visible = n >= 9 && n <= 10 || (n === 11 && lt < 1.2);
    O.leaves.visible = n >= 12 && n <= 14 && !(n === 14 && lt > 1.5);
    O.strainer.visible = f4 > 0.01; O.strainer.scale.setScalar(Math.max(0.001, f4));
    O.pump.material.color.set(n === 3 ? '#552222' : '#2d6cdf');
    O.m16.visible = n === 13;
    O.mLeaves.forEach((l, i) => { const ph = clamp(lt * 0.5 - i * 0.12); const tx = -0.3 + (i % 4) * 0.9, ty = -0.8 + (i % 3) * 0.8; l.position.set(-5 + (tx + 5) * eo(ph), ty + (1 - ph) * 1.5, 1.6); l.rotation.z = (1 - ph) * 3 + i; });
    // jet strength
    let jet = n >= 2 ? 1 : 0; if (n === 2) jet = clamp(lt - 1.4); if (n === 3) jet = 1 - clamp(lt); if (n === 4) jet = 0; if (n === 5) jet = prog(lt, 1.0, 2.0);
    if (n === 12 || n === 13) jet = 0.25; if (n === 14) jet = lt > 1.5 ? 1 : 0.25;
    const wind = n === 9 || n === 10;
    const sx = FX, sz = FZ;
    if (jet > 0) {
      S.puffs.push({ at: [sx, 1.05, sz], color: '#bfe3ff', n: 14, spread: 0.15, rise: 1.6 * jet, size: 0.14, speed: 0.9, dir: wind ? [-0.9, 1, -0.6] : [0, 1, 0] });
      S.puffs.push({ at: [sx, 1.05 + 1.4 * jet, sz], color: '#9fd3ff', n: 14, spread: 1.2 * jet, rise: 1.2 * jet, size: 0.12, speed: 0.8, dir: wind ? [-1.6, -0.6, -1.4] : [0, -1, 0] });
    }
  },
};
const SETS = [
  (S) => { S.owner.at = [2.4, 0, 3.6]; },
  (S, lt) => { S.owner.at = [2.6, 0, 3.6]; S.owner.pose = 'point'; S.pills.push(pill('Kolam kecil', [FX - 1.2, 0.5, FZ + 0.6], -140, 200, lt, 1.0), pill('Pompa', [FX + 0.7, 0.2, FZ + 0.2], 160, 180, lt, 1.6)); },
  (S, lt) => { S.owner.at = [2.4, 0, 0.4]; S.owner.rot = -0.6; S.puffs.push({ at: [FX + 0.7, 0.3, FZ + 0.2], color: '#444', n: 10, spread: 0.3, rise: 1.6, size: 0.18 }); S.pills.push(shout('BAU GOSONG!', [FX, 1.5, FZ], lt, 0.6, -6, 0, -200)); },
  (S, lt, d, t) => {
    S.owner.at = [2.4, 0, 0.4]; S.owner.rot = -0.6; S.owner.pose = 'scratch';
    for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; S.arrows.push(arr('#bfe3ff', [FX - 0.6 + i * 0.4, 0.4 + ph * 0.5, FZ], [FX - 0.6 + i * 0.4, 1.0 + ph * 0.5, FZ], 1, 0.04)); }
    S.pills.push(pill('Air menguap', [FX - 0.2, 1.1, FZ], -140, -220, lt, 0.4), pill('Pompa jalan tanpa air', [FX + 0.7, 0.2, FZ + 0.2], 140, 220, lt, 1.6));
  },
  (S, lt) => { S.owner.at = [-1.0, 0, 3.4]; S.pills.push(pill('Sensor level air', [FX - 0.75, 0.5, FZ + 0.3], -100, -240, lt, 0.8), pill('Pompa mati otomatis', [FX + 0.7, 0.2, FZ + 0.2], 140, 220, lt, 1.6)); },
  (S, lt) => { S.owner.at = [2.4, 0, 0.4]; S.owner.pose = 'shocked'; S.owner.rot = -0.6; S.pills.push(shout('SUP BAYAM?!', [FX, 1.6, FZ], lt, 0.5, -6, 0, -200)); },
  (S, lt) => { S.owner.at = [-1.2, 0, 3.6]; for (let i = 0; i < 4; i++) S.arrows.push(arr(YELLOW, [-4.5 + i * 0.3, 10.5, -4.5], [FX - 0.4 + i * 0.3, 0.5, FZ], clamp((lt - 0.3 - i * 0.12) * 2), 0.07)); S.pills.push(pill('Sinar matahari penuh', [-2.5, 6, -2.5], 120, -60, lt, 0.4), pill('Alga tumbuh subur', [FX, 0.4, FZ + 1], 120, 200, lt, 1.6)); },
  (S, lt) => { S.owner.at = [-0.6, 0, 3.8]; S.pills.push(pill('Filter sirkulasi', [FX + 2.2, 0.6, FZ - 0.6], 80, -200, lt, 0.7), pill('Pohon peneduh', [FX - 2.4, 2.8, FZ + 0.6], -60, -260, lt, 1.4)); },
  (S, lt) => { S.owner.at = [-0.4, 0.2, -0.9]; S.owner.pose = 'panic'; S.pills.push(shout('KEHUJANAN?!', [-1, 2.8, -0.9], lt, 0.5, -6, 0, -150)); },
  (S, lt) => { S.owner.at = [-0.8, 0.2, -0.9]; S.owner.pose = 'panic'; S.arrows.push(arr('#cfe8ff', [3.5, 2.4, 3.5], [FX + 0.5, 2.0, FZ + 0.4], 1, 0.08)); S.pills.push(pill('Angin', [3.5, 2.4, 3.5], 60, -200, lt, 0.4), pill('Cipratan keluar kolam', [-0.6, 0.5, -0.6], -60, 230, lt, 1.4)); },
  (S, lt) => { S.owner.at = [-1.4, 0, 4.0]; S.pills.push(pill('Mangkuk lebih lebar', [FX + 2.0, 0.5, FZ + 0.6], 100, 220, lt, 0.9)); },
  (S, lt) => { S.owner.at = [2.4, 0, 0.4]; S.owner.rot = -0.6; S.owner.pose = 'scratch'; S.pills.push(shout('KOK LOYO?', [FX, 1.8, FZ], lt, 0.5, -6, 0, -200)); },
  (S, lt) => { S.micro = true; S.badge = '×50'; S.pills.push(pill('Lubang hisap pompa', [99, 0.8, 0], 120, -360, lt, 0.4), pill('Daun kering nyumbat', [97, -0.8, 0], -40, 340, lt, 1.4)); },
  (S, lt) => { S.owner.at = [-1.6, 0, 2.6]; S.owner.rot = 0.6; S.pills.push(pill('Saringan', [FX + 0.7, 0.4, FZ + 0.4], 100, -260, lt, 0.8)); },
  (S) => { S.owner.at = [-0.6, 0.2, -0.9]; S.owner.rot = 0.4; },
  (S) => { S.owner.at = [2.6, 0, 3.6]; S.neighbor.at = [6.1, 0.75, 3.4]; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
