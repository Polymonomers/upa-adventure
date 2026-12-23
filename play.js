// 拡張ぶんの仕組み: 船旅、ぬし、つり、図鑑、マイホーム、天気と季節、赤ちゃん、写真、タイムアタック
'use strict';
const seaOpen = () => st('stones') == 2;
const homeOpen = () => st('home') == 2;
const place = (m, x, y, z, ry = 0) => {
  m.position.set(x, y, z);
  m.rotation.y = ry;
  scene.add(m);
  return m;
};
const farProps = []; // 遠くにいるときは描かない建物
const prop = (parts, x, y, z, ry = 0, s = 1, mat, far = 420) => {
  const m = addProp(parts, x, y, z, ry, s, mat);
  farProps.push({ m, x, z, far });
  return m;
};
const freshMore = () => ({
  book: {},
  best: {},
  pets: {},
  pet: null,
  petEq: {},
  home: { roof: 0, own: {}, items: [] },
  season: null,
  daily: '',
  bookN: 0,
});
function cleanMore(o, f, num, obj) {
  const has = (a, k) => Object.prototype.hasOwnProperty.call(a, k);
  Object.assign(f, freshMore());
  for (const k of [...Object.keys(FISH), ...Object.keys(CRIT)]) if (has(obj(o.book), k)) f.book[k] = num(o.book[k], 0.1, 9999, 1);
  for (const k in TAS) if (has(obj(o.best), k)) f.best[k] = num(o.best[k], 1, 999, 999);
  for (const k in BABY) if (has(obj(o.pets), k) && o.pets[k]) f.pets[k] = 1;
  if (typeof o.pet == 'string' && f.pets[o.pet] === 1) f.pet = o.pet;
  for (const k in f.pets) {
    const e = obj(obj(o.petEq)[k]);
    f.petEq[k] = {};
    for (const s of ['head', 'face', 'back'])
      if (typeof e[s] == 'string' && has(f.items, e[s]) && ITEMS[e[s]].s == s) f.petEq[k][s] = e[s];
  }
  const h = obj(o.home);
  f.home.roof = Math.round(num(h.roof, 0, ROOFS.length - 1, 0));
  for (const k in FURN) if (has(obj(h.own), k)) f.home.own[k] = Math.round(num(h.own[k], 0, 99, 0));
  if (Array.isArray(h.items))
    f.home.items = h.items
      .filter((i) => i && typeof i.k == 'string' && has(FURN, i.k))
      .slice(0, 60)
      .map((i) => ({ k: i.k, x: num(i.x, -20, 20, 0), z: num(i.z, -20, 20, 5), r: num(i.r, -99, 99, 0), i: i.i ? 1 : 0 }));
  if ([0, 1, 2, 3].includes(o.season)) f.season = o.season;
  if (typeof o.daily == 'string' && /^[\d-]{0,10}$/.test(o.daily)) f.daily = o.daily;
  f.bookN = Math.round(num(o.bookN, 0, 9, 0));
  if (f.board && obj(o.board).day) f.board.day = 1;
}

// ---- 建物 ----
let houseM,
  roomY = 300,
  turtle,
  boxM,
  medley;
const HDOOR = { x: HOME.x, z: HOME.z + 3.4 };
function buildMore() {
  {
    // 海底の都: 貝がらの家、柱、ひかる広場
    const { x, z } = CITY,
      y = (a, b) => height(a, b),
      stone = { c: '#7fa9ae', t: '#d9f2ec' };
    prop(
      [
        part(cyl(17, 18, 0.5, 48), stone),
        part(tor(16, 0.3, 6, 60), { c: '#ffe9b8', k: 1.3, p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0] }),
        part(tor(9, 0.2, 6, 48), { c: '#ffc4d8', k: 1.3, p: [0, 0.3, 0], r: [Math.PI / 2, 0, 0] }),
      ],
      x,
      y(x, z) - 0.1,
      z,
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        X = x + Math.cos(a) * 21,
        Z = z + Math.sin(a) * 21,
        h = i % 4 == 1 ? 3 : 8;
      if (i % 3 == 0) continue;
      prop(
        [
          part(cyl(0.7, 0.85, h, 12), { ...stone, p: [0, h / 2, 0] }),
          part(box(2.2, 0.5, 2.2), { ...stone, p: [0, 0.2, 0] }),
          ...(h > 5 ? [part(box(2.2, 0.6, 2.2), { ...stone, p: [0, h, 0] })] : []),
        ],
        X,
        y(X, Z),
        Z,
        -a,
      );
      addCollider(X, Z, 1, y(X, Z) + h, -1e9);
    }
    for (const [a, d, s, c, t] of [
      [0.5, 34, 1.5, '#ff9ebb', '#fff0f4'],
      [1.7, 38, 1.2, '#8fd0f0', '#effbff'],
      [2.9, 33, 1.7, '#ffc98a', '#fff7e6'],
      [4.2, 36, 1.3, '#b8a0f0', '#f4efff'],
      [5.4, 35, 1.5, '#8fe0c4', '#f0fff9'],
    ]) {
      const X = x + Math.cos(a) * d,
        Z = z + Math.sin(a) * d,
        L = [];
      for (let i = -4; i <= 4; i++)
        L.push(
          part(sph(1, 12, 10), {
            c,
            t,
            p: [Math.sin(i * 0.3) * 1.9, Math.cos(i * 0.3) * 1.9, 0],
            r: [0, 0, -i * 0.3],
            s: [0.55, 2.3, 1.9],
          }),
        );
      L.push(
        part(sph(1.1, 16, 12), { c: '#3a4f78', p: [0, 0.8, 1.6], s: [0.8, 1.2, 0.5] }),
        part(tor(0.95, 0.14, 8, 24), { c: '#ffe9b8', k: 1.3, p: [0, 0.8, 1.95], s: [0.85, 1.25, 1] }),
      );
      prop(L, X, y(X, Z), Z, Math.atan2(x - X, z - Z), s);
      addCollider(X, Z, 2.6 * s, y(X, Z) + 7 * s, -1e9);
    }
    const g = new T.Mesh(sph(1.5, 28, 20), M_('#fff2fa', { r: 0.1, e: 0.9, ec: '#ffd0ea' }));
    place(g, x, y(x, z) + 5.2, z);
    farProps.push({ m: g, x, z, far: 300 });
    medley = g;
    prop([part(cyl(0.9, 1.6, 3.4, 10), stone), part(cyl(2, 0.8, 0.8, 16), { ...stone, p: [0, 1.9, 0] })], x, y(x, z) + 1.7, z);
    addCollider(x, z, 1.5, y(x, z) + 6, -1e9);
    const d = new T.PointLight('#bff4ff', 45, 70, 1.3);
    place(d, x, y(x, z) + 14, z);
  }
  {
    // にじの島: 入り江のさんばし、火山の岩門
    const gate = (x, z, c, t, ry) => {
      const Y = height(x, z);
      prop(
        [
          ...[-1, 1].map((s) => part(rockGeo(s + 6, 1.3), { c, t, p: [s * 3.4, 2, 0], s: [1, 2.7, 1] })),
          part(rockGeo(4, 1.3), { c, t, p: [0, 5.4, 0], s: [3.4, 0.8, 1] }),
        ],
        x,
        Y - 0.5,
        z,
        ry,
      );
      for (const s of [-1, 1]) addCollider(x + Math.cos(ry) * s * 3.4, z - Math.sin(ry) * s * 3.4, 1.3, Y + 6);
    };
    gate(702, -580, '#4a3f48', '#8a6f68', 0.4);
    gate(612, -632, '#7fb6e0', '#eefaff', 0.2);
  }
  {
    const [x, z] = [100, 246];
    boxM = prop(
      [
        part(cyl(0.5, 0.6, 0.6, 8), { c: '#a9a4b3', t: '#dcd8e4', p: [0, 0.3, 0] }),
        part(box(0.95, 0.4, 0.7), { c: '#8d5fb0', t: '#c49ae0', p: [0, 0.8, 0] }),
        part(box(1, 0.08, 0.75), { c: '#ffd34d', p: [0, 1.02, 0] }),
        part(cone(0.14, 0.3, 10), { c: '#ffb3cb', p: [0, 1.2, 0] }),
        part(sph(0.1), { c: '#fff0e6', p: [0, 1.42, 0] }),
      ],
      x,
      height(x, z),
      z,
    );
    addCollider(x, z, 0.6);
    G.season = V3(x, height(x, z), z);
  }
  for (const k in TAS) {
    const [n, , , , , at] = TAS[k],
      [x, z] = landNear(...at, 1.4, 130, 0.9),
      y = height(x, z);
    TAS[k].at = V3(x, y, z);
    const L = [part(cyl(0.05, 0.06, 2.6, 8), { c: '#fff', p: [0, 1.3, 0] })];
    for (let i = 0; i < 12; i++)
      L.push(
        part(box(0.3, 0.3, 0.04), {
          c: ((i % 4) + ((i / 4) | 0)) % 2 ? '#2a2f45' : '#ffffff',
          p: [0.2 + (i % 4) * 0.3, 2.4 - ((i / 4) | 0) * 0.3, 0],
        }),
      );
    prop(L, x, y, z, 0.6, 1, null, 260);
  }
  // 赤ちゃん
  for (const k in BABY) {
    const b = BABY[k],
      s = SKINS[b[1]],
      sky = b[5] == 'sky',
      deep = b[5] == 'deep';
    let [x, z] = sky ? [SKY[4][0] - 4, SKY[4][2] - 9] : deep || k == 'sora' ? [b[3], b[4]] : landNear(b[3], b[4], 1.4, 120, 0.8);
    const y = sky ? SKY[4][1] : ground(x, z, 1.3),
      m = critter({ c: s.b, y: s.y, ear: 'gill', et: s.g, fc: s.d });
    m.scale.setScalar(0.5);
    place(m, x, y, z);
    b.m = m;
    b.p = V3(x, y, z);
  }
  {
    // およいでいるときのマル: 前をむいた頭、大きなこうら、ひれ
    const sk = { c: '#6fae98', t: '#a9dcc6' },
      L = [
        part(new T.SphereGeometry(1.75, 28, 14, 0, TAU, 0, 1.6), {
          c: '#4f9a4a',
          t: '#8fd070',
          p: [0, 0.35, 0],
          s: [1, 0.62, 1.15],
        }),
        part(tor(1.72, 0.2, 10, 40), { c: '#ecd79a', p: [0, 0.38, 0], r: [Math.PI / 2, 0, 0], s: [1, 1.15, 1] }),
        part(sph(0.72, 22, 16), { ...sk, p: [0, 1, 2.35], s: [1.08, 0.92, 1] }),
        part(cyl(0.38, 0.5, 1), { ...sk, p: [0, 0.6, 1.8], r: [0.9, 0, 0] }),
        ...[-1, 1].flatMap((s) => [
          part(sph(0.13, 12, 10), { c: '#1f1a2b', p: [s * 0.34, 1.12, 2.92], s: [1, 1.2, 0.6] }),
          part(sph(0.045, 8, 6), { c: '#ffffff', k: 1.5, p: [s * 0.32, 1.18, 3.0] }),
          part(sph(0.11, 10, 8), { c: '#ff9fb0', p: [s * 0.5, 0.93, 2.83], s: [1, 0.6, 0.4] }),
          part(sph(0.8, 16, 10), { ...sk, p: [s * 1.95, 0.3, 0.95], r: [0, s * 0.5, s * -0.15], s: [1.15, 0.16, 0.6] }),
          part(sph(0.5, 14, 8), { ...sk, p: [s * 1.3, 0.3, -1.65], r: [0, -s * 0.7, 0], s: [1, 0.18, 0.7] }),
        ]),
        ...[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = i * 1.047,
            q = i == 6 ? 0 : 0.95;
          return part(cyl(0.42, 0.5, 0.12, 6), {
            c: '#3f8340',
            t: '#6fb85a',
            p: [Math.cos(a) * q, i == 6 ? 1.42 : 1.23, Math.sin(a) * q * 1.12],
            r: [Math.sin(a) * q * 0.45, 0, -Math.cos(a) * q * 0.45],
          });
        }),
      ];
    turtle = new T.Mesh(merge(L), propMat);
    turtle.castShadow = true;
  }
  turtle.visible = false;
  scene.add(turtle);
  buildHome();
  buildRod();
  buildRain();
}
const housePart = (roof, roof2) => [
  part(cyl(2.3, 2.5, 3, 22), { c: '#fff0d8', t: '#fffaf0', p: [0, 1.4, 0] }),
  part(new T.SphereGeometry(3.4, 28, 12, 0, TAU, 0, 1.55), { c: roof, t: roof2, p: [0, 2.6, 0], s: [1, 0.86, 1] }),
  part(cyl(3.35, 2.3, 0.3, 26), { c: '#fdeed8', p: [0, 2.56, 0] }),
  part(box(1.1, 1.9, 0.2), { c: '#7a5fa8', t: '#a98ad6', p: [0, 0.95, 2.36] }),
  part(cyl(0.55, 0.55, 0.2, 20), { c: '#a98ad6', p: [0, 1.9, 2.36], r: [Math.PI / 2, 0, 0] }),
  part(sph(0.07), { c: '#ffd34d', p: [0.35, 1, 2.5] }),
  part(cyl(0.28, 0.32, 1.4), { c: '#d9b48c', p: [1.4, 5.3, -0.6] }),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const a = i * 2.4,
      u = 0.35 + (i % 3) * 0.35;
    return part(sph(0.36, 12, 8), {
      c: '#fffaf0',
      p: [Math.sin(a) * Math.sin(u) * 3.36, 2.6 + Math.cos(u) * 2.9, Math.cos(a) * Math.sin(u) * 3.36],
      s: [1, 0.5, 1],
    });
  }),
  ...[-1, 1].flatMap((s) => [
    part(
      cyl(0.42, 0.42, 0.14, 20)
        .rotateX(Math.PI / 2)
        .rotateY(s * 0.9),
      { c: '#ffe39a', k: 1.2, p: [Math.sin(s * 0.9) * 2.38, 1.7, Math.cos(s * 0.9) * 2.38] },
    ),
  ]),
  part(box(2, 0.14, 1.2), { c: '#cdbfae', p: [0, 0.03, 3] }),
];
let plotM, roomM;
const furnM = [];
let furnC = [];
const walls = [];
function buildHome() {
  const Y = height(HOME.x, HOME.z),
    L = [];
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * TAU;
    if (Math.abs(a - Math.PI / 2) < 0.2) continue;
    L.push(
      part(box(0.34, 0.9, 0.1), { c: '#fffaf0', p: [Math.cos(a) * 19, 0.4, Math.sin(a) * 19], r: [0, -a + Math.PI / 2, 0] }),
      part(box(2.5, 0.1, 0.07), {
        c: '#f3e6d0',
        p: [Math.cos(a + 0.07) * 19, 0.55, Math.sin(a + 0.07) * 19],
        r: [0, -a - 0.07 + Math.PI / 2, 0],
      }),
    );
  }
  plotM = prop(L, HOME.x, Y, HOME.z);
  // へや: 壁は内側からだけ見える
  roomM = new T.Group();
  const fl = merge(
      Array.from({ length: 12 }, (_, i) =>
        part(box(0.98, 0.2, 10), { c: i % 2 ? '#d9ab78' : '#cf9e6a', p: [-5.5 + i, -0.1, 0] }),
      ),
    ),
    f = new T.Mesh(fl, propMat);
  f.receiveShadow = true;
  roomM.add(f);
  const wall = (w, x, z, ry) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, 4.4), M_('#fff1dc', { r: 1 }));
    m.position.set(x, 2.2, z);
    m.rotation.y = ry;
    m.receiveShadow = true;
    const b = new T.Mesh(new T.PlaneGeometry(w, 0.9), M_('#8fd0c4', { r: 1 }));
    b.position.set(0, -1.75, 0.02);
    m.add(b);
    const win = new T.Mesh(new T.CircleGeometry(0.85, 28), M_('#bfeaff', { e: 0.7, ec: '#9fd8ff' }));
    win.position.set(0, 0.35, 0.03);
    m.add(
      win,
      mesh(tor(0.88, 0.1, 8, 30), '#b98a60', [0, 0.35, 0.05]),
      mesh(box(1.7, 0.08, 0.06), '#b98a60', [0, 0.35, 0.05]),
      mesh(box(0.08, 1.7, 0.06), '#b98a60', [0, 0.35, 0.05]),
    );
    m.userData = { x, z, nx: Math.sin(ry), nz: Math.cos(ry) };
    walls.push(m);
    roomM.add(m);
  };
  wall(12, 0, -5, 0);
  wall(10, -6, 0, Math.PI / 2);
  wall(10, 6, 0, -Math.PI / 2);
  wall(12, 0, 5, Math.PI);
  roomM.add(mesh(box(1.5, 0.05, 1), '#e8765a', [0, 0.03, 4.3]));
  place(roomM, HOME.x, roomY, HOME.z);
  roomM.visible = false;
  platforms.push({ x: HOME.x, z: HOME.z, y: roomY, w: 6, d: 5, a: 0 });
}
const ox = () => HOME.x,
  oy = (i) => (i ? roomY : height(HOME.x, HOME.z));
let homeCols = [];
function drawHome() {
  // セーブに合わせて家と家具をならべなおす
  if (houseM) {
    scene.remove(houseM);
    houseM.geometry.dispose();
    houseM = null;
  }
  for (const m of furnM.splice(0)) {
    scene.remove(m);
    m.geometry.dispose();
  }
  for (const c of homeCols.splice(0)) {
    const l = HASH.get(hkey(c.x, c.z));
    l?.splice(l.indexOf(c), 1);
  }
  plotM.visible = homeOpen();
  if (!homeOpen()) return;
  const [, a, b] = ROOFS[S.home.roof],
    Y = oy(0);
  houseM = addProp(housePart(a, b), HOME.x, Y, HOME.z);
  homeCols.push(addCollider(HOME.x, HOME.z, 2.75, Y + 8));
  for (const f of S.home.items) {
    const F = FURN[f.k],
      y = oy(f.i),
      x = HOME.x + f.x,
      z = HOME.z + f.z,
      m = addProp(F[3](), x, y, z, f.r);
    furnM.push(m);
    if (F[2]) homeCols.push(addCollider(x, z, F[2], y + 1.1, y - 2));
  }
}
function enterRoom(inn) {
  P.room = inn ? 1 : 0;
  P.pos.set(HOME.x, inn ? roomY + 0.1 : oy(0) + 0.2, HOME.z + (inn ? 3 : 4.6));
  P.yaw = inn ? Math.PI : 0;
  P.vel.set(0, 0, 0);
  Cam.yaw = P.yaw + Math.PI;
  Cam.pitch = 0.3;
  Cam.zoom = 0;
  stepCam(0, 1);
  petSnap();
  Snd.play('ui');
  hud();
}

// ---- 家具をおく ----
let placing = null;
function startPlace(k) {
  closePanel();
  const m = addProp(FURN[k][3](), 0, 0, 0);
  m.material = M_('#ffffff', { v: 1, a: 0.7 });
  placing = { k, m, r: Math.round((P.yaw + Math.PI) / (Math.PI / 4)) * (Math.PI / 4) };
  $('#place2').hidden = false;
  toast('歩いて場所をきめて「おく」');
}
function endPlace(ok) {
  if (!placing) return;
  const p = placing;
  if (ok) {
    const x = p.m.position.x - HOME.x,
      z = p.m.position.z - HOME.z;
    if (!p.ok) {
      Snd.play('no');
      return toast('ここには おけないよ');
    }
    S.home.own[p.k]--;
    S.home.items.push({ k: p.k, x: +x.toFixed(2), z: +z.toFixed(2), r: +p.r.toFixed(3), i: P.room ? 1 : 0 });
    Snd.play('got');
  }
  scene.remove(p.m);
  placing = null;
  $('#place2').hidden = true;
  if (ok) {
    drawHome();
    save(1);
  }
}
function stepPlace() {
  if (!placing) return;
  const m = placing.m,
    d = 1.5 + (FURN[placing.k][2] || 0.5),
    x = P.pos.x + Math.sin(P.yaw) * d,
    z = P.pos.z + Math.cos(P.yaw) * d,
    dx = x - HOME.x,
    dz = z - HOME.z;
  placing.ok = P.room
    ? Math.abs(dx) < 5.4 && Math.abs(dz) < 4.4 && !(Math.abs(dx) < 1.2 && dz > 3)
    : hyp(dx, dz) < 17.5 && hyp(dx, dz) > 4 && !(Math.abs(dx) < 1.4 && dz > 0 && dz < 6);
  m.position.set(x, P.room ? roomY : height(x, z), z);
  m.rotation.y = placing.r;
  m.scale.setScalar(placing.ok ? 1 : 0.8 + Math.sin(U.time.value * 12) * 0.05);
  if (!P.room && hyp(P.pos.x - HOME.x, P.pos.z - HOME.z) > 26) endPlace(0);
}

// ---- おおガメの船旅 ----
function ferry(from) {
  const isle = from == 'maru2',
    o = [];
  if (!seaOpen()) return say('おおガメのマル', ['ふわぁ……。虹がかかったら、遠くの島まで のせてあげられるんだけどなあ。'], null);
  o.push(isle ? ['さくらの島へ', () => ride('maru')] : ['にじの島へ', () => ride('maru2')]);
  if (st('song')) o.push(['みなもの都の上へ', () => ride(null)]);
  o.push(['またあとで', 0]);
  say('おおガメのマル', ['やあ、小さな王さま。ぼくのせなかに のっていく？'], o);
}
function ride(to) {
  const a = V3(P.pos.x, 0, P.pos.z),
    n = to && npcs[to].g.position,
    b = to ? V3(n.x + 2, 0, n.z + 2) : V3(CITY.x + 20, 0, CITY.z + 30),
    wp = [];
  if (hyp(a.x, a.z) < 700 && !to) wp.push(V3(300, 0, -560), V3(-250, 0, -690));
  if (hyp(a.x, a.z) > 700 && !to) wp.push(V3(300, 0, -720), V3(-250, 0, -720));
  const pts = [a, ...wp, b];
  P.ride = { c: pts.length > 2 ? new T.CatmullRomCurve3(pts) : new T.LineCurve3(a, b), t: 0, to, b };
  P.ride.len = P.ride.c.getLength();
  P.ride.from = P.pos.clone();
  turtle.visible = true;
  $('#hud').hidden = true;
  toast('しゅっぱーつ！');
  Snd.play('splash');
}
function stepRide(dt, t) {
  const r = P.ride,
    sp = 34 + (r.len > 500 ? 40 : 0);
  r.t = Math.min(1, r.t + (dt * sp * Math.min(1, 0.3 + r.t * 9, 0.3 + (1 - r.t) * 9)) / r.len);
  const p = r.c.getPoint(r.t),
    q = r.c.getPoint(Math.min(1, r.t + 0.01));
  if (r.t < 0.985) P.yaw = Math.atan2(q.x - p.x, q.z - p.z);
  const y = Math.max(0, ground(p.x, p.z, 5)) + Math.sin(t * 2) * 0.12;
  turtle.position.set(p.x, y - 0.62, p.z);
  turtle.rotation.y = P.yaw;
  P.pos.set(p.x, y + 0.86, p.z);
  P.vel.set(Math.sin(P.yaw) * 9, 0, Math.cos(P.yaw) * 9);
  hero.g.position.copy(P.pos);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: 0, dance: r.t > 0.2 && r.t < 0.8 && Math.sin(t * 0.7) > 0.7 });
  P.biome = 'sea';
  P.swim = false;
  bubble.visible = false;
  if (Math.random() < 0.6)
    puff(V3(p.x - Math.sin(P.yaw) * 2, 0.1, p.z - Math.cos(P.yaw) * 2), 1, ['#fff', '#cdf4ff'], { s: 2, vy: 2, g: 7, r: 1.4 });
  if (r.t >= 1) {
    P.ride = null;
    turtle.visible = false;
    $('#hud').hidden = false;
    P.vel.set(0, 0, 0);
    P.pos.set(r.b.x, r.to ? Math.max(ground(r.b.x, r.b.z, 90), -0.5) + 0.2 : -0.5, r.b.z);
    toast(
      r.to
        ? r.to == 'maru2'
          ? 'にじの島に ついたよ！'
          : 'さくらの島に ついたよ！'
        : 'この真下が みなもの都だよ。もぐってみよう！',
    );
    petSnap();
    save(1);
  }
}

// ---- 島のぬし ----
const bossGeo = {
  namazu: () => [
    part(sph(2.2, 26, 18), { c: '#3f4670', t: '#6f78a8', s: [1.15, 0.85, 1.4] }),
    part(sph(1.9, 22, 14), { c: '#dfe2f2', p: [0, -0.55, 0.5], s: [1.1, 0.7, 1.3] }),
    ...[-1, 1].flatMap((s) => [
      part(sph(0.34, 14, 10), { c: '#ffffff', p: [s * 1.25, 0.9, 2.1] }),
      part(sph(0.2, 10, 8), { c: '#1f1a2b', p: [s * 1.3, 0.92, 2.36] }),
      part(
        new T.TubeGeometry(
          new T.CatmullRomCurve3([V3(s * 0.9, -0.1, 2.9), V3(s * 2.4, 0.5, 3.3), V3(s * 3.6, -0.3, 2.4)]),
          14,
          0.11,
          6,
        ),
        { c: '#4a4f78' },
      ),
      part(sph(0.9, 12, 8), { c: '#4a5280', p: [s * 2.5, -0.2, 0], r: [0, 0, s * 0.4], s: [1, 0.16, 0.8] }),
    ]),
    part(sph(1.2, 14, 10), { c: '#4a5280', p: [0, 0.4, -3.4], s: [0.2, 1.2, 1.1] }),
    part(tor(0.7, 0.1, 6, 20, Math.PI), { c: '#1f1a2b', p: [0, -0.35, 2.95], r: [0, 0, 0] }),
  ],
  suna: () => [
    ...Array.from({ length: 7 }, (_, i) =>
      part(tor(0.7 + i * 0.32, 0.36 + i * 0.03, 8, 26), {
        c: '#d99a4f',
        t: '#ffe0a0',
        p: [Math.sin(i * 1.4) * 0.16, 0.3 + i * 0.52, Math.cos(i * 1.4) * 0.16],
        r: [Math.PI / 2, 0, 0],
      }),
    ),
    part(sph(1.45, 22, 16), { c: '#eebb70', t: '#fff0c4', p: [0, 4.9, 0], s: [1.1, 0.95, 1] }),
    ...[-1, 1].flatMap((s) => [
      part(sph(0.22, 12, 8), { c: '#5a2f1a', p: [s * 0.52, 5, 1.28], s: [1, 1.4, 0.5] }),
      part(sph(0.5, 12, 8), { c: '#ffd890', p: [s * 2.4, 3.9, 0.6] }),
      part(cone(0.35, 1, 8), { c: '#ffe7b0', p: [s * 0.8, 6.3, 0], r: [0, 0, -s * 0.4] }),
    ]),
    part(tor(0.3, 0.06, 6, 16, Math.PI), { c: '#5a2f1a', p: [0, 4.4, 1.35] }),
  ],
  homura: () => [
    part(sph(1.5, 22, 16), { c: '#c93a2a', t: '#ff7a4a', p: [0, 1.6, 0], s: [1, 1.15, 1] }),
    part(sph(1.2, 18, 12), { c: '#ffe0a0', p: [0, 1.45, 0.5], s: [0.95, 1.1, 0.95] }),
    part(sph(1.35, 24, 18), { c: '#d6452f', t: '#ff8f5a', p: [0, 3.9, 0.3], s: [1.1, 0.95, 1.05] }),
    part(sph(0.75, 16, 12), { c: '#ffb070', p: [0, 3.55, 1.4], s: [1.2, 0.75, 0.9] }),
    ...[-1, 1].flatMap((s) => [
      part(sph(0.24, 12, 8), { c: '#2a1420', p: [s * 0.62, 4.15, 1.42], s: [1, 1.35, 0.6] }),
      part(sph(0.08, 8, 6), { c: '#fff', k: 1.6, p: [s * 0.66, 4.27, 1.6] }),
      part(cone(0.24, 1.1, 10), { c: '#fff0cf', p: [s * 0.85, 5.1, -0.1], r: [-0.4, 0, -s * 0.4] }),
      part(cone(0.95, 2.4, 4), { c: '#ff9a4a', t: '#c93a2a', p: [s * 2.2, 2.9, -0.8], r: [0, 0, -s * 1.1], s: [1, 1, 0.14] }),
      part(sph(0.5, 12, 8), { c: '#c93a2a', p: [s * 0.9, 0.4, 0.5], s: [1, 0.8, 1.4] }),
      part(sph(0.35, 10, 8), { c: '#c93a2a', p: [s * 1.35, 2, 0.7] }),
    ]),
    ...[0, 1, 2, 3].map((i) => part(sph(0.7 - i * 0.14, 12, 8), { c: '#c93a2a', p: [0, 0.7 + i * 0.1, -1.4 - i * 0.75] })),
    part(sph(0.4, 10, 8), { c: '#ffcf4d', k: 2, p: [0, 1.3, -4.3], s: [0.8, 1.6, 0.8] }),
  ],
};
const BR = { namazu: 25, suna: 22, homura: 19 };
let bs = null;
const ringG = new T.TorusGeometry(1, 0.045, 6, 64).rotateX(Math.PI / 2);
const orbMesh = () => {
  const m = new T.Mesh(
    merge([
      part(sph(0.4, 16, 12), { c: '#8fe6ff', t: '#fff', k: 1.8 }),
      part(tor(0.62, 0.05), { c: '#ffe27a', k: 1.6, r: [1.2, 0, 0] }),
    ]),
    M_('#ffffff', { v: 1, e: 0.4 }),
  );
  const b = new T.Mesh(beamG, beamM);
  m.add(b);
  return m;
};
function spawnBoss(id, q, L) {
  const m = new T.Mesh(merge(bossGeo[q.boss]()), M_('#ffffff', { v: 1, r: 0.6 }));
  m.castShadow = true;
  const p = L.pts[0];
  m.position.set(...p);
  m.scale.setScalar(q.boss == 'homura' ? 1.15 : 1);
  scene.add(m);
  L.objs.push(m);
}
function endBoss() {
  if (!bs) return;
  for (const o of [...bs.orbs, ...bs.rings, ...bs.shots, ...bs.winds]) scene.remove(o.m);
  bs = null;
  $('#boss').hidden = true;
}
function bossBar() {
  const e = $('#boss');
  e.hidden = !bs;
  if (bs)
    e.innerHTML = `<b>${esc(Qs[bs.id].n)}</b><span>しずまり ${'●'.repeat(bs.calm)}${'○'.repeat(3 - bs.calm)}</span><span>音の玉 ${bs.carry} / ${bs.need}</span>`;
}
function knock(x, z, k = 15) {
  if (bs.im > 0) return;
  const a = Math.atan2(P.pos.x - x, P.pos.z - z);
  P.vel.x = Math.sin(a) * k;
  P.vel.z = Math.cos(a) * k;
  if (!P.swim) {
    P.vel.y = 7;
    P.ground = false;
    P.air = 0.3;
  }
  P.stun = 0.45;
  bs.im = 1.4;
  if (bs.carry) {
    bs.carry--;
    toast('音の玉を ひとつ落としちゃった！');
  }
  hero.sqv = -4;
  Snd.play('no');
  bossBar();
}
function sing() {
  if (!bs || bs.carry < bs.need) return;
  bs.carry = 0;
  bs.calm++;
  bs.need++; // だんだん多くの音の玉がいる
  bs.cd = 3.4;
  P.dance = 1.6;
  [523, 659, 784, 1047, 988, 784, 1047].forEach((f, i) => Snd.note(f, (Snd.x?.currentTime || 0) + i * 0.16, 0.7, 0.12));
  puff(V3(P.pos.x, P.pos.y + 1, P.pos.z), 50, ['#8fe6ff', '#ffe27a', '#ffb3d0'], { s: 6, vy: 3, l: 1.4, g: 0 });
  for (const o of [...bs.rings, ...bs.shots]) scene.remove(o.m);
  bs.rings = [];
  bs.shots = [];
  if (bs.calm >= 3) {
    const id = bs.id;
    endBoss();
    toast('ぬしの心が しずまった！');
    Snd.play('win');
    gotObj(id, 0);
  } else {
    toast('歌がとどいている……！ あと' + (3 - bs.calm) + '回');
    bossBar();
  }
}
function stepBoss(id, q, L, dt, t) {
  const m = L.objs[0],
    c = L.pts[0],
    calm = S.q[id]?.got.includes(0),
    water = q.boss == 'namazu',
    R = BR[q.boss];
  if (!m) return;
  m.visible = hyp(c[0] - P.pos.x, c[2] - P.pos.z) < 260;
  const face = Math.atan2(P.pos.x - c[0], P.pos.z - c[2]);
  m.rotation.y += (((face - m.rotation.y + Math.PI * 5) % TAU) - Math.PI) * Math.min(1, dt * 2);
  m.position.y = c[1] + (water ? -0.4 + Math.sin(t * (calm ? 1 : 2.4)) * 0.3 : Math.abs(Math.sin(t * (calm ? 1.4 : 3))) * 0.18);
  m.rotation.z = Math.sin(t * (calm ? 1 : 5)) * (calm ? 0.03 : 0.05);
  if (calm) return;
  const d = hyp(P.pos.x - c[0], P.pos.z - c[2]),
    near = d < R + 3 && Math.abs(P.pos.y - c[1]) < 14;
  if (!bs) {
    if (near && !talk.on) {
      bs = { id, calm: 0, need: 3, carry: 0, orbs: [], rings: [], shots: [], winds: [], cd: 2.6, im: 1 };
      toast('ぬしが あばれている！ 音の玉を あつめよう');
      bossBar();
      if (q.boss == 'suna')
        for (let i = 0; i < 2; i++) {
          const w = new T.Mesh(
            merge(
              [0, 1, 2, 3, 4].map((k) =>
                part(tor(0.35 + k * 0.24, 0.16, 6, 18), {
                  c: '#d99a4f',
                  t: '#ffe0a0',
                  p: [0, 0.3 + k * 0.6, 0],
                  r: [Math.PI / 2, 0, 0],
                }),
              ),
            ),
            M_('#ffffff', { v: 1, a: 0.8 }),
          );
          scene.add(w);
          bs.winds.push({ m: w, o: i * 3.1 });
        }
    }
    return;
  }
  if (bs.id != id) return;
  if (d > R + 24 || Math.abs(P.pos.y - c[1]) > 40) return endBoss();
  if (talk.on || panel) return;
  bs.im -= dt;
  bs.cd -= dt;
  if (!bs.orbs.length && bs.carry < bs.need)
    for (let i = bs.carry; i < bs.need; i++) {
      const a = Math.random() * TAU,
        r = R * (0.55 + Math.random() * 0.4),
        x = c[0] + Math.cos(a) * r,
        z = c[2] + Math.sin(a) * r,
        o = orbMesh();
      place(o, x, water ? 0.4 : height(x, z) + 0.9, z);
      bs.orbs.push({ m: o });
    }
  bs.orbs = bs.orbs.filter((o) => {
    o.m.rotation.y = t * 2;
    if (hyp(o.m.position.x - P.pos.x, o.m.position.z - P.pos.z) < 2 && Math.abs(o.m.position.y - P.pos.y) < 2.6) {
      bs.carry++;
      scene.remove(o.m);
      puff(o.m.position, 14, ['#8fe6ff', '#fff'], { s: 3 });
      Snd.play('got');
      if (bs.carry == bs.need) toast('ぬしのそばで うたおう！');
      bossBar();
      return false;
    }
    return true;
  });
  if (bs.cd <= 0) {
    bs.cd = 3.5 - bs.calm * 0.55;
    bs.n = (bs.n || 0) + 1;
    const ring = () => {
      const r = new T.Mesh(ringG, M_(water ? '#e6fbff' : q.boss == 'suna' ? '#ffcf7a' : '#ff8a3c', { e: 0.8 }));
      place(r, c[0], water ? 0.1 : c[1] + 0.35, c[2]);
      bs.rings.push({ m: r, r: 2 });
    };
    ring();
    if (water ? bs.calm : bs.calm > 1) setTimeout(() => bs && ring(), 550);
    Snd.note(110, 0, 0.5, 0.14, 'triangle', 55);
    if (q.boss == 'homura')
      for (let i = 0; i < 2 + bs.calm; i++) {
        const a = Math.random() * TAU,
          r = i ? 3 + Math.random() * 7 : 0,
          x = P.pos.x + Math.cos(a) * r,
          z = P.pos.z + Math.sin(a) * r,
          y = height(x, z),
          w = new T.Mesh(ringG, M_('#ff3b2a', { e: 1 }));
        place(w, x, y + 0.25, z);
        w.scale.setScalar(2.4);
        const f = new T.Mesh(sph(0.75, 14, 10), M_('#ffb04a', { e: 1.6, ec: '#ff5a1a' }));
        f.position.y = 30;
        w.add(f);
        f.scale.setScalar(1 / 2.4);
        bs.shots.push({ m: w, f, t: 1.5 + i * 0.12, x, y, z });
      }
  }
  bs.rings = bs.rings.filter((r) => {
    r.r += dt * (8 + bs.calm * 1.6);
    r.m.scale.set(r.r, 6, r.r);
    const h = P.pos.y - (water ? -0.55 : c[1]);
    if (Math.abs(d - r.r) < 0.75 && h < 1 && h > -1.1) knock(c[0], c[2]);
    if (r.r > R + 5) {
      scene.remove(r.m);
      return false;
    }
    return true;
  });
  bs.shots = bs.shots.filter((s) => {
    s.t -= dt;
    s.f.position.y = Math.max(0, s.t * 20) / 2.4;
    if (s.t <= 0) {
      if (hyp(P.pos.x - s.x, P.pos.z - s.z) < 2.7 && P.pos.y - s.y < 2.5) knock(s.x, s.z, 13);
      puff(V3(s.x, s.y + 0.4, s.z), 16, ['#ff7a2a', '#ffd84d', '#5a4038'], { s: 5, vy: 4 });
      scene.remove(s.m);
      return false;
    }
    return true;
  });
  for (const w of bs.winds) {
    const a = t * (0.55 + bs.calm * 0.14) + w.o,
      r = R * (0.55 + Math.sin(t * 0.8 + w.o) * 0.3),
      x = c[0] + Math.cos(a) * r,
      z = c[2] + Math.sin(a) * r;
    w.m.position.set(x, height(x, z), z);
    w.m.rotation.y = -t * 9;
    if (hyp(x - P.pos.x, z - P.pos.z) < 1.7 && P.pos.y - w.m.position.y < 3) knock(x, z);
  }
}

// ---- つり ----
let rod, line, bob;
function buildRod() {
  rod = mesh(cyl(0.012, 0.03, 2.2, 6).translate(0, 1.1, 0), '#a8754f', [0, -0.25, 0.06], [1.15, 0, 0]);
  rod.visible = false;
  hero.arms[1].add(rod);
  bob = new T.Mesh(merge([part(sph(0.13, 12, 8), { c: '#ffffff', t: '#ff4f5a', k: 1.2 })]), M_('#ffffff', { v: 1 }));
  bob.visible = false;
  line = new T.Line(
    new T.BufferGeometry().setFromPoints([V3(), V3()]),
    new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }),
  );
  line.frustumCulled = false;
  line.visible = false;
  scene.add(bob, line);
}
const waterAhead = () => {
  for (const d of [3.2, 5, 7]) {
    const x = P.pos.x + Math.sin(P.yaw) * d,
      z = P.pos.z + Math.cos(P.yaw) * d;
    if (height(x, z) < (hyp(x + 270, z - 290) < 185 ? -0.35 : -0.9)) return [x, z];
  }
  return null;
};
const fishPlaces = (x, z) =>
  nearIsle(x, z, 320)
    ? ['south']
    : hyp(x, z) < 170
      ? ['lake']
      : z > 60 && Math.abs(x - riverX(z)) < 26 && hyp(x, z) < 500
        ? ['river']
        : hyp(x + 270, z - 290) < 185
          ? ['marsh']
          : ['sea', 'beach'];
const okWhen = (time, wea, sea) =>
  (!time || (U.night.value > 0.5 ? time == 'n' : time == 'd')) &&
  (!wea || (wea == 'r') == wet()) &&
  (!sea || sea.includes(season()));
function castRod() {
  const w = waterAhead();
  if (!w) return;
  const pl = fishPlaces(...w),
    L = Object.entries(FISH).filter(([, f]) => f[1].split(' ').some((p) => pl.includes(p)) && okWhen(f[2], f[3], f[4]));
  let sum = 0;
  const W = L.map(([k, f]) => (sum += [0, 10, 6, 3, 1.4][f[5]] * (S.book[k] ? 1 : 1.7))),
    r = Math.random() * sum,
    k = L[W.findIndex((x) => r < x)][0];
  P.fish = { x: w[0], z: w[1], k, st: 'wait', t: 1.8 + Math.random() * 3.6, p: 0.38, b: 0.3, v: 0, f: 0.5, s: Math.random() * 9 };
  rod.visible = bob.visible = line.visible = true;
  P.vel.set(0, 0, 0);
  $('#fish').hidden = false;
  $('#fish').dataset.st = 'wait';
  $('#hud').classList.add('busy');
  $('#fishb').textContent = 'まつ…';
  Snd.play('splash');
  puff(V3(w[0], 0, w[1]), 8, ['#fff'], { s: 1.5, vy: 2.5, g: 8 });
}
function endFish() {
  P.fish = null;
  rod.visible = bob.visible = line.visible = false;
  $('#fish').hidden = true;
  $('#hud').classList.remove('busy');
}
function fishPress() {
  const f = P.fish;
  if (!f) return;
  if (f.st == 'wait') {
    toast('はやすぎた！ 魚がにげちゃった');
    Snd.play('no');
    endFish();
  } else if (f.st == 'bite') {
    f.st = 'reel';
    $('#fish').dataset.st = 'reel';
    $('#fishb').textContent = 'ひく';
    Snd.play('dbl');
  }
}
function stepFish(dt, t) {
  const f = P.fish;
  if (!f) return;
  const held = K.Space || K.KeyE || P.pull,
    dif = FISH[f.k][5];
  f.t -= dt;
  if (f.st == 'wait' && f.t <= 0) {
    f.st = 'bite';
    f.t = 1.15;
    $('#fish').dataset.st = 'bite';
    $('#fishb').textContent = 'いま！';
    Snd.play('got');
    puff(V3(f.x, 0, f.z), 12, ['#fff', '#bdf3ff'], { s: 2, vy: 3, g: 8 });
  } else if (f.st == 'bite' && f.t <= 0) {
    toast('にげられちゃった……');
    Snd.play('no');
    return endFish();
  }
  if (f.st == 'reel') {
    f.f = 0.5 + Math.sin(t * (0.8 + dif * 0.35) + f.s) * 0.26 + Math.sin(t * (1.7 + dif * 0.6) + f.s * 2) * (0.07 + dif * 0.035);
    f.v += (held ? 2.5 : -2.1) * dt;
    f.v *= 1 - dt * 2.2;
    f.b = clamp(f.b + f.v * dt, 0, 1);
    if (f.b <= 0 || f.b >= 1) f.v = 0;
    const w = 0.17 - dif * 0.016,
      on = Math.abs(f.b - f.f) < w;
    f.p += dt * (on ? 0.3 : -0.13 - dif * 0.02);
    $('#fz').style.cssText = `bottom:${(f.b - w) * 100}%;height:${w * 200}%`;
    $('#ff').style.bottom = f.f * 100 + '%';
    $('#fp').style.height = clamp(f.p) * 100 + '%';
    if (Math.random() < 0.3) puff(V3(f.x, 0, f.z), 1, ['#fff'], { s: 1.5, vy: 2, g: 8 });
    if (f.p <= 0) {
      toast('にげられちゃった……');
      Snd.play('no');
      return endFish();
    }
    if (f.p >= 1) return caught(f.k);
  }
  const dip = f.st == 'bite' ? -0.22 : f.st == 'reel' ? Math.sin(t * 14) * 0.08 - 0.1 : 0;
  bob.position.set(f.x, 0.04 + dip + Math.sin(t * 2.4) * 0.03, f.z);
  const a = V3(0, 2.15, 0);
  rod.updateWorldMatrix(true, false);
  a.applyMatrix4(rod.matrixWorld);
  const p = line.geometry.attributes.position;
  p.setXYZ(0, a.x, a.y, a.z);
  p.setXYZ(1, bob.position.x, bob.position.y, bob.position.z);
  p.needsUpdate = true;
}
function register(k, v) {
  const n = !S.book[k];
  S.book[k] = Math.max(S.book[k] || 0, v);
  if (n) {
    S.pearls += 5;
    for (; S.bookN < BOOKGOAL.length && Object.keys(S.book).length >= BOOKGOAL[S.bookN][0]; S.bookN++)
      giveItem(BOOKGOAL[S.bookN][1]);
  }
  save(1);
  hud();
  return n;
}
function caught(k) {
  const [n, , , , , ra, [a, b]] = FISH[k],
    cm = +(a + (b - a) * Math.pow(Math.random(), 1.4)).toFixed(1),
    best = S.book[k] || 0,
    pay = ra * 3;
  endFish();
  S.pearls += pay;
  const nw = register(k, cm);
  Snd.play('win');
  P.dance = 2.5;
  popup({
    lead: nw ? 'あたらしい魚！ ずかんに のったよ' : cm > best ? 'じこさいこう記録！' : 'つれた！',
    title: n,
    text: `${cm} cm　しんじゅ +${pay + (nw ? 5 : 0)}`,
    btn: 'やったね',
    pic: k,
  });
}

// ---- 見つける生きもの ----
const critM = [];
let critT = 2;
const critGeo = (k) => {
  const [, , , , , f, a, b] = CRIT[k],
    eye = (x, y, z, r = 0.035) => [-1, 1].map((s) => part(sph(r, 8, 6), { c: '#1f1a2b', p: [s * x, y, z] })),
    B = (r, q) => part(sph(r, 14, 10), q);
  return {
    bug: () => [
      B(0.22, { c: a, p: [0, 0.15, 0], s: [1, 0.75, 1.2] }),
      B(0.12, { c: '#2a2430', p: [0, 0.14, 0.24] }),
      ...[0, 1, 2, 3].map((i) => B(0.045, { c: b, p: [(i % 2 ? 1 : -1) * 0.1, 0.3, 0.06 - (i > 1 ? 0.18 : 0)] })),
    ],
    beetle: () => [
      B(0.26, { c: a, p: [0, 0.17, -0.05], s: [0.9, 0.7, 1.3] }),
      B(0.15, { c: b, p: [0, 0.18, 0.28] }),
      part(cone(0.05, 0.4, 8), { c: b, p: [0, 0.36, 0.42], r: [0.7, 0, 0] }),
    ],
    bunny: () => [
      B(0.24, { c: a, p: [0, 0.24, -0.08], s: [0.9, 0.95, 1.2] }),
      B(0.18, { c: a, p: [0, 0.42, 0.18] }),
      ...[-1, 1].map((s) =>
        part(new T.CapsuleGeometry(0.045, 0.2, 3, 8), { c: a, t: b, p: [s * 0.08, 0.66, 0.12], r: [-0.2, 0, -s * 0.15] }),
      ),
      B(0.1, { c: b, p: [0, 0.28, -0.38] }),
      ...eye(0.09, 0.45, 0.34),
    ],
    snail: () => [
      B(0.22, { c: b, p: [0, 0.3, -0.08], s: [0.7, 1, 1] }),
      part(tor(0.12, 0.04), { c: a, p: [0.15, 0.3, -0.08], r: [0, Math.PI / 2, 0] }),
      part(new T.CapsuleGeometry(0.09, 0.45, 4, 8), { c: a, p: [0, 0.09, 0.05], r: [Math.PI / 2, 0, 0] }),
      ...[-1, 1].map((s) => part(cyl(0.015, 0.02, 0.2, 5), { c: a, p: [s * 0.06, 0.25, 0.32] })),
      ...eye(0.06, 0.36, 0.32),
    ],
    frog: () => [
      B(0.22, { c: a, p: [0, 0.17, 0], s: [1.1, 0.8, 1.1] }),
      B(0.15, { c: b, p: [0, 0.12, 0.1] }),
      ...[-1, 1].map((s) => B(0.075, { c: a, p: [s * 0.12, 0.33, 0.1] })),
      ...eye(0.12, 0.35, 0.17),
    ],
    bird: () => [
      B(0.22, { c: a, p: [0, 0.3, 0], s: [0.9, 1.1, 1] }),
      B(0.16, { c: b, p: [0, 0.26, 0.09] }),
      B(0.15, { c: a, p: [0, 0.58, 0.05] }),
      part(cone(0.04, 0.12, 6), { c: '#ffb02e', p: [0, 0.56, 0.24], r: [Math.PI / 2, 0, 0] }),
      ...[-1, 1].map((s) => B(0.16, { c: a, p: [s * 0.21, 0.32, -0.03], s: [0.3, 0.9, 0.8] })),
      ...eye(0.08, 0.61, 0.17),
    ],
    lizard: () => [
      B(0.15, { c: a, p: [0, 0.13, 0], s: [1, 0.75, 1.7] }),
      B(0.12, { c: a, p: [0, 0.18, 0.3] }),
      ...[0, 1, 2, 3].map((i) => B(0.1 - i * 0.02, { c: i % 2 ? b : a, p: [0, 0.1, -0.28 - i * 0.12] })),
      ...[0, 1, 2].map((i) => part(cone(0.04, 0.1, 5), { c: b, p: [0, 0.27, 0.12 - i * 0.13] })),
      ...eye(0.08, 0.23, 0.37),
    ],
    jelly: () => [
      part(new T.SphereGeometry(0.34, 18, 10, 0, TAU, 0, 1.7), { c: b, t: a, k: 1.3, p: [0, 0.9, 0], s: [1, 0.8, 1] }),
      ...[0, 1, 2, 3, 4, 5].map((i) =>
        part(cyl(0.02, 0.03, 0.6, 5), { c: a, k: 1.3, p: [Math.cos(i * 1.05) * 0.18, 0.6, Math.sin(i * 1.05) * 0.18] }),
      ),
    ],
    horse: () => [
      B(0.16, { c: a, t: b, p: [0, 0.75, 0], s: [0.8, 1.5, 0.9] }),
      B(0.13, { c: a, p: [0, 1.05, 0.06] }),
      part(cyl(0.035, 0.05, 0.2, 8), { c: a, p: [0, 1.03, 0.22], r: [Math.PI / 2, 0, 0] }),
      part(tor(0.12, 0.05, 8, 18, 4.5), { c: a, p: [0, 0.42, 0.06], r: [0, Math.PI / 2, 0] }),
      ...eye(0.08, 1.08, 0.13),
    ],
  }[f]();
};
function stepCrit(dt, t) {
  critT -= dt;
  if (critT <= 0) {
    critT = 3;
    if (critM.length < 3 && !P.room && !P.ride) {
      const L = Object.keys(CRIT).filter((k) => {
          const c = CRIT[k];
          return c[1].split(' ').includes(P.biome) && okWhen(c[2], c[3], c[4]) && !critM.some((m) => m.k == k);
        }),
        nw = L.filter((k) => !S.book[k]),
        k = (nw.length && Math.random() < 0.7 ? nw : L)[(Math.random() * (nw.length && Math.random() < 0.7 ? nw : L).length) | 0];
      if (k)
        for (let i = 0; i < 10; i++) {
          const a = Math.random() * TAU,
            d = 14 + Math.random() * 14,
            x = P.pos.x + Math.cos(a) * d,
            z = P.pos.z + Math.sin(a) * d;
          if (biomeAt(x, z) != P.biome || (height(x, z) < 0.3 && P.biome != 'city')) continue;
          const m = new T.Mesh(merge(critGeo(k)), M_('#ffffff', { v: 1 }));
          m.castShadow = true;
          m.scale.setScalar(1.45);
          place(m, x, height(x, z), z, a);
          critM.push({ k, m, a, t: 0 });
          break;
        }
    }
  }
  for (let i = critM.length - 1; i >= 0; i--) {
    const c = critM[i],
      p = c.m.position,
      d = hyp(p.x - P.pos.x, p.z - P.pos.z);
    c.t -= dt;
    if (c.t <= 0) {
      c.t = 1 + Math.random() * 3;
      c.go = Math.random() < 0.6;
      c.a += (Math.random() - 0.5) * 2.4;
    }
    const run = d < 5 && hyp(P.vel.x, P.vel.z) > 9;
    if (run) {
      c.a = Math.atan2(p.x - P.pos.x, p.z - P.pos.z);
      c.go = true;
      c.t = 0.8;
    }
    const sp = c.go ? (run ? 6 : 0.9) : 0,
      x = p.x + Math.sin(c.a) * sp * dt,
      z = p.z + Math.cos(c.a) * sp * dt;
    if (height(x, z) > 0.2 || P.biome == 'city') {
      p.x = x;
      p.z = z;
    }
    p.y = height(p.x, p.z) + (c.go ? Math.abs(Math.sin(t * 8)) * 0.12 : 0);
    c.m.rotation.y = c.a;
    if (d > 48 || P.room) {
      scene.remove(c.m);
      c.m.geometry.dispose();
      critM.splice(i, 1);
    }
  }
}

// ---- 天気と季節 ----
const WX = ['はれ', 'くもり', 'あめ'];
const rainAt = (n) => {
  const v = rng(n * 131 + 7)();
  return v < 0.56 ? 0 : v < 0.72 ? 1 : 2;
};
const weather = () => G.wx ?? rainAt(Math.floor(U.time.value / 170) + new Date().getDate() * 40),
  wet = () => weather() == 2;
function buildRain() {
  AMB.rain = ['#dcecff', '#ffffff', 0.5, [1.2, -19, 0.6], 0.62, 0, 0.05, 0.9, 0, 1];
  AMB.leaf = ['#ff8a3c', '#ffc84d', 0.95, [1.1, -1, 0.4], 0.2, 0, 1.4, 0.35, 1];
  AMB.jungle = ['#d6ff8a', '#fff3b0', 0.7, [0.3, 0.1, 0.2], 0.1, 0.6, 1, 0.35, 0];
  AMB.volcano = ['#ff7a2a', '#ffd84d', 1, [0.3, 1.6, 0.2], 0.1, 0.5, 1.2, 0.6, 0];
  AMB.icev = AMB.snow;
  AMB.city = ['#c9fff4', '#ffd6f0', 0.8, [0.1, 0.5, 0.1], 0.13, 0.5, 0.6, 0.45, 0];
  AMB.none = ['#fff', '#fff', 0, [0, 0, 0], 0.01, 0, 0, 0, 0];
}
function ambKind() {
  const b = P.biome == 'home' ? 'meadow' : P.biome,
    s = season(),
    n = U.night.value > 0.6;
  if (P.room) return 'none';
  if (b == 'city' && cam.position.y < 0) return 'city';
  if (cam.position.y < 0) return 'under';
  const warm = b == 'volcano' || b == 'desert' || b == 'jungle';
  if (wet() && b != 'volcano') return (s == 3 && !warm) || b == 'snow' || b == 'icev' ? 'snow' : 'rain';
  if (s == 3 && ['meadow', 'forest', 'lake', 'beach', 'marsh'].includes(b) && weather() == 1) return 'snow';
  if (n && s != 3 && ['meadow', 'forest', 'lake'].includes(b)) return 'night';
  if (b == 'meadow' || b == 'forest') return s == 2 ? 'leaf' : s == 0 ? (b == 'meadow' ? 'meadow' : 'forest') : 'beach';
  return b == 'sea' ? 'beach' : b;
}
const ROOMBG = C('#8fc7c4'),
  GREY = C('#8d9db0'),
  GREYN = C('#1d2740'),
  _c = new T.Color();
function stepWeather(dt, snap) {
  const k = snap ? 1 : 1 - Math.exp(-dt * 0.5),
    w = weather(),
    s = season(),
    v = U.season.value;
  U.cloud.value = lerp(U.cloud.value, w == 2 ? 1 : w == 1 ? 0.6 : 0, k);
  const c = P.room ? 0 : U.cloud.value;
  v.x = lerp(v.x, s == 1 ? 1 : 0, k * 2 > 1 ? 1 : k * 2);
  v.y = lerp(v.y, s == 2 ? 1 : 0, k * 2 > 1 ? 1 : k * 2);
  v.z = lerp(v.z, s == 3 ? 1 : 0, k * 2 > 1 ? 1 : k * 2);
  if (cam.position.y > 0) {
    _c.copy(GREY).lerp(GREYN, U.night.value);
    U.hor.value.lerp(_c, c * 0.62);
    U.zen.value.lerp(_c, c * 0.58);
    scene.fog.color.copy(U.hor.value);
    sun.intensity *= 1 - c * 0.5;
    hemi.intensity *= 1 - c * 0.08;
    const f = scene.fog.density + c * 0.0009;
    scene.fog.density = U.fogD.value = f;
  } else if (P.biome == 'city') {
    scene.fog.density = U.fogD.value = 0.0125;
    scene.fog.color.lerp(_c.set('#2a9fb0'), 0.45);
    hemi.intensity += 0.5;
  }
  if (P.room) {
    scene.background = ROOMBG;
    sky.visible = false;
    scene.fog.color.copy(ROOMBG);
    scene.fog.density = U.fogD.value = 0.02;
    hemi.intensity = 2.6;
    sun.intensity = 0.8;
  }
  water.visible = !P.room;
  if (Snd.x && Snd.sea && wet() && !P.room && P.pos.y > -2) Snd.sea.gain.setTargetAtTime(0.3, Snd.x.currentTime, 0.8);
}

// ---- ついてくる赤ちゃん ----
let pet, petG;
const PV = { y: 0, vy: 0 };
function drawPet() {
  if (!S.pet) {
    if (petG) petG.visible = false;
    return;
  }
  if (!pet) {
    pet = new Axolotl();
    petG = new T.Group();
    petG.scale.setScalar(0.5);
    petG.add(pet.g);
    scene.add(petG);
    petG.position.copy(P.pos);
  }
  const e = S.petEq[S.pet] || {};
  for (const s of ['head', 'face', 'back']) if ((pet.eq[s] || null) != (e[s] || null)) pet.equip(s, e[s] || null);
  if (pet.eq.skin != BABY[S.pet][1]) pet.equip('skin', BABY[S.pet][1]);
  petG.visible = true;
}
function petSnap() {
  if (petG) petG.position.set(P.pos.x - Math.sin(P.yaw) * 1.3, P.pos.y, P.pos.z - Math.cos(P.yaw) * 1.3);
}
function stepPet(dt, t) {
  for (const k in BABY) {
    const b = BABY[k],
      d = b.p.distanceTo(P.pos);
    b.m.visible = !S.pets[k] && d < 130 && b.p.y < 200;
    if (b.m.visible) {
      b.m.position.y = b.p.y + Math.abs(Math.sin(t * 3 + b.p.x)) * 0.14;
      if (d < 14) b.m.rotation.y = Math.atan2(P.pos.x - b.p.x, P.pos.z - b.p.z);
    }
  }
  if (!S.pet || !pet) return;
  const p = petG.position,
    sh = panel == 'pets' || shoot,
    side = Cam.yaw + Math.PI / 2,
    tx = sh
      ? P.pos.x + Math.sin(Cam.yaw + 1.15) * 1.25
      : P.ride
        ? P.pos.x - Math.sin(P.yaw) * 0.9
        : P.pos.x - Math.sin(P.yaw - 0.5) * 1.7,
    tz = sh
      ? P.pos.z + Math.cos(Cam.yaw + 1.15) * 1.25
      : P.ride
        ? P.pos.z - Math.cos(P.yaw) * 0.9
        : P.pos.z - Math.cos(P.yaw - 0.5) * 1.7,
    dx = tx - p.x,
    dz = tz - p.z,
    d = hyp(dx, dz),
    sp = P.ride ? 60 : clamp(d * 3.2, 0, 21);
  if (d > 26 || Math.abs(p.y - P.pos.y) > 26) {
    petSnap();
    puff(p, 8, ['#fff', '#ffc7de']);
  } else if (d > 0.35) {
    p.x += (dx / d) * Math.min(d, sp * dt);
    p.z += (dz / d) * Math.min(d, sp * dt);
    const w = Math.atan2(dx, dz);
    petG.rotation.y += (((w - petG.rotation.y + Math.PI * 5) % TAU) - Math.PI) * Math.min(1, dt * 9);
  } else if (sh) petG.rotation.y = Cam.yaw;
  const g = ground(p.x, p.z, p.y + 0.6),
    sw = g < -0.6 && p.y < 0.1,
    fly = P.glide || (P.air > 0.35 && P.pos.y > g + 1.5) || P.ride;
  let ty = sw ? Math.max(g + 0.2, P.swim ? P.pos.y + 0.15 : -0.3) : fly ? P.pos.y + 0.4 : null;
  if (ty !== null) {
    p.y = lerp(p.y, ty, 1 - Math.exp(-dt * 6));
    PV.vy = 0;
  } else {
    PV.vy -= 25 * dt;
    p.y += PV.vy * dt;
    if (p.y <= g || p.y - g < 0.25) {
      p.y = g;
      PV.vy = d > 2.4 && Math.random() < dt * 3 ? 6 : 0;
      if (PV.vy) p.y += 0.3;
    }
  }
  pet.animate(dt, {
    speed: d > 0.4 && !P.ride ? sp / 9 : 0,
    swim: sw,
    air: p.y > g + 0.4 && !sw,
    glide: !!P.glide,
    dance: P.dance > 0 && !P.pose,
    vy: PV.vy,
  });
}
function meetBaby(k) {
  const b = BABY[k];
  say(
    '赤ちゃんウーパー',
    ['ぴゅい……？', `（まいごの赤ちゃんウーパー「${b[0]}」を見つけた！ いっしょに行きたそうに こちらを見ている）`],
    [
      [
        'いっしょに行こう！',
        () => {
          S.pets[k] = 1;
          S.pet = k;
          S.petEq[k] ??= {};
          drawPet();
          petG.position.copy(b.p);
          puff(b.p, 40, ['#ff9cc0', '#ffe27a', '#fff'], { s: 4, vy: 4 });
          Snd.play('win');
          P.dance = 2.5;
          toast(b[0] + 'が なかまになった！ 「なかま」できせかえできるよ');
          if (Object.keys(S.pets).length == Object.keys(BABY).length) {
            S.pearls += 200;
            toast('赤ちゃんが ぜんいんそろった！ しんじゅ +200');
          }
          hud();
          save(1);
        },
      ],
      ['またあとで', 0],
    ],
  );
}

// ---- タイムアタック ----
let ta = null;
const taM = [];
function startTA(k) {
  endTA();
  ta = { k, i: 0, t: 0, pts: TAS[k][4]() };
  ta.pts.forEach((p, i) => {
    const m = mesh(tor(2.4, 0.17, 10, 36), M_('#6fe0ff', { e: 0.8 }), p),
      n = ta.pts[i + 1] || ta.pts[i - 1];
    m.rotation.y = Math.atan2(n[0] - p[0], n[2] - p[2]);
    scene.add(m);
    taM.push(m);
  });
  const p = ta.pts[0];
  Cam.zoom = Math.atan2(P.pos.x - p[0], P.pos.z - p[2]) || 0.001;
  toast('スタート！ 水色の輪を くぐろう');
  Snd.play('got');
}
function endTA() {
  for (const m of taM.splice(0)) scene.remove(m);
  ta = null;
}
function stepTA(dt, t) {
  if (!ta) return;
  if (!talk.on && !panel) ta.t += dt;
  const lim = TAS[ta.k][3] * 1.8;
  taM.forEach((m, i) => {
    m.visible = i >= ta.i && i < ta.i + 3;
    m.scale.setScalar(i == ta.i ? 1 + Math.sin(t * 6) * 0.05 : 0.8);
  });
  const p = ta.pts[ta.i];
  if (hyp(p[0] - P.pos.x, p[1] - P.pos.y - 0.5, p[2] - P.pos.z) < 3.4) {
    puff(V3(...p), 20, ['#6fe0ff', '#fff'], { s: 5, r: 1.6 });
    Snd.play('pearl');
    if (++ta.i >= ta.pts.length) return goalTA();
  }
  if (ta.t > lim) {
    toast('時間ぎれ！ 旗のところから また挑戦できるよ');
    Snd.play('no');
    endTA();
  }
}
function goalTA() {
  const { k, t } = ta,
    [n, g, s, b] = TAS[k],
    old = S.best[k],
    sec = +t.toFixed(2),
    rank = (x) => (x == null ? 0 : x <= g ? 3 : x <= s ? 2 : x <= b ? 1 : 0),
    r = rank(sec),
    up = Math.max(0, r - rank(old));
  endTA();
  if (old == null || sec < old) S.best[k] = sec;
  S.pearls += up * 25;
  Snd.play('win');
  P.dance = 3;
  popup({
    lead: old == null || sec < old ? 'じこベスト こうしん！' : 'ゴール！',
    title: sec.toFixed(2) + ' 秒',
    text: n + '　' + ['きろくなし', '銅メダル', '銀メダル', '金メダル'][r] + (up ? '　しんじゅ +' + up * 25 : ''),
    key: r < 3 ? `つぎのメダルまで ${(sec - [b, s, g][r]).toFixed(2)} 秒` : '',
    btn: 'やったね',
    done: () => {
      if (r == 3) giveItem('goggle');
      if (Object.keys(TAS).every((q) => rank(S.best[q]) == 3)) giveItem('medal');
      hud();
    },
  });
  save(1);
}

// ---- 写真 ----
// 腕をのばして、大きな頭のかげから手を出す
const reach = (h, i, a) => {
  const m = h.arms[i];
  m.position.z = 0.3;
  m.scale.y = 1.55;
  m.rotation.set(0, 0, (i ? 1 : -1) * a);
};
let arcs; // わらった目
const poseReset = () => {
  for (const m of hero.arms) (m.position.z = 0.05), (m.scale.y = 1);
  for (const e of hero.eyes) e.visible = true;
  for (const a of arcs || []) a.visible = false;
  hero.mouth.scale.set(1, 1, 1);
};
const POSES = {
  none: ['ふつう', null],
  bye: [
    'やっほー',
    (h, t) => {
      reach(h, 1, 2.05 + Math.sin(t * 9) * 0.3);
      h.head.rotation.z = -0.14;
    },
  ],
  cheer: [
    'ばんざい',
    (h, t) => {
      for (const i of [0, 1]) reach(h, i, 2.2 + Math.sin(t * 6) * 0.12);
      h.tilt.position.y = 0.47 + Math.abs(Math.sin(t * 6)) * 0.05;
    },
  ],
  sit: [
    'おすわり',
    (h) => {
      h.tilt.position.y = 0.3;
      h.legs.forEach((l) => (l.rotation.x = -1.35));
      h.arms.forEach((a, i) => a.rotation.set(-0.5, 0, (i ? 1 : -1) * 0.25));
    },
  ],
  sleep: [
    'ごろん',
    (h, t) => {
      h.tilt.rotation.set(0, 0, 1.35);
      h.tilt.position.y = 0.34 + Math.sin(t * 1.6) * 0.012;
      h.head.rotation.z = -0.2;
    },
  ],
  jump: [
    'ジャンプ',
    (h) => {
      h.tilt.position.y = 1.15;
      for (const i of [0, 1]) reach(h, i, 1.9);
      h.legs.forEach((l, i) => (l.rotation.x = i ? 0.9 : -0.9));
    },
  ],
  hero: [
    'きめポーズ',
    (h) => {
      h.arms[0].rotation.set(0, 0, -0.9);
      reach(h, 1, 2.3);
      h.tilt.rotation.y = 0.35;
      h.head.rotation.y = -0.3;
    },
  ],
  dance: ['おどる', null],
};
const FACES = { none: 'ふつう', smile: 'にっこり', wink: 'ウインク', wow: 'びっくり', sleepy: 'ねむい' };
let shoot = null;
function openPhoto() {
  if (talk.on || !G.playing || P.ride || P.fish || bs) return;
  if (panel) closePanel();
  shoot = { p: 'none', f: 'none' };
  $('#hud').hidden = true;
  $('#photo').hidden = false;
  Cam.zoom = P.yaw + 0.3 || 0.001;
  drawPhoto();
  Snd.play('ui');
}
function closePhoto() {
  shoot = null;
  P.pose = null;
  hero.pose = null;
  poseReset();
  Cam.dist = Math.max(Cam.dist, 6);
  P.dance = 0;
  $('#photo').hidden = true;
  $('#hud').hidden = false;
  canvas.focus({ preventScroll: true });
}
function drawPhoto() {
  const row = (o, k) =>
    Object.entries(o)
      .map(([a, n]) => `<button data-${k}="${a}" aria-pressed="${shoot[k] == a}">${Array.isArray(n) ? n[0] : n}</button>`)
      .join('');
  $('#poses').innerHTML = row(POSES, 'p');
  $('#faces').innerHTML = row(FACES, 'f');
  for (const b of $('#photo').querySelectorAll('[data-p],[data-f]'))
    b.onclick = () => {
      if (b.dataset.p) shoot.p = b.dataset.p;
      else shoot.f = b.dataset.f;
      hero.sqv = 2;
      Snd.play('ui');
      drawPhoto();
    };
}
function stepPhoto(t) {
  if (!shoot) return;
  P.pose = shoot.p;
  P.dance = shoot.p == 'dance' ? 1 : 0;
  const f = POSES[shoot.p][1];
  hero.pose = () => {
    poseReset();
    f?.(hero, t);
    const E = hero.eyes,
      F = shoot.f;
    arcs ??= E.map((e) => {
      const a = mesh(tor(0.085, 0.02, 8, 20, Math.PI), M_('#2a1a2b', { r: 0.3 }), [0, 0, 0.035]),
        g = new T.Group();
      g.position.copy(e.position);
      g.position.y -= 0.03;
      g.rotation.copy(e.rotation);
      g.add(a);
      e.parent.add(g);
      return g;
    });
    if (F != 'none') for (const e of E) e.scale.y = F == 'wow' ? 1.3 : F == 'sleepy' ? 0.42 : 1;
    E.forEach((e, i) => {
      arcs[i].visible = F == 'smile' || (F == 'wink' && i == 1);
      e.visible = !arcs[i].visible;
    });
    hero.mouth.scale.set(F == 'wow' ? 0.6 : 1, F == 'smile' ? 1.25 : 1, 1);
  };
}
const Album = {
  list: [],
  db: null,
  async open() {
    try {
      this.db = await new Promise((ok, no) => {
        const r = indexedDB.open('upa-album', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' });
        r.onsuccess = () => ok(r.result);
        r.onerror = no;
      });
      this.list = await new Promise((ok, no) => {
        const r = this.db.transaction('p').objectStore('p').getAll();
        r.onsuccess = () => ok(r.result);
        r.onerror = no;
      });
    } catch (e) {
      this.db = null;
    }
  },
  put(o) {
    this.list.push(o);
    try {
      const s = this.db?.transaction('p', 'readwrite').objectStore('p');
      s?.put(o);
      while (this.list.length > 40) s?.delete(this.list.shift().id);
    } catch (e) {}
  },
  del(id) {
    this.list = this.list.filter((o) => o.id != id);
    try {
      this.db?.transaction('p', 'readwrite').objectStore('p').delete(id);
    } catch (e) {}
  },
  url: (o) => (o.url ??= URL.createObjectURL(new Blob([o.buf], { type: 'image/jpeg' }))),
};
function snap() {
  post.render(scene, cam, ql.bloom);
  const w = Math.min(1600, canvas.width),
    h = Math.round((w * canvas.height) / canvas.width),
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(canvas, 0, 0, w, h);
  const f = $('#flash');
  f.classList.remove('go');
  void f.offsetWidth;
  f.classList.add('go');
  Snd.note(1800, 0, 0.05, 0.1, 'square');
  Snd.note(900, (Snd.x?.currentTime || 0) + 0.07, 0.06, 0.08, 'square');
  c.toBlob(
    async (b) => {
      if (!b) return;
      Album.put({ id: Date.now(), buf: await b.arrayBuffer() });
      toast('アルバムに とっておいたよ（' + Album.list.length + 'まい）');
    },
    'image/jpeg',
    0.88,
  );
}
async function savePhoto(o) {
  const name = 'upa-' + o.id + '.jpg',
    blob = new Blob([o.buf], { type: 'image/jpeg' });
  try {
    const d = await Promise.race([window.claude?.use?.('downloads'), new Promise((r) => setTimeout(r, 1500))]);
    if (d) return void (await d.save({ filename: name, data: blob }));
    if (window.claude) return toast('ここでは保存できませんでした');
    const file = new File([blob], name, { type: 'image/jpeg' });
    if (IOS && navigator.canShare?.({ files: [file] })) return void (await navigator.share({ files: [file] }));
    const a = document.createElement('a');
    a.href = Album.url(o);
    a.download = name;
    a.click();
  } catch (e) {
    if (e?.name != 'AbortError' && e?.code != 'declined') toast('保存できませんでした');
  }
}

// ---- パネル ----
const petSlots = { head: 'あたま', face: 'かお', back: 'せなか' };
let pslot = 'head',
  view = null;
const hint = (d) =>
  [
    d[2] == 'd' ? '昼' : d[2] == 'n' ? '夜' : '',
    d[3] == 'r' ? '雨' : d[3] == 's' ? '晴れ' : '',
    d[4] && [...d[4]].map((i) => SEASONS[i]).join('・'),
  ]
    .filter(Boolean)
    .join('・') || 'いつでも';
const MORE = {
  pets(b) {
    const n = Object.keys(S.pets).length;
    b.innerHTML = `<h2>赤ちゃんウーパー <small>${n} / ${Object.keys(BABY).length}</small></h2><div class="grid">${n ? `<button class="it" data-b="" aria-pressed="${!S.pet}"><canvas width="8" height="8"></canvas>おるすばん</button>` : ''}${Object.entries(
      BABY,
    )
      .map(
        ([k, v]) =>
          `<button class="it" data-b="${k}" ${S.pets[k] ? '' : 'disabled'} aria-pressed="${S.pet == k}"><canvas data-t="${v[1]}" width="160" height="160"></canvas>${S.pets[k] ? v[0] : '？？？'}${S.pets[k] ? '' : `<small>${v[2]}</small>`}</button>`,
      )
      .join('')}</div>${
      S.pet
        ? `<h2>${BABY[S.pet][0]}の きせかえ</h2><div class="slots">${Object.entries(petSlots)
            .map(([k, v]) => `<button data-s="${k}" aria-pressed="${k == pslot}">${v}</button>`)
            .join(
              '',
            )}</div><div class="grid"><button class="it" data-i="" aria-pressed="${!S.petEq[S.pet]?.[pslot]}"><canvas width="8" height="8"></canvas>なし</button>${Object.entries(
            ITEMS,
          )
            .filter(([k, i]) => i.s == pslot && S.items[k])
            .map(
              ([k, i]) =>
                `<button class="it" data-i="${k}" aria-pressed="${S.petEq[S.pet]?.[pslot] == k}"><canvas data-t="${k}" width="160" height="160"></canvas>${i.n}</button>`,
            )
            .join('')}</div>`
        : ''
    }`;
    for (const e of b.querySelectorAll('[data-b]'))
      e.onclick = () => {
        S.pet = e.dataset.b || null;
        S.petEq[S.pet] ??= {};
        if (!S.pet) delete S.petEq.null;
        drawPet();
        Snd.play('pearl');
        redraw();
      };
    for (const e of b.querySelectorAll('[data-s]'))
      e.onclick = () => {
        pslot = e.dataset.s;
        redraw();
      };
    for (const e of b.querySelectorAll('[data-i]'))
      e.onclick = () => {
        (S.petEq[S.pet] ??= {})[pslot] = e.dataset.i || null;
        drawPet();
        pet.sqv = 3;
        Snd.play('ui');
        redraw();
      };
    thumbQ = [...b.querySelectorAll('[data-t]')];
  },
  book(b) {
    const N = Object.keys(S.book).length,
      all = Object.keys(FISH).length + Object.keys(CRIT).length,
      nx = BOOKGOAL[S.bookN],
      card = (k, d, i) => {
        const o = S.book[k];
        return `<div class="it bk ${o ? '' : 'no'}"><canvas data-x="${k}" width="160" height="160"></canvas><b>${o ? d[0] : '？？？'}</b><small>${o && i ? o + ' cm' : o ? hint(d) : d[d.length - 1] + '<br>（' + hint(d) + '）'}</small></div>`;
      };
    b.innerHTML = `<h2>生きものずかん <small>${N} / ${all}</small></h2>${nx ? `<div class="q"><b>${nx[0]}しゅるいで「${ITEMS[nx[1]].n}」</b><div class="m"><i style="width:${(N / nx[0]) * 100}%"></i></div></div>` : '<p>ずかんコンプリート！ おめでとう！</p>'}<p>いまは ${SEASONS[season()]}・${WX[weather()]}・${U.night.value > 0.5 ? '夜' : '昼'}</p><h2>つれる魚</h2>${S.abil.rod ? '' : '<p>湖のケロを手つだうと、つりざおがもらえるよ。</p>'}<div class="grid">${Object.entries(
      FISH,
    )
      .map(([k, d]) => card(k, d, 1))
      .join('')}</div><h2>見つける生きもの</h2><p>走ると にげちゃうので、歩いて近づこう。</p><div class="grid">${Object.entries(
      CRIT,
    )
      .map(([k, d]) => card(k, d, 0))
      .join('')}</div>`;
    thumbQ = [...b.querySelectorAll('[data-x]')];
  },
  album(b) {
    b.innerHTML = `<h2>アルバム <small>${Album.list.length} / 40</small></h2><button class="btn" id="cam">写真をとる</button>${view ? `<img class="big" alt="えらんだ写真" src="${Album.url(view)}"><div class="slots"><button id="psave">端末に保存</button><button id="pdel">この写真をけす</button></div>` : ''}<div class="pics">${
      [...Album.list]
        .reverse()
        .map((o) => `<button data-o="${o.id}" aria-label="写真"><img alt="" src="${Album.url(o)}"></button>`)
        .join('') || '<p>まだ写真がありません。ポーズと表情をえらんで とってみよう。</p>'
    }</div><p>写真は、この端末のブラウザの中に40まいまで残ります。</p>`;
    $('#cam').onclick = openPhoto;
    for (const e of b.querySelectorAll('[data-o]'))
      e.onclick = () => {
        view = Album.list.find((o) => o.id == e.dataset.o);
        redraw();
        b.scrollTop = 0;
      };
    if (view) {
      $('#psave').onclick = () => savePhoto(view);
      let s = 0;
      $('#pdel').onclick = (e) => {
        if (!s++) return void (e.target.textContent = 'もういちど押すと けします');
        Album.del(view.id);
        view = null;
        redraw();
      };
    }
  },
  home(b) {
    const h = S.home,
      cnt = h.items.length;
    b.innerHTML = `<h2>おうちの もようがえ</h2><div class="row"><span>しんじゅ <b>${S.pearls}</b></span><span>おいたもの ${cnt} / 60</span></div><p>やねの色</p><div class="slots">${ROOFS.map(([n, c], i) => `<button data-r="${i}" aria-pressed="${h.roof == i}"><i class="dot" style="background:${c}"></i>${n}</button>`).join('')}</div><h2>かぐと お花</h2><div class="grid">${Object.entries(
      FURN,
    )
      .map(
        ([k, f]) =>
          `<div class="it"><canvas data-u="${k}" width="160" height="160"></canvas><b>${f[0]}</b>${h.own[k] ? `<button class="mini" data-put="${k}">おく（${h.own[k]}）</button>` : ''}<button class="mini buy" data-buy="${k}" ${S.pearls < f[1] ? 'disabled' : ''}><i class="pl"></i>${f[1]} で かう</button></div>`,
      )
      .join(
        '',
      )}</div>${cnt ? `<h2>おいてあるもの</h2>${h.items.map((f, i) => `<div class="q row"><span>${FURN[f.k][0]}（${f.i ? 'へや' : 'にわ'}）</span><button class="mini" data-del="${i}">かたづける</button></div>`).join('')}` : ''}`;
    const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e.dataset)));
    on('[data-r]', (d) => {
      h.roof = +d.r;
      drawHome();
      Snd.play('ui');
      redraw();
    });
    on('[data-buy]', (d) => {
      S.pearls -= FURN[d.buy][1];
      h.own[d.buy] = (h.own[d.buy] || 0) + 1;
      Snd.play('pearl');
      save(1);
      redraw();
    });
    on('[data-put]', (d) => (cnt >= 60 ? toast('もう いっぱいだよ') : startPlace(d.put)));
    on('[data-del]', (d) => {
      const [f] = h.items.splice(+d.del, 1);
      h.own[f.k] = (h.own[f.k] || 0) + 1;
      drawHome();
      Snd.play('ui');
      redraw();
    });
    thumbQ = [...b.querySelectorAll('[data-u]')];
  },
};
const redraw = () => {
  const y = $('#pb').scrollTop;
  drawPanel();
  $('#pb').scrollTop = y;
};
// 図鑑と家具の見本を描く
const thumbX = {};
function moreThumb(c) {
  const x = c.dataset.x,
    u = c.dataset.u,
    k = x || 'u_' + u;
  if (!thumbX[k]) {
    const L = x ? (FISH[x] ? fishGeo(x) : critGeo(x)) : FURN[u][3](),
      g = merge(L),
      m = new T.Mesh(g, propMat);
    g.computeBoundingSphere();
    const { r, s, h, c: q } = thumbs;
    h.g.visible = false;
    s.add(m);
    const b = g.boundingSphere,
      d = b.radius * (FISH[x] ? 4 : 4.5);
    q.position.set(b.center.x + d * (FISH[x] ? 0.98 : 0.5), b.center.y + d * 0.3, b.center.z + d * (FISH[x] ? 0.2 : 0.82));
    q.lookAt(b.center);
    r.render(s, q);
    s.remove(m);
    h.g.visible = true;
    g.dispose();
    const o = (thumbX[k] = document.createElement('canvas'));
    o.width = o.height = 160;
    o.getContext('2d').drawImage(r.domElement, 0, 0, 160, 160);
  }
  c.getContext('2d').drawImage(thumbX[k], 0, 0);
}
function fishGeo(k) {
  const [, , , , , , , a, b, f] = FISH[k],
    S3 = {
      slim: [0.42, 0.62, 1.5],
      round: [0.55, 0.9, 1.15],
      long: [0.3, 0.36, 2.1],
      fancy: [0.5, 0.8, 1.05],
      ball: [0.95, 0.95, 1],
      disc: [0.28, 1.15, 0.95],
      cat: [0.7, 0.62, 1.35],
      squid: [0.45, 0.45, 1.2],
      ray: [1.9, 0.22, 1.1],
    }[f],
    [w, h, l] = S3,
    L = [part(sph(0.5, 20, 14), { c: b, t: a, s: S3 })];
  for (const s of [-1, 1])
    L.push(
      part(sph(0.075, 10, 8), { c: '#fff', p: [s * w * 0.42, h * 0.12, l * 0.32] }),
      part(sph(0.045, 8, 6), { c: '#1f1a2b', p: [s * w * 0.48, h * 0.12, l * 0.35] }),
      part(sph(0.2, 10, 8), { c: a, p: [s * w * 0.5, -h * 0.12, l * 0.05], r: [0, s * 0.5, s * 0.5], s: [0.25, 0.7, 1] }),
    );
  if (f == 'squid')
    for (let i = 0; i < 6; i++)
      L.push(
        part(cyl(0.02, 0.04, 0.5, 5), {
          c: a,
          k: 1.2,
          p: [Math.cos(i) * 0.12, Math.sin(i) * 0.12, -0.8],
          r: [Math.PI / 2, 0, 0],
        }),
      );
  else
    L.push(
      part(cone(0.3 * (f == 'fancy' ? 1.8 : 1), 0.45 * (f == 'fancy' ? 1.6 : 1), 4), {
        c: a,
        t: b,
        p: [0, 0, -l * 0.5 - 0.14],
        r: [Math.PI / 2, 0, 0],
        s: [0.2, 1, h > 0.5 ? 1 : 0.7],
      }),
    );
  if (f != 'ray' && f != 'ball') L.push(part(cone(0.22, 0.32, 4), { c: a, p: [0, h * 0.52, -0.05], s: [0.2, 1, 1.4] }));
  if (f == 'ball')
    for (let i = 0; i < 16; i++) {
      const y = 1 - (i / 15) * 2,
        q = Math.sqrt(1 - y * y),
        t = i * 2.4;
      L.push(
        part(cone(0.025, 0.12, 5), {
          c: '#b8a05a',
          p: [Math.cos(t) * q * 0.5, y * 0.5, Math.sin(t) * q * 0.5],
          r: [Math.sin(t) * q * 1.4, 0, -Math.cos(t) * q * 1.4],
        }),
      );
    }
  if (f == 'cat')
    for (const s of [-1, 1]) L.push(part(cyl(0.01, 0.02, 0.5, 5), { c: a, p: [s * 0.4, -0.05, l * 0.45], r: [0.4, 0, s * 1.1] }));
  for (let i = 0; i < 3; i++)
    L.push(
      part(sph(0.09, 8, 6), {
        c: i % 2 ? a : b,
        k: 1.1,
        p: [w * 0.44, h * 0.1 - i * 0.02, l * 0.12 - i * 0.2],
        s: [0.35, 1.6, 0.8],
      }),
    );
  return L;
}

// ---- 近くのもの ----
function moreNear(c, D) {
  if (P.ride || P.fish || shoot || placing) return;
  if (bs && bs.carry >= bs.need) {
    const p = live[bs.id].pts[0];
    c(hyp(p[0] - P.pos.x, p[2] - P.pos.z) < 11 ? 0 : 9, 'うたって しずめる', sing);
  }
  if (P.room) {
    c(D(HOME.x, roomY, HOME.z + 4.4), 'そとへ出る', () => enterRoom(0));
    c(3.2, 'もようがえ', () => openPanel('home'));
  } else if (homeOpen()) {
    c(D(HDOOR.x, height(HOME.x, HOME.z), HDOOR.z), 'おうちに入る', () => enterRoom(1));
    if (hyp(P.pos.x - HOME.x, P.pos.z - HOME.z) < 19 && P.pos.y < 40) c(3.35, 'もようがえ', () => openPanel('home'));
  }
  if (homeOpen())
    for (const f of S.home.items) {
      if (!f.i != !P.room) continue;
      const d = D(HOME.x + f.x, oy(f.i), HOME.z + f.z);
      if (f.k == 'bed')
        c(d - 0.4, U.night.value > 0.5 ? '朝までねむる' : '夜までねむる', () => {
          S.time = U.night.value > 0.5 ? 0.06 : 0.62;
          Snd.play('bell');
          toast('すやすや……');
        });
      if (f.k == 'teru')
        c(d, '天気をかえる（いま ' + WX[weather()] + '）', () => {
          G.wx = (weather() + 1) % 3;
          Snd.play('ui');
          toast('天気が「' + WX[G.wx] + '」にかわるよ');
        });
    }
  if (G.season) c(D(G.season.x, G.season.y, G.season.z), 'きせつのオルゴール', seasonBox);
  for (const k in TAS)
    if (TAS[k].at && !ta && (k != 'isle' || seaOpen()))
      c(D(TAS[k].at.x, TAS[k].at.y, TAS[k].at.z), 'タイムアタック', () => askTA(k));
  for (const k in BABY)
    if (!S.pets[k] && BABY[k].p) {
      const p = BABY[k].p;
      c(D(p.x, p.y, p.z), '赤ちゃんウーパー？', () => meetBaby(k));
    }
  for (const m of critM)
    if (!S.book[m.k] || D(m.m.position.x, m.m.position.y, m.m.position.z) < 1.8)
      c(D(m.m.position.x, m.m.position.y, m.m.position.z), 'かんさつする', () => {
        const n = register(m.k, 1);
        puff(m.m.position, 14, ['#ffe27a', '#fff'], { s: 2.5 });
        Snd.play(n ? 'win' : 'pearl');
        toast(n ? `「${CRIT[m.k][0]}」を ずかんにのせた！` : CRIT[m.k][0] + 'だ。かわいいね');
        m.m.position.y = -99;
        const i = critM.indexOf(m);
        scene.remove(m.m);
        critM.splice(i, 1);
      });
  if (S.abil.rod && P.ground && !P.room && !bs && waterAhead()) c(3.38, 'つりをする', castRod);
}
function askTA(k) {
  const [n, g, s, b] = TAS[k],
    o = S.best[k];
  say(
    n,
    [`金 ${g}秒・銀 ${s}秒・銅 ${b}秒。${o ? 'じこベストは ' + o.toFixed(2) + '秒！' : 'はじめての挑戦！'}`],
    [
      ['スタート！', () => startTA(k)],
      ['やめておく', 0],
    ],
  );
}
function seasonBox() {
  say(
    'きせつのオルゴール',
    [
      `いまは「${SEASONS[season()]}」。ねじをまわすと、島の季節がかわるみたい。${S.season == null ? '（こよみに合わせています）' : ''}`,
    ],
    [
      ...SEASONS.map((n, i) => [
        n,
        () => {
          S.season = i;
          Snd.play('bell');
          toast(n + 'が やってきた！');
          hud();
          save(1);
        },
      ]).filter((_, i) => i != season()),
      [
        'こよみに合わせる',
        () => {
          S.season = null;
          Snd.play('ui');
          hud();
          save(1);
        },
      ],
    ],
  );
}

// ---- 毎コマ ----
let fire = 0,
  dayQ = 0;
function stepMore(dt, t) {
  if (!G.playing) {
    stepWeather(dt);
    return;
  }
  if (tick % 10 == 3)
    for (const f of farProps)
      f.m.visible =
        hyp(f.x - cam.position.x, f.z - cam.position.z) < f.far * Math.max(0.7, ql.far) && !(f.m === plotM && !homeOpen());
  roomM.visible = !!P.room;
  // 手前の壁は、窓ごと消して中を見せる
  if (P.room)
    for (const m of walls) {
      const w = m.userData;
      m.visible = (cam.position.x - HOME.x - w.x) * w.nx + (cam.position.z - HOME.z - w.z) * w.nz > 0;
    }
  if (houseM) houseM.visible = !P.room;
  if (medley) {
    medley.rotation.y = t * 0.3;
    medley.position.y = height(CITY.x, CITY.z) + 5.4 + Math.sin(t) * 0.25;
  }
  stepWeather(dt);
  stepFish(dt, t);
  stepCrit(dt, t);
  stepPet(dt, t);
  stepTA(dt, t);
  stepPhoto(t);
  stepPlace();
  if (bs && !(live[bs.id] && st(bs.id) == 1)) endBoss();
  if (fire > 0) {
    fire -= dt;
    if (Math.random() < dt * 2.6) {
      const a = Math.random() * TAU,
        p = V3(VILLAGE.x + Math.cos(a) * 45, 40 + Math.random() * 22, VILLAGE.z - 30 + Math.sin(a) * 45),
        h = [
          ['#ff6d8f', '#ffd3df'],
          ['#ffd84d', '#fff6c9'],
          ['#6fd6ff', '#e6faff'],
          ['#a98aff', '#efe6ff'],
          ['#6fe08a', '#e0ffe8'],
        ][(Math.random() * 5) | 0];
      puff(p, 46, h, { s: 15, vy: 4, g: 3, l: 1.9, sz: 0.9, r: 0.5 });
      Snd.note(90, 0, 0.5, 0.16, 'triangle', 40);
      Snd.note(1400 + Math.random() * 600, (Snd.x?.currentTime || 0) + 0.15, 0.4, 0.03);
    }
  }
}
function applyMore() {
  endFish();
  endBoss();
  endTA();
  endPlace(0);
  if (shoot) closePhoto();
  P.ride = null;
  P.room = 0;
  turtle.visible = false;
  drawHome();
  drawPet();
  petSnap();
  if (petG) petG.visible = !!S.pet && G.playing;
  stepWeather(0, 1);
}
function onReward(id) {
  if (id == 'home') {
    S.way[11] = 1;
    drawHome();
    toast('おうちが できた！ ちずの「おうち」へ行ってみよう');
  }
  if (id == 'matsuri') {
    fire = 75;
    S.time = 0.68;
    G.wx = 0;
  }
}
