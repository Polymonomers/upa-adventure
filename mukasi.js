// 千年まえの さくらの島: いまと おなじ場所の、むかしの地形。山は低く、湖は小さな泉、森はまだ若い
'use strict';
const OX = DIM.old.x,
  OLV = [110, 215], // いまの さくら村。むかしは 原っぱ
  OGATE = [140, 258], // 都の門。千年で 都は 地の底へ しずむ
  OCITY = [140, 336],
  OPOND = [-270, 290]; // いまの湿地。むかしは すんだ池
function oldRaw(x, z) {
  const r0 = hyp(x, z);
  if (r0 > 720) return -20;
  const r = r0 + fbm(x / 150 + 5, z / 150, 4) * 95, // 島の形は、いまと同じ
    m = sstep(560, 455, r);
  let h = 5.5 + fbm(x / 190, z / 190, 4) * 9;
  const pd = hyp(x - PEAK.x, z - PEAK.z);
  h += Math.exp(-((pd / 92) ** 2)) * 25; // いまの しろがね山は、ひくい丘
  h = lerp(h, 31, sstep(24, 13, pd));
  h = lerp(h, -4.5, sstep(62, 34, hyp(x - OPOND[0], z - OPOND[1]) + noise(x / 20, z / 20) * 8));
  h = Math.max(h, 1.6 * m + h * 0.12);
  h = lerp(h, 6, sstep(50, 34, hyp(x - OLV[0], z - OLV[1])));
  h = lerp(h, 6, sstep(96, 78, hyp(x - OCITY[0], z - OCITY[1])));
  h = lerp(h, 6, sstep(30, 18, hyp(x - OGATE[0], z - OGATE[1])));
  const ld = hyp(x - LAKE.x, z - LAKE.z) + noise(x / 9, z / 9) * 2;
  h = lerp(h, 3, sstep(64, 40, ld));
  if (z > 4) {
    // 泉から 海へむかう、ほそい小川
    const rd = Math.abs(x - riverX(z) * clamp((z - 4) / 70));
    h = lerp(h, 1.7, sstep(17, 8, rd) * sstep(4, 26, z));
    h = lerp(h, -1.3, sstep(5.4, 2.4, rd) * sstep(4, 16, z));
  }
  h = lerp(h, -4.2, sstep(22, 10, ld));
  return lerp(-20, h, m);
}
let OH = null, // 地面の高さ。はじめて行くときに つくる
  OD = null;
function oldH(x, z) {
  x -= OX;
  if (!OH) return oldRaw(x, z);
  const gx = clamp((x + HALF) / CELL, 0, N - 0.001),
    gz = clamp((z + HALF) / CELL, 0, N - 0.001),
    i = gx | 0,
    j = gz | 0,
    u = gx - i,
    v = gz - j,
    k = j * M + i,
    a = OH[k],
    b = OH[k + 1],
    c = OH[k + M],
    d = OH[k + M + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
const OL = (x, z, y = 0) => V3(OX + x, oldH(OX + x, z) + y, z);
const oldBiome = (x, z) => (
  (x -= OX),
  hyp(x - PEAK.x, z - PEAK.z) < 105
    ? 'mhill'
    : hyp(x + 340, z + 70) < 215
      ? 'mfor'
      : hyp(x - LAKE.x, z - LAKE.z) < 62
        ? 'mspr'
        : 'mukasi'
);
const OLDB = ['mukasi', 'mhill', 'mfor', 'mspr'];
Object.assign(BIOME_NAME, { mukasi: '千年まえの さくらの島', mhill: 'ひくい丘', mfor: 'わかい森', mspr: 'はじまりの泉' });
WAYS.push(
  ...[
    ['都の門', 128, 236],
    ['はじまりの泉', 34, 6],
    ['ひくい丘', 60, -298],
    ['わかい森', -150, -118],
  ].map(([n, x, z]) => ['むかしの ' + n, OX + x, z, 1, oldRaw(x, z)]),
);
const OLDNAMES = [
  ['都の門', 140, 262],
  ['はじまりの泉', 0, -34],
  ['ひくい丘', 60, -372],
  ['わかい森', -340, -110],
  ['すいれん池', -270, 330],
  ['風の草原', 385, -20],
  ['なにもない 原っぱ', 90, 186],
];
DIMNAMES.push(...OLDNAMES.map(([n, x, z]) => [n, OX + x, z]));

let oldMap = null;
function buildOld() {
  const g = (DG.old = new T.Group());
  OH = new Float32Array(M * M);
  const col = new Float32Array(M * M * 3),
    d = new Uint16Array(M * M * 4),
    c8 = new Uint8Array(M * M * 4),
    hf = T.DataUtils.toHalfFloat,
    c = new T.Color(),
    P_ = Object.fromEntries(
      Object.entries({
        a: '#86c05a',
        b: '#5fa84c',
        c: '#b4d06a',
        f: '#7cba52',
        f2: '#549a48',
        s: '#f2dfae',
        w: '#d8c878',
        w2: '#c4b060',
        r: '#a89a84',
        p: '#e4cf9c',
        u: '#e0d6a0',
        u2: '#4f8f8c',
      }).map(([k, v]) => [k, C(v)]),
    );
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) OH[j * M + i] = oldRaw(i * CELL - HALF, j * CELL - HALF);
  const cv = document.createElement('canvas');
  cv.width = cv.height = M;
  const cx = cv.getContext('2d'),
    I = cx.createImageData(M, M);
  for (let j = 0; j < M; j++)
    for (let i = 0; i < M; i++) {
      const k = j * M + i,
        x = i * CELL - HALF,
        z = j * CELL - HALF,
        h = OH[k];
      let gr = 0,
        fl = 0;
      if (hyp(x, z) > 640) c.copy(P_.u2);
      else {
        const n = fbm(x / 38, z / 38, 3),
          n2 = noise(x / 9, z / 9),
          sl = hyp(OH[k + (i < N ? 1 : 0)] - OH[k - (i ? 1 : 0)], OH[k + (j < N ? M : 0)] - OH[k - (j ? M : 0)]) / (2 * CELL),
          fo = sstep(250, 190, hyp(x + 340, z + 70)),
          sv = sstep(235, 175, hyp(x - 360, z - 10) + 45 * fbm(x / 120, z / 120, 3));
        c.copy(P_.a)
          .lerp(P_.b, clamp(0.35 + n * 1.2))
          .lerp(P_.c, clamp(n2 * 0.5));
        c.lerp(P_.f, fo * 0.5).lerp(P_.f2, fo * clamp(0.2 + n));
        c.lerp(P_.w, sv * 0.75).lerp(P_.w2, sv * clamp(n));
        const be = sstep(3, 1.6, h + n) * (hyp(x, z) > 170 ? 1 : 0.35),
          pa = sstep(
            4,
            2,
            Math.min(
              hyp(x - OGATE[0], z - OGATE[1]) - 12,
              z < OGATE[1] && z > 200 ? Math.abs(x - 140 - Math.sin(z / 16) * 3) : 99,
            ) + n2,
          ),
          rk = sstep(0.8, 1.1, sl);
        c.lerp(P_.s, be)
          .lerp(P_.p, pa * 0.9)
          .lerp(P_.r, rk);
        if (h < 0) c.lerp(P_.u.clone().lerp(P_.u2, clamp(-h / 13)), sstep(0.3, -1, h));
        gr = h > 1 ? clamp((1 - be * 1.4) * (1 - pa * 1.6) * (1 - rk * 1.5)) : 0;
        fl = gr * clamp(sstep(-0.2, 0.2, noise(x / 24 + 40, z / 24)) + sstep(70, 40, hyp(x - LAKE.x, z - LAKE.z)));
      }
      col.set([c.r, c.g, c.b], k * 3);
      d.set([hf(h), hf(gr), hf(fl), 0], k * 4);
      c8.set([...[c.r, c.g, c.b].map((v) => 255 * Math.sqrt(clamp(v))), 255], k * 4);
      const sh = clamp(0.95 + (h - OH[Math.max(0, k - M - 1)]) * 0.12, 0.6, 1.25);
      if (h < -0.2) c.set(h < -8 ? '#125c80' : '#2f9fb0');
      I.data.set([...[c.r, c.g, c.b].map((v) => 255 * Math.min(1, clamp(v) ** (1 / 2.2) * (h < 0 ? 1 : sh))), 255], k * 4);
    }
  cx.putImageData(I, 0, 0);
  oldMap = cv;
  const tx = (a, t, h) => {
    const q = h ? new T.DataTexture(a, M, M, T.RGBAFormat, T.HalfFloatType) : new T.DataTexture(a, M, M);
    q.magFilter = q.minFilter = T.LinearFilter;
    q.needsUpdate = true;
    return q;
  };
  OD = { data: tx(d, 0, 1), col: tx(c8) };
  // 地面を 区画ごとに
  const Q = 50;
  for (let b = 2; b < N / Q - 2; b++)
    for (let a = 2; a < N / Q - 2; a++) {
      const n = Q + 1,
        p = new Float32Array(n * n * 3),
        q = new Float32Array(n * n * 3),
        cc = new Float32Array(n * n * 3),
        ix = [];
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const x = a * Q + i,
            y = b * Q + j,
            k = y * M + x,
            o = (j * n + i) * 3,
            u = OH[k - 1] - OH[k + 1],
            v = OH[k - M] - OH[k + M],
            l = hyp(u, 2 * CELL, v);
          p.set([OX + x * CELL - HALF, OH[k], y * CELL - HALF], o);
          q.set([u / l, (2 * CELL) / l, v / l], o);
          cc.set([col[k * 3], col[k * 3 + 1], col[k * 3 + 2]], o);
          if (i < Q && j < Q) {
            const e = j * n + i;
            ix.push(e, e + n, e + 1, e + 1, e + n, e + n + 1);
          }
        }
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.BufferAttribute(p, 3));
      G.setAttribute('normal', new T.BufferAttribute(q, 3));
      G.setAttribute('color', new T.BufferAttribute(cc, 3));
      G.setIndex(ix);
      const m = new T.Mesh(G, terrainG.children[0].material);
      m.receiveShadow = true;
      g.add(m);
    }
  plantOld(g);
  dressOld(g);
  scene.add(g);
  for (const k in npcs)
    if (dimOf(npcs[k].g.position.x) == 'old') npcs[k].g.position.y = height(npcs[k].g.position.x, npcs[k].g.position.z);
}
// 草や水の かきかたも、むかしの地面に 切りかえる
let D0 = null; // もとの島の データ
function setEra(k) {
  const x = k == 'old' ? OX : k == 'isle' ? IX : 0,
    q = k == 'old' ? OD : k == 'isle' ? IDT : null;
  if (U.off.value.x == x || (x && !q)) return;
  D0 ??= { data: U.data.value, col: U.colMap.value };
  U.off.value.set(x, 0);
  U.data.value = (q || D0).data;
  U.colMap.value = (q || D0).col;
}
const OKEEP = [
  [OGATE[0], OGATE[1], 26],
  [OCITY[0], OCITY[1], 84],
  [60, -330, 26],
  [26, -2, 11],
  [34, 6, 6],
  [76, 249, 9],
  [-190, -130, 10],
  [-150, -118, 6],
  [128, 236, 7],
  [60, -298, 6],
];
function plantOld(g) {
  const r = rng(1000),
    L = {},
    put = (t, x, z, s, dy = 0) => {
      const k = [t, Math.floor((x + HALF) / SEC), Math.floor((z + HALF) / SEC)].join('|'),
        y = oldH(OX + x, z);
      (L[k] ||= []).push([OX + x, y - dy, z, s, r() * TAU, 0.9 + r() * 0.25]);
      if (PG[t].r) addCollider(OX + x, z, PG[t].r * s, y + (t.includes('rock') ? 0.7 * s : 1e9));
    };
  for (let i = 0; i < 17000; i++) {
    const x = (r() - 0.5) * 1160,
      z = (r() - 0.5) * 1160,
      h = oldH(OX + x, z),
      q = r(),
      s = 0.8 + r() * 0.5;
    if (h < -0.5) {
      if (q < 0.4 && h > -6 && hyp(x, z) < 420) put('lily', x, z, 0.8 + r() * 0.7, h);
      continue;
    }
    if (h < 0.9) {
      if (q < 0.35 && hyp(x, z) < 430) put('reed', x, z, 0.8 + r() * 0.5, 0.1);
      continue;
    }
    if (
      OKEEP.some(([a, b, e]) => hyp(a - x, b - z) < e) ||
      slopeAt(OX + x, z) > 0.75 ||
      OKEEPZ.some(([a, b]) => hyp(a - x, b - z) < 13)
    )
      continue;
    const b = oldBiome(OX + x, z);
    if (b == 'mfor') {
      // わかい森: 木はまだ、うぱの せたけくらい
      if (q < 0.34) put(r() < 0.6 ? 'pine' : 'oak', x, z, 0.24 + r() * r() * 0.4, 0.05);
      else if (q < 0.46) put('fern', x, z, 0.8 + r() * 0.9, 0.05);
      else if (q > 0.93) put('bush', x, z, 0.7 + r() * 0.5);
      else if (q > 0.91) put('mush', x, z, 0.4 + r() * 0.6, 0.05);
    } else if (b == 'mhill') {
      if (q < 0.05) put('oak', x, z, 0.4 + r() * 0.4, 0.1);
      else if (q > 0.94) put('rock', x, z, 0.5 + r() * 1.2);
      else if (q > 0.88) put('pbush', x, z, 0.7 + r() * 0.5);
    } else if (hyp(x - 360, z - 10) < 205) {
      if (q < 0.03) put('palm', x, z, 0.9 + r() * 0.5, 0.1);
      else if (q > 0.96) put('drock', x, z, 0.5 + r() * 0.9);
      else if (q > 0.92) put('bush', x, z, 0.6 + r() * 0.4);
    } else if (h < 2.4 && hyp(x, z) > 330) {
      if (q < 0.1) put('palm', x, z, 1 + r() * 0.4, 0.1);
    } else if (q < 0.06) put(r() < 0.25 ? 'sakura' : 'oak', x, z, s * (r() < 0.3 ? 1.5 : 0.8), 0.1);
    else if (q > 0.95) put(r() < 0.5 ? 'pbush' : 'bush', x, z, 0.7 + r() * 0.6);
    else if (q > 0.935) put('fern', x, z, 0.9 + r() * 1.2, 0.05);
    else if (q > 0.93) put('rock', x, z, 0.5 + r() * 1.3);
  }
  const mt = new T.Matrix4(),
    qn = new T.Quaternion(),
    up = V3(0, 1, 0),
    co = new T.Color();
  for (const k in L) {
    const [t, a, b] = k.split('|'),
      G = PG[t],
      l = L[k],
      im = new T.InstancedMesh(G.g, G.glow ? glowMat : propMat, l.length);
    l.forEach((e, i) => {
      im.setMatrixAt(i, mt.compose(V3(e[0], e[1], e[2]), qn.setFromAxisAngle(up, e[4]), V3(e[3], e[3], e[3])));
      im.setColorAt(i, co.setRGB(e[5], e[5] * 1.02, e[5] * 0.96));
    });
    im.castShadow = !!G.sh;
    im.receiveShadow = true;
    im.computeBoundingSphere();
    g.add(im);
    sectors.push({ im, full: G.g, lite: G.lite, x: OX + (+a + 0.5) * SEC - HALF, z: (+b + 0.5) * SEC - HALF, far: G.far });
  }
}
// 都の門と 城へき。むこうに 神殿と 大時計が見える
const archP = () => [
  ...LR((s) => [
    part(cyl(2.6, 3.1, 11, 16), { c: '#cfc09a', t: '#fff2d0', p: [s * 7, 5.5, 0] }),
    part(cone(3.5, 3.4, 16), { c: '#5fc4b0', t: '#c8fff0', p: [s * 7, 12.6, 0] }),
    part(sph(0.45, 10, 8), { c: '#ffd34d', p: [s * 7, 14.6, 0] }),
  ]),
  part(box(11, 2.4, 2.8), { c: '#d8c8a0', t: '#fff2d0', p: [0, 9.4, 0] }),
  part(tor(4.6, 0.55, 9, 30, Math.PI), { c: '#e8d8b0', t: '#fffaec', p: [0, 4.4, 0] }),
  part(sph(0.9, 14, 10), { c: '#5fe0d0', k: 1.2, p: [0, 9.6, 1.4], s: [1, 1, 0.4] }),
  ...range(5).map((i) =>
    part(cone(0.42, 0.9, 3), {
      c: BLOOM[i % 6],
      t: '#ffffff',
      p: [-4 + i * 2, 8 - Math.abs(i - 2) * -0.1, 1.5],
      r: [Math.PI, 0, 0],
      s: [1, 1, 0.3],
    }),
  ),
];
function dressOld(g) {
  const L = [],
    put = (P, x, z, ry = 0, s = 1, dy = 0) => {
      const y = oldH(OX + x, z) + dy;
      for (const q of P)
        L.push(
          q
            .scale(s, s, s)
            .rotateY(ry)
            .translate(OX + x, y, z),
        );
    },
    col = (x, z, r, h = 1e9) => addCollider(OX + x, z, r, h);
  put(archP(), ...OGATE, Math.PI);
  LR((s) => col(OGATE[0] + s * 7, OGATE[1], 3));
  // 城へき
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * TAU,
      x = OCITY[0] + Math.sin(a) * 78,
      z = OCITY[1] - Math.cos(a) * 78;
    if (hyp(x - OGATE[0], z - OGATE[1]) < 12) continue;
    if (oldH(OX + x, z) < 0) continue;
    put(
      [
        part(box(14.8, 8, 2.4), { c: '#c4b48c', t: '#f0e2ba', p: [0, 3.4, 0] }),
        ...range(5).map((q) => part(box(1.5, 1.2, 2.5), { c: '#d8c8a0', t: '#fff2d0', p: [-6 + q * 3, 8, 0] })),
      ],
      x,
      z,
      -a,
    );
    range(3).forEach((q) => col(x + Math.cos(a) * (q - 1) * 4.8, z + Math.sin(a) * (q - 1) * 4.8, 3));
  }
  LR((s) => col(OGATE[0] + s * 2.4, OGATE[1] + 5, 3));
  col(OGATE[0], OGATE[1] + 6, 3.4);
  put(
    [
      part(tor(17, 1, 8, 50), { c: '#e6dabc', t: '#fff6dc', p: [0, 18, 0], r: [Math.PI / 2, 0, 0] }),
      ...range(10).map((i) =>
        part(cyl(1.1, 1.3, 18, 10), { c: '#d8c8a0', t: '#fff2d0', p: [Math.cos(i * 0.628) * 17, 9, Math.sin(i * 0.628) * 17] }),
      ),
    ],
    126,
    338,
  );
  put(TP.clock(0), 176, 322, Math.PI, 1.7);
  [
    ['#e0703a', '#ffc07a'],
    ['#5fae9a', '#c4f0dc'],
    ['#d85a7a', '#ffc0cc'],
    ['#6a8ad0', '#c8dcff'],
  ].forEach((c, i) => put(TP.hut(...c), 104 + i * 24, 288 + (i % 2) * 10, Math.PI, 1.9));
  // 泉のほとりの 巣、丘の いしのベンチ、森の 大きな丸太
  put(
    [
      ...range(14).map((i) =>
        part(cyl(0.08, 0.1, 2.2, 5), {
          c: i % 2 ? '#a8794f' : '#c89a64',
          p: [Math.cos(i * 0.45) * 1.05, 0.22 + (i % 3) * 0.12, Math.sin(i * 0.45) * 1.05],
          r: [1.45, i * 0.45, 0.2],
        }),
      ),
      part(cyl(1, 1.1, 0.3, 18), { c: '#d8c07a', t: '#f0e0a0', p: [0, 0.12, 0] }),
    ],
    ...NEST,
  );
  put(
    [
      ...range(3).map((i) =>
        part(cyl(0.5, 0.55, 2.6, 10), {
          c: '#8a5a3c',
          t: '#a87f5a',
          p: [Math.sin(i * 2.1) * 3.4, 0.4, Math.cos(i * 2.1) * 3.4],
          r: [Math.PI / 2, 0, i * -2.1 + Math.PI / 2],
        }),
      ),
      ...range(9).map((i) =>
        part(sph(0.3, 8, 6), {
          c: '#9a958a',
          t: '#c4c0b4',
          p: [Math.sin(i * 0.698) * 1.1, 0.12, Math.cos(i * 0.698) * 1.1],
          s: [1, 0.7, 1],
        }),
      ),
    ],
    ...CAMP,
  );
  range(3).forEach((i) =>
    col(CAMP[0] + Math.sin(i * 2.1) * 3.4, CAMP[1] + Math.cos(i * 2.1) * 3.4, 0.9, oldH(OX + CAMP[0], CAMP[1]) + 1),
  );
  const lg = new T.CylinderGeometry(1.7, 1.9, 8, 18, 1, true);
  put(
    [
      part(lg, { c: '#6a4a34', t: '#9a7250', p: [0, 1.5, 0], r: [0, 0, Math.PI / 2] }),
      part(lg.clone().scale(-0.86, 1, 0.86), { c: '#3a281c', p: [0, 1.5, 0], r: [0, 0, Math.PI / 2] }),
      ...LR((s) => part(tor(1.7, 0.2, 8, 24), { c: '#b8906a', p: [s * 4, 1.5, 0], r: [0, Math.PI / 2, 0] })),
      ...range(8).map((i) =>
        part(sph(0.5, 8, 6), { c: '#6fae52', t: '#c0e08a', p: [-3.4 + i, 3.1, Math.sin(i * 2) * 0.5], s: [1.2, 0.45, 1.1] }),
      ),
    ],
    ...LOG,
    0.5,
  );
  LR((s) =>
    range(3).forEach((i) =>
      col(
        LOG[0] + Math.cos(0.5) * (i - 1) * 3 + Math.sin(0.5) * s * 1.8,
        LOG[1] - Math.sin(0.5) * (i - 1) * 3 + Math.cos(0.5) * s * 1.8,
        0.5,
      ),
    ),
  );
  const m = new T.Mesh(merge(L), propMat);
  m.castShadow = m.receiveShadow = true;
  g.add(m);
}
// ---- 門を とおって、都と島を 行き来する ----
const CEXIT = [0, 114]; // 都のなかの、島へ出る門
function passGate(to) {
  if (P.ride || G.mini) return;
  mountOff(1);
  P.ride = { tw: stepPass, from: P.pos.clone(), to, t: 0 };
  $('#hud').hidden = true;
}
function stepPass(dt) {
  const r = P.ride;
  r.t += dt;
  hero.g.position.copy(P.pos);
  hero.animate(dt, { speed: 0.6 });
  P.vel.set(0, 0, 0);
  if (!r.m) {
    fade(sstep(0, 0.5, r.t));
    if (r.t < 0.65) return;
    r.m = 1;
    if (!DG[r.to]) buildDim(r.to);
    const p = r.to == 'old' ? OL(OGATE[0], OGATE[1] - 8) : PA(CEXIT[0], CEXIT[1] - 7);
    P.pos.copy(p);
    P.yaw = Math.PI;
    Cam.yaw = 0;
    Cam.pitch = 0.2;
    P.biome = biomeAt(p.x, p.z);
    drawToki(1);
    petSnap();
    budSnap();
    if (P2.on) p2snap();
    stepCam(0, 1);
    return;
  }
  fade(1 - sstep(0.8, 1.5, r.t));
  if (r.t > 1.6) {
    P.ride = null;
    fade(0);
    $('#hud').hidden = false;
    toast(
      r.to == 'old'
        ? S.past.seen
          ? '千年まえの さくらの島'
          : 'ここは……さくらの島！？ しろがね山が、あんなに ひくい！'
        : '千年まえの 都',
    );
    S.past.seen = 1;
    save(1);
  }
}
