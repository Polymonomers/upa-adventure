'use strict';
// 電池と 動きの軽さ: 見えないものを 描かない、うごきが ないときは 描く回数を へらす
let lastIn = 0; // さいごに さわった時こく
for (const t of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'])
  addEventListener(
    t,
    (e) => {
      if (t != 'pointermove' || e.buttons) lastIn = performance.now();
    },
    { capture: true, passive: true },
  );
const camWas = new T.Vector3();
// いま、画面が うごいているか
function busyNow(now) {
  const mv = camWas.distanceToSquared(cam.position) > 1e-5;
  camWas.copy(cam.position);
  return (
    mv ||
    now - lastIn < 4000 ||
    hyp(P.vel.x, P.vel.z) > 0.2 ||
    !P.ground ||
    !!(P.ride || P.fish || P.dance > 0 || race || ta || ag || Yume.on || G.mini || talk.on || placing || tidy || shoot || P2.on)
  );
}
// 1秒に 何回 すすめるか と、そのうち 何回に1回 描くか
function pace(now) {
  const top = perf.from || perf.up == 'probe' ? 60 : ql.hz,
    rest = !MOBILE && !document.hasFocus(); // ほかの画面を さわっているあいだ
  if (rest) return { f: 30, d: 2, ok: false };
  if (panel && G.playing && !ag) return { f: 30, d: now - lastIn < 900 ? 1 : 6, ok: false };
  if (!G.playing) return { f: 30, d: 1, ok: false };
  const b = busyNow(now);
  return { f: b ? top : Math.min(top, 20), d: 1, ok: b };
}
// ---- 家の中では、外の世界を 描かない ----
const hidC = new WeakMap();
// 地上にしか ない ものか（部屋は y=300 より上に ある）
function lowOnly(c) {
  if (c.isLight || c.isPoints || c === sky) return false;
  if (c === water || c === terrainG || grass.includes(c)) return true;
  if (c.position.y > 250) return false;
  if (c.position.lengthSq() > 1) return true;
  let v = hidC.get(c);
  if (v == null) {
    const s = c.isInstancedMesh ? c.boundingSphere : c.isMesh && c.frustumCulled && c.geometry.boundingSphere;
    if (c.isGroup) {
      const b = new T.Box3().setFromObject(c);
      v = !b.isEmpty() && b.max.y < 250;
      if (b.isEmpty()) return false;
    } else if (s) v = s.center.y + s.radius < 250;
    else return false;
    hidC.set(c, v);
  }
  return v;
}
function renderWorld() {
  const all = scene.children;
  if (indoor()) scene.children = all.filter((c) => c.visible && !lowOnly(c));
  else cullGrass();
  try {
    post.render(scene, cam, ql.bloom);
  } finally {
    scene.children = all;
  }
}
// ---- 影: 描き直すのは 多くても 1秒に 32回（立ち止まっているときは 12回） ----
let shT = 0;
function shadowDue() {
  const now = performance.now(),
    gap = now - lastIn > 4000 && hyp(P.vel.x, P.vel.z) < 0.2 ? 80 : 26;
  if (sun.castShadow && sun.shadow.map && !G.manual && now - shT < gap) return false;
  shT = now;
  return true;
}
// ---- 草: カメラに うつる 区画だけ ----
const grF = new T.Frustum(),
  grM = new T.Matrix4(),
  grS = new T.Sphere();
function cullGrass() {
  grF.setFromProjectionMatrix(grM.multiplyMatrices(cam.projectionMatrix, grM.copy(cam.matrixWorld).invert()));
  const u = U.hero.value,
    wr = (v, R) => (((v % (2 * R)) + 2 * R) % (2 * R)) - R;
  for (const G_ of grass) {
    if (!G_.visible) continue;
    const { R, w } = G_.userData;
    for (const m of G_.children) {
      // 区画の まんなか。はしで 反対がわへ まわりこむ区画は、遠すぎて 草の高さが 0 か、両がわを たしかめる
      const x = wr(m.userData.x - u.x, R),
        z = wr(m.userData.z - u.z, R),
        h = w / 2;
      let on = false;
      for (const ax of Math.abs(x) + h > R ? [x, x - Math.sign(x) * 2 * R] : [x])
        for (const az of Math.abs(z) + h > R ? [z, z - Math.sign(z) * 2 * R] : [z]) {
          if (on || hyp(Math.max(0, Math.abs(ax) - h), Math.max(0, Math.abs(az) - h)) > R) continue;
          grS.center.set(u.x + ax, height(u.x + ax, u.z + az) + 0.5, u.z + az);
          grS.radius = h * 1.42 + 7;
          on = grF.intersectsSphere(grS);
        }
      m.visible = on;
    }
  }
}
const grassN = (G_, n) => {
  for (const m of G_.children) m.geometry.instanceCount = Math.round((m.userData.n * n) / G_.userData.n);
};
