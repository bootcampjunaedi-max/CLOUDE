// No. 45 — Rumah kucing
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const HX = -1.2, HZ = 0.4; // cat house
const LX = 1.0, LZ = 0.9;  // litter box
const YX0 = -3.4, YX1 = 2.6, YZ0 = -1.6, YZ1 = 3.2; // cat yard
const spec = {
  ownerAt: [3.4, 0, 3.6],
  fence: { x: 4.4, z0: -5, z1: 5, nz: 2.0 },
  build(ctx, O) {
    const { scene } = ctx;
    const house = C.room({ x: -1.2, z: -3.8, w: 8.0, d: 2.2, h: 3.0, front: true, tiles: false, wall: '#ffe9d6' }); scene.add(house);
    const hr = C.gableRoof(8.4, 2.6, 1.0, '#c8553d'); hr.position.set(-1.2, 3.0, -3.8); scene.add(hr);
    O.nbRoof = C.gableRoof(2.0, 4.0, 0.9, '#b04a32'); O.nbRoof.position.set(5.6, 2.6, -0.6); O.nbRoof.rotation.y = Math.PI / 2; scene.add(O.nbRoof);
    const nbw = box(1.6, 2.6, 3.6, '#ffe2b8'); nbw.position.set(5.6, 1.3, -0.6); scene.add(nbw);
    // cat house
    O.ch = new THREE.Group(); O.ch.position.set(HX, 0, HZ); scene.add(O.ch);
    const body = box(1.4, 1.0, 1.2, '#d9a066'); body.position.y = 0.5; O.ch.add(body);
    const door = cyl(0.3, 0.3, 0.05, '#4a2a12', 12); door.rotation.x = Math.PI / 2; door.position.set(0, 0.42, 0.61); O.ch.add(door);
    O.chRoof = new THREE.Group(); O.chRoof.position.y = 1.0; O.ch.add(O.chRoof);
    const rf = C.gableRoof(1.5, 1.3, 0.5, '#3f7fd6', 0.02); O.chRoof.add(rf);
    const cushion = box(0.6, 0.1, 0.4, '#ff8fa3'); cushion.position.set(0, 0.08, 0.85); O.ch.add(cushion);
    // litter box + roofed shelter
    O.lit = new THREE.Group(); O.lit.position.set(LX, 0, LZ); scene.add(O.lit);
    const tray = box(0.9, 0.18, 0.7, '#5b6cff'); tray.position.y = 0.09; O.lit.add(tray);
    O.sand = box(0.8, 0.04, 0.6, '#e6d3a0'); O.sand.position.y = 0.17; O.lit.add(O.sand);
    O.shelter = new THREE.Group(); O.lit.add(O.shelter);
    [[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.45], [0.55, 0.45]].forEach(([x, z]) => { const p = box(0.06, 1.1, 0.06, '#8a5a35'); p.position.set(x, 0.55, z); O.shelter.add(p); });
    const sr = box(1.4, 0.06, 1.2, '#18b36b'); sr.position.y = 1.12; O.shelter.add(sr);
    const back = box(1.2, 0.8, 0.05, '#cfe6d0'); back.position.set(0, 0.5, -0.46); O.shelter.add(back);
    for (let i = 0; i < 3; i++) { const v = box(1.0, 0.04, 0.06, '#556070'); v.position.set(0, 0.95 - i * 0.1, -0.48); v.rotation.x = 0.5; O.shelter.add(v); }
    // net enclosure
    O.net = new THREE.Group(); scene.add(O.net);
    const w = YX1 - YX0, d = YZ1 - YZ0;
    const n1 = C.netWall(w, 2.6); n1.position.set((YX0 + YX1) / 2, 0, YZ1); O.net.add(n1);
    const n2 = C.netWall(d, 2.6); n2.rotation.y = Math.PI / 2; n2.position.set(YX1, 0, (YZ0 + YZ1) / 2); O.net.add(n2);
    const n3 = C.netWall(d, 2.6); n3.rotation.y = Math.PI / 2; n3.position.set(YX0, 0, (YZ0 + YZ1) / 2); O.net.add(n3);
    const n4 = C.netWall(w, d); n4.rotation.x = -Math.PI / 2; n4.position.set((YX0 + YX1) / 2, 2.6, YZ1); O.net.add(n4);
    // low yard fence
    O.lowFence = new THREE.Group(); scene.add(O.lowFence);
    for (let i = 0; i <= 12; i++) { const p = box(0.06, 0.7, 0.06, '#ffffff'); p.position.set(YX0 + i * w / 12, 0.35, YZ1); O.lowFence.add(p); }
    for (let i = 0; i <= 10; i++) { const p = box(0.06, 0.7, 0.06, '#ffffff'); p.position.set(YX1, 0.35, YZ0 + i * d / 10); O.lowFence.add(p); }
    // shade + water bowl
    O.shade = new THREE.Group(); O.shade.position.set(-2.4, 0, 2.2); scene.add(O.shade);
    const pole = cyl(0.04, 0.04, 1.8, '#555'); pole.position.y = 0.9; O.shade.add(pole);
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.4, 8), mat('#ffd23f')); umb.position.y = 1.9; O.shade.add(umb);
    O.bowl = new THREE.Group(); O.bowl.position.set(-1.8, 0, 2.6); scene.add(O.bowl);
    const bw = cyl(0.22, 0.16, 0.1, '#ff6fa3', 12); bw.position.y = 0.05; O.bowl.add(bw); const wt = cyl(0.19, 0.19, 0.02, '#5fb2ff', 12); wt.position.y = 0.1; O.bowl.add(wt);
    O.cat = C.cat('#ff9f43'); scene.add(O.cat);
    O.cat2 = C.cat('#555555'); scene.add(O.cat2);
    O.held = C.sign('RUMAH KUCING', 1.4, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    // micro: paw
    O.m13 = new THREE.Group(); O.micro.add(O.m13);
    const paw = ico(2.0, '#ff9f43', 1); paw.scale.set(1.2, 0.6, 1); O.m13.add(paw);
    [[-1.2, -0.9], [-0.4, -1.3], [0.4, -1.3], [1.2, -0.9]].forEach(([x, y]) => { const b = ico(0.45, '#ff9fb8', 1); b.position.set(x, y, 1.6); O.m13.add(b); });
    const main = ico(0.9, '#ff9fb8', 1); main.position.set(0, -0.1, 1.6); main.scale.y = 0.7; O.m13.add(main);
    O.mdrops = []; for (let i = 0; i < 4; i++) { const dr = ico(0.15, '#5fb2ff'); O.m13.add(dr); O.mdrops.push(dr); }
  },
  shots: [
    { title: ['RANCANG', 'Rumah *KUCING*?'], cam: [[4, 4, 12], [0.4, 0.8, 2.0], 46, 0.25] },
    { title: ['PERTAMA', 'Rumah kayu + *PASIR*'], cam: [[3, 3.4, 8], [0, 0.6, 0.8], 46, 0.12] },
    { title: ['MASALAH', 'Kucing *BASAH KUYUP*'], cam: [[1.6, 2.2, 5.0], [HX, 0.7, HZ + 0.4], 48, 0.15] },
    { title: ['KENAPA?', 'Atap *PAS-PASAN*'], cam: [[1.8, 2.2, 4.4], [HX, 0.9, HZ + 0.4], 48, 0.12] },
    { title: ['SOLUSI', 'Atap *LEBIH LEBAR*'], cam: [[2.4, 2.8, 5.8], [HX, 0.8, HZ + 0.4], 48, 0.12] },
    { title: ['MASALAH', 'Bau *PESING*'], cam: [[2.6, 2.4, 4.6], [LX, 0.4, LZ], 48, 0.15] },
    { title: ['KENAPA?', 'Gas *AMONIA*'], cam: [[2.4, 2.0, 3.8], [LX, 0.3, LZ], 50, 0.12] },
    { title: ['SOLUSI', 'Toilet *BERATAP* + ventilasi'], cam: [[2.8, 2.4, 4.4], [LX, 0.6, LZ], 48, 0.12] },
    { title: ['MASALAH', 'Kucing *KABUR*'], cam: [[-1.0, 5.5, 9.5], [3.4, 1.4, 0.6], 50, 0.12] },
    { title: ['KENAPA?', 'Jago *MEMANJAT*'], cam: [[0.8, 2.4, 7.5], [2.6, 0.9, 2.2], 48, 0.12] },
    { title: ['SOLUSI', 'Pasang *JARING*'], cam: [[4.5, 5, 11], [-0.4, 1.2, 0.8], 48, 0.12] },
    { title: ['MASALAH', 'Kucing *KEPANASAN*'], cam: [[0.8, 1.7, 2.9], [-1.4, 0.3, 2.2], 52, 0.15] },
    { title: ['KENAPA?', 'Keringat *CUMA DI KAKI*'], cam: [[100, 0, 10], [100, -0.3, 0], 50, 0.1] },
    { title: ['SOLUSI', '*TEDUHAN* + air minum'], cam: [[0.8, 2.0, 3.0], [-2.0, 0.7, 2.2], 52, 0.12] },
    { title: ['BERHASIL', 'Kering, wangi, *ADEM*'], cam: [[4.5, 5, 11], [-0.4, 1.0, 0.8], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[3, 4.5, 12], [3.0, 1.2, 1.8], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.held.visible = n === 1;
    const built = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0.2, 1.2)) : 1;
    O.ch.visible = O.lit.visible = built > 0.01; O.ch.scale.setScalar(Math.max(0.001, built)); O.lit.scale.setScalar(Math.max(0.001, built));
    O.chRoof.scale.set(1 + 0.45 * f1, 1, 1 + 0.8 * f1); O.chRoof.position.z = 0.25 * f1;
    O.sand.material.color.set((n >= 6 && n <= 7) || (n === 8 && lt < 1.2) ? '#c9b45a' : '#e6d3a0');
    O.shelter.visible = f2 > 0.01; O.shelter.scale.y = Math.max(0.001, f2);
    O.net.visible = f3 > 0.01; O.net.scale.y = Math.max(0.001, f3);
    O.lowFence.visible = built > 0.5;
    O.shade.visible = f4 > 0.01; O.shade.scale.setScalar(Math.max(0.001, f4));
    O.bowl.visible = f4 > 0.01;
    // cat
    const c = O.cat; c.visible = built >= 1; c.rotation.set(0, 0, 0); c.scale.setScalar(1);
    let cp = [HX + Math.sin(t * 0.6) * 0.8, 0, HZ + 1.2], ry = Math.cos(t * 0.6) > 0 ? Math.PI / 2 : -Math.PI / 2;
    if (n === 3 || n === 4) { cp = [HX + 0.3, 0, HZ + 0.85]; ry = 0; }
    if (n >= 6 && n <= 8) { cp = [LX - 0.9, 0, LZ + 0.5]; ry = Math.PI / 2; }
    if (n === 9) { const k = prog(lt, 0.3, 1.6); cp = [0.8 + k * 4.6, Math.sin(Math.min(k, 1) * Math.PI) * 2.0 + (k >= 1 ? 2.5 : 0) * 0 + k * 2.6, 1.8 - k * 2.0]; ry = Math.PI / 2 - 0.3; if (k >= 1) { cp = [5.4, 3.0, -0.4]; ry = -Math.PI / 2 + Math.sin(t * 2) * 0.4; } }
    if (n === 10) { const k = (lt * 0.5) % 1; cp = [YX1 - 0.15, k < 0.5 ? k * 1.6 : 0.8 + (k - 0.5) * 0.2, 2.2]; ry = Math.PI / 2; c.rotation.z = k < 0.5 ? Math.PI / 2.4 : 0; }
    if (n === 12 || (n === 14 && lt < 1.4)) { cp = [-1.4, 0, 2.4]; ry = 0.4; c.scale.set(1.2, 0.5, 1.2); }
    if (n === 14 && lt >= 1.4 || n >= 15) { cp = [-2.2, 0, 2.3]; ry = 0.6; }
    c.position.set(...cp); c.rotation.y = ry;
    O.cat2.visible = n === 16; O.cat2.position.set(-1.6, 0, 2.6); O.cat2.rotation.y = -0.6;
    O.m13.visible = n === 13;
    O.mdrops.forEach((dr, i) => { const ph = (lt * 0.6 + i / 4) % 1; dr.position.set(-1.2 + i * 0.8, -1.4 - ph * 1.4, 1.8); });
    if (n === 3 || n === 4) S.rain = 1;
  },
};
const SETS = [
  (S) => { S.owner.at = [1.0, 0, 2.6]; },
  (S, lt) => { S.owner.at = [2.4, 0, 2.8]; S.owner.pose = 'point'; S.owner.rot = -0.7; S.pills.push(pill('Rumah kayu', [HX, 1.2, HZ], -60, -240, lt, 0.9), pill('Bak pasir', [LX, 0.2, LZ], 100, 220, lt, 1.5)); },
  (S, lt) => { S.pills.push(shout('MEOOONG!', [HX, 2.0, HZ], lt, 0.5, -8, 0, -100)); },
  (S, lt, d, t) => { for (let i = 0; i < 3; i++) { const ph = (t * 1.4 + i / 3) % 1; S.arrows.push(arr(BLUE, [HX - 0.6 + i * 0.6 + 0.5, 2.4 - ph * 1.4, HZ + 1.8], [HX - 0.6 + i * 0.6, 1.4 - ph * 1.2, HZ + 0.9], 1, 0.04)); } S.pills.push(pill('Atap pas-pasan', [HX, 1.3, HZ + 0.6], -60, -240, lt, 0.4), pill('Hujan tampias', [HX + 0.4, 0.6, HZ + 1.0], 120, 200, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Atap lebih lebar', [HX, 1.3, HZ + 1.0], 100, -220, lt, 0.8)); },
  (S, lt) => { S.owner.at = [2.4, 0, 2.2]; S.owner.pose = 'coverEars'; S.owner.rot = -0.8; S.puffs.push({ at: [LX, 0.2, LZ], color: '#e0d26a', n: 10, spread: 0.6, rise: 1.4, size: 0.16, op: 0.7 }); S.pills.push(shout('PESING!', [LX, 1.4, LZ], lt, 0.5, -8, 0, -100)); },
  (S, lt) => { S.puffs.push({ at: [LX, 0.2, LZ], color: '#e0d26a', n: 10, spread: 0.6, rise: 1.4, size: 0.16, op: 0.7 }); S.pills.push(pill('Pasir kena urin', [LX, 0.2, LZ + 0.2], 80, 220, lt, 0.4), pill('Melepas amonia', [LX, 1.0, LZ], -60, -240, lt, 1.4)); },
  (S, lt, d, t) => { for (let i = 0; i < 2; i++) { const ph = (t * 0.6 + i / 2) % 1; S.arrows.push(arr('#cfe8ff', [LX - 0.2 + i * 0.4, 0.6, LZ - 0.2], [LX - 0.2 + i * 0.4, 0.95, LZ - 0.8 - ph * 0.4], clamp(lt - 1.0), 0.04)); } S.pills.push(pill('Toilet beratap', [LX, 1.15, LZ], 80, -240, lt, 0.6), pill('Ventilasi', [LX, 0.9, LZ - 0.48], -120, -160, lt, 1.4)); },
  (S, lt) => { S.owner.at = [1.6, 0, 3.6]; S.owner.pose = 'panic'; S.owner.rot = 0.8; S.neighbor = { pose: 'shocked', rot: -1.6, at: [5.0, 0.75, 2.4] }; S.pills.push(shout('KE GENTENG!', [5.0, 4.0, -0.4], lt, 1.4, -6, -120, -60)); },
  (S, lt) => { S.pills.push(pill('Kucing jago memanjat', [YX1, 1.0, 2.2], -120, -260, lt, 0.4), pill('Pagar biasa nggak menahan', [YX1, 0.4, 1.0], 80, 240, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Jaring di sekeliling', [YX1, 2.0, 1.0], 100, -240, lt, 0.9)); },
  (S, lt, d, t) => { S.sky = '#fff0b8'; S.puffs.push({ at: [-1.4, 0.3, 2.4], color: '#ff7a5a', n: 8, spread: 0.6, rise: 0.8, size: 0.1, op: 0.6 }); for (let i = 0; i < 3; i++) S.arrows.push(arr(YELLOW, [-4 + i * 0.5, 7, -2], [-1.6 + i * 0.3, 0.5, 2.3], clamp((lt - 0.3 - i * 0.1) * 2), 0.06)); S.pills.push(shout('LEMAS...', [-1.4, 1.4, 2.4], lt, 0.5, -6, 0, -120)); },
  (S, lt) => { S.micro = true; S.badge = '×50'; S.pills.push(pill('Telapak kaki', [100, -0.2, 1.6], 120, -360, lt, 0.4), pill('Satu-satunya tempat berkeringat', [100, -2.2, 1.8], 0, 300, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Teduhan', [-2.4, 2.0, 2.2], -60, -240, lt, 0.7), pill('Air minum', [-1.8, 0.15, 2.6], 120, 220, lt, 1.5)); },
  (S) => { S.owner.at = [2.0, 0, 3.8]; },
  (S) => { S.owner.at = [1.6, 0, 3.8]; S.neighbor = { pose: 'envy', rot: -1.6, at: [5.0, 0.75, 2.6] }; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
