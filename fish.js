// つり: 影でサイズを読み、かかった魚の大きさと種類で引きが変わる。まぼろしのヌシと宝箱も
'use strict';
// 水べごとに1ぴきずつ、まぼろしのヌシ
const LEG = {
  l_cloud: [
    'あまのがわ大エイ',
    'cloud',
    'n',
    '',
    '',
    5,
    [260, 480],
    '#2f2f7a',
    '#fff0a8',
    'ray',
    '夜の「そらの いずみ」に、星空がうつるとき',
  ],
  l_ruin: [
    'ダンクルオステウス',
    'ruin',
    '',
    '',
    '',
    5,
    [400, 900],
    '#5f7f8a',
    '#c4d6cc',
    'dunk',
    '地下の みずうみに、恐竜より むかしから',
  ],
  l_lake: ['千年ニシキ', 'lake', '', '', '', 5, [150, 240], '#ffd98a', '#ff3d2e', 'round', '湖のそこに、千年生きる大ゴイ'],
  l_river: [
    'たきのぼり銀王',
    'river',
    '',
    'r',
    '',
    5,
    [140, 215],
    '#dfe9f5',
    '#7fb8ff',
    'slim',
    '雨の川を、たきへ向かう銀のかげ',
  ],
  l_marsh: ['ぬまの大ヨル', 'marsh', 'n', '', '', 5, [180, 300], '#3a2f5e', '#c9ff6a', 'cat', '夜の湿地で、しずかに光る目'],
  l_sea: ['月の大マグロ', 'sea', 'n', '', '', 5, [300, 520], '#2f3f8a', '#ffe9a8', 'slim', '夜の沖で、月をせおって泳ぐ'],
  l_south: [
    'にじいろシーラカンス',
    'south',
    '',
    '',
    '',
    5,
    [160, 270],
    '#ff7ab8',
    '#6fe0ff',
    'fancy',
    'にじの島の海に、大むかしから',
  ],
  l_kame: [
    '玄武ウオ',
    'kame',
    '',
    '',
    '',
    5,
    [90, 150],
    '#3f5a6a',
    '#8fd0c4',
    'genbu',
    'オジジの おうちの 水べに、300年 住んでいる',
  ],
};
Object.assign(FISH, LEG);
const isLeg = (k) => k.startsWith('l_');
const bookCount = () => Object.keys(S.book).filter((k) => !isLeg(k) && !isMyth(k) && !LUFISH[k]).length;
// 画面の中での長さ。うぱ（60cm、高さ1.5）と 同じ比率。小さすぎる魚だけは、見えるように大きめ
const TANK_LEN = (cm) => Math.max(0.3, cm / 40);
const SIZES = ['ちいさめ', 'ふつう', 'おおきめ', 'ビッグ！', '王さま級！！', '巨大！！！', '怪獣級！！！！'];
// 大きさ: ふだんも大小の差を大きく、まれに 図鑑の大きさをこえる 巨大(1)・怪獣級(2)が かかる
const GIANT = [0.045, 0.008];
const giantRoll = (r = Math.random() / (skill('giant') ? 2 : 1)) => (r < GIANT[1] ? 2 : r < GIANT[1] + GIANT[0] ? 1 : 0);
const sizeRank = (u) => (u > 2 ? 6 : u > 1 ? 5 : u > 0.95 ? 4 : u > 0.8 ? 3 : u > 0.5 ? 2 : u > 0.2 ? 1 : 0);
let rod, line, bob, shade;
function buildRod() {
  rod = mesh(cyl(0.012, 0.03, 2.2, 6).translate(0, 1.1, 0), '#a8754f', [0, -0.25, 0.06], [1.15, 0, 0]);
  rod.visible = false;
  hero.arms[1].add(rod);
  bob = new T.Mesh(merge([part(sph(0.13, 12, 8), { c: '#ffffff', t: '#ff4f5a', k: 1.2 })]), M_('#ffffff', { v: 1 }));
  bob.visible = false;
  line = new T.Line(
    new T.BufferGeometry().setFromPoints([V3(), V3()]),
    new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }),
  );
  line.frustumCulled = false;
  line.visible = false;
  // 水の中に見える、魚のかげ
  const sm = new T.MeshBasicMaterial({
    color: '#06283c',
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    side: T.DoubleSide,
  });
  shade = new T.Mesh(new T.BufferGeometry(), sm);
  shade.renderOrder = 5;
  shade.visible = false;
  scene.add(bob, line, shade);
}
const waterAhead = () => {
  if (P.room) return inTT() ? ttWater() : null; // オジジの おうちの 水べ
  if (swIn(P.pos.x, P.pos.z)) return null; // われた 海の 底
  if (P.biome == 'cloud') return pondAhead();
  for (const d of [3.2, 5, 7]) {
    const x = P.pos.x + Math.sin(P.yaw) * d,
      z = P.pos.z + Math.cos(P.yaw) * d;
    if (height(x, z) < (hyp(x + 270, z - 290) < 185 ? -0.35 : -0.9)) return [x, z];
  }
  return null;
};
const fishPlaces = (x, z, y) =>
  inTT()
    ? ['kame']
    : dimOf(x)
      ? dimOf(x) == 'isle'
        ? ['sea', 'beach', 'south']
        : dimOf(x) == 'old'
          ? ['past', 'mukasi'].concat(P.biome == 'mspr' ? [] : 'msea')
          : [{ past: 'past', star: 'star', star0: 'star0' }[dimOf(x)] || 'ruin']
      : y
        ? ['cloud']
        : nearIsle(x, z, 320)
          ? ['south', P.biome]
          : hyp(x, z) < 170
            ? ['lake']
            : z > 60 && Math.abs(x - riverX(z)) < 26 && hyp(x, z) < 500
              ? ['river']
              : hyp(x + 270, z - 290) < 185
                ? ['marsh']
                : ['sea', 'beach'];
const okWhen = (time, wea, sea) =>
  (!time || (U.night.value > 0.5 ? time == 'n' : time == 'd')) &&
  (!wea || (wea == 'r') == wet()) &&
  (!sea || sea.includes(season()));

// 何がかかるか。ヌシは、つれない回数がふえるほど出やすくなる
function drawLots(pl) {
  const all = Object.entries(FISH).filter(([, f]) => f[1].split(' ').some((p) => pl.includes(p)) && okWhen(f[2], f[3], f[4])),
    leg = all.find(([k]) => isLeg(k)),
    r = Math.random();
  if (S.fc >= 3) {
    if (leg && r < Math.min(0.25, 0.025 + S.fn * 0.007) * (skill('fish') ? 1.7 : 1)) return leg[0];
    if (r > 0.92) return 'box';
    if (r > 0.88) return 'boot';
  }
  const L = all.filter(([k]) => !isLeg(k));
  let sum = 0;
  const W = L.map(([k, f]) => (sum += [0, 10, 6, 3, 1.4][f[5]] * (S.book[k] ? 1 : 1.7))),
    q = Math.random() * sum;
  return L[W.findIndex((x) => q < x)][0];
}
// 魚ごとの性質: 大きさから、重さ・引きの長さ・帯のはばを決める
function hookOf(k, u, gi) {
  const F = FISH[k],
    leg = isLeg(k),
    g = F ? (gi ?? (u == null ? giantRoll() : 0)) : 0;
  u ??= Math.pow(Math.random(), 1.45);
  let cm = { box: 70, gbox: 170, junk: 60 }[k] || 26;
  if (F) {
    const lo = F[6][0] * 0.6,
      hi = F[6][1] * 1.15,
      q = Math.random();
    cm = +(
      g ? F[6][1] * (leg ? [0, 1.35 + q * 0.35, 1.9 + q * 0.6][g] : [0, 1.7 + q * 1.3, 4 + q * 3][g]) : lo + (hi - lo) * u
    ).toFixed(1);
    if (g) u = g + 0.5;
  }
  const w = F ? clamp(Math.log(cm / 5) / Math.log(60) + g * 0.18) : { box: 0.75, gbox: 1, junk: 0.5 }[k] || 0.1;
  return {
    k,
    u,
    cm,
    w,
    leg,
    dif: F ? F[5] : 1,
    kind: F ? F[9] : k,
    g,
    len: TANK_LEN(cm),
    wl: Math.min(TANK_LEN(cm), 6), // 水の中の かげ（岸に のりあげない長さまで）
    // 引きあいの せいげん時間（びょう）。大きい魚ほど長い
    lim: Math.round((lerp(15, 30, w) + (leg ? 10 : 0) + g * 7) * (skill('fish') ? 1.25 : 1)),
    band: F ? 0.19 - w * 0.032 - Math.min(F[5], 4) * 0.005 : 0.19,
    gain: lerp(0.42, 0.19, w) * (leg ? 0.85 : 1),
    loss: lerp(0.12, 0.155, w),
    wild: leg ? 1 : F ? clamp(w * 0.75 + (F[5] - 1) * 0.12 + Math.min(u, 1) * 0.15) : 0,
    jumps: leg || g == 2 ? [0.35, 0.6, 0.82] : g ? [0.45, 0.75] : F && w > 0.55 ? [0.6] : F && u > 0.8 ? [0.55] : [],
  };
}
const itemGeo = (k) =>
  FISH[k]
    ? fishGeo(k)
    : LUITEM[k]
      ? LUITEM[k]()
      : k == 'box'
        ? [
            part(box(1.1, 0.5, 0.75), { c: '#8a5a34', t: '#b9834f', p: [0, 0, 0] }),
            part(new T.CylinderGeometry(0.375, 0.375, 1.1, 18, 1, false, 0, Math.PI), {
              c: '#9a6a3f',
              p: [0, 0.25, 0],
              r: [0, 0, Math.PI / 2],
            }),
            ...[-0.42, 0, 0.42].map((x) => part(box(0.1, 0.56, 0.79), { c: '#ffd34d', p: [x, 0, 0] })),
            part(box(0.2, 0.22, 0.1), { c: '#ffe99a', k: 1.3, p: [0, 0.16, 0.4] }),
          ]
        : [
            part(new T.CapsuleGeometry(0.17, 0.42, 5, 12), { c: '#5f7f4a', t: '#86ab68', p: [0, 0.2, 0] }),
            part(new T.CapsuleGeometry(0.15, 0.32, 5, 12), { c: '#5f7f4a', p: [0, -0.1, 0.16], r: [Math.PI / 2, 0, 0] }),
            part(tor(0.17, 0.045, 8, 20), { c: '#cfe0a8', p: [0, 0.46, 0], r: [Math.PI / 2, 0, 0] }),
            part(box(0.3, 0.06, 0.66), { c: '#3d4f30', p: [0, -0.26, 0.12] }),
          ];
// 長さが len になるように、形の大きさをそろえる
function sized(k, len) {
  const g = merge(itemGeo(k));
  g.computeBoundingBox();
  const b = g.boundingBox,
    s = len / Math.max(b.max.z - b.min.z, FISH[k] ? 0 : b.max.x - b.min.x);
  g.translate(0, -(b.max.y + b.min.y) / 2, -(b.max.z + b.min.z) / 2).scale(s, s, s);
  return g;
}
const fmsg = (t, c = '') => {
  const e = $('#fmsg');
  if (e.textContent != t) e.textContent = t;
  e.className = c;
};
// 伝説の 大うぱだけの、とびきりの 手ごわさ（帯は半分、あばれっぱなし、何度も 大ジャンプ）
const ULT = { lim: 75, band: 0.118, gain: 0.16, loss: 0.11, wild: 1, jumps: [0.42, 0.58, 0.72, 0.84, 0.93] };
function castRod(e, pick, u, gi) {
  const w = waterAhead();
  if (!w) return;
  mountOff(1);
  const pl = fishPlaces(...w),
    small = inTT(), // 部屋の中: ふつうの エサで、大きさも ほどほど
    lu = pick || small ? null : lureDraw(pl),
    h = hookOf(lu?.k || pick || drawLots(pl), lu ? lu.u : u, lu ? lu.gi : small ? 0 : gi),
    n = (Math.random() * (h.leg ? 3.4 : 2.6)) | 0, // つつくだけで、まだかかっていない回数
    t0 = 1.6 + Math.random() * 1.6;
  P.fish = {
    ...h,
    lim: h.lim + (lu?.big ? 12 : 0),
    ...(h.k == 'u_last' ? ULT : {}),
    ult: h.k == 'u_last',
    ...(small ? { sm: 1, wl: Math.min(h.wl, 1.7) } : {}),
    lu: !pick && !small && S.lure.on && luLeft(S.lure.on) && lu?.k != 'u_king' ? S.lure.on : '',
    mul: lu?.mul,
    pull: lu?.pull,
    hint: lu?.hint,
    x: w[0],
    z: w[1],
    wy: w[2] || 0, // 水面の高さ
    st: 'wait',
    t: 0,
    nib: Array.from({ length: n }, (_, i) => t0 + i * (0.8 + Math.random() * 0.7)),
    hit: t0 + n * 1.2 + 0.7 + Math.random() * 1.4,
    p: 0.36,
    rl: 0, // 引きあっている時間
    b: 0.3,
    v: 0,
    f: 0.5,
    tg: 0.5,
    s: Math.random() * 9,
    a: Math.random() * TAU,
    dip: 0,
    mood: 'calm',
    mt: 2.2 + Math.random() * 1.5,
  };
  shade.geometry.dispose();
  shade.geometry = sized(h.k, P.fish.wl);
  shade.scale.set(1, 0.02, 1);
  shade.material.opacity = 0;
  rod.visible = bob.visible = line.visible = shade.visible = true;
  P.vel.set(0, 0, 0);
  const el = $('#fish');
  el.hidden = false;
  el.dataset.st = 'wait';
  $('#hud').classList.add('busy');
  $('#fishb').textContent = 'まつ…';
  $('#ff').style.setProperty('--s', 0.8 + h.w * 0.9);
  $('#ff').classList.toggle('leg', h.leg);
  fmsg('');
  Snd.play('splash');
  puff(V3(w[0], w[2] || 0, w[1]), 8, ['#fff'], { s: 1.5, vy: 2.5, g: 8 });
}
function endFish() {
  const f = P.fish;
  if (f?.m) {
    scene.remove(f.m);
    f.m.geometry.dispose();
  }
  if (f?.st == 'land') {
    if (f.len > 5) (Cam.pitch = f.pit), (Cam.d = 9);
    hero.pose = null;
    poseReset();
    P.dance = 0;
  }
  P.fish = null;
  P.pull = false;
  rod.visible = bob.visible = line.visible = shade.visible = false;
  $('#fish').hidden = $('#fcard').hidden = true;
  $('#hud').classList.remove('busy');
}
function lose(t) {
  toast(t);
  Snd.play('no');
  puff(V3(P.fish.x, P.fish.wy, P.fish.z), 14, ['#fff', '#bdf3ff'], { s: 3, vy: 3, g: 8 });
  endFish();
}
function fishPress() {
  const f = P.fish;
  if (!f) return;
  if (f.st == 'land') return void (f.card && closeCard());
  if (f.st == 'wait') lose('はやすぎた！ 魚がにげちゃった');
  else if (f.st == 'bite') {
    if (f.pull) return luUse(f.lu), endFish(), luDive();
    f.st = 'reel';
    $('#fish').dataset.st = 'reel';
    $('#fishb').textContent = 'ひく';
    if (f.t < 0.38) {
      f.p = 0.5;
      say2(f, 'ばっちり！', 'good');
    } else say2(f, f.leg ? 'ヌシだ！！' : f.g ? 'なんだ この 重さは！！' : f.w > 0.6 ? 'おもい！' : 'かかった！', '');
    Snd.play('dbl');
  }
}
const say2 = (f, t, c) => {
  fmsg(t, c);
  f.say = 1.1;
};
// 種類ごとの泳ぎかた: ゲージの中で魚がめざす位置（0..1）
function swimTo(f, t) {
  const s = f.s,
    q = t * lerp(1.25, 0.8, f.w);
  // はじまりの 大うぱ: 大きく ゆれながら、こきざみに むきを かえる
  if (f.ult) return 0.5 + Math.sin(t * 1.5 + s) * 0.3 + Math.sin(t * 3.4 + s * 2) * 0.1 + Math.sin(t * 0.53) * 0.06;
  switch (f.kind) {
    case 'slim':
      return 0.5 + Math.sin(q * 2.1 + s) * 0.3 + Math.sin(q * 3.7 + s) * 0.08; // すばやく往復
    case 'long':
      return 0.5 + Math.sin(q * 1.1 + s) * 0.2 + Math.sin(q * 3.1 + s * 2) * 0.16; // にょろにょろ
    case 'disc':
      return 0.5 + (Math.abs(((((q * 0.55 + s) % 2) + 2) % 2) - 1) - 0.5) * 0.66; // ジグザグ
    case 'ball':
      return 0.2 + rng(Math.floor(q * 0.85 + s) * 7 + 3)() * 0.6; // 止まっては、ぴょん
    case 'fancy':
      return 0.5 + Math.sin(q * 0.9 + s) * 0.3 * (rng(Math.floor(q * 0.6) * 5 + 1)() < 0.3 ? -1 : 1); // きまぐれ
    case 'cat':
      return 0.32 + Math.sin(q * 0.8 + s) * 0.18 + Math.sin(q * 0.31) * 0.12; // 底でふんばる
    case 'squid':
      return 0.28 + Math.pow(Math.abs(Math.sin(q * 1.3 + s)), 6) * 0.5; // とつぜん、ぴゅっ
    case 'ray':
      return 0.5 + Math.sin(q * 0.75 + s) * 0.36; // 大きくゆったり
    case 'box':
      return 0.24 + Math.sin(q * 0.5 + s) * 0.05; // ずっしり重い
    case 'boot':
      return 0.45 + Math.sin(q * 0.6 + s) * 0.06;
  }
  return 0.5 + Math.sin(q * 1.25 + s) * 0.27 + Math.sin(q * 2.3 + s) * 0.07;
}
function stepFish(dt, t) {
  const f = P.fish;
  if (!f) return;
  if (f.st == 'land') return stepLand(f, dt, t);
  const held = K.Space || K.KeyE || P.pull;
  f.t += dt;
  f.dip = lerp(f.dip, 0, 1 - Math.exp(-dt * 7));
  if (f.say > 0 && (f.say -= dt) <= 0) fmsg('');
  const hx = P.pos.x - f.x,
    hz = P.pos.z - f.z,
    hd = hyp(hx, hz) || 1;
  let bx = f.x,
    bz = f.z,
    sx,
    sz,
    sy;
  if (f.st == 'wait') {
    // かげが、うきのまわりをまわりながら近づく
    const near = clamp(f.t / (f.nib[0] ?? f.hit)),
      r = lerp(f.sm ? 1.25 : 3.4, 0.45 + f.wl * 0.5, near * near) + Math.sin(t * 1.7) * 0.15;
    f.a += dt * lerp(1.1, 0.45, f.w);
    sx = f.x + Math.cos(f.a) * r;
    sz = f.z + Math.sin(f.a) * r;
    sy = Math.atan2(f.x - sx, f.z - sz) + (1 - near) * 1.3;
    if (f.t > 0.8 && !f.told) {
      f.told = 1;
      const T_ = f.hint
        ? f.hint
        : f.leg
          ? 'ヌシの けはいがする……！'
          : f.g
            ? f.g > 1
              ? '……！？ とほうもない かげが……！！'
              : 'み、みたことのない 大きさの かげ……！'
            : f.k == 'box'
              ? 'なにか 光っている……？'
              : ['ちいさな かげ', 'ふつうの かげ', '大きな かげ！', 'とても大きな かげ！！'][
                  f.cm < 20 ? 0 : f.cm < 50 ? 1 : f.cm < 120 ? 2 : 3
                ];
      fmsg(T_, f.leg || f.g || f.hint ? 'leg' : '');
      if (f.leg || f.g) Snd.note(98, 0, 1.2, 0.12, 'triangle', 73);
    }
    if (f.nib.length && f.t > f.nib[0]) {
      f.nib.shift();
      f.dip = 0.1;
      Snd.note(900, 0, 0.05, 0.05);
      puff(V3(f.x, f.wy, f.z), 3, ['#fff'], { s: 0.8, vy: 1.4, g: 8 });
      if (!f.tip) say2(f, 'つんつん… まだだよ', ''), (f.tip = 1);
    }
    if (f.t > f.hit) {
      f.st = 'bite';
      f.t = 0;
      $('#fish').dataset.st = 'bite';
      $('#fishb').textContent = 'いま！';
      fmsg('いま！', 'good');
      Snd.play('got');
      puff(V3(f.x, f.wy, f.z), 12 + f.w * 26, ['#fff', '#bdf3ff'], { s: 2 + f.w * 2, vy: 3 + f.w * 2, g: 8 });
    }
  } else if (f.st == 'bite') {
    f.dip = 0.24 + f.w * 0.12;
    sx = f.x;
    sz = f.z;
    sy = shade.rotation.y;
    if (f.t > (f.ult ? 0.75 : f.leg ? 0.95 : 1.2)) return lose('にげられちゃった……');
  } else {
    // 引きあい。大きい魚ほど、あばれて、長くねばる。時間をかけすぎると、はりが はずれて にげる
    f.rl += dt;
    const left = 1 - f.rl / f.lim;
    $('#fleft i').style.width = clamp(left) * 100 + '%';
    $('#fleft').className = left < 0.3 ? 'few' : '';
    if (left < 0.3 && !f.hurry) (f.hurry = 1), say2(f, 'にげられそう！ いそいで！', 'bad'), Snd.play('no');
    if (left <= 0)
      return lose(f.leg ? '時間ぎれ……。ヌシは 糸をふりきって にげてしまった！' : '時間を かけすぎて、にげられちゃった……');
    f.mt -= dt;
    if (f.mt <= 0)
      if (f.mood == 'calm' && Math.random() < f.wild) {
        f.mood = 'warn';
        f.mt = f.ult ? 0.5 : 0.55;
        say2(f, 'あばれるぞ！', 'bad');
        Snd.note(220, 0, 0.12, 0.1, 'square');
      } else if (f.mood == 'warn') {
        f.mood = 'rush';
        f.mt = f.ult ? 1.9 : 0.9 + f.w * 0.7;
        f.rt = f.f > 0.5 ? 0.12 : 0.88; // はんたいの端へ走る
      } else if (f.mood == 'rush') {
        f.mood = 'tired';
        f.mt = f.ult ? 1.2 : 1.3;
        say2(f, 'つかれてる！ チャンス！', 'good');
      } else {
        f.mood = 'calm';
        f.mt = f.ult ? 1.5 + Math.random() : lerp(3.6, 1.7, f.wild) + Math.random() * 1.4;
      }
    const rush = f.mood == 'rush',
      tired = f.mood == 'tired';
    f.tg = rush
      ? (f.ult && f.mt < 1.15 ? 1 - f.rt : f.rt) + Math.sin(t * 17) * 0.05
      : tired
        ? lerp(f.tg, 0.5, dt * 2)
        : swimTo(f, t);
    f.f = clamp(lerp(f.f, f.tg, 1 - Math.exp(-dt * (rush ? 3.4 : f.kind == 'ball' ? 9 : 6))), 0.04, 0.96);
    f.v += (held ? 2.5 : -2.1) * dt;
    f.v *= 1 - dt * 2.2;
    f.b = clamp(f.b + f.v * dt, 0, 1);
    if (f.b <= 0 || f.b >= 1) f.v = 0;
    const off = Math.abs(f.b - f.f),
      on = off < f.band,
      just = off < f.band * 0.35;
    f.p += dt * (on ? f.gain * (tired ? 1.7 : just ? 1.2 : 1) : -f.loss * (rush ? 0.8 : 1));
    if (f.jumps.length && f.p > f.jumps[0]) {
      // 水の上へ大ジャンプ。すこし糸を持っていかれる
      f.jumps.shift();
      f.p -= f.ult ? 0.12 : f.leg ? 0.1 : 0.05;
      f.jt = 0.9;
      f.m ??= new T.Mesh(sized(f.k, f.len), propMat);
      f.m.castShadow = true;
      scene.add(f.m);
      say2(f, 'はねた！！', 'bad');
      Snd.play('splash');
      puff(V3(f.x, f.wy, f.z), 40, ['#fff', '#bdf3ff'], { s: 5, vy: 6, g: 9, r: 1.4 });
    }
    const w = f.band,
      g = $('#gauge');
    $('#fz').style.cssText = `bottom:${(f.b - w) * 100}%;height:${w * 200}%`;
    $('#fz').className = on ? (just ? 'just' : 'on') : '';
    $('#ff').style.bottom = f.f * 100 + '%';
    $('#fp').style.height = clamp(f.p) * 100 + '%';
    g.className = f.mood == 'warn' || rush ? 'wild' : tired ? 'tired' : '';
    // うきと、かげは、引きよせるほど近づく
    const q = clamp(f.p) * 0.82 - (rush ? 0.14 : 0),
      k = (hd - 1.9) / hd,
      sw = (f.f - 0.5) * (1.2 + f.w * 2.2);
    bx = f.x + hx * q * k + (-hz / hd) * sw;
    bz = f.z + hz * q * k + (hx / hd) * sw;
    f.bx = lerp(f.bx ?? f.x, bx, 1 - Math.exp(-dt * 6));
    f.bz = lerp(f.bz ?? f.z, bz, 1 - Math.exp(-dt * 6));
    bx = f.bx;
    bz = f.bz;
    sy = Math.atan2(-hx, -hz) + Math.sin(t * (rush ? 16 : 7)) * 0.35;
    sx = bx + Math.sin(sy) * f.wl * 0.45;
    sz = bz + Math.cos(sy) * f.wl * 0.45;
    f.dip = 0.1 + Math.sin(t * 14) * 0.08;
    if (Math.random() < 0.25 + f.w * 0.5 + (rush ? 0.5 : 0))
      puff(V3(bx, f.wy, bz), (1 + f.w * 3) | 0, ['#fff'], { s: 1.5 + f.w * 2, vy: 2 + f.w * 2, g: 8 });
    if (f.w > 0.6 && rush) Cam.at.y += Math.sin(t * 40) * 0.012 * f.w;
    if (f.jt > 0) {
      f.jt -= dt;
      const j = 1 - f.jt / 0.9;
      f.m.position.set(sx, f.wy + Math.sin(j * Math.PI) * (0.9 + f.wl * 0.7) - 0.2, sz);
      f.m.rotation.set(lerp(-1, 1, j), sy, Math.sin(t * 20) * 0.2);
      f.m.scale.setScalar(f.wl / f.len);
      f.m.visible = f.jt > 0;
      if (f.jt <= 0) puff(V3(sx, f.wy, sz), 40, ['#fff', '#bdf3ff'], { s: 5, vy: 5, g: 9, r: 1.4 }), Snd.play('splash');
    }
    if (f.p <= 0) return lose(f.leg ? 'ヌシは にげてしまった……。でも、まだどこかにいる！' : 'にげられちゃった……');
    if (f.p >= 1) return land(f);
  }
  shade.position.set(sx, f.wy + 0.03, sz);
  shade.rotation.y = sy;
  shade.material.opacity = lerp(shade.material.opacity, f.jt > 0 ? 0 : f.leg ? 0.62 : 0.46, 1 - Math.exp(-dt * 3));
  bob.position.set(bx, f.wy + 0.04 - f.dip + Math.sin(t * 2.4) * 0.03, bz);
  const a = V3(0, 2.15, 0);
  rod.updateWorldMatrix(true, false);
  a.applyMatrix4(rod.matrixWorld);
  const p = line.geometry.attributes.position;
  p.setXYZ(0, a.x, a.y, a.z);
  p.setXYZ(1, bob.position.x, bob.position.y, bob.position.z);
  p.needsUpdate = true;
}

// ---- つりあげた！ ----
function land(f) {
  f.st = 'land';
  f.t = 0;
  f.from = V3(f.bx ?? f.x, f.wy, f.bz ?? f.z);
  f.m ??= new T.Mesh(sized(f.k, f.len), propMat);
  f.m.castShadow = true;
  f.m.visible = true;
  f.m.rotation.order = 'YXZ';
  scene.add(f.m);
  f.m.geometry.computeBoundingBox();
  f.h = f.m.geometry.boundingBox.max.y;
  bob.visible = line.visible = shade.visible = false;
  $('#fish').hidden = true;
  Snd.play('splash');
  puff(f.from, 30 + f.w * 50, ['#fff', '#bdf3ff', '#8fe0ff'], { s: 4 + f.w * 3, vy: 6 + f.w * 3, g: 9, r: 1.6 });
  Cam.idle = 0;
  f.yaw = Cam.yaw;
  f.pit = Cam.pitch;
  Cam.zoom = 0;
  luLand(f);
  hero.pose = (t) => holdPose(f, t);
}
// 両手で頭の上にかかげる。重い魚だと、ふらふらする
function holdPose(f, t) {
  const up = sstep(0.35, 0.75, f.t),
    h = hero;
  if (up <= 0) return;
  for (const i of [0, 1]) reach(h, i, lerp(1.2, 2.45, up));
  if (f.w > 0.5) {
    h.tilt.rotation.z += Math.sin(t * 5) * 0.06 * f.w * up;
    h.tilt.position.y -= 0.05 * f.w * up;
  } else h.tilt.position.y += Math.abs(Math.sin(t * 7)) * 0.05 * up;
}
function stepLand(f, dt, t) {
  f.t += dt;
  const T0 = 0.85,
    j = clamp(f.t / T0),
    top = P.pos.y + 1.72 + f.h * (f.len > 5 ? 1 : 0.85),
    e = 1 - (1 - j) ** 2;
  // うぱは、カメラのほうへふりむく
  const d = ((f.yaw + 0.12 - P.yaw + Math.PI * 5) % TAU) - Math.PI;
  P.yaw += d * Math.min(1, dt * 6);
  // 大きな魚は、低い所から。下で もちあげている うぱも見えるように
  if (f.len > 5) Cam.pitch = lerp(Cam.pitch, f.len > 10 ? 0.05 : 0.14, Math.min(1, dt * 3));
  rod.visible = f.t < 0.4;
  const hold = f.t > T0,
    sq = hold ? Math.max(0, 1 - (f.t - T0) * 0.5) : 1;
  f.m.position.set(
    lerp(f.from.x, P.pos.x, e),
    lerp(f.from.y, top, j) + Math.sin(j * Math.PI) * (2 + Math.min(f.len, 14) * 0.5) + (hold ? Math.sin(t * 5) * 0.03 : 0),
    lerp(f.from.z, P.pos.z, e),
  );
  const flat = FISH[f.k] && f.k != 'u_king' ? Math.PI / 2 : 0;
  f.m.rotation.set(
    hold ? 0 : (1 - j) * 5,
    P.yaw + flat,
    hold ? (Math.sin(t * 22) * 0.16 * sq + Math.sin(t * 5) * 0.03) / Math.max(1, f.len / 5) : 0,
  );
  f.m.scale.setScalar(
    !hold ? lerp(f.wl / f.len, 1, e) : 1 + Math.sin(clamp((f.t - T0) * 4) * Math.PI) * (f.len > 8 ? 0.05 : 0.18),
  );
  if (f.shake > 0) {
    f.shake -= dt;
    Cam.at.y += Math.sin(t * 55) * 0.16 * f.shake;
    Cam.at.x += Math.cos(t * 47) * 0.12 * f.shake;
  }
  if (!f.hit2 && hold) {
    f.hit2 = 1;
    hero.sqv = -5 - f.w * 5;
    Snd.play('win');
    wow(f);
    puff(f.m.position, 26, ['#ffe27a', '#fff', '#ff9cc0', '#8fe6ff'], { s: 5, vy: 3, g: 3, l: 1.2 });
    if (f.leg || f.g)
      for (let i = 0; i < 3 + f.g * 2; i++)
        setTimeout(() => P.fish == f && puff(f.m.position, 40, ['#ffd84d', '#fff6c9'], { s: 9, vy: 4, g: 3, l: 1.6 }), i * 350);
  }
  if (Math.random() < dt * (f.leg ? 30 : 10))
    puff(V3(f.m.position.x, f.m.position.y - f.h, f.m.position.z), 1, f.leg ? ['#ffe27a'] : ['#cdf4ff'], {
      s: 0.8,
      vy: -0.5,
      g: f.leg ? 0 : 7,
    });
  if (f.t > 1.35 && !f.card) (f.card = 1), showCard(f);
}
// ごほうびを決めて、記録する
function prize(f) {
  S.fc++;
  kz('fish');
  S.fn = f.leg ? 0 : S.fn + 1;
  const add = (k) => {
    for (const h of S.homes) h.own[k] = (h.own[k] || 0) + 1;
  };
  if (f.k == 'boot') {
    const first = !S.homes.some((h) => 'bootpot' in h.own);
    if (first) add('bootpot');
    S.pearls += 2;
    save(1);
    return {
      lead: 'あれれ……？',
      name: 'ながぐつ',
      text: first ? 'お花をうえて「ながぐつの植木ばち」にしたよ！（おうちに1つずつ）' : 'しんじゅ +2',
    };
  }
  if (f.k == 'box') {
    const r = Math.random(),
      sea = Object.keys(FURN).filter((k) => FURN[k].sea),
      buy = Object.keys(FURN).filter((k) => !FURN[k].mine && FURN[k][1] > 0 && FURN[k][1] <= 90);
    let text;
    if (homeOpen() && r < 0.62) {
      const nw = sea.filter((k) => !S.homes.some((h) => k in h.own)),
        L = r < 0.27 ? (nw.length ? nw : sea) : buy,
        k = L[(Math.random() * L.length) | 0];
      add(k);
      S.pearls += 20;
      text = `「${FURN[k][0]}」と しんじゅ20が 入っていた！（家具は、おうちに1つずつ）`;
    } else {
      const n = r > 0.92 ? 200 : 40 + ((Math.random() * 6) | 0) * 10;
      S.pearls += n;
      text = (n == 200 ? 'きらきらの大あたり！ ' : '') + `しんじゅが ${n}こ 入っていた！`;
    }
    save(1);
    return { lead: 'たからばこを つりあげた！', name: 'しずんだ たからばこ', text };
  }
  const old = S.book[f.k] || 0,
    rk = sizeRank(f.u),
    // しんじゅ: 大きさの段階と、じっさいの長さの両方で ふえる
    base = f.leg ? 300 : f.dif * 3,
    pay = Math.round(
      f.leg
        ? base + f.cm * 0.8 + rk * 60 + [0, 300, 1000][f.g]
        : base * [1, 1.5, 2.5, 4.5, 8, 16, 40][rk] + Math.max(0, f.cm - 50) * 0.6 + [0, 80, 500][f.g],
    ),
    nw = register(f.k, f.cm);
  S.bag.sakana = Math.min(99, have('sakana') + (f.cm > 60 ? 2 : 1));
  S.pearls += pay;
  let text = `しんじゅ +${pay + (nw ? 5 : 0)}${rk > 2 || f.cm > 100 ? `（うち 大物ボーナス ${pay - base}）` : ''}`;
  if (f.leg && nw) {
    if (FURN['tr' + f.k.slice(1)]) add('tr' + f.k.slice(1));
    text += !FURN['tr' + f.k.slice(1)] ? '' : '　「' + FURN['tr' + f.k.slice(1)][0] + '」をもらった！（おうちに1つずつ）';
    if (Object.keys(LEG).every((k) => S.book[k])) giveItem('nushi');
  }
  save(1);
  return {
    lead: f.leg
      ? 'まぼろしのヌシを つりあげた！！'
      : f.g > 1
        ? 'か、怪獣みたいな 大きさだ！！！！'
        : f.g
          ? 'とんでもない 大物だ！！！'
          : nw
            ? 'あたらしい魚！ ずかんに のったよ'
            : f.cm > old
              ? 'じこさいこう記録！'
              : 'つれた！',
    name: FISH[f.k][0],
    cm: f.cm,
    old,
    rk,
    text,
  };
}
function showCard(f) {
  const g = f.get,
    e = $('#fcard');
  e.classList.toggle('leg', f.leg || f.g > 0);
  $('#fc1').textContent = g.lead;
  $('#fc2').textContent = g.name;
  $('#fc3').hidden = $('#fcv').hidden = g.cm == null;
  if (g.cm != null) {
    $('#fc3').innerHTML = `<b>${g.cm}</b> cm <span class="r${g.rk}">${SIZES[g.rk]}</span>`;
    sizeArt(f, g);
  }
  $('#fc4').textContent = g.text;
  e.hidden = false;
  $('#fcok').focus({ preventScroll: true });
  hud();
}
function closeCard() {
  const f = P.fish;
  Snd.play('ui');
  endFish();
  hud();
  if (f) luEvent(f);
  canvas.focus({ preventScroll: true });
}
// ものさしの上に、実際の比率で魚とうぱ（小さい魚なら、しんじゅ）をならべる
let sideR;
function sizeArt(f, r) {
  if (!thumbs) openThumbs();
  const { r: R, s, h } = thumbs,
    g = f.m.geometry,
    m = new T.Mesh(g, propMat),
    b = g.boundingBox,
    L = b.max.z - b.min.z,
    H = b.max.y - b.min.y;
  sideR ??= new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
  Object.assign(sideR, { left: -L / 2, right: L / 2, top: H / 2, bottom: -H / 2 });
  sideR.updateProjectionMatrix();
  sideR.position.set(12, (b.max.y + b.min.y) / 2, (b.max.z + b.min.z) / 2);
  sideR.lookAt(0, sideR.position.y, sideR.position.z);
  const W = 420,
    hh = Math.max(2, Math.round((W * H) / L));
  h.g.visible = false;
  s.add(m);
  R.setSize(W, hh);
  R.render(s, sideR);
  const c = $('#fcv'),
    x = c.getContext('2d'),
    CW = c.width,
    CH = c.height,
    base = CH - 46,
    upa = r.cm >= 22, // くらべる相手
    ref = upa ? 60 : 2,
    aspect = H / L,
    old = r.old < r.cm * 2.5 ? r.old : 0, // 前の記録が けたちがいなら、線は出さない
    span = Math.max(r.cm, old, 8) + (upa ? 60 : 4),
    k = Math.min((CW - 50) / span, (base - 14) / Math.max(r.cm * aspect, upa ? 60 : 2)),
    fw = r.cm * k,
    x0 = 24;
  x.clearRect(0, 0, CW, CH);
  x.fillStyle = '#cdeef5';
  x.fillRect(0, 0, CW, base);
  x.fillStyle = '#ffe9a8';
  x.fillRect(0, base, CW, CH - base);
  x.drawImage(R.domElement, 0, 0, W, hh, x0, base - fw * aspect - 6, fw, fw * aspect);
  R.setSize(160, 160);
  s.remove(m);
  h.g.visible = true;
  // 目もり
  const step = [1, 2, 5, 10, 20, 50, 100, 200].find((v) => (CW - 50) / k / v <= 11) || 200;
  x.fillStyle = x.strokeStyle = '#5a4326';
  x.font = '700 18px "Zen Maru Gothic",sans-serif';
  x.textAlign = 'center';
  x.lineWidth = 2;
  for (let v = 0; x0 + v * k < CW - 6; v += step) {
    x.fillRect(x0 + v * k - 1, base, 2, 14);
    x.fillText(v, x0 + v * k, base + 33);
  }
  // くらべる相手
  const cx = CW - 14 - (ref * k) / 2;
  x.fillStyle = '#ff8fa8';
  if (upa) {
    const u = 60 * k,
      by = base;
    x.beginPath();
    x.ellipse(cx, by - u * 0.22, u * 0.2, u * 0.24, 0, 0, TAU);
    x.ellipse(cx, by - u * 0.62, u * 0.36, u * 0.27, 0, 0, TAU);
    x.fill();
    for (const s of [-1, 1])
      for (const a of [-0.5, 0, 0.5])
        x.beginPath(), x.ellipse(cx + s * u * 0.42, by - u * (0.66 + a * 0.3), u * 0.14, u * 0.045, -s * a, 0, TAU), x.fill();
    x.fillStyle = '#4a1a2b';
    for (const s of [-1, 1]) x.beginPath(), x.arc(cx + s * u * 0.17, by - u * 0.62, u * 0.04, 0, TAU), x.fill();
  } else {
    x.beginPath();
    x.arc(cx, base - k, k, 0, TAU);
    x.fill();
  }
  x.fillStyle = '#0b4f5c';
  x.fillText(upa ? 'うぱ' : 'しんじゅ', Math.min(cx, CW - 40), upa ? Math.max(20, base - 60 * k - 6) : base - 2 * k - 8);
  if (old && Math.abs(old - r.cm) > 0.05) {
    x.strokeStyle = '#0b4f5c';
    x.setLineDash([6, 5]);
    x.beginPath();
    x.moveTo(x0 + old * k, 26);
    x.lineTo(x0 + old * k, base);
    x.stroke();
    x.setLineDash([]);
    x.fillText('これまで', clamp(x0 + old * k, 44, CW - 44), 20);
  }
}
// ずかんの ごほうび。あそびはじめにも よぶ（数えかたを なおした版で、そろっている人へ わたす）
const bookGift = () => {
  for (; S.bookN < BOOKGOAL.length && bookCount() >= BOOKGOAL[S.bookN][0]; S.bookN++) giveItem(BOOKGOAL[S.bookN][1]);
};
function register(k, v) {
  const n = !S.book[k];
  S.book[k] = Math.max(S.book[k] || 0, v);
  if (n) {
    S.pearls += 5;
    bookGift();
  }
  save(1);
  hud();
  return n;
}
