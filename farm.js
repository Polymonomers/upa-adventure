// はたけと料理、リュック
// 作物: [名前, たねのねだん, 育つ秒数, とれる数, 色, 葉の色]
const CROPS = {
  ninjin: ['にんじん', 3, 90, 2, '#ff8a2a', '#5fb84a'],
  tomato: ['トマト', 4, 150, 3, '#f0402f', '#4f9a45'],
  mugi: ['こむぎ', 3, 150, 3, '#f2c94c', '#c9b04a'],
  ichigo: ['いちご', 6, 240, 3, '#ff3f5f', '#4fae52'],
  kabocha: ['かぼちゃ', 6, 300, 2, '#ff9a2e', '#4f8f45'],
  himawari: ['ひまわり', 5, 240, 2, '#ffd21f', '#5aa845'],
  hoshi: ['ほしのみ', 15, 480, 2, '#ffe45c', '#8f7fe0'],
};
const FOODN = { ...Object.fromEntries(Object.entries(CROPS).map(([k, c]) => [k, c[0]])), sakana: 'さかな' };
// 効果: [名前, せつめい]
const FXN_ = {
  speed: ['はや足', '走るのが速くなる'],
  jump: ['ぴょんぴょん', '高くとべる'],
  swim: ['すいすい', '泳ぎが速くなる'],
  glide: ['ふわり', 'あわグライドが 速く長くなる'],
  pearl: ['キラキラ', 'ひろったしんじゅが 2倍'],
  warm: ['ぽかぽか・ひんやり', '寒さと暑さが 平気になる'],
  friend: ['なかよし', '生きものが 逃げにくく、でんせつにも 会いやすい'],
  star: ['ほしのからだ', 'からだが軽くなって きらきら光る'],
};
// 料理: [名前, 材料, 効果, 秒数, 皿の色, 中身の色]
const DISH = {
  salad: ['にじいろサラダ', { ninjin: 1, tomato: 1 }, ['speed'], 180, '#ffffff', ['#7ccf5f', '#ff8a2a', '#f0402f']],
  yaki: ['こんがり やきざかな', { sakana: 1 }, ['jump'], 180, '#8fc8e8', ['#d99a52', '#f0c98a', '#b8763a']],
  pan: ['ふわふわパン', { mugi: 2 }, ['swim'], 180, '#f7e3c0', ['#e0a356', '#f0c27a', '#d18f42']],
  soup: ['かぼちゃスープ', { kabocha: 2 }, ['warm'], 240, '#a86a42', ['#ffb347', '#ffd08a', '#ff9a2e']],
  cake: ['いちごケーキ', { ichigo: 2, mugi: 1 }, ['pearl'], 240, '#ffd6e4', ['#fffaf2', '#ff3f5f', '#fff0d8']],
  cookie: ['ひまわりクッキー', { himawari: 1, mugi: 1 }, ['friend'], 300, '#c9e8a8', ['#e8b45c', '#ffd21f', '#8a5a34']],
  pizza: ['おさかなピザ', { tomato: 1, mugi: 1, sakana: 1 }, ['glide'], 240, '#e8d0b0', ['#f2c069', '#f0402f', '#8fc8e8']],
  curry: [
    'ごろごろカレー',
    { ninjin: 1, kabocha: 1, sakana: 1 },
    ['speed', 'jump'],
    240,
    '#ffffff',
    ['#c98a3a', '#ff8a2a', '#fffaf0'],
  ],
  jelly: ['ほしのゼリー', { hoshi: 2 }, ['star', 'glide'], 240, '#d8ccff', ['#b8a0ff', '#ffe45c', '#e6fbff']],
  feast: [
    'おうさまの ごちそう',
    { hoshi: 1, ichigo: 1, kabocha: 1, sakana: 2 },
    ['speed', 'jump', 'swim', 'pearl', 'warm'],
    300,
    '#ffd34d',
    ['#ff8a5a', '#7ccf5f', '#ffe45c'],
  ],
};

const fxOn = (k) => (P.fx[k] > 0 ? 1 : 0);
const have = (k) => S.bag[k] || 0;
const canCook = (k) => Object.entries(DISH[k][1]).every(([i, n]) => have(i) >= n);
const seedOpen = (k) => (k == 'hoshi' || k == 'hoshibana' ? st('skycall') == 2 : k != 'nijibara' || floN() >= NIJIN);

// ---- 家具としての「はたけ」と「おなべ」 ----
FURN.hatake = Object.assign(
  [
    'はたけ',
    40,
    0,
    () => [
      part(box(2.1, 0.3, 1.5), { c: '#9a6a42', t: '#c49060', p: [0, 0.13, 0] }),
      part(box(1.86, 0.12, 1.26), { c: '#5a3d28', t: '#7a5538', p: [0, 0.27, 0] }),
      ...[-0.36, 0, 0.36].map((z) =>
        part(new T.CapsuleGeometry(0.1, 1.55, 3, 8), { c: '#6b4a30', p: [0, 0.3, z], r: [0, 0, Math.PI / 2], s: [0.6, 1, 1] }),
      ),
    ],
  ],
  { cat: 'yard' },
);
const potParts = () => [
  ...[0, 1, 2, 3, 4, 5, 6].map((i) =>
    part(rockGeo(i + 2, 0.2), { c: '#8d8896', t: '#c4bfcc', p: [Math.cos(i * 0.9) * 0.62, 0.08, Math.sin(i * 0.9) * 0.62] }),
  ),
  ...[0, 1, 2].map((i) =>
    part(cyl(0.07, 0.07, 0.9, 7), { c: '#7a4f33', t: '#a8754f', p: [0, 0.12, 0], r: [Math.PI / 2, 0, i * 1.05] }),
  ),
  ...[0, 1, 2, 3].map((i) =>
    part(cone(0.13, 0.42, 7), { c: '#ff7a2a', t: '#ffe27a', k: 1.7, p: [Math.cos(i * 1.6) * 0.2, 0.3, Math.sin(i * 1.6) * 0.2] }),
  ),
  part(new T.SphereGeometry(0.6, 24, 14, 0, TAU, 1.15, 2), { c: '#33384a', t: '#5a6078', p: [0, 0.92, 0] }),
  part(tor(0.55, 0.07, 8, 28), { c: '#6d7590', p: [0, 1.15, 0], r: [Math.PI / 2, 0, 0] }),
  part(cyl(0.52, 0.52, 0.05, 24), { c: '#ffb347', k: 1.1, p: [0, 1.08, 0] }),
  ...[0, 1, 2, 3, 4].map((i) =>
    part(sph(0.09, 8, 6), {
      c: ['#ff8a2a', '#7ccf5f', '#fff0c4', '#f0402f', '#ffd21f'][i],
      p: [Math.cos(i * 2.4) * 0.3, 1.12, Math.sin(i * 2.4) * 0.3],
    }),
  ),
  part(cyl(0.035, 0.035, 0.9, 7), { c: '#c49060', p: [0.3, 1.4, 0.05], r: [0, 0, -0.5] }),
];
FURN.nabe = Object.assign(['りょうりの おなべ', 80, 0.7, potParts], { cat: 'kit' });

// ---- 苗と実の形 ---- g: 0 芽、1 育ちざかり、2 食べごろ
function plantGeo(k, g, v) {
  if (g && CROPS[k][6]) return floGeo(k, g, v);
  if (g && VEG2.includes(k)) return vegGeo(k, g == 2);
  const [, , , , c, l] = CROPS[k],
    leaf = (x, y, z, r, a, s = 1) =>
      part(sph(r, 10, 7), { c: l, t: '#a8dc7a', p: [x, y, z], r: [0, a, 0.6 * s], s: [1.5, 0.3, 0.75] });
  if (!g)
    return [
      leaf(0.05, 0.12, 0, 0.055, 0, 1),
      leaf(-0.05, 0.12, 0, 0.055, 0, -1),
      part(cyl(0.012, 0.016, 0.12, 5), { c: l, p: [0, 0.05, 0] }),
    ];
  const b = g == 2,
    L = [];
  if (k == 'mugi')
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26,
        x = Math.cos(a) * 0.09,
        z = Math.sin(a) * 0.09;
      L.push(
        part(cyl(0.012, 0.014, b ? 0.62 : 0.4, 5), { c: b ? '#d9b04a' : '#9ac45a', p: [x, b ? 0.31 : 0.2, z], r: [z, 0, -x] }),
      );
      if (b) L.push(part(sph(0.06, 8, 6), { c, t: '#ffe9a0', p: [x * 1.5, 0.66, z * 1.5], s: [0.7, 1.9, 0.7] }));
    }
  else if (k == 'himawari') {
    L.push(
      part(cyl(0.022, 0.03, b ? 0.95 : 0.5, 6), { c: l, p: [0, b ? 0.47 : 0.25, 0] }),
      leaf(0.13, 0.35, 0, 0.09, 0, 1),
      leaf(-0.13, 0.27, 0, 0.09, 0, -1),
    );
    if (b) {
      for (let i = 0; i < 12; i++)
        L.push(
          part(sph(0.075, 8, 6), {
            c,
            t: '#fff0a0',
            k: 1.1,
            p: [Math.cos(i * 0.5236) * 0.2, 1 + Math.sin(i * 0.5236) * 0.2, 0.05],
            r: [0, 0, i * 0.5236],
            s: [1.4, 0.65, 0.35],
          }),
        );
      L.push(part(sph(0.15, 12, 8), { c: '#7a4a24', p: [0, 1, 0.07], s: [1, 1, 0.45] }));
    }
  } else if (k == 'ninjin') {
    for (let i = 0; i < 6; i++)
      L.push(
        part(cone(0.035, b ? 0.42 : 0.26, 5), {
          c: l,
          t: '#9ade6a',
          p: [Math.cos(i) * 0.06, b ? 0.32 : 0.18, Math.sin(i) * 0.06],
          r: [Math.sin(i) * 0.5, 0, -Math.cos(i) * 0.5],
        }),
      );
    if (b) L.push(part(sph(0.11, 12, 8), { c, t: '#ffb06a', p: [0, 0.06, 0], s: [1, 0.9, 1] }));
  } else if (k == 'kabocha') {
    for (let i = 0; i < 4; i++) L.push(leaf(Math.cos(i * 1.57) * 0.2, 0.12, Math.sin(i * 1.57) * 0.2, 0.12, -i * 1.57, 0.4));
    if (b)
      for (let i = 0; i < 7; i++)
        L.push(
          part(sph(0.13, 10, 8), {
            c,
            t: '#ffc06a',
            p: [Math.cos(i * 0.9) * 0.1, 0.19, Math.sin(i * 0.9) * 0.1],
            s: [0.75, 1.1, 0.75],
          }),
        );
    if (b) L.push(part(cyl(0.025, 0.035, 0.13, 6), { c: '#5f7a3a', p: [0, 0.36, 0], r: [0.2, 0, 0.2] }));
  } else if (k == 'hoshi') {
    L.push(part(cyl(0.02, 0.03, b ? 0.6 : 0.35, 6), { c: l, t: '#c8bcff', p: [0, b ? 0.3 : 0.18, 0] }));
    for (let i = 0; i < 4; i++)
      L.push(leaf(Math.cos(i * 1.57) * 0.11, 0.16 + i * 0.07, Math.sin(i * 1.57) * 0.11, 0.075, -i * 1.57, 0.5));
    if (b)
      L.push(
        part(star(0.19, 0.07), { c, t: '#fffbe0', k: 1.7, p: [0, 0.72, 0] }),
        part(star(0.1, 0.04), { c, t: '#fffbe0', k: 1.7, p: [0.16, 0.45, 0.06] }),
      );
  } else {
    // トマト、いちご
    const h = k == 'tomato' ? 0.55 : 0.2;
    if (k == 'tomato') L.push(part(cyl(0.02, 0.025, b ? h : h * 0.6, 6), { c: l, p: [0, (b ? h : h * 0.6) / 2, 0] }));
    for (let i = 0; i < 6; i++)
      L.push(
        leaf(
          Math.cos(i * 1.05) * 0.13,
          h * (0.35 + (i % 3) * 0.25) * (b ? 1 : 0.7),
          Math.sin(i * 1.05) * 0.13,
          0.085,
          -i * 1.05,
          0.5,
        ),
      );
    if (b)
      for (let i = 0; i < 4; i++)
        L.push(
          part(k == 'tomato' ? sph(0.085, 12, 8) : cone(0.07, 0.15, 10), {
            c,
            t: k == 'tomato' ? '#ff8a6a' : '#ff7a8f',
            k: 1.1,
            p: [
              Math.cos(i * 1.57 + 0.5) * 0.17,
              h * (k == 'tomato' ? 0.45 + (i % 2) * 0.35 : 0.45),
              Math.sin(i * 1.57 + 0.5) * 0.17,
            ],
            r: k == 'tomato' ? 0 : [Math.PI, 0, 0],
          }),
        );
  }
  return L;
}
const grown = (f) => (f.c ? clamp((Date.now() - f.t) / 1000 / CROPS[f.c][2]) : 0),
  stage = (f) => {
    const g = grown(f);
    return g >= 1 ? 2 : g > 0.35 ? 1 : 0;
  },
  leftT = (f) => {
    const s = Math.ceil(CROPS[f.c][2] * (1 - grown(f)));
    return s > 90 ? 'あと' + Math.ceil(s / 60) + '分' : 'あと' + s + '秒';
  };
let farmM = [],
  farmKey = '',
  farmT = 0;
// 育ちぐあいが変わったときだけ、形を作りなおす
function drawFarm(force) {
  const key = homeOpen()
    ? S.homes.map((h) => h.items.filter((f) => f.c).map((f) => [f.c, stage(f), f.x, f.z, f.r, f.i])).join('/')
    : '';
  if (key == farmKey && !force) return;
  farmKey = key;
  for (const m of farmM.splice(0)) {
    scene.remove(m);
    m.geometry.dispose();
  }
  if (!key) return;
  S.homes.forEach((h, n) => {
    for (const room of [0, 1, 2, 3, 4, 5, 6]) {
      const L = h.items.filter((f) => f.c && FURN[f.k] && (f.i || 0) == room);
      if (!L.length) continue;
      const m = new T.Mesh(
        merge(
          L.flatMap((f) =>
            [-0.62, 0, 0.62].flatMap((x, i) =>
              [-0.3, 0.3].map((z, j) =>
                merge(plantGeo(f.c, stage(f), i * 2 + j))
                  .rotateY(i * 2 + j)
                  .translate(x, 0.32, z)
                  .rotateY(f.r)
                  .translate(f.x, 0, f.z),
              ),
            ),
          ),
        ),
        propMat,
      );
      m.castShadow = true;
      m.position.set(HOMES[n].x, oy(n, room), HOMES[n].z);
      m.userData.room = roomKey(n, room);
      scene.add(m);
      farmM.push(m);
    }
  });
}
function farmUse(f) {
  if (!f.c) return openSeed(f);
  const C_ = CROPS[f.c],
    n = curHome(),
    at = V3(HOMES[n].x + f.x, oy(n, f.i) + 0.7, HOMES[n].z + f.z);
  if (stage(f) == 2) {
    const c = C_[3] + (f.u ? 1 : 0);
    S.bag[f.c] = Math.min(99, have(f.c) + c);
    S.hv++;
    kz('crop');
    if (isFlo(f.c)) gotFlower(f.c, f);
    toast(`${C_[0]}を ${c}こ しゅうかくした！${f.u ? '（水やりボーナス +1）' : ''}`);
    puff(at, 30, [C_[4], C_[5], '#fff'], { s: 3, vy: 4 });
    Snd.play('win');
    delete f.c;
    delete f.t;
    delete f.u;
    P.dance = 1;
  } else if (!f.u) {
    f.u = 1;
    f.t -= CROPS[f.c][2] * (1 - grown(f)) * 500; // のこりの時間が半分になる
    puff(at, 26, ['#bfefff', '#8fd8ff', '#fff'], { s: 2, vy: 3, g: 8 });
    Snd.play('splash');
    toast(C_[0] + 'に 水をあげた！ ' + leftT(f));
  } else toast(C_[0] + 'は すくすく そだっている。' + leftT(f));
  drawFarm();
  hud();
  save(1);
}
const isPlot = (k) => k == 'hatake' || k == 'kadan';
const farmLabel = (f) =>
  !f.c ? 'たねをまく' : stage(f) == 2 ? CROPS[f.c][0] + 'を しゅうかくする' : f.u ? 'ようすを見る' : 'みずをやる';

// ---- 料理 ----
function buildPot() {
  const [x, z] = landNear(121, 243, 2, 40, 0.3),
    y = height(x, z);
  G.pot = V3(x, y, z);
  prop(potParts(), x, y, z, 0.4, 1.25, null, 240);
  addCollider(x, z, 0.8);
}
function cook(k) {
  if (!canCook(k)) return;
  for (const [i, n] of Object.entries(DISH[k][1])) {
    S.bag[i] -= n;
    if (!S.bag[i]) delete S.bag[i];
  }
  S.dish[k] = Math.min(20, (S.dish[k] || 0) + 1);
  const first = !S.ck[k];
  S.ck[k] = 1;
  kz('cook');
  if (first) S.pearls += 10;
  Snd.play('win');
  P.dance = 2;
  puff(V3(P.pos.x, P.pos.y + 1.4, P.pos.z), 30, DISH[k][5], { s: 3, vy: 4 });
  toast(`「${DISH[k][0]}」が できた！${first ? ' あたらしい料理 しんじゅ +10' : ''} リュックから食べられるよ`);
  if (Object.keys(DISH).every((q) => DISH2[q] || q == 'natsu' || S.ck[q])) giveItem('chef');
  hud();
  save(1);
}
function eat(k) {
  if (!S.dish[k]) return;
  if (!--S.dish[k]) delete S.dish[k];
  for (const e of DISH[k][2]) P.fx[e] = Math.max(P.fx[e] || 0, DISH[k][3] * (skill('cook') ? 2 : 1));
  hero.sqv = 4;
  P.dance = 1.4;
  puff(V3(P.pos.x, P.pos.y + 1.1, P.pos.z), 26, ['#ff9cc0', '#ffe27a', '#fff'], { s: 2.4, vy: 3 });
  Snd.play('got');
  toast(`もぐもぐ… おいしい！ ${DISH[k][2].map((e) => FXN_[e][0]).join('・')} の効果！`);
  hud();
  save(1);
}
const cropIcon = (k) => (k == 'sakana' ? sakanaGeo() : plantIcon(k)),
  sakanaGeo = () => fishGeo('aji'),
  plantIcon = (k) =>
    k == 'ninjin'
      ? [
          part(cone(0.16, 0.6, 14), { c: '#ff7a1f', t: '#ffb06a', r: [Math.PI, 0, 0.3] }),
          ...[0, 1, 2, 3].map((i) =>
            part(cone(0.05, 0.34, 5), {
              c: '#4fae45',
              t: '#9ade6a',
              p: [-0.1 + Math.cos(i * 1.57) * 0.06, 0.42, Math.sin(i * 1.57) * 0.06],
              r: [Math.sin(i * 1.57) * 0.4, 0, -Math.cos(i * 1.57) * 0.4],
            }),
          ),
        ]
      : plantGeo(k, 2),
  dishGeo = (k) => {
    const [, , , , c, L] = DISH[k],
      deep = ['soup', 'curry', 'jelly', 'natsu'].includes(k);
    return [
      part(cyl(0.62, 0.4, 0.1, 30), { c, t: '#ffffff', p: [0, 0.05, 0] }),
      part(tor(0.6, 0.035, 8, 34), { c: '#ffffff', p: [0, 0.1, 0], r: [Math.PI / 2, 0, 0] }),
      ...(DISH2[k]
        ? DISH2[k](L)
        : k == 'yaki'
          ? fishGeo('aji').map((g) =>
              g
                .scale(0.55, 0.55, 0.55)
                .rotateZ(Math.PI / 2)
                .rotateY(1.2)
                .translate(0, 0.22, 0),
            )
          : k == 'cake'
            ? [
                part(cyl(0.38, 0.4, 0.34, 26), { c: L[2], t: L[0], p: [0, 0.27, 0] }),
                ...[0, 1, 2, 3, 4, 5].map((i) =>
                  part(cone(0.08, 0.17, 10), { c: L[1], p: [Math.cos(i * 1.05) * 0.25, 0.52, Math.sin(i * 1.05) * 0.25] }),
                ),
              ]
            : k == 'pan'
              ? [0, 1, 2].map((i) =>
                  part(sph(0.24, 14, 10), {
                    c: L[2],
                    t: L[1],
                    p: [Math.cos(i * 2.1) * 0.22, 0.24, Math.sin(i * 2.1) * 0.22],
                    s: [1, 0.75, 1],
                  }),
                )
              : k == 'jelly'
                ? [
                    part(cone(0.36, 0.5, 24), { c: L[0], t: '#efe6ff', k: 1.15, p: [0, 0.32, 0], s: [1, 1, 1] }),
                    part(star(0.17, 0.06), { c: L[1], k: 1.6, p: [0, 0.68, 0] }),
                  ]
                : deep
                  ? [
                      part(cyl(0.5, 0.5, 0.08, 28), { c: L[0], p: [0, 0.13, 0] }),
                      ...Array.from({ length: 9 }, (_, i) =>
                        part(sph(0.085, 9, 7), {
                          c: L[1 + (i % 2)],
                          p: [Math.cos(i * 2.4) * 0.09 * Math.sqrt(i) * 1.5, 0.19, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i) * 1.5],
                        }),
                      ),
                    ]
                  : k == 'pizza' || k == 'cookie'
                    ? [
                        part(cyl(0.48, 0.48, 0.09, 28), { c: L[0], t: '#ffdf9a', p: [0, 0.16, 0] }),
                        ...Array.from({ length: 9 }, (_, i) =>
                          part(cyl(0.085, 0.085, 0.05, 12), {
                            c: L[1 + (i % 2)],
                            p: [Math.cos(i * 2.4) * 0.13 * Math.sqrt(i), 0.22, Math.sin(i * 2.4) * 0.13 * Math.sqrt(i)],
                          }),
                        ),
                      ]
                    : Array.from({ length: 16 }, (_, i) =>
                        part(sph(0.13, 10, 8), {
                          c: L[i % 3],
                          p: [Math.cos(i * 2.4) * 0.09 * Math.sqrt(i), 0.32 - i * 0.012, Math.sin(i * 2.4) * 0.09 * Math.sqrt(i)],
                        }),
                      )),
    ];
  };
const needTxt = (k) =>
  Object.entries(DISH[k][1])
    .map(([i, n]) => `<span class="${have(i) >= n ? 'ok' : 'ng'}">${useT(FOODN[i], n, have(i))}</span>`)
    .join(' ');
MORE.cook = (b) => {
  b.innerHTML = `<h2>りょうり <small>${Object.keys(S.ck).length} / ${Object.keys(DISH).length}</small></h2><p>おうちの「はたけ」でとれた野菜と、つった魚で作れます。「やきとうもろこし」より上の料理を ぜんぶ作ると「${ITEMS.chef.n}」がもらえます。材料は「使う数 / もっている数」です。</p>${Object.entries(
    DISH,
  )
    .map(([k, d]) => {
      const lock = d[1].hoshi && !seedOpen('hoshi');
      return `<div class="q row pt"><canvas data-y="d_${k}" width="160" height="160"></canvas><span>${lock ? '？？？' : d[0]}<small>${lock ? '雲の上の王国で とれる材料がいる' : d[2].map((e) => FXN_[e][0]).join('・')}</small>${lock ? '' : `<small class="nd">${needTxt(k)}</small>`}</span><button class="mini w" data-c="${k}" ${canCook(k) ? '' : 'disabled'}>つくる</button></div>`;
    })
    .join('')}`;
  for (const e of b.querySelectorAll('[data-c]')) e.onclick = () => (cook(e.dataset.c), redraw());
  thumbQ = [...b.querySelectorAll('[data-y]')];
};
MORE.bag = (b) => {
  const fr = friends(),
    fd = Object.keys(FOODN).filter(have),
    ds = Object.keys(DISH).filter((k) => S.dish[k]);
  b.innerHTML = `<h2>でんせつの なかま <small>${fr.length} / ${Object.keys(MOUNTS).length}</small></h2>${
    fr.length
      ? fr
          .map(
            (k) =>
              `<div class="q row pt"><canvas data-x="${k}" width="160" height="160"></canvas><span>${MYTH[k][0]}<small><b class="best">いちばん：${MOUNTS[k].b}</b>${MOUNTS[k].d}</small></span><button class="mini w" data-m="${k}">${P.mt?.k == k ? 'おりる' : 'のる'}</button></div>`,
          )
          .join('')
      : '<p>でんせつの生きものと友だちになると、ここから よんで乗れます。会える場所は「ずかん」を見てね。</p>'
  }<h2>宝の地図 <small>みつけた宝 ${S.tre.n}</small></h2>${S.tre.c ? '<canvas id="tmap" width="640" height="480"></canvas><p id="thint"></p>' : '<p>海や湖のきしを歩いていると、手紙の入った びんが 流れつくことがあります。</p>'}<h2>りょうり</h2>${
    ds
      .map(
        (k) =>
          `<div class="q row pt"><canvas data-y="d_${k}" width="160" height="160"></canvas><span>${DISH[k][0]} ×${S.dish[k]}<small>${DISH[k][2].map((e) => FXN_[e][1]).join('。')}（${DISH[k][3] / 60}分）</small></span><button class="mini w" data-e="${k}">たべる</button></div>`,
      )
      .join('') || '<p>まだありません。さくら村の「みんなの おなべ」で作れます。</p>'
  }${[
    ['ざいりょう', fd.filter((k) => !CROPS[k]?.[6]), '野菜は「はたけ」で、さかなは つりで手に入ります。'],
    ['花', fd.filter((k) => CROPS[k]?.[6]), '「はたけ」か「花だん」で そだてられます。クラフト屋さんで「花かざり」にできます。'],
  ]
    .map(
      ([t, L, p]) =>
        `<h2>${t}</h2><div class="grid">${L.map((k) => `<div class="it"><canvas data-y="${isFlo(k) ? `b_${k}0` : 'c_' + k}" width="160" height="160"></canvas><b>${FOODN[k]}</b><small>×${have(k)}</small></div>`).join('')}</div>${L.length ? '' : `<p>${p}</p>`}`,
    )
    .join('')}`;
  for (const e of b.querySelectorAll('[data-m]'))
    e.onclick = () => (P.mt?.k == e.dataset.m ? (mountOff(), redraw()) : mountUp(e.dataset.m));
  for (const e of b.querySelectorAll('[data-e]')) e.onclick = () => (eat(e.dataset.e), redraw());
  if (S.tre.c) drawTreasure($('#tmap'), $('#thint'));
  thumbQ = [...b.querySelectorAll('[data-x],[data-y]')];
};

// ---- 毎コマ ----
function stepFarm(dt) {
  if ((farmT -= dt) < 0) {
    farmT = 1;
    if (wet())
      for (const h of S.homes)
        for (const f of h.items)
          if (f.c && !f.u && !f.i && stage(f) < 2) (f.u = 1), (f.t -= CROPS[f.c][2] * (1 - grown(f)) * 500); // 雨が水やり
    drawFarm();
    const L = Object.keys(P.fx).filter((k) => P.fx[k] > 0),
      e = $('#fxs');
    e.hidden = !L.length;
    e.innerHTML = L.map((k) => `<span>${FXN_[k][0]} ${Math.ceil(P.fx[k])}</span>`).join('');
  }
  for (const m of farmM) m.visible = m.userData.room == roomNow() || (!m.userData.room && !!openAir());
  for (const k in P.fx)
    if (P.fx[k] > 0 && !panel && !talk.on && (P.fx[k] -= dt) <= 0) {
      delete P.fx[k];
      toast('「' + FXN_[k][0] + '」の効果が きれた');
    }
  if (fxOn('star') && Math.random() < dt * 9)
    puff(V3(P.pos.x, P.pos.y + Math.random() * 1.4, P.pos.z), 1, ['#ffe45c', '#c9a0ff', '#fff'], {
      s: 0.8,
      vy: 0.6,
      g: -0.3,
      l: 1.2,
    });
}

// ---- セーブの中身 ----
const freshNew = () => ({
  bag: {},
  dish: {},
  ck: {},
  hv: 0,
  fl: {}, // そだてたことのある花
  tre: { n: 0, c: null, seed: 1 },
  mt: null,
  duo: { eq: { skin: 'mint' } },
});
function cleanNew(o, f, num, obj) {
  Object.assign(f, freshNew());
  const cnt = (src, keys, hi) =>
    Object.fromEntries(keys.map((k) => [k, Math.round(num(obj(src)[k], 0, hi, 0))]).filter(([, n]) => n));
  f.bag = cnt(o.bag, Object.keys(FOODN), 99);
  f.dish = cnt(o.dish, Object.keys(DISH), 20);
  for (const k in DISH) if (obj(o.ck)[k]) f.ck[k] = 1;
  for (const k in FLO) if (obj(o.fl)[k]) f.fl[k] = 1;
  f.hv = Math.round(num(o.hv, 0, 1e6, 0));
  const t = obj(o.tre);
  f.tre.n = Math.round(num(t.n, 0, 1e5, 0));
  f.tre.seed = Math.round(num(t.seed, 1, 1e6, 1));
  if (Array.isArray(t.c) && t.c.length == 2 && t.c.every((v) => typeof v == 'number' && isFinite(v)))
    f.tre.c = t.c.map((v) => clamp(v, -950, 950));
  if (typeof o.mt == 'string' && MOUNTS[o.mt] && f.book[o.mt]) f.mt = o.mt;
  const e = obj(obj(o.duo).eq);
  for (const s in SLOTS) if (typeof e[s] == 'string' && f.items[e[s]] === 1 && slotOf(f, e[s]) == s) f.duo.eq[s] = e[s];
  for (const s of ['mint', 'pink']) if (e.skin == s) f.duo.eq.skin = s;
  // はたけに植わっているもの
  f.homes.forEach((h, n) => {
    const src = obj(Array.isArray(o.homes) && o.homes[n]).items;
    if (!Array.isArray(src)) return;
    for (const i of h.items)
      if (isPlot(i.k)) {
        const s = src.find((q) => q && q.k == i.k && q.x === i.x && q.z === i.z && (q.i || 0) == (i.i || 0));
        if (s && Object.prototype.hasOwnProperty.call(CROPS, s.c))
          Object.assign(i, { c: s.c, t: num(s.t, 0, 1e14, Date.now()) }, s.u ? { u: 1 } : {});
      }
  });
}

// ---- ごほうびと、おしえてくれるタスク ----
Object.assign(ITEMS, {
  strawhat: {
    n: 'はたけの むぎわらぼうし',
    s: 'head',
    build: (f) =>
      f(
        'head',
        hat(
          dome(0.43, '#f0cf7a', { r: 1 }),
          mesh(cyl(0.72, 0.76, 0.04, 36), M_('#f0cf7a', { r: 1 }), [0, -0.09, 0]),
          ring(0.44, 0.045, '#e2574a', -0.03),
          mesh(sph(0.09), '#ffd21f', [0.36, 0.0, 0.26]),
        ),
      ),
  },
  chef: {
    n: 'シェフのぼうし',
    s: 'head',
    build: (f) =>
      f(
        'head',
        hat(
          mesh(cyl(0.4, 0.37, 0.3, 30), M_('#ffffff', { e: 0.18 }), [0, 0.08, 0]),
          ...[0, 1, 2, 3, 4, 5].map((i) =>
            mesh(sph(0.2, 16, 12), M_('#ffffff', { e: 0.18 }), [Math.cos(i * 1.05) * 0.24, 0.32, Math.sin(i * 1.05) * 0.24]),
          ),
          mesh(sph(0.27, 16, 12), M_('#ffffff', { e: 0.18 }), [0, 0.42, 0]),
        ),
      ),
  },
});
Object.assign(Qs, {
  farm: {
    npc: 'mogu',
    n: 'はじめての はたけ',
    goal: 'おうちに「はたけ」をおいて、やさいを しゅうかくする',
    chk: () => S.hv > 0,
    at: () => V3(HOME.x, height(HOME.x, HOME.z), HOME.z),
    need: ['home'],
    pearls: 30,
    item: 'strawhat',
    a: [
      'おうちを たてたんだって？ それなら、土のことは モグにまかせるモグ！',
      '「はたけ」を2つあげるモグ。おうちの「もようがえ」の「にわ」から おけるモグ。',
      'たねをまいて、水をやって、とれたてのやさいを 見せてほしいモグ！',
    ],
    b: [
      'りっぱなやさいモグ！ いい土のにおいがするモグ。',
      'つぎは りょうりモグ。さくら村の「みんなの おなべ」で、なにか作ってみるモグ！',
    ],
  },
  cook: {
    npc: 'mogu',
    n: 'みんなの おなべ',
    goal: 'さくら村のおなべで、りょうりを1つ作る',
    chk: () => Object.keys(S.ck).length > 0,
    at: () => G.pot,
    need: ['farm'],
    pearls: 40,
    a: [
      'にんじんとトマトで「にじいろサラダ」、さかなだけでも「やきざかな」が作れるモグ。',
      'たべると、足がはやくなったり、高くとべたり、いいことがあるモグ！',
    ],
    b: ['もぐもぐ……おいしいモグ！', 'ごちそうになったお礼に、とっておきの やさいをあげるモグ。いろんな料理を ためしてみるモグ！'],
  },
});
function onStart(id) {
  ONS[id]?.();
  if (id == 'farm') {
    for (const h of S.homes) h.own.hatake = (h.own.hatake || 0) + 2;
    toast('「はたけ」を もらった！（おうちに2つずつ）');
  }
}
