'use strict';
// カナデの 能力: 島の大合奏。歌うと、住人や 生きものが 楽器をもって ついてくる
let gas = null, // { L: 仲間, tr: 通った道, st, n: 16分音符の かず, ... }
  gasCd = 0;
const GASI = ['たいこ', 'すず', 'ベース', 'ふえ', 'もっきん', 'アコーディオン', 'たてごと', 'ラッパ'],
  GASC = ['#ff7f8f', '#ffd24a', '#8f7fe8', '#7fd48a', '#ff9f5a', '#6fb8f5', '#ff9ee0', '#ffe27a'],
  // 曲（オリジナル）: 1小節ずつの 和音と、8分音符の メロディー（. は のばす、- は 休み）
  GASS = [
    {
      bpm: 116,
      ch: [
        [0, 4, 7],
        [7, 11, 14],
        [9, 12, 16],
        [5, 9, 12],
        [0, 4, 7],
        [5, 9, 12],
        [7, 11, 14],
        [0, 4, 7],
      ],
      me: '7 . 4 7 9 . 7 . 11 . 7 11 14 . . - 12 . 9 12 16 . 12 . 9 . 12 9 5 . . - 7 . 9 11 12 . 7 . 9 9 12 14 12 . 9 . 11 . 14 11 7 9 11 14 12 . . . - - - -',
    },
    {
      bpm: 100,
      ch: [
        [9, 12, 16],
        [5, 9, 12],
        [0, 4, 7],
        [7, 11, 14],
        [9, 12, 16],
        [2, 5, 9],
        [4, 8, 11],
        [9, 12, 16],
      ],
      me: '16 . . 14 12 . 9 . 12 . 9 7 9 . . - 7 . 9 12 16 . 14 . 14 . 11 . 7 . . - 16 . 19 16 21 . 19 . 17 . 14 17 14 . 9 . 11 . 12 14 16 . 20 . 21 . . . - - - -',
    },
  ].map((s) => ({ ...s, me: s.me.split(' ') }));
const gasF = (n, o = 0) => 261.63 * 2 ** ((n + o * 12) / 12);
// 楽器の 小さな 形
const gasG = [];
const gasIns = (i) =>
  (gasG[i] ||= merge(
    [
      () => [
        part(cyl(0.32, 0.3, 0.34, 24), { c: '#e2524f', t: '#ff8a7a' }),
        part(cyl(0.33, 0.33, 0.05, 24), { c: '#fff3dc', p: [0, 0.19, 0] }),
        ...[-1, 1].map((s) => part(cyl(0.025, 0.02, 0.4, 8), { c: '#c98f56', p: [s * 0.14, 0.42, 0], r: [0, 0, s * 0.7] })),
      ],
      () => [
        part(new T.SphereGeometry(0.26, 24, 14, 0, TAU, 0, 1.7), { c: '#f2b632', t: '#ffe98a', s: [1, 1.25, 1] }),
        part(tor(0.27, 0.045, 8, 26), { c: '#f2b632', p: [0, -0.04, 0], r: [Math.PI / 2, 0, 0] }),
        part(sph(0.07, 12, 9), { c: '#b8801e', p: [0, -0.1, 0] }),
      ],
      () => [
        part(sph(0.26, 22, 14), { c: '#7a5fd0', t: '#a894f0', p: [0, -0.1, 0], s: [1, 1.1, 0.42] }),
        part(sph(0.2, 20, 12), { c: '#7a5fd0', t: '#a894f0', p: [0, 0.16, 0], s: [1, 1, 0.42] }),
        part(cyl(0.035, 0.045, 0.6, 10), { c: '#6a4632', p: [0, 0.55, 0] }),
      ],
      () => [
        part(cyl(0.055, 0.06, 0.95, 14), { c: '#6fc47c', t: '#c4f0b0', r: [0, 0, 1.15] }),
        part(sph(0.08, 12, 9), { c: '#f2b632', p: [-0.44, -0.19, 0] }),
      ],
      () =>
        range(5).map((i) =>
          part(box(0.11, 0.08, 0.62 - i * 0.08), {
            c: ['#ff7f8f', '#ffb45a', '#ffe05a', '#8fdf8a', '#6fb8f5'][i],
            p: [(i - 2) * 0.145, 0, 0],
            r: [0.5, 0, 0],
          }),
        ),
      () => [
        part(box(0.16, 0.46, 0.3), { c: '#3f8fd8', t: '#8fc8ff', p: [-0.28, 0, 0] }),
        part(box(0.16, 0.46, 0.3), { c: '#3f8fd8', t: '#8fc8ff', p: [0.28, 0, 0] }),
        ...range(4).map((i) => part(box(0.05, 0.42, 0.26), { c: i % 2 ? '#fff' : '#ffd0dc', p: [-0.15 + i * 0.1, 0, 0] })),
      ],
      () => [
        part(tor(0.32, 0.05, 10, 26, Math.PI * 1.25), { c: '#f28ad0', t: '#ffd0ee', r: [0, 0, Math.PI * 0.9] }),
        ...range(4).map((i) =>
          part(cyl(0.012, 0.012, 0.5 - Math.abs(i - 1.5) * 0.06, 6), { c: '#fff6c0', p: [(i - 1.5) * 0.11, 0, 0] }),
        ),
      ],
      () => [
        part(cyl(0.045, 0.045, 0.6, 12), { c: '#f2b632', t: '#ffe98a', r: [Math.PI / 2, 0, 0] }),
        part(new T.CylinderGeometry(0.24, 0.05, 0.3, 24, 1, false), {
          c: '#f2b632',
          t: '#fff0a8',
          p: [0, 0, 0.42],
          r: [Math.PI / 2, 0, 0],
        }),
        part(tor(0.12, 0.03, 8, 20), { c: '#e0a022', p: [0, -0.1, -0.05], r: [0, Math.PI / 2, 0] }),
      ],
    ][i](),
  ));
// 音の精（近くに だれも いないときの 仲間）
const gasSpirit = (i) => {
  const c = GASC[i],
    g = new T.Group();
  g.add(
    new T.Mesh(
      merge([
        part(sph(0.36, 20, 14), { c, t: '#fff', p: [0, 0.4, 0], s: [1.15, 0.95, 1] }),
        part(cyl(0.05, 0.05, 0.8, 10), { c, p: [0.34, 0.95, 0] }),
        part(sph(0.13, 12, 9), { c, p: [0.47, 1.27, 0], s: [1.5, 0.6, 0.6], r: [0, 0, -0.5] }),
        ...eyes(0.13, 0.46, 0.32, 0.055),
      ]),
      M_('#ffffff', { v: 1, e: 0.15, ec: c }),
    ),
  );
  return g;
};
function gasFind(R) {
  const p = P.pos,
    L = [],
    has = (o) => gas.L.some((m) => m.src === o),
    d = (g) => hyp(g.position.x - p.x, g.position.z - p.z) + Math.abs(g.position.y - p.y) * 0.5;
  for (const k in npcs) {
    const n = npcs[k];
    if (n.g.visible && !n.away && !yuSleep(k) && !NPCS[k].ferry && !NPCS[k].boat && !has(n) && d(n.g) < R)
      L.push({ src: n, g: n.g, n: NPCS[k].n.replace(/（.*/, ''), d: d(n.g) });
  }
  for (const k in resM)
    if (resM[k].g.visible && !has(resM[k]) && d(resM[k].g) < R)
      L.push({ src: resM[k], g: resM[k].g, n: RES[k].n, d: d(resM[k].g) });
  for (const m of folkM) if (m.g?.visible && !has(m) && d(m.g) < R) L.push({ src: m, g: m.g, n: 'まちの住人', d: d(m.g) });
  for (const c of critM) if (!SWIM[c.f] && d(c.m) < R) L.push({ c, g: c.m, n: CRIT[c.k][0], d: d(c.m) });
  return L.sort((a, b) => a.d - b.d)[0];
}
function gasJoin(f) {
  const i = gas.L.length;
  if (i >= 8) return;
  let g, h;
  if (!f) {
    g = gasSpirit(i);
    const a = Math.random() * TAU;
    g.position.set(P.pos.x + Math.cos(a) * 5, P.pos.y + 3, P.pos.z + Math.sin(a) * 5);
    f = { n: '音の精' };
  } else if (f.c) {
    g = f.g;
    critM.splice(critM.indexOf(f.c), 1);
    if (!S.book[f.c.k]) register(f.c.k, 1), toast(`「${f.n}」を はじめて 見つけた！`);
  } else {
    // 住人は、そっくりの 分身が ついてくる（ほんものは そのあいだ かくれる）
    g = f.g.clone(true);
    f.src.away = 1;
    f.g.visible = false;
  }
  if (!f.c) scene.add(g);
  const b = new T.Box3().setFromObject(g);
  h = clamp(b.max.y - g.position.y, 0.5, 3.2);
  const q = new T.Mesh(gasIns(i), M_('#ffffff', { v: 1, e: 0.12, r: 0.45 }));
  q.scale.setScalar(1.15);
  scene.add(q);
  gas.L.push({ ...f, g, h, q, i, s: g.scale.clone(), hv: f.c ? HOVER[f.c.f] || 0 : 0, t: 0 });
  puff(dnV(g.position.x, g.position.y + 1, g.position.z), 24, [GASC[i], '#fff'], { s: 3, vy: 4 });
  Snd.note(gasF([0, 2, 4, 5, 7, 9, 11, 12][i], 1), 0, 0.4, 0.14);
  dnSay(`${f.n}が ${GASI[i]}で くわわった！ ${i + 1} / 8`);
  if (i == 7) (gas.full = gas.n), toast('8人 そろった！ もうすぐ フィナーレだよ');
}
function gasStart() {
  if (gas) return gasEnd('えんそうを おわりました。みんな、ありがとう！');
  gas = { L: [], tr: [], st: 'go', n: 0, ac: 0, s: GASS[U.night.value > 0.5 ? 1 : 0], jt: 0.5, no: 0, k: 0 };
  if (Snd.x) for (const g of [Snd.mg, Snd.bs]) g.gain.setTargetAtTime(0, Snd.x.currentTime, 0.15);
  dnSay('♪ さあ、いっしょに！');
  toast('カナデが うたいはじめた！ 歩いていくと、住人や 生きものが 楽器をもって ついてくるよ');
}
function gasEnd(msg) {
  const q = gas;
  if (!q) return;
  gas = null;
  if (Snd.x) for (const g of [Snd.mg, Snd.bs]) g.gain.setTargetAtTime(Snd.bg, Snd.x.currentTime, 0.6);
  for (const m of q.L) {
    puff(dnV(m.g.position.x, m.g.position.y + 0.8, m.g.position.z), 14, [GASC[m.i], '#fff'], { s: 2.4, vy: 3 });
    scene.remove(m.q);
    m.q.material.dispose?.();
    if (m.c) {
      m.g.rotation.set(0, m.g.rotation.y, 0);
      m.g.scale.copy(m.s);
      if (P.biome == 'cloud') m.c.y0 = critY(m.g.position.x, m.g.position.z);
      critM.push(m.c);
    } else {
      scene.remove(m.g);
      if (m.src) delete m.src.away;
    }
  }
  if (msg) toast(msg);
}
// 16分音符 1つぶんの 音
function gasPlay(n, late) {
  const s = gas.s,
    N = gas.L.length,
    st = n % 16,
    bar = Math.floor(n / 16) % 8,
    c = s.ch[bar],
    t = (Snd.x?.currentTime || 0) + Math.max(0.01, 0.06 - late),
    d = 15 / s.bpm,
    fin = gas.st == 'fin' ? 1.25 : 1,
    has = (i) => N > i,
    note = (f, a, l, v, w, to) => Snd.note(f, t + a, l, v * fin, w, to);
  // カナデの うた
  if (n % 2 == 0) {
    const e = s.me[(bar * 8 + st / 2) % s.me.length];
    if (e != '.' && e != '-') {
      let l = 1;
      while (s.me[(bar * 8 + st / 2 + l) % s.me.length] == '.') l++;
      const f = gasF(+e, 1);
      note(f, 0, d * 2 * l + 0.12, 0.1, 'sine');
      note(f * 2, 0, d * 2 * l, 0.022, 'sine');
      if (has(3)) note(f * 1.5, 0.01, d * 2 * l, 0.03, 'triangle');
      if (has(7) && gas.st == 'fin') note(f, 0, d * 2 * l, 0.018, 'square');
    }
  }
  if (Snd.x && Snd.vol && N) {
    // たいこと すずは、BGMとは べつの 出口で ならす
    const bs = Snd.bs;
    Snd.bs = Snd.fx;
    if (st == 0 || st == 8 || (st == 10 && bar % 2)) Snd.note(110, t, 0.16, 0.17 * fin, 'sine', 42);
    if (st == 4 || st == 12) Snd.hit('s', t, 1.5);
    if (has(1) && st % 2 == 0) Snd.hit('h', t, st % 4 == 2 ? 2.2 : 1.1);
    Snd.bs = bs;
    if (has(1) && st == 14) note(2637, 0, 0.3, 0.02);
  }
  if (has(2) && [0, 6, 8, 14].includes(st)) note(gasF(c[st == 6 ? 2 : 0], -1) / (c[0] > 7 ? 2 : 1), 0, d * 3, 0.12, 'triangle');
  if (has(4) && st % 2 == 0) note(gasF(c[[0, 1, 2, 1, 0, 2, 1, 2][st / 2]], 1), 0, 0.16, 0.05, 'triangle');
  if (has(5) && (st == 4 || st == 12)) for (const q of c) note(gasF(q), 0, d * 2.4, 0.016, 'sawtooth');
  if (has(6)) note(gasF(c[n % 3] + (st > 7 ? 12 : 0), 2), 0, 0.22, 0.018);
  if (has(7) && (st == 0 || st == 3 || st == 6)) note(gasF(c[st / 3]), 0, st == 6 ? d * 5 : d * 2, 0.03, 'square');
}
function gasStep(m, dt, t) {
  if (!P.ground && P.vel.y < 0 && (K.Space || In.held || GP[0].a)) P.vel.y = Math.max(P.vel.y, -2.6); // はばたいて ゆっくり おりる
  m.den.sg = !!gas;
  const q = gas,
    p = P.pos;
  if (!q) return;
  if (P.room || dimOf(p.x) != (q.dm ??= dimOf(p.x))) return gasEnd();
  // 通った道を おぼえて、そのとおりに ついてくる
  const a = q.tr[0];
  if (!a || hyp(a.x - p.x, a.z - p.z) > 0.4) {
    q.tr.unshift(p.clone());
    if (q.tr.length > 70) q.tr.pop();
  }
  const d16 = 15 / q.s.bpm;
  q.ac += Math.min(dt, 0.1);
  while (q.ac >= d16) {
    q.ac -= d16;
    gasPlay(q.n, q.ac);
    if (q.n % 4 == 0) gasBeat(q, t);
    if (++q.n % 16 == 0) gasBar(q);
    if (gas !== q) return;
  }
  const bt = (q.n + q.ac / d16) / 4; // いま 何拍目か
  // 仲間さがし
  if (q.L.length < 8 && (q.jt -= dt) < 0) {
    const f = gasFind(q.L.length < 3 ? 34 : 17);
    if (f) gasJoin(f), (q.jt = 1.7), (q.no = 0);
    else {
      q.jt = 0.5;
      q.no += 0.5;
      if (q.no == 2 && critM.length < 4) (critT = 0), stepCrit(0, U.time.value);
      if (q.no >= 4.5) gasJoin(null), (q.no = 0);
    }
  }
  for (const e of q.L) {
    const g = e.g;
    e.t += dt;
    let x, y, z, w;
    if (q.st == 'fin') {
      // まるく ならんで おどる
      const b = (e.i / q.L.length) * TAU + q.fa;
      x = p.x + Math.sin(b) * 4.6;
      z = p.z + Math.cos(b) * 4.6;
      w = b + Math.PI + Math.sin(bt * Math.PI) * 0.5;
    } else {
      const k = Math.min(q.tr.length - 1, Math.round((2.6 + e.i * 1.75) / 0.4)),
        r = q.tr[k],
        r1 = q.tr[Math.max(0, k - 3)];
      x = r.x;
      z = r.z;
      if (k < (2.6 + e.i * 1.75) / 0.4 - 1) {
        // まだ 道が みじかいときは、うしろに ならぶ
        const o = (2.6 + e.i * 1.75) / 0.4 - k;
        x -= Math.sin(P.yaw) * o * 0.4;
        z -= Math.cos(P.yaw) * o * 0.4;
      }
      w = hyp(r1.x - g.position.x, r1.z - g.position.z) > 0.3 ? Math.atan2(r1.x - g.position.x, r1.z - g.position.z) : P.yaw;
    }
    const f = hyp(x - g.position.x, z - g.position.z);
    if (f > 45) g.position.set(x, p.y + 2, z);
    const k = 1 - Math.exp(-dt * (f > 8 ? 3 : 6));
    g.position.x = lerp(g.position.x, x, k);
    g.position.z = lerp(g.position.z, z, k);
    y = Math.max(ground(g.position.x, g.position.z, p.y + 1.6), 0);
    if (P.biome == 'city') y = critY(g.position.x, g.position.z);
    e.y = lerp(e.y ?? g.position.y, y, 1 - Math.exp(-dt * 10));
    const hop = Math.abs(Math.sin((bt + e.i * 0.5) * Math.PI));
    g.position.y = e.y + e.hv + hop * 0.34;
    g.rotation.y += Math.atan2(Math.sin(w - g.rotation.y), Math.cos(w - g.rotation.y)) * Math.min(1, dt * 7);
    g.rotation.z = Math.sin(bt * Math.PI + e.i) * 0.09;
    e.q.position.set(g.position.x, g.position.y + e.h + 0.5 + hop * 0.12, g.position.z);
    e.q.rotation.set(Math.sin(bt * TAU) * 0.18, g.rotation.y, Math.sin(bt * Math.PI) * 0.3);
    e.q.scale.setScalar(1.15 * Math.min(1, e.t * 3) * (1 + (1 - (bt % 1)) * 0.16));
  }
  if (q.st == 'fin') {
    q.fa += dt * 0.55;
    q.ft += dt;
  }
}
// 1拍ごとの かざり
function gasBeat(q, t) {
  const L = q.L,
    e = L[(q.n / 4) % Math.max(1, L.length) | 0],
    p = P.pos;
  puff(dnV(p.x, p.y + 2.6, p.z), 2, ['#7fdcd0', '#ffe58a'], { s: 1.4, vy: 2.6, g: 0, l: 1.4, sz: 0.3 });
  if (e) puff(e.q.position, 3, [GASC[e.i], '#fff'], { s: 1.2, vy: 2.4, g: 0, l: 1.3 });
  if (q.st != 'fin') return;
  const b = q.n / 4;
  // 花の輪が 広がっていく
  const r = 2 + (b % 8) * 1.1;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + b * 0.7,
      x = p.x + Math.cos(a) * r,
      z = p.z + Math.sin(a) * r,
      y = critY(x, z);
    if (y > 0.2 && Math.abs(y - p.y) < 3) elFlower(x, z, y, 1.15);
  }
  if (b % 2 == 0) {
    const c = GASC[(b / 2) % 8],
      a = Math.random() * TAU,
      at = dnV(p.x + Math.cos(a) * 9, p.y + 11 + Math.random() * 5, p.z + Math.sin(a) * 9);
    puff(at, 46, [c, '#fff'], { s: 9, vy: 2, g: 3, l: 1.7, sz: 0.4 });
    if (q.pay) oroPearl(dnV(p.x + Math.cos(a) * 3, p.y + 2, p.z + Math.sin(a) * 3), 3);
  }
}
function gasBar(q) {
  if (q.st == 'go' && q.full != null && q.n - q.full >= 64 && (q.n / 16) % 4 == 0) {
    q.st = 'fin';
    q.fa = 0;
    q.ft = 0;
    q.fn = q.n;
    q.pay = gasCd <= 0;
    dnSay('フィナーレ！！');
    Snd.play('got');
    const g = new T.Group();
    GASC.forEach((c, i) => {
      const b = new T.Mesh(new T.CylinderGeometry(1.1, 0.12, 24, 14, 1, true).translate(0, 12, 0), dnGlow(c, 0.26));
      b.rotation.set(0.34, (i / 8) * TAU, 0, 'YXZ');
      g.add(b);
    });
    oroAdd(g, 128 * (15 / q.s.bpm), (o, e) => {
      o.visible = !!gas;
      o.position.copy(P.pos);
      o.rotation.y = e * 0.8;
      o.scale.setScalar(Math.min(1, e * 1.5));
    });
  }
  if (q.st == 'fin' && q.n - q.fn >= 128) {
    if (q.pay) {
      S.pearls += 40;
      gasCd = 120;
      hud();
      save(1);
    }
    Snd.play('win');
    puff(dnV(P.pos.x, P.pos.y + 3, P.pos.z), 120, GASC, { s: 9, vy: 8, g: 4, l: 2 });
    gasEnd(
      q.pay
        ? '大合奏 だいせいこう！ しんじゅ40を もらった！ みんなは 手をふって 帰っていった'
        : '大合奏 だいせいこう！ みんなは 手をふって 帰っていった',
    );
  }
}
