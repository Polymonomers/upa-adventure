// 宝の地図: 流れついたびんの手紙を ひろって、手がきの地図をたよりに宝をほる
const TPRIZE = [
  ['pirate', 0],
  ['gold', 1],
  ['eyep', 0],
  ['globe', 1],
  ['parrot', 0],
  ['shipb', 1],
];
let bottle = null,
  bottleT = 20,
  digT = 0;
const bottleGeo = () => [
  part(cyl(0.17, 0.19, 0.5, 16), { c: '#7fd6c4', t: '#d6fff4', k: 1.1, r: [0, 0, 1.2] }),
  part(cyl(0.07, 0.1, 0.22, 12), { c: '#8fe0d0', p: [-0.32, 0.13, 0], r: [0, 0, 1.2] }),
  part(cyl(0.06, 0.06, 0.1, 10), { c: '#b98a5a', p: [-0.44, 0.17, 0], r: [0, 0, 1.2] }),
  part(cyl(0.07, 0.07, 0.34, 10), { c: '#fff3d0', k: 1.15, p: [0.02, 0.02, 0], r: [0, 0, 1.2] }),
];
function spawnBottle() {
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * TAU,
      d = 12 + Math.random() * 18,
      x = P.pos.x + Math.cos(a) * d,
      z = P.pos.z + Math.sin(a) * d,
      h = height(x, z);
    if (h < 0.15 || h > 2.4) continue;
    if (![0, 1, 2, 3, 4, 5, 6, 7].some((k) => height(x + Math.cos(k * 0.785) * 7, z + Math.sin(k * 0.785) * 7) < -0.4)) continue;
    const m = new T.Mesh(merge(bottleGeo()), M_('#ffffff', { v: 1, r: 0.15, e: 0.2 }));
    m.castShadow = true;
    const b = new T.Mesh(beamG, beamM);
    b.scale.set(0.8, 1.6, 0.8);
    m.add(b);
    place(m, x, h + 0.2, z, Math.random() * TAU);
    m.scale.setScalar(1.5);
    bottle = m;
    toast('きしに、なにか 流れついている…');
    Snd.play('pearl');
    return;
  }
}
function dropBottle() {
  if (!bottle) return;
  scene.remove(bottle);
  bottle = null;
}
// 宝のうまっている場所をきめる
function treasureSpot(seed) {
  const r = rng(seed * 97 + 13);
  for (let i = 0; i < 400; i++) {
    const isle = seaOpen() && r() < 0.28,
      a = r() * TAU,
      d = Math.sqrt(r()) * (isle ? 190 : 430),
      x = (isle ? ISLE.x : 0) + Math.cos(a) * d,
      z = (isle ? ISLE.z : 0) + Math.sin(a) * d,
      h = height(x, z),
      b = biomeAt(x, z);
    if (h < 1.6 || h > 45 || slopeAt(x, z) > 0.45) continue;
    if (hyp(x - VILLAGE.x, z - VILLAGE.z) < 55 || HOMES.some((q) => hyp(x - q.x, z - q.z) < 26)) continue;
    if ((b == 'snow' || b == 'icev') && !S.abil.warm) continue;
    if (b == 'volcano') continue;
    return [Math.round(x), Math.round(z)];
  }
  return [100, 300];
}
const DIR8 = ['南', '南東', '東', '北東', '北', '北西', '西', '南西'];
function treasureHint([x, z]) {
  let b = null,
    bd = 1e9;
  ways.forEach((w, i) => {
    if ([10, 11, 13].includes(i) || w.sky) return;
    const d = hyp(w.x - x, w.z - z);
    if (d < bd) (bd = d), (b = w);
  });
  const a = Math.atan2(x - b.x, z - b.z);
  return `「${b.n}」のワープの花から、${DIR8[Math.round(((a + TAU) % TAU) / (Math.PI / 4)) % 8]}へ およそ${Math.round(bd / 10) * 10}歩。`;
}
function pickBottle() {
  S.tre.c = treasureSpot(S.tre.seed);
  puff(bottle.position, 24, ['#d6fff4', '#ffe27a', '#fff'], { s: 3, vy: 4 });
  dropBottle();
  Snd.play('got');
  save(1);
  say(
    'びんの手紙',
    [
      '「これを ひろった きみへ。わしの宝を ゆずろう。」',
      '手がきの宝の地図が 入っていた！ ' + treasureHint(S.tre.c),
      '（地図は「リュック」で いつでも見られるよ）',
    ],
    () => openPanel('bag'),
  );
}
// 羊皮紙ふうの地図。まわりの地形を かんたんにうつして、×をつける
function drawTreasure(c, hintE) {
  const g = c.getContext('2d'),
    [tx, tz] = S.tre.c,
    r = rng(S.tre.seed * 31 + 7),
    W = c.width,
    H_ = c.height,
    R = 150, // 横はばの半分（メートル）
    cx = tx + (r() - 0.5) * 130,
    cz = tz + (r() - 0.5) * 90,
    k = W / (2 * R),
    X = (x, z) => [(x - cx) * k + W / 2, (z - cz) * k + H_ / 2];
  g.fillStyle = '#f3e2b8';
  g.fillRect(0, 0, W, H_);
  const s = 8;
  for (let y = 0; y < H_; y += s)
    for (let x = 0; x < W; x += s) {
      const wx = (x - W / 2) / k + cx,
        wz = (y - H_ / 2) / k + cz,
        h = height(wx, wz),
        b = h < 0 ? 'w' : biomeAt(wx, wz);
      g.fillStyle =
        {
          w: '#9cc4b8',
          forest: '#c9cf94',
          desert: '#f0d391',
          snow: '#f7f0dc',
          icev: '#eaf0e6',
          marsh: '#c2cfa0',
          beach: '#f7e8bd',
          volcano: '#c79a7a',
          jungle: '#c4d296',
        }[b] || '#dbd99c';
      g.globalAlpha = 0.85 + r() * 0.15;
      g.fillRect(x, y, s, s);
    }
  g.globalAlpha = 1;
  // きしの線と、木や山のしるし
  g.strokeStyle = g.fillStyle = '#7a5634';
  g.lineWidth = 3;
  g.lineCap = 'round';
  for (let y = 0; y < H_; y += s)
    for (let x = 0; x < W; x += s) {
      const f = (a, b) => height((a - W / 2) / k + cx, (b - H_ / 2) / k + cz) < 0;
      if (f(x, y) != f(x + s, y)) g.fillRect(x + s - 2, y, 3, s);
      if (f(x, y) != f(x, y + s)) g.fillRect(x, y + s - 2, s, 3);
    }
  for (let i = 0; i < 46; i++) {
    const x = 20 + r() * (W - 40),
      y = 26 + r() * (H_ - 50),
      wx = (x - W / 2) / k + cx,
      wz = (y - H_ / 2) / k + cz,
      h = height(wx, wz);
    if (h < 1 || hyp(wx - tx, wz - tz) < 14) continue;
    const b = biomeAt(wx, wz);
    g.beginPath();
    if (h > 30 || b == 'snow' || b == 'volcano') g.moveTo(x - 11, y + 8), g.lineTo(x, y - 10), g.lineTo(x + 11, y + 8);
    else if (b == 'desert') g.arc(x, y + 6, 11, Math.PI, 0);
    else if (b == 'marsh') for (const q of [-5, 0, 5]) g.moveTo(x + q, y + 6), g.lineTo(x + q * 1.4, y - 6);
    else g.arc(x, y - 3, 8, 0, TAU), g.moveTo(x, y + 5), g.lineTo(x, y + 12);
    g.stroke();
  }
  g.textAlign = 'center';
  g.lineJoin = 'round';
  g.font = '900 21px "Zen Maru Gothic","Hiragino Maru Gothic ProN",sans-serif';
  ways.forEach((w) => {
    const [a, b] = X(w.x, w.z);
    if (w.sky || a < 30 || a > W - 30 || b < 30 || b > H_ - 20) return;
    g.beginPath();
    g.arc(a, b, 7, 0, TAU);
    g.fillStyle = '#d9577a';
    g.fill();
    g.strokeStyle = '#f7eccb';
    g.lineWidth = 6;
    g.strokeText(w.n, a, b - 14);
    g.fillStyle = '#5a3a1e';
    g.fillText(w.n, a, b - 14);
  });
  const [a, b] = X(tx, tz);
  g.strokeStyle = '#c8281e';
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(a - 17, b - 17), g.lineTo(a + 17, b + 17), g.moveTo(a + 17, b - 17), g.lineTo(a - 17, b + 17);
  g.stroke();
  // 方角と、こげたふち
  g.fillStyle = '#7a5634';
  g.fillText('北', W - 42, 34);
  g.beginPath();
  g.moveTo(W - 42, 42), g.lineTo(W - 33, 66), g.lineTo(W - 51, 66);
  g.fill();
  const v = g.createRadialGradient(W / 2, H_ / 2, H_ * 0.42, W / 2, H_ / 2, W * 0.62);
  v.addColorStop(0, 'rgba(122,78,30,0)');
  v.addColorStop(1, 'rgba(122,78,30,.6)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H_);
  if (hintE) hintE.textContent = '×じるしの場所を さがそう。' + treasureHint(S.tre.c) + ' 近づいたら「ほってみる」！';
}
const treDist = () => (S.tre.c ? hyp(S.tre.c[0] - P.pos.x, S.tre.c[1] - P.pos.z) : 1e9);
function dig() {
  if (digT > 0) return;
  const d = treDist(),
    p = V3(P.pos.x + Math.sin(P.yaw) * 0.8, P.pos.y + 0.2, P.pos.z + Math.cos(P.yaw) * 0.8);
  digT = 0.9;
  hero.sqv = -5;
  puff(p, 26, ['#8a6242', '#c49a6a', '#e8cfa0'], { s: 3, vy: 5, g: 12 });
  Snd.play('step');
  Snd.note(120, 0, 0.18, 0.12, 'triangle', 70);
  if (d > 4)
    return toast(
      d < 7 ? 'ちかい！ すぐそばの はず…' : d < 12 ? 'あたたかいぞ… もうすこし' : 'ここじゃないみたい。まだ すこし遠い',
    );
  const n = S.tre.n++,
    pay = (60 + ((n * 37) % 5) * 10) * (P.mt?.d.nose ? 2 : 1);
  S.tre.seed++;
  S.tre.c = null;
  bottleT = 60;
  S.pearls += pay;
  let text = `しんじゅ ${pay} が ざっくざく！`;
  const z = TPRIZE[n];
  if (z) {
    if (z[1]) {
      for (const h of S.homes) h.own['tz_' + z[0]] = (h.own['tz_' + z[0]] || 0) + 1;
      text += ` 家具「${FURN['tz_' + z[0]][0]}」も入っていた！（おうちに1つずつ）`;
    } else {
      giveItem(z[0]);
      text += ` 「${ITEMS[z[0]].n}」も入っていた！`;
    }
  } else {
    const c = Object.keys(CROPS)[n % 6];
    S.bag[c] = Math.min(99, have(c) + 4);
    text += ` ${CROPS[c][0]}も 4こ 入っていた！`;
  }
  puff(V3(p.x, p.y + 0.6, p.z), 70, ['#ffe27a', '#fff', '#ffb8d8', '#8be8ff'], { s: 6, vy: 8, l: 1.6 });
  Snd.play('win');
  P.dance = 3;
  hud();
  save(1);
  popup({ lead: '宝を ほりあてた！', title: `${n + 1}こめの宝`, text, btn: 'やったね' });
}
// ツチノコが かぎつけた宝へ、足もとから流れる矢印と、宝の場所の光
let scent = null;
const ARN = 9;
function stepScent(t) {
  const on = P.mt?.d.nose && S.tre.c && !P.room && !P.ride && !dimOf(P.pos.x) && P.biome != 'cloud',
    d = on ? treDist() : 0;
  if (!on) return void (scent && (scent.visible = false));
  if (!scent) {
    const s = new T.Shape(
      [
        [0, 0.9],
        [0.8, -0.1],
        [0.8, -0.65],
        [0, 0.25],
        [-0.8, -0.65],
        [-0.8, -0.1],
      ].map((q) => new T.Vector2(...q)),
    );
    const ge = new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }).rotateX(Math.PI / 2);
    scent = new T.Group();
    for (let i = 0; i < ARN; i++) {
      const m = new T.Mesh(ge, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }));
      m.rotation.order = 'YXZ';
      scent.add(m);
    }
    const mt = () =>
      new T.MeshBasicMaterial({ color: '#ffd23e', transparent: true, depthWrite: false, side: T.DoubleSide, fog: false });
    scent.add(
      new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 40, 28, 1, true).translate(0, 20, 0), mt()),
      new T.Mesh(new T.RingGeometry(1.5, 2.1, 40).rotateX(-Math.PI / 2), mt()),
    );
    scene.add(scent);
  }
  scent.visible = true;
  const [x, z] = S.tre.c,
    p = P.pos,
    yaw = Math.atan2(x - p.x, z - p.z),
    sx = Math.sin(yaw),
    sz = Math.cos(yaw),
    H = (a, b) => Math.max(0, ground(a, b, p.y + 4)) + 0.45,
    near_ = clamp(1 - d / 120, 0, 1), // 近いほど、赤く 速く
    c = new T.Color('#ffd23e').lerp(new T.Color('#ff4f7d'), near_),
    f = (t * (0.5 + near_ * 0.9)) % 1;
  scent.children.forEach((m, i) => {
    if (i < ARN) {
      const q = 3.4 + (i + f) * 2.3,
        k = Math.min(1, (i + f) * 0.8, (ARN - i - f) * 0.45);
      m.visible = q < d - 1.5;
      if (!m.visible) return;
      const a = p.x + sx * q,
        b = p.z + sz * q;
      m.position.set(a, H(a, b), b);
      m.rotation.set(-Math.atan2(H(a + sx * 0.7, b + sz * 0.7) - H(a - sx * 0.7, b - sz * 0.7), 1.4), yaw, 0);
      m.scale.setScalar(0.75 + 0.35 * k);
      m.material.color.copy(c);
      m.material.opacity = 0.95 * k;
    } else {
      m.visible = d < 60;
      m.position.set(x, H(x, z) - 0.2, z);
      m.material.opacity = i == ARN ? 0.2 + 0.08 * Math.sin(t * 4) : 0.8;
      if (i > ARN) m.scale.setScalar(1 + 0.15 * Math.sin(t * 5));
    }
  });
}
function stepTreasure(dt, t) {
  stepScent(t);
  digT = Math.max(0, digT - dt);
  if (bottle) {
    bottle.rotation.z = Math.sin(U.time.value * 1.6) * 0.15;
    if (S.tre.c || hyp(bottle.position.x - P.pos.x, bottle.position.z - P.pos.z) > 110) dropBottle();
    return;
  }
  if (S.tre.c) {
    // ツチノコは、宝のにおいがわかる
    if (P.mt?.d.nose && !dimOf(P.pos.x) && (P.sniff = (P.sniff || 0) - dt) <= 0) {
      const d = treDist();
      P.sniff = d < 60 ? 8 : 25;
      toast(
        d < 4
          ? 'くんくん… ここだ！ ほってみよう'
          : d < 60
            ? 'くんくん… ちかいよ！ 光の はしらを さがそう'
            : 'くんくん… やじるしの ほうに 宝の におい！',
      );
    }
    return;
  }
  if ((bottleT -= dt * (P.mt?.d.nose ? 3 : 1)) > 0) return;
  bottleT = 12;
  if (P.room || P.ride || bs || ta || race || panel || talk.on || !st('petals') || P.pos.y > 12) return;
  if (Math.random() < 0.4) spawnBottle();
}
Object.assign(ITEMS, {
  pirate: {
    n: 'かいぞくの ぼうし',
    s: 'head',
    build: (f) => {
      const g = hat(dome(0.44, '#2b2f45', { r: 0.8 }));
      for (const s of [-1, 1])
        g.add(
          mesh(sph(0.5, 24, 12), M_('#2b2f45', { r: 0.8 }), [0, 0.1, s * 0.24], [s * 0.35, 0, 0], [1.35, 0.55, 0.12]),
          mesh(tor(0.5, 0.025, 6, 30, Math.PI), '#ffd34d', [0, 0.1, s * 0.3], [s * 0.35, 0, 0], [1.33, 0.55, 1]),
        );
      g.add(
        mesh(sph(0.1, 14, 10), '#ffffff', [0, 0.18, 0.41], 0, [1, 0.9, 0.5]),
        mesh(sph(0.06, 10, 8), '#ffffff', [0, 0.1, 0.42], 0, [1, 0.8, 0.5]),
      );
      for (const s of [-1, 1]) g.add(mesh(sph(0.027, 8, 6), '#2b2f45', [s * 0.038, 0.18, 0.46]));
      f('head', g);
    },
  },
  eyep: {
    n: 'がんたい',
    s: 'face',
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(sph(0.15, 18, 12), M_('#2b2f45', { r: 0.7 }), onHead(0.34, 0.03, 1.08), [0, 0.5, 0], [1, 1.05, 0.3]),
        mesh(tor(0.52, 0.02, 6, 44), '#2b2f45', [0, 0.09, 0], [Math.PI / 2 - 0.12, 0.12, 0], [1.24, 0.98, 1]),
      );
      f('head', g);
    },
  },
  parrot: {
    n: 'てのりオウム',
    s: 'back',
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(sph(0.14, 16, 12), '#ff5a4a', [0, 0.1, 0], 0, [0.9, 1.25, 1]),
        mesh(sph(0.11, 16, 12), '#ff5a4a', [0, 0.31, 0.03]),
        mesh(cone(0.045, 0.1, 10), '#ffcf4d', [0, 0.29, 0.15], [Math.PI / 2 + 0.4, 0, 0]),
      );
      for (const s of [-1, 1])
        g.add(
          mesh(sph(0.022, 8, 6), '#1f1a2b', [s * 0.06, 0.34, 0.12]),
          mesh(sph(0.11, 12, 8), '#3f9be0', [s * 0.12, 0.1, -0.03], [0.3, 0, 0], [0.35, 1, 0.8]),
        );
      g.add(mesh(cone(0.06, 0.3, 8), '#3fbf7a', [0, -0.08, -0.15], [2.6, 0, 0], [1, 1, 0.4]));
      for (const s of [-1, 1]) g.add(mesh(sph(0.035, 8, 6), '#ffb02e', [s * 0.05, -0.08, 0.05], 0, [0.8, 0.6, 1.4]));
      // 頭が大きいので、肩の上だと うまってしまう。手の上に とまらせて、うでが動いても まっすぐに
      const P0 = g.position,
        up = new T.Quaternion(),
        lean = new T.Quaternion(),
        z = new T.Vector3(0, 0, 1);
      g.scale.setScalar(0.82);
      g.userData.anim = (t) => {
        const a = g.parent;
        if (!a) return;
        up.copy(a.quaternion).invert();
        g.quaternion.copy(up).multiply(lean.setFromAxisAngle(z, Math.sin(t * 3) * 0.08 - 0.1));
        P0.set(0, -0.36, 0).add(_pr.set(0.13, 0.12, 0.05).applyQuaternion(up));
      };
      f('armR', g);
    },
  },
});
const _pr = new T.Vector3();
const TZ = {
  gold: [
    'たからの山',
    0.8,
    () => [
      ...Array.from({ length: 46 }, (_, i) => {
        const y = Math.sqrt(i / 46),
          a = i * 2.4;
        return part(cyl(0.12, 0.12, 0.035, 14), {
          c: '#ffc21f',
          t: '#fff0a0',
          k: 1.25,
          p: [Math.cos(a) * y * 0.72, 0.45 - y * 0.42, Math.sin(a) * y * 0.72],
          r: [Math.sin(i * 7) * 0.5, 0, Math.cos(i * 5) * 0.5],
        });
      }),
      part(sph(0.62, 18, 10), { c: '#f0a81a', p: [0, 0.02, 0], s: [1, 0.6, 1] }),
      ...['#ff4f6f', '#4fb8ff', '#5fdc8a'].map((c, i) =>
        part(new T.OctahedronGeometry(0.12), { c, k: 1.4, p: [Math.cos(i * 2.1) * 0.34, 0.42, Math.sin(i * 2.1) * 0.34] }),
      ),
    ],
  ],
  globe: [
    'せかいの ちきゅうぎ',
    0.5,
    () => [
      part(cyl(0.32, 0.38, 0.1, 24), { c: '#8a5a34', t: '#b9834f', p: [0, 0.05, 0] }),
      part(cyl(0.05, 0.05, 0.4, 10), { c: '#ffd34d', p: [0, 0.28, 0] }),
      part(sph(0.46, 28, 20), { c: '#3f9be0', t: '#8fd8ff', p: [0, 0.95, 0] }),
      ...[
        [0.2, 1.1, 0.36, 0.2],
        [-0.3, 0.95, 0.3, 0.15],
        [0.35, 0.8, 0.12, 0.17],
        [-0.1, 1.2, -0.34, 0.19],
        [0.1, 0.72, -0.35, 0.14],
      ].map(([x, y, z, r]) => part(sph(r, 12, 8), { c: '#6fc25a', t: '#a8e07a', p: [x, y, z] })),
      part(tor(0.55, 0.035, 8, 40), { c: '#ffd34d', p: [0, 0.95, 0], r: [0, 0.4, 0.3] }),
    ],
  ],
  shipb: [
    'うみの たからぶね',
    1,
    () => [
      part(sph(0.8, 24, 14), { c: '#8a5230', t: '#c48a56', p: [0, 0.45, 0], s: [0.55, 0.5, 1.25] }),
      part(box(0.7, 0.08, 1.6), { c: '#d9a56a', p: [0, 0.62, 0] }),
      ...[-0.35, 0.35].map((z) => part(cyl(0.035, 0.045, 1.6, 8), { c: '#6b4028', p: [0, 1.35, z] })),
      ...[-0.35, 0.35].flatMap((z) =>
        [0, 1].map((i) =>
          part(sph(0.42, 16, 10), {
            c: '#fff6e2',
            t: '#ffffff',
            p: [0, 1.15 + i * 0.58, z + 0.08],
            s: [1.1 - i * 0.3, 0.62 - i * 0.1, 0.18],
          }),
        ),
      ),
      part(sph(0.1, 10, 8), { c: '#ff5a6a', k: 1.2, p: [0, 1.24, 0.53], s: [1, 1, 0.3] }),
      part(cone(0.06, 0.6, 8), { c: '#ffd34d', p: [0, 0.78, 1.15], r: [1.2, 0, 0] }),
      part(box(0.02, 0.18, 0.3), { c: '#ff5a6a', p: [0, 2.12, 0.2] }),
    ],
  ],
};
for (const k in TZ) FURN['tz_' + k] = Object.assign([TZ[k][0], 0, TZ[k][1], TZ[k][2]], { cat: 'prize' });
