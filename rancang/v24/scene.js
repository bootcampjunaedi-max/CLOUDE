// No. 24 — Hidroponik atap
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const RY = 3.2, RL = 5.0, RX0 = -2.6; // roof top y, rack length, rack start x
const ZS = [-1.6, -0.8, 0.0, 0.8];
const spec = {
  ownerAt: [3.0, RY, 1.8],
  fence: { x: 5.6, z0: -5, z1: 5, nz: 2.6 },
  build(ctx, O) {
    const { scene } = ctx;
    const house = C.room({ x: 0, z: -0.6, w: 8.4, d: 6.0, h: RY, wall: '#ffe2b8', tiles: true }); scene.add(house);
    const dak = box(8.6, 0.25, 6.2, '#cfc8bc'); dak.position.set(0, RY - 0.12, -0.6); scene.add(dak);
    const dc = box(8.6, 0.26, 0.04, '#ff9fb8'); dc.position.set(0, RY - 0.12, 2.52); scene.add(dc);
    const par = box(8.6, 0.5, 0.15, '#cfc8bc'); par.position.set(0, RY + 0.25, -3.62); scene.add(par);
    const sofa = box(2, 0.5, 0.8, '#5b6cff'); sofa.position.set(-2, 0.4, -3); scene.add(sofa);
    const tv = box(1.6, 0.9, 0.1, '#222'); tv.position.set(2, 1.4, -3.5); scene.add(tv);
    // rack (pivot at low end, x = RX0 + RL)
    O.rack = new THREE.Group(); O.rack.position.set(RX0 + RL, RY + 0.7, 0); scene.add(O.rack);
    O.pipes = []; O.plants = []; O.roots = [];
    ZS.forEach((z, j) => {
      const p = cyl(0.13, 0.13, RL, '#3b3f45', 10); p.rotation.z = Math.PI / 2; p.position.set(-RL / 2, 0, z); O.rack.add(p); O.pipes.push(p);
      for (let i = 0; i < 6; i++) { const pl = new THREE.Group(); pl.position.set(-RL + 0.45 + i * 0.8, 0.12, z); const l1 = ico(0.2, '#58c24a'); l1.scale.y = 0.7; l1.position.y = 0.12; pl.add(l1); const l2 = ico(0.14, '#7ad86a'); l2.position.set(0.08, 0.24, 0.05); pl.add(l2); const rt = cyl(0.05, 0.01, 0.3, '#f3efe0', 5); rt.position.y = -0.2; pl.add(rt); O.roots.push(rt); pl.userData = { i }; O.rack.add(pl); O.plants.push(pl); }
    });
    // legs (fixed to roof, follow slope via update)
    O.legs = []; [0, 0.5, 1].forEach(f => [-2.0, 1.2].forEach(z => { const l = box(0.08, 1, 0.08, '#888'); scene.add(l); O.legs.push([l, f, z]); }));
    // tank, pump, return pipe
    O.tank = new THREE.Group(); O.tank.position.set(RX0 + RL + 0.9, RY, -0.4); scene.add(O.tank);
    const tb = box(1.0, 0.7, 1.6, '#2d6cdf', { transparent: true, opacity: 0.75 }); tb.position.y = 0.35; O.tank.add(tb);
    const tw = box(0.9, 0.5, 1.5, '#5fb2ff'); tw.position.y = 0.28; O.tank.add(tw);
    O.aerator = new THREE.Group(); O.tank.add(O.aerator); const ae = box(0.3, 0.2, 0.2, '#18b36b'); ae.position.set(0.3, 0.85, 0.9); O.aerator.add(ae); O.aerator.add(C.pipePath([[0.3, 0.8, 0.9], [0.2, 0.8, 0.6], [0.2, 0.08, 0.6]], 0.02, '#18b36b'));
    O.ret = C.pipePath([[RX0 + RL + 0.9, RY + 0.4, -0.4], [RX0 + RL + 0.9, RY + 1.8, -2.4], [RX0 - 0.1, RY + 1.8, -2.4], [RX0 - 0.1, RY + 0.9, -1.6]], 0.05, '#e9eef2'); scene.add(O.ret);
    // paranet
    O.net = new THREE.Group(); scene.add(O.net);
    const nm = box(RL + 1, 0.03, 3.6, '#222', { transparent: true, opacity: 0.55 }); nm.position.set(RX0 + RL / 2, RY + 2.5, -0.4); O.net.add(nm);
    [[RX0 - 0.4, -2.1], [RX0 + RL + 0.4, -2.1], [RX0 - 0.4, 1.3], [RX0 + RL + 0.4, 1.3]].forEach(([x, z]) => { const p = box(0.08, 2.5, 0.08, '#555'); p.position.set(x, RY + 1.25, z); O.net.add(p); });
    O.ladder = new THREE.Group(); scene.add(O.ladder);
    O.held = C.sign('HIDROPONIK', 1.3, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    // micro: pipe cross-section with root
    O.m7 = new THREE.Group(); O.micro.add(O.m7);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.35, 8, 24), mat('#3b3f45')); O.m7.add(ring);
    const wat = new THREE.Mesh(new THREE.CircleGeometry(2.7, 24, Math.PI * 1.05, Math.PI * 0.9), mat('#5fb2ff')); wat.position.z = -0.1; O.m7.add(wat);
    O.m7water = wat;
    O.m7root = new THREE.Group(); O.m7.add(O.m7root);
    for (let i = 0; i < 7; i++) { const r = cyl(0.12, 0.03, 3.2, '#8a5a2a', 5); r.position.set(-0.9 + i * 0.3, -0.4, 0.3); r.rotation.z = (i - 3) * 0.12; O.m7root.add(r); }
    O.m7bub = [];
  },
  shots: [
    { title: ['RANCANG', 'Hidroponik *ATAP*?'], cam: [[6, 6.5, 14], [0.8, 3.6, 0.5], 46, 0.25] },
    { title: ['PERTAMA', 'Pipa + *POMPA*'], cam: [[5, 8, 11], [0, RY + 0.6, -0.4], 48, 0.12] },
    { title: ['MASALAH', 'Sayur *KURUS*'], cam: [[1, 5.8, 6], [-1.4, RY + 0.8, -0.2], 50, 0.15] },
    { title: ['KENAPA?', 'Terlalu *MIRING*'], cam: [[0.2, RY + 1.6, 9.5], [0.2, RY + 0.9, -0.4], 50, 0.12] },
    { title: ['SOLUSI', 'Pipa lebih *LANDAI*'], cam: [[0.2, RY + 1.6, 9.5], [0.2, RY + 0.9, -0.4], 50, 0.12] },
    { title: ['MASALAH', 'Akar *BUSUK*'], cam: [[1.2, RY + 2.2, 4.2], [-0.4, RY + 0.6, 0.4], 50, 0.15] },
    { title: ['KENAPA?', 'Kurang *OKSIGEN*'], cam: [[100, 0, 13], [100, 0, 0], 50, 0.1] },
    { title: ['SOLUSI', 'Pasang *AERATOR*'], cam: [[4.6, RY + 2.4, 5.2], [3.2, RY + 0.4, -0.2], 50, 0.15] },
    { title: ['MASALAH', 'Daun *GOSONG*'], cam: [[1.4, RY + 2.6, 5.0], [-0.6, RY + 0.8, 0], 50, 0.15] },
    { title: ['KENAPA?', 'Matahari *TERIK*'], cam: [[4, RY + 4, 11], [-0.6, RY + 2.4, -0.6], 50, 0.12] },
    { title: ['SOLUSI', 'Pasang *PARANET*'], cam: [[4.5, RY + 4, 11], [0, RY + 1.6, -0.4], 48, 0.12] },
    { title: ['MASALAH', 'Air *PANAS*'], cam: [[1.4, RY + 2.0, 4.4], [-0.4, RY + 0.7, 0.4], 50, 0.15] },
    { title: ['KENAPA?', 'Pipa *GELAP*'], cam: [[1.4, RY + 2.0, 4.4], [-0.4, RY + 0.7, 0.4], 50, 0.12] },
    { title: ['SOLUSI', 'Pipa *WARNA TERANG*'], cam: [[2.4, RY + 2.8, 6.5], [-0.2, RY + 0.7, 0], 50, 0.12] },
    { title: ['BERHASIL', 'Hijau *SEGAR*'], cam: [[6, 7.5, 14], [0.4, RY + 1.2, -0.4], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[5, 6, 14], [4.2, 2.6, 2.0], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    const built = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0.2, 1.6)) : 1;
    const vis = built > 0.01;
    O.held.visible = n === 1;
    const slope = 0.16 - 0.13 * f1;
    O.rack.visible = vis; O.rack.rotation.z = -slope; O.rack.scale.setScalar(Math.max(0.001, built));
    O.legs.forEach(([l, f, z]) => { const x = RX0 + RL - f * RL; const top = RY + 0.7 + Math.sin(slope) * f * RL - 0.12; l.visible = vis; l.scale.y = Math.max(0.01, top - RY); l.position.set(x, (top + RY) / 2, z); });
    O.tank.visible = O.ret.visible = vis;
    O.aerator.visible = f2 > 0.01; O.aerator.scale.setScalar(Math.max(0.001, f2));
    O.net.visible = f3 > 0.01; O.net.scale.set(1, Math.max(0.001, f3), 1);
    O.pipes.forEach(p => p.material.color.set(f4 > 0.5 ? '#f4f4f4' : '#3b3f45'));
    const skinny = n >= 3 && n <= 4 || (n === 5 && lt < 1.4);
    const rot = n >= 6 && n <= 7 || (n === 8 && lt < 1.4);
    const burn = n >= 9 && n <= 10 || (n === 11 && lt < 1.4);
    O.plants.forEach((pl, k) => {
      const i = pl.userData.i; const s = skinny ? (i < 3 ? 0.9 : 0.45) : n >= 15 ? 1.35 : 1;
      pl.scale.setScalar(s * Math.max(0.001, built) * (n === 2 ? 0.6 : 1));
      pl.children[0].material.color.set(burn ? (k % 2 ? '#c9a23a' : '#8a6a2a') : '#58c24a');
      pl.children[1].material.color.set(burn ? '#b08a2a' : '#7ad86a');
    });
    O.roots.forEach((r, k) => { r.material.color.set(rot ? '#6b4a2a' : '#f3efe0'); r.scale.y = rot ? 0.8 : 1; });
    O.m7.visible = n === 7;
  },
};
const lowEnd = () => [RX0 + RL, RY + 0.85, 0];
const SETS = [
  (S) => { S.owner.at = [3.0, RY, 1.6]; },
  (S, lt) => { S.owner.at = [3.0, RY, 1.6]; S.owner.pose = 'point'; S.owner.rot = -0.5; S.pills.push(pill('Pipa berlubang', [-0.4, RY + 1.0, 0.8], -100, 220, lt, 1.0), pill('Pompa nutrisi', [RX0 + RL + 0.9, RY + 0.6, -0.4], 100, -240, lt, 1.6)); },
  (S, lt) => { S.owner.at = [2.8, RY, 1.6]; S.owner.pose = 'scratch'; S.pills.push(shout('KOK KURUS?', [0.6, RY + 2.0, 0], lt, 0.5, -6, 0, -60), pill('Akar kering', [RX0 + RL - 0.8, RY + 0.4, 0.8], 120, 200, lt, 1.4)); },
  (S, lt, d, t) => {
    for (let j = 0; j < 3; j++) { const ph = (t * 1.6 + j / 3) % 1; const x0 = RX0 + 0.2 + ph * (RL - 1.2); S.arrows.push(arr(BLUE, [x0, RY + 1.5 - ph * 0.75 + 0.15, 0.95], [x0 + 1.1, RY + 1.5 - (ph * 0.75 + 0.17) + 0.15, 0.95], 1, 0.06)); }
    S.pills.push(pill('Pipa terlalu miring', [RX0 + 0.6, RY + 1.5, 0.8], 40, -260, lt, 0.4), pill('Air lewat kecepatan tinggi', [RX0 + RL / 2, RY + 1.2, 0.9], 60, 240, lt, 1.5));
  },
  (S, lt, d, t) => {
    for (let j = 0; j < 3; j++) { const ph = (t * 0.4 + j / 3) % 1; const x0 = RX0 + 0.2 + ph * (RL - 1.2); S.arrows.push(arr(BLUE, [x0, RY + 0.9, 0.95], [x0 + 0.6, RY + 0.88, 0.95], clamp(lt - 1.2), 0.06)); }
    S.pills.push(pill('Lebih landai', [RX0 + 1.0, RY + 0.9, 0.8], 40, -240, lt, 0.8), pill('Air mengalir pelan', [RX0 + RL / 2, RY + 0.9, 0.9], 60, 220, lt, 1.6));
  },
  (S, lt) => { S.owner.at = [2.6, RY, 1.6]; S.owner.pose = 'shocked'; S.owner.rot = -0.7; S.pills.push(shout('BAU!', [-0.4, RY + 1.8, 0.4], lt, 0.5, -8, 0, -80), pill('Akar cokelat lembek', [-0.4, RY + 0.55, 0.8], -60, 240, lt, 1.3)); },
  (S, lt) => { S.micro = true; S.badge = '×50'; S.pills.push(pill('Akar butuh oksigen', [100, 0.6, 0.4], 0, -380, lt, 0.4), pill('Oksigen kurang', [100, -1.6, 0.4], 0, 300, lt, 1.4)); },
  (S, lt, d, t) => { S.owner.at = [-1.0, RY, 1.8]; S.puffs.push({ at: [RX0 + RL + 1.1, RY + 0.1, 0.2], color: '#ffffff', n: 10, spread: 0.3, rise: 0.5, size: 0.06, speed: 1.2, k: clamp(lt - 1.0) }); S.pills.push(pill('Aerator', [RX0 + RL + 1.2, RY + 0.85, 0.5], 120, -220, lt, 0.7), pill('Gelembung oksigen', [RX0 + RL + 1.1, RY + 0.3, 0.2], -80, 220, lt, 1.6)); },
  (S, lt) => { S.sky = '#fff0b8'; S.owner.at = [2.6, RY, 1.6]; S.owner.pose = 'shocked'; S.owner.rot = -0.6; S.pills.push(shout('GOSONG!', [-0.6, RY + 1.9, 0], lt, 0.5, -8, 0, -60)); },
  (S, lt) => { S.sky = '#fff0b8'; for (let i = 0; i < 5; i++) S.arrows.push(arr(YELLOW, [-5 + i * 0.4, 12, -4.5], [-1.8 + i * 0.8, RY + 1.0, 0], clamp((lt - 0.3 - i * 0.1) * 2), 0.07)); S.pills.push(pill('Tanpa naungan', [-0.6, RY + 1.0, 0.4], 100, 260, lt, 0.4), pill('Matahari siang terik', [-3.2, 8, -3.2], 100, -40, lt, 1.4)); },
  (S, lt) => { for (let i = 0; i < 5; i++) S.arrows.push(arr(YELLOW, [-5 + i * 0.4, 12, -4.5], [-1.8 + i * 0.8, RY + 2.6, -0.4], 1, 0.07)); S.pills.push(pill('Paranet menyaring sinar', [0, RY + 2.55, 1.0], 60, -240, lt, 0.9)); },
  (S, lt, d, t) => { S.owner.at = [2.4, RY, 1.6]; S.owner.pose = 'shocked'; S.owner.rot = -0.6; S.puffs.push({ at: [-0.6, RY + 0.75, 0.4], color: '#ff9a7a', n: 10, spread: 2.5, rise: 0.8, size: 0.14, op: 0.6 }); S.pills.push(shout('KAYAK AIR TEH!', [-0.4, RY + 1.9, 0.4], lt, 0.5, -6, 0, -80)); },
  (S, lt, d, t) => { for (let i = 0; i < 4; i++) S.arrows.push(arr(YELLOW, [-1.6 + i * 0.6, RY + 3.0, 0.8], [-1.6 + i * 0.6, RY + 1.0, 0.8], 1, 0.06)); S.puffs.push({ at: [-0.6, RY + 0.85, 0.8], color: '#ff5a3a', n: 10, spread: 2.5, rise: 0.6, size: 0.1, op: 0.7 }); S.pills.push(pill('Pipa gelap menyerap panas', [-0.4, RY + 0.85, 0.8], -60, 240, lt, 0.6)); },
  (S, lt) => { for (let i = 0; i < 3; i++) S.arrows.push(arr(YELLOW, [-1.2 + i * 0.6, RY + 1.0, 0.8], [-1.6 + i * 0.6, RY + 2.4, 1.6], clamp(lt - 1.3), 0.06)); S.pills.push(pill('Pipa warna terang', [-0.4, RY + 0.85, 0.8], -60, 240, lt, 0.9), pill('Memantulkan panas', [-1.0, RY + 2.0, 1.4], 80, -220, lt, 1.7)); },
  (S) => { S.owner.at = [3.0, RY, 1.6]; },
  (S) => { S.owner.at = [3.0, RY, 1.6]; S.neighbor.at = [6.3, 0.75, 2.8]; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
