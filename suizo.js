// すいぞくかんの中: ガラスのトンネルから、つった魚を ほんものの大きさで見る
'use strict';
const AQMAX = 12,
  AQ = V3(0, 430, 2300);
let aqG = null,
  aqF = []; // 泳いでいる魚 { k, m, ... }
const aqPick = () => {
  const L = Object.keys(FISH).filter((k) => S.book[k] && k != 'u_ningyo'),
    p = S.px.aq.filter((k) => L.includes(k));
  return p.length ? p : L.sort((a, b) => S.book[b] - S.book[a]).slice(0, AQMAX);
};
function buildAq() {
  aqG = new T.Group();
  aqG.position.copy(AQ);
  const box_ = new T.BoxGeometry(190, 74, 190, 1, 8, 1),
    n = box_.attributes.position,
    col = [],
    a = C('#0f5f94'),
    b = C('#7fdcf4'),
    q = new T.Color();
  for (let i = 0; i < n.count; i++) q.copy(a).lerp(b, clamp(n.getY(i) / 74 + 0.5) ** 1.5), col.push(q.r, q.g, q.b);
  box_.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const wall = new T.Mesh(box_, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }));
  wall.position.y = 34;
  const sand = new T.PlaneGeometry(190, 190, 40, 40).rotateX(-Math.PI / 2),
    p = sand.attributes.position,
    r = rng(5);
  for (let i = 0; i < p.count; i++)
    p.setY(i, Math.abs(p.getX(i)) < 6 ? -1.2 : Math.sin(p.getX(i) * 0.13) * 1.1 + Math.cos(p.getZ(i) * 0.11) * 1.2 - 0.6);
  sand.computeVertexNormals();
  const L = [];
  for (let i = 0; i < 90; i++) {
    const s = r() < 0.5 ? -1 : 1,
      x = s * (8 + r() ** 1.6 * 70),
      z = (r() - 0.5) * 150,
      y = -1.4,
      k = 0.8 + r() * 1.6,
      c = ['#ff7a9a', '#ffb03a', '#c87af0', '#ff8a5a', '#4ad0c0'][(r() * 5) | 0],
      m = (r() * 4) | 0;
    if (m == 0)
      for (let j = 0; j < 6; j++)
        L.push(
          part(cyl(0.12 * k, 0.26 * k, (1.3 + r()) * k, 7), {
            c,
            t: tn(c, 0.4),
            p: [x + Math.cos(j) * 0.5 * k, y + 0.7 * k, z + Math.sin(j) * 0.5 * k],
            r: [Math.sin(j) * 0.5, 0, -Math.cos(j) * 0.5],
          }),
        );
    else if (m == 1) L.push(part(sph(0.9 * k, 14, 10), { c, t: tn(c, 0.3), p: [x, y + 0.3 * k, z], s: [1.2, 0.8, 1.1] }));
    else if (m == 2)
      for (let j = 0; j < 5; j++)
        L.push(
          part(cone(0.18 * k, (2.4 + r() * 2) * k, 5), {
            c: '#2f9a6a',
            t: '#a8e88a',
            p: [x + (r() - 0.5) * 1.4, y + 1.4 * k, z + (r() - 0.5) * 1.4],
            r: [(r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3],
          }),
        );
    else
      L.push(
        part(sph(1.3 * k, 9, 7), { c: '#6a7f94', t: '#a8bccb', p: [x, y + 0.3 * k, z], r: [r(), r(), r()], s: [1.3, 0.8, 1] }),
      );
  }
  const W = [
    part(box(7.4, 0.35, 74), { c: '#3f6f8a', t: '#7fb0c8', p: [0, -0.18, 0] }),
    ...LR((s) => [
      part(box(0.5, 0.5, 74), { c: '#f0f8ff', p: [s * 3.7, 0.1, 0] }),
      ...range(12).map((i) => part(sph(0.12, 8, 6), { c: '#ffe8a0', k: 1.6, p: [s * 3.3, 0.06, -33 + i * 6] })),
    ]),
    ...range(10).map((i) => part(tor(4.1, 0.13, 6, 28, Math.PI), { c: '#f0f8ff', p: [0, 0.2, -36 + i * 8] })),
    part(box(9, 5, 0.4), { c: '#2f5f7a', p: [0, 2.2, -37.4] }),
    part(box(9, 5, 0.4), { c: '#2f5f7a', p: [0, 2.2, 37.4] }),
    part(box(2.4, 3.2, 0.2), { c: '#ffe8a0', k: 1.4, p: [0, 1.6, 37.1] }),
  ];
  const glass = new T.Mesh(
    new T.CylinderGeometry(4.05, 4.05, 74, 26, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, 0.2, 0),
    new T.MeshBasicMaterial({ color: '#d8f6ff', transparent: true, opacity: 0.09, side: T.DoubleSide, depthWrite: false }),
  );
  const ray = new T.Mesh(
    merge(
      range(7).map((i) =>
        part(cyl(1.5 + (i % 3), 6 + (i % 2) * 3, 60, 14), {
          c: '#ffffff',
          p: [-50 + i * 17, 34, -40 + ((i * 53) % 90)],
          r: [0.14, 0, 0.2],
        }),
      ),
    ),
    new T.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.05, depthWrite: false, fog: false }),
  );
  aqG.add(
    wall,
    new T.Mesh(sand, M_('#f0dcae', { r: 1 })),
    new T.Mesh(merge(L), propMat),
    new T.Mesh(merge(W), propMat),
    glass,
    ray,
  );
  scene.add(aqG);
}
function fillAq() {
  for (const f of aqF.splice(0)) for (const m of f.m) aqG.remove(m), m.geometry.dispose();
  let big = 0;
  aqPick().forEach((k, i) => {
    const cm = S.book[k],
      len = Math.min(64, TANK_LEN(cm)),
      s = i % 2 ? 1 : -1,
      n = len < 1.6 ? 7 : len < 3.4 ? 3 : 1,
      f = { k, cm, len, m: [], a: i * 1.9, sp: clamp(3.4 / Math.sqrt(Math.max(1, len)), 0.9, 2.4) };
    // 小さい魚は ガラスのそばを むれで、大きい魚は 遠くと頭の上を ゆったりと
    if (len < 3.4) Object.assign(f, { x: s * ((len < 0.8 ? 6.3 : 7.8) + (i % 3) * 0.9), y: 2 + (i % 4) * 1.1, z: ((i * 11) % 44) - 22, rx: 2.2, rz: 11 });
    else if (len < 11) Object.assign(f, { x: s * (15 + len * 0.5), y: 5 + (i % 3) * 3, z: 0, rx: 6 + len * 0.4, rz: 26 });
    else
      Object.assign(f, { x: 0, y: 13 + len * 0.24 + big++ * 8, z: 0, rx: 26 + len * 0.45, rz: 34 + len * 0.3 }),
        (f.y = Math.min(f.y, 54));
    const g = sized(k, len);
    for (let j = 0; j < n; j++) {
      const m = new T.Mesh(j ? g.clone() : g, propMat);
      aqG.add(m);
      f.m.push(m);
    }
    aqF.push(f);
  });
}
function enterAq() {
  const n = Object.keys(FISH).filter((k) => S.book[k]).length;
  if (!n)
    return say('すいぞくかん', ['まだ、魚が いません。', 'つりで つった魚が、ほんものの大きさで ここに やってきます。'], null);
  if (P.mt) mountOff();
  if (!aqG) buildAq();
  fillAq();
  aqG.visible = true;
  P.ride = { tw: stepAq, aq: 1, from: P.pos.clone(), t: 0 };
  P.pos.set(AQ.x, AQ.y, AQ.z + 24);
  P.vel.set(0, 0, 0);
  P.yaw = Math.PI;
  Cam.yaw = 0;
  Cam.pitch = 0.05;
  Cam.zoom = 0;
  dropStick();
  $('#hud').classList.add('bal', 'aq');
  $('#hud').hidden = false;
  $('#aqh').hidden = false;
  if (P2.on) p2snap();
  petSnap();
  stepCam(0, 1);
  const d = Math.floor(nowS() / 86400);
  if (S.town.aq != d) {
    S.town.aq = d;
    S.pearls += n * 4;
    Snd.play('win');
    toast(`${n}しゅるいの魚を 見に、お客さんが いっぱい！ きょうの入場料 しんじゅ ${n * 4}`);
    save(1);
  } else toast('ようこそ、すいぞくかんへ！');
}
function leaveAq() {
  if (aqG) aqG.visible = false;
  if (muG) muG.visible = false;
  if (luG) luG.visible = false;
  $('#aqs').hidden = false;
  $('#aqh').hidden = true;
  if (!P.ride?.aq) return;
  P.pos.copy(P.ride.from);
  P.ride = null;
  P.vel.set(0, 0, 0);
  $('#hud').classList.remove('bal', 'aq');
  $('#hud').hidden = false;
  P.biome = biomeAt(P.pos.x, P.pos.z);
  petSnap();
  if (P2.on) p2snap();
  stepCam(0, 1);
  hud();
}
const _aq = new T.Vector3(),
  _aq2 = new T.Vector3();
function stepAq(dt, t) {
  const busy = panel || talk.on;
  let ix = 0,
    iy = 0;
  if (!busy) {
    ix = (K.KeyD || (K.ArrowRight && !P2.on) ? 1 : 0) - (K.KeyA || (K.ArrowLeft && !P2.on) ? 1 : 0) + In.x + GP[0].x;
    iy = (K.KeyW || (K.ArrowUp && !P2.on) ? 1 : 0) - (K.KeyS || (K.ArrowDown && !P2.on) ? 1 : 0) + In.y + GP[0].y;
  }
  const l = Math.max(1, hyp(ix, iy)),
    c = Math.cos(Cam.yaw),
    s = Math.sin(Cam.yaw),
    vx = ((c * ix - s * iy) / l) * 7.5,
    vz = ((-s * ix - c * iy) / l) * 7.5,
    e = 1 - Math.exp(-dt * 10);
  P.vel.set(lerp(P.vel.x, vx, e), 0, lerp(P.vel.z, vz, e));
  P.pos.x = clamp(P.pos.x + P.vel.x * dt, AQ.x - 2.9, AQ.x + 2.9);
  P.pos.z = clamp(P.pos.z + P.vel.z * dt, AQ.z - 33, AQ.z + 33);
  P.pos.y = AQ.y;
  const v = hyp(P.vel.x, P.vel.z);
  if (v > 0.4) {
    const d = ((Math.atan2(P.vel.x, P.vel.z) - P.yaw + Math.PI * 7) % TAU) - Math.PI;
    P.yaw += d * (1 - Math.exp(-dt * 11));
  }
  P.ground = true;
  P.glide = P.swim = false;
  P.biome = 'city';
  P.sky = 0;
  bubble.visible = false;
  hero.g.position.copy(P.pos);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(P.pos);
  hero.animate(dt, { speed: v / 8.5, dance: P.dance > 0 });
  if (P.dance > 0) P.dance -= dt;
  for (const f of aqF) {
    const w = (f.sp * (f.len < 3.4 ? 1 : 1.7)) / Math.max(f.rx, f.rz);
    f.m.forEach((m, j) => {
      const a = f.a + t * w * 1.6 + j * (f.len < 1.6 ? 0.16 : 0.28),
        o = j ? Math.sin(j * 2.4) * (0.5 + f.len * 0.4) : 0;
      m.position.set(
        f.x + Math.cos(a) * (f.rx + o),
        f.y + Math.sin(a * 2 + j) * (f.len < 3.4 ? 0.5 : 1.4) + (j ? Math.cos(j * 1.7) * 0.5 : 0),
        f.z + Math.sin(a) * (f.rz + o),
      );
      m.rotation.set(
        0,
        Math.atan2(-Math.sin(a) * f.rx, Math.cos(a) * f.rz) + Math.sin(t * (7 / (1 + f.len * 0.16)) + j) * 0.13,
        0,
      );
    });
  }
  // カメラの まん中に近い魚の名前
  if (tick % 10 == 4) {
    cam.getWorldDirection(_aq2);
    let b = null,
      bd = 0.86;
    for (const f of aqF)
      for (const m of f.m) {
        const d = _aq.copy(m.position).add(AQ).sub(cam.position).normalize().dot(_aq2) + Math.min(0.05, f.len * 0.002);
        if (d > bd) (bd = d), (b = f);
      }
    const m = b && (b.cm >= 100 ? `${(b.cm / 100).toFixed(1)}m` : `${b.cm}cm`);
    $('#aqn').innerHTML = b
      ? `${esc(FISH[b.k][0])}<small>${m}${b.cm > 60 ? `・うぱの ${(b.cm / 60).toFixed(b.cm > 600 ? 0 : 1)}ばい` : ''}</small>`
      : '';
  }
}
MORE.aq = (b) => {
  const L = Object.keys(FISH)
      .filter((k) => S.book[k] && k != 'u_ningyo')
      .sort((x, y) => S.book[y] - S.book[x]),
    p = S.px.aq;
  b.innerHTML = `<h2>泳がせる魚</h2><p>${p.length ? `${p.length} / ${AQMAX}ひき えらんでいます。` : `いまは「おまかせ」。大きい順に ${AQMAX}しゅるいまで 泳いでいます。`}</p><button class="btn sub" id="aqa">おまかせに もどす</button><div class="grid">${L.map((k) => `<button class="it" data-k="${k}" aria-pressed="${p.includes(k)}"><canvas data-x="${k}" width="160" height="160"></canvas><b>${FISH[k][0]}</b><small>${S.book[k]} cm</small></button>`).join('')}</div>`;
  $('#aqa').onclick = () => ((S.px.aq = []), fillAq(), Snd.play('ui'), save(1), redraw());
  for (const e of b.querySelectorAll('[data-k]'))
    e.onclick = () => {
      const k = e.dataset.k,
        i = p.indexOf(k);
      if (i >= 0) p.splice(i, 1);
      else if (p.length >= AQMAX) return toast(`いちどに 泳げるのは ${AQMAX}しゅるいまで`);
      else p.push(k);
      Snd.play('ui');
      fillAq();
      save(1);
      redraw();
    };
  thumbQ = [...b.querySelectorAll('[data-x]')];
};
function bindAq() {
  $('#aqo').onclick = () => (Snd.play('ui'), closePanel(), leaveAq());
  $('#aqs').onclick = () => (Snd.play('ui'), openPanel('aq'));
}
