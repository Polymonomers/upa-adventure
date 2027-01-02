// 世界: 地形の高さ、バイオーム、マテリアル、空、水、草、木々
'use strict';
const T = THREE,
  C = (h) => new T.Color(h),
  V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => {
  x = clamp((x - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const hyp = Math.hypot,
  TAU = Math.PI * 2;
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const noise = (() => {
  // なめらかな2Dノイズ (-1..1)
  const r = rng(20261222),
    P = new Uint8Array(512),
    gx = [],
    gy = [];
  for (let i = 0; i < 256; i++) {
    P[i] = i;
    const a = r() * TAU;
    gx.push(Math.cos(a));
    gy.push(Math.sin(a));
  }
  for (let i = 255; i; i--) {
    const j = (r() * (i + 1)) | 0;
    [P[i], P[j]] = [P[j], P[i]];
  }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  return (x, y) => {
    const X = Math.floor(x),
      Y = Math.floor(y),
      fx = x - X,
      fy = y - Y,
      a = X & 255,
      b = Y & 255;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10),
      v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const g = (i, j, dx, dy) => {
      const k = P[P[(a + i) & 255] + ((b + j) & 255)];
      return gx[k] * dx + gy[k] * dy;
    };
    return 1.5 * lerp(lerp(g(0, 0, fx, fy), g(1, 0, fx - 1, fy), u), lerp(g(0, 1, fx, fy - 1), g(1, 1, fx - 1, fy - 1), u), v);
  };
})();
const fbm = (x, y, o = 4) => {
  let s = 0,
    a = 0.5;
  for (let i = 0; i < o; i++) {
    s += a * noise(x, y);
    x = x * 2.03 + 17;
    y = y * 2.03 - 9;
    a *= 0.5;
  }
  return s;
};

const HALF = 960,
  N = 600,
  CELL = (HALF * 2) / N,
  M = N + 1;
const VILLAGE = { x: 110, z: 215 },
  PEAK = { x: 60, z: -330 },
  LAKE = { x: 0, z: -10 },
  HOME = { x: 168, z: 214 }, // マイホームの土地（1ばん）
  SHOPW = { x: 82, z: 215 }, // クラフト屋さん
  HOME2 = { x: 168, z: 171 }, // 2ばん。1ばんのすぐ北どなり
  ISLE = { x: 700, z: -600 }, // にじの島
  VOLC = { x: 748, z: -655 },
  ICE = { x: 618, z: -690 },
  CITY = { x: -640, z: -560 }, // みなもの都（海底）
  SAND = { x: 385, z: 14 }; // 砂あらしの精の広場
const TOWN = { x: 60, z: 385 }; // 自分の町をつくる、南の海べの空き地
const nearIsle = (x, z, r = 330) => hyp(x - ISLE.x, z - ISLE.z) < r;
const riverX = (z) => -40 + 28 * Math.sin(z / 45);
const BRIDGE = { x: riverX(170), z: 170 };
const PATHS = [
  [
    [110, 215],
    [70, 150],
    [48, 108],
  ],
  [
    [110, 215],
    [20, 185],
    [BRIDGE.x, 170],
    [-180, 120],
    [-240, 40],
    [-300, -30],
  ],
  [
    [-180, 120],
    [-215, 190],
    [-245, 250],
  ],
  [
    [110, 215],
    [220, 150],
    [320, 60],
  ],
  [
    [220, 150],
    [185, 40],
    [165, -70],
    [115, -195],
    [75, -260],
  ],
  [
    [110, 215],
    [98, 285],
    [TOWN.x, TOWN.z - 46],
  ],
  [
    [110, 215],
    [200, 270],
    [300, 300],
    [375, 270],
  ],
];
function pathDist(x, z) {
  let d = 1e9;
  for (const p of PATHS)
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1],
        [bx, bz] = p[i],
        ux = bx - ax,
        uz = bz - az,
        t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz));
      d = Math.min(d, hyp(x - ax - ux * t, z - az - uz * t));
    }
  // 町の道: 広場と入口（そのほかの道は、あそぶ人が しく）
  const tx = x - TOWN.x,
    tz = z - TOWN.z,
    tr = hyp(tx, tz);
  if (tr < 62) d = Math.min(d, Math.max(0, tr - 9), tz < 0 ? Math.abs(tx) + 0.6 : 1e9);
  return d + noise(x / 14, z / 14) * 2;
}
const NOW = { snow: 0, forest: 0, desert: 0, marsh: 0, volc: 0, ice: 0 };
function weights(x, z) {
  // バイオームの強さ
  if (hyp(x, z) > 720) {
    if (!nearIsle(x, z)) return NOW;
    const w = 26 * fbm(x / 70, z / 70, 3);
    return {
      ...NOW,
      volc: sstep(122, 92, hyp(x - VOLC.x, z - VOLC.z) + w),
      ice: sstep(92, 66, hyp(x - ICE.x, z - ICE.z) + w),
    };
  }
  const w = 45 * fbm(x / 120, z / 120, 3);
  return {
    snow: sstep(245, 165, hyp(x - PEAK.x, z - PEAK.z) + w),
    forest: sstep(250, 190, hyp(x + 340, z + 70) + w),
    desert: sstep(235, 175, hyp(x - 360, z - 10) + w),
    marsh: sstep(180, 130, hyp(x + 270, z - 290) + w),
    volc: 0,
    ice: 0,
  };
}
function rawHeight(x, z) {
  const r = hyp(x, z);
  if (r > 720) {
    if (nearIsle(x, z)) return isleHeight(x, z);
    const cd = hyp(x - CITY.x, z - CITY.z),
      sea = -21 + noise(x / 60, z / 60) * 3;
    return cd < 230 ? lerp(sea, -40 + noise(x / 26, z / 26) * 1.6 * sstep(20, 50, cd), sstep(220, 120, cd)) : sea;
  }
  let h = mainHeight(x, z);
  h = lerp(h, 6.4, sstep(30, 21, hyp(x - HOME.x, z - HOME.z)));
  h = lerp(h, 7.4, sstep(30, 21, hyp(x - HOME2.x, z - HOME2.z)));
  h = lerp(h, 5.4, sstep(80, 60, hyp(x - TOWN.x, z - TOWN.z)));
  return lerp(h, 11, sstep(38, 27, hyp(x - SAND.x, z - SAND.z)));
}
function isleHeight(x, z) {
  const b = weights(x, z),
    d = hyp(x - ISLE.x, z - ISLE.z) + fbm(x / 80, z / 80 + 7, 4) * 70,
    m = sstep(238, 168, d);
  let h = 6 + fbm(x / 60, z / 60 + 3, 4) * 11;
  const c = Math.abs((x - ICE.x) * 0.45 + (z - ICE.z) * 0.89 + Math.sin(x / 17) * 9);
  h += b.ice * 15;
  h = lerp(h, 3.6, sstep(17, 9, c) * b.ice); // こおりの谷
  const v = hyp(x - VOLC.x, z - VOLC.z);
  h += Math.exp(-((v / 78) ** 2)) * (78 + noise(x / 15, z / 15) * 7 * sstep(30, 60, v));
  h = lerp(h, 71, sstep(34, 24, v)); // 火口の広場
  h = Math.max(h, 1.7 * m);
  return lerp(-21 + noise(x / 60, z / 60) * 3 * (1 - m), h, m);
}
function mainHeight(x, z) {
  const b = weights(x, z),
    r = hyp(x, z) + fbm(x / 150 + 5, z / 150, 4) * 95,
    m = sstep(560, 455, r);
  let h = 7 + fbm(x / 170, z / 170, 5) * 17;
  h += b.forest * (4 + fbm(x / 70, z / 70, 3) * 12);
  if (b.desert > 0) {
    const s = Math.sin(x / 26 + noise(x / 60, z / 60) * 2.6 + z / 90);
    h = lerp(h, 9 + (1 - Math.abs(s)) * 9 + noise(x / 90, z / 90) * 5, b.desert);
  }
  const pd = hyp(x - PEAK.x, z - PEAK.z),
    rid = 1 - Math.abs(noise(x / 60, z / 60)) - Math.abs(noise(x / 25, z / 25)) * 0.3;
  h += Math.exp(-((pd / 118) ** 2)) * (92 + 34 * (rid - 0.5) * sstep(6, 60, pd));
  h = lerp(h, 105 + noise(x / 8, z / 8) * 0.4, sstep(20, 8, pd));
  h = lerp(h, 1 + noise(x / 22, z / 22) * 2.1, b.marsh);
  h = Math.max(h, 1.6 * m + h * 0.15 * (1 - b.marsh) - b.marsh * 2);
  h = lerp(h, 6, sstep(62, 38, hyp(x - VILLAGE.x, z - VILLAGE.z)));
  const ld = hyp((x - LAKE.x) * 0.92, z - LAKE.z) + noise(x / 45, z / 45) * 16; // 湖
  h = lerp(h, 2.2, sstep(150, 118, ld));
  h = lerp(h, -15 + noise(x / 20, z / 20) * 3, sstep(116, 62, ld));
  h = lerp(h, 3.2, sstep(34, 20, hyp(x - BRIDGE.x, z - BRIDGE.z)));
  if (z > 60) {
    const rd = Math.abs(x - riverX(z)) + noise(x / 15, z / 15) * 1.5;
    h = lerp(h, 1.5, sstep(24, 11, rd) * 0.8 * sstep(60, 95, z));
    h = lerp(h, -3.6, sstep(11, 5, rd));
  }
  return lerp(-20, h, m);
}
const H = new Float32Array(M * M),
  COL = new Float32Array(M * M * 3),
  GRASS = new Float32Array(M * M),
  FLOWER = new Float32Array(M * M),
  LAVA = new Float32Array(M * M);
function height(x, z) {
  if (x > 2000 || x < -2000) return dimH(x, z); // 地下と月// メッシュの三角形と一致する高さ
  const gx = clamp((x + HALF) / CELL, 0, N - 0.001),
    gz = clamp((z + HALF) / CELL, 0, N - 0.001),
    i = gx | 0,
    j = gz | 0,
    u = gx - i,
    v = gz - j,
    k = j * M + i;
  const a = H[k],
    b = H[k + 1],
    c = H[k + M],
    d = H[k + M + 1];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
const slopeAt = (x, z) => {
  const e = 2.5;
  return hyp(height(x + e, z) - height(x - e, z), height(x, z + e) - height(x, z - e)) / (2 * e);
};
const sampleG = (A, x, z) => A[clamp(Math.round((z + HALF) / CELL), 0, N) * M + clamp(Math.round((x + HALF) / CELL), 0, N)];
function biomeAt(x, z) {
  if (x > 2000 || x < -2000) return dimBiome(x, z);
  const h = height(x, z),
    b = weights(x, z);
  if (nearIsle(x, z)) return h < -0.6 ? 'sea' : b.volc > 0.5 ? 'volcano' : b.ice > 0.5 ? 'icev' : 'jungle';
  if (h < -0.6) return hyp(x, z) < 170 ? 'lake' : hyp(x - CITY.x, z - CITY.z) < 170 ? 'city' : 'sea';
  if (b.snow > 0.5 || h > 52) return 'snow';
  if (b.desert > 0.5) return 'desert';
  if (b.marsh > 0.5) return 'marsh';
  if (b.forest > 0.5) return 'forest';
  if (h < 2.4 && hyp(x, z) > 330) return 'beach';
  return 'meadow';
}
const BIOME_NAME = {
  lake: 'みなもの湖',
  sea: 'うみ',
  snow: 'しろがね山',
  desert: 'こがね砂丘',
  marsh: 'ほたる湿地',
  forest: 'こもれびの森',
  beach: 'なぎさ',
  meadow: 'さくら草原',
  sky: 'そらの小島',
  jungle: 'みどりの入り江',
  volcano: 'ほむら火山',
  icev: 'こおりの谷',
  city: 'みなもの都',
  home: 'おうち',
};

function buildHeights() {
  const pal = Object.fromEntries(
    Object.entries({
      g1: '#7fbd55',
      g2: '#589f4b',
      g3: '#aecb66',
      f1: '#4c9a45',
      f2: '#2f7d42',
      m1: '#5fa878',
      m2: '#3f8069',
      s: '#f2dfae',
      d1: '#f4cf8d',
      d2: '#e8b06d',
      w: '#f3f8ff',
      w2: '#c9dcf5',
      r: '#8f8c99',
      r2: '#6f6b7c',
      p: '#dcc08c',
      u1: '#e0d6a0',
      u2: '#4f8f8c',
      j1: '#5fb84a',
      j2: '#2f8f55',
      b1: '#5a4d55',
      b2: '#38303c',
      i1: '#d6efff',
      i2: '#8fc6ee',
      cy: '#e3bfa0',
    }).map(([k, v]) => [k, C(v)]),
  );
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) H[j * M + i] = rawHeight(i * CELL - HALF, j * CELL - HALF);
  const c = new T.Color();
  for (let j = 0; j < M; j++)
    for (let i = 0; i < M; i++) {
      const k = j * M + i,
        x = i * CELL - HALF,
        z = j * CELL - HALF,
        h = H[k],
        b = weights(x, z),
        n = fbm(x / 38, z / 38, 3),
        n2 = noise(x / 9, z / 9);
      if (h < -8 && hyp(x, z) > 620) {
        // 深い海の底は色だけ
        c.copy(pal.u1).lerp(pal.u2, clamp(0.85 + n * 0.5));
        c.lerp(pal.cy, 0.85 * sstep(215, 150, hyp(x - CITY.x, z - CITY.z)));
        COL.set([c.r, c.g, c.b], k * 3);
        continue;
      }
      const sl = hyp(H[k + (i < N ? 1 : 0)] - H[k - (i ? 1 : 0)], H[k + (j < N ? M : 0)] - H[k - (j ? M : 0)]) / (2 * CELL);
      c.copy(pal.g1)
        .lerp(pal.g2, clamp(0.4 + n * 1.3))
        .lerp(pal.g3, clamp(n2 * 0.5));
      const f = c
        .clone()
        .copy(pal.f1)
        .lerp(pal.f2, clamp(0.4 + n * 1.4));
      c.lerp(f, b.forest);
      f.copy(pal.m1).lerp(pal.m2, clamp(0.5 + n));
      c.lerp(f, b.marsh);
      f.copy(pal.d1).lerp(pal.d2, clamp(0.35 + n));
      c.lerp(f, b.desert);
      const isle = nearIsle(x, z);
      if (isle) {
        c.copy(pal.j1).lerp(pal.j2, clamp(0.45 + n * 1.5));
        c.lerp(f.copy(pal.i1).lerp(pal.i2, clamp(0.3 + n2)), b.ice);
        c.lerp(f.copy(pal.b1).lerp(pal.b2, clamp(0.5 + n * 1.4)), b.volc);
        const v = hyp(x - VOLC.x, z - VOLC.z);
        // 山はだを流れる溶岩と、火口の広場をかこむ溶岩の輪
        const an = Math.atan2(z - VOLC.z, x - VOLC.x),
          run = Math.abs(Math.sin(an * 3.5 + noise(x / 30, z / 30) * 2.2)) * v;
        LAVA[k] =
          b.volc *
          Math.max(
            sstep(5.5, 2.5, run) * sstep(34, 40, v) * sstep(104, 84, v),
            sstep(24.5, 26.5, v) * sstep(33.5, 31, v) * sstep(0.16, 0.3, Math.abs(Math.sin(an * 1.5))),
          );
        if (v < 26) c.lerp(f.set(Math.sin(v * 1.1) > 0.2 ? '#7d6468' : '#93777a'), 0.75 * sstep(26, 23, v));
      }
      const beach = sstep(3.1, 1.7, h + n) * (hyp(x, z) > 170 ? 1 : 0.75) * (1 - b.marsh * 0.8);
      c.lerp(pal.s, beach);
      const pd = b.marsh > 0.9 ? 9 : pathDist(x, z),
        plaza = sstep(17, 12, hyp(x - VILLAGE.x, z - VILLAGE.z) + n2 * 1.5),
        path = Math.max(sstep(3.6, 1.8, pd) * (h > 0.6 ? 1 : 0), plaza);
      c.lerp(pal.p, path * 0.9);
      const snow = isle ? 0 : clamp(sstep(20, 40, h + n * 14) * sstep(0.1, 0.5, b.snow) + sstep(50, 60, h));
      f.copy(pal.w).lerp(pal.w2, clamp(0.2 + n));
      c.lerp(f, snow);
      const rock = sstep(0.75, 1.05, sl + n2 * 0.12) * (1 - b.desert * 0.8) * (1 - Math.max(b.volc, b.ice));
      f.copy(pal.r).lerp(pal.r2, clamp(0.4 + n2));
      c.lerp(f, rock);
      if (h < 0) {
        f.copy(pal.u1).lerp(pal.u2, clamp(-h / 13));
        c.lerp(f, sstep(0.3, -1, h));
      }
      COL.set([c.r, c.g, c.b], k * 3);
      GRASS[k] =
        h > 1
          ? clamp(
              (1 - b.desert * 1.3) *
                (1 - snow * 1.5) *
                (1 - beach * 1.4) *
                (1 - path * 1.6) *
                (1 - rock * 1.5) *
                (1 - Math.max(b.volc, b.ice) * 1.4),
            )
          : 0;
      FLOWER[k] = GRASS[k] * clamp((1 - b.forest * 0.75) * sstep(-0.1, 0.35, noise(x / 24 + 40, z / 24)));
    }
}

const U = {
  stars: { value: 1 },
  time: { value: 0 },
  rt: { value: 0 },
  hero: { value: V3() },
  glow: { value: 0 },
  sunDir: { value: V3(0, 1, 0) },
  sunCol: { value: C('#fff') },
  zen: { value: C('#3f8fe0') },
  hor: { value: C('#cfeaf5') },
  night: { value: 0 },
  dusk: { value: 0 },
  rainbow: { value: 0 },
  fogD: { value: 0.0022 },
  season: { value: V3() }, // 夏・秋・冬の強さ（春は0）
  cloud: { value: 0 },
  data: { value: null },
  off: { value: new T.Vector2() }, // むかしの島にいるときの ずれ
  colMap: { value: null },
  cut: { value: new T.Vector4() }, // オロチの 剣で われた 海（線分と 半径）
  cutR: { value: 0 },
  yd: { value: V3() }, // ひらいている 夢の [x, z, 半径]
};
const SWC = { ax: 0, az: 0, bx: 0, bz: 0, r: 0 };
// われた 海の 道の 中か
function swIn(x, z, pad = 0) {
  if (!SWC.r) return false;
  const ux = SWC.bx - SWC.ax,
    uz = SWC.bz - SWC.az,
    k = Math.max(0, Math.min(1, ((x - SWC.ax) * ux + (z - SWC.az) * uz) / (ux * ux + uz * uz || 1)));
  return Math.hypot(x - SWC.ax - ux * k, z - SWC.az - uz * k) < SWC.r + pad;
}
const camWet = () => cam.position.y < 0 && !swIn(cam.position.x, cam.position.z);
const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
float caus(vec2 p,float t){vec2 q=p+vec2(vn(p*1.3+t*.6),vn(p*1.3-t*.5+9.))*1.4;float a=abs(vn(q*1.2+t*.3)-.5);return pow(1.-clamp(a*3.2,0.,1.),4.);}`;
const GLSL_DATA = `uniform highp sampler2D uData;uniform sampler2D uCol;uniform float uTime;uniform vec3 uHero;uniform vec2 uOff;
vec4 dataAt(vec2 w){return texture2D(uData,((w-uOff+${HALF}.)/${CELL}+.5)/${M}.);}
float hAt(vec2 w){vec2 g=clamp((w-uOff+${HALF}.)/${CELL},0.,${N}.-.001);ivec2 i=ivec2(g);vec2 f=g-vec2(i);float a=texelFetch(uData,i,0).r,b=texelFetch(uData,i+ivec2(1,0),0).r,c=texelFetch(uData,i+ivec2(0,1),0).r,d=texelFetch(uData,i+ivec2(1,1),0).r;
return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}`;
// 季節の色。g: 草や葉の量
// エルムが ぬった 季節の 地図。rgb: 夏・秋・冬、a: ぬった 強さ（島の まわり 1920m ぶん）
const SEN = 256,
  SEC_ = 1920,
  SEP = new Uint8Array(SEN * SEN * 4);
{
  const t = new T.DataTexture(SEP, SEN, SEN);
  t.magFilter = t.minFilter = T.LinearFilter;
  t.needsUpdate = true;
  U.seaMap = { value: t };
}
// その場所に ぬられた 季節（ぬられていなければ null）
const seasonAt = (x, z) => {
  const i = Math.floor((x / SEC_ + 0.5) * SEN),
    j = Math.floor((z / SEC_ + 0.5) * SEN);
  if (i < 0 || j < 0 || i >= SEN || j >= SEN) return null;
  const o = (j * SEN + i) * 4;
  if (SEP[o + 3] < 128) return null;
  const m = Math.max(SEP[o], SEP[o + 1], SEP[o + 2]);
  return m < 100 ? 0 : m == SEP[o] ? 1 : m == SEP[o + 1] ? 2 : 3;
};
const GLSL_SEASON = `uniform vec3 uSeason;uniform sampler2D uSeaMap;vec3 seaAt(vec2 p){vec4 m=texture2D(uSeaMap,p/${SEC_}.+.5);return uSeason*(1.-m.a)+m.rgb;}vec3 seasonal(vec3 c,float g,vec3 uS){float l=dot(c,vec3(.3,.6,.1));float pk=smoothstep(.0,.12,c.r-c.g);
c=mix(c,mix(c*vec3(.84,1.03,.74),vec3(.36,.66,.2)*(.12+l*1.25),pk),uS.x*g);c=mix(c,mix(vec3(1.5,.72,.2),vec3(1.5,.42,.2),pk)*(.05+l*.95),uS.y*g*.68);return mix(c,vec3(.93,.97,1.06)*(.66+l*.7),uS.z*g*.86);}`;
const bindU = (s) => {
  s.uniforms.uSeason = U.season;
  s.uniforms.uSeaMap = U.seaMap;
  s.uniforms.uTime = U.time;
  s.uniforms.uHero = U.hero;
  s.uniforms.uData = U.data;
  s.uniforms.uCol = U.colMap;
  s.uniforms.uGlow = U.glow;
  s.uniforms.uOff = U.off;
  s.uniforms.uYd = U.yd;
};
const SOFT_NORMAL = `float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;`;

function makeTerrain(scene) {
  buildHeights();
  const d = new Uint16Array(M * M * 4),
    c8 = new Uint8Array(M * M * 4),
    hf = T.DataUtils.toHalfFloat;
  for (let k = 0; k < M * M; k++) {
    d[k * 4] = hf(H[k]);
    d[k * 4 + 1] = hf(GRASS[k]);
    d[k * 4 + 2] = hf(FLOWER[k]);
    d[k * 4 + 3] = hf(LAVA[k]);
    for (let q = 0; q < 3; q++) c8[k * 4 + q] = 255 * Math.sqrt(clamp(COL[k * 3 + q]));
    c8[k * 4 + 3] = 255;
  }
  const dt = (U.data.value = new T.DataTexture(d, M, M, T.RGBAFormat, T.HalfFloatType));
  dt.magFilter = dt.minFilter = T.LinearFilter;
  dt.needsUpdate = true;
  const ct = (U.colMap.value = new T.DataTexture(c8, M, M));
  ct.magFilter = ct.minFilter = T.LinearFilter;
  ct.needsUpdate = true;
  const nor = new Float32Array(M * M * 3);
  for (let j = 0; j < M; j++)
    for (let i = 0; i < M; i++) {
      const k = j * M + i,
        a = H[k - (i ? 1 : 0)] - H[k + (i < N ? 1 : 0)],
        b = H[k - (j ? M : 0)] - H[k + (j < N ? M : 0)],
        l = hyp(a, 2 * CELL, b);
      nor.set([a / l, (2 * CELL) / l, b / l], k * 3);
    }
  const mat = new T.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (s) => {
    bindU(s);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;' + GLSL_DATA + GLSL_NOISE + GLSL_SEASON)
      .replace(
        '#include <emissivemap_fragment>',
        'if(vW.x-uOff.x>400.&&vW.z<-300.){float lv=dataAt(vW.xz).a;totalEmissiveRadiance+=lv*vec3(2.6,.55,.07)*(.65+.7*vn(vW.xz*.7+uTime*.25));}',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    if(vW.y>0.&&(vW.x-uOff.x<450.||vW.z>-330.)){vec3 uS=seaAt(vW.xz);diffuseColor.rgb=seasonal(diffuseColor.rgb,clamp(dataAt(vW.xz).g*1.5,uS.z*.45,1.),uS);}
    float n1=vn(vW.xz*1.7),n2=vn(vW.xz*.35);diffuseColor.rgb*=.86+.16*n1+.14*n2;
    if(vW.y<0.){float c=caus(vW.xz*.45,uTime);diffuseColor.rgb*=1.+c*.9*smoothstep(0.,-1.2,vW.y)*max(smoothstep(-22.,-4.,vW.y),.26*(1.-smoothstep(110.,190.,distance(vW.xz,vec2(-640.,-560.)))));}diffuseColor.rgb*=1.-.28*smoothstep(.55,.0,abs(vW.y-.12));`,
      );
  };
  const g = new T.Group(),
    Q = 50,
    S = N / Q;
  // 地面の 三角形: こまかい・半分・5分の1。遠い区画ほど あらくする
  const edgeV = (e, i, n) => [i, (n - 1) * n + i, i * n, i * n + n - 1][e],
    lodIx = [1, 2, 5].map((s) => {
      const n = Q + 1,
        ix = [];
      for (let j = 0; j < Q; j += s)
        for (let i = 0; i < Q; i += s) {
          const v = j * n + i;
          ix.push(v, v + n * s, v + s, v + s, v + n * s, v + n * s + s);
        }
      for (let e = 0; e < 4; e++)
        for (let i = 0; i < Q; i += s) {
          const a = edgeV(e, i, n),
            b = edgeV(e, i + s, n),
            a2 = n * n + e * n + i,
            b2 = a2 + s;
          e == 1 || e == 2 ? ix.push(a, a2, b, b, a2, b2) : ix.push(a, b, a2, b, b2, a2);
        }
      return new T.Uint16BufferAttribute(ix, 1);
    });
  for (let b = 0; b < S; b++)
    for (let a = 0; a < S; a++) {
      // さいごの 4辺ぶんは、あらい地面との すきまを ふさぐ すそ
      const n = Q + 1,
        nv = n * n + 4 * n,
        p = new Float32Array(nv * 3),
        q = new Float32Array(nv * 3),
        c = new Float32Array(nv * 3);
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const I = a * Q + i,
            J = b * Q + j,
            k = J * M + I,
            o = (j * n + i) * 3;
          p[o] = I * CELL - HALF;
          p[o + 1] = H[k];
          p[o + 2] = J * CELL - HALF;
          for (let e = 0; e < 3; e++) {
            q[o + e] = nor[k * 3 + e];
            c[o + e] = COL[k * 3 + e];
          }
        }
      for (let e = 0; e < 4; e++)
        for (let i = 0; i < n; i++) {
          const v = edgeV(e, i, n) * 3,
            o = (n * n + e * n + i) * 3;
          for (const A of [p, q, c]) for (let z = 0; z < 3; z++) A[o + z] = A[v + z];
          p[o + 1] -= 3;
        }
      const G = new T.BufferGeometry();
      G.setAttribute('position', new T.BufferAttribute(p, 3));
      G.setAttribute('normal', new T.BufferAttribute(q, 3));
      G.setAttribute('color', new T.BufferAttribute(c, 3));
      G.setIndex(lodIx[0]);
      const lod = [G];
      for (const k of [1, 2]) {
        const g2 = new T.BufferGeometry();
        for (const s in G.attributes) g2.setAttribute(s, G.attributes[s]);
        g2.setIndex(lodIx[k]);
        lod.push(g2);
      }
      const me = new T.Mesh(G, mat);
      me.receiveShadow = true;
      me.matrixAutoUpdate = false;
      me.userData = { x: (a + 0.5) * Q * CELL - HALF, z: (b + 0.5) * Q * CELL - HALF, lod };
      g.add(me);
    }
  scene.add(g);
  terrainG = g;
}
let terrainG;

function makeSky(scene) {
  const m = new T.Mesh(
    new T.SphereGeometry(1500, 32, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        t: U.time,
        sun: U.sunDir,
        sc: U.sunCol,
        zen: U.zen,
        hor: U.hor,
        night: U.night,
        dusk: U.dusk,
        rb: U.rainbow,
        cl: U.cloud,
        st: U.stars,
      },
      vertexShader: `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999999;}`,
      fragmentShader: `varying vec3 d;uniform float t,night,dusk,rb,cl,st;uniform vec3 sun,sc,zen,hor;${GLSL_NOISE}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,zen,pow(smoothstep(0.,.75,y),.62));
    float s=max(dot(v,sun),0.);c+=sc*(pow(s,6.)*.12+pow(s,60.)*.35)*(1.-night)+sc*smoothstep(.9992,.9996,s)*6.*(1.-night);
    c=mix(c,vec3(1.,.52,.38),dusk*pow(max(dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(sun.x,0.,sun.z))),0.),3.)*smoothstep(.45,0.,y)*.75);
    float m=max(dot(v,-sun),0.);c+=night*vec3(.75,.85,1.)*(smoothstep(.9985,.999,m)*1.6+pow(m,90.)*.25);
    if(night>.02&&v.y>0.){vec2 q=v.xz/(1.+v.y)*150.;vec2 i=floor(q);float h=h21(i);vec2 f=fract(q)-.5-(vec2(h21(i+3.),h21(i+7.))-.5)*.6;c+=st*night*step(.93,h)*smoothstep(.13,.0,length(f))*(1.3+sin(t*2.+h*90.))*smoothstep(.02,.25,v.y);
      vec2 a=v.xz/(v.y+.25);float r=smoothstep(.45,.0,abs(a.y+.9+sin(a.x*1.7+t*.08)*.35))*vn(vec2(a.x*9.+t*.25,1.));c+=night*r*mix(vec3(.1,.9,.55),vec3(.55,.3,.95),vn(a*2.))*.32;}
    if(v.y>.01){vec2 p=v.xz/(v.y+.12)*1.15+t*.006;float n=fb(p+fb(p*1.7)*.5);float k=smoothstep(.47-cl*.3,.72-cl*.22,n)*smoothstep(.01,.2,v.y);float l=smoothstep(.45,.85,fb(p+normalize(sun.xz+.001)*.12));
      vec3 w=mix(vec3(1.02,1.03,1.06),vec3(.72,.79,.92),l);w=mix(w,mix(vec3(1.15,.72,.62),vec3(.6,.5,.75),l),dusk);w=mix(w,vec3(.12,.17,.32),night);c=mix(c,w,k*.9);}
    if(rb>0.){float a=acos(clamp(dot(v,normalize(vec3(-sun.x,-.18,-sun.z))),-1.,1.));float x=(a-.70)/.075;if(x>0.&&x<1.)c+=rb*.4*(1.-night)*sin(x*3.14)*clamp(abs(fract((1.-x)*.8+vec3(0.,.666,.333))*6.-3.)-1.,0.,1.);}
    gl_FragColor=vec4(c,1.);}`,
    }),
  );
  m.renderOrder = 1; // いちばん おくの空は さいごに。ものに かくれる所は ぬらない
  m.frustumCulled = false;
  scene.add(m);
  return m;
}

function makeWater(scene) {
  const g = new T.PlaneGeometry(3400, 3400).rotateX(-Math.PI / 2);
  const m = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      uniforms: {
        uData: U.data,
        uCol: U.colMap,
        uOff: U.off,
        uTime: U.time,
        uHero: U.hero,
        sun: U.sunDir,
        sc: U.sunCol,
        zen: U.zen,
        hor: U.hor,
        night: U.night,
        fd: U.fogD,
        rip: { value: 0 },
        cut: U.cut,
        cutR: U.cutR,
      },
      vertexShader: `varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `varying vec3 w;uniform vec3 sun,sc,zen,hor;uniform float night,fd,rip,cutR;uniform vec4 cut;${GLSL_DATA}${GLSL_NOISE}
    float wv(vec2 p){float t=uTime;return vn(p*.22+t*.22)*1.2+vn(p*.55-t*vec2(.35,.2))*.55+vn(p*1.5+t*vec2(.5,-.6))*.2;}
    void main(){if(cutR>0.){vec2 ab=cut.zw-cut.xy,q=w.xz-cut.xy;if(length(q-ab*clamp(dot(q,ab)/max(dot(ab,ab),.001),0.,1.))<cutR)discard;}vec3 V=cameraPosition-w;float D=length(V);V/=D;float dep=max(abs(w.x-uOff.x),abs(w.z))<${HALF - 2}.?-dataAt(w.xz).r:20.;
    float e=.35;float a=wv(w.xz),k=.32/(1.+D*.012);float r=length(w.xz-uHero.xz);float rg=rip*sin(r*5.-uTime*8.)*exp(-r*.75)*.25*smoothstep(.2,1.5,r);
    vec3 n=normalize(vec3((a-wv(w.xz+vec2(e,0.)))*k+rg,.35,(a-wv(w.xz+vec2(0.,e)))*k+rg));
    bool below=cameraPosition.y<w.y;vec3 day=mix(vec3(.18,.78,.74),vec3(.015,.24,.42),1.-exp(-max(dep,0.)*.17));vec3 c=mix(day,day*vec3(.12,.2,.42),night);
    if(below){gl_FragColor=vec4(mix(vec3(.35,.85,.9),hor,.4)*(1.-night*.75)+pow(max(n.x*3.+.4,0.),3.)*.15,.55);return;}
    float f=pow(1.-max(dot(n,V),0.),4.);vec3 R=reflect(-V,n);vec3 sky=mix(hor,zen,smoothstep(0.,.7,abs(R.y)));c=mix(c,sky,clamp(f*.85+.06,0.,.9));
    vec3 L=night>.5?-sun:sun;c+=sc*pow(max(dot(R,L),0.),220.)*(night>.5?.7:2.4);
    float fo=smoothstep(.55,.0,dep+(vn(w.xz*1.4+uTime*.25)-.5)*.5);float band=smoothstep(.12,.0,abs(fract(dep*.55-uTime*.12)-.5)-.02)*smoothstep(1.8,.3,dep)*vn(w.xz*.9);c=mix(c,vec3(1.)*(1.-night*.7),clamp(fo*.75+band*.55,0.,1.));
    float al=clamp(.38+dep*.17+f*.4+fo*.4,0.,.95)*smoothstep(-.12,.05,dep);float fog=1.-exp(-fd*fd*D*D);gl_FragColor=vec4(mix(c,hor,fog),mix(al,1.,fog));}`,
    }),
  );
  m.renderOrder = 2;
  scene.add(m);
  return m;
}

// 草と花: プレイヤーのまわりに敷きつめて追従する
function makeGrass(scene, count, R) {
  const inst = (geo, n, sd) => {
    const r = rng(sd),
      a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) a.set([r() * R * 2, r() * R * 2, r(), r()], i * 4);
    const g = new T.InstancedBufferGeometry();
    for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
    g.setAttribute('inst', new T.InstancedBufferAttribute(a, 4));
    g.instanceCount = n;
    return g;
  };
  const mk = (geo, flower) => {
    const mat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true });
    mat.customProgramCacheKey = () => 'grass' + flower;
    mat.onBeforeCompile = (s) => {
      bindU(s);
      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute vec4 inst;uniform vec3 uYd;varying vec3 vC;' + GLSL_DATA + GLSL_SEASON,
        )
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
        .replace(
          '#include <begin_vertex>',
          `vec2 o=mod(inst.xy-uHero.xz,${2 * R}.)-${R}.;vec2 wp=uHero.xz+o;vec4 dd=dataAt(wp);vec3 uS=seaAt(wp);float keep=${flower ? 'step(inst.z*.9+.08,dd.b*(1.-uS.z*.9))' : 'smoothstep(.25,.75,dd.g-inst.z*.3)'};
        if(uYd.z>.1)keep*=smoothstep(uYd.z-1.5,uYd.z+1.,length(wp-uYd.xy));float dist=length(o);float sc=keep*smoothstep(${R}.,${(R * 0.72) | 0}.,dist)*(${flower ? '.75+inst.w*.6' : '.65+inst.w*.8'});float an=inst.w*47.;vec3 p=position;p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz;p*=sc;
        float hy=p.y;float w=sin(uTime*1.7+wp.x*.22+wp.y*.17)*.5+sin(uTime*3.1+wp.x*.7)*.2;p.xz+=vec2(.45,.25)*w*hy*hy${flower ? '*.6' : ''};
        vec2 away=o/max(dist,.01);float push=smoothstep(1.3,.2,dist)*step(abs(uHero.y-hAt(wp)),1.5);p.xz+=away*push*hy*1.1;p.y*=1.-push*.6;
        vec3 transformed=vec3(wp.x+p.x,hAt(wp)+p.y-.03+(sc<.02?-5.:0.),wp.y+p.z);vec3 base=pow(texture2D(uCol,((wp-uOff+${HALF}.)/${CELL}+.5)/${M}.).rgb,vec3(2.));if(wp.x-uOff.x<450.||wp.y>-330.)base=seasonal(base,1.,uS);
        vC=${flower ? `position.y>.3?(inst.w<.3?vec3(1.,.5,.68):inst.w<.55?vec3(1.,.86,.3):inst.w<.8?vec3(1.,.98,.95):vec3(.62,.55,1.))*color:base*.9` : 'base*mix(.7,1.16,position.y/.62)+vec3(.05,.04,.01)*inst.z*position.y'};`,
        );
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vC;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb*=vC;')
        .replace('#include <normal_fragment_begin>', SOFT_NORMAL);
    };
    return mat;
  };
  const tri = (P, col) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute(
      'normal',
      new T.Float32BufferAttribute(
        P.map((_, i) => (i % 3 == 1 ? 1 : 0)),
        3,
      ),
    );
    g.setAttribute('color', new T.Float32BufferAttribute(col || P.map(() => 1), 3));
    return g;
  };
  const P = [];
  for (let b = 0; b < 4; b++) {
    const a = b * 1.7,
      ox = Math.cos(a * 2.3) * 0.16,
      oz = Math.sin(a * 3.1) * 0.16,
      dx = Math.cos(a) * 0.034,
      dz = Math.sin(a) * 0.034,
      h = 0.36 + (0.18 * ((b * 7) % 3)) / 2,
      lx = -dz * 4,
      lz = dx * 4,
      v = [
        [-1, 0, 0],
        [1, 0, 0],
        [-0.7, 0.55, 0.35],
        [0.7, 0.55, 0.35],
        [0, 1, 1],
      ].map(([s, y, l]) => [ox + dx * s + lx * l, y * h, oz + dz * s + lz * l]);
    for (const i of [0, 1, 2, 1, 3, 2, 2, 3, 4]) P.push(...v[i]);
  }
  const F = [],
    FC = [];
  F.push(-0.012, 0, 0, 0.012, 0, 0, 0, 0.4, 0);
  FC.push(1, 1, 1, 1, 1, 1, 1, 1, 1);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU,
      q = [
        [0, 0],
        [a - 0.5, 0.1],
        [a, 0.16],
        [a, 0.16],
        [a + 0.5, 0.1],
        [0, 0],
      ];
    for (const [t, r] of q) {
      F.push(Math.cos(t) * r, 0.42 + r * 0.25, Math.sin(t) * r);
      const c = r ? 1 : 0.8;
      FC.push(c, c, c);
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU,
      b = ((i + 1) / 5) * TAU;
    F.push(0, 0.47, 0, Math.cos(a) * 0.04, 0.445, Math.sin(a) * 0.04, Math.cos(b) * 0.04, 0.445, Math.sin(b) * 0.04);
    FC.push(1.2, 0.8, 0.3, 1.2, 0.8, 0.3, 1.2, 0.8, 0.3);
  }
  // 区画ごとに 分けて、カメラに うつる分だけ 描く（karui.js の cullGrass）
  const cells = (geo, mat, n, q) => {
    const G = new T.Group(),
      a = geo.attributes.inst.array,
      w = (R * 2) / q,
      L = range(q * q).map(() => []);
    for (let i = 0; i < n; i++) L[Math.min(q - 1, (a[i * 4] / w) | 0) + q * Math.min(q - 1, (a[i * 4 + 1] / w) | 0)].push(i);
    L.forEach((l, i) => {
      const g = new T.InstancedBufferGeometry(),
        b = new Float32Array(l.length * 4);
      for (const k in geo.attributes) if (k != 'inst') g.setAttribute(k, geo.attributes[k]);
      l.forEach((e, j) => b.set(a.subarray(e * 4, e * 4 + 4), j * 4));
      g.setAttribute('inst', new T.InstancedBufferAttribute(b, 4));
      g.instanceCount = l.length;
      const m = new T.Mesh(g, mat);
      m.frustumCulled = false;
      m.receiveShadow = true;
      m.userData = { x: ((i % q) + 0.5) * w, z: (((i / q) | 0) + 0.5) * w, n: l.length };
      G.add(m);
    });
    G.userData = { R, w, n };
    scene.add(G);
    return G;
  };
  return [
    cells(inst(tri(P), count, 5), mk(0, false), count, 6),
    cells(inst(tri(F, FC), (count / 7) | 0, 9), mk(0, true), (count / 7) | 0, 3),
  ];
}

// ---- 部品を1つのジオメトリにまとめる ----
function part(geo, o = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(),
    n = g.attributes.position.count,
    p = g.attributes.position,
    a = C(o.c || '#fff'),
    b = C(o.t || o.c || '#fff'),
    col = new Float32Array(n * 3);
  g.computeBoundingBox();
  const y0 = g.boundingBox.min.y,
    y1 = g.boundingBox.max.y,
    k = o.k || 1;
  for (let i = 0; i < n; i++) {
    const t = clamp((p.getY(i) - y0) / (y1 - y0 || 1));
    col.set([lerp(a.r, b.r, t) * k, lerp(a.g, b.g, t) * k, lerp(a.b, b.b, t) * k], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const uv = new Float32Array(n * 2).fill(o.uvk ?? 0.02); // 0.04: 針葉、0.055: 葉（季節で色が変わる）
  if (!o.uv) g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  const s = o.s ?? 1,
    m = new T.Matrix4().compose(
      V3(...(o.p || [0, 0, 0])),
      new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]))),
      Array.isArray(s) ? V3(...s) : V3(s, s, s),
    );
  g.applyMatrix4(m);
  return g;
}
function merge(list) {
  const g = new T.BufferGeometry();
  for (const [k, s] of [
    ['position', 3],
    ['normal', 3],
    ['color', 3],
    ['uv', 2],
  ]) {
    const a = new Float32Array(list.reduce((t, q) => t + q.attributes[k].array.length, 0));
    let o = 0;
    for (const q of list) {
      a.set(q.attributes[k].array, o);
      o += q.attributes[k].array.length;
    }
    g.setAttribute(k, new T.BufferAttribute(a, s));
  }
  return g;
}
let LQ = 1; // かるい形を つくるときだけ 1 より小さい
const lqn = (n) => (LQ == 1 ? n : Math.max(Math.min(n, 6), Math.round(n * LQ)));
const sph = (r, a = 14, b = 10) => new T.SphereGeometry(r, lqn(a), lqn(b)),
  cyl = (a, b, h, n = 10, m = 1) => new T.CylinderGeometry(a, b, h, lqn(n), m),
  cone = (r, h, n = 12) => new T.ConeGeometry(r, h, lqn(n)),
  box = (x, y, z) => new T.BoxGeometry(x, y, z),
  tor = (r, t, a = 8, b = 28, arc) => new T.TorusGeometry(r, t, lqn(a), lqn(b), arc);
function rockGeo(seed, r = 1) {
  const g = new T.IcosahedronGeometry(r, 2),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      k = 1 + 0.3 * noise(x * 1.3 + seed, z * 1.3 + y * 1.7);
    p.setXYZ(i, x * k, y * k * 0.8, z * k);
  }
  g.computeVertexNormals();
  return g;
}
const leafR = rng(77);
// 葉カードをふわっと球状に。lite は遠くの木に使う、大きめの葉を少しだけつけた形
function leaves(cx, cy, cz, rad, n, c0, c1, size, flat = 0.8, lite = false) {
  if (lite) (n = Math.round(n * 0.4)), (size *= 1.5);
  const out = [],
    a = C(c0),
    b = C(c1);
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n,
      q = Math.sqrt(1 - y * y),
      t = i * 2.39996,
      d = V3(Math.cos(t) * q, y, Math.sin(t) * q),
      g = new T.PlaneGeometry(size, size).toNonIndexed(),
      k = rad * (0.72 + leafR() * 0.36);
    g.lookAt(d.clone().add(V3(leafR() - 0.5, leafR() - 0.5, leafR() - 0.5).multiplyScalar(1.5)));
    g.rotateY((leafR() - 0.5) * 0.8);
    g.translate(cx + d.x * k, cy + d.y * k * flat, cz + d.z * k);
    const nn = d
        .clone()
        .multiplyScalar(0.9)
        .add(V3(0, 0.25, 0))
        .normalize(),
      m = clamp(y * 0.5 + 0.5 + (leafR() - 0.5) * 0.35),
      col = [],
      no = [];
    for (let v = 0; v < 6; v++) {
      col.push(lerp(a.r, b.r, m), lerp(a.g, b.g, m), lerp(a.b, b.b, m));
      no.push(nn.x, nn.y, nn.z);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(no, 3));
    out.push(g);
  }
  out.push(
    part(lite ? sph(rad * 0.74, 6, 4) : sph(rad * 0.74, 8, 6), { uvk: 0.055, c: c0, t: c1, p: [cx, cy, cz], s: [1, flat, 1] }),
  );
  return out;
}
function leafTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d'),
    r = rng(3);
  for (let i = 0; i < 26; i++) {
    const a = r() * TAU,
      d = Math.sqrt(r()) * 44,
      v = (195 + r() * 60) | 0;
    g.save();
    g.translate(64 + Math.cos(a) * d, 64 + Math.sin(a) * d);
    g.rotate(r() * TAU);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.beginPath();
    g.ellipse(0, 0, 15, 8.5, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  g.fillStyle = '#fff';
  g.fillRect(0, 118, 10, 10);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
let propMat, glowMat;
function makeMats() {
  const mk = (glow) => {
    const m = new T.MeshLambertMaterial({ map: leafTexture(), alphaTest: 0.4, side: T.DoubleSide, vertexColors: true });
    m.onBeforeCompile = (s) => {
      bindU(s);
      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform float uTime;varying float vMain;varying vec3 vSe;' + GLSL_SEASON,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
    vMain=1.;
    #ifdef USE_INSTANCING
    vSe=seaAt(instanceMatrix[3].xz);
    if(instanceMatrix[3].x>450.&&instanceMatrix[3].z<-330.)vMain=0.;
    {float k=max(position.y-1.,0.)*.03;float q=instanceMatrix[3].x*.13+instanceMatrix[3].z*.09;transformed.x+=k*sin(uTime*1.3+q);transformed.z+=k*.7*sin(uTime*1.7+q);if(uv.x>.06){transformed+=.05*sin(uTime*2.6+position*3.+q);}}
    #else
    vSe=seaAt(modelMatrix[3].xz);
    #endif`,
        );
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vMain;varying vec3 vSe;' + GLSL_SEASON)
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\nif(vMapUv.x>.035&&vMain>.5){vec3 sc=seasonal(diffuseColor.rgb,1.,vSe);diffuseColor.rgb=mix(diffuseColor.rgb,sc,mix(vSe.z*.7,1.,lf));}',
        )
        .replace('#include <normal_fragment_begin>', SOFT_NORMAL)
        .replace(
          '#include <map_fragment>',
          'vec4 tx=texture2D(map,vMapUv);diffuseColor*=vec4(tx.rgb/max(tx.a,.05),tx.a);float lf=step(.047,vMapUv.x);',
        );
      if (glow)
        s.fragmentShader = s.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uGlow;')
          .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vColor.rgb*(.12+uGlow*1.5);');
    };
    if (glow) m.customProgramCacheKey = () => 'glow';
    return m;
  };
  propMat = mk(false);
  glowMat = mk(true);
}
const coneT = (r, h, y, c, t, n = 18) => {
  const g = cone(r, h, n),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < 0) {
      const a = Math.atan2(p.getZ(i), p.getX(i)),
        k = 1 + 0.16 * Math.sin(a * 7) + 0.06 * Math.sin(a * 13);
      p.setXYZ(i, p.getX(i) * k, p.getY(i) - 0.16 * h * Math.abs(Math.sin(a * 3.5)), p.getZ(i) * k);
    }
  }
  g.computeVertexNormals();
  return part(g, { c, t, p: [0, y, 0], uvk: 0.04 });
};
const bend = (g, k) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setX(i, p.getX(i) + k * y * y);
  }
  g.computeVertexNormals();
  return g;
};
function propGeos() {
  const bark = '#7a5646',
    bark2 = '#a07a5c';
  const tree = (c0, c1, tr = bark, lite = false) =>
    merge([
      part(cyl(0.17, 0.36, 3.2, lite ? 5 : 9).translate(0, 1.6, 0), { c: tr, t: bark2 }),
      part(cyl(0.08, 0.15, 1.8, lite ? 4 : 7), { c: tr, p: [0.6, 2.9, 0.1], r: [0, 0, -0.8] }),
      part(cyl(0.08, 0.15, 1.7, lite ? 4 : 7), { c: tr, p: [-0.55, 3, -0.1], r: [0.2, 0, 0.8] }),
      ...leaves(0, 4.6, 0, 1.75, 62, c0, c1, 1.35, 0.8, lite),
      ...leaves(1.45, 3.9, 0.3, 1.2, 38, c0, c1, 1.15, 0.8, lite),
      ...leaves(-1.4, 4, -0.35, 1.25, 38, c0, c1, 1.15, 0.8, lite),
      ...leaves(0.1, 4, 1.35, 1.05, 28, c0, c1, 1.1, 0.8, lite),
      ...leaves(-0.1, 4.1, -1.35, 1.05, 28, c0, c1, 1.1, 0.8, lite),
    ]);
  const pine = (c, t, n = 18) =>
    merge([
      part(cyl(0.16, 0.32, 2.2, n > 9 ? 8 : 5).translate(0, 1.1, 0), { c: '#5f4438', t: '#7e5c48' }),
      coneT(2, 2.6, 2.7, c, t, n),
      coneT(1.65, 2.4, 4.1, c, t, n),
      coneT(1.25, 2.1, 5.4, c, t, n),
      coneT(0.8, 1.9, 6.6, c, t, n),
    ]);
  const frond = (i) => {
    const g = new T.PlaneGeometry(0.75, 2.9, 2, 7).translate(0, 1.45, 0),
      p = g.attributes.position;
    for (let q = 0; q < p.count; q++) {
      const y = p.getY(q) / 2.9,
        x = p.getX(q);
      p.setXYZ(
        q,
        x * Math.sin(Math.min(1, y * 1.15 + 0.12) * Math.PI) * 1.1,
        0.7 * Math.sin(y * 2.1) - y * y * 1.7 - Math.abs(x) * 0.6,
        y * 2.7,
      );
    }
    g.computeVertexNormals();
    return part(g, { c: '#2f9a55', t: '#8ed052', p: [1.05, 5.2, 0], r: [0, (i / 9) * TAU, 0] });
  };
  const fern = () => {
    const L = [];
    for (let i = 0; i < 9; i++) {
      const g = new T.PlaneGeometry(0.5, 1.7, 2, 5).translate(0, 0.85, 0),
        p = g.attributes.position;
      for (let q = 0; q < p.count; q++) {
        const y = p.getY(q) / 1.7;
        p.setXYZ(q, p.getX(q) * Math.sin(Math.min(1, y + 0.15) * Math.PI) * 1.3, 1.5 * Math.sin(y * 2.2) - y * 0.35, y * 1.5);
      }
      g.computeVertexNormals();
      L.push(part(g, { c: '#1f7d45', t: '#8fdc62', r: [0, (i / 9) * TAU, 0] }));
    }
    L.push(part(sph(0.2, 7, 5), { c: '#ff6f9c', t: '#ffd0a8', p: [0, 0.5, 0] }));
    return merge(L);
  };
  const crystals = (a, b, n, k) =>
    merge(
      Array.from({ length: n }, (_, i) =>
        part(new T.OctahedronGeometry(0.42 - i * 0.04), {
          c: a,
          t: b,
          k,
          p: [Math.cos(i * 2.4) * 0.35 * Math.min(i, 1), 0.6 - i * 0.07, Math.sin(i * 2.4) * 0.35 * Math.min(i, 1)],
          r: [Math.sin(i * 2.4) * 0.45 * Math.min(i, 1), i, -Math.cos(i * 2.4) * 0.45 * Math.min(i, 1)],
          s: [1, 2.6, 1],
        }),
      ),
    );
  const basalt = () =>
    merge(
      Array.from({ length: 7 }, (_, i) =>
        part(cyl(0.42, 0.44, 1.4 + ((i * 5) % 7) * 0.35, 6), {
          c: '#2f2935',
          t: '#75666f',
          p: [Math.cos(i * 1.05) * 0.78 * Math.min(i, 1), 0.6 + ((i * 5) % 7) * 0.17, Math.sin(i * 1.05) * 0.78 * Math.min(i, 1)],
        }),
      ),
    );
  const mush = (cap, cap2, lite = false) => {
    const L = [
      part(cyl(0.2, 0.32, 1.5, lite ? 6 : 11).translate(0, 0.75, 0), { c: '#e9dccb', t: '#fff6e8' }),
      part(new T.SphereGeometry(1, lite ? 10 : 18, lite ? 4 : 8, 0, TAU, 0, 1.6), {
        c: cap,
        t: cap2,
        p: [0, 1.35, 0],
        s: [1, 0.75, 1],
      }),
      part(cyl(0.97, 0.3, 0.16, lite ? 10 : 18), { c: '#f7e6d6', p: [0, 1.3, 0] }),
    ];
    if (!lite)
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          u = 0.45 + (i % 3) * 0.3;
        L.push(
          part(sph(0.13, 6, 4), {
            c: '#fffaf0',
            p: [Math.sin(a) * Math.sin(u) * 0.99, 1.35 + 0.75 * Math.cos(u), Math.cos(a) * Math.sin(u) * 0.99],
            s: [1, 0.5, 1],
          }),
        );
      }
    return merge(L);
  };
  return {
    fern: { g: fern(), far: 200, r: 0, sh: 1 },
    icecry: { g: crystals('#5fb4f0', '#f2fcff', 6, 1.15), far: 320, r: 0.6, sh: 1 },
    basalt: { g: basalt(), far: 320, r: 1.1, sh: 1 },
    sakura: {
      g: tree('#f593b4', '#ffe0ea', '#6b4a48'),
      lite: tree('#f593b4', '#ffe0ea', '#6b4a48', true),
      far: 480,
      r: 0.45,
      sh: 1,
    },
    oak: { g: tree('#3f8a3c', '#a4d455'), lite: tree('#3f8a3c', '#a4d455', bark, true), far: 480, r: 0.45, sh: 1 },
    aut: { g: tree('#cf7a2c', '#ffd15c'), lite: tree('#cf7a2c', '#ffd15c', bark, true), far: 480, r: 0.45, sh: 1 },
    pine: { g: pine('#1f6a4a', '#5fb06a'), lite: pine('#1f6a4a', '#5fb06a', 8), far: 480, r: 0.45, sh: 1 },
    snowpine: { g: pine('#4f8a86', '#f7fbff'), lite: pine('#4f8a86', '#f7fbff', 8), far: 520, r: 0.45, sh: 1 },
    palm: {
      g: merge([
        part(bend(cyl(0.13, 0.24, 5.2, 8, 5).translate(0, 2.6, 0), 0.038), { c: '#93704e', t: '#c79f6f' }),
        ...Array.from({ length: 9 }, (_, i) => frond(i)),
        ...[0, 2, 4].map((a) =>
          part(sph(0.17, 7, 5), { c: '#7a4f33', p: [1.05 + 0.22 * Math.cos(a), 4.98, 0.22 * Math.sin(a)] }),
        ),
      ]),
      far: 460,
      r: 0.35,
      sh: 1,
    },
    cactus: {
      g: merge([
        part(new T.CapsuleGeometry(0.36, 2, 3, 10), { c: '#3f8f5c', t: '#7cc276', p: [0, 1.3, 0] }),
        part(new T.CapsuleGeometry(0.2, 0.8, 2, 8), { c: '#3f8f5c', t: '#7cc276', p: [0.72, 1.75, 0] }),
        part(new T.CapsuleGeometry(0.18, 0.35, 2, 8), { c: '#4a9860', p: [0.45, 1.3, 0], r: [0, 0, 1.57] }),
        part(new T.CapsuleGeometry(0.19, 0.6, 2, 8), { c: '#3f8f5c', t: '#7cc276', p: [-0.65, 1.4, 0] }),
        part(new T.CapsuleGeometry(0.17, 0.3, 2, 8), { c: '#4a9860', p: [-0.42, 1.05, 0], r: [0, 0, 1.57] }),
        ...[0, 1, 2, 3, 4].map((i) =>
          part(sph(0.13, 6, 4), { c: '#ff6f9c', p: [Math.cos(i * 1.256) * 0.13, 2.7, Math.sin(i * 1.256) * 0.13] }),
        ),
      ]),
      far: 300,
      r: 0.45,
      sh: 1,
    },
    rock: {
      g: merge([
        part(rockGeo(3), { c: '#77747f', t: '#b7b5bb' }),
        part(rockGeo(8, 0.5), { c: '#77747f', t: '#b0aeb6', p: [0.95, -0.15, 0.45] }),
      ]),
      far: 340,
      r: 1,
      sh: 1,
    },
    drock: {
      g: merge([
        part(rockGeo(5), { c: '#c4824f', t: '#f0c084' }),
        part(rockGeo(12, 0.6), { c: '#c4824f', t: '#eab679', p: [-0.8, -0.1, 0.5] }),
      ]),
      far: 340,
      r: 1,
      sh: 1,
    },
    bush: {
      g: merge([
        ...leaves(0, 0.5, 0, 0.72, 26, '#3f8a3c', '#9bd05a', 0.7),
        ...leaves(0.6, 0.38, 0.2, 0.48, 15, '#3f8a3c', '#9bd05a', 0.55),
      ]),
      far: 170,
      r: 0,
      sh: 1,
    },
    pbush: {
      g: merge([
        ...leaves(0, 0.5, 0, 0.72, 26, '#4a8f4a', '#ffa9c6', 0.7),
        ...leaves(-0.55, 0.4, 0.25, 0.5, 16, '#4a8f4a', '#fff0f5', 0.55),
      ]),
      far: 170,
      r: 0,
      sh: 1,
    },
    mush: { g: mush('#d8433f', '#ff8a6b'), lite: mush('#d8433f', '#ff8a6b', true), far: 260, r: 0.4, sh: 1 },
    glow: { g: mush('#2fc7c2', '#9dfbe6'), lite: mush('#2fc7c2', '#9dfbe6', true), far: 260, r: 0.3, sh: 0, glow: 1 },
    glow2: { g: mush('#8a5cf0', '#ffb0f2'), lite: mush('#8a5cf0', '#ffb0f2', true), far: 260, r: 0.3, sh: 0, glow: 1 },
    reed: {
      g: merge(
        [0, 1, 2, 3, 4, 5].flatMap((i) => {
          const x = Math.cos(i * 2.2) * 0.3,
            z = Math.sin(i * 1.7) * 0.3,
            h = 1.3 + (i % 3) * 0.3;
          const L = [
            part(cone(0.045, h, 4).translate(0, h / 2, 0), {
              c: '#3f7d52',
              t: '#a7cf6b',
              p: [x, 0, z],
              r: [0.1 * Math.sin(i), 0, 0.12 * Math.cos(i)],
            }),
          ];
          if (i % 2)
            L.push(part(new T.CapsuleGeometry(0.06, 0.25, 2, 6), { c: '#7a4a2c', p: [x - 0.1 * Math.cos(i) * h, h, z] }));
          return L;
        }),
      ),
      far: 150,
      r: 0,
      sh: 0,
    },
    lily: {
      g: merge([
        part(new T.CircleGeometry(0.85, 22, 0.25, TAU - 0.5).rotateX(-Math.PI / 2), { c: '#4fae62', p: [0, 0.05, 0] }),
        part(new T.CircleGeometry(0.5, 18, 2, TAU - 0.5).rotateX(-Math.PI / 2), { c: '#6cc46b', p: [1.15, 0.05, 0.5] }),
        ...[0, 1, 2, 3, 4, 5, 6].map((i) =>
          part(sph(0.16, 6, 4), {
            c: '#ff9cc0',
            t: '#fff0f6',
            p: [0.15 + Math.cos(i * 0.9) * 0.17, 0.19, Math.sin(i * 0.9) * 0.17],
            s: [0.8, 1.3, 0.8],
            r: [Math.sin(i * 0.9) * 0.6, 0, -Math.cos(i * 0.9) * 0.6],
          }),
        ),
        part(sph(0.09, 6, 4), { c: '#ffd34d', p: [0.15, 0.24, 0] }),
      ]),
      far: 220,
      r: 0,
      sh: 0,
    },
    weed: {
      g: merge(
        [0, 1, 2, 3, 4].map((i) => {
          const h = 1.6 + (i % 3) * 0.7;
          return part(bend(new T.PlaneGeometry(0.22, h, 1, 6).translate(0, h / 2, 0), 0.06), {
            c: '#1f7a5a',
            t: '#7fdc8a',
            p: [Math.cos(i * 2.3) * 0.3, 0, Math.sin(i * 2.3) * 0.3],
            r: [0, i * 1.3, 0],
          });
        }),
      ),
      far: 90,
      r: 0,
      sh: 0,
    },
    coral: {
      g: merge(
        [0, 1, 2, 3, 4, 5]
          .map((i) =>
            part(new T.CapsuleGeometry(0.1, 0.7 + (i % 3) * 0.25, 2, 6).translate(0, 0.45, 0), {
              c: '#e0506f',
              t: '#ffb18f',
              r: [Math.sin(i * 1.05) * 0.6, 0, Math.cos(i * 1.05) * 0.6],
            }),
          )
          .concat([part(sph(0.3, 8, 6), { c: '#e0506f', p: [0, 0.05, 0] })]),
      ),
      far: 100,
      r: 0,
      sh: 0,
    },
  };
}
const HASH = new Map(),
  hkey = (x, z) => (Math.floor(x / 8) + 200) * 1000 + Math.floor(z / 8) + 200;
const addCollider = (x, z, r, top = 1e9, bot = -1e9) => {
  const k = hkey(x, z);
  if (!HASH.has(k)) HASH.set(k, []);
  const c = { x, z, r, top, bot };
  HASH.get(k).push(c);
  return c;
};
const SEC = 100, // 草木をまとめて描く区画の1辺（m）
  sectors = [];
const KEEP = []; // 木を置かない円
function plant(scene) {
  const G = propGeos(),
    r = rng(11),
    L = {};
  const put = (t, x, y, z, s, tint) => {
    const a = Math.floor((x + HALF) / SEC),
      b = Math.floor((z + HALF) / SEC),
      k = t + '|' + a + '|' + b;
    if (
      hyp(x - HOME.x, z - HOME.z) < 24 ||
      hyp(x - HOME2.x, z - HOME2.z) < 24 ||
      hyp(x - SHOPW.x, z - SHOPW.z) < 6 ||
      hyp(x - SAND.x, z - SAND.z) < 27
    )
      return void (r(), tint ?? r());
    (L[k] = L[k] || []).push([x, y, z, s, r() * TAU, tint ?? 0.86 + r() * 0.28]);
    const c = G[t].r;
    if (c) addCollider(x, z, c * s, y + (t.includes('rock') ? 0.7 * s : 1e9));
  };
  const ok = (x, z, m = 0) =>
    hyp(x - VILLAGE.x, z - VILLAGE.z) > 40 + m && KEEP.every((k) => hyp(x - k.x, z - k.z) > k.r + m) && pathDist(x, z) > 5 + m;
  for (let i = 0; i < 15000; i++) {
    const x = (r() - 0.5) * 1200,
      z = (r() - 0.5) * 1200,
      h = height(x, z),
      q = r(),
      sl = slopeAt(x, z),
      dens = noise(x / 40 + 9, z / 40);
    if (h < -1.5) {
      if (h > -17) {
        if (q < 0.16) put('weed', x, h, z, 0.8 + r());
        else if (q < 0.22) put('coral', x, h, z, 0.9 + r() * 1.2);
        else if (q < 0.26) put('rock', x, h, z, 0.5 + r() * 1.6);
        else if (h > -9 && q > 0.82 && hyp(x, z) < 180) put('lily', x, 0, z, 0.8 + r() * 0.8);
      }
      continue;
    }
    if (h < 0.9) {
      if (q < 0.3 && hyp(x, z) < 430) put('reed', x, h - 0.1, z, 0.8 + r() * 0.5);
      continue;
    }
    if (sl > 0.75 || !ok(x, z)) continue;
    const b = biomeAt(x, z),
      s = 0.85 + r() * 0.55;
    if (b == 'meadow') {
      if (q < 0.09 + dens * 0.1)
        put(r() < (hyp(x - 110, z - 215) < 170 ? 0.72 : 0.22) ? 'sakura' : r() < 0.15 ? 'aut' : 'oak', x, h - 0.1, z, s * 1.1);
      else if (q > 0.9) put(r() < 0.4 ? 'pbush' : 'bush', x, h, z, 0.8 + r() * 0.7);
      else if (q > 0.885) put('rock', x, h, z, 0.5 + r() * 1.2);
    } else if (b == 'forest') {
      if (q < 0.42 + dens * 0.25) put(r() < 0.55 ? 'pine' : r() < 0.8 ? 'oak' : 'aut', x, h - 0.15, z, s * 1.35);
      else if (q > 0.93) put('mush', x, h - 0.1, z, 0.5 + r() * r() * 3.2);
      else if (q > 0.82) put('bush', x, h, z, 1 + r() * 0.7);
      else if (q > 0.8) put('rock', x, h, z, 0.6 + r() * 1.6);
    } else if (b == 'snow') {
      if (q < 0.2 + dens * 0.15 && h < 72) put('snowpine', x, h - 0.15, z, s * 1.2);
      else if (q > 0.96) put('rock', x, h, z, 0.7 + r() * 1.8, 1.15);
    } else if (b == 'desert') {
      if (q < 0.05) put('cactus', x, h - 0.1, z, 0.8 + r() * 0.8);
      else if (q > 0.965) put('drock', x, h, z, 0.7 + r() * 2.4);
      else if (q > 0.955) put('palm', x, h - 0.1, z, 0.9 + r() * 0.4);
    } else if (b == 'marsh') {
      if (q < 0.2) put('glow', x, h - 0.1, z, 0.4 + r() * r() * 3);
      else if (q < 0.36) put('glow2', x, h - 0.1, z, 0.4 + r() * r() * 2.6);
      else if (q < 0.42) put('oak', x, h - 0.1, z, s, 0.8);
      else if (q < 0.56) put('reed', x, h - 0.1, z, 1 + r() * 0.5);
    } else if (b == 'beach') {
      if (q < 0.09) put('palm', x, h - 0.1, z, 0.9 + r() * 0.4);
      else if (q > 0.985) put('rock', x, h, z, 0.6 + r());
    }
  }
  plantIsle(put, r);
  const gt = [VILLAGE.x - 34, VILLAGE.z + 34];
  put('sakura', gt[0], height(...gt) - 0.3, gt[1], 3.6, 1.05); // 大桜
  const mt = new T.Matrix4(),
    qn = new T.Quaternion(),
    up = V3(0, 1, 0),
    co = new T.Color();
  for (const k in L) {
    const [t, a, b] = k.split('|'),
      g = G[t],
      l = L[k],
      im = new T.InstancedMesh(g.g, g.glow ? glowMat : propMat, l.length);
    l.forEach((e, i) => {
      mt.compose(V3(e[0], e[1], e[2]), qn.setFromAxisAngle(up, e[4]), V3(e[3], e[3], e[3]));
      im.setMatrixAt(i, mt);
      im.setColorAt(i, co.setRGB(e[5], e[5] * (0.96 + (i % 5) * 0.02), e[5]));
    });
    im.castShadow = !!g.sh;
    im.receiveShadow = true;
    im.computeBoundingSphere();
    scene.add(im);
    sectors.push({ t, im, full: g.g, lite: g.lite, x: (+a + 0.5) * SEC - HALF, z: (+b + 0.5) * SEC - HALF, far: g.far });
  }
}
// にじの島と、海底の都のまわりに植える
function plantIsle(put, r) {
  for (let i = 0; i < 3400; i++) {
    const x = ISLE.x + (r() - 0.5) * 500,
      z = ISLE.z + (r() - 0.5) * 500,
      h = height(x, z),
      q = r(),
      b = biomeAt(x, z);
    if (h < -1.5) {
      if (q < 0.1) put('weed', x, h, z, 0.9 + r());
      else if (q < 0.2) put('coral', x, h, z, 1 + r() * 1.4);
      continue;
    }
    if (h < 1 || slopeAt(x, z) > 0.8 || hyp(x - VOLC.x, z - VOLC.z) < 36 || KEEP.some((k) => hyp(x - k.x, z - k.z) < k.r))
      continue;
    if (b == 'jungle') {
      if (q < 0.24) put('palm', x, h - 0.1, z, 1 + r() * 0.7);
      else if (q < 0.5) put('fern', x, h - 0.05, z, 0.9 + r() * 1.1);
      else if (q < 0.6) put('oak', x, h - 0.15, z, 1.2 + r() * 0.7, 0.85);
      else if (q < 0.68) put('mush', x, h - 0.1, z, 0.6 + r() * 2);
      else if (q < 0.72) put('rock', x, h, z, 0.6 + r() * 1.4);
    } else if (b == 'icev') {
      if (q < 0.22) put('icecry', x, h - 0.1, z, 0.6 + r() * r() * 3);
      else if (q < 0.36) put('snowpine', x, h - 0.1, z, 0.9 + r() * 0.6);
    } else if (q < 0.12) put('basalt', x, h - 0.2, z, 0.6 + r() * 1.5);
    else if (q < 0.15) put('drock', x, h, z, 0.7 + r() * 1.6, 0.45);
  }
  for (let i = 0; i < 900; i++) {
    const a = r() * TAU,
      d = 30 + Math.sqrt(r()) * 170,
      x = CITY.x + Math.cos(a) * d,
      z = CITY.z + Math.sin(a) * d,
      h = height(x, z),
      q = r();
    if (q < 0.42) put('weed', x, h, z, 1 + r() * 1.8);
    else if (q < 0.5) put('coral', x, h, z, 1.2 + r() * 2.2);
    else if (q > 0.75 && q < 0.86) put('glow', x, h - 0.1, z, 0.4 + r() * 1.1);
    else if (q > 0.86 && q < 0.93) put('rock', x, h, z, 0.8 + r() * 2);
  }
} // 区画ごとに、遠すぎる草木はかくし、遠めの木は軽い形にする
function cullSectors(p, k) {
  for (const c of terrainG.children) {
    const d = hyp(c.userData.x - p.x, c.userData.z - p.z);
    c.visible = d < 860;
    c.geometry = c.userData.lod[d < 230 ? 0 : d < 430 ? 1 : 2];
  }
  for (const s of sectors) {
    const d = hyp(s.x - p.x, s.z - p.z);
    s.im.visible = d < s.far * k + SEC * 0.7;
    if (s.lite) s.im.geometry = d > SEC * 0.7 + (k < 1 ? 60 : 100) ? s.lite : s.full;
  }
}
