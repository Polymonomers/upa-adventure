// 第4章と第5章のタスク。あつめるだけでなく、それぞれ遊び方がちがう
const note_ = (f, t = 0, l = 0.4, v = 0.13) => Snd.note(f, (Snd.x?.currentTime || 0) + t, l, v, 'triangle');
const pressed = () => {
  if (In.jump > 0 || (P2.on && P2.In.jump > 0)) return (In.jump = P2.In.jump = 0), true;
  return false;
};
const face = (x, z) => ((P.yaw = Math.atan2(x - P.pos.x, z - P.pos.z)), (Cam.zoom = P.yaw + Math.PI || 0.001));
function startMini(id) {
  mountOff(1);
  G.mini?.end();
  G.mini = MG[id].go();
  G.mini.id = id;
  const end = G.mini.end;
  G.mini.end = () => (end?.(), (G.mini = null), (G.tense = 0), ($('#beat').hidden = true), hud());
  Snd.play('got');
}
function winMini() {
  const id = G.mini.id,
    first = !S.mini[id];
  S.mini[id] = 1;
  G.mini.end();
  P.dance = 3;
  Snd.play('win');
  puff(P.pos, 60, ['#ff8fb5', '#ffe27a', '#8be8ff', '#fff'], { s: 5, vy: 6, sz: 0.26, l: 1.4 });
  if (st(id) == 1) toast('せいこう！ ' + NPCS[who(Qs[id])].n + 'に ほうこくしよう！');
  else if (!first) (S.pearls += 15), toast('せいこう！ しんじゅ +15');
  hud();
  save(1);
}
function miniNear(c, D) {
  if (!dimOf(P.pos.x)) {
    // 島の上の ちょうせん（第8章）
    hirakuNear(c, D);
    oroNear(c, D);
    denNear(c, D);
    for (const id in MG)
      if (MG[id].isle && !G.mini && st(id) == 1 && !S.mini[id]) {
        const p = MG[id].at();
        c(D(p.x, p.y, p.z) - 1.6, MG[id].label, () => startMini(id));
      }
    return;
  }
  if (G.mini) return G.mini.near?.(c, D);
  if (DNX?.k == 'x_moc') denNear(c, D); // 月の モチヅキ
  perNear(c);
  // はじめる前でも、かがみは まわせる（まわすと はじまる）
  if (mir && st('u4') == 1 && !S.mini.u4)
    mir.forEach((m) =>
      c(D(m.position.x, m.position.y, m.position.z) - 0.6, 'かがみを まわす', () => (startMini('u4'), turnMir(m))),
    );
  for (const id in MG)
    if (st(id) && !(MG[id].once && S.mini[id]) && !(inPast6() && gone())) {
      const p = MG[id].at();
      c(D(p.x, p.y, p.z) - 0.2, st(id) == 1 && !S.mini[id] ? MG[id].label : 'もういちど ' + MG[id].label, () => startMini(id));
    }
}
function stepMini(dt, t) {
  for (const id in MG) MG[id].idle?.(dt, t, st(id));
  const m = G.mini;
  if (!m) return;
  if (
    P.ride ||
    P.room ||
    (!dimOf(P.pos.x) && !MG[m.id].isle) ||
    hyp(P.pos.x - MG[m.id].at().x, P.pos.z - MG[m.id].at().z) > (MG[m.id].r || 60)
  ) {
    m.end();
    return void toast('ちょうせんを やめたよ。いつでも もういちど できるよ');
  }
  if (!talk.on && !panel && $('#get').hidden) m.step(dt, t);
}
// ---- 音に合わせて押すあそび（ロケットの点火、もちつき） ----
function beatGame({ n, need, gap, scale, title, on, face: f }) {
  const N = [];
  let T0 = 2.4;
  for (let i = 0; i < n; i++) N.push({ t: T0, f: scale[i % scale.length] }), (T0 += gap(i));
  let now = 0,
    hit = 0,
    fl = 0,
    msg = '';
  $('#beat').hidden = false;
  const c = $('#beat canvas'),
    g = c.getContext('2d');
  if (f) face(f.x, f.z);
  const o = {
    hold: 1,
    txt: '',
    step(dt) {
      now += dt;
      fl -= dt;
      const p = pressed(),
        k = N.find((q) => !q.s);
      if (k && now > k.t + 0.24) (k.s = 2), (msg = 'あっ……'), (fl = 0.5);
      if (p && k && k.t - now < 0.45) {
        const e = Math.abs(k.t - now);
        k.s = e < 0.24 ? 1 : 2;
        if (k.s == 1) {
          hit++;
          msg = e < 0.09 ? 'さいこう！' : 'いいね！';
          note_(k.f, 0, 0.35, 0.16);
          note_(k.f * 1.5, 0.05, 0.3, 0.08);
          hero.sqv = 4;
          on?.(hit, 1);
        } else {
          msg = 'おっと！';
          Snd.play('no');
          on?.(hit, 0);
        }
        fl = 0.5;
      }
      g.clearRect(0, 0, 640, 150);
      g.fillStyle = 'rgba(11,79,92,.86)';
      g.beginPath();
      g.roundRect(4, 34, 632, 84, 42);
      g.fill();
      g.lineWidth = 8;
      g.strokeStyle = fl > 0 && msg != 'おっと！' && msg != 'あっ……' ? '#ffe27a' : '#fff';
      g.beginPath();
      g.arc(96, 76, 34 + Math.max(0, fl) * 10, 0, TAU);
      g.stroke();
      for (const q of N) {
        const x = 96 + (q.t - now) * 230;
        if (q.s == 1 || x > 660 || x < 20) continue;
        g.globalAlpha = q.s ? 0.3 : 1;
        g.fillStyle = '#ff8fb5';
        g.beginPath();
        g.arc(x, 76, 25, 0, TAU);
        g.fill();
        g.lineWidth = 5;
        g.strokeStyle = '#fff';
        g.stroke();
        g.globalAlpha = 1;
      }
      g.textAlign = 'center';
      g.lineWidth = 8;
      g.strokeStyle = '#0b4f5c';
      g.fillStyle = '#ffe27a';
      g.font = '26px "Mochiy Pop One",sans-serif';
      const s = fl > 0 ? msg : title;
      g.strokeText(s, 320, 26);
      g.fillText(s, 320, 26);
      g.fillStyle = '#fff';
      g.font = '900 20px "Zen Maru Gothic",sans-serif';
      g.strokeText(`${hit} / ${need}`, 320, 144);
      g.fillText(`${hit} / ${need}`, 320, 144);
      if (now > N[n - 1].t + 0.9) {
        if (hit >= need) return winMini();
        const id = o.id;
        o.end();
        Snd.play('no');
        say(
          'おしい！',
          [`${hit}回 せいこう。あと ${need - hit}回だったよ！`],
          [
            ['もういちど', () => startMini(id)],
            ['あとで', 0],
          ],
        );
      }
    },
  };
  return o;
}

// ---- 1. たいまつリレー ----
let bats;
function torchGame() {
  let i = Math.min(6, S.mini.u2 ? 0 : S.mini.lit || 0),
    fire = 0;
  const all = [...TORCH, [0, 0]],
    fl = flameG(),
    MAX = 11,
    src = () => (i ? RU(...all[i - 1]) : RU(0, 84));
  if (S.mini.u2) uDim?.forEach((f) => (f.visible = false));
  scene.add(fl);
  bats = range(4).map((k) => {
    const m = new T.Mesh(merge(critGeo('hikarikomo')), M_('#ffffff', { v: 1, e: 0.3, ec: '#8be8ff' }));
    m.scale.setScalar(1.8);
    scene.add(m);
    return m;
  });
  fire = MAX;
  toast('火を もらった！ つぎの たいまつへ。ダッシュすると、火が はやく 小さくなるよ');
  const o = {
    tgt: null,
    txt: '',
    end() {
      scene.remove(fl);
      for (const b of bats) scene.remove(b);
      if (S.mini.u2) uDim?.forEach((f) => (f.visible = true));
    },
    step(dt, t) {
      const nx = RU(...all[i]),
        sr = src();
      o.tgt = fire > 0 ? nx : sr;
      const fast = hyp(P.vel.x, P.vel.z) > 9.5;
      bats.forEach((b, k) => {
        const a = t * (0.7 + k * 0.13) + k * 1.57,
          x = lerp(sr.x, nx.x, 0.35 + k * 0.12) + Math.cos(a) * 8,
          z = lerp(sr.z, nx.z, 0.35 + k * 0.12) + Math.sin(a) * 8;
        b.position.set(x, height(x, z) + 1.6 + Math.sin(t * 2 + k) * 0.6, z);
        b.rotation.y = -a;
        b.scale.x = 1.8 * (0.3 + 0.7 * Math.abs(Math.sin(t * 9 + k)));
        if (fire > 0 && (o.sf || 0) < t && b.position.distanceTo(_v.set(P.pos.x, P.pos.y + 0.8, P.pos.z)) < 1.5) {
          fire -= 3;
          o.sf = t + 1.2;
          Snd.play('no');
          puff(fl.position, 16, ['#ffb347', '#fff'], { s: 3 });
          toast('コウモリの風で、火が ゆれた！');
        }
      });
      if (fire > 0) {
        fire -= dt * (fast ? 2 : 1);
        if (fire <= 0) (fire = 0), Snd.play('no'), toast('火が きえちゃった！ うしろの たいまつで、もういちど 火をもらおう');
        if (hyp(nx.x - P.pos.x, nx.z - P.pos.z) < (i == 6 ? 4 : 2.6)) {
          if (uDim) uDim[i].visible = true;
          i++;
          fire = MAX;
          if (!S.mini.u2) S.mini.lit = i;
          puff(V3(nx.x, nx.y + 3, nx.z), 40, ['#ffb347', '#fff0b8', '#ff7a5a'], { s: 4, vy: 5 });
          note_(262 * [1, 1.125, 1.25, 1.5, 1.667, 1.875, 2][i - 1], 0, 0.9, 0.18);
          if (i > 6) return winMini();
          toast(i == 6 ? 'さいごは、まんなかの 神殿の 大きな火皿へ！' : `あかりが ともった！ のこり ${7 - i}`);
          save(1);
        }
      } else if (hyp(sr.x - P.pos.x, sr.z - P.pos.z) < 3.4) (fire = MAX), Snd.play('got');
      fl.visible = fire > 0;
      fl.position.set(P.pos.x, P.pos.y + 2, P.pos.z);
      fl.scale.setScalar(0.35 + (fire / MAX) * 0.65 + Math.sin(t * 22) * 0.05);
      if (fire > 0 && Math.random() < 0.4) puff(fl.position, 1, ['#ffb347', '#fff0b8'], { s: 0.4, vy: 2, g: 0, sz: 0.2 });
      o.txt = fire > 0 ? '火 ' + Math.ceil(fire) : '火を もらおう';
    },
  };
  return o;
}

// ---- 2. ねむるティラノのよこを、だるまさんがころんだ ----
let rex, baby;
const rexP = (open) => {
  const a = '#e0705a',
    b = '#ffe0b8',
    a2 = '#f59a78';
  return [
    ...LR((s) => [
      limb([s * 1.1, 0.4, 0.5], [s * 1, 2.4, -0.3], 0.5, 0.85, a, a2),
      bl(0.6, a, [s * 1.12, 0.3, 0.9], [0.9, 0.5, 1.5]),
      ...range(3).map((i) =>
        part(cone(0.13, 0.4, 7), { c: '#fff6e0', p: [s * 1.12 + (i - 1) * 0.34, 0.24, 1.8], r: [Math.PI / 2, 0, 0] }),
      ),
    ]).flat(),
    bl(1.7, a, [0, 3.2, -0.3], [0.82, 0.92, 1.2], a2),
    bl(1.35, b, [0, 3, 0.25], [0.78, 0.92, 1.15]),
    ...range(8).map((i) => bl(1 - i * 0.11, a, [0, 3 - i * 0.18, -1.9 - i * 0.62], 1, a2)),
    bl(1.1, a, [0, 4.6, 1], [0.8, 1.2, 0.9], a2),
    bl(1.35, a, [0, 5.9, 1.9], [0.95, 0.85, 1.05], a2),
    bl(1.02, a, [0, 5.6, 3], [0.98, 0.7, 1.15], a2),
    bl(0.86, b, [0, open ? 4.85 : 5.15, 2.75], [0.95, 0.42, 1.2]),
    ...(open ? [bl(0.6, '#c0405a', [0, 5.12, 2.95], [1, 0.35, 1.1])] : []),
    ...range(8).map((i) =>
      part(cone(0.12, 0.34, 6), {
        c: '#ffffff',
        p: [Math.sin((i - 3.5) * 0.32) * 0.92, 5.13, 3 + Math.cos((i - 3.5) * 0.32) * 1],
        r: [Math.PI, 0, 0],
      }),
    ),
    ...LR((s) => [
      limb([s * 0.95, 4, 1.4], [s * 0.85, 3.45, 2.2], 0.16, 0.24, a, a),
      bl(0.1, '#7a3a3a', [s * 0.32, 5.95, 4.08]),
    ]).flat(),
    ...range(7).map((i) =>
      part(cone(0.26, 0.6, 6), {
        c: '#ffb347',
        t: '#ffe08a',
        p: [0, 6.9 - i * 0.55 - (i > 2 ? 0.2 : 0), 1.4 - i * 0.62],
        r: [-0.5, 0, 0],
        s: [0.5, 1, 1],
      }),
    ),
    ...LR((s) =>
      open
        ? [
            bl(0.36, '#ffffff', [s * 0.78, 6.4, 2.6], [0.7, 1, 0.9]),
            bl(0.2, '#2a1a2a', [s * 0.92, 6.4, 2.82], [0.7, 1, 0.9]),
            part(cone(0.1, 0.8, 5), { c: '#7a3a3a', p: [s * 0.86, 6.86, 2.7], r: [0, 0, s * 1.2] }),
          ]
        : [part(tor(0.28, 0.06, 6, 14, Math.PI), { c: '#5a2a30', p: [s * 0.98, 6.35, 2.65], r: [0, s * 1.1, Math.PI] })],
    ).flat(),
  ];
};
function buildRex() {
  rex = new T.Group();
  rex.a = new T.Mesh(merge(rexP(0)), M_('#ffffff', { v: 1 }));
  rex.b = new T.Mesh(merge(rexP(1)), M_('#ffffff', { v: 1 }));
  rex.a.castShadow = rex.b.castShadow = true;
  rex.add(rex.a, rex.b);
  rex.b.visible = false;
  rex.position.copy(RU(82, -56));
  rex.rotation.y = -2.5;
  scene.add(rex);
  addCollider(DIM.ruin.x + 82, -56, 3.4);
}
function rexGame() {
  const A = RU(...RUNA),
    B = RU(...RUNB),
    wait = () => 2.6 + Math.random() * 2.6;
  let ph = 0,
    pt_ = 3.2,
    n = 0;
  baby = new T.Mesh(merge(critGeo('torike')), M_('#ffffff', { v: 1 }));
  baby.scale.setScalar(1.3);
  baby.castShadow = true;
  scene.add(baby);
  const back = () => {
    P.pos.copy(A);
    P.pos.y += 0.3;
    P.vel.set(0, 0, 0);
    P.yaw = Math.atan2(B.x - A.x, B.z - A.z);
    Cam.yaw = P.yaw + Math.PI;
    baby.position.set(A.x - 1.5, A.y, A.z + 1.5);
    if (P2.on) p2snap();
    petSnap();
  };
  back();
  G.tense = 1;
  toast('ぼうやを つれて、光る巣まで！ ティラノが目をあけたら、ぴたっと とまってね');
  const o = {
    tgt: B,
    txt: '',
    end() {
      scene.remove(baby);
      rex.a.visible = true;
      rex.b.visible = false;
      rex.scale.setScalar(1);
    },
    step(dt, t) {
      pt_ -= dt;
      if (pt_ <= 0) {
        ph = (ph + 1) % 3;
        pt_ = [wait(), 0.95, 1.7][ph];
        if (ph == 1) note_(110, 0, 0.35, 0.22), note_(98, 0.35, 0.4, 0.22);
        if (ph == 2) note_(65, 0, 0.6, 0.26);
      }
      rex.a.visible = ph != 2;
      rex.b.visible = ph == 2;
      rex.scale.setScalar(ph == 1 ? 1 + Math.sin(t * 40) * 0.012 : 1 + Math.sin(t * 1.6) * 0.014);
      if (ph == 0 && Math.random() < dt * 1.6)
        puff(V3(rex.position.x - 2, rex.position.y + 7.4, rex.position.z - 3), 1, ['#dff4ff'], {
          s: 0.3,
          vy: 1.4,
          g: 0,
          sz: 0.5,
          l: 1.6,
        });
      o.txt = ['ぐうぐう……', 'むにゃ……！？', 'とまって！！'][ph];
      const p = baby.position,
        d = hyp(P.pos.x - p.x, P.pos.z - p.z),
        mv = d > 2 ? Math.min(d - 2, dt * 13) / d : 0;
      p.x += (P.pos.x - p.x) * mv;
      p.z += (P.pos.z - p.z) * mv;
      p.y = height(p.x, p.z) + (mv ? Math.abs(Math.sin(t * 10)) * 0.2 : 0);
      if (mv) baby.rotation.y = Math.atan2(P.pos.x - p.x, P.pos.z - p.z);
      // 目をあけて少したってから、うごいていると見つかる
      const sp = Math.max(hyp(P.vel.x, P.vel.z), P2.on ? hyp(P2.vel.x, P2.vel.z) : 0);
      if (ph == 2 && pt_ < 1.4 && (sp > 1.6 || !P.ground)) {
        n++;
        ph = 0;
        pt_ = 3.5;
        note_(82, 0, 1.2, 0.3);
        note_(58, 0.1, 1.3, 0.3);
        puff(P.pos, 40, ['#fff', '#ffe27a'], { s: 7, vy: 3 });
        toast(
          n > 2
            ? 'がおー！ 「むにゃ……！？」が出たら、すぐに 手をはなそう'
            : 'がおー！！ 見つかって、はじめの所まで ふきとばされた！',
        );
        back();
      }
      if (hyp(P.pos.x - B.x, P.pos.z - B.z) < 5) winMini();
    },
  };
  return o;
}

// ---- 3. 光のかがみ ----
const MIR = [
    [102, 44, 4],
    [102, 18, 6],
    [84, 18, 5],
    [72, 6, 2],
  ],
  LSRC = [78, 44],
  LGEM = [99.5, 6];
let mir, beams;
function buildMir() {
  const base = [
      part(cyl(0.9, 1.1, 0.7, 16), { c: '#8a7c94', t: '#c4b8d0', p: [0, 0.35, 0] }),
      part(cyl(0.12, 0.12, 1, 8), { c: '#d8b45a', p: [0, 1, 0] }),
    ],
    head = [
      part(cyl(1, 1, 0.16, 28), { c: '#bfeaff', t: '#ffffff', p: [0, 2, 0.05], r: [Math.PI / 2, 0, 0] }),
      part(tor(1.02, 0.14, 8, 32), { c: '#d8b45a', t: '#ffe39a', p: [0, 2, 0] }),
      // 足もとの大きな矢じるし: 光が とんでいく向き
      part(box(0.55, 0.12, 1.7), { c: '#ff6f91', k: 1.2, p: [0, 0.5, 2] }),
      part(cone(0.85, 1.3, 3), { c: '#ff6f91', k: 1.2, p: [0, 0.5, 3.4], r: [Math.PI / 2, 0, 0], s: [1, 1, 0.16] }),
      part(cone(0.22, 0.6, 8), { c: '#ff6f91', p: [0, 3.3, 0.2], r: [Math.PI / 2, 0, 0] }),
    ];
  mir = MIR.map(([x, z, ok], i) => {
    const p = RU(x, z),
      g = new T.Group();
    g.position.copy(p);
    g.h = new T.Mesh(merge(head), propMat);
    g.add(new T.Mesh(merge(base), propMat), g.h);
    g.k = S.mini.u4 ? Math.max(0, ok) : (i * 3 + 1) % 8 == ok ? (ok + 3) % 8 : (i * 3 + 1) % 8;
    scene.add(g);
    addCollider(p.x, p.z, 1);
    return g;
  });
  const s = RU(...LSRC),
    e = RU(...LGEM);
  const src = addProp(
    [part(cyl(1.1, 1.4, 1.2, 16), { c: '#a89a7c', t: '#d8caa8', p: [0, 0.6, 0] }), ...crystalP('#ffd34d', '#fffbe0', 4)],
    s.x,
    s.y,
    s.z,
  );
  src.scale.setScalar(1.1);
  addCollider(s.x, s.z, 1.3);
  mir.gem = new T.Mesh(
    merge([part(new T.OctahedronGeometry(1.5), { c: '#7a6aa0', t: '#c8b8f0', s: [0.8, 1.4, 0.8] })]),
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: '#ff8fe0', emissiveIntensity: 0 }),
  );
  mir.gem.position.set(e.x, e.y + 2.4, e.z);
  scene.add(mir.gem);
  addProp([part(cyl(1.6, 2, 0.8, 18), { c: '#a89a7c', t: '#d8caa8', p: [0, 0.4, 0] })], e.x, e.y, e.z);
  addCollider(e.x, e.z, 1.6);
  beams = range(8).map(() => {
    const m = new T.Mesh(
      new T.CylinderGeometry(0.16, 0.16, 1, 10, 1, true).rotateX(Math.PI / 2),
      new T.MeshBasicMaterial({ color: '#fff0a0', transparent: true, opacity: 0.85, fog: false }),
    );
    scene.add(m);
    return m;
  });
}
// 光の道すじ。宝石にとどいたら true
const turnMir = (m) => {
  m.k = (m.k + 7) % 8;
  Snd.play('pearl');
  note_(330 + m.k * 40);
};
function traceBeam() {
  let [x, z] = LSRC,
    dir = 2,
    ok = false;
  const seen = [],
    Y = RU(...CAVE).y + 2;
  beams.forEach((m, i) => {
    m.visible = false;
    if (dir == null) return;
    const dx = Math.sin((dir * Math.PI) / 4),
      dz = Math.cos((dir * Math.PI) / 4);
    let best = 26,
      hit = null;
    [...MIR, [...LGEM, 'gem']].forEach(([a, b, q], j) => {
      const u = (a - x) * dx + (b - z) * dz,
        v = Math.abs((a - x) * dz - (b - z) * dx);
      if (u > 1 && v < 1 && u < best + 4 && (!hit || u < best)) (best = u), (hit = q === 'gem' ? 'gem' : j + 1);
    });
    m.visible = true;
    m.scale.z = best;
    m.position.set(DIM.ruin.x + x + (dx * best) / 2, Y, z + (dz * best) / 2);
    m.rotation.y = Math.atan2(dx, dz);
    x += dx * best;
    z += dz * best;
    dir = null;
    if (hit == 'gem') ok = true;
    else if (hit && !seen.includes(hit)) seen.push(hit), (dir = mir[hit - 1].k), ([x, z] = MIR[hit - 1]);
  });
  traceBeam.end = seen.length ? seen[seen.length - 1] - 1 : 0; // いま光が とまっている かがみ
  return ok;
}
function mirGame() {
  // もういちど遊ぶときは、向きを まぜなおす
  if (traceBeam()) mir.forEach((m, i) => (m.k = MIR[i][2] < 0 ? m.k : (MIR[i][2] + 2 + ((Math.random() * 5) | 0)) % 8));
  toast('かがみを まわして、光を ピンクの矢じるしの向きへ はねかえそう！ しるしの ついた かがみから まわしてね');
  const o = {
    tgt: null,
    txt: '',
    hint: 0,
    near(c, D) {
      mir.forEach((m) => c(D(m.position.x, m.position.y, m.position.z) - 0.6, 'かがみを まわす', () => turnMir(m)));
    },
    step(dt) {
      o.hint += dt;
      if (o.hint > 45) (o.hint = 0), toast('ヒント：光が あたっている かがみから、じゅんばんに。つぎの かがみの方へ 向けてね');
      const lit = beams.filter((b) => b.visible).length,
        ok = traceBeam();
      o.tgt = ok ? RU(...LGEM) : mir[traceBeam.end].position; // つぎに まわす かがみを さす
      if (o.lit && lit > o.lit) note_(520 + lit * 90, 0, 0.6, 0.15);
      o.lit = lit;
      if (ok && (o.w = (o.w || 0) + dt) > 0.7) {
        puff(mir.gem.position, 70, ['#ff8fe0', '#fff', '#ffe27a'], { s: 8, vy: 3 });
        winMini();
      }
    },
  };
  return o;
}

// ---- 4. うたう石 ----
const SNOTE = [262, 330, 392, 494, 587],
  SCOL = ['#ff7a9c', '#ffb347', '#6fd87a', '#5fc4f0', '#a98aff'],
  songP = (i) => [SONG[0] + Math.cos(0.35 + i * 0.61) * 8, SONG[1] + Math.sin(0.35 + i * 0.61) * 8];
let songs;
function buildSong() {
  songs = SCOL.map((c, i) => {
    const m = new T.Mesh(
      merge([part(cyl(1.5, 1.7, 0.5, 20), { c })]),
      new T.MeshStandardMaterial({ vertexColors: true, emissive: c, emissiveIntensity: 0 }),
    );
    m.position.copy(RU(...songP(i)));
    m.position.y += 0.05;
    m.receiveShadow = true;
    scene.add(m);
    const p = addProp(
        [
          part(cyl(0.7, 0.9, 1.4, 9), { c: '#a89a7c', t: '#d8caa8', p: [0, 0.7, 0] }),
          part(sph(0.6, 16, 12), { c, k: 1.1, p: [0, 1.7, 0] }),
        ],
        0,
        0,
        0,
      ),
      [x, z] = songP(i),
      a = Math.atan2(z - SONG[1], x - SONG[0]);
    p.position.copy(RU(x + Math.cos(a) * 4.2, z + Math.sin(a) * 4.2));
    addCollider(p.position.x, p.position.z, 0.9);
    return m;
  });
}
const ring_ = (i) => {
  songs[i].material.emissiveIntensity = 1.3;
  note_(SNOTE[i], 0, 0.7, 0.2);
  puff(V3(songs[i].position.x, songs[i].position.y + 0.6, songs[i].position.z), 12, [SCOL[i], '#fff'], { s: 2, vy: 4 });
};
function songGame() {
  let lv = 0,
    seq = [],
    i = 0,
    show = 1.5,
    on = -1;
  const mk = () => {
    seq = [];
    while (seq.length < 3 + lv) {
      const q = (Math.random() * 5) | 0;
      if (q != seq[seq.length - 1]) seq.push(q);
    }
    replay();
  };
  const replay = () => ((i = 0), (show = 1.2), (o.pi = 0));
  const o = {
    tgt: null,
    txt: '',
    step(dt) {
      if (show > 0) {
        o.txt = 'よく 聞いてね';
        if ((show -= dt) <= 0) {
          if (o.pi < seq.length) ring_(seq[o.pi++]), (show = 0.78 - lv * 0.07);
          else (o.pi = 0), Snd.play('ui');
        }
        return;
      }
      o.txt = `うたって！ ${i} / ${seq.length}`;
      const s = songs.findIndex((m) => hyp(m.position.x - P.pos.x, m.position.z - P.pos.z) < 1.6 && P.pos.y < m.position.y + 1.2);
      if (s != on) {
        on = s;
        if (s < 0) return;
        ring_(s);
        hero.sqv = 3;
        if (s != seq[i]) {
          Snd.play('no');
          toast('あれれ？ もういちど 聞いてみよう');
          return replay();
        }
        if (++i >= seq.length) {
          if (++lv >= 3) return winMini();
          toast(['', 'せいかい！ つぎは 4つ', 'すごい！ さいごは 5つ'][lv]);
          P.dance = 1;
          mk();
          show = 2;
        }
      }
    },
  };
  mk();
  toast('石が うたった じゅんばんに、のっていこう！');
  return o;
}

// ---- 月: 宇宙人さがし ----
let buns = [];
const BSPOT = range(5).map((i) => [-9 + i * 4.5, 26 - Math.abs(i - 2) * 0.9]);
function spyGame() {
  const cs = ['#fffdf4', '#ffd6e4', '#d8d0ff', '#ffe8b0', '#d0f0e4'];
  let rd = 0,
    bad = 0,
    cool = 1;
  buns = BSPOT.map(([x, z], i) => {
    const g = critter({ c: cs[i], y: '#ffffff', ear: 'rabbit', scarf: BLOOM[i], tail: 'puff' });
    g.position.copy(MO(x, z));
    scene.add(g);
    return g;
  });
  const H = [
      ['みんな いっしょに はねているのに、ひとりだけ タイミングが ちがうわ！', 'はねかた'],
      ['ひとりだけ、足が 地面から ういているみたい……。', '足もと'],
      ['ひとりだけ、ときどき みどり色に 光るの。よーく見て！', 'からだの色'],
    ],
    pick = () => {
      let q;
      do q = (Math.random() * 5) | 0;
      while (q == bad);
      bad = q;
      buns.forEach((g) => (g.position.y = MO(0, 26).y));
      say('月うさぎの ルナ', [H[rd][0], '「あやしい！」と思った子に、話しかけてみて。'], null);
    };
  pick();
  const o = {
    tgt: MO(0, 26),
    txt: '',
    end: () => buns.splice(0).forEach((g) => scene.remove(g)),
    near(c, D) {
      if (cool > 0) return;
      buns.forEach((g, i) =>
        c(D(g.position.x, g.position.y, g.position.z) - 0.5, 'この子が あやしい！', () => {
          cool = 1;
          if (i != bad) {
            Snd.play('no');
            g.hp = 1;
            return say('うさぎ', ['ひどーい！ わたしは ほんものの うさぎよ！ ぷんぷん！'], null);
          }
          Snd.play('win');
          puff(g.position, 50, ['#7fe08a', '#fff', '#ffe27a'], { s: 5, vy: 4 });
          if (++rd >= 3) {
            const at = g.position.clone();
            winMini();
            return say(
              '宇宙人の ポポ',
              [
                'ピポッ！ ばれちゃった……。ポポ、UFOが こわれて、月に おちたの。',
                'おこられると思って、うさぎに ばけていたんだ。ごめんなさい……ピポ。',
              ],
              () => puff(at, 30, ['#7fe08a', '#fff']),
            );
          }
          say('？？？', ['ピッ……！？ （けむりといっしょに、べつの子に いれかわった！）'], pick);
        }),
      );
    },
    step(dt, t) {
      cool -= dt;
      o.txt = `ヒント：${H[Math.min(2, rd)][1]}　${rd} / 3`;
      buns.forEach((g, i) => {
        const y = MO(...BSPOT[i]).y,
          b = i == bad;
        let h = Math.max(0, Math.sin(t * 3 + (rd == 0 && b ? 2.4 : 0))) * 0.5;
        if (rd == 1) h = b ? 0.34 + Math.sin(t * 2) * 0.06 : 0;
        if (rd == 2) h = 0;
        g.position.y = y + h;
        g.rotation.y = Math.atan2(P.pos.x - g.position.x, P.pos.z - g.position.z);
        const gl = rd == 2 && b && (t * 0.45) % 1 < 0.16;
        g.traverse((m) => {
          if (m.isMesh) {
            m.mat0 ??= m.material;
            m.material = gl ? M_('#8ff09a', { v: 1, e: 0.5, ec: '#5fe07a' }) : m.mat0;
          }
        });
      });
    },
  };
  return o;
}

// ---- 月: いん石キック ----
function meteorGame() {
  const C_ = MO(0, 34),
    L = [],
    mk = () => {
      const a = Math.random() * TAU,
        d = 4 + Math.random() * 9,
        ux = P.pos.x - DIM.moon.x + Math.cos(a) * d,
        uz = P.pos.z - 34 + Math.sin(a) * d,
        uk = Math.min(1, 21 / hyp(ux, uz)),
        q = MO(ux * uk, 34 + uz * uk),
        m = new T.Mesh(
          merge([part(new T.DodecahedronGeometry(1.1), { c: '#c06a4a', t: '#ffb347' })]),
          M_('#ffffff', { v: 1, e: 0.4, ec: '#ff7a3a' }),
        ),
        s = new T.Mesh(
          new T.RingGeometry(2.5, 3, 40).rotateX(-Math.PI / 2),
          new T.MeshBasicMaterial({ color: '#ff6f91', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false }),
        );
      s.position.set(q.x, q.y + 0.18, q.z);
      scene.add(m, s);
      L.push({ m, s, q, t: 0, T: Math.max(3, 5.2 - n * 0.14) });
    };
  let n = 0,
    hit = 0,
    miss = 0,
    w = 1.2;
  const NEED = 10;
  G.tense = 1;
  toast('赤い輪に 入って、おちてくる いん石を ボヨーンと はねかえそう！');
  const o = {
    tgt: null,
    txt: '',
    end: () => L.splice(0).forEach((c) => scene.remove(c.m, c.s)),
    step(dt, t) {
      if ((w -= dt) <= 0 && L.filter((c) => !c.up).length < (n > 4 ? 2 : 1)) (w = 2.6 - n * 0.09), n++, mk();
      let nr = null;
      for (let i = L.length - 1; i >= 0; i--) {
        const c = L[i],
          p = c.m.position;
        c.t += dt;
        c.m.rotation.x = t * 3;
        if (c.up) {
          p.addScaledVector(c.v, dt);
          if (c.t > 2) scene.remove(c.m), L.splice(i, 1);
          continue;
        }
        const e = c.t / c.T;
        p.set(c.q.x + (1 - e) * 26, c.q.y + 1 + (1 - e) * 60, c.q.z - (1 - e) * 20);
        c.s.scale.setScalar(1 + (1 - e) * 0.7);
        if (Math.random() < 0.6) puff(p, 1, ['#ffb347', '#ff7a5a'], { s: 0.5, vy: 1, g: 0, sz: 0.5 });
        if (!nr || c.t / c.T > nr.t / nr.T) nr = c;
        const by = [P.pos, ...(P2.on ? [P2.pos] : [])].some((q) => hyp(p.x - q.x, p.z - q.z) < 3 && Math.abs(p.y - q.y) < 3.4);
        if (by) {
          c.up = 1;
          c.t = 0;
          c.v = V3((Math.random() - 0.5) * 30, 55, (Math.random() - 0.5) * 30);
          scene.remove(c.s);
          hit++;
          hero.sqv = -5;
          Snd.play('dbl');
          note_(392 * 2 ** (hit / 12), 0, 0.4, 0.2);
          puff(p, 40, ['#ffe27a', '#fff', '#ff8fb5'], { s: 7, vy: 3 });
          if (hit >= NEED) return winMini();
        } else if (e >= 1) {
          scene.remove(c.m, c.s);
          L.splice(i, 1);
          miss++;
          Snd.note(60, 0, 0.6, 0.25, 'sawtooth', 30);
          puff(p, 40, ['#8d8aa8', '#ffb347'], { s: 6, vy: 6, g: 8, sz: 0.5 });
          if (miss >= 4) {
            o.end();
            return say(
              'うさぎたち',
              ['ひゃー！ 月に あなが あいちゃう！', `${hit}こ はねかえしたよ。もういちど おねがい！`],
              [
                ['もういちど', () => startMini('m3')],
                ['あとで', 0],
              ],
            );
          }
        }
      }
      o.tgt = nr ? nr.q : C_;
      o.txt = `${hit} / ${NEED}　♥${'♥'.repeat(Math.max(0, 3 - miss))}`;
    },
  };
  return o;
}

// ---- 月: 星をつなぐ ----
const STARS = [
  [0, -78, 5],
  [-12, -84, 8],
  [-15, -97, 13],
  [-7, -108, 17],
  [6, -110, 20],
  [15, -101, 16],
  [13, -87, 11],
  [3, -82, 8],
];
function starGame() {
  let i = 0,
    left = 60;
  const P_ = STARS.map(([x, z, h]) => V3(DIM.moon.x + x, 17 + h - 3, z)),
    lm = new T.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.9, fog: false }),
    L = P_.map((p, k) => {
      const m = new T.Mesh(star(0.9, 0.3), new T.MeshBasicMaterial({ color: '#8a84b8', fog: false })),
        c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      g.font = '46px "Mochiy Pop One",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 9;
      g.strokeStyle = '#4a3f8a';
      g.strokeText(k + 1, 32, 34);
      g.fillStyle = '#fff';
      g.fillText(k + 1, 32, 34);
      const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false, fog: false }));
      s.position.copy(p);
      s.scale.setScalar(1.5);
      s.renderOrder = 5;
      m.position.copy(p);
      scene.add(m, s);
      return [m, s];
    }).flat(),
    link = (a, b) => {
      const d = a.distanceTo(b),
        m = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, d, 8).rotateX(Math.PI / 2), lm);
      m.position.lerpVectors(a, b, 0.5);
      m.lookAt(b);
      scene.add(m);
      L.push(m);
    };
  toast('1から じゅんばんに、星へ とびこもう！ ジャンプを おしつづけると、ふわ〜っと のぼれるよ');
  const o = {
    tgt: P_[0],
    txt: '',
    end: () => L.forEach((m) => scene.remove(m)),
    step(dt, t) {
      left -= dt;
      P_.forEach((p, k) => {
        const m = L[k * 2];
        m.material.color.set(k < i ? '#ffd34d' : k == i ? '#ff8fd0' : '#8a84b8');
        m.scale.setScalar(k == i ? 1.4 + Math.sin(t * 6) * 0.2 : 1);
        m.rotation.y = t + k;
      });
      const p = P_[i];
      o.tgt = p;
      for (const [q, up] of [
        [P, K.Space || In.held || GP[0].a],
        [P2, P2.on && P2.In.held],
      ])
        if (up && q.pos.y < p.y + 0.5) q.vel.y = lerp(q.vel.y, 7.5, Math.min(1, dt * 4)); // 星の力で うかぶ
      if ([P.pos, ...(P2.on ? [P2.pos] : [])].some((q) => q.distanceTo(_v.set(p.x, p.y - 0.7, p.z)) < 2.8)) {
        if (i) link(P_[i - 1], p);
        note_(523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][i] / 12), 0, 0.8, 0.18);
        puff(p, 30, ['#ffe27a', '#fff', '#ff9cd0'], { s: 4 });
        i++;
        P.vel.y = Math.max(P.vel.y, 7);
        P.jumps = Math.min(P.jumps, 1);
        if (i >= P_.length) return winMini();
      }
      o.txt = `${i} / ${P_.length}　${Math.ceil(left)}びょう`;
      if (left <= 0) {
        o.end();
        say(
          '星よみの ステラ',
          ['時間ぎれです。でも、いい線でしたよ！'],
          [
            ['もういちど', () => startMini('m4')],
            ['あとで', 0],
          ],
        );
      }
    },
  };
  return o;
}

const MG = {
  u2: {
    label: 'たいまつリレーを はじめる',
    r: 175,
    at: () => RU(0, 84),
    go: torchGame,
    idle: () => uDim && !G.mini && uDim.forEach((f, i) => (f.visible = !!S.mini.u2 || i < (S.mini.lit || 0))),
  },
  u3: {
    label: 'ぼうやを つれていく',
    r: 130,
    at: () => RU(...RUNA),
    go: rexGame,
    idle: (dt, t) => (!rex && DG.ruin && buildRex(), rex && (rex.visible = P.pos.x > 2000)),
  },
  u4: {
    label: 'かがみの なぞに いどむ',
    r: 60,
    at: () => RU(84, 40),
    go: mirGame,
    idle(dt, t) {
      if (!mir && DG.ruin) buildMir(), traceBeam();
      if (!mir || P.pos.x < 2000) return;
      if (tick % 20 == 3) traceBeam();
      mir.forEach((m) => {
        const w = (m.k * Math.PI) / 4,
          d = ((w - m.h.rotation.y + Math.PI * 5) % TAU) - Math.PI;
        m.h.rotation.y += d * Math.min(1, dt * 9);
      });
      mir.gem.rotation.y = t * 0.6;
      mir.gem.material.emissiveIntensity = lerp(mir.gem.material.emissiveIntensity, S.mini.u4 ? 0.9 : 0.05, 0.05);
    },
  },
  u5: {
    label: '石の うたを 聞く',
    r: 32,
    at: () => RU(...SONG),
    go: songGame,
    idle(dt) {
      if (!songs && DG.ruin) buildSong();
      songs?.forEach((m) => (m.material.emissiveIntensity = Math.max(0, m.material.emissiveIntensity - dt * 1.9)));
    },
  },
  u6: {
    label: 'ロケットに 点火する',
    r: 40,
    at: () => RU(SILO[0] + 6, SILO[1] + 5),
    go: () =>
      beatGame({
        n: 14,
        need: 9,
        gap: (i) => Math.max(0.62, 1.05 - i * 0.035),
        scale: [262, 294, 330, 349, 392, 440, 494, 523],
        title: 'まるが かさなったら ジャンプ！',
        face: RU(...SILO),
        on: (h, ok) => ok && puff(RU(...SILO, 0.8), 26, ['#ffb347', '#fff0b8', '#ffffff'], { s: 6, vy: 2 }),
      }),
  },
  m1: {
    label: 'おもちつきを する',
    r: 30,
    at: () => MO(0, 39.4),
    go: () =>
      beatGame({
        n: 20,
        need: 13,
        gap: (i) => (i % 4 == 3 ? 0.9 : i > 9 ? 0.45 : 0.6),
        scale: [392, 440, 523, 440, 392, 330, 392, 523],
        title: 'ぺったん！ ジャンプで つこう',
        face: MO(0, 36),
        on: (h, ok) => (
          puff(MO(0, 36, 1.4), 16, ['#ffffff', '#ffe0ee'], { s: 3, vy: 4 }),
          Snd.note(140, 0, 0.16, 0.3, 'sine', 70),
          ok && (P.dance = 0.3)
        ),
      }),
  },
  m2: { label: 'へんそうを 見やぶる', r: 45, at: () => MO(0, 30), go: spyGame },
  m3: { label: 'いん石から 村をまもる', r: 50, at: () => MO(3, 44), go: meteorGame },
  m4: { label: '星を つなぐ', r: 55, at: () => MO(0, -84), go: starGame },
};
const mq = (id, o) => ({ goal: '', chk: () => !!S.mini[id], at: () => MG[id].at(), ...o });
Object.assign(Qs, {
  u1: {
    npc: 'doril',
    end: 'gon',
    go: 1,
    n: 'ちていから 歌がきこえる',
    goal: 'いせきの 門のおくの、石の番人に話す',
    need: ['skyfest'],
    pearls: 60,
    a: [
      '大発見じゃ！ 地面のずーっと下から、ふしぎな歌が 聞こえてくるんじゃ！',
      'わしの ドリルマシンなら、そこまで ひとっとび……いや、ひとほりじゃ！',
      'さあ、のった のった！ すぐに しゅっぱつするぞい！',
    ],
    b: [
      '……ダレ ダ。……ソノ ヒラヒラ……ウパ……？',
      'マチガイナイ。ゴセンゾ サマ ト、オナジ カオ。千年、マッテイタ。',
      'ココハ、ムカシノ ウパ ガ ツクッタ ミヤコ。イマハ、マックラ ダ。',
    ],
  },
  u2: mq('u2', {
    npc: 'gon',
    n: 'たいまつリレー',
    goal: '火を はこんで、7つの たいまつを ともす',
    pearls: 120,
    item: 'relic',
    need: ['u1'],
    a: [
      'ヒ ヲ、トモシテ ホシイ。タイマツ カラ タイマツ ヘ、ハコブ ノ ダ。',
      'ダッシュ スルト、ヒガ ヨワクナル。コウモリ ニモ、キヲツケロ。',
      'サイゴハ、神殿 ノ 大キナ 火皿 ダ。',
    ],
    b: ['オオ……ミヤコ ガ、アカルイ！ 千年ブリ ダ！', 'アリガトウ。ムコウ ニ「恐竜ノ谷」ガ 見エル。ダレカ、コマッテ イルヨウダ。'],
  }),
  u3: mq('u3', {
    npc: 'mama',
    n: 'しずかに！ ティラノが ねているよ',
    goal: 'ぼうやを、ティラノの むこうの巣へ つれていく',
    pearls: 140,
    item: 'dino',
    need: ['u2'],
    a: [
      'まあ、あかりが ついたのは あなたの おかげね！',
      'おねがいがあるの。ぼうやを、むこうの巣まで つれていってほしいの。',
      'でも とちゅうで、ティラノさんが おひるね中なのよ。目をあけたら、ぴたっと とまってね。うごくと 見つかっちゃうわ！',
    ],
    b: ['ぼうや！ よくがんばったわね！', 'あなた、しのび足の 名人ね。おれいに、この「きょうりゅうの きぐるみ」を どうぞ！'],
  }),
  u4: mq('u4', {
    npc: 'gon',
    n: '光の かがみ',
    goal: 'かがみを まわして、光を 宝石まで とどける',
    pearls: 140,
    need: ['u3'],
    a: [
      '東 ノ 洞クツ ニ「月ノ宝石」ガ アル。ロケット ノ チカラ ノ モト ダ。',
      'カガミ ヲ マワシ、光 ヲ ツナゲ。ソウスレバ、宝石 ガ 目ヲ サマス。',
    ],
    b: ['宝石 ガ カガヤイタ！ ロケット……ソウ、ゴセンゾ サマ ハ、空ヲ トンダ。', '歌ノ石 ノ ミー ガ、クワシイ。湖 ノ ホトリ ダ。'],
  }),
  u5: mq('u5', {
    npc: 'mii',
    n: 'うたう 石',
    goal: '石が うたった じゅんばんに のる（3かい）',
    pearls: 140,
    item: 'songcape',
    need: ['u4'],
    a: [
      'あなたが、宝石を 目ざめさせたのね！',
      'ロケットの とびらは、歌で ひらくの。石たちの 歌を よく聞いて、おなじ じゅんばんに のってみて！',
    ],
    b: ['すてき……！ むかしの うぱたちが、歌っているみたい！', 'きこえた？ いま、北の塔の とびらが ひらいたわ！'],
  }),
  u6: mq('u6', {
    npc: 'mii',
    end: 'mii',
    n: '千年まえの ロケット',
    goal: '北の塔で、リズムに合わせて ロケットに 点火する',
    pearls: 200,
    need: ['u5'],
    a: [
      'ご先祖さまは、このロケットで 月へ あそびに行っていたの。',
      '月には、ずっと 帰りを待っている お友だちが いるんですって。',
      '点火は、リズムが だいじ！ まるが かさなった しゅんかんに ジャンプよ！',
    ],
    b: ['エンジンが うたってる！ さあ、のって！', '千年ぶりの、月への たびよ！ いってらっしゃーい！'],
  }),
  m1: mq('m1', {
    npc: 'luna',
    n: '月の おもちつき',
    goal: 'リズムに合わせて、おもちを つく',
    pearls: 120,
    item: 'usamimi',
    need: ['u6'],
    a: [
      'うぱだ！ うぱが来たー！！ 千年も まってたのよ！',
      'まずは かんげいの おもちつき！ まるが かさなったら ジャンプで「ぺったん」よ！',
    ],
    b: ['もちもち〜！ こんなに のびるおもち、はじめて！', '……あれ？ ひとり多いわ。おもちが たりない……。だれか、ばけている！？'],
  }),
  m2: mq('m2', {
    npc: 'luna',
    n: 'うさぎに ばけた宇宙人',
    goal: 'へんそうした宇宙人を、3かい 見やぶる',
    pearls: 140,
    item: 'antenna',
    need: ['m1'],
    a: [
      'このなかに、うさぎに ばけた だれかが いるみたいなの！',
      'よーく見ると、ちょっとだけ ちがうはず。めいたんていさん、見やぶって！',
    ],
    b: ['ポポって いうのね。ひとりぼっちで、こわかったでしょう。', 'いっしょに おもちを食べて、UFOを なおしてあげましょう！'],
  }),
  m3: mq('m3', {
    npc: 'popo',
    n: 'いん石 キック！',
    goal: 'おちてくる いん石を、10こ はねかえす',
    pearls: 160,
    item: 'spacesuit',
    need: ['m2'],
    a: [
      'ピポポ！ たいへん！ レーダーに、いん石の むれ！',
      '月の いん石は ボヨンボヨン。赤い輪に 入って、からだで はねかえして ピポ！',
    ],
    b: ['ピポーーッ！ ぜんぶ 宇宙へ かえっていった！', 'おれいに、ポポの星の 宇宙服を あげる ピポ！'],
  }),
  m4: mq('m4', {
    npc: 'stella',
    n: '星の 道しるべ',
    goal: '1から8まで、じゅんばんに 星を つなぐ',
    pearls: 160,
    need: ['m2'],
    a: [
      'ポポさんの ふるさとへの道が、わからないのですね。',
      '昔のように 星を つなげば、道しるべの「うぱ座」が うかびます。じゅんばんに 星へ とびこんでくださいな。',
    ],
    b: ['ごらんなさい、「うぱ座」です！ 千年ぶりに、空に もどりました。', 'これで、ポポさんも まよわずに 帰れますね。'],
  }),
  m5: {
    npc: 'popo',
    n: 'UFO しけんひこう',
    goal: '75秒いないに、月を ひとまわりする 輪を ぜんぶ くぐる',
    need: ['m3', 'm4'],
    race: 75,
    o: 'ring',
    pts: () =>
      [
        [70, 8, 3],
        [58, 32, 6],
        [34, 60, 4],
        [6, 74, 7],
        [-26, 66, 4],
        [-52, 44, 6],
        [-62, 10, 4],
        [-56, -26, 5],
        [-34, -58, 6],
        [-4, -70, 8],
        [28, -58, 5],
        [58, -42, 4],
        [76, -24, 3],
      ].map(([x, z, h]) => [DIM.moon.x + x, dimH(DIM.moon.x + x, z) + h, z]),
    pearls: 160,
    item: 'comet',
    a: [
      'UFOが なおった ピポ！ しけんひこうの あいてを してほしいの。',
      '輪を くぐって、月を ぐるっと ひとまわり！ 75秒で できるかな？',
    ],
    again: ['ピポ！ もういちど いくよ！ 75秒 ピポ！'],
    b: ['はやい はやい！ ポポの まけ ピポ！', 'これで いつでも 星へ帰れる。でも……さいごに、みんなで あそびたいな。'],
  },
  m6: {
    npc: 'popo',
    end: 'luna',
    go: 1,
    n: '宇宙いち おおきな おまつり',
    goal: 'うさぎの村の ルナのところへ',
    need: ['m5'],
    pearls: 500,
    item: 'galaxy',
    a: [
      'ルナが、おまつりの じゅんびを してくれたの！',
      '地下の みんなも、雲の みんなも、月を 見上げてるって。さあ、いこう ピポ！',
    ],
    b: [
      '島の心、海の心、空の心。それから、大地の心と、星の心。',
      'うぱ、あなたが ぜんぶを つないだのよ。もう、だれも ひとりぼっちじゃない。',
      'さあ、宇宙いち 大きな花火よ！ たーまやー！！',
    ],
  },
});
ONS.u1 = () => setTimeout(() => trip('ruin'), 400);
ONR.u6 = () => setTimeout(() => trip('moon'), 1800);
ONR.m6 = () => {
  G.fireAt = [DIM.moon.x, 34, 20];
  fire = 75;
};
// ---- ごほうびの衣装 ----
Object.assign(ITEMS, {
  relic: {
    n: '古代の おうかん',
    s: 'head',
    build: (f) =>
      f(
        'head',
        hat(
          ring(0.43, 0.07, '#d8b45a', -0.04),
          ...range(5).map((i) =>
            mesh(cone(0.09, 0.3, 4), M_('#ffd98a', { e: 0.15 }), [
              Math.sin((i - 2) * 0.5) * 0.42,
              0.13 + (i == 2 ? 0.07 : 0),
              Math.cos((i - 2) * 0.5) * 0.42,
            ]),
          ),
          mesh(sph(0.075, 12, 8), M_('#5fe0d0', { e: 0.5 }), [0, 0.02, 0.47]),
        ),
      ),
  },
  dino: {
    n: 'きょうりゅうの フード',
    s: 'head',
    build: (f) => {
      const g = hat(
        mesh(
          new T.SphereGeometry(0.56, 28, 16, 0, TAU, 0, 1.25),
          M_('#7fc86a', { d: 1, r: 0.9 }),
          [0, -0.2, -0.05],
          0,
          [1.12, 1, 1],
        ),
      );
      range(5).forEach((i) =>
        g.add(
          mesh(cone(0.09, 0.22, 4), '#ffb347', [0, 0.38 - i * i * 0.045, 0.2 - i * 0.19], [-0.25 - i * 0.28, 0, 0], [0.5, 1, 1]),
        ),
      );
      for (const s of [-1, 1])
        g.add(
          mesh(sph(0.1, 14, 10), '#ffffff', [s * 0.25, 0.24, 0.31]),
          mesh(sph(0.05, 10, 8), '#2a2430', [s * 0.27, 0.25, 0.39]),
        );
      range(5).forEach((i) =>
        g.add(
          mesh(
            cone(0.05, 0.12, 6),
            '#ffffff',
            [Math.sin((i - 2) * 0.32) * 0.56, 0.02, Math.cos((i - 2) * 0.32) * 0.53 - 0.03],
            [Math.PI, 0, 0],
          ),
        ),
      );
      f('head', g);
    },
  },
  songcape: {
    n: 'うたう石の くびかざり',
    s: 'body',
    build: (f) =>
      f(
        'torso',
        ring(0.28, 0.03, '#d8b45a', 0.72),
        ...SCOL.map((c, i) =>
          mesh(sph(0.065, 12, 8), M_(c, { e: 0.3 }), [
            Math.sin((i - 2) * 0.42) * 0.31,
            0.66 - (2 - Math.abs(i - 2)) * 0.035,
            Math.cos((i - 2) * 0.42) * 0.31,
          ]),
        ),
      ),
  },
  usamimi: {
    n: '月うさぎの みみ',
    s: 'head',
    build: (f) =>
      f(
        'head',
        hat(
          ring(0.44, 0.04, '#ffd34d', -0.04),
          ...LR((s) => mesh(sph(0.15, 16, 12), '#fffdf4', [s * 0.2, 0.42, 0], [0, 0, -s * 0.18], [0.75, 2.5, 0.45])),
          ...LR((s) => mesh(sph(0.09, 12, 10), '#ffb8d0', [s * 0.205, 0.42, 0.055], [0, 0, -s * 0.18], [0.75, 2.6, 0.3])),
        ),
      ),
  },
  antenna: {
    n: '宇宙人の アンテナ',
    s: 'head',
    build: (f) =>
      f(
        'head',
        hat(
          ring(0.44, 0.045, '#7fe08a', -0.04),
          ...LR((s) => mesh(cyl(0.02, 0.025, 0.42, 8), '#7fe08a', [s * 0.22, 0.26, 0], [0, 0, -s * 0.32])),
          ...LR((s) => mesh(sph(0.095, 14, 10), M_('#ffe27a', { e: 0.7 }), [s * 0.29, 0.48, 0])),
        ),
      ),
  },
  spacesuit: {
    n: 'ぴかぴか 宇宙服',
    s: 'body',
    build: (f) => {
      f(
        'torso',
        stripe(['#f4f6ff', '#ffffff', '#dfe6fa'], 0.18, 0.76, 0.05, (t) => 0.05 * (1 - t) ** 2),
        ring(0.27, 0.05, '#ffb347', 0.75),
        mesh(box(0.24, 0.17, 0.06), '#5f7fd8', [0, 0.5, 0.36], [-0.15, 0, 0]),
        mesh(sph(0.035, 8, 6), M_('#ff6f91', { e: 0.6 }), [-0.06, 0.51, 0.4]),
        mesh(sph(0.035, 8, 6), M_('#7fe08a', { e: 0.6 }), [0.06, 0.51, 0.4]),
      );
      for (const a of ['armL', 'armR']) f(a, sleeve('#f4f6ff', 0.05, 0.15));
    },
  },
  comet: { n: 'ほうき星の しっぽ', s: 'trail', trail: ['#8be8ff', '#ffffff', '#b8a0ff', '#ffe27a'] },
  galaxy: {
    n: '銀河の かんむり',
    s: 'head',
    build: (f) => {
      const g = hat(ring(0.42, 0.055, M_('#8d6fd1', { e: 0.25 }), -0.04)),
        o = new T.Group();
      range(9).forEach((i) => {
        const a = (i / 9) * TAU;
        o.add(
          mesh(i % 3 ? sph(0.05, 10, 8) : star(0.12, 0.04), M_(['#ffe27a', '#8be8ff', '#ff9cd0'][i % 3], { e: 0.7 }), [
            Math.cos(a) * 0.6,
            0.22 + Math.sin(a * 2) * 0.05,
            Math.sin(a) * 0.6,
          ]),
        );
      });
      g.userData.anim = (t) => (o.rotation.y = t * 0.8);
      g.add(o, mesh(star(0.18, 0.06), M_('#ffe27a', { e: 0.6 }), [0, 0.18, 0.4]));
      f('head', g);
    },
  },
});
BOOKGOAL[BOOKGOAL.length - 1][0] = Object.keys(FISH).filter((k) => !isLeg(k)).length + Object.keys(CRIT).length;
