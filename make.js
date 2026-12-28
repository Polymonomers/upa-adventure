// 素材あつめ、商品づくり、オリジナル商品の開発、自分のお店
// 素材: [名前, 色1, 色2, とれる場所, めずらしさ1..3, かわいい, きれい, ふしぎ, 形]
const MAT = {
  ki: ['もくざい', '#8a5a3c', '#c99a68', 'meadow forest marsh jungle', 1, 1, 1, 1, 'log'],
  hana: ['はなびら', '#ff8fb5', '#ffd6e4', 'meadow lake', 1, 3, 2, 0, 'flower'],
  ishi: ['いし', '#8f949c', '#c9ced4', 'meadow desert snow volcano ruin', 1, 0, 1, 1, 'rock'],
  wata: ['もめん', '#f4ede0', '#ffffff', 'meadow forest', 1, 3, 1, 0, 'tuft'],
  kinoko: ['いろきのこ', '#ff6f5a', '#ffd0a0', 'forest marsh', 1, 2, 0, 3, 'shroom'],
  nendo: ['ねんど', '#b07a5a', '#d9a884', 'marsh lake', 1, 1, 1, 1, 'rock'],
  kai: ['かいがら', '#ffb8a0', '#fff0e6', 'beach', 1, 2, 3, 0, 'shell'],
  garasu: ['すなガラス', '#8fd8c8', '#e6fff8', 'desert beach', 2, 1, 4, 1, 'crystal'],
  koori: ['とけない こおり', '#9fdcf8', '#ffffff', 'snow icev', 2, 1, 4, 2, 'crystal'],
  tsuru: ['みどりのつる', '#3f9a4a', '#b4e07a', 'jungle', 2, 2, 1, 3, 'tuft'],
  maguma: ['マグマいし', '#ff5a2a', '#ffd84d', 'volcano', 2, 0, 3, 4, 'crystal'],
  sango: ['さんごのかけら', '#ff5f8a', '#ffb0c4', 'city', 2, 3, 4, 1, 'coral'],
  hane: ['そらのはね', '#8fc4f5', '#ffffff', 'sky cloud', 2, 3, 3, 2, 'feather'],
  kumo: ['くものわた', '#dfe8ff', '#ffffff', 'cloud', 2, 4, 2, 2, 'tuft'],
  kohaku: ['こはく', '#e8952a', '#ffe08a', 'ruin valley', 3, 1, 5, 4, 'crystal'],
  kaseki: ['かせき', '#c9b48c', '#f0e4c4', 'ruin valley', 3, 1, 2, 6, 'shell'],
  tsuki: ['つきのいし', '#c9cce0', '#ffffff', 'moon', 3, 2, 4, 5, 'rock'],
  hoshi: ['ほしのしずく', '#ffd84d', '#fffbe0', 'moon cloud', 3, 5, 5, 4, 'star'],
  houseki: ['ほうせき', '#b05cff', '#ffd0ff', '*', 3, 3, 6, 3, 'crystal'],
};
const mhave = (k) => S.mat[k] || 0;
const addMat = (k, n) => (n > 0 && kz('mat', n), (S.mat[k] = clamp(mhave(k) + n, 0, 999)));
const MFORM = {
  log: (a, b) => [
    part(cyl(0.16, 0.18, 0.9, 10), { c: a, p: [0, 0.18, 0], r: [0, 0.4, Math.PI / 2] }),
    part(cyl(0.14, 0.16, 0.8, 10), { c: a, p: [0.05, 0.44, 0.05], r: [0, -0.3, Math.PI / 2] }),
    ...LR((s) =>
      part(cyl(0.13, 0.13, 0.03, 10), {
        c: b,
        p: [s * 0.45 * Math.cos(0.4), 0.18, -s * 0.45 * Math.sin(0.4)],
        r: [0, 0.4, Math.PI / 2],
      }),
    ),
  ],
  flower: (a, b) => [
    ...range(5).map((i) =>
      part(sph(0.17, 10, 8), { c: a, t: b, p: [Math.cos(i * 1.257) * 0.2, 0.32, Math.sin(i * 1.257) * 0.2], s: [1, 0.5, 1] }),
    ),
    part(sph(0.11, 10, 8), { c: '#ffd34d', p: [0, 0.37, 0] }),
    part(sph(0.2, 8, 6), { c: '#6fae5a', p: [0, 0.12, 0], s: [1.4, 0.5, 1] }),
  ],
  rock: (a, b) => [
    part(sph(0.32, 7, 5), { c: a, t: b, p: [0, 0.22, 0], s: [1.15, 0.85, 1] }),
    part(sph(0.2, 6, 5), { c: a, t: b, p: [0.32, 0.13, 0.12] }),
  ],
  tuft: (a, b) =>
    range(6).map((i) =>
      part(sph(0.17, 10, 8), {
        c: a,
        t: b,
        p: [Math.cos(i * 1.05) * 0.18 * (i ? 1 : 0), 0.2 + (i % 3) * 0.12, Math.sin(i * 1.05) * 0.18],
      }),
    ),
  shroom: (a, b) =>
    [
      [0, 0, 1],
      [0.27, 0.1, 0.65],
    ].flatMap(([x, z, s]) => [
      part(cyl(0.07 * s, 0.1 * s, 0.32 * s, 9), { c: '#fff3e0', p: [x, 0.16 * s, z] }),
      part(new T.SphereGeometry(0.24 * s, 14, 8, 0, TAU, 0, 1.6), { c: a, t: b, p: [x, 0.28 * s, z] }),
      ...range(4).map((i) =>
        part(sph(0.04 * s, 6, 5), {
          c: '#ffffff',
          p: [x + Math.cos(i * 1.6) * 0.15 * s, 0.44 * s, z + Math.sin(i * 1.6) * 0.15 * s],
        }),
      ),
    ]),
  shell: (a, b) => [
    ...range(7).map((i) =>
      part(sph(0.12, 9, 7), {
        c: i % 2 ? a : b,
        p: [Math.sin((i - 3) * 0.36) * 0.26, 0.2 + Math.cos((i - 3) * 0.36) * 0.14, 0],
        s: [0.6, 1.9, 0.6],
        r: [0, 0, -(i - 3) * 0.36],
      }),
    ),
    part(sph(0.11, 9, 7), { c: a, p: [0, 0.1, 0] }),
  ],
  crystal: (a, b) =>
    [
      [0, 0, 0.75, 0],
      [0.2, 0.05, 0.5, -0.35],
      [-0.19, 0.08, 0.44, 0.4],
      [0.03, 0.2, 0.36, 0.1],
    ].flatMap(([x, z, h, r]) => [
      part(cyl(0.1, 0.12, h * 0.65, 6), { c: a, t: b, k: 1.15, p: [x, h * 0.33, z], r: [0, 0, r] }),
      part(cone(0.1, h * 0.35, 6), { c: b, k: 1.3, p: [x - Math.sin(r) * h * 0.5, h * 0.82, z], r: [0, 0, r] }),
    ]),
  coral: (a, b) =>
    range(6).map((i) =>
      part(new T.CapsuleGeometry(0.055, 0.36, 3, 7), {
        c: a,
        t: b,
        p: [Math.sin((i - 2.5) * 0.4) * 0.24, 0.27, (i % 2) * 0.1],
        r: [0, 0, -(i - 2.5) * 0.4],
      }),
    ),
  feather: (a, b) => [
    ...range(7).flatMap((i) =>
      LR((s) =>
        part(sph(0.12 - i * 0.008, 8, 6), {
          c: a,
          t: b,
          p: [s * 0.09, 0.15 + i * 0.09, 0],
          s: [1.1, 0.5, 0.25],
          r: [0, 0, s * 0.7],
        }),
      ),
    ),
    part(cyl(0.015, 0.02, 0.8, 5), { c: '#fffaf0', p: [0, 0.4, 0] }),
  ],
  star: (a, b) => [part(star(0.36, 0.14), { c: a, t: b, k: 1.4, p: [0, 0.42, 0] })],
};
const matGeo = (k) => MFORM[MAT[k][8]](MAT[k][1], MAT[k][2]);
// ---- 素材は、歩いているまわりに あらわれる ---- さわるだけで手に入る
const matM = [];
let matT = 1,
  matMat;
const placeKey = () => (P.biome == 'home' ? 'meadow' : P.biome);
function stepMats(dt, t) {
  if ((matT -= G.dt) <= 0) {
    matT = 0.6;
    if (matM.length < 12 && !hole && !P.room && !P.ride && S.make) {
      const b = placeKey(),
        L = Object.keys(MAT).filter((k) => MAT[k][3].split(' ').includes(b)),
        W = L.map((k) => [0, 6, 4, 1.6][MAT[k][4]]);
      let q = Math.random() * W.reduce((a, c) => a + c, 0),
        k = L[W.findIndex((w) => (q -= w) < 0)];
      if (L.length && Math.random() < 0.025) k = 'houseki';
      if (k)
        for (let i = 0; i < 10; i++) {
          const a = Math.random() * TAU,
            d = 9 + (magR() && magR() - 5) + Math.random() * (magR() ? 14 : 22), // ひきよせる広さの外に出す
            x = P.pos.x + Math.cos(a) * d,
            z = P.pos.z + Math.sin(a) * d,
            y = critY(x, z);
          if ((dimAt() == 'old' || dimAt() == 'isle') && (y < 0.25 || slopeAt(x, z) > 0.9)) continue; // 水の中と がけは さける
          if (dimAt() || b == 'cloud' ? Math.abs(y - P.pos.y) > 7 : b != 'city' && (y < 0.25 || slopeAt(x, z) > 0.9)) continue;
          if (inTown(x, z, 60) || HOMES.some((h) => hyp(x - h.x, z - h.z) < 18)) continue;
          matMat ??= M_('#ffffff', { v: 1, e: 0.22, r: 0.6 });
          const m = new T.Mesh(merge(matGeo(k)), matMat);
          m.castShadow = true;
          m.scale.setScalar(1.35);
          place(m, x, y, z, a);
          matM.push({ k, m, o: a, y });
          break;
        }
    }
  }
  for (let i = matM.length - 1; i >= 0; i--) {
    const c = matM[i],
      p = c.m.position,
      d = hyp(p.x - P.pos.x, p.z - P.pos.z),
      wide = P.mt?.d.nose && d < magR(), // ツチノコは、とおくの物も ぱっと拾う
      get = (d < (wide ? 99 : 1.7) && Math.abs(p.y - P.pos.y) < (wide ? 16 : 3.2)) || p2near(p.x, p.y, p.z, 1.7);
    if (c.suck || c.mag) continue; // ブラックホールに すわれているところ
    if (c.pop != null) {
      c.pop = Math.min(1, c.pop + dt * 1.7);
      p.lerpVectors(c.a, c.b, c.pop);
      p.y += Math.sin(c.pop * Math.PI) * 3;
      if (c.pop < 1) continue;
      c.pop = null;
    }
    p.y = c.y + Math.abs(Math.sin(t * 1.8 + c.o)) * 0.14;
    c.m.rotation.y = t * 0.7 + c.o;
    if (Math.random() < dt * 0.8) puff(V3(p.x, p.y + 0.8, p.z), 1, ['#fff6c0'], { s: 0.4, vy: 0.8, g: 0, sz: 0.16, l: 0.9 });
    if (get && !talk.on) {
      const n = 1 + (Math.random() < 0.45 ? 1 : 0) + (skill('gather') ? 1 : 0),
        first = !(c.k in S.mat);
      addMat(c.k, n);
      Snd.play('pearl');
      puff(p, 12, [MAT[c.k][1], MAT[c.k][2], '#fff'], { s: 2.4, vy: 2.4 });
      if (first) toast(`あたらしい素材「${MAT[c.k][0]}」を 見つけた！`);
      else matSay(c.k, n);
    }
    if (get || d > (hole ? 90 : 52) || P.room || P.ride) {
      scene.remove(c.m);
      c.m.geometry.dispose();
      matM.splice(i, 1);
    }
  }
}
// ひろったものは、まとめて小さく知らせる
let matMsg = null;
function getPearl(n) {
  S.pearls += n;
  $('#pn').textContent = S.pearls;
  matSay('pearl', n);
}
function matSay(k, n) {
  matMsg ??= { t: 0, L: {}, max: 4 };
  matMsg.L[k] = (matMsg.L[k] || 0) + n;
  matMsg.t = 1.1;
}
function stepMatSay(dt) {
  if (!matMsg) return;
  matMsg.max -= dt;
  if ((matMsg.t -= dt) > 0 && matMsg.max > 0) return;
  toast(
    Object.entries(matMsg.L)
      .map(([k, n]) => `${k == 'pearl' ? 'しんじゅ' : MAT[k][0]} +${n}`)
      .join('　'),
  );
  matMsg = null;
}

// ---- 商品 ----
// 形: [名前, かわいい・きれい・ふしぎの得意, ねだんの重み, 作り]
const GOOD = {
  plush: [
    'ぬいぐるみ',
    [3, 1, 1],
    1.1,
    (a, b, c) => [
      bl(0.3, a, [0, 0.3, 0], [1, 1, 0.9], b),
      bl(0.26, a, [0, 0.72, 0.02], [1.1, 0.95, 1], b),
      ...LR((s) => [
        bl(0.1, c, [s * 0.2, 0.95, 0]),
        bl(0.09, a, [s * 0.3, 0.38, 0.1]),
        bl(0.1, c, [s * 0.14, 0.08, 0.14], [1, 0.7, 1.3]),
        bl(0.032, '#2a1a2b', [s * 0.1, 0.75, 0.25]),
      ]),
      bl(0.07, c, [0, 0.66, 0.26], [1, 0.75, 0.6]),
    ],
  ],
  toy: [
    'おもちゃ',
    [2, 1, 2],
    1,
    (a, b, c) => [
      part(box(0.8, 0.26, 0.42), { c: a, t: b, p: [0, 0.32, 0] }),
      part(box(0.38, 0.28, 0.38), { c: b, p: [-0.12, 0.58, 0] }),
      part(cone(0.16, 0.2, 12), { c, p: [0.3, 0.55, 0] }),
      ...LR((s) => LR((q) => part(cyl(0.13, 0.13, 0.08, 14), { c, p: [s * 0.25, 0.14, q * 0.24], r: [Math.PI / 2, 0, 0] }))),
    ],
  ],
  neck: [
    'アクセサリー',
    [1, 3, 1],
    1.3,
    (a, b, c) => [
      part(tor(0.32, 0.035, 8, 30), { c: '#ffd34d', p: [0, 0.5, 0] }),
      ...range(9).map((i) =>
        bl(0.075, i % 2 ? a : c, [Math.sin((i - 4) * 0.33) * 0.33, 0.5 - Math.cos((i - 4) * 0.33) * 0.33, 0.03], 1, b),
      ),
      part(sph(0.13, 6, 5), { c: a, t: b, k: 1.3, p: [0, 0.06, 0.05] }),
    ],
  ],
  lamp: [
    'ランプ',
    [1, 2, 2],
    1.4,
    (a, b, c) => [
      part(cyl(0.24, 0.3, 0.1, 16), { c, p: [0, 0.05, 0] }),
      part(cyl(0.05, 0.05, 0.45, 8), { c, p: [0, 0.3, 0] }),
      part(cyl(0.18, 0.36, 0.36, 18), { c: a, t: b, k: 1.35, p: [0, 0.68, 0] }),
      bl(0.06, c, [0, 0.9, 0]),
    ],
  ],
  cup: [
    'うつわ',
    [1, 2, 1],
    0.9,
    (a, b, c) => [
      part(cyl(0.3, 0.2, 0.42, 20), { c: a, t: b, p: [0, 0.24, 0] }),
      part(cyl(0.27, 0.27, 0.02, 20), { c: '#8a5a3c', p: [0, 0.45, 0] }),
      part(tor(0.13, 0.04, 8, 18, 4), { c, p: [0.32, 0.26, 0], r: [0, 0, -1.9] }),
      ...range(6).map((i) => bl(0.05, c, [Math.cos(i * 1.05) * 0.26, 0.28, Math.sin(i * 1.05) * 0.26])),
    ],
  ],
  box: [
    'オルゴール',
    [2, 2, 3],
    1.6,
    (a, b, c) => [
      part(box(0.66, 0.3, 0.5), { c: a, t: b, p: [0, 0.15, 0] }),
      part(box(0.66, 0.06, 0.5), { c: a, p: [0, 0.48, -0.26], r: [1.15, 0, 0] }),
      part(cyl(0.2, 0.2, 0.04, 16), { c: '#ffd34d', p: [0, 0.33, 0] }),
      bl(0.09, c, [0, 0.46, 0], [1, 1.3, 1], b),
      bl(0.075, c, [0, 0.63, 0]),
    ],
  ],
  sweet: [
    'おかし',
    [3, 2, 1],
    0.9,
    (a, b, c) => [
      part(cyl(0.32, 0.34, 0.24, 20), { c: '#e0b070', p: [0, 0.14, 0] }),
      part(cyl(0.33, 0.33, 0.12, 20), { c: a, t: b, p: [0, 0.32, 0] }),
      ...range(7).map((i) => bl(0.09, i % 2 ? c : b, [Math.cos(i * 0.9) * 0.23, 0.42, Math.sin(i * 0.9) * 0.23])),
      bl(0.12, c, [0, 0.48, 0]),
    ],
  ],
  bouq: [
    'かざり',
    [2, 3, 1],
    1.1,
    (a, b, c) => [
      part(cone(0.24, 0.55, 14), { c: '#fff3e2', p: [0, 0.28, 0], r: [Math.PI, 0, 0] }),
      ...range(9).map((i) =>
        bl(
          0.13,
          i % 3 ? a : c,
          [Math.cos(i * 2.4) * 0.07 * i ** 0.6, 0.66 + (i % 2) * 0.08, Math.sin(i * 2.4) * 0.07 * i ** 0.6],
          1,
          b,
        ),
      ),
      part(tor(0.13, 0.035, 6, 16), { c, p: [0, 0.36, 0], r: [Math.PI / 2, 0, 0] }),
    ],
  ],
  book: [
    'えほん',
    [1, 1, 3],
    1.2,
    (a, b, c) => [
      part(box(0.56, 0.12, 0.74), { c: a, t: b, p: [0, 0.38, 0], r: [1.15, 0, 0] }),
      part(box(0.5, 0.08, 0.7), { c: '#fffaf0', p: [0.02, 0.38, 0.01], r: [1.15, 0, 0] }),
      part(star(0.15, 0.04), { c, k: 1.2, p: [0, 0.42, 0.13], r: [-0.42, 0, 0] }),
      part(box(0.4, 0.06, 0.3), { c: '#8a5a3c', p: [0, 0.03, 0] }),
    ],
  ],
  wind: [
    'モビール',
    [1, 3, 2],
    1.3,
    (a, b, c) => [
      part(cyl(0.02, 0.02, 1, 6), { c: '#8a5a3c', p: [0, 0.5, -0.1] }),
      part(cyl(0.2, 0.24, 0.06, 14), { c: '#8a5a3c', p: [0, 0.03, -0.1] }),
      part(tor(0.26, 0.025, 6, 24), { c, p: [0, 0.95, 0], r: [Math.PI / 2, 0, 0] }),
      ...range(6).flatMap((i) => [
        part(cyl(0.006, 0.006, 0.3 + (i % 3) * 0.1, 4), {
          c: '#fff',
          p: [Math.cos(i * 1.05) * 0.26, 0.78 - (i % 3) * 0.05, Math.sin(i * 1.05) * 0.26],
        }),
        part(sph(0.075, 6, 5), {
          c: i % 2 ? a : c,
          t: b,
          k: 1.2,
          p: [Math.cos(i * 1.05) * 0.26, 0.6 - (i % 3) * 0.1, Math.sin(i * 1.05) * 0.26],
        }),
      ]),
    ],
  ],
};
// はじめから作れる商品: [名前, 形, 素材3つ]
const PROD = {
  p0: ['木のくるま', 'toy', ['ki', 'ki', 'ishi']],
  p1: ['はなかざり', 'bouq', ['hana', 'hana', 'wata']],
  p2: ['もめんの うさぎ', 'plush', ['wata', 'wata', 'hana']],
  p3: ['ゆのみ', 'cup', ['nendo', 'nendo', 'ki']],
  p4: ['きのこランプ', 'lamp', ['kinoko', 'kinoko', 'ki']],
  p5: ['かいがらの ネックレス', 'neck', ['kai', 'kai', 'wata']],
  p6: ['ガラスの ふうりん', 'wind', ['garasu', 'garasu', 'ki']],
  p7: ['ゆきの グラス', 'cup', ['koori', 'garasu', 'garasu']],
  p8: ['ジャングルの えほん', 'book', ['tsuru', 'ki', 'wata']],
  p9: ['マグマの ランプ', 'lamp', ['maguma', 'maguma', 'garasu']],
  p10: ['さんごの ゆびわ', 'neck', ['sango', 'kai', 'garasu']],
  p11: ['くもの ぬいぐるみ', 'plush', ['kumo', 'kumo', 'hane']],
  p12: ['はねの オルゴール', 'box', ['hane', 'ki', 'garasu']],
  p13: ['きょうりゅうの たまご', 'toy', ['kaseki', 'kohaku', 'nendo']],
  p14: ['つきの ランプ', 'lamp', ['tsuki', 'tsuki', 'garasu']],
  p15: ['ほしの ネックレス', 'neck', ['hoshi', 'hoshi', 'houseki']],
};
const OPMAX = 12;
const prodOf = (id) => {
  const o = S.op[id];
  return o
    ? { n: o.n, f: o.f, m: o.m, c: INK[o.c], own: 1 }
    : PROD[id]
      ? { n: PROD[id][0], f: PROD[id][1], m: PROD[id][2] }
      : null;
};
// とくべつな組みあわせ: 素材3つがそろうと、ひらめきボーナス
const SPARK = [
  [['hana', 'wata', 'kumo'], 'ふわふわ夢ごこち'],
  [['kai', 'sango', 'garasu'], 'うみの宝石箱'],
  [['koori', 'maguma', 'garasu'], '氷と炎のひみつ'],
  [['hane', 'kumo', 'hoshi'], 'そらの贈りもの'],
  [['ki', 'kinoko', 'tsuru'], '森のささやき'],
  [['kaseki', 'kohaku', 'nendo'], '太古のロマン'],
  [['tsuki', 'hoshi', 'houseki'], '宇宙のかがやき'],
  [['nendo', 'hana', 'kai'], '島のおもいで'],
  [['ishi', 'kinoko', 'tsuki'], 'なぞの発明'],
];
const sparkOf = (m) => SPARK.find(([L]) => L.every((k) => m.includes(k)))?.[1];
// 商品の点数: かわいい・きれい・ふしぎ、星の数、ねだん
function rate(p) {
  const G_ = GOOD[p.f],
    v = [5, 6, 7].map((i, j) => p.m.reduce((a, k) => a + MAT[k][i], 0) * (1 + (G_[1][j] - 1) * 0.28)),
    kinds = new Set(p.m).size,
    sp = sparkOf(p.m),
    rare = p.m.reduce((a, k) => a + [0, 1, 2.4, 5][MAT[k][4]], 0),
    pts = Math.max(...v) * 1.25 + v.reduce((a, c) => a + c, 0) * 0.32 + (kinds == 3 ? 2 : 0) + (sp ? 7 : 0),
    stars = clamp(Math.ceil(pts / 6.2), 1, 5);
  return {
    v: v.map((x) => Math.round(x)),
    stars,
    sp,
    price: Math.max(6, Math.round((6 + rare * 4.2 + pts * 1.15) * G_[2])),
    best: v.indexOf(Math.max(...v)),
  };
}
const VNAME = ['かわいい', 'きれい', 'ふしぎ'];
// その日のはやり: 形と、好みがかわる
const trend = () => {
  const r = rng(Math.floor(Date.now() / 864e5) * 13 + 5);
  return { f: Object.keys(GOOD)[(r() * 10) | 0], v: (r() * 3) | 0 };
};
const goodGeo = (id, p = prodOf(id)) => {
  const [a, b, c] = p.m.map((k) => MAT[k]);
  return GOOD[p.f][3](p.c || a[1], a[2], p.m[1] == p.m[0] ? c[1] : b[1]);
};
const needs = (p) => p.m.reduce((a, k) => ((a[k] = (a[k] || 0) + 2), a), {});
const canMake = (p) => Object.entries(needs(p)).every(([k, n]) => mhave(k) >= n);
// 素材の 書きかたは、どの画面でも「名前 使う数/もっている数」
const useT = (n, use, own) => `${n} ${use}/${own}`;
const needMat = (o) =>
  Object.entries(o)
    .map(([k, n]) => `<span class="${mhave(k) >= n ? '' : 'ng'}">${useT(MAT[k][0], n, mhave(k))}</span>`)
    .join('');
function makeGood(id) {
  const p = prodOf(id);
  if (!canMake(p)) return;
  const save_ = skill('craft') && Math.random() < 0.3;
  if (!save_) for (const [k, n] of Object.entries(needs(p))) S.mat[k] -= n;
  const n = 1 + (hasFac('atelier') && Math.random() < 0.5 ? 1 : 0);
  S.stock[id] = Math.min(99, (S.stock[id] || 0) + n);
  Snd.play('got');
  toast(`「${p.n}」が ${n}こ できた！${save_ ? ' 素材は へらなかった！' : ''}`);
  save(1);
}
// ---- 店 ---- たな: { p: 商品, n: 数, pr: 0 やすく 1 ふつう 2 たかく }
const SHELF = () => 4 + Math.min(4, townRank()) * 2;
const PR = [
  ['おてごろ', 0.75, 1.7],
  ['ふつう', 1, 1],
  ['ごうか', 1.45, 0.5],
];
// 1人のお客さんが来て、買うかどうか
function customer(quiet) {
  const L = S.shop.sh.filter((s) => s.n > 0);
  if (!L.length) return 0;
  const t = trend(),
    s = L[(Math.random() * L.length) | 0],
    p = prodOf(s.p);
  if (!p) return 0;
  const r = rate(p),
    hot = (p.f == t.f ? 1.4 : 1) * (r.best == t.v ? 1.2 : 1);
  if (Math.random() > (0.2 + r.stars * 0.09) * PR[s.pr][2] * hot) return 0;
  const pay = Math.round(r.price * PR[s.pr][1] * (p.f == t.f ? 1.3 : 1) * (skill('sell') ? 1.2 : 1));
  s.n--;
  S.pearls += pay;
  S.shop.sold++;
  S.shop.sum += pay;
  S.shop.log.unshift([p.n, pay]);
  S.shop.log.length = Math.min(8, S.shop.log.length);
  if (!s.n) S.shop.sh.splice(S.shop.sh.indexOf(s), 1), (shopKey = '');
  if (!quiet) {
    Snd.play('pearl');
    toast(`お店で「${p.n}」が うれた！ しんじゅ +${pay}`);
    if (inTown(P.pos.x, P.pos.z, 60)) puff(shopAt(0, 2.4, 2), 24, ['#ffe27a', '#fff', '#ffb8d8'], { s: 3, vy: 4 });
    hud();
  }
  return pay;
}
let shopT = 25;
const visitGap = () =>
  60 /
  (1 + Object.keys(S.town.r).length * 0.12 + Math.min(330, townScore()) * 0.012) /
  (hasFac('dept') ? 1.5 : 1) /
  (skill('robo') ? 1.3 : 1); // 秒
function stepShop(dt) {
  if (!S.make || (shopT -= dt) > 0) return;
  shopT = visitGap() * (0.6 + Math.random() * 0.8);
  S.shop.t = nowS();
  customer(!!(talk.on || P.fish || bs || race || ta || G.mini));
}
// るすのあいだに来たお客さん（8時間ぶんまで。店番なので、ゆっくり）
function awayShop() {
  if (!S.make) return;
  const gone = Math.min(8 * 3600, nowS() - (S.shop.t || nowS()));
  S.shop.t = nowS();
  let sum = 0,
    n = 0;
  for (let i = 0; i < gone / (visitGap() * (skill('dash') ? 8 : 12)); i++) {
    const v = customer(1);
    if (v) n++, (sum += v);
  }
  if (n)
    setTimeout(
      () =>
        popup({
          lead: 'おかえりなさい！',
          title: 'るすばんの うりあげ',
          text: `お店で ${n}こ うれて、しんじゅ ${sum} が 入ったよ！`,
          btn: 'やったね',
          done: hud,
        }),
      900,
    );
}
// ---- 店の画面 ----
let shTab = 'put',
  dev = null;
const stars5 = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);
MORE.myshop = (b) => {
  const t = trend(),
    ids = [...Object.keys(S.op), ...Object.keys(PROD)],
    T_ = { put: 'ならべる', make: 'つくる', dev: '開発', mats: '素材', log: 'きろく' };
  let h = `<h2>${esc(S.town.n || 'うぱ')}の おみせ</h2><div class="row"><span>しんじゅ <b>${S.pearls}</b></span><span>うれた数 ${S.shop.sold}</span></div><p class="hot">きょうの はやり：<b>${GOOD[t.f][0]}</b> と <b>${VNAME[t.v]}もの</b></p><div class="slots">${Object.entries(
    T_,
  )
    .map(([k, n]) => `<button data-st="${k}" aria-pressed="${shTab == k}">${n}</button>`)
    .join('')}</div>`;
  if (shTab == 'put') {
    const N = SHELF();
    h += `<p>たなは ${S.shop.sh.length} / ${N}。町が大きくなると ふえます。お客さんは、ゲームをしていない間も 来てくれます。</p>${S.shop.sh
      .map((s, i) => {
        const p = prodOf(s.p),
          r = rate(p);
        return `<div class="q row pt"><canvas data-y="g_${s.p}" width="160" height="160"></canvas><span>${esc(p.n)} ×${s.n}<small>${stars5(r.stars)}　しんじゅ${Math.round(r.price * PR[s.pr][1])}</small><span class="prs">${PR.map((q, j) => `<button class="mini" data-pr="${i},${j}" aria-pressed="${s.pr == j}">${q[0]}</button>`).join('')}</span></span><button class="mini" data-back="${i}">さげる</button></div>`;
      })
      .join('')}<h2>そうこ</h2>${
      Object.keys(S.stock)
        .filter((k) => S.stock[k] && prodOf(k))
        .map(
          (k) =>
            `<div class="q row pt"><canvas data-y="g_${k}" width="160" height="160"></canvas><span>${esc(prodOf(k).n)} ×${S.stock[k]}<small>${stars5(rate(prodOf(k)).stars)}</small></span><button class="mini w" data-out="${k}" ${S.shop.sh.length >= N && !S.shop.sh.some((s) => s.p == k) ? 'disabled' : ''}>ならべる</button></div>`,
        )
        .join('') || '<p>まだ なにもありません。「つくる」で 商品を作ろう。</p>'
    }`;
  } else if (shTab == 'make')
    h += `<p>素材は、いろいろな場所を歩くと 落ちています。きらきら光るものに さわるだけ。数は「使う数 / もっている数」です。</p>${ids
      .map((k) => {
        const p = prodOf(k),
          r = rate(p),
          known = p.own || p.m.every((m) => m in S.mat);
        return known
          ? `<div class="q row pt"><canvas data-y="g_${k}" width="160" height="160"></canvas><span>${esc(p.n)}${p.own ? '<b class="own">オリジナル</b>' : ''}<small>${GOOD[p.f][0]}　${stars5(r.stars)}　しんじゅ${r.price}</small><small class="nd">${needMat(needs(p))}</small></span><button class="mini w" data-mk="${k}" ${canMake(p) ? '' : 'disabled'}>つくる</button></div>`
          : `<div class="q row pt no2"><span class="qq">？</span><span>？？？<small>まだ見つけていない素材がいるみたい（${[...new Set(p.m.filter((m) => !(m in S.mat)).map((m) => BIOME_NAME[MAT[m][3].split(' ')[0]] || 'どこか'))].join('・')}）</small></span></div>`;
      })
      .join('')}`;
  else if (shTab == 'dev') {
    dev ??= { f: 'plush', m: [null, null, null], c: 4, n: '' };
    const full = Object.keys(S.op).length >= OPMAX,
      ok = dev.m.every(Boolean),
      own = Object.keys(MAT).filter((k) => k in S.mat);
    h += `<p>形と 素材3つを えらんで、自分だけの商品を 考えよう。組みあわせで 点数がかわります。とくべつな組みあわせも あるみたい……？</p><h2>1. 形</h2><div class="slots">${Object.entries(
      GOOD,
    )
      .map(([k, g]) => `<button data-df="${k}" aria-pressed="${dev.f == k}">${g[0]}</button>`)
      .join(
        '',
      )}</div><h2>2. 素材</h2><div class="trio">${dev.m.map((m, i) => `<button data-dm="${i}">${m ? `<canvas data-y="m_${m}" width="160" height="160"></canvas>${MAT[m][0]}` : '<b>＋</b>えらぶ'}</button>`).join('')}</div>${`<div class="grid g5">${own
      .map(
        (k) =>
          `<button class="it" data-da="${k}"><canvas data-y="m_${k}" width="160" height="160"></canvas><b>${MAT[k][0]}</b><small>${
            VNAME.map((v, i) => (MAT[k][5 + i] >= 3 ? v : ''))
              .filter(Boolean)
              .join('・') || 'ふつう'
          }</small></button>`,
      )
      .join(
        '',
      )}</div>`}<h2>3. 色</h2><div class="sws">${INK.map((c, i) => (i ? `<button data-dc="${i}" aria-pressed="${dev.c == i}" style="background:${c}" aria-label="色${i}"></button>` : '')).join('')}</div>`;
    if (ok) {
      const p = { f: dev.f, m: dev.m, c: INK[dev.c], n: dev.n || 'しさく品' },
        r = rate(p);
      h += `<div class="q proto"><canvas id="proto" width="320" height="240"></canvas>${r.sp ? `<p class="spark">ひらめき！「${r.sp}」</p>` : ''}<b class="st5">${stars5(r.stars)}</b>${VNAME.map((v, i) => `<div class="bar"><span>${v}</span><i><u style="width:${Math.min(100, r.v[i] * 4)}%"></u></i></div>`).join('')}<small>おすすめの ねだん　しんじゅ${r.price}</small></div><div class="row"><label for="dn">商品の名前</label><input id="dn" type="text" maxlength="12" placeholder="12文字まで" value="${esc(dev.n)}" autocomplete="off"></div><button class="btn" id="dok" ${full || !canMake(p) ? 'disabled' : ''}>${full ? '開発したものが いっぱいです' : canMake(p) ? 'かんせい！ 商品にする' : '素材が たりません（各2こずつ）'}</button>`;
    }
    const my = Object.keys(S.op);
    if (my.length)
      h += `<h2>開発した商品 <small>${my.length} / ${OPMAX}</small></h2>${my.map((k) => `<div class="q row pt"><canvas data-y="g_${k}" width="160" height="160"></canvas><span><input class="nm" data-on="${k}" type="text" maxlength="12" value="${esc(S.op[k].n)}" aria-label="なまえ" autocomplete="off"><small>${stars5(rate(prodOf(k)).stars)}</small></span><button class="mini" data-ox="${k}">やめる</button></div>`).join('')}`;
  } else if (shTab == 'mats')
    h += `<div class="grid">${Object.keys(MAT)
      .map((k) =>
        k in S.mat
          ? `<div class="it"><canvas data-y="m_${k}" width="160" height="160"></canvas><b>${MAT[k][0]}</b><small>×${mhave(k)}</small></div>`
          : `<div class="it bk no"><b class="qq">？</b><small>${
              MAT[k][3] == '*'
                ? 'どこかに、ごくまれに'
                : MAT[k][3]
                    .split(' ')
                    .map((p) => BIOME_NAME[p])
                    .slice(0, 2)
                    .join('・')
            }</small></div>`,
      )
      .join('')}</div>`;
  else
    h += `<div class="q"><b>うりあげの合計　しんじゅ ${S.shop.sum}</b><small>うれた数 ${S.shop.sold}こ</small></div>${S.shop.log.map(([n, v]) => `<div class="q row"><span>${esc(n)}</span><b>+${v}</b></div>`).join('') || '<p>まだ うれていません。</p>'}`;
  b.innerHTML = h;
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e, Object.values(e.dataset)[0]))),
    done = () => ((shopKey = ''), save(1), redraw());
  on('[data-st]', (e, k) => ((shTab = k), Snd.play('ui'), drawPanel(), ($('#pb').scrollTop = 0)));
  on('[data-pr]', (e, v) => {
    const [i, j] = v.split(',').map(Number);
    S.shop.sh[i].pr = j;
    Snd.play('ui');
    done();
  });
  on('[data-back]', (e, i) => {
    const [s] = S.shop.sh.splice(+i, 1);
    S.stock[s.p] = Math.min(99, (S.stock[s.p] || 0) + s.n);
    Snd.play('ui');
    done();
  });
  on('[data-out]', (e, k) => {
    const s = S.shop.sh.find((q) => q.p == k);
    if (s) s.n = Math.min(99, s.n + S.stock[k]);
    else S.shop.sh.push({ p: k, n: S.stock[k], pr: 1 });
    delete S.stock[k];
    Snd.play('got');
    done();
  });
  on('[data-mk]', (e, k) => (makeGood(k), redraw()));
  on('[data-df]', (e, k) => ((dev.f = k), Snd.play('ui'), redraw()));
  on('[data-dm]', (e, i) => ((dev.m[+i] = null), Snd.play('ui'), redraw()));
  on('[data-da]', (e, k) => {
    const i = dev.m.indexOf(null);
    dev.m[i < 0 ? 2 : i] = k;
    Snd.play('pearl');
    redraw();
  });
  on('[data-dc]', (e, i) => ((dev.c = +i), Snd.play('ui'), redraw()));
  const dn = $('#dn');
  if (dn) dn.oninput = () => (dev.n = dn.value);
  if (dn) dn.onblur = () => scrollTo(0, 0);
  on('#dok', () => {
    const p = { f: dev.f, m: [...dev.m], c: dev.c, n: cleanName(dev.n, 12) || GOOD[dev.f][0] + (S.opn + 1) };
    if (!canMake(p)) return;
    for (const [k, n] of Object.entries(needs(p))) S.mat[k] -= n;
    const id = 'o' + ++S.opn;
    S.op[id] = p;
    S.stock[id] = 1;
    const r = rate(prodOf(id));
    S.shop.best = Math.max(S.shop.best || 0, r.stars);
    dev = null;
    Snd.play('win');
    P.dance = 2.5;
    toast(`新商品「${p.n}」 ${stars5(r.stars)} が かんせい！`);
    save(1);
    drawPanel();
  });
  const sure = {};
  on('[data-ox]', (e, k) => {
    if (!sure[k]) return (sure[k] = 1), (e.textContent = 'もういちど');
    delete S.op[k];
    delete S.stock[k];
    S.shop.sh = S.shop.sh.filter((s) => s.p != k);
    done();
  });
  for (const e of b.querySelectorAll('[data-on]'))
    e.onchange = () => {
      S.op[e.dataset.on].n = e.value = cleanName(e.value, 12) || 'オリジナル';
      save(1);
      scrollTo(0, 0);
    };
  thumbQ = [...b.querySelectorAll('[data-y]')];
  if ($('#proto')) drawProto($('#proto'), { f: dev.f, m: dev.m, c: INK[dev.c] });
};
function drawProto(c, p) {
  if (!thumbs) openThumbs();
  const { r, s, h, c: q } = thumbs,
    m = new T.Mesh(merge(goodGeo(0, p)), propMat);
  h.g.visible = false;
  s.add(m);
  q.position.set(1.3, 1.35, 2.5);
  q.lookAt(0, 0.45, 0);
  r.render(s, q);
  s.remove(m);
  h.g.visible = true;
  m.geometry.dispose();
  const g = c.getContext('2d');
  g.clearRect(0, 0, 320, 240);
  g.drawImage(r.domElement, 40, 0, 240, 240);
}
// 店先にならぶ商品
let shopKey = '',
  shopM = null;
function drawShelf() {
  const k = S.make && S.shop.sh.map((s) => s.p + (S.op[s.p]?.c ?? '')).join();
  if (k === shopKey) return;
  shopKey = k;
  if (shopM) scene.remove(shopM), shopM.geometry.dispose(), (shopM = null);
  if (!k) return;
  const L = S.shop.sh.flatMap((s, i) =>
    goodGeo(s.p).map((g) => g.scale(0.82, 0.82, 0.82).translate(-2.1 + (i % 6) * 0.84, i < 6 ? 1.02 : 1.98, i < 6 ? 0.55 : -0.2)),
  );
  shopM = new T.Mesh(merge(L), propMat);
  shopM.castShadow = true;
  shopM.position.copy(shopAt(0, 0, 0));
  shopM.rotation.y = SHOP_A;
  scene.add(shopM);
}
const freshMake = () => ({
  make: 0,
  mat: {},
  stock: {},
  op: {},
  opn: 0,
  shop: { sh: [], sold: 0, sum: 0, log: [], best: 0, t: 0 },
});
function cleanMake(o, f, num, obj) {
  Object.assign(f, freshMake());
  const int = (v, hi) => Math.round(num(v, 0, hi, 0));
  f.make = o.make ? 1 : 0;
  for (const k in MAT) if (k in obj(o.mat)) f.mat[k] = int(o.mat[k], 999);
  f.opn = int(o.opn, 9999);
  for (const k of Object.keys(obj(o.op)).slice(0, OPMAX)) {
    const p = obj(o.op[k]);
    if (
      !/^o\d{1,4}$/.test(k) ||
      !Object.keys(GOOD).includes(p.f) ||
      !Array.isArray(p.m) ||
      p.m.length != 3 ||
      !p.m.every((m) => Object.keys(MAT).includes(m))
    )
      continue;
    f.op[k] = { f: p.f, m: [...p.m], c: Math.max(1, int(p.c, 15)), n: cleanName(p.n, 12) || 'オリジナル' };
    f.opn = Math.max(f.opn, +k.slice(1));
  }
  const okp = (k) => typeof k == 'string' && (Object.keys(PROD).includes(k) || !!f.op[k]);
  for (const k of Object.keys(obj(o.stock))) if (okp(k) && int(o.stock[k], 99)) f.stock[k] = int(o.stock[k], 99);
  const s = obj(o.shop);
  if (Array.isArray(s.sh))
    f.shop.sh = s.sh
      .filter((q) => q && okp(q.p) && int(q.n, 99))
      .slice(0, 12)
      .map((q) => ({ p: q.p, n: int(q.n, 99), pr: int(q.pr, 2) }));
  Object.assign(f.shop, {
    sold: int(s.sold, 1e6),
    sum: int(s.sum, 1e8),
    best: int(s.best, 5),
    t: Math.min(nowS(), int(s.t, 1e11)),
  });
  if (Array.isArray(s.log))
    f.shop.log = s.log
      .filter((q) => Array.isArray(q))
      .slice(0, 8)
      .map((q) => [cleanName(q[0], 14), int(q[1], 1e5)]);
}
