// 時の輪 ウロボロス: 千年まえと いまを その場で行き来し、時間を とめる
'use strict';
const uroTube = (ct, rf, cf, N = 190, M = 20) => {
  const g = new T.BufferGeometry(),
    p = [],
    n = [],
    c = [],
    V = [],
    Q = [];
  for (let i = 0; i <= N; i++) Q.push(ct(i / N));
  let o = V3(0, 1, 0);
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      d = Q[Math.min(N, i + 1)]
        .clone()
        .sub(Q[Math.max(0, i - 1)])
        .normalize();
    o.addScaledVector(d, -o.dot(d)).normalize();
    const x = V3().crossVectors(d, o),
      r = rf(t) * (i == N ? 0.05 : 1),
      row = [];
    for (let j = 0; j <= M; j++) {
      const f = (j / M) * TAU,
        q = o.clone().multiplyScalar(Math.cos(f)).addScaledVector(x, Math.sin(f)),
        k = cf(t, Math.cos(f));
      row.push([Q[i].clone().addScaledVector(q, r).toArray(), q.toArray(), [k.r, k.g, k.b]]);
    }
    V.push(row);
  }
  const add = (v) => {
    p.push(...v[0]);
    n.push(...v[1]);
    c.push(...v[2]);
  };
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const A = V[i][j],
        B = V[i + 1][j],
        D = V[i][j + 1],
        E = V[i + 1][j + 1];
      [A, D, B, B, D, E].forEach(add);
    }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2).fill(0.02), 2));
  return g;
};
const uroPal = {
  day: [
    ['#ff9db8', 0],
    ['#ffb84a', 0.13],
    ['#5fc8ee', 0.3],
    ['#3f96ea', 0.48],
    ['#ff8038', 0.64],
    ['#9a3fc4', 0.76],
    ['#2f2a86', 0.88],
    ['#211e66', 1],
  ],
  belly: '#fff4dc',
};
// 頭: しっぽを ぱくっ
function uroHead() {
  const H = [];
  const e = (L_) => H.push(...[L_].flat());
  const HC = '#ff9db8',
    HT = '#ffc4d2';
  e(bl(0.5, HC, [0, 0.07, -0.02], [1.14, 0.84, 1.0], HT));
  e(bl(0.42, HC, [0, -0.02, 0.12], [1.14, 0.62, 1.0], HT));
  e(bl(0.4, '#fff4dc', [0, -0.13, 0.06], [1.1, 0.55, 1.0]));
  e(bl(0.33, '#a83a58', [0, -0.105, 0.18], [1.1, 0.24, 0.98]));
  e(
    LR((s) => [
      bl(0.135, '#241a40', [s * 0.275, 0.14, 0.385], [0.82, 1.2, 0.5], '#4a3a90', [-0.12, s * 0.55, 0]),
      part(sph(0.046, 10, 8), { c: '#ffffff', k: 1.35, p: [s * 0.262, 0.205, 0.452] }),
      part(sph(0.022, 8, 6), { c: '#ffffff', k: 1.35, p: [s * 0.32, 0.085, 0.435] }),
      bl(0.075, '#ff7a9c', [s * 0.42, -0.02, 0.3], [0.55, 0.6, 0.9], '#ff7a9c', [0, s * 0.7, 0]),
      bl(0.014, '#c05a78', [s * 0.05, 0.02, 0.53]),
    ]),
  );
  // ひたいの 太陽（日どけい）
  const sun = [
    part(sph(0.115, 14, 10), { c: '#ffc83a', t: '#fff3b0', k: 1.15, p: [0, 0.41, 0.18], s: [1, 1, 0.5], r: [-0.72, 0, 0] }),
    ...[...Array(8)].map((_, i) => {
      const a = (i * TAU) / 8;
      return part(cone(0.04, 0.12, 6), { c: '#ffc83a', t: '#fff3b0', k: 1.1, p: [0, 0, 0], r: [0, 0, -a] })
        .translate(Math.sin(a) * 0.185, Math.cos(a) * 0.185, 0)
        .rotateX(-0.72)
        .translate(0, 0.4, 0.17);
    }),
  ];
  // 耳のような ちいさな羽: 時計のはり
  return [...H, ...sun];
}
const uroGeo = (o = {}) => {
  const OUT = [],
    R = o.R || 1.42,
    r0 = o.r || 0.33,
    hs = o.hs || 1,
    cy = R + r0 * 1.02,
    th = 0.02,
    L = TAU - 0.42,
    k0 = (r0 / 0.33) * hs,
    ha = th + 0.12;
  const S_ = uroPal.day.map(([c, t]) => [C(c), t]),
    be = C(uroPal.belly),
    tmp = new T.Color();
  const grad = (t) => {
    let i = 0;
    while (i < S_.length - 2 && t > S_[i + 1][1]) i++;
    const [a, x] = S_[i],
      [b, y] = S_[i + 1];
    return tmp.copy(a).lerp(b, clamp((t - x) / (y - x)));
  };
  const rf = (t) => r0 * (t < 0.06 ? lerp(0.86, 1, t / 0.06) : t < 0.55 ? 1 : lerp(1, 0.22, ((t - 0.55) / 0.45) ** 1.05));
  // 口の位置まで もどってくる しっぽ
  const hp = V3(0, cy + Math.cos(ha) * (R + 0.02), Math.sin(ha) * (R + 0.02)),
    mo = (x, y, z) =>
      V3(x, y, z)
        .multiplyScalar(k0)
        .applyEuler(new T.Euler(ha - 0.02, 0, 0))
        .add(hp),
    ring = (t) => {
      const a = th - t * L;
      return V3(0, cy + Math.cos(a) * R, Math.sin(a) * R);
    };
  const cv = new T.CatmullRomCurve3([
    ring(0.8),
    ring(0.83),
    ring(0.86),
    mo(-0.16, -0.62, 0.86),
    mo(-0.24, -0.3, 0.66),
    mo(-0.04, -0.135, 0.53),
    mo(0.27, -0.13, 0.48),
    mo(0.46, -0.15, 0.4),
    mo(0.64, -0.12, 0.34),
  ]);
  const ct = (t) => (t < 0.83 ? ring(t) : cv.getPoint(0.13 + ((t - 0.83) / 0.17) * 0.87));
  const body = uroTube(ct, rf, (t, q) => {
    const c = grad(t),
      k = sstep(-0.42, -0.56, q);
    c.lerp(be, k * 0.92);
    if (k > 0.5 && Math.abs(((t * 46) % 1) - 0.5) > 0.42) c.multiplyScalar(0.9);
    return c;
  });
  const at = (t, up = 0, x = 0) => {
      const a = th - t * L,
        q = rf(t) + up;
      return [x, cy + Math.cos(a) * (R + q), Math.sin(a) * (R + q)];
    },
    rot = (t) => [th - t * L, 0, 0];
  const sol = [body],
    glo = [];
  // せなかの12の金の目もり
  for (let i = 0; i < 12; i++) {
    const t = 0.05 + (i / 12) * 0.84,
      b = i % 3 == 0,
      q = (r0 / 0.33) * (0.6 + (0.4 * rf(t)) / r0),
      a = th - t * L;
    if (b) {
      glo.push(
        part(star(0.17 * q, 0.05), { c: '#ffc020', t: '#ffe88a', k: 1.1 })
          .translate(0, 0, 0)
          .rotateX(-Math.PI / 2)
          .rotateX(a)
          .translate(...at(t, 0.0)),
      );
    } else glo.push(part(sph(0.075 * q, 12, 9), { c: '#ffc020', t: '#ffe88a', k: 1.1, p: at(t, 0), r: rot(t), s: [1, 0.6, 1] }));
  }
  // 夜の部分の 星
  for (let i = 0; i < 26; i++) {
    const t = 0.72 + ((i * 0.618) % 1) * 0.17,
      f = (i % 2 ? 1 : -1) * (0.5 + ((i * 0.37) % 1) * 1.25),
      a = th - t * L,
      q = rf(t) * 1.0;
    glo.push(
      part(sph((0.014 + (i % 3) * 0.008) * (r0 / 0.33), 7, 5), {
        c: '#fff6c0',
        k: 1.5,
        p: [Math.sin(f) * q, cy + Math.cos(a) * (R + Math.cos(f) * q), Math.sin(a) * (R + Math.cos(f) * q)],
      }),
    );
  }
  // 昼の部分の 雲
  for (const [t, s] of [
    [0.36, 1],
    [0.44, -1],
    [0.52, 1],
  ])
    for (let i = 0; i < 3; i++) {
      const a = th - (t + (i - 1) * 0.017) * L,
        q = rf(t);
      sol.push(
        part(sph((0.1 - Math.abs(i - 1) * 0.022) * (r0 / 0.33), 10, 7), {
          c: '#ffffff',
          p: [s * q * 0.96, cy + Math.cos(a) * (R + q * 0.12), Math.sin(a) * (R + q * 0.12)],
          s: [0.3, 0.8, 1.15],
        }),
      );
    }
  // 頭: しっぽを ぱくっ
  const k = (r0 / 0.33) * hs;
  const hm = new T.Matrix4().compose(hp.clone(), new T.Quaternion().setFromEuler(new T.Euler(ha - 0.02, 0, 0)), V3(k, k, k));
  OUT.push(...sol, ...glo, ...uroHead().map((g) => g.applyMatrix4(hm)));
  // しっぽの 三日月
  {
    const q = ct(1);
    OUT.push(
      part(tor(0.11 * k, 0.042 * k, 9, 24, 4.0), { c: '#ffe27a', t: '#fff6c8', k: 1.1 }).applyMatrix4(
        new T.Matrix4().compose(
          V3(q.x + 0.09 * k, q.y + 0.02 * k, q.z),
          new T.Quaternion().setFromEuler(new T.Euler(0, 0.4, 1.2)),
          V3(1, 1, 1),
        ),
      ),
    );
  }
  // 千年たった すがた: 苔と花と わかば
  if (o.old) {
    const A = [],
      r = rng(5);
    for (let i = 0; i < 34; i++) {
      const t = 0.06 + r() * 0.7,
        f = (r() - 0.5) * 1.9,
        a = th - t * L,
        q = rf(t);
      if (Math.abs(Math.sin(t * 12 * Math.PI)) < 0.12) continue;
      A.push(
        part(sph(0.1 + r() * 0.1, 9, 6), {
          c: '#5f9a4a',
          t: '#b4dc7a',
          p: [Math.sin(f) * q, cy + Math.cos(a) * (R + Math.cos(f) * q), Math.sin(a) * (R + Math.cos(f) * q)],
          r: [a, 0, -f],
          s: [1.2, 0.42, 1.2],
        }),
      );
    }
    [
      [0.12, '#ffb0d0'],
      [0.2, '#ffffff'],
      [0.3, '#ffd84a'],
      [0.62, '#ffb0d0'],
      [0.7, '#ffffff'],
    ].forEach(([t, c], i) => {
      const x = (i % 2 ? 1 : -1) * 0.17,
        p = at(t, 0.05, x);
      for (let j = 0; j < 5; j++) {
        const a = j * 1.2566;
        A.push(
          part(sph(0.05, 8, 6), { c, p: [p[0] + Math.cos(a) * 0.06, p[1] + 0.02, p[2] + Math.sin(a) * 0.06], s: [1, 0.6, 1] }),
        );
      }
      A.push(part(sph(0.036, 8, 6), { c: '#ffb03a', p: [p[0], p[1] + 0.05, p[2]] }));
    });
    {
      const p = at(0.16, -0.02);
      A.push(
        part(cyl(0.035, 0.05, 0.55, 7), { c: '#8a5a3c', p: [p[0], p[1] + 0.25, p[2]] }),
        ...[0, 1, 2, 3].map((i) =>
          part(sph(0.17, 10, 8), {
            c: TREES[0][1],
            t: TREES[0][2],
            p: [
              p[0] + Math.cos(i * 2.1) * 0.13 * (i ? 1 : 0),
              p[1] + 0.55 + (i ? 0 : 0.12),
              p[2] + Math.sin(i * 2.1) * 0.13 * (i ? 1 : 0),
            ],
            s: [1, 0.85, 1],
          }),
        ),
      );
    }
    OUT.push(...A);
  }
  return OUT;
};

// 輪の中の うず。時わたりの門になる
// 時計の針。いまの時こくを さす
// 置物と ずかんの、うごかない針（10時10分）
const uroHandP = () =>
  LR((s) =>
    [
      [0.57, 0.03, 1.05],
      [0.44, 0.045, -1.05],
    ].flatMap(([l, w, a]) => [
      part(box(0.025, l, w), {
        c: '#ffc83a',
        t: '#fff3b0',
        k: 1.15,
        p: [s * 0.16, 0.88 + (Math.cos(a) * l) / 2, (Math.sin(a) * l) / 2],
        r: [a, 0, 0],
      }),
      part(cone(w * 1.5, w * 3.2, 4), {
        c: '#ffc83a',
        t: '#fff3b0',
        k: 1.15,
        p: [s * 0.16, 0.88 + Math.cos(a) * (l + w), Math.sin(a) * (l + w)],
        r: [a, 0, 0],
      }),
      part(sph(0.05, 12, 8), { c: '#ffc020', t: '#ffe88a', k: 1.1, p: [s * 0.16, 0.88, 0] }),
    ]),
  );
function uroHands() {
  const g = new T.Group();
  g.h = [
    [0.57, 0.03],
    [0.44, 0.045],
  ].map(([l, w]) => {
    const m = new T.Mesh(
      merge([
        part(box(0.025, l, w), { c: '#ffc83a', t: '#fff3b0', k: 1.15, p: [0, l / 2, 0] }),
        part(cone(w * 1.5, w * 3.2, 4), { c: '#ffc83a', t: '#fff3b0', k: 1.15, p: [0, l + w, 0], s: [0.4, 1, 1] }),
        part(sph(0.05, 12, 8), { c: '#ffc020', t: '#ffe88a', k: 1.1 }),
      ]),
      M_('#ffffff', { v: 1, e: 0.3, ec: '#ffcf5a', m: 0.2, r: 0.35 }),
    );
    g.add(m);
    return m;
  });
  g.position.set(0.16, 0.5 * (1.42 + 0.33 * 1.02), 0);
  return g;
}
function uroPor(al = 0) {
  const R = 1.42 * 0.5,
    m = new T.Mesh(
      new T.CircleGeometry(R - 0.15, 48),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { t: U.rt, al: { value: al } },
        vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 u;uniform float t,al;void main(){float r=length(u),a=atan(u.y,u.x);float s=.5+.5*sin(a*2.+r*10.-t*2.6),q=.5+.5*sin(a*3.-r*14.+t*1.6);vec3 c=mix(vec3(.16,.15,.45),vec3(.45,.8,1.),s);c=mix(c,vec3(1.,.8,.55),q*.5);c+=vec3(1.,.95,.7)*smoothstep(.35,0.,r)*.8;gl_FragColor=vec4(c,al*(.55+.4*s));}',
      }),
    );
  m.rotation.y = Math.PI / 2;
  m.position.y = 0.5 * (1.42 + 0.33 * 1.02);
  return m;
}
FORMS.uro = () => uroGeo().map((g) => g.scale(0.5, 0.5, 0.5));
MYTH.x_toki = [
  'ウロボロス',
  'past',
  '',
  '',
  '',
  'uro',
  '#ff9db8',
  '#2f2a86',
  '第6章のさいごに 会える。千年、ずっと 待っていた子',
];
stFurn('x_toki');
{
  // もようがえの リストで、ほかの でんせつの置物の となりに ならべる
  const L = Object.keys(FURN),
    i = L.findLastIndex((k) => k != 'st_toki' && k.startsWith('st_'));
  for (const k of L.slice(i + 1))
    if (k != 'st_toki') {
      const f = FURN[k];
      delete FURN[k];
      FURN[k] = f;
    }
}
MOUNTS.x_toki = {
  sp: 18,
  w: 17,
  j: 1.7,
  era: 1,
  s: 2.3,
  at: [0.74, 0],
  b: '時わたりと、時間停止',
  d: '「時わたり」で その場から 千年まえと 現代を 行き来。「時をとめる」で、まわりを ぴたっと とめる',
};
const PASTD = ['past', 'maze', 'old', 'star0'],
  isPast = (x) => PASTD.includes(dimOf(x)),
  inPast = () => isPast(P.pos.x),
  inPast6 = () => inPast() && dimOf(P.pos.x) != 'star0', // 第6章の むかし
  sameEra = (w) => isPast(w.x) == inPast(),
  // おなじ場所の、むこうの時代。[行き先, x のずれ]
  eraPair = () => {
    const k = dimOf(P.pos.x);
    if (k == 'ruin') return ['past', DIM.past.x - DIM.ruin.x];
    if (k == 'past') return ['ruin', DIM.ruin.x - DIM.past.x];
    if (k == 'old') return ['home', -OX];
    if (k == 'star0') return ['star', DIM.star.x - DIM.star0.x];
    if (k == 'star') return st('h6') ? ['star0', DIM.star0.x - DIM.star.x] : null;
    return !k && hyp(P.pos.x, P.pos.z) < 600 && P.pos.y < 118 && !P.room ? ['old', OX] : null;
  },
  canEra = () => !!eraPair(),
  onUro = () => !!P.mt?.d.era;
// 千年まえの都の中だけを とぶ、ワープの花
WAYS.push(...WPAST.map(([n, x, z]) => [n, PA(x, z).x, z, 1, PA(x, z).y]));
function eraShift() {
  const m = P.mt,
    to = eraPair();
  if (!onUro() || m.era) return;
  if (!to) return toast('ここには、千年まえへの 道がないみたい。さくらの島か、いせきで ためしてみよう');
  if (!TK('w7')) return toast('まだ 千年まえの 道は、ひらいていないみたい');
  if (G.mini) return toast('いまは ちょうせんの とちゅう。おわってから わたろう');
  m.era = { t: 0, to: to[0], dx: to[1] };
  Snd.play('bell');
  [523, 659, 784, 1047].forEach((f, i) => note_(f, i * 0.12, 0.7, 0.1));
}
function stepUro(dt) {
  const m = P.mt,
    e = m.era,
    al = m.por.material.uniforms.al;
  // 針は いまの時こく。時わたりでは、ぐるぐる まわる
  m.sp = (m.sp || 0) + dt * (e ? 26 * (e.to == 'past' ? -1 : 1) * Math.sin(Math.min(1, e.t / 1.7) * Math.PI) : 0);
  if (!e) m.sp = lerp(m.sp % TAU, 0, Math.min(1, dt * 2));
  const h = S.time * 24 + 6;
  m.hands.h[0].rotation.x = (h % 1) * TAU + m.sp;
  m.hands.h[1].rotation.x = (h / 12) * TAU + m.sp * 0.4;
  if (!e) al.value = lerp(al.value, 0.22, Math.min(1, dt * 3));
  if (!e) return;
  e.t += dt;
  P.vel.set(0, 0, 0);
  al.value = e.t < 0.8 ? lerp(0.22, 1, sstep(0, 0.6, e.t)) : lerp(1, 0.22, sstep(1.1, 1.7, e.t));
  fade(e.t < 0.85 ? sstep(0.5, 0.8, e.t) : 1 - sstep(0.95, 1.4, e.t));
  if (Math.random() < dt * 40)
    puff(V3(P.pos.x, P.pos.y + 1.6, P.pos.z), 2, ['#ff9db8', '#ffb84a', '#5fc8ee', '#9a3fc4'], { s: 3, vy: 1, g: 0 });
  if (!e.m && e.t > 0.82) {
    e.m = 1;
    const dx = e.dx;
    if (e.to != 'home' && !DG[e.to]) buildDim(e.to);
    // おなじ場所の、ちがう時代へ
    P.pos.x += dx;
    if (e.to == 'old' && hyp(P.pos.x - OX - OCITY[0], P.pos.z - OCITY[1]) < 84) P.pos.set(OX + OGATE[0], 6, OGATE[1] - 9); // 城へきの中なら、門のまえへ
    P.pos.y = Math.min(e.to == 'ruin' ? 38 : 88, Math.max(P.pos.y, ground(P.pos.x, P.pos.z, P.pos.y + 3), 0) + 0.05);
    Cam.at.x += dx;
    drawToki(1);
    P.biome = biomeAt(P.pos.x, P.pos.z);
    cullSectors(P.pos, ql.far);
    showPearls();
    petSnap();
    if (P2.on) p2snap();
    hud();
    save(1);
    toast(isPast(P.pos.x) ? '千年まえに わたった！' : '現代に もどってきた！');
  }
  if (e.t > 1.7) (m.era = null), fade(0);
}
// ---- 時をとめる ---- いきもの、雨、水、草や雲まで とまる。うごけるのは うぱと なかまだけ
const frozen = () => (S?.past?.hold && onUro() && !P.room && !G.fes && !P.ride?.bye ? 1 : 0);
// 1回おすたびに、とめる・うごかす
function toggleHold() {
  if (G.fly7) return (G.fly7.hold ^= 1), void Snd.play('bell');
  if (!onUro()) return;
  if (G.fes) return toast('おまつりの あいだは、とめられないよ');
  const h = (S.past.hold = S.past.hold ? 0 : 1);
  Snd.play('bell');
  puff(V3(P.pos.x, P.pos.y + 1.6, P.pos.z), 50, ['#ffe27a', '#fff', '#8fd8ff'], { s: 7, vy: 2, g: 0, l: 1.4 });
  toast(h ? '時を とめた！' : '時が うごきだした');
}
const holdName = () => (S.past.hold || G.fly7?.hold ? '時を\nうごかす' : '時を\nとめる');
