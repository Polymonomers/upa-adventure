// 拡張ぶんの中身: 第2章の仲間とタスク、能力、衣装、魚と生きもの、家具、赤ちゃんウーパー、コース
'use strict';
const SEASONS = ['はる', 'なつ', 'あき', 'ふゆ'];
WAYS.push(
  ['みどりの入り江', 590, -492],
  ['火山のふもと', 676, -548],
  ['みなもの都', CITY.x + 14, CITY.z + 24, 1],
  ['おうち', HOME.x + 13, HOME.z + 13],
  ['こおりの谷', 596, -640],
);
WAYS.push(['おうち', HOME2.x + 13, HOME2.z + 13]);
Object.assign(NPCS, {
  hari: {
    n: 'はりねずみのハリ（クラフト）',
    at: [84.6, 218],
    look: { c: '#9c7a5e', y: '#ffe9cf', ear: 'round', et: '#ffc9b0', scarf: '#8d6fd1', spike: '#5f4636' },
    craft: 1,
  },
  maru: {
    n: 'おおガメのマル',
    at: [357, -306],
    sea: [0.6, -0.5],
    look: { c: '#8fc9b0', y: '#f3f7da', shell: 1, sc: 1.9 },
    ferry: 1,
  },
  maru2: { n: 'おおガメのマル', at: [560, -478], look: { c: '#8fc9b0', y: '#f3f7da', shell: 1, sc: 1.9 }, ferry: 1 },
  lulu: {
    n: 'オウムのルル',
    at: [598, -505],
    look: { c: '#ff6d5a', y: '#fff0c9', ear: 'owl', et: '#3f9be0', beak: 1, scarf: '#ffd34d' },
    idle: ['クルル！ ここは虹のふもと、にじの島だよ！', '火山のてっぺんには、だれかが住んでいるらしいよ。'],
  },
  yuki: {
    n: 'しろくまのユキ',
    at: [604, -650],
    look: { c: '#f7fbff', y: '#ffffff', ear: 'round', scarf: '#6fb7f0', sc: 1.25 },
    idle: ['こおりの谷は、夜になるとキラキラなのです。'],
  },
  hino: {
    n: 'トカゲのヒノ',
    at: [690, -562],
    look: { c: '#e8743c', y: '#ffe3b8', ear: 'tri', et: '#a83a24', tail: 'fox', fc: '#a83a24' },
    idle: ['火口のあついおゆは、きもちいいんだぜ。'],
  },
  mina: {
    n: '人魚のミナモ',
    at: [CITY.x + 4, CITY.z + 9],
    u: 1,
    look: { c: '#ffe0d2', y: '#fff3ea', ear: '', hair: '#4fc4d6', hair2: '#b8f4f0', tail: 'fish', et: '#6f8df0', mw: 0.85 },
    idle: ['水の音に耳をすませてみて。海はいつも歌っているの。'],
  },
  nami: {
    n: '人魚のナミ',
    at: [CITY.x - 17, CITY.z - 6],
    u: 1,
    look: {
      c: '#f2c7a4',
      y: '#ffe8d6',
      ear: '',
      hair: '#ff86a8',
      hair2: '#ffd9e2',
      tail: 'fish',
      et: '#f0a04a',
      mw: 0.85,
      sc: 0.95,
    },
    idle: ['この都は、むかし大きなウーパールーパーが作ったんですって。', '地上には「はなび」があるんでしょう？ 見てみたいわ。'],
  },
});
Object.assign(ABIL, {
  rod: {
    n: 'つり',
    d: '水べで魚をつれる。つった魚は「ずかん」にのる。',
    k: '水べで E、魚がかかったら E。そのあと Space を押したりはなしたり',
    m: '水べで黄色いボタン。魚がかかったら「ひく」',
  },
  surf: { n: 'なみのりボード', d: '水面をすごい速さですべる。', k: '水面で Shift を押しながら移動', m: '水面で「ダッシュ」' },
  cool: { n: 'ひんやりボディ', d: '火山のあつい所でも、ふつうに歩ける。', k: 'いつでも発動', m: 'いつでも発動' },
  sing: {
    n: 'うたごえ',
    d: '怒っている島のぬしを、歌でしずめられる。',
    k: '音の玉をあつめて、ぬしのそばで E',
    m: '音の玉をあつめて、ぬしのそばで黄色いボタン',
  },
});
const iz = (seed, x, z, r, n, dy = 0.7) => {
  // 海底や島の、決まった高さに置く
  const R = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU + R() * 0.5,
      d = r * (0.6 + R() * 0.4),
      X = x + Math.cos(a) * d,
      Z = z + Math.sin(a) * d;
    return [X, height(X, Z) + dy, Z];
  });
};
Object.assign(Qs, {
  home: {
    npc: 'momo',
    n: 'マイホームをたてよう',
    goal: 'おうちの木材をはこぶ',
    o: 'wood',
    need: ['petals'],
    pts: () => scatter(31, HOME.x, HOME.z, 34, 4),
    pearls: 10,
    a: [
      '村のはずれに、すてきな空き地がふたつあるの。',
      'おうちを2けん たてない？ まわりの木材を4つ、ひろってきてくれたら、みんなでたてるよ！',
    ],
    b: [
      'できあがり！ 2けんならんだ、すてきなおうちだよ。ふたりで1けんずつ使ってね。',
      '表札に、なまえを書けるよ。家具は、買うと2けんに1つずつ とどくの。',
      '家具やお花をならべて、好きなお庭にしてね。ベッドでねむると、朝や夜にできるよ。',
    ],
  },
  rod: {
    npc: 'kero',
    n: 'ケロのつりざお',
    goal: '湖のまわりで しなる枝をひろう',
    o: 'twig',
    need: ['drops'],
    pts: () => scatter(32, 10, 40, 95, 3),
    pearls: 10,
    abil: 'rod',
    a: ['ケロ、この湖には めずらしい魚がいっぱいいるケロ。', 'しなる枝を3本ひろってきたら、つりざおを作ってやるケロ！'],
    b: ['いい枝だケロ！ ほら、つりざおだケロ。', '場所や、時間や、天気や、季節で つれる魚がちがうケロ。ずかんをうめてみるケロ！'],
  },
  spring: {
    npc: 'momo',
    season: 0,
    n: 'はるの はなみだんご',
    goal: 'お花見のだんごをあつめる',
    o: 'dango',
    need: ['petals'],
    pts: () => scatter(41, 90, 220, 70, 5),
    pearls: 40,
    item: 'hanami',
    a: ['春だね！ お花見のおだんごが、風でころがっていっちゃった。', '5本あつめて、いっしょにお花見しよう！'],
    b: ['おだんご、おいしいね。', 'さくらのかんざし、とってもにあうよ！'],
  },
  summer: {
    npc: 'momo',
    season: 1,
    n: 'なつまつりの ちょうちん',
    goal: 'ちょうちんをあつめる',
    o: 'chochin',
    need: ['petals'],
    pts: () => scatter(42, 120, 200, 78, 6),
    pearls: 40,
    item: 'yukata',
    a: ['夏といえばお祭り！ ちょうちんを6つ、かざりたいの。', '草原のどこかに しまったはずなんだけど……。'],
    b: ['わあ、お祭りのあかりだ！', 'ゆかたを着て、いっしょにおどろう！'],
  },
  autumn: {
    npc: 'momo',
    season: 2,
    n: 'どんぐり ころころ',
    goal: 'どんぐりをひろう',
    o: 'donguri',
    need: ['petals'],
    pts: () => scatter(43, 70, 240, 80, 8),
    pearls: 40,
    item: 'acorn',
    a: ['葉っぱがまっかだね。森のみんなに どんぐりケーキをやくの！', 'どんぐりを8つ、ひろってきてくれる？'],
    b: ['ふっくら やけたよ！ どうぞ。', 'のこったどんぐりで、ぼうしも作ったんだ。'],
  },
  winter: {
    npc: 'momo',
    season: 3,
    n: 'ゆきだるまを つくろう',
    goal: 'きれいな雪玉をあつめる',
    o: 'yukidama',
    need: ['petals'],
    pts: () => scatter(44, 130, 235, 72, 6),
    pearls: 40,
    item: 'santa',
    a: ['雪だ！ まっしろだね！', 'いちばん大きなゆきだるまを作りたいの。きれいな雪玉を6つ、おねがい！'],
    b: ['大きな ゆきだるま、できたね！', 'さむくないように、ふわふわのぼうしをどうぞ。'],
  },
  voyage: {
    npc: 'kame',
    end: 'lulu',
    go: 1,
    n: '虹のふもとへ',
    goal: 'おおガメのマルに乗って、にじの島へわたる',
    need: ['stones'],
    pearls: 50,
    abil: 'surf',
    a: [
      '小さな王さまよ。あの虹のふもとに、島が見えるようになったそうじゃ。',
      '北東の浜におる わしの孫、おおガメのマルに乗せてもらうとよい。',
      '島についたら、オウムのルルをたずねるのじゃ。',
    ],
    b: [
      'クルル！ 虹をわたって、ほんとうに来た！ 小さな王さまだ！',
      '島の海をすべる「なみのりボード」をあげる。水の上がびゅーんだよ！',
    ],
  },
  feathers: {
    npc: 'lulu',
    n: 'にじいろの羽',
    goal: '入り江で にじいろの羽をあつめる',
    o: 'hane',
    need: ['voyage'],
    pts: () => scatter(51, 622, -512, 78, 7),
    pearls: 45,
    item: 'explorer',
    a: ['クルル……。じまんの羽が、嵐でぬけちゃったの。', '入り江のしげみに散らばった、にじいろの羽を7まい、おねがい！'],
    b: ['これでまた、かっこよく飛べる！', 'たんけんぼうしをどうぞ。島のおくへ、いってらっしゃい！'],
  },
  icecry: {
    npc: 'yuki',
    n: 'こおりの谷の けっしょう',
    goal: 'こおりの谷で けっしょうをあつめる',
    o: 'kessho',
    need: ['voyage'],
    pts: () => iz(52, ICE.x, ICE.z, 52, 6, 1),
    pearls: 45,
    abil: 'cool',
    item: 'icecrown',
    a: [
      '火山のけむりで、こおりの谷がすこしずつ とけているのです。',
      '谷にちらばった こおりの結晶を6つあつめて、まもりたいのです。',
    ],
    b: ['ひんやり、もとどおりなのです。', 'おれいに、あついところでも平気な からだにしてあげるのです。'],
  },
  fireflower: {
    npc: 'hino',
    n: 'ほのおの花',
    goal: 'ほむら火山で ほのおの花をあつめる',
    o: 'hibana',
    need: ['icecry'],
    pts: () => iz(53, VOLC.x, VOLC.z, 76, 6, 0.9),
    pearls: 55,
    item: 'firecape',
    a: [
      'おっ、その体、ひんやりしてるな。それなら火山をのぼれるぜ。',
      '火口にいる ぬしのホムラが、ずっときげんがわるくてな……。',
      '好物の「ほのおの花」を6つあつめて、なだめる準備をしようぜ！',
    ],
    b: ['いいにおいだ。これでホムラに近づけるぜ。', 'マントは火の花でそめたんだ。かっこいいだろ？'],
  },
  song: {
    npc: 'kani',
    end: 'mina',
    go: 1,
    n: '海からの うたごえ',
    goal: '北西の海のそこ、みなもの都をさがす',
    need: ['stones'],
    pearls: 45,
    a: [
      '虹がかかってから、夜になると海から歌がきこえるカニ。',
      '北西の沖の、ふかーい海のそこからだカニ。ちずの しるしのあたりだカニ。',
      'おまえなら、もぐって たしかめられるカニ！',
    ],
    b: ['まあ、地上からのお客さま！ 何百年ぶりかしら。', 'わたしは人魚のミナモ。ここは「みなもの都」。ようこそ。'],
  },
  lamps: {
    npc: 'mina',
    n: '都の あかり',
    goal: '海のそこの灯台に、エラの光をともす',
    o: 'lampu',
    act: 'あかりをともす',
    light: 1,
    need: ['song'],
    pts: () => iz(54, CITY.x, CITY.z, 72, 5, 0),
    pearls: 60,
    abil: 'sing',
    item: 'coralt',
    a: ['都のあかりが、いつのまにか消えてしまったの。', 'あなたのエラの光なら、五つの灯台をともせるはず。'],
    b: [
      'きれい……。都がむかしのように かがやいているわ。',
      'あなたに、心をしずめる「うたごえ」を教えます。',
      'あかりが消えてから、島のぬしたちが怒っているの。歌で しずめてあげて。',
    ],
  },
  bigpearl: {
    npc: 'nami',
    n: 'ねむる 大しんじゅ',
    goal: '都のまわりで 大しんじゅをさがす',
    o: 'daishinju',
    need: ['lamps'],
    pts: () => iz(55, CITY.x, CITY.z, 118, 5, 0.6),
    pearls: 120,
    item: 'scales',
    a: ['嵐の日に、都の宝の大しんじゅが 流されてしまったの。', '五つとも、まだ近くの海のそこに ねむっているはずよ。'],
    b: ['ぜんぶ見つけてくれたのね！', '人魚のうろこで織った服よ。あなたも都のなかまね。'],
  },
  namazu: {
    npc: 'kero',
    n: '湖のぬし ヌシナマズ',
    goal: '湖のまん中で、ヌシナマズを歌でしずめる',
    boss: 'namazu',
    need: ['lamps', 'rod'],
    pts: () => [[-24, 0, -34]],
    pearls: 90,
    item: 'hige',
    a: [
      'た、たいへんだケロ！ 湖のぬしのヌシナマズが、あばれてるケロ！',
      '輪っかの波は、ジャンプするか、もぐれば よけられるケロ。',
      '音の玉をあつめて、そばで歌うんだケロ。たのむケロ！',
    ],
    b: ['おとなしくなったケロ。「ねむれなくて いらいらしてた」って言ってるケロ。', 'ぬしのひげの かざりだケロ。りっぱだケロ！'],
  },
  suna: {
    npc: 'kon',
    n: '砂あらしの精 スナミ',
    goal: 'こがね砂丘で、スナミを歌でしずめる',
    boss: 'suna',
    need: ['lamps'],
    pts: () => [[SAND.x, height(SAND.x, SAND.z), SAND.z]],
    pearls: 90,
    item: 'turban',
    a: [
      '砂丘に、とんでもない砂あらしが出てるんだ。レースもできやしない。',
      '中心にいるのは、砂の精スナミ。たつまきにさわると、ふっとばされるぜ。',
      '歌でしずめられるのは、おまえだけだ！',
    ],
    b: ['いい風がもどってきたぜ。', 'スナミのやつ、「だれも遊んでくれなくて さみしかった」んだとさ。ターバン、にあうぜ！'],
  },
  homura: {
    npc: 'hino',
    n: '火口のぬし ホムラ',
    goal: '火口で、小さな竜のホムラをしずめる',
    boss: 'homura',
    need: ['fireflower', 'namazu', 'suna'],
    pts: () => [[VOLC.x, height(VOLC.x, VOLC.z), VOLC.z]],
    pearls: 150,
    item: 'horns',
    a: [
      'ほのおの花も、うたごえも そろったな。いよいよ火口だ。',
      '空からふってくる火の玉は、赤い輪っかの外へにげろ。',
      'ホムラだって、ほんとはやさしいやつなんだ。たのんだぜ！',
    ],
    b: ['ホムラが笑ってる……。何年ぶりかな。', '「ひとりで 島の火をまもるのは、こわかった」ってさ。ありがとうな。'],
  },
  matsuri: {
    npc: 'hino',
    end: 'momo',
    go: 1,
    n: 'ふたつの島の おまつり',
    goal: 'さくら村の モモのところへ',
    need: ['homura'],
    pearls: 200,
    item: 'dragonw',
    items: ['flame'],
    a: ['ぬしたちが、みんなでお礼をしたいんだと。', '今夜、さくら村で ふたつの島のおまつりだ。モモのところへ行ってみな！'],
    b: [
      'まってたよ！ みーんな、集まってくれたの。',
      '海のなかまも、火山のなかまも、もう ひとりぼっちじゃないね。',
      'さあ、空を見て！ ……おかえり、わたしたちの小さな王さま！',
    ],
  },
});
// seasonG: 島ぜんたい、season: うぱの いる場所（エルムが ぬった 季節が あれば そちら）
const seasonG = () => G.iseason ?? S.season ?? [3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][new Date().getMonth()];
const season = () => G.iseason ?? (typeof P == 'object' && P.pos ? seasonAt(P.pos.x, P.pos.z) : null) ?? seasonG();
const today = () => {
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
};

// ---- 新しい衣装 ----
Object.assign(SKINS, {
  flame: { n: 'ほむら', b: '#ff9a6a', y: '#ffe6c2', g: '#e02f3c', d: '#ff7a48' },
  opal: { n: 'しんじゅいろ', b: '#f4f1ff', y: '#ffffff', g: '#a9c8ff', d: '#ffd9ee' },
  cherry: { n: 'さくらもち', b: '#ffc2d8', y: '#fff6ee', g: '#5fae5a', d: '#ffa3c2' },
});
const dome = (r, c, o = {}, a = 1.5) => mesh(new T.SphereGeometry(r, 30, 14, 0, TAU, 0, a), M_(c, { d: 1, ...o }), [0, -0.12, 0]);
Object.assign(ITEMS, {
  explorer: {
    n: 'たんけんぼうし',
    s: 'head',
    build: (f) =>
      f(
        'head',
        hat(
          dome(0.44, '#d8b878', { r: 0.95 }),
          mesh(cyl(0.62, 0.64, 0.04, 34), M_('#d8b878', { r: 0.95 }), [0, -0.08, 0]),
          ring(0.44, 0.04, '#7a5236', -0.03),
        ),
      ),
  },
  icecrown: {
    n: 'こおりのティアラ',
    s: 'head',
    build: (f) => {
      const g = hat(ring(0.42, 0.025, '#cfeeff', -0.03));
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.36;
        g.add(
          mesh(
            new T.OctahedronGeometry(0.1),
            M_('#a8dcff', { e: 0.5, r: 0.1 }),
            [Math.sin(a) * 0.42, 0.1 + (3 - Math.abs(i)) * 0.045, Math.cos(a) * 0.42],
            0,
            [0.6, 1.5 + (3 - Math.abs(i)) * 0.35, 0.6],
          ),
        );
      }
      f('head', g);
    },
  },
  coralt: {
    n: 'さんごのティアラ',
    s: 'head',
    build: (f) => {
      const g = hat(ring(0.42, 0.03, '#ff8f7a', -0.03));
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.4;
        g.add(
          mesh(
            new T.CapsuleGeometry(0.035, 0.16 + (i % 2) * 0.1, 3, 8),
            '#ff7f8f',
            [Math.sin(a) * 0.42, 0.1, Math.cos(a) * 0.4],
            [0, 0, -a * 0.35],
          ),
          mesh(sph(0.05), M_('#fffaf2', { r: 0.1, e: 0.2 }), [Math.sin(a) * 0.42, 0.24 + (i % 2) * 0.05, Math.cos(a) * 0.4]),
        );
      }
      f('head', g);
    },
  },
  turban: {
    n: 'さばくのターバン',
    s: 'head',
    build: (f) => {
      const g = hat(dome(0.45, '#f6ead2', { r: 1 }));
      for (let i = 0; i < 4; i++)
        g.add(
          mesh(
            tor(0.43 - i * 0.05, 0.075, 8, 30),
            M_(i % 2 ? '#e8d3a8' : '#fbf3e2', { r: 1 }),
            [0, -0.04 + i * 0.1, 0],
            [Math.PI / 2 + (i % 2 ? 0.16 : -0.16), 0, 0],
          ),
        );
      g.add(mesh(sph(0.08), M_('#3fb8c8', { r: 0.1, e: 0.3 }), [0, 0.06, 0.46]));
      f('head', g);
    },
  },
  horns: {
    n: 'こどもリュウのつの',
    s: 'head',
    build: (f) => {
      const g = new T.Group();
      for (const s of [-1, 1])
        g.add(
          mesh(bend(cone(0.09, 0.42, 14).translate(0, 0.2, 0), 0.5 * s), '#fff0cf', [s * 0.27, 0.38, 0.02], [-0.25, 0, -s * 0.3]),
        );
      for (let i = 0; i < 3; i++)
        g.add(mesh(cone(0.07, 0.16, 6), '#e8543c', [0, 0.47 - i * 0.05, -0.02 - i * 0.16], [-0.5 - i * 0.3, 0, 0]));
      f('head', g);
    },
  },
  hanami: {
    n: 'さくらのかんざし',
    s: 'head',
    build: (f) => {
      const g = new T.Group();
      [
        [0.36, 0.38, 0.14, 0.15],
        [0.48, 0.24, 0.13, 0.11],
        [0.26, 0.47, 0.05, 0.1],
      ].forEach(([x, y, z, r]) => {
        const m = flower('#ffa3c4', r);
        m.position.set(x, y, z);
        m.rotation.y = 0.5;
        g.add(m);
      });
      for (let i = 0; i < 4; i++) g.add(mesh(sph(0.035, 8, 6), '#ffd3e2', [0.56, 0.12 - i * 0.075, 0.13]));
      f('head', g);
    },
  },
  acorn: {
    n: 'どんぐりぼうし',
    s: 'head',
    build: (f) => {
      const g = hat(
        dome(0.5, '#8a5a34', { r: 1 }, 1.45),
        mesh(bend(cyl(0.035, 0.05, 0.24, 8, 3).translate(0, 0.12, 0), 0.8), '#6b4326', [0, 0.35, 0]),
      );
      for (let i = 0; i < 3; i++) g.add(ring(0.49 - i * 0.07, 0.03, '#a8733f', -0.08 + i * 0.13, { r: 1 }));
      f('head', g);
    },
  },
  santa: {
    n: 'ふゆのふわふわぼうし',
    s: 'head',
    build: (f) =>
      f(
        'head',
        hat(
          mesh(bend(cone(0.42, 0.75, 26).translate(0, 0.36, 0), 0.42), M_('#2f8f6a', { r: 1 }), [0, -0.08, 0]),
          ring(0.43, 0.09, '#ffffff', -0.08, { r: 1 }),
          mesh(sph(0.11), M_('#ffffff', { r: 1 }), [0.2, 0.64, 0]),
        ),
      ),
  },
  cookhat: {
    n: 'コックぼう',
    s: 'head',
    price: 90,
    build: (f) => {
      const g = hat(mesh(cyl(0.38, 0.37, 0.24, 28), M_('#ffffff', { r: 0.9 }), [0, 0.04, 0]));
      for (let i = 0; i < 6; i++)
        g.add(mesh(sph(0.2, 14, 10), M_('#ffffff', { r: 0.9 }), [Math.cos(i * 1.05) * 0.24, 0.27, Math.sin(i * 1.05) * 0.24]));
      g.add(mesh(sph(0.26, 14, 10), M_('#ffffff', { r: 0.9 }), [0, 0.32, 0]));
      f('head', g);
    },
  },
  hige: {
    n: 'ヌシナマズのひげ',
    s: 'face',
    build: (f) => {
      const g = new T.Group();
      for (const s of [-1, 1])
        for (let i = 0; i < 2; i++)
          g.add(
            mesh(
              curve(
                [
                  [s * 0.14, -0.05 - i * 0.05, 0.48],
                  [s * 0.42, -0.08 - i * 0.1, 0.55],
                  [s * 0.66, 0.05 - i * 0.2, 0.48],
                ],
                0.02,
              ),
              '#4a4f78',
            ),
          );
      f('head', g);
    },
  },
  goggle: {
    n: 'レースゴーグル',
    s: 'face',
    build: (f) => {
      const g = new T.Group();
      for (const s of [-1, 1])
        g.add(
          mesh(
            sph(0.15, 18, 12),
            M_('#6fd6ff', { r: 0.05, a: 0.55 }),
            onHead(0.31 * s, 0.03, 1.1),
            [0, s * 0.48, 0],
            [1.05, 0.9, 0.4],
          ),
          mesh(
            tor(0.15, 0.035, 8, 28),
            M_('#e2374d', { r: 0.4 }),
            onHead(0.31 * s, 0.03, 1.14),
            [0, s * 0.48, 0],
            [1.05, 0.9, 1],
          ),
        );
      g.add(mesh(tor(0.56, 0.03, 8, 34), '#4a3a4a', [0, 0.03, -0.03], [Math.PI / 2, 0, 0], [1.14, 0.9, 1]));
      f('head', g);
    },
  },
  scales: {
    n: '人魚のうろこのふく',
    s: 'body',
    build: (f) => {
      f(
        'torso',
        stripe(['#5fc9d8', '#8fe3dc', '#7fa8f0', '#b8f0ea'], 0.22, 0.74, 0.03, (t) => 0.09 * (1 - t) ** 2),
        ring(0.25, 0.035, '#fff0c9', 0.73),
      );
      for (const a of ['armL', 'armR']) f(a, sleeve('#8fe3dc', 0.05, 0.1));
    },
  },
  yukata: {
    n: 'なつまつりのゆかた',
    s: 'body',
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(
          lathe(0.16, 0.78, 0.035, 14, (t) => 0.05 * (1 - t)),
          M_('#2f4f9c', { d: 1, r: 0.9 }),
        ),
        mesh(tor(0.36, 0.055, 8, 32), M_('#ff7a92', { r: 0.9 }), [0, 0.46, 0], [Math.PI / 2, 0, 0], [1.02, 1.02, 1.9]),
        mesh(sph(0.13, 12, 8), '#ff7a92', [0, 0.5, -0.4], 0, [1.5, 0.9, 0.5]),
      );
      for (let i = 0; i < 7; i++) {
        const m = flower('#ffe3a0', 0.06),
          a = i * 0.9 + 0.4,
          y = i % 2 ? 0.27 : 0.62,
          r = torsoR(y) + 0.07;
        m.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
        m.rotation.y = a;
        g.add(m);
      }
      f('torso', g);
      for (const a of ['armL', 'armR']) f(a, sleeve('#2f4f9c', 0.09, 0.12));
    },
  },
  overall: {
    n: 'オーバーオール',
    s: 'body',
    price: 130,
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(lathe(0.16, 0.5, 0.055), M_('#4a7fc9', { d: 1, r: 0.95 })),
        mesh(box(0.3, 0.24, 0.04), M_('#4a7fc9', { r: 0.95 }), [0, 0.57, 0.33], [-0.28, 0, 0]),
      );
      for (const s of [-1, 1])
        g.add(
          mesh(
            curve(
              [
                [s * 0.13, 0.65, 0.31],
                [s * 0.18, 0.78, 0.1],
                [s * 0.15, 0.6, -0.28],
              ],
              0.026,
            ),
            '#4a7fc9',
          ),
          mesh(sph(0.03), '#ffd34d', [s * 0.12, 0.65, 0.34]),
        );
      f('torso', g);
    },
  },
  medal: {
    n: 'チャンピオンメダル',
    s: 'body',
    build: (f) =>
      f(
        'torso',
        mesh(
          curve(
            [
              [-0.2, 0.76, 0.05],
              [0, 0.55, 0.36],
              [0.2, 0.76, 0.05],
            ],
            0.022,
          ),
          '#e2374d',
        ),
        mesh(cyl(0.11, 0.11, 0.035, 24), M_('#ffc93c', { m: 0.6, r: 0.25 }), [0, 0.48, 0.385], [Math.PI / 2, 0, 0]),
        mesh(star(0.06, 0.02), M_('#fff3b0', { e: 0.3 }), [0, 0.48, 0.4]),
      ),
  },
  firecape: {
    n: 'ほのおのマント',
    s: 'back',
    build: (f) => {
      const g = new T.PlaneGeometry(0.75, 0.85, 12, 9).translate(0, -0.42, 0),
        p0 = Float32Array.from(g.attributes.position.array),
        col = [],
        a = C('#ffcf4d'),
        b = C('#e02f2f');
      for (let i = 0; i < g.attributes.position.count; i++) {
        const y = -p0[i * 3 + 1] / 0.85,
          c = b.clone().lerp(a, y * y);
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      const m = mesh(g, M_('#ffffff', { v: 1, d: 1, r: 0.7 }), [0, 0.78, -0.2]);
      m.userData.anim = (t, q) => {
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p0[i * 3],
            y = -p0[i * 3 + 1],
            e = y > 0.8 ? Math.abs(Math.sin(x * 22 + t * 9)) * 0.12 : 0;
          p.setXYZ(
            i,
            x * (0.62 + y * 0.75),
            -y - e,
            -0.22 - y * 0.12 + x * x * 0.5 - y * Math.min(q.speed, 1.4) * 0.55 + Math.sin(t * 7 + y * 7 + x * 4) * 0.06 * y,
          );
        }
        p.needsUpdate = true;
        g.computeVertexNormals();
      };
      f('torso', m, ring(0.235, 0.03, '#ffcf4d', 0.74));
    },
  },
  dragonw: {
    n: 'リュウのつばさ',
    s: 'back',
    build: (f) =>
      f(
        'torso',
        ...wings(
          () => {
            const g = new T.Group();
            g.add(
              wing(
                [
                  [0.2, 0.6, 0.7, 0.85, 1.05, 0.55],
                  [0.85, 0.5, 0.82, 0.3, 0.8, 0.12],
                  [0.65, 0.22, 0.55, 0.05, 0.5, -0.12],
                  [0.35, 0.05, 0.15, 0, 0, 0],
                ],
                '#e8543c',
              ),
            );
            g.add(
              mesh(
                curve(
                  [
                    [0, 0, 0.01],
                    [0.3, 0.5, 0.01],
                    [1.02, 0.56, 0.01],
                  ],
                  0.03,
                ),
                '#a8302c',
              ),
            );
            return g;
          },
          0.55,
          -0.26,
          0.45,
        ),
      ),
  },
  balloon: {
    n: 'ふわふわふうせん',
    s: 'back',
    price: 120,
    build: (f) => {
      const g = new T.Group();
      [
        ['#ff6f91', -0.28, 1.75],
        ['#ffd34d', 0.05, 2.02],
        ['#6fc4f0', 0.36, 1.78],
      ].forEach(([c, x, y]) =>
        g.add(
          mesh(
            curve(
              [
                [0, 0.5, -0.3],
                [x * 0.5, 1.1, -0.42],
                [x, y - 0.2, -0.4],
              ],
              0.008,
            ),
            '#ffffff',
          ),
          mesh(sph(0.21, 18, 14), M_(c, { r: 0.25 }), [x, y, -0.4], 0, [1, 1.2, 1]),
        ),
      );
      g.userData.anim = (t) => {
        g.rotation.z = Math.sin(t * 1.4) * 0.07;
      };
      f('torso', g);
    },
  },
  net: {
    n: 'むしとりあみ',
    s: 'back',
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(cyl(0.022, 0.022, 1.5, 8), '#c4946a', [0.12, 0.9, -0.32], [0, 0, -0.35]),
        mesh(tor(0.22, 0.02, 8, 24), '#7cc25f', [0.45, 1.75, -0.32], [0, 0, -0.35]),
        mesh(cone(0.21, 0.45, 16), M_('#f2fff2', { a: 0.45, d: 1 }), [0.45, 1.75, -0.5], [-Math.PI / 2, 0, 0]),
      );
      f('torso', g);
    },
  },
  aqua: {
    n: '金魚ばちリュック',
    s: 'back',
    build: (f) => {
      const g = new T.Group(),
        k = new T.Group();
      g.add(
        mesh(sph(0.27, 22, 16), M_('#aee9ff', { a: 0.4, r: 0.05 }), [0, 0.55, -0.42]),
        mesh(tor(0.17, 0.03, 8, 24), '#ffffff', [0, 0.77, -0.42], [Math.PI / 2, 0, 0]),
      );
      k.add(
        mesh(sph(0.075, 12, 8), '#ff7a3c', [0.11, 0, 0], 0, [0.6, 0.8, 1.3]),
        mesh(cone(0.06, 0.1, 6), '#ff7a3c', [0.11, 0, -0.12], [Math.PI / 2, 0, 0], [0.4, 1, 1]),
      );
      k.position.set(0, 0.55, -0.42);
      k.userData.anim = (t) => {
        k.rotation.y = -t * 1.6;
        k.position.y = 0.55 + Math.sin(t * 2) * 0.05;
      };
      f('torso', g, k);
    },
  },
});
for (const k of ['flame', 'opal', 'cherry']) ITEMS[k] = { n: SKINS[k].n, s: 'skin' };
ITEMS.cherry.price = 120;

// ---- 拾いもの・置きものの形 ----
const MOREOBJ = {
  twig: () => [
    part(cyl(0.05, 0.08, 1.2, 6), { c: '#8a5f3e', t: '#c4946a', r: [0, 0, 0.5] }),
    part(cyl(0.03, 0.05, 0.5, 6), { c: '#8a5f3e', p: [-0.1, 0.25, 0], r: [0, 0, -0.5] }),
    part(sph(0.1, 8, 6), { c: '#7ccf5f', p: [-0.32, 0.5, 0], s: [1, 0.4, 0.6] }),
  ],
  dango: () => [
    part(cyl(0.025, 0.025, 1.1, 6), { c: '#d9b484' }),
    ...['#ff9cc0', '#fff8ee', '#9fd673'].map((c, i) => part(sph(0.17, 14, 10), { c, k: 1.1, p: [0, 0.4 - i * 0.3, 0] })),
  ],
  chochin: () => [
    part(sph(0.32, 18, 12), { c: '#ff5a4a', t: '#ff9a6a', k: 1.5, s: [1, 1.15, 1] }),
    part(cyl(0.15, 0.15, 0.08), { c: '#3a2a2a', p: [0, 0.37, 0] }),
    part(cyl(0.15, 0.15, 0.08), { c: '#3a2a2a', p: [0, -0.37, 0] }),
  ],
  donguri: () => [
    part(sph(0.22, 14, 10), { c: '#a8682f', t: '#d99a52', s: [1, 1.3, 1] }),
    part(new T.SphereGeometry(0.24, 16, 8, 0, TAU, 0, 1.5), { c: '#6b4326', p: [0, 0.08, 0] }),
    part(cyl(0.03, 0.03, 0.14, 6), { c: '#6b4326', p: [0, 0.36, 0] }),
  ],
  yukidama: () => [part(sph(0.34, 18, 14), { c: '#dcecff', t: '#ffffff', k: 1.15 })],
  hane: () =>
    ['#ff6d8f', '#ffcf4d', '#6fe08a', '#5fb7ff'].map((c, i) =>
      part(sph(0.13, 10, 8), { c, k: 1.2, p: [0, 0.4 - i * 0.24, 0], s: [1.2 - i * 0.22, 1.5, 0.3] }),
    ),
  kessho: () => [
    part(new T.OctahedronGeometry(0.3), { c: '#7fccff', t: '#ffffff', k: 1.6, s: [0.8, 1.7, 0.8] }),
    part(new T.OctahedronGeometry(0.17), {
      c: '#7fccff',
      t: '#fff',
      k: 1.6,
      p: [0.26, -0.2, 0],
      r: [0, 0, -0.5],
      s: [0.8, 1.6, 0.8],
    }),
  ],
  hibana: () =>
    [0, 1, 2, 3, 4, 5]
      .map((i) =>
        part(sph(0.17, 10, 8), {
          c: '#ff3b1f',
          t: '#ffd84d',
          k: 2,
          p: [Math.cos(i * 1.047) * 0.2, 0.05, Math.sin(i * 1.047) * 0.2],
          r: [Math.sin(i * 1.047) * 0.7, 0, -Math.cos(i * 1.047) * 0.7],
          s: [0.7, 1.7, 0.5],
        }),
      )
      .concat(part(sph(0.12), { c: '#fff3a8', k: 2.4, p: [0, 0.14, 0] })),
  daishinju: () => [
    part(sph(0.45, 24, 18), { c: '#f0d8f0', t: '#ffffff', k: 1.6 }),
    part(sph(0.6, 18, 8), { c: '#7f9fd0', t: '#d6e6ff', p: [0, -0.42, 0], s: [1, 0.3, 1] }),
  ],
  lampu: () => [
    part(cyl(0.5, 0.75, 0.5, 8), { c: '#5f8f96', t: '#a8d6d0', p: [0, 0.25, 0] }),
    part(cyl(0.2, 0.32, 2.6, 8), { c: '#6fa3a8', t: '#c9ece4', p: [0, 1.6, 0] }),
    part(cyl(0.5, 0.3, 0.25, 8), { c: '#c9ece4', p: [0, 2.95, 0] }),
    part(sph(0.4, 16, 12), { c: '#9adfe0', k: 0.8, p: [0, 3.35, 0] }),
  ],
};

// ---- つれる魚と、見つけられる生きもの ----
// [名前, 場所, 時間(d昼 n夜), 天気(r雨 s晴), 季節, めずらしさ1-4, 大きさcm, 体, もよう, 形, ヒント]
const FISH = {
  medaka: ['メダカ', 'lake river marsh', '', '', '', 1, [2, 4], '#e8b98a', '#fff0d8', 'slim', 'まっすぐ泳ぐ、小さな魚'],
  funa: ['フナ', 'lake river', '', '', '', 1, [12, 30], '#8f9a6a', '#d8dcae', 'round', '湖のどこにでもいる'],
  ayu: ['アユ', 'river', 'd', '', '', 1, [15, 28], '#a8b86a', '#f2f3cf', 'slim', '昼の川がすき'],
  koi: ['ニシキゴイ', 'lake', 'd', '', '', 2, [40, 85], '#ffffff', '#ff5a3c', 'round', '昼の湖をゆうゆうと'],
  unagi: ['ウナギ', 'river marsh', 'n', '', '', 2, [40, 90], '#4a5a4a', '#c9cfae', 'long', '夜の川や湿地でにょろり'],
  ameoni: ['アメフリウオ', 'lake river', '', 'r', '', 3, [25, 50], '#6f9fe0', '#dff0ff', 'fancy', '雨の日にだけ会える'],
  hotaru: ['ホタルウオ', 'marsh', 'n', '', '', 3, [8, 18], '#5f7a3a', '#e6ff7a', 'round', '夜の湿地で光っている'],
  mizuumi: ['ヌシのこども', 'lake', 'n', 'r', '', 4, [60, 120], '#4a4f78', '#b8bce0', 'cat', '雨の夜の湖に、そっと'],
  aji: ['アジ', 'sea beach south', '', '', '', 1, [15, 35], '#7fa3b8', '#f2f6e8', 'slim', '海の人気者'],
  tai: ['マダイ', 'sea beach', 'd', '', '', 2, [30, 80], '#ff8f8a', '#ffe3dc', 'round', '昼の海の、おめでたい魚'],
  fugu: ['フグ', 'beach sea south', '', '', '', 2, [15, 40], '#e8d28a', '#ffffff', 'ball', 'おこると まんまる'],
  ika: ['ホタルイカ', 'sea beach', 'n', '', '', 2, [5, 9], '#c98ad0', '#8ff0ff', 'squid', '夜の海で青く光る'],
  maguro: ['マグロ', 'sea', '', '', '', 3, [120, 260], '#3f5a8f', '#e6eef6', 'slim', '沖へ向けて投げてみよう'],
  manta: ['ツキノマンタ', 'sea', 'n', 's', '', 4, [150, 320], '#3a4378', '#ffe9a8', 'ray', '晴れた夜の海の、大きな影'],
  chocho: ['チョウチョウウオ', 'south', 'd', '', '', 1, [10, 20], '#ffd84d', '#3a3a4a', 'disc', 'にじの島の昼の浅瀬'],
  kakure: ['カクレクマノミ', 'south', '', '', '', 1, [6, 11], '#ff7a2f', '#ffffff', 'round', 'にじの島のサンゴのそば'],
  tobi: ['ニジトビウオ', 'south', 'd', 's', '', 3, [25, 45], '#6fd0f0', '#ff9ad0', 'fancy', '晴れた日、にじの島で'],
  yougan: ['ヨウガンギョ', 'south', 'n', '', '', 3, [30, 60], '#5a3a3a', '#ff6a2a', 'cat', '夜、火山のある島の海で'],
  sakuradai: ['サクラダイ', 'lake river sea beach', '', '', '0', 2, [15, 30], '#ffa3c4', '#fff0f5', 'disc', '春にだけ、さくら色'],
  kingyo: [
    'おまつりキンギョ',
    'lake river marsh',
    '',
    '',
    '1',
    2,
    [6, 15],
    '#ff4a3a',
    '#ffd0a0',
    'fancy',
    '夏にだけ、すずしげに',
  ],
  sanma: ['サンマ', 'sea beach', '', '', '2', 2, [25, 38], '#5f7fae', '#eef3f8', 'long', '秋にだけ、銀色にひかる'],
  wakasagi: ['ワカサギ', 'lake', '', '', '3', 2, [7, 15], '#c9dce8', '#ffffff', 'slim', '冬の湖で、群れになって'],
};
// [名前, 場所, 時間, 天気, 季節, 形, 色, 色2, ヒント]
const CRIT = {
  tentou: ['テントウムシ', 'meadow', 'd', '', '012', 'bug', '#e8403a', '#2a2430', '昼のさくら草原'],
  kabuto: ['カブトムシ', 'forest', 'n', '', '1', 'beetle', '#6b3f22', '#3a2214', '夏の夜の森'],
  suzu: ['スズムシ', 'meadow forest', 'n', '', '2', 'bug', '#4a5a3a', '#c9d6a0', '秋の夜に、りんりん'],
  usagi: ['ユキウサギ', 'meadow snow forest', '', '', '3', 'bunny', '#ffffff', '#ffc4d0', '冬の草原や雪山'],
  risu: ['シマリス', 'forest', 'd', '', '', 'bunny', '#c98a4a', '#6b4326', '昼の森のなか'],
  katatsu: ['カタツムリ', 'meadow forest marsh', '', 'r', '', 'snail', '#e8c98a', '#a8683c', '雨の日の草のかげ'],
  ama: ['アマガエル', 'marsh meadow', '', 'r', '', 'frog', '#7cd05a', '#f2ffd0', '雨がふると出てくる'],
  fukuro: ['コノハズク', 'forest', 'n', '', '', 'bird', '#9a7657', '#f4e3c4', '夜の森の木のそば'],
  yadokari: ['ヤドカリ', 'beach', '', '', '', 'snail', '#ff8a5a', '#f2e3c4', 'なぎさの砂の上'],
  sasori: ['サバクトカゲ', 'desert', 'd', '', '', 'lizard', '#e0a85a', '#fff0c9', '昼のこがね砂丘'],
  raicho: ['ライチョウ', 'snow', '', '', '', 'bird', '#f7faff', '#8f8a94', 'しろがね山の雪の中'],
  hachi: ['ハチドリ', 'jungle', 'd', '', '', 'bird', '#3fc98a', '#ff5a8f', '昼のみどりの入り江'],
  morpho: ['ヨルガオトカゲ', 'jungle', 'n', '', '', 'lizard', '#7a5cf0', '#c9ffe0', '夜のみどりの入り江'],
  pengin: ['コオリペンギン', 'icev', '', '', '', 'bird', '#4a6a9c', '#ffffff', 'こおりの谷をよちよち'],
  hinoko: ['ヒノコトカゲ', 'volcano', '', '', '', 'lizard', '#ff5a2a', '#ffd84d', '火山の岩のあいだ'],
  kurage: ['ミカヅキクラゲ', 'city', '', '', '', 'jelly', '#c9e6ff', '#ffb8e0', 'みなもの都をふわふわ'],
  tatsu: ['タツノオトシゴ', 'city', '', '', '', 'horse', '#ffc04d', '#fff0b8', '都のサンゴのそば'],
};
const BOOKGOAL = [
  [8, 'net'],
  [20, 'aqua'],
  [Object.keys(FISH).length + Object.keys(CRIT).length, 'opal'],
];

// ---- 赤ちゃんウーパー ----  [名前, 体の色, 見つかる場所のヒント, x, z, 高さの指定]
const BABY = {
  momota: ['モモタ', 'pink', 'さくら村の、いちばん大きな木のうら', 71, 256],
  sora: ['ソラ', 'blue', '湖のさんばしのさき', 42, 79.5],
  kinako: ['キナコ', 'gold', '砂丘の、サボテンのむこう', 437, 62],
  moko: ['モコ', 'wild', '森のおくの、大きなキノコの近く', -372, -62],
  yoru: ['ヨル', 'night', '夜がにあう湿地のはずれ', -322, 262],
  mochi: ['モチ', 'opal', '雪山のふもとの、北のほう', 138, -286],
  sora2: ['フワ', 'mint', 'いちばん高い そらの小島', 0, 0, 'sky'],
  maron: ['マロン', 'flame', '火山のうらがわ', 806, -596],
  koori: ['ルリ', 'cherry', 'にじの島の、南の入り江', 742, -478],
  awa: ['アワ', 'rainbow', 'みなもの都の、いちばんはずれ', CITY.x - 74, CITY.z + 52, 'deep'],
};
// ---- タイムアタック ---- [名前, 金, 銀, 銅, スタートの向き, 輪の位置]
const TAS = {
  dune: [
    'こがね砂丘コース',
    34,
    45,
    62,
    () =>
      [
        [318, 30],
        [335, -10],
        [372, -40],
        [415, -45],
        [440, -5],
        [432, 45],
        [398, 75],
        [355, 78],
        [326, 66],
      ].map(([x, z]) => [x, height(x, z) + 1.6, z]),
    [310, 52],
  ],
  lake: [
    'みなもの湖 すいすいコース',
    30,
    42,
    60,
    () =>
      [
        [24, 62, 0.4],
        [-14, 56, -4],
        [-48, 34, 0.4],
        [-62, -4, -5],
        [-42, -44, 0.4],
        [0, -60, -5],
        [40, -44, 0.4],
        [54, -6, -4],
        [38, 38, 0.4],
      ].map(([x, z, y]) => [x, y, z]),
    [48, 98],
  ],
  sky: [
    'しろがね山 大滑空コース',
    48,
    58,
    80,
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const t = 0.1 + i * 0.122,
          x = lerp(60, 108, t) + Math.sin(i * 1.3) * 16,
          z = lerp(-324, 196, t);
        return [x, Math.max(lerp(104, 14, t), height(x, z) + 3), z];
      }),
    [66, -322],
  ],
  isle: [
    'にじの島 ぐるりコース',
    38,
    50,
    72,
    () =>
      [
        [606, -520],
        [640, -500],
        [688, -492],
        [738, -500],
        [782, -528],
        [772, -558],
        [728, -556],
        [690, -576],
        [652, -590],
        [612, -560],
      ]
        .map(([x, z]) => landNear(x, z, 1.5, 60, 0.7))
        .map(([x, z]) => [x, height(x, z) + 1.7, z]),
    [592, -520],
  ],
};
// ---- 家具 ---- [名前, ねだん, 当たりの半径, 部品]
const wd = '#b98a60',
  wl = '#dcb488';
const FURN = {
  table: [
    '木のテーブル',
    20,
    0.7,
    () => [part(cyl(0.85, 0.85, 0.1, 24), { c: wl, p: [0, 0.75, 0] }), part(cyl(0.12, 0.3, 0.75), { c: wd, p: [0, 0.37, 0] })],
  ],
  chair: [
    'きのこのいす',
    15,
    0.35,
    () => [
      part(new T.SphereGeometry(0.42, 18, 8, 0, TAU, 0, 1.55), { c: '#e0453f', t: '#ff8a6b', p: [0, 0.38, 0], s: [1, 0.6, 1] }),
      part(cyl(0.18, 0.24, 0.4), { c: '#fff3e2', p: [0, 0.2, 0] }),
      ...[0, 1, 2].map((i) =>
        part(sph(0.08, 8, 6), { c: '#fff', p: [Math.cos(i * 2.1) * 0.22, 0.6, Math.sin(i * 2.1) * 0.22], s: [1, 0.4, 1] }),
      ),
    ],
  ],
  bed: [
    'ふかふかベッド',
    60,
    0.9,
    () => [
      part(box(1.6, 0.35, 2.4), { c: wd, p: [0, 0.25, 0] }),
      part(box(1.5, 0.3, 2.3), { c: '#fffaf2', p: [0, 0.5, 0] }),
      part(box(1.56, 0.2, 1.5), { c: '#ff9cb8', t: '#ffc4d4', p: [0, 0.62, 0.4] }),
      part(sph(0.4, 14, 10), { c: '#ffffff', p: [0, 0.75, -0.8], s: [1.3, 0.4, 0.7] }),
      part(box(1.7, 1.1, 0.14), { c: wd, t: wl, p: [0, 0.65, -1.2] }),
    ],
  ],
  sofa: [
    'まるいソファ',
    45,
    0.8,
    () => [
      part(box(1.8, 0.45, 0.9), { c: '#5fb8b0', p: [0, 0.35, 0] }),
      part(new T.CapsuleGeometry(0.28, 1.4, 5, 12), { c: '#4aa39b', p: [0, 0.75, -0.4], r: [0, 0, Math.PI / 2] }),
      ...[-1, 1].map((s) => part(sph(0.32, 14, 10), { c: '#4aa39b', p: [s * 0.95, 0.5, 0.05], s: [0.8, 1, 1.4] })),
    ],
  ],
  shelf: [
    '本だな',
    40,
    0.6,
    () => [
      part(box(1.5, 2, 0.45), { c: wd, p: [0, 1, 0] }),
      ...[0, 1, 2].flatMap((j) =>
        [0, 1, 2, 3, 4, 5].map((i) =>
          part(box(0.14, 0.42, 0.3), {
            c: ['#ff6f91', '#ffd34d', '#5fb8b0', '#8d6fd1', '#7cc25f', '#fff3e2'][(i + j) % 6],
            p: [-0.55 + i * 0.22, 0.42 + j * 0.62, 0.12],
          }),
        ),
      ),
    ],
  ],
  rug: [
    'おひさまラグ',
    25,
    0,
    () => [
      part(cyl(1.6, 1.6, 0.03, 36), { c: '#ffb84d', p: [0, 0.02, 0] }),
      part(cyl(1.25, 1.25, 0.04, 36), { c: '#fff0c9', p: [0, 0.03, 0] }),
      part(cyl(0.75, 0.75, 0.05, 30), { c: '#ff8f6a', p: [0, 0.04, 0] }),
    ],
  ],
  lamp: [
    'ほたるランプ',
    30,
    0.2,
    () => [
      part(cyl(0.25, 0.3, 0.08), { c: wd, p: [0, 0.04, 0] }),
      part(cyl(0.04, 0.05, 1.5), { c: wd, p: [0, 0.8, 0] }),
      part(sph(0.28, 16, 12), { c: '#ffe39a', t: '#fff3c9', k: 1.8, p: [0, 1.7, 0] }),
    ],
  ],
  tank: [
    'ちいさな水そう',
    70,
    0.6,
    () => [
      part(box(1.3, 0.6, 0.6), { c: wd, p: [0, 0.3, 0] }),
      part(box(1.2, 0.75, 0.5), { c: '#4fc4e0', t: '#c9f6ff', k: 1.2, p: [0, 0.98, 0] }),
      ...[0, 1, 2].map((i) =>
        part(sph(0.07, 10, 8), {
          c: ['#ff7a3c', '#ffd34d', '#ff9cc0'][i],
          k: 1.2,
          p: [-0.35 + i * 0.35, 0.85 + (i % 2) * 0.25, 0.27],
          s: [1.5, 1, 0.4],
        }),
      ),
    ],
  ],
  flowerr: ['花だん（さくら色）', 12, 0, () => flowerbed('#ff9cc0', '#ffd9e6')],
  flowery: ['花だん（たんぽぽ色）', 12, 0, () => flowerbed('#ffd34d', '#fff0a8')],
  flowerb: ['花だん（そら色）', 12, 0, () => flowerbed('#6fb0ff', '#d6e8ff')],
  sapling: [
    'さくらの若木',
    40,
    0.25,
    () => [
      part(cyl(0.07, 0.13, 1.5, 7), { c: '#7a5646', p: [0, 0.75, 0] }),
      ...leaves(0, 2, 0, 0.8, 34, '#f593b4', '#ffe0ea', 0.7),
    ],
  ],
  bench: [
    'ガーデンベンチ',
    25,
    0.7,
    () => [
      part(box(1.7, 0.1, 0.55), { c: wl, p: [0, 0.48, 0] }),
      part(box(1.7, 0.5, 0.08), { c: wl, p: [0, 0.85, -0.26], r: [-0.12, 0, 0] }),
      ...[-1, 1].map((s) => part(box(0.1, 0.5, 0.5), { c: wd, p: [s * 0.72, 0.25, 0] })),
    ],
  ],
  fountain: [
    'ふんすい',
    150,
    1.4,
    () => [
      part(cyl(1.5, 1.6, 0.5, 28), { c: '#b8b4c4', t: '#e6e3ee', p: [0, 0.25, 0] }),
      part(cyl(1.32, 1.32, 0.05, 28), { c: '#5fd0e0', k: 1.2, p: [0, 0.5, 0] }),
      part(cyl(0.16, 0.26, 1.3), { c: '#d6d2e0', p: [0, 0.9, 0] }),
      part(cyl(0.7, 0.25, 0.25, 24), { c: '#e6e3ee', p: [0, 1.5, 0] }),
      part(cyl(0.6, 0.6, 0.04, 24), { c: '#8fe6f0', k: 1.3, p: [0, 1.62, 0] }),
    ],
  ],
  toro: [
    'いしどうろう',
    45,
    0.4,
    () => [
      part(cyl(0.4, 0.5, 0.2, 6), { c: '#8f8c99', p: [0, 0.1, 0] }),
      part(cyl(0.15, 0.2, 0.9, 6), { c: '#a9a6b3', p: [0, 0.6, 0] }),
      part(cyl(0.3, 0.26, 0.4, 6), { c: '#ffe39a', k: 1.6, p: [0, 1.25, 0] }),
      part(cone(0.6, 0.4, 6), { c: '#8f8c99', p: [0, 1.65, 0] }),
    ],
  ],
  teru: [
    'てるてるぼうず',
    60,
    0.2,
    () => [
      part(cyl(0.05, 0.06, 1.9), { c: wd, p: [-0.4, 0.95, 0] }),
      part(cyl(0.04, 0.04, 0.6), { c: wd, p: [-0.12, 1.88, 0], r: [0, 0, Math.PI / 2] }),
      part(sph(0.2, 14, 10), { c: '#ffffff', p: [0.1, 1.5, 0] }),
      part(cone(0.3, 0.55, 16), { c: '#ffffff', p: [0.1, 1.15, 0] }),
      ...[-1, 1].map((s) => part(sph(0.028, 6, 5), { c: '#2a1a2b', p: [0.1 + s * 0.07, 1.52, 0.18] })),
      part(tor(0.12, 0.02), { c: '#ff6f91', p: [0.1, 1.36, 0], r: [Math.PI / 2, 0, 0] }),
    ],
  ],
  statue: [
    'うぱの金の像',
    300,
    0.7,
    () => [
      part(box(1.2, 0.5, 1.2), { c: '#d6d2e0', p: [0, 0.25, 0] }),
      part(sph(0.4, 18, 14), { c: '#ffc93c', p: [0, 0.95, 0] }),
      part(sph(0.5, 20, 14), { c: '#ffd860', t: '#fff0b0', p: [0, 1.6, 0], s: [1.2, 0.9, 1] }),
      ...[-1, 1].flatMap((s) =>
        [0.9, 0.35, -0.2].map((a) =>
          part(new T.CapsuleGeometry(0.06, 0.32, 3, 8), {
            c: '#ffb52e',
            p: [s * (0.68 + Math.cos(a) * 0.1), 1.68 + Math.sin(a) * 0.25, 0],
            r: [0, 0, s * (a - Math.PI / 2)],
          }),
        ),
      ),
    ],
  ],
};
function flowerbed(a, b) {
  const L = [
    part(box(1.7, 0.22, 0.9), { c: '#9a6a48', p: [0, 0.11, 0] }),
    part(box(1.55, 0.08, 0.75), { c: '#5f4033', p: [0, 0.22, 0] }),
  ];
  for (let i = 0; i < 14; i++) {
    const x = -0.65 + (i % 7) * 0.217,
      z = i < 7 ? -0.18 : 0.18,
      h = 0.45 + ((i * 5) % 4) * 0.06;
    L.push(
      part(cyl(0.015, 0.02, h - 0.2, 4), { c: '#5fae45', p: [x, 0.1 + h / 2, z] }),
      part(sph(0.1, 8, 6), { c: a, t: b, k: 1.1, p: [x, h + 0.05, z], s: [1, 0.55, 1] }),
      part(sph(0.035, 6, 4), { c: '#fff3a8', p: [x, h + 0.11, z] }),
    );
  }
  return L;
}
const ROOFS = [
  ['あか', '#e0554f', '#ff9a80'],
  ['そら', '#4a9fd0', '#a6dcf5'],
  ['もり', '#4f9a58', '#a8dc7a'],
  ['むらさき', '#8d6fd1', '#cdb6ff'],
  ['ひまわり', '#f0a63c', '#ffdc7a'],
  ['さくら', '#f28db0', '#ffd6e4'],
  ['チョコ', '#6b4226', '#a9744c'],
  ['ミント', '#4fbfa0', '#c4f5e2'],
  ['ゆき', '#c9d8e8', '#ffffff'],
  ['よぞら', '#2f3a86', '#8f9ae8'],
  ['きんいろ', '#d9a020', '#ffe88a'],
];
