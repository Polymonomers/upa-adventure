'use strict';
// 伝説の合わせ技: 相棒が ついてきて、2体で 1つの 技を だす。ここは しくみと 部品（技の中身は awaza.js）
const AWK = 'uni kyubi ryu fuji kujira tsuchi nuru gaia toki yume oro rai cla mok mir elm kan oji par'.split(' '),
  AWN =
    'ユニコーン きゅうび リュウ ふしちょう クジラ ツチノコ ヌル ガイア ウロボロス ユメル オロチ ライ クララ モクモ ミラ エルム カナデ オジジ パルル'.split(
      ' ',
    ),
  AWKN = { i: 'いどう', t: 'たから', k: 'けしき', a: 'あそび' },
  AWT = {}; // 'uni kyubi': はじめる関数。文字を 返したら、つかえない わけ
let aw = null, // いま 出ている 技
  awP = null, // 相棒 { k, m: 形, x, y, z, yaw, ox, oz, hv }
  awMsg = '',
  awMsgT = 0,
  awSee = '';
const awName = (k) => AWN[AWK.indexOf(k.replace('x_', ''))],
  awKey = (a, b) =>
    [a, b]
      .map((k) => k.replace('x_', ''))
      .sort((p, q) => AWK.indexOf(p) - AWK.indexOf(q))
      .join(' ');
const freshAw = () => ({ aw: { p: '', got: {}, pl: 0, ha: 0, lt: 0, g: 0 } });
function cleanAw(o, f, num, obj) {
  Object.assign(f, freshAw());
  const d = obj(o.aw);
  if (typeof d.p == 'string' && AWK.includes(d.p.slice(2))) f.aw.p = d.p;
  for (const k in obj(d.got)) if (AWD[k]) f.aw.got[k] = 1;
  f.aw.pl = num(d.pl, 0, 1e6, 0);
  f.aw.ha = num(d.ha, 0, 1e6, 0);
  f.aw.lt = num(d.lt, 0, 2 ** 20, 0);
  f.aw.g = num(d.g, 0, 9, 0);
  if (d.rc) f.aw.rc = num(d.rc, 3, 20, 9);
}

// ==== 部品 ====
const awR = (a, b) => a + Math.random() * (b - a),
  awY = (x, z) => (P.biome == 'city' || P.mt?.deep ? critY(x, z) : Math.max(critY(x, z), -0.05)),
  awWet = () => height(P.pos.x, P.pos.z) < -0.8 && !dimOf(P.pos.x),
  awIsle = () => !dimOf(P.pos.x) && P.biome != 'cloud' && P.biome != 'sky',
  // 前へ d、右へ s、上へ h の 場所（むきは 技を 出したとき）
  awAt = (d, s = 0, h = 0, yaw = aw.yaw, o = aw.o) => {
    const x = o.x + Math.sin(yaw) * d - Math.cos(yaw) * s,
      z = o.z + Math.cos(yaw) * d + Math.sin(yaw) * s;
    return V3(x, awY(x, z) + h, z);
  },
  awMat = (o = {}) => M_('#ffffff', { v: 1, e: 0.03, r: 0.6, ...o }),
  awG = {},
  awGeo = (k, f) => {
    if (!awG[k]) (awG[k] = merge(f(Kata()))), (awG[k].userData.c = 1);
    return awG[k];
  },
  awMesh = (k, f, m) => {
    const o = new T.Mesh(awGeo(k, f), m || awMat());
    o.castShadow = true;
    return o;
  },
  // 島の 木や岩を かりる
  awHid = (q) => q.hd || (yHide(q, 1), (q.hd = q.awh = 1), (clS.x = 1e9)),
  awShow = (q) => q.awh && (yHide(q, 0), (q.hd = q.awh = 0), (clS.x = 1e9)),
  awProp = (q) => {
    const m = new T.Mesh(q.s.full, q.s.im.material);
    q.s.full.userData.c = 1;
    m.castShadow = true;
    m.position.set(q.x, q.y, q.z);
    m.rotation.y = q.r;
    return m;
  },
  // 生きもの・伝説の 小さな形
  awCrit = (k, s = 1.45) => {
    const o = awMesh('c_' + k, () => critGeo(k));
    o.userData.s = s;
    return o;
  },
  awNote = (n, v = 0.12, l = 0.4, w = 'triangle', at = 0) =>
    Snd.note(261.63 * 2 ** (n / 12), (Snd.x?.currentTime || 0) + at, l, v, w),
  awArp = (L, w) => L.forEach((n, i) => awNote(n, 0.09, 0.45, w || 'sine', i * 0.08)),
  awSay = (s) => ((awMsg = s), (awMsgT = 2.6)),
  AWC = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19],
  AWRB = ['#ff8fa8', '#ffb46b', '#ffe06b', '#a5e887', '#7fd8f0', '#8fa8ff', '#c9a0ff', '#ff9fe0'];
// 出す・けす
function awAdd(m, o = {}) {
  scene.add(m);
  const e = { m, t: 0, s: o.s ?? m.userData.s ?? 1, L: o.L ?? 1e9, f: o.f, pop: o.pop ?? 1 };
  if (e.pop) m.scale.setScalar(0.001);
  aw.M.push(e);
  return e;
}
const awDrop = (m) => {
  scene.remove(m);
  m.traverse((o) => {
    if (o.geometry && !o.geometry.userData.c) o.geometry.dispose();
    if (o.material?.fog === false || o.material?.isShaderMaterial) o.material.dispose();
    if (o.isInstancedMesh) o.dispose();
  });
};
const awDel = (e) => {
  const i = aw ? aw.M.indexOf(e) : -1;
  if (i >= 0) aw.M.splice(i, 1);
  awDrop(e.m);
};
const awEach = (f) => aw.S.push(f), // 毎コマ。false を 返したら おわり
  awEnd = (f) => aw.E.push(f), // さいごに かならず
  awIn = (s, f) => aw.T.push([aw.t + s, f]),
  awPuff = (p, n, c, o) => puff(p, n, c, { s: 4, vy: 3, l: 1.1, ...o });
// 足場
function awPlat(p) {
  platforms.push(p);
  awEnd(() => awOffPlat(p));
  return p;
}
const awOffPlat = (p) => {
  const i = platforms.indexOf(p);
  if (i >= 0) platforms.splice(i, 1);
};
// だれかが そばに いるか（うぱ・2人目・相棒）
const awNear = (q, r = 2, h = 3.2) =>
  (aw.tap && hyp(aw.tap.x - q.x, aw.tap.z - q.z) < 1 && Math.abs(aw.tap.y - q.y) < 3) ||
  (hyp(q.x - P.pos.x, q.z - P.pos.z) < r && q.y - P.pos.y > -1.6 && q.y - P.pos.y < h) ||
  p2near(q.x, q.y - 0.7, q.z, r) ||
  (awP?.on && hyp(q.x - awP.x, q.z - awP.z) < r * 0.8 && Math.abs(q.y - awP.y - 0.6) < h);
// もらう（1回の 技で、しんじゅ20・素材10まで）
function awGive(k, n = 1) {
  if (k == 'pearl') {
    n = Math.min(n, 20 - aw.pn);
    if (n <= 0) return;
    aw.pn += n;
    getPearl(n * (fxOn('pearl') ? 2 : 1));
  } else {
    n = Math.min(n, 10 - aw.mn);
    if (n <= 0) return;
    aw.mn += n;
    const nw = !(k in S.mat);
    addMat(k, n);
    nw ? toast(`あたらしい素材「${MAT[k][0]}」を 見つけた！`) : matSay(k, n);
  }
}
const awK = (q = 0.45, rare) => (Math.random() < q ? 'pearl' : npPick(rare));
// ひろえる もの。v: とび出す 速さ、y: おちる所（なければ 地面）
function awItem(k, at, o = {}) {
  const m = npThing(k == 'big' ? 'pearl' : k),
    s = k == 'big' ? 2 : k == 'pearl' ? 1.05 : 1.2;
  m.position.copy(at);
  const e = awAdd(m, { s, L: o.L });
  e.v = o.v?.clone() || null;
  e.k = k;
  e.o = Math.random() * 9;
  aw.N++;
  awEach((dt, t) => {
    if (!aw.M.includes(e)) return aw.N--, false;
    const q = m.position;
    m.rotation.y = t * 1.4 + e.o;
    if (o.hold?.(e, dt, t)) return;
    if (e.v) {
      e.v.y -= (o.g ?? 15) * dt;
      q.addScaledVector(e.v, dt);
      const y = (o.y ?? awY(q.x, q.z)) + 0.55;
      if (q.y < y && e.v.y < 0) {
        q.y = y;
        if (e.v.y < -4) (e.v.y *= -0.4), (e.v.x *= 0.5), (e.v.z *= 0.5);
        else e.v = null;
      }
    } else q.y += Math.sin(t * 2 + e.o) * 0.0025;
    if (e.t < (o.wait ?? 0.4) || !awNear(q, o.r ?? (P.mt ? 2.2 : 1.7))) return;
    awDel(e);
    aw.N--;
    if (o.get) o.get(e);
    else {
      awGive(k == 'big' ? 'pearl' : k, o.n ?? (k == 'big' ? 5 : 1));
      Snd.play('pearl');
    }
    awPuff(q, 9, ['#fff', '#ffd3e6', '#ffe27a'], { s: 2.2, sz: 0.16 });
    return false;
  });
  return e;
}
// 地面や 水から ふき出す
function awBurst(L, at = awAt(0), sp = 5) {
  L.forEach((k, i) => {
    const a = (i / L.length) * TAU + Math.random();
    awItem(k, at.clone().setY(at.y + 0.6), { v: V3(Math.sin(a) * sp, awR(9, 12), Math.cos(a) * sp), wait: 0.8 });
  });
  awPuff(at, 40, [...dirtC(), '#fff'], { s: 6, vy: 7, g: 10 });
  Snd.note(120, 0, 0.4, 0.16, 'triangle', 50);
}
// まわりの よい場所を n こ
function awSpots(n, r0, r1, gap = 3.4, ok = (x, z) => height(x, z) > 0.3 || P.biome == 'city', at = aw.o) {
  const L = [];
  for (let i = 0; i < 400 && L.length < n; i++) {
    const a = Math.random() * TAU,
      d = awR(r0, r1),
      x = at.x + Math.cos(a) * d,
      z = at.z + Math.sin(a) * d,
      y = awY(x, z);
    if (!ok(x, z) || Math.abs(y - at.y) > 14 + d * 0.3 || L.some((q) => hyp(q.x - x, q.z - z) < gap)) continue;
    L.push(V3(x, y, z));
  }
  return L;
}
const awSea = (x, z) => height(x, z) < -1,
  awAny = () => true,
  awRing = (n, r, o = P.pos) =>
    range(n).map((i) =>
      V3(
        o.x + Math.sin((i / n) * TAU) * r,
        awY(o.x + Math.sin((i / n) * TAU) * r, o.z + Math.cos((i / n) * TAU) * r),
        o.z + Math.cos((i / n) * TAU) * r,
      ),
    );
// とぶ
function awUp(v) {
  P.vel.y = v;
  P.ground = false;
  P.air = 0.2;
  P.jumps = 1;
  if (P.mt) P.mt.deep = 0;
  P.swim = false;
  if (awP) awP.hv = v * 0.6;
}
// 画面の 泡に さわる
function awTap(x, y) {
  if (!aw) return false;
  const v = V3(),
    u = V3().setFromMatrixColumn(cam.matrixWorld, 1);
  for (const e of aw.M) {
    if (e.m.geometry !== npG || e.m.position.distanceTo(P.pos) > 30 || e.t < 0.5) continue;
    v.copy(e.m.position).project(cam);
    if (v.z > 1) continue;
    const sx = (v.x * 0.5 + 0.5) * VW,
      sy = (-v.y * 0.5 + 0.5) * VH;
    v.copy(e.m.position).addScaledVector(u, e.m.scale.x).project(cam);
    if (hyp(sx - x, sy - y) > Math.max(26, hyp((v.x * 0.5 + 0.5) * VW - sx, (-v.y * 0.5 + 0.5) * VH - sy))) continue;
    aw.tap = e.m.position.clone();
    return true;
  }
  return false;
}
// まっすぐ とばす
function awDash(v, vy, T_, cols = ['#fff', '#ffe27a'], end) {
  const a = P.yaw;
  let t0 = 0;
  awUp(Math.max(vy, 2));
  awEach((dt) => {
    t0 += dt;
    const on = t0 < T_ && P.mt;
    P.stun = on ? 0.1 : 0;
    if (!on) return end?.(), false;
    P.vel.x = Math.sin(a) * v;
    P.vel.z = Math.cos(a) * v;
    P.vel.y = Math.max(P.vel.y, vy * (1 - t0 / T_));
    awPuff(V3(P.pos.x - Math.sin(a) * 2, P.pos.y + 1, P.pos.z - Math.cos(a) * 2), 4, cols, {
      s: 1.6,
      vy: 1,
      g: 0,
      r: 0.8,
      sz: 0.4,
    });
  });
}
const awStop = () => (P.vel.set(0, 0, 0), (P.ground = true), (P.air = 0), (P.swim = false));
// 点から 点へ、つぎつぎ とびうつる
function awHop(L, T_ = 0.2, bolt = 1, done, wait = 0.12) {
  if (!L.length) return;
  let i = 0,
    a = P.pos.clone(),
    k = 0,
    w = 0;
  const go = () => {
    a = P.pos.clone();
    k = 0;
    P.yaw = Math.atan2(L[i].x - a.x, L[i].z - a.z);
    if (bolt) dnBolt(a.clone().setY(a.y + 1), L[i].clone().setY(L[i].y + 1), 0.5, 0.14);
    awNote(AWC[i % 12] + 12, 0.1, 0.2, bolt ? 'sawtooth' : 'triangle');
  };
  go();
  awEach((dt) => {
    if (w > 0) return (w -= dt), awStop(), void (w <= 0 && (++i < L.length ? go() : 0));
    if (i >= L.length) return (P.ground = false), (P.air = 0.2), done?.(), false;
    k = Math.min(1, k + dt / T_);
    awStop();
    P.pos.lerpVectors(a, L[i], k);
    if (!bolt) P.pos.y += Math.sin(k * Math.PI) * Math.min(7, a.distanceTo(L[i]) * 0.25);
    if (k >= 1) {
      awPuff(L[i], 16, bolt ? ['#ffe25a', '#fff', '#8f9af0'] : ['#fff', '#ffd6ec'], { s: 4 });
      w = wait;
    }
  });
}
// 近くの 高い所（木・岩・家）
const awTops = (R, n, cone) => {
  const p = P.pos,
    L = [];
  for (const c of dnCols(p.x, p.z, R)) {
    const d = hyp(c.x - p.x, c.z - p.z);
    if (d < 5 || d > R || c.r > 3.4 || c.tp === null) continue;
    if (
      cone &&
      Math.abs(
        Math.atan2(Math.sin(Math.atan2(c.x - p.x, c.z - p.z) - P.yaw), Math.cos(Math.atan2(c.x - p.x, c.z - p.z) - P.yaw)),
      ) > cone
    )
      continue;
    L.push([d, c]);
  }
  L.sort((a, b) => a[0] - b[0]);
  const o = [];
  for (const [, c] of L) {
    if (o.length >= n) break;
    if (o.some((q) => hyp(q.x - c.x, q.z - c.z) < 7)) continue;
    const y = dnTop(c);
    if (y != null && Math.abs(y - p.y) < 45) o.push(Object.assign(V3(c.x, y + 0.1, c.z), { c }));
  }
  return o;
};
// 木の てっぺんに 立てるように
const awStand = (q) => q.c && dnPerch(q.x, q.z, q.y, Math.max(1.5, q.c.r * 0.8), 20, null, q.c);
// はずむ 台
function awPads(L, v, f, r = 2.1) {
  L.forEach((e, i) => {
    const q = e.m.position,
      h = e.h ?? 1,
      p = awPlat({ x: q.x, z: q.z, y: q.y + h, r });
    let cd = 0;
    awEach((dt, t) => {
      cd -= dt;
      p.x = q.x;
      p.z = q.z;
      p.y = q.y + h;
      if (cd > 0) return void (e.sq = lerp(e.sq || 0, 0, dt * 6));
      const on = (o) => hyp(o.x - q.x, o.z - q.z) < r && Math.abs(o.y - p.y) < 0.5;
      if (!(on(P.pos) && P.vel.y <= 0.5)) return;
      cd = 0.45;
      e.n = (e.n || 0) + 1;
      if (v) awUp(typeof v == 'function' ? v(e, i) : v);
      awPuff(V3(q.x, p.y, q.z), 14, ['#fff', AWRB[i % 8]], { s: 3 });
      f ? f(i, e) : (awNote(AWC[i % 12] + 12, 0.14), Snd.play('dbl'));
    });
  });
}
// じゅんに くぐる 輪
function awGates(L, o = {}) {
  let i = 0,
    n = 0;
  const E = L.map((p, j) => {
    const m = new T.Mesh(o.geo || tor(o.R || 2.5, 0.16, 10, 40), o.mat?.(j) || M_(o.c || AWRB[j % 8], { e: 0.7 })),
      q = L[j + 1] || L[j - 1];
    m.position.copy(p);
    if (!o.flat) m.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
    else m.rotation.x = Math.PI / 2;
    return awAdd(m, { s: 1, f: (m, t, dt, k) => m.scale.setScalar(k * (j == i ? 1 + Math.sin(t * 6) * 0.06 : 0.82)) });
  });
  awEach(() => {
    if (i >= L.length) return false;
    // 1つくらい ぬかしても、つぎへ すすめる
    for (const j of o.any ? range(L.length) : [i, i + 1, i + 2]) {
      const e = E[j];
      if (!e || e.ok || !awNear(L[j], (o.R || 2.5) + 0.9, 4.5)) continue;
      e.ok = 1;
      n++;
      awDel(e);
      if (!o.any) for (let q = i; q < j; q++) E[q].ok || ((E[q].ok = 1), awDel(E[q]));
      i = o.any ? E.filter((q) => q.ok).length : j + 1;
      awPuff(L[j], 20, [o.c || AWRB[j % 8], '#fff'], { s: 5 });
      awNote(AWC[(n - 1) % 12] + 12, 0.14);
      o.f?.(j, n);
      if (i >= L.length) return o.done?.(n), false;
      break;
    }
    aw.txt = o.txt ? o.txt(n, L.length) : `${n} / ${L.length}`;
  });
  return E;
}
// ならんで 競走。m: あいて
function awRace(M, D, sp, win, lose) {
  const a = P.yaw,
    O = P.pos.clone(),
    at = (d, s) => {
      const x = O.x + Math.sin(a) * d - Math.cos(a) * s,
        z = O.z + Math.cos(a) * d + Math.sin(a) * s;
      return V3(x, awY(x, z), z);
    },
    g = new T.Mesh(tor(4, 0.22, 10, 48), M_('#ffe06b', { e: 0.8 }));
  g.position.copy(at(D, 0)).y += 2.6;
  g.rotation.y = a;
  awAdd(g);
  awAdd(awBeam('#ffe06b', 26)).m.position.copy(at(D, 0));
  let t0 = -1.6,
    hit = 0;
  M.forEach((m, i) => (m.position.copy(at(1, 3.2 + i * 2)), (m.rotation.y = a), awAdd(m)));
  awSay('よーい……');
  awEach((dt, t) => {
    const w = t0;
    t0 += dt;
    if (t0 < 0) return awStop(), (P.yaw = a), void (w < -0.8 && t0 >= -0.8 && awNote(7, 0.14));
    if (w < 0) awNote(19, 0.16, 0.6), awSay('ドン！');
    M.forEach((m, i) => {
      const d = Math.min(D, 1 + t0 * (sp - i * 0.8) * (1 + Math.sin(t0 * 1.3 + i * 2) * 0.1));
      m.position.copy(at(d, 3.2 + i * 2)).y += Math.abs(Math.sin(t0 * 9 + i)) * 0.5;
      m.hg = d;
    });
    aw.txt = `ゴールまで ${Math.max(0, Math.round(hyp(g.position.x - P.pos.x, g.position.z - P.pos.z)))}m`;
    if (awNear(g.position, 5, 9)) hit = 1;
    else if (M[0].hg >= D) hit = 2;
    if (!hit) return;
    aw.txt = '';
    awPuff(g.position, 60, AWRB, { s: 8, vy: 6 });
    Snd.play(hit == 1 ? 'win' : 'pearl');
    hit == 1 ? win(t0) : lose(t0);
    awIn(3, awStopAll);
    return false;
  });
}
// 1つを えらぶ。ok: あたりの 番号
function awPick(L, ok, f, r = 2.2) {
  awEach(() => {
    for (let i = 0; i < L.length; i++)
      if (!L[i].no && awNear(L[i].m.position, r, 4)) {
        L[i].no = 1;
        return f(i, i == ok, L[i]);
      }
  });
}
// おちてくる ものを うけとめる
function awCatch(T_, f, done, every = 0.7) {
  let n = 0,
    w = 0,
    t0 = T_;
  awEach((dt) => {
    t0 -= dt;
    aw.txt = `のこり ${Math.max(0, Math.ceil(t0))}　とった数 ${n}`;
    if (t0 <= 0) return (aw.txt = ''), done(n), false;
    if ((w -= dt) > 0 || t0 < 1.5) return;
    w = every;
    const a = Math.random() * TAU,
      d = Math.sqrt(Math.random()) * 9,
      k = f();
    awItem(k, V3(P.pos.x + Math.cos(a) * d, P.pos.y + 14, P.pos.z + Math.sin(a) * d), {
      v: V3(0, -3, 0),
      g: 5,
      L: 5,
      get: () => {
        if (k == 'uni') (n = Math.max(0, n - 2)), Snd.play('no'), awSay('ちくっ！ −2');
        else n++, awNote(AWC[n % 12] + 12, 0.12);
      },
    });
  });
}
// 列になって ついてくる
function awFollow(L, o = {}) {
  const tr = range(60).map((i) => V3(P.pos.x - Math.sin(P.yaw) * i * 0.5, P.pos.y, P.pos.z - Math.cos(P.yaw) * i * 0.5));
  const E = L.map((m, i) => {
    const a = Math.random() * TAU;
    m.position.set(
      P.pos.x + Math.cos(a) * 9,
      awY(P.pos.x + Math.cos(a) * 9, P.pos.z + Math.sin(a) * 9),
      P.pos.z + Math.sin(a) * 9,
    );
    return { m, i, e: null };
  });
  awEach((dt, t) => {
    if (hyp(tr[0].x - P.pos.x, tr[0].z - P.pos.z) > 0.5) tr.unshift(P.pos.clone()), (tr.length = Math.min(tr.length, 90));
    E.forEach((c) => {
      const i = c.i;
      if (aw.t < i * (o.join ?? 0.3)) return;
      if (!c.e) (c.e = awAdd(c.m)), o.in?.(i, c.m), awPuff(c.m.position, 12, ['#fff', AWRB[i % 8]], { s: 3 });
      const q = tr[Math.min(tr.length - 1, Math.round((o.first ?? 5) + i * (o.gap ?? 2.6) * 2))],
        m = c.m.position,
        k = 1 - Math.exp(-dt * 4),
        dx = q.x - m.x,
        dz = q.z - m.z;
      if (hyp(dx, dz) > 40) m.copy(q);
      m.x += dx * k;
      m.z += dz * k;
      const wy = o.sea ? (P.mt?.deep ? q.y + Math.sin(t * 2 + i) * 0.5 : -0.25 + Math.sin(t * 2.2 + i) * 0.3) : awY(m.x, m.z);
      m.y =
        lerp(
          m.y,
          o.fly ? q.y + o.fly + Math.sin(t * 2 + i) * 0.3 : Math.max(wy, o.sea ? -99 : q.y - 3 < wy ? wy : q.y),
          1 - Math.exp(-dt * 8),
        ) + (o.sea || o.fly ? 0 : Math.abs(Math.sin(t * 7 + i)) * 0.06);
      if (hyp(dx, dz) > 0.2)
        c.m.rotation.y +=
          Math.atan2(Math.sin(Math.atan2(dx, dz) - c.m.rotation.y), Math.cos(Math.atan2(dx, dz) - c.m.rotation.y)) *
          Math.min(1, dt * 7);
      o.f?.(c.m, i, dt, t);
    });
  });
  return E;
}
// 輪になって おどる
function awDance(L, r, o = {}) {
  L.forEach((m, i) => {
    m.userData.i = i;
    awAdd(m, {
      f: (m, t) => {
        const a = (i / L.length) * TAU + t * (o.v ?? 0.5),
          c = o.at || P.pos,
          x = c.x + Math.sin(a) * r,
          z = c.z + Math.cos(a) * r;
        m.position.set(x, (o.y ? o.y(x, z) : awY(x, z)) + Math.abs(Math.sin(t * 5 + i)) * (o.hop ?? 0.3), z);
        m.rotation.y = o.out ? a + Math.PI / 2 : a + Math.PI;
      },
    });
  });
}
// のりもの: 上に のったまま、むいた方へ すすむ。とぶと おりる
function awDrive(m, o) {
  const q = V3(P.pos.x, 0, P.pos.z);
  let on = 1,
    yaw = P.yaw,
    v = 0,
    y = null;
  const e = awAdd(m);
  m.rotation.order = 'YXZ';
  awEach((dt, t) => {
    if (!on) return;
    const w = hyp(P.vel.x, P.vel.z) > 1.5 ? 1 : 0;
    if (w) yaw += Math.atan2(Math.sin(P.yaw - yaw), Math.cos(P.yaw - yaw)) * Math.min(1, dt * (o.turn ?? 2.6));
    const sp = typeof o.sp == 'function' ? o.sp(dt, t) : o.sp;
    v = lerp(v, w || o.auto ? sp : 0, 1 - Math.exp(-dt * 2));
    const nx = q.x + Math.sin(yaw) * v * dt,
      nz = q.z + Math.cos(yaw) * v * dt;
    if (!o.ok || o.ok(nx, nz)) (q.x = nx), (q.z = nz);
    else v *= 0.5;
    if (dimOf(q.x) != aw.dm || hyp(q.x, q.z) > 930) return (on = 0), void awStopAll();
    const ty = o.y(q.x, q.z, aw.t, dt, y ?? P.pos.y);
    y = y == null ? ty : lerp(y, ty, 1 - Math.exp(-dt * (o.ky ?? 4)));
    m.position.set(q.x, y, q.z);
    m.rotation.y = yaw + (o.ry?.(t) || 0);
    o.f?.(m, v, dt, t, yaw);
    if ((o.deep ? K.Space || In.held || GP[0].a : P.vel.y > 4) && aw.t > 0.8 && !o.lock)
      return (on = 0), awUp(o.jump ?? 14), void (o.off ? o.off(e) : awIn(0.6, awStopAll));
    awStop();
    P.pos.set(q.x, y + o.top, q.z);
    if (o.deep && P.mt) P.swim = y < -1.5;
  });
  return { q, e, v: () => v, yaw: () => yaw, off: () => (on = 0) };
}
// いろ・天気・季節
function awTint(c, k = 0.5, z = c) {
  const a = C(c),
    b = C(z);
  awEach(() => {
    const e = k * clamp(aw.t / 1.5) * clamp((aw.L - aw.t) / 1.5);
    U.hor.value.lerp(a, e);
    U.zen.value.lerp(b, e);
    scene.fog.color.copy(U.hor.value);
  });
}
function awWx(w, snow = 0) {
  if (!aw.wx) {
    const s = { wx: G.wx, d: G.dsnow, r: G.drain };
    aw.wx = 1;
    awEnd(() => ((G.wx = s.wx), (G.dsnow = s.d), (G.drain = s.r)));
  }
  G.wx = w;
  G.dsnow = snow;
  G.drain = w == 2 ? 1 : 0;
}
// 光の はしら
const awBeam = (c, h = 30, r = 0.9) => {
  const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 18, 1, true).translate(0, h / 2, 0), dnGlow(c, 0.4));
  m.userData.s = 1;
  return m;
};
const awMark = (L, c = '#ffe27a', h = 30) => L.map((p) => (awAdd(Object.assign(awBeam(c, h))).m.position.set(p.x, p.y, p.z), p));
const awHana = (p, c, n = 80) => {
  puff(p, n, [c, c, '#fff'], { s: 15, vy: 3, g: 3, l: 1.9, sz: 0.8, r: 0.5 });
  Snd.note(95, 0, 0.5, 0.15, 'triangle', 40);
  Snd.note(1300 + Math.random() * 500, (Snd.x?.currentTime || 0) + 0.12, 0.3, 0.03);
};
// 生える
const awGrow = (m, at, T_ = 1.2, s = 1) => {
  m.position.copy(at);
  m.rotation.y = Math.random() * TAU;
  const e = awAdd(m, {
    f: (m, t, dt, k) => {
      const g = sstep(0, T_, t) * clamp(Math.min(e.L - t, aw.L - aw.t) / 0.5);
      m.scale.set(Math.max(0.001, g ** 1.5 * s), Math.max(0.001, g * s), Math.max(0.001, g ** 1.5 * s));
    },
  });
  awPuff(at, 14, [...dirtC(), '#fff'], { s: 3, vy: 4, g: 9 });
  return e;
};
// 走ったあとに 季節・花
function awPaint(s, r, cols) {
  let l = P.pos.clone().setY(1e9);
  awEach(() => {
    if (hyp(l.x - P.pos.x, l.z - P.pos.z) < r * 0.35) return;
    l = P.pos.clone();
    sePaint(l.x, l.z, r, s);
    awPuff(V3(l.x, Math.max(height(l.x, l.z), 0) + 1, l.z), 14, cols || ELS[s][2], { s: 6, vy: 4, l: 1.6, r: 2 });
  });
}
const awFlowers = (at, r, n, cs) => {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      d = Math.sqrt((i + 0.5) / n) * r,
      x = at.x + Math.cos(a) * d,
      z = at.z + Math.sin(a) * d,
      y = critY(x, z);
    if (y > 0.2 || P.biome == 'city') elFlower(x, z, y, 1.2, cs ? cs[i % cs.length] : null);
  }
};
// 乗っている子の 力を、しばらく かえる
function awMod(o) {
  const m = P.mt,
    d = m.d;
  m.d = { ...d, ...o };
  awEnd(() => P.mt === m && (m.d = d));
}
// とぶたびに
function awJump(f) {
  let j = P.jumps,
    n = 0;
  awEach(() => {
    if (P.jumps > j) f(++n);
    else if (!P.jumps && P.ground) n = 0;
    j = P.jumps;
  });
}
// うぱの 分身
const awUps = [];
const awUpa = (i, skin = 'mint') => {
  const h = (awUps[i] ||= new Axolotl());
  h.setSkin?.(skin);
  h.g.userData.h = h;
  h.g.userData.s = 1;
  return h.g;
};
const awUpaStep = (g, dt, v) =>
  g.userData.h.animate(dt, { speed: v, air: false, swim: false, glide: false, dance: v < 0, vy: 0, turn: 0 });
// 伝説の もう1ぴき（置物の形）
const awTwin = (k, s = 2.1) => awCrit('x_' + k, s);
// 宝箱
const awChests = (R) =>
  chests
    .filter((h) => !h.open && h.i < 1e9 && hyp(h.x - P.pos.x, h.z - P.pos.z) < R && dimOf(h.x) == dimOf(P.pos.x))
    .sort((a, b) => hyp(a.x - P.pos.x, a.z - P.pos.z) - hyp(b.x - P.pos.x, b.z - P.pos.z));
const awBox = (c = '#a8623c') =>
  awMesh('box' + c, () => [
    part(box(1.1, 0.55, 0.75), { c, t: '#' + C(c).lerp(C('#fff'), 0.25).getHexString(), p: [0, 0.28, 0] }),
    part(cyl(0.38, 0.38, 1.1, 18), { c, t: '#ffe6b0', p: [0, 0.55, 0], r: [0, 0, Math.PI / 2] }),
    ...[-0.42, 0.42].map((x) => part(box(0.12, 0.6, 0.79), { c: '#ffcf4d', p: [x, 0.28, 0] })),
    part(box(0.22, 0.26, 0.1), { c: '#ffe27a', p: [0, 0.6, 0.38] }),
  ]);

// 171こ ぜんぶ 見つけた しるし
ITEMS.awk = {
  n: '合わせ技の かんむり',
  s: 'head',
  build: (f) => {
    const g = new T.Group();
    g.add(mesh(tor(0.36, 0.05, 8, 36).rotateX(Math.PI / 2), M_('#ffcf4d', { e: 0.25, r: 0.25 })));
    AWRB.forEach((c, i) => {
      const a = (i / 8) * TAU;
      g.add(
        mesh(cone(0.07, 0.24, 8), M_('#ffcf4d', { e: 0.25, r: 0.25 }), [Math.sin(a) * 0.36, 0.13, Math.cos(a) * 0.36]),
        mesh(sph(0.06, 12, 9), M_(c, { e: 0.5 }), [Math.sin(a) * 0.36, 0.28, Math.cos(a) * 0.36]),
      );
    });
    g.position.set(...[0, 0.62, 0]);
    f('head', g);
  },
};

// ==== 技を 出す ====
function awStopAll(quiet) {
  const a = aw;
  if (!a) return;
  aw = null;
  P.stun = 0;
  for (const f of a.E.reverse())
    try {
      f();
    } catch (e) {
      console.error(e);
    }
  for (const e of a.M) awDrop(e.m);
  if (quiet !== 1) hud();
  awHud();
}
const awCan = () =>
  P.mt &&
  awP?.on &&
  !P.room &&
  !P.ride &&
  !P.fish &&
  !talk.on &&
  !panel &&
  !bs &&
  !YD &&
  !G.mini &&
  !G.sky6 &&
  !G.fly7 &&
  !wtF &&
  !gas &&
  !hole &&
  !P.mt.dig &&
  !DNX?.o &&
  !frozen();
function awGo() {
  if (!P.mt) return;
  if (!S.aw.p || S.aw.p == P.mt.k) return openPanel('aw');
  if (!awP?.on) return toast('相棒は、いまは 来られないみたい');
  if (!awCan()) return toast(DNX?.o ? 'いまは、出会いに 集中しよう' : 'いまは 合わせ技を 出せないみたい');
  const k = awKey(P.mt.k, awP.k),
    D = AWD[k];
  awStopAll(1);
  const yw = P.yaw;
  aw = { k, t: 0, L: 20, M: [], S: [], E: [], T: [], txt: '', o: P.pos.clone(), yaw: yw, pn: 0, mn: 0, N: 0, dm: dimOf(P.pos.x) };
  const r = AWT[k]();
  if (typeof r == 'string') {
    awStopAll(1);
    Snd.play('no');
    awP.sh = 1.2;
    return toast(`「${D[0]}」は、${r}`);
  }
  const c = V3((P.pos.x + awP.x) / 2, P.pos.y + 2, (P.pos.z + awP.z) / 2);
  puff(c, 50, AWRB, { s: 7, vy: 4, l: 1.2 });
  awArp([0, 7, 12, 16], 'triangle');
  awP.hv = Math.max(awP.hv, 6);
  const nw = !S.aw.got[k];
  if (nw) {
    S.aw.got[k] = 1;
    S.pearls += 10;
    const n = Object.keys(S.aw.got).length;
    toast(`はじめての 合わせ技「${D[0]}」！ しんじゅ +10（${n} / 171）`);
    const g = [
      [30, 300],
      [80, 800],
      [130, 1500],
      [171, 3000],
    ][S.aw.g];
    if (g && n >= g[0]) {
      S.aw.g++;
      S.pearls += g[1];
      if (n == 171) giveItem('awk');
      setTimeout(() => (Snd.play('win'), toast(`合わせ技を ${g[0]}こ 見つけた！ しんじゅ +${g[1]}`)), 1800);
    }
    save(1);
  } else awSay(D[0] + '！');
  hud();
  awHud();
}
function awStep(dt, t) {
  awFollowP(dt, t);
  if (aw) {
    const a = aw;
    a.t += dt;
    if (!P.mt || P.room || P.ride || bs || dimOf(P.pos.x) != a.dm || a.t >= a.L) awStopAll();
    else {
      for (let i = 0; i < a.T.length && aw === a; i++) if (a.T[i] && a.t >= a.T[i][0]) a.T.splice(i--, 1)[0][1]();
      for (let i = 0; i < a.S.length && aw === a; i++) if (a.S[i](dt, t) === false && aw === a) a.S.splice(i--, 1);
      a.tap = null;
      if (aw === a)
        for (let i = a.M.length - 1; i >= 0; i--) {
          const e = a.M[i];
          e.t += dt;
          if (e.t > e.L) {
            awDel(e);
            continue;
          }
          const k = Math.max(0.001, Math.min(1, e.t / 0.4) * clamp(Math.min(e.L - e.t, a.L - a.t) / 0.5));
          if (e.pop) e.m.scale.setScalar(k * e.s);
          e.f?.(e.m, e.t, dt, k * e.s);
          if (aw !== a) break;
        }
    }
  }
  awMsgT = Math.max(0, awMsgT - dt);
  if (tick % 6 == 1) awHud();
}

// ==== 相棒 ====
function awFollowP(dt, t) {
  const k = S.aw.p,
    want = !!P.mt && k && S.book[k] && k != P.mt.k && !P.room && !P.ride && !P.mt.d.roll && !oj;
  if (awP && (!want || awP.k != k)) {
    scene.remove(awP.m.q);
    if (awP.m.den) awP.m.in.remove(awP.m.den.g);
    else awP.m.q.traverse((o) => o.geometry?.dispose());
    awP = null;
  }
  if (!want) return;
  if (!awP) {
    const m = mythModel(k, MOUNTS[k].s, 0);
    scene.add(m.q);
    awP = { k, m, x: P.pos.x, y: P.pos.y, z: P.pos.z, yaw: P.yaw, ox: 0, oz: 0, hv: 0, h: 0, v: 0 };
    awPuff(V3(P.pos.x, P.pos.y + 1, P.pos.z), 20, ['#fff', '#ffe27a']);
  }
  const a = awP,
    m = a.m,
    D = MOUNTS[k],
    big = k == 'x_oji' ? 9 : k == 'x_mok' ? 5.4 : 4.3;
  a.on = !P.mt.dig;
  m.q.visible = a.on;
  if (!a.on) return;
  // 2人目は、相棒を すこし 動かせる
  if (P2.on && !talk.on && !panel) {
    const I = P2.In,
      g = GP[1],
      ix = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0) + I.x + g.x,
      iy = (K.ArrowUp ? 1 : 0) - (K.ArrowDown ? 1 : 0) + I.y + g.y,
      fx = -Math.sin(Cam.yaw),
      fz = -Math.cos(Cam.yaw);
    a.ox = clamp(a.ox + (fx * iy - fz * ix) * dt * 14, -11, 11);
    a.oz = clamp(a.oz + (fz * iy + fx * ix) * dt * 14, -11, 11);
    if (Math.abs(ix) + Math.abs(iy) < 0.1) (a.ox *= 1 - dt * 0.3), (a.oz *= 1 - dt * 0.3);
    if (I.jump > 0 && a.h < 0.1) (a.hv = 11), (I.jump = 0), Snd.play('jump');
  } else a.ox = a.oz = 0;
  const wx = P.pos.x - Math.cos(P.yaw) * big - Math.sin(P.yaw) * 0.8 + a.ox,
    wz = P.pos.z + Math.sin(P.yaw) * big - Math.cos(P.yaw) * 0.8 + a.oz,
    e = 1 - Math.exp(-dt * 7),
    x0 = a.x,
    z0 = a.z;
  if (hyp(wx - a.x, wz - a.z) > 45) (a.x = wx), (a.z = wz), (a.y = P.pos.y);
  a.x = lerp(a.x, wx, e);
  a.z = lerp(a.z, wz, e);
  const gy = footing(a.x, a.z, P.pos.y + 1.2),
    ty = P.mt.deep || Math.abs(gy - P.pos.y) > 4 || (!P.ground && P.pos.y - gy > 2) ? P.pos.y : gy;
  a.y = lerp(a.y, ty, 1 - Math.exp(-dt * 9));
  a.hv -= 26 * dt;
  a.h = Math.max(0, a.h + a.hv * dt);
  if (!a.h) a.hv = Math.max(0, a.hv);
  const v = hyp(a.x - x0, a.z - z0) / Math.max(dt, 0.001),
    w = v > 2.5 && P2.on ? Math.atan2(a.x - x0, a.z - z0) : P.yaw;
  a.v = lerp(a.v, v, 0.1);
  a.yaw += Math.atan2(Math.sin(w - a.yaw), Math.cos(w - a.yaw)) * Math.min(1, dt * 7);
  a.sh = Math.max(0, (a.sh || 0) - dt);
  m.q.rotation.set(0, a.yaw, a.sh ? Math.sin(a.sh * 16) * 0.2 : 0);
  m.q.position.set(
    a.x,
    a.y +
      a.h +
      (D.fly || k == 'x_kujira' ? 0.15 + Math.sin(t * 2) * 0.1 : a.v > 2 && !m.den ? Math.abs(Math.sin(t * 10)) * 0.14 : 0),
    a.z,
  );
  flap(m, t, 5);
  if (m.den) {
    if (k == 'x_par')
      (m.den.run = 1),
        (m.den.car.visible = P2.on),
        m.den.car.scale.setScalar(0.82),
        m.den.car.position.set(0, 1.63, -1.5),
        (m.den.fast = clamp(a.v / 16));
    m.den.anim(t);
    m.den.g.position.y = k == 'x_par' ? 0 : m.den.g.position.y + ({ x_rai: -0.22, x_mok: -0.35, x_mir: -0.35 }[k] || 0);
  }
  if (m.oro) {
    const q = {};
    m.oro.H.forEach((h, i) => {
      oroRest(i, q);
      for (const c in q) h[c] = lerp(h[c], q[c], 0.2);
      h.jw = aw ? 1 : 0;
    });
    m.oro.draw(t);
  }
}
// 2人目は 相棒に のる。のれたら true
function awSeat2(o) {
  const a = awP;
  if (!a?.on || !a.m.q.visible) return false;
  const [y, z] = MOUNTS[a.k].at;
  o.position.set(a.x + Math.sin(a.yaw) * z, a.m.q.position.y + y, a.z + Math.cos(a.yaw) * z);
  o.rotation.y = a.yaw;
  o.rotation.x = 0;
  P2.pos.set(a.x, a.y + a.h, a.z);
  P2.yaw = a.yaw;
  return true;
}

// ==== 画面 ====
function awHud() {
  let e = $('#aw');
  if (!e) {
    e = document.createElement('div');
    e.id = 'aw';
    e.innerHTML = '<div><button id="awp"></button><button id="awb"></button></div><p id="awt"></p><p id="aws"></p>';
    $('#hud').append(e);
    $('#awb').onclick = () => ($('#awb').blur(), awGo());
    $('#awp').onclick = () => ($('#awp').blur(), openPanel('aw'));
  }
  const on = !!P.mt && !P.mt.d.roll && friends().length > 1 && !oj,
    p = awP?.on ? awP.k : '';
  e.hidden = !on;
  if (!on) return;
  e.classList.toggle('lo', !!DNB[denKey()] || !!P.mt.d.oro);
  e.classList.toggle('lo2', !!P.mt.d.oro);
  const a = p ? `相棒 ${awName(p)}` : '相棒を えらぶ',
    k = p && awKey(P.mt.k, p),
    b = p ? (S.aw.got[k] ? AWD[k][0] : '合わせ技 ？？？') + (touch ? '' : ' (V)') : '';
  if ($('#awp').textContent != a) $('#awp').textContent = a;
  if ($('#awb').textContent != b) $('#awb').textContent = b;
  $('#awb').hidden = !p;
  const s = aw?.txt || '';
  if ($('#awt').textContent != s) $('#awt').textContent = s;
  const w = awMsgT ? awMsg : '';
  if ($('#aws').textContent != w) $('#aws').textContent = w;
}
MORE.aw = (b) => {
  const fr = friends().filter((k) => k != 'x_yume' || 1),
    me = P.mt?.k || (awSee && awSee != 'all' ? awSee : S.mt) || fr[0],
    n = Object.keys(S.aw.got).length;
  if (fr.length < 2)
    return void (b.innerHTML = '<h2>合わせ技</h2><p>でんせつの なかまが 2体に なると、いっしょに 技を 出せるよ。</p>');
  const see = fr.includes(awSee) ? awSee : me;
  b.innerHTML = `<h2>合わせ技 <small>${n} / 171</small></h2><p>乗っている子の となりに「相棒」が ついてきます。「合わせ技」ボタン（Vキー）で、2体の 技が 出ます。つぎの 技を 出すと、前の 技は 消えます。</p><div class="grid awg">${fr
    .map(
      (k) =>
        `<button class="it" data-p="${k}" aria-pressed="${S.aw.p == k}" ${k == P.mt?.k ? 'disabled' : ''}><canvas data-x="${k}" width="160" height="160"></canvas>${awName(k)}<small>${k == P.mt?.k ? '乗っている' : S.aw.p == k ? '相棒' : '相棒にする'}</small></button>`,
    )
    .join(
      '',
    )}</div>${S.aw.p ? '<button class="mini w" id="awno">相棒は いらない</button>' : ''}<h2>見つけた技 <small>${awName(see)}との 組み合わせ</small></h2><div class="seg awf">${fr
    .map((k) => `<button data-s="${k}" aria-pressed="${k == see}">${awName(k)}</button>`)
    .join('')}</div>${AWK.filter((k) => 'x_' + k != see)
    .map((k) => {
      const q = awKey(see, k),
        D = AWD[q],
        o = S.aw.got[q];
      return `<div class="q ${o ? '' : 'no2'}"><b>${awName(see)} × ${awName(k)}　${o ? D[0] : '？？？'}</b><small>${o ? `${AWKN[D[2]]}　${D[1]}` : S.book['x_' + k] ? 'まだ 出したことが ない' : 'まだ 友だちに なっていない'}</small></div>`;
    })
    .join('')}`;
  for (const e of b.querySelectorAll('[data-p]'))
    e.onclick = () => {
      S.aw.p = S.aw.p == e.dataset.p ? '' : e.dataset.p;
      Snd.play('pearl');
      save(1);
      redraw();
    };
  for (const e of b.querySelectorAll('[data-s]')) e.onclick = () => ((awSee = e.dataset.s), redraw());
  const x = b.querySelector('#awno');
  if (x) x.onclick = () => ((S.aw.p = ''), redraw());
  thumbQ = [...b.querySelectorAll('[data-x]')];
};
