// No. 26 — Cuci motor depan rumah
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const GZ = 4.5, FZ = 5.27; // got (drain channel) z, ground front face z
const spec = {
  ownerAt: [-2.8, 0, 2.6],
  fence: { x: 4.6, z0: -5, z1: 4.0, nz: 1.4 },
  build(ctx, O) {
    const { scene } = ctx;
    const house = C.room({ x: -2.4, z: -3.4, w: 7.0, d: 2.8, h: 3.0, front: true, tiles: false, wall: '#d9f0ff' }); scene.add(house);
    const hr = C.gableRoof(7.4, 3.2, 1.1, '#3f7fd6'); hr.position.set(-2.4, 3.0, -3.4); scene.add(hr);
    O.signb = C.sign('CUCI MOTOR', 2.2, 0.55, '#ffd23f'); O.signb.position.set(-3.6, 2.2, -1.9); scene.add(O.signb);
    // road + got
    const road = box(13, 0.06, 0.9, '#5a5f66'); road.position.set(0, 0.03, 4.75); scene.add(road);
    O.got = box(13, 0.4, 0.5, '#3d4a52'); O.got.position.set(0, -0.18, 4.05); scene.add(O.got);
    O.gotW = box(13, 0.05, 0.42, '#6d8a7a'); O.gotW.position.set(0, -0.12, 4.05); scene.add(O.gotW);
    O.foam = new THREE.Group(); scene.add(O.foam);
    const fr = C.rng(6); for (let i = 0; i < 26; i++) { const f = ico(0.16 + fr() * 0.14, '#ffffff'); f.position.set(-1 + fr() * 7, 0.0, 4.05 + (fr() - 0.5) * 0.3); f.scale.y = 0.6; O.foam.add(f); }
    // wash slab (tilt group)
    O.slabG = new THREE.Group(); O.slabG.position.set(0, 0, 1.0); scene.add(O.slabG);
    O.slab = box(4.4, 0.16, 4.0, '#bfc3c7'); O.slab.position.y = 0.08; O.slabG.add(O.slab);
    O.rough = new THREE.Group(); O.slabG.add(O.rough);
    for (let i = 0; i < 11; i++) for (let j = 0; j < 10; j++) { const b = box(0.14, 0.03, 0.14, '#9ea3a8'); b.position.set(-2 + i * 0.4, 0.17, -1.8 + j * 0.4); O.rough.add(b); }
    O.puddle = C.waterBox(3.0, 0.03, 2.4, '#9fd3ff', 0.7); O.puddle.position.set(0, 0.18, 0.2); O.slabG.add(O.puddle);
    O.drainCh = box(4.4, 0.05, 0.25, '#3d4a52'); O.drainCh.position.set(0, 0.17, 1.9); O.slabG.add(O.drainCh);
    // settling tank in soil, visible on front face
    O.tankG = new THREE.Group(); O.tankG.position.set(2.2, -1.2, FZ); scene.add(O.tankG);
    const tb = box(2.6, 1.3, 0.08, '#9aa3ad'); O.tankG.add(tb);
    [-0.45, 0.45].forEach(x => { const w = box(0.08, 1.0, 0.1, '#6b737c'); w.position.set(x, x < 0 ? 0.1 : -0.1, 0.04); O.tankG.add(w); });
    const tw = box(2.4, 0.9, 0.06, '#8fb4c9'); tw.position.set(0, -0.1, 0.03); O.tankG.add(tw);
    const mud = box(2.4, 0.22, 0.07, '#6b5a3a'); mud.position.set(0, -0.48, 0.05); O.tankG.add(mud);
    const oil = box(0.8, 0.07, 0.07, '#2b2622'); oil.position.set(-0.85, 0.33, 0.06); O.tankG.add(oil);
    const fm = box(0.8, 0.12, 0.07, '#ffffff'); fm.position.set(-0.85, 0.42, 0.06); O.tankG.add(fm);
    O.tPipe = C.pipePath([[1.0, -0.2, 3.0], [1.0, -0.6, FZ], [0.95, -0.6, FZ]], 0.07, '#e9eef2'); scene.add(O.tPipe);
    // motor + mud
    O.motor = C.motor('#2d6cdf'); O.motor.position.set(0.2, 0.16, 1.0); O.motor.rotation.y = Math.PI / 2; O.slabG.add(O.motor);
    O.motor.position.set(0.2, 0.16, 0);
    O.mud = new THREE.Group(); O.slabG.add(O.mud);
    for (let i = 0; i < 8; i++) { const m = ico(0.1 + fr() * 0.06, '#7a5230'); m.position.set(-0.4 + fr() * 1.2, 0.3 + fr() * 0.2, (fr() - 0.5) * 0.3); O.mud.add(m); }
    // worker
    O.worker = C.person({ shirt: '#18b36b', pants: '#333', hair: '#111' }); scene.add(O.worker.g);
    O.hose = new THREE.Group(); scene.add(O.hose);
    O.pumpHP = new THREE.Group(); O.pumpHP.position.set(-1.9, 0.16, 2.6); scene.add(O.pumpHP);
    const ph = box(0.7, 0.55, 0.5, '#ff4b3a'); ph.position.y = 0.3; O.pumpHP.add(ph); const wh = cyl(0.18, 0.18, 0.1, '#222', 10); wh.rotation.x = Math.PI / 2; wh.position.set(-0.25, 0.12, 0.28); O.pumpHP.add(wh);
    // partitions
    O.sekat = new THREE.Group(); scene.add(O.sekat);
    [[2.5, 1.0, 0.1, 4.0], [-2.5, 1.0, 0.1, 4.0], [0, -1.0, 5.0, 0.1]].forEach(([x, z, w, d]) => { const p = box(w, 2.0, d, '#7fd1e8', { transparent: true, opacity: 0.55 }); p.position.set(x, 1.0, z); O.sekat.add(p); });
    // neighbor laundry line beyond fence
    O.line = new THREE.Group(); scene.add(O.line);
    [[5.4, -1.0], [5.4, 3.0]].forEach(([x, z]) => { const p = box(0.08, 3.1, 0.08, '#777'); p.position.set(x, 1.55, z); O.line.add(p); });
    const rope = box(0.02, 0.02, 4.0, '#333'); rope.position.set(5.4, 3.05, 1.0); O.line.add(rope);
    O.clothes = [];
    ['#ffffff', '#ff8fa3', '#ffd23f', '#9ad8ff'].forEach((c, i) => { const cl = box(0.05, 0.8, 0.7, c); cl.position.set(5.4, 2.6, -0.3 + i * 0.9); O.line.add(cl); O.clothes.push(cl); });
    O.held = C.sign('CUCI MOTOR', 1.3, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    // micro: water jet pressure
  },
  shots: [
    { title: ['RANCANG', 'Usaha *CUCI MOTOR*?'], cam: [[4, 4.5, 13], [-1.0, 1.0, 1.6], 46, 0.25] },
    { title: ['PERTAMA', 'Selang + *SABUN*'], cam: [[5, 6, 13], [0, 0.8, 1.0], 48, 0.12] },
    { title: ['MASALAH', 'Got *PENUH BUSA*'], cam: [[4, 3.4, 9.5], [1.6, 0, 3.6], 46, 0.15] },
    { title: ['KENAPA?', 'Langsung *KE GOT*'], cam: [[3, 3.4, 9.5], [0.6, 0.2, 2.6], 46, 0.12] },
    { title: ['SOLUSI', '*BAK PENGENDAP*'], cam: [[3.5, 0.6, 10.5], [1.8, -0.8, 4.4], 46, 0.12] },
    { title: ['MASALAH', 'Lantai *LICIN*'], cam: [[3, 3.2, 7.5], [0.4, 0.6, 1.2], 48, 0.15] },
    { title: ['KENAPA?', 'Air sabun *MENGGENANG*'], cam: [[2.6, 4.2, 6.5], [0.2, 0.2, 1.2], 48, 0.12] },
    { title: ['SOLUSI', 'Miring + *KASAR*'], cam: [[3.2, 3.6, 7.2], [0.2, 0.3, 1.4], 48, 0.12] },
    { title: ['MASALAH', 'Cipratan ke *TETANGGA*'], cam: [[1.5, 4.5, 10], [3.6, 1.8, 1.0], 48, 0.15] },
    { title: ['KENAPA?', 'Semprotan *MEMANTUL*'], cam: [[1.4, 3.4, 7.0], [1.0, 0.9, 1.0], 48, 0.12] },
    { title: ['SOLUSI', 'Pasang *SEKAT*'], cam: [[4, 6, 11], [0.6, 0.9, 1.0], 48, 0.12] },
    { title: ['MASALAH', 'Lumpur *BANDEL*'], cam: [[1.8, 1.6, 4.4], [0.3, 0.5, 1.0], 50, 0.15] },
    { title: ['KENAPA?', 'Tekanan *LEMAH*'], cam: [[1.8, 1.6, 4.6], [0.0, 0.6, 1.4], 50, 0.12] },
    { title: ['SOLUSI', 'Pompa *TEKANAN TINGGI*'], cam: [[1.6, 2.2, 5.6], [-0.6, 0.6, 1.6], 50, 0.12] },
    { title: ['BERHASIL', 'Bersih & *RAMAI*'], cam: [[5, 6, 13], [0, 0.9, 1.4], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[5, 4.5, 13], [3.6, 1.2, 1.8], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.held.visible = n === 1;
    const on = n >= 2;
    O.motor.visible = on; O.worker.g.visible = on; O.signb.visible = n >= 2;
    O.foam.visible = n >= 3 && n <= 4 || (n === 5 && lt < 1.4);
    O.foam.children.forEach((f, i) => f.position.x = ((-1 + i * 0.27 + t * 0.4) % 7) - 1);
    O.tankG.visible = O.tPipe.visible = f1 > 0.01; O.tankG.scale.setScalar(Math.max(0.001, f1));
    O.gotW.material.color.set(f1 > 0.5 || n < 3 ? '#6d8a7a' : '#dfe8e6');
    O.slabG.rotation.x = 0.035 * f2;
    O.rough.visible = f2 > 0.01; O.rough.scale.y = Math.max(0.001, f2);
    O.puddle.visible = n >= 6 && n <= 7 || (n === 8 && lt < 1.4);
    O.drainCh.visible = f2 > 0.01;
    O.sekat.visible = f3 > 0.01; O.sekat.scale.y = Math.max(0.001, f3);
    O.mud.visible = on && (n <= 13 || (n === 14 && lt < 1.6));
    O.pumpHP.visible = f4 > 0.01; O.pumpHP.scale.setScalar(Math.max(0.001, f4));
    const wet = n === 9 || n === 10;
    O.clothes.forEach((c, i) => c.material.color.set(wet && lt > 0.8 ? ['#c9c3b8', '#c77a87', '#c9a83a', '#7aa8c8'][i] : ['#ffffff', '#ff8fa3', '#ffd23f', '#9ad8ff'][i]));
    // worker pose
    const wk = O.worker; wk.g.position.set(-1.2, 0.16, 1.2); wk.g.rotation.set(0, Math.PI / 2, 0);
    let wp = 'hold';
    if (n === 6) { wp = 'panic'; wk.g.rotation.z = -Math.min(1.3, lt * 1.2); wk.g.position.y = 0.16 + 0.1; }
    if (n === 7) { wp = 'panic'; wk.g.rotation.z = -1.3; wk.g.position.y = 0.3; }
    if (n === 15 || n === 16) wp = 'cheer';
    C.pose(wk, wp, t + 1);
    // spray
    const spray = on && ![6, 7].includes(n);
    if (spray) {
      const strong = f4 > 0.5;
      const from = [-0.75, 1.1, 1.2], to = [0.0, 0.45, 1.0];
      S.arrows.push(arr(strong ? '#5fd0ff' : '#bfe3ff', from, to, 1, strong ? 0.07 : 0.035));
      const out = n === 9 || n === 10 ? [1, 0.25, 0.1] : [0.4, 0.3, 0.3];
      if (!(f3 > 0.5)) S.puffs.push({ at: [0.1, 0.6, 1.0], color: '#cfeaff', n: 14, spread: 0.5, rise: n === 9 || n === 10 ? 5.4 : 1.4, dir: n === 9 || n === 10 ? [1, 0.42, 0.05] : out, size: 0.09, speed: 0.9 });
      else S.puffs.push({ at: [0.1, 0.6, 1.0], color: '#cfeaff', n: 10, spread: 0.5, rise: 1.6, dir: [0.4, 0.3, 0.3], size: 0.09, speed: 0.9 });
    }
  },
};
const SETS = [
  (S) => { S.owner.at = [-0.6, 0.16, 2.6]; },
  (S, lt) => { S.owner.at = [-2.8, 0, 2.6]; S.owner.pose = 'point'; S.owner.rot = 0.6; S.pills.push(pill('Selang + sabun', [-0.75, 1.1, 1.2], -100, -240, lt, 1.2)); },
  (S, lt) => { S.neighbor = { pose: 'shocked', rot: -1.2, at: [5.3, 0.75, 3.0] }; S.pills.push(shout('PESTA BUSA?!', [2.4, 0.8, 4.0], lt, 0.5, -6, 0, -200)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1; S.arrows.push(arr('#cfc8a0', [0.2 + i * 0.4, 0.25, 1.8 + ph * 0.5], [0.2 + i * 0.4, 0.1, 2.6 + ph * 0.9], 1, 0.06)); } S.pills.push(pill('Air sabun + oli', [0.6, 0.3, 2.4], -100, -240, lt, 0.4), pill('Langsung ke got', [1.6, 0, 4.05], 80, 220, lt, 1.4)); },
  (S, lt) => { S.arrows.push(arr('#cfc8a0', [1.0, -0.4, FZ + 0.1], [1.5, -0.4, FZ + 0.12], clamp(lt - 1.0), 0.05), arr(BLUE, [3.0, -0.6, FZ + 0.12], [3.9, -0.6, FZ + 0.12], clamp(lt - 1.6), 0.05)); S.pills.push(pill('Bak pengendap', [2.2, -1.2, FZ], -40, 260, lt, 0.6), pill('Lumpur, oli, busa tertahan', [1.4, -0.8, FZ], -60, -250, lt, 1.6)); },
  (S, lt) => { S.owner.at = [-2.8, 0, 2.6]; S.owner.pose = 'shocked'; S.pills.push(shout('GUBRAK!', [-1.2, 1.6, 1.2], lt, 0.5, -8, 0, -150)); },
  (S, lt) => { S.pills.push(pill('Lantai datar & halus', [1.6, 0.2, 2.6], 60, 220, lt, 0.4), pill('Air sabun menggenang', [0.2, 0.2, 1.2], -40, -250, lt, 1.4)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) S.arrows.push(arr(BLUE, [-1.0 + i * 1.0, 0.25, 0.4], [-1.0 + i * 1.0, 0.2, 2.6], clamp(lt - 1.2), 0.05)); S.pills.push(pill('Miring ke saluran', [0.6, 0.25, 2.9], 80, 220, lt, 0.8), pill('Permukaan kasar', [-1.2, 0.25, 0.2], -60, -240, lt, 1.5)); },
  (S, lt) => { S.neighbor = { pose: 'shocked', rot: -1.2, at: [5.9, 0.75, 1.4] }; S.pills.push(shout('JEMURANKU!', [5.4, 3.4, 1.0], lt, 0.6, -6, -60, -60)); },
  (S, lt) => { S.pills.push(pill('Semprotan bertekanan', [-0.4, 0.9, 1.1], -80, -260, lt, 0.4), pill('Memantul ke segala arah', [1.2, 0.8, 1.2], 80, 230, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Sekat pembatas', [2.5, 1.6, 2.0], 60, -240, lt, 0.9)); },
  (S, lt) => { S.pills.push(shout('NGGAK LEPAS!', [0.3, 1.2, 1.0], lt, 0.5, -6, 0, -220), pill('Lumpur di kolong', [0.3, 0.35, 1.0], 80, 220, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Selang biasa', [-0.75, 1.1, 1.2], -80, -240, lt, 0.4), pill('Tekanannya lemah', [-0.3, 0.75, 1.1], 60, 260, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Pompa tekanan tinggi', [-1.9, 0.6, 2.6], -60, 220, lt, 0.8)); },
  (S) => { S.owner.at = [-2.8, 0, 2.6]; },
  (S) => { S.owner.at = [-0.8, 0, 3.0]; S.neighbor.at = [5.4, 0.75, 3.2]; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
