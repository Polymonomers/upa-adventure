// でんせつの生きものに乗る
// sp 走る速さ、w 水の上の速さ、j ジャンプ、fly 飛べる、s 大きさ、at [すわる高さ, 前後]、b いちばんの得意
// top 走りつづけたときの速さ、n つづけてジャンプできる数、deep 海の中の速さ、nose 宝としんじゅを見つける、egg しんじゅを生む
const MOUNTS = {
  x_uni: { sp: 22, top: 38, w: 18, j: 1.25, s: 1.5, at: [1.42, -0.12], b: '陸の速さ', d: '走りつづけると どんどん速くなる' },
  x_kyubi: {
    sp: 18,
    w: 15,
    j: 4.8,
    n: 9,
    s: 1.7,
    at: [1.12, -0.05],
    b: 'ジャンプの高さ',
    d: 'ひととびで雲まで。しっぽの数だけ、9回つづけて跳べる',
  },
  x_ryu: {
    sp: 17,
    w: 17,
    j: 1.1,
    fly: 1,
    egg: 1,
    s: 1.7,
    at: [1.5, -0.62],
    b: 'しんじゅを生む',
    d: '空も飛べる。いっしょに すすむと、ときどき しんじゅを生む',
  },
  x_fuji: { sp: 20, w: 20, j: 1.1, fly: 1, s: 1.9, at: [1.55, -0.18], b: '空の速さ', d: 'ジャンプ長押しで、空をどこまでも' },
  x_kujira: {
    sp: 11,
    w: 30,
    deep: 30,
    j: 1,
    s: 1.45,
    at: [2.0, -0.2],
    b: '海の速さ',
    d: '海の上も、「もぐる」で海の中も いちばん速い',
  },
  x_tsuchi: {
    sp: 16,
    w: 12,
    j: 2.05,
    nose: 14,
    s: 2.5,
    at: [0.98, -0.1],
    b: '宝さがし',
    d: '宝の方向がわかる。しんじゅも よってくる',
  },
};
const CEIL = 250; // 飛べる高さ
const flyTop = () => (dimOf(P.pos.x) == 'ruin' ? 40 : dimOf(P.pos.x) ? 90 : CEIL);
const friends = () => Object.keys(MOUNTS).filter((k) => S.book[k]);
function mythModel(k, s) {
  const f = MYTH[k][5],
    q = new T.Group(),
    mat = M_('#ffffff', {
      v: 1,
      e: f == 'kujira' || f == 'kyubi' || f == 'nuru' ? 0.3 : 0.14,
      ec: f == 'fuji' ? '#ff7a2a' : f == 'kujira' || f == 'nuru' ? '#5a6ad0' : '#fff0f8',
    }),
    add = (g) => {
      const m = new T.Mesh(g, mat);
      m.castShadow = true;
      q.add(m);
      return m;
    },
    w = [];
  add(merge(FORMS[f](k, MYTH[k][6], MYTH[k][7])));
  if (WINGS[f])
    for (const z of [-1, 1]) {
      const [p, fn] = WINGS[f],
        c = add(merge(fn(z)).translate(-z * p[0], -p[1], -p[2]));
      c.position.set(z * p[0], p[1], p[2]);
      w.push(c);
    }
  q.scale.setScalar(s);
  return { q, w, f };
}
const flap = (m, t, sp) => m.w.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * Math.sin(t * sp) * 0.42));
function mountUp(k) {
  if (!S.book[k] || !MOUNTS[k]) return;
  const no = P.room
    ? 'おうちの中では 乗れないよ'
    : P.swim && P.pos.y < -1.3 && !MOUNTS[k].deep
      ? '水の中には 来られないみたい。水面で よんでみよう'
      : bs
        ? 'ぬしのそばは こわいみたい'
        : ta || race
          ? 'タイムアタックやレースは、自分の足で！'
          : P.fish || P.ride || placing || tidy || shoot || talk.on
            ? 'いまは 乗れないよ'
            : '';
  if (no) return toast(no);
  mountOff(1);
  if (panel) closePanel();
  const m = mythModel(k, MOUNTS[k].s);
  P.mt = { k, d: MOUNTS[k], ...m };
  S.mt = k;
  scene.add(m.q);
  if (P.swim && P.pos.y < -1.3) P.mt.deep = 1;
  else if (P.swim) P.pos.y = 0.2;
  P.swim = !!P.mt.deep;
  P.glide = false;
  P.vel.y = Math.max(P.vel.y, 3);
  puff(V3(P.pos.x, P.pos.y + 1, P.pos.z), 40, RB, { s: 5, vy: 5, l: 1.2 });
  [784, 988, 1319].forEach((f, i) => Snd.note(f, (Snd.x?.currentTime || 0) + i * 0.09, 0.4, 0.1));
  toast(MYTH[k][0] + 'に のった！ ' + MOUNTS[k].d);
  hud();
  save(1);
}
function mountOff(quiet) {
  const m = P.mt;
  if (!m) return;
  P.mt = null;
  if (m.dig) (P.vel.y = 8), (P.ground = false), dirtPuff(P.pos, 24, 4);
  if (hole) endHole(1);
  scene.remove(m.q);
  m.q.traverse((o) => o.geometry?.dispose());
  if (!quiet) {
    puff(V3(P.pos.x, P.pos.y + 1, P.pos.z), 24, ['#fff', '#ffe27a'], { s: 4, vy: 4 });
    Snd.play('pearl');
  }
  hud();
}
// ボタンやRキー: 乗る、おりる
function mountKey() {
  if (P.mt) return mountOff();
  const L = friends();
  if (!L.length) return toast('でんせつの生きものと 友だちになると、よべるようになるよ');
  mountUp(L.includes(S.mt) ? S.mt : L[0]);
}
// 乗っているときは、水の上も歩ける
const footing = (x, z, y) => (P.mt && !P.mt.deep ? Math.max(ground(x, z, y), -0.05) : ground(x, z, y));
// クジラは海の中にもぐれる
const canDive = () => S.abil.dive && (P.swim || (P.mt?.d.deep && P.pos.y < 3 && ground(P.pos.x, P.pos.z, P.pos.y) < -2));
function mountDive(on) {
  const m = P.mt,
    p = P.pos;
  if (!m?.d.deep) return;
  if (m.deep) {
    if (p.y > -0.3 || ground(p.x, p.z, p.y) >= -0.85) m.deep = 0;
  } else if (on && canDive()) {
    m.deep = 1;
    p.y = -1.2;
    P.vel.y = -10;
    P.ground = false;
    Snd.play('splash');
    puff(V3(p.x, 0, p.z), 40, ['#fff', '#bdf3ff'], { s: 5, vy: 7, g: 10 });
  }
}
// ユニコーンは、走りつづけると速くなる
function gallop(dt, mag) {
  const m = P.mt;
  m.run = clamp((m.run || 0) + (mag > 0.6 && Math.abs(P.turn || 0) < 0.9 ? (P.ground ? dt / 2.5 : 0) : -dt * 1.6), 0, 1);
  if (m.dig) return m.d.dig;
  if (overWater() && P.pos.y < 2) return m.d.w;
  return m.d.top ? lerp(m.d.sp, m.d.top, m.run) : m.d.sp;
}
const overWater = () => ground(P.pos.x, P.pos.z, P.pos.y) < -0.5;
function stepMount(dt, t) {
  const m = P.mt;
  if (!m) return;
  if (P.room || P.ride || P.fish || bs || ta || race || dressing()) return mountOff();
  const p = P.pos,
    v = hyp(P.vel.x, P.vel.z),
    air = !P.ground,
    fly = m.d.fly,
    run = v > 1 && !air,
    f = m.f;
  m.q.position.set(
    p.x,
    p.y + (fly || f == 'kujira' ? 0.12 + Math.sin(t * 2) * 0.08 : run ? Math.abs(Math.sin(t * 11)) * 0.16 : 0),
    p.z,
  );
  m.q.rotation.order = 'YXZ';
  m.q.rotation.y = P.yaw;
  m.q.rotation.x = lerp(
    m.q.rotation.x,
    air ? clamp(-P.vel.y * 0.03, -0.3, 0.3) + (fly ? 0.12 : 0) : run ? Math.sin(t * 11) * 0.05 : 0,
    0.2,
  );
  m.q.rotation.z = clamp(-P.turn * 0.25, -0.3, 0.3);
  flap(m, t, f == 'kujira' ? 2 : air ? 9 : 4);
  if (v > 6 && Math.random() < dt * (m.d.top && m.run > 0.6 ? 60 : 26))
    puff(
      V3(p.x - Math.sin(P.yaw) * 1.2, p.y + 0.3 + Math.random() * 0.8, p.z - Math.cos(P.yaw) * 1.2),
      1,
      m.deep || (overWater() && !air)
        ? ['#fff', '#cdf4ff']
        : f == 'uni'
          ? RB
          : f == 'fuji'
            ? ['#ff8a3c', '#ffe27a']
            : ['#fff', '#ffe27a'],
      { s: 1, vy: 1, g: m.deep ? -1.5 : 0.5, l: 1.1 },
    );
}
// こどもリュウは、いっしょに すすむと しんじゅを生む
let eggM = null;
function stepEgg(dt) {
  const m = P.mt;
  if (eggM) {
    const e = eggM,
      k = (e.t += dt) / 0.9;
    // ぽんと とび出して、うぱの手もとへ
    e.m.position.lerpVectors(e.a, _ev.set(P.pos.x, P.pos.y + 1.6, P.pos.z), k * k);
    e.m.position.y += Math.sin(Math.min(k, 1) * Math.PI) * 2.2;
    e.m.rotation.y += dt * 6;
    if (k >= 1 || !m) {
      scene.remove(e.m);
      eggM = null;
      S.pearls += e.n * (fxOn('pearl') ? 2 : 1);
      Snd.play('pearl');
      puff(e.m.position, e.n > 5 ? 40 : 14, ['#fff', '#ffc7de', '#ffe27a'], { s: 3, vy: 3 });
      if (e.n > 5) toast('大きな しんじゅだ！ しんじゅ +' + e.n * (fxOn('pearl') ? 2 : 1));
      showPearls();
      hud();
    }
    return;
  }
  if (!m?.d.egg || hyp(P.vel.x, P.vel.z) < 3) return;
  if ((P.egg = (P.egg ?? 5) - dt) > 0) return;
  P.egg = 7 + Math.random() * 6;
  const n = Math.random() < 0.1 ? 10 : 1 + ((Math.random() * 3) | 0),
    g = new T.Mesh(EGG[0], EGG[1]);
  g.scale.setScalar(n > 5 ? 2.2 : 1.2);
  eggM = { m: g, n, t: 0, a: V3(P.pos.x - Math.sin(P.yaw) * 1.8, P.pos.y + 0.8, P.pos.z - Math.cos(P.yaw) * 1.8) };
  g.position.copy(eggM.a);
  scene.add(g);
  m.q.scale.setScalar(m.d.s);
  Snd.play('dbl');
  puff(eggM.a, 16, RB, { s: 2.5, vy: 2.5 });
}
const _ev = V3(),
  EGG = [sph(0.24, 16, 12), M_('#ffe9f4', { e: 0.5, ec: '#ffd0e6', r: 0.2 })];
// うぱを背中にのせる
function seat(o, k = 0) {
  const m = P.mt,
    [y, z] = m.d.at,
    q = m.q.position,
    s = z - k * 0.75;
  o.position.set(q.x + Math.sin(P.yaw) * s, q.y + y + k * 0.05, q.z + Math.cos(P.yaw) * s);
  o.rotation.y = P.yaw;
}
