'use strict';
// ゆめひつじ ユメルと 子ひつじの 形。島でも 夢の中でも 同じものを 使う（はじめて いるときに 1回だけ 作る）
let moko_ = null;
const Moko = () => (moko_ ||= mokoKit());
function mokoKit() {
  const TAU = Math.PI * 2,
    clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    lerp = (a, b, t) => a + (b - a) * t,
    range = (n) => [...Array(n).keys()],
    hyp = Math.hypot,
    V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const mat = new T.MeshLambertMaterial({ vertexColors: true });
  // ---- 形 ---- 色つきの部品を 1つに まとめる
  const part = (g, c, p = [0, 0, 0], o = {}) => {
    g = g.index ? g.toNonIndexed() : g;
    if (o.s) g.scale(...[].concat(o.s, o.s, o.s).slice(0, 3));
    if (o.r) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...o.r)));
    g.translate(...p);
    const n = g.attributes.position.count,
      a = new T.Color(c),
      b = new T.Color(o.t || c),
      col = new Float32Array(n * 3),
      y = g.attributes.position;
    g.computeBoundingBox();
    const y0 = g.boundingBox.min.y,
      h = g.boundingBox.max.y - y0 || 1,
      q = new T.Color();
    for (let i = 0; i < n; i++) q.copy(a).lerp(b, (y.getY(i) - y0) / h), col.set([q.r, q.g, q.b], i * 3);
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    return g;
  };
  const merge = (L) => {
    const g = new T.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) {
      const a = new Float32Array(L.reduce((s, e) => s + e.attributes[k].array.length, 0));
      let i = 0;
      for (const e of L) a.set(e.attributes[k].array, i), (i += e.attributes[k].array.length);
      g.setAttribute(k, new T.BufferAttribute(a, 3));
    }
    return g;
  };
  let QS = 1;
  const qn = (n, m) => Math.max(Math.min(n, m), Math.round(n * QS));
  const S = (r = 1, a = 12, b = 9) => new T.SphereGeometry(r, qn(a, 5), qn(b, 4)),
    B = (x, y, z) => new T.BoxGeometry(x, y, z),
    C = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, qn(n, 5)),
    K = (r, h, n = 10) => new T.ConeGeometry(r, h, qn(n, 5)),
    D = (r, t, a = 8, b = 16, c = TAU) => new T.TorusGeometry(r, t, qn(a, 3), qn(b, 7), c);
  const LR = (f) => [-1, 1].flatMap(f);
  // 顔（目と ほっぺ）。ねむっている顔は 線の目
  const face = (y, z, w, k = 1, sleep = 1) =>
    LR((s) => [
      sleep
        ? part(D(0.055 * k, 0.014 * k, 5, 8, Math.PI), '#4a2a3a', [s * w, y, z], { r: [0, 0, Math.PI] })
        : part(S(0.05 * k, 8, 6), '#2a1d30', [s * w, y, z]),
      part(S(0.05 * k, 8, 6), '#ff9cb4', [s * w * 1.7, y - 0.09 * k, z - 0.03 * k], { s: [1, 0.6, 0.5] }),
    ]);
  // ==== ゆめひつじ ユメル ====
  // 雲のような わたげ: つなぎ目のない 1つの 面を、ゆるく ふくらませる（丸を ならべない）
  const cloud = (o) => {
    const { n = 9, R = 1, amp = 0.13, w = 2.6, seg = 40, s = [1, 1, 1], p = [0, 0, 0], c = PAS, sd = 0 } = o,
      g = new T.SphereGeometry(1, seg, Math.round(seg * 0.7)).toNonIndexed(),
      P = g.attributes.position,
      N = g.attributes.normal,
      K = new Float32Array(P.count * 3),
      C_ = c.map((q) => new T.Color(q)),
      a = V(),
      b = V(),
      d = V(),
      u = V(),
      v = V(),
      k = new T.Color();
    const L = range(n).map((i) => {
      const y = 1 - ((i + 0.5) / n) * 2,
        r = Math.sqrt(1 - y * y),
        q = i * 2.39996 + sd;
      return V(Math.cos(q) * r, y, Math.sin(q) * r);
    });
    // 大きな まるみ どうしを、やわらかい 谷で つなぐ
    const th = 2.15 / Math.sqrt(n),
      kk = 9,
      f = (e, t) => {
        let m = 0;
        for (const l of L) {
          const q = Math.acos(clamp(e.dot(l), -1, 1)) / th;
          m += Math.exp(kk * (Math.sqrt(Math.max(0, 1.35 - q * q)) - 1.16));
        }
        return t
          .copy(e)
          .multiplyScalar(R * (1 + amp * 2.1 * (Math.log(m + 1e-4) / kk + 0.12)))
          .multiply(d.set(...s));
      };
    for (let i = 0; i < P.count; i++) {
      a.fromBufferAttribute(P, i).normalize();
      u.set(-a.z, 0, a.x);
      if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
      u.normalize();
      v.crossVectors(a, u);
      const o_ = f(a, V()),
        h = 0.02,
        x = f(b.copy(a).addScaledVector(u, h).normalize(), V()).sub(o_),
        y = f(b.copy(a).addScaledVector(v, h).normalize(), V()).sub(o_),
        nn = x.cross(y).normalize();
      if (nn.dot(a) < 0) nn.negate();
      // いろは 大きく ゆったり うつりかわる
      const t = (Math.sin(a.x * 1.9 + a.y * 1.4 + sd) + Math.cos(a.z * 1.7 - a.y * 1.1)) * 0.25 + 0.5,
        z = clamp(t, 0, 0.999) * (C_.length - 1);
      k.copy(C_[z | 0]).lerp(C_[(z | 0) + 1] || C_[z | 0], z % 1);
      P.setXYZ(i, o_.x + p[0], o_.y + p[1], o_.z + p[2]);
      N.setXYZ(i, nn.x, nn.y, nn.z);
      K.set([k.r, k.g, k.b], i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(K, 3));
    g.userData = { f: (e) => f(e, V()).add(V(...p)), L };
    return g;
  };
  // ふちが ふわっと 明るい 毛の 質感
  const matF = new T.MeshLambertMaterial({ vertexColors: true });
  matF.onBeforeCompile = (h) => {
    h.fragmentShader = h.fragmentShader
      .replace(
        '#include <opaque_fragment>',
        'float rm=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));outgoingLight=mix(outgoingLight,vec3(1.,.94,.98),smoothstep(.35,1.,rm)*.55);outgoingLight+=diffuseColor.rgb*.1;\n#include <opaque_fragment>',
      )
      .replace('varying vec3 vViewPosition;', 'varying vec3 vViewPosition;varying vec3 vNormal;');
  };
  const PAS = ['#d9c4fb', '#fbd3e6', '#fff1e6', '#cfdcfd', '#ddcbfb'];
  // g の 面に そって うずまきを かく。n: 向き、r: 大きさ
  const swirl = (g, n, r, c) => {
    const q = new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n),
      P = range(16).map((i) => {
        const a = i * 0.62,
          k = r * (1 - i * 0.06),
          e = V(Math.cos(a) * k, Math.sin(a) * k, 1)
            .applyQuaternion(q)
            .normalize(),
          o = g.userData.f(e);
        return o.addScaledVector(e, r * 0.03);
      });
    return [part(new T.TubeGeometry(new T.CatmullRomCurve3(P), 34, r * 0.085, 6), c)];
  };
  const PAS2 = ['#c4ecdf', '#fff3d0', '#d2f0f6', '#ffe0d0', '#cfeedd'];
  // 毛玉（半径 1）。k: 0 は ユメル、1 は ミント色
  const woolOf = (k) => {
    const g = cloud({ n: 13, R: 1, amp: 0.15, seg: 56, c: k ? PAS2 : PAS }),
      l = g.userData.L;
    return new T.Mesh(merge([g, ...[1, 4, 6, 8, 11].flatMap((i) => swirl(g, l[i], 0.23, '#c3adf0'))]), matF);
  };
  // 顔・つの・耳・前がみ
  const headOf = (k) => {
    const ears = [],
      me = new T.Group();
    let eyeO, eyeC;
    {
      const M = (L) => {
        const m = new T.Mesh(merge(L.flat(4)), mat);
        m.castShadow = true;
        return m;
      };
      // つの: なめらかに 巻いて、さきが 細くなる
      const horn = (s) => {
        const P = range(22).map((i) => {
            const a = -0.9 + i * 0.27,
              R = 0.29 * (1 - i * 0.026);
            return V(s * (0.6 + i * 0.011), 0.5 + Math.cos(a) * R, 0.14 + Math.sin(a) * R);
          }),
          cu = new T.CatmullRomCurve3(P),
          g = new T.TubeGeometry(cu, 44, 1, 12).toNonIndexed(),
          p = g.attributes.position,
          uv = g.attributes.uv,
          q = V(),
          w = V();
        for (let i = 0; i < p.count; i++) {
          const t = clamp(uv.getX(i));
          cu.getPointAt(t, q);
          w.fromBufferAttribute(p, i)
            .sub(q)
            .multiplyScalar(0.125 * (1 - t * 0.82))
            .add(q);
          p.setXYZ(i, w.x, w.y, w.z);
        }
        const e = cu.getPointAt(1),
          b = cu.getPointAt(0);
        return [
          part(g, '#f3bd4c', [0, 0, 0], { t: '#ffeeb0' }),
          part(S(0.024, 7, 5), '#ffd877', [e.x, e.y, e.z]),
          part(S(0.125, 12, 9), '#f6c65c', [b.x, b.y, b.z]),
        ];
      };
      me.add(
        M([
          // 頭の うしろと 上を おおう わたげ
          // かお
          part(S(0.5, 22, 16), '#ffe2cf', [0, 0.36, 0.44], { s: [1.02, 0.92, 0.84], t: '#fff4ea' }),
          part(S(0.24, 16, 11), '#fff6ee', [0, 0.2, 0.76], { s: [1.18, 0.78, 0.72] }),
          part(S(0.062, 10, 8), '#f08aa4', [0, 0.275, 0.93], { s: [1.35, 0.8, 0.6] }),
          ...LR((s) => part(D(0.055, 0.0135, 5, 9, Math.PI), '#6a3a56', [s * 0.054, 0.185, 0.925], { r: [0, 0, Math.PI] })),
          ...LR((s) => part(S(0.1, 10, 7), '#ffb0c2', [s * 0.345, 0.23, 0.73], { s: [1.05, 0.62, 0.42], r: [0, s * 0.5, 0] })),
          horn(-1),
          horn(1),
        ]),
      );
      {
        const g = cloud({
            n: 9,
            R: 0.6,
            amp: 0.16,
            seg: 40,
            p: [0, 0.42, -0.06],
            s: [1.06, 1, 0.94],
            sd: 0.9,
            c: k ? PAS2 : PAS,
          }),
          m = new T.Mesh(
            merge(
              [
                g,
                ...swirl(g, V(0, 0.12, -1).normalize(), 0.27, '#c3adf0'),
                // まえがみ（大きな ふくらみ 3つ）
                part(S(0.25, 20, 14), '#e2cdfb', [0, 0.83, 0.36], { s: [1.1, 0.82, 0.9], t: '#fbeffc' }),
                ...LR((s) => part(S(0.22, 20, 14), '#f7cfe4', [s * 0.27, 0.74, 0.33], { s: [1, 0.92, 0.95], t: '#fdeef6' })),
              ].flat(3),
            ),
            matF,
          );
        m.castShadow = true;
        me.add(m);
      }
      // ひたいの 三日月
      {
        const s = new T.Shape();
        s.absarc(0, 0, 0.13, 0.75, TAU - 0.75, false);
        s.absarc(0.07, 0, 0.09, TAU - 1.3, 1.3, true);
        me.add(
          M([
            part(
              new T.ExtrudeGeometry(s, {
                depth: 0.035,
                bevelSize: 0.012,
                bevelThickness: 0.012,
                bevelSegments: 2,
                curveSegments: 16,
              }),
              '#ffc02a',
              [0.02, 0.83, 0.615],
              { r: [-0.25, 0, 0.5], t: '#fff0a0' },
            ),
          ]),
        );
      }
      // 目: ころがる時は ぱっちり、とまると うとうと
      eyeO = M(
        LR((s) => [
          part(S(0.092, 14, 11), '#3a2550', [s * 0.215, 0.41, 0.815], {
            s: [0.86, 1.16, 0.5],
            r: [0, s * 0.28, 0],
            t: '#5a3a8a',
          }),
          part(S(0.033, 8, 6), '#ffffff', [s * 0.215 + 0.028, 0.455, 0.862]),
          part(S(0.017, 7, 5), '#ffd8f0', [s * 0.215 - 0.024, 0.37, 0.862]),
          part(new T.CapsuleGeometry(0.01, 0.05, 3, 5), '#3a2550', [s * 0.31, 0.485, 0.78], { r: [0, 0, -s * 1.0] }),
        ]),
      );
      eyeC = M(
        LR((s) => [
          part(D(0.085, 0.0165, 6, 12, Math.PI), '#4a2f62', [s * 0.215, 0.43, 0.835], { r: [0, s * 0.28, Math.PI] }),
          ...[-0.8, 0, 0.8].map((a) =>
            part(
              new T.CapsuleGeometry(0.0095, 0.035, 3, 5),
              '#4a2f62',
              [s * 0.215 + Math.sin(a) * 0.105, 0.43 - Math.cos(a) * 0.105, 0.85],
              { r: [0, 0, a] },
            ),
          ),
        ]),
      );
      eyeO.castShadow = eyeC.castShadow = false;
      me.add(eyeO, eyeC);
      for (const s of [-1, 1]) {
        const e = M([
          part(S(0.25, 14, 10), '#fbe3d6', [s * 0.2, -0.04, 0], { s: [1.25, 0.58, 0.42], t: '#ffffff' }),
          part(S(0.17, 12, 8), '#ffb8c8', [s * 0.22, -0.055, 0.062], { s: [1.15, 0.5, 0.35] }),
        ]);
        e.position.set(s * 0.47, 0.3, 0.36);
        ears.push(e);
        me.add(e);
      }
    }
    return { me, ears, eyeO, eyeC };
  };
  // 子ひつじ（ピンク・うすむらさき・水色）
  const lambGs = [
    ['#fbd0e2', '#fff2f7'],
    ['#dccdfb', '#f8f2ff'],
    ['#cfe0fd', '#f4faff'],
  ].map(([c, c2]) =>
    merge(
      [
        cloud({ n: 10, R: 0.48, amp: 0.17, seg: 28, p: [0, 0.54, -0.06], s: [0.98, 0.9, 1.14], c: [c, c2, c] }),
        part(S(0.12, 12, 9), c, [0, 0.62, -0.63], { t: c2 }),
        part(S(0.25, 14, 10), '#ffe6d4', [0, 0.72, 0.44], { s: [1, 0.94, 0.9], t: '#fff6ee' }),
        part(S(0.19, 14, 10), c, [0, 0.93, 0.37], { s: [1.15, 0.72, 0.95], t: c2 }),
        part(S(0.032, 7, 5), '#f08aa4', [0, 0.685, 0.665], { s: [1.3, 0.8, 0.6] }),
        ...LR((s) => [
          part(D(0.038, 0.0095, 5, 8, Math.PI), '#4a2f62', [s * 0.1, 0.755, 0.645], { r: [0, 0, Math.PI] }),
          part(S(0.042, 7, 5), '#ffb0c2', [s * 0.165, 0.68, 0.61], { s: [1, 0.6, 0.4] }),
          part(S(0.12, 9, 7), '#fbe3d6', [s * 0.29, 0.74, 0.38], { s: [1.15, 0.5, 0.45], r: [0, 0, -s * 0.45], t: '#ffd0dc' }),
        ]),
        ...LR((s) =>
          [0.2, -0.3].map((z) =>
            part(new T.CapsuleGeometry(0.066, 0.14, 4, 8), '#7a5f96', [s * 0.18, 0.13, z], { t: '#b79fd4' }),
          ),
        ),
      ].flat(3),
    ),
  );
  return {
    TAU,
    clamp,
    lerp,
    range,
    hyp,
    V,
    part,
    merge,
    S,
    B,
    C,
    K,
    D,
    LR,
    face,
    mat,
    matF,
    setQ: (v) => (QS = v),
    woolOf,
    headOf,
    lambGs,
    cloud,
    PAS,
  };
}
