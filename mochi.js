'use strict';
// 伝説の生きもの 満月ウサギ モチヅキ: 形・「満月もちつき」・月だけの「大満月」・会い方
const MR = 1.3,
  MCY = 1.42;
const freshMoc = () => ({ moc: { d: 0, s: [] } }); // d: 月から おもちを とばした日、s: 島に おちている おもち [x, z]
function cleanMoc(o, f, num, obj) {
  Object.assign(f, freshMoc());
  const d = obj(o.moc);
  f.moc.d = num(d.d, 0, 1e6, 0);
  if (Array.isArray(d.s))
    f.moc.s = d.s
      .filter((e) => Array.isArray(e))
      .slice(0, 3)
      .map((e) => [num(e[0], -600, 600, 0), num(e[1], -600, 600, 0)]);
}
// ---- 形 ---- まんまるの 月
// 月の もよう。せなかに、うすい ウサギの かげ
let mzTx = null;
function moonTex(K) {
  if (mzTx) return mzTx;
  const c = document.createElement('canvas'),
    W = 1024,
    H = 512;
  c.width = W;
  c.height = H;
  const x = c.getContext('2d'),
    g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, K.b);
  g.addColorStop(1, K.a);
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  // ぼかし: 絵の外に かいて、影だけ うつす（filter は iPad で つかえない）
  const soft = (b, a, f) => {
    x.save();
    x.shadowColor = K.m;
    x.shadowBlur = b;
    x.shadowOffsetX = 3000;
    x.globalAlpha = a;
    x.fillStyle = '#000';
    x.translate(-3000, 0);
    x.beginPath();
    f();
    x.fill();
    x.restore();
  };
  const el = (X, Y, a, b, r = 0) => (x.moveTo(X + a * Math.cos(r), Y + a * Math.sin(r)), x.ellipse(X, Y, a, b, r, 0, TAU));
  soft(10, 0.62, () => {
    // ウサギと うす（u=.75 が せなか）
    x.translate(W * 0.75, 205);
    x.scale(1.25, 1.12);
    el(28, 30, 46, 38);
    el(-20, -12, 29, 25);
    el(-4, -58, 10, 34, 0.35);
    el(-32, -58, 10, 34, -0.1);
    el(72, 38, 13, 12);
    x.moveTo(-112, 24);
    x.lineTo(-50, 24);
    x.lineTo(-62, 72);
    x.lineTo(-100, 72);
  });
  soft(24, 0.5, () => {
    el(W * 0.5, 190, 58, 36, 0.3);
    el(W * 0.44, 300, 40, 30, -0.3);
    el(W * 0.04, 205, 40, 34, -0.4);
    el(W * 0.07, 335, 44, 28, 0.2);
    el(W * 0.33, 118, 54, 20, 0.1);
    el(W * 0.27, 372, 70, 24, 0.1);
  });
  // クレーター（大きいのを すこしだけ）
  for (const [u, v, r] of [
    [0.085, 262, 17],
    [0.415, 232, 20],
    [0.385, 352, 15],
    [0.55, 268, 22],
    [0.96, 300, 20],
    [0.2, 128, 12],
  ]) {
    x.globalAlpha = 0.55;
    x.fillStyle = K.m;
    x.beginPath();
    el(W * u, v, r, r);
    x.fill();
    x.globalAlpha = 0.9;
    x.fillStyle = K.a;
    x.beginPath();
    el(W * u + r * 0.16, v + r * 0.18, r * 0.8, r * 0.8);
    x.fill();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return (mzTx = t);
}
// かさ（下は 地面に かくれるので、うすくしておく）
let mzGl = null;
const moonGlow = () => {
  if (mzGl) return mzGl;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(64, 64, 25, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,.95)');
  g.addColorStop(0.28, 'rgba(255,255,255,.5)');
  g.addColorStop(0.6, 'rgba(255,255,255,.14)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const f = x.createLinearGradient(0, 70, 0, 98);
  f.addColorStop(0, 'rgba(0,0,0,0)');
  f.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out';
  x.fillStyle = f;
  x.fillRect(0, 70, 128, 58);
  return (mzGl = new T.CanvasTexture(c));
};
// みちかけ: 見ている人から 見た 月の形に なる
function phaseMat(mat, U_) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uPh = U_.ph;
    s.uniforms.uGl = U_.gl;
    s.uniforms.uGc = U_.gc;
    s.fragmentShader =
      'uniform float uPh,uGl;uniform vec3 uGc;float litM;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\nvec3 pn=normalize(vNormal);litM=smoothstep(-.05,.05,pn.x-uPh*sqrt(max(0.,1.-pn.y*pn.y)));diffuseColor.rgb*=mix(vec3(.24,.25,.5),vec3(1.),litM);',
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uGc*litM*uGl;');
  };
  return mat;
}
function mkMochi() {
  const { bb, bl, obj, matV, grpAt, eyesAt, cheeks, line } = Kata(),
    LR = (f) => [-1, 1].flatMap(f),
    K = { a: '#ffd76a', b: '#fff0ae', m: '#e0a640', w: '#fffdf4', p: '#ffb3c4', g: '#ffe58a', r: ['#a9dcf5', '#f3c8f0'] },
    g = new T.Group(),
    up = new T.Group(),
    U_ = { ph: { value: -1.1 }, gl: { value: 0.12 }, gc: { value: C(K.g) } },
    z_ = (x, y) => Math.sqrt(Math.max(0, MR * MR - x * x - (y - MCY) ** 2));
  g.add(up);
  // 体 = 月
  const body = new T.Mesh(sph(MR, 80, 56), phaseMat(new T.MeshStandardMaterial({ map: moonTex(K), roughness: 0.75 }), U_));
  body.userData.fc = '#ffe08a'; // 絵に するときの 色
  body.position.y = MCY;
  body.castShadow = true;
  up.add(body);
  // 顔
  const DK = '#4a2440',
    face = obj([
      ...eyesAt(0.42, MCY + 0.16, z_, 0.15, DK),
      ...cheeks(0.68, MCY - 0.12, z_, 0.15, K.p),
      bl(0.062, '#f0788e', [0, MCY + 0.01, z_(0, MCY)], [1.35, 0.85, 0.7]),
      ...LR((s) => [
        line(
          [
            [0, MCY - 0.06],
            [s * 0.03, MCY - 0.13],
            [s * 0.1, MCY - 0.15],
            [s * 0.165, MCY - 0.1],
          ],
          z_,
          0.017,
          '#8a4a5c',
        ),
      ]),
    ]);
  face.receiveShadow = false;
  up.add(face);
  // ひたいの 三日月
  const sh = new T.Shape();
  sh.absarc(0, 0, 0.17, 0.5, TAU - 0.5, false);
  sh.absarc(0.085, 0, 0.11, TAU - 0.83, 0.83, true);
  const cr = new T.Mesh(
    new T.ExtrudeGeometry(sh, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.015,
      bevelThickness: 0.015,
      bevelSegments: 3,
      curveSegments: 30,
    }),
    M_('#ffb21e', { r: 0.35, e: 0.25 }),
  );
  cr.position.set(0.02, MCY + 0.78, z_(0, MCY + 0.78) - 0.02);
  cr.rotation.set(-0.62, 0, 0.55);
  up.add(cr);
  // まえ足・うしろ足・しっぽ
  const paws = LR((s) => [
    grpAt([s * 0.72, MCY - 0.5, 0.94], obj([bl(0.2, K.w, [0, 0, 0], [0.95, 1.15, 0.9])])),
    grpAt(
      [s * 0.6, 0.2, 0.62],
      obj([bl(0.3, K.w, [0, 0, 0.14], [0.85, 0.66, 1.45]), bl(0.13, K.p, [0, 0.03, 0.55], [0.95, 0.75, 0.35])]),
    ),
  ]);
  const tail = grpAt(
    [0, 0.62, -1.12],
    obj([
      bb(
        [
          [0, 0, 0, 0.2],
          [0, 0.13, -0.08, 0.15],
          [0.1, 0.0, -0.08, 0.15],
          [-0.1, 0.0, -0.08, 0.15],
        ],
        K.w,
        '#ffffff',
        { k: 0.07, a: 40, b: 28 },
      ),
    ]),
  );
  up.add(...paws, tail);
  // 耳（ながくて しなる。まえがわは うすもも）
  const eW = C(K.w),
    eP = C(K.p),
    ears = LR((s) => {
      const m = npTube(
        26,
        24,
        npProf([0.13, 0.2, 0.25, 0.26, 0.23, 0.15, 0.02]),
        (e, w) => eW.clone().lerp(eP, sstep(0.5, 0.78, -Math.sin(w)) * sstep(0.08, 0.2, e) * (1 - sstep(0.78, 0.9, e)) * 0.85),
        matV({ r: 0.7 }),
      );
      up.add(m);
      return [{ m, s, P: range(5).map(() => V3()) }];
    });
  // 羽衣
  const rc = npGrad(K.r[0], K.r[1], K.r[0]),
    rob = npTube(
      70,
      12,
      (e) => 0.34 * Math.sin(Math.PI * clamp(e)) ** 0.5,
      (e) => rc(e),
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.4,
        transparent: true,
        opacity: 0.86,
        side: T.DoubleSide,
        emissive: K.r[0],
        emissiveIntensity: 0.12,
      }),
    ),
    RP = range(13).map(() => V3());
  rob.castShadow = false;
  up.add(rob);
  // かさ（月の ひかりの わ）
  const halo = new T.Sprite(
    new T.SpriteMaterial({ map: moonGlow(), color: K.g, transparent: true, depthWrite: false, opacity: 0.5, fog: false }),
  );
  halo.position.y = MCY;
  g.add(halo);
  const o = {
    g,
    up,
    seat: 2.6,
    sq: 0,
    sv: 0,
    full: 1, // 0=新月 1=満月
    vy: 0,
    lag: 0,
    night: 0,
    anim(t, dt = 0.016) {
      // つぶれる・のびる（ばね）
      o.sv += ((o.tq || 0) - o.sq) * 190 * dt - o.sv * 11 * dt;
      o.sq = clamp(o.sq + o.sv * dt, -0.24, 0.42);
      const q = o.sq,
        br = Math.sin(t * 1.9) * 0.012;
      up.scale.set(1 + q * 0.5, 1 - q + br, 1 + q * 0.5);
      o.lag = lerp(o.lag, clamp(o.vy * 0.05, -1, 1), 1 - Math.exp(-dt * 7));
      U_.ph.value = 1.06 - o.full * 2.16;
      const gl = o.full ** 2;
      U_.gl.value = lerp(0.03, 0.14, gl);
      halo.scale.setScalar(lerp(3.4, 5.1, gl) * (1 + Math.sin(t * 1.6) * 0.02));
      halo.material.opacity = lerp(0.05, 0.26 + o.night * 0.3, gl);
      const L = o.lag,
        tw = Math.sin(t * 0.7) > 0.93 ? Math.sin(t * 24) * 0.06 : 0;
      for (const e of ears) {
        // 上昇で うしろへ、おちると ぴんと 上へ
        const b = 0.34 + Math.max(0, L) * 1.5 + Math.max(0, q) * 1.5 + Math.sin(t * 1.5 + e.s) * 0.05,
          op = 0.16 + Math.max(0, q) * 0.9 + (e.s > 0 ? tw : 0) - Math.min(0, L) * 0.1;
        let x = e.s * 0.44,
          y = MCY + 1.1,
          z = 0.1,
          a = 0.1,
          w = op;
        for (let i = 0; i < 5; i++) {
          e.P[i].set(x, y, z);
          a += b * 0.3;
          w += i * 0.02;
          const l = 0.42 - Math.min(0, L) * 0.03;
          x += e.s * Math.sin(w) * l;
          y += Math.cos(a) * Math.cos(w) * l;
          z -= Math.sin(a) * l;
        }
        e.m.set(e.P, 0.42);
      }
      tail.rotation.x = Math.sin(t * 2.2) * 0.08 + L * 0.3;
      paws[0].position.y = paws[2].position.y = MCY - 0.5 + Math.max(0, -L) * 0.35 + Math.sin(t * 1.9) * 0.015;
      const ft = clamp(Math.abs(L) * 2.2);
      paws[1].position.y = paws[3].position.y = 0.2 - ft * 0.06;
      paws[1].rotation.x = paws[3].rotation.x = ft * 0.75;
      // 羽衣: 前足から うしろへ まわって、ふわりと うく
      RP.forEach((p, i) => {
        const e = i / 12,
          s = e * 2 - 1,
          a = s * 2.35,
          up_ = Math.cos(s * 1.571),
          tl = Math.max(0, Math.abs(s) - 0.72) / 0.28;
        p.set(
          Math.sin(a) * (1.72 + tl * 0.35) + Math.sin(t * 1.2 + i) * 0.05,
          MCY - 0.5 + up_ * 1.9 - L * (0.25 + tl * 0.9) + Math.sin(t * 1.5 - i * 1.1) * 0.13 - tl * 0.25,
          -Math.cos(a) * (1.62 + up_ * 0.25) + Math.cos(t * 1.1 + i * 0.7) * 0.05 + tl * 0.15,
        );
      });
      rob.set(RP, 0.05);
    },
  };
  o.anim(0.6);
  return o;
}

// ---- 場所の 味 ---- [名前, ききめ, おもちの 色, 焼き目の 色]
const MZT = {
    meadow: ['よもぎもち', 'speed', '#b9d98a', '#7fae58'],
    forest: ['くるみもち', 'jump', '#d8b48a', '#8f6238'],
    lake: ['みずまんじゅう', 'swim', '#a8e0ec', '#5fb4cf'],
    beach: ['いそべもち', 'swim', '#f0e2b8', '#3f6a4c'],
    sea: ['しおもち', 'swim', '#c4e4f4', '#6fa8cf'],
    city: ['さんごもち', 'swim', '#ffc0c8', '#f07a8c'],
    snow: ['ゆきもち', 'warm', '#d4e8fb', '#9cc6ee'],
    icev: ['ゆきもち', 'warm', '#d4e8fb', '#9cc6ee'],
    volcano: ['やきもち', 'warm', '#f4cfa0', '#b85a30'],
    desert: ['きなこもち', 'pearl', '#eebf62', '#b9803a'],
    marsh: ['ずんだもち', 'friend', '#b4dc7c', '#6fa048'],
    jungle: ['バナナもち', 'jump', '#ffe48a', '#c99a3a'],
    sky: ['くももち', 'glide', '#eaf0ff', '#a9b8ec'],
    cloud: ['くももち', 'glide', '#eaf0ff', '#a9b8ec'],
    moon: ['つきみもち', 'star', '#ffe08a', '#f0b84a'],
    ruin: ['ごまもち', 'pearl', '#b8b4c4', '#5a5668'],
    valley: ['あわもち', 'speed', '#f4dc8a', '#b9923a'],
    past: ['さくらもち', 'friend', '#ffc8d8', '#6fa05a'],
  },
  mzKey = () => (P.biome == 'home' ? 'meadow' : MZT[P.biome] ? P.biome : 'past'),
  MZP = [
    { n: '三日月', r: 5, h: 3.2, T: 1.05 },
    { n: '半月', r: 9.5, h: 5, T: 1.15 },
    { n: '満月', r: 16, h: 8, T: 1.4 },
    { n: '大満月', r: 34, h: 15, T: 2 }, // 月の 上だけ
  ],
  MZA = 64,
  MZB = 14;
let mz = null, // 地面の おもち
  mzQ = [], // あとで する こと [のこり秒, 関数]
  mzF = [], // とび出した おもち
  mzU = null, // 大満月の 月うさぎ
  mzS = null, // あおい星へ とんでいく おもち
  mzD = [], // 島に おちている おもち
  mzR = null; // ちぢむ 輪
const mzMax = () => (dimOf(P.pos.x) == 'moon' ? 3 : 2),
  mzIn = (s, f) => mzQ.push([s, f]);
// 白くしすぎると まぶしいので、すこし おとす
const mzTone = (c, k = 0.26) => '#' + C(c).lerp(C('#8f7660'), k).getHexString();
// おもちの かたまり（上の まるい 1この形）
const moG = () =>
    (awG.mo ||= ((g) => ((g.userData.c = 1), g))(
      merge([Kata().bb([[0, 0.05, 0, 0.72]], '#ffffff', '#ffffff', { k: 0.2, a: 34, b: 24 })]).scale(1.35, 0.72, 1.35),
    )),
  awMo = (c = '#fff4e2', r = 1, h = r) => {
    const g = new T.Group(),
      m = new T.Mesh(moG(), M_(mzTone(c), { r: 0.5 }));
    m.castShadow = true;
    m.scale.set(r, h, r);
    g.add(m);
    g.userData.s = 1;
    return g;
  },
  // 食べる おもち
  mzMochi = (k) =>
    new T.Mesh(
      (npGeo['mz' + k] ||= merge([
        Kata().bb([[0, 0.3, 0, 0.42]], MZT[k][2], '#' + C(MZT[k][2]).lerp(C('#fff'), 0.3).getHexString(), {
          k: 0.1,
          a: 24,
          b: 16,
        }),
        part(new T.TorusGeometry(0.16, 0.035, 8, 20, 4.4), { c: MZT[k][3], p: [0, 0.71, 0], r: [Math.PI / 2, 0, 0.9] }),
      ])),
      M_('#ffffff', { v: 1, r: 0.5 }),
    );
// ---- ぺったん: 地面が おもちに ----
function mzPound(lv, x, z, o = {}) {
  const k = o.k || mzKey(),
    r = o.r || MZP[lv].r,
    c = MZT[k][2];
  if (!mz || mz.dim != dimOf(x) || hyp(mz.x - x, mz.z - z) > 3 || mz.r < r || mz.k != k) {
    mzEnd();
    const p = [],
      ix = [];
    for (let i = 0; i <= MZB; i++) for (let j = 0; j <= MZA; j++) p.push(0, 0, 0);
    for (let i = 0; i < MZB; i++)
      for (let j = 0; j < MZA; j++) {
        const a = i * (MZA + 1) + j,
          b = a + MZA + 1;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    const m = new T.Mesh(g, M_(mzTone('#' + C(c).lerp(C('#fff'), 0.3).getHexString(), 0.24), { r: 0.5, d: 1 }));
    m.receiveShadow = true;
    m.frustumCulled = false;
    m.position.set(x, 0, z);
    const Y = new Float32Array((MZA + 1) * (MZB + 1)),
      W = new Float32Array(MZA + 1);
    for (let j = 0; j <= MZA; j++) {
      const a = (j / MZA) * TAU;
      W[j] = r * (1 + 0.045 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 3));
      for (let i = 0; i <= MZB; i++) {
        const d = (i / MZB) * W[j],
          X = x + Math.sin(a) * d,
          Z = z + Math.cos(a) * d;
        Y[i * (MZA + 1) + j] = awY(X, Z);
      }
    }
    mz = {
      x,
      z,
      r,
      k,
      c,
      m,
      Y,
      W,
      s: 0.25,
      d: 0,
      v: 0,
      t: 0,
      th: [],
      M: new Map(),
      dim: dimOf(x),
      cr: 0,
      u: { uM: { value: 1 }, uC: { value: C(c).lerp(C('#fff'), 0.2).multiplyScalar(0.92) } },
    };
    mz.wet = !mz.dim && height(x, z) < -0.5;
    if (mz.wet) platforms.push((mz.pl = { x, z, y: 0.35, r: r * 0.92 }));
    scene.add(m);
  }
  mz.t = o.L || 45;
  mz.d = -0.5;
  mz.v = -2;
  mz.live = 3;
  mz.cr = 5;
  // 木や 岩も おもちに
  if (!mz.dim && !mz.wet && P.biome != 'cloud' && P.biome != 'sky')
    for (const q of awProps(r, 26 - mz.th.length, 0.9)) {
      if (hyp(q.x - x, q.z - z) > r) continue;
      yHide(q, 1);
      q.hd = 1;
      clS.x = 1e9;
      const g = new T.Mesh(q.s.full, mzMat(q.s.im.material));
      q.s.full.userData.c = 1;
      g.castShadow = true;
      g.position.set(q.x, q.y, q.z);
      g.rotation.y = q.r;
      g.scale.setScalar(q.k);
      scene.add(g);
      mz.th.push({ q, g, s: q.k, q0: 0, v: 7, y: 0, vy: 5 + lv * 1.6, w: hyp(q.x - x, q.z - z) * 0.03 });
    }
  for (const e of mz.th) (e.v = 7), (e.vy = 5 + lv * 1.6);
  puff(V3(x, awY(x, z) + 0.4, z), 26 + lv * 16, ['#fff', c, '#ffe27a'], { s: 7 + lv * 3, vy: 4, g: 9, r: 1.5 });
  Snd.note(190 - lv * 20, 0, 0.4, 0.28, 'sine', 62);
  Snd.note(420, (Snd.x?.currentTime || 0) + 0.12, 0.18, 0.1, 'sine', 760);
}
function mzMat(o) {
  let m = mz.M.get(o);
  if (m) return m;
  m = o.clone();
  const u = mz.u,
    b = o.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    b?.call(o, s, r);
    s.uniforms.uM = u.uM;
    s.uniforms.uC = u.uC;
    s.fragmentShader =
      'uniform float uM;uniform vec3 uC;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uC*(.84+.3*dot(diffuseColor.rgb,vec3(.3,.5,.2))),uM*.93);',
      );
  };
  m.customProgramCacheKey = () => 'mz' + o.uuid;
  mz.M.set(o, m);
  return m;
}
const mzBack = (e) => {
  scene.remove(e.g);
  yHide(e.q, 0);
  e.q.hd = 0;
  clS.x = 1e9;
};
function mzEnd() {
  if (!mz) return;
  scene.remove(mz.m);
  mz.m.geometry.dispose();
  if (mz.pl) platforms.splice(platforms.indexOf(mz.pl), 1);
  for (const e of mz.th) mzBack(e);
  for (const m of mz.M.values()) m.dispose();
  mz = null;
}
// おもちの 上か
const mzOn = (p) => mz && mz.t > 0.7 && hyp(p.x - mz.x, p.z - mz.z) < mz.r * 0.95 && Math.abs(p.y - awY(p.x, p.z)) < 1.6;
const mzB = [
  { v: 0, g: 1 },
  { v: 0, g: 1 },
];
// おもちの 上では、ジャンプが 高く、おちると はずむ
function mzBounce(o, b) {
  const up = o.vel.y;
  if (b.g && !o.ground && up > 8 && up < 30 && mzOn(o.pos)) o.vel.y *= 1.4;
  else if (!b.g && o.ground && b.v < -9 && mzOn(o.pos)) {
    o.vel.y = Math.min(13, -b.v * 0.55);
    o.ground = false;
    (mz.d = -0.3), (mz.v = -1), (mz.live = 2);
    Snd.note(300, 0, 0.16, 0.08, 'sine', 620);
  }
  b.g = o.ground;
  b.v = o.vel.y;
}
function mzStep(dt, t) {
  for (let i = 0; i < mzQ.length; i++) if ((mzQ[i][0] -= dt) < 0) mzQ.splice(i--, 1)[0][1]();
  if (mz) {
    mz.t -= dt;
    if (mz.t <= 0 || mz.dim != dimOf(P.pos.x) || hyp(P.pos.x - mz.x, P.pos.z - mz.z) > 190) mzEnd();
  }
  if (mz) {
    const o = mz.t > 0.7;
    mz.s = o ? lerp(mz.s, 1, 1 - Math.exp(-dt * 9)) : Math.max(0, mz.t / 0.7);
    mz.v += (-mz.d * 130 - mz.v * 2.6) * dt;
    mz.d = clamp(mz.d + mz.v * dt, -0.5, 0.6);
    if ((mz.live -= dt) > 0 || !o) {
      const p = mz.m.geometry.attributes.position,
        a = p.array,
        R = 0.35 + 0.65 * mz.s;
      for (let i = 0; i <= MZB; i++) {
        const d = i / MZB,
          h =
            d >= 1
              ? -0.12
              : mz.s *
                (0.34 * (1 - d ** 5) ** 0.6 + mz.d * Math.exp(-d * d * 7) + Math.sin(d * 11 - t * 7) * mz.v * 0.012 * (1 - d));
        for (let j = 0; j <= MZA; j++) {
          const b = i * (MZA + 1) + j,
            w = mz.W[j] * d * R,
            q = (j / MZA) * TAU;
          a[b * 3] = Math.sin(q) * w;
          a[b * 3 + 1] = mz.Y[b] + Math.max(h, 0.06 * (1 - d) - 0.12 * d);
          a[b * 3 + 2] = Math.cos(q) * w;
        }
      }
      p.needsUpdate = true;
      mz.m.geometry.computeVertexNormals();
    }
    mz.u.uM.value = o ? 1 : mz.s;
    for (const e of mz.th) {
      if ((e.w -= dt) > 0) continue;
      const f = o ? 1 : mz.s;
      e.f = lerp(e.f || 0, f, 1 - Math.exp(-dt * 9));
      e.v += (-e.q0 * 150 - e.v * 2.4) * dt;
      e.q0 = clamp(e.q0 + e.v * dt, -0.35, 0.45);
      e.vy -= 20 * dt;
      e.y += e.vy * dt;
      if (e.y < 0) {
        if (e.vy < -3) e.v += 4;
        e.y = 0;
        e.vy = mz.cr > 0 && e.vy < -3 ? 3.4 : 0;
      }
      e.g.position.y = e.q.y + e.y;
      const w = 1 + e.f * 0.2 + e.q0 * 0.5;
      e.g.scale.set(w * e.s, (1 - e.f * 0.2 - e.q0 * 0.7) * e.s, w * e.s);
    }
    // 生きものも ぴょんぴょん
    mz.cr -= dt;
    for (const c of critM)
      if (!SWIM[c.f] && hyp(c.m.position.x - mz.x, c.m.position.z - mz.z) < mz.r)
        c.m.position.y += Math.abs(Math.sin(t * 4.4 + c.m.position.x)) * 1.5 * mz.s;
    mzBounce(P, mzB[0]);
    if (P2.on && !P.mt) mzBounce(P2, mzB[1]);
  }
  // 食べる おもち
  for (let i = mzF.length - 1; i >= 0; i--) {
    const e = mzF[i],
      q = e.g.position;
    e.t += dt;
    e.g.rotation.y += dt * 4;
    if (e.t < 0.9) {
      e.v.y -= 13 * dt;
      q.addScaledVector(e.v, dt);
      continue;
    }
    const v = V3(P.pos.x, P.pos.y + (P.mt ? 2.6 : 1), P.pos.z);
    q.lerp(v, 1 - Math.exp(-dt * (2 + (e.t - 0.9) * 9)));
    e.g.scale.multiplyScalar(1 - dt * 1.2);
    if (q.distanceTo(v) > 0.8 && e.t < 3) continue;
    scene.remove(e.g);
    mzF.splice(i, 1);
    if (e.last) mzEat(e.k);
    else Snd.play('pearl');
  }
  mzMoon(dt, t);
  mzDrops(dt, t);
}
const mzThrow = (k, at, n = 3) =>
  range(n).forEach((i) => {
    const g = mzMochi(k),
      a = (i / n) * TAU + P.yaw;
    g.castShadow = true;
    g.scale.setScalar(1.5);
    g.position.copy(at);
    scene.add(g);
    mzF.push({ g, k, t: 0, v: V3(Math.sin(a) * 3, 9, Math.cos(a) * 3), last: i == n - 1 });
  });
function mzEat(k, s = 60) {
  const [n, f] = MZT[k];
  P.fx[f] = Math.max(P.fx[f] || 0, s);
  Snd.play('got');
  puff(V3(P.pos.x, P.pos.y + 2, P.pos.z), 24, [MZT[k][2], '#fff', '#ffe27a'], { s: 3, vy: 3 });
  toast(`${n}を たべた！ ${s}秒 「${FXN_[f][0]}」 ${FXN_[f][1]}`);
  hud();
}
// 満月の ごほうび: おもちに なった ものから 素材（10こまで）、その場所の 味の おもち
function mzFinale(lv) {
  const at = V3(mz.x, awY(mz.x, mz.z) + 1, mz.z),
    k = mz.k,
    L = mz.th
      .slice(0, 10)
      .map((e) => [
        V3(e.q.x, e.q.y + 2, e.q.z),
        S.make ? (/rock|basalt/.test(e.q.s.t) ? 'ishi' : /sakura|oak|aut|pine|palm/.test(e.q.s.t) ? 'ki' : npPick()) : 'pearl',
        e,
      ]);
  while (L.length < 6) {
    const a = L.length * 1.047 + 0.3;
    L.push([V3(at.x + Math.sin(a) * 6, 0, at.z + Math.cos(a) * 6), npPick(L.length == 5 && lv == 3)]);
    L.at(-1)[0].y = awY(L.at(-1)[0].x, L.at(-1)[0].z) + 1;
  }
  L.forEach(([p, m, e], i) =>
    mzIn(0.35 + i * 0.08, () => {
      if (e) (e.v = 9), (e.vy = 7);
      const g = npThing(m);
      g.position.copy(p);
      scene.add(g);
      puff(p, 8, ['#fff', '#ffe27a'], { s: 2.5, vy: 3 });
      npGot.push({ g, k: m, big: 0, t: -0.5, s: 1.3, v: V3(0, 7, 0) });
    }),
  );
  mzIn(1.5, () => mzThrow(k, at.clone().setY(P.pos.y + 1.5)));
}
// ---- 乗っているとき ---- C か ボタンで ぺったん、輪が かさなるころに もういちど
function mocPress(m) {
  if (m.deep || P.room) return toast('水の中では、ぺったん できないよ');
  const h = m.hp;
  if (!h) return mocHop(m, 0);
  if (h.u > 0.45 && !h.ok && h.lv < mzMax()) {
    h.ok = 1;
    awNote([7, 12, 16][h.lv], 0.14, 0.25);
    puff(V3(P.pos.x, P.pos.y + 2, P.pos.z), 14, ['#ffe27a', '#fff'], { s: 3, vy: 2 });
  }
}
function mocHop(m, lv) {
  m.hp = { lv, u: 0, ok: 0, y: P.pos.y };
  m.den.sq = 0.16;
  m.den.sv = -7;
  Snd.note(300 + lv * 90, 0, 0.3, 0.12, 'sine', 700 + lv * 200);
}
const mocD = () => MOUNTS.x_moc;
function mocStep(m, dt) {
  const o = m.den,
    h = m.hp;
  if (m.d == mocD()) m.d = { ...m.d };
  o.night = U.night.value;
  if (h) {
    const q = MZP[h.lv];
    h.u += dt / q.T;
    const e = h.u < 0.6 ? (h.u - 0.6) / 0.6 : (h.u - 0.6) / 0.4,
      g = Math.max(footing(P.pos.x, P.pos.z, h.y + 1.5), -0.05),
      y = lerp(h.y, g, clamp(h.u)) + q.h * (1 - e * e);
    o.vy = clamp((y - P.pos.y) / Math.max(dt, 0.001), -30, 20);
    P.pos.y = Math.max(y, g);
    P.vel.y = 0;
    P.ground = P.swim = false;
    P.air = 0.05;
    P.jumps = 1;
    o.tq = o.vy > 0 ? -0.07 : -0.11;
    o.full = lerp(o.full, [0.17, 0.5, 1, 1][h.lv], 1 - Math.exp(-dt * 12));
    if (h.u >= 1) {
      P.pos.y = g;
      P.ground = true;
      P.jumps = 0;
      m.hp = null;
      o.sq = 0.26;
      o.sv = 5;
      mzPound(h.lv, P.pos.x, P.pos.z);
      dnSay(['ぺったん！', 'ぺったん！', '満月 ぺったん！', '大満月 どーーん！'][h.lv]);
      if (h.ok) mocHop(m, h.lv + 1);
      else if (h.lv == mzMax()) mzFinale(h.lv);
      if (h.lv == 3) (m.gT = 7.5), mzDai();
    }
  } else {
    o.tq = 0;
    o.full = lerp(o.full, 1, 1 - Math.exp(-dt * 2));
    o.vy = P.ground ? 0 : P.vel.y;
  }
  // 大満月: 3.4ばい
  m.gT = Math.max(0, (m.gT || 0) - dt);
  const b = h?.lv == 3 || m.gT > 0;
  m.gs = lerp(m.gs || 1, b ? 3.4 : 1, 1 - Math.exp(-dt * (b ? 3.2 : 4)));
  m.in.scale.setScalar(mocD().s * m.gs);
  m.d.at = [mocD().at[0] * m.gs * o.up.scale.y, mocD().at[1] * m.gs];
  m.d.cd = mocD().cd + (h ? [1, 3, 6, 20][h.lv] : 0) + (m.gs - 1) * 8;
  m.d.cy = mocD().cy * (0.4 + 0.6 * m.gs);
  // ちぢむ 輪
  if (!mzR) {
    mzR = new T.Mesh(
      new T.RingGeometry(0.86, 1, 60).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false, fog: false, side: T.DoubleSide }),
    );
    mzR.renderOrder = 4;
  }
  const n = m.hp;
  mzR.visible = !!n && n.lv < mzMax();
  if (mzR.visible) {
    if (!mzR.parent) scene.add(mzR);
    mzR.position.set(P.pos.x, Math.max(footing(P.pos.x, P.pos.z, P.pos.y), 0) + 0.45, P.pos.z);
    mzR.scale.setScalar(lerp(6.5, 1.8, clamp(n.u)));
    mzR.material.opacity = 0.9;
    mzR.material.color.set(n.ok ? '#ff8fb0' : n.u > 0.45 ? '#ffd23f' : '#ffffff');
  }
}
function mocOff(m) {
  const o = m.den;
  m.hp = null;
  m.in.scale.setScalar(mocD().s);
  o.full = 1;
  o.sq = o.sv = o.tq = o.vy = 0;
  if (mzR) mzR.visible = false;
}
// ---- 大満月 ---- 月うさぎが あつまって、おもちを あおい星まで とばす
function mzDai() {
  mzU?.forEach((f) => scene.remove(f.m));
  mzU = range(7).map((i) => {
    const a = (i / 7) * TAU + 0.45,
      r = 9.5 + (i % 2) * 2.6,
      m = new T.Mesh((awG.tuki ||= ((g) => ((g.userData.c = 1), g))(merge(critGeo('tsukiusa')))), awMat()),
      x = P.pos.x + Math.sin(a) * r,
      z = P.pos.z + Math.cos(a) * r;
    m.castShadow = true;
    m.position.set(x, awY(x, z), z);
    m.rotation.y = a + Math.PI;
    m.scale.setScalar(0.001);
    scene.add(m);
    return { m, y: 0, v: 9, s: 0, w: 0.1 + i * 0.14, g: m.position.y, t: 14 };
  });
  mzIn(2.3, () => {
    if (!earth || dimOf(P.pos.x) != 'moon') return;
    if (P.mt?.den) P.mt.den.sv = 6;
    const g = new T.Mesh(moG(), new T.MeshBasicMaterial({ color: '#fff3cf', fog: false }));
    scene.add(g);
    mzS = { g, t: 0, a: V3(P.pos.x, P.pos.y + 11, P.pos.z), look: 0 };
    Snd.note(200, 0, 1.1, 0.16, 'sine', 1400);
    dnSay('とんでけー！');
  });
}
function mzMoon(dt, t) {
  if (mzU) {
    for (const f of mzU) {
      f.t -= dt;
      if ((f.w -= dt) > 0) continue;
      f.s = lerp(f.s, f.t > 0.6 ? 1 : 0, 1 - Math.exp(-dt * 7));
      f.v -= 15 * dt;
      f.y += f.v * dt;
      if (f.y < 0) (f.y = 0), (f.v = 6.4);
      f.m.position.y = f.g + 0.3 + f.y;
      f.m.scale.setScalar(Math.max(0.001, f.s * 1.9));
    }
    if (mzU[0].t < 0 || dimOf(P.pos.x) != 'moon') mzU.forEach((f) => scene.remove(f.m)), (mzU = null);
  }
  if (!mzS) return;
  if (dimOf(P.pos.x) != 'moon' || !earth) return scene.remove(mzS.g), earth?.scale.setScalar(1), void (mzS = null);
  const s = mzS,
    q = clamp(s.t / 2.2),
    b = earth.position;
  s.t += dt;
  s.g.visible = q < 1;
  s.g.position.lerpVectors(s.a, b, q * q * (1.6 - 0.6 * q));
  s.g.position.y += Math.sin(q * Math.PI) * 70;
  s.g.scale.setScalar(lerp(1.8, 24, q * q));
  s.g.rotation.x = t * 6;
  if (s.t < 3.6) {
    // とんでいく先を 見せる
    const w = Math.atan2(-(b.x - P.pos.x), -(b.z - P.pos.z)),
      e = 1 - Math.exp(-dt * 2.6);
    Cam.yaw += Math.atan2(Math.sin(w - Cam.yaw), Math.cos(w - Cam.yaw)) * e;
    Cam.pitch = lerp(Cam.pitch, 0.0, e);
  }
  if (q >= 1 && !s.ok) {
    s.ok = s.t;
    Snd.note(300, 0, 0.35, 0.16, 'sine', 620);
    dnSay('ぽよーん！ あおい星に とどいた！');
    const d = townDay();
    if (S.moc.d != d) {
      S.moc.d = d;
      S.moc.s = [];
      for (let i = 0; i < 4000 && S.moc.s.length < 3; i++) {
        const a = Math.random() * TAU,
          r = 60 + Math.random() * 330,
          x = Math.round(Math.cos(a) * r),
          z = Math.round(Math.sin(a) * r);
        if (height(x, z) > 0.8 && height(x, z) < 40 && slopeAt(x, z) < 0.4 && S.moc.s.every((e) => hyp(e[0] - x, e[1] - z) > 90))
          S.moc.s.push([x, z]);
      }
      setTimeout(() => toast('とばした おもちが、島の 3かしょに おちたみたい。島に かえったら、光の柱を さがそう'), 1600);
      save(1);
    }
  }
  const e = s.ok ? s.t - s.ok : 9,
    w = e < 1.6 ? Math.sin(e * 13) * (1.6 - e) * 0.08 : 0;
  earth.scale.set(1 + w, 1 - w, 1 + w);
  if (e > 1.6 && s.ok) scene.remove(s.g), (mzS = null);
}
// 島に おちた おもち
function mzDrops(dt, t) {
  const on = !dimOf(P.pos.x) && !P.room;
  if (mzD.length != S.moc.s.length || (mzD[0] && mzD[0].k != S.moc.s[0]?.join())) {
    mzD.forEach((d) => scene.remove(d.g));
    mzD = S.moc.s.map((e) => {
      const g = awMo('#fff0c4', 1.9, 1.5),
        b = awBeam('#ffe27a', 70, 1);
      g.add(b);
      g.position.set(e[0], height(...e) + 0.1, e[1]);
      scene.add(g);
      return { g, e, k: e.join() };
    });
    if (mzD.length && on) toast(`月から とんできた おもちが、島に ${mzD.length}つ おちているよ。光の柱が めじるし`);
  }
  for (const d of mzD) {
    d.g.visible = on;
    if (!on) continue;
    const w = 1 + Math.sin(t * 2.4) * 0.04;
    d.g.children[0].scale.set(1.9 * w, 1.5 / w, 1.9 * w);
    if (hyp(P.pos.x - d.e[0], P.pos.z - d.e[1]) > (P.mt ? 3.6 : 2.8) || Math.abs(P.pos.y - d.g.position.y) > 5) continue;
    S.moc.s = S.moc.s.filter((e) => e != d.e);
    scene.remove(d.g);
    mzD = mzD.filter((e) => e != d);
    puff(d.g.position, 60, ['#fff', '#ffe27a', '#ffe0ea'], { s: 7, vy: 7, g: 8 });
    getPearl(40);
    if (S.make) addMat('houseki', 1), addMat('tsuki', 2), matSay('houseki', 1), matSay('tsuki', 2);
    Snd.play('win');
    toast(
      `月の おもちを 見つけた！ しんじゅ 40と 宝物が 入っていた${S.moc.s.length ? `（あと ${S.moc.s.length}つ）` : '。ぜんぶ 見つけたよ！'}`,
    );
    hud();
    save(1);
    break;
  }
}
// ---- 図鑑・乗りもの ----
DEN.x_moc = {
  mk: 'mochi',
  n: '満月ウサギ モチヅキ',
  say: [
    '「ぺったん、ぺったん……ふう！ あなた、もちつきが じょうずだね」',
    '「ぼく、モチヅキ。ずっと 月で ひとり、まんまるの おもちを ついていたんだ。でも、ひとりだと、だれも 合いの手を 入れてくれなくて」',
    '「ねえ、あの あおい星にも、おいしい おもちは あるの？ いっしょに 行って、世界じゅうを もちもちに しちゃおう！」',
  ],
};
MYTH.x_moc = [
  DEN.x_moc.n,
  'moon',
  '',
  '',
  '',
  'den',
  '#ffffff',
  '#ffffff',
  '月の うさぎ平に、月が もう1つ ころがっている？ 合いの手を 入れて、もちつきを てつだおう',
];
MOUNTS.x_moc = {
  sp: 15,
  w: 18,
  j: 1.5,
  den: 'moc',
  s: 1.05,
  at: [2.66, -0.34],
  cd: 11.5,
  cy: 3.1,
  b: '満月もちつき',
  d: '「ぺったん」（Cキー）で、まわりを おもちに かえる。輪が かさなるころに もういちど おすと、半月・満月と 大きくなる。満月で 素材と、その場所の 味の おもち。月の上では「大満月」も',
};
stFurn('x_moc');
// ---- 会い方 ---- 月の うさぎ平で、もちつきの 合いの手を 5かい
DNC.x_moc = () => dimOf(P.pos.x) == 'moon' && P.ground && hyp(P.pos.x - DIM.moon.x, P.pos.z) < 110;
DNS.x_moc = (d) => {
  const p = dnFind(
    9,
    22,
    (x, z) =>
      hyp(x - DIM.moon.x, z) < 120 &&
      Math.abs(critY(x, z) - critY(x + 2, z)) < 0.5 &&
      Math.abs(critY(x, z) - critY(x, z + 2)) < 0.5 &&
      Math.abs(critY(x, z) - P.pos.y) < 4 &&
      yFree(x, z, 2.4),
    160,
  );
  if (!p) return false;
  dnBody(MOUNTS.x_moc.s);
  dnPut(...p, critY(...p));
  d.b.visible = true;
  d.u = -1;
  d.R = dnRing('#ffe27a', 1);
  d.R.material.blending = T.NormalBlending;
  d.R.material.opacity = 0.85;
  toast('ぺったん、ぺったん……。月の上に、もう1つ 月が……？ おもちを ついている！ 輪が 黄色に なったら ジャンプボタンを おそう');
  Snd.play('bell');
};
DNT.x_moc = (d, dt) => {
  const o = d.o,
    w = Math.floor(d.u);
  d.txt = `輪が 黄色に なったら ジャンプボタン！ ${'●'.repeat(d.n)}${'○'.repeat(5 - d.n)}`;
  d.u += dt / 1.9;
  const u = d.u - Math.floor(d.u),
    e = u < 0.6 ? (u - 0.6) / 0.6 : (u - 0.6) / 0.4,
    h = d.u < 0 ? 0 : 2.6 * (1 - e * e);
  o.vy = u < 0.6 ? 5 : -14;
  o.full = lerp(o.full, 0.2 + d.n * 0.2, dt * 4);
  d.b.position.y = d.y + Math.max(0, h);
  d.R.visible = d.u > 0;
  d.R.position.set(d.x, d.y + 0.4, d.z);
  d.R.scale.setScalar(lerp(6, 1.9, u));
  d.R.material.color.set(d.hit ? '#ff8fb0' : u > 0.5 ? '#ffd23f' : '#ffffff');
  if (Math.floor(d.u) > w && w >= 0) {
    o.sq = 0.26;
    o.sv = 5;
    puff(V3(d.x, d.y + 0.3, d.z), 22, ['#fff', '#ffe27a'], { s: 5, vy: 3 });
    Snd.note(170, 0, 0.35, 0.2, 'sine', 70);
    d.hit = 0;
    if (d.n >= 5) {
      o.full = 1;
      o.vy = 0;
      d.R.visible = false;
      dnFriend(d.x, d.z, d.y);
      d.ft = d.t;
      d.txt = 'そばで ジャンプボタンを おすと、なかまに なれるよ';
    }
  }
};
// 合いの手を 1かい
function mocHai() {
  const d = DNX,
    u = d.u - Math.floor(d.u);
  if (d.hit) return;
  if (u < 0.5) return Snd.play('no'), dnSay('まだ はやい！ 輪が 黄色に なってから');
  d.hit = 1;
  d.n++;
  awNote(AWC[d.n] + 7, 0.16, 0.3);
  dnSay('「いいね！」');
}
const mocNear = (c) => {
  const d = DNX;
  if (d?.k == 'x_moc' && d.st == 'wild' && d.u >= 0 && hyp(P.pos.x - d.x, P.pos.z - d.z) < 11) c(-5, 'はいっ！', mocHai);
};
// そばでは、ジャンプボタンでも 合いの手と「ふれあう」が できる。つかったら true（とびはねない）
function mocJump() {
  const d = DNX;
  if (d?.k != 'x_moc' && d?.k != 'x_per') return false;
  const e = hyp(P.pos.x - d.x, P.pos.z - d.z);
  if (d.k == 'x_moc' && d.st == 'wild' && d.u >= 0 && e < 11) return mocHai(), true;
  if (d.st == 'friend' && d.t > (d.ft ??= d.t) + 1.2 && e < 7) return denMeet(), true;
  return false;
}
