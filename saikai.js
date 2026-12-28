'use strict';
// 第7章「星で まっている きみ」: 月で手がかりをあつめ、星をわたり、千年まえのウルと もういちど会う
const CH7 = range(14).map((i) => 'h' + (i + 1)),
  H7K = [...CH7, 'star', 'aircar', 'h8s', 'h10a', 'h10b', 'h10c', 'h11a', 'h11b', 'h11c', 'h11d', 'h11e'];
const _s7 = V3();
let ul7 = null; // 星のウル { h, g }
const with7 = () =>
  st('h10') == 1 || st('h11') == 1 || st('h12') == 1 || (st('h13') == 1 && !S.mini.h13) || (st('h10') == 2 && st('h13') < 1);
const end7 = () => st('h14') == 2;
// たずねる場所: [しるし, 名前, 場所, せりふ]
const SP1 = [
    [
      () => MO(HCL[0][0], HCL[0][1]),
      '古い にもつ',
      [
        'クレーターの すみに、ちいさな にもつが おちている。',
        '……オレンジ色の、マフラーの はし。ウルの マフラーと、おなじ あみ目だ。',
        '「休けいちゅう。月の うさぎさんに、おもちを もらった！ ウル」',
      ],
    ],
    [
      () => MO(HCL[1][0], HCL[1][1]),
      '天文台の きろく',
      [
        '天文台の かべに、とても古い 星の図が ほってある。',
        '「光る子を のせた船、輪のある 大きな星の となりへ 向かう」',
        '……でも、だいじな所が かけている。星図の かけらが いるみたい。',
      ],
    ],
    [
      () => MO(HCL[2][0], HCL[2][1]),
      'UFOの こうかいにっし',
      [
        'ピポパ！ むかしの こうかいにっし、みつけた ピポ！',
        '「千年まえ、ロケットと すれちがう。まどから、光る子が ずっと 青い星に 手をふっていた」',
        '……ずっと、こっちを 見ていたんだ。',
      ],
    ],
  ],
  SP4 = [
    [
      () => HS(HPLZ[0], HPLZ[1] + 7),
      'はじまりの像',
      [
        '金色の像。ひろげた エラ。むねに、おそろいの かざり。',
        '「はじまりの 灯台もり ウル。ながい夜に、さいしょの あかりを ともした人」',
        '……ウルだ。ウルが、こんなに 大きな みやこの、はじまりに なったんだ。',
      ],
    ],
    [
      () => HS(HTOW[0], HTOW[1] + 9),
      '空の塔',
      [
        'てっぺんまで、光の輪が のぼっていく。',
        '「この星の夜は、とても長い。だから わたしたちは、あかりを たやさない。——はじまりの村の やくそく」',
      ],
    ],
    [
      () => HS(HLH[0], HLH[1] + 9),
      'はじまりの灯台',
      [
        'みやこの中で、ここだけ 古い石の ままだ。',
        '石のひとつに、ちいさな字。「うぱへ。きょうも てらしているよ」',
        '……千年ぶんの、「きょうも」が ならんでいる。',
      ],
    ],
  ],
  SP10 = [
    [
      () => HS(HPLZ[0], HPLZ[1] + 7),
      'はじまりの像',
      [
        'ウル「わああ！ 光る車が、空を とんでる！！」',
        'ウル「……ねえ、この 金ぴかの人、だれ？ えらそうだねえ」',
        '（だまって、名前の ところを ゆびさした）',
        'ウル「……ぼく！？ ぼく、こんなに かっこよくないよ！ おなか、もっと ぽよぽよ だもん！」',
      ],
    ],
    [
      () => HS(HTOW[0], HTOW[1] + 9),
      '空の塔',
      [
        'ウル「たかーい！ ぼくの灯台の、なんばい あるんだろう」',
        'まちの子「おにいちゃん、像の人に そっくり！」',
        'ウル「……えへへ。よく 言われる」',
      ],
    ],
    [
      () => HS(HMUS[0], HMUS[1] + 20),
      '時の博物館',
      [
        'ウル「あっ、ぼくの 日記！ ……よ、読んだの！？ ぜんぶ！？」',
        'ノア館長「みやこの 子は、みんな 学校で 読みますよ。『きょうも うぱの夢を 見た』の ところが、いちばん人気です」',
        'ウル「わーーっ！ それは はずかしい ところ！！」',
      ],
    ],
  ],
  SP11 = [
    [
      () => RU(4, 84),
      '石の番人ゴン',
      [
        'ゴン「……ウル サマ……？ ホントウニ、ウル サマ……？」',
        'ウル「ゴン！！ こけ だらけじゃないか！ ……ずっと、ここで 待っててくれたの？」',
        'ゴン「千年 ナド、アット イウ マ。……デモ、チョット、ナガカッタ」',
        '（ウルは、ゴンの つめたい手を、ぎゅうっと だきしめた）',
      ],
    ],
    [
      () => RU(CLK0[0] + 1, CLK0[1] + 12),
      '千年 うごく 大時計',
      [
        'ウル「あっ、大時計！ まだ うごいてる！ ……ほんとに 千年、うごいてくれたんだ」',
        ...STELE,
        'ウル「……あの日、うぱが 時計を うごかしたとき。地ひびきが やんだの、気のせいじゃ なかったんだ！」',
        'ウル「それじゃあ、上の島は……のこってるの！？ 早く、見にいきたい！」',
      ],
    ],
    [
      () => RU(TREE0[0] + 6, TREE0[1] + 6),
      'ふたりの木',
      [
        'ウル「これ……ぼくたちが 植えた、あの ちいさな 木？」',
        'ウル「みんなが 木かげで 休めるくらい、って 言ったけど……。こんなに、大きく」',
        '（ウルは、みきに ほっぺを くっつけて、しばらく うごかなかった）',
      ],
    ],
    [
      () => V3(CHERRY[0] - 4, height(CHERRY[0] - 4, CHERRY[1] + 6), CHERRY[1] + 6),
      '村の 大ざくら',
      [
        'ウル「ほんとうだ……！ 島が、のこってる！ 村が ある！ ひとが、いっぱい いる！」',
        '（千年 なりつづけた 大時計の 鐘が、ずっと この島を ささえてくれていた）',
        'ウル「あの時計、きみが うごかしてくれたんだよ。……ババさまにも、見せてあげたいなあ」',
        'ウル「よかった……。よかったあ……。ぼく、ずっと しんぱいしてたんだ。わっかの 島が、なくなっちゃうって」',
      ],
    ],
    [
      () => V3(LAKESIDE[0], height(LAKESIDE[0], LAKESIDE[1] + 4), LAKESIDE[1] + 4),
      'みなもの湖',
      [
        'ウル「あの ちっちゃな 泉が、湖に なってる！ わっかの うまれた ところだよ」',
        'わっか「きゅーーう！」（ウルの まわりを、くるくる まわった）',
        'ウル「……ね、わっか。ひとりで 千年 待つの、さみしくなかった？」',
        '（わっかは、首をふって、うぱを 見て、それから ウルを 見た）',
        'ウル「……そっか。やくそく、だったもんね」',
      ],
    ],
  ],
  HCL = [
    [-74, -22],
    [0, -92],
    [84, -14],
  ];
const HLAN = range(6).map((i) => [HPLZ[0] + Math.cos(i * 1.047 + 0.3) * 24, HPLZ[1] + Math.sin(i * 1.047 + 0.3) * 24]);
const lhTop = () => dimH(DIM.star0.x + HLH[0], HLH[1]) + LHH - 0.95;

// ---- なかま ----
const ULU7 = () => {
  if (st('h6') < 2) return H0(HLH[0] - 8, HLH[1] + 9);
  if (st('h7') == 1 || (st('h7') == 2 && st('h8') < 1)) return H0(-6, 20);
  if (st('h9') == 1 || (st('h8') == 2 && st('h9') < 1) || st('h13') == 1 || st('h14') == 1 || (st('h13') == 2 && !st('h14')))
    return H0(HLH[0] - 8, HLH[1] + 9);
  if (end7()) return H0(HEYA[0] + 5.5, HEYA[1] + 7);
  return H0(-6, 20);
};
const robotP = () => [
  part(sph(0.5, 24, 16), { c: '#e8f0ff', t: '#ffffff', p: [0, 0.95, 0], s: [1.1, 0.95, 1] }),
  part(sph(0.44, 22, 14), { c: '#1c2a5a', t: '#3f5ab0', p: [0, 0.98, 0.13], s: [1, 0.75, 0.95] }),
  ...LR((s) => [
    part(sph(0.085, 12, 9), { c: '#5fe8ff', k: 1.8, p: [s * 0.17, 1.02, 0.5], s: [0.8, 1.2, 0.5] }),
    part(cyl(0.02, 0.02, 0.3, 6), { c: '#a8b8e0', p: [s * 0.3, 1.5, 0], r: [0, 0, -s * 0.35] }),
    part(sph(0.075, 10, 8), { c: '#ff8fd8', k: 1.6, p: [s * 0.36, 1.66, 0] }),
    part(sph(0.13, 12, 9), { c: '#ffffff', p: [s * 0.55, 0.6, 0.06], s: [0.8, 1.3, 0.8] }),
  ]),
  part(sph(0.36, 18, 12), { c: '#d8e4ff', t: '#ffffff', p: [0, 0.45, 0], s: [1, 0.85, 0.95] }),
  part(tor(0.3, 0.05, 8, 26), { c: '#ffd86a', k: 1.4, p: [0, 0.14, 0], r: [Math.PI / 2, 0, 0] }),
  part(star(0.1, 0.045), { c: '#ffd86a', k: 1.5, p: [0, 0.48, 0.36] }),
];
const makeP = (L, s) => () => {
  const g = new T.Group(),
    m = new T.Mesh(merge(L()), M_('#ffffff', { v: 1, r: 0.4 }));
  m.geometry.scale(s, s, s);
  m.castShadow = true;
  g.add(m);
  return g;
};
const CITYF = [
    [
      'まちの子 リリ',
      9,
      22,
      gillL('#c8f0ff', '#f4fdff', '#3f9ae0', { scarf: '#ff8fd8' }),
      ['空とぶ車、のりたいなあ。10さいに なったら のれるの！', 'ウルさまの像に「おはよう」って言うと、いい日になるんだよ。'],
    ],
    [
      'はつめいかの テオ',
      42,
      34,
      gillL('#d8d0ff', '#f8f6ff', '#6a5af0', { hat: '#5fe8ff' }),
      ['夜が長い星だから、あかりの けんきゅうが すすんだんだ。ひつようは、はつめいの 母さ。'],
    ],
    [
      'えんげいかの ソラ',
      58,
      -34,
      gillL('#c8ffd8', '#f4fff8', '#2f9a6a', { apron: '#8affc0' }),
      ['光の木はね、千年まえに だれかが うえた たねから 育ったんですって。……だれかしら。'],
    ],
    [
      'おじいさんの モト',
      -9,
      -70,
      gillL('#e8e0d0', '#fffaf0', '#8a7a5a', { scarf: '#ffd86a' }),
      ['わしの じいさんの じいさんの……ずーっと まえの じいさんは、ウルさまと おなじ テントで くらしとったそうじゃ。'],
    ],
  ],
  VILF = [
    [
      '大工の ガド',
      14,
      26,
      gillL('#a8c8e8', '#eef6ff', '#3a6ab0', { hat: '#ffd34d' }),
      ['ロケットの つぎは 灯台さ。……石を つむのは、ロケットより むずかしいな。'],
    ],
    [
      'お店の ポル',
      -20,
      11,
      gillL('#ffc8b0', '#fff4ea', '#e0603a', { apron: '#5fc4c0' }),
      ['この星の魚は、よく 光るんだ。お店を ひらいたら、売れるぞお。'],
    ],
    [
      '花うりの ミナ',
      24,
      9,
      gillL('#d8c8ff', '#f8f4ff', '#8a5ae0', { scarf: '#ff9cc0' }),
      ['ちいさな めが 出たの。……あかりさえ あれば、きっと 花が さくわ。'],
    ],
    [
      'くだものやの ハナ',
      32,
      24,
      gillL('#ffe08a', '#fffbe8', '#e08a2a', { hat: '#5fae5a' }),
      ['夜が ながくてね、畑が なかなか 育たないの。ウルの あかりが、たよりよ。'],
    ],
  ];
Object.assign(NPCS, {
  piko: {
    n: 'あんないロボ ピコ',
    u: 1,
    at: [DIM.star.x + 7, 99],
    look: {},
    make: makeP(robotP, 1.5),
    gate: 1,
    show: starOn,
    idle: ['ピコッ！ ひかりの みやこへ ようこそ！'],
  },
  noa: {
    n: '博物館の ノア館長',
    u: 1,
    at: [DIM.star.x + HMUS[0] + 9, HMUS[1] + 21],
    look: gillL('#f0e8ff', '#ffffff', '#a88ac0', { scarf: '#6a5af0', sc: 1.1 }),
    show: starOn,
    get idle() {
      return end7()
        ? ['日記に、新しい ページが ふえていたの。『うぱが、また 来てくれた』って。……ふふ。歴史って、かわるのね。']
        : ['この博物館には、千年ぶんの 「きょうも」が しまってあるのよ。'];
    },
  },
  ulu7: {
    n: 'ウル',
    u: 1,
    at: [DIM.star0.x + HLH[0] - 8, HLH[1] + 9],
    look: {},
    make: () => {
      const o = uru,
        g = makeUru();
      ul7 = uru;
      uru = o;
      return g;
    },
    show: () => star0On() && !G.no7,
    get idle() {
      return end7()
        ? [
            'また 来てくれたんだ！ きょうは、なにして あそぶ？',
            'まいばん、いちばん さいしょの 光は、きみの ほうへ むけてるんだ。',
            'さいきんね、灯台に のぼる子が ふえたんだ。「あかりの つけかた おしえて」って。ぼく、せんせい みたいでしょ。',
            'ねえ、金ぴかの像の おなか、もうちょっと ぽよぽよに しておいて、って 言っておいてね。',
          ]
        : ['うぱ、いっしょに いると、夜が みじかいね。'];
    },
  },
  ...Object.fromEntries(
    CITYF.map(([n, x, z, look, idle], i) => [
      'cf' + i,
      { n, u: 1, at: [DIM.star.x + x, z], look, idle, show: () => starOn() && LIT7.v > 0.5 },
    ]),
  ),
  ...Object.fromEntries(
    VILF.map(([n, x, z, look, idle], i) => ['vf' + i, { n, u: 1, at: [DIM.star0.x + x, z], look, idle, show: star0On }]),
  ),
});

// ---- お話 ----
Object.assign(Qs, {
  h1: mq('h1', {
    npc: 'luna',
    n: '光る子を のせた船',
    goal: '月に のこる 手がかりを、3つ さがす',
    need: ['w8'],
    pearls: 120,
    a: [
      'うぱ！ ちょうど よかった。……ねえ、月うさぎの 古い歌に、こんなのが あるの。',
      '「♪ 光る子 のせた ふね ひとつ　もちつく月で ひとやすみ　わらって ないて また ひかる」',
      'これって……あなたの おともだち、ウルくんの こと じゃないかしら？',
      '月に よったなら、どこかに 手がかりが のこっているはず。さがしてみましょう！',
    ],
    b: [
      'マフラーに、星図に、こうかいにっし……。まちがいないわ。ウルくんは、ここから「輪のある星の となり」へ 行ったのよ！',
      'あとは 星図の かけらさえ そろえば、行き先が わかるわ。',
    ],
  }),
  h2: mq('h2', {
    npc: 'luna',
    n: '止まれ、流れ星！',
    goal: 'ウロボロスで 時をとめて、流れ星の かけらを 5つ とる',
    need: ['h1'],
    pearls: 160,
    a: [
      '星図の かけらはね、流れ星に まざって、いまも 空を まわっているの。',
      'でも、はやすぎて だれも つかまえられない……。',
      '……あっ！ あなたの ウロボロスなら、時を とめられるじゃない！ ひくく 落ちてきた ところで、ぴたっ、よ！',
    ],
    b: [
      'すごい すごい！ かけらが ぴったり はまったわ！',
      '見て……。青い すじが、輪のある星の となりへ のびている。「あたらしい星」、見つけた！',
    ],
  }),
  h3: mq('h3', {
    npc: 'luna',
    end: 'piko',
    n: 'あたらしい星へ',
    goal: '月の ロケットに のって、いん石の海を ぬける',
    need: ['h2'],
    pearls: 200,
    at: () => (starOn() ? npcs.piko.g.position : LAND.moon()),
    a: [
      'ロケットの ねんりょうは、おもち 100こぶん。まんタンよ！',
      '気をつけて。とちゅうに、いん石が 川みたいに 流れる「いん石の海」が あるの。',
      'ウロボロスも いっしょなら だいじょうぶ。川の 手まえで 時をとめて、間を ぬっていくのよ。……ウルくんに、よろしくね！',
    ],
    b: [
      'ピコッ！ 宇宙船、いっせき かくにん。……ようこそ、「ひかりの みやこ」へ！',
      'ワタシは あんないロボの ピコ。……おや？ おきゃくさまの お顔、データに あります。ピコピコ……。',
    ],
  }),
  h4: mq('h4', {
    npc: 'piko',
    n: 'ひかりの みやこ',
    goal: 'みやこの 3つの めいしょを まわって、ウルの ことを しらべる',
    need: ['h3'],
    pearls: 160,
    item: 'h7_visor',
    a: [
      'ピコッ！ この みやこは、千年まえに ちいさな村から はじまりました。',
      'おきゃくさまの お顔に、とても にている人が います。ぜひ、広場の 像を ごらんください！',
    ],
    b: [
      'ピコピコ……。「ウル」。はじまりの 灯台もり。千年まえの 人です。',
      'もっと くわしいことは、時の博物館の ノア館長が ごぞんじです。……ピコ？ 目から 水が。もれですか？',
    ],
  }),
  h5: mq('h5', {
    npc: 'noa',
    n: 'とまらない 光のかべ',
    goal: '時をとめて、まわる光のかべを 3まい ぬけ、ウルの日記を 読む',
    need: ['h4'],
    pearls: 200,
    a: [
      'まあ……！ その エラ、その ひかり。もしかして、あなたが「うぱ」？',
      'ウルさまの日記が、この おくに あります。でもね、まもりの 光のかべが 千年 まわりつづけて、だれも 入れないの。',
      '日記の さいごの ページには、「時をとめられる ともだちへ」と 書いてあるそうよ。',
    ],
    b: [
      '読めたのね……。千年 待った日記が、やっと とどいたわ。',
      '……さあ、行っておあげなさい。灯台の 前なら、むかしの 灯台の 前に つながっているはずよ。',
    ],
  }),
  h6: mq('h6', {
    npc: 'noa',
    end: 'ulu7',
    n: 'もういちど、きみに',
    goal: 'はじまりの灯台の 前で 時わたりして、千年まえの ウルに 会う',
    need: ['h5'],
    pearls: 300,
    at: () => (star0On() ? npcs.ulu7.g.position : HS(HLH[0], HLH[1] + 9)),
    a: [
      '時わたりは、いつも ぴったり 千年。……つまり、ウルさまたちが この星に ついた、ちょうど そのころ。',
      '日記には、こう あるわ。「ついて 七日め。さみしくて、灯台の 下で 空を 見ていたら、うしろが 急に 明るくなった」',
    ],
    b: [
      '……え。',
      '……うぱ？ ……うそ。だって、千年 あとの……。',
      '……ほんとに、うぱだ。うぱだ……！ うぱーーーっ！！',
      '（ウルが、とびついてきた。ふたりの 光が、ひとつに なった）',
      'ぼく、ないてない。ないて ないからね。……ちょっと、エラから 水が 出ただけ。',
      'わっか？ ……わっかなの！？ こんなに 大きく なって……！ もう、ぼくが だっこして もらう ほうだ。',
      'わっか「きゅう……きゅーーう！！」',
      'あのね、毎ばん、空に むかって 光ってたんだ。千年 あとの きみに、見えるかなって。',
      '……見えたから、来てくれたんだよね。',
    ],
  }),
  h7: mq('h7', {
    npc: 'ulu7',
    n: 'ながい夜の 村',
    goal: '村の ランタン 6つを、ひかりで いっぺんに ともす',
    need: ['h6'],
    pearls: 180,
    a: [
      'ここが ぼくたちの村だよ。……ちいさいでしょ。まだ、テントと たき火しか ないんだ。',
      'この星ね、夜が とっても ながいの。くらいと、畑も 育たないし、ちいさい子は ないちゃう。',
      'だから ぼくが、ランタンを ぜんぶ ともして まわるんだ。……でも、さいごの ひとつを つけるころには、さいしょのが 消えちゃうの。',
      'てつだってくれる？ きみの 時をとめる力が あれば、もしかして……！',
    ],
    b: [
      'ぜんぶ ついた……！ 村が、こんなに 明るいの、はじめて見た！',
      '「ひかり」が できるの、この村で ぼくだけなんだ。……きみに、おそわったから。',
      'だからね、大きな 灯台を つくってるの。いちど ともせば、村じゅうが ずっと 明るいように！',
    ],
  }),
  h8: mq('h8', {
    npc: 'vf0',
    n: '千年かかる 実',
    goal: '丘のよこに たねを うえて、千年あとの「光の実」を とってくる',
    need: ['h7'],
    pearls: 220,
    at: () => (S.mini.h8s && dimOf(P.pos.x) != 'star0' ? HS(...HSEED) : S.mini.h8s ? H0(HLH[0], HLH[1] + 9) : H0(...HSEED)),
    a: [
      '灯台の レンズに、「光の実」が いるんだがなあ。',
      'ロケットに つんできた たねは、あと ひとつ。しかも、実がなるまで……千年 かかる。',
      '千年だぞ？ 待ってたら、おれは おじいさんの おじいさんに なっちまう！',
    ],
    b: [
      'こ、これは 光の実！？ さっき うえた ばっかりだぞ！？',
      '……はっはっは！ 千年を、おつかいみたいに 行ってくるとはな！ よーし、レンズは まかせろ！',
    ],
  }),
  h9: mq('h9', {
    npc: 'ulu7',
    n: '流れ星の かいだん',
    goal: '落ちてくる星を とめて 足場にし、灯台の てっぺんに 火をともす',
    need: ['h8'],
    pearls: 300,
    item: 'h7_cape',
    a: [
      'あとは、てっぺんに 火を ともすだけ。……なんだけど、はしごが くずれちゃったの。',
      'ほら、見て。今夜は 流れ星が、灯台の まわりに 落ちてくる。',
      '……ねえ、うぱ。星って、とまったら のぼれるかな？',
    ],
    b: [
      'ついた……！ ついたよ、うぱ！！ 畑も、テントも、みんなの顔も、ぜんぶ 見える！',
      'ガドさんが 泣いてる。ミナさんの 花が、ひらいてる。……ぼくたち、夜を あかるくしたんだ！',
    ],
  }),
  h10: mq('h10', {
    npc: 'ulu7',
    n: 'ウル、千年あとへ',
    goal: 'ウルと 現代へ わたり、ひかりの みやこを 案内する',
    need: ['h9'],
    pearls: 200,
    at: () => spot7('h10', SP10),
    a: [
      'ねえ、うぱ。……ずっと、聞きたかったんだけど。',
      '千年あとの この星って、どんなふう？ この ちいさな村は、どうなってるの？',
      '……ちょっとだけ。ちょっとだけ、見に いっても いいかな！ 灯台は 朝まで もつし！',
      'わっかの せなかに、ふたりで のって。灯台の 前から、しゅっぱつだ！',
    ],
    b: [
      'すごかった……。あの ちいさな村が、こんな みやこに なるなんて！',
      'みんな わらってたね。……ぼくらの 夜は、ちゃんと 明けるんだ。',
    ],
  }),
  h11: mq('h11', {
    npc: 'ulu7',
    n: 'ふるさとの 千年あと',
    goal: 'ウルに、いまの さくらの島と 都の あとを 見せる',
    need: ['h10'],
    pearls: 260,
    at: () => spot7('h11', SP11),
    a: [
      '……もうひとつだけ、わがまま 言っても いい？',
      'ぼくらの 都。わっかの 島。……もう、しずんで なくなっちゃったかな。',
      'ババさまがね、「いずれ 島も しずむ」って。だから ぼくら、星まで 来たんだ。……こわいけど、見ておきたいの。',
      'まずは 地下の いせき。それから、さくらの島。……いっしょに 行ってくれる？',
    ],
    b: [
      'ゴンも、木も、島も、みんな いた。……ぼくらの してきたこと、ぜんぶ、ちゃんと つながってた。',
      'ありがとう、うぱ。これで もう、こわいものなんて ない！',
      '……あれ？ なんだろう。胸の おくが、ざわざわ する。',
    ],
  }),
  h12: mq('h12', {
    npc: 'ulu7',
    n: 'きえていく あかり',
    goal: 'ひかりの みやこへ もどって、なにが おきたか たしかめる',
    need: ['h11'],
    pearls: 160,
    at: () => HS(HPLZ[0], HPLZ[1] + 7),
    a: [
      'ピコから つうしん「ピコーーッ！ たいへんです！ みやこの あかりが、つぎつぎ 消えています！ ビルが、すきとおって……！」',
      'みやこが！？ ……行こう、うぱ！',
    ],
    b: ['……うん。もう、まよわないよ。'],
  }),
  h13: mq('h13', {
    npc: 'ulu7',
    n: 'ぼくの あかり',
    goal: '灯台の 前から、ウルを 千年まえへ おくりとどける',
    need: ['h12'],
    pearls: 300,
    at: () => (dimOf(P.pos.x) == 'star0' ? H0(HLH[0], HLH[1] + 9) : HS(HLH[0], HLH[1] + 9)),
    a: [
      'ほんとはね、ちょっとだけ 思ってたんだ。このまま、きみと いっしょに いられたらなあって。',
      'でも、あの村で あかりを ともせるのは、ぼくだけ。ミナさんの 花も、ちいさい子の ねむりも、あの みやこも、みんな ぼくの あかりを 待ってる。',
      'きみが、くらい水路で ぼくを 待たせなかったみたいに。……こんどは、ぼくの ばん！',
    ],
    b: [
      'ただいま、みんな！ ……ほら、ついた。ね？ 見た？ みやこも、ちゃんと もどったよね！',
      'ぼく、ここで てらすよ。まいばん。千年 とどくくらい。',
    ],
  }),
  h14: mq('h14', {
    npc: 'ulu7',
    n: '流れ星の てがみ',
    goal: '時をとめて、流れ星に ウルの手紙を むすぶ',
    need: ['h13'],
    pearls: 500,
    items: ['h7_halo'],
    a: [
      'ねえ、おぼえてる？ 千年あとで、きみが 読んだ手紙。……ぼく、まだ 書いてないんだ。',
      'だから、いま 書いた！ ……えへへ、なかみは もう 知ってるよね。',
      'この星から、きみの島まで。流れ星に のせれば、千年かけて とどくはず。……むすぶの、てつだって！',
    ],
    b: [
      '行ったね。……千年あとの きみに、ちゃんと とどくよ。ぼく、しってるもん。',
      'こんどの お別れはね、ぜんぜん さみしくないんだ。',
      'だって、わっかに のれば、いつでも 会えるでしょ？ ……でしょ、わっか！（わっか「きゅ！」）',
      'おみやげ、あげる。ぼくと おそろいの、星の輪。',
      'いってらっしゃい、うぱ！ ……また あした！',
    ],
  }),
});
const FL7 = (id, L) => L.map((_, i) => id + 'abcde'[i]);
function spot7(id, L) {
  const i = FL7(id, L).findIndex((k) => !S.mini[k]);
  return i < 0 ? npcs.ulu7.g.position : L[i][0]();
}
// 案内: その世界に着いたら、場面が じどうで すすむ。のこりの 行き先だけを 知らせる
const TOURN = { ruin: '地下の いせき', star: 'ひかりの みやこ' },
  tourL = () => (st('h10') == 1 && !S.mini.h10 ? ['h10', SP10] : st('h11') == 1 && !S.mini.h11 ? ['h11', SP11] : null);
function next7(id, L) {
  // いま いる世界に まだ 見ていないものが あれば、それを さきに
  const F = FL7(id, L),
    here = dimOf(P.pos.x),
    k = F.findIndex((q, j) => !S.mini[q] && dimOf(L[j][0]().x) == here),
    i = k < 0 ? F.findIndex((q) => !S.mini[q]) : k;
  if (i < 0) return null;
  const d = dimOf(L[i][0]().x);
  return { i, d, w: TOURN[d] || 'さくら村' };
}
for (const [id, L] of [
  ['h10', SP10],
  ['h11', SP11],
]) {
  Object.defineProperty(Qs[id], 'goal', {
    get() {
      const q = next7(id, L);
      return !q
        ? 'ウルに 話しかけよう'
        : dimOf(P.pos.x) == q.d
          ? `ウルと「${q.w}」を 見てまわる`
          : dimOf(P.pos.x) == 'star0'
            ? 'ウルと いっしょに、灯台の前から 千年あとへ わたる'
            : `ウルと ${by7()}で「${q.w}」へ 行く`;
    },
  });
}
const by7 = () => (['star', 'moon'].includes(dimOf(P.pos.x)) ? 'ロケット' : 'ドリルマシン');
const tourWord = () => {
  const q = next7(...tourL()),
    k = dimOf(P.pos.x);
  return k == 'star0'
    ? 'わっかの せなかに、ふたりで のろう！ 灯台の 前から、千年あとへ しゅっぱつだ！'
    : k == q.d
      ? 'わくわく！ なにが 見られるかな！'
      : `つぎは「${q.w}」だね！ ${by7()}に のって 行こう！`;
};
// ウルを うしろに のせて、灯台の前から 時をわたる
function goEra7() {
  if (!onUro()) mountUp('x_toki');
  if (onUro()) setTimeout(() => onUro() && dimOf(P.pos.x) == 'star0' && eraShift(), 900);
}
// 見せるもの: [場所, 見る高さ, はなれる きょり]
const LOOK7 = {
  h10: [
    [() => HS(...HPLZ), 3.4, 11.5],
    [() => HS(...HTOW), 8, 11.5],
    [() => HS(...HMUS), 2.6, 14.6],
  ],
  h11: [
    [() => npcs.gon.g.position, 1.8, 4.2],
    [() => RU(...CLK0), 5.2, 14.5],
    [() => RU(...TREE0), 4, 15],
    [() => V3(CHERRY[0], height(...CHERRY), CHERRY[1]), 3.6, 14],
    [() => V3(LAKESIDE[0] * 0.4, 0.5, LAKESIDE[1] * 0.4), 1.5, 60],
  ],
};
let tour7 = null,
  arr7 = 0;
function tourStep(dt) {
  const q = tourL();
  if (!q) return;
  const [id, L] = q,
    n = next7(id, L);
  // 着いて ひと息ついたら はじまる
  if (!n || n.d != dimOf(P.pos.x) || P.room || P.ride || P.mt?.era || G.mini || panel || !$('#get').hidden || P.swim)
    return void (arr7 = 0);
  if ((arr7 += dt) < 1.7) return;
  arr7 = 0;
  tourScene(id, L, n.i);
}
function tourScene(id, L, i) {
  mountOff(1);
  let t = 0,
    ph = 0;
  const [at, hy, dist] = LOOK7[id][i],
    end = (go) => {
      G.sky6 = null;
      document.body.classList.remove('sky6');
      capt('');
      fade(0);
      const n = next7(id, L);
      if (n && n.d == dimOf(P.pos.x) && go) return tourScene(id, L, n.i);
      Cam.yaw = P.yaw + Math.PI;
      Cam.pitch = 0.25;
      if (!n) (S.mini[id] = 1), Snd.play('win'), toast('ぜんぶ 見せられた！ ウルに 話しかけよう');
      else
        toast(
          id == 'h11' ? `……いま、とおくで なにか 消えた ような 気がする。つぎは「${n.w}」へ 行こう` : `つぎは「${n.w}」へ 行こう`,
        );
      hud();
      save(1);
    };
  document.body.classList.add('sky6');
  P.vel.set(0, 0, 0);
  G.sky6 = {
    cam(dt) {
      t += dt;
      const o = at();
      if (ph == 0) {
        fade(sstep(0, 0.45, t));
        if (t < 0.5) return void cam.lookAt(P.pos.x, P.pos.y + 1.3, P.pos.z);
        ph = 1;
        t = 0;
        // 見せるものの 前に、ふたりで ならぶ
        const p = L[i][0](),
          a = Math.atan2(p.x - o.x, p.z - o.z);
        P.pos.set(o.x + Math.sin(a) * dist, 0, o.z + Math.cos(a) * dist);
        P.pos.y = Math.max(ground(P.pos.x, P.pos.z, height(P.pos.x, P.pos.z) + 2), 0) + 0.05;
        P.biome = biomeAt(P.pos.x, P.pos.z);
        P.yaw = a + Math.PI;
        const u = npcs.ulu7.g.position;
        u.set(P.pos.x + Math.cos(P.yaw) * 1.7, 0, P.pos.z - Math.sin(P.yaw) * 1.7);
        u.y = Math.max(height(u.x, u.z), 0);
        cullSectors(P.pos, ql.far);
        showPearls();
        petSnap();
        if (P2.on) p2snap();
        capt(L[i][1]);
      }
      const y = P.yaw,
        k = sstep(0, 9, t),
        d = lerp(7.4, 6.2, k) * (VW < VH ? 1.35 : 1),
        s = -1.4;
      npcs.ulu7.g.rotation.y = npcs.ulu7.yaw = y;
      cam.position.set(
        P.pos.x - Math.sin(y) * d + Math.cos(y) * (0.85 + s * (1 - k)),
        P.pos.y + lerp(3.1, 2.4, k),
        P.pos.z - Math.cos(y) * d - Math.sin(y) * (0.85 + s * (1 - k)),
      );
      const g = height(cam.position.x, cam.position.z) + 0.8;
      if (cam.position.y < g) cam.position.y = g;
      cam.lookAt(o.x, Math.max(o.y, 0) + hy, o.z);
      if (ph == 1) {
        fade(1 - sstep(0.05, 0.6, t));
        if (t < 1.8) return;
        ph = 2;
        capt('');
        S.mini[FL7(id, L)[i]] = 1;
        Snd.play('got');
        say(L[i][1], L[i][2], () => ((ph = 3), (t = 0)));
      } else if (ph == 3 && !talk.on && t > 0.35) end(1);
    },
  };
}
function ferry7(g, d0, d1) {
  const lh = d0 == 'star' ? HS : H0;
  if (d0 == 'star0') return { ...g, p: H0(HLH[0], HLH[1] + 9), y: 4, ferry: '灯台（時わたりで 現代へ）' };
  if (d0 == 'star' && d1 == 'star0') return { ...g, p: lh(HLH[0], HLH[1] + 9), y: 4, ferry: '灯台（時わたりで 千年まえへ）' };
  if (d0 == 'star') return { ...g, p: npcs.piko.g.position, y: 3, ferry: 'あんないロボの ピコ' };
  if ((d1 == 'star' || d1 == 'star0') && (!d0 || d0 == 'ruin' || d0 == 'moon'))
    return { ...g, p: npcs[d0 == 'ruin' ? 'doril2' : d0 ? 'doril3' : 'doril'].g.position, y: 2.6, ferry: 'もぐらの ドリル博士' };
  return null;
}

// ---- 場面 ---- Q は [びょう, すること] の ならび
function scene7(Q_, cam_, done) {
  let t = 0,
    i = 0;
  mountOff(1);
  const o = {
    cam(dt) {
      if (!talk.on) t += dt;
      while (i < Q_.length && t >= Q_[i][0]) Q_[i++][1]();
      cam_(t, dt);
      if (i >= Q_.length && !talk.on) {
        G.sky6 = null;
        document.body.classList.remove('sky6');
        capt('');
        fade(0);
        done?.();
      }
    },
  };
  document.body.classList.add('sky6');
  G.sky6 = o;
  P.vel.set(0, 0, 0);
}
const orbit =
  (at, R, h, a0, sp, up = 0) =>
  (t) => {
    const a = a0 + t * sp,
      p = at();
    cam.position.set(p.x + Math.sin(a) * R, p.y + h, p.z + Math.cos(a) * R);
    const g = height(cam.position.x, cam.position.z) + 1;
    if (cam.position.y < g) cam.position.y = g;
    cam.lookAt(p.x, p.y + up, p.z);
  };
const chime7 = () => [523, 659, 784, 1047, 1319].forEach((f, i) => note_(f, i * 0.16, 1.3, 0.1));

// 手がかりを めぐる遊び。近づくと 話がきける
function spotGame(L, F, word) {
  const got = F ? null : [],
    has = (i) => (F ? S.mini[F[i]] : got.includes(i));
  const o = {
    txt: '',
    tgt: null,
    step(dt) {
      const n = L.filter((_, i) => has(i)).length;
      o.txt = `${word} ${n}/${L.length}`;
      if (n == L.length) return void winMini();
      const k = L.findIndex((_, i) => !has(i));
      o.tgt = L[k][0]();
      L.forEach((s, i) => {
        if (has(i)) return;
        const p = s[0]();
        if (Math.random() < dt * 7)
          puff(V3(p.x, p.y + 0.4, p.z), 1, ['#ffe27a', '#8fe8ff', '#fff'], {
            s: 0.9,
            vy: 2.4,
            g: 0,
            l: 1.3,
            sz: 0.24,
            sh: 4,
            r: 1,
          });
        if (p.distanceTo(P.pos) < 5 && !talk.on)
          F ? (S.mini[F[i]] = 1) : got.push(i), Snd.play('got'), say(s[1], s[2], () => (hud(), save(1)));
      });
    },
  };
  return o;
}
const needUro = () => {
  if (!onUro()) mountUp('x_toki');
};

// ---- 流れ星の かけら ---- ひくく 落ちてきたところで 時をとめて、さわる
const starG7 = (s, c = '#ffe27a') => {
  const g = new T.Group(),
    m = new T.Mesh(
      part(star(0.9 * s, 0.4 * s), { c, t: '#fffbe0', k: 1.3 }),
      new T.MeshBasicMaterial({ vertexColors: true, fog: false }),
    ),
    tr = new T.Mesh(
      new T.ConeGeometry(0.55 * s, 7 * s, 14, 1, true).translate(0, 3.7 * s, 0),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        uniforms: { c: { value: C(c) } },
        vertexShader: 'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying float v;uniform vec3 c;void main(){gl_FragColor=vec4(c,pow(1.-v,1.8)*.6);}',
      }),
    );
  g.add(m, tr);
  g.m = m;
  return g;
};
function shardGame() {
  const at = MO(...HCL[1]),
    c = MO(0, -74),
    g = new T.Group(),
    L = range(6).map((i) => {
      const m = starG7(1.25, NEON[i % 5]);
      g.add(m);
      return { m, y: 60 + i * 9, x: 0, z: 0, n: 1 };
    });
  scene.add(g);
  let n = 0,
    T0 = 0,
    tip = 0;
  const drop = (s) => {
    const a = Math.random() * TAU,
      d = 3 + Math.random() * 11;
    s.x = P.pos.x + Math.cos(a) * d;
    s.z = P.pos.z + Math.sin(a) * d;
    s.y = 46 + Math.random() * 26;
  };
  L.forEach(drop);
  L.forEach((s, i) => (s.y += i * 10));
  setTimeout(needUro, 60);
  toast('流れ星が ひくく 落ちてきたら「時をとめる」！ とまった星に さわろう');
  const o = {
    txt: '',
    tgt: null,
    end: () => scene.remove(g),
    step(dt, t) {
      T0 += dt;
      const fz = frozen(),
        v = Math.max(13, 32 - T0 * 0.22);
      o.txt = `かけら ${n}/5`;
      let best = null;
      for (const s of L) {
        const h = height(s.x, s.z);
        if (!fz) s.y -= v * dt;
        if (s.y < h) puff(V3(s.x, h + 0.2, s.z), 14, ['#fff', '#ffe27a'], { s: 4, vy: 3 }), drop(s);
        s.m.position.set(s.x, s.y, s.z);
        s.m.m.rotation.y = t * 2;
        const d = hyp(s.x - P.pos.x, s.z - P.pos.z),
          dy = s.y - P.pos.y - 1;
        if (fz && s.y - h < 11 && (!best || d < best.d)) best = { d, p: s.m.position };
        if (d < 2.8 && Math.abs(dy) < 3) {
          if (fz) {
            n++;
            puff(s.m.position, 40, ['#ffe27a', '#fff', '#8fe8ff'], { s: 4, vy: 3, sh: 1, sz: 0.3 });
            note_([523, 659, 784, 1047, 1319][n - 1] || 1319, 0, 0.9, 0.14);
            Snd.play('got');
            drop(s);
            if (n >= 5) return void winMini();
          } else if (!tip) (tip = 4), toast('はやすぎて つかめない！ とめてから さわろう');
        }
      }
      tip = Math.max(0, tip - dt);
      o.tgt = best?.p || null;
      if (hyp(P.pos.x - c.x, P.pos.z - c.z) > 44) o.tgt = c;
      if (!onUro() && !o.w) (o.w = 1), toast('ウロボロスに のると、時を とめられるよ'), setTimeout(() => (o.w = 0), 9000);
    },
  };
  return o;
}

// ---- いん石の海 ---- 奥へ 奥へと とびながら、流れる いん石の川を 時止めで ぬける
// 川: [手まえ, 奥ゆき, 流れる向き, 速さ, ことば]
const RIV7 = [
  [70, 46, [1, 0.12, 0], 30, '左から、いん石の川！'],
  [165, 50, [-0.35, -1, 0], 31, '上から ふってくる！'],
  [264, 54, [-1, 0.25, 0], 36, 'こんどは 右から！ はやいぞ'],
  [366, 62, [0.12, 0, 1], 44, '正面から とんでくる！！'],
];
const FEND = 478,
  FW = 34; // 流れる はばの 半分
function startFlight() {
  mountOff(1);
  closePanel();
  const g = new T.Group(),
    O = MO(0, 0).setY(900),
    ship = new T.Group(),
    r = new T.Mesh(merge(rocketP()), propMat),
    u = mythModel('x_toki', 2.1),
    R_ = rng((Math.random() * 1e6) | 0),
    ROCK = range(3).map((k) => {
      // でこぼこの いん石 3しゅるい
      const q = new T.IcosahedronGeometry(1, 2),
        p = q.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          n = 1 + noise(x * 1.6 + k * 9, y * 1.6 + z * 1.3) * 0.3 + noise(x * 3.6 + k, z * 3.6 + y * 2) * 0.12;
        p.setXYZ(i, x * n, y * n * 0.92, z * n);
      }
      q.computeVertexNormals();
      return part(q, { c: ['#6a5c8c', '#7c6a78', '#5a6a94'][k], t: ['#c4b4e4', '#dcc4b8', '#b0c8ec'][k] });
    }),
    L = [];
  // 川の いん石。たがいに すき間が あくように おく
  RIV7.forEach(([z0, dp, d], w) => {
    const V = V3(...d).normalize(),
      along = d[2] ? dp / 2 : FW,
      A = [];
    for (let q = 0; q < 5000 && A.length < (d[2] ? 34 : 74); q++) {
      const s = 1.1 + R_() ** 2 * 1.9,
        p = d[2]
          ? [(R_() * 2 - 1) * 13, (R_() * 2 - 1) * 12, R_() * dp]
          : Math.abs(d[0]) > 0.6
            ? [(R_() * 2 - 1) * FW, (R_() * 2 - 1) * 12.5, R_() * dp]
            : [(R_() * 2 - 1) * 14, (R_() * 2 - 1) * FW, R_() * dp];
      if (A.some((o) => hyp(o.p[0] - p[0], o.p[1] - p[1], o.p[2] - p[2]) < o.s + s + 3.5)) continue;
      A.push({ p, s, w, V, along });
    }
    L.push(...A);
  });
  // 川と川のあいだに うかぶ、ゆっくりの いん石
  for (let q = 0; q < 900 && L.filter((o) => o.w < 0).length < 46; q++) {
    const z = 24 + R_() * (FEND - 40),
      far = R_() < 0.72,
      a = R_() * TAU,
      e = far ? 17 + R_() * 30 : R_() * 11,
      s = far ? 2.5 + R_() * 5.5 : 1.2 + R_() * 1.6;
    if (!far && RIV7.some(([z0, dp]) => z > z0 - 14 && z < z0 + dp + 8)) continue;
    L.push({ p: [Math.cos(a) * e, Math.sin(a) * e, z], s, w: -1, d: R_() * TAU });
  }
  const im = ROCK.map((q, k) => {
    const n = L.filter((_, i) => i % 3 == k).length,
      m = new T.InstancedMesh(q, M_('#ffffff', { v: 1, r: 1 }), n);
    m.frustumCulled = false;
    g.add(m);
    return m;
  });
  L.forEach((o, i) => {
    o.i = i;
    o.x = o.y = o.z = 0;
    o.t = [R_() * 6, R_() * 6, (R_() - 0.5) * 1.6];
  });
  // 奥ゆきが わかるように、星のちり
  const dust = new T.Points(
    new T.BufferGeometry().setAttribute(
      'position',
      new T.Float32BufferAttribute(
        range(900).flatMap(() => {
          const a = R_() * TAU,
            e = 5 + R_() * 40;
          return [Math.cos(a) * e, Math.sin(a) * e, -R_() * (FEND + 60)];
        }),
        3,
      ),
    ),
    new T.PointsMaterial({ color: '#cfe0ff', size: 0.22, transparent: true, opacity: 0.8, fog: false }),
  );
  dust.frustumCulled = false;
  g.add(dust);
  // 道しるべの しんじゅ
  const PE = [
    [34, 5, 3],
    [132, -4, 4],
    [232, 5, -3],
    [338, -5, 2],
    [446, 0, 0],
  ].flatMap(([z, a, b]) =>
    range(5).map((k) => {
      const m = new T.Mesh(sph(0.4, 18, 12), new T.MeshBasicMaterial({ color: '#ffe9f4' }));
      m.position.set(a * Math.cos(k * 0.5) + k * 0.4, b + Math.sin(k * 0.9) * 1.6, -(z + k * 3.6));
      g.add(m);
      return m;
    }),
  );
  r.geometry.translate(0, -4, 0);
  r.rotation.x = -Math.PI / 2;
  r.scale.setScalar(0.34);
  u.q.rotation.y = Math.PI / 2;
  u.q.position.set(0, -1.45, 0.3);
  ship.add(r, u.q);
  g.add(ship);
  g.position.copy(O);
  scene.add(g);
  let bar = $('#g7');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'g7';
    bar.innerHTML = '<b>時を とめる力</b><i><u></u></i><span></span>';
    document.body.append(bar);
  }
  bar.hidden = false;
  document.body.classList.add('fly7');
  let x = 0,
    y = 0,
    z = 0,
    t0 = 0,
    bump = 0,
    help = 0,
    safe = 0,
    wild = 0,
    said = -1,
    w = 0,
    en = 1,
    vz = 0,
    pe = 0;
  const f = (G.fly7 = { hold: 0, L, at: [0, 0, 0] });
  P.ride = { from: P.pos.clone(), tw: step7 };
  P.vel.set(0, 0, 0);
  hero.g.visible = false;
  toast(`${touch ? 'スティック' : 'WASD'}で よけながら すすもう。いん石の川は「時をとめる」${touch ? '' : '（T）'}で！`);
  G.sky6 = {
    cam(dt) {
      cam.position.set(O.x + x * 0.72, O.y + y * 0.72 + 2.6, O.z - z + (VW < VH ? 15 : 11.5));
      if (bump > 0)
        (cam.position.x += (Math.random() - 0.5) * bump * 0.8), (cam.position.y += (Math.random() - 0.5) * bump * 0.8);
      cam.lookAt(O.x + x * 0.86, O.y + y * 0.86, O.z - z - 26);
    },
  };
  // いん石の いまの場所
  const place7 = () => {
    for (const o of L) {
      if (o.w < 0) {
        o.x = o.p[0] + Math.sin(w * 0.5 + o.d) * 1.2;
        o.y = o.p[1] + Math.cos(w * 0.4 + o.d) * 1.2;
        o.z = o.p[2];
        o.k = 1;
      } else {
        const [z0, dp, , v] = RIV7[o.w],
          m = w * v,
          W = o.along * 2;
        if (o.V.z > 0.5) {
          const q = (((o.p[2] - m) % W) + W) % W;
          (o.x = o.p[0]), (o.y = o.p[1]), (o.z = z0 + q), (o.k = sstep(0, 3, q) * sstep(W, W - 5, q));
        } else {
          const h = Math.abs(o.V.x) > 0.6,
            q = (((((h ? o.p[0] : o.p[1]) + FW + m * Math.sign(h ? o.V.x : o.V.y)) % W) + W) % W) - FW;
          o.x = h ? q : o.p[0] + q * 0.35;
          o.y = h ? o.p[1] + q * o.V.y * Math.sign(o.V.x) : q;
          o.z = z0 + o.p[2];
          o.k = sstep(FW, FW - 5, Math.abs(q));
        }
      }
      const s = o.s * (o.k || 0.001);
      _e7.set(o.t[0] + w * o.t[2], o.t[1] + w * o.t[2] * 0.7, 0);
      im[o.i % 3].setMatrixAt((o.i / 3) | 0, _m7.compose(_v.set(o.x, o.y, -o.z), _q7.setFromEuler(_e7), _s7.setScalar(s)));
    }
    im.forEach((m) => (m.instanceMatrix.needsUpdate = true));
  };
  function step7(dt) {
    t0 += dt;
    if (!f.e) fade(1 - sstep(0.1, 1, t0));
    P.pos.set(O.x, O.y, O.z - z);
    P.biome = 'moon';
    const ix = clamp((K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + In.x + GP[0].x, -1, 1),
      iy = clamp((K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + In.y + GP[0].y, -1, 1);
    // 時を とめる力: とめると へり、うごかすと もどる
    if (f.hold) {
      en = Math.max(0, en - dt / (8.5 + help * 1.5));
      if (!en) (f.hold = 0), Snd.play('no'), toast('時を とめる力が きれた！ すこし 待とう');
    } else en = Math.min(1, en + dt / 3.2);
    if (!f.hold) w += dt;
    place7();
    const sp = 13;
    x = clamp(x + ix * sp * dt, -11, 11);
    y = clamp(y + iy * sp * dt, -10, 10);
    bump = Math.max(0, bump - dt * 1.3);
    safe = Math.max(0, safe - dt);
    const k = RIV7.findIndex(([z0, dp]) => z > z0 - 1 && z < z0 + dp),
      nx = RIV7.findIndex(([z0]) => z < z0 && z > z0 - 34);
    vz = lerp(vz, bump > 0.35 ? -20 : f.hold ? 12.5 - help : nx >= 0 ? 12 : 19, Math.min(1, dt * 4));
    z = Math.max(0, z + vz * dt);
    if (nx >= 0 && said < nx) (said = nx), toast(`${RIV7[nx][4]} 手まえで 時を とめよう`), Snd.play('bell');
    ship.position.set(x, y, -z);
    ship.rotation.set(iy * 0.22, -ix * 0.12, -ix * 0.4);
    ship.visible = !(safe > 0 && Math.sin(t0 * 40) > 0.3);
    const h = S.time * 24 + 6;
    u.hands.h[0].rotation.x = (h % 1) * TAU + (f.hold ? 0 : t0 * 2);
    u.hands.h[1].rotation.x = (h / 12) * TAU + (f.hold ? 0 : t0 * 0.3);
    if (Math.random() < 0.7)
      puff(V3(O.x + x, O.y + y, O.z - z + 1.8), 1, f.hold ? ['#c8a0ff', '#fff'] : ['#ffb84a', '#ff7a3a', '#fff0b0'], {
        s: 0.6,
        vy: 0,
        g: 0,
        l: 0.4,
        sz: 0.34,
      });
    PE.forEach((m) => {
      if (-m.position.z < z - 1.5) m.visible = false; // 通りすぎたら けす
      if (!m.visible || hyp(m.position.x - x, m.position.y - y, m.position.z + z) > 2.6) return;
      m.visible = false;
      note_(784 * 2 ** ((pe++ % 5) / 6), 0, 0.5, 0.1);
      getPearl(1);
      puff(V3(O.x + x, O.y + y, O.z - z), 8, ['#fff', '#ffc7de'], { s: 3, vy: 1 });
    });
    // 川の中で 時が うごいていると、かならず いん石に はじかれる
    wild = k >= 0 && !f.hold ? wild + dt : 0;
    let hit = null;
    if (!safe && !f.e)
      for (const o of L)
        if (o.k > 0.6 && Math.abs(o.z - z) < o.s + 2 && hyp(o.x - x, o.y - y, o.z - z) < o.s * 0.92 + 1.15) hit = o;
    if ((hit || wild > 0.45) && !f.e) {
      const live = !f.hold;
      bump = 1;
      safe = 1.1;
      wild = 0;
      if (k >= 0) (z = Math.max(z - 3, RIV7[k][0] - 16)), (help = Math.min(4, help + 1));
      vz = -20;
      f.hold = 0;
      en = Math.max(en, 0.75);
      f.hit = (f.hit || 0) + 1;
      Snd.play('no');
      puff(V3(O.x + x, O.y + y, O.z - z - 3), 34, ['#c8bce0', '#fff', '#ffb84a'], { s: 7, vy: 2 });
      toast(
        k < 0
          ? 'ゴツン！ いん石を よけて すすもう'
          : live
            ? 'ゴツン！ 流れが はやすぎる。川の 手まえで 時を とめよう'
            : 'おしい！ 止まっている いん石の 間を、ぬっていこう',
      );
    }
    const past = RIV7.filter(([z0, dp]) => z > z0 + dp + 1).length;
    if (past > (f.i || 0)) {
      f.i = past;
      help = 0;
      Snd.play('pearl');
      [523, 659, 784].forEach((q, i) => note_(q * (1 + past * 0.12), i * 0.09, 0.8, 0.1));
      toast(
        past < RIV7.length
          ? `ぬけた！ いん石の川、あと ${RIV7.length - past}つ`
          : 'ぜんぶ ぬけた！ 前に、大きな あかりが 見える……！',
      );
    }
    f.at = [x, y, z];
    f.w = w;
    f.en = en;
    bar.children[1].firstChild.style.width = en * 100 + '%';
    bar.classList.toggle('on', !!f.hold);
    bar.classList.toggle('low', en < 0.3);
    bar.lastChild.textContent = `のこり ${Math.max(0, Math.ceil((FEND - z) / 10) * 10)}km`;
    if (z >= FEND) {
      f.e = (f.e || 0) + dt;
      fade(sstep(0.4, 1.8, f.e));
      if (f.e > 2) land();
    }
  }
  f.set = (a, b) => ((x = a), (y = b));
  function land() {
    scene.remove(g);
    im.forEach((m) => m.dispose());
    bar.hidden = true;
    document.body.classList.remove('fly7');
    G.fly7 = G.sky6 = P.ride = null;
    hero.g.visible = true;
    S.mini.h3 = S.mini.star = S.way[HWAY] = 1;
    const p = HS(HLAND[0], HLAND[1] - 9, 0.2);
    P.pos.copy(p);
    P.yaw = Math.PI;
    Cam.yaw = 0;
    if (!DG.star) buildDim('star');
    P.biome = 'star';
    petSnap();
    if (P2.on) p2snap();
    save(1);
    const hi = () => HS(0, 10, 14);
    scene7(
      [
        [0.1, () => (fade(0), Snd.play('win'), capt('輪のある星の となり——'))],
        [3.4, () => capt('「あたらしい星」は、光に みちた、大きな みやこに なっていた')],
        [8.4, () => fade(1)],
        [8.9, () => 0],
      ],
      orbit(hi, 118, 84, 0.4, 0.07, 4),
      () => {
        toast('あたらしい星に ついた！ あんないロボの ピコと 話してみよう');
        hud();
      },
    );
  }
}

// ---- 光のかべ ----
let side7 = null;
function wallStep() {
  // かべは いつでも ある。すき間からしか 通れない
  const c = HS(...HMUS),
    dx = P.pos.x - c.x,
    dz = P.pos.z - c.z,
    r = hyp(dx, dz) || 0.01,
    a = Math.atan2(dx, dz);
  if (S.mini.h5 || LIT7.v < 0.5 || r > 40 || P.ride) return void (side7 = null);
  side7 ??= WALL7.map(([R]) => r > R);
  WALL7.forEach(([R, gap], i) => {
    const out = r > R;
    if (out == side7[i]) return;
    const w = a - wallA(i),
      gapped = Math.abs(Math.atan2(Math.sin(w), Math.cos(w))) < gap - 0.05,
      ok = gapped && frozen();
    if (ok) {
      side7[i] = out;
      if (!out) note_([784, 988, 1319][i], 0, 0.8, 0.12), puff(P.pos, 24, [WALL7[i][3], '#fff'], { s: 4, vy: 3 });
      return;
    }
    const q = side7[i] ? R + 0.12 : R - 0.12;
    P.pos.x = c.x + (dx / r) * q;
    P.pos.z = c.z + (dz / r) * q;
    if (tick % 12 == 0) puff(V3(P.pos.x, P.pos.y + 1, P.pos.z), 6, [WALL7[i][3], '#fff'], { s: 3, vy: 2 });
    if (!frozen() && tick > (G.wt7 || 0))
      (G.wt7 = tick + 260), toast('かべが はやすぎて、はじきかえされる！ ウロボロスで 時を とめよう');
  });
}
// 日記。台のそばで いつでも 読める。はじめて 読むと、光のかべが とまる
function readDiary() {
  const first = st('h5') == 1 && !S.mini.h5;
  if (first) {
    if (G.mini?.id == 'h5') winMini();
    else (S.mini.h5 = 1), (P.dance = 2), Snd.play('win'), hud(), save(1);
    if (S.past.hold) toggleHold();
  }
  setTimeout(
    () =>
      !talk.on &&
      say(
        'ウルの日記',
        [
          '「ついて 一日め。くらい。さむい。でも、ぼくが 光ると、みんなが わらった」',
          '「ついて 三日め。きょうも うぱの夢を 見た。なまえを よんだら、目が さめちゃった」',
          '「ついて 七日め。灯台の下で 空を 見ていたら、うしろが 急に 明るくなった」',
          '……つぎの ページは、にじんで よめない。なみだの あとだ。',
          'さいごの ページ。「時をとめられる ともだちへ。——はやく 来てね。灯台の 前で、まってる」',
          ...(end7()
            ? [
                '（いちばん うしろに、あたらしい ページが ふえている）',
                '「きょうも うぱが 来てくれた。わっかと、三人で 星を見た。……あしたは、なにして あそぼうかな」',
              ]
            : []),
        ],
        () => (hud(), save(1), first && toast('ノア館長に 話しかけよう')),
      ),
    first ? 900 : 0,
  );
}
function wallGame() {
  const at = HS(...HMUS);
  setTimeout(needUro, 60);
  toast('すき間が 目のまえに 来たら「時をとめる」！ とまっている間に 通りぬけよう');
  const o = {
    txt: '',
    tgt: at,
    step() {
      const n = side7 ? side7.filter((v) => !v).length : 0;
      o.txt = `光のかべ ${n}/3`;
      if (hyp(at.x - P.pos.x, at.z - P.pos.z) < 3.4 && !talk.on) readDiary();
    },
  };
  return o;
}

// ---- 村の ランタン ----
const lanP = () => [
  part(cyl(0.09, 0.12, 2.3, 7), { c: '#6a4a34', t: '#a87f5a', p: [0, 1.15, 0] }),
  part(cyl(0.3, 0.24, 0.12, 10), { c: '#6a4a34', p: [0, 2.3, 0] }),
  part(cone(0.42, 0.34, 8), { c: '#8a5a3a', t: '#c88a5a', p: [0, 3, 0] }),
  ...range(4).map((i) =>
    part(cyl(0.025, 0.025, 0.55, 5), { c: '#6a4a34', p: [Math.cos(i * 1.57) * 0.26, 2.6, Math.sin(i * 1.57) * 0.26] }),
  ),
];
let lan7 = null;
function buildLan() {
  const g = new T.Group();
  lan7 = HLAN.map(([x, z], i) => {
    const m = new T.Mesh(merge(lanP()), propMat),
      l = new T.Mesh(sph(0.24, 14, 10), new T.MeshBasicMaterial({ color: '#ffdf8a', fog: false }));
    m.position.copy(H0(x, z));
    m.position.x -= DIM.star0.x;
    l.position.set(0, 2.6, 0);
    m.add(l);
    m.castShadow = true;
    g.add(m);
    return { m, l, v: 0, p: H0(x, z) };
  });
  DG.star0.add(g);
}
function lanGame() {
  if (!lan7) buildLan();
  lan7.forEach((q) => (q.v = 0));
  let was = 0;
  toast('「ひかり」をつけて ランタンに 近づこう。でも、すぐに 消えちゃう……。火が 消えないように できないかな？');
  setTimeout(needUro, 60);
  const o = {
    txt: '',
    tgt: null,
    step(dt) {
      const fz = frozen();
      let n = 0,
        nx = null;
      for (const q of lan7) {
        const d = q.p.distanceTo(P.pos);
        if (P.light && d < 5 && q.v < 0.9) {
          if (q.v <= 0)
            note_(660 + n * 90, 0, 0.7, 0.12), puff(V3(q.p.x, q.p.y + 2.6, q.p.z), 24, ['#ffe27a', '#fff'], { s: 2.5, vy: 2 });
          q.v = 1;
        } else if (!fz && q.v > 0) q.v -= dt / 2.2;
        if (q.v > 0) n++;
        else if (!nx || d < nx.d) nx = { d, p: q.p };
      }
      o.txt = `ランタン ${n}/6`;
      o.tgt = nx?.p || null;
      if (n < was && !o.tip) (o.tip = 1), toast('さいしょの ランタンが 消えちゃった！ 時を とめていれば、火も 消えないよ');
      was = n;
      if (n == 6) winMini();
    },
  };
  return o;
}

// ---- 流れ星の かいだん ----
function stairGame() {
  const c = H0(...HLH),
    g = new T.Group(),
    H_ = 30,
    top = lhTop(),
    L = range(10).map((i) => {
      const m = starG7(2.2, i % 2 ? '#ffe27a' : '#8fe8ff'),
        a = i * 0.88,
        p = { x: c.x + Math.sin(a) * 7.6, z: c.z + Math.cos(a) * 7.6, y: 0, r: 2.1 };
      m.m.rotation.x = -Math.PI / 2;
      g.add(m);
      platforms.push(p);
      return { m, p, o: i * 3 };
    });
  scene.add(g);
  let w = 0,
    T0 = 0,
    lit = 0;
  setTimeout(needUro, 60);
  toast('流れ星を とめると、足場に なるよ。ジャンプで てっぺんへ！');
  const o = {
    txt: '',
    tgt: V3(c.x, top, c.z),
    end() {
      scene.remove(g);
      for (const q of L) platforms.splice(platforms.indexOf(q.p), 1);
    },
    near(cc, D) {
      if (P.pos.y > top - 1.5 && hyp(P.pos.x - c.x, P.pos.z - c.z) < 4.5)
        cc(D(P.pos.x, P.pos.y, P.pos.z), 'ひかりで 灯台を ともす', () => {
          if (lit) return;
          lit = 1;
          P.light = 1;
          winMini();
          litScene();
        });
    },
    step(dt, t) {
      T0 += dt;
      if (!frozen()) w += dt * Math.max(4.5, 11 - T0 * 0.05);
      if (P.mt && !P.mt.d.era) mountOff(1), toast('上は 風が つよくて とべない！ 流れ星を 足場に しよう');
      const up = P.pos.y > top - 1.5;
      o.txt = up ? 'てっぺんに ついた！' : `のこり ${Math.max(0, Math.round(top - P.pos.y))}m`;
      for (const q of L) {
        const h = (((q.o - w) % H_) + H_) % H_;
        q.p.y = c.y - 3 + h;
        q.m.position.set(q.p.x, q.p.y - 0.25, q.p.z);
        q.m.m.rotation.z = frozen() ? q.m.m.rotation.z : t * 1.5;
        q.m.children[1].visible = !frozen();
        q.m.visible = q.p.y > c.y - 1.5;
      }
    },
  };
  return o;
}
function litScene() {
  const at = () => H0(HLH[0], HLH[1], 15);
  setTimeout(() => {
    scene7(
      [
        [0.1, () => (chime7(), capt('……ぽっ。'))],
        [2, () => capt('ちいさな ひかりが、光の実を とおって、村じゅうに ひろがっていく')],
        [6.5, () => capt('「あかるい……」「見て、空まで とどいてる！」')],
        [10.5, () => capt('')],
        [11, () => fade(1)],
        [
          11.6,
          () => {
            const p = H0(HLH[0] + 3, HLH[1] + 12, 0.1);
            P.pos.copy(p);
          },
        ],
      ],
      (t) => {
        const q = at(),
          a = 0.35 + t * 0.07;
        cam.position.set(q.x + Math.sin(a) * 46, q.y + 5, q.z + Math.cos(a) * 46);
        cam.lookAt(q.x, q.y + 3, q.z);
      },
      () => (toast('ウルに 話しかけよう'), hud(), save(1)),
    );
  }, 700);
}

// ---- 手紙を むすぶ ----
function letterStar() {
  const c = H0(HLH[0], HLH[1] + 16),
    m = starG7(2, '#ffe27a'),
    env = new T.Mesh(
      merge([
        part(box(0.9, 0.6, 0.08), { c: '#fff6e0', p: [0, 0, 0] }),
        part(cone(0.48, 0.34, 3), { c: '#ffd8c0', p: [0, 0.1, 0.05], r: [0, 0, Math.PI], s: [1, 1, 0.1] }),
        part(sph(0.09, 10, 8), { c: '#ff6a8a', p: [0, 0, 0.07] }),
      ]),
      propMat,
    );
  env.scale.setScalar(1.6);
  env.visible = false;
  m.children[1].rotation.z = -Math.PI / 2;
  scene.add(m, env);
  let s = -40,
    tied = 0,
    out = 0,
    T0 = 0;
  setTimeout(needUro, 60);
  toast('ひくく とんでくる 流れ星を とめて、手紙を むすぼう');
  const o = {
    txt: '',
    tgt: c,
    end: () => scene.remove(m, env),
    step(dt, t) {
      T0 += dt;
      const fz = frozen();
      if (!fz) s += dt * (tied ? 10 + out * 46 : Math.max(17, 34 - T0 * 0.4));
      if (s > 42 && !tied) s = -46;
      const y = c.y + 5.5 + (tied ? Math.max(0, s - o.s0) ** 1.5 * 0.35 : Math.sin(s * 0.05) * 1);
      m.position.set(c.x + s, y, c.z);
      m.m.rotation.z = t * 2;
      o.txt = tied ? (fz ? '時を うごかすと、とんでいくよ' : '……いってらっしゃい') : '流れ星を とめよう';
      o.tgt = fz ? m.position : c;
      if (tied) {
        env.visible = true;
        env.position.set(m.position.x - 1.2, m.position.y - 1.1, m.position.z + 0.3);
        env.rotation.y = t;
        if (!fz) {
          out += dt;
          if (Math.random() < dt * 40)
            puff(m.position, 1, ['#ffe27a', '#fff', '#8fe8ff'], { s: 0.6, vy: 0, g: 0, l: 1.6, sz: 0.4, sh: 1 });
          if (out > 3.2) winMini(), send7();
        }
        return;
      }
      if (fz && hyp(m.position.x - P.pos.x, m.position.z - P.pos.z) < 4 && Math.abs(m.position.y - P.pos.y - 1) < 4) {
        tied = 1;
        o.s0 = s;
        Snd.play('got');
        chime7();
        puff(m.position, 50, ['#ffe27a', '#fff', '#ff9cc0'], { s: 4, vy: 3 });
        toast('むすべた！ さあ、時を うごかそう');
      }
    },
  };
  return o;
}
function send7() {
  const c = H0(HLH[0], HLH[1] + 10, 6);
  setTimeout(
    () =>
      scene7(
        [
          [0.1, () => capt('手紙を のせた 流れ星は、夜空を ひとすじ、まっすぐに')],
          [4.5, () => capt('千年の 空を こえて。石の番人が 待つ、あの島へ——')],
          [9, () => capt('')],
          [9.6, () => 0],
        ],
        (t) => {
          cam.position.set(c.x - 4, c.y + 1, c.z + 13);
          cam.lookAt(c.x + 30, c.y + 14 + t * 3, c.z - 50);
          if (Math.random() < 0.5) {
            const u = t * 0.12;
            puff(V3(c.x + 20 + u * 90, c.y + 16 + u * 70, c.z - 46 - u * 60), 2, ['#fff', '#ffe27a'], {
              s: 0.4,
              vy: 0,
              g: 0,
              l: 1.8,
              sz: 1.1,
              sh: 1,
            });
          }
        },
        () => (toast('ウルに 話しかけよう'), hud()),
      ),
    700,
  );
}

Object.assign(MG, {
  h1: { label: '手がかりを さがす', at: () => MO(3, 46), go: () => spotGame(SP1, null, '手がかり'), r: 190, once: 1 },
  h2: { label: '流れ星を とめる', at: () => MO(0, -78), go: shardGame, r: 75 },
  h4: { label: 'めいしょを まわる', at: () => HS(4, 94), go: () => spotGame(SP4, null, 'めいしょ'), r: 260, once: 1 },
  h5: { label: '光のかべに いどむ', at: () => HS(HMUS[0], HMUS[1] + 19), go: wallGame, r: 60, once: 1 },
  h7: { label: 'ランタンを ともしはじめる', at: () => H0(-3, 22), go: lanGame, r: 80 },
  h9: { label: '星の かいだんを のぼる', at: () => H0(HLH[0], HLH[1] + 10), go: stairGame, r: 50 },
  h14: { label: '手紙を むすびに いく', at: () => H0(HLH[0], HLH[1] + 14), go: letterStar, r: 70, once: 1 },
});
for (const k of ['h1', 'h4']) ONS[k] = () => setTimeout(() => st(k) == 1 && !G.mini && startMini(k), 500);
ONS.h2 = () => toast('「星見のおか」の 天文台へ 行こう');
ONS.h12 = () => toast('ピコの いる みやこへ、いそごう！');
ONR.h6 = () => {
  S.way[HWAY + 2] = 1;
  chime7();
  if (ul7) puff(V3(P.pos.x, P.pos.y + 1.4, P.pos.z), 70, ['#ffe27a', '#fff', '#ff9cc0'], { s: 4, vy: 4, sh: 2, sz: 0.3 });
};
ONR.h14 = () => {
  giveFurn('h7_lamp');
  giveFurn('nui_piko');
  setTimeout(() => toast('ウロボロスに のれば、いつでも ウルに 会えるよ！'), 2600);
};
// 頭の まるみに そわせた、光る まど。[左右 -1〜1, 上下 0〜1] の 点を ならべて はる
const visorG = (h0, h1, w, up) => {
  const X = 36,
    Y = 8,
    g = new T.PlaneGeometry(1, 1, X, Y),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i) * 2,
      v = a.getY(i) + 0.5,
      y = lerp(h0 + 0.05 * u ** 4, h1 - 0.05 * u ** 4, v),
      p = onHead(u * w, y, up + 0.05 * Math.sin(v * Math.PI));
    a.setXYZ(i, ...(p.isVector3 ? p.toArray() : p));
  }
  g.computeVertexNormals();
  return g;
};
const visorLine = (y, w, up, r, c) => {
  const L = range(25).map((i) => {
    const u = i / 12 - 1,
      p = onHead(u * w, y(u), up);
    return p.isVector3 ? p.toArray() : p;
  });
  return mesh(curve(L, r), c);
};
ITEMS.h7_visor = ei('みらいの バイザー', 'face', (f) =>
  f(
    'head',
    grp(
      mesh(visorG(-0.08, 0.18, 0.56, 1.1), M_('#4fe0ff', { e: 0.55, a: 0.55, d: 1, r: 0.12 })),
      visorLine((u) => 0.18 - 0.05 * u ** 4, 0.56, 1.13, 0.022, M_('#fdfbff', { r: 0.3, e: 0.25 })),
      visorLine((u) => -0.08 + 0.05 * u ** 4, 0.56, 1.13, 0.016, M_('#ff8fd8', { e: 0.9 })),
      // まどに うつる 光の もよう
      visorLine(() => 0.1, 0.16, 1.18, 0.007, M_('#eaffff', { e: 1 })),
      visorLine(() => 0.075, 0.09, 1.18, 0.006, M_('#ffe27a', { e: 1 })),
      LRm((s) => {
        const p = onHead(s * 0.6, 0.03, 1.08),
          q = p.isVector3 ? p.toArray() : p;
        return grp(
          mesh(sph(0.085, 16, 12), M_('#fdfbff', { r: 0.3, e: 0.2 }), q),
          mesh(sph(0.05, 12, 9), M_('#ff8fd8', { e: 0.9 }), [q[0] + s * 0.055, q[1], q[2] + 0.02]),
        );
      }),
    ),
  ),
);
ITEMS.h7_cape = ei('よぞらの マント', 'back', (f) =>
  f(
    'torso',
    grp(
      mesh(tor(0.3, 0.05, 8, 30), M_('#ffd86a', { m: 0.3 }), [0, 0.74, 0], [Math.PI / 2 + 0.1, 0, 0]),
      mesh(
        new T.CylinderGeometry(0.3, 0.66, 0.78, 26, 1, true, Math.PI - 1.15, 2.3),
        M_('#3a3a9a', { d: 1, e: 0.18 }),
        [0, 0.4, -0.04],
      ),
      rg(9).map((i) => {
        const a = Math.PI - 0.95 + (i % 5) * 0.46,
          y = 0.12 + (i % 3) * 0.2,
          r = 0.66 - y * 0.42;
        return mesh(
          star(0.055, 0.024),
          M_('#ffe27a', { e: 0.9 }),
          [Math.sin(a) * r, y + 0.04, Math.cos(a) * r - 0.05],
          [0, a, 0],
        );
      }),
    ),
  ),
);
ITEMS.h7_halo = ei('おそろいの 星の輪', 'head', (f) =>
  f(
    'head',
    mesh(tor(0.4, 0.03, 8, 44), M_('#ffe27a', { e: 0.9 }), [0, 0.74, 0], [Math.PI / 2 - 0.15, 0, 0]),
    grp(
      rg(5).map((i) =>
        mesh(
          star(0.085, 0.038),
          M_(['#ffe27a', '#8fe8ff', '#ff9cc0', '#fff', '#c8a0ff'][i], { e: 0.9 }),
          [Math.sin(i * 1.257) * 0.4, 0.74 + Math.cos(i * 1.257) * 0.06, Math.cos(i * 1.257) * 0.4],
          [0, i * 1.257, 0],
        ),
      ),
    ),
  ),
);
FURN.h7_lamp = Object.assign(
  [
    'ウルの灯台の おきもの',
    null,
    0.4,
    () => [
      ...lightP(1).map((q) => q.scale(0.072, 0.072, 0.072)),
      litPart(sph(0.13, 16, 12), { c: '#fff0a8', k: 1.5, p: [0, 1.74, 0] }),
    ],
  ],
  { cat: 'prize' },
);
FURN.nui_piko = Object.assign(['ピコの ぬいぐるみ', null, 0.35, () => robotP().map((q) => q.scale(0.62, 0.62, 0.62))], {
  cat: 'prize',
});

// ---- 近くで できること ----
function saikaiNear(c, D) {
  if (P.room || G.mini || G.sky6) return;
  const k = dimOf(P.pos.x);
  if (k == 'star' && st('h5')) {
    const p = HS(...HMUS);
    c(D(p.x, p.y, p.z) - 0.8, 'ウルの日記を 読む', readDiary);
  }
  if (k == 'moon' && st('h3') == 1 && !S.mini.star) {
    const p = LAND.moon();
    c(D(p.x, p.y, p.z) - 2.4, 'ロケットで 出発する', startFlight);
  }
  if (k == 'star0' && (tourL() || st('h12') == 1) && !P.mt?.era) {
    const p = H0(HLH[0], HLH[1] + 9);
    c(D(p.x, p.y, p.z) - 5, 'ウルと 千年あとへ わたる', goEra7);
  }
  if (k == 'star0' && st('h8') == 1 && !S.mini.h8s) {
    const p = H0(...HSEED);
    c(D(p.x, p.y, p.z) - 1.5, '光の木の たねを うえる', () => {
      S.mini.h8s = 1;
      Snd.play('win');
      P.dance = 2;
      puff(p, 40, ['#8affc0', '#ffe27a', '#a8a0ff'], { s: 3, vy: 5 });
      toast('たねを うえた！ ……千年あとには、どうなっているかな');
      hud();
      save(1);
    });
  }
  if (k == 'star' && st('h8') == 1 && S.mini.h8s && !S.mini.h8) {
    const p = HS(...HSEED);
    c(D(p.x, p.y, p.z) - 2.5, '「光の実」を もらう', () => {
      S.mini.h8 = 1;
      Snd.play('win');
      P.dance = 2;
      puff(V3(p.x, p.y + 6, p.z), 70, ['#ffe27a', '#fff', '#a8a0ff', '#8affc0'], { s: 5, vy: 3 });
      toast('「光の実」を 手に入れた！ 千年まえの 大工のガドに とどけよう');
      hud();
      save(1);
    });
  }
}

// ---- 毎フレーム ----
function sync7() {
  const n = npcs.ulu7;
  if (!n || with7()) return;
  n.g.position.copy(ULU7());
  n.yaw = st('h6') < 2 ? Math.PI * 0.95 : 0.4;
}
function dark7() {
  // みやこの あかり
  if (st('h11') == 1) return 1 - 0.11 * FL7('h11', SP11).filter((k) => S.mini[k]).length;
  if (st('h11') == 2 && st('h12') < 1) return 0.42;
  if (st('h12') >= 1 && !S.mini.h13) return 0.2;
  return 1;
}
let cry7 = 0;
function stepSaikai(dt, t) {
  const k = dimOf(P.pos.x);
  if (!G.lit7) LIT7.v = lerp(LIT7.v, dark7(), k == 'star' ? Math.min(1, dt * 0.7) : 1);
  if (k == 'star') wallStep();
  if (lan7) for (const q of lan7) q.l.visible = q.v > 0 || st('h7') == 2 || (!!S.mini.h7 && !G.mini);
  if (k == 'star0' && !lan7 && DG.star0) buildLan();
  if (!ul7) return;
  const n = npcs.ulu7,
    g = n.g;
  // いっしょに 現代を めぐる
  if (with7() && !G.sky6) {
    g.visible = !P.ride?.dim; // ロケットには いっしょに のりこむ
    if (onUro() && !P2.on) {
      seat(g, 1);
      n.yaw = g.rotation.y;
      ul7.h.animate(dt, { speed: 0 });
    } else if (!talk.on) {
      const sp = P.ride || P.room ? 0 : fol(g, -1.7, 1.5, dt, P.mt ? 24 : 15);
      n.yaw = g.rotation.y;
      ul7.h.animate(dt, { speed: sp, dance: P.dance > 0 });
    } else ul7.h.animate(dt, { speed: 0 });
  } else {
    if (
      tick % 30 == 4 &&
      !talk.on &&
      !G.sky6 &&
      g.position.distanceTo(ULU7()) > 1.5 &&
      (g.position.distanceTo(P.pos) > 24 || dimOf(g.position.x) != 'star0' || G.mini)
    )
      sync7();
    if (dimOf(g.position.x) != 'star0' && !with7()) sync7();
    ul7.h.animate(dt, { speed: 0, light: !!(st('h6') == 1 && P.light), dance: P.dance > 0 && k == 'star0' });
  }
  if (P.ride || talk.on || G.sky6 || !G.playing) return;
  // 千年まえの 灯台の下で
  if (k == 'star0' && !S.mini.h6) {
    S.mini.h6 = 1;
    sync7();
    save(1);
    setTimeout(() => toast('灯台の下に、だれか いる……。「ひかり」で 光ってみよう'), 1900);
  }
  if (k == 'star0' && st('h6') == 1 && S.mini.h6) {
    const d = g.position.distanceTo(P.pos);
    if (Math.random() < dt * 1.5)
      puff(V3(g.position.x, g.position.y + 2, g.position.z), 1, ['#fff3b0'], { s: 0.3, vy: 1, g: -0.1, l: 1.6, sz: 0.16 });
    if (P.light && d < 13 && !P.mt?.era) {
      if (!cry7) {
        cry7 = 0.01;
        n.yaw = Math.atan2(P.pos.x - g.position.x, P.pos.z - g.position.z);
        n.hop = 1;
        Snd.play('bell');
      }
      cry7 += dt;
      if (cry7 > 1.2) (cry7 = 0), meetScene();
    }
  }
  tourStep(dt);
  if (G.sky6) return;
  // 消えかけの みやこ
  if (st('h12') == 1 && !S.mini.h12 && k == 'star' && HS(HPLZ[0], HPLZ[1]).distanceTo(P.pos) < 13)
    say(
      'ノア館長',
      [
        '像が……！ ウルさまの像が、すきとおって いく……！',
        'ピコ「ピコ……。れきしデータに エラー。『千年まえの 夜、灯台が 消えた』……！？」',
        'ノア館長「あかりが 消えた村は、冬を こせなかった……。それじゃあ、この みやこも、わたしたちも……」',
        'ウル「……ぼくが、ここに いるからだ」',
        'ウル「あの灯台、朝までしか もたないの。つぎの夜に 火を ともせるのは……ぼくだけなんだ」',
        '（ウルは、うすくなっていく じぶんの像を、じっと 見あげた）',
        'ウル「……ぼく、帰るよ。みんなの あかり だから」',
      ],
      () => ((S.mini.h12 = 1), hud(), save(1), toast('ウルに 話しかけよう')),
    );
  // ウルを おくりとどける
  if (st('h13') == 1 && !S.mini.h13 && k == 'star0' && !P.mt?.era && H0(...HLH).distanceTo(P.pos) < 40) backScene();
}
function backScene() {
  S.mini.h13 = 1;
  G.lit7 = 1;
  LIT7.v = 0.2;
  const a = H0(HLH[0], HLH[1], 15),
    b = HS(0, 6, 10),
    back = H0(HLH[0] + 3, HLH[1] + 12, 0.1);
  let w = 0;
  G.no7 = 0;
  scene7(
    [
      [0.1, () => capt('ウルは、くらくなった 灯台を、いっきに かけのぼった')],
      [3.2, () => (chime7(), capt('「——ただいま！」'))],
      [6.2, () => fade(1)],
      [6.9, () => ((w = 1), P.pos.copy(HS(0, 40, 0.2)), (P.biome = 'star'), fade(0), capt('千年あとの 空の下——'))],
      [8.6, () => (w = 2)],
      [9.6, () => (chime7(), Snd.play('win'), capt('ひとつ、またひとつ。あかりが、もどってくる'))],
      [14.5, () => fade(1)],
      [15.2, () => (P.pos.copy(back), (P.biome = 'star0'), sync7())],
    ],
    (t, dt) => {
      if (w == 2) LIT7.v = Math.min(1, LIT7.v + dt * 0.2);
      const q = w ? b : a,
        an = 0.35 + t * 0.06,
        R = w ? 112 : 42;
      cam.position.set(q.x + Math.sin(an) * R, q.y + (w ? 84 : 4), q.z + Math.cos(an) * R);
      cam.lookAt(q.x, q.y + 3, q.z);
    },
    () => {
      G.lit7 = 0;
      LIT7.v = 1;
      toast('ウルに 話しかけよう');
      hud();
      save(1);
    },
  );
}

// 再会: ふたりと、大きくなった わっかを よこから うつす
function meetScene() {
  const n = npcs.ulu7,
    u = n.g.position,
    m = mythModel('x_toki', 2);
  mountOff(1);
  P.pos.set(u.x - 2.1, height(u.x - 2.1, u.z), u.z);
  P.vel.set(0, 0, 0);
  m.q.position.set(u.x + 3.6, height(u.x + 3.6, u.z - 1.6), u.z - 1.6);
  m.q.rotation.y = 0.9;
  scene.add(m.q);
  let t = 0;
  document.body.classList.add('sky6');
  G.sky6 = {
    cam(dt) {
      t += dt;
      const k = sstep(0, 14, t),
        cx = u.x - 0.6;
      cam.position.set(cx + lerp(1.6, -0.4, k), u.y + lerp(2.3, 1.7, k), u.z + lerp(8.2, 6.2, k) * (VW < VH ? 1.45 : 1));
      cam.lookAt(cx + 0.4, u.y + 1.5, u.z);
      P.yaw = Math.PI / 2;
      n.g.rotation.y = n.yaw = -Math.PI / 2;
      const h = S.time * 24 + 6;
      m.hands.h[0].rotation.x = (h % 1) * TAU;
      m.hands.h[1].rotation.x = (h / 12) * TAU;
      if (Math.random() < dt * 5)
        puff(V3(cx + (Math.random() - 0.5) * 5, u.y + 0.4, u.z), 1, ['#ffe27a', '#fff', '#ff9cc0'], {
          s: 0.3,
          vy: 1.1,
          g: -0.1,
          l: 1.8,
          sz: 0.15,
        });
      if (talk.on || t < 0.6 || !$('#get').hidden) return;
      G.sky6 = null;
      document.body.classList.remove('sky6');
      scene.remove(m.q);
    },
  };
  talkTo('ulu7');
  P.yaw = Math.PI / 2;
}
