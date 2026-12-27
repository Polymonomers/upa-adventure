'use strict';
// 第7章の舞台「あたらしい星」。star は 現代の未来都市、star0 は 千年まえの 小さな村。地形の骨ぐみは おなじ
DIM.star = { x: 15000, z: 0 };
DIM.star0 = { x: 18000, z: 0 };
const HS = (x, z, y = 0) => V3(DIM.star.x + x, dimH(DIM.star.x + x, z) + y, z),
  H0 = (x, z, y = 0) => V3(DIM.star0.x + x, dimH(DIM.star0.x + x, z) + y, z);
const HLAND = [0, 108], // ロケットの発着場
  HPLZ = [0, 10], // 広場。むかしは 村のまん中
  HLH = [0, -98], // 灯台の丘
  HMUS = [-68, 46], // 時の博物館
  HSEED = [72, -46], // 光の木
  HPOND = [-86, -30],
  HTOW = [70, 40]; // 空の塔
const starOn = () => !!S.mini.star,
  star0On = () => !!S.mini.h6;
Object.assign(BIOME_NAME, { star: 'ひかりの みやこ', star0: '千年まえの あたらしい星', starsea: 'ひかりの みやこ' });
function raw7(k, x, z) {
  const d = hyp(x, z),
    flat = (h, [cx, cz], y, r0, r1) => lerp(h, y, sstep(r1, r0, hyp(x - cx, z - cz)));
  let h = 5 + (k == 'star' ? noise(x / 40, z / 40 + 60) * 0.25 : noise(x / 26, z / 26 + 60) * 2 + noise(x / 8, z / 8) * 0.35);
  h = flat(h, HPLZ, 5, 30, 44);
  h = flat(h, HLAND, 5, 13, 22);
  h = flat(h, HMUS, 5, 20, 30);
  h = flat(h, HTOW, 5, 16, 26);
  h = flat(h, HSEED, 5, 15, 25);
  h = flat(h, HPOND, -5, 13, 34);
  h = flat(h, HLH, 17, 13, 42);
  h += sstep(128, 162, d + noise(x / 10, z / 10 + 8) * 6) * 26;
  return h;
}
function col7(k, x, z, h, sl, o) {
  const n = noise(x / 13 + 7, z / 13) * 0.5 + 0.5,
    m = noise(x / 5, z / 5 + 70) * 0.5 + 0.5,
    r = hyp(x - HPLZ[0], z - HPLZ[1]);
  if (k == 'star') {
    // みがかれた 青い石だたみと、公園のみどり
    o.set('#2f3f74').lerp(_c2.set('#4a5f9c'), n);
    o.lerp(
      _c2.set('#6fd0f0'),
      Math.max(
        sstep(1.5, 0.4, Math.abs(Math.abs(x) - 5.2)) * (Math.abs(z) < 118 ? 1 : 0),
        sstep(1.5, 0.3, Math.abs(hyp(x, z) - 62)),
        sstep(1.5, 0.3, Math.abs(hyp(x, z) - 92)),
        sstep(1.5, 0.3, Math.abs(Math.abs(z - 14) - 3.2)),
      ) * 0.55,
    ); // 道の光
    const pk = Math.max(
      sstep(26, 16, hyp(x - HSEED[0], z - HSEED[1])),
      sstep(46, 30, hyp(x - HPOND[0], z - HPOND[1])),
      sstep(8, 11, h),
    );
    o.lerp(_c2.set('#4fae9a').lerp(_c3.set('#9ce8b0'), m), pk);
    o.lerp(_c2.set('#8fa4d8'), sstep(31, 28, r) * 0.85);
    o.lerp(_c2.set('#e8dcc0'), sstep(2.4, 0.4, h));
    o.lerp(_c2.set('#6a5f98'), sstep(0.75, 1.3, sl));
  } else {
    o.set('#4a6a8a').lerp(_c2.set('#6f9a9a'), n);
    o.lerp(_c2.set('#9a7ab8'), sstep(0.6, 0.85, m) * 0.55);
    o.lerp(_c2.set('#c8b090'), Math.max(sstep(20, 13, r + m * 4), Math.abs(x) < 3.4 + m && z > 8 && z < 112 ? 1 : 0) * 0.75);
    o.lerp(_c2.set('#d8cfa8'), sstep(2.4, 0.4, h));
    o.lerp(_c2.set('#5a5080'), sstep(0.6, 1.1, sl));
  }
  return o;
}
const _c3 = new T.Color();
Object.assign(DSKY, { star: '#1c2a5a', star0: '#1a1638' });
DIMNAMES.push(
  ['ひかりの広場', DIM.star.x, -14],
  ['時の博物館', DIM.star.x + HMUS[0], HMUS[1] - 18],
  ['空の塔', DIM.star.x + HTOW[0], HTOW[1] - 14],
  ['はじまりの灯台', DIM.star.x, -120],
  ['光の木', DIM.star.x + HSEED[0], HSEED[1] - 12],
  ['はじまりの村', DIM.star0.x, -12],
  ['ウルの灯台', DIM.star0.x, -120],
  ['ほしの池', DIM.star0.x + HPOND[0], HPOND[1] - 16],
);
WAYS.push(
  ['ひかりの みやこ', HS(-9, 98).x, 98, 1, 5],
  ['はじまりの灯台', HS(12, -84).x, -84, 1, HS(12, -84).y],
  ['はじまりの村', H0(-14, 24).x, 24, 1, H0(-14, 24).y],
);
const HWAY = WAYS.length - 3;

// ---- 灯台 ---- むかしは 石をつんだだけ。千年たっても、おなじ石が のこっている
const LHH = 23; // てっぺんの高さ
const lightP = (old) => [
  ...range(11).flatMap((i) => {
    const r = 3.5 - i * 0.13,
      n = 11;
    return range(n).map((q) => {
      const a = (q / n) * TAU + (i % 2) * 0.28;
      return part(box(2.05 - i * 0.07, 1.86, 1.1), {
        c: old ? ['#a89a88', '#978a7c', '#b8aa94'][(q + i) % 3] : ['#b8b4c0', '#a6a2b4', '#c8c4cc'][(q + i) % 3],
        t: old ? '#cfc0a8' : '#dcdae6',
        p: [Math.sin(a) * r, 1 + i * 1.92, Math.cos(a) * r],
        r: [0, a, 0],
      });
    });
  }),
  part(cyl(3.6, 3.2, 0.7, 24), { c: '#8a6a4a', t: '#c49a68', p: [0, LHH - 1.4, 0] }),
  part(cyl(2.4, 2.6, 0.5, 20), { c: '#8f8478', t: '#c0b4a0', p: [0, LHH - 0.8, 0] }),
  ...range(6).map((i) =>
    part(cyl(0.12, 0.14, 3, 7), { c: '#7a5a3c', p: [Math.cos(i * 1.047) * 2.2, LHH + 0.9, Math.sin(i * 1.047) * 2.2] }),
  ),
  part(cone(3, 1.9, 6), { c: old ? '#a8623f' : '#d8a84a', t: old ? '#d8905f' : '#fff0b0', p: [0, LHH + 3.3, 0] }),
  part(box(1.7, 2.7, 0.4), { c: '#5a4030', p: [0, 1.35, 3.95] }),
];
function lampM(on) {
  // ともった あかりと、まわる光
  const g = new T.Group(),
    bm = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { a: { value: 1 } },
      vertexShader: 'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float v;uniform float a;void main(){gl_FragColor=vec4(1.,.9,.6,pow(v,1.6)*.34*a);}',
    }),
    core = new T.Mesh(sph(1.05, 20, 14), new T.MeshBasicMaterial({ color: '#fff0b0', fog: false }));
  const r = new T.Group();
  LR((s) => {
    const m = new T.Mesh(new T.CylinderGeometry(0.7, 9, 74, 24, 1, true).translate(0, -37, 0), bm);
    m.rotation.z = s * (Math.PI / 2 - 0.02);
    r.add(m);
    return [];
  });
  g.add(core, r);
  g.r = r;
  g.visible = !!on;
  return g;
}

// ---- 未来都市 ---- 5つの区画。過去が変わると、区画ごとに 消えていく
const CITY7 = [],
  CARN = 104,
  CARL = [
    [92, 17, 17],
    [92, 27, -20],
    [92, 40, 23],
    [62, 31, -16],
    [28.5, 19, 12],
  ]; // 空の道: 半径、高さ、速さ
let car7,
  bigp7,
  lamp7 = {},
  ex7 = {};
const NEON = ['#5fe8ff', '#ff8fd8', '#8affc0', '#ffd86a', '#a8a0ff'];
const holoTreeP = (c) => [
  part(cyl(0.16, 0.26, 2.2, 8), { c: '#e8f0ff', p: [0, 1.1, 0] }),
  ...range(3).map((i) =>
    litP(new T.IcosahedronGeometry(1.25 - i * 0.27, 1), { c, t: '#f0fff8', k: 0.72, p: [0, 2.5 + i * 0.95, 0], s: [1, 0.72, 1] }),
  ),
];
const goldP = (L) =>
  L.map((g) => {
    const c = g.attributes.color;
    for (let i = 0; i < c.count; i++) {
      const v = 0.35 + 0.65 * Math.min(1, (c.getX(i) + c.getY(i) + c.getZ(i)) / 3);
      c.setXYZ(i, v * 0.98, v * 0.7, v * 0.26);
    }
    return g;
  });
function dressStar({ g, col, y }) {
  const sec = range(5).map(() => ({ s: [], l: [] })),
    put = (k, L, x, z, ry = 0, sc = 1, dy = 0) => {
      for (const q of L) {
        const lit = q.lit;
        q.scale(sc, sc, sc)
          .rotateY(ry)
          .translate(x, y(x, z) + dy, z);
        (lit ? sec[k].l : sec[k].s).push(q);
      }
    };
  dressMirai({ g, col, y, put });
  // 広場: 光の輪と、はじまりの ウルの像
  put(
    0,
    [
      part(cyl(25, 25.4, 0.3, 56), { c: '#5a6cac', t: '#8fa8e0', p: [0, 0.05, 0] }),
      ...[23, 15.5, 9].map((w, i) => litP(tor(w, 0.14, 6, 72), { c: NEON[i], p: [0, 0.24, 0], r: [Math.PI / 2, 0, 0] })),
      part(cyl(4.2, 5, 1.1, 32), { c: '#8a9ac8', t: '#f0f4ff', p: [0, 0.6, 0] }),
      litP(tor(4.55, 0.13, 6, 44), { c: '#ffd86a', p: [0, 0.95, 0], r: [Math.PI / 2, 0, 0] }),
      part(cyl(2, 2.4, 1.3, 24), { c: '#e8dcb8', t: '#fff8e0', p: [0, 1.7, 0] }),
      ...goldP(FURN.nui_uru[3]()).map((q) => q.scale(3.3, 3.3, 3.3).translate(0, 2.3, 0)),
      litP(sph(0.62, 18, 12), { c: '#fff0a8', p: [0, 8.1, 0] }),
      ...LR((s) => part(cyl(0.2, 0.2, 2.3, 10), { c: '#d8a040', t: '#ffe08a', p: [s * 0.95, 6.9, 0], r: [0, 0, s * 0.85] })),
    ],
    ...HPLZ,
  );
  col(...HPLZ, 4.6);
  // 時の博物館: ガラスのドーム（中は、まわる光のかべ）
  put(
    1,
    [
      part(cyl(17.4, 18, 0.5, 60), { c: '#a8b8e0', t: '#e8f0ff', p: [0, 0.1, 0] }),
      ...range(12).map((i) =>
        part(tor(16.6, 0.2, 6, 26, Math.PI / 2), { c: '#dfe8ff', p: [0, 0.4, 0], r: [0, (i / 12) * TAU, 0], s: [1, 0.72, 1] }),
      ),
      litP(tor(16.7, 0.24, 8, 80), { c: '#a8a0ff', p: [0, 0.55, 0], r: [Math.PI / 2, 0, 0] }),
      litP(sph(0.9, 18, 12), { c: '#ffd86a', p: [0, 12.6, 0] }),
      part(cyl(1.5, 1.9, 1.3, 22), { c: '#c8d0ec', t: '#ffffff', p: [0, 0.9, 0] }),
      part(box(1.1, 0.24, 0.8), { c: '#8a4a3a', t: '#d88a5a', p: [0, 1.72, 0], r: [0.12, 0, 0] }),
    ],
    ...HMUS,
  );
  // 空の塔と、まわる光の輪
  put(
    2,
    [
      part(cyl(1.6, 4.6, 40, 30), { c: '#3a4a8c', t: '#a8c4ff', p: [0, 20, 0] }),
      ...range(9).map((i) =>
        litP(tor(4.5 - i * 0.32, 0.17, 6, 40), { c: NEON[i % 5], p: [0, 3 + i * 4.1, 0], r: [Math.PI / 2, 0, 0] }),
      ),
      part(cyl(7, 4, 2.2, 36), { c: '#a8b8e8', t: '#ffffff', p: [0, 38, 0] }),
      litP(tor(6.8, 0.1, 6, 60), { c: '#5fe8ff', p: [0, 40.5, 0], r: [Math.PI / 2, 0, 0] }),
      litP(tor(6.8, 0.06, 6, 60), { c: '#ff8fd8', p: [0, 39.8, 0], r: [Math.PI / 2, 0, 0] }),
      ...range(16).map((i) =>
        part(cyl(0.05, 0.05, 1.5, 6), { c: '#ffffff', p: [Math.cos(i * 0.3927) * 6.8, 39.8, Math.sin(i * 0.3927) * 6.8] }),
      ),
      part(cyl(0.5, 0.9, 7.5, 14), { c: '#8fb0f8', t: '#ffffff', p: [0, 42.6, 0] }),
      litP(cone(0.4, 8, 10), { c: '#ff8fd8', p: [0, 50, 0] }),
    ],
    ...HTOW,
  );
  col(...HTOW, 4.9, 5 + 36);
  // 灯台は、そのまま 光のドームで まもられている
  put(3, lightP(0), ...HLH);
  addCollider(DIM.star.x + HLH[0], HLH[1], 4.3, y(...HLH) + LHH - 1.4);
  put(
    3,
    [
      part(cyl(11, 11.6, 0.5, 48), { c: '#b8c4e8', t: '#f0f4ff', p: [0, 0.05, 0] }),
      litP(tor(10.5, 0.2, 8, 64), { c: '#ffd86a', p: [0, 0.4, 0], r: [Math.PI / 2, 0, 0] }),
      ...range(8).map((i) =>
        litP(cyl(0.16, 0.16, 3.4, 8), {
          c: '#ffd86a',
          p: [Math.cos((i + 0.5) * 0.785) * 10.5, 1.8, Math.sin((i + 0.5) * 0.785) * 10.5],
        }),
      ),
    ],
    ...HLH,
  );
  // 発着場
  put(
    4,
    [
      part(cyl(8, 8.6, 0.5, 40), { c: '#8a9ac8', t: '#dfe8ff', p: [0, 0.05, 0] }),
      litP(tor(6.6, 0.17, 8, 52), { c: '#8affc0', p: [0, 0.34, 0], r: [Math.PI / 2, 0, 0] }),
      litP(tor(4.2, 0.1, 8, 40), { c: '#5fe8ff', p: [0, 0.34, 0], r: [Math.PI / 2, 0, 0] }),
    ],
    HLAND[0],
    HLAND[1] + 6,
  );
  sec.forEach((q, i) => {
    const a = M_('#ffffff', { v: 1, r: 0.35, m: 0.1 }).clone(),
      b = new T.MeshBasicMaterial({ vertexColors: true }),
      s = new T.Mesh(merge(q.s), a),
      l = new T.Mesh(merge(q.l), b);
    s.receiveShadow = true; // 影は かるくするため、うけるだけ
    g.add(s, l);
    CITY7[i] = { s, l, a, b, v: 1 };
  });
  // 空とぶ車
  car7 = new T.InstancedMesh(
    merge([
      part(sph(0.9, 16, 10), { c: '#ffffff', s: [0.85, 0.42, 1.7] }),
      part(sph(0.55, 14, 9), { c: '#4f9ae0', t: '#c8f0ff', p: [0, 0.28, 0.1], s: [0.9, 0.65, 1.2] }),
      ...LR((s) => part(sph(0.16, 8, 6), { c: '#fff6c0', k: 1.7, p: [s * 0.42, 0, 1.4] })),
      ...LR((s) => part(sph(0.16, 8, 6), { c: '#ff6a8a', k: 1.6, p: [s * 0.42, 0, -1.4] })),
    ]),
    M_('#ffffff', { v: 1, e: 0.25, ec: '#8fb0ff' }),
    CARN,
  );
  range(CARN).forEach((i) => car7.setColorAt(i, C(['#ffffff', '#ffd0e8', '#c8fff0', '#fff0b8', '#d0d0ff'][i % 5])));
  car7.frustumCulled = false;
  g.add(car7);
  lamp7.now = lampM(1);
  lamp7.now.position.set(HLH[0], y(...HLH) + LHH + 0.9, HLH[1]);
  g.add(lamp7.now);
  // 博物館の まわる光のかべ
  ex7.wall = WALL7.map(([R, gap, , c]) => {
    const m = new T.Mesh(
      new T.CylinderGeometry(R, R, 3.6, 72, 1, true, gap, TAU - gap * 2),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { t: U.time, c: { value: C(c) } },
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 v;uniform float t;uniform vec3 c;void main(){float l=step(.72,fract(v.y*7.+t*.4))*.5+.32;float e=smoothstep(.02,.0,v.x)+smoothstep(.98,1.,v.x);gl_FragColor=vec4(mix(c,vec3(1.),e*.8)*1.25,min(1.,l+e)*smoothstep(1.,.8,v.y));}',
      }),
    );
    m.position.set(HMUS[0], y(...HMUS) + 2.1, HMUS[1]);
    g.add(m);
    return m;
  });
  // 光の木（むかしに たねを うえると、現代に あらわれる）
  ex7.tree = new T.Mesh(
    merge([
      ...limb([0, 0, 0], [0.4, 4, 0.2], 0.9, 0.6, '#d8ccf8', '#ffffff'),
      ...limb([0.4, 4, 0.2], [0, 8, 0], 0.6, 0.4, '#d8ccf8', '#ffffff'),
      ...range(7).flatMap((i) =>
        limb(
          [0.2, 5 + (i % 3), 0],
          [Math.cos(i * 0.9) * 4.4, 8.6 + (i % 3) * 0.9, Math.sin(i * 0.9) * 4.4],
          0.32,
          0.16,
          '#d8ccf8',
          '#ffffff',
        ),
      ),
      ...range(26).map((i) => {
        const a = i * 2.4,
          d = 1.2 + (i % 6) * 0.95;
        return part(new T.IcosahedronGeometry(1.25, 1), {
          c: NEON[i % 5],
          t: '#ffffff',
          k: 1.15,
          p: [Math.cos(a) * d, 9.2 + Math.cos(d * 0.5) * 2.1, Math.sin(a) * d],
          s: [1, 0.75, 1],
        });
      }),
    ]),
    M_('#ffffff', { v: 1, e: 0.4, ec: '#b8a0ff' }),
  );
  ex7.tree.castShadow = true;
  ex7.tree.position.set(HSEED[0], y(...HSEED), HSEED[1]);
  g.add(ex7.tree);
}

// ---- 千年まえの村 ----
const tentP = (c, t) => [
  part(cone(3, 3.8, 9), { c, t, p: [0, 1.9, 0] }),
  part(cone(0.85, 2.1, 3), { c: '#3a2a3a', p: [0, 1, 2.35], s: [1, 1, 0.5] }),
  ...range(3).map((i) =>
    part(cyl(0.07, 0.07, 1.4, 5), {
      c: '#8a6a4a',
      p: [Math.cos(i * 2.1) * 0.24, 4, Math.sin(i * 2.1) * 0.24],
      r: [Math.sin(i * 2.1) * 0.35, 0, -Math.cos(i * 2.1) * 0.35],
    }),
  ),
  part(tor(2.92, 0.1, 6, 26), { c: '#fff0d0', p: [0, 0.35, 0], r: [Math.PI / 2, 0, 0] }),
];
const coralTreeP = (c, t, i) => [
  ...limb([0, 0, 0], [0.25, 1.9, 0], 0.34, 0.22, '#5a4a7a', '#8a78a8'),
  ...range(4).flatMap((q) => {
    const a = q * 1.57 + i,
      e = [Math.cos(a) * 1.3, 3.2 + (q % 2) * 0.7, Math.sin(a) * 1.3];
    return [
      ...limb([0.25, 1.8, 0], e, 0.18, 0.1, '#5a4a7a', '#8a78a8'),
      part(sph(0.85, 14, 9), { c, t, p: [e[0], e[1] + 0.2, e[2]], s: [1, 0.55, 1] }),
    ];
  }),
];
const VTENT = [
  [-15, 2, '#c8784a', '#f0c088'],
  [-13, 20, '#8a6ab0', '#d0b8ec'],
  [14, 0, '#4f9a8a', '#b0e8d0'],
  [16, 19, '#c89a4a', '#f8e0a0'],
  [2, -14, '#b05a6a', '#f0b0b8'],
];
function dressStar0({ g, put, col, y }) {
  VTENT.forEach(([x, z, c, t]) => {
    put(tentP(c, t), x, z, Math.atan2(HPLZ[0] - x, HPLZ[1] - z));
    col(x, z, 2.7);
  });
  put(
    [
      ...range(10).map((i) =>
        part(sph(0.42, 8, 6), {
          c: '#8a8498',
          t: '#c0bccc',
          p: [Math.cos(i * 0.628) * 1.6, 0.15, Math.sin(i * 0.628) * 1.6],
          s: [1, 0.7, 1],
        }),
      ),
      ...range(4).map((i) => part(cyl(0.13, 0.15, 1.9, 7), { c: '#7a4a2c', p: [0, 0.35, 0], r: [1.25, i * 0.785, 0] })),
      litP(cone(0.62, 1.7, 9), { c: '#ff7a2a', t: '#ffe27a', p: [0, 1, 0] }),
    ],
    ...HPLZ,
  );
  col(...HPLZ, 1.8);
  put(lightP(1), ...HLH);
  col(...HLH, 4.3, y(...HLH) + LHH - 1.4);
  platforms.push({ x: DIM.star0.x + HLH[0], z: HLH[1], y: y(...HLH) + LHH - 0.95, r: 3.7 });
  // つんである石と、つくりかけの道具
  put(
    [
      ...range(9).map((i) =>
        part(box(1.5, 0.9, 1), {
          c: '#a89a88',
          t: '#cfc0a8',
          p: [(i % 3) * 1.7 - 1.7, 0.45 + Math.floor(i / 5) * 0.92, (i % 2) * 1.2],
          r: [0, i * 0.4, 0],
        }),
      ),
      part(box(3.4, 0.25, 1.4), { c: '#8a6a4a', t: '#c49a68', p: [5, 0.8, 0] }),
      ...LR((s) => part(tor(0.6, 0.14, 7, 18), { c: '#6a4a30', p: [5, 0.6, s * 0.8] })),
    ],
    10,
    -88,
    0.4,
  );
  // 乗ってきた ロケット。いまは みんなの倉庫
  put(
    rocketP().map((q) => q.scale(1.25, 1.25, 1.25)),
    HLAND[0] + 20,
    HLAND[1] - 6,
    0.5,
  );
  col(HLAND[0] + 20, HLAND[1] - 6, 2.8);
  // 畑: ちいさな めばえ
  put(
    range(30).flatMap((i) => [
      part(sph(0.4, 8, 5), { c: '#6a4a3a', p: [(i % 6) * 1.7 - 4.3, 0, Math.floor(i / 6) * 1.7 - 3.4], s: [1.6, 0.35, 1] }),
      part(cone(0.13, 0.5, 5), { c: '#6fc48a', t: '#c8f0a0', p: [(i % 6) * 1.7 - 4.3, 0.35, Math.floor(i / 6) * 1.7 - 3.4] }),
    ]),
    34,
    16,
    0.3,
  );
  const r = rng(1021),
    keep = [
      [...HPLZ, 27],
      [...HLAND, 14],
      [...HLH, 20],
      [...HSEED, 13],
      [...HPOND, 22],
      [34, 16, 9],
      [20, 102, 7],
    ];
  for (let i = 0, q = 0; i < 95 && q < 5000; q++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * 134,
      x = Math.cos(a) * d,
      z = Math.sin(a) * d;
    if (keep.some(([cx, cz, w]) => hyp(x - cx, z - cz) < w) || (Math.abs(x) < 6 && z > 0) || y(x, z) < 0.6) continue;
    const s = 0.8 + r() * 0.8,
      k = i % 5;
    if (k < 2)
      put(
        coralTreeP(
          ...[
            ['#4fb0a8', '#b0f4e0'],
            ['#8a6ad0', '#d8c0ff'],
            ['#d06a9a', '#ffc8e0'],
          ][i % 3],
          i,
        ),
        x,
        z,
        a,
        s,
      ),
        col(x, z, 0.4 * s);
    else if (k == 2)
      put(
        crystalP(
          ...[
            ['#5fd8f0', '#e0ffff'],
            ['#b08af0', '#f0e4ff'],
          ][i % 2],
          4,
        ),
        x,
        z,
        a,
        s * 0.7,
      ),
        col(x, z, 0.6);
    else if (k == 3)
      put([part(new T.DodecahedronGeometry(1), { c: '#6a6488', t: '#a8a0c0', p: [0, 0.35, 0], s: [1.2, 0.75, 1] })], x, z, a, s),
        col(x, z, s);
    else
      put(
        range(6).map((j) =>
          part(cone(0.1, 1.1, 5), {
            c: '#3f8a8a',
            t: '#a0f0d0',
            p: [Math.cos(j) * 0.25, 0.45, Math.sin(j) * 0.25],
            r: [Math.sin(j) * 0.4, 0, -Math.cos(j) * 0.4],
          }),
        ),
        x,
        z,
        a,
        s,
      );
    keep.push([x, z, 2.6]);
    i++;
  }
  lamp7.old = lampM(0);
  lamp7.old.position.set(HLH[0], y(...HLH) + LHH + 0.9, HLH[1]);
  g.add(lamp7.old);
  ex7.seed = new T.Mesh(
    merge([
      part(sph(0.55, 12, 7), { c: '#6a4a3a', t: '#9a7a5a', s: [1.5, 0.45, 1.5] }),
      ...limb([0, 0.1, 0], [0.05, 1, 0], 0.07, 0.05, '#a8f0c0'),
      ...LR((s) =>
        part(sph(0.26, 12, 8), {
          c: '#a8a0ff',
          t: '#f0fff8',
          k: 1.3,
          p: [s * 0.27, 1.05, 0],
          s: [1.2, 0.3, 0.7],
          r: [0, 0, s * 0.45],
        }),
      ),
    ]),
    propMat,
  );
  ex7.seed.position.set(HSEED[0], y(...HSEED), HSEED[1]);
  g.add(ex7.seed);
}
const DRESS7 = { star: dressStar, star0: dressStar0 };

// ---- 空と光 ----
const LIT7 = { v: 1 }; // 都市の あかり（0 で ぜんぶ消える）
function light7(k, dt) {
  const now = k == 'star',
    f = scene.fog;
  U.night.value = now ? 0.82 : 0.95;
  U.cloud.value = -2;
  U.dusk.value = 0;
  U.rainbow.value = 0;
  sky.visible = true;
  const w = now ? LIT7.v : S.mini.h9 ? 1 : 0.55;
  U.sunDir.value.set(0.5, 0.7, 0.45).normalize();
  U.zen.value.set(now ? '#101a4a' : '#0a0a30');
  U.hor.value.set(now ? '#4a5fb8' : '#4a3a7a').lerp(_c2.set('#1a1638'), now ? 1 - w : 0);
  f.color.copy(U.hor.value).lerp(_c2.set('#1a1c48'), 0.35);
  f.density = U.fogD.value = now ? 0.0042 : 0.0055;
  hemi.color.set(now ? '#c8dcff' : '#b0b0f0');
  hemi.groundColor.set(now ? '#8a86d0' : '#8a6a90');
  hemi.intensity = (now ? 1.7 : 1.35) * lerp(0.55, 1, w);
  sun.color.set(now ? '#dfe8ff' : '#e0d0ff');
  sun.intensity = (now ? 1.9 : 1.5) * lerp(0.5, 1, w);
  sun.position.set(sun.target.position.x + 60, sun.target.position.y + 84, sun.target.position.z + 54);
  if (!bigp7) {
    // 輪のある となりの星と、ふたつの月
    bigp7 = new T.Group();
    const m = new T.Mesh(
        new T.SphereGeometry(105, 44, 28),
        new T.ShaderMaterial({
          vertexShader:
            'varying vec3 n,q;void main(){n=normal;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `varying vec3 n,q;${GLSL_NOISE}
void main(){float b=fb(vec2(q.y*.05+fb(q.xz*.02)*.8,q.y*.012));vec3 c=mix(vec3(.95,.62,.72),vec3(.98,.86,.7),b);c=mix(c,vec3(.62,.46,.78),smoothstep(.45,.7,fb(vec2(q.y*.11,3.))));float l=smoothstep(-.25,.8,dot(n,normalize(vec3(.6,.35,.7))));gl_FragColor=vec4(c*(.18+l*.95),1.);}`,
        }),
      ),
      r = new T.Mesh(
        new T.RingGeometry(135, 218, 90, 1),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          vertexShader: 'varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'varying vec3 q;void main(){float r=(length(q)-135.)/83.;float a=(.35+.3*sin(r*38.)+.2*sin(r*91.))*smoothstep(0.,.08,r)*smoothstep(1.,.86,r)*step(.05,abs(r-.62));gl_FragColor=vec4(1.,.88,.82,a*.75);}',
        }),
      ),
      moon = (s, c) => new T.Mesh(new T.SphereGeometry(s, 24, 16), new T.MeshBasicMaterial({ color: c, fog: false })),
      a = moon(17, '#dff0ff'),
      b = moon(9, '#ffd8c0');
    r.rotation.set(1.25, 0.35, 0);
    a.position.set(330, 40, 90);
    b.position.set(420, -60, 60);
    bigp7.add(m, r, a, b);
    scene.add(bigp7);
  }
  bigp7.position.set(cam.position.x - 380, cam.position.y + 300, cam.position.z - 850);
}
const _m7 = new T.Matrix4(),
  _q7 = new T.Quaternion(),
  _e7 = new T.Euler();
// 博物館のかべ: [半径, すきまの半分, 速さ, 色]
const WALL7 = [
  [13.4, 0.36, 5.2, '#5fe8ff'],
  [9.4, 0.42, -6.1, '#ff8fd8'],
  [5.4, 0.55, 7.2, '#ffd86a'],
];
const wallA = (i) => U.time.value * WALL7[i][2] + i * 2;
function stepStar(dt, t) {
  const k = dimOf(P.ride?.dim ? cam.position.x : P.pos.x),
    w = U.time.value;
  if (bigp7) bigp7.visible = k == 'star' || k == 'star0';
  if (k == 'star' && CITY7.length) {
    // 空とぶ車
    range(CARN).forEach((i) => {
      const L = i % 8,
        k = (i / CARN) * TAU;
      if (L < 5) {
        // 環状の 空の道
        const [R, h, v] = CARL[L],
          a = k * 5 + (w * v) / R;
        _v.set(Math.cos(a) * R, h + Math.sin(w * 1.3 + i) * 0.4, Math.sin(a) * R);
        _q7.setFromEuler(_e7.set(0, -a + (v > 0 ? 0 : Math.PI), 0));
      } else {
        // 大通りの 上を まっすぐ
        const s = i % 2 ? 1 : -1,
          u = ((((k * 60 + w * 21 * s) % 240) + 240) % 240) - 120;
        if (L == 5) _v.set(s * 2.6, 15 + (i % 3) * 5, u), _q7.setFromEuler(_e7.set(0, s > 0 ? 0 : Math.PI, 0));
        else _v.set(u, 12.5 + (i % 3) * 6 + (L - 6) * 14, 14 + s * 1.8), _q7.setFromEuler(_e7.set(0, (s * Math.PI) / 2, 0));
      }
      car7.setMatrixAt(i, _m7.compose(_v, _q7, LIT7.v > (i % 5) / 5 + 0.05 ? _s1 : _z7));
    });
    car7.instanceMatrix.needsUpdate = true;
    // 区画の あかり。消えかけは、すきとおる
    CITY7.forEach((c, i) => {
      const v = clamp(LIT7.v * 5 - [4, 1, 2, 0, 3][i]);
      c.v = lerp(c.v, v, Math.min(1, dt * 1.6));
      const gh = i == 3 ? 1 : c.v; // 灯台だけは のこる
      const fl = c.v > 0.03 && c.v < 0.97 ? 0.75 + 0.25 * Math.sin(t * 23 + i) : 1;
      if (c.a.transparent != gh < 0.99) {
        c.a.transparent = c.b.transparent = gh < 0.99;
        c.a.needsUpdate = c.b.needsUpdate = true;
      }
      c.a.opacity = lerp(0.16, 1, gh);
      c.b.opacity = lerp(0.05, 1, gh) * fl;
      c.b.color.setScalar(1.15 * c.v * fl + 0.05);
    });
    ex7.wall.forEach((m, i) => ((m.rotation.y = wallA(i)), (m.visible = LIT7.v > 0.5)));
    ex7.tree.visible = !!S.mini.h8s;
    lamp7.now.visible = LIT7.v > 0.02;
    lamp7.now.r.rotation.y = w * 0.5;
  }
  if (k == 'star0' && lamp7.old) {
    lamp7.old.visible = !!(S.mini.h9 && !(st('h10') == 1 || st('h11') == 1 || st('h12') == 1 || (st('h13') == 1 && !S.mini.h13)));
    lamp7.old.r.rotation.y = w * 0.5;
    ex7.seed.visible = !!S.mini.h8s;
    if (Math.random() < dt * 9) {
      const p = H0(...HPLZ, 1.5);
      if (!frozen() && p.distanceTo(P.pos) < 60) puff(p, 1, ['#ffb84a', '#ff7a3a'], { s: 0.5, vy: 2, g: -0.4, l: 1.4, sz: 0.2 });
    }
  }
}
const _z7 = V3(0.001, 0.001, 0.001);

// ---- 生きもの・魚・素材 ----
Object.assign(BEAST, {
  // ロボねずみ
  robone: (a, b) => [
    part(sph(0.34, 18, 12), { c: a, t: '#ffffff', p: [0, 0.36, 0], s: [0.9, 0.85, 1.2] }),
    ...LR((s) => [
      part(cyl(0.17, 0.17, 0.06, 18), { c: b, t: '#ffffff', k: 1.2, p: [s * 0.24, 0.66, 0.14], r: [Math.PI / 2, 0, 0] }),
      part(tor(0.13, 0.055, 8, 16), { c: '#4a5a8a', p: [s * 0.24, 0.14, 0.05], r: [0, Math.PI / 2, 0] }),
      part(sph(0.07, 10, 8), { c: '#5fe8ff', k: 1.7, p: [s * 0.13, 0.44, 0.37] }),
    ]),
    part(sph(0.05, 8, 6), { c: '#ff8fb8', k: 1.3, p: [0, 0.34, 0.43] }),
    ...range(5).map((i) =>
      part(sph(0.045, 8, 6), { c: i % 2 ? b : '#ffffff', k: 1.2, p: [0, 0.34 + i * 0.05, -0.42 - i * 0.075] }),
    ),
    part(sph(0.08, 10, 8), { c: '#ffd86a', k: 1.6, p: [0, 0.62, -0.8] }),
  ],
  // もこもこ 星ひつじ
  hoshiko: (a, b) => [
    ...LR((s) => [1, -1].flatMap((q) => limb([s * 0.17, 0.04, q * 0.2], [s * 0.16, 0.3, q * 0.18], 0.05, 0.055, '#5a4a7a'))),
    ...range(15).map((i) => {
      const u = 1 - (i / 14) * 1.7,
        q = Math.sqrt(Math.max(0, 1 - u * u)),
        w = i * 2.4;
      return bl(0.2, i % 3 ? a : b, [Math.cos(w) * q * 0.27, 0.5 + u * 0.22, Math.sin(w) * q * 0.36], 1, '#ffffff');
    }),
    bl(0.17, '#5a4a7a', [0, 0.62, 0.45], [0.9, 1, 1]),
    ...LR((s) => [
      bl(0.06, '#5a4a7a', [s * 0.19, 0.66, 0.4], [1.5, 0.6, 0.6]),
      part(cone(0.04, 0.2, 7), { c: '#ffe27a', k: 1.4, p: [s * 0.08, 0.83, 0.42], r: [0, 0, -s * 0.25] }),
    ]),
    ...eyes(0.08, 0.65, 0.59, 0.034),
  ],
});
BEAST.neongitsu = BEAST.kitsune;
BEAST.yoshika = BEAST.shika;
Object.assign(CRIT, {
  robone: [
    'ロボねずみ',
    'star',
    '',
    '',
    '',
    'beast',
    '#c8d8f8',
    '#ff8fd8',
    'みやこの おそうじやさん。しっぽの先で じゅうでんする',
  ],
  neongitsu: ['ネオンギツネ', 'star', '', '', '', 'beast', '#5f7af0', '#8affe8', 'ビルのあかりを あびて、毛が光るようになった'],
  holochou: [
    'ホログラムちょう',
    'star',
    '',
    '',
    '',
    'fly',
    '#5fe8ff',
    '#ffb0f0',
    'さわると すりぬける。でも、なつくと 肩にとまる',
  ],
  hoshiko: ['ほしの こひつじ', 'star0', '', '', '', 'beast', '#e8dcff', '#c8f0ff', '毛のなかで、小さな光が ねむっている'],
  yoshika: ['よるしか', 'star0', '', '', '', 'beast', '#6a5ab8', '#a8f0e8', 'ながい夜を、せなかの もようで てらして歩く'],
  yorumushi: ['よるの ともしび', 'star0', '', '', '', 'glow', '#ffd86a', '#8a6ad0', 'ウルの灯台を見て、まねして光りはじめた'],
});
Object.assign(FISH, {
  neontetra: ['ネオンすいすい', 'star', '', '', '', 2, [8, 24], '#3f7af0', '#8affe8', 'slim', 'みやこの池を、光の線になって泳ぐ'],
  holomanta: [
    'ホロマンタ',
    'star',
    '',
    '',
    '',
    4,
    [180, 420],
    '#6a5af0',
    '#ffb0f0',
    'ray',
    '水からとび出すと、空まで およいでいく……ように見える',
  ],
  yozora: [
    'よぞらウオ',
    'star0',
    '',
    '',
    '',
    2,
    [15, 45],
    '#2f2f7a',
    '#fff0a8',
    'round',
    'うろこに、むかしの星空が うつっている',
  ],
  mikanama: ['みかづきナマズ', 'star0', '', '', '', 3, [60, 160], '#5a5a9a', '#ffe8a0', 'cat', 'ひげの先が、みかづきの かたち'],
});
Object.assign(MAT, {
  suisho: ['ほしの すいしょう', '#6fd0f8', '#f0ffff', 'star0', 3, 2, 6, 4, 'crystal'],
  hoshike: ['ほしの こけ', '#5fc4a0', '#d8ffe0', 'star0', 2, 4, 2, 3, 'tuft'],
  neon: ['ネオンガラス', '#ff8fe0', '#c8f8ff', 'star', 3, 3, 6, 3, 'crystal'],
  haguruma: ['ひかる はぐるま', '#ffd86a', '#8ff0ff', 'star', 3, 2, 4, 6, 'gear'],
});
MFORM.gear = (a, b) => [
  part(tor(0.27, 0.09, 8, 26), { c: a, t: b, k: 1.2, p: [0, 0.42, 0] }),
  ...range(8).map((i) =>
    part(box(0.12, 0.14, 0.14), {
      c: a,
      t: b,
      k: 1.2,
      p: [Math.cos(i * 0.785) * 0.4, 0.42 + Math.sin(i * 0.785) * 0.4, 0],
      r: [0, 0, i * 0.785],
    }),
  ),
  part(sph(0.1, 12, 8), { c: b, k: 1.4, p: [0, 0.42, 0] }),
];
MAT.ishi[3] += ' star0';
Object.assign(PROD, {
  p20: ['ほしあかりの ランプ', 'lamp', ['suisho', 'suisho', 'hoshike']],
  p21: ['みらいの くるま', 'toy', ['haguruma', 'haguruma', 'neon']],
});
BOOKGOAL[BOOKGOAL.length - 1][0] = Object.keys(FISH).filter((k) => !isLeg(k)).length + Object.keys(CRIT).length;
