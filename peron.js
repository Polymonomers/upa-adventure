'use strict';
// 伝説の生きもの 大食いガエル ペロン: 形・「ぺろん」・おなかの力・会い方（おなかの 中の 世界は onaka.js）
// in: おなかの 中に すむ もの [しゅるい, 名前]、d/g: おみやげの 日と もらった しるし、got: 見つけた 組み合わせ、b: かえる 場所
const freshPer = () => ({ per: { in: [], n: 0, d: 0, g: 0, got: {}, b: [60, 2, 140] } });
function cleanPer(o, f, num, obj) {
  Object.assign(f, freshPer());
  const d = obj(o.per),
    own = (O, k) => typeof k == 'string' && Object.prototype.hasOwnProperty.call(O, k);
  if (Array.isArray(d.in))
    f.per.in = d.in
      .filter((e) => Array.isArray(e) && own(PFD, e[0]))
      .slice(0, 12)
      .map((e) => [e[0], own(CRIT, e[1]) ? e[1] : '']);
  f.per.n = num(d.n, 0, 11, 0) | 0;
  f.per.d = num(d.d, 0, 1e6, 0);
  f.per.g = num(d.g, 0, 4095, 0) | 0;
  for (const k in obj(d.got)) if (own(PMIX, k)) f.per.got[k] = 1;
  if (Array.isArray(d.b)) f.per.b = [num(d.b[0], -4000, 30000, 60), num(d.b[1], -60, 400, 2), num(d.b[2], -2000, 2000, 140)];
}
// ---- 形 ---- まんまるの 体、大きな口、ながい 舌、金の 王冠
const GB = [
    [
      [-0.26, 0.9, 0, 1.0],
      [0.26, 0.9, 0, 1.0],
      [0, 0.72, 0.12, 1.02],
      [-0.58, 1.72, 0.38, 0.33],
      [0.58, 1.72, 0.38, 0.33],
    ],
    0.15,
  ],
  GY = 1.14, // 口の 高さ
  GW = 0.6; // 口の はば（半分）
// 前がわの 面の z。毎コマ つかうので 表に しておく
let gzT = null;
const gzF = (x, y) => (gzT ||= gzMake())(x, y);
function gzMake() {
  const f = Kata().front(GB),
    N = 72,
    X = 1.25,
    Y = 2.5,
    L = new Float32Array((N + 1) * (N + 1));
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) L[j * (N + 1) + i] = f((i / N) * X, (j / N) * Y);
  return (x, y) => {
    const u = clamp(Math.abs(x) / X) * N,
      v = clamp(y / Y) * N,
      i = Math.min(N - 1, u | 0),
      j = Math.min(N - 1, v | 0),
      a = u - i,
      b = v - j,
      g = (p, q) => L[(j + q) * (N + 1) + i + p];
    return lerp(lerp(g(0, 0), g(1, 0), a), lerp(g(0, 1), g(1, 1), a), b);
  };
}
// おなか: 食べた すぐあとだけ、ふわっと すける
const BW = [0.72, 0.62, 0.38]; // よこ, 中心の高さ, たて
function perSkin(o, inside, U_) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, ...o });
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = U_.t;
    s.uniforms.uK = U_.k;
    s.uniforms.uG = U_.g;
    s.uniforms.uC = U_.c;
    s.vertexShader =
      'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader =
      'varying vec3 vO;uniform vec3 uT;uniform float uK,uG,uC;\n' +
      s.fragmentShader
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>\nfloat eW=length(vec2(vO.x/${BW[0]},(vO.y-${BW[1]})/${BW[2]}));if(${inside == 2 ? 'false&&' : ''}vO.z>0.&&eW<1.${inside ? '' : '&&uC>.01'}){${inside ? '' : 'discard;'}}else{${inside == 1 ? 'discard;' : ''}}`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>\n${inside == 1 ? '' : 'diffuseColor.rgb=mix(diffuseColor.rgb,uT*(.55+.5*dot(diffuseColor.rgb,vec3(.3,.5,.2))),uK);'}`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>\n${inside == 1 ? 'totalEmissiveRadiance+=vec3(1.,.86,.4)*uG*.55+diffuseColor.rgb*.16;' : 'totalEmissiveRadiance+=diffuseColor.rgb*.16;'}`,
        );
  };
  m.customProgramCacheKey = () => 'win' + inside;
  return m;
}
function mkPeron() {
  const { blob, bl, obj, matV, grpAt, eyesAt, line } = Kata(),
    K = { a: '#7fd650', b: '#b4ec70', k: '#fff8dc', p: '#ff8b98', f: '#ffb3d1' },
    g = new T.Group(),
    up = new T.Group(),
    U_ = { t: { value: C('#9aa0a8') }, k: { value: 0 }, g: { value: 0 }, c: { value: 0 } },
    cA = C(K.a),
    cB = C(K.b),
    cK = C(K.k),
    sk = perSkin({}, 2, U_);
  g.add(up);
  const M = (geo, m, p = up) => {
    const o = new T.Mesh(geo, m);
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  };
  // 体
  const bG = blob(GB[0], { k: GB[1], a: 96, b: 72, c: [0, 0.95, 0.05] });
  {
    const p = bG.attributes.position,
      c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        q = cA.clone().lerp(cB, sstep(0.1, 2.2, y) * 0.8);
      q.lerp(cK, (1 - sstep(0.84, 1.06, Math.hypot(x / 0.8, (y - 0.5) / 0.52))) * sstep(0, 0.4, p.getZ(i)));
      c.set([q.r, q.g, q.b], i * 3);
    }
    bG.setAttribute('color', new T.BufferAttribute(c, 3));
  }
  M(bG, perSkin({}, 0, U_));
  const ins = M(
    bG.clone().translate(0, -1, 0).scale(0.95, 0.95, 0.95).translate(0, 1, 0),
    new T.MeshStandardMaterial({ color: '#ffb0b0', roughness: 0.9, side: T.BackSide }),
  );
  ins.castShadow = false;
  const flo = new T.Mesh(
    new T.CircleGeometry(0.88, 40).rotateX(-Math.PI / 2).translate(0, 0.035, 0.05),
    new T.MeshStandardMaterial({ color: '#ff9fa6', roughness: 0.9 }),
  );
  ins.add(flo);
  const bm = perSkin({ transparent: true, depthWrite: false }, 1, U_),
    bs = M(bG, bm);
  bs.castShadow = false;
  bs.renderOrder = 3;
  // 目
  const EX = 0.56,
    EY = 1.74,
    dk = '#33264a',
    eye = grpAt([0, EY, 0], obj(eyesAt(EX, 0, gzF(EX, EY) - 0.09, 0.235, dk))),
    hap = grpAt(
      [0, 0, 0],
      obj(
        LR((s) => [
          line(
            [
              [s * (EX - 0.17), EY - 0.06],
              [s * (EX - 0.1), EY + 0.06],
              [s * EX, EY + 0.1],
              [s * (EX + 0.1), EY + 0.06],
              [s * (EX + 0.17), EY - 0.06],
            ],
            gzF,
            0.03,
            dk,
            0.012,
          ),
        ]),
      ),
    );
  up.add(eye, hap);
  // ほっぺ（もぐもぐで ふくらむ）・はなのあな
  const chk = LR((s) => [
      grpAt([s * 0.87, 1.3, gzF(0.87, 1.3) - 0.05], obj([bl(0.25, K.p, [0, 0, 0], [1, 0.74, 0.5], K.p, [0, s * 0.72, 0])])),
    ]),
    puf = LR((s) => [grpAt([s * 0.84, 1.14, gzF(0.84, 1.14) - 0.3], obj([bl(0.44, K.b, [0, 0, 0], [1, 0.9, 0.9])], sk))]);
  up.add(...chk, ...puf, obj(LR((s) => [bl(0.024, '#4b8a38', [s * 0.085, 1.44, gzF(0.085, 1.44)], [1, 0.7, 0.5])])));
  // 花かざり
  const fl = grpAt(
    [-0.96, 1.88, 0.24],
    obj([
      ...range(5).map((i) =>
        part(sph(0.12, 14, 10), {
          c: K.f,
          t: '#ffffff',
          p: [Math.sin(i * 1.257) * 0.13, Math.cos(i * 1.257) * 0.13, 0],
          s: [1, 1, 0.5],
        }),
      ),
      bl(0.08, '#ffc93f', [0, 0, 0.05], [1, 1, 0.7]),
    ]),
  );
  fl.rotation.set(-0.35, -0.5, 0.2);
  up.add(fl);
  // 王冠: うぱは この中に すわる
  const gold = new T.MeshStandardMaterial({
      color: '#ffd23c',
      roughness: 0.24,
      metalness: 0.12,
      emissive: '#ffae00',
      emissiveIntensity: 0.34,
      side: T.DoubleSide,
    }),
    CR = 0.6,
    cw = new T.Group(),
    cS = 120,
    cP = [],
    cI = [];
  for (const [r, d] of [
    [CR, 0],
    [CR - 0.05, 1],
  ])
    for (let i = 0; i <= cS; i++) {
      const w = (i / cS) * TAU,
        k = 1 - Math.abs((((i / cS) * 7) % 1) - 0.5) * 2,
        h = 0.27 + 0.25 * k ** 1.15,
        q = r * 1.13;
      cP.push(Math.sin(w) * r, 0, Math.cos(w) * r, Math.sin(w) * lerp(r, q, h / 0.5), h, Math.cos(w) * lerp(r, q, h / 0.5));
    }
  for (let i = 0; i < cS; i++) {
    const n = (cS + 1) * 2,
      b = i * 2;
    cI.push(
      b,
      b + 2,
      b + 1,
      b + 1,
      b + 2,
      b + 3,
      n + b,
      n + b + 1,
      n + b + 2,
      n + b + 1,
      n + b + 3,
      n + b + 2,
      b + 1,
      b + 3,
      n + b + 1,
      n + b + 1,
      b + 3,
      n + b + 3,
    );
  }
  const cG = new T.BufferGeometry();
  cG.setAttribute('position', new T.Float32BufferAttribute(cP, 3));
  cG.setIndex(cI);
  cG.computeVertexNormals();
  M(cG, gold, cw);
  for (const [y, r] of [
    [0.02, 0.05],
    [0.2, 0.026],
  ])
    M(new T.TorusGeometry(CR * (1 + y * 0.26) + 0.005, r, 12, 70).rotateX(Math.PI / 2).translate(0, y, 0), gold, cw);
  const jw = ['#ff4f74', '#3fa9f5', '#35c98a'];
  cw.add(
    obj(
      range(7).flatMap((i) => {
        const w = ((i + 0.5) / 7) * TAU,
          v = (i / 7) * TAU;
        return [
          part(sph(0.07, 16, 12), { c: '#ffd75a', t: '#fff3b8', p: [Math.sin(w) * CR * 1.14, 0.57, Math.cos(w) * CR * 1.14] }),
          part(sph(i ? 0.08 : 0.115, 18, 14), {
            c: i ? jw[1 + (i % 2)] : jw[0],
            t: i ? jw[1 + (i % 2)] : jw[0],
            p: [Math.sin(v) * (CR + 0.035), 0.115, Math.cos(v) * (CR + 0.035)],
            s: [1, 1, 0.6],
            r: [0, v, 0],
          }),
        ];
      }),
      matV({ r: 0.15, e: 0.12 }),
    ),
  );
  cw.position.set(0, 1.9, -0.17);
  cw.rotation.x = -0.17;
  up.add(cw);
  // 口: 面に そった、ひらく かたち
  const MA = 32,
    MB = 10,
    mg = new T.BufferGeometry(),
    mp = new Float32Array((MA + 1) * (MB + 1) * 3),
    mc = new Float32Array(mp.length),
    ix = [];
  for (let j = 0; j <= MB; j++)
    for (let i = 0; i <= MA; i++) {
      const b = j * (MA + 1) + i,
        x = (i / MA) * 2 - 1,
        v = j / MB,
        q = C('#7c2545').lerp(C('#a83a58'), v),
        tn = 1 - sstep(0.75, 1.05, Math.hypot(x / 0.72, (1 - v) / 0.62));
      q.lerp(C('#ff8fa2'), tn);
      mc.set([q.r, q.g, q.b], b * 3);
      if (j < MB && i < MA) ix.push(b, b + MA + 1, b + 1, b + 1, b + MA + 1, b + MA + 2);
    }
  mg.setAttribute('position', new T.BufferAttribute(mp, 3));
  mg.setAttribute('color', new T.BufferAttribute(mc, 3));
  mg.setIndex(ix);
  const mo = new T.Mesh(mg, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
  mo.frustumCulled = false;
  up.add(mo);
  const lip = [0, 1].map(() => {
      const l = npTube(
        36,
        8,
        (e) => 0.02 * Math.sin(Math.PI * clamp(e * 0.94 + 0.03)) ** 0.4,
        () => C('#6b2a3e'),
        matV({ r: 0.7 }),
      );
      l.castShadow = false;
      up.add(l);
      return l;
    }),
    yU = (x, j) => GY + 0.17 * x * x + j * 0.16 * (1 - x * x),
    yL = (x, j) => GY + 0.17 * x * x - 0.02 * (1 - x * x) - j * 0.66 * Math.sqrt(Math.max(0, 1 - x * x)) * (1 - 0.1 * x * x);
  let lj = -1;
  const mouthSet = (j) => {
    if (Math.abs(j - lj) < 0.002) return;
    lj = j;
    const w = GW * (1 + j * 0.06),
      P = (x, y, o) => V3(x * w, y, gzF(x * w, y) + o);
    for (let q = 0; q <= MB; q++)
      for (let i = 0; i <= MA; i++) {
        const x = (i / MA) * 2 - 1,
          y = lerp(yU(x, j), yL(x, j), q / MB);
        mp.set([x * w, y, gzF(x * w, y) + 0.012], (q * (MA + 1) + i) * 3);
      }
    mg.attributes.position.needsUpdate = true;
    mo.visible = j > 0.02;
    lip[0].set(range(13).map((i) => P(i / 6 - 1, yL(i / 6 - 1, j), 0.014)));
    lip[1].visible = j > 0.02;
    lip[1].set(range(13).map((i) => P(i / 6 - 1, yU(i / 6 - 1, j), 0.014)));
  };
  // 木を たべたときの 葉っぱ
  const leaf = grpAt(
    [0, 1.94, -0.2],
    obj(
      range(7).flatMap((i) => {
        const a = (i / 7) * TAU;
        return [
          part(sph(0.36, 16, 12), {
            c: '#4fa552',
            t: '#b4e07a',
            p: [Math.sin(a) * 0.66, 0.1, Math.cos(a) * 0.56],
            s: [0.55, 0.16, 1],
            r: [-0.55, a, 0],
          }),
        ];
      }),
    ),
  );
  // 鳥を たべたときの はね
  const wg = LR((s) => [
    grpAt(
      [s * 1.2, 1.1, -0.25],
      obj(
        [0, 1, 2].map((i) =>
          part(sph(0.4, 18, 12), {
            c: '#ffffff',
            t: '#e6f2ff',
            p: [s * (0.34 - i * 0.04), 0.16 - i * 0.2, -i * 0.05],
            s: [1, 0.36, 0.22],
            r: [0, 0, s * (0.5 - i * 0.35)],
          }),
        ),
      ),
    ),
  ]);
  // 手・足（ちょこんと みじかい）
  const limb = (L, o) => obj([part(blob(L, { k: 0.08, a: 34, b: 24 }), { c: K.a, t: K.b, ...o })], sk),
    arm = LR((s) => [
      grpAt(
        [s * 1.2, 0.86, 0.5],
        limb([
          [0, 0, 0, 0.2],
          [s * 0.12, -0.18, 0.12, 0.17],
        ]),
      ),
    ]),
    leg = LR((s) => [
      grpAt(
        [s * 0.66, 0.13, 0.86],
        limb(
          [
            [0, 0, 0, 0.25],
            [-0.17, -0.02, 0.22, 0.12],
            [0, -0.02, 0.28, 0.13],
            [0.17, -0.02, 0.22, 0.12],
          ],
          { s: [1.05, 0.72, 1], r: [0, s * 0.24, 0] },
        ),
      ),
      grpAt([s * 1.2, 0.32, 0.02], limb([[0, 0, 0, 0.36]], { s: [0.72, 0.84, 1.12] })),
    ]);
  up.add(leaf, ...wg, ...arm, ...leg);
  // した
  const tg = npTube(
      44,
      16,
      (e) => (e < 0.8 ? 0.2 - 0.05 * Math.sin(e * 3.9) : 0.15 + 0.2 * Math.sin(((e - 0.8) / 0.2) * 2.75)),
      (e, w) => C('#ff6f88').lerp(C('#ff9dad'), e * 0.8 + 0.1 * Math.sin(w)),
      matV({ r: 0.35 }),
    ),
    lk = npTube(
      30,
      16,
      (e) => 0.16 * Math.sqrt(Math.max(0, 1 - ((e - 0.55) / 0.5) ** 4)) + 0.02,
      (e) => C('#ff6f88').lerp(C('#ff9dad'), e),
      matV({ r: 0.35 }),
    );
  tg.visible = lk.visible = false;
  up.add(lk);
  // おなかの 中の もの
  const bel = new T.Group();
  up.add(bel);
  // おなかの あかり（ほんものの 光は 重いので、かさで 見せる）
  const halo = new T.Sprite(
    new T.SpriteMaterial({ map: moonGlow(), color: '#ffe08a', transparent: true, depthWrite: false, opacity: 0, fog: false }),
  );
  halo.position.y = 0.95;
  halo.scale.setScalar(6.5);
  halo.visible = false;
  up.add(halo);
  const o = {
    g,
    up,
    tg,
    bel,
    U_,
    seat: 2.02,
    jaw: 0,
    jt: 0,
    sq: 0,
    sv: 0,
    lf: 0,
    lt: 0,
    wi: 0,
    wt: 0,
    puff: 0,
    pt: 0,
    kt: 0,
    gt: 0,
    chew: 0,
    lick: 0,
    see: 0,
    full: 0,
    fu: 0,
    hp: 0,
    bk: 2,
    il: 4,
    mouth: (v) => up.localToWorld(v.set(0, GY - 0.14, gzF(0, GY - 0.14) - 0.12)),
    // ぱくっと 入ったとき: もぐもぐ → ごっくん → ぺろり
    eat(n) {
      o.chew = 1.25;
      o.hp = 2.3;
      o.fu = n;
    },
    anim(t, dt = 0.016) {
      const e = (k) => 1 - Math.exp(-dt * k);
      o.sv += ((o.tq || 0) - o.sq) * 170 * dt - o.sv * 10 * dt;
      o.sq = clamp(o.sq + o.sv * dt, -0.25, 0.35);
      if (o.chew > 0 && (o.chew -= dt) <= 0) (o.sv += 4), (o.lick = 0.95), (o.see = 3.4), o.onG?.();
      o.hp = Math.max(0, o.hp - dt);
      o.see = Math.max(0, o.see - dt);
      // なにも していないとき、ときどき ぺろん
      if (!o.jt && !o.chew && (o.il -= dt) < 0) (o.il = 5 + Math.random() * 4), (o.lick = 0.95);
      o.puff = lerp(o.puff, o.pt, e(5));
      o.full = lerp(o.full, o.fu, e(5));
      const br = Math.sin(t * 2) * 0.014,
        mog = o.chew > 0 ? 1 : 0,
        mw = mog * Math.sin(o.chew * 15),
        w = (1 + o.sq * 0.55 - br) * (1 + o.puff * 0.26 + o.full * 0.035);
      up.scale.set(w, (1 - o.sq + br + mw * 0.02) * (1 + o.puff * 0.1), w * (1 + o.full * 0.03));
      o.jaw = lerp(o.jaw, o.jt, e(o.jt ? 22 : 24));
      o.lick = o.jt ? 0 : Math.max(0, o.lick - dt);
      mouthSet(o.jt || o.jaw > 0.05 ? o.jaw : o.lick > 0 ? 0.13 : mog * (0.05 + 0.05 * Math.abs(mw)));
      // ぺろり: 口のはしから はしへ なめる
      lk.visible = o.lick > 0.02;
      if (lk.visible) {
        const u = 1 - o.lick / 0.95,
          x = Math.sin((u - 0.5) * 3) * 0.44,
          r = Math.sin(u * Math.PI),
          q = (a, h, k) => V3(a, h, gzF(a, h) + k);
        lk.set(
          [
            q(x * 0.25, GY - 0.02, -0.06),
            q(x * 0.5, GY - 0.03, 0.05 + r * 0.14),
            q(x * 0.85, GY + 0.02 + r * 0.12, 0.08 + r * 0.17),
            q(x, GY + 0.05 + r * 0.27, 0.04 + r * 0.08),
          ],
          0.38,
        );
      }
      o.bk -= dt;
      if (o.bk < -0.13) o.bk = 2 + Math.random() * 3;
      const h = o.hp > 0 || o.lick > 0.3;
      hap.visible = h;
      eye.visible = !h;
      eye.scale.y = o.bk < 0 ? 0.12 : 1;
      puf.forEach((m, i) => (m.visible = m.scale.x > 0.35));
      puf.forEach((m, i) => m.scale.setScalar(Math.max(0.3, lerp(m.scale.x, mog ? 1 + mw * (i ? 0.09 : -0.09) : 0.3, e(14)))));
      chk.forEach((m, i) => (m.position.z = gzF(0.87, 1.3) - 0.05 + clamp((puf[i].scale.x - 0.5) * 0.2, 0, 0.12)));
      o.lf = lerp(o.lf, o.lt, e(6));
      leaf.visible = o.lf > 0.02;
      leaf.scale.setScalar(Math.max(0.01, o.lf));
      o.wi = lerp(o.wi, o.wt, e(6));
      wg.forEach((m, i) => {
        m.visible = o.wi > 0.02;
        m.scale.setScalar(Math.max(0.01, o.wi * 1.25));
        m.rotation.z = (i ? 1 : -1) * Math.sin(t * 13) * 0.45;
      });
      U_.k.value = lerp(U_.k.value, o.kt, e(6));
      U_.g.value = lerp(U_.g.value, o.gt, e(5));
      U_.c.value = lerp(U_.c.value, bel.children.length && o.see > 0 ? 1 : 0, e(6));
      if (U_.c.value < 0.01) U_.c.value = 0;
      bm.opacity = 1 - U_.c.value * 0.72;
      bs.visible = U_.c.value > 0 || U_.g.value > 0.01;
      bel.visible = ins.visible = U_.c.value > 0;
      halo.visible = U_.g.value > 0.02;
      halo.material.opacity = U_.g.value * 0.5;
      arm.forEach(
        (m, i) => (m.rotation.z = (i ? 1 : -1) * (0.1 + Math.sin(t * 2 + i) * 0.06 + o.jaw * 0.8 + o.puff * 0.7 + mog * 0.25)),
      );
      bel.children.forEach((m, i) => {
        const a = m.userData.a;
        m.position.set(a[0] + Math.sin(t * 1.1 + i * 2) * 0.05, a[1] * 0.8 - 0.06 + Math.sin(t * 1.5 + i * 1.7) * 0.05, a[2]);
        m.rotation.y += dt * 0.5;
      });
    },
  };
  o.anim(0.6);
  return o;
}

// ---- 食べるもの ---- [名前, 力の 名前, おみやげの 素材]
const PFD = {
    ki: ['木', '木の実ポンポン', 'ki'],
    ishi: ['岩', 'どっすんガエル', 'ishi'],
    hana: ['草花', '花ふぶき', 'hana'],
    sakana: ['魚', '水でっぽう', 'kai'],
    tori: ['生きもの', 'ふうせんガエル', 'hane'],
    hotaru: ['光る もの', 'おなかランプ', 'hoshi'],
  },
  PFK = Object.keys(PFD),
  PMIX = {
    'ki ishi': '木の実ばくだん',
    'ki hana': '春の森',
    'ki sakana': '水やり名人',
    'ki tori': '空とぶ木',
    'ki hotaru': 'きらきらツリー',
    'ishi hana': '花火どっすん',
    'ishi sakana': '温泉どっすん',
    'ishi tori': 'ふわふわ隕石',
    'ishi hotaru': '流れ星どっすん',
    'hana sakana': 'にじの花畑',
    'hana tori': '花びら気球',
    'hana hotaru': '夜桜ライト',
    'sakana tori': '雨ふり気球',
    'sakana hotaru': '光のふんすい',
    'tori hotaru': 'お月さまガエル',
  },
  PYK = {
    sakura: 'ki',
    oak: 'ki',
    aut: 'ki',
    pine: 'ki',
    snowpine: 'ki',
    palm: 'ki',
    cactus: 'ki',
    rock: 'ishi',
    drock: 'ishi',
    basalt: 'ishi',
    icecry: 'ishi',
    bush: 'hana',
    pbush: 'hana',
    fern: 'hana',
    mush: 'hana',
    lily: 'hana',
    reed: 'hana',
    glow: 'hotaru',
    glow2: 'hotaru',
  },
  PGEO = {
    ki: ({ bb }) => [
      part(cyl(0.28, 0.42, 2.4, 12), { c: '#8a5a3c', p: [0, 1.2, 0] }),
      bb(
        [
          [0, 3.6, 0, 1.45],
          [0.9, 3, 0.2, 1],
          [-0.9, 3.1, -0.1, 1],
          [0, 3, 0.8, 0.95],
        ],
        '#3f9a52',
        '#a4dc72',
        { k: 0.3, c: [0, 3.3, 0] },
      ),
    ],
    ishi: ({ bb }) => [
      bb(
        [
          [0, 0.5, 0, 0.8],
          [0.7, 0.35, 0.2, 0.55],
          [-0.6, 0.3, -0.1, 0.5],
        ],
        '#9aa0aa',
        '#d5dae2',
        { k: 0.14, c: [0, 0.45, 0] },
      ),
    ],
    hana: () => [
      part(cyl(0.06, 0.09, 1.3, 10), { c: '#4f9a4a', p: [0, 0.65, 0] }),
      ...range(6).map((i) =>
        part(sph(0.34, 14, 10), {
          c: '#ff9fc4',
          t: '#ffe0ec',
          p: [Math.cos(i * 1.047) * 0.4, 1.35, Math.sin(i * 1.047) * 0.4],
          s: [1, 0.4, 1],
        }),
      ),
      part(sph(0.25, 14, 10), { c: '#ffd34d', p: [0, 1.42, 0] }),
    ],
    sakana: ({ bb }) => [
      bb(
        [
          [0, 0, 0.1, 0.42],
          [0, 0, -0.3, 0.26],
        ],
        '#3f9fe0',
        '#a8e0ff',
        { k: 0.14 },
      ).scale(0.72, 1, 1.2),
      part(sph(0.3, 14, 10), { c: '#ffd34d', p: [0, 0, -0.84], s: [0.16, 1, 0.62] }),
      part(sph(0.2, 12, 8), { c: '#ffd34d', p: [0, 0.4, -0.05], s: [0.2, 0.7, 1.2] }),
      ...LR((s) => part(sph(0.085, 12, 10), { c: '#1f1a2b', p: [s * 0.27, 0.1, 0.36] })),
    ],
    tori: ({ bl }) => [
      bl(0.5, '#ffd34d', [0, 0.5, 0], [1, 0.95, 1], '#fff0a0'),
      ...LR((s) => bl(0.26, '#f5b82e', [s * 0.46, 0.5, -0.05], [0.35, 0.72, 1])),
      ...LR((s) => part(sph(0.065, 12, 10), { c: '#1f1a2b', p: [s * 0.19, 0.64, 0.43] })),
      part(cone(0.1, 0.2, 14), { c: '#ff9a3a', p: [0, 0.55, 0.55], r: [Math.PI / 2, 0, 0] }),
    ],
    hotaru: () => [part(star(0.62, 0.24), { c: '#ffe27a' })],
  };
// 大きさを そろえた 形。s: いちばん 長いところの 長さ。userData.y0 だけ 上げると 下が 0
function perFood(t, k, s) {
  const c = k && CRIT[k],
    m = awMesh(
      'pf' + t + (c ? k : ''),
      (q) => (c ? critGeo(k) : PGEO[t](q)),
      t == 'hotaru' ? M_('#ffffff', { v: 1, e: 0.7, ec: '#ffb52e' }) : 0,
    );
  m.geometry.computeBoundingBox();
  const b = m.geometry.boundingBox,
    q = s / Math.max(b.max.y - b.min.y, b.max.x - b.min.x, b.max.z - b.min.z);
  m.scale.setScalar(q);
  Object.assign(m.userData, { s: q, y0: -b.min.y * q, h: (b.max.y - b.min.y) * q });
  return m;
}
// ---- ぺろん ----
let perQ = [], // あとで する こと [のこり秒, 関数]
  perG = [], // 力で 出た もの
  perJ = null, // 水でっぽう
  perN = null, // にじ
  perA = null, // ねらいの 輪
  perMv = 0; // おなかへ 出入り中
const perIn = (s, f) => perQ.push([s, f]),
  perS = () => MOUNTS.x_per,
  perW = (o, x = 0, y = 0, z = 0) => o.up.localToWorld(V3(x, y, z)),
  perTurn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
function perAdd(m, at, v, L) {
  m.position.copy(at);
  scene.add(m);
  perG.push({ m, v, t: 0, L, s: m.scale.x });
}
function perFx(f, s) {
  P.fx[f] = Math.max(P.fx[f] || 0, s);
  hud();
}
// ねらい: むいている 方の、いちばん 近い もの
function perAim() {
  const p = P.pos,
    R = 17,
    L = [],
    see = (x, z) => {
      const d = hyp(x - p.x, z - p.z),
        a = Math.abs(perTurn(Math.atan2(x - p.x, z - p.z), P.yaw));
      return d > R ? 99 : d < 3 ? d : a > 1.25 ? 99 : d * (1 + a * 0.8);
    };
  for (const c of critM) {
    const q = c.m.position,
      w = see(q.x, q.z),
      t = SWIM[c.f] || /jelly|octo/.test(c.f) ? 'sakana' : c.f == 'glow' ? 'hotaru' : 'tori';
    if (w < 99 && Math.abs(q.y - p.y) < 8) L.push([w * 0.8, { c, x: q.x, y: q.y + 0.5, z: q.z, t, k: c.k, n: CRIT[c.k][0] }]);
  }
  if (!dimOf(p.x))
    for (const s of sectors) {
      if (!PYK[s.t] || Math.abs(s.x - p.x) > SEC * 0.5 + 20 || Math.abs(s.z - p.z) > SEC * 0.5 + 20) continue;
      for (const q of yProps(s)) {
        if (q.hd || Math.abs(q.x - p.x) > R || Math.abs(q.z - p.z) > R || Math.abs(q.y - p.y) > 7) continue;
        const w = see(q.x, q.z);
        if (w < 99) L.push([w, { q, x: q.x, y: q.y + YPROP[s.t][2] * 0.4 * q.k, z: q.z, t: PYK[s.t], k: '', n: YPROP[s.t][0] }]);
      }
    }
  L.sort((a, b) => a[0] - b[0]);
  if (L[0]) return L[0][1];
  // 前が 水なら 魚、夜空なら 星
  const at = (d) => [p.x + Math.sin(P.yaw) * d, p.z + Math.cos(P.yaw) * d];
  for (const d of [4, 7, 10]) {
    const [x, z] = at(d);
    if (height(x, z) < -0.9 && p.y < 8 && P.biome != 'city') return { x, y: 0, z, t: 'sakana', k: '', n: '魚', w: 1 };
  }
  if (U.night.value < 0.5) return null;
  const [x, z] = at(7);
  return { x, y: p.y + 11, z, t: 'hotaru', k: '', n: '夜空の 星', w: 1 };
}
function perLick(m) {
  if (m.lk || m.pw > 0 || perMv) return;
  if (m.be.length >= 3) return toast('おなか いっぱい！ 「おなかの力」で 使うか、「ぺっ」で もどそう');
  const a = perAim();
  if (!a) return Snd.play('no'), toast('とどく ところに、食べられる ものが ないみたい。木・岩・草花・生きものの そばか、水べで');
  m.lk = { a, t: 0, st: 0 };
  m.den.jt = 1;
  P.yaw = Math.atan2(a.x - P.pos.x, a.z - P.pos.z);
  Snd.note(320, 0, 0.22, 0.12, 'triangle', 900);
}
// 舌が ついた: もちあげる
function perGrab(a) {
  if (a.c) {
    const i = critM.indexOf(a.c);
    if (i < 0) return 0;
    critM.splice(i, 1);
    a.g = a.c.m;
    a.s = a.g.scale.y;
    if (!S.book[a.k]) register(a.k, 1), toast(`「${a.n}」を はじめて 見つけた！`);
  } else if (a.q) {
    if (a.q.hd) return 0;
    a.g = new T.Mesh(a.q.s.full, a.q.s.im.material);
    a.q.s.full.userData.c = 1;
    a.g.castShadow = true;
    a.g.rotation.y = a.q.r;
    a.s = a.q.k;
    a.big = YPROP[a.q.s.t][2] > 2.5;
    yHide(a.q, 1);
    a.q.hd = 1;
    clS.x = 1e9;
    scene.add(a.g);
    puff(V3(a.x, a.q.y + 0.4, a.z), 22, dirtC(), { s: 4, vy: 5, g: 10 });
  } else {
    a.g = perFood(a.t, '', 1.5);
    a.s = a.g.scale.x;
    scene.add(a.g);
    if (a.t == 'sakana') puff(V3(a.x, 0.2, a.z), 30, ['#fff', '#bdf3ff'], { s: 4, vy: 7, g: 12 }), Snd.play('splash');
  }
  return 1;
}
// 食べた ものを もとへ。木や岩は しばらくして また はえる。生きものは すぐ とび出す
function perBack(a, i = 0, soon = 0) {
  if (a.q) return void clBack.push({ q: a.q, st: 'back', t: soon ? 37 : 12 });
  if (!a.c) return;
  const w = P.yaw + (i - 1) * 0.7,
    x = P.pos.x + Math.sin(w) * 4.5,
    z = P.pos.z + Math.cos(w) * 4.5,
    y = critY(x, z);
  a.g.scale.setScalar(a.s);
  a.g.rotation.set(0, w, 0);
  a.g.position.set(x, y, z);
  a.c.a = w;
  if (P.biome == 'cloud') a.c.y0 = y;
  scene.add(a.g);
  critM.push(a.c);
  puff(V3(x, y + 0.8, z), 14, ['#ff9cc0', '#ffe27a', '#fff'], { s: 2.4, vy: 3 });
}
const perName = (L) => {
  const n = PFK.filter((k) => L.some((e) => e.t == k));
  return n.length > 2 ? 'ごちゃまぜ 大さわぎ' : n.length == 2 ? PMIX[n.join(' ')] : n.length ? PFD[n[0]][1] : 'おなかの力';
};
function perShow(m) {
  const L = m.be,
    o = m.den,
    A = {
      1: [[0, 0.78, 0.62]],
      2: [
        [-0.34, 0.76, 0.6],
        [0.34, 0.8, 0.6],
      ],
      3: [
        [-0.4, 0.68, 0.58],
        [0.4, 0.68, 0.58],
        [0, 1.06, 0.6],
      ],
    }[L.length];
  o.bel.clear();
  L.forEach((a, i) => {
    const g = new T.Group(),
      f = perFood(a.t, a.k, L.length > 1 ? 0.55 : 0.72);
    f.castShadow = false;
    f.position.y = f.userData.y0 - f.userData.h / 2;
    g.add(f);
    g.userData.a = A[i];
    o.bel.add(g);
  });
  o.fu = L.length;
}
// おなかの 中に すみつく（12こまで、古い ものから 入れかわる）
function perSettle(a) {
  const p = S.per,
    e = [a.t, a.k || ''];
  if (p.in.length < 12) p.in.push(e);
  else (p.in[p.n] = e), (p.g &= ~(1 << p.n)), (p.n = (p.n + 1) % 12);
}
// とび出して、うぱの ところへ とんでくる もの
function perGot(k, at, v, big = 0) {
  const g = npThing(k);
  g.position.copy(at);
  scene.add(g);
  npGot.push({ g, k, big, t: -0.6, s: 1.3, v: v || V3(awR(-4, 4), awR(7, 10), awR(-4, 4)) });
}
const perMat = (k) => (S.make && MAT[k] ? k : 'pearl');
// ---- おなかの力 ---- n: おなじ しゅるいを 食べた 数
const PPW = {
  ki(m, n) {
    const o = m.den;
    o.lt = 1;
    perIn(6, () => (o.lt = 0));
    range(4 + n * 2).forEach((i) =>
      perIn(0.5 + i * 0.25, () => {
        if (P.mt != m) return;
        o.sv = 5;
        perGot(i % 2 ? npPick() : i % 4 ? 'pearl' : perMat('ki'), perW(o, 0, 2.6), V3(Math.sin(i) * 4, 9, Math.cos(i) * 4));
        Snd.note(420 + i * 60, 0, 0.14, 0.11, 'sine', 760 + i * 70);
      }),
    );
    perFx('jump', 60 * n);
  },
  ishi(m, n) {
    const o = m.den;
    o.kt = 0.9;
    perIn(5, () => (o.kt = 0));
    m.sl = { t: 0, n };
    awUp(21);
    P.jumps = 9;
    o.sv = -6;
    Snd.note(200, 0, 0.3, 0.14, 'sine', 420);
  },
  hana(m, n) {
    const o = m.den,
      at = P.pos.clone(),
      a = P.yaw;
    o.jt = 0.75;
    perIn(2.2, () => (o.jt = 0));
    range(14).forEach((i) =>
      perIn(0.2 + i * 0.14, () => {
        if (P.mt != m) return;
        const q = perW(o, 0, 1.1, 1.2).add(V3(Math.sin(P.yaw) * 1.5, 0, Math.cos(P.yaw) * 1.5));
        puff(q, 12, ['#ff8fb5', '#ffc6da', '#fff0f6'], { s: 5, vy: 4, g: 2, l: 2, r: 0.5, sz: 0.34 });
      }),
    );
    range(3 + n * 2).forEach((i) =>
      perIn(0.5 + i * 0.3, () => {
        const w = a + (i - 2) * 0.5,
          r = 5 + (i % 3) * 3;
        awFlowers(V3(at.x + Math.sin(w) * r, at.y, at.z + Math.cos(w) * r), 3.2, 14);
      }),
    );
    perIn(1.6, () => {
      if (P.mt != m) return;
      perGot(perMat('hana'), perW(o, 0, 1.4, 1.6));
      perGot('pearl', perW(o, 0, 1.4, 1.6), null, n > 1 ? 1 : 0);
    });
    perFx('friend', 60 * n);
  },
  sakana(m, n) {
    const o = m.den;
    o.jt = 0.45;
    m.jw = 2.4;
    perIn(2.4, () => (o.jt = 0));
    perIn(1, perNiji);
    range(3 + n * 2).forEach((i) =>
      perIn(0.9 + i * 0.25, () => {
        const d = 8,
          x = P.pos.x + Math.sin(P.yaw) * d,
          z = P.pos.z + Math.cos(P.yaw) * d;
        if (P.mt == m) perGot(i % 3 ? 'pearl' : perMat('kai'), V3(x, P.pos.y + 1, z));
      }),
    );
    perFx('swim', 60 * n);
  },
  tori(m, n) {
    const o = m.den;
    o.pt = o.wt = 1;
    m.fl = 12 + n * 8;
    awUp(13);
    Snd.note(300, 0, 0.6, 0.12, 'sine', 900);
    toast(`${m.fl}秒 空を とべる！ ジャンプを おしつづけて 上へ`);
  },
  hotaru(m, n) {
    const o = m.den,
      L = awChests(90 + n * 60).slice(0, 2 + n * 2);
    o.gt = 1;
    perIn(18, () => (o.gt = 0));
    L.forEach((h) => perAdd(awBeam('#ffe27a', 46, 1.1), h, null, 30));
    if (!L.length)
      range(3 + n).forEach((i) =>
        perIn(
          0.4 + i * 0.3,
          () => P.mt == m && perGot(i ? 'pearl' : perMat('hoshi'), perW(o, 0, 1.2, 1.4), null, i == 1 ? 1 : 0),
        ),
      );
    perFx('star', 60 * n);
    Snd.note(700, 0, 0.4, 0.09, 'sine', 1400);
    toast(
      L.length
        ? `まだ あけていない 宝箱が ${L.length}つ 光って 見える！`
        : '近くに 宝箱は ないみたい。かわりに、おなかから 光の つぶが！',
    );
  },
};
function perNiji() {
  if (!perN) {
    perN = new T.Group();
    ['#ff7f8f', '#ffb45a', '#ffe66a', '#7fdc8a', '#6ab8f5', '#b394f0'].forEach((c, i) =>
      perN.add(
        new T.Mesh(
          new T.TorusGeometry(13 - i * 0.6, 0.3, 8, 60, Math.PI),
          new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, fog: false }),
        ),
      ),
    );
    scene.add(perN);
  }
  perN.position.set(P.pos.x + Math.sin(P.yaw) * 17, P.pos.y - 0.5, P.pos.z + Math.cos(P.yaw) * 17);
  perN.rotation.y = P.yaw;
  perN.userData.t = 9;
}
function perPower(m) {
  const L = m.be;
  if (m.lk || m.pw > 0 || perMv || m.sl) return;
  if (!L.length) return Snd.play('no'), toast('おなかは からっぽ。まず「ぺろん」で なにか 食べよう');
  if (m.fl > 0) return toast('いまは ふくらんでいるよ。おりてから');
  if (m.deep || P.swim) return toast('水の中では できないよ');
  const ks = PFK.filter((k) => L.some((e) => e.t == k)),
    nm = perName(L);
  m.den.sv = 5;
  m.pw = 2.6;
  dnSay(nm + '！');
  ks.forEach((k) =>
    perIn(k == 'tori' && ks.includes('ishi') ? 2.4 : 0, () => P.mt == m && PPW[k](m, L.filter((e) => e.t == k).length)),
  );
  if (ks.length == 2) {
    const id = ks.join(' ');
    if (!S.per.got[id]) {
      S.per.got[id] = 1;
      S.pearls += 15;
      const n = Object.keys(S.per.got).length;
      if (n == 15) S.pearls += 600;
      perIn(1.2, () => {
        if (n == 15) Snd.play('win');
        toast(
          n == 15
            ? 'おなかの 組み合わせ 15しゅるいを ぜんぶ 見つけた！ しんじゅ +615'
            : `はじめての 組み合わせ「${nm}」！ しんじゅ +15（${n} / 15）`,
        );
        hud();
      });
    } else getPearl(4);
  }
  if (ks.length == 3)
    range(8).forEach((i) => perIn(1 + i * 0.12, () => P.mt == m && perGot(i % 3 ? 'pearl' : npPick(), perW(m.den, 0, 2, 0.5))));
  L.forEach((a, i) => perIn(0.7 + i * 0.25, () => perBack(a, i)));
  m.be = [];
  m.den.fu = 0;
  perIn(0.35, () => P.mt == m && perShow(m));
  save(1);
}
function perSpit(m, quiet) {
  const L = m.be;
  if (!quiet && (m.lk || m.pw > 0 || perMv)) return;
  if (!L.length) return quiet ? 0 : toast('おなかは からっぽだよ');
  m.be = [];
  if (quiet) return L.forEach((a, i) => perBack(a, i, 1));
  m.den.jt = 1;
  m.pw = 1.2;
  L.forEach((a, i) =>
    perIn(0.15 + i * 0.22, () => {
      const w = P.yaw + (i - 1) * 0.6;
      m.den.sv = 5;
      Snd.note(260 + i * 80, 0, 0.16, 0.14, 'sine', 620 + i * 80);
      perAdd(perFood(a.t, a.k, 1.3), perW(m.den, 0, 1.1, 1.3), V3(Math.sin(w) * 7, 7, Math.cos(w) * 7), 0.9);
      perIn(0.8, () => perBack(a, i, 1));
    }),
  );
  perIn(0.9, () => ((m.den.jt = 0), P.mt == m && perShow(m)));
  dnSay('ぺっ！ みんな 元気に もどったよ');
}
const perBtn = (m, i) => [perLick, perPower, perSpit, perEnter][i](m);
// ---- まいコマ ----
const perTube = (o, A, B, t, w = 0.55) => {
  const D = A.distanceTo(B);
  o.tg.visible = D > 0.15;
  if (!o.tg.visible) return;
  o.tg.set(
    range(7).map((i) => {
      const e = i / 6,
        s = Math.sin(e * Math.PI),
        p = V3().lerpVectors(A, B, e);
      p.y += s * D * 0.07 + Math.sin(e * 9 - t * 30) * 0.07 * s;
      return p;
    }),
    w,
  );
};
function perTongue(m, dt) {
  const o = m.den,
    l = m.lk,
    a = l.a,
    A = o.mouth(V3()),
    B = V3(a.x, a.y, a.z),
    Q = V3();
  l.t += dt;
  if (!l.st) {
    if (a.c) {
      const q = a.c.m.position;
      B.set((a.x = q.x), (a.y = q.y + 0.5), (a.z = q.z));
    }
    const e = clamp((l.t - 0.12) / 0.2);
    Q.lerpVectors(A, B, e * e * (3 - 2 * e));
    if (e >= 1) {
      if (!perGrab(a)) return (m.lk = null), (o.jt = 0), void (o.tg.visible = false);
      l.st = 1;
      l.t = 0;
      Snd.note(700, 0, 0.1, 0.16, 'sine', 300);
    }
  }
  if (l.st) {
    const e = clamp(l.t / 0.36) ** 1.7,
      k = lerp(1, a.big ? 0.14 : a.q ? 0.32 : 0.4, sstep(0.05, 0.95, e));
    Q.lerpVectors(B, A, e).y += Math.sin(e * Math.PI) * 0.8;
    a.g.scale.setScalar(a.s * k);
    a.g.position.set(Q.x, Q.y - (a.q ? a.y - a.q.y : a.c ? 0.5 : 0) * k, Q.z);
    if (e >= 1) return perGulp(m, a);
  }
  perTube(o, A, Q, l.t);
}
function perGulp(m, a) {
  const o = m.den;
  scene.remove(a.g);
  m.lk = null;
  o.jt = 0;
  o.sv = 7;
  o.tg.visible = false;
  m.be.push(a);
  o.eat(m.be.length);
  perShow(m);
  perSettle(a);
  Snd.note(210, 0, 0.2, 0.25, 'sine', 90);
  range(4).forEach((i) => perIn(0.2 + i * 0.25, () => Snd.note(260, 0, 0.08, 0.06, 'triangle', 200)));
  perIn(1.25, () => Snd.note(300, 0, 0.22, 0.2, 'sine', 110));
  dnSay(`ぺろん！ ${a.n}`);
  if (m.tp) return;
  m.tp = 1;
  toast(`「おなかの力」で「${perName(m.be)}」が つかえるよ。3つまで 食べて、まぜられる`);
}
function perLand(m) {
  const n = m.sl.n,
    p = P.pos;
  m.sl = null;
  m.den.sq = 0.3;
  m.den.sv = 8;
  puff(V3(p.x, p.y + 0.4, p.z), 70, [...dirtC(), '#fff'], { s: 11, vy: 6, g: 11, r: 1.5 });
  Snd.note(150, 0, 0.5, 0.34, 'sine', 45);
  dnSay('どっすーん！');
  range(3 + n * 2).forEach((i) => {
    const a = i * 1.3,
      x = p.x + Math.sin(a) * 5,
      z = p.z + Math.cos(a) * 5;
    perGot(i % 2 ? 'pearl' : i % 4 ? npPick() : perMat('ishi'), V3(x, awY(x, z) + 0.5, z), V3(0, 9, 0));
  });
}
function perStep(m, dt, t) {
  const o = m.den;
  m.be ||= [];
  if (m.d == perS()) m.d = { ...m.d };
  if (o.tg.parent != scene) scene.add(o.tg);
  m.pw = Math.max(0, (m.pw || 0) - dt);
  m.d.at = [perS().at[0] * o.up.scale.y, perS().at[1]];
  o.tq = P.ground ? 0 : clamp(-P.vel.y * 0.012, -0.1, 0.06);
  if (P.ground && !m.gr && m.v0 < -6) o.sv = 6;
  m.gr = P.ground;
  m.v0 = P.vel.y;
  // ふうせん: しばらく とべる
  if (m.fl > 0) {
    m.fl -= dt;
    m.d.fly = 1;
    m.d.air = 16;
    if (m.fl <= 0) (m.d.fly = m.d.air = 0), (o.pt = o.wt = 0), dnSay('ぷしゅ〜'), Snd.note(900, 0, 0.5, 0.1, 'sine', 200);
  }
  // どっすん
  if (m.sl) {
    m.sl.t += dt;
    if (m.sl.t > 0.75) P.vel.y -= 45 * dt;
    if (m.sl.t > 0.4 && (P.ground || P.swim || m.sl.t > 6)) perLand(m);
  }
  if (m.lk) perTongue(m, dt);
  // ねらいの 輪
  if ((m.aq = (m.aq || 0) - dt) < 0) (m.aq = 0.2), (m.am = !m.lk && m.be.length < 3 && !aw && !DNX ? perAim() : null);
  if (!perA) {
    perA = new T.Mesh(new T.TorusGeometry(0.9, 0.08, 8, 40).rotateX(Math.PI / 2), dnGlow('#ff9fb4', 0.95));
    scene.add(perA);
  }
  const am = m.am;
  perA.visible = !!am && !am.w && !m.lk && !talk.on && !panel;
  if (perA.visible) {
    const c = am.c?.m.position || am;
    perA.position.set(c.x, (am.q ? am.q.y : c.y) + 0.35, c.z);
    perA.scale.setScalar((am.q && YPROP[am.q.s.t][2] > 2.5 ? 1.5 : 1.1) + Math.sin(t * 5) * 0.08);
  }
  // 水でっぽう
  m.jw = Math.max(0, (m.jw || 0) - dt);
  const so = clamp(m.jw * 2.5) * clamp((2.4 - m.jw) * 4);
  if (so > 0.02) {
    if (!perJ) {
      perJ = npTube(
        36,
        12,
        (e) => 0.12 + e * 0.3,
        (e) => C('#e8fbff').lerp(C('#6cc9f2'), e * 0.8),
        new T.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.08,
          transparent: true,
          opacity: 0.8,
          emissive: '#4fb0e8',
          emissiveIntensity: 0.15,
        }),
      );
      perJ.castShadow = false;
      scene.add(perJ);
    }
    const A = o.mouth(V3()),
      k = clamp((2.4 - m.jw) * 1.6) * 1.4;
    perJ.set(
      range(8).map((i) => {
        const e = (i / 7) * k;
        return V3(
          A.x + Math.sin(P.yaw) * 9 * e,
          A.y + 8 * e - 7.4 * e * e + Math.sin(e * 9 - t * 22) * 0.06,
          A.z + Math.cos(P.yaw) * 9 * e,
        );
      }),
      so,
    );
  }
  if (perJ) perJ.visible = so > 0.02;
  // ボタンの ことば
  if (tick % 6 == 2) {
    const b = $('#dnb [data-n="1"]'),
      s = perName(m.be);
    if (b && b.textContent != s) b.textContent = s;
    b?.classList.toggle('on', m.be.length > 0);
  }
}
function perOff(m) {
  const o = m.den,
    a = m.lk?.a;
  m.be ||= [];
  if (a?.g) m.be.push(a), scene.remove(a.g);
  m.lk = m.sl = null;
  perSpit(m, 1);
  scene.remove(o.tg);
  o.tg.visible = false;
  o.bel.clear();
  for (const k of 'jt pt wt lt kt gt fu full puff wi lf sq sv tq chew hp see'.split(' ')) o[k] = 0;
  for (const k of 'kgc') o.U_[k].value = 0;
  o.anim(U.time.value);
  if (perA) perA.visible = false;
  if (perJ) perJ.visible = false;
}
// 乗っていなくても すすむ もの
function perTick(dt, t) {
  for (const e of [...perQ]) if ((e[0] -= dt) < 0) perQ.splice(perQ.indexOf(e), 1), e[1]();
  for (const e of [...perG]) {
    e.t += dt;
    if (e.v) (e.v.y -= 15 * dt), e.m.position.addScaledVector(e.v, dt);
    else e.m.scale.setScalar(Math.max(0.001, e.s * Math.min(1, e.t * 2) * clamp((e.L - e.t) * 2)));
    if (e.t >= e.L) awDrop(e.m), perG.splice(perG.indexOf(e), 1);
  }
  if (perN?.userData.t >= 0) {
    const r = (perN.userData.t -= dt);
    perN.visible = r > 0;
    perN.children.forEach((c) => (c.material.opacity = Math.max(0, Math.min(1, r, (9 - r) * 0.8) * 0.7)));
  }
  haraStep(dt, t);
}
// ---- 図鑑・乗りもの ----
DEN.x_per = {
  mk: 'peron',
  n: '大食いガエル ペロン',
  say: [
    '「げぷっ。……ああ、おいしかった！ きみ、いいやつだな！」',
    '「おいら、ペロン。これでも カエルの 王さまなんだ。なんでも ぺろんと 食べちゃうけど、だいじょうぶ。おなかの 中は ひろーい 池で、みんな 楽しく くらしているのさ」',
    '「おいらの 王冠は、とくとう席だぞ。さあ、すわって すわって！ 世界じゅうの おいしいものを、食べに いこう！」',
  ],
};
MYTH.x_per = [
  DEN.x_per.n,
  'marsh',
  '',
  '',
  '',
  'den',
  '#ffffff',
  '#ffffff',
  'ほたる湿地で、ぐぅ〜と おなかの なる 音。ぺこぺこの 王さまに、食べものを はこんであげよう',
];
MOUNTS.x_per = {
  sp: 15,
  w: 20,
  j: 2,
  den: 'per',
  s: 1.15,
  at: [2.32, -0.2],
  cd: 11.5,
  cy: 2.9,
  b: 'ぺろん！ おなか変化',
  d: '「ぺろん」（Cキー）で、前の 木・岩・草花・生きものを 舌で 食べる。水べでは 魚、夜空では 星も。「おなかの力」で、食べた ものの 力を 使う。2しゅるい まぜると 新しい 技に。おなかの 中にも 入れる',
};
DNB.per = [
  ['ぺろん', '#ff9fb0'],
  ['おなかの力', '#ffd23f'],
  ['ぺっ', '#a8e08a'],
  ['おなかの 中へ', '#ffc0a8'],
];
stFurn('x_per');
// ---- 会い方 ---- 食べものを 3つ はこぶ
DNC.x_per = () => P.biome == 'marsh' && P.ground && P.pos.y > 0;
DNS.x_per = (d) => {
  const p = dnFind(
    11,
    24,
    (x, z) => biomeAt(x, z) == 'marsh' && dnFreeAt(x, z) && yFree(x, z, 2.2) && Math.abs(height(x, z) - P.pos.y) < 5,
    200,
  );
  if (!p) return false;
  const L = [];
  for (let i = 0; i < 400 && L.length < 5; i++) {
    const a = Math.random() * TAU,
      r = 9 + Math.random() * 13,
      x = p[0] + Math.cos(a) * r,
      z = p[1] + Math.sin(a) * r;
    if (height(x, z) > 0.3 && slopeAt(x, z) < 0.6 && yFree(x, z, 0.8) && !L.some((f) => hyp(f[0] - x, f[1] - z) < 5))
      L.push([x, z]);
  }
  if (L.length < 3) return false;
  dnBody(MOUNTS.x_per.s);
  dnPut(...p);
  d.b.visible = true;
  d.o.tg.visible = false;
  d.g.add(d.o.tg);
  d.F = L.map(([x, z], i) => {
    const m = perFood(['sakana', 'hana', 'hotaru', 'sakana', 'ki'][i], '', i == 4 ? 1.9 : 1.4),
      b = awBeam('#ffe27a', 16, 0.5),
      y = height(x, z);
    b.position.set(x, y, z);
    d.g.add(m, b);
    return { m, b, x, z, y };
  });
  toast(
    'ぐぅ〜〜〜。だれかの おなかの 音……？ 王冠を かぶった 大きな カエルが ぺこぺこみたい。光っている 食べものを はこんであげよう',
  );
  Snd.note(90, 0, 0.9, 0.2, 'triangle', 50);
};
DNT.x_per = (d, dt, t) => {
  const o = d.o,
    p = P.pos,
    e = hyp(p.x - d.x, p.z - d.z);
  d.b.rotation.y += perTurn(Math.atan2(p.x - d.x, p.z - d.z), d.b.rotation.y) * Math.min(1, dt * 3);
  d.txt = d.c ? 'ペロンの ところへ はこぼう' : `光っている 食べものを ひろおう　${'●'.repeat(d.n)}${'○'.repeat(3 - d.n)}`;
  for (const f of d.F) {
    if (f == d.c || f == d.e) continue;
    f.m.position.set(f.x, f.y + f.m.userData.y0 + 0.5 + Math.sin(t * 2 + f.x) * 0.15, f.z);
    f.m.rotation.y = t;
    if (d.c || d.e || hyp(f.x - p.x, f.z - p.z) > (P.mt ? 3 : 1.9) || Math.abs(f.y - p.y) > 4) continue;
    d.c = f;
    f.b.visible = false;
    Snd.play('pearl');
  }
  if (d.c) {
    d.c.m.position.set(p.x, p.y + (P.mt ? 5.2 : 2.5) + d.c.m.userData.y0, p.z);
    o.jt = e < 12 ? 0.8 : 0;
    if (e < 7.5) {
      d.e = d.c;
      d.c = null;
      d.et = 0;
      d.a = d.e.m.position.clone();
      o.jt = 1;
      Snd.note(320, 0, 0.22, 0.12, 'triangle', 900);
    }
  }
  if (!d.e) return;
  d.et += dt;
  const A = o.mouth(V3()),
    k = clamp((d.et - 0.22) / 0.36),
    q = d.et < 0.22 ? V3().lerpVectors(A, d.a, d.et / 0.22) : V3().lerpVectors(d.a, A, k ** 1.6);
  if (d.et >= 0.22) d.e.m.position.copy(q), d.e.m.scale.setScalar(d.e.m.userData.s * lerp(1, 0.4, k));
  perTube(o, A, q, d.et);
  if (k < 1) return;
  d.g.remove(d.e.m, d.e.b);
  d.F.splice(d.F.indexOf(d.e), 1);
  d.e = null;
  o.tg.visible = false;
  o.jt = 0;
  o.eat(++d.n);
  Snd.note(210, 0, 0.2, 0.25, 'sine', 90);
  dnSay(['', '「もぐもぐ……うまい！」', '「ごっくん。もう いっこ！」', '「げぷっ。ごちそうさま！」'][d.n]);
  if (d.n < 3) return;
  d.F.forEach((f) => d.g.remove(f.m, f.b));
  d.F = [];
  dnFriend(d.x, d.z, d.y);
  d.ft = d.t;
};
