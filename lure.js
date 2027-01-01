'use strict';
// ルアー: 工房で つくって、つりの前に えらぶ。ルアーごとに、かかるものが まるで かわる
// [名前, 素材(1回ぶん), 効果, 色, もよう] どれも 1回 つりあげると 1つ へる
const LURE = {
  taba: ['たばねルアー', { tsuru: 1, ki: 2 }, 'ちいさめの魚が 3〜6ぴき、まとめて つれる', '#5fb84c', '#ffe27a'],
  jisha: ['じしゃくルアー', { ishi: 3, garasu: 1 }, 'しずんだ物が くっついてくる。素材・家具・船のきっぷ', '#ff4a5a', '#e8eef4'],
  gou: ['豪華なルアー', { houseki: 1, kohaku: 1, hoshi: 1 }, 'その水べの ぬし、専用の 巨大魚だけが かかる', '#b05cff', '#ffd34d'],
  ou: ['黄金ルアー', { kohaku: 2, garasu: 2, houseki: 1 }, '宝箱だけが つれる。まれに 黄金の大宝箱も', '#ffc83a', '#fff6c0'],
  fushi: ['ふしぎルアー', { tsuki: 1, kinoko: 2 }, '人魚や さかさま魚。へんな魚だけが つれる', '#5fd8e0', '#ff8fd0'],
  hone: ['ほねルアー', { kaseki: 1, ishi: 2 }, '骨の魚や 古代の魚が つれる。まれに なぞの化石も', '#f4ead0', '#c8b088'],
  ryori: ['料理ルアー', { ki: 1, wata: 1 }, 'のせた料理が 大好物の魚が、大きい体で やってくる', '#ff9a4a', '#ffffff'],
  upa: [
    'うぱルアー',
    { wata: 2, hana: 2 },
    'つられるのは、うぱの ほう！ 水の中を 泳いで、しんじゅや 魚を つかまえる',
    '#ff9cb8',
    '#ff5a8a',
  ],
  den: [
    '伝説のルアー',
    { houseki: 2, hoshi: 2, kohaku: 2, tsuki: 2 },
    'このルアーでしか 会えない、さいごの1ぴき',
    '#ffffff',
    '#ffd34d',
  ],
};
const LUFIRST = ['taba', 'jisha', 'gou'];
const freshLu = () => ({
  lure: {
    on: '', // いま つけているルアー
    v: 2,
    n: {}, // のこり回数
    ds: {}, // 料理ルアーに のせた料理ごとの のこり回数
    r: Object.fromEntries(LUFIRST.map((k) => [k, 1])), // しっている レシピ
    d: '', // いま えらんでいる料理ルアー
    bt: 0, // つった ながぐつ
    kw: 0, // 長ぐつの王さまが 待っている
  },
});
function cleanLu(o, f, num, obj) {
  Object.assign(f, freshLu());
  const n = obj(o.lure),
    l = f.lure,
    has = (a, q) => Object.prototype.hasOwnProperty.call(a, q);
  const cnt = (o_, k) => (has(obj(o_), k) ? Math.round(num(o_[k], 0, 99, 0)) : 0);
  for (const k in LURE) {
    if (has(obj(n.r), k) && n.r[k]) l.r[k] = 1;
    let c = cnt(n.n, k);
    // 前の版: 1こで 3回 か、ずっと使えるもの だった
    if (c && n.v != 2) c = ['taba', 'jisha', 'hone'].includes(k) ? 5 : Math.min(99, (c - 1) * 3 + (cnt(n.u, k) || 3));
    if (c) l.n[k] = c;
  }
  for (const k in DISH) if (cnt(n.ds, k)) l.ds[k] = cnt(n.ds, k);
  if (typeof n.d == 'string' && has(DISH, n.d)) l.d = n.d;
  if (n.v != 2 && l.d && l.n.ryori) l.ds[l.d] = l.n.ryori;
  luSum(l);
  if (typeof n.on == 'string' && has(LURE, n.on) && l.n[n.on] > 0) l.on = n.on;
  l.bt = Math.round(num(n.bt, 0, 9, 0));
  l.kw = n.kw ? 1 : 0;
}
// 料理ルアーの 合計と、えらんでいる料理を そろえる
function luSum(l) {
  const t = Object.values(l.ds).reduce((a, b) => a + b, 0);
  if (t) l.n.ryori = t;
  else delete l.n.ryori;
  if (!l.ds[l.d]) l.d = Object.keys(l.ds)[0] || '';
}
const luLeft = (k) => S.lure.n[k] || 0;
function luUse(k) {
  const L = S.lure;
  if (!L.n[k]) return;
  if (k == 'ryori') {
    if (--L.ds[L.d] <= 0) delete L.ds[L.d];
    luSum(L);
  } else if (--L.n[k] <= 0) delete L.n[k];
  if (!L.n[k]) {
    if (L.on == k) L.on = '';
    setTimeout(() => toast(`「${LURE[k][0]}」を つかいきった。また つくろう`), 1500);
  }
}
// まだ しらない レシピを 1つ おぼえる
const luUnknown = () => Object.keys(LURE).filter((k) => k != 'den' && !S.lure.r[k]);
function luLearn(k) {
  const L = luUnknown();
  k ??= L[(Math.random() * L.length) | 0];
  if (!k) return null;
  S.lure.r[k] = 1;
  return `ルアーのレシピ「${LURE[k][0]}」`;
}

// ---- ルアーの形 ---- 長さ 1 くらい
const hookP = (z, y = 0) => [
  part(cyl(0.02, 0.02, 0.2, 6), { c: '#c8ccd8', p: [0, y - 0.1, z] }),
  part(tor(0.09, 0.02, 5, 12, Math.PI * 1.2), { c: '#c8ccd8', p: [0.09, y - 0.2, z], r: [0, 0, Math.PI] }),
];
const plug = (a, b) => [
  part(sph(0.26, 18, 12), { c: a, t: b, s: [0.75, 0.85, 1.9] }),
  part(cone(0.2, 0.3, 4), { c: b, p: [0, 0.02, -0.58], r: [Math.PI / 2, 0, 0], s: [0.2, 1, 1] }),
  ...LR((s) => [
    part(sph(0.075, 10, 8), { c: '#fff', p: [s * 0.15, 0.06, 0.3] }),
    part(sph(0.045, 8, 6), { c: '#1f1a2b', p: [s * 0.19, 0.07, 0.33] }),
  ]).flat(),
  part(tor(0.05, 0.018, 5, 12), { c: '#c8ccd8', p: [0, 0.04, 0.54], r: [0, Math.PI / 2, 0] }),
  ...hookP(0.1, -0.16),
  ...hookP(-0.3, -0.1),
];
const LUG = {
  taba: (a, b) => [
    part(cyl(0.02, 0.02, 0.9, 6), { c: '#c8ccd8', r: [0, 0, Math.PI / 2], p: [0, 0.25, 0] }),
    ...[-0.4, -0.13, 0.13, 0.4].flatMap((x, i) => [
      part(sph(0.11, 12, 8), {
        c: [a, b, '#ff8a7a', '#7fc8f0'][i],
        t: '#ffffff',
        p: [x, 0.02 - (i % 2) * 0.12, 0],
        s: [0.8, 1, 1.5],
      }),
      part(cone(0.09, 0.2, 5), { c: b, p: [x, -0.16 - (i % 2) * 0.12, 0] }),
    ]),
  ],
  jisha: (a, b) => [
    part(tor(0.3, 0.12, 10, 22, Math.PI), { c: a, t: '#ff8a8a', p: [0, 0, 0] }),
    ...LR((s) => [
      part(cyl(0.12, 0.12, 0.2, 14), { c: a, p: [s * 0.3, -0.1, 0] }),
      part(cyl(0.123, 0.123, 0.16, 14), { c: b, k: 1.1, p: [s * 0.3, -0.27, 0] }),
    ]).flat(),
    part(tor(0.06, 0.02, 6, 12), { c: '#c8ccd8', p: [0, 0.46, 0] }),
  ],
  gou: (a, b) => [
    ...plug(a, '#f0d8ff'),
    ...range(6).map((i) =>
      part(new T.OctahedronGeometry(0.07), {
        c: ['#ff6a8a', '#5fe0f0', '#ffe27a'][i % 3],
        k: 1.4,
        p: [(i % 2 ? 1 : -1) * 0.17, 0.02 + (i % 3) * 0.05, 0.05 - i * 0.07],
      }),
    ),
    part(tor(0.2, 0.03, 6, 20), { c: b, k: 1.2, p: [0, 0, 0.16], s: [0.9, 1.05, 1] }),
    part(cone(0.1, 0.2, 5), { c: b, k: 1.2, p: [0, 0.3, 0.1] }),
  ],
  ou: (a, b) => [...plug(a, b), part(star(0.13, 0.05), { c: '#ffffff', k: 1.3, p: [0, 0.3, 0] })],
  fushi: (a, b) => [
    part(sph(0.27, 16, 12), { c: b, t: '#ffe0f4', p: [0, 0.12, 0], s: [1, 0.8, 1] }),
    ...range(6).map((i) =>
      part(new T.CapsuleGeometry(0.035, 0.32, 3, 6), {
        c: a,
        t: '#ffffff',
        p: [Math.cos(i * 1.05) * 0.17, -0.2, Math.sin(i * 1.05) * 0.17],
        r: [Math.sin(i * 1.05) * 0.4, 0, -Math.cos(i * 1.05) * 0.4],
      }),
    ),
    part(sph(0.11, 12, 8), { c: '#fff', p: [0, 0.12, 0.23] }),
    part(sph(0.06, 8, 6), { c: '#6a3ac0', p: [0, 0.12, 0.32] }),
  ],
  hone: (a, b) => [
    part(cyl(0.035, 0.035, 0.9, 8), { c: a, t: '#fff', r: [Math.PI / 2, 0, 0] }),
    ...range(4).map((i) =>
      part(new T.CapsuleGeometry(0.025, 0.4 - i * 0.07, 3, 6), { c: a, t: '#fff', p: [0, 0, 0.12 - i * 0.15] }),
    ),
    part(sph(0.18, 14, 10), { c: a, t: '#fff', p: [0, 0, 0.42], s: [0.8, 1, 1] }),
    ...LR((s) => part(sph(0.05, 8, 6), { c: '#2a2030', p: [s * 0.12, 0.04, 0.5] })),
    part(cone(0.2, 0.22, 3), { c: b, p: [0, 0, -0.48], r: [Math.PI / 2, 0, 0], s: [0.25, 1, 1] }),
  ],
  ryori: (a, b) => [
    part(cyl(0.4, 0.26, 0.1, 22), { c: b, p: [0, -0.05, 0] }),
    part(tor(0.38, 0.03, 6, 24), { c: a, p: [0, 0, 0], r: [Math.PI / 2, 0, 0] }),
    ...range(5).map((i) =>
      part(sph(0.13, 10, 8), {
        c: ['#ff8a4a', '#8fd070', '#ffe27a', '#ff6a7a', '#ffffff'][i],
        p: [Math.cos(i * 1.257) * 0.16, 0.07, Math.sin(i * 1.257) * 0.16],
      }),
    ),
    ...hookP(0, -0.08),
  ],
  upa: (a, b) => [
    part(sph(0.26, 18, 12), { c: a, t: '#ffd6e2', p: [0, 0.05, 0.12], s: [1.15, 0.88, 1] }),
    part(sph(0.17, 12, 9), { c: a, p: [0, -0.02, -0.18], s: [0.9, 0.9, 1.5] }),
    ...LR((s) => [
      ...range(3).map((i) =>
        part(new T.CapsuleGeometry(0.03, 0.17, 3, 6), {
          c: b,
          p: [s * 0.34, 0.16 - i * 0.12, 0.06],
          r: [0, 0, -s * (1 + i * 0.35)],
        }),
      ),
      part(sph(0.035, 8, 6), { c: '#4a1a2b', p: [s * 0.13, 0.08, 0.36] }),
    ]).flat(),
    part(cone(0.13, 0.4, 5), { c: b, p: [0, 0, -0.5], r: [-Math.PI / 2, 0, 0], s: [0.3, 1, 1] }),
  ],
  den: (a, b) => [
    part(star(0.42, 0.14), { c: b, t: '#ffffff', k: 1.5, p: [0, 0, -0.07] }),
    part(sph(0.17, 16, 12), { c: '#8fe0ff', t: '#ffffff', k: 1.3, p: [0, 0, 0.05] }),
    part(tor(0.46, 0.025, 6, 32), { c: '#ff9cd0', t: '#8fe0ff', k: 1.3, r: [0.5, 0.3, 0] }),
    ...LR((s) => part(cone(0.12, 0.42, 4), { c: a, k: 1.2, p: [s * 0.48, 0.12, 0], r: [0, 0, -s * 1.1], s: [1, 1, 0.3] })),
  ],
};
const luIcon = (k) => LUG[k](LURE[k][3], LURE[k][4]);

// ---- ルアーだけの魚 ---- 場所のところは どの水べとも合わないので、ふつうには つれない
const uF = (n, where, d, cm, a, b, k, h) => [n, where, '', '', '', d, cm, a, b, k, h];
const LUFISH = {
  u_osama: uF(
    'みずうみ大王',
    'lu',
    4,
    [1000, 1250],
    '#4f9a7a',
    '#ffe08a',
    'uosama',
    '湖・川・湿地で、豪華なルアー。かんむりが 本体という うわさ',
  ),
  u_shima: uF(
    'しまクジラウオ',
    'lu',
    4,
    [2100, 2500],
    '#4a7fb0',
    '#e8f4fa',
    'ushima',
    '島の海で、豪華なルアー。せなかの島には、ヤシの木も はえている',
  ),
  u_shan: uF(
    'シャンデリア竜魚',
    'lu',
    4,
    [1300, 1600],
    '#ff7ab0',
    '#ffe9a8',
    'ushan',
    'にじの島の海で、豪華なルアー。うろこが ぜんぶ 宝石',
  ),
  u_niji: uF(
    'にじオーロラエイ',
    'lu',
    4,
    [1500, 1850],
    '#6a5ae0',
    '#c8fff0',
    'uniji',
    '雲の泉や 星の水べで、豪華なルアー。はばたくと オーロラが でる',
  ),
  u_yoroi: uF(
    'ヨロイ大帝',
    'lu',
    4,
    [1700, 2050],
    '#8a6a4a',
    '#ffcf6a',
    'uyoroi',
    '千年まえや 地下の水べで、豪華なルアー。だれにも まけたことがない',
  ),
  u_ningyo: uF('人魚の プクリ', 'lu', 3, [70, 95], '#ff9ac0', '#5fd0c8', 'uningyo', 'ふしぎルアー。つったら、まず あやまろう'),
  u_saka: uF('さかさまウオ', 'lu', 2, [30, 60], '#ffb04a', '#fff4d8', 'usaka', 'ふしぎルアー。じぶんでは ふつうの つもり'),
  u_ossan: uF('おじさんウオ', 'lu', 2, [40, 75], '#e8b890', '#8a9ab0', 'uossan', 'ふしぎルアー。つるたびに ひとこと しゃべる'),
  u_ashi: uF('ダッシュウオ', 'lu', 2, [50, 90], '#6fc8f0', '#ffffff', 'uashi', 'ふしぎルアー。つったとたんに 走って にげる'),
  u_tai: uF('およぐ たいやき', 'lu', 2, [20, 40], '#d8924a', '#f4c880', 'utai', 'ふしぎルアー。しっぽまで あんこ'),
  u_sushi: uF('おすしウオ', 'lu', 2, [18, 36], '#ff7a5a', '#fffaf0', 'usushi', 'ふしぎルアー。わさびは、さびぬき'),
  u_upa: uF('うぱそっくりウオ', 'lu', 3, [60, 62], '#ffb8cc', '#ff5a8a', 'uupa', 'ふしぎルアー。ぼうしまで まねしてくる'),
  u_king: uF('長ぐつの 王さま', 'lu', 3, [120, 180], '#5f7f4a', '#ffd34d', 'uking', 'ながぐつを 10足 つると、つぎに あらわれる'),
  u_hone: uF('ほねウオ', 'lu', 2, [30, 80], '#f4ead0', '#c8b088', 'uhone', 'ほねルアー。からだは ほねだけ、元気は 100ぴきぶん'),
  u_honek: uF(
    'ほねクジラ',
    'lu',
    4,
    [700, 1100],
    '#f4ead0',
    '#9adfff',
    'uhonek',
    'ほねルアー。まれに しずかに うかんでくる。むねの中に 青い火',
  ),
  u_last: uF(
    'はじまりの 大うぱ',
    'lu',
    4,
    [2800, 3000],
    '#ffd0de',
    '#ffd34d',
    'ulast',
    '伝説のルアー。せかいで さいしょに 泳いだ うぱ',
  ),
};
Object.assign(FISH, LUFISH);
const LUALL = Object.keys(LUFISH),
  LUBIG = LUALL.slice(0, 5),
  LUODD = ['u_ningyo', 'u_saka', 'u_ossan', 'u_ashi', 'u_tai', 'u_sushi', 'u_upa'];
const uEye = (x, y, z, r = 0.09) => fEye(x, y, z, r);
const crownP = (y, z, s = 1, c = '#ffd34d') => [
  part(cyl(0.2 * s, 0.17 * s, 0.12 * s, 18), { c, t: '#fff0a0', k: 1.15, p: [0, y, z] }),
  ...range(6).map((i) =>
    part(cone(0.045 * s, 0.15 * s, 5), {
      c,
      k: 1.15,
      p: [Math.cos(i * 1.047) * 0.17 * s, y + 0.12 * s, z + Math.sin(i * 1.047) * 0.17 * s],
    }),
  ),
  ...range(6).map((i) =>
    part(sph(0.028 * s, 8, 6), {
      c: ['#ff5a7a', '#5fd8f0', '#8fd070'][i % 3],
      k: 1.4,
      p: [Math.cos(i * 1.047) * 0.2 * s, y, z + Math.sin(i * 1.047) * 0.2 * s],
    }),
  ),
];
const tailP = (c, t, z, s = 1) =>
  LR((q) =>
    part(sph(0.32 * s, 14, 9), { c, t, p: [0, q * 0.24 * s, z - 0.18 * s], r: [q * -0.75, 0, 0], s: [0.14, 0.62, 1.15] }),
  );
Object.assign(FISHG, {
  uosama: (a, b) => [
    part(sph(0.52, 26, 18), { c: b, t: a, s: [0.78, 0.9, 1.75] }),
    ...range(3).flatMap((j) =>
      range(9).map((i) =>
        part(sph(0.13, 9, 6), {
          c: j % 2 ? a : '#6fc09a',
          t: b,
          p: [Math.cos(0.5 + i * 0.27) * 0.4, Math.sin(0.5 + i * 0.27) * 0.45, 0.25 - j * 0.36],
          s: [1, 0.7, 1.4],
        }),
      ),
    ),
    ...tailP(a, b, -0.86, 1.4),
    part(sph(0.4, 14, 9), { c: a, t: b, p: [0, 0.48, -0.2], s: [0.12, 0.8, 1.3], r: [-0.3, 0, 0] }),
    ...LR((s) => [
      part(sph(0.3, 12, 8), { c: a, t: b, p: [s * 0.46, -0.14, 0.2], r: [0, s * 0.7, s * 0.5], s: [0.16, 0.7, 1.1] }),
      ...range(6).map((i) =>
        part(sph(0.035, 7, 5), {
          c: '#fff6e0',
          p: [s * (0.14 + i * 0.07), -0.12 - i * 0.05, 0.86 + Math.sin(i * 0.7) * 0.08],
          s: [1, 1, 1.6],
        }),
      ),
    ]).flat(),
    part(tor(0.17, 0.045, 8, 20, Math.PI), { c: '#ff9a8a', p: [0, -0.06, 0.86], r: [0.2, 0, Math.PI] }),
    ...uEye(0.26, 0.16, 0.72, 0.1),
    ...crownP(0.54, 0.46, 1.5),
  ],
  ushima: (a, b) => [
    part(sph(0.55, 28, 18), { c: b, t: a, s: [0.95, 0.72, 1.7] }),
    part(sph(0.24, 14, 10), { c: a, p: [0, 0.02, -0.92], s: [0.8, 0.6, 1.4] }),
    ...LR((s) => [
      part(sph(0.34, 12, 8), { c: a, p: [s * 0.24, 0.06, -1.28], r: [0, -s * 0.7, 0], s: [0.9, 0.14, 0.55] }),
      part(sph(0.34, 12, 8), { c: a, p: [s * 0.62, -0.12, 0.2], r: [0, s * 0.4, -s * 0.4], s: [1.1, 0.14, 0.5] }),
    ]).flat(),
    // せなかの島
    part(sph(0.4, 20, 10), { c: '#f4dfa0', p: [0, 0.3, 0], s: [0.95, 0.4, 1.5] }),
    part(sph(0.34, 18, 10), { c: '#6fc85a', t: '#b8f080', p: [0, 0.38, -0.05], s: [0.9, 0.42, 1.4] }),
    ...[
      [-0.12, 0.2, 0.42],
      [0.14, -0.26, 0.34],
    ].flatMap(([x, z, h]) => [
      part(cyl(0.022, 0.034, h, 6), { c: '#a8744a', p: [x, 0.5 + h / 2, z], r: [0, 0, x] }),
      ...range(6).map((i) =>
        part(sph(0.13, 8, 5), {
          c: '#3fa050',
          t: '#a8f070',
          p: [x - x * h + Math.cos(i * 1.047) * 0.11, 0.5 + h, z + Math.sin(i * 1.047) * 0.11],
          r: [0, -i * 1.047, -0.4],
          s: [1.2, 0.16, 0.5],
        }),
      ),
    ]),
    part(box(0.13, 0.11, 0.13), { c: '#fff4e0', p: [0.02, 0.57, 0] }),
    part(cone(0.13, 0.1, 4), { c: '#ff6a5a', p: [0.02, 0.67, 0], r: [0, 0.785, 0] }),
    ...range(4).map((i) =>
      part(sph(0.07, 9, 7), { c: '#d8f4ff', t: '#ffffff', p: [(i % 2 ? 1 : -1) * 0.05, 0.42 + i * 0.09, 0.62 - i * 0.02] }),
    ),
    ...range(7).map((i) =>
      part(box(0.02, 0.02, 0.8), { c: '#c8dce8', p: [(i - 3) * 0.11, -0.34 + Math.abs(i - 3) * 0.03, 0.4] }),
    ),
    ...uEye(0.44, 0.02, 0.62, 0.06),
  ],
  ushan: (a, b) => [
    ...range(17).map((i) => {
      const t = i / 16;
      return part(sph(0.26 * (1 - t * 0.72) * (i < 2 ? 0.95 : 1), 14, 10), {
        c: a,
        t: b,
        p: [0, Math.sin(t * 7) * 0.22, 0.8 - t * 2.3],
        s: [0.85, 1, 1],
      });
    }),
    ...range(22).map((i) => {
      const t = i / 22,
        y = Math.sin(t * 7) * 0.22;
      return part(new T.OctahedronGeometry(0.075 * (1.15 - t * 0.7)), {
        c: ['#5fe0f0', '#ffe27a', '#ff6a9a', '#a88aff', '#8ff0a0'][i % 5],
        k: 1.5,
        p: [(i % 2 ? 1 : -1) * 0.2 * (1 - t * 0.7), y + 0.09, 0.72 - t * 2.2],
      });
    }),
    ...range(7)
      .map((i) => {
        const t = i / 7,
          y = Math.sin(t * 7) * 0.22;
        return [
          part(cyl(0.008, 0.008, 0.26, 4), { c: '#ffd34d', p: [0, y - 0.34 + t * 0.12, 0.5 - t * 1.8] }),
          part(sph(0.055, 9, 7), { c: '#fff2b0', t: '#fff', k: 1.8, p: [0, y - 0.5 + t * 0.14, 0.5 - t * 1.8] }),
        ];
      })
      .flat(),
    ...LR((s) => [
      ...limb([s * 0.12, 0.18, 0.84], [s * 0.3, 0.52, 0.62], 0.035, 0.012, '#ffd34d'),
      ...limb([s * 0.2, 0.35, 0.74], [s * 0.38, 0.38, 0.6], 0.022, 0.01, '#ffd34d'),
      part(sph(0.34, 12, 8), {
        c: '#ffd0ea',
        t: '#ffffff',
        p: [s * 0.4, 0.06, 0.3],
        r: [0, s * 0.6, s * 0.6],
        s: [0.09, 0.6, 1.1],
      }),
      ...range(6).map((i) =>
        part(sph(0.022, 6, 5), {
          c: '#ffd34d',
          p: [s * (0.12 + i * 0.06), -0.06 - Math.sin(i) * 0.05, 1.0 + i * 0.03],
          s: [1.5, 1, 1],
        }),
      ),
    ]).flat(),
    ...tailP('#ff9cd0', '#ffffff', -1.5, 1.1),
    ...uEye(0.17, 0.1, 0.96, 0.07),
  ],
  uniji: (a, b) => [
    part(sph(0.4, 20, 12), { c: b, t: a, s: [0.9, 0.4, 1.4] }),
    ...LR((s) =>
      range(8).map((i) =>
        part(sph(0.24, 12, 8), {
          c: ['#6a5ae0', '#5f8af0', '#5fc8f0', '#5fe0b0', '#a8f080', '#ffe27a', '#ffb06a', '#ff8ab8'][i],
          t: '#ffffff',
          k: 1.2,
          p: [s * (0.3 + i * 0.15), 0.02 + Math.sin(i * 0.5) * 0.16, 0.12 - i * 0.05],
          s: [0.6, 0.16, 1.9 - i * 0.17],
          r: [0, 0, s * 0.18],
        }),
      ),
    ).flat(),
    ...range(14).map((i) =>
      part(sph(0.05 - i * 0.0025, 8, 6), {
        c: i % 2 ? a : '#8ff0e0',
        k: 1.2,
        p: [Math.sin(i * 0.5) * 0.08, 0.03, -0.6 - i * 0.1],
        s: [1, 1, 1.5],
      }),
    ),
    ...range(16).map((i) =>
      part(new T.OctahedronGeometry(0.03), { c: '#fffbe0', k: 1.8, p: [Math.sin(i * 2.4) * 0.8, 0.14, Math.cos(i * 1.7) * 0.4] }),
    ),
    ...LR((s) => part(cone(0.09, 0.3, 6), { c: a, p: [s * 0.16, 0, 0.66], r: [Math.PI / 2, 0, 0] })),
    ...uEye(0.17, 0.13, 0.46, 0.06),
  ],
  uyoroi: (a, b) => [
    part(sph(0.5, 24, 16), { c: b, t: a, s: [0.82, 0.86, 1.7] }),
    ...range(6).map((i) =>
      part(new T.SphereGeometry(0.52 - i * 0.045, 20, 8, 0, TAU, 0, 1.5), {
        c: i % 2 ? '#b8823a' : '#8a5a34',
        t: b,
        p: [0, 0.02, 0.42 - i * 0.26],
        s: [0.92, 0.98, 0.5],
        r: [-0.35, 0, 0],
      }),
    ),
    ...range(7).map((i) =>
      part(cone(0.07, 0.34 - Math.abs(i - 2) * 0.03, 6), {
        c: '#fff0d0',
        t: '#ffffff',
        p: [0, 0.54 - i * 0.045, 0.5 - i * 0.24],
        r: [-0.45, 0, 0],
      }),
    ),
    ...LR((s) => [
      part(cone(0.09, 0.5, 8), { c: '#fff0d0', t: '#ffffff', p: [s * 0.36, 0.34, 0.8], r: [0.95, 0, -s * 0.5] }),
      part(sph(0.34, 12, 8), { c: '#8a5a34', t: b, p: [s * 0.5, -0.16, 0.12], r: [0, s * 0.5, s * 0.5], s: [0.2, 0.66, 1] }),
      ...range(4).map((i) =>
        part(cone(0.045, 0.16, 5), { c: '#fffaf0', p: [s * (0.06 + i * 0.075), -0.1, 0.98 - i * 0.05], r: [Math.PI, 0, 0] }),
      ),
    ]).flat(),
    part(cone(0.1, 0.46, 8), { c: '#fff0d0', t: '#ffffff', p: [0, 0.28, 1.0], r: [1.0, 0, 0] }),
    ...tailP('#8a5a34', b, -0.92, 1.3),
    ...LR((s) => [
      part(sph(0.095, 10, 8), { c: '#fff2a0', k: 1.4, p: [s * 0.29, 0.12, 0.74] }),
      part(sph(0.05, 8, 6), { c: '#7a1a1a', p: [s * 0.34, 0.12, 0.79] }),
    ]).flat(),
  ],
  uningyo: (a, b) => [
    ...range(9).map((i) =>
      part(sph(0.2 - i * 0.017, 14, 9), {
        c: b,
        t: '#c0fff4',
        p: [0, -0.04 + Math.sin(i * 0.4) * 0.05, -0.1 - i * 0.13],
        s: [1, 1, 1.1],
      }),
    ),
    ...LR((s) =>
      part(sph(0.22, 12, 8), { c: b, t: '#ffffff', p: [s * 0.17, 0, -1.34], r: [0, -s * 0.6, 0], s: [0.55, 0.12, 1.1] }),
    ),
    part(sph(0.19, 14, 10), { c: '#ffe0cc', p: [0, 0, 0.12], s: [0.95, 0.9, 1.2] }),
    ...LR((s) => [
      part(sph(0.085, 10, 8), { c: '#ff8fb8', t: '#fff', p: [s * 0.09, 0.13, 0.17] }),
      ...limb([s * 0.17, 0.02, 0.26], [s * 0.4, 0.14, 0.42], 0.05, 0.04, '#ffe0cc'),
    ]).flat(),
    part(sph(0.28, 20, 14), { c: '#ffe6d4', p: [0, 0.06, 0.56], s: [1.05, 0.95, 0.95] }),
    part(sph(0.31, 18, 12), { c: a, t: '#ffc8dc', p: [0, 0.13, 0.47], s: [1.08, 0.95, 0.92] }),
    ...LR((s) => [
      part(sph(0.13, 12, 8), { c: a, t: '#ffc8dc', p: [s * 0.31, 0, 0.4], s: [0.8, 1.9, 0.9] }),
      part(sph(0.045, 9, 7), { c: '#3a2a5a', p: [s * 0.12, 0.05, 0.815], s: [0.9, 1.3, 0.6] }),
      part(sph(0.035, 8, 6), { c: '#ff9aa8', p: [s * 0.19, -0.05, 0.785], s: [1.2, 0.7, 0.5] }),
    ]).flat(),
    part(star(0.1, 0.03), { c: '#ffd34d', k: 1.2, p: [0.2, 0.35, 0.62] }),
  ],
  usaka: (a, b) => {
    const L = [
      part(sph(0.45, 20, 14), { c: b, t: a, s: [0.72, 0.85, 1.35] }),
      ...tailP(a, b, -0.55, 1),
      part(sph(0.26, 12, 8), { c: a, p: [0, 0.4, -0.05], s: [0.14, 0.8, 1.2] }),
      ...LR((s) => part(sph(0.2, 10, 8), { c: a, p: [s * 0.34, -0.05, 0.05], r: [0, s * 0.6, s * 0.4], s: [0.2, 0.7, 1] })),
      ...uEye(0.23, 0.12, 0.42, 0.09),
      part(tor(0.09, 0.025, 6, 14, Math.PI), { c: '#c8583a', p: [0, -0.1, 0.58], r: [0, 0, Math.PI] }),
    ];
    return L.map((g) => g.rotateZ(Math.PI));
  },
  uossan: (a, b) => [
    part(sph(0.42, 20, 14), { c: b, t: '#c8d4e0', p: [0, 0, -0.25], s: [0.78, 0.85, 1.3] }),
    part(sph(0.4, 20, 14), { c: a, t: '#ffdcc0', p: [0, 0.02, 0.3], s: [0.88, 0.98, 0.72] }),
    ...tailP(b, '#e0e8f0', -0.78, 1),
    part(sph(0.12, 12, 9), { c: '#f0a080', p: [0, 0, 0.62], s: [0.9, 1, 0.9] }),
    ...LR((s) => [
      part(sph(0.075, 10, 8), { c: '#fff', p: [s * 0.15, 0.12, 0.54] }),
      part(sph(0.04, 8, 6), { c: '#2a2030', p: [s * 0.15, 0.11, 0.6] }),
      part(box(0.17, 0.045, 0.05), { c: '#3a3038', p: [s * 0.15, 0.24, 0.56], r: [0, 0, s * 0.2] }),
      part(sph(0.1, 10, 7), { c: '#3a3038', p: [s * 0.09, -0.11, 0.6], s: [1.2, 0.5, 0.5] }),
      part(sph(0.09, 9, 7), { c: '#3a3038', p: [s * 0.34, 0.2, 0.22], s: [0.5, 1.2, 1] }),
    ]).flat(),
    ...range(3).map((i) =>
      part(new T.CapsuleGeometry(0.012, 0.2, 3, 5), {
        c: '#3a3038',
        p: [(i - 1) * 0.07, 0.42, 0.26],
        r: [0.5, 0, (i - 1) * 0.3 + 0.6],
      }),
    ),
    part(box(0.2, 0.02, 0.03), { c: '#a84a40', p: [0, -0.21, 0.56] }),
    part(cone(0.06, 0.24, 4), { c: '#c83a4a', p: [0, -0.42, 0.34], r: [Math.PI, 0, 0] }),
  ],
  uashi: (a, b) => [
    part(sph(0.42, 20, 14), { c: b, t: a, p: [0, 0.3, 0], s: [0.72, 0.85, 1.35] }),
    ...tailP(a, b, -0.5, 0.95).map((g) => g.translate(0, 0.3, 0)),
    ...LR((s) => [
      ...limb([s * 0.15, 0, s * 0.12], [s * 0.18, -0.36, s * 0.24], 0.07, 0.055, '#ffd8b8'),
      ...limb([s * 0.18, -0.36, s * 0.24], [s * 0.18, -0.66, s * 0.1], 0.055, 0.05, '#ffd8b8'),
      part(sph(0.13, 12, 8), { c: '#ff4a5a', t: '#ffffff', p: [s * 0.18, -0.7, s * 0.1 + 0.07], s: [0.8, 0.55, 1.5] }),
    ]).flat(),
    part(tor(0.33, 0.04, 6, 24), { c: '#ff4a5a', p: [0, 0.42, 0.3], r: [0.25, 0, 0], s: [0.86, 1, 1] }),
    ...uEye(0.23, 0.42, 0.4, 0.09),
  ],
  utai: (a, b) => [
    part(sph(0.45, 20, 12), { c: a, t: b, s: [0.42, 0.85, 1.3] }),
    ...LR((q) => part(sph(0.26, 12, 8), { c: a, t: b, p: [0, q * 0.2, -0.72], r: [q * -0.7, 0, 0], s: [0.36, 0.66, 1] })),
    ...LR((s) => [
      ...range(3).flatMap((j) =>
        range(4 - (j % 2)).map((i) =>
          part(tor(0.09, 0.02, 5, 12, Math.PI), {
            c: '#b06a30',
            p: [s * 0.185, 0.2 - j * 0.15, 0.12 - i * 0.16 - (j % 2) * 0.07],
            r: [0, Math.PI / 2, 0],
          }),
        ),
      ),
      part(tor(0.075, 0.022, 6, 16), { c: '#b06a30', p: [s * 0.155, 0.14, 0.36], r: [0, Math.PI / 2, 0] }),
      part(sph(0.035, 8, 6), { c: '#8a4a20', p: [s * 0.17, 0.14, 0.36] }),
    ]).flat(),
    part(sph(0.12, 10, 8), { c: '#5a2a34', p: [0, -0.06, 0.56], s: [0.8, 0.7, 0.7] }),
    part(cone(0.16, 0.24, 4), { c: a, t: b, p: [0, 0.38, 0], r: [-0.4, 0, 0], s: [0.4, 1, 1.4] }),
  ],
  usushi: (a, b) => [
    ...range(26).map((i) =>
      part(new T.CapsuleGeometry(0.075, 0.1, 3, 6), {
        c: '#ffffff',
        t: '#fffdf4',
        p: [Math.sin(i * 2.4) * 0.2, -0.16 + (i % 4) * 0.07, Math.cos(i * 1.31) * 0.46],
        r: [i, i * 2, 0],
      }),
    ),
    part(sph(0.4, 18, 10), { c: '#fffdf4', p: [0, -0.08, 0], s: [0.72, 0.45, 1.35] }),
    part(sph(0.42, 20, 12), { c: a, t: '#ffb090', p: [0, 0.18, 0], s: [0.8, 0.36, 1.5] }),
    ...range(5).map((i) =>
      part(box(0.56 - Math.abs(i - 2) * 0.08, 0.02, 0.045), {
        c: '#ffe0d0',
        p: [0, 0.33 - Math.abs(i - 2) * 0.03, 0.34 - i * 0.17],
        r: [0, 0.3, 0],
      }),
    ),
    part(tor(0.3, 0.06, 6, 24), { c: '#1f3a30', p: [0, 0.03, -0.12], s: [1.08, 1.05, 2] }),
    ...tailP('#ff5a4a', '#ffc0a8', -0.62, 0.8).map((g) => g.translate(0, 0.14, 0)),
    ...uEye(0.2, 0.22, 0.5, 0.07),
  ],
  uupa: (a, b) => [
    part(sph(0.4, 22, 16), { c: a, t: '#ffe0ea', p: [0, 0.05, 0.42], s: [1.15, 0.88, 0.95] }),
    part(sph(0.28, 16, 12), { c: a, t: '#fff0f4', p: [0, -0.06, -0.08], s: [0.9, 0.9, 1.5] }),
    ...LR((s) => [
      ...range(3).map((i) =>
        part(new T.CapsuleGeometry(0.05, 0.28, 4, 8), {
          c: b,
          t: '#ffa0c0',
          p: [s * 0.54, 0.24 - i * 0.17, 0.3],
          r: [0, 0, -s * (0.95 + i * 0.4)],
        }),
      ),
      part(sph(0.055, 10, 8), { c: '#3a1626', p: [s * 0.2, 0.08, 0.76] }),
      part(sph(0.02, 6, 5), { c: '#fff', p: [s * 0.19, 0.1, 0.81] }),
      part(sph(0.05, 8, 6), { c: '#ff8fa8', p: [s * 0.3, -0.05, 0.7], s: [1.2, 0.6, 0.5] }),
      part(sph(0.18, 10, 8), { c: b, p: [s * 0.27, -0.12, 0], r: [0, s * 0.7, s * 0.4], s: [0.18, 0.6, 1] }),
    ]).flat(),
    ...tailP(b, '#ffc0d4', -0.56, 1),
  ],
  uking: (a, b) => [
    part(new T.CapsuleGeometry(0.27, 0.6, 6, 18), { c: a, t: '#a8c888', p: [0, 0.16, -0.12] }),
    part(new T.CapsuleGeometry(0.24, 0.42, 6, 16), { c: a, t: '#a8c888', p: [0, -0.34, 0.2], r: [Math.PI / 2, 0, 0] }),
    part(tor(0.27, 0.06, 8, 24), { c: '#e8f0c8', p: [0, 0.58, -0.12], r: [Math.PI / 2, 0, 0] }),
    part(box(0.5, 0.09, 0.98), { c: '#3d4f30', p: [0, -0.6, 0.16] }),
    ...LR((s) => [
      part(sph(0.075, 10, 8), { c: '#fff', p: [s * 0.12, 0.24, 0.14] }),
      part(sph(0.042, 8, 6), { c: '#2a2030', p: [s * 0.12, 0.24, 0.2] }),
      part(sph(0.09, 10, 6), { c: '#ffffff', p: [s * 0.08, 0.08, 0.17], s: [1.2, 0.45, 0.6], r: [0, 0, s * 0.25] }),
    ]).flat(),
    ...crownP(0.72, -0.12, 1.3, b),
    part(sph(0.4, 14, 10), { c: '#d83a4a', t: '#ff8a8a', p: [0, 0.05, -0.36], s: [1, 1.35, 0.3] }),
    ...range(7).map((i) => part(sph(0.075, 8, 6), { c: '#ffffff', p: [(i - 3) * 0.12, -0.44 + Math.abs(i - 3) * 0.04, -0.4] })),
  ],
  uhone: (a, b) => [
    part(cyl(0.04, 0.04, 1.3, 8), { c: a, t: '#fff', p: [0, 0, -0.2], r: [Math.PI / 2, 0, 0] }),
    ...range(7)
      .map((i) =>
        LR((q) =>
          part(new T.CapsuleGeometry(0.028, 0.34 - Math.abs(i - 2) * 0.05, 3, 6), {
            c: a,
            t: '#fff',
            p: [0, q * (0.2 - Math.abs(i - 2) * 0.02), 0.2 - i * 0.14],
            r: [q * 0.35, 0, 0],
          }),
        ),
      )
      .flat(),
    part(sph(0.3, 18, 12), { c: a, t: '#fff', p: [0, 0.03, 0.52], s: [0.72, 0.95, 1.05] }),
    ...LR((s) => [
      part(sph(0.09, 10, 8), { c: '#2a2030', p: [s * 0.17, 0.09, 0.62] }),
      part(sph(0.032, 6, 5), { c: '#8fe8ff', k: 1.8, p: [s * 0.22, 0.09, 0.67] }),
    ]).flat(),
    ...range(5).map((i) => part(box(0.03, 0.09, 0.03), { c: '#fff', p: [(i - 2) * 0.06, -0.13, 0.78 - Math.abs(i - 2) * 0.03] })),
    ...LR((q) =>
      range(3).map((i) =>
        part(new T.CapsuleGeometry(0.03, 0.3, 3, 6), {
          c: a,
          t: b,
          p: [0, q * (0.09 + i * 0.07), -0.94],
          r: [-q * (0.9 - i * 0.22), 0, 0],
        }),
      ),
    ).flat(),
  ],
  uhonek: (a, b) => [
    ...range(18).map((i) =>
      part(sph(0.1 * (1 - i * 0.035), 9, 7), { c: a, t: '#fff', p: [0, 0.24 - i * i * 0.0012, 0.3 - i * 0.1] }),
    ),
    ...range(8).map((i) =>
      part(tor(0.42 - Math.abs(i - 3) * 0.045, 0.034, 6, 22, Math.PI * 1.3), {
        c: a,
        t: '#fff',
        p: [0, -0.1, 0.22 - i * 0.15],
        r: [0, 0, -Math.PI * 0.15],
      }),
    ),
    part(sph(0.42, 20, 14), { c: a, t: '#fff', p: [0, 0.1, 0.7], s: [0.85, 0.75, 1.2] }),
    part(sph(0.34, 16, 10), { c: a, t: '#e8dcc0', p: [0, -0.22, 0.78], s: [0.9, 0.3, 1.35] }),
    ...LR((s) => [
      part(sph(0.1, 10, 8), { c: '#2a2030', p: [s * 0.32, 0.12, 0.72] }),
      part(sph(0.045, 8, 6), { c: b, k: 2, p: [s * 0.38, 0.12, 0.76] }),
      ...range(3).map((i) =>
        part(new T.CapsuleGeometry(0.035, 0.36, 3, 7), {
          c: a,
          t: '#fff',
          p: [s * (0.5 + i * 0.05), -0.2, 0.32 - i * 0.12],
          r: [0, 0.4 * s, s * 1.2],
        }),
      ),
      part(sph(0.3, 12, 7), { c: a, t: '#fff', p: [s * 0.24, 0, -1.55], r: [0, -s * 0.7, 0], s: [0.9, 0.12, 0.5] }),
    ]).flat(),
    ...range(6).map((i) =>
      part(sph(0.15 - i * 0.017, 12, 9), { c: b, t: '#ffffff', k: 1.9, p: [Math.sin(i * 2) * 0.05, -0.16 + i * 0.09, -0.15] }),
    ),
  ],
  ulast: (a, b) => [
    part(sph(0.44, 28, 18), { c: a, t: '#fff4f8', p: [0, 0.04, 0.5], s: [1.15, 0.86, 0.95] }),
    ...range(9).map((i) =>
      part(sph(0.33 - i * 0.026, 18, 12), {
        c: a,
        t: '#fff4f8',
        p: [Math.sin(i * 0.45) * 0.05, -0.03, 0.1 - i * 0.16],
        s: [0.95, 0.92, 1],
      }),
    ),
    ...LR((s) => [
      ...range(3).flatMap((i) => {
        const e = [s * (0.86 + (i == 1 ? 0.1 : 0)), 0.5 - i * 0.34, 0.12 - i * 0.05];
        return [
          ...limb([s * 0.42, 0.2 - i * 0.14, 0.36], e, 0.055, 0.03, b),
          ...range(6).map((j) => {
            const t = (j + 1) / 6;
            return part(sph(0.07, 8, 6), {
              c: '#ff8fc0',
              t: b,
              k: 1.25,
              p: [lerp(s * 0.42, e[0], t), lerp(0.2 - i * 0.14, e[1], t) - 0.05, lerp(0.36, e[2], t) - 0.05],
              s: [0.5, 1.4, 0.9],
            });
          }),
        ];
      }),
      part(sph(0.06, 12, 9), { c: '#3a1626', p: [s * 0.23, 0.08, 0.87] }),
      part(sph(0.024, 7, 5), { c: '#fff', k: 1.5, p: [s * 0.22, 0.105, 0.925] }),
      part(sph(0.055, 8, 6), { c: '#ff9ab0', p: [s * 0.34, -0.06, 0.8], s: [1.2, 0.6, 0.5] }),
      ...limb([s * 0.24, -0.16, 0.05], [s * 0.44, -0.34, 0.12], 0.07, 0.055, a),
      ...limb([s * 0.17, -0.14, -0.6], [s * 0.34, -0.3, -0.62], 0.06, 0.045, a),
    ]).flat(),
    ...range(10).map((i) =>
      part(sph(0.17 - i * 0.008, 10, 7), {
        c: b,
        t: '#ffffff',
        k: 1.25,
        p: [0, 0.27 - i * 0.012, -0.15 - i * 0.15],
        s: [0.12, 1, 1.1],
      }),
    ),
    part(sph(0.3, 14, 9), { c: b, t: '#ffffff', k: 1.25, p: [0, 0, -1.55], s: [0.14, 0.9, 1.6] }),
    ...range(7).map((i) =>
      part(star(0.055, 0.02), {
        c: '#fff2a0',
        k: 1.7,
        p: [Math.cos(i * 0.52) * 0.34, 0.06 + Math.sin(i * 0.52) * 0.36, 0.62 - (i % 2) * 0.1],
      }),
    ),
    part(tor(0.1, 0.018, 5, 14, Math.PI), { c: '#c8587a', p: [0, -0.04, 0.905], r: [0, 0, Math.PI] }),
  ],
});
Object.assign(WOW, {
  u_osama: '大王さまの おなりーーっ！！',
  u_shima: 'し、島が つれたーーっ！？',
  u_shan: 'ま、まぶしいーーっ！！',
  u_niji: 'オーロラが 空へ のぼっていく……！！',
  u_yoroi: '大帝だーーっ！！ つりざおが もげそう！',
  u_ningyo: 'に、人魚ーーっ！？',
  u_ossan: '……だれ！？',
  u_ashi: 'あ、足が ある！！',
  u_upa: 'えっ、うぱが もうひとり！？',
  u_king: '王さま！？ 長ぐつの！？',
  u_honek: 'ほねの クジラだーーっ！！',
  u_last: '…………はじまりの、大うぱ！！！',
});
// 魚ではない、つれるもの
const junkG = () => [
  ...LUG.jisha('#ff4a5a', '#e8eef4').map((g) => g.scale(1.1, 1.1, 1.1).translate(0, 0.3, 0)),
  part(new T.DodecahedronGeometry(0.3), { c: '#8a8f9c', t: '#c8ccd8', p: [-0.2, -0.2, 0] }),
  part(tor(0.2, 0.05, 7, 18), { c: '#e8a83a', t: '#fff0a0', p: [0.28, -0.16, 0.06], r: [0.4, 0.4, 0] }),
  part(box(0.14, 0.5, 0.05), { c: '#c8ccd8', p: [0.05, -0.32, 0.22], r: [0, 0, 1.1] }),
  ...range(5).map((i) =>
    part(sph(0.1, 8, 6), {
      c: '#4f9a6a',
      t: '#a8e0a0',
      p: [Math.sin(i * 2) * 0.32, -0.36 + (i % 2) * 0.1, Math.cos(i * 2) * 0.2],
      s: [1.4, 0.4, 1],
    }),
  ),
];
// 黄金の大宝箱: ふたが すこし ひらいて、中の 宝が あふれている
const gemP = (c, p, r = 0.09, s = [1, 1, 1]) => [
  part(new T.OctahedronGeometry(r), { c, t: tn(c, 0.3), k: 1.25, p, s }),
  part(tor(r * 0.92, r * 0.24, 6, 16), { c: '#fff0a8', k: 1.2, p: [p[0], p[1], p[2] - r * 0.2], s: [s[0], s[1], 1] }),
];
const GEMC = ['#ff3a6a', '#3ac8ff', '#4ae88a', '#b06aff', '#ff9a2a'];
const gboxG = () => {
  const G1 = '#f0a818',
    G2 = '#fff2a0',
    lid = [
      // まるい ふた
      part(new T.CylinderGeometry(0.62, 0.62, 2.2, 28, 1, false, 0, Math.PI), { c: G1, t: G2, k: 1.1, r: [0, 0, Math.PI / 2] }),
      ...[-1.02, -0.36, 0.36, 1.02].map((x) =>
        part(tor(0.64, 0.07, 8, 28, Math.PI), { c: '#fff6c8', t: '#ffffff', k: 1.2, p: [x, 0, 0], r: [0, Math.PI / 2, 0] }),
      ),
      ...[-0.69, 0, 0.69].flatMap((x, i) =>
        range(3).flatMap((j) => {
          const a = 0.5 + j * 0.62;
          return gemP(GEMC[(i * 2 + j) % 5], [x, Math.sin(a) * 0.65, Math.cos(a) * 0.65], j == 1 ? 0.12 : 0.085);
        }),
      ),
      part(box(2.3, 0.12, 1.32), { c: G1, t: G2, k: 1.15, p: [0, 0.02, 0] }),
    ].map((g) => g.translate(0, 0, 0.62).rotateX(-0.62).translate(0, 1.02, -0.62)),
    q = rng(5);
  return [
    // はこ
    part(box(2.2, 0.86, 1.24), { c: '#d88a10', t: '#ffe27a', k: 1.05, p: [0, 0.56, 0] }),
    part(box(2.36, 0.16, 1.4), { c: G1, t: G2, k: 1.15, p: [0, 0.16, 0] }),
    part(box(2.34, 0.13, 1.38), { c: G1, t: G2, k: 1.2, p: [0, 0.98, 0] }),
    ...[-1.04, 1.04].flatMap((x) =>
      [0.6, -0.6].map((z) => part(cyl(0.12, 0.14, 0.95, 14), { c: '#fff0a0', t: '#ffffff', k: 1.15, p: [x, 0.56, z] })),
    ),
    ...[-1, 1].flatMap((x) =>
      [0.56, -0.56].flatMap((z) => [
        part(sph(0.17, 14, 10), { c: G1, t: G2, k: 1.1, p: [x, 0.08, z], s: [1.1, 0.8, 1.25] }),
        ...range(3).map((i) => part(sph(0.06, 8, 6), { c: '#fff6c8', p: [x + (i - 1) * 0.1, 0.03, z + Math.sign(z) * 0.17] })),
      ]),
    ),
    // 正面: うずまきの かざりと 宝石
    ...LR((s) =>
      range(16).map((i) =>
        part(sph(0.042 - i * 0.0012, 8, 6), {
          c: '#fff8d0',
          k: 1.25,
          p: [s * (0.62 + Math.cos(i * 0.55) * (0.27 - i * 0.014)), 0.56 + Math.sin(i * 0.55) * (0.27 - i * 0.014), 0.64],
        }),
      ),
    ).flat(),
    ...LR((s) => [...gemP('#3ac8ff', [s * 0.62, 0.56, 0.68], 0.13), ...gemP('#4ae88a', [s * 0.95, 0.56, 0.66], 0.07)]).flat(),
    ...range(9).flatMap((i) => gemP(GEMC[i % 5], [(i - 4) * 0.25, 0.16, 0.71], 0.06)),
    ...LR((s) => [
      part(tor(0.2, 0.045, 8, 20), { c: '#fff0a0', k: 1.2, p: [s * 1.17, 0.52, 0], r: [0, Math.PI / 2, 0] }),
      ...range(2).map((i) =>
        part(new T.OctahedronGeometry(0.12), {
          c: GEMC[i + 2],
          t: tn(GEMC[i + 2], 0.3),
          k: 1.25,
          p: [s * 1.12, 0.62, (i - 0.5) * 0.72],
        }),
      ),
    ]).flat(),
    // 大きな ルビーの じょうまえ
    part(cyl(0.29, 0.29, 0.12, 28), { c: '#fff0a0', t: '#ffffff', k: 1.2, p: [0, 0.74, 0.68], r: [Math.PI / 2, 0, 0] }),
    ...range(12).map((i) =>
      part(sph(0.036, 8, 6), { c: '#ffffff', k: 1.3, p: [Math.cos(i * 0.524) * 0.25, 0.74 + Math.sin(i * 0.524) * 0.25, 0.74] }),
    ),
    part(new T.OctahedronGeometry(0.19, 1), { c: '#ff1a4a', t: '#ff5a7a', k: 1.3, p: [0, 0.74, 0.76], s: [1, 1, 0.6] }),
    // 中から あふれる 宝
    part(sph(0.9, 24, 12), { c: '#ffc21a', t: '#fff6b0', k: 1.4, p: [0, 0.94, 0.02], s: [1.08, 0.36, 0.6] }),
    ...range(46).map((i) => {
      const x = (q() - 0.5) * 1.8,
        z = (q() - 0.35) * 0.95;
      return part(cyl(0.1, 0.1, 0.03, 14), {
        c: i % 3 ? '#ffc21a' : '#ffe06a',
        t: '#ffe98a',
        k: 1.1,
        p: [x, 1.06 + 0.24 * (1 - (x / 1) ** 2) * (1 - z * z) + q() * 0.06, z],
        r: [q() * 1.4 - 0.7, q() * 3, q() * 1.4 - 0.7],
      });
    }),
    ...range(9).map((i) =>
      part(new T.OctahedronGeometry(0.1 + (i % 3) * 0.035, i % 2), {
        c: GEMC[i % 5],
        t: tn(GEMC[i % 5], 0.3),
        k: 1.25,
        p: [(i - 4) * 0.2, 1.3 - Math.abs(i - 4) * 0.035, 0.2 + (i % 2) * 0.24],
        r: [i, i * 2, 0],
      }),
    ),
    ...range(15).map((i) =>
      part(sph(0.062, 10, 8), {
        c: '#fff4fa',
        t: '#ffffff',
        k: 1.35,
        p: [0.3 + i * 0.045, 1.24 - (i / 14) ** 2 * 0.78, 0.6 + Math.sin(i * 0.42) * 0.16],
      }),
    ),
    ...crownP(1.46, 0.12, 1.7).map((g) => g.translate(-0.4, 0, 0).rotateZ(0.16)),
    // 宝石の さかずき
    part(cyl(0.17, 0.07, 0.24, 16), { c: '#fff0a0', t: '#ffffff', k: 1.25, p: [0.6, 1.5, 0.1], r: [0, 0, -0.35] }),
    part(cyl(0.035, 0.09, 0.2, 12), { c: '#ffd23a', k: 1.2, p: [0.53, 1.31, 0.1], r: [0, 0, -0.35] }),
    ...lid,
    ...range(7).map((i) =>
      part(star(0.1 + (i % 2) * 0.05, 0.03), {
        c: '#ffffff',
        t: '#fff6b0',
        k: 2,
        p: [
          [-1.2, 1.25, 0.1, -0.7, 0.85, -1.15, 1.2][i],
          [1.0, 1.15, 2.0, 1.95, 1.9, 0.3, 0.3][i],
          [0.7, 0.6, 0.1, 0.1, -0.1, 0.8, 0.8][i],
        ],
      }),
    ),
  ];
};
const LUITEM = { junk: junkG, gbox: gboxG };

// ---- なにが かかるか ----
const pickR = (L) => L[(Math.random() * L.length) | 0];
const luBigAt = (pl) =>
  pl.includes('cloud') || pl.includes('star') || pl.includes('star0')
    ? 'u_niji'
    : pl.some((q) => ['past', 'mukasi', 'msea', 'ruin'].includes(q))
      ? 'u_yoroi'
      : pl.includes('south')
        ? dimOf(P.pos.x) == 'isle' && Math.random() < 0.5
          ? 'u_shima'
          : 'u_shan'
        : pl.includes('sea')
          ? 'u_shima'
          : 'u_osama';
const luHere = (pl) =>
  Object.keys(FISH).filter((k) => !isLeg(k) && !LUFISH[k] && FISH[k][1].split(' ').some((p) => pl.includes(p)));
// 料理ごとに きまる、この水べの 大好物の魚
const luFav = (d, pl) => {
  const L = luHere(pl),
    i = Object.keys(DISH).indexOf(d);
  return L.length ? L[(i * 7 + 3) % L.length] : null;
};
// つけているルアーから、かかるものを決める。{ k, u, gi, mul, hint } 何もなければ null
function lureDraw(pl) {
  const L = S.lure,
    r = Math.random();
  if (L.kw && r < 0.6) return { k: 'u_king', u: Math.random(), gi: 0, hint: 'カポッ……カポッ……と、足音が する……' };
  const o = L.on;
  if (!o || !luLeft(o)) return null;
  if (o == 'gou')
    return { k: luBigAt(pl), u: Math.random(), gi: 0, big: 1, hint: '水めんが もりあがる……！！ とほうもない かげが！' };
  if (o == 'ou') return r < 0.12 ? { k: 'gbox', big: 0, hint: '水の中が 金色に かがやいている……！！' } : { k: 'box' };
  if (o == 'fushi') {
    const N = LUODD.filter((k) => !S.book[k]);
    return {
      k: N.length && r < 0.6 ? pickR(N) : pickR(LUODD),
      u: Math.random(),
      gi: 0,
      hint: pickR(['なんだか ようすの おかしい かげ……', 'かげが、こっちを 見ている……？', '……いま、しゃべった？']),
    };
  }
  if (o == 'hone') {
    if (r < 0.1) return { k: 'u_honek', u: Math.random(), gi: 0, big: 1, hint: '青い火が、水の底から のぼってくる……！' };
    const A = Object.keys(FISH).filter((k) => !isLeg(k) && /past|mukasi|msea/.test(FISH[k][1]));
    return r < 0.58
      ? { k: 'u_hone', u: Math.random(), gi: 0, hint: 'カタカタ……と、音が する……' }
      : { k: pickR(A), hint: '大むかしの けはいが する……' };
  }
  if (o == 'jisha') return { k: 'junk', hint: 'なにかが ピタッと くっついた！' };
  if (o == 'taba') {
    const A = luHere(pl).filter((k) => okWhen(FISH[k][2], FISH[k][3], FISH[k][4]) && FISH[k][6][0] < 60),
      B = A.length
        ? A
        : luHere(pl)
            .sort((a, b) => FISH[a][6][1] - FISH[b][6][1])
            .slice(0, 3),
      n = 3 + ((Math.random() * 4) | 0),
      q = Array.from({ length: n }, () => {
        const k = pickR(B);
        return hookOf(k, Math.random() ** 1.3, 0);
      }).sort((a, b) => b.cm - a.cm);
    return { k: q[0].k, u: q[0].u, gi: 0, mul: q, hint: 'ちいさな かげが、いっぱい あつまってきた！' };
  }
  if (o == 'ryori') {
    const k = luFav(L.d, pl);
    return k && r < 0.88
      ? {
          k,
          u: 0.72 + Math.random() * 0.28,
          gi: Math.random() < 0.02 ? 2 : Math.random() < 0.16 ? 1 : 0,
          hint: 'いい においに、つられてきた！',
        }
      : null;
  }
  if (o == 'upa') return { k: 'u_upa', u: 0.5, gi: 0, pull: 1, hint: 'あれ？ 糸が、ぎゃくに ひっぱられている……' };
  if (o == 'den')
    return { k: 'u_last', u: Math.random(), gi: 0, big: 1, hint: '世界が、しずかに なった……。なつかしい 歌が きこえる' };
  return null;
}
// ---- うきのかわりに ルアー ----
let luM = null,
  luMk = '';
function stepLureM() {
  const f = P.fish,
    k = f && f.lu && f.st != 'land' ? f.lu : '';
  if (k != luMk) {
    if (luM) scene.remove(luM), luM.geometry.dispose(), (luM = null);
    luMk = k;
    if (k) {
      luM = new T.Mesh(merge(luIcon(k)), propMat);
      luM.scale.setScalar(0.5);
      scene.add(luM);
    }
  }
  if (luM && bob) {
    luM.position.set(bob.position.x, bob.position.y - 0.12, bob.position.z);
    luM.rotation.set(0, U.rt.value * 0.8, Math.sin(U.rt.value * 3) * 0.2);
    if (['ou', 'gou', 'den', 'fushi'].includes(k) && Math.random() < 0.12)
      puff(luM.position, 1, [LURE[k][3], LURE[k][4]], { s: 0.6, vy: 0.9, g: 0, l: 0.9, sz: 0.14, sh: 2 });
  }
}
// ---- つりあげたとき ----
const luTotal = () => LUALL.filter((k) => S.book[k]).length;
function luPrize(f) {
  const nw0 = !S.book[f.k];
  let g = null;
  if (f.k == 'junk') {
    S.fc++;
    kz('fish');
    const r = Math.random(),
      M_2 = Object.keys(MAT).filter((k) => MAT[k][4] <= 2 || Math.random() < 0.35);
    let text;
    if (r < 0.5) {
      const a = pickR(M_2),
        b = pickR(M_2),
        n = 3 + ((Math.random() * 4) | 0);
      addMat(a, n);
      if (b != a) addMat(b, 2);
      text = `${MAT[a][0]} ×${n}${b != a ? `、${MAT[b][0]} ×2` : ''} が くっついてきた！`;
    } else if (r < 0.7 && homeOpen()) {
      const L = Object.keys(FURN).filter((k) => FURN[k].sea || (!FURN[k].mine && FURN[k][1] > 0 && FURN[k][1] <= 160)),
        nw = L.filter((k) => !S.homes.some((h) => k in h.own)),
        k = pickR(nw.length ? nw : L);
      giveFurn(k);
      text = `かぐ「${FURN[k][0]}」が くっついてきた！（おうちに1つずつ）`;
    } else if (r < 0.8) S.ks.tk++, (text = 'ぬれた「船の きっぷ」が くっついてきた！ かわかせば つかえそう');
    else if (r < 0.88)
      (text = `${luLearn() || 'しんじゅ 200'}が くっついてきた！`), text.startsWith('しんじゅ') && (S.pearls += 200);
    else {
      const n = 60 + ((Math.random() * 8) | 0) * 10;
      S.pearls += n;
      text = `さびた 金庫が くっついてきた！ 中に しんじゅが ${n}こ`;
    }
    save(1);
    return { lead: 'ガチャン！ なにか くっついた！', name: 'しずんでいた もの', text };
  }
  if (f.k == 'gbox') {
    S.fc++;
    kz('fish');
    const L = Object.keys(FURN).filter((k) => FURN[k].sea || (!FURN[k].mine && FURN[k][1] > 90)),
      nw = L.filter((k) => !S.homes.some((h) => k in h.own)),
      k = pickR(nw.length ? nw : L),
      p = 1200 + ((Math.random() * 9) | 0) * 100;
    S.pearls += p;
    addMat('houseki', 3);
    if (homeOpen()) giveFurn(k);
    save(1);
    return {
      lead: 'お、黄金の 大宝箱だーーっ！！！',
      name: '黄金の 大宝箱',
      text: `しんじゅ ${p}、ほうせき ×3${homeOpen() ? `、「${FURN[k][0]}」` : ''}が 入っていた！！`,
    };
  }
  if (f.mul) {
    let pay = 0;
    const N = {},
      nw = [];
    for (const q of f.mul) {
      S.fc++;
      kz('fish');
      pay += Math.round(FISH[q.k][5] * 3 * [1, 1.5, 2.5, 4.5, 8, 16, 40][sizeRank(q.u)]);
      if (register(q.k, q.cm)) nw.push(FISH[q.k][0]);
      N[q.k] = (N[q.k] || 0) + 1;
    }
    S.pearls += pay;
    S.bag.sakana = Math.min(99, have('sakana') + f.mul.length);
    save(1);
    return {
      lead: `${f.mul.length}ひき、まとめて つれた！！`,
      name: Object.entries(N)
        .map(([k, n]) => `${FISH[k][0]}${n > 1 ? `×${n}` : ''}`)
        .join('・'),
      text: `しんじゅ +${pay}、さかな +${f.mul.length}${nw.length ? `　ずかんに「${nw.join('」「')}」が のった！` : ''}`,
    };
  }
  g = prize(f);
  if (f.k == 'box' && f.lu == 'ou') (S.pearls += 250), (g.text += '　金の かけらも！ しんじゅ +250');
  if (f.k == 'box' && luUnknown().length && Math.random() < 0.3) g.text += `　さらに、${luLearn()}も！`;
  if (f.k == 'boot') {
    S.lure.bt++;
    if (S.lure.bt >= 10) (S.lure.bt = 0), (S.lure.kw = 1), (g.text += '　……10足目。とおくから、だれかの 足音が 近づいてくる');
    else g.text += `　（ながぐつ ${S.lure.bt} / 10）`;
  }
  if (LUFISH[f.k]) {
    // めずらしさ ボーナスは、はじめて つったときだけ
    if (nw0) {
      const bo = f.k == 'u_last' ? 3000 : LUBIG.includes(f.k) || f.k == 'u_honek' ? 1000 : f.k == 'u_hone' ? 60 : 200;
      S.pearls += bo;
      g.text += `　はじめての めずらしさ ボーナス +${bo}`;
    }
    if (nw0) g.lead = 'ルアーの魚を 見つけた！ ずかんに のったよ';
    if (f.k == 'u_king') S.lure.kw = 0;
    if (f.k == 'u_hone' && !fqFull() && Math.random() < 0.18) S.ks.fq++, (g.text += '　口に「なぞの 化石」を くわえていた！');
    if (f.k == 'u_tai')
      (S.dish.cookie = Math.min(99, (S.dish.cookie || 0) + 1)), (g.text += '　おれいに、おかしを くれた（ひまわりクッキー +1）');
    if (f.k == 'u_sushi') (S.bag.sakana = Math.min(99, have('sakana') + 4)), (g.text += '　さかな さらに +4');
    if (f.k == 'u_last' && nw0) giveFurn('lu_tro'), (g.text += '　「はじまりの うぱ像」を もらった！');
    if (!S.lure.r.den && LUALL.every((k) => k == 'u_last' || S.book[k])) {
      S.lure.r.den = 1;
      g.text += '　……ルアーの魚が ぜんぶ そろった。「伝説のルアー」の つくりかたが、ひらめいた！！';
    }
  }
  save(1);
  return g;
}
function luLand(f) {
  if (f.lu) luUse(f.lu);
  f.get = luPrize(f);
  if (f.lu || LUFISH[f.k]) save(1);
  // 金ぴかに 光らせて、まわりに 光の輪
  if (f.k == 'gbox') {
    f.m.material = M_('#ffffff', { v: 1, r: 0.2, m: 0.22, e: 0.2, ec: '#ffb21a' });
    const h = new T.Mesh(
      merge(
        range(14).map((i) =>
          part(cone(0.32, 4.6, 4), {
            c: '#fff2a0',
            p: [Math.sin(i * 0.449) * 3.4, Math.cos(i * 0.449) * 3.4, -1.2],
            r: [0, 0, -i * 0.449],
            s: [1, 1, 0.1],
          }),
        ),
      ),
      new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide }),
    );
    h.onBeforeRender = () => (h.rotation.z = U.rt.value * 0.35);
    f.m.add(h);
  }
  // まとめて つれた ほかの魚を、せんすのように ならべる
  if (f.mul)
    f.mul.slice(1).forEach((q, i) => {
      const m = new T.Mesh(sized(q.k, q.len), propMat),
        s = i % 2 ? 1 : -1,
        n = (i >> 1) + 1;
      m.position.set(0, Math.min(1.4, f.len * 0.3) * n * 0.9 + (i % 2) * 0.12, s * (0.3 + f.len * 0.42) * n * 0.7);
      m.rotation.x = -s * 0.35 * n;
      m.castShadow = true;
      f.m.add(m);
    });
  // うぱそっくりウオは、ぼうしも まねする
  if (f.k == 'u_upa' && S.eq.head && ITEMS[S.eq.head])
    try {
      const c = new T.Group();
      ITEMS[S.eq.head].build((a, ...ms) => a == 'head' && ms.forEach((q) => c.add(q)));
      c.scale.setScalar(f.len * 0.36);
      c.position.set(0, f.len * 0.17, f.len * 0.22);
      f.m.add(c);
    } catch (e) {}
}
// カードを とじたあとの できごと
const OSSAN = [
  '「……ええ 天気やなあ。」',
  '「さいきんの 若い魚は、すぐ エサに とびつく。わしも とびついたけどな。」',
  '「にんげん……いや、うぱ関係も たいへんやろ。」',
  '「わしの せなか、フジツボ ついてへん？」',
  '「しゅうでん、もう いってもうた？」',
  '「つりあげたんなら、せめて お茶くらい 出しや。」',
  '「泳ぎつかれたら、浮くんや。人生も それや。」',
];
function luEvent(f) {
  if (f.k == 'u_ossan') say('おじさんウオ', [pickR(OSSAN), '（そう言うと、ぽちゃんと 海へ かえっていった）'], null);
  if (f.k == 'u_king')
    say(
      '長ぐつの 王さま',
      [
        '「よくぞ、わが民 10足を 水の底から すくいあげた！」',
        '「ほうびを とらす。……これからも、かたほうだけの 長ぐつを 見かけたら、やさしく してやってくれ。」',
        '（しんじゅ 1000と スタンプ 2こを もらった！）',
      ],
      () => ((S.pearls += 1000), (S.ks.st += 2), hud(), save(1)),
    );
  if (f.k == 'u_ningyo') {
    const first = !S.homes.some((h) => 'lu_pearl' in h.own);
    say(
      '人魚の プクリ',
      [
        first
          ? '「ちょっと！！ かみのけに 針が からまったじゃない！！」'
          : '「また あなた！？ もう！ ……なんてね。まってたのよ。」',
        first
          ? '「……えっ、ここまで ひきあげるなんて、なかなか やるわね。うたの れんしゅう中だったのに。」'
          : '「きょうの 海はね、クラゲの運動会で おおさわぎなの。」',
        '「いいわ、これを あげる。だから ひみつに しておいてね。」',
      ],
      () => {
        if (first) giveFurn('lu_pearl'), toast('「人魚の しんじゅ貝」を もらった！（おうちに1つずつ）');
        else {
          addMat('sango', 4);
          getPearl(250);
          toast('さんごのかけら ×4と しんじゅ 250を もらった！');
        }
        const r = Math.random() < 0.5 && luLearn();
        if (r) setTimeout(() => toast(`${r}も おしえてもらった！`), 1800);
        hud();
        save(1);
      },
    );
  }
  if (f.k == 'u_ashi') luRunStart();
}
// ---- 走ってにげる ダッシュウオ ----
let luRun = null;
function luRunStart() {
  luRunEnd();
  const g = new T.Mesh(sized('u_ashi', 1.5), propMat);
  g.castShadow = true;
  scene.add(g);
  luRun = { g, x: P.pos.x, z: P.pos.z, a: P.yaw + Math.PI, t: 0 };
  toast('ダッシュウオが 走って にげた！！ 30びょう いないに つかまえよう！');
  Snd.play('dbl');
}
function luRunEnd() {
  if (!luRun) return;
  scene.remove(luRun.g);
  luRun.g.geometry.dispose();
  luRun = null;
}
function stepLuRun(dt, t) {
  const r = luRun;
  if (!r) return;
  if (P.ride || P.room || G.sky6 || hyp(r.x - P.pos.x, r.z - P.pos.z) > 90) return luRunEnd();
  if (talk.on || panel) return;
  r.t += dt;
  const dx = r.x - P.pos.x,
    dz = r.z - P.pos.z,
    d = hyp(dx, dz) || 1,
    // にげる方向。水と 急な坂は さける
    away = Math.atan2(dx, dz) + Math.sin(r.t * 1.3) * 0.7,
    v = r.t < 1.6 ? 10 : d < 9 ? 7.2 + Math.sin(r.t * 0.9) * 1.5 : 2.4,
    ok = (a) => {
      const x = r.x + Math.sin(a) * 2.4,
        z = r.z + Math.cos(a) * 2.4,
        h = height(x, z);
      return h > 0.7 && Math.abs(h - height(r.x, r.z)) < 1.7;
    };
  let a = away;
  for (const q of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6])
    if (ok(away + q)) {
      a = away + q;
      break;
    }
  r.a += (((a - r.a + Math.PI * 7) % TAU) - Math.PI) * Math.min(1, dt * 7);
  if (ok(r.a) || height(r.x, r.z) < 0.7) (r.x += Math.sin(r.a) * v * dt), (r.z += Math.cos(r.a) * v * dt);
  r.g.position.set(r.x, height(r.x, r.z) + 0.72 + Math.abs(Math.sin(r.t * 14)) * 0.22, r.z);
  r.g.rotation.set(Math.sin(r.t * 14) * 0.08, r.a, Math.sin(r.t * 14) * 0.16);
  if (Math.random() < dt * 14)
    puff(V3(r.x, height(r.x, r.z) + 0.15, r.z), 1, ['#e8dcc0', '#ffffff'], { s: 0.8, vy: 0.9, g: 1, l: 0.6, sz: 0.3 });
  if (r.t > 2 && d < 1.7 && Math.abs(P.pos.y - height(r.x, r.z)) < 2.4) {
    puff(r.g.position, 50, ['#6fc8f0', '#fff', '#ffe27a'], { s: 5, vy: 5 });
    luRunEnd();
    P.dance = 1.8;
    Snd.play('win');
    getPearl(400);
    S.ks.st++;
    toast('ダッシュウオを つかまえた！ しんじゅ 400と スタンプ 1こ。「はやいね！ また あそぼう！」');
    save(1);
  } else if (r.t > 30) {
    puff(r.g.position, 24, ['#bdf3ff', '#fff'], { s: 3, vy: 4 });
    luRunEnd();
    toast('ダッシュウオは、えがおで 走りさっていった……。またこんど！');
  }
}

// ---- うぱルアー: 水の中の たんけん ---- 前へ ながされながら、左右と上下に うごいて あつめる
const LUV = V3(0, 430, 3400),
  LUL = 170;
let luG = null,
  luD = null,
  luF = null;
function buildLuSea() {
  luG = new T.Group();
  luG.position.copy(LUV);
  const r = rng(77),
    L = [],
    bg = new T.CylinderGeometry(46, 46, LUL + 90, 24, 1, true).rotateX(Math.PI / 2).translate(0, 0, -LUL / 2);
  const n = bg.attributes.position,
    col = [],
    a = C('#0a4a7a'),
    b = C('#7fe0f4'),
    q = new T.Color();
  for (let i = 0; i < n.count; i++) q.copy(a).lerp(b, clamp(n.getY(i) / 92 + 0.5) ** 1.4), col.push(q.r, q.g, q.b);
  bg.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const wall = new T.Mesh(bg, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })),
    sand = new T.PlaneGeometry(90, LUL + 80, 30, 60).rotateX(-Math.PI / 2).translate(0, -3, -LUL / 2),
    p = sand.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setY(
      i,
      -3 + Math.sin(p.getX(i) * 0.3) * 0.7 + Math.cos(p.getZ(i) * 0.21) * 0.8 + Math.max(0, Math.abs(p.getX(i)) - 12) * 0.35,
    );
  sand.computeVertexNormals();
  for (let i = 0; i < 150; i++) {
    const s = r() < 0.5 ? -1 : 1,
      x = s * (8 + r() * 13),
      z = 12 - r() * (LUL + 20),
      y = -3 + Math.max(0, Math.abs(x) - 12) * 0.35,
      k = 0.8 + r() * 1.9,
      c = ['#ff7a9a', '#ffb03a', '#c87af0', '#ff8a5a', '#4ad0c0'][(r() * 5) | 0],
      m = (r() * 4) | 0;
    if (m == 0)
      for (let j = 0; j < 6; j++)
        L.push(
          part(cyl(0.12 * k, 0.26 * k, (1.3 + r()) * k, 7), {
            c,
            t: tn(c, 0.4),
            p: [x + Math.cos(j) * 0.5 * k, y + 0.8 * k, z + Math.sin(j) * 0.5 * k],
            r: [Math.sin(j) * 0.5, 0, -Math.cos(j) * 0.5],
          }),
        );
    else if (m == 1) L.push(part(sph(0.9 * k, 14, 10), { c, t: tn(c, 0.3), p: [x, y + 0.4 * k, z], s: [1.2, 0.8, 1.1] }));
    else if (m == 2)
      for (let j = 0; j < 5; j++)
        L.push(
          part(cone(0.2 * k, (3 + r() * 3) * k, 5), {
            c: '#2f9a6a',
            t: '#a8e88a',
            p: [x + (r() - 0.5) * 1.6, y + 1.9 * k, z + (r() - 0.5) * 1.6],
            r: [(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3],
          }),
        );
    else L.push(part(new T.DodecahedronGeometry(k * 1.1), { c: '#5a7a90', t: '#a8c8d8', p: [x, y + 0.4 * k, z] }));
  }
  // くぐれる いわの アーチ
  for (let i = 0; i < 4; i++)
    L.push(
      part(tor(12.5, 1.4, 8, 26, Math.PI), { c: '#4a6a80', t: '#9ac8d0', p: [0, -3, -28 - i * 38] }),
      ...range(8).map((j) =>
        part(sph(0.6, 9, 6), {
          c: ['#ff7a9a', '#ffd34d', '#4ad0c0'][j % 3],
          p: [Math.cos(0.3 + j * 0.36) * 12.5, -3 + Math.sin(0.3 + j * 0.36) * 12.5, -26.6 - i * 38],
        }),
      ),
    );
  // いちばんおくの 大きな貝
  const z = -LUL + 2;
  L.push(
    ...LR((q_) =>
      range(9).map((i) =>
        part(sph(1.1, 12, 8), {
          c: '#ffb0cc',
          t: '#fff0f6',
          p: [(i - 4) * 0.75, q_ > 0 ? 2.6 - Math.abs(i - 4) * 0.2 : -1.6, z - (q_ > 0 ? 1.6 : 0) - Math.abs(i - 4) * 0.12],
          r: [q_ > 0 ? 0.9 : 0, (i - 4) * -0.12, 0],
          s: [0.5, 0.3, 2.4],
        }),
      ),
    ).flat(),
    part(sph(1.15, 22, 16), { c: '#fff6fa', t: '#ffffff', k: 1.5, p: [0, 0, z + 0.4] }),
  );
  const ray = new T.Mesh(
    merge(
      range(8).map((i) =>
        part(cyl(1.4, 5, 44, 12), {
          c: '#ffffff',
          p: [(i % 2 ? 1 : -1) * (6 + (i % 3) * 5), 16, -8 - i * 21],
          r: [0.1, 0, 0.22],
        }),
      ),
    ),
    new T.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.055, depthWrite: false, fog: false }),
  );
  const m = new T.Mesh(merge(L), propMat);
  luG.add(wall, new T.Mesh(sand, M_('#f0dcae', { r: 1 })), m, ray);
  scene.add(luG);
}
function luDive() {
  if (P.mt) mountOff(1);
  const pl = luPlaces() || ['sea', 'beach'];
  if (!luG) buildLuSea();
  if (luF) luG.remove(luF), luF.traverse((q) => q.geometry?.dispose());
  luF = new T.Group();
  luG.add(luF);
  luG.visible = true;
  luD = { t: 0, n: 0, s: 0, z: 6, slow: 0, L: [], C: [], got: [], end: 0 };
  // しんじゅの列、星、クラゲ
  let x = 0,
    y = 2;
  for (let z = -8; z > -LUL + 14; z -= 3.6) {
    const i = luD.L.length;
    x = clamp(x + (Math.random() - 0.5) * 4.6, -5.4, 5.4);
    y = clamp(y + (Math.random() - 0.5) * 3.4, 0, 5.4);
    const jel = i > 5 && i % 6 == 4,
      st_ = i % 9 == 7,
      g = new T.Mesh(
        merge(
          jel
            ? [
                part(new T.SphereGeometry(0.75, 16, 9, 0, TAU, 0, Math.PI / 2), { c: '#ff9ce0', t: '#fff0ff', k: 1.2 }),
                ...range(7).map((j) =>
                  part(new T.CapsuleGeometry(0.05, 0.9, 3, 6), {
                    c: '#ffc0f0',
                    k: 1.1,
                    p: [Math.cos(j * 0.9) * 0.45, -0.55, Math.sin(j * 0.9) * 0.45],
                  }),
                ),
              ]
            : st_
              ? [part(star(0.55, 0.2), { c: '#ffd84d', t: '#fffbe0', k: 1.5 })]
              : [part(sph(0.34, 14, 10), { c: '#fff0f8', t: '#ffffff', k: 1.35 })],
        ),
        propMat,
      );
    g.position.set(jel ? -x * 0.7 : x, y, z);
    luF.add(g);
    luD.L.push({ g, k: jel ? 'j' : st_ ? 's' : 'p', y: g.position.y });
  }
  // つかまえられる魚。この水べの魚が、道の まん中を ゆらゆら 泳いでいる
  const H = luHere(pl).filter((k) => FISH[k][6][0] < 260);
  for (let z = -14; z > -LUL + 22 && H.length; z -= 11) {
    // めずらしい魚ほど すくなく。まだ つっていない魚は すこし 出やすい
    const W = H.flatMap((k) => Array([0, 8, 5, 3, 1][FISH[k][5]] * (S.book[k] ? 1 : 2)).fill(k)),
      h = hookOf(pickR(W), Math.random() ** 1.3, 0),
      m = new T.Mesh(sized(h.k, clamp(h.len, 0.95, 3)), propMat);
    m.rotation.order = 'YXZ';
    m.position.set((Math.random() - 0.5) * 9, 1 + Math.random() * 4, z);
    luF.add(m);
    luD.C.push({
      m,
      h,
      x: m.position.x,
      y: m.position.y,
      s: Math.random() * 9,
      v: 1.6 + FISH[h.k][5] * 0.5,
      r: Math.max(1.7, h.len * 0.45),
    });
  }
  // つったことのある魚が、いっしょに 泳いでいる
  const B = Object.keys(FISH).filter((k) => S.book[k] && k != 'u_ningyo');
  luD.F = range(Math.min(12, B.length)).map((i) => {
    const k = pickR(B),
      l = clamp(TANK_LEN(S.book[k]), 0.9, 9),
      m = new T.Mesh(sized(k, l), propMat),
      s = i % 2 ? 1 : -1;
    m.position.set(s * (7 + l * 0.7), 1 + (i % 4) * 1.8, -10 - i * 12);
    m.rotation.y = Math.PI;
    luF.add(m);
    return { m, s, v: 1.5 + Math.random() * 2, x: m.position.x, y: m.position.y };
  });
  P.ride = { tw: stepLuSea, aq: 1, lu: 1, from: P.pos.clone(), t: 0 };
  P.pos.set(LUV.x, LUV.y + 2, LUV.z + 6);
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
  Snd.play('splash');
  toast('うわーっ！ 水の中へ ひっぱられた！ スティックで うごいて、しんじゅと 星と 魚を つかまえよう');
}
function stepLuSea(dt, t) {
  const d = luD,
    busy = panel || talk.on;
  if (!d) return;
  d.t += dt;
  d.slow = Math.max(0, d.slow - dt);
  let ix = 0,
    iy = 0;
  if (!busy && !d.end) {
    ix = (K.KeyD || (K.ArrowRight && !P2.on) ? 1 : 0) - (K.KeyA || (K.ArrowLeft && !P2.on) ? 1 : 0) + In.x + GP[0].x;
    iy = (K.KeyW || (K.ArrowUp && !P2.on) ? 1 : 0) - (K.KeyS || (K.ArrowDown && !P2.on) ? 1 : 0) + In.y + GP[0].y;
  }
  if (d.end) ix = clamp((LUV.x - P.pos.x) * 0.5, -1, 1);
  const e = 1 - Math.exp(-dt * 6),
    sp = d.end || busy ? 0 : d.slow > 0 ? 2.6 : 7;
  P.vel.set(lerp(P.vel.x, clamp(ix, -1, 1) * 8, e), lerp(P.vel.y, clamp(iy, -1, 1) * 6.8, e), lerp(P.vel.z, -sp, e));
  const x = clamp(P.pos.x + P.vel.x * dt - LUV.x, -6, 6),
    y = clamp(P.pos.y + P.vel.y * dt - LUV.y, -0.6, 6.4),
    z = Math.max(-LUL + 8, P.pos.z + P.vel.z * dt - LUV.z);
  P.pos.set(LUV.x + x, LUV.y + y, LUV.z + z);
  P.yaw = Math.PI - P.vel.x * 0.07;
  P.ground = false;
  P.glide = false;
  P.swim = true;
  P.biome = 'city';
  P.sky = 0;
  Cam.yaw = lerp(Cam.yaw, 0, e);
  hero.g.position.copy(P.pos);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: 0.8, swim: true, dive: true, dance: false });
  if (Math.random() < dt * 9)
    puff(V3(P.pos.x, P.pos.y + 1.2, P.pos.z), 1, ['#ffffff', '#cdf4ff'], { s: 0.5, vy: 1.8, g: -1, l: 1.4, sz: 0.2 });
  for (const q of d.L) {
    const g = q.g;
    if (!g.visible) continue;
    g.rotation.y = t * (q.k == 's' ? 2.4 : 0.6);
    g.position.y = q.y + Math.sin(t * 1.7 + g.position.z) * (q.k == 'j' ? 0.7 : 0.18);
    if (hyp(g.position.x - x, g.position.y - y - 0.7, g.position.z - z) < (q.k == 'j' ? 1.25 : 1.65)) {
      const at = V3(LUV.x + g.position.x, LUV.y + g.position.y, LUV.z + g.position.z);
      if (q.k == 'j') {
        if (d.slow > 0) continue;
        d.slow = 1.2;
        Snd.play('no');
        hero.sqv = -6;
        puff(at, 14, ['#ff9ce0', '#fff'], { s: 3, vy: 2 });
        continue;
      }
      g.visible = false;
      if (q.k == 's') d.s++;
      else d.n++;
      Snd.note(620 + Math.min(d.n + d.s * 2, 40) * 22, 0, 0.14, 0.09, 'sine');
      puff(at, q.k == 's' ? 24 : 8, q.k == 's' ? ['#ffe27a', '#fff'] : ['#fff', '#ffd6ea'], { s: 2.6, vy: 1.5 });
    }
  }
  for (const c of d.C) {
    const p = c.m.position;
    if (!c.m.visible) continue;
    // 近づくと、すこし にげる
    const dz = z - p.z,
      px = p.x;
    if (!busy && dz < 40) p.z -= c.v * (dz < 7 ? 1.9 : 1) * dt;
    p.x = clamp(c.x + Math.sin(t * 0.9 + c.s) * 2.4, -5.8, 5.8);
    p.y = clamp(c.y + Math.sin(t * 1.3 + c.s * 2) * 1.1, 0, 6);
    c.m.rotation.set(0, Math.PI - ((p.x - px) / Math.max(dt, 0.001)) * 0.18 + Math.sin(t * 9 + c.s) * 0.12, 0);
    if (d.end || p.z < -LUL + 8) c.m.visible = !d.end && p.z > -LUL + 2;
    else if (hyp(p.x - x, p.y - y - 0.7, p.z - z + 0.4) < c.r) luCatch(c);
  }
  for (const f of d.F) {
    f.m.position.z -= f.v * dt * 0.7;
    f.m.position.y = f.y + Math.sin(t * 0.8 + f.x) * 0.6;
    f.m.rotation.set(0, Math.PI + Math.sin(t * 2 + f.x) * 0.16, 0);
  }
  if (tick % 6 == 2)
    $('#aqn').innerHTML =
      `しんじゅ ${d.n}　星 ${d.s}　魚 ${d.got.length}<small>${d.end ? '' : `おくの 大きな貝まで あと ${Math.max(0, Math.round(z + LUL - 9))} m`}</small>`;
  if (!d.end && z < -LUL + 9.5) {
    d.end = 1;
    luDiveEnd();
  }
}
function luCatch(c) {
  const d = luD,
    { k, cm } = c.h;
  c.m.visible = false;
  S.fc++;
  kz('fish');
  S.bag.sakana = Math.min(99, have('sakana') + 1);
  const nw = register(k, cm);
  d.got.push({ k, nw, p: Math.round(FISH[k][5] * 3 * [1, 1.5, 2.5, 4.5, 8, 16, 40][sizeRank(c.h.u)]) });
  Snd.play(nw ? 'win' : 'got');
  hero.sqv = 4;
  puff(V3(LUV.x + c.m.position.x, LUV.y + c.m.position.y, LUV.z + c.m.position.z), 26, ['#8fe6ff', '#fff', '#ffe27a'], {
    s: 4,
    vy: 2,
  });
  toast(`${FISH[k][0]}を つかまえた！（${cm} cm）${nw ? ' はじめての魚！' : ''}`);
}
function luDiveEnd() {
  const d = luD,
    p = d.n * 12 + d.s * 60 + d.got.reduce((a, q) => a + q.p, 0),
    F = {};
  for (const q of d.got) F[FISH[q.k][0]] = (F[FISH[q.k][0]] || 0) + 1;
  S.pearls += p;
  Snd.play('win');
  puff(V3(P.pos.x, P.pos.y + 1, P.pos.z - 4), 80, ['#fff', '#ffd6ea', '#ffe27a'], { s: 7, vy: 4 });
  let x;
  const r = Math.random(),
    lr = r < 0.45 && luLearn();
  if (lr) x = lr;
  else if (r < 0.7) {
    const L = Object.keys(FURN).filter((k) => FURN[k].sea),
      nw = L.filter((k) => !S.homes.some((h) => k in h.own)),
      k = pickR(nw.length ? nw : L);
    giveFurn(k);
    x = `かぐ「${FURN[k][0]}」`;
  } else {
    addMat('sango', 6);
    addMat('kai', 6);
    x = 'さんごのかけら ×6と かいがら ×6';
  }
  hud();
  save(1);
  say(
    '大きな 貝',
    [
      'ぱかっ……。貝が ひらいて、まんまるの しんじゅが 光った。',
      ...(d.got.length
        ? [
            `つかまえた魚は ${d.got.length}ひき！「${Object.entries(F)
              .map(([n, c]) => n + (c > 1 ? `×${c}` : ''))
              .join('」「')}」`,
          ]
        : []),
      `あつめた しんじゅ ${d.n}つぶと 星 ${d.s}こ${d.got.length ? '、それに 魚' : ''}で、しんじゅ ${p}！`,
      `貝の中に、${x}が 入っていた！`,
    ],
    () => leaveAq(),
  );
}

// ---- えらぶ・つくる 画面 ----
const luCan = (k) =>
  Object.entries(LURE[k][1]).every(([m, n]) => mhave(m) >= n) && (k != 'ryori' || Object.values(S.dish).some((n) => n > 0));
let luPick = 0;
const luPlaces = () => {
  const w = waterAhead();
  return w ? fishPlaces(...w) : null;
};
MORE.lure = (b) => {
  const L = S.lure,
    pl = luPlaces(),
    N = luTotal(),
    dish = Object.keys(DISH).filter((k) => S.dish[k] > 0);
  b.innerHTML = `<h2>ルアー <small>ルアーの魚 ${N} / ${LUALL.length}</small></h2><p>つける ルアーを えらぼう。「なし」なら、いつもの つりです。</p><button class="q row lu" data-on="" aria-pressed="${!L.on}"><span><b>なし</b><small>いつもの エサで つる</small></span></button>${Object.keys(
    LURE,
  )
    .map((k) => {
      const [n, M_3, d] = LURE[k],
        left = luLeft(k);
      if (!L.r[k])
        return `<div class="q lu done"><b>？？？の レシピ</b><small>${k == 'den' ? `ルアーの魚を ぜんぶ つると ひらめく（${N} / ${LUALL.length - 1}）` : '宝箱、びんの手紙、旅の商人、じしゃくルアーなどで 見つかる'}</small></div>`;
      const fav = k == 'ryori' && L.d && pl ? luFav(L.d, pl) : null;
      return `<div class="q lu ${L.on == k ? 'on' : ''}"><canvas data-y="l_${k}" width="160" height="160"></canvas><div><b>${n}</b><small>${d}</small>${k == 'ryori' && L.d ? `<small>のせた料理: ${DISH[L.d][0]}${fav ? `（ここでは「${S.book[fav] ? FISH[fav][0] : '？？？'}」の 大好物）` : ''}</small>` : ''}<small class="lm">${Object.entries(
        M_3,
      )
        .map(([m, c]) => `<span class="${mhave(m) < c ? 'ng' : ''}">${useT(MAT[m][0], c, mhave(m))}</span>`)
        .join('')}${
        k == 'ryori'
          ? `<span class="${dish.length ? '' : 'ng'}">${useT(
              'りょうり',
              1,
              dish.reduce((a, q) => a + S.dish[q], 0),
            )}</span>`
          : ''
      }</small><div class="slots">${left ? `<button data-on="${k}" aria-pressed="${L.on == k}">${L.on == k ? 'つけている' : 'つける'}（のこり ${left}回）</button>` : ''}<button data-mk="${k}" ${luCan(k) && left < 99 ? '' : 'disabled'}>${left ? '1回 ふやす' : 'つくる（1回ぶん）'}</button></div>${
        k == 'ryori' && left
          ? `<small>どの料理ルアーを つかう？</small><div class="slots">${Object.keys(L.ds)
              .map((q) => `<button data-dq="${q}" aria-pressed="${L.d == q}">${DISH[q][0]} ${L.ds[q]}回</button>`)
              .join('')}</div>`
          : ''
      }${k == 'ryori' && luPick ? `<small>のせる料理を えらんでね</small><div class="slots">${dish.map((q) => `<button data-ds="${q}">${useT(DISH[q][0], 1, S.dish[q])}</button>`).join('')}</div>` : ''}</div></div>`;
    })
    .join(
      '',
    )}${S.make ? '' : '<p>素材は、町を つくりはじめると ひろえるように なります。</p>'}<p>ルアーは、つりあげると 1回ぶん へります。にげられた回は 数えません。素材は「使う数 / もっている数」です。</p>`;
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e.dataset)));
  on('[data-on]', (d) => {
    L.on = d.on;
    Snd.play('ui');
    toast(d.on ? `「${LURE[d.on][0]}」を つけた！` : 'ルアーを はずした');
    luBtn();
    save(1);
    redraw();
  });
  const make = (k, ds) => {
    if (!luCan(k)) return;
    for (const m in LURE[k][1]) addMat(m, -LURE[k][1][m]);
    if (ds) {
      S.dish[ds]--;
      L.ds[ds] = (L.ds[ds] || 0) + 1;
      L.d = ds;
      luSum(L);
    } else L.n[k] = Math.min(99, luLeft(k) + 1);
    L.on = k;
    if (!dish.some((q) => S.dish[q] > 0)) luPick = 0;
    Snd.play('win');
    P.dance = 1.5;
    toast(`「${LURE[k][0]}」を 1回ぶん つくった！（のこり ${luLeft(k)}回）`);
    luBtn();
    save(1);
    redraw();
  };
  on('[data-mk]', (d) => {
    if (d.mk == 'ryori') (luPick = !luPick), Snd.play('ui'), redraw();
    else make(d.mk);
  });
  on('[data-ds]', (d) => make('ryori', d.ds));
  on('[data-dq]', (d) => ((L.d = d.dq), Snd.play('ui'), save(1), redraw()));
  thumbQ = [...b.querySelectorAll('[data-y]')];
};
{
  const craft = MORE.craft;
  MORE.craft = (b) => {
    craft(b);
    if (cr || hn) return;
    const e = document.createElement('button');
    e.className = 'q row';
    e.innerHTML = '<span><b>ルアーを つくる</b><small>素材から、とくべつな 魚が つれる ルアーを つくる</small></span>';
    e.onclick = () => (Snd.play('ui'), openPanel('lure'));
    b.querySelector('h2').after(e);
  };
}
// 水べに立つと出る「ルアー」ボタン
function luBtn() {
  const e = $('#lub');
  if (!e) return;
  const o = S.lure.on && luLeft(S.lure.on) ? S.lure.on : '';
  e.lastChild.textContent = 'ルアー: ' + (o ? LURE[o][0].replace(/ルアー$|なルアー$|のルアー$/, '') + ` ${luLeft(o)}回` : 'なし');
}
let luB = 0;
function stepLure(dt, t) {
  if (!G.playing || !S.lure) return;
  if (!luB) {
    luB = 1;
    const e = document.createElement('button');
    e.id = 'lub';
    e.hidden = true;
    e.innerHTML = '<kbd>L</kbd><span></span>';
    e.onclick = () => (Snd.play('ui'), openPanel('lure'));
    $('#prompt').after(e);
  }
  if (tick % 6 == 1) {
    const s = !!near && near.t == 'つりをする' && !P.room && !panel && !P.fish;
    if ($('#lub').hidden == s) ($('#lub').hidden = !s), s && luBtn();
  }
  stepLureM();
  if (P.fish?.k == 'gbox' && P.fish.st == 'land' && Math.random() < dt * 16) {
    const p = P.fish.m.position;
    puff(
      V3(p.x + (Math.random() - 0.5) * 5, p.y + (Math.random() - 0.4) * 3.4, p.z + (Math.random() - 0.5) * 3),
      1,
      ['#fff2a0', '#ffffff', '#ffd23a'],
      { s: 0.4, vy: 0.8, g: 0, l: 1.1, sz: 0.3, sh: 2 },
    );
  }
  stepLuRun(dt, t);
}
GUIDE.push([
  'あそぶ',
  'ルアーを つくる',
  '専用の巨大魚、宝箱、へんな魚……ルアーで かわる つり',
  'rod',
  () => () => openPanel('lure'),
]);
// ---- おみやげ ----
Object.assign(FURN, {
  lu_pearl: Object.assign(
    [
      '人魚の しんじゅ貝',
      null,
      0.5,
      () => [
        ...LR((q) =>
          range(7).map((i) =>
            part(sph(0.28, 10, 7), {
              c: '#c89af0',
              t: '#ffe8ff',
              p: [(i - 3) * 0.13, q > 0 ? 0.55 : 0.16, q > 0 ? -0.26 : 0.05],
              r: [q > 0 ? -0.9 : 0, (i - 3) * -0.14, 0],
              s: [0.42, 0.3, 1.5],
            }),
          ),
        ).flat(),
        part(sph(0.2, 18, 12), { c: '#ffd6f0', t: '#ffffff', k: 1.5, p: [0, 0.36, 0.08] }),
      ],
    ],
    { cat: 'prize' },
  ),
  lu_tro: Object.assign(
    [
      'はじまりの うぱ像',
      null,
      0.6,
      () => {
        const g = merge(FISHG.ulast('#ffd0de', '#ffd34d'));
        return [
          part(cyl(0.52, 0.6, 0.2, 22), { c: '#4a6ab0', t: '#8ab0f0', p: [0, 0.1, 0] }),
          part(cyl(0.44, 0.48, 0.14, 22), { c: '#ffd34d', p: [0, 0.26, 0] }),
          g.rotateX(-0.9).scale(0.55, 0.55, 0.55).translate(0, 0.95, 0),
        ];
      },
    ],
    { cat: 'prize' },
  ),
});
