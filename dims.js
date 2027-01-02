// 第4章「ちていの 古代いせき」と第5章「月の ぼうけん」の世界。
// 島から遠くはなれた所に、それぞれの地形をおいて、のりもので行き来する
const DIM = {
    ruin: { x: 3000, z: 0 },
    moon: { x: -3000, z: 0 },
    past: { x: 6000, z: 0 },
    maze: { x: 9000, z: 0 },
    old: { x: 12000, z: 0 },
  },
  DR = 144, // 歩ける半径
  DN = 160,
  DC = 2.2,
  DHF = (DN * DC) / 2;
const dimOf = (x) =>
  x > 19500
    ? 'isle'
    : x > 16500
      ? 'star0'
      : x > 13500
        ? 'star'
        : x > 10500
          ? 'old'
          : x > 7500
            ? 'maze'
            : x > 4500
              ? 'past'
              : x > 2000
                ? 'ruin'
                : x < -5000
                  ? 'hara'
                  : x < -2000
                    ? 'moon'
                    : null;
const ruinOn = () => (S.q.u1?.st || 0) > 0,
  moonOn = () => !!S.mini.moon;
const ULAKE = [-88, 18],
  VALLEY = [70, -72],
  CAVE = [92, 24],
  SILO = [-58, -96],
  SONG = [-52, -32],
  // 第6章: 過去と いまで 同じ場所
  GATE0 = [31, 24],
  TREE0 = [-34, -6],
  CLK0 = [0, -40],
  CANAL = [78, 26];
const CRATERS = [
  [-84, -34, 34, 8],
  [70, 62, 22, 6],
  [-66, 74, 18, 5],
  [44, -72, 17, 5],
  [-30, -62, 12, 4],
  [104, 24, 14, 4],
  [-112, 30, 13, 4],
  [30, 92, 9, 2.6],
  [-28, 98, 8, 2.4],
  [60, 14, 8, 2],
  [-44, 14, 9, 2.4],
];
function dimRaw(k, x, z) {
  const d = hyp(x, z),
    flat = (h, [cx, cz], y, r0, r1) => lerp(h, y, sstep(r1, r0, hyp(x - cx, z - cz)));
  let h;
  if (k == 'maze') return mazeRaw(x, z);
  if (k == 'star' || k == 'star0') return raw7(k, x, z);
  if (k == 'ruin' || k == 'past') {
    h = 3.4 + noise(x / 17 + 50, z / 17) * 1.5 + noise(x / 6, z / 6 + 9) * 0.35;
    h = flat(h, [0, 0], 9, 22, 36);
    h = flat(h, VALLEY, 3 + noise(x / 11, z / 11) * 0.8, 48, 64);
    h = flat(h, CAVE, 4, 30, 42);
    h = flat(h, SILO, 5, 17, 27);
    h = flat(h, SONG, 4, 11, 18);
    h = flat(h, [0, 106], 3.4, 13, 22);
    h = flat(h, ULAKE, -8, 16, 44);
    h = flat(h, GATE0, 7, 12, 19);
    h = flat(h, TREE0, 7.5, 11, 18);
    h = flat(h, CLK0, 7, 9, 16);
    h += sstep(128, 164, d + noise(x / 9, z / 9 + 30) * 6) * (k == 'past' ? 24 : 46);
  } else {
    h = 6 + noise(x / 38 + 90, z / 38) * 3.6 + noise(x / 9, z / 9 + 40) * 0.5;
    for (const [cx, cz, r, dp] of CRATERS) {
      const t = hyp(x - cx, z - cz) / r;
      if (t < 1.5) h += t < 1 ? dp * (t * t * 1.3 - 1) : dp * 0.3 * sstep(1.5, 1, t);
    }
    h = flat(h, [0, 34], 5, 25, 37);
    h = flat(h, [0, 106], 5, 12, 21);
    h = flat(h, [88, -18], 5, 15, 26);
    h = flat(h, [0, -98], 17, 13, 40);
    h += sstep(128, 160, d + noise(x / 11, z / 11) * 7) * 26;
    h = Math.max(h, 1.2);
  }
  return h;
}
const DGRID = {};
const dimGrid = (k) => {
  if (DGRID[k]) return DGRID[k];
  const n = DN + 1,
    H_ = (DGRID[k] = new Float32Array(n * n));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) H_[j * n + i] = dimRaw(k, i * DC - DHF, j * DC - DHF);
  return H_;
};
// world.js の height と biomeAt から呼ばれる
function dimH(x, z) {
  const k = dimOf(x);
  if (k == 'old') return oldH(x, z);
  if (k == 'isle') return islH(x, z);
  if (k == 'hara') return haraH();
  const H_ = dimGrid(k),
    n = DN + 1,
    gx = clamp((x - DIM[k].x + DHF) / DC, 0, DN - 0.001),
    gz = clamp((z - DIM[k].z + DHF) / DC, 0, DN - 0.001),
    i = gx | 0,
    j = gz | 0,
    u = gx - i,
    v = gz - j,
    o = j * n + i,
    a = H_[o],
    b = H_[o + 1],
    c = H_[o + n],
    d = H_[o + n + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
const dimBiome = (x, z) =>
  dimOf(x) == 'old'
    ? oldBiome(x, z)
    : dimOf(x) == 'isle'
      ? isBiome(x, z)
      : dimOf(x) != 'ruin'
        ? dimOf(x)
        : hyp(x - DIM.ruin.x - VALLEY[0], z - VALLEY[1]) < 60
          ? 'valley'
          : 'ruin';
Object.assign(BIOME_NAME, { ruin: 'ちていの 古代いせき', valley: 'きょうりゅうの谷', moon: '月の うさぎ平' });
const RU = (x, z, y = 0) => V3(DIM.ruin.x + x, dimH(DIM.ruin.x + x, z) + y, z),
  MO = (x, z, y = 0) => V3(DIM.moon.x + x, dimH(DIM.moon.x + x, z) + y, z);
WAYS.push(['ちていの いせき', DIM.ruin.x - 9, 100, 1, 3.4], ['きょうりゅうの谷', DIM.ruin.x + 40, -40, 1, RU(40, -40).y]);
WAYS.push(['月の うさぎ平', DIM.moon.x - 9, 99, 1, 5]);
const RUWAY = WAYS.length - 3;

// ---- 色と地図 ----
function dimCol(k, x, z, h, sl, o) {
  const n = noise(x / 13 + 7, z / 13) * 0.5 + 0.5,
    m = noise(x / 5, z / 5 + 70) * 0.5 + 0.5;
  if (k == 'star' || k == 'star0') return col7(k, x, z, h, sl, o);
  if (k == 'maze') {
    o.set(h > 6 ? '#3a4458' : '#5a6a7a').lerp(_c2.set(h > 6 ? '#2a3346' : '#7a8c98'), n);
    o.lerp(_c2.set('#4a7a6a'), sstep(0.6, 0.85, m) * 0.5);
  } else if (k == 'past') {
    o.set('#66a852').lerp(_c2.set('#9cc86c'), n);
    o.lerp(_c2.set('#c4d880'), sstep(0.62, 0.85, m) * 0.5);
    o.lerp(_c2.set('#f0dca8'), sstep(2.2, 0.4, h));
    o.lerp(_c2.set('#a89a7c'), sstep(0.6, 1.1, sl));
    const d = Math.min(
      Math.abs(hyp(x, z) - 42),
      z > 18 ? Math.abs(x) : 99,
      z > 50 && z < 86 ? Math.abs(x) - 9 : 99,
      hyp(x, z) - 20,
      hyp(x - GATE0[0], z - GATE0[1]) - 6,
    );
    o.lerp(_c2.set('#ead8ac'), sstep(3.4, 2.2, d + m) * 0.9);
  } else if (k == 'ruin') {
    const v = sstep(64, 50, hyp(x - VALLEY[0], z - VALLEY[1]));
    o.set('#a08a6a').lerp(_c2.set('#c9b288'), n);
    o.lerp(_c2.set('#3fa58c'), sstep(0.52, 0.8, m) * 0.7 * (1 - v));
    o.lerp(_c2.set(m > 0.5 ? '#6fb65a' : '#58a052'), v);
    o.lerp(_c2.set('#e4d2a4'), sstep(2.2, 0.4, h));
    o.lerp(_c2.set('#75688a'), sstep(0.6, 1.1, sl));
    const d = Math.min(Math.abs(hyp(x, z) - 42), z > 36 ? Math.abs(x) : 99);
    o.lerp(_c2.set('#d9c8a4'), sstep(3.4, 2.2, d + m) * 0.85 * (1 - v));
  } else {
    o.set('#8d8aa8').lerp(_c2.set('#d6d2e6'), sstep(1, 12, h + n * 5));
    o.lerp(_c2.set('#b79ad0'), sstep(0.62, 0.86, m) * 0.45);
    o.lerp(_c2.set('#6f6b90'), sstep(0.5, 1, sl) * 0.6);
  }
  return o;
}
const _c2 = new T.Color();
const dimImgs = {},
  DSKY = { ruin: '#1c2c38', moon: '#16122e', past: '#4f9a58', maze: '#0a0e18', old: '#125c80', isle: '#1f7fa8' };
function dimImg(k) {
  if (dimImgs[k]) return dimImgs[k];
  const c = document.createElement('canvas'),
    n = DN,
    o = new T.Color(),
    X = DIM[k].x;
  c.width = c.height = n;
  const g = c.getContext('2d'),
    I = g.createImageData(n, n);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * DC - DHF,
        z = (j + 0.5) * DC - DHF,
        h = dimH(X + x, z),
        s = clamp(0.95 + (h - dimH(X + x - 3, z - 3)) * 0.13, 0.55, 1.3);
      dimCol(k, x, z, h, 0, o);
      if (h < 0) o.set('#2f9fb0');
      if (hyp(x, z) > DR + 2) o.set(DSKY[k]);
      const [r, gg, b] = [o.r, o.g, o.b].map((v) => 255 * Math.min(1, Math.pow(v, 1 / 2.2) * s));
      I.data.set([r, gg, b, 255], (j * n + i) * 4);
    }
  g.putImageData(I, 0, 0);
  return (dimImgs[k] = c);
}
function drawDimMap(g, mx, mz, R, w) {
  const k = dimOf(mx);
  if (!k) return;
  const s = w / (2 * R);
  g.fillStyle = DSKY[k];
  g.fillRect(0, 0, w, w);
  if (k == 'old')
    return void (oldMap && g.drawImage(oldMap, (OX - HALF - mx + R) * s, (-HALF - mz + R) * s, M * CELL * s, M * CELL * s));
  if (k == 'isle')
    return void (isMap && g.drawImage(isMap.cv, (IX + isMap.x - mx + R) * s, (isMap.x - mz + R) * s, isMap.w * s, isMap.w * s));
  if (k == 'maze' || k == 'hara') return; // 水路では、地図が 見えない
  g.drawImage(dimImg(k), (DIM[k].x - DHF - mx + R) * s, (-DHF - mz + R) * s, 2 * DHF * s, 2 * DHF * s);
}
const DIMNAMES = [
  ['たいまつの神殿', DIM.ruin.x, 22],
  ['きょうりゅうの谷', DIM.ruin.x + 70, -84],
  ['かがみの洞くつ', DIM.ruin.x + 92, 62],
  ['ちていこ', DIM.ruin.x - 90, 26],
  ['ロケットの塔', DIM.ruin.x - 58, -120],
  ['うさぎの村', DIM.moon.x, 66],
  ['UFOの原っぱ', DIM.moon.x + 88, 6],
  ['星見のおか', DIM.moon.x, -118],
  ['しずかの クレーター', DIM.moon.x - 84, -30],
];

// ---- 生き物 ----
Object.assign(HOVER, { ptera: 3.4, slime: 0 });
Object.assign(FORMS, {
  tri: (k, a, b) => [
    ...LR((s) => [1, -1].flatMap((q) => limb([s * 0.2, 0.05, q * 0.26], [s * 0.2, 0.4, q * 0.24], 0.09, 0.12, a, b))),
    bl(0.36, a, [0, 0.52, -0.06], [0.95, 0.82, 1.35]),
    bl(0.28, b, [0, 0.42, -0.04], [0.9, 0.7, 1.35]),
    part(cone(0.16, 0.6, 12), { c: a, p: [0, 0.48, -0.66], r: [-Math.PI / 2 - 0.15, 0, 0] }),
    part(cyl(0.44, 0.4, 0.09, 24), {
      c: '#ff9a6a',
      t: '#ffd0a8',
      p: [0, 0.86, 0.32],
      r: [Math.PI / 2 - 0.35, 0, 0],
      s: [1.1, 1, 1],
    }),
    ...range(7).map((i) =>
      bl(0.065, '#fff3d8', [
        Math.cos(0.1 + i * 0.49) * 0.48,
        0.86 + Math.sin(0.1 + i * 0.49) * 0.4,
        0.28 - Math.sin(0.1 + i * 0.49) * 0.14,
      ]),
    ),
    bl(0.25, a, [0, 0.66, 0.52], [1, 0.95, 1.15]),
    bl(0.13, '#ffe0a8', [0, 0.56, 0.78], [1, 0.8, 0.9]),
    ...LR((s) => part(cone(0.055, 0.38, 10), { c: '#fff6e0', p: [s * 0.15, 0.98, 0.66], r: [0.75, 0, -s * 0.12] })),
    part(cone(0.05, 0.18, 10), { c: '#fff6e0', p: [0, 0.76, 0.84], r: [0.6, 0, 0] }),
    ...eyes(0.17, 0.72, 0.69, 0.05),
  ],
  stego: (k, a, b) => [
    ...LR((s) => [1, -1].flatMap((q) => limb([s * 0.19, 0.05, q * 0.27], [s * 0.18, 0.4, q * 0.24], 0.08, 0.11, a, b))),
    bl(0.36, a, [0, 0.56, -0.05], [0.8, 0.9, 1.4], b),
    ...range(4).map((i) => bl(0.15 - i * 0.03, a, [0, 0.5 - i * 0.03, -0.56 - i * 0.15])),
    ...range(6).flatMap((i) =>
      LR((s) =>
        part(cone(0.15 + Math.sin(i * 0.63) * 0.06, 0.34, 4), {
          c: '#ff8f5a',
          t: '#ffe08a',
          p: [s * 0.07, 0.94 + Math.sin(0.3 + i * 0.5) * 0.12, 0.34 - i * 0.17],
          r: [0, 0, -s * 0.2],
          s: [0.28, 1, 1],
        }),
      ),
    ),
    ...LR((s) => part(cone(0.03, 0.22, 7), { c: '#fff6e0', p: [s * 0.1, 0.52, -1], r: [0, 0, -s * 1.1] })),
    bl(0.17, a, [0, 0.46, 0.56], [0.95, 0.9, 1.2], b),
    ...eyes(0.1, 0.52, 0.7, 0.035),
  ],
  brachio: (k, a, b) => [
    ...LR((s) => [1, -1].flatMap((q) => limb([s * 0.4, 0.08, q * 0.55], [s * 0.38, 1.1, q * 0.5], 0.17, 0.22, a, b))),
    bl(0.75, a, [0, 1.3, -0.05], [0.85, 0.8, 1.3], b),
    ...range(6).map((i) => bl(0.32 - i * 0.045, a, [0, 1.15 - i * 0.1, -0.95 - i * 0.24])),
    ...range(9).map((i) => bl(0.33 - i * 0.018, a, [0, 1.6 + i * 0.25, 0.72 + Math.sin(i * 0.28) * 0.42], 1, i % 2 ? a : b)),
    bl(0.27, a, [0, 3.86, 1.24], [0.9, 0.85, 1.3], b),
    ...range(5).map((i) => bl(0.13, '#ffd38a', [LRx(i) * 0.4, 1.6 + (i % 3) * 0.12, 0.3 - i * 0.24], [0.6, 1, 1])),
    ...eyes(0.17, 3.95, 1.42, 0.05),
  ],
  raptor: (k, a, b) => [
    ...LR((s) => limb([s * 0.14, 0.05, 0.06], [s * 0.14, 0.42, -0.06], 0.05, 0.1, a, b)),
    ...LR((s) => bl(0.075, a, [s * 0.14, 0.04, 0.12], [0.8, 0.5, 1.5])),
    bl(0.24, a, [0, 0.56, -0.04], [0.8, 0.85, 1.25], b),
    ...range(5).map((i) => bl(0.13 - i * 0.02, i % 2 ? b : a, [0, 0.55 + i * 0.03, -0.36 - i * 0.14])),
    bl(0.13, a, [0, 0.78, 0.22], [0.8, 1.4, 0.8]),
    bl(0.18, a, [0, 0.98, 0.34], [0.85, 0.8, 1.35]),
    ...range(4).map((i) =>
      part(cone(0.045, 0.2, 6), {
        c: ['#ff6f91', '#ffd34d', '#5fc4e8', '#a98aff'][i],
        p: [0, 1.15 - i * 0.03, 0.3 - i * 0.09],
        r: [-0.6 - i * 0.2, 0, 0],
      }),
    ),
    ...LR((s) => limb([s * 0.17, 0.62, 0.16], [s * 0.15, 0.5, 0.32], 0.03, 0.04, a, a)),
    ...eyes(0.11, 1.04, 0.45, 0.042),
  ],
  ptera: (k, a, b) => [
    bl(0.2, a, [0, 0, 0], [0.8, 0.75, 1.6], b),
    ...LR((s) => [
      part(cone(0.42, 1.25, 3), { c: a, t: b, p: [s * 0.72, 0.1, 0], r: [0, 0, -s * (Math.PI / 2 - 0.12)], s: [0.9, 1, 0.12] }),
      bl(0.05, '#ffb347', [s * 0.08, -0.16, -0.24]),
    ]),
    bl(0.14, a, [0, 0.12, 0.38], [0.8, 0.8, 1.1]),
    part(cone(0.07, 0.42, 8), { c: '#ffb347', p: [0, 0.09, 0.66], r: [Math.PI / 2, 0, 0] }),
    part(cone(0.07, 0.42, 8), { c: '#ff6f91', p: [0, 0.27, 0.16], r: [-1.1, 0, 0] }),
    ...eyes(0.09, 0.17, 0.46, 0.032),
  ],
  alien: (k, a, b) => [
    ...LR((s) => limb([s * 0.1, 0.04, 0.02], [s * 0.09, 0.24, 0], 0.05, 0.05, a, b)),
    bl(0.19, a, [0, 0.34, 0], [0.9, 1.05, 0.85], b),
    part(tor(0.17, 0.035, 8, 22), { c: '#ffd34d', p: [0, 0.32, 0], r: [Math.PI / 2, 0, 0] }),
    ...LR((s) => limb([s * 0.17, 0.42, 0.02], [s * 0.32, 0.36, 0.1], 0.035, 0.045, a, b)),
    bl(0.32, a, [0, 0.8, 0], [1.12, 0.95, 0.95], b),
    ...LR((s) => [
      bl(0.115, '#1c1430', [s * 0.14, 0.8, 0.24], [0.85, 1.25, 0.5], null, [0, s * 0.4, s * 0.25]),
      bl(0.035, '#ffffff', [s * 0.14 + 0.03, 0.87, 0.31]),
      part(cyl(0.015, 0.02, 0.26, 6), { c: a, p: [s * 0.13, 1.18, 0], r: [0, 0, -s * 0.35] }),
      part(sph(0.06, 10, 8), { c: '#ffe27a', k: 1.5, p: [s * 0.18, 1.32, 0] }),
      bl(0.045, '#ff9cc0', [s * 0.21, 0.67, 0.25], [1.2, 0.7, 0.4]),
    ]),
    bl(0.03, '#7a2f5a', [0, 0.66, 0.3], [1.5, 0.7, 0.5]),
  ],
  slime: (k, a, b) => [
    part(new T.SphereGeometry(0.34, 22, 12, 0, TAU, 0, Math.PI / 2), {
      c: a,
      t: b,
      k: 1.15,
      p: [0, 0.02, 0],
      s: [1.1, 0.95, 1.1],
    }),
    ...range(5).map((i) =>
      part(star(0.055, 0.02), {
        c: '#fff7c0',
        k: 1.4,
        p: [Math.cos(i * 1.26 + 0.6) * 0.3, 0.13 + (i % 2) * 0.08, Math.sin(i * 1.26 + 0.6) * 0.3],
      }),
    ),
    ...eyes(0.1, 0.17, 0.33, 0.04),
  ],
  tako: (k, a, b) => [
    bl(0.3, a, [0, 0.62, 0], [1, 1.1, 0.95], b),
    ...range(8).map((i) =>
      part(tor(0.13, 0.05, 8, 14, 3.4), {
        c: a,
        t: b,
        p: [Math.cos(i * 0.785) * 0.24, 0.2, Math.sin(i * 0.785) * 0.24],
        r: [0, -i * 0.785, -0.4],
      }),
    ),
    part(cyl(0.075, 0.055, 0.12, 14), { c: b, p: [0, 0.5, 0.31], r: [Math.PI / 2, 0, 0] }),
    ...LR((s) => part(cyl(0.012, 0.012, 0.22, 5), { c: '#ffd34d', p: [s * 0.1, 0.98, 0], r: [0, 0, -s * 0.3] })),
    ...LR((s) => part(sph(0.05, 8, 6), { c: '#ff9cd0', k: 1.4, p: [s * 0.135, 1.1, 0] })),
    ...eyes(0.12, 0.66, 0.27, 0.05),
  ],
});
function LRx(i) {
  return i % 2 ? 1 : -1;
}
Object.assign(CRIT, {
  hikarikomo: ['ヒカリコウモリ', 'ruin', '', '', '', 'bat', '#5a4a8a', '#8be8ff', '遺跡の天井ちかくで、きらきら光る'],
  isitokage: ['いしトカゲ', 'ruin', '', '', '', 'lizard', '#a89a7a', '#5fc4a8', '石とそっくり。じっとして見はっている'],
  torike: ['こどもトリケラ', 'valley', '', '', '', 'tri', '#7fbf6a', '#fff0c0', '谷のなかよしきょうだい。つのは まだ小さい'],
  stego: ['ステゴっち', 'valley', '', '', '', 'stego', '#6fb0c8', '#e0f6ff', '背中の板で、おひさまの夢をみる'],
  brachio: ['ブラキオじいさん', 'valley', '', '', '', 'brachio', '#9a86d8', '#e4dcff', '首がなが〜い、谷でいちばんの長生き'],
  raptor: ['ラプトルン', 'valley', '', '', '', 'raptor', '#ff9a5a', '#fff0c8', 'かけっこ大すき。いつも走っている'],
  ptera: ['プテラノン', 'valley', '', '', '', 'ptera', '#5fa8d8', '#dff4ff', '谷の上を、すいーっと ひとまわり'],
  tsukiusa: ['月のうさぎ', 'moon', '', '', '', 'bunny', '#fff6d8', '#ffd34d', 'おもちのにおいに、つられてくる'],
  uchuu: ['宇宙人グリーノ', 'moon', '', '', '', 'alien', '#7fe08a', '#d8ffd0', '「ピポパ！」は「こんにちは」のこと'],
  uchuup: ['宇宙人ピンキー', 'moon', '', '', '', 'alien', '#ff9cd0', '#ffe4f4', 'グリーノの いもうと。はずかしがりや'],
  hoshisura: ['ほしスライム', 'moon', '', '', '', 'slime', '#8a7af0', '#c8f0ff', '星くずを食べて、ぷるぷる光る'],
  takoboshi: ['タコぼしじん', 'moon', '', '', '', 'tako', '#ff7a6a', '#ffd0b8', '重力がかるいので、ごきげん'],
});
const critNpc = (k, s) => () => {
  const g = new T.Group(),
    m = new T.Mesh(merge(critGeo(k)), M_('#ffffff', { v: 1 }));
  m.geometry.scale(s, s, s);
  m.castShadow = true;
  g.add(m);
  return g;
};
const GATE = {
  c: '#8a6a5a',
  y: '#f0d8c0',
  ear: 'round',
  et: '#6a4a40',
  hat: '#ffd34d',
  scarf: '#ff8f3a',
};
Object.assign(NPCS, {
  doril: {
    n: 'もぐらの ドリル博士',
    at: [132, 262],
    look: GATE,
    gate: 1,
    show: () => st('skyfest') == 2,
    idle: ['地面の下は、ふしぎで いっぱいじゃ！'],
  },
  doril2: {
    n: 'もぐらの ドリル博士',
    u: 1,
    at: [DIM.ruin.x + 7, 101],
    look: GATE,
    gate: 1,
    show: ruinOn,
    idle: ['うほほ！ ほんものの 古代いせきじゃ！'],
  },
  doril3: {
    n: 'もぐらの ドリル博士',
    u: 1,
    at: [DIM.moon.x + 7, 101],
    look: GATE,
    gate: 1,
    show: moonOn,
    idle: ['まさか 月まで来るとはのう！ ふわふわするわい。'],
  },
  gon: {
    n: '石の番人ゴン',
    u: 1,
    at: [DIM.ruin.x + 4, 80],
    look: { c: '#a8a692', y: '#e0dcc4', ear: 'round', et: '#6fc4a8', shell: 1, sc: 1.5 },
    show: ruinOn,
    idle: [
      'ワレ ハ 番人。千年 ネムッテ イタ。',
      'ウパ ノ ゴセンゾ サマ、トテモ ヤサシカッタ。',
      'タイマツ、アタタカイ。ウレシイ。',
    ],
  },
  mama: {
    n: 'トリケラの ママ',
    u: 1,
    at: [DIM.ruin.x + 34, -38],
    make: critNpc('torike', 2.7),
    look: {},
    show: ruinOn,
    idle: ['ティラノさんはね、ねおきが わるいだけで、ほんとうは やさしいのよ。', 'ぼうやが お世話になりました。'],
  },
  mii: {
    n: 'ミイラの ミー',
    u: 1,
    at: [DIM.ruin.x - 44, -23],
    look: { c: '#f4ead0', y: '#fffaf0', ear: 'tri', et: '#d8c89a', scarf: '#5fc4c0', tail: 'fox' },
    show: ruinOn,
    idle: ['ほうたいを 毎日まくの、たいへんなのよ。', 'むかしの うぱたちは、毎ばん ここで 歌っていたの。'],
  },
  luna: {
    n: '月うさぎの ルナ',
    u: 1,
    at: [DIM.moon.x + 5, 54],
    look: { c: '#fffdf4', y: '#ffffff', ear: 'rabbit', et: '#ffd34d', scarf: '#8d6fd1', tail: 'puff' },
    show: moonOn,
    idle: ['月では、ジャンプが ふわ〜っと高くなるの。', '地球が まんまるね。あそこから来たなんて、すてき！'],
  },
  popo: {
    n: '宇宙人の ポポ',
    u: 1,
    at: [DIM.moon.x + 78, -8],
    make: critNpc('uchuu', 1.9),
    look: {},
    show: () => !!S.mini.m2,
    idle: ['ピポパ！（こんにちは！）', 'ポポの UFO、もう なおったよ。ピポ！', '地球の おせんべい、だいすき ピポ！'],
  },
  stella: {
    n: '星よみの ステラ',
    u: 1,
    at: [DIM.moon.x + 7, -92],
    look: { c: '#4a4a8a', y: '#e4e0ff', ear: 'owl', et: '#ffd34d', beak: 1, hat: '#8d6fd1', scarf: '#ffd34d' },
    show: moonOn,
    idle: ['星と星を つなぐと、絵になるのですよ。', 'ここは、宇宙で いちばん星に近い おかです。'],
  },
});

// ---- 景色 ----
const DG = {};
let uDim = null;
function buildDim(k) {
  if (k == 'old') return buildOld();
  if (k == 'isle') return buildIsle();
  if (k == 'hara') return buildHara();
  const g = (DG[k] = new T.Group()),
    X = DIM[k].x,
    n = DN + 1,
    H_ = dimGrid(k),
    pos = new Float32Array(n * n * 3),
    col = new Float32Array(n * n * 3),
    ix = [],
    o = new T.Color();
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const q = j * n + i,
        x = i * DC - DHF,
        z = j * DC - DHF,
        sl = hyp(H_[j * n + Math.min(DN, i + 1)] - H_[q], H_[Math.min(DN, j + 1) * n + i] - H_[q]) / DC;
      pos.set([x, H_[q], z], q * 3);
      dimCol(k, x, z, H_[q], sl, o);
      col.set([o.r, o.g, o.b], q * 3);
      if (i < DN && j < DN) ix.push(q, q + n, q + 1, q + 1, q + n, q + n + 1);
    }
  const G_ = new T.BufferGeometry();
  G_.setAttribute('position', new T.BufferAttribute(pos, 3));
  G_.setAttribute('color', new T.BufferAttribute(col, 3));
  G_.setIndex(ix);
  G_.computeVertexNormals();
  const m = new T.Mesh(G_, M_('#ffffff', { v: 1, r: 1 }));
  m.receiveShadow = true;
  g.add(m);
  g.position.set(X, 0, 0);
  scene.add(g);
  const solid = [],
    glow = [],
    y = (x, z) => dimH(X + x, z),
    put = (L, x, z, ry = 0, s = 1, dy = 0) => {
      for (const q of L) {
        const lit = q.lit;
        q.scale(s, s, s)
          .rotateY(ry)
          .translate(x, y(x, z) + dy, z);
        (lit ? glow : solid).push(q);
      }
    },
    col_ = (x, z, r, top) => addCollider(X + x, z, r, top);
  ({ ruin: dressRuin, moon: dressMoon, past: dressPast, maze: dressMaze, ...DRESS7 })[k]({
    g,
    X,
    put,
    col: col_,
    y,
    solid,
    glow,
  });
  if (solid.length) {
    const s = new T.Mesh(merge(solid), M_('#ffffff', { v: 1, r: 0.9 }));
    s.castShadow = s.receiveShadow = true;
    g.add(s);
  }
  if (glow.length)
    g.add(
      new T.Mesh(
        merge(glow),
        M_('#ffffff', {
          v: 1,
          e: 0.26,
          ec: { ruin: '#5fc8d0', moon: '#b8a0ff', past: '#ffe0a0', maze: '#5fc8d0', star: '#8fb0ff', star0: '#a890ff' }[k],
        }),
      ),
    );
}
const litP = (geo, o) => litPart(geo, { k: 1.25, ...o });
const crystalP = (c, t, n = 5) =>
  range(n).map((i) =>
    litP(new T.ConeGeometry(0.34 - i * 0.03, 2.4 - i * 0.28, 6), {
      c,
      t,
      p: [Math.cos(i * 2.4) * 0.5 * (i ? 1 : 0), 0.95 - i * 0.1, Math.sin(i * 2.4) * 0.5 * (i ? 1 : 0)],
      r: [Math.sin(i * 2.4) * 0.4 * (i ? 1 : 0), 0, -Math.cos(i * 2.4) * 0.4 * (i ? 1 : 0)],
    }),
  );
const columnP = (h, broke) => [
  part(box(2.3, 0.5, 2.3), { c: '#b8a888', t: '#d8caa8', p: [0, 0.25, 0] }),
  ...range(Math.ceil(h / 1.6)).map((i) =>
    part(cyl(0.72, 0.78, 1.52, 14), { c: '#c4b494', t: '#e6dabc', p: [Math.sin(i * 7) * 0.05, 1.28 + i * 1.6, 0] }),
  ),
  broke
    ? part(cyl(0.3, 0.74, 0.7, 7), { c: '#b8a888', p: [0.1, 0.9 + Math.ceil(h / 1.6) * 1.6, 0], r: [0.2, 0, 0.25] })
    : part(box(2.2, 0.55, 2.2), { c: '#c4b494', t: '#e6dabc', p: [0, 0.78 + Math.ceil(h / 1.6) * 1.6, 0] }),
];
// 古代のうぱの石像
const statueP = () => [
  part(box(4.4, 1, 4.4), { c: '#a89a7c', t: '#cbbd9a', p: [0, 0.5, 0] }),
  part(sph(1.25, 22, 14), { c: '#8fa08e', t: '#c2ccb4', p: [0, 2, 0], s: [1, 1.1, 0.95] }),
  part(sph(1.75, 26, 16), { c: '#8fa08e', t: '#ccd6be', p: [0, 4.1, 0.15], s: [1.18, 0.88, 0.95] }),
  ...LR((s) => [
    ...range(3).map((i) =>
      part(cone(0.26, 1.7, 8), {
        c: '#7a8c84',
        t: '#b0c0ae',
        p: [s * 2.35, 4.75 - i * 0.62, -0.1],
        r: [0, 0, -s * (1 + i * 0.42)],
      }),
    ),
    litP(sph(0.24, 14, 10), { c: '#5fe0d0', k: 1.6, p: [s * 0.86, 4.15, 1.62], s: [1, 1.2, 0.6] }),
    part(sph(0.45, 12, 9), { c: '#8fa08e', p: [s * 1.05, 2.1, 0.8] }),
  ]),
  part(tor(0.34, 0.06, 6, 14, Math.PI), { c: '#5f7068', p: [0, 3.75, 1.72], r: [0, 0, Math.PI] }),
  part(cone(1.1, 1, 5), { c: '#d8b45a', t: '#ffe39a', p: [0, 6, 0] }),
];
const fernP = (h, c = '#4f9a52') => [
  part(cyl(0.22, 0.42, h, 9), { c: '#7a5a42', t: '#a87f5a', p: [0, h / 2, 0] }),
  ...range(9).map((i) => {
    const a = i * 0.698;
    return part(sph(1, 10, 6), {
      c,
      t: '#a8e07a',
      p: [Math.cos(a) * 1.25, h + 0.15 - (i % 2) * 0.28, Math.sin(a) * 1.25],
      r: [0, -a, -0.38 - (i % 2) * 0.2],
      s: [1.55, 0.13, 0.42],
    });
  }),
];
const mushP = (c, t) => [
  part(cyl(0.2, 0.32, 1.7, 10), { c: '#f0e6d0', t: '#ffffff', p: [0, 0.85, 0] }),
  litP(new T.SphereGeometry(1.05, 20, 10, 0, TAU, 0, Math.PI / 2), { c, t, k: 1.05, p: [0, 1.5, 0], s: [1, 0.75, 1] }),
  ...range(5).map((i) =>
    part(sph(0.13, 8, 6), { c: '#ffffff', p: [Math.cos(i * 1.26) * 0.7, 1.98, Math.sin(i * 1.26) * 0.7], s: [1, 0.6, 1] }),
  ),
];
function dressRuin({ g, put, col, y, X }) {
  const r = rng(404),
    skip = (x, z) =>
      hyp(x, z) > 132 ||
      hyp(x, z - 106) < 15 ||
      (Math.abs(x) < 5 && z > 20) ||
      hyp(x - SONG[0], z - SONG[1]) < 16 ||
      hyp(x - CAVE[0], z - CAVE[1]) < 27 ||
      hyp(x - SILO[0], z - SILO[1]) < 14 ||
      hyp(x - 34, z + 38) < 9 ||
      hyp(x - GATE0[0], z - GATE0[1]) < 14 ||
      hyp(x - TREE0[0], z - TREE0[1]) < 15 ||
      hyp(x - CLK0[0], z - CLK0[1]) < 10 ||
      TORCH.some(([a, b]) => hyp(a - x, b - z) < 5) ||
      hyp(x, z) < 25;
  // 神殿
  range(10).forEach((i) => {
    const a = (i / 10) * TAU + 0.314,
      [x, z] = [Math.cos(a) * 17, Math.sin(a) * 17];
    put(columnP(i % 4 == 3 ? 5 : 8, i % 4 == 3), x, z, -a);
    col(x, z, 1.1);
  });
  put(
    [
      part(cyl(9, 9.6, 0.4, 40), { c: '#cbbd9a', t: '#e6dabc', p: [0, 0.1, 0] }),
      part(cyl(1.6, 2, 1.3, 16), { c: '#a89a7c', t: '#d8caa8', p: [0, 0.9, 0] }),
      part(cyl(2.1, 1.3, 0.7, 16), { c: '#d8b45a', t: '#ffe39a', p: [0, 1.8, 0] }),
    ],
    0,
    0,
  );
  col(0, 0, 2);
  // 石像の参道
  for (const [x, z, a] of [
    [-9, 88, 1.2],
    [13, 66, -1.3],
    [-12, 48, 1.4],
    [40, 40, -2.3],
    [-72, -62, 0.8],
    [66, 58, -2.6],
  ])
    put(statueP(), x, z, a), col(x, z, 2.5);
  put(
    [
      ...LR((s) => columnP(7).map((q) => q.translate(s * 4.4, 0, 0))).flat(),
      part(box(11.6, 1.2, 2.2), { c: '#b8a888', t: '#e6dabc', p: [0, 9.4, 0] }),
      litP(star(0.7, 0.25), { c: '#ffd34d', p: [0, 9.4, 1.2] }),
    ],
    0,
    91,
  );
  LR((s) => col(s * 4.4, 91, 1.1));
  // ちらばる柱、石、光るキノコと結晶
  const place_ = (n, f, zone, rad) => {
    for (let i = 0, q = 0; i < n && q < 4000; q++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 134,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d,
        v = hyp(x - VALLEY[0], z - VALLEY[1]) < 58;
      if (skip(x, z) || y(x, z) < 0.8 || (zone == 'v') != v || (v && nearRun(x, z) < 7)) continue;
      const s = 0.75 + r() * 0.7;
      put(f(i), x, z, r() * TAU, s);
      if (rad) col(x, z, rad * s);
      i++;
    }
  };
  place_(16, (i) => columnP(2 + (i % 4) * 1.6, 1), 'r', 1.1);
  place_(
    34,
    (i) =>
      mushP(
        ...[
          ['#5fd8c8', '#c8fff4'],
          ['#a98aff', '#e8dcff'],
          ['#ff8fc0', '#ffe0ee'],
        ][i % 3],
      ),
    'r',
    0.4,
  );
  place_(
    26,
    (i) =>
      crystalP(
        ...[
          ['#3fc0d8', '#d0ffff'],
          ['#8a6af0', '#e4d8ff'],
          ['#ffb347', '#fff0c0'],
        ][i % 3],
      ),
    'r',
    0.8,
  );
  place_(
    30,
    () => [part(new T.DodecahedronGeometry(1), { c: '#7f7488', t: '#b4a8b8', p: [0, 0.4, 0], s: [1.2, 0.8, 1] })],
    'r',
    1,
  );
  place_(34, (i) => fernP(1.6 + (i % 5) * 1.1, i % 2 ? '#4f9a52' : '#3f8a6a'), 'v', 0.4);
  place_(
    26,
    (i) =>
      range(7).map((q) =>
        part(cone(0.09, 1.1, 5), {
          c: '#3f8a4a',
          t: '#b4e07a',
          p: [Math.cos(q * 0.9) * 0.18, 0.45, Math.sin(q * 0.9) * 0.18],
          r: [Math.sin(q * 0.9) * 0.5, 0, -Math.cos(q * 0.9) * 0.5],
        }),
      ),
    'v',
  );
  place_(
    12,
    (i) => [
      part(sph(0.55, 16, 12), { c: ['#fff0d0', '#dff0ff', '#ffe0ec'][i % 3], p: [0, 0.6, 0], s: [1, 1.3, 1] }),
      ...range(6).map((q) =>
        part(sph(0.09, 7, 5), { c: '#ff9a6a', p: [Math.cos(q * 2.4) * 0.5, 0.35 + q * 0.13, Math.sin(q * 2.4) * 0.5] }),
      ),
      part(tor(0.75, 0.2, 7, 16), { c: '#a8875a', p: [0, 0.14, 0], r: [Math.PI / 2, 0, 0] }),
    ],
    'v',
    0.7,
  );
  // 大きなほね
  put(
    [
      ...range(7).map((i) =>
        part(tor(2.6 - Math.abs(i - 3) * 0.35, 0.17, 7, 18, Math.PI), { c: '#f0e6cc', p: [0, 0, -6 + i * 1.9], r: [0, 0, 0] }),
      ),
      part(cyl(0.24, 0.24, 15, 8), { c: '#f0e6cc', p: [0, 2.6, -1], r: [Math.PI / 2, 0, 0] }),
      part(sph(1.4, 14, 10), { c: '#f0e6cc', t: '#fffaf0', p: [0, 1.6, 8], s: [0.9, 0.8, 1.4] }),
      ...LR((s) => part(sph(0.34, 10, 8), { c: '#3a3040', p: [s * 0.86, 2, 8.6] })),
    ],
    -20,
    -106,
    0.5,
  );
  // 湖のほとりの光るはす
  range(14).forEach((i) => {
    const a = i * 2.4,
      d = 6 + (i % 5) * 4,
      x = ULAKE[0] + Math.cos(a) * d,
      z = ULAKE[1] + Math.sin(a) * d;
    put(
      [
        part(cyl(1.2, 1.2, 0.08, 18), { c: '#3f9a7a', t: '#7fd8a8' }),
        litP(cone(0.34, 0.7, 7), { c: '#ff9cd0', t: '#fff0fa', p: [0, 0.35, 0] }),
      ],
      x,
      z,
      a,
      1,
      0.05 - y(x, z),
    );
  });
  // 洞くつの天井
  const dome = new T.SphereGeometry(DHF * 0.98, 40, 14, 0, TAU, 0, Math.PI / 2),
    p = dome.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const n = noise(p.getX(i) / 16, p.getZ(i) / 16) * 7;
    p.setY(i, p.getY(i) * 0.46 + 8 - Math.abs(n));
  }
  dome.computeVertexNormals();
  const cm = new T.Mesh(dome, new T.MeshLambertMaterial({ color: '#6a6078', side: T.BackSide }));
  g.add(cm);
  const st_ = [],
    st2 = [];
  range(120).forEach((i) => {
    const a = i * 2.4,
      d = Math.sqrt((i + 0.5) / 120) * 140,
      yy = Math.sqrt(Math.max(0, 1 - (d / (DHF * 0.98)) ** 2)) * DHF * 0.45 + 5,
      h = 5 + (i % 5) * 3.2;
    st_.push(
      part(cone(1.1 + (i % 3) * 0.5, h, 7), {
        c: '#8a7c94',
        t: '#5f5570',
        p: [Math.cos(a) * d, yy - h / 2, Math.sin(a) * d],
        r: [Math.PI, 0, 0],
      }),
    );
    if (i % 2)
      st2.push(
        part(cone(0.7, 3.4, 6), {
          c: ['#5fe0e8', '#b08cff', '#ffc46a'][i % 3],
          p: [Math.cos(a + 0.05) * d, yy - 1.2, Math.sin(a + 0.05) * d],
          r: [Math.PI, 0, 0],
          k: 1.6,
        }),
      );
  });
  g.add(
    new T.Mesh(merge(st_), M_('#ffffff', { v: 1, r: 1 })),
    new T.Mesh(merge(st2), new T.MeshBasicMaterial({ vertexColors: true })),
  );
  // ロケットの塔
  range(6).forEach((i) => {
    const a = i * 1.047 + 0.5,
      [x, z] = [SILO[0] + Math.cos(a) * 9.4, SILO[1] + Math.sin(a) * 9.4];
    put([...columnP(9), litP(sph(0.6, 14, 10), { c: '#ffd34d', p: [0, 11.6, 0] })], x, z, -a);
    col(x, z, 1.1);
  });
  put(
    [
      part(cyl(6, 6.4, 0.5, 32), { c: '#7a8590', t: '#b4c0c8', p: [0, 0.1, 0] }),
      litP(tor(4.6, 0.14, 8, 40), { c: '#5fe0d0', p: [0, 0.4, 0], r: [Math.PI / 2, 0, 0] }),
    ],
    ...SILO,
  );
  uDim = buildTorches(g);
}
const TORCH = [
    [0, 74],
    [-36, 56],
    [-44, 14],
    [-28, -30],
    [22, -36],
    [40, 12],
  ],
  RUNA = [38, -48],
  RUNB = [92, -92],
  nearRun = (x, z) => {
    const [ax, az] = RUNA,
      dx = RUNB[0] - ax,
      dz = RUNB[1] - az,
      t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz));
    return Math.min(hyp(x - ax - dx * t, z - az - dz * t), hyp(x - 79, z + 53) - 6);
  };
const flameG = () => {
  const m = new T.Mesh(
    merge([
      part(sph(0.5, 14, 10), { c: '#ff7a2a', t: '#ffe27a', s: [0.85, 1.5, 0.85], p: [0, 0.6, 0] }),
      part(sph(0.26, 10, 8), { c: '#fff6c0', p: [0, 0.42, 0] }),
    ]),
    new T.MeshBasicMaterial({ vertexColors: true }),
  );
  return m;
};
function buildTorches(g) {
  return [...TORCH, [0, 0]].map(([x, z], i) => {
    const y = dimH(DIM.ruin.x + x, z);
    if (i < 6) {
      const m = new T.Mesh(
        merge([
          part(cyl(0.5, 0.75, 2.2, 10), { c: '#a89a7c', t: '#d8caa8', p: [0, 1.1, 0] }),
          part(cyl(1, 0.5, 0.6, 14), { c: '#d8b45a', t: '#ffe39a', p: [0, 2.4, 0] }),
        ]),
        propMat,
      );
      m.position.set(x, y, z);
      m.castShadow = true;
      g.add(m);
      addCollider(DIM.ruin.x + x, z, 0.75);
    }
    const f = flameG();
    f.position.set(x, y + (i < 6 ? 2.6 : 2.2), z);
    f.scale.setScalar(i < 6 ? 1 : 2);
    f.visible = false;
    g.add(f);
    return f;
  });
}
let earth, ufo;
function dressMoon({ g, put, col, y }) {
  const r = rng(909),
    skip = (x, z) =>
      hyp(x, z) > 132 ||
      hyp(x, z - 106) < 16 ||
      hyp(x, z - 34) < 26 ||
      hyp(x - 88, z + 18) < 18 ||
      hyp(x, z + 98) < 16 ||
      (Math.abs(x) < 5 && z > 50);
  const place_ = (n, f, rad) => {
    for (let i = 0; i < n; ) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 134,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d;
      if (skip(x, z)) continue;
      const s = 0.7 + r() * 0.8;
      put(f(i), x, z, r() * TAU, s);
      if (rad) col(x, z, rad * s);
      i++;
    }
  };
  place_(
    46,
    () => [part(new T.DodecahedronGeometry(1), { c: '#7a7698', t: '#c4c0d8', p: [0, 0.35, 0], s: [1.3, 0.75, 1] })],
    1.1,
  );
  place_(
    32,
    (i) =>
      crystalP(
        ...[
          ['#b08cff', '#f0e4ff'],
          ['#5fd0ff', '#e0fbff'],
          ['#ff9cd0', '#fff0fa'],
        ][i % 3],
      ),
    0.8,
  );
  place_(26, (i) => [
    part(cyl(0.05, 0.08, 1.5, 6), { c: '#8fd8c0', p: [0, 0.75, 0] }),
    litP(star(0.42, 0.16), { c: ['#ffd34d', '#ff9cd0', '#8be8ff'][i % 3], t: '#fffbe0', p: [0, 1.75, 0] }),
    ...LR((s) => part(sph(0.24, 8, 6), { c: '#8fd8c0', p: [s * 0.25, 0.4, 0], s: [1.3, 0.3, 0.6], r: [0, 0, s * 0.5] })),
  ]);
  // うさぎの村: まるい家
  [
    [-16, 22, 0.9],
    [-19, 40, 1.7],
    [16, 20, -0.8],
    [20, 42, -1.8],
    [-8, 14, 0.3],
    [8, 13, -0.3],
  ].forEach(([x, z, a], i) => {
    const c = ['#ffb8d0', '#b8a8f5', '#a8e0d8', '#ffe08a'][i % 4];
    put(
      [
        part(new T.SphereGeometry(3, 26, 14, 0, TAU, 0, Math.PI / 2), { c: '#f0ecff', t: '#ffffff' }),
        part(cyl(3.15, 3.25, 0.4, 26), { c, p: [0, 0.2, 0] }),
        ...LR((s) =>
          part(sph(0.55, 12, 9), { c: '#f0ecff', t: '#ffffff', p: [s * 0.9, 3.6, 0], s: [0.8, 2.3, 0.6], r: [0, 0, -s * 0.2] }),
        ),
        ...LR((s) => part(sph(0.3, 10, 8), { c, p: [s * 0.92, 3.6, 0.2], s: [0.7, 2.3, 0.6], r: [0, 0, -s * 0.2] })),
        part(cyl(0.85, 0.85, 0.3, 20), {
          c: '#8d6fd1',
          t: '#b8a0e8',
          p: [0, 0.95, 2.75],
          r: [Math.PI / 2 - 0.15, 0, 0],
          s: [1, 1, 1.3],
        }),
        ...LR((s) => litP(cyl(0.38, 0.38, 0.2, 16), { c: '#ffe39a', p: [s * 1.65, 1.6, 2.05], r: [Math.PI / 2, 0, -s * 0.6] })),
      ],
      x,
      z,
      a,
    );
    col(x, z, 3.2);
  });
  // うすと、おもち
  put(
    [
      part(cyl(1.1, 0.8, 1.2, 20), { c: '#a8754f', t: '#d9a878', p: [0, 0.6, 0] }),
      part(sph(0.9, 18, 10), { c: '#ffffff', p: [0, 1.2, 0], s: [1, 0.45, 1] }),
    ],
    0,
    36,
  );
  col(0, 36, 1.2);
  put(
    [
      part(box(3, 0.7, 1.2), { c: '#c98a4a', p: [0, 0.35, 0] }),
      ...range(6).map((i) =>
        part(sph(0.3, 12, 8), {
          c: ['#ffffff', '#ffd0e0', '#d8f0c0'][i % 3],
          p: [-1.1 + (i % 3) * 1.1, 0.9 + (i > 2) * 0.32, i > 2 ? 0 : 0.2],
          s: [1, 0.75, 1],
        }),
      ),
    ],
    -5,
    42,
    0.5,
  );
  put(
    [
      part(cyl(5.6, 6, 0.4, 32), { c: '#7a7698', t: '#c4c0d8', p: [0, 0.05, 0] }),
      litP(tor(4.4, 0.13, 8, 40), { c: '#ffd34d', p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0] }),
    ],
    0,
    112,
  );
  // 星見のおか: 天文台
  put(
    [
      part(cyl(3.2, 3.6, 3.2, 26), { c: '#e4e0ff', t: '#ffffff', p: [0, 1.6, 0] }),
      part(new T.SphereGeometry(3.3, 26, 12, 0, TAU, 0, Math.PI / 2), { c: '#8d6fd1', t: '#cdb6ff', p: [0, 3.2, 0] }),
      part(cyl(0.55, 0.75, 4.6, 16), { c: '#ffd34d', t: '#fff0a8', p: [0, 5.6, 1.6], r: [0.75, 0, 0] }),
      part(cyl(0.8, 0.8, 0.3, 16), { c: '#4a4a8a', p: [0, 7.35, 3.2], r: [0.75, 0, 0] }),
      part(box(1.3, 2, 0.2), { c: '#4a4a8a', p: [0, 1, 3.45] }),
    ],
    0,
    -106,
  );
  col(0, -106, 3.8);
  // UFO
  ufo = new T.Mesh(merge(ufoP()), propMat);
  ufo.position.set(94, y(94, -24) + 1.5, -24);
  ufo.castShadow = true;
  g.add(ufo);
  col(94, -24, 3.4);
  // 地球
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const q = c.getContext('2d');
  for (let j = 0; j < 128; j++)
    for (let i = 0; i < 256; i++) {
      const a = (i / 256) * TAU,
        b = (j / 128) * Math.PI,
        u = Math.sin(b) * Math.cos(a) * 2.1 + 9,
        v = Math.cos(b) * 2.1 + Math.sin(b) * Math.sin(a) * 1.7,
        n = noise(u, v) + noise(u * 2.7, v * 2.7) * 0.45,
        w = noise(u * 2 + 30, v * 4.4);
      q.fillStyle =
        w > 0.42 ? '#ffffff' : j < 11 || j > 117 ? '#f4fbff' : n > 0.18 ? (n > 0.5 ? '#c8b878' : '#5fb868') : '#2f86d8';
      q.fillRect(i * 2, j * 2, 2, 2);
    }
  const tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  earth = new T.Mesh(new T.SphereGeometry(95, 40, 26), new T.MeshBasicMaterial({ map: tx, fog: false }));
  const halo = new T.Mesh(
    new T.SphereGeometry(103, 40, 26),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'varying vec3 n,v;void main(){float f=max(dot(normalize(n),normalize(v)),0.);gl_FragColor=vec4(.45,.75,1.,pow(f,1.6)*smoothstep(.95,.3,f)*.7);}',
    }),
  );
  earth.add(halo);
  scene.add(earth);
}
const ufoP = () => [
  part(sph(3.2, 34, 14), { c: '#8a94c8', t: '#e4e8ff', s: [1, 0.3, 1] }),
  part(sph(1.6, 26, 14), { c: '#7fe0d0', t: '#e0fff8', p: [0, 0.7, 0], s: [1, 0.95, 1] }),
  part(tor(2.7, 0.16, 8, 44), { c: '#ffd34d', r: [Math.PI / 2, 0, 0] }),
  ...range(8).map((i) =>
    part(sph(0.26, 10, 8), { c: BLOOM[i % 6], k: 1.6, p: [Math.cos(i * 0.785) * 2.3, -0.62, Math.sin(i * 0.785) * 2.3] }),
  ),
];

// ---- 光と空 ----
let lumi = 0;
function dimLight(dt) {
  const k = P.ride?.dim ? dimOf(cam.position.x) : dimOf(P.pos.x);
  for (const q in DG) DG[q].visible = q == k;
  if (earth) earth.visible = k == 'moon';
  if (terrainG) terrainG.visible = !k;
  grass.visible = !k || k == 'old' || k == 'isle';
  setEra(k);
  if (!k) return;
  if (!DG[k]) buildDim(k);
  flies.visible = false;
  if (k == 'hara') return haraLight();
  const f = scene.fog;
  if (k == 'past' || k == 'old' || k == 'isle') {
    // 青空のした。時こくは 島と同じように うつる
    sky.visible = true;
    f.color.lerp(_c2.set('#ffe6c0'), 0.18 * (1 - U.night.value));
    lamp.intensity = Math.min(lamp.intensity, lerp(5, 15, U.night.value)); // 昼は まぶしすぎないように
    return;
  }
  if (k == 'star' || k == 'star0') return light7(k, dt);
  U.cloud.value = -2; // 雲をけす
  U.dusk.value = 0;
  if (k == 'maze') {
    sky.visible = false;
    f.color.set('#04060c');
    scene.background = f.color;
    f.density = U.fogD.value = P.light ? 0.016 : 0.03;
    U.hor.value.copy(f.color);
    U.zen.value.copy(f.color);
    U.night.value = 1;
    hemi.color.set('#6a8ad0');
    hemi.groundColor.set('#1a2030');
    hemi.intensity = 0.42;
    sun.intensity = 0.02;
    return;
  }
  if (k == 'ruin') {
    const w = 0.12 + 0.88 * (S.mini.u2 ? 1 : (S.mini.lit || 0) / 7);
    lumi = lumi ? lerp(lumi, w, Math.min(1, dt * 0.8)) : w;
    const v = P.biome == 'valley' ? 0.5 : 0;
    sky.visible = false;
    f.color.set('#0a1826').lerp(_c2.set(v ? '#6aa88a' : '#5a7f8e'), lumi * 0.75);
    scene.background = f.color;
    f.density = U.fogD.value =
      cam.position.y < 0 && height(cam.position.x, cam.position.z) < 0 ? 0.03 : lerp(0.017, 0.0058, lumi);
    U.hor.value.copy(f.color);
    U.zen.value.set('#2f8f9a').multiplyScalar(0.3 + lumi * 0.7);
    hemi.color.set('#a8dcf0');
    hemi.groundColor.set('#d0a878');
    hemi.intensity = lerp(0.75, 2.2, lumi) + v * 0.3;
    sun.color.set('#ffe2b0');
    sun.intensity = lerp(0.35, 2, lumi);
    U.night.value = 0.35;
    lamp.intensity = Math.max(lamp.intensity, lerp(13, 3, lumi));
    sun.position.set(sun.target.position.x + 45, sun.target.position.y + 110, sun.target.position.z + 35);
  } else {
    U.night.value = 1;
    U.sunDir.value.set(0.55, 0.65, 0.5).normalize();
    U.zen.value.set('#05040f');
    U.hor.value.set('#1d1640');
    U.rainbow.value = 0;
    f.color.set('#1d1640');
    f.density = U.fogD.value = G.fly7 ? 0.0125 : 0.0032;
    hemi.color.set('#cfc8ff');
    hemi.groundColor.set('#9a8fc0');
    hemi.intensity = 1.55;
    sun.color.set('#fff4dc');
    sun.intensity = 2.5;
    sun.position.set(sun.target.position.x + 66, sun.target.position.y + 78, sun.target.position.z + 60);
    water.visible = false;
    sky.visible = true;
    earth.position.set(cam.position.x - 330, cam.position.y + 165, cam.position.z - 790);
    earth.rotation.y = U.time.value * 0.02;
  }
}

// ---- のりもの ----
let drillG, rocketG;
const drillP = () => [
  part(cyl(1.5, 1.5, 2.6, 24), { c: '#ffb02a', t: '#ffe08a', p: [0, 2.6, 0] }),
  part(new T.SphereGeometry(1.5, 24, 12, 0, TAU, 0, Math.PI / 2), { c: '#8be0f0', t: '#e4fbff', p: [0, 3.9, 0] }),
  part(cone(1.55, 2.6, 20), { c: '#8a94a4', t: '#dfe4ea', p: [0, 0.05, 0], r: [Math.PI, 0, 0] }),
  ...range(5).map((i) =>
    part(tor(1.35 - i * 0.27, 0.12, 7, 22), { c: '#ff6f5a', p: [0, 1.05 - i * 0.48, 0], r: [Math.PI / 2 + 0.16, 0, 0] }),
  ),
  part(tor(1.52, 0.14, 8, 30), { c: '#ff6f5a', p: [0, 3.85, 0], r: [Math.PI / 2, 0, 0] }),
  ...LR((s) => [
    part(sph(0.42, 12, 9), { c: '#6a7080', p: [s * 1.6, 2.5, 0], s: [0.6, 1.5, 1.2] }),
    part(sph(0.26, 12, 8), { c: '#fff6c0', k: 1.5, p: [s * 0.7, 2.9, 1.4] }),
  ]),
];
const rocketP = () => [
  part(cyl(1.25, 1.55, 4.2, 26), { c: '#fff4f0', t: '#ffffff', p: [0, 3.4, 0] }),
  part(cone(1.27, 2.4, 26), { c: '#ff6f7a', t: '#ffb0b0', p: [0, 6.7, 0] }),
  part(sph(0.22, 10, 8), { c: '#ffd34d', p: [0, 7.95, 0] }),
  part(cyl(0.66, 0.66, 0.22, 22), { c: '#ffd34d', p: [0, 4.2, 1.33], r: [Math.PI / 2, 0, 0] }),
  part(cyl(0.5, 0.5, 0.26, 22), { c: '#7fd0f0', t: '#dff6ff', p: [0, 4.2, 1.35], r: [Math.PI / 2, 0, 0] }),
  ...range(3).map((i) =>
    part(box(0.24, 2.1, 1.5), {
      c: '#ff6f7a',
      t: '#ffb0b0',
      p: [Math.sin(i * 2.094) * 1.75, 1.55, Math.cos(i * 2.094) * 1.75],
      r: [0, i * 2.094, 0],
    }),
  ),
  part(tor(1.42, 0.14, 8, 30), { c: '#ffd34d', p: [0, 2.3, 0], r: [Math.PI / 2, 0, 0] }),
  part(cyl(0.8, 1.15, 0.8, 20), { c: '#6a7080', p: [0, 1, 0] }),
];
const LAND = {
  star: () => HS(HLAND[0], HLAND[1] + 6),
  ruin: () => RU(0, 106),
  moon: () => MO(0, 112),
  home: () => V3(137, height(137, 268), 268),
};
function trip(to) {
  if (G.mini) G.mini.end();
  mountOff(1);
  const from = dimOf(P.pos.x) || 'home',
    v = to == 'moon' || from == 'moon' || to == 'star' || from == 'star' ? 'r' : 'd',
    a = from == 'home' ? P.pos.clone() : from == 'ruin' && v == 'r' ? RU(...SILO) : LAND[from]();
  drillG ??= new T.Mesh(merge(drillP()), propMat);
  rocketG ??= new T.Mesh(merge(rocketP()), propMat);
  for (const m of [drillG, rocketG]) m.castShadow = true;
  scene.add(drillG, rocketG);
  P.ride = { dim: to, from: P.pos.clone(), v, a, b: LAND[to](), t: 0, m: v == 'r' ? rocketG : drillG };
  $('#hud').hidden = true;
  toast(v == 'r' ? '3、2、1……はっしゃ！！' : 'ドリルマシン、はっしん！');
  Snd.play('dbl');
}
const fade = (v) => ($('#fade').style.opacity = v);
function stepTrip(dt, t) {
  const r = P.ride,
    q = r.m.position,
    up = r.v == 'r';
  r.t += dt;
  const A = up ? 3.4 : 2.8,
    B = A + (up ? 3.4 : 2.4),
    boom = (p, n) =>
      puff(p, n, up ? ['#ffb347', '#fff0b8', '#ffffff', '#ff7a5a'] : ['#a8875a', '#d8c09a', '#8a6a4a'], {
        s: 5,
        vy: up ? -4 : 6,
        g: up ? 0 : 9,
        sz: 0.6,
        l: 1,
      });
  if (r.t < A) {
    const e = Math.max(0, r.t - 0.9);
    q.copy(r.a);
    q.x += Math.sin(r.t * 60) * 0.06;
    q.y += up ? e ** 2.4 * 6 : -e * 4;
    r.m.rotation.y = up ? 0 : r.t * 14;
    if (Math.random() < 0.7) boom(up ? q : r.a, 3);
    fade(sstep(A - 0.6, A - 0.05, r.t));
    if (!r.s1 && r.t > 0.9) (r.s1 = 1), Snd.note(70, 0, 2, 0.2, 'sawtooth', up ? 300 : 40);
  } else {
    if (!r.mid) {
      r.mid = 1;
      P.pos.copy(r.b);
      P.yaw = Math.PI;
      Cam.yaw = 0;
      if (r.dim != 'home' && !DG[r.dim]) buildDim(r.dim);
      stepCam(0, 1);
      cullSectors(P.pos, ql.far);
    }
    const e = clamp((r.t - A) / (B - A)),
      k = 1 - (1 - e) ** 3;
    q.copy(r.b);
    q.y += up ? (1 - k) * 34 : (k - 1) * 6;
    r.m.rotation.y = up ? 0 : (1 - k) * 20;
    if (e < 0.8 && Math.random() < 0.7) boom(up ? q : r.b, 3);
    fade(1 - sstep(A + 0.1, A + 0.9, r.t));
  }
  P.pos.set(q.x, Math.max(q.y, up ? -99 : height(q.x, q.z) - 2) + (up ? 0 : 1.2), q.z);
  P.vel.set(0, 0, 0);
  P.swim = false;
  hero.g.position.set(q.x, q.y + (up ? -60 : 3.3), q.z);
  hero.g.visible = !up;
  if (petG) petG.visible = false;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: 0 });
  P.biome = biomeAt(P.pos.x, P.pos.z);
  if (r.t >= B) {
    P.ride = null;
    hero.g.visible = true;
    if (petG) petG.visible = !!S.pet;
    fade(0);
    $('#hud').hidden = false;
    P.pos.set(r.b.x, r.b.y + 0.3, r.b.z - 13);
    petSnap();
    if (P2.on) p2snap();
    if (r.dim == 'ruin') S.way[RUWAY] = 1;
    if (r.dim == 'moon') (S.way[RUWAY + 2] = 1), (S.mini.moon = 1);
    toast(
      {
        ruin: 'ちていの 古代いせきに ついた！',
        moon: '月に ついた！ からだが ふわふわする！',
        home: 'さくら村に ついたよ！',
        star: 'あたらしい星に ついた！',
      }[r.dim],
    );
    Snd.play('win');
    save(1);
  }
}
function gateTalk(k) {
  const here = dimOf(P.pos.x) || 'home',
    n = { home: 'さくら村へ', ruin: '地下の いせきへ', moon: '月へ', star: 'あたらしい星へ' };
  say(
    NPCS[k].n,
    [here == 'home' ? 'さあ、どこへ行くかね？' : 'つぎは、どこへ行くかね？'],
    [
      ...['home', 'ruin', 'moon', 'star']
        .filter((q) => q != here && (q != 'moon' || moonOn()) && (q != 'star' || starOn()))
        .map((q) => [n[q], () => trip(q)]),
      ['やめる', 0],
    ],
  );
}
function stepDims(dt, t) {
  dimLight(dt);
  const k = dimOf(P.pos.x);
  if (rocketG && !P.ride?.dim) {
    // とめてあるロケットとドリル
    rocketG.visible = k == 'ruin' || k == 'moon' || k == 'star' || (!k && moonOn());
    const p = k == 'star' ? LAND.star() : k == 'moon' ? LAND.moon() : k == 'ruin' ? RU(...SILO) : V3(0, -500, 0);
    rocketG.position.copy(p);
    rocketG.rotation.y = 0;
    drillG.visible = !k || k == 'ruin';
    if (k == 'ruin') drillG.position.copy(RU(13, 108, 2.2));
    else drillG.position.set(140, height(140, 266) + 2.2, 266);
  } else if (!rocketG && (k == 'ruin' || k == 'moon' || k == 'star')) {
    drillG = new T.Mesh(merge(drillP()), propMat);
    rocketG = new T.Mesh(merge(rocketP()), propMat);
    drillG.castShadow = rocketG.castShadow = true;
    scene.add(drillG, rocketG);
  }
  if (ufo && k == 'moon' && !S.mini.ufoRide) {
    ufo.rotation.y = U.time.value * 0.3;
    ufo.position.y = dimH(DIM.moon.x + 94, -24) + 2.2 + Math.sin(U.time.value * 1.3) * 0.4;
  }
  stepMini(dt, t);
  stepToki(dt, t);
  stepTabi(dt, t);
  stepStar(dt, t);
  stepSaikai(dt, t);
  stepMirai(dt, t);
  nkStepAll(dt, t);
  stepKs(dt, t);
  stepKaseki(dt, t);
  stepRitou(dt, t);
  stepLure(dt, t);
  stepOya(dt);
  stepYumeru(dt, t);
  stepDream(dt, t);
  stepOro(dt, t);
  stepDen(dt, t);
}
