// 町のおまつりと、季節の行事
'use strict';
// [名前, はじまり, おわり, 屋台, ひとこと]
const EVS = {
  futsu: ['うぱタウンまつり', 0, 0, ['catch', 'mato', 'contest', 'ex'], '町のみんなと、おどって あそんで 花火を見よう'],
  shogatsu: [
    'お正月まつり',
    1227,
    110,
    ['tako', 'catch', 'omikuji', 'contest', 'ex'],
    'たこあげ、おもち、おみくじ。さいごは はつひので！',
  ],
  hanami: ['お花見まつり', 320, 420, ['catch', 'mato', 'contest', 'ex'], 'さくらの下で、花びらキャッチ'],
  natsu: ['なつまつり', 715, 831, ['mato', 'catch', 'contest', 'ex'], '金魚すくいに かき氷。夜空には 大きな花火'],
  hallo: ['ハロウィン', 1010, 1101, ['catch', 'mato', 'contest', 'ex'], 'おかしを あつめて、かぼちゃと おどろう'],
  xmas: ['クリスマス', 1205, 1226, ['catch', 'mato', 'contest', 'ex'], '大きなツリーの下で、プレゼントキャッチ'],
};
const evNow = () => {
  const d = new Date(),
    n = (d.getMonth() + 1) * 100 + d.getDate();
  return (
    Object.keys(EVS).find(
      (k) => EVS[k][1] && (EVS[k][1] <= EVS[k][2] ? n >= EVS[k][1] && n <= EVS[k][2] : n >= EVS[k][1] || n <= EVS[k][2]),
    ) || 'futsu'
  );
};
const dayW = (n) => `${Math.floor(n / 100)}月${n % 100}日`;

// ---- メダルで もらえるもの ---- [どのおまつり, メダル, 家具か]
const PRIZE = {
  e_hachi: ['futsu', 5],
  e_uchiwa: ['futsu', 8],
  ev_yatai: ['futsu', 10, 1],
  e_mochi: ['shogatsu', 6],
  e_kite: ['shogatsu', 9],
  ev_kado: ['shogatsu', 10, 1],
  e_dango: ['hanami', 6],
  e_kasa: ['hanami', 9],
  ev_bento: ['hanami', 10, 1],
  e_hanabi: ['natsu', 6],
  e_wind: ['natsu', 9],
  ev_kingyo: ['natsu', 10, 1],
  e_pump: ['hallo', 6],
  e_obake: ['hallo', 9],
  ev_jack: ['hallo', 10, 1],
  e_tona: ['xmas', 6],
  e_sack: ['xmas', 9],
  ev_dome: ['xmas', 10, 1],
};
const ei = (n, s, build) => ({ n, s, build });
Object.assign(ITEMS, {
  e_hachi: ei('まつりの はちまき', 'head', (f) =>
    f(
      'head',
      mesh(tor(1, 0.05, 8, 44), CL('#ffffff'), [0, 0.2, 0], [Math.PI / 2 - 0.08, 0, 0], [0.6, 0.47, 0.9]),
      mesh(sph(0.075, 12, 9), CL('#ff5f6a'), [0, 0.24, 0.47], 0, [1, 1, 0.3]),
      put(bowG('#ffffff', 1.1), [0.36, 0.26, 0.36], [0, 0.7, 0.4]),
    ),
  ),
  e_uchiwa: ei('おおきな うちわ', 'back', (f) =>
    f(
      'torso',
      put(
        grp(
          mesh(cyl(0.42, 0.42, 0.035, 30), CL('#ff5f6a'), [0, 0.5, 0], [Math.PI / 2, 0, 0]),
          mesh(cyl(0.3, 0.3, 0.04, 30), CL('#fff6ea'), [0, 0.5, 0], [Math.PI / 2, 0, 0]),
          mesh(star(0.2, 0.05), CL('#ffd23f'), [0, 0.5, -0.02]),
          mesh(cyl(0.03, 0.035, 0.5, 8), CL('#c08a52'), [0, -0.1, 0]),
        ),
        [0.1, 0.62, -0.42],
        [0, 0, -0.4],
      ),
    ),
  ),
  e_mochi: ei('かがみもちの ぼうし', 'head', (f) =>
    f(
      'head',
      hat(
        grp(
          mesh(box(0.72, 0.06, 0.6), CL('#e8b878'), [0, 0.03, 0]),
          mesh(sph(0.34, 22, 14), CL('#fffdf6'), [0, 0.17, 0], 0, [1, 0.46, 0.9]),
          mesh(sph(0.25, 20, 12), CL('#fffdf6'), [0, 0.37, 0], 0, [1, 0.5, 0.95]),
          mesh(sph(0.12, 14, 10), CL('#ff9a2a'), [0, 0.54, 0], 0, [1, 0.85, 1]),
          mesh(sph(0.05, 8, 6), CL('#5fae4a'), [0.06, 0.64, 0], [0, 0, 0.6], [1.6, 0.4, 0.8]),
          LRm((s) => mesh(box(0.1, 0.24, 0.015), CL('#ff5f6a'), [s * 0.2, 0.12, 0.33], [0.1, 0, s * 0.2])),
        ),
      ),
    ),
  ),
  e_kite: ei('せなかの たこ', 'back', (f) =>
    f(
      'torso',
      put(
        grp(
          mesh(box(0.78, 0.96, 0.03), CL('#fffaf0'), [0, 0, 0]),
          mesh(box(0.78, 0.2, 0.035), CL('#ff5f6a'), [0, 0.38, 0]),
          mesh(box(0.78, 0.12, 0.035), CL('#4a9fd0'), [0, -0.42, 0]),
          mesh(sph(0.2, 18, 12), CL('#ff9cc0'), [0, 0, -0.02], 0, [1.2, 0.85, 0.14]),
          LRm((s) => [
            mesh(sph(0.03, 8, 6), CL('#2a2030'), [s * 0.1, 0.02, -0.05]),
            mesh(box(0.07, 0.62, 0.012), CL('#ff5f6a'), [s * 0.26, -0.75, 0], [0.15, 0, s * 0.1]),
          ]),
        ),
        [0, 0.72, -0.42],
        [-0.12, 0, 0],
      ),
    ),
  ),
  e_dango: ei('花見だんごの かざり', 'head', (f) =>
    f(
      'head',
      put(
        grp(
          mesh(cyl(0.018, 0.018, 0.85, 6), CL('#d8b078'), [0, 0, 0]),
          ['#ff9cc0', '#fffdf6', '#9bd07a'].map((c, i) => mesh(sph(0.13, 16, 11), CL(c), [0, 0.28 - i * 0.22, 0])),
        ),
        [0.3, 0.52, 0.12],
        [0.1, 0, -0.55],
      ),
      mesh(star(0.09, 0.03), CL('#ffb0d0'), onHead(0.42, 0.16, 1.05), [0, 0.7, 0]),
    ),
  ),
  e_kasa: ei('さくらの からかさ', 'back', (f) =>
    f(
      'torso',
      put(
        grp(
          mesh(new T.ConeGeometry(0.78, 0.32, 16, 1, true), CL('#ff8fb5', { s: 2 }), [0, 0.72, 0]),
          mesh(tor(0.42, 0.02, 6, 32), CL('#ffffff'), [0, 0.74, 0], [Math.PI / 2, 0, 0]),
          mesh(cyl(0.022, 0.022, 1.35, 8), CL('#8a5a3a'), [0, 0.2, 0]),
          mesh(sph(0.05, 8, 6), CL('#ffd23f'), [0, 0.9, 0]),
          rg(8).map((i) =>
            mesh(sph(0.06, 8, 5), CL('#fff0f6'), [Math.cos(i * 0.785) * 0.58, 0.67, Math.sin(i * 0.785) * 0.58], 0, [1, 0.5, 1]),
          ),
        ),
        [0.2, 0.78, -0.4],
        [-0.3, 0, -0.32],
      ),
    ),
  ),
  e_hanabi: ei('花火の かみかざり', 'head', (f) =>
    f(
      'head',
      put(
        grp(
          mesh(sph(0.07, 12, 9), M_('#fff3b0', { e: 0.9 })),
          rg(12).flatMap((i) => {
            const a = i * 0.5236,
              c = ['#ff5f8a', '#ffd23f', '#5ac8ff'][i % 3];
            return [
              mesh(
                cyl(0.012, 0.012, 0.2, 5),
                M_(c, { e: 0.6 }),
                [Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0],
                [0, 0, a - Math.PI / 2],
              ),
              mesh(sph(0.038, 8, 6), M_(c, { e: 0.8 }), [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0]),
            ];
          }),
        ),
        [0.42, 0.34, 0.26],
        [-0.2, 0.75, 0],
      ),
    ),
  ),
  e_wind: ei('せなかの ふうりん', 'back', (f) =>
    f(
      'torso',
      grp(
        mesh(cyl(0.02, 0.02, 1.15, 6), CL('#8a5a3a'), [0, 0.95, -0.34]),
        LRm((s) => mesh(cyl(0.016, 0.016, 0.62, 6), CL('#8a5a3a'), [s * 0.3, 1.48, -0.34], [0, 0, Math.PI / 2])),
        LRm((s) => [
          mesh(sph(0.17, 18, 10), M_('#bfe8ff', { a: 0.6 }), [s * 0.54, 1.26, -0.34]),
          mesh(sph(0.05, 8, 6), CL(s < 0 ? '#ff5f6a' : '#4a9fd0'), [s * 0.54, 1.24, -0.2]),
          mesh(box(0.1, 0.24, 0.012), CL(s < 0 ? '#ffd0dc' : '#d8f0ff'), [s * 0.54, 0.94, -0.34], [0, 0, s * 0.12]),
        ]),
      ),
    ),
  ),
  e_pump: ei('かぼちゃの ぼうし', 'head', (f) =>
    f(
      'head',
      hat(
        grp(
          rg(7).map((i) =>
            mesh(
              sph(0.24, 14, 11),
              CL(i % 2 ? '#ff8a2a' : '#ff9d42'),
              [Math.cos(i * 0.898) * 0.2, 0.16, Math.sin(i * 0.898) * 0.2],
              0,
              [0.9, 1, 0.9],
            ),
          ),
          mesh(cyl(0.05, 0.075, 0.2, 8), CL('#5f8a3a'), [0, 0.46, 0], [0.2, 0, 0.2]),
          LRm((s) => mesh(cone(0.07, 0.1, 3), CL('#4a2a1a'), [s * 0.12, 0.2, 0.43], [0.2, 0, 0], [1, 1, 0.3])),
          mesh(box(0.24, 0.045, 0.03), CL('#4a2a1a'), [0, 0.07, 0.43]),
        ),
      ),
    ),
  ),
  e_obake: ei('おばけの シーツ', 'body', (f) =>
    f(
      'torso',
      grp(
        top_('#fbfaff', 0.4),
        skirt('#fbfaff', 0.1, 0.5, 0.26),
        rg(9).map((i) =>
          mesh(sph(0.1, 10, 8), CL('#fbfaff'), [Math.sin(i * 0.698) * 0.5, 0.1, Math.cos(i * 0.698) * 0.5], 0, [1, 0.8, 1]),
        ),
        LRm((s) => mesh(sph(0.055, 10, 8), CL('#3a3048'), tor_(s * 0.3, 0.53, 0.08), 0, [0.8, 1.2, 0.5])),
        mesh(sph(0.05, 10, 8), CL('#ff7f9e'), tor_(0, 0.42, 0.09), 0, [1.2, 0.8, 0.4]),
      ),
    ),
  ),
  e_tona: ei('トナカイの つの', 'head', (f) =>
    f(
      'head',
      grp(
        mesh(tor(0.47, 0.03, 8, 30, Math.PI), CL('#c8323f'), [0, 0, 0.06], 0, [1.3, 1.02, 1]),
        LRm((s) => [
          mesh(cyl(0.03, 0.045, 0.5, 8), CL('#9a6a42'), [s * 0.3, 0.62, 0.06], [0, 0, -s * 0.35]),
          mesh(cyl(0.022, 0.03, 0.26, 7), CL('#9a6a42'), [s * 0.44, 0.7, 0.06], [0, 0, -s * 1.2]),
          mesh(cyl(0.02, 0.028, 0.22, 7), CL('#9a6a42'), [s * 0.34, 0.86, 0.06], [0, 0, s * 0.35]),
          mesh(sph(0.055, 10, 8), CL('#ffd23f'), [s * 0.55, 0.7, 0.06]),
        ]),
      ),
    ),
  ),
  e_sack: ei('サンタの ふくろ', 'back', (f) =>
    f(
      'torso',
      put(
        grp(
          mesh(sph(0.4, 20, 15), CL('#d8404a'), [0, 0, 0], 0, [1, 1.08, 0.9]),
          mesh(tor(0.15, 0.045, 8, 22), CL('#ffffff'), [0, 0.42, 0], [Math.PI / 2, 0, 0]),
          mesh(box(0.2, 0.2, 0.2), CL('#5ac88a'), [-0.08, 0.52, 0], [0.2, 0.5, 0.3]),
          mesh(star(0.15, 0.05), CL('#ffd23f'), [0.12, 0.56, 0]),
          mesh(star(0.13, 0.03), CL('#fff'), [0, 0, -0.37]),
        ),
        [0, 0.64, -0.5],
        [-0.15, 0, 0],
      ),
    ),
  ),
});
const stallP = (c, h = 1) => [
    part(box(2.3, 0.9, 1.1), { c: '#c08a5e', t: '#e8c8a0', p: [0, 0.45, 0] }),
    part(box(2.4, 0.08, 1.3), { c: '#fff4e0', p: [0, 0.93, 0] }),
    ...LR((s) => LR((q) => part(cyl(0.05, 0.05, 2.5 * h, 6), { c: '#8a5a3c', p: [s * 1.1, 1.25 * h, q * 0.5] }))),
    ...range(8).map((i) =>
      part(box(0.32, 0.07, 1.7), { c: i % 2 ? '#ffffff' : c, p: [-1.12 + i * 0.32, 2.52 * h, 0.1], r: [0.16, 0, 0] }),
    ),
    ...range(8).map((i) =>
      part(cyl(0.16, 0.16, 0.05, 10), {
        c: i % 2 ? '#ffffff' : c,
        p: [-1.12 + i * 0.32, 2.33 * h, 0.95],
        r: [Math.PI / 2, 0, 0],
      }),
    ),
  ],
  kadoP = (x, z, s = 1) => [
    part(cyl(0.42 * s, 0.42 * s, 0.6 * s, 18), { c: '#d8b078', t: '#f0d8a8', p: [x, 0.3 * s, z] }),
    part(tor(0.43 * s, 0.05 * s, 6, 22), { c: '#c8323f', p: [x, 0.36 * s, z], r: [Math.PI / 2, 0, 0] }),
    ...range(3).map((i) => {
      const a = i * 2.1 + 0.5,
        h = [2, 1.65, 1.35][i] * s;
      return part(cyl(0.12 * s, 0.12 * s, h, 12), {
        c: '#5fae5a',
        t: '#b8e08a',
        p: [x + Math.cos(a) * 0.13 * s, 0.4 * s + h / 2, z + Math.sin(a) * 0.13 * s],
      });
    }),
    ...range(8).map((i) =>
      part(cone(0.16 * s, 0.6 * s, 6), {
        c: '#3f8a4a',
        p: [x + Math.cos(i * 0.785) * 0.33 * s, 0.75 * s, z + Math.sin(i * 0.785) * 0.33 * s],
        r: [Math.sin(i * 0.785) * 0.5, 0, -Math.cos(i * 0.785) * 0.5],
      }),
    ),
    ...range(3).map((i) =>
      part(sph(0.1 * s, 8, 6), { c: ['#ff5f7a', '#ffffff', '#ffd34d'][i], p: [x + (i - 1) * 0.2 * s, 0.72 * s, z + 0.42 * s] }),
    ),
  ],
  jackP = (x, z, s, a = 0) =>
    [
      ...range(8).map((i) =>
        part(sph(0.5, 13, 10), {
          c: i % 2 ? '#ff8a2a' : '#ff9d42',
          p: [Math.cos(i * 0.785) * 0.34, 0.48, Math.sin(i * 0.785) * 0.34],
          s: [0.8, 0.98, 0.8],
        }),
      ),
      part(cyl(0.07, 0.11, 0.32, 8), { c: '#5f8a3a', p: [0, 1.05, 0], r: [0.2, 0, 0.2] }),
      ...LR((q) => litPart(cone(0.13, 0.2, 3), { c: '#ffe04a', k: 1.6, p: [q * 0.24, 0.6, 0.72], r: [0, 0, 0], s: [1, 1, 0.4] })),
      litPart(box(0.5, 0.1, 0.08), { c: '#ffe04a', k: 1.6, p: [0, 0.3, 0.73] }),
    ].map((g) => Object.assign(g.scale(s, s, s).rotateY(a).translate(x, 0, z), { lit: g.lit })),
  xtreeP = (s = 1) =>
    [
      part(cyl(0.3, 0.4, 1, 10), { c: '#8a5a3c', p: [0, 0.5, 0] }),
      ...range(4).map((i) => part(cone(2.1 - i * 0.45, 1.7, 18), { c: '#2f8a4a', t: '#7cc47e', p: [0, 1.7 + i * 1.05, 0] })),
      ...range(26).map((i) => {
        const h = 1.1 + (i / 26) * 3.9,
          r = 2.05 * (1 - (h - 1) / 4.9);
        return litPart(sph(0.14, 8, 6), {
          c: ['#ff5f6a', '#ffd34d', '#5ac8ff', '#ff9cd0'][i % 4],
          k: 1.4,
          p: [Math.cos(i * 2.4) * r, h, Math.sin(i * 2.4) * r],
        });
      }),
      litPart(star(0.48, 0.16), { c: '#ffe04a', k: 1.7, p: [0, 6.1, 0] }),
      ...range(5).map((i) =>
        part(box(0.55, 0.5, 0.55), {
          c: ['#ff5f6a', '#4a9fd0', '#ffd34d', '#5ac88a', '#c89af0'][i],
          t: '#ffffff',
          p: [Math.cos(i * 1.26 + 0.3) * 1.7, 0.25, Math.sin(i * 1.26 + 0.3) * 1.7],
          r: [0, i, 0],
        }),
      ),
    ].map((g) => Object.assign(g.scale(s, s, s), { lit: g.lit })),
  yaguraP = () => [
    ...LR((s) => LR((q) => part(cyl(0.12, 0.14, 3.4, 8), { c: '#a8693f', p: [s * 1, 1.7, q * 1] }))),
    part(box(2.6, 0.2, 2.6), { c: '#e8c8a0', p: [0, 2, 0] }),
    ...range(4).map((i) =>
      part(box(2.7, 0.55, 0.08), {
        c: i % 2 ? '#ffffff' : '#ff5f6a',
        p: [Math.sin(i * 1.571) * 1.32, 2.35, Math.cos(i * 1.571) * 1.32],
        r: [0, i * 1.571, 0],
      }),
    ),
    part(cone(2.3, 1.1, 4), { c: '#ff5f6a', t: '#ffb0a8', p: [0, 4, 0], r: [0, 0.785, 0] }),
    part(cyl(0.5, 0.5, 0.75, 18), { c: '#c8323f', p: [0, 2.6, 0], r: [Math.PI / 2, 0, 0] }),
    ...LR((s) => part(cyl(0.46, 0.46, 0.06, 18), { c: '#fff4e0', p: [0, 2.6, s * 0.4], r: [Math.PI / 2, 0, 0] })),
    ...range(8).map((i) =>
      litPart(sph(0.24, 10, 8), {
        c: i % 2 ? '#ffd34d' : '#ff7a5a',
        k: 1.4,
        p: [Math.cos(i * 0.785 + 0.39) * 1.75, 3.2, Math.sin(i * 0.785 + 0.39) * 1.75],
        s: [1, 1.25, 1],
      }),
    ),
  ];
// 広場にかざるもの
const EVP = {
  futsu: yaguraP,
  shogatsu: () => [
    part(box(1.7, 0.3, 1.5), { c: '#e8b878', t: '#ffe0b0', p: [0, 0.55, 0] }),
    part(box(1.2, 0.5, 1), { c: '#d8a468', p: [0, 0.25, 0] }),
    part(sph(0.85, 24, 14), { c: '#fffdf6', p: [0, 1.05, 0], s: [1, 0.5, 0.95] }),
    part(sph(0.62, 22, 12), { c: '#fffdf6', p: [0, 1.62, 0], s: [1, 0.52, 0.95] }),
    part(sph(0.28, 16, 12), { c: '#ff9a2a', p: [0, 2.12, 0], s: [1, 0.86, 1] }),
    part(sph(0.12, 8, 6), { c: '#5fae4a', p: [0.13, 2.4, 0], r: [0, 0, 0.6], s: [1.7, 0.4, 0.8] }),
    ...kadoP(-1.75, 0.3),
    ...kadoP(1.75, 0.3),
  ],
  hanami: () => [
    ...treeP('#ff8fb8', '#ffe0ec', 3, 9).map((g) => g.scale(1.45, 1.3, 1.45)),
    part(box(2.6, 0.06, 1.7), { c: '#ff6a6a', p: [0.4, 0.05, 1.9] }),
    part(box(0.7, 0.3, 0.7), { c: '#3a2a2a', t: '#8a3a3a', p: [0.4, 0.2, 1.9] }),
    ...range(6).map((i) =>
      litPart(sph(0.2, 10, 8), {
        c: i % 2 ? '#ffb0d0' : '#fff0b0',
        k: 1.4,
        p: [Math.cos(i * 1.05) * 1.9, 3.1, Math.sin(i * 1.05) * 1.9],
        s: [1, 1.25, 1],
      }),
    ),
  ],
  natsu: yaguraP,
  hallo: () => [...jackP(0, 0, 1.7), ...jackP(-1.7, 0.5, 0.85, -0.4), ...jackP(1.6, 0.7, 0.7, 0.4), ...jackP(1.1, -1, 1, 0.8)],
  xmas: () => xtreeP(0.95),
};
Object.assign(FURN, {
  ev_yatai: Object.assign(['ちいさな やたい', null, 1.1, () => stallP('#ff5f6a').map((g) => g.scale(0.75, 0.75, 0.75))], {
    cat: 'prize',
  }),
  ev_kado: Object.assign(['かどまつ', null, 0.45, () => kadoP(0, 0, 0.8)], { cat: 'prize' }),
  ev_bento: Object.assign(
    [
      'お花見の おべんとう',
      null,
      0.9,
      () => [
        part(box(2, 0.05, 1.4), { c: '#ff6a6a', t: '#ff9a9a', p: [0, 0.03, 0] }),
        part(box(0.8, 0.2, 0.6), { c: '#3a2a2a', p: [0, 0.15, 0] }),
        ...range(6).map((i) =>
          part(sph(0.12, 10, 8), {
            c: ['#fffdf6', '#ff9cc0', '#9bd07a', '#ffd34d', '#ff8a5a', '#fffdf6'][i],
            p: [-0.25 + (i % 3) * 0.25, 0.3, i < 3 ? -0.13 : 0.13],
          }),
        ),
        ...LR((s) => part(cyl(0.1, 0.08, 0.16, 12), { c: '#8fc8e8', p: [s * 0.7, 0.13, 0.3] })),
        ...range(5).map((i) =>
          part(sph(0.05, 6, 4), { c: '#ffb0d0', p: [Math.cos(i * 1.7) * 0.8, 0.07, Math.sin(i * 1.7) * 0.5], s: [1, 0.3, 1] }),
        ),
      ],
    ],
    { cat: 'prize' },
  ),
  ev_kingyo: Object.assign(
    [
      '金魚ばち',
      null,
      0.4,
      () => [
        part(sph(0.42, 24, 16), { c: '#bfe8ff', t: '#e8f8ff', p: [0, 0.42, 0], s: [1, 0.85, 1] }),
        part(tor(0.27, 0.05, 8, 28), { c: '#6ab8f0', p: [0, 0.75, 0], r: [Math.PI / 2, 0, 0] }),
        ...range(3).flatMap((i) => {
          const a = i * 2.1;
          return [
            part(sph(0.11, 12, 8), {
              c: i == 2 ? '#2a2a3a' : '#ff5a4a',
              p: [Math.cos(a) * 0.36, 0.36 + i * 0.09, Math.sin(a) * 0.36],
              r: [0, -a, 0],
              s: [0.5, 0.75, 1.3],
            }),
            part(cone(0.09, 0.15, 6), {
              c: i == 2 ? '#3a3a4a' : '#ff8a6a',
              p: [Math.cos(a - 0.45) * 0.36, 0.36 + i * 0.09, Math.sin(a - 0.45) * 0.36],
            }),
          ];
        }),
      ],
    ],
    { cat: 'prize' },
  ),
  ev_jack: Object.assign(['ジャック・オ・ランタン', null, 0.6, () => jackP(0, 0, 0.7)], { cat: 'prize' }),
  ev_dome: Object.assign(
    [
      'スノードーム',
      null,
      0.6,
      () => [
        part(cyl(0.55, 0.62, 0.25, 28), { c: '#c8323f', t: '#ff7a7a', p: [0, 0.13, 0] }),
        part(sph(0.5, 20, 10), { c: '#ffffff', p: [0, 0.27, 0], s: [1, 0.3, 1] }),
        ...xtreeP(0.13).map((g) => Object.assign(g.translate(0, 0.32, 0), { lit: 0 })),
        ...range(16).map((i) =>
          part(sph(0.025, 6, 4), {
            c: '#ffffff',
            k: 1.4,
            p: [Math.cos(i * 2.4) * 0.5, 0.45 + (i / 16) * 0.75, Math.sin(i * 2.4) * 0.5],
          }),
        ),
        part(tor(0.55, 0.02, 6, 40), { c: '#d8f0ff', p: [0, 0.8, 0], k: 1.2 }),
        part(tor(0.55, 0.02, 6, 40), { c: '#d8f0ff', p: [0, 0.8, 0], r: [0, 1.57, 0], k: 1.2 }),
      ],
    ],
    { cat: 'prize' },
  ),
});

// ---- 広場の場所わり ---- 0は かざり、1からは 屋台
let spotK = '',
  spotL = [];
function fesSpots() {
  const k = JSON.stringify(S.town.d.map((d) => [d.x, d.z]));
  if (k == spotK) return spotL;
  spotK = k;
  const L = [];
  for (const strict of [1, 0])
    for (let i = 0; i < 40 && L.length < 6; i++) {
      const a = ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU) / 40,
        x = Math.sin(a) * 6.7,
        z = Math.cos(a) * 6.7;
      if (hyp(x, z + 2.2) < 4.6 || hyp(x - 6, z - 2.7) < 2 || (Math.abs(x) < 2.6 && z < -3)) continue;
      if (strict && S.town.d.some((d) => hyp(d.x - x, d.z - z) < 1.9)) continue;
      if (L.some((q) => hyp(q[0] - x, q[1] - z) < (strict ? 3.4 : 2.7))) continue;
      L.push([x, z, Math.atan2(-x, -z) + Math.PI]);
    }
  return (spotL = L);
}
const fesAt = () => {
  const [x, z] = fesSpots()[0];
  return V3(TOWN.x + x * 1.36, townY(), TOWN.z + z * 1.36);
};
let evM = null, // かざり { k, m:[town, village] }
  evVil = null;
function drawEv() {
  const k = G.fes?.k || evNow(),
    on = !!S.make,
    key = `${k}${on}${spotK}${!!G.fes}`;
  fesSpots();
  if (evM?.key === key) return;
  dropEv();
  evM = { key, m: [], c: [] };
  const add = (P_, x, y, z, r) => {
    for (const i of [0, 1]) {
      const L = P_.filter((g) => !!g.lit == !!i);
      if (!L.length) continue;
      const m = addProp(L, x, y, z, r, 1, i ? glowMat : propMat);
      m.castShadow = !i && P_.length < 40; // あかりと ちょうちんの輪は 影なし
      evM.m.push(m);
    }
  };
  // 季節のあいだは、さくら村にも
  if (EVS[k][1] && !G.fes?.back) {
    evVil ??= landSpot(VILLAGE.x, VILLAGE.z + 12, 26) || V3(VILLAGE.x, height(VILLAGE.x, VILLAGE.z + 12), VILLAGE.z + 12);
    add(EVP[k](), evVil.x, evVil.y, evVil.z, 0);
    evM.c.push(addCollider(evVil.x, evVil.z, 1.5, evVil.y + 5));
  }
  if (!on) return;
  const [x, z, a] = fesSpots()[0],
    Y = townY();
  if (EVS[k][1] || G.fes) add(EVP[k](), TOWN.x + x, Y, TOWN.z + z, a);
  else
    add(
      [
        ...LR((s) => part(cyl(0.07, 0.09, 1.9, 7), { c: '#8a5a3c', p: [s * 0.85, 0.95, 0] })),
        part(box(2, 1, 0.12), { c: '#fff4e0', p: [0, 1.4, 0] }),
        part(box(2.3, 0.14, 0.4), { c: '#ff5f6a', p: [0, 2, 0] }),
        ...LR((s) => litPart(sph(0.2, 10, 8), { c: '#ff7a5a', k: 1.4, p: [s * 1.1, 1.62, 0.1], s: [1, 1.25, 1] })),
        part(star(0.3, 0.06), { c: '#ffd34d', p: [0, 1.42, 0.08] }),
      ],
      TOWN.x + x,
      Y,
      TOWN.z + z,
      a,
    );
  evM.c.push(addCollider(TOWN.x + x, TOWN.z + z, EVS[k][1] || G.fes ? 1.6 : 0.9, Y + 5));
  if (!G.fes) return;
  // 屋台と、ちょうちんの輪
  const C_ = ['#ff5f6a', '#4a9fd0', '#ffb03a', '#5ac88a', '#c87af0'];
  EVS[k][3].forEach((s, i) => {
    const q = fesSpots()[i + 1];
    if (!q) return;
    add([...stallP(C_[i]), ...stallTop(s, k)], TOWN.x + q[0], Y, TOWN.z + q[1], q[2]);
    evM.c.push(addCollider(TOWN.x + q[0], TOWN.z + q[1], 1.15, Y + 3));
  });
  const L = [];
  for (let i = 0; i < 12; i++) {
    const p = (i / 12) * TAU + 0.26,
      n = ((i + 1) / 12) * TAU + 0.26,
      R = 10.3;
    L.push(part(cyl(0.05, 0.07, 3.8, 6), { c: '#8a5a3c', p: [Math.sin(p) * R, 1.9, Math.cos(p) * R] }));
    for (let j = 0; j < 4; j++) {
      const u = (j + 0.5) / 4,
        y = 3.7 - Math.sin(u * Math.PI) * 0.55;
      L.push(
        litPart(sph(0.2, 9, 7), {
          c: ['#ff7a5a', '#ffd34d', '#ff9cd0', '#8fe0ff'][(i + j) % 4],
          k: 1.45,
          p: [lerp(Math.sin(p), Math.sin(n), u) * R, y, lerp(Math.cos(p), Math.cos(n), u) * R],
          s: [1, 1.25, 1],
        }),
      );
    }
  }
  add(L, TOWN.x, Y, TOWN.z, 0);
}
const stallTop = (s, k) =>
  s == 'contest'
    ? [
        part(cyl(0.2, 0.26, 0.2, 14), { c: '#ffd34d', p: [0, 1.05, 0.1] }),
        part(cyl(0.3, 0.14, 0.4, 16), { c: '#ffd34d', t: '#fff3b0', p: [0, 1.38, 0.1] }),
      ]
    : s == 'ex'
      ? [
          part(box(0.4, 0.36, 0.4), { c: '#ff5f8a', t: '#ffc0d4', p: [-0.6, 1.14, 0.1] }),
          part(star(0.24, 0.08), { c: '#ffd34d', p: [0.1, 1.25, 0.2] }),
          part(sph(0.2, 12, 9), { c: '#8fe0ff', p: [0.7, 1.15, 0.1] }),
        ]
      : s == 'omikuji'
        ? [
            part(cyl(0.22, 0.22, 0.55, 6), { c: '#c8323f', p: [0, 1.24, 0.1] }),
            ...range(5).map((i) => part(box(0.14, 0.3, 0.02), { c: '#ffffff', p: [-0.7 + i * 0.35, 2, 0.45] })),
          ]
        : s == 'tako'
          ? [
              part(box(0.7, 0.9, 0.05), { c: '#fffaf0', p: [0, 1.5, 0.1], r: [-0.2, 0, 0.1] }),
              part(box(0.7, 0.2, 0.06), { c: '#ff5f6a', p: [-0.04, 1.86, 0.04], r: [-0.2, 0, 0.1] }),
            ]
          : s == 'mato' && k == 'natsu'
            ? [
                part(box(1.6, 0.2, 0.8), { c: '#4ab0e0', t: '#a8e8ff', p: [0, 1.05, 0.1] }),
                ...range(5).map((i) =>
                  part(sph(0.09, 8, 6), { c: '#ff5a4a', p: [-0.55 + i * 0.28, 1.17, (i % 2) * 0.3], s: [1.6, 0.6, 0.7] }),
                ),
              ]
            : range(3).map((i) =>
                s == 'mato'
                  ? part(cyl(0.24, 0.24, 0.06, 18), {
                      c: ['#5ab8ff', '#ffb03a', '#ff5f8a'][i],
                      p: [-0.65 + i * 0.65, 1.3, 0.1],
                      r: [Math.PI / 2, 0, 0],
                    })
                  : part(star(0.2, 0.08), { c: ['#ff9cc0', '#ffe04a', '#8fe0ff'][i], p: [-0.6 + i * 0.6, 1.2, 0.2] }),
              );
function dropEv() {
  if (!evM) return;
  for (const m of evM.m) scene.remove(m), m.geometry.dispose();
  for (const c of evM.c) {
    const l = HASH.get(hkey(c.x, c.z)),
      i = l ? l.indexOf(c) : -1;
    if (i >= 0) l.splice(i, 1);
  }
  evM = null;
}

// ---- おまつりの流れ ---- 4分間: 夕ぐれ → 屋台とおどり → 花火（お正月は はつひので）
const FESL = 240;
function startFes(k) {
  closePanel();
  endFes();
  const h = k == 'shogatsu';
  G.fes = { k, t: 0, n: 0, h, a: h ? 0.86 : 0.5, b: h ? 1.03 : 0.72, w: G.wx };
  G.wx = 0; // おまつりの夜は 晴れ
  S.px.fd = townDay();
  if (!S.px.fe[k]) {
    S.px.fe[k] = 1;
    S.px.md += 5;
    setTimeout(() => toast('はじめての おまつり！ きねんに メダル5こを どうぞ'), 4600);
  }
  spotK = '';
  drawEv();
  Snd.play('win');
  toast(`「${EVS[k][0]}」の はじまりー！`);
  setTimeout(() => toast('屋台で あそんで メダルを あつめよう。みんなの輪に入って おどるのも たのしいよ'), 2300);
  save(1);
}
function endFes(t) {
  if (!G.fes) return;
  G.wx = G.fes.w;
  G.fes = null;
  for (const m of [...folkM, ...Object.values(resM)]) (m.fi = null), (m.k = null), (m.to = null);
  dropEv();
  if (t) toast(t);
}
function stepFes(dt, t) {
  if (tick % 40 == 9 && !P.room) drawEv();
  if (evM) {
    const near_ =
      hyp(TOWN.x - cam.position.x, TOWN.z - cam.position.z) < 300 ||
      (evVil && hyp(evVil.x - cam.position.x, evVil.z - cam.position.z) < 260);
    if (tick % 20 == 3) for (const m of evM.m) m.visible = near_ && !indoor();
  }
  const f = G.fes;
  if (!f) return;
  if (!P.room && !P.ride && !inTown(P.pos.x, P.pos.z, 130))
    return endFes('おまつりは、みんなが たのしく つづけているよ。また あした！');
  f.t += dt;
  S.time = lerp(f.a, f.b, clamp(f.t / (FESL - 25))) % 1;
  // みんなの輪に入って おどると、ときどき メダル
  if (P.dance > 0 && !P.room && Math.abs(hyp(P.pos.x - TOWN.x, P.pos.z - TOWN.z) - 8.9) < 1.8) {
    f.d = (f.d || 0) + dt;
    if (f.d > 6 && (f.dn || 0) < 3) {
      f.d = 0;
      f.dn = (f.dn || 0) + 1;
      S.px.md++;
      Snd.play('got');
      toast('いっしょに おどって メダル +1！');
    }
  }
  const last = f.t > FESL - 75;
  if (last && !f.f) {
    f.f = 1;
    toast(f.h ? '東の空が 明るくなってきた……。はつひのでだ！' : 'ひゅ〜〜……どーん！ 花火大会の はじまりだ！');
  }
  if ((last || (!f.h && f.t > 20 && f.t % 24 < 2)) && !P.room && (f.w2 = (f.w2 || 0) - dt) <= 0) {
    f.w2 = 0.35 + Math.random() * 0.75;
    const u = Math.random() * TAU;
    bigHanabi(V3(TOWN.x + Math.cos(u) * 34, townY() + 24 + Math.random() * 16, TOWN.z + Math.sin(u) * 34));
  }
  if (last && Math.random() < dt * 2)
    puff(
      V3(TOWN.x + (Math.random() - 0.5) * 16, townY() + 6, TOWN.z + (Math.random() - 0.5) * 16),
      6,
      f.h ? ['#ffe27a', '#fff'] : ['#ff9cd0', '#ffe27a', '#8fe0ff'],
      { s: 1.5, vy: 0.5, g: 1.2, l: 2.4 },
    );
  if (f.t > FESL) {
    S.pearls += 60;
    hud();
    endFes(
      f.h
        ? 'あけまして おめでとう！ ことしも なかよくしてね。しんじゅ +60'
        : 'たのしかったね！ また みんなで おどろう。しんじゅ +60',
    );
    P.dance = 4;
    Snd.play('win');
    save(1);
  }
}
// 丸く ひらく花火
const HCOL = [
  ['#ff6d8f', '#ffd3df'],
  ['#ffd84d', '#fff6c9'],
  ['#6fd6ff', '#e6faff'],
  ['#a98aff', '#efe6ff'],
  ['#6fe08a', '#e0ffe8'],
  ['#ff9a4a', '#ffe0b0'],
];
function bigHanabi(p) {
  const c = HCOL[(Math.random() * HCOL.length) | 0].map((q) => C(q)),
    n = 96,
    s = 11 + Math.random() * 6;
  for (let i = 0; i < n; i++) {
    const e = fxl[(fxi = (fxi + 1) % FXN)],
      y = 1 - (2 * (i + 0.5)) / n,
      r = Math.sqrt(1 - y * y),
      a = i * 2.4,
      in_ = i % 4 == 0 ? 0.5 : 1;
    Object.assign(e, {
      l: 1.5 + Math.random() * 0.5,
      sh: 0,
      x: p.x,
      y: p.y,
      z: p.z,
      vx: Math.cos(a) * r * s * in_,
      vz: Math.sin(a) * r * s * in_,
      vy: y * s * in_ * 0.8 + 2.2,
      g: 3.2,
      sz: 0.85,
      c: c[in_ < 1 ? 1 : 0],
    });
    e.L = e.l;
  }
  const t = Snd.x?.currentTime || 0;
  Snd.note(900, t, 0.35, 0.02, 'sine', 1900);
  Snd.note(85, t + 0.3, 0.6, 0.17, 'triangle', 38);
}
// 住人は、広場をかこんで おどる
function fesWalk(m, g, dt, t) {
  if (m.fi == null) m.fi = G.fes.n++;
  const n = Math.max(10, G.fes.n),
    a = (m.fi / n) * TAU + t * 0.09,
    R = 8.9,
    x = TOWN.x + Math.sin(a) * R,
    z = TOWN.z + Math.cos(a) * R,
    d = hyp(x - g.position.x, z - g.position.z),
    k = Math.min(1, (dt * (d > 3 ? 6 : 3)) / Math.max(d, 0.01));
  if (d > 40) g.position.set(x, townY(), z);
  g.position.x += (x - g.position.x) * k;
  g.position.z += (z - g.position.z) * k;
  const px = g.position.x - P.pos.x,
    pz = g.position.z - P.pos.z,
    pd = hyp(px, pz);
  if (pd < 1.2 && !P.room)
    (g.position.x += (px / Math.max(pd, 0.05)) * dt * 3), (g.position.z += (pz / Math.max(pd, 0.05)) * dt * 3);
  g.position.y = townY() + Math.abs(Math.sin(t * 4.4 + m.fi)) * 0.16;
  g.rotation.y = a + Math.PI + Math.sin(t * 2.2) * 0.7;
}
const STALLN = {
  catch: ['うけとめ キャッチ', 'で あそぶ'],
  mato: ['まとあて', 'で あそぶ'],
  tako: ['たこあげ', 'で あそぶ'],
  omikuji: ['おみくじ', 'を ひく'],
  contest: ['じまんの コンテスト', 'に 出す'],
  ex: ['メダル こうかんじょ', 'を のぞく'],
};
function fesNear(c, D) {
  if (!S.make || P.room || !inTown(P.pos.x, P.pos.z, 40)) return;
  const Y = townY(),
    f = G.fes,
    b = fesAt();
  c(D(b.x, Y, b.z) - 0.3, f ? 'おまつりの あんない' : 'おまつりを ひらく', () => openPanel('fes'));
  if (!f) return;
  EVS[f.k][3].forEach((s, i) => {
    const q = fesSpots()[i + 1];
    if (!q) return;
    const [n, v] = STALLN[s],
      w = s == 'mato' && f.k == 'natsu' ? '金魚すくい' : n;
    c(
      Math.min(D(TOWN.x + q[0] * 0.72, Y, TOWN.z + q[1] * 0.72), D(TOWN.x + q[0] * 1.28, Y, TOWN.z + q[1] * 1.28)),
      `「${w}」${v}`,
      () => useStall(s),
    );
  });
}
const fmed = {}; // きょう その屋台で もらったメダル（さいこう分だけ）
function useStall(s) {
  if (s == 'ex') return openPanel('medal');
  if (s == 'contest') return openPanel('contest');
  if (s == 'omikuji') return omikuji();
  startAsobi(s, {
    skin: G.fes.k,
    fes: 1,
    done(a) {
      const id = townDay() + s + a.skin,
        n = ASOBI[s].med(a),
        add = Math.max(0, n - (fmed[id] || 0));
      fmed[id] = Math.max(n, fmed[id] || 0);
      S.px.md += add;
      setTimeout(() => toast(add ? `メダル +${add}！（いま ${S.px.md}こ）` : 'もっと高い点を出すと、メダルが ふえるよ'), 700);
      save(1);
    },
  });
}
const KUJI = [
  ['大吉', 'なにを やっても うまくいく日！ とびきりの えがおで いこう', 3, ['speed', 'jump']],
  ['中吉', 'わらうと、いいことが もう1つ やってきます', 2, ['jump']],
  ['小吉', 'さがしものは、足もとに。ゆっくり歩いて みましょう', 2, ['speed']],
  ['吉', 'ともだちに 会いに行くと、たのしい一日に', 1, ['friend']],
  ['末吉', 'あとから じわじわ いいことが ふえていきます', 1, ['warm']],
  ['ねこ吉', 'おひるねが 吉。にゃー', 2, ['glide']],
];
function omikuji() {
  if (S.px.om == townDay()) return say('おみくじ', ['おみくじは、1日 1回。また あした 引いてね！'], null);
  S.px.om = townDay();
  const [n, t, m, fx] = KUJI[Math.min(KUJI.length - 1, (Math.random() * KUJI.length) | 0)];
  S.px.md += m;
  giveFx(fx, 300);
  Snd.play('bell');
  popup({ lead: 'ガラガラ……ころん', title: n, text: `${t}。メダル +${m}`, btn: 'やったね', done: hud });
  save(1);
}
MORE.fes = (b) => {
  const now = evNow(),
    f = G.fes,
    L = Object.keys(EVS).filter((k) => k == now || k == 'futsu' || S.px.fe[k] || G.debug);
  b.innerHTML = `<h2>町の おまつり</h2><div class="row"><span>メダル <b>${S.px.md}</b></span></div><button class="btn sub" id="tomed">メダルを こうかんする</button>${
    f
      ? `<div class="q on"><b>「${EVS[f.k][0]}」 かいさい中！</b><small>のこり ${Math.max(0, Math.ceil((FESL - f.t) / 60))}分ほど。輪に入って「おどる」と メダルも もらえるよ</small></div><button class="btn sub" id="fend">おまつりを おわる</button>`
      : ''
  }${L.sort((x, y) => (y == now) - (x == now))
    .map(
      (k) =>
        `<div class="q gq"><b>${EVS[k][0]}${k == now && EVS[k][1] ? '<em class="nw">いまの季節</em>' : ''}</b><small>${EVS[k][4]}</small><div class="gb"><button class="mini" data-f="${k}" ${f ? 'disabled' : ''}>ひらく</button></div></div>`,
    )
    .join('')}<h2>おまつり カレンダー</h2>${Object.keys(EVS)
    .filter((k) => EVS[k][1])
    .map(
      (k) =>
        `<div class="q ${S.px.fe[k] ? '' : 'done'}"><b>${EVS[k][0]}</b><small>${dayW(EVS[k][1])}〜${dayW(EVS[k][2])}${S.px.fe[k] ? '・いつでも ひらける' : ''}</small></div>`,
    )
    .join('')}<p>その季節に1回ひらくと、つぎからは いつでも ひらけます。おまつりは 4分ほど。さいごに 花火が あがります。</p>`;
  $('#tomed').onclick = () => openPanel('medal');
  if (f) $('#fend').onclick = () => (closePanel(), endFes('おまつりを おわりました'));
  for (const e of b.querySelectorAll('[data-f]')) e.onclick = () => startFes(e.dataset.f);
};
MORE.medal = (b) => {
  const now = G.fes?.k || evNow(),
    own = (k) => (PRIZE[k][2] ? S.homes.some((h) => k in h.own || h.items.some((i) => i.k == k)) : S.items[k]);
  b.innerHTML = `<h2>メダル こうかんじょ</h2><div class="row"><span>メダル <b>${S.px.md}</b></span></div>${Object.keys(EVS)
    .map((k) => {
      const L = Object.keys(PRIZE).filter((p) => PRIZE[p][0] == k),
        ok = k == 'futsu' || k == now || S.px.fe[k];
      return `<h2>${EVS[k][0]}</h2><div class="grid">${L.map((p) => {
        const [, n, fu] = PRIZE[p],
          o = own(p);
        return `<button class="it kn" data-p="${p}" ${!ok || (o && !fu) || S.px.md < n ? 'disabled' : ''}><canvas data-${fu ? 'u' : 't'}="${p}" width="160" height="160"></canvas><b>${ok ? (fu ? FURN[p][0] : ITEMS[p].n) : '？？？'}</b><small>${!ok ? `${dayW(EVS[k][1])}から` : o && !fu ? 'もっている' : `メダル ${n}`}</small></button>`;
      }).join('')}</div>`;
    })
    .join('')}`;
  for (const e of b.querySelectorAll('[data-p]'))
    e.onclick = () => {
      const p = e.dataset.p,
        [, n, fu] = PRIZE[p];
      if (S.px.md < n) return;
      S.px.md -= n;
      Snd.play('win');
      if (fu) giveFurn(p), toast(`「${FURN[p][0]}」を もらった！ もようがえの「ごほうび」から かざれるよ`);
      else giveItem(p);
      save(1);
      redraw();
    };
  thumbQ = [...b.querySelectorAll('[data-u],[data-t]')];
};
// ---- コンテスト ---- 料理か 花かざりを1つ
MORE.contest = (b) => {
  const done = S.px.ct == townDay(),
    D_ = Object.keys(S.dish).filter((k) => S.dish[k]),
    H_ = hanaIds();
  b.innerHTML = `<h2>じまんの コンテスト</h2><p>${done ? 'きょうは もう 出しました。また あした！' : 'りょうりか 花かざりを 1つ 見せて、しんさいんに 点をつけてもらおう。りょうりは 食べてもらいます。'}</p><div class="grid">${D_.map((k) => `<button class="it" data-c="d_${k}" ${done ? 'disabled' : ''}><canvas data-y="d_${k}" width="160" height="160"></canvas><b>${DISH[k][0]}</b><small>×${S.dish[k]}</small></button>`).join('')}${H_.map((k) => `<button class="it" data-c="h_${k}" ${done ? 'disabled' : ''}><canvas data-t="${k}" width="160" height="160"></canvas><b>${esc(S.mk.w[k].n)}</b><small>花かざり</small></button>`).join('')}</div>${D_.length + H_.length ? '' : '<p>さくら村の「おなべ」で りょうりを作るか、クラフト屋さんで 花かざりを作って、また来てね。</p>'}`;
  for (const e of b.querySelectorAll('[data-c]')) e.onclick = () => judgeC(e.dataset.c[0], e.dataset.c.slice(2));
  thumbQ = [...b.querySelectorAll('[data-y],[data-t]')];
};
function judgeC(t, k) {
  if (S.px.ct == townDay()) return;
  let s;
  if (t == 'd') {
    if (!S.dish[k]) return;
    if (!--S.dish[k]) delete S.dish[k];
    const N = Object.entries(DISH[k][1]);
    s = 14 + N.length * 3 + N.reduce((a, [c, n]) => a + n * ((CROPS[c]?.[1] || 6) / 4), 0);
  } else {
    const d = S.mk.w[k],
      L = d.d.split('.').filter(Boolean);
    s = 12 + kinds(L).size * 2.4 + L.length * 0.5 + new Set(L.filter(isBred)).size * 2 + (d.e ? 1.5 : 0);
  }
  S.px.ct = townDay();
  closePanel();
  const J = Object.keys(S.town.r)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((r) => RES[r].n),
    who = [...J, 'さくら村のモモ', 'クラフト屋のハリ', 'ポン'].slice(0, 3),
    P_ = who.map(() => clamp(Math.round(s / 3 + (Math.random() - 0.35) * 2.4), 4, 10)),
    sum = P_.reduce((a, v) => a + v, 0),
    r = sum >= 27 ? 0 : sum >= 22 ? 1 : 2,
    W = [
      ['すばらしい！ 言うこと なしです！', 'これは 名人の作品だ！', 'ずっと 見ていたいなあ'],
      ['とっても すてき！', 'くふうが いっぱいだね', 'もう1つ ほしいくらい！'],
      ['あたたかい 気持ちに なりました', 'がんばって 作ったんだね', 'つぎも たのしみ！'],
    ];
  say(
    'しかいの うさぎ',
    [
      'それでは、しんさの けっかを はっぴょうします！',
      ...who.map((n, i) => `${n}：${P_[i]}点！「${W[P_[i] > 8 ? 0 : P_[i] > 6 ? 1 : 2][i]}」`),
    ],
    () => {
      const m = [8, 5, 3][r];
      S.px.md += m;
      S.pearls += [120, 70, 40][r];
      P.dance = 4;
      Snd.play('win');
      puff(P.pos, 60, ['#ffe27a', '#ff9cc0', '#fff', '#8fe0ff'], { s: 5, vy: 7 });
      popup({
        lead: `ごうけい ${sum}点`,
        title: ['金しょう！', '銀しょう！', '銅しょう！'][r],
        text: `メダル ${m}こ と しんじゅ ${[120, 70, 40][r]}こを もらった！`,
        btn: 'うれしい！',
        done: hud,
      });
      save(1);
    },
  );
}
