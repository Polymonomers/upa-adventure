// 月の伝説「星くいバク ヌル」と、遺跡の伝説「大地の竜 ガイア」
Object.assign(FORMS, {
  // バク: 夜空の体に星、おなかに小さな銀河
  nuru: (k, a, b) => [
    ...LR((s) =>
      [1, -1].flatMap((q) => [
        ...limb([s * 0.24, 0.1, q * 0.27], [s * 0.22, 0.42, q * 0.24], 0.12, 0.15, '#8f7af0', a),
        bl(0.12, '#c8b8ff', [s * 0.24, 0.07, q * 0.3], [1, 0.55, 1.1]),
      ]),
    ),
    bl(0.5, a, [0, 0.7, -0.04], [0.98, 0.9, 1.16], b),
    // おなかの銀河（体のまるみに そわせる）
    ...LR((s) => [
      bl(0.3, '#140c34', [s * 0.425, 0.7, -0.04], [0.26, 0.9, 0.95]),
      ...range(16).map((i) => {
        const r = 0.03 + i * 0.0125,
          w = i * 0.72;
        return bl(
          0.033 - i * 0.0011,
          ['#ffe27a', '#ff9cd0', '#8be8ff'][i % 3],
          [s * (0.425 + 0.078 * Math.sqrt(Math.max(0, 1 - (r / 0.28) ** 2))), 0.7 + Math.sin(w) * r, -0.04 + Math.cos(w) * r],
          [0.6, 1, 1],
        );
      }),
    ]),
    // 体の星
    ...range(20).map((i) => {
      const w = i * 2.4,
        y = 0.94 - (i / 20) * 0.75,
        r = Math.sqrt(1 - y * y);
      return part(star(i % 4 ? 0.028 : 0.05, 0.02), {
        c: '#fff7c8',
        k: 1.7,
        p: [Math.cos(w) * r * 0.5, 0.7 + y * 0.46, -0.04 + Math.sin(w) * r * 0.59],
        r: [-y * 1.2, Math.PI / 2 - w, 0],
      });
    }),
    bl(0.36, a, [0, 1.0, 0.56], [1, 0.92, 0.96], b),
    ...range(6).map((i) =>
      bl(
        0.15 - i * 0.013,
        i % 2 ? '#a898ff' : '#8f7af0',
        [0, 0.92 - i * 0.062 + (i > 3 ? (i - 3) * 0.055 : 0), 0.86 + i * 0.062],
        [1, 0.95, 0.8],
      ),
    ),
    ...LR((s) => [
      bl(0.035, '#3a2a6a', [s * 0.035, 0.665, 1.2]),
      bl(0.13, a, [s * 0.27, 1.27, 0.46], [0.85, 1.1, 0.5], '#c8b8ff', [0, 0, -s * 0.5]),
      bl(0.075, '#ff9cd0', [s * 0.275, 1.27, 0.5], [0.8, 1.1, 0.5], null, [0, 0, -s * 0.5]),
      bl(0.055, '#ff9cd0', [s * 0.27, 0.91, 0.79], [1.1, 0.7, 0.4]),
    ]),
    ...eyes(0.18, 1.07, 0.84, 0.062),
    part(star(0.12, 0.04), { c: '#ffe27a', k: 1.6, p: [0, 1.28, 0.8], r: [-0.45, 0, 0] }),
    ...limb([0, 0.82, -0.56], [0, 1.0, -0.76], 0.045, 0.035, a),
    part(star(0.15, 0.06), { c: '#ffe27a', k: 1.7, p: [0, 1.1, -0.82] }),
  ],
  // ずんぐりした地竜: 背中にコケと水晶、前足は大きなシャベルのつめ
  gaia: (k, a, b) => [
    ...LR((s) => [
      ...limb([s * 0.3, 0.12, -0.3], [s * 0.27, 0.5, -0.26], 0.15, 0.2, a),
      ...limb([s * 0.4, 0.16, 0.36], [s * 0.3, 0.56, 0.26], 0.17, 0.2, a),
      bl(0.18, a, [s * 0.41, 0.12, 0.42], [1.15, 0.6, 1.2]),
      ...range(3).map((i) =>
        part(cone(0.065, 0.3, 8), {
          c: '#fff3d0',
          p: [s * 0.41 + (i - 1) * 0.115, 0.11, 0.68],
          r: [Math.PI / 2, 0, 0],
          s: [1, 1, 0.6],
        }),
      ),
      ...range(3).map((i) => bl(0.045, '#fff3d0', [s * 0.3 + (i - 1) * 0.08, 0.05, -0.15], [1, 0.8, 1.3])),
    ]),
    bl(0.52, a, [0, 0.66, -0.06], [1.02, 0.84, 1.18]),
    bl(0.44, b, [0, 0.53, 0.02], [0.96, 0.78, 1.18]),
    ...range(5).map((i) => bl(0.27 - i * 0.045, a, [0, 0.52 - i * 0.045, -0.6 - i * 0.19], [1, 0.9, 1])),
    bl(0.13, '#6fd0c0', [0, 0.36, -1.5], [0.7, 0.8, 1.3], '#d8fff6'),
    // コケ
    ...range(15).map((i) => {
      const w = i * 2.4,
        r = Math.sqrt(i / 15) * 0.42;
      return bl(
        0.13 + (i % 3) * 0.02,
        i % 2 ? '#6fb65a' : '#8fd07a',
        [Math.cos(w) * r, 1.03 - r * r * 0.75, -0.1 + Math.sin(w) * r * 1.15],
        [1.15, 0.6, 1.15],
      );
    }),
    // 水晶と小さな花
    ...[
      [0, 0.2, 0.5, 0],
      [0.2, -0.08, 0.36, 0.45],
      [-0.2, -0.1, 0.4, -0.45],
      [0.05, -0.38, 0.44, 0.1],
      [-0.12, -0.6, 0.26, -0.2],
    ].map(([x, z, h, r], i) =>
      part(new T.ConeGeometry(0.095, h, 6), {
        c: ['#3fd0c8', '#5fb8ff', '#8a7af0'][i % 3],
        t: '#eafffc',
        k: 1.35,
        p: [x, 1.08 + h * 0.34 - (z < -0.3 ? 0.14 : 0), z - 0.06],
        r: [-0.28, 0, -r],
      }),
    ),
    ...LR((s) => bl(0.05, '#ff9cc4', [s * 0.32, 0.99, 0.12], [1, 0.7, 1])),
    // 頭
    bl(0.33, a, [0, 0.94, 0.62], [1.08, 0.92, 1]),
    bl(0.24, b, [0, 0.83, 0.86], [1.12, 0.72, 0.95]),
    ...LR((s) => [
      bl(0.028, '#6a4a3a', [s * 0.07, 0.9, 1.07]),
      part(cone(0.075, 0.32, 10), { c: '#fff3d0', t: '#ffd98a', p: [s * 0.24, 1.26, 0.52], r: [-0.45, 0, -s * 0.45] }),
      bl(0.09, a, [s * 0.36, 0.99, 0.5], [1.4, 0.6, 0.6], '#b08a64', [0, 0, s * 0.35]),
      bl(0.055, '#ffab8a', [s * 0.26, 0.86, 0.84], [1, 0.7, 0.5]),
    ]),
    part(cone(0.06, 0.16, 8), { c: '#fff3d0', p: [0, 1.0, 1.02], r: [0.6, 0, 0] }),
    ...eyes(0.18, 1.02, 0.86, 0.06),
  ],
});
MOUNTS.x_nuru = {
  sp: 18,
  w: 15,
  j: 1.3,
  hole: 1,
  s: 1.65,
  at: [1.8, -0.12],
  b: 'ものあつめ',
  mag: 13,
  d: 'まわりの物が すこしずつ よってくる。「ブラックホール」（Cキー）で、まわりの素材としんじゅを すいよせて、足もとに おとす',
};
MOUNTS.x_gaia = {
  sp: 17,
  w: 10,
  j: 1.15,
  dig: 34,
  s: 1.75,
  at: [1.95, -0.12],
  b: '地面の中の速さ',
  d: '「もぐる」（Cキー）で地面の中へ。もういちど押すと、どーんと とび出す',
};

// ---- とくぎのボタン ---- もぐるボタンを、乗っている子に合わせて使う
const skillName = () => {
  const m = P.mt;
  if (m?.d.roll) return YD ? '' : 'ゆめ\nびらき';
  if (m?.d.dig) return m.dig ? 'とびだす' : 'もぐる';
  if (m?.d.era) return canEra() ? '時わたり' : holdName();
  if (m?.d.oro) return oroName();
  if (m?.den) return denName();
  if (m?.d.hole) return hole ? '……' : 'ブラック\nホール';
  return '';
};
function mountSkill(on) {
  const m = P.mt;
  if (!m) return;
  const tap = on && !m.sk;
  m.sk = on;
  if (m.d.hole && tap) startHole();
  if (m.d.oro && tap) oroFire(S.oro.s);
  if (m.den && tap) denSkill();
  if (m.d.roll && tap) openDream();
  if (m.d.era && tap) canEra() ? eraShift() : toggleHold();
  if (m.d.dig) {
    if (m.dig) {
      const y = height(P.pos.x, P.pos.z);
      m.dt += 0.016;
      if (tap || In.jump > 0) return (In.jump = 0), burst();
      // 水ぎわや、足場のはしでは外へ出る
      if ((y < 0.25 && P.pos.y < 3) || (P.air > 0.25 && m.dt > 0.5)) return burst(1);
    } else if (tap) {
      if (!P.ground || overWater()) return toast('地面の上で もぐろう');
      m.dig = 1;
      m.dt = m.run2 = 0;
      Snd.note(120, 0, 0.5, 0.25, 'triangle', 50);
      dirtPuff(P.pos, 40, 5);
    }
  }
}
const dirtC = () =>
  P.biome == 'snow' || P.biome == 'icev'
    ? ['#ffffff', '#d8ecff', '#b8d0e8']
    : P.biome == 'desert' || P.biome == 'beach'
      ? ['#f0d498', '#ffe8b8', '#d8b070']
      : P.biome == 'moon'
        ? ['#c4c0d8', '#8d8aa8', '#ffffff']
        : P.biome == 'cloud'
          ? ['#ffffff', '#dfe8ff']
          : ['#a8875a', '#7a5a3c', '#d8c09a'];
const dirtPuff = (p, n, s) => puff(V3(p.x, p.y + 0.3, p.z), n, dirtC(), { s, vy: s * 1.3, g: 12, sz: 0.42, l: 0.9 });
// 地面から とび出す。よく進んだあとは、うまっていたものも飛び出す
function burst(small) {
  const m = P.mt;
  m.dig = 0;
  P.vel.y = (small ? 9 : 25) * (P.biome == 'moon' ? 0.62 : 1);
  P.ground = false;
  P.jumps = 1;
  P.air = 0.2;
  m.sk = 1;
  dirtPuff(P.pos, small ? 24 : 70, small ? 4 : 8);
  Snd.play('dbl');
  Snd.note(70, 0, 0.5, 0.3, 'triangle', 160);
  if (!small && m.run2 > 30) {
    m.run2 = 0;
    if (S.make) for (let i = 0; i < 2 + ((Math.random() * 2) | 0); i++) dropMat(P.pos, 3 + Math.random() * 3.5);
    else getPearl(2), Snd.play('pearl');
    hud();
  }
}
const matHere = () => {
  const L = Object.keys(MAT).filter((k) => MAT[k][3].split(' ').includes(placeKey()));
  if (!L.length) return 'ishi';
  if (Math.random() < 0.05) return 'houseki';
  const W = L.map((k) => [0, 6, 4, 1.6][MAT[k][4]]);
  let q = Math.random() * W.reduce((a, c) => a + c, 0);
  return L[W.findIndex((w) => (q -= w) < 0)] || L[0];
};
// 足もとから素材がぽんと出る
function dropMat(at, d, far, kind) {
  const a = Math.random() * TAU,
    x = at.x + Math.cos(a) * d,
    z = at.z + Math.sin(a) * d,
    y = critY(x, z);
  if (Math.abs(y - at.y) > (far ? 45 : 5) || (y < 0.25 && P.biome != 'city')) return;
  const k = kind || matHere();
  matMat ??= M_('#ffffff', { v: 1, e: 0.22, r: 0.6 });
  const m = new T.Mesh(merge(matGeo(k)), matMat);
  m.castShadow = true;
  m.scale.setScalar(1.35);
  place(m, at.x, at.y, at.z, a);
  if (far) m.position.set(x, y, z);
  matM.push({ k, m, o: a, y, pop: far ? null : 0, a: at.clone(), b: V3(x, y, z) });
  return 1;
}

// ---- 地面の中を進む ----
let mound = null;
const MOUND = () => {
  const L = range(9).map((i) =>
    part(new T.DodecahedronGeometry(0.42 + (i % 3) * 0.12), {
      c: '#8a6848',
      t: '#c09a6a',
      p: [Math.cos(i * 2.4) * 0.34 * Math.sqrt(i), 0.12, Math.sin(i * 2.4) * 0.34 * Math.sqrt(i)],
    }),
  );
  return new T.Mesh(
    merge([part(sph(1.35, 18, 10), { c: '#7a5a3c', t: '#b08a5c', p: [0, 0, 0], s: [1, 0.55, 1.25] }), ...L]),
    M_('#ffffff', { v: 1, r: 1 }),
  );
};
function showMound(p, yaw, t, on) {
  if (!on) return void (mound && (mound.visible = false));
  if (!mound) {
    mound = MOUND();
    mound.castShadow = true;
    scene.add(mound);
  }
  mound.visible = true;
  mound.position.set(p.x, p.y - 0.08 + Math.sin(t * 21) * 0.08, p.z);
  mound.rotation.y = yaw + Math.sin(t * 13) * 0.12;
}

// ---- ブラックホール ----
let hole = null;
const HOLER = 75, // すいよせる広さ
  HOLET = 5;
function startHole() {
  if (hole) return;
  const g = new T.Group(),
    core = new T.Mesh(sph(1, 28, 20), new T.MeshBasicMaterial({ color: '#05020f', fog: false })),
    disk = new T.Mesh(
      new T.RingGeometry(1.15, 3, 60, 1).rotateX(-Math.PI / 2),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { t: U.time },
        vertexShader: 'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 q;uniform float t;void main(){float r=length(q),a=atan(q.y,q.x);float s=.5+.5*sin(a*3.+r*5.-t*9.);float f=smoothstep(3.,1.5,r)*smoothstep(1.1,1.3,r);vec3 c=mix(vec3(.55,.35,1.),vec3(1.,.75,.95),s);c=mix(c,vec3(1.,.95,.7),smoothstep(1.7,1.15,r));gl_FragColor=vec4(c*1.25,f*(.45+.55*s));}',
      }),
    ),
    rim = new T.Mesh(tor(1.04, 0.07, 10, 44), new T.MeshBasicMaterial({ color: '#ffe9b0', fog: false }));
  g.add(core, disk, rim);
  scene.add(g);
  hole = { g, rim, t: 0, n: 0, fly: [] };
  // まだ拾っていないしんじゅも、もういちど すいよせる
  for (const f of falls.splice(0)) hole.fly.push({ m: f.m, q: f.q, s: 0 }); // 見えない所にある素材も、とんでくる
  if (S.make) for (let i = matM.length, q = 0; i < 16 && q < 70; q++) if (dropMat(P.pos, 14 + Math.random() * 56, 1)) i++;
  Snd.note(220, 0, 2.6, 0.2, 'sine', 40);
  Snd.note(110, 0, 4.6, 0.16, 'triangle', 55);
}
// すいこんだものを、足もとのまわりに落とす。拾うのは自分で
const dropSpot = (i, n) => {
  for (let q = 0; q < 14; q++) {
    const a = i * 2.4 + q * 0.9,
      d = 3.2 + Math.sqrt((i + 0.5) / Math.max(6, n)) * 4.6 + q * 0.15,
      x = P.pos.x + Math.cos(a) * d,
      z = P.pos.z + Math.sin(a) * d,
      y = critY(x, z);
    if (Math.abs(y - P.pos.y) < 4 && (y > 0.25 || P.biome == 'city')) return V3(x, y, z);
  }
  return V3(P.pos.x + Math.cos(i * 2.4) * 3.4, P.pos.y, P.pos.z + Math.sin(i * 2.4) * 3.4);
};
const falls = []; // 落ちているしんじゅ
function endHole(quiet) {
  if (!hole) return;
  const h = hole,
    p = h.g.position.clone();
  hole = null;
  // おまけの1こ
  if (S.make && !quiet && h.n) {
    const r = Math.random();
    dropMat(P.pos, 4, 1, r < 0.08 ? 'houseki' : r < 0.18 ? 'hoshi' : null);
    const c = matM[matM.length - 1];
    c.suck = c.in = 1;
  }
  const M = matM.filter((c) => c.suck),
    n = M.length + h.fly.length;
  M.forEach((c, i) => {
    c.b = dropSpot(i, n);
    c.a = c.in ? p.clone() : c.m.position.clone();
    c.y = c.b.y;
    c.pop = 0;
    c.suck = c.in = 0;
    c.m.visible = true;
  });
  h.fly.forEach((f, i) => {
    f.m.visible = true;
    falls.push({ m: f.m, q: f.q, a: f.in ? p.clone() : f.m.position.clone(), b: dropSpot(M.length + i, n), pop: 0, o: i });
  });
  scene.remove(h.g);
  h.g.traverse((o) => o.geometry?.dispose());
  hud();
  if (quiet) return;
  puff(p, 80, ['#c8a0ff', '#fff', '#ffe27a', '#8be8ff'], { s: 9, vy: 3, l: 1.4 });
  Snd.play('win');
  toast(n ? 'まわりに おちてきたよ！ すぐに よってくるよ' : 'まわりには なにも なかったみたい');
}
function stepFalls(dt, t) {
  for (let i = falls.length - 1; i >= 0; i--) {
    const f = falls[i],
      p = f.m.position;
    f.pop = Math.min(1, f.pop + dt * 1.7);
    p.lerpVectors(f.a, f.b, f.pop);
    p.y += f.pop < 1 ? Math.sin(f.pop * Math.PI) * 3 : 0.55 + Math.sin(t * 2 + f.o) * 0.1;
    const get =
        f.pop >= 1 && ((hyp(p.x - P.pos.x, p.z - P.pos.z) < 1.7 && Math.abs(p.y - P.pos.y) < 3) || p2near(p.x, p.y, p.z, 1.7)),
      far = P.room || P.ride || hyp(p.x - P.pos.x, p.z - P.pos.z) > 60;
    if (!get && !far) continue;
    scene.remove(f.m);
    falls.splice(i, 1);
    if (get) {
      getPearl(fxOn('pearl') ? 2 : 1);
      Snd.play('pearl');
      puff(p, 7, ['#fff', '#ffc7de'], { s: 1.8, sz: 0.15 });
    } else f.q.off = 0.01; // 拾わずに はなれたら、もとの場所へもどる
  }
}
function stepHole(dt, t) {
  const h = hole;
  if (!h) return;
  if (!P.mt?.d.hole || P.room || P.ride) return endHole(1);
  h.t += dt;
  const p = h.g.position.set(P.pos.x, P.pos.y + 5.6, P.pos.z),
    k = Math.min(1, h.t / 0.5) * (h.t > HOLET - 0.3 ? Math.max(0.1, (HOLET - h.t) / 0.3) : 1),
    R = HOLER * Math.min(1, h.t / 1.6);
  h.g.scale.setScalar(k * (1 + Math.sin(t * 9) * 0.04));
  h.rim.lookAt(cam.position);
  h.g.rotation.x = 0.32;
  for (let i = 0; i < 2; i++) {
    const a = Math.random() * TAU,
      d = 5 + Math.random() * 6;
    puff(V3(p.x + Math.cos(a) * d, p.y - 3 + Math.random() * 4, p.z + Math.sin(a) * d), 1, ['#c8a0ff', '#fff', '#ffb8e8'], {
      s: 0.2,
      vy: 1.6,
      g: -1,
      sz: 0.2,
      l: 0.6,
    });
  }
  // 素材: うずをまいて近づく
  for (let i = matM.length - 1; i >= 0; i--) {
    const c = matM[i],
      q = c.m.position,
      d = hyp(q.x - p.x, q.z - p.z);
    if (!c.suck && d < R) (c.suck = 0.01), (c.pop = null), (c.mag = 0);
    if (!c.suck) continue;
    c.suck += dt;
    if (c.in) q.copy(p);
    else if (pullIn(q, p, c.suck, dt)) {
      c.in = 1;
      c.m.visible = false;
      h.n++;
      gulp(p);
    }
  }
  // しんじゅ
  for (const q of pearls)
    if (!q.off && hyp(q.x - p.x, q.z - p.z) < R && Math.abs(q.y - P.pos.y) < 40) {
      q.off = 240;
      const m = new T.Mesh(EGG[0], EGG[1]);
      m.position.set(q.x, q.y, q.z);
      scene.add(m);
      h.fly.push({ m, q, s: 0 });
      showPearls();
    }
  for (let i = h.fly.length - 1; i >= 0; i--) {
    const f = h.fly[i];
    f.s += dt;
    if (!f.in && pullIn(f.m.position, p, f.s, dt)) {
      f.in = 1;
      f.m.visible = false;
      h.n++;
      gulp(p);
    }
  }
  if (h.t >= HOLET && ((h.fly.every((f) => f.in) && !matM.some((c) => c.suck && !c.in)) || h.t > HOLET + 1.5)) endHole();
}
function pullIn(q, p, s, dt) {
  const dx = p.x - q.x,
    dy = p.y - q.y,
    dz = p.z - q.z,
    d = Math.hypot(dx, dy, dz) || 1,
    v = Math.min(d, (6 + s * 30) * dt),
    w = Math.min(1, d / 6) * 7 * dt;
  q.x += (dx / d) * v - (dz / d) * w;
  q.y += (dy / d) * v;
  q.z += (dz / d) * v + (dx / d) * w;
  return d < 1.3;
}
const gulp = (p) => {
  Snd.note(660 + Math.random() * 500, 0, 0.14, 0.08, 'sine', 1500);
  puff(p, 5, ['#ffe27a', '#fff'], { s: 2, vy: 1 });
};
// 生き物は、ふわっと浮いて くるくる回るだけ
function holeLift(c, dt) {
  const near_ = hole && hyp(c.m.position.x - P.pos.x, c.m.position.z - P.pos.z) < 16 && !SWIM[c.f];
  c.up = lerp(c.up || 0, near_ ? 1.9 : 0, Math.min(1, dt * 3));
  if (c.up < 0.02) return;
  c.m.position.y += c.up;
  c.m.rotation.y = c.a + U.time.value * 5;
}

// ---- いつもの ひきよせ（ヌル）。ツチノコは、その場で ぱっと拾う ----
const mags = []; // とんでくる しんじゅ
const magR = () => (P.mt?.d.mag && !hole && !P.room && !P.ride ? P.mt.d.mag : 0);
// うかんで、うずをまきながら、だんだん速く
function magFly(m, f, dt) {
  const q = m.position,
    dx = P.pos.x - q.x,
    dy = P.pos.y + 0.9 - q.y,
    dz = P.pos.z - q.z,
    d = Math.hypot(dx, dy, dz) || 1,
    v = Math.min(d, (1.5 + f.mag * f.mag * 16) * dt),
    w = Math.min(1, d / 5) * 3.5 * dt;
  f.mag += dt;
  q.x += (dx / d) * v - (dz / d) * w;
  q.y += (dy / d) * v + Math.max(0, 0.7 - f.mag) * 5 * dt;
  q.z += (dz / d) * v + (dx / d) * w;
  m.rotation.y += dt * 9;
  return d < 1.2 || d > 70;
}
function magCrit(c, i, d) {
  const keep = 3.4 + (i % 4) * 0.8;
  c.t = 0.5;
  c.a = Math.atan2(P.pos.x - c.m.position.x, P.pos.z - c.m.position.z);
  c.go = d > keep;
}
function stepMag(dt) {
  const R = P.mt?.d.nose ? 0 : magR(),
    p = P.pos,
    in_ = (q) => hyp(q.x - p.x, q.z - p.z) < R && Math.abs(q.y - p.y) < 16;
  if (R) {
    for (const c of matM) if (!c.mag && !c.suck && c.pop == null && in_(c.m.position)) c.mag = 0.01;
    for (let i = falls.length - 1; i >= 0; i--)
      if (falls[i].pop >= 1) mags.push({ m: falls[i].m, mag: 0.01 }), falls.splice(i, 1);
    let n = 0;
    for (const q of pearls)
      if (!q.off && in_(q)) {
        q.off = 240;
        n = 1;
        const m = new T.Mesh(EGG[0], EGG[1]);
        m.position.set(q.x, q.y, q.z);
        scene.add(m);
        mags.push({ m, mag: 0.01 });
      }
    if (n) showPearls();
  }
  for (const c of matM)
    if (c.mag && !c.suck && (P.room || P.ride || magFly(c.m, c, dt))) {
      c.mag = 0;
      c.y = p.y;
      if (!P.room && !P.ride) c.m.position.set(p.x, p.y, p.z);
    }
  for (let i = mags.length - 1; i >= 0; i--) {
    const f = mags[i];
    if (!P.room && !P.ride && !magFly(f.m, f, dt)) continue;
    scene.remove(f.m);
    mags.splice(i, 1);
    getPearl(fxOn('pearl') ? 2 : 1);
    Snd.play('pearl');
    puff(f.m.position, 7, ['#fff', '#ffc7de'], { s: 1.8, sz: 0.15 });
  }
}

// ---- 毎フレーム ----
let hid = 0,
  starK = 1;
function stepEarth(dt, t) {
  if (sg) sgLight();
  if (te) tedLight();
  stepHole(dt, t);
  stepFalls(dt, t);
  stepMag(dt);
  const m = P.mt,
    dig = !!m?.dig;
  if (dig) {
    const v = hyp(P.vel.x, P.vel.z);
    m.run2 += v * dt;
    m.q.visible = hero.g.visible = false;
    if (petG) petG.visible = false;
    if (P2.on) P2.h.g.visible = false;
    showMound(P.pos, P.yaw, t, 1);
    if (Math.random() < dt * (8 + v * 1.6))
      puff(V3(P.pos.x - Math.sin(P.yaw) * 0.8, P.pos.y + 0.4, P.pos.z - Math.cos(P.yaw) * 0.8), 2, dirtC(), {
        s: 2.2,
        vy: 3.4,
        g: 11,
        sz: 0.34,
        l: 0.7,
      });
    if ((m.rum = (m.rum || 0) - dt) < 0) (m.rum = 0.16), Snd.note(60 + Math.random() * 25, 0, 0.16, 0.12, 'triangle', 45);
    hid = 1;
  } else if (hid) {
    hid = 0;
    hero.g.visible = true;
    if (m) m.q.visible = true;
    if (petG) petG.visible = !!S.pet;
    if (P2.h) P2.h.g.visible = P2.on;
    showMound(null, 0, 0, 0);
  }
  if (!dig) {
    const y = myth;
    showMound(y?.g.position, y?.a, t, y?.f == 'gaia' && y.under);
  }
  // ヌルがいるあいだは、月の星が すいこまれて へっていく
  starK = lerp(starK, myth?.f == 'nuru' && myth.st != 'bye' ? 0.06 : 1, Math.min(1, dt * 0.5));
  U.stars.value = starK;
  if (myth?.f == 'nuru' && Math.random() < dt * 5) {
    const q = myth.g.position,
      a = Math.random() * TAU;
    puff(V3(q.x + Math.cos(a) * 3, q.y + 9 + Math.random() * 5, q.z + Math.sin(a) * 3), 1, ['#fff7c8', '#ffe27a'], {
      s: 0.3,
      vy: -6,
      g: 0,
      sz: 0.36,
      l: 1.4,
    });
  }
}

// ---- 出会い方 ----
const NURUAT = [-84, -34];
// ヌルは「しずかの クレーター」の近くにいるときだけ現れる。それいがいは、ふつうの出方
const mythSpot = (k) =>
  k == 'x_nuru' ? (hyp(P.pos.x - DIM.moon.x - NURUAT[0], P.pos.z - NURUAT[1]) < 60 ? MO(...NURUAT) : 0) : null;
// ガイア: 土のもこもこが動きまわり、ときどき顔を出す。先まわりして、顔を出したところで待つ
function stepGaia(y, dt, t, d, sp) {
  const p = y.g.position;
  y.ph = (y.ph ?? 3) - dt;
  if (y.under == null) y.under = 1;
  if (y.ph <= 0) {
    if (y.under) {
      // うぱの近くまで来たら、そこで顔を出す
      y.under = 0;
      y.ph = 6.5;
      y.a = Math.atan2(P.pos.x - p.x, P.pos.z - p.z);
      Snd.note(90, 0, 0.4, 0.25, 'triangle', 200);
    } else gaiaDive(y);
    puff(V3(p.x, p.y + 0.4, p.z), 34, dirtC(), { s: 4.5, vy: 6, g: 12, sz: 0.42 });
  }
  if (y.under) {
    if ((y.go -= dt) < 0) {
      y.go = 1.2 + Math.random();
      const c = Math.atan2(P.pos.x - p.x, P.pos.z - p.z);
      // 遠いときは うぱの方へ、近いときは まわりを回る
      y.a = d > 14 ? c + (Math.random() - 0.5) * 1.2 : c + (Math.random() < 0.5 ? 1 : -1) * (1.2 + Math.random() * 0.8);
    }
    const x = p.x + Math.sin(y.a) * 4.2 * dt,
      z = p.z + Math.cos(y.a) * 4.2 * dt;
    if (height(x, z) > 0.4 && biomeAt(x, z) == 'valley' && farRex(x, z)) (p.x = x), (p.z = z);
    else y.a += 1.8;
    if (Math.random() < dt * 9) puff(V3(p.x, p.y + 0.4, p.z), 1, dirtC(), { s: 1.6, vy: 2.6, g: 11, sz: 0.32, l: 0.7 });
  } else if (d < 11 && !fxOn('friend') && (sp > 9 || P.vel.y > 4)) {
    y.calm = Math.max(0, y.calm - 0.35);
    gaiaDive(y);
    toast('びっくりして もぐっちゃった！ 顔を出したら、走らずに そーっと');
    Snd.play('no');
  } else if (d < 8) {
    y.ph = Math.max(y.ph, 1.2); // そばにいるあいだは、ひっこまない
    y.calm = Math.min(1, y.calm + dt * (sp < 1.2 ? 0.3 : 0.14));
    if (y.calm >= 1) {
      y.st = 'friend';
      Snd.play('got');
      toast('ガイアが 心をひらいた！ そばへ行って ふれあおう');
    }
  }
  p.y = height(p.x, p.z);
  y.up = lerp(y.up || 0, y.under ? 0 : 1, 1 - Math.exp(-dt * 8));
  y.q.position.y = (y.up - 1) * 2.4 + (y.under ? 0 : Math.sin(t * 2) * 0.03);
  y.q.visible = y.up > 0.04;
  y.g.rotation.y = y.a;
  y.b.visible = d > 16;
}
const gaiaDive = (y) => ((y.under = 1), (y.ph = 4.5 + Math.random() * 2), (y.go = 0));

// ティラノの足もとには行かない
const farRex = (x, z) => hyp(x - DIM.ruin.x - 82, z + 56) > 15;
