// 花と、ふえた野菜。花を組み合わせて作る「花かざり」
'use strict';
Object.assign(CROPS, {
  corn: ['とうもろこし', 5, 210, 3, '#ffd23f', '#6fb84a'],
  nasu: ['なす', 4, 150, 3, '#6b3fa0', '#5a9a4a'],
  kyuri: ['きゅうり', 4, 120, 3, '#4fa83f', '#6fc05a'],
  satsuma: ['さつまいも', 5, 270, 3, '#c0457a', '#6aa84f'],
  suika: ['すいか', 8, 360, 2, '#3f9a4a', '#4f9a45'],
  budou: ['ぶどう', 8, 330, 3, '#7a4fc0', '#6fae4a'],
});
Object.assign(DISH, {
  yakicorn: ['やきとうもろこし', { corn: 2 }, ['jump', 'speed'], 180, '#c9e8a8', ['#ffd23f', '#e8a030', '#ffe27a']],
  natsu: [
    'なつやさいカレー',
    { nasu: 1, kyuri: 1, tomato: 1 },
    ['speed', 'warm'],
    240,
    '#ffffff',
    ['#c98a3a', '#6b3fa0', '#7ccf5f'],
  ],
  suijuice: ['すいかジュース', { suika: 1 }, ['swim', 'warm'], 240, '#bfefff', ['#ff5a6a', '#ff8a96', '#3a2a30']],
  potato: ['スイートポテト', { satsuma: 2 }, ['pearl'], 240, '#fff0d8', ['#f2b43f', '#ffd27a', '#c0457a']],
  tart: ['ぶどうのタルト', { budou: 2, mugi: 1 }, ['glide', 'friend'], 240, '#e8d8ff', ['#7a4fc0', '#a888e8', '#e8b45c']],
  tea: ['お花のハーブティー', { lavender: 1, rose: 1 }, ['friend', 'warm'], 300, '#ffe0ec', ['#d88ab0', '#b79aec', '#ffc0d4']],
});

// ---- 花 ---- 形は、まん中が原点で +z を向く（up の花は、上へのびる）
const petals = (n, r0, r, len, w, c, t, o = {}) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU + (o.a || 0) + Math.PI / 2;
      return part(sph(r, 8, 6), {
        c: Array.isArray(c) ? c[i % c.length] : c,
        t: Array.isArray(c) ? c[i % c.length] : Array.isArray(t) ? t[i % t.length] : t,
        k: o.k || 1,
        p: [Math.cos(a) * r0, Math.sin(a) * r0, o.z || 0],
        r: [0, 0, a],
        s: [len, w, o.d || 0.35],
      });
    }),
  core = (c, r = 0.035, z = 0.02, t = c) => part(sph(r, 10, 7), { c, t, p: [0, 0, z], s: [1, 1, 0.6] }),
  roseG = (c, t) => {
    const at = (i) => (Array.isArray(c) ? [c[i % c.length], c[(i + 1) % c.length], c[(i + 2) % c.length]] : c);
    return [
      ...petals(5, 0.066, 0.056, 1, 1.15, at(0), t, { d: 0.55 }),
      ...petals(5, 0.044, 0.05, 0.85, 1.15, at(2), t, { a: 0.6, z: 0.03, d: 0.7 }),
      ...petals(3, 0.021, 0.04, 0.8, 1.1, at(4), t, { a: 0.2, z: 0.055, d: 0.9 }),
      part(sph(0.024, 8, 6), { c: Array.isArray(c) ? c[5] : c, p: [0, 0, 0.082] }),
    ];
  };
const NIJI = ['#ff5f6d', '#ffa04a', '#ffe04a', '#6fd86a', '#5ab8ff', '#a87aff'];
// n なまえ、cols 色のしゅるい [色, 先の色, よび名]、g 形
const FLO = {
  tulip: {
    cols: [
      ['#ff5a6e', '#ff9aa4', 'あか'],
      ['#ffd23f', '#fff0a0', 'きいろ'],
      ['#ff8fc0', '#ffd6e8', 'ピンク'],
      ['#a86ae0', '#d8b8ff', 'むらさき'],
      ['#ffffff', '#ffffff', 'しろ'],
    ],
    g: (c, t) => [
      part(cyl(0.01, 0.012, 0.09, 5), { c: '#6fb85a', p: [0, -0.1, 0] }),
      ...[0, 1, 2, 3, 4, 5].map((i) => {
        const a = i * 1.047 + (i % 2 ? 0 : 0.1),
          r = i % 2 ? 0.045 : 0.034;
        return part(sph(0.068, 10, 8), {
          c: i % 2 ? c : t,
          t: i % 2 ? t : c,
          p: [Math.sin(a) * r, i % 2 ? 0.01 : 0.025, Math.cos(a) * r],
          r: [0, a, 0],
          s: [0.85, 1.5, 0.5],
        });
      }),
    ],
    up: 1,
    one: 1,
  },
  rose: {
    cols: [
      ['#e83050', '#ff7a8f', 'あか'],
      ['#ff8fb4', '#ffd0e0', 'ピンク'],
      ['#fffaf0', '#ffffff', 'しろ'],
      ['#ffc94a', '#ffe9a0', 'きいろ'],
      ['#5a8af0', '#a8c8ff', 'あお'],
    ],
    g: roseG,
  },
  gerbera: {
    cols: [
      ['#ff7a3a', '#ffb06a', 'オレンジ'],
      ['#ff5f9a', '#ffa8c8', 'ピンク'],
      ['#ffd84a', '#fff0a0', 'きいろ'],
      ['#ffffff', '#ffffff', 'しろ'],
      ['#e8404a', '#ff8a8a', 'あか'],
    ],
    g: (c, t) => [
      ...petals(14, 0.075, 0.042, 1.15, 0.45, c, t),
      ...petals(9, 0.045, 0.03, 1.1, 0.5, t, c, { z: 0.018 }),
      core('#6a4030', 0.034, 0.03, '#ffd84a'),
    ],
  },
  cosmos: {
    cols: [
      ['#ff9acb', '#ffd8ea', 'ピンク'],
      ['#ffffff', '#ffffff', 'しろ'],
      ['#c8407a', '#e88ab0', 'こいピンク'],
      ['#ff9a4a', '#ffc88a', 'オレンジ'],
    ],
    g: (c, t) => [...petals(8, 0.07, 0.05, 1.05, 0.72, c, t, { d: 0.25 }), core('#ffd23f', 0.03, 0.015)],
  },
  sakuraso: {
    cols: [
      ['#ff8fc4', '#ffe0ee', 'ピンク'],
      ['#c88af0', '#ecd8ff', 'むらさき'],
      ['#ffffff', '#ffffff', 'しろ'],
    ],
    g: (c, t) => [
      ...petals(5, 0.06, 0.036, 1.25, 0.8, c, t, { a: 0.22, d: 0.3 }),
      ...petals(5, 0.06, 0.036, 1.25, 0.8, c, t, { a: -0.22, d: 0.3 }),
      core('#ffe04a', 0.026, 0.012),
    ],
    low: 1,
  },
  yuri: {
    cols: [
      ['#ffffff', '#f4ffe8', 'しろ'],
      ['#ff9ab8', '#ffe0ea', 'ピンク'],
      ['#ff8a3a', '#ffc07a', 'オレンジ'],
    ],
    g: (c, t) => [
      ...petals(3, 0.08, 0.055, 1.35, 0.55, c, t, { d: 0.3 }),
      ...petals(3, 0.08, 0.055, 1.35, 0.45, t, c, { a: 1.05, z: 0.012, d: 0.3 }),
      core('#c8e88a', 0.026, 0),
      ...[0, 1, 2, 3, 4].map((i) =>
        part(sph(0.012, 6, 5), { c: '#c8702a', p: [Math.cos(i * 1.257) * 0.03, Math.sin(i * 1.257) * 0.03, 0.07] }),
      ),
    ],
  },
  asagao: {
    cols: [
      ['#4a78f0', '#ffffff', 'あお'],
      ['#c04ad0', '#ffffff', 'むらさき'],
      ['#ff5f8a', '#ffffff', 'ピンク'],
    ],
    g: (c, t) => [
      part(sph(0.12, 20, 8), { c, s: [1, 1, 0.2] }),
      part(tor(0.108, 0.014, 6, 24), { c, p: [0, 0, 0.012] }),
      ...petals(5, 0.045, 0.03, 1.3, 0.28, t, t, { z: 0.022, d: 0.2 }),
      core('#fff6c0', 0.03, 0.02),
    ],
  },
  ajisai: {
    cols: [
      ['#6a9af0', '#c0d8ff', 'あお'],
      ['#b48af0', '#e0d0ff', 'むらさき'],
      ['#ff9ac0', '#ffdcea', 'ピンク'],
      ['#a8e0c0', '#e8ffe8', 'みどり'],
    ],
    g: (c, t) => {
      const L = [part(sph(0.095, 12, 8), { c, s: [1, 1, 0.8] })];
      for (let i = 0; i < 15; i++) {
        const r = Math.sqrt((i + 0.4) / 15) * 1.25,
          a = i * 2.4,
          x = Math.sin(r) * Math.cos(a),
          y = Math.sin(r) * Math.sin(a);
        for (const q of [0.4, 1.97])
          L.push(
            part(sph(0.03, 6, 4), {
              c: i % 3 ? t : c,
              p: [x * 0.105, y * 0.105, Math.cos(r) * 0.088],
              r: [-y * 1.1, x * 1.1, q + i],
              s: [1.15, 0.5, 0.35],
            }),
          );
      }
      return L;
    },
  },
  tanpopo: {
    cols: [
      ['#ffd21f', '#ffef8a', 'きいろ'],
      ['#ffffff', '#ffffff', 'わたげ'],
    ],
    g: (c, t) => [
      ...petals(11, 0.062, 0.036, 1.2, 0.4, c, t),
      ...petals(8, 0.04, 0.034, 1.1, 0.42, t, c, { z: 0.018, a: 0.1 }),
      ...petals(7, 0.018, 0.03, 1, 0.4, c, t, { z: 0.034 }),
    ],
    low: 1,
  },
  lavender: {
    cols: [
      ['#9a7ae8', '#cbb8ff', 'むらさき'],
      ['#6a7af0', '#b0c0ff', 'あおむらさき'],
      ['#f0a0d0', '#ffd8ee', 'ピンク'],
    ],
    g: (c, t) => [
      part(cyl(0.008, 0.01, 0.26, 5), { c: '#7ab06a' }),
      ...[0, 1, 2, 3, 4].flatMap((j) =>
        [0, 1, 2, 3].map((i) =>
          part(sph(0.026 - j * 0.002, 6, 5), {
            c: j % 2 ? t : c,
            p: [
              Math.cos(i * 1.57 + j * 0.8) * (0.03 - j * 0.004),
              -0.06 + j * 0.04,
              Math.sin(i * 1.57 + j * 0.8) * (0.03 - j * 0.004),
            ],
            s: [1, 1.2, 1],
          }),
        ),
      ),
      part(sph(0.018, 6, 5), { c, p: [0, 0.14, 0], s: [1, 1.5, 1] }),
    ],
    up: 1,
  },
  kasumi: {
    cols: [
      ['#ffffff', '#ffffff', 'しろ'],
      ['#ffc4dc', '#ffeaf2', 'ピンク'],
      ['#c0dcff', '#eaf4ff', 'みずいろ'],
    ],
    g: (c, t) =>
      rg(11).flatMap((i) => {
        const r = Math.sqrt(i / 11) * 0.11,
          a = i * 2.4,
          z = 0.05 - r * 0.25 + (i % 3) * 0.012;
        return [
          part(sph(0.026, 7, 5), { c, t, p: [Math.cos(a) * r, Math.sin(a) * r, z] }),
          part(cyl(0.004, 0.004, 0.07, 4), {
            c: '#8fc07a',
            p: [Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, z - 0.035],
            r: [Math.PI / 2, 0, 0],
          }),
        ];
      }),
  },
  himawari: {
    cols: [
      ['#ffd21f', '#fff0a0', 'きいろ'],
      ['#ff9a2a', '#ffcf7a', 'オレンジ'],
    ],
    g: (c, t) => [
      ...petals(13, 0.088, 0.04, 1.2, 0.55, c, t),
      part(sph(0.062, 14, 8), { c: '#7a4a24', t: '#a8703a', p: [0, 0, 0.012], s: [1, 1, 0.5] }),
    ],
  },
  hoshibana: {
    cols: [
      ['#ffcf2e', '#fff3b0', 'きんいろ'],
      ['#5fc4ff', '#d8f4ff', 'みずいろ'],
      ['#ff86d4', '#ffd8f2', 'ももいろ'],
    ],
    g: (c, t) => [
      part(star(0.125, 0.035), { c, t: c, k: 1.08 }),
      ...petals(5, 0.045, 0.026, 1.1, 0.6, t, t, { a: 0.63, z: 0.045, k: 1.1 }),
      part(sph(0.024, 8, 6), { c: '#ffffff', k: 1.3, p: [0, 0, 0.055] }),
    ],
  },
  nijibara: {
    cols: [
      [NIJI, '#fff', 'にじいろ'],
      [['#ffd0e8', '#d8e8ff', '#fff4c0', '#d8ffe0', '#ecd8ff', '#ffffff'], '#fff', 'パステル'],
    ],
    g: roseG,
  },
};
Object.assign(CROPS, {
  tulip: ['チューリップ', 3, 90, 5, '#ff5a6e', '#6fb85a', 1],
  tanpopo: ['たんぽぽ', 2, 60, 5, '#ffd21f', '#5fae4a', 1],
  cosmos: ['コスモス', 3, 120, 5, '#ff9acb', '#7fbf6a', 1],
  sakuraso: ['さくらそう', 4, 120, 5, '#ff8fc4', '#7cc06a', 1],
  gerbera: ['ガーベラ', 4, 150, 5, '#ff7a3a', '#5fae52', 1],
  kasumi: ['かすみそう', 3, 120, 6, '#ffffff', '#8fc07a', 1],
  asagao: ['あさがお', 4, 150, 5, '#4a78f0', '#5fae52', 1],
  lavender: ['ラベンダー', 4, 180, 5, '#9a7ae8', '#7ab06a', 1],
  ajisai: ['あじさい', 5, 210, 4, '#6a9af0', '#4f9a55', 1],
  yuri: ['ゆり', 6, 240, 4, '#ffffff', '#5fae5a', 1],
  rose: ['バラ', 6, 270, 4, '#e83050', '#4a9048', 1],
  hoshibana: ['ほしの花', 12, 420, 4, '#ffe45c', '#8f7fe0', 1],
  nijibara: ['にじいろバラ', 20, 480, 3, '#ff9acb', '#5fb8a0', 1],
});
for (const k in CROPS) FOODN[k] = CROPS[k][0];
// かけあわせ: となりの花だんに この花があると生まれる、めずらしい色 [色, 先の色, よび名, あいて]
const BREED = {
  tulip: [
    ['#ff8a3a', '#ffd08a', 'オレンジ', 'himawari'],
    ['#4a2f7a', '#9a7ad0', 'くろむらさき', 'lavender'],
  ],
  rose: [
    ['#8a4ae0', '#c8a0ff', 'むらさき', 'lavender'],
    ['#ff9a5a', '#ffd0a0', 'オレンジ', 'gerbera'],
  ],
  gerbera: [
    [['#ffffff', '#ff5f9a'], '#ffd0e0', 'しましま', 'cosmos'],
    ['#8ad86a', '#d0f8b0', 'みどり', 'ajisai'],
  ],
  cosmos: [
    ['#ffd84a', '#fff4b0', 'きいろ', 'tanpopo'],
    [['#ffffff', '#c8407a'], '#ffd8ea', 'しましま', 'sakuraso'],
  ],
  sakuraso: [
    ['#6ab0ff', '#d8ecff', 'みずいろ', 'asagao'],
    ['#ff6a5a', '#ffd0b0', 'さんごいろ', 'tulip'],
  ],
  yuri: [
    ['#c86ae8', '#f0d0ff', 'むらさき', 'asagao'],
    ['#ffe04a', '#fffbc0', 'きいろ', 'himawari'],
  ],
  asagao: [
    ['#30c8c0', '#fffbe0', 'みずあさぎ', 'ajisai'],
    ['#2a2a7a', '#ffe27a', 'よぞら', 'hoshibana'],
  ],
  ajisai: [
    ['#ffe88a', '#ffffff', 'レモン', 'tanpopo'],
    ['#ff6aa0', '#8ab4ff', 'ゆうやけ', 'rose'],
  ],
  tanpopo: [
    ['#ff9ad0', '#ffe0f0', 'ピンク', 'sakuraso'],
    ['#ff8a2a', '#ffc86a', 'オレンジ', 'gerbera'],
  ],
  lavender: [
    ['#ffffff', '#e8f0ff', 'しろ', 'kasumi'],
    ['#30b0d8', '#a0ecff', 'みずいろ', 'asagao'],
  ],
  kasumi: [
    ['#ffe27a', '#fff8d0', 'きいろ', 'himawari'],
    ['#c8a0ff', '#ecdcff', 'ふじいろ', 'lavender'],
  ],
  himawari: [
    ['#e0403a', '#ff9a6a', 'あか', 'rose'],
    ['#ffffff', '#fff8d8', 'しろ', 'yuri'],
  ],
  hoshibana: [
    ['#7a5af0', '#d0c0ff', 'よいやみ', 'lavender'],
    ['#ff6a6a', '#ffd8b0', 'あかぼし', 'tulip'],
  ],
  nijibara: [
    [['#ffd76a', '#fff6c8', '#ffb83a'], '#fff', 'おうごん', 'hoshibana'],
    [['#3a3a8a', '#6a5ad0', '#2a2a5a', '#8a7af0', '#4a4aa0', '#fff0a0'], '#fff', 'よぞら', 'yuri'],
  ],
};
const BASEN = {}; // はじめから えらべる色の数
for (const k in BREED) {
  BASEN[k] = FLO[k].cols.length;
  FLO[k].cols.push(...BREED[k]);
}
const isBred = (s) => {
    const f = splitF(s);
    return !!f && f[1] >= BASEN[f[0]];
  },
  colsOf = (k) => FLO[k].cols.map((_, i) => i).filter((i) => i < BASEN[k] || S.px.fc[k + i]),
  bredN = () => Object.keys(S.px.fc).length;
const NIJIN = 8, // にじいろバラのたねがもらえるまでに、育てる花の数
  isFlo = (k) => Object.prototype.hasOwnProperty.call(FLO, k),
  floN = () => Object.keys(S.fl).length,
  bloomG = {}; // 花1つの形は、使いまわす
const bloomParts = (k, c = 0) => {
  const [a, b] = FLO[k].cols[c % FLO[k].cols.length];
  return FLO[k].g(a, b);
};
const splitF = (s) => {
  const m = /^([a-z]+)(\d)$/.exec(s);
  return m && isFlo(m[1]) && +m[2] < FLO[m[1]].cols.length ? [m[1], +m[2]] : null;
};
const bloomGeo = (s) => (bloomG[s] ??= merge(bloomParts(...splitF(s))));
const bloomIcon = (s) => bloomParts(...splitF(s));

// 花だんに植わっているときの形。v は何本目か（色がかわる）
function floGeo(k, g, v = 0) {
  const o = FLO[k],
    l = CROPS[k][5],
    b = g == 2,
    L = [],
    one = (x, z, h, sc, vv) => {
      L.push(part(cyl(0.012, 0.017, h, 5), { c: l, p: [x, h / 2, z] }));
      if (b) {
        const L_ = colsOf(k),
          e = merge(bloomParts(k, L_[vv % L_.length]));
        e.scale(sc, sc, sc);
        if (!o.up) e.rotateX(-0.55);
        L.push(e.translate(x, h + (o.up ? 0.09 * sc : 0), z));
      } else L.push(part(sph(0.035, 8, 6), { c: l, t: CROPS[k][4], p: [x, h, z], s: [0.8, 1.3, 0.8] }));
    };
  const n = o.low || (o.up && !o.one) || k == 'kasumi' ? 3 : 1,
    h = (o.low ? 0.17 : o.up && !o.one ? 0.36 : 0.46) * (b ? 1 : 0.6);
  for (let i = 0; i < n; i++) {
    const a = i * 2.1 + v,
      r = n > 1 ? 0.1 : 0;
    one(
      Math.cos(a) * r,
      Math.sin(a) * r,
      h * (1 + (((i + v) % 3) - 1) * 0.1),
      n > 1 ? 1.15 : k == 'ajisai' ? 1.75 : 1.5,
      v + (n > 1 ? 0 : i),
    );
  }
  for (let i = 0; i < 4; i++)
    L.push(
      part(sph(0.075, 8, 6), {
        c: l,
        t: '#b8e08a',
        p: [Math.cos(i * 1.57) * 0.1, 0.06 + (o.low ? 0 : (i % 2) * 0.12), Math.sin(i * 1.57) * 0.1],
        r: [0, -i * 1.57, 0.5],
        s: [1.5, 0.28, 0.7],
      }),
    );
  return L;
}
// ふえた野菜の形
function vegGeo(k, b) {
  const [, , , , c, l] = CROPS[k],
    L = [],
    leaf = (x, y, z, r, a, s = 0.5) =>
      L.push(part(sph(r, 10, 7), { c: l, t: '#a8dc7a', p: [x, y, z], r: [0, a, s], s: [1.5, 0.3, 0.8] })),
    around = (n, R, y, r, s) => {
      for (let i = 0; i < n; i++) leaf(Math.cos((i / n) * TAU) * R, y(i), Math.sin((i / n) * TAU) * R, r, (-i / n) * TAU, s);
    };
  if (k == 'corn') {
    const h = b ? 0.95 : 0.5;
    L.push(part(cyl(0.02, 0.03, h, 6), { c: l, p: [0, h / 2, 0] }));
    for (let i = 0; i < 6; i++)
      L.push(
        part(sph(0.1, 8, 6), {
          c: l,
          t: '#b8e08a',
          p: [Math.cos(i * 2.2) * 0.12, h * (0.2 + i * 0.12), Math.sin(i * 2.2) * 0.12],
          r: [0, -i * 2.2, 0.7],
          s: [1.7, 0.16, 0.4],
        }),
      );
    if (b)
      for (const s of [-1, 1])
        L.push(
          part(sph(0.075, 10, 8), {
            c,
            t: '#fff0a0',
            p: [s * 0.09, 0.55 + s * 0.08, 0.05],
            r: [0, 0, -s * 0.3],
            s: [0.8, 1.9, 0.8],
          }),
          part(sph(0.075, 10, 8), {
            c: '#8fce5a',
            p: [s * 0.095, 0.48 + s * 0.08, 0.035],
            r: [0, 0, -s * 0.3],
            s: [0.95, 1.4, 0.9],
          }),
          part(cone(0.03, 0.1, 6), { c: '#e8a86a', p: [s * 0.135, 0.72 + s * 0.08, 0.05], r: [0, 0, -s * 0.3] }),
        );
  } else if (k == 'suika' || k == 'satsuma') {
    around(5, 0.2, () => 0.1, 0.1, 0.35);
    if (b && k == 'suika') {
      L.push(part(sph(0.19, 18, 12), { c, t: '#6fc05a', p: [0, 0.2, 0], s: [1.1, 0.95, 1] }));
      for (let i = 0; i < 6; i++)
        L.push(part(tor(0.19, 0.013, 5, 26), { c: '#1f5a34', p: [0, 0.2, 0], r: [0, (i / 6) * Math.PI, 0], s: [1.1, 0.96, 1] }));
      L.push(part(cyl(0.012, 0.018, 0.09, 5), { c: '#7a8a3a', p: [0, 0.41, 0], r: [0.3, 0, 0.3] }));
    } else if (b)
      for (let i = 0; i < 3; i++)
        L.push(
          part(sph(0.09, 12, 8), {
            c,
            t: '#e87aa0',
            p: [Math.cos(i * 2.1) * 0.09, 0.17, Math.sin(i * 2.1) * 0.09],
            r: [0, -i * 2.1, 1],
            s: [1.9, 0.85, 0.85],
          }),
        );
  } else {
    // なす、きゅうり、ぶどう: 支えの棒にのびる
    const h = b ? 0.8 : 0.45;
    L.push(
      part(cyl(0.016, 0.02, b ? 0.95 : 0.7, 5), { c: '#b08a5a', p: [0, b ? 0.47 : 0.35, 0] }),
      part(cyl(0.013, 0.018, h, 5), { c: l, p: [0.03, h / 2, 0.02], r: [0, 0, -0.03] }),
    );
    around(7, 0.13, (i) => h * (0.25 + (i % 4) * 0.22), 0.085, 0.5);
    if (b && k == 'budou')
      for (const [x, y, z] of [
        [0.17, 0.62, 0.08],
        [-0.15, 0.5, 0.12],
      ])
        for (let i = 0; i < 10; i++) {
          const j = i < 5 ? 0 : i < 8 ? 1 : 2,
            R = [0.055, 0.035, 0][j];
          L.push(
            part(sph(0.036, 8, 6), {
              c,
              t: '#b08af0',
              p: [x + Math.cos(i * 1.35) * R, y - j * 0.055, z + Math.sin(i * 1.35) * R],
            }),
          );
        }
    else if (b)
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + 0.6,
          x = Math.cos(a) * 0.17,
          z = Math.sin(a) * 0.17,
          y = 0.32 + (i % 2) * 0.24;
        L.push(
          part(sph(0.055, 10, 8), {
            c,
            t: k == 'nasu' ? '#8a5fc8' : '#8fd86a',
            p: [x, y, z],
            s: k == 'nasu' ? [1.05, 1.75, 1.05] : [0.62, 2.1, 0.62],
          }),
          part(cone(k == 'nasu' ? 0.05 : 0.03, 0.05, 6), { c: '#4f8f45', p: [x, y + (k == 'nasu' ? 0.09 : 0.115), z] }),
        );
      }
  }
  return L;
}
const VEG2 = ['corn', 'nasu', 'kyuri', 'satsuma', 'suika', 'budou'];

// ふえた料理の、お皿の上
const DISH2 = {
  yakicorn: (L) =>
    [-1, 0, 1].flatMap((i) => [
      part(new T.CapsuleGeometry(0.1, 0.55, 4, 12), { c: L[0], t: L[2], p: [0, 0.2, i * 0.23], r: [0, 0.25, Math.PI / 2] }),
      ...[-0.18, 0, 0.18].map((x) =>
        part(tor(0.102, 0.012, 5, 16), { c: '#a8602a', p: [x, 0.2, i * 0.23 - x * 0.25], r: [0, Math.PI / 2 + 0.25, 0] }),
      ),
    ]),
  suijuice: (L) => [
    part(cyl(0.24, 0.17, 0.62, 22), { c: L[0], t: L[1], p: [0, 0.4, 0] }),
    part(tor(0.24, 0.025, 8, 28), { c: '#ffffff', p: [0, 0.71, 0], r: [Math.PI / 2, 0, 0] }),
    part(cyl(0.022, 0.022, 0.5, 8), { c: '#ffffff', p: [0.08, 0.86, 0], r: [0, 0, -0.25] }),
    part(new T.CylinderGeometry(0.2, 0.2, 0.05, 18, 1, false, 0, Math.PI), {
      c: L[0],
      p: [-0.2, 0.74, 0.03],
      r: [Math.PI / 2, 0, 0],
    }),
    part(tor(0.2, 0.03, 6, 18, Math.PI), { c: '#3f9a4a', p: [-0.2, 0.74, 0.03], r: [Math.PI, 0, Math.PI / 2] }),
  ],
  potato: (L) =>
    [0, 1, 2].flatMap((i) => {
      const x = Math.cos(i * 2.1) * 0.26,
        z = Math.sin(i * 2.1) * 0.26;
      return [
        part(sph(0.2, 14, 8), { c: L[2], p: [x, 0.17, z], r: [0, i, 0], s: [1.35, 0.55, 0.85] }),
        part(sph(0.17, 14, 8), { c: L[0], t: L[1], p: [x, 0.24, z], r: [0, i, 0], s: [1.35, 0.6, 0.85] }),
      ];
    }),
  tart: (L) => [
    part(cyl(0.44, 0.36, 0.16, 24), { c: '#d99a52', t: L[2], p: [0, 0.18, 0] }),
    part(cyl(0.38, 0.38, 0.04, 24), { c: '#fff4d8', p: [0, 0.27, 0] }),
    ...rg(14).map((i) =>
      part(sph(0.085, 10, 8), {
        c: L[0],
        t: L[1],
        p: [Math.cos(i * 2.4) * 0.09 * Math.sqrt(i), 0.35, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i)],
      }),
    ),
  ],
  tea: (L) => [
    part(cyl(0.32, 0.2, 0.36, 26), { c: '#fff6fa', t: '#ffffff', p: [0, 0.28, 0] }),
    part(tor(0.13, 0.03, 8, 20), { c: '#ffffff', p: [0.37, 0.3, 0] }),
    part(cyl(0.29, 0.29, 0.02, 26), { c: '#e8a06a', p: [0, 0.455, 0] }),
    merge(bloomParts('rose', 1))
      .rotateX(-Math.PI / 2)
      .translate(0.06, 0.47, 0.05),
    merge(bloomParts('lavender')).rotateZ(1.3).translate(-0.1, 0.48, -0.1),
  ],
};

// 花だん: はたけと同じように使える、レンガの花だん
FURN.kadan = Object.assign(
  [
    '花だん',
    40,
    0,
    () => [
      part(box(1.86, 0.36, 1.26), { c: '#5a3d28', t: '#7a5538', p: [0, 0.15, 0] }),
      ...[0, 1].flatMap((j) =>
        rg(24).map((i) => {
          const u = (i + j * 0.5) % 24,
            s = u < 7 ? 0 : u < 12 ? 1 : u < 19 ? 2 : 3,
            t = [u - 3, u - 9, 15 - u, 21 - u][s] * 0.3,
            x = [t, 1.02, t, -1.02][s],
            z = [0.72, -t, -0.72, -t][s];
          return part(box(s % 2 ? 0.14 : 0.29, 0.15, s % 2 ? 0.29 : 0.14), {
            c: ['#e8a08a', '#f2c0a8', '#fff0e0'][(i + j) % 3],
            t: '#fff4ea',
            p: [clamp(x, -1.02, 1.02), 0.09 + j * 0.16, clamp(z, -0.72, 0.72)],
          });
        }),
      ),
      ...LRm((s) => part(sph(0.1, 10, 8), { c: '#ffffff', p: [s * 1.02, 0.4, 0.72] })),
    ],
  ],
  { cat: 'yard' },
);

// ---- たねをえらぶ ----
let seedF = null, // たねをまく花だん
  seedTab = 0,
  lastSeed = null;
const seedWhy = (k) =>
  k == 'nijibara' ? `花を ${NIJIN}しゅるい そだてると もらえる（いま ${floN()}）` : '雲の上の王国を たすけると もらえる';
const secT = (s) => (s < 120 ? s + '秒' : +(s / 60).toFixed(1) + '分');
function sow(k) {
  const f = seedF;
  if (!f || f.c || !seedOpen(k) || S.pearls < CROPS[k][1]) return;
  S.pearls -= CROPS[k][1];
  Object.assign(f, { c: k, t: Date.now() });
  delete f.u;
  lastSeed = k;
  seedF = null;
  closePanel();
  Snd.play('got');
  toast(CROPS[k][0] + 'の たねをまいた！ 水をやると はやくそだつよ');
  drawFarm();
  hud();
  save(1);
}
MORE.seed = (b) => {
  const L = Object.keys(CROPS).filter((k) => !!isFlo(k) == !!seedTab);
  b.innerHTML = `<h2>どの たねをまく？</h2><div class="row"><span>しんじゅ <b>${S.pearls}</b></span><span>そだてた花 ${floN()} / ${Object.keys(FLO).length}</span></div>${
    lastSeed && S.pearls >= CROPS[lastSeed][1]
      ? `<button class="btn" data-k="${lastSeed}">まえとおなじ「${CROPS[lastSeed][0]}」をまく</button>`
      : ''
  }<div class="slots"><button data-s="0" aria-pressed="${!seedTab}">やさい・くだもの</button><button data-s="1" aria-pressed="${!!seedTab}">花</button></div><div class="grid">${L.map(
    (k) => {
      const o = seedOpen(k),
        C_ = CROPS[k];
      return `<button class="it ${o ? 'kn' : ''}" data-k="${k}" ${o && S.pearls >= C_[1] ? '' : 'disabled'}><canvas data-y="${seedTab ? `b_${k}0` : 'c_' + k}" width="160" height="160"></canvas><b>${o ? C_[0] : '？？？'}</b><small>${o ? `${secT(C_[2])}で ${C_[3]}こ` : seedWhy(k)}</small>${o ? `<em class="pay"><i class="pl"></i>${C_[1]}</em>` : ''}</button>`;
    },
  ).join(
    '',
  )}</div><p>${seedTab ? '花は、クラフト屋さんで「花かざり」にできます。1つの花だんに、いろいろな色がさきます。花だんを となりどうしに ならべて ちがう花を育てると、めずらしい色が 生まれることも。' : 'やさいは、りょうりに使えます。'}おうちにいない間も そだちます。水をやると、のこりの時間が半分になります。</p>`;
  if (seedTab && floN())
    b.insertAdjacentHTML(
      'beforeend',
      `<h2>かけあわせ ずかん <small>${bredN()} / 28</small></h2><div class="grid">${Object.keys(BREED)
        .filter((k) => S.fl[k])
        .flatMap((k) =>
          BREED[k].map((c, i) => {
            const s = k + (BASEN[k] + i),
              o = S.px.fc[s];
            return `<div class="it bk ${o ? '' : 'no'}"><canvas data-y="b_${s}" width="160" height="160"></canvas><b>${o ? c[2] : '？？？'}</b><small>${CROPS[k][0]} × ${S.fl[c[3]] ? CROPS[c[3]][0] : '？'}</small></div>`;
          }),
        )
        .join('')}</div>`,
    );
  for (const e of b.querySelectorAll('[data-s]')) e.onclick = () => ((seedTab = +e.dataset.s), Snd.play('ui'), drawPanel());
  for (const e of b.querySelectorAll('[data-k]')) e.onclick = () => sow(e.dataset.k);
  thumbQ = [...b.querySelectorAll('[data-y]')];
};
function openSeed(f) {
  seedF = f;
  if (f.k == 'kadan') seedTab = 1;
  openPanel('seed');
}
// となりの花だんの花と、かけあわせる
function crossF(k, f) {
  const h = S.homes.find((q) => q.items.includes(f));
  if (!h) return;
  const near_ = h.items.filter(
      (q) => q != f && isPlot(q.k) && q.c && isFlo(q.c) && hyp(q.x - f.x, q.z - f.z) < 3.8 && stage(q) > 0,
    ),
    i = BREED[k].findIndex((b, j) => !S.px.fc[k + (BASEN[k] + j)] && near_.some((q) => q.c == b[3]));
  if (i < 0) return;
  if (Math.random() > 0.6)
    return void setTimeout(() => toast('……いま、ちがう色の めが 見えたような？ もういちど ためしてみよう'), 5400);
  const b = BREED[k][i];
  S.px.fc[k + (BASEN[k] + i)] = 1;
  S.pearls += 15;
  setTimeout(() => {
    Snd.play('win');
    puff(V3(P.pos.x, P.pos.y + 1, P.pos.z), 40, [].concat(b[0], '#fff', '#ffe27a'), { s: 3.5, vy: 4 });
    popup({
      lead: 'あたらしい花が うまれた！',
      title: `${b[2]}の ${CROPS[k][0]}`,
      text: `「${CROPS[k][0]}」と「${CROPS[b[3]][0]}」の かけあわせ。花だんでも 花かざりでも、この色が えらべるよ。しんじゅ +15（${bredN()} / 28）`,
      btn: 'すてき！',
      done: hud,
    });
    drawFarm(1);
  }, 900);
}
// 花をしゅうかくしたとき
function gotFlower(k, f) {
  if (f) crossF(k, f);
  if (S.fl[k]) return;
  const n = floN();
  S.fl[k] = 1;
  S.pearls += 5;
  setTimeout(
    () =>
      toast(
        n + 1 == NIJIN && !S.fl.nijibara
          ? '「にじいろバラ」の たねが まけるようになった！'
          : n
            ? `はじめての「${CROPS[k][0]}」！ しんじゅ +5（そだてた花 ${n + 1} / ${Object.keys(FLO).length}）`
            : '花は、さくら村のクラフト屋さんで「花かざり」にできるよ！ しんじゅ +5',
      ),
    2600,
  );
}

// ---- 花かざり ----
const onEl = (x, y, z, k = 1.04) => {
    // 頭のだ円の表面に、外向きに
    const n = V3(x / EL[0] ** 2, y / EL[1] ** 2, z / EL[2] ** 2).normalize();
    return { p: [x * k, y * k, z * k], n: n.toArray() };
  },
  ringH = (a, y) => {
    const k = Math.sqrt(1 - (y / EL[1]) ** 2);
    return onEl(Math.sin(a) * EL[0] * k, y, Math.cos(a) * EL[2] * k);
  };
const TRIO = [
  [0, 0],
  [-0.13, -0.09],
  [0.13, -0.09],
];
// [名前, ねだん, つける場所, 花の数, { 花の位置, 大きさ, つける体, リボンの位置, 台 }, 説明]
const HANA = {
  kanmuri: [
    '花かんむり',
    50,
    'head',
    10,
    {
      mid: 5, // ならびの まん中が、正面
      at: (i) => ringH((i / 10 - 0.5) * TAU, 0.31 + Math.cos((i / 10 - 0.5) * TAU) * 0.03),
      s: 1.4,
      bow: () => ({ p: [0, 0.3, -0.45], n: [0, 0.2, -1] }),
      base: () => mesh(tor(1, 0.055, 8, 48), M_('#6fae5a'), [0, 0.31, 0], [Math.PI / 2 - 0.06, 0, 0], [0.49, 0.385, 0.45]),
    },
    'あたまを ぐるりとかこむ',
  ],
  katyu: [
    '花のカチューシャ',
    40,
    'head',
    7,
    {
      mid: 3,
      at: (i) => {
        const a = (i - 3) * 0.3;
        return onEl(Math.sin(a) * EL[0] * 0.98, Math.cos(a) * EL[1] * 0.98, 0.1);
      },
      s: 1.4,
      bow: () => ({ p: [0.5, 0.26, 0.24], n: [0.8, 0.4, 0.6] }),
      base: (c) =>
        mesh(tor(1, 0.03, 8, 40, Math.PI * 0.66), CL(c), [0, 0, 0.1], [0, 0, Math.PI * 0.17], [EL[0] * 1.01, EL[1] * 1.01, 1]),
    },
    'あたまの上に ならべる',
  ],
  kami: [
    '花のかみかざり',
    30,
    'head',
    3,
    {
      at: (i) => {
        const [x, y] = TRIO[i % 3] || TRIO[0],
          X = -0.35 + x,
          Y = 0.32 + y * 1.0;
        return onEl(X, Y, EL[2] * Math.sqrt(Math.max(0, 1 - (X / EL[0]) ** 2 - (Y / EL[1]) ** 2)), 1.03);
      },
      s: 1.4,
      bow: () => ({ p: [-0.44, 0.06, 0.4], n: [-0.6, 0.1, 0.9] }),
    },
    'あたまの よこに 3つ',
  ],
  hoppe: [
    'ほっぺの花',
    20,
    'face',
    2,
    {
      at: (i) => {
        const x = i % 2 ? 0.44 : -0.44,
          y = -0.17;
        return onEl(x, y, EL[2] * Math.sqrt(1 - (x / EL[0]) ** 2 - (y / EL[1]) ** 2), 1.01);
      },
      s: 1.05,
      bow: () => ({ p: [0, -0.4, 0.26], n: [0, -0.3, 1] }),
    },
    'ほっぺに 1つずつ',
  ],
  lei: [
    '花のくびかざり',
    50,
    'face',
    8,
    {
      on: 'torso',
      mid: 4,
      at: (i) => {
        const a = (i / 8 - 0.5) * TAU;
        return {
          p: [Math.sin(a) * 0.35, 0.62 - Math.cos(a) * 0.06, Math.cos(a) * 0.35],
          n: [Math.sin(a), 0.35, Math.cos(a)],
        };
      },
      s: 1.15,
      bow: () => ({ p: [0, 0.66, -0.38], n: [0, 0.2, -1] }),
      base: (c) => mesh(tor(0.31, 0.024, 8, 32), CL(c), [0, 0.64, 0], [Math.PI / 2 + 0.12, 0, 0]),
    },
    'ふくの上から つけられる',
  ],
  corsage: [
    '花のコサージュ',
    30,
    'face',
    3,
    {
      on: 'torso',
      at: (i) => {
        const [x, y] = TRIO[i % 3] || TRIO[0],
          a = 0.45 + x * 2.2,
          Y = 0.55 + y;
        return { p: tor_(a, Y, 0.1), n: [Math.sin(a), 0.25, Math.cos(a)] };
      },
      s: 1.0,
      bow: () => ({ p: tor_(0.45, 0.32, 0.1), n: [0.45, 0.1, 0.9], k: 0.7 }),
    },
    'むねに かざる。ふくの上から つけられる',
  ],
  skirt: [
    '花のドレス',
    70,
    'body',
    10,
    {
      on: 'torso',
      mid: 5,
      at: (i) => {
        const a = (i / 10 - 0.5) * TAU;
        return { p: [Math.sin(a) * 0.56, 0.22, Math.cos(a) * 0.56], n: [Math.sin(a), 0.5, Math.cos(a)] };
      },
      s: 1.2,
      bow: () => ({ p: tor_(0, 0.5, 0.1), n: [0, 0.1, 1] }),
      base: (c) => grp(top_(CL(c), 0.42), skirt(CL(c))),
    },
    'すそに 花がさく ドレス',
  ],
  taba: [
    'せなかの花たば',
    60,
    'back',
    7,
    {
      on: 'torso',
      at: (i) => {
        const a = i ? ((i - 1) / 6) * TAU : 0,
          r = i ? 0.2 : 0,
          x = Math.cos(a) * r,
          y = Math.sin(a) * r;
        return { p: [0.42 + x, 1.04 + y * 0.6, -0.5 + y * 0.8 * -0.4 - (i ? 0 : 0.03)], n: [x * 1.6, 0.8 + y, -0.9 - y * 0.6] };
      },
      s: 1.45,
      bow: () => ({ p: [0.12, 0.5, -0.47], n: [0, 0, -1] }),
      base: (c) => {
        const g = put(
          grp(
            mesh(new T.CylinderGeometry(0.27, 0.05, 0.5, 20, 1, true), M_(c, { d: 1 }), [0, 0.06, 0]),
            mesh(cyl(0.05, 0.075, 0.18, 10), M_('#6fae5a'), [0, -0.25, 0]),
          ),
          [0.24, 0.72, -0.42],
          [-0.36, 0, -0.5],
        );
        return g;
      },
    },
    'せなかに せおう 花たば',
  ],
  hane: [
    '花のはね',
    80,
    'back',
    8,
    {
      on: 'torso',
      at: (i) => {
        const s = i < 4 ? -1 : 1,
          [x, y] = [
            [0.44, 0.66],
            [0.76, 0.8],
            [0.8, 0.46],
            [0.5, 0.33],
          ][i % 4] || [0, 0];
        return { p: [s * x, y, -0.36 - x * 0.12], n: [s * 0.15, 0.1, -1], two: 1 };
      },
      s: 1.7,
      bow: () => ({ p: [0, 0.56, -0.4], n: [0, 0, -1] }),
      base: (c) =>
        grp(
          LRm((s) => [
            mesh(sph(0.26, 18, 12), M_(c, { d: 1, a: 0.5 }), [s * 0.62, 0.72, -0.4], [0, s * 0.2, s * 0.2], [1.6, 0.95, 0.07]),
            mesh(sph(0.2, 18, 12), M_(c, { d: 1, a: 0.5 }), [s * 0.62, 0.4, -0.4], [0, s * 0.2, -s * 0.2], [1.6, 0.95, 0.07]),
          ]),
        ),
    },
    '花でできた はね',
  ],
};
for (const k in HANA) CLOTH[k] = HANA[k];
const HADD = ['なし', 'はっぱ', 'リボン', 'しんじゅ'],
  HSIZE = [
    ['ちいさめ', 0.8],
    ['ふつう', 1],
    ['おおきめ', 1.25],
  ];
const isHana = (t) => Object.prototype.hasOwnProperty.call(HANA, t);
const kinds = (L) => new Set(L.filter(Boolean).map((s) => splitF(s)[0]));
// セーブから読む。知らない花や、こわれた文字は はずす
function cleanHana(d, num) {
  const L = String(typeof d.d == 'string' ? d.d.slice(0, 400) : '').split('.'),
    a = rg(HANA[d.t][3]).map((i) => (L[i] && splitF(L[i]) ? L[i] : ''));
  if (!a.some(Boolean)) return null;
  return {
    t: d.t,
    n: cleanName(d.n, 10) || HANA[d.t][0],
    c: Math.round(num(d.c, 1, 15, 1)),
    p: Math.round(num(d.p, 0, 2, 1)),
    e: Math.round(num(d.e, 0, 3, 0)),
    d: a.join('.'),
  };
}
const hanaG = {};
const freeHana = (k) => {
  hanaG[k]?.dispose();
  delete hanaG[k];
};
function hanaGeo(d, ghost) {
  const o = HANA[d.t][4],
    L = d.d.split('.'),
    G_ = [],
    q = new T.Object3D(),
    add = (g, at, s, back) => {
      q.position.set(...at.p);
      q.rotation.set(0, 0, 0);
      q.lookAt(at.p[0] + at.n[0], at.p[1] + at.n[1], at.p[2] + at.n[2]);
      if (back) q.rotateY(Math.PI);
      q.scale.setScalar(s);
      q.updateMatrix();
      G_.push(g.clone().applyMatrix4(q.matrix));
    },
    s = o.s * HSIZE[d.p][1];
  L.forEach((f, i) => {
    const at = o.at(i);
    if (f) {
      add(bloomGeo(f), at, s);
      if (at.two) add(bloomGeo(f), at, s, 1); // はねは、前からも見える
      if (d.e == 1)
        add(
          (bloomG.leaf ??= merge(
            [0.5, 2.6].map((a) =>
              part(sph(0.06, 8, 6), {
                c: '#5fae4a',
                t: '#a8dc7a',
                p: [Math.cos(a) * 0.12, Math.sin(a) * 0.12, -0.015],
                r: [0, 0, a],
                s: [1.5, 0.65, 0.25],
              }),
            ),
          )),
          at,
          s,
        );
    }
    if (ghost && (!f || i == ghost - 1)) {
      // 花をおく場所のしるし。えらんでいる わくは 黄色
      const on = i == ghost - 1,
        k = on ? 'ghost1' : 'ghost0';
      bloomG[k] ??= part(tor(on ? 0.1 : 0.06, on ? 0.016 : 0.013, 6, 20), { c: on ? '#ffd21f' : '#ffffff', k: 1.2 });
      add(bloomG[k], { p: at.p.map((v, q) => v + at.n[q] * (f ? 0.02 : 0.07)), n: at.n }, on && f ? s * 1.3 : 1);
    }
  });
  if (d.e == 3)
    L.forEach((_, i) => {
      if (!L[i] && !L[(i + 1) % L.length]) return;
      const at = o.at(L.length > 3 ? i + 0.5 : i),
        a = L.length > 3 && !at.two ? at : o.at(i);
      add(
        (bloomG.pearl ??= part(sph(0.036, 10, 8), { c: '#fff6fb', k: 1.15 })),
        L.length > 3 && !at.two ? { p: a.p, n: a.n } : { p: [a.p[0], a.p[1] - 0.13 * s, a.p[2] + a.n[2] * 0.03], n: a.n },
        1,
      );
    });
  return G_.length ? merge(G_) : null;
}
function buildHana(k, d, f, ghost) {
  const o = HANA[d.t][4],
    on = o.on || 'head',
    c = INK[d.c],
    g = (hanaG[k] ??= hanaGeo(d, ghost)),
    out = [];
  if (g) out.push(mesh(g, propMat));
  if (o.base) out.push(o.base(c));
  if (d.e == 2) {
    const { p, n, k = 1 } = o.bow(),
      b = grp(
        bowG(c, 1.15 * k),
        LRm((s) => mesh(box(0.055 * k, 0.2 * k, 0.012), CL(c), [s * 0.05 * k, -0.13 * k, -0.01], [0, 0, s * 0.28])),
      );
    b.position.set(...p);
    b.lookAt(p[0] + n[0], p[1] + n[1], p[2] + n[2]);
    out.push(b);
  }
  if (kinds(d.d.split('.')).size >= 5) {
    // 5しゅるい以上の花には、ちょうちょが よってくる
    const w = [-1, 1].map((s) => {
        const m = mesh(sph(0.05, 8, 6), M_('#ffd84a'), [s * 0.045, 0, 0], 0, [1, 0.12, 1.25]);
        return put(grp(m), [0, 0, 0]);
      }),
      b = grp(w, mesh(sph(0.018, 6, 5), M_('#5a4030'), [0, 0, 0], 0, [0.8, 0.8, 2.4])),
      y = on == 'head' ? 0.42 : 0.75;
    b.userData.anim = (t) => {
      const a = t * 0.9;
      b.position.set(Math.sin(a) * 0.72, y + Math.sin(t * 2.3) * 0.1, Math.cos(a) * 0.68);
      b.rotation.set(0, a + Math.PI / 2, 0);
      w.forEach((q, i) => (q.rotation.z = (i ? 1 : -1) * (0.35 + Math.sin(t * 16) * 0.65)));
    };
    b.scale.setScalar(1.5);
    b.userData.anim(0);
    out.push(b);
  }
  f(on, ...out);
}

// ---- 花かざりを作る画面 ----
let hn = null, // 作りかけ。画面を閉じても残る
  hsel = 0,
  hcol = {}; // 花ごとに、さいごに選んだ色
const hanaIds = () => Object.keys(S.mk.w).filter((k) => isHana(S.mk.w[k].t));
const countF = (L) => {
  const o = {};
  for (const s of L) if (s) o[splitF(s)[0]] = (o[splitF(s)[0]] || 0) + 1;
  return o;
};
// 作りなおすときは、前に使った花も数に入れる
const floLeft = (k) => have(k) + (hn.old[k] || 0) - (countF(hn.f)[k] || 0);
function hanaName(L, t) {
  const K = [...kinds(L)],
    n = (k) => CROPS[k][0];
  if (!K.length) return HANA[t][0];
  if (K.length == 1) return cleanName(n(K[0]) + 'づくし', 10);
  if (K.includes('nijibara')) return 'にじの花かざり';
  if (K.includes('hoshibana')) return 'ほしぞらの花';
  if (K.length == 2) {
    const s = n(K[0]) + 'と' + n(K[1]);
    return [...s].length <= 10 ? s : 'ふたりの花';
  }
  return K.length == 3 ? 'みつばなかざり' : K.length == 4 ? 'よつばなかざり' : 'おはなばたけ';
}
const hdraft = () => ({ t: hn.t, n: hn.n, c: hn.c, p: hn.p, e: hn.e, d: hn.f.join('.') });
function newHana(t) {
  hn = { t, id: null, n: '', c: 13, p: 1, e: 0, f: rg(HANA[t][3]).map(() => ''), old: {} };
  hsel = HANA[t][4].mid || 0;
}
function hanaPrev() {
  if (!hn || panel != 'craft') return;
  const s = HANA[hn.t][2],
    d = hdraft();
  hero.equip(s, null);
  freeHana('draft');
  ITEMS.draft = { n: '', s, mine: 1, build: (f) => buildHana('draft', d, f, hsel + 1) };
  hero.equip(s, 'draft');
  delete ITEMS.draft;
}
function startHana() {
  drawPanel();
  $('#pb').scrollTop = 0;
  Cam.zoom = P.yaw + (HANA[hn.t][2] == 'back' ? 2.7 : 0.15) || 0.001;
}
const tabsC = (t) =>
  `<div class="slots">${[
    ['w', 'ふくをつくる'],
    ['h', '花かざりをつくる'],
    ['f', 'かぐをつくる'],
  ]
    .map(([k, n]) => `<button data-g="${k}" aria-pressed="${k == t}">${n}</button>`)
    .join('')}</div>`;
function hanaList(b) {
  const ids = hanaIds(),
    full = ids.length >= MKMAX,
    own = Object.keys(FLO).filter(have);
  b.innerHTML = `<h2>クラフト屋さん</h2><div class="row"><span>しんじゅ <b>${S.pearls}</b></span><span>花かざり ${ids.length} / ${MKMAX}</span></div>${tabsC('h')}<p>そだてた花を 好きな順にならべて、じぶんだけの かざりを作れます。</p><div class="slots flo">${own.map((k) => `<span class="fl"><canvas data-y="b_${k}0" width="160" height="160"></canvas>×${have(k)}</span>`).join('') || '<p>花が まだありません。おうちの「はたけ」か「花だん」で、花のたねを まいてみよう。</p>'}</div>${full ? '<p>もう いっぱいです。いらないものを「ほどく」と、また作れます。</p>' : ''}${Object.entries(
    HANA,
  )
    .map(
      ([k, t]) =>
        `<button class="q row" data-n="${k}" ${full || !own.length ? 'disabled' : ''}><span><b>${t[0]}</b><small>${t[5]}（花 ${t[3]}こまで・${SLOTS[t[2]]}）</small></span><em class="pay"><i class="pl"></i>${t[1]}</em></button>`,
    )
    .join(
      '',
    )}${ids.length ? `<h2>つくった花かざり</h2><div class="grid">${ids.map((k) => `<div class="it"><canvas data-t="${k}" width="160" height="160"></canvas>${nameBox('w', k)}<button class="mini" data-e="${k}">なおす</button><button class="mini" data-x="${k}">ほどく</button></div>`).join('')}</div><p>「きせかえ」で着られます。「ほどく」と、使った花が もどってきます。</p>` : ''}`;
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e.dataset, e)));
  on('[data-g]', (d) => {
    crTab = d.g;
    Snd.play('ui');
    drawPanel();
  });
  on('[data-n]', (d) => (newHana(d.n), Snd.play('ui'), startHana()));
  on('[data-e]', (d) => {
    const m = S.mk.w[d.e],
      f = m.d.split('.');
    hn = { t: m.t, id: d.e, n: m.n, c: m.c, p: m.p, e: m.e, f, old: countF(f) };
    hsel = 0;
    Snd.play('ui');
    startHana();
  });
  const sure = {};
  on('[data-x]', (d, e) => {
    if (!sure[d.x]) {
      sure[d.x] = 1;
      e.textContent = 'もういちど押す';
      return;
    }
    const k = d.x;
    for (const [c, n] of Object.entries(countF(S.mk.w[k].d.split('.')))) S.bag[c] = Math.min(99, have(c) + n);
    dropWear(k);
    Snd.play('ui');
    mineChanged();
    redraw();
  });
  thumbQ = [...b.querySelectorAll('[data-t],[data-y]')];
}
function hanaEdit(b) {
  const o = HANA[hn.t],
    pay = hn.id ? FIX : o[1],
    cur = hn.f[hsel] && splitF(hn.f[hsel]),
    used = hn.f.filter(Boolean).length,
    seg = (k, L, on) =>
      `<div class="slots">${L.map((n, i) => `<button data-${k}="${i}" aria-pressed="${i == on}">${n}</button>`).join('')}</div>`,
    list = Object.keys(FLO).filter((k) => floLeft(k) > 0 || countF(hn.f)[k]);
  if (!hn.touch) hn.n = hanaName(hn.f, hn.t);
  b.innerHTML = `<h2>${o[0]}${hn.id ? 'をつくりなおす' : 'をつくる'}</h2><p>わくを えらんで、下の花をタッチすると かざれます。</p><div class="hs">${hn.f
    .map(
      (s, i) =>
        `<button data-i="${i}" aria-pressed="${i == hsel}" aria-label="${i + 1}ばんめ ${s ? CROPS[splitF(s)[0]][0] : 'から'}">${s ? `<canvas data-y="b_${s}" width="160" height="160"></canvas>` : i + 1}</button>`,
    )
    .join(
      '',
    )}</div>${cur ? `<div class="slots">${FLO[cur[0]].cols.map((c, i) => (!colsOf(cur[0]).includes(i) ? '' : `<button data-c="${i}" aria-pressed="${i == cur[1]}"><i class="dot" style="background:${Array.isArray(c[0]) ? `linear-gradient(90deg,${c[0].join()})` : c[0]}"></i>${c[2]}</button>`)).join('')}</div>` : ''}<div class="slots"><button id="hoff" ${cur ? '' : 'disabled'}>はずす</button><button id="hfill">この花で うめる</button><button id="hrnd">おまかせ</button><button id="hclr">ぜんぶはずす</button></div><div class="grid flg">${list
    .map((k) => {
      const l = floLeft(k);
      return `<button class="it kn" data-k="${k}" ${l > 0 ? '' : 'disabled'}><canvas data-y="b_${k}${hcol[k] || 0}" width="160" height="160"></canvas><b>${CROPS[k][0]}</b><small>のこり ${l}</small></button>`;
    })
    .join('')}</div><p>花の大きさ</p>${seg(
    'p',
    HSIZE.map((s) => s[0]),
    hn.p,
  )}<p>かざりをたす</p>${seg('e', HADD, hn.e)}${hn.e == 2 || (o[4].base && hn.t != 'kanmuri') ? `<p>${hn.e == 2 ? 'リボンと台の色' : '台の色'}</p><div class="sws">${sw('b', hn.c)}</div>` : ''}<p>5しゅるい以上の花を まぜると、ちょうちょが よってきます（いま ${kinds(hn.f).size}しゅるい）</p><div class="row"><label for="cname">なまえ</label><input id="cname" type="text" maxlength="10" value="${esc(hn.n)}" autocomplete="off"></div><button class="btn" id="cok" ${S.pearls < pay || !used ? 'disabled' : ''}>${!used ? '花を かざってね' : S.pearls < pay ? `しんじゅが たりない（${S.pearls} / ${pay}）` : `しんじゅ${pay}で ${hn.id ? 'つくりなおす' : 'かんせい！'}`}</button><button class="btn sub" id="cno">やめる</button>`;
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e.dataset, e))),
    re = () => {
      Snd.play('ui');
      hero.sqv = 1.5;
      redraw();
    };
  on('[data-i]', (d) => ((hsel = +d.i), re()));
  on('[data-k]', (d) => {
    const k = d.k;
    if (floLeft(k) < 1) return;
    hn.f[hsel] = k + (hcol[k] || 0);
    const mid = o[4].mid || 0, // つぎは、正面に近い 空いているわくへ
      e = rg(hn.f.length)
        .filter((i) => !hn.f[i])
        .sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid));
    if (e.length) hsel = e[0];
    re();
  });
  on('[data-c]', (d) => {
    hcol[cur[0]] = +d.c;
    hn.f[hsel] = cur[0] + d.c;
    re();
  });
  on('#hoff', () => ((hn.f[hsel] = ''), re()));
  on('#hclr', () => (hn.f.fill(''), (hsel = o[4].mid || 0), re()));
  on('#hfill', () => {
    const s = hn.f[hsel] || hn.f.find(Boolean);
    if (!s) return toast('さきに、花を1つ かざってね');
    const k = splitF(s)[0];
    for (let i = 0; i < hn.f.length; i++) if (!hn.f[i] && floLeft(k) > 0) hn.f[i] = s;
    re();
  });
  on('#hrnd', () => {
    hn.f.fill('');
    for (let i = 0; i < hn.f.length; i++) {
      const L = Object.keys(FLO).filter((k) => floLeft(k) > 0);
      if (!L.length) break;
      const k = L[(Math.random() * L.length) | 0];
      const C_ = colsOf(k);
      hn.f[i] = k + C_[(Math.random() * C_.length) | 0];
    }
    re();
  });
  on('[data-p]', (d) => ((hn.p = +d.p), re()));
  on('[data-e]', (d) => ((hn.e = +d.e), re()));
  on('[data-b]', (d) => ((hn.c = +d.b), re()));
  $('#cname').oninput = (e) => ((hn.n = e.target.value), (hn.touch = 1));
  $('#cname').onblur = (e) => {
    if (hn) e.target.value = hn.n = cleanName(hn.n, 10) || ((hn.touch = 0), hanaName(hn.f, hn.t));
    scrollTo(0, 0);
  };
  on('#cno', () => {
    hn = null;
    wearAll();
    Snd.play('ui');
    drawPanel();
    $('#pb').scrollTop = 0;
  });
  on('#cok', () => finishHana(pay));
  thumbQ = [...b.querySelectorAll('[data-y]')];
  hanaPrev();
}
function finishHana(pay) {
  const need = countF(hn.f);
  if (S.pearls < pay || !Object.keys(need).length || Object.keys(need).some((k) => floLeft(k) < 0)) return;
  S.pearls -= pay;
  for (const k of new Set([...Object.keys(need), ...Object.keys(hn.old)])) {
    const n = Math.min(99, have(k) + (hn.old[k] || 0) - (need[k] || 0));
    if (n > 0) S.bag[k] = n;
    else delete S.bag[k];
  }
  const k = hn.id || 'w' + ++S.mk.n,
    d = hdraft();
  d.n = cleanName(d.n, 10) || hanaName(hn.f, hn.t);
  S.mk.w[k] = d;
  S.items[k] = 1;
  S.eq[HANA[d.t][2]] = k;
  hn = null;
  mineChanged();
  Snd.play('win');
  P.dance = 2.5;
  puff(V3(P.pos.x, P.pos.y + 1, P.pos.z), 46, ['#ff9cc0', '#ffe27a', '#c8a0ff', '#fff', '#9be08a'], { s: 4, vy: 4 });
  toast(`「${d.n}」が できた！`);
  drawPanel();
  $('#pb').scrollTop = 0;
}
{
  const craft = MORE.craft;
  MORE.craft = (b) => (crTab == 'h' ? (hn ? hanaEdit(b) : hanaList(b)) : craft(b));
}
