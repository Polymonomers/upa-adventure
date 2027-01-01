'use strict';
// 伝説の生きもの 真珠の人魚 パルル: 形・会い方・「ほら貝の あわぶき」
// ---- 形 ----
// 形が 毎コマ かわる 管（しっぽ・うで・かみ）
function npTube(M, N, rad, col, mat) {
  const pos = new Float32Array((M + 1) * (N + 1) * 3),
    nor = new Float32Array(pos.length),
    cl = new Float32Array(pos.length),
    uv = new Float32Array((M + 1) * (N + 1) * 2),
    ix = [];
  for (let i = 0; i <= M; i++)
    for (let a = 0; a <= N; a++) {
      const b = i * (N + 1) + a,
        c = col(i / M, (a / N) * TAU);
      cl.set([c.r, c.g, c.b], b * 3);
      uv.set([a / N, i / M], b * 2);
      if (i < M && a < N) ix.push(b, b + 1, b + N + 1, b + 1, b + N + 2, b + N + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  g.setAttribute('color', new T.BufferAttribute(cl, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(ix);
  const m = new T.Mesh(g, mat),
    cv = new T.CatmullRomCurve3([]),
    c = V3(),
    d = V3(),
    n = V3(),
    s = V3(),
    v = V3();
  m.frustumCulled = false;
  m.castShadow = m.receiveShadow = true;
  m.set = (P, flat = 1) => {
    cv.points = P;
    for (let i = 0; i <= M; i++) {
      const e = i / M;
      cv.getPoint(e, c);
      cv.getTangent(e, d);
      if (!i) s.set(1, 0, 0).addScaledVector(d, -d.x).normalize();
      else s.addScaledVector(d, -s.dot(d)).normalize();
      n.crossVectors(d, s);
      const r = rad(e);
      for (let a = 0; a <= N; a++) {
        const w = (a / N) * TAU,
          o = (i * (N + 1) + a) * 3;
        v.copy(s)
          .multiplyScalar(Math.cos(w))
          .addScaledVector(n, Math.sin(w) * flat);
        nor.set([v.x, v.y, v.z], o);
        pos.set([c.x + v.x * r, c.y + v.y * r, c.z + v.z * r], o);
      }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    return m;
  };
  m.tip = (q, w) => (cv.getPoint(1, q), cv.getTangent(1, w));
  return m;
}
const npProf = (L) => (e) => {
  const k = e * (L.length - 1),
    j = Math.min(L.length - 2, k | 0),
    f = k - j;
  return lerp(L[j], L[j + 1], f * f * (3 - 2 * f));
};
const npGrad = (...L) => {
  const q = L.map((c) => C(c));
  return (e) => {
    const k = clamp(e) * (q.length - 1),
      j = Math.min(q.length - 2, k | 0);
    return q[j].clone().lerp(q[j + 1], k - j);
  };
};
// うろこの もよう
let npTx = null;
function npTex() {
  if (npTx) return npTx;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 128, 128);
  const arc = (X, Y) => {
    const g = x.createRadialGradient(X, Y, 8, X, Y, 66);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.75, '#f3f3fb');
    g.addColorStop(1, '#bcc0dc');
    x.fillStyle = g;
    x.beginPath();
    x.arc(X, Y, 65, 0, TAU);
    x.fill();
  };
  for (const [X, Y] of [
    [0, -64],
    [128, -64],
    [64, 0],
    [0, 64],
    [128, 64],
    [64, 128],
  ].reverse())
    arc(X, Y);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(7, 11);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return (npTx = t);
}
const NPC_ = {
  h: ['#b9b6ea', '#e4e2fb', '#ffffff'],
  t: ['#4358b8', '#5f78dc', '#9a9af0', '#dcd0ff'],
  f: ['#8f92ee', '#f4ecff'],
  b: '#5a62c4',
};
const npPearlM = (env) =>
  new T.MeshStandardMaterial({
    color: '#fff6f4',
    roughness: 0.16,
    metalness: 0.1,
    envMap: env,
    envMapIntensity: 0.55,
    emissive: '#ffd6e4',
    emissiveIntensity: 0.16,
  });
const npShell = (k, a, b, { tb, bl } = Kata()) => [
  part(new T.SphereGeometry(0.3 * k, dq(30, 12), dq(14, 7), 0, TAU, 0, 1.6), { c: a, t: b, s: [1.06, 0.95, 0.42] }),
  ...range(7).map((i) =>
    tb(
      [
        [(i - 3) * 0.02 * k, 0, 0.125 * k],
        [(i - 3) * 0.062 * k, 0.16 * k, 0.112 * k],
        [(i - 3) * 0.078 * k, 0.26 * k, 0.04 * k],
      ],
      [0.012 * k, 0.014 * k, 0.008 * k],
      a,
      0,
      7,
      9,
    ),
  ),
  bl(0.07 * k, a, [0, 0.01 * k, 0.02 * k], [1.9, 0.7, 1]),
];
function mkParuru(env) {
  const { front, eyesAt, cheeks, line, bb, tb, bl, obj, matV, grpAt } = Kata(),
    K = NPC_,
    SK = '#ffe9de',
    g = new T.Group(),
    up = new T.Group(),
    pm = npPearlM(env),
    HD = [
      [0, 2.52, 0, 0.6],
      [0.22, 2.36, 0.1, 0.36],
      [-0.22, 2.36, 0.1, 0.36],
    ],
    fz = front([HD, 0.12]);
  g.add(up);
  const pearl = (r, p, to = head) => {
    const m = new T.Mesh(sph(r, 24, 18), pm);
    m.position.set(...p);
    m.castShadow = true;
    to.add(m);
    return m;
  };
  // ---- 頭 ----
  const head = new T.Group();
  up.add(head);
  const hM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, emissive: K.h[1], emissiveIntensity: 0.14 }),
    hA = K.h[0],
    hB = K.h[1],
    bang = (pts, r, a = hA, b = hB) =>
      tb(
        pts.map(([x, y, o]) => [x, y, fz(x, y) + o]),
        r,
        a,
        b,
        12,
        18,
      );
  head.add(
    obj([
      bb(HD, SK, '#fff3ec', { k: 0.12, c: [0, 2.45, 0], a: 64, b: 46 }),
      ...eyesAt(0.27, 2.41, fz, 0.128, '#2b3a78'),
      // まつげ
      ...LR((s) =>
        [0, 1].map((i) =>
          tb(
            [
              [s * (0.37 + i * 0.012), 2.49 - i * 0.065, fz(0.37, 2.47) + 0.0],
              [s * (0.45 + i * 0.01), 2.53 - i * 0.075, fz(0.42, 2.5) - 0.02],
            ],
            [0.016, 0.005],
            '#2b2a50',
            0,
            6,
            5,
          ),
        ),
      ),
      ...cheeks(0.4, 2.24, fz, 0.085, '#ff9fb2'),
      line(
        [
          [-0.065, 2.235],
          [0, 2.205],
          [0.065, 2.235],
        ],
        fz,
        0.013,
        '#a5485c',
      ),
    ]),
    obj([
      // かみ: あたま
      bb(
        [
          [0, 2.66, -0.14, 0.61],
          [0.34, 2.45, -0.18, 0.42],
          [-0.34, 2.45, -0.18, 0.42],
          [0, 2.2, -0.3, 0.45],
        ],
        hB,
        hA,
        { k: 0.1, c: [0, 2.5, -0.15], a: 60, b: 44 },
      ),
      // まえがみ: 左わけ
      bang(
        [
          [0.14, 3.02, 0.0],
          [-0.12, 2.9, 0.06],
          [-0.36, 2.72, 0.07],
          [-0.5, 2.5, 0.05],
          [-0.53, 2.3, 0.02],
        ],
        [0.1, 0.17, 0.17, 0.12, 0.03],
      ),
      bang(
        [
          [0.12, 3.0, 0.0],
          [-0.02, 2.88, 0.07],
          [-0.15, 2.75, 0.08],
          [-0.24, 2.63, 0.05],
        ],
        [0.1, 0.15, 0.12, 0.025],
      ),
      bang(
        [
          [0.12, 3.02, 0.0],
          [0.28, 2.9, 0.06],
          [0.44, 2.7, 0.05],
          [0.53, 2.48, 0.03],
          [0.54, 2.3, 0.0],
        ],
        [0.1, 0.16, 0.15, 0.11, 0.03],
      ),
    ]),
  );
  head.children[0].receiveShadow = false;
  head.children[1].material = hM;
  // 耳の ひれ
  const ears = LR((s) => {
    const sh = new T.Shape();
    sh.moveTo(0, -0.16);
    sh.quadraticCurveTo(0.2, -0.3, 0.42, -0.26);
    sh.quadraticCurveTo(0.36, -0.14, 0.38, -0.06);
    sh.quadraticCurveTo(0.5, -0.02, 0.62, 0.1);
    sh.quadraticCurveTo(0.48, 0.13, 0.43, 0.2);
    sh.quadraticCurveTo(0.5, 0.32, 0.5, 0.46);
    sh.quadraticCurveTo(0.2, 0.4, 0, 0.18);
    const e = grpAt(
      [s * 0.56, 2.5, 0.0],
      obj([
        part(
          new T.ExtrudeGeometry(sh, {
            depth: 0.025,
            bevelEnabled: true,
            bevelSize: 0.02,
            bevelThickness: 0.02,
            bevelSegments: 3,
            curveSegments: 12,
          }),
          { c: K.t[1], t: K.f[1] },
        ),
        ...[
          [0.33, -0.22],
          [0.5, 0.08],
          [0.4, 0.37],
        ].map(([x, y]) =>
          tb(
            [
              [0, 0, 0.05],
              [x * 0.55, y * 0.6, 0.06],
              [x, y, 0.045],
            ],
            [0.026, 0.02, 0.008],
            K.t[2],
            0,
            7,
            8,
          ),
        ),
      ]),
    );
    e.scale.x = s;
    if (s < 0) e.children[0].material.side = T.DoubleSide;
    head.add(e);
    return [e];
  });
  // ティアラ（金のすじと しずくの しんじゅ）、貝の かみかざり
  const orn = obj([...npShell(1.05, '#ff9d8a', '#fff1e2')], matV({ r: 0.45 }));
  orn.position.set(0.43, 2.86, 0.36);
  orn.rotation.set(-0.35, 0.4, -0.55);
  head.add(orn);
  pearl(0.085, [0.47, 2.9, 0.52]);
  pearl(0.055, [0.64, 2.74, 0.36]);
  pearl(0.045, [0.68, 2.63, 0.3]);
  // ---- からだ ----
  const vest = (pts, c, o = {}) => {
    const m = new T.Mesh(
      new T.LatheGeometry(
        pts.map((p) => new T.Vector2(...p)),
        64,
      ),
      M_(c, { d: 1, r: 0.5, ...o }),
    );
    m.castShadow = true;
    return m;
  };
  const wave = (m, n, r0, r1, dr, dy) => {
    const p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i),
        q = sstep(r0, r1, Math.hypot(x, z)),
        w = Math.cos(Math.atan2(x, z) * n);
      p.setXYZ(i, x * (1 + q * w * dr), p.getY(i) + q * w * dy, z * (1 + q * w * dr));
    }
    m.geometry.computeVertexNormals();
    return m;
  };
  const collar = wave(
      vest(
        [
          [0.17, 2.02],
          [0.25, 1.99],
          [0.37, 1.9],
          [0.46, 1.8],
        ],
        '#fffaf4',
        { r: 0.7 },
      ),
      8,
      0.2,
      0.46,
      0.07,
      0.03,
    ),
    frill = wave(
      vest(
        [
          [0.3, 1.5],
          [0.38, 1.42],
          [0.52, 1.27],
          [0.72, 1.14],
        ],
        K.f[1],
        { r: 0.5 },
      ),
      7,
      0.36,
      0.72,
      0.12,
      0.05,
    );
  up.add(
    obj([
      part(cyl(0.13, 0.15, 0.3, 16), { c: SK, p: [0, 1.98, 0] }),
      bb(
        [
          [0, 1.82, 0, 0.27],
          [0, 1.52, 0, 0.27],
        ],
        K.t[0],
        K.b,
        { k: 0.1, a: 40, b: 28 },
      ),
    ]),
    collar,
    frill,
  );
  const br = obj(npShell(0.62, '#ffb02e', '#fff3c4'), matV({ r: 0.4 }));
  br.position.set(0, 1.74, 0.43);
  br.rotation.x = -0.45;
  up.add(br);
  pearl(0.055, [0, 1.76, 0.53], up);
  // ---- しっぽ ----
  const gt = npGrad(...K.t),
    belly = C('#fff6ea'),
    tail = npTube(
      dq(40, 20),
      dq(24, 10),
      npProf([0.28, 0.37, 0.4, 0.36, 0.29, 0.21, 0.14, 0.095, 0.075]),
      (e, w) => gt(e).lerp(belly, 0.1 + 0.1 * Math.sin(w)),
      new T.MeshStandardMaterial({
        vertexColors: true,
        map: npTex(),
        roughness: 0.3,
        metalness: 0.05,
        envMap: env,
        envMapIntensity: 0.28,
      }),
    );
  up.add(tail);
  const SIT = [
      [0, 1.52, 0],
      [0, 1.1, 0.08],
      [0.06, 0.68, 0.22],
      [0.42, 0.36, 0.26],
      [0.98, 0.34, 0.02],
      [1.4, 0.66, -0.2],
      [1.55, 1.12, -0.28],
    ].map((p) => V3(...p)),
    RUN = [
      [0, 1.52, 0],
      [0, 1.12, -0.04],
      [0, 0.8, -0.32],
      [0, 0.66, -0.85],
      [0, 0.66, -1.5],
      [0, 0.82, -2.1],
      [0, 1.0, -2.6],
    ].map((p) => V3(...p)),
    TP = SIT.map((p) => p.clone());
  // 尾びれ: ベールのような 2まい × 2かさね
  const fin = new T.Group(),
    FL = [];
  const veil = (len, wd, sp, c0, c1, op, lag, z) =>
    LR((s) => {
      const U = dq(20, 10),
        W = dq(24, 12),
        geo = new T.PlaneGeometry(1, 1, W, U),
        p = geo.attributes.position,
        col = new Float32Array(p.count * 3),
        gc = npGrad(c0, c1);
      for (let i = 0; i < p.count; i++) {
        const c = gc(((i / (W + 1)) | 0) / U);
        col.set([c.r, c.g, c.b], i * 3);
      }
      geo.setAttribute('color', new T.BufferAttribute(col, 3));
      const m = new T.Mesh(
        geo,
        new T.MeshStandardMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          transparent: op < 1,
          opacity: op,
          roughness: 0.35,
          envMap: env,
          envMapIntensity: 0.25,
        }),
      );
      m.castShadow = true;
      m.frustumCulled = false;
      fin.add(m);
      FL.push((t) => {
        for (let i = 0; i <= U; i++)
          for (let j = 0; j <= W; j++) {
            const u = i / U,
              v = (j / W) * 2 - 1,
              a = sp * (0.25 + 0.75 * u) + v * wd * (0.35 + 0.65 * u),
              // ふちは なみうつ、まん中は すこし へこむ
              R = len * u * (1 - 0.2 * v * v + 0.05 * Math.cos(v * 9) * u),
              rip = (Math.sin(v * 7 + u * 3 - t * 2.4 + s + lag) * 0.07 + Math.sin(u * 4 - t * 2 + lag) * 0.12) * u;
            p.setXYZ(i * (W + 1) + j, s * Math.sin(a) * R, Math.cos(a) * R, rip + z);
          }
        p.needsUpdate = true;
        geo.computeVertexNormals();
      });
      return [m];
    });
  veil(1.3, 0.5, 0.82, K.t[3], K.f[1], 0.8, 0, -0.03);
  veil(0.95, 0.36, 0.72, K.t[2], K.f[0], 1, 0.9, 0.02);
  const knot = obj([bl(0.1, K.t[2], [0, 0.0, 0], [1.2, 0.9, 1], K.t[3])]);
  fin.add(knot);
  up.add(fin);
  // こしの ひれ
  // ---- うで ----
  const aC = C(SK),
    aM = matV({ r: 0.6 }),
    arms = LR(() => [npTube(dq(18, 9), dq(14, 7), npProf([0.085, 0.092, 0.085, 0.08, 0.078]), () => aC, aM)]),
    hands = LR(() => [new T.Mesh(sph(0.105, 18, 14), M_(SK, { r: 0.6 }))]);
  up.add(...arms, ...hands);
  // ---- ほら貝の ラッパ ----
  const horn = new T.Group();
  const hr = (e) => 0.035 + 0.06 * e + 0.25 * e ** 2.6;
  horn.add(
    obj(
      [
        part(
          new T.LatheGeometry(
            [
              ...range(20).map((i) => new T.Vector2(hr(i / 19), (i / 19) * 0.92)),
              new T.Vector2(0.3, 0.93),
              new T.Vector2(0.22, 0.84),
              new T.Vector2(0.1, 0.62),
              new T.Vector2(0, 0.5),
            ],
            36,
          ),
          { c: '#ffc9a8', t: '#fff6ea' },
        ),
        part(
          new T.TubeGeometry(
            new T.CatmullRomCurve3(
              range(70).map((i) => V3(Math.cos(i * 0.42) * hr(i / 76), 0.02 + (i / 76) * 0.92, Math.sin(i * 0.42) * hr(i / 76))),
            ),
            180,
            0.02,
            7,
          ),
          { c: '#ff8f7a', t: '#ffb44f' },
        ),
        part(tor(0.035, 0.018, 8, 18), { c: '#ffb02e', p: [0, 0, 0], r: [Math.PI / 2, 0, 0] }),
      ],
      M_('#ffffff', { v: 1, r: 0.4, d: 1 }),
    ),
  );
  up.add(horn);
  // ---- ながい かみ ----
  const gh = npGrad(...K.h),
    LK = [
      // [角度, 長さ, 太さ, ひろがり]
      [-2.0, 1.25, 0.17, 0.42],
      [-2.5, 1.65, 0.23, 0.42],
      [-2.9, 1.85, 0.25, 0.3],
      [2.95, 1.9, 0.25, 0.28],
      [2.5, 1.7, 0.23, 0.42],
      [2.0, 1.3, 0.17, 0.45],
    ].map(([a, l, r, o], i) => ({
      a,
      l,
      o,
      i,
      m: npTube(
        dq(24, 12),
        dq(13, 7),
        npProf([r * 0.85, r * 1.05, r * 1.1, r * 1.05, r * 0.88, r * 0.55, r * 0.06]),
        (e) => gh(e),
        hM,
      ),
      P: range(7).map(() => V3()),
    }));
  up.add(...LK.map((k) => k.m));
  // よこの ふさ（まえに たれる）
  const SD = LR((s) => [
    {
      s,
      m: npTube(dq(22, 11), dq(11, 6), npProf([0.09, 0.12, 0.12, 0.095, 0.055, 0.01]), (e) => gh(0.15 + e * 0.85), hM),
      P: range(6).map(() => V3()),
    },
  ]);
  up.add(...SD.map((k) => k.m));
  const MOUTH = V3(-0.03, 2.17, 0.67),
    hp0 = V3(-0.86, 1.72, 0.42),
    hd0 = V3(-0.28, 0.9, 0.34).normalize(),
    hd1 = V3(-0.86, 0.12, 0.5).normalize(),
    q0 = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), hd0),
    q1 = new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), hd1),
    AP = [range(4).map(() => V3()), range(4).map(() => V3())],
    tp = V3(),
    td = V3(),
    sx = V3(),
    nn = V3(),
    mt = new T.Matrix4(),
    o = {
      g,
      up,
      d: 5.7,
      y: 1.72,
      seat: [1.02, -1.5],
      beside: [-1.75, 0.35],
      blow: 0, // ラッパを ふく
      run: 0, // のっているとき
      fast: 0,
      palm: V3(),
      bell: V3(),
      anim(t, dt = 0.016) {
        o.b = lerp(o.b ?? 0, o.blow, 1 - Math.exp(-dt * 9));
        o.r = lerp(o.r ?? 0, o.run, 1 - Math.exp(-dt * 4));
        const b = o.b,
          r = o.r;
        up.position.y = 0.12 + Math.sin(t * 1.4) * 0.07;
        up.rotation.z = Math.sin(t * 0.8) * 0.02;
        up.rotation.x = r * 0.1;
        head.rotation.z = Math.sin(t * 0.9) * 0.015;
        for (let i = 0; i < 7; i++) {
          const e = i / 6;
          TP[i].lerpVectors(SIT[i], RUN[i], r);
          TP[i].x += Math.sin(t * 1.3 - e * 3) * 0.07 * e * e * (1 - r);
          TP[i].y += Math.sin(t * lerp(1.5, 3.4 + o.fast * 3, r) - e * 3.2) * lerp(0.05, 0.16, r) * e * e;
        }
        tail.set(TP);
        tail.tip(tp, td);
        sx.set(1, 0, 0).addScaledVector(td, -td.x).normalize();
        nn.crossVectors(sx, td);
        fin.position.copy(tp);
        fin.quaternion.setFromRotationMatrix(mt.makeBasis(sx, td, nn));
        for (const f of FL) f(t);
        ears.forEach((e, i) => (e.rotation.y = (i ? 1 : -1) * (0.35 + Math.sin(t * 2.1 + i) * 0.1)));
        // かみは 水の中のように ゆれる
        for (const k of LK) {
          const S = Math.sin(k.a),
            Z = Math.cos(k.a);
          k.P.forEach((p, j) => {
            const e = j / 6,
              w = (Math.sin(t * 1.2 - e * 4.6 + k.i * 0.5) * 0.15 + Math.sin(e * 7 + k.i * 0.4) * 0.07) * e,
              R = 0.42 + k.o * Math.sin(e * 2.1) + w;
            p.set(
              S * R + Math.cos(t * 0.9 - e * 3 + k.i) * 0.05 * e,
              2.66 - e * k.l * (1 - r * 0.25) + (e > 0.8 ? 0.06 : 0),
              Z * R * (0.72 + r * 0.25) - 0.16,
            );
          });
          k.m.set(k.P);
        }
        for (const k of SD) {
          k.P.forEach((p, j) => {
            const e = j / 5;
            p.set(
              k.s * (0.52 + 0.08 * Math.sin(e * 5.5 + 0.6) + Math.sin(t * 1.3 - e * 3 + k.s) * 0.03 * e),
              2.5 - e * 0.98,
              0.2 + 0.1 * Math.sin(e * 3.1) + e * 0.05,
            );
          });
          k.m.set(k.P);
        }
        // ラッパ: さげている ←→ 口もと
        horn.quaternion.slerpQuaternions(q0, q1, b);
        horn.position.lerpVectors(hp0, MOUTH, b);
        horn.position.y += (1 - b) * Math.sin(t * 1.4 + 0.5) * 0.03 + Math.sin(b * Math.PI) * 0.1;
        horn.position.z += Math.sin(b * Math.PI) * 0.25;
        horn.scale.setScalar(0.88 + (b > 0.9 ? Math.sin(t * 22) * 0.02 : 0));
        horn.updateMatrix();
        o.bell.set(0, 0.95, 0).applyMatrix4(horn.matrix);
        const hL = AP[0][3].set(0, lerp(0.12, 0.34, b), 0).applyMatrix4(horn.matrix);
        hL.y -= 0.06 + b * 0.04;
        AP[0][0].set(-0.24, 1.84, 0.02);
        AP[0][1].set(-0.44, 1.68, 0.12);
        AP[0][2].set(lerp(-0.66, -0.52, b), lerp(1.6, 1.78, b), lerp(0.3, 0.52, b));
        const hR = AP[1][3].set(0.92, 1.86 + Math.sin(t * 1.4 + 1) * 0.04, 0.5);
        AP[1][0].set(0.24, 1.84, 0.02);
        AP[1][1].set(0.46, 1.66, 0.12);
        AP[1][2].set(0.72, 1.66, 0.34);
        arms.forEach((m, i) => m.set(AP[i]));
        hands[0].position.copy(hL);
        hands[1].position.copy(hR);
        hands[1].scale.set(1.15, 0.7, 1.15);
        o.palm.copy(hR);
        up.updateWorldMatrix(true, false);
        up.localToWorld(o.palm);
        up.localToWorld(o.bell);
      },
    };
  // のっている うぱを つつむ 泡
  o.car = npBub(1);
  o.car.position.set(0, 1.72, -1.5);
  o.car.visible = false;
  g.add(o.car);
  o.anim(0.6);
  return o;
}

// ---- 泡 ---- ふちが にじ色に ひかる 1まい皮
let npG = null;
const npBubs = [], // とんでいる 泡
  npGot = []; // 中から 出てきた もの
function npBub(r, big = 0) {
  const m = new T.Mesh(
    (npG ||= sph(1, 30, 20)),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { t: U.time, big: { value: big }, seed: { value: Math.random() * 9 } },
      vertexShader:
        'varying vec3 n,v,p;uniform float t,seed;void main(){p=position;vec3 q=position*(1.+.03*sin(t*3.+seed+position.y*4.)+.02*sin(t*4.1+position.x*5.));vec4 m=modelViewMatrix*vec4(q,1.);v=normalize(-m.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}',
      fragmentShader:
        'varying vec3 n,v,p;uniform float t,seed,big;void main(){vec3 N=normalize(n);float f=1.-abs(dot(N,normalize(v)));float h=f*1.5+sin(p.y*3.+t*.7+seed)*.25+p.x*.3+t*.06;vec3 r=.62+.38*cos(6.283*(h+vec3(0.,.33,.67)));r=mix(r,vec3(1.),.08);float a=.13+big*.08+pow(f,1.7)*.95;float s=smoothstep(.93,.985,dot(N,normalize(vec3(-.45,.6,.66))))+.6*smoothstep(.975,.99,dot(N,normalize(vec3(.5,-.45,.74))));vec3 c=mix(r,vec3(1.),clamp(s,0.,1.));gl_FragColor=vec4(c*c,clamp(a+s*.9,0.,1.));}',
    }),
  );
  m.scale.setScalar(r);
  m.renderOrder = 5;
  return m;
}
// 中身: 'pearl'、'uni'（うに）、素材
const npGeo = {};
let npPM = null;
function npThing(k) {
  const g = new T.Group(),
    geo = (npGeo[k] ||=
      k == 'pearl'
        ? sph(0.3, 20, 14)
        : k == 'uni'
          ? merge([
              part(sph(0.24, 14, 10), { c: '#5a3a86', t: '#8a62c0' }),
              ...range(26).map((i) => {
                const y = 1 - ((i + 0.5) / 26) * 2,
                  a = i * 2.39996,
                  q = Math.sqrt(1 - y * y),
                  n = V3(Math.cos(a) * q, y, Math.sin(a) * q),
                  e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), n));
                return part(new T.ConeGeometry(0.035, 0.3, 6), {
                  c: '#4a2f74',
                  t: '#b79ae6',
                  p: [n.x * 0.33, n.y * 0.33, n.z * 0.33],
                  r: [e.x, e.y, e.z],
                });
              }),
            ])
          : merge(matGeo(k)).translate(0, -0.33, 0));
  const m = new T.Mesh(
    geo,
    k == 'pearl'
      ? (npPM ||= npPearlM(denEnv()))
      : k == 'uni'
        ? M_('#ffffff', { v: 1, r: 0.5 })
        : M_('#ffffff', { v: 1, e: 0.22, r: 0.6 }),
  );
  g.add(m);
  return g;
}
// いまいる 場所の 素材。rare: めずらしい もの
function npPick(rare) {
  if (!S.make) return 'pearl';
  const b = P.mt?.deep || P.biome == 'sea' ? 'beach city' : placeKey(),
    L = Object.keys(MAT).filter((k) => MAT[k][3].split(' ').some((q) => b.split(' ').includes(q)));
  if (!L.length) return 'kai';
  if (rare) {
    const M = Math.max(...L.map((k) => MAT[k][4])),
      H = L.filter((k) => MAT[k][4] == M);
    return Math.random() < 0.3 ? 'houseki' : H[(Math.random() * H.length) | 0];
  }
  const W = L.map((k) => [0, 6, 4, 1.6][MAT[k][4]]);
  let q = Math.random() * W.reduce((a, c) => a + c, 0);
  return L[W.findIndex((w) => (q -= w) < 0)] || L[0];
}
// しんじゅが 出る 数、素材が 出る 数
const npN = (k, big) => (k == 'pearl' ? (big ? 12 : 2) : big ? 2 : 1);
function npAdd(from, to, big, ks, ex = {}) {
  const r = big ? 1.5 : 0.72 + Math.random() * 0.16,
    g = new T.Group(),
    b = npBub(0.01, big),
    it = ks.map(npThing);
  g.add(b, ...it);
  g.position.copy(from);
  scene.add(g);
  const o = { g, b, it, ks, r, big, to, t: 0, s: Math.random() * 9, life: big ? 45 : 26, ...ex };
  npBubs.push(o);
  return o;
}
function npBlow(m, big) {
  const p = P.pos,
    deep = m.deep;
  if (npBubs.filter((b) => !b.w).length >= 14) {
    const q = npBubs.find((b) => !b.w && !b.big);
    if (q) npDrop(q);
  }
  // すすむ先に ちらばる
  let to = null;
  for (let i = 0; i < 30; i++) {
    const a = P.yaw + (big ? (Math.random() < 0.5 ? 0.5 : -0.5) : (Math.random() - 0.5) * 2.4),
      d = big ? 6.5 : 4.2 + Math.random() * 5,
      x = p.x + Math.sin(a) * d + P.vel.x * 0.9,
      z = p.z + Math.cos(a) * d + P.vel.z * 0.9,
      f = deep ? ground(x, z, p.y) : footing(x, z, p.y + 2),
      y = deep ? clamp(p.y + (Math.random() - 0.35) * 3.4, f + 1, -0.9) : f + (big ? 1.9 : 1.1 + Math.random() * 1.7);
    if (!deep && Math.abs(f - p.y) > 7) continue;
    to = V3(x, y, z);
    if (npBubs.every((b) => b.to.distanceTo(to) > b.r + (big ? 1.5 : 0.8) + 0.15)) break;
  }
  to ||= V3(p.x + Math.sin(P.yaw) * 5, p.y + 1.8, p.z + Math.cos(P.yaw) * 5);
  const o = npAdd(m.den.bell, to, big, big ? ['pearl', npPick(), npPick(1)] : [Math.random() < 0.45 ? 'pearl' : npPick()]);
  Snd.note(big ? 300 : 420 + Math.random() * 160, 0, big ? 0.5 : 0.14, 0.07, 'sine', big ? 620 : 760);
  return o;
}
// 中身なしで きえる
function npDrop(b) {
  const i = npBubs.indexOf(b);
  if (i < 0) return;
  npBubs.splice(i, 1);
  scene.remove(b.g);
  b.b.material.dispose();
}
let npCh = 0,
  npChT = 0;
function npPop(b) {
  if (!npBubs.includes(b)) return;
  const p = b.g.position;
  npDrop(b);
  npCh = npChT > 0 ? npCh + 1 : 0;
  npChT = 0.5;
  Snd.note(
    (b.big ? 420 : 700) * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, npCh)] / 12),
    0,
    0.2,
    0.13,
    'sine',
    b.big ? 900 : 1500,
  );
  puff(p, b.big ? 60 : 16, ['#fff', '#ffd6ec', '#cfe9ff', '#d9ffe8', '#fff3c0'], {
    s: b.big ? 7 : 3.4,
    vy: 1.5,
    g: 3,
    l: 0.7,
    r: b.r,
    sz: 0.16,
  });
  if (b.w) return b.w(b);
  b.ks.forEach((k, j) => {
    const g = npThing(k),
      a = (j / 3) * TAU + P.yaw;
    g.position.copy(p);
    scene.add(g);
    npGot.push({
      g,
      k,
      big: b.big,
      t: 0,
      s: b.big ? 1.5 : 1,
      v: V3(b.big ? Math.sin(a) * 2.6 : 0, b.big ? 6 : 4, b.big ? Math.cos(a) * 2.6 : 0),
    });
  });
  // となりの 泡も つられて われる
  for (const q of npBubs) if (!q.w && q.t > 0.4 && q.g.position.distanceTo(p) < q.r + b.r + (b.big ? 2.4 : 0.9)) q.pop ??= 0.11;
}
// 画面の 泡を さわって わる
function npTap(x, y) {
  let r = null,
    z = 1;
  const v = V3(),
    u = V3().setFromMatrixColumn(cam.matrixWorld, 1);
  for (const b of npBubs) {
    v.copy(b.g.position).project(cam);
    if (v.z > z || v.z < -1) continue;
    const sx = (v.x * 0.5 + 0.5) * VW,
      sy = (-v.y * 0.5 + 0.5) * VH,
      d = v.z;
    v.copy(b.g.position).addScaledVector(u, b.r).project(cam);
    if (hyp(sx - x, sy - y) < Math.max(26, hyp((v.x * 0.5 + 0.5) * VW - sx, (-v.y * 0.5 + 0.5) * VH - sy) * 1.15))
      (r = b), (z = d);
  }
  if (!r || r.g.position.distanceTo(P.pos) > 24) return false;
  npPop(r);
  return true;
}
function npStep(dt, t) {
  npChT -= dt;
  const p = P.pos,
    up = P.mt ? 1.6 : 0.8;
  for (let i = npBubs.length - 1; i >= 0; i--) {
    const b = npBubs[i],
      q = b.g.position;
    if (!b) continue;
    b.t += dt;
    if (b.step) b.step(b, dt);
    else {
      const e = 1 - Math.exp(-dt * 2);
      q.x += (b.to.x + Math.sin(t * 0.6 + b.s) * 0.25 - q.x) * e;
      q.y += (b.to.y + Math.sin(t * 0.9 + b.s * 2) * 0.2 - q.y) * e;
      q.z += (b.to.z + Math.cos(t * 0.5 + b.s) * 0.25 - q.z) * e;
    }
    const s = b.r * (1 - Math.exp(-b.t * 5));
    b.b.scale.setScalar(s);
    b.it.forEach((m, j) => {
      if (b.big) {
        const a = (j / 3) * TAU + t * 0.8;
        m.position.set(Math.sin(a) * s * 0.45, Math.sin(t * 1.3 + j * 2) * s * 0.1, Math.cos(a) * s * 0.45);
      }
      m.scale.setScalar(s * (b.big ? 0.75 : b.ks[0] == 'pearl' ? 1.25 : 1.35));
      m.rotation.y = t * 0.9 + b.s;
    });
    const d = hyp(q.x - p.x, q.z - p.z);
    if (b.t > b.life || d > 70 || P.room) {
      if (d < 40) puff(q, 6, ['#fff', '#cfe9ff'], { s: 1.5, vy: 1, l: 0.5 });
      npDrop(b);
      continue;
    }
    if (
      b.pop != null
        ? (b.pop -= dt) < 0
        : b.t > 0.55 &&
          ((d < b.r + (P.mt ? 1.5 : 1) && Math.abs(q.y - p.y - up) < b.r + 1.7) || p2near(q.x, q.y - 0.8, q.z, b.r + 1))
    )
      npPop(b);
  }
  for (let i = npGot.length - 1; i >= 0; i--) {
    const d = npGot[i],
      q = d.g.position;
    d.t += dt;
    d.g.rotation.y += dt * 5;
    if (d.t < 0.5) {
      d.v.y -= 13 * dt;
      q.addScaledVector(d.v, dt);
      d.g.scale.setScalar(d.s * (1 + 0.35 * Math.sin((d.t / 0.5) * Math.PI)));
      continue;
    }
    const v = V3(p.x, p.y + up, p.z);
    q.lerp(v, 1 - Math.exp(-dt * (3 + d.t * 9)));
    d.g.scale.setScalar(d.s * Math.max(0.3, 1.5 - d.t));
    if (q.distanceTo(v) > 0.7 && d.t < 2.2) continue;
    scene.remove(d.g);
    npGot.splice(i, 1);
    const n = npN(d.k, d.big) * (d.k == 'pearl' && fxOn('pearl') ? 2 : 1);
    if (d.k == 'pearl') getPearl(n);
    else {
      const first = !(d.k in S.mat);
      addMat(d.k, n);
      if (first) toast(`あたらしい素材「${MAT[d.k][0]}」を 見つけた！`);
      else matSay(d.k, n);
    }
    Snd.play('pearl');
    hud();
  }
}
// ---- 乗っているとき ---- みじかく おすと 泡5つ、長く おすと 大あわ
let npGrow = null;
function parStep(m, dt) {
  const o = m.den;
  o.run = 1;
  o.car.visible = true;
  o.car.scale.set(P2.on ? 1 : 0.82, 0.82, P2.on ? 1.12 : 0.82);
  o.car.position.set(0, 1.63, P2.on ? -1.78 : -1.5);
  o.fast = clamp(hyp(P.vel.x, P.vel.z) / 16);
  m.bq ||= 0;
  if (m.pr) {
    m.hc = (m.hc || 0) + dt;
    if (!m.sk) {
      if (!m.bg && !m.auto) m.bq = Math.min(8, m.bq + 5);
      if (!m.auto) m.pr = 0;
    }
    if (m.hc > 1.1) {
      if (!m.bg && o.b > 0.7) {
        npBlow(m, 1).t = 0.3;
        m.bg = 1;
        dnSay('にじ色の 大あわ！');
      }
      if (m.auto) m.auto = m.pr = 0;
    }
  }
  if (!m.pr) m.bg = 0;
  if (m.bq > 0 && (m.bt = (m.bt || 0) - dt) < 0 && o.b > 0.7) {
    m.bt = 0.13;
    m.bq--;
    npBlow(m, 0);
  }
  m.bl = m.bq > 0 || (m.pr && !m.bg) ? 0.4 : (m.bl || 0) - dt;
  o.blow = m.bl > 0 ? 1 : 0;
  const s = m.pr && !m.bg && m.hc > 0.22 ? (m.hc - 0.22) * 0.85 : 0;
  if (s && !npGrow) scene.add((npGrow = npBub(0.01, 1)));
  if (npGrow) {
    npGrow.visible = s > 0 && o.b > 0.6;
    npGrow.scale.setScalar(Math.max(0.01, s));
    const c = Math.cos(P.yaw),
      n = Math.sin(P.yaw);
    npGrow.position.set(o.bell.x - c * s * 0.8 + n * s * 0.5, o.bell.y + s * 0.5, o.bell.z + n * s * 0.8 + c * s * 0.5);
  }
}
const parPress = (m, big) => {
  if (big) {
    if (!m.pr) (m.pr = 1), (m.auto = 1), (m.hc = 0), (m.bg = 0);
  } else m.bq = Math.min(8, (m.bq || 0) + 5);
};
function parOff(m) {
  const o = m.den;
  o.run = o.blow = o.fast = 0;
  o.r = o.b = 0;
  o.car.visible = false;
  if (npGrow) npGrow.visible = false;
}
DNB.par = [
  ['泡をふく', '#bfe6ff'],
  ['大あわ', '#ffc4ea'],
];
// ---- 図鑑・乗りもの ----
DEN.x_par = {
  mk: 'paruru',
  n: '真珠の人魚 パルル',
  say: [
    '「ああ、よかった……！ それ、わたしの かみかざりの しんじゅなの」',
    '「わたし、パルル。うたうと、ことばが ぜんぶ 泡に なっちゃうんだ。だから、だれとも おはなし できなくて……」',
    '「でも、あなたは 泡を ひとつずつ わって、ちゃんと きいてくれた。ねえ、いっしょに 行こう。世界じゅうの たからものを、泡に つつんで あげる！」',
  ],
};
MYTH.x_par = [
  DEN.x_par.n,
  'beach',
  'n',
  '',
  '',
  'den',
  '#ffffff',
  '#ffffff',
  '夜の なぎさに、ぷかぷか 泡が ながれてくる。しんじゅの 入った 泡だけを、5つ わってあげよう',
];
MOUNTS.x_par = {
  sp: 15,
  w: 22,
  deep: 24,
  j: 1.5,
  den: 'par',
  s: 1.32,
  at: [1.5, -1.98],
  cd: 12.5,
  cy: 3.1,
  b: 'ほら貝の あわぶき',
  d: '「泡をふく」（Cキー）で、しんじゅや その場所の 素材が 入った 泡を 5つ。長おしで にじ色の 大あわ。泡は ふれるか タップで われる。海にも もぐれる',
};
stFurn('x_par');
// ---- 会い方 ---- 夜の なぎさに ながれてくる 泡から、なくした しんじゅを 5つ
DNC.x_par = () => (P.biome == 'beach' || P.biome == 'sea') && dnNight() && P.pos.y > -2 && P.pos.y < 9;
DNS.x_par = (d) => {
  const p = dnFind(
    10,
    26,
    (x, z) =>
      height(x, z) < -0.8 && height(x, z) > -7 && hyp(x, z) < 600 && height(x * 0.5 + P.pos.x * 0.5, z * 0.5 + P.pos.z * 0.5) < 3,
    120,
  );
  if (!p) return false;
  dnBody(MOUNTS.x_par.s);
  dnPut(...p, -0.1);
  d.nx = 0;
  toast('海から、ひかる 泡が ながれてくる……。中に、しんじゅが 入っている？');
  Snd.play('bell');
};
DNT.x_par = (d, dt, t) => {
  d.txt = `しんじゅの 泡を わろう ${'●'.repeat(d.n)}${'○'.repeat(5 - d.n)}`;
  if (d.n >= 5) {
    for (const b of [...npBubs]) if (b.w) npDrop(b);
    return dnFriend(d.x, d.z, -0.1);
  }
  if (Math.random() < dt * 8)
    puff(V3(d.x, 0.1, d.z), 1, ['#fff', '#cfe9ff', '#ffd6ec'], { s: 0.9, vy: 1.6, g: -0.3, l: 1.4, r: 1.2 });
  if ((d.nx -= dt) > 0 || npBubs.filter((b) => b.w).length > 7) return;
  d.nx = 0.75;
  d.c = (d.c || 0) + 1;
  // 3つに1つは うに
  const uni = d.c % 3 == 0,
    a = Math.atan2(P.pos.x - d.x, P.pos.z - d.z) + (Math.random() - 0.5) * 1.7,
    v = V3(Math.sin(a) * 3.1, 0, Math.cos(a) * 3.1);
  npAdd(V3(d.x, 0.3, d.z), V3(d.x, 0, d.z), 0, [uni ? 'uni' : 'pearl'], {
    life: 15,
    h: 1 + Math.random() * 1.5,
    step(b, dt) {
      const q = b.g.position;
      q.x += (v.x + Math.sin(t * 0.7 + b.s) * 0.5) * dt;
      q.z += (v.z + Math.cos(t * 0.6 + b.s) * 0.5) * dt;
      q.y += (Math.max(height(q.x, q.z), 0) + b.h + Math.sin(b.t * 1.4 + b.s) * 0.35 - q.y) * Math.min(1, dt * 1.6);
    },
    w(b) {
      if (DNX !== d || d.st != 'wild') return;
      const p = b.g.position;
      if (uni) {
        d.n = Math.max(0, d.n - 1);
        puff(p, 20, ['#8a62c0', '#4a2f74'], { s: 4, vy: 3 });
        Snd.play('no');
        return dnSay('ちくっ！ うにの 泡だった……');
      }
      d.n++;
      puff(p, 24, ['#fff6f4', '#ffd6e4', '#ffe27a'], { s: 3, vy: 3 });
      Snd.play('pearl');
    },
  });
};
