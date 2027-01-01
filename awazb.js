'use strict';
// 伝説の合わせ技 171この 後半（ツチノコから）
const awProps = (R, n, big = 1.6) =>
    sectors
      .filter((s) => YPROP[s.t] && hyp(s.x - P.pos.x, s.z - P.pos.z) < SEC * 0.5 + R)
      .flatMap((s) => yProps(s).filter((q) => !q.hd && hyp(q.x - P.pos.x, q.z - P.pos.z) < R && YPROP[q.s.t][2] > big))
      .sort((a, b) => hyp(a.x - P.pos.x, a.z - P.pos.z) - hyp(b.x - P.pos.x, b.z - P.pos.z))
      .slice(0, n),
  AWLT = [
    'あしたの ぼくへ。きょうの 夕やけ、まだ おぼえてる？',
    'ここに かくれると、だれにも 見つからないよ。ひみつだよ',
    'おかあさんの スープの 作りかた。しお ひとつまみ、わらい声 ふたつ',
    'この島で いちばん 高い木に、名前を つけた。「のっぽさん」',
    'つれた 魚が 大きすぎて、ふねが しずんだ。くやしい！',
    '千年たっても、海は 青いかな',
    'けんかした 友だちに、あやまれたよ。勇気って、ポケットに 入ってた',
    '雨の日は きらいだったけど、かさを 作ったら 好きになった',
    'とりの 言葉が すこし わかった。「おはよう」と「おなかすいた」',
    '月に 手を ふったら、ふりかえして くれた 気がする',
    'おまつりで おどりすぎて、足が いたい。でも また おどる',
    '赤ちゃんが うまれた！ 名前は まだ ないしょ',
    'この石を ひろった人に、いいことが ありますように',
    '風の においで、あしたの 天気が わかるんだ',
    '大きな ヘビさんに 道を おしえてもらった。やさしかった',
    'うたが できた。だれか つづきを 作ってね',
    'はじめて ひとりで ねむれた夜。星が いっぱい だった',
    'たねを まいたよ。木に なったら、その下で あおうね',
    'おじいちゃんの 帽子は、ぼくには まだ 大きい',
    'これを 読んでいる あなたへ。見つけてくれて ありがとう',
  ];
Object.assign(AWT, {
  // ==== ツチノコ ====
  'tsuchi nuru'() {
    const h = awChests(100)[0];
    if (!h) return '100m以内に まだ あけていない 宝箱が ないみたい';
    aw.L = 40;
    const g = h.lid.parent,
      o = [h.x, h.y, h.z],
      q = awAt(5),
      a = V3(...o);
    awEnd(() => (([h.x, h.y, h.z] = o), g.position.set(...o)));
    const m = awAdd(awHole()).m;
    m.position.copy(P.pos).y += 6;
    awEach(() => {
      const k = sstep(0.8, 3, aw.t);
      g.position.lerpVectors(a, q, k).y += Math.sin(k * Math.PI) * 14;
      g.rotation.y += 0.05 * (1 - k);
      m.visible = k < 1;
      if (k < 1) return;
      [h.x, h.y, h.z] = [q.x, q.y, q.z];
      awPuff(q, 30, ['#ffe27a', '#fff'], { s: 5 });
      awSay('宝箱が とんできた！ あけてみよう');
      Snd.play('got');
      return false;
    });
  },
  'tsuchi gaia'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 60;
    const L = awSpots(3, 9, 26, 8, (x, z) => height(x, z) > 0.8 && slopeAt(x, z) < 0.5);
    if (!L.length) return awNoLand;
    let n = 0;
    L.forEach((q, i) => {
      const m = new T.Mesh(merge(crackP()), propMat);
      m.userData.s = 1.35;
      m.position.copy(q);
      const e = awAdd(m);
      awAdd(awBeam('#ffe8a0', 9, 0.5)).m.position.copy(q);
      let c = 0;
      awEach((dt) => {
        if (!awNear(q, 2.6)) return;
        c += dt;
        if (c < 0.7) return void (Math.random() < 0.3 && awPuff(q, 4, dirtC(), { s: 3, vy: 4, g: 10 }));
        awDel(e);
        n++;
        aw.txt = `ほった ${n} / ${L.length}`;
        if (i == 0 && S.ks.fq < FQM)
          S.ks.fq++, kz('dig'), toast(`「なぞの 化石」を ほりだした！ 博物館で しらべてもらおう（${S.ks.fq} / ${FQM}）`), save(1);
        else awBurst([npPick(1), 'pearl', 'pearl'], q, 3);
        Snd.play('got');
        return false;
      });
    });
    aw.txt = '光る ひびわれの 上に 立って ほろう';
  },
  'tsuchi toki'() {
    if (awWet()) return awNoLand;
    aw.L = 14;
    const q = awAt(5),
      L = range(20).filter((i) => !(S.aw.lt & (1 << i))),
      k = L.length ? L[(Math.random() * L.length) | 0] : (Math.random() * 20) | 0;
    const e = awAdd(awBox('#8a7a5a'));
    awEach(() => (e.m.position.set(q.x, q.y - 1 + Math.min(1, aw.t) * 1, q.z), aw.t < 1.2));
    Snd.note(150, 0, 0.5, 0.15, 'triangle', 60);
    awIn(1.3, () => {
      S.aw.lt |= 1 << k;
      const n = range(20).filter((i) => S.aw.lt & (1 << i)).length;
      if (L.length) awGive('pearl', 3);
      save(1);
      say('むかしの 手紙', [
        `「${AWLT[k]}」`,
        L.length
          ? n == 20
            ? '20通 ぜんぶ 見つけた！ むかしの 島の くらしが、目に うかぶようだ'
            : `見つけた 手紙 ${n} / 20`
          : 'これは、前にも 読んだ 手紙だ',
      ]);
    });
  },
  'tsuchi yume'() {
    const L = awProps(42, 30, 0.8);
    if (L.length < 5) return '木や 岩の たくさん ある所で つかえるよ';
    aw.L = 60;
    let n = 0;
    L.sort(() => Math.random() - 0.5)
      .slice(0, 5)
      .forEach((q, i) => {
        const m = awLamb(1.1),
          a = Math.random() * TAU,
          r = clamp(YPROP[q.s.t][2] * 0.22, 0.5, 1.4),
          o = V3(q.x + Math.cos(a) * r, q.y, q.z + Math.sin(a) * r),
          e = awAdd(m);
        m.position.copy(o);
        m.rotation.y = a + Math.PI;
        awEach((dt, t) => {
          m.rotation.z = Math.sin(t * 5 + i) * 0.08;
          if (Math.random() < dt * 0.5) awNote(19 + i, 0.05, 0.2);
          if (!awNear(o, 3)) return;
          n++;
          e.f = (m, t) => (m.position.y = o.y + Math.abs(Math.sin(t * 6)));
          awPuff(o, 30, ['#fff', '#ffd6ec'], { s: 4 });
          awNote(AWC[n] + 12, 0.16);
          awGive('pearl', 2);
          aw.txt = `みつけた ${n} / 5`;
          if (n == 5) Snd.play('win'), awSay('ぜんいん みーつけた！'), awIn(2, awStopAll);
          return false;
        });
      });
    aw.txt = '木や 岩の かげに、子ひつじが 5ひき';
  },
  'tsuchi oro'() {
    if (awWet()) return awNoLand;
    aw.L = 45;
    const N = 4,
      ok = (Math.random() * N) | 0,
      // ほんとうのことを 言う首は 1つだけ
      tr = (Math.random() * 3) | 0,
      nm = ['赤い箱', '青い箱', '黄色い箱', '緑の箱'],
      w = [(ok + 1) % N, (ok + 2) % N],
      hd = ['火の首', '水の首', '風の首'],
      say_ = [0, 1, 2].map((i) => (i == tr ? `「宝は ${nm[ok]}だよ」` : `「宝は ${nm[w[i > tr ? i - 1 : i]]}だよ」`)),
      say2 = `「${hd[tr]}は うそを つかないよ」`;
    const E = range(N).map((i) => {
      const e = awAdd(awBox(['#e8604a', '#4a8ae8', '#f0c23a', '#5fb85a'][i]));
      e.m.position.copy(awAt(9, (i - 1.5) * 4));
      e.m.rotation.y = aw.yaw + Math.PI;
      return e;
    });
    awIn(0.9, () =>
      say('ヤマタノオロチ', [
        '首たちが、ちがうことを 言っている。ほんとうのことを 言う首は 1つだけ',
        ...hd.map((h, i) => `${h}${say_[i]}`),
        `月の首${say2}`,
      ]),
    );
    aw.txt = '月の首の ことばを ヒントに、箱を えらぼう';
    awPick(E, ok, (i, o, e) => {
      aw.txt = '';
      o
        ? (awBurst(['big', 'pearl', 'pearl', npPick(1)], e.m.position, 3), Snd.play('win'), awSay('せいかい！'))
        : (awPuff(e.m.position, 30, ['#9aa0ab', '#fff']), Snd.play('no'), awSay(`からっぽ！ 正解は ${nm[ok]}`));
      awIn(4, awStopAll);
      return false;
    });
  },
  'tsuchi rai'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 24;
    const q = awSpots(1, 14, 30)[0];
    if (!q) return awNoLand;
    let w = 0;
    awEach((dt) => {
      const d = hyp(q.x - P.pos.x, q.z - P.pos.z);
      aw.txt = d < 5 ? '!!!!!' : 'ぱち'.repeat(clamp(Math.round((34 - d) / 7), 1, 4));
      if ((w -= dt) < 0) {
        w = clamp(d / 22, 0.08, 1.2);
        Snd.note(1600 + (30 - Math.min(30, d)) * 40, 0, 0.05, 0.07, 'square');
        awPuff(V3(P.pos.x, P.pos.y + 1.5, P.pos.z), 2, ['#ffe25a', '#fff'], { s: 2 });
      }
      if (d > 2.6) return;
      dnBolt(V3(q.x, q.y + 26, q.z), q, 0.5, 0.25);
      awBurst(['big', 'pearl', npPick(), npPick(1)], q, 3);
      aw.txt = '';
      awSay('ここだ！！');
      awIn(7, awStopAll);
      return false;
    });
  },
  'tsuchi cla'() {
    if (awWet()) return awNoLand;
    aw.L = 45;
    const ok = (Math.random() * 8) | 0,
      E = range(8).map((i) => {
        const e = awAdd(awBox());
        e.m.position.copy(awAt(9 + (i % 2) * 4.5, (i - 3.5) * 2.6));
        e.m.rotation.y = aw.yaw + Math.PI;
        return e;
      });
    let n = 3;
    aw.txt = 'あと 3つ あけられる';
    awPick(
      E,
      ok,
      (i, o, e) => {
        n--;
        awDel(e);
        if (o) awBurst(['big', 'big', npPick(1)], e.m.position, 3), Snd.play('win'), awSay('大あたり！！');
        else
          Math.random() < 0.4
            ? awBurst(['pearl'], e.m.position, 2)
            : (awPuff(e.m.position, 20, ['#9aa0ab', '#fff']), awSay('からっぽ')),
            awNote(4, 0.1);
        aw.txt = n && !o ? `あと ${n}つ あけられる` : '';
        if (n && !o) return;
        if (!o) awAdd(awBeam('#ffe27a', 10), { L: 4 }).m.position.copy(E[ok].m.position), awSay('大あたりは あっちだった！');
        awIn(5, awStopAll);
        return false;
      },
      1.9,
    );
  },
  'tsuchi mok'() {
    aw.L = 60;
    const L = range(6).map((i) => awAt(8 + i * 8, Math.sin(i * 1.3) * 6, 0).setY(P.pos.y + 2 + i * 3));
    L.forEach((q, i) => {
      const m = awCloudM(1.9);
      m.position.copy(q).y -= 1.55;
      awAdd(m);
      awPlat({ x: q.x, z: q.z, y: q.y - 0.05, r: 3.1 });
    });
    const q = L[5],
      e = awAdd(awBox());
    e.m.position.copy(q);
    awAdd(awBeam('#ffe27a', 26)).m.position.copy(q);
    aw.txt = '雲を わたって、宝箱へ！';
    awEach(() => {
      if (!awNear(q, 2.3, 2.5)) return;
      awDel(e);
      range(8).forEach((i) =>
        awItem(i < 4 ? 'pearl' : npPick(i == 7), V3(q.x, q.y + 1, q.z), {
          v: V3(Math.cos(i) * 1.6, 7, Math.sin(i) * 1.6),
          y: q.y,
        }),
      );
      Snd.play('win');
      aw.txt = '';
      awIn(8, awStopAll);
      return false;
    });
  },
  'tsuchi mir'() {
    if (awWet()) return awNoLand;
    aw.L = 45;
    const ok = (Math.random() * 5) | 0,
      E = range(5).map((i) => {
        const q = awAt(9, (i - 2) * 4),
          e = awAdd(awBox());
        e.m.position.copy(q);
        e.m.rotation.y = aw.yaw + Math.PI;
        // うしろの かがみ。本物だけ うつらない
        const m = awAdd(awMirror(1.15)).m;
        m.position.copy(awAt(11.2, (i - 2) * 4));
        m.rotation.y = aw.yaw + Math.PI;
        if (i != ok) {
          const r = awAdd(awBox(), { s: 0.8 }).m;
          r.position.copy(awAt(11.05, (i - 2) * 4, 1.9));
        }
        return e;
      });
    aw.txt = 'かがみに うつらない 箱が 本物';
    awPick(
      E,
      ok,
      (i, o, e) => {
        aw.txt = '';
        awDel(e);
        o
          ? (awBurst(['big', 'pearl', 'pearl', 'pearl'], e.m.position, 3), Snd.play('win'), awSay('本物！'))
          : (awPuff(e.m.position, 40, ['#e6dcff', '#fff']), Snd.play('no'), awSay('かがみの まぼろし だった！'));
        awIn(4, awStopAll);
        return false;
      },
      2,
    );
  },
  'tsuchi elm'() {
    if (!awIsle() || awWet()) return awNoLand;
    aw.L = 22;
    const q = awAt(7),
      m = awMesh('root', ({ tb }) =>
        range(6).map((i) => {
          const a = i * 1.047;
          return tb(
            [
              [Math.cos(a) * 2.8, -0.4, Math.sin(a) * 2.8],
              [Math.cos(a) * 1.9, 1, Math.sin(a) * 1.9],
              [Math.cos(a) * 1, 1.7, Math.sin(a) * 1],
              [Math.cos(a) * 0.2, 1.5, Math.sin(a) * 0.2],
            ],
            [0.36, 0.3, 0.22, 0.14],
            '#7a5238',
            '#b98a60',
          );
        }),
      );
    awGrow(m, q, 1.6);
    const e = awAdd(awBox());
    awEach(() => {
      e.m.position.set(q.x, q.y - 1 + sstep(0.3, 1.8, aw.t) * 2.8, q.z);
      if (aw.t < 2 || !awNear(e.m.position, 3.4, 5)) return;
      awDel(e);
      awBurst(['big', 'pearl', npPick(), npPick(), npPick(1)], e.m.position, 3);
      Snd.play('win');
      return false;
    });
    awSay('ごごご……。根っこが なにかを もち上げた！');
  },
  'tsuchi kan'() {
    aw.L = 60;
    const q = awSpots(1, 22, 40, 1, awAny)[0] || awAt(24);
    let n = 0,
      w = 1;
    const R = [22, 11, 4];
    awEach((dt) => {
      const d = hyp(q.x - P.pos.x, q.z - P.pos.z);
      if ((w -= dt) < 0) {
        w = 3.2;
        [0, 4, 7].forEach((k, i) => awNote(k + 12, 0.11, 0.3, 'triangle', i * 0.16));
        awIn(0.9, () => {
          [7, 4, 0].forEach((k, i) => awNote(k + 24, clamp(0.16 - d / 400, 0.03, 0.16), 0.3, 'sine', i * 0.16));
          const a = Math.atan2(q.x - P.pos.x, q.z - P.pos.z);
          range(3).forEach((i) =>
            awPuff(
              V3(P.pos.x + Math.sin(a) * (3 + i * 2), P.pos.y + 2, P.pos.z + Math.cos(a) * (3 + i * 2)),
              5,
              ['#ffb0d0', '#ffe27a'],
              { s: 0.6, vy: 1, g: 0, l: 1.5 },
            ),
          );
          if (n < 3) n++;
          if (n == 3) awAdd(awBeam('#ffb0d0', 30), { L: 4 }).m.position.copy(q);
        });
      }
      aw.txt = n < 3 ? `♪ おへんじを よく きこう（${n} / 3）` : '♪ 光の はしらの 下だ！';
      if (d > 3) return;
      awBurst(['big', 'pearl', 'pearl', npPick(1)], q, 3);
      Snd.play('win');
      aw.txt = '';
      awIn(7, awStopAll);
      return false;
    });
  },
  'tsuchi oji'() {
    if (dimOf(P.pos.x) || P.pos.y > 100) return awNoIsle;
    aw.L = 600;
    const D = ojPlaces(),
      a0 = Math.atan2(P.pos.x, P.pos.z),
      L = [2, 4, 7].map((k) => D[Math.round((a0 / TAU) * 8 + k + 16) % 8]),
      Q = L.map((e) => {
        let r = ojRing(e.a);
        for (; r > 250 && height(Math.sin(e.a) * r, Math.cos(e.a) * r) < 0.6; r -= 3);
        return V3(Math.sin(e.a) * r, Math.max(0, height(Math.sin(e.a) * r, Math.cos(e.a) * r)), Math.cos(e.a) * r);
      });
    let i = 0;
    const b = awAdd(awBeam('#ffe27a', 120, 2)).m;
    b.position.copy(Q[0]);
    awEach(() => {
      const q = Q[i],
        d = hyp(q.x - P.pos.x, q.z - P.pos.z);
      aw.txt = `宝の地図 ${i + 1} / 3：${L[i].n}（${Math.round(d)}m）`;
      if (d > 6) return;
      awBurst(i < 2 ? ['big', npPick(1)] : ['big', 'big', npPick(1)], q, 3);
      Snd.play('win');
      if (++i == 3)
        return (aw.txt = ''), toast('「ふぉっ ふぉっ。わかいころの 宝、ぜんぶ 見つけたのう」'), awIn(9, awStopAll), false;
      b.position.copy(Q[i]);
      toast(`つぎは ${L[i].n}！`);
    });
    toast('「わしが わかいころに かいた 地図じゃ」 海ぞいに、光の はしらが 3つ');
  },
  'tsuchi par'() {
    aw.L = 30;
    const q = awAt(6, 0, 2.2),
      m = npBub(1, 1);
    m.add(new T.Mesh(sph(0.72, 20, 14), M_('#ffcf3a', { e: 0.35, r: 0.2 })));
    const e = awAdd(m, { s: 1.6 });
    awEach((dt, t) => {
      m.position.set(q.x, q.y + Math.sin(t) * 0.3, q.z);
      if (aw.t < 1 || !awNear(m.position, 3.2, 6)) return;
      awDel(e);
      const r = Math.random(),
        L =
          r < 0.1 ? ['houseki', 'big', 'big', 'big'] : r < 0.45 ? [npPick(1), npPick(1), 'pearl'] : ['pearl', 'pearl', npPick()];
      awPuff(m.position, 60, ['#ffcf3a', '#fff'], { s: 7 });
      L.forEach((k, i) => awItem(k, m.position, { v: V3(Math.cos(i * 1.6) * 3, 7, Math.sin(i * 1.6) * 3), wait: 0.7 }));
      Snd.play(r < 0.1 ? 'win' : 'got');
      awSay(r < 0.1 ? '大あたり！！' : 'なにが 入っていたかな？');
      return false;
    });
    awSay('中の 見えない 金の泡……');
  },
  // ==== ヌル ====
  'nuru gaia'() {
    if (awWet()) return awNoLand;
    aw.L = 20;
    const q = awAt(7);
    awAdd(awHole()).m.position.copy(q).y += 6;
    awEach((dt, t) => {
      if (aw.t > 3) return false;
      const a = t * 6;
      awPuff(V3(q.x + Math.cos(a) * 2.5, q.y + 0.4, q.z + Math.sin(a) * 2.5), 4, [...dirtC(), '#c8a0ff'], { s: 1, vy: 8, g: 0 });
    });
    range(10).forEach((i) =>
      awIn(0.8 + i * 0.22, () =>
        awItem(npPick(i == 9), q.clone().setY(q.y + 0.5), {
          v: V3(Math.cos(i * 2.4) * 5, awR(10, 14), Math.sin(i * 2.4) * 5),
          wait: 0.9,
        }),
      ),
    );
    awSay('地中の 素材が、うずを まいて ふき上がる！');
  },
  'nuru toki'() {
    const L = Object.keys(MAT).filter((k) => mhave(k) > 2);
    if (L.length < 1) return '素材を 3こ いじょう もっていると つかえるよ';
    aw.L = 22;
    const k = L.sort((a, b) => mhave(b) - mhave(a))[0];
    S.mat[k] -= 3;
    const a = awAt(5, 3, 2.5),
      b = awAt(5, -3, 2.5),
      A = awAdd(awHole('#8f6bff', 1.2)).m,
      B = awAdd(awHole('#fff0b8', 1.2)).m;
    A.position.copy(a);
    B.position.copy(b);
    range(3).forEach((i) => {
      const m = npThing(k);
      awAdd(m, {
        s: 1.2,
        L: 2.4,
        f: (m, t) => m.position.lerpVectors(V3(P.pos.x, P.pos.y + 1, P.pos.z), a, sstep(i * 0.3, i * 0.3 + 1.4, t)),
      });
    });
    aw.txt = `${MAT[k][0]} 3こを すいこんだ……`;
    awIn(10, () => {
      aw.txt = '';
      const t = MAT[k][4],
        C_ = Object.keys(MAT).filter((q) => q != k && MAT[q][4] == Math.min(3, t + (Math.random() < 0.35 ? 1 : 0)));
      range(3).forEach((i) => awItem(C_[(Math.random() * C_.length) | 0], b, { v: V3(awR(-3, 3), 6, awR(-3, 3)), wait: 0.7 }));
      awPuff(b, 40, ['#fff0b8', '#fff'], { s: 6 });
      Snd.play('got');
      awSay('別の 素材に なって 出てきた！');
    });
  },
  'nuru yume'() {
    const L = awProps(34, 26, 0.5);
    if (L.length < 4) return '木や 岩が たくさん ある所で つかえるよ';
    aw.L = 30;
    const O = awAt(9, 0, 5),
      b = new T.Group(),
      l = awLamb(3);
    l.scale.setScalar(3);
    l.position.y = -2;
    b.add(l);
    b.position.copy(O);
    b.userData.s = 1;
    awAdd(b);
    awEnd(() => L.forEach((q) => awShow(q)));
    L.forEach((q, i) =>
      awIn(0.6 + i * 0.13, () => {
        awHid(q);
        const m = awProp(q),
          s = Math.min(1, 2.2 / YPROP[q.s.t][2]) * q.k,
          y = 1 - ((i + 0.5) / L.length) * 2,
          r = Math.sqrt(1 - y * y),
          n = V3(Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r),
          a = V3(q.x, q.y, q.z);
        scene.add(m);
        let t0 = 0;
        awEnd(() => (scene.remove(m), b.remove(m)));
        awEach((dt) => {
          t0 += dt;
          const k = Math.min(1, t0 / 0.7);
          m.position.lerpVectors(a, O, k).y += Math.sin(k * Math.PI) * 4;
          m.scale.setScalar(lerp(q.k, s, k));
          if (k < 1) return;
          scene.remove(m);
          m.position.copy(n).multiplyScalar(2.6);
          m.quaternion.setFromUnitVectors(V3(0, 1, 0), n);
          b.add(m);
          awNote(AWC[i % 12] + 12 * ((i / 12) | 0), 0.1, 0.16);
          aw.txt = `くっついた ${i + 1}こ`;
          return false;
        });
      }),
    );
    awEach((dt) => {
      b.rotation.x += dt * 0.9;
      b.rotation.z += dt * 0.4;
    });
    awIn(0.6 + L.length * 0.13 + 3, () => {
      Snd.play('win');
      awPuff(O, 90, ['#ffb6cb', '#fff4c0', '#c8a0f0'], { s: 10 });
      range(8).forEach((i) => awItem(awK(0.6), O, { v: V3(Math.cos(i * 0.785) * 5, 6, Math.sin(i * 0.785) * 5), wait: 0.8 }));
      awSay('ぽーん！ みんな 元の場所へ');
      awIn(6, awStopAll);
      b.visible = false;
      L.forEach((q) => awShow(q));
    });
  },
  'nuru oro'() {
    aw.L = 120;
    const g = new T.Group(),
      a0 = Cam.yaw + Math.PI;
    range(3).forEach((j) =>
      ORO.forEach((o, i) => {
        const m = new T.Mesh(tor(26 + j * 11 + i * 1.5, 0.55 - j * 0.1, 5, 50, 1.9).rotateX(Math.PI / 2), dnGlow(o.c, 0.5));
        m.rotation.y = i * 0.785 + j * 1.05;
        g.add(m);
      }),
    );
    g.add(new T.Mesh(sph(7, 24, 16).scale(1, 0.4, 1), dnGlow('#fff6d8', 0.6)));
    range(40).forEach((i) => {
      const s = new T.Mesh(
        awGeo('gstar', () => [part(star(0.9, 0.2), { c: '#fff' })]),
        new T.MeshBasicMaterial({ color: '#ffffff', fog: false }),
      );
      s.position.set(Math.cos(i * 2.4) * (14 + i * 1.5), Math.sin(i * 5) * 5, Math.sin(i * 2.4) * (14 + i * 1.5));
      g.add(s);
    });
    awAdd(g, {
      f: (m, t) => (
        m.position.set(P.pos.x + Math.sin(a0) * 75, P.pos.y + 46, P.pos.z + Math.cos(a0) * 75),
        m.rotation.set(0.9, a0 + t * 0.06, 0.25, 'YXZ')
      ),
    });
    awTint('#4a3a8a', 0.6, '#1a1850');
    awSay('昼の空に、銀河が うずを まく');
  },
  'nuru rai'() {
    aw.L = 30;
    const O = awAt(13, 0, 5),
      R = 9;
    awAdd(awHole('#ffe25a', 3)).m.position.copy(O);
    awAdd(new T.Mesh(tor(R, 0.16, 8, 70).rotateX(Math.PI / 2), dnGlow('#ffe25a', 0.9))).m.position.copy(O);
    let on = 0,
      a = 0,
      cd = 0;
    awEach((dt, t) => {
      cd -= dt;
      const b = t * 2.2;
      if (Math.random() < dt * 9)
        dnBolt(
          V3(O.x + Math.sin(b) * R, O.y, O.z + Math.cos(b) * R),
          V3(O.x + Math.sin(b + 0.9) * R, O.y, O.z + Math.cos(b + 0.9) * R),
          0.25,
          0.09,
        );
      const d = hyp(P.pos.x - O.x, P.pos.z - O.z);
      if (!on) {
        aw.txt = '光る輪に 近づいて つかまろう';
        if (cd < 0 && aw.t > 0.8 && Math.abs(d - R) < 2.6)
          (on = 1), (aw.r0 = a = Math.atan2(P.pos.x - O.x, P.pos.z - O.z)), Snd.play('dbl');
        return;
      }
      a += dt * 2.6;
      const q = V3(O.x + Math.sin(a) * R, O.y + 0.2, O.z + Math.cos(a) * R);
      P.pos.lerp(q, Math.min(1, dt * 12));
      P.yaw = a + Math.PI / 2;
      awStop();
      aw.txt = `ぐるぐる ${Math.floor((a - aw.r0) / TAU)}しゅう　ジャンプで はなす`;
      if (In.jump > 0) (In.jump = 0), (on = 0), (cd = 1.5), awDash(26, 16, 0.8, ['#ffe25a', '#fff']);
    });
  },
  'nuru cla'() {
    aw.L = 14;
    const a = Cam.yaw + Math.PI,
      p = P.pos,
      cs = [...matM.filter((c) => !c.suck).map((c) => ({ g: c.m, mat: c })), ...critM.map((c) => ({ g: c.m, cr: c }))]
        .map((e) => {
          const dx = e.g.position.x - p.x,
            dz = e.g.position.z - p.z,
            d = hyp(dx, dz);
          return { ...e, d, w: Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - a), Math.cos(Math.atan2(dx, dz) - a))) };
        })
        .filter((e) => e.d < 80 && e.d > 3)
        .sort((x, y) => x.w * 30 + x.d * 0.1 - (y.w * 30 + y.d * 0.1))[0];
    if (!cs) return '見えている 素材や 生きものの ほうを むいて つかおう';
    const m = new T.Mesh(
      new T.CylinderGeometry(0.28, 0.4, 1, 14).rotateX(Math.PI / 2).translate(0, 0, 0.5),
      M_('#e4566f', { r: 0.5 }),
    );
    m.castShadow = true;
    awAdd(m, { pop: 0 });
    let st = 0,
      k = 0;
    awEach((dt) => {
      k += dt * (st ? 1.3 : 2.4);
      const o = V3(p.x, p.y + 1.5, p.z),
        q = cs.g.position,
        u = st ? 1 : Math.min(1, k),
        e = o.clone().lerp(q, u);
      m.position.copy(o);
      m.lookAt(e);
      m.scale.set(1, 1, Math.max(0.1, o.distanceTo(e)));
      if (!st && k >= 1) (st = 1), (k = 0), Snd.play('dbl');
      if (!st) return;
      const v = o.clone().sub(q);
      if (v.length() < 2.6) {
        if (cs.cr) register(cs.cr.k), awSay(`${CRIT[cs.cr.k][0]}を 引きよせた！`);
        awIn(0.3, awStopAll);
        return false;
      }
      q.addScaledVector(v.normalize(), dt * 42);
      if (cs.mat) cs.mat.y = q.y;
    });
    awSay('うでが びよーん！');
  },
  'nuru mok'() {
    if (awWet()) return awNoLand;
    aw.L = 60;
    const m = awCloudM(0.5),
      q = awAt(6);
    m.position.copy(q).y += 1;
    let s = 0.5,
      v = V3(),
      n = 0;
    const e = awAdd(m, { s: 0.5 });
    awEach((dt) => {
      if (aw.t < 3) {
        s = 0.5 + aw.t * 0.5;
        awPuff(V3(q.x + awR(-8, 8), q.y + awR(1, 6), q.z + awR(-8, 8)), 2, ['#fff', '#dfe8ff'], { s: 0.3, vy: 0, g: 0 });
      }
      e.s = s;
      const p = m.position,
        dx = p.x - P.pos.x,
        dz = p.z - P.pos.z,
        d = hyp(dx, dz),
        R = s * 1.5;
      if (d < R + 1.5 && Math.abs(p.y - P.pos.y) < R + 2 && aw.t > 3) {
        const w = Math.max(9, hyp(P.vel.x, P.vel.z) * 1.15);
        v.x = (dx / (d || 1)) * w;
        v.z = (dz / (d || 1)) * w;
      }
      const g = 2.5;
      v.x += (height(p.x - g, p.z) - height(p.x + g, p.z)) * dt * 6;
      v.z += (height(p.x, p.z - g) - height(p.x, p.z + g)) * dt * 6;
      v.multiplyScalar(1 - dt * 0.35);
      p.x += v.x * dt;
      p.z += v.z * dt;
      n += hyp(v.x, v.z) * dt;
      p.y = lerp(p.y, awY(p.x, p.z) + R * 0.75, Math.min(1, dt * 8));
      m.rotation.x += (v.z * dt) / R;
      m.rotation.z -= (v.x * dt) / R;
      s = Math.min(3.4, s + hyp(v.x, v.z) * dt * 0.006);
      if (aw.t > 3) aw.txt = `ころがした ${Math.round(n)}m`;
    });
    awSay('雲を あつめて……大きな 雲玉！ おして ころがそう');
  },
  'nuru mir'() {
    aw.L = 180;
    const a = awAt(5, 0, 2),
      b = V3(),
      A = awAdd(awHole('#8fd8ff')).m;
    A.position.copy(a);
    let B = null,
      cd = 0;
    awSay('1つめの うずを おいた。はなれた所で ジャンプを すると、2つめを おくよ');
    awEach((dt) => {
      cd -= dt;
      if (!B) {
        const d = hyp(P.pos.x - a.x, P.pos.z - a.z);
        aw.txt = d < 20 ? `もう すこし はなれよう（${Math.round(d)}m）` : `${Math.round(d)}m　ジャンプで 2つめを おく`;
        if (d >= 20 && In.jump > 0) {
          b.set(P.pos.x + Math.sin(P.yaw) * 5, 0, P.pos.z + Math.cos(P.yaw) * 5);
          b.y = Math.max(awY(b.x, b.z), P.pos.y - 1) + 2;
          B = awAdd(awHole('#ffb0e0')).m;
          B.position.copy(b);
          cd = 1.5;
          aw.L = aw.t + 180;
          aw.txt = '';
          awNote(24, 0.14, 0.8);
          awSay('つながった！ 3分間 行き来できるよ');
        }
        return;
      }
      if (cd > 0) return;
      for (const [p, q] of [
        [a, b],
        [b, a],
      ])
        if (hyp(P.pos.x - p.x, P.pos.z - p.z) < 1.9 && Math.abs(P.pos.y + 1 - p.y) < 3.4) {
          cd = 2;
          awPuff(p, 40, ['#c8a0ff', '#fff'], { s: 5 });
          P.pos.set(q.x + Math.sin(P.yaw) * 3, q.y - 1.6, q.z + Math.cos(P.yaw) * 3);
          if (awP) (awP.x = q.x), (awP.z = q.z), (awP.y = q.y - 1.6);
          Snd.note(300, 0, 0.5, 0.14, 'sine', 1400);
          awPuff(q, 40, ['#ffb0e0', '#fff'], { s: 5 });
          break;
        }
    });
  },
  'nuru elm'() {
    if (!awIsle() || awWet()) return awNoLand;
    aw.L = 24;
    awAdd(awHole('#ffb0d0', 1.4)).m.position.copy(aw.o).y += 7;
    const c = ELS[season()][2];
    range(10).forEach((i) =>
      awIn(0.4 + i * 0.5, () => {
        const r = 4 + i * 6;
        sePaint(aw.o.x, aw.o.z, r + 6, P.mt?.ss ?? 0);
        range(12).forEach((j) => {
          const a = j * 0.5236 + i,
            x = aw.o.x + Math.cos(a) * r,
            z = aw.o.z + Math.sin(a) * r,
            y = height(x, z);
          if (y > 0.2 && y < aw.o.y + 20) elFlower(x, z, y, 1.3);
          if (j % 3 == 0) awPuff(V3(x, Math.max(y, 0) + 2, z), 8, ['#ffb3d2', '#fff', '#ffe08a'], { s: 4, vy: 4 });
        });
        awNote(AWC[i], 0.08, 0.5, 'sine');
      }),
    );
    awSay('花の種が、うずに のって とんでいく！');
  },
  'nuru kan'() {
    aw.L = 50;
    const O = P.pos.clone(),
      b = new T.Mesh(new T.IcosahedronGeometry(1.8, 2), M_('#dfe8ff', { e: 0.35, r: 0.1, m: 0.4 })),
      D = range(10).map((i) => awAdd(awDisc(AWRB[i % 8], 1.9, 0.75)).m);
    awAdd(b, { f: (m, t) => (m.position.set(O.x, O.y + 8, O.z), (m.rotation.y = t * 1.2)) });
    awLight(V3(O.x, O.y + 7, O.z), '#ffd0f0', 120, 40);
    awEach((dt, t) =>
      D.forEach((m, i) => {
        const a = t * (i % 2 ? 0.7 : -0.5) + i * 0.628,
          r = 5 + (i % 4) * 3.4,
          x = O.x + Math.sin(a) * r,
          z = O.z + Math.cos(a) * r;
        m.position.set(x, awY(x, z) + 0.16, z);
      }),
    );
    awDance([awUpa(0, 'blue'), awUpa(1, 'gold'), awUpa(2, 'mint'), awCrit('tanuki', 1.6), awCrit('kitsune', 1.6)], 6, {
      at: O,
      hop: 0.7,
      v: 0.4,
    });
    let n = 0,
      w = 0;
    awEach((dt) => {
      awUps.slice(0, 3).forEach((h) => h && awUpaStep(h.g, dt, -1));
      if ((w -= dt) > 0) return;
      w = 0.24;
      if (n % 2 == 0) Snd.note(120, 0, 0.14, 0.17, 'sine', 42);
      else awNote([0, 0, 5, 7][(n >> 3) % 4] - 12, 0.12, 0.16, 'sawtooth');
      if (n % 4 == 2) awNote(AWC[(n * 5) % 8] + 12, 0.07, 0.18, 'square');
      n++;
    });
    P.dance = 5;
    awSay('ミラーボールが 回る！ みんなで おどろう');
  },
  'nuru oji'() {
    aw.L = 36;
    const m = awTwin('oji', 6),
      q = awAt(0),
      y0 = Math.max(q.y, -0.3);
    const e = awAdd(m);
    let a = 0;
    awStop();
    P.pos.set(q.x, y0 + 4.6, q.z);
    const p = awPlat({ x: q.x, z: q.z, y: y0 + 4.2, r: 6 });
    awEach((dt, t) => {
      const k = sstep(0, 3, aw.t) * sstep(0, 3, aw.L - aw.t),
        y = y0 + k * 16 + Math.sin(t) * 0.3,
        d = dt * 0.35,
        dy = y + 4.2 - p.y;
      if (Math.abs(P.pos.y - p.y) < 0.6 && hyp(P.pos.x - q.x, P.pos.z - q.z) < 6) {
        const x = P.pos.x - q.x,
          z = P.pos.z - q.z;
        P.pos.set(q.x + x * Math.cos(d) + z * Math.sin(d), P.pos.y + dy, q.z - x * Math.sin(d) + z * Math.cos(d));
      }
      a += d;
      p.y = y + 4.2;
      m.position.set(q.x, y, q.z);
      m.rotation.y = a;
      if (Math.random() < dt * 8)
        awPuff(V3(q.x + awR(-6, 6), y - 2, q.z + awR(-6, 6)), 1, ['#c8a0ff', '#ffe27a', '#fff'], {
          s: 0.3,
          vy: 0.5,
          g: 0,
          l: 2,
          sz: 0.3,
        });
    });
    awSay('「おっとっと、うかんで 回っておるぞい」');
  },
  'nuru par'() {
    aw.L = 30;
    const q = awAt(12),
      m = npBub(1, 1);
    m.add(new T.Mesh(sph(0.5, 18, 12), dnGlow('#fff0b8', 0.5)));
    const e = awAdd(m, { s: 3 });
    awLight(V3(q.x, q.y + 14, q.z), '#fff0c8', 240, 60);
    let ok = 0;
    awEach((dt, t) => {
      m.position.set(q.x, q.y + 3 + Math.min(1, aw.t / 4) * 11 + Math.sin(t * 0.8) * 0.5, q.z);
      aw.txt = aw.t > 3 && !ok ? '真下で ジャンプ！（または タップで 割る）' : '';
      if (ok || aw.t < 3.5) return;
      const v = m.position.clone().project(cam);
      if (!((In.jump > 0 || !P.ground) && hyp(P.pos.x - q.x, P.pos.z - q.z) < 5) && aw.t < 24 && !aw.tap) return;
      ok = 1;
      awDel(e);
      awHana(m.position.clone(), '#fff0b8', 90);
      range(14).forEach((i) =>
        awItem(i % 3 ? 'pearl' : npPick(i == 0), m.position, {
          v: V3(Math.cos(i * 2.4) * awR(2, 7), awR(1, 5), Math.sin(i * 2.4) * awR(2, 7)),
          g: 8,
          wait: 0.8,
        }),
      );
      return false;
    });
    awSay('泡の月が、ゆっくり のぼっていく');
  },
  // ==== ガイア ====
  'gaia toki'() {
    if (awWet()) return awNoLand;
    const L = Object.keys(KSK).filter((k) => kqHas(k));
    if (!L.length) return '博物館に 化石を とどけると つかえるよ';
    aw.L = 180;
    const k = L[(Math.random() * L.length) | 0],
      g = new T.Group(),
      H = [];
    for (const p in KSK[k][6]) {
      const m = awMesh('ks' + k + p, () => KSK[k][6][p]());
      g.add(m);
      H.push(m);
    }
    const b = new T.Box3().setFromObject(g),
      s = 5 / Math.max(b.max.y - b.min.y, (b.max.z - b.min.z) * 0.6, 1),
      q = awAt(9);
    let a = aw.yaw;
    awAdd(g, {
      s,
      f: (m, t, dt) => {
        const d = hyp(P.pos.x - q.x, P.pos.z - q.z);
        if (d > 11)
          a +=
            Math.atan2(
              Math.sin(Math.atan2(P.pos.x - q.x, P.pos.z - q.z) - a),
              Math.cos(Math.atan2(P.pos.x - q.x, P.pos.z - q.z) - a),
            ) *
            dt *
            2;
        else a += Math.sin(t * 0.5) * dt * 0.6;
        const v = d > 11 ? 7 : 2.4,
          x = q.x + Math.sin(a) * v * dt,
          z = q.z + Math.cos(a) * v * dt;
        if (height(x, z) > 0) (q.x = x), (q.z = z);
        else a += 1;
        m.position.set(q.x, awY(q.x, q.z) + Math.abs(Math.sin(t * v * 0.7)) * 0.25 - b.min.y * s, q.z);
        m.rotation.set(0, a, Math.sin(t * v * 0.7) * 0.06);
      },
    });
    awPuff(q, 70, [...dirtC(), '#ffe27a'], { s: 7, vy: 7, g: 9 });
    awSay(`${KSK[k][0]}が 目を さました！`);
    Snd.note(70, 0, 1.2, 0.2, 'sawtooth', 45);
  },
  'gaia yume'() {
    if (awWet()) return awNoLand;
    aw.L = 60;
    let l = V3(1e9, 0, 0),
      n = 0;
    awEach(() => {
      if (!P.ground || hyp(l.x - P.pos.x, l.z - P.pos.z) < 5 || n > 34) return;
      l = P.pos.clone();
      const k = n++ % 4,
        m = awMesh('stamp' + k, ({ flat }) => [
          k == 0
            ? part(star(1.3, 0.1), { c: '#ffd84d', r: [-Math.PI / 2, 0, 0] })
            : k == 1
              ? part(
                  merge(
                    range(6).map((i) =>
                      part(cyl(0.6, 0.6, 0.12, 20), {
                        c: '#ff9ccb',
                        p: [Math.cos(i * 1.047) * 0.85, 0, Math.sin(i * 1.047) * 0.85],
                      }),
                    ),
                  ),
                  { c: '#ff9ccb' },
                )
              : k == 2
                ? part(
                    merge([
                      ...range(7).map((i) =>
                        part(cyl(0.55, 0.55, 0.12, 20), { c: '#fff', p: [Math.cos(i * 0.9) * 0.8, 0, Math.sin(i * 0.9) * 0.8] }),
                      ),
                      part(cyl(0.9, 0.9, 0.12, 24), { c: '#fff' }),
                    ]),
                    { c: '#fff6ea' },
                  )
                : part(
                    merge([
                      part(cyl(0.72, 0.72, 0.12, 24), { c: '#f66', p: [-0.55, 0, 0.3] }),
                      part(cyl(0.72, 0.72, 0.12, 24), { c: '#f66', p: [0.55, 0, 0.3] }),
                      part(new T.ConeGeometry(1.2, 1.6, 3).rotateX(Math.PI / 2).scale(1, 0.08, 1), {
                        c: '#f66',
                        p: [0, 0, -0.5],
                        r: [0, 0, 0],
                      }),
                    ]),
                    { c: '#ff8fa8' },
                  ),
        ]);
      m.position.copy(l).y += 0.1;
      m.rotation.y = P.yaw;
      awAdd(m);
      awNote(AWC[n % 8], 0.07, 0.2);
    });
    awSay('歩くと、ぺったん ぺったん。大きな スタンプ！');
  },
  'gaia oro'() {
    if (!awIsle() && !dimOf(P.pos.x)) return awNoLand;
    aw.L = 16;
    const O = P.pos.clone();
    ORO.forEach((o, i) => {
      const a = (i / 8) * TAU;
      range(14).forEach((j) =>
        awIn(0.2 + j * 0.13, () => {
          const d = 3 + j * 3,
            x = O.x + Math.sin(a) * d,
            z = O.z + Math.cos(a) * d,
            y = awY(x, z),
            m = awMesh('hump' + i, () => [part(sph(1.3, 18, 10), { c: o.c, t: '#ffffff', s: [1.1, 0.7, 1.1] })]);
          m.position.set(x, y, z);
          awAdd(m, {
            L: 1.3 + j * 0.05,
            pop: 0,
            f: (m, t) => m.scale.setScalar(Math.max(0.001, Math.sin(clamp(t / 1.3) * Math.PI))),
          });
          if (j % 4 == 0) awPuff(V3(x, y + 0.6, z), 8, o.p, { s: 3, vy: 5, g: 9 });
          if (height(x, z) > 0.2 && j % 2) elFlower(x, z, y, 1.2, o.c);
        }),
      );
      awIn(i * 0.1, () => awNote(AWC[i], 0.12, 0.5));
    });
    awSay('8色の 波が、地面を はしる！');
  },
  'gaia rai'() {
    if (awWet()) return awNoLand;
    aw.L = 40;
    const L = awSpots(3, 6, 14, 5),
      k = (S.make && ['garasu', 'koori', 'houseki']) || ['pearl', 'pearl', 'pearl'];
    L.forEach((q, i) =>
      awIn(0.4 + i * 0.5, () => {
        dnBolt(V3(q.x, q.y + 28, q.z), q, 0.4, 0.25);
        Snd.note(70, 0, 0.7, 0.18, 'triangle', 34);
        awGrow(awCrystal(['#8fd8ff', '#9fe8d0', '#d0a8ff'][i]), q, 0.5, 1.1);
        awIn(0.7, () =>
          range(i == 2 ? 1 : 3).forEach((j) =>
            awItem(k[i], V3(q.x, q.y + 2, q.z), { v: V3(Math.cos(j * 2 + i) * 4.5, 6, Math.sin(j * 2 + i) * 4.5), wait: 0.7 }),
          ),
        );
      }),
    );
  },
  'gaia cla'() {
    if (awWet()) return awNoLand;
    aw.L = 90;
    const E = range(8).map((i) => {
      const e = awAdd(awRock(), { s: 1.25 });
      e.m.position.copy(awAt(7 + (i % 2) * 4.5, (i - 3.5) * 4));
      e.st = 0;
      return e;
    });
    const B = awAt(20);
    awAdd(awDisc('#ffe27a', 3, 0.5)).m.position.copy(B).y += 0.12;
    let h = null,
      n = 0;
    awEach((dt) => {
      aw.txt = h
        ? '光る丸の 上へ はこぼう'
        : n < 8
          ? `岩に さわって もつ　つんだ数 ${n}`
          : '8だん かんせい！ てっぺんへ のぼろう';
      if (!h) for (const e of E) if (!e.st && awNear(e.m.position, 3)) return (e.st = 1), (h = e), void Snd.play('dbl');
      if (!h) return;
      h.m.position.lerp(V3(P.pos.x, P.pos.y + 4.6, P.pos.z), Math.min(1, dt * 9));
      if (hyp(P.pos.x - B.x, P.pos.z - B.z) > 5.5) return;
      // らせん階段のように つむ
      const a = n * 0.95,
        q = V3(B.x + Math.sin(a) * 2.5, B.y + n * 1.75, B.z + Math.cos(a) * 2.5);
      h.st = 2;
      h.m.position.copy(q);
      awPlat({ x: q.x, z: q.z, y: q.y + 2.5, r: 2 });
      awPuff(q, 20, dirtC(), { s: 4 });
      awNote(AWC[n], 0.16, 0.3);
      Snd.note(120, 0, 0.2, 0.16, 'triangle', 60);
      h = null;
      if (++n == 8) awGive('pearl', 8), Snd.play('win');
    });
  },
  'gaia mok'() {
    if (!awIsle() || awWet()) return awNoLand;
    aw.L = 180;
    awWx(2);
    const q = awAt(9);
    let lo = 99;
    for (let i = 0; i < 12; i++) lo = Math.min(lo, height(q.x + Math.cos(i * 0.52) * 5, q.z + Math.sin(i * 0.52) * 5));
    const y = Math.max(q.y, lo) + 0.28,
      w = new T.Mesh(
        new T.CircleGeometry(5, 48).rotateX(-Math.PI / 2),
        new T.MeshStandardMaterial({ color: '#4fb8e0', transparent: true, opacity: 0.85, roughness: 0.1 }),
      ),
      r = awMesh('pondrim', () =>
        range(20).map((i) =>
          part(sph(0.62, 12, 8), {
            c: i % 3 ? '#8a7a68' : '#7fbf5a',
            t: '#cfc4b0',
            p: [Math.cos(i * 0.314) * 5.1, -0.1, Math.sin(i * 0.314) * 5.1],
            s: [1.1, 0.8, 1.1],
          }),
        ),
      );
    r.add(w);
    w.position.y = 0.05;
    r.position.set(q.x, y, q.z);
    awAdd(r, { f: (m, t, dt, k) => m.scale.setScalar(Math.max(0.001, k * sstep(1, 4, t))) });
    awDance(
      ['kamo', 'kamo'].filter((k) => CRIT[k]).map((k) => awCrit(k, 1.3)),
      2.4,
      { at: q, out: 1, hop: 0.05, v: 0.3, y: () => y },
    );
    ['genji', 'kawasemi'].forEach((k, i) => CRIT[k] && awDance([awCrit(k, 1.5)], 6 + i, { at: q, v: 0.3 + i * 0.1 }));
    range(8).forEach((i) =>
      awIn(4 + i * 0.4, () => awFlowers(V3(q.x + Math.cos(i * 0.785) * 7, 0, q.z + Math.sin(i * 0.785) * 7), 1.6, 4)),
    );
    awSay('雨が たまって、小さな 池が できた');
  },
  'gaia mir'() {
    if (awWet()) return awNoLand;
    aw.L = 60;
    const g = new T.Group(),
      O = P.pos.clone(),
      R = 30,
      dome = new T.Mesh(sph(R, 32, 20), new T.MeshBasicMaterial({ color: '#141a44', side: T.BackSide, fog: false })),
      fl = new T.Mesh(
        new T.CircleGeometry(R, 60).rotateX(-Math.PI / 2),
        new T.MeshStandardMaterial({ color: '#2a4a9a', roughness: 0.05, metalness: 0.5, envMap: denEnv(), envMapIntensity: 0.3 }),
      ),
      st = awGeo('dst', () => [part(star(0.35, 0.08), { c: '#fff' })]);
    fl.position.y = 0.02;
    g.add(dome, fl);
    range(60).forEach((i) => {
      const a = i * 2.4,
        h = 0.15 + (i / 60) * 0.8,
        q = V3(Math.cos(a) * Math.cos(h * 1.5), Math.sin(h * 1.5), Math.sin(a) * Math.cos(h * 1.5)).multiplyScalar(R - 1.5);
      for (const s of [1, -1]) {
        const m = new T.Mesh(
          st,
          new T.MeshBasicMaterial({
            color: i % 3 ? '#fff6d0' : '#a8d8ff',
            fog: false,
            transparent: s < 0,
            opacity: s < 0 ? 0.35 : 1,
          }),
        );
        m.position.set(q.x, s > 0 ? q.y : 0.06, q.z);
        if (s < 0) m.rotation.x = -Math.PI / 2;
        else m.lookAt(0, 0, 0);
        g.add(m);
      }
    });
    g.position.copy(O).y += 0;
    // 空の 上に つくる（地面と ぶつからない 高さ）
    const Y = 240;
    g.position.y = Y;
    awPlat({ x: O.x, z: O.z, y: Y + 0.02, r: R });
    fade(1);
    awIn(0.7, () => {
      awAdd(g, { pop: 0 });
      P.pos.set(O.x, Y + 0.1, O.z);
      P.vel.set(0, 0, 0);
      if (awP) (awP.x = O.x), (awP.y = Y), (awP.z = O.z);
      awLight(V3(O.x, Y + 12, O.z), '#a8c8ff', 400, 60);
    });
    awIn(1.2, () => (fade(0), awSay('地の底に、星の うつる 湖が ひろがっていた')));
    awEach(() => {
      if (aw.t < 0.8) return;
      const d = hyp(P.pos.x - O.x, P.pos.z - O.z);
      if (d > R - 3) (P.pos.x = O.x + ((P.pos.x - O.x) * (R - 3)) / d), (P.pos.z = O.z + ((P.pos.z - O.z) * (R - 3)) / d);
      if (P.pos.y < Y) P.pos.y = Y + 0.05;
      aw.txt = `地底の かがみ湖　のこり ${Math.ceil(aw.L - aw.t)}`;
    });
    awEnd(() => {
      P.pos.copy(O).y += 0.3;
      P.vel.set(0, 0, 0);
      if (awP) (awP.x = O.x), (awP.y = O.y), (awP.z = O.z);
      fade(0);
    });
  },
  'gaia elm'() {
    if (!awIsle() || awWet()) return awNoLand;
    aw.L = 300;
    const s = season(),
      c = [
        ['#ffb3d2', '#fff0f6'],
        ['#4f9a44', '#a8dc6a'],
        ['#e0702e', '#ffc85a'],
        ['#dfeaf6', '#ffffff'],
      ][s],
      c2 = [
        ['#8fce6a', '#dff5b0'],
        ['#6fb84a', '#d8f09a'],
        ['#c9482e', '#ff9a4a'],
        ['#c4d8ea', '#ffffff'],
      ][s];
    awSpots(30, 6, 34, 4.6, (x, z) => height(x, z) > 0.6 && slopeAt(x, z) < 0.6 && yFree(x, z, 1.5)).forEach((q, i) =>
      awIn(i * 0.1, () => awGrow(awTree(...(i % 3 ? c : c2)), q, 1.2, awR(0.9, 1.7))),
    );
    awArp([0, 4, 7, 12, 16]);
    awSay('ざわざわざわ……。あっというまに 森に なった！');
  },
  'gaia kan'() {
    if (awWet()) return awNoLand;
    aw.L = 50;
    const E = range(6).map((i) => {
      const e = awAdd(awDrum(AWRB[i]));
      e.m.position.copy(awAt(9 + Math.cos(i * 1.047) * 6, Math.sin(i * 1.047) * 6));
      e.h = 1.06;
      return e;
    });
    awPads(
      E,
      15,
      (i, e) => {
        Snd.note([98, 123, 147, 165, 196, 220][i], 0, 0.35, 0.24, 'sine', [60, 75, 90, 100, 120, 134][i]);
        awNote([0, 4, 7, 9, 12, 16][i] + 12, 0.1);
        e.s = 0.85;
        awIn(0.15, () => (e.s = 1));
      },
      1.9,
    );
    awUp(14);
    awSay('太鼓から 太鼓へ、とびうつろう！');
  },
  'gaia oji'() {
    aw.L = 120;
    const O = awAt(20),
      w = height(O.x, O.z) < 0 ? -0.4 : O.y,
      a = awTwin('oji', 6),
      b = awTwin('gaia', 5),
      A = awAt(16, 9),
      B = awAt(16, -9);
    const ya = Math.max(w, height(A.x, A.z) < 0 ? -0.4 : A.y),
      yb = Math.max(w, height(B.x, B.z) < 0 ? -1.4 : B.y);
    a.position.set(A.x, ya, A.z);
    b.position.set(B.x, yb, B.z);
    a.rotation.y = b.rotation.y = aw.yaw;
    awAdd(a);
    awAdd(b);
    awPlat({ x: A.x, z: A.z, y: ya + 4.2, r: 5 });
    awPlat({ x: B.x, z: B.z, y: yb + 5.1, r: 3.6 });
    awIn(1, () => {
      awRoad(
        range(9).map((i) => {
          const k = i / 8,
            q = A.clone().lerp(B, k);
          return V3(q.x, lerp(ya + 4.25, yb + 5.15, k) + Math.sin(k * Math.PI) * 1.4, q.z);
        }),
        1.5,
        '#c98f56|#e2b47c|#c98f56',
      );
      awSay('「おとなりさんじゃな」 2つの せなかに、橋が かかった');
    });
    awDash(0, 20, 0.1);
    awUp(20);
    aw.txt = 'せなかの 島へ のぼってみよう';
  },
  'gaia par'() {
    if (awWet()) return awNoLand;
    aw.L = 90;
    const q = awAt(8),
      r = awMesh('onsen', () =>
        range(22).map((i) =>
          part(new T.DodecahedronGeometry(0.72 + (i % 3) * 0.12, 1), {
            c: '#8f949c',
            t: '#d5d9de',
            p: [Math.cos(i * 0.2856) * 5, 0.1, Math.sin(i * 0.2856) * 5],
            s: [1, 0.7, 1],
          }),
        ),
      ),
      w = new T.Mesh(
        new T.CircleGeometry(4.9, 44).rotateX(-Math.PI / 2),
        new T.MeshStandardMaterial({ color: '#a8e8e0', transparent: true, opacity: 0.9, roughness: 0.2 }),
      );
    w.position.y = 0.32;
    r.add(w);
    awGrow(r, q, 1.2);
    awEach(
      (dt) =>
        void (
          Math.random() < dt * 14 &&
          awPuff(V3(q.x + awR(-4, 4), q.y + 0.6, q.z + awR(-4, 4)), 1, ['#fff', '#fff6f0'], {
            s: 0.3,
            vy: 1.8,
            g: -0.2,
            l: 2.4,
            sz: 0.9,
          })
        ),
    );
    range(6).forEach((i) => {
      const m = npBub(1);
      awAdd(m, {
        s: 0.35 + (i % 3) * 0.15,
        f: (m, t) =>
          m.position.set(q.x + Math.cos(i * 1.05) * 3, q.y + 0.6 + ((t * 0.5 + i * 0.6) % 3.4), q.z + Math.sin(i * 1.05) * 3),
      });
    });
    ['capy', 'capy', 'tanuki', 'kamo']
      .filter((k) => CRIT[k])
      .forEach((k, i) =>
        awIn(2 + i * 2, () => {
          const m = awCrit(k, 1.6),
            a = i * 1.57 + 0.5;
          awAdd(m, {
            f: (m, t) => {
              const d = lerp(13, 2.9, sstep(0, 3.5, t));
              m.position.set(
                q.x + Math.cos(a) * d,
                d > 5
                  ? awY(q.x + Math.cos(a) * d, q.z + Math.sin(a) * d) + Math.abs(Math.sin(t * 8)) * 0.15
                  : q.y + 0.05 + Math.sin(t * 1.4 + i) * 0.05,
                q.z + Math.sin(a) * d,
              );
              m.rotation.y = Math.atan2(q.x - m.position.x, q.z - m.position.z);
            },
          });
          awSay(i == 3 ? 'いい ゆだな～' : 'おきゃくさんが きた！');
        }),
      );
    P.fx.warm = Math.max(P.fx.warm || 0, 90);
  },
  // ==== ウロボロス ====
  'toki yume'() {
    if (!Album.list.length) return 'アルバムに 写真が あると つかえるよ。写真を とってみよう';
    aw.L = 60;
    const L = [...Album.list].sort(() => Math.random() - 0.5).slice(0, 6);
    L.forEach((o, i) =>
      awIn(i * 1.2, () =>
        new T.TextureLoader().load(Album.url(o), (x) => {
          if (!aw || aw.k != 'toki yume') return;
          x.colorSpace = T.SRGBColorSpace;
          const r = x.image.width / x.image.height,
            g = new T.Group(),
            f = new T.Mesh(box(3 * r + 0.3, 3.3, 0.1), M_('#fffdf6', { e: 0.2 })),
            p = new T.Mesh(new T.PlaneGeometry(3 * r, 3), new T.MeshBasicMaterial({ map: x, toneMapped: false }));
          p.position.z = 0.07;
          g.add(f, p);
          const a = Cam.yaw + Math.PI + (i - (L.length - 1) / 2) * 0.5,
            c = aw.o;
          awAdd(g, {
            s: 1,
            f: (m, t) => (
              m.position.set(c.x + Math.sin(a) * 15, c.y + 5 + (i % 2) * 2.4 + Math.sin(t + i) * 0.4, c.z + Math.cos(a) * 15),
              m.lookAt(cam.position)
            ),
          });
          awNote(AWC[i] + 12, 0.1, 0.8, 'sine');
        }),
      ),
    );
    awSay('思い出が、空に うかんでいく……');
  },
  'toki oro'() {
    aw.L = 62;
    const E = [
      ['炎の 時代', '#ff8a5a', '#a83a4a'],
      ['海の 時代', '#5fc0e8', '#2a5ab0'],
      ['氷の 時代', '#dff4ff', '#8fc4f0'],
      ['風の 時代', '#c8f0a0', '#7fc8a0'],
      ['雷の 時代', '#8a80c0', '#3a3470'],
      ['花の 時代', '#ffc4dc', '#f090c0'],
      ['剣の 時代', '#d8dce8', '#8a94b8'],
      ['月の 時代', '#8a7ad0', '#241a5a'],
    ];
    let j = -1;
    awEach((dt) => {
      const i = Math.min(7, Math.floor(aw.t / 7.6));
      if (i != j)
        (j = i), awSay(E[i][0]), awNote(AWC[i], 0.14, 1.2, 'sine'), awHana(V3(P.pos.x, P.pos.y + 14, P.pos.z), E[i][1], 40);
      const k = 0.8 * clamp(aw.t) * clamp(aw.L - aw.t);
      U.hor.value.lerp(C(E[i][1]), k);
      U.zen.value.lerp(C(E[i][2]), k);
      scene.fog.color.copy(U.hor.value);
      if (Math.random() < dt * 30)
        awPuff(V3(P.pos.x + awR(-14, 14), P.pos.y + 9, P.pos.z + awR(-14, 14)), 1, ORO[i].p, {
          s: 1,
          vy: -0.5,
          g: 1.2,
          l: 4,
          sz: 0.34,
        });
    });
  },
  'toki rai'() {
    aw.L = 60;
    const L = range(14).map((i) =>
      awAt(5 + (i % 2) * 3.4 + i * 1.6, (i % 2 ? 1 : -1) * (1.6 + (i % 3)), 0).setY(P.pos.y + 1.6 + i * 2.5),
    );
    dnBolt(L[13].clone().setY(L[13].y + 14), L[0], 0.5, 0.3);
    L.forEach((q, i) => {
      const m = new T.Group(),
        d = awAdd(new T.Mesh(cyl(1.7, 1.4, 0.24, 6), M_('#ffcf3a', { e: 0.15 }))).m;
      d.position.copy(q).y -= 0.12;
      d.rotation.y = i;
      awPlat({ x: q.x, z: q.z, y: q.y, r: 1.9 });
      if (!i) return;
      const a = L[i - 1],
        b = new T.Mesh(
          merge(limb(a.toArray(), q.toArray(), 0.2, 0.17, '#fff9d0')),
          new T.MeshBasicMaterial({ color: '#ffe25a', fog: false }),
        );
      awAdd(b, { pop: 0 });
    });
    awNote(24, 0.12, 1, 'sine');
    awSay('空で 止まった いなずま。枝を つたって のぼろう');
  },
  'toki cla'() {
    aw.L = 30;
    const m = awTwin('cla', 2.6),
      tr = [];
    awAdd(m);
    let n = 0;
    awSpots(16, 5, 24, 3.4, awAny).forEach((q, i) => awItem(awK(0.55), q.setY(q.y + 0.6)));
    awEach((dt, t) => {
      tr.unshift(P.pos.clone());
      if (tr.length > 240) tr.pop();
      // いちばん近い ものへ、自分で とりに行く
      const q = aw.M.filter((e) => e.k && e.t > 0.8).sort(
          (a, b) => m.position.distanceTo(a.m.position) - m.position.distanceTo(b.m.position),
        )[0],
        g = q ? q.m.position : tr[tr.length - 1],
        v = V3(g.x - m.position.x, 0, g.z - m.position.z);
      if (!m.ok) (m.ok = 1), m.position.copy(awAt(-3, 4));
      if (v.length() > 1) m.position.addScaledVector(v.normalize(), dt * 9), (m.rotation.y = Math.atan2(v.x, v.z));
      m.position.y = awY(m.position.x, m.position.z) + Math.abs(Math.sin(t * 7)) * 0.2;
      if (q && hyp(q.m.position.x - m.position.x, q.m.position.z - m.position.z) < 1.8)
        awDel(q), awGive(q.k), Snd.play('pearl'), n++;
      aw.txt = `もう一人の クララが とった数 ${n}`;
    });
    awSay('すこし前の クララが あらわれた！ ふたりで 16こ');
  },
  'toki mok'() {
    aw.L = 40;
    awWx(1);
    awMod({ j: Math.max(1.4, P.mt.d.j) });
    awEach((dt) => {
      for (let i = 0; i < 3; i++)
        awPuff(V3(P.pos.x + awR(-13, 13), awY(P.pos.x, P.pos.z) + awR(0, 6), P.pos.z + awR(-13, 13)), 1, ['#8fc4ff', '#dff0ff'], {
          s: 0.1,
          vy: 11,
          g: -2,
          l: 1.5,
          sz: 0.22,
        });
      if (!P.ground && !P.swim && P.pos.y < awY(P.pos.x, P.pos.z) + 34) P.vel.y = lerp(P.vel.y, 8, 1 - Math.exp(-dt * 2.4));
    });
    awUp(12);
    awSay('雨が 空へ のぼっていく。とぶと、いっしょに うかぶよ');
  },
  'toki mir'() {
    aw.L = 120;
    const m = awMirror(1.5);
    m.position.copy(awAt(7));
    m.rotation.y = aw.yaw + Math.PI;
    awAdd(m, { L: 6 });
    awIn(1.5, () => {
      const g = awUpa(0, 'pink');
      for (const s in SLOTS) if (s != 'skin' && g.userData.h.eq[s]) g.userData.h.equip(s, null);
      let v = 0;
      awFollow([g], { first: 4, f: (m, i, dt) => ((v = lerp(v, hyp(P.vel.x, P.vel.z) > 1 ? 1 : 0, 0.1)), awUpaStep(m, dt, v)) });
      g.position.copy(m.position);
      awPuff(m.position, 40, ['#e6dcff', '#fff'], { s: 5 });
      awSay('「あれ？ ぼくが もうひとり？」 旅に 出たばかりの ころの 自分だ');
    });
  },
  'toki elm'() {
    if (!awIsle() || awWet()) return awNoLand;
    aw.L = 150;
    const q = awAt(0),
      H = 110,
      m = awMesh('mill', ({ tb, bb }) => [
        tb(
          [
            [0, 0, 0],
            [0.5, 25, 0.3],
            [-0.4, 55, -0.3],
            [0.3, 85, 0.2],
            [0, 106, 0],
          ],
          [4, 3, 2.5, 2, 1.4],
          '#8a5f40',
          '#c9a070',
          18,
          30,
        ),
        ...range(7).map((i) =>
          tb(
            [
              [0, 24 + i * 11, 0],
              [Math.cos(i * 2.2) * 5, 27 + i * 11, Math.sin(i * 2.2) * 5],
              [Math.cos(i * 2.2) * 10, 29 + i * 11, Math.sin(i * 2.2) * 10],
            ],
            [0.9, 0.6, 0.4],
            '#8a5f40',
            '#b98a60',
          ),
        ),
        ...range(7).map((i) =>
          bb(
            [
              [Math.cos(i * 2.2) * 11, 30 + i * 11, Math.sin(i * 2.2) * 11, 3.4],
              [Math.cos(i * 2.2) * 13.5, 29 + i * 11, Math.sin(i * 2.2) * 13.5, 2.4],
            ],
            ELS[i % 4][1],
            '#ffffff',
            { k: 0.5, a: 24, b: 16 },
          ),
        ),
      ]),
      c = awMesh('millc', ({ bb }) => [
        bb(
          [
            [0, 0, 0, 8],
            [7, -1, 2, 5.4],
            [-7, -1, -2, 5.6],
            [2, -1, -7, 5.4],
            [-2, -1, 7, 5.5],
          ],
          '#4f9a44',
          '#c4f08a',
          { k: 1, a: 40, b: 26 },
        ),
      ]);
    awAdd(m, {
      pop: 0,
      f: (m, t) =>
        m.scale.set(Math.max(0.02, sstep(0, 20, t)), Math.max(0.01, sstep(0, 30, t) * 1), Math.max(0.02, sstep(0, 20, t))),
    });
    awAdd(c, { pop: 0 });
    m.position.copy(q);
    const p = awPlat({ x: q.x, z: q.z, y: q.y + 0.4, r: 6.5 });
    awEach((dt, t) => {
      const k = sstep(0, 30, aw.t),
        y = q.y + 0.6 + k * H,
        on = Math.abs(P.pos.y - p.y) < 1.3 && hyp(P.pos.x - q.x, P.pos.z - q.z) < 6.5;
      if (on && y > p.y) P.pos.y = y;
      p.y = y;
      c.position.set(q.x, y - 7.4, q.z);
      c.scale.setScalar(0.1 + k * 0.9);
      aw.txt = k < 1 ? `${Math.round(k * 1000)}年` : '';
      if (k < 1 && Math.random() < dt * 12)
        awPuff(V3(q.x + awR(-6, 6), y, q.z + awR(-6, 6)), 2, ELS[Math.floor(aw.t / 2) % 4][2], { s: 2, vy: 1 });
      if (k < 1 && Math.floor(aw.t / 1.5) != Math.floor((aw.t - dt) / 1.5))
        awNote(AWC[Math.floor(aw.t / 1.5) % 12], 0.1, 0.8, 'sine');
      if (k == 1 && !aw.z)
        (aw.z = 1), awSay('千年の 世界樹が、雲を つきぬけた！'), Snd.play('win'), awHana(V3(q.x, y + 16, q.z), '#a5e887');
    });
    awSay('上に のったまま 待とう。めが のびていくよ');
  },
  'toki kan'() {
    aw.L = 45;
    const M = ['mmogu', 'mdodo', 'mammo', 'kiba'].filter((k) => CRIT[k]).slice(0, 3),
      L = (M.length == 3 ? M : ['tanuki', 'kitsune', 'capy']).map((k) => awCrit(k, 1.9));
    awDance(L, 4.6, { at: awAt(8), v: 0.3, hop: 0.5 });
    const s = '0 . 4 7 9 . 7 4 5 . 9 12 11 . 7 . 9 . 7 5 4 . 2 . 4 5 4 2 0 . . .'.split(' ');
    let n = 0,
      w = 0.8;
    awEach((dt) => {
      if ((w -= dt) > 0) return;
      w = 0.3;
      const k = s[n % 32];
      if (k != '.') awNote(+k + 12, 0.11, 0.5, 'sine'), awNote(+k + 7, 0.04, 0.5, 'triangle');
      if (n % 4 == 0) awNote([0, 5, 7, 0][(n >> 3) % 4] - 12, 0.1, 1);
      if (n % 4 == 0) awPuff(awAt(8, awR(-4, 4), 2.6), 3, ['#ffe0a0', '#fff'], { s: 0.8, vy: 2, g: 0, l: 2 });
      n++;
    });
    awTint('#ffd9a8', 0.35);
    awSay('千年まえの みんなが、なつかしい 歌を うたっている');
  },
  'toki oji'() {
    aw.L = 120;
    const m = awTwin('oji', 1.5);
    awDrive(m, {
      sp: 30,
      top: 0.95,
      turn: 5,
      jump: 17,
      ky: 16,
      ok: (x, z) => slopeAt(x, z) < 1.4 || height(x, z) < 0,
      y: (x, z, t) => awY(x, z) + Math.abs(Math.sin(t * 12)) * 0.25,
      f: (m, v) => v > 8 && Math.random() < 0.4 && awPuff(m.position, 2, awWet() ? ['#fff', '#bdf3ff'] : dirtC(), { s: 2 }),
    });
    awSay('「わーい！ からだが かるいぞー！」 子ガメの オジジだ');
  },
  'toki par'() {
    aw.L = 60;
    const K_ = Object.keys(NPCS).filter((k) => NPCS[k].idle?.length && !NPCS[k].show),
      L = range(7).map(() => K_[(Math.random() * K_.length) | 0]);
    awSpots(7, 6, 18, 5, awAny).forEach((q, i) => {
      const m = npBub(1, i % 2),
        e = awAdd(m, { s: 1.1 });
      m.add(new T.Mesh(sph(0.3, 14, 10), dnGlow('#ffe6b8', 0.6)));
      awEach((dt, t) => {
        m.position.set(q.x, q.y + 1.7 + Math.sin(t + i) * 0.3, q.z);
        if (e.t < 0.8 || !awNear(m.position, 2.6)) return;
        awDel(e);
        const n = NPCS[L[i]],
          s = n.idle[(Math.random() * n.idle.length) | 0];
        toast(`${n.n.replace(/（.*/, '')}「${s}」`);
        awPuff(m.position, 20, ['#fff', '#ffe6b8', '#cfe9ff'], { s: 4 });
        awNote(AWC[i] + 12, 0.14, 1, 'sine');
        return false;
      });
    });
    awSay('泡に ふれると、だれかの ことばが きこえる');
  },
  // ==== ユメル ====
  'yume oro'() {
    if (!awIsle() || awWet()) return awNoIsle;
    aw.L = 40;
    const Q = awAt(10),
      K_ = [
        ['花', '#ff9ccb', () => awBloom('#ff9ccb', 1.5)],
        [
          '気球',
          '#7fd8f0',
          () =>
            awMesh('ymb', () => [
              part(sph(1.6, 24, 16), { c: '#7fd8f0', t: '#fff', p: [0, 5, 0] }),
              part(box(1, 0.8, 1), { c: '#c98f56', p: [0, 2.2, 0] }),
            ]),
        ],
        [
          'ケーキ',
          '#ffd0a0',
          () =>
            awMesh('cake', () => [
              part(cyl(1.9, 1.9, 1, 30), { c: '#f2c088', t: '#fff4e0', p: [0, 0.5, 0] }),
              part(cyl(1.3, 1.3, 0.9, 30), { c: '#ffc4d6', t: '#fff', p: [0, 1.4, 0] }),
              part(sph(0.36, 14, 10), { c: '#f0405a', p: [0, 2.1, 0] }),
            ]),
        ],
        ['星', '#ffe27a', () => awStar('#ffe27a', 2.2)],
        [
          'つみき',
          '#8fa8ff',
          () =>
            awMesh('blk', () => [
              part(box(1.5, 1.5, 1.5), { c: '#ff8f7a', p: [0, 0.75, 0] }),
              part(box(1.3, 1.3, 1.3), { c: '#7fb8ff', p: [0.1, 2.1, 0], r: [0, 0.5, 0] }),
              part(cone(0.95, 1.3, 4), { c: '#ffe06b', p: [0, 3.4, 0] }),
            ]),
        ],
        ['ひつじ', '#fff6ea', () => awLamb(2)],
        ['水晶', '#c9a0ff', () => awCrystal('#c9a0ff')],
        ['雲', '#ffffff', () => awCloudM(1.5)],
      ],
      i = (S.aw.yo = ((S.aw.yo ?? -1) + 1) % 8),
      [n, c, f] = K_[i];
    awAdd(awDisc(c, 15, 0.35)).m.position.copy(Q).y += 0.14;
    range(12).forEach((j) =>
      awIn(0.4 + j * 0.12, () => {
        const a = j * 2.4,
          r = Math.sqrt((j + 0.6) / 12) * 13,
          x = Q.x + Math.cos(a) * r,
          z = Q.z + Math.sin(a) * r,
          m = f();
        awGrow(m, V3(x, awY(x, z) + (n == '星' ? 2.5 : n == '雲' ? 3 : 0), z), 0.9, (m.userData.s || 1) * 0.9);
      }),
    );
    awIn(2.5, () =>
      range(6).forEach((j) =>
        awItem(awK(0.6), Q.clone().setY(Q.y + 2), { v: V3(Math.cos(j) * 5, 8, Math.sin(j) * 5), wait: 0.7 }),
      ),
    );
    awSay(`「${n}の 夢」が ひらいた！ つぎは ちがう首の 夢`);
  },
  'yume rai'() {
    if (awWet()) return awNoLand;
    aw.L = 60;
    const g = new T.Group(),
      tr = awMesh('train', () => [
        part(box(2, 1.1, 3.6), { c: '#e8604a', t: '#ff9a7a', p: [0, 1, 0] }),
        part(cyl(0.7, 0.7, 1.9, 22), { c: '#4a8ae8', t: '#9cc4ff', p: [0, 1.7, 0.8], r: [Math.PI / 2, 0, 0] }),
        part(cyl(0.24, 0.34, 0.9, 14), { c: '#ffcf4d', p: [0, 2.7, 1.2] }),
        ...[-1, 1].flatMap((s) =>
          [-1.1, 0, 1.1].map((z) =>
            part(cyl(0.44, 0.44, 0.24, 20), { c: '#5a4a6a', p: [s * 1.02, 0.44, z], r: [0, 0, Math.PI / 2] }),
          ),
        ),
      ]);
    g.add(tr);
    let l = P.pos.clone(),
      n = 0;
    awDrive(g, {
      sp: 19,
      auto: 1,
      top: 1.6,
      turn: 1.7,
      ky: 12,
      jump: 15,
      ok: (x, z) => height(x, z) > 0.1,
      y: (x, z) => awY(x, z),
      f: (m, v, dt, t, yaw) => {
        if (Math.random() < dt * 6)
          awPuff(
            V3(m.position.x + Math.sin(yaw) * 1.3, m.position.y + 3.6, m.position.z + Math.cos(yaw) * 1.3),
            2,
            ['#fff', '#ffe6f0'],
            { s: 0.6, vy: 2, g: -0.4, l: 1.6, sz: 0.6 },
          );
        if (hyp(l.x - m.position.x, l.z - m.position.z) < 1.7) return;
        const q = m.position.clone(),
          r = awMesh('rail', () => [
            part(box(2.7, 0.14, 0.5), { c: '#c98f56', p: [0, 0.07, 0] }),
            ...[-1, 1].map((s) => part(box(0.18, 0.2, 1.9), { c: '#ffcf4d', t: '#fff0b0', p: [s, 0.2, 0] })),
          ]);
        r.position.copy(q);
        r.rotation.y = Math.atan2(q.x - l.x, q.z - l.z);
        awAdd(r, { L: 9 });
        l = q;
        if (++n % 6 == 0) awNote(AWC[(n / 6) % 8], 0.07, 0.15);
      },
    });
    Snd.note(900, 0, 0.6, 0.12, 'triangle', 880);
    awSay('ぽっぽー！ 走った所が 線路に なる');
  },
  'yume cla'() {
    if (awWet()) return awNoLand;
    aw.L = 45;
    const O = awAt(12),
      K_ = ['tanuki', 'kitsune', 'capy', 'fennec', 'okojo'].filter((k) => CRIT[k]),
      E = range(7).map((i) => {
        const e = awAdd(awCrit(K_[i % K_.length], 1.7));
        e.m.position.set(O.x + Math.cos(i * 0.9) * (i ? 4 : 0), O.y, O.z + Math.sin(i * 0.9) * (i ? 4 : 0));
        e.m.rotation.y = i;
        return e;
      }),
      c = awMesh('claw', ({ tb }) => [
        part(cyl(0.16, 0.16, 20, 10), { c: '#c8ccd8', p: [0, 11, 0] }),
        part(sph(0.8, 20, 14), { c: '#e4566f', t: '#ffb3a6', p: [0, 1.2, 0] }),
        ...range(4).map((i) =>
          tb(
            [
              [0, 1, 0],
              [Math.cos(i * 1.57) * 1.3, 0.3, Math.sin(i * 1.57) * 1.3],
              [Math.cos(i * 1.57) * 0.9, -0.9, Math.sin(i * 1.57) * 0.9],
            ],
            [0.28, 0.22, 0.12],
            '#e4566f',
            '#ffb3a6',
          ),
        ),
      ]);
    awAdd(c);
    let st = 0,
      k = 0,
      g = null;
    const at = V3();
    awEach((dt, t) => {
      if (st == 0) {
        at.set(O.x + Math.sin(t * 1.1) * 5, O.y + 8, O.z + Math.cos(t * 0.73) * 5);
        c.position.copy(at);
        aw.txt = 'ジャンプで クレーンを おろす';
        if (aw.t > 1 && In.jump > 0) (In.jump = 0), (st = 1), Snd.play('dbl');
      } else if (st == 1) {
        k = Math.min(1, k + dt);
        c.position.y = O.y + 8 - k * 7;
        if (k < 1) return;
        g = E.map((e) => [hyp(e.m.position.x - at.x, e.m.position.z - at.z), e]).sort((a, b) => a[0] - b[0])[0];
        g = g[0] < 1.9 ? g[1] : null;
        st = 2;
        aw.txt = '';
        g ? Snd.play('got') : Snd.play('no');
      } else {
        k -= dt * 0.7;
        c.position.y = O.y + 8 - Math.max(0, k) * 7;
        if (g) g.m.position.set(at.x, c.position.y - 1.6, at.z);
        if (k > 0) return;
        if (g) awGive('pearl', 8), Snd.play('win'), awSay('つれた！ しんじゅ +8'), (g.f = (m, t) => (m.rotation.y = t * 4));
        else awSay('おしい！ すりぬけた……');
        awIn(2.5, awStopAll);
        return false;
      }
    });
  },
  'yume mok'() {
    aw.L = 90;
    let n = 0;
    awSpots(7, 5, 20, 5, awAny).forEach((q, i) => {
      const m = awCloudM(0.9),
        c = M_(['#ffc4de', '#c4e0ff', '#e6ccff', '#fff0b8'][i % 4], { v: 1, e: 0.2, r: 1 });
      m.traverse((o) => o.isMesh && (o.material = c));
      const e = awAdd(m);
      awEach((dt, t) => {
        m.position.set(q.x, q.y + 1.6 + Math.sin(t + i) * 0.2, q.z);
        if (e.t < 0.6 || !awNear(m.position, 2.5)) return;
        awDel(e);
        n++;
        awSay('もぐもぐ……あまーい！');
        awNote(AWC[i] + 12, 0.14);
        awPuff(m.position, 22, ['#ffc4de', '#c4e0ff', '#fff'], { s: 3 });
        if (n == 1)
          awMod({ j: Math.max(2.8, P.mt.d.j * 1.6) }),
            awIn(60, () => awSay('ふわふわが おわった')),
            toast('からだが かるい！ 1分間 高く とべるよ');
        awGive('pearl', 1);
        return false;
      });
    });
    awSay('わたあめの 雲だ！');
  },
  'yume mir'() {
    aw.L = 60;
    const s = (S.aw.sz = S.aw.sz == 3 ? 0.34 : 3);
    awEach((dt) => {
      const k = hero.g.scale.x,
        e = aw.L - aw.t < 1 ? 1 : s;
      hero.g.scale.setScalar(lerp(k, e, Math.min(1, dt * 3)));
    });
    awEnd(() => hero.g.scale.setScalar(1));
    awPuff(hero.g.position, 50, ['#e6dcff', '#fff', '#ffd6ec'], { s: 5 });
    Snd.note(s > 1 ? 200 : 900, 0, 0.9, 0.14, 'triangle', s > 1 ? 90 : 1900);
    awSay(s > 1 ? 'うぱが どーんと 3ばいに！' : 'うぱが ちいさく なっちゃった！');
  },
  'yume elm'() {
    if (awWet()) return awNoLand;
    aw.L = 90;
    const q = awAt(7),
      m = awMesh('tea', ({ tb, bb }) => [
        tb(
          [
            [0, 0, 0],
            [0.2, 2, 0.1],
            [0, 4, 0],
          ],
          [0.5, 0.34, 0.24],
          '#8a5f40',
          '#b98a60',
        ),
        bb(
          [
            [0, 5.2, 0, 1.5],
            [1.3, 4.7, 0.4, 1],
            [-1.3, 4.8, -0.2, 1],
          ],
          '#7fc46a',
          '#d8f5b0',
          { k: 0.25 },
        ),
        ...range(5).flatMap((i) => {
          const x = Math.cos(i * 1.257) * 2,
            z = Math.sin(i * 1.257) * 2;
          return [
            part(new T.CylinderGeometry(0.5, 0.3, 0.55, 20), { c: AWRB[i], t: '#fff', p: [x, 3.2, z] }),
            part(cyl(0.44, 0.44, 0.04, 20), { c: '#c97a4a', p: [x, 3.48, z] }),
            part(tor(0.2, 0.06, 8, 16), {
              c: AWRB[i],
              p: [x + Math.cos(i * 1.257) * 0.52, 3.2, z + Math.sin(i * 1.257) * 0.52],
              r: [0, -i * 1.257, 0],
            }),
          ];
        }),
      ]);
    awGrow(m, q, 1.6);
    let ok = 0;
    awEach((dt, t) => {
      if (aw.t > 2 && Math.random() < dt * 4)
        awPuff(V3(q.x + awR(-2, 2), q.y + 3.9, q.z + awR(-2, 2)), 1, ['#fff'], { s: 0.2, vy: 1, g: -0.1, l: 1.8, sz: 0.5 });
      aw.txt = ok ? '' : 'カップの 花の 下へ';
      if (ok || aw.t < 2 || hyp(P.pos.x - q.x, P.pos.z - q.z) > 3.6) return;
      ok = 1;
      aw.txt = '';
      P.fx.speed = Math.max(P.fx.speed || 0, 60);
      Snd.play('got');
      awPuff(P.pos, 30, ['#c97a4a', '#fff', '#a5e887'], { s: 4 });
      toast('ごくごく……ぽかぽか！ 1分間 足が はやくなった');
      return false;
    });
  },
  'yume kan'() {
    if (awWet()) return awNoLand;
    aw.L = 50;
    const E = range(8).map((i) => {
      const a = (i - 3.5) * 0.3,
        q = V3(aw.o.x + Math.sin(aw.yaw + a) * 11, 0, aw.o.z + Math.cos(aw.yaw + a) * 11),
        e = awAdd(awLamb(1.15 + (7 - i) * 0.11));
      q.y = awY(q.x, q.z);
      e.m.position.copy(q);
      e.m.rotation.y = aw.yaw + a + Math.PI;
      let cd = 0;
      awEach((dt, t) => {
        cd -= dt;
        e.m.position.y = q.y + Math.max(0, cd) * 1.6;
        if (cd > 0 || e.t < 0.5 || !awNear(q, 2)) return;
        cd = 0.55;
        awNote(AWC[i] + 12, 0.17, 0.7, 'sine');
        awNote(AWC[i], 0.05, 0.5, 'triangle');
        awPuff(V3(q.x, q.y + 2.4, q.z), 8, [AWRB[i], '#fff'], { s: 1.5, vy: 3, g: 0, l: 1.2 });
      });
      return e;
    });
    [0, 2, 4, 5, 7, 9, 11, 12].forEach((k, i) =>
      awIn(1 + i * 0.25, () => (awNote(k + 12, 0.12, 0.4, 'sine'), (E[i].s *= 1.25), awIn(0.2, () => (E[i].s /= 1.25)))),
    );
    awSay('「めー♪」 ドから ドまで、8ひきの 合唱団。さわって ひこう');
  },
  'yume oji'() {
    if (!awWet()) return awNoSea;
    aw.L = 60;
    const g = new T.Group(),
      o = awTwin('oji', 4.6),
      r = awMesh('ring8', () =>
        range(12).map((i) =>
          part(tor(6.2, 1.1, 14, 8, TAU / 12), { c: i % 2 ? '#ffffff' : '#ff8fa8', r: [Math.PI / 2, 0, i * (TAU / 12)] }),
        ),
      );
    o.scale.setScalar(4.6);
    g.add(r, o);
    let a = 0;
    awDrive(g, {
      sp: 14,
      top: 3.5,
      turn: 1.6,
      ok: awSW.ok,
      y: (x, z, t) => 0.1 + Math.sin(t * 1.5) * 0.25,
      ry: () => (a += 0.018),
      f: (m, v, dt) =>
        Math.random() < dt * 8 &&
        awPuff(V3(m.position.x + awR(-7, 7), 0.3, m.position.z + awR(-7, 7)), 2, ['#fff', '#cdf4ff'], { s: 2, vy: 2, g: 6 }),
    });
    awSay('「ほほーっ！ 目が 回るのう！」');
  },
  'yume par'() {
    aw.L = 60;
    const M = [
        'hue-rotate(60deg) saturate(1.3)',
        'sepia(.55) saturate(1.5) hue-rotate(-25deg)',
        'hue-rotate(180deg)',
        'saturate(1.9) contrast(1.06)',
        'grayscale(.9) brightness(1.1)',
        'hue-rotate(290deg) saturate(1.3)',
      ],
      cv = document.querySelector('canvas'),
      o = cv.style.filter;
    let on = null;
    awEnd(() => ((cv.style.filter = o), (cv.style.transform = '')));
    awSpots(6, 6, 18, 7, awAny).forEach((q, i) => {
      const m = npBub(1, 1);
      awAdd(m, { s: 2.9 });
      awEach((dt, t) => {
        m.position.set(q.x, q.y + 2 + Math.sin(t + i) * 0.2, q.z);
        const d = hyp(q.x - P.pos.x, q.z - P.pos.z) < 2.9;
        if (d && on !== i)
          (on = i),
            (cv.style.filter = M[i]),
            (cv.style.transform = i == 2 ? 'scaleX(-1)' : ''),
            awNote(AWC[i] + 12, 0.14, 0.8, 'sine');
        if (!d && on === i) (on = null), (cv.style.filter = o), (cv.style.transform = '');
      });
    });
    awSay('泡の 中に 入ると、世界の 色が かわって見える');
  },
  // ==== オロチ ====
  'oro rai'() {
    aw.L = 34;
    const g = awAdd(awDrum('#8a5fd0')).m;
    g.position.copy(awAt(7));
    g.rotation.y = aw.yaw;
    let n = 0,
      ok = 0,
      c = 0;
    const r = awAdd(new T.Mesh(tor(3.4, 0.14, 8, 48).rotateX(Math.PI / 2), dnGlow('#ffe25a', 0.9)), { pop: 0 }).m;
    r.position.copy(g.position).y += 1.3;
    awEach((dt) => {
      const T_ = 1.5,
        k = ((aw.t - 1.5) % T_) / T_,
        i = Math.floor((aw.t - 1.5) / T_);
      if (aw.t < 1.5) return;
      if (i != n) (n = i), (c = 0);
      if (n >= 16) {
        aw.txt = '';
        ORO.slice(0, Math.ceil(ok / 2)).forEach((o, j) =>
          awIn(j * 0.15, () =>
            dnBolt(
              V3(g.position.x + awR(-9, 9), g.position.y + 30, g.position.z + awR(-9, 9)),
              awAt(7 + awR(-6, 6), awR(-8, 8)),
              0.5,
              0.15 + ok * 0.02,
            ),
          ),
        );
        Snd.note(60, 0, 1.4, 0.24, 'triangle', 30);
        awGive('pearl', Math.min(16, ok));
        toast(`16回のうち ${ok}回 ぴったり！ しんじゅ +${Math.min(16, ok)}`);
        awIn(3, awStopAll);
        return false;
      }
      r.scale.setScalar(0.46 + (1 - k) * 1.1);
      if (k < 0.06) awNote(-12, 0.05, 0.1);
      aw.txt = `輪が 太鼓に かさなったら ジャンプ！　${ok} / 16`;
      if (In.jump > 0 && !c) {
        In.jump = 0;
        c = 1;
        const d = Math.min(k, 1 - k) < 0.17 ? 1 : 0;
        ok += d;
        Snd.note(d ? 110 : 80, 0, 0.4, 0.24, 'sine', 50);
        d
          ? (awSay('どんっ！'),
            awPuff(g.position, 20, ['#ffe25a', '#fff'], { s: 6, vy: 6 }),
            dnBolt(V3(g.position.x, g.position.y + 22, g.position.z), g.position.clone(), 0.25, 0.1))
          : awSay('おしい');
      }
    });
  },
  'oro cla'() {
    if (!awWet()) return awNoSea;
    if (height(P.pos.x, P.pos.z) > -5) return 'もうすこし 深い 海で つかえるよ';
    aw.L = 40;
    const a = P.yaw,
      q = awAt(26),
      y = height(q.x, q.z);
    if (height(q.x, q.z) > -3) return '広い 海の ほうを むいて つかえるよ';
    swOpen(P.pos.x, P.pos.z, Math.sin(a), Math.cos(a));
    Snd.note(70, 0, 2, 0.2, 'sawtooth', 40);
    const g = new T.Group(),
      h = awMesh('wreck', () => [
        part(new T.CylinderGeometry(2.6, 2.6, 9, 24, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2), {
          c: '#6a4a34',
          t: '#b98a60',
          p: [0, 2.6, 0],
        }),
        part(cyl(0.2, 0.28, 7, 12), { c: '#8a6a48', p: [0, 4.6, 0] }),
        part(box(3.6, 2.2, 0.08), { c: '#efe2c4', t: '#fff6e0', p: [0, 6, 0] }),
      ]),
      b = awBox();
    b.position.y = 0.9;
    b.scale.setScalar(1.6);
    g.add(h, b);
    awAdd(g);
    const A = range(4).map(
      () =>
        awAdd(
          new T.Mesh(
            new T.CylinderGeometry(0.3, 0.42, 1, 12).rotateX(Math.PI / 2).translate(0, 0, 0.5),
            M_('#e4566f', { r: 0.5 }),
          ),
          { pop: 0 },
        ).m,
    );
    let ok = 0;
    awEach((dt, t) => {
      const k = sstep(4, 11, aw.t);
      g.position.set(q.x, lerp(y, 0.2, k) + Math.sin(t) * 0.1, q.z);
      g.rotation.set(0.1, a + 1.57, 0.3 * (1 - k));
      const o = V3(awP?.x ?? P.pos.x, (awP?.y ?? P.pos.y) + 1.5, awP?.z ?? P.pos.z);
      A.forEach((m, i) => {
        const e = o.clone().lerp(V3(q.x + (i - 1.5) * 1.6, g.position.y + 2, q.z), sstep(2.6, 4, aw.t) * (ok ? 0 : 1));
        m.position.copy(o);
        m.lookAt(e);
        m.scale.set(1, 1, Math.max(0.05, o.distanceTo(e)));
      });
      if (k > 0.2 && k < 1) awPuff(V3(q.x + awR(-4, 4), 0.3, q.z + awR(-4, 4)), 2, ['#fff', '#bdf3ff'], { s: 3, vy: 5, g: 9 });
      aw.txt = k < 1 ? '沈没船を 引き上げている……' : ok ? '' : '船の 宝箱へ！';
      if (ok || k < 1 || !awNear(V3(q.x, 0.5, q.z), 6, 9)) return;
      ok = 1;
      b.visible = false;
      range(12).forEach((i) =>
        awItem(i < 4 ? 'big' : i < 11 ? npPick(i > 8) : 'houseki', V3(q.x, 2, q.z), {
          v: V3(Math.cos(i * 2.4) * 5, awR(7, 11), Math.sin(i * 2.4) * 5),
          y: 0,
          r: 3,
        }),
      );
      Snd.play('win');
      awSay('海の底の 大宝だ！！');
      awIn(9, awStopAll);
    });
  },
  'oro mok'() {
    aw.L = 120;
    const O = aw.o;
    awWx(0);
    [
      ['#ffe06b', 'はれ'],
      ['#7fa8ff', 'あめ'],
      ['#e8f4ff', 'ゆき'],
      ['#ff9fe0', 'にじ'],
    ].forEach(([c, n], i) => {
      const a = aw.yaw + Math.PI / 4 + (i * Math.PI) / 2;
      range(3).forEach((j) => {
        const m = awCloudM(3.4);
        m.traverse((o) => o.isMesh && (o.material = M_(c, { v: 1, e: 0.25, r: 1 })));
        m.castShadow = false;
        m.position.set(
          O.x + Math.sin(a + (j - 1) * 0.4) * (17 + j * 3),
          O.y + 17,
          O.z + Math.cos(a + (j - 1) * 0.4) * (17 + j * 3),
        );
        awAdd(m);
      });
      awEach((dt) => {
        if (Math.random() > dt * (i == 1 ? 60 : 26)) return;
        const b = a + awR(-0.7, 0.7),
          r = awR(4, 26),
          x = O.x + Math.sin(b) * r,
          z = O.z + Math.cos(b) * r;
        if (i == 0) awPuff(V3(x, O.y + awR(1, 7), z), 1, ['#fff3b8', '#ffe06b'], { s: 0.2, vy: 0.2, g: 0, l: 2, sz: 0.3 });
        if (i == 1) awPuff(V3(x, O.y + 15, z), 1, ['#8fc4ff'], { s: 0.1, vy: -14, g: 6, l: 1, sz: 0.24 });
        if (i == 2) awPuff(V3(x, O.y + 14, z), 1, ['#fff'], { s: 0.8, vy: -2, g: 0.4, l: 5, sz: 0.34 });
        if (i == 3) awPuff(V3(x, O.y + 12, z), 1, AWRB, { s: 1, vy: -1, g: 0.6, l: 4, sz: 0.32 });
      });
    });
    awEach(() => {
      const d = hyp(P.pos.x - O.x, P.pos.z - O.z),
        i = Math.floor((((Math.atan2(P.pos.x - O.x, P.pos.z - O.z) - aw.yaw) % TAU) + TAU) / (Math.PI / 2)) % 4;
      aw.txt = d > 3 && d < 30 ? `いまの 空：${['はれ', 'あめ', 'ゆき', 'にじの こな'][i]}` : '';
    });
    awSay('空が 4つに わかれた！ 歩いて 行き来しよう');
  },
  'oro mir'() {
    aw.L = 30;
    const m = awTwin('oro', 3.2);
    awAdd(m, {
      f: (m, t) => (
        m.position.set(P.pos.x + Math.cos(P.yaw) * 7, P.pos.y, P.pos.z - Math.sin(P.yaw) * 7), (m.rotation.y = P.yaw)
      ),
    });
    let i = 0;
    awEach((dt) => {
      if (Math.floor(aw.t / 1.2) == Math.floor((aw.t - dt) / 1.2)) return;
      const o = ORO[i++ % 8];
      for (const s of [-1, 1]) {
        const c = s < 0 ? m.position : P.pos.clone();
        range(7).forEach((j) =>
          awIn(j * 0.05, () =>
            awPuff(V3(c.x + Math.sin(P.yaw) * (3 + j * 2.4), c.y + 2 + j * 0.3, c.z + Math.cos(P.yaw) * (3 + j * 2.4)), 9, o.p, {
              s: 2 + j * 0.5,
              vy: 1,
              sz: 0.5,
            }),
          ),
        );
      }
      awNote(AWC[i % 12], 0.14, 0.4, 'sawtooth');
      awNote(AWC[i % 12] + 7, 0.08, 0.4, 'sawtooth');
      awSay(`${o.n}が 左右から！`);
      if (o.k == '雷') awBurst([awK(0.2), awK(0.2)], awAt(10, 0), 3);
    });
  },
  'oro elm'() {
    if (!awIsle() || awWet()) return awNoLand;
    aw.L = 300;
    const O = awAt(12);
    ORO.forEach((o, i) => {
      const a = (i / 8) * TAU,
        x = O.x + Math.sin(a) * 7,
        z = O.z + Math.cos(a) * 7,
        y = awY(x, z),
        m = awMesh('bed', () => [
          part(box(3.8, 0.5, 2.4), { c: '#a8784f', t: '#d8ac7a', p: [0, 0.2, 0] }),
          part(box(3.4, 0.2, 2), { c: '#5a4030', p: [0, 0.5, 0] }),
        ]);
      m.rotation.y = a;
      m.position.set(x, y, z);
      awAdd(m);
      range(5).forEach((j) =>
        awIn(0.6 + i * 0.25 + j * 0.1, () => {
          const u = (j - 2) * 0.72;
          awGrow(awBloom(o.c, 1), V3(x + Math.cos(a) * u, y + 0.45, z - Math.sin(a) * u), 0.9, 0.72);
          if (!j) awNote(AWC[i] + 12, 0.12);
        }),
      );
    });
    awSay('いぶきの 色の、八色の 庭。ゆっくり 見ていってね');
  },
  'oro kan'() {
    aw.L = 50;
    const on = range(8).fill(0),
      E = ORO.map((o, i) => {
        const a = (i / 8) * TAU,
          q = V3(aw.o.x + Math.sin(a) * 8, 0, aw.o.z + Math.cos(a) * 8);
        q.y = awY(q.x, q.z);
        const e = awAdd(new T.Mesh(cyl(1.4, 1.6, 0.4, 28), M_(o.c, { e: 0.2 })));
        e.m.position.copy(q).y += 0.2;
        awEach(() => {
          if (on[i] || e.t < 1 || !awNear(q, 1.9)) return;
          on[i] = 1;
          e.m.material = M_(o.c, { e: 1 });
          awAdd(awBeam(o.c, 12, 1)).m.position.copy(q);
          awSay(`パート ${on.filter(Boolean).length} / 8`);
          awNote(AWC[i] + 12, 0.16);
          if (on.every(Boolean)) Snd.play('win'), awGive('pearl', 8), toast('八部合唱が そろった！');
          return false;
        });
        return e;
      });
    let n = 0,
      w = 0;
    const ch = [
      [0, 4, 7],
      [5, 9, 12],
      [7, 11, 14],
      [0, 4, 7],
    ];
    awEach((dt) => {
      if ((w -= dt) > 0) return;
      w = 0.22;
      const c = ch[(n >> 3) % 4],
        b = n % 8;
      if (on[0] && b % 4 == 0) Snd.note(110, 0, 0.14, 0.15, 'sine', 45);
      if (on[1] && b == 0) awNote(c[0] - 12, 0.13, 1.4);
      if (on[2] && b % 2 == 0) awNote(c[(b / 2) % 3], 0.07, 0.3);
      if (on[3] && b == 4) c.forEach((q) => awNote(q, 0.04, 0.8, 'sawtooth'));
      if (on[4]) awNote(c[n % 3] + 24, 0.025, 0.12, 'square');
      if (on[5] && [0, 3, 6].includes(b)) awNote([7, 9, 12, 14, 12, 9][((n >> 2) + b) % 6] + 12, 0.1, 0.5, 'sine');
      if (on[6] && b == 2) awNote(c[2] + 12, 0.07, 0.9, 'sine');
      if (on[7] && b % 4 == 2) awNote(31, 0.03, 0.08, 'square');
      n++;
    });
    aw.txt = '8色の 台に のって、歌を ふやそう';
  },
  'oro oji'() {
    if (!awWet() || height(P.pos.x, P.pos.z) < -40 || height(P.pos.x, P.pos.z) > -4) return 'すこし 深い 海で つかえるよ';
    aw.L = 45;
    const a = P.yaw;
    swOpen(P.pos.x - Math.sin(a) * 4, P.pos.z - Math.cos(a) * 4, Math.sin(a), Math.cos(a));
    const m = awTwin('oji', 3),
      s0 = P.pos.clone();
    const D = awDrive(m, {
      sp: 5.5,
      auto: 1,
      top: 2.2,
      turn: 0,
      ky: 3,
      lock: 1,
      y: (x, z, t) => lerp(0, height(x, z) + 0.2, sstep(0, 2.5, t)),
      ok: (x, z) => hyp(x - s0.x, z - s0.z) < 92 && !!cutS,
      f: (m, v, dt) => {
        aw.txt = `海の底の さんぽ　ふかさ ${Math.max(0, Math.round(-m.position.y))}m`;
        if (aw.t > 3 && (!cutS || cutS.t > cutS.T - 2))
          D.off(), (aw.txt = ''), awUp(6), (P.pos.y = Math.max(P.pos.y, 0.3)), awStopAll();
      },
    });
    awSay('「ほほう、海の底は こんなふうに なっておったか」');
  },
  'oro par'() {
    aw.L = 60;
    const L = awSpots(8, 6, 20, 5, awAny);
    L.forEach((q, i) => {
      const m = npBub(1, 1),
        o = ORO[i],
        e = awAdd(m, { s: 1.8 });
      m.add(new T.Mesh(sph(0.35, 16, 12), dnGlow(o.c, 0.8)));
      awEach((dt, t) => {
        m.position.set(q.x, q.y + 2.1 + Math.sin(t + i) * 0.25, q.z);
        if (e.t < 0.8 || !awNear(m.position, 3)) return;
        awDel(e);
        awPuff(m.position, 40, o.p, { s: 6 });
        awNote(AWC[i] + 12, 0.15);
        awSay(`${o.k}の 泡！`);
        [
          () =>
            range(3).forEach((j) =>
              awIn(j * 0.3, () => awHana(V3(q.x + awR(-8, 8), q.y + 18 + j * 4, q.z + awR(-8, 8)), AWRB[j * 2])),
            ),
          () => awUp(28),
          () => {
            const a = P.yaw;
            awRoad(
              range(13).map((j) => V3(P.pos.x + Math.sin(a) * j * 4, P.pos.y + 7 - j * 0.55, P.pos.z + Math.cos(a) * j * 4)),
              1.8,
              '#bfefff|#ffffff|#bfefff',
              { dl: 0.02 },
            );
            awUp(17);
            awIn(0.8, () => awDash(26, 1, 1.6, ['#bfefff', '#fff']));
          },
          () => (awMod({ fly: 1, air: 20 }), awUp(18), awSay('風の 泡！ しばらく とべるよ')),
          () => awBurst([awK(0), awK(0), awK(0)], q, 4),
          () => awFlowers(q, 7, 30),
          () => swSlash(Math.sin(P.yaw), Math.cos(P.yaw)),
          () => (
            awAdd(awStar('#fff6c0', 2.4), { L: 20 }).m.position.set(q.x, q.y + 9, q.z),
            awLight(V3(q.x, q.y + 9, q.z), '#e0c8ff', 200, 40),
            awGive('pearl', 5)
          ),
        ][i]();
        return false;
      });
    });
    awSay('8色の 泡。色で おこることが ちがうよ');
  },
  // ==== ライ ====
  'rai cla'() {
    aw.L = 16;
    const L = [...matM].filter((c) => !c.suck && hyp(c.m.position.x - P.pos.x, c.m.position.z - P.pos.z) < 40);
    let i = 0;
    for (; L.length + i < 8; i++) {
      const q = awSpots(1, 10, 34, 1, awAny)[0];
      if (q) awItem(npPick(), q.setY(q.y + 0.7));
    }
    const E = [...L.map((c) => ({ g: c.m, c })), ...aw.M.filter((e) => e.k).map((e) => ({ g: e.m }))]
      .sort((a, b) => a.g.position.distanceTo(P.pos) - b.g.position.distanceTo(P.pos))
      .slice(0, 10);
    E.forEach((e, j) =>
      awIn(0.6 + j * 0.45, () => {
        dnBolt(V3(P.pos.x, P.pos.y + 1.6, P.pos.z), e.g.position.clone(), 0.4, 0.1);
        awNote(AWC[j % 12] + 12, 0.09, 0.15, 'sawtooth');
        let n = 0;
        awEach((dt) => {
          n += dt;
          const v = V3(P.pos.x, P.pos.y + 0.8, P.pos.z).sub(e.g.position);
          if (v.length() < 1.3 || n > 2 || !e.g.parent) return false;
          e.g.position.addScaledVector(v.normalize(), dt * 48);
          if (e.c) e.c.y = e.g.position.y;
        });
      }),
    );
    awSay('びりびりっ！ まわりの 素材が とんでくる');
  },
  'rai mok'() {
    aw.L = 60;
    const m = awCloudM(2.6);
    m.traverse((o) => o.isMesh && (o.material = M_('#8f9ac8', { v: 1, e: 0.15, r: 1 })));
    let n = 0,
      b = 0,
      w = 1.5;
    awWx(2);
    awDrive(m, {
      sp: () => 16 + n * 2.6,
      auto: 1,
      top: 2,
      turn: 2.2,
      ky: 2.4,
      lock: 1,
      y: (x, z) => Math.max(height(x, z), 0) + 7,
      f: (m, v, dt, t, yaw) => {
        w -= dt;
        b = Math.max(0, b - dt);
        aw.txt = w < 0 ? '⚡ いま！ ジャンプ！' : `${n}れんぞく　はやさ ${Math.round(v * 3.6)}km`;
        if (w < 0 && w > -0.02 - dt)
          dnBolt(V3(m.position.x, m.position.y + 24, m.position.z), m.position.clone(), 0.5, 0.16),
            Snd.note(1500, 0, 0.1, 0.07, 'sawtooth', 300);
        if (In.jump > 0) {
          In.jump = 0;
          if (w < 0)
            (n = Math.min(12, n + 1)),
              (w = awR(1.1, 2)),
              awNote(AWC[n % 12] + 12, 0.16),
              awPuff(m.position, 26, ['#ffe25a', '#fff'], { s: 6 }),
              awSay(`${n}れんぞく！`),
              n % 4 == 0 && awGive('pearl', 2);
          else if (b <= 0) (n = Math.max(0, n - 1)), (b = 0.5), awSay('まだ はやい！');
        }
        if (w < -0.9) (n = Math.max(0, n - 2)), (w = awR(1.1, 2));
        if (Math.random() < dt * 20)
          awPuff(V3(m.position.x + awR(-3, 3), m.position.y - 2, m.position.z + awR(-3, 3)), 1, ['#8fc4ff'], {
            s: 0.1,
            vy: -8,
            g: 8,
          });
      },
    });
    awSay('雷が おちる しゅんかんに ジャンプで けろう！');
  },
  'rai mir'() {
    aw.L = 9;
    const L = range(6).map((i) => awAt(i * 10 + 10, i % 2 ? 9 : -9, 0));
    L.slice(0, 5).forEach((q, i) => {
      const m = awAdd(awMirror(1.5)).m;
      m.position.copy(q);
      const n = L[i + 1];
      m.rotation.y = Math.atan2(n.x - q.x, n.z - q.z) + (i % 2 ? 0.7 : -0.7);
    });
    awIn(1, () =>
      awHop(
        L.map((q, i) => q.clone().setY(q.y + (i < 5 ? 1 : 0.2))),
        0.16,
        1,
        () => (awSay('5まい ぜんぶ はね返った！'), awPuff(P.pos, 40, ['#ffe25a', '#e6dcff', '#fff'], { s: 7 })),
        0.1,
      ),
    );
  },
  'rai elm'() {
    const L = awTops(44, 3);
    if (L.length < 1) return '木の ある所で つかえるよ';
    aw.L = 40;
    const c = [
      ['#f0506a', '#ffc0cc'],
      ['#ffb04a', '#ffe6a0'],
      ['#d8702e', '#ffc88a'],
      ['#9fd8ff', '#ffffff'],
    ][season()];
    L.forEach((q, i) =>
      awIn(0.5 + i * 0.6, () => {
        dnBolt(V3(q.x, q.y + 24, q.z), q, 0.4, 0.2);
        Snd.note(75, 0, 0.6, 0.16, 'triangle', 36);
        range(3).forEach((j) => {
          const m = awMesh('frt' + c[0], () => [
              part(sph(0.5, 18, 14), { c: c[0], t: c[1], p: [0, 0.45, 0] }),
              part(cyl(0.04, 0.05, 0.3, 6), { c: '#7a5238', p: [0, 1, 0] }),
              part(sph(0.18, 10, 6), { c: '#6fbf5a', p: [0.18, 1.02, 0], s: [1.2, 0.3, 0.7] }),
            ]),
            a = j * 2.1 + i,
            e = awAdd(m),
            v = V3(Math.cos(a) * 3.4, 3, Math.sin(a) * 3.4);
          m.position.copy(q);
          awEach((dt, t) => {
            v.y -= 14 * dt;
            m.position.addScaledVector(v, dt);
            const y = awY(m.position.x, m.position.z);
            if (m.position.y < y) (m.position.y = y), v.set(0, 0, 0);
            if (e.t < 0.9 || !awNear(m.position, 2.2)) return;
            awDel(e);
            awGive(awK(0.5), 1);
            awNote(AWC[j + i * 3] + 12, 0.13);
            awPuff(m.position, 12, c, { s: 3 });
            return false;
          });
        });
      }),
    );
    awSay('雷の おちた 木に、実が いっぱい！');
  },
  'rai kan'() {
    aw.L = 45;
    const B = range(6).map(
        (i) => awAdd(new T.Mesh(new T.CylinderGeometry(1.4, 0.1, 30, 14, 1, true).translate(0, 15, 0), dnGlow(AWRB[i], 0.3))).m,
      ),
      q = awAt(12);
    awAdd(
      awMesh('stage', () => [
        part(cyl(6, 6.4, 0.9, 40), { c: '#5a4a8a', t: '#a894f0', p: [0, 0.45, 0] }),
        ...range(12).map((i) =>
          part(sph(0.28, 10, 8), { c: AWRB[i % 8], k: 1.5, p: [Math.cos(i * 0.5236) * 6.1, 0.9, Math.sin(i * 0.5236) * 6.1] }),
        ),
      ]),
    ).m.position.copy(q);
    awPlat({ x: q.x, z: q.z, y: q.y + 0.9, r: 6 });
    awDance([awUpa(0, 'gold'), awUpa(1, 'night'), awUpa(2, 'mint')], 3.4, { at: q, v: 0, hop: 0.6, out: 0, y: () => q.y + 0.9 });
    let n = 0,
      w = 0.5;
    const r = [0, 0, 3, 5, 0, 0, 7, 5];
    awEach((dt, t) => {
      awUps.forEach((h) => h && awUpaStep(h.g, dt, -1));
      B.forEach(
        (m, i) => (
          m.position.copy(awAt(12 + Math.cos(i) * 5, (i - 2.5) * 3)),
          m.rotation.set(Math.sin(t * 1.3 + i) * 0.5, 0, Math.cos(t * 1.1 + i * 2) * 0.5)
        ),
      );
      if ((w -= dt) > 0) return;
      w = 0.19;
      const k = r[(n >> 2) % 8] - 12;
      if (n % 2 == 0) awNote(k, 0.1, 0.17, 'sawtooth'), awNote(k + 7, 0.07, 0.17, 'sawtooth');
      if (n % 4 == 0) Snd.note(130, 0, 0.13, 0.2, 'sine', 42);
      if (n % 8 == 4) Snd.note(900, 0, 0.1, 0.08, 'sawtooth', 200);
      if (n > 32 && n % 2) awNote([12, 15, 17, 19, 22, 24][(n * 7) % 6] + 12, 0.05, 0.16, 'square');
      if (n % 16 == 0) dnBolt(awAt(12 + awR(-5, 5), awR(-9, 9), 28), awAt(18, awR(-9, 9)), 0.4, 0.18);
      n++;
    });
    P.dance = 5;
    awSay('ロックフェス、はじまるよ！');
  },
  'rai oji'() {
    aw.L = 300;
    const q = awAt(8);
    if (q.y < 0) q.y = -0.2;
    const m = awMesh('tower', () => [
      ...range(5).map((i) =>
        part(cyl(1.7 - i * 0.16, 1.86 - i * 0.16, 2, 24), { c: i % 2 ? '#ffe25a' : '#fffaf2', p: [0, 1 + i * 2, 0] }),
      ),
      part(cyl(1.5, 1.3, 0.3, 24), { c: '#fffaf2', p: [0, 10.1, 0] }),
      part(sph(0.9, 20, 14), { c: '#fff6b8', k: 1.5, p: [0, 11.1, 0] }),
      part(cone(1.3, 1.2, 24), { c: '#5a6ad0', p: [0, 12.5, 0] }),
    ]);
    awGrow(m, q, 1.5);
    const o = awTwin('oji', 3);
    if (height(q.x, q.z) < -1) o.position.copy(q), awAdd(o);
    awLight(V3(q.x, q.y + 11, q.z), '#fff0a0', 400, 90);
    const b = awAdd(awBeam('#ffe25a', 140, 0.9)).m;
    b.position.set(q.x, q.y + 12, q.z);
    let f = 0;
    awEach(() => {
      const d = hyp(P.pos.x - q.x, P.pos.z - q.z);
      if (d > 30) f = 1;
      aw.txt = d > 30 && d < 500 ? `とうだいまで ${Math.round(d)}m　2回 つづけて ジャンプで もどる` : '';
      if (d < 30 || d > 500 || P.pos.y > 130) return void (aw.j = 0);
      if (In.jump > 0 && !aw.jh) {
        aw.jh = 1;
        if (aw.j && aw.t - aw.j < 0.45) {
          aw.j = 0;
          In.jump = 0;
          const s = P.pos.clone(),
            e = V3(q.x + Math.sin(aw.yaw) * 4, 0, q.z + Math.cos(aw.yaw) * 4);
          e.y = awY(e.x, e.z) + 0.3;
          awHop(
            [
              s
                .clone()
                .lerp(e, 0.33)
                .setY(Math.max(s.y, e.y) + 50),
              s
                .clone()
                .lerp(e, 0.66)
                .setY(Math.max(s.y, e.y) + 50),
              e,
            ],
            0.3,
            1,
            () => awSay('ただいま！'),
            0.05,
          );
        } else aw.j = aw.t;
      }
      if (!(In.jump > 0)) aw.jh = 0;
    });
    awSay('光の 塔が たった！ 遠くからでも もどって来られるよ');
  },
  'rai par'() {
    aw.L = 30;
    const L = awSpots(13, 5, 24, 4.4, awAny).map((q, i) => {
      const k = awK(0.45, i == 0),
        m = npBub(1),
        e = awAdd(m, { s: 1.15 }),
        g = npThing(k);
      g.scale.setScalar(k == 'pearl' ? 0.85 : 1);
      m.add(g);
      return Object.assign(e, { q, kk: k, i });
    });
    let ok = 0;
    const pop = (e) => {
      e.no = 1;
      awDel(e);
      awPuff(e.m.position, 20, ['#ffe25a', '#fff', '#cfe9ff'], { s: 5 });
      awItem(e.kk, e.m.position, { v: V3(awR(-2, 2), 5, awR(-2, 2)), wait: 0.5, r: 30 });
    };
    awEach((dt, t) => {
      L.forEach((e, i) => e.no || e.m.position.set(e.q.x, e.q.y + 1.8 + Math.sin(t + i) * 0.3, e.q.z));
      if (ok || aw.t < 0.9) return;
      const s = L.find((e) => awNear(e.m.position, 2.6));
      if (!s) return void (aw.txt = '1つ 割ってみよう');
      ok = 1;
      aw.txt = '';
      const O = [s];
      while (O.length < L.length)
        O.push(
          L.filter((e) => !O.includes(e)).sort(
            (a, b) => a.m.position.distanceTo(O[O.length - 1].m.position) - b.m.position.distanceTo(O[O.length - 1].m.position),
          )[0],
        );
      O.forEach((e, i) =>
        awIn(i * 0.13, () => {
          if (i) dnBolt(O[i - 1].m.position.clone(), e.m.position.clone(), 0.4, 0.11);
          pop(e);
          awNote(AWC[i % 12] + 12, 0.15, 0.25, 'sawtooth');
          if (i == O.length - 1) Snd.play('win'), awSay(`${O.length}れんさ！！`), awIn(5, awStopAll);
        }),
      );
    });
  },
  // ==== クララ ====
  'cla mok'() {
    aw.L = 120;
    const E = [];
    let n = 4;
    const H = range(4).map((i) =>
      awAdd(awCloudM(0.55), {
        f: (m, t) =>
          m.position.set(
            P.pos.x + Math.cos(t * 1.4 + i * 1.57) * 2.8,
            P.pos.y + 3.2,
            P.pos.z + Math.sin(t * 1.4 + i * 1.57) * 2.8,
          ),
      }),
    );
    awEach(() => {
      aw.txt = n ? `もっている雲 ${'☁'.repeat(n)}　空中で もういちど ジャンプ` : '';
      if (!n || P.ground || P.air < 0.25 || !(In.jump > 0)) return;
      In.jump = 0;
      n--;
      awDel(H[n]);
      const q = P.pos.clone().setY(P.pos.y - 0.4),
        m = awCloudM(1.7);
      m.position.copy(q).y -= 1.3;
      awAdd(m);
      awPlat({ x: q.x, z: q.z, y: q.y + 0.1, r: 2.9 });
      P.vel.y = Math.min(P.vel.y, 0);
      awNote(AWC[4 - n] + 12, 0.13);
      Snd.play('dbl');
    });
    awSay('雲を 4つ つかんだ！');
  },
  'cla mir'() {
    aw.L = 40;
    const K_ = [...new Set([...critM.map((c) => c.k), ...Object.keys(S.book).filter((k) => CRIT[k])])]
      .slice(0, 24)
      .sort(() => Math.random() - 0.5)
      .slice(0, 8);
    if (K_.length < 3) return '生きものを 3しゅるい いじょう 見つけると つかえるよ';
    K_.forEach((k, i) =>
      awIn(i * 0.35, () => {
        awAdd(awCrit(k, 1.1), {
          f: (m, t) => {
            const a = (i / K_.length) * TAU + t * 0.5;
            m.position.set(P.pos.x + Math.sin(a) * 3.3, P.pos.y + 1.6 + Math.sin(t * 2.4 + i) * 0.5, P.pos.z + Math.cos(a) * 3.3);
            m.rotation.y = a;
          },
        });
        const A = awAdd(
          new T.Mesh(
            new T.CylinderGeometry(0.14, 0.24, 1, 10).rotateX(Math.PI / 2).translate(0, 0, 0.5),
            M_('#e4566f', { r: 0.5 }),
          ),
          {
            pop: 0,
            f: (m, t) => {
              const a = (i / K_.length) * TAU + (aw.t - i * 0.35) * 0.5;
              m.position.set(P.pos.x, P.pos.y + 1, P.pos.z);
              m.lookAt(P.pos.x + Math.sin(a) * 3.3, P.pos.y + 1.6, P.pos.z + Math.cos(a) * 3.3);
              m.scale.set(1, 1, 3 * Math.min(1, t * 2));
            },
          },
        );
        awNote(AWC[i] + 12, 0.12);
        awSay(`${CRIT[k][0]}の うで！`);
      }),
    );
  },
  'cla elm'() {
    if (awWet()) return awNoLand;
    aw.L = 50;
    const q = awAt(7),
      L = [];
    let y = q.y;
    const t_ = awMesh('pole', ({ tb }) => [
      tb(
        [
          [0, 0, 0],
          [0.4, 18, 0.2],
          [-0.3, 40, 0],
          [0, 60, 0],
        ],
        [1.3, 1.1, 0.9, 0.6],
        '#8a5f40',
        '#c9a070',
        16,
        20,
      ),
    ]);
    awGrow(t_, q, 1);
    range(15).forEach((i) => {
      const a = i * 1.15;
      y += 3.9;
      const p = V3(q.x + Math.sin(a) * 3.2, y, q.z + Math.cos(a) * 3.2),
        m = awMesh('lf', () => [part(sph(1.9, 20, 10), { c: '#5faf4a', t: '#b8ec7a', s: [1, 0.16, 1] })]);
      m.position.copy(p).y -= 0.25;
      awAdd(m);
      awPlat({ x: p.x, z: p.z, y: p.y, r: 2 });
      if (i % 3 == 2) awItem('pearl', p.clone().setY(y + 1), { r: 2 });
      L.push(p);
    });
    let t0 = null;
    awMod({ j: Math.max(1.55, P.mt.d.j) });
    awEach(() => {
      if (t0 == null) {
        if (P.pos.y > q.y + 2.5) t0 = aw.t;
        aw.txt = '葉っぱを とびのぼって、てっぺんへ！';
        return;
      }
      const s = aw.t - t0;
      aw.txt = `${s.toFixed(1)}秒　あと ${Math.max(0, Math.round(L[14].y - P.pos.y))}m`;
      if (P.pos.y < L[14].y - 0.6) return;
      aw.txt = '';
      const ok = s < 30;
      awGive('pearl', ok ? 10 : 4);
      Snd.play('win');
      toast(ok ? `${s.toFixed(1)}秒！ 木のぼり名人！ しんじゅ +10` : `${s.toFixed(1)}秒で とうちゃく。30秒を めざそう！`);
      aw.L = aw.t + 20;
      return false;
    });
  },
  'cla kan'() {
    if (P.mt.deep) return '水の 外で つかえるよ';
    aw.L = 60;
    const I = range(8).map((i) =>
      awAdd(new T.Mesh(gasIns(i), M_('#ffffff', { v: 1, e: 0.12, r: 0.45 })), {
        s: 0.01,
        f: (m, t, dt, k) => {
          const on = aw.t > i * 1.6 + 0.5,
            b = (aw.t * s.bpm) / 60,
            a = (i / 8) * TAU + aw.t * 0.25;
          m.scale.setScalar(on ? 1.7 * (1 + (1 - (b % 1)) * 0.14) : 0.001);
          m.position.set(P.pos.x + Math.sin(a) * 3.4, P.pos.y + 2 + Math.sin(b * Math.PI + i) * 0.3, P.pos.z + Math.cos(a) * 3.4);
          m.rotation.set(Math.sin(b * TAU) * 0.2, a + Math.PI, 0);
        },
      }),
    );
    I.forEach((e) => (e.m.geometry.userData.c = 1));
    const s = GASS[U.night.value > 0.5 ? 1 : 0];
    let n = 0,
      ac = 0;
    // カナデの えんそうの しくみを かりて、8つの 音を ならす
    if (Snd.x) for (const g of [Snd.mg, Snd.bs]) g.gain.setTargetAtTime(0, Snd.x.currentTime, 0.15);
    awEnd(() => Snd.x && [Snd.mg, Snd.bs].forEach((g) => g.gain.setTargetAtTime(Snd.bg, Snd.x.currentTime, 0.6)));
    awEach((dt) => {
      ac += Math.min(dt, 0.1);
      const d = 15 / s.bpm;
      while (ac >= d) {
        ac -= d;
        const N = Math.min(8, Math.floor((aw.t + 1.1) / 1.6));
        gas = { L: { length: N }, s, st: N > 7 ? 'fin' : 'go' };
        try {
          gasPlay(n++, ac);
        } finally {
          gas = null;
        }
        if (n % 8 == 0) awPuff(V3(P.pos.x, P.pos.y + 3.5, P.pos.z), 3, GASC, { s: 2, vy: 3, g: 0, l: 1.4 });
      }
    });
    awSay('8本の うでで、8つの 楽器を ひとりじめ！');
  },
  'cla oji'() {
    aw.L = 90;
    const q = awAt(9);
    if (height(q.x, q.z) < 0) q.y = -0.3;
    const m = awTwin('oji', 4.4),
      p = V3(q.x, q.y + 0.1, q.z),
      b = awMesh('tidep', () => [
        ...range(14).map((i) =>
          part(new T.DodecahedronGeometry(0.6, 1), {
            c: '#a89a8a',
            t: '#e6dccb',
            p: [Math.cos(i * 0.449) * 3.4, 0.2, Math.sin(i * 0.449) * 3.4],
            s: [1, 0.7, 1],
          }),
        ),
        part(cyl(3.3, 3.3, 0.16, 36), { c: '#4fc4d8', t: '#a8f0f0', p: [0, 0.3, 0] }),
      ]);
    m.position.copy(p);
    m.rotation.y = aw.yaw + 1.57;
    awAdd(m);
    const P2_ = awAt(4);
    if (height(P2_.x, P2_.z) < 0) P2_.y = 0;
    b.position.copy(P2_);
    awAdd(b);
    ['kani', 'kani', 'umigame', 'tako']
      .filter((k) => CRIT[k])
      .forEach((k, i) =>
        awIn(1 + i * 1.5, () =>
          awDance([awCrit(k, 1.3)], 1.2 + i * 0.55, { at: P2_, v: 0.4 + i * 0.1, out: 1, hop: 0.12, y: () => P2_.y + 0.35 }),
        ),
      );
    range(3).forEach((i) => {
      const s = awAdd(new T.Mesh(star(0.5, 0.24), M_('#ff9a6a', { e: 0.1 }))).m;
      s.position.set(P2_.x + Math.cos(i * 2.1) * 1.9, P2_.y + 0.45, P2_.z + Math.sin(i * 2.1) * 1.9);
      s.rotation.x = -Math.PI / 2;
    });
    awIn(3, () =>
      range(5).forEach((i) =>
        awItem(i ? 'pearl' : S.make ? 'kai' : 'pearl', P2_.clone().setY(P2_.y + 1), {
          v: V3(Math.cos(i * 1.26) * 4, 6, Math.sin(i * 1.26) * 4),
        }),
      ),
    );
    awSay('潮だまりに、海の子たちが あそびに きた');
  },
  'cla par'() {
    aw.L = 90;
    const B = [];
    let n = 0,
      mx = 0;
    const add = () => {
      const m = npBub(1, 1),
        e = awAdd(m, { s: 1.15 });
      m.position.set(P.pos.x + awR(-2, 2), P.pos.y + 6, P.pos.z + awR(-2, 2));
      B.push(Object.assign(e, { v: V3(0, 2, 0) }));
    };
    range(3).forEach((i) => awIn(i * 1.1, add));
    awEach((dt) => {
      for (const e of [...B]) {
        const p = e.m.position;
        e.v.y -= 6.5 * dt;
        p.addScaledVector(e.v, dt);
        if (e.v.y < 0 && hyp(p.x - P.pos.x, p.z - P.pos.z) < 2.6 && p.y < P.pos.y + 3.6 && p.y > P.pos.y + 0.5) {
          n++;
          e.v.set(awR(-4, 4), awR(10, 12), awR(-4, 4));
          awNote(AWC[n % 12] + 12, 0.14);
          awPuff(p, 6, ['#fff', '#ffd6ec'], { s: 2 });
          if (n % 12 == 0 && B.length < 6) add(), awSay('泡が 1つ ふえた！');
        }
        if (p.y > awY(p.x, p.z) + 0.5) continue;
        awDel(e);
        B.splice(B.indexOf(e), 1);
        awPuff(p, 20, ['#fff', '#cfe9ff'], { s: 4 });
        Snd.play('no');
      }
      aw.txt = `おてだま ${n}回`;
      if (B.length || aw.t < 4) return;
      const g = Math.min(20, Math.floor(n / 3));
      awGive('pearl', g);
      toast(`${n}回 つづいた！${g ? ` しんじゅ +${g}` : ''}`);
      aw.txt = '';
      awIn(1, awStopAll);
      return false;
    });
    awSay('おちてくる 泡の 下に 入って、つきあげよう');
  },
  // ==== モクモ ====
  'mok mir'() {
    aw.L = 50;
    const a = Cam.yaw + Math.PI,
      O = V3(P.pos.x + Math.sin(a) * 46, 0, P.pos.z + Math.cos(a) * 46),
      g = new T.Group();
    O.y = awY(O.x, O.z) - 1;
    [0, 1].forEach((j) =>
      AWRB.slice(0, 7).forEach((c, i) =>
        g.add(new T.Mesh(tor((j ? 36 : 25) + (j ? i : -i) * 1.1, 0.56, 6, 70, Math.PI), dnGlow(c, j ? 0.4 : 0.7))),
      ),
    );
    g.position.copy(O);
    g.rotation.y = a;
    awAdd(g);
    awWx(0);
    for (const s of [-1, 1]) {
      const x = O.x + Math.cos(a) * s * 25,
        z = O.z - Math.sin(a) * s * 25,
        q = V3(x, awY(x, z), z);
      awMark([q], '#ffe27a', 20);
      range(3).forEach((i) =>
        awItem(i ? 'pearl' : 'big', V3(q.x + Math.cos(i * 2.1) * 1.4, q.y + 0.7, q.z + Math.sin(i * 2.1) * 1.4), { r: 2.6 }),
      );
    }
    awSay('ふたえの にじ！ にじの 両はしに、光る 宝が……');
  },
  'mok elm'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 122;
    const D = [
      ['さくらの 雪', 0, 1, 1, ['#ffb3d2', '#fff']],
      ['若葉の 雨', 1, 2, 0, ['#8fe05a', '#d8ff9a']],
      ['もみじ びより', 2, 0, 0, ['#ff8a3a', '#ffc84a', '#d8502a']],
      ['粉雪の 夜空', 3, 1, 1, ['#fff', '#cfe8ff']],
    ];
    let j = -1;
    awEach((dt) => {
      const i = Math.min(3, Math.floor(aw.t / 30.5)),
        d = D[i];
      if (i != j) {
        j = i;
        awWx(d[2], d[3]);
        range(6).forEach((k) => awIn(k * 0.3, () => sePaint(P.pos.x, P.pos.z, 20 + k * 9, d[1])));
        awSay(d[0]);
        awArp(
          [
            [0, 4, 7],
            [5, 9, 12],
            [7, 11, 14],
            [9, 12, 16],
          ][i],
        );
      }
      aw.txt = `${ELS[i][0]}：${d[0]}`;
      if (Math.random() < dt * 30)
        awPuff(V3(P.pos.x + awR(-13, 13), P.pos.y + 9, P.pos.z + awR(-13, 13)), 1, d[4], {
          s: 1.2,
          vy: -0.6,
          g: 0.9,
          l: 4.5,
          sz: 0.36,
        });
    });
  },
  'mok kan'() {
    aw.L = 60;
    awWx(2);
    const L = range(8).map((i) => awAt(7 + (i % 2) * 5, (i - 3.5) * 3.1));
    L.forEach((q, i) => {
      const m = awAdd(
        new T.Mesh(
          new T.CircleGeometry(1.5, 32).rotateX(-Math.PI / 2),
          new T.MeshStandardMaterial({ color: AWRB[i], transparent: true, opacity: 0.8, roughness: 0.1 }),
        ),
      ).m;
      m.position.copy(q).y += 0.14;
      let cd = 0;
      awEach((dt) => {
        cd -= dt;
        const auto = Math.random() < dt * 0.25;
        if (cd > 0 || (!auto && !awNear(q, 1.5, 1.5))) return;
        cd = 0.5;
        awNote(AWC[i] + 12, auto ? 0.06 : 0.17, 0.9, 'sine');
        awPuff(q, auto ? 4 : 14, [AWRB[i], '#fff'], { s: 2.5, vy: 4, g: 9 });
      });
    });
    awSay('水たまりを ふむと、音が なる。雨つぶも ひいているよ');
  },
  'mok oji'() {
    aw.L = 90;
    const g = new T.Group(),
      o = awTwin('oji', 4.6);
    o.scale.setScalar(4.6);
    o.position.y = 1;
    g.add(o);
    range(7).forEach((i) => {
      const c = awCloudM(2);
      c.scale.setScalar(2);
      c.position.set(i ? Math.cos(i * 1.047) * 4.4 : 0, -0.5, i ? Math.sin(i * 1.047) * 4.4 : 0);
      g.add(c);
    });
    awDrive(g, {
      sp: 17,
      top: 4.5,
      turn: 1.6,
      ky: 2.2,
      jump: 15,
      ok: (x, z) => height(x, z) < 95,
      y: (x, z, t) =>
        Math.max(height(x, z), height(x + 7, z), height(x - 7, z), height(x, z + 7), height(x, z - 7), 0) +
        2.6 +
        Math.sin(t) * 0.3,
    });
    awSay('「雲の じゅうたんじゃ。山も のぼれるぞい」');
  },
  'mok par'() {
    aw.L = 60;
    const L = range(12).map((i) =>
      awAt(6 + i * 5.4, Math.sin(i * 1.1) * 4, 0).setY(Math.max(P.pos.y, 0) + 1.2 + Math.sin(i * 0.8) * 1 + i * 0.75),
    );
    L.forEach((q, i) => {
      const m = npBub(1, 1);
      const e = awAdd(m, { s: 1.5 });
      m.position.copy(q);
      awIn(1 + i * 0.16, () => {
        awDel(e);
        const b = awMesh(
          'icebub',
          () => [
            part(sph(1.9, 24, 16), { c: '#8fd4f4', t: '#ffffff', s: [1, 0.55, 1] }),
            ...range(6).map((j) => part(box(0.1, 0.06, 1.2), { c: '#ffffff', p: [0, 1.02, 0], r: [0, j * 0.524, 0] })),
          ],
          M_('#ffffff', { v: 1, e: 0.2, r: 0.15 }),
        );
        b.position.copy(q).y -= 0.6;
        awAdd(b);
        awPlat({ x: q.x, z: q.z, y: q.y + 0.42, r: 2.1 });
        awPuff(q, 14, ['#fff', '#bfefff'], { s: 3 });
        awNote(AWC[i % 12] + 24, 0.07, 0.3, 'sine');
      });
    });
    awSay('泡が つぎつぎ こおっていく。のって わたろう！');
  },
  // ==== ミラ ====
  'mir elm'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 60;
    const a = season(),
      b = (a + 2) % 4,
      O = P.pos.clone();
    range(9).forEach((i) =>
      awIn(0.3 + i * 0.14, () => {
        const d = (i - 4) * 9;
        for (const s of [-1, 1])
          sePaint(
            O.x + Math.sin(aw.yaw) * d - Math.cos(aw.yaw) * s * 17,
            O.z + Math.cos(aw.yaw) * d + Math.sin(aw.yaw) * s * 17,
            17,
            s < 0 ? a : b,
          );
      }),
    );
    range(7).forEach((i) => {
      const m = awAdd(awMirror(1)).m;
      m.position.copy(awAt(5 + i * 6));
      m.rotation.y = aw.yaw + Math.PI / 2;
    });
    awEach((dt) => {
      const s = (P.pos.x - O.x) * -Math.cos(aw.yaw) + (P.pos.z - O.z) * Math.sin(aw.yaw);
      aw.txt = `いまは ${ELS[s > 0 ? b : a][0]}の 側`;
      if (Math.random() < dt * 16)
        awPuff(V3(P.pos.x + awR(-9, 9), P.pos.y + 7, P.pos.z + awR(-9, 9)), 1, ELS[s > 0 ? b : a][2], {
          s: 1,
          vy: -0.5,
          g: 0.9,
          l: 4,
          sz: 0.34,
        });
    });
    awSay('かがみの さかい目で、季節が ちがう！');
  },
  'mir kan'() {
    aw.L = 50;
    const L = range(8).map((i) => awAt(8, (i - 3.5) * 2.6));
    L.forEach((q, i) => {
      const e = awAdd(awMesh('bell' + i, () => [part(cyl(0.95, 1.1, 0.5, 26), { c: AWRB[i], t: '#ffffff', p: [0, 0.25, 0] })]));
      e.m.position.copy(q);
      let cd = 0;
      awEach((dt) => {
        cd -= dt;
        if (cd > 0 || e.t < 0.5 || !awNear(q, 1.3)) return;
        cd = 0.45;
        [0, 1, 2, 3].forEach((j) =>
          awIn(j * 0.55, () => {
            awNote(AWC[i] + 12 + [0, 7, 0, 12][j], 0.17 / (j + 1), 0.7, 'sine');
            const r = awAdd(new T.Mesh(new T.RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2), dnGlow(AWRB[i], 0.8)), {
              L: 1,
              pop: 0,
              f: (m, t) => (m.scale.setScalar(1 + t * (5 - j)), (m.material.opacity = 0.7 * (1 - t))),
            });
            r.m.position.set(q.x, q.y + 0.6, q.z);
          }),
        );
      });
    });
    const m = awAdd(awMirror(2.2)).m;
    m.position.copy(awAt(14));
    m.rotation.y = aw.yaw + Math.PI;
    awSay('音が かがみで かえってきて、輪唱に なるよ');
  },
  'mir oji'() {
    if (!awIsle() && dimOf(P.pos.x)) return awNoIsle;
    aw.L = 62;
    const O = P.pos.clone(),
      Y = 300,
      W = 11,
      g = awMesh(
        'updown',
        ({ tb }) => [
          part(box(W * 2, 0.4, W * 2), { c: '#e2b47c', t: '#f2d6a8', p: [0, -0.2, 0] }),
          part(new T.PlaneGeometry(W * 2, W * 2), { c: '#b98a60', t: '#d8ac7a', p: [0, 9, 0], r: [Math.PI / 2, 0, 0] }),
          ...[0, 1, 2, 3].map((i) =>
            part(new T.PlaneGeometry(W * 2, 9.4), {
              c: '#fff0d8',
              t: '#ffe0b8',
              p: [Math.sin(i * 1.571) * W, 4.5, Math.cos(i * 1.571) * W],
              r: [0, i * 1.571 + Math.PI, 0],
            }),
          ),
          // 上が ゆか。家具は みんな 天じょうに
          part(cyl(2, 2, 0.24, 30), { c: '#c98f56', p: [0, 7.3, 0] }),
          part(cyl(0.24, 0.24, 1.8, 12), { c: '#a8713f', p: [0, 8.2, 0] }),
          ...[-1, 1].map((s) => part(box(1.3, 0.3, 1.3), { c: '#e8604a', p: [s * 3.3, 8, 0] })),
          part(box(3, 0.8, 4.4), { c: '#7fb8ff', t: '#dff0ff', p: [-7.4, 8.5, -5] }),
          part(box(3, 3.4, 0.9), { c: '#8a5f40', t: '#b98a60', p: [7, 7.2, -9.4] }),
          ...[0, 1, 2].map((i) => part(box(0.5, 0.9, 0.5), { c: AWRB[i * 2], p: [6.2 + i * 0.8, 7.3, -8.8] })),
          part(cyl(3, 3, 0.1, 34), { c: '#ff9ccb', t: '#ffd6e8', p: [5, 8.94, 5] }),
          // ゆかに ある 照明
          part(sph(0.9, 20, 14), { c: '#fff0b8', k: 1.5, p: [0, 1.3, 0] }),
          part(cyl(0.06, 0.06, 0.6, 8), { c: '#c98f56', p: [0, 0.3, 0] }),
        ],
        M_('#e8d8c8', { v: 1, r: 1 }),
      );
    fade(1);
    awIn(0.7, () => {
      g.position.set(O.x, Y, O.z);
      awAdd(g, { pop: 0 });
      P.pos.set(O.x, Y + 0.1, O.z + 5);
      P.vel.set(0, 0, 0);
      if (awP) (awP.x = O.x), (awP.y = Y), (awP.z = O.z);
    });
    awPlat({ x: O.x, z: O.z, y: Y, w: W, d: W, a: 0 });
    awIn(1.2, () => (fade(0), awSay('「おや、さかさまの 部屋じゃ。天じょうを 歩いておるぞい」')));
    range(5).forEach((i) =>
      awIn(2 + i * 0.3, () => awItem('pearl', V3(O.x + Math.cos(i * 1.26) * 6, Y + 0.7, O.z + Math.sin(i * 1.26) * 6), { n: 2 })),
    );
    awEach(() => {
      if (aw.t < 0.8) return;
      P.pos.x = clamp(P.pos.x, O.x - W + 1.6, O.x + W - 1.6);
      P.pos.z = clamp(P.pos.z, O.z - W + 1.6, O.z + W - 1.6);
      P.pos.y = clamp(P.pos.y, Y, Y + 4.4);
      aw.txt = `さかさまの 部屋　のこり ${Math.ceil(aw.L - aw.t)}`;
    });
    awEnd(() => {
      P.pos.copy(O).y += 0.3;
      P.vel.set(0, 0, 0);
      if (awP) (awP.x = O.x), (awP.y = O.y), (awP.z = O.z);
      fade(0);
    });
  },
  'mir par'() {
    aw.L = 50;
    const A = Object.keys(CRIT).filter((k) => !SWIM[CRIT[k][5]]),
      nw = A.filter((k) => !S.book[k]),
      L = [...nw.sort(() => Math.random() - 0.5).slice(0, 2), ...A.sort(() => Math.random() - 0.5)].slice(0, 6);
    let cur = null;
    awEnd(() => cur && (scene.remove(cur), P.mt ? (P.mt.q.visible = true) : 0, (hero.g.visible = true)));
    awSpots(6, 6, 17, 5, awAny).forEach((q, i) => {
      const k = L[i],
        m = npBub(1, 1),
        e = awAdd(m, { s: 1.7 }),
        c = awCrit(k, 1);
      c.scale.setScalar(0.8);
      c.position.y = -0.5;
      m.add(c);
      awEach((dt, t) => {
        m.position.set(q.x, q.y + 2 + Math.sin(t + i) * 0.25, q.z);
        c.rotation.y = t;
        if (e.t < 0.8 || !awNear(m.position, 2.8)) return;
        awDel(e);
        if (cur) scene.remove(cur);
        cur = awCrit(k, 1);
        cur.scale.setScalar(2);
        scene.add(cur);
        awPuff(m.position, 40, ['#e6dcff', '#fff', '#bfe4ff'], { s: 5 });
        awNote(AWC[i] + 12, 0.15);
        awSay(`${CRIT[k][0]}の すがたに なった！`);
        return false;
      });
    });
    awEach((dt, t) => {
      if (!cur) return;
      if (P.mt) P.mt.q.visible = false;
      hero.g.visible = false;
      const v = hyp(P.vel.x, P.vel.z);
      cur.position.set(P.pos.x, P.pos.y + (v > 1 && P.ground ? Math.abs(Math.sin(t * 10)) * 0.4 : 0), P.pos.z);
      cur.rotation.y = P.yaw;
    });
    awSay('泡に うつった すがたに、さわると なれるよ');
  },
  // ==== エルム ====
  'elm kan'() {
    if (awWet()) return awNoLand;
    aw.L = 120;
    const s = range(8).map((i) => i),
      c = [
        ['#ffb3d2', '#fff0f6'],
        ['#5faa4c', '#b8e47a'],
        ['#e0702e', '#ffc85a'],
        ['#dfeaf6', '#ffffff'],
      ][season()],
      L = range(8).map((i) => {
        const a = (i / 8) * TAU,
          q = V3(aw.o.x + Math.sin(a) * 9, 0, aw.o.z + Math.cos(a) * 9);
        q.y = awY(q.x, q.z);
        awGrow(awTree(...c), q, 1.2, 0.85);
        const e = awAdd(new T.Mesh(sph(0.55, 20, 14), M_(AWRB[i], { e: 0.7 })));
        e.m.position.set(q.x - Math.sin(a) * 1.6, q.y + 2, q.z - Math.cos(a) * 1.6);
        let cd = 0;
        awEach((dt) => {
          cd -= dt;
          if (cd > 0 || aw.t < 1.5 || !awNear(q, 2.9)) return;
          // さわるたびに、音が 1つ 上がる
          cd = 0.8;
          s[i] = (s[i] + 1) % 9;
          e.m.material = s[i] == 8 ? M_('#c8ccd4') : M_(AWRB[s[i]], { e: 0.7 });
          if (s[i] < 8) awNote(AWC[s[i]] + 12, 0.18, 0.5);
          else awSay('おやすみの 音');
        });
        return Object.assign(e, { q });
      });
    let n = 0,
      w = 2;
    awEach((dt) => {
      if ((w -= dt) > 0) return;
      w = 0.42;
      const i = n++ % 8;
      if (s[i] < 8) awNote(AWC[s[i]] + 12, 0.13, 0.5, 'sine'), awNote(AWC[s[i]], 0.05, 0.5, 'triangle');
      L[i].s = 1.6;
      awIn(0.25, () => (L[i].s = 1));
      awPuff(L[i].m.position, 4, [AWRB[s[i] % 8], '#fff'], { s: 1.5, vy: 2, g: 0 });
    });
    awSay('木に ふれると、実の 音が かわる。8つ ならべて 曲に しよう');
  },
  'elm oji'() {
    aw.L = 1e9;
    const q = awAt(15);
    const y0 = height(q.x, q.z) < 0 ? -0.3 : q.y,
      o = awTwin('oji', 7.5),
      s = ELS[season()][1],
      t_ = awMesh('thouse' + s, ({ tb, bb }) => [
        tb(
          [
            [0, 0, 0],
            [0.4, 5, 0.3],
            [0, 10, 0],
          ],
          [1.4, 1, 0.8],
          '#8a5f40',
          '#c9a070',
          16,
          16,
        ),
        bb(
          [
            [0, 15, 0, 3.6],
            [3, 13.6, 1, 2.6],
            [-3, 13.8, -1, 2.7],
            [0.4, 13.6, -3, 2.5],
            [-0.4, 13.6, 3, 2.5],
          ],
          s,
          '#ffffff',
          { k: 0.5 },
        ),
        part(cyl(3.4, 3.1, 0.34, 30), { c: '#c98f56', t: '#e2b47c', p: [0, 8, 0] }),
        ...range(14).map((i) =>
          part(cyl(0.07, 0.07, 1, 8), { c: '#fff6e0', p: [Math.cos(i * 0.449) * 3.2, 8.6, Math.sin(i * 0.449) * 3.2] }),
        ),
        part(box(2.4, 2, 2), { c: '#fff0d8', t: '#ffe0b8', p: [0, 9.2, -1.3] }),
        part(new T.ConeGeometry(2, 1.5, 4).rotateY(Math.PI / 4), { c: '#e8604a', t: '#ff9a7a', p: [0, 10.9, -1.3] }),
        part(box(0.8, 1.3, 0.1), { c: '#8a5f40', p: [0, 8.9, -0.26] }),
      ]);
    o.position.set(q.x, y0, q.z);
    o.rotation.y = aw.yaw + 0.5;
    awAdd(o);
    awGrow(t_, V3(q.x, y0 + 5, q.z), 3);
    awPlat({ x: q.x, z: q.z, y: y0 + 5.6, r: 7.5 });
    awPlat({ x: q.x, z: q.z, y: y0 + 13.2, r: 3.3 });
    range(6).forEach((i) => {
      const a = i * 1.05,
        p = V3(q.x + Math.sin(a) * 4.6, y0 + 6.8 + i * 1.2, q.z + Math.cos(a) * 4.6),
        m = awMesh('lf2', () => [part(sph(1.3, 18, 9), { c: '#6fc45a', t: '#c8f090', s: [1, 0.16, 1] })]);
      m.position.copy(p).y -= 0.2;
      awAdd(m);
      awPlat({ x: p.x, z: p.z, y: p.y, r: 1.5 });
    });
    awUp(21);
    awSay('島に 大樹が たった！ つぎの技を 出すまで のこるよ');
  },
  'elm par'() {
    if (!awIsle()) return awNoIsle;
    aw.L = 60;
    const s = P.mt?.ss ?? 0,
      cs = [
        ['#ff9ccb', '#ffd3e6', '#fff'],
        ['#ffe35a', '#8fd0ff', '#fff'],
        ['#ff8a3a', '#d8502a', '#ffc84a'],
        ['#cfe8ff', '#ffffff', '#b8a0f0'],
      ][s];
    let w = 0,
      n = 0;
    awEach((dt) => {
      if ((w -= dt) > 0 || n > 26 || hyp(P.vel.x, P.vel.z) < 2) return;
      w = 0.55;
      n++;
      const a = P.yaw + awR(-0.5, 0.5),
        q = V3(P.pos.x + Math.sin(a) * 9, 0, P.pos.z + Math.cos(a) * 9);
      q.y = awY(q.x, q.z);
      const m = npBub(1),
        e = awAdd(m, { s: 1, L: 9 });
      awEach((dt, t) => {
        if (!aw.M.includes(e)) return false;
        m.position.set(q.x, q.y + 1.5 + Math.sin(t + n) * 0.3, q.z);
        if (e.t < 0.3 || !awNear(m.position, 2.2)) return;
        awDel(e);
        awPuff(m.position, 16, [...cs, '#fff'], { s: 4 });
        awNote(AWC[n % 12] + 12, 0.1, 0.3, 'sine');
        sePaint(q.x, q.z, 9, s);
        awFlowers(q, 3.4, 12, cs);
        return false;
      });
    });
    awSay('泡を わって、お花で 地面に 絵を かこう');
  },
  // ==== カナデ ====
  'kan oji'() {
    if (!awWet()) return awNoSea;
    aw.L = 90;
    const g = new T.Group(),
      o = awTwin('oji', 5.4);
    o.scale.setScalar(5.4);
    g.add(o);
    const K_ = Object.keys(npcs)
        .filter((k) => npcs[k].g && !NPCS[k].ferry && !NPCS[k].boat && !NPCS[k].u && !NPCS[k].show && k != 'uru')
        .sort(() => Math.random() - 0.5)
        .slice(0, 5),
      M = K_.map((k, i) => {
        const m = npcs[k].g.clone(true),
          a = (i / 5) * TAU;
        m.traverse((q) => q.geometry && (q.geometry.userData.c = 1));
        m.visible = true;
        m.position.set(Math.sin(a) * 3, 4, Math.cos(a) * 3);
        m.rotation.y = a;
        const b = new T.Mesh(gasIns(i), M_('#ffffff', { v: 1, e: 0.12, r: 0.45 }));
        b.geometry.userData.c = 1;
        b.position.set(Math.sin(a) * 3.7, 5.3, Math.cos(a) * 3.7);
        g.add(m, b);
        return [m, b];
      });
    const s = GASS[U.night.value > 0.5 ? 1 : 0];
    let n = 0,
      ac = 0;
    awDrive(g, {
      sp: 13,
      top: 4,
      turn: 1.4,
      ok: awSW.ok,
      y: (x, z, t) => -0.3 + Math.sin(t) * 0.15,
      f: (m, v, dt, t) => {
        M.forEach(
          ([a, b], i) => (
            (a.position.y = 3.9 + Math.abs(Math.sin((n / 4) * Math.PI + i)) * 0.4),
            (b.rotation.z = Math.sin((n / 4) * Math.PI) * 0.3)
          ),
        );
        ac += Math.min(dt, 0.1);
        while (ac >= 15 / s.bpm) {
          ac -= 15 / s.bpm;
          gas = { L: { length: 6 }, s, st: 'go' };
          try {
            gasPlay(n++, ac);
          } finally {
            gas = null;
          }
          if (n % 8 == 0) awPuff(V3(m.position.x, m.position.y + 7, m.position.z), 4, GASC, { s: 3, vy: 3, g: 0, l: 1.5 });
        }
      },
    });
    if (Snd.x) for (const g of [Snd.mg, Snd.bs]) g.gain.setTargetAtTime(0, Snd.x.currentTime, 0.15);
    awEnd(() => Snd.x && [Snd.mg, Snd.bs].forEach((g) => g.gain.setTargetAtTime(Snd.bg, Snd.x.currentTime, 0.6)));
    awSay('住人たちが のりこんだ！ 船上コンサートの はじまり');
  },
  'kan par'() {
    aw.L = 60;
    const L = range(8).map((i) => awAt(8 + Math.cos(i * 0.45 - 1.6) * 4, (i - 3.5) * 2.7, 1.4 + i * 0.45));
    L.forEach((q, i) => {
      let e = null,
        w = 0;
      const mk = () => {
        const m = npBub(1);
        m.add(new T.Mesh(sph(0.34, 14, 10), dnGlow(AWRB[i], 0.9)));
        e = awAdd(m, { s: 1.05 });
      };
      mk();
      awEach((dt, t) => {
        if (!e) return void ((w -= dt) < 0 && mk());
        e.m.position.set(q.x, q.y + Math.sin(t + i) * 0.12, q.z);
        if (e.t < 0.4 || !awNear(q, 1.7, 5)) return;
        awDel(e);
        e = null;
        w = 1.4;
        awNote(AWC[i] + 12, 0.2, 0.9, 'sine');
        awNote(AWC[i] + 24, 0.05, 0.5, 'sine');
        awPuff(q, 14, [AWRB[i], '#fff'], { s: 3 });
      });
    });
    [0, 4, 7, 12].forEach((k, i) => awNote(k + 12, 0.1, 0.6, 'sine', i * 0.12));
    awSay('右へ 行くほど 高い音。割れても また ふくらむよ');
  },
  // ==== オジジ ====
  'oji par'() {
    if (!awWet()) return awNoSea;
    aw.L = 150;
    const g = new T.Group(),
      o = awTwin('oji', 5),
      b = npBub(1, 1);
    o.scale.setScalar(5);
    o.position.y = -2;
    b.scale.set(9, 8, 9);
    b.position.y = 2.5;
    g.add(o, b);
    awDrive(g, {
      sp: 10,
      top: 2.1,
      deep: 1,
      ky: 1.3,
      turn: 1.3,
      jump: 22,
      ok: (x, z) => height(x, z) < -6,
      y: (x, z, t) => lerp(0, Math.min(-2, height(x, z) + 3.2), sstep(1, 9, t)),
      f: (m, v, dt) => {
        aw.txt = `ふかさ ${Math.max(0, Math.round(-m.position.y))}m　ジャンプで うかぶ`;
        if (Math.random() < dt * 5)
          awPuff(V3(m.position.x + awR(-8, 8), m.position.y + 6, m.position.z + awR(-8, 8)), 2, ['#fff', '#cdf4ff'], {
            s: 0.5,
            vy: 3,
            g: -1,
            l: 2,
          });
      },
    });
    awLight(P.pos, '#fff0d0', 90, 34);
    const K_ = ['tai', 'aji', 'kumanomi', 'fugu'].filter((k) => FISH[k]);
    K_.forEach((k, i) => {
      const m = awMesh('fish' + k, () => fishGeo(k));
      m.geometry.computeBoundingSphere();
      awAdd(m, {
        s: 1.1 / m.geometry.boundingSphere.radius,
        f: (m, t) => {
          const a = t * 0.4 + i * 1.57;
          m.position.set(P.pos.x + Math.sin(a) * 11, P.pos.y + 1 + Math.sin(t + i * 2) * 2, P.pos.z + Math.cos(a) * 11);
          m.rotation.y = a + Math.PI / 2;
        },
      });
    });
    awSay('オジジの 島が、泡に つつまれて 海の底へ……');
  },
});
