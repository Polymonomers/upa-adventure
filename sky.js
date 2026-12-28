// 第3章: 雲の上の王国
const CLOUD = { x: -560, z: 600, y: 185 };
const skyOn = () => st('skycall') > 0; // 雲の王国が見えるようになったか
const nearCloud = (x, z, r = 190) => hyp(x - CLOUD.x, z - CLOUD.z) < r;
// 雲の足場: [x, z, 高さ, 半径, はずむ雲か]
const CP = [
  [0, 0, 0, 30], // 0 お城の広場
  [0, 62, 0, 13], // 1 みなと
  [62, 0, 0, 18], // 2 でんせつの庭
  [-64, 0, 0, 20], // 3 かざぐるまの丘
  [52, -66, 13.2, 15], // 4 ほしの原
  [-52, -60, 9, 15], // 5 にじの森
  [0, -106, 20, 24], // 6 かみなりの舞台
  [18, -33, 2.6, 4],
  [24, -41, 5.2, 4],
  [29, -50, 7.8, 4],
  [35, -57, 10.5, 4],
  [-19, -33, 2.6, 4],
  [-26, -41, 5.2, 4],
  [-34, -48, 7.4, 4],
  [40, -85, 15.6, 4],
  [30, -93, 18, 4],
  [-40, -78, 12.2, 4],
  [-32, -87, 15, 4],
  [-26, -95, 17.8, 4],
  [62, 27, 0.4, 4.5, 1],
  [62, 41, 10, 6],
  [-64, 29, 0.4, 4.5, 1],
  [-64, 43, 10, 6],
  [0, -138, 21, 4.5, 1],
  [0, -153, 31, 7],
  [84, -58, 15, 4],
  [96, -46, 17, 5],
];
CP.push([42, 62, 0, 14]); // そらの いずみ
const CB = [
  // 橋: [x, z, 半分の長さ, 向き]
  [0, 39.6, 11.5, Math.PI / 2],
  [37, 0, 9, 0],
  [-37, 0, 9, 0],
  [20.5, 62, 8.6, 0],
];
const cp = (i, dx = 0, dz = 0) => [CLOUD.x + CP[i][0] + dx, CLOUD.y + CP[i][2], CLOUD.z + CP[i][1] + dz];
WAYS.push(['雲の王国', CLOUD.x + 8, CLOUD.z + 16, 1, CLOUD.y]);
const SKYWAY = WAYS.length - 1;
Object.assign(BIOME_NAME, { cloud: '雲の王国' });
Object.assign(NPCS, {
  moku: {
    n: 'ひつじのモク（雲の船）',
    at: [SKY[4][0] + 9, SKY[4][2] + 7],
    y: SKY[4][1],
    u: 1,
    look: {
      c: '#fff6ea',
      y: '#ffe2cf',
      ear: 'round',
      et: '#ffd3bd',
      hair: '#ffffff',
      hair2: '#e6ecff',
      scarf: '#6fb7f0',
      tail: 'puff',
    },
    boat: 1,
  },
  moku2: {
    n: 'ひつじのモク（雲の船）',
    at: [CLOUD.x + 4, CLOUD.z + 66],
    y: CLOUD.y,
    u: 1,
    look: {
      c: '#fff6ea',
      y: '#ffe2cf',
      ear: 'round',
      et: '#ffd3bd',
      hair: '#ffffff',
      hair2: '#e6ecff',
      scarf: '#6fb7f0',
      tail: 'puff',
    },
    boat: 1,
    show: skyOn,
  },
  mofu: {
    n: '雲の王さま モフ',
    at: [CLOUD.x, CLOUD.z - 5],
    y: CLOUD.y,
    u: 1,
    look: {
      c: '#fffaf2',
      y: '#ffe9d6',
      ear: 'round',
      et: '#ffcdb8',
      hair: '#ffffff',
      hair2: '#ffe9f4',
      scarf: '#ffd34d',
      tail: 'puff',
      sc: 1.45,
    },
    show: skyOn,
    idle: [
      '雲は、だれかの ためいきと 笑い声で できているのじゃ。だから ふわふわなのじゃよ。',
      'でんせつの生きものたちは、みんな この庭で生まれたのじゃ。',
    ],
  },
  haku: {
    n: '星つむぎのハク',
    at: [CLOUD.x + 54, CLOUD.z - 64],
    y: CLOUD.y + 13.2,
    u: 1,
    look: { c: '#dfe4ff', y: '#ffffff', ear: 'tri', et: '#a9b4ff', tail: 'fox', scarf: '#8d6fd1' },
    show: skyOn,
    idle: ['夜空の星は、ここで 一つずつ つむいでいるの。', 'ながれ星を見たら、それは わたしの落とし物よ。'],
  },
  pyu: {
    n: 'かぜの子ピュウ',
    at: [CLOUD.x - 60, CLOUD.z + 6],
    y: CLOUD.y,
    u: 1,
    look: { c: '#9fe6e0', y: '#f2fffd', ear: 'owl', et: '#5fc4c0', beak: 1, scarf: '#ff9cc0', sc: 0.9 },
    show: skyOn,
    idle: ['ぴゅうー！ きょうも いい風だ！', '雲のあいだを かけぬけると、せかいで一番 きもちいいんだ！'],
  },
});
ABIL.cjump = {
  n: 'くもジャンプ',
  d: '空中に小さな雲を出して、もう1回とべる。ぜんぶで3だんジャンプ！',
  k: '空中で Space（2回まで）',
  m: '空中で「ジャンプ」（2回まで）',
};
const around = (i, n, r, o = 0) =>
  Array.from({ length: n }, (_, k) => cp(i, Math.cos((k / n) * TAU + o) * r, Math.sin((k / n) * TAU + o) * r));
const up = (L, h) => L.map(([x, y, z]) => [x, y + h, z]);
Object.assign(Qs, {
  skycall: {
    npc: 'hoo',
    end: 'mofu',
    go: 1,
    n: '雲の上からの よびごえ',
    goal: 'そらの小島の いちばん上から、雲の船で 雲の王国へ',
    need: ['matsuri'],
    pearls: 80,
    a: [
      'ホー……。ふたつの島が なかよくなった夜から、空のうえで 鈴の音がするのです。',
      'むかしの本に、こうあります。「島の心が ひとつになるとき、雲の王国の門がひらく」と。',
      'しろがね山の上にうかぶ、そらの小島。その いちばん上で、雲の船が待っているはずです。',
    ],
    b: [
      'おお！ 地上からの お客さんとは、なん百年ぶりじゃろう！',
      'わしは 雲の王さま、モフ。よう来た、よう来た。ここが「雲の王国」じゃ。',
      'これからは「ちず」の ワープの花で、いつでも遊びにおいで。',
    ],
  },
  fluff: {
    npc: 'mofu',
    n: 'わたぐも あつめ',
    goal: '雲の王国で わたぐもを あつめる',
    o: 'watagumo',
    need: ['skycall'],
    pts: () => up([...around(0, 3, 22, 0.6), ...around(1, 1, 8, 2), ...around(2, 2, 11, 1.2), ...around(3, 2, 13, 2.4)], 0.9),
    pearls: 60,
    abil: 'cjump',
    item: 'cloudhat',
    a: [
      'じつはのう……王国の雲が、すこしずつ しぼんでおるのじゃ。',
      '風に ちぎれた「わたぐも」が、あちこちに ころがっておる。',
      '7つ あつめてくれたら、雲のとびかたを 教えてやろう。',
    ],
    b: [
      'ふっかふかじゃ！ ありがとうよ。',
      '約束どおり「くもジャンプ」を教えよう。空中で、足もとに雲を出すのじゃ！',
      '雲をのぼった先の「ほしの原」と「にじの森」にも 行ってごらん。',
    ],
  },
  mills: {
    npc: 'pyu',
    n: 'とまった かざぐるま',
    goal: 'かざぐるまを まわして、風をよびもどす',
    o: 'kazaguruma',
    act: 'ふーっと ふく',
    need: ['fluff'],
    pts: () => [cp(3, -10, -10), cp(3, 9, -12), cp(5, 6, 6), cp(5, -7, -5), cp(0, -20, 12)],
    pearls: 60,
    item: 'windwing',
    a: [
      'ぴゅう……。風が、とまっちゃったんだ。だから雲も しぼんじゃうんだ。',
      '五つの「かざぐるま」を まわしてくれない？ 「にじの森」にも 2つあるよ！',
    ],
    b: ['ぴゅうーーっ！ 風だ！ 風が もどってきた！', 'ぼくの羽を 分けてあげる。かぜの子の しるしだよ！'],
  },
  starpick: {
    npc: 'haku',
    n: 'ながれ星の おとしもの',
    goal: '雲のかげに おちた 星のかけらをひろう',
    o: 'hoshikake',
    need: ['fluff'],
    pts: () => up([cp(8), cp(10), cp(4, 8, 8), cp(20), cp(22), cp(26), cp(15), cp(17)], 1),
    pearls: 70,
    item: 'starcape',
    a: [
      'こまったわ……。つむいだばかりの星を、くしゃみで ちらばしてしまったの。',
      'かけらは8つ。高い雲や、はなれた雲の上よ。',
      'ももいろの「はずむ雲」に のると、高いところまで とべるの。',
    ],
    b: ['まあ、ぜんぶ！ これで今夜の空も きれいにかざれるわ。', 'のこりの星で マントを ぬったの。夜空みたいでしょう？'],
  },
  cloudrace: {
    npc: 'pyu',
    n: 'かぜの子レース',
    goal: '雲のあいだの輪を くぐる',
    race: 75,
    need: ['mills'],
    pts: () =>
      [
        [-40, 0, 4],
        [-12, 12, 4],
        [0, 40, 5],
        [16, 16, 5],
        [38, 0, 5],
        [62, -8, 4],
        [18, -33, 6],
        [29, -50, 11],
        [50, -62, 17],
        [14, -46, 14],
        [-20, -36, 8],
        [-37, -8, 5],
      ].map(([x, z, y]) => [CLOUD.x + x, CLOUD.y + y, CLOUD.z + z]),
    pearls: 80,
    item: 't_cloud',
    a: [
      '風がもどったら、やっぱり かけっこだよね！',
      '雲のあいだの輪を、75秒で ぜんぶ くぐれるかな？ ジャンプとグライドを つかってね！',
    ],
    again: ['ぴゅうー！ もういちど 挑戦する？ 75秒だよ！'],
    b: ['はやーい！ ぼくの まけだー！', 'きみの足あとに、小さな雲が できるようにしてあげるね。'],
  },
  goro: {
    npc: 'mofu',
    n: 'かみなりの子 ゴロゴロ',
    goal: 'かみなりの舞台で、ゴロゴロを歌でしずめる',
    boss: 'goro',
    need: ['mills', 'starpick'],
    pts: () => [cp(6)],
    pearls: 160,
    item: 'raihorn',
    a: [
      '風も星も もどった。……じゃが、北の舞台で かみなりが鳴りやまぬのじゃ。',
      'かみなりの子ゴロゴロが、ないておる。地上のおまつりに よばれなかったと言うてな。',
      '黄色い輪っかの所に いなずまが落ちるぞ。おまえの うたごえで、なぐさめてやってくれ。',
    ],
    b: [
      '空が すっかり晴れたわい！',
      'ゴロゴロは「いっしょに 歌ってくれて うれしかった」と言うておったぞ。',
      'さあ、こんどは 空で おまつりじゃ！',
    ],
  },
  skyfest: {
    npc: 'haku',
    end: 'mofu',
    go: 1,
    n: '空と地上の おまつり',
    goal: 'お城の広場の 王さまのところへ',
    need: ['goro', 'cloudrace'],
    pearls: 300,
    item: 'skycrown',
    items: ['sorairo'],
    a: ['今夜の空は、わたしの さいこう傑作よ。', '王さまが 広場で待っているわ。みんなで 空のおまつりを はじめましょう！'],
    b: [
      '島の心、海の心、そして空の心。ぜんぶを つないでくれたのは、おまえさんじゃ。',
      'もう「小さな王さま」では ないのう。……これからは「みんなの王さま」じゃ！',
      'さあ、空を見よ！ 雲の上の 大はなびじゃー！',
    ],
  },
});
Object.assign(MOREOBJ, {
  watagumo: () =>
    [0, 1, 2, 3, 4].map((i) =>
      part(sph(0.22 + (i % 2) * 0.05, 12, 9), {
        c: '#e3ecff',
        t: '#ffffff',
        k: 1.25,
        p: [Math.cos(i * 1.26) * 0.2, (i % 3) * 0.09, Math.sin(i * 1.26) * 0.16],
      }),
    ),
  hoshikake: () => [
    part(star(0.38, 0.13), { c: '#ffd23f', t: '#fffbe0', k: 2 }),
    part(sph(0.1, 8, 6), { c: '#c9a0ff', k: 1.8, p: [0.3, 0.32, 0] }),
  ],
  kazaguruma: () => [
    part(cyl(0.1, 0.16, 3, 10), { c: '#c49060', t: '#f0d0a0', p: [0, 1.5, 0] }),
    ...[0, 1, 2, 3, 4, 5].map((i) =>
      part(sph(0.55, 14, 8), {
        c: ['#ff8fb5', '#ffd34d', '#8fe0c4'][i % 3],
        t: '#fff',
        k: 1.1,
        p: [Math.cos(i * 1.047) * 0.62, 3 + Math.sin(i * 1.047) * 0.62, 0.2],
        r: [0, 0, i * 1.047 + 0.35],
        s: [1, 0.42, 0.14],
      }),
    ),
    part(sph(0.18, 12, 8), { c: '#fffaf0', p: [0, 3, 0.3] }),
  ],
});
Object.assign(SKINS, { sorairo: { n: 'あさやけ雲', b: '#cfe4ff', y: '#ffffff', g: '#ffb37a', d: '#ffd3e6' } });
ITEMS.sorairo = { n: 'あさやけ雲', s: 'skin' };
ITEMS.t_cloud = { n: 'くものあしあと', s: 'trail', trail: ['#ffffff', '#dfeaff', '#ffeaf4'] };
const puffs = (n, r, s, c = '#ffffff', y = 0) =>
  Array.from({ length: n }, (_, i) =>
    mesh(sph(s * (0.85 + (i % 3) * 0.16), 14, 10), M_(c, { r: 1, e: 0.12 }), [
      Math.cos((i / n) * TAU) * r,
      y + (i % 2) * 0.03,
      Math.sin((i / n) * TAU) * r,
    ]),
  );
Object.assign(ITEMS, {
  cloudhat: {
    n: 'もくもく ぼうし',
    s: 'head',
    build: (f) =>
      f(
        'head',
        hat(
          ...puffs(8, 0.3, 0.17),
          ...puffs(5, 0.15, 0.17, '#f4f8ff', 0.16),
          mesh(sph(0.15, 14, 10), M_('#ffffff', { r: 1, e: 0.12 }), [0, 0.3, 0]),
        ),
      ),
  },
  windwing: {
    n: 'かぜの子の つばさ',
    s: 'back',
    build: (f) =>
      f(
        'torso',
        ...wings(() => {
          const g = new T.Group();
          for (let i = 0; i < 4; i++)
            g.add(
              mesh(
                sph(0.3, 16, 10),
                M_(['#9fe6e0', '#c9f5f0', '#ffd3e4', '#ffffff'][i], { e: 0.1 }),
                [0.28 + i * 0.13, 0.2 - i * 0.13, 0],
                [0, 0, 0.75 - i * 0.4],
                [1.35 - i * 0.12, 0.34, 0.12],
              ),
            );
          return g;
        }),
      ),
  },
  starcape: {
    n: 'よぞらのマント',
    s: 'back',
    build: (f) => {
      const g = new T.Group(),
        m = mesh(
          new T.CylinderGeometry(0.3, 0.56, 0.72, 26, 1, true, Math.PI * 0.62, Math.PI * 0.76),
          M_('#2c2f78', { d: 1, r: 0.8, e: 0.15, ec: '#5a5fd0' }),
          [0, 0.42, -0.06],
        );
      g.add(m, mesh(tor(0.27, 0.045, 8, 26), '#ffd34d', [0, 0.77, 0], [Math.PI / 2, 0, 0]));
      for (let i = 0; i < 16; i++) {
        const a = Math.PI + (((i * 0.618) % 1) - 0.5) * 2.1,
          y = 0.12 + ((i * 0.37) % 1) * 0.56,
          r = lerp(0.57, 0.31, (y - 0.06) / 0.72) + 0.012;
        g.add(
          mesh(new T.OctahedronGeometry(i % 3 ? 0.018 : 0.034), M_('#ffe9a0', { e: 0.9 }), [
            Math.sin(a) * r,
            y,
            -0.06 + Math.cos(a) * r,
          ]),
        );
      }
      f('torso', g);
    },
  },
  raihorn: {
    n: 'かみなりの つの',
    s: 'head',
    build: (f) => {
      const g = new T.Group();
      for (const s of [-1, 1])
        g.add(
          mesh(cone(0.09, 0.34, 4), M_('#ffd21f', { e: 0.35 }), [s * 0.26, 0.5, 0.02], [0, 0.4, -s * 0.3]),
          mesh(cone(0.06, 0.2, 4), M_('#fff3a0', { e: 0.5 }), [s * 0.34, 0.68, 0.02], [0, 0.4, s * 0.35]),
        );
      g.add(...puffs(7, 0.24, 0.1, '#6f7796', 0.4));
      f('head', g);
    },
  },
  skycrown: {
    n: 'みんなの王さまの かんむり',
    s: 'head',
    build: (f) => {
      const g = hat(ring(0.4, 0.06, M_('#ffd34d', { r: 0.2, m: 0.3, e: 0.2 }), 0)),
        w = new T.Group();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        g.add(
          mesh(cone(0.08, 0.28, 12), M_('#ffd34d', { r: 0.2, m: 0.3, e: 0.2 }), [Math.sin(a) * 0.4, 0.17, Math.cos(a) * 0.4]),
          mesh(sph(0.055, 12, 8), M_(RB[i % 6], { r: 0.1, e: 0.5 }), [Math.sin(a) * 0.4, 0.34, Math.cos(a) * 0.4]),
        );
      }
      g.add(...puffs(10, 0.41, 0.09, '#ffffff', -0.05));
      for (let i = 0; i < 3; i++)
        w.add(mesh(star(0.09, 0.03), M_('#fff3a0', { e: 0.9 }), [Math.cos(i * 2.1) * 0.55, 0.42, Math.sin(i * 2.1) * 0.55]));
      g.add(w);
      g.userData.anim = (t) => (w.rotation.y = t);
      f('head', g);
    },
  },
});
BR.goro = 20;
bossGeo.goro = () => [
  ...Array.from({ length: 12 }, (_, i) =>
    part(sph(0.95 + (i % 3) * 0.2, 16, 12), {
      c: '#5f668a',
      t: '#a9b2d6',
      p: [Math.cos(i * 0.5236) * 1.5, 0.75 + (i % 2) * 0.35, Math.sin(i * 0.5236) * 1.2],
    }),
  ),
  part(sph(1.6, 24, 18), { c: '#ffd65a', t: '#fff0a8', p: [0, 2.5, 0], s: [1.05, 0.98, 0.95] }),
  ...Array.from({ length: 9 }, (_, i) =>
    part(sph(0.55, 12, 9), {
      c: '#ffffff',
      t: '#dfe6ff',
      p: [Math.cos(i * 0.7) * 1.15, 3.55 + (i % 2) * 0.22, Math.sin(i * 0.7) * 0.95 - 0.1],
    }),
  ),
  ...[-1, 1].flatMap((s) => [
    part(sph(0.21, 12, 8), { c: '#2a1a2b', p: [s * 0.6, 2.62, 1.36], s: [1, 1.35, 0.55] }),
    part(sph(0.07, 8, 6), { c: '#fff', k: 1.6, p: [s * 0.55, 2.74, 1.5] }),
    part(sph(0.24, 12, 8), { c: '#ff9a7a', p: [s * 1.05, 2.25, 1.18], s: [1, 0.6, 0.4] }),
    part(cone(0.24, 0.85, 4), { c: '#fff0cf', t: '#ffb02e', p: [s * 0.75, 4.35, 0.25], r: [0, 0, -s * 0.35] }),
    part(sph(0.4, 12, 8), { c: '#ffd65a', p: [s * 1.95, 2, 0.5], s: [1.2, 0.8, 0.8] }),
    part(sph(0.13, 8, 6), { c: '#8fd8ff', k: 1.5, p: [s * 0.72, 2.2, 1.46], s: [0.8, 1.5, 0.5] }),
  ]),
  part(tor(0.24, 0.05, 6, 16, Math.PI), { c: '#8c3a4f', p: [0, 2.0, 1.5] }),
  ...[0, 1, 2, 3, 4, 5].map((i) =>
    part(cyl(0.42, 0.42, 0.22, 18), {
      c: '#e8543c',
      t: '#ffb07a',
      p: [Math.cos(i * 1.047) * 2.45, 3.1 + Math.sin(i * 1.047) * 0.35, Math.sin(i * 1.047) * 1.2 - 0.9],
      r: [Math.PI / 2, 0, i * 1.047],
    }),
  ),
];

// ---- 雲の王国をつくる ----
let skyG, skyProps, boat, skyMill, skyPets;
function buildSky() {
  skyG = new T.Group();
  skyG.visible = false;
  scene.add(skyG);
  const mat = M_('#ffffff', { v: 1, r: 1, e: 0.22, ec: '#7f93d8' }),
    r = rng(77),
    L = [];
  CP.forEach(([x, z, y, R, bo], i) => {
    platforms.push({ x: CLOUD.x + x, z: CLOUD.z + z, y: CLOUD.y + y, r: R, off: 1, bo });
    const c = bo ? '#e58bb0' : '#b0bde6',
      t = bo ? '#f2a6c3' : '#b3c0e4';
    L.push(part(cyl(R * 0.99, R * 0.8, 1.6, R > 10 ? 48 : 24), { c: t, p: [x, y - 0.82, z] }));
    for (let k = 0; k < (R > 10 ? 9 : 1); k++) {
      const a = k * 2.4 + i,
        d = R > 10 ? R * 0.82 * Math.sqrt((k + 0.5) / 9) : 0,
        w = R > 10 ? R * (0.13 + r() * 0.09) : R * 0.55;
      L.push(
        part(cyl(w, w, 0.06, 26), {
          c: bo ? '#f6c3d6' : ['#c9b2d6', '#a4bae2', '#d6b9ca', '#bfc9e8'][(k + i) % 4],
          p: [x + Math.cos(a) * d, y - 0.02 + (k % 3) * 0.006, z + Math.sin(a) * d],
        }),
      );
    }
    if (R > 10)
      for (let k = 0; k < 40; k++) {
        const a = (k / 40) * TAU,
          s = 0.5 + r() * 0.55;
        L.push(
          part(sph(s, 9, 7), {
            c: '#9dafdc',
            t: '#c6d0ee',
            p: [x + Math.cos(a) * (R - 0.4), y - s * 0.35, z + Math.sin(a) * (R - 0.4)],
          }),
        );
      }
    const n = Math.round(R > 10 ? R * 1.5 : 9);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + r() * 0.2,
        s = R * (R > 10 ? 0.17 : 0.36) * (0.8 + r() * 0.5);
      // 上の面から出ないように、ふちの下へ
      L.push(part(sph(s, 12, 9), { c, t, p: [x + Math.cos(a) * R * 0.93, y - s * 0.86 - 0.02, z + Math.sin(a) * R * 0.93] }));
      if (k % 2)
        L.push(part(sph(s * 1.5, 12, 9), { c, t, p: [x + Math.cos(a) * R * 0.55, y - s * 1.9 - 1, z + Math.sin(a) * R * 0.55] }));
    }
  });
  for (const [x, z, w, a] of CB) {
    platforms.push({ x: CLOUD.x + x, z: CLOUD.z + z, y: CLOUD.y, w, d: 2.3, a, arc: 1.6, off: 1 });
    for (let i = -7; i <= 7; i++) {
      const u = (i / 7.5) * w,
        Y = 1.6 * (1 - (i / 7.5) ** 2);
      L.push(
        part(box((w / 7.5) * 1.06, 0.3, 4.4), {
          c: RB[(i + 9) % 6],
          p: [x + (a ? 0 : u), Y - 0.13, z + (a ? u : 0)],
          r: [0, a, 0],
        }),
      );
      if (i % 2)
        for (const s of [-1, 1])
          L.push(
            part(sph(0.5, 10, 8), { c: '#9dafdc', t: '#c6d0ee', p: [x + (a ? s * 2.3 : u), Y + 0.1, z + (a ? u : s * 2.3)] }),
          );
    }
  }
  const cm = new T.Mesh(merge(L), mat);
  cm.receiveShadow = true;
  skyG.add(cm);
  // お城、ふんすい、木、星のかざり
  const K = [],
    at = (i, dx, dz) => [CP[i][0] + dx, CP[i][2], CP[i][1] + dz],
    solid = (i, dx, dz, R, h = 6) =>
      addCollider(CLOUD.x + CP[i][0] + dx, CLOUD.z + CP[i][1] + dz, R, CLOUD.y + CP[i][2] + h, CLOUD.y + CP[i][2] - 3);
  {
    const [x, y, z] = at(0, 0, -19),
      tw = (dx, dz, h, R, c) =>
        K.push(
          part(cyl(R, R * 1.08, h, 24), { c: '#a9a2d2', t: '#cdc8ea', p: [x + dx, y + h / 2, z + dz] }),
          part(cone(R * 1.35, R * 2.3, 24), { c, t: '#efc9dd', p: [x + dx, y + h + R * 1.1, z + dz] }),
          part(sph(0.22, 10, 8), { c: '#ffd34d', k: 1.5, p: [x + dx, y + h + R * 2.35, z + dz] }),
          part(cyl(0.32, 0.32, 0.16, 16), {
            c: '#ffe39a',
            k: 1.35,
            p: [x + dx, y + h * 0.72, z + dz + R],
            r: [Math.PI / 2, 0, 0],
          }),
        );
    K.push(part(box(11, 5.4, 6), { c: '#a49dcb', t: '#c4bfe2', p: [x, y + 2.7, z] }));
    for (let i = 0; i < 6; i++) K.push(part(box(1.1, 0.9, 6.3), { c: '#cdc8ea', p: [x - 5 + i * 2, y + 5.7, z] }));
    tw(-6, 1.5, 7.5, 1.7, '#ff9cc0');
    tw(6, 1.5, 7.5, 1.7, '#8fc8ff');
    tw(0, -1, 11, 2.1, '#c9a0ff');
    K.push(
      part(box(2.4, 3, 0.3), { c: '#7a5fa8', t: '#a98ad6', p: [x, y + 1.5, z + 3] }),
      part(cyl(1.2, 1.2, 0.3, 24), { c: '#a98ad6', p: [x, y + 3, z + 3], r: [Math.PI / 2, 0, 0] }),
      part(star(0.5, 0.12), { c: '#ffd34d', k: 1.5, p: [x, y + 4.6, z + 3.15] }),
    );
    solid(0, 0, -19, 4.6, 9);
    solid(0, -5.6, -18.4, 2.6, 9);
    solid(0, 5.6, -18.4, 2.6, 9);
    const [a, b, c] = at(0, 0, 10);
    K.push(
      part(cyl(3, 3.2, 0.7, 32), { c: '#a49dcb', t: '#cdc8ea', p: [a, b + 0.35, c] }),
      part(cyl(2.6, 2.6, 0.08, 32), { c: '#7fdcff', k: 1.2, p: [a, b + 0.72, c] }),
      part(cyl(0.35, 0.55, 2, 16), { c: '#cdc8ea', p: [a, b + 1.4, c] }),
      part(sph(0.6, 16, 12), { c: '#ffd34d', t: '#fff6c0', k: 1.3, p: [a, b + 2.7, c] }),
    );
    solid(0, 0, 10, 3.1, 1.2);
  }
  const tree = (i, dx, dz, c, t, s = 1) => {
    const [x, y, z] = at(i, dx, dz);
    K.push(part(cyl(0.22 * s, 0.32 * s, 2.4 * s, 10), { c: '#d9c6e8', t: '#fff', p: [x, y + 1.2 * s, z] }));
    for (let k = 0; k < 7; k++)
      K.push(
        part(sph((0.75 + (k % 3) * 0.16) * s, 12, 9), {
          c,
          t,
          p: [
            x + Math.cos(k * 0.9) * 0.8 * s * (k ? 1 : 0),
            y + (2.7 + (k % 3) * 0.45) * s,
            z + Math.sin(k * 0.9) * 0.8 * s * (k ? 1 : 0),
          ],
        }),
      );
    solid(i, dx, dz, 0.4 * s, 3);
  };
  RB.forEach((c, k) => tree(5, Math.cos(k * 1.047 + 0.3) * 10, Math.sin(k * 1.047 + 0.3) * 10, c, '#eadbea', 1.25));
  for (const [i, x, z] of [
    [0, 21, -8],
    [0, -21, -8],
    [0, 17, 20],
    [1, -8, 5],
    [2, 10, -11],
    [2, 10, 11],
    [3, -14, 5],
  ])
    tree(i, x, z, '#f08ab2', '#f2c3d6', 1.1);
  for (let k = 0; k < 9; k++) {
    const [x, y, z] = at(4, Math.cos(k * 0.7) * 12, Math.sin(k * 0.7) * 12);
    K.push(
      part(cyl(0.05, 0.07, 1.3 + (k % 3) * 0.5, 6), { c: '#c9b8ff', p: [x, y + 0.65, z] }),
      part(star(0.32, 0.1), { c: '#ffd23f', t: '#fffbe0', k: 1.7, p: [x, y + 1.5 + (k % 3) * 0.5, z] }),
    );
  }
  for (let k = 0; k < 12; k++) {
    const [x, y, z] = at(6, Math.cos(k * 0.5236) * 22.5, Math.sin(k * 0.5236) * 22.5);
    K.push(
      part(cyl(0.28, 0.34, 1.7, 8), { c: '#6f7796', t: '#c9d0ea', p: [x, y + 0.8, z] }),
      part(sph(0.3, 10, 8), { c: '#ffd65a', k: 1.6, p: [x, y + 1.85, z] }),
    );
  }
  const km = new T.Mesh(merge(K), M_('#ffffff', { v: 1, r: 0.7 }));
  km.castShadow = km.receiveShadow = true;
  skyG.add(km);
  buildPond();
  skyG.position.set(CLOUD.x, CLOUD.y, CLOUD.z); // 雲の船
  boat = new T.Mesh(
    merge([
      ...Array.from({ length: 11 }, (_, i) =>
        part(sph(0.8 + (i % 3) * 0.12, 14, 10), {
          c: '#d6e2ff',
          t: '#ffffff',
          p: [Math.cos(i * 0.571) * 1.15, -0.1, Math.sin(i * 0.571) * 1.9],
        }),
      ),
      part(sph(1.5, 20, 12), { c: '#eef3ff', t: '#ffffff', p: [0, -0.1, 0], s: [0.85, 0.42, 1.4] }),
      part(cyl(0.06, 0.08, 3.6, 8), { c: '#d9a56a', p: [0, 1.9, -0.7] }),
      part(sph(1.25, 20, 12), { c: '#ff9cc0', t: '#fff0f6', p: [0, 2.4, -0.45], s: [1, 0.95, 0.16] }),
      part(star(0.32, 0.08), { c: '#ffd34d', k: 1.4, p: [0, 2.5, -0.2] }),
    ]),
    M_('#ffffff', { v: 1, r: 1, e: 0.12 }),
  );
  boat.castShadow = true;
  boat.visible = false;
  scene.add(boat);
  // 宝箱（番号は、前からあるもののうしろに足す）
  const [a, b] = chestGeo();
  for (const [x, y, z, amt] of [
    [...cp(20, 1, 1), 60],
    [...cp(22, 0, 1), 60],
    [...cp(24), 120],
    [...cp(26, 1, 0), 50],
    [...cp(5), 40],
  ]) {
    const g = new T.Group(),
      lid = new T.Mesh(b, propMat);
    lid.position.set(0, 0.55, -0.375);
    g.add(new T.Mesh(a, propMat), lid);
    g.position.set(x, y, z);
    scene.add(g);
    const i = chests.length;
    chests.push({ i, x, y, z, it: 0, lid, open: S.chest[i] ? 1 : 0, amt, g });
  }
  const add = (x, y, z) => pearls.push({ x, y, z, off: 0 });
  CP.forEach((c, i) => {
    const n = c[3] > 10 ? 6 : 1;
    for (let k = 0; k < n; k++) {
      const [x, y, z] = n > 1 ? cp(i, Math.cos(k * 1.047) * c[3] * 0.72, Math.sin(k * 1.047) * c[3] * 0.72) : cp(i);
      add(x, y + (c[4] ? 6 : 1), z);
    }
  });
}
// でんせつの庭: 友だちになった生きものが、あそびに来ている
function drawSkyPets() {
  const L = friends();
  if (skyPets?.key == L.join()) return;
  if (skyPets) for (const p of skyPets.L) scene.remove(p.q), p.q.traverse((o) => o.geometry?.dispose());
  skyPets = {
    key: L.join(),
    L: L.map((k, i) => {
      const m = mythModel(k, k == 'x_kujira' ? 1.2 : 1.3),
        [x, y, z] = cp(
          2,
          Math.cos((i / Math.max(6, L.length)) * TAU + 0.5) * 9.8,
          Math.sin((i / Math.max(6, L.length)) * TAU + 0.5) * 9.8,
        );
      m.q.position.set(x, y, z);
      m.y = y;
      m.k = k;
      scene.add(m.q);
      return m;
    }),
  };
}

// ---- 雲の船 ----
function boatTalk(k) {
  const upS = k == 'moku';
  if (upS && !skyOn())
    return say('ひつじのモク', [
      'めえぇ……。雲の船は、まだ お休み中なの。',
      '島と海の心が ひとつになったら、門がひらくんだって。森のふくろうさんが くわしいよ。',
    ]);
  say(
    'ひつじのモク',
    [upS ? 'めえぇ！ 雲の船だよ。雲の王国まで、のっていく？' : 'めえぇ。地上へ かえる？ それとも、まだ あそぶ？'],
    [
      [upS ? '雲の王国へ' : 'そらの小島へ', () => boatRide(upS ? 'moku2' : 'moku')],
      ...(upS ? [] : [['さくら村へ', () => boatRide('village')]]),
      ['またあとで', 0],
    ],
  );
}
function boatRide(to) {
  mountOff(1);
  const a = P.pos.clone(),
    b =
      to == 'village'
        ? V3(ways[0].x + 3, ways[0].y, ways[0].z + 3)
        : V3(npcs[to].g.position.x - 3, NPCS[to].y, npcs[to].g.position.z + 2),
    top = Math.max(a.y, b.y) + 22,
    c = new T.CatmullRomCurve3([
      a,
      V3(lerp(a.x, b.x, 0.12), a.y + 9, lerp(a.z, b.z, 0.12)),
      V3((a.x + b.x) / 2, top, (a.z + b.z) / 2),
      V3(lerp(a.x, b.x, 0.9), b.y + 9, lerp(a.z, b.z, 0.9)),
      b,
    ]);
  P.ride = { sky: 1, c, t: 0, to, b, len: c.getLength(), from: a.clone() };
  boat.visible = true;
  $('#hud').hidden = true;
  toast('ふわーり、しゅっぱつ！');
  Snd.play('dbl');
}
function stepBoat(dt, t) {
  const r = P.ride;
  r.t = Math.min(1, r.t + (dt * 62 * Math.min(1, 0.25 + r.t * 9, 0.25 + (1 - r.t) * 9)) / r.len);
  const p = r.c.getPoint(r.t),
    q = r.c.getPoint(Math.min(1, r.t + 0.01));
  if (r.t < 0.985) P.yaw = Math.atan2(q.x - p.x, q.z - p.z);
  boat.position.set(p.x, p.y + 0.5 + Math.sin(t * 2) * 0.1, p.z);
  boat.rotation.y = P.yaw;
  P.pos.set(p.x, p.y + 0.95, p.z);
  P.vel.set(Math.sin(P.yaw) * 9, 0, Math.cos(P.yaw) * 9);
  hero.g.position.copy(P.pos);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: 0, dance: r.t > 0.25 && r.t < 0.75 && Math.sin(t * 0.7) > 0.7 });
  P.biome = nearCloud(p.x, p.z) ? 'cloud' : 'sky';
  P.swim = false;
  bubble.visible = false;
  if (Math.random() < 0.5)
    puff(V3(p.x - Math.sin(P.yaw) * 2, p.y, p.z - Math.cos(P.yaw) * 2), 1, ['#fff', '#dfeaff'], {
      s: 1,
      vy: 0.4,
      g: 0,
      r: 1.2,
      l: 1.6,
    });
  if (r.t >= 1) {
    P.ride = null;
    boat.visible = false;
    $('#hud').hidden = false;
    P.vel.set(0, 0, 0);
    P.pos.set(r.b.x, r.b.y + 0.2, r.b.z);
    toast(r.to == 'moku2' ? '雲の王国に ついたよ！' : r.to == 'moku' ? 'そらの小島に ついたよ！' : 'さくら村に ついたよ！');
    petSnap();
    save(1);
  }
}
// いまの場所: 0 さくらの島、1 にじの島、2 都、3 雲の王国
const zone = (p) =>
  dimOf(p.x)
    ? p.x > 0
      ? 4
      : 5
    : nearCloud(p.x, p.z) && p.y > 90
      ? 3
      : nearIsle(p.x, p.z, 330)
        ? 1
        : hyp(p.x - CITY.x, p.z - CITY.z) < 220
          ? 2
          : 0;

function stepSky(dt, t) {
  const on = skyOn();
  if (tick % 10 == 4) {
    skyG.visible = on && hyp(CLOUD.x - cam.position.x, CLOUD.z - cam.position.z) < 1150 * Math.max(0.6, ql.far) && !indoor();
    for (const h of chests) if (h.g) h.g.visible = on;
    ways[SKYWAY].m.visible = on;
    if (on && nearCloud(P.pos.x, P.pos.z, 260)) drawSkyPets();
  }
  const here = on && nearCloud(P.pos.x, P.pos.z, 260);
  if (skyPets)
    for (const m of skyPets.L) {
      m.q.visible = here && P.mt?.k != m.k;
      if (!m.q.visible) continue;
      const q = m.q.position,
        fl = { kujira: 1, fuji: 0.35, ryu: 0.25 }[m.f] || 0;
      q.y = m.y + fl + Math.abs(Math.sin(U.time.value * 1.4 + q.x)) * 0.18;
      const w = Math.atan2(P.pos.x - q.x, P.pos.z - q.z);
      m.q.rotation.y += (((w - m.q.rotation.y + Math.PI * 5) % TAU) - Math.PI) * Math.min(1, (frozen() ? 0 : dt) * 2);
      flap(m, U.time.value, m.f == 'kujira' ? 1.6 : 4);
    }
  if (P.biome == 'cloud' && P.ground) P.sky = 1;
  else if (P.ride || !nearCloud(P.pos.x, P.pos.z, 230)) P.sky = 0;
  // はずむ雲
  if (P.ground && here)
    for (const p of platforms)
      if (p.bo && hyp(P.pos.x - p.x, P.pos.z - p.z) < p.r && Math.abs(P.pos.y - p.y) < 0.3) {
        P.vel.y = 26;
        P.ground = false;
        P.jumps = 0;
        P.air = 0.2;
        hero.sqv = 5;
        Snd.play('dbl');
        puff(P.pos, 24, ['#ff9cc4', '#fff'], { s: 4, vy: 2 });
      }
  // 雲から落ちたら、風がすくいあげてくれる
  if (P.sky && !P.ride && P.pos.y < CLOUD.y - 34) {
    if (P.mt?.d.fly) return void (P.sky = 0);
    P.sky = 0;
    const [x, y, z] = cp(1, 0, 0);
    P.pos.set(x, y + 1, z);
    P.vel.set(0, 0, 0);
    P.yaw = Math.PI;
    Cam.yaw = 0;
    stepCam(0, 1);
    petSnap();
    puff(P.pos, 40, ['#fff', '#dfeaff', '#bdf3ff'], { s: 5, vy: 4 });
    Snd.play('dbl');
    toast('ふわっ！ 風が すくいあげてくれた');
  }
}
// ちずに、雲の足場をかく
function cloudIcons(g, X, k) {
  if (!skyOn()) return;
  g.fillStyle = '#f4f8ff';
  g.strokeStyle = '#b9c8ea';
  g.lineWidth = 2;
  for (const [x, z, w, a] of CB) {
    const [p, q] = X(CLOUD.x + x, CLOUD.z + z),
      u = w * k,
      v = 2.3 * k;
    g.fillRect(p - (a ? v : u), q - (a ? u : v), 2 * (a ? v : u), 2 * (a ? u : v));
  }
  for (const [x, z, , r, bo] of CP) {
    const [p, q] = X(CLOUD.x + x, CLOUD.z + z);
    g.beginPath();
    g.arc(p, q, r * k, 0, TAU);
    g.fillStyle = bo ? '#ffc4dc' : '#f4f8ff';
    g.fill();
    g.stroke();
  }
}
