'use strict';
// エルムの 能力: 季節のひづめ（走った所から 季節が かわる）と、雲まで とどく 世界樹
// ---- 季節のひづめ ---- 島の 地図（SEP）に、季節を ぬっていく
const ELS = [
  ['はる', '#ff9fca', ['#ffb3d2', '#ffe3ef', '#fff'], '高く とんで、ふわっと おりられる'],
  ['なつ', '#6fca4f', ['#8fe05a', '#ffe35a', '#d8ff9a'], 'かぜのように はやく 走れる'],
  ['あき', '#ff9a3f', ['#ff8a3a', '#ffc84a', '#d8502a'], '走ると みのりが こぼれる'],
  ['ふゆ', '#a9d4ff', ['#ffffff', '#cfe8ff', '#a9d4ff'], '水が こおって、上を 走れる'],
];
DNB.elm = [...ELS.map((e) => [e[0], e[1]]), ['世界樹', '#c8a070']];
let seW = [], // 広がっていく 波
  seT = 0,
  seD = false;
function sePaint(x, z, r, s) {
  const c = SEC_ / SEN,
    X = (x / SEC_ + 0.5) * SEN - 0.5,
    Z = (z / SEC_ + 0.5) * SEN - 0.5,
    R = r / c;
  for (let j = Math.max(1, Math.floor(Z - R)); j <= Math.min(SEN - 2, Math.ceil(Z + R)); j++)
    for (let i = Math.max(1, Math.floor(X - R)); i <= Math.min(SEN - 2, Math.ceil(X + R)); i++) {
      const w = clamp((1 - hyp(i - X, j - Z) / R) * 2.6);
      if (w <= 0) continue;
      const o = (j * SEN + i) * 4;
      for (let q = 0; q < 4; q++) {
        const t = q == 3 || q + 1 == s ? 255 : 0;
        SEP[o + q] = t > SEP[o + q] ? Math.ceil(lerp(SEP[o + q], t, w)) : Math.floor(lerp(SEP[o + q], t, w));
      }
    }
  seD = true;
}
const seClear = () => (SEP.fill(0), (seW = []), (U.seaMap.value.needsUpdate = true));
function seWave(s) {
  seW.push({ x: P.pos.x, z: P.pos.z, y: P.pos.y, t: 0, r: 0, s });
  const k = ELS[s];
  puff(dnV(P.pos.x, P.pos.y + 1, P.pos.z), 50, k[2], { s: 8, vy: 4, g: 3, l: 1.6 });
  (
    [
      [523, 659, 784, 1047],
      [440, 587, 740, 880],
      [392, 494, 587, 698],
      [988, 1175, 1319, 1568],
    ][s] || []
  ).forEach((f, i) => Snd.note(f, (Snd.x?.currentTime || 0) + i * 0.09, 0.5, 0.09, 'sine'));
  dnSay(`${k[0]}が きた！ ${k[3]}`);
}
function seStep(dt) {
  for (let i = seW.length - 1; i >= 0; i--) {
    const w = seW[i];
    w.t += dt;
    const r = 42 * (1 - (1 - clamp(w.t / 1.5)) ** 2);
    if (r - w.r > 3 || w.t > 1.5) {
      w.r = r;
      sePaint(w.x, w.z, r + 6, w.s);
      for (let q = 0; q < 7; q++) {
        const a = Math.random() * TAU,
          x = w.x + Math.cos(a) * r * 0.9,
          z = w.z + Math.sin(a) * r * 0.9,
          y = Math.max(height(x, z), 0);
        if (Math.abs(y - w.y) < 25) puff(dnV(x, y + 0.8, z), 7, ELS[w.s][2], { s: 2.6, vy: 4, g: 3, l: 1.5, sz: 0.34 });
      }
    }
    if (w.t > 1.5) seW.splice(i, 1);
  }
  if (seD && (seT -= dt) <= 0) (seT = 0.12), (seD = false), (U.seaMap.value.needsUpdate = true);
}
// 冬: 足もとに できる 氷
const elIce = { x: 0, z: 0, y: -999, r: 2.8 };
let elIc = null;
function iceStep(on, dt) {
  const i = platforms.indexOf(elIce);
  if (on && i < 0) platforms.push(elIce);
  if (!on && i >= 0) platforms.splice(i, 1);
  if (on) {
    Object.assign(elIce, { x: P.pos.x, z: P.pos.z, y: 0.08 });
    if (!elIc) {
      const m = new T.InstancedMesh(
        new T.CylinderGeometry(1.9, 1.7, 0.14, 7),
        new T.MeshStandardMaterial({
          color: '#d8f2ff',
          transparent: true,
          opacity: 0.82,
          roughness: 0.15,
          emissive: '#8fd0ff',
          emissiveIntensity: 0.18,
        }),
        40,
      );
      m.frustumCulled = false;
      for (let q = 0; q < 40; q++) m.setMatrixAt(q, EM4.makeScale(0, 0, 0));
      scene.add(m);
      elIc = { m, i: 0, L: [], x: 1e9, z: 0 };
    }
    if (P.pos.y < 1 && hyp(P.pos.x - elIc.x, P.pos.z - elIc.z) > 1.7) {
      elIc.x = P.pos.x;
      elIc.z = P.pos.z;
      elIc.i = (elIc.i + 1) % 40;
      elIc.L = elIc.L.filter((e) => e.i != elIc.i);
      elIc.L.push({ i: elIc.i, x: P.pos.x, z: P.pos.z, a: Math.random() * 6, t: 0 });
      Snd.note(1800 + Math.random() * 700, 0, 0.12, 0.03, 'sine', 2600);
    }
  }
  if (!elIc) return;
  for (const e of elIc.L) {
    e.t += dt;
    const k = Math.max(0.0001, clamp(e.t * 6) * clamp((7 - e.t) / 1.2));
    elIc.m.setMatrixAt(e.i, EM4.compose(dnV(e.x, 0.0, e.z), EQ.setFromEuler(EE.set(0, e.a, 0)), dnV(k, 1, k)));
  }
  if (elIc.L.length) elIc.m.instanceMatrix.needsUpdate = true;
  elIc.L = elIc.L.filter((e) => e.t < 7.1);
}
const ELM = [{ j: 2.5 }, { sp: 29, top: 42 }, {}, {}];
function elmStep(m, dt) {
  const d = dimOf(P.pos.x);
  if (m.ss == null) m.ss = (seasonG() + 1) % 4;
  if (m.sq !== m.ss) (m.sq = m.ss), (m.d = { ...MOUNTS.x_elm, ...ELM[m.ss] });
  m.den.se = m.ss;
  const wet_ = height(P.pos.x, P.pos.z) < 0.05;
  iceStep(m.ss == 3 && !d && !P.swim && !wtF && wet_ && P.pos.y > -0.6, dt);
  if (m.ss == 0 && !P.ground && P.vel.y < -3 && (K.Space || In.held || GP[0].a)) P.vel.y = -3;
  if (!P.ground || wtF) return;
  const v = hyp(P.vel.x, P.vel.z) * dt;
  m.wk = (m.wk || 0) + v;
  m.wp = (m.wp || 0) + v;
  m.wd = (m.wd || 0) + v;
  const on = wt && wtH() > 8;
  if (m.wp > 2.5 && !d && !on) (m.wp = 0), sePaint(P.pos.x, P.pos.z, 21, m.ss);
  // あき: みのりが こぼれる
  if (m.wd > 26) {
    m.wd = 0;
    if (m.ss == 2 && !d) {
      const L = ['kabocha', 'satsuma', 'budou', 'ninjin'].filter((k) => CROPS[k]),
        k = L[(Math.random() * L.length) | 0];
      S.bag[k] = Math.min(99, have(k) + 1);
      Snd.play('pearl');
      dnSay(`${CROPS[k][0]}が ころり！`);
      if (S.make) dropMat(P.pos, 2.5, 1);
    }
  }
  if (m.wk < 1.3) return;
  m.wk = 0;
  for (const s of [-1, 1]) {
    const x = P.pos.x + Math.cos(P.yaw) * s * 0.5 + (Math.random() - 0.5) * 0.6,
      z = P.pos.z - Math.sin(P.yaw) * s * 0.5 + (Math.random() - 0.5) * 0.6;
    if (!on && !wet_) elFlower(x, z, Math.max(critY(x, z), P.pos.y - 0.5), 0.95, ELS[m.ss][2][(Math.random() * 3) | 0]);
  }
  puff(dnV(P.pos.x, P.pos.y + 0.5, P.pos.z), 3, ELS[m.ss][2], { s: 2.4, vy: 2.6, g: 2.4, l: 1.2, sz: 0.3 });
}
function elmBtn(i) {
  const m = P.mt;
  if (i == 4) return wtCall(m);
  m.ss = i;
  if (dimOf(P.pos.x)) return toast('ここでは、季節を かえられないみたい');
  if (P.pos.y > height(P.pos.x, P.pos.z) + 30) return dnSay(`「${ELS[i][0]}」に した。地面に おりると 広がるよ`);
  seWave(i);
}

// ---- 世界樹 ---- 形は、いり口を +z に むけて 作り、グループごと まわす
let wt = null, // { g, x, z, y, a, ... }
  wtF = null; // 運ばれている とちゅう（のびる・舞う・すべる・ゆれる）
const WRI = 6.2, // 中の 広間の 半径
  WD = 34, // えだの 広場の 高さ
  WT = 54, // てっぺん
  WA0 = 0.8, // らせんの道の はじまり
  WA = 3.5 * TAU, // らせんの道の まわる 角度
  WE = (WA0 + WA) % TAU,
  WB = [0, 1, 2, 3].map((k) => WE + 0.95 + k * 1.42); // 4本の 大えだ
const wtR = (y) => {
  const L = [
    [-8, 11],
    [0, 8.6],
    [6, 7.2],
    [14, 5.6],
    [WD, 4],
    [44, 2.7],
    [WT, 1.9],
  ];
  for (let i = 1; i < L.length; i++)
    if (y <= L[i][0]) return lerp(L[i - 1][1], L[i][1], clamp((y - L[i - 1][0]) / (L[i][0] - L[i - 1][0])));
  return 1.9;
};
const wtIn = (x, z) => {
    const dx = x - wt.x,
      dz = z - wt.z,
      c = Math.cos(wt.a),
      s = Math.sin(wt.a);
    return [dx * c - dz * s, dx * s + dz * c];
  },
  wtOut = (x, z) => {
    const c = Math.cos(wt.a),
      s = Math.sin(wt.a);
    return [wt.x + x * c + z * s, wt.z - x * s + z * c];
  },
  wtAt = (r, a, y) => {
    const [x, z] = wtOut(Math.sin(a) * r, Math.cos(a) * r);
    return dnV(x, wt.y + y, z);
  },
  // うぱが 木の 上や 中に いるときの 高さ（はなれていれば -99）
  wtH = (p = P.pos) => (wt && hyp(p.x - wt.x, p.z - wt.z) < 34 ? p.y - wt.y : -99);
const wtGeo = (pos, ix, uv) => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
};
let wtM = null; // 形は 1回だけ 作る
function wtMake() {
  if (wtM) return wtM;
  const { bb, tb } = Kata(),
    BK = '#6f4a30',
    BK2 = '#b08258',
    bump = (a, y) => 1 + Math.sin(a * 7 + y * 0.12) * 0.035 + Math.sin(a * 13 - y * 0.2) * 0.018;
  // いり口の アーチ: 角度 → 高さ
  const DW = 0.27,
    arch = (a) => (Math.abs(a) > DW ? 0 : 2.3 + 2 * Math.sqrt(Math.max(0, 1 - (a / DW) ** 2)));
  const cols = [];
  for (let i = 0; i <= 84; i++) {
    const a = -Math.PI + (i / 84) * TAU;
    if (Math.abs(a) < DW + 0.02) continue;
    cols.push([a, 0]);
  }
  cols.push([-DW, 0]);
  for (let i = 0; i <= 14; i++) cols.push([-DW + (i / 14) * 2 * DW, arch(-DW + (i / 14) * 2 * DW) || 2.3]);
  cols.push([DW, 0]);
  cols.sort((p, q) => p[0] - q[0] || (p[0] < 0 ? p[1] - q[1] : q[1] - p[1]));
  const tubeW = (rf, y1, n, flip) => {
    const pos = [],
      ix = [];
    for (const [a, y0] of cols)
      for (let j = 0; j <= n; j++) {
        const y = lerp(y0, y1, (j / n) ** 1.25),
          r = rf(a, y);
        pos.push(Math.sin(a) * r, y, Math.cos(a) * r);
      }
    for (let i = 0; i < cols.length - 1; i++)
      for (let j = 0; j < n; j++) {
        const q = i * (n + 1) + j;
        flip
          ? ix.push(q, q + 1, q + n + 1, q + n + 1, q + 1, q + n + 2)
          : ix.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2);
      }
    return wtGeo(pos, ix);
  };
  const outer = tubeW((a, y) => wtR(y) * bump(a, y), WT - 0.4, 40),
    roots = range(9).flatMap((i) => {
      const a = 0.62 + (i / 8) * (TAU - 1.24),
        s = Math.sin(a),
        c = Math.cos(a);
      return tb(
        [
          [s * 6.6, 5.4, c * 6.6],
          [s * 8.6, 2.1, c * 8.6],
          [s * 11.4, 0.5, c * 11.4],
          [s * (14.5 + (i % 3)), -1.6, c * (14.5 + (i % 3))],
        ],
        [0.7, 1.15, 0.95, 0.5],
        BK,
        BK2,
        18,
        14,
      );
    });
  // 中の かべ（中からだけ 見える）と 丸天じょう
  const inner = tubeW(() => WRI, 6.6, 8, 1),
    dome = new T.SphereGeometry(WRI, 48, 12, 0, TAU, 0, Math.PI / 2).scale(1, 0.34, 1);
  dome.translate(0, 6.6, 0);
  {
    const x = dome.index.array;
    for (let q = 0; q < x.length; q += 3) [x[q], x[q + 1]] = [x[q + 1], x[q]];
    dome.computeVertexNormals();
  }
  // いり口の わく
  const fr = range(19).map((i) => {
    const k = i / 18,
      a = k < 0.25 ? -DW : k > 0.75 ? DW : -DW + ((k - 0.25) / 0.5) * 2 * DW,
      y = k < 0.25 ? (k / 0.25) * 2.3 : k > 0.75 ? ((1 - k) / 0.25) * 2.3 : arch(a * 0.999);
    return [Math.sin(a) * 7.5, y, Math.cos(a) * 7.5];
  });
  const frame = part(
    new T.ExtrudeGeometry(
      (() => {
        const s = new T.Shape(),
          w = Math.sin(DW) * 7.6;
        s.moveTo(-w - 0.55, -0.1);
        s.lineTo(-w - 0.55, 2.3);
        for (let i = 0; i <= 20; i++)
          s.lineTo(-Math.cos((i / 20) * Math.PI) * (w + 0.55), 2.3 + Math.sin((i / 20) * Math.PI) * 2.55);
        s.lineTo(w + 0.55, -0.1);
        s.lineTo(w, -0.1);
        for (let i = 20; i >= 0; i--) s.lineTo(-Math.cos((i / 20) * Math.PI) * w, 2.3 + Math.sin((i / 20) * Math.PI) * 2);
        s.lineTo(-w, -0.1);
        return s;
      })(),
      { depth: 3.4, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3, curveSegments: 20 },
    ),
    { c: '#8a6040', t: '#d2a878', p: [0, 0, 5.75] },
  );
  // らせんの 道
  const rp = [],
    ri = [],
    RN = 210;
  for (let i = 0; i <= RN; i++) {
    const k = i / RN,
      a = WA0 + k * WA,
      y = k * WD,
      r0 = wtR(y) - 0.5,
      r1 = wtR(y) + 2.9;
    for (const [r, h] of [
      [r0, 0],
      [r1 - 0.25, 0],
      [r1, 0.12],
      [r1 + 0.12, -0.12],
      [r1 - 0.3, -0.5],
      [r0, -0.75],
    ])
      rp.push(Math.sin(a) * r, y + h - 0.03, Math.cos(a) * r);
  }
  for (let i = 0; i < RN; i++)
    for (let j = 0; j < 5; j++) {
      const q = i * 6 + j;
      ri.push(q, q + 6, q + 1, q + 1, q + 6, q + 7);
    }
  const ramp = part(wtGeo(rp, ri), { c: '#9a7048', t: '#c89a68' });
  // 広場の 板（らせんの道が 上がってくる所は あける）
  const ring = (r0, r1, a0, a1, y) => {
    const s = new T.Shape(),
      n = 48;
    for (let i = 0; i <= n; i++)
      s[i ? 'lineTo' : 'moveTo'](Math.sin(lerp(a0, a1, i / n)) * r1, -Math.cos(lerp(a0, a1, i / n)) * r1);
    for (let i = n; i >= 0; i--) s.lineTo(Math.sin(lerp(a0, a1, i / n)) * r0, -Math.cos(lerp(a0, a1, i / n)) * r0);
    return new T.ExtrudeGeometry(s, { depth: 0.45, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y - 0.45, 0);
  };
  const P1 = { c: '#a87c50', t: '#deb888' },
    at = (r, a, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r],
    wood = [part(outer, { c: BK, t: BK2 }), ...roots],
    deck = [
      ramp,
      part(ring(7.1, 10.6, 0, TAU, WD), P1),
      part(ring(3.4, 7.15, WE, WE + TAU - 1.15, WD), P1),
      part(tor(10.6, 0.2, 10, 72), { c: '#8a6040', t: '#c89a68', p: [0, WD, 0], r: [Math.PI / 2, 0, 0] }),
      part(cyl(4.7, 3.6, 0.5, 40), { ...P1, p: [0, WT - 0.25, 0] }),
      part(tor(4.7, 0.17, 10, 48), { c: '#8a6040', t: '#c89a68', p: [0, WT, 0], r: [Math.PI / 2, 0, 0] }),
      // 大えだと、先の 葉っぱの 台
      ...WB.flatMap((a) => [
        tb(
          [at(3, a, WD - 5), at(9, a, WD - 1.6), at(18, a, WD - 0.95), at(27, a, WD - 0.9)],
          [1.5, 1.05, 0.85, 0.5],
          BK,
          BK2,
          26,
          16,
        ),
        part(box(2.9, 0.3, 17.5), { ...P1, p: at(16.7, a, WD - 0.16), r: [0, a, 0] }),
        part(cyl(4.7, 4.1, 0.5, 40), { c: '#5f9a4a', t: '#a9dc7a', p: at(27, a, WD - 0.26) }),
        part(tor(4.65, 0.2, 10, 48), { c: '#7fbf5a', t: '#c8f09a', p: at(27, a, WD - 0.02), r: [Math.PI / 2, 0, 0] }),
      ]),
      // 道の 手すりがわりの きのこの 灯り（まばらに）
      ...range(11).map((i) => {
        const k = (i + 0.5) / 11,
          y = k * WD,
          p = at(wtR(y) + 2.55, WA0 + k * WA, y + 0.3);
        return part(cyl(0.1, 0.14, 0.7, 12), { c: '#fff3dc', p });
      }),
    ],
    hall = [
      part(cyl(WRI + 1.9, WRI + 1.9, 0.3, 56), { c: '#8f6a44', t: '#c79a68', p: [0, -0.17, 0] }),
      part(tor(3.1, 0.09, 8, 56), { c: '#ffe08a', k: 1.2, p: [0, 0.0, 0], r: [Math.PI / 2, 0, 0] }),
      frame,
      // まるい こしかけ
      ...[1.25, 2.2, 4.08, 5.03].flatMap((a, i) => [
        part(cyl(0.62, 0.5, 0.55, 24), { c: '#d8503f', t: '#ff8f7a', p: at(4.8, a, 0.45) }),
        part(cyl(0.3, 0.36, 0.4, 16), { c: '#fff3dc', p: at(4.8, a, 0.15) }),
      ]),
    ],
    lit = [
      ...range(11).map((i) => {
        const k = (i + 0.5) / 11,
          y = k * WD;
        return part(new T.SphereGeometry(0.42, 22, 10, 0, TAU, 0, Math.PI / 2), {
          c: '#ffb84a',
          t: '#fff0b0',
          k: 1.25,
          p: at(wtR(y) + 2.55, WA0 + k * WA, y + 0.6),
          s: [1, 0.85, 1],
        });
      }),
      ...[1.7, 3.14, 4.58].map((a) =>
        part(sph(0.34, 22, 16), { c: '#ffd86a', t: '#fff6c8', k: 1.3, p: at(5.6, a, 4.6), s: [1, 1.25, 1] }),
      ),
      ...range(4).map((i) =>
        part(sph(0.4, 22, 16), { c: '#ffd86a', t: '#fff6c8', k: 1.3, p: at(9.9, WB[i] + 0.71, WD + 1.5), s: [1, 1.25, 1] }),
      ),
    ],
    leaf = [
      // えだの あいだの 葉の かたまり
      ...[0, 1, 2, 3].flatMap((k) => {
        const a = k < 3 ? WB[k] + 0.71 : WB[3] + (TAU - 1.42 * 3) / 2,
          p = (r, da, y, R) => [...at(r, a + da, y), R];
        return bb(
          [
            p(21, 0, 38, 7.2),
            p(18, 0.3, 42.5, 5),
            p(19, -0.3, 42, 5.2),
            p(26, 0.16, 35.5, 5),
            p(25.5, -0.18, 36, 5),
            p(21, 0, 31.5, 4.6),
          ],
          '#a4aaa0',
          '#ffffff',
          { k: 1.1, c: at(21.5, a, 38), a: 54, b: 40 },
        );
      }),
      // てっぺんの 葉
      bb([[0, 46.5, 0, 5.6], ...range(6).map((i) => [...at(5.6, i * 1.047, 46 + (i % 2) * 1.6), 3.9])], '#a4aaa0', '#ffffff', {
        k: 0.9,
        c: [0, 46.5, 0],
        a: 60,
        b: 40,
      }),
    ],
    mound = part(
      (() => {
        const L = [];
        for (let i = 0; i <= 12; i++) L.push(new T.Vector2(7 + i * 1.5, wtMd(7 + i * 1.5) - 0.06));
        return new T.LatheGeometry(L.reverse(), 64);
      })(),
      { c: '#c8ccc0', t: '#ffffff' },
    );
  return (wtM = {
    wood: merge(wood),
    deck: merge(deck),
    hall: merge(hall),
    inner: merge([part(inner, { c: '#8a5f3c', t: '#d8ad78' }), part(dome, { c: '#d8ad78', t: '#f0d0a0' })]),
    lit: merge(lit),
    leaf: merge(leaf),
    mound,
    ex: wtExtra(at, tb, bb),
  });
}
// 葉っぱ: かたまりの 表面に、大きな 葉を ちらす
function wtLeaves(g) {
  const p = g.attributes.position,
    n = g.attributes.normal,
    N = 2300,
    lf = wtGeo([0, 0, -0.95, 0.5, 0.16, 0, 0, 0, 1, -0.5, 0.16, 0], [0, 1, 2, 0, 2, 3]),
    m = new T.InstancedMesh(lf, new T.MeshStandardMaterial({ roughness: 0.85, side: T.DoubleSide }), N),
    q = new T.Quaternion(),
    q2 = new T.Quaternion(),
    up = dnV(0, 1, 0);
  let sd = 7;
  const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) {
    const k = (rn() * p.count) | 0,
      u = dnV(n.getX(k), n.getY(k), n.getZ(k)),
      s = 1 + rn() * 0.85;
    u.x += (rn() - 0.5) * 0.9;
    u.y += (rn() - 0.5) * 0.9 + 0.25;
    u.z += (rn() - 0.5) * 0.9;
    q.setFromUnitVectors(up, u.normalize()).multiply(q2.setFromAxisAngle(up, rn() * TAU));
    m.setMatrixAt(
      i,
      EM4.compose(
        dnV(p.getX(k) + (rn() - 0.5) * 1.2, p.getY(k) + (rn() - 0.5) * 0.9 + 0.08, p.getZ(k) + (rn() - 0.5) * 1.2),
        q,
        dnV(s, s, s),
      ),
    );
    const v = 0.72 + rn() * 0.5;
    m.setColorAt(i, new T.Color(v, v * (0.94 + rn() * 0.1), v * (0.86 + rn() * 0.14)));
  }
  m.computeBoundingSphere();
  return m;
}
const wtMd = (r) => (r < 11.5 ? 0 : -((r - 11.5) ** 1.25) * 0.42); // ふもとの 盛り土
// 日ごとに ふえる もの
function wtExtra(at, tb, bb) {
  const put = (L, r, a, y = WD, f = 0) => L.map((g) => g.rotateY(a + f).translate(...at(r, a, y)));
  return [
    // 1: ブランコの アーチ（えだ1）
    merge(
      put(
        [
          tb(
            [
              [-2.3, -0.2, 0.6],
              [-2.5, 3.6, 1.6],
              [-1.3, 6.4, 3.1],
              [0, 7.1, 3.6],
              [1.3, 6.4, 3.1],
              [2.5, 3.6, 1.6],
              [2.3, -0.2, 0.6],
            ],
            [0.3, 0.26, 0.22, 0.2, 0.22, 0.26, 0.3],
            '#7a5234',
            '#b08258',
            40,
            14,
          ),
          ...range(5).map((i) =>
            part(sph(0.34, 18, 12), {
              c: '#7fc45a',
              t: '#c8f09a',
              p: [-2 + i, 6.5 + Math.sin((i / 4) * 3.14) * 0.75, 3.2 + Math.sin((i / 4) * 3.14) * 0.4],
              s: [1.4, 0.5, 0.9],
              r: [0, i, 0.3],
            }),
          ),
        ],
        28,
        WB[1],
      ),
    ),
    // 2: 鳥の巣と、季節の みのり（えだ2）
    merge(
      put(
        [
          part(tor(2, 0.55, 14, 44), { c: '#a8793f', t: '#e0b878', p: [0, 0.35, 0.3], r: [Math.PI / 2, 0, 0] }),
          part(tor(2.05, 0.3, 12, 44), { c: '#8a6030', t: '#c89a58', p: [0, 0.72, 0.3], r: [Math.PI / 2, 0.06, 0] }),
          part(cyl(1.9, 1.7, 0.2, 36), { c: '#f4dca8', p: [0, 0.18, 0.3] }),
          ...[
            [-0.5, 0.1, '#bfe4ff'],
            [0.55, 0.25, '#ffe0ec'],
            [0, 0.9, '#fff3c0'],
          ].map(([x, z, c]) => part(sph(0.48, 24, 18), { c, t: '#fff', p: [x, 0.72, z], s: [0.85, 1.15, 0.85] })),
        ],
        27,
        WB[2],
      ),
    ),
    // 3: 花の ベッド（えだ0）
    merge(
      put(
        [
          ...range(8).map((i) => {
            const a = (i / 8) * TAU;
            return part(sph(1.05, 24, 14), {
              c: '#ff9cc8',
              t: '#ffe3f0',
              p: [Math.sin(a) * 1.5, 0.34, Math.cos(a) * 1.5],
              r: [Math.cos(a) * -0.35, 0, Math.sin(a) * 0.35],
              s: [0.85, 0.28, 1],
            });
          }),
          part(cyl(1.35, 1.2, 0.36, 36), { c: '#ffd84d', t: '#fff0a0', p: [0, 0.4, 0] }),
          part(sph(0.5, 22, 14), { c: '#ffffff', p: [0, 0.68, -0.72], s: [1.5, 0.5, 0.8] }),
        ],
        27,
        WB[0],
      ),
    ),
    // 4: 星の かざりと テーブル（えだ3）
    merge(
      put(
        [
          part(cyl(1.25, 1.1, 0.16, 32), { c: '#d8503f', t: '#ff8f7a', p: [0, 0.95, 0] }),
          part(cyl(0.3, 0.42, 0.9, 18), { c: '#fff3dc', p: [0, 0.45, 0] }),
          part(cyl(0.34, 0.26, 0.3, 20), { c: '#fff', p: [0.45, 1.18, 0.2] }),
          part(cyl(0.34, 0.26, 0.3, 20), { c: '#bfe4ff', p: [-0.5, 1.18, -0.1] }),
          part(sph(0.3, 20, 14), { c: '#c98a5a', t: '#f0c890', p: [0, 1.16, -0.45], s: [1.3, 0.7, 1.3] }),
        ],
        27,
        WB[3],
      ),
    ),
    // 5: てっぺんの 大きな 花
    merge([
      ...range(6).map((i) => {
        const a = (i / 6) * TAU;
        return part(sph(0.95, 24, 14), {
          c: '#fff0b8',
          t: '#ffffff',
          p: [Math.sin(a) * 1.05, WT + 3.4, Math.cos(a) * 1.05],
          r: [Math.cos(a) * -0.5, 0, Math.sin(a) * 0.5],
          s: [0.8, 0.28, 1.05],
          k: 1.1,
        });
      }),
      part(sph(0.5, 24, 16), { c: '#ffc83a', t: '#fff0a0', k: 1.3, p: [0, WT + 3.55, 0] }),
      part(cyl(0.11, 0.17, 3.4, 14), { c: '#4f9a4a', t: '#8fd06a', p: [0, WT + 1.7, 0] }),
    ]),
  ];
}
// 場所: 土が あって、ひらけている所
const wtY = (x, z) =>
  Math.max(...range(12).map((i) => height(x + Math.cos(i * 0.5236) * 10, z + Math.sin(i * 0.5236) * 10)), height(x, z)) + 0.12;
function wtOk(x, z) {
  if (hyp(x, z) > 590 || inTown(x, z, 92) || hyp(x - VILLAGE.x, z - VILLAGE.z) < 62) return false;
  if (HOMES.slice(0, 2).some((h) => hyp(x - h.x, z - h.z) < 46)) return false;
  let lo = 99,
    hi = -99;
  for (let i = 0; i < 12; i++) {
    const h = height(x + Math.cos(i * 0.5236) * 10, z + Math.sin(i * 0.5236) * 10);
    lo = Math.min(lo, h);
    hi = Math.max(hi, h);
  }
  if (lo < 0.5 || hi - lo > 7) return false;
  for (const k in npcs) if (npcs[k].g.visible && hyp(npcs[k].g.position.x - x, npcs[k].g.position.z - z) < 17) return false;
  if (
    platforms.some(
      (p) => !p.wt && !p.fn && !p.rm && p !== elIce && p !== clSup && hyp(p.x - x, p.z - z) < 30 && p.y > lo - 3 && p.y < lo + 62,
    )
  )
    return false;
  const tr = new Set(wtProps(x, z, 30).map((q) => q.x + '/' + q.z));
  for (let a = -2; a <= 2; a++)
    for (let b = -2; b <= 2; b++)
      for (const c of HASH.get((Math.floor(x / 8) + 200 + a) * 1000 + Math.floor(z / 8) + 200 + b) || [])
        if (!c.rm && hyp(c.x - x, c.z - z) < 14 && !tr.has(c.x + '/' + c.z)) return false;
  return true;
}
const wtProps = (x, z, r) =>
  sectors
    .filter((s) => YPROP[s.t] && Math.abs(s.x - x) < SEC * 0.5 + r + 4 && Math.abs(s.z - z) < SEC * 0.5 + r + 4)
    .flatMap((s) => yProps(s).filter((q) => hyp(q.x - x, q.z - z) < r));
function wtSpot() {
  const p = P.pos;
  for (let i = 0; i < 90; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i) * 5.2,
      x = p.x + Math.cos(a) * d,
      z = p.z + Math.sin(a) * d;
    if (wtOk(x, z)) return [x, z];
  }
  return null;
}
const WCOL_ = ['#ffb0d0', '#93dd66', '#ff9c48', '#eaf4ff'],
  WGR = ['#9fd078', '#74b850', '#d8a050', '#f2f8ff'];
function wtGone() {
  if (!wt) return;
  for (const p of wt.P) {
    const i = platforms.indexOf(p);
    if (i >= 0) platforms.splice(i, 1);
  }
  for (const q of wt.hid) q.hd || yHide(q, 0), (q.wth = 0);
  scene.remove(wt.g, wt.sl);
  wt.sl.geometry.dispose();
  for (const m of wt.gu) wt.g.remove(m.g);
  wt = null;
  clS.x = 1e9;
}
function wtBuild(w) {
  wtGone();
  const M = wtMake(),
    g = new T.Group(),
    mk = (q, m, cs = 1) => {
      const e = new T.Mesh(q, m);
      e.castShadow = !!cs;
      e.receiveShadow = true;
      g.add(e);
      return e;
    };
  wt = { x: w.x, z: w.z, a: w.a, y: wtY(w.x, w.z), g, w, P: [], gu: [], t: 0, up: 1, in: 0 };
  wt.o = [mk(M.wood, propMat), mk(M.deck, propMat)];
  mk(M.hall, propMat, 0);
  mk(M.inner, M_('#ffffff', { v: 1, e: 0.16, ec: '#ffcf8a', r: 0.95 }), 0);
  mk(M.lit, M_('#ffffff', { v: 1, e: 0.75, ec: '#ffc45a' }), 0);
  wt.lf = mk(M.leaf, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, color: '#fff' }));
  wt.lv = M.lv ||= wtLeaves(M.leaf);
  wt.lv.receiveShadow = true;
  g.add(wt.lv);
  wt.md = mk(M.mound, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, color: '#fff' }), 0);
  wt.ex = M.ex.map((q) => mk(q, propMat));
  // ブランコの いた
  const sw = new T.Group(),
    sa = WB[1];
  sw.add(
    new T.Mesh(
      merge([
        ...LR((s) => part(cyl(0.05, 0.05, 6, 8), { c: '#7fae5a', t: '#b8e08a', p: [s * 0.75, -3, 0] })),
        part(box(1.9, 0.14, 0.75), { c: '#b98a60', t: '#e2bd90', p: [0, -6, 0] }),
      ]),
      propMat,
    ),
  );
  sw.position.set(Math.sin(sa) * 31.6, WD + 7, Math.cos(sa) * 31.6);
  sw.rotation.order = 'YXZ';
  sw.rotation.y = sa;
  g.add(sw);
  wt.sw = sw;
  // 鳥
  const bk = Object.keys(CRIT).find((k) => CRIT[k][5] == 'bird'),
    bg = merge(critGeo(bk));
  wt.bd = range(4).map((i) => {
    const m = mk(bg, M_('#ffffff', { v: 1 }), 0);
    m.scale.setScalar(1.5);
    return m;
  });
  wt.lc = [0, 1, 2, 3].map((k) => {
    const a = k < 3 ? WB[k] + 0.71 : WB[3] + (TAU - 1.42 * 3) / 2;
    return [Math.sin(a) * 21, Math.cos(a) * 21];
  });
  g.position.set(wt.x, wt.y, wt.z);
  g.rotation.y = wt.a;
  scene.add(g);
  // 足場
  const add = (p) => (platforms.push(p), wt.P.push(p)),
    F = (f) =>
      add({
        x: 0,
        z: 0,
        y: -999,
        wt: 1,
        fn: (x, z) => (Math.abs(x - wt.x) > 34 || Math.abs(z - wt.z) > 34 ? null : f(...wtIn(x, z))),
      }),
    ang = (x, z, a0) => (((Math.atan2(x, z) - a0) % TAU) + TAU) % TAU;
  F((x, z) => {
    const r = hyp(x, z);
    return r < 24 ? wt.y + wtMd(r) : null;
  });
  for (let i = 0; i < 4; i++)
    F((x, z) => {
      const f = ang(x, z, WA0) + i * TAU,
        y = (f / WA) * WD,
        r = hyp(x, z);
      return f > WA || r > wtR(y) + 2.95 || r < wtR(y) - 0.8 ? null : wt.y + y;
    });
  F((x, z) => {
    const r = hyp(x, z);
    if (r > 10.7) return null;
    return r < 7.1 && ang(x, z, WE) > TAU - 1.15 ? null : wt.y + WD;
  });
  for (const a of WB) {
    F((x, z) => {
      const u = x * Math.cos(a) - z * Math.sin(a),
        v = x * Math.sin(a) + z * Math.cos(a);
      return (Math.abs(u) < 1.5 && v > 8 && v < 26) || hyp(u, v - 27) < 4.7 ? wt.y + WD : null;
    });
  }
  F((x, z) => (hyp(x, z) < 4.75 ? wt.y + WT : null));
  // 下に なる 木は かくす
  wt.hid = wtProps(wt.x, wt.z, 17).filter((q) => !q.hd);
  for (const q of wt.hid) yHide(q, 1), (q.wth = 1);
  wtSlide();
  wtLv();
  wtTint(1);
  clS.x = 1e9;
}
// 葉っぱの すべり台: てっぺんから、木の まわりを ぐるり
function wtSlide() {
  const L = [],
    a0 = WB[3] + 0.9,
    n = 34;
  for (let i = 0; i <= n; i++) {
    const k = i / n,
      a = a0 + k * TAU * 1.9,
      r = lerp(4.6, 37, sstep(0, 0.24, k)),
      p = wtAt(r, a, 0),
      g = Math.max(height(p.x, p.z), 0);
    let y = wt.y + lerp(WT + 0.15, 0, k ** 0.92);
    if (k < 0.2) y = Math.max(y, wt.y + lerp(WT + 0.15, 47.5, k / 0.2));
    y = Math.max(lerp(y, g, sstep(0.8, 1, k)), g + (i == n ? 0.25 : 0.9));
    L.push(dnV(p.x, y, p.z));
  }
  const c = (wt.sc = new T.CatmullRomCurve3(L)),
    N = 260,
    pos = [],
    ix = [],
    up = dnV(0, 1, 0),
    Q = 7;
  wt.sL = c.getLength();
  for (let i = 0; i <= N; i++) {
    const p = c.getPointAt(i / N),
      t = c.getTangentAt(i / N),
      s = t.clone().cross(up).normalize();
    for (let j = 0; j <= Q; j++) {
      const a = (j / Q - 0.5) * 2.5;
      pos.push(p.x + s.x * Math.sin(a) * 1.15, p.y + 0.75 - Math.cos(a) * 1.0, p.z + s.z * Math.sin(a) * 1.15);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < Q; j++) {
      const q = i * (Q + 1) + j;
      ix.push(q, q + Q + 1, q + 1, q + 1, q + Q + 1, q + Q + 2);
    }
  const m = new T.Mesh(
    wtGeo(pos, ix),
    new T.MeshStandardMaterial({
      color: '#86cf5a',
      roughness: 0.6,
      side: T.DoubleSide,
      emissive: '#3f8a2a',
      emissiveIntensity: 0.12,
    }),
  );
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  wt.sl = m;
}
const wtLvN = () => Math.min(5, wt?.w.n || 1);
// 育ちぐあいに あわせて、かざりと 住人を そろえる
function wtLv() {
  const n = wtLvN();
  wt.ex.forEach((m, i) => (m.visible = n > i));
  wt.bd.forEach((m, i) => (m.visible = i < n));
  for (const m of wt.gu) wt.g.remove(m.g);
  const L = ojGuests(),
    d = townDay();
  wt.gu = range(Math.min(n, 4, L.length)).map((i) => {
    const [k, nm, s] = L[(d * 7 + i * 11) % L.length],
      g = s.clone(true),
      a = WB[i] + 0.71,
      r = i == 3 ? 24.8 : 8.9,
      b = i == 3 ? WB[3] : a;
    g.visible = true;
    g.position.set(Math.sin(b) * r, WD, Math.cos(b) * r);
    g.rotation.set(0, b + (i == 3 ? 0 : Math.PI), 0);
    wt.g.add(g);
    return { g, nm, k };
  });
}
function wtTint(k = 0.05) {
  const s = Math.max(0, seasonAt(wt.x, wt.z) ?? seasonG());
  wt.lf.material.color.lerp(C(WCOL_[s]), k);
  wt.lv.material.color.copy(wt.lf.material.color);
  wt.md.material.color.lerp(C(WGR[s]), k);
  wt.se = s;
}
// 幹に めりこまない
function wtPush(p, x, z) {
  if (!wt || wtF || hyp(x - wt.x, z - wt.z) > 11) return [x, z];
  const h = p.y - wt.y;
  if (h < -4 || h > WT - 1.2) return [x, z];
  const [u, v] = wtIn(x, z),
    [u0, v0] = wtIn(p.x, p.z),
    r = hyp(u, v) || 0.001,
    R = wtR(h) + 0.55,
    door = h < 3.6 && v > 0 && Math.abs(u) < 2.2;
  if (r >= R) return [x, z];
  if (door && r > WRI - 0.5) return wtOut(clamp(u, -1.45, 1.45), v);
  const inn = h < 7 && hyp(u0, v0) < WRI;
  if (inn) return r < WRI - 0.45 ? [x, z] : wtOut((u / r) * (WRI - 0.46), (v / r) * (WRI - 0.46));
  return wtOut((u / r) * R, (v / r) * R);
}
// カメラが 幹や 葉の 中に はいる場所か（中の 広間に いるときは、広間の 中だけ）
function wtCam(x, y, z) {
  if (wtF?.k == 'grow' || hyp(x - wt.x, z - wt.z) > 36) return false;
  const h = y - wt.y,
    [u, v] = wtIn(x, z),
    q = hyp(u, v);
  if (wt.inn) return q > WRI - 0.35 || h > 8.2 - q * 0.2;
  if (h > 0 && h < WT - 1 && q < wtR(h) + 0.35) return true;
  if (h < 26) return false;
  if (Math.hypot(u, v, h - 46.5) < 8.8) return true;
  return wt.lc.some(([a, b]) => Math.hypot(u - a, v - b, (h - 38) * 0.95) < 9.2);
}
// ---- 運ばれる うごき ----
function wtFly(to, T_ = 2.6, msg = '', end) {
  const a = P.pos.clone(),
    b = to.clone(),
    m = a.clone().lerp(b, 0.5),
    d = dnV(a.x + b.x - 2 * wt.x, 0, a.z + b.z - 2 * wt.z);
  if (d.length() < 1) d.set(Math.sin(wt.a), 0, Math.cos(wt.a));
  d.normalize();
  m.x = wt.x + d.x * 17;
  m.z = wt.z + d.z * 17;
  m.y = Math.max(a.y, lerp(a.y, b.y, 0.6)) + 3;
  wtF = { k: 'fly', t: 0, T: T_, c: new T.CatmullRomCurve3([a, m, b]), end };
  if (msg) dnSay(msg);
  [523, 659, 784, 988, 1175].forEach((f, i) => Snd.note(f, (Snd.x?.currentTime || 0) + i * 0.1, 0.5, 0.08, 'sine'));
}
const wtTop = () => wtFly(wtAt(1.8, WB[3], WT + 0.3), 3, '花びらに つつまれて、てっぺんへ！');
function wtRide(k) {
  mountOff(1);
  wtF = { k, t: 0, u: 0, v: 9 };
  if (k == 'swing') (Cam.yaw = wt.a + WB[1] + Math.PI + 0.35), (Cam.pitch = 0.3);
  Snd.play('dbl');
  dnSay(k == 'slide' ? 'しゅるるるーっ！' : 'ゆーら、ゆーら……');
}
function wtOffF(vx = 0, vy = 0, vz = 0, st = 0) {
  wtF = null;
  hero.g.rotation.x = 0;
  P.vel.set(vx, vy, vz);
  P.stun = st;
  P.ground = false;
  P.air = 0.2;
  P.jumps = 1;
  if (P2.on) p2snap();
}
function wtFStep(dt, t) {
  const f = wtF,
    p = P.pos;
  // ワープなどで よそへ 行ったら、そこで おわる
  if (!wt || P.room || P.ride || dimOf(p.x) || (f.lp && f.lp.distanceTo(p) > 14)) {
    wtF = null;
    hero.g.rotation.x = 0;
    wt?.g.scale.set(1, 1, 1);
    return;
  }
  f.t += dt;
  P.vel.set(0, 0, 0);
  P.swim = false;
  P.ground = true;
  P.air = 0;
  Cam.idle = 0;
  if (f.k == 'grow') {
    const k = clamp((f.t - 0.5) / 4.2),
      e = k * k * (3 - 2 * k),
      s = Math.max(0.02, e);
    wt.g.scale.set(Math.max(0.05, e ** 0.75), s, Math.max(0.05, e ** 0.75));
    wt.sl.visible = false;
    const q = sstep(0, 0.6, f.t),
      c = Math.cos(t * 0.9) * 1.4 * (P.mt ? 0 : 1);
    p.set(lerp(f.a.x, wt.x, q), Math.max(lerp(f.a.y, wt.y, q), wt.y + WT * s + 0.1), lerp(f.a.z, wt.z + c * 0, q));
    Cam.at.x += (Math.random() - 0.5) * 0.28 * (1 - k);
    Cam.at.y += (Math.random() - 0.5) * 0.28 * (1 - k);
    if ((f.pf = (f.pf || 0) - dt) < 0) {
      f.pf = 0.11;
      for (let i = 0; i < 4; i++) {
        const a = Math.random() * TAU,
          r = 4 + e * 9;
        puff(dnV(wt.x + Math.cos(a) * r, wt.y + 0.6, wt.z + Math.sin(a) * r), 9, ['#a8794a', '#8a6040', '#c8e08a'], {
          s: 5,
          vy: 6,
          g: 10,
          sz: 0.5,
        });
      }
      puff(dnV(p.x, p.y + 1, p.z), 5, ELS[wt.se || 0][2], { s: 6, vy: 2, g: 2, l: 1.6, sz: 0.4 });
      Snd.note(46 + e * 50, 0, 0.3, 0.16, 'triangle', 40);
      if (Math.random() < 0.6) Snd.note([262, 330, 392, 523, 659, 784, 1047][Math.min(6, (k * 7) | 0)], 0, 0.5, 0.07, 'sine');
    }
    if (k < 1) return;
    wt.g.scale.set(1, 1, 1);
    wt.sl.visible = true;
    p.y = wt.y + WT + 0.1;
    wtOffF();
    P.ground = true;
    puff(dnV(p.x, p.y + 2, p.z), 120, [...ELS[wt.se][2], '#ffe27a', '#fff'], { s: 13, vy: 7, g: 3, l: 2.4, sz: 0.5 });
    Snd.play('win');
    toast(f.nw ? '世界樹が、雲まで とどいた！ 日ごとに 育って、住人や 鳥が あつまってくるよ' : '世界樹が ひっこしてきた！');
    dnSay('島が ぜんぶ 見える！');
    return;
  }
  if (f.k == 'fly') {
    const k = clamp(f.t / f.T),
      e = k * k * (3 - 2 * k);
    f.c.getPoint(e, p);
    P.yaw += dt * 5 * (1 - k);
    if (Math.random() < dt * 40) puff(dnV(p.x, p.y + 0.6, p.z), 3, ELS[wt.se || 0][2], { s: 2.2, vy: 1, g: 1, l: 1.3, sz: 0.34 });
    if (k >= 1) {
      const g = f.end;
      wtOffF();
      g?.();
    }
    return;
  }
  if (f.k == 'slide') {
    f.v = Math.min(34, f.v + dt * 9);
    f.u += (f.v * dt) / wt.sL;
    if (In.jump > 0 && f.u > 0.05) {
      const q = wt.sc.getTangentAt(Math.min(1, f.u));
      In.jump = 0;
      Snd.play('jump');
      return wtOffF(q.x * f.v * 0.7, 12, q.z * f.v * 0.7, 0.5);
    }
    const u = Math.min(1, f.u),
      q = wt.sc.getTangentAt(u);
    wt.sc.getPointAt(u, p);
    p.y += 0.1;
    P.yaw = Math.atan2(q.x, q.z);
    hero.g.rotation.x = -0.3;
    Cam.yaw += Math.atan2(Math.sin(P.yaw + Math.PI - Cam.yaw), Math.cos(P.yaw + Math.PI - Cam.yaw)) * Math.min(1, dt * 3);
    if (Math.random() < dt * 30)
      puff(dnV(p.x, p.y + 0.3, p.z), 3, ['#c8f09a', '#fff', ...ELS[wt.se || 0][2]], { s: 2.5, vy: 2, l: 0.9 });
    if (u >= 1) {
      Snd.play('win');
      toast('とうちゃーく！');
      P.dance = 1.6;
      wtOffF(q.x * 13, 7, q.z * 13, 0.35);
    }
    return;
  }
  // ブランコ: だんだん 大きくゆれて、さいごに とび出す
  const A = lerp(0.2, 1.12, clamp(f.t / 7.5)),
    w = f.t * 1.55,
    a = Math.sin(w) * A,
    sa = WB[1];
  wt.sw.rotation.x = -a;
  const r = 31.6 + Math.sin(a) * 6,
    y = WD + 7 - Math.cos(a) * 6,
    q = wtAt(r, sa, y);
  p.copy(q);
  p.y += 0.08;
  P.yaw = wt.a + sa;
  hero.g.rotation.x = -a * 0.7;
  if (Math.abs(Math.cos(w)) < 0.05 && !f.sn) (f.sn = 1), Snd.note(330 + A * 200, 0, 0.3, 0.06, 'sine', 500);
  if (Math.abs(Math.cos(w)) > 0.3) f.sn = 0;
  if ((f.t > 9.2 && a > 0.75 && Math.cos(w) > 0) || (In.jump > 0 && f.t > 0.8)) {
    In.jump = 0;
    const d = wt.a + sa;
    wt.sw.rotation.x = 0;
    Snd.play('dbl');
    dnSay('いっけーーっ！');
    wtOffF(Math.sin(d) * 24, 17, Math.cos(d) * 24, 1.1);
  }
}
// ボタン・Cキー: なければ 生やす、近くなら てっぺんへ
function wtCall() {
  const p = P.pos;
  if (wtF) return;
  if (P.room || dimOf(p.x)) return toast('世界樹は、島の 大地にしか 生えないみたい');
  if (wt && hyp(p.x - wt.x, p.z - wt.z) < 42) {
    if (wtH() > WT - 3) return dnSay('ここが てっぺん！');
    return wtTop();
  }
  if (!P.ground || P.swim) return toast('地面に おりて、土の あるところで');
  const q = wtSpot();
  if (!q) return toast('ここは せまいみたい。町や 水べから はなれた、ひろい所で ためそう');
  const nw = !S.den.wt,
    [x, z] = q;
  let a = 0,
    b = -99;
  for (let i = 0; i < 24; i++) {
    const h = height(x + Math.sin(i * 0.2618) * 13, z + Math.cos(i * 0.2618) * 13);
    if (h > b) (b = h), (a = i * 0.2618);
  }
  S.den.wt = {
    x: +x.toFixed(1),
    z: +z.toFixed(1),
    a: +a.toFixed(3),
    n: S.den.wt?.n || 1,
    d: S.den.wt?.d ?? townDay(),
    h: S.den.wt?.h || 0,
  };
  wtBuild(S.den.wt);
  if (P.mt?.ss != null) sePaint(x, z, 46, P.mt.ss), wtTint(1);
  wt.g.scale.setScalar(0.03);
  wtF = { k: 'grow', t: 0, a: p.clone(), nw };
  toast('ごごごごご……！ 大地が ゆれている！');
  save(1);
}
function wtStep(dt, t) {
  seStep(dt);
  if (P.mt?.k != 'x_elm') iceStep(false, dt);
  const w = S.den.wt;
  if (!w) return wt && wtGone();
  if (!wt || wt.w !== w) {
    if (!sectors.length) return;
    wtBuild(w);
  }
  // 日ごとに 育つ
  if (w.d != townDay() && !wtF) {
    w.d = townDay();
    if ((w.n = Math.min(99, (w.n || 1) + 1)) <= 5)
      toast(
        `世界樹が 育った！ ${['', '', '鳥の巣が できたよ', '花の ベッドが さいたよ', 'おちゃの テーブルが できたよ', 'てっぺんに 大きな 花が さいたよ'][w.n]}`,
      );
    wtLv();
    save();
  }
  if (wtF) wtFStep(dt, t), wtF && (wtF.lp ||= dnV(0, 0, 0)).copy(P.pos);
  if (!wt) return;
  const d = hyp(P.pos.x - wt.x, P.pos.z - wt.z);
  wt.g.visible = !P.room && !dimOf(P.pos.x);
  wt.sl.visible = wt.g.visible && wtF?.k != 'grow';
  if (!wt.g.visible) return;
  if ((wt.t -= dt) < 0) (wt.t = 0.4), (wt.i = 1);
  wtTint(1 - Math.exp(-dt * 1.5));
  // 中に いるときは、外の かわを けして 見えるように
  const inn = (wt.inn = d < WRI + 0.9 && wtH() < 7 && wtH() > -1 && wtF?.k != 'grow');
  for (const m of wt.o) m.visible = !inn;
  wt.lf.visible = wt.lv.visible = !inn;
  if (d > 260) return;
  wt.bd.forEach((m, i) => {
    const a = t * (0.28 + i * 0.05) + i * 1.7,
      r = 13 + i * 3.5;
    m.position.set(Math.sin(a) * r, WT - 3 + i * 1.8 + Math.sin(t * 0.8 + i) * 1.6, Math.cos(a) * r);
    m.rotation.set(0, a + Math.PI / 2, Math.sin(t * 9 + i) * 0.16 - 0.2);
  });
  wt.gu.forEach(
    (m, i) => (m.g.position.y = WD + Math.abs(Math.sin(t * 2.2 + i)) * 0.14 * (Math.sin(t * 0.5 + i * 2) > 0 ? 1 : 0)),
  );
  if (wtF?.k != 'swing') wt.sw.rotation.x = Math.sin(t * 1.1) * 0.1;
  if (d < 70 && Math.random() < dt * 5) {
    const a = Math.random() * TAU,
      q = wtAt(8 + Math.random() * 20, a, 30 + Math.random() * 12);
    puff(q, 2, ELS[wt.se || 0][2], { s: 2, vy: 0.3, g: 1.4, l: 3.4, sz: 0.36 });
  }
}
const WTSAY = [
  '「わあ、雲に さわれそう！ ここまで のぼってきたの？ すごいね」',
  '「この木、きのうより 大きくなってない？ 毎日 見にきちゃうな」',
  '「ブランコは もう のった？ さいごに ぴょーんって とべるんだよ」',
  '「ここで おべんとうを たべると、いつもの 3ばい おいしいの」',
  '「すべり台、とちゅうで ジャンプすると、とんでいけるんだって」',
];
// 近くで できること
function wtNear(c) {
  if (!wt || wtF || P.room) return;
  const h = wtH(),
    D = (r, a, y) => P.pos.distanceTo(wtAt(r, a, y)),
    n = wtLvN();
  if (h < -5) return;
  if (h < 7) {
    const d = D(0, 0, 0);
    if (d < 3.6) c(d * 0.3, 'つぼみに のって、えだの 広場へ', () => wtFly(wtAt(9, WB[0] + 0.3, WD + 0.3), 2.8, 'ふわーっ！'));
    return;
  }
  if (h > WT - 3) {
    const s = wt.sc.getPointAt(0);
    c(Math.min(1.6, P.pos.distanceTo(s) * 0.35), '葉っぱの すべり台で おりる', () => wtRide('slide'));
    return;
  }
  if (Math.abs(h - WD) > 2.5) return;
  const q = (r, a, R) => {
    const d = D(r, a, WD);
    return d < R ? d * 0.35 : 9;
  };
  c(q(5.6, WB[1], 2.6), '花びらに のって、てっぺんへ', wtTop);
  c(q(29, WB[1], 3.6), 'ブランコに のる', () => wtRide('swing'));
  if (n > 1)
    c(q(27, WB[2], 4.2), S.den.wt.h == townDay() ? '巣の たまごを ながめる' : '季節の みのりを もらう', () => {
      if (S.den.wt.h == townDay()) return toast('すやすや……。みのりは、あした また なるよ');
      S.den.wt.h = townDay();
      const k = [['ichigo'], ['tomato', 'suika'], ['budou', 'kabocha'], ['ninjin']][wt.se].filter((e) => CROPS[e])[0] || 'ninjin';
      S.bag[k] = Math.min(99, have(k) + 6);
      S.pearls += 20 + n * 6;
      puff(dnV(P.pos.x, P.pos.y + 1.5, P.pos.z), 50, ['#ffe27a', '#fff', ...ELS[wt.se][2]], { s: 4, vy: 5 });
      Snd.play('win');
      toast(`${CROPS[k][0]} 6こと、しんじゅ ${20 + n * 6}こを もらった！`);
      hud();
      save(1);
    });
  if (n > 2)
    c(q(27, WB[0], 3.8), U.night.value > 0.5 ? '花の ベッドで 朝まで ねむる' : '花の ベッドで 夜まで ねむる', () => {
      S.time = U.night.value > 0.5 ? 0.06 : 0.62;
      Snd.play('bell');
      toast('すやすや……。花の いい においが する');
    });
  for (const m of wt.gu) {
    const p = m.g.getWorldPosition(dnV(0, 0, 0)),
      d = P.pos.distanceTo(p);
    if (d < 2.6) c(d * 0.3, m.nm + 'と 話す', () => say(m.nm, [WTSAY[(Math.random() * WTSAY.length) | 0]], null));
  }
}
