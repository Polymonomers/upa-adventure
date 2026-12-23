// 島から はなれすぎると出てくる、大きな魚。ごっくんと飲みこんで、もとの島のきしへ はきだす
let gulpF = null, // { g: 全体, up: 上あご, lo: 下あご, tail }
  gulpOut = 0, // はきだしたあと、もぐって帰るまでの秒数
  gulpWarn = 0,
  gulpSay = null;
function gulpFish() {
  if (gulpF) return gulpF;
  const A = '#2f6f96',
    B = '#1f4f78',
    W = '#f4efe0',
    R = '#d9566e',
    mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: T.DoubleSide }),
    lat = (P_, from = 0, len = TAU, n = 36) =>
      new T.LatheGeometry(
        P_.map(([r, y]) => new T.Vector2(r, y)),
        n,
        from,
        len,
      ).rotateX(Math.PI / 2),
    HEAD = [
      [4, 0],
      [4.02, 1.2],
      [3.85, 2.6],
      [3.4, 3.9],
      [2.8, 4.7],
    ],
    IN = HEAD.map(([r, y]) => [r - 0.22, y]),
    BODY = [
      [0.01, -8.4],
      [0.55, -8.2],
      [0.9, -7],
      [1.7, -5.4],
      [2.8, -3.6],
      [3.6, -1.8],
      [4, 0],
    ],
    half = (P_, up) => lat(P_, up ? Math.PI / 2 : -Math.PI / 2, Math.PI, 26),
    m = (L) => {
      const o = new T.Mesh(merge(L), mat);
      o.castShadow = true;
      return o;
    },
    lip = (up) => part(tor(2.8, 0.3, 10, 26, Math.PI), { c: '#ff9aa8', p: [0, 0, 4.7], r: [0, 0, up ? 0 : Math.PI] }),
    g = new T.Group(),
    q = new T.Group();
  q.add(
    m([
      part(half(BODY, 1), { c: A, t: B }),
      part(half(BODY, 0), { c: W, t: '#cfe0e2' }),
      part(sph(3.7, 24, 14), { c: '#7a2438', p: [0, 0, -0.6], s: [1, 1, 0.12] }), // のどの おく
      part(cone(1.5, 3.4, 12), { c: '#ff9a3c', t: '#ffc870', p: [0, 4.7, -1.6], r: [-0.7, 0, 0], s: [0.22, 1, 1] }),
      ...[-1, 1].flatMap((s) => [
        part(sph(1.7, 16, 10), {
          c: '#ff9a3c',
          t: '#ffc870',
          p: [s * 4.5, -1.2, -0.8],
          s: [1, 0.16, 0.6],
          r: [0, s * 0.5, -s * 0.45],
        }),
        ...[0, 1, 2].map((i) =>
          part(sph(0.42 - i * 0.07, 10, 8), {
            c: '#8fd0e0',
            p: [s * (3.05 - i * 0.45), 2.25 - i * 0.1, -1.4 - i * 1.35],
            s: [0.5, 0.7, 1],
          }),
        ),
      ]),
    ]),
  );
  const up = new T.Group(),
    lo = new T.Group(),
    tail = new T.Group();
  up.add(
    m([
      part(half(HEAD, 1), { c: A, t: B }),
      part(half(IN, 1), { c: R }),
      lip(1),
      ...[-1, 1].flatMap((s) => [
        part(sph(0.98, 20, 14), { c: '#ffffff', p: [s * 3.4, 2.5, 2.1], s: [0.55, 1, 1], r: [0, 0, s * 0.63] }),
        part(sph(0.6, 16, 12), { c: '#1f1a2b', p: [s * 3.76, 2.76, 2.3], s: [0.4, 1, 1], r: [0, 0, s * 0.63] }),
        part(sph(0.2, 8, 6), { c: '#fff', k: 1.6, p: [s * 3.9, 3.08, 2.55] }),
        part(sph(0.6, 12, 8), { c: '#ff9ab0', p: [s * 3.75, 0.75, 2.2], s: [0.35, 0.6, 1] }),
      ]),
      ...[-2, -1, 0, 1, 2].map((i) =>
        part(cone(0.24, 0.55, 8), {
          c: '#fffdf2',
          p: [Math.sin(i * 0.5) * 2.6, Math.cos(i * 0.5) * 2.6 - 0.2, 4.65],
          r: [Math.PI, 0, 0],
        }),
      ),
    ]),
  );
  lo.add(
    m([
      part(half(HEAD, 0), { c: W, t: '#dfe9e4' }),
      part(half(IN, 0), { c: R }),
      lip(0),
      part(sph(1.5, 16, 10), { c: '#ff8fa3', p: [0, -2.6, 2.4], s: [1, 0.35, 1.5] }),
    ]),
  );
  tail.position.z = -7.9;
  tail.add(
    m(
      [-1, 1].map((s) =>
        part(sph(2, 16, 10), { c: '#ff9a3c', t: '#ffc870', p: [0, s * 1.5, -1.2], s: [0.14, 1, 0.6], r: [s * 0.6, 0, 0] }),
      ),
    ),
  );
  q.add(up, lo, tail);
  g.add(q);
  g.rotation.order = 'YXZ';
  g.visible = false;
  scene.add(g);
  return (gulpF = { g, up, lo, tail });
}
// 口のひらき 0-1
const mouth = (f, k) => {
  f.up.rotation.x = -0.5 * k;
  f.lo.rotation.x = 0.75 * k;
};
// もといた島の、いちばん近いきし
function gulpShore(x, z) {
  const c = hyp(x - ISLE.x, z - ISLE.z) < hyp(x, z) && seaOpen() ? ISLE : { x: 0, z: 0 },
    d = hyp(x - c.x, z - c.z),
    ux = (x - c.x) / d,
    uz = (z - c.z) / d;
  for (let r = d; r > 0; r -= 3) {
    const X = c.x + ux * r,
      Z = c.z + uz * r;
    if (height(X, Z) > 1.1 && slopeAt(X, Z) < 0.55 && height(X - ux * 6, Z - uz * 6) > 0.9) {
      let o = r;
      while (o < r + 90 && height(c.x + ux * o, c.z + uz * o) > -2.2) o += 2;
      return { p: V3(X, height(X, Z), Z), f: V3(c.x + ux * (o + 6), 0, c.z + uz * (o + 6)), ux, uz };
    }
  }
  const [X, Z] = landNear(c.x, c.z + 100);
  return { p: V3(X, height(X, Z), Z), f: V3(X, 0, Z + 30), ux: 0, uz: 1 };
}
const seaEdge = (x, z) => (seaOpen() ? Math.max(Math.abs(x), Math.abs(z)) - 930 : hyp(x, z) - 598);
function startGulp() {
  const p = P.pos,
    s = gulpShore(p.x, p.z);
  if (ta) endTA();
  closePanel();
  P.ride = { gulp: 1, t: 0, s, from: s.p.clone(), a: V3(p.x, p.y, p.z), yaw: Math.atan2(-s.ux, -s.uz), st: 0 };
  P.vel.set(0, 0, 0);
  P.swim = P.surf = P.glide = P.ground = false;
  gulpOut = 0;
  board.visible = bubble.visible = false;
  $('#hud').hidden = true;
  $('#toast').innerHTML = '';
  Snd.play('no');
}
function stepGulp(dt, t) {
  const r = P.ride,
    f = gulpFish(),
    p = P.pos,
    s = r.s,
    was = r.t;
  r.t += dt;
  const at = (x) => was < x && r.t >= x,
    q = f.g.position,
    turn = (y, k) => (Cam.yaw += (((y - Cam.yaw + Math.PI * 5) % TAU) - Math.PI) * Math.min(1, dt * k));
  Cam.idle = 0;
  Cam.zoom = 0;
  Cam.pitch = lerp(Cam.pitch, 0.16, Math.min(1, dt * 4));
  f.tail.rotation.y = Math.sin(t * 9) * 0.4;
  let anim = { speed: 0.5, swim: true };
  if (r.t < 1.25) {
    // うしろの海から、口をあけて とびだす
    turn(r.yaw + 1.35, 5);
    const top = Math.max(r.a.y, 0),
      k = r.t / 1.25;
    p.set(r.a.x, lerp(r.a.y, top, Math.min(1, k * 2)) + Math.sin(t * 22) * 0.04, r.a.z);
    q.set(p.x, lerp(-24, top - 2.2, k * k), p.z);
    f.g.rotation.set(-Math.PI / 2, r.yaw, 0);
    f.g.visible = true;
    mouth(f, Math.min(1, k * 3));
    P.yaw += dt * 9; // あわてる
    anim = { speed: 1.6, swim: r.a.y < 1, air: r.a.y >= 1, vy: 1 };
    if (Math.random() < 0.7)
      puff(V3(p.x + (Math.random() - 0.5) * 8, 0.1, p.z + (Math.random() - 0.5) * 8), 2, ['#fff', '#cdf4ff'], {
        s: 2,
        vy: 4 + k * 5,
        g: 9,
        sz: 0.4,
      });
  } else if (r.t < 3.1) {
    // ぱくっ。弧をえがいて海へ
    const k = (r.t - 1.25) / 1.85,
      top = Math.max(r.a.y, 0);
    if (at(1.25)) {
      hero.g.visible = false;
      if (pet) petG.visible = false;
      Snd.play('splash');
      Snd.note(120, 0, 0.35, 0.2, 'sine', 50);
      puff(V3(p.x, 0.3, p.z), 40, ['#fff', '#cdf4ff'], { s: 8, vy: 11, g: 13, sz: 0.5 });
    }
    mouth(f, Math.max(0, 1 - k * 7));
    f.g.rotation.x = -Math.PI / 2 + Math.PI * Math.min(1, k * 1.15);
    q.x = r.a.x + Math.sin(r.yaw) * 22 * k;
    q.z = r.a.z + Math.cos(r.yaw) * 22 * k;
    q.y = lerp(top - 2.2, -16, k) + Math.sin(Math.PI * Math.min(1, k * 1.05)) * 12;
    p.set(q.x, Math.max(0.5, q.y), q.z);
    if (at(2.55)) {
      Snd.play('splash');
      puff(V3(q.x, 0.3, q.z), 60, ['#fff', '#cdf4ff'], { s: 11, vy: 12, g: 13, sz: 0.6 });
    }
    if (at(2.75)) $('#belly').className = 'on';
  } else if (r.t < 5.6) {
    // おなかのなか。暗いあいだに、きしまで運ぶ
    if (at(3.2)) Snd.note(200, 0, 0.3, 0.16, 'sine', 70);
    if (at(4.2)) Snd.note(170, 0, 0.4, 0.16, 'sine', 60);
    if (r.t > 3.4 && !r.st) {
      r.st = 1;
      p.copy(s.f).setY(1);
      q.copy(s.f).setY(-7);
      f.g.rotation.set(0, r.yaw, 0);
      Cam.yaw = r.yaw + 2.05;
      Cam.pitch = 0.2;
      stepCam(0, 1);
      cullSectors(p, ql.far);
    }
    if (at(5)) $('#belly').className = '';
    if (r.st) q.y = lerp(-7, -0.6, clamp((r.t - 4.8) / 0.8));
  } else if (r.t < 6.1) {
    // 息をすって……
    const k = (r.t - 5.6) / 0.5;
    q.y = -0.6 + Math.sin(k * Math.PI) * 0.7;
    f.g.rotation.x = -0.22 * k;
    mouth(f, k * 0.15);
  } else {
    // ぺっ！
    const T_ = 1.35,
      k = Math.min(1, (r.t - 6.1) / T_);
    if (at(6.1)) {
      hero.g.visible = true;
      Snd.play('dbl');
      Snd.play('splash');
      puff(V3(q.x + Math.sin(r.yaw) * 6, 1.6, q.z + Math.cos(r.yaw) * 6), 34, ['#fff', '#cdf4ff', '#a8e6ff'], {
        s: 7,
        vy: 6,
        g: 10,
        sz: 0.4,
      });
    }
    mouth(f, Math.max(0.05, 1 - Math.max(0, k - 0.45) * 2));
    const x0 = s.f.x + Math.sin(r.yaw) * 5,
      z0 = s.f.z + Math.cos(r.yaw) * 5;
    p.set(lerp(x0, s.p.x, k), lerp(1.2, s.p.y, k) + Math.sin(k * Math.PI) * 6.5, lerp(z0, s.p.z, k));
    P.yaw = r.yaw;
    anim = { speed: 0, air: true, vy: 6 - k * 12 };
    hero.g.rotation.x = k < 1 ? k * TAU * 2 : 0;
    if (Math.random() < 0.6) puff(p, 1, ['#a8e6ff', '#fff'], { s: 0.8, vy: 0.5, g: 6 });
    if (k >= 1) {
      endGulp();
      P.pos.copy(s.p);
      P.vel.set(0, 0, 0);
      hero.sqv = -5;
      puff(s.p, 16, ['#fff', '#e9e2cf', '#a8e6ff'], { s: 3.5, vy: 2 });
      Snd.play('step');
      petSnap();
      gulpOut = 3;
      gulpSay = 2.6;
      toast('ぺっ！ 大きな魚に つれもどされちゃった');
      save(1);
    }
  }
  hero.g.position.copy(p);
  hero.g.rotation.y = P.yaw;
  U.hero.value.copy(p);
  hero.animate(dt, anim);
  P.biome = 'sea';
}
function endGulp() {
  if (P.ride?.gulp) P.ride = null;
  $('#belly').className = '';
  $('#hud').hidden = false;
  hero.g.visible = true;
  hero.g.rotation.x = 0;
  if (pet) petG.visible = true;
}
// 毎コマ: 沖に出ると、背びれの影がついてくる
function stepShark(dt, t) {
  if (P.ride?.gulp) return;
  if (gulpSay && (gulpSay -= dt) <= 0) {
    gulpSay = null;
    toast(seaOpen() ? 'この先は、大きな魚の なわばりみたい' : 'となりの島へは、空に虹がかかったら わたれるようになるよ');
  }
  if (gulpOut > 0) {
    // はきだしたあと、口をとじて もぐっていく
    const f = gulpFish();
    gulpOut -= dt;
    mouth(f, Math.max(0, 0.1 * (gulpOut - 2)));
    f.g.rotation.x = lerp(f.g.rotation.x, 0.25, Math.min(1, dt * 2));
    f.g.position.y -= dt * (gulpOut < 1.9 ? 4.5 : 0.3);
    f.tail.rotation.y = Math.sin(t * 7) * 0.4;
    if (gulpOut <= 0) f.g.visible = false;
    return;
  }
  const p = P.pos,
    e = P.room || P.ride ? -999 : seaEdge(p.x, p.z);
  if (e < -52 || height(p.x, p.z) > -2) {
    if (gulpF) gulpF.g.visible = false;
    if (e < -80) gulpWarn = 0;
    return;
  }
  if (e > 0 && !talk.on && !shoot && !P.fish && $('#get').hidden) return startGulp();
  const f = gulpFish(),
    k = clamp((e + 52) / 52),
    a = t * 0.75,
    R = lerp(30, 11, k);
  if (!gulpWarn) {
    gulpWarn = 1;
    toast('なにか 大きなかげが ついてくる…！ 島へ もどったほうが よさそう');
    Snd.note(90, 0, 0.9, 0.16, 'triangle', 70);
    Snd.note(95, (Snd.x?.currentTime || 0) + 0.9, 0.9, 0.16, 'triangle', 70);
  }
  f.g.visible = true;
  mouth(f, 0);
  f.g.position.set(p.x + Math.cos(a) * R, -5.1 + Math.sin(t * 1.3) * 0.4, p.z - Math.sin(a) * R);
  f.g.rotation.set(0, a + Math.PI, 0);
  f.tail.rotation.y = Math.sin(t * 5) * 0.35;
}
