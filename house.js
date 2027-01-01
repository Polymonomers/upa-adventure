// おうちの増改築: 部屋の広さ、家の形、色、かざり、さく
const LV = [
  // 名前, 部屋の半分のはば, 半分のおくゆき, 外から見た大きさ, ねだん
  ['ふつう', 6, 5, 1, 0],
  ['ひろい', 8, 6.5, 1.1, 200],
  ['とても ひろい', 10, 8, 1.2, 500],
  ['おやしき', 12, 9.5, 1.32, 2000],
  ['大宮殿', 14, 11, 1.45, 5000],
];
const HCAP = (h) => (h.tt ? 80 : 0) + 120 + h.lv * 40 + Object.keys(h.rm).length * 30; // 置ける数
const WCOL = [
  ['クリーム', '#fff0d8', '#fffaf0'],
  ['しろ', '#eef2f6', '#ffffff'],
  ['さくら', '#ffd3e0', '#fff0f5'],
  ['みず', '#c4e8f5', '#eefaff'],
  ['わかば', '#d3ecc0', '#f2fbe8'],
  ['レモン', '#ffe99a', '#fff9dc'],
  ['ラベンダー', '#dccff5', '#f5efff'],
  ['れんが', '#b8644a', '#d88f70'],
];
const DCOL = [
  ['むらさき', '#7a5fa8', '#a98ad6'],
  ['あか', '#c23f3a', '#ee7a68'],
  ['みどり', '#3f8450', '#7cc47e'],
  ['あお', '#2f6fae', '#74b4e6'],
  ['きいろ', '#e0a020', '#ffd866'],
  ['木', '#8a5a3c', '#c08a5e'],
];
// 窓やあかり。夜に光らせるしるしを付ける
const litPart = (g, o) => Object.assign(part(g, o), { lit: 1 });
// ドア。z は家の中心からの前後
const doorPart = (o, z = 2.36) => [
  part(box(1.1, 1.9, 0.2), { c: o.d, t: o.d2, p: [0, 0.95, z] }),
  part(cyl(0.55, 0.55, 0.2, 20), { c: o.d2, p: [0, 1.9, z], r: [Math.PI / 2, 0, 0] }),
  part(sph(0.07), { c: '#ffd34d', p: [0.35, 1, z + 0.14] }),
  part(box(2, 0.14, 1.2), { c: '#cdbfae', p: [0, 0.03, z + 0.64] }),
];
const winPart = (x, y, z, a, r = 0.42, w = '#fffaf0') => [
  part(
    cyl(r * 1.22, r * 1.22, 0.1, 20)
      .rotateX(Math.PI / 2)
      .rotateY(a),
    { c: w, p: [x, y, z] },
  ),
  litPart(
    cyl(r, r, 0.16, 20)
      .rotateX(Math.PI / 2)
      .rotateY(a),
    { c: '#ffe39a', k: 1.2, p: [x, y, z] },
  ),
];
// 玄関だけ前にとび出した小部屋
const porch = (o, z) => [
  part(box(1.9, 2.3, 1.6), { c: o.w, t: o.w2, p: [0, 1.1, z - 0.8] }),
  part(cyl(0.95, 0.95, 1.6, 20).rotateX(Math.PI / 2), { c: o.w2, p: [0, 2.2, z - 0.8] }),
  ...doorPart(o, z),
];
// [名前, ねだん, てっぺんの高さ, ドアの位置, 形]
const HSHAPE = [
  [
    'きのこ',
    0,
    5.6,
    2.36,
    (o) => [
      part(cyl(2.3, 2.5, 3, 22), { c: o.w, t: o.w2, p: [0, 1.4, 0] }),
      part(new T.SphereGeometry(3.4, 28, 12, 0, TAU, 0, 1.55), { c: o.r, t: o.r2, p: [0, 2.6, 0], s: [1, 0.86, 1] }),
      part(cyl(3.35, 2.3, 0.3, 26), { c: '#fdeed8', p: [0, 2.56, 0] }),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = i * 2.4,
          u = 0.35 + (i % 3) * 0.35;
        return part(sph(0.36, 12, 8), {
          c: '#fffaf0',
          p: [Math.sin(a) * Math.sin(u) * 3.36, 2.6 + Math.cos(u) * 2.9, Math.cos(a) * Math.sin(u) * 3.36],
          s: [1, 0.5, 1],
        });
      }),
      ...LR((s) => winPart(Math.sin(s * 0.9) * 2.34, 1.7, Math.cos(s * 0.9) * 2.34, s * 0.9)),
    ],
  ],
  [
    'さんかく屋根',
    100,
    5.1,
    2.15,
    (o) => [
      part(box(4.4, 2.8, 4.2), { c: o.w, t: o.w2, p: [0, 1.4, 0] }),
      part(cyl(2.54, 2.54, 4.18, 3).rotateX(-Math.PI / 2), { c: o.w2, p: [0, 3.42, 0], s: [1, 0.5, 1] }),
      ...LR((s) => [
        part(box(3.35, 0.24, 5.1), { c: o.r, t: o.r2, p: [s * 1.3, 3.72, 0], r: [0, 0, -s * 0.7] }),
        part(box(0.26, 2.8, 0.26), { c: '#a8754f', p: [s * 2.16, 1.4, 2.06] }),
        part(box(0.26, 2.8, 0.26), { c: '#a8754f', p: [s * 2.16, 1.4, -2.06] }),
        ...[-1, 1].map((q) => part(box(3.35, 0.16, 0.16), { c: '#fffaf0', p: [s * 1.3, 3.7, q * 2.58], r: [0, 0, -s * 0.7] })),
        part(box(0.86, 0.9, 0.12), { c: '#fffaf0', p: [s * 1.36, 1.65, 2.13] }),
        litPart(box(0.66, 0.7, 0.16), { c: '#ffe39a', k: 1.2, p: [s * 1.36, 1.65, 2.14] }),
        part(box(0.96, 0.2, 0.32), { c: '#a8754f', p: [s * 1.36, 1.12, 2.25] }),
        ...[-0.28, 0, 0.28].map((x, i) =>
          part(sph(0.14, 8, 6), { c: ['#ff7a9c', '#ffd34d', '#ff9a5a'][i], p: [s * 1.36 + x, 1.28, 2.28] }),
        ),
      ]),
      part(box(0.3, 0.3, 5.2), { c: o.r, p: [0, 4.82, 0], r: [0, 0, Math.PI / 4] }),
      ...winPart(0, 3.5, 2.12, 0, 0.36),
    ],
  ],
  [
    'おしろ',
    300,
    7.7,
    2.3,
    (o) => [
      part(cyl(2.3, 2.45, 3.3, 24), { c: o.w, t: o.w2, p: [0, 1.6, 0] }),
      ...Array.from({ length: 12 }, (_, i) =>
        part(box(0.62, 0.46, 0.34), {
          c: o.w2,
          p: [Math.sin((i / 12) * TAU) * 2.2, 3.45, Math.cos((i / 12) * TAU) * 2.2],
          r: [0, (i / 12) * TAU, 0],
        }),
      ),
      part(cyl(1.3, 1.4, 2.2, 20), { c: o.w, t: o.w2, p: [0, 4.2, -0.2] }),
      part(cone(1.75, 2.3, 24), { c: o.r, t: o.r2, p: [0, 6.4, -0.2] }),
      ...winPart(0, 4.5, 1.12, 0, 0.36),
      ...LR((s) => [
        part(cyl(0.72, 0.82, 4.1, 16), { c: o.w, t: o.w2, p: [s * 2.25, 2, 0.75] }),
        part(cone(1.05, 1.7, 18), { c: o.r, t: o.r2, p: [s * 2.25, 4.9, 0.75] }),
        ...winPart(s * 2.25 + s * 0.2, 2.7, 1.44, s * 0.25, 0.26),
        part(sph(0.12, 8, 6), { c: '#ffd34d', p: [s * 2.25, 5.8, 0.75] }),
      ]),
    ],
  ],
  [
    'まきがい',
    200,
    5.9,
    3,
    (o) => [
      ...Array.from({ length: 46 }, (_, i) => {
        const u = 1 - i / 50,
          a = 2.2 + i * 0.42,
          c = [o.r, o.r2, '#fff6e6'][i % 3];
        return part(sph(0.35 + 1.05 * u, 14, 10), {
          c,
          t: i % 3 == 2 ? '#ffffff' : o.r2,
          p: [Math.cos(a) * 1.35 * u, 0.9 + i * 0.1, Math.sin(a) * 1.35 * u],
        });
      }),
      ...LR((s) => winPart(Math.sin(s * 0.95) * 2.42, 1.5, Math.cos(s * 0.95) * 2.42, s * 0.95, 0.36)),
    ],
  ],
  [
    'ケーキ',
    250,
    6,
    2.4,
    (o) => [
      part(cyl(2.4, 2.45, 2.6, 26), { c: o.w, t: o.w2, p: [0, 1.3, 0] }),
      part(cyl(2.47, 2.5, 0.28, 26), { c: o.r2, p: [0, 1.05, 0] }),
      part(cyl(2.5, 2.5, 0.3, 26), { c: o.r, t: o.r2, p: [0, 2.6, 0] }),
      ...Array.from({ length: 16 }, (_, i) =>
        part(new T.CapsuleGeometry(0.22, 0.15 + (i % 3) * 0.2, 3, 8), {
          c: o.r2,
          p: [Math.sin((i / 16) * TAU) * 2.38, 2.42 - (i % 3) * 0.08, Math.cos((i / 16) * TAU) * 2.38],
        }),
      ),
      part(cyl(1.6, 1.65, 1.5, 24), { c: o.w, t: o.w2, p: [0, 3.4, 0] }),
      part(cyl(1.7, 1.7, 0.26, 24), { c: o.r, t: o.r2, p: [0, 4.15, 0] }),
      ...Array.from({ length: 11 }, (_, i) =>
        part(new T.CapsuleGeometry(0.18, 0.12 + (i % 2) * 0.2, 3, 8), {
          c: o.r2,
          p: [Math.sin((i / 11) * TAU) * 1.6, 4, Math.cos((i / 11) * TAU) * 1.6],
        }),
      ),
      ...Array.from({ length: 7 }, (_, i) => {
        const x = Math.sin((i / 7) * TAU) * 1.2,
          z = Math.cos((i / 7) * TAU) * 1.2;
        return [
          part(sph(0.32, 10, 8), { c: '#ffffff', p: [x, 4.34, z], s: [1, 0.55, 1] }),
          part(cone(0.26, 0.5, 10), { c: '#ff3f4f', t: '#ff8a7a', k: 1.25, p: [x, 4.72, z] }),
          part(sph(0.27, 10, 6), { c: '#ff3f4f', k: 1.2, p: [x, 4.5, z], s: [1, 0.5, 1] }),
        ];
      }).flat(),
      part(cyl(0.16, 0.16, 1.1, 10), { c: '#fff', t: '#ffc2d8', p: [0, 4.8, 0] }),
      litPart(sph(0.17, 8, 8), { c: '#ffb03a', t: '#fff0a0', k: 1.4, p: [0, 5.55, 0], s: [1, 1.6, 1] }),
      ...LR((s) => winPart(Math.sin(s * 0.9) * 2.4, 1.75, Math.cos(s * 0.9) * 2.4, s * 0.9)),
    ],
  ],
  [
    'かぼちゃ',
    250,
    5.2,
    2.95,
    (o) => [
      ...Array.from({ length: 10 }, (_, i) =>
        part(sph(1.45, 16, 12), {
          c: o.r,
          t: o.r2,
          p: [Math.sin((i / 10) * TAU) * 1.3, 1.85, Math.cos((i / 10) * TAU) * 1.3],
          s: [0.82, 1.32, 0.82],
          r: [0, 0, 0],
        }),
      ),
      part(cyl(0.2, 0.42, 1.1, 10), { c: '#5f8a3f', t: '#9cc46a', p: [0.06, 4.05, 0], r: [0, 0, -0.2] }),
      ...[0.4, 2.4, 4.4].map((a) =>
        part(sph(0.75, 12, 6), {
          c: '#5fa04f',
          t: '#a4d47a',
          p: [Math.sin(a) * 0.85, 3.68, Math.cos(a) * 0.85],
          s: [0.75, 0.12, 1.2],
          r: [0.25, a, 0],
        }),
      ),
      ...LR((s) => winPart(Math.sin(s * 0.95) * 2.44, 1.8, Math.cos(s * 0.95) * 2.44, s * 0.95, 0.46)),
    ],
  ],
];
// かざり: [名前, ねだん]
const HEX = {
  flower: ['お花のかだん', 40],
  lamp: ['ランタン', 40],
  smoke: ['えんとつ', 30],
  flag: ['はたかざり', 60],
  post: ['ポスト', 30],
  star: ['てっぺんの星', 60],
};
const HFENCE = [
  ['しろいさく', 0],
  ['いけがき', 80],
  ['石がき', 80],
  ['おかしのさく', 100],
  ['なし', 0],
];
const BLOOM = ['#ff7a9c', '#ffd34d', '#ff9a5a', '#c48bff', '#ffffff', '#7ec8ff'];
const colOf = (h) => {
  const [, r, r2] = ROOFS[h.roof],
    [, w, w2] = WCOL[h.out.w],
    [, d, d2] = DCOL[h.out.d];
  return { r, r2, w, w2, d, d2 };
};
// 増築で建つ、となりの小さな棟: [x, z, 大きさ]
const WING = [
  [-3.5, -1.1, 0.66],
  [3.6, -1.5, 0.74],
  [-1.7, -4, 0.7],
  [2.4, -4.5, 0.8],
];
// 家のぶつかる場所: [x, z, 半径]
const houseCircles = (h) => {
  const k = LV[h.lv][3];
  return [
    [0, 0, 2.75 * k],
    ...(h.rm[6] ? [[5.2 * k, 1.6 * k, 1.8 * k]] : []),
    ...WING.slice(0, h.lv).map(([x, z, s]) => [x * k, z * k, 2.6 * s * k]),
  ];
};
const doorZ = (h) => HSHAPE[h.out.s][3] * LV[h.lv][3];
function houseParts(h) {
  const o = colOf(h),
    [, , top, dz, f] = HSHAPE[h.out.s],
    k = LV[h.lv][3],
    x = h.out.x,
    main = [...f(o), ...(dz > 2.6 ? porch(o, dz) : doorPart(o, dz)), ...roomOutside(h, o, f, top)];
  if (x.smoke)
    main.push(
      part(cyl(0.3, 0.34, 1.7, 12), { c: '#c98a6a', t: '#e0b090', p: [1.35, top - 0.9, -0.75] }),
      part(cyl(0.4, 0.4, 0.2, 12), { c: '#8a5a4a', p: [1.35, top, -0.75] }),
    );
  if (x.star)
    main.push(
      part(cyl(0.05, 0.05, 0.6, 6), { c: '#c9a24a', p: [0, top + 0.1, 0] }),
      litPart(star(0.55, 0.2), { c: '#ffe27a', k: 1.35, p: [0, top + 0.8, 0] }),
    );
  const L = main.map((g) => g.scale(k, k, k));
  for (const [wx, wz, s] of WING.slice(0, h.lv))
    L.push(
      ...[...f(o), ...winPart(0, 1.5, dz > 2.6 ? 2.72 : dz, 0, 0.5)].map((g) =>
        g.scale(s * k, s * k, s * k).translate(wx * k, 0, wz * k),
      ),
    );
  if (x.flower)
    houseCircles(h).forEach(([cx, cz, r], n) => {
      for (let i = 0; i < r * 8; i++) {
        const a = (i / (r * 8)) * TAU,
          px = cx + Math.sin(a) * (r + 0.12),
          pz = cz + Math.cos(a) * (r + 0.12);
        if ((Math.abs(px) < 1.5 && pz > 0) || houseCircles(h).some(([qx, qz, q], m) => m != n && hyp(px - qx, pz - qz) < q))
          continue;
        L.push(
          part(sph(0.3, 8, 6), { c: '#4f8f4a', t: '#8cc86a', p: [px, 0.12, pz], s: [1, 0.8, 1] }),
          part(sph(0.15, 8, 6), { c: BLOOM[i % 6], p: [px + 0.08, 0.42, pz + 0.06] }),
          part(sph(0.12, 8, 6), { c: BLOOM[(i + 2) % 6], p: [px - 0.14, 0.34, pz - 0.04] }),
        );
      }
    });
  const z = doorZ(h);
  L.push(...bigDeco(h, k, z, top));
  if (x.lamp)
    for (const s of [-1, 1])
      L.push(
        part(cyl(0.05, 0.08, 1.5, 8), { c: '#5a4a4a', p: [s * 1.25, 0.75, z + 0.9] }),
        litPart(box(0.3, 0.36, 0.3), { c: '#ffe08a', k: 1.5, p: [s * 1.25, 1.66, z + 0.9] }),
        part(cone(0.3, 0.24, 4), { c: '#5a4a4a', p: [s * 1.25, 1.96, z + 0.9], r: [0, Math.PI / 4, 0] }),
      );
  if (x.post)
    L.push(
      part(cyl(0.06, 0.06, 1, 8), { c: '#8a5a3c', p: [-2.4, 0.5, 4.5] }),
      part(box(0.5, 0.42, 0.66), { c: '#d8433c', t: '#f27a68', p: [-2.4, 1.15, 4.5] }),
      part(cyl(0.25, 0.25, 0.66, 14).rotateX(Math.PI / 2), { c: '#f27a68', p: [-2.4, 1.36, 4.5] }),
      part(box(0.34, 0.06, 0.02), { c: '#fffaf0', p: [-2.4, 1.28, 4.84] }),
    );
  if (x.flag) {
    // 家の前に、旗のひもをわたす
    const Z = z + 0.3,
      Y = 4.7 * k,
      W = 3.5 * k,
      at = (u) => Y - (0.25 - u * u) * 2.2;
    for (const s of [-1, 1])
      L.push(
        part(cyl(0.06, 0.08, Y + 0.1, 8), { c: '#fffaf0', p: [s * W, Y / 2, Z] }),
        part(sph(0.15, 10, 8), { c: '#ffd34d', p: [s * W, Y + 0.12, Z] }),
      );
    for (let i = 0; i < 11; i++) {
      const u = i / 10 - 0.5,
        v = u + 0.1,
        dx = 0.2 * W,
        dy = at(v) - at(u);
      if (i && i < 10)
        L.push(
          part(cone(0.24, 0.46, 3), { c: BLOOM[i % 6], p: [u * 2 * W, at(u) - 0.24, Z], r: [Math.PI, 0, 0], s: [1, 1, 0.15] }),
        );
      if (i < 10)
        L.push(
          part(cyl(0.02, 0.02, hyp(dx, dy), 4), {
            c: '#fffaf0',
            p: [(u + v) * W, (at(u) + at(v)) / 2, Z],
            r: [0, 0, Math.atan2(dy, dx) - Math.PI / 2],
          }),
        );
    }
  }
  return L;
}
function fenceParts(f) {
  const L = [];
  if (f == 4) return L;
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * TAU;
    if (Math.abs(a - Math.PI / 2) < 0.2) continue;
    const x = Math.cos(a) * 19,
      z = Math.sin(a) * 19,
      r = -a + Math.PI / 2,
      b = a + 0.07,
      x2 = Math.cos(b) * 19,
      z2 = Math.sin(b) * 19;
    if (f == 0)
      L.push(
        part(box(0.34, 0.9, 0.1), { c: '#fffaf0', p: [x, 0.4, z], r: [0, r, 0] }),
        part(box(2.5, 0.1, 0.07), { c: '#f3e6d0', p: [x2, 0.55, z2], r: [0, -b + Math.PI / 2, 0] }),
      );
    if (f == 1)
      L.push(
        part(sph(0.95, 10, 7), { c: '#3f7f45', t: '#8cc86a', p: [x, 0.35, z], s: [1.5, 0.85, 0.6], r: [0, r, 0] }),
        ...[0, 1, 2].map((q) =>
          part(sph(0.13, 6, 5), {
            c: BLOOM[(i + q * 2) % 6],
            p: [
              x * 0.975 + (q - 1) * 0.5 * Math.sin(r + 1.57),
              0.5 + (q % 2) * 0.35,
              z * 0.975 + (q - 1) * 0.5 * Math.cos(r + 1.57),
            ],
          }),
        ),
      );
    if (f == 2)
      L.push(
        ...[0, 1, 2].map((q) =>
          part(sph(0.55, 7, 5), {
            c: ['#8f949c', '#a8a39a', '#b9bec4'][(i + q) % 3],
            t: '#dfe3e6',
            p: [Math.cos(a + q * 0.047) * 19, 0.24 + (q % 2) * 0.12, Math.sin(a + q * 0.047) * 19],
            s: [1, 0.85, 0.75],
            r: [0, r + q, 0],
          }),
        ),
      );
    if (f == 3)
      L.push(
        ...[0, 1, 2, 3].map((q) =>
          part(cyl(0.13, 0.13, 0.3, 10), {
            c: q % 2 ? '#ffffff' : ['#ff6f91', '#7ec8ff', '#9fd86a'][i % 3],
            p: [x, 0.15 + q * 0.3, z],
          }),
        ),
        part(sph(0.26, 12, 9), { c: BLOOM[i % 6], p: [x, 1.36, z] }),
        part(box(2.5, 0.16, 0.16), { c: '#ffd9e6', p: [x2, 0.6, z2], r: [0, -b + Math.PI / 2, 0] }),
      );
  }
  return L;
}
// 外の家とさく。形や色が変わったときだけ、作りなおす
const outM = [null, null];
function drawOutside(n) {
  const h = S.homes[n],
    H = HOMES[n],
    k = JSON.stringify([h.lv, h.roof, h.out, Object.keys(h.rm)]);
  drawMovers(n);
  if (outM[n]?.k == k) return;
  for (const m of outM[n]?.L || []) scene.remove(m), m.geometry.dispose();
  const Y = oy(n, 0),
    f = fenceParts(h.out.f);
  const G = houseParts(h);
  outM[n] = {
    k,
    L: [
      addProp(
        G.filter((g) => !g.lit),
        H.x,
        Y,
        H.z,
      ),
      addProp(
        G.filter((g) => g.lit),
        H.x,
        Y,
        H.z,
        0,
        1,
        glowMat,
      ),
    ],
  };
  if (f.length) outM[n].L.push(addProp(f, H.x, Y, H.z));
}
let smokeT = 0;
function stepHouse(dt) {
  if (!indoor()) stepMovers(U.time.value); // 温室では、自分の おうちの 観覧車や 気球を かくす
  if (P.room || !homeOpen() || (smokeT -= dt) > 0) return;
  smokeT = 0.45;
  HOMES.slice(0, 2).forEach((H, n) => {
    const h = S.homes[n],
      k = LV[h.lv][3];
    if (h.out.x.smoke && hyp(P.pos.x - H.x, P.pos.z - H.z) < 70)
      puff(V3(H.x + 1.35 * k, oy(n, 0) + (HSHAPE[h.out.s][2] + 0.3) * k, H.z - 0.75 * k), 2, ['#ffffff', '#e8ecf2'], {
        s: 0.4,
        vy: 1.6,
        g: -0.5,
        sz: 0.5,
        l: 2.6,
      });
  });
}
// 広さが変わったら、家具を部屋の中・家の外におさめる
function refit(n) {
  const h = S.homes[n],
    C_ = houseCircles(h);
  for (const f of h.items) {
    const [w, d] = roomDim(h, f.i),
      F = FURN[f.k];
    if (f.i && F?.hx) {
      // 大きな家具: 入らなくなったら もちものへ もどす
      const [ex, ez] = bigRect(F, f.r),
        [lo, hi] = roomSpan(w, f.i, f.x, f.k);
      if (ex * 2 > hi - lo - 0.2 || ez > d - 0.1) {
        f.out = 1;
        h.own[f.k] = (h.own[f.k] || 0) + 1;
      } else
        (f.x = +clamp(f.x, lo + ex + 0.08, hi - ex - 0.08).toFixed(2)),
          (f.z = +clamp(f.z, ez + 0.08 - d, d - ez - 0.08).toFixed(2));
      continue;
    }
    if (f.i) {
      if (f.w) {
        if (f.w == 1 || f.w == 4)
          (f.x = Math.max(0, w - (F?.wide || 0.75)) && clamp(f.x, (F?.wide || 0.75) - w, w - (F?.wide || 0.75))),
            (f.z = (f.w == 1 ? -1 : 1) * (d - 0.02));
        else (f.z = clamp(f.z, 0.75 - d, d - 0.75)), (f.x = (f.w == 2 ? -1 : 1) * (w - 0.02));
      } else
        (f.x = clamp(f.x, 0.5 - w, w - 0.5)),
          (f.z = clamp(f.z, 0.5 - d, d - 0.5)),
          f.i == 2 && !f.y && !isFlat(f.k) && (([lo, hi]) => (f.x = clamp(f.x, lo + 0.5, hi - 0.5)))(roomSpan(w, 2, f.x, f.k));
    } else
      for (const [x, z, r] of [...C_, ...C_]) {
        const q = hyp(f.x - x, f.z - z) || 1,
          R = r + 0.7;
        if (q < R) (f.x = x + ((f.x - x) / q) * R), (f.z = z + ((f.z - z) / q) * R);
      }
    f.x = +f.x.toFixed(2);
    f.z = +f.z.toFixed(2);
  }
  const o = h.items.filter((f) => f.out).length;
  if (o) (h.items = h.items.filter((f) => !f.out)), toast(`入らなくなった 大きな家具 ${o}こを、もちものに もどしました`);
}
const freshOut = () => ({ s: 0, w: 0, d: 0, f: 0, x: {} });
function cleanHouse(t, h, num, obj) {
  const o = obj(h.out),
    q = (v, m) => Math.round(num(v, 0, m, 0));
  t.lvm = q(h.lvm, LV.length - 1);
  t.lv = Math.min(q(h.lv, LV.length - 1), t.lvm);
  t.out = {
    s: q(o.s, HSHAPE.length - 1),
    w: q(o.w, WCOL.length - 1),
    d: q(o.d, DCOL.length - 1),
    f: q(o.f, HFENCE.length - 1),
    x: {},
  };
  for (const k in HEX) if (obj(o.x)[k]) t.out.x[k] = 1;
}
// ---- 増改築の画面 ----
const owned = (k, pr) => !pr || !!S.hs[k];
const priceTag = (k, pr) => (owned(k, pr) ? '' : `<em><i class="pl"></i>${pr}</em>`);
const hdots = (L, a, cur) =>
  `<div class="slots">${L.map(([t, c], i) => `<button data-${a}="${i}" aria-pressed="${cur == i}"><i class="dot" style="background:${c}"></i>${t}</button>`).join('')}</div>`;
const lock2 = (k, pr) => (owned(k, pr) || S.pearls >= pr ? '' : 'disabled');
const housePanel = (h) =>
  `<h2>増築 <small>部屋の広さ</small></h2>${LV.map(
    ([t, w, d, , pr], i) =>
      `<div class="q row"><span><b>${t}</b><small>はば ${w * 2} × おくゆき ${d * 2}・家具 ${120 + i * 40}こまで${i ? `・となりに小さな棟が ${i}つ` : ''}</small></span>${
        h.lv == i
          ? '<b class="now">いまここ</b>'
          : i <= h.lvm
            ? `<button class="mini w" data-lv="${i}">これにする</button>`
            : i == h.lvm + 1
              ? `<button class="mini w buy" data-lv="${i}" ${S.pearls < pr ? 'disabled' : ''}><i class="pl"></i>${pr}</button>`
              : '<small>ひとつ前の増築のあとで</small>'
      }</div>`,
  ).join('')}${roomsPanel(h)}<h2>おうちの形</h2><div class="grid">${HSHAPE.map(
    ([t, pr], i) =>
      `<button class="it" data-hs="${i}" aria-pressed="${h.out.s == i}" ${lock2('s' + i, pr)}><canvas data-hq="${[i, h.roof, h.out.w, h.out.d]}" width="160" height="160"></canvas>${t}${priceTag('s' + i, pr)}</button>`,
  ).join(
    '',
  )}</div><h2>色</h2><p>やね</p>${hdots(ROOFS, 'r', h.roof)}<p>かべ</p>${hdots(WCOL, 'hw', h.out.w)}<p>ドア</p>${hdots(DCOL, 'hd', h.out.d)}<h2>かざり</h2><div class="slots">${Object.entries(
    HEX,
  )
    .map(
      ([k, [t, pr]]) =>
        `<button data-hx="${k}" aria-pressed="${!!h.out.x[k]}" ${lock2('x' + k, pr)}>${t}${priceTag('x' + k, pr)}</button>`,
    )
    .join('')}</div><h2>にわのさく</h2><div class="slots">${HFENCE.map(
    ([t, pr], i) =>
      `<button data-hf="${i}" aria-pressed="${h.out.f == i}" ${lock2('f' + i, pr)}>${t}${priceTag('f' + i, pr)}</button>`,
  ).join('')}</div><p>増築・部屋・形・かざり・さくは、1回買うと 2けんのおうちの どちらでも、何度でも使えます。</p>`;
function bindHouse(on, h, n, done) {
  bindRooms(on, h, n, done);
  const buy = (k, pr) => {
    if (owned(k, pr)) return true;
    if (S.pearls < pr) return false;
    S.pearls -= pr;
    S.hs[k] = 1;
    Snd.play('pearl');
    return true;
  };
  on('[data-lv]', (d) => {
    const i = +d.lv,
      up = i > h.lvm;
    if (up) {
      if (i != h.lvm + 1 || S.pearls < LV[i][4]) return;
      S.pearls -= LV[i][4];
      for (const q of S.homes) q.lvm = i; // 2けん共通で えらべるようになる
    }
    if (h.items.length > 120 + i * 40 + Object.keys(h.rm).length * 30)
      return toast('家具が多すぎるみたい。すこし しまってからにしてね');
    h.lv = i;
    refit(n);
    done();
    if (P.room) {
      P.pos.x = HOMES[n].x + clamp(P.pos.x - HOMES[n].x, 0.6 - HW, HW - 0.6);
      P.pos.z = HOMES[n].z + clamp(P.pos.z - HOMES[n].z, 0.6 - HD, HD - 0.6);
      if (P2.on) p2snap();
    } else pushOut(n);
    if (up) {
      Snd.play('win');
      puff(V3(HOMES[n].x, P.pos.y + 2, HOMES[n].z), 60, ['#fff', '#ffe27a', '#ffb8d8', '#8be8ff'], { s: 7, vy: 7, l: 1.6 });
      toast('おうちが 広くなった！');
    }
  });
  on('[data-hs]', (d) => buy('s' + d.hs, HSHAPE[+d.hs][1]) && ((h.out.s = +d.hs), done()));
  on('[data-hw]', (d) => ((h.out.w = +d.hw), done()));
  on('[data-hd]', (d) => ((h.out.d = +d.hd), done()));
  on('[data-hf]', (d) => buy('f' + d.hf, HFENCE[+d.hf][1]) && ((h.out.f = +d.hf), done()));
  on('[data-hx]', (d) => {
    const x = h.out.x;
    if (x[d.hx]) delete x[d.hx];
    else if (buy('x' + d.hx, HEX[d.hx][1])) x[d.hx] = 1;
    done();
  });
}
// 大きくなった家の中に、うぱが うまらないようにする
function pushOut(n) {
  const H = HOMES[n];
  for (const p of P2.on ? [P.pos, P2.pos] : [P.pos])
    for (const [x, z, r] of houseCircles(S.homes[n])) {
      const dx = p.x - H.x - x,
        dz = p.z - H.z - z,
        d = hyp(dx, dz) || 1;
      if (d < r + 0.5) (p.x = H.x + x + (dx / d) * (r + 0.6)), (p.z = H.z + z + (dz / d) * (r + 0.6));
    }
}
// 外で増改築の画面をひらいているあいだは、家を正面から写す
const showHouse = () => panel == 'home' && hTab == 'house' && !P.room && curHome() >= 0;
// 家の大きさに合わせて、カメラを引く
function houseView() {
  const h = S.homes[curHome()],
    x = h.out.x;
  return (
    LV[h.lv][3] *
    clamp((HSHAPE[h.out.s][2] * (h.rm[2] ? 1.4 : 1)) / 6.6, 1, 1.75) *
    (x.wheel || x.arch || x.fount || x.gold || x.slide || x.ballo ? 1.25 : 1)
  );
}
