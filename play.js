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
  homes: [0, 4, 2].map((roof, n) => ({
    roof,
    ...(n == 2 ? { tt: 1 } : {}), // オジジの おうち
    name: '',
    own: {},
    items: [],
    wall: 'w0',
    floor: 'g0',
    win: 0,
    lv: 0,
    lvm: 0,
    out: freshOut(),
    rm: {}, // ふやした部屋
  })),
  hs: {}, // 買った家の形・かざり・さく
  deco: {}, // 買った壁紙と床
  fc: 0, // つった回数
  fn: 0, // さいごにヌシをつってからの回数
  mk: { n: 0, w: {}, f: {} }, // クラフト屋さんで作ったもの
  season: null,
  daily: '',
  bookN: 0,
  fav: [], // 見た目のお気に入り
  ...freshMake(),
  ...freshTown(),
  mini: {},
  sg: { n: 0, best: 0, sum: 0 }, // すごろくの記録
  ...freshNew(),
  ...freshPx(),
  ...freshToki(),
  ...freshNk(),
  ...freshKs(),
  ...freshLu(),
  ...freshYu(),
  ...freshOro(),
  ...freshDen(),
  ...freshAw(),
  ...freshMoc(),
  ...freshPer(),
  ...freshGc(),
});
function cleanMore(o, f, num, obj) {
  const has = (a, k) => Object.prototype.hasOwnProperty.call(a, k);
  {
    const mk = f.mk;
    Object.assign(f, freshMore());
    f.mk = mk;
  }
  for (const k of [...Object.keys(FISH), ...Object.keys(CRIT), ...Object.keys(MYTH)])
    if (has(obj(o.book), k)) f.book[k] = num(o.book[k], 0.1, 9999, 1);
  for (const k in TAS) if (has(obj(o.best), k)) f.best[k] = num(o.best[k], 1, 999, 999);
  for (const k in BABY) if (has(obj(o.pets), k) && o.pets[k]) f.pets[k] = 1;
  if (typeof o.pet == 'string' && f.pets[o.pet] === 1) f.pet = o.pet;
  for (const k in f.pets) {
    const e = obj(obj(o.petEq)[k]);
    f.petEq[k] = {};
    for (const s of ['head', 'face', 'back'])
      if (typeof e[s] == 'string' && has(f.items, e[s]) && slotOf(f, e[s]) == s) f.petEq[k][s] = e[s];
    if (typeof e.skin == 'string' && has(SKINS, e.skin)) f.petEq[k].skin = e.skin;
  }
  // 前の版のセーブは家が1けん: 買った家具は、2けん目でも同じ数だけ置けるようにする
  const old = !Array.isArray(o.homes),
    kinds = [
      ...Object.keys(FURN).filter((k) => !FURN[k].mine),
      ...Object.keys(f.mk.f).filter((k) => !/^(wallp|floorp)$/.test(f.mk.f[k].t)),
    ];
  for (const k of [...Object.keys(WALLS), ...Object.keys(FLOORS)]) if (obj(o.deco)[k]) f.deco[k] = 1;
  const okDeco = (k, T_, t) =>
    typeof k == 'string' &&
    ((has(T_, k) && (f.deco[k] === 1 || (/0$/.test(k) && k.length == 2))) || (has(f.mk.f, k) && f.mk.f[k].t == t));
  for (const [L, c] of [
    [HSHAPE, 's'],
    [HFENCE, 'f'],
  ])
    L.forEach((_, i) => obj(o.hs)[c + i] && (f.hs[c + i] = 1));
  for (const k in HEX) if (obj(o.hs)['x' + k]) f.hs['x' + k] = 1;
  f.fc = Math.round(num(o.fc, 0, 1e6, 0));
  f.fn = Math.round(num(o.fn, 0, 1e6, 0));
  f.homes.forEach((t, n) => {
    const h = obj(old ? (n ? {} : o.home) : o.homes[n]);
    t.roof = Math.round(num(h.roof, 0, ROOFS.length - 1, t.roof));
    t.name = cleanName(h.name, HNAME);
    cleanHouse(t, h, num, obj);
    cleanRooms(t, h, obj, okDeco, num);
    if (okDeco(h.wall, WALLS, 'wallp')) t.wall = h.wall;
    if (okDeco(h.floor, FLOORS, 'floorp')) t.floor = h.floor;
    t.win = Math.round(num(h.win, 0, WINS.length - 1, 0));
    for (const k of kinds) if (has(obj(h.own), k)) t.own[k] = Math.round(num(h.own[k], 0, 99, 0));
    if (Array.isArray(h.items))
      t.items = h.items
        .filter((i) => i && typeof i.k == 'string' && kinds.includes(i.k))
        .slice(0, HCAP(t))
        .map((i) => ({
          k: i.k,
          // まえの版で 2かいの ひだりは べつの部屋だった: 1つの部屋に もどす
          x: num(i.x, -20, 20, 0) + (obj(h.rm)[7] ? (i.i == 2 ? 0.5 : i.i == 7 ? -0.5 : 0) * LV[t.lv][1] : 0),
          z: num(i.z, -20, 20, 5),
          r: num(i.r, -99, 99, 0),
          i:
            i.i == 7 && t.rm[2]
              ? 2
              : hasRoom(t, Math.round(num(i.i, 0, ROOMN, 0)))
                ? Math.round(num(i.i, 0, ROOMN, 0))
                : i.i
                  ? 1
                  : 0,
        }))
        .map((q, j, L, s = h.items.filter((i) => i && typeof i.k == 'string' && kinds.includes(i.k))[j]) => {
          const y = num(s.y, 0, 4, 0),
            w = Math.round(num(s.w, 0, 4, 0)),
            v = Math.round(num(s.v, 0, 9, 0));
          if (y) q.y = y;
          if (w && q.i) q.w = w;
          if (v) q.v = v;
          if (q.k == 'figs' && Array.isArray(s.fg)) q.fg = cleanShelf(s.fg);
          return q;
        });
    t.bs = 1; // しんしつは 小部屋
    if (!h.bs && t.rm[3]) bedOut = Math.max(bedOut, bedFit(t));
    bedWall(t);
    if (t.rm[2]) upOut = Math.max(upOut, upFit(t)); // 2かいの しきり
  }); // 増築と部屋は、どちらかで買ってあれば 2けんとも使える
  const top = Math.max(...f.homes.map((h) => h.lvm));
  for (const h of f.homes) h.lvm = top;
  for (const k of [2, 3, 4, 5, 6]) if (obj(o.hs)['r' + k] || f.homes.some((h) => h.rm[k])) f.hs['r' + k] = 1;
  // オジジの おうちが なかった版から: もっている家具を おなじだけ
  if (!Array.isArray(o.homes) || !o.homes[2])
    for (const k of kinds)
      f.homes[2].own[k] = Math.max(...f.homes.slice(0, 2).map((h) => (h.own[k] || 0) + h.items.filter((i) => i.k == k).length));
  if (old) {
    const [a, b] = f.homes;
    for (const k in a.own) b.own[k] = a.own[k];
    for (const i of a.items) b.own[i.k] = (b.own[i.k] || 0) + 1;
  }
  if ([0, 1, 2, 3].includes(o.season)) f.season = o.season;
  if (typeof o.daily == 'string' && /^[\d-]{0,10}$/.test(o.daily)) f.daily = o.daily;
  f.bookN = Math.round(num(o.bookN, 0, 9, 0));
  if (f.board && obj(o.board).day) f.board.day = 1;
  cleanNew(o, f, num, obj);
  cleanFav(o, f, obj);
  cleanMake(o, f, num, obj);
  cleanTown(o, f, num, obj);
  cleanPx(o, f, num, obj);
  cleanToki(o, f, num, obj);
  cleanNk(o, f, num, obj);
  cleanKs(o, f, num, obj);
  cleanLu(o, f, num, obj);
  cleanYu(o, f, num, obj);
  cleanOro(o, f, num, obj);
  cleanDen(o, f, num, obj);
  cleanAw(o, f, num, obj);
  cleanMoc(o, f, num, obj);
  cleanPer(o, f, num, obj);
  cleanGc(o, f, num, obj);
  f.sg = {
    n: Math.round(num(obj(o.sg).n, 0, 1e6, 0)),
    best: Math.round(num(obj(o.sg).best, 0, 1e7, 0)),
    sum: Math.round(num(obj(o.sg).sum, -1e9, 1e9, 0)),
  };
  for (const k of [...Object.keys(MG), 'moon', 't8', 'w5', 'w7', 'w8', ...H7K]) if (obj(o.mini)[k]) f.mini[k] = 1;
  fixCh6(f);
  f.mini.lit = Math.round(num(obj(o.mini).lit, 0, 7, 0));
} // ---- 建物 ----
let roomY = 300,
  turtle,
  boxM,
  medley;
const HOMES = [HOME, HOME2, { x: 0, z: 760, tt: 1 }]; // 3つ目は、オジジの せなかの 小屋の 中（kameya.js）
// 表札、地図、ワープ、入り口で同じ名前を使う。自分で入れた名前は、そのまま出す
const HNAME = 16;
const hOf = (n) => S.homes[n].name || (n == 2 ? 'オジジの おうち' : n + 1 + 'ばんのおうち'); // いまいる（またはいちばん近い）家の番号。遠ければ -1
const curHome = () =>
  P.room ? P.room - 1 : homeOpen() ? HOMES.findIndex((h) => !h.tt && hyp(P.pos.x - h.x, P.pos.z - h.z) < 19 && P.pos.y < 40) : -1;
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
  buildCraftShop();
  buildGacha();
  buildSugoShop();
  buildPot();
  buildRod();
  buildRain();
}
let roomM;
const furnM = [];
let furnC = [];
function buildHome() {
  buildRoom(); // 壁は内側からだけ見える
  for (const h of HOMES)
    for (const k of range(ROOMN).map((i) => i + 1))
      homeP.push({
        x: h.x,
        z: h.z,
        y: roomY + (k - 1) * 30,
        w: 6,
        d: 5,
        a: 0,
        rm: (HOMES.indexOf(h) + 1) * 10 + k,
        ...(h.tt ? { tt: 1 } : {}),
      });
  platforms.push(...homeP);
}
const oy = (n, i) => (i == 5 || i == 6 ? skyRoom(n, i) : i ? roomY + (i - 1) * 30 : height(HOMES[n].x, HOMES[n].z));
let homeCols = [];
const homeP = []; // 部屋の床
const signT = []; // 表札の文字
function signMesh(n) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    t = hOf(n);
  c.width = 512;
  c.height = 176;
  g.fillStyle = '#fff6e2';
  g.fillRect(0, 0, 512, 176);
  g.strokeStyle = ROOFS[S.homes[n].roof][1];
  g.lineWidth = 18;
  g.strokeRect(9, 9, 494, 158);
  g.fillStyle = '#4a3326';
  g.textAlign = 'center';
  g.textBaseline = 'middle'; // 長い名前は2行にする。「の」のあとで切れるときは、そこで切る
  const L = [...t],
    cut = L.findIndex((c, i) => c == 'の' && i > 1 && i < 9 && L.length - i - 1 < 10) + 1 || Math.ceil(L.length / 2),
    lines = L.length > 9 ? [L.slice(0, cut).join(''), L.slice(cut).join('')] : [t];
  let s = lines[1] ? 70 : 96;
  do g.font = `900 ${s}px "Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic UI",sans-serif`;
  while (Math.max(...lines.map((l) => g.measureText(l).width)) > 446 && (s -= 4) > 26);
  lines.forEach((l, i) => g.fillText(l, 256, lines[1] ? 58 + i * 66 : 94));
  const x = new T.CanvasTexture(c);
  x.colorSpace = T.SRGBColorSpace;
  x.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(1.7, 0.585), new T.MeshStandardMaterial({ map: x, roughness: 0.9 }));
  signT.push(m);
  return m;
}
const SIGN = { x: 2.3, z: 4.3 }; // 家の中心から見た表札の位置
function drawHome() {
  // セーブに合わせて家と家具をならべなおす
  for (const m of furnM.splice(0)) {
    scene.remove(m);
    m.geometry.dispose();
  }
  for (const m of signT.splice(0)) {
    m.material.map.dispose();
    m.material.dispose();
  }
  for (const c of homeCols.splice(0)) {
    const l = HASH.get(hkey(c.x, c.z));
    l?.splice(l.indexOf(c), 1);
  }
  if (!homeOpen()) {
    for (const [n, o] of outM.entries()) {
      for (const m of o?.L || []) scene.remove(m), m.geometry.dispose();
      outM[n] = null;
    }
    return;
  }
  HOMES.forEach((H, n) => {
    const n0 = furnM.length,
      h = S.homes[n],
      Y = oy(n, 0),
      put = (m, room) => {
        m.userData.room = room;
        furnM.push(m);
      };
    if (!H.tt) drawOutside(n);
    homeP.slice(n * ROOMN, n * ROOMN + ROOMN).forEach((q, i) => (([q.w, q.d] = roomDim(h, i + 1)), (q.y = oy(n, i + 1))));
    if (H.tt)
      homeP[n * ROOMN].fn = (x, z) => (Math.abs(x - H.x) < HW && Math.abs(z - H.z) < HD ? roomY + ttY(x - H.x, z - H.z) : null);
    if (!H.tt) {
      for (const [x, z, r] of houseCircles(h)) homeCols.push(addCollider(H.x + x, H.z + z, r, Y + 8));
      homeCols.push(addCollider(H.x + SIGN.x, H.z + SIGN.z, 0.35, Y + 1.7));
      put(
        addProp(
          [
            ...[-1, 1].map((s) => part(cyl(0.06, 0.07, 1.25), { c: '#8a5a3c', p: [s * 0.7, 0.6, 0] })),
            part(box(1.86, 0.74, 0.08), { c: '#a8754f', p: [0, 1.15, 0] }),
          ],
          H.x + SIGN.x,
          Y,
          H.z + SIGN.z,
        ),
        0,
      );
      const s = signMesh(n);
      s.position.set(H.x + SIGN.x, Y + 1.15, H.z + SIGN.z + 0.085);
      scene.add(s);
      put(s, 0);
      ways[n ? 13 : 11].n = hOf(n);
      S.way[n ? 13 : 11] = 1;
    }
    for (const [room, side] of [
      [0, 0],
      ...[1, ...Object.keys(h.rm).map(Number)].flatMap((r) => [0, 1, 2, 3, 4].map((q) => [r, q])),
    ]) {
      const m = furnBatch(n, room, side);
      if (m) scene.add(m), furnM.push(m);
    }
    for (const r of [0, 1, ...Object.keys(h.rm).map(Number)])
      for (const q of [0, 1, 2, 3, 4]) for (const m of akBatch(n, r, q)) scene.add(m), furnM.push(m);
    for (const f of h.items) {
      const F = FURN[f.k];
      const c0 = homeCols.length;
      if (F?.hx)
        for (const [x, z, r] of bigCols(F, f))
          if (!onStair(h, f.i, x, z, r)) homeCols.push(addCollider(H.x + x, H.z + z, r, oy(n, f.i) + F.top, oy(n, f.i) - 2));
          else if (F?.[2] && !onStair(h, f.i, f.x, f.z, F[2]))
            homeCols.push(addCollider(H.x + f.x, H.z + f.z, F[2], oy(n, f.i) + (F.top ?? 1.1), oy(n, f.i) - 2));
      for (const c of homeCols.slice(c0)) c.rm = roomKey(n, f.i || 0); // その部屋に いるときだけ ぶつかる
    }
    for (const m of furnM.slice(n0)) m.userData.n = n;
  });
  if (P.room) {
    setRoom(P.room - 1);
    dressRoom(P.room - 1);
    // 屋上は、家の形で 高さが かわる
    const d = oy(P.room - 1, here()) - roomM.position.y;
    if (openAir() && d) (roomM.position.y += d), (P.pos.y += d), P2.on && (P2.pos.y += d);
  }
  roomSee();
  drawFarm(1);
  if ((bedOut || upOut) && G.playing) bedMsg();
}
const roomSee = () => {
  // 屋上と温室からは、外の おうちや 庭も 見える（温室は、自分の おうちの 場所に 立っている）
  const see = (n) => !P.room || (openAir() && (P.room - 1 != n || P.fl == 5));
  outM.forEach((o, n) => o?.L.forEach((m, i) => (m.visible = see(n) || (openAir() && i > 1))));
  for (const m of furnM)
    m.visible =
      (m.userData.room == roomNow() && !(m.userData.side && !walls[m.userData.side - 1].visible)) ||
      (!m.userData.room && !!P.room && see(m.userData.n));
};
// カメラが おうちの中へ めりこむ場所か
const inHouse = (x, y, z) =>
  !P.room &&
  !showHouse() &&
  homeOpen() &&
  HOMES.some(
    (h, n) =>
      !h.tt && houseCircles(S.homes[n]).some(([a, b, r]) => hyp(x - h.x - a, z - h.z - b) < r + 0.35) && y < height(h.x, h.z) + 5,
  );
function enterRoom(inn, n = curHome()) {
  const H = HOMES[n];
  if (!H) return; // もう そとに出ている
  if (H.tt && !inn) return ttExit();
  mountOff(1);
  P.room = inn ? n + 1 : 0;
  P.fl = 1;
  if (inn) setRoom(n);
  roomM.position.set(H.x, roomY, H.z);
  P.pos.set(H.x, inn ? roomY + 0.1 : oy(n, 0) + 0.2, H.z + (inn ? HD - 2 : Math.max(4.6, doorZ(S.homes[n]) + 1.6)));
  P.yaw = inn ? Math.PI : 0;
  P.vel.set(0, 0, 0);
  Cam.yaw = inn ? P.yaw + Math.PI : 0.45; // 外へ出たときは、家を背にした うぱを前から写す
  Cam.pitch = inn ? 0.3 : 0.24;
  Cam.zoom = 0;
  if (inn) dressRoom(n);
  if (bedOut || upOut) bedMsg();
  roomSee();
  stepCam(0, 1);
  petSnap();
  Snd.play('ui');
  hud();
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
  mountOff(1);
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
  if (P.ride.tw) return P.ride.tw(dt, t);
  if (P.ride.sug) return stepSugo(dt, t);
  if (P.ride.dim) return stepTrip(dt, t);
  if (P.ride.sky) return stepBoat(dt, t);
  if (P.ride.fer) return stepFerris(dt, t);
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
    hh = (x, z) => (q.boss == 'goro' ? c[1] : height(x, z)),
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
  if (P.mt) mountOff();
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
      place(o, x, water ? 0.4 : hh(x, z) + 0.9, z);
      bs.orbs.push({ m: o });
    }
  bs.orbs = bs.orbs.filter((o) => {
    o.m.rotation.y = t * 2;
    if (
      (hyp(o.m.position.x - P.pos.x, o.m.position.z - P.pos.z) < 2 && Math.abs(o.m.position.y - P.pos.y) < 2.6) ||
      p2near(o.m.position.x, o.m.position.y - 0.7, o.m.position.z, 2.2)
    ) {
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
      const r = new T.Mesh(
        ringG,
        M_(water ? '#e6fbff' : q.boss == 'suna' ? '#ffcf7a' : q.boss == 'goro' ? '#ffe45c' : '#ff8a3c', { e: 0.8 }),
      );
      place(r, c[0], water ? 0.1 : c[1] + 0.35, c[2]);
      bs.rings.push({ m: r, r: 2 });
    };
    ring();
    if (water ? bs.calm : bs.calm > 1) setTimeout(() => bs && ring(), 550);
    Snd.note(110, 0, 0.5, 0.14, 'triangle', 55);
    if (q.boss == 'homura' || q.boss == 'goro')
      for (let i = 0; i < 2 + bs.calm; i++) {
        const a = Math.random() * TAU,
          r = i ? 3 + Math.random() * 7 : 0,
          x = P.pos.x + Math.cos(a) * r,
          z = P.pos.z + Math.sin(a) * r,
          y = hh(x, z),
          el = q.boss == 'goro',
          w = new T.Mesh(ringG, M_(el ? '#ffd21f' : '#ff3b2a', { e: 1 }));
        place(w, x, y + 0.25, z);
        w.scale.setScalar(2.4);
        const f = new T.Mesh(
          el ? cone(0.55, 5, 4) : sph(0.75, 14, 10),
          el ? M_('#fff27a', { e: 1.8, ec: '#ffd21f' }) : M_('#ffb04a', { e: 1.6, ec: '#ff5a1a' }),
        );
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

// ---- 見つける生きもの ----
const critM = [];
let critT = 2;
const critGeo = (k) => {
  const F = FORMS[(CRIT[k] || MYTH[k])[5]];
  if (F)
    return F(k, (CRIT[k] || MYTH[k])[6], (CRIT[k] || MYTH[k])[7]).concat(
      ...(k == 'x_toki' ? [uroHandP()] : []),
      ...(WINGS[MYTH[k]?.[5]] ? [-1, 1].map((s) => WINGS[MYTH[k][5]][1](s)) : []),
    );
  const [, , , , , f, a, b] = CRIT[k] || MYTH[k],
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
  critT -= G.dt; // 時をとめていても、行った先の いきものには会える
  if (critT <= 0) {
    critT = 3;
    if (critM.length < 5 && !P.room && !P.ride) {
      // 湖のそばでは、水の上の生きものと、きしの生きものも
      const sw = hyp(P.pos.x, P.pos.z) < 175 ? 'lake' : P.biome == 'beach' ? 'sea' : P.biome,
        L = Object.keys(CRIT).filter((k) => {
          const c = CRIT[k],
            w = c[1].split(' ');
          return (
            (SWIM[c[5]] ? w.includes(sw) : w.includes(P.biome) || (sw == 'lake' && w.includes('lakeside'))) &&
            okWhen(c[2], c[3], c[4]) &&
            !critM.some((m) => m.k == k)
          );
        }),
        nw = L.filter((k) => !S.book[k]),
        l = nw.length && Math.random() < (skill('book') ? 0.92 : 0.7) ? nw : L,
        k = l[(Math.random() * l.length) | 0];
      if (k)
        for (let i = 0; i < 16; i++) {
          const a = Math.random() * TAU,
            d = (P.biome == 'cloud' ? 6 : 14) + Math.random() * (SWIM[CRIT[k][5]] ? 22 : 14),
            x = P.pos.x + Math.cos(a) * d,
            z = P.pos.z + Math.sin(a) * d,
            h = critY(x, z),
            f = CRIT[k][5],
            u = SWIM[f];
          if (u ? h > -1 || (sw == 'lake') != hyp(x, z) < 175 : h < 0.3 && P.biome != 'city') continue;
          if (P.biome == 'cloud') {
            if (h < CLOUD.y - 5 || Math.abs(h - P.pos.y) > 4 || hyp(x - pondAt()[0], z - pondAt()[2]) < POND.r + 0.6) continue;
          } else if (!u && !(sw == 'lake' && CRIT[k][1].includes('lakeside')) && biomeAt(x, z) != P.biome) continue;
          const m = new T.Mesh(
            merge(critGeo(k)),
            f == 'glow' ? M_('#ffffff', { v: 1, e: 0.55, ec: '#8a9a3a' }) : M_('#ffffff', { v: 1 }),
          );
          m.castShadow = true;
          m.scale.setScalar(f == 'dolphin' ? 1.8 : 1.45);
          place(m, x, u ? 0 : h, z, a);
          critM.push({ k, f, m, a, t: 0, y0: P.biome == 'cloud' ? h : null });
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
    const mg = !P.mt?.d.nose && d < magR() && Math.abs(p.y - P.pos.y) < 16,
      run = !mg && d < 5 && hyp(P.vel.x, P.vel.z) > 9;
    if (mg) magCrit(c, i, d);
    if (run) {
      c.a = Math.atan2(p.x - P.pos.x, p.z - P.pos.z);
      c.go = true;
      c.t = 0.8;
    }
    const sp = c.go ? (run ? 6 : mg ? 2 + d * 0.28 : 0.9) : 0,
      x = p.x + Math.sin(c.a) * sp * dt,
      z = p.z + Math.cos(c.a) * sp * dt;
    if (
      SWIM[c.f]
        ? height(x, z) < -0.7
        : P.biome == 'cloud'
          ? Math.abs(critY(x, z) - (c.y0 ?? P.pos.y)) < 1.7 && hyp(x - pondAt()[0], z - pondAt()[2]) > POND.r + 0.4
          : height(x, z) > 0.2 || P.biome == 'city'
    ) {
      if (P.biome == 'cloud') c.y0 = critY(x, z);
      p.x = x;
      p.z = z;
    } else c.a += 0.8;
    c.m.rotation.y = c.a;
    const o = i * 1.7;
    if (c.f == 'dolphin') {
      // ときどき、弧をえがいてはねる
      const j = (t * 0.45 + o) % 2;
      p.y = j < 1 ? Math.sin(j * Math.PI) * 2.2 - 0.35 : -0.35;
      c.m.rotation.order = 'YXZ';
      c.m.rotation.x = j < 1 ? -Math.cos(j * Math.PI) * 0.9 : 0;
    } else if (SWIM[c.f]) p.y = Math.sin(t * 1.6 + o) * 0.05 - 0.04;
    else if (HOVER[c.f]) {
      p.y = critY(p.x, p.z) + HOVER[c.f] + Math.sin(t * 1.3 + o) * 0.35;
      if (c.f == 'fly' || c.f == 'bat') c.m.scale.x = 1.45 * (0.3 + 0.7 * Math.abs(Math.sin(t * (c.f == 'bat' ? 9 : 7) + o)));
    } else p.y = critY(p.x, p.z) + (c.go ? Math.abs(Math.sin(t * 8)) * 0.12 : 0);
    if (c.f == 'crab') c.m.rotation.y = c.a + Math.PI / 2; // よこ歩き
    holeLift(c, dt);
    if (d > 48 || P.room || (c.y0 != null && P.biome != 'cloud')) {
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
const weather = () => G.isw ?? G.wx ?? rainAt(Math.floor(U.time.value / 170) + new Date().getDate() * 40),
  wet = () => weather() == 2 && (!dimOf(P.pos.x) || dimOf(P.pos.x) == 'isle');
function buildRain() {
  AMB.rain = ['#dcecff', '#ffffff', 0.5, [1.2, -19, 0.6], 0.62, 0, 0.05, 0.9, 0, 1];
  AMB.leaf = ['#ff8a3c', '#ffc84d', 0.95, [1.1, -1, 0.4], 0.2, 0, 1.4, 0.35, 1];
  AMB.jungle = ['#d6ff8a', '#fff3b0', 0.7, [0.3, 0.1, 0.2], 0.1, 0.6, 1, 0.35, 0];
  AMB.volcano = ['#ff7a2a', '#ffd84d', 1, [0.3, 1.6, 0.2], 0.1, 0.5, 1.2, 0.6, 0];
  AMB.icev = AMB.snow;
  AMB.city = ['#c9fff4', '#ffd6f0', 0.8, [0.1, 0.5, 0.1], 0.13, 0.5, 0.6, 0.45, 0];
  AMB.cloud = ['#ffffff', '#ffe9b8', 0.9, [0.5, 0.25, 0.2], 0.13, 0.7, 1, 0.5, 0];
  AMB.none = ['#fff', '#fff', 0, [0, 0, 0], 0.01, 0, 0, 0, 0];
}
function ambKind() {
  const b = P.biome == 'home' ? 'meadow' : P.biome,
    s = dimOf(P.pos.x) == 'old' && S.season == null ? 0 : season(),
    n = U.night.value > 0.6;
  if (P.room && P.fl != 5) return 'none';
  if (['past', 'old'].includes(dimOf(P.pos.x))) return n ? 'night' : 'meadow';
  if (dimOf(P.pos.x) == 'maze') return 'none';
  if (dimOf(P.pos.x) == 'star') return 'city';
  if (dimOf(P.pos.x) == 'star0') return 'night';
  if (dimOf(P.pos.x)) return P.pos.x > 0 ? 'marsh' : 'night';
  if (b == 'city' && camWet()) return 'city';
  if (camWet()) return 'under';
  if (G.dsnow) return 'snow'; // モクモの 雪
  if (G.drain && wet()) return 'rain'; // モクモの 雨は、冬でも 雨
  const warm = b == 'volcano' || b == 'desert' || b == 'jungle';
  if (b == 'cloud') return 'cloud';
  if (wet() && b != 'volcano') return (s == 3 && !warm) || b == 'snow' || b == 'icev' ? 'snow' : 'rain';
  if (s == 3 && ['meadow', 'forest', 'lake', 'beach', 'marsh'].includes(b) && weather() == 1) return 'snow';
  if (n && s != 3 && ['meadow', 'forest', 'lake'].includes(b)) return 'night';
  if (b == 'meadow' || b == 'forest') return s == 2 ? 'leaf' : s == 0 ? (b == 'meadow' ? 'meadow' : 'forest') : 'beach';
  return b == 'sea' ? 'beach' : b;
}
const ROOMBG = C('#8fc7c4'),
  GREY = C('#8d9db0'),
  GREYN = C('#1d2740'),
  _cn = C('#1a2a78'),
  _c = new T.Color();
function stepWeather(dt, snap) {
  const k = snap ? 1 : 1 - Math.exp(-dt * 0.5),
    w = weather(),
    s = dimOf(P.pos.x) == 'old' && S.season == null ? 0 : seasonG(),
    v = U.season.value;
  U.cloud.value = lerp(U.cloud.value, w == 2 ? 1 : w == 1 ? 0.6 : 0, k);
  const c = indoor() ? 0 : Math.max(0, U.cloud.value);
  v.x = lerp(v.x, s == 1 ? 1 : 0, k * 2 > 1 ? 1 : k * 2);
  v.y = lerp(v.y, s == 2 ? 1 : 0, k * 2 > 1 ? 1 : k * 2);
  v.z = lerp(v.z, s == 3 ? 1 : 0, k * 2 > 1 ? 1 : k * 2);
  if (!camWet()) {
    _c.copy(GREY).lerp(GREYN, U.night.value);
    U.hor.value.lerp(_c, c * 0.62);
    U.zen.value.lerp(_c, c * 0.58);
    scene.fog.color.copy(U.hor.value);
    sun.intensity *= 1 - c * 0.5;
    hemi.intensity *= 1 - c * 0.08;
    const f = scene.fog.density + c * 0.0009;
    scene.fog.density = U.fogD.value = f;
  } else if (P.biome == 'city') {
    scene.fog.density = U.fogD.value = 0.0085;
    scene.fog.color.lerp(_c.set('#2f8fe0').lerp(_cn, U.night.value), 0.75);
    // サンゴの色が出るように、光を白に近づける
    hemi.color.lerp(_c.set('#eaf6ff'), 0.7);
    hemi.groundColor.lerp(_c.set('#ffc9d8'), 0.6);
    sun.color.lerp(_c.set('#fff2dc'), 0.7);
    hemi.intensity += 0.5;
  }
  if (indoor()) {
    scene.background = ROOMBG;
    sky.visible = false;
    scene.fog.color.copy(ROOMBG);
    scene.fog.density = U.fogD.value = 0.12 / Math.max(6, HW);
    hemi.intensity = 2.6;
    sun.intensity = 0.8;
  }
  if (openAir()) {
    // 屋上と温室は、本物の空の下
    hemi.intensity += 0.3;
  }
  water.visible = !indoor();
  if (Snd.x && Snd.sea && wet() && !P.room && P.pos.y > -2) Snd.sea.gain.setTargetAtTime(0.13, Snd.x.currentTime, 0.8);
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
  if (pet.eq.skin != petSkin(S.pet)) pet.equip('skin', petSkin(S.pet));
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
        ? P.pos.x - Math.sin(P.yaw + (P.ride.bal ? 1.5 : 0)) * 0.9
        : P.pos.x - Math.sin(P.yaw - 0.5) * 1.7,
    tz = sh
      ? P.pos.z + Math.cos(Cam.yaw + 1.15) * 1.25
      : P.ride
        ? P.pos.z - Math.cos(P.yaw + (P.ride.bal ? 1.5 : 0)) * 0.9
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
    swim: sw || !!P.ride?.sw,
    air: p.y > g + 0.4 && !sw && !P.ride?.sw,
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
  mountOff(1);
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
// 全コースで金なら メダル（金のタイムは コースごとにちがう）
function champ() {
  if (Object.keys(TAS).every((q) => S.best[q] != null && S.best[q] <= TAS[q][1])) giveItem('medal');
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
      champ();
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
    if (G.debug) return;
    try {
      const s = this.db?.transaction('p', 'readwrite').objectStore('p');
      s?.put(o);
      while (this.list.length > 40) s?.delete(this.list.shift().id);
    } catch (e) {}
  },
  del(id) {
    this.list = this.list.filter((o) => o.id != id);
    if (G.debug) return;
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
      kz('photo');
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
const petSlots = { skin: 'いろ', head: 'あたま', face: 'かお', back: 'せなか' },
  petSkin = (k) => S.petEq[k]?.skin || BABY[k][1];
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
          `<button class="it" data-b="${k}" ${S.pets[k] ? '' : 'disabled'} aria-pressed="${S.pet == k}"><canvas data-t="${S.pets[k] ? petSkin(k) : v[1]}" width="160" height="160"></canvas>${S.pets[k] ? v[0] : '？？？'}${S.pets[k] ? '' : `<small>${v[2]}</small>`}</button>`,
      )
      .join('')}</div>${
      S.pet
        ? `<h2>${BABY[S.pet][0]}の きせかえ</h2><div class="slots">${Object.entries(petSlots)
            .map(([k, v]) => `<button data-s="${k}" aria-pressed="${k == pslot}">${v}</button>`)
            .join(
              '',
            )}</div><div class="grid">${pslot == 'skin' ? `<button class="it" data-i="" aria-pressed="${!S.petEq[S.pet]?.skin}"><canvas data-t="${BABY[S.pet][1]}" width="160" height="160"></canvas>うまれつきの色</button>` : `<button class="it" data-i="" aria-pressed="${!S.petEq[S.pet]?.[pslot]}"><canvas width="8" height="8"></canvas>なし</button>`}${Object.entries(
            ITEMS,
          )
            .filter(([k, i]) => i.s == pslot && (pslot == 'skin' ? k != BABY[S.pet][1] : S.items[k])) // 色は ぜんぶ えらべる
            .map(
              ([k, i]) =>
                `<button class="it" data-i="${k}" aria-pressed="${S.petEq[S.pet]?.[pslot] == k}"><canvas data-t="${k}" width="160" height="160"></canvas>${esc(i.n)}</button>`,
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
    const N = bookCount(),
      all = Object.keys(FISH).filter((k) => !isLeg(k) && !LUFISH[k]).length + Object.keys(CRIT).length,
      nx = BOOKGOAL[S.bookN],
      card = (k, d, i) => {
        const o = S.book[k];
        return `<div class="it bk ${o ? '' : 'no'}"><canvas data-x="${k}" width="160" height="160"></canvas><b>${o ? d[0] : '？？？'}</b><small>${o && i ? o + ' cm' : o ? hint(d) : d[d.length - 1] + '<br>（' + hint(d) + '）'}</small></div>`;
      };
    b.innerHTML = `<h2>生きものずかん <small>${N} / ${all}</small></h2>${nx ? `<div class="q"><b>${nx[0]}しゅるいで「${ITEMS[nx[1]].n}」</b><div class="m"><i style="width:${(N / nx[0]) * 100}%"></i></div></div>` : N < all ? `<p>あと ${all - N}しゅるいで、ぜんぶ そろうよ。</p>` : '<p>ずかんコンプリート！ おめでとう！</p>'}<p>いまは ${SEASONS[season()]}・${WX[weather()]}・${U.night.value > 0.5 ? '夜' : '昼'}</p><h2>つれる魚</h2>${S.abil.rod ? '' : '<p>湖のケロを手つだうと、つりざおがもらえるよ。</p>'}<div class="grid">${Object.entries(
      FISH,
    )
      .filter(([k]) => !isLeg(k) && !LUFISH[k])
      .map(([k, d]) => card(k, d, 1))
      .join(
        '',
      )}</div><h2>まぼろしのヌシ <small>${Object.keys(LEG).filter((k) => S.book[k]).length} / ${Object.keys(LEG).length}</small></h2><p>ぜんぶで${S.fc}回 つりました。何度もつっていると、出あいやすくなるよ。ぜんぶ つると「${ITEMS.nushi.n}」がもらえます。</p><div class="grid">${Object.entries(
      LEG,
    )
      .map(([k, d]) => card(k, d, 1))
      .join(
        '',
      )}</div><h2>ルアーの魚 <small>${luTotal()} / ${LUALL.length}</small></h2><p>とくべつな ルアーでしか つれません。ルアーは、水べの「ルアー」ボタンか クラフト屋さんで つくれます。</p><div class="grid">${LUALL.map((k) => `<div class="it bk ${S.book[k] ? '' : 'no'}"><canvas data-x="${k}" width="160" height="160"></canvas><b>${S.book[k] ? FISH[k][0] : '？？？'}</b><small>${S.book[k] ? S.book[k] + ' cm<br>' : ''}${FISH[k][10]}</small></div>`).join('')}</div><h2>でんせつの生きもの <small>${Object.keys(MYTH).filter((k) => S.book[k]).length} / ${Object.keys(MYTH).length}</small></h2><p>めったに会えません。ふしぎな光が見えたら、走らずに そーっと近づいて。友だちになると「置物」、ぜんぶそろうと「${ITEMS.uhorn.n}」がもらえます。</p><div class="grid">${Object.entries(
      MYTH,
    )
      .map(([k, d]) => card(k, d, 0))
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
  home: (b) => homePanel(b),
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
    y = c.dataset.y,
    hq = c.dataset.hq,
    k = hq ? 'hq_' + hq : y ? 'y_' + y : x || 'u_' + u;
  if (!thumbX[k]) {
    const o = hq?.split(',').map(Number),
      L = hq
        ? houseParts({ lv: 0, rm: {}, roof: o[1], out: { s: o[0], w: o[2], d: o[3], f: 4, x: {} } })
        : y
          ? (
              {
                d: dishGeo,
                b: bloomIcon,
                m: matGeo,
                g: goodGeo,
                f: facGeo,
                n: nkIcon,
                l: luIcon,
                z: (k) => [figGeo(k, 1).clone()],
              }[y[0]] || cropIcon
            )(y.slice(2))
          : x
            ? FISH[x]
              ? fishGeo(x)
              : critGeo(x)
            : FURN[u][3](),
      g = merge(L),
      m = new T.Mesh(g, propMat);
    g.computeBoundingSphere();
    const { r, s, h, c: q } = thumbs;
    h.g.visible = false;
    s.add(m);
    const b = g.boundingSphere,
      d = b.radius * (FISH[x] ? 4 : y?.[0] == 'z' ? 3.7 : 4.5);
    q.position.set(b.center.x + d * (FISH[x] ? 0.98 : 0.5), b.center.y + d * 0.3, b.center.z + d * (FISH[x] ? 0.2 : 0.82));
    q.lookAt(b.center);
    r.render(s, q);
    s.remove(m);
    h.g.visible = true;
    g.dispose();
    const cv = (thumbX[k] = document.createElement('canvas'));
    cv.width = cv.height = 160;
    cv.getContext('2d').drawImage(r.domElement, 0, 0, 160, 160);
  }
  c.getContext('2d').drawImage(thumbX[k], 0, 0);
}
function fishGeo(k) {
  if (FISHG[FISH[k][9]]) return FISHG[FISH[k][9]](FISH[k][7], FISH[k][8]);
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
  townNear(c, D);
  balNear(c, D);
  tokiNear(c, D);
  tabiNear(c, D);
  saikaiNear(c, D);
  miraiNear(c, D);
  nokosuNear(c, D);
  ksNear(c, D);
  kasekiNear(c, D);
  ritouNear(c, D);
  oyaNear(c, D);
  gachaNear(c, D);
  fesNear(c, D);
  miniNear(c, D);
  if (bs && bs.carry >= bs.need) {
    const p = live[bs.id].pts[0];
    c(hyp(p[0] - P.pos.x, p[2] - P.pos.z) < 11 ? 0 : 9, 'うたって しずめる', sing);
  }
  wtNear(c);
  swNear(c);
  if (P.room) {
    const H = HOMES[P.room - 1];
    if (here() == 1) c(D(H.x, roomY, H.z + HD - 0.6), inTT() ? 'オジジの せなかへ 出る' : 'そとへ出る', () => enterRoom(0));
    if (inTT()) ttNear(c);
    for (const [to, x, z, f] of roomLinks(S.homes[P.room - 1], here()))
      if (isDoor(f)) c(D(H.x + x, P.pos.y, H.z + z) - 0.3, RMS[to][0] + 'へ', () => goFloor(to));
    c(3.2, 'もようがえ', () => (hTab == 'house' && (hTab = 'chair'), openPanel('home')));
  } else if (homeOpen()) {
    HOMES.slice(0, 2).forEach((H, n) =>
      c(D(H.x, height(H.x, H.z), H.z + doorZ(S.homes[n]) + 1.04), S.homes[n].name ? hOf(n) + 'に入る' : 'おうちに入る', () =>
        enterRoom(1, n),
      ),
    );
    if (curHome() >= 0) c(3.35, 'もようがえ・増改築', () => ((hTab = 'house'), openPanel('home')));
  }
  const hn = curHome();
  if (hn >= 0)
    for (const f of S.homes[hn].items) {
      if ((f.i || 0) != here()) continue;
      const d = D(HOMES[hn].x + f.x, oy(hn, f.i), HOMES[hn].z + f.z);
      if (FURN[f.k]?.bed)
        c(d - 0.4, U.night.value > 0.5 ? '朝までねむる' : '夜までねむる', () => {
          S.time = U.night.value > 0.5 ? 0.06 : 0.62;
          Snd.play('bell');
          toast('すやすや……');
        });
      if (isPlot(f.k)) c(d - 0.4, farmLabel(f), () => farmUse(f));
      if (f.k == 'figs') c(d - 0.6, 'フィギュアの たな', () => gcShelf(f));
      if (f.k == 'nabe') c(d - 0.4, 'りょうりする', () => openPanel('cook'));
      if (f.k == 'teru')
        c(d, '天気をかえる（いま ' + WX[weather()] + '）', () => {
          G.wx = (weather() + 1) % 3;
          Snd.play('ui');
          toast('天気が「' + WX[G.wx] + '」にかわるよ');
        });
    }
  if (G.pot && !P.room) c(D(G.pot.x, G.pot.y, G.pot.z) - 0.4, 'みんなの おなべで りょうりする', () => openPanel('cook'));
  if (bottle) c(D(bottle.position.x, bottle.position.y, bottle.position.z), 'びんを ひろう', pickBottle);
  if (S.tre.c && !P.room && P.ground && !P.swim && !bs && treDist() < 16) c(3.3, 'ほってみる', dig);
  if (G.season) c(D(G.season.x, G.season.y, G.season.z), 'きせつのオルゴール', seasonBox);
  for (const k in TAS)
    if (TAS[k].at && !ta && (k != 'isle' || seaOpen()))
      c(D(TAS[k].at.x, TAS[k].at.y, TAS[k].at.z), 'タイムアタック', () => askTA(k));
  for (const k in BABY)
    if (!S.pets[k] && BABY[k].p) {
      const p = BABY[k].p;
      c(D(p.x, p.y, p.z), '赤ちゃんウーパー？', () => meetBaby(k));
    }
  if (myth?.st == 'friend') {
    const p = myth.g.position;
    if (D(p.x, p.y, p.z) < 6.4) c(D(p.x, p.y, p.z) * 0.5, 'そっと ふれあう', meetMyth);
  }
  for (const m of critM)
    if (!S.book[m.k] || D(m.m.position.x, m.m.position.y, m.m.position.z) < 1.8)
      c(D(m.m.position.x, m.m.position.y, m.m.position.z), 'かんさつする', () => {
        const n = register(m.k, 1);
        kz('crit');
        puff(m.m.position, 14, ['#ffe27a', '#fff'], { s: 2.5 });
        Snd.play(n ? 'win' : 'pearl');
        toast(n ? `「${CRIT[m.k][0]}」を ずかんにのせた！` : CRIT[m.k][0] + 'だ。かわいいね');
        m.m.position.y = -99;
        const i = critM.indexOf(m);
        scene.remove(m.m);
        critM.splice(i, 1);
      });
  if (
    dimOf(P.pos.x) != 'maze' &&
    S.abil.rod &&
    P.ground &&
    (!P.room || inTT()) &&
    !bs &&
    (P.biome == 'cloud' || P.pos.y < 40 || P.room) &&
    P.biome != 'sky' &&
    waterAhead()
  )
    c(P.room ? 0.9 : 3.38, 'つりをする', castRod);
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
          seClear();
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
          seClear();
          Snd.play('ui');
          hud();
          save(1);
        },
      ],
    ],
  );
}

// ---- 毎コマ ----
let inRoom = 0,
  fire = 0,
  dayQ = 0;
function stepMore(dt, t) {
  if (!G.playing) {
    stepWeather(dt);
    return;
  }
  if (tick % 10 == 3)
    for (const f of farProps)
      f.m.visible = (!f.on || f.on()) && hyp(f.x - cam.position.x, f.z - cam.position.z) < f.far * Math.max(0.7, ql.far);
  roomM.visible = !!P.room;
  // 手前の壁は、窓ごと消して中を見せる
  if (P.room)
    for (const m of walls) {
      const w = m.userData;
      m.visible =
        P.fl != 5 && (cam.position.x - roomM.position.x - w.x) * w.nx + (cam.position.z - roomM.position.z - w.z) * w.nz > 0;
    }
  if (P.room) stepMid(), stepStair(dt);
  // 部屋から ワープなどで 出たときも、そとの おうちを 出しなおす
  if (P.room || inRoom) roomSee();
  inRoom = P.room;
  if (medley) {
    medley.rotation.y = t * 0.3;
    medley.position.y = height(CITY.x, CITY.z) + 5.4 + Math.sin(t) * 0.25;
  }
  stepWeather(dt);
  const w = U.time.value, // 時をとめているあいだ、すすまない
    dw = frozen() ? 0 : dt;
  stepReef(dw, w);
  stepFish(dt, t);
  stepCrit(dw, w);
  stepMyth(dw, w);
  stepPet(dt, t);
  stepTA(dt, t);
  stepPhoto(t);
  stepPlace(dt);
  stepHouse(dt);
  stepChests(dt);
  stepBgm(dt);
  stepMats(dw, w);
  stepMatSay(dt);
  stepShop(dt);
  P.ride || te ? stepTown(dt, t) : stepTown(dw, w);
  stepBal(dt, t);
  stepGuide();
  stepFes(dt, t);
  stepDims(dt, t);
  stepTidy(dt, t);
  stepMount(dt, t);
  stepEgg(dt);
  stepEarth(dt, t);
  if (P.mt) seat(hero.g);
  stepDuo(dt, t);
  awPlace();
  stepFarm(dt);
  stepTreasure(dt, t);
  stepSky(dt, t);
  if (bs && !(live[bs.id] && st(bs.id) == 1)) endBoss();
  if (fire > 0) {
    fire -= dt;
    if (Math.random() < dt * 2.6) {
      const a = Math.random() * TAU,
        [bx, by, bz] = G.fireAt || [VILLAGE.x, 40, VILLAGE.z - 30],
        p = V3(bx + Math.cos(a) * 45, by + Math.random() * 22, bz + Math.sin(a) * 45),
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
  endTidy();
  if (shoot) closePhoto();
  P.ride = null;
  clearBal();
  endFes();
  leaveAq();
  gd = null;
  P.room = 0;
  turtle.visible = boat.visible = false;
  mountOff(1);
  dropBottle();
  P.fx = {};
  P.sky = 0;
  if (P2.on) wearP2(), p2snap();
  cr = null;
  syncMine(1);
  wearAll();
  drawHome();
  drawTown();
  if (ways[TOWNWAY]) ways[TOWNWAY].n = S.town.n || 'じぶんの町';
  if (G.playing) awayShop();
  drawPet();
  petSnap();
  if (petG) petG.visible = !!S.pet && G.playing;
  stepWeather(0, 1);
}
function onReward(id) {
  ONR[id]?.();
  if (id == 'home') {
    drawHome();
    toast('おうちが 2けん できた！ ちずから飛んでいけるよ');
  }
  if (id == 'skycall') S.way[SKYWAY] = 1;
  if (id == 'cook') for (const k in CROPS) if (k != 'hoshi' && !CROPS[k][6]) S.bag[k] = Math.min(99, have(k) + 2);
  if (id == 'matsuri' || id == 'skyfest') {
    G.fireAt = id == 'skyfest' ? [CLOUD.x, CLOUD.y + 26, CLOUD.z - 30] : null;
    fire = 75;
    S.time = 0.68;
    G.wx = 0;
  }
}
