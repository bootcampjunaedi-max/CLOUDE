// No. 37 — Lapangan futsal halaman belakang
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const FX0 = -3.6, FX1 = 3.4, FZ0 = -1.4, FZ1 = 5.25, FCX = (FX0 + FX1) / 2, FCZ = (FZ0 + FZ1) / 2, FW = FX1 - FX0, FD = FZ1 - FZ0, FACE = 5.27;
const spec = {
  ownerAt: [-1.2, 0.1, 2.0],
  fence: { x: 4.7, z0: -5, z1: 5, nz: 1.0 },
  build(ctx, O) {
    const { scene } = ctx;
    const house = C.room({ x: -1.0, z: -3.6, w: 7.0, d: 2.6, h: 3.0, front: true, tiles: false, wall: '#fff0d0' }); scene.add(house);
    const hr = C.gableRoof(7.4, 3.0, 1.1, '#c8553d'); hr.position.set(-1.0, 3.0, -3.6); scene.add(hr);
    // neighbor roof beyond fence
    O.nbRoof = C.gableRoof(2.0, 4.0, 0.9, '#b04a32'); O.nbRoof.position.set(5.8, 2.6, -1.0); O.nbRoof.rotation.y = Math.PI / 2; scene.add(O.nbRoof);
    const nbw = box(1.6, 2.6, 3.6, '#ffe2b8'); nbw.position.set(5.8, 1.3, -1.0); scene.add(nbw);
    // turf
    O.turf = box(FW, 0.06, FD, '#3fae4a'); O.turf.position.set(FCX, 0.04, FCZ); scene.add(O.turf);
    const line = (w, d, x, z) => { const l = box(w, 0.012, d, '#ffffff'); l.position.set(x, 0.075, z); scene.add(l); };
    line(FW - 0.4, 0.06, FCX, FZ0 + 0.2); line(FW - 0.4, 0.06, FCX, FZ1 - 0.2); line(0.06, FD - 0.4, FX0 + 0.2, FCZ); line(0.06, FD - 0.4, FX1 - 0.2, FCZ); line(0.06, FD - 0.4, FCX, FCZ);
    const circ = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.03, 4, 24), mat('#ffffff')); circ.rotation.x = Math.PI / 2; circ.position.set(FCX, 0.075, FCZ); scene.add(circ);
    [FX0 + 0.3, FX1 - 0.3].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, FCZ); g.rotation.y = i ? Math.PI : 0; [[-1, 0], [1, 0]].forEach(([s]) => { const p = box(0.08, 1.2, 0.08, '#fff'); p.position.set(0, 0.6, s * 1.0); g.add(p); }); const cb = box(0.08, 0.08, 2.1, '#fff'); cb.position.y = 1.2; g.add(cb); const nt = box(0.6, 1.2, 2.0, '#ffffff', { transparent: true, opacity: 0.25 }); nt.position.set(-0.3, 0.6, 0); g.add(nt); scene.add(g); });
    O.puddles = new THREE.Group(); scene.add(O.puddles);
    const r = C.rng(37);
    for (let i = 0; i < 8; i++) { const p = cyl(0.4 + r() * 0.4, 0.4 + r() * 0.4, 0.02, '#7a5a3a', 12); p.position.set(FX0 + 0.8 + r() * (FW - 1.6), 0.08, FZ0 + 0.8 + r() * (FD - 1.6)); O.puddles.add(p); }
    // drainage layer on front face
    O.drain = new THREE.Group(); scene.add(O.drain);
    const gl = box(FW, 0.5, 0.05, '#a7a39a'); gl.position.set(FCX, -0.4, FACE); O.drain.add(gl);
    for (let i = 0; i < 30; i++) { const s = ico(0.07 + r() * 0.05, i % 2 ? '#8c877c' : '#c9c4b8'); s.position.set(FX0 + 0.1 + r() * (FW - 0.2), -0.2 - r() * 0.45, FACE + 0.04); s.scale.z = 0.4; O.drain.add(s); }
    [-2.0, 0.0, 2.0].forEach(x => { const p = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 6, 14), mat('#ff8a2a')); p.position.set(x, -0.5, FACE + 0.05); O.drain.add(p); const hole = cyl(0.1, 0.1, 0.02, '#222', 12); hole.rotation.x = Math.PI / 2; hole.position.set(x, -0.5, FACE + 0.04); O.drain.add(hole); });
    // nets
    O.nets = new THREE.Group(); scene.add(O.nets);
    const n1 = C.netWall(FD, 4.0, '#e9eef2'); n1.rotation.y = Math.PI / 2; n1.position.set(FX1 + 0.1, 0, FCZ); O.nets.add(n1);
    const n2 = C.netWall(FW, 4.0, '#e9eef2'); n2.position.set(FCX, 0, FZ0 - 0.1); O.nets.add(n2);
    const n3 = C.netWall(FD, 4.0, '#e9eef2'); n3.rotation.y = Math.PI / 2; n3.position.set(FX0 - 0.1, 0, FCZ); O.nets.add(n3);
    // sprinklers
    O.sprinklers = []; [[FCX - 2, FCZ - 1.5], [FCX + 2, FCZ - 1.5], [FCX - 2, FCZ + 1.5], [FCX + 2, FCZ + 1.5]].forEach(([x, z]) => { const s = cyl(0.06, 0.08, 0.15, '#555'); s.position.set(x, 0.1, z); scene.add(s); O.sprinklers.push(s); });
    // lights
    O.gardenLamp = C.lampPost(1.2, '#556070'); O.gardenLamp.position.set(FX0 + 0.6, 0, FZ1 - 0.6); scene.add(O.gardenLamp);
    O.flood = []; [[FX0 - 0.3, FZ0 - 0.3], [FX1 + 0.3, FZ1 - 0.6]].forEach(([x, z], i) => { const l = C.lampPost(5.0, '#3d4450'); l.position.set(x, 0, z); l.rotation.y = i ? -Math.PI * 0.75 : Math.PI * 0.25; scene.add(l); const sp = new THREE.SpotLight('#fff6d8', 0, 22, 0.7, 0.4, 1.0); sp.position.set(x, 5.0, z); sp.target.position.set(FCX, 0, FCZ); scene.add(sp, sp.target); O.flood.push([l, sp]); });
    O.ball = ico(0.18, '#ffffff', 1); scene.add(O.ball);
    O.friend = C.person({ shirt: '#5b6cff', pants: '#222', hair: '#3a2a1a' }); scene.add(O.friend.g);
    O.held = C.sign('FUTSAL', 1.0, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
  },
  shots: [
    { title: ['RANCANG', 'Lapangan *FUTSAL*?'], cam: [[5, 5, 13], [-0.4, 0.8, 1.6], 46, 0.25] },
    { title: ['PERTAMA', 'Gelar *RUMPUT SINTETIS*'], cam: [[4, 7, 13], [-0.2, 0, 1.8], 48, 0.12] },
    { title: ['MASALAH', 'Becek kayak *SAWAH*'], cam: [[3, 5, 10], [-0.2, 0, 2.2], 48, 0.15] },
    { title: ['KENAPA?', 'Tanah *PADAT*'], cam: [[2.6, 0.6, 10.5], [-0.2, -0.6, 4.4], 46, 0.12] },
    { title: ['SOLUSI', 'Lapisan *DRAINASE*'], cam: [[2.6, 0.6, 10.5], [-0.2, -0.6, 4.4], 46, 0.12] },
    { title: ['MASALAH', 'Bola ke *GENTENG TETANGGA*'], cam: [[-2, 5, 11], [3.4, 2.0, 0.0], 50, 0.12] },
    { title: ['KENAPA?', 'Melambung *TINGGI*'], cam: [[-2, 4, 11], [2.2, 2.4, 0.8], 50, 0.12] },
    { title: ['SOLUSI', '*JARING* tinggi'], cam: [[-2, 6, 13], [1.0, 2.0, 1.2], 48, 0.12] },
    { title: ['MASALAH', 'Rumput *PANAS*'], cam: [[1.6, 2.6, 6.5], [-1.2, 0.6, 2.0], 50, 0.15] },
    { title: ['KENAPA?', 'Rumput *PLASTIK*'], cam: [[2.2, 5, 9], [-0.6, 0.6, 1.6], 50, 0.12] },
    { title: ['SOLUSI', 'Pasang *SPRINKLER*'], cam: [[4, 5, 11], [-0.2, 0.4, 1.8], 48, 0.12] },
    { title: ['MASALAH', 'Bola *NGGAK KELIHATAN*'], cam: [[3, 4.5, 10], [-0.4, 0.6, 2.0], 48, 0.15] },
    { title: ['KENAPA?', 'Lampu *REDUP & SILAU*'], cam: [[1.0, 2.0, 8.2], [-2.6, 1.0, 4.2], 50, 0.12] },
    { title: ['SOLUSI', 'Lampu *SOROT TERARAH*'], cam: [[5, 6, 13], [-0.2, 1.4, 1.8], 48, 0.12] },
    { title: ['BERHASIL', 'Futsal *PRIBADI*!'], cam: [[5, 6, 14], [-0.2, 1.0, 1.6], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[2, 5, 14], [3.6, 1.4, 1.2], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.held.visible = n === 1;
    const laid = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0.2, 1.6)) : 1;
    O.turf.visible = laid > 0.01; O.turf.scale.x = Math.max(0.001, laid); O.turf.position.x = FX0 + FW * laid / 2;
    O.puddles.visible = n >= 3 && n <= 4 || (n === 5 && lt < 1.6);
    O.turf.material.color.set(O.puddles.visible ? '#5a8a3a' : '#3fae4a');
    O.drain.visible = f1 > 0.01; O.drain.scale.y = Math.max(0.001, f1);
    O.nets.visible = f2 > 0.01; O.nets.scale.y = Math.max(0.001, f2);
    O.sprinklers.forEach(s => s.visible = f3 > 0.01);
    O.flood.forEach(([l, sp]) => { l.visible = f4 > 0.01; l.scale.y = Math.max(0.001, f4); sp.intensity = (n >= 14 && (n >= 15 ? 1 : f4)) ? 60 * f4 : 0; l.userData.bulb.material.emissiveIntensity = f4 > 0.5 && S.night > 0 ? 1 : 0; });
    O.gardenLamp.userData.bulb.material.emissiveIntensity = (n === 12 || n === 13) ? 1 : 0;
    if (n >= 12 && n <= 14) S.night = 1;
    if (n === 3 || (n === 4 && lt < 0.6)) S.rain = n === 3 ? clamp(1 - lt * 0.5) : 0;
    // friend + ball
    O.friend.g.visible = laid >= 1; O.friend.g.position.set(1.6, 0.1, 2.4); O.friend.g.rotation.y = -1.6;
    C.pose(O.friend, n >= 15 ? 'cheer' : n === 9 ? 'panic' : 'idle', t + 2, { sweat: n === 9 });
    let bp = [0.2, 0.25, 2.2];
    if (laid >= 1) bp = [Math.sin(t * 1.3) * 1.4, 0.25 + Math.abs(Math.sin(t * 2.6)) * 0.4, 2.2];
    if (n === 6) { const k = prog(lt, 0.2, 1.6); bp = [0.2 + k * 5.6, 0.25 + Math.sin(Math.min(1, k) * Math.PI * 0.9) * 5.5 + (k >= 1 ? 2.6 - 5.5 * Math.sin(Math.PI * 0.9) : 0), 2.2 - k * 3.0]; if (k >= 1) bp = [5.8, 3.2, -0.8]; }
    if (n === 7) { const k = (lt * 0.5) % 1; bp = [-0.4 + k * 5.0, 0.25 + Math.sin(k * Math.PI) * 5.2, 1.8 - k * 1.5]; }
    if (n === 8) { const k = (lt * 0.5) % 1; const x = -0.4 + k * 4.2; bp = [Math.min(x, FX1 - 0.25), 0.25 + Math.sin(Math.min(k, 0.8) * Math.PI) * 3.4, 1.8]; }
    O.ball.visible = laid >= 1; O.ball.position.set(...bp); O.ball.rotation.set(t * 4, t * 3, 0);
    if (f3 > 0.5 && n >= 11 && n <= 11) O.sprinklers.forEach(s => S.puffs.push({ at: [s.position.x, 0.2, s.position.z], color: '#bfe3ff', n: 6, spread: 1.2, rise: 0.8, size: 0.1, speed: 0.9 }));
  },
};
const SETS = [
  (S) => { S.owner.at = [-0.4, 0, 2.6]; },
  (S, lt) => { S.owner.at = [-2.2, 0.1, 3.4]; S.owner.pose = 'point'; S.pills.push(pill('Rumput sintetis', [0, 0.1, 3.0], 80, 220, lt, 1.6)); },
  (S, lt) => { S.owner.at = [-1.6, 0.1, 3.0]; S.owner.pose = 'shocked'; S.pills.push(shout('SAWAH?!', [0, 1.4, 2.0], lt, 0.5, -8, 0, -200)); },
  (S, lt, d, t) => { for (let i = 0; i < 4; i++) S.arrows.push(arr(BLUE, [-2.4 + i * 1.6, 1.0, FACE + 0.1], [-2.4 + i * 1.6, 0.12, FACE + 0.1], 1, 0.06)); S.pills.push(pill('Tanah padat', [0, -0.8, FACE], 0, 240, lt, 0.4), pill('Air nggak meresap', [0.8, 0.1, FACE], 120, -260, lt, 1.4)); },
  (S, lt, d, t) => { for (let i = 0; i < 4; i++) { const ph = (t * 0.6 + i / 4) % 1; S.arrows.push(arr(BLUE, [-2.4 + i * 1.6, 0.6 - ph * 0.5, FACE + 0.1], [-2.4 + i * 1.6, 0.0 - ph * 0.5, FACE + 0.1], clamp(lt - 1.0), 0.06)); } S.pills.push(pill('Kerikil', [-1.0, -0.4, FACE], -60, 240, lt, 0.6), pill('Pipa drainase', [2.0, -0.5, FACE], 80, 240, lt, 1.4)); },
  (S, lt) => { S.owner.at = [-0.6, 0.1, 2.4]; S.owner.pose = 'shocked'; S.owner.rot = 1.4; S.neighbor = { pose: 'shocked', rot: -1.6, at: [5.2, 0.75, 2.2] }; S.pills.push(shout('DUK! GENTENG!', [5.8, 4.0, -1.0], lt, 1.5, -6, -60, -60)); },
  (S, lt) => { S.pills.push(pill('Tendangan keras', [0, 0.3, 1.8], -60, 230, lt, 0.4), pill('Jauh lebih tinggi dari pagar', [4.7, 2.1, 1.0], 40, -320, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Jaring tinggi', [FX1 + 0.1, 3.6, FCZ], -40, -260, lt, 0.9)); },
  (S, lt, d, t) => { S.sky = '#fff0b8'; S.owner.at = [-1.2, 0.1 + Math.abs(Math.sin(t * 9)) * 0.25, 2.0]; S.owner.pose = 'panic'; S.owner.sweat = true; S.puffs.push({ at: [-1.2, 0.1, 2.0], color: '#ff7a5a', n: 10, spread: 3, rise: 1.0, size: 0.12, op: 0.6 }); S.pills.push(shout('PANAS! PANAS!', [-1.2, 2.6, 2.0], lt, 0.5, -6, 0, -60)); },
  (S, lt, d, t) => { S.sky = '#fff0b8'; for (let i = 0; i < 4; i++) S.arrows.push(arr(YELLOW, [-4 + i, 9, -4], [-2 + i * 1.2, 0.2, 1.6], clamp((lt - 0.3 - i * 0.1) * 2), 0.07)); S.puffs.push({ at: [0, 0.1, 2.0], color: '#ff7a5a', n: 12, spread: 5, rise: 0.8, size: 0.12, op: 0.6 }); S.pills.push(pill('Rumput dari plastik', [-0.6, 0.1, 2.6], -60, 230, lt, 0.4), pill('Nggak menguapkan air', [0.8, 0.6, 1.4], 80, -260, lt, 1.6)); },
  (S, lt) => { S.pills.push(pill('Sprinkler', [FCX - 2, 0.2, FCZ + 1.5], -60, 240, lt, 0.8), pill('Dinginkan sebelum main', [FCX + 2, 0.6, FCZ - 1.5], 60, -240, lt, 1.6)); },
  (S, lt) => { S.owner.at = [-1.2, 0.1, 2.4]; S.owner.pose = 'scratch'; S.pills.push(shout('BOLANYA MANA?', [0, 2.2, 2.0], lt, 0.5, -6, 0, -120)); },
  (S, lt) => { S.puffs.push({ at: [FX0 + 0.6, 1.1, FZ1 - 0.45], color: '#fff6c0', n: 6, spread: 0.3, rise: 0.3, size: 0.25, speed: 0.6, op: 0.9 }); S.pills.push(pill('Lampu taman biasa', [FX0 + 0.6, 1.2, FZ1 - 0.6], 80, -240, lt, 0.4), pill('Redup & menyilaukan', [FX0 + 0.6, 0.8, FZ1 - 0.6], 120, 200, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Lampu sorot terarah', [FX0 - 0.3, 5.0, FZ0 - 0.3], 80, -160, lt, 0.9), pill('Tiang tinggi', [FX1 + 0.3, 3.0, FZ1 - 0.6], -80, 200, lt, 1.6)); },
  (S) => { S.owner.at = [-1.2, 0.1, 2.4]; },
  (S) => { S.owner.at = [1.0, 0.1, 3.4]; S.neighbor = { pose: 'envy', rot: -1.6, at: [5.5, 0.75, 2.6] }; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
