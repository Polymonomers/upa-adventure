// すごろく: 参加費をはらって、空のすごろく島をすすむ
// ---- ルール（画面とは切りはなしてあるので、期待値を計算でたしかめられる） ----
const SGC = {
  10: { n: 'のんびりコース', out: 2, charm: 2, len: 36, roll: 9, rt: 4, k: 1.15, bonus: 1.4, rare: 0.45, gr: 0.08 },
  100: { n: 'わくわくコース', out: 3, charm: 4, len: 44, roll: 11, rt: 5, k: 0.9, bonus: 1.6, rare: 0.4, gr: 0.1 },
  1000: { n: 'どきどきコース', out: 3, charm: 4, len: 52, roll: 14, rt: 4, k: 0.6, bonus: 1.8, rare: 0.4, gr: 0.1 },
};
// マスのならびを作る。r は 0〜1 の乱数を返す関数
function sgBoard(fee, r) {
  const c = SGC[fee],
    n = c.len,
    B = Array.from({ length: n + 1 }, () => ({ t: 'none' })),
    pick = (lo, hi) => Math.round(lo) + Math.floor(r() * (Math.round(hi) - Math.round(lo) + 1)),
    pay = (i, a, b) => Math.max(1, Math.round((a + r() * (b - a)) * fee * c.k * (0.6 + 2.2 * Math.pow(i / n, 1.6)))),
    free = (i) => i > 0 && i < n && B[i].t == 'none',
    set = (t, lo, hi, f = () => ({}), ok = () => 1) => {
      for (let q = 0; q < 60; q++) {
        const i = pick(lo, hi);
        if (free(i) && ok(i)) return (B[i] = { t, ...f(i) }), i;
      }
    },
    // コースを m こに区切って、1つずつ置く。かたよらないようにする
    each = (t, m, lo, hi, f, ok) => {
      for (let k = 0; k < m; k++) set(t, lo + ((hi - lo) * k) / m, lo + ((hi - lo) * (k + 1)) / m, f, ok);
    };
  B[0] = { t: 'start' };
  B[n] = { t: 'goal' };
  // 没収は、はじめのほうには出ない。先へ行くほど こみあい、となりどうしにはならない
  const far = (i) => B[i - 1].t != 'out' && B[i + 1].t != 'out';
  for (let k = 0; k < c.out; k++) {
    const a = 0.24 + 0.74 * Math.pow(k / c.out, 0.72);
    set('out', n * a, Math.min(n - 1, n * (a + 0.16)), undefined, far);
  }
  if (r() < c.rare) set('rare', n * 0.4, n - 1);
  each('x2', r() < 0.5 ? 2 : 1, 9, n - 2);
  each('roll', c.rt, 2, n - 4, () => ({ v: r() < 0.25 ? 2 : 1 }));
  each('charm', c.charm, 4, n - 8);
  each('luck', Math.round(n / 14), 3, n - 2);
  // すすむ・もどる: 行き先が 没収や、また動くマスにならないようにする
  const calm = (i) => B[i] && !['out', 'go', 'back'].includes(B[i].t);
  each('go', Math.round(n / 15), 2, n - 5, () => ({ v: pick(1, 3) }));
  each('back', Math.round(n / 15), 6, n - 2, () => ({ v: pick(1, 3) }));
  each('lost', n > 40 ? 2 : 1, 8, n - 3);
  if (r() < 0.5) set('half', n * 0.3, n - 2);
  each('minus', Math.round(n / 15), 5, n - 1, () => ({ v: Math.max(1, Math.round((0.1 + r() * 0.2) * fee * c.k)) }));
  each('big', n > 40 ? 2 : 1, n * 0.35, n - 1, (i) => ({ v: pay(i, 0.5, 0.85) }));
  for (let i = 1; i < n; i++) if (B[i].t == 'none' && r() < 0.9) B[i] = { t: 'plus', v: pay(i, 0.12, 0.34) };
  for (let i = 1; i < n; i++) {
    const s = B[i].t == 'go' ? 1 : B[i].t == 'back' ? -1 : 0;
    if (!s) continue;
    const v = [B[i].v, 1, 2, 3].find((q) => calm(i + s * q) && i + s * q > 0 && i + s * q < n);
    if (v) B[i].v = v;
    else B[i] = { t: 'plus', v: pay(i, 0.12, 0.34) };
  }
  return B;
}
const sgNew = (fee, r) => ({ fee, B: sgBoard(fee, r), at: 0, pot: 0, roll: SGC[fee].roll, charm: 0, rare: 0, end: '' });
// とまったマスの効果。動くマスなら、動く数を返す
function sgLand(s, r) {
  const m = s.B[s.at];
  s.msg = '';
  if (m.t == 'plus' || m.t == 'big') s.pot += m.v;
  else if (m.t == 'minus') s.pot = Math.max(0, s.pot - m.v);
  else if (m.t == 'half') s.pot = Math.ceil(s.pot / 2);
  else if (m.t == 'x2') s.pot *= 2;
  else if (m.t == 'roll') s.roll += m.v;
  else if (m.t == 'lost') s.roll = Math.max(0, s.roll - 1);
  else if (m.t == 'charm') s.charm = 1;
  else if (m.t == 'rare') (s.rare = 1), (s.B[s.at] = { t: 'none' });
  else if (m.t == 'luck') {
    const q = r();
    if (q < 0.4)
      (s.luck = 'plus'),
        (s.lv = Math.max(1, Math.round(s.fee * (0.3 + r() * 0.5) * (0.6 + (s.at / s.B.length) * 1.6)))),
        (s.pot += s.lv);
    else if (q < 0.65) (s.luck = 'roll'), (s.roll += 1);
    else if (q < 0.8) (s.luck = 'charm'), (s.charm = 1);
    else (s.luck = 'minus'), (s.lv = Math.max(1, Math.round(s.fee * 0.15))), (s.pot = Math.max(0, s.pot - s.lv));
  } else if (m.t == 'out') {
    if (s.charm) (s.charm = 0), (s.luck = 'saved');
    else (s.pot = 0), (s.end = 'out');
  } else if (m.t == 'goal')
    (s.bonus = Math.round(s.fee * SGC[s.fee].bonus)), (s.pot += s.bonus), (s.end = 'goal'), r() < SGC[s.fee].gr && (s.grare = 1);
  else if (m.t == 'go') return m.v;
  else if (m.t == 'back') return -m.v;
  if (!s.end && !s.roll) s.end = 'over';
  return 0;
}
// 次の1回で没収になる目の数
const sgRisk = (s) => [1, 2, 3, 4, 5, 6].filter((d) => s.B[Math.min(s.B.length - 1, s.at + d)].t == 'out').length;
// ---- 画面 ----
const SGZ = 4, // マスの間かく
  SGP = { x: 0, y: 60, z: -2600 }; // どの島からも見えない所
let sg = null, // 遊んでいるあいだの状態
  sgG = null; // 盤
const sgScene = {};
// コースは 奥へのびる 一本道。i は マスの番号（小数でもよい）
const sgPath = (fee, i) =>
    V3(
      SGP.x + Math.sin(i * 0.5) * 4.4 + Math.sin(i * 0.21 + 1) * 2.2 - 1.85,
      SGP.y +
        (fee == 10 ? Math.sin(i * 0.3) * 1.1 : fee == 100 ? Math.sin(i * 0.24) * 1.3 - i * 0.16 : i * 0.3 + Math.sin(i * 0.35)),
      SGP.z - i * SGZ,
    ),
  sgXY = (i) => sgPath(sg.fee, i);
// すごろくだけの宝もの。[コース, 種類, key]
const SGR = {
  10: ['sg_hat', 'sg_clover', 'F:sg_cube'],
  100: ['sg_happi', 'sg_fan', 'F:sg_daruma'],
  1000: ['sg_crown', 'platinum', 'sg_coin', 'F:sg_neko'],
};
const sgHas = (k) => (k[1] == ':' ? S.homes[0].own[k.slice(2)] > 0 : !!S.items[k]),
  sgName = (k) => (k[1] == ':' ? FURN[k.slice(2)][0] : ITEMS[k].n);
Object.assign(SKINS, { platinum: { n: 'プラチナ', b: '#e8ecf6', y: '#ffffff', g: '#ffd34d', d: '#c8d0e4' } });
Object.assign(ITEMS, {
  platinum: { n: 'プラチナ', s: 'skin' },
  sg_coin: { n: 'こばんの きらめき', s: 'trail', trail: ['#ffd34d', '#ffe99a', '#e0a020', '#ffffff'] },
  sg_clover: {
    n: 'よつばの ほっぺ',
    s: 'face',
    build: (f) => {
      const g = new T.Group();
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const a = i * 1.571 + 0.785;
          g.add(
            onFace(
              heartG(0.055, 0.012),
              M_('#4fb85a', { e: 0.15 }),
              s * 0.43 + Math.cos(a) * 0.045,
              -0.13 + Math.sin(a) * 0.05,
              1.0,
            ),
          );
          g.children[g.children.length - 1].rotation.z = a - 1.571;
        }
      f('head', g);
    },
  },
  sg_hat: {
    n: 'さいころの ぼうし',
    s: 'head',
    build: (f) => {
      const g = put(new T.Mesh(sgDieGeo(0.56), sgDieMat()), [0.04, 0.68, -0.03], [0.12, 0.5, 0.16]);
      g.castShadow = true;
      f('head', g);
    },
  },
  sg_happi: {
    n: 'だいふくの はっぴ',
    s: 'body',
    build: (f) => {
      f(
        'torso',
        top_('#d8323f', 0.2, 0.77, 0.058, (t) => 0.05 * (1 - t)),
        hem('#ffd34d', 0.22, 0.105, 0.024),
        ...LRm((s) =>
          mesh(
            curve(
              [
                [s * 0.16, 0.75, 0.16],
                [s * 0.13, 0.6, 0.35],
                [s * 0.1, 0.24, 0.45],
              ],
              0.034,
              16,
            ),
            CL('#ffffff'),
          ),
        ),
        pin(cyl(0.13, 0.13, 0.03, 28).rotateX(Math.PI / 2), M_('#ffd34d', { m: 0.3, r: 0.3 }), Math.PI, 0.54, 0.075, 1, 0),
        hem('#3a3f7a', 0.42, 0.095, 0.03),
      );
      slv(f, '#d8323f', 0.1, 0.118);
      cuff(f, '#ffd34d', -0.15, 0.112);
    },
  },
  sg_fan: {
    n: '大おうぎ',
    s: 'back',
    build: (f) => {
      const g = new T.Group();
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * 0.27;
        g.add(
          mesh(
            cone(0.125, 0.82, 4),
            M_(i % 2 ? '#ffffff' : '#e2374d', { r: 0.7 }),
            [Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0],
            [Math.PI, 0, a],
            [1, 1, 0.16],
          ),
        );
        g.children[g.children.length - 1].rotation.set(0, 0, Math.PI - a);
      }
      g.add(mesh(cyl(0.17, 0.17, 0.05, 28), M_('#ffd34d', { r: 0.3 }), [0, 0.5, -0.03], [Math.PI / 2, 0, 0]));
      f('torso', put(g, [0, 0.42, -0.36]));
    },
  },
  sg_crown: {
    n: 'すごろく王の かんむり',
    s: 'head',
    build: (f) => {
      const au = M_('#ffd34d', { e: 0.18, r: 0.25 }),
        g = hat(mesh(cyl(0.4, 0.36, 0.2, 30), au, [0, 0.0, 0]), ring(0.4, 0.035, '#e2374d', -0.09));
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047;
        g.add(mesh(cone(0.075, 0.24, 10), au, [Math.sin(a) * 0.35, 0.2, Math.cos(a) * 0.35]));
        const d = new T.Mesh(sgDieGeo(0.12), sgDieMat());
        d.position.set(Math.sin(a) * 0.35, 0.37, Math.cos(a) * 0.35);
        d.rotation.set(0.3, a, 0.4);
        g.add(d);
      }
      g.add(mesh(new T.OctahedronGeometry(0.085), M_('#5fd0ff', { e: 0.4, r: 0.08 }), [0, 0.02, 0.4]));
      f('head', g);
    },
  },
});
const upaP = (c, y, g) => [
  part(sph(0.34, 20, 14), { c, p: [0, 0.34, 0], s: [1, 1, 0.9] }),
  part(sph(0.24, 16, 12), { c: y, p: [0, 0.32, 0.12], s: [0.9, 1, 0.9] }),
  part(sph(0.42, 24, 16), { c, p: [0, 0.82, 0.02], s: [1.2, 0.88, 0.95] }),
  ...LR((s) => [
    ...[0, 1, 2].map((i) =>
      part(cone(0.065, 0.4, 8), { c: g, p: [s * 0.58, 1.02 - i * 0.17, -0.05], r: [0, 0, -s * (1 + i * 0.42)] }),
    ),
    part(sph(0.052, 10, 8), { c: '#2a1a2b', p: [s * 0.2, 0.86, 0.38] }),
    part(sph(0.018, 6, 5), { c: '#fff', k: 1.5, p: [s * 0.2 + 0.015, 0.88, 0.43] }),
  ]),
  part(tor(0.05, 0.013, 6, 12, Math.PI), { c: '#8c3a4f', p: [0, 0.75, 0.415], r: [0, 0, Math.PI] }),
];
const pipsP = (a) => {
  // さいころの目を、6面ぶんの球でえがく
  const L = [part(box(a, a, a), { c: '#fffaf0', t: '#ffffff' })],
    q = a * 0.27,
    P_ = {
      1: [[0, 0]],
      2: [
        [-1, -1],
        [1, 1],
      ],
      3: [
        [-1, -1],
        [0, 0],
        [1, 1],
      ],
      4: [
        [-1, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
      ],
      5: [
        [-1, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
        [0, 0],
      ],
      6: [
        [-1, -1],
        [-1, 0],
        [-1, 1],
        [1, -1],
        [1, 0],
        [1, 1],
      ],
    };
  [
    [1, [1, 0, 0]],
    [6, [-1, 0, 0]],
    [2, [0, 1, 0]],
    [5, [0, -1, 0]],
    [3, [0, 0, 1]],
    [4, [0, 0, -1]],
  ].forEach(([n, [x, y, z]]) =>
    P_[n].forEach(([u, v]) => {
      const h = a * 0.5;
      L.push(
        part(sph(a * (n == 1 ? 0.14 : 0.085), 12, 8), {
          c: n == 1 ? '#e2374d' : '#2a2c44',
          p: x ? [x * h, u * q, v * q] : y ? [u * q, y * h, v * q] : [u * q, v * q, z * h],
          s: x ? [0.3, 1, 1] : y ? [1, 0.3, 1] : [1, 1, 0.3],
        }),
      );
    }),
  );
  return L;
};
const DIEN = { 1: V3(1, 0, 0), 6: V3(-1, 0, 0), 2: V3(0, 1, 0), 5: V3(0, -1, 0), 3: V3(0, 0, 1), 4: V3(0, 0, -1) };
const sgDieGeo = (a) => merge(pipsP(a)),
  sgDieMat = () => M_('#ffffff', { v: 1, r: 0.35 });
for (const [k, n, mk] of [
  ['sg_cube', 'さいころ クッション', () => pipsP(0.8).map((g) => g.translate(0, 0.4, 0))],
  [
    'sg_daruma',
    'うぱだるま',
    () => [
      part(sph(0.55, 26, 18), { c: '#e2374d', p: [0, 0.5, 0], s: [1, 0.95, 0.95] }),
      part(sph(0.4, 22, 14), { c: '#fff4ea', p: [0, 0.62, 0.22], s: [0.98, 0.78, 0.9] }),
      ...LR((s) => [
        part(sph(0.062, 10, 8), { c: '#2a1a2b', p: [s * 0.17, 0.68, 0.545] }),
        ...[0, 1, 2].map((i) =>
          part(cone(0.055, 0.32, 8), { c: '#ff8fa8', p: [s * 0.6, 0.86 - i * 0.16, 0], r: [0, 0, -s * (1 + i * 0.42)] }),
        ),
        part(tor(0.12, 0.022, 6, 14, 2), { c: '#ffd34d', p: [s * 0.25, 0.27, 0.46], r: [0, s * 0.45, s > 0 ? 3.4 : 5] }),
      ]),
      part(tor(0.05, 0.014, 6, 12, Math.PI), { c: '#8c3a4f', p: [0, 0.57, 0.57], r: [0, 0, Math.PI] }),
    ],
  ],
  [
    'sg_neko',
    'まねき うぱ',
    () => [
      part(cyl(0.5, 0.55, 0.14, 26), { c: '#c8323f', p: [0, 0.07, 0] }),
      ...upaP('#ffd34d', '#fff0b8', '#ffb02e').map((g) => g.translate(0, 0.13, 0)),
      ...limb([0.32, 0.52, 0.1], [0.5, 0.86, 0.22], 0.085, 0.1, '#ffd34d'),
      part(tor(0.27, 0.035, 8, 26), { c: '#e2374d', p: [0, 0.62, 0.03], r: [Math.PI / 2, 0, 0] }),
      part(sph(0.07, 12, 8), { c: '#fff2a8', k: 1.2, p: [0, 0.56, 0.32] }),
      part(cyl(0.17, 0.17, 0.05, 24), {
        c: '#ffe99a',
        t: '#ffb02e',
        p: [-0.2, 0.42, 0.42],
        r: [Math.PI / 2, 0, 0],
        s: [0.75, 1, 1.15],
      }),
    ],
  ],
])
  FURN[k] = Object.assign([n, 0, 0.55, mk], { cat: 'prize' });

// マスの色と文字
const SGT = {
  start: ['#8fe0b8', 'スタート'],
  goal: ['#ffd34d', 'ゴール'],
  none: ['#e8e4da', ''],
  plus: ['#8fd0f8', (m) => '+' + m.v],
  big: ['#ffc94a', (m) => '+' + m.v],
  minus: ['#b8a0e0', (m) => '-' + m.v],
  half: ['#9a7ac8', 'はんぶん'],
  x2: ['#ff9a5a', '×2'],
  roll: ['#7fdc9a', (m) => '+' + m.v],
  lost: ['#a8a8c0', '-1'],
  charm: ['#ffe27a', 'おまもり'],
  luck: ['#ff9cd0', '？'],
  go: ['#9fe8e0', (m) => m.v + ' すすむ'],
  back: ['#d8b898', (m) => m.v + ' もどる'],
  rare: ['#fff2a8', 'レア'],
  out: ['#4a2a3a', 'ぼっしゅう'],
};
function sgAtlas(B) {
  const c = (sgG.c ??= document.createElement('canvas')),
    W = 200;
  c.width = W * 8;
  c.height = W * 7;
  const g = c.getContext('2d');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  B.forEach((m, i) => {
    const x = (i % 8) * W + W / 2,
      y = ((i / 8) | 0) * W + W / 2,
      [col, tx] = SGT[m.t],
      s = typeof tx == 'function' ? tx(m) : tx,
      dark = m.t == 'out',
      txt = (q, dy, px, cl = dark ? '#ffffff' : '#3a2a4a') => {
        g.font = `${px}px "Mochiy Pop One",sans-serif`;
        g.lineWidth = px * 0.24;
        g.strokeStyle = dark ? '#a01f3a' : '#ffffff';
        g.strokeText(q, x, y + dy);
        g.fillStyle = cl;
        g.fillText(q, x, y + dy);
      };
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, W / 2 - 3, 0, TAU);
    g.fill();
    g.lineWidth = 9;
    g.strokeStyle = dark ? '#ff4f6a' : 'rgba(255,255,255,.85)';
    g.beginPath();
    g.arc(x, y, W / 2 - 13, 0, TAU);
    g.stroke();
    const dot = (cx, cy, r, f) => (g.beginPath(), g.arc(cx, cy, r, 0, TAU), (g.fillStyle = f), g.fill());
    if (['plus', 'big', 'minus'].includes(m.t)) {
      // しんじゅ
      for (const k of m.t == 'big' ? [-1, 0, 1] : [0]) {
        dot(x + k * 34, y - 38 - (k ? 0 : 8), 23, m.t == 'minus' ? '#8a6ab8' : '#ffd3e2');
        dot(x + k * 34 - 6, y - 45 - (k ? 0 : 8), 9, '#ffffff');
      }
      txt(s, 30, s.length > 4 ? 46 : 56, m.t == 'minus' ? '#5a2a8a' : '#c8305a');
    } else if (m.t == 'roll' || m.t == 'lost') {
      g.fillStyle = '#ffffff';
      g.strokeStyle = '#3a2a4a';
      g.lineWidth = 6;
      g.beginPath();
      g.roundRect(x - 34, y - 66, 68, 68, 14);
      g.fill();
      g.stroke();
      for (const [a, b] of [
        [-1, -1],
        [1, 1],
        [0, 0],
        [-1, 1],
        [1, -1],
      ])
        dot(x + a * 17, y - 32 + b * 17, 7, '#e2374d');
      txt(s + 'かい', 42, 42, m.t == 'lost' ? '#5a4a7a' : '#1f7a4a');
    } else if (m.t == 'rare') {
      g.save();
      g.translate(x, y - 22);
      g.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU - Math.PI / 2,
          r = k % 2 ? 22 : 48;
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.closePath();
      g.fillStyle = '#ff6fa8';
      g.fill();
      g.lineWidth = 7;
      g.strokeStyle = '#fff';
      g.stroke();
      g.restore();
      txt(s, 50, 42, '#c8305a');
    } else if (s) txt(s, 0, s == '？' || s == '×2' ? 92 : s.length > 4 ? 35 : 41);
  });
  sgAtlasCell(g, 7.5 * W, 6.5 * W, W, sg.fee);
  sgG.tx ??= Object.assign(new T.CanvasTexture(c), { colorSpace: T.SRGBColorSpace, anisotropy: 4 });
  sgG.tx.needsUpdate = true;
}
function sgAtlasCell(g, x, y, W, fee) {
  // うら面: コースの しるし
  const [a, b, c] = {
    10: ['#6cbf5a', '#c8f0a0', '#ff9cc0'],
    100: ['#2a8fb8', '#a8ecf4', '#ffd3e2'],
    1000: ['#4a2f96', '#c8a8ff', '#ffd34d'],
  }[fee];
  g.fillStyle = a;
  g.beginPath();
  g.arc(x, y, W / 2 - 3, 0, TAU);
  g.fill();
  g.strokeStyle = b;
  g.lineWidth = 8;
  for (const r of [W / 2 - 14, W / 2 - 32]) g.beginPath(), g.arc(x, y, r, 0, TAU), g.stroke();
  g.fillStyle = c;
  g.strokeStyle = '#ffffff';
  g.lineWidth = 5;
  g.beginPath();
  if (fee == 100) {
    g.moveTo(x, y + 40);
    for (let k = 0; k <= 6; k++) {
      const q = -Math.PI * (0.92 - k * 0.14);
      g.lineTo(x + Math.cos(q) * 50, y + 14 + Math.sin(q) * 56);
    }
  } else
    for (let k = 0; k < 40; k++) {
      const q = (k / 40) * TAU - Math.PI / 2,
        r = fee == 10 ? 34 + Math.cos(q * 5 + Math.PI / 2) * 14 : [50, 38, 24, 38][k % 8 < 4 ? k % 4 : k % 4];
      g.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r);
    }
  g.closePath();
  g.fill();
  g.stroke();
  if (fee == 10) g.beginPath(), g.arc(x, y, 14, 0, TAU), (g.fillStyle = '#ffe27a'), g.fill();
}
// マスの上にのる かざり
const sgOrn = {};
function sgOrnGeo(t) {
  if (t in sgOrn) return sgOrn[t];
  const mk = {
    big: () => [
      ...[
        [-0.3, 0.25, 0],
        [0.3, 0.25, 0],
        [0, 0.25, 0.25],
        [0, 0.68, 0.08],
      ].map((p, i) => part(sph(0.32, 14, 10), { c: i == 3 ? '#ffd34d' : '#ffd3e2', t: '#ffffff', k: 1.1, p })),
    ],
    rare: () => [part(star(0.62, 0.26), { c: '#ff6fa8', t: '#ffe0f0', k: 1.4, p: [0, 0.75, 0] })],
    roll: () => pipsP(0.72).map((g) => g.rotateX(0.5).rotateY(0.7).translate(0, 0.7, 0)),
    charm: () => [
      part(box(0.62, 0.8, 0.2), { c: '#e2374d', t: '#ff8a9a', p: [0, 0.6, 0] }),
      part(box(0.34, 0.5, 0.24), { c: '#fff4d8', p: [0, 0.56, 0] }),
      part(tor(0.16, 0.045, 6, 16), { c: '#ffd34d', p: [0, 1.12, 0] }),
    ],
    luck: () => [
      part(box(0.8, 0.66, 0.8), { c: '#ff9cd0', t: '#ffd8ee', p: [0, 0.36, 0] }),
      part(box(0.92, 0.2, 0.92), { c: '#ff6fb0', p: [0, 0.76, 0] }),
      part(box(0.18, 0.9, 0.96), { c: '#fff2a8', p: [0, 0.44, 0] }),
      ...LR((s) => [part(sph(0.17, 10, 8), { c: '#fff2a8', p: [s * 0.18, 0.98, 0], s: [1.3, 0.8, 0.6] })]),
    ],
    out: () => [
      part(sph(0.5, 16, 12), { c: '#3a2036', t: '#7a3a5a', p: [0, 0.6, 0] }),
      ...range(9).map((i) => {
        const a = i * 2.4,
          y = 1 - (i / 8) * 1.5,
          q = Math.sqrt(Math.max(0, 1 - y * y));
        return part(
          cone(0.13, 0.42, 6)
            .rotateX(Math.PI / 2)
            .translate(0, 0, 0.6)
            .rotateX(-Math.asin(clamp(y, -1, 1)))
            .rotateY(a),
          {
            c: '#ff4f6a',
            p: [0, 0.6, 0],
            s: q ? 1 : 1,
          },
        );
      }),
      ...LR((s) => [
        part(sph(0.13, 10, 8), { c: '#ffffff', k: 1.3, p: [s * 0.18, 0.7, 0.42] }),
        part(sph(0.06, 8, 6), { c: '#c8102f', p: [s * 0.16, 0.68, 0.54] }),
      ]),
    ],
    x2: () => [
      ...LR((s) => [
        part(cone(0.34, 0.5, 4), { c: '#ff9a5a', t: '#ffe0a0', k: 1.2, p: [0, 0.55 + s * 0.25, 0], r: [0, 0.78, 0] }),
      ]),
    ],
  }[t];
  return (sgOrn[t] = mk ? merge(mk()) : null);
}
// マスの台。コースごとに形がちがう
const sgRimG = {};
const sgRim = (fee) =>
  (sgRimG[fee] ??= merge(
    fee == 10
      ? [
          part(cyl(1.62, 1.62, 0.36, 30), { c: '#fffaf0' }),
          ...range(10).map((i) =>
            part(sph(0.5, 12, 8), {
              c: i % 2 ? '#ffb0cc' : '#ffffff',
              t: i % 2 ? '#ffe0ec' : '#fff6d8',
              p: [Math.cos(i * 0.6283) * 1.62, 0, Math.sin(i * 0.6283) * 1.62],
              s: [1, 0.42, 1],
            }),
          ),
        ]
      : fee == 100
        ? [
            part(cyl(1.7, 1.7, 0.32, 34), { c: '#ffe2c8' }),
            part(tor(1.68, 0.13, 8, 40), { c: '#ff9c8a', r: [Math.PI / 2, 0, 0] }),
            ...range(16).map((i) =>
              part(sph(0.2, 10, 8), {
                c: '#ffffff',
                t: '#ffe4f2',
                k: 1.1,
                p: [Math.cos(i * 0.3927) * 1.82, 0, Math.sin(i * 0.3927) * 1.82],
              }),
            ),
          ]
        : [
            part(cyl(1.84, 1.84, 0.3, 8), { c: '#e8b030', t: '#ffe99a' }),
            part(cyl(1.84, 1.84, 0.3, 8), { c: '#d89a20', t: '#ffd34d', r: [0, 0.3927, 0], s: [1, 0.9, 1] }),
            ...range(8).map((i) =>
              part(new T.OctahedronGeometry(0.2), {
                c: ['#ff5f8a', '#5fd0ff', '#7fe08a', '#c48bff'][i % 4],
                t: '#ffffff',
                k: 1.5,
                p: [Math.cos(i * 0.7854 + 0.3927) * 1.8, 0, Math.sin(i * 0.7854 + 0.3927) * 1.8],
              }),
            ),
          ],
  ));
function sgBuild(s) {
  if (sgG) {
    scene.remove(sgG);
    for (const k of sgG.L) for (const m of k.F) m.geometry.dispose();
    sgG.tx.dispose();
  }
  sgG = new T.Group();
  const n = s.B.length;
  sgAtlas(s.B);
  const rim = M_('#ffffff', { v: 1, r: s.fee == 1000 ? 0.35 : 0.7 }),
    orn = M_('#ffffff', { v: 1, r: 0.4 }),
    fm = new T.MeshStandardMaterial({
      map: sgG.tx,
      transparent: true,
      alphaTest: 0.3,
      roughness: 0.8,
      emissive: '#ffffff',
      emissiveMap: sgG.tx,
      emissiveIntensity: s.fee == 1000 ? 0.12 : 0.05,
    }),
    face = (i, y) => {
      const g = new T.PlaneGeometry(3.16, 3.16).rotateX(-Math.PI / 2),
        q = g.attributes.uv,
        u = i % 8,
        v = (i / 8) | 0;
      for (let k = 0; k < 4; k++) q.setXY(k, (u + q.getX(k)) / 8, 1 - (v + 1 - q.getY(k)) / 7);
      if (y < 0) g.rotateX(Math.PI);
      return new T.Mesh(g.translate(0, y, 0), fm);
    };
  sgG.L = s.B.map((m, i) => {
    const g = new T.Group(),
      a = new T.Mesh(sgRim(s.fee), rim),
      F = [face(i, 0.19), face(55, -0.19)],
      o = sgOrnGeo(m.t);
    a.castShadow = a.receiveShadow = true;
    F[0].receiveShadow = true;
    g.add(a, ...F);
    g.position.copy(sgXY(i));
    g.position.y -= 0.19;
    const big = i == 0 || i == n - 1 ? 1.2 : 1;
    g.F = F;
    g.big = big;
    g.f = 0; // 0 = うら、1 = おもて
    g.k = 0; // あらわれる大きさ
    if (o) {
      g.o = new T.Mesh(o, orn);
      g.o.castShadow = true;
      g.o.position.set(0, 0.2, -1.25);
      g.add(g.o);
    }
    sgG.add(g);
    return g;
  });
  sgG.rev = 0;
  // ゴールの門と、つぎの6マスの輪
  const e = sgXY(n - 1),
    gate = [
      ...LR((k) => [
        part(cyl(0.22, 0.26, 4.2, 14), { c: '#e2374d', t: '#ff8a8a', p: [k * 2.9, 2.1, -1.4] }),
        part(sph(0.36, 14, 10), { c: '#ffd34d', p: [k * 2.9, 4.4, -1.4] }),
      ]),
      part(box(7.2, 0.42, 0.6), { c: '#ffd34d', t: '#fff0a8', p: [0, 4.1, -1.4] }),
      part(star(0.8, 0.3), { c: '#ffd34d', t: '#fffbe0', k: 1.2, p: [0, 5, -1.5] }),
    ];
  sgG.gate = addProp(gate, e.x, e.y, e.z);
  scene.remove(sgG.gate);
  sgG.add(sgG.gate);
  sgG.rings = range(6).map(() => {
    const m = new T.Mesh(tor(2.12, 0.1, 8, 44).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff' }));
    sgG.add(m);
    return m;
  });
  sgG.die = new T.Mesh(sgDieGeo(1.7), sgDieMat());
  sgG.die.castShadow = true;
  sgG.die.visible = false;
  sgG.add(sgG.die);
  scene.add(sgG);
}
// マスが あらわれて、6マス先まで 順に めくれる
function sgTiles(dt, t) {
  const s = sg.s,
    L = sgG.L;
  sgG.rev = Math.max(sgG.rev, s.at + 6);
  L.forEach((g, i) => {
    g.visible = i > s.at - 7 && i <= sgG.rev + 6;
    if (!g.visible) return;
    g.k = Math.min(1, g.k + dt * 2.6);
    const open = i <= sgG.rev && (!i || L[i - 1].f > 0.3);
    if (open && g.f < 1) {
      if (!g.f && i > 6) Snd.play('step');
      g.f = Math.min(1, g.f + dt * 3.4);
    }
    const f = g.f * g.f * (3 - 2 * g.f),
      y = sgXY(i).y - 0.19;
    g.scale.setScalar(g.big * (g.k * (1.6 - 0.6 * g.k)));
    g.rotation.x = Math.PI * (1 - f);
    g.position.y = y + Math.sin(f * Math.PI) * 1.5 - (1 - g.k) * 3 + (g.f ? 0 : Math.sin(t * 1.6 + i) * 0.1);
    if (g.o) {
      g.o.visible = g.f > 0.6 && s.at < i && s.B[i].t != 'none';
      g.o.rotation.y = s.B[i].t == 'out' ? Math.sin(t * 2 + i) * 0.4 : t * 1.3 + i;
      g.o.position.y = 0.2 + Math.abs(Math.sin(t * 2.2 + i)) * 0.16;
      g.o.scale.setScalar(clamp((g.f - 0.6) * 2.5) * 0.95);
    }
  });
}
// ---- 舞台 ---- コースごとに ちがう場所。道をすすむと 景色も かわっていく
const SGN = {
  10: ['お花畑', 'さくら並木', '風車の おか', 'きのこの 森', '花の お城'],
  100: ['サンゴの 庭', 'こんぶの 森', 'しずんだ 船', 'くらげの 海', 'りゅうぐう'],
  1000: ['星の かけ橋', 'すい星の 谷', 'わく星の 庭', '水晶の 森', 'おうごん 宮殿'],
};
const sgZone = (fee, i) => Math.min(4, Math.floor((i / SGC[fee].len) * 4.6));
// たてよこの あみ目から 面をつくる。f(u,v) は [x,y,z,色]
function sgSheet(nu, nv, f) {
  const p = [],
    c = [],
    ix = [];
  for (let v = 0; v <= nv; v++)
    for (let u = 0; u <= nu; u++) {
      const q = f(u / nu, v / nv),
        k = C(q[3]);
      p.push(q[0], q[1], q[2]);
      c.push(k.r, k.g, k.b);
      if (u < nu && v < nv) {
        const a = v * (nu + 1) + u,
          b = a + nu + 1;
        ix.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g.toNonIndexed();
}
const tn = (c, k = 0.4) => '#' + C(c).lerp(C('#ffffff'), k).getHexString();
const at3 = (L, x, y, z, ry = 0, k = 1) => L.map((g) => g.scale(k, k, k).rotateY(ry).translate(x, y, z)),
  sgTree = (c, t, h, r) => [
    part(cyl(0.28, 0.46, h, 8), { c: '#9a6a4a', t: '#c89a70', p: [0, h / 2, 0] }),
    ...range(6).map((q) =>
      part(sph(1.5 + r() * 0.5, 11, 8), {
        c,
        t,
        p: [q ? Math.cos(q * 1.257) * 1.25 : 0, h + (q ? (q % 2) * 0.6 : 1.3), q ? Math.sin(q * 1.257) * 1.25 : 0],
        s: [1, 0.86, 1],
      }),
    ),
  ],
  sgFlower = (c, k) => [
    part(cyl(0.05, 0.06, 0.9, 4), { c: '#4f9e3c', p: [0, 0.45, 0] }),
    part(sph(0.17, 5, 4), { c: '#6fc456', p: [0.16, 0.3, 0], s: [1.3, 0.35, 0.6] }),
    ...range(5).map((q) =>
      part(sph(0.21, 6, 4), { c, p: [Math.cos(q * 1.257) * 0.25, 0.92, Math.sin(q * 1.257) * 0.25], s: [1, 0.45, 1] }),
    ),
    part(sph(0.15, 6, 5), { c: '#ffe27a', p: [0, 0.99, 0] }),
  ],
  sgMush = (c, k) => [
    part(cyl(0.3, 0.42, 1.5, 12), { c: '#f4e4cc', t: '#ffffff', p: [0, 0.75, 0] }),
    part(new T.SphereGeometry(1.15, 18, 9, 0, TAU, 0, Math.PI / 2), { c, t: '#fff', p: [0, 1.4, 0], s: [1, 0.85, 1] }),
    part(cyl(1.13, 0.4, 0.22, 18), { c: '#ffe9d0', p: [0, 1.33, 0] }),
    ...range(6).map((i) =>
      part(sph(0.17, 8, 6), {
        c: '#ffffff',
        k: 1.1,
        p: [
          Math.cos(i * 1.05 + 0.4) * (i % 2 ? 0.62 : 0.92),
          i % 2 ? 2.2 : 1.93,
          Math.sin(i * 1.05 + 0.4) * (i % 2 ? 0.62 : 0.92),
        ],
        s: [1, 0.6, 1],
      }),
    ),
  ],
  sgFan = (c, r) => [
    // うちわ形の サンゴ
    ...range(7).map((q) => {
      const a = (q - 3) * 0.3,
        h = 2.2 + r() * 1.2;
      return part(cone(0.17, h, 6).translate(0, h / 2, 0), { c, t: tn(c, 0.3), r: [0, 0, a] });
    }),
    ...range(6).map((q) =>
      part(sph(0.2, 7, 5), { c: '#ffffff', t: c, p: [Math.sin((q - 2.5) * 0.36) * 2, Math.cos((q - 2.5) * 0.36) * 2, 0.05] }),
    ),
  ],
  sgCrys = (c, r) =>
    range(5).map((q) => {
      const h = (q ? 1.6 : 3.4) + r() * 1.2;
      return part(new T.CylinderGeometry(0.02, 0.42, h, 6).translate(0, h / 2, 0), {
        c,
        t: '#ffffff',
        k: 1.35,
        p: [q ? Math.cos(q * 1.57) * 0.45 : 0, 0, q ? Math.sin(q * 1.57) * 0.45 : 0],
        r: [q ? Math.sin(q * 1.57) * 0.45 : 0, 0, q ? -Math.cos(q * 1.57) * 0.45 : 0],
      });
    }),
  sgLamp = (c, post) => [
    part(cyl(0.1, 0.16, 2.6, 8), { c: post, p: [0, 1.3, 0] }),
    part(sph(0.42, 14, 10), { c, t: '#ffffff', k: 1.7, p: [0, 2.85, 0] }),
    part(cone(0.4, 0.34, 8), { c: post, p: [0, 3.34, 0] }),
  ];
// 道の ふちや 帯
const sgTube = (fee, off, y, rad, c, k = 1) =>
    part(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(
          range(SGC[fee].len + 5).map((q) => {
            const p = sgPath(fee, q - 2);
            return V3(p.x + off, p.y + y, p.z);
          }),
        ),
        (SGC[fee].len + 5) * 3,
        rad,
        6,
      ),
      { c, k },
    ),
  sgRoad = (fee, w, y, col) =>
    sgSheet(6, (SGC[fee].len + 5) * 3, (u, v) => {
      const i = v * (SGC[fee].len + 4) - 2,
        p = sgPath(fee, i);
      return [p.x + (u - 0.5) * 2 * w, p.y + y, p.z, col(u, i)];
    });
// 地面の高さ
const sgGy = (fee, x, z) => {
  const p = sgPath(fee, clamp((SGP.z - z) / SGZ, -9, SGC[fee].len + 14)),
    d = Math.abs(x - p.x);
  return p.y - 0.72 + sstep(5, 30, d) * (fee == 10 ? 4.6 : 6) * (0.75 + 0.6 * noise(x * 0.06 + fee, z * 0.06));
};
const SGS = {
  10(add, r, n, mv, side) {
    const pet = ['#ff9cc0', '#ffd34d', '#ffffff', '#c8a0ff', '#ff8a6a', '#8fd0ff'];
    for (let i = -3; i < n + 8; i += 0.5) {
      const z = sgZone(10, i);
      // 道ばたの花。場所ごとに 色がかわる
      for (const s of [-1, 1]) {
        for (let q = 0; q < (z == 0 || z == 4 ? 4 : 2); q++) {
          const [x, y, zz] = side(i + r() * 0.5, s, 4.2 + r() * r() * 20);
          add(
            i,
            at3(
              sgFlower(z == 1 ? ['#ffb0cc', '#ffffff'][q % 2] : pet[Math.floor(r() * 6)], 1),
              x,
              y,
              zz,
              r() * 6,
              0.8 + r() * 0.9,
            ),
          );
        }
        if (i % 1 == 0 && r() < 0.7) {
          const [x, y, zz] = side(i, s, 5 + r() * 14);
          add(i, [part(sph(0.8 + r() * 0.7, 9, 6), { c: '#5fae4a', t: '#b4e488', p: [x, y + 0.1, zz], s: [1.3, 0.7, 1] })]);
        }
        if (i % 1) continue;
        const far = side(i, s, 17 + r() * 14);
        if (z == 1 ? 1 : i % 3 == 0)
          add(
            i,
            at3(
              z == 1 ? sgTree('#ff6fa4', '#ffc4da', 3.6, r) : sgTree('#58ab4a', '#b8e88a', 3 + r() * 1.5, r),
              ...far,
              r() * 6,
              1.25,
            ),
          );
        if (z == 1 && i % 2 == 0) add(i, at3(sgTree('#ff8ab4', '#ffd8e6', 2.9, r), ...side(i, s, 8 + r() * 1.5), r() * 6, 0.95));
        if (z == 1 && i % 2) add(i, at3(sgLamp('#ffd8a0', '#c8323f'), ...side(i, s, 4.6), 0, 0.8));
        if (z == 3 && (i + (s > 0)) % 2 == 0)
          add(
            i,
            at3(
              sgMush(['#e2374d', '#ff9a3a', '#8a6ad8', '#3aa8c8'][Math.floor(r() * 4)], 1),
              ...side(i, s, 6.5 + r() * 6),
              r() * 6,
              0.9 + r() * 1.3,
            ),
          );
        if (z == 3 && i % 3 == 0) add(i, at3(sgMush('#ff7a9c', 1), ...side(i, s, 17 + r() * 6), 0, 3.4));
        // さく
        if (z == 0 || z == 2) {
          const a = side(i, s, 3.7),
            b = side(i + 1, s, 3.7),
            w = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          add(i, [
            part(cyl(0.11, 0.13, 1.1, 6), { c: '#fffaf0', p: [a[0], a[1] + 0.5, a[2]] }),
            part(sph(0.16, 8, 6), { c: '#ffe27a', p: [a[0], a[1] + 1.1, a[2]] }),
          ]);
          for (const h of [0.42, 0.82])
            add(i, [
              part(
                box(0.09, 0.12, w.length())
                  .rotateX(-Math.asin(w.y / w.length()))
                  .rotateY(Math.atan2(w.x, w.z)),
                {
                  c: '#ffffff',
                  p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + h, (a[2] + b[2]) / 2],
                },
              ),
            ]);
        }
      }
    }
    // 風車
    range(5).forEach((q) => {
      const i = n * (0.47 + q * 0.04),
        s = q % 2 ? 1 : -1,
        [x, y, z] = side(i, s, 17 + (q % 3) * 4);
      add(i, [
        part(cyl(1.7, 2.7, 8, 16), { c: '#ffe9d0', t: '#ffffff', p: [x, y + 3.6, z] }),
        part(cone(2.2, 2.4, 16), { c: ['#e2374d', '#3a8fd8', '#ff9a3a'][q % 3], p: [x, y + 8.7, z] }),
        part(box(1.1, 1.9, 0.3), { c: '#9a6a4a', p: [x, y + 1, z + 2.55] }),
        part(sph(0.45, 12, 8), { c: '#8fd8ff', k: 1.2, p: [x, y + 4.6, z + 2.05], s: [1, 1.2, 0.4] }),
      ]);
      const m = mv(
        [
          ...range(4).flatMap((k) => [
            part(box(0.2, 5, 0.12).translate(0, 2.5, 0), { c: '#a8754f', r: [0, 0, k * 1.571] }),
            part(box(1.2, 3.8, 0.06).translate(0.55, 3, 0), { c: '#fff6e0', r: [0, 0, k * 1.571] }),
          ]),
          part(sph(0.4, 10, 8), { c: '#ffd34d' }),
        ],
        i,
        (o, t) => (o.rotation.z = t * 0.7 + q),
      );
      m.position.set(x, y + 7.2, z + 2.5);
    });
    // 気球
    range(7).forEach((q) => {
      const i = 3 + (q / 7) * n,
        [x, y, z] = side(i, q % 2 ? 1 : -1, 17 + (q % 3) * 5),
        a = ['#ff7a9c', '#ffb347', '#5fb8f0', '#a88bf0'][q % 4];
      mv(
        [
          ...range(10)
            .map((k) =>
              part(
                sph(2.4, 5, 14)
                  .rotateY(k * 0.6283)
                  .scale(1, 1.15, 1),
                { c: a, p: [0, 0, 0] },
              ),
            )
            .slice(0, 1),
          ...range(5).map((k) =>
            part(new T.SphereGeometry(2.44, 6, 14, k * 1.257, 0.6283), { c: '#ffffff', p: [0, 0, 0], s: [1, 1.15, 1] }),
          ),
          part(new T.SphereGeometry(2.41, 30, 14), { c: a, s: [1, 1.15, 1] }),
          part(cyl(0.6, 0.5, 0.8, 12), { c: '#a8754f', t: '#d8a878', p: [0, -4.2, 0] }),
          ...range(4).map((k) =>
            part(cyl(0.03, 0.03, 1.9, 4), { c: '#7a5a4a', p: [Math.cos(k * 1.57) * 0.55, -3, Math.sin(k * 1.57) * 0.55] }),
          ),
        ],
        i,
        (o, t) => ((o.position.y = y + 9.5 + (q % 3) + Math.sin(t * 0.6 + q) * 0.8), (o.rotation.y = t * 0.2)),
      ).position.set(x, y + 9, z);
    });
    // ちょう
    range(16).forEach((q) => {
      const i = 2 + (q / 16) * n,
        [x, y, z] = side(i, q % 2 ? 1 : -1, 5 + (q % 4));
      mv(
        LR((s) => part(sph(0.3, 8, 5), { c: pet[q % 6], p: [s * 0.24, 0, 0], s: [1, 0.12, 0.8], r: [0, 0, s * 0.5] })),
        i,
        (o, t) => {
          const w = t * 0.7 + q * 2;
          o.position.set(x + Math.sin(w) * 2, y + 1.7 + Math.sin(w * 2.3) * 0.5, z + Math.cos(w * 1.3) * 2);
          o.scale.x = 0.35 + Math.abs(Math.sin(t * 12 + q)) * 0.75;
          o.rotation.y = w;
        },
      );
    });
    // 花の お城
    const e = sgPath(10, n),
      z0 = e.z - 21,
      y0 = sgGy(10, e.x, z0);
    add(n + 6, [
      part(box(15, 7, 7), { c: '#ffd8e6', t: '#ffffff', p: [e.x, y0 + 3.4, z0] }),
      part(cyl(2.7, 2.9, 14, 20), { c: '#ffc4d8', t: '#ffffff', p: [e.x, y0 + 7, z0] }),
      part(cone(3.5, 5.4, 20), { c: '#ff7aa8', t: '#ffc0d8', p: [e.x, y0 + 16.6, z0] }),
      part(new T.SphereGeometry(1.5, 16, 10), { c: '#a8607a', p: [e.x, y0 + 1.6, z0 + 3.3], s: [1, 1.5, 0.3] }),
      part(star(0.9, 0.35), { c: '#ffd34d', k: 1.3, p: [e.x, y0 + 20, z0] }),
      ...LR((s) => [
        part(cyl(2, 2.2, 10.5, 18), { c: '#ffc4d8', t: '#ffffff', p: [e.x + s * 7.6, y0 + 5, z0 + 1] }),
        part(cone(2.7, 4.2, 18), { c: '#8a9cf0', t: '#d0d8ff', p: [e.x + s * 7.6, y0 + 12.3, z0 + 1] }),
        ...range(3).map((q) =>
          part(sph(0.5, 10, 8), { c: '#ffe99a', k: 1.4, p: [e.x + s * (2.7 + q * 1.5), y0 + 4.6, z0 + 3.5], s: [0.8, 1.4, 0.3] }),
        ),
      ]),
      ...range(40).flatMap((q) => {
        const x = e.x - 8.5 + (q / 39) * 17;
        return Math.abs(x - e.x) < 1.6
          ? []
          : [part(sph(0.55, 7, 5), { c: pet[q % 6], p: [x, y0 + 0.4 + (q % 3) * 0.5, z0 + 3.9] })];
      }),
    ]);
  },
  100(add, r, n, mv, side) {
    const C5 = ['#ff7a9c', '#ffb347', '#b08cff', '#3fd0c0', '#ff9cd0'];
    for (let i = -3; i < n + 7; i++) {
      const z = sgZone(100, i);
      for (const s of [-1, 1]) {
        const near = () => side(i + r(), s, 5.2 + r() * 5),
          far = () => side(i + r(), s, 11 + r() * 17);
        range(3).forEach(() => {
          const [x, y, q] = side(i + r(), s, 3.6 + r() * 12),
            k = r();
          add(
            i,
            k < 0.35
              ? at3([part(star(0.5, 0.24), { c: C5[Math.floor(r() * 5)], r: [-Math.PI / 2, 0, r() * 6] })], x, y + 0.12, q)
              : [part(sph(0.35 + r() * 0.7, 8, 6), { c: '#5a7a9a', t: '#8fb8c8', p: [x, y, q], s: [1.3, 0.7, 1] })],
          );
        });
        if (z == 0 || z == 4 || i % 3 == 0) {
          add(i, at3(sgFan(C5[Math.floor(r() * 5)], r), ...near(), r() - 0.5, 0.7 + r() * 0.5));
          const [x, y, q] = far(),
            c = C5[Math.floor(r() * 5)];
          add(
            i,
            range(6).map((k) =>
              part(sph(1 + r() * 0.5, 9, 7), {
                c,
                t: tn(c, 0.35),
                p: [x + Math.cos(k) * 1.4, y + 0.3 + (k % 3) * 0.8, q + Math.sin(k) * 1.4],
              }),
            ),
          );
        }
        if (z == 1)
          range(3).forEach((k) => {
            const [x, y, q] = k ? far() : near(),
              h = (k ? 7 : 3.4) + r() * 4;
            add(
              i,
              range(k ? 3 : 2).flatMap((j) => [
                part(cyl(0.09, 0.14, h, 5).translate(0, h / 2, 0), {
                  c: '#2f8a5a',
                  t: '#8fe080',
                  p: [x + j * 0.9, y, q],
                  r: [0, 0, (j - 1) * 0.1],
                }),
                ...range(Math.floor(h * 1.1)).map((m) =>
                  part(sph(0.42, 6, 4), {
                    c: '#3aa866',
                    t: '#b8f09a',
                    p: [x + j * 0.9 + (m % 2 ? 0.4 : -0.4) - (j - 1) * 0.1 * m, y + 0.7 + m * 0.88, q],
                    s: [1.3, 0.55, 0.3],
                    r: [0, m, m % 2 ? 0.5 : -0.5],
                  }),
                ),
              ]),
            );
          });
        if (z == 2 && i % 2 == 0) {
          // 船の荷物: たる・宝箱・いかり
          const [x, y, q] = near();
          add(
            i,
            i % 4
              ? at3(
                  [
                    part(cyl(0.7, 0.7, 1.5, 14), { c: '#8a5a3a', t: '#c89060', p: [0, 0.6, 0] }),
                    ...[-0.4, 0.4].map((h) =>
                      part(tor(0.72, 0.07, 6, 18), { c: '#d8b050', p: [0, 0.6 + h, 0], r: [1.571, 0, 0] }),
                    ),
                  ],
                  x,
                  y,
                  q,
                )
              : at3(
                  [
                    part(box(1.9, 1, 1.2), { c: '#9a5a34', t: '#c8854a', p: [0, 0.5, 0] }),
                    part(cyl(0.62, 0.62, 1.9, 14).rotateZ(1.571), { c: '#b06a3a', p: [0, 1.25, -0.55], r: [-0.7, 0, 0] }),
                    ...range(9).map((k) =>
                      part(sph(0.24, 8, 6), {
                        c: '#ffd34d',
                        t: '#fff0a0',
                        k: 1.2,
                        p: [-0.7 + (k % 5) * 0.35, 1.08 + (k % 2) * 0.1, k > 4 ? 0.25 : -0.1],
                      }),
                    ),
                  ],
                  x,
                  y,
                  q,
                  r() - 0.5,
                ),
          );
        }
        if (z == 4 && i % 2 == 0) add(i, at3(sgLamp('#ffb0c8', '#e2374d'), ...side(i, s, 4.4)));
      }
    }
    // しずんだ船
    LR((s) => {
      const i = n * (s < 0 ? 0.5 : 0.6),
        [x, y, z] = side(i, s, 20);
      add(
        i,
        at3(
          [
            ...range(9).map((k) =>
              part(new T.CylinderGeometry(3.2, 3.2, 2.3, 14, 1, true, 0, Math.PI), {
                c: k % 2 ? '#8a5a3a' : '#7a4a30',
                t: '#c0905a',
                p: [0, 3, (k - 4) * 2.2],
                r: [Math.PI / 2, Math.PI / 2, 0],
                s: [1 - Math.abs(k - 3) * 0.07, 1, 1],
              }),
            ),
            part(box(4.8, 0.3, 17), { c: '#b08050', p: [0, 2.6, 0] }),
            part(box(4.6, 3, 4), { c: '#8a5a3a', t: '#c0905a', p: [0, 4, -7.4] }),
            ...[-2, 4].map((k) => part(cyl(0.24, 0.32, 10, 8), { c: '#6a4a34', p: [0, 7, k] })),
            part(box(5.5, 0.22, 0.22), { c: '#6a4a34', p: [0, 9.8, -2] }),
            part(box(4.6, 3.8, 0.1), { c: '#e8e0c8', p: [0, 7.8, -2], r: [0.15, 0, 0.05] }),
            ...range(4).map((k) =>
              part(sph(0.45, 10, 8), { c: '#ffe08a', k: 1.5, p: [-s * 3, 2.6, -5 + k * 3], s: [0.4, 1, 1] }),
            ),
          ].map((g) => g.rotateZ(s * 0.24)),
          x,
          y - 0.5,
          z,
          s * 0.5,
          1.05,
        ),
      );
    });
    // くらげ
    range(26).forEach((q) => {
      const i = q < 16 ? n * (0.63 + (q / 16) * 0.26) : ((q - 16) / 10) * n * 0.6,
        [x, y, z] = side(i, q % 2 ? 1 : -1, 6 + ((q * 7) % 13)),
        c = C5[q % 5],
        k = 0.7 + (q % 4) * 0.28;
      mv(
        [
          part(new T.SphereGeometry(1, 18, 10, 0, TAU, 0, Math.PI / 2), { c, t: tn(c), k: 1.35, s: [1, 0.95, 1] }),
          part(cyl(1, 0.85, 0.16, 18), { c, k: 1.2, p: [0, -0.06, 0] }),
          ...range(7).map((j) =>
            part(cone(0.1, 2.2 + (j % 3) * 0.5, 5), {
              c,
              t: '#ffffff',
              k: 1.1,
              p: [Math.cos(j * 0.9) * 0.6, -1.2, Math.sin(j * 0.9) * 0.6],
              r: [Math.PI, 0, 0],
            }),
          ),
        ],
        i,
        (o, t) => {
          const w = Math.sin(t * 1.7 + q);
          o.position.y = y + 4.4 + (q % 5) * 0.9 + Math.sin(t * 0.7 + q) * 0.9;
          o.scale.set(k * (1 + w * 0.09), k * (1 - w * 0.12), k * (1 + w * 0.09));
        },
      ).position.set(x, y + 4, z);
    });
    // 魚の むれ
    range(9).forEach((q) => {
      const i = 2 + (q / 9) * n,
        p = sgPath(100, i),
        c = C5[(q * 2 + 1) % 5];
      mv(
        range(9).flatMap((k) => {
          const a = Math.sin(k * 9.1) * 2.2,
            b = Math.cos(k * 5.3) * 1.1,
            d = (k - 4) * 0.85;
          return [
            part(sph(0.42, 10, 7), { c, t: '#ffffff', p: [d, b, a], s: [1.4, 0.85, 0.42] }),
            part(cone(0.32, 0.5, 4), { c: '#ffe27a', p: [d - 0.72, b, a], r: [0, 0, -1.571], s: [1, 1, 0.3] }),
            part(sph(0.07, 6, 5), { c: '#1a1a2b', p: [d + 0.4, b + 0.08, a + 0.15] }),
          ];
        }),
        i,
        (o, t) => {
          const w = t * 0.22 + q * 1.7,
            R = 12 + (q % 3) * 2;
          o.position.set(p.x + Math.cos(w) * R, p.y + 4.5 + (q % 3) + Math.sin(t + q) * 0.4, p.z + Math.sin(w) * R * 0.7);
          o.rotation.y = -w - Math.PI / 2;
        },
      );
    });
    // りゅうぐうじょう
    const e = sgPath(100, n),
      cz = e.z - 23,
      cy = sgGy(100, e.x, cz);
    add(
      n + 6,
      [
        part(cyl(13, 15, 2.4, 40), { c: '#ffd0dc', t: '#fff4f8', p: [0, -0.2, 0] }),
        part(box(15, 6, 9), { c: '#ff8f9c', t: '#ffd0d4', p: [0, 4, 0] }),
        part(new T.CylinderGeometry(3, 11.5, 3.6, 4), {
          c: '#2f9c9a',
          t: '#8fe8dc',
          p: [0, 8.6, 0],
          r: [0, 0.785, 0],
          s: [1.15, 1, 0.8],
        }),
        part(box(7.5, 4, 5), { c: '#ff8f9c', t: '#ffd0d4', p: [0, 11.6, 0] }),
        part(new T.CylinderGeometry(0.6, 6.2, 3, 4), { c: '#2f9c9a', t: '#8fe8dc', p: [0, 14.9, 0], r: [0, 0.785, 0] }),
        part(sph(0.8, 16, 12), { c: '#ffd34d', k: 1.3, p: [0, 17, 0] }),
        part(cyl(1.5, 1.5, 0.3, 24), { c: '#ffd34d', p: [0, 6, 4.6], r: [1.571, 0, 0] }),
        ...LR((s) => [
          ...range(3).map((i) => part(cyl(0.42, 0.42, 6, 14), { c: '#e2374d', p: [s * (2.6 + i * 2.4), 4, 4.8] })),
          ...range(3).map((i) => part(sph(0.5, 12, 9), { c: '#ffe99a', k: 1.5, p: [s * (3.8 + i * 2.3), 5.6, 5.4] })),
          ...range(9).map((i) =>
            part(sph(3 - i * 0.12, 14, 10), {
              c: i % 2 ? '#ffc4d4' : '#ffe4ec',
              p: [s * 15, 0.4, 7],
              r: [0, 0, s * (i - 4) * 0.28],
              s: [0.24, 1.5, 0.7],
            }),
          ),
          part(sph(1.1, 18, 14), { c: '#ffffff', t: '#ffe4f4', k: 1.2, p: [s * 14, 1.1, 8.6] }),
        ]),
      ].map((g) => g.translate(e.x, cy, cz)),
    );
  },
  1000(add, r, n, mv, side) {
    const GEM = ['#ff5f8a', '#5fd0ff', '#7fe08a', '#c48bff', '#ffd34d'],
      col = [
        part(cyl(0.55, 0.65, 6, 14), { c: '#ffd34d', t: '#fff2b8', p: [0, 3, 0] }),
        part(box(1.7, 0.5, 1.7), { c: '#ffe99a', p: [0, 0, 0] }),
        part(box(1.7, 0.5, 1.7), { c: '#ffe99a', p: [0, 6.2, 0] }),
      ];
    for (let i = -3; i < n + 6; i++) {
      const z = sgZone(1000, i),
        p = sgPath(1000, i);
      for (const s of [-1, 1]) {
        const g = GEM[(((i * 2 + (s > 0)) % 5) + 5) % 5];
        // 手すり
        if (i % 2 == 0)
          add(i, [
            part(cyl(0.13, 0.2, 1.3, 8), { c: '#ffd34d', p: [p.x + s * 2.95, p.y + 0.1, p.z] }),
            part(new T.OctahedronGeometry(0.34), {
              c: g,
              t: '#ffffff',
              k: 1.7,
              p: [p.x + s * 2.95, p.y + 1.05, p.z],
              s: [0.8, 1.2, 0.8],
            }),
          ]);
        // うかぶ星
        range(2).forEach(() => {
          const d = 7 + r() * 24,
            h = -6 + r() * 13;
          add(i, [
            part(star(0.5 + r() * 0.8, 0.28), {
              c: '#ffe27a',
              t: '#fffbe0',
              k: 1.6,
              p: [p.x + s * d, p.y + (d < 13 ? Math.min(h, 2) : h), p.z + r() * 3],
              r: [0, r() - 0.5, r()],
            }),
          ]);
        });
        // うき島
        if (i % 3 == (s > 0 ? 0 : 1)) {
          const d = 9 + r() * 7,
            x = p.x + s * d,
            y = p.y - 1.6 - r() * 2,
            k = 0.8 + r() * 0.6;
          add(
            i,
            at3(
              [
                part(cyl(2.6, 2.2, 0.8, 9), {
                  c: z == 3 ? '#5a4ab0' : '#6a4ab8',
                  t: z == 3 ? '#a8d8ff' : '#c8a8ff',
                  p: [0, 0, 0],
                }),
                part(cone(2.3, 3.6, 9), { c: '#3a2470', t: '#6a4ab8', p: [0, -2.2, 0], r: [Math.PI, 0, 0] }),
                ...(z == 3 || z == 1
                  ? sgCrys(g, r).map((q) => q.translate(0, 0.3, 0))
                  : z == 2
                    ? [
                        part(cyl(0.12, 0.16, 1.4, 6), { c: '#fff0ff', p: [0, 1, 0] }),
                        ...range(8).map((q) =>
                          part(sph(0.34, 8, 6), {
                            c: g,
                            t: '#fff',
                            k: 1.3,
                            p: [Math.cos(q * 0.785) * 0.8, 2.1 + (q % 2) * 0.5, Math.sin(q * 0.785) * 0.8],
                          }),
                        ),
                      ]
                    : range(14).map((q) =>
                        part(cyl(0.5, 0.5, 0.12, 14), {
                          c: '#ffc93c',
                          t: '#fff0a0',
                          k: 1.15,
                          p: [
                            Math.cos(q * 2.4) * Math.sqrt(q) * 0.36,
                            0.95 - Math.sqrt(q) * 0.16,
                            Math.sin(q * 2.4) * Math.sqrt(q) * 0.36,
                          ],
                          r: [Math.sin(q * 5) * 0.6, 0, Math.cos(q * 3) * 0.6],
                        }),
                      )),
              ],
              x,
              y,
              p.z,
              r() * 6,
              k,
            ),
          );
        }
        if (z == 3) add(i, at3(sgCrys(g, r), p.x + s * (6.4 + r() * 1.5), p.y - 2.6, p.z, r() * 6, 0.9 + r() * 0.5));
        if (z == 4 && i % 2 == 0 && i < n + 3) {
          const x = p.x + s * 7.6;
          add(i, [
            ...at3(
              col.map((q) => q.clone()),
              x,
              p.y - 1.6,
              p.z,
            ),
            part(new T.OctahedronGeometry(0.8), { c: g, t: '#ffffff', k: 1.6, p: [x, p.y + 6, p.z], s: [0.8, 1.3, 0.8] }),
          ]);
        }
      }
    }
    // わく星
    range(8).forEach((q) => {
      const i = q < 5 ? n * (0.4 + q * 0.055) : [n * 0.1, n * 0.24, n * 0.82][q - 5],
        s = q % 2 ? 1 : -1,
        p = sgPath(1000, i),
        c = ['#ff8a6a', '#5fb8f0', '#ffd08a', '#8fe0b8', '#c48bff'][q % 5],
        k = 2.4 + (q % 3) * 1.1;
      mv(
        [
          part(sph(1, 28, 20), { c, t: '#ffffff', k: 1.1 }),
          ...[-0.45, 0, 0.4].map((h) =>
            part(tor(Math.sqrt(1 - h * h) * 0.985, 0.05, 6, 36), { c: '#ffffff', k: 1.1, p: [0, h, 0], r: [1.571, 0, 0] }),
          ),
          ...range(5).map((j) =>
            part(sph(0.17, 10, 8), {
              c: '#ffffff',
              t: c,
              p: [Math.cos(j * 1.3) * 0.86, Math.sin(j * 2.1) * 0.42, Math.sin(j * 1.3) * 0.86],
            }),
          ),
          ...(q % 2 == 0
            ? [1.5, 1.78].map((R, j) =>
                part(tor(R, 0.12, 4, 48), { c: j ? '#ffd34d' : '#fff0b8', k: 1.2, r: [1.571, 0, 0], s: [1, 1, 0.25] }),
              )
            : []),
        ],
        i,
        (o, t) => ((o.rotation.y = t * 0.25 + q), (o.position.y = p.y + 3 + (q % 3) * 2 + Math.sin(t * 0.5 + q) * 0.7)),
      );
      const o = mv.last;
      o.position.set(p.x + s * (17 + (q % 3) * 3), p.y + 4, p.z);
      o.rotation.z = 0.35 * s;
      o.scale.setScalar(k);
    });
    // すい星
    range(10).forEach((q) => {
      const i = q < 6 ? n * (0.22 + q * 0.035) : n * (0.05 + (q - 6) * 0.26),
        p = sgPath(1000, i);
      mv(
        [
          part(star(0.9, 0.4), { c: '#fff2a8', k: 1.9 }),
          ...range(6).map((k) =>
            part(cone(0.5 - k * 0.06, 2.6, 8), {
              c: ['#ffd34d', '#ff9cc0', '#8fd0ff'][k % 3],
              t: '#ffffff',
              k: 1.4,
              p: [1.3 + k * 1.15, (k % 3) * 0.16 - 0.16, -0.1],
              r: [0, 0, -1.571],
            }),
          ),
        ],
        i,
        (o, t) => {
          const e = (t * 0.13 + q * 0.37) % 1;
          o.position.set(p.x + 46 - e * 92, p.y + 13 - e * 7 + (q % 3) * 2, p.z - 12);
          o.rotation.z = 0.1;
          o.visible = e > 0.02;
        },
      );
    });
    // 奥の宮殿
    const e = sgPath(1000, n),
      P0 = [e.x, e.y - 1.4, e.z - 22];
    add(
      n + 5,
      [
        part(cyl(17, 13, 2, 48), { c: '#5a3aa8', t: '#a88bf0', p: [0, -1, 2] }),
        part(cone(13, 13, 10), { c: '#2a1e54', t: '#5a3aa8', p: [0, -8.4, 2], r: [Math.PI, 0, 0] }),
        part(tor(17, 0.4, 8, 70), { c: '#ffd34d', k: 1.2, p: [0, 0, 2], r: [1.571, 0, 0] }),
        part(box(20, 9, 6), { c: '#e8b83a', t: '#fff0a8', p: [0, 4.4, 0] }),
        part(sph(5, 30, 18), { c: '#c8323f', t: '#ff8a9a', p: [0, 10.5, 0], s: [1, 1.05, 1] }),
        part(cone(0.6, 3.6, 10), { c: '#ffd34d', p: [0, 17.2, 0] }),
        ...range(5).map((i) => part(sph(0.95, 16, 12), { c: '#8fe8ff', k: 1.5, p: [(i - 2) * 3.4, 5, 3.1], s: [0.8, 1.6, 0.3] })),
        ...LR((s) => [
          part(cyl(2.6, 2.6, 15, 24), { c: '#e8b83a', t: '#fff0a8', p: [s * 10, 7.4, 0] }),
          part(sph(3.1, 24, 14), { c: '#c8323f', t: '#ff8a9a', p: [s * 10, 15.4, 0], s: [1, 1.15, 1] }),
          part(cone(0.4, 2.6, 10), { c: '#ffd34d', p: [s * 10, 20, 0] }),
          ...range(26).map((i) =>
            part(cyl(0.8, 0.8, 0.16, 16), {
              c: '#ffc93c',
              t: '#fff0a0',
              k: 1.1,
              p: [
                s * 9 + Math.cos(i * 2.4) * Math.sqrt(i) * 0.6,
                1.8 - Math.sqrt(i) * 0.3,
                8 + Math.sin(i * 2.4) * Math.sqrt(i) * 0.6,
              ],
              r: [Math.sin(i * 5) * 0.6, 0, Math.cos(i * 3) * 0.6],
            }),
          ),
        ]),
      ].map((g) => g.translate(...P0)),
    );
  },
};
function sgStage(fee) {
  for (const k in sgScene) sgScene[k].visible = k == fee;
  if (!fee || sgScene[fee]) return;
  const n = SGC[fee].len,
    r = rng(fee + 5),
    G_ = new T.Group(),
    ch = {},
    mt = M_('#ffffff', { v: 1, r: fee == 1000 ? 0.45 : 0.85 }),
    // 少しずつ区切って まとめる（見えない所は えがかない）
    add = (i, L) => (ch[Math.floor(i / 8)] ??= []).push(...L),
    mv = (L, i, f) => {
      const m = new T.Mesh(merge(L), mt);
      m.castShadow = true;
      G_.mv.push([m, i, f]);
      G_.add(m);
      return (mv.last = m);
    },
    side = (i, s, d) => {
      const p = sgPath(fee, i),
        x = p.x + s * d;
      return [x, sgGy(fee, x, p.z), p.z];
    };
  G_.mv = [];
  SGS[fee](add, r, n, mv, side);
  const flat = [];
  if (fee != 1000) {
    const [a, b, c] = fee == 10 ? ['#7cc85e', '#a4e07a', '#5fae52'] : ['#c9d6b8', '#f2e8c4', '#48a4b4'],
      A = C(a),
      Z1 = SGP.z + 34,
      Z2 = SGP.z - (n + 16) * SGZ;
    flat.push(
      sgSheet(34, 110, (u, v) => {
        const x = SGP.x + (u - 0.5) * 150,
          z = lerp(Z1, Z2, v),
          y = sgGy(fee, x, z),
          k = noise(x * 0.11, z * 0.11) * 0.5 + 0.5;
        return [
          x,
          y,
          z,
          A.clone()
            .lerp(C(b), k)
            .lerp(C(c), clamp((Math.abs(u - 0.5) - 0.2) * 2.4)),
        ];
      }),
      // 道
      sgRoad(fee, 2.7, -0.5, (u, i) =>
        (Math.floor(i * 1.5) + Math.floor(u * 6)) % 2 ? (fee == 10 ? '#f4dcb0' : '#ffd8c0') : fee == 10 ? '#e8c88f' : '#ffc4b0',
      ),
      sgTube(fee, 2.75, -0.5, 0.17, fee == 10 ? '#fffaf0' : '#ffffff'),
      sgTube(fee, -2.75, -0.5, 0.17, fee == 10 ? '#fffaf0' : '#ffffff'),
    );
  } else {
    // にじ色の ガラスの道
    const R = ['#ff7aa8', '#ffb35a', '#ffe06a', '#7fe08a', '#5fc0ff', '#a88bff'].map((q) => C(q));
    flat.push(
      sgRoad(fee, 2.7, -0.5, (u, i) => {
        const q = (((i * 0.5 + u * 1.2) % 6) + 6) % 6;
        return R[q | 0]
          .clone()
          .lerp(R[((q | 0) + 1) % 6], q % 1)
          .multiplyScalar(0.8);
      }),
      sgRoad(fee, 2.7, -0.8, () => '#3a2470'),
      ...[-1, 1].flatMap((s) => [
        sgTube(fee, s * 2.95, -0.5, 0.24, '#ffd34d', 1.1),
        sgTube(fee, s * 2.95, 0.62, 0.08, '#ffe99a', 1.2),
      ]),
    );
  }
  const g = new T.Mesh(merge(flat), mt);
  g.receiveShadow = true;
  g.material = mt.clone();
  g.material.side = T.DoubleSide;
  G_.add(g);
  for (const k in ch) {
    const m = new T.Mesh(merge(ch[k]), mt);
    m.castShadow = m.receiveShadow = true;
    G_.add(m);
  }
  scene.add((sgScene[fee] = G_));
}
// 空と光。毎フレーム、天気などの計算のあとに上書きする。すすむと 少しずつ かわる
const SGL = {
  // 霧, 空の上, 空の下
  10: [
    ['#c3e8f7', '#2f86e6', '#c3e8f7'],
    ['#ffe4ee', '#5a9cf0', '#ffe0ec'],
    ['#d4f0f4', '#2f8ee0', '#d8f4f0'],
    ['#d0e0f8', '#5a78d8', '#dcd4fa'],
    ['#ffd8c4', '#7a7ae0', '#ffd0b0'],
  ],
  100: [['#3fb8dc'], ['#2f9ea0'], ['#2478b4'], ['#3a4aa8'], ['#4a9cd8']],
  1000: [
    ['#3a2266', '#0a0626', '#4a2a7a'],
    ['#1c3070', '#050a2a', '#2a4a9a'],
    ['#5a2468', '#180628', '#8a3a80'],
    ['#1a4a6e', '#04142e', '#2a7a9a'],
    ['#6a3a4a', '#1a0a2a', '#b8683a'],
  ],
};
function sgLight() {
  const k = sg.fee,
    f = scene.fog,
    z = clamp(sg.pr ?? 0, 0, 0.999) * 4.6,
    a = Math.min(4, z | 0),
    b = Math.min(4, a + 1),
    e = sstep(0.55, 1, z - a),
    mix = (c, i) => c.set(SGL[k][a][i]).lerp(_c.set(SGL[k][b][i]), e),
    set = (d, hs, hg, hi, sc, si) => {
      mix(f.color, 0);
      f.density = U.fogD.value = d;
      hemi.color.set(hs);
      hemi.groundColor.set(hg);
      hemi.intensity = hi;
      sun.color.set(sc);
      sun.intensity = si;
    },
    c = P.pos;
  water.visible = grass.visible = flies.visible = false;
  if (terrainG) terrainG.visible = false;
  U.dusk.value = U.rainbow.value = 0;
  U.cloud.value = k == 10 ? 0 : -2;
  sky.visible = k != 100;
  scene.background = null;
  if (k != 100) {
    U.sunDir.value.set(0.4, k == 10 ? 0.75 : -0.75, 0.5).normalize();
    mix(U.zen.value, 1);
    mix(U.hor.value, 2);
  }
  const fall = (cs, o, up) =>
    puff(V3(c.x + (Math.random() - 0.5) * 36, c.y + up, c.z - 8 + (Math.random() - 0.5) * 34), 1, cs, o);
  if (k == 10) {
    U.night.value = 0;
    U.rainbow.value = 1;
    set(0.0125, '#d8ecff', '#b8c88a', 1.7, '#fff0d2', 2.6);
    if (Math.random() < (a == 1 ? 0.6 : 0.15))
      fall(
        a == 3 ? ['#fff6a8', '#c8ff9a'] : ['#ffc4d8', '#ffffff'],
        { s: 0.8, vy: a == 3 ? 0.8 : -1.2, g: a == 3 ? -0.2 : 0.4, sz: 0.24, l: 3 },
        a == 3 ? 1 : 8,
      );
  } else if (k == 100) {
    U.night.value = 0;
    set(0.0165, '#9fdcff', '#c8c0a8', 1.6, '#fff4e0', 1.9);
    post.fin.uniforms.un.value = 0.05;
    scene.background = f.color;
    if (Math.random() < 0.5) fall(['#ffffff', '#cdf4ff'], { s: 0.3, vy: 3.4, g: -1, sz: 0.3, l: 2.6 }, -1);
  } else {
    U.night.value = 1;
    set(0.0105, '#e4d0ff', '#ffcf8a', 1.7, '#ffe8c0', 2.3);
    if (Math.random() < 0.4) fall(['#ffd34d', '#fff6c0', '#c8e8ff'], { s: 0.4, vy: -1.4, g: 0.3, sz: 0.26, l: 2.4 }, 9);
  }
  sun.position.set(sun.target.position.x + 40, sun.target.position.y + 100, sun.target.position.z + 50);
}

// ---- 進行 ----
const sgMsg = (t, big) => {
  const e = $('#sgm');
  e.textContent = t;
  e.className = big ? 'big' : '';
  e.style.animation = 'none';
  e.offsetWidth;
  e.style.animation = '';
};
function sgUI() {
  const s = sg.s,
    idle = sg.st == 'idle',
    k = sgRisk(s);
  $('#sgt').innerHTML =
    `<span>${SGC[s.fee].n}</span><b><i class="pl"></i>${s.pot}</b><span${s.roll < 3 ? ' class="few"' : ''}>さいころ あと <b>${s.roll}</b>回</span>${s.charm ? '<span class="ch">おまもり</span>' : ''}${s.rare ? '<span class="ch">レア</span>' : ''}`;
  const n = s.B.length - 1;
  $('#sgp').innerHTML =
    `<span>${SGN[s.fee][sgZone(s.fee, s.at)]}</span><i><u style="width:${(s.at / n) * 100}%"></u></i><span>${s.at < n ? 'ゴールまで ' + (n - s.at) : 'ゴール！'}</span>`;
  $('#sgr').disabled = $('#sgq').disabled = !idle;
  $('#sgq').textContent = s.pot ? `やめて ${s.pot} もちかえる` : 'やめて かえる';
  $('#sgk').textContent = !idle
    ? ''
    : k
      ? s.charm
        ? `ぼっしゅうの目は 6つのうち ${k}つ（おまもりが まもってくれる）`
        : `つぎに ぼっしゅうになる目は 6つのうち ${k}つ`
      : 'つぎの1回は 安全！';
  $('#sgk').className = idle && k && !s.charm ? 'dg' : '';
  sgG.rings.forEach((m, i) => {
    const j = s.at + i + 1;
    m.visible = idle && j < s.B.length;
    if (!m.visible) return;
    m.position.copy(sgXY(j));
    m.position.y += 0.02;
    m.material.color.set(s.B[j].t == 'out' ? '#ff2f55' : s.B[j].t == 'goal' || s.B[j].t == 'rare' ? '#ffe27a' : '#ffffff');
  });
}
function sgStart(fee) {
  if (S.pearls < fee)
    return say('すごろくやの ダイスケ', [`しんじゅが たりないみたい。${SGC[fee].n}は ${fee}しんじゅだよ。`], null);
  mountOff(1);
  S.pearls -= fee;
  S.sg.n++;
  kz('sugo');
  const s = sgNew(fee, Math.random);
  if (skill('dice')) s.roll++;
  sg = { s, fee, st: 'idle', t: 0, cam: [Cam.yaw, Cam.pitch, Cam.dist], k: 0 };
  sgBuild(s);
  sgStage(fee);
  P.ride = { sug: 1, from: P.pos.clone() };
  P.pos.copy(sgXY(0));
  P.vel.set(0, 0, 0);
  P.yaw = 0.3;
  Cam.yaw = 0;
  Cam.pitch = 0.46;
  Cam.dist = VW < VH ? 22 : 17;
  stepCam(0, 1);
  $('#hud').hidden = true;
  $('#toast').innerHTML = '';
  $('#sugo').hidden = false;
  if (petG) petG.visible = false;
  sgMsg('ゴールを めざそう！', 1);
  Snd.play('win');
  sgUI();
  save(1);
}
function sgRoll() {
  if (sg?.st != 'idle') return;
  const s = sg.s;
  s.roll--;
  sg.d = 1 + Math.floor(Math.random() * 6);
  sg.st = 'roll';
  sg.t = 0;
  sg.spin = [6 + Math.random() * 5, 7 + Math.random() * 5];
  sgG.die.visible = true;
  sgMsg('ころころ……');
  Snd.play('dbl');
  sgUI();
}
function sgGo(n) {
  sg.st = 'move';
  sg.t = 0;
  sg.left = n;
  sg.a = P.pos.clone();
}
// マスにとまったとき
function sgArrive() {
  const s = sg.s,
    was = s.pot,
    m = s.B[s.at],
    p = P.pos;
  s.luck = '';
  const mv = sgLand(s, Math.random),
    gain = s.pot - was,
    good = () => (
      Snd.play('got'), puff(V3(p.x, p.y + 1, p.z), 30, ['#ffe27a', '#fff', '#ff9cc0'], { s: 4, vy: 5 }), (P.dance = 1)
    ),
    bad = () => Snd.play('no'),
    say_ = (t, g) => (sgMsg(t, 1), g ? good() : bad());
  if (m.t == 'plus') say_(`しんじゅ +${m.v}`, 1);
  else if (m.t == 'big') say_(`大あたり！ +${m.v}！！`, 1), Snd.play('win');
  else if (m.t == 'minus') say_(`しんじゅ ${gain || 0}……`);
  else if (m.t == 'half') say_('もうけが はんぶんに……');
  else if (m.t == 'x2') say_(was ? `もうけが 2ばい！ +${gain}` : '2ばい……でも 0は 0！', was);
  else if (m.t == 'roll') say_(`さいころが ${m.v}回 ふえた！`, 1);
  else if (m.t == 'lost') say_('さいころが 1回 へった……');
  else if (m.t == 'charm') say_('おまもりを 手にいれた！ ぼっしゅうを 1回 ふせぐよ', 1);
  else if (m.t == 'rare') say_('レアアイテムの たまごだ！ もちかえれたら もらえるよ', 1), Snd.play('win'), sgAtlas(s.B);
  else if (m.t == 'go') say_(`${m.v}マス すすむ！`, 1);
  else if (m.t == 'back') say_(`${m.v}マス もどる……`);
  else if (m.t == 'luck') {
    if (s.luck == 'plus') say_(`？ は…… しんじゅ +${s.lv}`, 1);
    else if (s.luck == 'roll') say_('？ は…… さいころ +1回！', 1);
    else if (s.luck == 'charm') say_('？ は…… おまもり！', 1);
    else say_(`？ は…… しんじゅ ${gain || 0}`);
  } else if (m.t == 'out') {
    if (s.luck == 'saved') say_('おまもりが ぼっしゅうを ふせいだ！！', 1);
    else {
      sgMsg('ぼっしゅう〜！！', 1);
      Snd.play('no');
      [196, 165, 131, 98].forEach((f, i) => Snd.note(f, (Snd.x?.currentTime || 0) + i * 0.16, 0.4, 0.2, 'triangle'));
      puff(V3(p.x, p.y + 1, p.z), 60, ['#4a2a3a', '#ff4f6a', '#ffd3e2'], { s: 7, vy: 5, g: 6 });
    }
  } else if (m.t == 'goal') {
    sgMsg(`ゴール！！ ボーナス +${s.bonus}`, 1);
    Snd.play('win');
    P.dance = 4;
  } else sgMsg('ほっと ひといき');
  sg.st = 'land';
  sg.t = 0;
  sg.mv = mv;
  sgUI();
}
function sgEnd(quit) {
  const s = sg.s,
    fee = s.fee,
    out = s.end == 'out',
    n = out ? 0 : Math.round(s.pot),
    got = [];
  S.pearls += n;
  S.sg.best = Math.max(S.sg.best, n - fee);
  S.sg.sum += n - fee;
  if (!out)
    for (const w of [s.rare, s.grare]) {
      if (!w) continue;
      const L = SGR[fee].filter((k) => !sgHas(k));
      if (L.length) {
        const k = L[Math.floor(Math.random() * L.length)];
        if (k[1] == ':') for (const h of S.homes) h.own[k.slice(2)] = (h.own[k.slice(2)] || 0) + 1;
        else S.items[k] = 1;
        got.push(`レアアイテム「${sgName(k)}」`);
      } else {
        S.pearls += Math.round(fee * 0.5);
        got.push(`レアの かわりに しんじゅ ${Math.round(fee * 0.5)}`);
      }
    }
  $('#sugo').hidden = true;
  $('#hud').hidden = false;
  scene.remove(sgG);
  sgStage(0);
  P.pos.copy(P.ride.from);
  P.ride = null;
  P.vel.set(0, 0, 0);
  [Cam.yaw, Cam.pitch, Cam.dist] = sg.cam;
  sg = null;
  if (petG) petG.visible = !!S.pet;
  petSnap();
  if (P2.on) p2snap();
  stepCam(0, 1);
  hud();
  save(1);
  if (!out) Snd.play('win');
  const d = n - fee;
  popup({
    lead: out
      ? 'ざんねん！'
      : s.end == 'goal'
        ? 'ゴール おめでとう！'
        : quit
          ? 'かしこい はんだん！'
          : `ゴールまで あと ${s.B.length - 1 - s.at}マス…… さいころが なくなった！`,
    title: out ? 'ぜんぶ ぼっしゅう……' : `しんじゅ ${n} を もちかえった`,
    text: `参加費 ${fee} を ひくと ${d >= 0 ? '+' + d : d} しんじゅ。${got.length ? got.join('と ') + 'も 手にいれた！' : ''}`,
    btn: 'OK',
    done: () => (hud(), sgTalk(fee)),
  });
}
function stepSugo(dt, t) {
  if (!sg) return void (P.ride = null);
  const s = sg.s;
  sg.t += dt;
  sg.pr = lerp(sg.pr ?? 0, s.at / (s.B.length - 1), Math.min(1, dt * 1.5));
  sgTiles(dt, t);
  for (const [m, i, f] of sgScene[sg.fee].mv) if ((m.visible = Math.abs(i - s.at - 4) < 18)) f(m, t);
  let hop = 0;
  if (sg.st == 'idle') {
    if (pressed()) sgRoll();
  } else if (sg.st == 'roll') {
    // さいころ: 頭の上でくるくる回って、出た目を手前に見せる
    const m = sgG.die,
      e = clamp(sg.t / 1.05);
    m.position.set(P.pos.x, P.pos.y + 4.4 + Math.abs(Math.sin(e * Math.PI * 2.5)) * (1 - e) * 2.6, P.pos.z + 0.4);
    if (e < 0.72) m.rotation.set(sg.t * sg.spin[0], sg.t * sg.spin[1], sg.t * 3);
    else {
      sg.q ??= new T.Quaternion().setFromUnitVectors(
        DIEN[sg.d],
        V3(0, 0.66, 0.75)
          .applyAxisAngle(V3(0, 1, 0), Cam.yaw)
          .normalize(),
      );
      m.quaternion.slerp(sg.q, Math.min(1, dt * 16));
    }
    if (e >= 1 && !sg.told) {
      sg.told = 1;
      sgMsg(`${sg.d} が でた！`, 1);
      Snd.play('pearl');
    }
    if (sg.t > 1.65) {
      m.visible = false;
      sg.q = sg.told = null;
      sgGo(sg.d);
    }
  } else if (sg.st == 'move') {
    const dir = Math.sign(sg.left),
      to = sgXY(s.at + dir),
      e = clamp(sg.t / 0.27);
    P.pos.lerpVectors(sg.a, to, e);
    hop = Math.sin(e * Math.PI) * 0.9;
    const w = Math.atan2(to.x - sg.a.x, to.z - sg.a.z);
    P.yaw += (((w - P.yaw + Math.PI * 5) % TAU) - Math.PI) * Math.min(1, dt * 16);
    if (e >= 1) {
      s.at += dir;
      sg.left -= dir;
      sg.a = to;
      sg.t = 0;
      hero.sqv = -2;
      Snd.play('step');
      sgUI();
      if (!sg.left || s.at == s.B.length - 1) sgArrive();
    }
  } else if (sg.st == 'land' && sg.t > (s.end ? 2 : 1.15)) {
    if (sg.mv) {
      const v = sg.mv;
      sg.mv = 0;
      sgGo(v);
    } else if (s.end) return sgEnd();
    else {
      sg.st = 'idle';
      sgMsg(s.roll == 1 ? 'さいごの 1回！ ふる？ それとも やめる？' : 'さいころを ふる？ それとも やめる？');
      sgUI();
    }
  }
  if (sg.st != 'move') {
    // 待っているあいだは、手前を向く
    const w = Cam.yaw + 0.25;
    P.yaw += (((w - P.yaw + Math.PI * 5) % TAU) - Math.PI) * Math.min(1, dt * 5);
  }
  Cam.pitch = clamp(Cam.pitch, 0.3, 1.3);
  P.dance = Math.max(0, P.dance - dt);
  P.swim = false;
  P.biome = 'sky';
  hero.g.position.set(P.pos.x, P.pos.y + 0.05 + hop, P.pos.z);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: sg.st == 'move' ? 0.8 : 0, air: hop > 0.3, dance: P.dance > 0, vy: 0 });
  bubble.visible = false;
  sgG.rings.forEach((m, i) => m.visible && m.scale.setScalar(1 + Math.sin(t * 5 - i * 0.6) * 0.03));
}
// ---- お店 ---- 大きな さいころの 家。広場から マスの道がのびている
const SGH = { x: 131, z: 212.5, a: -1.3 };
function sgCloth(w, h, f) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = w;
  c.height = h;
  const t = Object.assign(new T.CanvasTexture(c), { colorSpace: T.SRGBColorSpace, anisotropy: 4 }),
    draw = () => ((g.textAlign = 'center'), (g.textBaseline = 'middle'), (g.lineJoin = 'round'), f(g), (t.needsUpdate = true));
  draw();
  // 字の形が 読みこまれたら かきなおす
  document.fonts?.load('60px "Mochiy Pop One"', 'すごろく').then(draw, () => 0);
  return new T.MeshStandardMaterial({
    map: t,
    roughness: 0.85,
    side: T.DoubleSide,
    emissive: '#ffffff',
    emissiveMap: t,
    emissiveIntensity: 0.12,
  });
}
function buildSugoShop() {
  const { x, z, a } = SGH,
    y = height(x, z),
    G_ = new T.Group(),
    L = [
      // さいころの 家
      ...pipsP(3.6).map((g) => g.translate(0, 1.95, -0.6)),
      part(box(4.3, 0.24, 4.3), { c: '#d8b48a', t: '#f0d8b0', p: [0, 0.1, -0.5] }),
      // カウンターと まど
      part(box(3, 1.35, 0.12), { c: '#5a2a34', t: '#8a4450', p: [0, 1.75, 1.3] }),
      ...LR((s) => [
        part(box(0.18, 1.6, 0.22), { c: '#e2374d', p: [s * 1.5, 1.75, 1.24] }),
        part(cyl(0.08, 0.08, 2.75, 8), { c: '#c8323f', p: [s * 1.95, 1.37, 2.35] }),
        // ちょうちん
        part(sph(0.3, 14, 10), { c: '#ff5a4a', t: '#ffd08a', k: 1.4, p: [s * 1.95, 2.1, 2.6], s: [1, 1.2, 1] }),
        part(cyl(0.16, 0.16, 0.8, 10), { c: '#3a2a2a', p: [s * 1.95, 2.1, 2.6] }),
      ]),
      part(box(3.7, 1, 0.9), { c: '#e2374d', t: '#ff8a8a', p: [0, 0.6, 1.65] }),
      part(box(3.95, 0.12, 1.1), { c: '#ffe99a', p: [0, 1.14, 1.68] }),
      // 赤白の ひさし
      ...range(8).map((i) =>
        part(box(0.56, 0.1, 1.7), { c: i % 2 ? '#ffffff' : '#e2374d', p: [-1.96 + i * 0.56, 2.86, 1.85], r: [0.24, 0, 0] }),
      ),
      ...range(8).map((i) =>
        part(sph(0.28, 10, 6), { c: i % 2 ? '#ffffff' : '#e2374d', p: [-1.96 + i * 0.56, 2.64, 2.68], s: [1, 0.75, 0.25] }),
      ),
      // 看板の 台
      part(box(4.5, 1.32, 0.2), { c: '#ffd34d', t: '#fff0a8', p: [0, 4.55, 0.75] }),
      ...LR((s) => [
        part(cyl(0.09, 0.09, 1.1, 8), { c: '#c8902a', p: [s * 1.3, 3.95, 0.62] }),
        part(sph(0.17, 10, 8), { c: '#e2374d', p: [s * 2.25, 5.2, 0.75] }),
        part(sph(0.17, 10, 8), { c: '#e2374d', p: [s * 2.25, 3.9, 0.75] }),
        // のぼりの さお
        part(cyl(0.05, 0.06, 3.9, 8), { c: '#f4f0e4', p: [s * 3.2, 1.95, 1.9] }),
        part(sph(0.12, 10, 8), { c: '#ffd34d', p: [s * 3.2, 3.95, 1.9] }),
      ]),
      // 景品: 真珠の山と 小さな さいころ
      ...[
        [-1.35, 0],
        [-1.05, 0],
        [-1.2, 0.18],
      ].map(([u, v], i) => part(sph(0.17, 12, 8), { c: '#ffd3e2', t: '#ffffff', k: 1.1, p: [u, 1.36, 1.6 + v] })),
      part(sph(0.17, 12, 8), { c: '#ffd34d', t: '#fff', k: 1.1, p: [-1.2, 1.62, 1.66] }),
      ...pipsP(0.38).map((g) => g.rotateY(0.5).translate(0.75, 1.39, 1.75)),
      ...pipsP(0.38).map((g) => g.rotateX(1.571).rotateY(1.1).translate(1.3, 1.39, 1.6)),
    ],
    m = new T.Mesh(merge(L), propMat);
  m.castShadow = m.receiveShadow = true;
  G_.add(m);
  // 看板と のぼり
  const col = ['#e2374d', '#2f8ac8', '#e8902a', '#2f9e5b'],
    sign = sgCloth(768, 208, (g) => {
      g.fillStyle = '#fffaf0';
      g.fillRect(0, 0, 768, 208);
      g.font = '150px "Mochiy Pop One",sans-serif';
      [...'すごろく'].forEach((c, i) => ((g.fillStyle = col[i]), g.fillText(c, 132 + i * 168, 112)));
    });
  const b = new T.Mesh(new T.PlaneGeometry(4.2, 1.137), sign);
  b.position.set(0, 4.55, 0.86);
  G_.add(b);
  LR((s) => {
    const f = new T.Mesh(
      new T.PlaneGeometry(0.85, 2.9),
      sgCloth(150, 512, (g) => {
        g.fillStyle = s < 0 ? '#e2374d' : '#2f8ac8';
        g.fillRect(0, 0, 150, 512);
        g.fillStyle = '#ffe27a';
        g.fillRect(0, 0, 150, 14);
        g.fillRect(0, 498, 150, 14);
        g.fillStyle = '#ffffff';
        g.font = '104px "Mochiy Pop One",sans-serif';
        [...'すごろく'].forEach((c, i) => g.fillText(c, 75, 78 + i * 118));
      }),
    );
    f.position.set(s * 3.2 + 0.47, 2.35, 1.9);
    f.castShadow = true;
    G_.add(f);
  });
  // 屋根の上で まわる さいころ
  const d = new T.Mesh(sgDieGeo(0.95), sgDieMat());
  d.castShadow = true;
  d.position.set(0, 6.05, 0.7);
  d.rotation.set(0.62, 0, 0.78);
  d.onBeforeRender = () => {
    d.rotation.y = U.time.value * 0.9;
    d.position.y = 6.05 + Math.sin(U.time.value * 2) * 0.12;
  };
  G_.add(d);
  G_.position.set(x, y, z);
  G_.rotation.y = a;
  scene.add(G_);
  addCollider(x - Math.sin(a) * 0.6, z - Math.cos(a) * 0.6, 2.2, y + 3.75);
  for (const s of [-1.2, 0, 1.2])
    addCollider(x + Math.cos(a) * s + Math.sin(a) * 1.7, z - Math.sin(a) * s + Math.cos(a) * 1.7, 0.75, y + 1.2);
  // 広場から お店までの マスの道
  const Q = [];
  range(7).forEach((i) => {
    const f = 3.9 + i * 1.55,
      r = -0.9 - Math.sin(i * 0.9) * 0.9,
      u = x + Math.sin(a) * f + Math.cos(a) * r,
      v = z + Math.cos(a) * f - Math.sin(a) * r,
      h = height(u, v);
    Q.push(
      part(cyl(0.72, 0.8, 0.16, 24), { c: '#ffffff', p: [u, h + 0.05, v] }),
      part(cyl(0.58, 0.58, 0.06, 24), {
        c: ['#ffd34d', '#8fd0f8', '#ff9cd0', '#7fdc9a', '#ff9a5a', '#b8a0e0', '#8fe0b8'][i],
        p: [u, h + 0.12, v],
      }),
      ...(i
        ? [part(sph(0.15, 8, 6), { c: '#fffaf0', p: [u, h + 0.15, v], s: [1, 0.4, 1] })]
        : [part(star(0.42, 0.18), { c: '#ff6fa8', p: [u, h + 0.17, v], r: [-1.571, 0, 0] })]),
    );
  });
  addProp(Q, 0, 0, 0);
}
// ---- 受付 ----
Object.assign(NPCS, {
  dice: {
    n: 'すごろくやの ダイスケ',
    at: [126.6, 215.2],
    look: {
      c: '#ffffff',
      y: '#fff4ea',
      ear: 'round',
      et: '#e2374d',
      ac: '#e2374d',
      scarf: '#ffd34d',
      hat: '#e2374d',
      tail: 'puff',
    },
    sugo: 1,
    idle: ['すごろく、やっていくかい？'],
  },
});
function sgTalk(last) {
  const n = 'すごろくやの ダイスケ',
    L = Object.keys(SGC).map((f) => [`${SGC[f].n}（${f}）`, () => sgStart(+f)]);
  say(
    n,
    [
      last
        ? `もういちど あそぶかい？ いま しんじゅは ${S.pearls} だよ。`
        : 'いらっしゃい！ しんじゅを ためるなら、すごろくだよ。どのコースにする？',
    ],
    [
      ...L,
      [
        'せつめいを 聞く',
        () =>
          say(
            n,
            [
              '参加費をはらって、きまった回数まで さいころを ふれるよ。とまったマスで もうけが ふえたり へったりするんだ。',
              '道は 6マス先までしか 見えない。その先は うらがえしさ。どんな景色が まっているかな？',
              '賞金は 先へ行くほど 大きくなる！ でも、さいころは ゴールまで 足りないことも多い。回数が ふえるマスを ねらおう。',
              '黒い「ぼっしゅう」に とまると、もうけが ぜんぶ なくなって おしまい！',
              'でも、さいころを ふるまえなら いつでも「やめて もちかえる」が できる。ここが うでの見せどころさ。',
              'ゴールすると ボーナス！ 「レア」に とまって もちかえれば、すごろくでしか もらえない宝ものが もらえるよ。',
              `ならびは 毎回かわるよ。${Object.keys(SGC)
                .map((f) => `${f}のコースの宝ものは のこり${SGR[f].filter((k) => !sgHas(k)).length}こ`)
                .join('、')}だ。`,
            ],
            () => sgTalk(),
          ),
      ],
      ['やめておく', 0],
    ],
  );
}
