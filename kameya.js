'use strict';
// オジジの 小屋の 中: こうらの 天じょうと、海に つながる 水べのある 部屋（3つ目の おうちとして、もようがえは おなじ しくみ）
const TTC = 2.4, // かどを ななめに 切る 長さ
  TTP = { x: -9, z: -1.2, a: 4.5, b: 3.4, d: 0.62 }, // 水べ（だ円の 半分）
  inTT = () => P.room == 3;
const ttE = (x, z, r = 0) => hyp((x - TTP.x) / (TTP.a + r), (z - TTP.z) / (TTP.b + r));
const ttPier = (x, z, r = 0) => x > TTP.x + 2.2 - r && x < TTP.x + 5.45 + r && Math.abs(z - TTP.z - 1.05) < 0.65 + r;
const ttDeep = (x, z) => TTP.d * sstep(0, 0.5, 1 - ttE(x, z)),
  ttY = (x, z) => (ttPier(x, z) ? 0.1 : -ttDeep(x, z)); // 足もとの 高さ（桟橋の上は 歩ける）
// ななめの かべから 出ない
function ttPush(x, z) {
  if (!inTT()) return [x, z];
  const e = Math.abs(x) + Math.abs(z) - (HW + HD - TTC - 0.75);
  return e > 0 ? [x - (Math.sign(x) * e) / 2, z - (Math.sign(z) * e) / 2] : [x, z];
}
// 家具を おける 場所か（水の中と、ななめの かべは だめ）
function ttFree(F, f) {
  if (!inTT()) return true;
  const L = HW + HD - TTC;
  if (F.wall) return !(f.w == 2 && Math.abs(f.z - TTP.z) < 2.6 + (F.wide || 0.75));
  if (F.hx) {
    const [a, b] = bigRect(F, f.r);
    if (Math.abs(f.x) + a + Math.abs(f.z) + b > L) return false;
    for (let i = 0; i <= 12; i++)
      for (const k of [1, 0.6]) {
        const q = (i / 12 - 0.5) * Math.PI;
        if (bigDist(F, f, TTP.x + Math.cos(q) * TTP.a * k, TTP.z + Math.sin(q) * TTP.b * k) < 0.05) return false;
      }
    return [2.4, 3.9, 5.4].every((k) => [-0.6, 0.6].every((q) => bigDist(F, f, TTP.x + k, TTP.z + 1.05 + q) > 0.05));
  }
  const r = F.small ? 0.2 : Math.max(0.55, F[2] || 0);
  return ttE(f.x, f.z, r) > 1 && !ttPier(f.x, f.z, r) && Math.abs(f.x) + Math.abs(f.z) < L - r * 1.3;
}
const ttWhy = () => '水べや、ななめの かべの ところには おけないよ';
// こうらの もよう（六角形）
let ttTx = null;
function ttScute() {
  if (ttTx) return ttTx;
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    W = 444,
    H = 256;
  c.width = W;
  c.height = H;
  g.fillStyle = '#efe0ae';
  g.fillRect(0, 0, W, H);
  const hex = (x, y, r, f) => {
    g.beginPath();
    for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos((i * Math.PI) / 3) * r, y + Math.sin((i * Math.PI) / 3) * r);
    g.closePath();
    g.fillStyle = f;
    g.lineJoin = 'round';
    g.fill();
  };
  const R = 148;
  for (const [x, y] of [
    [0, 0],
    [W, 0],
    [0, H],
    [W, H],
    [W / 2, H / 2],
  ])
    [
      [0.93, '#6f8f52'],
      [0.74, '#86a662'],
      [0.52, '#9dbb74'],
      [0.28, '#b6cf8a'],
    ].forEach(([k, f]) => hex(x, y, R * k, f));
  ttTx = new T.CanvasTexture(c);
  ttTx.colorSpace = T.SRGBColorSpace;
  ttTx.wrapS = ttTx.wrapT = T.RepeatWrapping;
  ttTx.anisotropy = 8;
  return ttTx;
}
const ttMat = {};
const ttM = (k, f) => (ttMat[k] ||= f());
// 部屋の ふちの 点（0〜1 で ひとまわり）
const ttRim = () => [
  [HW, HD - TTC],
  [HW - TTC, HD],
  [TTC - HW, HD],
  [-HW, HD - TTC],
  [-HW, TTC - HD],
  [TTC - HW, -HD],
  [HW - TTC, -HD],
  [HW, TTC - HD],
];
let tt = null; // うごくもの { w: 水面, sea, sky, fish }
function ttBuild(on, L) {
  const V = ttRim(),
    pts = V.flatMap((p, i) => {
      const q = V[(i + 1) % 8];
      return range(6).map((j) => [lerp(p[0], q[0], j / 6), lerp(p[1], q[1], j / 6)]);
    });
  // 天じょう: こうらを 中から 見た 形。上から のぞくと すけて 見える
  const pos = [],
    uv = [],
    ix = [],
    N = pts.length,
    M = 9;
  for (let j = 0; j <= M; j++) {
    const r = lerp(1, 0.13, j / M),
      y = 4.4 + 2.9 * Math.sqrt(1 - (r * 0.985) ** 2);
    for (const [x, z] of pts) pos.push(x * r, y, z * r), uv.push((x * r) / 5.2, (z * r) / 3);
  }
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const a = j * N + i,
        b = j * N + ((i + 1) % N);
      ix.push(a, a + N, b, b, a + N, b + N);
    }
  const geo = (p, u, x) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
      g.setIndex(x);
      g.computeVertexNormals();
      return g;
    },
    // 中を むいた 面だけに そろえる
    inward = (g, cy) => {
      const p = g.attributes.position,
        n = g.attributes.normal,
        i = 0;
      if (p.getX(i) * n.getX(i) + (p.getY(i) - cy) * n.getY(i) + p.getZ(i) * n.getZ(i) > 0) {
        const x = g.index.array;
        for (let q = 0; q < x.length; q += 3) [x[q], x[q + 1]] = [x[q + 1], x[q]];
        g.computeVertexNormals();
      }
      return g;
    },
    shell = ttM(
      'shell',
      () =>
        new T.MeshStandardMaterial({
          map: ttScute(),
          roughness: 0.8,
          emissive: '#ffffff',
          emissiveMap: ttScute(),
          emissiveIntensity: 0.16,
        }),
    ),
    put = (g, m) => {
      const q = new T.Mesh(g, m);
      roomM.add(q);
      return q;
    };
  put(inward(geo(pos, uv, ix), 0), shell);
  // てっぺんの あかりとり
  const top = put(
    new T.CircleGeometry(1.5, 32).rotateX(Math.PI / 2),
    ttM('top', () => new T.MeshBasicMaterial({ color: '#fff3c4' })),
  );
  top.position.y = 7.24;
  // ななめの かべ: ふくらんだ こうらの板
  for (const i of [0, 2, 4, 6].map((k) => (k + 0) % 8)) {
    const a = V[i],
      b = V[(i + 1) % 8],
      p = [],
      u = [],
      x = [];
    for (let j = 0; j <= 8; j++)
      for (const y of [0, 1.1, 2.2, 3.3, 4.4]) {
        const k = j / 8,
          h = Math.sin(k * Math.PI) * 0.22,
          s = Math.hypot(1, 1);
        p.push(lerp(a[0], b[0], k) - (Math.sign(a[0]) * h) / s, y, lerp(a[1], b[1], k) - (Math.sign(a[1]) * h) / s);
        u.push(k * 0.66, y / 3);
      }
    for (let j = 0; j < 8; j++)
      for (let q = 0; q < 4; q++) {
        const c = j * 5 + q;
        x.push(c, c + 1, c + 5, c + 5, c + 1, c + 6);
      }
    put(inward(geo(p, u, x), 0), shell).receiveShadow = true;
  }
  // 出入り口: まるい 木の とびら
  on[3].push(
    ...[
      part(cyl(1.35, 1.35, 0.16, 40), { c: '#8a5a3c', t: '#c08a58', p: [0, 1.42, 0.08], r: [Math.PI / 2, 0, 0] }),
      part(tor(1.42, 0.17, 12, 48), { c: '#7f9a5c', t: '#b9cf8c', p: [0, 1.42, 0.12] }),
      ...[-0.8, -0.4, 0, 0.4, 0.8].map((x) =>
        part(box(0.05, 2 * Math.sqrt(1.25 ** 2 - x * x), 0.04), { c: '#6d4329', p: [x, 1.42, 0.17] }),
      ),
      part(tor(0.32, 0.05, 8, 26), { c: '#ffd34d', p: [0, 1.95, 0.19] }),
      part(sph(0.1, 14, 10), { c: '#ffd34d', p: [0.85, 1.3, 0.24] }),
      part(box(2.6, 0.06, 1.2), { c: '#c9b078', t: '#efe0ae', p: [0, 0.03, 0.75] }),
    ].map((g) => g.rotateY(Math.PI).translate(0, 0, HD)),
  );
  // ---- 水べ ----
  const { x: cx, z: cz, a, b } = TTP,
    half = (r, y) =>
      range(25).map((i) => [cx + Math.cos((i / 24 - 0.5) * Math.PI) * a * r, y, cz + Math.sin((i / 24 - 0.5) * Math.PI) * b * r]),
    bp = [],
    bu = [],
    bx = [];
  [1.01, 0.88, 0.74, 0.6, 0.45, 0.2, 0.001].forEach((r) =>
    half(r, 0).forEach(([x, , z]) => (bp.push(x, 0.004 - ttDeep(x, z), z), bu.push(x, z))),
  );
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 24; i++) {
      const c = j * 25 + i;
      bx.push(c, c + 1, c + 25, c + 25, c + 1, c + 26);
    }
  const bed = put(
    geo(bp, bu, bx),
    ttM('bed', () => new T.MeshStandardMaterial({ color: '#f0dca8', roughness: 1, side: T.DoubleSide })),
  );
  bed.receiveShadow = true;
  const ws = new T.Shape(half(0.93, 0).map(([x, , z]) => new T.Vector2(x, -z))),
    w = put(
      new T.ShapeGeometry(ws).rotateX(-Math.PI / 2),
      ttM(
        'water',
        () =>
          new T.MeshStandardMaterial({
            color: '#4cc3d6',
            transparent: true,
            opacity: 0.62,
            roughness: 0.08,
            emissive: '#2a9bb8',
            emissiveIntensity: 0.25,
          }),
      ),
    );
  w.position.y = -0.1;
  // ふちの 石、桟橋、水草、貝
  half(1.03, 0).forEach(([x, , z], i) => {
    if (i % 2 || (z > cz + 0.2 && z < cz + 1.9 && x > cx + 3)) return;
    const s = 0.24 + ((i * 7) % 5) * 0.035;
    L.push(
      part(sph(s, 16, 11), {
        c: '#b9ab8c',
        t: '#efe6cc',
        p: [Math.max(x, cx + 0.2), 0.03, z],
        s: [1.25, 0.62, 1.05],
        r: [0, i, 0],
      }),
    );
  });
  L.push(
    ...range(6).map((i) =>
      part(box(0.5, 0.08, 1.3), { c: i % 2 ? '#b98a60' : '#c69a6e', t: '#e2bd90', p: [cx + 2.5 + i * 0.54, 0.06, cz + 1.05] }),
    ),
    ...[0, 1].flatMap((i) =>
      [-1, 1].map((s) => part(cyl(0.09, 0.1, 1.2, 12), { c: '#8a5a3c', p: [cx + 2.5 + i * 1.5, 0.05, cz + 1.05 + s * 0.62] })),
    ),
    ...[
      [1.1, -2.1, 5],
      [0.7, 1.7, 4],
      [2.6, -2.2, 3],
    ].flatMap(([x, z, n]) =>
      range(n).map((i) =>
        part(cone(0.07, 1 + (i % 3) * 0.3, 8), {
          c: '#4f9a5c',
          t: '#a4dc86',
          p: [cx + x + Math.cos(i * 2.2) * 0.22, 0.1, cz + z + Math.sin(i * 2.2) * 0.22],
          r: [Math.sin(i) * 0.16, 0, Math.cos(i * 1.7) * 0.16],
        }),
      ),
    ),
    ...[
      [2.9, -1.1, 0.42],
      [1.9, -0.1, 0.3],
    ].flatMap(([x, z, r]) => [
      part(cyl(r, r, 0.03, 26), { c: '#5fae62', t: '#9ada84', p: [cx + x, -0.07, cz + z] }),
      ...range(6).map((i) =>
        part(sph(0.1, 10, 8), {
          c: '#ffb8d8',
          t: '#fff',
          p: [cx + x + Math.cos(i * 1.05) * 0.09, 0, cz + z + Math.sin(i * 1.05) * 0.09],
          s: [0.8, 1.2, 0.8],
        }),
      ),
    ]),
    part(sph(0.2, 18, 12), { c: '#ffc9b0', t: '#fff2e6', p: [cx + 4.9, 0.1, cz - 1.9], s: [1.2, 0.55, 1] }),
    part(sph(0.14, 16, 10), { c: '#c9b0f0', t: '#fff', p: [cx + 4.75, 0.08, cz - 2.4], s: [1.2, 0.6, 1] }),
  );
  // ---- 海への 出口: 左の かべの 大きな まるい 穴 ----
  const g = new T.Group(),
    R = 2.05,
    hole = (y0, y1) => {
      const s = new T.Shape(),
        c = 0.85,
        P_ = [];
      for (let i = 0; i <= 40; i++) {
        const y = lerp(y0, y1, i / 40);
        P_.push([Math.sqrt(Math.max(0, R * R - (y - c) ** 2)), y]);
      }
      for (const [x, y] of P_) s.lineTo(x, y);
      for (const [x, y] of P_.reverse()) s.lineTo(-x, y);
      return new T.ShapeGeometry(s);
    },
    sky = new T.Mesh(
      hole(0.7, 2.9),
      ttM('sky', () => new T.MeshBasicMaterial({ color: '#9adcf5' })),
    ),
    sea = new T.Mesh(
      hole(-0.62, 0.72),
      ttM('sea', () => {
        const c = document.createElement('canvas'),
          q = c.getContext('2d');
        c.width = c.height = 256;
        const f = q.createLinearGradient(0, 0, 0, 256);
        f.addColorStop(0, '#7fdcea');
        f.addColorStop(1, '#2a8fb5');
        q.fillStyle = f;
        q.fillRect(0, 0, 256, 256);
        q.strokeStyle = 'rgba(255,255,255,.55)';
        q.lineCap = 'round';
        for (let i = 0; i < 13; i++) {
          const y = 14 + i * 19,
            x = (i * 97) % 200;
          q.lineWidth = 2 + i * 0.35;
          q.beginPath();
          q.moveTo(x, y);
          q.quadraticCurveTo(x + 20, y - 7, x + 44, y);
          q.stroke();
        }
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.repeat.set(0.3, 0.74);
        return new T.MeshBasicMaterial({ map: t });
      }),
    ),
    fr = new T.Mesh(
      merge(
        range(22).map((i) => {
          const q = -0.68 + (i / 21) * (Math.PI + 1.36);
          return part(sph(0.33, 16, 11), {
            c: i % 2 ? '#a99b7c' : '#bfb291',
            t: '#efe6cc',
            p: [Math.cos(q) * (R + 0.12), 0.85 + Math.sin(q) * (R + 0.12), 0.05],
            s: [1.1, 1, 0.7],
            r: [0, 0, q],
          });
        }),
      ),
      propMat,
    );
  sky.position.z = 0.04;
  sea.position.z = 0.05;
  g.add(sky, sea, fr);
  g.position.set(-TTP.z, -2.2, 0);
  walls[1].add(g);
  // 泳いでいる 魚（つったことの ある 魚から）
  const ks0 = Object.keys(FISH).filter((k) => S.book[k] && !isLeg(k) && !LUFISH[k]),
    kame = (k) => /kame/.test(FISH[k][1]),
    ks = [...ks0.filter(kame), ...ks0.filter((k) => !kame(k) && FISH[k][6][1] < 90)], // ここの 魚を さきに
    fish = range(Math.min(5, ks.length)).map((i) => {
      const G_ = merge(fishGeo(ks[i]));
      G_.computeBoundingSphere();
      const m = put(G_, propMat);
      m.scale.setScalar(0.4 / G_.boundingSphere.radius);
      return { m, i };
    });
  tt = { w, sea, sky, fish, o: 0, s: 0 };
}
const _tn = new T.Color('#16285a'),
  _td = new T.Color('#9adcf5');
function ttStep(dt, t) {
  if (!inTT() || !tt) return;
  const H = HOMES[2],
    Y = roomM.position.y;
  tt.w.position.y = -0.1 + Math.sin(t * 1.3) * 0.02;
  tt.o += dt * (0.02 + (oj?.sp || 0) * 0.012);
  tt.sea.material.map.offset.set(tt.o, Math.sin(t * 0.9) * 0.02);
  tt.sky.material.color.copy(_td).lerp(_tn, U.night.value);
  tt.sea.material.color.setScalar(1 - U.night.value * 0.55);
  for (const { m, i } of tt.fish) {
    // だ円の 半分の 中を、8の字に
    const q = t * (0.32 + i * 0.05) + i * 1.7,
      f = (q) => [TTP.x + 1.75 + Math.sin(q) * 0.95, TTP.z + Math.sin(q * 2) * (0.7 + i * 0.16)],
      [x, z] = f(q),
      [x1, z1] = f(q + 0.05);
    m.position.set(x, -0.3 + Math.sin(t * 2 + i) * 0.04, z);
    m.rotation.y = Math.atan2(x1 - x, z1 - z) + Math.sin(t * 9 + i) * 0.12;
  }
  for (const q of P2.on ? [P, P2] : [P]) {
    const x = q.pos.x - H.x,
      z = q.pos.z - H.z;
    if (ttDeep(x, z) < 0.12 || q.pos.y > Y + 0.2) continue;
    if (hyp(q.vel.x, q.vel.z) > 1 && Math.random() < dt * 14)
      puff(dnV(q.pos.x, Y, q.pos.z), 2, ['#ffffff', '#bdf3ff'], { s: 1.3, vy: 1.8, g: 7, sz: 0.2, l: 0.7 });
    if ((tt.s -= dt) < 0 && hyp(q.vel.x, q.vel.z) > 2) (tt.s = 0.5), Snd.play('step');
  }
}
// 入る・出る
function ttEnter() {
  if (!homeOpen()) return toast('じぶんの おうちが できてから、中を つかえるようになるよ');
  ojPut(null);
  enterRoom(1, 2);
  if (P2.on) p2snap();
  denHud();
  if (!S.den.in) (S.den.in = 1), toast('オジジの おうちだ！ 「もようがえ」で、じぶんの おうちと おなじように かざれるよ');
}
function ttExit(sea) {
  P.room = 0;
  P.fl = 1;
  if (oj) {
    const [x, z] = sea ? ojOut(oj, 2.9, 0.6) : ojOut(oj, -0.35, -0.02);
    P.pos.set(x, sea ? 0.6 : (oj.P[0].fn(x, z) ?? 3) + 0.15, z);
    P.yaw = oj.yaw + (sea ? Math.PI / 2 : 0);
    Cam.yaw = oj.yaw + 4.5;
    Cam.pitch = Math.max(Cam.pitch, 0.45);
    if (!sea) oj.on = true;
  } else P.pos.set(0, 0.3, 560);
  P.vel.set(0, 0, 0);
  P.ground = false;
  if (P2.on) p2snap();
  Cam.zoom = 0;
  roomSee();
  stepCam(0, 1);
  petSnap();
  Snd.play(sea ? 'splash' : 'ui');
  if (sea) puff(dnV(P.pos.x, 0.4, P.pos.z), 40, ['#fff', '#bdf3ff'], { s: 4, vy: 6, g: 9 });
  denHud();
  hud();
}
function ttNear(c) {
  const H = HOMES[2],
    x = P.pos.x - H.x,
    z = P.pos.z - H.z,
    e = ttE(x, z);
  if (x < -HW + 1.5 && Math.abs(z - TTP.z) < 2) c(0.4, '海へ とびこむ', () => ttExit(1));
  else if (e < 0.9 && !ttPier(x, z))
    c(1, 'みずあびする', () => {
      Snd.play('splash');
      P.dance = 2.2;
      puff(dnV(P.pos.x, P.pos.y + 0.8, P.pos.z), 60, ['#ffffff', '#bdf3ff', '#d8f8ff'], { s: 3.4, vy: 5, g: 8, sz: 0.3 });
      for (let i = 0; i < 5; i++) Snd.note(600 + i * 130, (Snd.x?.currentTime || 0) + i * 0.09, 0.2, 0.06, 'sine', 1100);
    });
  if (Math.abs(x) < 6 && z < 1)
    c(3.1, oj?.go ? '旅の つづき・行き先' : '行き先を えらぶ', () => ((ojTb = 'go'), openPanel('oji')));
}

// ---- 水べの 釣り ---- この 部屋でだけ つれる 魚
// 桟橋や 水ぎわから、水のほうを むいていれば なげられる
function ttWater() {
  const H = HOMES[2],
    x = P.pos.x - H.x,
    z = P.pos.z - H.z,
    tx = TTP.x + 1.75,
    tz = TTP.z - 0.35;
  if (!ttPier(x, z) && (ttDeep(x, z) > 0.1 || ttE(x, z, 1.7) > 1)) return null;
  const d = hyp(tx - x, tz - z) || 1;
  if ((Math.sin(P.yaw) * (tx - x) + Math.cos(P.yaw) * (tz - z)) / d < 0.25) return null;
  return [H.x + tx, H.z + tz, roomM.position.y - 0.09];
}
const ttSh = (a, b, n = 5) => [
  // せなかの こうら: 大きな 六角の 板を ならべる
  part(sph(0.4, 30, 18), { c: a, t: b, p: [0, 0.14, -0.02], s: [0.95, 0.72, 1.18] }),
  part(tor(0.385, 0.05, 10, 40), { c: b, p: [0, 0.08, -0.02], r: [Math.PI / 2, 0, 0], s: [0.97, 1.2, 0.8] }),
  ...range(n).map((i) => {
    const w = (i / n) * TAU,
      r = 0.23;
    return part(cyl(0.115, 0.15, 0.05, 6), {
      c: b,
      t: '#ffffff',
      p: [Math.sin(w) * r, 0.36, Math.cos(w) * r * 1.2 - 0.02],
      r: [Math.cos(w) * 0.55, 0, -Math.sin(w) * 0.62],
    });
  }),
  part(cyl(0.12, 0.16, 0.05, 6), { c: b, t: '#ffffff', p: [0, 0.435, -0.02] }),
];
const ttTail = (c, t, z = -0.62, k = 1) =>
  LR((s) => part(sph(0.2 * k, 18, 12), { c, t, p: [0, s * 0.13 * k, z - 0.1 * k], r: [s * -0.55, 0, 0], s: [0.22, 0.62, 1.25] }));
Object.assign(FISHG, {
  // こうらを しょった 魚
  koura: (a, b) => [
    part(sph(0.4, 26, 18), { c: '#f0dca0', t: '#fff6da', s: [0.82, 0.72, 1.35] }),
    ...ttSh(a, b),
    ...ttTail('#e8c87a', '#fff0c0', -0.6),
    ...LR((s) =>
      part(sph(0.2, 16, 10), {
        c: '#e8c87a',
        t: '#fff0c0',
        p: [s * 0.42, -0.06, 0.12],
        r: [0, s * 0.7, s * -0.35],
        s: [1.2, 0.22, 0.62],
      }),
    ),
    ...eyes(0.19, 0.06, 0.46, 0.06),
  ],
  // 子ガメそっくりの 魚
  kogame: (a, b) => [
    ...ttSh(a, b, 5).map((g) => g.scale(0.88, 0.88, 0.88)),
    part(sph(0.34, 22, 14), { c: '#ffe9b0', p: [0, -0.02, 0], s: [0.95, 0.45, 1.15] }),
    part(sph(0.24, 24, 16), { c: '#8fcf7a', t: '#c9f0a8', p: [0, 0.08, 0.56] }),
    ...LR((s) => [
      part(sph(0.2, 18, 12), {
        c: '#8fcf7a',
        t: '#c9f0a8',
        p: [s * 0.46, -0.02, 0.26],
        r: [0, s * 0.6, s * -0.25],
        s: [1.35, 0.26, 0.6],
      }),
      part(sph(0.13, 16, 10), {
        c: '#8fcf7a',
        t: '#c9f0a8',
        p: [s * 0.33, -0.02, -0.4],
        r: [0, s * -0.7, 0],
        s: [1.3, 0.28, 0.6],
      }),
      part(sph(0.045, 10, 8), { c: '#ffb0b8', p: [s * 0.17, 0.02, 0.71] }),
    ]),
    ...ttTail('#8fcf7a', '#c9f0a8', -0.5, 0.7),
    ...eyes(0.11, 0.13, 0.74, 0.05),
  ],
  // はすの葉に ばけた エイ
  hasu: (a, b) => [
    part(cyl(0.62, 0.5, 0.09, 40), { c: a, t: b, s: [1, 1, 1] }),
    part(tor(0.6, 0.04, 8, 44), { c: b, p: [0, 0.04, 0], r: [Math.PI / 2, 0, 0] }),
    ...range(9).map((i) => {
      const w = (i / 9) * TAU + 0.35;
      return part(box(0.018, 0.02, 0.44), { c: b, p: [Math.sin(w) * 0.3, 0.052, Math.cos(w) * 0.3], r: [0, w, 0] });
    }),
    ...range(8).map((i) => {
      const w = (i / 8) * TAU;
      return part(sph(0.13, 14, 10), {
        c: '#ff9cc8',
        t: '#fff0f8',
        p: [Math.sin(w) * 0.13, 0.17, Math.cos(w) * 0.13 - 0.1],
        r: [Math.cos(w) * 0.55, 0, -Math.sin(w) * 0.55],
        s: [0.6, 1.25, 0.6],
      });
    }),
    part(sph(0.08, 14, 10), { c: '#ffd84d', k: 1.2, p: [0, 0.2, -0.1] }),
    ...limb([0, 0, -0.55], [0, 0.06, -1.05], 0.045, 0.02, a),
    ...eyes(0.15, 0.12, 0.5, 0.055),
  ],
  // おふろ気分の フグ。あたまに てぬぐい
  yuzu: (a, b) => [
    part(sph(0.46, 30, 20), { c: b, t: a, s: [1, 0.9, 1.02] }),
    ...LR((s) => [
      part(sph(0.13, 14, 10), { c: a, p: [s * 0.48, 0, 0], r: [0, s * 0.5, 0], s: [0.28, 0.8, 1] }),
      part(sph(0.07, 12, 8), { c: '#ff9c9c', p: [s * 0.3, -0.02, 0.36], s: [1, 0.7, 0.5] }),
    ]),
    part(box(0.4, 0.09, 0.3), { c: '#ffffff', p: [0, 0.44, 0.04], r: [0.08, 0.2, 0] }),
    part(box(0.42, 0.095, 0.06), { c: '#6fb8f5', p: [0.015, 0.443, 0.1], r: [0.08, 0.2, 0] }),
    part(tor(0.045, 0.02, 8, 18), { c: '#c8606a', p: [0, 0, 0.47] }),
    ...ttTail(a, b, -0.44, 0.8),
    ...eyes(0.17, 0.1, 0.4, 0.055),
  ],
  // 水草を まとった 魚
  mosa: (a, b) => [
    part(sph(0.34, 24, 16), { c: a, t: b, s: [0.7, 0.85, 1.5] }),
    ...range(7).flatMap((i) => {
      const z = 0.3 - i * 0.13;
      return LR((s) =>
        part(sph(0.15, 14, 9), {
          c: i % 2 ? a : '#7fc46a',
          t: '#d8f5a0',
          p: [s * (0.16 + (i % 3) * 0.03), 0.3 - Math.abs(i - 3) * 0.02, z],
          r: [-0.7, 0, s * -0.55],
          s: [0.3, 1.5 + (i % 3) * 0.3, 0.5],
        }),
      );
    }),
    ...range(4).flatMap((i) =>
      LR((s) =>
        part(sph(0.12, 12, 8), {
          c: '#5f9f5a',
          t: '#c4e890',
          p: [s * 0.16, -0.27, 0.2 - i * 0.17],
          r: [0.6, 0, s * 0.4],
          s: [0.3, 1.25, 0.5],
        }),
      ),
    ),
    ...ttTail('#6fb45f', '#d8f5a0', -0.58, 1.25),
    ...eyes(0.17, 0.08, 0.4, 0.06),
  ],
  // ちょうちんの ような まるい 灯りの 魚（夜）
  akari: (a, b) => [
    part(sph(0.4, 28, 20), { c: b, t: '#fff6c8', k: 1.45, s: [0.9, 1.06, 0.95] }),
    ...[-0.27, -0.09, 0.09, 0.27].map((y) =>
      part(tor(0.4 * Math.sqrt(1 - (y / 0.425) ** 2), 0.018, 8, 40), {
        c: a,
        p: [0, y, 0],
        r: [Math.PI / 2, 0, 0],
        s: [0.92, 0.97, 1],
      }),
    ),
    part(cyl(0.15, 0.19, 0.09, 24), { c: a, p: [0, 0.43, 0] }),
    part(cyl(0.19, 0.15, 0.09, 24), { c: a, p: [0, -0.43, 0] }),
    ...LR((s) =>
      part(sph(0.16, 14, 10), { c: a, t: '#ffb890', p: [s * 0.42, 0, -0.02], r: [0, s * 0.6, 0], s: [0.24, 0.8, 1.1] }),
    ),
    ...ttTail(a, '#ffb890', -0.42),
    ...eyes(0.15, 0.04, 0.35, 0.055),
  ],
  // ヌシ: カメの 体に ヘビの しっぽ
  genbu: (a, b) => [
    part(sph(0.4, 26, 18), { c: '#4f6f8a', t: '#a8cfe0', s: [0.9, 0.6, 1.3] }),
    ...ttSh(a, b, 6),
    ...range(5).map((i) =>
      part(cone(0.07, 0.2 - Math.abs(i - 2) * 0.03, 6), {
        c: '#ffe08a',
        k: 1.2,
        p: [0, 0.5 - Math.abs(i - 2) * 0.04, 0.3 - i * 0.16],
      }),
    ),
    part(sph(0.2, 24, 16), { c: '#4f6f8a', t: '#a8cfe0', p: [0, 0.1, 0.62], s: [0.95, 0.9, 1.15] }),
    ...LR((s) => [
      part(sph(0.22, 18, 12), {
        c: '#4f6f8a',
        t: '#a8cfe0',
        p: [s * 0.52, -0.05, 0.22],
        r: [0, s * 0.6, s * -0.2],
        s: [1.5, 0.24, 0.62],
      }),
      part(sph(0.15, 16, 10), {
        c: '#4f6f8a',
        t: '#a8cfe0',
        p: [s * 0.38, -0.05, -0.38],
        r: [0, s * -0.7, 0],
        s: [1.4, 0.26, 0.6],
      }),
      ...limb([s * 0.08, 0.16, 0.78], [s * 0.26, 0.26, 1.02], 0.02, 0.008, '#ffe08a'),
    ]),
    // ヘビの しっぽ
    ...range(14).map((i) => {
      const k = i / 13;
      return part(sph(0.1 - k * 0.025, 14, 10), {
        c: '#5fae7a',
        t: '#c8f0a0',
        p: [Math.sin(k * 5) * 0.2, 0.02 + k * k * 0.55, -0.5 - Math.sin(k * 2.3) * 0.5],
      });
    }),
    part(sph(0.11, 18, 12), { c: '#5fae7a', t: '#c8f0a0', p: [-0.19, 0.62, -0.78], s: [0.9, 0.8, 1.25] }),
    ...LR((s) => part(sph(0.026, 8, 6), { c: '#ffe08a', k: 1.5, p: [-0.19 + s * 0.065, 0.66, -0.69] })),
    ...eyes(0.1, 0.17, 0.78, 0.042),
  ],
});
Object.assign(FISH, {
  koura: [
    'コウラウオ',
    'kame',
    '',
    '',
    '',
    1,
    [12, 32],
    '#7f9a4f',
    '#d4e29a',
    'koura',
    'こうらを しょって いるのに、およぎは はやい',
  ],
  kogame: [
    'コガメウオ',
    'kame',
    'd',
    '',
    '',
    2,
    [10, 24],
    '#c98a4a',
    '#ffd89a',
    'kogame',
    '昼に つれる。じぶんは カメだと 思いこんでいる',
  ],
  hasu: [
    'ハスノハエイ',
    'kame',
    '',
    '',
    '',
    2,
    [30, 75],
    '#5fae62',
    '#b4e68c',
    'hasu',
    'はすの葉の ふりを して、水に うかんでいる',
  ],
  yuzu: ['ユアミフグ', 'kame', '', '', '', 3, [18, 45], '#ffb84a', '#fff4d0', 'yuzu', 'てぬぐいを のせて、いい湯だなの 顔'],
  mosa: ['モサモサウオ', 'kame', '', '', '', 3, [25, 60], '#4f9a5c', '#b8e88a', 'mosa', '水草だと 思って ひっぱったら、魚だった'],
  akari: [
    'アンドンウオ',
    'kame',
    'n',
    '',
    '',
    4,
    [20, 50],
    '#d8503f',
    '#ffd98a',
    'akari',
    '夜の 部屋を、ぽうっと てらしてくれる',
  ],
});
for (const k of ['koura', 'kogame', 'hasu', 'yuzu', 'mosa', 'akari']) FISH[k][10] += '（オジジの おうちで）';
for (const k of ['medaka', 'kingyo']) FISH[k][1] += ' kame';
WOW.akari = 'ぽうっ……。あかりが ともった！';
WOW.l_kame = 'カメと、ヘビ！？ ふたりで 1ぴき！？';
BOOKGOAL[BOOKGOAL.length - 1][0] = Object.keys(FISH).filter((k) => !isLeg(k) && !LUFISH[k]).length + Object.keys(CRIT).length;
