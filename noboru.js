'use strict';
// クララの 能力: 見えている 壁を のぼる・8本うでで つかんで なげる
// ---- まわりの 三角形 ---- 見えている形を そのまま しらべる（ぶつかる丸や 足場の データには たよらない）
const CLR = 7.5;
// 大きな 形は、8mごとの ます目に 1回だけ わけておく（形 → { m: 置き場所, C: ます目 }）
const clGrid = new WeakMap();
function clCells(o) {
  const g = o.geometry,
    e = o.matrixWorld.elements;
  let c = clGrid.get(o);
  if (c && c.g === g && c.m.every((v, i) => v === e[i])) return c;
  const P_ = g.attributes.position,
    ix = g.index?.array,
    n = ix ? ix.length : P_.count,
    C_ = new Map(),
    v = V3();
  c = { g, m: [...e], C: C_, b: [] };
  for (let i = 0; i + 2 < n; i += 3) {
    const q = [];
    for (let j = 0; j < 3; j++)
      q.push(
        ...v
          .fromBufferAttribute(P_, ix ? ix[i + j] : i + j)
          .applyMatrix4(o.matrixWorld)
          .toArray(),
      );
    const big =
        Math.max(q[0], q[3], q[6]) - Math.min(q[0], q[3], q[6]) > 8 ||
        Math.max(q[2], q[5], q[8]) - Math.min(q[2], q[5], q[8]) > 8,
      k = big ? null : Math.floor((q[0] + q[3] + q[6]) / 24) * 100000 + Math.floor((q[2] + q[5] + q[8]) / 24);
    let L = big ? c.b : C_.get(k);
    if (!L) C_.set(k, (L = []));
    for (let j = 0; j < 9; j++) L.push(q[j]);
  }
  for (const [k, L] of C_) C_.set(k, new Float32Array(L));
  clGrid.set(o, c);
  return c;
}
let clS = { x: 1e9, y: 0, z: 0, n: 0, a: new Float32Array(9 * 12000) };
function clSoup() {
  const p = P.pos,
    s = clS,
    M = new T.Matrix4(),
    N = new T.Matrix4(),
    v = V3(),
    bs = new T.Sphere();
  Object.assign(s, { x: p.x, y: p.y, z: p.z, n: 0 });
  const skip = new Set([hero.g, P2.h?.g, P.mt?.q, sky, water, terrainG, dnAim, DNX?.g, ...grass, ...critM.map((c) => c.m)]);
  for (const k in npcs) skip.add(npcs[k].g), skip.add(npcs[k].mk);
  for (const k in resM) skip.add(resM[k].g);
  for (const m of folkM) skip.add(m.g);
  for (const h of P.mt?.hs || []) skip.add(h.g);
  const y0 = p.y - 3,
    y1 = p.y + 14;
  const tri = (g, m) => {
    // 箱の中に かかる 三角形だけ
    const P_ = g.attributes.position,
      a = P_.array,
      st = P_.data?.stride || 3,
      of = P_.offset || 0,
      ix = g.index?.array,
      n = Math.min(g.drawRange.count, ix ? ix.length : P_.count),
      e = m.elements,
      sc = Math.hypot(e[0], e[1], e[2]) || 1,
      L = v.copy(p).applyMatrix4(N.copy(m).invert()),
      far = ((CLR + 26) / sc) ** 2,
      lx = L.x,
      ly = L.y,
      lz = L.z,
      q = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i += 3) {
      const i0 = (ix ? ix[i] : i) * st + of,
        dx = a[i0] - lx,
        dy = a[i0 + 1] - ly,
        dz = a[i0 + 2] - lz;
      if (dx * dx + dy * dy + dz * dz > far) continue;
      for (let j = 0; j < 3; j++) {
        const o = (ix ? ix[i + j] : i + j) * st + of,
          x = a[o],
          y = a[o + 1],
          z = a[o + 2];
        q[j * 3] = e[0] * x + e[4] * y + e[8] * z + e[12];
        q[j * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
        q[j * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      }
      if (
        Math.min(q[0], q[3], q[6]) > p.x + CLR ||
        Math.max(q[0], q[3], q[6]) < p.x - CLR ||
        Math.min(q[2], q[5], q[8]) > p.z + CLR ||
        Math.max(q[2], q[5], q[8]) < p.z - CLR ||
        Math.min(q[1], q[4], q[7]) > y1 ||
        Math.max(q[1], q[4], q[7]) < y0
      )
        continue;
      if (s.n * 9 + 9 > s.a.length) {
        if (s.n > 60000) return;
        const b = new Float32Array(s.a.length * 2);
        b.set(s.a);
        s.a = b;
      }
      s.a.set(q, s.n++ * 9);
    }
  };
  const raw = (a) => {
    for (let i = 0; i < a.length; i += 9) {
      if (
        Math.min(a[i], a[i + 3], a[i + 6]) > p.x + CLR ||
        Math.max(a[i], a[i + 3], a[i + 6]) < p.x - CLR ||
        Math.min(a[i + 2], a[i + 5], a[i + 8]) > p.z + CLR ||
        Math.max(a[i + 2], a[i + 5], a[i + 8]) < p.z - CLR ||
        Math.min(a[i + 1], a[i + 4], a[i + 7]) > y1 ||
        Math.max(a[i + 1], a[i + 4], a[i + 7]) < y0
      )
        continue;
      if (s.n * 9 + 9 > s.a.length) {
        if (s.n > 60000) return;
        const b = new Float32Array(s.a.length * 2);
        b.set(s.a);
        s.a = b;
      }
      for (let j = 0; j < 9; j++) s.a[s.n * 9 + j] = a[i + j];
      s.n++;
    }
  };
  const go = (o) => {
    if (!o.visible || skip.has(o) || o.isPoints || o.isSprite || o.isLight || o.isLine) return;
    if (o.isMesh && o.geometry?.attributes.position && !o.material.transparent && o.material.blending != T.AdditiveBlending) {
      const g = o.geometry;
      if (!g.boundingSphere) g.computeBoundingSphere();
      if (o.isInstancedMesh) {
        if (o.frustumCulled !== false)
          for (let i = 0; i < o.count; i++) {
            const e = o.instanceMatrix.array,
              q = i * 16;
            if (hyp(e[q + 12] + o.matrixWorld.elements[12] - p.x, e[q + 14] + o.matrixWorld.elements[14] - p.z) > CLR + 9)
              continue;
            o.getMatrixAt(i, M);
            M.premultiply(o.matrixWorld);
            bs.copy(g.boundingSphere).applyMatrix4(M);
            if (hyp(bs.center.x - p.x, bs.center.z - p.z) < bs.radius + CLR && bs.radius > 0.35) tri(g, M);
          }
      } else if (o.frustumCulled !== false) {
        bs.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
        if (hyp(bs.center.x - p.x, bs.center.z - p.z) < bs.radius + CLR && bs.radius > 0.35) {
          if ((g.index ? g.index.count : g.attributes.position.count) < 2400 || g.attributes.position.data) tri(g, o.matrixWorld);
          else {
            const c = clCells(o),
              a = Math.floor(p.x / 8),
              b = Math.floor(p.z / 8);
            for (let i = -2; i <= 2; i++)
              for (let j = -2; j <= 2; j++) {
                const L = c.C.get((a + i) * 100000 + b + j);
                if (L) raw(L);
              }
            raw(c.b);
          }
        }
      }
    }
    for (const c of o.children) go(c);
  };
  for (const o of scene.children) go(o);
}
// 直線が さいしょに あたる所 { t, x, y, z, nx, ny, nz }（面の むきは、こちらを むくように そろえる）
function clHit(ox, oy, oz, dx, dy, dz, L) {
  const a = clS.a;
  let t = L,
    b = -1;
  for (let i = 0, e = clS.n * 9; i < e; i += 9) {
    const e1x = a[i + 3] - a[i],
      e1y = a[i + 4] - a[i + 1],
      e1z = a[i + 5] - a[i + 2],
      e2x = a[i + 6] - a[i],
      e2y = a[i + 7] - a[i + 1],
      e2z = a[i + 8] - a[i + 2],
      px = dy * e2z - dz * e2y,
      py = dz * e2x - dx * e2z,
      pz = dx * e2y - dy * e2x,
      d = e1x * px + e1y * py + e1z * pz;
    if (d > -1e-9 && d < 1e-9) continue;
    const q = 1 / d,
      sx = ox - a[i],
      sy = oy - a[i + 1],
      sz = oz - a[i + 2],
      u = (sx * px + sy * py + sz * pz) * q;
    if (u < 0 || u > 1) continue;
    const rx = sy * e1z - sz * e1y,
      ry = sz * e1x - sx * e1z,
      rz = sx * e1y - sy * e1x,
      v = (dx * rx + dy * ry + dz * rz) * q;
    if (v < 0 || u + v > 1) continue;
    const w = (e2x * rx + e2y * ry + e2z * rz) * q;
    if (w > 0 && w < t) (t = w), (b = i);
  }
  if (b < 0) return null;
  const e1 = V3(a[b + 3] - a[b], a[b + 4] - a[b + 1], a[b + 5] - a[b + 2]),
    e2 = V3(a[b + 6] - a[b], a[b + 7] - a[b + 1], a[b + 8] - a[b + 2]),
    n = e1.cross(e2).normalize();
  if (n.x * dx + n.y * dy + n.z * dz > 0) n.negate();
  return { t, x: ox + dx * t, y: oy + dy * t, z: oz + dz * t, nx: n.x, ny: n.y, nz: n.z };
}
const clDown = (x, y, z, L) => clHit(x, y, z, 0.0013, -1, 0.0017, L);
const clFresh = (d = 2.6) => {
  const p = P.pos,
    s = clS;
  if (hyp(p.x - s.x, p.z - s.z) > d || Math.abs(p.y - s.y) > 5.5 || (s.at || 0) + 4 < U.time.value || s.at > U.time.value)
    clSoup(), (s.at = U.time.value);
};
// おしている むき（カメラから見た 前後・左右）
function clIn() {
  const x = clamp((K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + In.x + GP[0].x, -1, 1),
    y = clamp((K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) - In.y - GP[0].y, -1, 1),
    s = Math.sin(Cam.yaw),
    c = Math.cos(Cam.yaw);
  return { x, y, m: Math.min(1, hyp(x, y)), wx: c * x - s * y, wz: -s * x - c * y };
}
// 屋根や 木の上に 立つための、うごく 足場
const clSup = { x: 0, z: 0, y: -999, r: 2.4 };
const clFloor = (on) => {
  const i = platforms.indexOf(clSup);
  if (on && i < 0) platforms.push(clSup);
  if (!on && i >= 0) platforms.splice(i, 1);
};
function clOff(m) {
  m.wl = null;
  m.mn = null;
  m.nc = 0;
  clFloor(false);
}
function clWall(m, dt) {
  const p = P.pos,
    v = P.vel,
    I = talk.on || panel ? { x: 0, y: 0, m: 0, wx: 0, wz: 0 } : clIn(),
    H = 0.75; // 壁から 体までの はば
  // 上へ のりあがる
  if (m.mn) {
    const q = m.mn;
    q.t = Math.min(1, q.t + dt / 0.34);
    p.lerpVectors(q.a, q.b, q.t);
    p.y = lerp(q.a.y, q.b.y, Math.min(1, q.t * 1.5)) + Math.sin(q.t * Math.PI) * 0.3;
    v.set(0, 0, 0);
    if (q.t >= 1) {
      m.mn = null;
      Object.assign(clSup, { x: p.x, z: p.z, y: q.b.y });
      clFloor(true);
      m.nc = 1;
      P.ground = true;
      dnSay('てっぺん！');
      Snd.play('dbl');
    }
    return;
  }
  if (m.wl) {
    clFresh(1.8);
    const w = m.wl;
    // 上下は まえ・うしろ、左右は 壁づたい（カメラが 裏がわなら 左右を いれかえる）
    const tx = w.nz,
      tz = -w.nx,
      side = I.wx * tx + I.wz * tz,
      into = -(I.wx * w.nx + I.wz * w.nz),
      up = Math.abs(into) > Math.abs(side) * 0.4 ? into : 0;
    if (In.jump > 0) {
      In.jump = 0;
      clOff(m);
      v.set(w.nx * 11, 11, w.nz * 11);
      P.stun = 0.28;
      P.yaw = Math.atan2(w.nx, w.nz);
      P.ground = false;
      return Snd.play('jump');
    }
    let x = w.x + tx * side * 7 * dt,
      y = w.y + up * 7.5 * dt,
      z = w.z + tz * side * 7 * dt;
    const g = ground(x, z, y + 0.3);
    if (y < g + 0.02) {
      y = g;
      if (up < -0.2) return clOff(m);
    }
    // 頭の上に ひさしが あるか、壁が おわったら 上へ のりあがる
    const hd = up > 0.05 && clHit(x, y + 1, z, 0.002, 1, 0.003, 1.1),
      h = clHit(x + w.nx * 0.9, y + 0.9, z + w.nz * 0.9, -w.nx, 0, -w.nz, 3.1);
    if (up > 0.05 && (hd || !h)) {
      for (const k of hd ? [0.2, -0.6, -1.2, 0.9, 1.6, 2.4] : [-1.1, -1.7, -0.6, -2.3]) {
        const a = x + w.nx * k,
          b = z + w.nz * k,
          q = clDown(a, y + (hd ? 4.6 : 3.4), b, hd ? 4.6 : 3.8);
        if (!q || q.y < y - 0.5 || Math.abs(q.ny) < 0.25) continue;
        m.wl = null;
        m.mn = { t: 0, a: p.clone(), b: V3(a, q.y + 0.03, b) };
        return;
      }
      if (hd) (x += w.nx * 3.4 * dt), (z += w.nz * 3.4 * dt), (y = w.y);
    }
    if (h) {
      // 面の むきに なめらかに そわせる
      const l = hyp(h.nx, h.nz);
      if (l > 0.3 && h.ny > -0.75) {
        const k = 1 - Math.exp(-dt * 10);
        w.nx = lerp(w.nx, h.nx / l, k);
        w.nz = lerp(w.nz, h.nz / l, k);
        const q = hyp(w.nx, w.nz) || 1;
        w.nx /= q;
        w.nz /= q;
      }
      const k = 1 - Math.exp(-dt * 14);
      x = lerp(x, h.x + w.nx * H, k);
      z = lerp(z, h.z + w.nz * H, k);
      w.lo = 0;
    } else if ((w.lo = (w.lo || 0) + dt) > 0.25) {
      // 角を まわりこむ。見つからなければ はなれる
      const s = Math.sign(side) || 1,
        q = clHit(x - w.nx * 1.3 + tx * s * 0.8, y + 0.9, z - w.nz * 1.3 + tz * s * 0.8, -tx * s, 0, -tz * s, 2.6);
      if (q && hyp(q.nx, q.nz) > 0.4) {
        const l = hyp(q.nx, q.nz);
        Object.assign(w, { nx: q.nx / l, nz: q.nz / l, lo: 0 });
        x = q.x + w.nx * H;
        z = q.z + w.nz * H;
      } else return clOff(m), void (v.y = 3);
    }
    Object.assign(w, { x, y, z });
    p.set(x, y, z);
    v.set(0, 0, 0);
    P.yaw = Math.atan2(-w.nx, -w.nz);
    P.ground = false;
    P.air = 0.2;
    P.jumps = 0;
    if (I.m > 0.2 && Math.random() < dt * 9)
      puff(dnV(x - w.nx * 0.6, y + 0.7, z - w.nz * 0.6), 2, ['#ffb3a6', '#fff'], { s: 0.9, vy: 0.4 });
    return;
  }
  // 屋根の上を 歩く: 足もとの 形に あわせて 足場を うごかす
  const h0 = P.room ? p.y : height(p.x, p.z);
  if (m.nc) {
    clFresh();
    const q = clDown(p.x, p.y + 1.5, p.z, 3.4);
    if (q && Math.abs(q.ny) > 0.2 && q.y > h0 + 0.4) {
      const y = q.y + 0.03;
      Object.assign(clSup, { x: p.x, z: p.z, y });
      clFloor(true);
      if (P.ground || (v.y <= 0 && p.y < y))
        (p.y = lerp(p.y, y, 1 - Math.exp(-dt * 18))), (P.ground = true), (v.y = Math.max(0, v.y));
      m.nl = 0;
    } else {
      clSup.y = -999;
      if ((m.nl = (m.nl || 0) + dt) > 0.15 && (p.y < h0 + 1.2 || P.ground)) clOff(m);
    }
  }
  // 壁に おしつけたら はりつく
  if (I.m < 0.3 || P.room) return;
  const l = hyp(I.wx, I.wz) || 1,
    dx = I.wx / l,
    dz = I.wz / l;
  // 前に すすめなくなったか、壁が 目の前に あるとき
  const mv = m.lp ? hyp(p.x - m.lp.x, p.z - m.lp.z) / Math.max(dt, 0.001) : 9;
  (m.lp ||= V3()).copy(p);
  m.bk = mv < 5 ? (m.bk || 0) + dt : Math.max(0, (m.bk || 0) - dt * 2);
  if ((m.rq = (m.rq || 0) - dt) > 0) return;
  m.rq = 0.05;
  clFresh(3.6);
  const nr = m.bk > 0.1 ? 9 : 1.15; // ふつうに 歩いているときは、すぐ前の 壁だけ
  const a = clHit(p.x, p.y + 0.75, p.z, dx, 0, dz, 2.7),
    b = clHit(p.x, p.y + 1.5, p.z, dx, 0, dz, 3.1),
    c = b || a;
  if (!c || (a ? Math.min(a.t, b?.t ?? 9) : b.t) > nr) return;
  if (!b && a) {
    if (m.bk < 0.1) return;
    // ひくい 段は、そのまま のりあがる
    const q = clDown(a.x + dx * 0.7, p.y + 2.6, a.z + dz * 0.7, 2.6);
    if (q && q.y > p.y + 0.2 && Math.abs(q.ny) > 0.3)
      m.mn = { t: 0, a: p.clone(), b: V3(a.x + dx * 0.7, q.y + 0.03, a.z + dz * 0.7) };
    return;
  }
  const n = hyp(c.nx, c.nz);
  if (n < 0.45) return;
  clFloor(false);
  m.bk = 0;
  m.wl = { x: c.x + (c.nx / n) * H, y: p.y + 0.1, z: c.z + (c.nz / n) * H, nx: c.nx / n, nz: c.nz / n };
  Snd.note(260, 0, 0.12, 0.12, 'triangle', 420);
  if (!m.tipw) (m.tipw = 1), toast('ぺたっ！ 前で 上へ、うしろで 下へ、左右で 横へ。ジャンプで はなれる');
}
// ---- 8本うで つかみどり ----
const CLO = [7, 0, 6, 1, 5, 2, 4, 3]; // つかむ うでの じゅん
let clBack = []; // なげた 木や岩が、もとの 場所へ もどるまで
function claTake(m) {
  m.hs ||= [];
  if (m.hs.length >= 8) return claToss(m);
  const p = P.pos;
  let b = null,
    bd = 12,
    c = null;
  for (const e of critM) {
    const d = hyp(e.m.position.x - p.x, e.m.position.z - p.z);
    if (d < 9 && Math.abs(e.m.position.y - p.y) < 6 && (!c || d < c.d)) c = { e, d };
  }
  if (!c && !dimOf(p.x))
    for (const s of sectors) {
      if (!YPROP[s.t] || Math.abs(s.x - p.x) > SEC * 0.5 + 14 || Math.abs(s.z - p.z) > SEC * 0.5 + 14) continue;
      for (const q of yProps(s)) {
        const d = hyp(q.x - p.x, q.z - p.z);
        if (d < bd && !q.hd && Math.abs(q.y - p.y) < 7) (b = q), (bd = d);
      }
    }
  let h;
  if (c) {
    const e = c.e;
    critM.splice(critM.indexOf(e), 1);
    h = { g: e.m, c: e, s: e.m.scale.x, n: CRIT[e.k][0] };
    if (!S.book[e.k]) register(e.k, 1), toast(`「${h.n}」を はじめて 見つけた！`);
  } else if (b) {
    const d = YPROP[b.s.t],
      g = new T.Mesh(b.s.full, b.s.im.material);
    g.castShadow = true;
    scene.add(g);
    h = { g, q: b, s: (d[2] > 2.5 ? 2.3 : 1.1) / d[2], n: d[0], big: d[2] > 2.5 };
    yHide(b, 1);
    b.hd = 1;
    clS.x = 1e9;
    puff(dnV(b.x, b.y + 0.4, b.z), 26, dirtC(), { s: 4, vy: 5, g: 10 });
    g.position.set(b.x, b.y, b.z);
  } else return toast('近くに つかめるものが ないみたい。木や 岩、生きものの そばで');
  h.i = CLO[m.hs.length];
  h.t = 0;
  h.a = h.g.position.clone();
  m.hs.push(h);
  Snd.note(220 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][m.hs.length - 1] / 12), 0, 0.22, 0.15, 'triangle', 660);
  dnSay(`${h.n}を つかんだ！ ${m.hs.length} / 8`);
  if (m.hs.length == 8) toast('8本うでが いっぱい！ 長おしで ぐるぐる回して、はなすと いっせいに なげるよ');
}
function claToss(m) {
  const L = m.hs || [],
    p2 = P2.on && !P2.toss;
  if (!L.length && !p2) return toast('まず、なにかを つかもう');
  const n = L.length,
    f = m.spin > 0.8 ? 1.5 : 1;
  L.forEach((h, i) => {
    const a = P.yaw + (n > 1 ? (i / (n - 1) - 0.5) * Math.min(1.5, n * 0.24) : 0),
      d = (15 + (i % 2) * 5) * f;
    clBack.push({
      ...h,
      st: 'fly',
      t: 0,
      T: 0.75 * f,
      a: h.g.position.clone(),
      x: P.pos.x + Math.sin(a) * d,
      z: P.pos.z + Math.cos(a) * d,
      all: n == 8,
    });
  });
  m.hs = [];
  m.den.hd.fill(0);
  if (p2) {
    // 2人目の うぱも とおくへ
    const d = 26 * f;
    P2.toss = {
      t: 0,
      T: 1.5,
      a: P2.h.g.position.clone(),
      x: P.pos.x + Math.sin(P.yaw) * d,
      z: P.pos.z + Math.cos(P.yaw) * d,
      h: 11 * f,
    };
    if (!n) dnSay('びゅーん！');
  }
  if (n) dnSay(n == 8 ? '8つ いっせいに それーっ！' : 'それーっ！');
  Snd.note(180, 0, 0.5, 0.16, 'sawtooth', 700);
  Snd.play('dbl');
}
const clLand = (x, z) => Math.max(ground(x, z, P.pos.y + 6), -0.05);
function claStep(m, dt, t) {
  const o = m.den;
  m.hs ||= [];
  // 長おしで まわす、みじかく おすと つかむ
  if (m.pr) {
    m.hc = (m.hc || 0) + dt;
    if (m.hc > 0.32 && (m.hs.length || P2.on)) m.spin = Math.min(1.2, (m.spin || 0) + dt);
    if (!m.sk) {
      m.pr = 0;
      if (!m.deep) m.hc > 0.32 && (m.hs.length || P2.on) ? claToss(m) : claTake(m);
      m.hc = 0;
      m.spin = 0;
    }
  }
  m.sa =
    m.spin > 0
      ? (m.sa || 0) + dt * (4 + m.spin * 12)
      : lerp(m.sa ? ((m.sa + Math.PI) % TAU) - Math.PI : 0, 0, Math.min(1, dt * 8));
  o.g.rotation.y = m.sa;
  if (m.spin > 0 && Math.random() < dt * 30)
    puff(dnV(P.pos.x, P.pos.y + 2, P.pos.z), 2, ['#ffb3a6', '#fff'], { s: 6, vy: 0.5, r: 2.2 });
  m.hs.forEach((h, j) => {
    o.hd[h.i] = Math.min(1, o.hd[h.i] + dt * 4);
    h.t = Math.min(1, h.t + dt * 3.4);
    const q = _oh.copy(o.tip[h.i]);
    q.y += 0.15;
    m.in.updateWorldMatrix(true, false);
    q.applyAxisAngle(U.up0 || (U.up0 = V3(0, 1, 0)), m.sa).applyMatrix4(m.in.matrixWorld);
    if (h.c) q.y += 0.1;
    const k = sstep(0, 1, h.t);
    h.g.position.lerpVectors(h.a, q, k);
    h.g.position.y += Math.sin(k * Math.PI) * 1.6;
    h.g.rotation.set(Math.sin(t * 2 + j) * 0.12, P.yaw + m.sa + j, Math.sin(t * 1.7 + j * 2) * 0.12);
    h.g.scale.setScalar(h.c ? h.s * 0.8 : lerp(h.q.k, h.s, k));
  });
  if (m.deep) return m.wl || m.nc ? clOff(m) : undefined;
  clWall(m, dt);
}
function clBacks(dt) {
  for (let i = clBack.length - 1; i >= 0; i--) {
    const h = clBack[i];
    h.t += dt;
    if (h.st == 'fly') {
      const k = Math.min(1, h.t / h.T),
        y = clLand(h.x, h.z);
      h.g.position.set(lerp(h.a.x, h.x, k), lerp(h.a.y, y, k) + Math.sin(k * Math.PI) * 5, lerp(h.a.z, h.z, k));
      h.g.rotation.x = h.c ? 0 : k * TAU;
      h.g.rotation.y += dt * 9;
      if (k < 1) continue;
      const at = dnV(h.x, y, h.z);
      if (h.c) {
        // 生きものは ふわっと 着地して、うれしそう
        h.g.rotation.set(0, h.g.rotation.y, 0);
        h.g.scale.setScalar(h.s);
        const c = h.c;
        c.y0 = P.biome == 'cloud' ? critY(h.x, h.z) : c.y0;
        c.a = Math.random() * TAU;
        critM.push(c);
        puff(at.setY(y + 0.8), 16, ['#ff9cc0', '#ffe27a', '#fff'], { s: 2.4, vy: 3 });
        oroPearl(at, 2);
        Snd.note(900, 0, 0.2, 0.08, 'sine', 1400);
        clBack.splice(i, 1);
        continue;
      }
      scene.remove(h.g);
      h.st = 'back';
      h.t = 0;
      puff(at, h.big ? 46 : 26, dirtC(), { s: 6, vy: 6, g: 11 });
      Snd.note(75, 0, 0.4, 0.2, 'triangle', 34);
      if (S.make && !dimOf(h.x) && y > 0.2)
        for (let j = 0; j < (h.big ? 2 : 1) + (h.all ? 1 : 0); j++) dropMat(at, 1.2 + j * 0.8, 1);
      else oroPearl(at, 1);
      if (h.all) oroPearl(at, 2);
    } else if (h.t > 40 || hyp(h.q.x - P.pos.x, h.q.z - P.pos.z) > 130) {
      // もとの 場所に、また はえてくる
      if (hyp(h.q.x - P.pos.x, h.q.z - P.pos.z) < 6) continue;
      yHide(h.q, 0);
      h.q.hd = 0;
      clS.x = 1e9;
      clBack.splice(i, 1);
    }
  }
}
// クララから おりたとき: 持っているものは もとへ
function claOff(m) {
  clOff(m);
  hero.g.rotation.x = P2.h ? (P2.h.g.rotation.x = 0) : 0;
  m.den.g.rotation.y = 0;
  m.den.hd.fill(0);
  for (const h of m.hs || []) {
    if (h.c) {
      h.g.scale.setScalar(h.s);
      h.g.rotation.set(0, 0, 0);
      h.g.position.y = critY(h.g.position.x, h.g.position.z);
      critM.push(h.c);
    } else clBack.push({ ...h, st: 'back', t: 37 }), scene.remove(h.g);
  }
  m.hs = [];
}
// なげられた 2人目の うぱ（とんで、着地して、あわで もどってくる）
function p2Toss(dt) {
  const q = P2.toss,
    p = P2.pos;
  if (!q) return false;
  if (!P.mt) return (P2.toss = null), false;
  q.t += dt;
  const k = Math.min(1, q.t / q.T),
    y = clLand(q.x, q.z);
  if (k < 1) {
    p.set(lerp(q.a.x, q.x, k), lerp(q.a.y, y, k) + Math.sin(k * Math.PI) * q.h, lerp(q.a.z, q.z, k));
    P2.yaw += dt * 11;
    P2.vel.set(0, 0, 0);
    return 'fly';
  }
  if (!q.ok) {
    q.ok = 1;
    p.set(q.x, y, q.z);
    P2.yaw = Math.atan2(P.pos.x - p.x, P.pos.z - p.z);
    puff(dnV(p.x, p.y + 0.4, p.z), 36, ['#fff', '#ffe27a', '#8be8ff'], { s: 5, vy: 5, g: 6 });
    Snd.play(y < 0.1 ? 'splash' : 'dbl');
    const n = Math.round(hyp(q.x - q.a.x, q.z - q.a.z));
    toast(`${n}メートル とんだ！`);
    for (let i = 0; i < 3; i++) oroPearl(dnV(p.x, p.y + 0.4, p.z), 2);
  }
  if (q.t > q.T + 1.5) {
    puff(dnV(p.x, p.y + 0.8, p.z), 24, ['#bfeaff', '#fff'], { s: 3, vy: 3 });
    P2.toss = null;
  }
  return 'land';
}
