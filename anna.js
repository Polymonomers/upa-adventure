// やりたいことの案内、おしらせの記録、セーブを控える声かけ、住人との なかよし度
'use strict';
const freshPx = () => ({
  px: {
    fr: {}, // 住人との なかよし度
    ft: {}, // さいごに おしゃべりした日
    fg: {}, // さいごに おくりものをした日
    fl: {}, // なかよしレベルの ごほうびを もらった所まで
    bk: 0, // さいごに セーブコードを控えた時こく
    bn: 0, // さいごに 声をかけた日
    fc: {}, // かけあわせで生まれた花の色
    aq: [], // すいぞくかんで泳がせる魚
    md: 0, // おまつりメダル
    fe: {}, // 見たことのある おまつり
    fd: 0, // さいごに おまつりをした日
    ct: 0, // さいごに コンテストに出した日
    om: 0, // さいごに おみくじを引いた日
    ds: {}, // ふたりで あそぶの さいこう記録
  },
});
function cleanPx(o, f, num, obj) {
  Object.assign(f, freshPx());
  const p = obj(o.px),
    q = f.px,
    int = (v, hi) => Math.round(num(v, 0, hi, 0));
  for (const k in RES) {
    for (const [a, hi] of [
      ['fr', 999],
      ['ft', 1e6],
      ['fg', 1e6],
      ['fl', 5],
    ]) {
      const v = int(obj(p[a])[k], hi);
      if (v) q[a][k] = v;
    }
  }
  q.bk = int(p.bk, 1e14);
  for (const k of ['bn', 'fd', 'ct', 'om']) q[k] = int(p[k], 1e6);
  q.md = int(p.md, 9999);
  for (const k in obj(p.fc)) if (splitF(k) && isBred(k) && p.fc[k]) q.fc[k] = 1;
  if (Array.isArray(p.aq))
    q.aq = [...new Set(p.aq)].filter((k) => typeof k == 'string' && Object.keys(FISH).includes(k) && f.book[k]).slice(0, AQMAX);
  for (const k in EVS) if (obj(p.fe)[k]) q.fe[k] = 1;
  for (const k in ASOBI) {
    const v = int(obj(p.ds)[k], 9999);
    if (v) q.ds[k] = v;
  }
}

// ---- おしらせ ----
const tlog = []; // さいきんの おしらせ [文, 時こく]
let tseen = 0;
function note(t) {
  tlog.unshift([t, new Date()]);
  if (tlog.length > 40) tlog.pop();
  tseen++;
}

// ---- やりたいこと ----
let gd = null; // 案内しているところ { n, p }
const npcAt = (f) => npcs[typeof f == 'string' ? f : Object.keys(NPCS).find((k) => NPCS[k][f[0]])].g.position,
  at2 = (x, z) => V3(x, height(x, z), z),
  wayAt = (re) => ways.find((w) => re.test(w.n));
// lock: おわらせると できるようになるタスク
const GUIDE = [
  ['あそぶ', 'つりを する', '湖・川・海べで 魚をつる', 'rod', () => wayAt(/さんばし/)],
  ['あそぶ', 'すごろくで あそぶ', 'さくら村の となり。しんじゅを ふやそう', null, () => at2(SGH.x, SGH.z)],
  ['あそぶ', 'タイムアタックに 挑戦', '砂丘のコースを かけぬける', null, () => V3(...TAS.dune[4]()[0])],
  ['あそぶ', 'おまつりに 行く', '自分の町で、1日1回ひらける', 'town1', () => fesAt()],
  ['あそぶ', 'ふたりで あそぶ', '1つの画面で、いっしょに 冒険。ミニゲームも', null, 'duo'],
  ['つくる', '服や かぐを つくる', 'クラフト屋さんで、かいた絵が 作品に', null, () => npcAt(['craft'])],
  ['つくる', '花かざりを つくる', 'そだてた花で、オリジナルの アクセサリー', null, () => npcAt(['craft'])],
  ['つくる', 'りょうりを する', 'さくら村の「みんなの おなべ」で', 'farm', () => G.pot],
  ['つくる', '商品を つくって 売る', '自分の町の お店で', 'town1', () => shopAt(0, 0, 1.6)],
  ['そだてる', 'やさいや 花を そだてる', 'おうちの庭に「はたけ」か「花だん」をおく', 'home', () => yardP(0)],
  ['そだてる', '住人と なかよくなる', '町の住人と、おしゃべりや おくりもの', 'town1', () => at2(TOWN.x, TOWN.z + 7)],
  ['そだてる', 'でんせつの 生きものを さがす', 'ずかんの「でんせつ」に ヒントがある', null, 'book'],
  ['くらす', 'おうちへ 行く', 'もようがえ、増改築、くつろぐ', 'home', () => yardP(0)],
  ['くらす', '町づくりを する', '建物・道・かざりを 好きな場所に', 'town1', () => at2(TOWN.x + 6, TOWN.z + 3.2)],
  ['くらす', '服を 買う', 'ポンのおみせ', null, () => npcAt(['shop'])],
  ['くらす', 'きせかえを する', 'いつでも どこでも できる', null, 'wear'],
  ['くらす', 'しゃしんを とる', 'ポーズや 表情も えらべる', null, () => openPhoto],
  ['くらす', 'すいぞくかんに 入る', 'つった魚を、ほんものの大きさで', 'town1', () => facAt('aqua'), 'aqua'],
  ['たび', 'ききゅうで とぶ', '好きな場所へ、空の旅', 'town1', () => facAt('kikyu'), 'kikyu'],
  ['たび', 'にじの島へ', 'おおガメのマルが のせてくれる', 'stones', () => npcs.maru2.g.position],
  ['たび', '海の都へ', 'もぐって行く、海の底の都', 'song', () => V3(CITY.x, height(CITY.x, CITY.z) + 1, CITY.z)],
  ['たび', '雲の王国へ', 'しろがね山の 上の空から', 'skycall', () => npcs.moku.g.position],
  ['たび', '地下の いせきへ', 'もぐらの ドリル博士に たのむ', 'skyfest', () => npcs.doril.g.position],
  ['たび', '月へ', 'ちていの ロケットで', 'u6', () => npcs.doril.g.position],
];
const yardP = (i) => at2(HOMES[i].x, HOMES[i].z + 6),
  facAt = (k) => {
    const b = S.town.b.find((q) => q.k == k);
    return b && at2(TOWN.x + b.x + Math.sin(b.a) * (FOOT[k] + 1), TOWN.z + b.z + Math.cos(b.a) * (FOOT[k] + 1));
  };
// そのタスクへ たどりつくために、いま できる最初のタスク
function firstStep(id, seen = new Set()) {
  if (seen.has(id)) return null;
  seen.add(id);
  if (st(id) == 1 || canTake(id)) return id;
  for (const k of Qs[id].need || [])
    if (st(k) != 2) {
      const r = firstStep(k, seen);
      if (r) return r;
    }
  return null;
}
let gTab = 0;
function guideTo(n, p) {
  gd = {
    n,
    p: () => {
      const v = p(); // ワープの花などは、ただの { x, y, z } で かえってくる
      return !v || v.distanceTo ? v : V3(v.x, v.y ?? height(v.x, v.z), v.z);
    },
  };
  closePanel();
  Snd.play('got');
  toast(`案内をはじめるよ。黄色い しるしを めざそう（${n}）`);
  hud();
}
function stopGuide(t) {
  gd = null;
  if (t) toast(t);
  hud();
}
function guideRow([, n, d, lock, p, fac], i) {
  const L = lock && st(lock) != 2 && !(lock == 'town1' && S.make) ? lock : null,
    s = L && firstStep(L),
    nf = !L && fac && !hasFac(fac),
    tg = !L && !nf && typeof p == 'function' ? p() : null,
    pos = tg?.x != null ? tg : null,
    w = pos && !P.room ? nearWay(pos) : -1;
  return `<div class="q gq ${L || nf ? 'done' : ''}"><b>${n}</b><small>${
    L
      ? s
        ? `まずは「${esc(Qs[s].n)}」を ${st(s) == 1 ? 'おわらせよう' : `${NPCS[Qs[s].npc].n}から うけよう`}`
        : 'もう少し 冒険が すすむと できるよ'
      : nf
        ? `町に「${FAC[fac][0]}」を 建てると できるよ`
        : d
  }</small><div class="gb">${
    L
      ? s
        ? `<button class="mini" data-s="${s}">そこへ 案内</button>`
        : ''
      : nf
        ? ''
        : `<button class="mini" data-g="${i}">${pos ? '案内する' : 'ひらく'}</button>${w >= 0 ? `<button class="mini" data-w="${w}">近くへ ワープ</button>` : ''}`
  }</div></div>`;
}
// 歩くよりずっと近い、ひらいているワープの花
function nearWay(p) {
  let b = -1,
    bd = Math.min(150, hyp(p.x - P.pos.x, p.z - P.pos.z) * 0.6);
  ways.forEach((w, i) => {
    const d = hyp(w.x - p.x, w.z - p.z);
    if (S.way[i] && sameEra(w) && d < bd) (bd = d), (b = i);
  });
  return b;
}
MORE.guide = (b) => {
  const T_ = ['あそぶ', 'つくる', 'そだてる', 'くらす', 'たび', 'おしらせ'];
  b.innerHTML = `<h2>やりたいこと</h2><div class="slots">${T_.map((t, i) => `<button data-t="${i}" aria-pressed="${gTab == i}">${t}</button>`).join('')}</div>${
    gd ? `<button class="btn sub" id="gstop">「${esc(gd.n)}」への 案内を やめる</button>` : ''
  }${
    gTab == 5
      ? tlog.length
        ? tlog
            .map(
              ([t, d]) =>
                `<div class="q lg"><small>${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}</small><b>${esc(t)}</b></div>`,
            )
            .join('')
        : '<p>まだ ありません。</p>'
      : GUIDE.map((g, i) => (g[0] == T_[gTab] ? guideRow(g, i) : '')).join('')
  }`;
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(Object.values(e.dataset)[0])));
  on('[data-t]', (i) => ((gTab = +i), Snd.play('ui'), drawPanel(), ($('#pb').scrollTop = 0)));
  on('#gstop', () => (stopGuide(), redraw()));
  on('[data-w]', (i) => warp(+i));
  on('[data-s]', (id) => {
    if (st(id) == 1) {
      S.track = id;
      gd = null;
      closePanel();
      return hud();
    }
    const k = Qs[id].npc;
    guideTo(NPCS[k].n, () => npcs[k].g.position);
  });
  on('[data-g]', (i) => {
    const [, n, , , p] = GUIDE[i];
    if (typeof p == 'string') return p == 'duo' || p == 'book' || p == 'wear' ? openPanel(p) : 0;
    const v = p();
    if (typeof v == 'function') return closePanel(), v();
    if (v) guideTo(n, p);
  });
};
function stepGuide() {
  if (tick % 20 == 7 && gd) {
    const p = gd.p();
    if (!p) return stopGuide();
    if (hyp(p.x - P.pos.x, p.z - P.pos.z) < 5 && Math.abs(p.y - P.pos.y) < 6) {
      Snd.play('win');
      stopGuide(`ついたよ！（${gd.n}）`);
    }
  }
  if (tick % 120 == 31) saveNag();
}

// ---- セーブを控える ---- このブラウザの中にだけ 保存している版で、ときどき声をかける
const nagDue = () =>
  !Cloud.ok && !G.debug && Object.values(S.q).filter((q) => q.st == 2).length >= 4 && Date.now() - S.px.bk > 6048e5;
let nagAt = 0;
function saveNag() {
  const d = nagDue();
  document.body.classList.toggle('nag', d);
  if (!d || S.px.bn == townDay()) return;
  if (panel || talk.on || P.ride || P.fish || !$('#get').hidden || G.mini || G.fes) return void (nagAt = 0);
  if (!nagAt) nagAt = performance.now();
  if (performance.now() - nagAt < 9e4) return; // あそびはじめて すぐには 言わない
  S.px.bn = townDay();
  toast(
    S.px.bk
      ? 'セーブコードを しばらく控えていないよ。「せってい」から コピーしておくと安心！'
      : 'だいじな冒険が きえないように、「せってい」の セーブコードを メモに控えておこう！',
  );
}
const markBk = () => {
  S.px.bk = Date.now();
  document.body.classList.remove('nag');
  save(1);
};
// iPadの「共有」から、メモやメールへ送る
function bindShare() {
  const e = $('#share');
  if (!e) return;
  e.hidden = !navigator.share;
  e.onclick = async () => {
    save();
    try {
      await navigator.share({ title: 'うぱの大冒険 セーブコード', text: toCode() });
      markBk();
      $('#codemsg').textContent = '送りました。これで もしものときも安心です。';
      $('#codemsg').hidden = false;
    } catch (_) {}
  };
}

// ---- 住人との なかよし度 ----
const FLV = [0, 8, 28, 52, 82, 115]; // レベルごとの なかよし度
const frLv = (k) => FLV.filter((v) => (S.px.fr[k] || 0) >= v).length - 1,
  hearts = (k) => '♥'.repeat(frLv(k)) + '♡'.repeat(5 - frLv(k));
// すきなもの [種類 f花 d料理 c野菜, もの]、2だんかいめの お話、4だんかいめの お話
const FRI = {
  viva: [
    'd',
    'curry',
    [
      'じつは おいら、はじめて建てた小屋は 一晩で たおれたんだ。',
      'でも、くやしくて 次の日も建てた。いまの腕は、しっぱいの おかげさ！',
    ],
    [
      'おうちに まねかれた。かべには、小さな木の家の もけいが 100こ！',
      '「いちばん新しいのは、おまえさんの町だ。ほら、うぱも いるだろ？」',
    ],
  ],
  mike: [
    'd',
    'yaki',
    [
      'にゃ……ほんとはね、はじめて売れたのは、自分で ひろった貝がらだったにゃ。',
      '「きれいだね」って言われたのが うれしくて、お店が すきになったにゃ。',
    ],
    [
      'おうちに まねかれた。たなの まんなかに、小さな貝がらが かざってある。',
      '「はじめてのお客さんが、あとで かえしに来てくれたにゃ。これは 売りものじゃないにゃ」',
    ],
  ],
  kuru: [
    'c',
    'corn',
    [
      'わたしね、うめた どんぐりの場所を、いつも わすれちゃうの。',
      'でもね、わすれた所から 木がはえるの。森が ひろがるなら、それも いいかなって！',
    ],
    [
      'おうちに まねかれた。地図に、しるしが いっぱい ついている。',
      '「これ、わたしが わすれた どんぐりの木！ あなたの町にも、1本 はえてきたよ」',
    ],
  ],
  penta: [
    'd',
    'soup',
    [
      'ぼく、じつは 泳ぐのが こわかったんだペン。',
      'つりなら 水に入らなくていいって 気づいて、毎日 海を見てたら、こわくなくなったペン。',
    ],
    [
      'おうちに まねかれた。かべいっぱいに、にげられた魚の絵が はってある。',
      '「にがした魚は、みんな 友だちペン。また会おうって、約束してるんだペン」',
    ],
  ],
  mery: [
    'f',
    'kasumi',
    ['このスカーフね、おばあちゃんの毛で あんであるの。', 'さむい夜も、おばあちゃんに だっこされてるみたいなのよ。'],
    [
      'おうちに まねかれた。あみかけの 小さなマフラーが、いすの上に。',
      '「あなたの分よ。まだ半分だけど……ゆっくり あむのが、たのしいの」',
    ],
  ],
  konta: [
    'f',
    'yuri',
    [
      '占いが はずれたこと、あるよ。「きょうは雨」って言ったら、晴れたんだ。',
      'でも、みんな カサをさして おどってくれた。はずれるのも、わるくないね。',
    ],
    [
      'おうちに まねかれた。水晶玉に うつっているのは……わらっている うぱ。',
      '「きみの みらいは、見なくても わかる。だって、いつも だれかと いっしょだもの」',
    ],
  ],
  pao: [
    'c',
    'suika',
    [
      'ぼく、力が強すぎて、だいじなものを よく こわしちゃったんだぞう。',
      'だから 小さなお花を そっと持つ れんしゅうを、毎日してるんだぞう。',
    ],
    [
      'おうちに まねかれた。まどべに、小さな花が 1りん。',
      '「きのう、はじめて おらずに つめたんだぞう！ いちばんに 見せたかったぞう」',
    ],
  ],
  ran: [
    'c',
    'satsuma',
    [
      'ワタシ、ほんとは 大食いアル。りょうりは、待ちきれなくて おぼえたアル。',
      'でも、みんなの「おいしい」を聞くと、食べるより おなかいっぱいになるアル。',
    ],
    ['おうちに まねかれた。テーブルには、ふたり分の おさら。', '「ひとりで食べる ごちそうより、ふたりで食べる おにぎりアル！」'],
  ],
  moko: [
    'f',
    'tulip',
    [
      'お花のことばが わかるの、ほんとうなの。ないしょよ？',
      'いま、あなたの足もとの草がね、「ふまないでくれて ありがとう」って。',
    ],
    [
      'おうちに まねかれた。部屋じゅうの花が、いっせいに ゆれた。',
      '「お花たちがね、あなたの名前を おぼえたって。すごいことなのよ？」',
    ],
  ],
  toto: [
    'f',
    'ajisai',
    ['わしの こうらには、100年ぶんの 日記が きざんであるんじゃ。', 'せなかじゃから、自分では 読めんがのう。ふぉっふぉっ。'],
    [
      'おうちに まねかれた。こうらの文字を、読んであげた。',
      '「『きょう、あたらしい友だちが できた』……ほう、100年まえも、きのうも、同じことを 書いておったか」',
    ],
  ],
  bea: [
    'c',
    'mugi',
    ['しっぱいした パンも、すてないんだ。', '小さく切って、小鳥たちの朝ごはん。だから 朝は、いつも にぎやかさ。'],
    [
      'おうちに まねかれた。オーブンから、うぱの形の パンが！',
      '「……ちょっと、エラが ふくらみすぎたかな。でも、いいにおいだろう？」',
    ],
  ],
  pipi: [
    'f',
    'cosmos',
    ['ラ〜♪ ……ほんとはね、人前で歌うの、いまも どきどきするの。', 'だから、いつも ひとりだけを見て 歌うの。きょうは、あなた！'],
    [
      'おうちに まねかれた。ピピが、小さな声で 新しい歌を 歌ってくれた。',
      '「この歌の名前はね、『うぱ』。まだ だれにも ないしょよ」',
    ],
  ],
  octo: [
    'd',
    'jelly',
    ['わが輩の 発明は、99回 しっぱいして、1回 せいこうする。', 'その1回のために、足が8本あるのだ。……まあ、かんけいないがね！'],
    [
      'おうちに まねかれた。ガラクタの山の上で、小さなオルゴールが 鳴っている。',
      '「これは しっぱい作だ。音が1つ たりない。……だが、なぜか いちばん すきなのだ」',
    ],
  ],
  dino: [
    'd',
    'yakicorn',
    [
      'ラプッ！ 谷にいたころは、だれも 手紙を くれなかったんだ。',
      'だから、はいたつ係になった。わたすとき、みんな わらうだろ？ それが見たいんだ！',
    ],
    [
      'おうちに まねかれた。つくえの上に、書きかけの手紙。',
      '「あっ、見ちゃだめ！ ……『うぱへ。いつも ありがとう』。もう、じかに言うよ！ ありがとう！」',
    ],
  ],
  moon: [
    'f',
    'hoshibana',
    ['ピノの星には、夜しか ないピポ。', 'だから、朝やけを見たとき、こわれたのかと思って ないちゃったピポ。'],
    [
      'おうちに まねかれた。まどから、小さな星が 見える。',
      '「あれが ピノの星ピポ。でもね、いまは『ただいま』って言う場所が、ふたつ あるピポ！」',
    ],
  ],
  yuka: [
    'd',
    'potato',
    ['ゆめの中で ねむると、もっと ふかく ねむれるんだよ。', 'さいこうで……5かいまで いったかなあ……すやあ。'],
    [
      'おうちに まねかれた。ふかふかの おふとんが、ふたつ ならんでいる。',
      '「こっちは きみの。いっしょに おひるねすると、同じゆめが 見られるかも……すやあ」',
    ],
  ],
  leo: [
    'f',
    'himawari',
    [
      'わし、ほんとうは カミナリが にがてである。……ひみつである。',
      '王さまでも こわいものは ある。それを言える友だちが いるのは、よいものである。',
    ],
    [
      'おうちに まねかれた。りっぱな王座の となりに、もう1つ いすが。',
      '「王座は ひとつでは さびしい。ここは、そなたの席である！」',
    ],
  ],
  fura: [
    'f',
    'gerbera',
    ['あたくし、かた足で立つのは、おしゃれだからよ。', '……ほんとは、もう1本が ひえるからなの。ナイショよ！'],
    [
      'おうちに まねかれた。部屋の かざりは、ぜんぶ 住人からの おくりもの。',
      '「ちぐはぐ でしょ？ でもね、世界で いちばん すてきな コーディネートよ」',
    ],
  ],
  hou: [
    'f',
    'asagao',
    [
      'わしはな、朝の あさがおを 見たことが ないんじゃ。ねておるからのう。',
      'いちど、がんばって起きた。……まぶしくて、なにも見えんかった。ホウ。',
    ],
    [
      'おうちに まねかれた。まだ うす暗い、あけがた。',
      '「おまえさんと いっしょに、あさがおが ひらくのを見た。……ホウ。長生きは、するもんじゃ」',
    ],
  ],
  kapi: [
    'c',
    'budou',
    [
      'おこったこと、いちども ないんだよお。',
      'いやなことが あったら、あたまに みかんを のせる。おとさないように してたら、わすれちゃう。',
    ],
    [
      'おうちに まねかれた。ふたりで、あたまに みかんを のせた。',
      '「ほら、しずか でしょお。……ともだちと だまってる時間、すきだなあ」',
    ],
  ],
  hari: [
    'f',
    'tanpopo',
    [
      'ぼくの はりが いたくて、だれも 近よらなかったんだ。',
      'でもね、はりに はっぱを さしておいたら、「おしゃれだね」って。ものは つかいようさ！',
    ],
    [
      'おうちに まねかれた。古いボタンで できた、うぱの かざり。',
      '「すてられてたボタンだよ。ならべてみたら、きみに なったんだ」',
    ],
  ],
  roo: [
    'f',
    'sakuraso',
    ['おなかの ふくろには、いつも 小さな石が 入ってるの。', 'さいしょに 引っこしを てつだった おうちの、庭の石。おまもりなの！'],
    [
      'おうちに まねかれた。ふくろの中から、もう1つ 石が出てきた。',
      '「これは、あなたの町の石。ね、ふたつに なったら、かちかち 鳴るのよ」',
    ],
  ],
  doru: [
    'f',
    'lavender',
    ['キュイッ！ この つの、ほんとうは 歯なんだよ！', 'はみがきが、とっても たいへん。毎朝 30分！'],
    [
      'おうちに まねかれた。まどの外は、ずっと 海。',
      '「海の歌、きこえる？ ぼくの かぞくが、きみに『よろしく』って。キュイッ！」',
    ],
  ],
  ryuka: [
    'd',
    'natsu',
    ['ぼく、火を ふくと くしゃみが出ちゃうんだ。', 'でも、寒い日は みんな あつまってくるの。くしゃみ、わるくないでしょ？'],
    [
      'おうちに まねかれた。だんろに、ふうっと 小さな火を つけてくれた。',
      '「……できた！ くしゃみ しなかった！ 見てた？ ねえ、見てた！？」',
    ],
  ],
  sasu: [
    'd',
    'tart',
    [
      'さいころで 6を出すコツ、おしえてやるよ。……そんなもの、ないんだぜ。',
      '1が出ても わらえるやつが、いちばん 強いんだぜ。ウキッ！',
    ],
    [
      'おうちに まねかれた。てづくりの すごろくが ひろげてある。',
      '「ゴールは ひとつじゃないんだぜ。ほら、ここは『うぱと 友だちになる』。……もう あがってたな！」',
    ],
  ],
  yuni: [
    'f',
    'nijibara',
    ['ゆめを くばる前にね、ひとつずつ 味見をするの。', 'きのうの あなたのゆめは、いちごの味だったわ。'],
    [
      'おうちに まねかれた。びんの中で、ゆめが 光っている。',
      '「これは、あなたが いちばん わらっていた日の ゆめ。いつでも、見に来てね」',
    ],
  ],
  wani: [
    'd',
    'suijuice',
    [
      'おれの はなし、だれも 信じねえんだ。「船より でかいフナ」なんてな。',
      '……おまえは、わらわなかったな。ガオ。ちょっと、うれしかったぜ。',
    ],
    [
      'おうちに まねかれた。かべに、大きな 魚の 影が かいてある。',
      '「じつは、よく見たら 島だったんだ。……でも、おまえと 見に行くなら、また さがしてもいいぜ！」',
    ],
  ],
  robo: [
    'c',
    'kabocha',
    [
      'ワタシ ハ、『オイシイ』ガ ワカリマセン。',
      'デモ、オキャクサマ ガ ワラウト、ムネ ノ ランプ ガ アタタカク ナリマス。コショウ デショウカ？',
    ],
    [
      'おうちに まねかれた。むねの ランプが、いつもより 明るい。',
      '「シラベマシタ。コレハ コショウ デハ アリマセン。『ウレシイ』デス。……アナタ ガ、オシエテ クレマシタ」',
    ],
  ],
  hani: [
    'c',
    'ninjin',
    [
      '……。（土の中で、とっても長いあいだ ねむっていたらしい）',
      '……！（起きたら、おどりかたが 新しくなっていて、びっくりしたらしい）',
    ],
    ['おうちに まねかれた。千年まえの おどりを、おしえてくれた。', '……！！（さいごに、ぎゅっと 手をにぎってくれた）'],
  ],
};
const favN = (k) => (FRI[k][0] == 'd' ? DISH[FRI[k][1]][0] : CROPS[FRI[k][1]][0]);
// なかよしの証の ぬいぐるみ
function plushP(L) {
  const c = L.c || '#ffb0c8',
    y = L.y || '#fff4ea',
    e = L.et || y,
    s = L.scarf || L.apron || L.hat || '#ff8fb5';
  return [
    part(sph(0.36, 18, 13), { c, p: [0, 0.32, 0], s: [1, 0.92, 0.9] }),
    part(sph(0.25, 14, 10), { c: y, p: [0, 0.3, 0.14], s: [0.95, 0.95, 0.8] }),
    part(sph(0.4, 20, 14), { c, t: tn(c, 0.15), p: [0, 0.86, 0.02], s: [1.08, 0.94, 0.95] }),
    part(sph(0.17, 12, 9), { c: y, p: [0, 0.76, 0.32], s: [1.2, 0.8, 0.7] }),
    part(sph(0.045, 8, 6), { c: '#4a3038', p: [0, 0.81, 0.44], s: [1.3, 0.9, 0.7] }),
    ...LR((q) => [
      part(sph(0.052, 10, 8), { c: '#2a2030', p: [q * 0.17, 0.93, 0.36] }),
      part(sph(0.018, 6, 5), { c: '#ffffff', k: 1.4, p: [q * 0.155, 0.95, 0.405] }),
      part(sph(0.06, 8, 6), { c: '#ff9cb0', p: [q * 0.27, 0.82, 0.31], s: [1, 0.6, 0.5] }),
      part(sph(0.13, 10, 8), { c, p: [q * 0.36, 0.42, 0.1], r: [0, 0, q * 0.7], s: [0.8, 1.35, 0.8] }),
      part(sph(0.15, 10, 8), { c, t: y, p: [q * 0.19, 0.08, 0.2], s: [0.9, 0.7, 1.3] }),
      ...(L.ear == 'tri' || L.ear == 'owl'
        ? [part(cone(0.13, 0.28, 8), { c: e, t: c, p: [q * 0.24, 1.23, 0], r: [0, 0, -q * 0.3] })]
        : L.ear == 'rabbit'
          ? [part(sph(0.1, 10, 9), { c, t: e, p: [q * 0.15, 1.42, 0], r: [0, 0, -q * 0.15], s: [0.85, 2.7, 0.6] })]
          : L.ear == 'round'
            ? [part(sph(0.14, 12, 9), { c, p: [q * 0.3, 1.16, 0] }), part(sph(0.085, 8, 6), { c: e, p: [q * 0.3, 1.16, 0.08] })]
            : []),
    ]),
    part(tor(0.27, 0.06, 8, 24), { c: s, p: [0, 0.57, 0.02], r: [Math.PI / 2, 0, 0] }),
    part(sph(0.07, 8, 6), { c: '#ff5f8a', p: [0, 0.52, 0.3], s: [1, 1, 0.6] }),
  ];
}
for (const k in RES)
  FURN['nui_' + k] = Object.assign([RES[k].n.split('の').pop() + 'の ぬいぐるみ', null, 0.35, () => plushP(RES[k].look)], {
    cat: 'prize',
  });
const giveFurn = (k) => {
  for (const h of S.homes) h.own[k] = (h.own[k] || 0) + 1;
};
function addFr(k, n) {
  const a = frLv(k);
  S.px.fr[k] = Math.min(999, (S.px.fr[k] || 0) + n);
  const g = resM[k]?.g.position;
  if (g) puff(V3(g.x, g.y + 1.7, g.z), 8 + n, ['#ff6f91', '#ffb3c8', '#fff'], { s: 1.6, vy: 2.4 });
  return frLv(k) > a;
}
// レベルが上がった分の できごとを、1つずつ
function frNext(k) {
  const l = (S.px.fl[k] || 0) + 1;
  if (l > frLv(k) || l > 5) return save(1);
  S.px.fl[k] = l;
  const n = RES[k].n,
    F = FRI[k];
  Snd.play('win');
  if (l == 1) say(n, [`もっと なかよくなれた気がする！ ねえ、しってた？ 「${favN(k)}」が 大すきなんだ。`], () => frNext(k));
  else if (l == 3) {
    const L = Object.keys(MAT),
      g = [0, 1, 2].map(() => L[(Math.random() * L.length) | 0]);
    g.forEach((m) => addMat(m, 3));
    say(
      n,
      [
        'いつも ありがとう！ これ、あなたのために あつめておいたの。',
        `（${[...new Set(g)].map((m) => MAT[m][0]).join('、')}を もらった）`,
      ],
      () => frNext(k),
    );
  } else if (l == 5) {
    giveFurn('nui_' + k);
    S.pearls += 100;
    P.dance = 4;
    popup({
      lead: 'いちばんの なかよし！',
      title: n,
      text: `「${FURN['nui_' + k][0]}」と しんじゅ100を もらった！ もようがえの「ごほうび」から かざれるよ。`,
      btn: 'ずっと ともだち！',
      done: hud,
    });
  } else {
    S.pearls += l == 2 ? 30 : 60;
    say(
      n,
      F[l == 2 ? 2 : 3],
      () => (toast(`${n}と もっと なかよくなった！ ${hearts(k)}　しんじゅ +${l == 2 ? 30 : 60}`), hud(), frNext(k)),
    );
  }
  save(1);
}
let giftTo = null;
function chatRes(k, lines) {
  const n = RES[k].n,
    d = townDay(),
    first = S.px.ft[k] != d;
  if (first) {
    S.px.ft[k] = d;
    kz('talk');
    addFr(k, 5);
  }
  const L = [...lines];
  if (!first && frLv(k) > 1) L.push(FRI[k][2][(Math.random() * 2) | 0]);
  say(
    n,
    [...L, `なかよし ${hearts(k)}　とくぎ：${RES[k].sd}`],
    [
      [
        'おくりものを する',
        () =>
          S.px.fg[k] == d
            ? say(n, ['きょうは もう、すてきなものを もらったよ。また あしたね！'], () => frNext(k))
            : ((giftTo = k), openPanel('gift')),
      ],
      ['またね', () => frNext(k)],
    ],
  );
}
MORE.gift = (b) => {
  const k = giftTo,
    n = RES[k].n,
    L = [
      ...Object.keys(S.bag)
        .filter((i) => CROPS[i] && have(i))
        .map((i) => [CROPS[i][6] ? 'f' : 'c', i, have(i)]),
      ...Object.keys(S.dish)
        .filter((i) => S.dish[i])
        .map((i) => ['d', i, S.dish[i]]),
    ],
    kn = (S.px.fl[k] || 0) > 0;
  b.innerHTML = `<h2>${n}への おくりもの</h2><p>なかよし ${hearts(k)}　${kn ? `すきなもの：${favN(k)}` : 'なにが すきかな？'}</p><div class="grid">${L.map(([t, i, c]) => `<button class="it" data-k="${t}_${i}"><canvas data-y="${t == 'd' ? 'd_' + i : isFlo(i) ? `b_${i}0` : 'c_' + i}" width="160" height="160"></canvas><b>${kn && favIs(k, t, i) ? '♥ ' : ''}${t == 'd' ? DISH[i][0] : CROPS[i][0]}</b><small>×${c}</small></button>`).join('')}</div>${L.length ? '<p>1日に 1つ、おくれます。すきなものだと、とても よろこびます。</p>' : '<p>花・やさい・りょうりを 持ってこよう。「はたけ」や「花だん」で そだてられます。</p>'}`;
  for (const e of b.querySelectorAll('[data-k]')) e.onclick = () => giveGift(k, e.dataset.k[0], e.dataset.k.slice(2));
  thumbQ = [...b.querySelectorAll('[data-y]')];
};
const favIs = (k, t, i) => FRI[k][1] == i && (t == 'd') == (FRI[k][0] == 'd');
function giveGift(k, t, i) {
  const o = t == 'd' ? S.dish : S.bag;
  if (!o[i] || S.px.fg[k] == townDay()) return;
  if (!--o[i]) delete o[i];
  S.px.fg[k] = townDay();
  kz('gift');
  const f = favIs(k, t, i),
    c = t == FRI[k][0];
  addFr(k, f ? 20 : c ? 12 : 8);
  closePanel();
  Snd.play('win');
  say(
    RES[k].n,
    [
      f
        ? 'わあああ！ これ、いちばん 大すきなの！ どうして わかったの！？'
        : c
          ? 'わあ、すてき！ こういうの、すきなんだ。ありがとう！'
          : 'くれるの？ ありがとう！ だいじにするね。',
    ],
    () => frNext(k),
  );
}
