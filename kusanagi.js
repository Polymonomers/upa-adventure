'use strict';
// ヤマタノオロチの「剣・くさなぎ」: 海を わって 底に 道を つくる。陸では、とんでいく 光の 斬撃
let swUp = 0;
let cutS = null; // われている 海 { a: はじまり, b: おわり, t, L, g, ... }
const SWR = 7.2, // 道の 半分の はば
  SWL = 34; // ひらいている 秒数
// 光の 剣を ふりおろす
function swBlade() {
  const g = new T.Group(),
    s = new T.Shape();
  s.moveTo(-0.42, 0);
  s.lineTo(-0.34, 8.2);
  s.quadraticCurveTo(-0.16, 9.4, 0, 10.2);
  s.quadraticCurveTo(0.16, 9.4, 0.34, 8.2);
  s.lineTo(0.42, 0);
  const b = new T.Mesh(
      new T.ExtrudeGeometry(s, {
        depth: 0.16,
        bevelEnabled: true,
        bevelSize: 0.1,
        bevelThickness: 0.1,
        bevelSegments: 2,
      }).translate(0, 0.9, -0.08),
      oroGlow('#cfe6ff', 0.95),
    ),
    h = new T.Mesh(
      merge([
        part(cyl(0.16, 0.2, 1.7, 16), { c: '#3f5fc0', t: '#8fb0ff', p: [0, -0.1, 0] }),
        part(box(1.9, 0.24, 0.36), { c: '#ffd34d', t: '#fff0b0', k: 1.2, p: [0, 0.8, 0] }),
        part(sph(0.27, 18, 12), { c: '#ffd34d', t: '#fff0b0', k: 1.2, p: [0, -1.05, 0] }),
      ]),
      M_('#ffffff', { v: 1, e: 0.4, ec: '#ffd34d' }),
    );
  g.add(b, h);
  g.rotation.order = 'YXZ';
  const yw = P.yaw;
  oroAdd(g, 0.95, (q, e) => {
    const k = clamp(e / 0.42),
      z = k * k * (3 - 2 * k);
    q.position.set(P.pos.x + Math.sin(yw) * 2.6, P.pos.y + 4.2 - z * 1.6, P.pos.z + Math.cos(yw) * 2.6);
    q.rotation.set(lerp(-0.7, 1.5, z), yw, 0);
    q.scale.setScalar(1.15 * clamp(e / 0.1) * clamp((0.95 - e) * 4) + 0.001);
  });
}
function oroSword() {
  const p = P.pos,
    dx = Math.sin(P.yaw),
    dz = Math.cos(P.yaw);
  swBlade();
  Snd.note(1900, 0, 0.5, 0.09, 'triangle', 500);
  Snd.note(2600, (Snd.x?.currentTime || 0) + 0.05, 0.7, 0.05, 'sine', 3400);
  // まえの 30mに 海が あれば、海を わる
  let v = -1;
  for (let d = 0; d < 32 && v < 0; d += 2) if (height(p.x + dx * d, p.z + dz * d) < -0.9) v = d;
  if (v >= 0 && dimOf(p.x) != 'maze') return swOpen(p.x + dx * (v - 4), p.z + dz * (v - 4), dx, dz);
  swSlash(dx, dz);
}
// 陸: 光の 斬撃が とんでいく。木や 岩は 素材に なって、しばらくすると もとに もどる
function swSlash(dx, dz) {
  const a = P.pos.clone(),
    yw = P.yaw,
    g = new T.Group();
  for (const [r, w, c, o] of [
    [4.4, 0.5, '#8fc0ff', 0.55],
    [4.4, 0.2, '#ffffff', 0.95],
  ]) {
    const m = new T.Mesh(new T.TorusGeometry(r, w, 8, 40, Math.PI * 0.86).rotateZ(Math.PI * 0.07), oroGlow(c, o));
    m.scale.z = 0.35;
    g.add(m);
  }
  g.rotation.order = 'YXZ';
  const L = dimOf(a.x)
    ? []
    : sectors
        .filter(
          (s) => YPROP[s.t] && Math.abs(s.x - a.x - dx * 35) < SEC * 0.5 + 45 && Math.abs(s.z - a.z - dz * 35) < SEC * 0.5 + 45,
        )
        .flatMap((s) => yProps(s))
        .map((q) => [q, (q.x - a.x) * dx + (q.z - a.z) * dz, Math.abs((q.x - a.x) * dz - (q.z - a.z) * dx)])
        .filter(([q, v, u]) => !q.hd && !q.wth && v > 1 && v < 72 && u < 4.2)
        .sort((x, y) => x[1] - y[1]);
  let n = 0;
  oroAdd(g, 1.5, (q, e) => {
    const d = Math.max(0, e - 0.34) * 64,
      x = a.x + dx * d,
      z = a.z + dz * d,
      y = Math.max(critY(x, z), -0.05);
    q.visible = e > 0.34;
    q.y = lerp(q.y ?? y, y, 0.25);
    q.position.set(x, q.y + 1.5, z);
    q.rotation.set(Math.PI / 2 - 0.25, yw, 0);
    q.scale.setScalar((0.5 + Math.min(1, d / 14) * 0.9) * clamp((1.5 - e) * 4) + 0.001);
    if (q.visible && Math.random() < 0.8) puff(dnV(x, q.y + 0.8, z), 3, ORO[6].p, { s: 4, vy: 2, g: 3, r: 2, sz: 0.3, l: 0.7 });
    while (L.length && L[0][1] < d) {
      const k = L.shift()[0];
      if (k.hd || n > 11) continue;
      n++;
      yHide(k, 1);
      k.hd = 1;
      clBack.push({ q: k, g: new T.Group(), st: 'back', t: 0 });
      const at = dnV(k.x, k.y + 1, k.z);
      puff(at, 34, [...dirtC(), '#cfe6ff', '#fff'], { s: 6, vy: 6, g: 9, sz: 0.36 });
      Snd.note(1200 + n * 90, 0, 0.16, 0.08, 'sawtooth', 300);
      if (S.make && n < 9) dropMat(at, 1.6, 1);
      else oroPearl(at, 1);
    }
  });
}
// ---- 海を わる ----
function swClose() {
  if (!cutS) return;
  scene.remove(cutS.g);
  cutS.g.traverse((o) => o.geometry?.dispose());
  cutS = null;
  SWC.r = 0;
  U.cutR.value = 0;
}
function swOpen(x, z, dx, dz) {
  swClose();
  // おわりは 100m先。とちゅうで 陸に 上がったら、そこまで
  let L = 16;
  for (let n = 0; L < 104; L += 3) if (height(x + dx * L, z + dz * L) > 0.4 && ++n > 3) break;
  const g = new T.Group(),
    N = 168,
    M = 9;
  cutS = { a: [x, z], d: [dx, dz], L, t: 0, T: SWL, g, N, M, I: [], r: 0, n: 0 };
  const q = new T.BufferGeometry();
  q.setAttribute('position', new T.BufferAttribute(new Float32Array(N * (M + 1) * 3), 3));
  q.setAttribute('nr', new T.BufferAttribute(new Float32Array(N * (M + 1) * 4), 4));
  const ix = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j,
        b = ((i + 1) % N) * (M + 1) + j;
      ix.push(a, b, a + 1, a + 1, b, b + 1);
    }
  q.setIndex(ix);
  cutS.w = new T.Mesh(
    q,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { uTime: U.time, night: U.night, hor: U.hor, fd: U.fogD },
      vertexShader: `attribute vec4 nr;uniform float uTime;varying vec3 w;varying float h;varying float s;
      void main(){h=nr.z;s=nr.w;vec3 p=position;float a=sin(s*.55+uTime*2.1)*.24+sin(s*1.3-uTime*3.3+p.y*.5)*.13;p.xz+=nr.xy*a*(.4+h);
      p.y+=step(.99,h)*(sin(s*.8+uTime*3.)*.14+sin(s*2.1-uTime*4.)*.08);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 w;varying float h;varying float s;uniform float uTime,night,fd;uniform vec3 hor;${GLSL_NOISE}
      void main(){float dp=-w.y;vec3 c=mix(vec3(.30,.86,.90),vec3(.03,.30,.56),1.-exp(-max(dp,0.)*.13));
      float st=pow(1.-abs(vn(vec2(s*.5,w.y*.16+uTime*1.5))*2.-1.),5.),ca=caus(vec2(s*.3,w.y*.3),uTime);c+=vec3(.5,.75,.8)*(st*.34+ca*.4)*exp(-max(dp,0.)*.05);
      float fo=smoothstep(.72,0.,dp+(vn(vec2(s*1.2,uTime*1.4))-.5)*.8);c=mix(c,vec3(1.),fo*.9);c*=1.-night*.62;
      float D=length(cameraPosition-w),fg=1.-exp(-fd*fd*D*D);gl_FragColor=vec4(mix(c,hor,fg),mix(.6+st*.2+fo*.3+min(dp*.012,.14),1.,fg));
      #include <colorspace_fragment>
      }`,
    }),
  );
  cutS.w.frustumCulled = false;
  cutS.w.renderOrder = 3;
  g.add(cutS.w);
  // 水の かべの むこうを 泳ぐ 魚
  const K_ = Object.keys(FISH).filter((k) => !isLeg(k) && !LUFISH[k] && /sea|lake/.test(FISH[k][1]) && FISH[k][6][1] < 130);
  cutS.f = range(3).map((i) => {
    const ge = merge(fishGeo(K_[(Math.random() * K_.length) | 0]));
    ge.computeBoundingSphere();
    const m = new T.InstancedMesh(ge, M_('#ffffff', { v: 1, e: 0.25, ec: '#bfeaff' }), 5);
    m.s = (0.75 + i * 0.25) / ge.boundingSphere.radius;
    m.frustumCulled = false;
    g.add(m);
    return m;
  });
  scene.add(g);
  // 底に おちている もの
  const at = (v, u) => [x + dx * v + dz * u, z + dz * v - dx * u],
    put = (m, v, u, k, r) => {
      const [X, Z] = at(v, u),
        h = height(X, Z);
      if (h > -1.5) return;
      m.position.set(X, h + 0.1, Z);
      m.rotation.y = Math.random() * TAU;
      m.scale.setScalar(0.001);
      m.castShadow = true;
      g.add(m);
      cutS.I.push({ m, v, k, r, s: r.s || 1 });
    };
  for (let v = 16, i = 0; v < L - 10; v += 5.5, i++) {
    const u = (Math.random() - 0.5) * 9;
    if (i % 3 == 2 && S.make) {
      const k = ['kai', 'sango', 'kai', 'garasu'][(Math.random() * 4) | 0],
        M_0 = MAT[k];
      put(new T.Mesh(merge(MFORM[M_0[8]](M_0[1], M_0[2])), propMat), v, u, 'mat', { k, s: 1.5 });
    } else put(new T.Mesh(EGG[0].clone(), EGG[1]), v, u, 'pearl', { s: 1.5 });
  }
  put(
    new T.Mesh(
      merge([
        part(box(1.5, 0.75, 1), { c: '#a8683a', t: '#d89a5c', p: [0, 0.38, 0] }),
        part(cyl(0.5, 0.5, 1.5, 20), { c: '#c98448', t: '#e8b078', p: [0, 0.78, 0], r: [0, 0, Math.PI / 2], s: [1, 1, 1] }),
        ...[-0.5, 0.5].map((q) => part(box(0.14, 1.1, 1.08), { c: '#ffd24a', p: [q, 0.58, 0] })),
        part(box(0.26, 0.34, 0.12), { c: '#ffe99a', k: 1.3, p: [0, 0.7, 0.52] }),
      ]),
      propMat,
    ),
    Math.max(20, L - 13),
    0,
    'box',
    { s: 1.15 },
  );
  toast('海が われた……！ 底に 道が できたよ。しばらくすると、もとに もどるよ');
  for (const [f, d] of [
    [60, 0.1],
    [48, 0.5],
    [75, 0.9],
  ])
    Snd.note(f, (Snd.x?.currentTime || 0) + d, 1.6, 0.2, 'triangle', 36);
}
// かべの 形を つくりなおす（ひらく・とじる あいだ）
function swShape(r, l) {
  const s = cutS,
    [dx, dz] = s.d,
    P_ = s.w.geometry.attributes.position,
    R_ = s.w.geometry.attributes.nr,
    st = Math.max(0.01, l - 2 * r),
    per = 2 * st + TAU * r,
    M = s.M;
  for (let i = 0; i < s.N; i++) {
    let q = (i / s.N) * per,
      v,
      u,
      nv,
      nu;
    if (q < st) (v = r + q), (u = r), (nv = 0), (nu = 1);
    else if (q < st + Math.PI * r) {
      const a = (q - st) / r;
      (nv = Math.sin(a)), (nu = Math.cos(a)), (v = r + st + nv * r), (u = nu * r);
    } else if (q < 2 * st + Math.PI * r) (v = r + st - (q - st - Math.PI * r)), (u = -r), (nv = 0), (nu = -1);
    else {
      const a = (q - 2 * st - Math.PI * r) / r;
      (nv = -Math.sin(a)), (nu = -Math.cos(a)), (v = r + nv * r), (u = nu * r);
    }
    const X = s.a[0] + dx * v + dz * u,
      Z = s.a[1] + dz * v - dx * u,
      h = height(X, Z),
      b = Math.min(0, h) - 0.25;
    for (let j = 0; j <= M; j++) {
      const k = j / M,
        o = i * (M + 1) + j;
      P_.setXYZ(o, X, h > 0.05 ? -0.4 : lerp(b, 0.1, k), Z);
      R_.setXYZW(o, dx * nv + dz * nu, dz * nv - dx * nu, k, q);
    }
  }
  P_.needsUpdate = R_.needsUpdate = true;
  Object.assign(SWC, { ax: s.a[0] + dx * r, az: s.a[1] + dz * r, bx: s.a[0] + dx * (r + st), bz: s.a[1] + dz * (r + st), r });
  U.cut.value.set(SWC.ax, SWC.az, SWC.bx, SWC.bz);
  U.cutR.value = r;
}
function swStep(dt, t) {
  // 海に のまれた のりもの: 水面まで ふわっと 上がる
  if (P.mt && !P.mt.deep && P.swim && P.pos.y < -0.5) P.vel.y = Math.max(P.vel.y, 13);
  // 道の 中で 海が もどったら、うぱたちも 水面へ
  if (swUp > 0) {
    swUp -= dt;
    for (const q of P2.on ? [P, P2] : [P]) if (q.swim && q.pos.y < -0.8) q.vel.y = Math.max(q.vel.y, 13);
  }
  const s = cutS;
  if (!s) return;
  s.t += dt;
  const p = P.pos,
    far = hyp(p.x - s.a[0] - (s.d[0] * s.L) / 2, p.z - s.a[1] - (s.d[1] * s.L) / 2) > s.L * 0.5 + 150;
  if (far || P.room || P.ride) return swClose();
  const k = sstep(0.4, 2.1, s.t),
    c = clamp((s.T - s.t) / 2.2),
    r = SWR * Math.min(sstep(0.35, 1.3, s.t), c * c * (3 - 2 * c)),
    l = Math.max(2 * r + 0.1, lerp(14, s.L, k));
  if (s.t > s.T) {
    const inn = swIn(p.x, p.z, 1);
    swClose();
    if (inn) swUp = 4;
    if (inn && p.y < -1) toast('ざっぱーん！ 海が もとに もどった');
    return;
  }
  if (r != s.r || l != s.l) (s.r = r), (s.l = l), swShape(Math.max(0.02, r), l);
  if (!s.wn && s.t > s.T - 6)
    (s.wn = 1), swIn(p.x, p.z) && toast('ゴゴゴ……。もうすぐ 海が もとに もどるよ！'), Snd.note(50, 0, 1.6, 0.18, 'triangle', 34);
  const mv = k < 1 || c < 1;
  if (Math.random() < dt * (mv ? 60 : 14)) {
    const v = Math.random() * l,
      u = (Math.random() < 0.5 ? -1 : 1) * r,
      X = s.a[0] + s.d[0] * v + s.d[1] * u,
      Z = s.a[1] + s.d[1] * v - s.d[0] * u;
    if (height(X, Z) < -0.5)
      puff(dnV(X, 0.3, Z), mv ? 7 : 3, ['#fff', '#d8f4ff', '#bdf3ff'], {
        s: mv ? 4 : 1.8,
        vy: mv ? 7 : 2.4,
        g: 9,
        sz: 0.4,
        l: 1,
      });
  }
  if (mv && s.t > 0.4) (Cam.at.x += (Math.random() - 0.5) * 0.12), (Cam.at.y += (Math.random() - 0.5) * 0.12);
  // 魚
  s.f.forEach((m, j) => {
    for (let i = 0; i < 5; i++) {
      const sd = i % 2 ? 1 : -1,
        w = (i * 0.21 + j * 0.37 + t * (0.016 + j * 0.006)) % 1,
        v = s.a && (sd > 0 ? w : 1 - w) * s.L,
        u = sd * (r + 0.9 + ((i + j) % 3) * 0.7),
        X = s.a[0] + s.d[0] * v + s.d[1] * u,
        Z = s.a[1] + s.d[1] * v - s.d[0] * u,
        h = height(X, Z),
        y = Math.min(-0.9, lerp(h + 1, -1.2, 0.25 + ((i * 3 + j) % 5) * 0.13 + Math.sin(t * 0.7 + i) * 0.06)),
        z = h < -2.4 ? m.s * Math.min(1, r / 5) : 0.0001;
      m.setMatrixAt(
        i,
        EM4.compose(
          dnV(X, y, Z),
          EQ.setFromEuler(EE.set(0, Math.atan2(s.d[0], s.d[1]) + (sd > 0 ? 0 : Math.PI) + Math.sin(t * 7 + i) * 0.12, 0)),
          dnV(z, z, z),
        ),
      );
    }
    m.instanceMatrix.needsUpdate = true;
  });
  // ひろう
  for (let i = s.I.length - 1; i >= 0; i--) {
    const e = s.I[i],
      on = e.v < l - 3;
    e.g = Math.min(1, (e.g || 0) + (on ? dt * 2.5 : 0));
    e.m.scale.setScalar(Math.max(0.001, e.s * e.g));
    if (e.k != 'box') e.m.rotation.y += dt * 1.4;
    if (e.k == 'box' || e.g < 1) continue;
    const q = P2.on && P2.pos.distanceTo(e.m.position) < 2.2;
    if (!q && p.distanceTo(e.m.position) > (P.mt ? 3.2 : 1.9)) continue;
    if (e.k == 'mat') addMat(e.r.k, 1), dnSay(MAT[e.r.k][0] + '！'), Snd.play('got');
    else getPearl(3 * (fxOn('pearl') ? 2 : 1)), Snd.play('pearl');
    puff(e.m.position, 12, ['#ffe27a', '#fff', '#bdf3ff'], { s: 2.4, vy: 3 });
    s.g.remove(e.m);
    e.m.geometry.dispose();
    s.I.splice(i, 1);
    hud();
  }
}
// 道の 中から、水の かべを つきぬけない
function swPush(p, x, z) {
  if (!SWC.r || p.y > -1 || !swIn(p.x, p.z) || swIn(x, z, -0.8)) return [x, z];
  const ux = SWC.bx - SWC.ax,
    uz = SWC.bz - SWC.az,
    k = clamp(((x - SWC.ax) * ux + (z - SWC.az) * uz) / (ux * ux + uz * uz || 1)),
    cx = SWC.ax + ux * k,
    cz = SWC.az + uz * k,
    d = hyp(x - cx, z - cz) || 1,
    R = Math.max(0.1, SWC.r - 0.8);
  return [cx + ((x - cx) / d) * R, cz + ((z - cz) / d) * R];
}
function swNear(c) {
  const e = cutS?.I.find((e) => e.k == 'box');
  if (!e || e.g < 1) return;
  const d = P.pos.distanceTo(e.m.position);
  if (d > 4.5) return;
  c(d * 0.3, 'たからばこを あける', () => {
    cutS.I.splice(cutS.I.indexOf(e), 1);
    cutS.g.remove(e.m);
    e.m.geometry.dispose();
    puff(e.m.position, 60, ['#ffe27a', '#fff', '#bdf3ff'], { s: 4, vy: 7 });
    for (let i = 0; i < 6; i++) oroPearl(e.m.position, 2);
    Snd.play('win');
    toast(`海の底の たからばこから、${ojGift()}！`);
    hud();
    save(1);
  });
}
