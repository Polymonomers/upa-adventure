'use strict';
// 毎日のくらし: きょうの おたのしみ、風船の おとどけもの、旅の商人、ライブと 曲あつめ、
// おうちの 採点、町の 評判、住人の くらしと たんじょう日
const freshKs = () => ({
  ks: {
    dy: 0, // 数えている日
    c: {}, // きょう やったこと
    dn: [0, 0, 0], // きょうの おたのしみ
    st: 0, // スタンプ
    ha: 0, // さいごに 商人から 買った日
    hb: [], // きょう 買ったもの
    lv: 0, // さいごに ライブを きいた日
    mu: {}, // もっている曲
    pl: '', // おうちで ながす曲
    ho: [0, 0], // おうちの さいこう点
    rp: 1, // 町の 評判
    bd: {}, // おいわいした たんじょう日
    vs: 0, // 住人が 遊びに来た日
    fq: 0, // しらべていない 化石
    fo: {}, // 博物館に かざった 化石
    fh: [], // きょう ほった ひびわれ
    is: { s: 0, k: 0, n: 0, d: 0, x: 0, o: {}, g: {} }, // 離島: 種・しゅるい・行った回数・さいごに行った日・とったもの・おみやげ・行った島
    tk: 1, // 船のきっぷ
  },
});
function cleanKs(o, f, num, obj) {
  Object.assign(f, freshKs());
  const n = obj(o.ks),
    k = f.ks,
    has = (a, q) => Object.prototype.hasOwnProperty.call(a, q),
    int = (v, hi, d = 0) => Math.round(num(v, 0, hi, d));
  for (const q of ['dy', 'ha', 'lv', 'vs']) k[q] = int(n[q], 1e6);
  k.st = int(n.st, 9999);
  k.fq = int(n.fq, 10);
  k.tk = int(n.tk, 99, 1);
  k.rp = Math.max(1, int(n.rp, 5, 1));
  for (const q in OTA) if (has(obj(n.c), q)) k.c[q] = int(n.c[q], 1e6);
  k.dn = [0, 1, 2].map((i) => (n.dn?.[i] ? 1 : 0));
  k.ho = [0, 1].map((i) => int(n.ho?.[i], 100));
  if (Array.isArray(n.hb)) k.hb = n.hb.filter((q) => Number.isInteger(q) && q >= 0 && q < 9).slice(0, 9);
  if (Array.isArray(n.fh)) k.fh = n.fh.filter((q) => Number.isInteger(q) && q >= 0 && q < 9).slice(0, 9);
  for (const q in MUSN) if (has(obj(n.mu), q)) k.mu[q] = 1;
  if (typeof n.pl == 'string' && k.mu[n.pl] === 1) k.pl = n.pl;
  for (const q in RES) if (has(obj(n.bd), q)) k.bd[q] = int(n.bd[q], 1e6);
  for (const q of Object.keys(KPARTS)) if (has(obj(n.fo), q)) k.fo[q] = 1;
  const s = obj(n.is);
  Object.assign(k.is, { s: int(s.s, 1e6), k: int(s.k, ISL.length - 1), n: int(s.n, 1e6), d: int(s.d, 1e6), x: int(s.x, 1e6) });
  for (const q in obj(s.o)) if (/^[a-z]\d{1,2}$/.test(q)) k.is.o[q] = 1;
  ISL.forEach((_, i) => obj(s.g)[i] && (k.is.g[i] = 1));
}
const jday = () => G.kw ?? (townDay() + 4) % 7, // 0 が 日曜日
  JD = '日月火水木金土';
// やったことを 数える
function kz(k, n = 1) {
  if (!S.ks || !G.playing) return;
  ksDay();
  S.ks.c[k] = (S.ks.c[k] || 0) + n;
  otaCheck();
}
function ksDay() {
  const d = townDay();
  if (S.ks.dy == d) return;
  Object.assign(S.ks, { dy: d, c: {}, dn: [0, 0, 0], hb: [], fh: [] });
}

// ---- きょうの おたのしみ ----
const nLiv = () => Object.keys(S.town.r).length;
const OTA = {
  fish: ['魚を 3びき つる', 3, () => 1],
  crit: ['生きものを 2ひき かんさつする', 2, () => 1],
  mat: ['素材を 10こ ひろう', 10, () => S.make],
  talk: ['町の住人 2人と おしゃべりする', 2, () => nLiv() > 1],
  gift: ['住人に おくりものを する', 1, () => nLiv() > 0 && Object.keys(S.bag).length],
  cook: ['りょうりを 1つ つくる', 1, () => st('farm') == 2],
  crop: ['やさいか 花を 2こ しゅうかくする', 2, () => st('farm') == 2],
  dig: ['地面の ひびわれを 1つ ほる', 1, () => 1],
  bal: ['風船の おとどけものを とる', 1, () => 1],
  walk: ['400メートル おさんぽする', 400, () => 1],
  photo: ['しゃしんを 1まい とる', 1, () => 1],
  ride: ['でんせつの 生きものに のる', 1, () => Object.keys(MYTH).some((k) => S.book[k])],
  sugo: ['すごろくで あそぶ', 1, () => 1],
};
const otaList = () => {
  const L = Object.keys(OTA).filter((k) => OTA[k][2]()),
    r = rng(townDay() * 31 + 7),
    o = [];
  // きょうの分は、とちゅうで かわらないように、じゅんばんを 日で きめる
  const R = Object.keys(OTA).map((k) => [k, r()]);
  R.sort((a, b) => a[1] - b[1]);
  for (const [k] of R) if (L.includes(k) && o.length < 3) o.push(k);
  return o;
};
function otaCheck() {
  const L = (G.ota?.d == townDay() ? G.ota : (G.ota = { d: townDay(), L: otaList() })).L;
  L.forEach((k, i) => {
    if (S.ks.dn[i] || (S.ks.c[k] || 0) < OTA[k][1]) return;
    S.ks.dn[i] = 1;
    S.ks.st++;
    const all = L.every((_, j) => S.ks.dn[j]);
    if (all) S.ks.st += 2;
    setTimeout(() => {
      Snd.play('win');
      getPearl(50);
      toast(all ? 'きょうの おたのしみ、ぜんぶ できた！ スタンプ +3' : `おたのしみ「${OTA[k][0]}」できた！ スタンプ +1`);
    }, 900);
    save(1);
  });
}
const KSX = [
  ['t', 0, 3, '船の きっぷ'],
  ['u', 'k_globe', 4],
  ['p', 500, 5, 'しんじゅ 500'],
  ['u', 'k_ham', 6],
  ['u', 'k_tele', 8],
  ['i', 'k_hat', 10],
  ['u', 'k_kota', 12],
  ['u', 'k_piano', 16],
  ['i', 'k_pack', 20],
];
const kxName = ([t, k, , n]) => n || (t == 'u' ? FURN[k][0] : ITEMS[k].n);
const kxOwn = ([t, k]) => (t == 'i' ? !!S.items[k] : t == 'u' ? S.homes.some((h) => k in h.own) : false);
MORE.ota = (b) => {
  ksDay();
  otaCheck();
  const L = G.ota.L,
    K = S.ks;
  b.innerHTML = `<h2>きょうの おたのしみ</h2><p>毎日 3つ。できると スタンプが 1こ、ぜんぶで さらに 2こ。スタンプは、お休みしても へりません。</p>${L.map(
    (k, i) =>
      `<div class="q ${K.dn[i] ? 'done' : ''}"><b>${K.dn[i] ? '✓ ' : ''}${OTA[k][0]}</b><small>${Math.min(OTA[k][1], Math.floor(K.c[k] || 0))} / ${OTA[k][1]}</small><div class="m"><i style="width:${Math.min(100, ((K.c[k] || 0) / OTA[k][1]) * 100)}%"></i></div></div>`,
  ).join('')}<h2>スタンプ こうかん <small>いま ${K.st}こ</small></h2><div class="grid">${KSX.map((x, i) => {
    const o = kxOwn(x) && x[0] == 'i';
    return `<button class="it" data-x="${i}" ${K.st < x[2] || o ? 'disabled' : ''}>${x[0] == 'u' ? `<canvas data-u="${x[1]}" width="160" height="160"></canvas>` : x[0] == 'i' ? `<canvas data-t="${x[1]}" width="160" height="160"></canvas>` : `<i class="kx">${x[0] == 't' ? '⛴' : '●'}</i>`}<b>${kxName(x)}</b><small>${o ? 'もっている' : `スタンプ ${x[2]}`}</small></button>`;
  }).join('')}</div>`;
  for (const e of b.querySelectorAll('[data-x]'))
    e.onclick = () => {
      const x = KSX[+e.dataset.x];
      if (K.st < x[2]) return;
      K.st -= x[2];
      if (x[0] == 't') K.tk++;
      if (x[0] == 'p') getPearl(x[1]);
      if (x[0] == 'u') giveFurn(x[1]);
      if (x[0] == 'i') giveItem(x[1]);
      Snd.play('win');
      toast(`「${kxName(x)}」と こうかんした！`);
      save(1);
      redraw();
    };
  thumbQ = [...b.querySelectorAll('[data-u],[data-t]')];
};

// ---- 風船の おとどけもの ----
let balM = null,
  balT = 70;
const balP = () => [
  part(box(1, 0.85, 1), { c: '#ff8fb0', t: '#ffc0d4', p: [0, 0, 0] }),
  part(box(1.06, 0.9, 0.24), { c: '#fff6e0', p: [0, 0, 0] }),
  part(box(0.24, 0.9, 1.06), { c: '#fff6e0', p: [0, 0, 0] }),
  ...LR((s) => part(tor(0.2, 0.07, 6, 14), { c: '#fff6e0', p: [s * 0.2, 0.55, 0], r: [0, 0, s * 0.7] })),
  ...[
    [-0.7, 3.2, 0, '#ff6a7a'],
    [0.7, 3.4, 0.2, '#5fb8ff'],
    [0, 4.1, -0.3, '#ffd34d'],
  ].flatMap(([x, y, z, c]) => [
    part(sph(0.72, 18, 14), { c, t: tn(c, 0.35), p: [x, y, z], s: [1, 1.18, 1] }),
    part(cone(0.12, 0.2, 7), { c, p: [x, y - 0.9, z] }),
    part(cyl(0.018, 0.018, hyp(x, y - 1.4), 4), {
      c: '#ffffff',
      p: [x / 2, (y - 0.5) / 2 + 0.2, z / 2],
      r: [z * 0.3, 0, -x / 2.6],
    }),
  ]),
];
const outSide = () => !P.room && !P.ride && !G.mini && !G.sky6 && !G.fes && !sg;
function ksBal(dt, t) {
  const home = !dimOf(P.pos.x) || dimOf(P.pos.x) == 'isle';
  if (!balM) {
    if (home && outSide() && P.pos.y < 60) balT -= dt;
    if (balT > 0) return;
    balT = 200 + Math.random() * 120;
    const a = Math.random() * TAU,
      x = P.pos.x + Math.cos(a) * 34,
      z = P.pos.z + Math.sin(a) * 34;
    const g = new T.Mesh(merge(balP()), propMat);
    g.castShadow = true;
    scene.add(g);
    balM = { g, x, z, y: Math.max(0, height(x, z)) + 13, a: a + Math.PI + (Math.random() - 0.5) * 0.5, t: 0, dn: 0 };
    Snd.play('pearl');
    toast('風船の おとどけものが、空を とんでいる！');
    return;
  }
  const b = balM;
  if (frozen()) return;
  b.t += dt;
  const d = hyp(b.x - P.pos.x, b.z - P.pos.z);
  // 「ひかり」で てらすと、気づいて おりてきてくれる
  if (P.light && d < 16) b.dn = Math.min(1, b.dn + dt * 0.35);
  b.x += Math.cos(b.a) * dt * 1.5 * (1 - b.dn);
  b.z += Math.sin(b.a) * dt * 1.5 * (1 - b.dn);
  const g = Math.max(0, height(b.x, b.z)),
    y = g + lerp(9.5, 1.2, b.dn) + Math.sin(t * 1.3) * 0.5;
  b.y = lerp(b.y, y, 1 - Math.exp(-dt * 0.8));
  b.g.position.set(b.x, b.y, b.z);
  b.g.rotation.set(Math.sin(t * 1.1) * 0.08, t * 0.3, Math.cos(t * 0.9) * 0.08);
  if (Math.random() < dt * 3)
    puff(V3(b.x, b.y - 0.4, b.z), 1, ['#fff6c0', '#ffffff'], { s: 0.4, vy: -0.6, g: 0, l: 1.3, sz: 0.2, sh: 2 });
  if (!b.tip && b.t > 9 && d < 40) (b.tip = 1), toast('ジャンプで とどかないときは、「ひかり」で てらすと おりてくるよ');
  if (d < 2.6 && Math.abs(b.y - P.pos.y - 0.8) < 2.8 && !talk.on) return void balGet();
  if (b.t > 170 || d > 120) scene.remove(b.g), (balM = null);
}
function balGet() {
  const b = balM;
  scene.remove(b.g);
  b.g.geometry.dispose();
  balM = null;
  puff(V3(b.x, b.y + 2, b.z), 50, ['#ff6a7a', '#5fb8ff', '#ffd34d', '#fff'], { s: 5, vy: 4 });
  Snd.play('win');
  P.dance = 1.5;
  const r = Math.random();
  let n;
  if (r < 0.16) S.ks.tk++, (n = '船の きっぷ');
  else if (r < 0.3 && !fqFull()) S.ks.fq++, (n = 'なぞの 化石');
  else if (r < 0.52) {
    const L = Object.keys(FURN).filter((k) => !FURN[k].mine && FURN[k].cat != 'big' && FURN[k][1] > 0),
      nw = L.filter((k) => !S.homes.some((h) => k in h.own)),
      k = (nw.length ? nw : L)[(Math.random() * (nw.length || L.length)) | 0];
    giveFurn(k);
    n = `かぐ「${FURN[k][0]}」`;
  } else if (r < 0.75 && S.make) {
    const L = Object.keys(MAT),
      k = L[(Math.random() * L.length) | 0];
    addMat(k, 6);
    n = `${MAT[k][0]} ×6`;
  } else {
    const p = 100 + ((Math.random() * 5) | 0) * 50;
    S.pearls += p;
    n = `しんじゅ ${p}`;
  }
  toast(`プレゼントの中みは「${n}」だった！`);
  kz('bal');
  hud();
  save(1);
}

// ---- 旅の商人 ---- 水曜日と 日曜日に、村の西へ やってくる
const HAN = [88, 248],
  STG = [108, 260],
  hanOn = () => [0, 3].includes(jday()),
  hanGoods = () => {
    const r = rng(townDay() * 17 + 3),
      U = ['k_rug', 'k_mlamp', 'k_tent', 'k_vase', 'k_camel', 'k_globe'],
      F = ['nijibara', 'hoshibana', 'lavender', 'rose', 'ajisai'],
      M = Object.keys(MUSN).filter((k) => !S.ks.mu[k] || S.ks.hb.includes(3));
    return [
      ['u', U[(r() * 5) | 0], 280],
      ['u', U[(r() * 6) | 0], 220],
      ['f', F[(r() * F.length) | 0], 90],
      ['m', M.length ? M[(r() * M.length) | 0] : null, 260],
      ['q', 0, 160],
      ['t', 0, 300],
      ['i', 'k_cape', 700],
      ['l', luUnknown()[0] || null, 380],
    ].filter((x) => x[1] !== null);
  };
const hanN = ([t, k]) =>
  t == 'u'
    ? FURN[k][0]
    : t == 'f'
      ? CROPS[k][0] + ' ×3'
      : t == 'm'
        ? `レコード「${MUSN[k]}」`
        : t == 'q'
          ? 'なぞの 化石'
          : t == 'l'
            ? `レシピ「${LURE[k][0]}」`
            : t == 't'
              ? '船の きっぷ'
              : ITEMS[k].n;
let hanL = null;
MORE.han = (b) => {
  ksDay();
  if (hanL?.d != townDay()) hanL = { d: townDay(), L: hanGoods() };
  b.innerHTML = `<h2>旅の商人の お店</h2><p>しんじゅ <b>${S.pearls}</b>　しなものは、来るたびに かわります。</p><div class="grid">${hanL.L.map(
    (x, i) => {
      const o = S.ks.hb.includes(i) || (x[0] == 'i' && S.items[x[1]]);
      return `<button class="it" data-h="${i}" ${o || S.pearls < x[2] ? 'disabled' : ''}>${x[0] == 'u' ? `<canvas data-u="${x[1]}" width="160" height="160"></canvas>` : x[0] == 'f' ? `<canvas data-y="b_${x[1]}0" width="160" height="160"></canvas>` : x[0] == 'i' ? `<canvas data-t="${x[1]}" width="160" height="160"></canvas>` : `<i class="kx">${{ m: '♪', q: '？', t: '⛴', l: '✎' }[x[0]]}</i>`}<b>${hanN(x)}</b><small>${o ? 'うりきれ' : `しんじゅ ${x[2]}`}</small></button>`;
    },
  ).join('')}</div>`;
  for (const e of b.querySelectorAll('[data-h]'))
    e.onclick = () => {
      const i = +e.dataset.h,
        x = hanL.L[i],
        [t, k, p] = x;
      if (S.pearls < p || S.ks.hb.includes(i)) return;
      if (t == 'q' && fqFull()) return fqSay();
      S.pearls -= p;
      S.ks.hb.push(i);
      if (t == 'u') giveFurn(k);
      if (t == 'f') (S.bag[k] = Math.min(99, have(k) + 3)), gotFlower(k);
      if (t == 'm') S.ks.mu[k] = 1;
      if (t == 'q') S.ks.fq++;
      if (t == 't') S.ks.tk++;
      if (t == 'l') luLearn(k);
      if (t == 'i') giveItem(k);
      Snd.play('got');
      toast(`「${hanN(x)}」を 買った！`);
      hud();
      save(1);
      redraw();
    };
  thumbQ = [...b.querySelectorAll('[data-u],[data-t],[data-y]')];
};

// ---- ライブと 曲あつめ ----
const MUSN = {
  meadow: 'さくら草原の 朝',
  village: 'むらの ワルツ',
  forest: 'こもれびの 小道',
  lake: 'みなもの うた',
  beach: 'なぎさで ひとやすみ',
  desert: 'ラクダの あしおと',
  snow: 'こな雪の オルゴール',
  marsh: 'ほたるの よる',
  sky: 'かぜに のって',
  jungle: 'ジャングル・ステップ',
  volcano: 'ほむらの ドラム',
  icev: '氷の シャンデリア',
  city: '海の みやこ',
  cloud: 'わたぐも マーチ',
  ruin: 'ちていの ひみつ',
  valley: 'きょうりゅう行進曲',
  moon: '月うさぎの ゆめ',
  past: '千年まえの かぜ',
  mukasi: 'むかしの さくら',
  star: 'みらい都市の 光',
  star0: 'ウルの 灯台',
  wakare: 'また あう日まで',
  matsuri: 'まつりばやし',
  town: 'うぱタウンの テーマ',
  home: 'ただいま',
  shop: 'おかいもの日和',
  race: 'かけっこ！',
};
const liveOk = () => S.ks.lv != townDay();
function startLive() {
  const sat = jday() == 6,
    L = Object.keys(MUSN).filter((k) => !S.ks.mu[k]),
    all = Object.keys(MUSN),
    k = (L.length ? L : all)[(Math.random() * (L.length || all.length)) | 0],
    c = V3(STG[0], height(...STG), STG[1]),
    fr = V3(c.x - 0.5, 0, c.z + 7);
  mountOff(1);
  P.pos.set(fr.x, height(fr.x, fr.z), fr.z);
  P.vel.set(0, 0, 0);
  P.yaw = Math.PI;
  G.ksing = { k };
  bgmT = 0;
  const n = npcs.norun,
    lit = [];
  // おきゃくさん
  const who_ = Object.keys(resM).filter(living).slice(0, 5),
    aud = (
      who_.length
        ? who_.map((q) => RES[q].look)
        : [
            { c: '#ffd0a8', ear: 'round' },
            { c: '#c8e8a0', ear: 'frog' },
            { c: '#e0d0ff', ear: 'rabbit' },
          ]
    ).map((l, i) => {
      const g = critter(l);
      g.position.set(c.x - 4.6 + i * 2.3, 0, c.z + 9.2 + (i % 2) * 1.2);
      g.position.y = height(g.position.x, g.position.z);
      g.rotation.y = Math.PI;
      scene.add(g);
      return g;
    });
  scene7(
    [
      [0.2, () => capt(`♪「${MUSN[k]}」`)],
      [7, () => capt('♪ ♪ ♪')],
      [15, () => (Snd.play('win'), capt('パチパチパチ……！'))],
      [17.5, () => 0],
    ],
    (t, dt) => {
      const b = Math.abs(Math.sin(t * 4.2));
      aud.forEach((g, i) => {
        g.position.y = height(g.position.x, g.position.z) + Math.abs(Math.sin(t * 4.2 + i)) * 0.25;
        g.rotation.z = Math.sin(t * 2.1 + i) * 0.1;
      });
      if (n) (n.g.position.y = c.y + 0.75 + b * 0.12), (n.g.rotation.y = Math.sin(t * 1.6) * 0.25);
      hero.animate(dt * 0.9, { speed: 0, dance: true });
      hero.g.position.copy(P.pos);
      if (Math.random() < dt * 9)
        puff(V3(c.x + (Math.random() - 0.5) * 6, c.y + 2.4, c.z + 0.6), 1, ['#ffe27a', '#ff9cc0', '#8ff0ff', '#c8a0ff'], {
          s: 1,
          vy: 1.8,
          g: -0.2,
          l: 2,
          sz: 0.34,
          sh: 2,
        });
      const A = Math.sin(t * 0.22) * 0.55,
        R = (VW < VH ? 20 : 14.5) - Math.sin(t * 0.18) * 3;
      cam.position.set(c.x + Math.sin(A) * R, c.y + 5.2 + Math.sin(t * 0.25) * 0.8, c.z + Math.cos(A) * R);
      cam.lookAt(c.x, c.y + 2, c.z);
    },
    () => {
      aud.forEach((g) => (scene.remove(g), g.children[0].geometry.dispose()));
      G.ksing = null;
      S.ks.lv = townDay();
      const got = [k];
      if (sat) {
        const M = Object.keys(MUSN).filter((q) => !S.ks.mu[q] && q != k);
        for (let i = 0; i < 2 && M.length; i++) got.push(M.splice((Math.random() * M.length) | 0, 1)[0]);
      }
      const nw = got.filter((q) => !S.ks.mu[q]);
      got.forEach((q) => (S.ks.mu[q] = 1));
      const c_ = Object.keys(S.ks.mu).length;
      say(
        'うたうたいの ノルン',
        [
          nw.length
            ? `きいてくれて ありがとう。レコード「${nw.map((q) => MUSN[q]).join('」「')}」、もっていって。`
            : 'きいてくれて ありがとう。きみの ほうが、くわしく なっちゃったね。',
          'おうちに かざると、いつでも ながせるよ。',
        ],
        () => {
          if (c_ >= 10) giveItem('k_phone');
          if (c_ >= Object.keys(MUSN).length && !S.homes[0].own.k_gram)
            giveFurn('k_gram'), toast('ぜんぶの曲が そろった！「金の ちくおんき」を もらった！');
          hud();
          save(1);
        },
      );
    },
  );
}
MORE.mus = (b) => {
  const L = Object.keys(MUSN).filter((k) => S.ks.mu[k]);
  b.innerHTML = `<h2>レコード <small>${L.length} / ${Object.keys(MUSN).length}</small></h2><p>えらんだ曲が、おうちの中で ながれます。村の ステージで、ノルンの うたを きくと もらえます（1日に 1曲、土曜日は 3曲）。</p><div class="slots"><button data-m="" aria-pressed="${!S.ks.pl}">いつもの 曲</button>${L.map((k) => `<button data-m="${k}" aria-pressed="${S.ks.pl == k}">♪ ${MUSN[k]}</button>`).join('')}</div>`;
  for (const e of b.querySelectorAll('[data-m]'))
    e.onclick = () => {
      S.ks.pl = e.dataset.m;
      G.try7 = S.ks.pl ? { k: S.ks.pl, t: 12 } : null;
      bgmT = 0;
      Snd.play('ui');
      save(1);
      redraw();
    };
};
// いまの曲を かえるもの
const ksBgm = () => G.ksing?.k || G.try7?.k || (P.room && S.ks?.pl) || null;

// ---- おうちの 採点 ----
const hueC = {};
function furnHue(k) {
  if (k in hueC) return hueC[k];
  hueC[k] = null;
  try {
    const g = merge(FURN[k][3]()),
      c = g.attributes.color,
      o = new T.Color(),
      h = {},
      B = Array(12).fill(0);
    for (let i = 0; i < c.count; i += 7) {
      o.setRGB(c.getX(i), c.getY(i), c.getZ(i)).getHSL(h, T.SRGBColorSpace);
      if (h.s > 0.28 && h.l > 0.15 && h.l < 0.93) B[Math.floor(h.h * 12) % 12] += h.s;
    }
    g.dispose();
    const m = Math.max(...B);
    if (m > 3) hueC[k] = B.indexOf(m);
  } catch (e) {}
  return hueC[k];
}
const HUEN = [
  '赤',
  'だいだい',
  '黄色',
  '黄みどり',
  'みどり',
  '青みどり',
  '水いろ',
  '青',
  'あい色',
  'むらさき',
  'もも色',
  'ばら色',
];
function scoreHome(n) {
  const h = S.homes[n],
    I = h.items.filter((i) => FURN[i.k]),
    A = I.filter((i) => i.i),
    kinds = new Set(A.map((i) => i.k)).size,
    has = (re, q) => A.some((i) => re.test(FURN[i.k][0]) || kindOf(i.k) == q),
    B = Array(12).fill(0);
  let col = 0;
  for (const i of A) {
    const c = furnHue(i.k);
    if (c != null) B[c]++, col++;
  }
  let bi = 0,
    bv = 0;
  for (let i = 0; i < 12; i++) {
    const v = B[i] + B[(i + 1) % 12] + B[(i + 11) % 12];
    if (v > bv) (bv = v), (bi = i);
  }
  const set = [
      has(/ベッド|ふとん/, 'bed'),
      has(/いす|ソファ|ベンチ|ざぶとん/, 'chair'),
      has(/テーブル|つくえ|台/, 'desk'),
      has(/ランプ|あかり|ライト|とうろう/, 'lamp'),
      has(/花|木|はち|葉/, 'green'),
    ],
    r = [
      ['にぎやかさ', Math.min(20, A.length * 0.8), 20, '家具を もっと おいてみよう'],
      ['いろいろ度', Math.min(20, kinds * 1.35), 20, 'ちがう しゅるいの 家具を ふやそう'],
      [
        '色の まとまり',
        col > 3 ? Math.min(20, (bv / col) * 26) : col,
        20,
        col > 3 ? `${HUEN[bi]}に ちかい色で そろえると、すてきに なりそう` : '色のある 家具を 4つより 多く おこう',
      ],
      [
        'くらしやすさ',
        set.filter(Boolean).length * 4,
        20,
        `「${['ベッド', 'いす', 'テーブル', 'あかり', '花や 木'][Math.max(0, set.indexOf(false))]}」が あると くらしやすいよ`,
      ],
      ['かべと ゆか', (h.wall != 'w0' ? 5 : 0) + (h.floor != 'g0' ? 5 : 0), 10, 'かべがみと ゆかを えらんでみよう'],
      [
        'お庭と 音楽',
        Math.min(7, (I.length - A.length) * 1) + (S.ks.pl ? 3 : 0),
        10,
        'お庭に かざりを おいたり、レコードを ながしたり しよう',
      ],
    ].map((q) => [q[0], Math.round(q[1]), q[2], q[3]]);
  return { r, t: r.reduce((a, q) => a + q[1], 0), hue: HUEN[bi] };
}
const HRK = [
  [90, 'S', 'ゆめの おうち！'],
  [72, 'A', 'とっても すてき！'],
  [50, 'B', 'いい かんじ！'],
  [28, 'C', 'これからが たのしみ'],
  [0, 'D', 'のびのび ひろびろ'],
];
MORE.ten = (b) => {
  if (!homeOpen()) return void (b.innerHTML = '<h2>おうちの 採点</h2><p>おうちが できると、見てもらえるように なります。</p>');
  b.innerHTML =
    '<h2>おうちの 採点</h2>' +
    [0, 1]
      .map((n) => {
        const q = scoreHome(n),
          k = HRK.find((r) => q.t >= r[0]),
          lo = q.r.reduce((a, r) => (r[1] / r[2] < a[1] / a[2] ? r : a)),
          old = S.ks.ho[n];
        return `<div class="q"><b>${esc(hOf(n))}：${q.t}点 <span class="kr">${k[1]}</span></b><small>${k[2]}　さいこう ${Math.max(old, q.t)}点</small>${q.r.map((r) => `<div class="kb"><span>${r[0]}</span><div class="m"><i style="width:${(r[1] / r[2]) * 100}%"></i></div></div>`).join('')}<small>ひとこと：${q.t >= 97 ? 'いうこと なし！ ずっと すんでいたい おうちです。' : lo[3]}</small></div>`;
      })
      .join('');
  [0, 1].forEach((n) => {
    const t = scoreHome(n).t,
      o = S.ks.ho[n],
      R = (v) => HRK.findIndex((r) => v >= r[0]);
    if (t <= o) return;
    S.ks.ho[n] = t;
    if (R(t) < R(o) || !o) {
      const p = [1500, 800, 400, 200, 0][R(t)];
      if (p) {
        setTimeout(
          () => (getPearl(p), Snd.play('win'), toast(`おうちが「${HRK[R(t)][1]}」ランクに なった！ しんじゅ ${p}`)),
          500,
        );
        if (R(t) == 0 && !S.homes[0].own.k_trophy)
          giveFurn('k_trophy'), setTimeout(() => toast('「ゆめの おうち トロフィー」を もらった！'), 1900);
      }
    }
    save(1);
  });
};

// ---- 町の 評判 ----
const repParts = () => {
  const T_ = S.town;
  return [
    ['すんでいる人', popN() / 26, '住人の おうちを たてて、なかまを さそおう'],
    ['しせつ', new Set(T_.b.map((b) => b.k)).size / 11, 'ちがう しゅるいの 施設を たてよう'],
    ['花と かざり', T_.d.length / 45, '「町を つくる」で、花や かざりを おこう'],
    ['道', Object.keys(T_.g).length / 70, '道を つなげると、みんなが あるきやすい'],
    ['なかよし', Object.keys(T_.r).reduce((a, k) => a + frLv(k), 0) / 40, '住人と おしゃべりしたり、おくりものを しよう'],
    [
      '文化',
      (Object.keys(S.ks.fo).length / Object.keys(KPARTS).length) * 0.6 + (Object.keys(S.ks.mu).length / 27) * 0.4,
      '博物館の 化石や、レコードを あつめよう',
    ],
  ].map((q) => [q[0], clamp(q[1]), q[2]]);
};
const repStar = () => 1 + Math.min(4, Math.floor((repParts().reduce((a, q) => a + q[1], 0) / 6) * 5.6));
const REPG = [
  0,
  0,
  'しんじゅ 500',
  '新しい住人が 会いに来る',
  '新しい住人と、評判の マント',
  '町の広場に、毎日「ひかる すずらん」が さく',
];
MORE.rep = (b) => {
  if (!S.make) return void (b.innerHTML = '<h2>町の 評判</h2><p>自分の町が できると、評判が わかります。</p>');
  const L = repParts(),
    s = Math.max(S.ks.rp, repStar()),
    lo = L.reduce((a, q) => (q[1] < a[1] ? q : a));
  b.innerHTML = `<h2>町の 評判</h2><p class="ks5">${'★'.repeat(s)}<span>${'★'.repeat(5 - s)}</span></p>${L.map((q) => `<div class="kb"><span>${q[0]}</span><div class="m"><i style="width:${q[1] * 100}%"></i></div></div>`).join('')}<div class="q"><b>みんなの こえ</b><small>${s >= 5 ? 'もう いうこと なし！ 世界で いちばん すてきな町です。' : lo[2]}</small></div>${s < 5 ? `<div class="q"><b>つぎの 星の ごほうび</b><small>${REPG[s + 1]}</small></div>` : ''}<p>いちど ついた星は、へりません。</p>`;
};
function repCheck() {
  if (!S.make) return;
  const s = repStar();
  if (G.realS) return void (S.ks.rp = Math.max(S.ks.rp, s)); // デバッグの写しでは、お知らせなしで そろえる
  if (s <= S.ks.rp || panel || talk.on || !outSide()) return;
  S.ks.rp++;
  const n = S.ks.rp;
  if (n == 2) S.pearls += 500;
  else S.pearls += 300 * n;
  if (n == 4) giveItem('k_mant');
  P.dance = 3;
  Snd.play('win');
  popup({
    lead: '町の 評判が 上がった！',
    title: '★'.repeat(n),
    text: `ごほうび：${REPG[n]}${n > 2 ? `と、しんじゅ ${300 * n}` : ''}`,
    btn: 'やったー！',
    done: hud,
  });
  save(1);
}
Object.assign(RES, {
  rako: {
    n: 'ラッコのラコ',
    look: { c: '#9a7a5a', y: '#f4e4c8', ear: 'round', et: '#7a5a40', scarf: '#5fb8e8', tail: 'puff' },
    at: ['beach', 61],
    when: () => S.ks.rp >= 3,
    skill: 'fish',
    sd: '水べの名人。つりが ちょっと うまくいく',
    ask: { t: 'mat', k: 'kai', n: 8 },
    hi: 'やあ。町の評判を きいて、およいで来たんだ。かいがらを 8こ くれたら、ぼくの 石も 見せてあげる！',
    q: 'この町は、うかんでるみたいに 気もちいいなあ。',
  },
  ruri: {
    n: 'くじゃくのルリ',
    look: { c: '#3f7ad8', y: '#d8f0ff', ear: 'none', beak: 1, scarf: '#5fd8a8', tail: 'puff', hat: '#ffd34d' },
    at: ['meadow', 62],
    when: () => S.ks.rp >= 4,
    skill: 'deco',
    sd: 'おしゃれ番長。町の かざりが はえる',
    ask: { t: 'mat', k: 'hana', n: 12 },
    hi: 'まあ、うわさの町ね。はなびらを 12まい くださる？ わたくしに ふさわしい町か、見きわめて さしあげるわ！',
    q: 'うつくしいものは、わけあうと もっと うつくしくなるのよ。',
  },
});
Object.assign(FRI, {
  rako: [
    'd',
    'yaki',
    ['おきにいりの 石はね、3だいめ なんだ。', 'ねるときは、だれかと 手を つなぐの。ながされないように ね。'],
    [
      'おうちに まねかれた。石が 3つ、ならんでいる。',
      '「いちばん つるつるの、きみに あげようか まよったけど……いっしょに 見るほうが いいや」',
    ],
  ],
  ruri: [
    'f',
    'rose',
    ['羽が ぬける きせつは、だれにも 会いたくないの。', '……でも、あなたなら いいわ。ぬけた羽、いる？'],
    ['おうちに まねかれた。かがみに ぬのが かけてある。', '「あなたと いると、かがみを 見なくて いいの。ふしぎね」'],
  ],
});
for (const k of ['rako', 'ruri']) {
  RES[k].id = k;
  FURN['nui_' + k] = Object.assign([RES[k].n.split('の').pop() + 'の ぬいぐるみ', null, 0.35, () => plushP(RES[k].look)], {
    cat: 'prize',
  });
}

// ---- たんじょう日 ---- うぱの世界の 1年は 28日
const BKEY = Object.keys(RES).filter((k) => RES[k].at || RES[k].look),
  bday = (k) => (BKEY.indexOf(k) * 11 + 5) % 28,
  bToday = () => townDay() % 28,
  bIn = (k) => (bday(k) - bToday() + 28) % 28, // あと何日
  bNow = (k) => living(k) && [0, 27, 26].includes(bIn(k)) && townDay() - (S.ks.bd[k] || 0) > 6; // 2日 おくれても だいじょうぶ
for (const k of BKEY)
  FURN['ph_' + k] = Object.assign(
    [
      RES[k].n.split('の').pop() + 'の しゃしん',
      null,
      0.3,
      () => [
        part(box(1.15, 1.35, 0.1), { c: '#d8a868', t: '#f0cc90', p: [0, 0.78, 0], r: [-0.14, 0, 0] }),
        part(box(0.98, 1.18, 0.11), { c: '#bfe8ff', t: '#ffe8f0', p: [0, 0.78, 0.008], r: [-0.14, 0, 0] }),
        part(box(0.5, 0.05, 0.5), { c: '#c89858', p: [0, 0.06, -0.12] }),
        ...plushP(RES[k].look).map((g) => g.scale(0.62, 0.62, 0.1).rotateX(-0.14).translate(0, 0.36, 0.13)),
      ],
    ],
    { cat: 'prize' },
  );
function birthTalk(k) {
  const n = RES[k].n;
  S.ks.bd[k] = townDay();
  addFr(k, 12);
  giveFurn('ph_' + k);
  P.dance = 3;
  Snd.play('win');
  const p = resM[k].g.position;
  puff(V3(p.x, p.y + 1.6, p.z), 70, ['#ff8fb5', '#ffe27a', '#8be8ff', '#fff'], { s: 5, vy: 5, sh: 2 });
  save(1);
  say(
    n,
    [
      'えっ、おぼえててくれたの！？ きょう、たんじょう日なんだ！',
      '「おたんじょうび おめでとう！」',
      'うれしいなあ……！ これ、いちばん いい顔の しゃしん。きみに もっていてほしいんだ。',
      `（「${FURN['ph_' + k][0]}」を もらった。もようがえの「たからもの」から かざれるよ）`,
    ],
    () => (hud(), frNext(k)),
  );
}
MORE.bd = (b) => {
  const L = Object.keys(S.town.r)
    .filter((k) => BKEY.includes(k))
    .sort((a, c) => bIn(a) - bIn(c));
  b.innerHTML = `<h2>たんじょう日 カレンダー</h2><p>うぱの世界の 1年は 28日。お祝いに 行くと、しゃしんを もらえます。2日 おくれても だいじょうぶ。</p>${
    L.map((k) => {
      const d = bIn(k),
        n = bNow(k);
      return `<div class="q ${n ? 'on' : ''}"><b>${RES[k].n}</b><small>${n ? 'きょう お祝いできるよ！' : d == 0 ? 'お祝いしたよ！' : `あと ${d}日`}${S.homes.some((h) => 'ph_' + k in h.own) ? '　しゃしん ✓' : ''}</small></div>`;
    }).join('') || '<p>町に 住人が くると、たんじょう日が わかります。</p>'
  }`;
};

// ---- 住人が 自分で くらす ----
const PRP = {
  water: () => [
    part(cyl(0.16, 0.18, 0.26, 12), { c: '#5fc4e8', p: [0, 0, 0] }),
    part(cyl(0.035, 0.05, 0.34, 7), { c: '#5fc4e8', p: [0, 0.06, 0.26], r: [1.05, 0, 0] }),
    part(sph(0.075, 8, 6), { c: '#a8e8ff', p: [0, 0.14, 0.42] }),
    part(tor(0.14, 0.03, 6, 14), { c: '#3f9cc8', p: [0, 0.14, -0.06], r: [0, Math.PI / 2, 0] }),
  ],
  book: () =>
    LR((s) => part(box(0.3, 0.38, 0.04), { c: '#fff8e8', t: '#ffffff', p: [s * 0.15, 0, 0], r: [-0.5, s * -0.35, 0] })).concat(
      part(box(0.62, 0.4, 0.03), { c: '#d8584a', p: [0, -0.02, 0.05], r: [-0.5, 0, 0] }),
    ),
  broom: () => [
    part(cyl(0.03, 0.03, 1.2, 6), { c: '#b88a5c', p: [0, 0.2, 0] }),
    part(cone(0.2, 0.42, 9), { c: '#e8c46a', t: '#c89a40', p: [0, -0.48, 0] }),
  ],
  net: () => [
    part(cyl(0.025, 0.03, 1.5, 6), { c: '#b88a5c', p: [0, 0.3, 0], r: [0.5, 0, 0] }),
    part(tor(0.24, 0.025, 6, 18), { c: '#ffffff', p: [0, 0.98, 0.42] }),
  ],
  rod: () => [
    part(cyl(0.02, 0.035, 2.2, 6), { c: '#b88a5c', p: [0, 0.7, 0.75], r: [0.85, 0, 0] }),
    part(cyl(0.008, 0.008, 1.9, 4), { c: '#ffffff', p: [0, 0.5, 1.58] }),
    part(sph(0.08, 8, 6), { c: '#ff5a5a', t: '#ffffff', p: [0, -0.45, 1.58] }),
  ],
  juice: () => [
    part(cyl(0.11, 0.09, 0.26, 12), { c: '#ffb84a', t: '#ffe08a', p: [0, 0, 0] }),
    part(cyl(0.015, 0.015, 0.3, 5), { c: '#ff6a8a', p: [0.03, 0.18, 0], r: [0, 0, -0.2] }),
  ],
};
const ACTS = ['water', 'book', 'broom', 'net', 'juice', 'gym', 'nap', 'sing'];
const partyHat = () => [
  part(cone(0.24, 0.55, 14), { c: '#ff6f91', t: '#ffd34d', p: [0, 0, 0] }),
  part(sph(0.09, 9, 7), { c: '#ffffff', p: [0, 0.3, 0] }),
];
let coast = null; // 町の近くの 釣り場
function findCoast() {
  coast = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * TAU;
    for (let r = 40; r < 82; r += 1.5) {
      const x = TOWN.x + Math.cos(a) * r,
        z = TOWN.z + Math.sin(a) * r;
      if (height(x, z) < 0.55 && height(x, z) > 0.1 && height(x + Math.cos(a) * 3, z + Math.sin(a) * 3) < -0.3) {
        coast.push([x, z, Math.PI / 2 - a]);
        break;
      }
    }
  }
}
function setProp(m, k) {
  if (m.pk == k) return;
  m.pk = k;
  if (m.pm) m.g.remove(m.pm), m.pm.geometry.dispose(), (m.pm = null);
  if (!k || !PRP[k]) return;
  m.pm = new T.Mesh(merge(PRP[k]()), propMat);
  m.pm.position.set(k == 'broom' || k == 'net' || k == 'rod' ? 0.3 : 0, 0.6, k == 'broom' ? 0.3 : 0.5);
  m.g.add(m.pm);
}
// townWalk から よばれる。true なら、きょうの うごきは こちらで きめる
function ksAct(m, g, dt, t) {
  if (te || G.fes) return void (m.ac && ((m.ac = null), setProp(m)));
  const d = hyp(g.position.x - P.pos.x, g.position.z - P.pos.z),
    k = m.kk;
  // 海べで 釣り。だれも見ていないときに でかける
  if (k && !m.ac && d > 95 && (m.ft = (m.ft ?? Math.random() * 40) - dt) < 0) {
    m.ft = 90 + Math.random() * 200;
    if (!coast) findCoast();
    if (coast.length && Math.random() < 0.4) {
      const c = coast[(Math.random() * coast.length) | 0];
      if (!Object.values(resM).some((q) => q.ac?.c && hyp(q.ac.c[0] - c[0], q.ac.c[1] - c[1]) < 4)) {
        m.ac = { k: 'rod', t: 150, c };
        setProp(m, 'rod');
      }
    }
  }
  const a = m.ac;
  if (!a) {
    if (m.to || d < 3.4 || d > 70) return;
    if (Math.random() > dt * 0.09) return;
    const L = ACTS.filter((q) => q != 'nap' || U.night.value > 0.3 || Math.random() < 0.4);
    m.ac = { k: L[(Math.random() * L.length) | 0], t: 8 + Math.random() * 9 };
    setProp(m, m.ac.k);
    return true;
  }
  a.t -= dt;
  if (a.t < 0 && !(a.c && d < 95)) {
    m.ac = null;
    setProp(m);
    g.rotation.set(0, g.rotation.y, 0);
    g.scale.setScalar((k && RES[k].look.sc) || g.userData.sc || g.scale.x);
    if (a.c) m.k = null;
    return;
  }
  const y0 = a.c ? height(a.c[0], a.c[1]) : townY(),
    q = t * 3 + (m.a || 0);
  if (a.c) {
    g.position.set(a.c[0], y0, a.c[1]);
    g.rotation.set(0, d < 4 ? Math.atan2(P.pos.x - a.c[0], P.pos.z - a.c[1]) : a.c[2], 0);
    if (m.pm) m.pm.rotation.x = Math.sin(t * 1.3 + (m.a || 0)) * 0.06;
    return true;
  }
  g.position.y = y0;
  if (a.k == 'gym') {
    g.position.y += Math.abs(Math.sin(q * 1.4)) * 0.45;
    g.rotation.z = Math.sin(q * 0.7) * 0.16;
  } else if (a.k == 'nap') {
    g.rotation.x = -0.28;
    g.position.y -= 0.06;
    if (Math.random() < dt * 1.1)
      puff(V3(g.position.x + 0.3, y0 + 1.9, g.position.z), 1, ['#c8d8ff', '#ffffff'], {
        s: 0.2,
        vy: 0.7,
        g: -0.05,
        l: 1.8,
        sz: 0.26,
      });
  } else if (a.k == 'sing') {
    g.rotation.z = Math.sin(q) * 0.13;
    g.position.y += Math.abs(Math.sin(q)) * 0.08;
    if (Math.random() < dt * 2.2)
      puff(V3(g.position.x, y0 + 2, g.position.z), 1, ['#ff9cc0', '#ffe27a', '#8fd8ff'], {
        s: 0.6,
        vy: 1.1,
        g: -0.1,
        l: 1.5,
        sz: 0.26,
        sh: 2,
      });
  } else if (a.k == 'water') {
    if (m.pm) m.pm.rotation.x = 0.35 + Math.sin(q) * 0.12;
    if (Math.random() < dt * 14)
      puff(
        V3(g.position.x + Math.sin(g.rotation.y) * 1, y0 + 0.6, g.position.z + Math.cos(g.rotation.y) * 1),
        1,
        ['#bdf3ff', '#fff'],
        { s: 0.3, vy: 0.2, g: 5, l: 0.5, sz: 0.12 },
      );
  } else if (a.k == 'broom') {
    if (m.pm) m.pm.rotation.z = Math.sin(q * 1.6) * 0.45;
    g.rotation.y += Math.sin(q * 0.4) * dt * 0.5;
  } else if (a.k == 'net') {
    if (m.pm) m.pm.rotation.x = Math.max(0, Math.sin(q)) * 0.9;
    g.rotation.y += Math.sin(q * 0.3) * dt;
  } else if (m.pm) m.pm.rotation.x = Math.sin(q * 0.4) * 0.08;
  return true;
}
// おうちに 遊びに来る
let kvis = null,
  kvT = 0;
function stepVisit(dt, t) {
  if (!P.room) {
    if (kvis) scene.remove(kvis.g), (kvis = null);
    kvT = 0;
    return;
  }
  if (inTT()) return;
  const H = HOMES[P.room - 1];
  if (!kvis) {
    if (here() != 1 || panel || talk.on || S.ks.vs == townDay() || placing) return;
    if ((kvT += dt) < 12) return;
    const L = Object.keys(resM).filter((k) => living(k) && frLv(k) > 0);
    if (!L.length) return void (kvT = -60);
    const k = L[(Math.random() * L.length) | 0],
      g = critter(RES[k].look);
    g.position.set(H.x, roomY, H.z + HD - 0.9);
    scene.add(g);
    kvis = { k, g, t: 0, tz: H.z + HD - 2.9, tx: H.x + (P.pos.x > H.x ? -2.2 : 2.2) };
    S.ks.vs = townDay();
    [784, 659].forEach((f, i) => note_(f, i * 0.28, 0.7, 0.14));
    toast(`ピンポーン♪ ${RES[k].n}が 遊びに来た！`);
    save(1);
    return;
  }
  const v = kvis,
    p = v.g.position;
  v.t += dt;
  v.g.visible = here() == 1;
  if (p.z > v.tz)
    (p.z -= dt * 1.4),
      (p.x += (v.tx - p.x) * dt * 1.2),
      (v.g.rotation.y = Math.PI),
      (p.y = roomY + Math.abs(Math.sin(t * 9)) * 0.08);
  else (p.y = roomY + Math.abs(Math.sin(t * 2.4)) * 0.04), (v.g.rotation.y = Math.atan2(P.pos.x - p.x, P.pos.z - p.z));
}
function visTalk() {
  const k = kvis.k,
    n = RES[k].n,
    h = S.homes[P.room - 1],
    I = h.items.filter((i) => i.i && FURN[i.k]),
    f = I.length && FURN[I[(Math.random() * I.length) | 0].k][0];
  if (kvis.ok) return say(n, ['ここ、いごこちが いいなあ。もうちょっと いてもいい？'], null);
  kvis.ok = 1;
  addFr(k, 8);
  const L = Object.keys(MAT),
    m = L[(Math.random() * L.length) | 0],
    r = Math.random();
  say(
    n,
    [
      'おじゃまします！ ちょうど 近くまで 来たから。',
      f ? `わあ、この「${esc(f)}」すてき！ うちにも ほしいなあ。` : 'ひろびろ してるね！ かけっこが できそう！',
      `これ、おみやげ。${r < 0.5 ? `（${MAT[m][0]} ×5）` : r < 0.8 ? '（しんじゅ 120）' : '（スタンプ 1こ）'}`,
    ],
    () => {
      if (r < 0.5) addMat(m, 5), matSay(m, 5);
      else if (r < 0.8) getPearl(120);
      else S.ks.st++;
      hud();
      save(1);
    },
  );
}

// ---- 村の ステージと 商人 ----
let ksB = 0,
  suzu = null;
const stageP = () => [
  part(cyl(4.4, 4.7, 0.75, 34), { c: '#a8744a', t: '#e8bc84', p: [0, 0.37, 0] }),
  part(cyl(4.2, 4.2, 0.06, 34), { c: '#ffe0b0', p: [0, 0.77, 0] }),
  part(star(2, 0.03), { c: '#ff9cb8', p: [0, 0.8, 0.2], r: [-Math.PI / 2, 0, 0] }),
  ...range(9).map((i) => {
    const a = Math.PI + (i / 8) * Math.PI;
    return part(sph(1.15, 12, 9), {
      c: ['#ff9cb8', '#ffd36a', '#8fd8f0'][i % 3],
      t: '#ffffff',
      p: [Math.cos(a) * 4, 0.9 + Math.sin((i / 8) * Math.PI) * 3.6, -1.6],
      s: [1, 1, 0.45],
    });
  }),
  part(cyl(3.7, 3.7, 0.2, 30, 1, false, -Math.PI / 2, Math.PI), {
    c: '#6a5ac8',
    t: '#a898ff',
    p: [0, 0.8, -1.7],
    r: [Math.PI / 2, 0, 0],
  }),
  ...range(8).map((i) =>
    part(star(0.2, 0.05), {
      c: '#ffe27a',
      k: 1.4,
      p: [Math.cos(0.4 + i * 0.34) * (1.6 + (i % 3) * 0.6), 1.2 + Math.sin(0.4 + i * 0.34) * (1.4 + (i % 3) * 0.6), -1.5],
    }),
  ),
  ...LR((s) => [
    part(box(0.9, 1.5, 0.8), { c: '#3a3a5a', p: [s * 3.4, 1.55, 0.2] }),
    part(cyl(0.3, 0.3, 0.1, 16), { c: '#8a8aa8', p: [s * 3.4, 1.85, 0.62], r: [Math.PI / 2, 0, 0] }),
    part(cyl(0.2, 0.2, 0.1, 14), { c: '#8a8aa8', p: [s * 3.4, 1.2, 0.62], r: [Math.PI / 2, 0, 0] }),
  ]).flat(),
  ...range(3).map((i) => part(box(1.8, 0.22 + i * 0.2, 0.5), { c: '#c89868', p: [0, 0.1 + i * 0.1, 5.4 - i * 0.45] })),
];
const hanP = () => [
  part(cyl(2.4, 2.5, 0.08, 26), { c: '#c8485a', t: '#ff8a7a', p: [0, 0.05, 0] }),
  part(box(3.2, 0.9, 0.9), { c: '#8a5a38', t: '#c89058', p: [0, 0.5, 1] }),
  part(box(3.5, 0.12, 1.15), { c: '#ffd36a', p: [0, 1, 1] }),
  ...LR((s) => [
    part(cyl(0.08, 0.1, 3.4, 8), { c: '#8a5a38', p: [s * 1.75, 1.7, 1.2] }),
    part(cyl(0.08, 0.1, 3.8, 8), { c: '#8a5a38', p: [s * 1.75, 1.9, -1.2] }),
  ]).flat(),
  ...range(7).map((i) =>
    part(box(0.58, 0.1, 3.2), { c: i % 2 ? '#fff6e0' : '#6a5ac8', p: [i * 0.58 - 1.74, 3.6, 0], r: [0.13, 0, 0] }),
  ),
  ...range(5).map((i) =>
    part([sph(0.2, 12, 9), cyl(0.12, 0.2, 0.36, 10), tor(0.16, 0.06, 7, 14)][i % 3], {
      c: ['#5fd8c8', '#ff9cb8', '#ffd34d', '#8a7af0', '#ff8a5a'][i],
      t: '#ffffff',
      p: [i * 0.62 - 1.24, 1.26, 1],
    }),
  ),
  ...range(3).map((i) => part(cyl(0.05, 0.16, 0.3, 8), { c: '#ffd86a', k: 1.4, p: [i * 1.3 - 1.3, 3.1, 1.5] })),
];
let hanM = null,
  hanC = null;
function buildKs() {
  ksB = 1;
  const sy = height(...STG);
  prop(stageP(), STG[0], sy, STG[1], 0);
  platforms.push({ x: STG[0], z: STG[1], y: sy + 0.78, r: 4.3 });
  for (let i = 0; i < 5; i++) addCollider(STG[0] - 3.4 + i * 1.7, STG[1] - 1.9, 0.9);
  hanM = prop(hanP(), HAN[0], height(...HAN), HAN[1], 0.5);
  farProps[farProps.length - 1].on = hanOn; // お店の日だけ 見せる
  hanM.visible = hanOn();
  hanC = addCollider(HAN[0] + 0.5, HAN[1] + 0.9, 1.3);
  coast = null;
  for (const k in resM) resM[k].kk = k;
}
KEEP.push({ x: STG[0], z: STG[1], r: 8 }, { x: HAN[0], z: HAN[1], r: 5 });
Object.assign(NPCS, {
  norun: {
    n: 'うたうたいの ノルン',
    at: [STG[0], STG[1]],
    u: 1,
    y: undefined,
    look: { c: '#f4f0ff', y: '#ffffff', ear: 'round', et: '#c8b8f0', scarf: '#6a5ac8', hat: '#3a3a5a' },
    idle: [''],
    act: () => {
      if (liveOk())
        say(
          'うたうたいの ノルン',
          [jday() == 6 ? '土曜日の スペシャルライブへ ようこそ。きょうは 3曲、とどけるよ。' : 'やあ。1曲、きいていくかい？'],
          [
            ['きかせて！', startLive],
            ['またこんど', 0],
          ],
        );
      else
        say(
          'うたうたいの ノルン',
          ['きょうの うたは、もう 風に あげちゃった。また あした、きてね。'],
          [
            ['レコードを 見る', () => openPanel('mus')],
            ['またね', 0],
          ],
        );
    },
  },
  saha: {
    n: '旅の商人 サハ',
    at: [HAN[0] - 0.4, HAN[1] - 0.6],
    u: 1,
    look: { c: '#e0b070', y: '#fff0d0', ear: 'round', et: '#c89050', scarf: '#c8485a', hat: '#fff6e0', tail: 'puff' },
    show: hanOn,
    idle: [''],
    act: () =>
      say(
        '旅の商人 サハ',
        ['とおくの国から、めずらしい品を はこんで来たヨ。見るだけ、タダ！'],
        [
          ['お店を 見る', () => openPanel('han')],
          ['またね', 0],
        ],
      ),
  },
});
delete NPCS.norun.y;

// ---- 毎コマ ----
let walkA = null;
function stepKs(dt, t) {
  if (!G.playing || !S.ks) return;
  if (!ksB) buildKs();
  if (tick % 60 == 7) ksDay();
  if (npcs.norun && !G.ksing) npcs.norun.g.position.y = height(...STG) + 0.78;
  if (hanC && tick % 30 == 4) hanC.r = hanOn() ? 1.3 : -99; // いない日は ぶつからない
  // おさんぽ
  if (tick % 20 == 5) {
    if (walkA && !P.ride && !P.room) {
      const d = hyp(P.pos.x - walkA.x, P.pos.z - walkA.z);
      if (d < 30) {
        ksDay();
        S.ks.c.walk = (S.ks.c.walk || 0) + d;
        if (S.ks.c.walk > 400) otaCheck();
      }
    }
    walkA = { x: P.pos.x, z: P.pos.z };
    const m = !!P.mt;
    if (m && !G.wasM && !P.ride) kz('ride');
    G.wasM = m;
  }
  if (G.try7 && (G.try7.t -= dt) < 0) G.try7 = null;
  if (tick % 240 == 101) repCheck();
  ksBal(dt, t);
  stepVisit(dt, t);
  // たんじょう日の ぼうし
  if (tick % 60 == 21)
    for (const k in resM) {
      const m = resM[k],
        b = bNow(k);
      if (b && !m.bh) {
        m.bh = new T.Mesh(merge(partyHat()), propMat);
        m.bh.position.set(0.05, 1.72, 0);
        m.bh.rotation.z = -0.15;
        m.g.add(m.bh);
      } else if (!b && m.bh) m.g.remove(m.bh), (m.bh = null);
    }
  // ひかる すずらん
  if (S.ks.rp >= 5 && S.make) {
    if (!suzu) {
      suzu = new T.Mesh(merge(FURN.k_suzu[3]()), propMat);
      suzu.scale.setScalar(1.6);
      place(suzu, TOWN.x - 4.2, townY(), TOWN.z + 6.4);
    }
    suzu.visible = !S.ks.c.suzu;
    if (suzu.visible && Math.random() < dt * 3 && suzu.position.distanceTo(P.pos) < 60)
      puff(V3(suzu.position.x, suzu.position.y + 1, suzu.position.z), 1, ['#fffbe0', '#c8ffe0'], {
        s: 0.5,
        vy: 0.8,
        g: -0.1,
        l: 1.6,
        sz: 0.2,
      });
  }
  if (G.ks1 == null) {
    G.ks1 = performance.now();
    setTimeout(() => {
      if (!G.playing || talk.on) return;
      const b = Object.keys(S.town.r).find((k) => BKEY.includes(k) && bNow(k));
      if (b) toast(`きょうは ${RES[b].n}の たんじょう日！ 町へ お祝いに 行こう`);
      else if (Object.values(S.q).some((q) => q.st == 2)) toast('「やりたいこと」に、きょうの おたのしみが 3つ とどいているよ');
    }, 9000);
  }
}
function ksNear(c, D) {
  if (kvis && P.room) {
    const p = kvis.g.position;
    if (kvis.g.visible) c(D(p.x, p.y, p.z) - 0.3, `${RES[kvis.k].n}と 話す`, visTalk);
  }
  if (P.room) return;
  if (suzu?.visible) {
    const p = suzu.position;
    c(D(p.x, p.y, p.z), 'ひかる すずらんを つむ', () => {
      S.ks.c.suzu = 1;
      giveFurn('k_suzu');
      Snd.play('win');
      puff(V3(p.x, p.y + 1, p.z), 40, ['#fffbe0', '#c8ffe0', '#fff'], { s: 3, vy: 3 });
      toast('「ひかる すずらん」を つんだ！（かぐとして かざれるよ）');
      save(1);
    });
  }
}

// ---- 家具と 衣装 ----
const kF = (n, h, f) => Object.assign([n, null, h, f], { cat: 'prize' });
Object.assign(FURN, {
  k_globe: kF('せかいの ちきゅうぎ', 0.4, () => [
    part(cyl(0.36, 0.42, 0.12, 18), { c: '#8a5a38', t: '#c89058', p: [0, 0.06, 0] }),
    part(cyl(0.05, 0.05, 0.4, 8), { c: '#ffd86a', p: [0, 0.3, 0] }),
    part(sph(0.42, 24, 16), { c: '#3f9ad8', t: '#7fd0f0', p: [0, 0.92, 0] }),
    ...range(9).map((i) =>
      part(sph(0.16, 9, 6), {
        c: '#6fc46a',
        t: '#c8e88a',
        p: [
          Math.cos(i * 2.4) * 0.33 * Math.sqrt(1 - ((i / 4.5 - 1) * 0.8) ** 2),
          0.92 + (i / 4.5 - 1) * 0.3,
          Math.sin(i * 2.4) * 0.33 * Math.sqrt(1 - ((i / 4.5 - 1) * 0.8) ** 2),
        ],
        s: [1, 0.8, 1],
      }),
    ),
    part(tor(0.5, 0.03, 6, 30, 3.6), { c: '#ffd86a', p: [0, 0.92, 0], r: [0, 0, -1.9] }),
  ]),
  k_ham: kF('ゆらゆら ハンモック', 0.9, () => [
    ...LR((s) => [
      part(cyl(0.07, 0.09, 1.7, 8), { c: '#a8744a', t: '#d8a870', p: [s * 1.35, 0.8, 0], r: [0, 0, -s * 0.22] }),
      part(cyl(0.02, 0.02, 0.5, 5), { c: '#ffffff', p: [s * 1.28, 1.28, 0], r: [0, 0, s * 0.95] }),
    ]).flat(),
    ...range(11).map((i) => {
      const x = (i - 5) * 0.21;
      return part(box(0.22, 0.05, 0.95 - Math.abs(i - 5) * 0.05), {
        c: i % 2 ? '#ff9cb8' : '#fff0d8',
        p: [x, 0.62 + x * x * 0.42, 0],
        r: [0, 0, x * 0.75],
      });
    }),
    part(sph(0.24, 12, 9), { c: '#8fd8f0', t: '#ffffff', p: [-0.72, 0.94, 0], s: [1, 0.6, 1.3], r: [0, 0, -0.5] }),
  ]),
  k_tele: kF('天体ぼうえんきょう', 0.5, () => [
    ...range(3).map((i) =>
      part(cyl(0.03, 0.045, 1.2, 7), {
        c: '#8a5a38',
        p: [Math.cos(i * 2.094) * 0.26, 0.55, Math.sin(i * 2.094) * 0.26],
        r: [-Math.sin(i * 2.094) * 0.44, 0, Math.cos(i * 2.094) * 0.44],
      }),
    ),
    part(cyl(0.16, 0.2, 1.3, 18), { c: '#4a5ac8', t: '#8a9af0', p: [0, 1.35, 0.1], r: [0.9, 0, 0] }),
    part(cyl(0.24, 0.22, 0.24, 18), { c: '#ffd86a', p: [0, 1.76, 0.62], r: [0.9, 0, 0] }),
    part(cyl(0.09, 0.09, 0.3, 12), { c: '#ffd86a', p: [0, 0.9, -0.48], r: [0.9, 0, 0] }),
    part(star(0.12, 0.03), { c: '#ffe27a', k: 1.2, p: [0.19, 1.4, 0.1], r: [0, Math.PI / 2, 0] }),
  ]),
  k_kota: kF('ほかほか こたつ', 1, () => [
    part(box(1.9, 0.5, 1.9), { c: '#e8685a', t: '#ff9a80', p: [0, 0.27, 0] }),
    ...range(4).map((i) =>
      part(box(2.3, 0.1, 0.6), {
        c: '#e8685a',
        t: '#ffb8a0',
        p: [Math.sin(i * 1.571) * 1.05, 0.07, Math.cos(i * 1.571) * 1.05],
        r: [0, i * 1.571, 0],
      }),
    ),
    part(box(1.7, 0.1, 1.7), { c: '#b87a48', t: '#e0a870', p: [0, 0.58, 0] }),
    part(cyl(0.3, 0.2, 0.14, 16), { c: '#fff6e0', p: [0, 0.7, 0] }),
    ...range(4).map((i) =>
      part(sph(0.13, 11, 8), {
        c: '#ff9a2a',
        t: '#ffc05a',
        p: [i < 3 ? Math.cos(i * 2.094) * 0.13 : 0, i < 3 ? 0.82 : 1, i < 3 ? Math.sin(i * 2.094) * 0.13 : 0],
        s: [1, 0.85, 1],
      }),
    ),
  ]),
  k_piano: kF('ほしの グランドピアノ', 1.2, () => [
    part(cyl(1.15, 1.15, 0.36, 26), { c: '#fff4f8', t: '#ffffff', p: [0, 0.98, -0.25], s: [1, 1, 1.1] }),
    part(box(2.1, 0.36, 0.8), { c: '#fff4f8', p: [0, 0.98, 0.6] }),
    part(box(1.8, 0.05, 0.34), { c: '#ffffff', p: [0, 1.02, 1.1] }),
    ...range(9).map((i) => part(box(0.08, 0.05, 0.2), { c: '#3a3a5a', p: [i * 0.19 - 0.76, 1.07, 1.05] })),
    part(box(2.1, 0.12, 0.5), { c: '#ffc8d8', p: [0, 0.9, 1.15] }),
    part(cyl(1.12, 1.12, 0.07, 26, 1, false, 0, Math.PI), {
      c: '#ffc8d8',
      t: '#ffe8f0',
      p: [-0.35, 1.75, -0.25],
      r: [0, Math.PI, 0.85],
    }),
    ...range(3).map((i) => part(cyl(0.08, 0.06, 0.82, 8), { c: '#ffd86a', p: [[-0.8, 0.8, 0][i], 0.41, [0.7, 0.7, -0.9][i]] })),
    part(star(0.2, 0.05), { c: '#ffe27a', k: 1.2, p: [0, 1.4, 0.75] }),
  ]),
  k_rug: kF('まほうの じゅうたん', 1.1, () => [
    ...range(13).map((i) =>
      part(box(0.19, 0.05, 1.7), {
        c: ['#8a3ac8', '#ffd34d', '#c8485a'][i % 3],
        p: [(i - 6) * 0.185, 0.3 + Math.sin(i * 0.75) * 0.09, 0],
        r: [0, 0, Math.cos(i * 0.75) * 0.35],
      }),
    ),
    ...LR((s) =>
      LR((q) => [
        part(sph(0.08, 8, 6), { c: '#ffd34d', p: [s * 1.2, 0.3, q * 0.85] }),
        part(cone(0.06, 0.2, 6), { c: '#ffd34d', p: [s * 1.2, 0.18, q * 0.85], r: [Math.PI, 0, 0] }),
      ]),
    ).flat(2),
  ]),
  k_mlamp: kF('まほうの ランプ', 0.4, () => [
    part(cyl(0.2, 0.32, 0.12, 16), { c: '#ffc83a', t: '#ffe88a', p: [0, 0.06, 0] }),
    part(sph(0.4, 20, 12), { c: '#ffc83a', t: '#fff0a0', p: [0, 0.4, 0], s: [1.2, 0.62, 0.9] }),
    part(cone(0.14, 0.7, 10), { c: '#ffc83a', p: [0.62, 0.52, 0], r: [0, 0, -1.15] }),
    part(tor(0.2, 0.05, 7, 18), { c: '#ffc83a', p: [-0.52, 0.48, 0] }),
    part(cone(0.16, 0.24, 12), { c: '#ffc83a', p: [0, 0.72, 0] }),
    ...range(5).map((i) =>
      part(sph(0.1 + i * 0.045, 10, 8), {
        c: '#b8a0ff',
        t: '#ffd0f0',
        k: 1.2,
        p: [0.95 + Math.sin(i) * 0.12, 0.78 + i * 0.2, 0],
      }),
    ),
  ]),
  k_tent: kF('星ふる テント', 1.2, () => [
    part(cone(1.35, 2, 8), { c: '#4a4aa8', t: '#8a7ae8', p: [0, 1, 0] }),
    part(cone(0.62, 1.3, 3), { c: '#fff0c0', k: 1.25, p: [0, 0.62, 0.92], r: [-0.42, 0.52, 0], s: [0.9, 1, 0.3] }),
    ...range(11).map((i) =>
      part(star(0.1, 0.03), {
        c: '#ffe27a',
        k: 1.4,
        p: [Math.cos(i * 2.4) * (1.18 - (i / 11) * 0.9), 0.3 + (i / 11) * 1.35, Math.sin(i * 2.4) * (1.18 - (i / 11) * 0.9)],
        r: [0, -i * 2.4 + Math.PI / 2, 0],
      }),
    ),
    part(sph(0.12, 10, 8), { c: '#ffe27a', k: 1.4, p: [0, 2.05, 0] }),
  ]),
  k_vase: kF('とおい国の つぼ', 0.4, () =>
    [
      new T.LatheGeometry(
        [
          [0.2, 0],
          [0.42, 0.25],
          [0.5, 0.6],
          [0.36, 0.95],
          [0.18, 1.15],
          [0.2, 1.3],
          [0.28, 1.38],
        ].map((p) => new T.Vector2(...p)),
        24,
      ),
    ]
      .map((g) => part(g, { c: '#2f7ad8', t: '#a8e8ff' }))
      .concat(
        range(8).map((i) =>
          part(sph(0.09, 9, 7), {
            c: '#ffd86a',
            p: [Math.cos(i * 0.785) * 0.49, 0.62, Math.sin(i * 0.785) * 0.49],
            s: [1, 1.3, 1],
          }),
        ),
      ),
  ),
  k_camel: kF(
    'ラクダの おきもの',
    0.5,
    () => merge(critGeo('rakuda')) && critGeo('rakuda').map((g) => g.scale(1.05, 1.05, 1.05)),
  ),
  k_gram: kF('金の ちくおんき', 0.5, () => [
    part(box(0.95, 0.4, 0.95), { c: '#8a4a30', t: '#c87a48', p: [0, 0.2, 0] }),
    part(cyl(0.4, 0.4, 0.05, 26), { c: '#2a2a3a', p: [0, 0.44, 0] }),
    part(cyl(0.13, 0.13, 0.06, 14), { c: '#ff6a8a', p: [0, 0.45, 0] }),
    part(cyl(0.05, 0.05, 0.6, 8), { c: '#ffd34d', p: [-0.36, 0.7, -0.3] }),
    part(new T.CylinderGeometry(0.62, 0.07, 0.95, 20, 1, true), {
      c: '#ffc83a',
      t: '#fff0a0',
      p: [0.05, 1.3, 0.05],
      r: [0.75, 0, -0.35],
    }),
    part(sph(0.12, 10, 8), { c: '#ffd34d', p: [-0.26, 0.95, -0.28] }),
  ]),
  k_trophy: kF('ゆめの おうち トロフィー', 0.4, () => [
    part(box(0.7, 0.2, 0.7), { c: '#6a5ac8', p: [0, 0.1, 0] }),
    part(cyl(0.08, 0.2, 0.4, 12), { c: '#ffc83a', p: [0, 0.4, 0] }),
    part(box(0.72, 0.52, 0.6), { c: '#ffd34d', t: '#fff0a0', p: [0, 0.86, 0] }),
    part(cone(0.62, 0.48, 4), { c: '#ffc83a', t: '#fff6c0', p: [0, 1.36, 0], r: [0, 0.785, 0] }),
    part(star(0.2, 0.06), { c: '#ff8fb0', k: 1.15, p: [0, 0.9, 0.3] }),
  ]),
  k_suzu: kF('ひかる すずらん', 0.3, () => [
    ...LR((s) =>
      part(sph(0.3, 12, 9), {
        c: '#3f9a50',
        t: '#a8e070',
        p: [s * 0.16, 0.36, -0.04],
        s: [0.5, 1.35, 0.14],
        r: [0, 0, -s * 0.4],
      }),
    ),
    ...range(5).map((i) =>
      part(cyl(0.016, 0.02, 0.24, 5), {
        c: '#8fd070',
        p: [0.03 + i * 0.085, 0.3 + i * 0.13 - i * i * 0.012, 0.06],
        r: [0, 0, -0.55 - i * 0.15],
      }),
    ),
    ...range(5).flatMap((i) => [
      part(sph(0.095, 12, 9), {
        c: '#fffbe8',
        t: '#ffffff',
        k: 1.7,
        p: [0.08 + i * 0.09, 0.34 + i * 0.12 - i * i * 0.014, 0.08],
      }),
      part(cone(0.1, 0.07, 6), { c: '#ffffff', k: 1.6, p: [0.08 + i * 0.09, 0.26 + i * 0.12 - i * i * 0.014, 0.08] }),
    ]),
  ]),
});
Object.assign(ITEMS, {
  k_hat: ei('おさんぽ むぎわらぼうし', 'head', (f) =>
    f(
      'head',
      hat(
        mesh(cyl(0.68, 0.72, 0.05, 32), '#f0d080', [0, -0.08, 0]),
        mesh(sph(0.38, 24, 14), '#f0d080', [0, -0.04, 0], 0, [1, 0.85, 1]),
        ring(0.38, 0.05, '#ff7a8a', -0.02),
        mesh(sph(0.09, 10, 8), '#ffffff', [0.3, 0, 0.26]),
        mesh(sph(0.045, 8, 6), '#ffd34d', [0.33, 0, 0.32]),
      ),
    ),
  ),
  k_pack: ei('たんけん リュック', 'back', (f) =>
    f(
      'torso',
      grp(
        mesh(new T.CapsuleGeometry(0.21, 0.2, 8, 18), '#d8784a', [0, 0.48, -0.36], 0, [1.1, 1, 0.75]),
        mesh(sph(0.2, 16, 10), '#a85a38', [0, 0.66, -0.36], 0, [1.15, 0.55, 0.85]),
        mesh(new T.CapsuleGeometry(0.1, 0.12, 6, 12), '#f0a868', [0, 0.38, -0.51], [0, 0, Math.PI / 2], [1, 1, 0.6]),
        mesh(cyl(0.09, 0.09, 0.56, 14), '#6fb8a0', [0, 0.82, -0.36], [0, 0, Math.PI / 2]),
        mesh(star(0.05, 0.02), M_('#ffe27a', { e: 0.4 }), [0, 0.38, -0.6], [0, Math.PI, 0]),
      ),
    ),
  ),
  k_cape: ei('たびびとの マント', 'back', (f) =>
    f(
      'torso',
      grp(
        mesh(tor(0.3, 0.075, 8, 30), M_('#c8485a'), [0, 0.74, 0], [Math.PI / 2 + 0.1, 0, 0]),
        mesh(new T.CylinderGeometry(0.31, 0.7, 0.8, 26, 1, true, Math.PI - 1.5, 3), M_('#c8783a', { d: 1 }), [0, 0.39, -0.03]),
        mesh(new T.CylinderGeometry(0.67, 0.7, 0.07, 26, 1, true, Math.PI - 1.5, 3), M_('#ffd34d', { d: 1 }), [0, 0.05, -0.035]),
        mesh(sph(0.055, 10, 8), M_('#5fd8c8', { e: 0.3 }), [0, 0.73, 0.33]),
      ),
    ),
  ),
  k_mant: ei('ほしの 町長マント', 'back', (f) =>
    f(
      'torso',
      grp(
        mesh(tor(0.3, 0.09, 8, 30), M_('#ffffff'), [0, 0.74, 0], [Math.PI / 2 + 0.1, 0, 0]),
        mesh(new T.CylinderGeometry(0.31, 0.72, 0.8, 26, 1, true, Math.PI - 1.3, 2.6), M_('#d83a5a', { d: 1 }), [0, 0.39, -0.03]),
        rg(5).map((i) =>
          mesh(
            star(0.075, 0.02),
            M_('#ffe27a', { e: 0.6 }),
            [
              Math.sin(Math.PI - 0.9 + i * 0.45) * 0.62,
              0.22 + (i % 2) * 0.2,
              Math.cos(Math.PI - 0.9 + i * 0.45) * 0.62 + (i % 2) * 0.05,
            ],
            [0, Math.PI - 0.9 + i * 0.45, 0],
          ),
        ),
      ),
    ),
  ),
  k_phone: ei('ノルンの ヘッドホン', 'head', (f) =>
    f(
      'head',
      grp(
        mesh(tor(0.6, 0.045, 8, 34, Math.PI), M_('#6a5ac8'), [0, 0.03, 0], [0, 0, 0], [1.08, 0.86, 1]),
        LRm((s) => [
          mesh(cyl(0.17, 0.17, 0.13, 20), M_('#ff9cc0'), [s * 0.66, 0.02, 0.02], [0, 0, Math.PI / 2]),
          mesh(cyl(0.1, 0.1, 0.15, 16), M_('#ffe27a', { e: 0.4 }), [s * 0.68, 0.02, 0.02], [0, 0, Math.PI / 2]),
        ]).flat(),
      ),
    ),
  ),
});
GUIDE.unshift(
  ['あそぶ', 'きょうの おたのしみ', '毎日 3つの 小さな目標。スタンプを あつめよう', null, () => () => openPanel('ota')],
  [
    'あそぶ',
    '村の ライブを きく',
    'さくら村の ステージで、ノルンが うたうよ',
    null,
    () => V3(STG[0], height(...STG), STG[1] + 6),
  ],
);
GUIDE.push(
  ['くらす', 'おうちの 採点', '家具の そろえかたで 点数が つく', 'home', () => () => openPanel('ten')],
  ['くらす', 'レコードを えらぶ', 'おうちで ながす曲を かえる', null, () => () => openPanel('mus')],
  ['くらす', '町の 評判', '星を ふやして、新しい住人を よぼう', 'town1', () => () => openPanel('rep')],
  ['くらす', 'たんじょう日 カレンダー', '住人の お祝いに 行こう', 'town1', () => () => openPanel('bd')],
);
