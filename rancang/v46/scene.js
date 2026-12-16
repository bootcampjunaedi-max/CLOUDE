// No. 46 — Lapangan badminton halaman
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const CX0 = -3.0, CX1 = 3.0, CZ0 = -0.4, CZ1 = 4.2, CCX = 0, CCZ = (CZ0 + CZ1) / 2, CW = CX1 - CX0, CD = CZ1 - CZ0;
const spec = {
  ownerAt: [-1.8, 0.1, CCZ],
  fence: { x: 4.6, z0: -5, z1: 5, nz: 2.4 },
  build(ctx, O) {
    const { scene } = ctx;
    const house = C.room({ x: -0.6, z: -3.4, w: 8.0, d: 2.6, h: 3.0, front: true, tiles: false, wall: '#e6f0ff' }); scene.add(house);
    const hr = C.gableRoof(8.4, 3.0, 1.1, '#3f7fd6'); hr.position.set(-0.6, 3.0, -3.4); scene.add(hr);
    O.courtG = new THREE.Group(); scene.add(O.courtG);
    O.floor = box(CW, 0.08, CD, '#e8e8ec'); O.floor.position.set(CCX, 0.05, CCZ); O.courtG.add(O.floor);
    O.tiles = new THREE.Group(); O.courtG.add(O.tiles);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) { const t = box(0.48, 0.01, 0.48, '#f8f8ff'); t.position.set(CX0 + 0.25 + i * 0.5, 0.095, CZ0 + 0.25 + j * 0.5); O.tiles.add(t); }
    const ln = (w, d, x, z) => { const l = box(w, 0.012, d, '#ffffff'); l.position.set(x, 0.105, z); O.courtG.add(l); return l; };
    O.lines = [ln(CW - 0.3, 0.05, 0, CZ0 + 0.15), ln(CW - 0.3, 0.05, 0, CZ1 - 0.15), ln(0.05, CD - 0.3, CX0 + 0.15, CCZ), ln(0.05, CD - 0.3, CX1 - 0.15, CCZ), ln(CW - 0.3, 0.05, 0, CCZ)];
    O.lines.forEach(l => l.material.color.set('#d9534f'));
    // net
    O.net = new THREE.Group(); O.net.position.set(0, 0, CCZ); O.courtG.add(O.net);
    [CZ0 - 0.1 - CCZ, CZ1 + 0.1 - CCZ].forEach(z => { const p = cyl(0.04, 0.04, 1.55, '#555'); p.position.set(0, 0.78, z); O.net.add(p); });
    const nt = C.netWall(CD, 0.7, '#ffffff'); nt.rotation.y = Math.PI / 2; nt.position.set(0, 0.85, 0); O.net.add(nt);
    // sports floor overlay
    O.sport = box(CW, 0.02, CD, '#2f8f6a'); O.sport.position.set(CCX, 0.1, CCZ); O.courtG.add(O.sport);
    O.puddles = new THREE.Group(); O.courtG.add(O.puddles);
    const r = C.rng(46); for (let i = 0; i < 7; i++) { const p = cyl(0.35 + r() * 0.35, 0.35 + r() * 0.35, 0.02, '#9fd3ff', 12); p.position.set(CX0 + 0.6 + r() * (CW - 1.2), 0.12, CZ0 + 0.6 + r() * (CD - 1.2)); O.puddles.add(p); }
    O.drainCh = box(CW, 0.05, 0.25, '#3d4a52'); O.drainCh.position.set(CCX, 0.03, CZ1 + 0.25); scene.add(O.drainCh);
    // windbreak wall (left side)
    O.wall = new THREE.Group(); scene.add(O.wall);
    const wb = box(0.25, 2.8, CD + 1.2, '#cfc8bc'); wb.position.set(CX0 - 0.7, 1.4, CCZ); O.wall.add(wb);
    for (let i = 0; i < 4; i++) { const v = box(0.27, 0.12, CD + 1.2, '#bdb6aa'); v.position.set(CX0 - 0.7, 0.4 + i * 0.7, CCZ); O.wall.add(v); }
    // lights
    O.topLamp = new THREE.Group(); scene.add(O.topLamp);
    [CCZ - 1.6, CCZ + 1.6].forEach(z => { const p = box(0.08, 3.4, 0.08, '#555'); p.position.set(0, 1.7, z); O.topLamp.add(p); });
    const beam = box(0.08, 0.08, 3.4, '#555'); beam.position.set(0, 3.4, CCZ); O.topLamp.add(beam);
    O.topBulb = box(0.5, 0.08, 0.5, '#fff7c0', { emissive: '#fff2a0', emissiveIntensity: 0 }); O.topBulb.position.set(0, 3.3, CCZ); O.topLamp.add(O.topBulb);
    O.topSpot = new THREE.PointLight('#fff6d8', 0, 10, 1.2); O.topSpot.position.set(0, 3.1, CCZ); scene.add(O.topSpot);
    O.sideLamps = []; [[CX0 - 0.3, CZ0 - 0.4], [CX0 - 0.3, CZ1 + 0.4], [CX1 + 0.3, CZ0 - 0.4], [CX1 + 0.3, CZ1 + 0.4]].forEach(([x, z]) => { const l = C.lampPost(3.0, '#3d4450'); l.position.set(x, 0, z); l.rotation.y = z < CCZ ? 0 : Math.PI; scene.add(l); const pl = new THREE.PointLight('#fff6d8', 0, 12, 1.0); pl.position.set(x, 2.8, z); scene.add(pl); O.sideLamps.push([l, pl]); });
    // shuttle + friend
    O.shuttle = new THREE.Group(); const sb = ico(0.07, '#ffffff', 1); O.shuttle.add(sb); const sk = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 8, 1, true), mat('#f4f4f4', { side: THREE.DoubleSide })); sk.position.y = 0.12; O.shuttle.add(sk); scene.add(O.shuttle);
    O.friend = C.person({ shirt: '#ffd23f', pants: '#222', hair: '#3a2a1a' }); scene.add(O.friend.g);
    O.held = C.sign('BADMINTON', 1.2, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    // detail rumah: jendela, pintu, AC, lampu teras
    const FZ = -2.0;
    const win = (x) => { const g = new THREE.Group(); g.position.set(x, 1.65, FZ + 0.02);
      const fr = box(1.25, 1.0, 0.08, '#ffffff'); g.add(fr);
      const gl = box(1.05, 0.8, 0.1, '#9fd4ff', { emissive: '#cfeaff', emissiveIntensity: 0.15 }); g.add(gl);
      const mv = box(0.06, 0.8, 0.12, '#ffffff'); g.add(mv); const mh = box(1.05, 0.06, 0.12, '#ffffff'); g.add(mh);
      const sill = box(1.4, 0.08, 0.22, '#d8d2c6'); sill.position.set(0, -0.54, 0.08); g.add(sill);
      const sh = box(0.12, 1.0, 0.04, '#3f7fd6'); [-0.72, 0.72].forEach(sx => { const s2 = sh.clone(); s2.position.set(sx, 0, 0.04); g.add(s2); });
      scene.add(g); };
    [-3.6, -1.6, 2.4].forEach(win);
    const door = new THREE.Group(); door.position.set(0.45, 0, FZ + 0.02); scene.add(door);
    const df = box(1.1, 2.25, 0.08, '#ffffff'); df.position.y = 1.12; door.add(df);
    const dl = box(0.92, 2.1, 0.12, '#a0623a'); dl.position.y = 1.05; door.add(dl);
    [0.55, 1.45].forEach(y => { const p = box(0.7, 0.6, 0.14, '#b8744a'); p.position.y = y; door.add(p); });
    const knob = ico(0.05, '#ffd23f'); knob.position.set(0.32, 1.05, 0.1); door.add(knob);
    const step = box(1.4, 0.12, 0.5, '#cfc8bc'); step.position.set(0, 0.06, 0.25); door.add(step);
    const ac = box(0.9, 0.32, 0.25, '#f4f4f4'); ac.position.set(2.4, 2.6, FZ + 0.14); scene.add(ac);
    const acg = box(0.7, 0.05, 0.27, '#cfd6dc'); acg.position.set(2.4, 2.5, FZ + 0.14); scene.add(acg);
    const pl = box(0.25, 0.15, 0.25, '#ffd23f', { emissive: '#fff2a0', emissiveIntensity: 0.5 }); pl.position.set(0.45, 2.55, FZ + 0.14); scene.add(pl);
    // pot tanaman di depan rumah
    [-4.3, -2.6, 1.5, 3.4].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, FZ + 0.4);
      const pot = cyl(0.22, 0.16, 0.35, ['#d9653b', '#e8e2d4', '#d9653b', '#5b6cff'][i], 8); pot.position.y = 0.17; g.add(pot);
      const lf = ico(0.32, '#4fae4a', 1); lf.position.y = 0.55; lf.scale.y = 1.2; g.add(lf);
      if (i % 2) { const fl = ico(0.07, '#ff6fa3'); fl.position.set(0.15, 0.75, 0.12); g.add(fl); }
      scene.add(g); });
    // bangku + botol + tabung kok di pinggir lapangan
    const bench = new THREE.Group(); bench.position.set(3.75, 0, -1.25); bench.rotation.y = -Math.PI / 2; scene.add(bench);
    const seat = box(1.5, 0.08, 0.42, '#c98a4b'); seat.position.y = 0.45; bench.add(seat);
    const back = box(1.5, 0.35, 0.06, '#c98a4b'); back.position.set(0, 0.75, -0.2); bench.add(back);
    [[-0.65, 0.15], [0.65, 0.15], [-0.65, -0.15], [0.65, -0.15]].forEach(([x, z]) => { const l = box(0.06, 0.45, 0.06, '#555'); l.position.set(x, 0.22, z); bench.add(l); });
    const bottle = cyl(0.06, 0.06, 0.25, '#2d8cff', 8); bottle.position.set(-0.4, 0.62, 0); bench.add(bottle);
    const tube = cyl(0.07, 0.07, 0.55, '#18b36b', 8); tube.rotation.z = Math.PI / 2; tube.position.set(0.3, 0.56, 0.05); bench.add(tube);
    const towel = box(0.4, 0.03, 0.3, '#ff6fa3'); towel.position.set(-0.05, 0.5, 0); bench.add(towel);
    // raket di tangan kanan pemain
    const racket = (col) => { const g = new THREE.Group();
      const h = cyl(0.02, 0.02, 0.35, '#333', 6); h.position.y = -0.17; g.add(h);
      const head = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 6, 16), mat(col)); head.scale.y = 1.3; head.position.y = -0.52; g.add(head);
      const str = new THREE.Mesh(new THREE.CircleGeometry(0.14, 14), mat('#ffffff', { transparent: true, opacity: 0.45, side: THREE.DoubleSide })); str.scale.y = 1.3; str.position.y = -0.52; g.add(str);
      g.rotation.x = Math.PI; g.position.y = -0.62; return g; };
    O.rk1 = racket('#ff4b3a'); O.owner.armR.add(O.rk1);
    O.rk2 = racket('#2d8cff'); O.friend.armR.add(O.rk2);
  },
  shots: [
    { title: ['RANCANG', 'Lapangan *BADMINTON*?'], cam: [[5, 5, 13], [0, 0.8, 1.8], 46, 0.25] },
    { title: ['PERTAMA', 'Garis + *NET*'], cam: [[4.5, 6, 12], [0, 0.6, 1.8], 48, 0.12] },
    { title: ['MASALAH', 'Kok *MELENCENG*'], cam: [[1.5, 5.5, 10.5], [0, 1.2, 1.8], 48, 0.15] },
    { title: ['KENAPA?', 'Kok *SANGAT RINGAN*'], cam: [[1.5, 5.0, 10], [0, 1.6, 1.8], 48, 0.12] },
    { title: ['SOLUSI', 'Dinding *PENAHAN ANGIN*'], cam: [[4, 5, 11], [-1.4, 1.2, 1.8], 48, 0.12] },
    { title: ['MASALAH', 'Kamu *TERPELESET*'], cam: [[2.6, 3.6, 8.8], [-1.2, 0.8, 1.8], 48, 0.15] },
    { title: ['KENAPA?', 'Keramik *LICIN*'], cam: [[2.4, 3.8, 8.2], [-1.2, 0.4, 1.8], 48, 0.12] },
    { title: ['SOLUSI', 'Lantai *KHUSUS OLAHRAGA*'], cam: [[4, 5, 11], [0, 0.4, 1.8], 48, 0.12] },
    { title: ['MASALAH', 'Tergenang *BERHARI-HARI*'], cam: [[3.5, 5.5, 10], [0, 0.2, 1.8], 48, 0.15] },
    { title: ['KENAPA?', 'Lantai *RATA*'], cam: [[6, 1.8, 7], [0, 0.4, 2.6], 48, 0.12] },
    { title: ['SOLUSI', 'Miring ke *SALURAN*'], cam: [[6, 1.8, 7.5], [0, 0.4, 2.8], 48, 0.12] },
    { title: ['MASALAH', 'Kok *HILANG*'], cam: [[3, 3.5, 9], [-0.6, 1.4, 1.8], 48, 0.15] },
    { title: ['KENAPA?', 'Lampu di atas *SILAU*'], cam: [[-0.2, 0.9, 3.8], [0.0, 3.2, 1.8], 60, 0.1] },
    { title: ['SOLUSI', 'Lampu di *SAMPING*'], cam: [[5, 5, 12], [0, 1.2, 1.8], 48, 0.12] },
    { title: ['BERHASIL', 'Lapangan *PRIBADI*!'], cam: [[5, 5, 13], [0, 1.0, 1.8], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[2.5, 5, 13], [3.4, 1.4, 2.0], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.held.visible = n === 1; O.rk1.visible = n > 1 && n !== 6;
    const built = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0.2, 1.4)) : 1;
    O.courtG.visible = built > 0.01; O.net.scale.y = Math.max(0.001, built);
    O.wall.visible = f1 > 0.01; O.wall.scale.y = Math.max(0.001, f1);
    O.sport.visible = f2 > 0.01; O.sport.scale.x = Math.max(0.001, f2);
    O.tiles.visible = f2 < 0.99;
    O.courtG.rotation.x = 0.03 * f3; O.drainCh.visible = f3 > 0.01;
    O.puddles.visible = n >= 9 && n <= 10 || (n === 11 && lt < 1.4);
    const night = n >= 12 && n <= 14 || n >= 15 && false;
    if (night) S.night = 1;
    O.topLamp.visible = n >= 12 && n <= 13 || (n === 14 && lt < 1.0);
    O.topBulb.material.emissiveIntensity = O.topLamp.visible ? 1 : 0; O.topSpot.intensity = O.topLamp.visible && night ? 8 : 0;
    O.sideLamps.forEach(([l, pl]) => { l.visible = f4 > 0.01; l.scale.y = Math.max(0.001, f4); l.userData.bulb.material.emissiveIntensity = f4 > 0.5 ? 1 : 0; pl.intensity = night && f4 > 0.5 ? 5 : 0; });
    // friend
    O.friend.g.visible = built >= 1; O.friend.g.position.set(1.8, 0.1, CCZ); O.friend.g.rotation.y = -Math.PI / 2;
    C.pose(O.friend, n >= 15 ? 'cheer' : 'point', t + 1);
    // shuttle path between players (owner at -1.8, friend at 1.8)
    let k = (t * 0.42) % 1, dir = Math.floor(t * 0.42) % 2 ? -1 : 1;
    let sx = dir * (-1.6 + 3.2 * k), sy = 1.9 + Math.sin(k * Math.PI) * 1.6, sz = CCZ;
    const windy = n === 3 || n === 4;
    if (windy) { sz = CCZ + k * k * 3.4; }
    O.shuttle.visible = built >= 1 && !(n === 12);
    O.shuttle.position.set(sx, sy, sz); O.shuttle.rotation.z = dir * (-Math.PI / 2 + 0.4);
    if (n === 9 || n === 10 || n === 11 && lt < 1.4) O.shuttle.visible = false;
  },
};
const SETS = [
  (S) => { S.owner.at = [0, 0.1, 2.6]; },
  (S, lt) => { S.owner.rot = Math.PI / 2; S.owner.pose = 'point'; S.pills.push(pill('Garis lapangan', [CX0 + 0.15, 0.1, CZ1 - 0.5], -60, 220, lt, 0.9), pill('Net', [0, 1.5, CZ0], 80, -240, lt, 1.5)); },
  (S, lt) => { S.owner.rot = Math.PI / 2; S.owner.pose = 'shocked'; for (let i = 0; i < 3; i++) S.arrows.push(arr('#cfe8ff', [-2.5 + i * 2, 2.4 + i * 0.3, CZ0 - 1.4], [-2.5 + i * 2, 2.4 + i * 0.3, CZ0 + 1.4], 1, 0.06)); S.pills.push(shout('KE MANA TUH?!', [0, 3.4, CCZ], lt, 0.6, -6, 0, -60)); },
  (S, lt) => { S.owner.rot = Math.PI / 2; for (let i = 0; i < 3; i++) S.arrows.push(arr('#cfe8ff', [-2.5 + i * 2, 2.4 + i * 0.3, CZ0 - 1.4], [-2.5 + i * 2, 2.4 + i * 0.3, CZ0 + 1.4], 1, 0.06)); S.pills.push(pill('Kok sangat ringan', [0, 3.2, CCZ + 1], 80, -240, lt, 0.4), pill('Angin sedikit = belok', [-2.5, 2.4, CZ0 - 0.6], -40, 260, lt, 1.4)); },
  (S, lt) => { S.owner.rot = Math.PI / 2; S.pills.push(pill('Dinding penahan angin', [CX0 - 0.7, 2.6, CCZ], -40, -240, lt, 0.9)); },
  (S, lt, d, t) => { S.owner.pose = 'panic'; S.owner.rot = Math.PI / 2; S.owner.at = [-1.8 + Math.min(1, lt) * 0.6, 0.1, CCZ]; S.pills.push(shout('SYUUUT!', [-1.4, 2.4, CCZ], lt, 0.4, -10, 0, -100)); },
  (S, lt) => { S.puffs.push({ at: [-1.4, 0.15, CCZ + 0.6], color: '#d9cfb8', n: 8, spread: 1.6, rise: 0.3, size: 0.1, op: 0.6 }); S.pills.push(pill('Keramik licin', [-1.0, 0.1, CCZ + 1.2], 80, 220, lt, 0.4), pill('Debu & keringat', [-1.6, 0.2, CCZ + 0.6], -80, -220, lt, 1.4)); },
  (S, lt) => { S.owner.rot = Math.PI / 2; S.pills.push(pill('Lantai khusus olahraga', [-1.0, 0.1, CZ1 - 0.6], -40, 220, lt, 0.8)); },
  (S, lt) => { S.owner.at = [-3.6, 0, 4.6]; S.owner.pose = 'scratch'; S.pills.push(shout('KOLAM BARU?', [0, 1.6, CCZ], lt, 0.5, -6, 0, -120)); },
  (S, lt) => { S.arrows.push(arr(BLUE, [2.0, 0.2, CZ0 + 0.6], [2.0, 0.2, CZ1 - 0.4], clamp(lt - 0.6) * 0.2, 0.05)); S.pills.push(pill('Lantai rata', [1.0, 0.12, CCZ + 1.2], 60, 220, lt, 0.4), pill('Air nggak punya jalan', [2.0, 0.2, CCZ], 100, -230, lt, 1.4)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1; S.arrows.push(arr(BLUE, [-1.5 + i * 1.5, 0.2, CZ0 + 0.4 + ph * 2], [-1.5 + i * 1.5, 0.15, CZ0 + 1.6 + ph * 2.2], clamp(lt - 1.0), 0.05)); } S.pills.push(pill('Sedikit miring', [-0.6, 0.15, CCZ], -80, -240, lt, 0.6), pill('Saluran di pinggir', [0, 0.05, CZ1 + 0.25], 80, 220, lt, 1.4)); },
  (S, lt) => { S.owner.rot = Math.PI / 2; S.owner.pose = 'scratch'; S.pills.push(shout('KOKNYA MANA?', [-0.6, 3.0, CCZ], lt, 0.5, -6, 0, -60)); },
  (S, lt) => { S.puffs.push({ at: [0, 3.2, CCZ], color: '#fff6c0', n: 8, spread: 0.5, rise: 0.3, size: 0.14, speed: 0.6, op: 0.9 }); S.pills.push(pill('Lampu tepat di atas', [0, 3.3, CCZ], 140, -200, lt, 0.4), pill('Silau saat mendongak', [0, 2.2, CCZ], -60, 260, lt, 1.4)); },
  (S, lt) => { S.owner.rot = Math.PI / 2; S.pills.push(pill('Lampu di samping', [CX0 - 0.3, 3.0, CZ0 - 0.4], -40, -200, lt, 0.9)); },
  (S) => { S.owner.rot = Math.PI / 2; },
  (S) => { S.owner.at = [0.6, 0.1, 4.6]; S.neighbor = { pose: 'envy', rot: -1.6, at: [5.4, 0.75, 2.4] }; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
