'use strict';
// 伝説の合わせ技 171こ。AWT['uni kyubi'] = 技を はじめる（文字を 返すと、つかえない わけ）
const awNoSea = '海や 湖の 水の上で つかえるよ',
  awNoLand = '地面の ある ところで つかえるよ',
  awNoIsle = 'さくらの島か、にじの島で つかえるよ',
  awSW = { ok: (x, z) => height(x, z) < -0.9 },
  awDay = () => U.night.value < 0.4;
// ---- 形 ----
const awLamb = (s = 1.2) => awCrit('x_yume', s),
  awCloudM = (s = 1) => {
    const o = mokCloud();
    o.userData.s = s;
    return o;
  },
  awDrum = (c = '#e2524f') =>
    awMesh('drum' + c, () => [
      part(cyl(1.5, 1.35, 1, 32), { c, t: '#' + C(c).lerp(C('#fff'), 0.3).getHexString(), p: [0, 0.5, 0] }),
      part(cyl(1.52, 1.52, 0.12, 32), { c: awTn(c, 0.55), p: [0, 1.02, 0] }),
      ...range(10).map((i) =>
        part(sph(0.1, 8, 6), { c: '#ffd34d', p: [Math.cos(i * 0.628) * 1.5, 0.86, Math.sin(i * 0.628) * 1.5] }),
      ),
    ]),
  awShell = (c = '#ffb8a0') => awMesh('shell' + c, ({ tb, bl }) => npShell(6, c, '#fff4ea', { tb, bl })),
  awBloom = (c, s = 1) =>
    Object.assign(
      awMesh('bloom' + c, () => [
        part(cyl(0.09, 0.13, 2, 10), { c: '#4f9a4a', p: [0, 1, 0] }),
        ...range(6).map((i) =>
          part(sph(0.55, 14, 10), {
            c,
            t: awTn(c, 0.25),
            p: [Math.cos(i * 1.047) * 0.62, 2.1, Math.sin(i * 1.047) * 0.62],
            s: [1, 0.4, 1],
          }),
        ),
        part(sph(0.4, 14, 10), { c: '#ffe27a', p: [0, 2.2, 0] }),
      ]),
      { userData: { s } },
    ),
  awCoral = (c, t) =>
    awMesh('coral' + c, ({ tb }) =>
      [
        [0, 0, 3.4, 0.2],
        [1.1, 0.3, 2.6, 0.9],
        [-1.1, -0.2, 2.9, -0.8],
        [0.4, 0.9, 2.1, 0.5],
        [-0.5, -0.9, 2.3, -0.3],
      ].map(([x, z, h, b]) =>
        tb(
          [
            [x * 0.25, 0, z * 0.25],
            [x * 0.5, h * 0.4, z * 0.6],
            [x * 0.9 + b * 0.3, h * 0.75, z],
            [x + b * 0.5, h, z * 1.2],
          ],
          [0.34, 0.3, 0.25, 0.3],
          c,
          t,
        ),
      ),
    ),
  awCrystal = (c = '#8fd8ff') =>
    awMesh(
      'cry' + c,
      () =>
        [
          [0, 0, 3.2, 0],
          [0.75, 0.2, 2, -0.35],
          [-0.7, 0.3, 1.8, 0.4],
          [0.1, -0.7, 1.5, 0.15],
        ].flatMap(([x, z, h, r]) => [
          part(cyl(0.42, 0.5, h * 0.7, 6), { c, t: '#ffffff', p: [x, h * 0.35, z], r: [0, 0, r] }),
          part(cone(0.42, h * 0.35, 6), { c: '#ffffff', p: [x - Math.sin(r) * h * 0.52, h * 0.86, z], r: [0, 0, r] }),
        ]),
      M_('#ffffff', { v: 1, e: 0.35, ec: c, r: 0.2 }),
    ),
  awTree = (c, t) =>
    awMesh('tree' + c, ({ bb, tb }) => [
      tb(
        [
          [0, 0, 0],
          [0.1, 1.2, 0],
          [0, 2.3, 0.05],
        ],
        [0.42, 0.28, 0.2],
        '#8a5f40',
        '#b98a60',
      ),
      bb(
        [
          [0, 3.4, 0, 1.25],
          [0.95, 3, 0.3, 0.85],
          [-0.95, 3.05, -0.1, 0.9],
          [0.1, 3.1, -0.95, 0.85],
          [0, 3, 0.95, 0.8],
        ],
        c,
        t,
        { k: 0.2 },
      ),
    ]),
  awStar = (c = '#ffe27a', s = 1) => Object.assign(new T.Mesh(star(0.7, 0.24), M_(c, { e: 0.9 })), { userData: { s } }),
  awTub = (c) =>
    awMesh('tub' + c, () => [
      part(tor(1.6, 0.55, 14, 40), { c, t: '#ffffff', p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0] }),
      part(cyl(1.5, 1.5, 0.12, 30), { c: '#fff6ea', p: [0, 0.2, 0] }),
    ]),
  awRock = () =>
    awMesh('rock', () => [
      part(new T.DodecahedronGeometry(1.5, 1), { c: '#8f949c', t: '#cfd4da', p: [0, 1.1, 0], s: [1, 0.78, 1] }),
    ]),
  awMirror = (s = 1) =>
    Object.assign(
      awMesh('mirror', () => [
        part(tor(1.5, 0.17, 12, 44), { c: '#ffcf6b', t: '#fff0b8', p: [0, 2, 0], s: [0.8, 1.15, 1] }),
        part(cyl(1.45, 1.45, 0.06, 40), { c: '#bfe0f8', t: '#ffffff', p: [0, 2, 0], r: [Math.PI / 2, 0, 0], s: [0.8, 1, 1.15] }),
        part(cyl(0.3, 0.7, 0.4, 20), { c: '#ffcf6b', p: [0, 0.16, 0] }),
      ]),
      { userData: { s } },
    ),
  awHole = (c = '#c8a0ff', r = 1.8) => {
    const g = new T.Group();
    g.add(
      new T.Mesh(sph(r * 0.62, 22, 16), new T.MeshBasicMaterial({ color: '#0a0620', fog: false })),
      new T.Mesh(tor(r, 0.16, 10, 44), dnGlow(c, 0.95)),
      new T.Mesh(tor(r * 1.35, 0.07, 8, 44), dnGlow('#ffffff', 0.6)),
    );
    g.userData.s = 1;
    return g;
  },
  awDisc = (c, r, a = 0.5) =>
    Object.assign(
      new T.Mesh(
        new T.CircleGeometry(r, 48).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, fog: false, side: T.DoubleSide }),
      ),
      { userData: { s: 1 } },
    ),
  // 白くしすぎない、あかるい色
  awTn = (c, k = 0.35) => '#' + C(c).lerp(C('#fff'), k).getHexString();
// 道: 点を つなぐ 足場
function awRoad(L, w, col, o = {}) {
  const P_ = [],
    g = new T.Group();
  for (let i = 0; i < L.length - 1; i++) {
    const a = L[i],
      b = L[i + 1],
      d = hyp(b.x - a.x, b.z - a.z),
      y = (a.y + b.y) / 2;
    P_.push({
      x: (a.x + b.x) / 2,
      z: (a.z + b.z) / 2,
      y,
      w,
      d: d / 2 + 0.3,
      a: Math.atan2(b.x - a.x, b.z - a.z),
      i,
      l: a.distanceTo(b),
      r_: Math.atan2(b.y - a.y, d),
    });
  }
  const M = P_.map((q) => {
    const m = new T.Mesh(
      o.geo ||
        (awG['road' + w + col] ||= (() => {
          const c = col.split('|'),
            e = merge(
              c.map((h, j) =>
                part(box((w * 2) / c.length, 0.22, 1), {
                  c: h,
                  t: o.t || h,
                  p: [(j + 0.5 - c.length / 2) * ((w * 2) / c.length), -0.12, 0],
                }),
              ),
            );
          e.userData.c = 1;
          return e;
        })()),
      o.mat || M_('#ffffff', { v: 1, e: 0.02, r: 0.5 }),
    );
    m.rotation.order = 'YXZ';
    m.position.set(q.x, q.y, q.z);
    m.rotation.set(-q.r_, q.a, 0);
    g.add(m);
    m.scale.set(0.001, 1, q.l + 0.05);
    return m;
  });
  awAdd(g, {
    pop: 0,
    f: (_, t) => {
      M.forEach((m, i) => {
        const k = clamp((t - i * (o.dl ?? 0.05)) / 0.25) * clamp((aw.L - aw.t - i * 0.01) / 0.6);
        m.scale.x = Math.max(0.001, k);
        if (k > 0.5 && !P_[i].on)
          (P_[i].on = 1), awPlat(P_[i]), awPuff(M[i].position, 5, ['#fff', col.split('|')[0]], { s: 2, r: 1.5 });
      });
    },
  });
  return P_;
}
// 左右どちらにも のれる 短い 線
const awLineAt = (n, f) => range(n).map(f);
// 星の 輪の かわりに、つぎつぎ 光る 場所
const awLight = (q, c, i = 30, d = 60) => {
  const l = new T.PointLight(c, i * (U.night.value > 0.4 ? 0.3 : 0.07), d, 1.4);
  l.position.copy(q);
  scene.add(l);
  awEnd(() => scene.remove(l));
  return l;
};
// 競走の けっか
const awWin = (n) => () => (awGive('pearl', n), (P.dance = 2), toast(`かった！ しんじゅ +${n}`)),
  awLose = () => toast('おしい！ もういちど やってみよう');

Object.assign(AWT, {
  // ==== ユニコーン ====
  'uni kyubi'() {
    aw.L = 60;
    awMod({ n: 9, j: Math.max(P.mt.d.j, 2.6), sp: Math.max(P.mt.d.sp, 22) });
    awJump((n) => {
      const q = P.pos.clone().setY(P.pos.y - 0.3),
        m = awMesh('nstep' + (n % 8), () => [part(box(5, 0.24, 2.6), { c: AWRB[n % 8], t: '#ffffff' })], awMat({ e: 0.5 }));
      m.position.copy(q);
      m.rotation.y = P.yaw;
      awAdd(m);
      awIn(0.35, () => awPlat({ x: q.x, z: q.z, y: q.y + 0.12, w: 2.5, d: 1.3, a: P.yaw }));
      awNote(AWC[(n - 1) % 9] + 12, 0.14);
    });
    awSay('ジャンプを つづけて おそう！ 9回まで');
  },
  'uni ryu'() {
    aw.L = 30;
    let l = P.pos.clone(),
      n = 0;
    awMod({ sp: Math.max(P.mt.d.sp, 24) });
    awEach(() => {
      const v = hyp(P.vel.x, P.vel.z);
      aw.txt = `しんじゅの道 ${n} / 15`;
      if (n >= 15 || v < 4 || hyp(l.x - P.pos.x, l.z - P.pos.z) < 22 - Math.min(14, v * 0.5)) return;
      n++;
      l = P.pos.clone();
      awItem('pearl', V3(l.x - Math.sin(P.yaw) * 4, awY(l.x, l.z) + 0.6, l.z - Math.cos(P.yaw) * 4), { wait: 1 });
      awNote(AWC[n % 12] + 12, 0.07);
    });
    awSay('走ったあとに 真珠の道！ もどって ひろおう');
  },
  'uni fuji'() {
    aw.L = 6;
    const q = P.pos.clone();
    awDash(62, 15, 2.6, AWRB, () => awSay(`${Math.round(hyp(P.pos.x - q.x, P.pos.z - q.z))}m とんだ！`));
    Snd.note(300, 0, 1.6, 0.1, 'sine', 1500);
  },
  'uni kujira'() {
    if (!awWet()) return awNoSea;
    aw.L = 40;
    const m = awMesh('wave', ({ tb }) => [
      part(new T.CylinderGeometry(3, 3, 16, 28, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), {
        c: '#2f8fd0',
        t: '#8fdcf4',
        s: [1, 1, 1.5],
      }),
      tb(
        [
          [-8, 2.5, 1.6],
          [-3, 3.1, 1.9],
          [3, 3, 2],
          [8, 2.4, 1.6],
        ],
        [0.3, 0.5, 0.5, 0.3],
        '#ffffff',
        0,
        12,
        20,
      ),
    ]);
    m.castShadow = false;
    awDrive(m, {
      sp: 34,
      auto: 1,
      turn: 1.6,
      top: 2.6,
      y: () => 0,
      f: (m, v) => {
        for (const s of [-1, 1])
          awPuff(
            V3(m.position.x + Math.cos(m.rotation.y) * s * 6, 1.4, m.position.z - Math.sin(m.rotation.y) * s * 6),
            2,
            ['#fff', '#cdf4ff'],
            { s: 3, vy: 4, g: 9 },
          );
        if (aw.t > 1 && height(m.position.x + Math.sin(m.rotation.y) * 6, m.position.z + Math.cos(m.rotation.y) * 6) > -0.8)
          awUp(13),
            awPuff(m.position, 60, ['#fff', '#bdf3ff'], { s: 8, vy: 8, g: 10 }),
            awSay('ざっぱーん！ 岸に ついた'),
            awStopAll();
      },
    });
    awSay('大波に のった！ むきを かえて すすもう');
  },
  'uni tsuchi'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 30;
    awMod({ sp: Math.max(P.mt.d.sp, 24) });
    let w = 1,
      n = 0;
    awEach((dt) => {
      aw.txt = `ほり当てた 素材 ${n}`;
      if (hyp(P.vel.x, P.vel.z) < 6 || (w -= dt) > 0 || n >= 10) return;
      w = 2;
      const a = P.yaw + awR(-0.25, 0.25),
        x = P.pos.x + Math.sin(a) * 24,
        z = P.pos.z + Math.cos(a) * 24;
      if (height(x, z) < 0.4) return;
      const q = V3(x, height(x, z), z),
        e = awAdd(awDisc('#ffe27a', 1.6), { L: 7 });
      e.m.position.copy(q).y += 0.12;
      let ok = 0;
      awEach(() => {
        if (ok || e.t > 6.8) return false;
        if (!awNear(q, 2.8)) return;
        ok = 1;
        n++;
        awDel(e);
        awBurst([awK(0.2)], q, 2.5);
        return false;
      });
    });
    awSay('走る先の 光る地面を ふもう！');
  },
  'uni nuru'() {
    aw.L = 45;
    const L = [],
      O = P.pos.clone();
    let tot = 0,
      a0 = null,
      ok = 0;
    awMod({ sp: Math.max(P.mt.d.sp, 24) });
    const I = awSpots(10, 4, 11, 2.6, awAny, O);
    I.forEach((q) =>
      L.push(
        awItem(awK(0.5), q.setY(q.y + 0.6), {
          r: 0.1,
          hold: (e, dt) => {
            if (!ok) return;
            const m = e.m.position,
              d = hyp(m.x - O.x, m.z - O.z),
              b = Math.atan2(m.x - O.x, m.z - O.z) + dt * 5,
              r = Math.max(0.8, d - dt * 4);
            m.set(O.x + Math.sin(b) * r, lerp(m.y, O.y + 1.2, dt * 2), O.z + Math.cos(b) * r);
            if (ok > 1 && awNear(m, 3.5)) return false;
            return true;
          },
        }),
      ),
    );
    const r = awAdd(awDisc('#c8a0ff', 11, 0.16)).m;
    r.position.copy(O).y += 0.15;
    awEach(() => {
      if (ok) return;
      const x = P.pos.x - O.x,
        z = P.pos.z - O.z,
        a = Math.atan2(x, z);
      if (hyp(x, z) > 8 && hyp(x, z) < 26) {
        if (a0 != null) tot += Math.atan2(Math.sin(a - a0), Math.cos(a - a0));
        a0 = a;
      } else a0 = null;
      aw.txt = `輪の 外を ひとまわり ${Math.min(100, Math.round((Math.abs(tot) / TAU) * 100))}%`;
      if (Math.abs(tot) < TAU * 0.96) return;
      ok = 1;
      aw.txt = '';
      Snd.note(200, 0, 2, 0.16, 'sine', 700);
      awSay('竜巻が おきた！');
      awAdd(awHole()).m.position.copy(O).y += 4;
      awIn(
        2.4,
        () => (
          (ok = 2),
          L.forEach((e, i) => awIn(i * 0.1, () => aw.M.includes(e) && (awDel(e), (aw.N = 0), awGive(e.k), Snd.play('pearl'))))
        ),
      );
      awIn(5, awStopAll);
    });
  },
  'uni gaia'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 25;
    awMod({ sp: Math.max(P.mt.d.sp, 24) });
    const E = range(5).map((i) => {
      const q = awAt(16 + i * 26),
        m = awMesh('ramp', () => [
          part(new T.CylinderGeometry(0.1, 3.4, 2.4, 4, 1).rotateY(Math.PI / 4), {
            c: '#8a6848',
            t: '#9fcf6a',
            p: [0, 1.1, 0],
            s: [1.3, 1, 1.3],
          }),
          part(box(3, 0.3, 3), { c: '#9fcf6a', p: [0, 1.2, 0] }),
        ]);
      return awGrow(m, q, 0.5 + i * 0.15);
    });
    awPads(
      E,
      15,
      (i) => {
        awNote(AWC[i] + 12, 0.14);
        const a = P.yaw;
        let s = 0;
        awEach(
          (dt) => (
            (s += dt),
            (P.vel.x = Math.sin(a) * 30),
            (P.vel.z = Math.cos(a) * 30),
            (P.stun = 0.1),
            s < 0.7 || ((P.stun = 0), false)
          ),
        );
        awSay(`${i + 1}つめ！`);
      },
      3.4,
    );
    E.forEach((e) => (e.h = 1.3));
  },
  'uni toki'() {
    aw.L = 30;
    const tr = [],
      G_ = [0, 1, 2].map((i) => awUpa(i, ['mint', 'blue', 'gold'][i]));
    G_.forEach((g) => awAdd(g));
    awSpots(12, 8, 30, 5, awAny).forEach((q) => awItem(awK(0.6), q.setY(q.y + 0.6)));
    awEach((dt) => {
      tr.unshift({ q: P.pos.clone(), y: P.yaw });
      if (tr.length > 900) tr.pop();
      G_.forEach((g, i) => {
        const n = tr[Math.min(tr.length - 1, Math.round(((i + 1) * 1.1) / Math.max(dt, 0.008)))];
        g.position.copy(n.q);
        g.position.x += Math.cos(n.y) * (i - 1) * 3;
        g.position.z -= Math.sin(n.y) * (i - 1) * 3;
        g.position.y = Math.max(awY(g.position.x, g.position.z), n.q.y - 1);
        g.rotation.y = n.y;
        awUpaStep(g, dt, 1.4);
      });
      for (const e of [...aw.M])
        if (e.k && e.t > 0.6 && G_.some((g) => hyp(g.position.x - e.m.position.x, g.position.z - e.m.position.z) < 2.4)) {
          awDel(e);
          awGive(e.k);
          Snd.play('pearl');
        }
    });
    awSay('すこし前の 自分が、いっしょに ひろってくれる');
  },
  'uni yume'() {
    if (P.mt.deep || awWet()) return awNoLand;
    aw.L = 30;
    awRace(
      range(5).map(() => awLamb(1.3)),
      110,
      15,
      awWin(8),
      awLose,
    );
  },
  'uni oro'() {
    aw.L = 6;
    const c = ORO.map((o) => o.p[0]);
    awDash(85, 3, 3, c, () => awSay('びゅうーん！！'));
    ORO.forEach((o, i) =>
      awIn(
        i * 0.3,
        () => (
          awPuff(V3(P.pos.x - Math.sin(P.yaw) * 3, P.pos.y + 1.2, P.pos.z - Math.cos(P.yaw) * 3), 26, o.p, { s: 6 }),
          awNote(AWC[i], 0.13, 0.4, 'sawtooth')
        ),
      ),
    );
  },
  'uni rai'() {
    aw.L = 20;
    let w = 0,
      n = 0;
    awMod({ sp: Math.max(P.mt.d.sp, 24) });
    awEach((dt) => {
      aw.txt = `${n}れんぞく`;
      if ((w -= dt) > 0 || hyp(P.vel.x, P.vel.z) < 4) return;
      w = 0.4;
      const q = awTops(46, 9, 0.8).find((q) => q.distanceTo(P.pos) > 9);
      if (!q) return;
      awStand(q);
      n++;
      awHop([q], 0.18, 1);
      w = 0.75;
    });
    awSay('木や岩の ある方へ 走ろう！');
  },
  'uni cla'() {
    aw.L = 30;
    awMod({ climb: 1, sp: 26, top: 46, j: 2 });
    awEach(() => {
      if (P.ground && slopeAt(P.pos.x, P.pos.z) > 0.7 && Math.random() < 0.4) awPuff(P.pos, 2, ['#ffb3a6', '#fff'], { s: 2 });
    });
    awSay('どんな 急な がけも、まっすぐ かけのぼれる！');
  },
  'uni mok'() {
    aw.L = 60;
    const y = Math.max(P.pos.y, 0.3),
      L = range(31).map((i) => {
        const q = awAt(2 + i * 4);
        return V3(q.x, 0, q.z);
      });
    // 前の 地面より 低くならないように、ゆるい 山なりに
    let up = y;
    L.forEach((q, i) => {
      up = Math.max(up - 0.5, y + Math.sin((i / 30) * Math.PI) * 9, height(q.x, q.z) + 1.2);
      q.y = i ? Math.min(up, L[i - 1].y + 1.5) : y;
    });
    awRoad(L, 3, '#ff8fa8|#ffb46b|#ffe06b|#a5e887|#7fd8f0|#8fa8ff|#c9a0ff', { dl: 0.06 });
    range(8).forEach((i) => awNote(AWC[i] + 12, 0.08, 0.4, 'sine', i * 0.1));
    awSay('にじの道が のびていく！');
  },
  'uni mir'() {
    if (awWet()) return awNoLand;
    aw.L = 30;
    const g = awUpa(0, 'rainbow');
    awEach((dt) => awUpaStep(g, dt, 1.6));
    const b = S.aw.rc || 9;
    awRace(
      [g],
      100,
      100 / b,
      (s) => {
        const t = +s.toFixed(1);
        awWin(6)();
        if (t < b) (S.aw.rc = Math.max(3.5, t)), toast(`さいこう記録 ${t}秒！ つぎの かがみの自分は もっと はやい`);
      },
      awLose,
    );
  },
  'uni elm'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 30;
    const s = P.mt.ss ?? (season() + 1) % 4;
    awMod({ sp: Math.max(P.mt.d.sp, 24), top: 44 });
    awPaint(s, 20);
    awSay(`走った ところが ${ELS[s][0]}に なる！`);
  },
  'uni kan'() {
    aw.L = 30;
    let d = 0,
      n = 0;
    awMod({ sp: Math.max(P.mt.d.sp, 22) });
    awEach((dt) => {
      const v = hyp(P.vel.x, P.vel.z);
      if (v < 2 || (d += v * dt) < 3) return;
      d = 0;
      n++;
      const k = v > 30 ? 4 : v > 20 ? 3 : v > 12 ? 2 : 1,
        c = [0, 7, 9, 5][Math.floor(n / 8) % 4];
      Snd.note(110, 0, 0.14, 0.16, 'sine', 45);
      if (k > 1 && n % 2) awNote(c + 12, 0.08, 0.16);
      if (k > 2 && n % 4 == 0) [0, 4, 7].forEach((q) => awNote(c + q, 0.04, 0.5, 'sawtooth'));
      if (k > 3) awNote(c + AWC[n % 5] + 24, 0.05, 0.2, 'sine');
      awPuff(P.pos, 3, [AWRB[n % 8]], { s: 1.5, vy: 3, g: 1 });
      aw.txt = `がっき ${'♪'.repeat(k)}`;
    });
    awSay('走ると 曲になる。はやいほど にぎやかに！');
  },
  'uni oji'() {
    if (!awWet()) return awNoSea;
    aw.L = 30;
    const m = awTwin('oji', 5);
    awDrive(m, {
      sp: 46,
      top: 3.6,
      turn: 1.5,
      y: (x, z, t) => -0.3 + Math.sin(t * 5) * 0.2,
      ok: awSW.ok,
      f: (m, v) =>
        v > 10 &&
        awPuff(
          V3(m.position.x - Math.sin(m.rotation.y) * 5, 0.4, m.position.z - Math.cos(m.rotation.y) * 5),
          5,
          ['#fff', '#cdf4ff'],
          { s: 5, vy: 5, g: 9, r: 2 },
        ),
    });
    awSay('「ふぉーっ！ とばすぞい！」');
  },
  'uni par'() {
    aw.L = 30;
    const E = range(10).map((i) => awAt(14 + i * 13, Math.sin(i * 0.9) * 7, 1.8));
    awMod({ sp: Math.max(P.mt.d.sp, 24) });
    awGates(E, {
      R: 2.6,
      mat: () => M_('#dff4ff', { e: 0.5, a: 0.75 }),
      txt: (n) => `泡の輪 ${n} / 10`,
      f: (j) => awItem(awK(0.6), E[j].clone(), { v: V3(0, 5, 0), wait: 0.1, r: 30 }),
      done: (n) => awSay(n == 10 ? 'ぜんぶ くぐった！ すごい！' : `${n}こ くぐれた！`),
    });
  },
  // ==== きゅうび ====
  'kyubi ryu'() {
    aw.L = 45;
    awMod({ n: 9, j: Math.max(P.mt.d.j, 2.4) });
    let sum = 0;
    awJump((n) => {
      if (n > 9) return;
      const k = [1, 1, 1, 2, 2, 2, 3, 3, 5][n - 1];
      if (sum >= 20) return;
      for (let i = 0; i < k && sum < 20; i++, sum++)
        awItem('pearl', P.pos.clone(), { v: V3(awR(-4, 4), 3, awR(-4, 4)), wait: 0.8 });
      awNote(AWC[n - 1] + 12, 0.14);
      aw.txt = `${n}回目！ 真珠 ${sum} / 20`;
    });
    awSay('9回 つづけて とぼう！');
  },
  'kyubi fuji'() {
    aw.L = 50;
    awMod({ n: 9, j: Math.max(P.mt.d.j, 3) });
    const L = range(9).map((i) => awAt(8 + i * 8, Math.sin(i * 1.1) * 6, 0).setY(P.pos.y + 4 + i * 4.5));
    awGates(L, {
      R: 3,
      c: '#ff8a3c',
      txt: (n) => `炎の輪 ${n} / 9`,
      done: (n) => (awDash(30, 34, 1.2, ['#ff6a3c', '#ffe27a']), awGive('pearl', n), awSay('さいごの 大ジャンプ！')),
    });
    awUp(18);
  },
  'kyubi kujira'() {
    if (!awWet()) return awNoSea;
    aw.L = 9;
    const q = awAt(0).setY(-4),
      m = awTwin('kujira', 5.5);
    m.rotation.order = 'YXZ';
    awAdd(m, {
      f: (m, t) => {
        const k = clamp(t / 3);
        m.position.set(q.x, -5 + Math.sin(k * Math.PI) * 30, q.z);
        m.rotation.set(-Math.cos(k * Math.PI) * 1.1, aw.yaw, 0);
        if (t < 1.35) {
          awStop();
          P.pos.set(q.x, Math.max(0, m.position.y + 3.6), q.z);
          aw.r = 1;
        } else if (aw.r) (aw.r = 0), awUp(52), awSay('せなかから、雲まで 大ジャンプ！'), awPuff(P.pos, 50, AWRB, { s: 8 });
        if (t < 0.5 || (t > 2.7 && t < 3)) awPuff(V3(q.x, 0.2, q.z), 8, ['#fff', '#bdf3ff'], { s: 10, vy: 12, g: 12, r: 3 });
      },
    });
    Snd.play('splash');
    Snd.note(90, 0, 2, 0.2, 'sine', 260);
  },
  'kyubi tsuchi'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 25;
    awUp(40);
    awIn(1.1, () => {
      const q = P.pos.clone(),
        L = awChests(150);
      let s = 0;
      awEach((dt) => ((s += dt), (P.vel.y = 0), (P.pos.y = Math.max(P.pos.y, q.y)), s < 5));
      L.forEach((h) => awMark([V3(h.x, h.y, h.z)], '#ffe27a', 50));
      awSay(L.length ? `150m以内に 宝箱が ${L.length}こ！` : '近くの 宝箱は ぜんぶ あけたみたい');
      aw.txt = L.length ? `いちばん近い 宝箱まで ${Math.round(hyp(L[0].x - q.x, L[0].z - q.z))}m` : '';
      awNote(19, 0.14);
    });
  },
  'kyubi nuru'() {
    aw.L = 30;
    awMod({ j: Math.max(P.mt.d.j, 1.6) });
    awEach((dt, t) => {
      if (!P.ground && P.vel.y < 0) P.vel.y = Math.max(P.vel.y, -3);
      for (const c of critM)
        if (hyp(c.m.position.x - P.pos.x, c.m.position.z - P.pos.z) < 30)
          c.m.position.y += Math.abs(Math.sin(t * 0.9 + c.m.position.x)) * 4;
      if (Math.random() < dt * 14)
        awPuff(V3(P.pos.x + awR(-12, 12), P.pos.y + 0.3, P.pos.z + awR(-12, 12)), 1, ['#d8c0ff', '#fff'], {
          s: 0.2,
          vy: 1.8,
          g: -0.6,
          l: 2.4,
          sz: 0.3,
        });
    });
    awUp(14);
    awSay('ふわふわ～。みんな うかんじゃう');
  },
  'kyubi gaia'() {
    if (!awIsle() || awWet()) return awNoLand;
    aw.L = 25;
    awUp(34);
    let f = 0;
    awEach(() => {
      if (!f && aw.t > 1.1) (f = 1), (P.vel.y = -32);
      if (f && !P.ground) P.vel.y = -32;
      if (!f || !P.ground) return;
      awBurst(
        range(8).map(() => awK(0.25)),
        P.pos.clone(),
        7,
      );
      const r = awAdd(awDisc('#ffd9a0', 1), { L: 0.9, pop: 0, f: (m, t) => m.scale.setScalar(1 + t * 16) }).m;
      r.position.copy(P.pos).y += 0.2;
      hero.sqv = -5;
      awSay('どーーん！');
      return false;
    });
  },
  'kyubi toki'() {
    aw.L = 22;
    awUp(38);
    const p = awPlat({ x: 0, y: -999, z: 0, r: 4 });
    const m = awAdd(awDisc('#c8e8ff', 3.2, 0.35)).m;
    m.visible = false;
    awIn(1.15, () => {
      const y = P.pos.y;
      m.visible = true;
      awEach(() => {
        p.x = P.pos.x;
        p.z = P.pos.z;
        p.y = y;
        m.position.set(p.x, y + 0.05, p.z);
        if (P.pos.y < y) P.pos.y = y;
        aw.txt = `空の さんぽ のこり ${Math.ceil(aw.L - aw.t)}`;
      });
      awSay('ぴたっ。空を そのまま 歩ける！');
      awNote(24, 0.12, 1, 'sine');
    });
  },
  'kyubi yume'() {
    if (awWet()) return awNoLand;
    aw.L = 40;
    const E = range(5).map((i) => {
      const e = awAdd(awLamb(2.4));
      e.m.position.copy(awAt(7 + i * 7.5, Math.sin(i * 1.6) * 4));
      e.h = 2.7;
      return e;
    });
    let n = 0;
    awPads(
      E,
      19,
      (i, e) => {
        n++;
        aw.txt = `つづけて ${n}回`;
        awNote(AWC[n % 12] + 12, 0.14);
        Snd.play('dbl');
        e.s = 2.0;
        awIn(0.2, () => (e.s = 2.4));
      },
      2.3,
    );
    awEach(() => {
      if (
        P.ground &&
        aw.t > 1 &&
        E.every((e) => hyp(e.m.position.x - P.pos.x, e.m.position.z - P.pos.z) > 2.4 || P.pos.y < e.m.position.y + 1.5)
      )
        n = 0;
    });
    awUp(16);
  },
  'kyubi oro'() {
    aw.L = 30;
    awMod({ n: 9, j: Math.max(P.mt.d.j, 2.4) });
    awJump((n) => (awHana(P.pos.clone(), ORO[(n - 1) % 8].c, 60), awNote(AWC[(n - 1) % 9] + 12, 0.14)));
    awSay('とぶたびに 花火！ 9回まで つづくよ');
  },
  'kyubi rai'() {
    aw.L = 14;
    awUp(44);
    const r = awAdd(awDisc('#ffe25a', 3, 0.7)).m;
    awEach(() => {
      const d = clamp(60 - Cam.pitch * 46, 14, 80),
        x = P.pos.x - Math.sin(Cam.yaw) * d,
        z = P.pos.z - Math.cos(Cam.yaw) * d;
      r.position.set(x, awY(x, z) + 0.3, z);
      if (aw.t > 1.1 && P.vel.y < 0) P.vel.y = Math.max(P.vel.y, -1.5);
      aw.txt = aw.t < 1.1 ? '' : 'カメラで ねらって、ジャンプ！';
      if (aw.t < 1.1 || (!(In.jump > 0) && aw.t < 9)) return;
      In.jump = 0;
      awHop([r.position.clone()], 0.25, 1, () => (awPuff(P.pos, 50, ['#ffe25a', '#fff'], { s: 8 }), awIn(0.5, awStopAll)));
      aw.txt = '';
      return false;
    });
  },
  'kyubi cla'() {
    const L = awTops(70, 5, 1.2);
    if (L.length < 2) return '木や 岩が いくつか ある所で つかえるよ';
    aw.L = 12;
    L.forEach(awStand);
    awHop(L, 0.75, 0, () => awSay('ゆーらゆら、じょうずに わたれた！'), 0.25);
  },
  'kyubi mok'() {
    aw.L = 60;
    awMod({ n: 9, j: Math.max(P.mt.d.j, 2.4) });
    let c = 0;
    awJump(() => {
      if (c >= 9) return;
      c++;
      const q = P.pos.clone(),
        m = awCloudM(1.3);
      m.position.copy(q).y -= 1.1;
      awAdd(m);
      awIn(0.35, () => awPlat({ x: q.x, z: q.z, y: q.y - 0.1, r: 2 }));
      aw.txt = `雲の だん ${c} / 9`;
      awNote(AWC[c - 1] + 12, 0.1, 0.5, 'sine');
    });
    awSay('とんだ所に 雲が のこるよ');
  },
  'kyubi mir'() {
    if (awWet()) return awNoLand;
    aw.L = 30;
    const ok = (Math.random() * 9) | 0,
      O = awAt(13),
      E = range(9).map((i) => awAdd(awTwin('kyubi', 2)));
    awEach((dt, t) =>
      E.forEach((e, i) => {
        const a = (i / 9) * TAU + t * 0.25,
          x = O.x + Math.sin(a) * 8.5,
          z = O.z + Math.cos(a) * 8.5;
        if (e.no) return;
        // 本物だけ、はねる リズムが ちがう
        e.m.position.set(x, awY(x, z) + Math.abs(Math.sin(t * (i == ok ? 5.4 : 3))) * 0.5, z);
        e.m.rotation.y = a + Math.PI;
      }),
    );
    let c = 2;
    awPick(
      E,
      ok,
      (i, o, e) => {
        awPuff(e.m.position, 40, o ? AWRB : ['#fff', '#cfd8ff'], { s: 5 });
        if (o) return awGive('pearl', c * 5), Snd.play('win'), awSay('本物！ みごと！'), awIn(2, awStopAll), false;
        awDel(e);
        Snd.play('no');
        if (--c < 1) return awSay('また こんど あてよう'), awIn(1.5, awStopAll), false;
        awSay('まぼろし！ あと 1回');
      },
      2,
    );
    awSay('本物は 1ぴき。はねかたを よく見て！');
  },
  'kyubi elm'() {
    const L = awTops(80, 3);
    if (!L.length) return '木や 岩の ある所で つかえるよ';
    aw.L = 50;
    awMod({ n: 9, j: Math.max(P.mt.d.j, 2.6) });
    L.forEach((q) => {
      awStand(q);
      awMark([V3(q.x, q.y + 1, q.z)], '#a5e887', 20);
      range(3).forEach((i) =>
        awItem(awK(0.4, i == 2), V3(q.x + Math.cos(i * 2.1), q.y + 1.2, q.z + Math.sin(i * 2.1)), { r: 2.6 }),
      );
    });
    aw.txt = '木の てっぺんに 実が なった！ とんで とろう';
  },
  'kyubi kan'() {
    aw.L = 40;
    awMod({ n: 9, j: Math.max(P.mt.d.j, 2.4) });
    let b = 0;
    awJump((n) => {
      awNote(AWC[(n - 1) % 9] + 12, 0.16, 0.6);
      awPuff(P.pos, 14, [AWRB[(n - 1) % 8], '#fff'], { s: 4 });
      aw.txt = 'ド レ ミ ファ ソ ラ シ ド レ'.split(' ').slice(0, n).join(' ');
      if (n != 9) return;
      [0, 4, 7, 12, 16].forEach((q, i) => awNote(q + 12, 0.1, 1.6, 'sine', i * 0.05));
      awHana(P.pos.clone(), '#ffd84d');
      if (!b++) awGive('pearl', 5);
    });
    awSay('9回 とぶと、音が ぜんぶ そろうよ');
  },
  'kyubi oji'() {
    aw.L = 9;
    const m = awTwin('oji', 4.4),
      q = P.pos.clone();
    awAdd(m);
    awEach(() => {
      const k = aw.t;
      const y = Math.max(q.y, -0.4) + (k < 1.2 ? -Math.sin((k / 1.2) * Math.PI * 0.5) * 1.6 : Math.min(1.5, (k - 1.2) * 14));
      m.position.set(q.x, y, q.z);
      m.rotation.y = aw.yaw;
      if (k > 1.25) return awDash(48, 30, 2.4, ['#fff', '#ffe27a']), awSay('びよーーん！'), Snd.play('dbl'), false;
      awStop();
      P.pos.set(q.x, y + 3.2, q.z);
    });
    awSay('「しっかり つかまっておれよ……」');
  },
  'kyubi par'() {
    aw.L = 45;
    let n = 0,
      y = P.pos.y + 3;
    const mk = () => {
      const a = Math.random() * TAU,
        q = V3(P.pos.x + Math.cos(a) * awR(1, 4), y, P.pos.z + Math.sin(a) * awR(1, 4)),
        m = npBub(1),
        e = awAdd(m, { s: 1.7, L: 14 });
      m.position.copy(q);
      y += 3.4;
      awEach((dt, t) => {
        if (!aw.M.includes(e)) return false;
        m.position.y = q.y + Math.sin(t + q.x) * 0.25;
        if (
          hyp(m.position.x - P.pos.x, m.position.z - P.pos.z) > 2.6 ||
          P.pos.y < m.position.y + 0.4 ||
          P.pos.y > m.position.y + 3 ||
          P.vel.y > 1
        )
          return;
        awDel(e);
        n++;
        awUp(17);
        awNote(AWC[n % 12] + 12, 0.15);
        awPuff(m.position, 16, ['#fff', '#cfe9ff', '#ffd6ec'], { s: 4 });
        aw.txt = `泡ふみ ${n}だん`;
        if (n % 4 == 0) awGive('pearl', 1);
        mk();
        return false;
      });
    };
    awUp(20);
    range(4).forEach(mk);
    awSay('空の 泡を ふんで、もっと 上へ！');
  },
  // ==== リュウ ====
  'ryu fuji'() {
    if (S.pearls < 5) return 'しんじゅが 5こ いるよ';
    aw.L = 14;
    S.pearls -= 5;
    hud();
    const O = awAt(6, 0, 1.6);
    range(5).forEach((i) => {
      const m = npThing('pearl');
      awAdd(m, {
        s: 1.2,
        L: 3,
        f: (m, t) =>
          m.position.set(
            O.x + Math.cos(i * 1.257 + t * 5) * (2.6 - t * 0.85),
            O.y + 0.5,
            O.z + Math.sin(i * 1.257 + t * 5) * (2.6 - t * 0.85),
          ),
      });
    });
    awEach((dt) => aw.t < 3 && void awPuff(O, 4, ['#ff6a3c', '#ffb13c', '#fff0b0'], { s: 1.5, vy: 4, g: -1, r: 1, sz: 0.5 }));
    awIn(3, () => {
      awPuff(O, 60, ['#ffe27a', '#fff', '#ffb13c'], { s: 7 });
      Snd.play('got');
      const e = awItem('big', O, { n: 10, v: V3(0, 8, 0) });
      e.m.traverse((o) => o.isMesh && (o.material = M_('#ffcf3a', { e: 0.5, r: 0.15 })));
      awSay('金の 大つぶしんじゅ！（10こ分）');
    });
  },
  'ryu kujira'() {
    aw.L = 20;
    const q = awWet() ? awAt(9).setY(-0.6) : awAt(9).setY(awAt(9).y),
      m = awTwin('kujira', 3);
    m.position.copy(q);
    m.rotation.y = aw.yaw + 1.2;
    awAdd(m, { f: (m, t) => (m.position.y = q.y + Math.sin(t * 1.6) * 0.3) });
    awIn(1, () => {
      const o = q.clone().setY(q.y + 4);
      awPuff(o, 70, ['#fff', '#bdf3ff'], { s: 5, vy: 14, g: 9 });
      Snd.play('splash');
      range(12).forEach((i) =>
        awIn(i * 0.08, () =>
          awItem('pearl', o, { v: V3(Math.cos(i * 2.4) * awR(2, 7), awR(11, 16), Math.sin(i * 2.4) * awR(2, 7)), wait: 0.9 }),
        ),
      );
    });
  },
  'ryu tsuchi'() {
    aw.L = 40;
    const L = awSpots(6, 7, 26, 6);
    if (L.length < 3) return awNoLand;
    let n = 0;
    L.forEach((q) => {
      const e = awAdd(awDisc('#ffe6a0', 1.5, 0.8), { pop: 0 });
      e.m.position.copy(q).y += 0.12;
      awEach(() => {
        const d = hyp(q.x - P.pos.x, q.z - P.pos.z);
        e.m.material.opacity = clamp(1.1 - d / 12) * 0.9;
        if (!awNear(q, 1.9)) return;
        n++;
        awDel(e);
        awBurst(['pearl', 'pearl'], q, 2);
        aw.txt = `みつけた ${n} / ${L.length}`;
        return false;
      });
    });
    aw.txt = '近づくと 足もとが 光るよ';
  },
  'ryu nuru'() {
    aw.L = 30;
    let n = 0;
    const O = P.pos.clone();
    range(10).forEach((i) =>
      awItem('pearl', O.clone(), {
        wait: 1,
        hold: (e, dt, t) => {
          const a = (i / 10) * TAU + t * 0.7,
            r = (4 + (i % 2) * 4.5) * Math.min(1, e.t);
          e.m.position.set(
            O.x + Math.sin(a) * r,
            awY(O.x + Math.sin(a) * r, O.z + Math.cos(a) * r) + 1.1 + Math.sin(a * 2) * 0.5,
            O.z + Math.cos(a) * r,
          );
        },
        get: () => {
          awGive('pearl', 1);
          Snd.play('pearl');
          if (++n < 10) return void (aw.txt = `${n} / 10`);
          aw.txt = '';
          awItem('big', V3(O.x, O.y + 6, O.z), { v: V3(0, 2, 0) });
          Snd.play('got');
          awSay('ぜんぶ とれた！ まん中に 大つぶが！');
        },
      }),
    );
    awAdd(awHole('#ffd6f0', 1.2)).m.position.copy(O).y += 5;
  },
  'ryu gaia'() {
    if (!awIsle() && P.biome != 'city') return awNoLand;
    aw.L = 22;
    const q = awAt(8),
      g = new T.Group(),
      a = awShell(),
      b = awShell();
    g.add(a, b);
    a.rotation.x = -0.25;
    b.rotation.set(0.2, Math.PI, 0);
    awGrow(g, q, 1, 1.15);
    g.rotation.y = aw.yaw + Math.PI;
    awEach(() => {
      const k = sstep(4, 5.5, aw.t);
      a.rotation.x = -0.1 - k * 1.1;
      b.rotation.x = 0.05 - k * 0.5;
      aw.txt = aw.t < 4 ? 'ひらくのを まっていよう……' : '';
      if (aw.t < 5.5) return;
      awSay('ひらいた！');
      Snd.play('got');
      range(8).forEach((i) =>
        awItem(i ? 'pearl' : 'big', q.clone().setY(q.y + 1.4), {
          v: V3(Math.cos(i * 0.9) * 4, awR(7, 10), Math.sin(i * 0.9) * 4),
          wait: 0.8,
        }),
      );
      return false;
    });
  },
  'ryu toki'() {
    const d = townDay(),
      a = S.aw.pl;
    if (a && a < d) {
      aw.L = 15;
      S.aw.pl = d;
      const q = awAt(6),
        m = awTree('#ffc4dc', '#ffffff');
      awGrow(m, q, 1);
      awIn(
        1.4,
        () => (
          range(4).forEach((i) =>
            awItem('big', q.clone().setY(q.y + 3), { v: V3(Math.cos(i * 1.57) * 4, 5, Math.sin(i * 1.57) * 4), wait: 0.8 }),
          ),
          Snd.play('win')
        ),
      );
      toast('きのう うめた 真珠が、大きく そだっていた！ 新しい 種も うめておいたよ');
      return void save(1);
    }
    if (a) return 'きょうの分は もう うめてあるよ。あした また 来よう';
    aw.L = 8;
    S.aw.pl = d;
    const m = awMesh('sprout', () => [
      part(cyl(0.05, 0.07, 0.6, 8), { c: '#5faf4a', p: [0, 0.3, 0] }),
      ...[-1, 1].map((s) =>
        part(sph(0.28, 12, 8), { c: '#8fdc6a', p: [s * 0.25, 0.62, 0], s: [1, 0.4, 0.6], r: [0, 0, s * 0.4] }),
      ),
    ]);
    awGrow(m, awAt(4), 1.4, 1.5);
    toast('真珠の種を うめた！ あした、おなじ技を 出してみよう');
    save(1);
  },
  'ryu yume'() {
    aw.L = 16;
    const q = awAt(5),
      c = AWRB[(Math.random() * 8) | 0],
      e = awAdd(
        awMesh('egg' + c, () => [
          part(sph(1, 28, 20), { c, t: '#ffffff', p: [0, 1.15, 0], s: [0.85, 1.15, 0.85] }),
          ...range(5).map((i) =>
            part(star(0.18, 0.05), {
              c: '#fff',
              p: [Math.sin(i * 1.3) * 0.72, 0.7 + i * 0.24, Math.cos(i * 1.3) * 0.72],
              r: [0, i * 1.3, 0],
            }),
          ),
        ]),
      );
    e.m.position.copy(q);
    awEach((dt, t) => {
      e.m.rotation.z = Math.sin(t * (6 + aw.t * 4)) * 0.03 * aw.t;
      if (aw.t < 3.2) return;
      awDel(e);
      const r = Math.random();
      awPuff(q.clone().setY(q.y + 1), 50, [c, '#fff', '#ffe27a'], { s: 6 });
      Snd.play(r < 0.12 ? 'win' : 'got');
      const L = r < 0.12 ? ['houseki', 'big', 'big'] : r < 0.5 ? ['big', 'pearl', 'pearl'] : [npPick(), npPick(), npPick(1)];
      awBurst(L, q, 3);
      awSay(r < 0.12 ? 'キラキラの 大あたり！！' : 'ぱかっ！ なにが 出たかな？');
      return false;
    });
  },
  'ryu oro'() {
    aw.L = 33;
    const L = awSpots(8, 8, 26, 6, awAny);
    let n = 0;
    L.forEach((q, i) => {
      const e = awItem('pearl', q.setY(q.y + 0.9), {
        r: 2.4,
        get: () => {
          n++;
          awNote(AWC[n - 1] + 12, 0.15);
          aw.txt = `${n} / 8色`;
          awGive('pearl', 1);
          if (n == 8) awItem('big', V3(P.pos.x, P.pos.y + 8, P.pos.z), { n: 10 }), Snd.play('win'), awSay('8色 そろった！');
        },
      });
      e.s = 1.9;
      e.m.traverse((o) => o.isMesh && (o.material = M_(ORO[i].c, { e: 0.5, r: 0.2 })));
      awAdd(awBeam(ORO[i].c, 14, 0.4), { L: 30 }).m.position.copy(q);
    });
    aw.txt = '30秒で 8色 あつめよう';
  },
  'ryu rai'() {
    aw.L = 40;
    let n = 0,
      left = 4;
    const nx = () => {
      const q = awSpots(1, 7, 14, 1, awAny, P.pos)[0] || awAt(6),
        e = awItem('pearl', q.setY(q.y + 0.9), {
          r: 2.4,
          get: () => {
            n++;
            left = Math.max(1.8, 4 - n * 0.12);
            awNote(AWC[n % 12] + 12, 0.15);
            if (n % 2 == 0) awGive('pearl', 1);
            dnBolt(q.clone(), P.pos.clone().setY(P.pos.y + 1), 0.3, 0.08);
            n < 20 ? nx() : (awSay('20こ！ でんきの 名人！'), Snd.play('win'), awIn(1, awStopAll));
          },
        });
      e.s = 1.7;
      e.m.traverse((o) => o.isMesh && (o.material = M_('#ffe25a', { e: 0.9 })));
      dnBolt(P.pos.clone().setY(P.pos.y + 1), q.clone(), 0.35, 0.1);
    };
    nx();
    awMod({ sp: Math.max(P.mt.d.sp, 17) });
    awEach((dt) => {
      aw.txt = `${n}れんさ　でんき ${'■'.repeat(Math.ceil(Math.max(0, left) * 2))}`;
      if ((left -= dt) < 0 && n < 20) return awSay(`${n}れんさ！`), Snd.play('pearl'), (aw.txt = ''), awIn(0.6, awStopAll), false;
    });
  },
  'ryu cla'() {
    aw.L = 36;
    awCatch(
      30,
      () => (Math.random() < 0.22 ? 'uni' : 'pearl'),
      (n) => (
        awGive('pearl', Math.min(20, n)),
        Snd.play('win'),
        toast(`${n}こ うけとめた！ しんじゅ +${Math.min(20, n)}`),
        awIn(2, awStopAll)
      ),
    );
    awSay('真珠を うけとめて！ うには よけてね');
  },
  'ryu mok'() {
    aw.L = 26;
    awWx(2);
    const c = awAdd(awCloudM(3.4)).m;
    awEach(() => void c.position.set(P.pos.x, P.pos.y + 15, P.pos.z));
    range(15).forEach((i) =>
      awIn(1.5 + i * 1.25, () =>
        awItem('pearl', V3(P.pos.x + awR(-9, 9), P.pos.y + 14, P.pos.z + awR(-9, 9)), { g: 6, v: V3(0, -2, 0) }),
      ),
    );
    awSay('真珠の 夕立だ！');
  },
  'ryu mir'() {
    aw.L = 30;
    const f = new Set();
    let n = 0;
    awSpots(6, 6, 20, 5).forEach((q) => awItem('pearl', q.setY(q.y + 0.7), { n: 2 }));
    awEach(() => {
      aw.txt = `2こに なった 真珠 ${n}`;
      for (const q of pearls)
        if (q.off > 239.5 && !f.has(q) && n < 16) {
          f.add(q);
          n++;
          awItem('pearl', V3(P.pos.x, P.pos.y + 1, P.pos.z), { v: V3(awR(-3, 3), 7, awR(-3, 3)), wait: 0.6 });
        }
    });
    awAdd(awMirror(1)).m.position.copy(awAt(6));
    awSay('まわりの 真珠が 2こに！ いまのうちに あつめよう');
  },
  'ryu elm'() {
    if (awWet()) return awNoLand;
    aw.L = 25;
    const q = awAt(7),
      m = awTree(ELS[season()][1], '#ffffff');
    awGrow(m, q, 1.5, 1.2);
    const L = range(6).map((i) =>
      awItem('pearl', q.clone(), {
        r: 0.1,
        hold: (e) =>
          e.dn
            ? false
            : (e.m.position.set(q.x + Math.cos(i * 1.05) * 1.9, q.y + 2.9 + (i % 2) * 0.9, q.z + Math.sin(i * 1.05) * 1.9), true),
      }),
    );
    let n = 0,
      cd = 0;
    awEach((dt, t) => {
      cd -= dt;
      m.rotation.z = cd > 0 ? Math.sin(t * 24) * 0.09 * cd : 0;
      aw.txt = n < 6 ? '木に ぶつかって ゆらそう' : '';
      if (aw.t < 2 || cd > 0 || n >= 6 || hyp(P.pos.x - q.x, P.pos.z - q.z) > 2.8) return;
      cd = 0.9;
      Snd.note(160, 0, 0.2, 0.14, 'triangle', 90);
      for (let i = 0; i < 2 && n < 6; i++, n++) {
        const e = L[n];
        e.dn = 1;
        e.v = V3(Math.cos(n * 1.05) * 3, 2, Math.sin(n * 1.05) * 3);
        const o = e.m.position.clone();
        awDel(e);
        awItem('pearl', o, { v: e.v, n: 2, wait: 0.5 });
      }
    });
  },
  'ryu kan'() {
    aw.L = 60;
    const M = [
        [0, 2, 4, 5, 7, 9, 11, 12],
        [7, 4, 7, 9, 7, 4, 2, 0],
        [0, 4, 7, 12, 11, 7, 9, 7],
        [12, 11, 9, 7, 5, 4, 2, 0],
        [4, 4, 5, 7, 7, 5, 4, 2],
      ][(Math.random() * 5) | 0],
      L = range(8).map((i) => awAt(6 + i * 4.5, Math.sin(i * 1.2) * 5, 1));
    let n = 0;
    L.forEach((q, i) =>
      awItem('pearl', q, {
        r: 2.2,
        hold: (e, dt, t) => (
          e.m.scale.setScalar((i == n ? 2 + Math.sin(t * 6) * 0.3 : 1.1) * Math.min(1, e.t * 2)), i == n ? false : true
        ),
        get: () => {
          n++;
          awNote(M[i] + 12, 0.17, 0.6);
          awGive('pearl', 1);
          if (n == 8)
            awIn(
              0.7,
              () => (
                M.forEach((q, j) => awNote(q + 12, 0.12, 0.4, 'sine', j * 0.22)), awSay('1曲 できあがり！'), awGive('pearl', 4)
              ),
            ),
              awIn(3.5, awStopAll);
        },
      }),
    );
    awSay('大きく ひかる 真珠から、じゅんばんに');
  },
  'ryu oji'() {
    const d = townDay(),
      a = S.aw.ha;
    if (a && a >= d) return 'はたけの 真珠は そだっている とちゅう。あしたが たのしみだね';
    aw.L = 16;
    const m = awTwin('oji', 3.4),
      q = awAt(9);
    if (height(q.x, q.z) < 0) q.y = -0.3;
    m.position.copy(q);
    m.rotation.y = aw.yaw + 1.4;
    awAdd(m);
    if (a) {
      range(12).forEach((i) =>
        awIn(1 + i * 0.1, () =>
          awItem('pearl', q.clone().setY(q.y + 2.5), {
            v: V3(Math.cos(i * 2.4) * awR(3, 6), awR(7, 10), Math.sin(i * 2.4) * awR(3, 6)),
            wait: 0.8,
          }),
        ),
      );
      toast('「よう みのったぞい」 真珠を しゅうかくした！ また 植えておいたよ');
    } else toast('「よし、はたけに うえておくぞい」 あした、おなじ技で しゅうかくしよう');
    S.aw.ha = d;
    save(1);
  },
  'ryu par'() {
    aw.L = 30;
    const q = awAt(8, 0, 2.4),
      m = npBub(1, 1),
      e = awAdd(m, { s: 2 });
    range(6).forEach((i) => {
      const o = npThing('pearl');
      o.scale.setScalar(0.5);
      o.position.set(Math.cos(i * 1.05) * 0.5, Math.sin(i * 2) * 0.25, Math.sin(i * 1.05) * 0.5);
      m.add(o);
    });
    m.position.copy(q);
    awEach((dt, t) => {
      m.position.y = q.y + Math.sin(t) * 0.3;
      m.rotation.y = t * 0.6;
      if (aw.t < 1 || !awNear(m.position, 3.6, 7)) return;
      awDel(e);
      Snd.note(420, 0, 0.3, 0.16, 'sine', 900);
      awPuff(m.position, 70, AWRB, { s: 8 });
      range(10).forEach((i) =>
        awItem('pearl', m.position, {
          n: 2,
          v: V3(Math.cos(i * 2.4) * awR(2, 6), awR(5, 9), Math.sin(i * 2.4) * awR(2, 6)),
          wait: 0.6,
        }),
      );
      return false;
    });
    awSay('真珠だけの 大あわ！');
  },
  // ==== ふしちょう ====
  'fuji kujira'() {
    if (!awWet()) return awNoSea;
    aw.L = 30;
    const q = awAt(5).setY(0),
      m = new T.Mesh(new T.CylinderGeometry(3, 4, 80, 30, 12, true).translate(0, 40, 0), dnGlow('#8fdcff', 0.35));
    m.position.copy(q);
    awAdd(m);
    awEach((dt) => {
      awPuff(V3(q.x + awR(-3, 3), awR(0, 50), q.z + awR(-3, 3)), 3, ['#fff', '#bdf3ff'], { s: 1, vy: 12, g: 0, l: 1 });
      if (hyp(P.pos.x - q.x, P.pos.z - q.z) < 4.4 && P.pos.y < 78)
        (P.vel.y = lerp(P.vel.y, 17, 1 - Math.exp(-dt * 5))),
          (P.ground = false),
          (P.air = 0.2),
          (P.swim = false),
          P.mt && (P.mt.deep = 0),
          P.pos.y < 0.2 && (P.pos.y = 0.2);
    });
    aw.txt = '水の はしらに 入って、空へ！';
  },
  'fuji tsuchi'() {
    const h = awChests(1e4)[0];
    if (!h) return '宝箱が ぜんぶ あいているみたい。しばらくすると 元に もどるよ';
    aw.L = 60;
    awMark([V3(h.x, h.y, h.z)], '#ffe27a', 90);
    const g = range(9).map(() => awAdd(awStar('#ffd84d', 1)).m);
    awEach((dt, t) => {
      const a = Math.atan2(h.x - P.pos.x, h.z - P.pos.z),
        d = hyp(h.x - P.pos.x, h.z - P.pos.z);
      g.forEach((m, i) => {
        const e = 5 + ((i * 5 + t * 9) % 45);
        m.visible = e < d;
        m.position.set(
          P.pos.x + Math.sin(a) * e,
          Math.max(P.pos.y + 1.5, awY(P.pos.x + Math.sin(a) * e, P.pos.z + Math.cos(a) * e) + 2),
          P.pos.z + Math.cos(a) * e,
        );
        m.rotation.y = a;
      });
      aw.txt = `宝箱まで ${Math.round(d)}m`;
      if (h.open || S.chest[h.i]) return awSay('みつけた！'), awIn(1, awStopAll), (aw.txt = ''), false;
    });
  },
  'fuji nuru'() {
    aw.L = 180;
    const q = P.pos.clone().setY(P.pos.y + 15),
      m = new T.Mesh(sph(1.9, 28, 20), new T.MeshBasicMaterial({ color: '#fff0b8', fog: false })),
      h = new T.Mesh(sph(3, 24, 18), dnGlow('#ffb84d', 0.35));
    m.add(h);
    m.position.copy(q);
    awAdd(m, { f: (m, t) => h.scale.setScalar(1 + Math.sin(t * 2) * 0.07) });
    awLight(q, '#ffd9a0', 900, 85);
    awSay('小さな 太陽が のぼった。まわりが ぽかぽか');
    P.fx.warm = Math.max(P.fx.warm || 0, 180);
  },
  'fuji gaia'() {
    if (awWet()) return awNoLand;
    aw.L = 40;
    const q = awAt(6);
    awGrow(
      awMesh('vent', () => [
        part(new T.CylinderGeometry(1.7, 2.8, 1.1, 20, 1, true), { c: '#8a6a58', t: '#d9a884', p: [0, 0.4, 0] }),
        part(cyl(1.6, 1.6, 0.1, 20), { c: '#ffb46b', k: 1.4, p: [0, 0.5, 0] }),
      ]),
      q,
      0.8,
    );
    awEach((dt) => {
      awPuff(V3(q.x, q.y + 1, q.z), 3, ['#fff', '#ffe9cf'], { s: 1.2, vy: 15, g: -1, l: 1.8, sz: 0.9, r: 1 });
      if (hyp(P.pos.x - q.x, P.pos.z - q.z) < 3.8 && P.pos.y > q.y - 1 && P.pos.y < q.y + 75)
        (P.vel.y = lerp(P.vel.y, 15, 1 - Math.exp(-dt * 5))), (P.ground = false), (P.air = 0.2);
    });
    aw.txt = 'ゆげの 上に のると、ずっと のぼれるよ';
  },
  'fuji toki'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 9;
    const L = sectors
      .filter((s) => YPROP[s.t] && hyp(s.x - P.pos.x, s.z - P.pos.z) < SEC * 0.5 + 34)
      .flatMap((s) => yProps(s).filter((q) => !q.hd && hyp(q.x - P.pos.x, q.z - P.pos.z) < 30 && YPROP[q.s.t][2] > 1.6));
    if (L.length < 2) return '木の ある所で つかえるよ';
    const U_ = L.slice(0, 14);
    awEnd(() => U_.forEach((q) => awShow(q)));
    U_.forEach((q, i) => {
      awHid(q);
      const m = awProp(q);
      awAdd(m, {
        pop: 0,
        f: (m, t) => {
          const k = t < 1 ? 1 - t * 0.94 : 0.06 + 0.94 * sstep(1.5 + i * 0.1, 5 + i * 0.15, t);
          m.scale.setScalar(Math.max(0.05, k) * q.k);
        },
      });
      awPuff(V3(q.x, q.y + 2, q.z), 12, ['#ffb13c', '#a5e887', '#fff'], { s: 4 });
    });
    awArp([12, 16, 19, 24]);
    awSay('小さな芽に もどって、もういちど そだつ');
  },
  'fuji yume'() {
    aw.L = 45;
    const E = range(8).map((i) => {
      const c = AWRB[i],
        q = awAt(6 + (i % 4) * 7, (i % 2 ? 1 : -1) * (3 + i * 0.8), 1 + i * 0.4),
        m = awMesh('ball' + c, () => [
          part(sph(1.5, 26, 18), { c, t: '#ffffff', p: [0, 4.3, 0], s: [1, 1.12, 1] }),
          part(cyl(0.02, 0.02, 2.4, 5), { c: '#fff', p: [0, 1.6, 0] }),
          part(tor(0.5, 0.09, 8, 24), { c: '#ffcf6b', p: [0, 0.1, 0] }),
        ]);
      m.position.copy(q);
      return Object.assign(awAdd(m), { q });
    });
    let on = null,
      cd = 0;
    awEach((dt, t) => {
      cd -= dt;
      E.forEach((e, i) => {
        if (e === on) return;
        e.m.position.set(e.q.x + Math.sin(t * 0.5 + i) * 1.2, (e.y = (e.y ?? e.q.y) + dt * 0.5), e.q.z);
        if (!on && cd < 0 && aw.t > 0.8 && awNear(e.m.position, 2.4))
          (on = e), awNote(AWC[i] + 12), (aw.txt = 'ジャンプで はなす');
      });
      if (!on) return;
      on.y += dt * 7;
      on.m.position.y = on.y;
      on.m.position.x += P.vel.x * dt * 0.7;
      on.m.position.z += P.vel.z * dt * 0.7;
      if (In.jump > 0 || P.vel.y > 7 || on.y > 110) return (on = null), (cd = 0.8), (aw.txt = ''), awUp(14);
      P.pos.set(on.m.position.x, on.y - 1, on.m.position.z);
      P.ground = false;
      P.air = 0.2;
      P.swim = false;
      P.vel.y = 0;
    });
    awSay('気球に ふれると、つかまって 空へ！');
  },
  'fuji oro'() {
    aw.L = 14;
    const a = Cam.yaw + Math.PI,
      at = (d, s, h) => V3(P.pos.x + Math.sin(a) * d - Math.cos(a) * s, P.pos.y + h, P.pos.z + Math.cos(a) * d + Math.sin(a) * s);
    ORO.forEach((o, i) =>
      awIn(0.4 + i * 0.7, () => (awHana(at(48, (i - 3.5) * 9, 26 + (i % 3) * 7), o.c), awNote(AWC[i] + 12, 0.1))),
    );
    awIn(7, () => {
      ORO.forEach((o, i) => awHana(at(52, (i - 3.5) * 13, 34 + Math.sin(i * 1.7) * 10), o.c, 70));
      Snd.play('win');
      awSay('ドドーーン！！');
    });
  },
  'fuji rai'() {
    aw.L = 30;
    const Y = Math.max(P.pos.y + 26, 40),
      L = range(6).map((i) => awAt(14 + i * 30, Math.sin(i * 1.5) * 20, 0).setY(Y + i * 3));
    L.forEach((q) => {
      const m = awCloudM(2.4);
      m.position.copy(q).y -= 1.9;
      awAdd(m);
      awPlat({ x: q.x, z: q.z, y: q.y - 0.1, r: 4 });
    });
    awIn(0.5, () => awHop(L, 0.28, 1, () => awSay('6つ先の 雲まで！'), 0.3));
  },
  'fuji cla'() {
    if (!awIsle()) return awNoIsle;
    const L = sectors
      .filter((s) => YPROP[s.t] && hyp(s.x - P.pos.x, s.z - P.pos.z) < SEC * 0.5 + 24)
      .flatMap((s) => yProps(s).filter((q) => !q.hd && hyp(q.x - P.pos.x, q.z - P.pos.z) < 20))
      .sort((a, b) => hyp(a.x - P.pos.x, a.z - P.pos.z) - hyp(b.x - P.pos.x, b.z - P.pos.z))
      .slice(0, 8);
    if (!L.length) return '木や 岩の ある所で つかえるよ';
    aw.L = 60;
    let st = 0;
    awMod({ fly: 1, air: 18 });
    awEnd(() => L.forEach((q) => awShow(q)));
    const E = L.map((q, i) => {
      awHid(q);
      const m = awProp(q),
        s = Math.min(1, 2.4 / YPROP[q.s.t][2]) * q.k;
      return awAdd(m, {
        s,
        f: (m, t, dt) =>
          st < 2 &&
          m.position.lerp(
            V3(P.pos.x + Math.cos(i * 0.785) * 2.6, P.pos.y - 2.6 - (i % 2), P.pos.z + Math.sin(i * 0.785) * 2.6),
            Math.min(1, dt * 6),
          ),
      });
    });
    awUp(17);
    awIn(2, () => (st = 1));
    awEach(() => {
      aw.txt = st == 1 ? '飛んで はこぼう。地面に おりると おける' : '';
      if (st != 1 || !P.ground) return;
      st = 2;
      awStop();
      E.forEach((e, i) => {
        const q = V3(P.pos.x + Math.cos(i * 0.785) * 6.5, 0, P.pos.z + Math.sin(i * 0.785) * 6.5);
        e.m.position.set(q.x, awY(q.x, q.z), q.z);
        awPuff(e.m.position, 12, dirtC(), { s: 3 });
      });
      Snd.play('got');
      awSay('どさっ！ ならべたよ（30秒で 元の場所へ もどる）');
      aw.L = aw.t + 30;
    });
  },
  'fuji mok'() {
    aw.L = 60;
    awTint('#ff9a6a', 0.75, '#c86aa8');
    awMod({ fly: 1, air: 20, j: 1.3 });
    let l = V3(1e9, 0, 0),
      n = 0;
    awUp(20);
    awEach(() => {
      if (P.ground || P.pos.y < awY(P.pos.x, P.pos.z) + 5 || n >= 26 || l.distanceTo(P.pos) < 7) return;
      l = P.pos.clone();
      n++;
      const m = awCloudM(1.5);
      m.position.copy(l).y -= 2.4;
      m.traverse((o) => o.isMesh && (o.material = M_('#ffc4cf', { v: 1, e: 0.25, r: 1 })));
      awAdd(m);
      awPlat({ x: l.x, z: l.z, y: l.y - 1.3, r: 2.3 });
    });
    awSay('夕やけの 空へ。とんだあとに 雲の道が のこる');
  },
  'fuji mir'() {
    aw.L = 40;
    const m = awMesh(
        'lightwing',
        ({ flat }) =>
          LR((s) => [
            part(
              flat(
                [
                  [0, 0.2],
                  [0.9 * s, 1.5],
                  [2.2 * s, 1.3],
                  [1.9 * s, 0.2],
                  [0, -0.1],
                ],
                0.01,
              ),
              { c: '#ffd84d' },
            ),
            part(
              flat(
                [
                  [0, 0],
                  [1.5 * s, -0.1],
                  [1.4 * s, -1.3],
                  [0.5 * s, -1.2],
                  [0, -0.3],
                ],
                0.01,
              ),
              { c: '#ff8fd0' },
            ),
          ]).flat(),
        new T.MeshBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          fog: false,
          side: T.DoubleSide,
        }),
      ),
      g = new T.Group();
    m.castShadow = false;
    m.rotation.x = -Math.PI / 2;
    g.add(m);
    awAdd(g, { pop: 0 });
    awEach((dt, t) => {
      g.position.set(P.pos.x, awY(P.pos.x, P.pos.z) + 0.3, P.pos.z);
      g.rotation.y = P.yaw + Math.PI;
      const s = (5 + clamp(P.pos.y - g.position.y, 0, 20) * 0.25) * Math.min(1, aw.t);
      g.scale.set(s * (0.75 + 0.25 * Math.sin(t * 3)), 1, s);
    });
    awSay('地面に、大きな 光の蝶');
  },
  'fuji elm'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 30;
    awMod({ fly: 1, air: 22 });
    awUp(18);
    awPaint(2, 26);
    awSay('飛んだ下が、紅葉に そまっていく');
  },
  'fuji kan'() {
    aw.L = 40;
    awMod({ fly: 1, air: 18 });
    awUp(16);
    const L = [];
    let w = 0,
      n = 0;
    const g0 = P.pos.y;
    awEach((dt) => {
      if ((w -= dt) > 0) return;
      w = 0.25;
      if (L.length < 40) {
        const k = AWC[clamp(Math.round((P.pos.y - g0) / 3), 0, 11) | 0];
        L.push(k);
        awNote(k + 12, 0.14, 0.35);
        const m = awAdd(awStar(AWRB[k % 8], 0.8)).m;
        m.position.copy(P.pos).y += 1;
        aw.txt = `♪ ろくおん中 ${Math.ceil((40 - L.length) / 4)}`;
        if (L.length == 40) awSay('できた！ くりかえし ながすよ');
      } else {
        aw.txt = '♪ きみの 曲';
        const k = L[n % 40];
        awNote(k + 12, 0.1, 0.3);
        if (n % 4 == 0) awNote(k - 12, 0.1, 0.5);
        awPuff(aw.M[n % 40]?.m.position || P.pos, 6, [AWRB[k % 8], '#fff'], { s: 2 });
        n++;
      }
    });
    awSay('高く 飛ぶと 高い音。10秒ぶんの 曲を 作ろう');
  },
  'fuji oji'() {
    aw.L = 120;
    const m = awTwin('oji', 5.5),
      y0 = Math.max(P.pos.y, 0);
    awDrive(m, {
      sp: 20,
      top: 4,
      turn: 1.4,
      ky: 1.2,
      y: (x, z, t) => Math.max(y0 + Math.min(1, t / 6) * 62, height(x, z) + 14 * Math.min(1, t / 3)) + Math.sin(t * 0.8) * 0.8,
      f: (m, v, dt) =>
        Math.random() < dt * 12 &&
        awPuff(V3(m.position.x + awR(-5, 5), m.position.y - 2, m.position.z + awR(-5, 5)), 1, ['#fff', '#ffe9cf'], {
          s: 0.6,
          vy: -2,
          g: 0,
          l: 2,
          sz: 0.9,
        }),
    });
    awSay('「おお……わしが 空を とぶとはのう！」');
    aw.txt = 'むいた方へ すすむ。ジャンプで おりる';
  },
  'fuji par'() {
    aw.L = 60;
    range(10).forEach((i) => {
      const q = awAt(8 + (i % 5) * 6, ((i * 7) % 11) * 2.6 - 13, 1),
        m = npBub(1),
        f = new T.Mesh(sph(0.3, 12, 9), new T.MeshBasicMaterial({ color: '#ffcf6b', fog: false }));
      m.add(f);
      const s = awR(0.9, 1.5);
      awAdd(m, {
        s,
        f: (m, t) =>
          m.position.set(
            q.x + Math.sin(t * 0.4 + i) * 2,
            q.y + t * 0.45 + Math.sin(t + i) * 0.3,
            q.z + Math.cos(t * 0.3 + i) * 2,
          ),
      });
    });
    awLight(awAt(14, 0, 6), '#ffb860', 160, 50);
    awSay(awDay() ? 'ともしびの 泡。夜に 見ると、もっと きれい' : '夜空へ、ゆっくり のぼっていく……');
  },
  // ==== クジラ ====
  'kujira tsuchi'() {
    if (!awWet() && !P.mt.deep) return awNoSea;
    aw.L = 50;
    const q = awSpots(1, 24, 60, 1, awSea)[0];
    if (!q) return 'もうすこし 広い 海で つかえるよ';
    q.y = height(q.x, q.z);
    let w = 0,
      ok = 0;
    const e = awAdd(awBox());
    e.m.position.copy(q);
    awEach((dt) => {
      const d = hyp(q.x - P.pos.x, q.z - P.pos.z);
      aw.txt = ok ? '' : `こだままで ${Math.round(d)}m`;
      if (!ok && (w -= dt) < 0) {
        w = clamp(d / 24, 0.35, 2.4);
        awNote(d < 8 ? 24 : 12, 0.15, 0.3, 'sine');
        awIn(Math.min(1.2, d / 50), () => awNote(d < 8 ? 24 : 12, 0.07, 0.5, 'sine'));
        const r = awAdd(new T.Mesh(new T.RingGeometry(0.92, 1, 48).rotateX(-Math.PI / 2), dnGlow('#8fe4ff', 0.7)), {
          L: 1.3,
          pop: 0,
          f: (m, t) => (m.scale.setScalar(1 + t * 18), (m.material.opacity = 0.7 * (1 - t / 1.3))),
        });
        r.m.position.set(P.pos.x, Math.max(P.pos.y, 0.15), P.pos.z);
      }
      if (ok || d > 5) return;
      ok = 1;
      awDel(e);
      Snd.play('win');
      awSay('真下に 宝が！ うかんでくるよ');
      range(7).forEach((i) =>
        awIn(0.6 + i * 0.1, () =>
          awItem(i < 4 ? 'pearl' : npPick(i == 6), V3(q.x, P.mt?.deep ? q.y + 1 : 0.3, q.z), {
            v: V3(Math.cos(i) * 3, 8, Math.sin(i) * 3),
            y: P.mt?.deep ? q.y : 0,
          }),
        ),
      );
      awIn(10, awStopAll);
      return false;
    });
  },
  'kujira nuru'() {
    if (!awWet()) return awNoSea;
    aw.L = 25;
    const q = awAt(12).setY(0.2),
      g = new T.Group();
    range(4).forEach((i) => {
      const m = new T.Mesh(tor(2.4 + i * 2, 0.3, 8, 60, 4.8).rotateX(Math.PI / 2), dnGlow(i % 2 ? '#ffffff' : '#8fdcff', 0.55));
      m.rotation.y = i * 1.3;
      g.add(m);
    });
    g.position.copy(q);
    awAdd(g, { f: (m, t) => (m.rotation.y = -t * 2.6) });
    range(8).forEach((i) =>
      awIn(1 + i * 0.5, () =>
        awItem(awK(0.35, i == 7), q, {
          y: 0,
          hold: (e, dt, t) => {
            const r = Math.min(9, 1 + e.t * 2.6),
              a = i * 0.785 - t * 1.4;
            e.m.position.set(q.x + Math.sin(a) * r, 0.5, q.z + Math.cos(a) * r);
          },
          r: 2.8,
        }),
      ),
    );
    Snd.note(90, 0, 3, 0.16, 'sine', 200);
    awSay('うずから、海の底の ものが うかんでくる');
  },
  'kujira gaia'() {
    if (!awWet()) return awNoSea;
    if (hyp(P.pos.x, P.pos.z) > 640 || hyp(P.pos.x, P.pos.z) < 200) return 'さくらの島の まわりの 海で つかえるよ';
    const a = Math.atan2(P.pos.x, P.pos.z) + Math.PI;
    let r = 560;
    for (; r > 300; r -= 6) if (height(Math.sin(a) * r, Math.cos(a) * r) > -2) break;
    r += 12;
    aw.L = 9;
    const o = P.pos.clone(),
      b = V3(Math.sin(a) * r, 0, Math.cos(a) * r);
    awPuff(o, 70, ['#fff', '#bdf3ff'], { s: 8, vy: 9, g: 10 });
    Snd.play('splash');
    fade(1);
    awIn(0.7, () => {
      P.pos.copy(b);
      P.vel.set(0, 0, 0);
      if (awP) (awP.x = b.x), (awP.z = b.z), (awP.y = 0);
      Cam.yaw = a;
    });
    awIn(
      1.2,
      () => (
        fade(0), awUp(20), awPuff(b, 80, ['#fff', '#bdf3ff', '#c09a6a'], { s: 9, vy: 11, g: 10 }), awSay('島の 反対がわに 出た！')
      ),
    );
  },
  'kujira toki'() {
    if (!awWet() && !P.mt.deep) return awNoSea;
    aw.L = 180;
    const K_ = Object.keys(FISH).filter((k) => /mukasi|mhill|old|past/.test(FISH[k][1])),
      L = (K_.length ? K_ : Object.keys(FISH).filter((k) => !isLeg(k) && !LUFISH[k])).slice(0, 7);
    L.forEach((k, i) => {
      const m = awMesh('fish' + k, () => fishGeo(k));
      m.geometry.boundingSphere || m.geometry.computeBoundingSphere();
      const s = (1.4 + (i % 3) * 0.6) / m.geometry.boundingSphere.radius;
      awAdd(m, {
        s,
        f: (m, t) => {
          const a = t * (0.25 + i * 0.03) + i * 0.9,
            r = 9 + (i % 3) * 5,
            x = P.pos.x + Math.sin(a) * r,
            z = P.pos.z + Math.cos(a) * r;
          m.position.lerp(
            V3(
              x,
              P.mt?.deep
                ? Math.max(height(x, z) + 1.5, P.pos.y + Math.sin(a * 2) * 3)
                : Math.max(0, Math.sin(t * 0.9 + i * 2)) * 3.5 - 0.7,
              z,
            ),
            m.ok ? 0.06 : 1,
          );
          m.ok = 1;
          m.rotation.y = a + Math.PI / 2;
        },
      });
    });
    awTint('#7fd0c0', 0.3);
    awSay('千年まえの 魚たちが、とびはねる！');
  },
  'kujira yume'() {
    if (!awWet()) return awNoSea;
    aw.L = 60;
    const E = range(5).map((i) => {
      const g = new T.Group(),
        l = awLamb(1.3);
      l.scale.setScalar(1.3);
      l.position.y = 0.3;
      g.add(awTub(AWRB[i * 1]), l);
      g.userData.s = 1;
      g.position.copy(awAt(9 + i * 9, Math.sin(i * 1.7) * 6)).y = -0.1;
      const e = awAdd(g);
      e.h = 2.4;
      return e;
    });
    let n = 0,
      lst = -1;
    awEach((dt, t) =>
      E.forEach((e, i) => {
        e.m.position.y = -0.1 + Math.sin(t * 1.6 + i) * 0.2;
        e.m.rotation.y += dt * 0.3;
      }),
    );
    awPads(
      E,
      17,
      (i, e) => {
        if (i != lst) n++;
        lst = i;
        awNote(AWC[n % 12] + 12, 0.15);
        aw.txt = `のりついだ 数 ${n}`;
        // うしろの 子が、前へ まわる
        const b = E[(i + 1) % 5];
        const q = V3(P.pos.x + Math.sin(P.yaw) * 10, -0.1, P.pos.z + Math.cos(P.yaw) * 10);
        if (height(q.x, q.z) < -1) b.m.position.copy(q), awPuff(q, 12, ['#fff', '#bdf3ff'], { s: 3 });
        if (n % 3 == 0) awGive('pearl', 1);
      },
      2.4,
    );
    awUp(17);
    awSay('うきわの ひつじに、ぴょんぴょん のりつごう');
  },
  'kujira oro'() {
    if (!awWet()) return awNoSea;
    aw.L = 32;
    let n = 0;
    range(8).forEach((i) =>
      awIn(1 + i * 3.2, () => {
        const a = P.yaw,
          o = P.pos.clone(),
          m = awMesh('wv' + i, () => [
            part(new T.CylinderGeometry(1.5, 1.5, 22, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), {
              c: ORO[i].c,
              t: '#ffffff',
              s: [1, 1, 1.4],
            }),
          ]);
        m.rotation.y = a;
        let hit = 0;
        awAdd(m, {
          L: 3,
          f: (m, t) => {
            const d = 26 - t * 17;
            m.position.set(o.x + Math.sin(a) * d, 0, o.z + Math.cos(a) * d);
            const e = (P.pos.x - m.position.x) * Math.sin(a) + (P.pos.z - m.position.z) * Math.cos(a);
            if (hit || Math.abs(e) > 2) return;
            hit = 1;
            if (P.pos.y > 0.5) n++, awUp(15 + n * 1.5), awNote(AWC[i] + 12, 0.16), awSay('ナイス！'), awGive('pearl', 1);
            else Snd.play('splash'), awSay('ざぶーん');
            aw.txt = `とべた波 ${n} / ${i + 1}`;
          },
        });
      }),
    );
    awIn(28, () => toast(n == 8 ? '8つの 波を ぜんぶ とびこえた！！' : `${n}つの 波を とびこえた！`));
    awSay('波が きたら、タイミングよく ジャンプ！');
  },
  'kujira rai'() {
    if (!awWet() && !P.mt.deep) return awNoSea;
    aw.L = 300;
    const d = awAdd(awDisc('#3fd8ff', 34, 0.22)).m;
    const l = awLight(P.pos, '#4fd8ff', 90, 46);
    awEach((dt) => {
      d.position.set(P.pos.x, 0.12, P.pos.z);
      l.position.set(P.pos.x, P.pos.y + 2.5, P.pos.z);
      const v = hyp(P.vel.x, P.vel.z);
      if (awWet() && Math.random() < dt * (6 + v * 2))
        awPuff(V3(P.pos.x + awR(-1, 1), P.mt?.deep ? P.pos.y : 0.15, P.pos.z + awR(-1, 1)), 2, ['#7ff0ff', '#3fb0ff', '#fff'], {
          s: 1,
          vy: 0.4,
          g: 0,
          l: 3,
          sz: 0.34,
        });
      if (awWet() && Math.random() < dt * 9)
        awPuff(V3(P.pos.x + awR(-26, 26), 0.15, P.pos.z + awR(-26, 26)), 1, ['#7ff0ff', '#bff8ff'], {
          s: 0.3,
          vy: 0.3,
          g: 0,
          l: 2.4,
          sz: 0.4,
        });
    });
    awSay(awDay() ? '海が 青く 光りだした。夜だと もっと きれい' : '海が 青く 光っている……');
  },
  'kujira cla'() {
    if (!awWet() && !P.mt.deep) return awNoSea;
    aw.L = 34;
    const K_ = Object.keys(FISH).filter((k) => !isLeg(k) && !LUFISH[k] && /sea/.test(FISH[k][1]));
    let n = 0;
    range(8).forEach((i) => {
      const k = K_[(Math.random() * K_.length) | 0],
        m = awMesh('fish' + k, () => fishGeo(k));
      m.geometry.boundingSphere || m.geometry.computeBoundingSphere();
      let a = i * 0.785,
        r = 12;
      const q = V3(P.pos.x + Math.sin(a) * r, 0.4, P.pos.z + Math.cos(a) * r);
      const e = awAdd(m, { s: 1.5 / m.geometry.boundingSphere.radius });
      awEach((dt, t) => {
        const d = hyp(q.x - P.pos.x, q.z - P.pos.z);
        if (d < 6) a = Math.atan2(q.x - P.pos.x, q.z - P.pos.z) + Math.sin(t * 2 + i) * 0.9;
        else if (d > 22) a = Math.atan2(P.pos.x - q.x, P.pos.z - q.z);
        else a += Math.sin(t + i) * dt;
        const s = d < 6 ? 12.5 : 5;
        if (height(q.x + Math.sin(a) * 2, q.z + Math.cos(a) * 2) < -0.9)
          (q.x += Math.sin(a) * s * dt), (q.z += Math.cos(a) * s * dt);
        else a += 2;
        q.y = P.mt?.deep ? lerp(q.y, P.pos.y + 0.6, dt) : Math.max(0, Math.sin(t * 2 + i * 2)) * 1.6;
        m.position.copy(q);
        m.rotation.y = a;
        if (aw.t < 1 || d > 2.6) return;
        awDel(e);
        n++;
        awNote(AWC[n] + 12, 0.15);
        awSay(`${FISH[k][0]}を つかまえた！`);
        awPuff(q, 16, ['#fff', '#bdf3ff'], { s: 4 });
        awGive('pearl', 2);
        if (n == 8) Snd.play('win'), toast('8ぴき ぜんぶ！ みんな 海に かえしたよ'), awIn(1, awStopAll);
        return false;
      });
    });
    awEach(() => void (aw.txt = `つかまえた ${n} / 8　のこり ${Math.max(0, Math.ceil(30 - aw.t))}`));
    awIn(30, () => toast(`${n}ひき つかまえた！ みんな 海に かえしたよ`));
  },
  'kujira mok'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 120;
    const Y = Math.max(16, height(P.pos.x, P.pos.z) + 9),
      M = range(26).map((i) => {
        const a = i * 2.4,
          r = 12 + Math.sqrt(i) * 17,
          m = awCloudM(awR(7, 12));
        m.castShadow = false;
        awAdd(m, {
          f: (m, t) =>
            m.position.set(
              P.pos.x * 0 + aw.o.x + Math.sin(a + t * 0.01) * r,
              Y - 5 + Math.sin(t * 0.4 + i) * 0.5,
              aw.o.z + Math.cos(a + t * 0.01) * r,
            ),
        });
        return m;
      });
    awPlat({ x: aw.o.x, z: aw.o.z, y: Y, r: 100 });
    const w = awTwin('kujira', 4);
    awAdd(w, {
      f: (m, t) => {
        const a = t * 0.16;
        m.position.set(aw.o.x + Math.sin(a) * 42, Y + Math.sin(t * 0.8) * 3.4 - 1, aw.o.z + Math.cos(a) * 42);
        m.rotation.y = a + Math.PI / 2;
      },
    });
    P.pos.y = Y + 2;
    if (awP) awP.y = Y;
    awUp(6);
    awSay('あたり いちめん、雲の海！ 上を 歩けるよ');
  },
  'kujira mir'() {
    if (!awWet()) return awNoSea;
    aw.L = 40;
    const c0 = Cam.pitch;
    let n = 0,
      u = 0;
    awMod({ deep: P.mt.d.deep || 20, j: 2.6 });
    awEach((dt) => {
      const w = P.pos.y < -2;
      if (w) u = 1;
      if (u && P.pos.y > -0.6) {
        u = 0;
        n++;
        awUp(26);
        awPuff(V3(P.pos.x, 0, P.pos.z), 50, ['#fff', '#bdf3ff', '#e6dcff'], { s: 7, vy: 9, g: 9 });
        Snd.play('splash');
        aw.txt = `とび出した ${n}回`;
      }
      document.querySelector('canvas').style.transform = w ? 'scaleY(-1)' : '';
    });
    awEnd(() => (document.querySelector('canvas').style.transform = ''));
    aw.txt = 'もぐると 上と下が さかさまに！ うかぶと とび出す';
  },
  'kujira elm'() {
    if (!awWet() && P.biome != 'city') return awNoSea;
    aw.L = 90;
    const C_ = [
      ['#ff6f8f', '#ffc0cc'],
      ['#ffb04a', '#ffe6a0'],
      ['#b07af0', '#e6ccff'],
      ['#4fc8c0', '#c4f6ec'],
    ];
    awSpots(9, 5, 24, 6, (x, z) => height(x, z) < -2 || P.biome == 'city').forEach((q, i) => {
      q.y = height(q.x, q.z);
      const d = P.biome == 'city' ? 4 : -q.y;
      awIn(i * 0.25, () => awGrow(awCoral(...C_[i % 4]), q, 1.6, clamp(d / 3 + 0.4, 1, 4)));
    });
    const K_ = ['kumanomi', 'tai', 'aji'].filter((k) => FISH[k]),
      F = range(8).map((i) => {
        const k = K_[i % Math.max(1, K_.length)] || Object.keys(FISH)[i],
          m = awMesh('fish' + k, () => fishGeo(k));
        m.geometry.computeBoundingSphere();
        m.userData.s = 0.8 / m.geometry.boundingSphere.radius;
        return m;
      });
    awDance(F, 9, {
      at: aw.o,
      out: 1,
      hop: 0.4,
      v: 0.35,
      y: (x, z) => (P.mt?.deep ? Math.max(height(x, z) + 2, P.pos.y) : -0.2),
    });
    awSay('海の底に、大きな サンゴの森！');
  },
  'kujira kan'() {
    if (!awWet() && !P.mt.deep) return awNoSea;
    aw.L = 50;
    const K_ = ['iruka', 'umigame', 'kamo', 'hakucho', 'azarashi'].filter((k) => CRIT[k]),
      M = range(6).map((i) => awCrit(K_[i % K_.length], 1.7));
    M.forEach((m, i) =>
      awIn(
        2 + i * 4,
        () => (
          awDance([m], 7 + (i % 2) * 2.4, { v: 0.5 + i * 0.05, out: 1, hop: 0.5, y: () => (P.mt?.deep ? P.pos.y : -0.2) }),
          awNote(AWC[i * 2] + 12, 0.13, 1, 'sine'),
          (aw.txt = `あつまった ${i + 1} / 6`)
        ),
      ),
    );
    let n = 0,
      w = 0;
    awEach((dt) => {
      if ((w -= dt) > 0) return;
      w = 0.6;
      awNote([0, 7, 4, 7, 5, 9, 7, 4][n++ % 8] - 12 * (n % 3 == 0), 0.09, 1.1, 'sine');
    });
    awSay('ゆったりした 歌に、海の みんなが あつまってくる');
  },
  'kujira oji'() {
    if (!awWet()) return awNoSea;
    aw.L = 90;
    const K_ = ['iruka', 'umigame', 'iruka', 'kamo', 'hakucho'].filter((k) => CRIT[k]);
    awFollow([awTwin('oji', 3.4), awTwin('kujira', 2.6), ...K_.map((k) => awCrit(k, 1.9))], {
      sea: 1,
      gap: 3,
      first: 9,
      join: 1.1,
    });
    awSay('「みんな、ついておいで」 海の 大行進！');
  },
  'kujira par'() {
    if (!awWet()) return awNoSea;
    aw.L = 150;
    const m = npBub(1, 1),
      g = new T.Group();
    m.scale.setScalar(5.2);
    g.add(m);
    awLight(P.pos, '#bff0ff', 60, 40);
    awDrive(g, {
      sp: 13,
      top: -2.4,
      deep: 1,
      ky: 1.5,
      turn: 1.8,
      ok: (x, z) => height(x, z) < -3,
      y: (x, z, t) => Math.max(height(x, z) + 5.4, -2.6 - t * 1.6),
      jump: 20,
      f: (m, v, dt) => {
        const h = Math.round(-m.position.y);
        aw.txt = `ふかさ ${h}m　ジャンプで うかぶ`;
        if (Math.random() < dt * 5)
          awPuff(V3(m.position.x + awR(-4, 4), m.position.y + 3, m.position.z + awR(-4, 4)), 2, ['#fff', '#cdf4ff'], {
            s: 0.5,
            vy: 3,
            g: -1,
            l: 2,
          });
      },
    });
    awSay('泡の潜水艇、しゅっぱつ！');
  },
});
