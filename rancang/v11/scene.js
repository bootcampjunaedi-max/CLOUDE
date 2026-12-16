// No. 11 — Carport
import * as C from '../common.js';
const { THREE, box, cyl, ico, mat, prog, eo, eio, popIn, clamp, fixK, pill, shout, arr, BLUE, YELLOW, RED, GREEN } = C;

const POSTS = [[-0.9, -2.6], [-0.9, 2.6], [3.9, -2.6], [3.9, 2.6]];
const spec = {
  ownerAt: [0.5, 0.15, 3.6],
  fence: { x: 5.2, z0: -5, z1: 5, nz: 0.5 },
  build(ctx, O) {
    const { scene } = ctx;
    // house + teras
    const house = C.room({ x: -4.2, z: -1.2, w: 4.2, d: 5.6, h: 3.2, front: true, tiles: false }); scene.add(house);
    const hr = C.gableRoof(4.6, 6.0, 1.3); hr.position.set(-4.2, 3.2, -1.2); hr.rotation.y = Math.PI / 2; scene.add(hr);
    const door = box(0.9, 2.0, 0.06, '#8a5a35'); door.position.set(-2.08, 1.15, 0.4); door.rotation.y = Math.PI / 2; scene.add(door);
    O.teras = box(1.0, 0.3, 5.6, '#e8d9c4'); O.teras.position.set(-1.6, 0.15, -1.2); scene.add(O.teras);
    O.chair = new THREE.Group(); const cs = box(0.5, 0.08, 0.5, '#5aa0e0'); cs.position.y = 0.75; O.chair.add(cs); const cb = box(0.5, 0.5, 0.08, '#5aa0e0'); cb.position.set(0, 1.0, -0.22); O.chair.add(cb); O.chair.position.set(-1.6, 0, 0.6); O.chair.rotation.y = Math.PI / 2; scene.add(O.chair);
    // floor slab (cut face at front)
    O.slab = box(5.0, 0.25, 6.4, '#c9c4bb'); O.slab.position.set(1.5, 0.12, 0); scene.add(O.slab);
    O.slabCut = box(5.0, 0.25, 0.04, '#ff9fb8'); O.slabCut.position.set(1.5, 0.12, 3.21); scene.add(O.slabCut);
    O.rebar = new THREE.Group(); scene.add(O.rebar);
    for (let i = 0; i < 9; i++) { const r = cyl(0.03, 0.03, 6.3, '#c0582a', 5); r.rotation.x = Math.PI / 2; r.position.set(-0.6 + i * 0.52, 0.07, 0); O.rebar.add(r); const dot = ico(0.05, '#c0582a'); dot.position.set(-0.6 + i * 0.52, 0.07, 3.24); O.rebar.add(dot); }
    O.cracks = new THREE.Group(); scene.add(O.cracks);
    const cr = C.rng(5);
    for (let i = 0; i < 9; i++) { const c = box(0.05, 0.02, 0.6 + cr() * 0.9, '#3a3a3a'); c.position.set(0.6 + cr() * 1.8, 0.26, -1.5 + cr() * 3); c.rotation.y = (cr() - 0.5) * 1.6; O.cracks.add(c); }
    O.oil = new THREE.Group(); scene.add(O.oil);
    for (let i = 0; i < 6; i++) { const s = cyl(0.25 + cr() * 0.25, 0.25 + cr() * 0.25, 0.02, '#2b2622', 10); s.position.set(0.6 + cr() * 1.8, 0.26, 2.2 + cr() * 0.7); O.oil.add(s); }
    O.coat = box(5.0, 0.03, 6.4, '#7fa6c9'); O.coat.position.set(1.5, 0.265, 0); scene.add(O.coat);
    O.car = C.car('#ff5a4a'); O.car.position.set(1.5, 0.25, 0.2); scene.add(O.car);
    // canopy (pivot group so it can wobble)
    O.canopy = new THREE.Group(); O.canopy.position.set(1.5, 0, 0); scene.add(O.canopy);
    O.posts = POSTS.map(([x, z]) => { const p = box(0.16, 2.9, 0.16, '#3d4450'); p.position.set(x - 1.5, 1.45, z); O.canopy.add(p); return p; });
    const roof = new THREE.Group(); roof.position.set(0, 2.95, 0); roof.rotation.z = 0.12; O.canopy.add(roof);
    const sheet = box(5.6, 0.08, 6.0, '#9ec8e8', { transparent: true, opacity: 0.85 }); roof.add(sheet);
    for (let i = 0; i < 6; i++) { const rib = box(5.6, 0.1, 0.06, '#3d4450'); rib.position.set(0, -0.06, -2.8 + i * 1.12); roof.add(rib); }
    O.braces = new THREE.Group(); O.canopy.add(O.braces);
    POSTS.forEach(([x, z]) => { const s = Math.sign(x - 1.5); const b = box(0.08, 1.1, 0.08, '#ffb020'); b.position.set(x - 1.5 - s * 0.35, 2.45, z); b.rotation.z = s * 0.7; O.braces.add(b); });
    [-2.6, 2.6].forEach(z => { const b = box(4.8, 0.1, 0.1, '#ffb020'); b.position.set(0, 2.75, z); O.braces.add(b); });
    // gutter + downspout at low edge (x≈-1.3)
    O.gutter = new THREE.Group(); scene.add(O.gutter);
    const gt = box(0.25, 0.2, 6.0, '#e9eef2'); gt.position.set(-1.25, 2.55, 0); O.gutter.add(gt);
    const ds = cyl(0.07, 0.07, 2.5, '#e9eef2'); ds.position.set(-1.25, 1.3, 2.9); O.gutter.add(ds);
    const drain = box(0.3, 0.05, 6.4, '#556070'); drain.position.set(-0.85, 0.26, 0); O.gutter.add(drain);
    // footings (anchor) under posts, seen through cut
    O.footings = new THREE.Group(); scene.add(O.footings);
    POSTS.forEach(([x, z]) => { const f = box(0.7, 0.8, 0.7, '#9b968c'); f.position.set(x, -0.4, z); O.footings.add(f); const pl = box(0.36, 0.05, 0.36, '#ffb020'); pl.position.set(x, 0.28, z); O.footings.add(pl); });
    O.shallow = new THREE.Group(); scene.add(O.shallow);
    POSTS.forEach(([x, z]) => { const s = box(0.16, 0.3, 0.16, '#3d4450'); s.position.set(x, -0.1, z); O.shallow.add(s); });
    O.held = C.sign('CARPORT', 1.2, 0.4); O.owner.root.add(O.held); O.held.position.set(0, 2.25, 0.1);
    // micro diagrams
    O.m7 = new THREE.Group(); O.micro.add(O.m7);
    const beam = box(9, 1.2, 1.5, '#c9c4bb'); beam.position.y = 1; O.m7.add(beam);
    O.m7beam = beam;
    const wheel = cyl(0.8, 0.8, 0.6, '#333', 12); wheel.rotation.x = Math.PI / 2; wheel.position.set(0, 2.4, 0); O.m7.add(wheel);
    [[-4, 0], [4, 0]].forEach(([x]) => { const s = box(1, 1.6, 1.6, '#7d5233'); s.position.set(x, -0.4, 0); O.m7.add(s); });
    O.m10 = new THREE.Group(); O.micro.add(O.m10);
    const soil = box(12, 5, 1.2, '#9a6a43'); soil.position.y = -2.5; O.m10.add(soil);
    const grass = box(12, 0.3, 1.3, '#7ccf6a'); grass.position.y = 0.1; O.m10.add(grass);
    O.m10post = new THREE.Group(); O.m10.add(O.m10post);
    const mp = box(0.5, 6.5, 0.5, '#3d4450'); mp.position.y = 2.6; O.m10post.add(mp);
    const mroof = box(4, 0.3, 1, '#9ec8e8'); mroof.position.set(1, 5.9, 0); O.m10post.add(mroof);
    O.m13 = new THREE.Group(); O.micro.add(O.m13);
    const cr2 = C.rng(9);
    for (let i = 0; i < 40; i++) { const g = ico(0.55 + cr2() * 0.4, ['#c9c4bb', '#b5afa4', '#d8d3ca'][i % 3]); g.position.set(-5 + (i % 8) * 1.4 + cr2() * 0.3, -3.2 + Math.floor(i / 8) * 1.2, 0); O.m13.add(g); }
    O.oilDrops = []; for (let i = 0; i < 6; i++) { const dr = ico(0.3, '#2b2622'); O.m13.add(dr); O.oilDrops.push(dr); }
  },
  shots: [
    { title: ['RANCANG', 'Bikin *CARPORT*?'], cam: [[5, 5, 14], [0.5, 1.2, 2], 46, 0.25] },
    { title: ['PERTAMA', 'Pasang *KANOPI*'], cam: [[8, 7, 17], [0.5, 1.6, 0], 48, 0.12] },
    { title: ['MASALAH', 'Teras *BANJIR*'], cam: [[3.5, 4, 9.5], [-1.4, 1.2, 0], 48, 0.15] },
    { title: ['KENAPA?', 'Air *TANPA JALUR*'], cam: [[2.5, 3.6, 8], [-1.2, 1.8, 0.5], 50, 0.15] },
    { title: ['SOLUSI', '*TALANG* + miring'], cam: [[3.0, 3.8, 9], [-1.1, 1.4, 0.5], 48, 0.12] },
    { title: ['MASALAH', 'Lantai *RETAK*'], cam: [[4.5, 6.5, 8], [1.5, 0, 0.5], 48, 0.15] },
    { title: ['KENAPA?', 'Beton lemah *DITARIK*'], cam: [[100, 1.8, 21], [100, 1.2, 0], 50, 0.1] },
    { title: ['SOLUSI', 'Beton *BERTULANG*'], cam: [[3.5, 2.2, 7.5], [1.5, 0, 3], 46, 0.15] },
    { title: ['MASALAH', 'Kanopi *GOYANG*'], cam: [[7, 6, 14], [1.5, 1.8, 0], 48, 0.12] },
    { title: ['KENAPA?', 'Tiang *DANGKAL*'], cam: [[100, 1.5, 21], [100, 1.0, 0], 50, 0.1] },
    { title: ['SOLUSI', '*ANGKUR* + rangka'], cam: [[6.5, 4.5, 12], [1.5, 1.4, 0], 48, 0.12] },
    { title: ['MASALAH', 'Noda *OLI*'], cam: [[2.5, 5.0, 7.5], [1.5, 0.3, 2.2], 46, 0.15] },
    { title: ['KENAPA?', 'Oli *MERESAP*'], cam: [[100, 0, 10], [100, -1.6, 0], 50, 0.1] },
    { title: ['SOLUSI', 'Lantai *PELAPIS*'], cam: [[4, 6, 8], [1.5, 0.2, 0.6], 46, 0.12] },
    { title: ['BERHASIL', 'Kering, *KOKOH*, bersih'], cam: [[8, 7, 17], [0.5, 1.4, 0], 48, 0.12] },
    { title: ['SELAMAT', 'Tetangga *IRI*'], cam: [[5.5, 5, 15], [2.8, 1.5, 1], 48, 0.08] },
  ],
  apply(S, O, n, lt, t, d) {
    const built = n >= 2, k2 = n === 2 ? eo(prog(lt, 0.2, 1.4)) : 1;
    O.canopy.visible = built; O.canopy.scale.y = Math.max(0.001, built ? k2 : 0);
    O.car.visible = built; O.held.visible = n === 1;
    O.slab.visible = O.slabCut.visible = true;
    const f1 = fixK(n, lt, 0), f2 = fixK(n, lt, 1), f3 = fixK(n, lt, 2), f4 = fixK(n, lt, 3);
    O.gutter.visible = f1 > 0.01; O.gutter.scale.y = Math.max(0.001, f1);
    O.cracks.visible = n >= 6 && n <= 7 || (n === 8 && lt < 1.0);
    O.rebar.visible = f2 > 0.3;
    O.braces.visible = f3 > 0.01; O.braces.scale.setScalar(Math.max(0.001, f3));
    O.footings.visible = f3 > 0.01; O.shallow.visible = !O.footings.visible;
    O.oil.visible = n >= 12 && n <= 13 || (n === 14 && lt < 1.2);
    O.coat.visible = f4 > 0.01; O.coat.scale.x = Math.max(0.001, f4);
    // wobble on line 9
    O.canopy.rotation.z = n === 9 ? Math.sin(t * 9) * 0.05 * clamp(lt) : 0;
    O.canopy.rotation.x = n === 9 ? Math.sin(t * 7 + 1) * 0.03 * clamp(lt) : 0;
    // car drives in on line 6/7? subtle bounce
    O.car.position.y = 0.25 + (n === 6 ? Math.abs(Math.sin(t * 6)) * 0.03 : 0);
    // micro groups
    O.m7.visible = n === 7; O.m10.visible = n === 10; O.m13.visible = n === 13;
    if (n === 7) { const b = eio(prog(lt, 0.5, 1.8)); O.m7beam.scale.y = 1; O.m7beam.rotation.z = 0; O.m7beam.position.y = 1 - b * 0.25; }
    if (n === 10) O.m10post.rotation.z = Math.sin(t * 5) * 0.12 * clamp(lt - 0.4);
    if (n === 13) O.oilDrops.forEach((dr, i) => { const ph = (lt * 0.5 + i / 6) % 1; dr.position.set(-3.6 + i * 1.4, 1.5 - ph * 4.6, 0.6); });
  },
};
const SETS = [
  (S) => { S.owner.at = [0.5, 0.15, 3.6]; },
  (S, lt) => { S.owner.at = [-0.2, 0.15, 3.6]; S.pills.push(pill('Kanopi', [1.5, 3.1, 2.6], 140, -240, lt, 1.4)); },
  (S, lt, d, t) => {
    S.rain = 1; S.owner.at = [-1.6, 0.45, -0.6]; S.owner.rot = 1.2;
    for (let i = 0; i < 5; i++) { const z = -2.4 + i * 1.2; S.arrows.push(arr(BLUE, [-1.15, 2.5, z], [-1.6, 0.4, z], clamp((lt - 0.3 - i * 0.1) * 2), 0.06)); }
    S.pills.push(shout('TERASKU BANJIR!', [-1.6, 3.5, 0], lt, 0.6, -6, 0, -40));
  },
  (S, lt, d) => {
    S.rain = 1;
    for (let i = 0; i < 3; i++) { const z = -1.5 + i * 1.5; S.arrows.push(arr(BLUE, [3.5, 3.55, z], [-1.0, 3.0, z], clamp((lt - 0.2 - i * 0.15) * 1.5), 0.06)); }
    S.arrows.push(arr(BLUE, [-1.15, 2.8, 1.0], [-1.6, 0.4, 1.0], clamp(lt - 1.3), 0.08));
    S.pills.push(pill('Air ngalir ke tepi', [1.5, 3.3, 0], 60, -300, lt, 0.4), pill('Tumpah ke teras', [-1.6, 0.4, 1], -60, 240, lt, 1.6));
  },
  (S, lt) => {
    S.rain = 1;
    S.arrows.push(arr(BLUE, [-1.25, 2.4, 2.9], [-1.25, 0.4, 2.9], clamp(lt - 0.9), 0.08), arr(BLUE, [-0.85, 0.32, -2.5], [-0.85, 0.32, 2.8], clamp(lt - 1.6), 0.06));
    S.pills.push(pill('Talang', [-1.25, 2.6, 0], -30, -280, lt, 0.6), pill('Lantai miring ke saluran', [0.5, 0.3, 2.5], 60, 260, lt, 1.6));
  },
  (S, lt) => { S.owner.at = [3.6, 0.15, 3.4]; S.pills.push(shout('KRAAAK!', [1.5, 0.5, 0.5], lt, 0.5, -10, -60, -200)); },
  (S, lt, d) => {
    S.micro = true; S.badge = 'SKEMA';
    S.arrows.push(arr(RED, [95.5, 1.5, 1.0], [97.8, 1.5, 1.0], clamp(lt - 0.8), 0.12), arr(RED, [104.5, 0.5, 1.0], [102.2, 0.5, 1.0], clamp(lt - 0.8), 0.12));
    S.arrows.push(arr(GREEN, [97.5, 1.95, 1.0], [99.3, 1.95, 1.0], clamp(lt - 0.6), 0.1), arr(GREEN, [102.5, 1.95, 1.0], [100.7, 1.95, 1.0], clamp(lt - 0.6), 0.1));
    S.pills.push(pill('Atas: ditekan — kuat', [100, 1.7, 0.8], 0, -360, lt, 0.5), pill('Bawah: ditarik — retak', [100, 0.4, 0.8], 0, 300, lt, 1.5));
  },
  (S, lt) => { S.pills.push(pill('Tulangan besi', [1.5, 0.07, 3.24], 40, 220, lt, 0.8), pill('Menahan tarikan', [2.6, 0.12, 3.2], 140, -260, lt, 1.8)); },
  (S, lt, d, t) => {
    for (let i = 0; i < 4; i++) S.arrows.push(arr(GRAY_(), [-4 + 0, 2.5 + i * 0.4, -2 + i], [-1.5, 2.6 + i * 0.4, -2 + i], 1, 0.05));
    S.puffs.push({ at: [-3, 2.6, 0], color: '#e6f0ff', n: 10, spread: 3, rise: 4, dir: [1, 0, 0], size: 0.25, speed: 0.9 });
    S.owner.pose = 'panic'; S.pills.push(shout('MAU TERBANG?!', [1.5, 3.8, 0], lt, 0.5, -6, 0, -60));
  },
  (S, lt) => {
    S.micro = true; S.badge = 'SKEMA';
    S.pills.push(pill('Ditanam dangkal', [100, -0.3, 0.4], 160, 160, lt, 0.4), pill('Tanpa angkur', [100, -0.6, 0.4], -160, 280, lt, 1.3));
  },
  (S, lt) => { S.pills.push(pill('Angkur ke fondasi', [-0.9, -0.3, 2.6], -60, 220, lt, 0.6), pill('Rangka penguat', [3.4, 2.5, 2.6], 120, -200, lt, 1.4)); },
  (S, lt) => { S.owner.pose = 'shocked'; S.owner.at = [3.4, 0.4, 3.0]; S.owner.rot = -0.9; S.pills.push(shout('BELANG!', [1.6, 0.4, 2.5], lt, 0.5, -8, 0, -260)); },
  (S, lt) => { S.micro = true; S.badge = '×1000'; S.pills.push(pill('Pori-pori beton', [100, -2, 0.5], 0, -420, lt, 0.4), pill('Oli meresap', [100.6, -0.5, 0.6], 200, 380, lt, 1.4)); },
  (S, lt) => { S.pills.push(pill('Pelapis lantai', [2.6, 0.3, 2.6], 100, -320, lt, 0.8), pill('Gampang dilap', [1.0, 0.3, 2.4], -80, 220, lt, 1.6)); },
  (S) => { S.owner.at = [-0.2, 0.4, 3.4]; },
  (S) => { S.neighbor.at = [5.9, 0.75, 2.6]; S.owner.at = [0.5, 0.4, 3.4]; },
];
function GRAY_() { return '#cfd8e3'; }
spec.shots = spec.shots.map((s, i) => ({ ...s, set: SETS[i] }));
export const { build, frame } = C.makeVideo(spec);
