// みなもの都の サンゴ礁
const REEF = [
  '#ff3f7f',
  '#ff7a2e',
  '#ffc61f',
  '#ff5fc0',
  '#a45cff',
  '#4f97ff',
  '#16c7d9',
  '#2fd39a',
  '#a6e02e',
  '#ff4a4a',
  '#ff9fc4',
  '#fff0d2',
];
let reefG,
  reefFish,
  reefT = 0;
const reefSets = [];
const W1 = '#ffffff';
// 形は白で作り、色は1つずつ付ける。c 根もと → t 先
const rc = (o) => ({ c: '#77707f', t: W1, ...o });
// D(近くの細かさ, 遠くの細かさ)
let reefLo = false;
const D = (a, b) => (reefLo ? b : a),
  range = (n) => Array.from({ length: n }, (_, i) => i),
  lean = (a, q) => [Math.sin(a) * q, 0, -Math.cos(a) * q],
  REEFGEO = {
    // えだサンゴ
    branch: () =>
      range(D(7, 6)).flatMap((i) => {
        const a = i * 0.9,
          q = i ? 0.42 : 0,
          e = [Math.cos(a) * q, 0.62 + (i % 3) * 0.13, Math.sin(a) * q],
          l = hyp(q, e[1]);
        return [
          part(cyl(0.05, 0.085, l * D(1, 1.35), D(6, 3)).translate(0, (l * D(1, 1.35)) / 2, 0), rc({ r: lean(a, q * 0.95) })),
          ...(reefLo ? [] : [-1, 1]).map((s) =>
            part(new T.CapsuleGeometry(0.045, 0.26, 1, 5).translate(0, 0.16, 0), {
              c: '#d5d5dd',
              t: W1,
              p: [e[0] * 0.86, e[1] * 0.82, e[2] * 0.86],
              r: [Math.sin(a) * 0.4 + s * 0.35, 0, -Math.cos(a) * 0.4 + s * 0.5],
            }),
          ),
        ];
      }),
    // うちわサンゴ
    fan: () => {
      const L = [part(cyl(0.05, 0.08, 0.3, D(6, 3)), rc({ p: [0, 0.12, 0] }))],
        net = { c: '#9a9aa8', t: '#d0d0da', p: [0, 0.2, 0] },
        fan = () => new T.CircleGeometry(1.06, D(16, 6), Math.PI / 2 - 1.1, 2.2);
      if (!reefLo) {
        for (let i = -4; i <= 4; i++) {
          const l = 1.12 - Math.abs(i) * 0.07;
          L.push(
            part(cyl(0.018, 0.035, l, 4).translate(0, l / 2, 0), { c: '#b5b5c0', t: W1, p: [0, 0.2, 0], r: [0, 0, -i * 0.27] }),
          );
        }
        for (const r of [0.42, 0.66, 0.9, 1.08])
          L.push(part(tor(r, 0.018, 3, 12, 2.16).rotateZ(Math.PI / 2 - 1.08), { c: '#d8d8e0', t: W1, p: [0, 0.2, 0] }));
      }
      L.push(part(fan(), net), part(fan().rotateY(Math.PI), net));
      return L;
    },
    // のうサンゴ
    brain: () => [
      part(sph(0.55, D(14, 8), D(8, 5)), rc({ p: [0, 0.2, 0], s: [1, 0.78, 1] })),
      ...(reefLo ? [] : range(4)).map((i) =>
        part(tor(0.545, 0.035, 4, 16, Math.PI), { c: '#c5c5d0', t: W1, p: [0, 0.2, 0], r: [0, i * 0.785, 0], s: [1, 0.79, 1] }),
      ),
    ],
    // つつカイメン
    tube: () =>
      [
        [0, 0, 0.95, 0.17],
        [0.28, 0.08, 0.68, 0.14],
        [-0.24, 0.13, 0.76, 0.14],
        [0.05, -0.27, 0.55, 0.13],
        [-0.13, 0.32, 0.42, 0.11],
      ].flatMap(([x, z, h, r]) => [
        part(cyl(r, r * 0.72, h, D(9, 5)), rc({ p: [x, h / 2, z] })),
        ...(reefLo ? [] : [part(tor(r * 0.9, r * 0.27, 4, 10), { c: W1, p: [x, h, z], r: [Math.PI / 2, 0, 0] })]),
        part(new T.CircleGeometry(r * 0.78, D(9, 5)).rotateX(-Math.PI / 2), { c: '#55485f', p: [x, h + 0.02, z] }),
      ]),
    // テーブルサンゴ
    table: () => [
      part(cyl(0.12, 0.2, 0.6, D(7, 4)), rc({ p: [0, 0.3, 0] })),
      ...[
        [0, 0.6, 0, 0.72],
        [0.34, 0.42, 0.2, 0.42],
        [-0.3, 0.84, -0.12, 0.44],
      ].flatMap(([x, y, z, r]) => [
        part(cyl(r, r * 0.62, 0.11, D(14, 7)), rc({ p: [x, y, z] })),
        ...(reefLo ? [] : range(8)).map((i) =>
          part(sph(0.075, 5, 4), {
            c: '#e6e6ee',
            t: W1,
            p: [x + Math.cos(i * 2.4) * r * 0.3 * Math.sqrt(i), y + 0.07, z + Math.sin(i * 2.4) * r * 0.3 * Math.sqrt(i)],
          }),
        ),
      ]),
    ],
    // イソギンチャク
    anemone: () => [
      part(cyl(0.32, 0.26, 0.26, D(12, 6)), rc({ p: [0, 0.13, 0] })),
      ...range(D(19, 10)).map((i) => {
        const a = i * 2.4,
          q = Math.sqrt(i / D(19, 10)),
          g = reefLo ? cone(0.075, 0.5, 3) : new T.CapsuleGeometry(0.042, 0.4, 1, 5);
        return part(g.translate(0, 0.22, 0), {
          c: '#c8c8d4',
          t: W1,
          p: [Math.cos(a) * q * 0.27, 0.24, Math.sin(a) * q * 0.27],
          r: lean(a, q * 0.95),
        });
      }),
    ],
    // ヒトデと、まるいサンゴ
    star: () => [
      part(star(0.42, 0.12), { c: '#d8d8e0', t: W1, p: [0, 0.07, 0], r: [-Math.PI / 2, 0, 0] }),
      ...(reefLo ? [] : [part(sph(0.13, 6, 4), { c: W1, p: [0, 0.1, 0], s: [1, 0.6, 1] })]),
    ],
    bubble: () =>
      range(D(13, 7)).map((i) =>
        part(
          sph(D(0.15, 0.2) + (i % 3) * 0.035, D(7, 5), D(5, 3)),
          rc({
            p: [
              Math.cos(i * 2.4) * 0.1 * Math.sqrt(i * D(1, 1.8)),
              0.28 - i * D(0.014, 0.025),
              Math.sin(i * 2.4) * 0.1 * Math.sqrt(i * D(1, 1.8)),
            ],
          }),
        ),
      ),
  };
// [種類, x, z, 大きさ, 向き, 色, 高さのずれ]
function reefPlan() {
  const r = rng(4242),
    L = [],
    ks = Object.keys(REEFGEO),
    keep = [...Qs.lamps.pts(), ...Qs.bigpearl.pts()]
      .map((p) => [p[0], p[2], 4])
      .concat(
        chests.map((c) => [c.x, c.z, 4]),
        ways.map((w) => [w.x, w.z, 4]),
        Object.values(npcs).map((n) => [n.g.position.x, n.g.position.z, 4]),
        [[BABY.awa[3], BABY.awa[4], 4]],
        // 貝の家
        [
          [0.5, 34, 1.5],
          [1.7, 38, 1.2],
          [2.9, 33, 1.7],
          [4.2, 36, 1.3],
          [5.4, 35, 1.5],
        ].map(([a, d, k]) => [CITY.x + Math.cos(a) * d, CITY.z + Math.sin(a) * d, 4.5 * k]),
      ),
    free = (x, z, m = 0) => keep.every(([a, b, d]) => hyp(a - x, b - z) > d + m),
    put = (k, x, z, s, c, dy = 0) => free(x, z, s > 2.4 ? s * 0.7 : 0) && L.push([k, x, z, s, r() * TAU, c, dy]),
    at = (a, d) => [CITY.x + Math.cos(a) * d, CITY.z + Math.sin(a) * d],
    pick = (n) => REEF[((n % REEF.length) + REEF.length) % REEF.length];
  // 広場をかこむ花だん。4か所は通り道にあける
  for (let i = 0; i < 170; i++) {
    const a = (i / 170) * TAU;
    if (Math.abs(((((a + 0.35) % (TAU / 4)) + TAU / 4) % (TAU / 4)) - TAU / 8) > TAU / 8 - 0.13) continue;
    const [x, z] = at(a, 24.5 + r() * 3.4);
    put(ks[(i * 5) % ks.length], x, z, 0.9 + r() * 0.8, pick(i + ((r() * 3) | 0)));
  }
  // サンゴの丘: となりどうしの色をそろえて、かたまりごとに変える
  for (let i = 0; i < 100; i++) {
    const a = i * 2.39996,
      d = 38 + Math.sqrt(i / 100) * 92,
      [cx, cz] = at(a, d),
      n = 15 + ((r() * 7) | 0),
      h = i * 5;
    for (let j = 0; j < n; j++) {
      const q = Math.sqrt(j / n) * 7.5,
        w = j * 2.4,
        k = ks[(i + j * 3) % ks.length];
      put(
        k,
        cx + Math.cos(w) * q,
        cz + Math.sin(w) * q,
        (j ? 1.1 + r() * 1.5 : 2.6 + r() * 1.2) * (k == 'star' ? 0.7 : 1),
        pick(h + (j % 4) * 3),
      );
    }
  }
  // 見上げるほど大きなサンゴ
  for (let i = 0; i < 16; i++) {
    const [x, z] = at(i * 0.3927 + 0.2, 47 + (i % 4) * 13);
    put(['branch', 'fan', 'table', 'tube'][i % 4], x, z, 5 + (i % 3) * 1.2, pick(i * 5 + 1));
  }
  return L;
}
function buildReef() {
  reefG = new T.Group();
  scene.add(reefG);
  const mat = (d) => {
      const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: d ? T.DoubleSide : T.FrontSide });
      // 夜は ほんのり光る
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uNt = U.night;
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uNt;')
          .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor*vColor*(.05+.4*uNt);');
      };
      return m;
    },
    c = new T.Color(),
    q = new T.Quaternion(),
    A = reefPlan(),
    m = mat();
  for (const k in REEFGEO) {
    const L = A.filter((a) => a[0] == k).map(([, x, z, s, a, col]) => {
        const y = height(x, z);
        if (s > 4.5 && k != 'fan') addCollider(x, z, k == 'table' ? 0.9 : 1.1, y + s, -1e9);
        return {
          x,
          z,
          s,
          m: new T.Matrix4().compose(V3(x, y - 0.06 * s, z), q.setFromAxisAngle(V3(0, 1, 0), a), V3(s, s, s)),
          c: new T.Color(col),
        };
      }),
      im = [false, true].map((lo) => {
        reefLo = lo;
        const i = new T.InstancedMesh(merge(REEFGEO[k]()), m, L.length);
        i.setColorAt(0, c);
        i.frustumCulled = false;
        i.receiveShadow = !lo;
        i.count = 0;
        reefG.add(i);
        return i;
      });
    reefSets.push([L, im]);
  }
  // サンゴのアーチ
  const arch = [];
  for (const [i, a] of [0.44, 2.01, 3.58, 5.15].entries()) {
    const X = CITY.x + Math.cos(a) * 29,
      Z = CITY.z + Math.sin(a) * 29,
      y = height(X, Z),
      L = [];
    for (let j = 0; j <= 16; j++) {
      const w = (j / 16) * Math.PI,
        o = { c: REEF[(i * 3 + j) % 10], t: REEF[(i * 3 + j) % 10], k: 1.05 };
      L.push(
        part(sph(0.62 + (j % 3) * 0.12, 10, 7), { ...o, p: [Math.cos(w) * 3.7, Math.sin(w) * 5 - 0.1, (j % 2) * 0.24 - 0.12] }),
      );
      if (j % 2)
        L.push(
          part(new T.CapsuleGeometry(0.1, 0.75, 2, 6).translate(0, 0.4, 0), {
            c: REEF[(i * 3 + j + 4) % 10],
            t: '#fff3da',
            p: [Math.cos(w) * 4.2, Math.sin(w) * 5.5, 0],
            r: [0.25 * (j % 3) - 0.25, 0, w - Math.PI / 2],
          }),
        );
    }
    arch.push(
      merge(L)
        .rotateY(-a + Math.PI / 2)
        .translate(X, y, Z),
    );
    for (const s of [-1, 1]) addCollider(X - Math.sin(a) * 3.7 * s, Z + Math.cos(a) * 3.7 * s, 0.7, y + 2.5, -1e9);
  }
  const am = new T.Mesh(merge(arch), mat());
  am.castShadow = am.receiveShadow = true;
  reefG.add(am);
  // 小魚のむれ
  const fg = merge([
    part(sph(0.2, 10, 7), { c: '#dcdce4', t: W1, s: [0.5, 0.85, 1.35] }),
    part(cone(0.16, 0.24, 5), { c: W1, p: [0, 0, -0.34], r: [Math.PI / 2, 0, 0], s: [0.3, 1, 1] }),
    ...LR((s) => part(sph(0.035, 6, 5), { c: '#1f1a2b', p: [s * 0.085, 0.04, 0.16] })),
    part(sph(0.205, 10, 7), { c: '#ffffff', k: 1.3, s: [0.5, 0.8, 0.24], p: [0, 0, 0.05] }),
  ]);
  reefFish = new T.InstancedMesh(fg, mat(), 84);
  reefFish.frustumCulled = false;
  for (let i = 0; i < 84; i++) reefFish.setColorAt(i, c.set(REEF[(((i / 12) | 0) * 5) % 10]));
  reefG.add(reefFish);
}
const _rm = new T.Matrix4(),
  _rv = V3(),
  _rs = V3(),
  _rq = new T.Quaternion(),
  _re = new T.Euler();
function stepReef(dt, t) {
  const on = cam.position.y < 2 && hyp(cam.position.x - CITY.x, cam.position.z - CITY.z) < 260;
  reefG.visible = on;
  if (!on) return;
  // 近くは細かい形、遠くは軽い形にする。うしろにあるものは描かない
  if ((reefT -= dt) < 0) {
    reefT = 0.12;
    const cx = cam.position.x,
      cz = cam.position.z,
      near = ql == QL.high ? 32 : ql == QL.low ? 13 : 22,
      far = ql == QL.high ? 140 : ql == QL.low ? 75 : 110;
    cam.getWorldDirection(_rv);
    for (const [L, im] of reefSets) {
      const n = [0, 0];
      for (const o of L) {
        const dx = o.x - cx,
          dz = o.z - cz,
          d = hyp(dx, dz) - o.s * 2;
        if (d > far || (d > 10 && Math.abs(_rv.y) < 0.6 && dx * _rv.x + dz * _rv.z < d * 0.1)) continue;
        const w = d < near ? 0 : 1;
        im[w].setMatrixAt(n[w], o.m);
        im[w].setColorAt(n[w]++, o.c);
      }
      im.forEach((v, w) => {
        v.count = n[w];
        v.instanceMatrix.needsUpdate = v.instanceColor.needsUpdate = true;
      });
    }
  }
  for (let i = 0; i < 84; i++) {
    const g = (i / 12) | 0, // むれ
      n = i % 12,
      R = 16 + g * 7,
      s = (0.16 - g * 0.012) * (g % 2 ? -1 : 1),
      a = t * s + g * 1.3 - n * 0.045 * Math.sign(s) + Math.sin(n * 7) * 0.05,
      y = -40 + 4.5 + (g % 3) * 2.6 + Math.sin(t * 0.7 + g) * 1.2 + Math.sin(n * 5 + t * 1.5) * 0.7;
    _re.set(0, -a + (s > 0 ? 0 : Math.PI) + Math.sin(t * 9 + i) * 0.16, 0);
    _rm.compose(
      _rv.set(CITY.x + Math.cos(a) * (R + Math.sin(n * 3) * 1.5), y, CITY.z + Math.sin(a) * (R + Math.sin(n * 3) * 1.5)),
      _rq.setFromEuler(_re),
      _rs.setScalar(1.25 + (n % 3) * 0.2),
    );
    reefFish.setMatrixAt(i, _rm);
  }

  reefFish.instanceMatrix.needsUpdate = true;
  if (Math.random() < dt * 5) {
    // サンゴから のぼる泡
    const a = Math.random() * TAU,
      d = 6 + Math.random() * 16,
      x = P.pos.x + Math.cos(a) * d,
      z = P.pos.z + Math.sin(a) * d;
    puff(V3(x, height(x, z) + 0.8, z), 3, ['#dffbff', '#ffffff'], { s: 0.3, vy: 2.6, g: -0.5, sz: 0.16, l: 2.4 });
  }
}
