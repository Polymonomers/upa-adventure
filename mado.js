'use strict';
// まどの いろいろな形。番号 0:まる 1:しかく 2:なし は 前からのもの。形は りんかくの 点 [x, y] で きめる
const wpt = (n, f) => range(n).map((i) => f((i / n) * TAU, i));
const wrot = (r, a) => [Math.sin(a) * r, Math.cos(a) * r];
const MADO = {
  3: ['ほしのまど', () => wpt(10, (a, i) => wrot(i % 2 ? 0.5 : 1.08, a)), '#f0b429'],
  4: [
    'ハートのまど',
    () =>
      wpt(40, (a) => [
        0.062 * 16 * Math.sin(a) ** 3,
        0.062 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + 0.13,
      ]),
    '#ff7a9c',
    { v: [0], h: [0.18] },
  ],
  5: [
    'ダイヤのまど',
    () => [
      [0, 1.1],
      [0.85, 0],
      [0, -1.1],
      [-0.85, 0],
    ],
    '#5fb8e0',
    { v: [0], h: [0] },
  ],
  6: [
    'アーチのまど',
    () => [
      [-0.75, -0.95],
      ...range(17).map((i) => [-Math.cos((i / 16) * Math.PI) * 0.75, 0.3 + Math.sin((i / 16) * Math.PI) * 0.75]),
      [0.75, -0.95],
    ],
    '#b98a60',
    { v: [0], h: [-0.35, 0.3] },
  ],
  7: ['ろっかくのまど', () => wpt(6, (a) => wrot(1, a)), '#d8963c', { v: [0], h: [-0.5, 0.5] }],
  8: [
    'みかづきのまど',
    () => {
      const th = 0.9,
        d = 0.42,
        q = hyp(Math.cos(th) - d, Math.sin(th)),
        t2 = Math.atan2(Math.sin(th), Math.cos(th) - d),
        L = [
          ...range(27)
            .map((i) => lerp(th, TAU - th, i / 26))
            .map((a) => [Math.cos(a), Math.sin(a)]),
          ...range(17)
            .map((i) => lerp(TAU - t2, t2, (i + 1) / 18))
            .map((a) => [d + Math.cos(a) * q, Math.sin(a) * q]),
        ];
      return L.map(([x, y]) => [(x + 0.18) * 0.91 - y * 0.42, (x + 0.18) * 0.42 + y * 0.91]);
    },
    '#f4d060',
  ],
  9: ['おはなのまど', () => wpt(60, (a) => wrot(0.74 + 0.27 * Math.abs(Math.cos(a * 2.5)), a)), '#f08ac0', { ring: 0.3 }],
  10: [
    'クローバーのまど',
    () => wpt(64, (a) => wrot(0.42 + 0.6 * Math.abs(Math.sin(a * 2)) ** 0.55, a)),
    '#6fae5a',
    { v: [0], h: [0] },
  ],
  11: [
    'くものまど',
    () =>
      [
        [-1.15, -0.5, 0],
        [-0.8, -0.1, 0.45],
        [-0.15, 0.3, 0.6],
        [0.55, 0.05, 0.5],
        [0.9, -0.25, 0.32],
      ].reduce((L, [x, y, r], i, A) => {
        if (!i)
          return [
            [1, -0.58],
            [-0.9, -0.58],
          ];
        const a0 = [0, -2.5, -1.2, -0.45, 0.25][i],
          a1 = [0, -0.55, 0.75, 1.35, 2.5][i];
        return L.concat(range(10).map((q) => [x + Math.sin(lerp(a0, a1, q / 9)) * r, y + Math.cos(lerp(a0, a1, q / 9)) * r]));
      }, []),
    '#ffffff',
    { h: [-0.12] },
  ],
  12: [
    'さかなのまど',
    () => [
      ...range(25).map((i) => {
        const a = -2.75 + (i / 24) * 5.5;
        return [Math.cos(a) * 0.85 + 0.2, Math.sin(a) * 0.62];
      }),
      [-1.12, 0.62],
      [-0.92, 0],
      [-1.12, -0.62],
    ],
    '#4fa0c8',
    { v: [0.25], eye: [[0.68, 0.18]] },
  ],
  13: [
    'うぱのまど',
    () => {
      // あたまの まるに、左右 3本ずつの えら
      const g = [0.95, 1.4, 1.85];
      return wpt(120, (a) => {
        const b = a > Math.PI ? TAU - a : a,
          k = Math.max(0, ...g.map((q) => 1 - ((b - q) / 0.17) ** 2));
        const r = 0.72 + 0.46 * Math.sqrt(k);
        return [Math.sin(a) * r * 1.02, Math.cos(a) * r * (k ? 0.95 : 0.9)];
      });
    },
    '#ff8fb0',
    {
      eye: [
        [-0.3, 0.02],
        [0.3, 0.02],
      ],
      smile: 1,
    },
  ],
  14: ['ステンドグラス', () => wpt(40, (a) => wrot(0.98, a)), '#6a5a70', { stain: 1 }],
};
for (const k in MADO) WINS[k] = MADO[k][0];
const WCOLS = ['#ff8fa8', '#ffc85a', '#8fd86a', '#6fd0e8', '#8fa0f0', '#d890e8'];
// りんかくの 中を通る 線の、かくれない ところ
function winCut(L, v, vert) {
  const o = [];
  L.forEach((p, i) => {
    const q = L[(i + 1) % L.length],
      [a, b, c, d] = vert ? [p[0], p[1], q[0], q[1]] : [p[1], p[0], q[1], q[0]];
    if (a <= v != c <= v) o.push(b + ((v - a) / (c - a)) * (d - b));
  });
  o.sort((a, b) => a - b);
  return range(o.length >> 1).map((i) => [o[i * 2], o[i * 2 + 1]]);
}
const winM = new Map();
// 形 i の まど 1まい（部品は つかいまわす）
function madoMesh(i) {
  if (!winM.has(i)) {
    const [, f, c, o = {}] = MADO[i],
      L = f(),
      G = [],
      B = (a, b, w, d, col) => {
        const l = hyp(b[0] - a[0], b[1] - a[1]);
        G.push(
          part(box(w, l + w * 0.6, d), {
            c: col,
            k: 1.08,
            p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.06],
            r: [0, 0, -Math.atan2(b[0] - a[0], b[1] - a[1])],
          }),
        );
      };
    L.forEach((p, q) => B(p, L[(q + 1) % L.length], 0.15, 0.16, c));
    for (const v of o.v || []) for (const [a, b] of winCut(L, v, 1)) B([v, a], [v, b], 0.07, 0.07, c);
    for (const v of o.h || []) for (const [a, b] of winCut(L, v, 0)) B([a, v], [b, v], 0.07, 0.07, c);
    if (o.ring) G.push(part(tor(o.ring, 0.05, 6, 24), { c, t: '#ffffff', p: [0, 0, 0.06] }));
    for (const [x, y] of o.eye || []) G.push(part(sph(0.085, 12, 9), { c: '#2a1d30', p: [x, y, 0.08] }));
    if (o.smile) G.push(part(tor(0.12, 0.025, 6, 14, Math.PI), { c: '#2a1d30', p: [0, -0.16, 0.08], r: [0, 0, Math.PI] }));
    const P_ = [];
    if (o.stain) {
      for (const [r0, r1, n, s] of [
        [0, 0.3, 6, 0],
        [0.3, 0.64, 6, 2],
        [0.64, 0.98, 12, 1],
      ])
        for (let q = 0; q < n; q++) {
          P_.push(part(new T.RingGeometry(r0, r1, 6, 1, (q / n) * TAU, TAU / n), { c: WCOLS[(q + s) % 6] }));
          const a = (q / n) * TAU;
          if (r0) B([Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * r1, Math.sin(a) * r1], 0.05, 0.07, c);
        }
      for (const r of [0.3, 0.64]) G.push(part(tor(r, 0.03, 6, 30), { c, p: [0, 0, 0.06] }));
    } else
      P_.push(part(new T.ShapeGeometry(new T.Shape(L.map(([x, y]) => new T.Vector2(x, y)))), { c: '#a8dcf4', t: '#e4f8ff' }));
    winM.set(i, [merge(P_), merge(G)]);
  }
  const [p, g] = winM.get(i),
    m = new T.Group(),
    a = new T.Mesh(p.clone(), M_('#ffffff', { v: 1, e: i == 14 ? 0.08 : 0.35, ec: i == 14 ? '#ffffff' : '#9fd8ff' })),
    b = new T.Mesh(g.clone(), propMat);
  a.position.z = 0.03;
  m.add(a, b);
  return m;
}
// かべの まどを、えらんだ形に かえる
function dressWin(m, i) {
  const u = m.userData;
  for (const o of u.mado?.children || []) o.traverse((q) => q.geometry?.dispose());
  if (u.mado) m.remove(u.mado), (u.mado = null);
  if (!MADO[i]) return;
  u.mado = new T.Group();
  for (const x of u.px) {
    const o = madoMesh(i);
    o.position.set(x, 0.35, 0);
    u.mado.add(o);
  }
  m.add(u.mado);
}
// えらぶ画面の 絵
function winThumb(c, i) {
  const g = c.getContext('2d'),
    L =
      i == 1
        ? [
            [-1.1, -0.75],
            [1.1, -0.75],
            [1.1, 0.75],
            [-1.1, 0.75],
          ]
        : i
          ? MADO[i]?.[1]()
          : wpt(30, (a) => wrot(0.95, a)),
    o = i > 2 ? MADO[i][3] || {} : { v: [0], h: [0] },
    X = (p) => [80 + p[0] * 56, 80 - p[1] * 56],
    ln = (a, b) => (g.beginPath(), g.moveTo(...X(a)), g.lineTo(...X(b)), g.stroke());
  g.fillStyle = '#efe6d2';
  g.fillRect(0, 0, 160, 160);
  if (!L) return;
  g.lineJoin = 'round';
  g.beginPath();
  L.forEach((p, q) => g[q ? 'lineTo' : 'moveTo'](...X(p)));
  g.closePath();
  g.fillStyle = '#bfeaff';
  g.fill();
  if (o.stain) {
    g.save();
    g.clip();
    for (const [r, n, s] of [
      [56, 12, 1],
      [36, 6, 2],
      [17, 6, 0],
    ])
      for (let q = 0; q < n; q++) {
        g.beginPath();
        g.moveTo(80, 80);
        g.arc(80, 80, r, -((q + 1) / n) * TAU, -(q / n) * TAU);
        g.closePath();
        g.fillStyle = WCOLS[(q + s) % 6];
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = '#6a5a70';
        g.stroke();
      }
    g.restore();
  }
  g.strokeStyle = i > 2 ? MADO[i][2] : '#b98a60';
  g.lineWidth = 4;
  for (const v of o.v || []) for (const [a, b] of winCut(L, v, 1)) ln([v, a], [v, b]);
  for (const v of o.h || []) for (const [a, b] of winCut(L, v, 0)) ln([a, v], [b, v]);
  if (o.ring) g.beginPath(), g.arc(80, 80, o.ring * 56, 0, TAU), g.stroke();
  g.lineWidth = 9;
  g.beginPath();
  L.forEach((p, q) => g[q ? 'lineTo' : 'moveTo'](...X(p)));
  g.closePath();
  g.stroke();
  g.fillStyle = g.strokeStyle = '#2a1d30';
  for (const e of o.eye || []) g.beginPath(), g.arc(...X(e), 5, 0, TAU), g.fill();
  if (o.smile) (g.lineWidth = 3), g.beginPath(), g.arc(80, 87, 7, 0.2, Math.PI - 0.2), g.stroke();
}
