'use strict';
// 夜になると光る あかりの家具: ひかりの にじみと、床・かべを てらす あかり
const akL = new Map();
const isLamp = (k) => {
  const F = FURN[k];
  if (!F) return false;
  if (!akL.has(k))
    akL.set(
      k,
      F.cat == 'lamp' ||
        (/ランプ|ライト|ランタン|だんろ|キャンドル|シャンデリア|ネオン/.test(F[0]) && !F.mine && !/アップライト/.test(F[0])),
    );
  return akL.get(k);
};
const akC = new Map();
// 家具の いちばん明るいところの まんなかと 色 { p, c, s: 大きさ }
function akSpot(k, v = 0) {
  const id = k + ':' + v;
  if (akC.has(id)) return akC.get(id);
  const g = furnGeo(k, v),
    a = g.attributes.position,
    c = g.attributes.color,
    p = V3(),
    q = new T.Color(0, 0, 0),
    lo = V3(99, 99, 99),
    hi = V3(-99, -99, -99);
  let n = 0;
  const run = (ok) => {
    for (let i = 0; i < a.count; i++) {
      if (!ok(i)) continue;
      const u = V3(a.getX(i), a.getY(i), a.getZ(i));
      p.add(u), lo.min(u), hi.max(u);
      (q.r += c.getX(i)), (q.g += c.getY(i)), (q.b += c.getZ(i));
      n++;
    }
  };
  run((i) => Math.max(c.getX(i), c.getY(i), c.getZ(i)) > 1.05);
  if (!n) {
    if (!g.boundingBox) g.computeBoundingBox();
    const y = lerp(g.boundingBox.min.y, g.boundingBox.max.y, 0.6);
    run((i) => a.getY(i) > y);
  }
  p.multiplyScalar(1 / n);
  const m = Math.max(q.r, q.g, q.b) || 1;
  q.multiplyScalar(1 / m).lerp(new T.Color('#ffc878'), 0.35);
  const o = { p, c: q, s: clamp(hi.sub(lo).length() * 0.5, 0.2, 1.6), fire: /だんろ|キャンドル|マグマ/.test(FURN[k][0]) ? 1 : 0 };
  akC.set(id, o);
  return o;
}
const akU = { g: { value: 0 }, t: U.time },
  akFli = 'float fl(float s,float t){return s<0.?1.:.88+.12*sin(t*9.+s)*sin(t*5.3+s*2.);}';
// にじみ: いつも カメラを むく 四角
const akHalo = new T.ShaderMaterial({
  uniforms: akU,
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  vertexShader: `attribute vec3 c;attribute vec3 q;varying vec2 u;varying vec3 k;uniform float t;${akFli}void main(){u=q.xy;k=c*fl(q.z,t);vec4 m=modelViewMatrix*vec4(position,1.);m.xy+=q.xy*uv.x;m.z+=uv.x*.35;gl_Position=projectionMatrix*m;}`,
  fragmentShader: `varying vec2 u;varying vec3 k;uniform float g;void main(){float a=max(0.,1.-length(u));gl_FragColor=vec4(k*a*a*g*.62,1.);}`,
});
// 床や かべの もようを、そのまま 明るくする
const akPool = new T.ShaderMaterial({
  uniforms: akU,
  transparent: true,
  depthWrite: false,
  blending: T.CustomBlending,
  blendSrc: T.DstColorFactor,
  blendDst: T.OneFactor,
  vertexShader: `attribute vec3 c;attribute vec3 q;varying vec2 u;varying vec3 k;uniform float t;${akFli}void main(){u=q.xy;k=c*fl(q.z,t);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 u;varying vec3 k;uniform float g;void main(){float a=max(0.,1.-dot(u,u));gl_FragColor=vec4(k*a*a*g*1.5,1.);}`,
});
// ひとつの部屋の あかりを まとめて つくる
function akBatch(n, room, side) {
  const h = S.homes[n],
    L = h.items.filter((f) => (f.i || 0) == room && (f.w || 0) == side && isLamp(f.k) && f !== tidy?.sel);
  if (!L.length) return [];
  const [w, d] = room ? roomDim(h, room) : [40, 40],
    A = [0, 1].map(() => ({ p: [], c: [], q: [], u: [] })),
    quad = (o, V, col, Q, s, z) => {
      for (const i of [0, 1, 2, 0, 2, 3])
        o.p.push(...V[i]), o.c.push(col.r, col.g, col.b), o.q.push(Q[i][0], Q[i][1], z), o.u.push(s, 0);
    };
  L.forEach((f, i) => {
    const s = akSpot(f.k, f.v),
      p = s.p.clone().applyAxisAngle(V3(0, 1, 0), f.r || 0),
      z = s.fire ? i * 1.7 : -1,
      R = clamp(1.7 + s.s * 2 + (f.y || 0) * 0.3 + p.y * 0.55, 2, 6.5);
    p.add(V3(f.x, f.y || 0, f.z));
    quad(
      A[0],
      range(4).map(() => [p.x, p.y, p.z]),
      s.c,
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ],
      0.45 + s.s * 1.5,
      z,
    );
    // 面ごとに、あかりから とどく まるを、部屋の中だけに 切りとる
    const plane = (dist, a0, b0, A0, A1, B0, B1, at, back) => {
      const r2 = R * R - dist * dist;
      if (r2 < 0.2) return;
      const r = Math.sqrt(r2),
        x0 = Math.max(A0, a0 - r),
        x1 = Math.min(A1, a0 + r),
        y0 = Math.max(B0, b0 - r),
        y1 = Math.min(B1, b0 + r),
        k = s.c.clone().multiplyScalar(clamp(1.15 - dist / R, 0.15, 1));
      if (x1 <= x0 || y1 <= y0) return;
      // 部屋の内がわだけに 見える むき
      const T_ = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ];
      if (back) T_.reverse();
      quad(
        A[1],
        T_.map(([a, b]) => at(a, b)),
        k,
        T_.map(([a, b]) => [(a - a0) / r, (b - b0) / r]),
        1,
        z,
      );
    };
    const [lo, hi] = room == 2 ? roomSpan(w, 2, p.x, 'table') : [-w, w];
    plane(Math.min(p.y, R * 0.7), p.x, p.z, lo, hi, -d, d, (a, b) => [a, room ? 0.075 : 0.12, b], 1);
    if (room && room != 5) {
      const y = 4.38;
      plane(p.z + d, p.x, p.y, lo, hi, 0, y, (a, b) => [a, b, 0.035 - d]);
      plane(d - p.z, p.x, p.y, lo, hi, 0, y, (a, b) => [a, b, d - 0.035], 1);
      plane(p.x + w, p.z, p.y, -d, d, 0, y, (a, b) => [0.035 - w, b, a], 1);
      plane(w - p.x, p.z, p.y, -d, d, 0, y, (a, b) => [w - 0.035, b, a]);
    }
  });
  return A.map((o, i) => {
    const g = new T.BufferGeometry();
    for (const [k, a, c] of [
      ['position', o.p, 3],
      ['c', o.c, 3],
      ['q', o.q, 3],
      ['uv', o.u, 2],
    ])
      g.setAttribute(k, new T.Float32BufferAttribute(a, c));
    const m = new T.Mesh(g, i ? akPool : akHalo);
    m.renderOrder = i ? 1 : 2;
    m.frustumCulled = false;
    m.position.set(HOMES[n].x, oy(n, room), HOMES[n].z);
    m.userData = { room: roomKey(n, room), side };
    return m;
  });
}
// 夜の部屋は、あかりの数だけ あたたかい 明るさに
function akLight(night) {
  akU.g.value = night;
  if (!P.room || night < 0.02) return;
  const n = S.homes[P.room - 1].items.reduce((a, f) => a + ((f.i || 0) == here() && isLamp(f.k) ? 1 : 0), 0),
    k = Math.min(1, n / 4) * night;
  if (!k) return;
  hemi.color.lerp(_c.set('#ffdca8'), 0.6 * k);
  hemi.groundColor.lerp(_c.set('#c89868'), 0.5 * k);
  hemi.intensity += 0.45 * k;
}
