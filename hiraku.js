'use strict';
// ゆめびらき: ユメルに のって 島を ころがり、くっつけたものを まぜて 夢を ひらく。
// 歩く・とぶ・ぶつかるは 本編の しくみ（stepPlayer）の まま。ここでは「玉」と「夢」だけを うけもつ
const YB = 0.62; // はじめの 毛玉の 半径
MOUNTS.x_yume = {
  sp: 13,
  w: 12,
  j: 1.65,
  roll: 1,
  s: 1,
  at: [1.6, 0],
  b: 'ゆめびらき',
  d: 'ころがって 島の ものを くっつけ、「ゆめびらき」で まわりを 夢の けしきに かえる',
};
// しゅるい: [id, なまえ, いろ]
const YKIND = [
    ['hana', '花', '#ff7aa8'],
    ['iki', '生きもの', '#c08a5a'],
    ['sakana', '魚', '#3fa8e0'],
    ['machi', '町', '#e07a2a'],
    ['tabe', '食べもの', '#e0506a'],
    ['yuki', '雪', '#7a9af0'],
  ],
  YBE = ['ねむる うさぎ', 'ねむる たぬき', 'ねむる ペンギン'];
const YCAT = {};
for (const [k, L] of Object.entries({
  hana: 'さくらの はなびら,チューリップ,ひまわり,かざぐるま',
  iki: 'ねむる うさぎ,ねむる たぬき,ねむる ペンギン,しろくま',
  sakana: 'かいがら,ヒトデ,さかな,カニ,タツノオトシゴ,ウミガメ,タコ,さんご,クラゲ,しんじゅ',
  machi: 'クレヨン,ほん,ゆのみ,ちょうちん,たいこ,おもちゃ つみき,ベンチ,おもちゃの くるま,やたい,つぼ,まり',
  tabe: 'みかん,りんごあめ,三色だんご,さくらもち,おべんとう,わたあめ,きゅうす,きのこ',
  yuki: 'ゆきだま,てぶくろ,こおり,ゆきだるま,プレゼント,そり,すず',
}))
  for (const n of L.split(',')) YCAT[n] = k;
// その土地に ころがっているもの。[小さい, 中くらい, 大きい]
const YLAND = {
  meadow: [
    ['チューリップ', 'さくらの はなびら', 'チューリップ', '三色だんご'],
    ['チューリップ', 'ひまわり', 'ねむる うさぎ', 'かざぐるま'],
    ['ひまわり', 'ねむる うさぎ', 'ねむる たぬき'],
  ],
  village: [
    ['ほん', 'ゆのみ', 'みかん', 'クレヨン', 'りんごあめ'],
    ['ちょうちん', 'おべんとう', 'たいこ', 'まり', 'きゅうす'],
    ['ベンチ', 'おもちゃの くるま', 'たいこ', 'わたあめ'],
  ],
  forest: [
    ['きのこ', 'みかん', 'ねむる うさぎ'],
    ['きのこ', 'ねむる たぬき', 'ねむる うさぎ', 'つぼ'],
    ['ねむる たぬき', 'きのこ'],
  ],
  snow: [
    ['ゆきだま', 'てぶくろ', 'ゆきだま'],
    ['ゆきだるま', 'プレゼント', 'こおり', 'ねむる ペンギン', 'すず'],
    ['ゆきだるま', 'しろくま', 'そり'],
  ],
  beach: [
    ['かいがら', 'ヒトデ', 'しんじゅ'],
    ['カニ', 'ヒトデ', 'まり', 'かいがら'],
    ['ウミガメ', 'さんご', 'タコ'],
  ],
  sea: [
    ['さかな', 'まり'],
    ['さかな', 'タツノオトシゴ', 'クラゲ'],
    ['ウミガメ', 'クラゲ'],
  ],
  desert: [
    ['つぼ', 'かいがら', 'さくらもち'],
    ['つぼ', 'わたあめ', 'たいこ', 'まり'],
    ['つぼ', 'やたい'],
  ],
  marsh: [
    ['きのこ', 'チューリップ', 'ゆのみ'],
    ['きのこ', 'ちょうちん', 'ねむる たぬき'],
    ['ちょうちん', 'ねむる たぬき'],
  ],
  jungle: [
    ['みかん', 'チューリップ', 'かいがら'],
    ['ひまわり', 'みかん', 'カニ', 'ねむる たぬき'],
    ['ひまわり', 'わたあめ'],
  ],
  volcano: [
    ['みかん', 'つぼ'],
    ['つぼ', 'たいこ', 'ちょうちん'],
    ['たいこ', 'おもちゃの くるま'],
  ],
  icev: [
    ['ゆきだま', 'しんじゅ'],
    ['こおり', 'ゆきだるま', 'ねむる ペンギン'],
    ['しろくま', 'こおり'],
  ],
};
YLAND.lake = YLAND.sea;
YLAND.city = YLAND.sea;
YLAND.home = YLAND.village;
// 島に もともと はえているもの。[なまえ, 半径, 高さ, しゅるい]（大きさ 1 のとき）
const YPROP = {
  sakura: ['さくらの木', 1.75, 5.6, 'hana'],
  oak: ['みどりの木', 1.75, 5.6, 'hana'],
  aut: ['もみじの木', 1.75, 5.6, 'hana'],
  pine: ['森の木', 1.45, 7, 'iki'],
  snowpine: ['雪の木', 1.45, 7, 'yuki'],
  palm: ['やしの木', 1.5, 5.4, 'sakana'],
  bush: ['しげみ', 0.72, 1.1, 'hana'],
  pbush: ['花の しげみ', 0.72, 1.1, 'hana'],
  fern: ['しだ', 0.8, 1, 'iki'],
  mush: ['大きな きのこ', 0.8, 1.9, 'tabe'],
  glow: ['ひかる きのこ', 0.7, 1.9, 'tabe'],
  glow2: ['むらさきの きのこ', 0.7, 1.9, 'tabe'],
  rock: ['いわ', 1, 1, ''],
  drock: ['さばくの いわ', 1, 1, ''],
  basalt: ['ようがんの いわ', 0.9, 1.6, ''],
  cactus: ['サボテン', 0.7, 2.8, 'tabe'],
  icecry: ['こおりの はしら', 0.8, 1.7, 'yuki'],
  lily: ['すいれんの葉', 0.6, 0.3, 'hana'],
  reed: ['あし', 0.4, 1.5, 'sakana'],
};
const yPick = (L) => L[(Math.random() * L.length) | 0];
let RL = null, // ころがっている 玉
  YD = null, // ひらいている 夢
  yT = null; // しゅるいごとの 形
const rolling = () => P.mt?.k == 'x_yume';
// ---- 形 ---- おなじ ものは まとめて 描く。w: 近く、l: 遠く、s: くっついたもの
function yType(n) {
  yT ||= new Map();
  let y = yT.get(n);
  if (y) return y;
  let g, lo, m, h;
  if (YPROP[n]) {
    const s = sectors.find((q) => q.t == n);
    if (!s) return null;
    g = s.full;
    lo = s.lite || s.full;
    m = s.im.material;
    h = YPROP[n][2];
  } else {
    const L = Yume.types.filter((q) => q.n == n);
    y = { v: L.map((q) => yMk(q.im.geometry, q.lo.geometry, q.n == 'ゆめの ちょうちん' ? yGlow : Moko().mat, q.h)), n };
    yT.set(n, y);
    return y;
  }
  y = { v: [yMk(g, lo, m, h)], n };
  yT.set(n, y);
  return y;
}
const yGlow = new T.MeshBasicMaterial({ vertexColors: true });
function yMk(g, lo, m, h) {
  const mk = (geo, sh) => {
    const q = new T.InstancedMesh(geo, m, 220);
    q.frustumCulled = false;
    q.castShadow = sh;
    q.receiveShadow = true;
    q.count = 0;
    q.visible = false;
    scene.add(q);
    return q;
  };
  return { g, lo, m, h, w: mk(g, true), l: mk(lo, false), i: 0, j: 0 };
}
// ---- 玉 ----
const YN = 240,
  yDir = range(YN).map((i) => {
    const y = 1 - ((i + 0.5) / YN) * 2,
      q = Math.sqrt(1 - y * y),
      a = i * 2.39996;
    return V3(Math.cos(a) * q, y, Math.sin(a) * q);
  }),
  _y1 = V3(),
  _y2 = V3(),
  _yq = new T.Quaternion(),
  _yk = new T.Quaternion(),
  _ym = new T.Matrix4(),
  _ye = new T.Euler();
function rollModel(ride) {
  yumeInit();
  const X = Moko(),
    q = new T.Group(),
    roll = new T.Group(),
    wool = new T.Mesh(X.woolOf(0).geometry, X.matF),
    h = X.headOf(0);
  wool.scale.setScalar(YB * 1.04);
  wool.castShadow = true;
  roll.add(wool);
  q.add(roll, h.me);
  // 見せるだけの ときは、くっつける しくみや 上の 表示を 動かさない
  if (!ride) {
    for (const c of [roll, h.me]) c.position.y += YB * 0.95; // 地面に うまらないように
    return { q, w: [], f: 'yume', por: null, hands: null };
  }
  RL = {
    q,
    roll,
    wool,
    ...h,
    r: YB,
    vr: YB,
    top: YB,
    up: 0,
    sq: 0,
    sv: 0,
    HB: new Float32Array(YN).fill(YB),
    st: new Map(),
    items: [],
    ch: new Map(),
    px: P.pos.x,
    pz: P.pos.z,
    mix: {},
    got: [],
    n: 0,
    scan: 0,
    pr: [],
  };
  yHud(1);
  return { q, w: [], f: 'yume', por: null, hands: null };
}
const yReach = (n, w) => {
  let s = 0,
    k = 0,
    m = -2,
    f = 0;
  for (let i = 0; i < YN; i++) {
    const d = yDir[i].dot(n);
    if (d > m) (m = d), (f = RL.HB[i]);
    if (d > w) (s += RL.HB[i]), k++;
  }
  return k ? s / k : f;
};
const yIn = (x, y, z) => _y1.set(x, y, z).applyQuaternion(_yq.copy(RL.roll.quaternion).invert());
const yLim = () => RL.r * 0.66;
// くっつける
function yStick(e, far) {
  const c = V3(P.pos.x, P.pos.y + RL.r + RL.up, P.pos.z),
    n = V3(e.x - c.x, e.y + e.h * 0.5 - c.y, e.z - c.z);
  if (far || n.lengthSq() < 0.01) n.set(Math.random() - 0.5, Math.random() - 0.2, Math.random() - 0.5);
  n.normalize();
  const l = yIn(n.x, n.y, n.z).clone(),
    d = yReach(l, Math.cos(Math.min(1, (e.a * 0.8) / RL.r))) + e.a * 0.3,
    v = e.ty.v[e.v % e.ty.v.length];
  let s = RL.st.get(v);
  if (!s) {
    const m = new T.InstancedMesh(v.lo, v.m, 46);
    m.count = 0;
    m.frustumCulled = false;
    m.castShadow = true;
    RL.roll.add(m);
    RL.st.set(v, (s = { m, L: [] }));
  }
  _y2.set(n.x * d, n.y * d - e.h * 0.5, n.z * d);
  _ym.compose(_y2, _yk.setFromEuler(_ye.set(0, e.r, 0)), V3(e.s, e.s, e.s));
  _ym.premultiply(new T.Matrix4().makeRotationFromQuaternion(_yq.copy(RL.roll.quaternion).invert()));
  let k = s.L.length;
  if (k >= 46) {
    k = 0;
    for (let i = 1; i < 46; i++) if (s.L[i] < s.L[k]) k = i;
  }
  s.L[k] = d + e.a * 0.8;
  s.m.setMatrixAt(k, _ym);
  s.m.count = s.L.length;
  s.m.instanceMatrix.needsUpdate = true;
  let V = 0;
  for (let i = 0; i < YN; i++) {
    const q = yDir[i].dot(l),
      z = d * d * (1 - q * q);
    if (q > 0 && z < e.a * e.a * 0.8) RL.HB[i] = Math.max(RL.HB[i], d * q + Math.sqrt(e.a * e.a * 0.8 - z));
    V += RL.HB[i] ** 3;
  }
  RL.r = Math.min(3.6, Math.max(RL.r, Math.cbrt(V / YN)));
  RL.sv += clamp(e.a / RL.r, 0, 1) * 2.4;
  RL.n++;
  e.on = 0;
  if (e.p) yHide(e.p, 1);
  RL.got.push(e);
  const cat = e.p ? YPROP[e.ty.n][3] : YCAT[e.ty.n];
  if (cat) RL.mix[cat] = (RL.mix[cat] || 0) + clamp(e.a / RL.r, 0.1, 0.6);
  const now = performance.now();
  RL.k = now - (RL.kt || 0) > 1100 ? 0 : Math.min((RL.k || 0) + 1, 14);
  RL.kt = now;
  Snd.note(392 * 2 ** (([0, 2, 4, 7, 9][RL.k % 5] + 12 * ((RL.k / 5) | 0)) / 12), 0, 0.16, 0.12, 'triangle');
  puff(V3(e.x, e.y + e.a, e.z), (4 + (e.a / RL.r) * 8) | 0, ['#ffb6cb', '#fff4c0', '#c8a0f0', '#fff'], {
    s: 1.5 + e.a * 2,
    vy: 2,
  });
  if (e.a > (RL.na || 0) || !(RL.nt > 0)) (RL.nm = e.p ? YPROP[e.ty.n][0] : e.ty.n), (RL.na = e.a), (RL.nt = 1.2);
  yHud();
}
// 島に はえているものを かくす・もどす（ぶつかりも いっしょに）
function yHide(p, on) {
  if (on)
    p.s.im.getMatrixAt(p.i, (p.m ||= new T.Matrix4())),
      p.s.im.setMatrixAt(p.i, _ym.makeScale(0, 0, 0).setPosition(p.x, -500, p.z));
  else p.s.im.setMatrixAt(p.i, p.m);
  p.s.im.instanceMatrix.needsUpdate = true;
  for (const c of HASH.get(hkey(p.x, p.z)) || []) if (c.x == p.x && c.z == p.z) on ? (c.rm = -9) : delete c.rm;
}
const yProps = (s) =>
  (s.pl ||= range(s.im.count).map((i) => {
    const m = new T.Matrix4(),
      p = V3(),
      q = new T.Quaternion(),
      k = V3();
    s.im.getMatrixAt(i, m);
    m.decompose(p, q, k);
    return { s, i, x: p.x, y: p.y, z: p.z, k: k.x, r: 2 * Math.atan2(q.y, q.w) };
  }));
// まわりに あるものを あつめなおす
function yScan() {
  const { x, z } = P.pos,
    seen = new Set(RL.items.filter((e) => e.p).map((e) => e.p));
  for (const s of sectors) {
    const d = YPROP[s.t];
    if (!d || Math.abs(s.x - x) > SEC * 0.5 + 34 || Math.abs(s.z - z) > SEC * 0.5 + 34) continue;
    for (const p of yProps(s))
      if (!seen.has(p) && hyp(p.x - x, p.z - z) < 32)
        RL.items.push({
          ty: yType(s.t),
          v: 0,
          a: d[1] * p.k,
          h: d[2] * p.k,
          s: p.k,
          x: p.x,
          y: p.y,
          z: p.z,
          r: p.r,
          on: 1,
          p,
          w: 0,
          g0: 1,
        });
  }
  RL.items = RL.items.filter((e) => {
    if (e.dr || e.fl || !e.on || hyp(e.x - x, e.z - z) < (e.p ? 46 : 78)) return true;
    if (e.ck) RL.ch.delete(e.ck);
    return false;
  });
  // 土地ごとの ころがりもの
  const Q = 15,
    cx = Math.floor(x / Q),
    cz = Math.floor(z / Q);
  for (let a = -4; a <= 4; a++)
    for (let b = -4; b <= 4; b++) {
      const k = cx + a + ',' + (cz + b);
      if (RL.ch.has(k) || hyp(a, b) > 4.4) continue;
      RL.ch.set(k, 1);
      const R = rng((cx + a) * 7919 + (cz + b) * 104729 + 5);
      for (let i = 0; i < 9; i++) {
        const X = (cx + a + R()) * Q,
          Z = (cz + b + R()) * Q,
          q = R(),
          h = height(X, Z),
          B = hyp(X - VILLAGE.x, Z - VILLAGE.z) < 62 ? 'village' : biomeAt(X, Z),
          L = YLAND[B],
          c = q < 0.56 ? 0 : q < 0.88 ? 1 : 2,
          v = (R() * 99) | 0,
          sz = R(),
          n = L && L[c][(R() * L[c].length) | 0];
        if (!L || (h > -0.5 && h < 0.15) || (h > 0 && slopeAt(X, Z) > 0.8) || !yFree(X, Z, 1.2)) continue;
        const ty = yType(n),
          s = c == 2 ? 0.75 + sz * 0.7 : c ? 0.36 + sz * 0.3 : 0.2 + sz * 0.16;
        RL.items.push({
          ty,
          v,
          a: s,
          h: s * ty.v[v % ty.v.length].h,
          s,
          x: X,
          y: Math.max(h, h < 0 ? -0.12 : h),
          z: Z,
          r: R() * TAU,
          on: 1,
          w: 0,
          g0: 0,
          ck: k,
          gt: Math.random() * 0.5,
        });
      }
    }
}
function yFree(x, z, m) {
  const a = Math.floor(x / 8) + 200,
    b = Math.floor(z / 8) + 200;
  for (let i = -1; i < 2; i++)
    for (let j = -1; j < 2; j++)
      for (const c of HASH.get((a + i) * 1000 + b + j) || []) if (hyp(c.x - x, c.z - z) < c.r + m) return false;
  return true;
}
// ---- 毎コマ ---- （stepMount から）
function stepRoll(m, dt, t) {
  const p = P.pos,
    R = RL;
  if (dimOf(p.x)) return mountOff();
  const dx = p.x - R.px,
    dz = p.z - R.pz,
    d = hyp(dx, dz);
  R.px = p.x;
  R.pz = p.z;
  if (d > 1e-5 && d < 6) R.roll.quaternion.premultiply(_yk.setFromAxisAngle(_y2.set(dz / d, 0, -dx / d), d / R.r));
  if (d > 40) YD && yEnd(1), yHome(1), (R.items.length = 0), R.ch.clear(), (R.scan = 0);
  if ((R.scan -= dt) < 0) (R.scan = 0.4), yScan();
  R.vr = lerp(R.vr, R.r, 1 - Math.exp(-dt * 8));
  R.sv += (-R.sq * 190 - R.sv * 11) * dt;
  R.sq = clamp(R.sq + R.sv * dt, -0.16, 0.16);
  const dn = yIn(0, -1, 0).clone();
  R.up = lerp(R.up, (yReach(dn, 0.8) - R.r) * 0.4, 1 - Math.exp(-dt * 6));
  const uv = yIn(0, 1, 0).clone();
  R.top = lerp(R.top, Math.max(yReach(uv, 0.86), yReach(uv, 0.96)), 1 - Math.exp(-dt * 4));
  const y = R.vr + R.up,
    k = 1 + R.sq,
    ts = 0.62 + R.vr * 0.26,
    run = clamp(hyp(P.vel.x, P.vel.z) / 12, 0, 1);
  m.q.position.copy(p);
  m.q.rotation.set(0, 0, 0);
  R.roll.position.y = y;
  R.wool.scale.setScalar(YB * 1.04 * (YD ? lerp(1, 1.5, YD.u) : 1));
  R.me.position.set(0, y + R.top * k - ts * 0.12, 0);
  R.me.scale.setScalar(ts);
  R.me.rotation.set(run * 0.08, P.yaw, Math.sin(t * 9) * 0.05 * run);
  R.ears.forEach((e, i) => (e.rotation.z = (i ? -1 : 1) * (0.35 + Math.sin(t * 9 + i) * 0.22 * run - P.vel.y * 0.02)));
  const c = t % 4.3 < 0.13;
  R.eyeO.visible = !c;
  R.eyeC.visible = c;
  m.d.at[0] = y + R.top * k + ts * 0.78;
  m.d.at[1] = 0;
  m.d.sp = 13 + R.vr * 2;
  // 近くの ものを くっつける
  if (!YD && !talk.on) {
    const lim = yLim(),
      cy = p.y + y;
    for (const e of R.items) {
      if (!e.on || e.fl || e.dr || e.g0 < 0.9 || e.a > lim) continue;
      const ex = e.x - p.x,
        ez = e.z - p.z,
        q = R.vr * 1.02 + e.a * 0.75;
      if (Math.abs(ex) > q || Math.abs(ez) > q) {
        if (P2.on && p2near(e.x, e.y, e.z, 1.1 + e.a)) yStick(e, 1);
        continue;
      }
      if (hyp(ex, clamp(cy - e.y, 0, e.h) + e.y - cy, ez) < q) yStick(e);
    }
  }
  if ((R.nt = (R.nt || 0) - dt) < -1.4 && R.nm) (R.nm = ''), yHud();
  yStepItems(dt, t);
}
function yStepItems(dt, t) {
  for (const y of yT?.values() || []) for (const v of y.v) v.i = v.j = 0;
  if (!RL) return;
  const cp = cam.position;
  for (const e of RL.items) {
    if (!e.on) continue;
    if (e.w > 0) e.w = Math.max(0, e.w - dt * 1.6);
    if (e.fl) {
      const f = e.fl,
        q = clamp((f.t += dt) / f.k, 0, 1),
        u = q * q * (3 - 2 * q);
      f.cx = lerp(f.x, e.x, u);
      f.cy = lerp(f.y, e.y, u) + Math.sin(q * Math.PI) * f.h;
      f.cz = lerp(f.z, e.z, u);
      if (q >= 1) {
        e.fl = null;
        e.w = 0.6;
        if (e.p) yHide(e.p, 0);
        else puff(V3(e.x, e.y + 0.3, e.z), 3, ['#fff', '#fff4c0'], { s: 1.4, vy: 1 });
      } else {
        yPut(e, f.cx, f.cy, f.cz, e.r + (1 - u) * 9, (1 - u) * 6, 1, t, cp);
        continue;
      }
    }
    if (e.p) continue; // もとの 絵が そのまま 出ている
    if (e.dr) {
      const on = YD && YD.s == 'on';
      if (on && YD.t < e.dl) continue;
      if (e.mv) e.mv(e, t);
      if (e.mv) e.y = Math.max(height(e.x, e.z), 0) + e.fy;
      e.g0 = clamp(e.g0 + (on ? dt * 1.7 : -dt * 1.4), 0, 1);
      if (on && e.g0 > 0.6 && e.g0 < 1) e.w = 0.5;
    } else if (e.g0 < 1 && (e.gt -= dt) < 0) e.g0 = Math.min(1, e.g0 + dt * 3);
    if (e.g0 > 0) yPut(e, e.x, e.y + (e.hop || 0), e.z, e.r, e.rx || 0, e.g0, t, cp);
  }
  for (const y of yT.values())
    for (const v of y.v)
      for (const [m, n] of [
        [v.w, v.i],
        [v.l, v.j],
      ]) {
        m.count = n;
        m.visible = n > 0;
        if (n) m.instanceMatrix.needsUpdate = true;
      }
}
function yPut(e, x, y, z, r, rx, k, t, cp) {
  const v = e.ty.v[e.v % e.ty.v.length],
    s = e.s * k * (1 + Math.sin(t * 18) * e.w * 0.08),
    d = hyp(x - cp.x, z - cp.z);
  if (e.a < d * 0.004) return;
  _ym.compose(
    _y1.set(x, y, z),
    _yk.setFromEuler(_ye.set(rx + Math.sin(t * 14) * e.w * 0.14, r, Math.cos(t * 13) * e.w * 0.14, 'YXZ')),
    _y2.set(s, s, s),
  );
  if (e.a / d < 0.045) v.j < 220 && v.l.setMatrixAt(v.j++, _ym);
  else v.i < 220 && v.w.setMatrixAt(v.i++, _ym);
}
// くっつけたものを、もとの 場所へ かえす。now: すぐに
function yHome(now) {
  const R = RL,
    c = P.pos;
  R.got.forEach((e, i) => {
    e.on = 1;
    if (now) {
      if (e.p) yHide(e.p, 0);
    } else
      e.fl = {
        t: -Math.min(1.1, i * 0.012),
        k: 0.9 + Math.random() * 0.5,
        x: c.x,
        y: c.y + R.r,
        z: c.z,
        h: 2.5 + Math.random() * 3,
      };
  });
  R.got.length = 0;
  for (const s of R.st.values()) (s.L.length = 0), (s.m.count = 0);
  R.HB.fill(YB);
  R.r = YB;
  R.mix = {};
  R.n = 0;
  yHud();
}
function rollOff() {
  if (!RL) return;
  if (YD) yEnd(1);
  yHome(1);
  for (const s of RL.st.values()) s.m.dispose();
  let k = 0;
  for (const e of RL.items) {
    if (e.fl && e.p) yHide(e.p, 0);
    if (!e.p && e.on && k < 26 && hyp(e.x - P.pos.x, e.z - P.pos.z) < 24)
      k++, puff(V3(e.x, e.y + 0.3, e.z), 3, ['#fff', '#e2d0fb'], { s: 1.2, vy: 1.4 });
  }
  RL = null;
  $('#yby')?.classList.remove('pop');
  for (const y of yT?.values() || []) for (const v of y.v) for (const m of [v.w, v.l]) (m.count = 0), (m.visible = false);
  yHud(0);
}
// ---- いま どんな 夢になるか ----
function yGuess() {
  const L = YKIND.map((i) => [i[0], RL.mix[i[0]] || 0]).sort((a, b) => b[1] - a[1]),
    s = L.reduce((q, e) => q + e[1], 0);
  if (s < 0.6) return null;
  const [a, b] = L,
    p = Object.keys(YDREAM).find((k) => YDREAM[k].secret?.includes(a[0]) && YDREAM[k].secret.includes(b[0]));
  if (p && b[1] / s > 0.27 && (a[1] + b[1]) / s > 0.66) return p;
  return a[1] / s > 0.44 ? a[0] : 'hen';
}
const yLamb = () => clamp(Math.round(1 + (9 * (RL.r - YB)) / 2), 1, 10),
  yCnt = (i) => i + ({ 1: 'ぴき', 3: 'びき', 6: 'ぴき', 8: 'ぴき', 10: 'ぴき' }[i] || 'ひき');
function yHud(on) {
  let e = $('#yb');
  if (!e) {
    e = document.createElement('div');
    e.id = 'yb';
    e.innerHTML = '<button id="ybz">ゆめ図鑑</button><div id="ybm"></div><p id="ybt"></p><b id="ybn"></b><i id="ybl"><i></i></i>';
    $('#hud').append(e);
    $('#ybz').onclick = () => openPanel('yume');
  }
  if (on != null) e.hidden = !on;
  if (!RL) return;
  const s = Object.values(RL.mix).reduce((a, b) => a + b, 0),
    g = yGuess();
  $('#ybm').innerHTML =
    YKIND.map(([k, , c]) => `<i style="flex:${((RL.mix[k] || 0) / (s || 1)).toFixed(3)};background:${c}"></i>`).join('') +
    (s ? '' : '<i style="flex:1;background:#e6d9ea"></i>');
  $('#ybt').textContent = YD
    ? YD.s == 'cnt'
      ? 'ひつじを かぞえて……'
      : YD.d.n
    : !g
      ? 'ころがって、いろいろ くっつけよう'
      : `${g == 'hen' ? 'なにかが まざった ふしぎな 夢' : YDREAM[g].secret && !S.yu.seen[g] ? '？？？ めずらしい 夢の けはい！' : YDREAM[g].n}（ひつじ ${yCnt(yLamb())}ぶん）`;
  $('#ybn').textContent = RL.nm || '';
  $('#ybl').hidden = !YD || YD.s != 'on';
}
// ---- 夢を ひらく ----

const yNear = (D, f) => {
  const q = Math.random() * TAU,
    d = Math.sqrt(Math.random()) * D.R * (f || 0.88);
  return [D.x + Math.cos(q) * d, D.z + Math.sin(q) * d];
};
// 夢の中の ものを 出す
const yAdd = (n, x, z, a, o = {}) => {
  const ty = yType(n),
    v = o.v ?? (Math.random() * 99) | 0,
    g = Math.max(height(x, z), 0),
    e = {
      ty,
      v,
      a,
      h: a * ty.v[v % ty.v.length].h,
      s: a,
      x,
      z,
      y: g + (o.fy || 0),
      fy: o.fy || 0,
      r: o.r ?? Math.random() * TAU,
      rx: o.tilt || 0,
      mv: o.mv,
      on: 1,
      dr: 1,
      pad: o.pad,
      w: 0,
      g0: 0,
      dl: o.dl ?? hyp(x - YD.x, z - YD.z) * 0.05,
    };
  // 目のまえを ふさがない
  if (!o.mv && !o.fy && a > 0.9 && hyp(x - P.pos.x, z - P.pos.z) < 2.6 + a) e.on = 0;
  RL.items.push(e);
  return e;
};
const yFly = (n, k, r0, r1, a0, a1, h0, h1, v) => {
    for (let i = 0; i < k; i++) {
      const R = lerp(r0, r1, Math.random()),
        h = lerp(h0, h1, Math.random()),
        f = Math.random() * TAU,
        { x, z } = YD,
        w = v * (0.7 + Math.random() * 0.6);
      yAdd(n, x + Math.cos(f) * R, z + Math.sin(f) * R, lerp(a0, a1, Math.random()), {
        v: i,
        mv: (e, t) => {
          const q = (t * w) / R + f;
          e.x = x + Math.cos(q) * R;
          e.z = z + Math.sin(q) * R;
          e.r = w > 0 ? -q : Math.PI - q;
          e.fy = h + Math.sin(t * 0.9 + i) * 0.5;
        },
      });
    }
  },
  yPar = (L, R, k, a, v) =>
    range(k).forEach((i) => {
      const { x, z } = YD;
      yAdd(L[i % L.length], x + R, z, a, {
        dl: i * 0.04,
        mv: (e, t) => {
          const q = (t * v) / R + (i / k) * TAU;
          e.x = x + Math.cos(q) * R;
          e.z = z + Math.sin(q) * R;
          e.r = v > 0 ? -q : Math.PI - q;
          e.hop = Math.abs(Math.sin(t * 6 + i)) * a * 0.3;
          e.fy = 0;
        },
      });
    }),
  yRing = (n, R, k, a) =>
    range(k).forEach((i) => {
      const q = (i / k) * TAU;
      yAdd(n, YD.x + Math.cos(q) * R, YD.z + Math.sin(q) * R, a, { v: i, r: -q - Math.PI / 2 });
    }),
  yPile = (n, x, z, a, k) => {
    let y = 0;
    for (let q = k; q > 0; q--) {
      for (let i = 0; i < q; i++)
        for (let j = 0; j < q; j++)
          yAdd(n, YD.x + x + (i - (q - 1) / 2) * a * 1.75, YD.z + z + (j - (q - 1) / 2) * a * 1.75, a, { fy: y || 0.001 });
      y += a * 1.35;
    }
  };
const YDREAM = {
  hana: {
    n: '花の 森の 夢',
    d: '見上げるほどの 花が さく。花の クッションで たかく とべる',
    h: '花や 桜の木を たくさん',
    gm: 1,
    amb: 'hana',
    sky: ['#ffe0ea', '#ffc0dc', '#c8a0f0'],
    fog: '#ffd8e6',
    hemi: ['#fff4fa', '#e0a0c0', 2.2],
    sun: ['#ffe8d0', 2.6],
    f() {
      for (let i = 0; i < 16 + YD.n * 5; i++) yAdd('おおきな 花', ...yNear(YD), 2 + Math.random() * 3.2, { so: 0 });
      for (let i = 0; i < 7 + YD.n; i++) yAdd('はなの クッション', ...yNear(YD, 0.7), 1.3 + Math.random() * 0.8, { pad: 1 });
      for (let i = 0; i < 60; i++) yAdd(yPick(['チューリップ', 'ひまわり']), ...yNear(YD), 0.5 + Math.random() * 0.9);
    },
  },
  iki: {
    n: 'どうぶつ パレードの 夢',
    d: 'どうぶつたちが 目を さまして、わになって 行進する',
    h: '生きものを たくさん',
    gm: 2,
    amb: 'kona',
    sky: ['#fff4d0', '#a8e4f0', '#5ab0e8'],
    fog: '#f4f4d8',
    hemi: ['#fffbe8', '#a0c080', 2.2],
    sun: ['#fff0c0', 2.6],
    f() {
      for (let k = 0; k * 4.6 + 5 < YD.R * 0.9; k++)
        yPar(k % 3 == 2 ? ['しろくま', ...YBE] : YBE, 5 + k * 4.6, 7 + k * 5, 0.9 + (k % 3) * 0.25, k % 2 ? -1.7 : 1.7);
      yAdd('たいこ', YD.x, YD.z, 1.6);
      yRing('ふうせん', YD.R * 0.86, 22, 1.4);
      yFly('ふうせん', 24, 3, YD.R * 0.8, 0.7, 1.1, 5, 11, 0.6);
    },
  },
  sakana: {
    n: '空が 海になる 夢',
    d: '魚の むれが 頭の上を およぐ。からだも ふわっと かるくなる',
    h: '魚や 海のものを たくさん',
    gm: 3,
    amb: 'awa',
    grav: 0.4,
    sky: ['#6fd0e4', '#5ab8e4', '#d8fff4'],
    fog: '#7fd4e6',
    hemi: ['#e0fbff', '#4a9ac0', 2.2],
    sun: ['#e8fff4', 2.2],
    f() {
      yFly('さかな', 60 + YD.n * 9, 3, YD.R * 0.95, 0.5, 1.2, 2.4, 10, 2.6);
      yFly('クラゲ', 14, 4, YD.R * 0.8, 0.9, 1.6, 3, 8, 0.5);
      yFly('ウミガメ', 7, 6, YD.R * 0.8, 1.2, 1.9, 4, 7, 1.4);
      yFly('くじら', 1, YD.R * 0.6, YD.R * 0.6, 4.6, 4.6, 9, 9, 2.4);
      for (let i = 0; i < 26; i++) yAdd(yPick(['さんご', 'かいそう']), ...yNear(YD), 1 + Math.random() * 1.4);
    },
  },
  machi: {
    n: '真夜中の ゆめ市',
    d: '夜空の下に ちょうちんと 屋台が ならぶ。ときどき 花火も あがる',
    h: '町のものを たくさん',
    gm: 4,
    amb: 'akari',
    fire: 1,
    star: 1.6,
    sky: ['#6a4a90', '#33286e', '#14123c'],
    fog: '#5a4080',
    hemi: ['#d0b8f0', '#6a4a80', 1.6],
    sun: ['#ffc890', 1.5],
    f() {
      const w = 4.6,
        L = YD.R * 0.86;
      for (let i = -L; i <= L; i += 3.9)
        for (const s of [-1, 1])
          if (Math.abs(i) > 3) {
            const x = i,
              z = s * w;
            yAdd('やたい', YD.x + x, YD.z + z, 1.7, { so: 1, r: s > 0 ? Math.PI : 0 });
            if (Math.abs(i) < L * 0.8) yAdd('やたい', YD.x + z, YD.z + x, 1.7, { so: 1, r: s > 0 ? -Math.PI / 2 : Math.PI / 2 });
          }
      for (let i = 0; i < 90; i++) {
        const l = i % 2,
          d = (((i >> 2) + 0.5) / 23 - 0.5) * 2 * L,
          s = i & 2 ? 1 : -1;
        yAdd('ゆめの ちょうちん', YD.x + (l ? d : s * 2.5), YD.z + (l ? s * 2.5 : d), 0.42, {
          fy: 4 + Math.sin(d * 0.8) * 0.4,
          v: i % 4,
        });
      }
      yAdd('たいこ', YD.x, YD.z, 1.7);
      yPar(YBE, 3.4, 10, 0.7, 1);
      yFly('ゆめの ちょうちん', 30, 5, YD.R, 0.5, 0.8, 7, 15, 0.5);
    },
  },
  tabe: {
    n: 'おかしの 国の 夢',
    d: 'まわりの 木や石が おかしに かわる。さめたら もとどおり',
    h: '食べものや きのこを たくさん',
    gm: 5,
    amb: 'kona',
    swap: ['わたあめ', 'りんごあめ', '三色だんご', 'さくらもち', 'クッキー', 'ステッキあめ'],
    sky: ['#fff0d8', '#ffd0c8', '#f0a8c8'],
    fog: '#ffe6d4',
    hemi: ['#fff8ec', '#e0b090', 2.2],
    sun: ['#fff0d0', 2.6],
    f() {
      for (let i = 0; i < 26 + YD.n * 4; i++) yAdd(yPick(this.swap), ...yNear(YD), 1.4 + Math.random() * 2.6);
      yPile('みかん', 0, 0, 1.1, 4);
      for (let i = 0; i < 40; i++) yAdd('こんぺいとう', ...yNear(YD), 0.4 + Math.random() * 0.6);
    },
  },
  yuki: {
    n: 'あたたかい 雪の 夢',
    d: 'さむくない 雪が ふって、雪だるまが おどりだす',
    h: '雪や 氷の ものを たくさん',
    gm: 6,
    amb: 'yuki',
    star: 0.6,
    sky: ['#d0dcfa', '#a0b4ee', '#6a7cd0'],
    fog: '#c8d6f6',
    hemi: ['#f0f4ff', '#a0b0e0', 2.2],
    sun: ['#ffe8d8', 2.2],
    f() {
      for (let k = 0; k * 5 + 5 < YD.R * 0.8; k++)
        range(6 + k * 4).forEach((i) => {
          const q = (i / (6 + k * 4)) * TAU,
            R = 5 + k * 5;
          yAdd('ゆきだるま', YD.x + Math.cos(q) * R, YD.z + Math.sin(q) * R, 1 + (k % 2) * 0.4, {
            mv: (e, t) => {
              e.r = t * (k % 2 ? 2 : -2) + i;
              e.hop = Math.abs(Math.sin(t * 4 + i * 1.57)) * 0.6;
              e.fy = 0;
            },
          });
        });
      for (let i = 0; i < 20; i++) yAdd('もみの木', ...yNear(YD), 2 + Math.random() * 1.6);
      for (let i = 0; i < 24; i++) yAdd('ランタン', ...yNear(YD), 0.8);
      yAdd('かまくら', YD.x, YD.z, 2.6);
    },
  },
  hen: {
    n: 'へんてこな 夢',
    d: 'なにが 出るか わからない。大きさも 上下も めちゃくちゃ',
    h: 'いろいろ まぜる',
    gm: 7,
    amb: 'kona',
    grav: 0.6,
    sky: ['#ffe08a', '#ff9ac8', '#8a7af0'],
    fog: '#ffc8c0',
    hemi: ['#fff4ff', '#b0a0d0', 2.2],
    sun: ['#fff0c0', 2.5],
    f() {
      const L = [
        'ピアノ',
        'でんしゃ',
        'きゅうす',
        'タコ',
        'ふね',
        'ロケット',
        'さくらもち',
        'ベンチ',
        'ひまわり',
        'UFO',
        'しろくま',
        'かさつきの せき',
        'さかな',
        'もみの木',
        'たいこ',
        'ほし',
        'きのこの おうち',
      ];
      for (let i = 0; i < 60 + YD.n * 4; i++) {
        const n = yPick(L),
          a = 0.6 + Math.random() ** 2 * 3.4,
          h = Math.random() < 0.35 ? 0 : 2 + Math.random() * 9,
          w = (Math.random() - 0.5) * 2;
        yAdd(n, ...yNear(YD), a, {
          fy: h,
          tilt: h ? Math.random() * TAU : 0,
          mv: (e, t) => {
            e.r = t * w;
            e.fy = h + (h ? Math.sin(t + i) : 0);
            if (h) e.rx = t * w * 0.6 + i;
          },
        });
      }
    },
  },
  kujira: {
    n: '花くじらの 夢',
    d: 'せなかに 花を のせた くじらが、空を ゆっくり わたる',
    h: '花と 魚を まぜる',
    secret: ['hana', 'sakana'],
    gm: 1,
    amb: 'hana',
    grav: 0.6,
    sky: ['#ffd8e4', '#a0c8f0', '#5a80d8'],
    fog: '#e8d4ee',
    hemi: ['#fff4ff', '#a0a0d0', 2.2],
    sun: ['#ffe8d8', 2.5],
    f() {
      {
        const x = YD.x,
          z = YD.z,
          R = YD.R * 0.55,
          f = Math.atan2(z - P.pos.z, x - P.pos.x) - 0.9;
        yAdd('花くじら', x, z, 6, {
          mv: (e, t) => {
            e.k ??= t;
            const q = (t - e.k) * 0.13 + f;
            e.x = x + Math.cos(q) * R;
            e.z = z + Math.sin(q) * R;
            e.r = -q;
            e.fy = 5.5 + Math.sin(t * 0.8);
          },
        });
      }
      yFly('さかな', 50, 4, YD.R * 0.9, 0.5, 1, 4, 13, 2.4);
      for (let i = 0; i < 26; i++) yAdd('おおきな 花', ...yNear(YD), 1.6 + Math.random() * 2);
      for (let i = 0; i < 8; i++) yAdd('はなの クッション', ...yNear(YD, 0.7), 1.5, { pad: 1 });
    },
  },
  ocha: {
    n: 'どうぶつの お茶会の 夢',
    d: '大きな きゅうすを かこんで、みんなで ひとやすみ',
    h: '生きものと 食べものを まぜる',
    secret: ['iki', 'tabe'],
    gm: 5,
    amb: 'hana',
    sky: ['#fff4dc', '#ffd8d0', '#d0b0e8'],
    fog: '#fff0dc',
    hemi: ['#fffaf0', '#d8b090', 2.2],
    sun: ['#fff0d0', 2.6],
    f() {
      yAdd('きゅうす', YD.x, YD.z, 4, { so: 1 });
      for (let k = 0; k * 4.4 + 7 < YD.R * 0.9; k++) {
        const m = 7 + k * 4,
          R = 7 + k * 4.4;
        range(m).forEach((i) => {
          const q = (i / m) * TAU,
            x = YD.x + Math.cos(q) * R,
            z = YD.z + Math.sin(q) * R;
          yAdd('ざぶとん', x, z, 1.2, { v: i });
          yAdd(YBE[i % 3], x, z, 1, { fy: 0.36, r: -q - Math.PI / 2 });
          yAdd(
            ['ゆのみ', '三色だんご', 'さくらもち', 'クッキー'][i % 4],
            YD.x + Math.cos(q) * (R - 1.7),
            YD.z + Math.sin(q) * (R - 1.7),
            0.55,
          );
        });
      }
    },
  },
  tetsudo: {
    n: '冬の 空の 鉄道の 夢',
    d: 'あかりを つけた 電車が、雪の 夜空へ のぼっていく',
    h: '町と 雪を まぜる',
    secret: ['machi', 'yuki'],
    gm: 6,
    amb: 'yuki',
    star: 2.2,
    aur: 1,
    sky: ['#6a7cc8', '#343f90', '#141a50'],
    fog: '#5a6ab4',
    hemi: ['#c8d4ff', '#5a68b0', 1.9],
    sun: ['#ffe0c0', 1.8],
    f() {
      const x = YD.x,
        z = YD.z;
      range(12).forEach((i) =>
        yAdd('でんしゃ', x, z, 2, {
          dl: i * 0.1,
          mv: (e, t) => {
            const q = t * 0.42 - i * 0.29,
              R = YD.R * 0.62;
            e.x = x + Math.cos(q) * R;
            e.z = z + Math.sin(q) * R;
            e.fy = 6 + Math.sin(q * 2) * 3.6;
            e.r = -q;
            e.rx = -Math.cos(q * 2) * 0.42;
          },
        }),
      );
      yFly('ゆめの ちょうちん', 60, 4, YD.R, 0.4, 0.7, 3, 13, 0.4);
      for (let i = 0; i < 24; i++) yAdd('もみの木', ...yNear(YD), 2 + Math.random() * 1.6);
      for (let i = 0; i < 26; i++) yAdd('ランタン', ...yNear(YD), 0.8);
    },
  },
};

function openDream(k, n) {
  if (!rolling() || YD || talk.on) return;
  k ||= yGuess();
  if (!k) return toast('まだ なにも くっついていないよ。ころがって あつめよう');
  n ||= yLamb();
  const R = 15 + n * 1.9,
    a = Cam.yaw + Math.PI,
    x = P.pos.x + Math.sin(a) * R * 0.5,
    z = P.pos.z + Math.cos(a) * R * 0.5;
  YD = { k, d: YDREAM[k], n, x, z, R, T: 28 + n * 3.2, t: 0, c: 0, s: 'cnt', u: 0, L: [] };
  YD.g = yGround(YD);
  yHud();
}
function stepDream(dt, t) {
  const D = YD;
  if (!D) return;
  D.t += dt;
  const d = D.d;
  if (D.s == 'cnt') {
    P.vel.x *= 0.9;
    P.vel.z *= 0.9;
    if (D.t < D.c * 0.32 + 0.1) return;
    if (++D.c <= D.n) {
      const m = lambM(D.c);
      m.scale.setScalar(0.62);
      m.position.copy(P.pos);
      scene.add(m);
      D.L.push(m);
      ySay(yCnt(D.c));
      RL.sv += 3;
      [0, 4, 7, 12].forEach((s, i) => note_(330 * 2 ** ((s + (D.c % 3) * 2) / 12), i * 0.09, 0.35, 0.09));
      return;
    }
    // はじけて、ひらく
    puff(V3(P.pos.x, P.pos.y + RL.r, P.pos.z), 70, ['#ffd34d', '#ff9ebb', '#c8a0f0', '#8fd8f0'], { s: 7, vy: 6, l: 1.3 });
    yHome();
    D.s = 'on';
    D.t = 0;
    d.f();
    if (d.swap)
      for (const s of sectors) {
        if (!YPROP[s.t] || Math.abs(s.x - D.x) > SEC * 0.5 + D.R || Math.abs(s.z - D.z) > SEC * 0.5 + D.R) continue;
        for (const p of yProps(s))
          if (hyp(p.x - D.x, p.z - D.z) < D.R - 1) {
            const q = Math.min(4, YPROP[s.t][1] * p.k * 1.15);
            (D.sw ||= []).push(p);
            yAdd(yPick(d.swap), p.x, p.z, q).on = 1;
          }
      }
    ySay(d.n);
    [0, 4, 7, 11, 14, 19].forEach((s, i) => note_(392 * 2 ** (s / 12), i * 0.1, 0.8, 0.1));
    const nw = !S.yu.seen[D.k];
    S.yu.seen[D.k] = 1;
    S.yu.n++;
    if (nw) {
      S.pearls += 100;
      toast('ゆめ図鑑に「' + d.n + '」が のった！ しんじゅ +100');
      if (Object.keys(YDREAM).every((k) => S.yu.seen[k]))
        giveFurn('yu_star'), setTimeout(() => toast('ゆめ図鑑、かんせい！「ゆめの 星の木」を もらった！'), 2600);
    }
    if (D.k == 'machi') setTimeout(() => YD == D && toast('まんなかの たいこの そばで、ゆめの家具が 買えるよ'), 3200);
    hud();
    save(1);
    yHud();
  } else if (D.s == 'on') {
    D.u += (1 - D.u) * (1 - Math.exp(-dt * 1.5));
    const l = $('#ybl i');
    if (l) l.style.width = clamp(1 - D.t / D.T, 0, 1) * 100 + '%';
    if (D.sw) for (const p of D.sw) if (!p.sw && D.u * D.R > hyp(p.x - D.x, p.z - D.z)) (p.sw = 1), yHide(p, 1);
    const near = hyp(P.pos.x - D.x, P.pos.z - D.z) < D.R + 3,
      am = YAMB[d.amb];
    if (am && near && Math.random() < dt * 34)
      puff(
        V3(
          P.pos.x + (Math.random() - 0.5) * 22,
          P.pos.y + (am[1] > 0 ? 0.3 : 7) + Math.random() * 3,
          P.pos.z + (Math.random() - 0.5) * 22,
        ),
        1,
        am[0],
        { s: 0.5, vy: am[1], g: am[1] > 0 ? -0.05 : 0.12, l: 3.4, sz: am[2], sh: am[3] },
      );
    if (d.fire && (D.f = (D.f || 0) - dt) < 0) {
      D.f = 1;
      const [x, z] = yNear(D, 0.9);
      puff(
        V3(x, Math.max(0, height(x, z)) + 15 + Math.random() * 6, z),
        60,
        [yPick(['#ff7a9c', '#ffd23a', '#6fd0ff', '#a0f0a0']), '#fff'],
        { s: 9, vy: 2, g: 1.2, l: 1.5, sz: 0.42 },
      );
      Snd.note(120, 0, 0.35, 0.1, 'sine', 50);
    }
    // 花の クッション
    if (P.ground)
      for (const e of RL.items)
        if (e.pad && e.g0 > 0.9 && hyp(e.x - P.pos.x, e.z - P.pos.z) < e.a * 1.1) {
          P.vel.y = 21;
          P.pos.y += 0.2;
          P.ground = false;
          P.jumps = 1;
          e.w = 1;
          Snd.play('dbl');
          puff(V3(e.x, e.y + 0.4, e.z), 16, ['#ffb6cb', '#fff', '#ffe27a'], { s: 3, vy: 5 });
        }
    if (D.t > D.T) yEnd();
  } else {
    D.u *= Math.exp(-dt * 3.4);
    if (D.t > 1.4) yDrop();
  }
  if (!YD) return;
  D.g.material.userData.u.value.set(D.x, D.z, D.u * D.R, d.gm);
  D.g.material.userData.t.value = t;
  D.g.visible = D.u > 0.01;
  U.yd.value.set(D.x, D.z, D.u * D.R);
  D.L.forEach((m, i) => {
    const a = P.yaw + Math.PI + (i - (D.L.length - 1) / 2) * 0.42,
      r = 2.6 + RL.vr,
      f = 1 - Math.exp(-dt * 5),
      x = P.pos.x + Math.sin(a) * r,
      z = P.pos.z + Math.cos(a) * r;
    m.position.x += (x - m.position.x) * f;
    m.position.z += (z - m.position.z) * f;
    m.position.y = Math.max(height(m.position.x, m.position.z), 0) + Math.abs(Math.sin(t * 7 + i)) * 0.3;
    m.rotation.y = P.yaw;
  });
}
// はなびら・あわ・雪・紙ふぶき・あかり
const YAMB = {
  hana: [['#ffb6cb', '#ffe0ea', '#ff9ab8'], -0.6, 0.2, 1],
  awa: [['#e0fbff', '#b0f0ff'], 1.6, 0.22, 0],
  yuki: [['#ffffff', '#e0ecff'], -0.8, 0.2, 0],
  kona: [['#ff7a9c', '#ffd23a', '#6fd0ff', '#8fe08a'], -1, 0.2, 1],
  akari: [['#ffd070', '#ff9a5a', '#fff0b0'], 1, 0.2, 0],
};
function yEnd(now) {
  const D = YD;
  if (!D || D.s == 'off') return now && D ? yDrop() : void 0;
  if (D.s == 'on' && !now) ySay('夢から さめた'), note_(523, 0, 0.6, 0.1), note_(392, 0.2, 0.8, 0.1);
  for (const p of D.sw || []) if (p.sw) (p.sw = 0), yHide(p, 0);
  D.sw = null;
  for (const m of D.L) puff(m.position, 8, ['#fff', '#c8a0f0'], { s: 2, vy: 2 }), scene.remove(m);
  D.L.length = 0;
  D.s = 'off';
  D.t = 0;
  if (now) yDrop();
}
function yDrop() {
  const D = YD;
  YD = null;
  U.yd.value.set(0, 0, 0);
  scene.remove(D.g);
  D.g.geometry.dispose();
  D.g.material.dispose();
  if (RL) RL.items = RL.items.filter((e) => !e.dr);
  yHud();
}
const yGrav = () => (YD?.s == 'on' && YD.d.grav) || 1;
// 空と 光の いろ（stepLight の あとで まぜる）
const _yc = new T.Color();
function yMood() {
  if (!YD || YD.u < 0.01) return;
  const d = YD.d,
    k = YD.u * sstep(YD.R * 1.9, YD.R * 0.9, hyp(P.pos.x - YD.x, P.pos.z - YD.z)),
    dark = d.star > 1;
  U.hor.value.lerp(_yc.set(d.sky[0]), k * 0.9);
  U.zen.value.lerp(_yc.set(d.sky[2]), k * 0.9);
  U.night.value = lerp(U.night.value, dark ? 1 : 0, k * 0.9);
  U.dusk.value *= 1 - k;
  U.glow.value = lerp(U.glow.value, dark ? 1 : 0.1, k);
  hemi.color.lerp(_yc.set(d.hemi[0]), k);
  hemi.groundColor.lerp(_yc.set(d.hemi[1]), k);
  hemi.intensity = lerp(hemi.intensity, d.hemi[2] * 1.02, k);
  sun.color.lerp(_yc.set(d.sun[0]), k);
  sun.intensity = lerp(sun.intensity, d.sun[1], k);
  scene.fog.color.lerp(_yc.set(d.fog), k * 0.9);
}
// 夢の 地面: 地形の 目に ぴったり かさねる
function yGround(D) {
  const i0 = Math.floor((D.x - D.R - 3 + HALF) / CELL),
    i1 = Math.ceil((D.x + D.R + 3 + HALF) / CELL),
    j0 = Math.floor((D.z - D.R - 3 + HALF) / CELL),
    j1 = Math.ceil((D.z + D.R + 3 + HALF) / CELL),
    A = [],
    I = [],
    w = i1 - i0 + 1;
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) {
      const x = i * CELL - HALF,
        z = j * CELL - HALF;
      A.push(x, Math.max(height(x, z), -0.02) + 0.04, z);
    }
  for (let j = 0; j < j1 - j0; j++)
    for (let i = 0; i < i1 - i0; i++) {
      const a = j * w + i;
      I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(A, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  const m = new T.MeshLambertMaterial({
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
    }),
    u = (m.userData.u = { value: new T.Vector4() }),
    t = (m.userData.t = { value: 0 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uD = u;
    s.uniforms.tm = t;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vW;uniform vec4 uD;uniform float tm;float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float dots(vec2 p,float r){vec2 i=floor(p);vec2 o=vec2(h2(i+3.),h2(i+9.))*.5+.25;return smoothstep(r,r*.7,length(fract(p)-o))*step(.45,h2(i));}`,
      )
      .replace(
        '#include <color_fragment>',
        `vec2 w=vW.xz-uD.xy+400.;vec2 u=vW.xz-uD.xy;float e=length(fwidth(w));float a=ns(w*.9)*.5+ns(w*.17)*.7+ns(w*.04)*.6;float l=length(u)+(ns(w*.35+tm*.2)-.5)*2.4;
        float in_=smoothstep(uD.z+.3,uD.z-.7,l);if(in_<.01)discard;vec3 q=vec3(1.);float k=uD.w,an=atan(u.y,u.x),L=length(u);
        if(k<1.5){q=mix(vec3(.95,.55,.72),vec3(.72,.86,.46),smoothstep(.4,.7,ns(w*.25)));q=mix(q,vec3(1.,.95,.98),dots(w*.8,.2));q=mix(q,vec3(1.,.80,.30),dots(w*.8,.07));}
else if(k<2.5){q=mix(vec3(.98,.86,.40),vec3(.60,.84,.44),step(.5,fract(L/4.6)));q=mix(q,vec3(1.),dots(w*1.2,.13)*.8);}
else if(k<3.5){q=mix(vec3(.16,.50,.78),vec3(.40,.78,.88),a*.6);float z=abs(ns(w*.5+vec2(tm*.4,tm*.2))-ns(w*.5-vec2(tm*.3)+9.));q+=vec3(.6,.8,.7)*smoothstep(.12,0.,z)*.5;}
else if(k<4.5){q=mix(vec3(.36,.26,.48),vec3(.52,.38,.58),a*.6);float pt=min(abs(u.x),abs(u.y));q=mix(q,vec3(.98,.70,.42),smoothstep(3.2,.0,pt)*.75);}
else if(k<5.5){float sw=step(.5,fract(L*.16+an*.4775+ns(w*.2)*.3));q=mix(vec3(1.,.90,.78),vec3(.98,.66,.72),sw);q=mix(q,vec3(.62,.86,.80),dots(w*.7,.13));q=mix(q,vec3(1.,.82,.30),dots(w*1.1+7.,.1));}
else if(k<6.5){q=mix(vec3(.76,.84,.98),vec3(.98,.99,1.),a*.65);q+=dots(w*2.,.1)*vec3(.3,.3,.1);}
else{float z=an*.9549+L*.16-tm*.5;q=.62+.34*cos(6.2832*(z*.1667+vec3(0.,.33,.67)));q=mix(q,vec3(1.),dots(w*.6,.16)*.8);}
        diffuseColor=vec4(q*.86+vec3(1.,.8,.9)*smoothstep(1.3,0.,abs(l-uD.z))*.7,in_*.96);`,
      );
  };
  const q = new T.Mesh(g, m);
  q.receiveShadow = true;
  q.renderOrder = 1;
  scene.add(q);
  return q;
}
// まんなかに 大きく 出す 文字
function ySay(s) {
  let e = $('#yby');
  if (!e) (e = document.createElement('div')), (e.id = 'yby'), $('#hud').append(e);
  e.textContent = s;
  e.classList.remove('pop');
  void e.offsetWidth;
  e.classList.add('pop');
}
// ---- 真夜中の ゆめ市 ----
const YSHOP = { yu_bed: 1200, yu_sofa: 700, yu_lamp: 500, yu_rug: 400 };
function hirakuNear(c, D) {
  if (YD?.s != 'on' || YD.k != 'machi') return;
  c(D(YD.x, Math.max(height(YD.x, YD.z), 0), YD.z) - 2.4, 'ゆめ市を のぞく', () =>
    say(
      'ゆめ市の ひつじ',
      ['めえ。いらっしゃい！ 夢の中でしか 買えない 家具だよ。', 'めが さめる まえに、えらんでね。'],
      [
        ...Object.entries(YSHOP).map(([k, p]) => [
          `${FURN[k][0]}（しんじゅ ${p}）`,
          () =>
            S.pearls < p ? toast('しんじゅが たりないみたい') : ((S.pearls -= p), giveFurn(k), Snd.play('got'), hud(), save(1)),
        ]),
        ['またね', 0],
      ],
    ),
  );
}
const yF = (n, r, f) => Object.assign([n, null, r, f], { cat: 'prize' });
Object.assign(FURN, {
  yu_bed: yF('雲の ベッド', 1.1, () => [
    ...range(9).map((i) =>
      part(sph(0.42, 16, 11), {
        c: i % 2 ? '#dcd0fa' : '#fbdcea',
        t: '#fff',
        p: [Math.sin(i * 0.7) * 0.62, 0.26, Math.cos(i * 0.7) * 0.92],
        s: [1, 0.62, 1],
      }),
    ),
    part(sph(0.9, 24, 14), { c: '#fff4fb', t: '#fff', p: [0, 0.42, 0], s: [0.86, 0.34, 1.12] }),
    part(sph(0.4, 18, 12), { c: '#ffe8a0', t: '#fffbe0', p: [0, 0.74, -0.68], s: [1.25, 0.42, 0.7] }),
    part(sph(0.78, 22, 12), { c: '#b8a4f0', t: '#e2d6ff', p: [0, 0.52, 0.34], s: [0.9, 0.36, 0.82] }),
  ]),
  yu_sofa: yF('もこもこ ソファ', 0.9, () => [
    part(sph(0.6, 22, 14), { c: '#fbd3e6', t: '#fff4fb', p: [0, 0.36, 0.08], s: [1.4, 0.5, 0.9] }),
    ...[-1, 0, 1].map((s) =>
      part(sph(0.42, 18, 12), { c: '#e2d0fb', t: '#fff6fc', p: [s * 0.46, 0.78, -0.34], s: [0.9, 1, 0.62] }),
    ),
    ...[-1, 1].map((s) => part(sph(0.3, 16, 11), { c: '#e2d0fb', t: '#fff6fc', p: [s * 0.86, 0.5, 0.06], s: [0.8, 0.9, 1.2] })),
  ]),
  yu_lamp: yF('月の ランプ', 0.4, () => [
    part(cyl(0.26, 0.32, 0.1, 24), { c: '#8a78d8', p: [0, 0.05, 0] }),
    part(cyl(0.04, 0.05, 1.1, 10), { c: '#c8b8f8', p: [0, 0.6, 0] }),
    litPart(tor(0.34, 0.11, 12, 30, 4.2), { c: '#ffe27a', k: 1.4, p: [0, 1.42, 0], r: [0, 0, 1.05] }),
    litPart(star(0.1, 0.045), { c: '#fff4b0', k: 1.5, p: [0.1, 1.44, 0] }),
  ]),
  yu_rug: Object.assign(
    yF('夢の うずまき ラグ', 1.2, () => [
      part(cyl(1.2, 1.22, 0.05, 40), { c: '#dcd0fa', p: [0, 0.03, 0] }),
      ...range(26).map((i) =>
        part(sph(0.09 - i * 0.0012, 8, 6), {
          c: ['#ff9ec0', '#ffd98a', '#9adcf4', '#b9a2ea'][(i / 7) | 0],
          p: [Math.cos(i * 0.42) * (1.02 - i * 0.036), 0.06, Math.sin(i * 0.42) * (1.02 - i * 0.036)],
          s: [1.7, 0.35, 1.7],
        }),
      ),
    ]),
    { rug: 1 },
  ),
  yu_star: yF('ゆめの 星の木', 0.7, () => [
    part(cyl(0.09, 0.16, 1.3, 10), { c: '#a88ad8', t: '#d8c4f8', p: [0, 0.65, 0] }),
    part(sph(0.62, 22, 14), { c: '#c8b4f8', t: '#fff0fb', p: [0, 1.6, 0], s: [1.05, 0.9, 1.05] }),
    ...range(7).map((i) =>
      litPart(star(0.12, 0.05), {
        c: ['#ffe27a', '#ff9ec0', '#9adcf4'][i % 3],
        k: 1.4,
        p: [Math.sin(i * 0.9) * 0.62, 1.42 + (i % 3) * 0.24, Math.cos(i * 0.9) * 0.62],
        r: [0, i * 0.9, 0],
      }),
    ),
  ]),
});
// ---- ゆめ図鑑 ----
MORE.yume = (b) => {
  const K_ = Object.keys(YDREAM);
  b.innerHTML = `<h2>ゆめ図鑑 <small>${K_.filter((k) => S.yu.seen[k]).length} / ${K_.length}</small></h2><p>ユメルに のって ころがり、くっつけたものを まぜて「ゆめびらき」を すると ふえるよ。</p>${K_.map(
    (k) => {
      const d = YDREAM[k];
      return `<div class="q${S.yu.seen[k] ? '' : ' done'}"><b>${S.yu.seen[k] ? d.n : '？？？'}</b><small>${S.yu.seen[k] ? d.d : 'ヒント：' + (d.secret ? 'めずらしい 組みあわせ' : d.h)}</small></div>`;
    },
  ).join('')}`;
};
