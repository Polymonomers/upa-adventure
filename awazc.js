'use strict';
// 伝説の合わせ技: 満月ウサギ モチヅキとの 19こ
const mcC = '#fff0d2',
  // 平たい おもちの 台。ふむと ぷるん
  mcPad = (at, r, h, c = mcC) => {
    const m = awMo(c, r / 0.98, h / 0.54);
    m.position.copy(at);
    const e = awAdd(m, {
      f: (m, t, dt, k) => {
        e.wv = (e.wv || 0) + (-(e.w || 0) * 160 - (e.wv || 0) * 5) * dt;
        e.w = clamp((e.w || 0) + e.wv * dt, -0.3, 0.35);
        m.scale.set(k * (1 + e.w * 0.5), k * (1 - e.w), k * (1 + e.w * 0.5));
      },
    });
    e.h = h;
    return e;
  },
  mcHit = (e, v = 7) => (e.wv = v),
  mcPon = (at, lv = 1) => {
    awPuff(at.clone().setY(at.y + 0.4), 22 + lv * 8, ['#fff', mcC, '#ffe27a'], { s: 5 + lv, vy: 4, g: 9 });
    Snd.note(180, 0, 0.35, 0.2, 'sine', 64);
  },
  mcLand = () => (awWet() ? awNoLand : 0),
  // ちぢむ輪に あわせて ジャンプ。f(何かい目, あったか)
  mcBeat = (n, T_, at, f, done) => {
    const r = awAdd(
      new T.Mesh(
        new T.RingGeometry(0.86, 1, 60).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false, fog: false, side: T.DoubleSide }),
      ),
      { pop: 0 },
    ).m;
    let u = -0.6,
      i = 0,
      hit = 0,
      ok = 0,
      v0 = 0;
    awEach((dt) => {
      u += dt / T_;
      const v = P.vel.y;
      if (v > 6 && v0 <= 2 && !hit && u > 0) hit = u > 0.5 ? 1 : -1;
      v0 = v;
      r.visible = u > 0;
      r.position.copy(at).y += 0.5;
      r.scale.setScalar(lerp(7, 2, clamp(u)));
      r.material.color.set(hit > 0 ? '#ff8fb0' : u > 0.5 ? '#ffd23f' : '#fff');
      if (u < 1) return;
      u = 0;
      if (hit > 0) ok++;
      f(i, hit > 0, ok);
      hit = 0;
      if (++i < n) return;
      awDel(aw.M.find((e) => e.m == r));
      done(ok);
      return false;
    });
  };
Object.assign(AWT, {
  // 走ったあとに おもちの 道
  'uni moc'() {
    if (awWet()) return awNoLand;
    aw.L = 40;
    awMod({ sp: Math.max(P.mt.d.sp, 24) });
    let l = P.pos.clone().setY(1e9),
      n = 0;
    const L = [];
    awEach(() => {
      if (P.ground && !awWet() && hyp(l.x - P.pos.x, l.z - P.pos.z) > 6.5) {
        l = P.pos.clone();
        const e = mcPad(V3(l.x, awY(l.x, l.z), l.z), 2.6, 0.34, [mcC, '#ffd6e0', '#dcebc0'][n++ % 3]);
        L.push(e);
        if (L.length > 16) awDel(L.shift());
      }
      for (const e of L) {
        const q = e.m.position;
        if (e.t < 1.2 || hyp(q.x - P.pos.x, q.z - P.pos.z) > 2.6 || Math.abs(P.pos.y - q.y) > 1 || !P.ground) continue;
        e.t = 0.5;
        mcHit(e);
        awUp(15);
        awNote(AWC[n % 12] + 12, 0.12);
        awGive('pearl', 1);
      }
    });
    awSay('走ったあとが おもちの 道に！ もどって ふむと、ぽよーん');
  },
  // 空へ のぼる おもち
  'kyubi moc'() {
    aw.L = 60;
    const L = range(9).map((i) => {
      const a = aw.yaw + Math.sin(i * 0.9) * 0.5,
        q = V3(aw.o.x + Math.sin(a) * (7 + i * 6.5), aw.o.y + 1 + i * 4.6, aw.o.z + Math.cos(a) * (7 + i * 6.5));
      q.y = Math.max(q.y, awY(q.x, q.z) + 0.5);
      return mcPad(q, 2.5, 0.8, AWRB[i % 8]);
    });
    awPads(
      L,
      17,
      (i, e) => (
        mcHit(e, 9),
        awNote(AWC[i] + 12, 0.14),
        e.n == 1 && awGive('pearl', 2),
        (aw.txt = `おもち ${L.filter((q) => q.n).length} / 9`)
      ),
      2.7,
    );
    awSay('おもちの 階段！ ふむたびに ぽーんと 上へ');
  },
  // 大福を 3かい ふむと しんじゅ
  'ryu moc'() {
    if (mcLand()) return mcLand();
    aw.L = 50;
    const L = awSpots(3, 6, 12, 6).map((q, i) => mcPad(q, 2.4, 1.5, ['#fff6ea', '#ffc8d8', '#cfe6a8'][i]));
    awPads(
      L,
      12,
      (i, e) => {
        mcHit(e, 10);
        awNote([0, 4, 7][Math.min(2, e.n - 1)] + 12, 0.16);
        if (e.n != 3) return;
        const q = e.m.position.clone();
        mcPon(q, 3);
        awBurst(['pearl', 'pearl', 'pearl', 'pearl', 'pearl', 'pearl'], q);
        e.L = e.t + 0.3;
        e.h = -99;
      },
      2.6,
    );
    awSay('しんじゅ大福！ 1つを 3かい ふむと、中から……');
  },
  // ふくらんで、はじけて とぶ
  'fuji moc'() {
    if (mcLand()) return mcLand();
    aw.L = 16;
    const e = mcPad(aw.o.clone(), 3.4, 0.7, '#f4cfa0'),
      p = awPlat({ x: aw.o.x, z: aw.o.z, y: aw.o.y + 0.7, r: 3.2 });
    let ok = 0;
    const f0 = e.f;
    e.f = (m, t, dt, k) => {
      const q = sstep(0.6, 3.2, t) * (ok ? 0 : 1);
      f0(m, t, dt, k);
      m.scale.y *= 1 + q * 3.4;
      m.scale.x *= 1 + q * 0.25;
      m.scale.z *= 1 + q * 0.25;
      p.y = aw.o.y + 0.7 * (1 + q * 3.4);
      if (!ok && hyp(P.pos.x - p.x, P.pos.z - p.z) < 3.2 && Math.abs(P.pos.y - p.y) < 1.2) P.pos.y = Math.max(P.pos.y, p.y);
    };
    awEach((dt) => {
      if (Math.random() < dt * 9 && !ok)
        awPuff(V3(p.x + awR(-3, 3), aw.o.y + 0.3, p.z + awR(-3, 3)), 2, ['#ff9a4a', '#ffe27a'], { s: 1, vy: 3, g: -1 });
      if (aw.t < 3.4 || ok) return;
      ok = 1;
      p.y = -999;
      mcPon(V3(p.x, aw.o.y + 2, p.z), 5);
      if (hyp(P.pos.x - p.x, P.pos.z - p.z) < 6) awUp(42), awSay('ぷくーっ…… ぽんっ！！');
      awBurst(['pearl', 'pearl', awK(0), 'pearl'], aw.o.clone(), 6);
      P.fx.warm = Math.max(P.fx.warm || 0, 60);
      hud();
    });
    awSay('おもちが やけてきた…… まん中で まってみよう');
  },
  // 海に うかぶ おもち
  'kujira moc'() {
    if (!awWet()) return awNoSea;
    aw.L = 75;
    const o = awAt(P.mt.deep ? 0 : 11).setY(-0.35),
      e = mcPad(o, 9, 1.1, '#e6f2f8');
    awPlat({ x: o.x, z: o.z, y: 0.72, r: 8.4 });
    mcPon(o, 5);
    range(4).forEach((i) => {
      const a = i * 1.57 + 0.6;
      awItem(i % 2 ? 'pearl' : awK(0), V3(o.x + Math.sin(a) * 5, 1.5, o.z + Math.cos(a) * 5), { y: 0.72, n: i % 2 ? 3 : 1 });
    });
    const F = ['iruka', 'iruka', 'iruka'].filter((k) => CRIT[k]).map((k) => awCrit(k, 1.6));
    awDance(F, 14, { at: o, v: 0.45, out: 1, y: () => -0.5, hop: 2.6 });
    awEach((dt) => {
      if (P.ground && hyp(P.pos.x - o.x, P.pos.z - o.z) < 8.4 && P.pos.y > 0.3 && !e.hi) (e.hi = 1), mcHit(e, 5);
      if (!P.ground) e.hi = 0;
    });
    awSay('しおもちの 島が うかんだ！ 上で ひとやすみ');
  },
  // 地面から きなこもち
  'tsuchi moc'() {
    if (mcLand()) return mcLand();
    aw.L = 30;
    awSpots(6, 3, 9, 2.6).forEach((q, i) =>
      awIn(0.3 + i * 0.3, () => {
        awPuff(q, 18, [...dirtC(), '#eebf62'], { s: 3, vy: 6, g: 10 });
        Snd.note(130 + i * 20, 0, 0.25, 0.14, 'triangle', 60);
        const m = mzMochi('desert'),
          e = awAdd(m, { s: 1.9 });
        m.castShadow = true;
        m.position.copy(q);
        let v = 8,
          y = 0;
        awEach((dt, t) => {
          if (!aw.M.includes(e)) return false;
          v -= 15 * dt;
          y += v * dt;
          if (y < 0) (y = 0), (v = 4.5);
          m.position.y = q.y + y;
          m.rotation.y = t + i;
          if (e.t < 0.7 || !awNear(m.position, 2.3)) return;
          awDel(e);
          awGive(i % 2 ? 'pearl' : awK(0), i % 2 ? 2 : 1);
          P.fx.pearl = Math.max(P.fx.pearl || 0, 60);
          Snd.play('pearl');
          awSay('きなこもち！ 60秒 しんじゅが 2倍');
          hud();
          return false;
        });
      }),
    );
  },
  // ひっぱって ぱちん
  'nuru moc'() {
    if (mcLand()) return mcLand();
    aw.L = 12;
    const a = aw.yaw,
      o = aw.o.clone(),
      h = awHole('#c8a0ff', 2),
      g = new T.Mesh(
        (awG.mcs ||= ((q) => ((q.userData.c = 1), q))(new T.CylinderGeometry(0.5, 0.5, 1, 18, 1).rotateX(Math.PI / 2))),
        M_(mzTone(mcC), { r: 0.5 }),
      );
    h.position.set(o.x - Math.sin(a) * 15, o.y + 1.8, o.z - Math.cos(a) * 15);
    h.rotation.y = a;
    awAdd(h, { L: 4 });
    const e = awAdd(g, { L: 3.4, pop: 0 }),
      f = mcPad(V3(o.x + Math.sin(a) * 5, o.y, o.z + Math.cos(a) * 5), 1.3, 1.8);
    f.L = 3.6;
    let go = 0;
    awEach((dt) => {
      const t = aw.t;
      if (t < 2.3) {
        const d = sstep(0.3, 2.2, t) * 9 + Math.sin(t * 24) * 0.06 * t;
        awStop();
        P.yaw = a;
        const x = o.x - Math.sin(a) * d,
          z = o.z - Math.cos(a) * d;
        if (Math.abs(awY(x, z) - o.y) < 5) P.pos.set(x, Math.max(awY(x, z), P.pos.y - dt * 9), z);
      } else if (!go) {
        go = 1;
        Snd.note(160, 0, 0.4, 0.22, 'triangle', 900);
        mcHit(f, 14);
        awSay('ぱちーーん！');
        awDash(50, 13, 1.5, [mcC, '#c8a0ff', '#fff']);
        awIn(1.9, () => range(4).forEach((i) => awItem(awK(0.5), awAt(3 + i * 2.5, 0, 1, P.yaw, P.pos), { n: 1 })));
        return;
      }
      const A = f.m.position,
        w = clamp(aw.t / 0.4) * (go ? Math.max(0, 1 - (aw.t - 2.3) * 2.5) : 1),
        l = Math.max(0.1, hyp(A.x - P.pos.x, A.z - P.pos.z));
      if (!aw.M.includes(e)) return false;
      if (go) return void (e.m.visible = false);
      g.position.set((A.x + P.pos.x) / 2, (A.y + P.pos.y) / 2 + 1.1, (A.z + P.pos.z) / 2);
      g.rotation.set(Math.atan2(P.pos.y - A.y, l), a, 0, 'YXZ');
      g.scale.set(w * clamp(9 / l, 0.45, 1.4), w * clamp(9 / l, 0.45, 1.4), l);
    });
    awSay('のび〜〜〜る……');
  },
  // 巨大 かがみもち
  'gaia moc'() {
    if (mcLand()) return mcLand();
    aw.L = 80;
    const o = awAt(13),
      L = [
        [8, 2.4, 0],
        [5.4, 2.2, 2.2],
        [3, 1.9, 4.2],
      ].map(([r, h, y], i) => {
        const e = mcPad(o.clone().setY(o.y + y), r, h, i % 2 ? '#fff6ea' : '#ffeede');
        awIn(0.2 + i * 0.35, () => mcPon(o.clone().setY(o.y + y), 3));
        awPlat({ x: o.x, z: o.z, y: o.y + y + h * 0.94, r: r * 0.86 });
        return e;
      }),
      m = awMesh('mikan', () => [
        part(sph(1.1, 28, 20), { c: '#ff9a2e', t: '#ffc25a', p: [0, 0.9, 0], s: [1, 0.84, 1] }),
        part(cyl(0.06, 0.08, 0.3, 8), { c: '#7a5a3a', p: [0, 1.85, 0] }),
        part(sph(0.5, 14, 10), { c: '#4f9a45', t: '#8fce6a', p: [0.45, 1.9, 0], s: [1, 0.12, 0.5], r: [0, 0, 0.3] }),
      ]);
    m.position.copy(o).y += 5.9;
    const e = awAdd(m);
    awMod({ j: Math.max(P.mt.d.j, 1.7) });
    L.forEach((q) => (q.hi = 0));
    awEach((dt, t) => {
      m.rotation.y = t * 0.6;
      if (aw.t < 1.5 || !awNear(m.position, 2.6, 4)) return;
      awDel(e);
      L.forEach((q) => mcHit(q, 6));
      awGive('pearl', 14);
      awGive(awK(0, 1), 1);
      awHana(o.clone().setY(o.y + 9), '#ffb04a');
      awSay('てっぺんの みかん、とった！');
      return false;
    });
    awSay('巨大 かがみもち！ てっぺんの みかんまで のぼろう');
  },
  // 千年まえの もちつき大会
  'toki moc'() {
    if (mcLand()) return mcLand();
    aw.L = 40;
    awTint('#e8c48a', 0.35);
    const o = awAt(6),
      e = mcPad(o, 2, 0.8),
      U_ = range(5).map(() => awCrit('tsukiusa', 1.9));
    awDance(U_, 5.2, { at: o, v: 0.25, hop: 0.5 });
    let s = 1;
    mcBeat(
      8,
      1.35,
      o,
      (i, ok, n) => {
        mcPon(o.clone().setY(o.y + e.h), ok ? 2 : 0);
        mcHit(e, ok ? 9 : 4);
        awNote(AWC[i] + (ok ? 12 : 0), 0.16);
        if (ok) (s += 0.11), (e.s = s), awGive('pearl', 1);
        aw.txt = `合いの手 ${n} / ${i + 1}`;
      },
      (n) => {
        aw.txt = '';
        awSay(n > 5 ? 'みごとな おもちが つけた！' : 'おもちが つけた！');
        mzThrow('past', o.clone().setY(o.y + 1), n > 5 ? 3 : 1);
        awBurst(
          range(Math.min(5, n)).map(() => awK(0.3)),
          o,
        );
        awIn(6, awStopAll);
      },
    );
    awSay('千年まえの もちつき大会！ 輪が 黄色に なったら ジャンプ');
  },
  // もちもちの 夢
  'yume moc'() {
    if (mcLand() || dimOf(P.pos.x)) return awNoLand;
    aw.L = 45;
    awTint('#ffc8e0', 0.45, '#b8b0ff');
    mzPound(2, P.pos.x, P.pos.z, { k: 'past', r: 28, L: 45 });
    awMod({ j: Math.max(P.mt.d.j, 1.9) });
    awEach(() => {
      if (mz) mz.cr = 2;
    });
    awEnd(() => mz && (mz.t = Math.min(mz.t, 1)));
    awSpots(5, 6, 20, 6).forEach((q, i) =>
      awIn(1 + i * 0.4, () =>
        awItem(i % 2 ? 'pearl' : awK(0), q.setY(q.y + 5.5), { n: i % 2 ? 2 : 1, y: q.y, r: 2.6, hold: () => false }),
      ),
    );
    awSay('ぜんぶ もちもちの 夢……。木も 生きものも、ぽよんぽよん');
  },
  // 8色の おもち
  'oro moc'() {
    aw.L = 45;
    const K_ = ['meadow', 'forest', 'beach', 'sky', 'desert', 'volcano', 'marsh', 'moon'];
    awRing(8, 8).forEach((q, i) =>
      awIn(i * 0.12, () => {
        const m = mzMochi(K_[i]),
          e = awAdd(m, { s: 2.4 });
        m.castShadow = true;
        m.position.copy(q).y += 0.3;
        awNote(AWC[i] + 12, 0.1);
        awEach((dt, t) => {
          if (!aw.M.includes(e)) return false;
          m.position.y = q.y + 0.35 + Math.abs(Math.sin(t * 3 + i)) * 0.5;
          m.rotation.y = t + i;
          if (e.t < 0.8 || !awNear(m.position, 2.2)) return;
          awDel(e);
          mzEat(K_[i]);
          aw.n8 = (aw.n8 || 0) + 1;
          aw.txt = `八味もち ${aw.n8} / 8`;
          if (aw.n8 == 8) awGive('pearl', 15), awHana(P.pos.clone().setY(P.pos.y + 9), '#ffe27a'), awSay('八味 ぜんぶ たべた！');
          return false;
        });
      }),
    );
    awSay('八味もち！ 色ごとに、ちがう 力が つくよ');
  },
  // いなずまで とびながら ぺったん
  'rai moc'() {
    if (mcLand()) return mcLand();
    aw.L = 30;
    const L = awSpots(6, 9, 26, 9);
    if (L.length < 3) return 'もうすこし ひろい ところで つかえるよ';
    L.sort((a, b) => Math.atan2(a.x - aw.o.x, a.z - aw.o.z) - Math.atan2(b.x - aw.o.x, b.z - aw.o.z));
    awHop(
      L.map((q) => q.clone().setY(q.y + 0.2)),
      0.42,
      1,
      () => awSay('いなずま もちつき、かんりょう！'),
      0.3,
    );
    L.forEach((q, i) =>
      awIn(0.42 + i * 0.72, () => {
        mcHit(mcPad(q, 2.6, 0.6, i % 2 ? '#fff3a8' : mcC), 10);
        mcPon(q, 3);
        awItem(awK(0.4), V3(q.x, q.y + 1, q.z), { v: V3(awR(-3, 3), 9, awR(-3, 3)), wait: 1, n: 1 });
      }),
    );
  },
  // 8本の きね
  'cla moc'() {
    if (mcLand()) return mcLand();
    aw.L = 26;
    awRing(8, 6.5).forEach((q, i) => {
      const e = mcPad(q, 1.5, 0.7, i % 2 ? '#ffd6de' : mcC),
        k = awMesh('kine', () => [
          part(cyl(0.42, 0.46, 1.9, 18), { c: '#d9a86a', t: '#f4d6a0', p: [0, 1, 0] }),
          part(cyl(0.13, 0.13, 2.6, 10), { c: '#a8713f', p: [1, 1.25, 0], r: [0, 0, Math.PI / 2] }),
        ]);
      k.position.copy(q);
      k.rotation.y = Math.atan2(-(aw.o.z - q.z), aw.o.x - q.x);
      let c = -1;
      awAdd(k, {
        L: 9,
        f: (m, t) => {
          const u = (t * 0.9 + i / 8) % 1,
            n = Math.floor(t * 0.9 + i / 8);
          m.position.y = q.y + 0.7 + (u < 0.75 ? Math.sin((u / 0.75) * 1.571) * 2.6 : 2.6 * (1 - ((u - 0.75) / 0.25) ** 2));
          if (n == c) return;
          if (c >= 0) {
            mcHit(e, 9);
            mcPon(q.clone().setY(q.y + 0.6), 0);
            if (n == 4)
              awItem(i % 3 ? awK(0) : 'pearl', V3(q.x, q.y + 1.2, q.z), { v: V3(0, 9, 0), wait: 0.8, n: i % 3 ? 1 : 3 });
          }
          c = n;
        },
      });
    });
    awSay('八本きね！ ぺったんぺったん ぺったんぺったん');
  },
  // 雲もちが ふる
  'mok moc'() {
    aw.L = 24;
    let n = 0;
    awEach((dt) => {
      aw.txt = `のこり ${Math.max(0, Math.ceil(18 - aw.t))}　とった おもち ${n}`;
      if (aw.t > 18)
        return (
          (aw.txt = ''), awSay(`${n}こ とった！`), mzThrow('cloud', P.pos.clone().setY(P.pos.y + 3), 3), awIn(5, awStopAll), false
        );
      if ((aw.w_ = (aw.w_ || 0) - dt) > 0 || aw.t > 16) return;
      aw.w_ = 0.85;
      const a = Math.random() * TAU,
        d = Math.sqrt(Math.random()) * 9,
        x = P.pos.x + Math.cos(a) * d,
        z = P.pos.z + Math.sin(a) * d,
        m = awMo(['#ffffff', '#e6eeff', '#ffe6f0'][(Math.random() * 3) | 0], 1.1, 1.2),
        e = awAdd(m);
      m.position.set(x, P.pos.y + 15, z);
      awEach((dt) => {
        if (!aw.M.includes(e)) return false;
        const y = awY(m.position.x, m.position.z);
        m.position.y = Math.max(y, m.position.y - 5.5 * dt);
        if (m.position.y <= y && !e.g) (e.g = 1), (e.L = e.t + 2.5);
        if (!awNear(m.position, 2.3, 4)) return;
        awDel(e);
        n++;
        awNote(AWC[n % 12] + 12, 0.12);
        awGive(n % 2 ? 'pearl' : 'kumo', 1);
        awPuff(m.position, 14, ['#fff', '#dfe8ff'], { s: 3 });
        return false;
      });
    });
    awSay('くももちの 雨！ 下で うけとめよう');
  },
  // 二つの 満月の シーソー
  'mir moc'() {
    if (mcLand()) return mcLand();
    aw.L = 34;
    const a = aw.yaw,
      o = aw.o.clone(),
      c = awAt(7).setY(o.y),
      b = mcPad(c, 1.5, 1.6, '#e6dcff'),
      w = awTwin('moc', 2.4),
      q = V3(c.x + Math.sin(a) * 7, 0, c.z + Math.cos(a) * 7);
    q.y = awY(q.x, q.z);
    const A = mcPad(o.clone(), 2.6, 0.5),
      B = mcPad(q, 2.6, 0.5);
    w.position.copy(q);
    w.rotation.y = a + Math.PI;
    awAdd(w);
    let n = 0,
      u = 0,
      up = 0;
    awEach((dt) => {
      u += dt / 1.15;
      if (up) {
        // うぱが 空に いるあいだ、まちあわせ
        w.position.y = q.y + 0.5;
        if (P.ground && aw.t > up + 0.5) {
          const near = hyp(P.pos.x - o.x, P.pos.z - o.z) < 4.5;
          up = 0;
          u = 0;
          mcHit(A, 9);
          mcPon(P.pos, 1);
          if (n >= 6)
            return (
              awSay('シーソーもちつき、だいせいこう！'),
              mzThrow('moon', P.pos.clone().setY(P.pos.y + 2)),
              awIn(6, awStopAll),
              false
            );
          if (!near) return awSay('下の おもちに もどろう'), void (u = -0.6);
        }
        return;
      }
      w.position.y = q.y + 0.5 + Math.max(0, 1 - (clamp(u) * 2 - 1) ** 2) * (4 + n * 2);
      if (u < 1) return;
      u = 0;
      mcHit(B, 9);
      mcHit(b, 6);
      mcPon(q, 1);
      if (hyp(P.pos.x - o.x, P.pos.z - o.z) > 4.5) return;
      n++;
      up = aw.t;
      awUp(11 + n * 3.4);
      awNote(AWC[n] + 12, 0.16);
      awGive('pearl', 2);
      aw.txt = `シーソー ${n} / 6`;
    });
    awSay('もう1つの 満月が あらわれた！ おもちの 上で まとう');
  },
  // もちの 花が さく 木
  'elm moc'() {
    if (mcLand()) return mcLand();
    aw.L = 50;
    const o = awAt(8),
      k = awMesh('mochibana', ({ tb }) => [
        ...[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = i * 0.898,
            r = 3.2 + (i % 2) * 0.9;
          return tb(
            [
              [0, 0.2, 0],
              [Math.sin(a) * 0.3, 3.2, Math.cos(a) * 0.3],
              [Math.sin(a) * r * 0.6, 5.6, Math.cos(a) * r * 0.6],
              [Math.sin(a) * r, 4.4 - (i % 2), Math.cos(a) * r],
            ],
            [0.3, 0.22, 0.12, 0.05],
            '#8a5a3c',
            '#c99a68',
            9,
            16,
          );
        }),
      ]);
    awGrow(k, o, 1.4).s = 1;
    k.rotation.y = 0;
    range(7).forEach((i) => {
      const a = i * 0.898,
        r = 3.2 + (i % 2) * 0.9,
        h = 4.1 - (i % 2),
        m = awMo(['#ffffff', '#ffc8d8', '#d8ecb0'][i % 3], 0.62, 0.8);
      m.position.set(o.x + Math.sin(a) * r, o.y + h, o.z + Math.cos(a) * r);
      awIn(1.3 + i * 0.12, () => {
        const e = awAdd(m);
        let v = 0,
          f = 0;
        awEach((dt, t) => {
          if (!aw.M.includes(e)) return false;
          if (f) (v -= 14 * dt), (m.position.y = Math.max(awY(m.position.x, m.position.z), m.position.y + v * dt));
          else m.position.y = o.y + h + Math.sin(t * 1.6 + i) * 0.08;
          if (e.t < 0.6 || hyp(P.pos.x - m.position.x, P.pos.z - m.position.z) > 2.6) return;
          if (!f) return (f = 1), void awNote(AWC[i] + 12, 0.14);
          if (m.position.y - P.pos.y > 3) return;
          awDel(e);
          awGive(i % 3 ? awK(0) : 'pearl', i % 3 ? 1 : 3);
          Snd.play('pearl');
          awPuff(m.position, 12, ['#fff', '#ffc8d8'], { s: 3 });
          return false;
        });
      });
    });
    awSay('もちばなの 木！ 枝の 下を 通ると、おもちが おちてくる');
  },
  // 歌に あわせて みんなで
  'kan moc'() {
    if (mcLand()) return mcLand();
    aw.L = 34;
    const o = awAt(7),
      e = mcPad(o, 2.2, 0.8),
      K_ = ['tanuki', 'kitsune', 'usagi', 'risu', 'kuma', 'capy'].filter((k) => CRIT[k]);
    awDance(
      range(6).map((i) => awCrit(K_[i % K_.length], 1.7)),
      5.4,
      { at: o, v: 0.4, hop: 0.9 },
    );
    const S_ = [0, 2, 4, 7, 4, 2, 0, 4, 7, 9, 7, 4, 7, 9, 12, 12];
    let n = -1;
    awEach(() => {
      const i = Math.floor((aw.t - 1) / 0.5);
      if (i == n || i < 0) return;
      n = i;
      if (i >= 48)
        return (
          awSay('おもちの できあがり！'),
          mzThrow(mzKey(), o.clone().setY(o.y + 1.5)),
          awBurst(['pearl', 'pearl', 'pearl', 'pearl', awK(0), awK(0)], o),
          awIn(6, awStopAll),
          false
        );
      awNote(S_[i % 16] + 12, 0.13, 0.45);
      if (i % 2) return;
      awNote(S_[i % 16], 0.07, 0.6, 'sine');
      mcHit(e, 8);
      mcPon(o.clone().setY(o.y + 0.7), 0);
      e.s = 1 + i * 0.012;
    });
    P.dance = 8;
    awSay('♪ ぺったん ぺったん、みんなで もちつき');
  },
  // お月見
  'oji moc'() {
    if (mcLand()) return mcLand();
    aw.L = 70;
    awTint('#3a3a78', 0.62, '#1a1c48');
    const D_ = P.mt.k == 'x_oji' ? 13.5 : 8,
      o = awAt(D_),
      a = aw.yaw,
      m = new T.Mesh(
        sph(16, 48, 32),
        new T.MeshBasicMaterial({ map: moonTex({ a: '#ffd76a', b: '#fff0ae', m: '#e0a640' }), fog: false }),
      );
    m.rotation.y = a;
    awAdd(m, {
      f: (m, t, dt, k) => {
        m.scale.setScalar(Math.max(0.001, k));
        m.position.set(o.x + Math.sin(a) * 130, o.y - 22 + sstep(0, 7, t) * 54, o.z + Math.cos(a) * 130);
      },
    });
    const s = awMesh('sanpo', () => [
      part(box(2.6, 0.2, 2.6), { c: '#e8c490', t: '#fbe6c0', p: [0, 1.2, 0] }),
      part(box(1.7, 1.1, 1.7), { c: '#d9ae74', t: '#f0d09c', p: [0, 0.55, 0] }),
      ...[
        [-0.55, 0],
        [0.55, 0],
        [0, 0.62],
        [0, -0.62],
      ].map(([x, z]) => part(sph(0.52, 22, 16), { c: '#e2d6c4', t: '#f0e8dc', p: [x, 1.76, z] })),
      part(sph(0.52, 22, 16), { c: '#ffe9a6', t: '#fffbe6', p: [0, 2.5, 0] }),
    ]);
    s.position.copy(o);
    awAdd(s);
    [-1, 1].forEach((d) => {
      const q = awAt(D_, d * 3.4),
        g = awMesh('susuki', ({ tb }) =>
          range(6).flatMap((i) => {
            const b = (i - 2.5) * 0.24,
              h = 3.4 + (i % 3) * 0.5;
            return [
              tb(
                [
                  [b * 0.3, 0, 0],
                  [b * 0.7, h * 0.6, 0.1],
                  [b * 2.2, h, 0.2],
                ],
                [0.05, 0.04, 0.03],
                '#b9a86a',
                '#d9cc92',
                6,
                10,
              ),
              tb(
                [
                  [b * 2.2, h, 0.2],
                  [b * 3.1, h + 0.5, 0.3],
                  [b * 4.2, h + 0.5, 0.5],
                ],
                [0.05, 0.16, 0.03],
                '#f4e6c4',
                '#fffaf0',
                8,
                10,
              ),
            ];
          }),
        );
      awGrow(g, q, 1.2);
    });
    const U_ = [0, 1, 2].map(() => awCrit('tsukiusa', 1.8));
    U_.forEach((u, i) => {
      const q = awAt(D_ - 2.8, (i - 1) * 2.6);
      u.position.copy(q);
      u.rotation.y = a;
      awIn(2 + i * 0.4, () => awAdd(u, { f: (u, t) => (u.position.y = q.y + Math.abs(Math.sin(t * 2 + i)) * 0.25) }));
    });
    awIn(3, () => {
      const e = { c: 0 };
      awEach(() => {
        if (!awNear(o, 3.6)) return;
        awDel(aw.M.find((q) => q.m == s));
        mzThrow('moon', o.clone().setY(o.y + 2));
        awGive('pearl', 10);
        awGive(S.make ? 'tsuki' : 'pearl', 2);
        awSay('お月見だんご、いただきまーす');
        return (e.c = 1), false;
      });
    });
    awSay('まんまるの お月さまが のぼってくる……');
  },
  // すきとおる 水まんじゅう
  'par moc'() {
    aw.L = 40;
    awSpots(6, 4, 11, 3.6, awAny).forEach((q, i) =>
      awIn(i * 0.25, () => {
        const g = new T.Group(),
          b = npBub(1.5, 1),
          k = i % 2 ? 'pearl' : awK(0),
          it = npThing(k);
        b.scale.set(1.6, 1.05, 1.6);
        it.scale.setScalar(1.8);
        it.position.y = -0.1;
        g.add(b, it);
        g.userData.s = 1;
        g.position.copy(q).y += 1.1;
        const e = awAdd(g);
        awNote(AWC[i] + 12, 0.1, 0.5, 'sine');
        let w = 0,
          n = 0;
        awEach((dt, t) => {
          if (!aw.M.includes(e)) return false;
          w = Math.max(0, w - dt * 2.4);
          const s = Math.sin(t * 2.2 + i) * 0.05 + Math.sin(w * 20) * w * 0.25;
          b.scale.set(1.6 * (1 + s), 1.05 * (1 - s), 1.6 * (1 + s));
          it.rotation.y = t;
          if (e.t < 0.7 || w > 0.3 || !awNear(g.position, 2.5)) return;
          w = 1;
          n++;
          awNote(AWC[i] + n * 4 + 7, 0.14);
          awPuff(g.position, 14, ['#cfe9ff', '#fff'], { s: 3 });
          if (n < 2) return void (P.ground && awUp(12));
          awDel(e);
          awGive(k, k == 'pearl' ? 3 : 1);
          P.fx.swim = Math.max(P.fx.swim || 0, 60);
          Snd.play('pearl');
          hud();
          return false;
        });
      }),
    );
    awSay('水まんじゅう！ 2かい さわると、中身が 出てくるよ');
  },
});
