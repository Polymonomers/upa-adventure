'use strict';
// 化石ほりと 博物館。地面の ひびわれを ほって、館長に しらべてもらうと、骨格が くみ上がっていく
const BN = '#d8c8a0',
  BT = '#fffaf0';
// a から b への ほね
const bone = (a, b, r = 0.1, k = 1.5) => {
  const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    l = d.length(),
    q = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()),
    m = new T.Matrix4().compose(V3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, V3(1, 1, 1)),
    g = cyl(r * 0.75, r * 0.75, l, 8).applyMatrix4(m);
  return [
    part(g, { c: BN, t: BT }),
    part(sph(r * k, 9, 7), { c: BN, t: BT, p: a }),
    part(sph(r * k, 9, 7), { c: BN, t: BT, p: b }),
  ];
};
const ball = (r, p, s, o = {}) => part(sph(r, 14, 10), { c: BN, t: BT, p, s, ...o });
// せぼね: 点を なめらかに つないで、とげつきの ほねを ならべる
const spine = (P_, n, r0, r1, sp = 1) => {
  const c = new T.CatmullRomCurve3(P_.map((p) => V3(...p)));
  return range(n).flatMap((i) => {
    const t = i / (n - 1),
      p = c.getPoint(t),
      r = lerp(r0, r1, t);
    return [
      ball(r, [p.x, p.y, p.z], [1, 0.9, 1]),
      part(cone(r * 0.45, r * 2.4 * sp, 5), { c: BN, t: BT, p: [p.x, p.y + r * 1.3 * sp, p.z] }),
    ];
  });
};
const ribs = (z0, z1, n, R, y, sag = 0) =>
  range(n).map((i) => {
    const t = i / (n - 1),
      k = R * (0.72 + 0.28 * Math.sin(t * Math.PI));
    return part(tor(k, 0.055 + R * 0.025, 5, 16, Math.PI * 1.25), {
      c: BN,
      t: BT,
      p: [0, y - k * 0.86 + Math.sin(t * Math.PI) * sag, lerp(z0, z1, t)],
      r: [0, 0, -Math.PI * 0.125],
      s: [0.86, 1.08, 1],
    });
  });
const legB = (x, h, z, r, f = 1) => [
  ...bone([x, h, z], [x * 1.12, h * 0.52, z + 0.28 * f], r),
  ...bone([x * 1.12, h * 0.52, z + 0.28 * f], [x * 1.08, 0.18, z - 0.12 * f], r * 0.85),
  ...range(3).map((i) =>
    part(cone(r * 0.75, r * 3.4, 6), {
      c: BN,
      t: BT,
      p: [x * 1.08 + (i - 1) * r * 1.3, 0.1, z - 0.12 * f + r * 1.8],
      r: [Math.PI / 2, 0, (1 - i) * 0.3],
    }),
  ),
];
const skullE = (x, y, z, r) => LR((s) => part(sph(r, 10, 8), { c: '#3a2f3a', p: [s * x, y, z], s: [0.5, 1, 1] }));
const teeth = (n, w, y, z0, z1, h, up) =>
  LR((s) =>
    range(n).map((i) =>
      part(cone(0.055, h, 5), {
        c: '#fffdf4',
        p: [s * w * (1 - (i / n) * 0.35), y, lerp(z0, z1, i / (n - 1))],
        r: [up ? 0 : Math.PI, 0, 0],
      }),
    ),
  ).flat();
const small = (L) => [part(cyl(1, 1.15, 0.16, 9), { c: '#8a7a68', t: '#b8a890', p: [0, 0.08, 0] }), ...L];
// [名前, 場所 x, z, 高さ, むき, 大きさ, { 部品: 形 }, ひとこと]
const KSK = {
  tira: [
    'ティラノサウルス',
    0,
    -7,
    0,
    0.35,
    1,
    {
      あたま: () => [
        ball(0.72, [0, 5.35, 3.9], [0.78, 0.72, 1.5]),
        ball(0.5, [0, 5.05, 4.85], [0.7, 0.62, 1.2]),
        part(box(0.85, 0.24, 1.9), { c: BN, t: BT, p: [0, 4.35, 4.35], r: [0.28, 0, 0] }),
        ...skullE(0.55, 5.55, 3.95, 0.2),
        ...teeth(8, 0.42, 4.72, 3.9, 5.3, 0.32),
        ...teeth(7, 0.36, 4.62, 3.9, 5, 0.26, 1),
        ...spine(
          [
            [0, 4.3, 1.9],
            [0, 4.9, 2.6],
            [0, 5.3, 3.3],
          ],
          6,
          0.2,
          0.17,
        ),
      ],
      むね: () => [
        ...spine(
          [
            [0, 3.6, 0],
            [0, 3.95, 0.9],
            [0, 4.25, 1.8],
          ],
          7,
          0.25,
          0.21,
        ),
        ...ribs(0.25, 1.8, 7, 1.02, 3.9, 0.1),
        ...LR((s) => [
          ...bone([s * 0.6, 3.5, 1.9], [s * 0.8, 3.05, 2.2], 0.07),
          ...bone([s * 0.8, 3.05, 2.2], [s * 0.7, 2.95, 2.6], 0.06),
        ]).flat(),
      ],
      こし: () => [
        ball(0.6, [0, 3.45, -0.35], [1.15, 0.7, 1.1]),
        ...LR((s) => bone([s * 0.4, 3.3, -0.2], [s * 0.3, 2.5, 0.35], 0.12)).flat(),
      ],
      あし: () =>
        LR((s) => [
          ...bone([s * 0.62, 3.3, -0.3], [s * 0.85, 1.9, 0.45], 0.2),
          ...bone([s * 0.85, 1.9, 0.45], [s * 0.85, 0.75, -0.45], 0.16),
          ...bone([s * 0.85, 0.75, -0.45], [s * 0.85, 0.2, 0.05], 0.13),
          ...range(3).map((i) =>
            part(cone(0.14, 0.7, 7), {
              c: BN,
              t: BT,
              p: [s * 0.85 + (i - 1) * 0.26, 0.14, 0.45],
              r: [Math.PI / 2, 0, (1 - i) * 0.35],
            }),
          ),
        ]).flat(),
      しっぽ: () =>
        spine(
          [
            [0, 3.45, -0.9],
            [0, 3.5, -2.4],
            [0, 3.2, -4],
            [0.3, 3.1, -5.8],
          ],
          17,
          0.26,
          0.06,
        ),
    },
    'むかしの 森の王さま。うぱの 10ばいも 大きい！',
  ],
  bra: [
    'ブラキオサウルス',
    -21,
    -13,
    0,
    0.7,
    1,
    {
      あたま: () => [
        ball(0.42, [0, 10.1, 5.1], [0.85, 0.8, 1.35]),
        ball(0.26, [0, 10.42, 4.95], [0.8, 1, 0.9]),
        part(box(0.5, 0.13, 0.8), { c: BN, t: BT, p: [0, 9.7, 5.25], r: [0.2, 0, 0] }),
        ...skullE(0.32, 10.2, 5.05, 0.12),
        ...teeth(5, 0.22, 9.83, 5, 5.55, 0.14),
      ],
      くび: () =>
        spine(
          [
            [0, 4.9, 2.2],
            [0, 6.4, 3.3],
            [0, 8.2, 3.7],
            [0, 9.9, 4.6],
          ],
          17,
          0.33,
          0.17,
          0.7,
        ),
      むね: () => [
        ...spine(
          [
            [0, 4.3, -1.2],
            [0, 4.7, 0.6],
            [0, 4.8, 2],
          ],
          9,
          0.36,
          0.33,
          0.8,
        ),
        ...ribs(-1, 1.7, 8, 1.45, 4.55, 0.15),
      ],
      あし: () => LR((s) => [...legB(s * 1.15, 4.1, 1.7, 0.25), ...legB(s * 1.05, 3.8, -1.7, 0.25)]).flat(),
      しっぽ: () => [
        ball(0.75, [0, 4, -1.7], [1.1, 0.7, 0.9]),
        ...spine(
          [
            [0, 4.1, -2],
            [0, 3.4, -3.8],
            [0, 2.3, -5.6],
            [0.5, 1.7, -7.6],
          ],
          18,
          0.34,
          0.06,
          0.8,
        ),
      ],
    },
    '首が ながーい、のんびりやの 草食恐竜。',
  ],
  tri: [
    'トリケラトプス',
    -15.5,
    5,
    0,
    1.1,
    1.05,
    {
      あたま: () => [
        ball(0.68, [0, 2, 2.9], [0.82, 0.8, 1.35]),
        part(cone(0.34, 0.8, 8), { c: BN, t: BT, p: [0, 1.65, 3.85], r: [2.1, 0, 0] }),
        ...LR((s) => part(cone(0.16, 1.7, 9), { c: BN, t: '#fffdf4', p: [s * 0.42, 3, 3.3], r: [0.85, 0, -s * 0.16] })),
        part(cone(0.13, 0.6, 8), { c: BN, t: '#fffdf4', p: [0, 2.6, 3.75], r: [0.5, 0, 0] }),
        ...skullE(0.52, 2.15, 3.05, 0.15),
      ],
      えりかざり: () => [
        part(cyl(1.55, 1.2, 0.16, 24), { c: BN, t: BT, p: [0, 2.75, 1.95], r: [1.1, 0, 0] }),
        ...range(11).map((i) =>
          part(cone(0.13, 0.4, 6), {
            c: BN,
            t: '#fffdf4',
            p: [Math.cos(i * 0.314) * 1.6, 2.75 + Math.sin(i * 0.314) * 1.42, 1.95 - Math.sin(i * 0.314) * 0.72],
            r: [0, 0, i * 0.314 - Math.PI / 2],
          }),
        ),
      ],
      からだ: () => [
        ...spine(
          [
            [0, 2.45, -1.6],
            [0, 2.75, 0],
            [0, 2.4, 1.6],
          ],
          9,
          0.25,
          0.23,
        ),
        ...ribs(-1.1, 1.3, 7, 1.05, 2.5, 0.12),
      ],
      あし: () => LR((s) => [...legB(s * 0.95, 1.9, 1.3, 0.17), ...legB(s * 0.9, 2.1, -1.5, 0.18)]).flat(),
      しっぽ: () => [
        ball(0.5, [0, 2.3, -1.7], [1.1, 0.7, 0.9]),
        ...spine(
          [
            [0, 2.35, -2],
            [0, 1.9, -3],
            [0, 1.2, -4.2],
          ],
          10,
          0.22,
          0.07,
        ),
      ],
    },
    '3本の つのと、りっぱな えりかざり。',
  ],
  ste: [
    'ステゴサウルス',
    15.5,
    5,
    0,
    -1.1,
    1.05,
    {
      あたま: () => [
        ball(0.32, [0, 1.15, 3.3], [0.75, 0.7, 1.5]),
        part(box(0.34, 0.1, 0.7), { c: BN, t: BT, p: [0, 0.9, 3.45] }),
        ...skullE(0.2, 1.22, 3.35, 0.08),
        ...spine(
          [
            [0, 1.9, 1.7],
            [0, 1.6, 2.4],
            [0, 1.25, 3],
          ],
          6,
          0.17,
          0.12,
        ),
      ],
      からだ: () => [
        ...spine(
          [
            [0, 2.4, -1.9],
            [0, 3.1, -0.4],
            [0, 2, 1.6],
          ],
          10,
          0.24,
          0.2,
        ),
        ...ribs(-1.3, 1.1, 7, 0.95, 2.6, 0.32),
      ],
      せびれ: () =>
        range(9).map((i) => {
          const t = i / 8,
            z = lerp(1.7, -3, t);
          return part(cyl(0.52 * (0.5 + Math.sin(t * Math.PI) * 0.75), 0.1, 0.09, 5), {
            c: '#e0b890',
            t: '#fff0d8',
            p: [(i % 2 ? 1 : -1) * 0.2, 2.4 + Math.sin(t * Math.PI) * 1.65, z],
            r: [0, 0, Math.PI / 2 + (i % 2 ? 0.2 : -0.2)],
            s: [1.5, 1, 1],
          });
        }),
      あし: () => LR((s) => [...legB(s * 0.78, 1.5, 1.3, 0.14), ...legB(s * 0.8, 2.2, -1.5, 0.17)]).flat(),
      しっぽ: () => [
        ball(0.45, [0, 2.2, -1.8], [1.1, 0.7, 0.9]),
        ...spine(
          [
            [0, 2.2, -2.2],
            [0, 1.7, -3.4],
            [0, 1.5, -4.8],
          ],
          11,
          0.21,
          0.08,
        ),
        ...LR((s) => [
          part(cone(0.09, 1.1, 7), { c: BN, t: '#fffdf4', p: [s * 0.5, 1.85, -4.4], r: [-0.4, 0, -s * 0.95] }),
          part(cone(0.08, 0.95, 7), { c: BN, t: '#fffdf4', p: [s * 0.42, 1.8, -4.9], r: [-0.6, 0, -s * 0.95] }),
        ]).flat(),
      ],
    },
    'せなかの いたは、あつさや さむさを ちょうせつ していたのかも。',
  ],
  man: [
    'マンモス',
    21,
    -13,
    0,
    -0.7,
    1.15,
    {
      あたま: () => [
        ball(0.8, [0, 4.5, 2.5], [0.9, 1.15, 0.9]),
        ball(0.45, [0, 3.7, 3.1], [0.9, 1, 0.9]),
        ...skullE(0.55, 4.35, 3, 0.17),
        part(sph(0.24, 10, 8), { c: '#3a2f3a', p: [0, 3.95, 3.3], s: [1, 1.2, 0.5] }),
      ],
      きば: () =>
        LR((s) =>
          range(12).map((i) => {
            const a = i * 0.21;
            return part(sph(0.22 - i * 0.012, 9, 7), {
              c: '#f4e8c8',
              t: '#ffffff',
              p: [s * (0.42 + Math.sin(a * 0.9) * 0.55), 3.2 - Math.sin(a) * 1.7 + a * 0.35, 3.3 + Math.sin(a * 0.75) * 1.75],
              s: [1, 1, 1.35],
            });
          }),
        ).flat(),
      からだ: () => [
        ...spine(
          [
            [0, 3.5, -1.9],
            [0, 4.2, -0.2],
            [0, 4.4, 1.6],
          ],
          10,
          0.27,
          0.27,
          1.5,
        ),
        ...ribs(-1.4, 1.4, 8, 1.2, 4.1, 0.1),
      ],
      あし: () => [
        ball(0.62, [0, 3.4, -1.9], [1.2, 0.8, 0.8]),
        ...LR((s) => [...legB(s * 0.95, 3.4, 1.5, 0.2), ...legB(s * 0.95, 3.1, -1.9, 0.2)]).flat(),
        ...spine(
          [
            [0, 3.4, -2.4],
            [0, 2.6, -2.9],
          ],
          5,
          0.13,
          0.06,
        ),
      ],
    },
    'こおりの 時代の、けむくじゃらの ゾウ。',
  ],
  pte: [
    'プテラノドン',
    -9,
    11,
    9.4,
    0.4,
    1.15,
    {
      あたま: () => [
        ball(0.28, [0, 0.3, 1.5], [0.75, 0.8, 1.3]),
        part(cone(0.16, 1.6, 7), { c: BN, t: BT, p: [0, 0.2, 2.5], r: [Math.PI / 2, 0, 0] }),
        part(cone(0.16, 1.2, 7), { c: BN, t: BT, p: [0, 0.75, 0.9], r: [-1.05, 0, 0] }),
        ...skullE(0.17, 0.36, 1.65, 0.07),
        ...spine(
          [
            [0, 0, 0.6],
            [0, 0.2, 1.2],
          ],
          4,
          0.1,
          0.1,
        ),
      ],
      からだ: () => [
        ...spine(
          [
            [0, 0, 0.6],
            [0, 0, -0.9],
          ],
          7,
          0.12,
          0.09,
        ),
        ...ribs(-0.4, 0.5, 5, 0.34, 0.05),
        ...LR((s) => bone([s * 0.12, -0.1, -0.8], [s * 0.3, -0.35, -1.7], 0.05)).flat(),
      ],
      つばさ: () =>
        LR((s) => [
          ...bone([s * 0.25, 0, 0.45], [s * 1.5, 0.35, 0.65], 0.09),
          ...bone([s * 1.5, 0.35, 0.65], [s * 2.6, 0.2, 0.9], 0.07),
          ...bone([s * 2.6, 0.2, 0.9], [s * 5, 0.1, -0.7], 0.055),
          ...range(3).map((i) =>
            part(cone(0.04, 0.3, 5), { c: BN, t: BT, p: [s * (2.6 + i * 0.08), 0.18, 1.08], r: [Math.PI / 2, 0, -s * i * 0.3] }),
          ),
        ]).flat(),
    },
    '空を とんだ 大きな つばさ。はねを ひろげると 7メートル！',
  ],
  kub: [
    'クビナガリュウ',
    9,
    11,
    8.6,
    -0.4,
    1.1,
    {
      あたま: () => [
        ball(0.26, [0, 1.15, 4.6], [0.8, 0.7, 1.5]),
        ...skullE(0.16, 1.22, 4.65, 0.06),
        ...teeth(5, 0.15, 1, 4.6, 5, 0.15),
        ...spine(
          [
            [0, 0.1, 1.2],
            [0, 0.35, 2.4],
            [0, 0.95, 3.4],
            [0, 1.15, 4.3],
          ],
          15,
          0.17,
          0.1,
          0.8,
        ),
      ],
      からだ: () => [
        ...spine(
          [
            [0, 0, -1.5],
            [0, 0.15, 0],
            [0, 0.05, 1.2],
          ],
          8,
          0.19,
          0.19,
        ),
        ...ribs(-1, 1, 7, 0.75, 0.15),
        ...spine(
          [
            [0, 0, -1.7],
            [0, -0.1, -2.6],
            [0.2, -0.1, -3.4],
          ],
          8,
          0.15,
          0.05,
        ),
      ],
      ひれ: () =>
        LR((s) =>
          [1, -1.1].flatMap((z) => [
            ...bone([s * 0.6, -0.3, z], [s * 1.2, -0.5, z - 0.1], 0.1),
            ...range(4).map((i) =>
              part(new T.CapsuleGeometry(0.075, 1.1 - Math.abs(i - 1.2) * 0.22, 4, 7), {
                c: BN,
                t: BT,
                p: [s * 1.85, -0.68, z - 0.15 - i * 0.17],
                r: [0, 0, s * 1.38],
              }),
            ),
          ]),
        ).flat(),
    },
    '海を すいすい およいだ、くびの ながい りゅう。',
  ],
  sam: [
    'メガロドンの あご',
    0,
    -20.4,
    1.2,
    0,
    1.15,
    {
      上あご: () => [
        part(tor(2, 0.3, 8, 28, Math.PI), { c: BN, t: BT, p: [0, 2.5, 0], s: [1.15, 1.15, 1] }),
        ...range(15).map((i) => {
          const a = 0.18 + (i / 14) * (Math.PI - 0.36);
          return part(cone(0.19, 0.62, 4), {
            c: '#fffdf4',
            p: [Math.cos(a) * 1.88, 2.5 + Math.sin(a) * 1.88, 0.2],
            r: [0, 0, a + Math.PI / 2],
            s: [1, 1, 0.45],
          });
        }),
      ],
      下あご: () => [
        part(tor(2, 0.3, 8, 28, Math.PI), { c: BN, t: BT, p: [0, 2.2, 0], r: [0, 0, Math.PI], s: [1.15, 1, 1] }),
        ...range(13).map((i) => {
          const a = Math.PI + 0.22 + (i / 12) * (Math.PI - 0.44);
          return part(cone(0.16, 0.52, 4), {
            c: '#fffdf4',
            p: [Math.cos(a) * 1.9, 2.2 + Math.sin(a) * 1.62, 0.2],
            r: [0, 0, a + Math.PI / 2],
            s: [1, 1, 0.45],
          });
        }),
      ],
    },
    'うぱが 5ひき 立てる 大きさの 口。……いまは いなくて よかったね。',
  ],
  amm: [
    'アンモナイト',
    -8,
    17,
    1,
    0.5,
    1,
    {
      ぜんしん: () =>
        small(
          range(34).map((i) => {
            const a = i * 0.36,
              r = 0.12 + i * 0.024;
            return ball(0.07 + i * 0.0062, [Math.cos(a) * r, 1 + Math.sin(a) * r, 0], [1, 1, 0.75], {
              c: i % 3 ? '#c89868' : '#a87848',
              t: '#ffe8c0',
            });
          }),
        ),
    },
    'くるくる うずまき。イカや タコの しんせき。',
  ],
  san: [
    'さんようちゅう',
    -4,
    18,
    1,
    0.2,
    1,
    {
      ぜんしん: () =>
        small([
          ...range(9).map((i) =>
            part(sph(0.62 - Math.abs(i - 3) * 0.04 - i * 0.02, 16, 8), {
              c: '#8a6a58',
              t: '#d8b898',
              p: [0, 0.3, 0.62 - i * 0.16],
              s: [1, 0.38, 0.2],
            }),
          ),
          part(sph(0.62, 18, 10), { c: '#8a6a58', t: '#d8b898', p: [0, 0.28, 0.72], s: [1.05, 0.5, 0.55] }),
          ...LR((s) => part(sph(0.1, 9, 7), { c: '#3a2f3a', p: [s * 0.28, 0.52, 0.86] })),
        ]),
    },
    '5おく年まえの 海の 人気もの。',
  ],
  egg: [
    '恐竜の たまご',
    4,
    18,
    1,
    -0.2,
    1,
    {
      ぜんしん: () =>
        small([
          part(tor(0.66, 0.2, 8, 22), { c: '#8a6a48', t: '#c8a878', p: [0, 0.28, 0], r: [Math.PI / 2, 0, 0] }),
          ...[
            [-0.25, 0.1],
            [0.27, 0.05],
            [0, -0.25],
          ].map(([x, z], i) =>
            part(sph(0.27, 16, 12), {
              c: ['#e8dcc0', '#d8e0c8', '#f0d8c8'][i],
              t: '#ffffff',
              p: [x, 0.55, z],
              s: [1, 1.35, 1],
              r: [0.1 * i, 0, 0.15 * (1 - i)],
            }),
          ),
          part(sph(0.13, 9, 7), { c: '#8fd070', p: [0.27, 0.86, 0.05] }),
          ...LR((s) => part(sph(0.025, 6, 5), { c: '#2a2030', p: [0.27 + s * 0.05, 0.9, 0.16] })),
        ]),
    },
    'あれ？ ひとつ、なにか のぞいてる……？',
  ],
  koh: [
    'こはくの 虫',
    8,
    17,
    1,
    -0.5,
    1,
    {
      ぜんしん: () =>
        small([
          part(cyl(0.3, 0.42, 0.4, 9), { c: '#6a5a78', p: [0, 0.3, 0] }),
          ...critGeo('kabuto').map((g) => g.scale(0.62, 0.62, 0.62).translate(0, 0.86, 0)),
          part(tor(0.56, 0.05, 6, 28), { c: '#ffb02e', t: '#ffe08a', k: 1.2, p: [0, 1, 0] }),
          part(tor(0.56, 0.05, 6, 28), { c: '#ffb02e', t: '#ffe08a', k: 1.2, p: [0, 1, 0], r: [0, Math.PI / 2, 0] }),
          part(tor(0.56, 0.05, 6, 28), { c: '#ffb02e', t: '#ffe08a', k: 1.2, p: [0, 1, 0], r: [Math.PI / 2, 0, 0] }),
        ]),
    },
    '木の しずくに つつまれて、千年どころか 1おく年。',
  ],
};
const KPARTS = {};
for (const k in KSK) for (const p in KSK[k][6]) KPARTS[k + '_' + p] = [k, p];
const kqN = (id) => (KPARTS[id][1] == 'ぜんしん' ? KSK[KPARTS[id][0]][0] : `${KSK[KPARTS[id][0]][0]}の ${KPARTS[id][1]}`),
  kqHas = (k) => Object.keys(KSK[k][6]).filter((p) => S.ks.fo[k + '_' + p]).length,
  kqAll = (k) => Object.keys(KSK[k][6]).length;

// ---- ひびわれを ほる ---- 毎日 4か所
let crk = { d: -1, L: [], M: [] };
const crackP = () => [
  ...range(7).map((i) =>
    part(box(0.1, 0.03, 0.75 + (i % 3) * 0.2), {
      c: '#5a3f34',
      p: [Math.sin(i * 0.898) * 0.42, 0.05, Math.cos(i * 0.898) * 0.42],
      r: [0, i * 0.898 + (i % 2) * 0.15, 0],
    }),
  ),
  part(cyl(0.2, 0.26, 0.04, 7), { c: '#4a332a', p: [0, 0.05, 0] }),
  ...range(6).map((i) =>
    part(new T.DodecahedronGeometry(0.1 + (i % 2) * 0.05), {
      c: '#a88a6a',
      t: '#d8bc94',
      p: [Math.cos(i * 1.05 + 0.4) * 0.95, 0.07, Math.sin(i * 1.05 + 0.4) * 0.95],
    }),
  ),
];
function crackSpots(seed) {
  const r = rng(seed * 13 + 91),
    L = [];
  for (let i = 0; i < 6000 && L.length < 4; i++) {
    const a = r() * TAU,
      d = 45 + r() * (L.length < 2 ? 130 : 330),
      x = VILLAGE.x + Math.cos(a) * d,
      z = VILLAGE.z + Math.sin(a) * d,
      h = height(x, z);
    if (h < 1.4 || h > 32 || slopeAt(x, z) > 0.55 || hyp(x, z) > 540) continue;
    if (inTown(x, z, 66) || HOMES.some((q) => hyp(q.x - x, q.z - z) < 26) || pathDist(x, z) < 4) continue;
    if (KEEP.some((q) => hyp(q.x - x, q.z - z) < q.r + 3) || L.some((q) => hyp(q.x - x, q.z - z) < 40)) continue;
    let ok = 1;
    const hx = Math.floor(x / 8) + 200,
      hz = Math.floor(z / 8) + 200;
    for (let p = -1; p < 2; p++)
      for (let q = -1; q < 2; q++)
        for (const c of HASH.get((hx + p) * 1000 + hz + q) || []) if (hyp(c.x - x, c.z - z) < c.r + 2) ok = 0;
    if (ok) L.push(V3(x, h, z));
  }
  return L;
}
function crackMesh(p) {
  const m = new T.Mesh(merge(crackP()), propMat);
  m.scale.setScalar(1.35);
  m.position.copy(p);
  // 地面の かたむきに あわせる
  const e = 0.8,
    n = V3(height(p.x - e, p.z) - height(p.x + e, p.z), 2 * e, height(p.x, p.z - e) - height(p.x, p.z + e)).normalize();
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), n);
  scene.add(m);
  return m;
}
function stepKaseki(dt, t) {
  if (!G.playing || !S.ks) return;
  const d = townDay();
  if (crk.d != d) {
    ksDay();
    for (const m of crk.M) if (m) scene.remove(m), m.geometry.dispose();
    crk = { d, L: crackSpots(d), M: [] };
    crk.M = crk.L.map((p, i) => (S.ks.fh.includes(i) ? null : crackMesh(p)));
  }
  if (dimOf(P.pos.x)) return;
  crk.M.forEach((m, i) => {
    if (!m) return;
    const q = hyp(m.position.x - P.pos.x, m.position.z - P.pos.z);
    m.visible = q < 170;
    if (q < 90 && Math.random() < dt * 2.6)
      puff(
        V3(m.position.x + (Math.random() - 0.5), m.position.y + 0.3, m.position.z + (Math.random() - 0.5)),
        1,
        ['#ffe8a0', '#ffffff'],
        { s: 0.2, vy: 1.3, g: -0.1, l: 1.5, sz: 0.2, sh: 2 },
      );
  });
  if (!musB && G.playing) buildMusOut();
}
const FQM = 10, // もてる 数
  fqFull = () => S.ks.fq >= FQM,
  fqSay = () => toast(`化石を もてるのは ${FQM}こまで。博物館の 館長に しらべてもらおう（ひびわれは このまま のこるよ）`);
function crkDig(m, done) {
  if (G.dig) return;
  if (fqFull()) return fqSay();
  G.dig = 1;
  P.vel.set(0, 0, 0);
  const p = m.position.clone();
  P.yaw = Math.atan2(p.x - P.pos.x, p.z - P.pos.z);
  [0, 330, 660].forEach((w, i) =>
    setTimeout(() => {
      Snd.note(170 - i * 25, 0, 0.14, 0.13, 'triangle', 70);
      hero.sqv = -3;
      puff(V3(p.x, p.y + 0.3, p.z), 16, ['#a88a6a', '#d8bc94', '#6a4a38'], { s: 3, vy: 4, g: 11 });
    }, w),
  );
  setTimeout(() => {
    G.dig = 0;
    scene.remove(m);
    m.geometry.dispose();
    S.ks.fq++; // ひとつの ひびわれから、かならず 1こ
    P.dance = 1.4;
    Snd.play('win');
    puff(V3(p.x, p.y + 1, p.z), 30, ['#ffe27a', '#fff'], { s: 3, vy: 4 });
    toast(`「なぞの 化石」を 1こ ほりだした！ 博物館で しらべてもらおう（もっている数 ${S.ks.fq} / ${FQM}）`);
    kz('dig');
    done?.();
    save(1);
  }, 980);
}
const crkNext = () => {
  const L = crk.L.filter((_, i) => crk.M[i]);
  return L.sort((a, b) => a.distanceTo(P.pos) - b.distanceTo(P.pos))[0];
};
function kasekiNear(c, D) {
  if (P.room || dimOf(P.pos.x) || G.dig) return;
  crk.M.forEach((m, i) => {
    if (m)
      c(D(m.position.x, m.position.y, m.position.z), 'ひびわれを ほる', () =>
        crkDig(m, () => ((crk.M[i] = null), S.ks.fh.push(i))),
      );
  });
}

// ---- 館長 ----
function curator() {
  const n = '館長の ムカシ',
    N_ = Object.keys(S.ks.fo).length,
    A = Object.keys(KPARTS),
    menu = [
      ['博物館に 入る', enterMu],
      ['化石は どこで ほれる？', () => guideTo('ひびわれ', () => crkNext())],
      ['またね', 0],
    ];
  if (!crkNext()) menu.splice(1, 1);
  if (!S.ks.fq)
    return say(
      n,
      [
        N_
          ? `いらっしゃい。いま ${N_} / ${A.length}この 化石が かざってあるよ。`
          : 'やあ。ここは はくぶつかん。でも、まだ からっぽなんだ。',
        '地面の「ひびわれ」を ほると、化石が 出てくるよ。毎日 4か所に あらわれるんだ。',
      ],
      menu,
    );
  const got = [],
    dup = [],
    full = [];
  for (; S.ks.fq > 0; S.ks.fq--) {
    const M = A.filter((k) => !S.ks.fo[k]);
    // とちゅうの骨格から さきに そろいやすくする
    const W = M.filter((k) => kqHas(KPARTS[k][0]) > 0),
      L = !M.length || Math.random() < 0.2 ? A.filter((k) => S.ks.fo[k]) : W.length && Math.random() < 0.55 ? W : M,
      k = (L.length ? L : A)[(Math.random() * (L.length || A.length)) | 0];
    if (S.ks.fo[k]) dup.push(k);
    else {
      S.ks.fo[k] = 1;
      got.push(k);
      const q = KPARTS[k][0];
      if (kqHas(q) == kqAll(q) && kqAll(q) > 1) full.push(q);
    }
  }
  const pay = got.length * 80 + dup.length * 120 + full.length * 800;
  S.pearls += pay;
  for (const q of full) giveFurn('k_s' + q);
  Snd.play('win');
  P.dance = 2;
  const N2 = Object.keys(S.ks.fo).length,
    all = N2 == A.length;
  save(1);
  say(
    n,
    [
      'どれどれ……ふむふむ……。これは すごい！',
      ...(got.length ? [`「${got.map(kqN).join('」「')}」だ！ さっそく かざらせて もらうよ。`] : []),
      ...(dup.length ? [`「${[...new Set(dup)].map(kqN).join('」「')}」は もう あるから、けんきゅう用に 買いとろう。`] : []),
      ...full.map((q) => `${KSK[q][0]}が かんせいした！！ おれいに「${FURN['k_s' + q][0]}」を あげよう。`),
      `おれいの しんじゅ ${pay}。（化石 ${N2} / ${A.length}）`,
      ...(all ? ['ぜんぶ……そろった……！ ぼくの ゆめが、かなったよ。これを きみに。'] : []),
    ],
    () => {
      if (all) giveItem('k_bone');
      hud();
      say(
        n,
        ['中を 見ていくかい？'],
        menu.filter((q) => q[0] != '化石は どこで ほれる？'),
      );
    },
  );
}

// ---- 博物館の たてもの ----
const MUP = [128, 188];
let musB = 0;
const musP = () => [
  ...range(3).map((i) =>
    part(box(15.4 - i * 0.7, 0.26, 10.6 - i * 0.7), { c: '#c8bcd8', t: '#f0e8f8', p: [0, 0.13 + i * 0.26, 0.4] }),
  ),
  part(box(13, 5.2, 7.4), { c: '#f4e8f0', t: '#ffffff', p: [0, 3.3, -0.6] }),
  ...range(6)
    .map((i) => [
      part(cyl(0.42, 0.48, 4.5, 16), { c: '#ffffff', t: '#fff6fa', p: [i * 2.3 - 5.75, 3, 4] }),
      part(box(1.15, 0.24, 1.15), { c: '#e8d8f0', p: [i * 2.3 - 5.75, 5.3, 4] }),
      part(box(1.15, 0.24, 1.15), { c: '#e8d8f0', p: [i * 2.3 - 5.75, 0.9, 4] }),
    ])
    .flat(),
  part(box(13.8, 0.7, 9.6), { c: '#b8a0d8', t: '#d8c8f0', p: [0, 5.75, 0.2] }),
  part(new T.CylinderGeometry(0.01, 7.5, 2.3, 4, 1).rotateY(Math.PI / 4), {
    c: '#9a80c8',
    t: '#c8b0f0',
    p: [0, 7.2, 0.2],
    s: [1.3, 1, 0.9],
  }),
  part(sph(2.3, 24, 14), { c: '#7fc8e8', t: '#e0f8ff', p: [0, 7.6, -0.6], s: [1, 0.9, 1] }),
  part(cone(0.2, 1.1, 8), { c: '#ffd34d', p: [0, 10, -0.6] }),
  // 入口と うずまきの しるし
  part(box(2.5, 3.6, 0.3), { c: '#6a4a8a', p: [0, 2.55, 3.15] }),
  part(box(1.9, 3.1, 0.34), { c: '#ffe8a8', k: 1.25, p: [0, 2.35, 3.18] }),
  ...range(26).map((i) =>
    part(sph(0.09 + i * 0.006, 8, 6), {
      c: '#ffd34d',
      t: '#fff0b0',
      k: 1.1,
      p: [Math.cos(i * 0.42) * (0.08 + i * 0.027), 6.55 + Math.sin(i * 0.42) * (0.08 + i * 0.027), 5.1],
    }),
  ),
  ...LR((s) => [
    part(box(1.3, 2.1, 0.2), { c: '#8fd8f0', t: '#e0f8ff', p: [s * 4, 3.1, 3.13] }),
    part(cyl(0.75, 0.6, 0.9, 14), { c: '#e8a878', p: [s * 6.9, 1.1, 5.2] }),
    part(sph(0.95, 12, 9), { c: '#5fb060', t: '#b8e888', p: [s * 6.9, 2.1, 5.2] }),
  ]).flat(),
  // 前にすわる ちいさな恐竜の像
  ...critGeo('torike').map((g) => g.scale(1.5, 1.5, 1.5).rotateY(0.6).translate(-4.6, 0.8, 6.4)),
];
function buildMusOut() {
  musB = 1;
  const y = height(...MUP);
  prop(musP(), MUP[0], y - 0.12, MUP[1], 0, 1);
  for (let x = -5.6; x <= 5.7; x += 2.8) for (const z of [-2.8, 0.4]) addCollider(MUP[0] + x, MUP[1] + z, 2);
  for (let i = 0; i < 6; i++) addCollider(MUP[0] + i * 2.3 - 5.75, MUP[1] + 4, 0.45);
  addCollider(MUP[0] - 4.6, MUP[1] + 6.6, 0.8);
}
KEEP.push({ x: MUP[0], z: MUP[1] + 1, r: 13 });
Object.assign(NPCS, {
  kancho: {
    n: '館長の ムカシ',
    at: [MUP[0] + 3.4, MUP[1] + 7.6],
    u: 1,
    look: { c: '#8a7a9a', y: '#f0e4f4', ear: 'round', et: '#6a5a7a', scarf: '#ffd34d', snout: '#c8b8d0', hat: '#6a4a8a' },
    idle: [''],
    act: curator,
  },
});
const muDoor = () => V3(MUP[0], height(MUP[0], MUP[1] + 5.4) + 0.7, MUP[1] + 5.4);

// ---- 博物館の中 ----
const MU = V3(0, 430, 2700),
  MUW = 31,
  MUD = 24;
let muG = null,
  muF = null,
  muGlass = null;
function buildMu() {
  muG = new T.Group();
  muG.position.copy(MU);
  const H = 19,
    L = [
      part(box(MUW * 2 + 2, 0.4, MUD * 2 + 2), { c: '#8a6a8a', t: '#c8a8c0', p: [0, -0.2, 0] }),
      ...range(12)
        .flatMap((i) =>
          range(9).map((j) =>
            (i + j) % 2 ? part(box(5, 0.03, 5), { c: '#e8d8e0', p: [i * 5 - 27.5, 0.02, j * 5 - 20] }) : null,
          ),
        )
        .filter(Boolean),
      part(box(5.4, 0.04, MUD * 2 - 4), { c: '#c84a6a', t: '#e87a8a', p: [0, 0.05, 2] }),
      part(box(MUW * 2 + 2, H, 0.6), { c: '#6a5a98', t: '#b8a8e0', p: [0, H / 2, -MUD - 0.6] }),
      part(box(MUW * 2 + 2, H, 0.6), { c: '#6a5a98', t: '#b8a8e0', p: [0, H / 2, MUD + 0.6] }),
      ...LR((s) => part(box(0.6, H, MUD * 2 + 2), { c: '#6a5a98', t: '#b8a8e0', p: [s * (MUW + 0.6), H / 2, 0] })),
      ...LR((s) =>
        range(5).map((i) => [
          part(cyl(0.75, 0.9, H, 16), { c: '#f0e4f4', t: '#ffffff', p: [s * (MUW - 0.5), H / 2, i * 11 - 22] }),
          part(cyl(1.15, 1.15, 0.7, 16), { c: '#ffd34d', p: [s * (MUW - 0.5), H - 1, i * 11 - 22] }),
        ]),
      ).flat(2),
      ...range(6).map((i) => part(box(MUW * 2 + 2, 0.7, 0.8), { c: '#e0d0ec', p: [0, H - 0.4, i * 9.4 - 23.5] })),
      // 出口
      part(box(5, 5.6, 0.3), { c: '#ffd34d', p: [0, 2.8, MUD + 0.2] }),
      part(box(4.2, 5, 0.34), { c: '#fff0c0', k: 1.4, p: [0, 2.5, MUD + 0.18] }),
    ];
  const sky_ = new T.Mesh(
    new T.PlaneGeometry(MUW * 2 + 2, MUD * 2 + 2).rotateX(Math.PI / 2).translate(0, H, 0),
    new T.MeshBasicMaterial({ color: '#cdeeff', fog: false }),
  );
  const ray = new T.Mesh(
    merge(
      range(5).map((i) => part(cyl(2, 5.5, 18, 14), { c: '#ffffff', p: [i * 12 - 24, 9, (i % 2) * 12 - 8], r: [0.1, 0, 0.12] })),
    ),
    new T.MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.045, depthWrite: false, fog: false }),
  );
  for (const k in KSK) {
    const [, x, z, y, , s] = KSK[k];
    if (y > 5) L.push(...LR((q) => part(cyl(0.03, 0.03, H - y, 4), { c: '#e8e0f0', p: [x + q * 1.2, y + (H - y) / 2, z] })));
    else if (kqAll(k) > 2)
      L.push(
        part(cyl(4.7 * s, 5 * s, 0.35, 34), { c: '#d8c8a8', t: '#f4ead0', p: [x, 0.17, z] }),
        part(tor(4.95 * s, 0.09, 6, 44), { c: '#ffd34d', p: [x, 0.36, z], r: [Math.PI / 2, 0, 0] }),
      );
    else if (kqAll(k) == 1) L.push(part(cyl(0.85, 1.05, y, 14), { c: '#f0e4f4', t: '#ffffff', p: [x, y / 2, z] }));
  }
  L.push(part(box(8, 1.2, 1.4), { c: '#d8c8a8', t: '#f4ead0', p: [0, 0.6, -20.6] }));
  const m = new T.Mesh(merge(L), M_('#ffffff', { v: 1, r: 0.85, e: 0.2, ec: '#c8b8e0' }));
  m.receiveShadow = true;
  muG.add(m, sky_, ray);
  scene.add(muG);
}
function fillMu() {
  if (muF) {
    muG.remove(muF);
    muF.traverse((m) => m.geometry?.dispose());
  }
  muF = new T.Group();
  muG.add(muF);
  muGlass ??= new T.MeshBasicMaterial({ color: '#9ad8ff', transparent: true, opacity: 0.13, depthWrite: false });
  for (const k in KSK) {
    const [, x, z, y, r, s, Q] = KSK[k],
      on = [],
      off = [];
    for (const p in Q) (S.ks.fo[k + '_' + p] ? on : off).push(...Q[p]());
    const g = new T.Group();
    g.position.set(x, y > 5 || kqAll(k) < 3 ? y : 0.35, z);
    g.rotation.y = r;
    g.scale.setScalar(s);
    if (on.length) {
      const m = new T.Mesh(merge(on), M_('#ffffff', { v: 1, r: 0.8, e: 0.16, ec: '#fff0d0' }));
      m.castShadow = true;
      g.add(m);
    }
    if (off.length) g.add(new T.Mesh(merge(off), muGlass));
    muF.add(g);
  }
  // かべに、かんさつした 生きものの ひょうほん
  const C_ = Object.keys(CRIT)
      .filter((k) => S.book[k])
      .slice(0, 60),
    L = [];
  C_.forEach((k, i) => {
    const sd = i % 2 ? 1 : -1,
      n = i >> 1,
      row = n % 3,
      c = Math.floor(n / 3),
      z = 17 - c * 3.6 - (c >= 3 ? 1.6 : 0) - (c >= 6 ? 1.6 : 0),
      y = 2.1 + row * 2.3,
      x = sd * (MUW + 0.2);
    L.push(
      part(box(0.16, 2, 2.6), { c: '#d8a868', t: '#f4d8a0', p: [x, y, z] }),
      part(box(0.18, 1.7, 2.3), { c: '#fff8ea', p: [x - sd * 0.02, y, z] }),
    );
    try {
      const g = merge(critGeo(k));
      g.computeBoundingSphere();
      const b = g.boundingSphere,
        q = 0.85 / b.radius;
      L.push(
        ...critGeo(k).map((e) =>
          e
            .translate(-b.center.x, -b.center.y, -b.center.z)
            .scale(q, q, q)
            .rotateY(-sd * 1.0)
            .translate(x - sd * 0.75, y, z),
        ),
      );
      g.dispose();
    } catch (e) {}
  });
  if (L.length) muF.add(new T.Mesh(merge(L), M_('#ffffff', { v: 1, r: 0.8, e: 0.15, ec: '#ffffff' })));
}
function enterMu() {
  if (P.mt) mountOff();
  if (!muG) buildMu();
  fillMu();
  if (aqG) aqG.visible = false;
  muG.visible = true;
  P.ride = { tw: stepMu, aq: 1, mu: 1, from: V3(MUP[0], height(MUP[0], MUP[1] + 9.5) + 0.2, MUP[1] + 9.5), t: 0 };
  P.pos.set(MU.x, MU.y, MU.z + MUD - 4);
  P.vel.set(0, 0, 0);
  P.yaw = Math.PI;
  Cam.yaw = 0;
  Cam.pitch = 0.1;
  Cam.zoom = 0;
  dropStick();
  $('#hud').classList.add('bal', 'aq');
  $('#hud').hidden = false;
  $('#aqh').hidden = false;
  $('#aqs').hidden = true;
  $('#aqn').innerHTML = '';
  if (P2.on) p2snap();
  petSnap();
  stepCam(0, 1);
  toast(`はくぶつかん：化石 ${Object.keys(S.ks.fo).length} / ${Object.keys(KPARTS).length}`);
}
function stepMu(dt, t) {
  const busy = panel || talk.on;
  let ix = 0,
    iy = 0;
  if (!busy) {
    ix = (K.KeyD || (K.ArrowRight && !P2.on) ? 1 : 0) - (K.KeyA || (K.ArrowLeft && !P2.on) ? 1 : 0) + In.x + GP[0].x;
    iy = (K.KeyW || (K.ArrowUp && !P2.on) ? 1 : 0) - (K.KeyS || (K.ArrowDown && !P2.on) ? 1 : 0) + In.y + GP[0].y;
  }
  const l = Math.max(1, hyp(ix, iy)),
    c = Math.cos(Cam.yaw),
    s = Math.sin(Cam.yaw),
    e = 1 - Math.exp(-dt * 10);
  P.vel.set(lerp(P.vel.x, ((c * ix - s * iy) / l) * 7.5, e), 0, lerp(P.vel.z, ((-s * ix - c * iy) / l) * 7.5, e));
  let x = clamp(P.pos.x + P.vel.x * dt - MU.x, -MUW + 3, MUW - 3),
    z = clamp(P.pos.z + P.vel.z * dt - MU.z, -MUD + 4.6, MUD - 2);
  for (const k in KSK) {
    const q = KSK[k],
      r = q[3] > 5 ? 0 : kqAll(k) > 2 ? 5.5 * q[5] : 1.5,
      d = hyp(x - q[1], z - q[2]);
    if (r && d < r) (x = q[1] + ((x - q[1]) / (d || 1)) * r), (z = q[2] + ((z - q[2]) / (d || 1)) * r);
  }
  P.pos.set(MU.x + x, MU.y + 0.06, MU.z + z);
  const v = hyp(P.vel.x, P.vel.z);
  if (v > 0.4) P.yaw += (((Math.atan2(P.vel.x, P.vel.z) - P.yaw + Math.PI * 7) % TAU) - Math.PI) * (1 - Math.exp(-dt * 11));
  P.ground = true;
  P.glide = P.swim = false;
  P.biome = 'city';
  P.sky = 0;
  bubble.visible = false;
  hero.g.position.copy(P.pos);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: v / 8.5, dance: P.dance > 0 });
  if (P.dance > 0) P.dance -= dt;
  if (tick % 10 == 4) {
    let b = null,
      bd = 13;
    for (const k in KSK) {
      const q = KSK[k],
        d = hyp(x - q[1], z - q[2]) - (q[3] > 5 ? 3 : kqAll(k) > 2 ? 5 : 0);
      if (d < bd) (bd = d), (b = k);
    }
    const h = b && kqHas(b);
    $('#aqn').innerHTML =
      b && bd < 5
        ? `${h ? esc(KSK[b][0]) : '？？？'}<small>${h ? `${h} / ${kqAll(b)}　${h == kqAll(b) ? KSK[b][7] : 'のこりの ほねを さがそう'}` : 'まだ 見つかっていない 化石'}</small>`
        : '';
  }
}
GUIDE.unshift(['あそぶ', '化石を ほる', '地面の ひびわれから、恐竜の ほねが 出てくる', null, () => crkNext()]);
GUIDE.push(['くらす', '博物館に 行く', 'あつめた 化石が、骨格に くみ上がる', null, () => muDoor()]);
// かんせいの ごほうび: ちいさな骨格の おきもの
for (const k in KSK)
  if (Object.keys(KSK[k][6]).length > 1)
    FURN['k_s' + k] = Object.assign(
      [
        `ちいさな ${KSK[k][0]}`,
        null,
        0.45,
        () => {
          const g = merge(Object.values(KSK[k][6]).flatMap((f) => f()));
          g.computeBoundingBox();
          const b = g.boundingBox,
            z = b.getSize(new T.Vector3()),
            c = b.getCenter(new T.Vector3()),
            s = Math.min(1.1 / z.y, 1.5 / z.z, 1.4 / z.x);
          return [
            part(cyl(0.5, 0.56, 0.12, 20), { c: '#6a4a8a', t: '#a080c0', p: [0, 0.06, 0] }),
            g.translate(-c.x, -b.min.y, -c.z).scale(s, s, s).translate(0, 0.14, 0),
          ];
        },
      ],
      { cat: 'prize' },
    );
ITEMS.k_bone = ei('恐竜の ずきん', 'head', (f) =>
  f(
    'head',
    grp(
      mesh(
        new T.SphereGeometry(1, 34, 18, 0, TAU, 0, 1.45),
        M_('#6fbf6a', { d: 1 }),
        [0, 0.03, -0.03],
        [-0.18, 0, 0],
        [0.7, 0.55, 0.57],
      ),
      rg(6).map((i) =>
        mesh(
          new T.ConeGeometry(0.075, 0.2, 5),
          M_(['#ff8f5a', '#ffd34d'][i % 2]),
          [0, 0.6 - Math.max(0, i - 1.5) ** 2 * 0.045, 0.16 - i * 0.15],
          [-0.2 - i * 0.3, 0, 0],
        ),
      ),
      LRm((s) => [
        mesh(sph(0.1, 14, 10), M_('#ffffff'), [s * 0.24, 0.5, 0.26]),
        mesh(sph(0.055, 10, 8), M_('#2a1a2b'), [s * 0.25, 0.52, 0.34]),
      ]).flat(),
      rg(7).map((i) =>
        mesh(
          new T.ConeGeometry(0.035, 0.08, 5),
          M_('#ffffff'),
          [Math.sin((i - 3) * 0.26) * 0.62, 0.21, Math.cos((i - 3) * 0.26) * 0.5],
          [Math.PI, 0, 0],
        ),
      ),
    ),
  ),
);
