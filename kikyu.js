// ききゅうの空の旅。目的地へ じっさいに飛んでいき、好きな所におりられる
'use strict';
const BSC = 1.9, // 乗るときの大きさ（のりばに つないであるときは 1）
  BSP = [17, 42]; // ふつうの速さと、おいかぜの速さ
let bal = null, // 気球のモデル
  balAt = null, // おりた場所に とめてある気球 { x, y, z, col }
  balUI = false,
  flyPin = null; // 地図でえらんだ場所
const skyW = { c: [], s: [], b: [] }; // 雲、星、鳥
function makeBal() {
  const m = new T.Group(),
    g = (...p) => {
      const o = new T.Mesh(merge(p), propMat);
      o.castShadow = true;
      m.add(o);
      return o;
    };
  g(
    ...balloonP().map((q) => q.rotateY(0.785)), // つなが 顔にかからない向き
    part(cyl(0.2, 0.26, 0.24, 10), { c: '#8a8f9c', t: '#d3d8e2', p: [0, 3, 0] }),
    part(tor(0.76, 0.06, 6, 24), { c: '#7a4f33', p: [0, 1.25, 0], r: [Math.PI / 2, 0, 0] }),
    ...range(4).map((i) =>
      part(sph(0.17, 8, 6), {
        c: '#c8b48a',
        t: '#efe0bc',
        p: [Math.cos(i * 1.571 + 0.78) * 0.82, 0.85, Math.sin(i * 1.571 + 0.78) * 0.82],
        s: [1, 1.35, 1],
      }),
    ),
    ...range(10).map((i) =>
      part(cone(0.16, 0.34, 4), {
        c: ['#ffd34d', '#8fd8ff', '#ff9cc0'][i % 3],
        p: [Math.cos(i * 0.628) * 2.62, 5.2, Math.sin(i * 0.628) * 2.62],
        r: [Math.PI, 0, 0],
      }),
    ),
  );
  m.fire = g(
    part(sph(0.17, 10, 8), { c: '#ffb03a', t: '#fff2b0', k: 1.8, p: [0, 3.35, 0], s: [1, 2.1, 1] }),
    part(sph(0.1, 8, 6), { c: '#fff6d0', k: 2, p: [0, 3.25, 0], s: [1, 2, 1] }),
  );
  m.fire.castShadow = false;
  m.visible = false;
  scene.add(m);
  // 空でであうもの
  const cloudG = range(2).map((k) =>
      merge(
        range(6).map((i) =>
          part(sph(2.2 - Math.abs(i - 2.5) * 0.42, 10, 7), {
            c: '#eef6ff',
            t: '#ffffff',
            k: 1.45,
            p: [(i - 2.5) * 1.9, (i * (k + 2)) % 3 ? 0.5 : 0, ((i * 7 + k) % 3) - 1],
            s: [1.1, 0.72, 1],
          }),
        ),
      ),
    ),
    starG = merge([part(star(0.75, 0.26), { c: '#ffd34d', t: '#fff3b0', k: 1.5 })]),
    wing = [-1, 1].map((s) =>
      merge([part(sph(0.5, 8, 5), { c: '#ffffff', t: '#cfe4f2', p: [s * 0.5, 0, 0], s: [1.2, 0.1, 0.42] })]),
    ),
    body = merge([
      part(sph(0.26, 9, 7), { c: '#ffffff', s: [0.9, 0.8, 1.9] }),
      part(cone(0.08, 0.24, 6), { c: '#ffb13a', p: [0, 0, 0.58], r: [Math.PI / 2, 0, 0] }),
    ]),
    put_ = (L, o) => ((o.visible = false), scene.add(o), L.push(o));
  for (let i = 0; i < 12; i++) put_(skyW.c, new T.Mesh(cloudG[i % 2], propMat));
  for (let i = 0; i < 8; i++) put_(skyW.s, new T.Mesh(starG, propMat));
  for (let i = 0; i < 5; i++) {
    const o = new T.Group();
    o.add(new T.Mesh(body, propMat), new T.Mesh(wing[0], propMat), new T.Mesh(wing[1], propMat));
    put_(skyW.b, o);
  }
  return m;
}
const hideSky = () => {
  for (const k in skyW) for (const o of skyW[k]) o.visible = false;
};
const homeBal = () => S.town.b.find((b) => b.k == 'kikyu');
const balPort = () => {
  const b = homeBal();
  return b && { x: TOWN.x + b.x, y: townY() + 0.45, z: TOWN.z + b.z, b };
};
function clearBal() {
  if (!balAt) return;
  const l = HASH.get(hkey(balAt.x, balAt.z));
  l?.splice(l.indexOf(balAt.col), 1);
  balAt = null;
  if (bal && !P.ride?.bal) bal.visible = false;
}

// ---- おりられる所をさがす ----
const freeAt = (x, z, r) => {
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      for (const c of HASH.get(hkey(x + i * 8, z + j * 8)) || []) if (hyp(c.x - x, c.z - z) < c.r + r) return false;
  return true;
};
function flatAt(x, z, r) {
  const h = height(x, z);
  if (h < 0.35 || Math.abs(ground(x, z, h + 4) - h) > 0.3 || inHouse(x, h + 1, z)) return false;
  for (let i = 0; i < 6; i++) {
    const q = height(x + Math.cos(i * 1.047) * r, z + Math.sin(i * 1.047) * r);
    if (q < 0.2 || Math.abs(q - h) > r * 0.6) return false;
  }
  return freeAt(x, z, r);
}
function landSpot(x, z, R = 26) {
  for (let r = 0; r <= R; r += 2)
    for (let i = 0, n = Math.max(1, Math.round(r * 1.6)); i < n; i++) {
      const u = x + Math.cos((i / n) * TAU) * r,
        v = z + Math.sin((i / n) * TAU) * r;
      if (hyp(u - TOWN.x, v - TOWN.z) < 59) continue; // 町では「のりば」に おりる
      if (flatAt(u, v, 2.2) && stepOut(u, v)) return V3(u, height(u, v), v);
    }
  return null;
}
function stepOut(x, z, a0 = 0) {
  for (const r of [3.4, 4.6, 6])
    for (let i = 0; i < 12; i++) {
      const u = x + Math.sin(a0 + i * 0.524) * r,
        v = z + Math.cos(a0 + i * 0.524) * r,
        h = height(u, v);
      if (h > 0.3 && Math.abs(h - height(x, z)) < 1.8 && !inHouse(u, h + 1, v) && freeAt(u, v, 0.6)) return V3(u, h + 0.1, v);
    }
  return null;
}

// ---- 行き先をえらぶ ----
const flyList = () =>
  ways
    .map((w, i) => ({ w, i }))
    .filter(
      ({ w, i }) =>
        !dimOf(w.x) &&
        !w.sky &&
        w.y > -0.2 &&
        (seaOpen() || !nearIsle(w.x, w.z, 360)) &&
        (S.way[i] || !/さんちょう|山頂|おうち/.test(w.n)) &&
        (i != TOWNWAY || balAt),
    );
const flySec = (x, z) => Math.round((hyp(x - P.pos.x, z - P.pos.z) / BSP[0] + 12) / 5) * 5;
const flyT = (s) => (s < 60 ? `${s}びょう` : `${+(s / 60).toFixed(1)}分`);
function openFly(b) {
  flyPin = null;
  P.flyB = b || null;
  openPanel('fly');
}
MORE.fly = (b) => {
  const L = flyList(),
    y = [0, 1, 3].filter((i) => !i || seaOpen());
  b.innerHTML = `<h2>ききゅうで 空の旅</h2><p>けしきを見ながら、じっさいに飛んでいきます。地図をタッチすると、花のない所にも おりられます。</p>${
    y.length > 1
      ? `<div class="slots">${y.map((i) => `<button data-v="${i}" aria-pressed="${VIEWS[i] == mapV()}">${VIEWS[i][0]}</button>`).join('')}</div>`
      : ''
  }<canvas id="big" width="800" height="800"></canvas>${
    flyPin
      ? `<button class="btn" id="fgo">「${esc(flyPin.n)}」へ しゅっぱつ（やく${flyT(flySec(flyPin.x, flyPin.z))}）</button>`
      : '<p class="fhint">地図か、下の場所を えらんでね</p>'
  }<button class="btn sub" id="ffree">行き先をきめずに さんぽ飛行</button><h2>行ける場所</h2><div class="slots">${L.map(({ w, i }) => `<button data-w="${i}" aria-pressed="${flyPin?.i == i}">${esc(w.n)}${S.way[i] ? '' : '<em class="nw">はじめて</em>'}</button>`).join('')}</div>`;
  drawBig();
  const c = $('#big'),
    [, mx, mz, R] = mapV(),
    k = 400 / R;
  if (flyPin) {
    const g = c.getContext('2d'),
      X = (x, z) => [(x - mx + R) * k, (z - mz + R) * k],
      [a0, a1] = X(P.pos.x, P.pos.z),
      [q0, q1] = X(flyPin.x, flyPin.z);
    g.setLineDash([14, 12]);
    g.lineWidth = 6;
    g.strokeStyle = '#fff';
    g.beginPath();
    g.moveTo(a0, a1);
    g.lineTo(q0, q1);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(q0, q1, 17, 0, TAU);
    g.fillStyle = '#ff5f8a';
    g.fill();
    g.stroke();
  }
  const pick = (p) => {
    flyPin = p;
    Snd.play('ui');
    redraw();
  };
  for (const e of b.querySelectorAll('[data-v]')) e.onclick = () => ((mapI = +e.dataset.v), Snd.play('ui'), redraw());
  for (const e of b.querySelectorAll('[data-w]'))
    e.onclick = () => {
      const w = ways[+e.dataset.w];
      if (seaOpen()) mapI = nearIsle(w.x, w.z, 330) == nearIsle(P.pos.x, P.pos.z, 330) ? mapI : 3;
      pick({ x: w.x, z: w.z, n: w.n, i: +e.dataset.w });
    };
  c.onclick = (e) => {
    const r = c.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width - 0.5) * 2 * R + mx,
      z = ((e.clientY - r.top) / r.height - 0.5) * 2 * R + mz,
      n = L.find(({ w }) => hyp(w.x - x, w.z - z) < R * 0.055);
    if (n) return pick({ x: n.w.x, z: n.w.z, n: n.w.n, i: n.i });
    if (!seaOpen() && nearIsle(x, z, 360)) return toast('あの島へは、まだ風が とどかないみたい');
    const s = landSpot(x, z, 34);
    if (!s) return toast('そこには おりられないよ。陸の たいらな所を えらんでね');
    pick({ x: s.x, z: s.z, n: BIOME_NAME[biomeAt(s.x, s.z)] || 'えらんだ場所' });
  };
  if (flyPin) $('#fgo').onclick = () => fly(flyPin);
  $('#ffree').onclick = () => fly(null);
};

// ---- とぶ ----
function fly(to) {
  if (P.mt) mountOff();
  closePanel();
  bal ??= makeBal();
  const p = balAt || balPort();
  if (!p) return;
  const o = V3(p.x, p.y, p.z),
    parked = !!balAt;
  clearBal();
  bal.position.copy(o);
  bal.visible = true;
  bal.scale.setScalar(parked ? BSC : 1);
  P.ride = {
    tw: stepFly,
    bal: 1,
    ph: 'fill',
    t: 0,
    from: P.pos.clone(),
    to: to && { ...to },
    v: V3(),
    vy: 0,
    alt: 44,
    hand: 0,
    fast: 0,
    up: 0,
    got: 0,
    seen: {},
    s0: bal.scale.x,
    yaw: to ? Math.atan2(to.x - o.x, to.z - o.z) : P.yaw,
  };
  Cam.pitch = 0.3;
  // 出発した場所は、案内しない
  ways.forEach((w, i) => hyp(w.x - o.x, w.z - o.z) < 80 && (P.ride.seen[i] = 1));
  Cam.zoom = 0;
  Cam.idle = 9;
  dropStick();
  balHud(true);
  skyW.c.forEach((c, i) => skyPut(c, o, i * 0.52, 30 + ((i * 37) % 130), 26 + ((i * 11) % 34)));
  for (const s of skyW.s) s.visible = false;
  toast('ボーーッ！ ききゅうが ふくらむよ');
  Snd.play('dbl');
}
const skyPut = (c, o, a, r, y) => {
  c.position.set(o.x + Math.sin(a) * r, o.y + y, o.z + Math.cos(a) * r);
  c.rotation.y = a * 3;
  c.visible = true;
};
function balHud(on) {
  balUI = on;
  $('#hud').classList.toggle('bal', on);
  $('#hud').hidden = false;
  $('#bal').hidden = !on;
  In.held = In.dive = false;
  if (!on) hideSky();
}
function balTxt() {
  const r = P.ride,
    d = r.to && Math.round(hyp(r.to.x - bal.position.x, r.to.z - bal.position.z));
  $('#balt').textContent =
    r.ph == 'fill'
      ? 'しゅっぱつ じゅんび中'
      : r.ph == 'land'
        ? 'ゆっくり おりるよ'
        : r.to
          ? `${r.to.n}まで ${d}m`
          : 'さんぽ飛行　スティックで すきな方へ';
  $('#balh').textContent =
    `高さ ${Math.max(0, Math.round(bal.position.y - Math.max(0, height(bal.position.x, bal.position.z))))}m　ほし ${r.got}`;
  $('#balf').setAttribute('aria-pressed', !!r.fast);
  for (const q of ['#balf', '#bald', '#balu', '#baln']) $(q).disabled = r.ph != 'fly';
}
function goDown(x, z, arrive) {
  const r = P.ride,
    h = balPort();
  // 町の上からは、のりばへ もどる
  if (h && hyp(x - TOWN.x, z - TOWN.z) < 66) {
    r.sp = V3(h.x, h.y, h.z);
    r.home = 1;
  } else r.sp = landSpot(x, z, arrive ? 44 : 26);
  if (!r.sp) {
    toast(height(x, z) < 0.3 ? 'ここは 水の上。陸の上で おりてね' : 'ここには おりられないよ。もう少し ひらけた所でね');
    if (arrive) r.to = null;
    return;
  }
  r.ph = 'land';
  Snd.play('ui');
}
const _bv = new T.Vector3();
function stepFly(dt, t) {
  const r = P.ride,
    o = bal.position;
  r.t += dt;
  let burn = 0;
  if (r.ph == 'fill') {
    const u = clamp(r.t / 1.8),
      s = lerp(r.s0, BSC, 1 - (1 - u) ** 3);
    bal.scale.set(s * (1 + Math.sin(r.t * 9) * 0.02 * (1 - u)), s, s);
    burn = 1;
    if (r.t > 1.9) {
      r.ph = 'fly';
      Snd.play('win');
      toast(r.to ? `「${r.to.n}」へ しゅっぱーつ！` : 'しゅっぱーつ！ 風にのって、どこへ行こう？');
    }
  } else if (r.ph == 'fly') burn = flyMove(r, o, dt, t);
  else if (landMove(r, o, dt)) return;
  const w = ((r.yaw - bal.rotation.y + Math.PI * 5) % TAU) - Math.PI,
    tilt = clamp(hyp(r.v.x, r.v.z) / 42) * 0.09;
  bal.rotation.set(0, bal.rotation.y + w * Math.min(1, dt * 1.4), 0);
  bal.rotateX(tilt + Math.sin(t * 0.9) * 0.012);
  bal.rotateZ(Math.sin(t * 0.7) * 0.02);
  bal.fire.visible = burn > 0 || t % 5 < 0.7;
  bal.fire.scale.set(1, 0.8 + Math.random() * 0.5, 1);
  // かごに のる
  const y = bal.rotation.y,
    f = P2.on ? 0.55 : 0.1;
  tw_seat(dt, o.x + Math.sin(y) * f, o.y + 0.98 * bal.scale.y, o.z + Math.cos(y) * f, y, Math.sin(r.t * 0.35) > 0.93);
  P.vel.set(r.v.x, 0, r.v.z);
  P.ground = P.glide = false;
  P.sky = 0;
  P.biome = biomeAt(o.x, o.z);
  bubble.visible = false;
  stepAir(r, o, dt, t);
  if (tick % 6 == 0) balTxt();
}
function flyMove(r, o, dt, t) {
  let ix =
      (K.KeyD || (K.ArrowRight && !P2.on) ? 1 : 0) -
      (K.KeyA || (K.ArrowLeft && !P2.on) ? 1 : 0) +
      In.x +
      GP[0].x +
      (P2.on ? P2.In.x : 0),
    iy =
      (K.KeyW || (K.ArrowUp && !P2.on) ? 1 : 0) -
      (K.KeyS || (K.ArrowDown && !P2.on) ? 1 : 0) +
      In.y +
      GP[0].y +
      (P2.on ? P2.In.y : 0);
  const l = hyp(ix, iy),
    sp = BSP[r.fast],
    d = r.to ? hyp(r.to.x - o.x, r.to.z - o.z) : 0;
  let wx, wz;
  if (l > 0.12) {
    // カメラの向きに あわせて動く
    const k = sp / Math.max(1, l),
      c = Math.cos(Cam.yaw),
      s = Math.sin(Cam.yaw);
    wx = (c * ix - s * iy) * k;
    wz = (-s * ix - c * iy) * k;
    r.hand = 2.5; // 手をはなすと、しばらくして 目的地へ もどる
  } else if (r.to && (r.hand -= dt) <= 0) {
    const k = Math.min(sp, 4 + d * 0.32) / Math.max(d, 0.1);
    wx = (r.to.x - o.x) * k;
    wz = (r.to.z - o.z) * k;
    if (d < 5) return goDown(r.to.x, r.to.z, 1), 0;
  } else {
    // 風まかせ
    const a = r.yaw + Math.sin(t * 0.13) * 0.25;
    wx = Math.sin(a) * 3.4;
    wz = Math.cos(a) * 3.4;
  }
  // 世界のはしと、まだ行けない島からは、風で おしもどされる
  const far = Math.max(Math.abs(o.x), Math.abs(o.z)) > 930,
    shut = !seaOpen() && nearIsle(o.x, o.z, 380);
  if (far || shut) {
    const cx = shut ? ISLE.x : 0,
      cz = shut ? ISLE.z : 0,
      k = ((shut ? 1 : -1) * 16) / Math.max(1, hyp(o.x - cx, o.z - cz));
    wx = (o.x - cx) * k;
    wz = (o.z - cz) * k;
    if (!r.wind) toast(shut ? 'つよい むかい風！ この先へは、まだ行けないみたい' : 'この先は、風が つよすぎるみたい');
    r.wind = 1;
  } else r.wind = 0;
  // そらの小島は よける
  for (const [x, y, z, R] of SKY) {
    const q = hyp(o.x - x, o.z - z);
    if (q < R + 12 && Math.abs(o.y + 6 - y) < 22) {
      wx += ((o.x - x) / Math.max(q, 0.1)) * 26;
      wz += ((o.z - z) / Math.max(q, 0.1)) * 26;
    }
  }
  const e = 1 - Math.exp(-dt * 0.9);
  r.v.x = lerp(r.v.x, wx, e);
  r.v.z = lerp(r.v.z, wz, e);
  const up = K.Space || r.up > 0 || GP[0].a,
    dn = K.KeyC || K.ControlLeft || r.up < 0 || GP[0].dive;
  r.alt = clamp(r.alt + ((up ? 1 : 0) - (dn ? 1 : 0)) * dt * 16, 9, 95);
  // 先の山も見て、ぶつからない高さをとぶ
  const v = hyp(r.v.x, r.v.z);
  let g = 0;
  for (const q of [0, 1, 2.2, 3.6, 5.2]) g = Math.max(g, height(o.x + r.v.x * q, o.z + r.v.z * q));
  const ty = g + r.alt + Math.sin(t * 0.5) * 0.8,
    vy = clamp((ty - o.y) * 0.5, -7, 9 + r.fast * 7);
  r.vy = lerp(r.vy, vy, 1 - Math.exp(-dt * 1.6));
  o.x += r.v.x * dt;
  o.z += r.v.z * dt;
  o.y = Math.max(o.y + r.vy * dt, height(o.x, o.z) + Math.min(6, r.t * 2));
  if (v > 4.5) r.yaw = Math.atan2(r.v.x, r.v.z);
  return r.vy > 1.6 || up ? 1 : 0;
}
function landMove(r, o, dt) {
  const e = 1 - Math.exp(-dt * 1.3),
    d = hyp(r.sp.x - o.x, r.sp.z - o.z),
    k = Math.min(16, d * 0.9) / Math.max(d, 0.01);
  r.v.x = lerp(r.v.x, (r.sp.x - o.x) * k, 1 - Math.exp(-dt * 3));
  r.v.z = lerp(r.v.z, (r.sp.z - o.z) * k, 1 - Math.exp(-dt * 3));
  o.x += r.v.x * dt;
  o.z += r.v.z * dt;
  // 真上に来るまでは、低くなりすぎない
  const lo = Math.max(r.sp.y, d > 1.2 ? Math.max(r.sp.y, height(o.x, o.z)) + Math.min(12, d) : r.sp.y),
    h = o.y - lo;
  r.vy = lerp(r.vy, h > 0 ? -clamp(h * 0.8, 1.1, 11) : 4, e * 2);
  o.y = Math.max(lo - (d > 1.2 ? 9 : 0), o.y + r.vy * dt);
  if (o.y - r.sp.y < 0.04 && d < 1.2) {
    flyEnd(r);
    return true;
  }
  return false;
}
function flyEnd(r) {
  const p = r.sp;
  bal.position.copy(p);
  bal.rotation.set(0, bal.rotation.y, 0);
  bal.fire.visible = false;
  P.ride = null;
  hero.g.rotation.x = 0;
  const a = r.home ? homeBal().a : bal.rotation.y,
    q = r.home ? V3(p.x + Math.sin(a) * 5, townY() + 0.1, p.z + Math.cos(a) * 5) : stepOut(p.x, p.z, a) || r.from;
  P.pos.copy(q);
  P.vel.set(0, 0, 0);
  P.yaw = Cam.yaw = Math.atan2(q.x - p.x, q.z - p.z); // うしろに 気球が見える向き
  Cam.pitch = 0.2;
  if (r.home) bal.visible = false;
  else balAt = { x: p.x, y: p.y, z: p.z, col: addCollider(p.x, p.z, 1.6, p.y + 3) };
  balHud(false);
  petSnap();
  if (P2.on) p2snap();
  puff(V3(p.x, p.y + 0.4, p.z), 30, ['#fff', '#efe0bc', '#dfeefa'], { s: 5, vy: 2 });
  Snd.play('win');
  P.dance = 1.5;
  toast(
    (r.home
      ? '町の のりばに もどったよ！'
      : `「${r.to?.n || BIOME_NAME[P.biome] || 'ここ'}」に とうちゃく！ ききゅうは ここで まっているよ`) +
      (r.got ? ` あつめた ほし ${r.got}こ` : ''),
  );
  hud();
  save(1);
}
// 雲と鳥と、あつめられる星
function stepAir(r, o, dt, t) {
  const a = Math.atan2(r.v.x, r.v.z),
    v = hyp(r.v.x, r.v.z),
    fx = Math.sin(a),
    fz = Math.cos(a);
  for (const c of skyW.c) {
    c.position.x += dt * 1.2;
    if (hyp(c.position.x - o.x, c.position.z - o.z) > 175)
      skyPut(c, o, a + (Math.random() - 0.5) * 2, 130 + Math.random() * 40, -12 + Math.random() * 34);
    if (c.position.y < height(c.position.x, c.position.z) + 9) c.position.y += dt * 12;
  }
  if (r.ph == 'fly' && r.t > 6)
    skyW.s.forEach((s, i) => {
      const x = s.position.x - o.x,
        z = s.position.z - o.z;
      if (s.visible && hyp(x, z, s.position.y - o.y - 5) < 7.5) {
        s.visible = false;
        r.got++;
        S.pearls++;
        puff(s.position, 14, ['#ffe27a', '#fff', '#ffb3d0'], { s: 4 });
        Snd.play('got');
        $('#pn').textContent = S.pearls;
      }
      if ((!s.visible || x * fx + z * fz < -22 || hyp(x, z) > 190) && v > 7) {
        // 進む先に、すこし よりみちすると取れる所へ
        s.visible = r.got < 40;
        const q = 70 + i * 13 + Math.random() * 20,
          w = Math.sin(r.t * 0.35 + i * 0.3) * 13;
        s.position.set(o.x + fx * q + fz * w, o.y + 5 + Math.sin(i * 1.1 + r.t) * 3, o.z + fz * q - fx * w);
        s.position.y = Math.max(s.position.y, height(s.position.x, s.position.z) + 8);
      }
      s.rotation.y = t * 1.8 + i;
    });
  // 鳥のむれが、ときどき ならんで飛ぶ
  const on = r.ph == 'fly' && r.t > 9 && (r.t - 9) % 40 < 24,
    k = clamp((((r.t - 9) % 40) - 0) / 4) - clamp((((r.t - 9) % 40) - 20) / 4);
  skyW.b.forEach((b, i) => {
    b.visible = on;
    if (!on) return;
    const n = i - 2,
      side = 13 + Math.abs(n) * 1.2 + (1 - k) * 60,
      back = Math.abs(n) * 2.2 - 6;
    _bv.set(
      o.x + fz * side + fx * (n * 2.2 - back),
      o.y + 6 + Math.sin(t * 1.3 + i) * 0.5,
      o.z - fx * side + fz * (n * 2.2 - back),
    );
    b.position.copy(_bv);
    b.rotation.y = a;
    const f = Math.sin(t * 9 + i * 1.3) * 0.7;
    b.children[1].rotation.z = -f;
    b.children[2].rotation.z = f;
  });
  if (on && !r.bird) (r.bird = 1), toast('わたり鳥が いっしょに飛んでくれるよ！');
  // 下に見える場所
  if (r.ph == 'fly' && tick % 20 == 3)
    ways.forEach((w, i) => {
      if (r.seen[i] || dimOf(w.x) || w.sky || w.y < -0.2 || w === ways[r.to?.i] || hyp(w.x - o.x, w.z - o.z) > 65) return;
      r.seen[i] = 1;
      toast(`下に「${w.n}」が見えるよ！`);
    });
}
// 毎コマ: とめてある気球と、のりばの気球
function stepBal(dt, t) {
  if (balUI && !P.ride?.bal) balHud(false), bal && !balAt && (bal.visible = false);
  if (!balAt || P.ride?.bal) return;
  bal.visible = !indoor();
  bal.scale.setScalar(BSC);
  bal.position.set(balAt.x, balAt.y, balAt.z);
  bal.rotation.x = Math.sin(t * 0.8) * 0.02;
  bal.rotation.z = Math.sin(t * 0.63) * 0.025;
  bal.fire.visible = t % 6 < 0.8;
  // はなれすぎたら、町へ もどっていく
  if (tick % 30 == 11 && !P.room && hyp(balAt.x - P.pos.x, balAt.z - P.pos.z) > 170) {
    clearBal();
    toast('ききゅうは、町の のりばへ もどったよ');
  }
}
function balNear(c, D) {
  if (balAt && !P.room) c(D(balAt.x, balAt.y, balAt.z) - 1.6, 'ききゅうに のる', () => openFly());
}
function bindBal() {
  const hold = (q, v) => {
    const e = $(q),
      off = () => P.ride?.bal && (P.ride.up = 0);
    e.addEventListener('pointerdown', (d) => {
      d.preventDefault();
      try {
        e.setPointerCapture(d.pointerId);
      } catch (_) {}
      if (P.ride?.bal) P.ride.up = v;
    });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(k, off);
  };
  hold('#balu', 1);
  hold('#baln', -1);
  $('#balf').onclick = () => {
    const r = P.ride;
    if (!r?.bal) return;
    r.fast ^= 1;
    Snd.play('ui');
    toast(r.fast ? 'おいかぜに のった！ びゅーん！' : 'のんびり いこう');
    balTxt();
  };
  $('#bald').onclick = () => P.ride?.ph == 'fly' && goDown(bal.position.x, bal.position.z);
}
