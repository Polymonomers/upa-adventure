'use strict';
// 家具をおくときの 目じるし: 黄色いふちどり、足もとの わくと 向き、床のマス目、かべまでの線、ひとこと
let okSnap = true, // 「そろえる」: マス目と かべに ぴったり
  okTop = null, // 「まうえ」から見ているあいだ、もとの カメラ
  okG = null;
const OKC = { ok: '#ffd21f', near: '#ff9a2e', bad: '#ff3b4e' };
// ひとまわり大きい裏面をぬって、ふちどりにする
function rimOf(m, mat, w = 0.16) {
  const g = m.geometry;
  g.computeBoundingBox();
  const c = g.boundingBox.getCenter(V3()),
    z = g.boundingBox.getSize(V3()),
    s = V3(1 + w / Math.max(z.x, 0.3), 1 + w / Math.max(z.y, 0.3), 1 + w / Math.max(z.z, 0.3)),
    o = new T.Mesh(g, mat);
  o.scale.copy(s);
  o.position.copy(c).multiply(V3(1 - s.x, 1 - s.y, 1 - s.z));
  m.add(o);
  return o;
}
const okMat = (o) =>
  new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    side: T.DoubleSide,
    toneMapped: false,
    fog: false,
    depthWrite: false,
    ...o,
  });
// うすい板を あつめた 形。q(4つの角, 色)
function okQuads() {
  const p = [],
    c = [],
    k = new T.Color();
  const q = (a, b, d, e, col) => {
    k.set(col);
    for (const v of [a, b, d, a, d, e]) p.push(...v), c.push(k.r, k.g, k.b);
  };
  return {
    q,
    // 点aから点bへの 太さwの線。n は 面の向き
    l(a, b, w, col, n = [0, 1, 0]) {
      const d = V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
        s = d
          .cross(V3(...n))
          .normalize()
          .multiplyScalar(w / 2);
      q(
        [a[0] + s.x, a[1] + s.y, a[2] + s.z],
        [b[0] + s.x, b[1] + s.y, b[2] + s.z],
        [b[0] - s.x, b[1] - s.y, b[2] - s.z],
        [a[0] - s.x, a[1] - s.y, a[2] - s.z],
        col,
      );
    },
    set(m) {
      m.geometry.dispose();
      m.geometry = new T.BufferGeometry();
      m.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      m.geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      m.visible = p.length > 0;
    },
  };
}
// 家具の 足もとの四角 [x0, x1, z0, z1, 高さ]（むきを かえる前）
const okBox = (k, v) => {
  const g = furnGeo(k, v || 0);
  if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox;
  return [b.min.x, b.max.x, b.min.z, b.max.z, b.max.y];
};
const okCor = (b, x, z, r) => {
  const c = Math.cos(r),
    s = Math.sin(r);
  return [
    [b[0], b[2]],
    [b[1], b[2]],
    [b[1], b[3]],
    [b[0], b[3]],
  ].map(([a, d]) => [x + c * a + s * d, z - s * a + c * d]);
};
// 四角どうしが かさなっているか
const okHit = (A, B) =>
  [A, B].every((q) =>
    [0, 1].every((i) => {
      const nx = q[i + 1][1] - q[i][1],
        nz = q[i][0] - q[i + 1][0],
        l = hyp(nx, nz) || 1,
        f = (P_) => P_.map((v) => (v[0] * nx + v[1] * nz) / l),
        a = f(A),
        b = f(B);
      return Math.min(Math.max(...a), Math.max(...b)) - Math.max(Math.min(...a), Math.min(...b)) > 0.06;
    }),
  );
// マス目と かべに そろえる。かべの ちかくでは、うしろが かべに ぴったりつく
function okAlign(p, x, z) {
  if (!okSnap || (p.old && p.x === p.old.x && p.z === p.old.z && p.r === p.old.r)) return [x, z];
  const F = FURN[p.k],
    g = F.small ? 0.125 : 0.25,
    C_ = okCor(okBox(p.k, p.v), 0, 0, p.r);
  return [
    [x, 0, ...roomSpan(HW, P.room ? P.fl : 0, x, p.k)],
    [z, 1, -HD, HD],
  ].map(([v, i, a, w]) => {
    const n = Math.round(v / g) * g;
    if (!P.room || F.small) return n;
    const lo = Math.min(...C_.map((c) => c[i])) - 0.03,
      hi = Math.max(...C_.map((c) => c[i])) + 0.03;
    if (hi - lo > w - a) return v;
    return v + lo < a + 0.2 ? a - lo : v + hi > w - 0.2 ? w - hi : clamp(n, a - lo, w - hi);
  });
}
function okStart() {
  okG = { g: new T.Group(), key: '' };
  for (const [k, o, r] of [
    ['grid', { opacity: 0.34 }, 3],
    ['fill', { opacity: 0.36 }, 4],
    ['line', { opacity: 0.95, depthTest: false }, 9],
  ]) {
    const m = (okG[k] = new T.Mesh(new T.BufferGeometry(), okMat(o)));
    m.renderOrder = r;
    m.frustumCulled = false;
    okG.g.add(m);
  }
  scene.add(okG.g);
  okBtns();
}
function okEnd() {
  if (!okG) return;
  scene.remove(okG.g);
  for (const m of okG.g.children) m.geometry.dispose(), m.material.dispose();
  okG = null;
  hero.g.visible = true;
  if (okTop) okView();
  $('#okmsg').hidden = true;
}
function okBtns() {
  $('#oksnap').classList.toggle('on', okSnap);
  $('#oktop').classList.toggle('on', !!okTop);
  $('#oktop').hidden = !!FURN[placing?.k]?.wall;
}
const okSnapT = () => ((okSnap = !okSnap), Snd.play('ui'), okBtns());
// まうえから見る / もとにもどす
function okView() {
  if (okTop) ([Cam.pitch, Cam.yaw] = okTop), (okTop = null);
  else (okTop = [Cam.pitch, Cam.yaw]), (Cam.pitch = 1.5), (Cam.yaw = Math.round(Cam.yaw / (Math.PI / 2)) * (Math.PI / 2));
  Snd.play('ui');
  okBtns();
}
// 床（かべかけは かべ）の マス目
function okGrid(p, wall) {
  const key = [P.room, here(), HW, HD, wall ? p.w : 0].join();
  if (key == okG.key) return;
  okG.key = key;
  const Q = okQuads(),
    y = 0.02;
  if (wall) {
    const [w, x, z, ry] = SIDES[p.w - 1],
      n = [Math.sin(ry), 0, Math.cos(ry)],
      at = (a, h) => (x ? [x + n[0] * 0.04, h, a] : [a, h, z + n[2] * 0.04]);
    for (let a = -Math.floor(w / 2); a <= w / 2; a++) Q.l(at(a, 0), at(a, 4.4), a ? 0.03 : 0.08, '#ffffff', n);
    for (let h = 1; h <= 4; h++) Q.l(at(-w / 2, h), at(w / 2, h), 0.03, '#ffffff', n);
  } else if (P.room) {
    for (let a = -Math.floor(HW); a <= HW; a++) Q.l([a, y, -HD], [a, y, HD], a ? 0.035 : 0.09, '#ffffff');
    for (let a = -Math.floor(HD); a <= HD; a++) Q.l([-HW, y, a], [HW, y, a], a ? 0.035 : 0.09, '#ffffff');
  } else
    for (let a = -18; a <= 18; a++) {
      const w = Math.sqrt(18.2 ** 2 - a * a);
      Q.l([a, y + 0.03, -w], [a, y + 0.03, w], 0.05, '#2f8f9f');
      Q.l([-w, y + 0.03, a], [w, y + 0.03, a], 0.05, '#2f8f9f');
    }
  Q.set(okG.grid);
}
function okStep() {
  const p = placing;
  if (!p?.m) return;
  if (!okG) okStart();
  const F = FURN[p.k],
    H = HOMES[p.h],
    Y = oy(p.h, here()),
    wall = F.wall && P.room,
    b = okBox(p.k, p.v),
    L = okQuads(),
    S_ = okQuads(),
    C_ = okCor(b, p.fx, p.fz, p.a);
  okG.g.position.set(H.x, Y, H.z);
  okG.grid.visible = !F.wall || !!P.room;
  if (okG.grid.visible) okGrid(p, wall);
  let hit = null;
  // ほかの家具の 足もとも うすく見せて、かさなったら オレンジに
  if (!F.wall)
    for (const f of S.homes[p.h].items) {
      if (!FURN[f.k] || (f.i || 0) != here() || f.w || (f.y && !F.small)) continue;
      const q = okBox(f.k, f.v),
        B = okCor(q, f.x, f.z, f.r),
        rug = q[4] < 0.2 || b[4] < 0.2,
        on = F.small && !f.y && p.up > 0,
        h = !rug && !on && (f.y || 0) == (p.up || 0) && okHit(C_, B);
      if (f.y && !h) continue;
      if (h) hit = f;
      for (let i = 0; i < 4; i++) {
        const [a, d] = [B[i], B[(i + 1) % 4]];
        (h ? L : S_).l(
          [a[0], (f.y || 0) + 0.05, a[1]],
          [d[0], (f.y || 0) + 0.05, d[1]],
          h ? 0.1 : 0.05,
          h ? OKC.near : '#5f7fa8',
        );
      }
    }
  const st = !p.ok ? 'bad' : hit ? 'near' : 'ok',
    col = OKC[st];
  p.rim.material.color.set(col);
  if (wall) {
    // かべかけ: わくと、床までの線
    const g = p.m.geometry.boundingBox,
      [, x, , ry] = SIDES[p.w - 1],
      n = [Math.sin(ry), 0, Math.cos(ry)],
      k = Math.cos(ry),
      s = -Math.sin(ry),
      at = (a, h) => [p.fx + k * a + n[0] * 0.06, h, p.fz + s * a + n[2] * 0.06],
      y0 = p.up + g.min.y - 0.08,
      y1 = p.up + g.max.y + 0.08,
      q = [at(g.min.x - 0.08, y0), at(g.max.x + 0.08, y0), at(g.max.x + 0.08, y1), at(g.min.x - 0.08, y1)];
    for (let i = 0; i < 4; i++) L.l(q[i], q[(i + 1) % 4], 0.07, col, n);
    L.l(at(0, 0), at(0, y0), 0.05, col, n);
    const w = x ? HD : HW,
      at2 = (a) => (x ? [p.fx + n[0] * 0.06, p.up, a] : [a, p.up, p.fz + n[2] * 0.06]);
    S_.l(at2(-w), at2(w), 0.05, col, n);
  } else {
    const y = p.up + 0.06,
      c = (v) => [v[0], y, v[1]],
      sn = Math.sin(p.a),
      cs = Math.cos(p.a),
      lo = (a, d) => [p.fx + cs * a + sn * d, y, p.fz - sn * a + cs * d];
    for (let i = 0; i < 4; i++) L.l(c(C_[i]), c(C_[(i + 1) % 4]), 0.09, col);
    S_.q(c(C_[0]), c(C_[1]), c(C_[2]), c(C_[3]), col);
    // まえの むきの 矢じるし
    const m = (b[0] + b[1]) / 2,
      e = b[3] + 0.18,
      z = clamp((b[1] - b[0]) * 0.22, 0.16, 0.5);
    L.q(lo(m - z, e), lo(m + z, e), lo(m, e + z * 1.3), lo(m, e + z * 1.3), col);
    // かべまでの 十字の線
    if (P.room) {
      S_.l([-HW, 0.05, p.fz], [HW, 0.05, p.fz], 0.07, col);
      S_.l([p.fx, 0.05, -HD], [p.fx, 0.05, HD], 0.07, col);
    }
    // つくえの上: 床までの線
    if (p.up) L.l([p.fx, 0.05, p.fz], [p.fx, p.up, p.fz], 0.04, col, [Math.sin(Cam.yaw), 0, Math.cos(Cam.yaw)]);
  }
  L.set(okG.line);
  S_.set(okG.fill);
  // うぱが じゃまなときは かくす
  hero.g.visible = hyp(P.pos.x - H.x - p.fx, P.pos.z - H.z - p.fz) > 1.6 + Math.max(b[1] - b[0], b[3] - b[2]) / 2 && !okTop;
  const e = $('#okmsg');
  e.hidden = false;
  e.className = st;
  const t =
    st == 'bad'
      ? '× ' + okWhy(p)
      : st == 'near'
        ? `△ ${FURN[hit.k][0]}と かさなっているよ`
        : p.up && !F.wall
          ? '○ つくえや たなの 上に おけるよ'
          : '○ ここに おけるよ';
  if (e.textContent != t) e.textContent = t;
  $('#put').classList.toggle('no', st == 'bad');
}
// おけない わけ
const okWhy = (p) =>
  inTT() && !(FURN[p.k].wall && p.w == 4) && !ttFree(FURN[p.k], { x: p.fx, z: p.fz, r: p.r, w: p.w })
    ? ttWhy()
    : FURN[p.k].wall
      ? P.room && P.fl == 1
        ? '出入り口の ドアには かけられないよ'
        : 'かべかけは、おうちの中でかざれるよ'
      : FURN[p.k].hx && !p.fit
        ? P.room
          ? 'この部屋には 大きすぎるみたい。増築した 広い部屋に おこう'
          : '大きな家具は、おうちの中で かざれるよ'
        : P.room
          ? 'ドアや 階段の前、通り道には おけないよ'
          : 'おうちや 表札に ぶつかるよ';
// やじるしを 1回おす: そろえるときは 1マスの 4分の1ずつ
function okTap(x, y) {
  const p = placing,
    F = FURN[p.k];
  if (okSnap && !F.wall) (p.x = p.fx ?? p.x), (p.z = p.fz ?? p.z);
  const o = p.fx ?? p.x;
  nudge(x, y, F.wall || !okSnap ? 0.1 : F.small ? 0.125 : 0.25);
  // しきりに くっついているときに もう1回おすと、むこうがわへ
  if (P.room && P.fl == 2 && !isFlat(p.k) && (p.x - o) * o < 0) {
    const e = F.wall
      ? F.wide || 0.75
      : F.small
        ? 0.3
        : Math.max(...okCor(okBox(p.k, p.v), 0, 0, p.r).map((c) => -Math.sign(o) * c[0]), F.hx ? 0 : 0.5);
    if (Math.abs(o) - e < MIDW + 0.12) p.x = -Math.sign(o) * 0.01;
  }
}
