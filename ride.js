// でんせつの生きものに乗る
// sp 走る速さ、w 水の上の速さ、j ジャンプ、fly 飛べる、s 大きさ、at [すわる高さ, 前後]
const MOUNTS = {
  x_uni: { sp: 22, w: 18, j: 1.25, s: 1.5, at: [1.42, -0.12], d: '地面をかける速さは いちばん' },
  x_kyubi: { sp: 18, w: 15, j: 1.65, s: 1.7, at: [1.12, -0.05], d: 'ひととびで、がけの上まで' },
  x_ryu: { sp: 17, w: 17, j: 1.1, fly: 1, s: 1.7, at: [1.5, -0.62], d: 'ジャンプ長押しで 空を飛ぶ' },
  x_fuji: { sp: 20, w: 20, j: 1.1, fly: 1, s: 1.9, at: [1.55, -0.18], d: '空を飛ぶ。リュウより速い' },
  x_kujira: { sp: 11, w: 30, j: 1, s: 1.45, at: [2.0, -0.2], d: '海の上を どの子よりも速くすすむ' },
  x_tsuchi: { sp: 13, w: 10, j: 2.05, s: 2.5, at: [0.98, -0.1], d: 'ものすごくはねる。宝のにおいも わかる' },
};
const CEIL = 250; // 飛べる高さ
const friends = () => Object.keys(MOUNTS).filter((k) => S.book[k]);
function mythModel(k, s) {
  const f = MYTH[k][5],
    q = new T.Group(),
    mat = M_('#ffffff', {
      v: 1,
      e: f == 'kujira' || f == 'kyubi' ? 0.3 : 0.14,
      ec: f == 'fuji' ? '#ff7a2a' : f == 'kujira' ? '#5a6ad0' : '#fff0f8',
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
    : P.swim && P.pos.y < -1.3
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
  if (P.swim) P.pos.y = 0.2;
  P.swim = P.glide = false;
  P.vel.y = Math.max(P.vel.y, 3);
  puff(V3(P.pos.x, P.pos.y + 1, P.pos.z), 40, RB, { s: 5, vy: 5, l: 1.2 });
  [784, 988, 1319].forEach((f, i) => Snd.note(f, (Snd.x?.currentTime || 0) + i * 0.09, 0.4, 0.1));
  toast(MYTH[k][0] + 'に のった！' + (MOUNTS[k].fly ? ' ジャンプ長押しで 飛べるよ' : ''));
  hud();
  save(1);
}
function mountOff(quiet) {
  const m = P.mt;
  if (!m) return;
  P.mt = null;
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
const footing = (x, z, y) => (P.mt ? Math.max(ground(x, z, y), -0.05) : ground(x, z, y));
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
  if (v > 6 && Math.random() < dt * 26)
    puff(
      V3(p.x - Math.sin(P.yaw) * 1.2, p.y + 0.3 + Math.random() * 0.8, p.z - Math.cos(P.yaw) * 1.2),
      1,
      overWater() && !air ? ['#fff', '#cdf4ff'] : f == 'uni' ? RB : f == 'fuji' ? ['#ff8a3c', '#ffe27a'] : ['#fff', '#ffe27a'],
      { s: 1, vy: 1, g: 0.5, l: 1.1 },
    );
}
// うぱを背中にのせる
function seat(o, k = 0) {
  const m = P.mt,
    [y, z] = m.d.at,
    q = m.q.position,
    s = z - k * 0.75;
  o.position.set(q.x + Math.sin(P.yaw) * s, q.y + y + k * 0.05, q.z + Math.cos(P.yaw) * s);
  o.rotation.y = P.yaw;
}
