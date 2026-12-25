// 新しい章の場所にしかいない生き物と魚、時間がたつと復活する宝箱
Object.assign(CRIT, {
  // にじの島
  ohashi: ['オニオオハシ', 'jungle', 'd', '', '', 'toucan', '#2f2f3f', '#ff9a2e', 'みどりの入り江に、大きなくちばし'],
  shiro: ['こどもシロクマ', 'icev', '', '', '', 'bear', '#fbfdff', '#cfe0ee', 'こおりの谷を、のっしのっし'],
  yougame: ['ヨウガンガメ', 'volcano', '', '', '', 'turtle', '#8a5a4a', '#ff7a2f', '火山の岩に、まぎれている'],
  // みなもの都
  umiushi: ['ニシキウミウシ', 'city', '', '', '', 'slug', '#4f7dff', '#ffd23f', '都のサンゴの上を、ゆっくりと'],
  anago: ['チンアナゴ', 'city', '', '', '', 'eel', '#fff3dc', '#ffa53f', '都の砂から、ひょっこり'],
  manbo: ['こどもマンボウ', 'city', '', '', '', 'sunfish', '#9fc4e8', '#eef7ff', '都の上を、のんびりただよう'],
  // 雲の王国
  hitsuji: ['くもひつじ', 'cloud', '', '', '', 'sheep', '#ffffff', '#ffdcc8', '雲の王国で、雲をもぐもぐ'],
  nijicho: ['にじいろチョウ', 'cloud', 'd', '', '', 'fly', '#ff8fc4', '#5fb8ff', '昼の雲の王国を、ひらひら'],
  hoshirisu: ['ほしくずウサギ', 'cloud', 'n', '', '', 'bunny', '#9a86ea', '#ffe27a', '夜の雲の王国で、星をあつめる'],
  kaminezu: ['かみなりハリネズミ', 'cloud', '', '', '', 'hedge', '#ffe08a', '#6a5fc0', '雲の王国を、ぱちぱち歩く'],
  sorakura: ['ソラクラゲ', 'cloud', '', '', '', 'jelly', '#ffd6f0', '#a8d8ff', '雲のあいだを、ふわりふわり'],
});
Object.assign(FISH, {
  koori: ['コオリイワナ', 'icev', '', '', '', 2, [20, 48], '#a8dcf5', '#ffffff', 'slim', 'こおりの谷の、つめたい海べ'],
  hibana: ['ヒバナフグ', 'volcano', '', '', '', 2, [15, 38], '#ff5a2a', '#ffd84d', 'ball', '火山のふもとの、あつい海べ'],
  wata: ['わたぐもフグ', 'cloud', '', '', '', 1, [14, 34], '#ffffff', '#ffe0ee', 'ball', '雲の王国の「そらの いずみ」'],
  hikouki: [
    'ヒコウキウオ',
    'cloud',
    'd',
    '',
    '',
    1,
    [20, 38],
    '#7cc4f5',
    '#ffffff',
    'slim',
    '昼の「そらの いずみ」を、すいーっと',
  ],
  hoshiuo: ['ほしくずウオ', 'cloud', 'n', '', '', 2, [10, 22], '#5a4fb0', '#ffe27a', 'disc', '夜の「そらの いずみ」で、またたく'],
  biriuna: [
    'カミナリウナギ',
    'cloud',
    '',
    'r',
    '',
    3,
    [50, 110],
    '#ffd23f',
    '#6a5fc0',
    'long',
    '雨の日の「そらの いずみ」で、びりびり',
  ],
  ryugu: [
    'にじのリュウグウ',
    'cloud',
    '',
    's',
    '',
    4,
    [180, 380],
    '#ff8fc4',
    '#8be8ff',
    'long',
    '晴れた日の「そらの いずみ」に、ごくまれに',
  ],
});
Object.assign(HOVER, { sunfish: 2.4, jelly: 0.25 });
Object.assign(FORMS, {
  toucan: (k, a, b) => [
    bl(0.23, a, [0, 0.34, 0], [0.9, 1.15, 1]),
    bl(0.17, '#fffaf0', [0, 0.42, 0.1], [0.95, 1.1, 0.85]),
    bl(0.17, a, [0, 0.66, 0.02]),
    bl(0.11, b, [0, 0.64, 0.24], [0.62, 0.75, 1.9], '#ffd84d'),
    bl(0.05, '#2a2430', [0, 0.59, 0.44], [0.6, 0.7, 0.8]),
    ...LR((s) => [bl(0.17, a, [s * 0.2, 0.36, -0.04], [0.3, 1, 0.9]), bl(0.055, '#6fd0f0', [s * 0.12, 0.71, 0.08], [0.5, 1, 1])]),
    bl(0.12, a, [0, 0.22, -0.28], [0.6, 0.3, 1.6], a, [0.4, 0, 0]),
    ...eyes(0.145, 0.71, 0.09, 0.03),
  ],
  bear: (k, a, b) => [
    ...quad(a, a, 0.14, 0.36, 0.3, b, 0.09),
    bl(0.24, a, [0, 0.62, 0.36], [1.05, 0.95, 0.95]),
    bl(0.12, '#ffffff', [0, 0.56, 0.56], [1, 0.8, 0.9]),
    bl(0.042, '#2a2430', [0, 0.6, 0.665]),
    ...LR((s) => [bl(0.08, a, [s * 0.17, 0.82, 0.3], [1, 1, 0.6]), bl(0.045, '#ffc4d0', [s * 0.17, 0.82, 0.345], [1, 1, 0.4])]),
    ...eyes(0.095, 0.67, 0.56, 0.03),
    bl(0.08, a, [0, 0.42, -0.42]),
  ],
  slug: (k, a, b) => [
    bl(0.17, a, [0, 0.13, 0], [1, 0.75, 2.1]),
    ...range(9).flatMap((i) => LR((s) => bl(0.07, b, [s * 0.17, 0.09 + Math.sin(i) * 0.02, -0.32 + i * 0.08], [0.8, 0.5, 1]))),
    ...range(5).map((i) => bl(0.045, b, [((i % 2) - 0.5) * 0.12, 0.24, -0.2 + i * 0.1], [1, 0.6, 1])),
    ...range(6).map((i) => {
      const w = (i / 6) * TAU;
      return part(cone(0.03, 0.2, 6), {
        c: '#ff7ab8',
        t: '#ffe0f0',
        p: [Math.cos(w) * 0.07, 0.32, -0.24 + Math.sin(w) * 0.07],
        r: [Math.sin(w) * 0.5, 0, -Math.cos(w) * 0.5],
      });
    }),
    ...LR((s) => part(cone(0.03, 0.18, 6), { c: '#ff7ab8', p: [s * 0.07, 0.29, 0.26], r: [0.25, 0, -s * 0.25] })),
    ...eyes(0.07, 0.17, 0.33, 0.022),
  ],
  eel: (k, a, b) =>
    [
      [0, 0, 0.72, 0],
      [0.3, -0.16, 0.5, 1.2],
      [-0.28, -0.12, 0.58, -0.8],
    ].flatMap(([x, z, h, w]) => {
      const L = [bl(0.13, '#f0dcc4', [x, 0.02, z], [1.2, 0.35, 1.2])];
      for (let i = 0; i < 7; i++)
        L.push(bl(0.062, i % 2 ? b : a, [x + Math.sin(i * 0.6 + w) * 0.035, 0.05 + (i / 6) * h, z], [1, 1.25, 1]));
      L.push(bl(0.075, a, [x + Math.sin(3.6 + w) * 0.035, h + 0.1, z + 0.045], [0.9, 0.85, 1.35]));
      return L.concat(LR((s) => bl(0.02, '#1f1a2b', [x + Math.sin(3.6 + w) * 0.035 + s * 0.055, h + 0.13, z + 0.09])));
    }),
  sunfish: (k, a, b) => [
    bl(0.46, a, [0, 0.5, 0], [0.34, 1, 0.95], b),
    part(cone(0.13, 0.5, 10), { c: a, t: b, p: [0, 1.06, -0.2], r: [-0.25, 0, 0], s: [0.3, 1, 1] }),
    part(cone(0.13, 0.5, 10), { c: b, t: a, p: [0, -0.06, -0.2], r: [Math.PI + 0.25, 0, 0], s: [0.3, 1, 1] }),
    ...range(6).map((i) => bl(0.1, a, [0, 0.2 + i * 0.12, -0.42], [0.25, 0.75, 0.8])),
    bl(0.05, '#ffb8c4', [0, 0.5, 0.45], [0.9, 1, 0.7]),
    ...LR((s) => bl(0.1, b, [s * 0.16, 0.44, 0.02], [0.25, 0.8, 1])),
    ...eyes(0.115, 0.62, 0.28, 0.045),
  ],
  sheep: (k, a, b) => [
    ...LR((s) => [1, -1].flatMap((q) => limb([s * 0.15, 0.04, q * 0.17], [s * 0.15, 0.3, q * 0.16], 0.045, 0.055, '#8f7a72', b))),
    ...range(18).map((i) => {
      const y = 1 - (i / 17) * 1.7,
        r = Math.sqrt(Math.max(0, 1 - y * y)),
        w = i * 2.4;
      return bl(0.17, '#e6ecfa', [Math.cos(w) * r * 0.24, 0.5 + y * 0.2, Math.sin(w) * r * 0.33 - 0.04], 1, a);
    }),
    bl(0.17, b, [0, 0.62, 0.36], [0.95, 1.05, 0.95]),
    ...range(6).map((i) => bl(0.085, a, [Math.cos(i * 1.05) * 0.1, 0.78, 0.32 + Math.sin(i * 1.05) * 0.08])),
    ...LR((s) => [
      bl(0.07, b, [s * 0.2, 0.66, 0.32], [1.3, 0.6, 0.6], b, [0, 0, -s * 0.4]),
      part(tor(0.07, 0.03, 8, 16, 4.6), { c: '#ffd34d', t: '#fff0a8', p: [s * 0.17, 0.77, 0.33], r: [0, s * 1.2, 0] }),
      bl(0.03, '#ff9cb0', [s * 0.1, 0.57, 0.5], [1, 0.7, 0.4]),
    ]),
    ...eyes(0.07, 0.64, 0.5, 0.028),
  ],
  hedge: (k, a, b) => [
    bl(0.24, '#fff0d2', [0, 0.22, 0.04], [0.95, 0.85, 1.15]),
    ...range(34).map((i) => {
      const u = i / 34,
        y = u,
        r = Math.sqrt(1 - y * y),
        w = i * 2.4,
        n = V3(Math.cos(w) * r, y * 0.95 + 0.1, Math.sin(w) * r - 0.35).normalize(),
        e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), n));
      return part(cone(0.05, 0.24, 5), {
        c: b,
        t: a,
        k: 1.15,
        p: [n.x * 0.27, 0.24 + n.y * 0.22, n.z * 0.27 - 0.02],
        r: [e.x, e.y, e.z],
      });
    }),
    bl(0.13, '#fff0d2', [0, 0.23, 0.27], [0.95, 0.9, 1.1]),
    bl(0.035, '#2a2430', [0, 0.25, 0.42]),
    ...LR((s) => [
      bl(0.05, '#ffd9b0', [s * 0.11, 0.35, 0.2], [1, 1, 0.5]),
      bl(0.05, '#e8b98a', [s * 0.12, 0.04, 0.12], [1, 0.6, 1.3]),
    ]),
    ...eyes(0.07, 0.29, 0.37, 0.026),
  ],
});
// ---- 雲の王国の「そらの いずみ」 ----
const POND = { i: CP.length - 1, r: 6.4 };
const pondAt = () => cp(POND.i);
function buildPond() {
  const [x, y, z] = [CP[POND.i][0], CP[POND.i][2], CP[POND.i][1]],
    L = [
      part(cyl(POND.r, POND.r, 0.1, 44), { c: '#5fb4ee', p: [x, y + 0.03, z] }),
      part(cyl(POND.r * 0.7, POND.r * 0.7, 0.1, 40), { c: '#8fd0fa', p: [x, y + 0.035, z] }),
    ],
    M = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU,
      s = 0.42 + (i % 3) * 0.12;
    M.push(
      part(sph(s, 10, 8), {
        c: '#c3cfee',
        t: '#ffffff',
        p: [x + Math.cos(a) * (POND.r + 0.1), y + s * 0.18, z + Math.sin(a) * (POND.r + 0.1)],
      }),
    );
  }
  // にじ色のはすの葉と花
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.4,
      R = POND.r * 0.78,
      p = [x + Math.cos(a) * R, y + 0.1, z + Math.sin(a) * R];
    M.push(part(cyl(0.62, 0.62, 0.05, 18, 1), { c: ['#8fe0b8', '#b8a8f5', '#ffb8d8'][i % 3], p }));
    if (i % 2)
      M.push(
        ...range(7).map((q) =>
          part(sph(0.17, 8, 6), {
            c: '#ff9cc4',
            t: '#fff0f8',
            p: [p[0] + Math.cos(q * 0.9) * 0.17, y + 0.25, p[2] + Math.sin(q * 0.9) * 0.17],
            s: [0.7, 1.3, 0.7],
          }),
        ),
        part(sph(0.12, 8, 6), { c: '#ffe27a', p: [p[0], y + 0.32, p[2]] }),
      );
  }
  skyG.add(
    new T.Mesh(merge(L), M_('#ffffff', { v: 1, r: 0.15, e: 0.25, ec: '#3f8fe0' })),
    new T.Mesh(merge(M), M_('#ffffff', { v: 1, r: 1, e: 0.15, ec: '#7f93d8' })),
  );
  const [X, Y, Z] = pondAt();
  addCollider(X, Z, POND.r - 0.35, Y + 1.2, Y - 3);
}
// 雲の王国では、いずみに向かって糸をたらす。[x, z, 水面の高さ]
function pondAhead() {
  const [X, Y, Z] = pondAt();
  if (Math.abs(P.pos.y - Y) > 2.5) return null;
  for (const d of [2.6, 3.6, 4.6]) {
    const x = P.pos.x + Math.sin(P.yaw) * d,
      z = P.pos.z + Math.cos(P.yaw) * d;
    if (hyp(x - X, z - Z) < POND.r - 1) return [x, z, Y + 0.1];
  }
  return null;
}
// 生き物の足もとの高さ
const critY = (x, z) => (P.biome == 'cloud' ? ground(x, z, P.pos.y + 1.2) : height(x, z));

// ---- 宝箱の復活 ---- 1つずつ、ばらばらに。あけてから4〜20時間のどこかで、そっと元にもどる（とじているあいだも進む）
const nowS = () => Math.floor(Date.now() / 1000);
const chestDue = (i, t) => t + Math.floor((4 + rng(i * 97 + (t % 100003))() * 16) * 3600 * (hasFac('tower') ? 0.5 : 1));
let chestT = 6;
function openChest(h) {
  S.chest[h.i] = 1;
  S.ct[h.i] = nowS();
  Snd.play('win');
  const big = Math.random() < (skill('luck') ? 0.28 : 0.12),
    n = h.amt * (big ? 4 : 1) * (fxOn('pearl') ? 2 : 1);
  puff(V3(h.x, h.y + 0.8, h.z), big ? 70 : 30, ['#ffe27a', '#fff', '#ffb8d8'], { s: big ? 6 : 3, vy: big ? 7 : 5 });
  S.pearls += n;
  toast((big ? '大あたり！ ' : '') + 'しんじゅ +' + n);
  if (h.it && !S.items[h.it]) giveItem(h.it);
  hud();
  save(1);
}
function stepChests(dt) {
  if ((chestT -= dt) > 0) return;
  chestT = 20;
  const now = nowS(),
    L = chests.filter((h) => S.chest[h.i] && now >= chestDue(h.i, S.ct[h.i] || 0));
  if (!L.length) return;
  // 長くあけて もどってきたときも、いちどに全部は もどさない
  const h = L[(Math.random() * L.length) | 0];
  for (const q of L) if (q != h) S.ct[q.i] = now - Math.floor((1 + Math.random() * 11) * 3600);
  delete S.chest[h.i];
  delete S.ct[h.i];
  if (hyp(h.x - P.pos.x, h.z - P.pos.z) < 60) puff(V3(h.x, h.y + 0.8, h.z), 24, ['#ffe27a', '#fff'], { s: 2.5, vy: 4 });
  save();
}
function cleanChest(f, o, obj) {
  const now = nowS();
  f.ct = {};
  // 時計がずれていても、先の時刻にはしない
  for (const k in f.chest)
    f.ct[k] = Math.min(now, Math.max(0, Math.floor(+obj(o.ct)[k] || 0))) || now - Math.floor(Math.random() * 7200);
}
// 新しい生き物もふくめて、ぜんぶそろったときのごほうび
ITEMS.lifecrown = {
  n: 'いきものの わっか',
  s: 'head',
  build: (f) => {
    const g = hat(ring(0.46, 0.05, '#5fae5a', 0));
    ['#ff7a9c', '#ffd34d', '#7ec8ff', '#c48bff', '#ff9a5a', '#ffffff', '#8fe0b8', '#ff9cc4'].forEach((c, i) => {
      const a = (i / 8) * TAU;
      g.add(
        mesh(sph(0.095, 12, 8), c, [Math.sin(a) * 0.46, 0.04, Math.cos(a) * 0.46], 0, [1, 0.8, 1]),
        mesh(sph(0.04, 8, 6), '#ffe27a', [Math.sin(a) * 0.52, 0.08, Math.cos(a) * 0.52]),
      );
    });
    for (const s of [-1, 1])
      g.add(
        mesh(
          sph(0.13, 12, 8),
          M_('#8be8ff', { e: 0.5, ec: '#5fb8ff' }),
          [s * 0.11, 0.24, 0.42],
          [0.2, s * 0.5, s * 0.5],
          [1, 0.75, 0.12],
        ),
      );
    g.add(mesh(sph(0.035, 8, 6), '#4a4658', [0, 0.23, 0.43], 0, [0.8, 2, 0.8]));
    f('head', g);
  },
};
BOOKGOAL.push([Object.keys(FISH).filter((k) => !isLeg(k)).length + Object.keys(CRIT).length, 'lifecrown']);
