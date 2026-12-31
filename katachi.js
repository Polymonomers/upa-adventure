'use strict';
// あとから くわわった 伝説の生きもの 7体の 形。はじめて いるときに 1回だけ 作る
let DQ = 0.62; // こまかさ（置物や 図鑑の絵では さげる）
let dnk_ = null;
const Kata = () => (dnk_ ||= kataKit());
const dq = (n, lo) => Math.max(Math.min(n, lo), Math.round(n * DQ));
function kataKit() {
  // 伝説の生き物 7体の 形。どれも { g: 体, anim(t), seat:[高さ, 前後], d: カメラの距離, y: 見る高さ, beside: うぱの立ち位置 } を返す
  const bl = (r, c, p, s, t, r3) => part(sph(r, dq(28, 9), dq(20, 7)), { c, t: t || c, p, s, r: r3 }),
    LR = (f) => [-1, 1].flatMap(f),
    range = (n) => [...Array(n).keys()],
    matV = (o = {}) => M_('#ffffff', { v: 1, r: 0.6, ...o }),
    obj = (L, m) => {
      const o = new T.Mesh(merge(L), m || matV());
      o.castShadow = o.receiveShadow = true;
      return o;
    },
    grpAt = (p, ...m) => {
      const g = new T.Group();
      g.position.set(...p);
      if (m.length) g.add(...m);
      return g;
    };
  // 丸を とけあわせた面の 式と、その前がわの面の z（目や口を 面に ぴったり のせる）
  const bf = (L, k) => (x, y, z) => {
      let s = 0;
      for (const b of L) s += Math.exp(-(Math.hypot(x - b[0], y - b[1], z - b[2]) - b[3]) / k);
      return -k * Math.log(s);
    },
    front = (...B) => {
      const F = B.map(([L, k]) => bf(L, k));
      return (x, y) => {
        let z = 4;
        for (let i = 0; i < 90; i++) {
          const d = Math.min(...F.map((f) => f(x, y, z)));
          if (d < 0.002) return z;
          z -= d * 0.9;
        }
        return 0;
      };
    },
    zz = (z, x, y, o) => (typeof z == 'function' ? z(x, y) + o : z),
    line = (P_, z, w, c, o = 0.004) =>
      tb(
        P_.map(([x, y]) => [x, y, z(x, y) + o]),
        [w, w * 1.1, w],
        c,
        0,
        8,
        20,
      );
  const eyesAt = (x, y, z_, r, c = '#1f1a2b', z = zz(z_, x, y, -r * 0.42)) =>
    LR((s) => [
      bl(r, c, [s * x, y, z], [0.92, 1.1, 0.8]),
      part(sph(r * 0.36, 12, 9), { c: '#fff', k: 1.6, p: [s * x + r * 0.3, y + r * 0.45, z + r * 0.62] }),
      part(sph(r * 0.17, 9, 7), { c: '#fff', k: 1.3, p: [s * x - r * 0.32, y - r * 0.38, z + r * 0.7] }),
    ]);
  const shutAt = (x, y, z_, r, th = 0.018, up = 1, tw = 0.35, z = zz(z_, x, y, 0)) =>
    LR((s) => [part(tor(r, th, 8, 18, Math.PI), { c: '#2a2036', p: [s * x, y, z], r: [0, s * tw, up ? 0 : Math.PI] })]);
  const cheeks = (x, y, z_, r, c = '#ff9cb4', z = zz(z_, x, y, -r * 0.18)) =>
    LR((s) => [bl(r, c, [s * x, y, z], [1, 0.62, 0.5], c, [0, s * 0.6, 0])]);
  // 太さの変わる なめらかな管
  function tube(P_, R_, n = 14, m = 22) {
    n = dq(n, 6);
    m = dq(m, 5);
    const cv = new T.CatmullRomCurve3(P_.map((p) => V3(...p))),
      F = cv.computeFrenetFrames(m),
      g = new T.BufferGeometry(),
      p = [],
      q = [],
      ix = [],
      v = V3();
    for (let i = 0; i <= m; i++) {
      const c = cv.getPointAt(i / m),
        e = (i / m) * (R_.length - 1),
        j = Math.min(R_.length - 2, e | 0),
        r = lerp(R_[j], R_[j + 1], e - j);
      for (let a = 0; a <= n; a++) {
        const w = (a / n) * TAU;
        v.copy(F.normals[i]).multiplyScalar(Math.cos(w)).addScaledVector(F.binormals[i], Math.sin(w));
        q.push(v.x, v.y, v.z);
        p.push(c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
        if (i < m && a < n) {
          const b = i * (n + 1) + a;
          ix.push(b, b + 1, b + n + 1, b + 1, b + n + 2, b + n + 1);
        }
      }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(q, 3));
    g.setIndex(ix);
    return g;
  }
  const tb = (P_, R_, c, t, n, m) => part(tube(P_, R_, n, m), { c, t: t || c });
  // つなぎ目のない かたまり: 丸を とけあわせた 1つの面。L: [x, y, z, 半径]
  function blob(L, o = {}) {
    const k = o.k ?? 0.25,
      c = o.c || L[0].slice(0, 3),
      g = new T.SphereGeometry(1, dq(o.a || 56, 18), dq(o.b || 40, 14)),
      p = g.attributes.position,
      n = g.attributes.normal,
      f = (x, y, z) => {
        let s = 0;
        for (const b of L) s += Math.exp(-(Math.hypot(x - b[0], y - b[1], z - b[2]) - b[3]) / k);
        return -k * Math.log(s);
      };
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      let r = 8;
      for (let j = 0; j < 60; j++) {
        const d = f(c[0] + x * r, c[1] + y * r, c[2] + z * r);
        r -= d * 0.9;
        if (Math.abs(d) < 0.002) break;
      }
      const X = c[0] + x * r,
        Y = c[1] + y * r,
        Z = c[2] + z * r,
        e = 0.01,
        N = V3(f(X + e, Y, Z) - f(X - e, Y, Z), f(X, Y + e, Z) - f(X, Y - e, Z), f(X, Y, Z + e) - f(X, Y, Z - e)).normalize();
      p.setXYZ(i, X, Y, Z);
      n.setXYZ(i, N.x, N.y, N.z);
    }
    return g;
  }
  const bb = (L, c, t, o) => part(blob(L, o), { c, t: t || c });
  const flat = (pts, d, o = {}) => {
    const s = new T.Shape(pts.map((p) => new T.Vector2(...p)));
    return new T.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: true,
      bevelSize: o.b ?? 0.02,
      bevelThickness: o.b ?? 0.02,
      bevelSegments: 3,
      curveSegments: 20,
    });
  };
  const BOLT = [
    [0.02, 0.5],
    [0.2, 0.5],
    [0.08, 0.14],
    [0.24, 0.14],
    [-0.12, -0.5],
    [-0.02, -0.06],
    [-0.2, -0.06],
  ];
  const boltG = (k, d = 0.05) =>
    flat(
      BOLT.map(([x, y]) => [x * k, y * k]),
      d * k * 2,
      { b: 0.03 * k },
    );

  // ==== 1. 雷獣 ライ ==== 雨雲を ひきつれた、まるい いたちの子
  function mkRai() {
    const g = new T.Group(),
      N1 = '#3d4384',
      N2 = '#7480d0',
      CR = '#fff3dc',
      GO = '#ffd23e',
      BD = [
        [0, 0.8, 0.55, 0.3],
        [0, 0.8, 0.2, 0.31],
        [0, 0.8, -0.2, 0.32],
        [0, 0.82, -0.6, 0.33],
      ],
      HD = [
        [0, 0.1, 0, 0.36],
        [0.17, 0.0, 0.08, 0.25],
        [-0.17, 0.0, 0.08, 0.25],
      ],
      MZ = [
        [0.075, -0.07, 0.36, 0.11],
        [-0.075, -0.07, 0.36, 0.11],
        [0, -0.11, 0.33, 0.12],
      ],
      fz = front([HD, 0.09], [MZ, 0.05]),
      body = obj([
        bb(BD, N1, N2, { k: 0.12, a: 72 }),
        bb(
          [
            [0, 0.7, 0.62, 0.24],
            [0, 0.68, 0.25, 0.25],
            [0, 0.68, -0.15, 0.25],
            [0, 0.7, -0.5, 0.25],
          ],
          CR,
          CR,
          { k: 0.12, a: 72 },
        ),
        ...LR((s) =>
          [0.52, -0.62].flatMap((z) => [
            tb(
              [
                [s * 0.2, 0.66, z],
                [s * 0.26, 0.38, z + 0.03],
                [s * 0.26, 0.13, z + 0.06],
              ],
              [0.18, 0.13, 0.115],
              N1,
            ),
            bl(0.145, CR, [s * 0.26, 0.1, z + 0.11], [1, 0.72, 1.3]),
          ]),
        ),
        // 背中を はしる 金のすじ
        tb(
          [
            [0, 1.19, 0.4],
            [0.1, 1.215, 0.18],
            [-0.1, 1.22, -0.06],
            [0.1, 1.225, -0.32],
            [-0.07, 1.22, -0.56],
            [0, 1.18, -0.76],
          ],
          [0.015, 0.05, 0.055, 0.055, 0.05, 0.015],
          GO,
          GO,
          10,
          60,
        ),
      ]),
      ruff = obj(
        [
          bb(
            [
              ...range(7).map((i) => [
                Math.sin((i / 7) * TAU) * 0.31,
                0.98 + Math.cos((i / 7) * TAU) * 0.27,
                0.66 - Math.cos((i / 7) * TAU) * 0.08,
                0.15,
              ]),
              [0, 0.98, 0.66, 0.26],
            ],
            '#d5d9fb',
            '#ffffff',
            { k: 0.035, c: [0, 0.98, 0.66], a: 96, b: 72 },
          ),
        ],
        matV({ r: 0.95 }),
      ),
      head = grpAt([0, 1.34, 0.82]),
      skull = obj([
        bb(HD, N1, N2, { k: 0.09 }),
        bb(MZ, CR, CR, { k: 0.05 }),
        // 目の上の 白い まる眉
        ...LR((s) => [bl(0.06, CR, [s * 0.17, 0.33, fz(s * 0.17, 0.33) - 0.02], [1.2, 0.8, 0.5])]),
        bl(0.05, '#2a2036', [0, -0.015, fz(0, -0.015) + 0.0], [1.25, 0.85, 0.8]),
        line(
          [
            [-0.11, -0.12],
            [-0.055, -0.155],
            [0, -0.115],
            [0.055, -0.155],
            [0.11, -0.12],
          ],
          fz,
          0.011,
          '#5a3a4a',
        ),
        ...eyesAt(0.215, 0.12, fz, 0.092, '#231c48'),
        ...cheeks(0.31, -0.05, fz, 0.07, '#ffb0a0'),
        ...LR((s) => [
          bl(0.14, N1, [s * 0.33, 0.45, -0.04], [1, 1.15, 0.55], N2, [0, 0, -s * 0.35]),
          bl(0.09, GO, [s * 0.335, 0.45, 0.03], [0.95, 1.15, 0.4], '#ffe68a', [0, 0, -s * 0.35]),
          // ぴりぴり はねた ほっぺの毛
          ...[
            [0.02, 0.2],
            [-0.11, 0.17],
          ].map(([y, l]) =>
            tb(
              [
                [s * 0.38, y, 0.06],
                [s * (0.44 + l * 0.6), y + 0.03, 0.04],
                [s * (0.46 + l), y + 0.1, 0.0],
              ],
              [0.085, 0.05, 0.004],
              N1,
              N2,
              10,
              12,
            ),
          ),
        ]),
        part(boltG(0.24, 0.04), { c: GO, t: '#fff0a0', p: [0, 0.36, fz(0, 0.36) - 0.02], r: [-0.62, 0, 0] }),
      ]),
      tail = grpAt([0, 0.86, -0.88]);
    head.add(skull);
    head.scale.setScalar(1.12);
    const TL = [
      [0, 0.62, -0.55, 0.32],
      [0.33, 0.78, -0.5, 0.23],
      [-0.33, 0.74, -0.56, 0.24],
      [0.2, 1.1, -0.52, 0.25],
      [-0.17, 1.12, -0.5, 0.25],
      [0, 0.8, -0.84, 0.26],
      [0, 0.88, -0.24, 0.24],
      [0.02, 1.36, -0.5, 0.17],
    ];
    const tailM = obj(
      [
        tb(
          [
            [0, 0, 0.12],
            [0, 0.05, -0.22],
            [0, 0.35, -0.48],
          ],
          [0.15, 0.17, 0.2],
          N1,
        ),
        bb(TL, '#565a92', '#e2e0fa', { k: 0.035, a: 110, b: 84, c: [0, 0.85, -0.52] }),
      ],
      matV({ r: 0.95 }),
    );
    tail.add(tailM);
    const tb_ = [
      [0.33, 0.42, -0.3, 0.35],
      [-0.32, 0.34, -0.42, -0.3],
      [0.04, 0.3, -0.86, 0],
    ].map(([x, y, z, r]) => {
      const m = mesh(boltG(0.5), M_('#ffe25a', { e: 0.9, ec: '#ffcc2e' }), [x, y, z], [0, r, -r * 0.5]);
      tail.add(m);
      return m;
    });
    const cloud = obj(
      [
        bb(
          [
            [0, 0, 0, 0.72],
            [0.72, 0.02, 0.32, 0.36],
            [-0.72, 0, 0.3, 0.38],
            [0.5, 0, -0.82, 0.4],
            [-0.5, 0.02, -0.84, 0.38],
            [0.42, 0, 0.88, 0.36],
            [-0.4, 0, 0.9, 0.37],
            [0.86, -0.02, -0.28, 0.32],
            [-0.88, -0.02, -0.28, 0.33],
            [0, 0, 1.12, 0.33],
            [0, 0, -1.2, 0.34],
          ],
          '#6468a0',
          '#f0effd',
          { k: 0.045, a: 128, b: 72 },
        ),
      ],
      matV({ r: 1 }),
    );
    cloud.scale.set(1.02, 0.55, 1.05);
    cloud.position.y = -0.3;
    g.add(body, ruff, head, tail, cloud);
    const sp = range(3).map(() => {
      const m = mesh(boltG(0.5), M_('#fff2a0', { e: 1, ec: '#ffe25a' }));
      g.add(m);
      return m;
    });
    return {
      g,
      d: 6.4,
      y: 1.15,
      seat: [1.17, -0.3],
      beside: [2.05, -0.1],
      float: 0.55,
      anim(t) {
        g.position.y = 0.55 + Math.sin(t * 1.6) * 0.07;
        head.rotation.set(Math.sin(t * 1.1) * 0.06, Math.sin(t * 0.7) * 0.28, Math.sin(t * 0.9) * 0.08);
        tail.rotation.set(Math.sin(t * 1.4) * 0.07, Math.sin(t * 1.9) * 0.24, Math.sin(t * 1.3) * 0.12);
        const f = Math.sin(t * 2.2) > 0.86;
        tb_.forEach((m, i) => m.scale.setScalar(1 + (f && ((t * 20) | 0) % 2 ? 0.25 : 0) + Math.sin(t * 5 + i * 2) * 0.05));
        sp.forEach((m, i) => {
          const a = t * 0.7 + i * 2.1;
          m.position.set(Math.cos(a) * 1.35, -0.32 + Math.sin(t * 2 + i) * 0.08, Math.sin(a) * 1.35);
          m.rotation.y = -a + Math.PI / 2;
          m.visible = Math.sin(t * 3.1 + i * 2.4) > -0.1;
        });
      },
    };
  }

  // ==== 2. クララ ==== つぼを ぼうしにした、クラーケンの子
  function mkClara() {
    const g = new T.Group(),
      A = '#e4566f',
      B = '#ffb3a6',
      PA = '#ffe3d2',
      HD = [
        [0, 1.72, -0.12, 0.66],
        [0, 1.25, 0.02, 0.52],
        [0.34, 1.2, 0.16, 0.34],
        [-0.34, 1.2, 0.16, 0.34],
        [0, 0.92, 0, 0.42],
      ],
      fz = front([HD, 0.13]),
      body = grpAt([0, 0, 0]),
      head = obj([
        bb(HD, A, B, { k: 0.13, c: [0, 1.4, 0], a: 72 }),
        // あたまの もよう（うずまき2つだけ）
        ...LR((s) => [
          part(tor(0.14, 0.035, 10, 28, 5), {
            c: '#c23d5c',
            p: [s * 0.4, 1.98, fz(s * 0.4, 1.98) - 0.01],
            r: [-0.42, s * 0.62, 0],
          }),
        ]),
        ...eyesAt(0.33, 1.42, fz, 0.155, '#35204a'),
        ...cheeks(0.53, 1.2, fz, 0.1, '#ff7f94'),
        part(tor(0.075, 0.036, 10, 24), { c: '#c23d5c', p: [0, 1.2, fz(0, 1.2) + 0.01] }),
        bl(0.06, '#7a2540', [0, 1.2, fz(0, 1.2)], [1, 1, 0.4]),
      ]),
      pot = grpAt([0.27, 2.36, -0.1]),
      skirt = new T.Mesh(
        new T.LatheGeometry(
          [
            [0.45, 0.95],
            [0.62, 0.72],
            [0.95, 0.42],
            [1.35, 0.2],
          ].map((p) => new T.Vector2(...p)),
          48,
        ),
        M_('#f48a90', { d: 1, r: 0.6 }),
      );
    skirt.castShadow = true;
    {
      // すその ひらひら: 足のあいだで もち上がる
      const p = skirt.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          a = Math.atan2(x, z),
          r = Math.hypot(x, z),
          q = sstep(0.5, 1.35, r),
          w = Math.cos((a - TAU / 16) * 8);
        p.setXYZ(i, x * (1 + q * w * 0.13), p.getY(i) + q * w * 0.06, z * (1 + q * w * 0.13));
      }
      skirt.geometry.computeVertexNormals();
    }
    pot.rotation.z = -0.38;
    const potM = new T.Mesh(
      new T.LatheGeometry(
        [
          [0, 0.02],
          [0.3, 0.02],
          [0.36, 0.1],
          [0.52, 0.36],
          [0.5, 0.6],
          [0.32, 0.8],
          [0.3, 0.88],
          [0.4, 0.98],
          [0.38, 1.02],
          [0.26, 0.92],
          [0.24, 0.8],
        ].map((p) => new T.Vector2(...p)),
        44,
      ),
      M_('#c9835a', { d: 1, r: 0.8 }),
    );
    potM.castShadow = true;
    potM.scale.setScalar(0.92);
    pot.add(
      potM,
      obj([
        part(tor(0.482, 0.03, 10, 44), { c: '#3f8fa6', p: [0, 0.33, 0], r: [Math.PI / 2, 0, 0] }),
        part(tor(0.468, 0.022, 10, 44), { c: '#ffe8c4', p: [0, 0.52, 0], r: [Math.PI / 2, 0, 0] }),
        // なみの もよう
        part(
          new T.TubeGeometry(
            new T.CatmullRomCurve3(
              range(48).map((i) =>
                V3(
                  Math.cos((i / 48) * TAU) * 0.492,
                  0.43 + Math.sin((i / 48) * TAU * 8) * 0.035,
                  Math.sin((i / 48) * TAU) * 0.492,
                ),
              ),
              true,
            ),
            160,
            0.018,
            7,
            true,
          ),
          { c: '#ffe8c4' },
        ),
      ]),
    );
    // 8本の うで
    const NR = 26,
      NS = 14,
      pos = new Float32Array(8 * NR * NS * 3),
      nor = new Float32Array(pos.length),
      col = new Float32Array(pos.length),
      ix = [],
      ca = C(A),
      cb = C(B),
      cp = C(PA);
    for (let i = 0; i < 8; i++)
      for (let r = 0; r < NR; r++)
        for (let s = 0; s < NS; s++) {
          const w = Math.cos((s / NS) * TAU),
            e = r / (NR - 1),
            c = w < -0.35 ? cp : ca.clone().lerp(cb, clamp(w * 0.5 + 0.2 + e * 0.35)),
            b = (i * NR + r) * NS + s,
            q = (i * NR + r) * NS + ((s + 1) % NS);
          col.set([c.r, c.g, c.b], b * 3);
          if (r < NR - 1) ix.push(b, b + NS, q, q, b + NS, q + NS);
        }
    const ag = new T.BufferGeometry();
    ag.setAttribute('position', new T.BufferAttribute(pos, 3));
    ag.setAttribute('normal', new T.BufferAttribute(nor, 3));
    ag.setAttribute('color', new T.BufferAttribute(col, 3));
    ag.setIndex(ix);
    const arms = new T.Mesh(ag, M_('#ffffff', { v: 1, r: 0.55, d: 1 }));
    arms.frustumCulled = false;
    arms.castShadow = true;
    const st = obj([part(star(0.27, 0.09), { c: '#ffb52e', t: '#ffd96a' })], matV({ r: 0.8 })),
      shell = obj([
        part(new T.SphereGeometry(0.3, 26, 14, 0, TAU, 0, 1.6), { c: '#8fd4e0', t: '#fff4ea', s: [1, 0.95, 0.5] }),
        ...range(5).map((i) =>
          tb(
            [
              [(i - 2) * 0.03, 0.0, 0.14],
              [(i - 2) * 0.09, 0.16, 0.13],
              [(i - 2) * 0.1, 0.27, 0.04],
            ],
            [0.016, 0.016, 0.01],
            '#5fb4c8',
            0,
            7,
            10,
          ),
        ),
      ]);
    body.add(head, pot, skirt);
    g.add(body, arms, st, shell);
    const ang = range(8).map((i) => ((i + 0.5) / 8) * TAU),
      P_ = range(NR).map(() => V3()),
      tip = range(8).map(() => V3()),
      a = V3(),
      N_ = V3(),
      S_ = V3();
    return {
      g,
      d: 7.6,
      y: 1.5,
      seat: [2.16, -0.6],
      beside: [2.75, 0.5],
      anim(t) {
        body.position.y = Math.sin(t * 1.5) * 0.05;
        body.rotation.z = Math.sin(t * 0.9) * 0.04;
        pot.rotation.z = -0.38 + Math.sin(t * 1.5 + 0.6) * 0.05;
        for (let i = 0; i < 8; i++) {
          const w = ang[i],
            up = i == 1 || i == 6, // 横の2本は ものを もちあげる
            sx = Math.sin(w),
            cz = Math.cos(w);
          // 角度を つみかさねて のばす: 外へ → 先は くるん
          let r = 0.42,
            y = 0.92 + body.position.y,
            th = 0;
          const L = (up ? 2.35 : 2.55) / (NR - 1);
          for (let k = 0; k < NR; k++) {
            const e = k / (NR - 1),
              wv = Math.sin(t * 1.7 + i * 1.3 - e * 4) * 0.16 * e;
            th = up
              ? lerp(-0.8, 0.5, sstep(0, 0.35, e)) + sstep(0.3, 0.75, e) * 1.15 + sstep(0.78, 1, e) * 2.6 + wv
              : lerp(-0.95, -0.02, sstep(0.02, 0.32, e)) + sstep(0.62, 1, e) ** 1.4 * (4.4 + (i % 3) * 0.5) + wv * 0.7;
            const tw = w + (up ? (i == 1 ? -1 : 1) * 0.3 * e : Math.sin(i * 2.1 + t * 0.8) * 0.18 * e);
            P_[k].set(Math.sin(tw) * r, Math.max(y, 0.13 - e * 0.08), Math.cos(tw) * r);
            r += Math.cos(th) * L;
            y += Math.sin(th) * L;
          }
          S_.set(cz, 0, -sx);
          for (let k = 0; k < NR; k++) {
            const e = k / (NR - 1),
              R = lerp(0.235, 0.045, e ** 0.85);
            a.copy(P_[Math.min(NR - 1, k + 1)])
              .sub(P_[Math.max(0, k - 1)])
              .normalize();
            N_.crossVectors(a, S_).normalize();
            for (let s = 0; s < NS; s++) {
              const q = (s / NS) * TAU,
                c = Math.cos(q),
                d = Math.sin(q),
                o = ((i * NR + k) * NS + s) * 3,
                x = N_.x * c + S_.x * d,
                yy = N_.y * c + S_.y * d,
                z = N_.z * c + S_.z * d;
              nor[o] = x;
              nor[o + 1] = yy;
              nor[o + 2] = z;
              pos[o] = P_[k].x + x * R;
              pos[o + 1] = P_[k].y + yy * R;
              pos[o + 2] = P_[k].z + z * R;
            }
          }
          tip[i].copy(P_[(NR * 0.8) | 0]);
        }
        ag.attributes.position.needsUpdate = ag.attributes.normal.needsUpdate = true;
        st.position.copy(tip[1]).add(a.set(0, 0.3, 0.02));
        st.rotation.set(0, Math.sin(t) * 0.4 + 0.3, Math.sin(t * 1.7) * 0.2);
        shell.position.copy(tip[6]).add(a.set(0, 0.16, 0.02));
        shell.rotation.set(0, -0.3, Math.sin(t * 1.5) * 0.15);
      },
    };
  }

  // ==== 3. 雲の巨人 モクモ ====
  function mkMokumo() {
    const g = new T.Group(),
      W1 = '#b9cdf2',
      W2 = '#ffffff',
      M = matV({ r: 1 }),
      FC = [
        [0, 0, 0.05, 0.58],
        [0.34, -0.14, 0.16, 0.36],
        [-0.34, -0.14, 0.16, 0.36],
        [0, -0.24, 0.24, 0.38],
      ],
      HR = [
        [0, 0.3, -0.15, 0.62],
        [0.52, 0.32, -0.06, 0.32],
        [-0.52, 0.32, -0.06, 0.32],
        [0.66, -0.08, -0.1, 0.3],
        [-0.66, -0.08, -0.1, 0.3],
        [0.32, 0.72, -0.02, 0.34],
        [-0.32, 0.74, -0.02, 0.34],
        [0.02, 0.62, 0.24, 0.3],
        [0.06, 1.04, -0.05, 0.24],
        [0, 0.1, -0.66, 0.34],
      ],
      fz = front([FC, 0.1]),
      body = obj(
        [
          bb(
            [
              [0, 1.15, 0, 0.98],
              [0.82, 0.82, 0.1, 0.55],
              [-0.82, 0.82, 0.1, 0.55],
              [0.42, 0.72, 0.66, 0.5],
              [-0.42, 0.72, 0.66, 0.5],
              [0.4, 0.8, -0.72, 0.56],
              [-0.45, 0.85, -0.7, 0.55],
              [0.72, 1.5, -0.15, 0.48],
              [-0.72, 1.5, -0.12, 0.48],
              [0.48, 2.0, 0, 0.45],
              [-0.48, 2.0, 0, 0.45],
              [0, 1.95, 0.1, 0.58],
            ],
            W1,
            W2,
            { k: 0.05, c: [0, 1.2, 0], a: 140, b: 100 },
          ),
          // あし
          ...LR((s) => [
            bb(
              [
                [s * 0.78, 0.42, 0.95, 0.42],
                [s * 0.86, 0.4, 1.32, 0.36],
                [s * 0.98, 0.62, 1.42, 0.24],
                [s * 0.72, 0.62, 1.45, 0.24],
              ],
              W1,
              W2,
              { k: 0.1, c: [s * 0.82, 0.45, 1.15] },
            ),
          ]),
        ],
        M,
      ),
      head = grpAt([0, 2.95, 0.12]),
      skull = obj(
        [
          bb(FC, '#cfdcf8', W2, { k: 0.1, a: 72 }),
          bb(HR, '#c4d3f6', W2, { k: 0.045, a: 128, b: 90, c: [0, 0.35, -0.12] }),
          ...shutAt(0.3, 0.02, fz, 0.13, 0.026, 0, 0.3),
          ...cheeks(0.5, -0.17, fz, 0.13, '#ffb3c8'),
          line(
            [
              [-0.12, -0.17],
              [0, -0.24],
              [0.12, -0.17],
            ],
            fz,
            0.022,
            '#4a4468',
          ),
          ...LR((s) => [
            bl(0.1, '#ffffff', [s * 0.31, 0.27, fz(s * 0.31, 0.27)], [1.8, 0.62, 0.8], '#fff', [0, s * 0.3, -s * 0.16]),
          ]),
        ],
        M,
      );
    head.add(skull);
    // 右手には 小さな雨雲、左手には にじ
    const arm = (s) => {
        const q = grpAt([s * 0.82, 1.98, 0.1]);
        q.add(
          obj(
            [
              bb(
                [
                  [0, 0, 0, 0.42],
                  [s * 0.34, -0.22, 0.2, 0.36],
                  [s * 0.6, -0.3, 0.55, 0.33],
                  [s * 0.7, -0.16, 0.9, 0.34],
                  [s * 0.52, -0.02, 1.12, 0.17],
                  [s * 0.88, -0.02, 1.1, 0.17],
                ],
                W1,
                W2,
                { k: 0.12, c: [s * 0.45, -0.18, 0.45], a: 72, b: 50 },
              ),
            ],
            M,
          ),
        );
        return q;
      },
      aL = arm(1),
      aR = arm(-1),
      rc = obj(
        [
          bb(
            [
              [0, 0, 0, 0.2],
              [0.22, -0.03, 0, 0.15],
              [-0.22, -0.03, 0, 0.16],
              [0.05, 0.12, 0, 0.15],
            ],
            '#6e7bb0',
            '#c4cef0',
            { k: 0.05 },
          ),
        ],
        M,
      ),
      drops = range(5).map((i) => {
        const m = mesh(sph(0.035, 12, 10), M_('#5ab4ff', { e: 0.3, r: 0.2 }), 0, 0, [0.8, 1.5, 0.8]);
        rc.add(m);
        return m;
      }),
      rb = grpAt([0.72, 0.18, 0.98]);
    ['#ff7f8f', '#ffb45a', '#ffe66a', '#8fdf8a', '#6ec4f5', '#b49af0'].forEach((c, i) =>
      rb.add(mesh(tor(0.52 - i * 0.052, 0.028, 10, 40, Math.PI), M_(c, { e: 0.25 }))),
    );
    rc.position.set(-0.72, 0.62, 0.98);
    aL.add(rb);
    aR.add(rc);
    const pf = range(4).map((i) => {
      const m = obj(
        [
          bb(
            [
              [0, 0, 0, 0.3],
              [0.32, -0.04, 0, 0.22],
              [-0.32, -0.04, 0.02, 0.23],
              [0.02, 0.04, 0.2, 0.2],
            ],
            '#c4d4f4',
            W2,
            { k: 0.08 },
          ),
        ],
        M,
      );
      g.add(m);
      return m;
    });
    g.add(body, head, aL, aR);
    g.scale.setScalar(1.45);
    return {
      g,
      d: 13,
      y: 2.6,
      seat: [5.9, -0.05], // 頭の上
      beside: [3.4, 1.7],
      float: 0.4,
      anim(t) {
        g.position.y = 0.4 + Math.sin(t * 0.8) * 0.1;
        const b = 1 + Math.sin(t * 1.1) * 0.015;
        body.scale.set(b, 2 - b, b);
        head.rotation.set(0.05 + Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.5) * 0.12, Math.sin(t * 0.7) * 0.06);
        aL.rotation.set(Math.sin(t * 0.9) * 0.08, 0, Math.sin(t * 1.0) * 0.06);
        aR.rotation.set(Math.sin(t * 0.9 + 1) * 0.08, 0, Math.sin(t * 1.0 + 2) * 0.06);
        rc.rotation.y = Math.sin(t * 0.6) * 0.3;
        drops.forEach((d, i) => {
          const k = (t * 0.9 + i * 0.2) % 1;
          d.position.set((i - 2) * 0.09, -0.14 - k * 0.34, Math.sin(i * 2) * 0.06);
          d.scale.set(0.8 * (1 - k * 0.5), 1.5 * (1 - k * 0.5), 0.8 * (1 - k * 0.5));
        });
        pf.forEach((m, i) => {
          const a = t * 0.13 + i * 1.57;
          m.position.set(Math.cos(a) * 2.5, 1.1 + i * 0.55 + Math.sin(t + i) * 0.08, Math.sin(a) * 1.9 - 0.7);
        });
      },
    };
  }

  // ==== 4. かがみの蝶 ミラ ====
  function mkMira(env = null) {
    const g = new T.Group(),
      glass = new T.MeshPhysicalMaterial({
        color: '#f4f2ff',
        metalness: 1,
        roughness: 0.035,
        envMap: env,
        envMapIntensity: 1.25,
        side: T.DoubleSide,
        iridescence: 1,
        iridescenceIOR: 1.35,
        iridescenceThicknessRange: [180, 420],
      }),
      gem = new T.MeshPhysicalMaterial({
        color: '#cfe6ff',
        metalness: 0.2,
        roughness: 0.05,
        envMap: env,
        envMapIntensity: 1.4,
        emissive: C('#8fb4ff'),
        emissiveIntensity: 0.25,
      }),
      FR = '#c7b6ee',
      HD = [
        [0, 1.98, 0.1, 0.3],
        [0.13, 1.9, 0.18, 0.21],
        [-0.13, 1.9, 0.18, 0.21],
      ],
      fz = front([HD, 0.08]),
      curveOf = (pts) =>
        new T.CatmullRomCurve3(
          pts.map(([x, y]) => V3(x, y, 0)),
          true,
          'catmullrom',
          0.6,
        ),
      wingOf = (pts, veins) => {
        const cv = curveOf(pts),
          sh = new T.Shape(cv.getPoints(90).map((p) => new T.Vector2(p.x, p.y))),
          q = new T.Group(),
          gg = new T.ShapeGeometry(sh, 12),
          P_ = gg.attributes.position;
        // すこし ふくらませて、うつる景色を ゆがめる
        const nn = gg.attributes.normal;
        for (let i = 0; i < P_.count; i++) nn.setXYZ(i, P_.getX(i) * 0.16 - 0.1, P_.getY(i) * 0.16, 1);
        const w = new T.Mesh(gg, glass);
        w.castShadow = true;
        q.add(
          w,
          obj(
            [
              part(new T.TubeGeometry(cv, 120, 0.045, 10, true), { c: '#a996dc', t: '#f0e6ff' }),
              ...veins.map((v) =>
                tb(
                  v.map(([x, y]) => [x, y, 0]),
                  [0.028, 0.022, 0.008],
                  FR,
                  '#f4ecff',
                  8,
                  24,
                ),
              ),
            ],
            matV({ r: 0.25, m: 0.35 }),
          ),
        );
        return q;
      },
      up = () =>
        wingOf(
          [
            [0.06, 0.04],
            [0.35, 0.7],
            [0.95, 1.42],
            [1.72, 1.78],
            [2.12, 1.5],
            [1.98, 0.92],
            [1.62, 0.34],
            [0.9, 0.0],
          ],
          [
            [
              [0.08, 0.06],
              [0.8, 0.9],
              [1.78, 1.6],
            ],
            [
              [0.08, 0.06],
              [1.0, 0.62],
              [1.95, 1.08],
            ],
            [
              [0.08, 0.05],
              [0.95, 0.3],
              [1.62, 0.44],
            ],
          ],
        ),
      lo = () =>
        wingOf(
          [
            [0.06, 0],
            [0.8, 0.02],
            [1.35, -0.16],
            [1.5, -0.62],
            [1.2, -1.02],
            [1.18, -1.45],
            [0.98, -1.86],
            [0.86, -1.42],
            [0.72, -1.08],
            [0.3, -0.62],
          ],
          [
            [
              [0.08, -0.02],
              [0.75, -0.3],
              [1.36, -0.5],
            ],
            [
              [0.08, -0.03],
              [0.6, -0.55],
              [0.98, -1.5],
            ],
          ],
        ),
      W = LR((s) => {
        const q = grpAt([s * 0.13, 1.5, -0.02]),
          a = up(),
          b = lo();
        b.position.set(0, -0.08, -0.05);
        q.add(a, b);
        for (const [x, y, r, w] of [
          [1.62, 1.2, 0.12, a],
          [1.12, -0.72, 0.1, b],
        ])
          w.add(mesh(sph(r, 24, 18), gem, [x, y, 0.02], 0, [1, 1, 0.5]));
        q.scale.x = s;
        return [q];
      }),
      body = obj(
        [
          bb(
            [
              [0, 1.5, 0.04, 0.22],
              [0, 1.34, 0.02, 0.2],
            ],
            '#e2d8fa',
            '#ffffff',
            { k: 0.06 },
          ),
          tb(
            [
              [0, 1.3, 0],
              [0, 0.95, -0.05],
              [0, 0.55, -0.02],
              [0, 0.32, 0.06],
            ],
            [0.16, 0.17, 0.12, 0.03],
            '#b9a6ea',
            '#efe6ff',
            18,
            26,
          ),
          // えりまき
          bb(
            range(8)
              .map((i) => [
                Math.cos((i / 8) * TAU) * 0.19,
                1.64 + Math.sin((i / 8) * TAU) * 0.05,
                0.06 + Math.sin((i / 8) * TAU) * 0.17,
                0.12,
              ])
              .concat([[0, 1.64, 0.06, 0.18]]),
            '#f0eaff',
            '#ffffff',
            { k: 0.05, c: [0, 1.64, 0.06] },
          ),
          bb(HD, '#e9e0ff', '#ffffff', { k: 0.08 }),
          ...eyesAt(0.19, 1.97, fz, 0.115, '#3b3a78'),
          ...cheeks(0.3, 1.82, fz, 0.06, '#ffa6cc'),
          line(
            [
              [-0.055, 1.8],
              [0, 1.77],
              [0.055, 1.8],
            ],
            fz,
            0.012,
            '#6a4f8a',
          ),
          ...LR((s) => [
            tb(
              [
                [s * 0.1, 2.22, 0.12],
                [s * 0.2, 2.55, 0.2],
                [s * 0.45, 2.78, 0.26],
                [s * 0.66, 2.7, 0.28],
                [s * 0.64, 2.52, 0.28],
                [s * 0.52, 2.55, 0.28],
              ],
              [0.028, 0.024, 0.02, 0.018, 0.016, 0.012],
              '#a996dc',
              '#f0e6ff',
              9,
              40,
            ),
            ...[1.42, 1.26, 1.12].map((y, i) =>
              tb(
                [
                  [s * 0.12, y, 0.14],
                  [s * 0.26, y - 0.12, 0.3],
                  [s * 0.2, y - 0.3, 0.36 - i * 0.05],
                ],
                [0.03, 0.024, 0.014],
                '#b9a6ea',
                0,
                8,
                12,
              ),
            ),
          ]),
        ],
        matV({ r: 0.5 }),
      );
    g.add(body, ...W);
    for (const s of [-1, 1]) g.add(mesh(new T.OctahedronGeometry(0.075, 1), gem, [s * 0.52, 2.4, 0.28], 0, [0.8, 1.3, 0.8]));
    return {
      g,
      d: 7.4,
      y: 1.75,
      seat: [1.62, -0.42],
      beside: [2.3, 0.9],
      float: 0.5,
      mirror: 1,
      anim(t) {
        g.position.y = 0.62 + Math.sin(t * 1.3) * 0.1;
        const f = 0.32 + Math.sin(t * 1.8) * 0.3;
        W[0].rotation.y = f;
        W[1].rotation.y = -f;
        W.forEach((w, i) => (w.children[1].rotation.y = Math.sin(t * 1.8 - 0.5) * 0.08));
        g.rotation.x = 0.06 + Math.sin(t * 1.3 + 1) * 0.03;
      },
    };
  }

  // ==== 5. せかい樹のシカ エルム ==== 角は 若い木。季節で 葉と実が かわる
  function mkErumu() {
    const g = new T.Group(),
      F1 = '#a9764a',
      F2 = '#e6bd8a',
      CR = '#fff2dc',
      WO = '#7d5638',
      HD = [
        [0, 0.86, 0.2, 0.28],
        [0.14, 0.78, 0.27, 0.2],
        [-0.14, 0.78, 0.27, 0.2],
      ],
      MZ = [
        [0.05, 0.7, 0.47, 0.11],
        [-0.05, 0.7, 0.47, 0.11],
        [0, 0.66, 0.44, 0.11],
      ],
      fz = front([HD, 0.08], [MZ, 0.04]),
      body = obj([
        bb(
          [
            [0, 1.42, 0.42, 0.42],
            [0, 1.4, 0, 0.42],
            [0, 1.44, -0.44, 0.43],
          ],
          F1,
          F2,
          { k: 0.14 },
        ),
        bb(
          [
            [0, 1.24, 0.42, 0.32],
            [0, 1.2, 0.02, 0.32],
            [0, 1.25, -0.36, 0.3],
          ],
          CR,
          CR,
          { k: 0.12 },
        ),
        // こけの マント
        bb(
          [
            [0, 1.72, -0.12, 0.3],
            [0.22, 1.6, -0.3, 0.26],
            [-0.22, 1.6, -0.3, 0.26],
            [0.2, 1.62, 0.12, 0.24],
            [-0.2, 1.62, 0.12, 0.24],
            [0, 1.66, -0.55, 0.26],
          ],
          '#5f8f3c',
          '#b2d872',
          { k: 0.1, c: [0, 1.6, -0.15] },
        ),
        ...LR((s) =>
          [0.48, -0.5].flatMap((z, i) => [
            tb(
              [
                [s * 0.24, 1.3, z],
                [s * 0.27, 0.82, z + (i ? 0.1 : 0.02)],
                [s * 0.26, 0.42, z + (i ? -0.05 : 0.02)],
                [s * 0.26, 0.1, z + 0.02],
              ],
              [0.19, 0.115, 0.085, 0.095],
              F1,
              F2,
            ),
            bb(
              [
                [s * 0.26, 0.36, z + (i ? -0.02 : 0.02), 0.115],
                [s * 0.26, 0.25, z, 0.12],
              ],
              '#5f8f3c',
              '#a4cc66',
              { k: 0.05 },
            ),
            part(cyl(0.095, 0.125, 0.17, 18), { c: WO, t: '#a87a50', p: [s * 0.26, 0.085, z + 0.03] }),
          ]),
        ),
        bl(0.17, CR, [0, 1.55, -0.9], [0.75, 1.15, 0.8], '#ffffff', [0.5, 0, 0]),
        // わき腹の 木の葉もよう
        ...LR((s) =>
          [
            [0.12, 1.5, 0.3],
            [-0.28, 1.54, -0.3],
          ].map(([z, y, r]) => bl(0.085, CR, [s * 0.405, y, z], [0.22, 0.62, 1.25], CR, [r, 0, 0])),
        ),
      ]),
      head = grpAt([0, 1.62, 0.6]),
      skull = obj([
        tb(
          [
            [0, -0.12, -0.1],
            [0, 0.22, 0.1],
            [0, 0.56, 0.2],
          ],
          [0.3, 0.215, 0.2],
          F1,
          F2,
          20,
          20,
        ),
        bl(0.2, CR, [0, 0.16, 0.2], [0.72, 1.5, 0.75], CR, [-0.35, 0, 0]),
        bb(HD, F1, F2, { k: 0.08 }),
        bb(MZ, CR, CR, { k: 0.04 }),
        bl(0.058, '#4a2f2a', [0, 0.735, fz(0, 0.735)], [1.3, 0.85, 0.7]),
        ...eyesAt(0.225, 0.9, fz, 0.1, '#3a2418'),
        ...cheeks(0.27, 0.73, fz, 0.062, '#ff9a92'),
        line(
          [
            [-0.06, 0.645],
            [0, 0.615],
            [0.06, 0.645],
          ],
          fz,
          0.011,
          '#6a4436',
        ),
        ...LR((s) => [
          bl(0.17, F1, [s * 0.42, 0.95, 0.06], [1.25, 0.6, 0.36], F2, [0, s * -0.3, s * 0.35]),
          bl(0.11, '#ffc9b4', [s * 0.43, 0.945, 0.105], [1.25, 0.5, 0.3], '#ffe0d0', [0, s * -0.3, s * 0.35]),
        ]),
        // こけの 前がみ
        bb(
          [
            [0, 1.1, 0.2, 0.15],
            [0.12, 1.08, 0.24, 0.1],
            [-0.12, 1.08, 0.24, 0.1],
            [0, 1.02, 0.38, 0.09],
          ],
          '#5f8f3c',
          '#b2d872',
          { k: 0.05, c: [0, 1.08, 0.24] },
        ),
        // 角（わかい木の えだ）
        ...LR((s) => [
          tb(
            [
              [s * 0.13, 1.06, 0.12],
              [s * 0.3, 1.36, 0.02],
              [s * 0.36, 1.72, -0.04],
              [s * 0.62, 2.08, -0.06],
              [s * 0.72, 2.42, -0.02],
            ],
            [0.085, 0.07, 0.06, 0.045, 0.02],
            WO,
            '#a87a50',
            12,
            34,
          ),
          tb(
            [
              [s * 0.33, 1.5, 0.0],
              [s * 0.6, 1.62, 0.16],
              [s * 0.86, 1.78, 0.2],
            ],
            [0.05, 0.04, 0.02],
            WO,
            '#a87a50',
            10,
            18,
          ),
          tb(
            [
              [s * 0.36, 1.76, -0.04],
              [s * 0.26, 2.04, -0.16],
              [s * 0.24, 2.36, -0.18],
            ],
            [0.045, 0.036, 0.018],
            WO,
            '#a87a50',
            10,
            18,
          ),
          tb(
            [
              [s * 0.22, 1.24, 0.06],
              [s * 0.2, 1.42, 0.24],
              [s * 0.26, 1.6, 0.36],
            ],
            [0.036, 0.03, 0.014],
            WO,
            '#a87a50',
            10,
            14,
          ),
        ]),
      ]);
    head.add(skull);
    const tips = LR((s) => [
        [s * 0.74, 2.46, -0.02, 0.34],
        [s * 0.94, 1.84, 0.22, 0.27],
        [s * 0.22, 2.4, -0.2, 0.28],
      ]),
      crown = (c1, c2, k = 1) =>
        tips.map(([x, y, z, r], j) =>
          bb(
            [
              [x, y, z, r * 0.78 * k],
              [x + r * 0.8, y - r * 0.1, z + 0.05, r * 0.52 * k],
              [x - r * 0.8, y - r * 0.12, z, r * 0.54 * k],
              [x + r * 0.1, y + r * 0.72, z - 0.03, r * 0.55 * k],
              [x + r * 0.15, y - r * 0.05, z + r * 0.75, r * 0.52 * k],
              [x - r * 0.1, y, z - r * 0.75, r * 0.5 * k],
            ],
            c1,
            c2,
            { k: 0.035, a: 64, b: 46 },
          ),
        ),
      // 実は 1つの角に 3つ
      fruit = (f) => tips.flatMap(([x, y, z, r], j) => f(x + (j % 2 ? 0.1 : -0.08), y - r * 0.92, z + r * 0.55, j)),
      SE = [
        obj(
          [
            ...crown('#f58fb8', '#ffe3ef'),
            ...fruit((x, y, z) => [
              part(cyl(0.008, 0.008, 0.12, 6), { c: '#7fae4c', p: [x, y + 0.09, z] }),
              bl(0.07, '#e23c5a', [x, y, z], 1, '#ff7f90'),
            ]),
          ],
          matV({ r: 0.9 }),
        ),
        obj(
          [
            ...crown('#3f8f45', '#a8dd6a'),
            ...fruit((x, y, z) => [
              part(cyl(0.01, 0.01, 0.1, 6), { c: WO, p: [x, y + 0.12, z] }),
              bl(0.095, '#ff8f3c', [x, y, z], 1, '#ffd27a'),
            ]),
          ],
          matV({ r: 0.9 }),
        ),
        obj(
          [
            ...crown('#d2552c', '#ffc04a'),
            ...fruit((x, y, z) => [
              part(cyl(0.01, 0.01, 0.1, 6), { c: WO, p: [x, y + 0.13, z] }),
              bl(0.11, '#c9202f', [x, y, z], [1, 0.92, 1], '#ff5f4a'),
            ]),
          ],
          matV({ r: 0.9 }),
        ),
        obj(
          [
            ...crown('#b8d2ee', '#ffffff', 0.8),
            ...fruit((x, y, z) => [
              part(cone(0.045, 0.24, 12), { c: '#e6f7ff', t: '#8fd0f5', p: [x, y - 0.02, z], r: [Math.PI, 0, 0] }),
              bl(0.05, '#e23c5a', [x + 0.05, y + 0.13, z + 0.03]),
            ]),
          ],
          matV({ r: 0.8 }),
        ),
      ];
    head.add(...SE);
    // 足もとに さく花
    const fl = range(11).map((i) => {
      const q = obj([
        part(cyl(0.014, 0.02, 0.22, 7), { c: '#5f9a44', p: [0, 0.11, 0] }),
        ...range(5).map((j) =>
          part(sph(0.055, 10, 7), {
            c: ['#ff9ccb', '#ffe27a', '#b9a2f0', '#ffffff'][i % 4],
            p: [Math.cos(j * 1.257) * 0.062, 0.24, Math.sin(j * 1.257) * 0.062],
            s: [1, 0.5, 1],
          }),
        ),
        part(sph(0.036, 10, 7), { c: i % 4 == 1 ? '#ff9a4a' : '#ffd34d', p: [0, 0.26, 0] }),
      ]);
      g.add(q);
      return q;
    });
    g.add(body, head);
    const o = {
      g,
      d: 8,
      y: 1.95,
      seat: [1.94, -0.25],
      beside: [2.0, 0.1],
      se: 0,
      anim(t) {
        head.rotation.set(Math.sin(t * 0.8) * 0.05, Math.sin(t * 0.45) * 0.2, Math.sin(t * 0.6) * 0.03);
        SE.forEach((m, i) => (m.visible = i == o.se));
        const b = 1 + Math.sin(t * 1.4) * 0.008;
        body.scale.set(b, 1, b);
        fl.forEach((m, i) => {
          const k = sstep(0, 0.12, (t * 0.1 + i * 0.091) % 1) * sstep(1, 0.86, (t * 0.1 + i * 0.091) % 1);
          m.scale.setScalar(Math.max(0.001, k * 1.25));
          const a = i * 2.4;
          m.position.set(Math.cos(a) * (0.75 + (i % 4) * 0.28), 0, Math.sin(a) * (0.9 + (i % 3) * 0.33));
        });
      },
    };
    return o;
  }

  // ==== 6. 音の鳥 カナデ ==== たてごとの尾、けんばんの つばさ
  function mkKanade() {
    const g = new T.Group(),
      B1 = '#1f7f94',
      B2 = '#7fdcd0',
      CR = '#fff4dc',
      GO = '#f2b632',
      GL = '#ffe58a',
      HD = [
        [0, 0.12, 0, 0.44],
        [0.17, 0.02, 0.12, 0.3],
        [-0.17, 0.02, 0.12, 0.3],
      ],
      FA = [
        [0.18, 0.06, 0.3, 0.2],
        [-0.18, 0.06, 0.3, 0.2],
        [0, -0.1, 0.3, 0.2],
      ],
      fz = front([HD, 0.1], [FA, 0.06]),
      gold = matV({ r: 0.28, m: 0.35 }),
      bird = grpAt([0, 0, 0]),
      body = obj([
        bb(
          [
            [0, 1.15, 0.02, 0.68],
            [0, 0.98, 0.16, 0.62],
            [0, 1.05, -0.34, 0.46],
          ],
          B1,
          B2,
          { k: 0.16 },
        ),
        bb(
          [
            [0, 0.98, 0.32, 0.54],
            [0, 1.2, 0.36, 0.42],
          ],
          CR,
          CR,
          { k: 0.12 },
        ),
        ...LR((s) => [
          tb(
            [
              [s * 0.24, 0.5, 0.08],
              [s * 0.26, 0.24, 0.1],
              [s * 0.26, 0.06, 0.12],
            ],
            [0.075, 0.045, 0.045],
            GO,
          ),
          ...[-0.45, 0, 0.45].map((a) =>
            tb(
              [
                [s * 0.26, 0.05, 0.12],
                [s * 0.26 + Math.sin(a) * 0.13, 0.05, 0.12 + Math.cos(a) * 0.14],
                [s * 0.26 + Math.sin(a) * 0.22, 0.03, 0.12 + Math.cos(a) * 0.24],
              ],
              [0.042, 0.038, 0.02],
              GO,
              0,
              9,
              8,
            ),
          ),
        ]),
      ]),
      head = grpAt([0, 1.78, 0.14]),
      skull = obj([
        bb(HD, B1, B2, { k: 0.1 }),
        bb(FA, CR, CR, { k: 0.06, c: [0, -0.02, 0.24] }),
        ...eyesAt(0.235, 0.14, fz, 0.12, '#28324a'),
        ...cheeks(0.37, -0.05, fz, 0.085, '#ff9280'),
      ]);
    // かんむり: ト音記号のような くるくる
    const crest = obj(
      [
        tb(
          [
            [0, 0.52, 0.06],
            [0.05, 0.78, 0.04],
            [0.2, 0.98, 0.02],
            [0.14, 1.2, 0],
            [-0.04, 1.14, 0],
            [-0.08, 0.9, 0],
            [0.08, 0.72, 0],
            [0.26, 0.74, 0.01],
            [0.28, 0.9, 0.02],
            [0.18, 0.93, 0.03],
          ],
          [0.05, 0.045, 0.042, 0.04, 0.038, 0.036, 0.034, 0.03, 0.026, 0.02],
          GO,
          GL,
          10,
          70,
        ),
        bl(0.06, GL, [0.17, 0.93, 0.03]),
      ],
      gold,
    );
    const bkU = obj([
        part(new T.ConeGeometry(0.13, 0.3, 22), { c: GO, t: '#ffd76a', r: [Math.PI / 2, 0, 0], s: [1.1, 1, 0.62] }),
      ]),
      bkL = obj([part(new T.ConeGeometry(0.105, 0.22, 22), { c: '#e09a24', r: [Math.PI / 2, 0, 0], s: [1.1, 1, 0.5] })]);
    bkU.position.set(0, 0.03, fz(0, 0.03) + 0.1);
    bkL.position.set(0, -0.045, fz(0, -0.045) + 0.05);
    head.add(skull, crest, bkU, bkL);
    // つばさ: 白と黒の けんばん
    const W = LR((s) => {
      const q = grpAt([s * 0.6, 1.36, 0.02]);
      q.add(
        obj([
          bb(
            [
              [s * 0.04, -0.06, 0.02, 0.22],
              [s * 0.1, -0.3, -0.08, 0.2],
              [s * 0.12, -0.18, -0.24, 0.2],
            ],
            B1,
            B2,
            { k: 0.08 },
          ),
          ...range(6).map((i) => {
            const a = 0.18 - i * 0.2;
            return part(new T.CapsuleGeometry(0.068, 0.5, 6, 14), {
              c: '#ffffff',
              t: '#fff6e4',
              p: [s * 0.13, -0.42 + i * 0.058, -0.08 - i * 0.115],
              r: [0.55 + i * 0.15, 0, s * 0.06],
              s: [0.62, 1, 1],
            });
          }),
          ...[0, 1, 3, 4].map((i) =>
            part(new T.CapsuleGeometry(0.036, 0.24, 6, 12), {
              c: '#2a2a44',
              t: '#4a4a70',
              p: [s * 0.182, -0.3 + i * 0.058, -0.09 - i * 0.115],
              r: [0.62 + i * 0.15, 0, s * 0.06],
              s: [0.8, 1, 1],
            }),
          ),
        ]),
      );
      return [q];
    });
    // 尾: たてごと
    const tail = grpAt([0, 1.05, -0.6]),
      str = range(5).map((i) =>
        mesh(cyl(0.013, 0.013, 1.22, 8), M_('#fff6c0', { e: 0.5, ec: '#ffe58a' }), [(i - 2) * 0.13, 0.86, 0]),
      );
    tail.add(
      obj(
        [
          tb(
            [
              [0, -0.1, 0.12],
              [0, 0.08, 0],
              [0, 0.22, 0],
            ],
            [0.2, 0.18, 0.12],
            B1,
            B1,
          ),
          ...LR((s) => [
            tb(
              [
                [0, 0.12, 0],
                [s * 0.42, 0.24, 0],
                [s * 0.62, 0.66, 0],
                [s * 0.42, 1.14, 0],
                [s * 0.5, 1.6, 0],
                [s * 0.82, 1.78, 0],
                [s * 0.96, 1.56, 0],
                [s * 0.8, 1.46, 0],
              ],
              [0.1, 0.1, 0.088, 0.075, 0.065, 0.055, 0.045, 0.03],
              GO,
              GL,
              12,
              60,
            ),
          ]),
          tb(
            [
              [-0.46, 1.46, 0],
              [0, 1.52, 0],
              [0.46, 1.46, 0],
            ],
            [0.045, 0.05, 0.045],
            GO,
            GL,
            12,
            18,
          ),
          bl(0.08, '#ff7f6a', [0, 1.53, 0.03]),
        ],
        gold,
      ),
      ...str,
    );
    tail.rotation.x = -0.42;
    bird.add(body, head, tail, ...W);
    // おんぷの 足場
    const note = (c, two) => {
        const L = [
          bl(0.17, c, [0, 0, 0], [1.25, 0.85, 0.8], c, [0, 0, 0.35]),
          part(cyl(0.028, 0.028, 0.62, 10), { c, p: [0.17, 0.32, 0] }),
        ];
        if (two)
          L.push(
            bl(0.17, c, [0.52, 0.07, 0], [1.25, 0.85, 0.8], c, [0, 0, 0.35]),
            part(cyl(0.028, 0.028, 0.62, 10), { c, p: [0.69, 0.39, 0] }),
            part(box(0.56, 0.12, 0.08), { c, p: [0.43, 0.66, 0], r: [0, 0, 0.13] }),
          );
        else
          L.push(
            tb(
              [
                [0.17, 0.62, 0],
                [0.26, 0.48, 0],
                [0.38, 0.38, 0],
                [0.34, 0.2, 0],
              ],
              [0.04, 0.05, 0.036, 0.01],
              c,
              0,
              9,
              14,
            ),
          );
        return obj(L, matV({ r: 0.3, e: 0.12, ec: c }));
      },
      NT = ['#ff8fa8', '#ffc24a', '#7fd48a', '#6fb8f5', '#b79af0'].map((c, i) => note(c, i % 2));
    g.add(bird, ...NT);
    return {
      g,
      d: 7.4,
      y: 1.65,
      seat: [1.62, -0.42],
      beside: [2.2, 0.1],
      anim(t) {
        const sing = Math.sin(t * 0.8) > -0.2,
          o = sing ? Math.abs(Math.sin(t * 5)) : 0;
        bkU.rotation.x = -o * 0.35;
        bkL.rotation.x = o * 0.5;
        head.rotation.set(-o * 0.06 - (sing ? 0.1 : 0), Math.sin(t * 0.8) * 0.22, Math.sin(t * 1.6) * 0.1);
        bird.position.y = Math.abs(Math.sin(t * 2.5)) * 0.05;
        bird.rotation.z = Math.sin(t * 2.5) * 0.035;
        W.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.12 + Math.max(0, Math.sin(t * 2.5)) * 0.35)));
        tail.rotation.z = Math.sin(t * 1.6) * 0.06;
        str.forEach((s, i) => (s.position.z = Math.sin(t * 40 + i) * 0.012 * (sing ? 1 : 0)));
        NT.forEach((n, i) => {
          const k = (t * 0.09 + i / 5) % 1,
            a = 1.2 + k * 3.9;
          n.visible = k > 0.02 && k < 0.98;
          n.position.set(Math.sin(a) * 1.9, 0.7 + k * 2.3, Math.cos(a) * 1.5 - 0.2);
          n.rotation.set(0, Math.sin(t + i) * 0.4, Math.sin(t * 2 + i) * 0.15);
          n.scale.setScalar(0.001 + sstep(0, 0.12, k) * sstep(1, 0.85, k));
        });
      },
    };
  }

  // ==== 7. 島ガメ オジジ ==== せなかに 小さな島
  function mkOjiji() {
    const g = new T.Group(),
      S1 = '#5b8a6a',
      S2 = '#a9cf9a',
      SH = '#b08a5c',
      HD = [
        [0, 0.4, 0.5, 0.46],
        [0.2, 0.3, 0.68, 0.32],
        [-0.2, 0.3, 0.68, 0.32],
        [0, 0.22, 0.86, 0.26],
      ],
      fz = front([HD, 0.12]),
      turtle = grpAt([0, 0, 0]),
      body = obj([
        bl(1, '#e9ddb0', [0, 0.2, 0], [1.9, 0.62, 2.2], '#c9b98a'),
        // こうらの ふち
        bl(1, '#7a5a3e', [0, 0.42, 0], [2.15, 0.6, 2.42], SH),
        ...range(10).map((i) => {
          const a = ((i + 0.5) / 10) * TAU;
          return bl(0.42, '#7a5a3c', [Math.sin(a) * 2.0, 0.44, Math.cos(a) * 2.26], [1.15, 0.52, 0.62], '#b08a5c', [0, a, 0]);
        }),
        tb(
          [
            [0, 0.3, -2.2],
            [0, 0.22, -2.62],
            [0, 0.1, -2.95],
          ],
          [0.26, 0.17, 0.03],
          S1,
          S2,
        ),
      ]),
      isle = obj([
        bb(
          [
            [0, 0.55, 0, 1.4],
            [0.7, 0.5, 0.5, 0.95],
            [-0.7, 0.5, 0.4, 0.95],
            [0.4, 0.5, -0.9, 0.95],
            [-0.5, 0.5, -0.8, 0.95],
            [0, 0.45, 1.1, 0.8],
          ].map(([x, y, z, r]) => [x, y - 0.35, z, r]),
          '#e8cf94',
          '#fff0c4',
          { k: 0.1 },
        ),
        bb(
          [
            [0, 0.55, 0.0, 1.16],
            [0.74, 0.44, 0.42, 0.78],
            [-0.66, 0.47, 0.3, 0.8],
            [0.3, 0.52, -0.75, 0.8],
            [-0.5, 0.6, -0.6, 0.76],
          ],
          '#4f9440',
          '#b6e07a',
          { k: 0.1, a: 72 },
        ),
      ]),
      top = grpAt([0, 0, 0]);
    // 島の上: やし、小屋、はたけ、さんばし、あかり
    const hut = grpAt([-0.62, 1.55, -0.5]);
    hut.rotation.y = 0.55;
    hut.add(
      obj([
        part(cyl(0.36, 0.38, 0.5, 26), { c: '#f0dcb8', t: '#fff6e4', p: [0, 0.2, 0] }),
        part(new T.SphereGeometry(0.56, 28, 14, 0, TAU, 0, 1.5), {
          c: '#e2684a',
          t: '#ff9a72',
          p: [0, 0.42, 0],
          s: [1, 0.85, 1],
        }),
        part(box(0.2, 0.32, 0.06), { c: '#8a5a3c', p: [0, 0.12, 0.36] }),
        part(cyl(0.1, 0.1, 0.06, 18), { c: '#8a5a3c', p: [0, 0.28, 0.36], r: [Math.PI / 2, 0, 0] }),
        part(cyl(0.075, 0.075, 0.05, 18), { c: '#ffe9a0', k: 1.2, p: [0.25, 0.24, 0.27], r: [Math.PI / 2, 0, -0.0] }),
        part(cyl(0.05, 0.06, 0.26, 12), { c: '#cbb594', p: [0.22, 0.88, -0.1] }),
      ]),
    );
    const palm = grpAt([0.72, 1.3, -0.62]),
      pl = grpAt([0.34, 1.32, 0.02]);
    palm.add(
      obj([
        tb(
          [
            [0, -0.1, 0],
            [0.1, 0.4, 0],
            [0.24, 0.9, 0.01],
            [0.34, 1.32, 0.02],
          ],
          [0.12, 0.085, 0.07, 0.06],
          '#8a6242',
          '#c99a6a',
          12,
          20,
        ),
      ]),
      pl,
    );
    pl.add(
      obj([
        ...range(7).map((i) => {
          const a = (i / 7) * TAU,
            c = Math.cos(a),
            s = Math.sin(a);
          const G_ = tube(
            [
              [0, 0, 0],
              [0.32, 0.14, 0],
              [0.66, 0.02, 0],
              [0.88, -0.26, 0],
            ],
            [0.05, 0.16, 0.13, 0.015],
            12,
            16,
          );
          G_.scale(1, 0.45, 1).rotateY(-a);
          return part(G_, { c: '#3f8f45', t: '#a4dc66' });
        }),
        bl(0.09, '#8a5a34', [0.09, -0.08, 0.06]),
        bl(0.09, '#7a4e2c', [-0.07, -0.09, 0.07]),
      ]),
    );
    top.add(
      obj([
        // はたけ
        part(box(0.82, 0.12, 0.56), { c: '#7a5236', t: '#9a6c48', p: [0.5, 1.4, 0.42], r: [0.12, 0.35, -0.2] }),
        ...range(6).map((i) => {
          const x = 0.5 + ((i % 3) - 1) * 0.25,
            z = 0.42 + ((i / 3) | 0 ? 0.13 : -0.13) - ((i % 3) - 1) * 0.09;
          return bl(0.075, '#4f9a44', [x, 1.5 - (x - 0.5) * 0.2, z], [1, 1.1, 1], '#a8e070');
        }),
        // さんばし
        ...range(5).map((i) =>
          part(box(0.5, 0.05, 0.15), { c: '#b98a5a', t: '#d9ad7a', p: [-0.55, 1.02 - i * 0.035, 1.35 + i * 0.18] }),
        ),
        ...LR((s) => [part(cyl(0.035, 0.035, 0.5, 10), { c: '#8a6242', p: [-0.55 + s * 0.24, 0.85, 2.08] })]),
        // はた
        part(cyl(0.022, 0.022, 0.95, 8), { c: '#8a6242', p: [0.1, 1.95, -0.9] }),
      ]),
      hut,
      palm,
    );
    const flag = obj([
      part(
        flat(
          [
            [0, 0],
            [0.46, 0.13],
            [0, 0.28],
          ],
          0.02,
          { b: 0.008 },
        ),
        { c: '#ff7f9a', t: '#ffb3c4' },
      ),
    ]);
    flag.position.set(0.12, 2.12, -0.91);
    top.add(flag);
    const head = grpAt([0, 0.62, 2.35]),
      lidY = 0.45;
    head.add(
      obj([
        tb(
          [
            [0, -0.32, -0.5],
            [0, -0.08, 0.0],
            [0, 0.22, 0.38],
          ],
          [0.44, 0.38, 0.36],
          S1,
          S2,
          20,
          20,
        ),
        bb(HD, S1, S2, { k: 0.12, a: 72 }),
        ...eyesAt(0.32, 0.5, fz, 0.125, '#2f2a24'),
        // ねむたそうな まぶた
        ...LR((s) => [
          part(new T.SphereGeometry(0.165, 22, 14, 0, TAU, 0, 1.2), {
            c: S1,
            t: S2,
            p: [s * 0.32, 0.51, fz(0.32, 0.5) - 0.06],
            r: [0.05, s * 0.2, -s * 0.32],
          }),
        ]),
        ...cheeks(0.42, 0.28, fz, 0.1, '#f0957a'),
        line(
          [
            [-0.22, 0.2],
            [0, 0.12],
            [0.22, 0.2],
          ],
          fz,
          0.02,
          '#3f5a44',
        ),
        ...LR((s) => [bl(0.026, '#3f5a44', [s * 0.07, 0.36, fz(s * 0.07, 0.36)])]),
      ]),
    );
    // まゆげと ひげ
    const hair = matV({ r: 1 }),
      brow = LR((s) => {
        const q = grpAt([s * 0.22, 0.74, fz(0.22, 0.74) + 0.0]);
        q.add(
          obj(
            [
              bb(
                [
                  [0, 0, 0, 0.1],
                  [s * 0.15, -0.02, -0.02, 0.1],
                  [s * 0.3, -0.1, -0.06, 0.085],
                  [s * 0.38, -0.22, -0.08, 0.06],
                ],
                '#e4e6ea',
                '#ffffff',
                { k: 0.05, c: [s * 0.16, -0.04, -0.02] },
              ),
            ],
            hair,
          ),
        );
        return [q];
      }),
      beard = grpAt([0, -0.02, fz(0, 0.05) - 0.02]);
    beard.add(
      obj(
        [
          bb(
            [
              [0, -0.1, -0.04, 0.2],
              [0.24, -0.06, -0.12, 0.17],
              [-0.24, -0.06, -0.12, 0.17],
              [0.15, -0.3, -0.03, 0.16],
              [-0.15, -0.3, -0.03, 0.16],
              [0, -0.42, 0.02, 0.17],
              [0.03, -0.64, 0.07, 0.11],
              [0, -0.78, 0.13, 0.05],
            ],
            '#d5d9e2',
            '#ffffff',
            { k: 0.045, c: [0, -0.28, -0.02], a: 80 },
          ),
          // 口ひげ
          ...LR((s) => [
            tb(
              [
                [0, 0.12, 0.09],
                [s * 0.16, 0.13, 0.08],
                [s * 0.34, 0.03, -0.02],
                [s * 0.46, 0.08, -0.12],
              ],
              [0.05, 0.085, 0.06, 0.01],
              '#e6e9f0',
              '#ffffff',
              12,
              18,
            ),
          ]),
        ],
        hair,
      ),
    );
    head.add(...brow, beard);
    // ひれ
    const FL = [
      [1.75, 0.22, 1.35, 1],
      [-1.75, 0.22, 1.35, 1],
      [1.6, 0.18, -1.55, 0.68],
      [-1.6, 0.18, -1.55, 0.68],
    ].map(([x, y, z, k]) => {
      const s = Math.sign(x),
        q = grpAt([x, y, z]),
        G_ = tube(
          [
            [0, 0, 0],
            [s * 0.55, 0.02, 0.05],
            [s * 1.15, -0.04, -0.22],
            [s * 1.6, -0.1, -0.72],
          ].map((p) => p.map((v) => v * k)),
          [0.3 * k, 0.4 * k, 0.32 * k, 0.06 * k],
          16,
          22,
        );
      G_.scale(1, 0.42, 1);
      q.add(obj([part(G_, { c: S1, t: S2 })]));
      return q;
    });
    turtle.add(body, isle, top, head, ...FL);
    turtle.scale.setScalar(1.7);
    g.add(turtle);
    return {
      g,
      d: 16,
      y: 1.9,
      seat: [2.98, 0.1],
      beside: [0.9, 1.6, 2.38], // 島の上に 立つ
      water: 1,
      big: 1,
      anim(t) {
        turtle.position.y = 0.05 + Math.sin(t * 0.9) * 0.1;
        turtle.rotation.set(Math.sin(t * 0.7) * 0.02, 0, Math.sin(t * 0.55) * 0.025);
        head.rotation.set(Math.sin(t * 0.7) * 0.07, Math.sin(t * 0.4) * 0.16, 0);
        beard.rotation.x = Math.sin(t * 1.2) * 0.1;
        brow.forEach((b, i) => (b.rotation.z = (i ? 1 : -1) * Math.sin(t * 0.8) * 0.08));
        FL.forEach((f, i) => {
          const s = i % 2 ? -1 : 1;
          f.rotation.set(
            0,
            s * Math.sin(t * 1.3 + (i > 1 ? 1.4 : 0)) * 0.3,
            -s * (0.05 + Math.sin(t * 1.3 + 1 + (i > 1 ? 1.4 : 0)) * 0.22),
          );
        });
        pl.rotation.set(Math.sin(t * 1.3) * 0.05, 0, Math.sin(t * 1.1) * 0.06);
        flag.rotation.y = Math.sin(t * 2.4) * 0.35;
      },
    };
  }

  return { mkRai, mkClara, mkMokumo, mkMira, mkErumu, mkKanade, mkOjiji, bb, tb, bl, obj, matV, boltG, grpAt, flat };
}
