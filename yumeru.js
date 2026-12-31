'use strict';
// 第8章「ねむれない ひつじと 終わらない 夢」と、ゆめひつじ ユメル
const freshYu = () => ({ yu: { best: {}, seen: {}, n: 0 } }); // best: ころころの さいこう記録、seen: 見た夢、n: ひらいた数
function cleanYu(o, f, num, obj) {
  Object.assign(f, freshYu());
  const y = obj(o.yu);
  for (const k of ['hana', 'umi', 'yuki', 'sora', 'shiro']) {
    const b = num(obj(y.best)[k], 1, 99999, 0);
    if (b) f.yu.best[k] = b;
  }
  for (const k in obj(y.seen)) if (/^[a-z]{2,8}$/.test(k)) f.yu.seen[k] = 1;
  f.yu.n = Math.round(num(y.n, 0, 99999, 0));
}
Object.assign(THEMES, {
  yume_hana: {
    bpm: 104,
    root: 2,
    seed: 811,
    sc: 'pen',
    dens: 0.7,
    now: 1,
    ch: [c7(0), c7(9, 'm'), c7(5), c7(7, '7')],
    ch2: [c7(5), c7(7, '7'), c7(4, 'm'), c7(9, 'm')],
    lead: ['triangle', 0, 0.05],
    bass: '1...5...1...5...',
    dr: { h: '..x...x...x...x.', k: 'x.......x.......' },
    arp: 2,
    bell: 1,
  },
  yume_umi: {
    bpm: 84,
    root: -2,
    seed: 823,
    sc: 'lyd',
    dens: 0.5,
    now: 1,
    ch: [c7(0), c7(2), c7(0), c7(7)],
    lead: ['sine', 12, 0.055],
    bass: '1.......5.......',
    arp: 2,
    bell: 1,
  },
  yume_yuki: {
    bpm: 116,
    root: 5,
    seed: 829,
    sc: 'maj',
    dens: 0.72,
    now: 1,
    ch: [c7(0), c7(5), c7(9, 'm'), c7(7, '7')],
    lead: ['triangle', 12, 0.045],
    bass: '1...5...1...5...',
    dr: { h: 'x.x.x.x.x.x.x.x.' },
    arp: 2,
    bell: 1,
  },
  yume_sora: {
    bpm: 96,
    root: -4,
    seed: 839,
    sc: 'who',
    dens: 0.55,
    now: 1,
    ch: [c7(0), c7(2), c7(5), c7(0)],
    lead: ['sine', 12, 0.055],
    bass: '1.....5.1.......',
    dr: { k: 'x.......x..x....' },
    arp: 2,
    bell: 1,
  },
  yume_shiro: {
    bpm: 80,
    root: 0,
    seed: 853,
    sc: 'pen',
    dens: 0.55,
    now: 1,
    ch: [c7(0), c7(4, 'm'), c7(5), c7(7, '7')],
    ch2: [c7(9, 'm'), c7(4, 'm'), c7(5), c7(7, '7')],
    lead: ['triangle', 12, 0.05],
    bass: '1.......5.......',
    arp: 4,
    bell: 1,
  },
});
// ---- 夢の中へ ----
function openYume(k, done) {
  if (Yume.on || G.yuGo) return;
  G.yuGo = 1;
  mountOff(1);
  if (panel) closePanel();
  fade(1);
  setTimeout(() => {
    yumeInit();
    G.yuGo = 0;
    dropStick();
    for (const c in K) K[c] = 0;
    Yume.start(k, (r) => {
      for (const c in K) K[c] = 0;
      resized = true;
      fade(1);
      setTimeout(() => fade(0), 60);
      done?.(r);
    });
    setTimeout(() => fade(0), 80);
  }, 520);
}
function stepYume(dt, draw) {
  tick++;
  stepPads(dt);
  Yume.step(dt, draw);
}

// ================ 第8章 ================
const CH8 = range(14).map((i) => 'y' + (i + 1));
const end8 = () => st('y14') == 2;
const yuAt = (dx = 0, dz = 0) => {
  yuP ||= landNear(CHERRY[0] + 11, CHERRY[1] + 12, 1.2);
  const x = yuP[0] + dx,
    z = yuP[1] + dz;
  return V3(x, height(x, z), z);
};
let yuP = null,
  yuG = null; // { g, me, eyeO, eyeC, ears }
// いま 夢から さめられない なかま
const YSLEEP = {
  momo: ['y1', 'y4', ['すう……すう……。もう ひとつ、おだんご……。', '（モモは、にこにこ しながら ねむっている）']],
  kani: ['y5', 'y6', ['ぶくぶくぶく……。あわの おふとん、さいこう……。', '（カニタは、はさみを ふりながら ねむっている）']],
  pen: ['y7', 'y8', ['すぴー……。つるつる、すいーっ……。', '（ペンは、おなかで すべる 夢を 見ているみたい）']],
  hoo: ['y9', 'y10', ['ホー……ウ……。星が、ひとつ……ふたつ……。', '（ホーは、羽の中に 顔を うずめて ねむっている）']],
};
const yuSleep = (k) => {
  const q = YSLEEP[k];
  return q && st(q[0]) >= 1 && st(q[1]) < 2 ? q : null;
};
// ユメルの すがた（頭・雲の からだ・足）
function buildYumeru(o) {
  const X = Moko(),
    h = X.headOf(0),
    w = new T.Mesh(X.woolOf(0).geometry, X.matF),
    legs = new T.Mesh(
      X.merge(
        X.LR((s) =>
          [0.34, -0.42].map((z) =>
            X.part(new T.CapsuleGeometry(0.13, 0.34, 5, 10), '#7a5f96', [s * 0.36, 0.27, z], { t: '#b79fd4' }),
          ),
        ).flat(),
      ),
      X.mat,
    );
  w.scale.set(0.74, 0.68, 0.88);
  w.position.y = 0.95;
  h.me.position.set(0, 1.02, 0.56);
  h.me.scale.setScalar(0.98);
  w.castShadow = legs.castShadow = true;
  o.add(w, legs, h.me);
  h.eyeC.visible = false;
  return { ...h, w };
}
function lambM(i) {
  const X = Moko(),
    m = new T.Mesh(X.lambGs[i % 3], X.matF);
  m.castShadow = true;
  m.scale.setScalar(0.8);
  return m;
}
Object.assign(NPCS, {
  yumeru: {
    n: 'ゆめひつじの ユメル',
    u: 1,
    get at() {
      const p = yuAt();
      return [p.x, p.z];
    },
    look: {},
    make: () => {
      const g = new T.Group(),
        c = new T.Group();
      g.add(c);
      yuG = { g, c };
      return g;
    },
    show: () => (st('y2') == 2 || st('y3') >= 1) && P.mt?.k != 'x_yume',
    get idle() {
      return end8()
        ? [
            'ふわあ……。きのうの 夢ではね、うぱが 空を ころがっていたよ。',
            'ねむるって、いいね。あしたが、ちょっと たのしみに なるんだ。',
          ]
        : ['……ひつじが、いっぴき。……ううん、やっぱり、いない。'];
    },
  },
});

// ---- 夢の中の あそび ---- G.mini として はじめ、めが さめたら もどる
const dreamGo = (k) => () => {
  const o = { txt: '', tgt: null, step() {}, end() {} };
  openYume(k, (r) => {
    if (G.mini == o || G.mini?.txt === '') r ? winMini() : G.mini.end();
  });
  return o;
};
// なつかしい品を、持ち主に かえす
const YSP = [
  [
    () => npcs.kame.g.position,
    'カメじいの 夢の かけら',
    [
      'きらきらの かけらの 中で、ちいさな カメが 空を とんでいる。',
      'カメじい「おお……これは、わしが 子どもの ころの 夢じゃ。なくしたと 思っとった」',
      'カメじい「……ほほ。わしは、ずっと 空を とびたかったんじゃったなあ」',
    ],
  ],
  [
    () => npcs.mogu.g.position,
    'モグの 夢の かけら',
    [
      'かけらの 中は、まっくら。……ううん、よく 見ると、宝石が 光っている。',
      'モグ「それ、おいらの！ まいばん、この 夢の つづきを 見るのが たのしみなんだ」',
      'モグ「さいきん 見られなくて、ヘンだなあって 思ってたんだよ」',
    ],
  ],
  [
    () => npcs.tanu.g.position,
    'ポンの 夢の かけら',
    [
      'かけらの 中で、お店に 長い 行列が できている。',
      'ポン「わっ、はずかしい！ ……でもね、いちばん 前に ならんでるのは、ほら、きみなんだ」',
      'ポン「夢って、だいじな人が ちゃんと 出てくるんだねえ」',
    ],
  ],
];
// こもりうた: 花の すずを、ユメルが うたった じゅんに ならす
const YSONG = [2, 4, 3, 1, 0, 2, 1],
  YNOTE = [523, 587, 659, 784, 880],
  YCOL = ['#ff8fb0', '#ffc05a', '#8fd88a', '#7ac0f8', '#b898f4'];
let yuBell = null;
const bellM = new T.MeshBasicMaterial({ vertexColors: true }); // 夜でも 色が わかるように
function lullGame() {
  const X = Moko(),
    c = yuAt();
  let lv = 0,
    i = 0,
    pi = 0,
    show = 1.2,
    on = -1;
  const need = () => [3, 5, 7][lv],
    L = YCOL.map((col, k) => {
      const a = (k - 2) * 0.62 + Math.PI * 0.2,
        x = c.x + Math.sin(a) * 6.4,
        z = c.z + Math.cos(a) * 6.4,
        m = new T.Mesh(
          X.merge([
            X.part(X.C(0.09, 0.12, 1.1, 8), '#4f9a52', [0, 0.55, 0]),
            X.part(new T.SphereGeometry(0.62, 18, 10, 0, TAU, 0, 1.75), col, [0, 1.35, 0], { t: '#ffffff' }),
            ...range(6).map((q) =>
              X.part(X.S(0.17, 9, 7), col, [Math.cos(q * 1.047) * 0.58, 1.2, Math.sin(q * 1.047) * 0.58], { t: '#ffffff' }),
            ),
            X.part(X.S(0.15, 10, 8), '#ffd84a', [0, 1.08, 0]),
          ]),
          bellM,
        );
      m.position.set(x, height(x, z), z);
      m.castShadow = true;
      scene.add(m);
      return m;
    }),
    ring = (k) => {
      L[k].userData.w = 1;
      Snd.note(YNOTE[k], 0, 1.1, 0.16);
      Snd.note(YNOTE[k] * 2, 0, 0.7, 0.05);
      puff(V3(L[k].position.x, L[k].position.y + 1.7, L[k].position.z), 14, [YCOL[k], '#fff'], { s: 2.4, vy: 3, g: 1 });
    };
  yuBell = L;
  const o = {
    txt: '',
    tgt: null,
    end: () => (L.forEach((m) => scene.remove(m)), (yuBell = null)),
    step(dt, t) {
      L.forEach((m) => {
        const w = (m.userData.w = Math.max(0, (m.userData.w || 0) - dt * 1.4));
        m.rotation.z = Math.sin(t * 22) * w * 0.28;
        m.scale.setScalar(1 + w * 0.16);
      });
      if (show > 0) {
        o.txt = 'ユメルの うたを 聞こう';
        if ((show -= dt) <= 0) {
          if (pi < need()) ring(YSONG[pi++]), (show = 0.72);
          else (pi = 0), Snd.play('ui');
        }
        return;
      }
      o.txt = `花の すずを ならそう ${i} / ${need()}`;
      const s = L.findIndex((m) => hyp(m.position.x - P.pos.x, m.position.z - P.pos.z) < 1.5);
      if (s == on) return;
      on = s;
      if (s < 0) return;
      ring(s);
      if (s != YSONG[i]) {
        Snd.play('no');
        toast('ユメル「……ちょっと ちがうみたい。もういちど うたうね」');
        i = pi = 0;
        show = 1.3;
        return;
      }
      if (++i < need()) return;
      i = pi = 0;
      if (++lv >= 3) return winMini();
      P.dance = 1;
      show = 2;
      toast(['', 'ユメル「そう……！ つづきは、たしか……」', 'ユメル「思い出した。さいごは、こう！」'][lv]);
    },
  };
  toast('花の すずに さわると、音が なるよ');
  return o;
}
// さいごの 2ひきとの おにごっこ
function lambGame() {
  const c = yuAt(),
    L = [0, 1].map((i) => {
      const m = lambM(i * 2),
        a = i * 2.6 + 0.6,
        [x, z] = landNear(c.x + Math.sin(a) * 22, c.z + Math.cos(a) * 22, 1);
      m.position.set(x, height(x, z), z);
      scene.add(m);
      return { m, a: 0, turn: 0, rest: i * 1.7, on: 1 };
    });
  const o = {
    txt: '',
    tgt: L[0].m.position,
    end: () => L.forEach((q) => scene.remove(q.m)),
    step(dt, t) {
      const F = L.filter((q) => q.on);
      o.txt = `つかまえた 子ひつじ ${2 - F.length}/2`;
      F.sort((a, b) => a.m.position.distanceTo(P.pos) - b.m.position.distanceTo(P.pos));
      o.tgt = F[0]?.m.position;
      for (const q of F) {
        const p = q.m.position,
          dx = p.x - P.pos.x,
          dz = p.z - P.pos.z,
          d = hyp(dx, dz) || 1;
        q.rest += dt;
        const tired = q.rest % 4 > 2.5;
        if ((q.turn -= dt) < 0) (q.turn = 0.5 + Math.random() * 0.6), (q.a = (Math.random() - 0.5) * 1.8);
        let w = Math.atan2(dx, dz) + q.a;
        if (hyp(p.x - c.x, p.z - c.z) > 40) w = Math.atan2(c.x - p.x, c.z - p.z) + q.a * 0.4;
        const v = d > 18 ? 0 : tired ? 4.4 : 9.4,
          x = p.x + Math.sin(w) * v * dt,
          z = p.z + Math.cos(w) * v * dt;
        if (height(x, z) > 0.6) (p.x = x), (p.z = z);
        if (v) q.m.rotation.y = w;
        p.y = height(p.x, p.z) + Math.abs(Math.sin(t * (v ? 14 : 3) + q.rest)) * (v ? 0.5 : 0.08);
        if (tired && v && Math.random() < dt * 5) puff(V3(p.x, p.y + 1.1, p.z), 1, ['#fff', '#cdeeff'], { s: 0.8, vy: 1 });
        if (d < 1.8 || p2near(p.x, p.y, p.z, 1.8)) {
          q.on = 0;
          scene.remove(q.m);
          Snd.play('win');
          puff(V3(p.x, p.y + 0.8, p.z), 34, ['#ffd0e2', '#dccdfb', '#fff'], { s: 4, vy: 5 });
          if (F.length == 1) return winMini();
          toast('子ひつじ「めえっ！ ……つかまっちゃった」');
        }
      }
    },
  };
  toast('子ひつじが 息ぎれしたところが チャンス！');
  return o;
}
// ねかしつけ
function sleepScene() {
  const c = yuAt(),
    L = range(8).map((i) => {
      const m = lambM(i),
        a = i * 0.785;
      m.position.set(c.x + Math.sin(a) * 3.4, 0, c.z + Math.cos(a) * 3.4);
      m.position.y = height(m.position.x, m.position.z);
      m.rotation.y = a + Math.PI;
      scene.add(m);
      return m;
    });
  P.pos.copy(yuAt(-2.5, 0.7)).add(V3(0, 0.1, 0));
  const o = { txt: '', tgt: null, step() {}, end: () => L.forEach((m) => scene.remove(m)) };
  yuDoze = 0;
  setTimeout(
    () =>
      scene7(
        [
          [0.1, () => capt('ふわふわの まくら。こもりうた。そして、もどってきた 子ひつじたち。')],
          [4, () => YSONG.forEach((k, i) => note_(YNOTE[k], i * 0.55, 1.6, 0.1))],
          [4.6, () => capt('ユメル「……みんなが、いる。あったかいなあ」')],
          [8.6, () => ((yuDoze = 0.6), capt('ユメル「ねえ。ぼくが ねむっちゃったら……だれが、みんなの ひつじを 数えるの？」'))],
          [13.4, () => capt('こひつじたち「めえ！（だいじょうぶ。こんやは、ぼくたちが 数えるよ）」')],
          [17.4, () => ((yuDoze = 1), capt('ユメル「……そっか。……じゃあ……すこし……だけ……」'))],
          [21.6, () => capt('')],
          [22.4, () => fade(1)],
        ],
        (t) => {
          const p = yuAt(),
            a = 0.5 + t * 0.045,
            R = 7.4 - t * 0.12;
          cam.position.set(p.x + Math.sin(a) * R, p.y + 2.7, p.z + Math.cos(a) * R);
          cam.lookAt(p.x, p.y + 1, p.z);
          P.yaw = Math.atan2(p.x - P.pos.x, p.z - P.pos.z);
        },
        () => G.mini == o && winMini(),
      ),
    300,
  );
  return o;
}
let yuDoze = 0; // 0 おきている、0.6 うとうと、1 ねむった
const YMG = {
  y4: { label: 'モモの 夢に 入る', go: dreamGo('hana') },
  y6: { label: 'カニタの 夢に 入る', go: dreamGo('umi') },
  y7: { label: '夢の かけらを とどける', go: () => spotGame(YSP, null, '夢の かけら'), r: 1e9 },
  y8: { label: 'ペンの 夢に 入る', go: dreamGo('yuki') },
  y9: { label: 'こもりうたを 思い出す', go: lullGame, r: 40 },
  y10: { label: 'ホーの 夢に 入る', go: dreamGo('sora') },
  y11: { label: '子ひつじを おいかける', go: lambGame, r: 120 },
  y12: { label: 'ユメルを ねかしつける', go: sleepScene, r: 60 },
  y13: { label: 'ユメルの 夢に 入る', go: dreamGo('shiro') },
};
for (const k in YMG) MG[k] = { r: 60, at: () => yuAt(), ...YMG[k], isle: 1, once: 1 };
const yq = (id, o) => mq(id, { npc: 'yumeru', ...(id == 'y1' ? {} : { need: ['y' + (id.slice(1) - 1)] }), ...o });
Object.assign(Qs, {
  y1: {
    npc: 'kero',
    end: 'momo',
    go: 1,
    n: 'おきない モモ',
    goal: 'うさぎの モモの ようすを 見に いく',
    need: ['h14'],
    pearls: 80,
    a: [
      'ケロ！ たいへんだケロ！ モモが、朝から ずーっと おきないんだケロ！',
      'ゆすっても、耳を くすぐっても、にこにこ わらって ねてるだけ……。',
      'うぱ、ちょっと 見てきてほしいケロ！',
    ],
    b: [
      'すう……すう……。',
      '（モモは、しあわせそうに ねむっている。ゆすっても、おきない）',
      'モモ「むにゃ……。お花見、まだ おわらないの……。かたづけても、かたづけても、ちらかるの……」',
      '（夢の中が、たいへんな ことに なっているみたい。……だれか、夢に くわしい人は いないかな）',
    ],
  },
  y2: {
    npc: 'kero',
    end: 'hoo',
    go: 1,
    n: 'ふくろうの ものしり話',
    goal: 'ふくろうの ホーに、夢の ことを 聞く',
    need: ['y1'],
    pearls: 80,
    a: [
      '夢が おわらない……？ ケロ、そんな話、聞いたことないケロ。',
      '夜に くわしいのは、やっぱり ふくろうの ホーだケロ。むかしの ことも、なんでも 知ってるケロ！',
    ],
    b: [
      'ホー。おわらない 夢、とな。……それは、ひつじを 数える者が いなくなった しるしじゃ。',
      '夢の世界には「ゆめひつじ」が おる。まいばん、みんなの 夢で 子ひつじを 10ぴき 数える。',
      '10ぴき 数えおわると、夢は きれいに かたづいて、朝が 来るのじゃ。',
      'その名を、ユメル。……星の きれいな夜、大桜の そばに おりてくると いう。行ってみなさい。',
    ],
  },
  y3: {
    npc: 'hoo',
    end: 'yumeru',
    go: 1,
    n: 'ねむれない ひつじ',
    goal: '夜の 大桜の そばで、ゆめひつじを さがす',
    need: ['y2'],
    pearls: 100,
    at: () => yuAt(),
    a: [
      'おお、もう 日が くれる。ちょうど よい夜じゃ。',
      '大桜の そばで、しずかに 耳を すましなさい。「ひつじが いっぴき……」と 聞こえるはずじゃ。',
    ],
    b: [
      '……ひつじが、いっぴき。……にひき。……ううん、いない。やっぱり、いない……。',
      'わっ！ き、きみ、ぼくが 見えるの？ ……あ、そっか。ぼくが おきてるからだ。',
      'ぼくは ユメル。みんなの 夢を おわらせる、ゆめひつじ。……なんだけど。',
      '数えるための 子ひつじが、10ぴきとも いなくなっちゃったの。だから、モモさんの 夢が おわらない。',
      '子ひつじは、きっと だれかの 夢の中に かくれてる。……でも ぼく、ひとりじゃ うまく ころがれなくて。',
    ],
  },
  y4: yq('y4', {
    n: 'モモの お花見',
    goal: 'ユメルと モモの 夢に 入って、ひつじを 10ぴき 数える',
    pearls: 160,
    a: [
      'ぼくの 毛はね、夢の中の ものが なんでも くっつくの。',
      'ころころ ころがって、ちらかった ものを くっつけると、毛玉から「夢の ひつじ」が 生まれる。',
      '夢の ひつじを 10ぴき 数えれば、ほんものの 子ひつじが いなくても、夢を おわらせられる……はず！',
      'きみは、せなかに のって！ いっしょに ころがろう！',
    ],
    b: [
      'すごい、すごい！ モモさんの 夢、ぴかぴかに かたづいたよ！',
      '（モモの 家の ほうから、「ふわあ、よく ねた！」と 声が 聞こえた）',
      'あっ、見て！ 桜の 花びらの かげに、ほんものの 子ひつじが 2ひき！ ……おかえり！',
      '……あれ？ この子たち、なんだか 目を そらすの。どうしたのかな。',
    ],
  }),
  y5: {
    npc: 'yumeru',
    n: 'ふわふわの まくら',
    goal: '「ゆめの わたげ」を あつめる',
    need: ['y4'],
    pearls: 120,
    o: 'yuwata',
    item: 'y8_cap',
    pts: () => scatter(808, yuAt().x, yuAt().z, 60, 8),
    a: [
      'つぎは、カニの カニタさん。海の 夢で ぶくぶく ねむってる。',
      'でも、海の 夢は ふかいから……ぼくたちも、しっかり ねむらないと 入れないの。',
      '草原に、ぼくの「ゆめの わたげ」が とんでいっちゃってるんだ。あつめて、まくらを つくろう！',
    ],
    b: [
      'ふわふわ、もこもこ……。できた！ とくせいの まくら！',
      'のこった わたげで、きみの ナイトキャップも つくったよ。ねるときは、これを かぶってね。',
      '……え？ ぼく？ ぼくは いいの。ゆめひつじは、ねむらないから。',
    ],
  },
  y6: yq('y6', {
    n: 'カニタの 海の中',
    goal: 'カニタの 夢に 入って、ひつじを 10ぴき 数える',
    pearls: 180,
    a: [
      'まくら、よし。きみ、よし。……カニタさんの 夢へ、しゅっぱつ！',
      '海の中は ふわふわ うくから、ぽよんって とぶと たかーく とべるよ。',
    ],
    b: [
      'ぷはあっ。……カニタさん、「いい湯だった」だって。お風呂の 夢だったのかな？',
      'さんごの かげから、子ひつじが 2ひき 出てきたよ！ これで 4ひき。',
      '……ねえ、うぱ。子ひつじたち、ぼくの 顔を 見て、ひそひそ 話してるの。……ぼく、きらわれちゃったのかな。',
    ],
  }),
  y7: yq('y7', {
    n: '夢の わすれもの',
    goal: '「夢の かけら」を 3人の 持ち主に とどける',
    pearls: 160,
    at: () => YSP[0][0](),
    a: [
      '夢を かたづけるとき、かけらが こぼれちゃうことが あるの。',
      'これは、カメじいさんと、モグさんと、ポンさんの 夢の かけら。',
      'かけらが ないと、おなじ 夢の つづきが 見られないんだ。……とどけてあげたいな。',
    ],
    b: [
      'みんな、よろこんでくれた？ ……よかったあ。',
      '夢って、そんなに いいものなんだね。……ぼくは 見たこと ないから、わからないけど。',
      '……ううん、なんでもない！ つぎは、ペンさんの 夢だよ！',
    ],
  }),
  y8: yq('y8', {
    n: 'ペンの 雪の夜',
    goal: 'ペンの 夢に 入って、ひつじを 10ぴき 数える',
    pearls: 200,
    a: [
      'ペンさんの 夢は、雪の夜の おまつり。つるつる すべるから、気をつけて！',
      '坂を くだると、びゅーんって はやくなるよ。……ちょっと、たのしみ。',
    ],
    b: [
      'あははっ！ さいごの 坂、すごかったね！ ぼく、あんなに わらったの はじめて！',
      'プレゼントの かげに、子ひつじが 2ひき。これで 6ぴき！',
      '……わらったら、なんだか 目の おくが しょぼしょぼ するの。へんなの。',
    ],
  }),
  y9: yq('y9', {
    n: 'こもりうた',
    goal: '花の すずを ならして、わすれた こもりうたを 思い出す',
    pearls: 160,
    item: 'y8_horn',
    a: [
      'むかしね、ぼくの おかあさんが うたってくれた こもりうたが あるの。',
      'みんなに うたってあげたいのに、とちゅうまでしか 思い出せなくて……。',
      'ぼくが うたうから、おなじ じゅんに、花の すずを ならしてみて。つづきを 思い出せるかも！',
    ],
    b: [
      '……思い出した。ぜんぶ、思い出したよ！',
      'これね、ぼくを ねかせる ための うただったんだ。……でも ぼく、おかあさんが うたってる あいだも、ずっと おきてた。',
      'おしごと、おぼえなくちゃって。……いちども、ねむらなかったんだ。',
    ],
  }),
  y10: yq('y10', {
    n: 'ホーの 星空',
    goal: 'ホーの 夢に 入って、ひつじを 10ぴき 数える',
    pearls: 220,
    a: [
      'ホーさんの 夢は、星空の いちばん 上。ぽよん ぽよんって はずむよ！',
      'ながれ星が おちたら、いそいで ひろおう。……ぼくの ねがいごと？ えへへ、ないしょ。',
    ],
    b: [
      'ホーさん、「星が ちゃんと ならんだ」って、うれしそうに おきたよ。',
      '月の うらから、子ひつじが 2ひき。これで 8ぴき！ あと 2ひき……。',
      '……あっ！ いま、草の かげで、だれか「めえ」って 言った！？',
    ],
  }),
  y11: yq('y11', {
    n: 'かくれた わけ',
    goal: 'にげる 子ひつじを 2ひき つかまえる',
    pearls: 200,
    a: [
      'さいごの 2ひきだ！ ……ま、まって！ なんで にげるの！？',
      'うぱ、おねがい。あの子たちを つかまえて！ ぼく、わけを 聞きたいの。',
    ],
    b: [
      'めえ……。（ごめんなさい。ぼくたち、まいごじゃ なかったの）',
      'めえ、めえ。（じぶんで かくれたの。だって ユメル、千の 夜、いちども ねてないんだもん）',
      '（数える ひつじが いなかったら、ユメルも おやすみ できると 思って……）',
      'ユメル「……ぼくの、ため？ ……ぼく、きらわれたんじゃ、なかったの？」',
      'めえーーっ！（だいすきだから、だよ！）',
      'ユメル「……う。……うえええん。ごめんね、ごめんね。気づかなくて……」',
    ],
  }),
  y12: yq('y12', {
    n: 'まっしろな 夢',
    goal: 'まくらと こもりうたで、ユメルを ねかしつける',
    pearls: 200,
    a: ['あのね、うぱ。……ぼく、ねむってみたい。', 'でも、どうやって ねむるのか、わからないの。……てつだって、くれる？'],
    b: [
      '……すう……すう……。',
      '（ユメルが、ねむった。千と 一ばんめの 夜に、はじめて）',
      '（……でも、ユメルの 夢は まっしろ。なにも ない。だって、夢の 作りかたを 知らないから）',
      'めえ！（うぱ、おねがい！ ユメルに、はじめての 夢を 作ってあげて！）',
    ],
  }),
  y13: yq('y13', {
    n: 'はじめての 夢',
    goal: 'まっしろな 夢に、うぱの 思い出で いろを つける',
    pearls: 400,
    items: ['y8_cape'],
    a: [
      '……すう……。（ユメルの 夢の 入口が、白く 光っている）',
      'めえ。（なにを 入れたら いいのかな？ ……うぱの、だいじな 思い出は どう？）',
      '（さくらの島。海の都。雲の王国。遺跡に、月に、千年まえに、とおい星。……ぜんぶ、つれていこう！）',
    ],
    b: [
      '……ん。……ふわあ……。',
      '……うぱ。ぼく、見たよ。夢を、見た。',
      'さいしょは まっしろで、ちょっと こわかった。でも、きみが ころころって 来て、お花が さいて、海が できて……。',
      '会ったことのない 人たちが、みんな きみに 手を ふってた。……あれが、きみの 旅なんだね。',
      'ぼく、夢が どうして だいじなのか、やっと わかったよ。……ありがとう。',
    ],
  }),
  y14: {
    npc: 'yumeru',
    go: 1,
    n: 'おはよう、ユメル',
    goal: 'ユメルと 朝ごはんを 食べる',
    need: ['y13'],
    pearls: 500,
    at: () => yuAt(),
    a: [
      '朝って、こんなに まぶしいんだね。ぼく、朝に おきたの、はじめて！',
      '……くんくん。いいにおい。モモさんたちが、大桜の下で 呼んでるよ！',
    ],
    b: [
      'おなか いっぱい……。ねえ、うぱ。ぼく、いいこと 思いついたの。',
      'こんどは、おきている みんなにも 夢を 見せてあげたい。きみと いっしょに！',
      '島の ものを くっつけて、まぜて、ぱっと ひらく。……名づけて「ゆめびらき」！',
      'いつでも 呼んでね。ぼくの せなか、きみの ために あけておくから。',
      '……あ、でも、おひるねの あとでね。ふわあ……。',
    ],
  },
});
Object.assign(ONS, {
  y3: () => ((S.time = 0.66), toast('あたりが、しずかな 夜に なった')),
  y14: () => setTimeout(breakfast, 500),
});
for (const k of ['y4', 'y6', 'y7', 'y8', 'y9', 'y10', 'y11', 'y12', 'y13'])
  ONS[k] = () => setTimeout(() => st(k) == 1 && !G.mini && !P.room && startMini(k), 420);
for (const k of ['y4', 'y6', 'y8', 'y10'])
  ONR[k] = () => {
    const c = yuAt(2, 1.5),
      L = [0, 1].map((i) => lambM(i + CH8.indexOf(k)));
    L.forEach((m, i) => (m.position.copy(yuAt(1.8 + i * 1.3, 2.2)), (m.rotation.y = 0.6), scene.add(m)));
    puff(V3(c.x, c.y + 1, c.z), 40, ['#ffd0e2', '#dccdfb', '#fff'], { s: 3, vy: 4 });
    setTimeout(() => L.forEach((m) => (puff(m.position, 14, ['#fff', '#dccdfb'], { s: 2, vy: 3 }), scene.remove(m))), 9000);
  };
ONR.y14 = () => {
  giveFurn('nui_yume');
  register('x_yume', 1);
  setTimeout(() => mountUp('x_yume'), 900);
};
// 大桜の下の 朝ごはん
function breakfast() {
  const [cx, cz] = landNear(CHERRY[0] - 8, CHERRY[1] + 13, 1.2),
    X = Moko(),
    A = (a, r) => V3(cx + Math.sin(a) * r, height(cx + Math.sin(a) * r, cz + Math.cos(a) * r), cz + Math.cos(a) * r),
    G_ = new T.Group(),
    K_ = ['momo', 'kani', 'pen', 'hoo', 'kero', 'yumeru'],
    was = K_.map((k) => [npcs[k].g.position.clone(), npcs[k].yaw]);
  S.time = 0.04;
  mountOff(1);
  const food = [
    X.part(X.C(3.1, 3.1, 0.06, 40), '#ffe4ec', [0, 0.05, 0]),
    X.part(X.C(2.7, 2.7, 0.07, 40), '#fffaf4', [0, 0.055, 0]),
    X.part(X.C(1.15, 1.25, 0.34, 28), '#c98f5a', [0, 0.22, 0], { t: '#e8b888' }),
    ...range(3).map((i) =>
      X.part(X.C(0.42 - i * 0.02, 0.42, 0.1, 22), '#f0b860', [-0.3, 0.46 + i * 0.11, 0.1], { t: '#ffe0a0' }),
    ),
    X.part(X.B(0.16, 0.08, 0.16), '#fff6b8', [-0.3, 0.76, 0.1]),
    X.part(X.S(0.24, 14, 10), '#ff6a7a', [0.45, 0.52, -0.25], { t: '#ffa0a8' }),
    X.part(X.S(0.22, 14, 10), '#ffb03a', [0.62, 0.5, 0.15], { t: '#ffd88a' }),
    ...range(6).map((i) =>
      X.part(X.C(0.13, 0.1, 0.24, 12), ['#8fd0f0', '#ffb0c8', '#c8e89a'][i % 3], [
        Math.sin(i * 1.047 + 0.4) * 1.9,
        0.2,
        Math.cos(i * 1.047 + 0.4) * 1.9,
      ]),
    ),
  ];
  const m = new T.Mesh(X.merge(food), X.mat);
  m.receiveShadow = m.castShadow = true;
  G_.add(m);
  G_.position.set(cx, height(cx, cz) + 0.02, cz);
  const L = range(10).map((i) => {
    const q = lambM(i);
    q.position.copy(A(i * 0.628 + 0.3, 6.2));
    q.rotation.y = i * 0.628 + 0.3 + Math.PI;
    q.scale.setScalar(0.7);
    return q;
  });
  scene.add(G_, ...L);
  K_.forEach((k, i) => {
    const n = npcs[k],
      a = i * 0.898 + 0.9;
    n.g.position.copy(A(a, 3.9));
    n.g.rotation.y = n.yaw = a + Math.PI;
  });
  P.pos.copy(A(0, 3.9)).add(V3(0, 0.1, 0));
  P.yaw = Math.PI;
  P.dance = 0;
  G.yuEat = 1;
  yuDoze = 0;
  scene7(
    [
      [0.1, () => capt('大桜の下。みんなで かこむ、朝ごはん。')],
      [4, () => capt('モモ「ユメルくん、ホットケーキ たべる？」　ユメル「ほっと……けーき？」')],
      [8.6, () => (chime7(), capt('ユメル「……！！　夢みたい！」'))],
      [12.4, () => ((P.dance = 4), capt('カニタ「それ、いちばんの ほめことばだな！」　ペン「おかわり あるよー！」'))],
      [17, () => capt('子ひつじたち「めえ！」「めえー！」　……ひつじが、10ぴき。ぜんぶ、ここに いる。')],
      [21.6, () => capt('')],
      [22.2, () => fade(1)],
      [
        22.9,
        () => {
          scene.remove(G_, ...L);
          K_.forEach((k, i) => (npcs[k].g.position.copy(was[i][0]), (npcs[k].yaw = was[i][1])));
          P.pos.copy(yuAt(2.2, 2.2)).add(V3(0, 0.1, 0));
          G.yuEat = 0;
          capt('');
        },
      ],
    ],
    (t) => {
      const a = 0.35 + t * 0.05,
        R = 10.5 - Math.min(2.5, t * 0.2),
        y = height(cx, cz);
      cam.position.set(cx + Math.sin(a) * R, y + 4.4, cz + Math.cos(a) * R);
      cam.lookAt(cx, y + 1.1, cz);
      if (t < 22) L.forEach((q, i) => (q.position.y = A(i * 0.628 + 0.3, 6.2).y + Math.abs(Math.sin(t * 4 + i)) * 0.22));
    },
    () => (toast('ユメルに 話しかけよう'), hud()),
  );
}
// ---- 毎フレーム ----
function stepYumeru(dt, t) {
  if (!yuG || !yuG.g.visible || !(NPCS.yumeru.show() || G.yuEat)) return;
  if (!yuG.me) Object.assign(yuG, buildYumeru(yuG.c));
  const slp = yuDoze == 1 || (st('y12') == 2 && st('y13') < 2),
    c = slp || (yuDoze > 0 ? t % 1.6 < 0.9 : t % 4.4 < 0.13);
  yuG.eyeO.visible = !c;
  yuG.eyeC.visible = c;
  yuG.me.rotation.x = slp ? 0.16 + Math.sin(t * 1.5) * 0.05 : Math.sin(t * 1.3) * 0.03;
  yuG.ears.forEach((e, i) => (e.rotation.z = (i ? -1 : 1) * (0.35 + Math.sin(t * 1.9 + i) * 0.06)));
  if (slp && Math.random() < dt * 1.1)
    puff(V3(yuG.g.position.x, yuG.g.position.y + 2.5, yuG.g.position.z), 1, ['#c8a0f0', '#fff'], {
      s: 0.4,
      vy: 0.9,
      g: -0.05,
      l: 2,
      sz: 0.24,
    });
}
// ユメルと おはなし: 見おわった 夢に、もういちど 入れる
function yumeTalk() {
  say(
    'ゆめひつじの ユメル',
    [NPCS.yumeru.idle[(Math.random() * 2) | 0], 'どうする？ なつかしい 夢に、もういちど 入ってみる？'],
    [
      ...[
        ['hana', 'モモの お花見'],
        ['umi', 'カニタの 海の中'],
        ['yuki', 'ペンの 雪の夜'],
        ['sora', 'ホーの 星空'],
        ['shiro', 'まっしろな 夢'],
      ].map(([k, n]) => [
        n +
          (S.yu.best[k]
            ? `（${Math.floor(S.yu.best[k] / 60)}分${String(Math.floor(S.yu.best[k] % 60)).padStart(2, '0')}秒）`
            : ''),
        () => openYume(k, (r) => r && ((S.pearls += 30), toast('ころころ せいこう！ しんじゅ +30'), hud(), save(1))),
      ]),
      ['またね', 0],
    ],
  );
}
// ---- でんせつの なかま・かざり・きせかえ ----
FORMS.yume = () => [
  part(sph(0.46, 20, 14), { c: '#e2d0fb', t: '#fff6fc', p: [0, 0.62, -0.06], s: [1, 0.92, 1.14] }),
  part(sph(0.3, 16, 12), { c: '#fbd3e6', t: '#fff6fc', p: [0.24, 0.72, -0.3] }),
  part(sph(0.3, 16, 12), { c: '#cfdcfd', t: '#fff6fc', p: [-0.24, 0.7, -0.28] }),
  part(sph(0.32, 16, 12), { c: '#e2d0fb', t: '#fff6fc', p: [0, 1.12, 0.3] }),
  part(sph(0.28, 18, 13), { c: '#ffe2cf', t: '#fff4ea', p: [0, 1.02, 0.5], s: [1, 0.92, 0.85] }),
  part(sph(0.14, 12, 9), { c: '#fff6ee', p: [0, 0.94, 0.68], s: [1.15, 0.8, 0.7] }),
  part(sph(0.035, 8, 6), { c: '#f08aa4', p: [0, 0.98, 0.78] }),
  ...[-1, 1].flatMap((s) => [
    part(tor(0.045, 0.01, 5, 10, Math.PI), { c: '#4a2f62', p: [s * 0.12, 1.06, 0.73], r: [0, 0, Math.PI] }),
    part(tor(0.15, 0.06, 8, 20, 4.6), { c: '#f5b83c', t: '#ffeeb0', p: [s * 0.36, 1.14, 0.32], r: [0, Math.PI / 2, 0.6] }),
    part(sph(0.13, 10, 8), { c: '#fbe3d6', p: [s * 0.36, 0.98, 0.48], s: [1.2, 0.5, 0.45], r: [0, 0, -s * 0.4] }),
    ...[0.18, -0.26].map((z) => part(new T.CapsuleGeometry(0.075, 0.2, 4, 8), { c: '#7a5f96', p: [s * 0.2, 0.17, z] })),
  ]),
];
MYTH.x_yume = [
  'ゆめひつじのユメル',
  'meadow',
  '',
  '',
  '',
  'yume',
  '#e2d0fb',
  '#ffe2cf',
  '第8章のさいごに 会える。千と一ばんめの夜に、はじめて ねむった子',
];
stFurn('x_yume');
FURN.nui_yume = Object.assign(['ユメルの ぬいぐるみ', null, 0.35, () => FORMS.yume().map((q) => q.scale(0.5, 0.5, 0.5))], {
  cat: 'prize',
});
ITEMS.y8_cap = ei('ゆめの ナイトキャップ', 'head', (f) =>
  f(
    'head',
    grp(
      mesh(tor(0.41, 0.085, 10, 34), M_('#fffaf4', { r: 0.9 }), [0, 0.3, -0.02], [Math.PI / 2 - 0.12, 0, 0]),
      mesh(sph(0.42, 26, 16), M_('#8a78d8', { r: 0.8 }), [0, 0.36, -0.03], 0, [1, 0.72, 1]),
      mesh(
        curve(
          [
            [0, 0.58, -0.04],
            [0.16, 0.86, -0.1],
            [0.42, 0.88, -0.14],
            [0.6, 0.62, -0.12],
          ],
          0.13,
        ),
        M_('#8a78d8', { r: 0.8 }),
      ),
      mesh(sph(0.13, 16, 12), M_('#ffe27a', { e: 0.35 }), [0.62, 0.52, -0.12]),
      rg(5).map((i) =>
        mesh(
          star(0.05, 0.022),
          M_('#ffe27a', { e: 0.8 }),
          [Math.sin(i * 1.257 + 0.5) * 0.4, 0.46 + (i % 2) * 0.08, Math.cos(i * 1.257 + 0.5) * 0.4 - 0.03],
          [0, i * 1.257 + 0.5, 0],
        ),
      ),
    ),
  ),
);
ITEMS.y8_horn = ei('ゆめひつじの つの', 'head', (f) =>
  f(
    'head',
    grp(
      LRm((s) =>
        grp(
          mesh(
            curve(
              rg(14).map((i) => {
                const a = -0.7 + i * 0.4,
                  R = 0.24 * (1 - i * 0.045);
                return [s * (0.44 + i * 0.016), 0.3 + Math.cos(a) * R, 0.06 + Math.sin(a) * R];
              }),
              0.062,
            ),
            M_('#f5bd4c', { r: 0.4 }),
          ),
          mesh(sph(0.16, 16, 12), M_('#f0e2ff', { r: 0.95 }), [s * 0.24, 0.42, 0.06], 0, [1.2, 0.8, 1]),
        ),
      ),
      mesh(sph(0.19, 18, 13), M_('#fff0f8', { r: 0.95 }), [0, 0.46, 0.08], 0, [1.15, 0.8, 1]),
    ),
  ),
);
ITEMS.y8_cape = ei('もこもこの ゆめケープ', 'back', (f) =>
  f(
    'torso',
    grp(
      mesh(
        new T.CylinderGeometry(0.3, 0.6, 0.5, 30, 1, true, Math.PI - 1.35, 2.7),
        M_('#cdb8f4', { d: 1, r: 0.95 }),
        [0, 0.52, -0.02],
      ),
      mesh(
        curve(
          rg(15).map((i) => {
            const a = Math.PI - 1.35 + (i / 14) * 2.7;
            return [Math.sin(a) * 0.6, 0.28 + Math.sin(i * 1.4) * 0.012, Math.cos(a) * 0.6 - 0.02];
          }),
          0.085,
        ),
        M_('#fff4fb', { r: 1 }),
      ),
      mesh(tor(0.3, 0.095, 10, 30), M_('#fff4fb', { r: 1 }), [0, 0.76, 0], [Math.PI / 2 + 0.1, 0, 0]),
      mesh(sph(0.06, 12, 9), M_('#ffd23a', { e: 0.5 }), [0, 0.72, 0.36]),
      [
        [-0.32, 0.5, 0.3],
        [0.1, 0.42, -0.1],
        [0.36, 0.56, 0.2],
      ].map(([a, y, r]) => {
        const q = Math.PI + a * 2.4,
          R = 0.6 - (y - 0.28) * 0.6;
        return mesh(
          star(0.07, 0.03),
          M_('#ffe27a', { e: 0.8 }),
          [Math.sin(q) * R * 1.03, y, Math.cos(q) * R * 1.03 - 0.02],
          [0, q, r],
        );
      }),
    ),
  ),
);
