'use strict';
// ペロンの おなかの 中の 世界: はすの葉の 池。食べた ものが すんでいる
DIM.hara = { x: -7000, z: 0, r: 27 };
DSKY.hara = '#ffb4a8';
BIOME_NAME.hara = 'ペロンの おなかの中';
const HX = DIM.hara.x,
  // はすの葉（なかまの すみか）
  HLE = [
    [-7.5, -4.5],
    [7.2, -5.2],
    [-10, 2],
    [10.2, 1.6],
    [-4, -11],
    [4.4, -11.6],
    [-14.5, -4],
    [14.6, -4.6],
    [-7, 9],
    [7.4, 8.6],
    [0, -18],
    [-12.5, -13],
  ],
  haraH = () => -2.6,
  inHara = () => dimOf(P.pos.x) == 'hara';
let haR = null, // いま ならべてある なかま
  haK = '';
function buildHara() {
  const g = (DG.hara = new T.Group()),
    dome = new T.Mesh(
      new T.SphereGeometry(44, 48, 30),
      new T.ShaderMaterial({
        side: T.BackSide,
        fog: false,
        vertexShader:
          'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 p;void main(){float r=.5+.5*sin(p.y*26.+sin(atan(p.x,p.z)*5.)*.7);vec3 c=mix(vec3(1.,.66,.62),vec3(1.,.9,.8),smoothstep(-.1,.95,p.y));c=mix(c,c*.95,r*.55);gl_FragColor=vec4(c*c,1.);}',
      }),
    ),
    fl = new T.Mesh(new T.CircleGeometry(44, 60).rotateX(-Math.PI / 2), M_('#ff9f9a', { r: 1 }));
  g.position.x = HX;
  fl.position.y = -2.6;
  g.add(dome, fl);
  // 空の 口（出口）
  const ga = new T.Group(),
    sk = new T.Mesh(new T.CircleGeometry(5.8, 48), new T.MeshBasicMaterial({ color: '#bfeaff', fog: false }));
  sk.scale.y = 0.5;
  ga.add(new T.Mesh(tor(6, 0.6, 16, 70).scale(1, 0.5, 1), M_('#ff8095', { r: 0.5, e: 0.15 })), sk);
  ga.position.set(0, 9.5, -36);
  ga.rotation.x = 0.25;
  g.add(ga);
  const sh = new T.Shape();
  sh.moveTo(0, 0);
  sh.absarc(0, 0, 1, 0.2, TAU - 0.2, false);
  sh.lineTo(0, 0);
  const G1 = merge([
      part(
        new T.ExtrudeGeometry(sh, {
          depth: 0.05,
          bevelEnabled: true,
          bevelSize: 0.05,
          bevelThickness: 0.05,
          bevelSegments: 3,
          curveSegments: 44,
        }).rotateX(-Math.PI / 2),
        { c: '#5fbf72', t: '#a8e27a' },
      ),
    ]),
    lm = M_('#ffffff', { v: 1, r: 0.7 }),
    leaf = (x, z, r, a) => {
      const m = new T.Mesh(G1, lm);
      m.position.set(x, 0.08, z);
      m.scale.set(r, 2, r);
      m.rotation.y = a;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      platforms.push({ x: HX + x, z, y: 0.3, r: r * 0.97 });
    };
  leaf(0, 2, 5.4, 0.9);
  HLE.forEach(([x, z], i) => leaf(x, z, 2.7 + (i % 3) * 0.25, i * 1.3));
  const pt = (n, r, t, h, o) =>
      range(n).map((i) => {
        const a = (i / n) * TAU + o;
        return part(sph(0.5, 16, 12), {
          c: '#ff9fc4',
          t: '#ffffff',
          p: [Math.sin(a) * r, h, Math.cos(a) * r],
          s: [0.6, 1.2, 0.28],
          r: [t, a, 0, 'YXZ'],
        });
      }),
    LG = merge([
      ...pt(8, 0.55, 0.95, 0.35, 0),
      ...pt(6, 0.3, 0.4, 0.55, 0.5),
      part(sph(0.24, 14, 10), { c: '#ffd34d', p: [0, 0.45, 0] }),
    ]);
  for (const [x, z, s] of [
    [-19, -11, 2],
    [20, -13, 2.3],
    [-19, 9, 1.8],
    [20, 8, 1.7],
  ]) {
    const m = new T.Mesh(LG, lm);
    m.position.set(x, 0.1, z);
    m.scale.setScalar(s);
    g.add(m);
  }
  scene.add(g);
}
function haraLight() {
  const f = scene.fog;
  U.cloud.value = -2;
  U.dusk.value = U.night.value = U.rainbow.value = 0;
  sky.visible = false;
  f.color.set('#ffb9a6');
  scene.background = f.color;
  f.density = U.fogD.value = 0.004;
  U.hor.value.set('#ffe0d0');
  U.zen.value.set('#8fe6dc');
  hemi.color.set('#fff0e6');
  hemi.groundColor.set('#ffb09a');
  hemi.intensity = 1.5;
  sun.color.set('#fff0e0');
  sun.intensity = 1.5;
  sun.position.set(sun.target.position.x + 30, sun.target.position.y + 90, sun.target.position.z + 34);
  lamp.intensity = Math.min(lamp.intensity, 2);
}
// なかまを ならべる
function haraSet() {
  const p = S.per,
    k = JSON.stringify([p.in, p.d]);
  if (haR && haK == k) return;
  haK = k;
  haR?.forEach((m) => DG.hara.remove(m));
  haR = p.in.map(([k, n], i) => {
    const m = perFood(k, n, { ki: 4, ishi: 2.4, hana: 2.2, sakana: 1.7, tori: 1.8, hotaru: 1.6 }[k]),
      g = new T.Group(),
      b = new T.Mesh(star(0.3, 0.12), M_('#ffe27a', { e: 0.9 }));
    b.position.y = m.userData.h + 0.8;
    b.visible = !(p.g & (1 << i));
    m.position.y = m.userData.y0;
    g.add(m, b);
    g.position.set(HLE[i][0], 0.3, HLE[i][1]);
    g.rotation.y = Math.atan2(-HLE[i][0], 4 - HLE[i][1]);
    Object.assign(g.userData, { k, m, b, i });
    DG.hara.add(g);
    return g;
  });
}
function haraStep(dt, t) {
  if (!inHara() || !DG.hara) return;
  const p = S.per;
  if (p.d != townDay()) (p.d = townDay()), (p.g = 0);
  haraSet();
  for (const g of haR) {
    const { k, m, b, i } = g.userData,
      w = t + i * 1.7;
    if (k == 'sakana') {
      const a = w * 0.7;
      g.position.set(HLE[i][0] + Math.cos(a) * 4, -0.5 + Math.max(0, Math.sin(w * 1.5)) * 1.8, HLE[i][1] + Math.sin(a) * 4);
      g.rotation.y = -a;
    } else if (k == 'tori') m.position.y = m.userData.y0 + Math.abs(Math.sin(w * 3)) * 0.35;
    else if (k == 'hotaru') m.position.y = m.userData.y0 + 1 + Math.sin(w * 1.4) * 0.3;
    else m.scale.setScalar(m.userData.s * (1 + Math.sin(w * 1.6) * 0.015));
    b.rotation.y = w * 2;
    const x = HX + g.position.x,
      z = g.position.z,
      r = k == 'sakana' ? 3 : 2.5;
    if (!b.visible || perMv || (hyp(x - P.pos.x, z - P.pos.z) > r && !p2near(x, 0.3, z, r))) continue;
    b.visible = false;
    p.g |= 1 << i;
    const at = V3(x, 1.6, z);
    puff(at, 18, ['#fff', '#ffe27a', '#ffc4e6'], { s: 3, vy: 3 });
    perGot(perMat(PFD[k][2]), at);
    perGot('pearl', at);
    Snd.play('pearl');
    dnSay(haR.every((q) => !q.userData.b.visible) ? 'きょうの おみやげ、ぜんぶ もらった！' : 'おみやげを もらった！');
    save(1);
  }
}
// ---- 出入り ---- もも色の まくで つつむ
function haraFade(go) {
  const f = $('#fade');
  perMv = 1;
  f.style.transition = 'opacity .35s';
  f.style.background = '#ff9fa8';
  perIn(0.35, () => fade(1));
  perIn(0.85, go);
  perIn(1.1, () => fade(0));
  perIn(1.6, () => ((f.style.background = f.style.transition = ''), (perMv = 0)));
}
function haraMove(x, y, z, yaw) {
  P.pos.set(x, y, z);
  P.vel.set(0, 0, 0);
  P.swim = false;
  P.yaw = yaw;
  Cam.yaw = yaw + Math.PI;
  Cam.pitch = 0.28;
  P.biome = biomeAt(x, z);
  petSnap();
  if (P2.on) p2snap();
  stepCam(0, 1);
  cullSectors(P.pos, ql.far);
}
function perEnter(m) {
  if (m.lk || m.pw > 0 || perMv) return;
  if (m.fl > 0 || !P.ground || P.swim) return toast('地面の 上で とまってから、入ろう');
  if (G.mini || bs || ta || race || P.room || P.fish) return toast('いまは 入れないよ');
  if (aw) awStopAll();
  if (DNX) denEnd();
  m.den.jt = 1;
  Snd.note(300, 0, 0.3, 0.12, 'sine', 800);
  dnSay('ぱっくん！');
  haraFade(() => {
    S.per.b = [P.pos.x, P.pos.y, P.pos.z].map((v) => +v.toFixed(2));
    mountOff(1);
    if (!DG.hara) buildHara();
    haraMove(HX, 0.5, 4, Math.PI);
    save(1);
    toast(
      S.per.in.length
        ? `食べた ものが ${S.per.in.length}こ すんでいる！ 星の ついた 子に 近づくと、1日1回 おみやげを くれるよ`
        : 'まだ だれも いないみたい。「ぺろん」で なにか 食べると、ここに すみつくよ',
    );
  });
}
function perExit() {
  if (perMv) return;
  Snd.note(260, 0, 0.3, 0.14, 'sine', 900);
  haraFade(() => {
    const [x, y, z] = S.per.b;
    haraMove(x, Math.max(y, footing(x, z, y + 1)) + 0.2, z, P.yaw);
    mountUp('x_per');
    if (P.mt) P.mt.den.jt = 0.9;
    perIn(0.6, () => P.mt?.k == 'x_per' && (P.mt.den.jt = 0));
    save(1);
  });
}
const perNear = (c) => {
  if (inHara() && !perMv) c(1.5, '外へ ぴょーん', perExit);
};
