'use strict';
// 伝説の合わせ技: 大食いガエル ペロンとの 20こ
const pcLand = () => (awWet() ? awNoLand : 0),
  pcTg = [], // つかいまわす 舌
  // 舌を のばして、ひっぱる。m: くっつく もの、got: 口に 入ったとき
  pcLick = (at, m, got, T_ = 0.42) => {
    let g = pcTg.find((e) => !e.on);
    if (!g)
      pcTg.push(
        (g = npTube(
          26,
          12,
          (e) => (e < 0.8 ? 0.16 : 0.13 + 0.18 * Math.sin(((e - 0.8) / 0.2) * 2.75)),
          (e) => C('#ff6f88').lerp(C('#ff9dad'), e * 0.8),
          Kata().matV({ r: 0.35 }),
        )),
      );
    g.on = 1;
    scene.add(g);
    let t0 = 0;
    const s = m?.scale.x || 1,
      off = () => ((g.on = 0), scene.remove(g));
    awEnd(off);
    awNote(7 + Math.random() * 8, 0.07, 0.2);
    if (P.mt?.k == 'x_per') (P.mt.den.jt = 0.9), awIn(T_, () => P.mt?.k == 'x_per' && (P.mt.den.jt = 0));
    awEach((dt) => {
      t0 += dt;
      const A = V3(P.pos.x + Math.sin(P.yaw) * 1.3, P.pos.y + 1.5, P.pos.z + Math.cos(P.yaw) * 1.3),
        k = t0 < T_ * 0.4 ? t0 / (T_ * 0.4) : 1 - clamp((t0 - T_ * 0.4) / (T_ * 0.6)) ** 1.5,
        q = A.clone().lerp(at, k);
      g.visible = A.distanceTo(q) > 0.2;
      if (g.visible)
        g.set(
          range(5).map((i) => {
            const p = A.clone().lerp(q, i / 4);
            p.y += Math.sin((i / 4) * Math.PI) * 0.4;
            return p;
          }),
          0.5,
        );
      if (t0 >= T_ * 0.4 && m) m.position.copy(q), m.scale.setScalar(s * lerp(0.3, 1, k));
      if (t0 < T_) return;
      off();
      got?.();
      if (P.mt?.k == 'x_per') P.mt.den.sv = 4;
      return false;
    });
  },
  // そばへ 行くと、舌で ぺろんと とれる もの
  pcFood = (m, at, o) => {
    m.position.copy(at);
    const e = awAdd(m, { s: o.s });
    awEach((dt, t) => {
      if (!aw.M.includes(e) || e.go) return false;
      o.f ? o.f(m, t, dt) : ((m.position.y = at.y + Math.sin(t * 2 + at.x) * 0.2), (m.rotation.y = t));
      if (e.t < (o.wait ?? 0.7) || !awNear(m.position, o.r ?? 6, o.h ?? 9)) return;
      e.go = 1;
      e.pop = 0;
      e.f = null;
      pcLick(
        m.position.clone(),
        m,
        () => (awDel(e), awPuff(P.pos.clone().setY(P.pos.y + 2), 8, ['#fff', '#ffb0c0'], { s: 2 }), o.got()),
      );
      return false;
    });
    return e;
  },
  pcPay = (k, n = 1) => (awGive(k, n), Snd.play('pearl')),
  // 色ちがいの 子ガエル（みどりの ところだけ ぬりかえる）
  pcFrog = (s = 1.5, c) => {
    const m = awTwin('per', s);
    if (!c) return m;
    m.geometry = awG['pcf' + c] ||= ((g) => {
      const a = g.attributes.color,
        k = C(c),
        w = C('#ffffff');
      for (let i = 0; i < a.count; i++) {
        const [r, e, b] = [a.getX(i), a.getY(i), a.getZ(i)];
        if (e < r * 1.25 || e < b * 1.25) continue;
        const q = k.clone().lerp(w, clamp((e - 0.55) * 0.9, 0, 0.4));
        a.setXYZ(i, q.r, q.g, q.b);
      }
      g.userData.c = 1;
      return g;
    })(m.geometry.clone());
    return m;
  };
Object.assign(AWT, {
  // 走りながら、つぎつぎ ぺろん
  'uni per'() {
    aw.L = 30;
    awMod({ sp: Math.max(P.mt.d.sp, 24) });
    let w = 0,
      n = 0;
    awEach((dt) => {
      if ((w -= dt) > 0 || aw.t > 26 || hyp(P.vel.x, P.vel.z) < 4) return;
      w = 1.3;
      const k = n++ % 2 ? 'pearl' : awK(0),
        m = npThing(k);
      pcFood(m, awAt(17, awR(-5, 5), 1.2, P.yaw, P.pos), {
        s: 1.5,
        r: 9,
        wait: 0.3,
        got: () => (pcPay(k, 1), (aw.pc = (aw.pc || 0) + 1), (aw.txt = `ぺろり ${aw.pc}こ`)),
      });
    });
    awSay('走ると、前の ごちそうを つぎつぎ ぺろん！');
  },
  // 舌を ロープにして 木から 木へ
  'kyubi per'() {
    const L = awTops(46, 6);
    if (L.length < 2) return '高い 木や 岩が 近くに ある所で つかえるよ';
    aw.L = 24;
    const a = P.pos.clone();
    L.sort((p, q) => a.distanceTo(p) - a.distanceTo(q));
    L.forEach((q, i) => awIn(0.02 + i * 0.95, () => pcLick(q.clone().setY(q.y + 0.6), null, null, 0.9)));
    awHop(
      L,
      0.55,
      0,
      () => {
        awStand(L.at(-1));
        P.ground = true;
        awSay('しゅるん！ てっぺんに とうちゃく');
      },
      0.4,
    );
    awIn(1 + L.length * 0.95, () => awGive('pearl', 2 + L.length));
    awSay('舌ロープ！ しゅるるるっ');
  },
  // 空の しんじゅを 下から ぺろん
  'ryu per'() {
    aw.L = 45;
    awRing(8, 9, aw.o).forEach((q, i) =>
      awIn(i * 0.15, () => {
        const m = npThing('pearl');
        pcFood(m, q.clone().setY(q.y + 5 + (i % 3)), {
          s: 2.2,
          r: 4.5,
          h: 12,
          got: () => (pcPay('pearl', 2), (aw.n8 = (aw.n8 || 0) + 1), (aw.txt = `竜の しんじゅ ${aw.n8} / 8`)),
        });
      }),
    );
    awSay('空に 竜の しんじゅが 8つ！ 下に 行くと、舌が とどくよ');
  },
  // ほのおの げっぷで とぶ
  'fuji per'() {
    aw.L = 14;
    [0, 1, 2].forEach((i) =>
      awIn(0.9 + i * 1.5, () => {
        awUp(24 + i * 6);
        awPuff(V3(P.pos.x, P.pos.y + 0.6, P.pos.z), 46, ['#ff9a4a', '#ffe27a', '#ff6a3a', '#fff'], {
          s: 6,
          vy: -6,
          g: -2,
          sz: 0.5,
        });
        Snd.note(110 - i * 15, 0, 0.5, 0.26, 'sawtooth', 60);
        awSay(['げぷっ', 'げぷーっ', 'げっぷーーん！！'][i]);
        awGive('pearl', 2);
      }),
    );
    P.fx.warm = Math.max(P.fx.warm || 0, 120);
    hud();
    awSay('ほのおの 実を 食べちゃった…… おなかが ぽかぽか');
  },
  // 海を のみこんで しおふき
  'kujira per'() {
    if (!awWet()) return awNoSea;
    aw.L = 30;
    const o = P.pos.clone().setY(0),
      r = awAdd(new T.Mesh(tor(6, 0.25, 8, 50).rotateX(Math.PI / 2), M_('#dff6ff', { e: 0.3 })), {
        L: 3,
        f: (m, t) => m.scale.setScalar(Math.max(0.05, 1.6 - t * 0.5)),
      }).m;
    r.position.copy(o).y = 0.15;
    awIn(2.8, () => {
      Snd.play('splash');
      awSay('ぷしゃーーーっ！！');
      awPuff(o.clone().setY(2), 90, ['#fff', '#bdf3ff', '#7fd0f5'], { s: 6, vy: 17, g: 13, sz: 0.5 });
      range(12).forEach((i) =>
        awIn(0.3 + i * 0.12, () => {
          const a = i * 2.4,
            f = i % 4 == 0;
          awItem(f ? awK(0) : 'pearl', V3(o.x, 11, o.z), {
            v: V3(Math.sin(a) * 5, awR(5, 8), Math.cos(a) * 5),
            y: 0,
            wait: 1,
            r: 2.6,
          });
        }),
      );
    });
    awSay('海を ごくごく ごくごく……');
  },
  // 地面の 中から ひっぱり出す
  'tsuchi per'() {
    if (pcLand()) return pcLand();
    aw.L = 45;
    awSpots(6, 4, 14, 4).forEach((q, i) =>
      awIn(i * 0.15, () => {
        const m = new T.Mesh(tor(0.9, 0.12, 8, 30).rotateX(Math.PI / 2), M_('#eebf62', { e: 0.6 }));
        const e = awAdd(m);
        m.position.copy(q).y += 0.25;
        awEach(() => {
          if (e.t < 0.6 || !awNear(q, 3.4)) return;
          awDel(e);
          const k = i == 0 ? 'big' : i % 2 ? awK(0, i == 3) : 'pearl',
            g = npThing(k == 'big' ? 'pearl' : k);
          g.scale.setScalar(k == 'big' ? 2.4 : 1.7);
          awPuff(q, 26, [...dirtC(), '#fff'], { s: 4, vy: 6, g: 11 });
          awAdd(g, { pop: 0 }).m.position.copy(q);
          pcLick(
            q.clone(),
            g,
            () => (awDel(aw.M.find((w) => w.m == g)), pcPay(k == 'big' ? 'pearl' : k, k == 'big' ? 6 : k == 'pearl' ? 2 : 1)),
            0.6,
          );
          return false;
        });
      }),
    );
    awSay('土の 下から いい におい！ 光る 輪へ 行くと、舌で ほり出すよ');
  },
  // まわりの ものを ぜんぶ すいこんで、ぺっ
  'nuru per'() {
    if (!awIsle()) return awNoIsle;
    const L = awProps(24, 14, 0.5);
    if (L.length < 4) return '木や 岩が たくさん ある所で つかえるよ';
    aw.L = 16;
    awEnd(() => L.forEach(awShow));
    const A = () => V3(P.pos.x + Math.sin(P.yaw) * 1.4, P.pos.y + 1.6, P.pos.z + Math.cos(P.yaw) * 1.4);
    L.forEach((q, i) =>
      awIn(0.4 + i * 0.16, () => {
        if (q.hd) return;
        const m = awProp(q);
        awHid(q);
        awAdd(m, {
          pop: 0,
          f: (m, t) => {
            const e = clamp(t / 0.9) ** 2,
              b = A(),
              a = e * 5;
            m.position.set(
              lerp(q.x, b.x, e) + Math.sin(a) * 2 * (1 - e),
              lerp(q.y, b.y, e) + Math.sin(e * Math.PI) * 3,
              lerp(q.z, b.z, e),
            );
            m.rotation.y = q.r + a;
            m.scale.setScalar(Math.max(0.01, q.k * (1 - e * 0.95)));
            m.visible = e < 1;
          },
        });
        awNote(AWC[i % 12], 0.08);
      }),
    );
    awIn(1.6 + L.length * 0.16, () => {
      awSay('ぺーーーっ！！');
      L.forEach((q, i) => (awShow(q), i < 10 && awPuff(V3(q.x, q.y + 1, q.z), 8, ['#fff', '#c8a0ff'], { s: 3, vy: 4 })));
      awBurst(
        range(9).map((i) => (i % 3 ? 'pearl' : awK(0))),
        awAt(3, 0, 0, P.yaw, P.pos),
        6,
      );
    });
    awSay('なんでも すいこみ！ ごおおおお……');
  },
  // 山のような ペロンの おなかで ぽよーん
  'gaia per'() {
    if (pcLand()) return pcLand();
    aw.L = 50;
    const q = awAt(15),
      m = pcFrog(11),
      e = awAdd(m);
    m.position.copy(q);
    m.rotation.y = aw.yaw + Math.PI;
    awPuff(q, 70, [...dirtC(), '#fff'], { s: 11, vy: 6, g: 9 });
    Snd.note(60, 0, 0.9, 0.3, 'triangle', 30);
    const B = awRing(4, 11, q).map(
      (p, i) => awAdd(Object.assign(pcFrog(3.4, AWRB[i * 2])), {}) && Object.assign(aw.M.at(-1), { h: 3.7, m0: p }),
    );
    B.forEach((b) => (b.m.position.copy(b.m0), (b.m.rotation.y = Math.atan2(q.x - b.m0.x, q.z - b.m0.z) + Math.PI)));
    awPads(B, 27, (i) => (awNote(AWC[i * 2] + 12, 0.15), awGive('pearl', 1)), 2.4);
    const p = awPlat({ x: q.x, z: q.z, y: q.y + 12.1, r: 4 });
    awEach((dt, t) => {
      const w = Math.sin(t * 2) * 0.02;
      m.scale.set(m.scale.x * (1 + w), m.scale.y * (1 - w), m.scale.z * (1 + w));
      if (e.won || hyp(P.pos.x - p.x, P.pos.z - p.z) > 4 || Math.abs(P.pos.y - p.y) > 1.6) return;
      e.won = 1;
      awGive('pearl', 14);
      awHana(V3(q.x, q.y + 20, q.z), '#ffe27a');
      awSay('王さまの 頭の 上、とうちゃーく！');
    });
    awSay('山の 王さま あらわる！ 小さな カエルを ふんで、頭の 上へ');
  },
  // むかし 食べた ものが 出てくる
  'toki per'() {
    aw.L = 40;
    const L = [S.make ? 'kaseki' : 'big', S.make ? 'kohaku' : 'pearl', 'big'];
    awTint('#e8c48a', 0.3);
    L.forEach((k, i) =>
      awIn(1 + i * 1.1, () => {
        awNote(AWC[i * 2], 0.16, 0.5);
        awItem(k, awAt(1.5, 0, 2, P.yaw, P.pos), {
          v: V3(Math.sin(P.yaw + (i - 1) * 0.6) * 6, 9, Math.cos(P.yaw + (i - 1) * 0.6) * 6),
          wait: 1.2,
          n: k == 'big' ? 5 : 1,
        });
        awSay(
          [
            'ぺっ。「これは…… 大むかしの 貝だ」',
            'ぺっ。「こっちは 千年まえの 木の しずく」',
            'ぺっ。「あっ、わすれてた しんじゅ！」',
          ][i],
        );
      }),
    );
    awSay('おなかの おくに、むかし 食べた ものが……');
  },
  // こわい夢を 食べてあげる
  'yume per'() {
    aw.L = 50;
    awTint('#8a78c8', 0.4, '#4a4488');
    let n = 0;
    awSpots(6, 6, 18, 5, awAny).forEach((q, i) =>
      awIn(i * 0.25, () => {
        const m = mokCloud();
        m.material = M_('#7a6ab0', { v: 1, r: 1 });
        pcFood(m, q.clone().setY(q.y + 3), {
          s: 0.9,
          got: () => {
            n++;
            aw.txt = `こわい夢 ${n} / 6`;
            awPuff(P.pos.clone().setY(P.pos.y + 3), 20, ['#ffd6ec', '#fff', '#ffe27a'], { s: 4, vy: 4 });
            pcPay(i % 2 ? 'pearl' : awK(0), i % 2 ? 2 : 1);
            if (n == 6) awGive('pearl', 6), awSay('みんな、いい夢に なったよ。おやすみ……'), (aw.L = Math.min(aw.L, aw.t + 5));
          },
        });
      }),
    );
    awSay('こわい夢の 雲が 6つ。ぺろんと 食べて あげよう');
  },
  // 8本の 舌
  'oro per'() {
    aw.L = 14;
    [0, 1].forEach((w) =>
      awRing(8, 12 - w * 3, P.pos).forEach((q, i) =>
        awIn(0.8 + w * 1.8 + i * 0.09, () => {
          const k = (i + w) % 3 ? 'pearl' : awK(0),
            m = npThing(k);
          m.scale.setScalar(1.7);
          const e = awAdd(m, { pop: 0 }),
            at = V3(q.x, q.y + 1, q.z);
          m.position.copy(at);
          pcLick(at, m, () => (awDel(e), awGive(k, 1), awNote(AWC[i] + 12, 0.1)), 0.7);
        }),
      ),
    );
    awIn(4.6, () => awSay('おなか いっぱい！'));
    awSay('八本の 舌！ 8つの 方へ いっせいに ぺろん');
  },
  // びりびりの リズム
  'rai per'() {
    if (pcLand()) return pcLand();
    aw.L = 30;
    const o = aw.o.clone();
    mcBeat(
      8,
      1.25,
      o,
      (i, ok, n) => {
        const q = awAt(7, (i % 3) * 4 - 4);
        dnBolt(q.clone().setY(q.y + 22), q, 0.5, 0.2);
        awNote(AWC[i] + (ok ? 12 : 0), 0.15, 0.3, ok ? 'square' : 'triangle');
        if (ok) {
          const m = npThing('pearl'),
            e = awAdd(m, { pop: 0 });
          m.scale.setScalar(1.8);
          m.position.copy(q).y += 1;
          pcLick(m.position.clone(), m, () => (awDel(e), awGive('pearl', 2)));
        }
        aw.txt = `びりびり ぺろん ${n} / ${i + 1}`;
      },
      (n) => {
        aw.txt = '';
        awSay(n > 5 ? 'しびれる うまさ！' : 'した先が ぴりぴり……');
        if (n > 5) awGive(awK(0, 1), 1);
        awIn(3, awStopAll);
      },
    );
    awSay('輪が 黄色に なったら ジャンプ！ おちた いなずまの 実を ぺろん');
  },
  // まわる ごちそう
  'cla per'() {
    if (pcLand()) return pcLand();
    aw.L = 50;
    const F = ['speed', 'jump', 'swim', 'glide', 'pearl', 'warm', 'friend', 'star'],
      o = aw.o.clone();
    let n = 0;
    range(8).forEach((i) =>
      awIn(i * 0.1, () => {
        const g = new T.Group(),
          d = awMesh('sara' + i, () => [
            part(cyl(0.95, 0.6, 0.16, 30), { c: AWRB[i], t: '#ffffff', p: [0, 0.08, 0] }),
            part(tor(0.9, 0.06, 8, 36), { c: '#ffffff', p: [0, 0.18, 0], r: [Math.PI / 2, 0, 0] }),
          ]),
          f = perFood(PFK[i % 6], '', 1);
        f.position.y = 0.2 + f.userData.y0;
        g.add(d, f);
        pcFood(g, V3(o.x, o.y, o.z), {
          s: 1.3,
          r: 3.4,
          wait: 1.2,
          f: (m, t) => {
            const a = (i / 8) * TAU + aw.t * 0.45,
              x = o.x + Math.sin(a) * 8,
              z = o.z + Math.cos(a) * 8;
            m.position.set(x, awY(x, z) + 1.3, z);
            m.rotation.y = a;
          },
          got: () => {
            n++;
            P.fx[F[i]] = Math.max(P.fx[F[i]] || 0, 60);
            pcPay('pearl', 2);
            awSay(`「${FXN_[F[i]][0]}」60秒！`);
            aw.txt = `おさら ${n} / 8`;
            hud();
            if (n == 8) awHana(P.pos.clone().setY(P.pos.y + 9), '#ffb0d0'), awSay('8まい かんしょく！');
          },
        });
      }),
    );
    awSay('八本うでの 回る ごちそう！ 8まい 食べきろう');
  },
  // わたあめの 階段
  'mok per'() {
    aw.L = 55;
    const K_ = ['#ffc8e0', '#cfe4ff', '#fff3b8'],
      E = range(9).map((i) => {
        const a = aw.yaw + Math.sin(i * 0.8) * 0.5,
          q = V3(aw.o.x + Math.sin(a) * (6 + i * 5.6), aw.o.y + 1 + i * 3.9, aw.o.z + Math.cos(a) * (6 + i * 5.6)),
          m = mokCloud();
        q.y = Math.max(q.y, awY(q.x, q.z) + 1);
        m.material = M_(K_[i % 3], { v: 1, r: 1 });
        m.position.copy(q);
        return Object.assign(awAdd(m, { s: 1.15 }), { h: 0.5 });
      });
    awPads(
      E,
      16,
      (i, e) => {
        if (e.n > 1) return;
        awNote(AWC[i] + 12, 0.14);
        awGive(i % 3 ? 'pearl' : S.make ? 'kumo' : 'pearl', 1);
        awPuff(e.m.position, 16, ['#fff', K_[i % 3]], { s: 3 });
        aw.txt = `わたあめ ${E.filter((q) => q.n).length} / 9`;
        if (i == 8) awGive('pearl', 6), awSay('てっぺんの わたあめ、あまーい！');
      },
      2.7,
    );
    awSay('わたあめの 階段！ 雲を ふむと ふわっと 上へ');
  },
  // あっちむいて ぺろん
  'mir per'() {
    if (pcLand()) return pcLand();
    aw.L = 60;
    const o = awAt(9),
      m = pcFrog(3.2),
      N = ['ひだり', 'まんなか', 'みぎ'];
    m.position.copy(o);
    m.rotation.y = aw.yaw + Math.PI;
    awAdd(m);
    const R_ = [-1, 0, 1].map((s) => {
      const q = awAt(4, s * 5),
        r = new T.Mesh(tor(1.5, 0.14, 8, 36).rotateX(Math.PI / 2), M_('#cfc0ff', { e: 0.5 }).clone());
      r.position.copy(q).y += 0.3;
      awAdd(r);
      return { q, r };
    });
    let n = 0,
      u = -1,
      k = 0,
      ok = 0;
    awEach((dt) => {
      const p = u;
      u += dt / 2.6;
      if (p < 0 && u >= 0) (k = (Math.random() * 3) | 0), awSay('あっちむいて……');
      R_.forEach((e, i) => e.r.material.color.set(u > 0.62 && i == k ? '#ff8fa2' : '#cfc0ff'));
      // ちらっと、ねらう 方を 見る
      m.rotation.y = aw.yaw + Math.PI + (u > 0.25 && u < 0.5 ? (k - 1) * 0.5 : 0);
      if (u < 1) return;
      u = -0.5;
      n++;
      const hit = hyp(P.pos.x - R_[k].q.x, P.pos.z - R_[k].q.z) < 2.6;
      awPuff(R_[k].q.clone().setY(R_[k].q.y + 1), 22, ['#ff8fa2', '#fff'], { s: 4 });
      if (hit) Snd.play('no'), awUp(8), awSay(`ぺろん！ ${N[k]}だった〜`);
      else ok++, awNote(AWC[ok] + 12, 0.16), awGive('pearl', 3), awSay(`${N[k]}！ うまく よけた！`);
      aw.txt = `よけた ${ok} / ${n}`;
      if (n < 6) return;
      aw.txt = '';
      awSay(ok > 4 ? '鏡の ペロンに 勝った！' : 'おあいこ！');
      awIn(3, awStopAll);
      return false;
    });
    awSay('鏡の ペロンと しょうぶ！ 見た 方の 輪には いないこと');
  },
  // ごちそうの 大木
  'elm per'() {
    if (pcLand()) return pcLand();
    aw.L = 55;
    const o = awAt(10),
      K_ = ['#ff6b5a', '#ffb03a', '#b86ae0', '#ffe04a'],
      tr = awMesh('pertree', ({ bb, tb }) => [
        tb(
          [
            [0, 0, 0],
            [0.3, 3, 0],
            [0, 6, 0.2],
          ],
          [1, 0.7, 0.5],
          '#8a5a3c',
          '#c99a68',
        ),
        bb(
          [
            [0, 8.4, 0, 3],
            [2.6, 7.4, 0.6, 2.1],
            [-2.6, 7.5, -0.3, 2.2],
            [0.3, 7.5, -2.5, 2.1],
            [0, 7.3, 2.5, 2],
          ],
          '#3f9a52',
          '#a4dc72',
          { k: 0.4, c: [0, 7.8, 0], a: 60, b: 44 },
        ),
      ]);
    awGrow(tr, o, 1.6);
    range(8).forEach((i) =>
      awIn(1.6 + i * 0.12, () => {
        const a = i * 0.785,
          r = 3.6 + (i % 2) * 1.2,
          c = K_[i % 4],
          m = awMesh('pfru' + c, () => [
            part(sph(0.6, 24, 18), { c, t: '#' + C(c).lerp(C('#fff'), 0.35).getHexString(), p: [0, 0, 0], s: [1, 0.95, 1] }),
            part(cyl(0.05, 0.05, 0.35, 6), { c: '#7a5230', p: [0, 0.68, 0] }),
            part(sph(0.24, 10, 8), { c: '#5fb552', p: [0.22, 0.74, 0], s: [1, 0.25, 0.5] }),
          ]);
        pcFood(m, V3(o.x + Math.sin(a) * r, o.y + 4.9 - (i % 3) * 0.4, o.z + Math.cos(a) * r), {
          s: 1,
          r: 3.2,
          h: 12,
          got: () => (
            pcPay(i % 2 ? 'pearl' : awK(0), i % 2 ? 2 : 1), (aw.n8 = (aw.n8 || 0) + 1), (aw.txt = `くだもの ${aw.n8} / 8`)
          ),
        });
      }),
    );
    awSay('ごちそうの 大木が はえた！ 枝の 下から ぺろん');
  },
  // カエルの 合唱団
  'kan per'() {
    if (pcLand()) return pcLand();
    aw.L = 30;
    const o = aw.o.clone(),
      L = range(6).map((i) => pcFrog(1.7 + (i % 3) * 0.35, AWRB[i]));
    awDance(L, 6.2, { at: o, v: 0.22, hop: 0 });
    const S_ = [0, 4, 7, 4, 9, 7, 4, 0, 5, 9, 7, 4, 2, 4, 2, 0];
    let n = -1;
    awEach(() => {
      const i = Math.floor((aw.t - 1) / 0.42);
      if (i == n || i < 0) return;
      n = i;
      if (i >= 48)
        return (
          awSay('♪ ケロケロ、おしまい！'),
          awBurst(['pearl', 'pearl', 'pearl', 'pearl', awK(0), awK(0)], o),
          awIn(5, awStopAll),
          false
        );
      const f = L[i % 6];
      awNote(S_[i % 16] + 12, 0.12, 0.3, 'square');
      if (i >= 16) awNote(S_[(i + 8) % 16], 0.07, 0.4, 'sine');
      if (i % 4 == 0) awGive('pearl', 1);
      awPuff(f.position.clone().setY(f.position.y + 2.6), 3, [AWRB[i % 8]], { s: 1, vy: 3, g: -1, sz: 0.3 });
      const e = aw.M.find((q) => q.m == f);
      if (e) (e.s = f.userData.s * 1.18), awIn(0.14, () => (e.s = f.userData.s));
    });
    P.dance = 10;
    awSay('♪ 六ぴきの 合唱団。げっげっ けろけろ');
  },
  // はすの葉の 船
  'oji per'() {
    if (!awWet()) return awNoSea;
    aw.L = 75;
    const m = awMesh('hasuf', () => {
      const s = new T.Shape();
      s.absarc(0, 0, 4.6, 0.16, TAU - 0.16, false);
      s.lineTo(0, 0);
      return [
        part(
          new T.ExtrudeGeometry(s, {
            depth: 0.16,
            bevelEnabled: true,
            bevelSize: 0.2,
            bevelThickness: 0.14,
            bevelSegments: 3,
            curveSegments: 60,
          })
            .rotateX(-Math.PI / 2)
            .rotateY(Math.PI / 2),
          { c: '#4fae62', t: '#a8e27a' },
        ),
        ...range(8).map((i) =>
          part(sph(0.5, 14, 10), {
            c: '#ff9fc4',
            t: '#fff',
            p: [Math.sin(i * 0.785) * 0.6, 0.75, -3 + Math.cos(i * 0.785) * 0.6],
            s: [0.6, 1.1, 0.35],
            r: [0.8, i * 0.785, 0, 'YXZ'],
          }),
        ),
        part(sph(0.34, 12, 9), { c: '#ffd34d', p: [0, 0.7, -3] }),
      ];
    });
    awDrive(m, { sp: 21, y: (x, z, t) => 0.05 + Math.sin(t * 2) * 0.1, top: 0.45, ok: awSW.ok });
    let w = 2,
      n = 0;
    awEach((dt) => {
      if ((w -= dt) > 0) return;
      w = 2.6;
      const q = awAt(22, awR(-6, 6), 0, P.yaw, P.pos);
      if (height(q.x, q.z) > -0.9) return;
      const k = n++ % 3 ? 'pearl' : 'sakana',
        f = k == 'sakana' ? perFood('sakana', '', 1.6) : npThing('pearl');
      pcFood(f, q.setY(1.6), {
        s: k == 'sakana' ? f.scale.x : 1.8,
        r: 9,
        got: () => pcPay(k == 'sakana' ? awK(0) : 'pearl', k == 'sakana' ? 1 : 2),
      });
    });
    awSay('はすの葉の 船で しゅっぱつ！ とびはねる ものを ぺろん');
  },
  // 泡の 中の 子ガエル
  'par per'() {
    aw.L = 50;
    let n = 0;
    const E = range(7).map((i) => {
      const a = aw.yaw + (i - 3) * 0.42,
        r = 8 + (i % 2) * 5,
        g = new T.Group(),
        b = npBub(1.7, 1),
        f = pcFrog(1.7, AWRB[i]);
      f.scale.setScalar(1.7);
      f.position.y = -0.95;
      g.add(b, f);
      g.userData.s = 1;
      g.position.copy(awAt(0));
      g.position.set(aw.o.x + Math.sin(a) * r, 0, aw.o.z + Math.cos(a) * r);
      g.position.y = awY(g.position.x, g.position.z) + 1.9 + (i % 3) * 0.7;
      return Object.assign(awAdd(g), { h: 1.3, b });
    });
    awPads(
      E,
      (e, i) => 15 + i * 1.3,
      (i, e) => {
        awNote(AWC[i] + 12, 0.15);
        if (e.n > 1) return;
        n++;
        awGive(i % 2 ? 'pearl' : awK(0), i % 2 ? 3 : 1);
        awPuff(e.m.position, 24, ['#cfe9ff', '#fff'], { s: 4 });
        e.h = -99;
        e.b.visible = false;
        awIn(1.4, () => (e.L = e.t + 0.4));
        aw.txt = `子ガエル ${n} / 7`;
        if (n == 7) awGive('pearl', 6), awSay('みんな 出てきた！ ケロケロ ありがとう');
      },
      2.3,
    );
    awSay('泡の 中に 子ガエルが 7ひき！ 上から ふんで、出してあげよう');
  },
  // 満月だんごの 大食い
  'moc per'() {
    aw.L = 26;
    const K_ = ['meadow', 'past', 'moon', 'desert', 'sky', 'jungle'];
    let n = 0,
      w = 0.5;
    awEach((dt) => {
      aw.txt = `のこり ${Math.max(0, Math.ceil(19 - aw.t))}　たべた おだんご ${n}`;
      if (aw.t > 19) {
        aw.txt = '';
        awSay(n > 11 ? `${n}こ！ 大食い チャンピオン！` : `${n}こ たべた！ ごちそうさま`);
        if (n > 11) awGive(awK(0, 1), 1);
        awIn(4, awStopAll);
        return false;
      }
      if ((w -= dt) > 0 || aw.t > 17.5) return;
      w = 0.8;
      const a = Math.random() * TAU,
        d = 4 + Math.random() * 9,
        x = P.pos.x + Math.cos(a) * d,
        z = P.pos.z + Math.sin(a) * d,
        m = mzMochi(K_[n % 6]),
        y = awY(x, z);
      m.castShadow = true;
      const e = pcFood(m, V3(x, P.pos.y + 15, z), {
        s: 1.9,
        r: 5,
        h: 6,
        wait: 0.2,
        f: (m, t, dt) => {
          m.position.y = Math.max(y + 0.1, m.position.y - 9 * dt);
          m.rotation.y = t * 2;
          if (m.position.y <= y + 0.1 && !e.g) (e.g = 1), (e.L = e.t + 3);
        },
        got: () => (n++, pcPay('pearl', 1)),
      });
    });
    awSay('満月だんごが ふってくる！ 近くへ 行って つぎつぎ ぺろん');
  },
});
