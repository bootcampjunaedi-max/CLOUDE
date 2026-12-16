// No. 28 — Laundry kiloan
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const FZ = 5.27;
const MX = [-3.6, -2.7, -1.8, -0.9, 0.0]; // washing machines x
const spec = {
  ownerAt: [1.4, 0.12, 2.4],
  fence: { x: 5.6, z0: -5, z1: 3.6, nz: 2.4 },
  build(ctx, O) {
    const { scene } = ctx;
    const room = C.room({ x: -1.7, z: -1.3, w: 5.6, d: 4.0, h: 3.0, wall: '#e6f3ff', floor: '#e8e3da' }); scene.add(room);
    const roof = box(5.9, 0.15, 4.3, '#8e9aa6'); roof.position.set(-1.7, 3.05, -1.3); scene.add(roof);
    O.signb = C.sign('LAUNDRY KILOAN', 2.6, 0.5, '#9ad8ff'); O.signb.position.set(-1.7, 3.45, 0.75); scene.add(O.signb);
    O.machines = MX.map((x, i) => { const g = new THREE.Group(); g.position.set(x, 0.15, -2.8); const b = box(0.8, 1.0, 0.8, '#f4f6f8'); b.position.y = 0.5; g.add(b); const dr = cyl(0.28, 0.28, 0.05, '#9ad8ff', 14); dr.rotation.x = Math.PI / 2; dr.position.set(0, 0.5, 0.41); g.add(dr); const led = box(0.12, 0.05, 0.02, '#18b36b', { emissive: '#18b36b', emissiveIntensity: 1 }); led.position.set(0.25, 0.88, 0.41); g.add(led); g.userData.led = led; g.userData.drum = dr; scene.add(g); return g; });
    const table = box(1.4, 0.08, 0.7, '#a0683a'); table.position.set(-3.2, 0.9, -0.6); scene.add(table);
    const iron = box(0.3, 0.15, 0.18, '#ff4b3a'); iron.position.set(-3.0, 1.02, -0.6); scene.add(iron);
    O.lamp = box(0.6, 0.06, 0.3, '#fff7c0', { emissive: '#fff2a0', emissiveIntensity: 0.9 }); O.lamp.position.set(-1.7, 2.9, -1.3); scene.add(O.lamp);
    // MCB / meter
    O.mcb = box(0.4, 0.5, 0.12, '#e9eef2'); O.mcb.position.set(1.05, 1.8, -0.4); O.mcb.rotation.y = -Math.PI / 2; scene.add(O.mcb);
    const sw = box(0.08, 0.16, 0.05, '#222'); sw.position.set(0, 0, 0.07); O.mcb.add(sw); O.mcbSw = sw;
    O.meter2 = new THREE.Group(); O.meter2.position.set(1.4, 0, 0.3); scene.add(O.meter2);
    const mp = box(0.1, 2.2, 0.1, '#555'); mp.position.y = 1.1; O.meter2.add(mp); const mb = box(0.5, 0.6, 0.25, '#ffd23f'); mb.position.set(0, 1.6, 0.15); O.meter2.add(mb);
    O.cable = C.pipePath([[1.4, 1.9, 0.45], [1.4, 2.75, 0.45], [1.0, 2.75, 0.45], [1.0, 2.75, -3.1], [-4.2, 2.75, -3.1]], 0.03, '#ffb020'); scene.add(O.cable);
    // got + settling tank
    const road = box(13, 0.06, 0.9, '#5a5f66'); road.position.set(0, 0.03, 4.75); scene.add(road);
    O.got = box(13, 0.4, 0.5, '#3d4a52'); O.got.position.set(0, -0.18, 4.05); scene.add(O.got);
    O.gotW = box(13, 0.05, 0.42, '#6d8a7a'); O.gotW.position.set(0, -0.12, 4.05); scene.add(O.gotW);
    O.foam = new THREE.Group(); scene.add(O.foam);
    const fr = C.rng(3); for (let i = 0; i < 26; i++) { const f = ico(0.16 + fr() * 0.14, '#ffffff'); f.position.set(-3 + fr() * 7, 0.0, 4.05 + (fr() - 0.5) * 0.3); f.scale.y = 0.6; O.foam.add(f); }
    O.drainP = C.pipePath([[-1.0, -0.2, 0.7], [-1.0, -0.6, FZ]], 0.07, '#e9eef2'); scene.add(O.drainP);
    O.tankG = new THREE.Group(); O.tankG.position.set(0.4, -1.2, FZ); scene.add(O.tankG);
    const tb = box(2.6, 1.3, 0.08, '#9aa3ad'); O.tankG.add(tb);
    [-0.45, 0.45].forEach(x => { const w = box(0.08, 1.0, 0.1, '#6b737c'); w.position.set(x, x < 0 ? 0.1 : -0.1, 0.04); O.tankG.add(w); });
    const tw = box(2.4, 0.9, 0.06, '#8fb4c9'); tw.position.set(0, -0.1, 0.03); O.tankG.add(tw);
    const fm = box(0.8, 0.14, 0.07, '#ffffff'); fm.position.set(-0.85, 0.42, 0.06); O.tankG.add(fm);
    const sd = box(2.4, 0.2, 0.07, '#a7a39a'); sd.position.set(0, -0.48, 0.05); O.tankG.add(sd);
    // yard clothesline
    O.line = new THREE.Group(); scene.add(O.line);
    [[2.4, -2.0], [2.4, 2.0], [4.0, -2.0], [4.0, 2.0]].forEach(([x, z]) => { const p = box(0.08, 2.0, 0.08, '#777'); p.position.set(x, 1.0, z); O.line.add(p); });
    [2.4, 4.0].forEach(x => { const r = box(0.02, 0.02, 4.0, '#333'); r.position.set(x, 1.95, 0); O.line.add(r); });
    O.clothes = [];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { const cl = box(0.05, 0.75, 0.75, ['#ffffff', '#ff8fa3', '#ffd23f', '#9ad8ff', '#8be08b', '#ffffff', '#c3a6ff', '#ffb36b'][k * 4 + i]); cl.position.set(2.4 + k * 1.6, 1.55, -1.4 + i * 0.95); O.line.add(cl); O.clothes.push(cl); }
    O.dryer = new THREE.Group(); O.dryer.position.set(0.0, 1.15, -2.8); scene.add(O.dryer);
    const db = box(0.8, 0.9, 0.8, '#ffd23f'); db.position.y = 0.45; O.dryer.add(db); const dd = cyl(0.26, 0.26, 0.05, '#555', 14); dd.rotation.x = Math.PI / 2; dd.position.set(0, 0.45, 0.41); O.dryer.add(dd);
    // drying room (ventilated)
    O.dryRoom = new THREE.Group(); scene.add(O.dryRoom);
    const drr = box(0.12, 2.6, 3.6, '#cfe6d0'); drr.position.set(-4.4, 1.3, -1.3); O.dryRoom.add(drr);
    for (let i = 0; i < 5; i++) { const lv = box(0.14, 0.06, 2.8, '#556070'); lv.position.set(-4.33, 2.0 + i * 0.12, -1.3); lv.rotation.z = 0.5; O.dryRoom.add(lv); }
    const rack = box(0.9, 0.05, 1.8, '#999'); rack.position.set(-3.7, 1.9, -1.4); O.dryRoom.add(rack);
    for (let i = 0; i < 4; i++) { const c = box(0.7, 0.6, 0.04, ['#ffffff', '#ff8fa3', '#9ad8ff', '#8be08b'][i]); c.position.set(-3.7, 1.55, -2.1 + i * 0.45); O.dryRoom.add(c); }
    O.folded = new THREE.Group(); O.folded.position.set(-2.4, 0.95, -0.6); scene.add(O.folded);
    for (let i = 0; i < 5; i++) { const f = box(0.5, 0.08, 0.4, ['#ffffff', '#ff8fa3', '#ffd23f', '#9ad8ff', '#8be08b'][i]); f.position.y = i * 0.09; O.folded.add(f); }
    O.pile = new THREE.Group(); O.pile.position.set(-2.3, 0.15, -0.8); scene.add(O.pile);
    for (let i = 0; i < 9; i++) { const p = ico(0.3, ['#c9c3b8', '#b0a8a0', '#a8b8c0'][i % 3]); p.position.set((fr() - 0.5) * 0.8, 0.2 + Math.floor(i / 3) * 0.25, (fr() - 0.5) * 0.6); O.pile.add(p); }
    O.held = C.sign('LAUNDRY', 1.1, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    O.cust = C.person({ shirt: '#ff6fa3', pants: '#333', hair: '#5a3a1a' }); scene.add(O.cust.g);
  },
  shots: [
    { title: ['RANCANG', 'Laundry *KILOAN*?'], cam: [[5, 4.5, 13], [0.4, 1.4, 1.4], 46, 0.25] },
    { title: ['PERTAMA', '5 mesin + *JEMURAN*'], cam: [[5, 5.5, 14], [0.0, 1.2, -0.6], 48, 0.12] },
    { title: ['MASALAH', 'Listrik *TURUN*'], cam: [[2.5, 3.4, 7], [-1.4, 1.4, -1.6], 50, 0.15] },
    { title: ['KENAPA?', 'Daya *KELEBIHAN*'], cam: [[3.0, 3.0, 6.5], [-0.8, 1.5, -1.6], 50, 0.12] },
    { title: ['SOLUSI', 'Daya *TERPISAH*'], cam: [[4.2, 3.6, 7.5], [0.0, 1.6, -1.2], 50, 0.12] },
    { title: ['MASALAH', 'Got *PENUH BUSA*'], cam: [[4, 3.4, 9.5], [0.6, 0, 3.6], 46, 0.15] },
    { title: ['KENAPA?', 'Deterjen *KE GOT*'], cam: [[3, 2.6, 9.5], [-0.4, 0, 2.8], 46, 0.12] },
    { title: ['SOLUSI', '*BAK PENGENDAP*'], cam: [[2.2, 0.6, 10.5], [0.4, -0.8, 4.4], 46, 0.12] },
    { title: ['MASALAH', 'Jemuran *KEHUJANAN*'], cam: [[5.5, 4, 9], [3.0, 1.4, 0], 48, 0.15] },
    { title: ['KENAPA?', 'Tergantung *MATAHARI*'], cam: [[6, 5, 11], [2.2, 2.2, -0.6], 50, 0.12] },
    { title: ['SOLUSI', '*MESIN PENGERING*'], cam: [[2.4, 2.8, 5.2], [-0.4, 1.3, -2.2], 50, 0.12] },
    { title: ['MASALAH', 'Baju bau *APEK*'], cam: [[1.6, 2.6, 4.6], [-1.8, 0.9, -0.8], 50, 0.15] },
    { title: ['KENAPA?', 'Lembap + *TERTUTUP*'], cam: [[1.4, 2.6, 4.4], [-2.0, 0.9, -0.9], 50, 0.12] },
    { title: ['SOLUSI', 'Ruang jemur *BERVENTILASI*'], cam: [[1.2, 2.8, 4.4], [-3.0, 1.5, -1.3], 50, 0.12] },
    { title: ['BERHASIL', 'Wangi & *TEPAT WAKTU*'], cam: [[5, 5, 13], [-0.4, 1.4, -0.4], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[5, 4.5, 13.5], [3.8, 1.4, 1.6], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.held.visible = n === 1;
    const on = n >= 2;
    O.machines.forEach((m, i) => { m.visible = on; const k = n === 2 ? popIn(lt, 0.3 + i * 0.15) : 1; m.scale.setScalar(Math.max(0.001, k)); });
    O.signb.visible = on;
    const dark = (n === 3 && lt > 0.6) || n === 4;
    if (dark) S.night = 0.75;
    O.lamp.material.emissiveIntensity = dark ? 0 : 0.9;
    O.machines.forEach(m => { m.userData.led.material.emissiveIntensity = dark ? 0 : 1; m.userData.drum.rotation.z = dark ? 0 : t * 4; });
    O.mcbSw.position.y = dark ? -0.08 : 0.08;
    O.meter2.visible = f1 > 0.01; O.meter2.scale.setScalar(Math.max(0.001, f1)); O.cable.visible = f1 > 0.7;
    O.foam.visible = n >= 6 && n <= 7 || (n === 8 && lt < 1.4);
    O.foam.children.forEach((f, i) => f.position.x = ((i * 0.27 + t * 0.4) % 7) - 3);
    O.gotW.material.color.set(O.foam.visible ? '#dfe8e6' : '#6d8a7a');
    O.tankG.visible = f2 > 0.01; O.tankG.scale.setScalar(Math.max(0.001, f2)); O.drainP.visible = on;
    O.line.visible = on;
    const wet = n === 9 || n === 10;
    O.clothes.forEach((c, i) => { c.scale.y = wet ? 1.15 : 1; c.rotation.x = wet ? 0 : Math.sin(t * 2 + i) * 0.15; });
    O.dryer.visible = f3 > 0.01; O.dryer.scale.setScalar(Math.max(0.001, f3));
    O.pile.visible = n >= 12 && n <= 13 || (n === 14 && lt < 1.4);
    O.dryRoom.visible = f4 > 0.01; O.dryRoom.scale.set(1, Math.max(0.001, f4), 1);
    O.folded.visible = n >= 14 ? f4 > 0.5 : on && n < 12;
    // customer
    const cu = O.cust; cu.g.visible = n === 12 || n === 13 || n === 15 || n === 16;
    cu.g.position.set(0.4, 0.15, 1.2); cu.g.rotation.y = -2.4; C.pose(cu, n === 12 ? 'coverEars' : n >= 15 ? 'cheer' : 'scratch', t + 3);
    if (n === 9 || n === 10) S.rain = 1;
  },
};
const SETS = [
  (S) => { S.owner.at = [1.4, 0.12, 2.4]; },
  (S, lt) => { S.owner.pose = 'point'; S.owner.rot = -0.4; S.pills.push(pill('5 mesin cuci', [-1.8, 1.2, -2.8], -40, -260, lt, 1.0), pill('Jemur di halaman', [3.2, 2.0, 0], 60, -240, lt, 1.6)); },
  (S, lt, d, t) => { S.owner.at = [0.6, 0.15, 0.6]; S.owner.pose = 'panic'; S.puffs.push({ at: [1.0, 1.8, -0.4], color: '#ffd23f', n: 8, spread: 0.3, rise: 0.6, size: 0.1, speed: 1.6, k: lt > 0.6 && lt < 1.6 ? 1 : 0 }); S.pills.push(shout('GELAP GULITA!', [-1.7, 2.6, -1.0], lt, 0.7, -6, 0, -40)); },
  (S, lt) => { MX.forEach((x, i) => S.arrows.push(arr(RED, [x, 1.3, -2.4], [1.0, 1.8, -0.5], clamp((lt - 0.3 - i * 0.12) * 2), 0.035))); S.pills.push(pill('Total daya alat', [-1.8, 1.3, -2.4], -60, -280, lt, 0.4), pill('Melebihi daya rumah', [1.0, 1.8, -0.4], 100, 220, lt, 1.4)); },
  (S, lt) => { S.owner.at = [-0.6, 0.15, 0.6]; S.pills.push(pill('Daya listrik terpisah', [1.4, 1.8, 0.4], 100, -220, lt, 0.8), pill('Khusus usaha', [-1.0, 2.5, -2.9], -80, -240, lt, 1.6)); },
  (S, lt) => { S.neighbor = { pose: 'shocked', rot: -1.2, at: [6.3, 0.75, 2.4] }; S.pills.push(shout('BUSA LAGI?!', [1.4, 0.8, 4.0], lt, 0.5, -6, 0, -200)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1; S.arrows.push(arr('#cfc8a0', [-1.0, 0.1, 0.8 + ph * 1.6], [-1.0, 0.05, 1.7 + ph * 1.8], 1, 0.06)); } S.pills.push(pill('Air bekas deterjen', [-1.0, 0.2, 1.6], -100, -240, lt, 0.4), pill('Langsung ke saluran', [0.6, 0, 4.05], 80, 220, lt, 1.4)); },
  (S, lt) => { S.arrows.push(arr(BLUE, [1.7, -0.6, FZ + 0.12], [2.6, -0.6, FZ + 0.12], clamp(lt - 1.6), 0.05)); S.pills.push(pill('Bak pengendap', [0.4, -1.2, FZ], -40, 260, lt, 0.6), pill('Busa tertahan', [-0.45, -0.8, FZ], -60, -250, lt, 1.6)); },
  (S, lt) => { S.owner.at = [2.0, 0.12, 2.6]; S.owner.pose = 'panic'; S.pills.push(shout('BASAH LAGI!', [3.2, 3.0, 0], lt, 0.5, -6, 0, -60)); },
  (S, lt) => { S.pills.push(pill('Jemur di luar', [3.2, 1.8, 0], 60, 200, lt, 0.4), pill('Bergantung matahari', [3.2, 4.4, -1], -40, -240, lt, 1.4), shout('PESANAN TELAT', [0, 3.6, 0], lt, 2.2, -4, -40, -40)); },
  (S, lt) => { S.owner.at = [1.2, 0.15, 0.4]; S.owner.rot = -0.9; S.pills.push(pill('Mesin pengering', [0.0, 1.7, -2.8], 120, -220, lt, 0.8)); },
  (S, lt) => { S.puffs.push({ at: [-2.3, 0.5, -0.8], color: '#9bd14a', n: 10, spread: 1.0, rise: 1.4, size: 0.2, op: 0.55 }); S.pills.push(shout('APEK!', [0.4, 2.4, 1.2], lt, 0.5, -8, 40, -100)); },
  (S, lt) => { S.puffs.push({ at: [-2.3, 0.5, -0.8], color: '#9bd14a', n: 10, spread: 1.0, rise: 1.4, size: 0.2, op: 0.55 }); S.pills.push(pill('Baju lembap ditumpuk', [-2.3, 0.6, -0.8], -60, 230, lt, 0.4), pill('Jamur & bakteri tumbuh', [-2.3, 1.2, -0.8], 80, -260, lt, 1.6)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; S.arrows.push(arr('#cfe8ff', [-3.2, 1.9 + i * 0.25, -1.3], [-4.6 - ph * 0.6, 2.2 + i * 0.25, -1.3], clamp(lt - 0.8), 0.05)); } S.pills.push(pill('Ruang jemur berventilasi', [-4.3, 2.2, -1.3], 60, -260, lt, 0.6), pill('Dilipat setelah kering', [-2.4, 1.2, -0.6], 100, 230, lt, 1.6)); },
  (S) => { S.owner.at = [1.4, 0.12, 2.4]; },
  (S) => { S.owner.at = [2.0, 0.12, 2.6]; S.neighbor.at = [6.3, 0.75, 2.4]; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
