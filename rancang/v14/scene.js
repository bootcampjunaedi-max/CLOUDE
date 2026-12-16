// No. 14 — Sumur bor
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const FZ = 5.27, WX = 0.6; // front face z, well x
const SH = [-2.9, -3.9], DP = [-5.9, -7.0]; // shallow / deep aquifer y ranges
const spec = {
  ownerAt: [2.2, 0, 3.4],
  fence: { x: 5.6, z0: -5, z1: 5, nz: 0.6 },
  ground: { w: 13, d: 10.5, layers: [['#7ccf6a', 0.3], ['#9a6a43', 1.4], ['#b07a4a', 1.2], ['#d9c27a', 1.0], ['#8a5a3a', 2.0], ['#d9c27a', 1.1], ['#6b6560', 0.9]] },
  build(ctx, O) {
    const { scene } = ctx;
    // aquifer water tint on front face
    O.shW = C.waterBox(12.9, 1.0, 0.04, '#4fb0ff', 0.8); O.shW.position.set(0, (SH[0] + SH[1]) / 2, FZ); scene.add(O.shW);
    O.dpW = C.waterBox(12.9, 1.1, 0.04, '#4fb0ff', 0.8); O.dpW.position.set(0, (DP[0] + DP[1]) / 2, FZ); scene.add(O.dpW);
    // bore shaft on the face
    O.shaft = box(0.55, 1, 0.03, '#2a1c12'); O.shaft.position.set(WX, -0.5, FZ + 0.02); scene.add(O.shaft);
    O.pipe = box(0.14, 1, 0.03, '#e9eef2'); O.pipe.position.set(WX, -0.5, FZ + 0.04); scene.add(O.pipe);
    O.casing = new THREE.Group(); scene.add(O.casing);
    [-0.25, 0.25].forEach(dx => { const c = box(0.06, 1, 0.03, '#6ec1ff'); c.position.set(WX + dx, -0.5, FZ + 0.05); O.casing.add(c); });
    O.subPump = box(0.24, 0.55, 0.06, '#ff8a2a'); scene.add(O.subPump);
    // surface: well head, pump, house, toren, filter, bak
    const head = cyl(0.25, 0.25, 0.4, '#9aa3ad'); head.position.set(WX, 0.2, 4.7); scene.add(head);
    O.pump = new THREE.Group(); O.pump.position.set(WX + 1.0, 0, 4.2); scene.add(O.pump);
    const pb = box(0.6, 0.45, 0.4, '#2d6cdf'); pb.position.y = 0.3; O.pump.add(pb); const pm = cyl(0.18, 0.18, 0.5, '#1d4fa6'); pm.rotation.z = Math.PI / 2; pm.position.set(-0.1, 0.35, 0); O.pump.add(pm);
    const house = C.room({ x: -3.6, z: -1.8, w: 4.4, d: 4.6, h: 2.8, front: true, tiles: false }); scene.add(house);
    const hr = C.gableRoof(4.8, 5.0, 1.2); hr.position.set(-3.6, 2.8, -1.8); scene.add(hr);
    const stand = new THREE.Group(); stand.position.set(-0.6, 0, 1.6); scene.add(stand);
    [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach(([x, z]) => { const l = box(0.1, 2.6, 0.1, '#555'); l.position.set(x, 1.3, z); stand.add(l); });
    const top = box(1.3, 0.1, 1.3, '#555'); top.position.y = 2.6; stand.add(top);
    const tk = C.tank(); tk.position.y = 2.65; stand.add(tk);
    O.filter = cyl(0.3, 0.3, 1.3, '#ff7a3a', 10); O.filter.position.set(0.7, 0.65, 2.4); scene.add(O.filter);
    O.pipes = C.pipePath([[WX, 0.4, 4.7], [WX, 0.4, 4.2], [WX + 0.7, 0.4, 4.2]], 0.05); scene.add(O.pipes);
    O.p2 = C.pipePath([[WX + 1.3, 0.35, 4.2], [WX + 1.3, 0.35, 2.4], [-0.6, 0.35, 2.4], [-0.6, 3.6, 2.4], [-0.6, 3.6, 1.6]], 0.05); scene.add(O.p2);
    const bak = new THREE.Group(); bak.position.set(3.0, 0, 2.4); scene.add(bak);
    [[0, 0.4, -0.6, 1.4, 0.8, 0.1], [0, 0.4, 0.6, 1.4, 0.8, 0.1], [-0.65, 0.4, 0, 0.1, 0.8, 1.3], [0.65, 0.4, 0, 0.1, 0.8, 1.3]].forEach(([x, y, z, w, h, d]) => { const b = box(w, h, d, '#7fd1e8'); b.position.set(x, y, z); bak.add(b); });
    O.bakW = box(1.2, 0.05, 1.1, '#5fb2ff'); O.bakW.position.y = 0.6; bak.add(O.bakW); O.bakAt = [3.0, 0.7, 2.4];
    const tap = C.pipePath([[3.0, 1.3, 1.6], [3.0, 1.3, 2.0]], 0.04, '#bbb'); scene.add(tap);
    O.held = C.sign('SUMUR', 1.0, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    O.drill = new THREE.Group(); scene.add(O.drill);
    const tri = [[-0.7, -0.4], [0.7, -0.4], [0, 0.7]]; tri.forEach(([x, z]) => O.drill.add(C.pipeBetween([WX + x, 0, 4.6 + z * 0.6], [WX, 3.2, 4.6], 0.05, '#ffb020')));
    O.grass = O.ground.children[0];
    // sand grains for collapse
  },
  shots: [
    { title: ['RANCANG', 'Bikin *SUMUR BOR*?'], cam: [[5, 4, 13], [1.0, 1.0, 2.5], 46, 0.25] },
    { title: ['PERTAMA', 'Bor sampai *KETEMU AIR*'], cam: [[5, 1, 15], [0.6, -2.0, 3.0], 50, 0.12] },
    { title: ['MASALAH', 'Air *KERUH*'], cam: [[5, 3.6, 7.5], [2.6, 0.8, 2.4], 48, 0.15] },
    { title: ['KENAPA?', 'Dinding *RUNTUH*'], cam: [[2.6, -1.6, 11], [0.6, -2.2, 5], 46, 0.15] },
    { title: ['SOLUSI', 'Pipa *CASING*'], cam: [[2.6, -1.6, 11], [0.6, -2.2, 5], 46, 0.12] },
    { title: ['MASALAH', 'Bau *BESI*'], cam: [[5, 3.6, 7.5], [2.6, 0.8, 2.4], 48, 0.15] },
    { title: ['KENAPA?', 'Besi *TERLARUT*'], cam: [[3.0, -1.4, 11], [0.6, -2.6, 5], 46, 0.15] },
    { title: ['SOLUSI', '*FILTER* besi'], cam: [[4.5, 3.5, 9], [0.4, 1.4, 2.4], 48, 0.12] },
    { title: ['MASALAH', 'Pompa *NGOS-NGOSAN*'], cam: [[4.5, 2.6, 8], [1.4, 0.6, 4.0], 48, 0.15] },
    { title: ['KENAPA?', 'Batas sedot *±9 M*'], cam: [[3.5, -1.8, 13], [0.6, -3.2, 5], 48, 0.12] },
    { title: ['SOLUSI', 'Pompa *BENAM*'], cam: [[3.5, -1.8, 13], [0.6, -3.2, 5], 48, 0.12] },
    { title: ['MASALAH', 'Kemarau, *KERING*'], cam: [[5, 1.0, 14], [0.6, -1.8, 3.5], 50, 0.15] },
    { title: ['KENAPA?', 'Muka air *TURUN*'], cam: [[3.5, -2.4, 12], [0.6, -3.8, 5], 48, 0.12] },
    { title: ['SOLUSI', 'Bor *LEBIH DALAM*'], cam: [[4.0, -2.6, 14.5], [0.6, -4.2, 5], 50, 0.12] },
    { title: ['BERHASIL', 'Jernih & *DERAS*'], cam: [[7, 4, 15], [0.6, 0.2, 2.5], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[5, 4.5, 14], [4.2, 1.4, 2.5], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    // depth of bore
    const shallowEnd = SH[1] + 0.2, deepEnd = DP[1] + 0.15;
    let depth = n === 1 ? 0 : n === 2 ? -0.1 + (shallowEnd + 0.1) * eo(prog(lt, 0.2, 2.2)) : shallowEnd;
    if (n >= 14) depth = shallowEnd + (deepEnd - shallowEnd) * f4;
    const setV = (m, y0, y1) => { const h = Math.max(0.01, y0 - y1); m.scale.y = h; m.position.y = (y0 + y1) / 2; };
    setV(O.shaft, 0, depth); setV(O.pipe, 0, depth + 0.15);
    O.casing.children.forEach(c => setV(c, 0, f1 > 0 ? -0.1 + (depth + 0.1) * f1 : 0));
    O.casing.visible = f1 > 0.01;
    O.drill.visible = n === 2 || (n === 14 && lt < d - 0.5);
    O.held.visible = n === 1;
    O.shaft.visible = O.pipe.visible = n >= 2;
    O.filter.visible = f2 > 0.01; O.filter.scale.y = Math.max(0.001, f2);
    O.subPump.visible = f3 > 0.01; O.subPump.scale.setScalar(Math.max(0.001, f3)); O.subPump.position.set(WX, depth + 0.45, FZ + 0.06);
    O.pump.visible = f3 < 0.99; O.pump.position.x = WX + 1.0; O.pump.rotation.z = n === 9 ? Math.sin(t * 30) * 0.03 : 0;
    // bak water color
    const col = n >= 3 && n <= 5 && !(n === 5 && lt > 1.4) ? '#9c7b4f' : n >= 6 && n <= 8 && !(n === 8 && lt > 1.4) ? '#d9b44a' : '#5fb2ff';
    O.bakW.material.color.set(col);
    O.bakW.scale.y = 1; O.bakW.position.y = n === 12 ? 0.12 : n === 9 ? 0.25 : 0.6;
    // drought
    const dry = n === 12 || n === 13 ? 1 : n === 14 ? 1 - prog(lt, 0.5, 2) * 0 : 0;
    const drop = n === 12 || n === 13 || (n === 14) ? 1 : 0;
    O.shW.scale.y = Math.max(0.05, 1 - 0.9 * drop); O.shW.position.y = SH[1] + 0.5 * O.shW.scale.y;
    O.grass.material.color.set(dry > 0.5 ? '#c9b25a' : '#7ccf6a');
  },
};
const tapFlow = (S, k, col = BLUE) => S.arrows.push(arr(col, [3.0, 1.25, 2.05], [3.0, 0.7, 2.25], k, 0.05));
const SETS = [
  (S) => { S.owner.at = [1.8, 0, 3.0]; },
  (S, lt) => { S.owner.at = [2.4, 0, 3.6]; S.pills.push(pill('Lapisan air', [WX - 1.8, (SH[0] + SH[1]) / 2, FZ], -40, 160, lt, 1.8)); },
  (S, lt) => { tapFlow(S, 1, '#9c7b4f'); S.owner.at = [2.0, 0, 3.4]; S.owner.rot = 0.6; S.pills.push(shout('KOPI SUSU?!', [3.0, 1.6, 2.4], lt, 0.5, -6, 0, -200)); },
  (S, lt, d, t) => {
    S.puffs.push({ at: [WX, -0.6, FZ + 0.1], color: '#8a5a3a', n: 12, spread: 0.45, rise: 3.0, dir: [0, -1, 0], size: 0.12, speed: 0.6, op: 1 });
    S.arrows.push(arr('#8a5a3a', [WX, SH[1] + 0.3, FZ + 0.12], [WX, -0.1, FZ + 0.12], clamp(lt - 1.0), 0.05));
    S.pills.push(pill('Dinding lubang runtuh', [WX + 0.3, -1.0, FZ], 170, -160, lt, 0.4), pill('Tanah ikut tersedot', [WX, -2.0, FZ], -170, 180, lt, 1.5));
  },
  (S, lt) => { S.pills.push(pill('Pipa casing', [WX + 0.25, -1.4, FZ], 170, -120, lt, 1.0)); },
  (S, lt) => { tapFlow(S, 1, '#d9b44a'); S.owner.at = [2.0, 0, 3.4]; S.owner.rot = 0.6; S.owner.pose = 'shocked'; S.pills.push(shout('BAU KARAT!', [3.0, 1.6, 2.4], lt, 0.5, -6, 0, -200)); },
  (S, lt, d, t) => {
    S.puffs.push({ at: [WX, (SH[0] + SH[1]) / 2, FZ + 0.1], color: '#c9561f', n: 10, spread: 1.6, rise: 0.4, size: 0.1, speed: 0.3, op: 0.9 });
    S.arrows.push(arr('#c9561f', [WX, SH[1] + 0.4, FZ + 0.12], [WX, -0.1, FZ + 0.12], clamp(lt - 0.5), 0.05));
    S.pills.push(pill('Besi terlarut', [WX - 0.6, (SH[0] + SH[1]) / 2, FZ], -160, 200, lt, 0.4), pill('Kena udara → karat', [WX, -0.3, FZ], 160, -220, lt, 1.5));
  },
  (S, lt) => { tapFlow(S, 1); S.owner.at = [-1.8, 0, 3.6]; S.pills.push(pill('Filter besi', [0.7, 1.2, 2.4], 140, -200, lt, 0.8), pill('Sebelum toren', [-0.6, 3.3, 1.6], -100, -180, lt, 1.6)); },
  (S, lt, d, t) => {
    tapFlow(S, 0.3); S.owner.at = [2.6, 0, 3.6]; S.owner.rot = -0.6;
    S.puffs.push({ at: [WX + 1.0, 0.7, 4.2], color: '#dddddd', n: 6, spread: 0.3, rise: 1.0, size: 0.2 });
    S.pills.push(shout('NGIIING...', [WX + 1.0, 1.0, 4.2], lt, 0.4, -8, 40, -220));
  },
  (S, lt) => {
    const lim = -2.4;
    S.arrows.push(arr(BLUE, [WX + 0.4, SH[1] + 0.2, FZ + 0.12], [WX + 0.4, lim, FZ + 0.12], clamp(lt - 0.4), 0.06));
    S.arrows.push(arr(GREEN, [WX + 1.0, 0, FZ + 0.1], [WX + 1.0, lim, FZ + 0.1], clamp(lt - 1.0), 0.04), arr(GREEN, [WX + 1.0, lim, FZ + 0.1], [WX + 1.0, 0, FZ + 0.1], clamp(lt - 1.0), 0.04));
    S.pills.push(pill('Pompa sedot: maks ±9 m', [WX + 1.0, lim / 2, FZ], 170, -120, lt, 0.8), pill('Air lebih dalam', [WX, SH[1], FZ], -170, 160, lt, 1.8));
  },
  (S, lt) => { S.arrows.push(arr(BLUE, [WX + 0.35, SH[1] + 0.6, FZ + 0.12], [WX + 0.35, -0.1, FZ + 0.12], clamp(lt - 1.2), 0.06)); S.pills.push(pill('Pompa benam', [WX, SH[1] + 0.6, FZ], 170, 140, lt, 0.8), pill('Mendorong air ke atas', [WX + 0.35, -1.2, FZ], -180, -160, lt, 1.8)); },
  (S, lt) => { S.sky = '#ffe2a8'; S.owner.at = [2.2, 0, 3.4]; S.pills.push(shout('KERING!', [3.0, 1.3, 2.4], lt, 0.5, -8, 0, -220)); },
  (S, lt) => {
    S.sky = '#ffe2a8';
    S.arrows.push(arr(RED, [WX - 1.8, SH[0] - 0.05, FZ + 0.1], [WX - 1.8, SH[1] + 0.1, FZ + 0.1], clamp(lt - 0.4), 0.06));
    S.pills.push(pill('Muka air turun', [WX - 1.8, SH[1], FZ], -60, 200, lt, 0.6), pill('Pipa cuma sampai sini', [WX, SH[1] + 0.2, FZ], 170, -200, lt, 1.6));
  },
  (S, lt) => { S.pills.push(pill('Akuifer dalam — stabil', [WX - 2.2, (DP[0] + DP[1]) / 2, FZ], -20, 200, lt, 1.2)); },
  (S) => { tapFlow(S, 1); S.owner.at = [2.2, 0, 3.4]; },
  (S) => { tapFlow(S, 1); S.owner.at = [2.0, 0, 3.6]; S.neighbor.at = [6.3, 0.75, 3.2]; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
