'use strict';
// ひかりの みやこの 大都市: 超高層ビル、高速モノレール、空とぶ車、ここだけの施設
const MONR = 62,
  HCAR = [26, 94], // エアカーのりば
  HZG = [-44, -76], // 無重力ドーム
  HPRN = [36, -14], // なんでもプリンター
  ZGR = 13.5,
  DECK = 39.1; // 空の塔の 展望台
const KEEP7 = [
  [...HPLZ, 27],
  [...HLAND, 15],
  [...HLH, 25],
  [...HMUS, 21],
  [...HSEED, 17],
  [...HPOND, 31],
  [...HTOW, 9],
  [...HCAR, 8],
  [...HZG, ZGR + 2],
  [...HPRN, 7],
];
const TW7 = []; // [x, z, 太さ, 高さ]
const band = (r, h, y, c, n = 20, r2 = r) => litP(new T.CylinderGeometry(r2, r, h, n, 1, true), { c, p: [0, y, 0] });
const GLASS = [
  ['#24346e', '#86aef8'],
  ['#2c2a66', '#a89cf4'],
  ['#1f4468', '#84d8ec'],
  ['#3a2c5e', '#e09ce4'],
  ['#28406a', '#b8ccf4'],
];
// 超高層ビル。i で形、h は高さ
function skyP(h, r, c, i) {
  const [a, b] = GLASS[i % 5],
    k = i % 7,
    L = [],
    win = (w, d, y0, y1, n, ry = 0) => {
      // 四角いビルの まど。よこ1列ずつ
      for (let y = y0; y < y1; y += 1.7) {
        const q = Math.floor(y * 7.3 + i * 3);
        for (const [x, z, t] of [
          [0, d / 2 + 0.04, 0],
          [0, -d / 2 - 0.04, 0],
          [w / 2 + 0.04, 0, 1],
          [-w / 2 - 0.04, 0, 1],
        ]) {
          const l = (t ? d : w) * (0.35 + ((q * 0.37 + t * 0.3) % 1) * 0.5),
            o = ((q * 0.61 + x) % 1) * ((t ? d : w) - l) * 0.45;
          L.push(
            litP(box(t ? 0.05 : l, 0.55, t ? l : 0.05), {
              c: q % 5 == 0 ? c : q % 3 ? '#ffe2a0' : '#d8f0ff',
              p: [x + (t ? 0 : o), y, z + (t ? o : 0)],
            }).rotateY(ry),
          );
        }
      }
    };
  if (k == 0 || k == 4) {
    // 段々の 角ビル
    const w = r * 1.62,
      s = k ? [1, 0.82, 0.6] : [1, 0.72];
    let y = 0;
    s.forEach((q, j) => {
      const e = h * (k ? [0.5, 0.3, 0.2] : [0.68, 0.32])[j];
      L.push(part(box(w * q, e, w * q), { c: a, t: b, p: [0, y + e / 2, 0] }));
      L.push(litP(box(w * q + 0.14, 0.22, w * q + 0.14), { c, p: [0, y + e, 0] }));
      win(w * q, w * q, y + 1.4, y + e - 0.8);
      y += e;
    });
    L.push(
      part(cyl(0.05, 0.16, h * 0.16, 6), { c: '#c8d8ff', p: [0, h * 1.08, 0] }),
      litP(sph(0.24, 8, 6), { c: '#ff6a8a', p: [0, h * 1.16, 0] }),
    );
  } else if (k == 1 || k == 5) {
    // まるい ガラスの塔
    L.push(part(cyl(r * 0.6, r, h, 20), { c: a, t: b, p: [0, h / 2, 0] }));
    for (let y = 1.6; y < h - 1; y += k == 1 ? 2.3 : 3.4)
      L.push(band(lerp(r, r * 0.6, y / h) + 0.05, k == 1 ? 0.3 : 0.95, y, (y * 3) % 5 < 2 ? c : k == 1 ? '#ffe2a0' : '#bfe4ff'));
    L.push(part(new T.SphereGeometry(r * 0.6, 18, 8, 0, TAU, 0, 1.57), { c: '#8fe0ff', t: '#ffffff', p: [0, h, 0] }));
    if (k == 5) L.push(litP(tor(r * 1.2, 0.13, 5, 28), { c, p: [0, h * 0.86, 0], r: [Math.PI / 2, 0.16, 0] }));
  } else if (k == 2) {
    // ねじれビル
    const n = Math.ceil(h / 2.2),
      w = r * 1.5;
    range(n).forEach((q) => {
      const s = 1 - (q / n) * 0.35,
        y = (q + 0.5) * 2.2;
      L.push(
        part(box(w * s, 1.62, w * s), { c: a, t: b, p: [0, y, 0], r: [0, q * 0.11, 0] }),
        litP(box(w * s * 0.97, 0.58, w * s * 0.97), { c: q % 4 ? '#ffe2a0' : c, p: [0, y + 1.1, 0], r: [0, q * 0.11 + 0.05, 0] }),
      );
    });
  } else if (k == 3) {
    // ふたごビルと 空中ろうか
    const w = r * 0.72;
    LR((s) => {
      const e = h * (s > 0 ? 1 : 0.86),
        m = L.length;
      L.push(
        part(box(w, e, w * 1.7), { c: a, t: b, p: [0, e / 2, 0] }),
        litP(box(w + 0.12, 0.2, w * 1.7 + 0.12), { c, p: [0, e, 0] }),
      );
      win(w, w * 1.7, 1.5, e - 0.8);
      for (let j = m; j < L.length; j++) L[j].translate(s * r * 0.6, 0, 0);
      return [];
    });
    for (const q of [0.36, 0.7])
      L.push(
        part(box(r * 0.8, 0.9, 1), { c: '#8fdcf8', t: '#ffffff', p: [0, h * q, 0] }),
        litP(box(r * 0.8, 0.12, 1.1), { c, p: [0, h * q - 0.5, 0] }),
      );
  } else {
    // 針のような塔と、円ばん
    L.push(part(cyl(r * 0.16, r * 0.42, h * 1.1, 12), { c: a, t: b, p: [0, h * 0.55, 0] }));
    for (const [q, w] of [
      [0.42, 1],
      [0.62, 0.8],
      [0.8, 0.62],
    ])
      L.push(
        part(cyl(r * w, r * w * 0.55, 1.5, 22), { c: b, t: '#ffffff', p: [0, h * q, 0] }),
        band(r * w + 0.04, 0.3, h * q + 0.3, c, 22),
        band(r * w * 0.8 + 0.1, 0.4, h * q - 0.35, '#ffe2a0', 22, r * w * 0.92 + 0.1),
      );
    L.push(litP(cone(0.15, h * 0.14, 6), { c, p: [0, h * 1.17, 0] }));
  }
  return L;
}
// ホログラムの かんばん
const signP = (c, i) => [
  litP(box(0.1, 5.2, 1.9), { c, p: [0, 0, 0] }),
  part(box(0.16, 4.8, 1.55), { c: '#141a44', p: [0, 0, 0] }),
  ...range(4)
    .map((q) =>
      LR((s) =>
        litP((q + i) % 3 == 0 ? sph(0.42, 10, 7) : (q + i) % 3 == 1 ? star(0.5, 0.22) : box(0.75, 0.75, 0.1), {
          c: NEON[(q + i) % 5],
          p: [s * 0.13, 1.7 - q * 1.14, 0],
          r: [0, Math.PI / 2, 0],
          s: (q + i) % 3 ? 1 : [1, 1, 0.2],
        }),
      ),
    )
    .flat(),
];
const monoH = (a) => 17.5 + 5 * Math.sin(a * 3 + 0.6),
  monoP = (a) => V3(Math.cos(a) * MONR, monoH(a), Math.sin(a) * MONR);
const MST = [
  [0.12, 'ひがし駅'],
  [Math.PI / 2 - 0.13, 'ひろば南駅'],
  [Math.PI + 0.1, '博物館前駅'],
  [Math.PI * 1.5 + 0.14, '灯台駅'],
];
let mono7 = null,
  deck7 = null;
function dressMirai({ g, col, y, put }) {
  const r = rng(40404),
    keep = KEEP7.map((q) => [...q]);
  TW7.length = 0;
  for (const [a] of MST) keep.push([Math.cos(a) * MONR, Math.sin(a) * MONR, 4.5]);
  let n = 0;
  // 外がわほど高い、すき間のない ビル街
  for (let q = 0; n < 132 && q < 26000; q++) {
    const a = r() * TAU,
      d = 30 + Math.sqrt(r()) * 101,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d,
      R = (q < 6000 ? 3.1 : 2.2) + r() * 1.5;
    if (Math.abs(x) < 6.2 + R || Math.abs(d - MONR) < 2.6 + R || (d < 102 && Math.abs(d - 92) < 1.6 + R) || d > 133 - R) continue;
    if (Math.abs(z - 14) < 3.4 + R && Math.abs(x) < 126) continue; // 東西の大通り
    if (keep.some(([cx, cz, w, b]) => hyp(x - cx, z - cz) < w + R + (b ? 0.9 : 0))) continue;
    keep.push([x, z, R, 1]);
    const h = (d < 55 ? 16 + r() * 16 : d < 88 ? 26 + r() * 26 : 38 + r() * 44) * (0.8 + R * 0.06);
    put(
      ((Math.floor(((a + 0.3) / TAU) * 5) % 5) + 5) % 5,
      skyP(h, R, NEON[(n * 3) % 5], n),
      x,
      z,
      (r() * 4) | 0 ? Math.atan2(x, z) : r() * TAU,
    );
    if (n % 4 == 0)
      put(n % 5, signP(NEON[n % 5], n), x - (x / d) * (R + 0.7), z - (z / d) * (R + 0.7), Math.atan2(x, z), 1, 6 + (n % 3) * 3);
    col(x, z, R * 0.98);
    TW7.push([x, z, R * 1.12, h * 1.1 + 5]);
    n++;
  }
  // 街路樹と、光の柱
  range(26).forEach((i) =>
    LR((s) => {
      const z = 98 - i * 7.2;
      if (hyp(s * 5.4, z - HPLZ[1]) > 26 && z > -72 && Math.abs(z - 14) > 5)
        put(
          i % 5,
          i % 2
            ? holoTreeP(NEON[i % 5]).map((q) => q.scale(0.72, 0.72, 0.72))
            : [
                part(cyl(0.1, 0.14, 2.6, 8), { c: '#6a7ac0', p: [0, 1.3, 0] }),
                litP(sph(0.3, 12, 8), { c: NEON[(i + 1) % 5], t: '#ffffff', p: [0, 2.8, 0] }),
              ],
          s * 5.2,
          z,
        );
      return [];
    }),
  );
  // モノレールの 線路と 柱
  const cv = new T.CatmullRomCurve3(
      range(72).map((i) => monoP((i / 72) * TAU)),
      true,
    ),
    tube = (rad, c, dy, dr, lit) => {
      const c2 = new T.CatmullRomCurve3(
        range(72).map((i) =>
          monoP((i / 72) * TAU)
            .multiply(V3(1 + dr / MONR, 1, 1 + dr / MONR))
            .add(V3(0, dy, 0)),
        ),
        true,
      );
      return (lit ? litP : part)(new T.TubeGeometry(c2, 200, rad, 6, true), { c, t: lit ? c : '#ffffff' });
    };
  put(
    4,
    [tube(0.55, '#7f90d0', -0.6, 0), tube(0.13, '#5fe8ff', -0.35, 0.62, 1), tube(0.13, '#ff8fd8', -0.35, -0.62, 1)],
    0,
    0,
    0,
    1,
    -y(0, 0),
  );
  range(24).forEach((i) => {
    const a = (i / 24) * TAU + 0.05,
      p = monoP(a);
    if (Math.abs(p.x) < 5 || KEEP7.some(([cx, cz, w], j) => j > 5 && hyp(p.x - cx, p.z - cz) < w)) return;
    const h = p.y - y(p.x, p.z);
    put(
      4,
      [part(cyl(0.3, 0.5, h, 10), { c: '#5a6ab0', t: '#b8c8f8', p: [0, h / 2 - 0.6, 0] }), band(0.46, 0.2, 1.4, '#5fe8ff', 12)],
      p.x,
      p.z,
    );
    col(p.x, p.z, 0.6);
  });
  // 駅: 光の エレベーターと 屋根
  MST.forEach(([a], i) => {
    const p = monoP(a),
      h = p.y - y(p.x, p.z);
    put(
      4,
      [
        part(cyl(3, 3.2, 0.35, 28), { c: '#6a7cc8', t: '#b8c8f8', p: [0, 0.1, 0] }),
        litP(tor(2.6, 0.1, 6, 36), { c: NEON[i], p: [0, 0.32, 0], r: [Math.PI / 2, 0, 0] }),
        part(cyl(4, 3, 0.4, 28), { c: '#6a7cc8', t: '#d8e4ff', p: [0, h - 1.5, 0] }),
        litP(tor(3.9, 0.12, 6, 40), { c: NEON[i], p: [0, h - 1.3, 0], r: [Math.PI / 2, 0, 0] }),
        ...range(3).map((q) =>
          part(cyl(0.12, 0.12, h + 3, 7), {
            c: '#c8d8ff',
            p: [Math.cos(q * 2.1 + 0.5) * 2.7, h / 2 + 1, Math.sin(q * 2.1 + 0.5) * 2.7],
          }),
        ),
        part(new T.SphereGeometry(4, 26, 6, 0, TAU, 0, 0.9), { c: '#7fd8f8', t: '#ffffff', p: [0, h + 0.4, 0], s: [1, 0.7, 1] }),
      ],
      p.x,
      p.z,
    );
  });
  // 列車: 先のとがった 5両。2本 走る
  const carG = (nose) =>
    merge([
      part(new T.CapsuleGeometry(1.05, 3.6, 6, 16).rotateX(Math.PI / 2), {
        c: '#dfe8ff',
        t: '#ffffff',
        p: [0, 1, 0],
        s: [1, 0.95, 1],
      }),
      ...LR((s) => part(box(0.06, 0.62, 3.9), { c: '#1c2a5a', t: '#5f8af0', p: [s * 1.03, 1.2, 0] })),
      ...LR((s) => part(box(0.08, 0.14, 4.4), { c: '#5fe8ff', k: 1.8, p: [s * 1.02, 0.62, 0] })),
      ...(nose
        ? [
            part(cone(1, 3, 18).rotateX(Math.PI / 2), { c: '#ffffff', p: [0, 0.95, 3.4], s: [1, 0.86, 1] }),
            ...LR((s) => part(sph(0.2, 10, 8), { c: '#fff6c0', k: 1.8, p: [s * 0.45, 0.8, 3.4] })),
          ]
        : []),
    ]);
  mono7 = [0, 1].map((j) =>
    range(5).map((i) => {
      const m = new T.Mesh(carG(!i), M_('#ffffff', { v: 1, r: 0.3, e: 0.16, ec: '#8fb0ff' }));
      m.castShadow = true;
      m.u = { o: j * Math.PI - i * 0.092 };
      g.add(m);
      return m;
    }),
  );
  // エアカーのりば
  put(
    4,
    [
      part(cyl(5, 5.4, 0.4, 32), { c: '#5a6cb8', t: '#a8bcf4', p: [0, 0.1, 0] }),
      litP(tor(4.2, 0.13, 6, 44), { c: '#ffd86a', p: [0, 0.34, 0], r: [Math.PI / 2, 0, 0] }),
      ...LR((s) => airP().map((q) => q.scale(1.1, 1.1, 1.1).translate(s * 2.1, 1.1, -0.6))),
      part(cyl(0.12, 0.14, 4, 8), { c: '#c8d8ff', p: [4, 2, 2.6] }),
      litP(star(0.75, 0.32), { c: '#ffd86a', p: [4, 4.4, 2.6] }),
    ],
    ...HCAR,
  );
  // 無重力ドーム
  put(
    3,
    [
      part(cyl(ZGR + 0.4, ZGR + 1, 0.45, 52), { c: '#4a3f8c', t: '#a89cf0', p: [0, 0.05, 0] }),
      ...[ZGR, 8, 3.5].map((w, i) =>
        litP(tor(w, 0.13, 6, 60), { c: ['#a8a0ff', '#ff8fd8', '#5fe8ff'][i], p: [0, 0.34, 0], r: [Math.PI / 2, 0, 0] }),
      ),
      ...LR((s) =>
        part(cyl(0.3, 0.4, 5, 12), {
          c: '#8a7ae0',
          t: '#e0d8ff',
          p: [
            Math.sin(0.6) * (ZGR + 0.3) * 1 + s * 1.7 * Math.cos(0.6),
            2.5,
            Math.cos(0.6) * (ZGR + 0.3) - s * 1.7 * Math.sin(0.6),
          ],
        }),
      ),
    ],
    ...HZG,
  );
  const dome = new T.Mesh(
    new T.SphereGeometry(ZGR + 0.2, 48, 24, 0, TAU, 0, 1.75),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { t: U.time },
      vertexShader:
        'varying vec3 n,v,q;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;q=position;gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'varying vec3 n,v,q;uniform float t;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);float h=step(.94,fract(q.y*.55-t*.25));gl_FragColor=vec4(mix(vec3(.6,.5,1.),vec3(.6,1.,1.),f),f*.6+h*.14+.05);}',
    }),
  );
  dome.position.set(HZG[0], y(...HZG) + 3, HZG[1]);
  g.add(dome);
  orb7.L = range(14).map((i) => {
    const m = new T.Mesh(sph(0.42, 16, 12), new T.MeshBasicMaterial({ color: NEON[i % 5], fog: false }));
    g.add(m);
    return { m, off: 0, a: i * 2.4, r: 2.5 + (i % 5) * 2, h: 3 + i * 0.95 };
  });
  // なんでもプリンター
  put(
    0,
    [
      part(cyl(4.6, 5, 0.4, 30), { c: '#5a6cb8', t: '#a8bcf4', p: [0, 0.1, 0] }),
      part(box(5.2, 3.6, 3), { c: '#2c3a7c', t: '#8fb0f8', p: [0, 2, -1.6] }),
      part(new T.CapsuleGeometry(0.9, 4.6, 6, 16).rotateZ(Math.PI / 2), { c: '#e8f0ff', t: '#ffffff', p: [0, 4, -1.6] }),
      litP(box(3.6, 1.5, 0.1), { c: '#5fe8ff', p: [0, 2.7, -0.06] }),
      part(box(3.3, 1.2, 0.12), { c: '#141a44', p: [0, 2.7, -0.02] }),
      litP(star(0.42, 0.18), { c: '#ffd86a', p: [0, 2.7, 0.08] }),
      part(cyl(1.5, 1.7, 0.7, 24), { c: '#4a5aa8', t: '#c8d8ff', p: [0, 0.6, 1.5] }),
      litP(tor(1.3, 0.1, 6, 32), { c: '#ff8fd8', p: [0, 0.98, 1.5], r: [Math.PI / 2, 0, 0] }),
      litP(tor(1.3, 0.06, 6, 32), { c: '#8affc0', p: [0, 2.5, 1.5], r: [Math.PI / 2, 0, 0] }),
    ],
    ...HPRN,
    Math.atan2(-HPRN[0], HPLZ[1] - HPRN[1]),
  );
  col(HPRN[0], HPRN[1], 2.4);
  // 空の塔の 展望台
  platforms.push({ x: DIM.star.x + HTOW[0], z: HTOW[1], y: 5 + DECK, r: 6.9 });
}
const airP = () => [
  part(sph(1, 24, 14), { c: '#ff6fa8', t: '#ffc0dc', p: [0, 0, 0], s: [0.95, 0.42, 1.85] }),
  part(sph(0.72, 20, 12), { c: '#3f8ae0', t: '#c8f4ff', p: [0, 0.33, -0.05], s: [0.92, 0.7, 1.15] }),
  ...LR((s) => [
    part(sph(0.4, 14, 9), { c: '#ffffff', p: [s * 0.98, -0.08, -0.55], s: [0.6, 0.35, 1.5] }),
    part(sph(0.17, 10, 8), { c: '#fff6c0', k: 1.8, p: [s * 0.45, 0.02, 1.62] }),
    part(cyl(0.2, 0.26, 0.5, 14), { c: '#5fe8ff', k: 1.6, p: [s * 0.98, -0.08, -1.35], r: [Math.PI / 2, 0, 0] }),
  ]),
  part(tor(0.8, 0.07, 6, 28), { c: '#5fe8ff', k: 1.6, p: [0, -0.36, 0], r: [Math.PI / 2, 0, 0], s: [1, 1.6, 1] }),
];
const orb7 = { L: [] };
const zeroG = () =>
  dimOf(P.pos.x) == 'star' && LIT7.v > 0.5 && !P.ride && hyp(P.pos.x - DIM.star.x - HZG[0], P.pos.z - HZG[1]) < ZGR - 0.3;

// ---- モノレールに のる ----
function rideMono(from) {
  mountOff(1);
  const A = MST[from][0],
    back = P.pos.clone();
  let a = A,
    t0 = 0,
    out = 0;
  P.ride = { from: back, tw: step };
  P.vel.set(0, 0, 0);
  document.body.classList.add('sky6');
  Snd.play('got');
  let press = 0;
  const tap = () => (press = 1);
  setTimeout(() => addEventListener('pointerdown', tap), 600);
  const X = DIM.star.x;
  G.sky6 = {
    cam(dt) {
      const b = a - 0.2,
        p = monoP(b),
        q = monoP(a + 0.24);
      cam.position.set(X + p.x * 1.045, p.y + 5.2, p.z * 1.045);
      cam.lookAt(X + q.x * 0.93, q.y + 1.2, q.z * 0.93);
    },
  };
  mono7[0].forEach((m) => (m.u.ride = 1));
  function step(dt, t) {
    t0 += dt;
    const nx = MST.map(([b], i) => [(((b - a) % TAU) + TAU) % TAU, i]).sort((p, q) => p[0] - q[0]),
      [d, i] = nx.find(([q]) => q > 0.03) || nx[0],
      sp = out ? Math.max(0.05, Math.min(0.6, d * 1.9)) : Math.min(0.66, 0.05 + t0 * 0.22);
    a += sp * dt;
    mono7[0].forEach((m, j) => (m.u.a = a - j * 0.092));
    const p = monoP(a),
      q = monoP(a + 0.02);
    P.pos.set(X + p.x, p.y + 1.62, p.z);
    P.yaw = Math.atan2(q.x - p.x, q.z - p.z);
    hero.g.position.copy(P.pos);
    hero.g.rotation.y = P.yaw;
    hero.animate(dt, { speed: 0, glide: sp > 0.3 });
    U.hero.value.copy(P.pos);
    if (petG) petG.visible = false;
    if (Math.random() < dt * 30)
      puff(
        V3(P.pos.x + (Math.random() - 0.5) * 6, P.pos.y + Math.random() * 3, P.pos.z + (Math.random() - 0.5) * 6),
        1,
        ['#8fe8ff', '#fff'],
        { s: 0.2, vy: 0, g: 0, l: 0.5, sz: 0.14 },
      );
    capt(
      out
        ? `つぎは ${MST[out - 1][1]}。まもなく つきます`
        : t0 < 5
          ? `ひかりモノレール、しゅっぱつ！　${touch ? '画面を タッチ' : 'クリックか Space'}で つぎの駅で おりる`
          : t0 < 9
            ? 'さいこう時速 300キロ！ みやこを ひとまわり 1ぷん たらず'
            : '',
    );
    if (!out && t0 > 1.2 && (press || In.jump > 0 || t0 > 60)) (out = i + 1), Snd.play('ui');
    press = 0;
    In.jump = 0;
    if (!out) return;
    const e = (((MST[out - 1][0] - a) % TAU) + TAU) % TAU;
    if (e > 0.03 && e < TAU - 0.1) return;
    const b = MST[out - 1][0],
      w = monoP(b);
    removeEventListener('pointerdown', tap);
    mono7[0].forEach((m) => (m.u.ride = 0));
    mono7.o = b - U.time.value * 0.62;
    G.sky6 = P.ride = null;
    document.body.classList.remove('sky6');
    capt('');
    const k = 1 - 3.6 / MONR;
    P.pos.copy(HS(w.x * k, w.z * k, 0.2));
    P.yaw = Math.atan2(-w.x, -w.z);
    Cam.yaw = P.yaw + Math.PI;
    petSnap();
    toast(`${MST[out - 1][1]}に ついた！`);
    Snd.play('pearl');
  }
}

// ---- エアカー ---- じぶんで 運転して、空の輪を くぐる
const RING7 = range(12).map((i) => {
  const a = Math.PI * 0.42 + i * 0.5236;
  return [Math.cos(a) * (i % 2 ? 54 : 76), 24 + Math.sin(i * 1.3) * 9 + (i % 3) * 4, Math.sin(a) * (i % 2 ? 54 : 76)];
});
function rideCar() {
  mountOff(1);
  closePanel();
  const X = DIM.star.x,
    m = new T.Mesh(merge(airP().map((q) => q.scale(1.5, 1.5, 1.5))), M_('#ffffff', { v: 1, r: 0.3, e: 0.14, ec: '#8fb0ff' })),
    rg_ = new T.Group(),
    p = HS(...HCAR, 3),
    RS = RING7.map(([x, y, z], i) => {
      const q = new T.Mesh(tor(4.4, 0.28, 8, 40), new T.MeshBasicMaterial({ color: NEON[i % 5], fog: false, transparent: true })),
        [nx, ny, nz] = RING7[(i + 1) % 12];
      q.position.set(X + x, y, z);
      q.lookAt(X + nx, ny, nz);
      rg_.add(q);
      return q;
    });
  scene.add(m, rg_);
  let yaw = Math.PI,
    pit = 0,
    sp = 0,
    n = 0,
    t0 = 0,
    ok = 0,
    bank = 0;
  P.ride = { from: P.pos.clone(), tw: step };
  P.vel.set(0, 0, 0);
  hero.g.visible = true;
  $('#track').hidden = true;
  document.body.classList.add('ride7'); // のっている間は メニューを ださない
  toast(`${touch ? 'スティック' : 'WASD'}で うんてん！ 光る輪を くぐろう。${touch ? 'ジャンプボタン' : 'Space'}で おりる`);
  G.sky6 = {
    cam(dt) {
      const d = VW < VH ? 13 : 10.5,
        c = V3(p.x - Math.sin(yaw) * d, p.y + 3.8 - pit * 3, p.z - Math.cos(yaw) * d);
      cam.position.lerp(c, t0 < 0.1 ? 1 : 1 - Math.exp(-dt * 7));
      cam.lookAt(p.x + Math.sin(yaw) * 8, p.y + 1 + pit * 7, p.z + Math.cos(yaw) * 8);
    },
  };
  function step(dt, t) {
    t0 += dt;
    const go = panel ? 0 : 1,
      ix = clamp((K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + In.x + GP[0].x, -1, 1) * go,
      iy = clamp((K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) + In.y + GP[0].y, -1, 1) * go;
    sp = lerp(sp, 27 * go, Math.min(1, dt * 1.4));
    yaw -= ix * 1.7 * dt;
    pit = lerp(pit, iy * 0.62, Math.min(1, dt * 3));
    bank = lerp(bank, ix * 0.55, Math.min(1, dt * 5));
    p.x += Math.sin(yaw) * Math.cos(pit) * sp * dt;
    p.z += Math.cos(yaw) * Math.cos(pit) * sp * dt;
    p.y = clamp(p.y + Math.sin(pit) * sp * dt, height(p.x, p.z) + 2.4, 92);
    const dx = p.x - X,
      d = hyp(dx, p.z);
    if (d > 126) (p.x = X + (dx / d) * 126), (p.z *= 126 / d), (yaw += dt * 1.6);
    for (const [x, z, R, h] of TW7) {
      const ex = p.x - X - x,
        ez = p.z - z,
        e = hyp(ex, ez) || 0.01;
      if (e < R + 1.7 && p.y < h) {
        p.x = X + x + (ex / e) * (R + 1.7);
        p.z = z + (ez / e) * (R + 1.7);
        sp *= 0.93;
        if (tick % 10 == 0) puff(p, 6, ['#fff', '#8fe8ff'], { s: 3, vy: 2 });
      }
    }
    m.position.copy(p);
    m.rotation.set(-pit, yaw, 0, 'YXZ');
    m.rotateZ(bank);
    P.pos.copy(p);
    P.yaw = yaw;
    hero.g.position.set(p.x, p.y + 0.52, p.z);
    hero.g.rotation.y = yaw;
    hero.animate(dt, { speed: 0 });
    U.hero.value.copy(p);
    if (petG) petG.visible = false;
    if (Math.random() < dt * 45)
      LR(
        (s) => (
          puff(
            V3(p.x - Math.sin(yaw) * 2.2 + Math.cos(yaw) * s * 1.4, p.y, p.z - Math.cos(yaw) * 2.2 - Math.sin(yaw) * s * 1.4),
            1,
            ['#5fe8ff', '#fff'],
            { s: 0.2, vy: 0, g: 0, l: 0.45, sz: 0.3 },
          ),
          []
        ),
      );
    RS.forEach((q, i) => {
      q.visible = i >= n && i < n + 4;
      q.material.opacity = i == n ? 1 : 0.35;
      q.scale.setScalar(i == n ? 1 + Math.sin(t * 6) * 0.06 : 0.85);
    });
    if (n < 12 && RS[n].position.distanceTo(p) < 5.6) {
      note_([523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568][n], 0, 0.7, 0.12);
      puff(p, 26, ['#ffe27a', '#fff', NEON[n % 5]], { s: 5, vy: 2 });
      n++;
      if (n == 12) {
        const first = !S.mini.aircar;
        ok = 1;
        S.mini.aircar = 1;
        getPearl(first ? 200 : 40);
        Snd.play('win');
        toast(`12この輪を ぜんぶ くぐった！ タイム ${t0.toFixed(1)}びょう${G.car7 && t0 > G.car7 ? '' : '（さいこう記録）'}`);
        G.car7 = Math.min(G.car7 || 1e9, t0);
        save(1);
      }
    }
    if (t0 > 1.2 && In.jump > 0) {
      In.jump = 0;
      G.sky6 = P.ride = null;
      scene.remove(m, rg_);
      document.body.classList.remove('ride7');
      $('#track').hidden = false;
      const q = HS(HCAR[0] - 6, HCAR[1] - 3, 0.2);
      P.pos.copy(q);
      petSnap();
      Snd.play('pearl');
      toast(ok ? 'たのしかった！ また のろう' : 'エアカーを おりたよ');
      hud();
    }
  }
}

// ---- 展望台へ ----
function liftTo(up) {
  const p = up ? HS(HTOW[0], HTOW[1] + 5.4).setY(5 + DECK + 0.1) : HS(HTOW[0], HTOW[1] + 7.4, 0.2);
  mountOff(1);
  Snd.play('bell');
  puff(P.pos, 40, ['#8fe8ff', '#fff', '#ff8fd8'], { s: 2, vy: up ? 9 : 3, g: 0 });
  fade(1);
  setTimeout(() => {
    P.pos.copy(p);
    P.vel.set(0, 0, 0);
    P.yaw = up ? Math.PI * 1.2 : 0;
    Cam.yaw = P.yaw + Math.PI;
    stepCam(0, 1);
    petSnap();
    if (P2.on) p2snap();
    fade(0);
    if (up) toast('空の塔の 展望台。みやこの 光が、ぜんぶ 見わたせる！');
  }, 450);
}

// ---- なんでもプリンター ---- もっている家具を、もうひとつ
const printCost = (k) => (FURN[k].cat == 'prize' || !FURN[k][1] ? 400 : Math.max(60, Math.round(FURN[k][1] * 0.8)));
MORE.print = (b) => {
  const has = (k) => S.homes.some((h) => k in h.own || h.items.some((i) => i.k == k)),
    L = Object.keys(FURN).filter(has);
  b.innerHTML = `<h2>なんでもプリンター</h2><p>もっている家具を、そっくり そのまま コピーします。宝箱や でんせつの ごほうびも、もうひとつ 作れます（おうちに 1つずつ）。</p><p><i class="pl"></i> <b>${S.pearls}</b></p>${L.length ? `<div class="grid">${L.map((k) => `<div class="it"><canvas data-u="${k}" width="160" height="160"></canvas><b>${esc(FURN[k][0])}</b><button class="mini buy" data-pr="${k}" ${S.pearls < printCost(k) ? 'disabled' : ''}><i class="pl"></i>${printCost(k)}</button></div>`).join('')}</div>` : '<p>まだ 家具を もっていないみたい。</p>'}`;
  thumbQ = [...b.querySelectorAll('[data-u]')];
  for (const e of b.querySelectorAll('[data-pr]'))
    e.onclick = () => {
      const k = e.dataset.pr;
      if (S.pearls < printCost(k)) return;
      S.pearls -= printCost(k);
      giveFurn(k);
      Snd.play('win');
      const p = HS(...HPRN, 2);
      puff(p, 50, ['#5fe8ff', '#ff8fd8', '#fff'], { s: 3, vy: 5 });
      toast(`ウィーン……「${FURN[k][0]}」が もうひとつ できた！`);
      hud();
      save(1);
      const y = $('#pb').scrollTop;
      drawPanel();
      $('#pb').scrollTop = y;
    };
};
function miraiNear(c, D) {
  if (dimOf(P.pos.x) != 'star' || P.room || G.mini || G.sky6 || LIT7.v < 0.5) return;
  const up = P.pos.y > 30 && hyp(P.pos.x - DIM.star.x - HTOW[0], P.pos.z - HTOW[1]) < 8;
  if (up) return void c(1, 'エレベーターで 下へ おりる', () => liftTo(0));
  MST.forEach(([a, n], i) => {
    const p = monoP(a),
      q = HS(p.x, p.z);
    c(D(q.x, q.y, q.z) - 1.6, `モノレールに のる（${n}）`, () => rideMono(i));
  });
  const p = HS(...HCAR),
    t = HS(HTOW[0], HTOW[1] + 5),
    r = HS(...HPRN);
  c(D(p.x, p.y, p.z) - 2.6, 'エアカーに のる', rideCar);
  c(D(t.x, t.y, t.z) - 1.2, '光の エレベーターで 展望台へ', () => liftTo(1));
  c(D(r.x, r.y, r.z) - 2.4, 'なんでもプリンターを つかう', () => openPanel('print'));
}
function stepMirai(dt, t) {
  if (dimOf(P.pos.x) != 'star' || !mono7) return;
  const w = U.time.value,
    v = LIT7.v > 0.5;
  mono7.o ??= 0;
  mono7.forEach((L, j) =>
    L.forEach((m) => {
      const a = m.u.ride ? m.u.a : m.u.o + w * 0.62 + (j ? 0 : mono7.o),
        p = monoP(a),
        q = monoP(a + 0.03);
      m.visible = v;
      m.position.set(p.x, p.y - 0.05, p.z);
      m.lookAt(DIM.star.x + q.x, q.y - 0.05, q.z);
    }),
  );
  // 無重力ドームの 光の玉
  const c = HS(...HZG);
  for (const o of orb7.L) {
    o.off = Math.max(0, o.off - dt);
    o.m.visible = !o.off && v;
    const a = o.a + w * 0.16;
    o.m.position.set(
      HZG[0] + Math.cos(a) * Math.min(o.r, ZGR - 3) * 0.9,
      c.y + Math.min(o.h, 13.2) + Math.sin(w + o.a) * 0.5,
      HZG[1] + Math.sin(a) * Math.min(o.r, ZGR - 3) * 0.9,
    );
    if (
      !o.off &&
      v &&
      hyp(o.m.position.x + DIM.star.x - P.pos.x, o.m.position.y - P.pos.y - 0.9, o.m.position.z - P.pos.z) < 1.5
    ) {
      o.off = 45;
      getPearl(2);
      note_(523 * 2 ** ([0, 2, 4, 7, 9, 12, 14][(o.h * 3) % 7 | 0] / 12), 0, 0.8, 0.13);
      puff(P.pos, 16, ['#a8a0ff', '#fff', '#5fe8ff'], { s: 3, vy: 1, g: 0 });
    }
  }
  if (zeroG()) {
    if (!G.zg7) (G.zg7 = 1), toast('ふわ〜っ！ 無重力ドームだ。ジャンプで どこまでも うかぼう');
    const top = c.y + ZGR + 1.2;
    if (P.pos.y > top) (P.pos.y = top), (P.vel.y = Math.min(0, P.vel.y));
  } else G.zg7 = 0;
}
DIMNAMES.push(['無重力ドーム', DIM.star.x + HZG[0], HZG[1] - 14], ['エアカーのりば', DIM.star.x + HCAR[0] + 6, HCAR[1] + 10]);
