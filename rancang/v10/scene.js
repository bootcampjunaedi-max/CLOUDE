// No. 10 — Kos 10 kamar
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, lerp, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const RX = [-4.6, -2.8, -1.0, 0.8, 2.6]; // room centers (x)
const FLOOR_Y = [0, 2.6];                // ground / upper floor level
const ZB = -3.0, ZF = 0.2;               // back / front of building

const spec = {
  ownerAt: [1.2, 0.15, 2.6],
  fence: { x: 4.9, z0: -5, z1: 5, nz: 1.0 },
  build(ctx, O) {
    const { scene } = ctx;
    const B = new THREE.Group(); scene.add(B); O.bld = B;
    const W = 9.4, D = ZF - ZB, X0 = -5.5;
    const slab0 = box(W, 0.15, D, '#e8e3da'); slab0.position.set(X0 + W / 2, 0.075, (ZB + ZF) / 2); B.add(slab0);
    const slab1 = box(W, 0.18, D, '#d9d2c3'); slab1.position.set(X0 + W / 2, 2.6, (ZB + ZF) / 2); B.add(slab1);
    const roof = box(W + 0.3, 0.2, D + 0.4, '#8e9aa6'); roof.position.set(X0 + W / 2, 5.25, (ZB + ZF) / 2); B.add(roof);
    const back = box(W, 5.2, 0.2, '#ffe2b8'); back.position.set(X0 + W / 2, 2.6, ZB); B.add(back);
    for (let i = 0; i <= 5; i++) {
      const x = X0 + i * W / 5;
      const pw = box(0.16, 5.2, D, i % 5 === 0 ? '#ffd2a0' : '#ffe9c8'); pw.position.set(x, 2.6, (ZB + ZF) / 2); B.add(pw);
      const cut = box(0.18, 5.2, 0.04, '#ff9fb8'); cut.position.set(x, 2.6, ZF + 0.01); B.add(cut);
    }
    [0.08, 2.6].forEach(y => { const c = box(W, 0.18, 0.04, '#ff9fb8'); c.position.set(X0 + W / 2, y, ZF + 0.01); B.add(c); });
    // beds + lamps in rooms
    O.lamps = []; O.showers = [];
    RX.forEach((x, i) => FLOOR_Y.forEach((fy, j) => {
      const bed = box(0.8, 0.3, 1.6, ['#6cc6ff', '#ff8fa3', '#ffd23f', '#8be08b', '#c3a6ff'][(i + j) % 5]); bed.position.set(x - 0.35, fy + 0.3, ZB + 1.0); B.add(bed);
      const lamp = box(0.35, 0.06, 0.35, '#fff7c0', { emissive: '#fff2a0', emissiveIntensity: 0.9 }); lamp.position.set(x, fy + 2.4, (ZB + ZF) / 2); B.add(lamp); O.lamps.push(lamp);
      const sh = cyl(0.05, 0.05, 0.3, '#9aa3ad'); sh.position.set(x + 0.6, fy + 2.0, ZB + 0.25); B.add(sh); O.showers.push([x + 0.6, fy + 1.85, ZB + 0.3]);
    }));
    O.buildParts = B;
    // residents
    O.res = [[RX[0], 0.15], [RX[2], 2.75], [RX[3], 0.15], [RX[4], 2.75]].map(([x, y], i) => {
      const p = C.person({ shirt: ['#18b36b', '#ff6fa3', '#ffd23f', '#5b6cff'][i], pants: '#444', scale: 0.62 });
      p.g.position.set(x + 0.15, y, ZB + 1.6); scene.add(p.g); return p;
    });
    // PDAM pipe (small) into building
    O.pdam = C.pipePath([[-6.4, 0.3, -1.0], [-5.6, 0.3, -1.0], [-5.6, 4.6, -1.0]], 0.06, '#2d8cff'); scene.add(O.pdam);
    O.pdamSign = C.sign('PDAM', 0.9, 0.35, '#2d8cff', '#fff'); O.pdamSign.position.set(-6.0, 0.9, -0.95); scene.add(O.pdamSign);
    // toren + big main pipe (solution 1)
    O.toren = C.tank(); O.toren.position.set(-4.4, 5.35, -1.5); O.toren.scale.setScalar(1.3); scene.add(O.toren);
    O.mainPipe = C.pipePath([[-4.4, 5.4, -1.5], [-5.75, 5.4, -1.5], [-5.75, 2.3, -2.6], [3.6, 2.3, -2.6]], 0.14, '#1f6fe0'); scene.add(O.mainPipe);
    // meters
    O.meter1 = box(0.5, 0.7, 0.2, '#e9eef2'); O.meter1.position.set(-5.75, 1.4, 0.4); scene.add(O.meter1);
    const scr = box(0.3, 0.15, 0.02, '#222'); scr.position.set(0, 0.15, 0.11); O.meter1.add(scr);
    O.tokens = [];
    RX.forEach(x => FLOOR_Y.forEach(fy => { const m = box(0.28, 0.4, 0.12, '#f5f5f5'); m.position.set(x + 0.55, fy + 1.4, ZF + 0.1); const s = box(0.18, 0.1, 0.02, '#18b36b', { emissive: '#18b36b', emissiveIntensity: 0.8 }); s.position.set(0, 0.07, 0.07); m.add(s); scene.add(m); O.tokens.push(m); }));
    // septic (cross-section on the front soil face)
    const SZ = 5.28;
    O.sepPipe = C.pipePath([[0.0, -0.35, 0.2], [0.0, -0.35, 5.1], [0.0, -0.6, 5.2]], 0.08, '#7a5a3a'); scene.add(O.sepPipe);
    O.septic = new THREE.Group(); O.septic.position.set(0.0, -1.3, SZ); scene.add(O.septic);
    O.sepBox = box(1.4, 1.0, 0.12, '#b8b8b8'); O.septic.add(O.sepBox);
    O.sepFill = box(1.25, 0.85, 0.06, '#7a5230'); O.sepFill.position.z = 0.05; O.septic.add(O.sepFill);
    O.sepBig = new THREE.Group(); O.sepBig.position.set(-1.2, -1.45, SZ); scene.add(O.sepBig);
    const sb = box(3.2, 1.3, 0.12, '#b8b8b8'); O.sepBig.add(sb);
    const sbf = box(3.0, 0.5, 0.06, '#7a5230'); sbf.position.set(0, -0.32, 0.05); O.sepBig.add(sbf);
    const wall = box(0.1, 1.2, 0.08, '#999'); wall.position.set(0.3, 0, 0.06); O.sepBig.add(wall);
    O.resapan = new THREE.Group(); O.resapan.position.set(1.4, -1.5, SZ); scene.add(O.resapan);
    const rr = E => 0; const rg = C.rng(3);
    for (let i = 0; i < 26; i++) { const s = ico(0.1 + rg() * 0.06, '#a7a39a'); s.position.set((rg() - 0.5) * 0.8, (rg() - 0.5) * 1.5, 0.06); s.scale.z = 0.4; O.resapan.add(s); }
    const rb = box(0.95, 1.7, 0.06, '#6b5a48'); O.resapan.add(rb);
    O.resPipe = C.pipePath([[0.4, -1.3, SZ + 0.05], [1.0, -1.3, SZ + 0.05]], 0.07, '#7a5a3a'); scene.add(O.resPipe);
    // vents (solution 4)
    O.vents = [];
    RX.forEach(x => FLOOR_Y.forEach(fy => { const v = new THREE.Group(); for (let k = 0; k < 3; k++) { const s = box(0.9, 0.06, 0.1, '#5f6b7a'); s.position.y = k * 0.12; s.rotation.x = 0.5; v.add(s); } v.position.set(x, fy + 2.15, ZB + 0.12); scene.add(v); O.vents.push(v); }));
    // signboard
    O.kos = C.sign('KOS 10 KAMAR', 2.4, 0.6, '#ffd23f'); O.kos.position.set(-3.6, 1.0, 3.9); scene.add(O.kos);
    const post = cyl(0.05, 0.05, 1.0, '#555'); post.position.set(-3.6, 0.4, 3.85); scene.add(post); O.kosPost = post;
    // held item for hook
    O.held = C.sign('KOS', 0.9, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    // micro: pipe split
    O.mPipe = C.pipePath([[-7, 1.5, 0], [-2, 1.5, 0]], 0.5, '#5fb2ff'); O.micro.add(O.mPipe);
    O.mBranches = new THREE.Group(); O.micro.add(O.mBranches);
    for (let i = 0; i < 10; i++) { const y = 4.2 - i * 0.65; O.mBranches.add(C.pipePath([[-2, 1.5, 0], [1, y, 0], [6, y, 0]], 0.12, '#9fd3ff')); }
  },
  shots: [
    { title: ['RANCANG', 'Kos *10 KAMAR*?'], cam: [[6, 6, 15], [0, 1.2, 1.5], 46, 0.25] },
    { title: ['PERTAMA', 'Satu keran *PDAM*'], cam: [[9, 9, 19], [-1, 2.4, 0], 48, 0.12] },
    { title: ['MASALAH', 'Air cuma *NETES*'], cam: [[3, 5.5, 9], [-1.5, 3, -1.5], 50, 0.18] },
    { title: ['KENAPA?', 'Tekanan *ANJLOK*'], cam: [[100, 1.5, 15], [100, 1.2, 0], 50, 0.12] },
    { title: ['SOLUSI', 'Toren + *PIPA INDUK*'], cam: [[6, 8.5, 14], [-2.5, 3.6, -1.5], 48, 0.12] },
    { title: ['MASALAH', 'Listrik *JEGLEK*'], cam: [[4, 5, 11], [-1.5, 2.6, -1], 48, 0.15] },
    { title: ['KENAPA?', 'Satu *METERAN*'], cam: [[-2.5, 2.4, 4.5], [-5.6, 1.6, 0.2], 50, 0.18] },
    { title: ['SOLUSI', 'Meteran *PER KAMAR*'], cam: [[5, 4.5, 10], [-1.2, 2.4, -0.5], 48, 0.12] },
    { title: ['MASALAH', 'Mampet & *BAU*'], cam: [[3.5, 1.5, 11], [-0.3, -0.6, 3], 48, 0.15] },
    { title: ['KENAPA?', 'Septic *KEKECILAN*'], cam: [[1.5, -0.4, 9], [0, -1.2, 5], 46, 0.15] },
    { title: ['SOLUSI', 'Septic komunal + *RESAPAN*'], cam: [[2, -0.2, 10.5], [-0.3, -1.3, 5], 46, 0.12] },
    { title: ['MASALAH', 'Kamar *PENGAP*'], cam: [[2.5, 4.2, 8], [-1, 3.6, -1.5], 50, 0.18] },
    { title: ['KENAPA?', 'Panas *TERJEBAK*'], cam: [[1.6, 4.2, 4.5], [-1.0, 4.2, -2.0], 50, 0.15] },
    { title: ['SOLUSI', '*VENTILASI* atas'], cam: [[2.6, 4.4, 6], [-1, 4.2, -2.4], 50, 0.15] },
    { title: ['BERHASIL', 'Air deras, *ADEM*'], cam: [[9.5, 9, 19], [-0.8, 2.4, 0], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[6.5, 5, 15], [1.8, 1.8, 1], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const build = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0, 1.4)) : 1;
    const bs = Math.max(0.001, build < 1 ? C.backOut(build) : 1);
    O.bld.visible = build > 0.01; O.bld.scale.set(1, bs, 1);
    O.res.forEach(r => r.g.visible = build >= 1);
    [O.pdam, O.pdamSign, O.meter1, O.kos, O.kosPost, O.sepPipe, O.septic].forEach(o => o.visible = build >= 1);
    O.held.visible = n === 1;
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.toren.visible = f1 > 0.01; O.toren.scale.setScalar(1.3 * Math.max(0.001, f1));
    O.mainPipe.visible = f1 > 0.5;
    O.tokens.forEach((m, i) => { const k = n === 8 ? popIn(lt, 0.3 + i * 0.08) : f2; m.visible = k > 0.01; m.scale.setScalar(Math.max(0.001, k)); });
    O.septic.visible = build >= 1 && f3 < 0.5;
    O.sepFill.scale.y = n >= 9 && n <= 10 ? 1 : 0.5; O.sepFill.position.y = n >= 9 && n <= 10 ? 0 : -0.2;
    [O.sepBig, O.resapan, O.resPipe].forEach(o => { o.visible = f3 > 0.01; o.scale.set(Math.max(0.001, f3), Math.max(0.001, f3), 1); });
    O.vents.forEach((v, i) => { const k = n === 14 ? popIn(lt, 0.3 + i * 0.06) : f4; v.visible = k > 0.01; v.scale.setScalar(Math.max(0.001, k)); });
    const lightsOff = n === 6 || n === 7;
    O.lamps.forEach(l => { l.material.emissiveIntensity = lightsOff ? 0 : 0.9; });
    // residents
    const rp = { 3: 'panic', 6: 'panic', 9: 'panic', 12: 'panic', 15: 'cheer', 16: 'cheer' }[n] || 'idle';
    O.res.forEach((r, i) => C.pose(r, rp, t + i, { sweat: n === 12 || n === 13, red: n === 12 ? 0.4 : 0 }));
    O.micro.children.forEach(c => c.visible = true);
  },
};

// per-line setters
function SETS_() {}
const W2 = (S) => S;
const SETS = [
  (S, lt, d) => { S.owner.at = [0, 0.15, 2.2]; },
  (S, lt) => { S.pills.push(pill('1 keran PDAM', [-6.0, 0.9, -0.95], 160, -260, lt, 1.6)); },
  (S, lt, d, t, O) => {
    S.sky = '#ffc9a0'; O.showers.forEach((p, i) => { if (i % 3 === 0) S.arrows.push(arr(BLUE, p, [p[0], p[1] - 0.25, p[2]], 1, 0.04)); });
    S.pills.push(shout('AIRNYA MANA?!', [-1, 4.8, 0], lt, 0.6, -6, 0, -60));
  },
  (S, lt, d, t) => {
    S.micro = true; S.badge = '×50';
    S.arrows.push(arr(BLUE, [93.5, 1.5, 0.6], [97.5, 1.5, 0.6], 1, 0.22));
    for (let i = 0; i < 10; i++) { const y = 4.2 - i * 0.65; S.arrows.push(arr(BLUE, [102, y, 0.3], [103.2, y, 0.3], clamp((lt - 1.0) * 1.5), 0.05)); }
    S.pills.push(pill('1 pipa kecil', [95, 1.5, 0], 0, -330, lt, 0.4), pill('Dibagi 10 keran', [104, 4.2, 0], -40, -200, lt, 1.4), pill('Tekanan anjlok', [104, -1.5, 0], -40, 250, lt, 2.4));
  },
  (S, lt, d, t, O) => {
    O.showers.forEach(p => S.arrows.push(arr(BLUE, p, [p[0], p[1] - 0.9, p[2]], clamp((lt - 1.0) * 1.5), 0.06)));
    S.pills.push(pill('Toren', [-4.4, 6.3, -1.5], 120, -150, lt, 0.6), pill('Pipa induk besar', [-5.75, 3.5, -1.8], 260, 60, lt, 1.4));
  },
  (S, lt) => {
    S.night = 1; S.owner.at = [-3.6, 0.15, 1.8];
    S.puffs.push({ at: [-5.75, 1.8, 0.6], color: '#ffd23f', n: 8, spread: 0.3, rise: 0.8, size: 0.12, speed: 1.6 });
    S.pills.push(shout('SIAPA NYALAIN?!', [-1, 4.6, 0], lt, 0.5, -6, 40, -40));
  },
  (S, lt, d, t, O) => {
    S.night = 0.6;
    for (let i = 0; i < 5; i++) S.arrows.push(arr(RED, [RX[i], 2.2, 0.3], [-5.6, 1.5, 0.5], clamp((lt - 0.4 - i * 0.15) * 2), 0.035));
    S.puffs.push({ at: [-5.75, 1.8, 0.6], color: '#777', n: 6, spread: 0.3, rise: 1.2, size: 0.18 });
    S.pills.push(pill('1 meteran', [-5.75, 1.4, 0.5], 180, -260, lt, 0.4), pill('10 kamar numpang', [-2.8, 2.2, 0.3], 100, 260, lt, 1.4));
  },
  (S, lt) => { S.pills.push(pill('Meteran token per kamar', [-1.0 + 0.55, 1.4, 0.3], 60, -380, lt, 1.0)); },
  (S, lt) => {
    S.owner.at = [1.8, 0.15, 3.6];
    S.puffs.push({ at: [0, 0.4, 4.8], color: '#8bd14a', n: 10, spread: 1.2, rise: 2.2, size: 0.3 });
    S.pills.push(shout('MAMPET!', [0, 0.6, 5.2], lt, 0.6, -8, -200, -260));
  },
  (S, lt) => {
    S.arrows.push(arr('#7a5230', [0, 0.2, 4.0], [0, -0.7, 5.25], 1, 0.08));
    S.pills.push(pill('Septic rumahan', [0, -1.3, 5.3], -150, 260, lt, 0.4), pill('Dipakai 10 orang', [0, -0.85, 5.3], 120, -280, lt, 1.6));
  },
  (S, lt) => {
    S.arrows.push(arr(BLUE, [1.4, -1.3, 5.35], [1.4, -2.3, 5.35], clamp((lt - 1.2) * 1.5), 0.07));
    S.pills.push(pill('Septic komunal', [-1.2, -1.45, 5.3], -100, 260, lt, 0.6), pill('Sumur resapan', [1.4, -1.5, 5.3], 120, -280, lt, 1.5));
  },
  (S, lt, d, t, O) => {
    for (let i = 0; i < 5; i++) { const ph = (t * 0.7 + i / 5) % 1; S.arrows.push(arr(RED, [RX[i] - 0.3, 3.2 + ph * 0.8, -1.4], [RX[i] - 0.2, 4.1 + ph * 0.8, -1.4], 1, 0.06)); }
    S.pills.push(shout('KAYAK OVEN!', [-1, 4.7, 0], lt, 0.5, -6, 0, -120));
  },
  (S, lt, d, t) => {
    for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; const x = -1.2 + i * 0.25; S.arrows.push(arr(RED, [x, 3.0, -1.6], [x, 4.95, -1.6], 1, 0.06)); S.arrows.push(arr(RED, [x, 4.95, -1.6], [x + (i % 2 ? 0.6 : -0.6), 4.95, -1.6], clamp(lt - 1.2), 0.05)); }
    S.pills.push(pill('Udara panas naik', [-1.0, 3.6, -1.6], 220, 120, lt, 0.4), pill('Terjebak di plafon', [-1.0, 5.0, -1.6], 60, -230, lt, 1.6));
  },
  (S, lt, d, t) => {
    for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; const x = -1.4 + i * 0.4; S.arrows.push(arr(RED, [x, 3.6 + ph * 0.6, -2.2], [x, 4.8, -3.4 - ph], clamp((lt - 0.8) * 2), 0.06)); }
    S.pills.push(pill('Ventilasi atas', [-1.0, 4.85, -2.9], 80, -230, lt, 0.5));
  },
  (S, lt, d, t, O) => { O.showers.forEach((p, i) => { if (i % 2 === 0) S.arrows.push(arr(BLUE, p, [p[0], p[1] - 0.8, p[2]], 1, 0.05)); }); },
  (S, lt) => { S.neighbor.at = [5.7, 0.75, 2.6]; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
