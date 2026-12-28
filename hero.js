// ウーパールーパー本体、着せ替えアイテム、仲間キャラクター
'use strict';
const matCache = {};
function M_(c, o = {}) {
  // ふち光つきのやわらかい素材
  const k = c + JSON.stringify(o);
  if (matCache[k]) return matCache[k];
  const m = new T.MeshStandardMaterial({
    color: C(c),
    roughness: o.r ?? 0.6,
    metalness: o.m ?? 0,
    side: o.d ? T.DoubleSide : T.FrontSide,
    transparent: !!o.a,
    opacity: o.a ?? 1,
    vertexColors: !!o.v,
  });
  if (o.e) {
    m.emissive = C(o.ec || c);
    m.emissiveIntensity = o.e;
  }
  return (matCache[k] = rim(m));
}
function rim(m) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      'outgoingLight+=diffuseColor.rgb*pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6)*.55;\n#include <opaque_fragment>',
    );
  };
  return m;
}
const SKINS = {
  pink: { n: 'リューシ・ピンク', b: '#ffd3d8', y: '#fff1ee', g: '#f2557f', d: '#ffb3c1' },
  gold: { n: 'ゴールデン', b: '#ffd66b', y: '#fff3cc', g: '#ff8f5a', d: '#ffc04a' },
  wild: { n: 'ワイルド', b: '#7f8f6a', y: '#cfd4a8', g: '#8c4a63', d: '#66774f' },
  blue: { n: 'みずうみブルー', b: '#9fd4ff', y: '#eef9ff', g: '#4a78f0', d: '#79bcf5' },
  mint: { n: 'ミントソーダ', b: '#a5efd0', y: '#f1fff8', g: '#1fae98', d: '#7fdcb8' },
  night: { n: 'ほしぞら', b: '#4a4f9c', y: '#a7a4e6', g: '#ff9ce0', d: '#373b80', glow: 1 },
  rainbow: { n: 'にじいろ', b: '#fff0fa', y: '#ffffff', g: '#ff7ab8', d: '#ffd6ee', rb: 1 },
};
const TORSO = [
  [0.0, 0.13],
  [0.2, 0.15],
  [0.31, 0.22],
  [0.355, 0.33],
  [0.35, 0.45],
  [0.3, 0.59],
  [0.23, 0.72],
  [0.12, 0.82],
  [0, 0.85],
];
const torsoR = (y) => {
  for (let i = 1; i < TORSO.length; i++)
    if (y <= TORSO[i][1]) {
      const [a, b] = TORSO[i - 1],
        [c, d] = TORSO[i];
      return lerp(a, c, (y - b) / (d - b));
    }
  return 0;
};
const lathe = (y0, y1, off, n = 12, f) =>
  new T.LatheGeometry(
    Array.from({ length: n + 1 }, (_, i) => {
      const y = lerp(y0, y1, i / n);
      return new T.Vector2(torsoR(y) + off + (f ? f(i / n) : 0), y);
    }),
    32,
  );
const EL = [0.64, 0.47, 0.5]; // 頭のだ円
const onHead = (x, y, k = 1) => [x, y, EL[2] * Math.sqrt(Math.max(0, 1 - (x / EL[0]) ** 2 - (y / EL[1]) ** 2)) * k];
const mesh = (g, m, p, r, s) => {
  const o = new T.Mesh(g, typeof m == 'string' ? M_(m) : m);
  if (p) o.position.set(...p);
  if (r) o.rotation.set(...r);
  if (s) Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
  o.castShadow = true;
  return o;
};
const curve = (pts, r, seg = 20) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V3(...p))), seg, r, 7);

// 体の部品を 材料ごとに 1つの形へ まとめる。動きは 骨（もとのグループ）に ついていくので、見た目は同じ
const packDepth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
function packBody(root, keep = [], own = []) {
  root.updateMatrixWorld(true);
  const bones = [],
    by = new Map(),
    old = [];
  root.traverse((o) => {
    if (!o.isMesh || keep.includes(o)) return;
    let i = bones.indexOf(o.parent);
    if (i < 0) i = bones.push(o.parent) - 1;
    if (!by.has(o.material)) by.set(o.material, []);
    by.get(o.material).push([o, i]);
    old.push(o);
  });
  const inv = new T.Matrix4(),
    m4 = new T.Matrix4(),
    sk = new T.Skeleton(
      bones,
      bones.map(() => new T.Matrix4()),
    );
  // 世界の はじ（x=18000）でも ふるえないように、体の中心からの位置で わたす
  sk.update = function () {
    inv.copy(root.matrixWorld).invert();
    bones.forEach((b, i) => {
      if (b.visible) m4.multiplyMatrices(inv, b.matrixWorld);
      else m4.makeScale(0, 0, 0);
      m4.toArray(this.boneMatrices, i * 16);
    });
    if (this.boneTexture) this.boneTexture.needsUpdate = true;
  };
  for (const [mat, L] of by) {
    const P = [],
      N = [],
      I = [],
      W = [];
    for (const [o, i] of L) {
      o.updateMatrix();
      const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrix),
        p = g.attributes.position,
        n = g.attributes.normal,
        flip = o.matrix.determinant() < 0;
      for (let k = 0; k < p.count; k++) {
        const j = flip ? k - (k % 3) + [0, 2, 1][k % 3] : k;
        P.push(p.getX(j), p.getY(j), p.getZ(j));
        N.push(n.getX(j), n.getY(j), n.getZ(j));
        I.push(i, 0, 0, 0);
        W.push(1, 0, 0, 0);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(I, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(W, 4));
    const s = new T.SkinnedMesh(g, own.includes(mat) ? mat : packMat(mat));
    s.bindMode = 'detached';
    s.bind(sk, new T.Matrix4());
    s.boundingSphere = new T.Sphere(new T.Vector3(0, 0.8, 0), 2.4);
    s.customDepthMaterial = packDepth;
    s.castShadow = true;
    root.add(s);
  }
  for (const o of old) o.removeFromParent();
}
const packMats = new Map(),
  packMat = (m) => {
    if (!packMats.has(m)) {
      const c = m.clone();
      c.onBeforeCompile = m.onBeforeCompile;
      c.customProgramCacheKey = m.customProgramCacheKey;
      packMats.set(m, c);
    }
    return packMats.get(m);
  };

class Axolotl {
  constructor() {
    this.g = new T.Group();
    this.tilt = new T.Group();
    this.tilt.position.y = 0.45;
    this.g.add(this.tilt);
    const b = (this.body = new T.Group());
    b.position.y = -0.45;
    this.tilt.add(b);
    this.mb = rim(new T.MeshStandardMaterial({ roughness: 0.5 }));
    this.my = rim(new T.MeshStandardMaterial({ roughness: 0.55 }));
    this.mg = rim(new T.MeshStandardMaterial({ roughness: 0.55, side: T.DoubleSide }));
    this.md = rim(new T.MeshStandardMaterial({ roughness: 0.55 }));
    b.add(
      mesh(
        new T.LatheGeometry(
          TORSO.map((p) => new T.Vector2(...p)),
          32,
        ),
        this.mb,
      ),
      mesh(sph(0.27, 24, 18), this.my, [0, 0.42, 0.115], 0, [0.93, 1.05, 1]),
    );
    const h = (this.head = new T.Group());
    h.position.y = 0.76;
    b.add(h);
    this.hc = new T.Group();
    this.hc.position.y = 0.3;
    h.add(this.hc);
    const hc = this.hc;
    hc.add(mesh(sph(1, 40, 28), this.mb, 0, 0, EL));
    this.eyes = [];
    for (const s of [-1, 1]) {
      const e = new T.Group(),
        p = onHead(0.37 * s, 0.03, 0.985);
      e.position.set(...p);
      e.rotation.y = s * 0.55;
      e.add(
        mesh(sph(0.088, 18, 14), M_('#2a1a2b', { r: 0.2 }), 0, 0, [1, 1.18, 0.55]),
        mesh(sph(0.031, 10, 8), M_('#ffffff', { e: 0.8 }), [0.026, 0.036, 0.043]),
        mesh(sph(0.015, 8, 6), M_('#ffffff', { e: 0.6 }), [-0.028, -0.034, 0.045]),
      );
      hc.add(e);
      this.eyes.push(e);
      hc.add(
        mesh(sph(0.085, 14, 10), M_('#ff8fa6', { a: 0.75 }), onHead(0.43 * s, -0.13, 0.97), [0, s * 0.75, 0], [1, 0.62, 0.3]),
      );
    }
    this.mouth = mesh(
      curve(
        [-0.13, -0.065, 0, 0.065, 0.13].map((x, i) => onHead(x, [-0.075, -0.115, -0.088, -0.115, -0.075][i], 1.0)),
        0.0125,
        24,
      ),
      '#8c3a4f',
    );
    hc.add(this.mouth);
    this.gills = [];
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const L = [0.5, 0.56, 0.46][i],
          a = [0.95, 0.38, -0.2][i],
          pts = Array.from({ length: 6 }, (_, k) => {
            const t = k / 5;
            return [t * L, 0.12 * Math.sin(t * 2.4) * (i < 2 ? 1 : 0.6), -0.13 * t * t];
          }),
          cv = new T.CatmullRomCurve3(pts.map((p) => V3(...p))),
          parts = [
            new T.TubeGeometry(cv, 14, 0.042, 7).toNonIndexed(),
            sph(0.045)
              .toNonIndexed()
              .translate(...pts[5]),
          ];
        for (let k = 1; k < 10; k++) {
          const p = cv.getPoint(k / 9.3),
            l = 0.16 * Math.sin((k / 9.5) * 2.6 + 0.35);
          for (const u of [-1, 1]) {
            const f = new T.CapsuleGeometry(0.021, l, 2, 5).toNonIndexed();
            f.translate(0, l / 2, 0)
              .rotateZ(u > 0 ? -0.55 : Math.PI + 0.55)
              .rotateX(u * 0.15)
              .translate(p.x, p.y, p.z);
            parts.push(f);
          }
        }
        const gg = new T.BufferGeometry();
        for (const [n, z] of [
          ['position', 3],
          ['normal', 3],
        ])
          gg.setAttribute(
            n,
            new T.Float32BufferAttribute(
              parts.flatMap((q) => Array.from(q.attributes[n].array)),
              z,
            ),
          );
        const o = new T.Group();
        o.position.set(0.53 * s, 0.1 + (1 - i) * 0.1, -0.12);
        const q = new T.Group();
        q.rotation.z = a;
        q.add(mesh(gg, this.mg));
        if (s < 0) (o.rotation.y = Math.PI), (q.children[0].scale.z = -1);
        o.add(q);
        hc.add(o);
        this.gills.push({ q, a, i });
      }
    this.arms = [];
    this.legs = [];
    const digit = (m, r) => [-1, 0, 1].map((i) => mesh(sph(r, 8, 6), m, [i * r * 1.5, 0, r * 1.2], 0, [0.85, 0.8, 1.3]));
    for (const s of [-1, 1]) {
      const a = new T.Group();
      a.position.set(0.27 * s, 0.64, 0.05);
      a.add(mesh(new T.CapsuleGeometry(0.075, 0.2, 6, 12), this.mb, [0, -0.13, 0]));
      const hand = new T.Group();
      hand.position.set(0, -0.28, 0.0);
      hand.add(...digit(this.md, 0.036));
      a.add(hand);
      a.rotation.z = s * 0.5;
      b.add(a);
      this.arms.push(a);
      a.userData.s = s;
      const l = new T.Group();
      l.position.set(0.16 * s, 0.24, 0);
      l.add(
        mesh(new T.CapsuleGeometry(0.1, 0.1, 6, 12), this.mb, [0, -0.08, 0]),
        mesh(sph(0.115, 14, 10), this.md, [0, -0.185, 0.045], 0, [0.95, 0.5, 1.3]),
      );
      b.add(l);
      this.legs.push(l);
    }
    this.tail = [];
    let par = b,
      z0 = V3(0, 0.32, -0.24);
    const nS = 7;
    for (let i = 0; i < nS; i++) {
      const s = new T.Group();
      s.position.copy(z0);
      const t = i / nS,
        r = 0.17 * (1 - t * 0.85),
        L = 0.155;
      s.add(mesh(sph(1, 14, 10), this.mb, [0, 0, -L / 2], 0, [r * 0.8, r, L * 0.95]));
      const fh = r + 0.13 * Math.sin(Math.min(1, t + 0.18) * Math.PI) + 0.035;
      s.add(mesh(sph(1, 12, 10), this.mg, [0, 0.03, -L / 2], 0, [0.018, fh, L * 0.82]));
      par.add(s);
      par = s;
      z0 = V3(0, 0.008, -L);
      this.tail.push(s);
    }
    packBody(this.g, [this.mouth], [this.mb, this.my, this.mg, this.md]);
    this.anchor = { head: this.hc, torso: b, armL: this.arms[0], armR: this.arms[1], tail: this.tail[3] };
    this.worn = {};
    this.eq = {};
    this.blink = 2;
    this.sw = 0;
    this.sq = 0;
    this.sqv = 0;
    this.t = 0;
    this.setSkin('pink');
  }
  setSkin(k) {
    const s = SKINS[k] || SKINS.pink;
    this.skin = s;
    this.mb.color.set(s.b);
    this.my.color.set(s.y);
    this.my.emissive.set(s.y).multiplyScalar(0.2);
    this.mg.color.set(s.g);
    this.md.color.set(s.d);
    this.mg.emissive.set(s.g);
    this.mb.emissive.set(s.glow ? '#20246a' : s.b).multiplyScalar(s.glow ? 1 : 0.13);
  }
  equip(slot, id) {
    for (const o of this.worn[slot] || []) o.parent.remove(o);
    this.worn[slot] = [];
    this.eq[slot] = id;
    if (slot == 'skin') return this.setSkin(id || 'pink');
    const it = ITEMS[id];
    if (it?.build)
      it.build((a, ...ms) => {
        for (const m of ms) {
          this.anchor[a].add(m);
          this.worn[slot].push(m);
        }
      });
  }
  // a: {speed 0..1.6, air, swim, glide, dance, vy, light}
  animate(dt, a) {
    this.t += dt;
    const t = this.t,
      sp = a.speed;
    this.ph = (this.ph || 0) + dt * (a.swim ? 5 + sp * 5 : 5 + sp * 9) * (sp > 0.05 || a.swim ? 1 : 0);
    const p = this.ph,
      w = Math.min(sp, 1.3);
    this.sw = lerp(this.sw, a.swim ? (sp > 0.1 ? 1 : 0.35) : a.glide ? 0.25 : 0, 1 - Math.exp(-dt * 6));
    const sw = this.sw;
    this.sqv += (-this.sq * 210 - this.sqv * 15) * dt;
    this.sq += this.sqv * dt;
    const q = clamp(this.sq, -0.35, 0.35);
    this.g.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5);
    let bob = a.swim ? Math.sin(t * 2.2) * 0.05 : a.air ? 0 : Math.abs(Math.sin(p)) * 0.085 * w + Math.sin(t * 2.4) * 0.008,
      roll = a.swim ? Math.sin(p) * 0.08 : Math.sin(p) * 0.13 * w,
      yaw = 0;
    if (a.dance) {
      bob = Math.abs(Math.sin(t * 7)) * 0.16;
      roll = Math.sin(t * 7) * 0.22;
      yaw = Math.sin(t * 3.5) * 0.6;
    }
    this.tilt.rotation.set(sw * 1.2 + (a.air || a.swim ? 0 : w * 0.1), yaw, roll);
    this.tilt.position.y = 0.45 + bob;
    this.head.rotation.x = -sw * 1.02 + (a.dance ? 0 : Math.sin(t * 1.3) * 0.02);
    this.head.rotation.z = -roll * 0.55;
    this.head.rotation.y = clamp(a.turn || 0, -0.5, 0.5);
    this.hc.scale.set(1 + Math.sin(t * 2.4) * 0.006, 1 - Math.sin(t * 2.4) * 0.008, 1);
    this.arms.forEach((m, i) => {
      const s = i ? 1 : -1;
      m.rotation.x = a.swim ? Math.sin(p + i * Math.PI) * 0.5 - 0.3 : a.air ? -0.5 : Math.sin(p + i * Math.PI) * 0.95 * w;
      m.rotation.z = a.dance
        ? s * (1.7 + Math.sin(t * 7 + i * 3) * 0.8)
        : s * (a.glide ? 2.3 : a.air ? 1.5 : a.swim ? 1 : 0.5 + Math.sin(t * 2.4) * 0.04);
    });
    this.legs.forEach((m, i) => {
      m.rotation.x = a.swim
        ? 0.5 + Math.sin(p * 1.3 + i * Math.PI) * 0.4
        : a.air
          ? 0.5 - i * 0.8
          : -Math.sin(p + i * Math.PI) * 1.0 * w;
    });
    this.tail.forEach((m, i) => {
      m.rotation.y = Math.sin((a.swim ? p * 1.1 : t * 2.2 + p * 0.5) - i * 0.62) * (a.swim ? 0.27 : 0.12 + w * 0.08);
      m.rotation.x = i ? 0.03 - (a.vy || 0) * 0.004 : 0.32 - sw * 0.3;
    });
    for (const g of this.gills)
      g.q.rotation.z =
        g.a + Math.sin(t * 2.6 + g.i * 0.8) * 0.07 + clamp(-(a.vy || 0) * 0.035, -0.4, 0.5) - Math.abs(Math.sin(p)) * 0.1 * w;
    this.mg.emissiveIntensity = lerp(this.mg.emissiveIntensity, a.light ? 1.9 : this.skin.glow ? 0.35 : 0.04, 0.1);
    if (this.skin.rb) {
      this.mg.color.setHSL((t * 0.08) % 1, 0.85, 0.68);
      this.mg.emissive.copy(this.mg.color);
      this.md.color.setHSL((t * 0.08 + 0.3) % 1, 0.8, 0.82);
    }
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = 1.8 + Math.random() * 3;
    for (const e of this.eyes) e.scale.y = this.blink < 0 || (a.dance && Math.sin(t * 3.5) > 0.5) ? 0.12 : 1;
    this.pose?.(t);
    for (const l of Object.values(this.worn)) for (const m of l) m.userData.anim?.(t, a);
  }
}

// ---- アイテム ----
const SLOTS = { skin: 'いろ', head: 'あたま', face: 'かお', body: 'ふく', back: 'せなか', trail: 'きらめき' };
const ring = (R, r, c, y, o = {}) => mesh(tor(R, r, 10, 36), typeof c == 'string' ? M_(c, o) : c, [0, y, 0], [Math.PI / 2, 0, 0]);
const hat = (...m) => {
  const g = new T.Group();
  g.add(...m);
  g.position.set(0, 0.4, -0.03);
  g.rotation.x = -0.06;
  return g;
};
const star = (r, d = 0.05) => {
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + Math.PI / 2,
      q = i % 2 ? r * 0.48 : r;
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
  }
  return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
};
const flower = (c, r = 0.1) => {
  const g = new T.Group();
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566;
    g.add(mesh(sph(r * 0.62, 10, 8), c, [Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.75, 0], 0, [1, 1, 0.45]));
  }
  g.add(mesh(sph(r * 0.42, 10, 8), '#ffd34d', [0, 0, r * 0.25]));
  return g;
};
const stripe = (cols, y0, y1, off, f) => {
  const n = 24,
    g = lathe(y0, y1, off, n, f),
    p = g.attributes.position,
    c = new Float32Array(p.count * 3),
    cs = cols.map(C);
  for (let i = 0; i < p.count; i++) {
    const k = cs[Math.max(0, Math.floor(((p.getY(i) - y0) / (y1 - y0)) * 5.99)) % cs.length]; // いちばん下は、丸めの誤差でわずかにマイナスになる
    c.set([k.r, k.g, k.b], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  return mesh(g, M_('#ffffff', { v: 1, d: 1, r: 0.85 }));
};
const sleeve = (c, l = 0.13, r = 0.098) => mesh(new T.CapsuleGeometry(r, l, 6, 14), M_(c, { r: 0.85 }), [0, -0.08, 0]);
const wing = (pts, c, o) => {
  const s = new T.Shape();
  s.moveTo(0, 0);
  for (const p of pts) s.bezierCurveTo(...p);
  return mesh(new T.ShapeGeometry(s, 16), M_(c, { d: 1, ...o }));
};
const wings = (mk, y = 0.58, z = -0.26, amp = 0.5) =>
  [-1, 1].map((s) => {
    const g = new T.Group();
    g.position.set(0.05 * s, y, z);
    const m = mk();
    m.scale.x = s;
    g.add(m);
    g.userData.anim = (t, a) => {
      g.rotation.y = s * (0.45 + Math.sin(t * (a.glide || a.air ? 16 : 3)) * amp * (a.glide || a.air ? 1 : 0.35));
    };
    return g;
  });
const ITEMS = {
  straw: {
    n: 'むぎわらぼうし',
    s: 'head',
    price: 30,
    build: (f) =>
      f(
        'head',
        hat(
          mesh(cyl(0.62, 0.66, 0.035, 36), M_('#f0cf7a', { r: 0.9 }), [0, -0.05, 0]),
          mesh(sph(0.37, 28, 16), M_('#f4d88c', { r: 0.9 }), [0, -0.05, 0], 0, [1, 0.82, 1]),
          ring(0.365, 0.04, '#e4516b', 0.02),
        ),
      ),
  },
  crownf: {
    n: '花かんむり',
    s: 'head',
    build: (f) => {
      const g = hat(ring(0.44, 0.03, '#5fae45', -0.06));
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU,
          m = flower(['#ff8fb5', '#fff6ee', '#ffd15c'][i % 3], 0.115);
        m.position.set(Math.sin(a) * 0.45, -0.04, Math.cos(a) * 0.45);
        m.rotation.y = a;
        g.add(m);
      }
      f('head', g);
    },
  },
  mushh: {
    n: 'きのこぼうし',
    s: 'head',
    build: (f) => {
      const g = hat(
        mesh(new T.SphereGeometry(0.56, 32, 16, 0, TAU, 0, 1.62), '#e0453f', [0, -0.1, 0], 0, [1, 0.82, 1]),
        mesh(cyl(0.55, 0.4, 0.06, 32), '#fbe9d8', [0, -0.12, 0]),
      );
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          u = 0.15 + (i % 3) * 0.48;
        g.add(
          mesh(
            sph(0.085, 12, 8),
            '#fff8ec',
            [Math.sin(a) * Math.sin(u) * 0.55, -0.1 + Math.cos(u) * 0.455, Math.cos(a) * Math.sin(u) * 0.55],
            0,
            [1, 0.7, 1],
          ),
        );
      }
      f('head', g);
    },
  },
  knit: {
    n: '毛糸のぼうし',
    s: 'head',
    build: (f) => {
      const g = hat(
        mesh(new T.SphereGeometry(0.47, 32, 16, 0, TAU, 0, 1.55), M_('#3f7fd6', { r: 1 }), [0, -0.12, 0], 0, [1.03, 1, 1]),
        ring(0.46, 0.075, '#fdf6ea', -0.1, { r: 1 }),
        mesh(sph(0.13), M_('#fdf6ea', { r: 1 }), [0, 0.4, 0]),
      );
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        g.add(mesh(box(0.05, 0.05, 0.02), '#fdf6ea', [Math.sin(a) * 0.465, 0.06, Math.cos(a) * 0.45], [0, a, 0.78]));
      }
      f('head', g);
    },
  },
  crown: {
    n: '王さまのかんむり',
    s: 'head',
    build: (f) => {
      const g = hat(
        mesh(new T.CylinderGeometry(0.27, 0.25, 0.14, 28, 1, true), M_('#ffc93c', { m: 0.6, r: 0.25, d: 1 }), [0, 0.06, 0]),
      );
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        g.add(
          mesh(cone(0.075, 0.17, 4), M_('#ffc93c', { m: 0.6, r: 0.25 }), [Math.sin(a) * 0.265, 0.2, Math.cos(a) * 0.265]),
          mesh(sph(0.035), M_(['#ff4f7b', '#36c5d8', '#8be04e'][i % 3], { r: 0.15, e: 0.25 }), [
            Math.sin(a) * 0.27,
            0.06,
            Math.cos(a) * 0.27,
          ]),
        );
      }
      f('head', g);
    },
  },
  witch: {
    n: 'とんがりぼうし',
    s: 'head',
    price: 120,
    build: (f) =>
      f(
        'head',
        hat(
          mesh(cyl(0.6, 0.63, 0.04, 36), M_('#4b3a86', { r: 0.85 }), [0, -0.06, 0]),
          mesh(bend(cone(0.36, 0.85, 28).translate(0, 0.42, 0), -0.28), M_('#4b3a86', { r: 0.85 }), [0, -0.05, 0]),
          ring(0.34, 0.04, '#ffc93c', 0.01),
          mesh(star(0.08), M_('#ffe27a', { e: 0.4 }), [0, 0.02, 0.34]),
        ),
      ),
  },
  shellb: {
    n: '貝がらカチューシャ',
    s: 'head',
    build: (f) => {
      const g = new T.Group();
      g.add(mesh(tor(0.55, 0.024, 8, 30, Math.PI), '#fff3e2', [0, 0.0, 0], 0, [1.1, 0.9, 1]));
      const s = new T.Group();
      for (let i = -2; i <= 2; i++)
        s.add(
          mesh(
            sph(0.07, 12, 8),
            i % 2 ? '#ffc4d4' : '#ff9ebb',
            [Math.sin(i * 0.42) * 0.1, Math.cos(i * 0.42) * 0.1, 0],
            [0, 0, -i * 0.42],
            [0.55, 1.35, 0.5],
          ),
        );
      s.position.set(0.33, 0.42, 0.05);
      s.rotation.z = -0.5;
      s.scale.setScalar(1.35);
      g.add(s, mesh(sph(0.045), M_('#fffaf4', { r: 0.1 }), [0.32, 0.37, 0.13]));
      f('head', g);
    },
  },
  ribbon: {
    n: 'おおきなリボン',
    s: 'head',
    price: 45,
    build: (f) => {
      const g = new T.Group();
      for (const s of [-1, 1])
        g.add(
          mesh(sph(0.17, 16, 12), '#ff5c84', [s * 0.17, 0, 0], [0, 0, s * 0.35], [1.15, 0.85, 0.45]),
          mesh(sph(0.1, 12, 8), '#e8436d', [s * 0.1, -0.16, -0.02], [0, 0, s * 0.4], [0.6, 1.3, 0.3]),
        );
      g.add(mesh(sph(0.075), '#ffd9e4', [0, 0, 0.04]));
      g.position.set(0, 0.49, 0.02);
      f('head', g);
    },
  },
  frogh: {
    n: 'かえるずきん',
    s: 'head',
    price: 90,
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(
          new T.SphereGeometry(1, 36, 18, 0, TAU, 0, 1.28),
          M_('#6cc95a', { r: 0.85 }),
          [0, 0.03, -0.04],
          [-0.18, 0, 0],
          [0.67, 0.5, 0.53],
        ),
      );
      for (const s of [-1, 1])
        g.add(
          mesh(sph(0.14, 16, 12), M_('#6cc95a', { r: 0.85 }), [s * 0.27, 0.5, 0.08]),
          mesh(sph(0.1, 14, 10), '#fffdf4', [s * 0.28, 0.52, 0.15]),
          mesh(sph(0.055), '#2a1a2b', [s * 0.29, 0.53, 0.225]),
        );
      f('head', g);
    },
  },
  glasses: {
    n: 'まるメガネ',
    s: 'face',
    price: 40,
    build: (f) => {
      const g = new T.Group();
      for (const s of [-1, 1])
        g.add(mesh(tor(0.135, 0.017, 8, 28), M_('#6b3f2a', { r: 0.3 }), onHead(0.33 * s, 0.03, 1.2), [0, s * 0.5, 0]));
      g.add(
        mesh(
          curve(
            [
              [-0.21, 0.05, 0.56],
              [0, 0.08, 0.6],
              [0.21, 0.05, 0.56],
            ],
            0.014,
          ),
          M_('#6b3f2a', { r: 0.3 }),
        ),
      );
      f('head', g);
    },
  },
  shades: {
    n: 'なぎさのサングラス',
    s: 'face',
    build: (f) => {
      const g = new T.Group();
      for (const s of [-1, 1])
        g.add(
          mesh(sph(0.16, 18, 12), M_('#20233a', { r: 0.08 }), onHead(0.31 * s, 0.035, 1.1), [0, s * 0.48, 0], [1.1, 0.82, 0.28]),
          mesh(tor(0.155, 0.02, 8, 28), '#ff7a59', onHead(0.31 * s, 0.035, 1.16), [0, s * 0.48, 0], [1.1, 0.82, 1]),
        );
      g.add(
        mesh(
          curve(
            [
              [-0.17, 0.06, 0.55],
              [0, 0.08, 0.575],
              [0.17, 0.06, 0.55],
            ],
            0.018,
          ),
          '#ff7a59',
        ),
      );
      f('head', g);
    },
  },
  starg: {
    n: 'ほしがたメガネ',
    s: 'face',
    price: 80,
    build: (f) => {
      const g = new T.Group();
      for (const s of [-1, 1]) {
        const m = mesh(star(0.17, 0.025), M_('#ffd23f', { r: 0.2 }), onHead(0.31 * s, 0.03, 1.1), [0, s * 0.48, 0]);
        g.add(m, mesh(sph(0.075, 12, 8), M_('#ff6d9f', { r: 0.1 }), onHead(0.31 * s, 0.03, 1.2), [0, s * 0.48, 0], [1, 1, 0.3]));
      }
      g.add(
        mesh(
          curve(
            [
              [-0.2, 0.05, 0.54],
              [0, 0.07, 0.58],
              [0.2, 0.05, 0.54],
            ],
            0.016,
          ),
          '#ffd23f',
        ),
      );
      f('head', g);
    },
  },
  muffler: {
    n: 'あかいマフラー',
    s: 'body',
    price: 25,
    build: (f) => {
      const g = new T.Group();
      g.add(mesh(tor(0.25, 0.085, 12, 32), M_('#e2374d', { r: 0.95 }), [0, 0.72, 0.01], [Math.PI / 2 + 0.1, 0, 0]));
      const e = new T.Group();
      e.position.set(0.2, 0.7, -0.18);
      for (let i = 0; i < 4; i++)
        e.add(mesh(box(0.15, 0.15, 0.045), M_(i == 3 ? '#fff3e8' : '#e2374d', { r: 0.95 }), [0, -0.07 - i * 0.13, -0.02 * i]));
      e.userData.anim = (t, a) => {
        e.rotation.x = 0.25 + Math.min(a.speed, 1.4) * 0.75 + Math.sin(t * 6) * 0.1;
      };
      f('torso', g, e);
    },
  },
  rain: {
    n: 'きいろレインコート',
    s: 'body',
    price: 110,
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(
          lathe(0.25, 0.78, 0.03, 14, (t) => 0.13 * (1 - t) ** 1.6),
          M_('#ffcf2e', { r: 0.35, d: 1 }),
        ),
        mesh(tor(0.22, 0.06, 10, 28), M_('#ffcf2e', { r: 0.35 }), [0, 0.74, -0.02], [Math.PI / 2 + 0.25, 0, 0]),
      );
      for (const y of [0.36, 0.48, 0.6])
        g.add(mesh(sph(0.026), '#ffffff', [0, y, torsoR(y) + 0.045 + 0.13 * (1 - (y - 0.25) / 0.53) ** 1.6]));
      f('torso', g);
      for (const a of ['armL', 'armR']) f(a, sleeve('#ffcf2e', 0.15, 0.105));
    },
  },
  sweater: {
    n: 'ゆきぐにセーター',
    s: 'body',
    build: (f) => {
      f(
        'torso',
        stripe(['#c7374f', '#fff4e6', '#c7374f', '#2f6b5a', '#fff4e6'], 0.24, 0.77, 0.055),
        ring(0.24, 0.055, '#c7374f', 0.75, { r: 1 }),
      );
      for (const a of ['armL', 'armR']) f(a, sleeve('#c7374f', 0.14, 0.105));
    },
  },
  sailor: {
    n: 'セーラーふく',
    s: 'body',
    price: 140,
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(lathe(0.38, 0.78, 0.028), M_('#fbfdff', { d: 1, r: 0.85 })),
        mesh(
          lathe(0.2, 0.42, 0.03, 10, (t) => 0.12 * (1 - t)),
          M_('#2c4fa3', { d: 1, r: 0.85 }),
        ),
        mesh(new T.TorusGeometry(0.22, 0.06, 8, 28), '#2c4fa3', [0, 0.74, 0], [Math.PI / 2 + 0.12, 0, 0], [1.05, 1, 0.6]),
      );
      for (const s of [-1, 1])
        g.add(mesh(cone(0.075, 0.16, 8), '#ff5c74', [s * 0.07, 0.64, 0.33], [0, 0, s * 1.35], [1, 1, 0.5]));
      g.add(mesh(sph(0.032), '#ff5c74', [0, 0.64, 0.345]));
      f('torso', g);
      for (const a of ['armL', 'armR']) f(a, sleeve('#fbfdff', 0.07, 0.105));
    },
  },
  happi: {
    n: 'おまつりはっぴ',
    s: 'body',
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(
          new T.LatheGeometry(
            Array.from({ length: 13 }, (_, i) => {
              const y = lerp(0.27, 0.78, i / 12);
              return new T.Vector2(torsoR(y) + 0.035 + 0.06 * (1 - i / 12), y);
            }),
            32,
            0.32,
            TAU - 0.64,
          ),
          M_('#1f5fb8', { d: 1, r: 0.9 }),
        ),
        mesh(tor(0.355, 0.03, 8, 32), '#ffffff', [0, 0.42, 0], [Math.PI / 2, 0, 0], [1.08, 1.08, 1.6]),
        mesh(sph(0.13, 18, 8), '#e2374d', [0, 0.55, -0.335], 0, [1, 1, 0.2]),
      );
      for (const s of [-1, 1])
        g.add(
          mesh(
            curve(
              [
                [s * 0.12, 0.27, 0.41],
                [s * 0.13, 0.5, 0.36],
                [s * 0.16, 0.72, 0.2],
              ],
              0.028,
            ),
            '#ffffff',
          ),
        );
      f('torso', g);
      for (const a of ['armL', 'armR']) f(a, sleeve('#1f5fb8', 0.08, 0.115));
    },
  },
  pack: {
    n: 'たびのリュック',
    s: 'back',
    price: 60,
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(sph(0.23, 20, 14), M_('#4c9e8a', { r: 0.85 }), [0, 0.53, -0.37], 0, [1, 1.1, 0.7]),
        mesh(sph(0.13, 16, 10), M_('#f2b84b', { r: 0.85 }), [0, 0.46, -0.52], 0, [1, 0.75, 0.5]),
        mesh(new T.CapsuleGeometry(0.075, 0.3, 6, 12), M_('#e8765a', { r: 0.9 }), [0, 0.81, -0.35], [0, 0, Math.PI / 2]),
      );
      for (const s of [-1, 1])
        g.add(mesh(tor(0.17, 0.025, 8, 24), '#357565', [s * 0.17, 0.56, -0.12], [0, Math.PI / 2, 0], [1.4, 1.1, 1]));
      f('torso', g);
    },
  },
  shell: {
    n: 'カメのこうら',
    s: 'back',
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(sph(0.36, 24, 16), M_('#4d9a4f', { r: 0.5 }), [0, 0.5, -0.2], 0, [1, 1.08, 0.75]),
        mesh(tor(0.35, 0.05, 10, 32), '#f0dca0', [0, 0.5, -0.19], 0, [1, 1.08, 1]),
      );
      for (const [x, y] of [
        [0, 0],
        [0.18, 0.1],
        [-0.18, 0.1],
        [0.18, -0.12],
        [-0.18, -0.12],
        [0, 0.23],
        [0, -0.23],
      ])
        g.add(
          mesh(
            cyl(0.075, 0.09, 0.03, 6),
            '#7cc25f',
            [x, 0.5 + y, -0.2 - 0.27 * Math.sqrt(Math.max(0.05, 1 - (x / 0.36) ** 2 - (y / 0.39) ** 2))],
            [Math.PI / 2 - y * 1.4, 0, -x * 1.8 * 0, 'XYZ'],
          ),
        );
      f('torso', g);
    },
  },
  butter: {
    n: 'ちょうのはね',
    s: 'back',
    price: 180,
    build: (f) =>
      f(
        'torso',
        ...wings(() => {
          const g = new T.Group();
          g.add(
            wing(
              [
                [0.15, 0.55, 0.75, 0.75, 0.75, 0.35],
                [0.75, 0.1, 0.3, 0, 0, 0],
              ],
              '#ff9a3c',
              { e: 0.15 },
            ),
            wing(
              [
                [0.4, 0.05, 0.62, -0.15, 0.5, -0.4],
                [0.4, -0.6, 0.1, -0.3, 0, 0],
              ],
              '#ffcf4d',
              { e: 0.15 },
            ),
          );
          for (const [x, y, r] of [
            [0.55, 0.42, 0.07],
            [0.38, 0.3, 0.05],
            [0.38, -0.25, 0.06],
          ])
            g.add(mesh(sph(r, 12, 8), '#5b3a8c', [x, y, 0], 0, [1, 1, 0.15]));
          return g;
        }),
      ),
  },
  angel: {
    n: 'そらのつばさ',
    s: 'back',
    build: (f) =>
      f(
        'torso',
        ...wings(
          () => {
            const g = new T.Group();
            for (let i = 0; i < 6; i++)
              g.add(
                mesh(
                  sph(0.1, 12, 8),
                  M_('#fffdf8', { e: 0.12, r: 0.9 }),
                  [0.16 + i * 0.085, 0.16 - i * 0.035 + (i < 2 ? i * 0.06 : 0.1), 0],
                  [0, 0, 0.75 - i * 0.32],
                  [0.75, 2.6 - i * 0.22, 0.35],
                ),
              );
            return g;
          },
          0.55,
          -0.26,
          0.35,
        ),
      ),
  },
  cape: {
    n: 'ヒーローマント',
    s: 'back',
    price: 150,
    build: (f) => {
      const g = new T.PlaneGeometry(0.75, 0.8, 10, 8).translate(0, -0.4, 0),
        p0 = Float32Array.from(g.attributes.position.array),
        m = mesh(g, M_('#6a4fd8', { d: 1, r: 0.8 }), [0, 0.78, -0.2]);
      m.userData.anim = (t, a) => {
        const p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p0[i * 3],
            y = -p0[i * 3 + 1];
          p.setXYZ(
            i,
            x * (0.62 + y * 0.75),
            -y * (1 - Math.min(a.speed, 1.4) * 0.22),
            -0.22 - y * 0.12 + x * x * 0.5 - y * Math.min(a.speed, 1.4) * 0.55 + Math.sin(t * 5 + y * 6 + x * 3) * 0.05 * y,
          );
        }
        p.needsUpdate = true;
        g.computeVertexNormals();
      };
      f('torso', m, mesh(sph(0.05), M_('#ffc93c', { m: 0.5, r: 0.3 }), [0, 0.7, 0.27]), ring(0.235, 0.025, '#6a4fd8', 0.74));
    },
  },
  lantern: {
    n: 'ほたるランタン',
    s: 'back',
    build: (f) => {
      const g = new T.Group();
      g.add(
        mesh(
          curve(
            [
              [0, 0.5, -0.3],
              [0.1, 1.1, -0.5],
              [0.3, 1.75, -0.35],
            ],
            0.025,
          ),
          '#8a5f3e',
        ),
      );
      const l = new T.Group();
      l.position.set(0.3, 1.75, -0.35);
      l.add(
        mesh(sph(0.12, 16, 12), M_('#d8ff7a', { e: 2.2 }), [0, -0.22, 0], 0, [1, 1.15, 1]),
        mesh(cyl(0.07, 0.1, 0.06, 12), '#8a5f3e', [0, -0.08, 0]),
        mesh(cyl(0.09, 0.07, 0.05, 12), '#8a5f3e', [0, -0.37, 0]),
      );
      l.userData.anim = (t, a) => {
        l.rotation.z = Math.sin(t * 3) * 0.15;
      };
      const w = new T.Group();
      w.add(g, l);
      w.userData.anim = (t, a) => l.userData.anim(t, a);
      f('torso', w);
    },
  },
  t_petal: { n: 'さくらのかおり', s: 'trail', price: 50, trail: ['#ff9cc0', '#ffd9e6'] },
  t_star: { n: 'ひかりの こなつぶ', s: 'trail', trail: ['#ffe27a', '#fff8d0'] },
  t_bub: { n: 'あわあわ', s: 'trail', price: 50, trail: ['#8be8ff', '#e6fcff'] },
  t_rain: { n: 'にじのあしあと', s: 'trail', trail: ['#ff6d8f', '#ffcf4d', '#6fe08a', '#5fb7ff', '#b98aff'] },
  ...Object.fromEntries(Object.entries(SKINS).map(([k, v]) => [k, { n: v.n, s: 'skin' }])),
};
ITEMS.gold.price = 100;
ITEMS.mint.price = 100;

// ---- なかま ----
function critter(o) {
  const L = [],
    c = o.c,
    y = o.y || '#fff6ea',
    add = (g, q) => L.push(part(g, q)),
    by = o.hy ?? 1.02;
  add(
    new T.LatheGeometry(
      TORSO.map((p) => new T.Vector2(...p)),
      24,
    ),
    { c },
  );
  add(sph(0.27, 18, 14), { c: y, p: [0, 0.42, 0.115], s: [0.93, 1.05, 1] });
  add(sph(0.5, 28, 20), { c, p: [0, by, 0], s: [1.08, 0.92, 0.98] });
  add(sph(0.4, 20, 14), { c: y, p: [0, by - 0.12, 0.13], s: [o.mw || 0.8, 0.68, 0.95] });
  for (const s of [-1, 1]) {
    add(sph(0.07, 14, 10), { c: '#2a1a2b', p: [s * 0.24, by + 0.05, 0.425], s: [1, 1.2, 0.5] });
    add(sph(0.024, 8, 6), { c: '#fff', k: 1.6, p: [s * 0.24 + 0.02, by + 0.085, 0.462] });
    add(sph(0.07, 10, 8), { c: '#ff9aa9', p: [s * 0.34, by - 0.1, 0.355], r: [0, s * 0.7, 0], s: [1, 0.6, 0.3] });
    add(new T.CapsuleGeometry(0.075, 0.2, 5, 10), { c: o.ac || c, p: [s * 0.34, 0.52, 0.06], r: [0, 0, s * 0.5] });
    add(sph(0.12, 12, 8), { c: o.fc || c, p: [s * 0.16, 0.07, 0.06], s: [1, 0.55, 1.4] });
    if (o.ear == 'rabbit') {
      add(new T.CapsuleGeometry(0.095, 0.5, 6, 12), { c, p: [s * 0.19, by + 0.72, -0.03], r: [0, 0, -s * 0.14] });
      add(new T.CapsuleGeometry(0.05, 0.4, 6, 10), { c: '#ffb3c4', p: [s * 0.19, by + 0.72, 0.035], r: [0, 0, -s * 0.14] });
    }
    if (o.ear == 'tri') {
      add(cone(0.17, 0.34, 14), { c, t: o.et || c, p: [s * 0.3, by + 0.47, 0], r: [0, 0, -s * 0.3], s: [1, 1, 0.55] });
    }
    if (o.ear == 'round') add(sph(0.14, 14, 10), { c: o.et || c, p: [s * 0.36, by + 0.38, -0.02], s: [1, 1, 0.6] });
    if (o.ear == 'frog') {
      add(sph(0.17, 14, 10), { c, p: [s * 0.25, by + 0.4, 0.12] });
      add(sph(0.12, 12, 8), { c: '#fff', p: [s * 0.25, by + 0.42, 0.2] });
      add(sph(0.07, 10, 8), { c: '#2a1a2b', p: [s * 0.25, by + 0.43, 0.28] });
    }
    if (o.ear == 'owl') {
      add(cone(0.1, 0.25, 8), { c, p: [s * 0.33, by + 0.43, 0.05], r: [0, 0, -s * 0.5] });
      add(sph(0.17, 16, 10), { c: '#fff6da', p: [s * 0.2, by + 0.06, 0.33], s: [1, 1, 0.55] });
      add(sph(0.085, 12, 8), { c: '#2a1a2b', p: [s * 0.2, by + 0.06, 0.425], s: [1, 1, 0.5] });
      add(sph(0.3, 12, 8), { c: o.et, p: [s * 0.34, 0.48, -0.02], s: [0.35, 0.95, 0.8] });
    }
    if (o.ear == 'gill')
      for (let i = 0; i < 3; i++) {
        const a = [0.95, 0.35, -0.25][i];
        add(new T.CapsuleGeometry(0.075, 0.36, 3, 8), {
          c: o.et,
          t: '#ffd0dc',
          p: [s * (0.62 + Math.cos(a) * 0.12), by + 0.12 + Math.sin(a) * 0.26, -0.1],
          r: [0, 0, s * (a - Math.PI / 2)],
        });
      }
    if (o.ear == 'crab') {
      add(cyl(0.02, 0.02, 0.25, 6), { c, p: [s * 0.2, by + 0.5, 0.1] });
      add(sph(0.08), { c: '#2a1a2b', p: [s * 0.2, by + 0.65, 0.1] });
      add(sph(0.2, 14, 10), { c, p: [s * 0.62, 0.62, 0.15], s: [0.8, 1.1, 0.6] });
      add(cone(0.09, 0.24, 8), { c, p: [s * 0.68, 0.87, 0.15] });
      add(cone(0.07, 0.2, 8), { c, p: [s * 0.54, 0.85, 0.15] });
    }
  }
  if (o.beak) add(cone(0.075, 0.2, 10), { c: '#ffb02e', p: [0, by - 0.05, 0.53], r: [Math.PI / 2, 0, 0], s: [1.2, 1, 0.7] });
  else add(sph(0.045, 10, 8), { c: '#5b3340', p: [0, by - 0.03, 0.5], s: [1.2, 0.8, 0.7] });
  if (o.tail == 'fox') {
    add(sph(0.24, 16, 12), { c, p: [0, 0.42, -0.5], r: [0.7, 0, 0], s: [0.8, 1.5, 0.8] });
    add(sph(0.15, 12, 8), { c: '#fff', p: [0, 0.72, -0.7] });
  }
  if (o.tail == 'puff') add(sph(0.13), { c: '#fff', p: [0, 0.32, -0.36] });
  if (o.shell) {
    add(sph(0.42, 20, 14), { c: '#4d8a5a', t: '#7fbf6a', p: [0, 0.52, -0.18], s: [1, 1, 0.75] });
    add(tor(0.4, 0.05), { c: '#e6d39a', p: [0, 0.52, -0.12] });
    add(cone(0.1, 0.3, 8), { c: '#fff', p: [0, by - 0.4, 0.43], r: [Math.PI, 0, 0], s: [1.4, 1, 0.6] });
  }
  if (o.hair) {
    add(sph(0.53, 24, 16), { c: o.hair, t: o.hair2, p: [0, by + 0.09, -0.09], s: [1.1, 0.95, 0.98] });
    for (const s of [-1, 1])
      add(new T.CapsuleGeometry(0.15, 0.6, 4, 10), { c: o.hair, t: o.hair2, p: [s * 0.45, by - 0.34, -0.06] });
    add(sph(0.09), { c: '#ffe27a', p: [0.34, by + 0.42, 0.26] });
  }
  if (o.tail == 'fish') {
    add(sph(0.3, 18, 12), { c: o.et, p: [0, 0.18, -0.12], s: [0.95, 0.8, 1.5] });
    for (const s of [-1, 1])
      add(sph(0.26, 12, 8), { c: '#ffd0e4', t: o.et, p: [s * 0.2, 0.3, -0.72], r: [0.5, s * 0.6, 0], s: [0.8, 0.2, 1.2] });
  }
  if (o.spike)
    for (let i = 0; i < 110; i++) {
      // はりねずみの背中のとげ
      const y = 1 - (i / 109) * 1.55,
        q = Math.sqrt(1 - y * y),
        w = i * 2.4,
        x = Math.cos(w) * q,
        z = Math.sin(w) * q;
      if (z > 0.3 - Math.max(0, y) * 0.35) continue;
      const u = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(x, y, z).normalize()));
      add(new T.ConeGeometry(0.06, 0.26, 6), {
        c: o.spike,
        t: '#d9b894',
        p: [x * 0.56, by + y * 0.48, z * 0.5],
        r: [u.x, u.y, u.z],
      });
    }
  if (o.hat)
    add(cyl(0.5, 0.52, 0.04, 24), { c: o.hat, p: [0, by + 0.4, 0] }),
      add(sph(0.29, 18, 12), { c: o.hat, p: [0, by + 0.42, 0], s: [1, 0.8, 1] });
  if (o.horn) add(cone(0.075, o.horn[1] || 0.42, 12), { c: o.horn[0], t: '#fffbe0', p: [0, by + 0.6, 0.2], r: [0.35, 0, 0] });
  if (o.horn2)
    for (const s of [-1, 1])
      add(cone(0.08, 0.3, 10), { c: o.horn2, t: '#fffbe0', p: [s * 0.2, by + 0.52, 0], r: [-0.2, 0, -s * 0.25] });
  if (o.mane)
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * TAU;
      add(sph(0.2, 10, 8), { c: i % 2 ? o.mane : o.mane2 || o.mane, p: [Math.cos(a) * 0.52, by + Math.sin(a) * 0.46, -0.08] });
    }
  if (o.wing)
    for (const s of [-1, 1])
      add(sph(0.3, 14, 8), {
        c: o.wing,
        t: '#ffffff',
        p: [s * 0.34, 0.72, -0.34],
        r: [0, s * 0.6, s * 0.7],
        s: [1.25, 0.55, 0.14],
      });
  if (o.ant) {
    add(cyl(0.02, 0.02, 0.32, 6), { c: '#8a9098', p: [0, by + 0.58, 0] });
    add(sph(0.08, 12, 8), { c: o.ant, k: 1.5, p: [0, by + 0.78, 0] });
    for (const s of [-1, 1]) add(cyl(0.13, 0.13, 0.1, 14), { c: o.ant, p: [s * 0.55, by, 0], r: [0, 0, Math.PI / 2] });
  }
  if (o.snout) {
    add(sph(0.26, 16, 10), { c: o.snout, p: [0, by - 0.12, 0.42], s: [o.sw || 0.95, 0.5, 1.15] });
    for (const s of [-1, 1]) add(sph(0.03, 8, 6), { c: '#3a2a2a', p: [s * 0.08, by - 0.03, 0.68] });
  }
  if (o.scarf) add(tor(0.25, 0.08, 10, 24), { c: o.scarf, p: [0, 0.72, 0], r: [Math.PI / 2, 0, 0] });
  if (o.apron) add(sph(0.3, 18, 12), { c: o.apron, p: [0, 0.4, 0.1], s: [0.95, 0.85, 0.95] });
  if (o.mask)
    for (const s of [-1, 1])
      add(sph(0.13, 12, 8), { c: o.mask, p: [s * 0.25, by + 0.03, 0.36], r: [0, 0, -s * 0.4], s: [1.2, 0.8, 0.5] });
  const m = new T.Mesh(merge(L), M_('#ffffff', { v: 1, r: 0.7 }));
  m.castShadow = true;
  const g = new T.Group();
  g.add(m);
  g.scale.setScalar(o.sc || 1);
  return g;
}
