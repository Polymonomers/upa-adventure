// まちづくり: 好きな場所と向きに建てる、道をしく、かざりを置く。たくさん住める建物と、引っこしてくる住人
const CAPS = { house: 2, nagaya: 4, treeh: 3, kinoh: 6, apart: 8, skyt: 20, upam: 40 };
const winGrid = (xs, ys, z, w = 0.62, h = 0.74) =>
  xs.flatMap((x) =>
    ys.flatMap((y) => [
      part(box(w + 0.16, h + 0.16, 0.08), { c: '#ffffff', p: [x, y, z] }),
      litPart(box(w, h, 0.12), { c: '#ffe39a', k: 1.2, p: [x, y, z + 0.01] }),
    ]),
  );
// ジェットコースターの コース（建物の中心から見た位置）
const coastC = () =>
  new T.CatmullRomCurve3(
    [
      [-7.6, 1.4, 2.6],
      [-4, 1.1, 6],
      [1.5, 1.4, 6.6],
      [6.2, 2.4, 4.6],
      [8.2, 5, 0],
      [6.4, 8.6, -4.4],
      [2, 10.4, -6.6],
      [-2.4, 6, -5.6],
      [-3, 2.6, -1.6],
      [0.6, 3.4, 1.4],
      [2.6, 5.4, -1],
      [0, 6.6, -3.2],
      [-5, 5, -4.6],
      [-8.4, 3, -1.6],
    ].map((p) => V3(...p)),
    true,
    'centripetal',
  );
Object.assign(FAC, {
  nagaya: [
    'なかよし ながや',
    180,
    { ki: 16, ishi: 6 },
    6,
    0,
    '4人すめる。よこに長い おうち',
    (o) => [
      part(box(8.4, 0.25, 3.4), { c: '#cdbfae', p: [0, 0.1, 0] }),
      ...range(3).flatMap((i) => {
        const x = (i - 1) * 2.7,
          c = [o.w, '#fff6e6', o.w2][i];
        return [
          part(box(2.6, 2.4 + (i == 1 ? 0.5 : 0), 3), { c, t: '#ffffff', p: [x, 1.2 + (i == 1 ? 0.25 : 0), 0] }),
          ...roofBox(3, 3.1, 2.4 + (i == 1 ? 0.5 : 0), 1.3, i % 2 ? o.r2 : o.r, o.r2).map((g) => g.translate(x, 0, 0)),
          ...doorPart(o, 1.52).map((g) => g.scale(0.85, 0.85, 1).translate(x - 0.45, 0, 0)),
          ...winPart(x + 0.68, 1.45, 1.52, 0, 0.3),
        ];
      }),
    ],
  ],
  treeh: [
    'ツリーハウス',
    260,
    { ki: 26, tsuru: 4 },
    8,
    1,
    '3人すめる。木の上の おうち',
    (o) => [
      part(cyl(0.9, 1.5, 4.4, 14), { c: '#8a5a3c', t: '#b98a60', p: [0, 2.2, 0] }),
      ...range(5).map((i) =>
        part(cone(0.5, 1.6, 7), {
          c: '#8a5a3c',
          p: [Math.cos(i * 1.257) * 1.4, 0.3, Math.sin(i * 1.257) * 1.4],
          r: [Math.sin(i * 1.257) * 0.7, 0, -Math.cos(i * 1.257) * 0.7],
        }),
      ),
      part(cyl(2.7, 2.5, 0.28, 20), { c: '#a8754f', t: '#d8a878', p: [0, 4.4, 0] }),
      part(cyl(1.7, 1.75, 2, 18), { c: o.w, t: o.w2, p: [0, 5.5, 0] }),
      part(cone(2.3, 1.8, 18), { c: o.r, t: o.r2, p: [0, 7.3, 0] }),
      ...doorPart(o, 1.72).map((g) => g.scale(0.8, 0.8, 1).translate(0, 4.5, 0)),
      ...LR((s) => winPart(s * 1.52, 5.6, 0.86, s * 1.05, 0.28)),
      ...range(14).map((i) =>
        part(cyl(0.05, 0.05, 0.75, 5), { c: '#fffaf0', p: [Math.cos(i * 0.449) * 2.5, 4.9, Math.sin(i * 0.449) * 2.5] }),
      ),
      part(tor(2.5, 0.06, 6, 36), { c: '#fffaf0', p: [0, 5.26, 0], r: [Math.PI / 2, 0, 0] }),
      ...range(9).map((i) => part(box(0.9, 0.08, 0.1), { c: '#d8a878', p: [0, 0.35 + i * 0.48, 2.9 - i * 0.03] })),
      ...LR((s) => part(cyl(0.05, 0.05, 4.4, 5), { c: '#a8754f', p: [s * 0.42, 2.2, 2.8], r: [-0.06, 0, 0] })),
      ...range(9).map((i) =>
        part(sph(1.3 + (i % 3) * 0.25, 12, 9), {
          c: '#4f9a4a',
          t: '#b4e07a',
          p: [Math.cos(i * 0.7) * 2.1, 7.4 + (i % 3) * 0.8, -0.9 + Math.sin(i * 0.7) * 1.5],
          s: [1, 0.8, 1],
        }),
      ),
    ],
  ],
  kinoh: [
    'きのこ だんち',
    420,
    { ki: 14, kinoko: 14, ishi: 10 },
    9,
    1,
    '6人すめる。きのこが 3つ ならんだ おうち',
    (o) =>
      [
        [-2.3, 0.4, 1, o.r, o.r2],
        [2.2, 0.7, 0.86, '#ffb347', '#ffe0a8'],
        [0.1, -1.4, 1.45, '#8d6fd1', '#cdb6ff'],
      ].flatMap(([x, z, k, c, t]) =>
        [
          part(cyl(1.05, 1.25, 2.6, 18), { c: o.w, t: o.w2, p: [0, 1.3, 0] }),
          part(new T.SphereGeometry(1.95, 24, 10, 0, TAU, 0, 1.55), { c, t, p: [0, 2.4, 0], s: [1, 0.9, 1] }),
          part(cyl(1.9, 1.1, 0.22, 22), { c: '#fdeed8', p: [0, 2.36, 0] }),
          ...range(7).map((i) => {
            const a = i * 2.4,
              u = 0.4 + (i % 3) * 0.32;
            return part(sph(0.23, 9, 7), {
              c: '#fffaf0',
              p: [Math.sin(a) * Math.sin(u) * 1.93, 2.4 + Math.cos(u) * 1.75, Math.cos(a) * Math.sin(u) * 1.93],
              s: [1, 0.6, 1],
            });
          }),
          ...doorPart(o, 1.16).map((g) => g.scale(0.72, 0.72, 1)),
          ...LR((s) => winPart(s * 0.95, 1.55, 0.72, s * 0.92, 0.22)),
        ].map((g) => g.scale(k, k, k).translate(x, 0, z)),
      ),
  ],
  apart: [
    'うぱ アパート',
    900,
    { ki: 30, ishi: 30, garasu: 10 },
    12,
    1,
    '8人すめる。3がいだて',
    (o) => [
      part(box(7, 8.1, 4), { c: o.w, t: o.w2, p: [0, 4.05, 0] }),
      part(box(7.5, 0.4, 4.5), { c: o.r, t: o.r2, p: [0, 8.2, 0] }),
      ...range(2).flatMap((f) => [
        part(box(7.3, 0.18, 1.1), { c: '#ffffff', p: [0, 2.85 + f * 2.6, 2.4] }),
        part(box(7.3, 0.1, 0.08), { c: o.r, p: [0, 3.7 + f * 2.6, 2.9] }),
        ...range(13).map((i) => part(box(0.07, 0.8, 0.07), { c: '#ffffff', p: [-3.6 + i * 0.6, 3.3 + f * 2.6, 2.9] })),
        ...range(4).map((i) => part(sph(0.24, 8, 6), { c: BLOOM[(i + f * 3) % 6], p: [-2.8 + i * 1.85, 3.12 + f * 2.6, 2.75] })),
      ]),
      ...winGrid([-2.5, -0.85, 0.85, 2.5], [4.2, 6.8], 2.02, 0.7, 1),
      ...winGrid([-2.5, 2.5], [1.5], 2.02, 0.9, 0.9),
      ...winGrid([-2.5, -0.85, 0.85, 2.5], [1.6, 4.2, 6.8], 2.02, 0.7, 0.8).map((g) =>
        Object.assign(g.rotateY(Math.PI), { lit: g.lit }),
      ),
      ...doorPart(o, 2.02),
      part(box(2.4, 0.2, 1.3), { c: o.r, p: [0, 2.6, 2.6] }),
      part(cyl(0.6, 0.6, 0.9, 14), { c: '#c9ced4', p: [2.3, 8.8, -0.8] }),
      part(cone(0.7, 0.4, 14), { c: '#8a9098', p: [2.3, 9.4, -0.8] }),
      part(box(1.4, 1.1, 1.4), { c: o.w, p: [-2.2, 8.9, -0.8] }),
    ],
  ],
  skyt: [
    'うぱ タワー',
    3500,
    { ishi: 70, garasu: 40, ki: 30, kohaku: 2 },
    25,
    3,
    '20人すめる。そらまで とどく 高い塔',
    (o) => [
      part(cyl(4, 4.3, 0.5, 32), { c: '#e8e4da', p: [0, 0.25, 0] }),
      ...range(9).flatMap((f) => {
        const R = 3.3 - f * 0.09,
          y = 0.5 + f * 2.2;
        return [
          part(cyl(R, R, 2, 32), { c: f % 3 == 2 ? o.w2 : o.w, t: '#ffffff', p: [0, y + 1, 0] }),
          part(cyl(R + 0.35, R + 0.35, 0.2, 32), { c: f % 3 == 2 ? o.r : '#ffffff', p: [0, y + 2.1, 0] }),
          ...range(10)
            .filter((i) => f || (i != 2 && i != 3))
            .map((i) => {
              const a = i * 0.6283 + 0.05;
              return litPart(
                box(1.15, 1.05, 0.14)
                  .translate(0, 0, R - 0.03)
                  .rotateY(a),
                {
                  c: (i + f * 3) % 4 ? '#bfe6ff' : '#ffe39a',
                  t: '#ffffff',
                  k: 1.1,
                  p: [0, y + 1.1, 0],
                },
              );
            }),
          ...(f % 3 == 2
            ? range(8).map((i) =>
                part(sph(0.42, 8, 6), {
                  c: '#4f9a4a',
                  t: '#b4e07a',
                  p: [Math.cos(i * 0.785) * (R + 0.15), y + 2.35, Math.sin(i * 0.785) * (R + 0.15)],
                }),
              )
            : []),
        ];
      }),
      ...doorPart(o, 3.32).map((g) => g.scale(1.3, 1.15, 1)),
      part(cyl(1.6, 2.2, 1.6, 26), { c: o.r, t: o.r2, p: [0, 21.1, 0] }),
      litPart(sph(0.9, 18, 12), { c: '#ffe08a', k: 1.4, p: [0, 22.5, 0] }),
      part(cyl(0.07, 0.12, 3, 8), { c: '#ffffff', p: [0, 24.4, 0] }),
      part(star(0.5, 0.2), { c: '#ffd34d', k: 1.3, p: [0, 26, 0] }),
    ],
  ],
  upam: [
    '大うぱ マンション',
    9000,
    { ishi: 120, garasu: 60, ki: 80, houseki: 5, hoshi: 5 },
    50,
    5,
    '40人すめる。うぱの形の 大きな大きな おうち',
    () => [
      part(cyl(5.4, 6, 0.7, 36), { c: '#fff0d8', p: [0, 0.3, 0] }),
      part(cyl(3.7, 4.6, 7, 32), { c: '#ffb7c5', t: '#ffd9e0', p: [0, 4, 0] }),
      part(sph(3.2, 26, 16), { c: '#fff4f4', p: [0, 3.6, 2.1], s: [0.85, 1, 0.85] }),
      part(sph(6.2, 36, 24), { c: '#ffb7c5', t: '#ffdfe6', p: [0, 11.6, 0], s: [1.08, 0.82, 0.95] }),
      ...LR((s) => [
        part(sph(0.95, 18, 14), { c: '#1f1a2b', p: [s * 2.9, 12, 4.95] }),
        part(sph(0.3, 10, 8), { c: '#ffffff', k: 1.3, p: [s * 2.7, 12.4, 5.8] }),
        part(sph(0.9, 16, 10), { c: '#ff8fa8', p: [s * 4.3, 10.6, 4.1], s: [1, 0.6, 0.4] }),
        ...[-0.35, 0.12, 0.6].map((a, i) =>
          part(cyl(0.42, 0.75, 5.2, 12).translate(0, 2.6, 0), {
            c: '#e8436c',
            t: '#ff9cb4',
            p: [s * 5.6, 12.4 + i * 1.1, -0.4],
            r: [0, 0, -s * (1.35 - a)],
          }),
        ),
        ...[-0.35, 0.12, 0.6].flatMap((a, i) =>
          range(3).map((j) =>
            litPart(sph(0.34, 10, 8), {
              c: '#ffe39a',
              k: 1.4,
              p: [s * (5.6 + Math.sin(1.35 - a) * (1.6 + j * 1.5)), 12.4 + i * 1.1 + Math.cos(1.35 - a) * (1.6 + j * 1.5), 0.25],
            }),
          ),
        ),
        part(cyl(0.8, 1, 3, 16).translate(0, -1.2, 0), { c: '#ffb7c5', p: [s * 3.9, 6.8, 1.2], r: [0, 0, s * 0.6] }),
        part(sph(1.7, 18, 12), { c: '#ffb7c5', p: [s * 2.6, 0.9, 2.6], s: [1, 0.6, 1.3] }),
      ]),
      part(tor(0.8, 0.13, 8, 20, Math.PI), { c: '#a8405a', p: [0, 10.8, 5.75], r: [0, 0, Math.PI] }),
      ...range(3).flatMap((f) =>
        range(9)
          .filter((i) => Math.abs(i - 4) > 1)
          .map((i) => {
            const a = (i - 4) * 0.5,
              R = 4.55 - f * 0.3;
            return litPart(box(0.8, 0.95, 0.16).translate(0, 0, R).rotateY(a), {
              c: '#ffe39a',
              k: 1.2,
              p: [0, 1.9 + f * 1.8, 0],
            });
          }),
      ),
      ...range(12).map((i) =>
        litPart(
          box(0.95, 0.8, 0.2)
            .translate(0, 0, 5.75)
            .rotateY(2.0 + i * 0.21),
          { c: '#bfe6ff', k: 1.1, p: [0, 11.6, 0] },
        ),
      ),
      part(box(1.9, 2.6, 0.3), { c: '#8d6fd1', t: '#cdb6ff', p: [0, 1.6, 4.95] }),
      part(cyl(0.95, 0.95, 0.3, 24), { c: '#cdb6ff', p: [0, 2.9, 4.95], r: [Math.PI / 2, 0, 0] }),
      part(cone(1.4, 2, 5), { c: '#ffd34d', t: '#fff0a8', p: [0, 17.4, 0] }),
      part(star(0.8, 0.3), { c: '#ffd34d', k: 1.3, p: [0, 19, 0] }),
    ],
  ],
  pan: [
    'パンやさん',
    250,
    { ki: 12, nendo: 10 },
    8,
    0,
    '毎日、やきたての りょうりが もらえる',
    (o) => [
      part(box(4.2, 2.6, 3.4), { c: '#ffe6bf', t: '#fff8e8', p: [0, 1.3, 0] }),
      ...roofBox(5, 3.6, 2.6, 1.5, '#c97a3a', '#f0b878'),
      ...range(7).map((i) =>
        part(box(0.62, 0.1, 1.2), { c: i % 2 ? '#fffaf0' : '#e89a4a', p: [-1.86 + i * 0.62, 2.35, 2.15], r: [0.4, 0, 0] }),
      ),
      ...doorPart(o, 1.72).map((g) => g.translate(-1, 0, 0)),
      ...winGrid([0.95], [1.35], 1.72, 1.5, 0.9),
      ...range(3).map((i) =>
        part(sph(0.22, 10, 7), { c: '#d88a3a', t: '#ffd08a', p: [0.5 + i * 0.45, 1.05, 1.95], s: [1.3, 0.8, 0.8] }),
      ),
      part(sph(0.8, 18, 10), { c: '#d88a3a', t: '#ffd89a', p: [0, 4.5, 0.6], s: [1.5, 0.8, 0.8] }),
      ...[-0.6, 0, 0.6].map((x) =>
        part(box(0.1, 0.1, 1), { c: '#fff0d0', p: [x, 5.05 - Math.abs(x) * 0.18, 0.7], r: [0, 0.5, 0] }),
      ),
      part(cyl(0.3, 0.34, 1.6, 12), { c: '#b8644a', p: [1.6, 4, -0.9] }),
    ],
    () =>
      daily('pan', 'パンやさん', () => {
        const ks = Object.keys(DISH),
          k = ks[(Math.random() * ks.length) | 0];
        S.dish[k] = Math.min(99, (S.dish[k] || 0) + 1);
        return [`やきたてだよ！ 「${DISH[k][0]}」を どうぞ！`];
      }),
  ],
  hanaya: [
    'おはなやさん',
    220,
    { ki: 8, hana: 14 },
    8,
    0,
    '毎日、花の素材が もらえる',
    (o) => [
      part(box(3.8, 2.6, 2.8), { c: '#e4f4e0', t: '#ffffff', p: [0, 1.3, -0.3] }),
      part(new T.SphereGeometry(2.5, 22, 10, 0, TAU, 0, 1.5), {
        c: '#ff8fb5',
        t: '#ffe0ec',
        p: [0, 2.5, -0.3],
        s: [1, 0.62, 0.8],
      }),
      ...doorPart({ ...o, d: '#3f8450', d2: '#7cc47e' }, 1.12),
      ...LR((s) => winPart(s * 1.3, 1.45, 1.12, 0, 0.34)),
      ...LR((s) =>
        range(3).flatMap((i) => [
          part(box(1.5, 0.3 + i * 0.28, 0.5), { c: '#a8754f', p: [s * 1.75, 0.15 + i * 0.14, 2.7 - i * 0.5] }),
          ...range(4).map((j) =>
            part(sph(0.2, 8, 6), {
              c: BLOOM[(i * 4 + j) % 6],
              t: '#ffffff',
              p: [s * 1.75 - 0.55 + j * 0.37, 0.5 + i * 0.28, 2.7 - i * 0.5],
            }),
          ),
        ]),
      ),
      ...range(5).map((i) =>
        part(sph(0.42, 10, 6), {
          c: i % 2 ? '#ffd34d' : '#ffffff',
          p: [Math.cos(i * 1.257) * 0.55, 4.25, -0.3 + Math.sin(i * 1.257) * 0.55],
          s: [1, 0.4, 1],
        }),
      ),
      part(sph(0.32, 10, 8), { c: '#ff8a4a', p: [0, 4.35, -0.3] }),
    ],
    () =>
      daily(
        'hanaya',
        'おはなやさん',
        () => (addMat('hana', 8), addMat('wata', 4), ['きょうの お花を どうぞ！', 'はなびら 8こ、もめん 4こ を もらった！']),
      ),
  ],
  post: [
    'ゆうびんきょく',
    350,
    { ki: 12, ishi: 8 },
    9,
    0,
    '毎日、住人から お手紙と しんじゅが とどく',
    (o) => [
      part(box(4.6, 2.9, 3.2), { c: '#fffaf0', p: [0, 1.45, 0] }),
      part(box(5, 0.9, 3.6), { c: '#e2374d', t: '#ff7a7a', p: [0, 3.2, 0] }),
      part(box(1.8, 1.1, 0.12), { c: '#ffffff', p: [0, 4.3, 1.4] }),
      part(cone(0.95, 0.6, 3).rotateX(Math.PI), { c: '#ffd9de', p: [0, 4.5, 1.48], s: [1, 1, 0.1] }),
      ...doorPart({ ...o, d: '#c8323f', d2: '#ff8a8a' }, 1.62),
      ...winGrid([-1.5, 1.5], [1.6], 1.62, 0.7, 0.8),
      part(cyl(0.36, 0.36, 1.3, 16), { c: '#e2374d', p: [2.6, 0.7, 2.2] }),
      part(sph(0.4, 14, 8), { c: '#ff6a70', p: [2.6, 1.35, 2.2], s: [1, 0.5, 1] }),
      part(box(0.4, 0.08, 0.1), { c: '#2a1a1a', p: [2.6, 1.05, 2.54] }),
    ],
    () =>
      daily('post', 'ゆうびんきょく', () => {
        const n = popN(),
          p = 10 + n * 4,
          f = S.town.f.length ? folkOf(S.town.f[(Math.random() * S.town.f.length) | 0]) : null;
        S.pearls += p;
        return [
          `住人 ${n}人ぶんの お手紙が とどいています。`,
          f ? `「町長さんへ。${WISHW(f.wish, happy(f)) || 'いつも ありがとう！'} ${f.n}より」` : '「いつも ありがとう！」',
          `手紙に しんじゅ ${p}こが そえてあった！`,
        ];
      }),
  ],
  bank: [
    'しんじゅ ぎんこう',
    1500,
    { ishi: 40, garasu: 8 },
    14,
    2,
    '毎日、もっている しんじゅの 1%が もらえる（300まで）',
    (o) => [
      part(box(6.6, 0.5, 5), { c: '#d8d4c8', p: [0, 0.25, 0] }),
      part(box(5.6, 3.6, 3.6), { c: '#f4f0e4', t: '#ffffff', p: [0, 2.2, -0.3] }),
      ...range(5).map((i) => part(cyl(0.26, 0.3, 3.4, 14), { c: '#ffffff', p: [-2.6 + i * 1.3, 2.2, 1.95] })),
      part(box(6.6, 0.45, 4.8), { c: '#e8e2d0', p: [0, 4.1, 0] }),
      part(cyl(3.6, 3.6, 0.8, 3).rotateX(-Math.PI / 2), { c: '#e8e2d0', p: [0, 5, 1.8], s: [1, 0.42, 1] }),
      part(sph(0.55, 16, 12), { c: '#ffd3e2', t: '#ffffff', k: 1.2, p: [0, 4.95, 2.35] }),
      ...doorPart({ ...o, d: '#b8862a', d2: '#ffd34d' }, 1.62).map((g) => g.translate(0, 0.45, 0)),
      part(sph(1.6, 24, 12), { c: '#ffd34d', t: '#fff0a8', p: [0, 4.6, -0.8], s: [1, 0.8, 1] }),
    ],
    () =>
      daily('bank', 'しんじゅ ぎんこう', () => {
        const p = clamp(Math.round(S.pearls * 0.01), 5, 300);
        S.pearls += p;
        return ['いつも ごりよう ありがとうございます。', `きょうの りそくは、しんじゅ ${p}こです！`];
      }),
  ],
  pool: [
    'プール',
    600,
    { ishi: 20, garasu: 8, sango: 3 },
    12,
    1,
    'およぐと、しばらく 泳ぎが はやくなる',
    () => [
      part(box(8.4, 0.3, 6.2), { c: '#fff4e0', p: [0, 0.12, 0] }),
      part(box(6.8, 0.2, 4.4), { c: '#5fc8ee', t: '#c4f2ff', p: [-0.3, 0.24, 0.3] }),
      ...LR((s) => part(box(7.2, 0.26, 0.24), { c: '#ffffff', p: [-0.3, 0.3, 0.3 + s * 2.3] })),
      ...LR((s) => part(box(0.24, 0.26, 4.8), { c: '#ffffff', p: [-0.3 + s * 3.5, 0.3, 0.3] })),
      ...[-1.1, 1.1].flatMap((z) =>
        range(9).map((i) => part(sph(0.12, 6, 5), { c: i % 2 ? '#ff6f5a' : '#ffffff', p: [-3.3 + i * 0.75, 0.38, 0.3 + z] })),
      ),
      // すべり台
      ...range(13).map((i) =>
        part(box(1.1, 0.16, 0.75), {
          c: i % 2 ? '#ff9cc0' : '#ffc4da',
          p: [3.4 - i * 0.26 + Math.sin(i * 0.24) * 0.2, 3.4 - i * 0.24, -2.5 + i * 0.14],
          r: [0.2, 0.9, -0.5],
        }),
      ),
      part(box(1.3, 0.16, 1.3), { c: '#ffd34d', p: [3.5, 3.5, -2.6] }),
      ...LR((s) => LR((q) => part(cyl(0.08, 0.08, 3.5, 6), { c: '#ffffff', p: [3.5 + s * 0.55, 1.75, -2.6 + q * 0.55] }))),
      part(tor(0.42, 0.16, 8, 18), { c: '#ff6f5a', p: [-1.6, 0.42, 0.9], r: [Math.PI / 2, 0, 0] }),
      part(sph(0.4, 14, 10), { c: '#ffd34d', p: [0.6, 0.6, -0.5] }),
      part(cyl(0.05, 0.05, 2.4, 6), { c: '#ffffff', p: [-3.3, 1.3, -2.6] }),
      part(cone(1.3, 0.6, 10), { c: '#7ec8ff', t: '#ffffff', p: [-3.3, 2.6, -2.6] }),
    ],
    () => {
      giveFx(['swim', 'speed'], 300);
      puff(P.pos, 50, ['#fff', '#8fe6ff'], { s: 5, vy: 5 });
      say('プール', ['ざっぶーん！ きもちいい〜！', '泳ぎと 足が はやくなった！（5分間）'], null);
    },
  ],
  dept: [
    'デパート',
    2500,
    { ishi: 50, garasu: 30, ki: 30 },
    22,
    3,
    'お店の お客さんが、1.5ばい はやく来る',
    (o) => [
      part(box(8, 7.6, 5), { c: '#fff4e4', t: '#ffffff', p: [0, 3.8, 0] }),
      ...[2.6, 5.1, 7.6].map((y) => part(box(8.4, 0.3, 5.4), { c: o.r, t: o.r2, p: [0, y, 0] })),
      ...winGrid([-3, -1.5, 0, 1.5, 3], [3.9, 6.4], 2.52, 1, 1.3),
      ...winGrid([-2.9, 2.9], [1.3], 2.52, 1.5, 1.5),
      ...LR((s) => doorPart(o, 2.52).map((g) => g.translate(s * 0.62, 0, 0))),
      ...range(12).map((i) =>
        part(box(0.66, 0.1, 1.3), { c: i % 2 ? '#ffffff' : o.r, p: [-3.63 + i * 0.66, 2.35, 3.1], r: [0.35, 0, 0] }),
      ),
      part(box(4.2, 1.2, 0.3), { c: o.r, p: [0, 8.5, 1.8] }),
      ...range(4).map((i) =>
        litPart(sph(0.36, 12, 8), { c: ['#ffd34d', '#8be8ff', '#ff9cd0', '#a8f0a0'][i], k: 1.4, p: [-1.5 + i, 8.5, 2] }),
      ),
      ...LR((s) => [
        part(cyl(0.03, 0.03, 2.6, 4), { c: '#8a8a8a', p: [s * 3.2, 9, -1] }),
        part(sph(0.95, 18, 14), { c: s > 0 ? '#ff6f91' : '#4a9fd0', t: '#ffffff', p: [s * 3.2, 11, -1], s: [1, 1.1, 1] }),
      ]),
    ],
  ],
  obs: [
    'てんもんだい',
    1200,
    { ishi: 30, garasu: 14, tsuki: 2 },
    15,
    2,
    '毎日、ながれ星から 素材が もらえる',
    (o) => [
      part(cyl(2.7, 2.9, 3.2, 28), { c: '#f0ecf8', t: '#ffffff', p: [0, 1.6, 0] }),
      part(new T.SphereGeometry(2.8, 28, 14, 0, TAU, 0, Math.PI / 2), { c: '#4a4fa8', t: '#a8b0f0', p: [0, 3.2, 0] }),
      part(box(1, 2.4, 0.5), { c: '#1f1a3a', p: [0, 4.7, 1.9], r: [-0.75, 0, 0] }),
      part(cyl(0.5, 0.62, 2.8, 18), { c: '#ffd34d', t: '#fff0a8', p: [0, 5.3, 2.2], r: [0.85, 0, 0] }),
      part(cyl(0.44, 0.44, 0.1, 18), { c: '#bfe6ff', k: 1.3, p: [0, 6.25, 3.28], r: [0.85, 0, 0] }),
      ...range(7).map((i) =>
        part(star(0.22, 0.09), {
          c: '#ffe27a',
          k: 1.4,
          p: [Math.sin(i * 0.9) * 2.82, 2.4, Math.cos(i * 0.9) * 2.82],
          r: [0, i * 0.9, 0],
        }),
      ),
      ...doorPart({ ...o, d: '#4a4fa8', d2: '#8f9ae8' }, 2.82),
    ],
    () =>
      daily(
        'obs',
        'てんもんだい',
        () => (
          addMat('hoshi', 1),
          addMat('tsuki', 2),
          Snd.play('bell'),
          ['あっ、ながれ星！ ……ねがいごとは できた？', 'ほしのしずく 1こ と、月の素材 2こ を もらった！']
        ),
      ),
  ],
  kikyu: [
    'ききゅう のりば',
    1000,
    { ki: 30, wata: 24 },
    14,
    2,
    '空の旅で、すきな場所へ とんでいける',
    () => [
      part(cyl(3.2, 3.5, 0.4, 26), { c: '#c08a5e', t: '#e8c8a0', p: [0, 0.2, 0] }),
      part(tor(2.2, 0.1, 6, 34), { c: '#ffffff', p: [0, 0.42, 0], r: [Math.PI / 2, 0, 0] }),
      ...range(3).map((i) => part(box(1.8, 0.2, 0.5), { c: '#e8c8a0', p: [0, 0.12 + i * 0.12, 3.9 - i * 0.4] })),
      ...LR((s) => [...flagP(s * 2.6, 1.2, 1.4, s < 0 ? '#ff6f91' : '#ffd34d')]),
    ],
    () => openFly(),
  ],
  merry: [
    'メリーゴーランド',
    1800,
    { ki: 40, garasu: 12, kohaku: 1 },
    20,
    2,
    'お馬に のって、くるくる回れる',
    () => [
      part(cyl(4.2, 4.4, 0.5, 34), { c: '#ff8fb5', t: '#ffd9e6', p: [0, 0.25, 0] }),
      part(cyl(0.9, 1.1, 5, 20), { c: '#ffe9a8', t: '#ffffff', p: [0, 2.9, 0] }),
      part(tor(4.3, 0.1, 6, 50), { c: '#ffd34d', p: [0, 0.5, 0], r: [Math.PI / 2, 0, 0] }),
    ],
    () => rideMerry(),
  ],
  coast: [
    'ジェットコースター',
    5000,
    { ki: 60, ishi: 60, garasu: 20, maguma: 4, hoshi: 2 },
    40,
    4,
    'きゃー！ 町の上を かけぬける',
    () => {
      const c = coastC(),
        n = 90,
        L = [];
      const rail = [[], []];
      for (let i = 0; i < n; i++) {
        const p = c.getPointAt(i / n),
          d = c.getTangentAt(i / n),
          s = V3(d.z, 0, -d.x).normalize();
        [-1, 1].forEach((q, j) => rail[j].push(p.clone().addScaledVector(s, q * 0.42)));
        L.push(part(box(1.1, 0.1, 0.16).rotateY(Math.atan2(d.x, d.z)), { c: '#ffffff', p: [p.x, p.y - 0.1, p.z] }));
        if (i % 6 == 0)
          L.push(
            ...LR((q) =>
              part(cyl(0.08, 0.1, p.y, 6), { c: '#7ec8ff', p: [p.x + s.x * q * 0.5, p.y / 2 - 0.1, p.z + s.z * q * 0.5] }),
            ),
          );
      }
      for (const r of rail)
        L.push(part(new T.TubeGeometry(new T.CatmullRomCurve3(r, true), 170, 0.09, 5, true), { c: '#ff5f7a' }));
      return [
        part(cyl(9.4, 9.6, 0.12, 44), { c: '#a4d47a', p: [0, 0.04, 0] }),
        ...L,
        part(box(4.4, 0.7, 1.7), { c: '#c08a5e', p: [-1, 0.35, 8.2] }),
        ...range(7).map((i) => part(box(0.64, 0.1, 2), { c: i % 2 ? '#ffffff' : '#ff5f7a', p: [-2.92 + i * 0.64, 3.4, 8.2] })),
        ...LR((s) => part(cyl(0.09, 0.09, 2.8, 6), { c: '#ffffff', p: [-1 + s * 2, 2, 8.9] })),
        part(star(0.7, 0.28), { c: '#ffd34d', k: 1.2, p: [-1, 4.2, 9] }),
      ];
    },
    () => rideCoast(),
  ],
});
// 場所をとる大きさ（半径）
const FOOT = {
  house: 2.9,
  cafe: 3.4,
  farm2: 3.9,
  atelier: 3.1,
  park: 4.1,
  mine: 3.9,
  library: 3.9,
  onsen: 4,
  aqua: 4.2,
  hall: 4.2,
  clock: 2,
  school: 4,
  tower: 2,
  wheel: 4.6,
  castle: 5.2,
  nagaya: 4.6,
  treeh: 3.1,
  kinoh: 4.2,
  apart: 4.4,
  skyt: 4.5,
  upam: 7,
  pan: 3.1,
  hanaya: 3.2,
  post: 3.3,
  bank: 4,
  pool: 5,
  dept: 5.2,
  obs: 3.2,
  kikyu: 3.8,
  merry: 4.7,
  coast: 9.8,
};
const FLAT = new Set(['farm2', 'park', 'pool', 'onsen', 'kikyu', 'merry', 'coast']); // 中へ入って歩ける
const UNIQ = new Set(['wheel', 'castle', 'hall', 'clock', 'school', 'merry', 'coast', 'bank', 'obs', 'dept', 'upam']); // 1つだけ
const WIDE = { nagaya: 2.6, apart: 2, dept: 2.6, library: 1.6, school: 2, bank: 1.6 }; // 横に長い建物は、丸3つで当たりをとる
const TINT = new Set(['house', 'nagaya', 'treeh', 'kinoh', 'apart', 'skyt', 'dept', 'clock', 'school']); // 色をかえられる
// 1日1回のおたのしみ
const townDay = () => Math.floor((nowS() + 32400) / 86400);
function daily(k, n, f) {
  const d0 = townDay() * 4, // 下のけたは、きょう もらった回数
    c = S.town.dy[k] >= d0 ? S.town.dy[k] - d0 : 0;
  if (c >= (skill('daily') ? 2 : 1)) return say(n, ['きょうの ぶんは、もう おわりです。', 'また あした、来てくださいね！'], null);
  S.town.dy[k] = d0 + c + 1;
  const L = f();
  Snd.play('win');
  hud();
  save(1);
  say(n, L, null);
}
// ---- かざり ---- [名前, しんじゅ, 当たりの半径(0は通りぬけ), 場所をとる半径, 形, つづけて置くときの間かく]
const treeP = (c, t, y = 2.2, n = 6) => [
  part(cyl(0.16, 0.26, y, 8), { c: '#8a5a3c', t: '#b98a60', p: [0, y / 2, 0] }),
  ...range(n).map((i) =>
    part(sph(0.85 + (i % 2) * 0.18, 11, 8), {
      c,
      t,
      p: [i ? Math.cos(i * 1.257) * 0.68 : 0, y + (i ? (i % 2) * 0.35 : 0.85), i ? Math.sin(i * 1.257) * 0.68 : 0],
      s: [1, 0.85, 1],
    }),
  ),
];
const decoFl = (x, z, c, h = 0.42) => [
  part(cyl(0.025, 0.03, h, 4), { c: '#4f9e3c', p: [x, h / 2, z] }),
  part(sph(0.13, 8, 6), { c, t: tn(c, 0.3), p: [x, h + 0.04, z], s: [1, 0.85, 1] }),
];
const DEC = {
  sakura: ['さくらの木', 30, 0.4, 1.2, () => treeP('#ff7fae', '#ffd4e4'), 3],
  maru: ['まるい木', 20, 0.4, 1.2, () => treeP('#4f9a4a', '#b4e07a'), 3],
  momiji: ['もみじの木', 30, 0.4, 1.2, () => treeP('#e0552f', '#ffc06a'), 3],
  yashi: [
    'ヤシの木',
    40,
    0.35,
    1.2,
    () => [
      ...range(6).map((i) =>
        part(cyl(0.17 - i * 0.012, 0.2 - i * 0.012, 0.62, 8), {
          c: '#a8805a',
          t: '#d8b088',
          p: [Math.sin(i * 0.2) * 0.35, 0.3 + i * 0.58, 0],
          r: [0, 0, -0.08 * i],
        }),
      ),
      ...range(8).map((i) =>
        part(
          sph(0.9, 9, 5)
            .scale(1, 0.1, 0.26)
            .translate(0.85, 0, 0)
            .rotateZ(-0.35)
            .rotateY(i * 0.785),
          { c: '#3f9a4a', t: '#a4e07a', p: [0.34, 3.7, 0] },
        ),
      ),
      ...range(3).map((i) =>
        part(sph(0.16, 8, 6), { c: '#8a5a3c', p: [0.34 + Math.cos(i * 2.1) * 0.2, 3.5, Math.sin(i * 2.1) * 0.2] }),
      ),
    ],
    3,
  ],
  hedge: [
    'いけがき',
    8,
    0.5,
    0.7,
    () => [
      part(box(2, 0.9, 0.7), { c: '#3f8a45', t: '#94d070', p: [0, 0.45, 0] }),
      ...range(6).map((i) =>
        part(sph(0.36, 8, 6), { c: '#4f9a4a', t: '#a8dc7a', p: [-0.84 + i * 0.33, 0.86, (i % 2) * 0.2 - 0.1] }),
      ),
      ...range(3).map((i) => part(sph(0.09, 6, 5), { c: '#ffffff', p: [-0.6 + i * 0.6, 0.7, 0.4] })),
    ],
    2,
  ],
  fence: [
    'しろい さく',
    5,
    0.35,
    0.5,
    () => [
      ...range(5).map((i) => part(box(0.16, 0.85, 0.07), { c: '#ffffff', p: [-0.8 + i * 0.4, 0.42, 0] })),
      ...[0.3, 0.62].map((y) => part(box(2, 0.1, 0.05), { c: '#fffaf0', p: [0, y, -0.03] })),
    ],
    2,
  ],
  kadan: [
    '花だん',
    12,
    0,
    0.9,
    () => [
      part(box(1.9, 0.26, 0.95), { c: '#b8644a', t: '#d88f70', p: [0, 0.13, 0] }),
      part(box(1.7, 0.1, 0.78), { c: '#6b4630', p: [0, 0.24, 0] }),
      ...range(10).flatMap((i) => decoFl(-0.7 + (i % 5) * 0.35, i > 4 ? 0.18 : -0.18, BLOOM[i % 6], 0.5)),
    ],
    2,
  ],
  tulip: [
    'チューリップ',
    8,
    0,
    0.8,
    () =>
      range(9).flatMap((i) =>
        decoFl(
          -0.5 + (i % 3) * 0.5,
          -0.5 + ((i / 3) | 0) * 0.5,
          ['#ff5f7a', '#ffd34d', '#ffffff'][((i / 3) | 0) % 3],
          0.5 + (i % 2) * 0.1,
        ),
      ),
    2,
  ],
  lamp: [
    'がいとう',
    15,
    0.2,
    0.5,
    () => [
      part(cyl(0.05, 0.08, 2.1, 8), { c: '#5a4a4a', p: [0, 1.05, 0] }),
      part(cyl(0.2, 0.24, 0.14, 12), { c: '#5a4a4a', p: [0, 0.07, 0] }),
      litPart(sph(0.24, 12, 9), { c: '#ffe08a', k: 1.5, p: [0, 2.2, 0] }),
    ],
    4,
  ],
  chochin: [
    'ちょうちん かざり',
    35,
    0.12,
    0.8,
    () => [
      ...LR((s) => part(cyl(0.06, 0.08, 2.9, 7), { c: '#c8323f', p: [s * 2, 1.45, 0] })),
      part(box(4, 0.05, 0.05), { c: '#5a3a2a', p: [0, 2.8, 0] }),
      ...range(5).map((i) =>
        litPart(sph(0.24, 12, 9), { c: i % 2 ? '#ffd34d' : '#ff6a4a', k: 1.4, p: [-1.5 + i * 0.75, 2.48, 0], s: [1, 1.2, 1] }),
      ),
    ],
    4,
  ],
  bench: [
    'ベンチ',
    12,
    0.5,
    0.8,
    () => [
      ...[0, 0.24].map((z) => part(box(1.7, 0.08, 0.2), { c: '#c08a5e', t: '#e0b080', p: [0, 0.46, z] })),
      part(box(1.7, 0.34, 0.07), { c: '#c08a5e', t: '#e0b080', p: [0, 0.82, -0.16], r: [-0.15, 0, 0] }),
      ...LR((s) => part(box(0.1, 0.5, 0.5), { c: '#5a4a4a', p: [s * 0.7, 0.24, 0.1] })),
    ],
    2.5,
  ],
  para: [
    'テーブルと パラソル',
    30,
    0.8,
    1.4,
    () => [
      part(cyl(0.7, 0.7, 0.08, 20), { c: '#ffffff', p: [0, 0.8, 0] }),
      part(cyl(0.05, 0.05, 2.5, 6), { c: '#e8d8c0', p: [0, 1.25, 0] }),
      part(cone(1.4, 0.6, 12), { c: '#ff8f6a', t: '#fff0d8', p: [0, 2.5, 0] }),
      ...LR((s) => [
        part(cyl(0.26, 0.26, 0.08, 14), { c: '#ff8f6a', p: [s * 1.05, 0.5, 0] }),
        part(cyl(0.05, 0.12, 0.5, 8), { c: '#e8d8c0', p: [s * 1.05, 0.25, 0] }),
      ]),
    ],
    3.5,
  ],
  fount: [
    '大ふんすい',
    150,
    2,
    2.5,
    () => [
      part(cyl(2.3, 2.4, 0.55, 30), { c: '#d8dde4', t: '#ffffff', p: [0, 0.27, 0] }),
      part(cyl(2.05, 2.05, 0.08, 30), { c: '#6fd0f0', t: '#d4f6ff', p: [0, 0.55, 0] }),
      part(cyl(0.3, 0.5, 1.4, 16), { c: '#e8ecf0', p: [0, 1.1, 0] }),
      part(cyl(1.15, 0.5, 0.3, 24), { c: '#ffffff', p: [0, 1.75, 0] }),
      part(cyl(1, 1, 0.06, 24), { c: '#8fe0f8', p: [0, 1.91, 0] }),
      part(cone(0.3, 1.2, 12), { c: '#c4f0ff', t: '#ffffff', p: [0, 2.5, 0] }),
    ],
    6,
  ],
  statue: [
    'うぱの ぞう',
    120,
    0.9,
    1.3,
    () => [
      part(box(1.6, 0.8, 1.6), { c: '#c9ced4', t: '#eef0f4', p: [0, 0.4, 0] }),
      part(cyl(0.42, 0.5, 0.9, 16), { c: '#e0b840', t: '#fff0a8', p: [0, 1.2, 0] }),
      part(sph(0.72, 20, 14), { c: '#e0b840', t: '#fff0a8', p: [0, 2, 0], s: [1.08, 0.85, 0.95] }),
      ...LR((s) =>
        [-0.3, 0.1, 0.5].map((a) =>
          part(cone(0.12, 0.7, 7).translate(0, 0.35, 0), {
            c: '#d0a030',
            p: [s * 0.66, 2.05 + a * 0.5, 0],
            r: [0, 0, -s * (1.3 - a)],
          }),
        ),
      ),
      ...LR((s) => part(sph(0.08, 8, 6), { c: '#5a4010', p: [s * 0.28, 2.05, 0.64] })),
    ],
    4,
  ],
  arch: [
    '花の アーチ',
    60,
    0,
    1,
    () => [
      part(tor(1.6, 0.12, 8, 30, Math.PI), { c: '#ffffff', p: [0, 1.4, 0] }),
      ...LR((s) => part(cyl(0.12, 0.12, 1.4, 8), { c: '#ffffff', p: [s * 1.6, 0.7, 0] })),
      ...range(17).map((i) => {
        const a = (i / 16) * Math.PI;
        return part(sph(0.26, 8, 6), {
          c: i % 3 ? BLOOM[i % 6] : '#5fae4a',
          p: [Math.cos(a) * 1.62, 1.4 + Math.sin(a) * 1.62, (i % 2) * 0.16 - 0.08],
        });
      }),
    ],
    3,
  ],
  pond: [
    'いけ',
    80,
    0,
    2.2,
    () => [
      part(cyl(2, 2, 0.08, 28), { c: '#5fc0e0', t: '#c4f0ff', p: [0, 0.05, 0], s: [1.1, 1, 0.8] }),
      ...range(15).map((i) =>
        part(sph(0.3 + (i % 3) * 0.07, 7, 5), {
          c: '#8f949c',
          t: '#d4d8de',
          p: [Math.cos(i * 0.419) * 2.2, 0.1, Math.sin(i * 0.419) * 1.62],
          s: [1, 0.7, 1],
        }),
      ),
      ...range(3).map((i) => part(cyl(0.32, 0.32, 0.03, 12), { c: '#4f9a4a', p: [-0.7 + i * 0.7, 0.11, (i % 2) * 0.6 - 0.2] })),
      part(sph(0.14, 8, 6), { c: '#ffb8d8', p: [0, 0.2, 0.4] }),
    ],
    5,
  ],
  yatai: [
    'やたい',
    90,
    1.3,
    1.7,
    () => [
      part(box(2.6, 0.95, 1.1), { c: '#c08a5e', t: '#e0b080', p: [0, 0.48, 0] }),
      ...LR((s) => LR((q) => part(cyl(0.05, 0.05, 2.5, 6), { c: '#8a5a3c', p: [s * 1.25, 1.25, q * 0.6] }))),
      ...range(6).map((i) =>
        part(box(0.48, 0.1, 1.8), { c: i % 2 ? '#ffffff' : '#4a9fd0', p: [-1.2 + i * 0.48, 2.5, 0.1], r: [0.14, 0, 0] }),
      ),
      ...range(5).map((i) =>
        part(sph(0.17, 9, 7), { c: ['#ff5f7a', '#ffd34d', '#7fdc9a'][i % 3], p: [-0.9 + i * 0.45, 1.1, 0.2] }),
      ),
      litPart(sph(0.2, 10, 8), { c: '#ff9a4a', k: 1.4, p: [1.1, 2.1, 0.75] }),
    ],
    4,
  ],
  topi: [
    'うぱの うえこみ',
    50,
    0.6,
    1,
    () => [
      part(cyl(0.6, 0.5, 0.5, 16), { c: '#b8644a', t: '#e0a080', p: [0, 0.25, 0] }),
      part(sph(0.5, 14, 10), { c: '#4f9a4a', t: '#a8dc7a', p: [0, 0.95, 0] }),
      part(sph(0.72, 16, 12), { c: '#4f9a4a', t: '#b4e07a', p: [0, 1.75, 0], s: [1.1, 0.85, 0.95] }),
      ...LR((s) =>
        [0, 1, 2].map((i) =>
          part(sph(0.17, 8, 6), { c: '#7cc45a', p: [s * (0.88 + (i == 1 ? 0.1 : 0)), 1.55 + i * 0.25, 0], s: [1.6, 0.8, 0.8] }),
        ),
      ),
      ...LR((s) => part(sph(0.09, 8, 6), { c: '#ffffff', p: [s * 0.3, 1.85, 0.62] })),
    ],
    3,
  ],
  fusen: [
    'ふうせん',
    20,
    0.15,
    0.6,
    () =>
      range(5).flatMap((i) => {
        const x = Math.cos(i * 1.257) * 0.34,
          z = Math.sin(i * 1.257) * 0.34,
          y = 1.9 + (i % 3) * 0.3;
        return [
          part(cyl(0.012, 0.012, y, 3), { c: '#ffffff', p: [x * 0.5, y / 2, z * 0.5] }),
          part(sph(0.27, 12, 9), { c: BLOOM[i % 6], t: '#ffffff', p: [x, y + 0.2, z], s: [1, 1.18, 1] }),
        ];
      }),
    3,
  ],
  hata: [
    'のぼり ばた',
    10,
    0.15,
    0.5,
    () => [
      part(cyl(0.04, 0.05, 2.8, 6), { c: '#fffaf0', p: [0, 1.4, 0] }),
      part(box(0.6, 1.8, 0.04), { c: '#ff6f91', t: '#ffc4d4', p: [0.33, 1.75, 0] }),
      part(star(0.18, 0.07), { c: '#fff6c0', p: [0.33, 2, 0.04] }),
    ],
    2,
  ],
  yuki: [
    'ゆきだるま',
    15,
    0.5,
    0.8,
    () => [
      part(sph(0.62, 16, 12), { c: '#ffffff', p: [0, 0.5, 0] }),
      part(sph(0.44, 16, 12), { c: '#ffffff', p: [0, 1.3, 0] }),
      part(cone(0.07, 0.36, 7), { c: '#ff8a3a', p: [0, 1.3, 0.55], r: [Math.PI / 2, 0, 0] }),
      ...LR((s) => part(sph(0.05, 6, 5), { c: '#1f1a2b', p: [s * 0.15, 1.42, 0.4] })),
      part(cyl(0.26, 0.3, 0.34, 12), { c: '#e2374d', p: [0, 1.78, 0] }),
      part(tor(0.38, 0.08, 6, 18), { c: '#4a9fd0', p: [0, 0.98, 0], r: [Math.PI / 2, 0, 0] }),
    ],
    2.5,
  ],
  tokei: [
    'とけいの はしら',
    60,
    0.3,
    0.7,
    () => [
      part(cyl(0.09, 0.13, 2.8, 10), { c: '#3f5a4a', p: [0, 1.4, 0] }),
      part(cyl(0.5, 0.5, 0.24, 24), { c: '#3f5a4a', p: [0, 3.1, 0], r: [Math.PI / 2, 0, 0] }),
      litPart(cyl(0.42, 0.42, 0.28, 24), { c: '#fffbe8', k: 1.1, p: [0, 3.1, 0], r: [Math.PI / 2, 0, 0] }),
      part(box(0.04, 0.3, 0.3), { c: '#1f1a2b', p: [0, 3.22, 0] }),
      part(box(0.2, 0.04, 0.3), { c: '#1f1a2b', p: [0.08, 3.1, 0] }),
    ],
    4,
  ],
};
const DECB = {
  arch: [
    [-1.6, 0, 0.2],
    [1.6, 0, 0.2],
  ],
  chochin: [
    [-2, 0, 0.12],
    [2, 0, 0.12],
  ],
  hedge: [
    [-0.65, 0, 0.42],
    [0, 0, 0.42],
    [0.65, 0, 0.42],
  ],
  fence: [
    [-0.7, 0, 0.25],
    [0, 0, 0.25],
    [0.7, 0, 0.25],
  ],
};
// ---- 道 ---- 2mのます目にしく。[名前, 色4つ, ふち]
const ROAD = [
  ['石だたみ', ['#d4cdbf', '#c2bbae', '#e0dacd', '#cbc4b6'], '#f4efe4'],
  ['土の道', ['#d8b888', '#cfae7c', '#dfc194', '#d3b382'], '#b8945e'],
  ['レンガ', ['#c8785a', '#b8644a', '#d88f70', '#c06c50'], '#f0d8c0'],
  ['白タイル', ['#ffffff', '#e4f0f6', '#f4faff', '#dcecf4'], '#9fcfe0'],
  ['にじの道', ['#ff9cb4', '#ffd98a', '#a8e8a0', '#9fd0ff'], '#ffffff'],
  ['花の小道', ['#a4d47a', '#94c86a', '#b4e08a', '#9cce72'], '#ff9cc0'],
  ['水路', ['#6fcdf0', '#5fc0e8', '#8fdcf8', '#68c6ec'], '#d8dde4'],
];
const RN = 56, // ます目の数（1辺）
  rkey = (x, z) => {
    const i = Math.floor(x / 2) + RN / 2,
      j = Math.floor(z / 2) + RN / 2;
    return i < 0 || j < 0 || i >= RN || j >= RN || hyp((i - RN / 2) * 2 + 1, (j - RN / 2) * 2 + 1) > TOWNR - 1 ? -1 : j * RN + i;
  },
  rpos = (k) => [((k % RN) - RN / 2) * 2 + 1, (((k / RN) | 0) - RN / 2) * 2 + 1];
const LIM = { b: 60, d: 400, g: 1600 };

// ---- 引っこしてくる住人 ---- たねの数から、名前・見た目・ねがいごとが決まる
const FKIND = [
  ['いぬ', { c: '#d8a060', y: '#fff0d8', ear: 'round', et: '#a8703a', tail: 'fox' }],
  ['ねこ', { c: '#8a8f9c', y: '#ffffff', ear: 'tri', et: '#ffb8c8', tail: 'fox' }],
  ['うさぎ', { c: '#fff0e4', y: '#ffffff', ear: 'rabbit', tail: 'puff' }],
  ['くま', { c: '#a8754f', y: '#f0d8b8', ear: 'round', et: '#7a5030' }],
  ['ぶた', { c: '#ffb8c4', y: '#ffe4ea', ear: 'tri', et: '#ff8fa8' }],
  ['コアラ', { c: '#a4b0c0', y: '#f0f4f8', ear: 'round', et: '#ffd0dc' }],
  ['きつね', { c: '#f09a4a', y: '#fff3df', ear: 'tri', et: '#4a2a1a', tail: 'fox' }],
  ['ひよこ', { c: '#ffe066', y: '#fffbe0', ear: 'owl', et: '#ffb347', beak: 1 }],
  ['ねずみ', { c: '#c8b8d8', y: '#f8f0ff', ear: 'round', et: '#ffc4d8' }],
  ['かえる', { c: '#8fd06a', y: '#f4ffd8', ear: 'round', et: '#6fae4a' }],
  ['うぱ', { c: '#ffc0cc', y: '#fff0f2', ear: 'gill', et: '#f0506a' }],
  ['しろくま', { c: '#f8fbff', y: '#ffffff', ear: 'round', et: '#d8e4f0' }],
];
const FNAME = [
  'ポチ',
  'ココ',
  'ルル',
  'ソラ',
  'ハナ',
  'ゴマ',
  'チョコ',
  'ムギ',
  'ナナ',
  'リク',
  'ユズ',
  'ミント',
  'テン',
  'ララ',
  'クウ',
  'マロン',
  'ピコ',
  'サン',
  'ネネ',
  'タロ',
  'ミミ',
  'キキ',
  'ロロ',
  'フク',
];
const FWISH = [
  'cafe',
  'park',
  'library',
  'onsen',
  'aqua',
  'hall',
  'pan',
  'hanaya',
  'post',
  'pool',
  'obs',
  'merry',
  'school',
  'dept',
  'sakura',
  'fount',
  'bench',
  'kadan',
  'yatai',
  'lamp',
  'pond',
  'statue',
];
const folkC = {};
function folkOf(sd) {
  if (folkC[sd]) return folkC[sd];
  const r = rng(sd * 13 + 7),
    pick = (L) => L[(r() * L.length) | 0],
    [kn, lk] = pick(FKIND),
    look = { ...lk, sc: 0.78 + r() * 0.24 },
    ac = BLOOM[(r() * 6) | 0];
  r() < 0.5 ? (look.scarf = ac) : r() < 0.6 ? (look.hat = ac) : (look.apron = ac);
  return (folkC[sd] = { sd, n: `${kn}の${pick(FNAME)}`, look, wish: pick(FWISH) });
}
const wishN = (k) => (FAC[k] || DEC[k])[0];
const happy = (f) => S.town.b.some((b) => b.k == f.wish) || S.town.d.some((d) => d.k == f.wish);
const WISHW = (k, ok) =>
  ok ? `「${wishN(k)}」が あるから、毎日 たのしいな！` : `この町に「${wishN(k)}」が あったら いいのになあ。`;
const popN = () => Object.keys(S.town.r).length + S.town.f.length;
const vacancy = () => homesCap() - popN();
let folkT = 40;
const folkM = []; // 歩いている住人（多いときは、一部だけ外にいる）
const FSHOW = 16;
function stepFolk(dt, t) {
  const F = S.town.f;
  if ((folkT -= dt) <= 0) {
    folkT = (clamp(70 / (1 + townScore() / 120), 14, 70) / (skill('move') ? 2 : 1)) * (0.7 + Math.random() * 0.6);
    if (vacancy() > 0 && !te?.gh) moveIn(1);
  }
  const near_ = (te || inTown(P.pos.x, P.pos.z, 95)) && !P.room,
    n = near_
      ? Math.min(
          Math.max(8, FSHOW - Object.keys(S.town.r).length / 2) | 0,
          F.length,
          G.fes ? Math.max(0, 14 - Object.keys(S.town.r).length) : 99,
        )
      : 0,
    L = F.slice(-n || F.length);
  if (tick % 12 == 3) {
    for (let i = folkM.length; i--; )
      if (!n || !L.includes(folkM[i].sd))
        scene.remove(folkM[i].g), folkM[i].g.traverse((o) => o.geometry?.dispose()), folkM.splice(i, 1);
    // 1ひきずつ作って、かくつかないようにする
    const a = n && L.find((s) => !folkM.some((m) => m.sd == s));
    if (a) {
      const f = folkOf(a),
        g = critter(f.look);
      g.traverse((o) => (o.castShadow = false));
      scene.add(g);
      folkM.push({ sd: a, f, g, t: Math.random() * 3 });
    }
  }
  for (const m of folkM) townWalk(m, m.g, dt, t, (m.f.sd % 7) * 0.05 + 0.9);
}
function moveIn(n, quiet) {
  for (; n-- > 0 && vacancy() > 0; ) {
    let s;
    do s = 1 + ((Math.random() * 99999) | 0);
    while (S.town.f.includes(s));
    S.town.f.push(s);
    if (!quiet) {
      const m = `「${folkOf(s).n}」が 町に ひっこしてきた！（${popN()}人）`;
      if (inTown(P.pos.x, P.pos.z, 70)) toast(m), Snd.play('pearl');
      else note(m); // 遠くにいるときは、きろくだけ
    }
  }
  save();
}
// 住人が入れる数をこえたら、あとから来た人から 引っこしてもらう
const squeeze = () => {
  const n = Math.max(0, -vacancy());
  if (n) S.town.f.length = Math.max(0, S.town.f.length - n);
};
// ---- 歩ける場所 ---- 道・広場・入口の道の ます目を、となりへ となりへ歩く
let walkS = new Set(),
  walkL = [];
function buildWalk() {
  walkS = new Set();
  for (let k = 0; k < RN * RN; k++) {
    const [x, z] = rpos(k),
      r = hyp(x, z),
      plaza = r > 4.6 && r < 9.4 && !(z < -1 && Math.abs(x) < 5) && hyp(x - 6, z - 2.5) > 1.8,
      lane = Math.abs(x) < 2 && z < -8 && r < TOWNR - 2;
    if (!plaza && !lane && !(k in S.town.g)) continue;
    if (S.town.b.some((b) => !(b.k == 'park') && hyp(b.x - x, b.z - z) < FOOT[b.k] * 0.86 + 0.5)) continue;
    if (S.town.d.some((d) => DEC[d.k][2] && hyp(d.x - x, d.z - z) < DEC[d.k][2] + 0.6 && !DECB[d.k])) continue;
    walkS.add(k);
  }
  walkL = [...walkS];
}
let crowd = 0,
  crowdT = -1;
function townWalk(m, g, dt, t, sp = 1) {
  if (G.fes) return (ksAct(m, g, dt, t), fesWalk(m, g, dt, t));
  if (ksAct(m, g, dt, t)) return;
  if (!walkL.length) return;
  if (m.k == null || !walkS.has(m.k)) {
    m.k = walkL[(Math.random() * walkL.length) | 0];
    const [x, z] = rpos(m.k);
    g.position.set(TOWN.x + x, townY(), TOWN.z + z);
    m.to = null;
  }
  // うぱの近くでは 立ち止まって こっちを見る（3人まで）。ほかの人は、よけて通る
  const px = g.position.x - P.pos.x,
    pz = g.position.z - P.pos.z,
    pd = !te && !P.room ? hyp(px, pz) : 99;
  if (tick != crowdT) (crowdT = tick), (crowd = 0);
  if (pd < 1.35) {
    // ぶつかっていたら、そっと はなれる
    const q = ((1.4 - pd) * Math.min(1, dt * 5)) / Math.max(0.05, pd);
    g.position.x += (px || 0.1) * q;
    g.position.z += pz * q;
  }
  if (pd < 3.2 && crowd < 3) {
    crowd++;
    g.rotation.y = Math.atan2(-px, -pz);
    g.position.y = townY();
    return;
  }
  if (!m.to) {
    if ((m.t -= dt) > 0) return void (g.position.y = townY());
    const i = m.k % RN,
      j = (m.k / RN) | 0,
      N_ = [];
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++) {
        const k = (j + b) * RN + i + a;
        if (
          (a || b) &&
          walkS.has(k) &&
          (pd > 7 || hyp(rpos(k)[0] + TOWN.x - P.pos.x, rpos(k)[1] + TOWN.z - P.pos.z) > 2.2) &&
          (!(a && b) || (walkS.has(j * RN + i + a) && walkS.has((j + b) * RN + i)))
        )
          N_.push([k, m.dir ? a * m.dir[0] + b * m.dir[1] : 0, a, b]);
      }
    if (!N_.length) return void ((m.k = null), (m.t = 2));
    // なるべく まっすぐ進む
    N_.sort((p, q) => q[1] - p[1] + (Math.random() - 0.5) * 2.4);
    const q = N_[0],
      [x, z] = rpos(q[0]);
    m.dir = [q[2], q[3]];
    m.k2 = q[0];
    m.to = [TOWN.x + x + (Math.random() - 0.5) * 0.9, TOWN.z + z + (Math.random() - 0.5) * 0.9];
  }
  const dx = m.to[0] - g.position.x,
    dz = m.to[1] - g.position.z,
    d = hyp(dx, dz),
    s = 1.5 * sp * dt;
  const w = ((Math.atan2(dx, dz) - g.rotation.y + Math.PI * 5) % TAU) - Math.PI;
  g.rotation.y += w * Math.min(1, dt * 7);
  if (d <= s) {
    m.k = m.k2;
    m.to = null;
    if (Math.random() < 0.13) m.t = 1.5 + Math.random() * 4;
  } else
    g.position.set(
      g.position.x + (dx / d) * s,
      townY() + Math.abs(Math.sin(t * 8 * sp + (m.sd || m.a || 0))) * 0.08,
      g.position.z + (dz / d) * s,
    );
}

// ---- 町を描く ---- 14mほどの区画ごとに まとめて、変わった区画だけ作りなおす
const TPL = {};
const tintOf = (b) => {
  const [, r, r2] = ROOFS[b.r % ROOFS.length],
    [, w, w2] = WCOL[b.w % WCOL.length],
    [, d, d2] = DCOL[(b.r + b.w) % DCOL.length];
  return { r, r2, w, w2, d, d2 };
};
// 建物・かざりの形のもと。[ふつう, 光るところ]
function tpl(b) {
  const k = DEC[b.k] ? b.k : TINT.has(b.k) ? `${b.k}_${b.r}_${b.w}` : b.k;
  if (TPL[k]) return TPL[k];
  const L = DEC[b.k] ? DEC[b.k][4]() : FAC[b.k][6](tintOf(b)),
    A = L.filter((g) => !g.lit),
    B = L.filter((g) => g.lit);
  return (TPL[k] = [merge(A), B.length ? merge(B) : null]);
}
const chunks = {};
let baseM = null,
  roadM = null,
  roadKey = null,
  tmv = []; // うごくところ（気球・メリーゴーランド・コースター）
function clearTown() {
  for (const k in chunks) for (const m of chunks[k].m) scene.remove(m), m.geometry.dispose();
  for (const k in chunks) delete chunks[k];
  for (const m of [...(baseM || []), roadM]) if (m) scene.remove(m), m.geometry.dispose();
  baseM = roadM = roadKey = null;
}
function drawTown(force) {
  const T_ = S.town,
    lift = te?.sel, // 持ちあげている物は、ここでは描かない
    items = S.make ? [...T_.b, ...T_.d].filter((q) => q != lift) : [],
    key = S.make ? items.map((b) => `${b.k}${b.x},${b.z},${b.a},${b.r},${b.w}`).join('|') + '#' + JSON.stringify(T_.g) : '';
  if (key === townKey && !force) return;
  townKey = key;
  for (const c of townCols.splice(0)) {
    const l = HASH.get(hkey(c.x, c.z));
    l?.splice(l.indexOf(c), 1);
  }
  shopKey = '';
  for (const m of tmv.splice(0)) scene.remove(m.m);
  if (!S.make) return clearTown();
  const Y = townY(),
    col = (x, z, r) => townCols.push(addCollider(TOWN.x + x, TOWN.z + z, r));
  if (!baseM) baseM = townBase();
  col(0, -2.2, 2.6);
  const by = {};
  for (const b of items) (by[`${Math.floor(b.x / 14)},${Math.floor(b.z / 14)}`] ??= []).push(b);
  for (const k of new Set([...Object.keys(chunks), ...Object.keys(by)])) {
    const L = by[k] || [],
      ck = L.map((b) => `${b.k}${b.x},${b.z},${b.a},${b.r},${b.w}`).join('|');
    if (chunks[k]?.key === ck) continue;
    if (chunks[k]) for (const m of chunks[k].m) scene.remove(m), m.geometry.dispose();
    delete chunks[k];
    if (!L.length) continue;
    const ms = [];
    for (const i of [0, 1]) {
      const G_ = L.map((b) => tpl(b)[i] && tpl(b)[i].clone().rotateY(b.a).translate(b.x, 0, b.z)).filter(Boolean);
      if (G_.length) ms.push(addProp(G_, TOWN.x, Y, TOWN.z, 0, 1, i ? glowMat : propMat));
    }
    chunks[k] = { key: ck, m: ms };
  }
  for (const b of items) {
    const c = Math.cos(b.a),
      s = Math.sin(b.a),
      put = ([x, z, r]) => col(b.x + x * c + z * s, b.z - x * s + z * c, r);
    if (DEC[b.k]) {
      if (DECB[b.k]) DECB[b.k].forEach(put);
      else if (DEC[b.k][2]) put([0, 0, DEC[b.k][2]]);
    } else {
      if (!FLAT.has(b.k))
        (WIDE[b.k] ? [-1, 0, 1].map((q) => [q * WIDE[b.k], 0, FOOT[b.k] * 0.5]) : [[0, 0, FOOT[b.k] * 0.82]]).forEach(put);
      if (b.k == 'merry') put([0, 0, 1.3]);
      if (TANI[b.k]) tmv.push(TANI[b.k](b, Y));
    }
  }
  for (const m of tmv) scene.add(m.m);
  drawRoads(Y);
  buildWalk();
  townGrass();
}
function drawRoads(Y) {
  const G_ = S.town.g,
    k = JSON.stringify(G_);
  if (k === roadKey) return;
  roadKey = k;
  if (roadM) scene.remove(roadM), roadM.geometry.dispose(), (roadM = null);
  const p = [],
    c = [],
    cc = {},
    quad = (x0, z0, x1, z1, y, q, s) => {
      const o = (cc[q] ??= C(q));
      p.push(x0, y, z0, x0, y, z1, x1, y, z0, x1, y, z0, x0, y, z1, x1, y, z1);
      for (let i = 0; i < 6; i++) c.push(o.r * s, o.g * s, o.b * s);
    };
  for (const key of Object.keys(G_)) {
    const n = +key,
      ty = G_[key],
      R = ROAD[ty],
      [x, z] = rpos(n),
      h = (n * 7919) % 97;
    quad(x - 1, z - 1, x + 1, z + 1, 0.04, R[2], 0.8);
    for (let i = 0; i < 4; i++) {
      const u = x - 1 + (i % 2),
        v = z - 1 + (i >> 1),
        g = ty == 1 || ty == 6 ? 0 : 0.045;
      quad(
        u + g,
        v + g,
        u + 1 - g,
        v + 1 - g,
        0.05,
        R[1][ty == 4 ? (((u + v) % 4) + 4) % 4 : (h + i * 3) % 4],
        0.94 + ((h * (i + 3)) % 11) * 0.012,
      );
    }
    // となりに道がない がわに、ふち石
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ])
      if (!(n + a + b * RN in G_)) {
        const w = 0.14;
        if (a) quad(x + (a > 0 ? 1 - w : -1), z - 1, x + (a > 0 ? 1 : -1 + w), z + 1, 0.075, R[2], 1);
        else quad(x - 1, z + (b > 0 ? 1 - w : -1), x + 1, z + (b > 0 ? 1 : -1 + w), 0.075, R[2], 1);
      }
  }
  if (!p.length) return;
  const g = new T.BufferGeometry(),
    nn = new Float32Array(p.length);
  for (let i = 1; i < nn.length; i += 3) nn[i] = 1;
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.BufferAttribute(nn, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  roadM = new T.Mesh(g, M_('#ffffff', { v: 1, r: 0.9 }));
  roadM.position.set(TOWN.x, Y, TOWN.z);
  roadM.receiveShadow = true;
  scene.add(roadM);
}
// 建物や道の下の草を 生えなくする
function townGrass() {
  const t = U.data.value,
    d = t.image.data,
    hf = T.DataUtils.toHalfFloat,
    i0 = Math.floor((TOWN.x - TOWNR + HALF) / CELL),
    i1 = Math.ceil((TOWN.x + TOWNR + HALF) / CELL),
    j0 = Math.floor((TOWN.z - TOWNR + HALF) / CELL),
    j1 = Math.ceil((TOWN.z + TOWNR + HALF) / CELL);
  let ch = 0;
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const k = j * M + i,
        x = i * CELL - HALF - TOWN.x,
        z = j * CELL - HALF - TOWN.z;
      let no = 0;
      for (let a = -1; a < 2 && !no; a++) for (let b = -1; b < 2; b++) if (rkey(x + a * 1.2, z + b * 1.2) in S.town.g) no = 1;
      no ||= S.town.b.some((b) => hyp(b.x - x, b.z - z) < FOOT[b.k] + 0.8);
      const g = hf(no ? 0 : GRASS[k]),
        f = hf(no ? 0 : FLOWER[k]);
      if (d[k * 4 + 1] != g || d[k * 4 + 2] != f) (d[k * 4 + 1] = g), (d[k * 4 + 2] = f), (ch = 1);
    }
  if (ch) t.needsUpdate = true;
}
// ---- うごく施設 ----
const horseP = (c) => [
  part(sph(0.42, 14, 10), { c: '#fffaf4', t: '#ffffff', p: [0, 0, 0], s: [0.75, 0.8, 1.4] }),
  part(cyl(0.16, 0.24, 0.6, 10), { c: '#fffaf4', p: [0, 0.38, 0.5], r: [0.5, 0, 0] }),
  part(sph(0.21, 12, 9), { c: '#fffaf4', p: [0, 0.68, 0.76], s: [0.8, 0.85, 1.4] }),
  part(box(0.1, 0.55, 0.2), { c, p: [0, 0.55, 0.36], r: [0.5, 0, 0] }),
  part(cone(0.12, 0.6, 7), { c, p: [0, 0.05, -0.75], r: [-2.2, 0, 0] }),
  part(box(0.62, 0.1, 0.5), { c, p: [0, 0.32, 0] }),
  ...LR((s) =>
    [0.32, -0.32].map((z) =>
      part(cyl(0.07, 0.06, 0.6, 6), { c: '#fffaf4', p: [s * 0.18, -0.48, z], r: [z > 0 ? -0.5 : 0.4, 0, 0] }),
    ),
  ),
  ...LR((s) => part(sph(0.04, 6, 5), { c: '#1f1a2b', p: [s * 0.15, 0.74, 0.85] })),
  part(cyl(0.04, 0.04, 4, 6), { c: '#ffd34d', p: [0, 0.7, 0] }),
];
const merryTop = () => [
  part(cone(4.7, 2, 16), { c: '#ff6f91', t: '#ffe0ea', p: [0, 6.1, 0] }),
  part(cyl(4.7, 4.7, 0.6, 16), { c: '#ffd34d', t: '#fff0a8', p: [0, 4.9, 0] }),
  ...range(16).map((i) =>
    litPart(sph(0.17, 8, 6), {
      c: i % 2 ? '#fff6c0' : '#ff9cd0',
      k: 1.5,
      p: [Math.cos(i * 0.3927) * 4.72, 4.9, Math.sin(i * 0.3927) * 4.72],
    }),
  ),
  part(star(0.6, 0.24), { c: '#ffd34d', k: 1.2, p: [0, 7.6, 0] }),
];
const balloonP = () => [
  part(new T.SphereGeometry(2.6, 28, 16), { c: '#ff7a9c', t: '#ffd0dc', p: [0, 5.6, 0], s: [1, 1.12, 1] }),
  ...range(5).map((k) =>
    part(new T.SphereGeometry(2.64, 6, 16, k * 1.257, 0.6283), { c: '#fffaf0', p: [0, 5.6, 0], s: [1, 1.12, 1] }),
  ),
  part(cyl(0.75, 0.6, 0.9, 14), { c: '#a8754f', t: '#e0b080', p: [0, 0.8, 0] }),
  ...range(4).map((k) =>
    part(cyl(0.03, 0.03, 2.2, 4), { c: '#7a5a4a', p: [Math.cos(k * 1.571) * 0.68, 2.2, Math.sin(k * 1.571) * 0.68] }),
  ),
];
const carP = () =>
  range(3).flatMap((i) => [
    part(box(0.9, 0.5, 1), { c: ['#ff5f7a', '#ffd34d', '#4a9fd0'][i], t: '#ffffff', p: [0, 0.35, -i * 1.15] }),
    part(box(0.7, 0.3, 0.6), { c: '#3a2a3a', p: [0, 0.55, -i * 1.15] }),
    ...(i ? [] : [part(sph(0.4, 12, 8), { c: '#ff5f7a', t: '#ffb8c4', p: [0, 0.38, 0.5], s: [1.1, 0.7, 0.9] })]),
  ]);
const aniG = {};
const TANI = {
  kikyu(b, Y) {
    const m = new T.Mesh((aniG.k ??= merge(balloonP())), propMat);
    m.castShadow = true;
    return {
      b,
      m,
      f: (t) => (
        m.scale.setScalar(P.ride?.bal || balAt ? 0.001 : 1), // 飛んでいるあいだは、のりばに いない
        m.position.set(TOWN.x + b.x, Y + 0.3 + Math.abs(Math.sin(t * 0.5 + b.x)) * 1.1, TOWN.z + b.z),
        (m.rotation.y = t * 0.12)
      ),
    };
  },
  merry(b, Y) {
    const m = new T.Group(),
      top = new T.Mesh((aniG.t ??= merge(merryTop())), propMat);
    top.castShadow = true;
    m.add(top);
    m.h = range(8).map((i) => {
      const h = new T.Mesh((aniG['h' + (i % 4)] ??= merge(horseP(['#ff6f91', '#4a9fd0', '#ffb347', '#8d6fd1'][i % 4]))), propMat);
      m.add(h);
      return h;
    });
    m.position.set(TOWN.x + b.x, Y, TOWN.z + b.z);
    return {
      b,
      m,
      f: (t) => {
        m.rotation.y = b.a - t * 0.45; // 木馬の むいているほうへ
        m.h.forEach((h, i) => {
          const a = i * 0.7854,
            R = i % 2 ? 3.4 : 2.3;
          h.position.set(Math.cos(a) * R, 1.75 + Math.sin(t * 1.8 + i * 1.7) * 0.4, Math.sin(a) * R);
          h.rotation.y = -a;
        });
      },
    };
  },
  coast(b, Y) {
    const m = new T.Mesh((aniG.c ??= merge(carP())), propMat);
    m.castShadow = true;
    m.c = aniG.cv ??= coastC();
    m.len = m.c.getLength();
    m.u = m.u || 0;
    return { b, m, f: (t, dt) => coastRun(m, b, Y, dt) };
  },
};
const _cq = new T.Vector3();
function coastRun(m, b, Y, dt) {
  const p = m.c.getPointAt(m.u);
  m.u = (m.u + (dt * clamp(3.4 + (11 - p.y) * 1.05, 3.5, 14)) / m.len) % 1;
  const q = m.c.getPointAt(m.u),
    c = Math.cos(b.a),
    s = Math.sin(b.a),
    w = (v) => _cq.set(TOWN.x + b.x + v.x * c + v.z * s, Y + v.y + 0.05, TOWN.z + b.z - v.x * s + v.z * c);
  m.position.copy(w(q));
  m.lookAt(w(m.c.getPointAt((m.u + 0.015) % 1)));
}
const tw_seat = (dt, x, y, z, yaw, dance) => {
  P.pos.set(x, y, z);
  P.vel.set(0, 0, 0);
  P.yaw = yaw;
  P.swim = false;
  hero.g.position.copy(P.pos);
  hero.g.rotation.y = yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: 0, dance });
};
function rideT(text, f) {
  if (P.mt) mountOff();
  P.ride = { tw: f, t: 0, from: P.pos.clone() };
  $('#hud').hidden = true;
  toast(text);
}
function rideOff(text) {
  const r = P.ride;
  P.ride = null;
  $('#hud').hidden = false;
  P.pos.copy(r.from);
  hero.g.rotation.x = 0;
  petSnap();
  if (P2.on) p2snap();
  toast(text);
}
function rideMerry() {
  const q = tmv.find((m) => m.b.k == 'merry');
  if (!q) return;
  rideT('メリーゴーランド、しゅっぱーつ！', (dt) => {
    P.ride.t += dt;
    const p = q.m.h[1].getWorldPosition(V3());
    tw_seat(dt, p.x, p.y + 0.28, p.z, q.m.rotation.y + q.m.h[1].rotation.y, Math.sin(P.ride.t * 0.7) > 0.7);
    if (P.ride.t > 16) rideOff('くるくる、たのしかった！');
  });
}
function rideCoast() {
  const q = tmv.find((m) => m.b.k == 'coast');
  if (!q) return;
  q.m.u = 0.06;
  let lap = 0,
    old = 0.06;
  rideT('ジェットコースター、しゅっぱーつ！', (dt) => {
    P.ride.t += dt;
    const p = q.m.position,
      d = V3(0, 0, 1).applyQuaternion(q.m.quaternion),
      yaw = Math.atan2(d.x, d.z);
    tw_seat(dt, p.x, p.y + 0.42, p.z, yaw, d.y < -0.25);
    const w = ((yaw + Math.PI - Cam.yaw + Math.PI * 5) % TAU) - Math.PI;
    Cam.yaw += w * Math.min(1, dt * 2.2);
    if (d.y < -0.35 && Math.random() < dt * 14) puff(V3(p.x, p.y + 0.8, p.z), 2, ['#fff', '#ffe27a', '#ff9cc0'], { s: 2, vy: 2 });
    if (d.y < -0.3 && !P.ride.scr) (P.ride.scr = 1), Snd.play('win'), toast('きゃーーー！');
    if (d.y > 0) P.ride.scr = 0;
    if (q.m.u < old - 0.5) lap++;
    old = q.m.u;
    if (lap >= 2 && q.m.u > 0.05) rideOff('はあ、はあ……もういっかい！');
  });
}
// ---- 場所のたしかめ ----
const townFoot = (k) => (DEC[k] ? DEC[k][3] : FOOT[k]);
// 置けないときは、そのわけを返す
function noFit(k, x, z, self) {
  const dec = !!DEC[k],
    r = townFoot(k),
    l = hyp(x, z);
  if (l > TOWNR - 1 - r * 0.8) return '町の外には 置けないよ';
  if (dec ? hyp(x, z + 2) < 4.4 + r * 0.5 : l < 9.2 + r * 0.8) return 'ここは お店と 広場だよ';
  if (hyp(x - 6, z - 2.5) < 1.6 + r || hyp(x - 5, z + 11) < 1.2 + r || hyp(x + 9, z + 8) < 1.4 + r)
    return 'けいじばんや トマの 前は あけておこう';
  if (!dec && z < 0 && Math.abs(x) < r * 0.8 + 1.4) return '入口の道は ふさげないよ';
  for (const b of S.town.b)
    if (b != self && hyp(b.x - x, b.z - z) < (FOOT[b.k] + r) * (dec ? (FLAT.has(b.k) ? 0.98 : 0.92) : 0.9))
      return `「${FAC[b.k][0]}」に ぶつかるよ`;
  for (const d of S.town.d)
    if (d != self && hyp(d.x - x, d.z - z) < (DEC[d.k][3] + r) * (dec ? 0.55 : 0.88)) return `「${DEC[d.k][0]}」に ぶつかるよ`;
  return '';
}
function nearSpot(k, x, z) {
  for (let r = 0; r < 70; r += 1.5)
    for (let i = 0, n = Math.max(1, Math.round(r * 2.4)); i < n; i++) {
      const u = Math.round(x + Math.cos((i / n) * TAU) * r),
        v = Math.round(z + Math.sin((i / n) * TAU) * r);
      if (!noFit(k, u, v)) return [u, v];
    }
  return null;
}
const face0 = (x, z) => (Math.round(Math.atan2(-x, -z) / (Math.PI / 8)) * Math.PI) / 8; // 広場のほうを向く

// ---- まちづくりモード ---- 上から見て、指でうごかす
let te = null;
const TETAB = { home: 'おうち', fac: 'しせつ', dec: 'かざり', road: '道' };
function startTed(k) {
  if (te || !S.make || P.ride) return;
  if (P.mt) mountOff();
  closePanel();
  resetInput();
  P.ride = { tw: stepTed, from: P.pos.clone(), ted: 1 };
  te = {
    x: 0,
    z: 6,
    d: VW < VH ? 78 : 58,
    yaw: 0,
    tab: 'home',
    road: null,
    wide: 0,
    undo: [],
    pt: {},
    gh: null,
    sel: null,
    time: S.time,
    new: 0,
  };
  S.time = 0.2;
  $('#hud').hidden = true;
  $('#ted').hidden = false;
  te.ring = new T.Mesh(
    new T.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.95, depthTest: false }),
  );
  te.ring.renderOrder = 5;
  te.ring.visible = false;
  te.edge = new T.Mesh(
    new T.RingGeometry(TOWNR - 1.3, TOWNR - 0.7, 90).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.65 }),
  );
  te.edge.position.set(TOWN.x, townY() + 0.12, TOWN.z);
  scene.add(te.ring, te.edge);
  teUI();
  if (k) teNew(k);
}
function endTed() {
  if (!te) return;
  teDrop();
  const r = P.ride;
  S.time = te.time;
  for (const m of [te.ring, te.edge]) scene.remove(m), m.geometry.dispose(), m.material.dispose();
  te = null;
  P.ride = null;
  $('#ted').hidden = true;
  $('#hud').hidden = false;
  P.pos.copy(r.from);
  // 立っていた所に建物ができたら、広場へ
  const x = P.pos.x - TOWN.x,
    z = P.pos.z - TOWN.z;
  if (S.town.b.some((b) => hyp(b.x - x, b.z - z) < FOOT[b.k] + 0.6) || S.town.d.some((d) => hyp(d.x - x, d.z - z) < DEC[d.k][3]))
    P.pos.set(TOWN.x + 1, townY() + 0.1, TOWN.z + 7);
  drawTown(1);
  petSnap();
  if (P2.on) p2snap();
  stepCam(0, 1);
  save(1);
  hud();
}
function stepTed(dt, t) {
  P.vel.set(0, 0, 0);
  P.pos.copy(P.ride.from);
  hero.g.position.copy(P.pos);
  hero.animate(dt, { speed: 0 });
  U.hero.value.set(TOWN.x + te.x, 60, TOWN.z + te.z);
  const G_ = te.gh;
  te.ring.visible = !!G_;
  if (G_) {
    const Y = townY();
    G_.m.position.set(TOWN.x + G_.x, Y + 0.25 + Math.abs(Math.sin(t * 3)) * 0.12, TOWN.z + G_.z);
    G_.m.rotation.y = G_.a;
    te.ring.position.set(TOWN.x + G_.x, Y + 0.14, TOWN.z + G_.z);
    te.ring.scale.setScalar(townFoot(G_.k));
    te.ring.material.color.set(G_.no ? '#ff3a4a' : '#ffffff');
  }
  if (thumbQ.length) stepThumb();
}
// カメラ（stepCam から呼ばれる）
function tedCam() {
  const Y = townY(),
    p = 0.98,
    c = Math.cos(p) * te.d,
    x = TOWN.x + te.x + Math.sin(te.yaw) * te.d * 0.09, // 下の道具だなに かくれないよう、少し上に見せる
    z = TOWN.z + te.z + Math.cos(te.yaw) * te.d * 0.09;
  cam.position.set(x + Math.sin(te.yaw) * c, Y + Math.sin(p) * te.d, z + Math.cos(te.yaw) * c);
  cam.lookAt(x, Y, z);
  cam.updateMatrixWorld();
  Cam.at.set(x, Y, z);
}
// 影を、見ている所に合わせる（stepEarth から呼ばれる）
function tedLight() {
  const x = Math.round(TOWN.x + te.x),
    z = Math.round(TOWN.z + te.z),
    d = V3().copy(sun.position).sub(sun.target.position);
  sun.target.position.set(x, townY(), z);
  sun.position.copy(sun.target.position).add(d);
  sun.target.updateMatrixWorld();
  sky.position.copy(cam.position);
}
const teRay = (x, y) => {
  const v = V3((x / VW) * 2 - 1, 1 - (y / VH) * 2, 0.5)
    .unproject(cam)
    .sub(cam.position);
  const k = (townY() - cam.position.y) / Math.min(-0.01, v.y);
  return [cam.position.x + v.x * k - TOWN.x, cam.position.z + v.z * k - TOWN.z];
};
// 指の下にある物。背の高い建物は、上のほうをさわっても えらべる
function tePick(x, y) {
  let best = null,
    bd = 1e9;
  for (const b of [...S.town.d, ...S.town.b]) {
    if (b == te.sel) continue;
    const dec = !!DEC[b.k],
      g = tpl(b)[0];
    if (!g.boundingBox) g.computeBoundingBox();
    const h = Math.max(0.6, g.boundingBox.max.y),
      r = Math.max(dec ? 0.9 : 0, townFoot(b.k) * 0.85);
    for (let i = 0; i <= 4; i++) {
      _v.set(TOWN.x + b.x, townY() + h * 0.9 * (i / 4), TOWN.z + b.z).project(cam);
      const sx = (_v.x * 0.5 + 0.5) * VW,
        sy = (0.5 - _v.y * 0.5) * VH,
        pr = ((r * (dec ? 1.1 : 1 - i * 0.12)) / te.d) * VH * 1.05,
        d = hyp(sx - x, sy - y) / Math.max(pr, 16);
      if (d < 1 && d + (dec ? -0.15 : 0) < bd) (bd = d + (dec ? -0.15 : 0)), (best = b);
    }
  }
  return best;
}
const ghMesh = (q) => {
  const m = new T.Group(),
    [a, b] = tpl(q);
  m.add(new T.Mesh(a, propMat));
  if (b) m.add(new T.Mesh(b, glowMat));
  if (q.k == 'wheel' || TANI[q.k]) m.add(new T.Mesh((aniG['x' + q.k] ??= merge(aniStill(q.k))), propMat));
  m.traverse((o) => (o.castShadow = true));
  return m;
};
const aniStill = (k) =>
  k == 'wheel'
    ? [
        part(tor(6.2, 0.2, 8, 40), { c: '#ff8fb5', p: [0, 7.4, 0] }),
        ...range(12).map((i) =>
          part(sph(0.8, 10, 8), { c: BLOOM[i % 6], p: [Math.sin(i * 0.5236) * 6.2, 7.4 + Math.cos(i * 0.5236) * 6.2, 0] }),
        ),
      ]
    : k == 'merry'
      ? [
          ...merryTop(),
          ...range(8).flatMap((i) =>
            horseP(['#ff6f91', '#4a9fd0', '#ffb347', '#8d6fd1'][i % 4]).map((g) =>
              g
                .rotateY(-i * 0.7854)
                .translate(Math.cos(i * 0.7854) * (i % 2 ? 3.4 : 2.3), 1.75, Math.sin(i * 0.7854) * (i % 2 ? 3.4 : 2.3)),
            ),
          ),
        ]
      : k == 'kikyu'
        ? balloonP().map((g) => g.translate(0, 0.5, 0))
        : carP().map((g) => g.rotateY(1.6).translate(0, 1.4, 6.5));
function teGhost(q, no) {
  if (te.gh) scene.remove(te.gh.m);
  te.gh = q && { ...q, m: ghMesh(q) };
  if (q) scene.add(te.gh.m), teCheck();
  te.road = null;
  teUI();
}
function teCheck() {
  const g = te.gh,
    o = g.no;
  g.no = noFit(g.k, g.x, g.z, te.sel);
  if (o !== g.no) teState();
}
const decCost = (k) => (skill('deco') ? Math.ceil(DEC[k][1] / 2) : DEC[k][1]);
const affordable = (k) => (DEC[k] ? S.pearls >= decCost(k) : canBuild(k));
function teNew(k, at) {
  teDrop();
  const dec = !!DEC[k];
  if (dec ? S.town.d.length >= LIM.d : S.town.b.length >= LIM.b) return toast('これ以上は 置けないよ');
  if (!dec && UNIQ.has(k) && hasFac(k)) return toast('この施設は 1つだけだよ');
  if (!affordable(k)) return toast('しんじゅか 素材が たりないよ'), Snd.play('no');
  const [x, z] =
    at && !noFit(k, ...at) ? at : nearSpot(k, Math.round(te.x), Math.round(te.z)) || [Math.round(te.x), Math.round(te.z)];
  te.new = 1;
  if (hyp(x - te.x, z - te.z) > te.d * 0.3) (te.x = x), (te.z = z);
  Snd.play('ui');
  teGhost({ k, x, z, a: at ? at[2] : dec ? 0 : face0(x, z), r: (S.town.b.length * 5 + 1) % 6, w: (S.town.b.length * 3) % 7 });
}
// 持っている物を、もとにもどす（新しい物なら、やめる）
function teDrop() {
  if (!te.gh) return;
  scene.remove(te.gh.m);
  te.gh = te.sel = null;
  te.new = 0;
  drawTown();
  teUI();
}
const snapT = () => ({
  b: JSON.stringify(S.town.b),
  d: JSON.stringify(S.town.d),
  g: JSON.stringify(S.town.g),
  f: [...S.town.f],
  p: 0,
  m: {},
});
const pushU = (u) => (te.undo.push(u), te.undo.length > 30 && te.undo.shift());
function teOK() {
  const g = te.gh;
  if (!g) return;
  if (g.no) return toast(g.no), Snd.play('no');
  const dec = !!DEC[g.k],
    u = snapT(),
    v = { x: g.x, z: g.z, a: +g.a.toFixed(4) };
  if (!dec) (v.r = g.r), (v.w = g.w);
  if (te.new) {
    if (!affordable(g.k)) return toast('しんじゅか 素材が たりないよ'), Snd.play('no');
    const [p, m] = dec ? [decCost(g.k), {}] : facCost(g.k);
    S.pearls -= p;
    for (const [q, n] of Object.entries(m)) S.mat[q] -= n;
    u.p = p;
    u.m = m;
    (dec ? S.town.d : S.town.b).push({ k: g.k, ...v });
    pushU(u);
    const at = V3(TOWN.x + g.x, townY() + 1, TOWN.z + g.z);
    puff(at, dec ? 14 : 60, ['#fff', '#ffe27a', '#ffb8d8', '#8be8ff'], { s: dec ? 3 : 7, vy: dec ? 3 : 7, l: 1.4 });
    Snd.play(dec ? 'got' : 'win');
    if (!dec)
      toast(`「${FAC[g.k][0]}」が できた！${CAPS[g.k] ? ` あと ${vacancy()}人 すめるよ` : ''}`), (folkT = Math.min(folkT, 6));
    const a = g.a,
      k = g.k,
      st = dec && DEC[k][5];
    teDrop();
    if (townRank() > (S.town.top || 0)) (te.undo = []), rankUp();
    // かざりは、となりへ つづけて置ける
    else if (st && affordable(k)) {
      const o = [g.x + Math.cos(a) * st, g.z - Math.sin(a) * st, a].map((n, i) => (i < 2 ? Math.round(n * 2) / 2 : n));
      if (!noFit(k, o[0], o[1])) teNew(k, o);
    }
  } else {
    Object.assign(te.sel, v);
    pushU(u);
    Snd.play('got');
    teDrop();
  }
  save(1);
}
function teDel() {
  const b = te.sel;
  if (!b) return teDrop();
  const u = snapT();
  if (CAPS[b.k] && Object.keys(S.town.r).length > homesCap() - CAPS[b.k] - (skill('home') ? 1 : 0))
    return toast('とくぎを もつ住人が すんでいるので、こわせないよ'), Snd.play('no');
  if (!te.sure && !DEC[b.k]) return (te.sure = 1), teState();
  const L = DEC[b.k] ? S.town.d : S.town.b;
  L.splice(L.indexOf(b), 1);
  if (DEC[b.k]) (u.p = -Math.floor(decCost(b.k) / 2)), (S.pearls -= u.p);
  else
    for (const [m, n] of Object.entries(FAC[b.k][2])) {
      const h = skill('thrift') ? facCost(b.k)[1][m] : Math.floor(n / 2);
      if (h) addMat(m, h), (u.m[m] = -h);
    }
  const n0 = S.town.f.length;
  squeeze();
  if (S.town.f.length < n0) toast(`${n0 - S.town.f.length}人が となり町へ ひっこした`);
  pushU(u);
  Snd.play('ui');
  teDrop();
  save(1);
}
function teUndo() {
  teDrop();
  const u = te.undo.pop();
  if (!u) return;
  S.town.b = JSON.parse(u.b);
  S.town.d = JSON.parse(u.d);
  S.town.g = JSON.parse(u.g);
  S.town.f = u.f;
  S.pearls = Math.max(0, S.pearls + u.p);
  for (const [m, n] of Object.entries(u.m)) addMat(m, n);
  Snd.play('ui');
  drawTown();
  save(1);
  teUI();
}
// 道をぬる
function tePaint(x, z) {
  if (te.road == null) return;
  const L = te.wide
    ? [
        [0, 0],
        [2, 0],
        [0, 2],
        [2, 2],
      ]
    : [[0, 0]];
  let ch = 0;
  for (const [a, b] of L) {
    const k = rkey(x + a, z + b);
    if (k < 0) continue;
    if (te.road < 0) k in S.town.g && (delete S.town.g[k], (ch = 1));
    else if (S.town.g[k] !== te.road) {
      const [u, v] = rpos(k);
      if (hyp(u, v) < 8.6) continue; // 広場
      if (!(k in S.town.g) && Object.keys(S.town.g).length >= LIM.g) return toast('道は これ以上 しけないよ');
      S.town.g[k] = te.road;
      ch = 1;
    }
  }
  if (ch) drawRoads(townY()), tick % 3 || Snd.play('step');
}
function teBind() {
  const a = $('#tep');
  $('#teu').onclick = teUndo;
  $('#tex').onclick = endTed;
  $('#tev').onclick = () => ((te.yaw += Math.PI / 4), Snd.play('ui'));
  a.addEventListener('pointerdown', (e) => {
    if (!te) return;
    a.setPointerCapture?.(e.pointerId);
    const x = e.clientX,
      y = e.clientY,
      q = (te.pt[e.pointerId] = { x, y, x0: x, y0: y, t: performance.now() });
    te.pinch = 0;
    if (Object.keys(te.pt).length > 1) {
      if (te.pu) pushU(te.pu), (te.pu = null);
      for (const k in te.pt) te.pt[k].m = 'pan';
      return;
    }
    const p = teRay(x, y);
    q.p = p;
    if (te.road != null) (q.m = 'road'), (te.pu = snapT()), tePaint(...p), (q.l = p);
    else if (te.gh && (hyp(p[0] - te.gh.x, p[1] - te.gh.z) < townFoot(te.gh.k) + 1.6 || tw_onGhost(x, y)))
      (q.m = 'mv'), (q.o = [te.gh.x - p[0], te.gh.z - p[1]]);
    else q.m = 'pan';
  });
  a.addEventListener('pointermove', (e) => {
    const q = te?.pt[e.pointerId];
    if (!q) return;
    const ks = Object.keys(te.pt);
    q.x = e.clientX;
    q.y = e.clientY;
    if (ks.length > 1) {
      const [u, v] = ks.map((k) => te.pt[k]),
        d = hyp(u.x - v.x, u.y - v.y);
      if (te.pinch) te.d = clamp((te.d * te.pinch) / d, 16, 125);
      te.pinch = d;
      return;
    }
    const p = teRay(q.x, q.y);
    if (q.m == 'road') {
      const n = Math.max(1, Math.ceil(hyp(p[0] - q.l[0], p[1] - q.l[1])));
      for (let i = 1; i <= n; i++) tePaint(lerp(q.l[0], p[0], i / n), lerp(q.l[1], p[1], i / n));
      q.l = p;
    } else if (q.m == 'mv' && te.gh) {
      const s = DEC[te.gh.k] ? 2 : 1;
      te.gh.x = clamp(Math.round((p[0] + q.o[0]) * s) / s, -TOWNR, TOWNR);
      te.gh.z = clamp(Math.round((p[1] + q.o[1]) * s) / s, -TOWNR, TOWNR);
      te.sure = 0;
      teCheck();
    } else if (q.p) {
      te.x = clamp(te.x + q.p[0] - p[0], -TOWNR, TOWNR);
      te.z = clamp(te.z + q.p[1] - p[1], -TOWNR, TOWNR);
      tedCam();
    }
  });
  const up = (e) => {
    const q = te?.pt[e.pointerId];
    if (!q) return;
    delete te.pt[e.pointerId];
    te.pinch = 0;
    for (const k in te.pt) (te.pt[k].p = teRay(te.pt[k].x, te.pt[k].y)), (te.pt[k].m = 'pan');
    if (te.pu) {
      if (te.pu.g != JSON.stringify(S.town.g)) pushU(te.pu), drawTown(), save(1), teState();
      te.pu = null;
      return;
    }
    if (q.m == 'pan' && e.type == 'pointerup' && performance.now() - q.t < 400 && hyp(q.x - q.x0, q.y - q.y0) < 10)
      teTap(q.x, q.y);
  };
  a.addEventListener('pointerup', up);
  a.addEventListener('pointercancel', up);
  a.addEventListener(
    'wheel',
    (e) => (e.preventDefault(), te && (te.d = clamp(te.d * (1 + Math.sign(e.deltaY) * 0.1), 16, 125))),
    { passive: false },
  );
  a.addEventListener('contextmenu', (e) => e.preventDefault());
}
const tw_onGhost = (x, y) => {
  const g = te.gh,
    b = tpl(g)[0];
  if (!b.boundingBox) b.computeBoundingBox();
  for (let i = 0; i <= 3; i++) {
    _v.set(TOWN.x + g.x, townY() + (b.boundingBox.max.y * i) / 3, TOWN.z + g.z).project(cam);
    if (hyp((_v.x * 0.5 + 0.5) * VW - x, (0.5 - _v.y * 0.5) * VH - y) < Math.max(26, (townFoot(g.k) / te.d) * VH * 0.9))
      return true;
  }
  return false;
};
function teTap(x, y) {
  const b = tePick(x, y);
  if (te.gh && !b) {
    // 何もない所をさわったら、そこへ うごかす
    const p = teRay(x, y),
      s = DEC[te.gh.k] ? 2 : 1;
    te.gh.x = clamp(Math.round(p[0] * s) / s, -TOWNR, TOWNR);
    te.gh.z = clamp(Math.round(p[1] * s) / s, -TOWNR, TOWNR);
    return teCheck();
  }
  if (!b || te.new) return;
  teDrop();
  te.sel = b;
  te.sure = 0;
  Snd.play('ui');
  drawTown();
  teGhost({ r: 0, w: 0, ...b });
}
function teTurn(s = 1) {
  if (!te.gh) return;
  te.gh.a += (s * Math.PI) / 8;
  Snd.play('ui');
}
function teTint(k) {
  const g = te.gh;
  if (!g || !TINT.has(g.k)) return;
  g[k] = (g[k] + 1) % (k == 'r' ? ROOFS : WCOL).length;
  Snd.play('ui');
  const { m, no, ...q } = g;
  teGhost(q);
}
function teKey(c) {
  if (c == 'KeyR') teTurn();
  else if (c == 'KeyC') teTint('r');
  else if (c == 'KeyV') teTint('w');
  else if (c == 'Enter' || c == 'Space' || c == 'KeyE') teOK();
  else if (c == 'KeyZ') teUndo();
  else if (c == 'KeyQ') te.yaw += Math.PI / 4;
  else if (c == 'Delete' || c == 'Backspace' || c == 'KeyX') te.gh && !te.new && teDel();
  else if (c == 'Escape') te.gh ? teDrop() : te.road != null ? ((te.road = null), teUI()) : endTed();
}
const costT = (k) => {
  const [p, m] = DEC[k] ? [decCost(k), {}] : facCost(k);
  return `<small class="nd"><span class="${S.pearls >= p ? '' : 'ng'}">しんじゅ ${p}</span>${needMat(m)}</small>`;
};
function teState() {
  $('#teh').innerHTML =
    `<b>しんじゅ ${S.pearls}</b><span>にぎわい ${townScore()}</span><span>住人 ${popN()} / ${homesCap()}人</span>`;
  $('#teu').disabled = !te.undo.length;
  const g = te.gh,
    m = $('#tem');
  m.textContent = g
    ? g.no || (te.new ? 'ゆびで うごかして、「ここに 建てる」' : 'ゆびで うごかせるよ')
    : te.road != null
      ? te.road < 0
        ? 'なぞると 道が きえるよ'
        : 'なぞると 道が しけるよ。2本ゆびで 画面を うごかせる'
      : 'さわると えらべる。ゆび1本で うごかす、2本で 大きさ';
  m.classList.toggle('bad', !!g?.no);
  const ok = $('#teb [data-e=ok]');
  if (ok) ok.disabled = !!g?.no;
  const del = $('#teb [data-e=del]');
  if (del) del.textContent = te.sure ? 'もういちど' : DEC[g?.k] ? 'しまう' : 'こわす';
}
function teUI() {
  const b = $('#teb'),
    g = te.gh,
    old = $('#teb .tcs')?.scrollLeft || 0,
    same = te.shown == te.tab && !g;
  let h;
  if (g) {
    const f = DEC[g.k] || FAC[g.k],
      tint = TINT.has(g.k);
    h = `<div class="tact"><p><b>${f[0]}</b>${te.new ? costT(g.k) : `<small>${DEC[g.k] ? '' : f[5]}</small>`}</p><div>
      <button data-e="l">↺ まわす</button><button data-e="r">まわす ↻</button>${tint ? '<button data-e="cr">やねの色</button><button data-e="cw">かべの色</button>' : ''}${te.new ? '' : '<button data-e="del">こわす</button>'}<button data-e="no">やめる</button><button class="go" data-e="ok">${te.new ? 'ここに 建てる' : 'きめる'}</button></div></div>`;
  } else {
    const rk = townRank(),
      card = (k) => {
        const f = FAC[k] || DEC[k],
          lk = FAC[k] && rk < f[4],
          one = FAC[k] && UNIQ.has(k) && hasFac(k);
        return `<button class="tcd" data-k="${k}" ${lk || one || !affordable(k) ? 'aria-disabled="true"' : ''}><canvas data-y="f_${k}" width="160" height="160"></canvas><b>${f[0]}</b>${CAPS[k] ? `<em>${CAPS[k]}人</em>` : ''}${lk ? `<small>「${RANKS[f[4]][0]}」から</small>` : one ? '<small>できた</small>' : costT(k)}</button>`;
      };
    h = `<div class="ttb">${Object.entries(TETAB)
      .map(([k, n]) => `<button data-tb="${k}" aria-pressed="${te.tab == k}">${n}</button>`)
      .join('')}</div><div class="tcs">${
      te.tab == 'road'
        ? ROAD.map(
            (r, i) =>
              `<button class="tcd rd" data-rd="${i}" aria-pressed="${te.road === i}"><i style="background:conic-gradient(${r[1].map((c, j) => `${c} ${j * 90}deg ${j * 90 + 90}deg`).join(',')});background-size:26px 26px;border-color:${r[2]}"></i><b>${r[0]}</b></button>`,
          ).join('') +
          `<button class="tcd rd" data-rd="-1" aria-pressed="${te.road === -1}"><i class="er">✕</i><b>道を けす</b></button><button class="tcd rd" data-wd="1" aria-pressed="${!!te.wide}"><i class="er">${te.wide ? '太' : '細'}</i><b>ふとさ</b></button>`
        : te.tab == 'dec'
          ? Object.keys(DEC).map(card).join('')
          : Object.keys(FAC)
              .filter((k) => !!CAPS[k] == (te.tab == 'home'))
              .sort((p, q) => FAC[p][4] - FAC[q][4] || FAC[p][1] - FAC[q][1])
              .map(card)
              .join('')
    }</div>`;
  }
  b.innerHTML = h;
  te.shown = g ? te.shown : te.tab;
  if (same) $('#teb .tcs').scrollLeft = old;
  else if (!g && te.sl) ($('#teb .tcs').scrollLeft = te.sl), (te.sl = 0);
  thumbQ = [...b.querySelectorAll('[data-y]')];
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(Object.values(e.dataset)[0])));
  on('[data-tb]', (k) => ((te.tab = k), (te.road = k == 'road' ? 0 : null), Snd.play('ui'), teUI()));
  on('[data-k]', (k) => {
    const f = FAC[k];
    if (f && townRank() < f[4]) return toast(`町が「${RANKS[f[4]][0]}」になると 建てられるよ`), Snd.play('no');
    te.sl = $('#teb .tcs').scrollLeft;
    teNew(k);
  });
  on('[data-rd]', (k) => ((te.road = te.road === +k ? null : +k), Snd.play('ui'), teUI()));
  on('[data-wd]', () => ((te.wide = !te.wide), Snd.play('ui'), teUI()));
  on('[data-e]', (k) =>
    ({ l: () => teTurn(-1), r: () => teTurn(1), cr: () => teTint('r'), cw: () => teTint('w'), del: teDel, no: teDrop, ok: teOK })[
      k
    ](),
  );
  teState();
}
// カメラが 建物の中に入らないようにする（stepCam から）
function inTownB(x, y, z) {
  const u = x - TOWN.x,
    v = z - TOWN.z;
  if (!S.make || hyp(u, v) > TOWNR + 6) return false;
  for (const b of S.town.b) {
    if (FLAT.has(b.k) || b.k == 'wheel' || hyp(b.x - u, b.z - v) > FOOT[b.k] * 0.86) continue;
    const g = tpl(b)[0];
    if (!g.boundingBox) g.computeBoundingBox();
    if (y < townY() + g.boundingBox.max.y) return true;
  }
  return false;
}
// ---- 町の地図（パネル用の絵） ----
function townMap(c) {
  const g = c.getContext('2d'),
    W = c.width,
    k = W / 2 / (TOWNR + 2),
    X = (v) => W / 2 + v * k,
    dot = (x, z, r, f, s) => {
      g.beginPath();
      g.arc(X(x), X(z), r * k, 0, TAU);
      g.fillStyle = f;
      g.fill();
      if (s) (g.strokeStyle = s), (g.lineWidth = 2.5), g.stroke();
    };
  g.clearRect(0, 0, W, W);
  dot(0, 0, TOWNR, '#a9d885', '#fff');
  g.fillStyle = '#e6d3a4';
  g.fillRect(X(-1.6), X(-TOWNR + 1), 3.2 * k, (TOWNR - 9) * k);
  for (const n in S.town.g) {
    const [x, z] = rpos(+n);
    g.fillStyle = ROAD[S.town.g[n]][1][0];
    g.fillRect(X(x - 1), X(z - 1), 2 * k + 0.6, 2 * k + 0.6);
  }
  dot(0, 0, 9, '#e8dcc4', '#fff');
  dot(0, -2, 3, '#ff7a92', '#fff');
  for (const d of S.town.d)
    dot(
      d.x,
      d.z,
      0.9,
      { sakura: '#ff9cc0', momiji: '#e0552f', pond: '#5fc0e0', fount: '#6fd0f0', lamp: '#ffe08a' }[d.k] || '#4f9a4a',
    );
  for (const b of S.town.b)
    dot(b.x, b.z, FOOT[b.k] * 0.8, CAPS[b.k] ? ROOFS[b.r % ROOFS.length][1] : '#fff6e2', CAPS[b.k] ? '#fff' : '#e8902a');
}
// ---- 前の版の町を、新しい形になおす ----
const plotItem = (k, p) => ({
  k,
  x: Math.round(PLOTS[p][0] * 10) / 10,
  z: Math.round(PLOTS[p][1] * 10) / 10,
  a: +Math.atan2(-PLOTS[p][0], -PLOTS[p][1]).toFixed(4),
  r: (p * 5 + 1) % 6,
  w: (p * 3) % 7,
});
function oldTown(f) {
  for (let i = 0; i < 200; i++) {
    const k = rkey(Math.cos((i / 200) * TAU) * 24, Math.sin((i / 200) * TAU) * 24);
    if (k >= 0) f.g[k] = 1;
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + 0.2,
      x = Math.round(Math.cos(a) * 53.6) / 2,
      z = Math.round(Math.sin(a) * 53.6) / 2;
    if (!f.b.some((b) => hyp(b.x - x, b.z - z) < FOOT[b.k] + 0.4)) f.d.push({ k: 'lamp', x, z, a: 0 });
  }
}
function cleanBuild(t, f, num, old) {
  const fin = (o, L, n) => {
    if (!Array.isArray(o)) return [];
    const R = [];
    for (const b of o.slice(0, n)) {
      if (!b || typeof b.k != 'string' || !Object.keys(L).includes(b.k)) continue;
      if (![b.x, b.z, b.a].every(Number.isFinite) || hyp(b.x, b.z) > TOWNR + 2) continue;
      const q = { k: b.k, x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10, a: +(b.a % TAU).toFixed(4) };
      if (L == FAC) (q.r = Math.round(num(b.r, 0, ROOFS.length - 1, 0))), (q.w = Math.round(num(b.w, 0, WCOL.length - 1, 0)));
      R.push(q);
    }
    return R;
  };
  if (t.v != 2) {
    const used = {};
    if (Array.isArray(t.b))
      for (const b of t.b.slice(0, 30)) {
        if (!b || !Object.keys(FAC).includes(b.k) || !Number.isInteger(b.p) || b.p < 0 || b.p >= PLOTS.length || used[b.p])
          continue;
        used[b.p] = 1;
        f.b.push(plotItem(b.k, b.p));
      }
    if (old) oldTown(f);
    return;
  }
  f.b = fin(t.b, FAC, LIM.b);
  f.d = fin(t.d, DEC, LIM.d);
  if (t.g && typeof t.g == 'object')
    for (const k of Object.keys(t.g).slice(0, LIM.g))
      if (/^\d{1,4}$/.test(k) && +k < RN * RN && Number.isInteger(t.g[k]) && t.g[k] >= 0 && t.g[k] < ROAD.length) f.g[k] = t.g[k];
  if (Array.isArray(t.f)) f.f = [...new Set(t.f.filter((n) => Number.isInteger(n) && n > 0 && n < 1e5))].slice(0, 400);
  if (t.dy && typeof t.dy == 'object')
    for (const k in t.dy) if (Object.keys(FAC).includes(k)) f.dy[k] = Math.round(num(t.dy[k], 0, 1e6, 0));
}
