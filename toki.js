// 第6章「千年まえの うぱ」。過去の都は、いまの地下のいせきと同じ地形。
// 過去で ふたりがしたことが、千年たった いまの同じ場所に のこる
'use strict';
const PA = (x, z, y = 0) => V3(DIM.past.x + x, dimH(DIM.past.x + x, z) + y, z);
Object.assign(BIOME_NAME, { past: '千年まえの 都', maze: 'くらやみの水路' });
WAYS.push(
  ['時の門', RU(...GATE0).x - 7, GATE0[1] + 5, 1, RU(GATE0[0] - 7, GATE0[1] + 5).y],
  ['千年まえの 都', PA(...GATE0).x - 7, GATE0[1] + 5, 1, PA(GATE0[0] - 7, GATE0[1] + 5).y],
);
DIMNAMES.push(
  ['時の門', DIM.past.x + GATE0[0], GATE0[1] - 9],
  ['にぎやか市場', DIM.past.x, 82],
  ['大時計', DIM.past.x + CLK0[0], CLK0[1] - 14],
  ['ふたりの木', DIM.past.x + TREE0[0], TREE0[1] - 8],
  ['水路の入口', DIM.past.x + CANAL[0], CANAL[1] - 9],
  ['ロケットの塔', DIM.past.x - 58, -120],
);
const freshToki = () => ({ past: { tree: 0, msg: '', bond: 0, hold: 0, mem: 0, z: 0, zo: 0, seen: 0 } }); // うえた木、うぱの手紙、おそろい
function cleanToki(o, f, num, obj) {
  const p = obj(o.past);
  Object.assign(f, freshToki());
  f.past.tree = Math.round(num(p.tree, 0, 2, 0));
  f.past.bond = Math.round(num(p.bond, 0, 2, 0));
  f.past.mem = Math.round(num(p.mem, 0, 2, 0)); // おもいでの場所
  f.past.z = Math.round(num(p.z, 0, 7, 0)); // なぞとき: むかしで したこと
  f.past.zo = Math.round(num(p.zo, 0, 7, 0)); // あけた宝
  f.past.seen = p.seen ? 1 : 0;
  f.past.hold = 0; // つづきからは、いつも うごいている
  f.past.msg = cleanName(p.msg, 24);
  if (f.pos && dimOf(f.pos[0]) == 'maze') f.pos = PA(CANAL[0], CANAL[1] + 9).toArray(); // 水路の中で とじたときは、入口から
}
const TK = (k) => !!S.mini[k], // t1 門 t3 市場 t4 木 t5 水路 t6 時計 t7 カプセル t8 旅立ち t9 手紙
  gone = () => TK('t8'); // みんなが 旅立ったあと
const TREES = [
    ['さくら', '#ff8fb8', '#ffe0ec', ['#ffb0d0', '#fff0f6']],
    ['もみじ', '#e8603a', '#ffd07a', ['#ff9a4a', '#ffd84a']],
    ['くすのき', '#4fa850', '#c4ee90', ['#9be07a', '#e8ffd0']],
  ],
  BONDS = [
    ['おそろいの うでわ', 'ring'],
    ['おそろいの すず', 'bell'],
    ['おそろいの 貝がら', 'shell'],
  ];

// ---- ウル ---- うぱと そっくりな、千年まえの子
SKINS.uru = { n: 'ウルの いろ', b: '#fff0cc', y: '#fffdf4', g: '#f0a030', d: '#ffe0a0' };
ITEMS.uru = { n: 'ウルの いろ', s: 'skin' };
UC.push(['#fff0cc', '#f0a030', '#fffaf0']);
const cloth0 = (f, c = '#f4ead2', b = '#c8843a') =>
  f(
    'torso',
    grp(
      top_(c, 0.34),
      skirt(c, 0.12, 0.46, 0.2),
      mesh(tor(0.33, 0.035, 8, 30), CL(b), [0, 0.38, 0], [Math.PI / 2, 0, 0]),
      mesh(tor(0.46, 0.022, 6, 34), CL(b), [0, 0.14, 0], [Math.PI / 2, 0, 0]),
      mesh(sph(0.06, 12, 9), M_('#5fe0d0', { e: 0.6 }), tor_(0, 0.55, 0.08)),
      rg(6).map((i) => mesh(sph(0.03, 8, 6), CL('#e8b84a'), tor_((i - 2.5) * 0.28, 0.66, 0.06))),
    ),
  );
const bondP = (k) =>
  k == 0
    ? [
        mesh(tor(0.12, 0.035, 8, 22), M_('#ffd34d', { m: 0.3 }), [0, 0, 0], [Math.PI / 2, 0, 0]),
        mesh(sph(0.04, 10, 8), M_('#5fe0d0', { e: 0.8 }), [0, 0, 0.13]),
      ]
    : k == 1
      ? [
          mesh(sph(0.075, 14, 10), M_('#ffd34d', { m: 0.3 })),
          mesh(box(0.1, 0.015, 0.04), CL('#8a5a2a'), [0, -0.03, 0.055]),
          mesh(tor(0.03, 0.012, 6, 14), CL('#c8843a'), [0, 0.085, 0]),
        ]
      : [
          mesh(cone(0.09, 0.15, 9), M_('#ffd0dc', { e: 0.15 }), [0, 0, 0], [0, 0, Math.PI]),
          mesh(sph(0.03, 8, 6), CL('#ffffff'), [0, 0.08, 0.02]),
        ];
Object.assign(ITEMS, {
  t6_robe: ei('いにしえの ふく', 'body', (f) => cloth0(f)),
  t6_band: ei('いにしえの はちかざり', 'head', (f) =>
    f(
      'head',
      mesh(tor(1, 0.045, 8, 44), CL('#e8b84a'), [0, 0.24, 0], [Math.PI / 2 - 0.1, 0, 0], [0.58, 0.45, 0.9]),
      mesh(sph(0.075, 14, 10), M_('#5fe0d0', { e: 0.9 }), [0, 0.29, 0.44], 0, [1, 1.2, 0.5]),
      grp(
        LRm((s) =>
          mesh(cone(0.05, 0.3, 6), CL(s < 0 ? '#ff8f5a' : '#5fc4c0'), [s * 0.46, 0.5, 0], [0, 0, -s * 0.35], [1, 1, 0.4]),
        ),
      ),
    ),
  ),
  t6_bond: ei('ウルとの おそろい', 'face', (f) =>
    f('torso', collar('#c8843a', 0.018, 0.71, 0.27), put(grp(bondP(S.past.bond)), [0, 0.6, 0.31], [0.2, 0, 0], 1.15)),
  ),
  t6_scarf: ei('ウルの マフラー', 'back', (f) =>
    f(
      'torso',
      grp(
        mesh(tor(0.32, 0.085, 10, 34), CL('#f0a030'), [0, 0.73, 0], [Math.PI / 2 + 0.1, 0, 0]),
        LRm((s) => mesh(box(0.13, 0.5, 0.03), CL(s < 0 ? '#f0a030' : '#ffd07a'), [s * 0.13, 0.5, -0.4], [0.3, 0, s * 0.2])),
      ),
    ),
  ),
});
let uru = null, // { h: うぱの体, g, act }
  uruDo = null; // ついてくるときなどの うごき
function makeUru() {
  const h = new Axolotl(),
    g = new T.Group(),
    q = new T.Group();
  for (const [s, k] of [
    ['skin', 'uru'],
    ['body', 't6_robe'],
    ['head', 't6_band'],
  ])
    h.equip(s, k);
  q.add(h.g);
  g.add(q);
  uru = { h, g };
  return g;
}
const SILOP = () => PA(-50, -84);
const uruAt = () => {
  // 話の すすみ具合で、いる場所がかわる
  const q = tabiUru();
  if (q) return q;
  if (st('t8') == 1 || TK('t7')) return SILOP();
  if (st('t7')) return PA(TREE0[0] + 7, TREE0[1] + 7);
  if (TK('t6') || st('t5') == 1) return PA(CLK0[0] + 6, CLK0[1] + 11);
  if (st('t4')) return PA(TREE0[0] + 6, TREE0[1] + 7);
  return PA(GATE0[0] - 8, GATE0[1] + 12);
};

// ---- なかま ----
const gillL = (c, y, et, x = {}) => ({ c, y, ear: 'gill', et, ...x });
const PASTF = [
  [
    'お店の ポル',
    -9.5,
    60,
    gillL('#ffc8b0', '#fff4ea', '#e0603a', { apron: '#5fc4c0' }),
    ['しんせんな さかなだよ！ 千年たっても おいしい…は、むりだねえ。', 'きみ、ウルに そっくりだねえ！'],
  ],
  [
    '花うりの ミナ',
    9.5,
    60,
    gillL('#d8c8ff', '#f8f4ff', '#8a5ae0', { scarf: '#ff9cc0' }),
    ['この花の名前？ まだ ないの。千年あとの人が、つけてくれるかしら。'],
  ],
  [
    'やきものやの ドト',
    -9.5,
    71,
    gillL('#c8b090', '#f4ead8', '#8a5a3a', { apron: '#c8843a' }),
    ['いい つぼはな、千年 もつんじゃ。……ほんとうじゃぞ？'],
  ],
  [
    'くだものやの ハナ',
    9.5,
    71,
    gillL('#ffe08a', '#fffbe8', '#e08a2a', { hat: '#5fae5a' }),
    ['あまいよ、あまいよ〜！ ひとつ おまけ！'],
  ],
  [
    '大工の ガド',
    -46,
    -82,
    gillL('#a8c8e8', '#eef6ff', '#3a6ab0', { hat: '#ffd34d' }),
    ['このロケットは、おれの じまんの作品さ。……ちょっと、さみしいけどな。'],
  ],
  [
    '歌うたいの リン',
    -48,
    -20,
    gillL('#ffb8d8', '#fff0f8', '#d84a8a', { scarf: '#5fc4c0' }),
    ['毎ばん、ここで みんなで歌うの。石が おぼえていてくれるのよ。'],
  ],
  [
    '石工の ゴル',
    12,
    26,
    gillL('#b8b8a8', '#ecebe0', '#6a6a5a', { apron: '#8a7a5a' }),
    ['いま、大きな 石のおまもりを ほっているんだ。やさしい顔に したくてね。'],
  ],
];
Object.assign(NPCS, {
  uru: {
    n: 'ウル',
    u: 1,
    at: [DIM.past.x + GATE0[0] - 8, GATE0[1] + 12],
    make: makeUru,
    look: {},
    show: () => !gone() && uruDo?.st != 'follow',
    idle: [
      'ねえねえ、千年あとの 都って、どんなふう？',
      'きみが いると、まいにちが おまつりみたいだ！',
      'ぼくたち、エラの かたちまで そっくりだね。',
    ],
  },
  baba: {
    n: '長老の ババさま',
    u: 1,
    at: [DIM.past.x + CLK0[0] - 5, CLK0[1] + 10],
    look: gillL('#e8e0f0', '#ffffff', '#a88ac0', { scarf: '#8d6fd1', sc: 1.1 }),
    get idle() {
      return gone()
        ? [
            'みな、旅立っていったよ。わしは、この時計を さいごまで 見とどけるんじゃ。',
            'しずかじゃろう。……じゃがな、目をとじると、まだ みんなの笑い声が 聞こえるんじゃ。',
            'ウルは、わらって 手をふっておったよ。おまえさんの 光が 見えた、とな。',
          ]
        : [
            '時はのう、川のように 流れるもんじゃ。じゃが、心は 流されん。',
            'おまえさんの光は、とおい むかしから つづいておる光じゃ。',
          ];
    },
  },
  ...Object.fromEntries(
    PASTF.map(([n, x, z, look, idle], i) => ['pf' + i, { n, u: 1, at: [DIM.past.x + x, z], look, idle, show: () => !gone() }]),
  ),
});

// ---- お話 ----
Object.assign(Qs, {
  t1: mq('t1', {
    npc: 'gon',
    n: '時の門の 5つの光',
    goal: 'ひかりの力で 石をてらし、点の数の じゅんに ともす',
    need: ['m6'],
    pearls: 100,
    a: [
      'ウパ。月 ノ 花火、ココカラモ 見エタ。',
      '5ツ ノ 心ガ ソロウ トキ、ウゴク 門 ガ アル。ゴセンゾ サマ ガ、ノコシタ モノ ダ。',
      'オマエ ノ「ヒカリ」デ、石ヲ テラセ。ウキデル 点 ノ 数ガ、ジュンバン ダ。',
    ],
    b: ['……門 ガ、ヒライタ。千年マエ ニ、ツナガッテ イル。', 'ムコウ デ、アウ ダロウ。……ワタシ ハ、ソノ日 ヲ、シッテ イル。'],
  }),
  t2: {
    npc: 'gon',
    end: 'uru',
    go: 1,
    n: '門の むこうがわ',
    goal: '時の門を くぐって、だれかに 話しかける',
    need: ['t1'],
    pearls: 60,
    a: ['コワク ナイ。ワタシ ハ、ココデ マッテ イル。', '……マツ ノ ハ、トクイ ダ。イッテ ラッシャイ、ウパ。'],
    b: [
      'わっ！？ 門から……ぼくが 出てきた！？',
      '……ちがう？ 千年あとから 来た うぱ？ あはは、へんなこと 言うなあ！',
      'ぼくは ウル。ここは、うぱたちの都だよ。ねえ、あんないしてあげる！',
    ],
  },
  t3: mq('t3', {
    npc: 'uru',
    n: 'お昼の市場は 大いそがし',
    goal: 'お店の人が ほしがっているものを、6つ とどける',
    need: ['t2'],
    pearls: 120,
    item: 't6_robe',
    a: [
      'お昼の市場は、都で いちばん にぎやかなんだ！ でも、みんな てんてこまいで……。',
      'お店の人の 頭の上に、ほしいものが 出てるでしょ？ にもつ置き場から、はこんでくれる？',
    ],
    b: [
      'すごい、あっというまだ！ これ、お礼。ぼくと おそろいの 服だよ。',
      '……なんだか ふしぎ。ずっと前から、友だちだったみたい。',
    ],
  }),
  t4: mq('t4', {
    npc: 'uru',
    n: 'いっしょに 植えよう',
    goal: '都のおかに、ウルと 木を植える',
    need: ['t3'],
    pearls: 120,
    item: 't6_band',
    a: [
      'ぼくね、ここに 木を植えたいんだ。大きくなったら、みんなが 木かげで 休めるように。',
      'いっしょに 植えてくれる？ なんの木にするかは、きみが えらんで！',
    ],
    b: [
      '大きく なるかなあ。……千年たったら、どのくらい 大きいんだろう。',
      'そうだ、石に 手がたも のこそう。ほら、ならんで……ぺたっ！',
      'これで、ここは ぼくたちの場所だ！',
    ],
  }),
  t5: mq('t5', {
    npc: 'baba',
    n: 'くらやみの水路',
    goal: 'ウルと 水路にもぐり、「時のしずく」を 3つ見つける',
    need: ['t4'],
    pearls: 260,
    a: [
      'こまったのう……。大時計の「時のしずく」が、地下の水路へ おちてしまったのじゃ。',
      '水路は、まっくらやみ。かげが すんでおって、だれも 入れんのじゃ。……じゃが、おまえさんの その光なら。',
      'ウル「ぼ、ぼくも行く！ ……くらいのは にがてだけど。はなれないでね」',
    ],
    b: [
      'おお……！ 時のしずくが、3つとも！',
      'ウルも、よう がんばったのう。くらやみが こわくて、ひとりで ねむれん子じゃったのに。',
      'ウル「うん。だって、うぱが てらしてくれたから！」',
    ],
  }),
  t6: mq('t6', {
    npc: 'baba',
    n: '千年 うごく 大時計',
    goal: '歯車を つないで、大時計を うごかす',
    need: ['t5'],
    pearls: 200,
    a: ['さあ、しずくを はめて、歯車を つなぐのじゃ。', 'この時計には、千年 うごいてもらわにゃならん。しっかり たのむぞい。'],
    b: [
      'チク、タク、チク、タク……。うごいた！ 都の時が、うごきだしたぞい！',
      '……おまえさんには、話しておこう。この土地は すこしずつ、地の底へ しずんでおる。',
      'じゃから わしらは、あたらしい星へ 旅立つのじゃ。この時計が、夜を 知らせたら……な。',
    ],
  }),
  t7: mq('t7', {
    npc: 'uru',
    n: '千年あとの きみへ',
    goal: 'ふたりの木のそばで、タイムカプセルを 作る',
    need: ['t6'],
    pearls: 100,
    a: [
      '……きいちゃった？ そうなんだ。今夜、なんだ。',
      'ねえ、タイムカプセルを 作ろうよ。千年あとで、きみが あけられるように。',
      'この 石の子はね、「ゴン」って いうんだ。ぼくらが いなくなっても、きみを 待っててくれるように、みんなで 作ったの。',
    ],
    b: ['なんて 書いたの？ ……ひみつ？ じゃあ、ぼくのも ひみつ！', '千年あとに、よんでね。……ぜったいだよ。やくそく。'],
  }),
  t8: {
    npc: 'uru',
    end: 'uru',
    chk: () => !!uru && hyp(uru.g.position.x - SILOP().x, uru.g.position.z - SILOP().z) < 2 && P.pos.distanceTo(SILOP()) < 26,
    at: () => SILOP(),
    n: 'お別れの ロケット',
    goal: '夜、ロケットの塔の下で ウルに会う',
    need: ['t7'],
    pearls: 100,
    a: ['……もうすぐ、夜だね。', 'ロケットの下で、まってる。……来てね。'],
    b: [
      '来てくれた。……ぼく、泣かないって きめてたのに。',
      'ほんとはね、こわいんだ。とおい星へ 行くの。でも、まっくらな水路で、きみが てらしてくれたでしょ。',
      'こわくても、歩けるって わかった。だから、行けるよ。',
      '千年って、どのくらい とおいのかな。……ぼくの声、とどくかな。',
      'ねえ、うぱ。ひかってて。きみが ひかってたら、空のうえからでも、見つけられるから。',
    ],
  },
  t9: mq('t9', {
    npc: 'gon',
    n: '千年ごしの てがみ',
    goal: 'ひかりで てらして、ウルの足あとを たどる',
    need: ['t8'],
    pearls: 800,
    item: 't6_scarf',
    items: ['uru'],
    a: [
      '……オカエリ、ウパ。',
      'ワタシ ハ、ゼンブ、オボエテ イル。アノ夜 カラ、千年。ズット、コノ日 ヲ マッテ イタ。',
      '「ヒカル子 ガ 来タラ、教エテ アゲテ」。ウル サマ ノ、サイゴ ノ オネガイ ダ。',
      'サア、テラシテ ミロ。ウル サマ ノ 足アト ハ、マダ 消エテ イナイ。',
    ],
    b: [
      '千年 マッテ、ヨカッタ。',
      'ウル サマ ハ、イマモ キット、空 ノ ドコカデ ヒカッテ イル。',
      'アノ木 ノ 下ハ、イツモ スコシ アタタカイ。……マタ、会イニ 来テ ヤッテ クレ。',
    ],
  }),
});
ONS.t1 = () => {
  // ひかりの力を まだ もっていない子にも、ここで めざめる
  if (!S.abil.light)
    (S.abil.light = 1), setTimeout(() => toast('からだが ふわっと 光った！ 「ひかり」が つかえるようになった'), 900);
};
ONS.t8 = () => {
  S.past.hold = 0;
  S.time = 0.52;
  toast('日が しずんでいく……。ロケットの塔へ 行こう');
};
ONR.t8 = () => setTimeout(startBye, 500);

// ---- 景色の部品 ----
const TP = {
  hut: (c, t) => [
    part(cyl(2.5, 2.8, 2.7, 22), { c: '#e8d4b0', t: '#fff4dc', p: [0, 1.35, 0] }),
    part(cone(3.5, 2.5, 22), { c, t, p: [0, 3.85, 0] }),
    part(sph(0.36, 12, 9), { c: '#ffd34d', p: [0, 5.2, 0] }),
    ...range(3).map((i) =>
      part(tor(3 - i * 0.85, 0.1, 6, 30), { c: tn(c, -0.18), p: [0, 2.95 + i * 0.62, 0], r: [Math.PI / 2, 0, 0] }),
    ),
    ...LR((s) =>
      range(3).map((i) =>
        part(cone(0.28, 1.5, 7), { c: '#ff8f7a', t: '#ffd0c0', p: [s * 3, 2.9 - i * 0.6, 0], r: [0, 0, -s * (1 + i * 0.4)] }),
      ),
    ),
    part(cyl(0.95, 0.95, 0.24, 20), { c: '#8a5a3a', t: '#b8845a', p: [0, 1.1, 2.62], r: [Math.PI / 2, 0, 0] }),
    part(tor(0.98, 0.13, 7, 24), { c: '#fff4dc', p: [0, 1.1, 2.72], r: [0, 0, 0] }),
    ...LR((s) => litP(cyl(0.42, 0.42, 0.2, 14), { c: '#ffe08a', p: [s * 1.6, 1.75, 2.02], r: [Math.PI / 2, 0, -s * 0.6] })),
  ],
  stall: (c, L) => [...stallP(c, 1.05).map((g) => g.scale(1.25, 1.15, 1.25)), ...L],
  tuft: (c, f) => [
    ...range(6).map((q) =>
      part(cone(0.07, 0.75, 5), {
        c,
        t: '#d4f09a',
        p: [Math.cos(q) * 0.2, 0.3, Math.sin(q) * 0.2],
        r: [Math.sin(q) * 0.45, 0, -Math.cos(q) * 0.45],
      }),
    ),
    ...(f ? [part(sph(0.16, 9, 6), { c: f, t: '#ffffff', p: [0.1, 0.72, 0.05], s: [1, 0.6, 1] })] : []),
  ],
  // 古い(o)と、苔と ひび
  clock: (o) => [
    part(box(5, 1, 5), { c: o ? '#8a8a78' : '#d8c8a0', t: o ? '#a8b090' : '#f4e8c8', p: [0, 0.5, 0] }),
    part(box(3.7, 9, 3.7), { c: o ? '#94917c' : '#e8d8b0', t: o ? '#b8b89c' : '#fff6dc', p: [0, 5.4, 0] }),
    ...LR((s) => LR((q) => part(cyl(0.36, 0.4, 9.2, 10), { c: o ? '#a09a80' : '#ffe0a0', p: [s * 1.85, 5.4, q * 1.85] }))),
    part(box(4.6, 0.6, 4.6), { c: o ? '#8a8a78' : '#d8b45a', t: o ? '#a8a890' : '#ffe39a', p: [0, 10.1, 0] }),
    part(cone(3.2, 2.8, 4), { c: o ? '#6a8a72' : '#5fc4b0', t: o ? '#9ab890' : '#c8fff0', p: [0, 11.8, 0], r: [0, 0.785, 0] }),
    part(sph(0.4, 12, 9), { c: '#ffd34d', p: [0, 13.4, 0] }),
    part(cyl(1.6, 1.6, 0.2, 34), { c: o ? '#d8d4bc' : '#fffdf4', p: [0, 7.3, 1.9], r: [Math.PI / 2, 0, 0] }),
    part(tor(1.62, 0.16, 8, 38), { c: o ? '#a8925a' : '#ffc83a', p: [0, 7.3, 1.98] }),
    ...range(12).map((i) =>
      part(box(0.1, i % 3 ? 0.2 : 0.36, 0.06), {
        c: '#5a4a3a',
        p: [Math.sin(i * 0.5236) * 1.32, 7.3 + Math.cos(i * 0.5236) * 1.32, 2.02],
        r: [0, 0, -i * 0.5236],
      }),
    ),
    ...(o
      ? range(16).map((i) =>
          part(sph(0.5 + (i % 3) * 0.2, 8, 6), {
            c: '#5f8a52',
            t: '#a8c878',
            p: [Math.sin(i * 2.4) * 2.2, 0.8 + ((i * 0.83) % 8), Math.cos(i * 2.4) * 2 - 0.4],
            s: [1, 0.6, 1],
          }),
        )
      : []),
  ],
  big: (k) => {
    const [, c, t] = TREES[k];
    return [
      part(cyl(2, 3.6, 19, 18), { c: '#7a5642', t: '#a87f62', p: [0, 9.5, 0] }),
      ...range(9).map((i) =>
        part(cone(1.3, 7.5, 8), {
          c: '#7a5642',
          t: '#9a7258',
          p: [Math.cos(i * 0.698 + 1.134) * 3.9, 1.1, Math.sin(i * 0.698 + 1.134) * 3.9],
          r: [Math.sin(i * 0.698 + 1.134) * 1.86, 0, -Math.cos(i * 0.698 + 1.134) * 1.86],
        }),
      ),
      ...range(7).map((i) =>
        part(cyl(0.5, 1.1, 11, 9), {
          c: '#7a5642',
          t: '#a87f62',
          p: [Math.cos(i * 0.9) * 4.2, 20.5, Math.sin(i * 0.9) * 4.2],
          r: [Math.sin(i * 0.9) * 0.72, 0, -Math.cos(i * 0.9) * 0.72],
        }),
      ),
      ...range(6).map((i) =>
        part(sph(4.4, 13, 9), { c, t, p: [Math.cos(i * 1.047) * 5.5, 22.6, Math.sin(i * 1.047) * 5.5], s: [1.1, 0.7, 1.1] }),
      ),
      ...range(22).map((i) => {
        const r = i < 9 ? 10.5 : i < 17 ? 6.5 : 2.5,
          a = i * 2.4;
        return part(sph(4.6 - (i % 3) * 0.6, 15, 11), {
          c,
          t,
          p: [Math.cos(a) * r, 23.5 + (i < 9 ? (i % 3) * 1.6 : i < 17 ? 5 + (i % 2) * 1.8 : 9), Math.sin(a) * r],
          s: [1.1, 0.75, 1.1],
        });
      }),
    ];
  },
  sap: (k) => [
    part(cyl(0.1, 0.16, 1.5, 8), { c: '#8a5a3c', p: [0, 0.75, 0] }),
    ...range(6).map((i) =>
      part(sph(0.42, 11, 8), {
        c: TREES[k][1],
        t: TREES[k][2],
        p: [i ? Math.cos(i * 1.257) * 0.36 : 0, 1.6 + (i ? (i % 2) * 0.2 : 0.4), i ? Math.sin(i * 1.257) * 0.36 : 0],
        s: [1, 0.85, 1],
      }),
    ),
    part(tor(0.7, 0.14, 7, 20), { c: '#a8794f', p: [0, 0.08, 0], r: [Math.PI / 2, 0, 0] }),
  ],
  // ふたりの手がたの石。o: 千年たったあと
  hand: (o) => [
    part(new T.DodecahedronGeometry(1.35), {
      c: o ? '#8f8c82' : '#c8c4b8',
      t: o ? '#a8b090' : '#ecebe0',
      p: [0, 0.75, 0],
      s: [1.25, 0.95, 0.5],
      r: [-0.22, 0, 0],
    }),
    ...LR((s) => {
      const c = o ? (s < 0 ? '#c88a92' : '#c8a878') : s < 0 ? '#ff7f9e' : '#f0a030',
        x = s * 0.48,
        y0 = 0.98;
      return [
        part(sph(0.2, 12, 9), { c, p: [x, y0, 0.6], s: [1, 1, 0.2], r: [-0.22, 0, 0] }),
        ...range(4).map((i) =>
          part(sph(0.085, 8, 6), {
            c,
            p: [x + (i - 1.5) * 0.14, y0 + 0.27 - Math.abs(i - 1.5) * 0.04, 0.61],
            s: [0.85, 1.4, 0.35],
            r: [-0.22, 0, -(i - 1.5) * 0.2],
          }),
        ),
      ];
    }),
    ...(o
      ? range(6).map((i) =>
          part(sph(0.28, 8, 6), { c: '#5f8a52', t: '#a8c878', p: [-1.3 + i * 0.5, 0.25 + (i % 2) * 0.2, 0.35], s: [1, 0.55, 1] }),
        )
      : []),
  ],
  gon0: () => [
    part(sph(0.5, 16, 12), { c: '#b8b6a2', t: '#dcdac8', p: [0, 0.5, 0], s: [1, 0.95, 0.9] }),
    part(sph(0.52, 18, 13), { c: '#b8b6a2', t: '#e4e2d0', p: [0, 1.2, 0], s: [1.1, 0.9, 0.95] }),
    ...LR((s) => [
      part(sph(0.17, 10, 8), { c: '#b8b6a2', p: [s * 0.42, 1.62, 0] }),
      litP(sph(0.06, 8, 6), { c: '#6fe4c8', p: [s * 0.2, 1.26, 0.47] }),
    ]),
    part(cyl(0.05, 0.05, 0.9, 6), { c: '#8a5a3a', p: [0.95, 0.4, 0.2], r: [0, 0, 0.5] }),
    part(box(0.34, 0.2, 0.2), { c: '#6a7080', p: [1.15, 0.8, 0.2], r: [0, 0, 0.5] }),
  ],
};
// 壁画と、幹のほりもの。2Dで かいて はる
function picTex(w, h, f) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'));
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const muralTex = () =>
  picTex(1024, 512, (g) => {
    g.fillStyle = '#b8a888';
    g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 700; i++)
      (g.fillStyle = i % 2 ? '#a8987822' : '#d8caa833'), g.fillRect((i * 397) % 1024, (i * 211) % 512, 30, 12);
    g.strokeStyle = '#7a5a3a';
    g.lineWidth = 14;
    g.strokeRect(18, 18, 988, 476);
    ell(g, 860, 110, 52, 52, '#d8943a');
    for (let i = 0; i < 12; i++) star2(g, 90 + ((i * 167) % 640), 60 + ((i * 53) % 90), 12, '#d8b45a', i);
    rbox(g, 486, 250, 22, 130, 8, '#7a5a3a');
    for (const [x, y, r] of [
      [496, 210, 62],
      [446, 240, 46],
      [548, 240, 46],
    ])
      ell(g, x, y, r, r * 0.82, TREES[S.past.tree][1]);
    upa2(g, 340, 340, 74, 0, 1);
    upa2(g, 660, 340, 74, 2, 1);
    g.strokeStyle = '#8a3a52';
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(392, 408);
    g.quadraticCurveTo(500, 452, 608, 408);
    g.stroke();
    g.fillStyle = '#c84a4a';
    g.beginPath();
    g.moveTo(860, 230);
    g.lineTo(905, 330);
    g.lineTo(905, 420);
    g.lineTo(815, 420);
    g.lineTo(815, 330);
    g.fill();
    ell(g, 860, 340, 20, 20, '#8fd8e8');
  });
const carveTex = () =>
  picTex(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    g.globalAlpha = 0.96;
    upa2(g, 160, 230, 78, 0, 1);
    upa2(g, 352, 230, 78, 2, 1);
    txt(g, 'うぱ　と　ウル', 256, 400, 54, '#fff6c0', '#7a4a1a');
    txt(g, 'ずっと ともだち', 256, 462, 38, '#fff6c0', '#7a4a1a');
  });

const TD = {}; // うごくもの、あとから出すもの
// みどりの 千年まえ
function dressPast({ g, put, col, y }) {
  const r = rng(77),
    huts = [];
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4 + 0.2,
      d = 54 + ((i * 7) % 26) * 1.9,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d + 6;
    if (y(x, z) < 1.5 || skipP(x, z, 7) || huts.some(([u, v]) => hyp(u - x, v - z) < 13)) continue;
    huts.push([x, z]);
    put(
      TP.hut(
        ...[
          ['#e0703a', '#ffc07a'],
          ['#5fae9a', '#c4f0dc'],
          ['#d85a7a', '#ffc0cc'],
          ['#6a8ad0', '#c8dcff'],
        ][i % 4],
      ),
      x,
      z,
      Math.atan2(-x, -z),
      1.35,
    );
    col(x, z, 4);
  }
  // 神殿（まだ こわれていない）
  range(10).forEach((i) => {
    const a = (i / 10) * TAU + 0.314,
      [x, z] = [Math.cos(a) * 17, Math.sin(a) * 17];
    put(columnP(8), x, z, -a);
    col(x, z, 1.1);
  });
  put(
    [
      part(tor(17, 0.7, 8, 60), { c: '#e6dabc', t: '#fff6dc', p: [0, 9.6, 0], r: [Math.PI / 2, 0, 0] }),
      part(cyl(9, 9.6, 0.4, 40), { c: '#e8dcc0', t: '#fffaec', p: [0, 0.1, 0] }),
      part(cyl(4, 4.4, 0.8, 32), { c: '#d8c8a0', t: '#fff0cc', p: [0, 0.5, 0] }),
      part(cyl(3.6, 3.6, 0.1, 32), { c: '#5fc8e8', t: '#c8f4ff', p: [0, 0.92, 0] }),
      part(cyl(0.6, 1, 2.6, 14), { c: '#e8dcc0', p: [0, 1.6, 0] }),
      part(sph(1.2, 18, 10), { c: '#8fe4f8', t: '#ffffff', p: [0, 3.1, 0], s: [1, 0.4, 1] }),
    ],
    0,
    0,
  );
  col(0, 0, 4.2);
  for (const [x, z, a] of [
    [-9, 88, 1.2],
    [13, 90, -1.3],
    [-12, 44, 1.4],
    [40, 42, -2.3],
  ])
    put(statueP(), x, z, a), col(x, z, 2.5);
  // 市場
  const fr = (L) => L.map(([c, x, z, s = 0.2]) => part(sph(s, 10, 8), { c, t: tn(c, 0.3), p: [x, 1.28, z] }));
  [
    [
      '#4a9fd0',
      range(5).map((i) =>
        part(sph(0.22, 10, 7), {
          c: i % 2 ? '#8fb8d8' : '#ff9a7a',
          p: [-1 + i * 0.5, 1.2, 0.1],
          s: [1.6, 0.6, 0.8],
          r: [0, i, 0],
        }),
      ),
    ],
    [
      '#ff8fb5',
      range(7).flatMap((i) =>
        part(sph(0.2, 9, 7), { c: BLOOM[i % 6], t: '#ffffff', p: [-1.1 + i * 0.36, 1.45, (i % 2) * 0.35 - 0.1] }),
      ),
    ],
    [
      '#c8843a',
      range(4).flatMap((i) => [
        part(sph(0.3, 14, 10), {
          c: ['#c87a4a', '#5f8ac0', '#d8b45a', '#a85a4a'][i],
          p: [-1 + i * 0.68, 1.3, 0.1],
          s: [1, 1.1, 1],
        }),
        part(cyl(0.16, 0.2, 0.18, 12), { c: '#8a4a2a', p: [-1 + i * 0.68, 1.66, 0.1] }),
      ]),
    ],
    ['#5fae5a', fr(range(12).map((i) => [['#ff5a4a', '#ffb03a', '#a85ad0'][i % 3], -1.1 + (i % 6) * 0.44, i < 6 ? -0.15 : 0.3]))],
  ].forEach(([c, L], i) => {
    const [x, z] = [i % 2 ? 9.5 : -9.5, i < 2 ? 57 : 68];
    put(TP.stall(c, L), x, z, i % 2 ? -Math.PI / 2 : Math.PI / 2);
    col(x, z, 1.7);
  });
  put(
    [
      part(box(7, 0.25, 4), { c: '#a8794f', t: '#d8b088', p: [0, 0.12, 0] }),
      ...LR((s) => part(cyl(0.12, 0.14, 2.6, 7), { c: '#8a5a3c', p: [s * 3.2, 1.3, -1.7] })),
      part(box(7, 1, 0.12), { c: '#fff4dc', p: [0, 2.4, -1.7] }),
    ],
    0,
    82,
  );
  // 市場の旗かざり
  for (const z of [54, 64, 75]) {
    LR((s) =>
      put(
        [part(cyl(0.12, 0.16, 6, 8), { c: '#a8794f', p: [0, 3, 0] }), part(sph(0.25, 10, 8), { c: '#ffd34d', p: [0, 6.1, 0] })],
        s * 12.5,
        z,
      ),
    );
    const h = Math.max(y(-12.5, z), y(12.5, z)) + 5.8;
    put(
      range(17).map((i) =>
        part(cone(0.42, 0.8, 3), {
          c: BLOOM[i % 6],
          t: '#ffffff',
          p: [-12 + i * 1.5, h - 1.5 * (1 - ((i - 8) / 8.3) ** 2) - y(0, z), 0],
          r: [Math.PI, 0, 0],
          s: [1, 1, 0.3],
        }),
      ),
      0,
      z,
    );
  }
  put(archP(), ...CEXIT);
  LR((q) => col(CEXIT[0] + q * 7, CEXIT[1], 3));
  // 大時計と、水路の入口、ロケットの足場
  put(TP.clock(0), ...CLK0);
  col(...CLK0, 3.1);
  put(
    [
      ...LR((s) => part(box(1.6, 5, 2.4), { c: '#a8a08c', t: '#d8d0b8', p: [s * 2.9, 2.5, 0] })),
      part(box(8, 1.6, 2.6), { c: '#a8a08c', t: '#d8d0b8', p: [0, 5.6, 0] }),
      part(box(4.4, 4.8, 0.3), { c: '#0c1420', p: [0, 2.4, -0.6] }),
      part(tor(1.1, 0.16, 7, 26), { c: '#5fc8e8', p: [0, 5.6, 1.36] }),
      ...range(3).map((i) => part(cone(0.12, 1.1, 5), { c: '#5f8a52', p: [-3 + i * 2.9, 4.5, 1.3], r: [Math.PI, 0, 0] })),
    ],
    ...CANAL,
  );
  LR((s) => col(CANAL[0] + s * 2.9, CANAL[1], 1.4));
  put(
    [
      part(cyl(4.4, 5, 1, 28), { c: '#a8a08c', t: '#d8d0b8', p: [0, 0.3, 0] }),
      ...LR((s) => [
        part(box(0.4, 11, 0.4), { c: '#c84a3a', p: [s * 3.9, 5.5, -1.5] }),
        ...range(4).map((i) => part(box(2.2, 0.18, 0.18), { c: '#c84a3a', p: [s * 2.9, 2 + i * 2.6, -1.5] })),
      ]),
    ],
    ...SILO,
  );
  // 木、草、花
  const scatter = (n, f, rad, k = 1) => {
    for (let i = 0, q = 0; i < n && q < 5000; q++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 136,
        x = Math.cos(a) * d,
        z = Math.sin(a) * d;
      if (y(x, z) < 0.8 || skipP(x, z, rad ? 5 : 1.6) || huts.some(([u, v]) => hyp(u - x, v - z) < 5)) continue;
      const s = (0.8 + r() * 0.6) * k;
      put(f(i), x, z, r() * TAU, s);
      if (rad) col(x, z, rad * s);
      i++;
    }
  };
  scatter(
    46,
    (i) =>
      treeP(
        ...[
          ['#5fae52', '#c8f08a'],
          ['#4f9a5a', '#a8e088'],
          ['#ff9cc0', '#ffe4ee'],
        ][i % 5 == 4 ? 2 : i % 2],
        2.4,
        7,
      ),
    0.45,
    1.25,
  );
  scatter(16, (i) => fernP(2 + (i % 4) * 0.9), 0.4);
  scatter(260, (i) => TP.tuft('#6fb84a', i % 3 ? null : BLOOM[i % 6]), 0, 1.1);
  range(12).forEach((i) => {
    const a = i * 2.4,
      d = 6 + (i % 5) * 4,
      x = ULAKE[0] + Math.cos(a) * d,
      z = ULAKE[1] + Math.sin(a) * d;
    put(
      [
        part(cyl(1.2, 1.2, 0.08, 18), { c: '#4fae6a', t: '#a8e88a' }),
        part(cone(0.34, 0.6, 7), { c: '#ffb0d8', t: '#fff4fa', p: [0, 0.32, 0] }),
      ],
      x,
      z,
      a,
      1,
      0.05 - y(x, z),
    );
  });
}
// 千年まえの都の ワープの花
const WPAST = [
  ['千年まえの 市場', -3, 95],
  ['千年まえの 大時計', CLK0[0] + 9, CLK0[1] + 10],
  ['千年まえの 木のおか', TREE0[0] - 6, TREE0[1] + 9],
  ['千年まえの 水路', CANAL[0] - 9, CANAL[1] + 9],
  ['千年まえの ロケット', -45, -84],
  ['千年まえの みずうみ', -60, 34],
];
const skipP = (x, z, m) =>
  WPAST.some((w) => hyp(w[1] - x, w[2] - z) < 2.5 + m) ||
  hyp(x, z) < 22 + m ||
  (Math.abs(x) < 4 + m && z > 18) ||
  (Math.abs(x) < 13 + m && z > 50 && z < 88) ||
  [GATE0, TREE0, CLK0, CANAL, SILO, SONG, ULAKE].some(([a, b], i) => hyp(a - x, b - z) < (i == 6 ? 34 : i > 3 ? 9 : 8) + m) ||
  PASTF.some((f) => hyp(f[1] - x, f[2] - z) < 2 + m) ||
  hyp(x, z) > 134;

// ---- くらやみの水路 ---- # かべ、p 落ちる所（ひかりの橋）、b こうもり、s はじまり、A-C しずく、D とびら、E 出口、* ひかり水晶
const MZ = [
    '###################',
    '#A####.......######',
    '#.####...E...######',
    '#.####.......######',
    '#.#######D#########',
    '#bbb#####.#########',
    '###b###.....#######',
    '###b###.*...#######',
    '###bb*........##B##',
    '#######.....#.##.##',
    '#######.....#p##p##',
    '#....####.###p##.##',
    '#.##.####.###....##',
    '#.#....##.###*#####',
    '#..*#.....#########',
    '#.#...###.#########',
    '#.###.###.#########',
    '#C....###s#########',
    '###################',
  ],
  MT = 8.8, // 1ますの大きさ
  mzAt = (x, z) => MZ[Math.floor(z / MT + 9.5)]?.[Math.floor(x / MT + 9.5)] || '#',
  mzP = (c, r) => [(c - 9) * MT, (r - 9) * MT],
  mzFind = (q) => MZ.flatMap((l, r) => [...l].flatMap((v, c) => (q.includes(v) ? [[c, r, v]] : [])));
const mazeRaw = (x, z) => {
  // さかい目の点は、ゆかの高さに そろえる
  const q = [-0.1, 0.1].flatMap((a) => [-0.1, 0.1].map((b) => mzAt(x + a, z + b)));
  return q.some((v) => !'#p'.includes(v)) ? 4 : q.includes('p') ? -5 : 7.2;
};
// かべに そって すべる
function mazeWall(p, nx, nz) {
  const c = DIM.maze.x,
    m = 0.95,
    w = (x, z) => [-m, m].some((a) => [-m, m].some((b) => mzAt(x - c + a, z + b) == '#'));
  if (w(nx, p.z) && !w(p.x, p.z)) nx = p.x;
  if (w(nx, nz) && !w(nx, p.z)) nz = p.z;
  return [nx, nz];
}
const MZY = 4;
function dressMaze({ g, put, y }) {
  const L = [];
  for (const [c, r, v] of mzFind('.bsABCDE*')) {
    const [x, z] = mzP(c, r),
      h = (c * 7 + r * 13) % 5,
      wall = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].filter(([a, b]) => MZ[r + b][c + a] == '#');
    // 石だたみと、つみ石の かべ
    if (v != 'p')
      put(
        range(9).map((i) =>
          part(box(2.72, 0.12, 2.72), {
            c: ['#64788a', '#5c6e80', '#6c8292', '#587080'][(i * 5 + c + r * 3) % 4],
            t: '#8aa2b2',
            p: [((i % 3) - 1) * 2.93, 0.02, (((i / 3) | 0) - 1) * 2.93],
          }),
        ),
        x,
        z,
      );
    for (const [a, b] of wall)
      put(
        [
          ...range(6).map((i) => {
            const k = i % 3,
              u = (k - 1) * 2.93 + (i > 2 ? 0.5 : -0.2);
            return part(box(2.8, 1.55, 0.6), {
              c: ['#4d6076', '#56697e', '#465a70'][(i + c * 2 + r) % 3],
              t: '#7f97ab',
              p: [a ? a * 4.4 : clamp(u, -3, 3), i > 2 ? 2.4 : 0.8, a ? clamp(u, -3, 3) : b * 4.4],
              r: [0, a ? 1.5708 : 0, 0],
            });
          }),
          part(box(9.2, 0.35, 0.95), { c: '#6f879b', t: '#a8c0d0', p: [a * 4.45, 3.3, b * 4.45], r: [0, a ? 1.5708 : 0, 0] }),
        ],
        x,
        z,
      );
    // かべぎわの石と、天井からの根
    if (h == 0)
      put([part(new T.DodecahedronGeometry(0.7), { c: '#4a5666', t: '#7a8a9a', p: [0, 0.2, 0] })], x + 2.7, z + 2.6, h, 1);
    if (h == 2) put([part(cyl(0.5, 0.6, 1.1, 10), { c: '#7a5a42', t: '#a8845a', p: [0, 0.5, 0] })], x - 2.7, z + 2.5);
    // こうもりの道では、足もとの 光るキノコが 道しるべ
    if (v == 'b')
      range(3).forEach((i) =>
        put(mushP('#5fd8c8', '#c8fff4'), x + (i - 1) * 2.4, z + ((i * 7 + c) % 3) - 1 + (i % 2 ? 2.4 : -2.4), i, 0.36),
      );
    if (v == '*') put(crystalP('#ffd84a', '#fffbe0', 5), x + 1.9, z - 1.9, 0, 0.85);
  }
  for (const [c, r] of mzFind('E')) {
    const [x, z] = mzP(c, r);
    put(
      [
        part(cyl(3, 3.3, 0.4, 28), { c: '#8a9aa8', t: '#c8d8e0', p: [0, 0.15, 0] }),
        litP(tor(2.6, 0.16, 7, 34), { c: '#8fe8ff', p: [0, 0.4, 0], r: [Math.PI / 2, 0, 0] }),
      ],
      x,
      z,
    );
  }
}
// ひかりを あてると見える やじるし。行きたい先（しずく）を さす
const MZARR = [
  [9, 14, -1, 0, 0],
  [6, 14, -1, 0.4, 0],
  [5, 15, 0, 1, 0],
  [5, 17, -1, 0, 0],
  [9, 8, -1, 0, 1],
  [10, 8, 1, 0, 2],
  [6, 8, -1, 0, 1],
  [12, 8, 1, 0, 2],
  [13, 12, 1, 0, 2],
  [9, 6, 0, -1, 3],
];
function canalGame() {
  mountOff(1);
  const X = DIM.maze.x,
    W3 = (c, r, h = 0) => {
      const [x, z] = mzP(c, r);
      return V3(X + x, MZY + h, z);
    },
    add = [],
    put3 = (m) => (scene.add(m), add.push(m), m),
    start = W3(...mzFind('s')[0].slice(0, 2)),
    drops = mzFind('ABC').map(([c, r, v]) => {
      const m = put3(
        new T.Mesh(
          merge([
            part(sph(0.42, 16, 12), { c: '#5fc8ff', t: '#e8fbff', k: 1.5, p: [0, 0, 0] }),
            part(cone(0.33, 0.75, 14), { c: '#a8ecff', t: '#ffffff', k: 1.5, p: [0, 0.52, 0] }),
          ]),
          M_('#ffffff', { v: 1, e: 0.7, ec: '#5fc8ff' }),
        ),
      );
      m.position.copy(W3(c, r, 1.3));
      return { m, v };
    }),
    batsAt = mzFind('b').flatMap(([c, r]) => [0, 1].map((i) => W3(c, r, 2.7).add(V3((i - 0.5) * 3, i * 0.3, ((c + i) % 3) - 1)))),
    batG = merge(critGeo('hikarikomo')),
    bats = batsAt.map((p, i) => {
      const m = put3(new T.Mesh(batG, propMat));
      m.position.copy(p);
      m.rotation.set(Math.PI, i, 0);
      m.scale.setScalar(1.15);
      return { m, p, w: 0 };
    }),
    shG = merge([
      part(sph(0.75, 18, 13), { c: '#171226', t: '#3a2f5a', p: [0, 0.75, 0], s: [1, 1.05, 1] }),
      ...range(5).map((i) =>
        part(cone(0.25, 0.6, 7), {
          c: '#171226',
          p: [Math.cos(i * 1.257) * 0.5, 0.15, Math.sin(i * 1.257) * 0.5],
          r: [Math.PI, 0, 0],
        }),
      ),
      ...LR((s) => [
        part(sph(0.17, 12, 9), { c: '#ffffff', k: 1.7, p: [s * 0.27, 0.95, 0.62], s: [1, 1.25, 0.5] }),
        part(sph(0.075, 8, 6), { c: '#1a1020', p: [s * 0.25, 0.93, 0.71] }),
      ]),
    ]),
    shade_ = [
      [2, 11],
      [4, 13],
      [1, 15],
      [3, 17],
      [5, 15],
    ].map(([c, r]) => {
      const m = put3(new T.Mesh(shG, M_('#ffffff', { v: 1, e: 0.12, ec: '#8a7af0' })));
      m.position.copy(W3(c, r));
      return { m, home: W3(c, r), a: Math.random() * 6, hit: 0 };
    }),
    arrM = MZARR.map(([c, r, dx, dz, d]) => {
      const m = put3(
        new T.Mesh(
          merge([
            part(box(0.5, 0.05, 2), { c: ['#ff9cd0', '#8fe8ff', '#ffe27a', '#ffffff'][d], k: 1.5 }),
            part(cyl(0.95, 0.95, 0.05, 3), {
              c: ['#ff9cd0', '#8fe8ff', '#ffe27a', '#ffffff'][d],
              k: 1.5,
              p: [0, 0, 1.35],
              r: [0, 0, 0],
            }),
          ]),
          new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false }),
        ),
      );
      m.position.copy(W3(c, r, 0.12));
      m.rotation.y = Math.atan2(dx, dz);
      return m;
    }),
    pits = mzFind('p').map(([c, r]) => {
      const p = W3(c, r),
        m = put3(
          new T.Mesh(
            merge(
              range(6).map((i) =>
                part(box(3.4, 0.16, 1.15), {
                  c: i % 2 ? '#8fe8ff' : '#ffe27a',
                  t: '#ffffff',
                  k: 1.35,
                  p: [0, -0.1, -3.7 + i * 1.48],
                }),
              ),
            ),
            new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false }),
          ),
        );
      m.position.copy(p);
      return { m, f: { x: p.x, z: p.z, y: MZY, w: 2.2, d: 5.2, a: 0 }, on: 0 };
    }),
    dp = W3(...mzFind('D')[0].slice(0, 2)),
    door = put3(
      new T.Mesh(
        merge([
          part(box(MT, 4.4, 1), { c: '#5f7088', t: '#9ab0c4', p: [0, 2.2, 0] }),
          ...range(3).map((i) => part(tor(0.55, 0.12, 7, 22), { c: '#ffd34d', p: [-2 + i * 2, 2.5, 0.55] })),
          ...range(3).map((i) => part(tor(0.55, 0.12, 7, 22), { c: '#ffd34d', p: [-2 + i * 2, 2.5, -0.55] })),
        ]),
        propMat,
      ),
    ),
    gems = range(3).map((i) => {
      const m = put3(new T.Mesh(sph(0.42, 14, 10), new T.MeshBasicMaterial({ color: '#2a3a4a' })));
      m.position.set(dp.x - 2 + i * 2, dp.y + 2.5, dp.z + 0.6);
      return m;
    }),
    dCol = range(5).map((i) => addCollider(dp.x - 3.6 + i * 1.8, dp.z, 1.1, MZY + 9)),
    ex = W3(...mzFind('E')[0].slice(0, 2));
  door.position.copy(dp);
  let en = 100, // ひかりの のこり
    got = 0,
    open = 0,
    safe = start.clone(),
    tip = {},
    call = 0,
    out = 0,
    spd = 0;
  const say1 = (k, t) => tip[k] || ((tip[k] = 1), toast(t)),
    setOff = () => {
      if (P.light) light();
    },
    warpTo = (p, f) => {
      P.pos.copy(p).add(V3(0, 0.1, 0));
      P.vel.set(0, 0, 0);
      if (P2.on) p2snap();
      petSnap();
      if (f) uru.g.position.copy(p).add(V3(1.4, 0, 1));
    };
  P.light = false;
  $('#bl').classList.remove('on');
  P.yaw = Math.PI;
  Cam.yaw = 0;
  Cam.pitch = 1.02;
  Cam.zoom = 0;
  warpTo(start, 1);
  uruDo = { st: 'follow' };
  stepCam(0, 1);
  setTimeout(
    () =>
      say('ウル', ['う、うわあ……まっくらだ。', 'ねえ、うぱ。きみの「ひかり」で、てらしてくれる？ ……手、つないでて いい？'], () =>
        toast('「ひかり」ボタンで 光ろう。使いすぎると つかれるよ。黄色い水晶で 元気に'),
      ),
    700,
  );
  const o = {
    txt: '',
    tgt: start,
    end() {
      lamp.distance = 24;
      add.forEach((m) => (scene.remove(m), m.geometry !== batG && m.geometry !== shG && m.geometry.dispose()));
      pits.forEach((q) => q.on && platforms.splice(platforms.indexOf(q.f), 1));
      dCol.forEach((c) => dropCol(c));
      uruDo = null;
      P.light = false;
      $('#bl').classList.remove('on');
      if (dimOf(P.pos.x) == 'maze') {
        P.pos.copy(PA(CANAL[0], CANAL[1] + 9));
        P.vel.set(0, 0, 0);
        Cam.pitch = 0.3;
        petSnap();
        if (P2.on) p2snap();
        stepCam(0, 1);
      }
    },
    near(c, D) {
      c(D(start.x, start.y, start.z + 1) + 0.4, 'そとへ もどる', () => o.end());
    },
    step(dt, t) {
      const p = P.pos,
        lit = P.light,
        q = mzAt(p.x - X, p.z);
      // ひかりの力
      en = clamp(en + dt * (lit ? -3.6 : 8), 0, 100);
      if (lit && en <= 0) setOff(), say1('en', 'ひかりが つかれちゃった。すこし 休ませよう');
      for (const [c, r] of mzFind('*'))
        if (hyp(W3(c, r).x + 1.9 - p.x, W3(c, r).z - 1.9 - p.z) < 3.6 && en < 99)
          (en = 100), Snd.play('pearl'), puff(p, 14, ['#ffe27a', '#fff'], { s: 2 });
      o.txt = `ひかり ${'●'.repeat(Math.ceil(en / 20))}${'○'.repeat(5 - Math.ceil(en / 20))}　しずく ${got}/3`;
      lamp.distance = 34;
      if (lit) (lamp.position.y += 1.6), (lamp.intensity = Math.max(lamp.intensity, 27 + Math.sin(t * 9) * 1.2));
      if (p.y > MZY + 2.4) (p.y = MZY + 2.4), (P.vel.y = Math.min(P.vel.y, 0)); // 天井がひくい
      // 矢じるしは、光っているときだけ 見える
      for (const m of arrM)
        m.material.opacity = lerp(m.material.opacity, lit && m.position.distanceTo(p) < 15 ? 0.9 : 0, Math.min(1, dt * 4));
      // ひかりの橋
      for (const b of pits) {
        const on = lit && b.m.position.distanceTo(p) < 17;
        if (on && !b.on) platforms.push(b.f), (b.on = 1), Snd.play('dbl');
        if (!on && b.on) platforms.splice(platforms.indexOf(b.f), 1), (b.on = 0);
        b.m.material.opacity = lerp(b.m.material.opacity, on ? 0.85 : 0, Math.min(1, dt * 7));
      }
      if (q == 'p') say1('p', 'ひかっている あいだだけ、橋が 見えて わたれるんだ！');
      if (p.y < 1.4) {
        Snd.play('splash');
        toast('ざぶーん！ ……ひかりが きえると、橋も きえちゃう');
        warpTo(safe, 1);
        en = Math.max(en, 60);
      } else if (P.ground && q != 'p' && q != '#') safe.set(p.x, MZY, p.z);
      if (P2.on && !P2.bub && P2.pos.y < 1.4) p2snap();
      // ねむりこうもり: 光で 目をさます
      let wake = 0;
      for (const b of bats) {
        const d = hyp(b.p.x - p.x, b.p.z - p.z);
        if (d < 14) say1('b', 'しーっ。こうもりが ねむっているよ。ひかりを けして、キノコの あかりを たよりに');
        b.w = clamp(b.w + dt * (lit && d < 6.5 ? 1.5 : -0.8), 0, 1);
        if (b.w >= 1) wake = 1;
        b.m.position.set(b.p.x + Math.sin(t * 23 + b.p.x) * b.w * 0.25, b.p.y - b.w * 0.4, b.p.z);
        b.m.rotation.x = b.w > 0.6 ? Math.sin(t * 30) * 0.4 : Math.PI;
        b.m.rotation.z = Math.sin(t * 1.4 + b.p.z) * 0.08;
      }
      if (wake && !out) {
        out = 0.9;
        Snd.play('no');
        toast('バサバサバサッ！ こうもりが おきちゃった！');
        puff(p, 40, ['#8be8ff', '#5a4a8a', '#fff'], { s: 6, vy: 3 });
      }
      if (out > 0 && (out -= dt) <= 0) {
        out = 0;
        bats.forEach((b) => (b.w = 0));
        setOff();
        warpTo(W3(5, 8), 1);
      }
      // かげの子: 暗いと よってきて、光を こわがる
      for (const s of shade_) {
        const g = s.m.position,
          dx = p.x - g.x,
          dz = p.z - g.z,
          d = hyp(dx, dz);
        s.hit -= dt;
        let vx = 0,
          vz = 0;
        if (d < 26) say1('s', '白い目が、こっちを見ている……。かげの子は、ひかりが にがてみたい');
        if (lit && d < 9) (vx = -dx / d), (vz = -dz / d);
        else if (!lit && d < 15 && s.hit < 0) (vx = (dx / d) * 0.62), (vz = (dz / d) * 0.62);
        else {
          s.a += (Math.random() - 0.5) * dt * 5;
          const hx = s.home.x - g.x,
            hz = s.home.z - g.z,
            hd = hyp(hx, hz);
          vx = hd > 9 ? (hx / hd) * 0.5 : Math.sin(s.a) * 0.32;
          vz = hd > 9 ? (hz / hd) * 0.5 : Math.cos(s.a) * 0.32;
        }
        const nx = g.x + vx * dt * 5.6,
          nz = g.z + vz * dt * 5.6,
          ok = (u, v) => ![-0.8, 0.8].some((e) => '#p'.includes(mzAt(u - X + e, v)) || '#p'.includes(mzAt(u - X, v + e)));
        if (ok(nx, g.z)) g.x = nx;
        if (ok(g.x, nz)) g.z = nz;
        g.y = MZY + Math.abs(Math.sin(t * 3 + s.a)) * 0.2;
        s.m.rotation.y = lit && d < 9 ? Math.atan2(-dx, -dz) : Math.atan2(dx, dz);
        s.m.scale.set(1, lit && d < 9 ? 0.7 : 1, 1);
        if (!lit && d < 1.5 && s.hit < 0) {
          s.hit = 3;
          en = Math.max(0, en - 25);
          P.vel.set((dx / d) * 13, 6, (dz / d) * 13);
          P.ground = false;
          hero.sqv = 4;
          Snd.play('no');
          toast('わあっ！ かげの子に おどろかされた！');
        }
      }
      // 時のしずく
      for (const e of drops) {
        if (e.ok) continue;
        e.m.rotation.y = t;
        e.m.position.y = MZY + 1.3 + Math.sin(t * 2) * 0.15;
        if (e.m.position.distanceTo(p) < 2.1) {
          e.ok = 1;
          got++;
          scene.remove(e.m);
          gems[got - 1].material.color.set('#8fe8ff');
          Snd.play('win');
          puff(e.m.position, 40, ['#8fe8ff', '#fff'], { s: 4, vy: 4 });
          P.dance = 1.4;
          en = 100;
          toast(got < 3 ? `「時のしずく」を 見つけた！（${got} / 3）` : '3つ そろった！ まん中の広間の とびらへ 行こう');
          if (got == 1)
            setTimeout(() => !talk.on && G.mini == o && toast('ウル「すごいや！ ぼく、ちょっと こわくなくなってきた」'), 1600);
        }
      }
      if (got == 3 && !open && hyp(dp.x - p.x, dp.z - p.z) < 9)
        (open = 0.01), Snd.play('bell'), dCol.forEach(dropCol), toast('ゴゴゴゴ……。とびらが ひらいた！');
      if (open && open < 1)
        (open = Math.min(1, open + dt * 0.6)),
          (door.position.y = MZY - open * 4.8),
          gems.forEach((m) => (m.position.y = MZY + 2.5 - open * 4.8));
      // 行き先のしるし
      const nx_ = drops.filter((e) => !e.ok).sort((a, b) => a.m.position.distanceTo(p) - b.m.position.distanceTo(p))[0];
      o.tgt = nx_ ? nx_.m.position : open >= 1 ? ex : dp;
      // ウルは、明るいと ついてくる。暗いときは そばにいれば 手をつないで歩く
      const u = uru.g.position,
        ux = p.x - u.x,
        uz = p.z - u.z,
        ud = hyp(ux, uz);
      let mv = 0;
      if (ud > 24) u.set(safe.x + 1, MZY, safe.z + 1);
      else if (ud > 2.1 && (lit || ud < 6.5)) {
        mv = Math.min(1, (ud - 1.9) / 1.6);
        const s = Math.min(ud - 1.9, 11 * mv * dt);
        u.x += (ux / ud) * s;
        u.z += (uz / ud) * s;
        uru.g.rotation.y = Math.atan2(ux, uz);
      } else if (!lit && ud >= 6.5 && (call -= dt) < 0)
        (call = 6), toast('ウル「う、うぱ……？ くらくて うごけないよ。ひかって！」');
      u.y = Math.max(MZY, ground(u.x, u.z, MZY + 0.6)) || MZY;
      if (u.y < MZY) u.y = MZY;
      spd = lerp(spd, mv, Math.min(1, dt * 8));
      uru.h.animate(dt, { speed: spd });
      if (open >= 1 && hyp(ex.x - p.x, ex.z - p.z) < 2.8) {
        warpTo(PA(CANAL[0], CANAL[1] + 9));
        Cam.pitch = 0.3;
        stepCam(0, 1);
        winMini();
        setTimeout(
          () =>
            !talk.on &&
            say(
              'でぐちの まえで',
              [
                'ピシッ……ガラガラッ！ 足もとの石が、くずれおちた！',
                'ウル「うわあああっ！」',
                '「きゅーーーっ！！」 わっかが、じぶんの しっぽに とびついて……ぱくっ！',
                'ちいさな からだが、まばゆい 光の輪になった。輪は くるくる まわって、ふたりを ふわりと 地上へ ひっぱりあげた。',
                'ウル「……わっか！ しっぽ、とどいたの！？ ぼくたちを、たすけて くれたの……？」',
                'ウル「……ぼく、もう くらいの こわくないや。だって、うぱと わっかが いるもん」',
              ],
              null,
            ),
          1500,
        );
      }
    },
  };
  return o;
}
const dropCol = (c) => {
  const l = HASH.get(hkey(c.x, c.z)),
    i = l ? l.indexOf(c) : -1;
  if (i >= 0) l.splice(i, 1);
};

// ---- 門の5つの石 ----
const STN = [3, 0, 4, 1, 2].map((n, i) => ({
  n,
  a: -0.95 + i * 0.475,
  c: ['#ff8fb5', '#4aa8f0', '#c8e4ff', '#e0a050', '#ffe27a'][n],
}));
const stnP = (i) => RU(GATE0[0] + Math.sin(STN[i].a) * 10.5, GATE0[1] + Math.cos(STN[i].a) * 10.5);
function stoneGame() {
  let i = 0;
  const on = STN.map(() => 0);
  let hold = 0,
    was = -1;
  return {
    txt: '',
    tgt: stnP(2),
    end() {
      TD.st.forEach((s) => (s.lit = TK('t1') ? 1 : 0));
    },
    step(dt) {
      let b = -1;
      STN.forEach((s, k) => {
        const p = stnP(k);
        if (P.light && hyp(p.x - P.pos.x, p.z - P.pos.z) < 2.9) b = k;
      });
      hold = b >= 0 && b == was && !on[b] ? hold + dt : 0;
      was = b;
      TD.st.forEach((s, k) => (s.lit = on[k] || (k == b ? Math.min(0.7, hold) : 0)));
      if (hold > 0.9) {
        hold = 0;
        if (STN[b].n == i) {
          on[b] = 1;
          note_(523 * 2 ** ([0, 4, 7, 11, 12][i] / 12), 0, 0.8, 0.2);
          puff(stnP(b).add(V3(0, 1.6, 0)), 30, [STN[b].c, '#fff'], { s: 3, vy: 4 });
          i++;
          if (i == 5) return winMini();
          toast(`${['島', '海', '空', '大地', '星'][i - 1]}の心が ともった！（${i} / 5）`);
        } else {
          on.fill(0);
          i = 0;
          Snd.play('no');
          toast('ひかりが きえてしまった……。点の数が 1つの石からだよ');
        }
      }
    },
  };
}

// ---- 市場の おてつだい ----
const GOODS6 = [
  ['さかな', () => fishGeo('aji').map((g) => g.scale(0.6, 0.6, 0.6)), 'x_aji'],
  ['花', () => bloomParts('gerbera', 1).map((g) => g.scale(3.4, 3.4, 3.4)), 'y_b_gerbera1'],
  ['かぼちゃ', () => cropIcon('kabocha').map((g) => g.scale(1.5, 1.5, 1.5)), 'y_c_kabocha'],
  ['ぶどう', () => cropIcon('budou').map((g) => g.scale(1.1, 1.1, 1.1)), 'y_c_budou'],
];
function marketGame() {
  let left = 100,
    n = 0,
    have6 = -1,
    held = null;
  const L = [],
    want = range(4).map(() => null),
    pile = GOODS6.map((q, i) => {
      const m = new T.Mesh((GOODS6[i].g ??= merge(q[1]())), propMat);
      m.position.copy(PA(-2.55 + i * 1.7, 82, 0.85));
      scene.add(m);
      L.push(m);
      return m;
    }),
    icon = range(4).map((i) => {
      const s = new T.Sprite(new T.SpriteMaterial({ transparent: true }));
      s.position.copy(PA(PASTF[i][1], PASTF[i][2], 3.6));
      s.scale.setScalar(1.7);
      s.visible = false;
      scene.add(s);
      L.push(s);
      return s;
    }),
    tex = GOODS6.map(([, , id]) => {
      const q = id.startsWith('x_') ? spr('x', id.slice(2)) : spr('y', id.slice(2));
      return picTex(192, 192, (g) => {
        ell(g, 96, 86, 88, 82, '#fffdf6');
        g.beginPath();
        g.moveTo(80, 160);
        g.lineTo(96, 188);
        g.lineTo(112, 160);
        g.fill();
        g.drawImage(q, 26, 14, 140, 140);
      });
    }),
    ask = () => {
      const e = range(4).filter((i) => want[i] == null);
      if (e.length < 3) return;
      const i = e[(Math.random() * e.length) | 0],
        k = (Math.random() * 4) | 0;
      want[i] = k;
      icon[i].material.map = tex[k];
      icon[i].material.needsUpdate = true;
      icon[i].visible = true;
    },
    drop = () => {
      if (held) scene.remove(held), (held = null);
      have6 = -1;
    };
  ask();
  ask();
  const o = {
    txt: '',
    tgt: PA(0, 82),
    end() {
      L.forEach((m) => scene.remove(m));
      drop();
    },
    near(c, D) {
      pile.forEach((m, i) =>
        c(D(m.position.x, m.position.y - 0.8, m.position.z) - 0.5, `${GOODS6[i][0]}を もつ`, () => {
          drop();
          have6 = i;
          held = new T.Mesh(GOODS6[i].g, propMat);
          scene.add(held);
          Snd.play('pearl');
        }),
      );
      if (have6 >= 0)
        range(4).forEach((i) => {
          const p = PA(PASTF[i][1], PASTF[i][2]);
          c(D(p.x, p.y, p.z) - 1.6, `${PASTF[i][0]}に わたす`, () => {
            if (want[i] != have6) return Snd.play('no'), toast('「うーん、いま ほしいのは それじゃないんだ」');
            want[i] = null;
            icon[i].visible = false;
            drop();
            n++;
            Snd.play('got');
            npcs['pf' + i].hop = 1;
            puff(V3(p.x, p.y + 2, p.z), 24, ['#ffe27a', '#ff9cc0', '#fff'], { s: 3, vy: 4 });
            toast(`「ありがとう！ たすかったよ！」（${n} / 6）`);
            if (n >= 6) return winMini();
            ask();
            ask();
          });
        });
    },
    step(dt, t) {
      left -= dt;
      o.txt = `${n}/6　のこり ${Math.ceil(left)}`;
      pile.forEach((m, i) => (m.rotation.y = t * 0.7 + i));
      if (held) held.position.set(P.pos.x, P.pos.y + 2.15 + Math.sin(t * 9) * 0.05, P.pos.z), (held.rotation.y = P.yaw);
      const i = want.findIndex((w) => w != null && w == have6);
      o.tgt = i >= 0 ? PA(PASTF[i][1], PASTF[i][2]) : PA(0, 82);
      if (left <= 0) {
        o.end();
        Snd.play('no');
        say('ウル', ['おしい！ お昼が おわっちゃった。', 'もういちど やってみよう！ にもつ置き場で 話しかけてね。'], null);
      }
    },
  };
  toast('にもつ置き場で 品物をもって、ほしがっている お店へ！');
  return o;
}

// ---- 木を植える ----
function plantGame() {
  let ph = 0,
    t0 = 0;
  const o = {
    txt: '',
    tgt: PA(...TREE0),
    end() {
      drawToki();
    },
    step(dt, t) {
      if (ph != 1) return;
      t0 += dt;
      const k = clamp(t0 / 3.4);
      TD.sap.visible = true;
      TD.sap.scale.setScalar(0.05 + (1 - (1 - k) ** 3) * 0.95 + Math.sin(k * 9) * 0.05 * (1 - k));
      P.dance = 1;
      uruDo = { st: 'dance' };
      if (Math.random() < dt * 14) puff(PA(TREE0[0], TREE0[1], 1.4), 2, [...TREES[S.past.tree][3], '#8fe8ff'], { s: 2, vy: 3 });
      if (k >= 1) {
        ph = 2;
        uruDo = null;
        winMini();
      }
    },
  };
  setTimeout(
    () =>
      say(
        'ウル',
        ['どの なえぎに する？ ……ずっと のこる木だから、よーく えらんでね。'],
        TREES.map(([n], i) => [
          n,
          () => {
            S.past.tree = i;
            drawToki(1);
            face(PA(...TREE0).x, TREE0[1]);
            Snd.play('win');
            toast('いっしょに 土をかけて、お水を あげて……');
            ph = 1;
          },
        ]),
      ),
    60,
  );
  return o;
}

// ---- 歯車 ---- ならべて、モーターの まわる力を 時計まで とどける
const GEAR = { S: 0.5, M: 0.75, L: 1 },
  GST = [
    { p: [[1.5, 0]], t: [3, 0] },
    {
      p: [
        [1.75, 0],
        [2.5, -1.3],
      ],
      t: [3.75, -1.3],
    },
    {
      p: [
        [0.804, 0.958],
        [2.213, 0.445],
        [3.554, 1.57],
      ],
      t: [4.853, 0.82],
      x: [[1.9, -1.35]],
    },
  ];
ASOBI.hagu = {
  n: '大時計の 歯車',
  how: ['下の歯車を えらんで、軸を タッチすると はまるよ。', '左の金色から、右の時計まで つなげよう！'],
  lim: 1e9,
  free: 1, // 時間も点もない
  init(a) {
    a.lv = 0;
    this.load(a);
  },
  load(a) {
    const q = GST[a.lv];
    a.pg = [...q.p, ...(q.x || [])].map(([x, y]) => ({ x, y, g: null }));
    a.sel = null;
    a.ok = 0;
    a.ang = 0;
  },
  tf(a) {
    const s = Math.min(a.W / 7.6, a.H / 6.6);
    return { s, X: a.W / 2 - (GST[a.lv].t[0] / 2) * s, Y: a.H * 0.42 };
  },
  list(a) {
    const q = GST[a.lv];
    return [{ x: 0, y: 0, g: 'M', m: 1 }, ...a.pg.filter((p) => p.g), { x: q.t[0], y: q.t[1], g: 'M', e: 1 }];
  },
  solve(a) {
    const L = this.list(a),
      v = new Map([[L[0], 1]]);
    for (const p of v.keys())
      for (const n of L)
        if (!v.has(n) && Math.abs(hyp(p.x - n.x, p.y - n.y) - GEAR[p.g] - GEAR[n.g]) < 0.07)
          v.set(n, (-v.get(p) * GEAR[p.g]) / GEAR[n.g]);
    return v;
  },
  tray: (a, i) => [a.W / 2 + (i - 1) * Math.min(a.W * 0.24, 170), a.H * 0.86],
  step(a, dt) {
    a.ang += dt * (a.ok ? 2.6 : 1.3);
    if (a.ok) {
      if ((a.ok -= dt) <= 0) {
        if (++a.lv >= GST.length) (a.lv = GST.length - 1), (a.fin = 1), endAsobi(1);
        else this.load(a);
      }
      return;
    }
    const { s, X, Y } = this.tf(a);
    for (const p of a.tap) {
      const i = range(3).find((i) => hyp(p.x - this.tray(a, i)[0], p.y - this.tray(a, i)[1]) < 62),
        g = 'SML'[i];
      if (g) {
        const u = a.pg.find((q) => q.g == g);
        if (u) u.g = null;
        a.sel = g;
        Snd.play('ui');
        continue;
      }
      const q = a.pg.map((q) => [hyp(p.x - X - q.x * s, p.y - Y + q.y * s), q]).sort((m, n) => m[0] - n[0])[0];
      if (q[0] > s * 0.75) continue;
      if (!a.sel) {
        if (q[1].g) (a.sel = q[1].g), (q[1].g = null), Snd.play('ui');
        continue;
      }
      const hit = this.list(a).some((n) => n !== q[1] && hyp(n.x - q[1].x, n.y - q[1].y) < GEAR[a.sel] + GEAR[n.g] - 0.07);
      if (hit) {
        Snd.play('no');
        pop2(a, p.x, p.y, '大きすぎる！', '#ff8a9a');
        continue;
      }
      const old = q[1].g;
      q[1].g = a.sel;
      a.sel = old;
      Snd.play('got');
      const v = this.solve(a);
      if ([...v.keys()].some((n) => n.e)) {
        a.ok = 1.9;
        Snd.play('win');
        pop2(a, a.W / 2, a.H * 0.2, a.lv < 2 ? 'つながった！' : '大時計が うごいた！');
      }
    }
  },
  draw(a, g, W, H, t) {
    sky2(g, W, H, '#5a4632', '#8a6a48');
    for (let i = 0; i < 9; i++)
      gear2(
        g,
        ((i * 0.37 + 0.06) % 1) * W,
        ((i * 0.23 + 0.1) % 0.8) * H,
        40 + (i % 3) * 34,
        '#00000018',
        t * (i % 2 ? 0.2 : -0.2),
      );
    const { s, X, Y } = this.tf(a),
      v = this.solve(a);
    for (const p of a.pg) {
      ell(g, X + p.x * s, Y - p.y * s, s * 0.17, s * 0.17, '#3a2a1c');
      ell(g, X + p.x * s, Y - p.y * s, s * 0.1, s * 0.1, a.sel && !p.g ? (Math.sin(t * 6) > 0 ? '#ffe27a' : '#fff') : '#c8a878');
    }
    for (const n of this.list(a)) {
      const w = v.get(n) || 0;
      n.a0 = 0;
      gear2(
        g,
        X + n.x * s,
        Y - n.y * s,
        GEAR[n.g] * s,
        n.m ? '#ffc83a' : n.e ? '#5fc4e8' : { S: '#ff8f9a', M: '#8fd08a', L: '#b89af0' }[n.g],
        a.ang * w,
        w ? 1 : 0.75,
      );
      if (n.e) {
        const x = X + n.x * s,
          y = Y - n.y * s;
        ell(g, x, y, s * 0.42, s * 0.42, '#fffdf4');
        g.strokeStyle = '#3a2a1c';
        g.lineWidth = 5;
        g.lineCap = 'round';
        for (const [l, q] of [
          [0.32, a.ok ? t * 5 : 0.4],
          [0.2, a.ok ? t * 0.8 : 2.2],
        ]) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + Math.sin(q) * l * s, y - Math.cos(q) * l * s);
          g.stroke();
        }
      }
      if (n.m) star2(g, X, Y, s * 0.26, '#fff6c0', 0);
    }
    rbox(g, W / 2 - Math.min(W * 0.46, 310), H * 0.86 - 72, Math.min(W * 0.92, 620), 144, 30, '#00000044');
    range(3).forEach((i) => {
      const k = 'SML'[i],
        [x, y] = this.tray(a, i),
        u = a.pg.some((p) => p.g == k);
      if (a.sel == k) ell(g, x, y, 66, 66, '#ffe27a66');
      g.globalAlpha = u ? 0.25 : 1;
      gear2(g, x, y, 26 + i * 13, ['#ff8f9a', '#8fd08a', '#b89af0'][i], a.sel == k ? t * 2 : 0);
      g.globalAlpha = 1;
    });
    txt(g, `${a.lv + 1} / 3`, 24, 34, 28, '#ffe27a', '#3a2a1c', 'left');
  },
  res: () => '',
  pay: () => 0,
};
function gear2(g, x, y, r, c, a = 0, al = 1) {
  const n = Math.max(8, Math.round(r / 7));
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.globalAlpha *= al;
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < n * 4; i++) {
    const q = i % 4 < 2 ? r * 1.07 : r * 0.9,
      b = ((i + 0.5) / (n * 4)) * TAU;
    g.lineTo(Math.cos(b) * q, Math.sin(b) * q);
  }
  g.fill();
  if (al == 1 || al > 0.5) {
    ell(g, 0, 0, r * 0.66, r * 0.66, '#ffffff30');
    for (let i = 0; i < 4; i++)
      ell(g, Math.cos(i * 1.571) * r * 0.42, Math.sin(i * 1.571) * r * 0.42, r * 0.15, r * 0.15, '#00000030');
    ell(g, 0, 0, r * 0.16, r * 0.16, '#00000055');
  }
  g.restore();
}

// ---- タイムカプセル ----
MORE.capsule = (b) => {
  let sel = S.past.bond;
  b.innerHTML = `<h2>千年あとの きみへ</h2><p>ウルに、ひとこと 手紙を書こう。千年あとで、ふたりで 読めるように。</p><div class="row"><input id="capmsg" type="text" maxlength="24" autocomplete="off" placeholder="24文字まで" value="${esc(S.past.msg)}" aria-label="ウルへの手紙"></div><div class="slots">${['ずっと ともだちだよ', 'また あそぼうね', 'わすれないよ', 'だいすき！'].map((t) => `<button data-t="${t}">${t}</button>`).join('')}</div><h2>おそろいで もつもの</h2><div class="slots">${BONDS.map(([n], i) => `<button data-n="${i}" aria-pressed="${i == sel}">${n}</button>`).join('')}</div><p>1つは うぱが、もう1つは ウルが 持っていきます。</p><button class="btn" id="tcok">カプセルに 入れる</button>`;
  const m = $('#capmsg');
  m.onblur = () => scrollTo(0, 0);
  for (const e of b.querySelectorAll('[data-t]')) e.onclick = () => ((m.value = e.dataset.t), Snd.play('ui'));
  for (const e of b.querySelectorAll('[data-n]'))
    e.onclick = () => {
      sel = +e.dataset.n;
      Snd.play('ui');
      for (const q of b.querySelectorAll('[data-n]')) q.setAttribute('aria-pressed', q == e);
    };
  $('#tcok').onclick = () => {
    S.past.msg = cleanName(m.value, 24) || 'ずっと ともだちだよ';
    S.past.bond = sel;
    closePanel();
    giveItem('t6_bond');
    S.eq.face = 't6_bond';
    thumbC.t6_bond = null;
    delete thumbC.t6_bond;
    hero.equip('face', null);
    wearAll();
    S.mini.t7 = 1;
    drawToki();
    P.dance = 3;
    Snd.play('win');
    puff(PA(TREE0[0] + 3, TREE0[1] + 6, 1), 40, ['#ffe27a', '#8fe8ff', '#fff'], { s: 4, vy: 5 });
    toast(`「${BONDS[sel][0]}」を はんぶんこ した！`);
    hud();
    save(1);
  };
};

// ---- お別れ ---- ロケットが のぼり、まどの光が 3かい またたく
let byeR = null;
function capt(m) {
  // まん中の下に出す 字まく
  let e = $('#cap6');
  if (!e) (e = document.createElement('div')), (e.id = 'cap6'), document.body.append(e);
  e.textContent = m || '';
  e.classList.toggle('on', !!m);
}
function startBye() {
  if (P.ride) return;
  mountOff(1);
  byeR ??= new T.Mesh(merge(rocketP()), propMat);
  const a = PA(...SILO, 0.9);
  byeR.position.copy(a);
  byeR.rotation.set(0, 0, 0);
  byeR.scale.setScalar(1.25);
  scene.add(byeR);
  const w = new T.Sprite(
    new T.SpriteMaterial({
      map: picTex(128, 128, (g) => {
        const q = g.createRadialGradient(64, 64, 0, 64, 64, 60);
        q.addColorStop(0, '#fffdf0');
        q.addColorStop(0.16, '#fff0a0');
        q.addColorStop(0.4, '#ffd86a44');
        q.addColorStop(1, '#ffd86a00');
        g.fillStyle = q;
        g.fillRect(0, 0, 128, 128);
        ell(g, 64, 64, 58, 3, '#fffbe0aa');
        ell(g, 64, 64, 3, 58, '#fffbe0aa');
      }),
      blending: T.AdditiveBlending,
      fog: false,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  scene.add(w);
  P.ride = { tw: stepBye, from: P.pos.clone(), t: 0, a, w, bye: 1 };
  if (P.light) light();
  $('#hud').hidden = true;
  S.mini.t8 = 1; // 旅立ち
  P.pos.copy(PA(-43, -72));
  P.yaw = Math.atan2(a.x - P.pos.x, a.z - P.pos.z);
  Cam.zoom = 0;
  petSnap();
  uruDo = { st: 'follow' };
  uru.g.position.copy(PA(-46, -78));
  save(1);
}
const BYE = [
  [0.3, 'ウル「じゃあね、うぱ。……また、ね」'],
  [4.4, ''],
  [7.6, 'ちいさな まどから、ウルが 手をふっている。'],
  [11.4, 'うぱは、いっしょうけんめい 光った。'],
  [15.4, ''],
  [16.2, '……空のうえで、ちいさな光が 3かい、またたいた。'],
  [21.6, ''],
];
function stepBye(dt, t) {
  const r = P.ride,
    p = byeR.position,
    dx = Math.sin(P.yaw),
    dz = Math.cos(P.yaw),
    e = Math.max(0, r.t - 6.4),
    k = e ** 2.1 * 0.42,
    sh = r.t > 4.6 && r.t < 7.4 ? Math.sin(r.t * 55) * 0.05 : 0;
  r.t += dt;
  S.time = lerp(S.time, 0.68, Math.min(1, dt * 0.5));
  // ロケットは、とおくの空へ のぼって 小さくなる
  p.set(r.a.x + dx * k * 1.15 + sh, r.a.y + k, r.a.z + dz * k * 1.15);
  byeR.rotation.set(dz * Math.min(0.55, e * 0.07), 0, -dx * Math.min(0.55, e * 0.07));
  P.vel.set(0, 0, 0);
  P.ground = true;
  P.swim = P.glide = false;
  P.biome = 'past';
  bubble.visible = false;
  // ウルは ロケットまで歩いて、ふりかえって のりこむ
  const u = uru.g.position,
    ux = r.a.x + 1.4 - u.x,
    uz = r.a.z + 3.4 - u.z,
    ud = hyp(ux, uz),
    walk = r.t > 1.2 && ud > 0.3;
  if (walk) (u.x += (ux / ud) * dt * 5), (u.z += (uz / ud) * dt * 5);
  u.y = height(u.x, u.z);
  uru.g.rotation.y = walk ? Math.atan2(ux, uz) : Math.atan2(P.pos.x - u.x, P.pos.z - u.z);
  uru.h.animate(dt, { speed: walk ? 0.6 : 0, dance: !walk && r.t > 2.4 });
  if (r.t > 4.5) uruDo.hide = 1;
  if (!P.light && r.t > 11.2) light(), Snd.play('win');
  hero.g.position.copy(P.pos);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: 0, light: P.light, dance: false });
  lamp.position.set(P.pos.x, P.pos.y + 2, P.pos.z);
  lamp.intensity = lerp(lamp.intensity, P.light ? 13 + Math.sin(t * 3) * 4 : 0, 0.1);
  if (r.t > 5 && e < 9 && Math.random() < dt * 40)
    puff(V3(p.x, p.y - 0.6, p.z), 4, ['#ffb347', '#fff0b8', '#ffffff', '#ff7a5a'], {
      s: 3 + e * 0.5,
      vy: -3,
      g: 0,
      sz: 0.65 + e * 0.1,
      l: 1.4,
    });
  if (!r.s && r.t > 4.6) (r.s = 1), Snd.note(60, 0, 5, 0.16, 'sawtooth', 190);
  const c = BYE.findLast?.((q) => r.t > q[0]) || [...BYE].reverse().find((q) => r.t > q[0]);
  if (c && c != r.c) (r.c = c), capt(c[1]);
  const b = r.t - 16.4;
  r.w.position.set(p.x - dx * 3, p.y + 5 * Math.min(1, 9 / (k + 1)), p.z - dz * 3);
  r.w.material.opacity = b > 0 && b < 4.5 ? Math.max(0, Math.sin((b / 1.5) * TAU - 1.57)) : 0;
  r.w.scale.setScalar(p.distanceTo(P.pos) * 0.055 * (1 + r.w.material.opacity));
  [0, 1.5, 3].forEach((q, i) => b > q + 0.4 && (r.k || 0) == i && ((r.k = i + 1), note_([784, 988, 1175][i], 0, 1.6, 0.14)));
  fade(sstep(22, 24.2, r.t));
  if (r.t > 24.6) {
    scene.remove(r.w, byeR);
    uruDo = null;
    P.ride = null;
    P.pos.copy(RU(GATE0[0], GATE0[1] + 6));
    P.yaw = -2;
    Cam.yaw = 1.1;
    Cam.pitch = 0.25;
    $('#hud').hidden = false;
    capt();
    fade(0);
    if (P.light) light();
    S.time = 0.2;
    if (!DG.ruin) buildDim('ruin');
    drawToki(1);
    petSnap();
    if (P2.on) p2snap();
    stepCam(0, 1);
    hud();
    save(1);
    setTimeout(() => toast('現代の いせきに もどってきた。……石の番人ゴンが、こちらを 見ている'), 900);
  }
}
// うぱの うしろから、ロケットを 目で追う
function byeCam() {
  const r = P.ride,
    p = P.pos,
    y = P.yaw,
    q = sstep(6, 10.5, r.t),
    d = VW < VH ? 12.5 : 9.5,
    a = y + Math.PI + 0.24;
  cam.position.set(p.x + Math.sin(a) * d, p.y + lerp(2.6, 1.5, q), p.z + Math.cos(a) * d);
  const g = height(cam.position.x, cam.position.z) + 0.5;
  if (cam.position.y < g) cam.position.y = g;
  const f = lerp(16, 30, q);
  cam.lookAt(p.x + Math.sin(y) * f, cam.position.y + lerp(2.2, f * (VW < VH ? 0.52 : 0.38) + 2, q), p.z + Math.cos(y) * f);
}

// ---- 千年ごしの てがみ ---- 足あとを ひかりで たどり、ふたりの木へ
const STEPS = range(8).map((i) => {
    const u = (i + 0.7) / 8.4,
      a = lerp(Math.atan2(GATE0[1], GATE0[0]), Math.atan2(TREE0[1], TREE0[0]) + TAU, 0),
      b = Math.atan2(TREE0[1], TREE0[0]) + (TREE0[1] < 0 ? TAU : 0),
      q = lerp(a, b, u),
      r = lerp(hyp(...GATE0), hyp(...TREE0), u) - Math.sin(u * Math.PI) * 7;
    return [Math.cos(q) * r, Math.sin(q) * r];
  }),
  MEMO = [
    '「わっ！？ 門から ぼくが 出てきた！？」',
    '「お昼の市場は、いちばん にぎやかなんだ！」',
    '「木は、きみが えらんで！」',
    '「手、つないでて いい？」',
    '「くらいの、もう こわくないや」',
    '「ゴンが、きみを 待っててくれるよ」',
    '「ぜったいだよ。やくそく」',
    '「ひかってて。見つけられるから」',
  ];
function letterGame() {
  let i = 0,
    hold = 0,
    done = 0;
  const g = new T.Group(),
    ms = STEPS.map(([x, z], k) => {
      const m = new T.Mesh(
        merge(
          [0, 1].flatMap((q) => [
            part(sph(0.26, 12, 8), { c: '#ffd98a', k: 1.5, p: [(q - 0.5) * 0.9, 0.06, (q - 0.5) * 1.3], s: [0.85, 0.16, 1.15] }),
            ...range(3).map((j) =>
              part(sph(0.1, 8, 6), {
                c: '#ffd98a',
                k: 1.5,
                p: [(q - 0.5) * 0.9 + (j - 1) * 0.17, 0.06, (q - 0.5) * 1.3 + 0.34],
                s: [1, 0.35, 1.2],
              }),
            ),
          ]),
        ),
        new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false }),
      );
      m.position.copy(RU(x, z, 0.12));
      const [nx, nz] = STEPS[k + 1] || TREE0;
      m.rotation.y = Math.atan2(nx - x, nz - z);
      m.scale.setScalar(1.35);
      g.add(m);
      return m;
    }),
    foot = RU(TREE0[0] + 4.4, TREE0[1] + 4.4);
  scene.add(g);
  const o = {
    txt: '',
    tgt: null,
    end() {
      scene.remove(g);
      drawToki(1);
    },
    step(dt, t) {
      o.tgt = i < 8 ? ms[i].position : foot;
      ms.forEach(
        (m, k) =>
          (m.material.opacity = lerp(
            m.material.opacity,
            k < i ? 0.75 : P.light && m.position.distanceTo(P.pos) < 13 ? 0.95 : 0,
            Math.min(1, dt * 3),
          )),
      );
      if (i < 8) {
        if (P.light && ms[i].position.distanceTo(P.pos) < 3) {
          note_([523, 587, 659, 784, 880, 1047, 1175, 1319][i], 0, 1.1, 0.13);
          puff(ms[i].position, 16, ['#ffe27a', '#fff'], { s: 1.4, vy: 2.4, g: 0.6, l: 1.6 });
          toast(MEMO[i]);
          i++;
        }
        return;
      }
      if (done) return;
      const near_ = hyp(foot.x - P.pos.x, foot.z - P.pos.z) < 7;
      if (near_ && !o.tip)
        (o.tip = 1),
          toast(P.light ? '木の みきが、かすかに 光っている……' : '木の みきに、なにか ありそう。ひかりで てらしてみよう');
      hold = near_ && P.light ? hold + dt : 0;
      TD.carve && (TD.carve.material.opacity = Math.max(TD.carve.material.opacity, clamp(hold / 2.2)));
      if (hold > 2.6) {
        done = 1;
        face(RU(...TREE0).x, TREE0[1]);
        Snd.play('bell');
        TD.cap && (TD.cap.visible = true);
        puff(foot, 50, ['#ffe27a', '#fff', TREES[S.past.tree][3][0]], { s: 4, vy: 5 });
        setTimeout(
          () =>
            say(
              '木のねもとの カプセル',
              [
                'みきに、ふたりの うぱの絵が うかびあがった。……ねもとで、なにかが 光っている。',
                'あの夜、ウルと うめた タイムカプセルだ！',
              ],
              () => readLetter(() => winMini()),
            ),
          900,
        );
      }
    },
  };
  toast('「ひかり」で てらして、金色の足あとを さがそう');
  return o;
}
function readLetter(f) {
  const n = BONDS[S.past.bond][0].replace('おそろいの ', '');
  say(
    'ウルの てがみ',
    [
      'うぱへ。',
      'よんでいるって ことは、千年、たったんだね。……ほんとうに、来てくれたんだ。',
      `『${S.past.msg || 'ずっと ともだちだよ'}』。きみの手紙、がまんできなくて、ロケットの中で よんじゃった。……ずるいよ。なみだが、とまらなくなったじゃないか。`,
      'ぼくらは、あたらしい星に ついたよ。夜になると、ぼくは そっちの空を見て、ひかるんだ。きみが 見つけてくれるように。',
      `おそろいの ${n}、ずっと つけてる。おじいちゃんに なっても、つけてるからね。`,
      '木は、大きくなった？ ひかげで、ひるね してる？ ……ぼくたちが 植えたんだよ。',
      'この手紙は、流れ星に のせて、ゴンに とどけてもらうね。',
      'うぱ。くらいところで、てらしてくれて ありがとう。　きみの ともだち、ウルより。',
    ],
    f,
  );
}

// ---- 進みぐあいで 出たり消えたりするもの ----
function drawToki(force) {
  const k = dimOf(P.pos.x);
  if (TD.st == null && DG.ruin) buildTokiRuin();
  if (TD.sap == null && DG.past) buildTokiPast();
  if (TD.sap) {
    const key = S.past.tree;
    if (TD.sapK !== key) TD.sap.geometry.dispose(), (TD.sap.geometry = merge(TP.sap(key))), (TD.sapK = key);
    TD.sap.visible = TK('t4') || (G.mini?.id == 't4' && !!force);
    TD.hand.visible = st('t4') == 2 || TK('t7');
    TD.gon.visible = !!st('t7');
    TD.box.visible = TK('t7');
    TD.rk.visible = !gone();
  }
  if (TD.st) {
    const on = gone();
    if (on && (TD.bigK !== S.past.tree || force)) growBig();
    if (TD.big) TD.big.visible = on;
    TD.now.visible = on;
    TD.carve.material.opacity = TK('t9') ? 1 : G.mini?.id == 't9' ? TD.carve.material.opacity : 0;
    TD.cap.visible = TK('t9');
    TD.por.visible = TK('t1');
    TD.st.forEach((s) => !G.mini && (s.lit = TK('t1') ? 1 : 0));
  }
}
function portal(k) {
  const g = new T.Group(),
    o = k == 'ruin',
    ring_ = new T.Mesh(
      merge([
        part(tor(4.2, 0.62, 12, 44), { c: o ? '#8f8a76' : '#e8d8a8', t: o ? '#b8b898' : '#fff6dc', p: [0, 4.4, 0] }),
        ...range(12).map((i) =>
          part(sph(0.32, 10, 8), {
            c: ['#ff8fb5', '#4aa8f0', '#c8e4ff', '#e0a050', '#ffe27a'][i % 5],
            k: 1.25,
            p: [Math.cos(i * 0.5236) * 4.2, 4.4 + Math.sin(i * 0.5236) * 4.2, 0.6],
          }),
        ),
        ...LR((s) => part(box(2, 1.5, 2.4), { c: o ? '#8f8a76' : '#d8c8a0', p: [s * 3, 0.6, 0] })),
      ]),
      propMat,
    ),
    por = new T.Mesh(
      new T.CircleGeometry(3.7, 40),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { t: U.time },
        vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float t;void main(){float r=length(u),a=atan(u.y,u.x);float s=.5+.5*sin(a*3.+r*9.-t*2.2),q=.5+.5*sin(a*5.-r*13.+t*1.4);vec3 c=mix(vec3(.35,.75,1.),vec3(1.,.72,.86),s);c=mix(c,vec3(1.,.95,.7),q*.45);gl_FragColor=vec4(c*(1.05-r*.25),smoothstep(1.,.82,r)*(.55+.35*s));}',
      }),
    );
  ring_.castShadow = true;
  por.position.y = 4.4;
  g.add(ring_, por);
  g.position.copy(o ? RU(...GATE0) : PA(...GATE0));
  g.rotation.y = 0;
  DG[k].add(g);
  g.position.x -= DIM[k].x;
  LR((s) => addCollider(DIM[k].x + GATE0[0] + s * 4.3, GATE0[1], 1.1));
  return por;
}
const local = (k, m, x, z, dy = 0, ry = 0) => {
  m.position.set(x, dimH(DIM[k].x + x, z) + dy, z);
  m.rotation.y = ry;
  DG[k].add(m);
  return m;
};
const M3 = (L, cast = 1) => {
  const m = new T.Mesh(merge(L), propMat);
  m.castShadow = !!cast;
  return m;
};
function hands(k) {
  // 時計のはり
  return [1.05, 0.7].map((l, i) => {
    const m = new T.Mesh(part(box(0.13 + i * 0.05, l, 0.06), { c: '#3a2a1c', p: [0, l / 2, 0] }), propMat);
    m.position.set(CLK0[0], dimH(DIM[k].x + CLK0[0], CLK0[1]) + 7.3, CLK0[1] + 2.1 + i * 0.03);
    DG[k].add(m);
    return m;
  });
}
function buildTokiRuin() {
  TD.por = portal('ruin');
  TD.st = STN.map((s, i) => {
    const [x, z] = [GATE0[0] + Math.sin(s.a) * 10.5, GATE0[1] + Math.cos(s.a) * 10.5],
      m = local(
        'ruin',
        M3([
          part(cyl(0.7, 0.95, 1.5, 7), { c: '#8f8a76', t: '#b8b498', p: [0, 0.7, 0] }),
          part(new T.DodecahedronGeometry(0.62), { c: '#6a6a72', t: '#8a8a94', p: [0, 1.85, 0] }),
        ]),
        x,
        z,
      ),
      gl = local(
        'ruin',
        new T.Mesh(new T.DodecahedronGeometry(0.76), new T.MeshBasicMaterial({ color: s.c, transparent: true, opacity: 0 })),
        x,
        z,
        1.85,
      ),
      d = local(
        'ruin',
        new T.Mesh(
          merge(range(s.n + 1).map((j) => part(sph(0.15, 10, 8), { c: '#fff6c0', k: 1.6, p: [(j - s.n / 2) * 0.42, 2.95, 0] }))),
          new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false }),
        ),
        x,
        z,
      );
    addCollider(DIM.ruin.x + x, z, 0.85);
    return { m, gl, d, lit: 0 };
  });
  // いまに のこったもの: 時計、手がた、壁画、カプセル
  const now = (TD.now = new T.Group());
  DG.ruin.add(now);
  const put2 = (m, x, z, dy = 0, ry = 0) => (local('ruin', m, x, z, dy, ry), now.add(m), m);
  put2(M3(TP.clock(1)), ...CLK0);
  TD.hr = hands('ruin');
  // ゴンが きざんだ 石碑
  put2(
    M3([
      part(box(2.5, 0.36, 1.1), { c: '#8a8a78', t: '#a8b090', p: [0, 0.18, 0] }),
      part(box(2, 2.1, 0.42), { c: '#a89a7c', t: '#cbbd9a', p: [0, 1.3, 0], r: [-0.08, 0, 0] }),
      ...range(5).map((i) =>
        part(box(i == 4 ? 0.8 : 1.5, 0.09, 0.05), { c: '#5a4e3a', p: [i == 4 ? -0.35 : 0, 2 - i * 0.3, 0.27 - i * 0.024] }),
      ),
    ]),
    CLK0[0] + 4.4,
    CLK0[1] + 3.6,
    0,
    -0.35,
  );
  now.add(...TD.hr);
  put2(M3(TP.hand(1)), TREE0[0] + 9.4, TREE0[1] + 0.5, 0, 1.15);
  const mu = put2(new T.Mesh(new T.PlaneGeometry(8, 4), new T.MeshStandardMaterial({ roughness: 1 })), 13.08, 23.4, 3, 0.2);
  TD.mur = mu;
  put2(
    M3([
      part(box(8.7, 4.8, 0.7), { c: '#a89a7c', t: '#cbbd9a', p: [0, 2.6, 0] }),
      ...LR((s) => part(cyl(0.5, 0.6, 5.6, 10), { c: '#b8a888', p: [s * 4.5, 2.8, 0] })),
    ]),
    13,
    23,
    0,
    0.2,
  );
  TD.cap = local(
    'ruin',
    M3([
      part(cyl(0.6, 0.6, 1, 18), { c: '#d8a83a', t: '#ffe39a', p: [0, 0.5, 0] }),
      part(sph(0.6, 18, 10), { c: '#ffd34d', p: [0, 1, 0], s: [1, 0.6, 1] }),
      part(tor(0.62, 0.08, 7, 24), { c: '#8a5a3a', p: [0, 0.62, 0], r: [Math.PI / 2, 0, 0] }),
    ]),
    TREE0[0] + 3.6,
    TREE0[1] + 5.2,
  );
  TD.carve = local(
    'ruin',
    new T.Mesh(
      new T.PlaneGeometry(4, 4),
      new T.MeshBasicMaterial({ map: carveTex(), transparent: true, opacity: 0, depthWrite: false, fog: false }),
    ),
    TREE0[0] + 2.52,
    TREE0[1] + 2.52,
    4.3,
    0.785,
  );
}
function growBig() {
  if (TD.big) DG.ruin.remove(TD.big), TD.big.traverse((o) => o.geometry?.dispose());
  const g = (TD.big = new T.Group()),
    k = S.past.tree;
  TD.bigK = k;
  const m = M3(TP.big(k)),
    ray = new T.Mesh(
      new T.CylinderGeometry(6, 17, 46, 28, 1, true).translate(0, 23, 0),
      new T.MeshBasicMaterial({
        color: '#fff2c8',
        transparent: true,
        opacity: 0.06,
        side: T.DoubleSide,
        depthWrite: false,
        fog: false,
      }),
    );
  g.add(m, ray);
  local('ruin', g, ...TREE0);
  if (!TD.bigC)
    [-2.6, 0, 2.6].forEach((q) => addCollider(DIM.ruin.x + 13 + q, 23 - q * 0.2, 1.4, dimH(DIM.ruin.x + 13, 23) + 5.6));
  if (!TD.bigC) TD.bigC = addCollider(DIM.ruin.x + TREE0[0], TREE0[1], 3.7);
  TD.mur.material.map = muralTex();
  TD.mur.material.needsUpdate = true;
}
function buildTokiPast() {
  portal('past');
  TD.sapK = S.past.tree;
  TD.sap = local('past', M3(TP.sap(S.past.tree)), ...TREE0);
  TD.hand = local('past', M3(TP.hand(0)), TREE0[0] + 9.4, TREE0[1] + 0.5, 0, 1.15);
  TD.gon = local('past', M3(TP.gon0()), TREE0[0] + 1.5, TREE0[1] + 10.5, 0, 0.3);
  TD.box = local(
    'past',
    M3([
      part(sph(0.9, 14, 8), { c: '#8a6a4a', t: '#b8946a', p: [0, 0, 0], s: [1, 0.35, 1] }),
      part(cyl(0.05, 0.05, 1.1, 6), { c: '#8a5a3a', p: [0, 0.5, 0] }),
      part(star(0.3, 0.08), { c: '#ffd34d', p: [0, 1.1, 0] }),
    ]),
    TREE0[0] + 3.6,
    TREE0[1] + 5.2,
  );
  TD.rk = local('past', M3(rocketP().map((q) => q.scale(1.25, 1.25, 1.25))), ...SILO, 0.9);
  TD.hp = hands('past');
}

// ---- 門を くぐる ----
function warpTime(to) {
  if (P.ride || G.mini) return;
  mountOff(1);
  P.ride = { tw: stepWarp6, from: P.pos.clone(), to, t: 0 };
  $('#hud').hidden = true;
  Snd.play('bell');
  toast(to == 'past' ? '時を、さかのぼる……' : '現代へ、もどる……');
}
function stepWarp6(dt, t) {
  const r = P.ride,
    k = r.to == 'past' ? PA : RU;
  r.t += dt;
  if (r.t < 1.5) {
    const g = (r.to == 'past' ? RU : PA)(...GATE0);
    P.pos.lerp(V3(g.x, g.y + 2 * clamp(r.t), g.z), Math.min(1, dt * 3));
    P.yaw += dt * r.t * 9;
    fade(sstep(0.7, 1.4, r.t));
    if (Math.random() < dt * 30) puff(P.pos, 2, ['#8fd8ff', '#ffb8dc', '#fff3b0'], { s: 2, vy: 2, g: 0 });
  } else if (!r.m) {
    r.m = 1;
    if (!DG[r.to]) buildDim(r.to);
    drawToki(1);
    P.pos.copy(k(GATE0[0], GATE0[1] + 5));
    P.yaw = -2;
    Cam.yaw = 1.1;
    Cam.pitch = 0.25;
    stepCam(0, 1);
  } else fade(1 - sstep(1.6, 2.6, r.t));
  hero.g.position.copy(P.pos);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: 0, glide: r.t < 1.5, air: r.t < 1.5, vy: 0 });
  P.vel.set(0, 0, 0);
  P.biome = biomeAt(P.pos.x, P.pos.z);
  bubble.visible = false;
  if (r.t > 2.7) {
    P.ride = null;
    fade(0);
    $('#hud').hidden = false;
    S.way[TWAY + (r.to == 'past' ? 1 : 0)] = 1;
    petSnap();
    if (P2.on) p2snap();
    toast(
      r.to == 'past'
        ? gone()
          ? 'みんなが 旅立ったあとの、しずかな 都だ……'
          : 'うわあ……！ ここが 千年まえの 都！'
        : '現代の いせきに もどってきた',
    );
    if (r.to != 'past' && gone() && !TK('t9')) toast('……あの 大きな木は、もしかして');
    save(1);
  }
}
const TWAY = WAYS.length - 2;
// 大時計が うごいた日: ずっと つづいていた 地ひびきが、さいしょの鐘で ふっと やむ
function clockScene() {
  if (G.sky6 || dimOf(P.pos.x) != 'past') return;
  const c = PA(CLK0[0], CLK0[1]);
  let sh = 1,
    amp = 0;
  const bong = (n) => [98, 147, 196, 294].forEach((f, i) => note_(f, n * 1.5 + i * 0.02, 2.6, 0.13 - i * 0.02));
  scene7(
    [
      [0.1, () => (Snd.note(34, 0, 3.6, 0.22, 'sawtooth', 26), capt('ゴゴゴゴ……。いつもの 地ひびきだ'))],
      [3.4, () => (bong(0), bong(1), bong(2), capt('ゴーン……。大時計が、はじめての 鐘を ならした'))],
      [4.6, () => (sh = 0)],
      [6.8, () => capt('……あれ？ ゆれが、ふっと やんだ')],
      [9.8, () => 0],
    ],
    (t, dt) => {
      amp += (sh * Math.min(1, t * 1.5) - amp) * Math.min(1, dt * 3);
      const a = 0.5 - t * 0.035,
        R = 21 * (VW < VH ? 1.35 : 1),
        q = amp * 0.17;
      cam.position.set(c.x + Math.sin(a) * R + Math.sin(t * 57) * q, c.y + 4.6 + Math.cos(t * 49) * q, c.z + Math.cos(a) * R);
      cam.lookAt(c.x + Math.sin(t * 43) * q * 0.5, c.y + 5.6, c.z);
      if (Math.random() < amp * dt * 26) {
        const b = Math.random() * TAU,
          r = 3.6 + Math.random() * 8,
          x = c.x + Math.cos(b) * r,
          z = c.z + Math.sin(b) * r;
        puff(V3(x, height(x, z) + 0.2, z), 2, ['#d8c8a0', '#c8b48a', '#fff4d8'], { s: 1, vy: 1.4, g: 1, l: 0.9, sz: 0.4 });
      }
    },
    () => (hud(), toast('ババさまに ほうこくしよう')),
  );
}
Object.assign(MG, {
  t1: { label: '5つの石を ともす', at: () => RU(GATE0[0], GATE0[1] + 7), go: stoneGame, r: 40, once: 1 },
  t3: { label: '市場の おてつだいを はじめる', at: () => PA(0, 76), go: marketGame, r: 60 },
  t4: { label: 'いっしょに 木を植える', at: () => PA(TREE0[0], TREE0[1] + 2.4), go: plantGame, r: 40, once: 1 },
  t5: { label: '水路に 入る', at: () => PA(CANAL[0], CANAL[1] + 4), go: canalGame, r: 1e9 },
  t6: {
    label: '歯車を つなぐ',
    at: () => PA(CLK0[0], CLK0[1] + 5.4),
    r: 40,
    go() {
      setTimeout(
        () =>
          startAsobi('hagu', {
            done: (a) =>
              a.fin && ((G.mini = { id: 't6', end: () => ((G.mini = null), hud()) }), winMini(), setTimeout(clockScene, 500)),
          }),
        60,
      );
      return { txt: '', tgt: null, step: () => !ag && G.mini?.end(), end() {} };
    },
  },
  t7: {
    label: 'タイムカプセルを 作る',
    at: () => PA(TREE0[0] + 3.6, TREE0[1] + 6.5),
    r: 40,
    once: 1,
    go() {
      setTimeout(() => (G.mini?.end(), openPanel('capsule')), 60);
      return { txt: '', tgt: null, step() {}, end() {} };
    },
  },
  t9: {
    label: 'ウルの足あとを たどる',
    at: () => (G.mini?.id == 't9' && G.mini.tgt) || RU(GATE0[0], GATE0[1] + 7),
    go: letterGame,
    r: 1e9,
    once: 1,
  },
});
const STELE = [
  '足もとの 石碑に、ゴンの字が きざまれている。',
  '『都ハ、ユックリ ユックリ、地ノ底ヘ オリタ。カベモ 木モ、コワレズニ』',
  '『時計ノ 鐘ガ、大地ノ ユレヲ ナダメテ クレタカラ。底ニ ツイタ日、シズムノハ 止マッタ』',
  '『ダカラ、上ノ 島ハ、イマモ 海ノ上ニ アル』',
];
function tokiNear(c, D) {
  if (P.room || G.mini) return;
  const k = dimOf(P.pos.x);
  if ((k == 'ruin' && TK('t1')) || k == 'past') {
    const g = (k == 'past' ? PA : RU)(...GATE0);
    c(D(g.x, g.y, g.z + 1.4) - 0.6, '時の門を くぐる', () => warpTime(k == 'past' ? 'ruin' : 'past'));
  }
  if (k == 'ruin' && gone()) {
    const m = RU(13.4, 25),
      h = RU(TREE0[0] + 11, TREE0[1] + 1.2),
      w = RU(CLK0[0], CLK0[1] + 5);
    c(D(m.x, m.y, m.z), '壁画を 見る', () =>
      say(
        '古い 壁画',
        ['ふたりの うぱが、木を まんなかに 手をつないでいる。', 'かどに、小さな文字。『千年あとの ともだちへ』'],
        null,
      ),
    );
    c(D(h.x, h.y, h.z), '手がたの石を 見る', () =>
      say('手がたの石', ['ちいさな手がたが、ふたつ ならんでいる。', '左の手がたに 手を かさねてみた。……ぴったりだ。'], null),
    );
    c(D(w.x, w.y, w.z), '大時計を 見る', () =>
      say(
        '大時計',
        ['チク、タク、チク、タク……。', 'あの日 つないだ歯車が、いまも まわっている。千年、いちども とまらずに。', ...STELE],
        null,
      ),
    );
    if (TK('t9')) {
      const p = RU(TREE0[0] + 3.6, TREE0[1] + 6.4);
      c(D(p.x, p.y, p.z), 'ウルの てがみを 読む', () => readLetter(null));
    }
  }
}
function stepToki(dt, t) {
  const k = dimOf(P.pos.x);
  // お別れの直前で とじていたら、つづきから
  if (st('t8') == 2 && !S.mini.t8 && !P.ride && !talk.on && $('#get').hidden && tick % 90 == 7)
    k == 'past' && DG.past && uru ? startBye() : (S.mini.t8 = 1);
  if (k == 'maze' && !G.mini && !P.ride) P.pos.copy(PA(CANAL[0], CANAL[1] + 9)), stepCam(0, 1);
  if (k == 'maze' && P.mt) mountOff(1);
  if ((k == 'ruin' || k == 'past') && (tick % 30 == 5 || (k == 'ruin' ? !TD.st : !TD.sap))) drawToki();
  if (uru && uruDo?.st == 'with') {
    // tabi.js が うごかす
  } else if (uru && uruDo?.st != 'follow') {
    // 話の すすみ具合に合わせて 立つ場所をかえる
    if (tick % 20 == 1 && !talk.on) {
      const p = uruAt();
      if (p.distanceTo(uru.g.position) > 1 && (!uru.g.visible || uru.g.position.distanceTo(P.pos) > 26 || G.mini))
        uru.g.position.copy(p);
      else if (p.distanceTo(uru.g.position) > 1) uru.go = p;
    }
    let sp = 0;
    if (uru.go) {
      const g = uru.g.position,
        dx = uru.go.x - g.x,
        dz = uru.go.z - g.z,
        d = hyp(dx, dz);
      if (d < 0.4) uru.go = null;
      else {
        sp = 1;
        g.x += (dx / d) * Math.min(d, dt * 8.5);
        g.z += (dz / d) * Math.min(d, dt * 8.5);
        g.y = height(g.x, g.z);
        uru.g.rotation.y = Math.atan2(dx, dz);
        npcs.uru.yaw = uru.g.rotation.y;
      }
    }
    if (uru.g.visible) uru.h.animate(dt, { speed: sp, dance: uruDo?.st == 'dance' });
  } else if (uru) uru.g.visible = !uruDo.hide;
  if (!TD.st || (k != 'ruin' && k != 'past')) return;
  // 石の光と点、時計のはり、花びら
  for (const s of TD.st) {
    const near_ = P.light && hyp(s.m.position.x + DIM.ruin.x - P.pos.x, s.m.position.z - P.pos.z) < 7;
    s.gl.material.opacity = lerp(s.gl.material.opacity, s.lit, Math.min(1, dt * 6));
    s.gl.rotation.y = t;
    s.d.material.opacity = lerp(s.d.material.opacity, near_ && !TK('t1') ? 1 : 0, Math.min(1, dt * 5));
    s.d.rotation.y = Cam.yaw;
  }
  const run = (h) => ((h[0].rotation.z = -t * 0.6), (h[1].rotation.z = -t * 0.05 - 1));
  if (k == 'ruin') run(TD.hr);
  else if (TD.hp && TK('t6')) run(TD.hp);
  if (k == 'ruin' && gone() && Math.random() < dt * 9) {
    const a = Math.random() * TAU,
      d = Math.random() * 14,
      p = RU(TREE0[0], TREE0[1]);
    puff(V3(p.x + Math.cos(a) * d, p.y + 19, p.z + Math.sin(a) * d), 1, TREES[S.past.tree][3], {
      s: 1,
      vy: -0.4,
      g: 0.75,
      l: 7,
      sz: 0.3,
    });
  }
}

// ---- 千年まえだけの 生きものと魚 ----
Object.assign(FISH, {
  kodai: ['こだいアロワナ', 'past', '', '', '', 3, [60, 140], '#d8b45a', '#fff0b8', 'slim', '都の みずうみで、金色に光る'],
  tokiuo: ['トキノウオ', 'past', '', '', '', 4, [20, 50], '#8fd8ff', '#ffd0ec', 'fancy', 'うろこが 時計の文字ばん みたい'],
  mukasi: ['むかしフナ', 'past', '', '', '', 1, [12, 34], '#a8a070', '#e4e0b8', 'round', '千年まえから、ずっと この顔'],
});
Object.assign(CRIT, {
  mdodo: [
    'むかしガモ',
    'past',
    '',
    '',
    '',
    'duck',
    '#a8b0c8',
    '#f4f0e0',
    '都の みずうみに ぷかぷか。いまは もう、どこにも いない',
  ],
  mtonbo: ['オオむかしトンボ', 'past', '', '', '', 'fly', '#5fc4b0', '#d8fff4', 'うぱの頭より 大きい トンボ'],
  mshika: ['こがねジカ', 'past', '', '', '', 'beast', '#e0b04a', '#fff0c8', '金色の つのが、朝日で ひかる'],
  mneko: ['まもりギツネ', 'past', 'n', '', '', 'beast', '#fff0e0', '#ff9a6a', '夜の都を、そっと みまもっている'],
});
BEAST.mshika = BEAST.shika;
BEAST.mneko = BEAST.kitsune;
BOOKGOAL[BOOKGOAL.length - 1][0] = Object.keys(FISH).filter((k) => !isLeg(k)).length + Object.keys(CRIT).length;
FURN.nui_uru = Object.assign(
  [
    'ウルの ぬいぐるみ',
    null,
    0.35,
    () =>
      plushP({ c: '#fff0cc', y: '#fffdf4', et: '#f0a030', scarf: '#c8843a' }).concat(
        LR((s) =>
          range(3).map((i) =>
            part(cone(0.06, 0.4, 6), {
              c: '#f0a030',
              t: '#ffd890',
              p: [s * 0.52, 1.06 - i * 0.16, 0],
              r: [0, 0, -s * (1 + i * 0.4)],
            }),
          ),
        ),
      ),
  ],
  { cat: 'prize' },
);
FURN.t6_clock = Object.assign(
  [
    'ちいさな 大時計',
    null,
    0.6,
    () =>
      TP.clock(0)
        .concat([
          part(box(0.13, 1.05, 0.06), { c: '#3a2a1c', p: [0, 7.8, 2.1] }),
          part(box(0.6, 0.16, 0.06), { c: '#3a2a1c', p: [0.3, 7.3, 2.1] }),
        ])
        .map((g) => g.scale(0.16, 0.16, 0.16)),
  ],
  { cat: 'prize' },
);
ONR.t6 = () => (giveFurn('t6_clock'), toast('「ちいさな 大時計」を もらった！ もようがえの「ごほうび」に あるよ'));
ONR.t9 = () => (giveFurn('nui_uru'), toast('「ウルの ぬいぐるみ」を もらった！ もようがえの「ごほうび」に あるよ'));
GUIDE.push([
  'たび',
  '千年まえの 都へ',
  '時の門を くぐって、むかしの うぱたちに会う',
  't1',
  () => (dimOf(P.pos.x) == 'past' ? PA : RU)(GATE0[0], GATE0[1] + 3),
]);
