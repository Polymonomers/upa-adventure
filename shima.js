'use strict';
// オジジの 能力: 旅する島。せなかを 歩いたまま、海を 進む
let oj = null, // せなかを 歩いているときの オジジ { g, in, o, x, y, z, yaw, sp, go, ... }
  ojPl = null, // おいている とちゅうの 家具
  ojE = null, // 旅の 出来事
  ojTb = 'go';
const OJK = () => 1.7 * MOUNTS.x_oji.s; // 形の1が、何メートルか
// せなかの 高さの 表（見えている 島と こうらの 形から 作る）
const OJN = 72,
  OJR = 2.8;
let ojT = null;
function ojTable() {
  const o = denModel('x_oji'),
    a = new Float32Array(OJN * OJN).fill(-9);
  for (const m of o.g.children[0].children.slice(0, 2)) {
    const p = m.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 9) {
      const X = [p[i], p[i + 3], p[i + 6]],
        Y = [p[i + 1], p[i + 4], p[i + 7]],
        Z = [p[i + 2], p[i + 5], p[i + 8]],
        q = (v) => ((v + OJR) / (2 * OJR)) * (OJN - 1),
        x0 = Math.max(0, Math.ceil(q(Math.min(...X)))),
        x1 = Math.min(OJN - 1, Math.floor(q(Math.max(...X)))),
        z0 = Math.max(0, Math.ceil(q(Math.min(...Z)))),
        z1 = Math.min(OJN - 1, Math.floor(q(Math.max(...Z)))),
        d = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]);
      if (Math.abs(d) < 1e-9) continue;
      for (let c = x0; c <= x1; c++)
        for (let r = z0; r <= z1; r++) {
          const x = (c / (OJN - 1)) * 2 * OJR - OJR,
            z = (r / (OJN - 1)) * 2 * OJR - OJR,
            u = ((Z[1] - Z[2]) * (x - X[2]) + (X[2] - X[1]) * (z - Z[2])) / d,
            v = ((Z[2] - Z[0]) * (x - X[2]) + (X[0] - X[2]) * (z - Z[2])) / d;
          if (u < -0.001 || v < -0.001 || u + v > 1.001) continue;
          const y = u * Y[0] + v * Y[1] + (1 - u - v) * Y[2];
          if (y > a[r * OJN + c]) a[r * OJN + c] = y;
        }
    }
  }
  return a;
}
// せなかの上の 高さ（形の 座標）。外なら null
function ojLocY(x, z) {
  ojT ||= ojTable();
  const u = ((x + OJR) / (2 * OJR)) * (OJN - 1),
    v = ((z + OJR) / (2 * OJR)) * (OJN - 1);
  if (u < 0 || v < 0 || u >= OJN - 1 || v >= OJN - 1) return null;
  const c = u | 0,
    r = v | 0,
    f = u - c,
    g = v - r,
    y = (i, j) => ojT[j * OJN + i],
    q = [y(c, r), y(c + 1, r), y(c, r + 1), y(c + 1, r + 1)];
  if (Math.min(...q) < 0.35) return null;
  return lerp(lerp(q[0], q[1], f), lerp(q[2], q[3], f), g);
}
// 世界の 位置 → せなかの 位置 / その逆。o: { x, y, z, yaw }
const ojIn = (o, x, z) => {
    const dx = x - o.x,
      dz = z - o.z,
      c = Math.cos(o.yaw),
      s = Math.sin(o.yaw),
      k = OJK();
    return [(dx * c - dz * s) / k, (dx * s + dz * c) / k];
  },
  ojOut = (o, x, z) => {
    const c = Math.cos(o.yaw),
      s = Math.sin(o.yaw),
      k = OJK();
    return [o.x + (x * c + z * s) * k, o.z + (-x * s + z * c) * k];
  },
  ojBob = () => denModel('x_oji').g.children[0].position.y * MOUNTS.x_oji.s,
  ojPlat = (o) => ({
    x: 0,
    y: -999,
    z: 0,
    fn(x, z) {
      if (Math.abs(x - o.x) > 6.5 || Math.abs(z - o.z) > 6.5) return null;
      const y = ojLocY(...ojIn(o, x, z));
      return y == null ? null : o.y + ojBob() + y * OJK();
    },
  }),
  ojOn = (p = P.pos) => {
    if (!oj || P.mt) return false;
    const y = oj.P[0].fn(p.x, p.z);
    return y != null && p.y > y - 0.9 && p.y < y + 5;
  };
const OJG = [0.5, 0.42], // はたけ
  OJH = [
    [-0.62, -0.5, 0.42],
    [0.72, -0.62, 0.13],
    [0.5, 0.42, 0],
  ];
function ojDress() {
  const o = denModel('x_oji'),
    tu = o.g.children[0],
    d = S.den;
  if (!o.fu) tu.add((o.fu = new T.Group()));
  for (const c of [...o.fu.children]) o.fu.remove(c), c.isMesh && c.geometry.dispose();
  const k1 = 0.9 / OJK();
  for (const [k, x, z, r] of d.it) {
    if (!FURN[k]) continue;
    const m = new T.Mesh(furnGeo(k, 0).clone(), propMat);
    m.scale.setScalar(k1);
    m.position.set(x, (ojLocY(x, z) ?? 1.3) - 0.01, z);
    m.rotation.y = r;
    m.castShadow = m.receiveShadow = true;
    o.fu.add(m);
  }
  // はたけの 作物
  const c = CROPS[d.pl.k];
  o.cr = null;
  if (c) {
    const g = (o.cr = new T.Group());
    for (let i = 0; i < 6; i++) {
      const x = OJG[0] + ((i % 3) - 1) * 0.25,
        z = OJG[1] + (i > 2 ? 0.13 : -0.13) - ((i % 3) - 1) * 0.09,
        q = new T.Group(),
        lf = new T.Mesh(merge([part(sph(0.085, 12, 9), { c: c[5], t: '#d4f0a0', p: [0, 0.05, 0], s: [1, 1.1, 1] })]), propMat),
        fr = new T.Mesh(
          merge(
            [0, 1, 2].map((j) =>
              part(sph(0.042, 10, 8), { c: c[4], p: [Math.cos(j * 2.1) * 0.065, 0.1 + j * 0.02, Math.sin(j * 2.1) * 0.065] }),
            ),
          ),
          propMat,
        );
      q.position.set(x, 1.4 - (x - 0.5) * 0.2, z);
      q.add(lf, fr);
      g.add(q);
    }
    o.fu.add(g);
  }
  ojGrow();
  // おきゃくさん
  o.gu = null;
  const n = ojGuests().find((e) => e[0] == d.gs);
  if (n) {
    const g = (o.gu = n[2].clone(true));
    g.visible = true;
    g.scale.multiplyScalar(1 / OJK());
    g.position.set(-0.95, ojLocY(-0.95, 0.72) ?? 1.2, 0.72);
    g.rotation.set(0, -0.6, 0);
    o.fu.add(g);
  }
}
const ojGrow = () => {
  const o = denModel('x_oji'),
    c = CROPS[S.den.pl.k];
  if (!o.cr || !c) return;
  const k = clamp(S.den.pl.t / (c[2] * 0.6));
  for (const q of o.cr.children) {
    q.children[0].scale.setScalar(0.3 + k * 0.9);
    q.children[1].visible = k >= 1;
  }
};
const ojRipe = () => CROPS[S.den.pl.k] && S.den.pl.t >= CROPS[S.den.pl.k][2] * 0.6;
// いっしょに 旅をする 住人（もう 会っている子）
const ojGuests = () => [
  ...Object.keys(npcs)
    .filter(
      (k) =>
        !NPCS[k].ferry &&
        !NPCS[k].boat &&
        !/^(pf|cf)/.test(k) &&
        (NPCS[k].show?.() ?? true) &&
        hyp(npcs[k].g.position.x, npcs[k].g.position.z) < 700,
    )
    .map((k) => [k, NPCS[k].n.replace(/（.*/, ''), npcs[k].g]),
  ...Object.keys(resM)
    .filter((k) => living(k))
    .map((k) => ['r_' + k, RES[k].n, resM[k].g]),
];
function ojFree() {
  ojPut(null);
  if (!oj) return;
  platforms.splice(platforms.indexOf(oj.P[0]), 1);
  oj.g.remove(oj.in);
  scene.remove(oj.g);
  oj = null;
  ojEnd();
  denHud();
}
// 乗っている状態から、せなかを 歩く状態へ
function ojWalk(quiet) {
  const p = P.pos.clone(),
    yw = P.yaw;
  if (dimOf(p.x)) return toast('ここでは、せなかに おりられないみたい'), false;
  if (height(p.x, p.z) > -0.8) return toast('海や 湖に うかんでから、せなかに おりよう'), false;
  if (p.y > 3) return false;
  mountOff(1);
  const o = denModel('x_oji'),
    g = new T.Group(),
    i = new T.Group();
  i.scale.setScalar(MOUNTS.x_oji.s);
  i.add(o.g);
  g.add(i);
  scene.add(g);
  oj = { g, in: i, o, x: p.x, y: 0, z: p.z, yaw: yw, sp: 0, go: null, et: 16, tt: 0 };
  oj.P = [ojPlat(oj)];
  platforms.push(oj.P[0]);
  o.g.position.set(0, 0, 0);
  g.position.set(oj.x, 0, oj.z);
  g.rotation.y = yw;
  const [x, z] = ojOut(oj, -0.35, 0.62);
  P.pos.set(x, (oj.P[0].fn(x, z) ?? 3) + 0.15, z);
  if (P2.on) P2.pos.copy(P.pos);
  P.vel.set(0, 0, 0);
  P.ground = false;
  // 小屋に かくれない むきから 見る
  Cam.yaw = yw + 4.5;
  Cam.pitch = Math.max(Cam.pitch, 0.5);
  Snd.play('splash');
  if (!quiet) toast('せなかの 島に おりた！ 行き先を えらぶと、歩いているあいだも 進んでくれるよ');
  denHud();
  save(1);
  return true;
}
// ---- 海の道 ---- 島の まわりを ぐるっと かこむ 輪
let ojRg = null;
function ojRing(a) {
  if (!ojRg) {
    const L = range(72).map((i) => {
      const b = (i / 72) * TAU;
      for (let r = 640; r > 200; r -= 4) if (height(Math.sin(b) * r, Math.cos(b) * r) > -3) return r;
      return 480;
    });
    ojRg = L.map((_, i) => Math.max(...[-2, -1, 0, 1, 2].map((j) => L[(i + j + 72) % 72])) + 36);
    for (let q = 0; q < 2; q++) ojRg = ojRg.map((r, i) => (ojRg[(i + 71) % 72] + r * 2 + ojRg[(i + 1) % 72]) / 4);
  }
  const u = ((((a / TAU) % 1) + 1) % 1) * 72,
    i = u | 0;
  return lerp(ojRg[i % 72], ojRg[(i + 1) % 72], u - i);
}
const ojPlaces = () => {
  const D = ['南', '南東', '東', '北東', '北', '北西', '西', '南西'];
  return D.map((n, i) => {
    const a = (i / 8) * TAU,
      r = ojRing(a) - 66;
    return { a, n: `${n}の ${BIOME_NAME[biomeAt(Math.sin(a) * r, Math.cos(a) * r)] || '海べ'}` };
  });
};
function ojGo(a, n, round) {
  if (P.mt?.k == 'x_oji' && !ojWalk(1)) return;
  if (!oj) return;
  if (hyp(oj.x, oj.z) < 330) return toast('ここは 島の 中の 水べ。海に 出てから 行き先を えらぼう');
  oj.go = { a, n, l: round ? TAU : null };
  Snd.play('splash');
  toast(round ? '「ふぉっ ふぉっ。では、島を ひとまわり するかのう」' : `「${n}じゃな。のんびり 行こうかの」`);
  denHud();
}
function ojStep(dt, t) {
  if (S.book.x_oji && (oj || P.mt?.k == 'x_oji') && S.den.pl.k && !ojRipe()) {
    S.den.pl.t += dt;
    if (ojRipe()) toast(`オジジの はたけで、${CROPS[S.den.pl.k][0]}が みのったよ！`);
    ojGrow();
  }
  if (oj || P.mt?.k == 'x_oji') {
    const g = denModel('x_oji').gu;
    if (g) {
      g.children[0].position.y = Math.abs(Math.sin(t * 2.6)) * 0.12 * (Math.sin(t * 0.4) > 0.4 ? 1 : 0);
      g.children[0].rotation.z = Math.sin(t * 1.3) * 0.05;
    }
  }
  if (!oj) return;
  const o = oj,
    y0 = ojBob(),
    x0 = o.x,
    z0 = o.z,
    a0 = o.yaw,
    inn = inTT(), // 小屋の 中に いるあいだも、旅は つづく
    on = inn || ojOn(),
    on2 = !inn && P2.on && ojOn(P2.pos);
  o.o.anim(t);
  const d = hyp(P.pos.x - o.x, P.pos.z - o.z);
  if (!inn && (d > 150 || P.room || dimOf(P.pos.x))) return ojFree();
  // 進む
  let want = 0,
    ta = o.yaw;
  const G_ = o.go;
  if (G_ && on && !P.fish && !talk.on && !ojPl && panel == null) want = 12;
  if (G_ && on && panel) want = 5;
  if (ojE?.slow) want = Math.min(want, ojE.slow());
  if (G_) {
    const a = Math.atan2(o.x, o.z),
      r = hyp(o.x, o.z);
    let q = Math.atan2(Math.sin(G_.a - a), Math.cos(G_.a - a));
    const s = G_.l != null ? 1 : Math.sign(q) || 1;
    if (G_.l != null) {
      const da = Math.atan2(Math.sin(a - (G_.pa ?? a)), Math.cos(a - (G_.pa ?? a)));
      G_.pa = a;
      G_.l -= da;
      q = G_.l;
    }
    if (Math.abs(q) < 0.03 || (G_.l != null && G_.l < 0.02)) {
      o.go = null;
      toast(G_.l != null ? '「ひとまわり、したぞい。よい 旅じゃった」' : `「${G_.n}に ついたぞい」`);
      Snd.play('got');
      denHud();
    } else {
      // 輪の 少し先を めざす。輪から 遠いときは、まず 輪へ
      const b = a + s * Math.min(0.09, Math.abs(q)),
        R = ojRing(b),
        m = Math.abs(R - r) > 60 ? a + s * 0.02 : b,
        R2 = ojRing(m);
      ta = Math.atan2(Math.sin(m) * R2 - o.x, Math.cos(m) * R2 - o.z);
      // 前に 陸が あれば 沖へ
      if (height(o.x + Math.sin(ta) * 13, o.z + Math.cos(ta) * 13) > -1.4) ta = a;
    }
  }
  if (ojE?.at && G_) ta = Math.atan2(ojE.at[0] - o.x, ojE.at[1] - o.z);
  o.sp = lerp(o.sp, want, 1 - Math.exp(-dt * (ojE?.slow ? 1.6 : 0.9)));
  if (o.sp < 0.05) o.sp = 0;
  const w = Math.atan2(Math.sin(ta - o.yaw), Math.cos(ta - o.yaw));
  o.tr = lerp(o.tr || 0, want ? clamp(w * 1.4, -0.5, 0.5) : 0, 1 - Math.exp(-dt * 2));
  o.yaw += o.tr * dt;
  const nx = o.x + Math.sin(o.yaw) * o.sp * dt,
    nz = o.z + Math.cos(o.yaw) * o.sp * dt;
  if (height(nx + Math.sin(o.yaw) * 5, nz + Math.cos(o.yaw) * 5) < -0.7) (o.x = nx), (o.z = nz);
  else o.sp *= 0.8;
  o.g.position.set(o.x, 0, o.z);
  o.g.rotation.y = o.yaw;
  if (o.sp > 3 && !inn) {
    o.tt += dt;
    if (Math.random() < dt * 16) {
      const s = Math.random() < 0.5 ? -1 : 1,
        [x, z] = ojOut(o, s * 1.9, 1.7);
      puff(dnV(x, 0.2, z), 2, ['#fff', '#d8f4ff'], { s: 1.6, vy: 2.2, g: 6, sz: 0.34, l: 0.9 });
    }
  }
  // せなかの上の みんなを いっしょに はこぶ
  const da = o.yaw - a0,
    dy = ojBob() - y0,
    c = Math.cos(da),
    s = Math.sin(da),
    move = (p) => {
      const x = p.x - x0,
        z = p.z - z0;
      p.x = o.x + x * c + z * s;
      p.z = o.z - x * s + z * c;
      p.y += dy;
    };
  if (on && !inn) {
    move(P.pos);
    P.yaw += da;
    Cam.yaw += da;
    // 小屋や 家具に ぶつかる
    const [lx, lz] = ojIn(o, P.pos.x, P.pos.z);
    for (const [x, z, r] of [
      ...OJH,
      ...S.den.it.map((f) => [f[1], f[2], Math.min(0.42, ((FURN[f[0]]?.[2] || 0.5) * 0.75) / OJK())]),
    ]) {
      const e = hyp(lx - x, lz - z),
        R = r + (r ? 0.16 : 0);
      if (e < R && e > 0.001 && !ojPl) {
        const [wx, wz] = ojOut(o, x + ((lx - x) / e) * R, z + ((lz - z) / e) * R);
        P.pos.x = wx;
        P.pos.z = wz;
        break;
      }
    }
  }
  if (on2) move(P2.pos), (P2.yaw += da);
  if (on != o.on) (o.on = on), denHud();
  if (!on && o.go && !o.wt) (o.wt = 1), toast('「おっと、おちたかの。まっておるから、もどっておいで」');
  if (on) o.wt = 0;
  if (ojPl) ojPutStep();
  if (inn) ttStep(dt, t);
  ojEvents(dt, t, on && !inn);
}
// ---- 旅の 出来事 ----
function ojEnd() {
  if (!ojE) return;
  if (ojE.P) for (const p of ojE.P) platforms.splice(platforms.indexOf(p), 1);
  if (ojE.g) oroDrop(ojE.g);
  ojE = null;
}
const ojGift = () => {
  // たるの なかみ
  const r = Math.random();
  if (r < 0.4) {
    const n = 8 + ((Math.random() * 14) | 0);
    S.pearls += n;
    return `しんじゅ ${n}こ`;
  }
  if (r < 0.75) {
    const L = Object.keys(CROPS).filter((k) => !CROPS[k][6]),
      k = L[(Math.random() * L.length) | 0];
    S.bag[k] = Math.min(99, have(k) + 4);
    return `${CROPS[k][0]} 4こ`;
  }
  const L = [
    '「この ビンを ひろった人へ。海の むこうでも、おなじ 月が 見えていますか」',
    '「島ガメに のった うぱを 見た！ だれも 信じてくれないけれど、ほんとうなんだ」',
    '「きょうは なぎ。なにも おきない日が、いちばん すてきな日かもしれない」',
    '「たからの地図……だと 思ったら、だれかの かいものメモ。にんじん、たまご、しお」',
  ];
  S.pearls += 5;
  return `手紙。${L[(Math.random() * L.length) | 0]}（しんじゅ 5こも 入っていた）`;
};
const OJV = {
  // 流れてくる たる
  barrel(o) {
    const s = Math.random() < 0.5 ? -1 : 1,
      f = 30,
      x = o.x + Math.sin(o.yaw) * f + Math.cos(o.yaw) * s * 7.2,
      z = o.z + Math.cos(o.yaw) * f - Math.sin(o.yaw) * s * 7.2,
      g = new T.Mesh(
        merge([
          part(cyl(0.55, 0.55, 0.7, 20), { c: '#c98f56', t: '#e2b47c', p: [0, 0.35, 0] }),
          part(cyl(0.55, 0.46, 0.5, 20), { c: '#a8713f', p: [0, -0.25, 0] }),
          ...[-0.2, 0.35].map((y) => part(tor(0.56, 0.05, 8, 26), { c: '#5a6a78', p: [0, y, 0], r: [Math.PI / 2, 0, 0] })),
          part(sph(0.12, 10, 8), { c: '#ffd24a', p: [0, 0.76, 0] }),
        ]),
        propMat,
      );
    g.castShadow = true;
    g.position.set(x, 0.1, z);
    scene.add(g);
    toast('あっ、なにか 流れてくる！ たるかな？');
    return {
      g,
      L: 26,
      slow: () => (hyp(g.position.x - oj.x, g.position.z - oj.z) < 12 ? 1.2 : 12),
      step(t) {
        g.position.y = 0.1 + Math.sin(t * 1.7) * 0.14;
        g.rotation.set(Math.sin(t * 1.1) * 0.2, t * 0.3, 0.3 + Math.sin(t * 1.4) * 0.15);
      },
      near(c, D) {
        const d = hyp(g.position.x - P.pos.x, g.position.z - P.pos.z);
        if (d < 8.5)
          c(0, 'たるを ひきあげる', () => {
            const n = ojGift();
            puff(g.position, 40, ['#fff', '#bdf3ff', '#ffe27a'], { s: 4, vy: 6, g: 9 });
            Snd.play('got');
            toast(`たるの 中から、${n}`);
            hud();
            save(1);
            ojEnd();
          });
      },
    };
  },
  // 魚の むれ
  fish(o) {
    const L = Object.keys(FISH).filter((k) => !isLeg(k) && !LUFISH[k] && /sea/.test(FISH[k][1] || '')),
      k = L[(Math.random() * L.length) | 0] || Object.keys(FISH)[0],
      G_ = merge(fishGeo(k)),
      g = new T.InstancedMesh(G_, propMat, 9),
      M = new T.Object3D(),
      s = Math.random() < 0.5 ? -1 : 1;
    G_.computeBoundingSphere();
    const k1 = 0.6 / G_.boundingSphere.radius;
    g.frustumCulled = false;
    scene.add(g);
    let n = 3;
    toast('ぴちぴちっ！ 魚の むれが いっしょに 泳いでいる！');
    return {
      g,
      L: 30,
      step(t) {
        for (let i = 0; i < 9; i++) {
          const q = (t * 0.55 + i * 0.37) % 1,
            [x, z] = ojOut(oj, s * (3.4 + (i % 3) * 0.55), 1.6 - i * 0.42 + q * 1.1);
          M.position.set(x, Math.sin(q * Math.PI) * 2.1 - 0.5, z);
          M.rotation.set(-Math.cos(q * Math.PI) * 0.9, oj.yaw, 0);
          M.scale.setScalar(k1);
          M.updateMatrix();
          g.setMatrixAt(i, M.matrix);
          if (q < 0.03) puff(dnV(x, 0.1, z), 3, ['#fff', '#bdf3ff'], { s: 1.2, vy: 2.4, g: 8 });
        }
        g.instanceMatrix.needsUpdate = true;
      },
      near(c) {
        if (ojOn())
          c(0.02, `あみで すくう（あと ${n}かい）`, () => {
            const cm = Math.round(20 + Math.random() * 30),
              nw = !S.book[k];
            if (nw) register(k, cm);
            S.bag.sakana = Math.min(99, have('sakana') + 1);
            S.pearls += 4;
            Snd.play('splash');
            puff(dnV(P.pos.x, P.pos.y + 1, P.pos.z), 24, ['#fff', '#bdf3ff'], { s: 3, vy: 4, g: 9 });
            toast(`${FISH[k][0]}を すくった！${nw ? ' ずかんに のったよ' : ''}`);
            hud();
            if (--n <= 0) ojEnd(), save(1);
          });
      },
    };
  },
  // くじらと ならんで 泳ぐ
  whale(o) {
    const g = new T.Mesh(merge(critGeo('x_kujira')), M_('#ffffff', { v: 1 })),
      s = Math.random() < 0.5 ? -1 : 1;
    g.scale.setScalar(4.6);
    g.castShadow = true;
    scene.add(g);
    let e = 3;
    toast('ぼぉぉーん……。くじらが、となりを 泳いでいる！');
    Snd.note(90, 0, 2.6, 0.2, 'sine', 150);
    return {
      g,
      L: 32,
      a: 0,
      step(t, dt) {
        this.a += dt;
        const k = Math.min(1, this.a / 5, (32 - this.a) / 4),
          [x, z] = ojOut(oj, s * (7.6 + (1 - k) * 9), 0.6 + Math.sin(t * 0.3) * 1.2),
          j = Math.sin(t * 0.62);
        g.rotation.order = 'YXZ';
        g.position.set(x, -2.3 + j * 1.9 - (1 - k) * 4, z);
        g.rotation.set(-Math.cos(t * 0.62) * 0.24, oj.yaw, 0);
        if (j > 0.75 && Math.random() < dt * 40)
          puff(dnV(x, g.position.y + 4.6, z), 3, ['#fff', '#bdf3ff'], { s: 2.2, vy: 9, g: 9, sz: 0.4, l: 1.4 });
        if ((e -= dt) < 0 && k == 1) {
          e = 3.2;
          const [px, pz] = ojOut(oj, -s * 0.2, 0.5),
            y = oj.P[0].fn(px, pz) ?? 2;
          oroPearl(dnV(px, y + 2.5, pz), 4);
          Snd.note(120, 0, 1.4, 0.1, 'sine', 220);
        }
      },
    };
  },
  // イルカの むれ
  dolphin(o) {
    const k = Object.keys(CRIT).find((q) => CRIT[q][5] == 'dolphin');
    if (!k) return null;
    const G_ = merge(critGeo(k)),
      g = new T.Group(),
      L = range(4).map(() => {
        const m = new T.Mesh(G_, M_('#ffffff', { v: 1 }));
        m.rotation.order = 'YXZ';
        m.scale.setScalar(1.7);
        m.castShadow = true;
        g.add(m);
        return m;
      });
    scene.add(g);
    if (!S.book[k]) register(k, 1);
    toast('イルカたちが、きょうそうを しかけてきた！');
    return {
      g,
      L: 24,
      step(t) {
        L.forEach((m, i) => {
          const q = (t * 0.6 + i * 0.27) % 1,
            [x, z] = ojOut(oj, (i % 2 ? 1 : -1) * (3.4 + (i >> 1) * 0.9), 2.4 - i * 0.4 + q * 1.4);
          m.position.set(x, q < 0.7 ? Math.sin((q / 0.7) * Math.PI) * 2.8 - 0.4 : -0.9, z);
          m.rotation.set(q < 0.7 ? -Math.cos((q / 0.7) * Math.PI) * 0.9 : 0, oj.yaw, 0);
          if (q < 0.02 || (q > 0.69 && q < 0.71)) puff(dnV(x, 0.1, z), 5, ['#fff', '#bdf3ff'], { s: 2, vy: 4, g: 9 });
        });
      },
    };
  },
  // しらない 小島
  isle(o) {
    const s = Math.random() < 0.5 ? -1 : 1,
      f = 62,
      x = o.x + Math.sin(o.yaw) * f + Math.cos(o.yaw) * s * 15,
      z = o.z + Math.cos(o.yaw) * f - Math.sin(o.yaw) * s * 15;
    if (height(x, z) > -4) return null;
    const D_ = [x - Math.cos(o.yaw) * s * 12, z + Math.sin(o.yaw) * s * 12];
    const { bb, tb, bl } = Kata(),
      g = new T.Mesh(
        merge([
          bb(
            [
              [0, -1.4, 0, 3.2],
              [2, -1.3, 0.8, 2.3],
              [-2, -1.4, -0.6, 2.4],
              [0.4, -1.5, -2, 2.2],
            ],
            '#e3c888',
            '#fff0c4',
            { k: 0.4, c: [0, -1.2, 0] },
          ),
          bb(
            [
              [-0.8, -0.35, -0.9, 1.9],
              [0.8, -0.5, -0.4, 1.6],
            ],
            '#5fa04a',
            '#b6e07a',
            { k: 0.3, c: [0, -0.4, -0.6] },
          ),
          tb(
            [
              [-1.2, 1.1, -1.2],
              [-1.0, 2.6, -1.2],
              [-0.5, 4.2, -1.1],
            ],
            [0.26, 0.19, 0.14],
            '#8a6242',
            '#c99a6a',
            12,
            18,
          ),
          ...range(7).map((i) => {
            const a = (i / 7) * TAU;
            return tb(
              [
                [-0.5, 4.2, -1.1],
                [-0.5 + Math.cos(a) * 0.9, 4.55, -1.1 + Math.sin(a) * 0.9],
                [-0.5 + Math.cos(a) * 1.9, 3.7, -1.1 + Math.sin(a) * 1.9],
              ],
              [0.08, 0.26, 0.03],
              '#3f8f45',
              '#a4dc66',
              8,
              12,
            );
          }),
          bl(0.2, '#8a5a34', [-0.4, 4.0, -0.95]),
          part(box(1.1, 0.6, 0.7), { c: '#a8683a', t: '#d89a5c', p: [1.6, 1.45, 0.7], r: [0, -0.4, 0] }),
          part(cyl(0.36, 0.36, 1.12, 16), { c: '#c98448', p: [1.6, 1.75, 0.7], r: [0, -0.4, Math.PI / 2] }),
          part(box(0.18, 0.26, 0.08), { c: '#ffd24a', p: [1.46, 1.72, 1.08], r: [0, -0.4, 0] }),
        ]),
        propMat,
      );
    g.castShadow = g.receiveShadow = true;
    g.position.set(x, 0, z);
    scene.add(g);
    const P_ = [
      { x, z, y: 0.95, r: 4.3 },
      { x, z, y: 1.45, r: 3.0 },
    ];
    platforms.push(...P_);
    let got = 0;
    toast('「ほう、地図に ない 小島じゃ。よってみるかの」');
    return {
      g,
      P: P_,
      L: 90,
      slow() {
        // 小島の 横に 船つきば（12mはなれた所）へ よせて とまる
        const d = hyp(D_[0] - oj.x, D_[1] - oj.z);
        this.mn = Math.min(this.mn ?? 999, d);
        if (d < 1.5 || (d > this.mn + 2 && d < 25)) this.st = 1;
        this.at = this.go || this.st ? null : D_;
        return this.go ? 12 : this.st ? 0 : clamp(d * 0.6, 1.2, 12);
      },
      step(t) {
        if (hyp(x - oj.x, z - oj.z) > 60 && (this.go || !oj.go)) this.L = 0;
      },
      near(c) {
        const d = hyp(P.pos.x - x - 1.6, P.pos.z - z - 0.7);
        if (d < 3 && !got)
          c(d * 0.3, 'たからばこを あける', () => {
            got = 1;
            S.pearls += 30;
            for (let i = 0; i < 6; i++) oroPearl(dnV(x + 1.6, 2, z + 0.7), 2);
            const n = ojGift();
            puff(dnV(x + 1.6, 2, z + 0.7), 50, ['#ffe27a', '#fff'], { s: 4, vy: 6 });
            Snd.play('win');
            toast(`しんじゅ 30こと、${n}`);
            hud();
            save(1);
          });
        if (ojOn() && !this.go && hyp(x - oj.x, z - oj.z) < 24 && this.st)
          c(2.6, 'もう 出発する', () => ((this.go = 1), toast('「では、行くとするかの」')));
      },
    };
  },
};
let ojLast = '';
function ojEvents(dt, t, on) {
  const o = oj;
  if (ojE) {
    ojE.L -= dt;
    ojE.step?.(t, dt);
    if (ojE && ojE.L <= 0) ojEnd();
    return;
  }
  if (!on || !o.go || o.sp < 7 || (o.et -= dt) > 0) return;
  o.et = 14 + Math.random() * 14;
  const L = Object.keys(OJV).filter((k) => k != ojLast),
    k = L[(Math.random() * L.length) | 0],
    e = OJV[k](o);
  if (e) (ojE = e), (ojLast = k), Snd.play('bell');
}
// ---- 家具を おく ----
function ojPut(k, r = 0) {
  if (ojPl) scene.remove(ojPl.m), ojPl.m.geometry.dispose(), (ojPl = null);
  if (k) {
    const m = new T.Mesh(furnGeo(k, 0).clone(), propMat);
    m.scale.setScalar(0.9);
    m.castShadow = true;
    scene.add(m);
    ojPl = { k, r, m };
    dnSay(`${FURN[k][0]}を もった`);
  }
  denHud();
}
function ojPutStep() {
  const q = ojPl,
    y = oj.P[0].fn(P.pos.x + Math.sin(P.yaw) * 1.35, P.pos.z + Math.cos(P.yaw) * 1.35),
    x = P.pos.x + Math.sin(P.yaw) * 1.35,
    z = P.pos.z + Math.cos(P.yaw) * 1.35,
    [lx, lz] = ojIn(oj, x, z);
  q.ok = y != null && OJH.every(([a, b, r], i) => hyp(lx - a, lz - b) > (i == 2 ? 0.5 : r + 0.12));
  q.at = [lx, lz];
  q.m.position.set(x, (y ?? P.pos.y) + (q.ok ? 0.04 : 0.6), z);
  q.m.rotation.y = oj.yaw + q.r;
  if (!ojOn()) ojPut(null);
}
function ojSet() {
  const q = ojPl;
  if (!q) return;
  if (!q.ok) return toast('ここには おけないみたい。せなかの 上の、あいている所へ');
  S.den.it.push([q.k, +q.at[0].toFixed(3), +q.at[1].toFixed(3), +(((q.r % TAU) + TAU) % TAU).toFixed(3)]);
  ojPut(null);
  ojDress();
  Snd.play('got');
  save(1);
}
function ojPick() {
  const c = CROPS[S.den.pl.k];
  if (!c || !ojRipe()) return;
  const n = c[3] * 3;
  S.bag[S.den.pl.k] = Math.min(99, have(S.den.pl.k) + n);
  S.den.pl = { k: '', t: 0 };
  ojDress();
  Snd.play('got');
  toast(`せなかの はたけで、${c[0]}が ${n}こ とれた！`);
  hud();
  save(1);
}
const OJTALK = [
  '「わあ、せなかの上なのに、ぜんぜん ゆれないね！」',
  '「あの 雲、オジジに にてない？ ……ちょっと ねむそうな ところが」',
  '「さそってくれて ありがとう。海から 見る 島って、こんなに 大きいんだね」',
  '「しおの においがする。おなか すいてきちゃった」',
  '「ねえ、つぎは どこへ 行く？ どこでも いいよ、いっしょなら」',
];
MORE.oji = (b) => {
  const T_ = { go: '行き先', kazari: 'かざる', hatake: 'はたけ', gu: 'おきゃくさん' },
    d = S.den;
  let h = `<h2>オジジの せなか</h2><div class="slots">${Object.entries(T_)
    .map(([k, n]) => `<button data-tb="${k}" aria-pressed="${ojTb == k}">${n}</button>`)
    .join('')}</div>`;
  const own = (k) => Math.max(0, ...S.homes.map((q) => q.own[k] || 0));
  if (ojTb == 'go')
    h += `<p>えらぶと、せなかを 歩いているあいだも 進んでくれます。とちゅうで、いろいろな 出来事が あるかも。</p><div class="grid ojg"><button class="mini w" data-go="r">島を ひとまわり</button>${ojPlaces()
      .map((q, i) => `<button class="mini w" data-go="${i}">${q.n}</button>`)
      .join('')}${oj?.go ? '<button class="mini w" data-go="x">とまる</button>' : ''}</div>`;
  if (ojTb == 'kazari') {
    const L = Object.keys(FURN).filter(
      (k) => FURN[k][3] && !FURN[k].mine && own(k) > 0 && (FURN[k][2] || 1) <= 1.15 && !isPlot(k) && !FURN[k].wall,
    );
    h += `<p>もっている 家具を、すきな 場所と むきで おけます（いま ${d.it.length} / 12）。おいた 家具は、そばへ行くと 動かせます。家に おいた 分とは べつに 使えます。小屋の 中は、きのこの 小屋に 入って「もようがえ」で。</p>${
      oj && ojOn() ? '' : '<p>※ せなかに おりているときに おけます。</p>'
    }<div class="grid">${L.map((k) => {
      const n = own(k) - d.it.filter((f) => f[0] == k).length;
      return `<button class="it" data-k="${k}" ${n > 0 && d.it.length < 12 && ojOn() ? '' : 'disabled'}><canvas data-u="${k}" width="160" height="160"></canvas><b>${FURN[k][0]}</b><small>あと ${Math.max(0, n)}</small></button>`;
    }).join('')}</div>`;
  }
  if (ojTb == 'hatake')
    h += d.pl.k
      ? `<div class="q"><b>${CROPS[d.pl.k][0]}</b><small>${ojRipe() ? 'みのっている！ はたけの そばで とれるよ' : `そだっている とちゅう（${Math.floor(clamp(d.pl.t / (CROPS[d.pl.k][2] * 0.6)) * 100)}%）。オジジと いっしょにいるあいだ そだつよ`}</small></div>${ojRipe() ? '<button class="mini w" id="ojh">しゅうかくする</button>' : ''}`
      : `<p>そだてたい たねを えらんでください。水やりは いりません。</p><div class="grid ojg">${Object.keys(CROPS)
          .filter((k) => !CROPS[k][6])
          .map(
            (k) =>
              `<button class="mini w" data-c="${k}" ${S.pearls < CROPS[k][1] * 2 ? 'disabled' : ''}><b>${CROPS[k][0]}</b><br><small>しんじゅ ${CROPS[k][1] * 2} → ${CROPS[k][3] * 3}こ</small></button>`,
          )
          .join('')}</div>`;
  if (ojTb == 'gu')
    h += `<p>住人を 1人、旅に さそえます。</p><div class="grid ojg"><button class="mini w" data-g="">だれも さそわない</button>${ojGuests()
      .map(
        ([k, n]) => `<button class="mini w" data-g="${k}" aria-pressed="${d.gs == k}">${d.gs == k ? '★ ' : ''}${esc(n)}</button>`,
      )
      .join('')}</div>`;
  b.innerHTML = h;
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e)));
  on('[data-tb]', (e) => ((ojTb = e.dataset.tb), Snd.play('ui'), redraw(), ($('#pb').scrollTop = 0)));
  on('[data-go]', (e) => {
    const v = e.dataset.go;
    closePanel();
    if (v == 'x') return oj && (oj.go = null), denHud();
    v == 'r' ? ojGo(0, '', 1) : ojGo(ojPlaces()[+v].a, ojPlaces()[+v].n);
  });
  on('[data-k]', (e) => (closePanel(), ojPut(e.dataset.k)));
  on('#ojh', () => (ojPick(), redraw()));
  on('[data-c]', (e) => {
    const k = e.dataset.c;
    S.pearls -= CROPS[k][1] * 2;
    d.pl = { k, t: 0 };
    ojDress();
    Snd.play('got');
    toast(`${CROPS[k][0]}の たねを まいた！`);
    hud();
    save(1);
    redraw();
  });
  on('[data-g]', (e) => {
    d.gs = e.dataset.g;
    ojDress();
    Snd.play('got');
    if (d.gs) toast('「わーい！ いっしょに 行く！」');
    save(1);
    redraw();
  });
  thumbQ = [...b.querySelectorAll('[data-u]')];
};
// 近くで できること
function ojNear(c) {
  const p = P.pos;
  if (!oj || P.room) return;
  const on = ojOn(),
    d = hyp(p.x - oj.x, p.z - oj.z);
  if (!on) {
    if (!P.mt && d < 15 && p.y < 6)
      c(Math.min(2.2, d * 0.25), 'オジジの せなかに もどる', () => {
        const [x, z] = ojOut(oj, -0.35, 0.62);
        p.set(x, (oj.P[0].fn(x, z) ?? 3) + 0.2, z);
        P.vel.set(0, 0, 0);
        P.swim = false;
        if (P2.on) P2.pos.copy(p);
        puff(dnV(x, p.y, z), 20, ['#bdf3ff', '#fff'], { s: 3, vy: 4 });
        Snd.play('splash');
      });
    ojE?.near?.(c);
    return;
  }
  if (ojPl) return;
  const [lx, lz] = ojIn(oj, p.x, p.z),
    k = OJK(),
    e = hyp(lx - OJG[0], lz - OJG[1]) * k,
    dh = (hyp(lx - OJH[0][0], lz - OJH[0][1]) - OJH[0][2]) * k;
  if (dh < 1.7) c(dh * 0.5, 'オジジの おうちに 入る', ttEnter);
  if (e < 1.35)
    c(
      e * 0.6,
      !S.den.pl.k ? 'たねを まく' : ojRipe() ? CROPS[S.den.pl.k][0] + 'を しゅうかくする' : 'はたけの ようすを 見る',
      () => {
        if (ojRipe()) return ojPick();
        ojTb = 'hatake';
        openPanel('oji');
      },
    );
  S.den.it.forEach((f, i) => {
    const q = hyp(lx - f[1], lz - f[2]) * k;
    if (FURN[f[0]] && q < 1.5)
      c(q * 0.7 + 0.5, FURN[f[0]][0] + 'を うごかす', () => {
        S.den.it.splice(i, 1);
        ojDress();
        ojPut(f[0], f[3]);
      });
  });
  const g = oj.o.gu;
  if (g) {
    const q = hyp(lx - g.position.x, lz - g.position.z) * k;
    if (q < 2) {
      const n = ojGuests().find((e) => e[0] == S.den.gs);
      c(q * 0.6, (n?.[1] || '') + 'と 話す', () => say(n?.[1] || '', [OJTALK[(Math.random() * OJTALK.length) | 0]], null));
    }
  }
  ojE?.near?.(c);
}
// 下の ボタン（せなかを 歩いているとき）
const ojBtn = (d, i) => {
  if (d == 'ojp') return i == 0 ? ojSet() : i == 1 ? (ojPl.r += Math.PI / 4) : ojPut(null);
  if (i == 0) return mountUp('x_oji');
  if (i == 1) {
    if (oj.go) return (oj.go = null), toast('「ひとやすみじゃな」'), denHud();
    return (ojTb = 'go'), openPanel('oji');
  }
  ojTb = ojTb == 'go' ? 'kazari' : ojTb;
  openPanel('oji');
};
