'use strict';
// クルーズ船と 離島。行くたびに、地形・天気・はえているもの・見つかるものが かわる
DIM.isle = { x: 21000, z: 0 };
const IX = DIM.isle.x;
// b 生きものと素材の環境, w 天気の候補(0 晴れ 2 雨や雪), se 季節, col 地面の色, tr 木 [種類, わりあい, 大きさ], f くだもの, m 素材, nt 夜の島
const ISL = [
  {
    n: 'ヤシの島',
    b: 'jungle',
    w: [0, 0, 0, 2],
    se: 1,
    col: ['#5fb84c', '#a8d85a', '#f6e4b0', '#9a8a7a'],
    tr: [
      ['palm', 0.5, 1.2],
      ['fern', 0.25, 1.4],
      ['pbush', 0.12, 1],
    ],
    f: 'suika',
    m: ['tsuru', 'ki'],
    gr: 1,
  },
  {
    n: 'さばくの島',
    b: 'desert',
    w: [0],
    se: 1,
    col: ['#f2c884', '#e8b06a', '#f8e2b0', '#c88a5a'],
    tr: [
      ['cactus', 0.42, 1.2],
      ['drock', 0.3, 1.3],
      ['palm', 0.1, 1],
    ],
    f: 'corn',
    m: ['garasu', 'kohaku'],
    gr: 0.05,
  },
  {
    n: '雪の島',
    b: 'snow',
    w: [2, 0],
    se: 3,
    col: ['#eef6ff', '#d4e6fa', '#e8f0fa', '#8a94a8'],
    tr: [
      ['snowpine', 0.55, 1.2],
      ['icecry', 0.14, 1],
      ['rock', 0.1, 1.1],
    ],
    f: 'ichigo',
    m: ['koori', 'ishi'],
    gr: 0.1,
  },
  {
    n: 'きのこの島',
    b: 'forest',
    w: [0, 1, 2],
    se: 2,
    col: ['#6a9a50', '#8fb060', '#e4d0a0', '#7a6a78'],
    tr: [
      ['mush', 0.5, 2.6],
      ['glow', 0.12, 1.6],
      ['fern', 0.22, 1.3],
      ['oak', 0.08, 1],
    ],
    f: 'kabocha',
    m: ['kinoko', 'shida'],
    gr: 0.8,
    big: 'shroom',
  },
  {
    n: '火の山の島',
    b: 'volcano',
    w: [0],
    se: 1,
    col: ['#6a5a58', '#8a6a5a', '#4a4048', '#5a4a50'],
    tr: [
      ['basalt', 0.4, 1.1],
      ['rock', 0.25, 1.2],
      ['palm', 0.08, 0.9],
    ],
    f: 'tomato',
    m: ['maguma', 'housekiX'],
    gr: 0.08,
    big: 'volc',
  },
  {
    n: '花の島',
    b: 'meadow',
    w: [0],
    se: 0,
    col: ['#7fcf5a', '#b8e070', '#ffe8c0', '#a8a098'],
    tr: [
      ['sakura', 0.26, 1.2],
      ['pbush', 0.3, 1.2],
      ['bush', 0.14, 1],
    ],
    f: 'budou',
    m: ['hana', 'wata'],
    gr: 1,
    big: 'flower',
  },
  {
    n: '星空の島',
    b: 'meadow',
    w: [0],
    se: 1,
    col: ['#4a6a9a', '#6a8ab0', '#c8c0e0', '#5a5a80'],
    tr: [
      ['glow2', 0.3, 1.8],
      ['icecry', 0.12, 0.9],
      ['pine', 0.16, 1],
    ],
    f: 'hoshi',
    m: ['hoshi', 'tsuki'],
    gr: 0.8,
    nt: 1,
    big: 'star',
  },
  {
    n: 'おかしの島',
    b: 'meadow',
    w: [0],
    se: 0,
    col: ['#ffc0d8', '#ffe0c0', '#fff0d8', '#c08868'],
    tr: [['pbush', 0.12, 1]],
    f: 'ichigo',
    m: ['hana', 'housekiX'],
    gr: 0,
    big: 'candy',
  },
  {
    n: '竹の島',
    b: 'marsh',
    w: [1, 2, 0],
    se: 1,
    col: ['#5f9a58', '#8fb868', '#dcd0a0', '#7a8478'],
    tr: [
      ['fern', 0.3, 1.2],
      ['rock', 0.1, 1.2],
      ['reed', 0.12, 1],
    ],
    f: 'nasu',
    m: ['nendo', 'tsuru'],
    gr: 0.9,
    big: 'bamboo',
  },
  {
    n: '遺跡の島',
    b: 'jungle',
    w: [0, 1],
    se: 1,
    col: ['#6fa85a', '#a8b868', '#ecd8a8', '#a89a84'],
    tr: [
      ['oak', 0.2, 1.1],
      ['fern', 0.25, 1.5],
      ['rock', 0.12, 1.1],
    ],
    f: 'budou',
    m: ['doki', 'kaseki'],
    gr: 0.9,
    big: 'ruin',
  },
];
const ISF = ['まんまる', 'みかづき', 'わっか', 'ふたごやま', 'だんだん', 'たにま', 'ちらばり'],
  ISA = [
    'そよかぜの',
    'ひだまりの',
    'まぼろしの',
    'ひみつの',
    'おおきな',
    'しずかな',
    'ごきげんな',
    'きらめく',
    'さいはての',
    'なつかしい',
  ];
let ISP = null, // いまの島
  IH = null,
  IDT = null,
  isMap = null,
  ISO = []; // 島で 見つかるもの
const isOn = () => dimOf(P.pos.x) == 'isle',
  IL = (x, z, y = 0) => V3(IX + x, islH(IX + x, z) + y, z);
function isMake(seed, k) {
  const r = rng(seed * 7 + 13);
  r();
  const D_ = ISL[k],
    p = {
      s: seed,
      k,
      D: D_,
      fm: (r() * 7) | 0,
      R: 66 + r() * 26,
      pk: 8 + r() * 16,
      px: (r() - 0.5) * 34,
      pz: -8 - r() * 26,
      a: r() * 500,
      b: r() * 500,
      w: D_.w[(r() * D_.w.length) | 0],
      an: (r() - 0.5) * 1.2,
    };
  p.n = ISA[(r() * ISA.length) | 0] + ' ' + D_.n;
  p.islets = range(7).map((i) => [
    Math.cos(i * 1.05 + r()) * (42 + r() * 26),
    Math.sin(i * 1.05 + r()) * (42 + r() * 26),
    12 + r() * 10,
  ]);
  if (k == 4) (p.pk = 26 + r() * 8), (p.fm = [0, 3, 5][p.fm % 3]);
  p.dz = 0;
  for (let z = 128; z > 20; z -= 1.5)
    if (isRaw(p, 0, z) > 0.9) {
      p.dz = z - 3;
      break;
    }
  if (!p.dz) p.dz = 40;
  return p;
}
function isRaw(p, x, z) {
  const n = noise(x / 30 + p.a, z / 30 + p.b),
    n2 = noise(x / 10 + p.b, z / 10 + p.a),
    d = hyp(x, z) + n * 15 + n2 * 3,
    f = p.fm;
  let m = sstep(p.R + 9, p.R - 13, d), // 陸の かたち
    g = 2.6 + n * 1.6 + n2 * 0.5;
  const pk = (px, pz, h, s) => h * Math.exp(-((x - px) ** 2 + (z - pz) ** 2) / (s * s));
  if (f == 0) g += pk(p.px, p.pz, p.pk, 27);
  if (f == 1)
    (m *= sstep(26, 42, hyp(x - p.px * 0.4, z + p.R * 0.75) + n * 6)),
      (g += pk(-38, 6, p.pk * 0.8, 21) + pk(38, 6, p.pk * 0.6, 21));
  if (f == 2)
    (m *= sstep(20, 35, hyp(x, z + 4) + n * 5)),
      (g += pk(-p.R * 0.62, -10, p.pk * 0.55, 15) + pk(p.R * 0.6, -16, p.pk * 0.7, 16));
  if (f == 3) g += pk(-29, p.pz, p.pk, 19) + pk(30, p.pz * 0.6, p.pk * 0.82, 18);
  if (f == 4) {
    const h = pk(p.px, p.pz, p.pk * 1.15, 36);
    g += Math.floor(h / 3.6) * 3.6 + sstep(0.74, 1, (h / 3.6) % 1) * 3.6;
  }
  if (f == 5) {
    g += pk(p.px, p.pz, p.pk * 0.9, 40);
    const c = Math.abs(x * Math.cos(p.an) + (z + 8) * Math.sin(p.an) + Math.sin(z / 15) * 7);
    g = lerp(g, Math.min(g, 1.7), sstep(12, 6, c) * sstep(34, 22, z));
    g = lerp(g, -1.7, sstep(5, 2, c) * sstep(30, 18, z));
  }
  if (f == 6) {
    m = sstep(26, 14, hyp(x, z - 34) + n * 6);
    for (const [ix, iz, r] of p.islets) m = Math.max(m, sstep(r + 6, r - 5, hyp(x - ix, z - iz) + n * 5));
    g = g * 0.9 + 0.6;
    for (const [ix, iz, r] of p.islets) g += pk(ix, iz, r * 0.32, r * 0.55);
  }
  if (p.k == 4) {
    // 火口
    const q = hyp(x - (f == 0 || f == 5 ? p.px : f == 3 ? -29 : 99), z - p.pz);
    if (q < 13) g -= sstep(12, 4, q) * p.pk * 0.45;
  }
  // 船つき場から まん中へ
  if (p.dz) {
    const q = sstep(15, 8, hyp(x, z - p.dz + 5));
    m = Math.max(m, q);
    g = lerp(g, 1.9, q);
    if (f == 1 || f == 2 || f == 6) null;
  }
  const deep =
    f == 6 || f == 2 ? lerp(-3, -14, sstep(p.R - 12, p.R + 34, hyp(x, z))) : lerp(-4, -14, sstep(p.R + 4, p.R + 40, hyp(x, z)));
  return lerp(deep, Math.max(g, 1), m);
}
function islH(x, z) {
  x -= IX;
  if (!IH) return 2;
  const gx = clamp((x + HALF) / CELL, 0, N - 0.001),
    gz = clamp((z + HALF) / CELL, 0, N - 0.001),
    i = gx | 0,
    j = gz | 0,
    u = gx - i,
    v = gz - j,
    k = j * M + i,
    a = IH[k],
    b = IH[k + 1],
    c = IH[k + M],
    d = IH[k + M + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
const isBiome = (x, z) => {
  const h = islH(x, z);
  return h < -0.6 ? 'sea' : h < 1.5 ? 'beach' : ISP?.D.b || 'meadow';
};
// ---- つくる・かたづける ----
function dropIsle() {
  if (DG.isle) {
    scene.remove(DG.isle);
    DG.isle.traverse((m) => m.geometry && !m.isInstancedMesh && m.geometry.dispose());
    delete DG.isle;
  }
  for (let i = sectors.length - 1; i >= 0; i--) if (sectors[i].x > 19500) sectors[i].im.dispose?.(), sectors.splice(i, 1);
  for (const L of HASH.values()) for (let i = L.length - 1; i >= 0; i--) if (L[i].x > 19500) L.splice(i, 1);
  for (let i = platforms.length - 1; i >= 0; i--) if (platforms[i].x > 19500) platforms.splice(i, 1);
  ISO = [];
}
const PIERL = 11;
function buildIsle() {
  const s = S.ks.is;
  dropIsle();
  ISP = isMake(s.s || 1, s.k);
  const p = ISP,
    D_ = p.D,
    hf = T.DataUtils.toHalfFloat,
    R2 = 200,
    i0 = Math.floor((HALF - R2) / CELL),
    i1 = Math.ceil((HALF + R2) / CELL),
    g = (DG.isle = new T.Group());
  IH ??= new Float32Array(M * M);
  IH.fill(-14);
  for (let j = i0; j <= i1; j++) for (let i = i0; i <= i1; i++) IH[j * M + i] = isRaw(p, i * CELL - HALF, j * CELL - HALF);
  if (!IDT) {
    const tx = (a, h) => {
      const q = h ? new T.DataTexture(a, M, M, T.RGBAFormat, T.HalfFloatType) : new T.DataTexture(a, M, M);
      q.magFilter = q.minFilter = T.LinearFilter;
      return q;
    };
    IDT = { d: new Uint16Array(M * M * 4), c: new Uint8Array(M * M * 4) };
    IDT.data = tx(IDT.d, 1);
    IDT.col = tx(IDT.c);
  }
  const { d, c } = IDT,
    col = new Float32Array(M * M * 3),
    P_ = D_.col.map((q) => C(q)),
    sea1 = C('#e0d6a0'),
    sea2 = C('#4f8f9c'),
    o = new T.Color(),
    deep = [hf(-14), 0, 0, 0],
    cv = document.createElement('canvas'),
    W_ = i1 - i0 + 1;
  for (let k = 0; k < M * M; k++) {
    d.set(deep, k * 4);
    c.set([80, 120, 130, 255], k * 4);
  }
  cv.width = cv.height = W_;
  const cx = cv.getContext('2d'),
    I = cx.createImageData(W_, W_);
  for (let j = i0; j <= i1; j++)
    for (let i = i0; i <= i1; i++) {
      const k = j * M + i,
        x = i * CELL - HALF,
        z = j * CELL - HALF,
        h = IH[k],
        n = fbm(x / 30 + p.a, z / 30, 3),
        n2 = noise(x / 8, z / 8 + p.b),
        sl = hyp(IH[k + 1] - IH[k - 1], IH[k + M] - IH[k - M]) / (2 * CELL),
        be = sstep(2.3, 1.2, h + n * 0.8),
        rk = sstep(0.75, 1.1, sl);
      o.copy(P_[0]).lerp(P_[1], clamp(0.4 + n * 1.3 + n2 * 0.25));
      if (p.k == 7) o.lerp(C(['#ffffff', '#c8f0e0', '#fff0a0'][((n2 + 1) * 1.5) | 0]), sstep(0.25, 0.4, Math.abs(n2)) * 0.5);
      o.lerp(P_[2], be).lerp(P_[3], rk);
      if (p.k == 4 && h > 14) o.lerp(C('#3a3038'), sstep(14, 20, h));
      if (h < 0) o.lerp(sea1.clone().lerp(sea2, clamp(-h / 11)), sstep(0.3, -1, h));
      const gr = h > 1.2 ? clamp((1 - be * 1.3) * (1 - rk * 1.5)) * D_.gr : 0,
        fl = gr * clamp(sstep(0, 0.3, noise(x / 20 + 40, z / 20)) + (p.k == 5 ? 1 : 0));
      col.set([o.r, o.g, o.b], k * 3);
      d.set([hf(h), hf(gr), hf(fl), 0], k * 4);
      c.set([...[o.r, o.g, o.b].map((v) => 255 * Math.sqrt(clamp(v))), 255], k * 4);
      const sh = clamp(0.95 + (h - IH[k - M - 1]) * 0.12, 0.6, 1.25);
      if (h < -0.2) o.set(h < -7 ? '#1f7fa8' : '#3fb0c0');
      I.data.set(
        [...[o.r, o.g, o.b].map((v) => 255 * Math.min(1, clamp(v) ** (1 / 2.2) * (h < 0 ? 1 : sh))), 255],
        ((j - i0) * W_ + i - i0) * 4,
      );
    }
  cx.putImageData(I, 0, 0);
  isMap = { cv, x: i0 * CELL - HALF, w: W_ * CELL };
  IDT.data.needsUpdate = IDT.col.needsUpdate = true;
  // 地面
  const pos = new Float32Array(W_ * W_ * 3),
    nor = new Float32Array(W_ * W_ * 3),
    cc = new Float32Array(W_ * W_ * 3),
    ix = [];
  for (let j = 0; j < W_; j++)
    for (let i = 0; i < W_; i++) {
      const k = (j + i0) * M + i + i0,
        q = j * W_ + i,
        u = IH[k - 1] - IH[k + 1],
        v = IH[k - M] - IH[k + M],
        l = hyp(u, 2 * CELL, v);
      pos.set([IX + (i + i0) * CELL - HALF, IH[k], (j + i0) * CELL - HALF], q * 3);
      nor.set([u / l, (2 * CELL) / l, v / l], q * 3);
      cc.set([col[k * 3], col[k * 3 + 1], col[k * 3 + 2]], q * 3);
      if (i < W_ - 1 && j < W_ - 1) ix.push(q, q + W_, q + 1, q + 1, q + W_, q + W_ + 1);
    }
  const G_ = new T.BufferGeometry();
  G_.setAttribute('position', new T.BufferAttribute(pos, 3));
  G_.setAttribute('normal', new T.BufferAttribute(nor, 3));
  G_.setAttribute('color', new T.BufferAttribute(cc, 3));
  G_.setIndex(ix);
  const m = new T.Mesh(G_, terrainG.children[0].material);
  m.receiveShadow = true;
  g.add(m);
  plantRitou(g);
  scene.add(g);
  spotIsle(g);
}
function isKeep(x, z, r = 3) {
  return (
    hyp(x, z - ISP.dz + 5) < 11 + r || (Math.abs(x) < 3 && z > ISP.dz - 20) || ISO.some((q) => hyp(q.x - x, q.z - z) < r + 2.5)
  );
}
function plantRitou(g) {
  const p = ISP,
    r = rng(p.s * 3 + 5),
    L = {},
    big = [],
    lit = [],
    y = (x, z) => islH(IX + x, z);
  // 島の めだつもの
  const add = (G, x, z, s, a, R, dy = 0, top) => {
    for (const q of G)
      (q.lit ? lit : big).push(
        q
          .scale(s, s, s)
          .rotateY(a)
          .translate(IX + x, y(x, z) + dy, z),
      );
    if (R) addCollider(IX + x, z, R * s, top);
  };
  let nb = 0;
  const BIG = { shroom: 20, volc: 14, flower: 26, star: 20, candy: 46, bamboo: 80, ruin: 18 }[p.D.big] || 0;
  for (let i = 0; i < 2200 && nb < BIG; i++) {
    const x = (r() - 0.5) * 190,
      z = (r() - 0.5) * 190,
      h = y(x, z);
    if (
      h < 1.7 ||
      slopeAt(IX + x, z) > 0.8 ||
      isKeep(x, z, 4) ||
      (p.D.big != 'bamboo' && L.b?.some((q) => hyp(q[0] - x, q[1] - z) < 7))
    )
      continue;
    (L.b ||= []).push([x, z]);
    nb++;
    const s = 0.8 + r() * 0.7,
      a = r() * TAU,
      q = nb % 4;
    if (p.D.big == 'shroom') {
      const c = ['#e85a4a', '#f0a84a', '#9a7ae0', '#5fb8c8'][q];
      add(
        [
          part(cyl(0.7, 1.05, 5, 14), { c: '#e8d8b8', t: '#fffaf0', p: [0, 2.4, 0] }),
          part(new T.SphereGeometry(3, 26, 10, 0, TAU, 0, Math.PI / 2), { c, t: tn(c, 0.3), p: [0, 4.7, 0], s: [1, 0.75, 1] }),
          part(new T.CylinderGeometry(3, 0.8, 0.6, 26), { c: '#fff0d8', p: [0, 4.42, 0] }),
          ...range(9).map((i_) =>
            part(sph(0.42, 9, 6), {
              c: '#fffaf0',
              p: [
                Math.cos(i_ * 2.4) * (1 + (i_ % 3) * 0.8),
                4.75 + Math.sqrt(Math.max(0, 9 - (1 + (i_ % 3) * 0.8) ** 2)) * 0.74,
                Math.sin(i_ * 2.4) * (1 + (i_ % 3) * 0.8),
              ],
              s: [1, 0.5, 1],
            }),
          ),
        ],
        x,
        z,
        s,
        a,
        1,
        -0.2,
      );
      platforms.push({ x: IX + x, z, y: h + 6.75 * s, r: 1.9 * s });
    } else if (p.D.big == 'volc')
      add(
        q
          ? range(5).map((i_) =>
              part(new T.CylinderGeometry(0.62, 0.7, 2 + ((i_ * 7) % 4) * 0.8, 6), {
                c: '#4a4048',
                t: '#8a7a80',
                p: [Math.cos(i_ * 1.257) * 0.9, 1, Math.sin(i_ * 1.257) * 0.9],
              }),
            )
          : [
              part(cone(2, 1.7, 12), { c: '#5a4a50', t: '#8a5a48', p: [0, 0.7, 0] }),
              litPart(cyl(0.5, 0.75, 0.3, 12), { c: '#ff7a2a', t: '#ffd84d', k: 1.6, p: [0, 1.5, 0] }),
            ],
        x,
        z,
        s,
        a,
        1.5,
        -0.1,
      );
    else if (p.D.big == 'flower') {
      const c = ['#ff7fa8', '#ffb84a', '#a88af0', '#ff6a5a'][q];
      add(
        [
          part(cyl(0.16, 0.24, 4.6, 8), { c: '#3f8a45', t: '#8fd070', p: [0, 2.3, 0] }),
          ...LR((e) =>
            part(sph(0.9, 10, 7), {
              c: '#4f9a4a',
              t: '#a8e078',
              p: [e * 0.85, 1.5 + e * 0.3, 0],
              s: [1.2, 0.16, 0.6],
              r: [0, 0, e * 0.5],
            }),
          ),
          ...range(8).map((e) =>
            part(sph(0.85, 11, 7), {
              c,
              t: tn(c, 0.4),
              p: [Math.cos(e * 0.785) * 1.15, 4.7, Math.sin(e * 0.785) * 1.15],
              s: [1.15, 0.2, 0.68],
              r: [0, -e * 0.785, 0.2],
            }),
          ),
          part(sph(0.72, 14, 9), { c: '#ffd34d', t: '#fff0a0', p: [0, 4.8, 0], s: [1, 0.6, 1] }),
        ],
        x,
        z,
        s,
        a,
        0.35,
      );
    } else if (p.D.big == 'star') {
      add(
        q < 3
          ? crystalP(
              ...[
                ['#7fa8ff', '#e0f0ff'],
                ['#b08af0', '#f0e0ff'],
                ['#5fd8e0', '#e0ffff'],
              ][q],
              5,
            )
          : [
              part(cyl(0.12, 0.2, 3.4, 8), { c: '#5a5a90', p: [0, 1.7, 0] }),
              litPart(star(0.95, 0.35), { c: '#ffe27a', t: '#fffbe0', k: 1.5, p: [0, 3.9, -0.15] }),
            ],
        x,
        z,
        s * (q < 3 ? 1.7 : 1),
        a,
        q < 3 ? 0.55 : 0.25,
      );
    } else if (p.D.big == 'candy') {
      const c = ['#ff6a9a', '#5fc8e8', '#ffb83a', '#9a7af0'][q];
      add(
        nb % 5 == 0
          ? [
              part(cyl(1.7, 1.7, 1, 26), { c: '#e8b878', t: '#f8dca8', p: [0, 0.5, 0] }),
              part(cyl(1.78, 1.72, 0.34, 26), { c, t: tn(c, 0.4), p: [0, 1.1, 0] }),
              part(cyl(1.3, 1.3, 0.8, 24), { c: '#fff0d8', p: [0, 1.6, 0] }),
              part(cyl(1.38, 1.3, 0.3, 24), { c: '#ffffff', p: [0, 2.05, 0] }),
              part(sph(0.42, 14, 10), { c: '#ff3a4a', t: '#ff8a8a', p: [0, 2.5, 0] }),
            ]
          : nb % 5 == 1
            ? range(12).map((i_) =>
                part(sph(0.36, 10, 7), {
                  c: i_ % 2 ? '#ffffff' : '#ff4a5a',
                  p: [
                    i_ < 8 ? 0 : (1 - Math.cos((i_ - 7) * 0.75)) * 0.9,
                    i_ < 8 ? i_ * 0.46 + 0.2 : 3.5 + Math.sin((i_ - 7) * 0.75) * 0.9,
                    0,
                  ],
                }),
              )
            : [
                part(cyl(0.12, 0.12, 3.6, 8), { c: '#ffffff', p: [0, 1.8, 0] }),
                ...range(26).map((i_) =>
                  part(sph(0.3, 9, 6), {
                    c: i_ % 4 < 2 ? c : '#ffffff',
                    p: [Math.cos(i_ * 0.5) * i_ * 0.052, 4.2 + Math.sin(i_ * 0.5) * i_ * 0.052, 0],
                    s: [1, 1, 0.7],
                  }),
                ),
              ],
        x,
        z,
        s * 1.6,
        a,
        nb % 5 == 0 ? 1.7 : 0.3,
        -0.05,
        nb % 5 == 0 ? y(x, z) + 2 * s : undefined,
      );
      if (nb % 5 == 0) platforms.push({ x: IX + x, z, y: h + 2.4 * s, r: 1.45 * s });
    } else if (p.D.big == 'bamboo') {
      const H = 7 + r() * 4;
      add(
        [
          ...range(6).map((i_) =>
            part(cyl(0.15, 0.17, H / 6 - 0.05, 8), { c: '#5fa04a', t: '#b8e080', p: [0, (i_ + 0.5) * (H / 6), 0] }),
          ),
          ...range(9).map((i_) =>
            part(cone(0.13, 1.2, 4), {
              c: '#4f9a4a',
              t: '#a8d868',
              p: [Math.cos(i_ * 2.4) * 0.6, H * (0.62 + (i_ % 4) * 0.12), Math.sin(i_ * 2.4) * 0.6],
              r: [Math.sin(i_ * 2.4) * 1.9, 0, -Math.cos(i_ * 2.4) * 1.9],
              s: [1, 1, 0.3],
            }),
          ),
        ],
        x,
        z,
        1,
        a,
        0.2,
      );
    } else
      add(
        q == 0
          ? [
              ...LR((e) => part(cyl(0.6, 0.72, 4.4, 10), { c: '#a89a80', t: '#dcd0b0', p: [e * 1.7, 2.2, 0] })).flat(),
              part(box(5, 0.8, 1.4), { c: '#a89a80', t: '#8fb070', p: [0, 4.7, 0] }),
            ]
          : q == 1
            ? [
                part(box(2, 2.6, 1.6), { c: '#8a8474', t: '#c0b898', p: [0, 1.3, 0] }),
                ...LR((e) => part(sph(0.24, 9, 7), { c: '#3a3a3a', p: [e * 0.45, 1.7, 0.78] })),
                part(box(0.9, 0.24, 0.2), { c: '#3a3a3a', p: [0, 0.9, 0.8] }),
                part(box(0.34, 0.8, 0.5), { c: '#a89a80', p: [0, 1.4, 0.9] }),
              ]
            : [
                part(cyl(0.55, 0.65, 1.4 + q, 10), { c: '#a89a80', t: '#d8ccb0', p: [0, 0.7 + q / 2, 0] }),
                part(cyl(0.6, 0.6, 1.9, 10), { c: '#a89a80', t: '#8fb070', p: [1.7, 0.4, 0.4], r: [Math.PI / 2, 0, 0.5] }),
              ],
        x,
        z,
        s,
        a,
        q == 0 ? 0 : 1,
        -0.1,
      );
  }
  if (big.length) {
    const m = new T.Mesh(merge(big), propMat);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  if (lit.length) g.add(new T.Mesh(merge(lit), M_('#ffffff', { v: 1, e: 0.4, ec: p.k == 4 ? '#ff7a2a' : '#8fa8ff' })));
  // 木や草: なかまごとに まとめて描く
  const B = {};
  for (let i = 0; i < 900; i++) {
    const x = (r() - 0.5) * 200,
      z = (r() - 0.5) * 200,
      h = y(x, z),
      q = r(),
      s = 0.75 + r() * 0.6;
    if (h < 0.5 || isKeep(x, z) || slopeAt(IX + x, z) > 0.85) continue;
    if (L.b?.some((e) => hyp(e[0] - x, e[1] - z) < 2.4)) continue;
    if (h < 1.5) {
      if (q < 0.1 && p.k != 2 && p.k != 4) (B.palm ||= []).push([x, z, h - 0.1, s * 1.1, r() * TAU]);
      else if (q > 0.95) (B[p.k == 1 ? 'drock' : 'rock'] ||= []).push([x, z, h, s * 0.6, r() * TAU]);
      continue;
    }
    if (q > 0.6) continue;
    let w = r();
    for (const [t, v, sc] of p.D.tr) {
      if ((w -= v) < 0) {
        (B[t] ||= []).push([x, z, h - 0.08, s * sc, r() * TAU]);
        break;
      }
    }
  }
  const mt = new T.Matrix4(),
    qn = new T.Quaternion(),
    up = V3(0, 1, 0),
    co = new T.Color();
  for (const t in B) {
    const G = PG[t],
      l = B[t],
      im = new T.InstancedMesh(G.g, G.glow ? glowMat : propMat, l.length);
    l.forEach((e, i) => {
      im.setMatrixAt(i, mt.compose(V3(IX + e[0], e[2], e[1]), qn.setFromAxisAngle(up, e[4]), V3(e[3], e[3], e[3])));
      const v = 0.9 + ((i * 37) % 25) / 100;
      im.setColorAt(i, co.setRGB(v, v * 1.02, v * 0.96));
      if (G.r) addCollider(IX + e[0], e[1], G.r * e[3], e[2] + (t.includes('rock') ? 0.7 * e[3] : 1e9));
    });
    im.castShadow = !!G.sh;
    im.receiveShadow = true;
    im.computeBoundingSphere();
    im.frustumCulled = true;
    g.add(im);
  }
  // さん橋
  const dk = pierP(PIERL),
    z0 = p.dz + PIERL - 2;
  const pm = new T.Mesh(merge(dk), propMat);
  pm.castShadow = pm.receiveShadow = true;
  pm.position.set(IX, 0.95, z0);
  pm.rotation.y = -Math.PI / 2;
  g.add(pm);
  platforms.push({ x: IX, z: z0, y: 1.32, w: 1.75, d: PIERL, a: 0 });
}
const pierP = (l) => [
  ...range(Math.round(l * 2)).map((i) =>
    part(box(0.92, 0.14, 3.4), { c: i % 2 ? '#c89a68' : '#b8885a', t: '#e8c898', p: [i - l + 0.5, 0.3, 0] }),
  ),
  ...range(5)
    .flatMap((i) =>
      LR((s) => [
        part(cyl(0.16, 0.2, 6, 8), { c: '#8a6242', p: [(i / 4) * (l * 2 - 1.4) - l + 0.7, -1.9, s * 1.6] }),
        part(sph(0.2, 9, 7), { c: '#ffffff', p: [(i / 4) * (l * 2 - 1.4) - l + 0.7, 1.15, s * 1.6] }),
      ]),
    )
    .flat(),
  ...LR((s) => part(cyl(0.05, 0.05, l * 2 - 1.4, 6), { c: '#f4e8d0', p: [0, 0.95, s * 1.6], r: [0, 0, Math.PI / 2] })),
];
// ---- 島で 見つかるもの ----
const chestG = (gold) => [
  part(box(1.5, 0.85, 1.05), { c: gold ? '#e8a820' : '#8a5a38', t: gold ? '#ffe07a' : '#b87a4a', p: [0, 0.42, 0] }),
  part(cyl(0.53, 0.53, 1.5, 16), {
    c: gold ? '#ffc83a' : '#9a6640',
    t: gold ? '#fff0a0' : '#c88a58',
    p: [0, 0.86, 0],
    r: [0, 0, Math.PI / 2],
  }),
  ...[-0.55, 0, 0.55].map((x) =>
    part(tor(0.55, 0.06, 6, 16, Math.PI), { c: gold ? '#ffffff' : '#ffd34d', p: [x, 0.86, 0], r: [0, Math.PI / 2, 0] }),
  ),
  part(box(0.32, 0.36, 0.12), { c: gold ? '#ff6a8a' : '#ffd34d', p: [0, 0.78, 0.55] }),
];
const CASTN = [
  [
    'ふねを こわした パンダ',
    { c: '#fdfdfd', y: '#ffffff', ear: 'round', et: '#3a3a44', ac: '#3a3a44', fc: '#3a3a44', scarf: '#5fb8e8' },
  ],
  ['まいごの うさぎ', { c: '#f8d8e0', y: '#ffffff', ear: 'rabbit', scarf: '#ffb84a' }],
  ['のんきな カエル', { c: '#7fc85a', y: '#e8f8c0', ear: 'frog', hat: '#f0d080' }],
  ['ぼうけんか ねこ', { c: '#f0a860', y: '#fff0d8', ear: 'tri', scarf: '#c8485a', tail: 'puff' }],
];
const PARTN = ['らしんばん', 'ほばしら', 'おうぎの ほ'],
  partG = [
    () => [
      part(cyl(0.4, 0.4, 0.14, 20), { c: '#ffd34d', p: [0, 0.5, 0], r: [Math.PI / 2 - 0.3, 0, 0] }),
      part(cyl(0.32, 0.32, 0.16, 20), { c: '#ffffff', p: [0, 0.5, 0.01], r: [Math.PI / 2 - 0.3, 0, 0] }),
      part(cone(0.07, 0.5, 5), { c: '#ff4a5a', p: [0, 0.52, 0.1], r: [0, 0, 0.5] }),
    ],
    () => [
      part(cyl(0.1, 0.13, 2.2, 9), { c: '#a8744a', t: '#d8a870', p: [0, 0.6, 0], r: [0, 0, 1.1] }),
      part(tor(0.16, 0.05, 6, 14), { c: '#f4e8d0', p: [0.3, 0.75, 0], r: [0, Math.PI / 2, 0] }),
    ],
    () => [
      part(new T.CylinderGeometry(1, 1, 0.05, 14, 1, false, 0, 1.6), {
        c: '#ff8a7a',
        t: '#fff0e0',
        p: [-0.3, 0.3, 0],
        r: [Math.PI / 2 - 0.4, 0, 0],
      }),
    ],
  ];
function isPlace(r, L, lo, hi, gap) {
  for (let i = 0; i < 3000; i++) {
    const x = (r() - 0.5) * 185,
      z = (r() - 0.5) * 185,
      h = islH(IX + x, z);
    if (h < lo || h > hi || slopeAt(IX + x, z) > 0.6 || hyp(x, z - ISP.dz + 5) < 13) continue;
    if (L.some((q) => hyp(q.x - x, q.z - z) < gap)) continue;
    const hx = Math.floor((IX + x) / 8) + 200,
      hz = Math.floor(z / 8) + 200;
    let ok = 1;
    for (let p = -1; p < 2; p++)
      for (let q = -1; q < 2; q++)
        for (const c of HASH.get((hx + p) * 1000 + hz + q) || []) if (hyp(c.x - IX - x, c.z - z) < c.r + 1.4) ok = 0;
    if (ok) return { x, z };
  }
  return null;
}
function spotIsle(g) {
  const p = ISP,
    r = rng(p.s * 11 + 3),
    L = [],
    add = (t, G, lo = 1.6, hi = 40, gap = 15, o = {}) => {
      const q = isPlace(r, L, lo, hi, gap) || isPlace(r, L, 1, 60, 5);
      if (!q) return;
      const i = L.length,
        e = { t, i, ...q, ...o };
      L.push(e);
      if ((S.ks.is.x >> i) & 1) return void (e.dn = 1);
      e.y = islH(IX + e.x, e.z);
      if (G) {
        e.m = new T.Mesh(merge(G), propMat);
        e.m.castShadow = true;
        e.m.position.set(IX + e.x, e.y, e.z);
        e.m.rotation.y = r() * TAU;
        scene.add(e.m);
        g.userData.x = 1;
      }
    };
  const n = 2 + (r() < 0.45 ? 1 : 0),
    gold = r() < 0.13;
  add('chest', chestG(gold), 2.4, 60, 18, { gold, sv: 1 });
  for (let i = 1; i < n; i++) add('chest', chestG(0), 1.6, 40, 18);
  for (let i = 0; i < 2; i++) add('dig', null, 1.8, 30, 14);
  const fc = CROPS[p.D.f] || CROPS.suika;
  for (let i = 0; i < 3; i++)
    add(
      'fruit',
      [
        part(cyl(0.26, 0.42, 3.2, 10), { c: '#8a5f44', t: '#b88a64', p: [0, 1.6, 0] }),
        ...range(6).map((q) =>
          part(sph(1.15, 12, 9), {
            c: '#4f9a4a',
            t: '#b8e080',
            p: [Math.cos(q * 1.257) * (q < 5 ? 1 : 0), 3.7 + (q == 5 ? 0.7 : 0), Math.sin(q * 1.257) * (q < 5 ? 1 : 0)],
          }),
        ),
        ...range(7).map((q) =>
          part(sph(0.27, 11, 8), {
            c: fc[4],
            t: tn(fc[4], 0.4),
            k: 1.1,
            p: [Math.cos(q * 0.9) * 1.65, 3.05 + (q % 3) * 0.42, Math.sin(q * 0.9) * 1.65],
          }),
        ),
      ],
      1.8,
      30,
      12,
    );
  for (let i = 0; i < 3; i++)
    add(
      'ore',
      [
        part(new T.DodecahedronGeometry(1.05), { c: '#7a7484', t: '#b8b0c0', p: [0, 0.6, 0], s: [1.15, 0.85, 1] }),
        ...range(6).map((q) =>
          part(cone(0.15, 0.55, 6), {
            c: ['#5fd8f0', '#ffb84a', '#c88af0'][i],
            t: '#ffffff',
            k: 1.35,
            p: [Math.cos(q * 1.05) * 0.8, 0.95 + (q % 2) * 0.3, Math.sin(q * 1.05) * 0.8],
            r: [Math.sin(q * 1.05) * 0.8, 0, -Math.cos(q * 1.05) * 0.8],
          }),
        ),
      ],
      1.6,
      60,
      12,
    );
  add(
    'bottle',
    [
      part(cyl(0.2, 0.2, 0.7, 14), { c: '#8fe0d0', t: '#e0fff8', p: [0, 0.22, 0], r: [0, 0, 1.45] }),
      part(cyl(0.08, 0.14, 0.28, 10), { c: '#8fe0d0', p: [0.46, 0.3, 0], r: [0, 0, -1.5] }),
      part(cyl(0.09, 0.09, 0.14, 8), { c: '#b8845a', p: [0.62, 0.31, 0], r: [0, 0, 1.5] }),
      part(cyl(0.1, 0.1, 0.42, 10), { c: '#fff6e0', k: 1.1, p: [0, 0.22, 0], r: [0, 0, 1.45] }),
    ],
    0.5,
    1.5,
    8,
  );
  // 遭難した だれか
  const cast = r() < 0.6;
  if (cast) {
    const w = (r() * CASTN.length) | 0;
    add('cast', null, 1.7, 12, 12, { w });
    const e = L[L.length - 1];
    if (e?.t == 'cast' && !e.dn) {
      e.m = critter(CASTN[w][1]);
      e.m.position.set(IX + e.x, e.y, e.z);
      scene.add(e.m);
      for (let i = 0; i < 3; i++) add('part', partG[i](), 1.6, 40, 16, { p: i });
    }
  }
  for (const e of L) {
    if (e.t == 'fruit' && e.m) addCollider(IX + e.x, e.z, 0.45);
    if ((e.t == 'ore' || e.t == 'chest') && e.m) e.c = addCollider(IX + e.x, e.z, e.t == 'ore' ? 1.1 : 0.7, e.y + 1.6);
    if (e.t == 'dig' && !e.dn) e.m = crackMesh(V3(IX + e.x, e.y, e.z));
    if (e.m) g.attach?.(e.m);
  }
  ISO = L;
}
const isTook = (e) => {
  e.dn = 1;
  S.ks.is.x |= 1 << e.i;
};
function isDrop(e) {
  if (e.m) e.m.removeFromParent(), e.m.traverse((q) => q.geometry?.dispose()), (e.m = null);
  if (e.c) e.c.r = -99;
}
const SOUV = (k) => 'isl_' + k;
function isOpen(e) {
  isTook(e);
  Snd.play('win');
  P.dance = 1.6;
  const at = V3(IX + e.x, e.y + 1, e.z);
  puff(at, 50, ['#ffe27a', '#fff', '#ff9cc0'], { s: 5, vy: 6 });
  let n = [];
  const k = S.ks.is.k,
    o = 's' + k;
  if (e.sv && (!S.ks.is.o[o] || Math.random() < 0.3)) {
    S.ks.is.o[o] = 1;
    giveFurn(SOUV(k));
    n.push(`おみやげ「${FURN[SOUV(k)][0]}」`);
  } else if (Math.random() < 0.3) S.ks.tk++, n.push('船の きっぷ');
  else if (!fqFull() && Math.random() < 0.4) S.ks.fq++, n.push('なぞの 化石');
  const p = (e.gold ? 1500 : 150) + ((Math.random() * 8) | 0) * 50;
  S.pearls += p;
  n.push(`しんじゅ ${p}`);
  const lr = Math.random() < 0.3 && luLearn();
  if (lr) n.push(lr);
  toast(`${e.gold ? '黄金の ' : ''}宝箱から、${n.join('と ')}が 出てきた！`);
  isDrop(e);
  isDone();
  hud();
  save(1);
}
function isFruit(e) {
  isTook(e);
  const k = CROPS[ISP.D.f] ? ISP.D.f : 'suika';
  S.bag[k] = Math.min(99, have(k) + 3);
  Snd.play('got');
  puff(V3(IX + e.x, e.y + 3.4, e.z), 30, ['#8fd070', CROPS[k][4], '#fff'], { s: 3, vy: 1, g: 9 });
  toast(`${CROPS[k][0]}を 3こ とった！`);
  kz('crop', 3);
  isDone();
  save(1);
}
function isOre(e) {
  isTook(e);
  const M_1 = ISP.D.m.map((q) => q.replace('X', '')).filter((q) => MAT[q]);
  [0, 160, 320].forEach((w) =>
    setTimeout(
      () => (
        Snd.note(900 + w, 0, 0.12, 0.1, 'triangle', 500),
        puff(V3(IX + e.x, e.y + 1, e.z), 12, ['#fff', '#b8b0c0'], { s: 4, vy: 4, g: 10 })
      ),
      w,
    ),
  );
  setTimeout(() => {
    for (const q of M_1) addMat(q, 4), matSay(q, 4);
    if (Math.random() < 0.35) addMat('houseki', 1), matSay('houseki', 1);
    isDrop(e);
    isDone();
    save(1);
  }, 420);
}
const BOTL = [
  '『この島は、つぎに来たら もう ない。だから、いまを たのしんで』',
  '『地図に ない島ほど、よい島だ。——船長 ナギ』',
  '『ひとりで 食べる ココナッツは、はんぶん しか おいしくない』',
  '『石を けったら、こはくが 出た。石には あやまった』',
  '『星の 数だけ、島がある。と、カモメが 言っていた』',
];
function isBottle(e) {
  isTook(e);
  isDrop(e);
  Snd.play('got');
  const t = Math.random() < 0.35;
  const lr = !t && Math.random() < 0.6 && luLearn();
  if (t) S.ks.tk++;
  else if (!lr) S.pearls += 120;
  say(
    'ながれついた びん',
    [
      'びんの中に、手紙が 入っていた。',
      BOTL[(Math.random() * BOTL.length) | 0],
      lr ? `（${lr}も 入っていた！）` : t ? '（「船の きっぷ」も 入っていた！）' : '（しんじゅ 120も 入っていた！）',
    ],
    () => (hud(), isDone(), save(1)),
  );
}
function isCast(e) {
  const L = ISO.filter((q) => q.t == 'part'),
    n = L.filter((q) => q.dn).length,
    w = CASTN[e.w][0];
  if (n < 3)
    return say(
      w,
      ['たすけて〜！ 船が こわれちゃったんだ。', `${PARTN.join('、')}が、島の どこかに おちているはず……。（${n} / 3）`],
      null,
    );
  isTook(e);
  S.pearls += 500;
  S.ks.st += 2;
  Snd.play('win');
  P.dance = 2;
  say(
    w,
    [
      'わあ、ぜんぶ 見つけてくれたの！？ これで おうちに 帰れるよ！',
      'おれいに、しんじゅ 500と、スタンプ 2こ。……この島の 思い出も、いっしょに どうぞ！',
    ],
    () => {
      if (!S.ks.is.o['s' + S.ks.is.k])
        (S.ks.is.o['s' + S.ks.is.k] = 1),
          giveFurn(SOUV(S.ks.is.k)),
          toast(`おみやげ「${FURN[SOUV(S.ks.is.k)][0]}」も もらった！`);
      puff(V3(IX + e.x, e.y + 1, e.z), 60, ['#8fe8ff', '#fff', '#ffe27a'], { s: 5, vy: 5 });
      isDrop(e);
      hud();
      save(1);
    },
  );
}
function isDone() {
  const L = ISO.filter((q) => q.t != 'cast' && q.t != 'part');
  if (L.every((q) => q.dn) && !G.isAll) {
    G.isAll = 1;
    S.ks.st += 2;
    setTimeout(() => (Snd.play('win'), toast('この島の たからものを ぜんぶ 見つけた！ スタンプ +2')), 1600);
  }
}
// ---- 船 ----
let shipM = null,
  shipB = 0,
  sailor = null,
  dockM = null;
const DKH = [216, 410],
  DKA = 0.3927, // 海の方向
  shipP = () => {
    const L = [];
    const hull = new T.Shape();
    hull.moveTo(-10, -2.6);
    hull.lineTo(7, -2.6);
    hull.quadraticCurveTo(11.5, -2.2, 13.5, 0);
    hull.quadraticCurveTo(11.5, 2.2, 7, 2.6);
    hull.lineTo(-10, 2.6);
    hull.quadraticCurveTo(-11.6, 0, -10, -2.6);
    const ex = (d, s) =>
      new T.ExtrudeGeometry(hull, { depth: d, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2).scale(s, 1, s);
    L.push(
      part(ex(1.5, 0.94), { c: '#c83a4a', p: [0, -1.4, 0] }),
      part(ex(1.7, 1), { c: '#2a4a9a', t: '#3f6ac8', p: [0, 0.1, 0] }),
      part(ex(0.35, 1.03), { c: '#ffffff', p: [0, 1.8, 0] }),
      part(ex(0.08, 0.97), { c: '#e8c898', p: [0, 2.12, 0] }),
    );
    L.push(
      part(box(13, 2, 4), { c: '#f4f8ff', t: '#ffffff', p: [-1.6, 3.2, 0] }),
      part(box(13.4, 0.2, 4.6), { c: '#5fb8e8', p: [-1.6, 4.25, 0] }),
      part(box(9, 1.8, 3.4), { c: '#f4f8ff', t: '#ffffff', p: [-1.4, 5.2, 0] }),
      part(box(9.4, 0.2, 4), { c: '#5fb8e8', p: [-1.4, 6.15, 0] }),
      part(box(2.6, 1.6, 3), { c: '#ffffff', p: [2, 7, 0] }),
      part(box(0.3, 0.8, 2.6), { c: '#3a5a8a', p: [3.25, 7.2, 0] }),
      part(box(3.1, 0.18, 3.4), { c: '#ff8a7a', p: [2, 7.9, 0] }),
    );
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++)
        L.push(
          part(cyl(0.34, 0.34, 0.1, 14), { c: '#ffe8a8', k: 1.15, p: [i * 1.4 - 7.2, 3.3, s * 2.02], r: [Math.PI / 2, 0, 0] }),
        );
      for (let i = 0; i < 6; i++)
        L.push(part(box(0.9, 0.8, 0.1), { c: '#7fc8f0', t: '#e0f8ff', p: [i * 1.4 - 4.9, 5.3, s * 1.72] }));
      for (let i = 0; i < 8; i++)
        L.push(
          part(cyl(0.05, 0.05, 0.75, 5), {
            c: '#ffffff',
            p: [i * 1.2 + 4.6 - (i > 5 ? 0.3 : 0), 2.5, s * (i < 3 ? 2.5 : 2.5 - (i - 2) * 0.42)],
          }),
        );
      L.push(part(tor(0.42, 0.13, 8, 20), { c: '#ff6a5a', t: '#ffffff', p: [6.2, 3.1, s * 1.7] }));
    }
    for (const x of [-3.6, -1])
      L.push(
        part(cyl(0.72, 0.82, 2.6, 18), { c: '#ff5a5a', t: '#ff8a7a', p: [x, 7.4, 0], r: [0, 0, 0.12] }),
        part(cyl(0.76, 0.76, 0.5, 18), { c: '#ffffff', p: [x - 0.06, 8, 0], r: [0, 0, 0.12] }),
        part(cyl(0.74, 0.74, 0.4, 18), { c: '#2a3a6a', p: [x - 0.14, 8.7, 0], r: [0, 0, 0.12] }),
      );
    L.push(
      part(cyl(0.07, 0.09, 4, 7), { c: '#ffffff', p: [6, 4.2, 0] }),
      ...range(9).map((i) =>
        part(cone(0.24, 0.42, 3), {
          c: ['#ff6a7a', '#ffd34d', '#5fc8e8', '#8fd070'][i % 4],
          p: [6 - i * 0.55, 6.1 + i * 0.22, 0],
          r: [Math.PI, 0, 0],
          s: [1, 1, 0.3],
        }),
      ),
      part(star(0.62, 0.12), { c: '#ffe27a', k: 1.2, p: [9.4, 1.2, 1.55], r: [0, 0.75, 0] }),
    );
    return L;
  };
const shipAt = () => {
  // とまっている場所と むき
  if (isOn() && ISP) return [V3(IX + 5.4, -0.1, ISP.dz + PIERL * 2 - 3), -Math.PI / 2];
  const l = 21;
  return [V3(DKH[0] + Math.cos(DKA) * l - Math.sin(DKA) * 5.6, -0.1, DKH[1] + Math.sin(DKA) * l + Math.cos(DKA) * 5.6), -DKA];
};
function buildDock() {
  shipB = 1;
  const l = 10,
    c = Math.cos(DKA),
    s = Math.sin(DKA),
    m = prop(pierP(l), DKH[0] + c * (l + 1), 0.95, DKH[1] + s * (l + 1), -DKA, 1, null, 420);
  m.castShadow = true;
  platforms.push({ x: DKH[0] + c * (l + 1), z: DKH[1] + s * (l + 1), y: 1.32, w: l, d: 1.75, a: -DKA });
  shipM = new T.Mesh(merge(shipP()), propMat);
  shipM.castShadow = true;
  scene.add(shipM);
}
KEEP.push({ x: DKH[0], z: DKH[1], r: 12 });
WAYS.push(['ふなつきば', DKH[0] - 8, DKH[1] - 9, 1]);
Object.assign(NPCS, {
  nagi: {
    n: '船長の ナギ',
    at: [DKH[0] - 3.4, DKH[1] + 1.8],
    u: 1,
    look: { c: '#ffffff', y: '#ffffff', ear: 'none', beak: 1, scarf: '#2a4a9a', hat: '#ffffff' },
    idle: [''],
    act: () => captain(0),
  },
});
const isFree = () => S.ks.is.d != townDay();
function captain(there) {
  const n = '船長の ナギ',
    K = S.ks.is;
  if (there) {
    const L = ISO.filter((q) => !q.dn && q.t != 'part' && q.t != 'cast').length;
    return say(
      n,
      [
        L
          ? `この島には、まだ ${L}この たからものが ねむっている においが するぞ。`
          : '見つけるものは、ぜんぶ 見つけたようだな。みごとだ！',
        'さくらの島へ 帰るか？ この島とは、ここで お別れになるぞ。',
      ],
      [
        ['帰る', () => sail('home')],
        ['もうすこし いる', 0],
      ],
    );
  }
  const ok = isFree() || S.ks.tk > 0;
  say(
    n,
    [
      K.n
        ? 'よう、また 来たな！ きょうの 海は、どんな島を 見せてくれるかな。'
        : 'わしは ナギ。この船で、だれも知らない 離島へ つれていってやろう！',
      K.n
        ? `いままでに 行ったのは ${K.n}回。会った島は ${Object.keys(K.g).length} / ${ISL.length}しゅるいだ。`
        : '行くたびに、ちがう島に つく。なにが あるかは、わしにも わからん！',
      isFree() ? 'きょうの 1回目は、ただで のせてやるぞ。' : `つぎは きっぷが 1まい いる。（いま ${S.ks.tk}まい）`,
    ],
    [
      ...(ok ? [['しゅっこうする！', () => sail('isle')]] : []),
      ...(!ok && S.pearls >= 400
        ? [['きっぷを 買う（しんじゅ 400）', () => ((S.pearls -= 400), S.ks.tk++, Snd.play('got'), hud(), captain(0))]]
        : []),
      ['しまの きろく', () => openPanel('isl')],
      ['またね', 0],
    ],
  );
}
function sail(to) {
  if (P.mt) mountOff(1);
  if (G.mini) G.mini.end();
  const go = to == 'isle',
    K = S.ks.is;
  if (go) {
    if (isFree()) K.d = townDay();
    else if (S.ks.tk > 0) S.ks.tk--;
    else return;
  }
  const [a, ra] = shipAt(),
    dir = V3(Math.cos(-ra), 0, -Math.sin(-ra)),
    from = P.pos.clone();
  dir.set(Math.cos(ra), 0, -Math.sin(ra));
  let T0 = 0,
    mid = 0,
    b = null,
    rb = 0,
    n7 = 0;
  const deck = (t) => {
    // うぱは 船首の デッキに
    const y = 2.25 + Math.sin(t * 1.3) * 0.16,
      c = Math.cos(shipM.rotation.y),
      s = Math.sin(shipM.rotation.y);
    P.pos.set(shipM.position.x + 8.2 * c, shipM.position.y + y, shipM.position.z - 8.2 * s);
    P.vel.set(0, 0, 0);
    P.swim = false;
    P.ground = true;
    P.yaw = shipM.rotation.y + Math.PI / 2;
    hero.g.position.copy(P.pos);
    hero.g.rotation.y = P.yaw;
    U.hero.value.copy(P.pos);
    hero.animate(G.dt || 0.016, { speed: 0, dance: Math.sin(t * 0.7) > 0.6 });
  };
  Snd.note(110, 0, 1.6, 0.16, 'sawtooth', 104);
  Snd.note(138, 0.05, 1.6, 0.1, 'sawtooth', 131);
  document.body.classList.add('sky6');
  $('#prompt').hidden = true;
  P.ride = { from, tw: (dt, t) => deck(t), ship: 1 };
  const wake = () => {
    const c = Math.cos(shipM.rotation.y),
      s = Math.sin(shipM.rotation.y),
      p = shipM.position;
    for (const q of [-1, 1])
      puff(V3(p.x + c * 11 + s * q * 2, 0.3, p.z - s * 11 + c * q * 2), 1, ['#ffffff', '#d8f4ff'], {
        s: 1.6,
        vy: 1.6,
        g: 4,
        l: 0.9,
        sz: 0.5,
      });
    puff(V3(p.x - c * 11, 0.2, p.z + s * 11), 1, ['#ffffff', '#d8f4ff'], { s: 1.2, vy: 0.8, g: 1, l: 1.6, sz: 0.7 });
    if (Math.random() < 0.3)
      puff(V3(p.x - c * 2.4, 9.5, p.z + s * 2.4), 1, ['#ffffff', '#e0e4f0'], { s: 0.5, vy: 1.6, g: -0.1, l: 2.4, sz: 0.9 });
  };
  capt(go ? 'しゅっこう！' : 'さくらの島へ、よーそろー！');
  G.sky6 = {
    cam(dt) {
      T0 += dt;
      const t = T0;
      if (Math.random() < 0.8) wake();
      if (!mid) {
        const e = t * t * 0.62;
        shipM.position.set(a.x + dir.x * e, a.y + Math.sin(t * 1.3) * 0.12, a.z + dir.z * e);
        shipM.rotation.set(Math.sin(t * 0.9) * 0.015, ra, Math.sin(t * 1.1) * 0.012);
        const w = V3(-dir.z, 0, dir.x);
        cam.position.set(a.x + dir.x * (e * 0.72 + 9) + w.x * -26, 9 + t * 1.2, a.z + dir.z * (e * 0.72 + 9) + w.z * -26);
        cam.lookAt(shipM.position.x, 3.5, shipM.position.z);
        fade(sstep(5, 5.8, t));
        if (t > 5.9) {
          mid = 1;
          if (go) {
            // あたらしい島
            const L = ISL.map((_, i) => i).filter((i) => i != K.k || !K.n),
              nw = L.filter((i) => !K.g[i]),
              pick = nw.length && Math.random() < 0.62 ? nw : L;
            K.k = G.isK ?? pick[(Math.random() * pick.length) | 0];
            K.s = 1 + ((Math.random() * 99999) | 0);
            K.x = 0;
            K.n++;
            n7 = !K.g[K.k];
            K.g[K.k] = 1;
            G.isAll = 0;
            buildIsle();
            isAir();
            b = V3(IX + 5.4, -0.1, ISP.dz + PIERL * 2 - 3);
            rb = -Math.PI / 2;
          } else {
            const l = 21;
            b = V3(DKH[0] + Math.cos(DKA) * l - Math.sin(DKA) * 5.6, -0.1, DKH[1] + Math.sin(DKA) * l + Math.cos(DKA) * 5.6);
            rb = -DKA;
            shipM.position.copy(b);
            P.pos.copy(b); // さきに もどってから 島を かたづける
            isLeave();
          }
          Snd.play('bell');
          capt(go ? ISP.n : 'さくらの島');
        }
        return;
      }
      const u = clamp((t - 5.9) / 7),
        e = (1 - u) ** 2.2 * 92,
        r_ = rb + Math.PI, // 岸へ むかって はいってくる
        d = V3(Math.cos(r_), 0, -Math.sin(r_));
      shipM.position.set(b.x - d.x * e, b.y + Math.sin(t * 1.3) * 0.12, b.z - d.z * e);
      shipM.rotation.set(Math.sin(t * 0.9) * 0.012, r_, 0);
      const q = shipM.position,
        w = V3(-d.z, 0, d.x);
      cam.position.set(
        q.x - d.x * lerp(27, 15, u) + w.x * lerp(9, 20, u),
        lerp(7.5, 12, u),
        q.z - d.z * lerp(27, 15, u) + w.z * lerp(9, 20, u),
      );
      cam.lookAt(q.x + d.x * 22, lerp(5, 2, u), q.z + d.z * 22);
      fade(1 - sstep(6, 6.9, t));
      if (t > 13.3) {
        G.sky6 = null;
        document.body.classList.remove('sky6');
        capt('');
        fade(0);
        P.ride = null;
        if (go) P.pos.set(IX, 1.5, ISP.dz + PIERL + 2), (P.yaw = Math.PI);
        else P.pos.set(DKH[0] + Math.cos(DKA) * 11, 1.5, DKH[1] + Math.sin(DKA) * 11), (P.yaw = -Math.PI / 2 - DKA);
        P.vel.set(0, 0, 0);
        Cam.yaw = P.yaw + Math.PI;
        Cam.pitch = 0.2;
        P.biome = biomeAt(P.pos.x, P.pos.z);
        petSnap();
        if (P2.on) p2snap();
        $('#hud').hidden = false;
        stepCam(0, 1);
        hud();
        save(1);
        Snd.play('win');
        if (go) {
          toast(`「${ISP.n}」に ついた！（${ISF[ISP.fm]}の 形・${['晴れ', 'くもり', ISP.D.se == 3 ? '雪' : '雨'][ISP.w]}）`);
          if (n7) setTimeout(() => toast(`はじめての しゅるいの島！（${Object.keys(K.g).length} / ${ISL.length}）`), 2200);
          setTimeout(() => toast('宝箱、くだもの、光る岩、ひびわれを さがしてみよう'), 4400);
          if (Object.keys(K.g).length == ISL.length) giveItem('k_cap');
        } else toast('さくらの島に 帰ってきた！');
      }
    },
  };
}
// 島の 天気と 時こく
function isAir() {
  G.isw = ISP.w;
  G.iseason = ISP.D.se;
  if (ISP.D.nt) S.time = 0.68;
  else if (U.night.value > 0.5) S.time = 0.12;
}
function isLeave() {
  G.isw = G.iseason = null;
  mapI = null;
  for (const e of ISO) isDrop(e);
  dropIsle();
  if (sailor) sailor.visible = false;
}
function stepRitou(dt, t) {
  if (!G.playing || !S.ks) return;
  if (!shipB) buildDock();
  const k = isOn();
  if (k && !P.ride?.ship) {
    if (!DG.isle) buildIsle();
    if (G.isw == null) isAir();
  } else if (!k && G.isw != null && !P.ride?.ship) isLeave();
  if (!P.ride?.ship) {
    const [a, r] = shipAt();
    shipM.position.set(a.x, a.y + Math.sin(t * 1.2) * 0.14, a.z);
    shipM.rotation.set(Math.sin(t * 0.8) * 0.014, r, Math.sin(t) * 0.01);
    shipM.visible =
      !(P.fish?.st == 'land' && P.fish.len > 5) && (k || (!dimOf(P.pos.x) && hyp(P.pos.x - a.x, P.pos.z - a.z) < 480));
  } else shipM.visible = true;
  if (!k || !ISP) return;
  // 島の 船長
  if (!sailor) {
    sailor = critter(NPCS.nagi.look);
    scene.add(sailor);
  }
  sailor.visible = true;
  sailor.position.set(IX - 1, 1.32 + Math.abs(Math.sin(t * 2.4)) * 0.04, ISP.dz + PIERL + 4);
  sailor.rotation.y = Math.atan2(P.pos.x - sailor.position.x, P.pos.z - sailor.position.z);
  for (const e of ISO) {
    if (e.dn || !e.m) continue;
    const d = hyp(IX + e.x - P.pos.x, e.z - P.pos.z);
    if (e.t == 'part' && d < 1.9 && Math.abs(e.y - P.pos.y) < 3) {
      isTook(e);
      isDrop(e);
      Snd.play('got');
      const n = ISO.filter((q) => q.t == 'part' && q.dn).length;
      toast(`「${PARTN[e.p]}」を 見つけた！（${n} / 3）${n == 3 ? ' こまっていた子に とどけよう' : ''}`);
      save(1);
      continue;
    }
    if (e.t == 'part') e.m.rotation.y = t * 0.8;
    if (e.t == 'cast')
      (e.m.rotation.y = Math.atan2(P.pos.x - IX - e.x, P.pos.z - e.z)),
        (e.m.position.y = e.y + Math.abs(Math.sin(t * 5)) * (d > 8 ? 0.35 : 0.04));
    if (d < 75 && Math.random() < dt * (e.gold ? 5 : 1.7))
      puff(
        V3(IX + e.x + (Math.random() - 0.5) * 1.4, e.y + 1 + Math.random(), e.z + (Math.random() - 0.5) * 1.4),
        1,
        e.gold ? ['#ffd34d', '#fff6c0'] : ['#ffffff', '#fff0b0'],
        { s: 0.25, vy: 1, g: -0.1, l: 1.5, sz: 0.2, sh: 2 },
      );
  }
}
function ritouNear(c, D) {
  if (!isOn() || !ISP || G.dig) return;
  if (sailor?.visible)
    c(D(sailor.position.x, sailor.position.y, sailor.position.z) - 0.2, '船長の ナギと 話す', () => captain(1));
  for (const e of ISO) {
    if (e.dn || !e.m) continue;
    const d = D(IX + e.x, e.y, e.z);
    if (e.t == 'chest') c(d - 0.7, '宝箱を あける', () => isOpen(e));
    if (e.t == 'fruit') c(d - 0.5, 'くだものを とる', () => isFruit(e));
    if (e.t == 'ore') c(d - 1, '光る岩を コンコンする', () => isOre(e));
    if (e.t == 'bottle') c(d, 'びんを ひろう', () => isBottle(e));
    if (e.t == 'dig') c(d, 'ひびわれを ほる', () => crkDig(e.m, () => (isTook(e), (e.m = null), isDone())));
    if (e.t == 'cast') c(d - 0.2, `${CASTN[e.w][0]}と 話す`, () => isCast(e));
  }
}
MORE.isl = (b) => {
  const K = S.ks.is;
  b.innerHTML = `<h2>しまの きろく <small>${Object.keys(K.g).length} / ${ISL.length}</small></h2><p>${K.n}回 船旅に 出ました。きっぷ <b>${S.ks.tk}</b>まい（1日 1回は、ただで のれます）。</p><div class="grid">${ISL.map(
    (d, i) => {
      const g = K.g[i],
        o = K.o['s' + i];
      return `<div class="it bk ${g ? '' : 'no'}">${o ? `<canvas data-u="${SOUV(i)}" width="160" height="160"></canvas>` : `<i class="kx">${g ? '🏝' : '？'}</i>`}<b>${g ? d.n : '？？？'}</b><small>${o ? FURN[SOUV(i)][0] : g ? 'おみやげは まだ' : 'まだ 行っていない'}</small></div>`;
    },
  ).join('')}</div>`;
  thumbQ = [...b.querySelectorAll('[data-u]')];
};
GUIDE.push(
  [
    'たび',
    'クルーズ船で 離島へ',
    '行くたびに ちがう島。1日 1回は ただ',
    null,
    () => V3(DKH[0] - 3.4, height(...DKH), DKH[1] + 1.8),
  ],
  ['たび', 'しまの きろく', '会った島と おみやげ', null, () => () => openPanel('isl')],
);
// ---- おみやげ ----
const iF = (n, h, f) => Object.assign([n, null, h, f], { cat: 'prize' });
[
  iF('ヤシの木の パラソル', 0.8, () => [
    part(cyl(0.05, 0.07, 2, 8), { c: '#a8744a', p: [0, 1, 0] }),
    ...range(9).map((i) =>
      part(sph(0.62, 9, 5), {
        c: '#4fa850',
        t: '#c0f080',
        p: [Math.cos(i * 0.698) * 0.62, 1.95 - 0.12, Math.sin(i * 0.698) * 0.62],
        r: [0, -i * 0.698, -0.35],
        s: [1.2, 0.12, 0.46],
      }),
    ),
    part(box(0.7, 0.12, 1.4), { c: '#fff0d8', p: [0.75, 0.25, 0.2] }),
    part(box(0.7, 0.12, 0.7), { c: '#ff9a80', p: [0.75, 0.45, -0.7], r: [-0.8, 0, 0] }),
  ]),
  iF('さばくの すなどけい', 0.4, () => [
    ...[0.06, 1.34].map((y) => part(cyl(0.44, 0.44, 0.12, 18), { c: '#b8784a', t: '#e0a870', p: [0, y, 0] })),
    ...range(3).map((i) =>
      part(cyl(0.035, 0.035, 1.2, 6), { c: '#ffd34d', p: [Math.cos(i * 2.094) * 0.36, 0.7, Math.sin(i * 2.094) * 0.36] }),
    ),
    part(cone(0.3, 0.6, 18), { c: '#e8c07a', t: '#f8e0a0', p: [0, 0.42, 0] }),
    part(cone(0.3, 0.6, 18), { c: '#c8f0ff', p: [0, 0.98, 0], r: [Math.PI, 0, 0] }),
  ]),
  iF('雪だるまの なかま', 0.45, () => [
    part(sph(0.48, 20, 14), { c: '#ffffff', p: [0, 0.44, 0] }),
    part(sph(0.34, 18, 12), { c: '#ffffff', p: [0, 1.08, 0] }),
    part(tor(0.3, 0.08, 7, 20), { c: '#ff6a7a', p: [0, 0.82, 0], r: [Math.PI / 2, 0, 0] }),
    part(cone(0.06, 0.28, 7), { c: '#ff9a3a', p: [0, 1.06, 0.42], r: [Math.PI / 2, 0, 0] }),
    ...LR((s) => part(sph(0.045, 8, 6), { c: '#2a2030', p: [s * 0.13, 1.17, 0.3] })),
    part(cone(0.24, 0.4, 14), { c: '#5fa8e8', p: [0.05, 1.5, 0], r: [0, 0, -0.15] }),
  ]),
  iF('おばけきのこの いす', 0.5, () => [
    part(cyl(0.2, 0.3, 0.5, 14), { c: '#f4e8d0', t: '#ffffff', p: [0, 0.25, 0] }),
    part(new T.SphereGeometry(0.62, 24, 9, 0, TAU, 0, Math.PI / 2), {
      c: '#9a7ae0',
      t: '#d8c0ff',
      p: [0, 0.48, 0],
      s: [1, 0.6, 1],
    }),
    ...range(6).map((i) =>
      part(sph(0.09, 8, 6), { c: '#ffffff', p: [Math.cos(i * 1.05) * 0.4, 0.75, Math.sin(i * 1.05) * 0.4], s: [1, 0.5, 1] }),
    ),
  ]),
  iF('ミニ火山の かざり', 0.6, () => [
    part(cone(0.85, 1, 16), { c: '#5a4a50', t: '#9a5a48', p: [0, 0.45, 0] }),
    ...range(5).map((i) =>
      part(sph(0.11, 8, 6), {
        c: '#ff7a2a',
        t: '#ffd84d',
        k: 1.5,
        p: [Math.cos(i * 1.257) * (0.2 + i * 0.09), 0.85 - i * 0.13, Math.sin(i * 1.257) * (0.2 + i * 0.09)],
        s: [1, 1.7, 1],
      }),
    ),
    part(cyl(0.22, 0.26, 0.12, 12), { c: '#ffb83a', k: 1.6, p: [0, 0.94, 0] }),
    ...range(4).map((i) =>
      part(sph(0.14 + i * 0.05, 9, 7), { c: '#d8d0d8', t: '#ffffff', p: [Math.sin(i) * 0.1, 1.15 + i * 0.2, 0] }),
    ),
  ]),
  iF('花の ブランコ', 0.9, () => [
    ...LR((s) => [part(cyl(0.06, 0.08, 2.2, 8), { c: '#ffffff', p: [s * 0.9, 1.1, 0], r: [0, 0, s * 0.1] })]).flat(),
    part(cyl(0.06, 0.06, 1.7, 8), { c: '#ffffff', p: [0, 2.15, 0], r: [0, 0, Math.PI / 2] }),
    ...LR((s) => part(cyl(0.02, 0.02, 1.5, 5), { c: '#d8b070', p: [s * 0.4, 1.4, 0] })),
    part(box(1, 0.09, 0.42), { c: '#ff9cb8', p: [0, 0.65, 0] }),
    ...range(11).map((i) =>
      part(sph(0.12, 9, 6), {
        c: ['#ff7fa8', '#ffd36a', '#ffffff', '#a88af0'][i % 4],
        p: [i * 0.16 - 0.8, 2.2 + (i % 2) * 0.07, 0.05],
      }),
    ),
  ]),
  iF('星空の ドーム', 0.5, () => [
    part(cyl(0.55, 0.6, 0.16, 22), { c: '#4a4a8a', t: '#8a8ad0', p: [0, 0.08, 0] }),
    part(new T.SphereGeometry(0.52, 24, 12, 0, TAU, 0, Math.PI / 2), { c: '#2a2a6a', t: '#6a5ac8', p: [0, 0.16, 0] }),
    ...range(18).map((i) => {
      const e = 0.2 + ((i * 0.618) % 1) * 1.2,
        a = i * 2.4;
      return litPart(star(0.06, 0.02), {
        c: '#ffe27a',
        k: 1.7,
        p: [Math.cos(a) * Math.cos(e) * 0.53, 0.16 + Math.sin(e) * 0.53, Math.sin(a) * Math.cos(e) * 0.53],
        r: [0, Math.PI / 2 - a, 0],
      });
    }),
  ]),
  iF('おかしの 家', 0.7, () => [
    part(box(1.1, 0.8, 0.95), { c: '#d89a5a', t: '#f0c890', p: [0, 0.4, 0] }),
    part(new T.CylinderGeometry(0.01, 0.98, 0.62, 4, 1).rotateY(Math.PI / 4), { c: '#ff8ab0', t: '#ffffff', p: [0, 1.1, 0] }),
    part(box(0.3, 0.5, 0.06), { c: '#8a4a30', p: [0, 0.25, 0.48] }),
    ...LR((s) => [
      part(cyl(0.13, 0.13, 0.05, 14), { c: '#8fe0f0', p: [s * 0.35, 0.5, 0.48], r: [Math.PI / 2, 0, 0] }),
      part(cyl(0.07, 0.07, 0.8, 8), { c: '#ffffff', t: '#ff4a5a', p: [s * 0.55, 0.4, 0.5] }),
    ]).flat(),
    ...range(8).map((i) =>
      part(sph(0.09, 8, 6), {
        c: ['#ff5a6a', '#ffd34d', '#5fc8e8', '#8fd070'][i % 4],
        p: [Math.cos(i * 0.785) * 0.62, 0.86, Math.sin(i * 0.785) * 0.56],
      }),
    ),
    part(sph(0.13, 10, 8), { c: '#ff3a4a', p: [0, 1.46, 0] }),
  ]),
  iF('竹の ししおどし', 0.6, () => [
    part(cyl(0.5, 0.42, 0.34, 16), { c: '#8a8a88', t: '#c8c8c0', p: [0, 0.17, 0] }),
    part(cyl(0.42, 0.42, 0.04, 16), { c: '#7fd0e8', t: '#d8f8ff', p: [0, 0.34, 0] }),
    part(cyl(0.09, 0.09, 1.1, 10), { c: '#6fae58', t: '#b8e080', p: [-0.35, 0.72, -0.1], r: [0, 0, 1] }),
    ...LR((s) => part(cyl(0.05, 0.05, 1, 8), { c: '#8fc868', p: [-0.45, 0.5, s * 0.16 - 0.1] })),
    ...range(3).map((i) =>
      part(cyl(0.08, 0.08, 1.5 + i * 0.3, 9), { c: '#5fa04a', t: '#b8e080', p: [0.55, 0.75 + i * 0.15, i * 0.24 - 0.4] }),
    ),
  ]),
  iF('古代の 石像', 0.5, () => [
    part(box(0.75, 1.25, 0.65), { c: '#8a8474', t: '#c8c0a0', p: [0, 0.72, 0] }),
    part(box(0.95, 0.16, 0.85), { c: '#7a7464', p: [0, 0.08, 0] }),
    part(box(0.8, 0.12, 0.2), { c: '#9a9484', p: [0, 1.1, 0.35] }),
    ...LR((s) => part(sph(0.09, 8, 6), { c: '#2a2a2a', p: [s * 0.18, 0.96, 0.32] })),
    part(box(0.15, 0.42, 0.22), { c: '#b0a890', p: [0, 0.82, 0.38] }),
    part(box(0.38, 0.08, 0.08), { c: '#3a3a34', p: [0, 0.5, 0.33] }),
    ...range(5).map((i) =>
      part(sph(0.1, 8, 5), { c: '#6fa04a', t: '#b8e080', p: [i * 0.17 - 0.34, 1.36, (i % 2) * 0.2 - 0.1], s: [1, 0.5, 1] }),
    ),
  ]),
].forEach((f, i) => (FURN[SOUV(i)] = f));
ITEMS.k_cap = ei('せんちょうの ぼうし', 'head', (f) =>
  f(
    'head',
    hat(
      mesh(cyl(0.46, 0.38, 0.2, 28), '#ffffff', [0, 0.1, 0]),
      mesh(cyl(0.39, 0.39, 0.14, 28), '#2a4a9a', [0, -0.05, 0]),
      mesh(new T.CylinderGeometry(0.42, 0.42, 0.04, 20, 1, false, -1.1, 2.2), '#1a2a5a', [0, -0.1, 0.12], [0.18, 0, 0]),
      ring(0.39, 0.025, '#ffd34d', 0.02),
      mesh(star(0.1, 0.03), '#ffd34d', [0, 0.06, 0.41]),
    ),
  ),
);
