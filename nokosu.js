'use strict';
// クリアのあとも つづく遊び。
// 1. 千年のこし: 千年まえに なにかを のこすと、現代の 同じ場所が かわる（なんども おきかえられる）
// 2. ウルとの文通: 手紙が とどき、おくったものは ウルの へやに かざられる
const freshNk = () => ({ nk: { s: Array(12).fill(0), d: Array(12).fill(0), z: {}, l: 0, ld: 0, g: [], gn: 0, nw: 0, p: 0 } });
function cleanNk(o, f, num, obj) {
  Object.assign(f, freshNk());
  const n = obj(o.nk),
    k = f.nk;
  for (let i = 0; i < 12; i++) {
    k.s[i] = Math.round(num(n.s?.[i], 0, 5, 0));
    k.d[i] = Math.round(num(n.d?.[i], 0, 1e6, 0));
    for (let j = 1; j < 6; j++) if (obj(n.z)[`${i}_${j}`]) k.z[`${i}_${j}`] = 1;
  }
  k.l = Math.round(num(n.l, 0, 9999, 0));
  k.ld = Math.round(num(n.ld, 0, 1e6, 0));
  k.gn = Math.round(num(n.gn, 0, 9999, 0));
  k.p = Math.round(num(n.p, 0, 3, 0));
  if (Array.isArray(n.g)) k.g = n.g.filter((q) => typeof q == 'string' && okGift(q)).slice(0, 12);
  k.nw = Math.round(num(n.nw, 0, k.g.length, 0));
}
const okGift = (q) =>
  Object.prototype.hasOwnProperty.call(q[0] == 'f' ? FLO : FISH, q.slice(2)) && (q[0] == 'f' || q[0] == 'x') && q[1] == '_';

// ---- のこせる場所と、のこすもの ----
const NKS = [
    {
      n: 'さくら村の 原っぱ',
      x: 8,
      z: 296,
      now: '',
      old: 'old',
      c: ['#ff7fa8', '#ffd0e0', '#ffffff'],
      f: ['tulip', 'sakuraso', 'cosmos'],
    },
    {
      n: '湖の ほとり',
      x: 84,
      z: 132,
      now: '',
      old: 'old',
      c: ['#4fb8f0', '#c4ecff', '#fff3a8'],
      f: ['asagao', 'ajisai', 'kasumi'],
    },
    {
      n: '風の おか',
      x: -104,
      z: -184,
      now: '',
      old: 'old',
      c: ['#ffb02e', '#fff0a0', '#ff8a4a'],
      f: ['himawari', 'tanpopo', 'gerbera'],
    },
    {
      n: '都の 南の庭',
      x: 42,
      z: -54,
      now: 'ruin',
      old: 'past',
      c: ['#3fe0b0', '#d0fff0', '#ffd36a'],
      f: ['yuri', 'rose', 'lavender'],
    },
    {
      n: 'あたらしい星の 広場',
      x: -26,
      z: 38,
      now: 'star',
      old: 'star0',
      c: ['#a880ff', '#eadcff', '#8ff0ff'],
      f: ['hoshibana', 'lavender', 'hoshibana'],
    },
    {
      n: 'こもれびの森',
      x: -200,
      z: -16,
      now: '',
      old: 'old',
      c: ['#e85a4a', '#ffd0b0', '#fff6e0'],
      f: ['kasumi', 'sakuraso', 'yuri'],
      m: 'kinoko',
    },
    {
      n: 'こがね砂丘',
      x: 272,
      z: 16,
      now: '',
      old: 'old',
      c: ['#ff6fa0', '#ffd0dc', '#ffc23f'],
      f: ['gerbera', 'himawari', 'tanpopo'],
      m: 'garasu',
    },
    {
      n: 'しろがね山の すその',
      x: 0,
      z: -160,
      now: '',
      old: 'old',
      c: ['#7fd8ff', '#f4fdff', '#c8b8ff'],
      f: ['kasumi', 'yuri', 'ajisai'],
      m: 'koori',
    },
    {
      n: 'ほたる湿地',
      x: -184,
      z: 208,
      now: '',
      old: 'old',
      c: ['#8f7ae8', '#d8ff9a', '#e8dcff'],
      f: ['ajisai', 'asagao', 'lavender'],
      m: 'tsuru',
    },
    {
      n: 'なぎさの すなはま',
      x: 368,
      z: -264,
      now: '',
      old: 'old',
      c: ['#ff7f6a', '#ffe0c8', '#5fe0e0'],
      f: ['cosmos', 'himawari', 'asagao'],
      m: 'kai',
    },
    {
      n: '都の 西の丘',
      x: -58,
      z: 50,
      now: 'ruin',
      old: 'past',
      c: ['#ff9a3a', '#ffe8a0', '#8affd0'],
      f: ['rose', 'gerbera', 'tulip'],
      m: 'kaseki',
    },
    {
      n: '灯台への 小道',
      x: 22,
      z: -46,
      now: 'star',
      old: 'star0',
      c: ['#4fb0ff', '#e0f4ff', '#ffe27a'],
      f: ['hoshibana', 'kasumi', 'hoshibana'],
      m: 'hoshi',
    },
  ],
  NKK = [
    null,
    {
      n: '花の たね',
      p: 10,
      r: [
        'ももいろの 千年花だん',
        '水いろの 花がさね',
        'お日さまの 花だん',
        '地底に ひかる花畑',
        '星くずの 花畑',
        'きのこの 庭',
        'サボテンの 花園',
        '氷の 花畑',
        'ほたるの ともる花畑',
        'さんごの 花園',
        '古代シダの 庭',
        '光る たまの 花畑',
      ],
    },
    {
      n: '木の なえ',
      p: 10,
      r: [
        'まんまるの 大木',
        'しだれの 大木',
        '風よけの 大木',
        '岩を だく大木',
        'ひかる 千年樹',
        'おばけ きのこの木',
        '巨大 サボテン',
        '氷の もみの木',
        'つるの マングローブ',
        '南の 大ヤシ',
        '琥珀の シダの木',
        '惑星の木',
      ],
    },
    {
      n: 'ちいさな 置物',
      p: 30,
      r: [
        'うぱの 石像',
        'カメの 石像',
        'フクロウの 石像',
        'ゴンの 石像',
        'ロケットの 石像',
        'コジカの 石像',
        'ラクダの 石像',
        'シロクマの 石像',
        'カエルの 石像',
        'イルカの 石像',
        'マンモスの 石像',
        'ピコの 石像',
      ],
    },
    {
      n: '魚を 1ぴき',
      p: 0,
      r: [
        'ニシキゴイの ぬし池',
        '青い いずみの ぬし',
        '金いろの ぬし池',
        '地底の ぬし池',
        '星の ぬし池',
        '森の かくれ池',
        '砂丘の オアシス',
        '氷の ぬし池',
        'ぬまの ぬし',
        '海の いけす',
        '古代魚の 池',
        '宇宙ダコの 池',
      ],
    },
    {
      n: 'しんじゅを 1つぶ',
      p: 50,
      r: [
        'ももいろの 水晶',
        '水いろの 水晶',
        'こはくの 水晶',
        '地底の 水晶',
        '星の 水晶',
        '森の 水晶の輪',
        'さばくの 水晶の塔',
        '氷の 水晶',
        'ほたるの 水晶の輪',
        'さんごいろの 水晶の塔',
        '夕日の 水晶の輪',
        '流れ星の 水晶の塔',
      ],
    },
  ],
  NKA = [0, '花を つむ', 'てっぺんの 木の実を とる', 'おまいりを する', 'ぬしに あいさつする', '水晶の かけらを もらう'],
  nkOn = () => st('w8') == 2,
  nkX = (i, past) => {
    const s = NKS[i],
      d = past ? s.old : s.now;
    return (d ? DIM[d].x : 0) + s.x;
  },
  nkP = (i, past) => V3(nkX(i, past), height(nkX(i, past), NKS[i].z), NKS[i].z),
  NKT = NKS.length * 5,
  nkOk = (i) => nkOn() && (NKS[i].old != 'star0' || star0On()),
  nkN = () => Object.keys(S.nk.z).length;

// ---- 形 ----
// どんな形も 石にする。上のほうは 明るく、下のほうは こけむす
function stoneG(L, k = 1) {
  return L.map((g) => {
    const c = g.attributes.color,
      p = g.attributes.position;
    for (let i = 0; i < c.count; i++) {
      const l = 0.3 + 0.4 * (c.getX(i) * 0.3 + c.getY(i) * 0.6 + c.getZ(i) * 0.1),
        m = clamp(noise(p.getX(i) * 1.7 + 9, p.getY(i) * 1.7 + p.getZ(i)) * 0.9 + 0.35 - p.getY(i) * 0.09 * k);
      c.setXYZ(i, lerp(l, 0.2, m), lerp(l * 1.0, 0.36, m), lerp(l * 0.95, 0.13, m));
    }
    return g;
  });
}
const nkFig = [
  () => [
    part(sph(0.62, 18, 12), { c: '#ffd3d8', p: [0, 0.6, 0], s: [0.85, 1, 0.8] }),
    part(sph(0.3, 14, 10), { c: '#ffffff', p: [0, 0.6, 0.38], s: [1, 1.2, 0.5] }),
    part(sph(0.8, 22, 14), { c: '#ffd3d8', p: [0, 1.6, 0], s: [1.15, 0.82, 0.9] }),
    ...LR((s) => part(sph(0.1, 10, 8), { c: '#2a1a2b', p: [s * 0.45, 1.68, 0.62] })),
    ...LR((s) =>
      range(3).map((i) =>
        part(cone(0.13, 0.85, 7), { c: '#f2557f', p: [s * 1.15, 2.02 - i * 0.32, -0.12], r: [0, 0, -s * (0.75 + i * 0.5)] }),
      ),
    ).flat(),
    ...LR((s) => part(sph(0.17, 10, 8), { c: '#ffd3d8', p: [s * 0.55, 0.85, 0.25], s: [0.8, 1.5, 0.8], r: [0, 0, s * 0.6] })),
    part(cone(0.3, 1.2, 9), { c: '#ffd3d8', p: [0, 0.35, -0.85], r: [-1.35, 0, 0] }),
  ],
  () => [
    part(sph(1, 20, 12), { c: '#6fae6a', t: '#c8e89a', p: [0, 0.8, 0], s: [1.15, 0.8, 1.25] }),
    part(tor(1.12, 0.14, 8, 26), { c: '#e8dca0', p: [0, 0.6, 0], r: [Math.PI / 2, 0, 0] }),
    ...range(6).map((i) =>
      part(cyl(0.24, 0.24, 0.12, 6), { c: '#e8ffb0', p: [Math.cos(i * 1.047) * 0.55, 1.36, Math.sin(i * 1.047) * 0.6] }),
    ),
    part(sph(0.45, 16, 12), { c: '#a8d88a', p: [0, 1.0, 1.55] }),
    ...LR((s) => part(sph(0.07, 8, 6), { c: '#1f1a2b', p: [s * 0.24, 1.12, 1.92] })),
    ...LR((s) => [0.8, -0.8].map((z) => part(sph(0.34, 12, 8), { c: '#a8d88a', p: [s * 0.95, 0.3, z] }))).flat(),
  ],
  () => [
    part(sph(0.85, 18, 14), { c: '#a87a50', p: [0, 1.05, 0], s: [0.95, 1.2, 0.85] }),
    part(sph(0.55, 14, 10), { c: '#fff0d0', p: [0, 0.95, 0.42], s: [0.9, 1.25, 0.6] }),
    part(sph(0.72, 18, 12), { c: '#a87a50', p: [0, 2.15, 0], s: [1.15, 0.85, 0.95] }),
    ...LR((s) => part(cyl(0.3, 0.3, 0.14, 18), { c: '#fff6e0', p: [s * 0.32, 2.2, 0.62], r: [Math.PI / 2, 0, 0] })),
    ...LR((s) => part(sph(0.13, 10, 8), { c: '#2a1a2b', p: [s * 0.32, 2.2, 0.72] })),
    part(cone(0.13, 0.34, 6), { c: '#ffb02e', p: [0, 2, 0.8], r: [2.2, 0, 0] }),
    ...LR((s) => part(cone(0.2, 0.55, 6), { c: '#8a5a38', p: [s * 0.52, 2.8, 0], r: [0, 0, -s * 0.35] })),
    ...LR((s) => part(sph(0.6, 12, 9), { c: '#8a5a38', p: [s * 0.82, 1.1, -0.05], s: [0.32, 1.2, 0.8], r: [0, 0, s * 0.15] })),
  ],
  () => TP.gon0().map((g) => g.scale(0.8, 0.8, 0.8)),
  () => rocketP().map((g) => g.scale(0.36, 0.36, 0.36)),
  ...['shika', 'rakuda', 'shiro', 'ama', 'iruka', 'mammo'].map((q) => () => nkFit(critGeo(q))),
  () => nkFit(robotP()),
];
// 高さ 2.6、はば 2.4 に おさめる
function nkFit(L) {
  const g = merge(L);
  g.computeBoundingBox();
  const b = g.boundingBox,
    c = b.getCenter(new T.Vector3()),
    z = b.getSize(new T.Vector3()),
    k = Math.min(2.6 / z.y, 2.5 / z.x, 3 / z.z);
  return [g.translate(-c.x, -b.min.y, -c.z).scale(k, k, k)];
}
const nkFish = ['koi', 'ayu', 'koi', 'koi', 'ayu', 'ameoni', 'fugu', 'koori', 'mizuumi', 'manta', 'coela', 'mendako'];
const nkFishG = (i, s) => {
  const g = merge(fishGeo(nkFish[i])),
    c = g.attributes.color,
    a = C(NKS[i].c[0]),
    w = i > 4 ? 0.3 : 0.62;
  for (let k = 0; k < c.count; k++) {
    const l = c.getX(k) + c.getY(k) + c.getZ(k);
    if (l > 0.25) c.setXYZ(k, lerp(c.getX(k), a.r * 1.25, w), lerp(c.getY(k), a.g * 1.25, w), lerp(c.getZ(k), a.b * 1.25, w));
  }
  return g.scale(s, s, s);
};
// 石の輪。のこせる場所の めじるし
const nkRing = (old) =>
  range(9).map((i) =>
    part(new T.DodecahedronGeometry(0.42 + (i % 3) * 0.1), {
      c: old ? '#8a8698' : '#5f7a52',
      t: old ? '#d8d4e4' : '#a8b098',
      p: [Math.cos(i * 0.698) * 2.5, 0.12, Math.sin(i * 0.698) * 2.5],
      r: [i, i * 2, 0],
      s: [1.1, 0.8, 1],
    }),
  );
// 千年まえに のこした そのままの すがた
const nkSeed = (i, k) =>
  [
    null,
    () => [
      part(sph(0.8, 14, 8), { c: '#6a4a34', t: '#9a7250', p: [0, 0, 0], s: [1, 0.35, 1] }),
      ...LR((s) =>
        part(sph(0.22, 10, 7), { c: '#5fb84a', t: '#c8f090', p: [s * 0.2, 0.62, 0], s: [1.2, 0.35, 0.7], r: [0, 0, s * 0.5] }),
      ),
      part(cyl(0.035, 0.05, 0.5, 6), { c: '#6fb850', p: [0, 0.4, 0] }),
      part(sph(0.1, 8, 6), { c: NKS[i].c[0], k: 1.2, p: [0, 0.74, 0] }),
    ],
    () => [
      part(sph(0.9, 14, 8), { c: '#6a4a34', t: '#9a7250', p: [0, 0, 0], s: [1, 0.35, 1] }),
      part(cyl(0.07, 0.12, 1.4, 7), { c: '#7a5642', p: [0, 0.85, 0] }),
      ...range(4).map((q) =>
        part(sph(0.34, 10, 7), {
          c: '#4fa850',
          t: '#c4ee90',
          p: [Math.cos(q * 1.57) * 0.28, 1.45 + (q % 2) * 0.25, Math.sin(q * 1.57) * 0.28],
        }),
      ),
    ],
    () => [
      part(cyl(0.75, 0.9, 0.35, 12), { c: '#a8a0b0', t: '#d8d4e0', p: [0, 0.17, 0] }),
      ...nkFig[i]().map((g) => g.scale(0.42, 0.42, 0.42).translate(0, 0.35, 0)),
    ],
    () => [
      part(cyl(1.5, 1.6, 0.16, 22), { c: '#4fb8e0', t: '#c0f0ff', p: [0, 0.06, 0] }),
      nkFishG(i, 0.55).rotateY(0.9).translate(0.1, 0.3, 0),
    ],
    () => [
      part(cyl(0.6, 0.8, 0.5, 10), { c: '#a8a0b0', t: '#d8d4e0', p: [0, 0.25, 0] }),
      part(sph(0.34, 18, 14), { c: '#ffeef4', t: '#ffffff', k: 1.2, p: [0, 0.82, 0] }),
    ],
  ][k]();
// 千年たった すがた。gy は まわりの地面の高さ
function nkGrown(i, k, gy = () => 0) {
  const [c, t, u] = NKS[i].c,
    lit = i == 3 || i == 4 || i > 9 ? 1.45 : 1,
    L = [];
  if (k == 1 && i > 4) nkField(L, i, gy);
  if (k == 1) {
    // ひまわりの たねのように うずをまいて 咲く花畑
    for (let q = 0; q < (i > 4 ? 0 : 150); q++) {
      const r = 0.62 * Math.sqrt(q + 0.6),
        a = q * 2.39996,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        y = gy(x, z),
        h = 0.55 + ((q * 7) % 5) * 0.07,
        s = 0.25 + ((q * 3) % 4) * 0.03,
        w = (Math.floor(r / 1.3) + (i == 2 ? Math.floor((a / TAU) * 6) : 0)) % 3,
        col = [c, t, u][w],
        n = i == 4 ? 5 : 6;
      L.push(part(cyl(0.025, 0.035, h, 4), { c: '#3f8a45', t: '#8fd070', p: [x, y + h / 2, z] }));
      for (let e = 0; e < n; e++) {
        const b = (e / n) * TAU + q;
        L.push(
          part(i == 4 ? cone(0.1, 0.34, 4) : sph(0.5, 5, 3), {
            c: col,
            k: lit,
            p: [x + Math.cos(b) * s * 0.62, y + h + 0.03, z + Math.sin(b) * s * 0.62],
            r: i == 4 ? [Math.sin(b) * 1.4, 0, -Math.cos(b) * 1.4] : [0, -b, 0],
            s: i == 4 ? 1 : [s * 0.85, 0.09, s * 0.55],
          }),
        );
      }
      L.push(part(sph(0.075, 6, 5), { c: w == 2 ? '#ff9a3a' : '#ffe27a', k: 1.15, p: [x, y + h + 0.07, z] }));
    }
    for (let q = 0; q < 26; q++) {
      const a = (q / 26) * TAU,
        x = Math.cos(a) * 8.15,
        z = Math.sin(a) * 8.15;
      if (q % 26 > 1)
        L.push(
          part(new T.DodecahedronGeometry(0.4), {
            c: '#6f8a62',
            t: '#b8bca8',
            p: [x, gy(x, z) + 0.1, z],
            r: [q, q, 0],
            s: [1.3, 0.8, 1],
          }),
        );
    }
  }
  if (k == 2) {
    const [b1, b2] = NKB[i] || ['#7a5642', '#a87f62'],
      flat_ = i == 2 ? 0.42 : 0.72;
    L.push(part(cyl(1.05, 1.7, 13.4, 14), { c: b1, t: b2, p: [0, 6.2, 0] }));
    for (let q = 0; q < 8; q++) {
      const a = q * 0.785 + 0.2;
      L.push(
        part(cone(0.7, 4.4, 7), {
          c: b1,
          t: b2,
          p: [Math.cos(a) * 2, 0.55, Math.sin(a) * 2],
          r: [Math.sin(a) * 1.86, 0, -Math.cos(a) * 1.86],
        }),
      );
    }
    if (i > 4) nkCrown(L, i, b1, b2);
    for (let q = 0; q < (i > 4 ? 0 : 7); q++) {
      const a = q * 0.898,
        d = 0.72;
      L.push(
        part(cyl(0.24, 0.55, 6.6, 7), {
          c: b1,
          t: b2,
          p: [Math.cos(a) * 3, 15, Math.sin(a) * 3],
          r: [Math.sin(a) * d, 0, -Math.cos(a) * d],
        }),
      );
      const R = 5.4;
      L.push(
        part(sph(3.5, 14, 9), {
          c,
          t,
          k: i == 4 ? 1.25 : 1,
          p: [Math.cos(a) * R, 18.2 + (q % 2) * 0.8, Math.sin(a) * R],
          s: [1.15, flat_, 1.15],
        }),
      );
    }
    if (i < 5) L.push(part(sph(4.6, 16, 10), { c, t, k: i == 4 ? 1.25 : 1, p: [0, 20.2, 0], s: [1.15, flat_, 1.15] }));
    if (i == 1)
      for (let q = 0; q < 30; q++) {
        const a = q * 2.4,
          r = 6 + (q % 4) * 0.95,
          l = 4 + (q % 3) * 1.6;
        L.push(part(cone(0.3, l, 6), { c: t, t: c, p: [Math.cos(a) * r, 17.4 - l / 2, Math.sin(a) * r], r: [Math.PI, 0, 0] }));
      }
    if (i == 3) {
      for (let q = 0; q < 6; q++) {
        const a = q * 1.05 + 0.5;
        L.push(
          part(new T.DodecahedronGeometry(1.25), {
            c: '#5a6a62',
            t: '#a8b0a0',
            p: [Math.cos(a) * 1.9, 0.6, Math.sin(a) * 1.9],
            r: [q, q, 0],
          }),
        );
      }
      for (let q = 0; q < 12; q++)
        L.push(
          part(sph(0.3, 9, 7), {
            c: '#8affd8',
            k: 1.7,
            p: [Math.cos(q * 0.52) * 5.6, 15.6 + (q % 3) * 0.3, Math.sin(q * 0.52) * 5.6],
          }),
        );
    }
    if (i == 4 || i == 0)
      for (let q = 0; q < 16; q++) {
        const a = q * 2.4,
          r = 4 + (q % 4) * 1.2;
        L.push(
          part(i == 4 ? star(0.34, 0.12) : sph(0.32, 10, 8), {
            c: i == 4 ? '#ffe27a' : '#ff5a6e',
            k: i == 4 ? 1.7 : 1.05,
            p: [Math.cos(a) * r, 15.7 + (q % 3) * 0.35, Math.sin(a) * r],
          }),
        );
      }
    // きのこの かいだんと、てっぺんの 鳥の巣
    nkStep.forEach(([x, y, z], q) =>
      L.push(
        part(sph(1, 14, 8), {
          c: ['#ff8a5a', '#ffb84a', '#ff7a9a'][q % 3],
          t: '#ffe8c0',
          p: [x, y - 0.18, z],
          s: [1.15, 0.22, 1.15],
        }),
        part(cone(0.5, 1, 8), { c: '#e8d4b0', p: [x * 0.8, y - 0.62, z * 0.8], r: [Math.PI, 0, 0] }),
      ),
    );
    L.push(
      part(cyl(2.3, 1.5, 0.7, 18), { c: '#8a6240', t: '#d8b080', p: [0, NKY - 0.35, 0] }),
      part(tor(2.15, 0.24, 7, 24), { c: '#b08850', t: '#e8c890', p: [0, NKY, 0], r: [Math.PI / 2, 0, 0] }),
      part(sph(0.62, 16, 12), { c: u, t: '#ffffff', k: 1.35, p: [0, NKY + 0.62, 0], s: [1, 1.2, 1] }),
      part(cone(0.16, 0.45, 6), { c: '#4fa850', p: [0, NKY + 1.45, 0] }),
    );
  }
  if (k == 3) {
    const st_ = (g, o) => part(g, { c: '#a8a498', t: '#d8d4c8', ...o });
    L.push(
      ...stoneG(
        [
          st_(cyl(3.1, 3.3, 0.5, 8), { p: [0, 0.15, 0] }),
          st_(cyl(2.3, 2.5, 0.5, 8), { p: [0, 0.6, 0] }),
          st_(cyl(1.6, 1.8, 0.7, 8), { p: [0, 1.15, 0] }),
          ...nkFig[i]().map((g) => g.scale(2, 2, 2).translate(0, 1.45, 0)),
          ...LR((s) => [
            st_(cyl(0.28, 0.36, 1.5, 8), { p: [s * 3.1, 0.75, 2.6] }),
            st_(box(0.9, 0.7, 0.9), { p: [s * 3.1, 1.75, 2.6] }),
            st_(cone(0.85, 0.6, 4), { p: [s * 3.1, 2.4, 2.6], r: [0, 0.785, 0] }),
          ]).flat(),
        ],
        1,
      ),
      ...LR((s) => part(sph(0.26, 10, 8), { c: '#ffc85a', k: 1.8, p: [s * 3.1, 1.76, 3.02], s: [1, 1, 0.5] })),
      // 赤い ほこらの門
      ...LR((s) => part(cyl(0.2, 0.26, 6.2, 10), { c: '#d8483a', t: '#ff7a5a', p: [s * 3.1, 2.9, 6.4] })),
      part(box(8, 0.38, 0.5), { c: '#d8483a', p: [0, 6, 6.4] }),
      part(box(8.8, 0.24, 0.62), { c: '#3a2a3a', p: [0, 6.3, 6.4] }),
      part(box(6.8, 0.26, 0.34), { c: '#d8483a', p: [0, 5.1, 6.4] }),
      ...range(5).map((q) => part(cone(0.14, 0.6, 4), { c: '#ffffff', p: [q * 1.1 - 2.2, 4.65, 6.4], r: [Math.PI, 0, 0] })),
      ...range(7).map((q) => {
        const a = 2.2 + q * 0.62;
        return part(sph(0.5, 9, 6), {
          c: '#4f8a48',
          t: '#a8d880',
          p: [Math.cos(a) * 3.4, gy(Math.cos(a) * 3.4, Math.sin(a) * 3.4) + 0.1, Math.sin(a) * 3.4],
          s: [1.3, 0.6, 1],
        });
      }),
    );
  }
  if (k == 4) {
    L.push(
      part(cyl(5.3, 6.4, 2.4, 30), {
        c: '#6a5a44',
        t: { 6: '#f0d490', 7: '#f0faff', 9: '#ffeec0' }[i] || '#6fae5a',
        p: [0, -0.75, 0],
      }),
    );
    L.push(part(cyl(4.7, 4.7, 0.1, 30), { c: '#1f6a90', t: '#2a80a8', k: lit, p: [0, 0.46, 0] }));
    for (let q = 0; q < 22; q++) {
      const a = (q / 22) * TAU;
      L.push(
        part(new T.DodecahedronGeometry(0.62), {
          c: '#7a7a72',
          t: '#c8c8b8',
          p: [Math.cos(a) * 4.95, 0.6, Math.sin(a) * 4.95],
          r: [q, q * 2, 0],
          s: [1.2, 0.8, 1],
        }),
      );
      if (q % 4 == 1)
        for (let e = 0; e < 4; e++)
          L.push(
            part(cone(0.06, 1.9, 4), {
              c: '#3f8a45',
              t: '#b8e080',
              p: [Math.cos(a) * 5.5 + e * 0.16, 1.3, Math.sin(a) * 5.5 + (e % 2) * 0.2],
              r: [0, 0, (e - 1.5) * 0.12],
            }),
          );
    }
    for (let q = 0; q < 6; q++) {
      const a = q * 1.1 + 0.4,
        r = 3.1 + (q % 2) * 0.7;
      L.push(
        part(cyl(0.62, 0.62, 0.06, 14, 1, false, 0.3, 5.7), {
          c: '#3f9a55',
          t: '#8fd080',
          p: [Math.cos(a) * r, 0.62, Math.sin(a) * r],
        }),
      );
      if (q % 2)
        L.push(
          ...range(6).map((e) =>
            part(cone(0.13, 0.42, 5), {
              c,
              t,
              k: lit,
              p: [Math.cos(a) * r + Math.cos(e * 1.05) * 0.16, 0.86, Math.sin(a) * r + Math.sin(e * 1.05) * 0.16],
              r: [Math.sin(e * 1.05) * 0.6, 0, -Math.cos(e * 1.05) * 0.6],
            }),
          ),
        );
    }
  }
  if (k == 5 && NKC[i]) nkGem(L, i, gy);
  else if (k == 5) {
    L.push(part(sph(2.9, 18, 9), { c: '#6a6478', t: '#a8a4b8', p: [0, 0, 0], s: [1, 0.26, 1] }));
    const H = [8.6, 6.2, 5.2, 4.2, 4.8, 3.2, 3.6, 2.4, 2.2];
    H.forEach((h, q) => {
      const a = q * 2.4,
        r = q ? 0.75 + q * 0.13 : 0,
        w = q ? 0.55 + h * 0.03 : 0.95,
        d = q ? 0.2 + q * 0.045 : 0;
      const o = (g, y) => {
        g.translate(0, y, 0);
        return part(g, { c, t, k: 1.3, p: [Math.cos(a) * r, 0.2, Math.sin(a) * r], r: [Math.sin(a) * d, q, -Math.cos(a) * d] });
      };
      L.push(o(cyl(w, w * 0.72, h * 0.78, 6), h * 0.39), o(cone(w, h * 0.24, 6), h * 0.9));
    });
    for (let q = 0; q < 9; q++) {
      const a = q * 0.7 + 0.3;
      L.push(
        part(cone(0.26, 1 + (q % 3) * 0.4, 5), {
          c: u,
          t: '#ffffff',
          k: 1.3,
          p: [Math.cos(a) * 3.1, gy(Math.cos(a) * 3.1, Math.sin(a) * 3.1) + 0.45, Math.sin(a) * 3.1],
          r: [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4],
        }),
      );
    }
  }
  return L;
}
const NKB = {
    4: ['#6a5aa0', '#b8a8e8'],
    5: ['#d8c4a0', '#fff4dc'],
    6: ['#2f8a50', '#8fd87a'],
    7: ['#6a8ab8', '#e0f4ff'],
    8: ['#5a4a3a', '#8a7a58'],
    9: ['#9a7048', '#d8b080'],
    10: ['#5a3a2a', '#a8683a'],
    11: ['#3a5aa8', '#a8d0ff'],
  },
  NKC = { 5: 1, 6: 2, 8: 1, 9: 2, 10: 1, 11: 2 }; // 水晶の ならびかた: 1 輪、2 塔
// 場所ごとの 花畑
function nkField(L, i, gy) {
  const [c, t, u] = NKS[i].c;
  for (let q = 0; q < (i == 10 ? 46 : 84); q++) {
    const r = (i == 10 ? 1.12 : 0.83) * Math.sqrt(q + 0.5),
      a = q * 2.39996,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      y = gy(x, z),
      v = (q * 7) % 5,
      col = [c, t, u][q % 3],
      add = (g, o) => L.push(part(g, { ...o, p: [x + (o.p[0] || 0), y + o.p[1], z + (o.p[2] || 0)] }));
    if (i == 5) {
      const h = 0.5 + v * 0.16;
      add(cyl(0.09, 0.14, h, 6), { c: '#e8d8b8', t: '#fffaf0', p: [0, h / 2, 0] });
      add(sph(0.42, 10, 5), {
        c: [c, '#ffb84a', '#a87ad8'][q % 3],
        t: '#ffe8d0',
        p: [0, h, 0],
        s: [1 + v * 0.08, 0.62, 1 + v * 0.08],
      });
      for (let e = 0; e < 3; e++)
        add(sph(0.075, 5, 4), { c: '#ffffff', k: 1.1, p: [Math.cos(e * 2.1 + q) * 0.24, h + 0.2, Math.sin(e * 2.1 + q) * 0.24] });
    } else if (i == 6) {
      const h = 0.45 + v * 0.13;
      add(q % 2 ? sph(0.36, 9, 7) : cyl(0.24, 0.28, h * 1.7, 8), {
        c: '#2f8a50',
        t: '#9fe08a',
        p: [0, q % 2 ? 0.3 : h * 0.85, 0],
      });
      const top = q % 2 ? 0.66 : h * 1.7;
      for (let e = 0; e < 5; e++)
        add(sph(0.15, 5, 3), {
          c: col,
          k: 1.1,
          p: [Math.cos(e * 1.257) * 0.17, top + 0.06, Math.sin(e * 1.257) * 0.17],
          s: [1.1, 0.45, 0.8],
          r: [0, -e * 1.257, 0],
        });
      add(sph(0.08, 5, 4), { c: '#ffe27a', p: [0, top + 0.12, 0] });
    } else if (i == 7) {
      const h = 0.6 + v * 0.1;
      add(cone(0.05, h, 4), { c: '#a8d8f0', t: '#ffffff', p: [0, h / 2, 0] });
      for (let e = 0; e < 6; e++)
        add(cone(0.1, 0.46, 4), {
          c: col,
          t: '#ffffff',
          k: 1.25,
          p: [Math.cos(e * 1.047) * 0.2, h + 0.1, Math.sin(e * 1.047) * 0.2],
          r: [Math.sin(e * 1.047) * 1.15, 0, -Math.cos(e * 1.047) * 1.15],
        });
    } else if (i == 8) {
      const h = 0.9 + v * 0.14;
      add(cyl(0.03, 0.05, h, 4), { c: '#3f7a45', t: '#8fc070', p: [0, h / 2, 0] });
      add(cyl(0.025, 0.03, 0.34, 4), { c: '#8fc070', p: [0.13, h + 0.02, 0], r: [0, 0, 1.4] });
      add(cone(0.2, 0.42, 7), { c, t: u, p: [0.28, h - 0.18, 0] });
      add(sph(0.12, 7, 5), { c: '#e8ff8a', k: 1.8, p: [0.28, h - 0.4, 0] });
    } else if (i == 9) {
      const col2 = [c, '#ffa8c0', u][q % 3];
      for (let e = 0; e < 5; e++) {
        const b = e * 1.257 + q,
          l = 0.7 + ((q + e) % 3) * 0.2;
        add(cyl(0.05, 0.1, l, 5), {
          c: col2,
          t: '#fff0e8',
          p: [Math.cos(b) * 0.2, l * 0.45, Math.sin(b) * 0.2],
          r: [Math.sin(b) * 0.5, 0, -Math.cos(b) * 0.5],
        });
        add(sph(0.09, 6, 4), { c: '#ffffff', t: col2, p: [Math.cos(b) * 0.38, l * 0.88, Math.sin(b) * 0.38] });
      }
    } else if (i == 10) {
      for (let e = 0; e < 7; e++) {
        const b = e * 0.898 + q;
        add(sph(0.5, 6, 4), {
          c: '#2f8a4a',
          t: '#b8e870',
          p: [Math.cos(b) * 0.46, 0.5, Math.sin(b) * 0.46],
          r: [0, -b, 0.75],
          s: [1.25, 0.12, 0.34],
        });
      }
      add(sph(0.17, 8, 6), { c, k: 1.6, p: [0, 0.75 + v * 0.05, 0] });
    } else {
      const h = 0.7 + v * 0.18;
      add(cyl(0.025, 0.04, h, 4), { c: '#4a6ac0', t: '#a8d0ff', p: [0, h / 2, 0] });
      add(sph(0.19 + (q % 3) * 0.05, 9, 7), { c: col, k: 1.55, p: [0, h + 0.14, 0] });
      if (q % 4 == 0) add(tor(0.36, 0.03, 4, 14), { c: '#ffe27a', k: 1.4, p: [0, h + 0.14, 0], r: [1.2, 0.3, 0] });
    }
  }
}
// 場所ごとの 木の こずえ（巣より上）
function nkCrown(L, i, b1, b2) {
  const [c, t, u] = NKS[i].c,
    add = (g, o) => L.push(part(g, o));
  if (i == 5) {
    add(cyl(0.95, 1.05, 4.4, 14), { c: b2, p: [0, 14.9, 0] });
    add(new T.SphereGeometry(8.2, 30, 10, 0, TAU, 0, Math.PI / 2), { c, t: '#ff9a7a', p: [0, 16.4, 0], s: [1, 0.72, 1] });
    add(new T.CylinderGeometry(8.2, 1.4, 1.1, 30, 1), { c: '#fff0d8', t: '#ffdcb8', p: [0, 15.85, 0] });
    for (let q = 0; q < 16; q++) {
      const a = q * 2.4,
        e = 0.35 + (q % 4) * 0.3;
      add(sph(0.95, 10, 7), {
        c: '#fffaf0',
        p: [Math.cos(a) * Math.cos(e) * 8, 16.4 + Math.sin(e) * 5.8, Math.sin(a) * Math.cos(e) * 8],
        s: [1, 0.55, 1],
      });
    }
  }
  if (i == 6) {
    for (let q = 0; q < 4; q++) {
      const a = q * 1.571 + 0.3,
        y = 5 + q * 1.9,
        X = Math.cos(a),
        Z = Math.sin(a);
      add(cyl(0.7, 0.8, 3.6, 10), { c: b1, t: b2, p: [X * 2.6, y, Z * 2.6], r: [Z * 1.35, 0, -X * 1.35] });
      add(new T.CapsuleGeometry(0.78, 4, 6, 12), { c: b1, t: b2, p: [X * 4.3, y + 2.6, Z * 4.3] });
      for (let e = 0; e < 6; e++)
        add(sph(0.42, 6, 4), {
          c,
          t: '#ffe0ec',
          k: 1.1,
          p: [X * 4.3 + Math.cos(e * 1.047) * 0.5, y + 5.4, Z * 4.3 + Math.sin(e * 1.047) * 0.5],
          s: [1, 0.6, 1],
        });
    }
    for (let q = 0; q < 14; q++) {
      const a = (q / 14) * TAU;
      add(sph(1, 8, 5), {
        c: q % 2 ? c : u,
        t: '#fff0d0',
        k: 1.08,
        p: [Math.cos(a) * 3.1, NKY + 0.1 + (q % 2) * 0.35, Math.sin(a) * 3.1],
        r: [0, -a, 0.7],
        s: [1.35, 0.24, 0.72],
      });
    }
  }
  if (i == 7)
    for (let q = 0; q < 5; q++) {
      const R = 7.4 - q * 1.35,
        y = 16.4 + q * 2.4;
      add(cone(R, 3.8, 14), { c: '#6fc0e8', t: '#f0fcff', k: 1.08, p: [0, y, 0], r: [0, q * 0.4, 0] });
      for (let e = 0; e < 12; e++) {
        const a = (e / 12) * TAU + q * 0.3;
        add(cone(0.24, 1.3, 5), {
          c: '#ffffff',
          t: '#a8e8ff',
          k: 1.2,
          p: [Math.cos(a) * R * 0.95, y - 2.3, Math.sin(a) * R * 0.95],
          r: [Math.PI, 0, 0],
        });
      }
    }
  if (i == 7) add(star(1, 0.3), { c: '#ffe27a', k: 1.6, p: [0, 28.6, 0] });
  if (i == 8 || i == 11)
    for (let q = 0; q < 7; q++) {
      const a = q * 0.898;
      add(cyl(0.24, 0.5, 5.8, 7), {
        c: b1,
        t: b2,
        p: [Math.cos(a) * 2.8, 14.8, Math.sin(a) * 2.8],
        r: [Math.sin(a) * 0.66, 0, -Math.cos(a) * 0.66],
      });
    }
  if (i == 8) {
    for (let q = 0; q < 9; q++) {
      const a = q * 0.698;
      add(tor(2.7, 0.24, 6, 14, 2.4), { c: b1, t: b2, p: [Math.cos(a) * 2.5, 1.1, Math.sin(a) * 2.5], r: [0, -a, 0.1] });
      add(sph(3, 12, 8), {
        c: '#2f7a5a',
        t: '#a8d870',
        p: [Math.cos(a) * 5.4, 17.6 + (q % 3) * 0.7, Math.sin(a) * 5.4],
        s: [1.2, 0.6, 1.2],
      });
    }
    add(sph(4.4, 14, 9), { c: '#2f7a5a', t: '#b8e880', p: [0, 19.4, 0], s: [1.1, 0.6, 1.1] });
    for (let q = 0; q < 26; q++) {
      const a = q * 2.4,
        r = 4.4 + (q % 4) * 1.1,
        l = 4 + (q % 4) * 1.7;
      add(cyl(0.06, 0.06, l, 4), { c: '#4f9a4a', t: '#2f7a4a', p: [Math.cos(a) * r, 16.4 - l / 2, Math.sin(a) * r] });
      add(sph(0.24, 8, 6), { c: q % 2 ? '#e8ff8a' : c, k: 1.75, p: [Math.cos(a) * r, 16.3 - l, Math.sin(a) * r] });
    }
  }
  if (i == 9 || i == 10) {
    const n = i == 9 ? 13 : 16;
    add(cyl(0.7, 0.95, 4.6, 12), { c: b1, t: b2, p: [0, 14.7, 0] });
    for (let q = 0; q < n; q++) {
      const a = (q / n) * TAU,
        up = i == 9 ? (q % 2) * 0.5 : (q % 3) * 0.45;
      for (let e = 0; e < 5; e++) {
        const w = 1.1 + e * 1.4,
          y = 17.2 + up * 2.4 + Math.sin(e * 0.62 + up * 0.5) * 1.5 - Math.max(0, e - 2.4) * (i == 9 ? 1.15 : 0.8);
        add(sph(1, 7, 4), {
          c: i == 9 ? '#2f9a50' : '#2f7a4a',
          t: i == 9 ? '#c0f080' : '#ffb85a',
          p: [Math.cos(a) * w, y, Math.sin(a) * w],
          r: [0, -a, 0.35 - e * 0.27],
          s: [1.4, 0.13, 0.82 - e * 0.1],
        });
      }
    }
    for (let q = 0; q < 9; q++)
      add(sph(i == 9 ? 0.62 : 0.5, 10, 8), {
        c: i == 9 ? '#7a4a2a' : '#ffa03a',
        t: i == 9 ? '#b88a5a' : '#ffe08a',
        k: i == 9 ? 1 : 1.6,
        p: [Math.cos(q * 0.698) * 1.7, 16.1 - (q % 2) * 0.6, Math.sin(q * 0.698) * 1.7],
      });
  }
  if (i == 11) {
    add(sph(4.7, 26, 18), { c, t, k: 1.15, p: [0, 20.6, 0] });
    for (let q = 0; q < 4; q++)
      add(tor(4.35 - Math.abs(q - 1.5) * 0.35, 0.2, 5, 30), {
        c: '#a8dcff',
        k: 1.3,
        p: [0, 19.2 + q * 0.95, 0],
        r: [Math.PI / 2, 0, 0],
      });
    add(tor(7.3, 0.42, 6, 46), { c: u, t: '#fff6d0', k: 1.4, p: [0, 20.6, 0], r: [Math.PI / 2 - 0.3, 0.12, 0], s: [1, 1, 0.35] });
    add(tor(8.4, 0.2, 5, 46), { c: '#ff9cc0', k: 1.4, p: [0, 20.6, 0], r: [Math.PI / 2 - 0.3, 0.12, 0], s: [1, 1, 0.35] });
    for (let q = 0; q < 7; q++) {
      const a = q * 0.898;
      add(sph(0.6 + (q % 3) * 0.2, 12, 9), {
        c: ['#ffe27a', '#ff9cc0', '#8ff0ff'][q % 3],
        k: 1.4,
        p: [Math.cos(a) * 4.5, 16.9 - (q % 2) * 0.7, Math.sin(a) * 4.5],
      });
    }
  }
}
// 輪や 塔に ならぶ水晶
function nkGem(L, i, gy) {
  const [c, t, u] = NKS[i].c,
    gem = (x, y, z, h, w, col, r = 0, tl = [0, 0]) => {
      const o = (g, q) => part(g.translate(0, q, 0), { c: col, t, k: 1.3, p: [x, y, z], r: [tl[0], r, tl[1]] });
      L.push(o(cyl(w, w * 0.72, h * 0.76, 6), h * 0.38), o(cone(w, h * 0.24, 6), h * 0.88));
    };
  L.push(part(sph(2.9, 18, 9), { c: '#6a6478', t: '#a8a4b8', p: [0, 0, 0], s: [1.15, 0.2, 1.15] }));
  if (NKC[i] == 1) {
    for (let q = 0; q < 9; q++) {
      const a = (q / 9) * TAU + 0.35,
        x = Math.cos(a) * 2.9,
        z = Math.sin(a) * 2.9;
      gem(x, gy(x, z) - 0.2, z, 3.4 + (q % 3) * 0.9, 0.46, q % 3 == 1 ? u : c, q, [Math.sin(a) * 0.16, -Math.cos(a) * 0.16]);
    }
    L.push(
      part(new T.OctahedronGeometry(1.25), { c, t: '#ffffff', k: 1.5, p: [0, 3.9, 0], s: [0.85, 1.45, 0.85] }),
      part(tor(1.75, 0.07, 5, 36), { c: u, k: 1.6, p: [0, 3.9, 0], r: [1.25, 0.3, 0] }),
      part(tor(2.1, 0.05, 5, 36), { c: '#ffffff', k: 1.5, p: [0, 3.9, 0], r: [1.85, -0.35, 0] }),
      part(cyl(0.8, 1.1, 0.8, 8), { c: '#7a7488', t: '#c8c4d8', p: [0, 0.7, 0] }),
    );
  } else {
    gem(0, 0, 0, 9.4, 0.62, c);
    for (let q = 0; q < 17; q++) {
      const a = q * 0.62,
        r = 2.1 - q * 0.075;
      gem(Math.cos(a) * r, 0.2 + q * 0.42, Math.sin(a) * r, 1.7 - q * 0.04, 0.3, q % 3 ? c : u, q, [
        Math.sin(a) * 0.42,
        -Math.cos(a) * 0.42,
      ]);
    }
    for (let q = 0; q < 3; q++)
      L.push(part(tor(1.7 - q * 0.45, 0.06, 5, 32), { c: u, k: 1.6, p: [0, 7.6 + q * 1.05, 0], r: [Math.PI / 2, 0, 0] }));
  }
}
const NKY = 12.6, // 巣の高さ
  nkStep = range(12).map((i) => {
    const a = 0.6 + i * 0.72;
    return [Math.cos(a) * 2.75, 1 + i * 0.98, Math.sin(a) * 2.75];
  });
// ずかんの 見本
const nkIcon = (s) => {
  const [i, k] = s.split('_').map(Number);
  return i == 99 ? nkSeed(0, k) : nkGrown(i, k);
};

// ---- 世界に おく ----
const NKO = {}; // いま 出ているもの
let nkWaterM = null,
  nkBeamM = null;
const nkBeam = () => {
  nkBeamM ??= new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexShader: 'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float v;void main(){gl_FragColor=vec4(vec3(1.,.86,.45)*pow(1.-v,2.)*.26,1.);}',
  });
  return new T.Mesh(new T.CylinderGeometry(2.1, 2.1, 11, 26, 1, true).translate(0, 5.5, 0), nkBeamM);
};
function nkClear(o) {
  scene.remove(o.g);
  o.g.traverse((m) => m.geometry?.dispose());
  for (const c of o.col) c.r = -99;
  for (const p of o.pf) {
    const i = platforms.indexOf(p);
    if (i >= 0) platforms.splice(i, 1);
  }
}
function nkBuild(i, past) {
  const id = i + (past ? 'p' : 'n'),
    k = S.nk.s[i],
    at = nkP(i, past);
  if (NKO[id]) nkClear(NKO[id]);
  const g = new T.Group(),
    o = (NKO[id] = { k, g, at, col: [], pf: [], i });
  g.position.copy(at);
  scene.add(g);
  if (past || !k) g.add(M3([...nkRing(past), ...(past && k ? nkSeed(i, k) : [])]));
  if (past && !k) g.add((o.beam = nkBeam()));
  if (past || !k) return;
  const gy = (x, z) => height(at.x + x, at.z + z) - at.y,
    col = (x, z, r, top = 1e9) => o.col.push(addCollider(at.x + x, at.z + z, r, top)),
    m = M3(nkGrown(i, k, gy)),
    b = (o.body = new T.Group());
  b.add(m);
  g.add(b);
  if (k == 2) {
    col(0, 0, 1.45, at.y + NKY - 0.6);
    for (const [x, y, z] of nkStep) o.pf.push({ x: at.x + x, z: at.z + z, y: at.y + y, r: 1.2 });
    o.pf.push({ x: at.x, z: at.z, y: at.y + NKY, r: 2.2 });
    platforms.push(...o.pf);
  }
  if (k == 3) {
    col(0, 0, 2.2);
    for (const s of [-1, 1]) col(s * 3.1, 2.6, 0.6), col(s * 3.1, 6.4, 0.3);
  }
  if (k == 4) {
    col(0, 0, 5.1);
    nkWaterM ??= new T.MeshStandardMaterial({
      color: '#7fdcff',
      transparent: true,
      opacity: 0.42,
      roughness: 0.12,
      metalness: 0.1,
      depthWrite: false,
    });
    const w = new T.Mesh(new T.CircleGeometry(4.75, 32).rotateX(-Math.PI / 2), nkWaterM);
    w.position.y = 0.72;
    w.renderOrder = 2;
    o.fish = new T.Mesh(nkFishG(i, 1.75), propMat);
    o.fish.castShadow = true;
    o.kids = range(3).map((q) => new T.Mesh(nkFishG(i, 0.42 + q * 0.08), propMat));
    b.add(w, o.fish, ...o.kids);
  }
  if (k == 5) col(0, 0, 2.1);
}
const nkFresh = (i) => S.nk.d[i] != townDay();
const nkTop = (o) => V3(o.at.x, o.at.y + (o.k == 2 ? NKY + 0.1 : 0), o.at.z);
const NKR = { 1: 8, 2: 1, 3: 3.4, 4: 5.6, 5: 3 }; // どこまで近づけば さわれるか
function nkStepAll(dt, t) {
  if (!nkOn()) return;
  const d = dimOf(P.pos.x) || '';
  if (tick % 15 == 6)
    for (let i = 0, made = 0; i < NKS.length; i++) {
      const s = NKS[i];
      if (!nkOk(i)) continue;
      for (const p of [0, 1]) {
        const id = i + (p ? 'p' : 'n');
        if (d == (p ? s.old : s.now) && NKO[id]?.k !== S.nk.s[i] && !G.sky6 && !made && nkP(i, p).distanceTo(P.pos) < 430)
          nkBuild(i, p), (made = 1);
        if (NKO[id]) NKO[id].g.visible = NKO[id].at.distanceTo(P.pos) < (NKO[id].k == 1 ? 190 : 420);
      }
    }
  for (const id in NKO) {
    const o = NKO[id];
    if (!o.g.visible || o.at.distanceTo(P.pos) > 120) continue;
    if (o.beam) o.beam.scale.set(1 + Math.sin(t * 2) * 0.05, 1, 1 + Math.sin(t * 2) * 0.05);
    if (o.fish) {
      const c = (t * 0.55 + o.i) % 9,
        a = t * 0.5,
        j = c < 1.5 ? c / 1.5 : 0,
        q = j ? Math.sin(j * Math.PI) * 3.4 : 0;
      o.fish.position.set(Math.cos(a) * 2.1, 0.68 + q, Math.sin(a) * 2.1);
      o.fish.rotation.set(j ? -Math.cos(j * Math.PI) * 0.95 : 0, -a + Math.sin(t * 5) * 0.12, 0, 'YXZ');
      if (j && !o.up) {
        o.up = 1;
        nkSplash(o);
      } else if (!j && o.up) (o.up = 0), nkSplash(o);
      o.kids.forEach((m, n) => {
        const b = -t * (0.7 + n * 0.12) + n * 2;
        m.position.set(Math.cos(b) * (3.3 - n * 0.5), 0.7, Math.sin(b) * (3.3 - n * 0.5));
        m.rotation.y = -b + Math.PI;
      });
    }
    if (o.k == 5 && P.light && !G.sky6 && o.at.distanceTo(P.pos) < 9 && Math.random() < dt * 3) {
      note_([523, 587, 659, 784, 880, 1047][(Math.random() * 6) | 0], 0, 1.6, 0.07);
      puff(V3(o.at.x, o.at.y + 5, o.at.z), 8, [NKS[o.i].c[1], '#fff'], { s: 3, vy: 2, g: -0.1, l: 1.6 });
    }
    // きょう まだ もらっていないときは、きらきら
    if (id.at(-1) == 'n' && o.k && nkFresh(o.i) && Math.random() < dt * 2.4) {
      const a = Math.random() * TAU,
        r = o.k == 2 ? 1 : 1 + Math.random() * 3,
        p = nkTop(o);
      puff(V3(p.x + Math.cos(a) * r, p.y + 1 + Math.random() * 1.6, p.z + Math.sin(a) * r), 1, ['#fff6c0', '#ffffff'], {
        s: 0.3,
        vy: 0.8,
        g: -0.1,
        l: 1.5,
        sz: 0.2,
        sh: 2,
      });
    }
    // はじめて見る すがたは、千年の 時のながれを ながめる
    if (id.at(-1) == 'n' && o.k && !S.nk.z[`${o.i}_${o.k}`] && o.at.distanceTo(P.pos) < 26 && !nkBusy() && P.ground) nkGrow(o);
  }
  stepFumi(dt, t);
}
function nkSplash(o) {
  if (o.at.distanceTo(P.pos) < 40) Snd.play('splash');
  puff(V3(o.at.x + o.fish.position.x, o.at.y + 0.8, o.at.z + o.fish.position.z), 14, ['#fff', '#bdf3ff'], {
    s: 2.4,
    vy: 4,
    g: 10,
  });
}
const nkBusy = () =>
  !!(
    G.sky6 ||
    G.fly7 ||
    G.mini ||
    G.fes ||
    P.ride ||
    P.fish ||
    P.room ||
    P.mt?.era ||
    talk.on ||
    panel ||
    race ||
    shoot ||
    placing ||
    !G.playing ||
    !$('#get').hidden
  );
// 木やビルに さえぎられない カメラの向き
function nkView(c, R) {
  const hit = (x, z) => {
    const hx = Math.floor(x / 8) + 200,
      hz = Math.floor(z / 8) + 200;
    let n = 0;
    for (let a = -2; a < 3; a++)
      for (let b = -2; b < 3; b++)
        for (const q of HASH.get((hx + a) * 1000 + hz + b) || []) if (q.r > 0 && hyp(q.x - x, q.z - z) < q.r + 2.6) n++;
    return n;
  };
  let best = 0.35,
    bn = 1e9;
  for (let i = 0; i < 16; i++) {
    const a0 = 0.35 + i * 0.3927;
    let n = i * 0.01;
    for (const e of [0, 0.4, 0.78])
      for (let d = 9; d <= R + 3; d += 3) n += hit(c.x + Math.sin(a0 + e) * d, c.z + Math.cos(a0 + e) * d);
    if (n < bn) (bn = n), (best = a0);
  }
  return best;
}
function nkGrow(o) {
  const { i, k } = o,
    n = NKK[k].r[i],
    c = o.at,
    H = [0, 1, 9, 3.4, 1.4, 4.4][k],
    R = [0, 15, 27, 13, 14, 16][k] * (VW < VH ? 1.45 : 1);
  const a0 = nkView(c, R);
  S.nk.z[`${i}_${k}`] = 1;
  const seed = M3(nkSeed(i, k));
  o.g.add(seed);
  o.body.scale.setScalar(0.001);
  let y0 = -1,
    big = 0;
  scene7(
    [
      [0.1, () => (Snd.play('bell'), capt('千年まえに のこした「' + NKK[k].n.replace(/を 1.*/, '') + '」は……'))],
      [1.7, () => (big = 1)],
      [
        5.4,
        () => {
          big = 2;
          Snd.play('win');
          capt(`「${n}」に なっていた！`);
          puff(V3(c.x, c.y + H, c.z), 90, [...NKS[i].c, '#fff'], { s: 7, vy: 4 });
        },
      ],
      [8.6, () => 0],
    ],
    (t) => {
      const u = clamp((t - 1.7) / 3.6),
        e = u * u * (3 - 2 * u);
      if (big == 1) {
        const y = Math.min(1000, Math.floor(e * 100) * 10);
        if (y != y0) {
          y0 = y;
          capt(`${y}年……`);
          if (y % 100 == 0) note_(392 * 2 ** (y / 1000), 0, 0.3, 0.06);
        }
      }
      o.body.scale.setScalar(Math.max(0.001, big == 2 ? 1 + Math.sin((t - 5.4) * 9) * 0.05 * Math.exp(-(t - 5.4) * 3) : e));
      seed.scale.setScalar(Math.max(0.001, 1 - e * 1.4));
      if (big == 2) seed.visible = false;
      const a = a0 + t * 0.09,
        r = lerp(8 * (VW < VH ? 1.3 : 1), R, e);
      cam.position.set(c.x + Math.sin(a) * r, c.y + lerp(2.4, H * 0.8 + 3, e), c.z + Math.cos(a) * r);
      const g = height(cam.position.x, cam.position.z) + 1;
      if (cam.position.y < g) cam.position.y = g;
      cam.lookAt(c.x, c.y + lerp(0.6, H, e), c.z);
    },
    () => {
      o.g.remove(seed);
      seed.geometry.dispose();
      o.body.scale.setScalar(1);
      // のびた木や池の 中に うまらないように
      const d = hyp(P.pos.x - c.x, P.pos.z - c.z),
        m = (NKR[k] || 3) + 1.4;
      if (d < m) {
        const x = c.x + (d > 0.3 ? (P.pos.x - c.x) / d : 0) * m,
          z = c.z + (d > 0.3 ? (P.pos.z - c.z) / d : 1) * m;
        P.pos.set(x, height(x, z) + 0.1, z);
        P.vel.set(0, 0, 0);
      }
      P.yaw = Math.atan2(c.x - P.pos.x, c.z - P.pos.z);
      getPearl(150);
      toast(`千年ずかんに「${n}」が のった！（${nkN()} / ${NKT}）`);
      nkPrize();
      hud();
      save(1);
    },
  );
}
const NKG = [
  [5, () => getPearl(500), 'しんじゅ 500'],
  [10, () => giveItem('n_moss'), 'こけの マント'],
  [18, () => giveFurn('n_tree'), 'ちいさな 千年樹'],
  [25, () => giveItem('n_crown'), '千年の かんむり'],
  [35, () => giveFurn('n_sui'), '千年の 水晶ランプ'],
  [45, () => getPearl(3000), 'しんじゅ 3000'],
  [60, () => giveItem('n_wing'), '千年樹の つばさ'],
];
function nkPrize() {
  const g = NKG.find(([n]) => n == nkN());
  if (!g) return;
  g[1]();
  setTimeout(() => toast(`千年ずかん ${g[0]}しゅるいの ごほうび：${g[2]}！`), 1800);
}
// 千年まえで、なにかを のこす
let nkSel = -1;
function nkPut(i, k) {
  const c = NKK[k];
  if (k == 4 ? !have('sakana') : S.pearls < c.p) return;
  if (k == 4) {
    if (!(S.bag.sakana -= 1)) delete S.bag.sakana;
  } else S.pearls -= c.p;
  S.nk.s[i] = k;
  S.nk.d[i] = 0;
  closePanel();
  nkBuild(i, 1);
  P.dance = 2;
  Snd.play('win');
  const p = nkP(i, 1);
  puff(V3(p.x, p.y + 0.8, p.z), 40, [...NKS[i].c, '#ffe27a'], { s: 3, vy: 4 });
  toast(S.nk.z[`${i}_${k}`] ? '現代の けしきが、また かわったみたい！' : '現代の おなじ場所へ、時を わたって 見にいこう！');
  hud();
  save(1);
}
const NKO_M = [
  'いいことが ある日。だれかに 「ありがとう」を いってみよう。',
  '大ぼけの日。わすれものに ちゅうい！',
  'つりに むいている日。水べへ 行ってみよう。',
  'のんびりの日。おひるねが いちばん。',
  'であいの日。あたらしい ともだちが できるかも。',
  'ひらめきの日。なにか つくってみよう。',
  '千年に 1どの 大大吉！ きょうは なにをしても うまくいく！',
];
function nkTake(o) {
  const { i, k } = o,
    s = NKS[i];
  if (!nkFresh(i)) return;
  S.nk.d[i] = townDay();
  P.dance = 1;
  Snd.play('got');
  const p = nkTop(o);
  puff(V3(P.pos.x, P.pos.y + 1.4, P.pos.z), 26, [...s.c, '#fff'], { s: 2.4, vy: 3 });
  const bag = (q, n) => (S.bag[q] = Math.min(99, have(q) + n));
  if (k == 1) {
    s.f.forEach((f) => (bag(f, 1), gotFlower(f)));
    toast(`${[...new Set(s.f)].map((f) => CROPS[f][0]).join('・')}を つんだ！`);
  } else if (k == 2) {
    addMat('ki', 3);
    matSay('ki', 3);
    getPearl(80);
    toast('千年の 木の実を とった！');
    puff(V3(p.x, p.y + 1, p.z), 30, ['#ffe27a', '#fff'], { s: 3, vy: 3 });
  } else if (k == 3) {
    getPearl(40);
    Snd.play('bell');
    const l = NKO_M[(Math.random() * NKO_M.length) | 0];
    say(NKK[3].r[i], ['（しずかに 手を あわせた……）', `おみくじが ひらりと まいおりた。『${l}』`], hud);
  } else if (k == 4) {
    bag('sakana', 3);
    getPearl(30);
    toast('ぬしが よろこんで、さかなを 3びき わけてくれた！');
  } else if (k == 5) {
    const m = s.m || ['houseki', 'tsuki', 'kohaku', 'tokisuna', 'suisho'][i];
    addMat(m, 2);
    matSay(m, 2);
    getPearl(30);
  }
  hud();
  save(1);
}
function nokosuNear(c, D) {
  if (!nkOn() || G.mini || G.sky6 || P.room) return;
  for (const id in NKO) {
    const o = NKO[id],
      p = o.at;
    if (!o.g.visible || hyp(p.x - P.pos.x, p.z - P.pos.z) > 12) continue;
    if (id.at(-1) == 'p')
      c(
        D(p.x, p.y, p.z) - 1.6,
        o.k ? 'のこしたものを おきかえる' : '千年あとへ なにかを のこす',
        () => ((nkSel = o.i), openPanel('nk')),
      );
    else if (!o.k)
      c(D(p.x, p.y, p.z) - 0.6, '石の輪を しらべる', () =>
        say(
          '石の輪',
          ['ずっと むかしに つくられた、石の輪だ。', '千年まえの この場所に なにかを のこしたら、いまは どうなっているだろう？'],
          [
            ['千年ずかんを 見る', () => ((nkSel = -1), openPanel('nk'))],
            ['またね', 0],
          ],
        ),
      );
    else if (nkFresh(o.i) && S.nk.z[`${o.i}_${o.k}`]) {
      const q = nkTop(o);
      c(Math.max(0.1, D(q.x, q.y, q.z) - NKR[o.k]), NKA[o.k], () => nkTake(o));
    }
  }
  fumiNear(c, D);
}
const NKW = [
    ['さくらの島', ''],
    ['地下の いせき', 'ruin'],
    ['あたらしい星', 'star'],
  ],
  nkRow = (s, a) =>
    `<div class="q"><b>${s.n}</b><div class="nkr">${range(5)
      .map((j) => {
        const k = j + 1,
          z = S.nk.z[`${a}_${k}`];
        return `<span class="${S.nk.s[a] == k ? 'on' : ''}">${z ? `<canvas data-y="n_${a}_${k}" width="160" height="160"></canvas>` : '<i>？</i>'}<small>${z ? NKK[k].r[a] : NKK[k].n}</small></span>`;
      })
      .join(
        '',
      )}</div>${nkOk(a) ? `<div class="gb"><button class="mini" data-g="${a}">案内する</button></div>` : '<small>もう少し 冒険が すすむと 行けるよ</small>'}</div>`;
MORE.nk = (b) => {
  const i = nkSel;
  if (i < 0) {
    const nx = NKG.find(([n]) => n > nkN());
    b.innerHTML = `<h2>千年ずかん <small>${nkN()} / ${NKT}</small></h2><p>千年まえの 光る石の輪に なにかを のこすと、現代の おなじ場所が かわります。1つの場所に のこせるのは 1つ。なんどでも おきかえられます。</p>${
      nx ? `<p>あと <b>${nx[0] - nkN()}</b>しゅるいで「${nx[2]}」</p>` : '<p>ぜんぶ 見つけた！</p>'
    }${NKW.map(([w, d]) => `<h2>${w}</h2>${NKS.map((q, a) => (q.now == d ? nkRow(q, a) : '')).join('')}`).join('')}`;
    for (const e of b.querySelectorAll('[data-g]'))
      e.onclick = () => {
        const a = +e.dataset.g;
        guideTo(NKS[a].n, () => nkP(a, dimOf(P.pos.x) == NKS[a].old || (NKS[a].now != (dimOf(P.pos.x) || '') && inPast())));
      };
  } else {
    const now = S.nk.s[i];
    b.innerHTML = `<h2>${NKS[i].n}に のこす</h2><p>しんじゅ <b>${S.pearls}</b>　千年あとの この場所に、のこります。${now ? `いまは「${NKK[now].n}」。おきかえると、現代の けしきも かわります。` : ''}</p><div class="grid">${range(
      5,
    )
      .map((j) => {
        const k = j + 1,
          c = NKK[k],
          ok = k == 4 ? have('sakana') > 0 : S.pearls >= c.p;
        return `<button class="it" data-k="${k}" ${ok && now != k ? '' : 'disabled'} aria-pressed="${now == k}"><canvas data-y="n_99_${k}" width="160" height="160"></canvas><b>${c.n}</b><small>${k == 4 ? `さかな ×1（いま ${have('sakana')}）` : `しんじゅ ${c.p}`}</small><small>${S.nk.z[`${i}_${k}`] ? '→ ' + c.r[i] : '→ ？？？'}</small></button>`;
      })
      .join('')}</div><button class="btn sub" id="nkz">千年ずかんを 見る</button>`;
    for (const e of b.querySelectorAll('[data-k]')) e.onclick = () => nkPut(i, +e.dataset.k);
    $('#nkz').onclick = () => ((nkSel = -1), drawPanel(), ($('#pb').scrollTop = 0));
  }
  thumbQ = [...b.querySelectorAll('[data-y]')];
};

// ---- ウルとの文通 ----
// [本文, おくりもの]。おくりもの: p しんじゅ、f 花、m 素材、u かぐ、i きせかえ
const FUMI = [
  [
    [
      'うぱへ。',
      '手紙、ほんとうに とどいたかな？ ながれ星に むすぶ やりかた、ぼくも おぼえたよ。',
      'これからは、ときどき 書くね。そっちの ことも、おしえて！',
    ],
    ['p', 150],
  ],
  [
    [
      'うぱへ。',
      '畑に、はじめての 花が さいたよ。みんなで わを つくって 見たんだ。',
      'たねを すこし 入れておくね。きみの お庭でも、さきますように。',
    ],
    ['f', 'hoshibana', 3],
  ],
  [
    [
      'うぱへ。',
      'さいきん、ちいさい子たちに 光りかたを おしえてるよ。',
      '「せんせい」って よばれると、しっぽが むずむず するんだ。',
    ],
    ['m', 'hoshikeほ', 4],
  ],
  [
    [
      'うぱへ。',
      '村のまんなかに、石の輪を つくったんだ。きみが 教えてくれた、あれ。',
      'ここに なにか のこしたら、千年あとの みやこで 見られるのかな。こんど、いっしょに ためそう！',
    ],
    ['p', 200],
  ],
  [
    [
      'うぱへ。',
      '夜のあかりを かぞえてたら、きみの ことを 思いだして、絵を かいたよ。',
      'ちょっと、かおが 大きくなっちゃった。……ごめんね？',
    ],
    ['u', 'n_e'],
  ],
  [
    [
      'うぱへ。',
      'わっかが あそびに きたとき、ぼくの ごはんを ぜんぶ 食べちゃったの。',
      'でも、おれいに 時のすなを くれたから、はんぶんこ。',
    ],
    ['m', 'tokisuna', 4],
  ],
  [
    [
      'うぱへ。',
      'はじめて 雪が ふったよ。灯台の あかりで、きらきら してた。',
      'さむくなるから、あったかいのを 編んだよ。おそろい なんだ。',
    ],
    ['i', 'n_scarf'],
  ],
  [
    ['うぱへ。', '村に、あたらしい あかちゃんが 生まれたよ。なまえは「うぱ」。', 'みんなの いちばん すきな なまえ なんだって。'],
    ['p', 300],
  ],
  [
    [
      'うぱへ。',
      '広場に、金ぴかの ぼくの像を つくるって いうの。はずかしいから、やめてって いったのに。',
      'おなかは ぽよぽよに してね、って たのんでおいた。',
    ],
    ['m', 'suisho', 5],
  ],
  [
    ['うぱへ。', '泉に、きみの島の 魚が およいでる 夢を 見たよ。', 'おきたら、まくらが ちょっと しょっぱかった。……へへ。'],
    ['p', 300],
  ],
  [
    [
      'うぱへ。',
      '灯台の てっぺんで、流れ星を 31こ かぞえたよ。1つは きっと、きみへの 手紙。',
      'これ、ひろった 星の かけらで つくったの。へやに かざってね。',
    ],
    ['u', 'n_star'],
  ],
  [
    [
      'うぱへ。',
      '千年って、とおいと 思ってた。でも、手紙を ひらくと、すぐ となり みたい。',
      'あしたも、あさっても、書くね。きみが よんでくれるから。',
      'ずっと、ともだち。　ウルより',
    ],
    ['p', 500],
  ],
];
FUMI[2][1][1] = 'hoshike';
const FUMI2 = [
  'きょうの 村は、ぽかぽか。みんなで おひるねを したよ。',
  '灯台の かいだん、ぜんぶで 88だん だったよ。かぞえたの、ぼくが はじめて かも！',
  'わっかと かけっこを したら、時を とめて ズルされた。もう！',
  'あたらしい 歌を つくったよ。こんど 会ったら、うたうね。',
  '流れ星に おねがいを したよ。なにかは、ひみつ。',
  '畑の やさいが、ぼくより 大きくなっちゃった。',
];
const fumiAt = (i) =>
  i < FUMI.length
    ? FUMI[i]
    : [
        ['うぱへ。', FUMI2[(i - FUMI.length) % FUMI2.length]],
        ['p', 80],
      ];
const giftN = (q) => (q[0] == 'f' ? CROPS[q.slice(2)][0] : FISH[q.slice(2)][0]);
// 手紙の さいごに、おくったものの おれいを かく
const fumiPS = () => {
  const g = S.nk.g[0],
    s = S.nk.s[4];
  if (g && S.nk.l % 2) return `ついしん。「${giftN(g)}」、へやの いちばん いい場所に かざってるよ。`;
  if (s && S.nk.l % 3 == 2)
    return `ついしん。広場の「${NKK[s].n.replace(/を 1.*/, '')}」、まいにち 見にいってるよ。千年あと、どうなった？`;
  return '';
};
const PHR = ['げんきだよ！', 'また あそぼうね', 'いつも ありがとう', 'だいすき！'],
  PHA = [
    '「げんきだよ」って よんだら、ぼくも 元気に なったよ！',
    'うん、ぜったい あそぼうね！',
    'こちらこそ、いつも ありがとう！',
    'えへへ……ぼくも、だいすき！',
  ];
let fm = null, // とどいた手紙 { g, t, y }
  fumiR = null, // よんでいる手紙の番号
  fumiW = 0,
  okTab = 'f',
  okP = 0;
const envP = () => [
  part(box(1.3, 0.86, 0.07), { c: '#fff2d8', t: '#fffaf0', p: [0, 0, 0] }),
  ...LR((s) => part(box(0.78, 0.035, 0.03), { c: '#e0b888', p: [s * 0.32, 0.2, 0.045], r: [0, 0, s * 0.55] })),
  part(star(0.17, 0.05), { c: '#ff8fb0', k: 1.15, p: [0, 0.02, 0.05] }),
];
function fumiDrop() {
  const a = Cam.yaw + Math.PI + 0.42, // 画面の おく、すこし横へ
    x = P.pos.x + Math.sin(a) * 4.5,
    z = P.pos.z + Math.cos(a) * 4.5,
    y = height(x, z);
  if (y < 0.4 || Math.abs(y - P.pos.y) > 3 || slopeAt(x, z) > 1) return;
  if (!fm) {
    const g = new T.Group(),
      m = M3(envP()),
      s = starG7(0.7, '#ffe27a');
    g.add(m, s);
    scene.add(g);
    fm = { g, m, s };
  }
  Object.assign(fm, { t: 0, y, x, z });
  fm.g.visible = true;
  Snd.play('bell');
  toast('千年まえから、手紙が とどいた！');
}
// 手紙は、たまに。さいしょの1つのあとは 6〜12日 あけて とどく
const fumiGap = () => (S.nk.l ? 6 + ((S.nk.l * 5) % 7) : 0),
  fumiDue = () => townDay() - S.nk.ld >= Math.max(1, fumiGap());
function stepFumi(dt, t) {
  if (!end7()) return;
  const due = fumiDue();
  if (!fm?.g.visible) {
    if (due && !nkBusy() && !P.mt && !P.light && P.ground && !inPast()) {
      fumiW += dt;
      if (fumiW > 20 && tick % 20 == 3) fumiDrop();
    }
  } else {
    fm.t += dt;
    const u = clamp(fm.t / 1.6),
      h = (1 - u) ** 2 * 26;
    fm.g.position.set(fm.x + h * 0.6, fm.y + 1.25 + h + Math.sin(t * 2) * 0.1, fm.z);
    fm.s.visible = u < 1;
    fm.m.rotation.y = Math.atan2(cam.position.x - fm.x, cam.position.z - fm.z) + Math.sin(t * 1.4) * 0.25;
    if (Math.random() < dt * (u < 1 ? 40 : 4))
      puff(fm.g.position, 1, ['#ffe27a', '#fff', '#8fe8ff'], { s: 0.5, vy: 0.4, g: 0, l: 1.2, sz: 0.24, sh: 1 });
    // とおくへ 行ったら、また あとで とどく
    if (hyp(fm.x - P.pos.x, fm.z - P.pos.z) > 60) (fm.g.visible = false), (fumiW = 8);
  }
  stepHeya(dt, t);
}
function fumiGet() {
  const i = S.nk.l,
    [k, a, n] = fumiAt(i)[1];
  fm.g.visible = false;
  fumiW = 0;
  S.nk.l++;
  S.nk.ld = townDay();
  if (k == 'p') getPearl(a);
  if (k == 'f') {
    S.bag[a] = Math.min(99, have(a) + n);
    gotFlower(a);
  }
  if (k == 'm') addMat(a, n), matSay(a, n);
  if (k == 'u') giveFurn(a);
  if (k == 'i') giveItem(a);
  Snd.play('got');
  save(1);
  fumiR = i;
  openPanel('fumi');
}
const fumiGN = ([k, a, n]) =>
  k == 'p'
    ? `しんじゅ ${a}`
    : k == 'f'
      ? `${CROPS[a][0]} ×${n}`
      : k == 'm'
        ? `${MAT[a][0]} ×${n}`
        : k == 'u'
          ? `かぐ「${FURN[a][0]}」`
          : `きせかえ「${ITEMS[a].n}」`;
function fumiNear(c, D) {
  if (fm?.g.visible && fm.t > 1.6) c(D(fm.x, fm.y, fm.z) - 1.6, 'ウルの 手紙を よむ', fumiGet);
  if (end7() && heya && dimOf(P.pos.x) == 'star0') {
    const p = heya.at;
    c(D(p.x, p.y, p.z) - 0.4, 'おくりものを かざる', () => openOku());
  }
}
MORE.fumi = (b) => {
  if (fumiR != null) {
    const [t, g] = fumiAt(fumiR),
      ps = fumiR == S.nk.l - 1 ? fumiPS() : '';
    b.innerHTML = `<h2>ウルからの 手紙</h2><div class="fumi">${t.map((q) => `<p>${q}</p>`).join('')}${ps ? `<p class="ps">${ps}</p>` : ''}</div><div class="row"><span>いっしょに 入っていたもの：<b>${fumiGN(g)}</b></span></div><button class="btn" id="fmr">へんじを かく</button><button class="btn sub" id="fml">これまでの 手紙</button>`;
    $('#fmr').onclick = () => openOku();
    $('#fml').onclick = () => ((fumiR = null), drawPanel(), ($('#pb').scrollTop = 0));
    return;
  }
  b.innerHTML = `<h2>ウルとの 文通</h2><p>手紙は、ときどき、流れ星に のって とどきます。へんじや おくりものは、いつでも おくれます。</p><button class="btn" id="fmr">おくりものを おくる</button><h2>とどいた 手紙 <small>${S.nk.l}</small></h2>${
    range(Math.min(S.nk.l, 40))
      .map((q) => S.nk.l - 1 - q)
      .map(
        (i) =>
          `<button class="q" data-i="${i}"><b>${i + 1}つめの 手紙</b><small>${fumiAt(i)[0][1].slice(0, 26)}……</small></button>`,
      )
      .join('') || '<p>まだ ありません。すこし まってみよう。</p>'
  }`;
  $('#fmr').onclick = () => openOku();
  for (const e of b.querySelectorAll('[data-i]'))
    e.onclick = () => ((fumiR = +e.dataset.i), Snd.play('ui'), drawPanel(), ($('#pb').scrollTop = 0));
};
const openOku = () => {
  if (panel) (panel = 'oku'), Snd.play('ui'), drawPanel(), ($('#pb').scrollTop = 0);
  else openPanel('oku');
};
MORE.oku = (b) => {
  const near = dimOf(P.pos.x) == 'star0',
    L = okTab == 'f' ? Object.keys(FLO).filter((k) => have(k)) : Object.keys(FISH).filter((k) => S.book[k]);
  b.innerHTML = `<h2>ウルへの おくりもの</h2><p>${near ? 'へやに、すぐ かざってくれます。' : '流れ星に のせて、千年まえへ とどけます。つぎに 会いに行くと、ウルの へやに かざってあります。'}花と 魚を、6つずつ かざれます。</p><h2>ひとこと</h2><div class="slots">${PHR.map((t, i) => `<button data-p="${i}" aria-pressed="${okP == i}">${t}</button>`).join('')}</div><div class="slots"><button data-o="f" aria-pressed="${okTab == 'f'}">花</button><button data-o="x" aria-pressed="${okTab == 'x'}">魚</button></div>${
    okTab == 'x' ? `<p>ずかんに のっている魚から えらべます（さかなを 1ぴき つかいます。いま ${have('sakana')}ひき）</p>` : ''
  }<div class="grid">${L.map(
    (k) =>
      `<button class="it" data-k="${k}" ${okTab == 'x' && !have('sakana') ? 'disabled' : ''}><canvas ${okTab == 'f' ? `data-y="b_${k}0"` : `data-x="${k}"`} width="160" height="160"></canvas><b>${okTab == 'f' ? CROPS[k][0] : FISH[k][0]}</b>${okTab == 'f' ? `<small>×${have(k)}</small>` : ''}</button>`,
  ).join(
    '',
  )}</div>${L.length ? '' : `<p>${okTab == 'f' ? '花が ありません。花だんで そだてたり、「千年のこし」の 花畑で つめます。' : 'まだ 魚が いません。つりに 行ってみよう。'}</p>`}`;
  for (const e of b.querySelectorAll('[data-p]')) e.onclick = () => ((okP = +e.dataset.p), Snd.play('ui'), redraw());
  for (const e of b.querySelectorAll('[data-o]')) e.onclick = () => ((okTab = e.dataset.o), Snd.play('ui'), redraw());
  for (const e of b.querySelectorAll('[data-k]')) e.onclick = () => okuru(okTab, e.dataset.k);
  thumbQ = [...b.querySelectorAll('[data-y],[data-x]')];
};
function okuru(t, k) {
  const c = t == 'f' ? k : 'sakana';
  if (!have(c)) return;
  if (!(S.bag[c] -= 1)) delete S.bag[c];
  const n = S.nk;
  n.g.unshift(t + '_' + k);
  let q = 0;
  n.g = n.g.filter((e) => e[0] != t || q++ < 6); // 6つを こえたら、いちばん 古いものを しまう
  n.gn++;
  n.nw = Math.min(n.g.length, n.nw + 1);
  n.p = okP;
  closePanel();
  P.dance = 1.5;
  Snd.play('win');
  if (dimOf(P.pos.x) == 'star0') {
    toast(`「${giftN(t + '_' + k)}」を ウルの へやに かざった！`);
    const p = heya?.at || P.pos;
    puff(V3(p.x, p.y + 2, p.z), 40, ['#ffe27a', '#fff', '#ff9cc0'], { s: 3, vy: 3 });
  } else {
    toast(`「${giftN(t + '_' + k)}」を のせて、流れ星が とんでいった！`);
    const s = starG7(0.9, '#ffe27a'),
      p = P.pos.clone();
    scene.add(s);
    fly_ = { s, p, t: 0 };
  }
  hud();
  save(1);
}
let fly_ = null;

// ---- ウルの へや ----（千年まえの 村の、あけっぱなしの 小屋）
const HEYA = [-36, -8],
  HST = range(4).map((i) => [4.2 + i, -0.27 * (i + 1)]), // 入口の かいだん
  HRY = 1.1;
let heya = null;
const heyaV = (x, y, z) => {
  const c = Math.cos(HRY),
    s = Math.sin(HRY),
    p = heya.o;
  return V3(p.x + x * c + z * s, p.y + y, p.z - x * s + z * c);
};
function buildHeya() {
  const o = H0(...HEYA);
  o.y += 0.35;
  const g = new T.Group();
  g.position.copy(o);
  g.rotation.y = HRY;
  scene.add(g);
  heya = { o, g, key: '', fx: null, fish: [] };
  const wd = '#b88a5c',
    w2 = '#e8c898';
  g.add(
    M3([
      part(box(10.4, 1.6, 7.4), { c: '#8a6a4a', t: '#d8b080', p: [0, -0.8, 0] }),
      ...HST.map(([z, y]) => part(box(4.2, 1.5, 1.05), { c: '#8a6a4a', t: '#c8a070', p: [0, y - 0.75, z] })),
      ...range(9).map((i) => part(box(0.04, 0.02, 7.2), { c: '#a87a4c', p: [i * 1.12 - 4.5, 0.01, 0] })),
      // うしろと 左右の かべ
      part(box(10.2, 4, 0.3), { c: '#8f9ad8', t: '#c8d0ff', p: [0, 2, -3.5] }),
      ...LR((s) => part(box(0.3, 4, 5.4), { c: '#8f9ad8', t: '#c8d0ff', p: [s * 5, 2, -0.9] })),
      ...LR((s) => part(cyl(0.18, 0.2, 4.6, 9), { c: wd, t: w2, p: [s * 5, 2.2, 3.3] })),
      // 星空の ぬのの やね
      ...range(6).map((i) =>
        part(box(11.4, 0.14, 1.12), {
          c: i % 2 ? '#4a4aa8' : '#6a5ac8',
          t: i % 2 ? '#6a6ad0' : '#8a78e8',
          p: [0, 4.75 + Math.sin((i / 5) * Math.PI) * 0.75, i * 0.98 - 3.4],
          r: [[-0.62, -0.45, -0.16, 0.16, 0.45, 0.62][i], 0, 0],
        }),
      ),
      ...range(13).map((i) =>
        part(sph(0.1, 8, 6), { c: '#ffe27a', k: 1.7, p: [i * 0.86 - 5.2, 4.42 - Math.abs(Math.sin(i * 0.75)) * 0.3, 2.1] }),
      ),
      // 花の たな（6つ）
      ...[1.5, 2.75].map((y) => part(box(5.6, 0.14, 0.8), { c: wd, t: w2, p: [0, y, -3] })),
      ...range(6).map((i) =>
        part(cyl(0.2, 0.14, 0.36, 12), {
          c: ['#ff9ab8', '#8fd8f0', '#ffd36a'][i % 3],
          t: '#ffffff',
          p: [(i % 3) * 1.8 - 1.8, (i < 3 ? 1.57 : 2.82) + 0.18, -3],
        }),
      ),
      // 水そうの だい（左）
      ...[0.5, 2].map((y) => part(box(1.1, 0.16, 4.3), { c: wd, t: w2, p: [-4.25, y, -0.9] })),
      ...[-2.9, 1.1].map((z) => part(box(0.9, 2, 0.16), { c: wd, p: [-4.25, 1, z] })),
      // ベッドと つくえ（右）
      part(box(2, 0.6, 3.3), { c: wd, t: w2, p: [3.75, 0.3, -1.7] }),
      part(box(1.9, 0.34, 3.1), { c: '#fff6ea', p: [3.75, 0.72, -1.7] }),
      part(box(1.98, 0.3, 2), { c: '#6a5af0', t: '#a89aff', p: [3.75, 0.85, -1.15] }),
      part(sph(0.55, 14, 10), { c: '#ffffff', p: [3.75, 1.02, -2.8], s: [1.25, 0.45, 0.7] }),
      part(box(1.3, 0.14, 1.7), { c: wd, t: w2, p: [4.1, 1.15, 1.2] }),
      ...LR((s) => part(box(1, 1.1, 0.12), { c: wd, p: [4.1, 0.55, 1.2 + s * 0.72] })),
      part(cyl(0.12, 0.2, 0.4, 10), { c: '#ffd86a', p: [4.3, 1.4, 1.7] }),
      part(sph(0.24, 14, 10), { c: '#fff0a8', k: 1.8, p: [4.3, 1.75, 1.7] }),
      part(box(0.6, 0.02, 0.44), { c: '#fffaf0', p: [3.95, 1.24, 0.95], r: [0, 0.2, 0] }),
      part(cyl(0.02, 0.02, 0.4, 5), { c: '#ff6a8a', p: [3.8, 1.28, 0.7], r: [1.4, 0.4, 0] }),
      // じゅうたん
      part(cyl(1.9, 1.9, 0.05, 30), { c: '#ff9ab8', p: [0, 0.04, 0.3] }),
      part(cyl(1.45, 1.45, 0.06, 30), { c: '#fff0d8', p: [0, 0.05, 0.3] }),
      part(star(1.05, 0.02), { c: '#ffd86a', p: [0, 0.07, 0.3], r: [-Math.PI / 2, 0, 0] }),
      // ともだちの 絵
      part(box(1.5, 1.2, 0.08), { c: '#d8a868', p: [3.7, 2.8, -3.3] }),
      part(box(1.3, 1, 0.09), { c: '#bfe8ff', p: [3.7, 2.8, -3.29] }),
      ...LR((s) =>
        part(sph(0.3, 14, 10), { c: s < 0 ? '#ffb8c8' : '#fff0b0', p: [3.7 + s * 0.32, 2.72, -3.24], s: [1.1, 0.85, 0.12] }),
      ),
      ...LR((s) =>
        [-1, 1].map((e) => part(sph(0.035, 6, 5), { c: '#2a1a2b', p: [3.7 + s * 0.32 + e * 0.13, 2.76, -3.19] })),
      ).flat(),
    ]),
  );
  platforms.push({ x: o.x, z: o.z, y: o.y, w: 5.2, d: 3.7, a: HRY });
  // 歩いて のぼれるように、足場は こまかい坂にする
  for (let i = 0; i < 14; i++) {
    const p = heyaV(0, 0, 3.86 + i * 0.32);
    platforms.push({ x: p.x, z: p.z, y: o.y - 0.1 * (i + 1), w: 2.1, d: 0.165, a: HRY });
  }
  const col = (x, z, r) => {
    const p = heyaV(x, 0, z);
    addCollider(p.x, p.z, r);
  };
  for (let x = -5; x <= 5; x += 0.8) col(x, -3.3, 0.55);
  for (const s of [-1, 1]) for (let z = -3; z < 2; z += 0.8) col(s * 4.6, z, 0.6);
  for (const z of [-2.8, -1.7, -0.6]) col(3.9, z, 0.85);
  col(4.1, 1.2, 0.8);
  col(-5, 3.3, 0.3);
  col(5, 3.3, 0.3);
  heya.at = heyaV(0, 0, -1.2);
}
let glassM = null;
function dressHeya() {
  const L = S.nk.g,
    key = L.join();
  if (heya.key === key && heya.fx) return;
  heya.key = key;
  if (heya.fx) {
    heya.g.remove(heya.fx);
    heya.fx.traverse((m) => m.geometry?.dispose());
  }
  const g = (heya.fx = new T.Group());
  heya.g.add(g);
  heya.fish = [];
  L.filter((q) => q[0] == 'f').forEach((q, i) => {
    const m = M3([merge(floGeo(q.slice(2), 2, 0))]);
    m.scale.setScalar(1.55);
    m.position.set((i % 3) * 1.8 - 1.8, (i < 3 ? 1.57 : 2.82) + 0.3, -3);
    g.add(m);
  });
  const X = L.filter((q) => q[0] == 'x');
  if (X.length) {
    glassM ??= new T.MeshStandardMaterial({
      color: '#9fe8ff',
      transparent: true,
      opacity: 0.3,
      roughness: 0.1,
      depthWrite: false,
    });
    g.add(
      M3(
        X.flatMap((_, i) => [
          part(box(0.8, 0.06, 1.15), { c: '#ffe8b0', p: [-4.2, (i < 3 ? 0.6 : 2.1) + 0.03, (i % 3) * 1.32 - 2.2] }),
          part(box(0.8, 0.06, 1.15), { c: '#ffe8b0', p: [-4.2, (i < 3 ? 0.6 : 2.1) + 0.93, (i % 3) * 1.32 - 2.2] }),
        ]),
      ),
    );
  }
  X.forEach((q, i) => {
    const y = (i < 3 ? 0.6 : 2.1) + 0.48,
      z = (i % 3) * 1.32 - 2.2,
      w = new T.Mesh(box(0.76, 0.84, 1.1), glassM),
      e = merge(fishGeo(q.slice(2)));
    e.computeBoundingSphere();
    const k = 0.4 / e.boundingSphere.radius,
      m = new T.Mesh(e.scale(k, k, k), propMat);
    w.position.set(-4.2, y, z);
    w.renderOrder = 3;
    m.position.set(-4.2, y, z);
    m.userData = { y, z };
    g.add(w, m);
    heya.fish.push(m);
  });
}
function stepHeya(dt, t) {
  if (fly_) {
    fly_.t += dt;
    const u = fly_.t;
    fly_.s.position.set(fly_.p.x + u * u * 9, fly_.p.y + 1.5 + u * u * 8, fly_.p.z - u * u * 6);
    if (Math.random() < dt * 50)
      puff(fly_.s.position, 1, ['#ffe27a', '#fff', '#8fe8ff'], { s: 0.5, vy: 0, g: 0, l: 1.4, sz: 0.35, sh: 1 });
    if (u > 2.6) scene.remove(fly_.s), (fly_ = null);
  }
  if (dimOf(P.pos.x) != 'star0' || !DG.star0) return;
  if (!heya) buildHeya();
  if (tick % 15 == 2) dressHeya();
  heya.fish.forEach((m, i) => {
    m.position.y = m.userData.y + Math.sin(t * 1.7 + i) * 0.06;
    m.position.z = m.userData.z + Math.sin(t * 0.8 + i * 2) * 0.12;
    m.rotation.y = Math.PI / 2 - 0.5 + Math.sin(t * 0.8 + i * 2 + 1.2) * 0.5;
  });
}
// クリアのあとの ウルの おしゃべり
function uluTalk() {
  const n = S.nk,
    end = [
      ['おくりものを わたす', () => openOku()],
      ['これまでの 手紙', () => ((fumiR = null), openPanel('fumi'))],
      ['またね', 0],
    ];
  if (n.nw) {
    const L = [...new Set(n.g.slice(0, n.nw).map(giftN))];
    n.nw = 0;
    const T_ = [
      'うぱ！ おくりもの、とどいたよ！',
      `「${L.slice(0, 3).join('」「')}」${L.length > 3 ? 'と、ほかにも いっぱい！' : ''} へやに かざったの。見て 見て！`,
      PHA[n.p],
    ];
    P.dance = 2;
    if (n.gn >= 5 && !S.items.n_heart) {
      T_.push('いつも もらって ばっかりだから……これ、ぼくから。ふたりの 灯台の あかりだよ。');
      return say('ウル', T_, () => (giveItem('n_heart'), hud(), save(1)));
    }
    save(1);
    return say('ウル', T_, end);
  }
  say('ウル', [NPCS.ulu7.idle[(Math.random() * NPCS.ulu7.idle.length) | 0]], end);
}

// ---- 案内と ごほうび ----
GUIDE.push(
  [
    'たび',
    '千年ずかん',
    '千年まえに なにかを のこして、いまの けしきを かえよう',
    'w8',
    () => () => ((nkSel = -1), openPanel('nk')),
  ],
  ['くらす', 'ウルとの 文通', '手紙を よんだり、花や 魚を おくったり', 'h14', () => () => ((fumiR = null), openPanel('fumi'))],
);
ITEMS.n_moss = ei('こけの マント', 'back', (f) =>
  f(
    'torso',
    grp(
      mesh(tor(0.3, 0.055, 8, 30), M_('#8a6a4a'), [0, 0.74, 0], [Math.PI / 2 + 0.1, 0, 0]),
      mesh(new T.CylinderGeometry(0.3, 0.66, 0.78, 26, 1, true, Math.PI - 1.15, 2.3), M_('#5f9a48', { d: 1 }), [0, 0.4, -0.04]),
      rg(16).map((i) => {
        const a = Math.PI - 1 + (i % 6) * 0.4,
          y = 0.1 + (i % 4) * 0.16,
          r = 0.67 - y * 0.42;
        return mesh(
          sph(0.055 + (i % 3) * 0.012, 9, 7),
          M_(['#8fd060', '#4f8a40', '#c8f090', '#ff9ab8'][i % 4]),
          [Math.sin(a) * r, y + 0.03, Math.cos(a) * r - 0.05],
          0,
          [1, 1, 0.8],
        );
      }),
    ),
  ),
);
ITEMS.n_scarf = ei('ウルの てあみマフラー', 'body', (f) =>
  f(
    'torso',
    collar('#6a5af0', 0.075, 0.735, 0.26),
    collar('#ffe27a', 0.03, 0.8, 0.25),
    mesh(new T.CapsuleGeometry(0.06, 0.24, 5, 10), M_('#6a5af0'), [0.12, 0.56, 0.31], [-0.15, 0, 0.12], [1.2, 1, 0.55]),
    mesh(star(0.055, 0.02), M_('#ffe27a', { e: 0.5 }), [0.13, 0.5, 0.345], [-0.15, 0, 0.12]),
  ),
);
ITEMS.n_heart = ei('ふたりの あかり', 'head', (f) =>
  f(
    'head',
    hat(
      mesh(cyl(0.012, 0.012, 0.3, 6), M_('#8a7af0'), [0, 0.2, 0.02]),
      ...LRm((s) =>
        mesh(star(0.12, 0.05), M_(s < 0 ? '#ff9cc0' : '#ffe27a', { e: 0.9 }), [s * 0.12, 0.42, 0.02], [0, 0, s * -0.2]),
      ),
    ),
  ),
);
ITEMS.n_crown = ei('千年の かんむり', 'head', (f) =>
  f(
    'head',
    grp(
      mesh(tor(1, 0.06, 8, 44), M_('#a87f4a'), [0, 0.24, 0], [Math.PI / 2 - 0.08, 0, 0], [0.58, 0.46, 0.9]),
      rg(12).map((i) => {
        const a = (i / 12) * TAU,
          x = Math.sin(a) * 0.58,
          z = Math.cos(a) * 0.46;
        return i % 3
          ? mesh(
              sph(0.085, 10, 8),
              M_(i % 3 == 1 ? '#5fb84a' : '#a8e070'),
              [x, 0.27 + Math.cos(a) * 0.03, z],
              [0, a, 0.5],
              [0.6, 1.3, 0.35],
            )
          : mesh(
              new T.ConeGeometry(0.06, 0.3, 6),
              M_(NKS[(i / 3) % 5].c[0], { e: 0.6 }),
              [x, 0.4 + Math.cos(a) * 0.03, z],
              [Math.cos(a) * 0.15, 0, -Math.sin(a) * 0.15],
            );
      }),
      mesh(star(0.1, 0.04), M_('#ffe27a', { e: 0.9 }), [0, 0.37, 0.5]),
    ),
  ),
);
const nkF = (n, h, f) => Object.assign([n, null, h, f], { cat: 'prize' });
FURN.n_tree = nkF('ちいさな 千年樹', 0.5, () => [
  part(cyl(0.5, 0.42, 0.3, 14), { c: '#8a6ad0', t: '#d8c0ff', p: [0, 0.15, 0] }),
  ...nkGrown(4, 2).map((g) => g.scale(0.085, 0.085, 0.085).translate(0, 0.28, 0)),
]);
FURN.n_e = nkF('ウルが かいた 絵', 0.4, () => [
  ...LR((s) => part(cyl(0.03, 0.04, 1.5, 6), { c: '#b88a5c', p: [s * 0.35, 0.72, 0], r: [-0.12, 0, s * 0.1] })),
  part(box(1.1, 0.85, 0.06), { c: '#d8a868', p: [0, 1.05, 0.08], r: [-0.12, 0, 0] }),
  part(box(0.96, 0.71, 0.07), { c: '#4a4aa8', t: '#a89aff', p: [0, 1.05, 0.085], r: [-0.12, 0, 0] }),
  part(sph(0.26, 16, 12), { c: '#ffb8c8', p: [0, 1.02, 0.13], s: [1.25, 0.9, 0.12] }),
  ...LR((s) => part(sph(0.028, 6, 5), { c: '#2a1a2b', p: [s * 0.13, 1.06, 0.165] })),
  ...LR((s) =>
    [0, 1, 2].map((i) =>
      part(sph(0.06, 8, 6), {
        c: '#ff6a90',
        p: [s * 0.37, 1.16 - i * 0.1, 0.13],
        s: [1.5, 0.45, 0.15],
        r: [0, 0, s * (0.5 - i * 0.5)],
      }),
    ),
  ).flat(),
  part(star(0.07, 0.02), { c: '#ffe27a', k: 1.3, p: [0.33, 1.3, 0.1] }),
]);
FURN.n_star = nkF('星の かけらの ランプ', 0.35, () => [
  part(cyl(0.3, 0.36, 0.16, 16), { c: '#6a5af0', t: '#a89aff', p: [0, 0.08, 0] }),
  part(cyl(0.035, 0.05, 0.8, 8), { c: '#ffd86a', p: [0, 0.5, 0] }),
  litPart(star(0.36, 0.16), { c: '#ffe27a', t: '#fffbe0', k: 1.6, p: [0, 1.15, -0.08] }),
  ...range(5).map((i) =>
    litPart(sph(0.05, 8, 6), { c: '#8ff0ff', k: 1.6, p: [Math.cos(i * 1.26) * 0.3, 0.6 + i * 0.09, Math.sin(i * 1.26) * 0.3] }),
  ),
]);
ITEMS.n_wing = ei('千年樹の つばさ', 'back', (f) =>
  f(
    'torso',
    grp(
      LRm((s) =>
        rg(6).map((i) =>
          mesh(
            sph(0.2, 14, 9),
            M_(['#ff9ab8', '#ffd36a', '#8fe08a', '#7fd8ff', '#a880ff', '#ffffff'][i], { e: 0.4 }),
            [s * (0.24 + i * 0.09), 0.86 - i * 0.02 + Math.sin(i * 0.6) * 0.16 - i * 0.035, -0.34 - i * 0.015],
            [0.1, 0, s * (0.35 + i * 0.32)],
            [0.52, 1.75 - i * 0.12, 0.13],
          ),
        ),
      ),
      mesh(star(0.11, 0.05), M_('#ffe27a', { e: 0.9 }), [0, 0.66, -0.36], [0, Math.PI, 0]),
    ),
  ),
);
FURN.n_sui = nkF('千年の 水晶ランプ', 0.4, () => [
  part(cyl(0.38, 0.44, 0.18, 16), { c: '#6a6478', t: '#c8c4d8', p: [0, 0.09, 0] }),
  ...nkGrown(4, 5)
    .slice(1)
    .map((g) => litPart(g.scale(0.115, 0.115, 0.115).translate(0, 0.14, 0), { c: '#a880ff', t: '#eadcff', k: 1.5 })),
]);
