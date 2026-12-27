// 第6章の旅: ウルと、赤ちゃんウロボロスの「わっか」と、三人で むかしの島をめぐる。さいごに 時わたりの なぞとき
'use strict';
const NEST = [26, -2],
  CAMP = [60, -330],
  LOG = [-190, -130],
  CHERRY = [76, 249], // いまの 村の大桜
  LAKESIDE = [48, 100], // いまの湖のほとり
  // なぞ: 1 まめの木、2 ねむる泉、3 光のしるし
  ZP = [
    [215, 190],
    [-60, 300],
    [-150, 60],
  ],
  OKEEPZ = [...ZP, LAKESIDE],
  CH6 = ['t1', 't2', 't3', 'w1', 'w2', 't4', 'w3', 'w4', 't5', 't6', 'w5', 'w6', 't7', 't8', 't9', 'w7', 'w8'],
  ZS = [0, 1, 2].map((i) => [ZP[2][0] + Math.sin(i * 2.094) * 9, ZP[2][1] + Math.cos(i * 2.094) * 9]);
// 前の版で とちゅうまで進めていた子は、あたらしい話を すませたことにする
function fixCh6(f) {
  const has6 = (k) => f.q[k]?.st >= 1;
  let last = -1;
  CH6.forEach((k, i) => k[0] == 't' && +k[1] > 3 && has6(k) && (last = i));
  for (let i = 0; i < last; i++) if (!has6(CH6[i])) (f.q[CH6[i]] = { st: 2, got: [] }), (f.mini[CH6[i]] = 1);
  if (f.book.x_toki) f.mini.w7 = 1;
  if (f.book.x_toki && f.q.t9?.st == 2 && !has6('w7')) f.q.w7 = { st: 2, got: [] };
}

// ---- お話 ----
Qs.t4.need = ['w2'];
Qs.t5.need = ['w4'];
Qs.t7.need = ['w6'];
Object.assign(Qs, {
  w1: mq('w1', {
    npc: 'uru',
    n: 'ぬくもりを 待つたまご',
    goal: '都の外へ出て、はじまりの泉で たまごを あたためる',
    need: ['t3'],
    pearls: 100,
    a: [
      'ねえ、都の そとへ 行ってみない？ ひみつの場所が あるんだ。',
      '泉のほとりにね、ふしぎなたまごが あるの。まいにち 見に行くんだけど……つめたいまま、うごかなくって。',
      'きみの「ひかり」なら、あたためて あげられるかも！',
    ],
    b: [
      'うまれた……！ ほんとうに、うまれたよ！',
      'しっぽを くわえようとして……あはは、とどいてない！ ヘビの 輪っかに なりたいのかな。',
      '名前、「わっか」に しようよ。ね、わっか！',
      '（わっか「きゅ！」）',
    ],
  }),
  w2: mq('w2', {
    npc: 'uru',
    n: 'わっかの ごはん',
    goal: 'わっかが ほしがる色の 木の実を、6こ あげる',
    need: ['w1'],
    pearls: 120,
    a: [
      'わっか、おなかが すいたみたい。',
      '泉のまわりに、朝・昼・夕・夜の色をした「ときの実」が なってるよ。',
      'そのときの 気分で、ほしい色が ちがうみたい。よーく 見てあげてね。',
    ],
    b: [
      'いっぱい食べたね！ ……見て、からだが 空の色に なってきた！',
      '朝の色、昼の色、夕やけ、夜。……わっかの からだに、1日が ぜんぶ 入ってるんだ。',
      'ぼくたち、もう 三人きょうだいみたいだね。……ねえ、都に もどったら、したいことが あるんだ。',
    ],
  }),
  w3: mq('w3', {
    npc: 'uru',
    n: 'ひくい丘の 星空キャンプ',
    goal: 'ウルとわっかと、ひくい丘の てっぺんで キャンプする',
    need: ['t4'],
    pearls: 160,
    a: [
      'ねえ、今夜は キャンプしようよ！ 島のまん中の、ひくい丘の てっぺんで！',
      'のぼるのは かんたんだよ。ぼくの家の やねより、ちょっと高いだけだもん。',
      '……え？ 千年あとは、雲より高い山なの？ うそだあ！',
    ],
    b: ['……おはよう、うぱ。', 'ねえ……わっかが、いないんだ。', 'おきたら、ねどこが からっぽで……。よんでも、へんじが ないの。'],
  }),
  w4: mq('w4', {
    npc: 'uru',
    n: 'まいごの わっか',
    goal: 'ひかりで うろこを さがして、わかい森の わっかを見つける',
    need: ['w3'],
    pearls: 180,
    a: [
      'わっかの うろこはね、光をあてると きらきらするんだ。',
      'おとした うろこを たどれば、きっと 見つかる。……おねがい、てらして！',
      'どうしよう。ぼくが、ちゃんと 見てなかったから……。',
    ],
    b: [
      'ばか！ しんぱいしたんだぞ……！',
      '……え？ これ、ぼくたちに？',
      '（わっかの しっぽに、つぶれかけた 花が 3つ。ひとつずつ、くばってくれた）',
      '……もう。おこれなく なっちゃったじゃないか。',
      'さ、帰ろう。都で ババさまが よんでるんだって。',
    ],
  }),
  w5: {
    npc: 'baba',
    end: 'uru',
    n: 'ウルの ないしょ',
    goal: '三人の おもいでの場所を まわって、ウルを さがす',
    need: ['t6'],
    pearls: 120,
    chk: () => !!S.mini.w5,
    at: () => MEM[Math.min(1, S.past.mem)].p(),
    a: [
      '旅立ちのことはな……ウルは、ずっと前から 知っておったんじゃ。',
      'おまえさんに 言えなくて、ひとりで かかえておったのう。さっき、泣きながら とび出していきおった。',
      'さがしてやって おくれ。きっと、三人の おもいでの場所を まわっておるはずじゃ。',
    ],
    b: [
      '……こないでよ。',
      'しってたんだ、ずっと。きみと会った日も、わっかが うまれた日も。……もうすぐ、おわかれだって。',
      '言ったら、たのしいのが おわっちゃう気がして……。ごめん。ごめんね、うぱ。',
      '（うぱは、なにも言わずに となりに すわった。わっかが、ふたりの まん中に もぐりこんだ）',
      '……あったかいね。',
      'ねえ。のこりの時間、泣いてすごすの、もったいないよね。……ぜんぶ、あそぼう！',
    ],
  },
  w6: mq('w6', {
    npc: 'uru',
    n: 'いちばん 長い おにごっこ',
    goal: '原っぱで ウルを 3かい つかまえる',
    need: ['w5'],
    pearls: 160,
    a: [
      'おにごっこ しよう！ この 原っぱ、ぼくの いちばん すきな場所なんだ。',
      '日がくれるまで……ううん、つかまえるまで、おわらないよ！',
    ],
    b: [
      'はあ、はあ……。あはは、もう 走れないや。',
      'ねえ、ここに さくらのタネを うえたいな。千年あとも、だれかが ここで あそべるように。',
      '（三人で、土を ぽんぽんと たたいた）',
      '大きくなあれ。……ここが、にぎやかな 村に なりますように。',
    ],
  }),
  w7: {
    npc: 'gon',
    end: 'wakka',
    go: 1,
    n: '千年 まっていた子',
    goal: '現代の「みなもの湖」の ほとりへ 行ってみる',
    need: ['t9'],
    pearls: 500,
    a: [
      'ウパ。……モウ ヒトリ、マッテ イル 子 ガ イル。',
      'アノ夜、ロケット ニ 乗ラナカッタ 子 ダ。「ウパ ヲ 待ツ」ト、イッテ。',
      '小サナ 泉 ハ、千年 デ 大キナ 湖 ニ ナッタ。……ソノ ホトリ ニ、イマモ イル。',
    ],
    b: [
      '湖のほとりに、おおきな 輪っかが あった。……空の色を ぜんぶ もった、ヘビの輪。',
      '輪っかが、ゆっくり 顔をあげる。まんまるの目が、うぱを 見て……とまった。',
      '「…………きゅ？」',
      'わっかだ。あの、小さかった わっかだ。',
      '千年。春も、夏も、秋も、冬も。千かいずつ 見おくって。……ずっと、ずっと、ここで 待っていてくれたんだ。',
      'わっかは しっぽを はなして、うぱを ぐるりと つつみこんだ。あの丘の夜と、おなじ ぬくもりだった。',
    ],
  },
  w8: {
    npc: 'gon',
    n: '時を こえる なぞとき',
    goal: 'わっかの「時わたり」で、むかしと 現代の なぞを 3つ とく',
    need: ['w7'],
    pearls: 1000,
    items: ['t6_wak'],
    chk: () => S.past.zo == 7,
    at: () => zGoal(),
    a: [
      'ワッカ ト イッショ ナラ、時 ヲ コエラレル。',
      'ムカシ ニ シタ コト ハ、イマ ニ ノコル。……オマエ ハ、モウ 知ッテ イル ナ。',
      'ゴセンゾ サマ ノ 宝 ガ、島 ニ 3ツ。ムカシ ト イマ ヲ 行キ来 シテ、見ツケテ ミロ。',
    ],
    b: [
      '3ツ トモ、見ツケタ カ。サスガ ダ。',
      '宝 ヲ ノコシタ ノハ……ウル サマ ダ。「ウパ ガ、タイクツ シナイ ヨウニ」ト。',
      'イマモ、ドコカ ノ 空 デ、ワラッテ イル ダロウ。',
    ],
  },
});
Qs.t4.a = [
  'あのね、都のおかに 木を植えたいんだ。大きくなったら、みんなが 木かげで 休めるように。',
  'わっかも いっしょに、三人で 植えようよ。なんの木にするかは、きみが えらんで！',
];
Qs.t5.b = [
  'おお……！ 時のしずくが、3つとも！ ……なに？ わっかが、輪に なったじゃと！？',
  'それは「時の輪」じゃ。だいじなものを まもりたいと、心から ねがったとき、はじめて しっぽに とどくという……。',
  'ウル「わっか、かっこよかった！ ぼくも、もう くらいの こわくない。うぱが てらしてくれたから」',
];
Qs.t6.b = [
  'チク、タク、チク、タク……。うごいた！ 都の時が、うごきだしたぞい！',
  '……はて？ さっきまでの 地ひびきが、やんだような。……ふむ、気のせいかのう。',
  '……おまえさんには、話しておこう。この土地は すこしずつ、地の底へ しずんでおる。',
  'じゃから わしらは、あたらしい星へ 旅立つのじゃ。この時計が、夜を 知らせたら……な。',
  '（ウルが、うつむいたまま 走っていってしまった）',
];
Qs.t7.a = [
  'ねえ、タイムカプセルを 作ろうよ。千年あとで、きみが あけられるように。',
  'この 石の子はね、「ゴン」って いうんだ。ぼくらが いなくなっても、きみを 待っててくれるように、みんなで 作ったの。',
  '……ね、わっか。きみも なにか 入れる？（わっか「きゅ！」。うろこを 1まい、ぽとり）',
];
Qs.t8.b = [
  '来てくれた。……ぼく、泣かないって きめてたのに。',
  'わっかはね、ロケットに 乗らないんだって。なんかいも さそったんだけど……。',
  '（わっかが、うぱの足もとに ぴとっと くっついた）',
  '「うぱを 待つ」って。千年だよ？ ……うん。わっからしいや。',
  'ほんとはね、こわいんだ。とおい星へ 行くの。でも、まっくらな水路で、きみが てらしてくれたでしょ。',
  'こわくても、歩けるって わかった。だから、行けるよ。',
  'ひくい丘で見た 星のどれかに、ぼくは いるから。',
  'ねえ、うぱ。ひかってて。きみが ひかってたら、空のうえからでも、見つけられるから。',
];
Qs.t9.b = [
  '千年 マッテ、ヨカッタ。',
  'ウル サマ ハ、イマモ キット、空 ノ ドコカデ ヒカッテ イル。',
  'アノ木 ノ 下ハ、イツモ スコシ アタタカイ。……マタ、会イニ 来テ ヤッテ クレ。',
  '……ソレト、ウパ。マダ、話シテ イナイ コト ガ アル。',
];
NPCS.wakka = {
  n: 'わっか',
  at: LAKESIDE,
  make: () => {
    const g = new T.Group(),
      m = mythModel('x_toki', 1.95);
    m.q.rotation.y = 1.05; // 文字ばんの針が、こちらから見えるように
    m.por.material.uniforms.al.value = 0.35;
    g.add(m.q);
    NPCS.wakka.hands = m.hands;
    return g;
  },
  look: {},
  show: () => st('w7') == 1,
  idle: ['「きゅ」'],
};
Object.assign(NPCS, {
  moro: {
    n: 'つりびとの モロ',
    u: 1,
    at: [OX - 28, 4],
    look: gillL('#a8d8b0', '#f0fff0', '#3a9a6a', { hat: '#e0c080' }),
    idle: [
      'この泉、小さいだろう？ でもな、わき水が すごいんだ。いつか でっかい湖に なるかもなあ。',
      'しずかに。……魚が びっくりするからな。',
    ],
    show: () => !gone(),
  },
  sai: {
    n: 'たびびとの サイ',
    u: 1,
    at: [OX + 78, -286],
    look: gillL('#f0b8a0', '#fff0e8', '#b04a3a', { scarf: '#5f8ac0' }),
    idle: [
      'この丘、毎年 すこしずつ 高くなってるんだ。千年たったら、雪が つもるかもね。はっはっは！',
      'てっぺんから 見る星は、さいこうだよ。',
    ],
    show: () => !gone(),
  },
});
const MEM = [
  {
    p: () => OL(NEST[0], NEST[1] + 3),
    n: 'はじまりの泉',
    t: [
      'たまごの からが、まだ のこっている。',
      '……ここで、わっかが うまれたんだ。ウルは、とびあがって よろこんでいた。',
      '（わっかが、丘のほうを 見て「きゅ……」と ないた）',
    ],
  },
  {
    p: () => OL(CAMP[0], CAMP[1] + 3),
    n: 'ひくい丘',
    t: [
      'たき火の あとが、まだ すこし あたたかい。',
      '地面に、ウルの字で 書いてあった。『ずっと このままが いいな』',
      '（わっかが、村の 原っぱのほうへ、ぴょんと はねた）',
    ],
  },
];
ONS.w5 = () => (S.past.mem = 0);
ONS.t7 = () => (S.past.hold = 0);
ONR.w4 = () => giveItem('t6_hana');
ONR.w6 = () => ((S.time = 0.45), giveFurn('nui_wakka'));
ONR.w7 = () => {
  S.mini.w7 = 1;
  const n = !S.book.x_toki;
  register('x_toki', 1);
  if (n) for (const h of S.homes) h.own.st_toki = (h.own.st_toki || 0) + 1;
  setTimeout(() => {
    mountUp('x_toki');
    toast('わっかの「時わたり」で、さくらの島でも いせきでも、その場から 千年まえへ 行けるようになった！');
  }, 700);
};
ITEMS.t6_hana = ei('わっかの 花かざり', 'head', (f) =>
  f(
    'head',
    put(
      grp(
        [0, 1, 2].map((i) =>
          put(flower(['#ff9cc0', '#ffe27a', '#a8c8ff'][i], 0.13), [(i - 1) * 0.2, Math.abs(i - 1) * -0.05, 0]),
        ),
      ),
      [0.3, 0.42, 0.26],
      [-0.5, 0.45, -0.3],
    ),
  ),
);
ITEMS.uro_trail = { n: '時の かけら', s: 'trail', trail: ['#ff9db8', '#ffb84a', '#5fc8ee', '#ff8038', '#9a3fc4'] };
ITEMS.t6_wak = ei('わっかの かんむり', 'head', (f) =>
  f(
    'head',
    mesh(tor(1, 0.09, 10, 50), CL('#5fc8ee'), [0, 0.36, 0], [Math.PI / 2 - 0.1, 0, 0], [0.5, 0.39, 0.7]),
    grp(
      [0, 1, 2, 3, 4, 5].map((i) =>
        mesh(sph(0.05, 10, 8), CL(['#ff9db8', '#ffb84a', '#5fc8ee', '#3f96ea', '#ff8038', '#9a3fc4'][i]), [
          Math.sin(i * 1.047) * 0.5,
          0.42 + Math.cos(i * 1.047) * 0.04,
          Math.cos(i * 1.047) * 0.39,
        ]),
      ),
    ),
    mesh(star(0.12, 0.05), M_('#ffd34d', { e: 0.5 }), [0, 0.42, 0.4]),
  ),
);
FURN.nui_wakka = Object.assign(
  ['わっかの ぬいぐるみ', null, 0.35, () => wakkaGeo().map((g) => g.scale(0.9, 0.9, 0.9).translate(0, 0, 0.2))],
  { cat: 'prize' },
);
FURN.mame_lamp = Object.assign(
  [
    'まめの木の ランプ',
    null,
    0.3,
    () => [
      part(cyl(0.3, 0.36, 0.14, 20), { c: '#a8794f', t: '#d8b088', p: [0, 0.07, 0] }),
      ...range(16).map((i) =>
        part(sph(0.055, 8, 6), {
          c: '#4f9a4a',
          t: '#a8e07a',
          p: [Math.cos(i * 0.7) * 0.1, 0.16 + i * 0.09, Math.sin(i * 0.7) * 0.1],
        }),
      ),
      ...range(4).map((i) =>
        bl(0.13, '#6fc45a', [Math.cos(i * 1.6) * 0.2, 0.45 + i * 0.27, Math.sin(i * 1.6) * 0.2], [1.2, 0.25, 0.8], '#c8f08a'),
      ),
      litPart(sph(0.2, 16, 12), { c: '#fff0a8', k: 1.4, p: [0, 1.75, 0] }),
    ],
  ],
  { cat: 'prize' },
);

// ---- 赤ちゃんの わっか ---- まだ しっぽが 口に とどかない
function wakkaGeo() {
  const cv = new T.CatmullRomCurve3([
      V3(0, 0.42, 0.3),
      V3(0, 0.3, 0.1),
      V3(0, 0.13, -0.05),
      V3(0.16, 0.12, -0.28),
      V3(-0.14, 0.12, -0.52),
      V3(0.08, 0.13, -0.78),
      V3(0, 0.3, -0.95),
      V3(0, 0.5, -0.92),
    ]),
    S_ = uroPal.day.map(([c, t]) => [C(c), t]),
    be = C(uroPal.belly),
    c = new T.Color(),
    body = uroTube(
      (t) => cv.getPoint(t),
      (t) => 0.125 * (t < 0.6 ? 1 : lerp(1, 0.4, (t - 0.6) / 0.4)),
      (t, q) => {
        let i = 0;
        while (i < S_.length - 2 && t > S_[i + 1][1]) i++;
        c.copy(S_[i][0]).lerp(S_[i + 1][0], clamp((t - S_[i][1]) / (S_[i + 1][1] - S_[i][1])));
        return c.lerp(be, sstep(-0.42, -0.56, q) * 0.9);
      },
      70,
      14,
    );
  return [
    body,
    ...uroHead().map((g) => g.scale(0.5, 0.5, 0.5).translate(0, 0.5, 0.36)),
    part(tor(0.06, 0.024, 8, 18, 4), { c: '#ffe27a', t: '#fff6c8', k: 1.1, p: [0, 0.57, -0.9] }),
    ...range(4).map((i) => {
      const p = cv.getPoint(0.2 + i * 0.17);
      return part(sph(0.034, 8, 6), { c: '#ffc020', t: '#ffe88a', k: 1.1, p: [p.x, p.y + 0.12, p.z] });
    }),
  ];
}
const eggP = () => [
  part(sph(0.62, 26, 20), { c: '#ff8fb0', t: '#ffe6a0', k: 0.85, p: [0, 0.72, 0], s: [1, 1.24, 1] }),
  ...range(12).map((i) =>
    part(sph(0.085, 10, 8), {
      c: uroPal.day[i % 7][0],
      p: [
        Math.sin(i * 2.4) * 0.58 * Math.cos(((i % 5) - 2) * 0.4),
        0.72 + Math.sin(((i % 5) - 2) * 0.4) * 0.72,
        Math.cos(i * 2.4) * 0.58 * Math.cos(((i % 5) - 2) * 0.4),
      ],
      s: [1, 1, 1],
    }),
  ),
];
let bud = null, // なかまの わっか
  OO = null; // むかしの島で、出たり消えたりするもの
const tabiMat = () => M_('#ffffff', { v: 1, e: 0.05, ec: '#fff0f8' });
function makeBud() {
  const g = new T.Group(),
    mk = (L) => {
      const m = new T.Mesh(merge(L), tabiMat());
      m.castShadow = true;
      g.add(m);
      return m;
    };
  bud = { g, baby: mk(wakkaGeo()), ring: mk(FORMS.uro().map((q) => q.scale(0.62, 0.62, 0.62))), sp: 0 };
  scene.add(g);
}
const budStage = () => (!inPast6() || !TK('w1') || (S.mini.w3 && st('w4') < 2 && !TK('w4')) ? 0 : TK('t5') ? 2 : 1);
const withUru = () => inPast6() && dimOf(P.pos.x) != 'maze' && !gone() && ['w1', 'w2', 'w3', 'w4', 'w6'].some((k) => st(k) == 1);
// うしろを ついてくる。はなれすぎたら、そばへ
function fol(g, ox, oz, dt, v = 15) {
  const p = P.pos,
    tx = p.x - Math.sin(P.yaw) * oz + Math.cos(P.yaw) * ox,
    tz = p.z - Math.cos(P.yaw) * oz - Math.sin(P.yaw) * ox,
    dx = tx - g.position.x,
    dz = tz - g.position.z,
    d = hyp(dx, dz);
  if (d > 40 || dimOf(g.position.x) != dimOf(p.x)) g.position.set(tx, height(tx, tz), tz);
  let sp = 0;
  if (d > 0.9) {
    sp = Math.min(1, (d - 0.6) / 2);
    const s = Math.min(d, v * sp * dt);
    g.position.x += (dx / d) * s;
    g.position.z += (dz / d) * s;
    g.rotation.y +=
      Math.atan2(Math.sin(Math.atan2(dx, dz) - g.rotation.y), Math.cos(Math.atan2(dx, dz) - g.rotation.y)) * Math.min(1, dt * 9);
  }
  const gy = Math.max(ground(g.position.x, g.position.z, p.y + 1.5), -0.35);
  g.position.y = lerp(g.position.y, gy, Math.min(1, dt * 12));
  return sp;
}
function budSnap() {
  for (const g of [bud?.g, withUru() && uru?.g])
    if (g) g.position.set(P.pos.x + (g == bud?.g ? 1.4 : -1.5), P.pos.y, P.pos.z + 1.2);
}
function tabiUru() {
  // toki.js の uruAt から よばれる。旅のとちゅうで ウルが待つ場所
  if (st('w1') == 2 && !st('t4')) return OL(NEST[0] + 4, NEST[1] + 7);
  if (st('w3') == 2 && st('w4') < 2) return OL(CAMP[0] + 6, CAMP[1] + 7);
  if (st('w4') == 2 && !st('t5')) return PA(CLK0[0] + 6, CLK0[1] + 11);
  if ((st('t6') == 2 && st('w5') < 2) || (st('w5') == 2 && !st('t7'))) return OL(CHERRY[0] + 6, CHERRY[1] - 6);
  return null;
}

// ---- たまごを あたためる ---- ひかりをつけたり けしたりして、ちょうどいい ぬくもりを たもつ
function eggGame() {
  let h = 20,
    ok = 0,
    beat = 0;
  const at = OL(...NEST),
    o = {
      txt: '',
      tgt: at,
      step(dt, t) {
        const nr = hyp(at.x - P.pos.x, at.z - P.pos.z) < 5;
        h = clamp(h + dt * (P.light && nr ? 20 : -13), 0, 100);
        const good = h > 45 && h < 78;
        ok = clamp(ok + dt * (good ? 1 : -0.35), 0, 9);
        const i = Math.min(9, (h / 10) | 0);
        o.txt = !nr
          ? 'たまごの そばへ'
          : `つめたい ${range(10)
              .map((k) => (k == i ? '◆' : k > 3 && k < 8 ? '●' : '・'))
              .join('')} あつい`;
        if (OO)
          (OO.egg.rotation.z = Math.sin(t * (6 + ok * 2)) * 0.025 * (1 + ok)),
            OO.egg.scale.setScalar(1 + (good ? Math.sin(t * 5) * 0.03 : 0));
        if (good && (beat -= dt) < 0)
          (beat = 0.9 - ok * 0.06),
            note_(260 + ok * 40, 0, 0.18, 0.12),
            puff(V3(at.x, at.y + 1, at.z), 4, ['#ffb8cc', '#fff0a8'], { s: 1.2, vy: 1.6, g: 0 });
        if (!o.tip && h > 78) (o.tip = 1), toast('あつすぎるみたい！ ひかりを けして、すこし さまそう');
        if (ok >= 9) {
          puff(V3(at.x, at.y + 1, at.z), 70, ['#ff9db8', '#ffb84a', '#5fc8ee', '#9a3fc4', '#fff'], { s: 6, vy: 6 });
          if (P.light) light();
          winMini();
          if (bud) bud.g.position.copy(at);
          setTimeout(
            () =>
              !talk.on &&
              say('ウル', ['ピシッ……パカッ！', '「…………きゅ？」', 'うわあああ！ ちっちゃい！ ヘビの 赤ちゃんだ！'], null),
            700,
          );
        }
      },
      end() {},
    };
  toast('ひかりで あたためよう。◆が ●のところに いるように、つけたり けしたり！');
  return o;
}
// ---- ときの実 ----
const FRU = [
  ['朝の 桃色', '#ff8fb0'],
  ['昼の 青', '#4aa8f0'],
  ['夕の だいだい', '#ff8a3a'],
  ['夜の むらさき', '#7a4ad0'],
];
function fruitGame() {
  let n = 0,
    want = (Math.random() * 4) | 0;
  const L = range(16).map((i) => {
      const a = i * 0.3927 + 0.2,
        r = 28 + ((i * 7) % 5) * 3.4,
        c = (i * 3 + (i >> 2)) % 4,
        m = new T.Mesh(
          merge([
            part(sph(0.42, 16, 12), { c: FRU[c][1], t: tn(FRU[c][1], 0.35), k: 1.15, p: [0, 0.75, 0] }),
            part(cyl(0.03, 0.04, 0.35, 6), { c: '#6a8a3a', p: [0, 1.25, 0] }),
            bl(0.16, '#6fbf4a', [0.14, 1.32, 0], [1.3, 0.3, 0.8]),
            part(star(0.12, 0.05), { c: '#fff6c0', k: 1.2, p: [0, 0.75, 0.4] }),
          ]),
          tabiMat(),
        );
      m.position.copy(OL(Math.cos(a) * r, -10 + Math.sin(a) * r));
      m.castShadow = true;
      scene.add(m);
      return { m, c };
    }),
    o = {
      txt: '',
      tgt: null,
      end: () => L.forEach((q) => scene.remove(q.m)),
      step(dt, t) {
        o.txt = `わっか「${FRU[want][0]}の実！」　${n}/6`;
        for (const q of L) {
          if (q.off > 0) {
            if ((q.off -= dt) <= 0) q.m.visible = true;
            continue;
          }
          q.m.rotation.y = t;
          q.m.position.y = height(q.m.position.x, q.m.position.z) + 0.1 + Math.sin(t * 2 + q.c) * 0.08;
          if (hyp(q.m.position.x - P.pos.x, q.m.position.z - P.pos.z) > 1.7) continue;
          q.off = 7;
          q.m.visible = false;
          if (q.c == want) {
            n++;
            Snd.play('got');
            bud &&
              puff(V3(bud.g.position.x, bud.g.position.y + 0.8, bud.g.position.z), 22, [FRU[want][1], '#fff'], { s: 3, vy: 3 });
            bud && (bud.hop = 1);
            if (n >= 6) return winMini();
            want = (want + 1 + ((Math.random() * 3) | 0)) % 4;
            toast('わっか「きゅ〜！」（もぐもぐ）');
          } else Snd.play('no'), toast('わっかは ぷいっと よこをむいた。いま ほしいのは、ちがう色みたい');
        }
      },
    };
  return o;
}
// ---- 星空キャンプ ----
function campGame() {
  const at = OL(...CAMP),
    L = range(5).map((i) => {
      const a = i * 1.257 + 0.6,
        m = new T.Mesh(
          merge(
            range(3).map((q) =>
              part(cyl(0.07, 0.09, 1.3, 6), {
                c: '#8a5a3c',
                t: '#b8845a',
                p: [(q - 1) * 0.16, 0.1 + (q % 2) * 0.1, 0],
                r: [Math.PI / 2, 0, (q - 1) * 0.2],
              }),
            ),
          ),
          propMat,
        );
      m.position.copy(OL(CAMP[0] + Math.cos(a) * (17 + (i % 2) * 8), CAMP[1] + Math.sin(a) * (17 + (i % 2) * 8)));
      scene.add(m);
      return m;
    }),
    fire_ = new T.Mesh(
      merge([
        ...range(4).map((i) =>
          part(cyl(0.09, 0.12, 1.3, 6), {
            c: '#7a4a2c',
            p: [Math.cos(i * 0.785) * 0.2, 0.25, Math.sin(i * 0.785) * 0.2],
            r: [1.2, i * 0.785, 0],
          }),
        ),
        ...range(5).map((i) =>
          part(cone(0.28 - (i ? 0.08 : 0), i ? 0.8 : 1.25, 8), {
            c: '#ff7a2a',
            t: '#ffe27a',
            k: 1.5,
            p: [i ? Math.cos(i * 1.57) * 0.25 : 0, i ? 0.6 : 0.85, i ? Math.sin(i * 1.57) * 0.25 : 0],
          }),
        ),
      ]),
      M_('#ffffff', { v: 1, e: 0.6, ec: '#ff8a3a' }),
    );
  fire_.position.copy(at);
  fire_.visible = false;
  scene.add(fire_);
  let n = 0,
    ph = 0,
    T0 = 0,
    sky = null;
  const put3 = () => {
    P.pos.set(at.x + 1.5, height(at.x + 1.5, at.z + 4) + 0.05, at.z + 4);
    budSnap();
  };
  S.past.hold = 0;
  const o = {
    txt: '',
    tgt: null,
    end: () => (sky?.end(), capt(''), scene.remove(fire_, ...L), fade(0)),
    near(c, D) {
      if (ph == 1)
        c(D(at.x, at.y, at.z) - 1, 'たき火を つける', () => {
          ph = 2;
          fire_.visible = true;
          Snd.play('win');
          puff(V3(at.x, at.y + 1, at.z), 40, ['#ff8a3a', '#ffe27a'], { s: 3, vy: 5 });
          toast('日が くれていく……');
        });
    },
    step(dt, t) {
      T0 += dt;
      if (ph == 0) {
        o.tgt = L.filter((m) => m.visible).sort(
          (a, b) => a.position.distanceTo(P.pos) - b.position.distanceTo(P.pos),
        )[0]?.position;
        for (const m of L) if (m.visible && m.position.distanceTo(P.pos) < 2.4) (m.visible = false), n++, Snd.play('pearl');
        o.txt = `たき木 ${n}/5`;
        if (n >= 5) (ph = 1), toast('たき木が あつまった！ てっぺんの まん中で 火をつけよう');
        return;
      }
      o.tgt = at;
      o.txt = '';
      if (ph == 1 || sky) return;
      if (fire_.visible) lamp.position.set(at.x, at.y + 1.8, at.z), (lamp.intensity = 26 + Math.sin(t * 11) * 4); // たき火の あかり
      fire_.scale.set(1, 1 + Math.sin(t * 9) * 0.1, 1);
      if (Math.random() < dt * 12)
        puff(V3(at.x, at.y + 1.3, at.z), 1, ['#ffb84a', '#ff7a3a'], { s: 0.5, vy: 2, g: -0.4, l: 1.4, sz: 0.2 });
      if (ph < 5) S.time = lerp(S.time > 0.68 || S.time < 0.2 ? 0.45 : S.time, 0.665, Math.min(1, dt * 0.9));
      if (ph == 2 && S.time > 0.65) {
        ph = 3;
        T0 = 0;
        o.hold = 1;
        capt('火が 小さくなって、空が どんどん くらく……');
      }
      if (ph == 3) {
        fade(sstep(1.6, 2.8, T0));
        if (T0 < 3) return;
        ph = 4;
        capt('');
        fire_.visible = false;
        sky = hoshiScene(at, () => {
          sky = null;
          ph = 5;
          T0 = 0;
          o.hold = 0;
          o.am = 1;
          S.time = 0.03;
          S.mini.w3 = 1; // 朝には、わっかは もう いない
          put3();
        });
      }
      if (ph == 5) {
        fade(1 - sstep(0.4, 1.6, T0));
        if (T0 > 1.8) winMini(), setTimeout(() => toast('……あれ？ わっかの ねどこが、からっぽだ'), 900);
      }
    },
  };
  return o;
}
// ---- まいごの わっか ----
function lostGame() {
  const N_ = 9,
    g = new T.Group(),
    ms = range(N_).map((i) => {
      const u = i / (N_ - 1),
        x = lerp(CAMP[0] - 14, LOG[0] + 9, u) + Math.sin(u * 7) * 26 * Math.sin(u * Math.PI),
        z = lerp(CAMP[1] + 22, LOG[1] - 7, u) + Math.cos(u * 6) * 16 * Math.sin(u * Math.PI),
        m = new T.Mesh(
          merge(
            range(3).map((q) =>
              part(sph(0.24, 12, 8), {
                c: uroPal.day[(i + q) % 7][0],
                t: '#ffffff',
                k: 1.4,
                p: [(q - 1) * 0.4, 0.12, (q % 2) * 0.35],
                s: [1, 0.3, 1.3],
              }),
            ),
          ),
          new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false }),
        );
      m.position.copy(OL(x, z, 0.1));
      m.scale.setScalar(1.5);
      g.add(m);
      return m;
    }),
    at = OL(...LOG);
  scene.add(g);
  let i = 0,
    hold = 0;
  const o = {
    txt: '',
    tgt: null,
    end: () => scene.remove(g),
    step(dt, t) {
      o.tgt = i < N_ ? ms[i].position : at;
      o.txt = i < N_ ? `わっかの うろこ ${i}/${N_}` : '……丸太の なかから、声がする';
      ms.forEach(
        (m, k) =>
          (m.material.opacity = lerp(
            m.material.opacity,
            k < i ? 0.7 : P.light && m.position.distanceTo(P.pos) < 20 ? 1 : 0,
            Math.min(1, dt * 4),
          )),
      );
      if (i < N_) {
        if (P.light && ms[i].position.distanceTo(P.pos) < 3.4) {
          note_([523, 587, 659, 698, 784, 880, 988, 1047, 1175][i], 0, 0.9, 0.13);
          puff(ms[i].position, 14, ['#fff', uroPal.day[i % 7][0]], { s: 2, vy: 3 });
          i++;
          if (i == 4) toast('ウル「わっかー！ どこー！？」');
          if (i == 7) toast('ウル「……ごめんね。もう、目を はなさないから」');
        }
        return;
      }
      hold = P.light && hyp(at.x - P.pos.x, at.z - P.pos.z) < 6.5 ? hold + dt : 0;
      if (Math.random() < dt * 0.8) puff(V3(at.x, at.y + 1.6, at.z), 2, ['#5fc8ee', '#fff'], { s: 1, vy: 1.4 });
      if (!o.tip && hyp(at.x - P.pos.x, at.z - P.pos.z) < 14)
        (o.tip = 1), toast('「きゅ……きゅう……」 丸太の なかを てらしてみよう');
      if (hold > 1.3) {
        winMini();
        if (bud) bud.g.position.copy(at);
        setTimeout(
          () =>
            !talk.on &&
            say(
              'ウル',
              [
                'いた！ 丸太の おくで、まるくなってる！',
                '（ひかりを 見つけて、わっかが とび出してきた。ちいさな からだが、ぶるぶる ふるえている）',
              ],
              null,
            ),
          600,
        );
      }
    },
  };
  toast('「ひかり」をつけて、きらきら光る うろこを さがそう');
  return o;
}
// ---- おにごっこ ----
function tagGame() {
  let n = 0,
    rest = 0.2,
    a = 0,
    turn = 0;
  uruDo = { st: 'with', run: 1 };
  const c = OL(84, 214),
    o = {
      txt: '',
      tgt: uru.g.position,
      safe: 1.5,
      end: () => (uruDo = null),
      step(dt) {
        o.txt = `つかまえた ${n}/3`;
        const g = uru.g.position,
          dx = g.x - P.pos.x,
          dz = g.z - P.pos.z,
          d = hyp(dx, dz) || 1;
        let v = 0;
        // すごい速さで にげて、息ぎれすると ゆっくりに なる
        rest += dt;
        const cy = rest % 4.2,
          tired = cy > 2.6;
        if ((turn -= dt) < 0) (turn = 0.5 + Math.random() * 0.7), (a = (Math.random() - 0.5) * 1.8);
        let w = Math.atan2(dx, dz) + a;
        if (hyp(g.x - c.x, g.z - c.z) > 34) w = Math.atan2(c.x - g.x, c.z - g.z) + a * 0.4;
        v = d > 22 ? 0 : tired ? 4.6 + n * 0.5 : 9.6 + n * 0.4;
        const x = g.x + Math.sin(w) * v * dt,
          z = g.z + Math.cos(w) * v * dt;
        if (height(x, z) > 0.6) (g.x = x), (g.z = z);
        uru.g.rotation.y = w;
        if (tired && Math.random() < dt * 5) puff(V3(g.x, g.y + 1.4, g.z), 1, ['#fff', '#cdeeff'], { s: 0.8, vy: 1 });
        g.y = height(g.x, g.z);
        uru.h.animate(dt, { speed: v / 8, dance: d > 22 });
        if (d < 1.7 && !(o.safe > 0)) {
          n++;
          o.safe = 2.2;
          rest = 0;
          uru.h.sqv = 4;
          Snd.play('win');
          puff(V3(g.x, g.y + 1, g.z), 30, ['#ffe27a', '#ff9cc0', '#fff'], { s: 4, vy: 5 });
          if (n >= 3) return winMini();
          toast(['', 'ウル「あっ！ ……つぎは つかまらないよ！」', 'ウル「はやいなあ！ あと1かい、しょうぶ！」'][n]);
          const w = Math.random() * TAU;
          g.x += Math.sin(w) * 7;
          g.z += Math.cos(w) * 7;
        }
        o.safe = (o.safe || 0) - dt;
      },
    };
  toast('よーい、どん！ ウルが 息ぎれしたところが チャンス');
  return o;
}
Object.assign(MG, {
  w1: { label: 'たまごを あたためる', at: () => OL(...NEST), go: eggGame, r: 60, once: 1 },
  w2: { label: '木の実あつめを はじめる', at: () => OL(NEST[0] + 2, NEST[1] + 5), go: fruitGame, r: 80, once: 1 },
  w3: { label: 'キャンプの したくをする', at: () => OL(CAMP[0], CAMP[1]), go: campGame, r: 90, once: 1 },
  w4: { label: 'うろこを さがしはじめる', at: () => OL(CAMP[0], CAMP[1] + 9), go: lostGame, r: 1e9, once: 1 },
  w6: { label: 'おにごっこを はじめる', at: () => OL(84, 236), go: tagGame, r: 95, once: 1 },
});

// ---- 時を こえる なぞとき ----
const zBit = (k, i) => (S.past[k] >> i) & 1;
const zGoal = () => {
  const i = [0, 1, 2].find((q) => !zBit('zo', q)) ?? 0;
  return zBit('z', i) ? V3(ZP[i][0], height(...ZP[i]) + (i == 0 ? BEAN : i == 1 ? 31 : 0), ZP[i][1]) : OL(...ZP[i]);
};
const BEAN = 25,
  chestP6 = () => [
    part(box(1.5, 0.8, 1), { c: '#a8643a', t: '#d8985a', p: [0, 0.4, 0] }),
    part(cyl(0.5, 0.5, 1.5, 14, 1, false, 0, Math.PI), { c: '#c87a48', t: '#f0b878', p: [0, 0.8, 0], r: [0, 0, Math.PI / 2] }),
    ...LR((s) => part(box(0.12, 1, 1.06), { c: '#ffd34d', p: [s * 0.55, 0.5, 0] })),
    part(sph(0.15, 12, 9), { c: '#5fe0d0', k: 1.3, p: [0, 0.85, 0.52] }),
  ];
const Z = { now: [], old: [] }; // つくったもの
function zMesh(L, x, y, z, m = propMat) {
  const q = new T.Mesh(merge(L), m);
  q.castShadow = true;
  q.position.set(x, y, z);
  scene.add(q);
  return q;
}
function buildZNow(i) {
  // むかしに したことが、いまの島に のこる
  const [x, z] = ZP[i],
    y = height(x, z);
  let cy = y;
  const add = [];
  if (i == 0) {
    const L = [];
    for (let k = 0; k <= 60; k++) {
      const u = k / 60,
        a = u * 9;
      L.push(
        part(sph(1.15 - u * 0.55, 10, 8), { c: '#4f9a4a', t: '#8fd06a', p: [Math.cos(a) * 0.9, u * BEAN, Math.sin(a) * 0.9] }),
      );
    }
    range(12).forEach((k) => {
      const a = k * 1.05,
        h = 1.4 + k * 1.95,
        px = Math.cos(a) * 4,
        pz = Math.sin(a) * 4;
      L.push(
        bl(2, k % 2 ? '#6fc45a' : '#5fb04e', [px, h - 0.18, pz], [1.05, 0.1, 1.05], '#c0ec8a'),
        ...limb([Math.cos(a) * 0.9, h - 0.9, Math.sin(a) * 0.9], [px * 0.8, h - 0.25, pz * 0.8], 0.2, 0.12, '#4f9a4a'),
      );
      platforms.push({ x: x + px, z: z + pz, y: y + h, r: 1.95 });
    });
    L.push(
      bl(5, '#6fc45a', [0, BEAN - 0.45, 0], [1, 0.09, 1], '#d0f49a'),
      ...range(5).map((k) =>
        part(sph(0.4, 12, 9), { c: '#ffb0d0', t: '#ffffff', p: [Math.cos(k * 1.257) * 4, BEAN + 0.3, Math.sin(k * 1.257) * 4] }),
      ),
    );
    platforms.push({ x, z, y: y + BEAN, r: 4.7 });
    add.push(zMesh(L, x, y, z));
    addCollider(x, z, 1.5, y + BEAN - 3);
    cy = y + BEAN;
  } else if (i == 1) {
    add.push(
      zMesh(
        [
          ...range(14).map((k) =>
            part(sph(0.7, 9, 7), {
              c: '#9a958a',
              t: '#d0ccc0',
              p: [Math.cos(k * 0.449) * 3.6, 0.25, Math.sin(k * 0.449) * 3.6],
              s: [1, 0.75, 1],
            }),
          ),
          part(cyl(3.4, 3.4, 0.25, 30), { c: '#5fc8ee', t: '#d8f8ff', p: [0, 0.2, 0] }),
        ],
        x,
        y,
        z,
      ),
    );
    drafts.push({ x, y, z, top: y + 34, r: 3.2 });
    const w = new T.Mesh(
      new T.CylinderGeometry(1.5, 1, 22, 20, 1, true).translate(0, 11, 0),
      new T.MeshBasicMaterial({ color: '#c8f4ff', transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false }),
    );
    w.position.set(x, y, z);
    scene.add(w);
    add.push(w);
    Z.jet = w;
    add.push(
      zMesh(
        [
          part(sph(5, 26, 12, 0), { c: '#8a7a5a', t: '#8fd06a', p: [8, 29.6, 0], s: [1, 0.3, 1] }),
          ...range(6).map((k) =>
            part(sph(0.5, 9, 7), { c: BLOOM[k], t: '#ffffff', p: [8 + Math.cos(k) * 3.6, 31.2, Math.sin(k) * 3.6] }),
          ),
        ],
        x,
        y,
        z,
      ),
    );
    platforms.push({ x: x + 8, z, y: y + 31, r: 4.4 });
    cy = y + 31;
  } else {
    ZS.forEach(([a, b]) => add.push(zMesh(stone6(1), a, height(a, b), b, M_('#ffffff', { v: 1, e: 0.35, ec: '#ffe27a' }))));
  }
  const cx = x + (i == 1 ? 9 : 0),
    c = zMesh(chestP6(), cx, cy, z);
  Z.now[i] = { add, c, at: V3(cx, cy, z) };
}
const stone6 = (on) => [
  part(new T.DodecahedronGeometry(1), {
    c: on ? '#8f8c82' : '#c4c0b4',
    t: on ? '#a8b090' : '#ecebe0',
    p: [0, 0.9, 0],
    s: [0.85, 1.35, 0.6],
  }),
  part(tor(0.42, 0.09, 8, 22), { c: on ? '#ffe27a' : '#a8a498', k: on ? 1.5 : 1, p: [0, 1.1, 0.58] }),
];
function buildZOld(i) {
  const [x, z] = ZP[i],
    p = OL(x, z);
  Z.old[i] =
    i == 0
      ? {
          m: [
            zMesh(
              [
                part(cyl(1.7, 2, 0.35, 22), { c: '#7a5438', t: '#a87f5a', p: [0, 0.12, 0] }),
                ...range(10).map((k) =>
                  part(sph(0.26, 8, 6), { c: '#b8b0a0', p: [Math.cos(k * 0.628) * 1.9, 0.15, Math.sin(k * 0.628) * 1.9] }),
                ),
              ],
              p.x,
              p.y,
              p.z,
            ),
          ],
          sp: zMesh(
            [
              part(cyl(0.05, 0.07, 0.7, 7), { c: '#5f9a4a', p: [0, 0.6, 0] }),
              ...LR((s) => bl(0.24, '#7fcf5a', [s * 0.2, 1, 0], [1.2, 0.35, 0.8], '#d0f490', [0, 0, s * 0.4])),
            ],
            p.x,
            p.y,
            p.z,
          ),
        }
      : i == 1
        ? {
            m: range(3).map((k) =>
              zMesh(
                [part(new T.DodecahedronGeometry(1.15), { c: '#9a958a', t: '#c8c4b8', p: [0, 0.8, 0], s: [1.1, 0.9, 1] })],
                p.x + Math.sin(k * 2.094) * 1.5,
                p.y,
                p.z + Math.cos(k * 2.094) * 1.5,
              ),
            ),
            sp: zMesh([part(cyl(1.7, 1.8, 0.2, 24), { c: '#5fc8ee', t: '#d8f8ff', p: [0, 0.12, 0] })], p.x, p.y, p.z),
            n: 3,
          }
        : {
            m: ZS.map(([a, b]) => zMesh(stone6(0), OX + a, oldH(OX + a, b), b)),
            g: ZS.map(([a, b]) =>
              zMesh(
                [
                  part(tor(0.44, 0.12, 8, 22), { c: '#ffe27a', k: 1.6, p: [0, 1.1, 0.58] }),
                  part(sph(0.3, 10, 8), { c: '#fff6c0', k: 1.5, p: [0, 1.1, 0.5], s: [1, 1, 0.5] }),
                ],
                OX + a,
                oldH(OX + a, b),
                b,
                new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0 }),
              ),
            ),
            lit: [0, 0, 0],
          };
}
function zDone(i) {
  S.past.z |= 1 << i;
  Snd.play('win');
  P.dance = 2;
  hud();
  save(1);
  toast(
    [
      'たねを うえた！ ……千年あとには、どうなっているかな。「時わたり」で 見に行こう',
      'わき水が でてきた！ ……千年あとには、どうなっているかな。「時わたり」で 見に行こう',
      '3つの石に、光が やどった！ ……千年あとも、光っているかな。「時わたり」で 見に行こう',
    ][i],
  );
}
const ZGIFT = [
  ['しんじゅ300と「まめの木の ランプ」', () => ((S.pearls += 300), giveFurn('mame_lamp'))],
  ['しんじゅ300と きらめき「千年の ハート」', () => ((S.pearls += 300), giveItem('t6_kokoro'))],
  ['しんじゅ300と きらめき「時の かけらの星」', () => ((S.pearls += 300), giveItem('uro_trail'))],
];
function tabiNear(c, D) {
  if (P.room || G.mini) return;
  const k = dimOf(P.pos.x);
  if (k == 'past' && (st('w1') || gone())) {
    const p = PA(CEXIT[0], CEXIT[1] - 3);
    c(D(p.x, p.y, p.z) - 0.4, 'さくらの島へ 出る', () => passGate('old'));
  }
  if (k == 'old') {
    const p = OL(OGATE[0], OGATE[1] - 3);
    c(D(p.x, p.y, p.z) - 0.4, '都へ 入る', () => passGate('past'));
    if (st('w8'))
      ZP.forEach(([x, z], i) => {
        if (zBit('z', i) || !Z.old[i]) return;
        const q = OL(x, z);
        if (i == 0)
          c(
            D(q.x, q.y, q.z) - 0.5,
            'ウルの「ふしぎな まめ」を うえる',
            () => (puff(q, 30, ['#7fcf5a', '#ffe27a'], { s: 3, vy: 4 }), zDone(0)),
          );
        if (i == 1)
          c(D(q.x, q.y, q.z) - 1, `石を どける（あと${Z.old[1].n}こ）`, () => {
            const m = Z.old[1].m[--Z.old[1].n];
            m.visible = false;
            Snd.play('dbl');
            puff(m.position, 26, ['#c8c4b8', '#fff', '#8fe0ff'], { s: 4, vy: 5 });
            if (!Z.old[1].n) zDone(1);
          });
      });
  }
  if (!k)
    Z.now.forEach((n, i) => {
      if (n && !zBit('zo', i))
        c(D(n.at.x, n.at.y, n.at.z) - 0.6, '千年まえの たからばこを あける', () => {
          S.past.zo |= 1 << i;
          ZGIFT[i][1]();
          Snd.play('win');
          P.dance = 2;
          n.c.visible = false;
          puff(n.at, 60, ['#ffe27a', '#fff', '#ff9cc0', '#8fd8ff'], { s: 5, vy: 7 });
          toast(`${ZGIFT[i][0]}を 見つけた！（${[0, 1, 2].filter((q) => zBit('zo', q)).length} / 3）`);
          hud();
          save(1);
        });
    });
  if (k == 'ruin' && st('t9') == 2) {
    const p = RU(STEPS[0][0], STEPS[0][1] + 9);
    c(D(p.x, p.y, p.z) + 0.5, 'おもいでの石に さわる', () =>
      say(
        'おもいでの石',
        ['ウルと わっかの おもいでが、しまってある。もういちど、はじめから たびを しますか？（もちものは そのままです）'],
        [
          ['やめておく', 0],
          ['はじめから', again6],
        ],
      ),
    );
  }
}
function again6() {
  for (const k of CH6) delete S.q[k], delete S.mini[k];
  Object.assign(S.past, { mem: 0, z: 0, zo: 0, seen: 0 });
  save(1);
  toast('第6章の はじめに もどるよ');
  setTimeout(() => location.reload(), 900);
}
function stepTabi(dt, t) {
  const k = dimOf(P.pos.x);
  if (npcs.wakka?.g.visible) {
    const h = S.time * 24 + 6,
      H = NPCS.wakka.hands.h;
    H[0].rotation.x = (h % 1) * TAU;
    H[1].rotation.x = (h / 12) * TAU;
  }
  // まえに あけた子にも、とどける
  if (tick % 90 == 11) {
    if (zBit('zo', 1)) giveItem('t6_kokoro');
    if (zBit('zo', 2)) giveItem('uro_trail');
    if (st('w8') == 2) giveItem('t6_wak');
  }
  // わっか
  const s = budStage();
  if (s && !bud) makeBud();
  if (bud) {
    const lone = gone() && k != 'old' && !P.ride?.bye;
    bud.g.visible = !!s && !lone;
    if (bud.g.visible) {
      bud.baby.visible = s == 1;
      bud.ring.visible = s == 2;
      bud.hop = Math.max(0, (bud.hop || 0) - dt * 1.5);
      if (gone() && !P.ride?.bye) {
        // みんなが 旅立ったあとは、泉のほとりで 待っている
        bud.g.position.copy(OL(NEST[0] - 3, NEST[1] + 6));
        bud.g.rotation.y = Math.atan2(P.pos.x - bud.g.position.x, P.pos.z - bud.g.position.z);
      } else bud.sp = (P.ride && !P.ride.bye) || G.sky6 ? 0 : fol(bud.g, 1.5, 1.3, dt, 17);
      const m = s == 1 ? bud.baby : bud.ring;
      m.position.y =
        Math.abs(Math.sin(bud.hop * 9)) * 0.6 * (bud.hop > 0 ? 1 : 0) + (s == 2 ? 0.1 + Math.sin(t * 2.2) * 0.06 : 0);
      m.rotation.y = s == 1 ? Math.sin(t * (bud.sp > 0.1 ? 11 : 2)) * (bud.sp > 0.1 ? 0.28 : 0.1) : 1.05 + Math.sin(t) * 0.15;
      m.rotation.x = s == 2 ? bud.sp * 0.12 : 0;
    }
  }
  // いっしょに旅する ウル
  if (uru) {
    if (withUru()) {
      if (uruDo?.st != 'with') uruDo = { st: 'with' };
      if (!uruDo.run && !talk.on) {
        const sp = fol(uru.g, -1.7, 1.5, dt, 14);
        npcs.uru.yaw = uru.g.rotation.y;
        uru.h.animate(dt, { speed: sp, dance: P.dance > 0 });
      } else if (talk.on) uru.h.animate(dt, { speed: 0 });
    } else if (uruDo?.st == 'with') (uruDo = null), (uru.go = null);
  }
  // おもいでの場所
  if (st('w5') == 1 && !S.mini.w5 && !talk.on && !P.ride) {
    const m = MEM[Math.min(1, S.past.mem)],
      p = m.p();
    if (k == 'old' && hyp(p.x - P.pos.x, p.z - P.pos.z) < 6)
      say(m.n, m.t, () => {
        if (++S.past.mem >= 2) (S.mini.w5 = 1), toast('きっと、あの 原っぱだ。ウルのところへ 行こう');
        hud();
        save(1);
      });
  }
  if (
    st('w8') == 1 &&
    ready('w8') &&
    !talk.on &&
    !P.ride &&
    !P.mt?.era &&
    $('#get').hidden &&
    tick % 30 == 3 &&
    !((G.w8t = (G.w8t || 0) + 1), G.w8t < 6)
  )
    (G.w8t = 0), toast('3つの たから、ぜんぶ 見つけた！ 石の番人ゴンに 話そう');
  // むかしの島で 出たり消えたり
  if (k == 'old') {
    if (!OO) {
      OO = {
        egg: zMesh(eggP(), OL(...NEST).x, OL(...NEST).y + 0.15, NEST[1], tabiMat()),
        sak: zMesh(TP.sap(0), OL(...CHERRY).x, OL(...CHERRY).y, CHERRY[1]),
      };
    }
    OO.egg.visible = !TK('w1');
    OO.sak.visible = TK('w6');
  }
  if (tick % 20 == 9 && (st('w8') || S.past.z)) {
    for (let i = 0; i < 3; i++) {
      if (k == 'old' && !Z.old[i]) buildZOld(i);
      if (!k && zBit('z', i) && !Z.now[i]) buildZNow(i);
      const o = Z.old[i],
        d = zBit('z', i);
      if (o?.sp) o.sp.visible = !!d;
      if (o && i == 1 && d) o.m.forEach((m) => (m.visible = false));
      if (Z.now[i]) Z.now[i].c.visible = !zBit('zo', i);
    }
  }
  if (!k && Z.jet) {
    Z.jet.scale.set(1 + Math.sin(t * 7) * 0.06, 1 + Math.sin(t * 3) * 0.05, 1);
    if (Math.random() < dt * 14 && Z.jet.position.distanceTo(P.pos) < 90)
      puff(V3(Z.jet.position.x, Z.jet.position.y + 21, Z.jet.position.z), 2, ['#fff', '#c8f4ff'], { s: 3, vy: 2, g: 9 });
  }
  const o = Z.old[2];
  if (k == 'old' && o && st('w8')) {
    const d = zBit('z', 2);
    ZS.forEach(([a, b], i) => {
      if (!d && P.light && !o.lit[i] && hyp(OX + a - P.pos.x, b - P.pos.z) < 3.2 && (o.h = (o.h || 0) + dt) > 0.9) {
        o.h = 0;
        o.lit[i] = 1;
        note_([659, 784, 1047][i], 0, 0.9, 0.15);
        puff(V3(OX + a, o.m[i].position.y + 1.2, b), 24, ['#ffe27a', '#fff'], { s: 3, vy: 3 });
        if (o.lit.every((v) => v)) zDone(2);
      }
      o.g[i].material.opacity = lerp(o.g[i].material.opacity, d || o.lit[i] ? 1 : 0, Math.min(1, dt * 5));
    });
    if (!o.tip && !d && hyp(OX + ZP[2][0] - P.pos.x, ZP[2][1] - P.pos.z) < 15)
      (o.tip = 1), toast('ふしぎな もようの 石が 3つ。「ひかり」で てらしてみよう');
  }
}
Object.assign(FISH, {
  ammo6: [
    'ちいさな アンモン',
    'mukasi',
    '',
    '',
    '',
    3,
    [15, 60],
    '#e0a070',
    '#fff0d8',
    'round',
    '千年まえの海べを、くるくる およぐ',
  ],
});
Object.assign(CRIT, {
  mmogu: [
    'けながモグ',
    'mukasi mhill',
    '',
    '',
    '',
    'beast',
    '#b08a5a',
    '#ffe8c0',
    'ひくい丘の、ふさふさの けもの。雪の山になる まえの すがた',
  ],
  mchou: ['ニジイロむかしチョウ', 'mspr mukasi', '', '', '', 'fly', '#ff9db8', '#8fe0ff', '泉のまわりを、にじ色に ひらひら'],
  mhotaru: [
    'はじまりホタル',
    'mfor mspr',
    'n',
    '',
    '',
    'glow',
    '#c8ff9a',
    '#5fae52',
    'わかい森の 夜を てらす、いちばん さいしょの ホタル',
  ],
});
BEAST.mmogu = BEAST.tanuki;
for (const k of ['mtonbo', 'mshika', 'mneko']) CRIT[k][1] += ' mukasi mfor mhill';
CRIT.mdodo[1] += ' mspr mukasi';
BOOKGOAL[BOOKGOAL.length - 1][0] = Object.keys(FISH).filter((k) => !isLeg(k)).length + Object.keys(CRIT).length;
