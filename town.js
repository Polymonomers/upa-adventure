// 自分の町: 素材で施設を建てて、各地の住人をスカウトする
const TOWNR = 58;
const townY = () => height(TOWN.x, TOWN.z);
const inTown = (x, z, r = TOWNR) => hyp(x - TOWN.x, z - TOWN.z) < r;
WAYS.push(['じぶんの町', TOWN.x - 9, TOWN.z - 8]);
const TOWNWAY = WAYS.length - 1;
KEEP.push({ x: TOWN.x, z: TOWN.z, r: 59 });
const ONS = {},
  ONR = {};
// 前の版の区画。古いセーブの町を 読みこむときに使う（いまは machi.js で自由に置ける）
const PLOTS = [...range8(8, 17.5, 0.3927), ...range8(12, 34, 0.2618)].filter(([x, z]) => !(Math.abs(x) < 7 && z < 0));
function range8(n, r, o) {
  return Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU + o) * r, Math.sin((i / n) * TAU + o) * r]);
}
const SHOP_A = 0,
  shopAt = (dx, dy, dz) => V3(TOWN.x + dx, townY() + dy, TOWN.z - 1 + dz);
const roofBox = (w, d, y, h, c, t) => [
  ...LR((s) =>
    part(box(w * 0.62, 0.18, d + 0.5), { c, t, p: [s * w * 0.27, y + h * 0.5, 0], r: [0, 0, -s * Math.atan2(h, w * 0.5)] }),
  ),
  part(cyl(w * 0.555, w * 0.555, d - 0.1, 3).rotateX(-Math.PI / 2), {
    c: '#fff6e6',
    p: [0, y + h * 0.3, 0],
    s: [1, h / (w * 0.83), 1],
  }),
];
const flagP = (x, y, z, c) => [
  part(cyl(0.05, 0.05, 1.6, 6), { c: '#fffaf0', p: [x, y, z] }),
  part(box(0.7, 0.42, 0.04), { c, p: [x + 0.36, y + 0.55, z] }),
];
// 施設: [名前, しんじゅ, 素材, にぎわい, いる町の大きさ, せつめい, 形, つかう]
const FAC = {
  house: [
    '住人のおうち',
    80,
    { ki: 8, ishi: 4 },
    4,
    0,
    '住人が 2人すめる',
    (o) => [
      part(box(3.6, 2.4, 3.2), { c: o.w, t: o.w2, p: [0, 1.2, 0] }),
      ...roofBox(4.4, 3.4, 2.4, 1.7, o.r, o.r2),
      ...doorPart(o, 1.62),
      ...LR((s) => winPart(s * 1.2, 1.4, 1.62, 0, 0.32)),
    ],
  ],
  cafe: [
    'カフェ',
    200,
    { ki: 10, nendo: 6, hana: 6 },
    8,
    0,
    'ひと休みすると、しばらく元気になる',
    (o) => [
      part(box(4.4, 2.7, 3), { c: '#fff3e0', t: '#ffffff', p: [0, 1.35, -0.4] }),
      part(box(4.8, 0.3, 3.4), { c: '#8a5a3c', p: [0, 2.8, -0.4] }),
      ...range(8).map((i) =>
        part(box(0.58, 0.1, 1.5), { c: i % 2 ? '#fffaf0' : '#ff8f6a', p: [-2.03 + i * 0.58, 2.35, 1.65], r: [0.35, 0, 0] }),
      ),
      ...doorPart(o, 1.12),
      ...LR((s) => winPart(s * 1.5, 1.4, 1.12, 0, 0.42)),
      part(cyl(0.7, 0.55, 0.75, 18), { c: '#ffffff', p: [0, 3.5, -0.4] }),
      part(tor(0.3, 0.09, 8, 16), { c: '#ffffff', p: [0.8, 3.5, -0.4] }),
      part(cyl(0.6, 0.6, 0.05, 18), { c: '#7a4a2a', p: [0, 3.87, -0.4] }),
      ...LR((s) => [
        part(cyl(0.6, 0.6, 0.08, 18), { c: '#ffffff', p: [s * 2.1, 0.8, 2.9] }),
        part(cyl(0.06, 0.06, 0.8, 8), { c: '#8a5a3c', p: [s * 2.1, 0.4, 2.9] }),
        part(cone(1, 0.5, 10), { c: '#ff8f6a', t: '#ffd0b0', p: [s * 2.1, 2.2, 2.9] }),
        part(cyl(0.04, 0.04, 1.3, 6), { c: '#fffaf0', p: [s * 2.1, 1.45, 2.9] }),
      ]),
    ],
    () => {
      giveFx(['speed', 'jump'], 180);
      say('カフェ', ['はちみつラテを どうぞ！', '足どりが かるくなった！（3分間）'], null);
    },
  ],
  farm2: [
    '町のはたけ',
    150,
    { ki: 6, nendo: 8 },
    5,
    0,
    '時間がたつと、やさいがとれる',
    () => [
      part(box(6, 0.3, 5), { c: '#8a5a3c', t: '#a8754f', p: [0, 0.15, 0] }),
      ...range(5).flatMap((i) =>
        range(6).map((j) =>
          (i + j) % 2
            ? part(cone(0.24, 0.5, 7), { c: '#4f9a4a', t: '#b4e07a', p: [-2.4 + i * 1.2, 0.5, -2 + j * 0.8] })
            : part(sph(0.22, 9, 7), { c: ['#ff8a2a', '#f0402f', '#ffb347'][i % 3], p: [-2.4 + i * 1.2, 0.4, -2 + j * 0.8] }),
        ),
      ),
      part(cyl(0.07, 0.07, 1.8, 6), { c: '#8a5a3c', p: [2.6, 0.9, 2.3] }),
      part(box(1.3, 0.08, 0.08), { c: '#8a5a3c', p: [2.6, 1.35, 2.3] }),
      part(sph(0.28, 12, 9), { c: '#ffe0b0', p: [2.6, 1.9, 2.3] }),
      part(cone(0.42, 0.5, 12), { c: '#e8c060', p: [2.6, 2.25, 2.3] }),
    ],
  ],
  atelier: [
    'こうぼう',
    300,
    { ki: 12, ishi: 10, garasu: 4 },
    8,
    0,
    '商品が ときどき 2こできる',
    (o) => [
      part(box(4.4, 2.8, 3.6), { c: '#c98a6a', t: '#e4b494', p: [0, 1.4, 0] }),
      ...range(3).map((i) =>
        part(box(1.5, 0.9, 3.7), { c: '#6a7a8a', t: '#a4b4c4', p: [-1.45 + i * 1.45, 3.1, 0], r: [0, 0, 0.42] }),
      ),
      ...doorPart({ ...o, d: '#3f8450', d2: '#7cc47e' }, 1.82),
      part(cyl(0.34, 0.4, 2.4, 12), { c: '#8a5a4a', p: [1.7, 4, -1] }),
      part(cyl(0.7, 0.7, 0.24, 9), { c: '#ffd34d', p: [-1.4, 1.7, 1.88], r: [Math.PI / 2, 0, 0] }),
      ...range(8).map((i) =>
        part(box(0.22, 0.22, 0.22), {
          c: '#ffd34d',
          p: [-1.4 + Math.cos(i * 0.785) * 0.76, 1.7 + Math.sin(i * 0.785) * 0.76, 1.88],
          r: [0, 0, i * 0.785],
        }),
      ),
    ],
  ],
  park: [
    'こうえん',
    120,
    { ki: 6, hana: 8 },
    7,
    0,
    'みんなの あそび場',
    () => [
      part(cyl(3.9, 3.9, 0.12, 30), { c: '#a4d47a', p: [0, 0.06, 0] }),
      ...LR((s) => part(cyl(0.09, 0.09, 2.8, 8), { c: '#ff8fb5', p: [s * 1.6, 1.4, -1.4], r: [0, 0, s * 0.12] })),
      part(cyl(0.09, 0.09, 3.4, 8), { c: '#ff8fb5', p: [0, 2.75, -1.4], r: [0, 0, Math.PI / 2] }),
      ...LR((s) => [
        part(box(0.8, 0.08, 0.4), { c: '#ffd34d', p: [s * 0.7, 0.75, -1.4] }),
        ...LR((q) => part(cyl(0.02, 0.02, 2, 4), { c: '#8a5a3c', p: [s * 0.7 + q * 0.34, 1.75, -1.4] })),
      ]),
      part(tor(1.1, 0.22, 10, 26), { c: '#7ec8ff', p: [1.8, 0.2, 1.7], r: [Math.PI / 2, 0, 0] }),
      part(cyl(1, 1, 0.1, 24), { c: '#f7e3b0', p: [1.8, 0.16, 1.7] }),
      ...range(9).map((i) =>
        part(sph(0.2, 8, 6), {
          c: BLOOM[i % 6],
          p: [-2 + Math.cos(i * 2.4) * 0.35 * Math.sqrt(i), 0.3, 1.8 + Math.sin(i * 2.4) * 0.35 * Math.sqrt(i)],
        }),
      ),
      part(box(1.7, 0.12, 0.5), { c: '#c08a5e', p: [-2.2, 0.5, -0.2] }),
      ...LR((s) => part(box(0.12, 0.5, 0.45), { c: '#8a5a3c', p: [-2.2 + s * 0.7, 0.25, -0.2] })),
    ],
  ],
  mine: [
    'さいくつ小屋',
    300,
    { ki: 10, ishi: 16 },
    5,
    1,
    '時間がたつと、いろいろな素材がとれる',
    (o) => [
      part(sph(3, 9, 6), { c: '#7a7f88', t: '#b4bac2', p: [0, 0.6, -1.2], s: [1.2, 1, 0.9] }),
      part(cyl(1.1, 1.1, 0.5, 18), { c: '#2a2030', p: [0, 1.05, 1.45], r: [Math.PI / 2, 0, 0] }),
      ...LR((s) => part(box(0.26, 2.1, 0.4), { c: '#8a5a3c', p: [s * 1.1, 1.05, 1.6] })),
      part(box(2.7, 0.3, 0.45), { c: '#a8754f', p: [0, 2.2, 1.6] }),
      ...LR((s) => part(box(0.08, 0.06, 3), { c: '#8a9098', p: [s * 0.36, 0.05, 2.8] })),
      part(box(0.9, 0.55, 1.1), { c: '#6a7080', p: [0, 0.55, 3.3] }),
      ...range(5).map((i) =>
        part(sph(0.2, 6, 5), {
          c: ['#8fd8c8', '#ff5a2a', '#b05cff', '#ffd34d', '#9fdcf8'][i],
          k: 1.2,
          p: [-0.25 + (i % 3) * 0.25, 0.9, 3 + (i % 2) * 0.4],
        }),
      ),
    ],
  ],
  library: [
    'としょかん',
    400,
    { ki: 20, ishi: 10, tsuru: 4 },
    10,
    1,
    'まだ見ぬ生き物の ヒントが読める',
    (o) => [
      part(box(5.4, 3, 3.8), { c: '#f4ead4', t: '#fffdf4', p: [0, 1.7, -0.3] }),
      part(box(6, 0.3, 4.6), { c: '#d8ccb0', p: [0, 0.15, 0] }),
      ...range(4).map((i) => part(cyl(0.2, 0.22, 2.8, 12), { c: '#ffffff', p: [-2.1 + i * 1.4, 1.7, 1.95] })),
      part(cyl(3, 3, 0.7, 3).rotateX(-Math.PI / 2), { c: '#7a5fa8', t: '#b8a0e0', p: [0, 3.95, 1.4], s: [1.12, 0.42, 1] }),
      part(box(5.8, 0.24, 4.6), { c: '#7a5fa8', p: [0, 3.25, 0] }),
      ...doorPart(o, 1.64),
      part(box(1, 0.7, 0.1), { c: '#ff8f6a', p: [0, 3.75, 1.85], r: [0, 0, 0.05] }),
    ],
    () => {
      const L = [...Object.entries(CRIT), ...Object.entries(FISH), ...Object.entries(MYTH)].filter(([k]) => !S.book[k]);
      if (!L.length) return say('としょかん', ['すべての生き物を 見つけたんですね。すばらしい！'], null);
      const [k, d] = L[(Math.random() * L.length) | 0];
      say('としょかん', [`「${d[0]}」という 生き物の本を 見つけた。`, d[d.length - 1] + `（${hint(d)}）`], null);
    },
  ],
  onsen: [
    'おんせん',
    500,
    { ishi: 20, ki: 10, maguma: 3 },
    12,
    1,
    'つかると、からだが かるくなる',
    () => [
      part(cyl(3.4, 3.6, 0.5, 26), { c: '#8f949c', t: '#c9ced4', p: [0, 0.22, 0.4] }),
      part(cyl(2.8, 2.8, 0.1, 26), { c: '#8fdcf0', t: '#d4f6ff', p: [0, 0.46, 0.4] }),
      ...range(13).map((i) =>
        part(sph(0.5 + (i % 3) * 0.12, 7, 5), {
          c: '#7a7f88',
          t: '#b4bac2',
          p: [Math.cos(i * 0.483) * 3.2, 0.4, 0.4 + Math.sin(i * 0.483) * 3.2],
        }),
      ),
      ...range(9).map((i) => part(cyl(0.16, 0.16, 2.1, 8), { c: '#7cae4a', t: '#c4e07a', p: [-2.8 + i * 0.7, 1.2, -3.1] })),
      part(box(1.5, 1.2, 0.1), { c: '#3f6fd0', p: [0, 2.4, -2.95] }),
      part(tor(0.3, 0.06, 6, 18), { c: '#ffffff', p: [0, 2.3, -2.87] }),
      ...range(4).map((i) => part(sph(0.3 + i * 0.05, 9, 7), { c: '#ffffff', p: [-0.9 + i * 0.6, 1.2 + (i % 2) * 0.7, 0.6] })),
    ],
    () => {
      giveFx(['jump', 'speed', 'warm', 'swim'], 300);
      puff(P.pos, 40, ['#fff', '#d4f6ff'], { s: 3, vy: 3 });
      say('おんせん', ['はぁ〜、いいお湯……。', 'からだが ぽかぽかで、なんでもできそう！（5分間）'], null);
    },
  ],
  aqua: [
    'すいぞくかん',
    800,
    { garasu: 16, ishi: 12, sango: 4 },
    16,
    1,
    'つった魚の数だけ、毎日しんじゅが入る',
    (o) => [
      part(sph(3.4, 26, 14), { c: '#4a9fd0', t: '#bfeaff', p: [0, 0.8, 0], s: [1.1, 0.95, 0.9] }),
      part(cyl(3.9, 4, 0.8, 26), { c: '#e8f2f8', p: [0, 0.4, 0], s: [1, 1, 0.85] }),
      part(sph(0.55, 12, 8), { c: '#ff8a4a', t: '#ffd38a', p: [-1.4, 2.7, 2.1], s: [1.4, 0.9, 0.5] }),
      part(cone(0.42, 0.6, 4), { c: '#ff6f5a', p: [-2.35, 2.7, 2.1], r: [0, 0, -Math.PI / 2], s: [1, 1, 0.3] }),
      part(sph(0.4, 12, 8), { c: '#ffd34d', p: [1.5, 1.9, 2.55], s: [1.4, 1, 0.5] }),
      part(sph(0.09, 8, 6), { c: '#1f1a2b', p: [-1, 2.8, 2.35] }),
      ...porch({ ...o, w: '#e8f2f8', w2: '#ffffff', d: '#2f6fae', d2: '#74b4e6' }, 3.5),
    ],
    () => {
      const n = Object.keys(FISH).filter((k) => S.book[k]).length,
        d = Math.floor(nowS() / 86400);
      if (S.town.aq == d)
        return say('すいぞくかん', [`${n}しゅるいの魚が いきいきと 泳いでいます。`, '入場料は、また あした 入ります。'], null);
      S.town.aq = d;
      S.pearls += n * 4;
      Snd.play('win');
      hud();
      save(1);
      say(
        'すいぞくかん',
        [`${n}しゅるいの魚を 見に、おおぜいの お客さんが来ました！`, `きょうの入場料、しんじゅ ${n * 4} です。`],
        null,
      );
    },
  ],
  hall: [
    'おんがくどう',
    700,
    { ki: 16, kai: 10, hane: 3 },
    14,
    1,
    '町でながれる曲を えらべる',
    (o) => [
      part(new T.SphereGeometry(3.4, 26, 14, 0, TAU, 0, Math.PI / 2), {
        c: '#ff9cc0',
        t: '#fff0f6',
        p: [0, 1.2, -0.6],
        s: [1.1, 0.95, 0.8],
      }),
      part(cyl(3.9, 4.1, 0.6, 28), { c: '#8a5a3c', t: '#c08a5e', p: [0, 0.3, 0] }),
      part(cyl(2.6, 2.6, 0.4, 26), { c: '#5a2a4a', p: [0, 1.9, 1.65], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.8] }),
      ...LR((s) => [
        part(cyl(0.05, 0.05, 1.6, 6), { c: '#1f1a2b', p: [s * 1.5 + 0.2, 4.7, 0.4] }),
        part(sph(0.26, 10, 8), { c: '#ffd34d', p: [s * 1.5, 3.95, 0.4], s: [1.3, 0.9, 1] }),
      ]),
      part(box(0.5, 0.18, 0.06), { c: '#1f1a2b', p: [0, 5.45, 0.4] }),
      part(box(3, 0.18, 0.06), { c: '#1f1a2b', p: [0.2, 5.4, 0.4] }),
    ],
    () =>
      say(
        'おんがくどう',
        ['町に、どんな曲を ながしましょう？'],
        [
          ['にぎやかに', () => setSong(null)],
          ['のんびり', () => setSong('beach')],
          ['ふしぎに', () => setSong('moon')],
          ['ぼうけん', () => setSong('jungle')],
          ['やめる', 0],
        ],
      ),
  ],
  clock: [
    'とけいだい',
    900,
    { ishi: 24, ki: 12, kohaku: 1 },
    14,
    2,
    '朝や夜に かえられる',
    (o) => [
      part(box(2.4, 6, 2.4), { c: '#e8d8b8', t: '#fffaf0', p: [0, 3, 0] }),
      part(cone(2.1, 2.4, 4), { c: o.r, t: o.r2, p: [0, 7.2, 0], r: [0, Math.PI / 4, 0] }),
      ...range(4)
        .map((i) =>
          part(cyl(0.85, 0.85, 0.12, 24), {
            c: '#ffffff',
            p: [Math.sin(i * 1.571) * 1.22, 4.9, Math.cos(i * 1.571) * 1.22],
            r: [Math.PI / 2, 0, i * 1.571 * -1],
          }),
        )
        .map((g, i) => g),
      part(box(0.08, 0.6, 0.06), { c: '#1f1a2b', p: [0, 5.15, 1.32] }),
      part(box(0.45, 0.08, 0.06), { c: '#1f1a2b', p: [0.2, 4.9, 1.32] }),
      ...doorPart(o, 1.22),
      part(sph(0.2, 10, 8), { c: '#ffd34d', p: [0, 8.5, 0] }),
    ],
    () =>
      say(
        'とけいだい',
        ['ボーン、ボーン……。なん時にする？'],
        [
          ['朝', () => ((S.time = 0.06), Snd.play('bell'))],
          ['昼', () => ((S.time = 0.25), Snd.play('bell'))],
          ['夕方', () => ((S.time = 0.5), Snd.play('bell'))],
          ['夜', () => ((S.time = 0.68), Snd.play('bell'))],
          ['やめる', 0],
        ],
      ),
  ],
  school: [
    'がっこう',
    1200,
    { ki: 30, ishi: 20, garasu: 8 },
    18,
    2,
    '住人が くれるものが、2ばいになる',
    (o) => [
      part(box(6.4, 3, 3.2), { c: '#fff0d8', t: '#fffaf0', p: [0, 1.5, 0] }),
      ...roofBox(3.6, 3.4, 3, 1.4, o.r, o.r2),
      part(box(6.8, 0.24, 3.6), { c: o.r, p: [0, 3.05, 0] }),
      ...doorPart(o, 1.62),
      ...[-2.4, -1.4, 1.4, 2.4].flatMap((x) => [
        part(box(0.72, 0.8, 0.1), { c: '#ffffff', p: [x, 1.8, 1.62] }),
        litPart(box(0.56, 0.64, 0.14), { c: '#ffe39a', k: 1.2, p: [x, 1.8, 1.63] }),
      ]),
      ...flagP(-2.6, 3.9, 0, '#ff6f91'),
    ],
  ],
  tower: [
    'とうだい',
    1500,
    { ishi: 40, garasu: 12, koori: 4 },
    20,
    2,
    '宝箱の復活が、はやくなる',
    () => [
      ...range(5).map((i) =>
        part(cyl(1.5 - i * 0.16, 1.66 - i * 0.16, 1.7, 20), { c: i % 2 ? '#ff6f5a' : '#fffaf0', p: [0, 0.85 + i * 1.7, 0] }),
      ),
      part(cyl(1.25, 1.1, 0.24, 20), { c: '#6a7080', p: [0, 8.6, 0] }),
      litPart(cyl(0.7, 0.7, 1.1, 16), { c: '#ffe08a', k: 1.6, p: [0, 9.3, 0] }),
      part(cone(1.1, 1, 18), { c: '#ff6f5a', p: [0, 10.3, 0] }),
    ],
  ],
  wheel: [
    '大かんらん車',
    3000,
    { ki: 40, ishi: 40, garasu: 20, hoshi: 2 },
    35,
    3,
    'のると、町が ぜんぶ見わたせる',
    () => [
      part(cyl(2.6, 2.8, 0.4, 26), { c: '#8d6fd1', t: '#cdb6ff', p: [0, 0.2, 0] }),
      ...LR((s) => LR((q) => part(cyl(0.14, 0.2, 7, 8), { c: '#7ec8ff', p: [s * 1.5, 3.3, q * 1], r: [0, 0, s * 0.42] }))),
    ],
    () => rideWheel(),
  ],
  castle: [
    'うぱの お城',
    6000,
    { ishi: 80, ki: 60, houseki: 4, hoshi: 4 },
    60,
    4,
    'みやこの しるし！',
    (o) =>
      HSHAPE[2][4]({ ...o, r: '#ff6f91', r2: '#ffd0dc' })
        .map((g) => g.scale(1.35, 1.35, 1.35))
        .concat(...doorPart(o, 2.3).map((g) => g.scale(1.35, 1.35, 1.35))),
  ],
};
const RANKS = [
  ['ちいさな村', 0],
  ['にぎやかな村', 30],
  ['町', 80],
  ['大きな町', 150],
  ['みやこ', 230],
  ['大都市', 380],
  ['うぱメトロポリス', 600],
];
// にぎわい: 施設（同じものの2つめからは3割）、住人、かざり、道
const townScore = () => {
  const T_ = S.town,
    n = {};
  let a = 0;
  for (const b of T_.b) a += FAC[b.k][3] * ((n[b.k] = (n[b.k] || 0) + 1) > 1 && !CAPS[b.k] ? 0.3 : 1);
  for (const s of T_.f) a += happy(folkOf(s)) ? 2 : 1;
  if (skill('song')) a += 15;
  if (skill('dream')) a += 25;
  return Math.round(
    a + Object.keys(T_.r).length * 6 + Math.min(40, T_.d.length * 0.5) + Math.min(20, Object.keys(T_.g).length * 0.05),
  );
};
const townRank = () => RANKS.reduce((a, r, i) => (townScore() >= r[1] ? i : a), 0);
const hasFac = (k) => S.town.b.some((b) => b.k == k);
const skill = (k) => Object.keys(S.town.r).some((r) => RES[r].skill == k);
const homesCap = () => S.town.b.reduce((a, b) => a + (CAPS[b.k] ? CAPS[b.k] + (skill('home') ? 1 : 0) : 0), 0);
function giveFx(L, sec) {
  for (const k of L) P.fx[k] = Math.max(P.fx[k] || 0, sec * (skill('spa') ? 2 : 1));
  Snd.play('got');
}
function setSong(k) {
  S.town.song = k;
  bgmT = 0;
  Snd.play('win');
  save(1);
}
const facCost = (k) => {
  const c = skill('build') ? 0.75 : 1;
  return [
    Math.round(FAC[k][1] * c),
    Object.fromEntries(Object.entries(FAC[k][2]).map(([m, n]) => [m, Math.max(1, Math.round(n * c))])),
  ];
};
const canBuild = (k) => {
  const [p, m] = facCost(k);
  return S.pearls >= p && Object.entries(m).every(([q, n]) => mhave(q) >= n) && townRank() >= FAC[k][4];
};

// ---- 住人 ---- [名前, 見た目, 場所, とくぎ, とくぎの説明, たのみごと]
const RES = {
  viva: {
    n: 'ビーバーのビバ',
    look: { c: '#9a6a48', y: '#f0d8b8', ear: 'round', et: '#6b4630', hat: '#ffd34d', tail: 'puff' },
    at: ['lakeside', 3],
    skill: 'build',
    sd: '大工。施設が 25%安く建つ',
    ask: { t: 'mat', k: 'ki', n: 10 },
    hi: 'おう、おいらは大工のビバ！ りっぱな もくざいを 10本もってきたら、腕をふるうぜ！',
    q: 'ダムも いいけど、町づくりは もっといいぜ！',
  },
  mike: {
    n: 'ねこのミケ',
    look: { c: '#fff6ea', y: '#ffffff', ear: 'tri', et: '#f0a860', scarf: '#ff6f91', tail: 'puff' },
    at: ['beach', 7],
    skill: 'sell',
    sd: '商売上手。お店の売りあげが 20%ふえる',
    ask: { t: 'janken', n: 2 },
    hi: 'にゃっはっは。あたしに じゃんけんで 2回 勝てたら、町へ行ってあげるにゃ！',
    q: 'いらっしゃい、いらっしゃーい！ 安いにゃー！',
  },
  kuru: {
    n: 'りすのクルミ',
    look: { c: '#c98a4a', y: '#fbe8cc', ear: 'tri', et: '#8a5a30', scarf: '#7cc25f', tail: 'fox' },
    at: ['forest', 5],
    skill: 'gather',
    sd: '採集名人。素材が1こ多くとれて、毎時間 おすそわけしてくれる',
    ask: { t: 'prod', f: 'toy' },
    hi: 'ねえねえ、「おもちゃ」って 見たことある？ 作ってくれたら、どこへでも ついていくよ！',
    q: 'きのうね、すっごく大きな どんぐりを見つけたの！',
  },
  penta: {
    n: 'ペンギンのペンタ',
    look: { c: '#3f5a8a', y: '#ffffff', ear: 'owl', et: '#2f4670', beak: 1, scarf: '#7ec8ff', sc: 0.95 },
    at: ['icev', 2],
    skill: 'fish',
    sd: 'つり名人。大物やヌシが 出やすくなる',
    ask: { t: 'fish', n: 12 },
    hi: 'つりの うでまえを 見せてほしいペン。12しゅるい つったことがあるなら、弟子にしてほしいペン！',
    q: '大物は、夜の海に いるペン……。ごくり。',
  },
  mery: {
    n: 'ひつじのメリー',
    look: {
      c: '#fff6ea',
      y: '#ffe2cf',
      ear: 'round',
      et: '#ffd3bd',
      hair: '#ffffff',
      hair2: '#ffe0f0',
      scarf: '#c48bff',
      tail: 'puff',
    },
    at: ['cloud', 0],
    skill: 'craft',
    sd: 'ぬいもの職人。ときどき、素材をつかわずに商品が作れる',
    ask: { t: 'mat', k: 'wata', n: 12 },
    hi: 'めえ。もめんが 12こ あれば、なんでも ぬえるの。もってきてくださる？',
    q: 'ちくちく、ちくちく。夢中になると、お昼を わすれちゃうの。',
  },
  konta: {
    n: 'きつねのコンタ',
    look: { c: '#e8a04a', y: '#fff3df', ear: 'tri', et: '#3a2a2a', scarf: '#8d6fd1', tail: 'fox' },
    at: ['marsh', 4],
    skill: 'luck',
    sd: '占い師。宝箱の「大あたり」が 出やすくなる',
    ask: { t: 'quiz', n: 3 },
    night: 1,
    hi: 'ふふふ……ぼくは 夜しか あらわれない 占い師。3つの なぞに 答えられるかな？',
    q: 'きょうの ラッキーカラーは……ももいろ、だね。',
  },
  pao: {
    n: 'ぞうのパオ',
    look: { c: '#a9b4c8', y: '#dfe6f0', ear: 'round', et: '#8c98b0', sc: 1.35, scarf: '#ffb347' },
    at: ['desert', 6],
    skill: 'mine',
    sd: '力もち。毎時間、石や鉱石を ほってきてくれる',
    ask: { t: 'dance' },
    hi: 'ぱおーん。このごろ、元気が出ないんだぞう。目の前で おどってくれたら、わらえるかも……。（うぱをタップ、または G）',
    q: 'おもいものは、まかせてほしいぞう！',
  },
  ran: {
    n: 'パンダのランラン',
    look: {
      c: '#ffffff',
      y: '#ffffff',
      ear: 'round',
      et: '#2a2a34',
      mask: '#2a2a34',
      ac: '#2a2a34',
      fc: '#2a2a34',
      apron: '#ff6f5a',
      sc: 1.1,
    },
    at: ['jungle', 1],
    skill: 'cook',
    sd: '料理人。りょうりの効果が 2ばい長くなる',
    ask: { t: 'dish' },
    hi: 'おなかすいたアル……。なにか りょうりを 食べさせてくれたら、町で お店を手つだうアル！',
    q: 'ごはんは、みんなで食べると おいしいアル！',
  },
  moko: {
    n: 'うさぎのモコ',
    look: { c: '#ffd6e4', y: '#fff6fa', ear: 'rabbit', scarf: '#7cc25f', tail: 'puff', sc: 0.9 },
    at: ['meadow', 9],
    skill: 'farm',
    sd: 'お花屋さん。毎時間、やさいを とどけてくれる',
    ask: { t: 'prod', f: 'bouq' },
    hi: 'わたし、お花屋さんになるのが夢なの。すてきな「かざり」の商品を 見せてくれたら、勇気が出るかも！',
    q: 'お水をあげると、お花が「ありがとう」って言うの。',
  },
  toto: {
    n: 'かめのトト',
    look: { c: '#9ac07a', y: '#f2f3cf', shell: 1, hat: '#5a8a4a' },
    at: ['marsh', 8],
    skill: 'book',
    sd: 'ものしり博士。めずらしい生き物に 出会いやすくなる',
    ask: { t: 'book', n: 30 },
    hi: 'わしは 生き物を 研究しておる。ずかんに 30しゅるい のったら、いっしょに行こう。',
    q: 'この町にも、まだ見ぬ生き物が おるかもしれんのう。',
  },
  bea: {
    n: 'しろくまのベア',
    look: { c: '#f4f8fc', y: '#ffffff', ear: 'round', et: '#cfe0ee', apron: '#c98a4a', sc: 1.25 },
    at: ['snow', 3],
    skill: 'pearl',
    sd: 'パン屋さん。毎時間、しんじゅを かせいでくれる',
    ask: { t: 'prod', f: 'cup' },
    hi: 'さむいところで、あったかい「うつわ」が あればなあ……。もっていたら、わけてくれないか？',
    q: 'やきたてのパンの においが、町のじまんさ。',
  },
  pipi: {
    n: 'ことりのピピ',
    look: { c: '#ffd84d', y: '#fff9dc', ear: 'owl', et: '#ff9a5a', beak: 1, scarf: '#ff8fb5', sc: 0.8 },
    at: ['forest', 12],
    skill: 'song',
    sd: '歌姫。町の にぎわいが ふえて、お客さんがよく来る',
    ask: { t: 'fac', k: 'hall' },
    hi: 'ピピッ！ わたし、歌手なの。町に「おんがくどう」が できたら、よんでちょうだい！',
    q: 'ラララ〜♪ きょうも いい声！',
  },
  octo: {
    n: 'たこのオクト',
    look: { c: '#ff8f7a', y: '#ffd9cc', ear: 'gill', et: '#ff5f5a', hat: '#4a9fd0' },
    at: ['city', 0],
    skill: 'idea',
    sd: '発明家。ひらめきの組みあわせを おしえてくれる',
    ask: { t: 'star', n: 4 },
    hi: '海の底の発明家、オクトだ。★4つ以上の「オリジナル商品」を 開発したら、きみを みとめよう！',
    q: '',
  },
};
Object.assign(RES, {
  dino: {
    n: 'ラプトルのラプ',
    look: { c: '#ff9a5a', y: '#fff0c8', ear: 'tri', et: '#5fc4e8', tail: 'fox', scarf: '#5fc4e8' },
    at: ['valley', 0],
    when: () => !!S.mini.u3,
    skill: 'dash',
    sd: 'はいたつ係。るすのあいだの お客さんが ふえる',
    ask: { t: 'janken', n: 3 },
    hi: 'ラプッ！ きみの町、おもしろそう！ じゃんけんで 3回 勝てたら、走っていくよ！',
    q: 'おとどけものは、ラプにおまかせ！ びゅーん！',
  },
  moon: {
    n: '宇宙人のピノ',
    look: { c: '#9fe8a8', y: '#f0fff0', ear: 'round', et: '#ffd34d', scarf: '#8d6fd1', sc: 0.85 },
    at: ['moon', 0],
    when: () => !!S.mini.m2,
    skill: 'star',
    sd: '星の配達人。毎時間、月と星の素材を とどけてくれる',
    ask: { t: 'mat', k: 'hoshi', n: 5 },
    hi: 'ピポパ……「ほしのしずく」を 5こ くれたら、地球に すんでみたい ピポ！',
    q: '地球の夕やけ、はじめて見たピポ。きれい……。',
  },
});
// 広い町にあわせて ふえた仲間
Object.assign(RES, {
  yuka: {
    n: 'コアラのユーカ',
    look: { c: '#a4b0c0', y: '#f0f4f8', ear: 'round', et: '#ffd0dc', scarf: '#7cc25f' },
    at: ['forest', 21],
    skill: 'home',
    sd: 'おうち名人。おうち 1けんごとに、もう1人 すめる',
    ask: { t: 'mat', k: 'tsuru', n: 6 },
    hi: 'ふわあ……。「みどりのつる」で ハンモックを 作りたいの。6こ あったら、ぐっすり ねむれるのに。',
    q: 'おふとんは、ひとり1まいじゃなくて いいんだよ。……すやあ。',
  },
  leo: {
    n: 'ライオンのレオ',
    look: { c: '#f0b04a', y: '#fff0cc', ear: 'round', et: '#d88a2a', mane: '#c8702a', mane2: '#e08a3a', tail: 'fox', sc: 1.12 },
    at: ['desert', 23],
    skill: 'rent',
    sd: 'みんなの王さま。住人が くれる しんじゅが 1.5ばい',
    ask: { t: 'pop', n: 20 },
    hi: 'わしは 王である！ ……といっても、だれもいないのだ。住人が 20人いる町なら、行ってみたいのう。',
    q: '町が にぎやかだと、わしの たてがみも つやつやである！',
  },
  fura: {
    n: 'フラミンゴのフララ',
    look: {
      c: '#ff9cb8',
      y: '#ffe4ec',
      ear: '',
      beak: 1,
      horn: ['#ff5f8a', 0.24],
      wing: '#ff7aa0',
      tail: 'puff',
      scarf: '#ffffff',
      sc: 0.95,
    },
    at: ['beach', 27],
    skill: 'deco',
    sd: 'かざりつけ名人。かざりが 半分の しんじゅで 置ける',
    ask: { t: 'deco', n: 15 },
    hi: 'あたしは かざりつけが 命なの！ かざりが 15こ以上ある すてきな町なら、よろこんで行くわ！',
    q: 'さくらの木の となりには、ベンチよ。これ、きほんね！',
  },
  hou: {
    n: 'ふくろうのホウ',
    look: { c: '#9a7657', y: '#f4e3c4', ear: 'owl', et: '#6a4a34', beak: 1, hat: '#4a4fa8' },
    at: ['snow', 25],
    skill: 'daily',
    sd: '夜ふかし先生。毎日のおたのしみが、1日 2回になる',
    ask: { t: 'quiz', n: 4 },
    night: 1,
    hi: 'ホウ、ホウ。夜に 出歩くとは、感心、感心。4もん つづけて答えられたら、町の先生に なってやろう。',
    q: '1日は、2回あると 思えばよいのじゃ。ホウ。',
  },
  kapi: {
    n: 'カピバラのカピ',
    look: { c: '#b08458', y: '#e0c49a', ear: 'round', et: '#8a6440', snout: '#c09868', sw: 1.15, sc: 1.05 },
    at: ['marsh', 29],
    skill: 'spa',
    sd: 'いやし係。カフェや おんせん、プールの 元気が 2ばい つづく',
    ask: { t: 'fac', k: 'onsen' },
    hi: 'いい湯だなあ……と 言いたいんだけど、おんせんが ないんだよねえ。町に できたら、おしえてねえ。',
    q: 'あたまに、みかんを のせてくれても いいんだよお。',
  },
  hari: {
    n: 'はりねずみのハリー',
    look: { c: '#e0c49a', y: '#fff4e0', ear: 'round', et: '#c09868', spike: '#7a5a44', scarf: '#4a9fd0', sc: 0.85 },
    at: ['forest', 31],
    skill: 'thrift',
    sd: 'もったいない名人。建物を こわすと、素材が ぜんぶ もどる',
    ask: { t: 'mat', k: 'kinoko', n: 12 },
    hi: 'す、捨てるなんて もったいない！ 「いろきのこ」12こで、ぼうしを 作るんだ。もってない？',
    q: 'この くぎも、この木ぎれも、まだまだ つかえるよ！',
  },
  roo: {
    n: 'カンガルーのルー',
    look: { c: '#d8955a', y: '#fbe4c4', ear: 'rabbit', tail: 'fox', apron: '#ffd34d', sc: 1.08 },
    at: ['meadow', 33],
    skill: 'move',
    sd: '引っこし屋さん。住人が 2ばい はやく 引っこしてくる',
    ask: { t: 'road', n: 60 },
    hi: '引っこし屋の ルーだよ！ 荷車が 通れるように、道を 60ますぶん しいてくれたら、すぐ行くよ！',
    q: 'おとどけものは、おなかの ふくろの中！',
  },
  doru: {
    n: 'いっかくのドルフ',
    look: {
      c: '#5f9fd8',
      y: '#f0f8ff',
      ear: '',
      et: '#4f8fc8',
      horn: ['#ffe9b8', 0.4],
      snout: '#8fc4ec',
      sw: 0.6,
      tail: 'fish',
      sc: 1.02,
    },
    at: ['beach', 35],
    skill: 'sea',
    sd: '海の案内人。毎時間、貝がらと さんごを とどけてくれる',
    ask: { t: 'cm', n: 200 },
    hi: 'キュイ！ 2メートル以上の 大物を つったことがある人なら、海のなかまと みとめるよ！',
    q: 'キュイッ！ きょうの海は、きらきらだよ！',
  },
  ryuka: {
    n: 'ちびドラゴンのリュカ',
    look: { c: '#e8604a', y: '#ffe0a0', ear: '', horn2: '#ffd34d', wing: '#ffb347', tail: 'fox', sc: 0.95 },
    at: ['volcano', 37],
    skill: 'fire',
    sd: 'かじ屋さん。毎時間、マグマいしと、たまに ほうせきを くれる',
    ask: { t: 'mat', k: 'koori', n: 8 },
    hi: 'ぼお……。あついのは すきだけど、つめたいものも 食べてみたいんだ。「とけない こおり」8こ、ちょうだい！',
    q: 'ぼおおっ！ ……あ、ごめん。くしゃみ。',
  },
  sasu: {
    n: 'さるのサスケ',
    look: { c: '#a87040', y: '#ffd9b0', ear: 'round', et: '#ffc090', hat: '#e2374d', tail: 'fox' },
    at: ['jungle', 39],
    skill: 'dice',
    sd: 'すごろくの達人。すごろくで、さいころを 1回多く ふれる',
    ask: { t: 'sug', n: 5 },
    hi: 'ウキッ！ すごろくは すきか？ 5回 あそんだことがあるなら、とっておきの こつを おしえるぜ！',
    q: 'さいころは、ねがいを こめて ふるんだぜ。ウキッ！',
  },
  yuni: {
    n: 'ユニコーンのユニ',
    look: {
      c: '#fff4fa',
      y: '#ffffff',
      ear: 'tri',
      et: '#ffc4dc',
      horn: ['#ffd34d', 0.5],
      hair: '#c8a8ff',
      hair2: '#ffc4e4',
      tail: 'fox',
    },
    at: ['cloud', 0],
    pt: () => V3(...cp(CP.length - 1, 8.5, 4)),
    skill: 'dream',
    sd: 'ゆめの つかい。いるだけで、町の にぎわいが 25ふえる',
    ask: { t: 'pearl', n: 1000 },
    hi: 'わたしは、ゆめを はこぶ ユニコーン。しんじゅ 1000こを 星に おそなえしたら、ねがいが かなうの。',
    q: 'ねむる前に、いいゆめを ひとつ、えらんでね。',
  },
  wani: {
    n: 'わにのワニー',
    look: { c: '#5f9a4a', y: '#e4f0b8', ear: 'frog', snout: '#74b05a', sw: 0.9, tail: 'fox', scarf: '#ff8a4a', sc: 1.15 },
    at: ['marsh', 41],
    skill: 'giant',
    sd: '大物ハンター。巨大な魚が、2ばい かかりやすくなる',
    ask: { t: 'fish', n: 18 },
    hi: 'ガオ。でっかい魚の うわさを、おいかけてるんだ。18しゅるい つった人なら、ひみつを 話せるガオ。',
    q: 'おれは 見たんだ……。船より でっかい フナを！ ガオ！',
  },
  robo: {
    n: 'ロボのロボタ',
    look: { c: '#b8c4d0', y: '#e8f0f8', ear: '', ant: '#ff6f5a', ac: '#8a98a8', fc: '#8a98a8' },
    at: ['moon', 0],
    pt: () => MO(-34, 14),
    when: () => !!S.mini.m2,
    skill: 'robo',
    sd: '店員ロボ。お店の お客さんが、1.3ばい はやく来る',
    ask: { t: 'sold', n: 30 },
    hi: 'ピピッ。ワタシハ、店員ロボ。商品ヲ 30コ 売ッタ 店ナラ、ハタラケマス。',
    q: 'イラッシャイマセ。イラッシャイマセ。……タノシイ。',
  },
  hani: {
    n: 'はにわのハニワン',
    look: { c: '#d89a6a', y: '#e8b488', ear: 'round', et: '#c07a4a', hat: '#b8764a', sc: 0.92 },
    at: ['valley', 0],
    pt: () => RU(40, -78),
    when: () => !!S.mini.u3,
    skill: 'dig',
    sd: '発掘家。毎時間、かせきや こはくを ほりだしてくれる',
    ask: { t: 'mat', k: 'kaseki', n: 5 },
    hi: '……。（なにか 言いたそうに、こちらを 見ている。「かせき」が 5こ ほしいようだ）',
    q: '……！（うれしそうに おどっている）',
  },
});
for (const k in RES) RES[k].id = k; // 住人が待っている場所（毎回おなじ所）
function resSpot(k) {
  const [b, seed] = RES[k].at;
  if (RES[k].pt) return RES[k].pt();
  if (b == 'cloud') return V3(...cp(3, 9, 7));
  if (b == 'valley') return RU(52, -92);
  if (b == 'moon') return MO(-26, 6);
  if (b == 'city') return V3(CITY.x - 26, height(CITY.x - 26, CITY.z + 22), CITY.z + 22);
  const r = rng(seed * 77 + 5),
    isle = ['jungle', 'icev', 'volcano'].includes(b);
  for (let i = 0; i < 20000; i++) {
    const x = isle ? ISLE.x + (r() - 0.5) * 380 : (r() - 0.5) * 860,
      z = isle ? ISLE.z + (r() - 0.5) * 380 : (r() - 0.5) * 860,
      h = height(x, z);
    if (h < 1.4 || slopeAt(x, z) > 0.4) continue;
    if (b == 'lakeside' ? !(hyp(x, z) > 95 && hyp(x, z) < 150 && biomeAt(x, z) == 'meadow') : biomeAt(x, z) != b) continue;
    if (inTown(x, z, 70) || KEEP.some((q) => hyp(q.x - x, q.z - z) < q.r + 8) || pathDist(x, z) > (isle ? 1e9 : 70)) continue;
    // 木や岩に かくれない所（はじめからいる住人の場所は かえない）
    if (seed > 20 && [...HASH.values()].some((l) => l.some((c) => hyp(c.x - x, c.z - z) < c.r + 2.6))) continue;
    return V3(x, h, z);
  }
  return V3(30, height(30, 112), 112);
}
const resM = {};
function buildRes() {
  for (const k in RES) {
    if (!RES[k].at) continue;
    const g = critter(RES[k].look),
      mk = new T.Sprite(MK.q);
    mk.scale.setScalar(0.8);
    g.visible = mk.visible = false;
    scene.add(g, mk);
    resM[k] = { g, mk, spot: resSpot(k), a: Object.keys(resM).length * 1.7, go: 0, t: 0, yaw: 0 };
    g.position.copy(resM[k].spot);
  }
}
const living = (k) => !!S.town.r[k];
const resShown = (k) =>
  S.make && (living(k) || !RES[k].when || RES[k].when()) && (living(k) || !RES[k].night || U.night.value > 0.5);
function stepRes(dt, t) {
  for (const k in resM) {
    const m = resM[k],
      g = m.g,
      home = living(k),
      d = hyp(g.position.x - cam.position.x, g.position.z - cam.position.z);
    if (home && !m.home) {
      m.home = 1;
      m.k = null;
    } else if (!home && m.home) (m.home = 0), g.position.copy(m.spot);
    if (home) {
      townWalk(m, g, dt, t);
    } else {
      g.rotation.y = d < 16 ? Math.atan2(P.pos.x - g.position.x, P.pos.z - g.position.z) : 0.6;
      g.position.y = m.spot.y + Math.abs(Math.sin(t * 2.4 + m.a)) * 0.05;
    }
    g.visible = resShown(k) && d < (home && !te ? 75 : 130) && !P.room;
    if (home) g.children[0].castShadow = d < 24; // 遠い人の影は えがかない
    m.mk.visible = g.visible && !home;
    if (m.mk.visible) m.mk.position.set(g.position.x, g.position.y + 2.7 * (RES[k].look.sc || 1), g.position.z);
  }
}
// ---- 住人との会話とスカウト ----
const HAND = ['グー', 'チョキ', 'パー'];
const QUIZ = [
  ['うぱは、なんの なかま？', 'ウーパールーパー', 'トカゲ', 'カエル'],
  ['しろがね山の 山頂に いるのは？', '雪', 'さばく', 'サンゴ'],
  ['たべると とんでいける「パン」って、なーんだ？', 'フライパン', 'メロンパン', '食パン'],
  ['くじらは、なんの なかま？', 'ほにゅうるい', '魚', '貝'],
  ['にじの色で、いちばん外がわは？', 'あか', 'むらさき', 'みどり'],
  ['「さか」を のぼっている 動物は？', 'さかな', 'いぬ', 'とり'],
  ['夜に、いちばん明るい星は？', 'つき', 'ほくとしちせい', 'ながれ星'],
  ['きのこは、しょくぶつ？', 'ちがう', 'そう', '岩のなかま'],
  ['虫めがねの「めがね」は、いくつ？', 'ひとつ', 'ふたつ', 'みっつ'],
  ['うぱの 顔の よこにある ふさふさは？', 'えら', 'みみ', 'かみの毛'],
  ['さいころの、むかいあう面を たすと？', '7', '6', '8'],
  ['ペンギンは、なんの なかま？', '鳥', '魚', 'ほにゅうるい'],
  ['1年で、いちばん 昼が長い きせつは？', '夏', '春', '冬'],
  ['いつも「いっしょ」に いる 数字は？', '1と4', '2と9', '3と5'],
];
function recruit(k) {
  S.town.r[k] = 1;
  squeeze();
  Snd.play('win');
  P.dance = 3;
  puff(resM[k].g.position, 50, ['#ff8fb5', '#ffe27a', '#8be8ff', '#fff'], { s: 5, vy: 6 });
  save(1);
  popup({ lead: 'あたらしい住人！', title: RES[k].n, text: `とくぎ：${RES[k].sd}`, btn: 'ようこそ！', done: hud });
}
function invite(k, lines) {
  const n = RES[k].n;
  if (Object.keys(S.town.r).length >= homesCap())
    return say(
      n,
      [...lines, '……あれ？ でも、すむ おうちが たりないみたい。「住人のおうち」を 建てたら、また来てね！'],
      () => ((S.town.ok[k] = 1), save(1)),
    );
  say(n, lines, [
    ['町に すんでください！', () => recruit(k)],
    ['またこんど', () => ((S.town.ok[k] = 1), save(1))],
  ]);
}
function talkRes(k) {
  const R = RES[k],
    n = R.n,
    a = R.ask,
    g = resM[k].g.position;
  P.yaw = Math.atan2(g.x - P.pos.x, g.z - P.pos.z);
  if (living(k)) {
    if (k == 'octo')
      return say(
        n,
        [
          `ひらめいた！ 「${SPARK[(Math.random() * SPARK.length) | 0][0].map((m) => MAT[m][0]).join('」「')}」を まぜてみたまえ！`,
        ],
        null,
      );
    return say(n, [R.q, `とくぎ：${R.sd}`], null);
  }
  if (S.town.ok[k]) return invite(k, ['まってたよ！ 町へ つれていってくれるの？']);
  const yes = ['わあ、ありがとう！ やくそくどおり、町へ行くよ！'],
    give = (t, f) =>
      say(
        n,
        [R.hi],
        [
          [t, f],
          ['またあとで', 0],
        ],
      );
  if (a.t == 'mat')
    return mhave(a.k) >= a.n
      ? give(`${MAT[a.k][0]}を ${a.n}こ わたす`, () => ((S.mat[a.k] -= a.n), invite(k, yes)))
      : say(n, [R.hi, `（${MAT[a.k][0]}：いま ${mhave(a.k)} / ${a.n}）`], null);
  if (a.t == 'prod') {
    const id = Object.keys(S.stock).find((i) => S.stock[i] && prodOf(i)?.f == a.f);
    return id
      ? give(`「${prodOf(id).n}」を あげる`, () => (S.stock[id]--, invite(k, yes)))
      : say(n, [R.hi, `（お店の「つくる」で「${GOOD[a.f][0]}」を作って、そうこに 入れておこう）`], null);
  }
  if (a.t == 'dish') {
    const id = Object.keys(S.dish).find((i) => S.dish[i]);
    return id
      ? give(`「${DISH[id][0]}」を あげる`, () => (S.dish[id]--, invite(k, yes)))
      : say(n, [R.hi, '（さくら村の「みんなの おなべ」で りょうりを作ろう）'], null);
  }
  if (a.t == 'fac')
    return hasFac(a.k) ? invite(k, ['まあ！ すてきな「' + FAC[a.k][0] + '」が できたのね！']) : say(n, [R.hi], null);
  if (a.t == 'fish' || a.t == 'book') {
    const c = a.t == 'fish' ? Object.keys(FISH).filter((i) => S.book[i]).length : bookCount();
    return c >= a.n
      ? invite(k, [`${c}しゅるいも！？ すごい！ きみに ついていくよ！`])
      : say(n, [R.hi, `（いま ${c} / ${a.n}）`], null);
  }
  // 数が そろっているかを見る おねがい
  const CNT = {
    pop: [popN, '住人', '人'],
    deco: [() => S.town.d.length, 'かざり', 'こ'],
    road: [() => Object.keys(S.town.g).length, '道', 'ます'],
    sug: [() => S.sg.n, 'すごろく', '回'],
    sold: [() => S.shop.sold, '売れた数', 'こ'],
    cm: [() => Math.floor(Math.max(0, ...Object.keys(FISH).map((i) => S.book[i] || 0))), 'いちばん大きい魚', 'cm'],
  }[a.t];
  if (CNT) {
    const c = CNT[0]();
    return c >= a.n
      ? invite(k, ['すごい！ やくそくどおり、きみの町へ 行くよ！'])
      : say(n, [R.hi, `（${CNT[1]}：いま ${c} / ${a.n}${CNT[2]}）`], null);
  }
  if (a.t == 'pearl')
    return S.pearls >= a.n
      ? give(`しんじゅを ${a.n}こ わたす`, () => ((S.pearls -= a.n), hud(), invite(k, yes)))
      : say(n, [R.hi, `（しんじゅ：いま ${S.pearls} / ${a.n}）`], null);
  if (a.t == 'star')
    return (S.shop.best || 0) >= a.n
      ? invite(k, ['すばらしい発明だ！ きみの町で、もっと おもしろいものを 作ろう！'])
      : say(n, [R.hi], null);
  if (a.t == 'dance') {
    if (P.dance > 0) return invite(k, ['ぱおっ、ぱおっ！ たのしい！ ぼくも おどりたくなってきたぞう！']);
    return say(
      n,
      [R.hi],
      [
        [
          'おどって みせる',
          () => (
            (P.dance = 6),
            (hero.sqv = 4),
            Snd.play('win'),
            setTimeout(() => !talk.on && invite(k, ['ぱおっ、ぱおっ！ たのしい！ ぼくも おどりたくなってきたぞう！']), 2600)
          ),
        ],
        ['またあとで', 0],
      ],
    );
  }
  if (a.t == 'janken') {
    let win = 0;
    const play = (m) =>
      say(
        n,
        [m],
        [
          ...HAND.map((h, i) => [
            h,
            () => {
              const y = (Math.random() * 3) | 0,
                r = (y - i + 3) % 3; // 1: 勝ち
              Snd.play(r == 1 ? 'got' : r ? 'no' : 'ui');
              if (r == 1 && ++win >= a.n)
                return invite(k, [
                  k == 'mike'
                    ? `${HAND[y]}にゃ！ ……まけたにゃー！ やくそくだから、町へ行くにゃ！`
                    : `${HAND[y]}！ ……まけたー！ やくそくだから、町へ行くよ！`,
                ]);
              play(
                k == 'mike'
                  ? `あたしは ${HAND[y]}！ ${r == 1 ? `まけたにゃ。いま ${win}勝だにゃ。もう1回！` : r ? 'あたしの勝ちにゃ！ もう1回する？' : 'あいこにゃ！ もう1回！'}`
                  : `${HAND[y]}！ ${r == 1 ? `まけた！ いま ${win}勝だね。もう1回！` : r ? 'かった！ もう1回する？' : 'あいこ！ もう1回！'}`,
              );
            },
          ]),
          ['やめる', 0],
        ],
      );
    return play(R.hi + ' じゃーんけーん……');
  }
  if (a.t == 'quiz') {
    const L = [...QUIZ].sort(() => Math.random() - 0.5).slice(0, a.n);
    let i = 0;
    const next = (m) => {
      const [q, ok, ...ng] = L[i],
        O = [ok, ...ng].sort(() => Math.random() - 0.5);
      say(
        n,
        [m, `だい${i + 1}もん。${q}`],
        O.map((o) => [
          o,
          () => {
            if (o != ok) return Snd.play('no'), say(n, ['ざんねん！ また ちょうせんしにおいで。'], null);
            Snd.play('got');
            ++i >= L.length ? invite(k, ['せいかい！ ぜんぶ わかるなんて……きみ、ただものじゃないね。']) : next('せいかい！');
          },
        ]),
      );
    };
    return next(R.hi);
  }
}
// ---- 毎時間の おくりもの ----
function townGift() {
  const T_ = S.town,
    now = nowS();
  T_.gt = T_.gt || now;
  const h = Math.min(12, Math.floor((now - T_.gt) / 3600));
  if (h < 1) return;
  T_.gt += h * 3600;
  if ((now - T_.gt) / 3600 > 1) T_.gt = now;
  const x = hasFac('school') ? 2 : 1,
    L = {},
    add = (n, v) => (L[n] = (L[n] || 0) + v),
    mats = (ks, n) => {
      for (let i = 0; i < n; i++) {
        const k = ks[(Math.random() * ks.length) | 0];
        addMat(k, 1);
        add(MAT[k][0], 1);
      }
    },
    veg = (n) => {
      const ks = Object.keys(CROPS).filter((k) => k != 'hoshi' && !CROPS[k][6]);
      for (let i = 0; i < n; i++) {
        const k = ks[(Math.random() * ks.length) | 0];
        S.bag[k] = Math.min(99, have(k) + 1);
        add(FOODN[k], 1);
      }
    };
  if (skill('gather')) mats(['ki', 'hana', 'wata', 'kinoko', 'kai'], 2 * h * x);
  if (skill('mine')) mats(['ishi', 'ishi', 'garasu', 'nendo', 'koori'], 2 * h * x);
  if (skill('star')) mats(['tsuki', 'hoshi'], h * x);
  if (skill('sea')) mats(['kai', 'kai', 'sango'], 2 * h * x);
  if (skill('fire')) mats(['maguma', 'maguma', 'maguma', 'houseki'], h * x);
  if (skill('dig')) mats(['kaseki', 'kohaku'], h * x);
  if (hasFac('mine')) mats(['ishi', 'garasu', 'koori', 'maguma', 'nendo', 'sango'], 2 * h);
  if (skill('farm')) veg(h * x);
  if (hasFac('farm2')) veg(2 * h);
  if (S.town.f.length) {
    const p = Math.round(S.town.f.reduce((a, s) => a + (happy(folkOf(s)) ? 3 : 1), 0) * h * (skill('rent') ? 1.5 : 1));
    S.pearls += p;
    add('しんじゅ', p);
  }
  if (skill('pearl')) (S.pearls += 15 * h * x), add('しんじゅ', 15 * h * x);
  if (!Object.keys(L).length) return;
  Snd.play('win');
  save(1);
  popup({
    lead: '町の みんなから',
    title: 'おくりもの',
    text: Object.entries(L)
      .map(([k, n]) => `${k} ×${n}`)
      .join('、'),
    btn: 'ありがとう！',
    done: hud,
  });
}
// ---- 施設を描く ----
let townKey = null,
  townCols = [];
// 広場・お店・けいじばん（いつも同じもの）
function townBase() {
  const L = [],
    put = (G_, x, z, a) => L.push(...G_.map((g) => g.rotateY(a).translate(x, 0, z)));
  // 広場とお店
  L.push(
    part(cyl(9, 9, 0.08, 40), { c: '#e8dcc4', p: [0, 0.03, 0] }),
    part(tor(9, 0.18, 6, 50), { c: '#fffaf0', p: [0, 0.08, 0], r: [Math.PI / 2, 0, 0] }),
  );
  put(
    [
      part(box(5.4, 2.9, 2.2), { c: '#ffe9d0', t: '#fffaf0', p: [0, 1.45, -1.5] }),
      ...roofBox(6.2, 2.6, 2.9, 1.7, '#ff7a92', '#ffc0cc').map((g) => g.translate(0, 0, -1.5)),
      part(box(5.4, 0.9, 0.9), { c: '#a8754f', t: '#d9a878', p: [0, 0.45, 0.55] }),
      part(box(5.2, 0.1, 0.6), { c: '#c08a5e', p: [0, 1.92, -0.2] }),
      ...range(10).map((i) =>
        part(box(0.58, 0.1, 1.9), { c: i % 2 ? '#fffaf0' : '#ff7a92', p: [-2.61 + i * 0.58, 3.05, 0.5], r: [0.3, 0, 0] }),
      ),
      ...LR((s) => part(cyl(0.07, 0.07, 2.7, 8), { c: '#8a5a3c', p: [s * 2.6, 1.35, 1.2] })),
      ...flagP(2.3, 5, -1.5, '#ffd34d'),
    ],
    0,
    -1,
    SHOP_A,
  );
  // 掲示板（町の画面をひらく）
  put(
    [
      ...LR((s) => part(cyl(0.07, 0.08, 1.9, 8), { c: '#8a5a3c', p: [s * 0.9, 0.95, 0] })),
      part(box(2.1, 1.2, 0.12), { c: '#a8754f', p: [0, 1.4, 0] }),
      part(box(1.8, 0.95, 0.04), { c: '#fff6e2', p: [0, 1.4, 0.08] }),
      part(cone(1.5, 0.5, 4), { c: '#4a9fd0', p: [0, 2.3, 0], r: [0, Math.PI / 4, 0], s: [1, 1, 0.5] }),
    ],
    6,
    2.5,
    -0.5,
  );
  return [addProp(L, TOWN.x, townY(), TOWN.z)];
}
// ---- 大かんらん車 ----
let bigW = null;
function stepWheel(t) {
  const b = S.make && S.town.b.find((q) => q.k == 'wheel');
  if (!b || b == te?.sel) return void (bigW && (bigW.visible = false));
  if (!bigW) {
    bigW = new T.Group();
    bigW.w = new T.Mesh(
      merge([
        ...LR((s) => [
          part(tor(6.2, 0.14, 8, 60), { c: '#ff8fb5', p: [0, 0, s * 0.7] }),
          part(tor(4, 0.08, 8, 50), { c: '#ffd34d', p: [0, 0, s * 0.7] }),
        ]),
        ...range(12).flatMap((i) =>
          LR((s) =>
            part(cyl(0.07, 0.07, 6.2, 6), {
              c: '#fffaf0',
              p: [Math.sin(i * 0.5236) * 3.1, Math.cos(i * 0.5236) * 3.1, s * 0.7],
              r: [0, 0, -i * 0.5236],
            }),
          ),
        ),
        part(cyl(0.5, 0.5, 1.9, 18), { c: '#8d6fd1', r: [Math.PI / 2, 0, 0] }),
      ]),
      propMat,
    );
    bigW.cars = range(12).map(
      (i) =>
        new T.Mesh(
          merge([
            part(cyl(0.85, 0.7, 0.7, 14), { c: BLOOM[i % 6], t: '#ffffff', p: [0, -0.9, 0] }),
            part(cone(0.95, 0.5, 14), { c: BLOOM[(i + 2) % 6], p: [0, 0.7, 0] }),
            ...LR((s) => part(cyl(0.05, 0.05, 1.2, 6), { c: '#fffaf0', p: [s * 0.7, 0, 0] })),
          ]),
          propMat,
        ),
    );
    bigW.add(bigW.w, ...bigW.cars);
    scene.add(bigW);
  }
  const p = V3(TOWN.x + b.x, townY(), TOWN.z + b.z);
  bigW.visible = !P.room && hyp(p.x - cam.position.x, p.z - cam.position.z) < 300;
  bigW.position.set(p.x, p.y + 7.4, p.z);
  bigW.rotation.y = b.a;
  bigW.w.rotation.z = -t * 0.16;
  bigW.cars.forEach((c, i) => c.position.set(Math.sin(i * 0.5236 + t * 0.16) * 6.2, Math.cos(i * 0.5236 + t * 0.16) * 6.2, 0));
}
function rideWheel() {
  if (P.mt) mountOff();
  P.ride = { fer: 1, t: 0, i: null, from: P.pos.clone() };
  $('#hud').hidden = true;
  toast('かんらん車、しゅっぱーつ！');
}
function stepFerris(dt, t) {
  const r = P.ride;
  if (r.i == null) {
    let b = 1e9;
    bigW.cars.forEach((c, i) => c.position.y < b && ((b = c.position.y), (r.i = i)));
  }
  r.t += dt;
  const p = bigW.cars[r.i].getWorldPosition(V3());
  P.pos.set(p.x, p.y - 0.6, p.z);
  P.vel.set(0, 0, 0);
  P.yaw = bigW.rotation.y;
  P.swim = false;
  hero.g.position.copy(P.pos);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: 0, dance: Math.sin(r.t) > 0.6 });
  if (r.t > TAU / 0.16) {
    P.ride = null;
    $('#hud').hidden = false;
    P.pos.copy(r.from);
    petSnap();
    if (P2.on) p2snap();
    toast('ああ、たのしかった！');
  }
}
// ---- 町の画面 ----
let twTab = 'map',
  folkAll = 0;
MORE.town = (b) => {
  const T_ = S.town;
  if (!S.make)
    return void (b.innerHTML =
      '<h2>じぶんの町</h2><p>さくら村の モモのおねがいを 聞くと、自分の町を つくれるようになります。</p>');
  const sc = townScore(),
    rk = townRank(),
    nx = RANKS[rk + 1],
    here_ = inTown(P.pos.x, P.pos.z, 72) && !P.room,
    F = T_.f.map(folkOf),
    hp = F.filter(happy).length,
    TT = { map: '町の地図', res: 'スカウト', folk: `住人 ${popN()}人` };
  let h = `<h2>${esc(T_.n || 'うぱタウン')} <small>${RANKS[rk][0]}</small></h2><div class="q"><b>にぎわい ${sc}</b><small>${nx ? `あと ${nx[1] - sc}で「${nx[0]}」` : 'いちばん大きな町に なりました！'}　住人 ${popN()} / ${homesCap()}人</small><div class="m"><i style="width:${nx ? ((sc - RANKS[rk][1]) / (nx[1] - RANKS[rk][1])) * 100 : 100}%"></i></div></div><button class="btn" id="tgo">${here_ ? 'まちづくりモード' : '町へ行く'}</button><div class="slots">${Object.entries(
    TT,
  )
    .map(([k, n]) => `<button data-tt="${k}" aria-pressed="${twTab == k}">${n}</button>`)
    .join('')}<button id="tshop">お店・商品</button></div>`;
  if (twTab == 'map') {
    h += `<canvas id="tmap" width="640" height="640"></canvas><p>「まちづくりモード」で、建物・かざり・道を 好きな場所に置けます。</p><div class="row"><label for="tn">町の名前</label><input id="tn" type="text" maxlength="12" placeholder="うぱタウン" value="${esc(T_.n)}" autocomplete="off"></div>`;
  } else if (twTab == 'folk') {
    h += `<p>${homesCap() ? `あいている おうちがあると、住人が つぎつぎ 引っこしてきます。いま あと ${Math.max(0, vacancy())}人 すめます。` : '「おうち」を 建てると、住人が 引っこしてきます。'}</p>${F.length ? `<p>ねがいが かなっている人：<b>${hp} / ${F.length}人</b>（ふえると、にぎわいと しんじゅが ふえる）</p>` : ''}`;
    // まだ ない施設のうち、ほしがっている人が多いもの
    const w = {};
    for (const f of F) if (!happy(f)) w[f.wish] = (w[f.wish] || 0) + 1;
    h += Object.entries(w)
      .sort((p, q) => q[1] - p[1])
      .slice(0, 5)
      .map(([k, n]) => `<div class="q"><b>「${wishN(k)}」が ほしい</b><small>${n}人</small></div>`)
      .join('');
    h += F.slice(0, folkAll ? 400 : 12)
      .map((f) => `<div class="q ${happy(f) ? '' : 'done'}"><b>${f.n}</b><small>${WISHW(f.wish, happy(f))}</small></div>`)
      .join('');
    if (F.length > 12 && !folkAll) h += `<button class="mini w" id="tall">ぜんいん見る（${F.length}人）</button>`;
  } else
    h += `<p>各地で「？」マークの 動物に話しかけて、町へ さそおう。とくぎを もっています。</p>${Object.entries(RES)
      .filter(([k, r]) => r.at && (!r.when || r.when() || living(k)))
      .map(
        ([k, r]) =>
          `<div class="q ${living(k) ? '' : 'done'}"><b>${living(k) || T_.ok[k] ? r.n : '？？？'}</b><small>${living(k) ? r.sd : (T_.ok[k] ? '町に来たがっている！ ' : '') + `${{ lakeside: '湖のほとり', cloud: '雲の王国', city: 'みなもの都' }[r.at[0]] || BIOME_NAME[r.at[0]]}に いるみたい${r.night ? '（夜だけ）' : ''}`}</small></div>`,
      )
      .join('')}`;
  b.innerHTML = h;
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e, Object.values(e.dataset)[0])));
  on('[data-tt]', (e, k) => ((twTab = k), (folkAll = 0), Snd.play('ui'), drawPanel(), ($('#pb').scrollTop = 0)));
  on('#tshop', () => openPanel('myshop'));
  on('#tall', () => ((folkAll = 1), redraw()));
  on('#tgo', () => (here_ ? startTed() : ((S.way[TOWNWAY] = 1), warp(TOWNWAY))));
  if ($('#tmap')) townMap($('#tmap'));
  const tn = $('#tn');
  if (tn)
    tn.onchange = () => {
      T_.n = tn.value = cleanName(tn.value, 12);
      ways[TOWNWAY].n = T_.n || 'じぶんの町';
      save(1);
      scrollTo(0, 0);
      redraw();
    };
  thumbQ = [...b.querySelectorAll('[data-y]')];
};
function rankUp() {
  const r = (S.town.top || 0) + 1, // 1段ずつ おいわいする
    pay = [0, 150, 400, 800, 2000, 5000, 10000][r];
  if (r > townRank()) return;
  S.town.top = r;
  S.pearls += pay;
  const it = ['', '', 'mayor', '', 'crown2'][r];
  setTimeout(() => {
    popup({
      lead: '町が 大きくなった！',
      title: `「${RANKS[r][0]}」に なりました！`,
      text: `おいわいに しんじゅ ${pay}！${Object.values(FAC).some((f) => f[4] == r) ? ' 建てられる施設が ふえたよ。' : ''}`,
      btn: 'ばんざーい！',
      done: () => (it && giveItem(it), hud()),
    });
    Snd.play('win');
    P.dance = 4;
  }, 1400);
  save(1);
}
// 近くのもの: moreNear から呼ばれる
function townNear(c, D) {
  if (!S.make || P.room) return;
  for (const k in resM) {
    const p = resM[k].g.position;
    if (resM[k].g.visible) c(D(p.x, p.y, p.z), RES[k].n + 'と話す', () => talkRes(k));
  }
  if (!inTown(P.pos.x, P.pos.z, 64)) return;
  for (const m of folkM) {
    const p = m.g.position,
      ok = happy(m.f);
    c(D(p.x, p.y, p.z) + 0.3, m.f.n + 'と話す', () =>
      say(m.f.n, [WISHW(m.f.wish, ok), ok ? '町長さん、ありがとう！' : 'まちづくり、がんばってね！'], null),
    );
  }
  const s = shopAt(0, 0, 1.6),
    Y = townY();
  c(D(s.x, Y, s.z), 'お店をひらく（商品をならべる）', () => ((shTab = 'put'), openPanel('myshop')));
  c(D(TOWN.x + 6, Y, TOWN.z + 3.2), '町をつくる', () => startTed());
  for (const b of S.town.b) {
    const u = FAC[b.k][7],
      f = FOOT[b.k] + 0.1;
    if (u) c(D(TOWN.x + b.x + Math.sin(b.a) * f, Y, TOWN.z + b.z + Math.cos(b.a) * f), `「${FAC[b.k][0]}」に 入る`, u);
  }
}
Object.assign(ITEMS, {
  mayor: {
    n: '町長の シルクハット',
    s: 'head',
    build: (f) =>
      f(
        'head',
        hat(
          mesh(cyl(0.33, 0.36, 0.52, 28), '#3a3a5a', [0, 0.14, 0]),
          mesh(cyl(0.62, 0.62, 0.05, 30), '#3a3a5a', [0, -0.1, 0]),
          ring(0.36, 0.05, '#ff6f91', -0.02),
          mesh(star(0.12, 0.04), '#ffd34d', [0, 0.05, 0.38]),
        ),
      ),
  },
  crown2: {
    n: 'みやこの 大かんむり',
    s: 'head',
    build: (f) => {
      const g = hat(mesh(cyl(0.42, 0.38, 0.24, 28), M_('#ffd34d', { e: 0.2 }), [0, 0, 0]), ring(0.41, 0.06, '#ff6f91', -0.1));
      range(8).forEach((i) =>
        g.add(
          mesh(cone(0.09, 0.26, 8), M_('#ffd34d', { e: 0.2 }), [Math.sin(i * 0.785) * 0.38, 0.22, Math.cos(i * 0.785) * 0.38]),
          mesh(sph(0.06, 10, 8), ['#ff5f8a', '#5fb8ff', '#8fe0b8', '#c48bff'][i % 4], [
            Math.sin(i * 0.785) * 0.42,
            0.02,
            Math.cos(i * 0.785) * 0.42,
          ]),
        ),
      );
      f('head', g);
    },
  },
});
const townP = (x = 4, z = -12) => V3(TOWN.x + x, townY(), TOWN.z + z);
Object.assign(NPCS, {
  toma: {
    n: 'ハムスターのトマ（町づくり係）',
    at: [TOWN.x + 5, TOWN.z - 11],
    look: { c: '#f0b870', y: '#fff6e6', ear: 'round', et: '#ffc9b0', scarf: '#3f9c94', hat: '#ffd34d', sc: 0.9 },
    show: () => S.make,
    idle: [
      '素材は、場所によって ちがうものが 落ちてるよ。海、雪山、砂丘……いろいろ歩いてみて！',
      '住人は、各地の「？」マークが 目じるし！ とくぎを もっているんだ。',
      'お店の「はやり」は、毎日かわるよ。はやりの商品は 高く売れるんだ！',
      '町の けいじばんから「まちづくりモード」に 入れるよ。建物も 道も、好きな場所に 置けるんだ！',
      'あいている おうちがあると、住人が どんどん 引っこしてくるよ。アパートや タワーなら、いっぺんに たくさん！',
    ],
  },
});
const matGift = (o) => {
  for (const [k, n] of Object.entries(o)) addMat(k, n);
};
Object.assign(Qs, {
  town1: {
    npc: 'momo',
    end: 'toma',
    go: 1,
    n: 'じぶんの町を つくろう',
    goal: '南の海べの 空き地で、トマに会う',
    need: ['home'],
    pearls: 40,
    a: [
      'ねえねえ、すごい話があるの！ 南の海べに、ひろーい空き地が見つかったんだって。',
      'そこに、自分だけの町を つくっていいんだって！ お店も出せるの！',
      '町づくり係の トマが 待ってるよ。いまから いっしょに 行こう！',
    ],
    b: [
      'やあ、きみが 町長さんだね！ ぼくは トマ。',
      'ここに、好きな施設を 建てられるよ。まずは「素材」が いるんだ。',
      '島を歩くと、きらきら光る素材が 落ちてる。さわるだけで ひろえるよ。さいしょの ぶんは、あげるね！',
    ],
  },
  town2: {
    npc: 'toma',
    n: 'さいしょの いっけん',
    goal: '町のけいじばんで「おうち」を 建てる',
    chk: () => homesCap() > 0,
    at: () => townP(6, 3),
    need: ['town1'],
    pearls: 60,
    a: [
      'まずは「住人のおうち」を 建てよう！ 1けんで 2人すめるよ。',
      'お店のとなりの けいじばんを しらべて、好きな場所に 置いてね。向きや 色も かえられるよ！',
    ],
    b: ['わあ、りっぱな おうち！ これで 住人を よべるね！'],
  },
  shop1: {
    npc: 'toma',
    n: 'おみせを ひらこう',
    goal: '商品を作って お店にならべ、3こ 売る',
    chk: () => S.shop.sold >= 3,
    at: () => shopAt(0, 0, 2),
    need: ['town2'],
    pearls: 80,
    a: [
      '広場の お店は、きみのお店だよ。素材で 商品を作って、ならべてみよう！',
      'お客さんは、ゲームをしていない間も ゆっくり来てくれるんだ。',
    ],
    b: ['もう 3こも 売れたの！？ 商売の天才だ！', 'お店の「開発」では、せかいに1つだけの オリジナル商品が 作れるよ！'],
  },
  town3: {
    npc: 'toma',
    n: 'スカウトの たび',
    goal: '各地の「？」マークの動物を、2人 町にさそう',
    chk: () => Object.keys(S.town.r).length >= 2,
    at: () => {
      const k = Object.keys(resM)
        .filter((q) => !living(q) && resShown(q))
        .sort((a, b) => resM[a].spot.distanceTo(P.pos) - resM[b].spot.distanceTo(P.pos))[0];
      return k ? resM[k].spot : townP();
    },
    need: ['town2'],
    pearls: 100,
    a: [
      'おうちが あるなら、住人を さがしに行こう！',
      '各地に「？」マークの 動物がいるよ。おねがいを かなえたり、じゃんけんで勝ったりすると、来てくれるんだ。',
      'みんな、それぞれ すごい「とくぎ」を もってるよ！',
    ],
    b: ['町が にぎやかになってきた！ みんな、たのしそう！'],
  },
  shop2: {
    npc: 'toma',
    n: 'ヒット商品を 開発せよ',
    goal: 'お店の「開発」で、★3つ以上の オリジナル商品を作る',
    chk: () => (S.shop.best || 0) >= 3,
    at: () => shopAt(0, 0, 2),
    need: ['shop1'],
    pearls: 150,
    item: 'mayor',
    a: [
      'いよいよ、オリジナル商品の 開発だ！',
      '素材には「かわいい」「きれい」「ふしぎ」の 力があるんだ。形との 組みあわせで 点数がかわるよ。',
      '★3つ以上の ヒット商品を めざそう！',
    ],
    b: ['これは すごい！ 町じゅうの うわさに なるよ！', '町長さんに ふさわしい ぼうしを 用意したよ！'],
  },
  town4: {
    npc: 'toma',
    n: 'めざせ、大きな町！',
    goal: '町の にぎわいを 150にする',
    chk: () => townScore() >= 150,
    at: () => townP(6, 3),
    need: ['town3', 'shop2'],
    pearls: 500,
    a: ['施設と住人が ふえると「にぎわい」が 上がるよ。', '「大きな町」になったら、大かんらん車だって 建てられるんだ！'],
    b: ['見て、この景色！ さいしょは 空き地だったなんて、うそみたい！', '町長さん、これからも よろしくね！'],
  },
});
ONS.town1 = () => {
  S.make = 1;
  S.shop.t = nowS();
  matGift({ ki: 14, ishi: 8, hana: 6, wata: 4 });
  S.way[TOWNWAY] = 1;
  drawTown();
  setTimeout(() => {
    warp(TOWNWAY);
    toast('素材を もらった！ もくざい14、いし8、はなびら6、もめん4');
  }, 500);
};
const freshTown = () => ({
  town: { v: 2, n: '', b: [], d: [], g: {}, f: [], dy: {}, r: {}, ok: {}, gt: 0, top: 0, song: null, aq: 0 },
});
function cleanTown(o, f, num, obj) {
  Object.assign(f, freshTown());
  const t = obj(o.town),
    int = (v, hi) => Math.round(num(v, 0, hi, 0));
  f.town.n = cleanName(t.n, 12);
  cleanBuild(t, f.town, num, !!o.make);
  for (const k in RES) {
    if (obj(t.r)[k]) f.town.r[k] = 1;
    if (obj(t.ok)[k]) f.town.ok[k] = 1;
  }
  f.town.gt = Math.min(nowS(), int(t.gt, 1e11));
  f.town.top = int(t.top, 6);
  f.town.aq = int(t.aq, 1e6);
  if (typeof t.song == 'string' && Object.keys(THEMES).includes(t.song)) f.town.song = t.song;
}
let twIn = 0;
function stepTown(dt, t) {
  if (!S.make) return;
  const near_ = inTown(P.pos.x, P.pos.z, 110) && !P.room;
  if (tick % 15 == 7) {
    drawTown();
    if (near_) drawShelf();
    const v = !P.room && hyp(TOWN.x - cam.position.x, TOWN.z - cam.position.z) < 420;
    for (const k in chunks) for (const m of chunks[k].m) m.visible = v;
    for (const m of [...(baseM || []), roadM, ...tmv.map((q) => q.m)]) if (m) m.visible = v;
    if (shopM) shopM.visible = near_;
    const i = inTown(P.pos.x, P.pos.z, 56) && !P.room && !te;
    if (i && !twIn && !talk.on && !panel) townGift();
    twIn = i;
  }
  if (tick % 60 == 9 && near_ && !te && !talk.on && !panel && !P.ride && $('#get').hidden && townRank() > (S.town.top || 0))
    rankUp();
  stepRes(dt, t);
  stepFolk(dt, t);
  stepWheel(t);
  if (near_ || te)
    for (const m of tmv) {
      m.f(t, dt);
      if (m.m.c && P.ride?.tw && !te) m.m.updateMatrixWorld();
    }
  // ふんすいの 水しぶき
  if (near_ && Math.random() < dt * 14) {
    const L = S.town.d.filter((d) => d.k == 'fount'),
      d = L[(Math.random() * L.length) | 0];
    if (d)
      puff(V3(TOWN.x + d.x, townY() + 3, TOWN.z + d.z), 3, ['#ffffff', '#c4f2ff'], { s: 1.6, vy: 2.4, g: 7, l: 0.9, sz: 0.3 });
  }
}
const facGeo = (k) =>
  DEC[k]
    ? DEC[k][4]()
    : [...FAC[k][6](tintOf({ r: k.length % 6, w: k.length % 3 })), ...(k == 'wheel' || TANI[k] ? aniStill(k) : [])];
const dimAt = () => dimOf(P.pos.x); // 地下や月にいるとき、その名前
