// クラフト屋さん: 絵をかいて服を作る、絵やつみきで家具を作る
'use strict';
const INK =
    '|#ffffff|#2b2433|#9aa0ab|#e8404a|#ff8a3c|#ffd23f|#9bdc4a|#2f9e5b|#7fe0e0|#3b9af0|#3450b8|#8e5fd6|#ff7fb0|#ffd9c2|#8a5a3c'.split(
      '|',
    ),
  INKN = '|しろ|くろ|はいいろ|あか|オレンジ|きいろ|きみどり|みどり|みずいろ|あお|こん|むらさき|ピンク|はだいろ|ちゃいろ'.split(
    '|',
  );
const PX = 64, // 絵の細かさ
  VX = 10, // つみきの数（たて・よこ・高さ）
  MKMAX = 16;
// [名前, ねだん, つける場所]
const CLOTH = {
  tee: ['Tシャツ', 80, 'body'],
  dress: ['ワンピース', 100, 'body'],
  hood: ['パーカー', 100, 'body'],
  cape: ['マント', 120, 'back'],
};
// [名前, ねだん, 説明]
const CRAFT = {
  vox: ['つみき家具', 100, 'ブロックをつんで、いすでも机でも自由な形に'],
  easel: ['イーゼルの絵', 50, 'かいた絵をかざれる'],
  rug: ['ラグ', 60, 'かいた絵が、大きなしきものに'],
  flag: ['はた', 50, 'かいた絵が、庭ではためく旗に'],
  frame: ['がくぶちの絵', 50, 'かいた絵を、かべにかざれる'],
  cush: ['クッション', 40, 'かいた絵が、ふかふかクッションに'],
  wallp: ['かべがみ', 80, 'かいたもようが、おうちのかべに'],
  floorp: ['ゆか', 80, 'かいたもようが、おうちのゆかに'],
};
const FIX = 20, // つくりなおし、家具をもうひとつ買うときのねだん
  VSIZE = [
    ['ちいさい', 0.11],
    ['ふつう', 0.19],
    ['おおきい', 0.3],
  ];
// 絵は「色・つづく数」の文字列にちぢめて保存する
const pack = (a) => {
  let s = '';
  for (let i = 0; i < a.length; ) {
    let n = 1;
    while (i + n < a.length && a[i + n] == a[i]) n++;
    s += String.fromCharCode(65 + a[i]) + (n > 1 ? n : '');
    i += n;
  }
  return s;
};
const unpack = (s, len) => {
  const a = new Uint8Array(len);
  let i = 0;
  for (const [, c, n] of String(s).matchAll(/([A-P])(\d{0,4})/g)) {
    const e = Math.min(len, i + (+n || 1));
    a.fill(c.charCodeAt(0) - 65, i, e);
    if ((i = e) >= len) break;
  }
  return a;
};
const cleanName = (s, n) =>
  [...(typeof s == 'string' ? s : '').replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, '')].slice(0, n).join('').trim();
const isPat = (t) => t == 'wallp' || t == 'floorp'; // 家具ではなく、壁紙と床
const dataLen = (t) => (t == 'vox' ? VX ** 3 : PX * PX);
function cleanMine(o, f, num, obj) {
  const m = obj(o.mk);
  f.mk = { n: Math.round(num(m.n, 0, 9999, 0)), w: {}, f: {} };
  for (const [g, types, pre] of [
    ['w', CLOTH, 'w'],
    ['f', CRAFT, 'f'],
  ])
    for (const k of Object.keys(obj(m[g])).slice(0, MKMAX * 2)) {
      const d = obj(m[g][k]);
      if (!new RegExp('^' + pre + '\\d{1,4}$').test(k) || typeof d.t != 'string' || !Object.keys(types).includes(d.t)) continue;
      const h = isHana(d.t) && cleanHana(d, num);
      if (h === null) continue;
      f.mk[g][k] = h || {
        t: d.t,
        n: cleanName(d.n, 10) || types[d.t][0],
        c: Math.round(num(d.c, 1, 15, 1)),
        p: Math.round(num(d.p, 0, 2, 0)),
        d: pack(unpack(d.d, dataLen(d.t))),
      };
      f.mk.n = Math.max(f.mk.n, +k.slice(1));
      if (g == 'w') f.items[k] = 1;
    }
}
const slotOf = (f, k) => (f.mk?.w[k] ? CLOTH[f.mk.w[k].t][2] : ITEMS[k] && !ITEMS[k].mine ? ITEMS[k].s : null);
const isFurn = (f, k) => !!f.mk?.f[k] || (Object.prototype.hasOwnProperty.call(FURN, k) && !FURN[k].mine);

// ---- 服 ----
function drawPic(a, w = PX) {
  const c = document.createElement('canvas');
  c.width = c.height = w;
  const g = c.getContext('2d'),
    im = g.createImageData(w, w);
  for (let i = 0; i < a.length; i++)
    if (a[i]) {
      const v = parseInt(INK[a[i]].slice(1), 16);
      im.data.set([v >> 16, (v >> 8) & 255, v & 255, 255], i * 4);
    }
  g.putImageData(im, 0, 0);
  return c;
}
function clothMat(d) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    pic = drawPic(unpack(d.d, PX * PX)),
    cape = d.t == 'cape';
  c.width = cape ? 256 : 1024;
  c.height = 256;
  g.fillStyle = INK[d.c];
  g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  if (cape) {
    // うしろから見る布なので、左右をひっくり返しておく
    g.translate(256, 0);
    g.scale(-1, 1);
    if (d.p == 2)
      for (const [x, y] of [
        [0, 0],
        [128, 0],
        [0, 128],
        [128, 128],
      ])
        g.drawImage(pic, x, y, 128, 128);
    else g.drawImage(pic, 0, 0, 256, 256);
  } else if (d.p == 2) for (let i = 0; i < 12; i++) g.drawImage(pic, (i % 6) * (1024 / 6), i < 6 ? 0 : 128, 1024 / 6, 128);
  else {
    const w = 330,
      put = (x) => g.drawImage(pic, x - w / 2, 22, w, 234);
    put(512); // まん中が、からだの正面
    if (d.p == 1) put(0), put(1024);
  }
  const m = new T.CanvasTexture(c);
  m.colorSpace = T.SRGBColorSpace;
  m.wrapS = T.RepeatWrapping;
  if (!cape) m.offset.x = 0.5;
  m.anisotropy = 4;
  const mat = rim(new T.MeshStandardMaterial({ map: m, side: T.DoubleSide, roughness: 0.85 }));
  mat.userData.tex = m;
  return mat;
}
const mats = {}; // 服ごとの布。作りなおしたら捨てる
const freeMat = (k) => {
  mats[k]?.userData.tex.dispose();
  mats[k]?.dispose();
  delete mats[k];
};
function buildCloth(k, d, f) {
  if (isHana(d.t)) return buildHana(k, d, f);
  const m = (mats[k] ??= clothMat(d)),
    col = INK[d.c];
  if (d.t == 'cape') {
    const g = new T.PlaneGeometry(0.75, 0.85, 12, 9).translate(0, -0.42, 0),
      p0 = Float32Array.from(g.attributes.position.array),
      o = mesh(g, m, [0, 0.78, -0.2]);
    o.userData.anim = (t, q) => {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p0[i * 3],
          y = -p0[i * 3 + 1];
        p.setXYZ(
          i,
          x * (0.62 + y * 0.75),
          -y,
          -0.22 - y * 0.12 + x * x * 0.5 - y * Math.min(q.speed, 1.4) * 0.55 + Math.sin(t * 5 + y * 6 + x * 4) * 0.035 * y,
        );
      }
      p.needsUpdate = true;
      g.computeVertexNormals();
    };
    return f('torso', o, ring(0.235, 0.03, col, 0.74));
  }
  const dr = d.t == 'dress';
  f(
    'torso',
    mesh(dr ? lathe(0.2, 0.77, 0.055, 16, (t) => 0.17 * (1 - t) ** 1.6) : lathe(0.24, 0.77, 0.055, 16), m),
    ring(0.24, d.t == 'hood' ? 0.075 : 0.04, col, 0.76, { r: 1 }),
  );
  if (d.t == 'hood') f('torso', mesh(sph(0.26, 20, 14), M_(col, { r: 0.95 }), [0, 0.7, -0.27], [0.5, 0, 0], [1.1, 0.85, 0.6]));
  for (const a of ['armL', 'armR']) f(a, sleeve(col, d.t == 'hood' ? 0.14 : 0.06, 0.107));
}

// ---- 家具 ----
// 色のついた四角をあつめた形（ほかの家具と同じ素材で描けるように、絵も頂点の色にする）
function quads(list) {
  const n = list.length * 6,
    P3 = new Float32Array(n * 3),
    N3 = new Float32Array(n * 3),
    C3 = new Float32Array(n * 3),
    cc = {};
  let o = 0;
  for (const [a, b, c, d, nr, col] of list) {
    const k = (cc[col] ??= C(col));
    for (const q of [a, b, c, a, c, d]) {
      P3.set(q, o);
      N3.set(nr, o);
      C3.set([k.r, k.g, k.b], o);
      o += 3;
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P3, 3));
  g.setAttribute('normal', new T.BufferAttribute(N3, 3));
  g.setAttribute('color', new T.BufferAttribute(C3, 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2).fill(0.02), 2));
  return g;
}
// 絵を、同じ色の長方形にまとめる: [x, y, よこ, たて, 色]
function rects(a) {
  const out = [];
  let prev = {};
  for (let y = 0; y < PX; y++) {
    const now = {};
    for (let x = 0; x < PX; ) {
      const c = a[y * PX + x];
      let w = 1;
      while (x + w < PX && a[y * PX + x + w] == c) w++;
      if (c) {
        const k = x + ',' + w + ',' + c;
        if (prev[k]) (now[k] = prev[k])[3]++;
        else out.push((now[k] = [x, y, w, 1, c]));
      }
      x += w;
    }
    prev = now;
  }
  return out;
}
function picGeo(d, size, place, both) {
  // place(u, v, おもてへの浮き) → 位置。u,v は 0..1（左上が 0,0）
  const L = [],
    add = (x, y, w, h, c, e) => {
      const q = (u, v) => place((u / PX - 0.5) * size, (0.5 - v / PX) * size, e),
        A = q(x, y + h),
        B = q(x + w, y + h),
        D = q(x + w, y),
        E = q(x, y),
        u = V3(...B).sub(V3(...A)),
        nr = u.cross(V3(...D).sub(V3(...A))).normalize();
      L.push([A, B, D, E, nr.toArray(), INK[c]]);
      if (both) {
        const f = (p) => p.map((v, i) => v - nr.getComponent(i) * e * 2);
        L.push([f(B), f(A), f(E), f(D), nr.clone().negate().toArray(), INK[c]]);
      }
    };
  add(0, 0, PX, PX, d.c, 0.012);
  for (const [x, y, w, h, c] of rects(unpack(d.d, PX * PX))) add(x, y, w, h, c, 0.02);
  return quads(L);
}
function voxInfo(a) {
  const lo = [VX, VX, VX],
    hi = [-1, -1, -1];
  a.forEach((c, i) => {
    if (c)
      [i % VX, (i / 100) | 0, ((i / VX) | 0) % VX].forEach(
        (v, j) => ((lo[j] = Math.min(lo[j], v)), (hi[j] = Math.max(hi[j], v))),
      );
  });
  return hi[0] < 0 ? null : { lo, hi };
}
const CUBE = [
  [
    [1, 0, 0],
    [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
  ],
  [
    [-1, 0, 0],
    [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
  ],
  [
    [0, 1, 0],
    [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
  ],
  [
    [0, -1, 0],
    [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  ],
  [
    [0, 0, 1],
    [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  ],
  [
    [0, 0, -1],
    [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  ],
];
function voxGeo(d) {
  // x: 右、y: 上、z: 手前。見えている面だけを作る
  const a = unpack(d.d, VX ** 3),
    I = voxInfo(a) || { lo: [0, 0, 0], hi: [0, 0, 0] },
    s = VSIZE[d.p][1],
    cx = (I.lo[0] + I.hi[0] + 1) / 2,
    cz = (I.lo[2] + I.hi[2] + 1) / 2,
    at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= VX || y >= VX || z >= VX ? 0 : a[y * 100 + z * VX + x]),
    L = [];
  for (let y = 0; y < VX; y++)
    for (let z = 0; z < VX; z++)
      for (let x = 0; x < VX; x++) {
        const c = at(x, y, z);
        if (c)
          for (const [n, v] of CUBE)
            if (!at(x + n[0], y + n[1], z + n[2]))
              L.push([...v.map(([i, j, k]) => [(x + i - cx) * s, (y + j - I.lo[1]) * s, (z + k - cz) * s]), n, INK[c]]);
      }
  return L.length ? quads(L) : part(box(0.01, 0.01, 0.01));
}
const craftParts = (d) => {
  const wood = { c: '#8a5f3e', t: '#c4946a' };
  if (d.t == 'vox') return [voxGeo(d)];
  if (d.t == 'rug')
    return [part(box(2.72, 0.03, 2.72), { c: '#fff7ea', p: [0, 0.015, 0] }), picGeo(d, 2.6, (u, v, e) => [u, 0.03 + e, -v])];
  if (d.t == 'frame')
    return [
      part(box(1.6, 1.6, 0.06), { c: '#c4946a', t: '#e0b88a', p: [0, 0, 0.03] }),
      picGeo(d, 1.4, (u, v, e) => [u, v, 0.06 + e]),
    ];
  if (d.t == 'cush') {
    const q = 0.3,
      at = (u, v, e) => [u, 0.36 + v * Math.cos(q) + e * Math.sin(q), -v * Math.sin(q) + e * Math.cos(q)];
    return [
      part(box(0.66, 0.66, 0.16), { c: INK[d.c], p: at(0, 0, -0.09), r: [-q, 0, 0] }),
      ...[-1, 1].flatMap((a) => [
        part(new T.CapsuleGeometry(0.085, 0.62, 4, 10), { c: INK[d.c], p: at(a * 0.33, 0, -0.09), r: [-q, 0, 0] }),
        part(new T.CapsuleGeometry(0.085, 0.62, 4, 10), { c: INK[d.c], p: at(0, a * 0.33, -0.09), r: [-q, 0, Math.PI / 2] }),
      ]),
      picGeo(d, 0.64, at),
    ];
  }
  if (d.t == 'flag')
    return [
      part(cyl(0.05, 0.07, 3.6, 10), { ...wood, p: [-0.85, 1.8, 0] }),
      part(sph(0.12), { c: '#ffd34d', p: [-0.85, 3.65, 0] }),
      picGeo(d, 1.6, (u, v, e) => [u, 2.7 + v, Math.sin((u + 0.8) * 3) * 0.07 + e], true),
    ];
  const tl = 0.12,
    pt = (u, v, e) => [u, 1.35 + v * Math.cos(tl) + e * Math.sin(tl), -v * Math.sin(tl) + 0.06 + e * Math.cos(tl)];
  return [
    ...[-1, 1].map((s) => part(cyl(0.035, 0.045, 2.2, 8), { ...wood, p: [s * 0.5, 1.05, 0.02], r: [-tl, 0, s * 0.12] })),
    part(cyl(0.035, 0.045, 2.1, 8), { ...wood, p: [0, 1, -0.4], r: [0.32, 0, 0] }),
    part(box(1.5, 0.08, 0.2), { ...wood, p: [0, 0.6, 0.2] }),
    part(box(1.42, 1.42, 0.05), { c: '#fff7ea', p: [0, 1.35, 0.03], r: [-tl, 0, 0] }),
    picGeo(d, 1.3, pt),
  ];
};
function furnOf(d) {
  let r = { easel: 0.6, rug: 0, flag: 0.25, frame: 0, cush: 0 }[d.t],
    top;
  if (d.t == 'vox') {
    const I = voxInfo(unpack(d.d, VX ** 3)),
      s = VSIZE[d.p][1];
    r = 0;
    if (I) {
      top = (I.hi[1] - I.lo[1] + 1) * s;
      if (top > 0.25) r = Math.max(0.2, (Math.max(I.hi[0] - I.lo[0], I.hi[2] - I.lo[2]) + 1) * s * 0.5);
    }
  }
  return Object.assign([d.n, FIX, r, () => craftParts(d)], {
    mine: 1,
    top,
    cat: 'mine',
    wall: d.t == 'frame' ? 1 : 0,
    small: d.t == 'cush' ? 1 : 0,
    surf: top > 0.25 ? top : 0,
  });
}
// セーブの中の作品を、アイテムと家具の一覧にのせる
function syncMine(all) {
  for (const k in ITEMS) if (ITEMS[k].mine) delete ITEMS[k];
  for (const k in FURN) if (FURN[k].mine) delete FURN[k];
  for (const k in S.mk.w) {
    const d = S.mk.w[k];
    ITEMS[k] = { n: d.n, s: CLOTH[d.t][2], mine: 1, build: (f) => buildCloth(k, d, f) };
  }
  for (const k in S.mk.f) if (!isPat(S.mk.f[k].t)) FURN[k] = furnOf(S.mk.f[k]);
  for (const k of [...geoC.keys()]) if (/^f\d/.test(k)) geoC.delete(k);
  if (!all) return;
  for (const k in mats) freeMat(k);
  for (const k in hanaG) freeHana(k);
  for (const c of [thumbC, thumbX]) for (const k in c) if (/^(u_)?[wf]\d/.test(k)) delete c[k];
  for (const h of [hero, pet]) for (const s in h?.eq || {}) if (/^(w\d|draft)/.test(h.eq[s])) h.equip(s, null);
}

// ---- 作る画面 ----
let cr = null, // 作りかけの作品。画面を閉じても、遊んでいるあいだは残る
  crTab = 'w';
const tool = { c: 4, size: 3, fill: false, mir: false, y: 0 };
const isV = () => cr.t == 'vox';
const lenOf = () => dataLen(cr.t);
function openCraft(tab) {
  crTab = tab;
  if (cr && cr.g != tab) cr = null;
  openPanel('craft');
}
function newCraft(g, t) {
  const n = lenOfType(t);
  cr = { g, t, id: null, n: '', c: 1, p: t == 'vox' ? 1 : 0, a: new Uint8Array(n), undo: [], ang: 0.6 };
  Object.assign(tool, { fill: false, y: 0 });
  if (t == 'vox') sample('chair');
  cr.undo = [];
}
const lenOfType = (t) => dataLen(t);
function sample(k) {
  const a = cr.a,
    b = (x0, x1, y0, y1, z0, z1, c) => {
      for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) a[y * 100 + z * VX + x] = c;
    },
    legs = (x0, x1, z0, z1, h) => {
      for (const x of [x0, x1]) for (const z of [z0, z1]) b(x, x, 0, h, z, z, 15);
    };
  a.fill(0);
  if (k == 'chair') legs(2, 7, 2, 7, 2), b(2, 7, 3, 3, 2, 7, 13), b(2, 7, 4, 8, 2, 2, 13), b(3, 6, 5, 7, 2, 2, 1);
  if (k == 'table') legs(1, 8, 2, 7, 3), b(1, 8, 4, 4, 2, 7, 6);
  if (k == 'bed')
    b(1, 8, 0, 1, 0, 9, 15), b(1, 8, 2, 2, 0, 9, 1), b(1, 8, 3, 3, 3, 9, 10), b(2, 7, 3, 3, 1, 1, 1), b(1, 8, 3, 5, 0, 0, 15);
  if (k == 'house')
    b(2, 7, 0, 3, 2, 7, 14),
      b(4, 5, 0, 2, 7, 7, 15),
      b(1, 8, 4, 4, 1, 8, 4),
      b(2, 7, 5, 5, 2, 7, 4),
      b(3, 6, 6, 6, 3, 6, 4),
      b(4, 5, 7, 7, 4, 5, 4);
}
const keep = () => {
  cr.undo.push(cr.a.slice());
  if (cr.undo.length > 40) cr.undo.shift();
};
const draftOf = () => ({ t: cr.t, n: cr.n || (cr.g == 'w' ? CLOTH : CRAFT)[cr.t][0], c: cr.c, p: cr.p, d: pack(cr.a) });
let pvT = 0;
function preview() {
  // 服はうぱに着せて、家具は小さな画面で見せる
  if (!cr) return;
  const d = draftOf();
  if (cr.g == 'w') {
    const s = CLOTH[cr.t][2];
    ITEMS.draft = { n: '', s, mine: 1, build: (f) => buildCloth('draft', d, f) };
    hero.equip(s, null);
    freeMat('draft');
    hero.equip(s, 'draft');
    delete ITEMS.draft;
    if (s == 'back') hero.equip('body', S.eq.body);
  } else if (isPat(cr.t)) {
    const c = $('#cv3'),
      g = c?.getContext('2d');
    if (!c) return;
    g.imageSmoothingEnabled = false;
    g.fillStyle = INK[cr.c];
    g.fillRect(0, 0, 320, 320);
    for (let i = 0; i < 9; i++) g.drawImage(drawPic(cr.a), (i % 3) * 107, ((i / 3) | 0) * 107, 107, 107);
  } else {
    if (cr.geo) cr.geo.dispose();
    cr.geo = merge(craftParts(d));
    view3();
  }
}
const later = () => {
  clearTimeout(pvT);
  pvT = setTimeout(preview, 90);
};
function view3() {
  const c = $('#cv3');
  if (!c || !cr?.geo) return;
  if (!thumbs) openThumbs();
  const { r, s, h, c: q } = thumbs,
    m = new T.Mesh(cr.geo, propMat);
  cr.geo.computeBoundingSphere();
  const b = cr.geo.boundingSphere,
    d = Math.max(0.5, b.radius) * 4.4;
  h.g.visible = false;
  s.add(m);
  q.position.set(b.center.x + Math.sin(cr.ang) * d, b.center.y + d * 0.42, b.center.z + Math.cos(cr.ang) * d);
  q.lookAt(b.center);
  r.setSize(320, 320);
  r.render(s, q);
  const g = c.getContext('2d');
  g.clearRect(0, 0, 320, 320);
  g.drawImage(r.domElement, 0, 0, 320, 320);
  r.setSize(160, 160);
  s.remove(m);
  h.g.visible = true;
}
function paintGrid() {
  const c = $('#cgrid');
  if (!c) return;
  const g = c.getContext('2d'),
    W = c.width;
  g.imageSmoothingEnabled = false;
  if (!isV()) {
    g.fillStyle = INK[cr.c];
    g.fillRect(0, 0, W, W);
    g.drawImage(drawPic(cr.a), 0, 0, W, W);
    if (tool.mir) {
      g.fillStyle = '#0b4f5c66';
      g.fillRect(W / 2 - 1, 0, 2, W);
    }
    return;
  }
  const k = W / VX;
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, W, W);
  for (let z = 0; z < VX; z++)
    for (let x = 0; x < VX; x++) {
      const v = cr.a[tool.y * 100 + z * VX + x],
        u = tool.y ? cr.a[(tool.y - 1) * 100 + z * VX + x] : 0;
      if (v || u) {
        g.globalAlpha = v ? 1 : 0.25; // 下の段は、うすく見せる
        g.fillStyle = INK[v || u];
        v ? g.fillRect(x * k, z * k, k, k) : g.fillRect(x * k + k * 0.22, z * k + k * 0.22, k * 0.56, k * 0.56);
        g.globalAlpha = 1;
      }
    }
  g.strokeStyle = '#0b4f5c40';
  g.lineWidth = 1.5;
  g.beginPath();
  for (let i = 0; i <= VX; i++) {
    g.moveTo(i * k, 0);
    g.lineTo(i * k, W);
    g.moveTo(0, i * k);
    g.lineTo(W, i * k);
  }
  g.stroke();
}
function dab(x, y) {
  // x, y はマス目の位置（小数）
  const N = isV() ? VX : PX,
    o = isV() ? tool.y * 100 : 0,
    set = (i, j) => {
      if (i < 0 || j < 0 || i >= N || j >= N) return;
      cr.a[o + j * N + i] = tool.c;
      if (tool.mir) cr.a[o + j * N + N - 1 - i] = tool.c;
    };
  if (isV()) return set(Math.floor(x), Math.floor(y));
  const r = tool.size / 2;
  for (let j = Math.floor(y - r); j <= y + r; j++)
    for (let i = Math.floor(x - r); i <= x + r; i++)
      if (tool.size < 2 ? i == Math.floor(x) && j == Math.floor(y) : hyp(i + 0.5 - x, j + 0.5 - y) <= r) set(i, j);
}
function flood(x, y) {
  const N = isV() ? VX : PX,
    o = isV() ? tool.y * 100 : 0,
    at = (i, j) => o + j * N + i,
    a = cr.a,
    from = a[at(x, y)];
  if (from == tool.c) return;
  const q = [[x, y]];
  while (q.length) {
    const [i, j] = q.pop();
    if (i < 0 || j < 0 || i >= N || j >= N || a[at(i, j)] != from) continue;
    a[at(i, j)] = tool.c;
    q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
}
function bindGrid() {
  const c = $('#cgrid');
  let id = null,
    last = null;
  const at = (e) => {
    const r = c.getBoundingClientRect(),
      N = isV() ? VX : PX;
    return [((e.clientX - r.left) / r.width) * N, ((e.clientY - r.top) / r.height) * N];
  };
  const move = (e) => {
    const [x, y] = at(e),
      n = Math.max(1, Math.ceil(hyp(x - last[0], y - last[1]) / (isV() ? 0.4 : 0.6)));
    for (let i = 1; i <= n; i++) dab(lerp(last[0], x, i / n), lerp(last[1], y, i / n));
    last = [x, y];
    paintGrid();
  };
  c.onpointerdown = (e) => {
    if (id != null) return;
    e.preventDefault();
    keep();
    const [x, y] = at(e);
    if (tool.fill) {
      flood(clamp(Math.floor(x), 0, (isV() ? VX : PX) - 1), clamp(Math.floor(y), 0, (isV() ? VX : PX) - 1));
      paintGrid();
      Snd.play('ui');
      return later();
    }
    id = e.pointerId;
    try {
      c.setPointerCapture(id);
    } catch (_) {}
    last = [x, y];
    move(e);
  };
  c.onpointermove = (e) => {
    if (e.pointerId !== id) return;
    for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) move(q);
    if (isV()) later();
  };
  c.onpointerup = c.onpointercancel = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    later();
  };
  const v = $('#cv3');
  if (v) {
    let px = null;
    v.onpointerdown = (e) => ((px = e.clientX), v.setPointerCapture?.(e.pointerId));
    v.onpointermove = (e) => {
      if (px == null) return;
      cr.ang -= (e.clientX - px) * 0.012;
      px = e.clientX;
      view3();
    };
    v.onpointerup = v.onpointercancel = () => (px = null);
  }
}
const sw = (attr, on, none) =>
  INK.map((c, i) =>
    i || none
      ? `<button class="sw ${i ? '' : 'er'}" data-${attr}="${i}" aria-label="${i ? INKN[i] : 'けしゴム'}" aria-pressed="${i == on}" ${i ? `style="background:${c}"` : ''}>${i ? '' : 'けす'}</button>`
      : '',
  ).join('');
MORE.craft = (b) => {
  if (cr) return drawEditor(b);
  const w = crTab == 'w',
    T_ = w ? CLOTH : CRAFT,
    M = S.mk[crTab],
    ids = Object.keys(M).filter((k) => !isHana(M[k].t)),
    full = ids.length >= MKMAX,
    lock = !w && !homeOpen();
  b.innerHTML = `<h2>クラフト屋さん</h2><div class="row"><span>しんじゅ <b>${S.pearls}</b></span><span>つくったもの ${ids.length} / ${MKMAX}</span></div>${tabsC(crTab)}${
    lock
      ? '<p>家具は、おうちができたら作れるよ。さくら村のモモを手つだってね。</p>'
      : `${full ? '<p>もう いっぱいです。いらないものを「すてる」と、また作れます。</p>' : ''}${Object.entries(T_)
          .filter(([k]) => !isHana(k))
          .map(
            ([k, t]) =>
              `<button class="q row" data-n="${k}" ${full ? 'disabled' : ''}><span><b>${t[0]}</b><small>${w ? '絵をかいて作る' : t[2]}</small></span><em class="pay"><i class="pl"></i>${t[1]}</em></button>`,
          )
          .join('')}`
  }${ids.length ? `<h2>つくったもの</h2><div class="grid">${ids.map((k) => `<div class="it"><canvas data-${w ? 't' : isPat(M[k].t) ? `f="${+(M[k].t == 'floorp')}" data-sw` : 'u'}="${k}" width="160" height="160"></canvas>${nameBox(crTab, k)}<button class="mini" data-e="${k}">なおす</button><button class="mini" data-x="${k}">すてる</button></div>`).join('')}</div>` : ''}${w ? '<p>名前をさわると、いつでも変えられます。作った服は「きせかえ」で着られます。</p>' : '<p>名前をさわると、いつでも変えられます。作った家具は、2けんのおうちに1つずつ とどきます。もっとほしいときは、おうちの「もようがえ」で買えます。</p>'}`;
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e.dataset, e)));
  on('[data-g]', (d) => {
    crTab = d.g;
    Snd.play('ui');
    drawPanel();
  });
  on('[data-n]', (d) => {
    newCraft(crTab, d.n);
    Snd.play('ui');
    startEditor();
  });
  on('[data-e]', (d) => {
    const m = M[d.e];
    newCraft(crTab, m.t);
    Object.assign(cr, { id: d.e, n: m.n, c: m.c, p: m.p, a: unpack(m.d, lenOf()) });
    Snd.play('ui');
    startEditor();
  });
  const sure = {};
  on('[data-x]', (d, e) => {
    if (!sure[d.x]) {
      sure[d.x] = 1;
      e.textContent = 'もういちど押す';
      return;
    }
    const k = d.x;
    if (w) dropWear(k);
    else {
      delete M[k];
      for (const h of S.homes) {
        delete h.own[k];
        h.items = h.items.filter((i) => i.k != k);
        for (const r of [h, ...Object.values(h.rm)]) {
          if (r.wall == k) r.wall = 'w0';
          if (r.floor == k) r.floor = 'g0';
        }
      }
    }
    Snd.play('ui');
    mineChanged();
    redraw();
  });
  for (const c of b.querySelectorAll('[data-sw]'))
    c.getContext('2d').drawImage(swatch(c.dataset.sw, +c.dataset.f), 0, 0, 160, 160);
  thumbQ = [...b.querySelectorAll('[data-t],[data-u]')];
};
// 作品の名前。その場で書きかえられる
const nameBox = (g, k) =>
  `<input class="nm" data-nm="${k}" data-ng="${g}" type="text" maxlength="10" value="${esc(S.mk[g][k].n)}" aria-label="なまえ" autocomplete="off">`;
function bindNames() {
  const b = $('#pb');
  b.addEventListener('keydown', (e) => e.key == 'Enter' && !e.isComposing && e.target.dataset?.nm && e.target.blur());
  b.addEventListener('change', (e) => {
    const { nm: k, ng: g } = e.target.dataset || {},
      d = k && S.mk[g]?.[k];
    if (!d) return;
    d.n = e.target.value = cleanName(e.target.value, 10) || (g == 'w' ? CLOTH : CRAFT)[d.t][0];
    if (g == 'w') ITEMS[k].n = d.n;
    else if (FURN[k]) FURN[k][0] = d.n;
    Snd.play('ui');
    toast(`「${d.n}」に なったよ`);
    save(1);
    scrollTo(0, 0);
  });
}
// 作った服や花かざりを、着ているところからも はずして消す
function dropWear(k) {
  delete S.mk.w[k];
  delete S.items[k];
  for (const e of [S.eq, S.duo.eq, ...Object.values(S.petEq), ...S.fav.map((v) => v.eq)])
    for (const s in e) if (e[s] == k) e[s] = null;
}
function mineChanged() {
  syncMine(1);
  wearAll();
  drawPet();
  drawHome();
  save(1);
}
function startEditor() {
  drawPanel();
  $('#pb').scrollTop = 0;
  Cam.zoom = P.yaw + (cr.g == 'w' && CLOTH[cr.t][2] == 'back' ? 2.7 : 0.15) || 0.001;
}
function drawEditor(b) {
  const w = cr.g == 'w',
    v = isV(),
    info = (w ? CLOTH : CRAFT)[cr.t],
    pay = cr.id ? FIX : info[1],
    seg = (k, L, on) =>
      `<div class="slots">${L.map((n, i) => `<button data-${k}="${i}" aria-pressed="${i == on}">${n}</button>`).join('')}</div>`;
  b.innerHTML = `<h2>${info[0]}${cr.id ? 'をつくりなおす' : 'をつくる'}</h2>${w ? '' : '<canvas id="cv3" width="320" height="320" aria-label="できあがりの見本。なぞるとまわる"></canvas>'}${
    v
      ? `<div class="row"><button class="mini w" data-y="-1">下の段</button><b>${tool.y + 1}だんめ</b><button class="mini w" data-y="1">上の段</button></div><p>上から見たところ。下がわが手前だよ。</p>`
      : w
        ? '<p>かいた絵が、うぱの服にうつるよ。</p>'
        : ''
  }<canvas id="cgrid" width="640" height="640"></canvas><div class="sws">${sw('c', tool.c, true)}</div><div class="slots">${v ? '' : [1, 3, 7].map((s, i) => `<button data-z="${s}" aria-pressed="${!tool.fill && tool.size == s}">${['ほそい', 'ふつう', 'ふとい'][i]}</button>`).join('')}${v ? `<button data-z="1" aria-pressed="${!tool.fill}">おく</button>` : ''}<button id="cfill" aria-pressed="${tool.fill}">ぬりつぶす</button><button id="cmir" aria-pressed="${tool.mir}">左右おなじ</button><button id="cundo">ひとつもどす</button><button id="cclr">ぜんぶけす</button></div>${
    v
      ? `<p>みほんから はじめる</p><div class="slots">${[
          ['chair', 'いす'],
          ['table', 'テーブル'],
          ['bed', 'ベッド'],
          ['house', 'おうち'],
        ]
          .map(([k, n]) => `<button data-m="${k}">${n}</button>`)
          .join(
            '',
          )}<button id="ccopy" ${tool.y ? '' : 'disabled style="opacity:.55"'}>下の段をコピー</button></div><p>大きさ</p>${seg(
          'p',
          VSIZE.map((s) => s[0]),
          cr.p,
        )}`
      : `<p>${w ? '布の色' : '紙の色'}</p><div class="sws">${sw('b', cr.c)}</div>${w ? `<p>絵のいれかた</p>${seg('p', cr.t == 'cape' ? ['おおきく', null, 'もようにする'].filter(Boolean) : ['まえだけ', 'まえとうしろ', 'もようにする'], cr.t == 'cape' ? (cr.p == 2 ? 1 : 0) : cr.p)}` : ''}`
  }<div class="row"><label for="cname">なまえ</label><input id="cname" type="text" maxlength="10" placeholder="${info[0]}" value="${esc(cr.n)}" autocomplete="off"></div><button class="btn" id="cok"></button><button class="btn sub" id="cno">やめる</button>`;
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e.dataset, e))),
    re = () => {
      Snd.play('ui');
      redraw();
    };
  const pay2 = () => {
    const e = $('#cok'),
      none = v && !cr.a.some((x) => x);
    e.disabled = S.pearls < pay || none;
    e.innerHTML = none
      ? 'ブロックをおいてね'
      : S.pearls < pay
        ? `しんじゅが たりない（${S.pearls} / ${pay}）`
        : `しんじゅ${pay}で ${cr.id ? 'つくりなおす' : 'かんせい！'}`;
  };
  on('[data-c]', (d) => ((tool.c = +d.c), re()));
  on('[data-b]', (d) => ((cr.c = +d.b), re()));
  on('[data-z]', (d) => (Object.assign(tool, { size: +d.z, fill: false }), re()));
  on('[data-p]', (d) => ((cr.p = cr.t == 'cape' ? +d.p * 2 : +d.p), re()));
  on('[data-y]', (d) => ((tool.y = clamp(tool.y + +d.y, 0, VX - 1)), re()));
  on('[data-m]', (d) => (keep(), sample(d.m), (tool.y = 0), re()));
  on('#cfill', () => ((tool.fill = !tool.fill), re()));
  on('#cmir', () => ((tool.mir = !tool.mir), re()));
  on('#cundo', () => {
    if (cr.undo.length) cr.a = cr.undo.pop();
    re();
  });
  on('#cclr', () => (keep(), cr.a.fill(0), re()));
  on('#ccopy', () => (keep(), cr.a.copyWithin(tool.y * 100, (tool.y - 1) * 100, tool.y * 100), re()));
  $('#cname').oninput = (e) => (cr.n = e.target.value);
  $('#cname').onblur = (e) => {
    cr && (e.target.value = cr.n = cleanName(cr.n, 10));
    scrollTo(0, 0);
  };
  on('#cno', () => {
    cr = null;
    wearAll();
    Snd.play('ui');
    drawPanel();
    $('#pb').scrollTop = 0;
  });
  on('#cok', () => finishCraft(pay));
  bindGrid();
  paintGrid();
  pay2();
  $('#cgrid').addEventListener('pointerup', () => setTimeout(pay2, 0));
  later();
}
function finishCraft(pay) {
  if (S.pearls < pay || (isV() && !cr.a.some((x) => x))) return;
  S.pearls -= pay;
  const { g, id } = cr,
    k = id || g + ++S.mk.n,
    d = draftOf();
  d.n = cleanName(d.n, 10) || (g == 'w' ? CLOTH : CRAFT)[d.t][0];
  S.mk[g][k] = d;
  if (g == 'w') {
    S.items[k] = 1;
    S.eq[CLOTH[d.t][2]] = k;
  } else if (!id && !isPat(d.t)) for (const h of S.homes) h.own[k] = (h.own[k] || 0) + 1;
  cr = null;
  mineChanged();
  Snd.play('win');
  P.dance = 2.5;
  puff(V3(P.pos.x, P.pos.y + 1, P.pos.z), 40, ['#ff9cc0', '#ffe27a', '#8fe6ff', '#fff'], { s: 4, vy: 4 });
  toast(
    g == 'w'
      ? `「${d.n}」が できた！`
      : id
        ? `「${d.n}」を つくりなおした！`
        : isPat(d.t)
          ? `「${d.n}」が できた！ もようがえの「かべとゆか」で えらべるよ`
          : `「${d.n}」が できた！ どの おうちにも 1つずつ とどいたよ`,
  );
  drawPanel();
  $('#pb').scrollTop = 0;
}

// ---- お店の建物 ----
const SHOP2 = { x: 82, z: 215, a: 0.66 };
function buildCraftShop() {
  const { x, z, a } = SHOP2,
    y = height(x, z),
    L = [
      part(box(3.8, 0.95, 1.2), { c: '#6f8f5a', t: '#a9c98a', p: [0, 0.47, 0] }),
      part(box(4, 0.1, 1.4), { c: '#c4946a', p: [0, 0.98, 0] }),
    ];
  for (const s of [-1, 1])
    for (const q of [-1, 1]) L.push(part(cyl(0.08, 0.08, 2.8), { c: '#8a5a3c', p: [s * 1.8, 1.4, q * 0.8] }));
  for (let i = 0; i < 8; i++)
    L.push(part(box(0.51, 0.1, 2.4), { c: ['#8d6fd1', '#fffaf0'][i % 2], p: [-1.78 + i * 0.51, 2.85, 0], r: [0.16, 0, 0] }));
  // 糸まき、えのぐ、はさみの看板
  ['#ff6f91', '#ffd34d', '#5fb8e0'].forEach((c, i) =>
    L.push(
      part(cyl(0.14, 0.14, 0.3, 14), { c, p: [-1.4 + i * 0.42, 1.18, 0.1] }),
      part(cyl(0.18, 0.18, 0.05, 14), { c: '#fff3e2', p: [-1.4 + i * 0.42, 1.34, 0.1] }),
    ),
  );
  L.push(part(cyl(0.42, 0.42, 0.05, 20), { c: '#d9a878', p: [0.6, 1.06, 0.15], s: [1.2, 1, 0.8] }));
  ['#e8404a', '#ffd23f', '#3b9af0', '#2f9e5b'].forEach((c, i) =>
    L.push(part(sph(0.09, 10, 8), { c, p: [0.32 + (i % 2) * 0.42 + i * 0.05, 1.1, 0.02 + (i > 1 ? 0.24 : 0)], s: [1, 0.5, 1] })),
  );
  L.push(
    part(new T.TorusGeometry(0.2, 0.05, 8, 20), { c: '#ff7a92', p: [1.25, 1.55, 0.1] }),
    part(cyl(0.05, 0.05, 0.6, 8), { c: '#c4946a', p: [1.25, 1.25, 0.1] }),
  );
  addProp(L, x, y, z, a);
  for (const s of [-1.2, 0, 1.2]) addCollider(x + Math.cos(a) * s, z - Math.sin(a) * s, 0.9, y + 1.4);
}
