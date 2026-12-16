// No. 12 — Tangga putar ke loteng
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const PX = 0.4, PZ = -0.8, NSTEP = 14, DA = 0.45, RISE = 0.23, CEIL = 3.3;
const stepPos = (k, r = 0.62) => { const a = k * DA; return [PX + Math.cos(a) * r, (k + 1) * RISE, PZ - Math.sin(a) * r]; };

const spec = {
  ownerAt: [2.2, 0.15, 2.2],
  fence: { x: 5.6, z0: -5, z1: 5, nz: 2.6 },
  build(ctx, O) {
    const { scene } = ctx;
    const room = C.room({ x: 0, z: -0.6, w: 8.6, d: 6.4, h: 5.8, wall: '#cfe6d0', floor: '#e6d6bf' }); scene.add(room);
    const roof = C.gableRoof(9.2, 7.0, 1.6, '#4f6db8'); roof.position.set(0, 5.8, -0.6); scene.add(roof);
    // ceiling with a hole around the stair (hole x: PX-1.3..PX+1.3, z: PZ-1.3..PZ+1.3)
    const hx0 = PX - 1.3, hx1 = PX + 1.3, hz0 = PZ - 1.3, hz1 = PZ + 1.3, X0 = -4.3, X1 = 4.3, Z0 = -3.8, Z1 = 2.6;
    const slab = (x0, x1, z0, z1) => { const s = box(x1 - x0, 0.22, z1 - z0, '#efe8dc'); s.position.set((x0 + x1) / 2, CEIL, (z0 + z1) / 2); scene.add(s); const c = box(x1 - x0, 0.23, 0.04, '#ff9fb8'); c.position.set((x0 + x1) / 2, CEIL, z1 + 0.02); if (z1 === Z1) scene.add(c); return s; };
    slab(X0, hx0, Z0, Z1); slab(hx1, X1, Z0, Z1); slab(hx0, hx1, Z0, hz0); slab(hx0, hx1, hz1, Z1);
    O.lip = box(1.5, 0.22, 2.6, '#e6dccb'); O.lip.position.set(hx1 - 0.75, CEIL, PZ); scene.add(O.lip);
    // loteng stuff
    [[-3, -2.8, '#c49a6c'], [-2.2, -3.0, '#b5895c'], [2.8, -2.6, '#d4aa78'], [3.4, 0.6, '#8fb8de']].forEach(([x, z, c]) => { const b = box(0.8, 0.7, 0.8, c); b.position.set(x, CEIL + 0.46, z); scene.add(b); });
    const mat_ = box(1.8, 0.2, 1.2, '#ff8fa3'); mat_.position.set(-2.4, CEIL + 0.2, 0.8); scene.add(mat_);
    // sofa downstairs
    const sofa = box(2.2, 0.5, 0.9, '#5b6cff'); sofa.position.set(-2.6, 0.4, -2.9); scene.add(sofa); const sb = box(2.2, 0.6, 0.25, '#4a59e0'); sb.position.set(-2.6, 0.85, -3.3); scene.add(sb);
    // stair
    O.stair = new THREE.Group(); scene.add(O.stair);
    O.pole = cyl(0.09, 0.09, CEIL + 1.0, '#3d4450'); O.pole.position.set(PX, (CEIL + 1.0) / 2, PZ); O.stair.add(O.pole);
    O.steps = []; O.anti = [];
    for (let k = 0; k < NSTEP; k++) {
      const g = new THREE.Group(); const [x, y, z] = stepPos(k, 0); g.position.set(PX, y, PZ); g.rotation.y = k * DA;
      const s = box(1.15, 0.07, 0.48, '#a7b0bb'); s.position.x = 0.62; g.add(s);
      const a = box(0.9, 0.02, 0.32, '#222'); a.position.set(0.66, 0.045, 0); g.add(a); O.anti.push(a);
      const ay = box(0.9, 0.021, 0.06, '#ffd23f'); ay.position.set(0.66, 0.046, 0.12); g.add(ay); O.anti.push(ay);
      O.stair.add(g); O.steps.push(g);
    }
    // railing: outer handrail as segments + balusters
    O.balSparse = new THREE.Group(); O.balDense = new THREE.Group(); O.stair.add(O.balSparse, O.balDense);
    for (let k = 0; k < NSTEP; k++) {
      const p = stepPos(k, 1.17), q = stepPos(k + 1, 1.17);
      O.stair.add(C.pipeBetween([p[0], p[1] + 0.9, p[2]], [q[0], q[1] + 0.9, q[2]], 0.03, '#3d4450'));
      if (k % 3 === 0) O.balSparse.add(C.pipeBetween([p[0], p[1], p[2]], [p[0], p[1] + 0.9, p[2]], 0.02, '#3d4450'));
      for (let j = 0; j < 4; j++) { const a = (k + j / 4) * DA, x = PX + Math.cos(a) * 1.17, z = PZ - Math.sin(a) * 1.17, y = (k + 1) * RISE; O.balDense.add(C.pipeBetween([x, y, z], [x, y + 0.9, z], 0.015, '#3d4450')); }
    }
    O.plates = new THREE.Group(); scene.add(O.plates);
    [0.03, CEIL - 0.14].forEach(y => { const p = cyl(0.3, 0.3, 0.06, '#ffb020', 8); p.position.set(PX, y + 0.02, PZ); O.plates.add(p); for (let i = 0; i < 4; i++) { const b = cyl(0.03, 0.03, 0.1, '#555', 6); b.position.set(PX + Math.cos(i * 1.57) * 0.22, y + 0.06, PZ + Math.sin(i * 1.57) * 0.22); O.plates.add(b); } });
    O.kid = C.person({ shirt: '#ffd23f', pants: '#18b36b', scale: 0.55, hair: '#5a3a1a' }); scene.add(O.kid.g);
    O.held = C.sign('TANGGA', 1.0, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    // micro: smooth vs rough
    O.m9 = new THREE.Group(); O.micro.add(O.m9);
    const plate = box(12, 1.2, 2, '#a7b0bb'); plate.position.y = -1.5; O.m9.add(plate);
    const sock = ico(1.6, '#ffffff', 1); sock.scale.set(2.2, 0.8, 1); sock.position.set(0, 0.2, 0); O.m9.add(sock); O.m9sock = sock;
  },
  shots: [
    { title: ['RANCANG', 'Tangga *PUTAR*?'], cam: [[4, 4, 12], [1, 1.4, 0.5], 46, 0.25] },
    { title: ['PERTAMA', 'Hemat *TEMPAT*'], cam: [[5, 5.5, 13], [0.4, 2.2, -0.8], 48, 0.12] },
    { title: ['MASALAH', 'Tangga *GOYANG*'], cam: [[3.5, 3.5, 7.5], [0.4, 2.0, -0.8], 50, 0.15] },
    { title: ['KENAPA?', 'Tiang *TAK DIIKAT*'], cam: [[2.6, 2.4, 6], [0.4, 1.8, -0.8], 52, 0.12] },
    { title: ['SOLUSI', 'Tiang *DIANGKUR*'], cam: [[2.8, 2.6, 6.5], [0.4, 1.7, -0.8], 52, 0.12] },
    { title: ['MASALAH', 'Kepala *KEPENTOK*'], cam: [[3.2, 4.2, 5.5], [0.8, 3.2, -0.8], 50, 0.15] },
    { title: ['KENAPA?', 'Lubang *KEKECILAN*'], cam: [[3.0, 3.8, 6.0], [0.8, 3.1, -0.8], 50, 0.12] },
    { title: ['SOLUSI', 'Ruang bebas *±2 M*'], cam: [[3.4, 4.0, 6.5], [0.8, 3.0, -0.8], 50, 0.12] },
    { title: ['MASALAH', 'Kaus kaki *KEPELESET*'], cam: [[2.8, 2.4, 4.6], [0.9, 1.3, -0.6], 50, 0.15] },
    { title: ['KENAPA?', 'Besi *HALUS*'], cam: [[100, 0.5, 13], [100, 0, 0], 50, 0.1] },
    { title: ['SOLUSI', 'Permukaan *ANTISLIP*'], cam: [[2.5, 3.2, 4.2], [0.8, 1.2, -0.7], 50, 0.15] },
    { title: ['MASALAH', 'Anak hampir *JATUH*'], cam: [[3.4, 2.4, 5.2], [1.1, 1.6, -0.4], 50, 0.15] },
    { title: ['KENAPA?', 'Celah *KELEBARAN*'], cam: [[3.0, 2.2, 4.4], [1.2, 1.7, -0.4], 50, 0.12] },
    { title: ['SOLUSI', 'Railing *RAPAT*'], cam: [[3.2, 2.4, 4.8], [1.1, 1.7, -0.5], 50, 0.12] },
    { title: ['BERHASIL', 'Kokoh & *AMAN*'], cam: [[5, 5, 13], [0.4, 2.2, -0.6], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[4.5, 4.5, 14], [4.6, 1.8, 1.5], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const built = n === 1 ? 0 : n === 2 ? eo(prog(lt, 0.2, 1.6)) : 1;
    O.stair.visible = built > 0.01;
    O.steps.forEach((s, k) => { const v = clamp(built * NSTEP - k); s.scale.setScalar(Math.max(0.001, v)); });
    O.pole.scale.y = Math.max(0.001, built);
    O.held.visible = n === 1;
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.plates.visible = f1 > 0.01; O.plates.scale.set(1, Math.max(0.001, f1), 1);
    O.stair.rotation.z = n === 3 ? Math.sin(t * 11) * 0.025 : 0; O.stair.position.x = n === 3 ? Math.sin(t * 11) * 0.06 : 0;
    O.lip.visible = f2 < 0.99; O.lip.scale.x = Math.max(0.001, 1 - f2); O.lip.position.x = PX + 1.3 - 0.75 * (1 - f2);
    O.anti.forEach((a, i) => { const k = n === 11 ? clamp((lt - 0.4) * 3 - Math.floor(i / 2) * 0.2) : f3; a.visible = k > 0.01; a.scale.x = Math.max(0.001, k); });
    O.balDense.visible = f4 > 0.01; O.balDense.scale.y = Math.max(0.001, f4);
    O.balSparse.visible = !O.balDense.visible;
    // kid
    O.kid.g.visible = n >= 12 && n <= 16;
    if (O.kid.g.visible) { const [x, y, z] = stepPos(5, 1.0); O.kid.g.position.set(x, y + 0.04, z); O.kid.g.rotation.y = n >= 15 ? 0.3 : -0.6; C.pose(O.kid, n === 12 ? 'panic' : n >= 15 ? 'cheer' : 'idle', t + 2); if (n === 12) { O.kid.g.position.x += Math.min(0.35, lt * 0.25); O.kid.g.rotation.z = -Math.min(0.5, lt * 0.3); } else O.kid.g.rotation.z = 0; }
    O.m9.visible = n === 10; O.m9sock.position.x = n === 10 ? -2 + ((lt * 1.6) % 4) : 0;
  },
};
const onStep = (S, k, rot = 0) => { const [x, y, z] = stepPos(k, 0.7); S.owner.at = [x, y + 0.04, z]; S.owner.rot = rot; };
const SETS = [
  (S) => { S.owner.at = [1.5, 0.15, 1.8]; },
  (S, lt) => { S.owner.at = [-1.4, 0.15, 1.2]; S.owner.pose = 'point'; S.pills.push(pill('Tangga putar besi', [PX + 0.6, 2.0, PZ], 160, -200, lt, 1.6)); },
  (S, lt) => { onStep(S, 6, 2.0); S.pills.push(shout('NAIK PERAHU?!', [0.4, 3.0, 0], lt, 0.5, -6, 0, -120)); },
  (S, lt, d, t) => {
    S.arrows.push(arr(RED, [PX - 0.5, 0.35, PZ + 0.5], [PX + 0.5, 0.35, PZ + 0.5], Math.abs(Math.sin(t * 3)), 0.05));
    S.arrows.push(arr(RED, [PX - 0.5, CEIL - 0.35, PZ + 0.5], [PX + 0.5, CEIL - 0.35, PZ + 0.5], Math.abs(Math.sin(t * 3 + 1)), 0.05));
    S.pills.push(pill('Satu tiang tengah', [PX, 1.6, PZ], -160, -200, lt, 0.4), pill('Tidak diikat kuat', [PX, 0.1, PZ], 160, 200, lt, 1.4));
  },
  (S, lt) => { S.owner.at = [-1.4, 0.15, 1.2]; S.pills.push(pill('Angkur ke balok', [PX, CEIL - 0.12, PZ], 120, -160, lt, 0.6), pill('Angkur ke lantai', [PX, 0.05, PZ], 130, 160, lt, 1.3)); },
  (S, lt, d, t) => {
    onStep(S, 11, 0.8); S.owner.pose = 'shocked';
    S.puffs.push({ at: [S.owner.at[0], S.owner.at[1] + 1.95, S.owner.at[2]], color: '#ffd23f', n: 6, spread: 0.5, rise: 0.4, size: 0.12, speed: 1.4 });
    S.pills.push(shout('DUK!', [S.owner.at[0], CEIL + 0.4, S.owner.at[2]], lt, 0.4, -10, 40, -60));
  },
  (S, lt) => {
    onStep(S, 11, 0.8); S.owner.pose = 'scratch';
    S.arrows.push(arr(RED, [PX + 1.6, CEIL - 0.1, PZ + 0.4], [PX + 1.6, 2.75 + 0.1, PZ + 0.4], 1, 0.04), arr(RED, [PX + 1.6, 2.75 + 0.1, PZ + 0.4], [PX + 1.6, CEIL - 0.1, PZ + 0.4], 1, 0.04));
    S.pills.push(pill('Lubang plafon kecil', [PX + 1.0, CEIL + 0.1, PZ], 80, -260, lt, 0.4), pill('Ruang kepala kurang', [PX + 1.6, 3.0, PZ + 0.4], 180, 160, lt, 1.4));
  },
  (S, lt) => {
    onStep(S, 11, 0.8); S.owner.pose = 'relieved';
    const [x, y, z] = stepPos(11, 0.7);
    S.arrows.push(arr(GREEN, [x + 0.2, y + 0.1, z + 0.6], [x + 0.2, y + 2.0, z + 0.6], clamp(lt - 0.6), 0.04), arr(GREEN, [x + 0.2, y + 2.0, z + 0.6], [x + 0.2, y + 0.1, z + 0.6], clamp(lt - 0.6), 0.04));
    S.pills.push(pill('Ruang bebas ±2 meter', [x + 0.2, y + 1.1, z + 0.6], 190, 80, lt, 1.0));
  },
  (S, lt) => { onStep(S, 4, 2.2); S.owner.pose = 'panic'; S.pills.push(shout('WAAA!', [1.0, 2.4, -0.3], lt, 0.4, -10, -100, -120), pill('Pakai kaus kaki', stepPos(4, 0.7), -160, 200, lt, 1.3)); },
  (S, lt) => { S.micro = true; S.badge = '×1000'; S.pills.push(pill('Permukaan halus', [100, -1.0, 1], 0, 300, lt, 0.4), pill('Gesekan kecil', [100, 0.8, 1], 0, -360, lt, 1.4)); },
  (S, lt) => { onStep(S, 3, 2.2); S.owner.pose = 'relieved'; S.pills.push(pill('Antislip', stepPos(5, 0.65), 150, -160, lt, 1.2)); },
  (S, lt) => { S.owner.at = [-1.4, 0.15, 1.4]; S.owner.pose = 'shocked'; S.owner.rot = 0.8; S.pills.push(shout('AWAS!', [1.6, 2.6, 0], lt, 0.4, -8, 0, -150)); },
  (S, lt, d, t) => {
    const p = stepPos(6, 1.17), q = stepPos(9, 1.17);
    S.arrows.push(arr(RED, [p[0], p[1] + 0.45, p[2]], [q[0], p[1] + 0.45, q[2]], 1, 0.03), arr(RED, [q[0], p[1] + 0.45, q[2]], [p[0], p[1] + 0.45, p[2]], 1, 0.03));
    S.pills.push(pill('Jeruji terlalu jarang', [(p[0] + q[0]) / 2, p[1] + 0.5, (p[2] + q[2]) / 2], 180, -220, lt, 0.4), pill('Badan anak lolos', stepPos(5, 1.0), -140, 220, lt, 1.4));
  },
  (S, lt) => { S.owner.at = [-1.4, 0.15, 1.4]; S.pills.push(pill('Celah ≤ 10 cm', stepPos(7, 1.17), 160, -200, lt, 1.0)); },
  (S) => { onStep(S, 9, 1.0); },
  (S) => { S.neighbor.at = [6.3, 0.75, 2.6]; S.owner.at = [3.0, 0.15, 1.8]; },
];
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
