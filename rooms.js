// 部屋をふやす増築（2かい、となりの部屋、地下室、屋上、温室）と、大きな家の形・かざり
// f.i と P.fl は部屋の番号: 0 庭、1 1かい、2 2かい、3 となり、4 地下、5 屋上、6 温室
const RMS = {
  1: ['1かい', 0],
  2: ['2かい', 1200, '階段で上がる。まんなかの かべで、2部屋に 分かれている'],
  3: ['しんしつ', 1000, '1かいのドアから行ける、となりの部屋。はじめの おうちと おなじ 広さ'],
  4: ['地下室', 2000, '床のハッチからおりる、ひみつの部屋'],
  5: ['屋上テラス', 3500, '空の下でくつろげる、かべのない部屋（2かいがいります）', 2],
  6: ['ガラスの温室', 5000, '空が見える、ガラスばりの部屋'],
};
const ROOMN = 6;
// 部屋の半分の大きさ [はば, おくゆき]。しんしつだけは、増築しても はじめの おうちの 広さのまま
const BED = [6, 5];
let bedOut = 0,
  upOut = 0;
function bedMsg() {
  const b = bedOut,
    u = upOut;
  bedOut = upOut = 0;
  if (b) setTimeout(() => toast(`となりの部屋が、「しんしつ」に なりました。入りきらない家具は もちものに もどしました`), 1200);
  if (u)
    setTimeout(
      () => toast(`2かいが、まんなかの かべで 2部屋に なりました。かべや 通り道に あたる家具は もちものに もどしました`),
      b ? 5200 : 1200,
    );
}
const roomDim = (h, k) => (h.tt ? [9, 7] : k == 3 ? BED : [LV[h.lv][1], LV[h.lv][2]]);
// ---- 2かいの しきり ---- まんなか（x = 0）の かべで 左右に分かれ、通りぬける 穴が あいている
const MIDW = 0.16; // かべの 半分の あつさ
const midGap = (d) => clamp(d * 0.2, 1.1, 2.1); // 穴の 半分の はば
const isFlat = (k) => !!FURN[k]?.rug || FURN[k]?.cat == 'rug';
// その家具が うごける 左右の はんい。しきものは、しきりの下も 通れる
const roomSpan = (w, k, x, id) => (k != 2 || isFlat(id) ? [-w, w] : x < 0 ? [-w, -MIDW] : [MIDW, w]);
// 通り道を ふさいでいないか
const midFree = (F, f) => {
  if (!F.hx && !F[2]) return true;
  return [-0.9, 0, 0.9].every((x) => (F.hx ? bigDist(F, f, x, 0) > 0.6 : hyp(f.x - x, f.z) > 0.5 + F[2]));
};
// うぱが しきりに ぶつかったら おしもどす
function midPush(x, z, r = 0.42) {
  if (Math.abs(x) > MIDW + r) return [x, z];
  const g = midGap(HD);
  for (const [a, b] of [
    [-HD, -g],
    [g, HD],
  ]) {
    const cz = clamp(z, a, b),
      dz = z - cz;
    if (!dz) return [(x < 0 ? -1 : 1) * (MIDW + r), z];
    const cx = clamp(x, -MIDW, MIDW),
      d = hyp(x - cx, dz);
    if (d < r) return d > 0.001 ? [cx + ((x - cx) / d) * r, cz + (dz / d) * r] : [x, cz + Math.sign(dz) * r];
  }
  return [x, z];
}
const mids = [];
// しきりの かべを つくる。かべがみは、その階の かべと おなじ
function midWall() {
  const g = midGap(HD),
    s = new T.Shape(),
    top = 3.3,
    mat = (o) => new T.MeshStandardMaterial({ roughness: 1, transparent: true, ...o }),
    arc = range(13).map((i) => {
      const a = (i / 12) * Math.PI;
      return [Math.cos(a) * g, 2.1 + Math.sin(a) * (top - 2.1)];
    });
  s.moveTo(-HD, 0);
  s.lineTo(-HD, 4.4);
  s.lineTo(HD, 4.4);
  s.lineTo(HD, 0);
  s.lineTo(g, 0);
  for (const [x, y] of arc) s.lineTo(x, y);
  s.lineTo(-g, 0);
  s.lineTo(-HD, 0);
  const wg = new T.ExtrudeGeometry(s, { depth: MIDW * 2, bevelEnabled: false }),
    u = wg.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2, u.getY(i) / 2);
  wg.translate(0, 0, -MIDW).rotateY(Math.PI / 2);
  const wall = new T.Mesh(wg, mat()),
    dado = new T.Mesh(
      merge(LR((q) => part(box(MIDW * 2 + 0.05, 0.9, HD - g), { c: '#ffffff', p: [0, 0.45, (q * (HD + g)) / 2] }))),
      mat(),
    ),
    P_ = [[g, 0], ...arc, [-g, 0]],
    trim = new T.Mesh(
      merge([
        ...P_.slice(1).map(([x, y], i) => {
          const [a, b] = P_[i],
            l = hyp(x - a, y - b);
          return part(box(MIDW * 2 + 0.14, l + 0.1, 0.2), {
            c: '#fffaf0',
            t: '#ffffff',
            p: [0, (y + b) / 2, (x + a) / 2],
            r: [Math.atan2(x - a, y - b), 0, 0],
          });
        }),
        part(box(MIDW * 2 + 0.06, 0.08, HD * 2), { c: '#fffaf0', p: [0, 4.4, 0] }),
      ]),
      mat({ vertexColors: true }),
    );
  mids.push(wall, dado, trim);
  for (const m of mids) (m.receiveShadow = true), roomM.add(m);
}
// カメラと うぱの あいだに しきりが あるときは、すかして 見せる
function stepMid() {
  if (!mids.length) return;
  const c = cam.position.x - roomM.position.x,
    p = P.pos.x - roomM.position.x,
    see = placing || tidy || c * p < 0 || Math.abs(c) < 0.5 || (P2.on && c * (P2.pos.x - roomM.position.x) < 0),
    o = see ? 0.24 : 1;
  for (const m of mids)
    (m.material.opacity += (o - m.material.opacity) * 0.2), (m.material.depthWrite = m.material.opacity > 0.9);
}
// 2かいの家具を、しきりに めりこまない ところへ よせる。通り道を ふさぐものは もちものに もどす
function upFit(h) {
  const [w, d] = roomDim(h, 2),
    L = h.items.filter((f) => f.i == 2 && FURN[f.k]),
    on = (b, f) => (FURN[b.k].hx ? bigDist(FURN[b.k], b, f.x, f.z) < 0.1 : hyp(b.x - f.x, b.z - f.z) < (FURN[b.k][2] || 0) + 0.3),
    base = L.filter((f) => !f.y && !f.w),
    to = new Map();
  for (const f of [...base, ...L.filter((f) => f.y || f.w)]) {
    const b = f.y && !f.w && base.find((q) => FURN[q.k].surf && on(q, f));
    if (b) {
      const t = to.get(b);
      to.set(f, t && { x: +(f.x + t.x - b.x).toFixed(2) });
      continue;
    }
    const F = FURN[f.k],
      side = f.w == 2 || f.w == 3,
      [lo, hi] = roomSpan(w, 2, f.x, f.k),
      e = f.w ? F.wide || 0.75 : F.hx ? bigRect(F, f.r)[0] + 0.08 : Math.max(F.small ? 0.3 : 0.5, F[2]),
      x = side || (f.x - e >= lo && f.x + e <= hi) || isFlat(f.k) ? f.x : +clamp(f.x, lo + e, hi - e).toFixed(2),
      ok = side ? Math.abs(Math.abs(f.x) - w) < 0.2 : e * 2 <= hi - lo && (f.w || midFree(F, { ...f, x }));
    to.set(f, ok ? { x } : null);
  }
  let n = 0;
  h.items = h.items.filter((f) => {
    if (!to.has(f)) return true;
    const t = to.get(f);
    if (t) return Object.assign(f, t);
    h.own[f.k] = Math.min(99, (h.own[f.k] || 0) + 1);
    n++;
    return false;
  });
  return n;
}
// 前の版の 広い「となりの部屋」に あった家具: 小部屋に おさまらないものは、もちものに もどす
function bedFit(h) {
  const [w, d] = BED,
    wall = (f) => (f.w == 1 || f.w == 4 ? Math.abs(f.x) <= w - 0.75 : Math.abs(f.z) <= d - 0.75),
    R = (f) => FURN[f.k]?.[2] || 0,
    ok = (f) =>
      f.w
        ? wall(f)
        : Math.abs(f.x) <= w - Math.max(0.5, R(f)) &&
          Math.abs(f.z) <= d - Math.max(0.5, R(f)) &&
          !(R(f) && hyp(f.x - w, f.z - 0.6) < 1 + R(f)),
    L = h.items.filter((f) => f.i == 3),
    base = L.filter((f) => !f.y && ok(f)),
    keep = new Set(
      L.filter((f) => ok(f) && (f.w || !f.y || base.some((q) => !q.w && R(q) && hyp(q.x - f.x, q.z - f.z) < R(q) + 0.3))),
    );
  let n = 0;
  h.items = h.items.filter((f) => {
    if (f.i != 3 || keep.has(f)) return true;
    h.own[f.k] = Math.min(99, (h.own[f.k] || 0) + 1);
    n++;
    return false;
  });
  return n;
}
// 部屋の 広さが かわっても、かべかけは かべに
function bedWall(h) {
  const [w, d] = BED;
  // 1かいの 出入り口の ドアに かさなる かべかけは、よこへ ずらす
  for (const f of h.items) {
    const m = 1.95 + (FURN[f.k]?.wide || 0.75);
    if (f.i == 1 && f.w == 4 && Math.abs(f.x) < m) f.x = +((f.x < 0 ? -1 : 1) * m).toFixed(2);
  }
  for (const f of h.items)
    if (f.i == 3 && f.w)
      f.w == 1 || f.w == 4 ? (f.z = (f.w == 1 ? -1 : 1) * (d - 0.02)) : (f.x = (f.w == 2 ? -1 : 1) * (w - 0.02));
}
const here = () => (P.room ? P.fl || 1 : 0);
const hasRoom = (h, k) => k == 1 || !!h.rm[k];
const roomKey = (n, k) => (k ? (n + 1) * 10 + k : 0);
const roomNow = () => (P.room ? P.room * 10 + here() : 0);
// 部屋ごとの かべがみ・ゆか・まど。1かいは、前からの設定をそのまま使う
const styleRoom = (h, k = here() || 1) => (k == 1 ? h : h.rm[k] || h);
const openAir = () => P.room && (P.fl == 5 || P.fl == 6);
const indoor = () => P.room && !openAir(); // かべの中。外の世界は 見えない
// 屋上は 本物の やねの上、温室は 庭の上に ある（外の けしきが、そのまま 見える）
const skyRoom = (n, k) => {
  const h = S.homes[n];
  return height(HOMES[n].x, HOMES[n].z) + (k == 6 ? 2.4 : Math.max(9, HSHAPE[h.out.s][2] * LV[h.lv][3] * 1.2 + 1.4));
};
const isDoor = (f) => f == 'door' || f == 'glass';
// ---- 歩いて のぼりおりする 階段 ----
const STW = 0.8; // 階段の 半分の はば
const stairs = () => (P.room ? roomLinks(S.homes[P.room - 1], here()).filter((l) => !isDoor(l[3])) : []);
// 階段から見た 位置 [よこ, おくゆき]。おくゆきは 1.2 が 入口で、へるほど おくへ すすむ
const stairAt = ([, a, b], x, z) => {
  const s = b < 0 ? 1 : -1,
    H = HOMES[P.room - 1];
  return [(x - H.x - a) * s, (z - H.z - b) * s, s];
};
// 階段の 上なら その高さ、ちがえば g のまま
function stairG(x, z, g) {
  for (const l of stairs()) {
    const [u, v] = stairAt(l, x, z);
    if (Math.abs(u) > STW || v < -1.4 || v > 1.2) continue;
    const Y = roomM.position.y;
    return l[3] == 'up' ? Y + (1.2 - v) : Y - (1.2 - v);
  }
  return g;
}
// 手すり: よこからは 入れず、よこへは 落ちない
function stairPush(ox, oz, x, z) {
  for (const l of stairs()) {
    const [u0, v0] = stairAt(l, ox, oz),
      [u, v, s] = stairAt(l, x, z);
    if (v > 1.05 || v < -1.6 || Math.abs(u) > STW + 0.42) continue;
    const inn = Math.abs(u0) < STW && v0 < 1.3;
    if (!inn && v0 >= 1.05 && Math.abs(u0) < STW + 0.42)
      return [HOMES[P.room - 1].x + l[1] + clamp(u, 0.35 - STW, STW - 0.35) * s, z]; // 正面から 入る
    const q = inn ? clamp(u, 0.35 - STW, STW - 0.35) : Math.sign(u0 || 1) * (STW + 0.42);
    return [HOMES[P.room - 1].x + l[1] + q * s, z];
  }
  return [x, z];
}
let stairT = 0;
// 階段の おくまで 歩いたら、そのまま 次の階の 階段へ つづく
function stepStair(dt) {
  stairT -= dt;
  // もし 床の下へ 落ちたら、部屋の中へ もどす
  for (const q of P2.on ? [P, P2] : [P])
    if (q.pos.y < roomM.position.y - 3.4)
      q.pos.set(HOMES[P.room - 1].x + 1.2, roomM.position.y + 0.1, HOMES[P.room - 1].z + 1), q.vel.set(0, 0, 0);
  if (stairT > 0 || placing || tidy || panel || talk.on || shoot) return;
  for (const l of stairs()) {
    const [u, v, s] = stairAt(l, P.pos.x, P.pos.z);
    if (Math.abs(u) > STW || v > -0.45 || P.vel.z * s > -0.3 || Math.abs(P.pos.y - stairG(P.pos.x, P.pos.z, 1e9)) > 0.7) continue;
    return takeStair(l, u, s);
  }
}
function takeStair([to], u, s) {
  const n = P.room - 1,
    H = HOMES[n],
    from = here(),
    vx = P.vel.x,
    vz = P.vel.z;
  P.fl = to;
  setRoom(n);
  dressRoom(n);
  roomM.position.y = oy(n, to);
  const l = roomLinks(S.homes[n], to).find((q) => q[0] == from);
  P.pos.set(H.x + l[1] - u * s, 0, H.z + l[2] - 0.2 * s);
  P.pos.y = stairG(P.pos.x, P.pos.z, roomM.position.y) + 0.02;
  // おどり場で 折り返す: 体も カメラも 半分まわすので、同じ むきに 進みつづけられる
  P.vel.set(-vx, 0, -vz);
  P.yaw += Math.PI;
  Cam.yaw += Math.PI;
  Cam.zoom = 0;
  P.ground = true;
  P.jumps = 0;
  stairT = 0.5;
  roomSee();
  stepCam(0, 1);
  petSnap();
  if (P2.on) p2snap(), (P2.pos.y = ground(P2.pos.x, P2.pos.z, roomM.position.y + 1) + 0.05);
  Snd.play('step');
  const e = $('#stf');
  e.classList.remove('go');
  void e.offsetWidth;
  e.classList.add('go');
  hud();
}
// 家具を おいてはいけない ところ [x, z, 半径]
const linkPts = (h, k) =>
  roomLinks(h, k).flatMap(([, a, b, f]) =>
    isDoor(f) ? [[a, b, 1.1]] : [-0.9, 0, 0.9, 1.9].map((t) => [a, b + (b < 0 ? t : -t), 1.05]),
  );
// 階段の 通り道に かかる 家具は、ぶつからないように する（前から おいてあったもの用）
const onStair = (h, k, x, z, r) =>
  k > 0 &&
  roomLinks(h, k).some(
    ([, a, b, f]) =>
      !isDoor(f) && Math.abs(x - a) < STW + r && (z - b) * (b < 0 ? 1 : -1) < 2.3 + r && (z - b) * (b < 0 ? 1 : -1) > -1.6 - r,
  );
// 家の 出入り口: 金の かざりの 両びらきドア（かべの むこうを せにして 作る）
function exitDoor() {
  const G = '#f0b429',
    g2 = { t: '#fff0a8', k: 1.1 },
    R_ = '#7a2440',
    P_ = (x, y, z, c, p, r, o) => part(box(x, y, z), { c, p, r, ...o });
  return [
    // まわりの わくと はしら
    P_(3, 0.14, 0.5, '#e6dcd0', [0, 0.07, 0.25], 0, { t: '#ffffff' }),
    ...LR((s) => [
      P_(0.5, 0.3, 0.46, '#efe8dc', [s * 1.52, 0.25, 0.24], 0, { t: '#ffffff' }),
      part(cyl(0.15, 0.17, 2.5, 18), { c: '#f4ece0', t: '#ffffff', p: [s * 1.52, 1.6, 0.24] }),
      part(tor(0.18, 0.045, 8, 22), { c: G, ...g2, p: [s * 1.52, 0.46, 0.24], r: [Math.PI / 2, 0, 0] }),
      part(tor(0.17, 0.045, 8, 22), { c: G, ...g2, p: [s * 1.52, 2.74, 0.24], r: [Math.PI / 2, 0, 0] }),
      P_(0.48, 0.18, 0.44, '#f4ece0', [s * 1.52, 2.9, 0.24], 0, { t: '#ffffff' }),
      // とびら
      P_(1.22, 2.7, 0.12, R_, [s * 0.62, 1.48, 0.1], 0, { t: '#a83a58' }),
      ...[0.72, 2.02].flatMap((y) => [
        P_(0.86, 1.02, 0.05, G, [s * 0.63, y, 0.165], 0, g2),
        P_(0.74, 0.9, 0.06, '#5e1a32', [s * 0.63, y, 0.175], 0, { t: '#8a2c48' }),
        part(sph(0.13, 12, 9), { c: G, ...g2, p: [s * 0.63, y, 0.2], s: [1, 1.5, 0.4] }),
      ]),
      part(tor(0.13, 0.032, 8, 20), { c: G, ...g2, p: [s * 0.16, 1.32, 0.24] }),
      part(sph(0.07, 10, 8), { c: G, ...g2, p: [s * 0.16, 1.46, 0.22] }),
      // かべの ランプ
      P_(0.12, 0.34, 0.1, G, [s * 2.02, 2, 0.06], 0, g2),
      part(cyl(0.03, 0.03, 0.26, 8), { c: G, p: [s * 2.02, 2, 0.18], r: [Math.PI / 2, 0, 0] }),
      part(cyl(0.16, 0.1, 0.3, 14), { c: '#ffe9a8', k: 1.7, p: [s * 2.02, 2.16, 0.3] }),
    ]).flat(),
    P_(0.05, 2.7, 0.15, G, [0, 1.48, 0.12], 0, g2),
    P_(3.3, 0.16, 0.5, G, [0, 3.06, 0.25], 0, g2),
    // ステンドグラスの 半円まど
    part(new T.CircleGeometry(1.12, 28, 0, Math.PI), { c: '#ffffff', p: [0, 3.14, 0.1] }),
    ...range(7).map((i) =>
      part(new T.CircleGeometry(1.02, 6, (i * Math.PI) / 7 + 0.03, Math.PI / 7 - 0.06), {
        c: ['#ff8fa8', '#ffc85a', '#8fd86a', '#6fd0e8', '#8fa0f0', '#d890e8', '#ff9cc8'][i],
        k: 1.15,
        p: [0, 3.14, 0.12],
      }),
    ),
    part(new T.CircleGeometry(0.34, 20, 0, Math.PI), { c: '#fff4c8', k: 1.2, p: [0, 3.14, 0.14] }),
    part(tor(1.12, 0.08, 8, 34, Math.PI), { c: G, ...g2, p: [0, 3.14, 0.14] }),
    // てっぺんの 王冠と、うぱの えら
    ...LR((s) =>
      [0.35, 0.85, 1.35].map((a) =>
        part(sph(0.1, 10, 8), {
          c: '#ff8fb0',
          t: '#ffc4d4',
          p: [s * (0.3 + Math.sin(a) * 0.2), 3.6 + Math.cos(a) * 0.22, 0.2],
          s: [1.9, 0.7, 0.5],
          r: [0, 0, s * (Math.PI / 2 - a)],
        }),
      ),
    ).flat(),
    part(sph(0.27, 16, 12), { c: '#ffc8d6', t: '#fff0f4', p: [0, 3.62, 0.2], s: [1.15, 0.9, 0.5] }),
    ...LR((s) => part(sph(0.04, 8, 6), { c: '#2a1d30', p: [s * 0.12, 3.64, 0.34] })),
    part(cyl(0.17, 0.15, 0.08, 14), { c: G, ...g2, p: [0, 3.92, 0.2] }),
    ...range(5).map((i) =>
      part(cone(0.05, 0.16, 8), { c: G, ...g2, p: [Math.sin(i * 1.257) * 0.13, 4.03, 0.2 + Math.cos(i * 1.257) * 0.13] }),
    ),
    // しきもの
    P_(2.4, 0.03, 1.9, '#b8324a', [0, 0.02, 1.35], 0, { t: '#d84a60' }),
    ...LR((s) => P_(0.1, 0.035, 1.9, G, [s * 1.08, 0.022, 1.35], 0, g2)),
    P_(2.4, 0.035, 0.1, G, [0, 0.022, 2.24], 0, g2),
  ];
}
// 部屋どうしの行き来: [行き先, x, z, 形]
function roomLinks(h, k) {
  if (h.tt) return [];
  const U = [HW - 1.7, 1.2 - HD],
    L = {
      1: [
        [2, ...U, 'up'],
        [3, 0.12 - HW, 0.6, 'door'],
        [4, 1.5 - HW, HD - 1.5, 'hatch'],
        [6, HW - 0.12, 0.6, 'glass'],
      ],
      2: [
        [1, ...U, 'hatch'],
        [5, 1.7 - HW, 1.2 - HD, 'up'],
      ],
      3: [[1, HW - 0.12, 0.6, 'door']],
      4: [[1, 1.5 - HW, HD - 1.5, 'up']],
      5: [[2, 1.7 - HW, 1.2 - HD, 'hatch']],
      6: [[1, 0.12 - HW, 0.6, 'glass']],
    };
  return L[k].filter(([to]) => hasRoom(h, to));
}
const LINKP = {
  up: () => [
    ...range(7).map((i) =>
      part(box(1.7, 0.36 * (i + 1), 0.36), { c: '#b98a60', t: '#d9ae80', p: [0, 0.18 * (i + 1), 1 - i * 0.36] }),
    ),
    ...LR((s) => [
      ...range(4).map((i) => part(cyl(0.05, 0.05, 0.9, 6), { c: '#8a5a3c', p: [s * 0.86, 0.8 + i * 0.7, 0.9 - i * 0.7] })),
      part(box(0.1, 0.1, 3.2), { c: '#8a5a3c', p: [s * 0.86, 2.2, -0.15], r: [0.79, 0, 0] }),
    ]),
  ],
  // 下り階段: 床の穴の中へ おりていく
  hatch: () => {
    const W = '#c08a5e',
      D_ = '#8a5a3c';
    return [
      ...range(7).map((i) =>
        part(box(1.62, 0.4, 0.37), { c: '#b98a60', t: '#d9ae80', p: [0, -0.36 * i - 0.38, 1.07 - i * 0.36] }),
      ),
      ...LR((s) => part(box(0.08, 3, 2.5), { c: '#4a3428', t: W, p: [s * 0.86, -1.52, 0.02] })),
      part(box(1.8, 3, 0.08), { c: '#3a281f', t: '#8a6248', p: [0, -1.52, -1.2] }),
      part(box(1.8, 0.1, 2.5), { c: '#2a1d18', p: [0, -3, 0] }),
      // 手すり
      ...LR((s) => [
        ...range(4).map((i) => part(cyl(0.05, 0.05, 0.9, 8), { c: D_, p: [s * 0.92, 0.45, 1.1 - i * 0.74] })),
        part(box(0.12, 0.1, 2.44), { c: W, t: '#d9ae80', p: [s * 0.92, 0.92, 0] }),
        part(sph(0.11, 12, 9), { c: '#ffd34d', p: [s * 0.92, 1.03, 1.12] }),
        part(box(0.14, 0.05, 2.5), { c: D_, p: [s * 0.9, 0.02, 0.02] }),
      ]),
    ].flat();
  },
  // 温室の入口: ガラスの両びらきドアと、つるの アーチ（部屋の みぎの かべ用）
  glass: () => {
    const W = '#ffffff',
      arc = range(11).map((i) => (i / 10) * Math.PI);
    return [
      part(box(0.16, 2.3, 2.1), { c: '#a8e6da', t: '#e4fff6', k: 1.08, p: [0, 1.15, 0] }),
      part(cyl(1.05, 1.05, 0.16, 28, 1).rotateZ(Math.PI / 2), { c: '#c4f2e4', t: '#f0fffa', k: 1.08, p: [0, 2.3, 0] }),
      ...[-1.05, 0, 1.05].map((z) => part(box(0.26, 2.35, 0.1), { c: W, p: [0, 1.17, z] })),
      ...[0.06, 0.8, 1.55, 2.3].map((y) => part(box(0.24, 0.08, 2.1), { c: W, p: [0, y, 0] })),
      part(tor(1.05, 0.07, 8, 28, Math.PI), { c: W, p: [-0.06, 2.3, 0], r: [0, Math.PI / 2, 0] }),
      ...[0.6, Math.PI / 2, 2.54].map((a) =>
        part(box(0.2, 1.05, 0.06), {
          c: W,
          p: [-0.02, 2.3 + Math.sin(a) * 0.52, Math.cos(a) * 0.52],
          r: [Math.PI / 2 - a, 0, 0],
        }),
      ),
      ...LR((s) => part(cyl(0.035, 0.035, 0.5, 8), { c: '#ffd34d', p: [-0.2, 1.18, s * 0.16] })),
      // つると 花
      ...arc
        .flatMap((a, i) => [
          part(sph(0.2, 9, 7), {
            c: '#4f9a52',
            t: '#a8dc72',
            p: [-0.14, 2.3 + Math.sin(a) * 1.18, Math.cos(a) * 1.18],
            s: [0.7, 1, 1],
          }),
          i % 2
            ? part(sph(0.1, 8, 6), { c: BLOOM[i % 6], t: '#ffffff', p: [-0.3, 2.3 + Math.sin(a) * 1.2, Math.cos(a) * 1.2] })
            : null,
        ])
        .filter(Boolean),
      ...LR((s) =>
        range(5).map((i) =>
          part(sph(0.17, 8, 6), {
            c: '#4f9a52',
            t: '#a8dc72',
            p: [-0.14, 2.1 - i * 0.24, s * (1.2 + (i % 2) * 0.08)],
            s: [0.6, 1, 0.9],
          }),
        ),
      ).flat(),
      // はちうえ
      ...LR((s) => [
        part(cyl(0.26, 0.19, 0.4, 14), { c: '#c8714a', t: '#e8986a', p: [-0.42, 0.2, s * 1.5] }),
        ...range(5).map((i) =>
          part(sph(0.17, 9, 7), {
            c: '#3f8a4a',
            t: '#9fd86a',
            p: [-0.42 + Math.cos(i * 1.26) * 0.15, 0.55 + (i % 2) * 0.16, s * 1.5 + Math.sin(i * 1.26) * 0.15],
          }),
        ),
        ...range(3).map((i) =>
          part(sph(0.09, 8, 6), {
            c: BLOOM[(i * 2 + (s > 0 ? 1 : 0)) % 6],
            p: [-0.42 + Math.cos(i * 2.1) * 0.19, 0.78, s * 1.5 + Math.sin(i * 2.1) * 0.19],
          }),
        ),
      ]).flat(),
      // 葉っぱの かんばん
      part(cyl(0.3, 0.3, 0.08, 20).rotateZ(Math.PI / 2), { c: '#fffaf0', p: [-0.3, 3.62, 0] }),
      part(sph(0.2, 12, 8), { c: '#4fae5a', t: '#b4e87a', p: [-0.36, 3.62, 0], s: [0.2, 1.05, 0.55], r: [0.6, 0, 0] }),
      part(box(1.6, 0.04, 1.7), { c: '#8fcf7a', p: [-0.3, 0.03, 0] }),
    ];
  },
  door: () => [
    part(box(0.2, 2.5, 1.7), { c: '#fffaf0', p: [0, 1.25, 0] }),
    part(box(0.26, 2.2, 1.35), { c: '#8a5a3c', t: '#c08a5e', p: [0, 1.1, 0] }),
    part(sph(0.09, 10, 8), { c: '#ffd34d', p: [0.16, 1.05, 0.45] }),
    part(sph(0.09, 10, 8), { c: '#ffd34d', p: [-0.16, 1.05, 0.45] }),
    part(box(1.6, 0.04, 1.4), { c: '#7ec8c0', p: [0, 0.03, 0] }),
  ],
};
// 部屋のまわりにつける、階段・ドア・テラスのさく
function roomExtras() {
  if (!P.room) return;
  const h = S.homes[P.room - 1],
    k = here(),
    on = [[], [], [], []], // かべに付くもの。手前のかべと いっしょに消える
    L = [];
  for (const [, x, z, f] of roomLinks(h, k))
    (isDoor(f) ? on[x < 0 ? 1 : 2] : L).push(
      ...LINKP[f]().map((g) => {
        // 階段は おくの かべへ、ドアは 部屋の内がわへ むける
        if (isDoor(f) ? f == 'glass' && x < 0 : z > 0) g.rotateY(Math.PI);
        return g.translate(x, 0, z);
      }),
    );
  if (h.tt) ttBuild(on, L);
  else if (k == 1) on[3].push(...exitDoor().map((g) => g.rotateY(Math.PI).translate(0, 0, HD)));
  if (k == 2) midWall();
  if (k == 5) {
    for (const [w, x, z, ry] of SIDES) {
      const n = Math.round(w / 1.4);
      for (let i = 0; i <= n; i++) {
        const a = -w / 2 + (i / n) * w;
        L.push(part(cyl(0.07, 0.09, 1.1, 8), { c: '#fffaf0', p: [x || a, 0.5, z || a] }));
      }
      L.push(part(box(w, 0.1, 0.12), { c: '#e8d8b8', p: [x, 1.05, z], r: [0, ry, 0] }));
    }
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        L.push(
          part(box(0.9, 0.5, 0.9), { c: '#c98a6a', p: [x * (HW - 0.7), 0.25, z * (HD - 0.7)] }),
          ...range(6).map((i) =>
            part(sph(0.26, 8, 6), {
              c: '#4f8f4a',
              t: '#9fd86a',
              p: [x * (HW - 0.7) + Math.cos(i) * 0.24, 0.66 + (i % 2) * 0.16, z * (HD - 0.7) + Math.sin(i) * 0.24],
            }),
          ),
        );
  }
  if (k == 6)
    for (const [q, [w, x, z, ry]] of SIDES.entries())
      for (let i = 0; i <= 6; i++) {
        const a = -w / 2 + (i / 6) * w;
        on[q].push(part(box(0.12, 4.4, 0.12), { c: '#ffffff', p: [x || a, 2.2, z || a] }));
        if (!i)
          on[q].push(...[0.1, 2.2, 4.4].map((y) => part(box(w, 0.12, 0.12), { c: '#ffffff', p: [x, y, z], r: [0, ry, 0] })));
      }
  if (L.length) {
    const m = new T.Mesh(merge(L), propMat);
    m.castShadow = m.receiveShadow = true;
    roomM.add(m);
  }
  roomM.updateMatrixWorld(true);
  on.forEach((G, i) => {
    if (!G.length) return;
    const m = new T.Mesh(merge(G), propMat);
    m.castShadow = true;
    roomM.add(m);
    m.updateMatrixWorld(true);
    walls[i].attach(m);
  });
  if (k == 6)
    for (const m of walls) {
      m.userData.glass = 1;
      m.material = new T.MeshStandardMaterial({
        color: '#cfeef5',
        transparent: true,
        opacity: 0.1,
        roughness: 0.1,
        depthWrite: false,
      });
      m.userData.dado.visible = false;
      for (const w of m.userData.wins) w.visible = false;
    }
}
function goFloor(k) {
  const n = P.room - 1,
    h = S.homes[n],
    from = here(),
    H = HOMES[n];
  if (!hasRoom(h, k)) return;
  P.fl = k;
  setRoom(n);
  dressRoom(n);
  const l = roomLinks(h, k).find((q) => q[0] == from) || [0, 0, HD - 2],
    d = hyp(l[1], l[2]) || 1,
    q = isDoor(l[3]) ? 1.5 : 2.4;
  roomM.position.y = oy(n, k);
  P.pos.set(H.x + l[1] - (l[1] / d) * q, oy(n, k) + 0.1, H.z + l[2] - (l[2] / d) * q);
  P.vel.set(0, 0, 0);
  P.yaw = Math.atan2(-l[1], -l[2]);
  if (k == 5) P.yaw = Math.atan2(TOWN.x - H.x, TOWN.z - H.z); // 屋上に出たら、町のほうを ながめる
  Cam.yaw = P.yaw + Math.PI;
  Cam.zoom = 0;
  roomSee();
  stepCam(0, 1);
  petSnap();
  if (P2.on) p2snap();
  Snd.play('ui');
  hud();
}
function cleanRooms(t, h, obj, okDeco, num) {
  t.rm = {};
  if (t.tt) return; // オジジの おうちは 1部屋だけ
  for (const k of [2, 3, 4, 5, 6]) {
    const r = obj(obj(h.rm)[k]);
    if (!obj(h.rm)[k]) continue;
    t.rm[k] = {
      wall: okDeco(r.wall, WALLS, 'wallp') ? r.wall : 'w0',
      floor: okDeco(r.floor, FLOORS, 'floorp') ? r.floor : 'g0',
      win: Math.round(num(r.win, 0, WINS.length - 1, 0)),
    };
  }
}
const roomsPanel = (h) =>
  `<h2>部屋をふやす <small>1回買うと 2けんとも つくれる</small></h2>${Object.entries(RMS)
    .slice(1)
    .map(([k, [t, pr, d, need]]) => {
      const ok = !need || h.rm[need];
      return `<div class="q row"><span><b>${t}</b><small>${d}</small></span>${h.rm[k] ? '<b class="now">できた</b>' : `<button class="mini w buy" data-rm="${k}" ${!ok || lock2('r' + k, pr) ? 'disabled' : ''}>${owned('r' + k, pr) ? 'つくる' : `<i class="pl"></i>${pr}`}</button>`}</div>`;
    })
    .join('')}`;
function bindRooms(on, h, n, done) {
  on('[data-rm]', (d) => {
    const [t, pr, , need] = RMS[d.rm];
    if (h.rm[d.rm] || (need && !h.rm[need])) return;
    if (!owned('r' + d.rm, pr)) {
      if (S.pearls < pr) return;
      S.pearls -= pr;
      S.hs['r' + d.rm] = 1; // もう1けんでは、しんじゅなしで つくれる
    }
    h.rm[d.rm] = { wall: d.rm == 4 ? 'w0' : h.wall, floor: h.floor, win: h.win };
    done();
    if (P.room == n + 1) setRoom(n), dressRoom(n);
    Snd.play('win');
    P.dance = 2.5;
    puff(V3(P.pos.x, P.pos.y + 2, P.pos.z), 70, ['#fff', '#ffe27a', '#ffb8d8', '#8be8ff'], { s: 7, vy: 7, l: 1.6 });
    toast(`「${t}」が できた！ おうちの中から 行けるよ`);
  });
}
// ---- 大きな家の形 ----
HSHAPE.push(
  [
    'イグルー',
    1000,
    4,
    3.2,
    (o) => [
      part(new T.SphereGeometry(3, 28, 14, 0, TAU, 0, Math.PI / 2), { c: o.w, t: '#ffffff', p: [0, 0, 0], s: [1, 1.15, 1] }),
      ...[0.5, 1.15, 1.8, 2.4, 2.9].map((y) =>
        part(tor(3.02 * Math.sqrt(1 - (y / 3.45) ** 2), 0.045, 6, 40), { c: o.r2, p: [0, y, 0], r: [Math.PI / 2, 0, 0] }),
      ),
      ...[0.5, 1.15, 1.8, 2.4].flatMap((y, i) =>
        range(12 - i * 2).map((q) => {
          const a = ((q + (i % 2) / 2) / (12 - i * 2)) * TAU,
            r = 3.02 * Math.sqrt(1 - ((y + 0.3) / 3.45) ** 2);
          return part(box(0.06, 0.6, 0.06), { c: o.r2, p: [Math.sin(a) * r, y + 0.3, Math.cos(a) * r], r: [0, a, 0] });
        }),
      ),
      part(sph(0.4, 14, 10), { c: o.r, t: o.r2, p: [0, 3.65, 0] }),
      ...LR((s) => winPart(Math.sin(s * 0.95) * 2.72, 1.35, Math.cos(s * 0.95) * 2.72, s * 0.95, 0.4)),
    ],
  ],
  [
    'ティーポット',
    1500,
    5.4,
    2.75,
    (o) => [
      part(sph(2.75, 28, 18), { c: o.r, t: o.r2, p: [0, 2.15, 0], s: [1, 0.86, 1] }),
      part(tor(2.6, 0.18, 10, 44), { c: '#fffaf0', p: [0, 2.2, 0], r: [Math.PI / 2, 0, 0], s: [1.02, 1.02, 1] }),
      part(sph(1.35, 22, 12), { c: o.r2, t: '#ffffff', p: [0, 4.25, 0], s: [1, 0.42, 1] }),
      part(sph(0.34, 14, 10), { c: '#ffd34d', p: [0, 5, 0] }),
      part(tor(1.25, 0.28, 12, 28, 4), { c: o.w, t: o.w2, p: [-2.9, 2.5, 0], r: [0, 0, 1.15] }),
      ...range(9).map((i) =>
        part(sph(0.5 - i * 0.025, 12, 9), { c: o.w, t: o.w2, p: [2.5 + i * 0.2, 1.9 + (i / 8) ** 1.6 * 2, 0] }),
      ),
      part(tor(0.32, 0.12, 8, 20), { c: '#ffd34d', p: [4.15, 4, 0], r: [Math.PI / 2, 0.5, 0] }),
      ...range(8).map((i) =>
        part(sph(0.26, 10, 8), {
          c: BLOOM[i % 6],
          p: [Math.sin(i * 0.785 + 0.39) * 2.62, 2.75, Math.cos(i * 0.785 + 0.39) * 2.62],
          s: [1, 1, 0.4],
          r: [0, i * 0.785 + 0.39, 0],
        }),
      ),
      ...LR((s) => winPart(Math.sin(s * 0.95) * 2.62, 1.6, Math.cos(s * 0.95) * 2.62, s * 0.95, 0.4)),
    ],
  ],
  [
    'ツリーハウス',
    2000,
    8.2,
    2.2,
    (o) => [
      part(cyl(1.7, 2.35, 4.4, 14), { c: '#7a5236', t: '#b58a5c', p: [0, 2.1, 0] }),
      ...range(7).map((i) =>
        part(sph(0.9, 10, 7), {
          c: '#6b4630',
          t: '#9a7048',
          p: [Math.sin(i * 0.9 + 0.75) * 2.1, 0.25, Math.cos(i * 0.9 + 0.75) * 2.1],
          s: [0.7, 0.8, 1.5],
          r: [0, i * 0.9 + 0.75, 0],
        }),
      ),
      part(cyl(2.9, 2.6, 0.3, 24), { c: '#b98a60', p: [0, 4.3, 0] }),
      part(cyl(1.7, 1.75, 1.9, 18), { c: o.w, t: o.w2, p: [0, 5.3, 0] }),
      part(cone(2.5, 1.7, 22), { c: o.r, t: o.r2, p: [0, 7.05, 0] }),
      ...winPart(0, 5.4, 1.72, 0, 0.42),
      ...range(16).map((i) =>
        part(cyl(0.05, 0.05, 0.8, 6), { c: '#8a5a3c', p: [Math.sin(i * 0.3927) * 2.75, 4.8, Math.cos(i * 0.3927) * 2.75] }),
      ),
      part(tor(2.75, 0.06, 6, 40), { c: '#8a5a3c', p: [0, 5.2, 0], r: [Math.PI / 2, 0, 0] }),
      ...range(8).map((i) =>
        part(sph(1.35 + (i % 3) * 0.2, 14, 10), {
          c: '#4f8f4a',
          t: '#a4d86a',
          p: [Math.sin(i * 0.785 + 0.4) * 2.7, 6.3 + (i % 2) * 0.7, Math.cos(i * 0.785 + 0.4) * 2.4 - 0.9],
        }),
      ),
      ...LR((s) => winPart(Math.sin(s * 1.05) * 2.05, 1.9, Math.cos(s * 1.05) * 2.05, s * 1.05, 0.34)),
    ],
  ],
  [
    'くじら',
    3000,
    5.6,
    3.3,
    (o) => [
      part(sph(2.9, 28, 18), { c: o.r, t: o.r, p: [0, 2.3, -0.4], s: [1, 0.86, 1.25] }),
      part(sph(2.86, 28, 14), { c: '#ffffff', t: o.r2, p: [0, 1.75, -0.3], s: [1.01, 0.7, 1.24] }),
      ...range(7).map((i) =>
        part(box(0.1, 0.1, 2.4), { c: o.r2, p: [-1.5 + i * 0.5, 0.35 + Math.abs(i - 3) * 0.12, 1.7], r: [0.35, 0, 0] }),
      ),
      ...LR((s) => [
        part(sph(0.34, 14, 10), { c: '#ffffff', p: [s * 1.95, 2.95, 1.95] }),
        part(sph(0.21, 12, 9), { c: '#1f1a2b', p: [s * 2.1, 2.98, 2.18] }),
        part(sph(0.07, 8, 6), { c: '#ffffff', k: 1.5, p: [s * 2.16, 3.08, 2.36] }),
        part(sph(0.3, 10, 8), { c: '#ff9cb0', p: [s * 2.35, 2.35, 1.7], s: [0.4, 0.6, 1] }),
        part(sph(1.1, 14, 9), { c: o.r, t: o.r2, p: [s * 3, 1.1, -0.2], s: [1.1, 0.25, 0.75], r: [0, 0, -s * 0.5] }),
        part(sph(1, 14, 9), { c: o.r, t: o.r2, p: [s * 0.95, 4.5, -4.3], s: [1.15, 0.28, 0.75], r: [0.2, s * 0.5, s * 0.35] }),
      ]),
      ...range(7).map((i) => part(sph(0.95 - i * 0.075, 12, 9), { c: o.r, p: [0, 2.4 + i * 0.32, -3.2 - i * 0.18] })),
      ...range(9).map((i) =>
        part(sph(0.24 + (i % 3) * 0.06, 10, 8), {
          c: '#bfeaff',
          t: '#ffffff',
          k: 1.15,
          p: [Math.sin(i * 2.4) * (0.15 + i * 0.09), 4.9 + Math.sin(i * 0.5) * 0.8, -0.3 + Math.cos(i * 2.4) * (0.15 + i * 0.09)],
        }),
      ),
      ...LR((s) => winPart(s * 2.86, 2.1, 0.2, s * 1.5, 0.42)),
    ],
  ],
  [
    'ロケット',
    4000,
    9.4,
    2.5,
    (o) => [
      part(cyl(2.1, 2.3, 5, 26), { c: o.w, t: o.w2, p: [0, 3, 0] }),
      part(new T.SphereGeometry(2.1, 26, 14, 0, TAU, 0, Math.PI / 2), { c: o.r, t: o.r2, p: [0, 5.45, 0], s: [1, 1.7, 1] }),
      part(tor(2.14, 0.14, 8, 40), { c: '#ffd34d', p: [0, 5.45, 0], r: [Math.PI / 2, 0, 0] }),
      part(tor(2.28, 0.12, 8, 40), { c: o.r, p: [0, 2.7, 0], r: [Math.PI / 2, 0, 0] }),
      ...[0.79, 2.36, 3.93, 5.5].map((a) =>
        part(box(0.26, 2.7, 1.9), {
          c: o.r,
          t: o.r2,
          p: [Math.sin(a) * 2.7, 1.35, Math.cos(a) * 2.7],
          r: [0.28 * Math.cos(a), a, -0.28 * Math.sin(a)],
        }),
      ),
      part(cyl(1.4, 1.8, 0.6, 20), { c: '#6a7080', p: [0, 0.25, 0] }),
      part(cone(0.16, 0.9, 10), { c: '#ffd34d', p: [0, 9.3, 0] }),
      ...winPart(0, 4.2, 2.12, 0, 0.62, '#ffd34d'),
      ...LR((s) => winPart(Math.sin(s * 0.95) * 2.2, 3.4, Math.cos(s * 0.95) * 2.2, s * 0.95, 0.38, '#ffd34d')),
    ],
  ],
  [
    'すいしょうの宮殿',
    6000,
    9.6,
    2.5,
    (o) => [
      part(cyl(2.4, 2.6, 2.8, 8), { c: o.w, t: '#ffffff', p: [0, 1.35, 0] }),
      part(cyl(2.7, 2.5, 0.3, 8), { c: o.r2, p: [0, 2.85, 0] }),
      ...range(9).flatMap((i) => {
        const a = i * 0.698,
          r = i ? 1.75 : 0,
          h = i ? 2.1 + (i % 3) * 0.75 : 5;
        return [
          part(cyl(i ? 0.5 : 0.95, i ? 0.62 : 1.15, h, 6), {
            c: o.r,
            t: o.r2,
            k: 1.1,
            p: [Math.sin(a) * r, 2.9 + h / 2, Math.cos(a) * r],
            r: [Math.cos(a) * 0.12 * (i ? 1 : 0), i, -Math.sin(a) * 0.12 * (i ? 1 : 0)],
          }),
          part(cone(i ? 0.5 : 0.95, i ? 0.9 : 1.6, 6), {
            c: o.r2,
            t: '#ffffff',
            k: 1.25,
            p: [
              Math.sin(a) * (r + (i ? 0.12 * h * 0.6 : 0)),
              2.9 + h + (i ? 0.4 : 0.8),
              Math.cos(a) * (r + (i ? 0.12 * h * 0.6 : 0)),
            ],
            r: [0, i, 0],
          }),
        ];
      }),
      ...LR((s) => [
        part(cyl(0.75, 0.9, 3.6, 6), { c: o.r, t: '#ffffff', k: 1.1, p: [s * 2.7, 1.8, 0.9] }),
        part(cone(0.75, 1.6, 6), { c: o.r2, t: '#ffffff', k: 1.25, p: [s * 2.7, 4.4, 0.9] }),
        litPart(sph(0.2, 10, 8), { c: '#ffffff', k: 1.6, p: [s * 2.7, 5.3, 0.9] }),
        ...winPart(Math.sin(s * 0.62) * 2.5, 1.6, Math.cos(s * 0.62) * 2.5, s * 0.62, 0.34),
      ]),
    ],
  ],
);
Object.assign(HEX, {
  lights: ['イルミネーション', 600],
  arch: ['花のアーチ', 800],
  fount: ['ふんすい', 1000],
  slide: ['すべり台', 1200],
  ballo: ['ききゅう', 2000],
  gold: ['金のうぱ像', 3000],
  wheel: ['かんらん車', 5000],
});
// 2かい、地下室、屋上は、外の見た目にも出る
function roomOutside(h, o, f, top, k) {
  const L = [];
  if (h.rm[2]) L.push(...f(o).map((g) => g.scale(0.58, 0.58, 0.58).translate(0, top * 0.6, -0.35)));
  if (h.rm[5])
    L.push(
      part(cyl(0.05, 0.05, 1.8, 8), { c: '#fffaf0', p: [2.2, top * 0.62 + 0.9, 0.4] }),
      part(cone(1.2, 0.5, 10), { c: '#ff8fb5', t: '#fff0f5', p: [2.2, top * 0.62 + 1.9, 0.4] }),
    );
  if (h.rm[4])
    L.push(
      part(box(1.5, 0.5, 1.3), { c: '#b9beC4', p: [-2.9, 0.2, 1.9], r: [0.2, 0.7, 0] }),
      part(box(1.2, 0.1, 1.1), { c: '#8a5a3c', t: '#c08a5e', p: [-2.86, 0.48, 1.94], r: [0.2, 0.7, 0] }),
    );
  if (h.rm[6]) {
    const x = 5.2,
      z = 1.6;
    L.push(
      part(cyl(1.7, 1.7, 0.3, 24), { c: '#fffaf0', p: [x, 0.15, z] }),
      ...range(8).map((i) =>
        part(tor(1.65, 0.05, 6, 20, Math.PI), { c: '#ffffff', p: [x, 0.3, z], r: [0, (i / 8) * Math.PI, 0] }),
      ),
      part(tor(1.65, 0.06, 6, 30), { c: '#ffffff', p: [x, 0.35, z], r: [Math.PI / 2, 0, 0] }),
      part(tor(1.4, 0.05, 6, 30), { c: '#ffffff', p: [x, 1.15, z], r: [Math.PI / 2, 0, 0] }),
      ...range(9).map((i) =>
        part(sph(0.4, 9, 7), {
          c: '#4f9a52',
          t: '#b4e07a',
          p: [x + Math.cos(i * 2.4) * 0.95, 0.6 + (i % 3) * 0.25, z + Math.sin(i * 2.4) * 0.95],
        }),
      ),
      ...range(7).map((i) =>
        part(sph(0.15, 8, 6), {
          c: BLOOM[i % 6],
          p: [x + Math.cos(i * 2.4 + 0.6) * 1.05, 0.9 + (i % 3) * 0.2, z + Math.sin(i * 2.4 + 0.6) * 1.05],
        }),
      ),
    );
  }
  return L;
}
function bigDeco(h, k, z, top) {
  const x = h.out.x,
    L = [];
  if (x.lights)
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * TAU,
        r = 3.3 * k;
      L.push(
        litPart(sph(0.12, 8, 6), {
          c: BLOOM[i % 6],
          k: 1.5,
          p: [Math.sin(a) * r, 2.75 * k - Math.abs(Math.sin(i * 0.785)) * 0.35, Math.cos(a) * r],
        }),
      );
    }
  if (x.arch)
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI;
      L.push(
        part(sph(0.42, 9, 7), { c: '#4f8f4a', t: '#9fd86a', p: [Math.cos(a) * 2.6, Math.sin(a) * 3.6, 18.6] }),
        part(sph(0.2, 8, 6), { c: BLOOM[i % 6], p: [Math.cos(a) * 2.7, Math.sin(a) * 3.7 + 0.1, 18.9] }),
        part(sph(0.16, 8, 6), { c: BLOOM[(i + 3) % 6], p: [Math.cos(a) * 2.4, Math.sin(a) * 3.4, 18.25] }),
      );
    }
  if (x.fount)
    L.push(
      ...[
        part(cyl(2, 2.1, 0.55, 28), { c: '#dfe6ea', t: '#ffffff', p: [0, 0.27, 0] }),
        part(cyl(1.75, 1.75, 0.1, 28), { c: '#6fc4ee', p: [0, 0.52, 0] }),
        part(cyl(0.22, 0.32, 1.7, 12), { c: '#ffffff', p: [0, 1.2, 0] }),
        part(cyl(1, 0.35, 0.35, 22), { c: '#ffffff', p: [0, 2, 0] }),
        ...range(16).map((i) =>
          part(new T.CapsuleGeometry(0.07, 0.55, 3, 6), {
            c: '#9fe0ff',
            t: '#ffffff',
            k: 1.2,
            p: [Math.cos(i * 0.3927) * 1.12, 1.4, Math.sin(i * 0.3927) * 1.12],
          }),
        ),
        ...range(5).map((i) => part(sph(0.2 - i * 0.02, 8, 6), { c: '#cdf4ff', k: 1.2, p: [0, 2.3 + i * 0.24, 0] })),
      ].map((g) => g.translate(-10.5, 0, 9)),
    );
  if (x.slide)
    L.push(
      ...[
        ...LR((s) =>
          [-1, 1].map((q) => part(cyl(0.09, 0.09, 2.6, 8), { c: '#ffd34d', p: [s * 0.6, 1.3, -1.6 + q * 0.5] })),
        ).flat(),
        part(box(1.4, 0.14, 1.3), { c: '#7ec8ff', p: [0, 2.5, -1.6] }),
        ...range(7).map((i) => part(box(1.1, 0.08, 0.16), { c: '#ff8fb5', p: [0, 0.3 + i * 0.34, -2.9 + i * 0.12] })),
        ...range(14).map((i) => {
          const u = i / 13;
          return part(box(1.1, 0.1, 0.42), {
            c: '#ff6f91',
            t: '#ffa8c0',
            p: [0, 2.5 * (1 - u) ** 1.6 + 0.12, -0.9 + u * 4.2],
            r: [0.75 * (1 - u), 0, 0],
          });
        }),
        ...LR((s) =>
          range(14).map((i) =>
            part(box(0.1, 0.3, 0.42), {
              c: '#ffd34d',
              p: [s * 0.58, 2.5 * (1 - i / 13) ** 1.6 + 0.26, -0.9 + (i / 13) * 4.2],
              r: [0.75 * (1 - i / 13), 0, 0],
            }),
          ),
        ).flat(),
        part(cone(1.1, 0.9, 4), { c: '#8d6fd1', t: '#cdb6ff', p: [0, 4.6, -1.6], r: [0, Math.PI / 4, 0] }),
        ...LR((s) =>
          [-1, 1].map((q) => part(cyl(0.05, 0.05, 1.7, 6), { c: '#fffaf0', p: [s * 0.6, 3.4, -1.6 + q * 0.5] })),
        ).flat(),
      ].map((g) => g.translate(11, 0, 6)),
    );
  if (x.gold) {
    const c = '#e8b020',
      t = '#fff0a0';
    L.push(
      ...[
        part(cyl(1.2, 1.4, 0.9, 8), { c: '#e8e4dc', t: '#ffffff', p: [0, 0.45, 0] }),
        part(sph(0.55, 16, 12), { c, t, p: [0, 1.5, 0], s: [0.9, 1.1, 0.85] }),
        part(sph(0.8, 20, 14), { c, t, p: [0, 2.6, 0.05], s: [1.15, 0.85, 0.95] }),
        ...LR((s) => [
          ...[-0.5, 0, 0.5].map((a) =>
            part(sph(0.34, 10, 7), { c, t, p: [s * 1.1, 2.75 + a * 0.75, -0.05], s: [1.2, 0.35, 0.35], r: [0, 0, s * a * 1.1] }),
          ),
          part(sph(0.09, 8, 6), { c: '#7a5210', p: [s * 0.36, 2.65, 0.78] }),
          part(sph(0.2, 10, 8), { c, t, p: [s * 0.55, 1.75, 0.3] }),
          part(sph(0.22, 10, 8), { c, t, p: [s * 0.28, 1, 0.2] }),
        ]),
      ].map((g) => g.translate(8.5, 0, 12)),
    );
  }
  return L;
}
// 動くもの: かんらん車のわ、ききゅう
const movers = [null, null];
function drawMovers(n) {
  const h = S.homes[n],
    H = HOMES[n],
    x = h.out.x,
    k = [x.wheel, x.ballo].join();
  if (movers[n]?.k == k) return;
  for (const m of movers[n]?.L || []) scene.remove(m), m.traverse((o) => o.geometry?.dispose());
  const L = [],
    Y = oy(n, 0);
  if (x.wheel) {
    const g = new T.Group(),
      w = new T.Mesh(
        merge([
          ...LR((s) => [
            part(tor(4.6, 0.12, 8, 48), { c: '#ff8fb5', p: [0, 0, s * 0.6] }),
            part(tor(3, 0.07, 8, 40), { c: '#ffd34d', p: [0, 0, s * 0.6] }),
          ]),
          ...range(10).flatMap((i) =>
            LR((s) =>
              part(cyl(0.06, 0.06, 4.6, 6), {
                c: '#fffaf0',
                p: [Math.sin(i * 0.628) * 2.3, Math.cos(i * 0.628) * 2.3, s * 0.6],
                r: [0, 0, -i * 0.628],
              }),
            ),
          ),
          part(cyl(0.4, 0.4, 1.7, 16), { c: '#8d6fd1', r: [Math.PI / 2, 0, 0] }),
        ]),
        propMat,
      ),
      leg = new T.Mesh(
        merge(
          LR((s) =>
            LR((q) => part(cyl(0.12, 0.16, 6.2, 8), { c: '#7ec8ff', p: [s * 1.35, -2.75, q * 0.95], r: [0, 0, s * 0.45] })),
          ),
        ),
        propMat,
      ),
      cars = range(10).map((i) => {
        const c = new T.Mesh(
          merge([
            part(sph(0.62, 14, 10), { c: BLOOM[i % 6], t: '#ffffff', p: [0, -0.62, 0], s: [1, 0.85, 1] }),
            litPart(box(0.8, 0.36, 1.1), { c: '#ffe39a', k: 1.2, p: [0, -0.52, 0] }),
            part(cone(0.66, 0.4, 14), { c: BLOOM[(i + 2) % 6], p: [0, 0, 0] }),
          ]),
          propMat,
        );
        g.add(c);
        return c;
      });
    g.add(w, leg);
    g.position.set(H.x - 11.5, Y + 5.6, H.z - 7);
    g.rotation.y = 0.5;
    g.step = (t) => {
      w.rotation.z = -t * 0.18;
      cars.forEach((c, i) => c.position.set(Math.sin(i * 0.628 + t * 0.18) * 4.6, Math.cos(i * 0.628 + t * 0.18) * 4.6, 0));
    };
    L.push(g);
  }
  if (x.ballo) {
    const g = new T.Group();
    g.add(
      new T.Mesh(
        merge([
          ...range(8).map((i) =>
            part(sph(1.9, 14, 14), {
              c: BLOOM[i % 6],
              t: '#ffffff',
              p: [Math.cos(i * 0.785) * 0.55, 0, Math.sin(i * 0.785) * 0.55],
              s: [0.78, 1.12, 0.78],
            }),
          ),
          part(cyl(0.6, 0.5, 0.7, 12), { c: '#b98a60', t: '#d9ae80', p: [0, -3.4, 0] }),
          ...range(4).map((i) =>
            part(cyl(0.03, 0.03, 1.7, 5), { c: '#8a5a3c', p: [Math.cos(i * 1.57) * 0.5, -2.3, Math.sin(i * 1.57) * 0.5] }),
          ),
          part(cyl(0.02, 0.02, 9, 4), { c: '#fffaf0', p: [0, -8.2, 0] }),
        ]),
        propMat,
      ),
    );
    g.step = (t) => {
      g.position.set(H.x + 9 + Math.sin(t * 0.3) * 0.7, Y + 12.4 + Math.sin(t * 0.5) * 0.5, H.z - 8 + Math.cos(t * 0.23) * 0.7);
      g.rotation.y = t * 0.1;
    };
    L.push(g);
  }
  for (const g of L) scene.add(g), g.traverse((o) => (o.castShadow = true)), g.step(0);
  movers[n] = { k, L };
}
function stepMovers(t) {
  for (const [n, m] of movers.entries()) {
    if (!m) continue;
    const on =
      (!P.room || (openAir() && P.room - 1 != n)) &&
      homeOpen() &&
      hyp(HOMES[n].x - cam.position.x, HOMES[n].z - cam.position.z) < 260;
    for (const g of m.L) (g.visible = on), on && g.step(t);
  }
}
