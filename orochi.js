'use strict';
// でんせつの生きもの「ヤマタノオロチ」: 8つの首が それぞれ動く形、ほたる湿地での 出会い、8つの いぶき
const ORO = [
  { n: 'ほのお', k: '火', c: '#ff6a3c', p: ['#ff6a3c', '#ffb13c', '#fff0b0'], cd: 1.6, d: '火をふいて、いっきに前へ' },
  { n: 'ふんすい', k: '水', c: '#3f9df0', p: ['#4aa8ff', '#bdf3ff', '#fff'], cd: 2, d: '水のはしらで、空高く' },
  { n: 'こおり道', k: '氷', c: '#8fe4ff', p: ['#bfefff', '#fff', '#8fdcff'], cd: 2.5, d: '前に こおりの道。海も 谷も わたれる' },
  { n: 'つむじ風', k: '風', c: '#9be36a', p: ['#e6ffd0', '#fff', '#b8f08a'], cd: 6, d: 'しばらく 風にのって うかぶ' },
  { n: 'いなずま', k: '雷', c: '#ffd22e', p: ['#ffe96a', '#fff', '#ffc02e'], cd: 12, d: 'おちた所から 素材が とび出す' },
  { n: '花の香り', k: '花', c: '#ff86bc', p: ['#ff9ccb', '#ffe0ee', '#ffd84d'], cd: 12, d: '花がさいて、生きものが よってくる' },
  { n: '雨雲', k: '雨', c: '#7f8be8', p: ['#9fb0ff', '#dfe6ff', '#6a78c8'], cd: 4, d: '雨をふらせる、はれにする' },
  { n: '月の光', k: '月', c: '#c49aff', p: ['#e0c8ff', '#fff6c0', '#fff'], cd: 4, d: '夜にする、朝にする' },
];
const freshOro = () => ({ oro: { b: 0, s: 0 } }); // b: みたした たる（ビット）、s: えらんでいる首
function cleanOro(o, f, num, obj) {
  Object.assign(f, freshOro());
  f.oro.b = Math.round(num(obj(o.oro).b, 0, 255, 0));
  f.oro.s = Math.round(num(obj(o.oro).s, 0, 7, 0));
}

// ---- 形 ----
const OGR = '#2c9484', // 体の色
  OGT = '#5cc4a4',
  OBE = '#f2eec4', // おなか
  ONK = 13, // 首の輪の数
  OSD = 14; // 輪の角の数
// 太さの変わる、なめらかな管
function oroTube(P_, R_, n = 12, m = 14) {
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
const oroBody = (site) => [
  part(sph(1, 44, 30), { c: OBE, t: OGR, p: [0, 0.95, -0.15], s: [1.22, 0.84, 1.5] }),
  part(sph(1, 48, 32), { c: '#4f9448', t: '#a4d468', p: [0, 1.36, -0.32], s: [1.02, 0.47, 1.2] }), // 背中の こけ
  ...(site ? () => [] : LR)((s) => [
    ...limb([s * 0.78, 0.7, 0.72], [s * 0.98, 0.16, 0.86], 0.34, 0.25, OGR),
    ...limb([s * 0.82, 0.7, -0.95], [s * 1.02, 0.16, -0.95], 0.36, 0.26, OGR),
    bl(0.28, OGT, [s * 1.0, 0.12, 0.96], [1, 0.5, 1.25]),
    bl(0.28, OGT, [s * 1.04, 0.12, -0.86], [1, 0.5, 1.25]),
  ]),
  // 8本の しっぽ
  ...range(site ? 0 : 8).map((i) => {
    const a = (i - 3.5) * 0.23,
      s = Math.sin(a),
      c = -Math.cos(a),
      L = 1.5 + (i % 2) * 0.35;
    return part(
      oroTube(
        [
          [s * 0.7, 0.8, -0.95],
          [s * 1.5, 0.42, -0.95 + c * 0.75],
          [s * (1.5 + L * 0.5), 0.34, -0.95 + c * (0.75 + L * 0.5)],
          [s * (1.6 + L * 0.95), 0.72 + (i % 2) * 0.3, -0.95 + c * (0.8 + L * 0.85)],
        ],
        [0.34, 0.27, 0.17, 0.05],
      ),
      { c: OGR, t: OGT },
    );
  }),
  // 背中に はえた 小さな松と きのこ
  part(cyl(0.06, 0.09, 0.4, 10), { c: '#8a5f42', p: [-0.62, 1.8, -0.9] }),
  ...[0, 1, 2].map((i) =>
    part(cone(0.42 - i * 0.1, 0.42, 16), { c: '#2f7f4a', t: '#7cc566', p: [-0.62, 2.08 + i * 0.24, -0.9] }),
  ),
  part(cyl(0.05, 0.06, 0.24, 10), { c: '#fff3dc', p: [0.62, 1.74, -0.95] }),
  part(sph(0.18, 16, 10), { c: '#f0553c', t: '#ff8a6a', p: [0.62, 1.88, -0.95], s: [1, 0.62, 1] }),
  part(cyl(0.035, 0.045, 0.16, 10), { c: '#fff3dc', p: [0.84, 1.62, -0.7] }),
  part(sph(0.12, 14, 9), { c: '#f0553c', t: '#ff8a6a', p: [0.84, 1.71, -0.7], s: [1, 0.62, 1] }),
];
// 頭: まえは +z、首のつけねが 原点
const oroHead = {
  skull: () => [
    bl(0.34, OGR, [0, 0.07, 0.2], [1.02, 0.94, 1.12], OGT),
    bl(0.25, OGR, [0, 0.03, 0.52], [1.05, 0.7, 1.12], OGT),
    ...LR((s) => [bl(0.024, '#1d5a50', [s * 0.08, 0.13, 0.76]), bl(0.07, '#ffa6b0', [s * 0.27, -0.01, 0.42], [0.5, 0.7, 1])]),
  ],
  acc: (c = '#ffffff') => [
    ...LR((s) => [
      part(
        oroTube(
          [
            [s * 0.15, 0.32, 0.1],
            [s * 0.22, 0.52, -0.02],
            [s * 0.2, 0.66, -0.2],
          ],
          [0.07, 0.05, 0.012],
          10,
          8,
        ),
        { c },
      ),
      bl(0.17, c, [s * 0.36, 0.06, 0.02], [0.32, 0.8, 1.15], c, [0, s * -0.5, 0]),
    ]),
    bl(0.12, c, [0, 0.36, 0.2], [0.5, 0.75, 1.5]),
  ],
  jaw: () => [bl(0.23, OBE, [0, -0.07, 0.36], [1, 0.42, 1.45]), bl(0.16, '#ff7f90', [0, -0.012, 0.36], [0.95, 0.24, 1.5])],
  eye: () => eyes(0.2, 0.2, 0.44, 0.078),
  shut: () =>
    LR((s) => [
      part(tor(0.075, 0.016, 8, 14, Math.PI), { c: '#1f1a2b', p: [s * 0.215, 0.19, 0.47], r: [-0.25, s * 0.42, Math.PI] }),
    ]),
};
const oroRest = (i, o) => {
  // 乗っているときの 首のならび: まん中は低く、外がわほど高い おうぎの形
  const u = i - 3.5,
    a = Math.abs(u);
  return Object.assign(o, { x: Math.sign(u) * (0.32 + a), y: 1.75 + a ** 1.2 * 0.4, z: 2.5 - a * 0.42, yw: u * 0.1, pt: 0.04 });
};
// site: 首のつけねが ぐるりと1周（丘で会うとき）
function oroModel(site) {
  const g = new T.Group(),
    mat = M_('#ffffff', { v: 1, r: 0.55 }),
    body = new T.Mesh(merge(oroBody(site)), mat),
    I = {},
    n = 8 * ONK * OSD,
    ng = new T.BufferGeometry(),
    pos = new Float32Array(n * 3),
    nor = new Float32Array(n * 3),
    col = new Float32Array(n * 3),
    ix = [];
  body.castShadow = body.receiveShadow = true;
  for (const k in oroHead) {
    const m = (I[k] = new T.InstancedMesh(merge(oroHead[k]()), mat, 8));
    m.frustumCulled = false;
    m.castShadow = k != 'eye' && k != 'shut';
  }
  const cg = C(OGR),
    ct = C(OGT),
    cb = C(OBE),
    H = range(8).map((i) => {
      const a = (i - 3.5) * (site ? TAU / 8 : 0.29),
        ac = C(ORO[i].c);
      I.acc.setColorAt(i, ac);
      for (let r = 0; r < ONK; r++)
        for (let s = 0; s < OSD; s++) {
          // おなか側はクリーム色、背中の すじは 首ごとの色
          const w = Math.cos((s / OSD) * TAU),
            e = w > 0.4 ? cb : w < -0.93 ? ac : w < -0.4 ? ct : cg,
            b = (i * ONK + r) * OSD + s;
          col.set([e.r, e.g, e.b], b * 3);
          if (r < ONK - 1) {
            const c = (i * ONK + r) * OSD + ((s + 1) % OSD);
            ix.push(b, c, b + OSD, c, c + OSD, b + OSD);
          }
        }
      return {
        a,
        b: site ? [Math.sin(a) * 0.72, 0.9, Math.cos(a) * 0.85 - 0.1] : [Math.sin(a) * 0.86, 0.98, Math.cos(a) * 0.95 + 0.1],
        ...oroRest(i, {}),
        jw: 0, // 口の ひらき
        ey: 1, // 目が あいているか
        es: 1,
        on: 1, // 首の のび（0で かくれる）
        sw: 1, // ゆれ
      };
    });
  ng.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage));
  ng.setAttribute('normal', new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage));
  ng.setAttribute('color', new T.BufferAttribute(col, 3));
  ng.setIndex(ix);
  const neck = new T.Mesh(ng, mat);
  neck.frustumCulled = false;
  neck.castShadow = true;
  g.add(body, neck, ...Object.values(I));
  const M4 = new T.Matrix4(),
    Q_ = new T.Quaternion(),
    J = new T.Matrix4(),
    E = new T.Euler(0, 0, 0, 'YXZ'),
    ZERO = new T.Matrix4().makeScale(0, 0, 0),
    one = V3(),
    v = V3();
  const draw = (t) => {
    H.forEach((h, i) => {
      const s = h.sw,
        k = Math.max(0.001, h.on),
        x = lerp(h.b[0], h.x + Math.sin(t * 0.9 + i * 1.7) * 0.1 * s, k),
        y = lerp(h.b[1] - 0.5, h.y + Math.sin(t * 1.3 + i * 2.3) * 0.09 * s, k),
        z = lerp(h.b[2], h.z + Math.sin(t * 0.7 + i) * 0.07 * s, k),
        yw = h.yw + Math.sin(t * 0.6 + i * 2.1) * 0.12 * s,
        pt = h.pt + Math.sin(t * 1.1 + i * 1.3) * 0.06 * s,
        fx_ = Math.sin(yw) * Math.cos(pt),
        fy = -Math.sin(pt),
        fz = Math.cos(yw) * Math.cos(pt),
        L = Math.hypot(x - h.b[0], y - h.b[1], z - h.b[2]) * 0.5,
        // 首は まず上へ のびて、頭のうしろへ つながる
        ax = h.b[0] + Math.sin(h.a) * 0.42 * L,
        ay = h.b[1] + 0.95 * L,
        az = h.b[2] + Math.cos(h.a) * 0.42 * L,
        bx = x - fx_ * L * 0.85,
        by = y - fy * L * 0.85 + L * 0.12,
        bz = z - fz * L * 0.85,
        sx0 = Math.cos(h.a),
        sz0 = -Math.sin(h.a),
        sx1 = Math.cos(yw),
        sz1 = -Math.sin(yw);
      h.px = x;
      h.py = y;
      h.pz = z;
      h.fx = fx_;
      h.fy = fy;
      h.fz = fz;
      for (let r = 0; r < ONK; r++) {
        const e = r / (ONK - 1),
          f = 1 - e,
          c0 = f * f * f,
          c1 = 3 * f * f * e,
          c2 = 3 * f * e * e,
          c3 = e * e * e,
          cx = c0 * h.b[0] + c1 * ax + c2 * bx + c3 * x,
          cy = c0 * h.b[1] + c1 * ay + c2 * by + c3 * y,
          cz = c0 * h.b[2] + c1 * az + c2 * bz + c3 * z;
        let tx = f * f * (ax - h.b[0]) + 2 * f * e * (bx - ax) + e * e * (x - bx),
          ty = f * f * (ay - h.b[1]) + 2 * f * e * (by - ay) + e * e * (y - by),
          tz = f * f * (az - h.b[2]) + 2 * f * e * (bz - az) + e * e * (z - bz),
          q = Math.hypot(tx, ty, tz) || 1;
        tx /= q;
        ty /= q;
        tz /= q;
        let sx = lerp(sx0, sx1, e),
          sz = lerp(sz0, sz1, e),
          sy = 0;
        const dt_ = sx * tx + sz * tz;
        sx -= tx * dt_;
        sy -= ty * dt_;
        sz -= tz * dt_;
        q = Math.hypot(sx, sy, sz) || 1;
        sx /= q;
        sy /= q;
        sz /= q;
        const nx = sy * tz - sz * ty,
          ny = sz * tx - sx * tz,
          nz = sx * ty - sy * tx,
          R = lerp(0.33, 0.215, Math.min(1, e * 1.25)) * Math.min(1, 0.25 + k);
        for (let a = 0; a < OSD; a++) {
          const w = (a / OSD) * TAU,
            c = Math.cos(w),
            d = Math.sin(w),
            o = ((i * ONK + r) * OSD + a) * 3,
            ux = nx * c + sx * d,
            uy = ny * c + sy * d,
            uz = nz * c + sz * d;
          nor[o] = ux;
          nor[o + 1] = uy;
          nor[o + 2] = uz;
          pos[o] = cx + ux * R;
          pos[o + 1] = cy + uy * R;
          pos[o + 2] = cz + uz * R;
        }
      }
      Q_.setFromEuler(E.set(pt, yw, Math.sin(t * 0.8 + i * 1.9) * 0.08 * s));
      const hs = Math.min(1, k * 1.4);
      M4.compose(v.set(x, y, z), Q_, one.setScalar(hs));
      I.skull.setMatrixAt(i, M4);
      I.acc.setMatrixAt(i, M4);
      const blink = h.ey && (t * 0.37 + i * 0.618) % 1 > 0.965;
      I.eye.setMatrixAt(i, h.ey && !blink ? M4 : ZERO);
      I.shut.setMatrixAt(i, h.ey && !blink ? ZERO : M4);
      J.makeRotationX(h.jw * 0.55);
      I.jaw.setMatrixAt(i, M4.multiply(J));
    });
    ng.attributes.position.needsUpdate = ng.attributes.normal.needsUpdate = true;
    for (const k in I) I[k].instanceMatrix.needsUpdate = true;
  };
  draw(0);
  return { g, H, draw, body, neck, I, ng };
}
// 図鑑・置物・リュックの絵につかう、うごかない形
FORMS.oro = () => {
  const m = oroModel(),
    n = m.ng.toNonIndexed(),
    L = [...oroBody()];
  n.setAttribute('uv', new T.BufferAttribute(new Float32Array(n.attributes.position.count * 2).fill(0.02), 2));
  L.push(n);
  m.H.forEach((h, i) => {
    const M = new T.Matrix4();
    m.I.skull.getMatrixAt(i, M);
    for (const k of ['skull', 'acc', 'jaw', 'eye'])
      L.push(...oroHead[k](k == 'acc' ? ORO[i].c : undefined).map((g) => g.applyMatrix4(M)));
  });
  return L.map((g) => g.scale(0.4, 0.4, 0.4));
};
MYTH.x_oro = [
  'ヤマタノオロチ',
  'marsh',
  'n',
  '',
  '',
  'oro',
  OGR,
  OBE,
  '湿地の はずれの、こけの丘。8つの たるを いっぱいにして、夜を まとう',
];
stFurn('x_oro');
MOUNTS.x_oro = {
  sp: 19,
  w: 17,
  air: 21,
  j: 1.5,
  oro: 1,
  s: 1,
  at: [1.72, -0.05],
  b: '8つの いぶき',
  d: '首ごとに ちがう いぶき（上の ボタンか、1〜8キー）。8つ ぜんぶ つかうと「いっせい いぶき」',
};
function oroMount() {
  const m = oroModel();
  return { q: m.g, w: [], f: 'oro', oro: m, lit: 0, cd: ORO.map(() => 0), fr: ORO.map(() => 0) };
}

// ---- 8つの いぶき ----
let oroRoads = [], // こおりの道 { m, P: 足場, t }
  oroFx = [], // しばらく出ている形 { m, t, L, f }
  oroMoon = null,
  oroSky = 0;
const oroName = () => ORO[S.oro.s].n;
const _oh = V3();
// 首 i の 口もと（世界の位置）
const oroMouth = (i) => {
  const m = P.mt,
    h = m.oro.H[i];
  return _oh.set(h.px + h.fx * 0.8, h.py + h.fy * 0.8, h.pz + h.fz * 0.8).applyMatrix4(m.q.matrixWorld);
};
const oroGlow = (c, a = 0.6) =>
  new T.MeshBasicMaterial({
    color: c,
    transparent: true,
    opacity: a,
    depthWrite: false,
    blending: T.AdditiveBlending,
    fog: false,
    side: T.DoubleSide,
  });
function oroAdd(m, L, f) {
  scene.add(m);
  oroFx.push({ m, t: 0, L, f });
  f?.(m, 0);
}
const oroDrop = (m) => {
  scene.remove(m);
  m.traverse((o) => {
    o.geometry?.dispose();
    if (o.material?.fog === false) o.material.dispose();
    if (o.isInstancedMesh) o.dispose();
  });
};
// ほかの世界では、空の 2つは つかえないので 6つで そろう
const oroFull = (m) => (m.lit | (dimOf(P.pos.x) ? 192 : 0)) == 255;
function oroFire(i) {
  const m = P.mt;
  if (!m?.d.oro || talk.on) return;
  S.oro.s = i;
  const o = ORO[i],
    p = P.pos,
    dim = dimOf(p.x);
  if (m.all > 0) return;
  if (m.cd[i] > 0) return oroHud();
  if (i > 5 && (dim || frozen())) return toast('ここでは、空を かえられないみたい');
  m.cd[i] = o.cd;
  m.fr[i] = 1;
  const full = oroFull(m);
  m.lit |= 1 << i;
  oroSay(o.n);
  puff(oroMouth(i), 22, o.p, { s: 2.6, vy: 2, g: 1, sz: 0.3, l: 0.8 });
  [
    () => {
      // 火: うしろへ ふいて、前へ
      m.jet = 0.85;
      m.jd = P.yaw;
      Snd.note(90, 0, 0.8, 0.22, 'sawtooth', 45);
      Snd.note(300, 0, 0.5, 0.06, 'triangle', 900);
    },
    () => {
      p.y += 0.2;
      P.vel.y = 41 * (P.biome == 'moon' ? 0.62 : 1);
      P.ground = false;
      P.air = 0.2;
      P.jumps = 1;
      Snd.play('splash');
      Snd.note(200, 0, 0.9, 0.12, 'sine', 900);
      puff(V3(p.x, p.y, p.z), 50, o.p, { s: 6, vy: 9, g: 12, sz: 0.3 });
      const c = new T.Group(),
        A = new T.Mesh(new T.CylinderGeometry(1.2, 1.9, 1, 26, 1, true).translate(0, 0.5, 0), oroGlow('#3f96e8', 0.32)),
        B = new T.Mesh(new T.CylinderGeometry(0.7, 1.2, 1, 20, 1, true).translate(0, 0.5, 0), oroGlow('#7cc4f0', 0.26)),
        y0 = p.y - 0.3;
      c.add(A, B);
      c.position.set(p.x, y0, p.z);
      oroAdd(c, 1.9, (q, e) => {
        q.scale.set(
          1,
          Math.max(0.1, 34 * Math.sin(Math.min(1, e / 0.95) * Math.PI * 0.62) * (e > 1.2 ? Math.max(0, (1.9 - e) / 0.7) : 1)),
          1,
        );
        A.material.opacity = 0.32 * clamp((1.9 - e) * 1.6);
        B.material.opacity = 0.26 * clamp((1.9 - e) * 1.6);
        if (e < 1.3)
          puff(V3(q.position.x, y0 + q.scale.y * Math.random(), q.position.z), 2, o.p, { s: 3, vy: 2, g: 14, r: 1.2, sz: 0.26 });
      });
    },
    () => oroRoad(),
    () => {
      m.wind = 9;
      P.vel.y = Math.max(P.vel.y, 11);
      P.ground = false;
      P.air = 0.2;
      Snd.note(500, 0, 1.4, 0.08, 'triangle', 1100);
    },
    () => oroBolts(4),
    () => oroFlowers(),
    () => {
      const r = weather() == 2;
      G.wx = r ? 0 : 2;
      oroSky = 300; // しばらくしたら、いつもの天気に もどる
      toast(r ? '雨雲が さって、空が はれた！' : '雨雲を よんだ！ 雨の日だけの 生きものや 魚に 会えるよ');
      puff(V3(p.x, p.y + 9, p.z), 60, o.p, { s: 7, vy: 1, g: r ? -1 : 6, r: 4, sz: 0.4, l: 1.6 });
      Snd.play('bell');
    },
    () => {
      const nt = U.night.value > 0.5;
      oroMoon = { a: S.time, b: nt ? 1.1 : S.time > 0.68 ? 1.68 : 0.68, t: 0 };
      toast(nt ? '朝を よんだ！' : '月を よんだ！ 夜だけの 生きものに 会えるよ');
      Snd.play('bell');
    },
  ][i]();
  if (!full && oroFull(m)) {
    toast('8つの首が そろった！ 「いっせい いぶき」が つかえるよ（9キー）');
    Snd.play('got');
  }
  oroHud();
}
// 前へ つづく こおりの道。海の上も 谷の上も まっすぐ
function oroRoad() {
  const p = P.pos,
    a = P.yaw,
    y = Math.max(p.y + 0.06, 0.35),
    L = [];
  for (let i = 0; i < 16; i++) {
    const d = 1.4 + i * 5,
      x = p.x + Math.sin(a) * d,
      z = p.z + Math.cos(a) * d;
    if (i > 1 && height(x, z) > y + 1) break; // 山に つきあたったら おわり
    L.push({ x, z, y, w: 2.7, d: 2.62, a });
  }
  while (oroRoads.length > 1) oroMelt(oroRoads.shift());
  const g = new T.InstancedMesh(
      merge([
        part(box(5.2, 0.34, 5), { c: '#3f9fd6', t: '#86cdf0', p: [0, -0.18, 0] }),
        part(box(4.2, 0.03, 4.4), { c: '#a9dcf4', p: [0, 0.0, 0] }),
        ...LR((s) => part(sph(0.34, 14, 10), { c: '#5cb6e4', t: '#c4eafa', p: [s * 2.55, -0.05, 0], s: [0.9, 0.9, 7.2] })),
      ]),
      M_('#ffffff', { v: 1, r: 0.3 }),
      L.length,
    ),
    r = { m: g, L, t: 0, n: 0 };
  g.frustumCulled = false;
  g.receiveShadow = true;
  scene.add(g);
  oroRoads.push(r);
  oroRoadStep(r, 0);
  Snd.note(1400, 0, 0.7, 0.07, 'triangle', 2600);
  Snd.note(900, 0, 0.5, 0.06, 'sine', 1900);
}
const oroMelt = (r) => {
  for (const q of r.L) {
    const i = platforms.indexOf(q);
    if (i >= 0) platforms.splice(i, 1);
  }
  oroDrop(r.m);
};
const _om = new T.Matrix4(),
  _oq = new T.Quaternion(),
  _os = V3(),
  _oe = new T.Euler();
function oroRoadStep(r, dt) {
  r.t += dt;
  const n = Math.min(r.L.length, Math.floor(r.t / 0.05) + 1);
  for (; r.n < n; r.n++) {
    const q = r.L[r.n];
    platforms.push(q);
    puff(V3(q.x, q.y, q.z), 9, ORO[2].p, { s: 3, vy: 2.5, g: 5, r: 2, sz: 0.24 });
  }
  if (r.t < 1.6 || r.t > 38)
    r.L.forEach((q, i) => {
      const k = clamp((r.t - i * 0.05) / 0.3) * clamp((40 - r.t) / 1.5);
      _om.compose(
        _os.set(q.x, q.y - (1 - k) * 0.5, q.z),
        _oq.setFromEuler(_oe.set(0, q.a, 0)),
        V3(k || 0.001, k || 0.001, k || 0.001),
      );
      r.m.setMatrixAt(i, _om);
      r.m.instanceMatrix.needsUpdate = true;
    });
  return r.t > 40;
}
const onOroRoad = () =>
  oroRoads.some((r) => r.L.some((q, i) => i < r.n && Math.abs(q.y - P.pos.y) < 1.4 && hyp(q.x - P.pos.x, q.z - P.pos.z) < 3.8));
// いなずま: おちた所に 素材
function oroBolts(n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      d = 5 + Math.random() * 6;
    let at = V3(
        P.pos.x + Math.cos(a) * d,
        critY(P.pos.x + Math.cos(a) * d, P.pos.z + Math.sin(a) * d),
        P.pos.z + Math.sin(a) * d,
      ),
      hit = 0;
    if (S.make)
      for (let q = 0; q < 6 && !hit; q++)
        if (dropMat(P.pos, 4 + Math.random() * 7, 1, Math.random() < 0.08 ? 'houseki' : null)) {
          hit = 1;
          const c = matM[matM.length - 1];
          at = c.b.clone();
          c.m.scale.setScalar(1.5);
        }
    if (!hit) oroPearl(at, 1);
    at.y = Math.max(at.y, 0);
    const L = [];
    let q = [at.x, at.y, at.z];
    for (let j = 1; j < 8; j++) {
      const w = [at.x + (Math.random() - 0.5) * 3.4, at.y + j * 4, at.z + (Math.random() - 0.5) * 3.4];
      L.push(...limb(q, w, 0.1 + j * 0.02, 0.12 + j * 0.02, '#fff9d0'));
      q = w;
    }
    const b = new T.Mesh(merge(L), oroGlow('#fff3a0', 1));
    b.visible = false;
    let on = 0;
    oroAdd(b, 0.35 + i * 0.16, (o, e) => {
      const k = e - i * 0.16;
      if (k < 0 || on > 1) return;
      if (!on) {
        on = 1;
        puff(at, 26, ORO[4].p, { s: 5, vy: 6, g: 9, sz: 0.3 });
        Snd.note(1800, 0, 0.12, 0.08, 'sawtooth', 200);
        Snd.note(70, 0, 0.7, 0.16, 'triangle', 34);
      }
      o.visible = k < 0.1 || k > 0.16;
      o.material.opacity = clamp((0.35 - k) * 4);
    });
  }
}
function oroPearl(at, n) {
  const g = new T.Mesh(EGG[0], EGG[1]),
    a = Math.random() * TAU;
  g.scale.setScalar(n > 1 ? 1.6 : 1.1);
  g.position.set(at.x, at.y + 0.6, at.z);
  scene.add(g);
  eggs.push({ m: g, n, t: 0, a: g.position.clone(), v: V3(Math.sin(a) * 3, 8 + Math.random() * 4, Math.cos(a) * 3) });
}
// 花の香り: まわりに花がさき、生きものが よってくる
function oroFlowers() {
  const N = 44,
    p = P.pos,
    at = [];
  for (let i = 0; i < N * 2 && at.length < N; i++) {
    const a = i * 2.4,
      d = 2.4 + Math.sqrt(i / N) * 7,
      x = p.x + Math.cos(a) * d,
      z = p.z + Math.sin(a) * d,
      y = critY(x, z);
    if (Math.abs(y - p.y) < 4 && (y > 0.3 || P.biome == 'city')) at.push([x, y, z, a, 0.8 + Math.random() * 0.7, d]);
  }
  if (at.length) {
    const m = new T.InstancedMesh(
      merge([
        part(cyl(0.02, 0.028, 0.4, 6), { c: '#4f9a4a', p: [0, 0.2, 0] }),
        ...range(5).map((i) =>
          part(sph(0.1, 10, 7), {
            c: '#ffffff',
            p: [Math.cos(i * 1.257) * 0.115, 0.42, Math.sin(i * 1.257) * 0.115],
            s: [1, 0.45, 1],
          }),
        ),
        part(sph(0.065, 10, 7), { c: '#ffe27a', p: [0, 0.45, 0] }),
      ]),
      M_('#ffffff', { v: 1, e: 0.08, ec: '#ffd0e4' }),
      at.length,
    );
    m.frustumCulled = false;
    at.forEach((_, i) => m.setColorAt(i, C(['#ff9ccb', '#ffd3e6', '#ffb0a0', '#e3c0ff', '#fff'][i % 5])));
    let done = 0;
    oroAdd(m, 26, (o, e) => {
      if (e > 2 && e < 24.5 && done++) return;
      at.forEach(([x, y, z, a, s, d], i) => {
        const k = Math.max(0.001, s * 1.35 * sstep(0, 0.5, e - d * 0.07) * clamp((26 - e) / 1.4));
        o.setMatrixAt(i, _om.compose(_os.set(x, y, z), _oq.setFromEuler(_oe.set(0, a, 0)), V3(k, k, k)));
      });
      o.instanceMatrix.needsUpdate = true;
    });
  }
  puff(V3(p.x, p.y + 1, p.z), 60, ORO[5].p, { s: 7, vy: 4, g: 1, sz: 0.28, l: 1.8 });
  [659, 784, 988, 1175].forEach((f, i) => Snd.note(f, (Snd.x?.currentTime || 0) + i * 0.08, 0.5, 0.07));
  const n0 = critM.length;
  for (let i = 0; i < 4; i++) (critT = 0), stepCrit(0, U.time.value);
  const L = critM.slice(n0),
    nw = L.find((c) => !S.book[c.k]);
  toast(
    nw
      ? 'はじめて見る 生きものが よってきた！ 歩いて 近づいてみよう'
      : L.length
        ? '花の香りに、生きものが よってきた！'
        : 'まわりに 花が さいた！',
  );
}
// いっせい いぶき: 8つの首が いちどに
function oroAll() {
  const m = P.mt;
  if (!m?.d.oro || !oroFull(m) || m.all > 0) return;
  m.all = 3.4;
  m.lit = 0;
  oroSay('いっせい いぶき！');
  Snd.play('win');
  Snd.note(60, 0, 2.6, 0.24, 'sawtooth', 120);
  const g = new T.Group(),
    B = ORO.map((o) => {
      const b = new T.Mesh(new T.CylinderGeometry(0.7, 0.1, 1, 14, 1, true).translate(0, 0.5, 0), oroGlow(o.c, 0.75));
      g.add(b);
      return b;
    }),
    up = V3(0, 1, 0),
    d = V3();
  oroAdd(g, 3.2, (_, e) => {
    if (!P.mt?.oro) return void (g.visible = false);
    B.forEach((b, i) => {
      const h = P.mt.oro.H[i];
      b.position.copy(oroMouth(i));
      d.set(h.fx, h.fy, h.fz).transformDirection(P.mt.q.matrixWorld);
      b.quaternion.setFromUnitVectors(up, d);
      const k = sstep(0.35 + i * 0.04, 0.8, e) * clamp((3.2 - e) * 2.5);
      b.scale.set(k * (1 + Math.sin(e * 40 + i) * 0.12) + 0.001, 26 * k + 0.001, k + 0.001);
      if (k > 0.5 && Math.random() < 0.6)
        puff(V3(b.position.x + d.x * 26, b.position.y + d.y * 26, b.position.z + d.z * 26), 3, ORO[i].p, {
          s: 5,
          vy: 3,
          g: 4,
          sz: 0.4,
          l: 1.4,
        });
    });
  });
  oroHud();
}
let oroSayT = 0;
const oroSay = (s) => {
  const e = $('#orot');
  if (e) (e.textContent = s), (oroSayT = 1.6);
};
// 上の ボタン
function oroHud() {
  let e = $('#oro');
  const m = P.mt?.d.oro ? P.mt : null,
    s = oroS?.st == 'pat';
  if (!e) {
    if (!m && !s) return;
    e = document.createElement('div');
    e.id = 'oro';
    e.innerHTML =
      ORO.map(
        (o, i) =>
          `<button data-o="${i}" style="--c:${o.c}" aria-label="${o.n}" title="${o.n}：${o.d}（${i + 1}）">${o.k}<i></i></button>`,
      ).join('') + '<button id="oroa">いっせい いぶき！</button><p id="orot"></p>';
    $('#hud').append(e);
    for (const b of e.querySelectorAll('[data-o]')) b.onclick = () => (b.blur(), oroFire(+b.dataset.o));
    $('#oroa').onclick = () => ($('#oroa').blur(), oroAll());
  }
  e.hidden = !m && !s;
  if (e.hidden) return;
  e.classList.toggle('pat', !m);
  $('#oroa').hidden = !m || !oroFull(m) || m.all > 0;
  for (const b of e.querySelectorAll('[data-o]')) {
    const i = +b.dataset.o;
    b.classList.toggle('on', !!m && S.oro.s == i);
    b.classList.toggle('lit', m ? !!(m.lit & (1 << i)) : !!oroS.ok[i]);
    b.lastChild.style.height = m ? (m.cd[i] / ORO[i].cd) * 100 + '%' : 0;
  }
  if (!m) $('#orot').textContent = `なでた 首 ${oroS.ok.filter(Boolean).length} / 8`;
}
// 乗っているあいだの 毎コマ
function stepOroMount(dt, t) {
  const m = P.mt;
  if (!m?.d.oro) return;
  const v = P.vel,
    p = P.pos,
    o = m.oro;
  m.all = Math.max(0, (m.all || 0) - dt);
  if (m.jet > 0) {
    m.jet -= dt;
    P.stun = m.jet > 0 ? 0.1 : 0;
    v.x = Math.sin(m.jd) * 42;
    v.z = Math.cos(m.jd) * 42;
    v.y = Math.max(v.y, 0);
    P.yaw = m.jd;
    puff(V3(p.x - Math.sin(m.jd) * 2.2, p.y + 0.9, p.z - Math.cos(m.jd) * 2.2), 5, ORO[0].p, {
      s: 2,
      vy: 1.4,
      g: -1,
      r: 0.8,
      sz: 0.5,
      l: 0.7,
    });
  }
  if (m.wind > 0) {
    m.wind -= dt;
    if (!P.ground) {
      const h = K.Space || In.held || GP[0].a;
      v.y = h ? lerp(v.y, p.y > flyTop() ? 0 : 6, 1 - Math.exp(-dt * 4)) : Math.max(v.y, -1.6);
    }
    const a = t * 9;
    for (const s of [0, Math.PI])
      puff(V3(p.x + Math.cos(a + s) * 2.4, p.y + 0.2 + ((t * 2) % 1) * 1.6, p.z + Math.sin(a + s) * 2.4), 1, ORO[3].p, {
        s: 0.4,
        vy: 1.4,
        g: -0.5,
        sz: 0.24,
        l: 0.7,
      });
  }
  if (m.all > 0) {
    m.hit = (m.hit || 0) - dt;
    if (m.all < 2.5 && m.hit < 0) {
      m.hit = 0.26;
      const a = Math.random() * TAU;
      oroPearl(V3(p.x + Math.cos(a) * 3, p.y + 5, p.z + Math.sin(a) * 3), 4);
    }
  } else m.hit = 0;
  const run = clamp(hyp(v.x, v.z) / 20),
    q = m.tg || (m.tg = {});
  o.H.forEach((h, i) => {
    m.cd[i] = Math.max(0, m.cd[i] - dt);
    m.fr[i] = Math.max(0, m.fr[i] - dt * 1.3);
    oroRest(i, q);
    const f = m.fr[i],
      sel = S.oro.s == i;
    if (m.all > 0) (q.y += 0.9), (q.z -= 0.5), (q.pt = -0.95), (q.yw *= 3.4);
    else {
      q.y += (sel ? 0.28 : 0) + f * 0.35 - run * 0.12;
      q.z += (sel ? 0.12 : 0) + f * 0.5;
      q.x += clamp(-P.turn * 0.35, -0.4, 0.4);
      q.yw += clamp(P.turn * 0.4, -0.5, 0.5);
      if (f > 0) q.pt = i == 0 ? 0.1 : i == 1 || i == 2 ? 0.55 : -0.6;
    }
    const k = 1 - Math.exp(-dt * (f > 0 || m.all > 0 ? 11 : 5));
    for (const c in q) h[c] = lerp(h[c], q[c], k);
    h.jw = lerp(h.jw, f > 0 || m.all > 0 ? 1 : 0, 1 - Math.exp(-dt * 14));
  });
  o.draw(t);
  if ((m.hu = (m.hu || 0) - dt) < 0) (m.hu = 0.12), oroHud();
}

// ---- 出会い ---- ほたる湿地の はずれの、こけの丘
const OAT = [-348, 185],
  OSC = 2.15,
  OBR = 9.8; // たるまでの 長さ
let oroS = null; // { g, m: 体, T: たる, st: sleep/up/pat/end, ok, pt, gz }
const oroAng = (i) => ((i - 3.5) * TAU) / 8;
const oroBar = (i, r = OBR) => V3(OAT[0] + Math.sin(oroAng(i)) * r, 0, OAT[1] + Math.cos(oroAng(i)) * r);
function oroBuild() {
  const g = new T.Group(),
    y = height(...OAT),
    m = oroModel(1);
  m.g.scale.setScalar(OSC);
  m.g.position.set(OAT[0], y - 1.15, OAT[1]);
  m.H.forEach((h) => ((h.on = 0), (h.sw = 0.3)));
  m.draw(0);
  const T_ = range(8).map((i) => {
    const p = oroBar(i),
      q = addProp(
        [
          part(cyl(0.72, 0.72, 0.5, 24), { c: '#c98f56', t: '#e2b47c', p: [0, 0.85, 0] }),
          part(cyl(0.72, 0.6, 0.62, 24), { c: '#a8713f', t: '#c98f56', p: [0, 0.31, 0] }),
          ...[0.24, 0.92].map((h, j) =>
            part(tor(j ? 0.735 : 0.67, 0.045, 8, 30), { c: ORO[i].c, p: [0, h, 0], r: [Math.PI / 2, 0, 0] }),
          ),
          part(tor(0.68, 0.05, 8, 30), { c: '#8a5a34', p: [0, 1.1, 0], r: [Math.PI / 2, 0, 0] }),
          part(cyl(0.64, 0.64, 0.04, 24), { c: '#4a2e1c', p: [0, 1.09, 0] }),
        ],
        p.x,
        height(p.x, p.z),
        p.z,
      ),
      w = new T.Mesh(cyl(0.62, 0.62, 0.05, 24), M_('#ff9a5a', { r: 0.15, e: 0.18 }));
    w.position.set(p.x, height(p.x, p.z) + 1.1, p.z);
    scene.remove(q);
    addCollider(p.x, p.z, 0.75, height(p.x, p.z) + 1.1);
    g.add(q, w);
    return w;
  });
  // 入り口の 小さな とりい
  const d = 15.5,
    a = Math.atan2(-OAT[0], -OAT[1]),
    tx = OAT[0] + Math.sin(a) * d,
    tz = OAT[1] + Math.cos(a) * d,
    tr = addProp(
      [
        ...LR((s) => part(cyl(0.2, 0.25, 4.4, 16), { c: '#d8482f', t: '#f0694a', p: [s * 1.9, 2.0, 0], r: [0, 0, s * 0.03] })),
        part(box(5.6, 0.34, 0.5), { c: '#3a3140', p: [0, 4.45, 0] }),
        part(box(5.1, 0.26, 0.42), { c: '#f0694a', p: [0, 4.17, 0] }),
        part(box(4.4, 0.24, 0.3), { c: '#e0553a', p: [0, 3.4, 0] }),
        ...LR((s) => part(cyl(0.34, 0.4, 0.5, 16), { c: '#4a4250', p: [s * 1.92, 0.1, 0] })),
      ],
      tx,
      Math.min(height(tx + Math.cos(a) * 1.9, tz - Math.sin(a) * 1.9), height(tx - Math.cos(a) * 1.9, tz + Math.sin(a) * 1.9)),
      tz,
      a,
    );
  scene.remove(tr);
  for (const s of [-1, 1]) addCollider(tx + Math.cos(a) * 1.9 * s, tz - Math.sin(a) * 1.9 * s, 0.3, height(tx, tz) + 5);
  g.add(m.g, tr);
  // 見はりの 目の光
  const eye = new T.Mesh(new T.ConeGeometry(1.5, 1, 26, 1, true).translate(0, -0.5, 0), oroGlow('#ffe27a', 0.3));
  eye.visible = false;
  g.add(eye);
  scene.add(g);
  oroS = { g, m, T: T_, eye, st: 'sleep', t: 0, ok: [], pt: Array(8).fill(0), gz: null, col: addCollider(...OAT, 3.1, y + 3.4) };
}
function oroReset(msg) {
  const o = oroS;
  Object.assign(o, { st: 'sleep', t: 0, ok: [], od: [], pt: Array(8).fill(0), gz: null, dr: 0 });
  o.eye.visible = false;
  if (msg) toast(msg);
  oroHud();
}
const oroFood = () =>
  Object.keys(CROPS)
    .filter((k) => !CROPS[k][6] && have(k))
    .sort((a, b) => have(b) - have(a))[0];
function oroFill(i) {
  const k = oroFood();
  if (!k)
    return say(
      'からっぽの たる',
      [
        '大きな たるが 8つ、丘を かこんでいる。……あまい においが、すこし 残っている。',
        'はたけの やさいや くだものを 入れられそう。（はたけで そだてると 手に入るよ）',
      ],
      null,
    );
  if (!(S.bag[k] -= 1)) delete S.bag[k];
  S.oro.b |= 1 << i;
  const p = oroBar(i);
  p.y = height(p.x, p.z) + 1.1;
  puff(p, 22, ['#ffb13c', '#ff8a6a', '#ffe27a'], { s: 2, vy: 4, g: 9 });
  Snd.play('splash');
  const n = range(8).filter((j) => !(S.oro.b & (1 << j))).length;
  toast(
    n
      ? `たるに ${CROPS[k][0]}を 入れた！ あまい ジュースに なった（あと ${n}つ）`
      : U.night.value > 0.5
        ? '8つの たるが いっぱいに なった！ ……丘が、うごいた！？'
        : '8つの たるが いっぱいに なった！ 夜に なったら、なにかが 起きそう……',
  );
  hud();
  save(1);
}
function oroNear(c, D) {
  const o = oroS;
  if (!o || dimOf(P.pos.x) || hyp(P.pos.x - OAT[0], P.pos.z - OAT[1]) > 20 || P.mt?.d.oro) return;
  if (o.st != 'sleep') return;
  if (!S.book.x_oro)
    for (let i = 0; i < 8; i++) {
      if (S.oro.b & (1 << i)) continue;
      const p = oroBar(i),
        k = oroFood();
      c(D(p.x, height(p.x, p.z), p.z) - 0.5, k ? `たるに ${CROPS[k][0]}を 入れる` : 'からっぽの たる', () => oroFill(i));
    }
  const d = hyp(P.pos.x - OAT[0], P.pos.z - OAT[1]);
  if (d > 5.6) return;
  if (S.book.x_oro) return c(2.4, 'ヤマタノオロチに のる', () => mountUp('x_oro'));
  c(2.4, 'こけの 丘を しらべる', () =>
    S.oro.b == 255 && U.night.value <= 0.5
      ? say(
          'こけの 丘',
          ['すう……すう……。丘の 中から、寝息が きこえる。それも、8つ。', '夜になったら、目を さますかもしれない。'],
          [
            ['夜まで まつ', () => ((S.time = 0.68), Snd.play('bell'))],
            ['また あとで', 0],
          ],
        )
      : say(
          'こけの 丘',
          [
            'ふかふかの こけが はえた、まるい 丘。……いま、すこし うごいた？',
            'まわりに、からっぽの たるが 8つ。なにか 入れて ほしそうに ならんでいる。',
          ],
          null,
        ),
  );
}
function stepOroSite(dt, t) {
  const p = P.pos,
    d = dimOf(p.x) ? 999 : hyp(p.x - OAT[0], p.z - OAT[1]);
  if (!oroS) {
    if (d < 260 && G.playing) oroBuild();
    return;
  }
  const o = oroS,
    away = !!P.mt?.d.oro;
  o.g.visible = d < 260;
  o.m.g.visible = !away;
  if (away || o.gone) (o.gone = away), away ? (o.col.rm = -9) : delete o.col.rm;
  if (!o.g.visible) return void (o.st != 'sleep' && oroReset());
  o.T.forEach((w, i) => (w.visible = !!(S.oro.b & (1 << i)) && !S.book.x_oro));
  o.t += dt;
  const H = o.m.H,
    y0 = o.m.g.position.y;
  // 寝息で、丘が ふくらむ
  const br = 1 + Math.sin(t * 1.5) * 0.012;
  o.m.body.scale.set(br, br * (1 + Math.sin(t * 1.5) * 0.02), br);
  if (o.st == 'sleep') {
    if (H[0].on > 0) H.forEach((h) => (h.on = Math.max(0, h.on - dt))), o.m.draw(t);
    o.m.neck.visible = H[0].on > 0;
    for (const k in o.m.I) o.m.I[k].visible = H[0].on > 0;
    if (d < 22 && Math.random() < dt * 0.9)
      puff(V3(OAT[0], y0 + 4.6, OAT[1]), 1, ['#fff', '#dff0ff'], { s: 0.3, vy: 1.1, g: -0.2, sz: 0.4, l: 2 });
    if (d < 24 && !o.hi && !S.book.x_oro && !talk.on) (o.hi = 1), toast('こけの丘が、寝息みたいに ふくらんでいる……？');
    if (
      !S.book.x_oro &&
      S.oro.b == 255 &&
      U.night.value > 0.5 &&
      d < 19 &&
      !talk.on &&
      !panel &&
      !P.mt &&
      !P.ride &&
      !P.fish &&
      !frozen()
    ) {
      o.st = 'up';
      o.t = 0;
      toast('ごごごご……。丘から、8つの 首が！');
      Snd.note(48, 0, 3, 0.3, 'sawtooth', 70);
      puff(V3(OAT[0], y0 + 3, OAT[1]), 90, ['#7a9a4a', '#a8875a', '#d8f0a0'], { s: 9, vy: 9, g: 12, r: 3, sz: 0.4, l: 1.4 });
    }
    return;
  }
  o.m.neck.visible = true;
  for (const k in o.m.I) o.m.I[k].visible = true;
  if (d > 46 || P.ride || P.room) return oroReset('8つの首は、また ねむって しまった……');
  if (P.mt) mountOff(); // なでるときは、自分の足で
  const loc = (x, y, z) => [(x - OAT[0]) / OSC, (y - y0) / OSC, (z - OAT[1]) / OSC],
    sp = hyp(P.vel.x, P.vel.z),
    to = (h, x, y, z, yw, pt, k) => {
      h.x = lerp(h.x, x, k);
      h.y = lerp(h.y, y, k);
      h.z = lerp(h.z, z, k);
      h.yw += Math.atan2(Math.sin(yw - h.yw), Math.cos(yw - h.yw)) * k;
      h.pt = lerp(h.pt, pt, k);
    },
    G_ = o.gz;
  H.forEach((h, i) => {
    const a = oroAng(i),
      k = 1 - Math.exp(-dt * 4);
    h.on = Math.min(1, h.on + dt * 0.7);
    const at = (r, y, yw, pt) => {
      const q = V3(OAT[0] + Math.sin(a) * r, 0, OAT[1] + Math.cos(a) * r);
      return to(h, ...loc(q.x, height(q.x, q.z) + y, q.z), yw, pt, k);
    };
    h.jw = 0;
    h.sw = 0.3;
    if (o.st == 'up') {
      if (o.t < 2.2) at(4.6, 5.6, a, 0), (h.ey = 1), (h.sw = 1);
      else if (o.t < 5.4) {
        // ごくごく
        at(8.2, 2.05 + Math.sin(t * 9 + i) * 0.12, a, 0.85);
        h.jw = 0.5 + Math.sin(t * 9 + i) * 0.4;
        if (Math.random() < dt * 3)
          puff(oroBar(i).setY(height(oroBar(i).x, oroBar(i).z) + 1.2), 2, ['#ffb13c', '#fff'], { s: 1, vy: 2, g: 7 });
      } else at(7.3, 0.5, a, 0.05), (h.ey = 0);
      return;
    }
    if (o.st == 'end' || o.ok[i]) {
      // なでてもらった首: ごきげんで うぱを見る
      const me = Math.atan2(p.x - (OAT[0] + h.x * OSC), p.z - (OAT[1] + h.z * OSC));
      at(5.4, 3.4 + (i % 2) * 0.7, me, 0.25);
      h.ey = 1;
      h.sw = 1.2;
      return;
    }
    if (G_ && G_.i == i && G_.st != 'wait') {
      const me = Math.atan2(p.x - (OAT[0] + h.x * OSC), p.z - (OAT[1] + h.z * OSC));
      at(6.2, G_.st == 'warn' ? 1.7 : 3.6, me, G_.st == 'warn' ? 0 : 0.3);
      h.ey = G_.st == 'look' ? 1 : 0;
      return;
    }
    at(7.3, 0.5 + o.pt[i] * 0.3, a, 0.05);
    h.ey = 0;
  });
  if (o.st == 'up') {
    if (o.t > 2.2 && !o.dr) (o.dr = 1), toast('たるの ジュースを、ごくごく のんでいる！'), Snd.play('bell');
    if (o.t > 6.6) {
      o.dr = 0;
      o.st = 'pat';
      o.gz = { st: 'wait', t: 4.5 };
      toast('おなかいっぱいで、うとうと……。いまのうちに、8つの頭を そっと なでよう！');
      oroHud();
    }
    return o.m.draw(t);
  }
  if (o.st == 'pat') {
    // なでる: 頭の そばに しばらく いる
    H.forEach((h, i) => {
      if (o.ok[i] || (G_.i == i && G_.st != 'wait')) return;
      const x = OAT[0] + h.px * OSC,
        z = OAT[1] + h.pz * OSC,
        y = y0 + h.py * OSC,
        n = hyp(x - p.x, z - p.z) < 3.1 || p2near(x, P2.pos.y, z, 3.1);
      if (!n) return void (o.pt[i] = Math.max(0, o.pt[i] - dt * 0.3));
      o.pt[i] += dt / 1.5;
      if (Math.random() < dt * 7)
        puff(V3(x, y + 0.8, z), 1, ['#ff9cc0', '#ffd3e2', ORO[i].c], { s: 0.6, vy: 1.8, g: 0, sz: 0.3, l: 1 });
      if (o.pt[i] < 1) return;
      o.ok[i] = 1;
      (o.od ||= []).push(i);
      const c = o.ok.filter(Boolean).length;
      Snd.note(523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][c - 1] / 12), 0, 0.5, 0.14);
      puff(V3(x, y + 1, z), 30, ['#ff9cc0', '#ffe27a', ORO[i].c], { s: 3.5, vy: 5 });
      oroHud();
      if (c == 8) oroWin();
    });
    if (o.st != 'pat') return o.m.draw(t);
    // だるまさんが ころんだ: ときどき 1つの首が 目をあけて 見まわす
    G_.t -= dt;
    if (G_.t < 0) {
      if (G_.st == 'wait') {
        const L = range(8).filter((i) => !o.ok[i]);
        Object.assign(G_, { st: 'warn', t: 1.1, i: L[(Math.random() * L.length) | 0] });
        o.pt[G_.i] = 0;
        Snd.note(660, 0, 0.25, 0.14, 'triangle', 990);
        if (!o.tip) (o.tip = 1), toast('あっ、1つ 目を さましそう！ 目が あいているあいだは、ぴたっと 止まろう');
      } else if (G_.st == 'warn') {
        Object.assign(G_, { st: 'look', t: 2.1 });
        Snd.note(330, 0, 0.5, 0.12, 'triangle');
      } else {
        Object.assign(G_, { st: 'wait', t: 3 + Math.random() * 2.6 });
        Snd.play('pearl');
      }
    }
    const h = H[G_.i];
    o.eye.visible = G_.st == 'look';
    if (h && G_.st == 'warn' && Math.random() < dt * 14)
      puff(V3(OAT[0] + h.px * OSC, y0 + h.py * OSC + 1.4, OAT[1] + h.pz * OSC), 1, ['#ffe27a', '#fff'], {
        s: 0.9,
        vy: 2.4,
        g: 3,
        sz: 0.34,
      });
    if (h && G_.st == 'look') {
      const e = V3(OAT[0] + (h.px + h.fx * 0.5) * OSC, y0 + (h.py + 0.15 + h.fy * 0.5) * OSC, OAT[1] + (h.pz + h.fz * 0.5) * OSC),
        q = V3(p.x, p.y + 0.5, p.z),
        L = e.distanceTo(q);
      o.eye.position.copy(e);
      o.eye.quaternion.setFromUnitVectors(V3(0, -1, 0), q.sub(e).normalize());
      o.eye.scale.set(1, L * 1.05, 1);
      if (G_.t < 1.75 && d < 24 && !fxOn('friend') && (sp > 1.6 || P.vel.y > 2)) {
        // 見つかった: 水鉄砲で ぴゅーっ
        const a = Math.atan2(p.x - OAT[0], p.z - OAT[1]);
        P.vel.set(Math.sin(a) * 15, 8, Math.cos(a) * 15);
        P.stun = 0.5;
        P.ground = false;
        puff(e, 40, ['#4aa8ff', '#bdf3ff', '#fff'], { s: 5, vy: 3, g: 8 });
        puff(V3(p.x, p.y + 0.6, p.z), 30, ['#4aa8ff', '#bdf3ff', '#fff'], { s: 4, vy: 5, g: 10 });
        Snd.play('splash');
        const l = (o.od || []).pop();
        if (l != null) (o.ok[l] = 0), (o.pt[l] = 0);
        toast(
          l != null
            ? 'みつかった！ 水を かけられて、首が 1つ また ねちゃった'
            : 'みつかった！ 水を ぴゅーっ！ 目が あいたら、止まろう',
        );
        Object.assign(G_, { st: 'wait', t: 4.2 });
        oroHud();
      }
    } else o.eye.visible = false;
  }
  o.m.draw(t);
}
function oroWin() {
  const o = oroS;
  o.st = 'end';
  o.od = [];
  o.eye.visible = false;
  oroHud();
  S.pearls += 95;
  register('x_oro', 1);
  for (const h of S.homes) h.own.st_oro = (h.own.st_oro || 0) + 1;
  save(1);
  puff(
    V3(OAT[0], height(...OAT) + 5, OAT[1]),
    120,
    ORO.map((e) => e.c),
    { s: 9, vy: 8, g: 4, r: 3, sz: 0.36, l: 2 },
  );
  Snd.play('win');
  P.vel.set(0, 0, 0);
  say(
    'ヤマタノオロチ',
    [
      '「くすぐったーい！」「もっと なでて！」「ぼくも！」「わたしも！」',
      '「しーっ。じゅんばん、じゅんばん。……ぼくたち、ヤマタノオロチ。8つで ひとり、なんだ」',
      '「むかしは、ここで みんなが おまつりを してくれたの。でも いつのまにか、丘だと 思われちゃって」',
      '「あまい ジュース、ひさしぶり！」「なでてもらったのも！」「ねえ、いっしょに 行っていい？」',
      'でんせつの「ヤマタノオロチ」と 友だちになった！',
      'しんじゅ100と「ヤマタノオロチの置物」、「くさなぎの つるぎ」を もらった！（置物は、おうちに1つずつ）',
    ],
    () => {
      giveItem('orotsuru');
      if (Object.keys(MYTH).every((k) => S.book[k])) giveItem('uhorn');
      oroReset();
      mountUp('x_oro');
      hud();
      save(1);
    },
  );
}
// デバッグ: たるが いっぱいの 夜から はじめる
function oroDemo() {
  delete S.book.x_oro;
  S.oro.b = 255;
  S.time = 0.68;
  if (oroS) oroReset();
}
ITEMS.orotsuru = {
  n: 'くさなぎの つるぎ',
  s: 'back',
  build: (f) => {
    const g = new T.Group();
    g.add(
      mesh(new T.SphereGeometry(1, 18, 14), M_('#bfeee0', { r: 0.18, m: 0.35, e: 0.2, ec: '#7fe8c8' }), [0, 0.34, 0], [0, 0, 0]),
      mesh(tor(0.075, 0.026, 10, 22), M_('#ffd34d', { r: 0.3, m: 0.3 }), [0, -0.05, 0], [Math.PI / 2, 0, 0]),
      mesh(cyl(0.034, 0.034, 0.2, 12), '#2c9484', [0, -0.16, 0], [0, 0, 0]),
      mesh(sph(0.048, 14, 10), M_('#ff6a3c', { e: 0.3 }), [0, -0.28, 0], [0, 0, 0]),
    );
    g.children[0].scale.set(0.085, 0.4, 0.028);
    const w = new T.Group();
    g.rotation.z = Math.PI - 0.75;
    w.add(g);
    w.position.set(0.06, 0.5, -0.42);
    f('torso', w);
  },
};

function stepOro(dt, t) {
  oroSayT = Math.max(0, oroSayT - dt);
  for (let i = oroFx.length - 1; i >= 0; i--) {
    const e = oroFx[i];
    e.t += dt;
    e.f?.(e.m, e.t);
    if (e.t >= e.L) oroDrop(e.m), oroFx.splice(i, 1);
  }
  for (let i = oroRoads.length - 1; i >= 0; i--) if (oroRoadStep(oroRoads[i], dt)) oroMelt(oroRoads[i]), oroRoads.splice(i, 1);
  if (oroSky > 0 && (oroSky -= dt) <= 0) G.wx = null;
  if (oroMoon) {
    oroMoon.t = Math.min(1, oroMoon.t + dt / 1.8);
    S.time = lerp(oroMoon.a, oroMoon.b, sstep(0, 1, oroMoon.t)) % 1;
    if (oroMoon.t >= 1) oroMoon = null;
  }
  stepOroSite(dt, t);
  stepOroMount(dt, t);
  const e = $('#oro');
  if (e && !e.hidden) {
    if (P.mt?.d.oro) {
      const o = $('#orot');
      if (!oroSayT && o.textContent) o.textContent = '';
    } else if (oroS?.st != 'pat') oroHud();
  }
}
