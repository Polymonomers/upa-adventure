'use strict';
// ガチャと フィギュア: 1回 しんじゅ100。あつめた フィギュアは、おうちの「フィギュアの たな」に かざって、ひろい画面で ながめられる
const GCP = { x: 105, z: 222, a: 0.1, cost: 100, pity: 60 };
const freshGc = () => ({ gc: { n: 0, tk: 0, m: 0, g: 0, own: {} } }); // n: まわした 回数、tk: 当たり券、m: 券が 出ていない 回数、g: たなを もらった
function cleanGc(o, f, num, obj) {
  Object.assign(f, freshGc());
  const d = obj(o.gc);
  for (const [k, m] of [
    ['n', 1e6],
    ['tk', 999],
    ['m', 999],
    ['g', 2],
  ])
    f.gc[k] = Math.round(num(d[k], 0, m, 0));
  for (const k in obj(d.own))
    if (Object.prototype.hasOwnProperty.call(FIG, k)) f.gc.own[k] = Math.round(num(d.own[k], 1, 9999, 1));
}
const cleanShelf = (v) =>
  range(9).map((i) => (typeof v[i] == 'string' && Object.prototype.hasOwnProperty.call(FIG, v[i]) ? v[i] : ''));
// ---- たりなかった 色 ---- うぱは お店で。赤ちゃんは、その色の子が 島のどこかに いる
Object.assign(SKINS, {
  ichigo: { n: 'いちごみるく', b: '#f2606c', y: '#ffe9e4', g: '#4fae58', d: '#d9404f' },
  matcha: { n: 'まっちゃ', b: '#a9c86a', y: '#f6f8dc', g: '#7a5236', d: '#8fb050' },
  budou: { n: 'ぶどう', b: '#8a5fd0', y: '#ecdcff', g: '#6fd08a', d: '#7248b8' },
  kuro: { n: 'くろまめ', b: '#4a4650', y: '#d8d0d8', g: '#ff6f91', d: '#37333c' },
});
for (const k of ['ichigo', 'matcha', 'budou', 'kuro']) ITEMS[k] = { n: SKINS[k].n, s: 'skin', price: 130 };
// ---- フィギュアの 一覧 ---- key: [名前, レア度 0〜2, シリーズ]
const GSER = { n: 'なかま', c: '生きもの', m: 'まちと モノ', h: 'うぱ', x: 'でんせつ', s: 'シークレット' },
  GRAR = ['ノーマル', 'レア', 'シークレット'],
  GRC = ['#8fd0e0', '#b48af0', '#ffc83a'],
  // シークレットの ぬりかえ [名前, もとの 形, くらい色, まん中, あかるい色]
  GSEC = {
    s_gold: ['黄金の うぱ', 'o_king', '#8a5206', '#f7a91a', '#ffe06a'],
    s_plat: ['プラチナの うぱ', 'o_hime', '#59637a', '#aab6cc', '#eef3fb'],
    s_niji: ['にじいろの うぱ', 'h_pink', '', '', ''],
    s_momo: ['黄金の モモ', 'n_momo', '#8a5206', '#f7a91a', '#ffe06a'],
    s_uru: ['ほしぞらの ウル', 'n_uru', '#14164a', '#3a41a6', '#8e96f2'],
    s_kyu: ['水晶の きゅうび', 'x_kyubi', '#2f78c0', '#74c4f4', '#d2f3ff'],
    s_ryu: ['黄金の こどもリュウ', 'x_ryu', '#8a5206', '#f7a91a', '#ffe06a'],
    s_yume: ['にじいろの ユメル', 'x_yume', '', '', ''],
    s_par: ['さくら色の パルル', 'x_par', '#a8405f', '#f78aae', '#ffd2e0'],
    s_moc: ['月光の モチヅキ', 'x_moc', '#4a529c', '#9aa6f0', '#e2e6ff'],
    s_per: ['黄金の ペロン', 'x_per', '#8a5206', '#f7a91a', '#ffe06a'],
    s_dino: ['水晶の 子トリケラ', 'c_torike', '#1f8a74', '#5fd6b4', '#c0f9e6'],
  },
  // きせかえうぱ [名前, 色, 衣装…]
  GCOS = {
    o_king: ['王さま うぱ', 'pink', 'crown', 'cape'],
    o_hime: ['おひめさま うぱ', 'opal', 'icecrown', 'butter'],
    o_umi: ['セーラー うぱ', 'blue', 'sailor', 'shades'],
    o_tan: ['たんけん うぱ', 'gold', 'explorer', 'pack'],
    o_majo: ['まほうつかい うぱ', 'lav', 'witch', 'angel'],
    o_ame: ['あめふり うぱ', 'mint', 'rain', 'frogh'],
    o_ryu: ['リュウの うぱ', 'flame', 'horns', 'dragonw'],
    o_mori: ['森の うぱ', 'matcha', 'acorn', 'shell'],
  },
  FIG = {};
{
  const add = (k, n, r, s) => (FIG[k] = [n.replace(/（.*?）/g, '').trim(), r, s]),
    all = (p, T_, L, r, s) => L.split(' ').forEach((k) => T_[k] && add(p + k, T_[k][0], r, s));
  for (const k of 'momo tanu kero kame hoo mogu kon kani pen hari maru lulu yuki hino mina moku haku pyu toma doril gon mama mii luna popo dice moro sai piko'.split(
    ' ',
  ))
    if (NPCS[k]) add('n_' + k, NPCS[k].n, 0, 'n');
  for (const k of ['mofu', 'stella', 'uru', 'wakka', 'nagi']) if (NPCS[k]) add('n_' + k, NPCS[k].n, 1, 'n');
  all(
    'c_',
    CRIT,
    'kabuto tentou usagi risu ama fukuro yadokari hachi pengin kurage tatsu tanuki kitsune shika iruka capy chame tako shiro hitsuji torike stego brachio takoboshi',
    0,
    'c',
  );
  all('f_', FISH, 'koi fugu kakure maguro manta mendako', 0, 'c');
  all('f_', FISH, 'jinbei chouchin megalo', 1, 'c');
  all('t_', YPROP, 'sakura pine palm mush cactus icecry', 0, 'm');
  all('u_', FURN, 'teddy cake globe toro fountain radio alarm fruit tea lantern', 0, 'm');
  all('d_', DISH, 'pan pizza curry feast', 0, 'm');
  all('b_', FAC, 'cafe clock tower kinoh post', 0, 'm');
  all('b_', FAC, 'castle wheel', 1, 'm');
  for (const k of ['pink', 'blue', 'mint', 'gold', 'night', 'uru', 'choco', 'ichigo'])
    add('h_' + k, 'うぱ ' + SKINS[k].n, 0, 'h');
  for (const k in GCOS) add(k, GCOS[k][0], 1, 'h');
  for (const k in MYTH) add(k, MYTH[k][0], 1, 'x');
  for (const k in GSEC) add(k, GSEC[k][0], 2, 's');
}
const FIGN = Object.keys(FIG).length,
  gcHave = () => Object.keys(S.gc.own).length;
// ---- 形 ----
// いくつもの 部品で できた ものを、1つの 形に やきこむ
function gcBake(root) {
  const vis = root.visible;
  root.visible = true;
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    L = [];
  root.traverseVisible((m) => {
    if (!m.isMesh || m.material.visible === false || (m.material.transparent && m.material.opacity < 0.3)) return;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(),
      n = g.attributes.position.count,
      c = m.material.color || C('#ffffff'),
      a = new Float32Array(n * 3),
      s = m.material.vertexColors && g.attributes.color,
      w = inv.clone().multiply(m.matrixWorld),
      B = m.isSkinnedMesh && m.skeleton.bones.map((b) => [inv.clone().multiply(b.matrixWorld), new T.Matrix3(), b.visible]);
    if (B) {
      // 骨で うごく 体: 頂点ごとに 骨の いちへ
      const p = g.attributes.position,
        q = g.attributes.normal,
        I = g.attributes.skinIndex,
        v = V3();
      for (const e of B) e[1].getNormalMatrix(e[0]);
      for (let i = 0; i < n; i++) {
        const e = B[I.getX(i)];
        e[2] ? v.fromBufferAttribute(p, i).applyMatrix4(e[0]) : v.set(0, 0.4, 0);
        p.setXYZ(i, v.x, v.y, v.z);
        v.fromBufferAttribute(q, i).applyMatrix3(e[1]).normalize();
        q.setXYZ(i, v.x, v.y, v.z);
      }
      w.identity();
      g.deleteAttribute('skinIndex');
      g.deleteAttribute('skinWeight');
    }
    for (let i = 0; i < n; i++) a.set(s ? [s.getX(i) * c.r, s.getY(i) * c.g, s.getZ(i) * c.b] : [c.r, c.g, c.b], i * 3);
    if (!g.attributes.normal) g.computeVertexNormals();
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2).fill(0.02), 2));
    g.applyMatrix4(w);
    if (w.determinant() < 0)
      for (const e of ['position', 'normal', 'color']) {
        const v = g.attributes[e].array;
        for (let i = 0; i < n; i += 3)
          for (let j = 0; j < 3; j++) [v[i * 3 + 3 + j], v[i * 3 + 6 + j]] = [v[i * 3 + 6 + j], v[i * 3 + 3 + j]];
      }
    L.push(g);
  });
  root.visible = vis;
  return L;
}
function gcRaw(k) {
  const t = k[0],
    q = k.slice(2);
  if (t == 's') return gcPaint(gcRaw(GSEC[k][1]), GSEC[k]);
  if (t == 'x') return critGeo(k);
  if (t == 'c') return critGeo(q);
  if (t == 'f') {
    // 魚は 短い ささえに のせる
    const g = merge(fishGeo(q));
    g.computeBoundingBox();
    const b = g.boundingBox,
      z = 1.5 / (b.max.z - b.min.z);
    g.scale(z, z, z).rotateY(1.15);
    g.computeBoundingBox();
    const y = 0.28 - g.boundingBox.min.y;
    return [g.translate(0, y, 0), part(cyl(0.05, 0.05, y, 10), { c: '#dfe8ee', p: [0, y / 2, 0] })];
  }
  if (t == 't') {
    // 葉っぱの もよう（uv）は つかわず、色だけで 見せる
    const g = sectors.find((s) => s.t == q).full.clone();
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2).fill(0.02), 2));
    return [g];
  }
  if (t == 'u') return FURN[q][3]();
  if (t == 'd') return dishGeo(q);
  if (t == 'b') return facGeo(q);
  if (t == 'n') return gcBake(NPCS[q].make ? npcs[q].g : critter(NPCS[q].look));
  const h = new Axolotl(),
    o = GCOS[k];
  h.equip('skin', o ? o[1] : q);
  for (const i of o ? o.slice(2) : []) h.equip(ITEMS[i].s, i);
  h.animate(0.016, { speed: 0 });
  for (const e of h.eyes) e.scale.y = 1;
  const L = gcBake(h.g);
  return L;
}
// シークレットの 色: 明るさだけを のこして ぬりかえる。色が からなら にじ
function gcPaint(L, [, , a, b, c]) {
  const A = C(a || '#fff'),
    B = C(b || '#fff'),
    D = C(c || '#fff'),
    q = new T.Color(),
    bx = new T.Box3();
  L = L.map((g) => (g.index ? g.toNonIndexed() : g.clone()));
  L.forEach((g) => (g.computeBoundingBox(), bx.union(g.boundingBox)));
  for (const g of L) {
    const s = g.attributes.color,
      p = g.attributes.position;
    for (let i = 0; i < s.count; i++) {
      const l = Math.sqrt(clamp(s.getX(i) * 0.3 + s.getY(i) * 0.59 + s.getZ(i) * 0.11));
      if (l < 0.2) continue; // 目は そのまま
      if (b) l < 0.55 ? q.copy(A).lerp(B, (l - 0.2) / 0.35) : q.copy(B).lerp(D, clamp((l - 0.55) / 0.42));
      else q.setHSL((((p.getY(i) - bx.min.y) / (bx.max.y - bx.min.y)) * 0.82 + p.getX(i) * 0.06 + 1) % 1, 0.85, 0.42 + l * 0.26);
      s.setXYZ(i, q.r, q.g, q.b);
    }
  }
  return L;
}
// 台つきの 1体。高さは およそ 1.15。lo: たなに かざる かるい形
const figC = new Map();
function figGeo(k, lo) {
  const id = k + (lo ? '_' : '');
  if (figC.has(id)) return figC.get(id);
  if (!lo) for (const [q, g] of figC) if (!q.endsWith('_')) g.dispose(), figC.delete(q); // 大きい形は 1つだけ 持つ
  let L;
  LQ = lo ? 0.5 : 1;
  try {
    L = gcRaw(k);
  } finally {
    LQ = 1;
  }
  const g = merge(L);
  g.computeBoundingBox();
  const b = g.boundingBox,
    s = Math.min(1 / (b.max.y - b.min.y), 1.12 / (b.max.x - b.min.x), 1.05 / (b.max.z - b.min.z)),
    c = GRC[FIG[k][1]],
    r = FIG[k][1];
  g.translate(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2)
    .scale(s, s, s)
    .translate(0, 0.13, 0);
  const o = merge([
    g,
    part(cyl(0.5, 0.54, 0.1, lo ? 24 : 60), { c, t: tn(c, 0.3), p: [0, 0.05, 0] }),
    part(cyl(0.47, 0.5, 0.035, lo ? 24 : 60), { c: r ? '#fff6d8' : '#ffffff', p: [0, 0.115, 0] }),
    ...(r == 2 ? [part(tor(0.52, 0.025, 8, lo ? 24 : 60), { c: '#fff2b0', p: [0, 0.1, 0], r: [Math.PI / 2, 0, 0] })] : []),
  ]);
  g.dispose();
  L.forEach((q) => q.dispose());
  figC.set(id, o);
  return o;
}
// ---- たな ----
const SHW = 2.5,
  SHY = [0.14, 0.92, 1.7];
FURN.figs = [
  'フィギュアの たな',
  60,
  0.8,
  () => [
    part(box(SHW, 2.55, 0.07), { c: '#dff0f4', t: '#ffffff', p: [0, 1.3, -0.3] }),
    ...LR((s) => part(box(0.08, 2.6, 0.72), { c: '#c89468', t: '#e8c49a', p: [s * (SHW / 2), 1.3, 0] })),
    ...[...SHY, 2.52].map((y) => part(box(SHW + 0.08, 0.08, 0.74), { c: '#c89468', t: '#e8c49a', p: [0, y - 0.04, 0] })),
    part(box(SHW + 0.2, 0.1, 0.84), { c: '#b07a50', p: [0, 2.6, 0] }),
    part(star(0.2, 0.08), { c: '#ffd34d', p: [0, 2.85, 0.1] }),
  ],
];
Object.assign(FURN.figs, { cat: 'bed', top: 2.5 });
KMAP.figs = 'shelf';
function figShow(f, g) {
  if (f.k != 'figs' || !f.fg?.some(Boolean)) return g.clone();
  return merge([
    g,
    ...f.fg.flatMap((k, i) =>
      k
        ? [
            figGeo(k, 1)
              .clone()
              .scale(0.55, 0.55, 0.55)
              .translate(((i % 3) - 1) * 0.78, SHY[2 - ((i / 3) | 0)], 0.04),
          ]
        : [],
    ),
  ]);
}
// ---- ながめる 画面 ---- パネルの 中の 小さな 3D
let gcV = null,
  gcA = null, // ガチャの うごき { t, k: 出たもの, u: 画面に 名前を 出した }
  gcSel = '', // ながめている フィギュア
  gcTab = 'n',
  gcSh = null, // いま 見ている たな { f, i: 何番目, pick: えらんでいる }
  gcTk = null; // 当たり券で えらんだ もの
const GCC = ['#ff7a9c', '#5fb8e8', '#ffc83a', '#7fd07a', '#b48af0'];
function gcMachine() {
  // まるい ものを ぎっしり 見せない: まどの 中は 大きな カプセルが 4つだけ
  return [
    part(box(2, 1.25, 1.5), { c: '#f2607c', t: '#ff8aa0', p: [0, 0.68, 0] }),
    part(box(2.1, 0.14, 1.6), { c: '#c8405a', p: [0, 0.07, 0] }),
    part(box(1.9, 1.5, 0.1), { c: '#fff4e0', t: '#ffffff', p: [0, 2.05, -0.62] }),
    ...LR((s) => part(box(0.14, 1.6, 1.44), { c: '#ffffff', t: '#fff0f4', p: [s * 0.93, 2.08, 0] })),
    part(box(2, 0.16, 1.5), { c: '#ffffff', p: [0, 1.36, 0] }),
    part(box(2.16, 0.3, 1.62), { c: '#f2607c', t: '#ff8aa0', p: [0, 2.98, 0] }),
    part(cyl(0.5, 0.5, 0.1, 30), { c: '#ffffff', p: [0.42, 0.86, 0.77], r: [Math.PI / 2, 0, 0], s: [0.72, 1, 0.72] }),
    part(box(0.72, 0.52, 0.12), { c: '#7a2438', p: [-0.45, 0.48, 0.75] }),
    part(box(0.86, 0.1, 0.36), { c: '#ffffff', p: [-0.45, 0.2, 0.88] }),
    part(star(0.42, 0.14), { c: '#ffd34d', p: [0, 3.45, 0.1] }),
    ...LR((s) => part(star(0.2, 0.08), { c: '#ffe27a', p: [s * 0.72, 3.0, 0.84] })),
  ];
}
const gcCaps = (c, s = 1) => [
    part(new T.SphereGeometry(0.42 * s, 28, 12, 0, TAU, 0, Math.PI / 2), { c, t: tn(c, 0.3) }),
    part(new T.SphereGeometry(0.42 * s, 28, 12, 0, TAU, Math.PI / 2, Math.PI / 2), { c: '#ffffff' }),
    part(tor(0.42 * s, 0.03 * s, 8, 32), { c: '#ffffff', r: [Math.PI / 2, 0, 0] }),
  ],
  gcInner = () =>
    [
      [-0.45, 1.86, -0.1, 0],
      [0.45, 1.86, 0.08, 1],
      [0, 2.48, -0.05, 2],
    ].flatMap(([x, y, z, i]) => gcCaps(GCC[i]).map((g) => g.rotateZ(i * 0.9 - 0.6).translate(x, y, z))),
  gcKnob = () => [
    part(cyl(0.2, 0.22, 0.14, 24), { c: '#ffd34d', r: [Math.PI / 2, 0, 0] }),
    part(box(0.56, 0.15, 0.12), { c: '#ffb52e', t: '#ffe27a', p: [0, 0, 0.1] }),
  ];
// 当たり券
const gcTicket = () => [
  part(box(1.3, 0.72, 0.05), { c: '#ffc22e', t: '#fff0a8', p: [0, 0.72, 0] }),
  ...LR((s) => part(cyl(0.11, 0.11, 0.07, 20), { c: '#e89a1e', p: [s * 0.65, 0.72, 0], r: [Math.PI / 2, 0, 0] })),
  ...LR((s) => part(star(0.25, 0.06), { c: '#ff5f86', p: [0, 0.72, s * 0.04] })),
  ...LR((s) => part(star(0.11, 0.05), { c: '#ffffff', p: [s * 0.4, 0.72, 0.04] })),
];
function gcView(el) {
  if (!gcV) {
    const r = new T.WebGLRenderer({ antialias: true, alpha: true }),
      s = new T.Scene(),
      d = r.domElement,
      mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }),
      M = (L, p = s) => {
        const m = new T.Mesh(merge(L), mt);
        p.add(m);
        return m;
      };
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    s.add(new T.HemisphereLight('#ffffff', '#ffe0d4', 2.2));
    for (const [c, i, p] of [
      ['#fff6e6', 2.4, [3, 5, 5]],
      ['#cfe4ff', 1, [-4, 2, -3]],
    ]) {
      const l = new T.DirectionalLight(c, i);
      l.position.set(...p);
      s.add(l);
    }
    const ma = new T.Group();
    M(gcMachine(), ma);
    M(gcInner(), ma);
    const kn = M(gcKnob(), ma);
    kn.position.set(0.42, 0.86, 0.86);
    s.add(ma);
    const cp = new T.Group(),
      cu = new T.Mesh(
        new T.SphereGeometry(0.42, 36, 16, 0, TAU, 0, Math.PI / 2),
        new T.MeshStandardMaterial({ roughness: 0.25, side: T.DoubleSide }),
      ),
      cd = new T.Mesh(
        new T.SphereGeometry(0.42, 36, 16, 0, TAU, Math.PI / 2, Math.PI / 2),
        new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, side: T.DoubleSide }),
      );
    cp.add(cu, cd);
    s.add(cp);
    const st = new T.Group(),
      sg = star(0.13, 0.05);
    for (let i = 0; i < 22; i++) st.add(new T.Mesh(sg, new T.MeshBasicMaterial({ color: GCC[i % 5] })));
    s.add(st);
    const fm = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }));
    s.add(fm);
    gcV = {
      r,
      s,
      d,
      ma,
      kn,
      cp,
      cu,
      cd,
      st,
      fm,
      c: new T.PerspectiveCamera(30, 1, 0.1, 60),
      yaw: 0.5,
      pit: 0.12,
      zm: 1,
      k: '',
      pt: new Map(),
    };
    d.style.touchAction = 'none';
    d.onpointerdown = (e) => {
      d.setPointerCapture?.(e.pointerId);
      gcV.pt.set(e.pointerId, [e.clientX, e.clientY]);
      gcV.hold = 1;
      if (gcA && gcA.t > 0.3 && gcA.t < 2.3) gcA.t = 2.3; // さわると 早おくり
    };
    d.onpointermove = (e) => {
      const p = gcV.pt.get(e.pointerId);
      if (!p) return;
      const o = [...gcV.pt.entries()].find(([i]) => i != e.pointerId)?.[1];
      if (o) {
        const a = hyp(p[0] - o[0], p[1] - o[1]),
          b = hyp(e.clientX - o[0], e.clientY - o[1]);
        if (a > 5) gcZoom(b / a);
      } else {
        gcV.yaw -= (e.clientX - p[0]) * 0.011;
        gcV.pit = clamp(gcV.pit + (e.clientY - p[1]) * 0.008, -0.5, 1.3);
      }
      p[0] = e.clientX;
      p[1] = e.clientY;
    };
    d.onpointerup = d.onpointercancel = (e) => (gcV.pt.delete(e.pointerId), (gcV.hold = gcV.pt.size ? 1 : 0), (gcV.idle = 0));
    d.addEventListener('wheel', (e) => (e.preventDefault(), gcZoom(e.deltaY < 0 ? 1.12 : 0.89)), { passive: false });
  }
  el.prepend(gcV.d);
  gcV.el = el;
}
const gcZoom = (f) => (gcV.zm = clamp(gcV.zm * f, 0.7, 4));
function gcFig(k) {
  if (gcV.k == k) return;
  gcV.k = k;
  if (gcV.tg) gcV.tg.dispose(), (gcV.tg = null);
  gcV.fm.geometry = k == 'ticket' ? (gcV.tg = merge(gcTicket())) : figGeo(k);
  const m = gcV.fm.material,
    s = k != 'ticket' && FIG[k][1] == 2;
  m.roughness = s || k == 'ticket' ? 0.24 : 0.5;
  m.metalness = s ? 0.15 : 0;
}
function gcStep(dt) {
  if (!gcV?.d.isConnected) return;
  const v = gcV,
    w = v.el.clientWidth,
    h = v.el.clientHeight;
  if (!w) return;
  if (v.w != w || v.h != h) v.r.setSize((v.w = w), (v.h = h)), (v.c.aspect = w / h), v.c.updateProjectionMatrix();
  v.t = (v.t || 0) + dt;
  const t = v.t,
    F = v.fm,
    a = gcA,
    wide = Math.max(1, 1.15 / v.c.aspect);
  if (panel != 'gacha') {
    // フィギュアを ながめる
    v.ma.visible = v.cp.visible = v.st.visible = false;
    F.visible = true;
    F.position.set(0, 0, 0);
    F.scale.setScalar(1);
    F.rotation.y = 0;
    v.idle = (v.idle || 0) + dt;
    if (!v.hold && v.idle > 1.2) v.yaw += dt * 0.35;
    const D = (2.9 * wide) / v.zm,
      c = Math.cos(v.pit),
      y = 0.62;
    v.c.position.set(Math.sin(v.yaw) * c * D, y + Math.sin(v.pit) * D, Math.cos(v.yaw) * c * D);
    v.c.lookAt(0, y, 0);
    return v.r.render(v.s, v.c);
  }
  v.ma.visible = true;
  v.cp.visible = v.st.visible = F.visible = false;
  v.ma.position.y = 0;
  v.ma.rotation.set(0, Math.sin(t * 0.6) * 0.16, 0);
  v.kn.rotation.z = 0;
  let cz = 7.6 * wide,
    cy = 1.9,
    ly = 1.75;
  if (a) {
    a.t += dt;
    const T_ = a.t;
    v.ma.rotation.y *= clamp(1 - T_ * 3);
    if (T_ < 1) {
      v.kn.rotation.z = -TAU * 1.5 * sstep(0, 0.95, T_);
      v.ma.rotation.z = Math.sin(T_ * 42) * 0.014;
      if (((T_ * 6) | 0) != a.n) (a.n = (T_ * 6) | 0), Snd.note(170 + a.n * 12, 0, 0.06, 0.16, 'square', 120);
    }
    // カプセルが ころん
    const e = clamp((T_ - 1) / 0.5),
      z = sstep(1.55, 2.1, T_),
      op = clamp((T_ - 2.35) / 0.35);
    if (T_ > 1 && !a.p) (a.p = 1), Snd.note(520, 0, 0.12, 0.16, 'sine', 240);
    if (T_ > 1.5 && !a.q) (a.q = 1), Snd.note(360, 0, 0.1, 0.14, 'sine', 200);
    v.cp.visible = T_ > 1 && op < 1;
    v.cp.scale.setScalar(lerp(0.62, 1.5, z));
    v.cp.position.set(
      lerp(-0.45, 0, z),
      lerp(lerp(0.75, 0.42, e * e) + Math.sin(e * Math.PI) * 0.1, 1.75, z),
      lerp(lerp(0.7, 1.25, e), 3, z),
    );
    v.cp.rotation.set(0.25, 0, (1 - z) * -e * 4 + (T_ > 2 ? Math.sin(T_ * 38) * 0.13 * (1 - op) : 0));
    v.cu.position.y = op * 1.6;
    v.cd.position.y = -op * 1.6;
    v.ma.position.y = -7 * sstep(1.9, 2.5, T_);
    if (T_ > 2.35) {
      if (!a.u) {
        a.u = 1;
        gcFig(a.k);
        v.yaw = 0.35;
        const r = a.k == 'ticket' ? 2 : FIG[a.k][1];
        r ? Snd.play('win') : Snd.play('pearl');
        if (r == 2) Snd.note(1040, 0, 0.5, 0.1, 'sine', 1560);
        gcShown();
      }
      const q = T_ - 2.35,
        b = q < 0.55 ? 1.12 * Math.sin((clamp(q / 0.55) * Math.PI) / 1.7) : 1;
      F.visible = true;
      F.scale.setScalar(Math.max(0.01, 1.85 * Math.min(b, 1.1)));
      F.position.set(0, 0.75, 2.6);
      F.rotation.y = v.yaw + (v.hold ? 0 : 0) + q * 0.5;
      v.st.visible = q < 1.5;
      v.st.children.forEach((m, i) => {
        const A = i * 2.4,
          s = 2.4 + (i % 4) * 0.7;
        m.position.set(Math.cos(A) * s * q * 1.3, 1.75 + Math.sin(A) * s * q * 1.2 - q * q * 1.1, 2.6 + Math.sin(i) * 0.5);
        m.rotation.z = q * 4 + i;
        m.scale.setScalar(Math.max(0.01, 1.25 - q * 0.8));
      });
    }
  }
  v.c.position.set(0, cy, cz);
  v.c.lookAt(0, ly, 0);
  v.r.render(v.s, v.c);
}
// ---- まわす ----
function gcPull() {
  const g = S.gc;
  g.n++;
  g.m++;
  const u = Math.random();
  if (g.m >= GCP.pity || u < 0.03) return (g.m = 0), g.tk++, 'ticket';
  const r = u < 0.06 ? 2 : u < 0.23 ? 1 : 0,
    L = Object.keys(FIG).filter((k) => FIG[k][1] == r),
    w = L.map((k) => (g.own[k] ? 1 : 5)); // まだの ものは 出やすい
  let q = Math.random() * w.reduce((a, b) => a + b);
  const k = L.find((_, i) => (q -= w[i]) < 0) || L[0];
  g.own[k] = (g.own[k] || 0) + 1;
  return k;
}
function gcGo() {
  if (gcA && gcA.t < 2.5) return;
  if (S.pearls < GCP.cost) return Snd.play('no'), toast('しんじゅが たりないみたい');
  S.pearls -= GCP.cost;
  const k = gcPull();
  gcA = { t: 0, k, nw: k != 'ticket' && S.gc.own[k] == 1 };
  const i = GCC[(Math.random() * 5) | 0];
  gcV.cu.material.color.set(
    k == 'ticket' || FIG[k][1] == 2 ? '#ffc83a' : FIG[k][1] ? '#b48af0' : i == '#ffc83a' || i == '#b48af0' ? '#5fb8e8' : i,
  );
  if (!S.gc.g) {
    S.gc.g = 1;
    for (const h of S.homes) h.own.figs = (h.own.figs || 0) + 1;
    gcA.gift = 1;
  }
  save(1);
  hud();
  redraw();
}
// けっかを 出す
function gcShown() {
  if (gcA.gift) toast('はじめての ガチャ！ 家具「フィギュアの たな」も もらった。おうちの もようがえで おけるよ');
  if (gcHave() == FIGN && S.gc.g < 2) {
    S.gc.g = 2;
    S.pearls += 3000;
    Snd.play('win');
    toast('フィギュアが ぜんぶ そろった！！ しんじゅ +3000');
    hud();
    save(1);
  }
  if (panel == 'gacha') redraw();
}
const gcStar = (r) => `<i class="gcr r${r}">${GRAR[r]}</i>`;
MORE.gacha = (b) => {
  const g = S.gc,
    a = gcA,
    done = a?.u,
    busy = a && !done,
    tk = a?.k == 'ticket';
  b.innerHTML = `<h2>フィギュア ガチャ <small>${gcHave()} / ${FIGN}</small></h2><div class="gcv mac" id="gcv">${
    done
      ? `<div class="gcn">${tk ? '<i class="gcr r2">大当たり</i>' : gcStar(FIG[a.k][1])}<b>${tk ? '当たり券！' : esc(FIG[a.k][0])}</b>${
          tk ? '' : a.nw ? '<em>はじめて！</em>' : `<small>${g.own[a.k]}こめ</small>`
        }</div>`
      : ''
  }</div><div class="row"><span>しんじゅ <b>${S.pearls}</b></span><button class="btn" id="gcgo" ${busy || S.pearls < GCP.cost ? 'disabled' : ''}>${a ? 'もう1回 まわす' : 'まわす'}（${GCP.cost}）</button></div>${
    g.tk && !busy ? `<button class="btn" id="gctk">当たり券を つかう（${g.tk}まい）</button>` : ''
  }<div class="slots"><button id="gcco">あつめた フィギュア</button></div><p>当たり券が 出ると、まだ 持っていない 衣装か 家具を 1つ えらんで もらえます。</p><p><small>出やすさ: ノーマル 77%・レア 17%・シークレット 3%・当たり券 3%（${GCP.pity}回 つづけて 券が 出ないことは ありません）。まだ 持っていない ものは 少し 出やすく なっていますが、おなじ ものが 出ることも あります。</small></p>`;
  gcView($('#gcv'));
  $('#gcgo').onclick = gcGo;
  $('#gcco').onclick = () => openPanel('figs');
  if ($('#gctk')) $('#gctk').onclick = () => openPanel('tick');
};
// ---- あつめた フィギュア ----
const gcBig = (k, more = '') =>
  `<div class="gcv" id="gcv"><div class="gcz"><button data-z="1.3" aria-label="大きく">＋</button><button data-z="0.77" aria-label="小さく">−</button></div><div class="gcn">${gcStar(FIG[k][1])}<b>${esc(FIG[k][0])}</b></div></div><p class="gch"><small>ゆびで なぞると まわせます。2本ゆびか ＋− で 大きく できます。${S.gc.own[k] > 1 ? `　${S.gc.own[k]}こ 持っています。` : ''}</small></p>${more}`;
function gcOpen(k) {
  gcView($('#gcv'));
  gcFig(k);
  for (const e of document.querySelectorAll('#gcv [data-z]')) e.onclick = () => gcZoom(+e.dataset.z);
}
const gcReset = () => gcV && Object.assign(gcV, { yaw: 0.5, pit: 0.12, zm: 1, idle: 0 }),
  gcGrid = (L) =>
    `<div class="grid">${L.map((k) => {
      const o = S.gc.own[k];
      return `<button class="it ${o ? '' : 'bk no'}" data-g="${k}" ${o ? '' : 'disabled'} aria-pressed="${gcSel == k}"><canvas data-y="z_${k}" width="160" height="160"></canvas><b>${o ? esc(FIG[k][0]) : '？？？'}</b>${gcStar(FIG[k][1])}${o > 1 ? `<small>${o}こ</small>` : ''}</button>`;
    }).join('')}</div>`,
  gcTabs = () =>
    `<div class="slots">${Object.entries(GSER)
      .map(([k, n]) => {
        const L = Object.keys(FIG).filter((q) => FIG[q][2] == k);
        return `<button data-s="${k}" aria-pressed="${gcTab == k}">${n} <small>${L.filter((q) => S.gc.own[q]).length}/${L.length}</small></button>`;
      })
      .join('')}</div>`,
  gcList = () => Object.keys(FIG).filter((k) => FIG[k][2] == gcTab);
function gcBind(b, pick) {
  for (const e of b.querySelectorAll('[data-s]')) e.onclick = () => ((gcTab = e.dataset.s), Snd.play('ui'), redraw());
  for (const e of b.querySelectorAll('[data-g]')) e.onclick = () => pick(e.dataset.g);
  thumbQ = [...b.querySelectorAll('[data-y]')];
}
MORE.figs = (b) => {
  if (gcSel && !S.gc.own[gcSel]) gcSel = '';
  b.innerHTML = `<h2>フィギュア <small>${gcHave()} / ${FIGN}</small></h2>${gcSel ? gcBig(gcSel) : `<p>${gcHave() ? 'えらぶと、大きくして ながめられます。' : 'まだ ありません。'}さくら村の ガチャで あつめよう（1回 しんじゅ${GCP.cost}）。「フィギュアの たな」を おくと、おうちに かざれます。</p>`}${
    S.gc.tk ? `<button class="btn" id="gctk">当たり券を つかう（${S.gc.tk}まい）</button>` : ''
  }${gcTabs()}${gcGrid(gcList())}`;
  if (gcSel) gcOpen(gcSel);
  if ($('#gctk')) $('#gctk').onclick = () => openPanel('tick');
  gcBind(b, (k) => {
    gcSel = k;
    gcReset();
    Snd.play('ui');
    redraw();
    b.scrollTop = 0;
  });
};
// ---- たなに かざる ----
function gcShelf(f) {
  f.fg = cleanShelf(f.fg || []);
  gcSh = { f, i: -1, pick: 0 };
  openPanel('shelf');
}
MORE.shelf = (b) => {
  const s = gcSh,
    h = S.homes[curHome()];
  if (!s || !h?.items.includes(s.f)) return closePanel();
  const F = s.f.fg,
    own = Object.keys(S.gc.own),
    done = () => (drawHome(), save(1), Snd.play('ui'), redraw()),
    on = (q, g) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => g(e)));
  if (s.pick) {
    b.innerHTML = `<h2>どれを かざる？</h2><div class="slots"><button id="gcbk">もどる</button></div>${gcTabs()}${gcGrid(gcList().filter((k) => S.gc.own[k]))}${gcList().some((k) => S.gc.own[k]) ? '' : '<p>この シリーズは、まだ 持っていません。</p>'}`;
    on('#gcbk', () => ((s.pick = 0), Snd.play('ui'), redraw()));
    return gcBind(b, (k) => {
      F[s.i] = k;
      s.pick = 0;
      gcReset();
      done();
      b.scrollTop = 0;
    });
  }
  const k = F[s.i];
  b.innerHTML = `<h2>フィギュアの たな</h2>${k ? gcBig(k, '<div class="slots"><button id="gcpv">まえ</button><button id="gcnx">つぎ</button><button id="gcch">とりかえる</button><button id="gcrm">しまう</button></div>') : '<p>あいている 所を えらぶと かざれます。かざった フィギュアを えらぶと、大きくして ながめられます。</p>'}<div class="grid gcs">${F.map(
    (q, i) =>
      `<button class="it" data-n="${i}" aria-pressed="${i == s.i}">${q ? `<canvas data-y="z_${q}" width="160" height="160"></canvas><b>${esc(FIG[q][0])}</b>` : '<canvas width="8" height="8"></canvas>かざる'}</button>`,
  ).join(
    '',
  )}</div><div class="slots"><button id="gcau">おまかせで かざる</button><button id="gccl">ぜんぶ しまう</button></div>${own.length ? '' : '<p>まだ フィギュアが ありません。さくら村の ガチャで あつめよう。</p>'}`;
  if (k) gcOpen(k);
  const mv = (d) => {
    const L = range(9).filter((i) => F[i]);
    s.i = L[(L.indexOf(s.i) + d + L.length) % L.length];
    gcReset();
    Snd.play('ui');
    redraw();
  };
  on('#gcpv', () => mv(-1));
  on('#gcnx', () => mv(1));
  on('#gcch', () => ((s.pick = 1), Snd.play('ui'), redraw()));
  on('#gcrm', () => ((F[s.i] = ''), (s.i = -1), done()));
  on('#gcau', () => {
    const L = own.filter((q) => !F.includes(q)).sort(() => Math.random() - 0.5);
    F.forEach((q, i) => q || (F[i] = L.pop() || ''));
    done();
  });
  on('#gccl', () => (F.fill(''), (s.i = -1), done()));
  on('[data-n]', (e) => {
    s.i = +e.dataset.n;
    if (!F[s.i]) {
      if (!own.length) return toast('まだ フィギュアが ないよ。さくら村の ガチャを まわそう');
      s.pick = 1;
      if (!gcList().some((q) => S.gc.own[q])) gcTab = FIG[own[0]][2];
    }
    gcReset();
    Snd.play('ui');
    redraw();
    b.scrollTop = 0;
  });
  thumbQ = [...b.querySelectorAll('[data-y]')];
};
// ---- 当たり券 ----
let gcTs = 'head';
const gcHasF = (k) => S.homes.some((h) => k in h.own || h.items.some((i) => i.k == k));
function gcPrizes(s) {
  return s == 'furn'
    ? Object.keys(FURN).filter((k) => !FURN[k].mine && !gcHasF(k))
    : Object.keys(ITEMS).filter((k) => ITEMS[k].s == s && !ITEMS[k].mine && !S.items[k]);
}
MORE.tick = (b) => {
  const T_ = { ...SLOTS, furn: '家具' },
    L = gcPrizes(gcTs),
    fu = gcTs == 'furn',
    nm = (k) => esc(fu ? FURN[k][0] : ITEMS[k].n),
    left = Object.keys(T_).some((s) => gcPrizes(s).length);
  if (!L.includes(gcTk)) gcTk = null;
  b.innerHTML = `<h2>当たり券 <small>${S.gc.tk}まい</small></h2><p>まだ 持っていない ものを、1まいで 1つ もらえます。</p><div class="row"><span>${gcTk ? `「${nm(gcTk)}」` : 'えらんでね'}</span><button class="btn" id="gcok" ${(gcTk || !left) && S.gc.tk ? '' : 'disabled'}>${left ? 'これを もらう' : 'しんじゅ1000と こうかん'}</button></div><div class="slots">${Object.entries(
    T_,
  )
    .map(([k, n]) => `<button data-s="${k}" aria-pressed="${k == gcTs}">${n}</button>`)
    .join('')}</div>${
    L.length
      ? `<div class="grid">${L.map((k) => `<button class="it" data-k="${k}" aria-pressed="${gcTk == k}"><canvas data-${fu ? 'u' : 't'}="${k}" width="160" height="160"></canvas>${nm(k)}</button>`).join('')}</div>`
      : '<p>ここは ぜんぶ 持っています！</p>'
  }`;
  for (const e of b.querySelectorAll('[data-s]'))
    e.onclick = () => ((gcTs = e.dataset.s), (gcTk = null), Snd.play('ui'), redraw());
  for (const e of b.querySelectorAll('[data-k]')) e.onclick = () => ((gcTk = e.dataset.k), Snd.play('ui'), redraw());
  $('#gcok').onclick = () => {
    if (!S.gc.tk) return;
    S.gc.tk--;
    if (!left) S.pearls += 1000;
    else if (fu) {
      for (const h of S.homes) h.own[gcTk] = (h.own[gcTk] || 0) + 1;
      toast(`家具「${FURN[gcTk][0]}」を もらった！ おうちの もようがえで おけるよ`);
    } else giveItem(gcTk);
    gcTk = null;
    Snd.play('win');
    hud();
    save(1);
    S.gc.tk ? redraw() : openPanel('figs');
  };
  thumbQ = [...b.querySelectorAll('[data-t],[data-u]')];
};
// ---- さくら村の ガチャ台 ----
function buildGacha() {
  const { x, z, a } = GCP,
    y = height(x, z);
  const m = addProp([...gcMachine(), ...gcInner(), ...gcKnob().map((g) => g.translate(0.42, 0.86, 0.86))], x, y, z, a);
  addCollider(x, z, 1.25, y + 3.2);
  return m;
}
const gachaNear = (c, D) => {
  if (P.room || dimOf(P.pos.x)) return;
  const x = GCP.x + Math.sin(GCP.a) * 1.6,
    z = GCP.z + Math.cos(GCP.a) * 1.6;
  c(D(x, height(x, z), z) - 0.4, 'ガチャを まわす', () => ((gcA = null), openPanel('gacha')));
};
GUIDE.splice(4, 0, [
  'あそぶ',
  'ガチャを まわす',
  'しんじゅ100で、フィギュアが 1つ。当たり券も！',
  null,
  () => at2(GCP.x + Math.sin(GCP.a) * 2, GCP.z + Math.cos(GCP.a) * 2),
]);
