'use strict';
// 伝説の生きもの 7体（ライ・クララ・モクモ・ミラ・エルム・カナデ・オジジ）の 会い方と 能力
const DEN = {
  x_rai: {
    mk: 'mkRai',
    n: '雷獣 ライ',
    say: [
      '「ぴりっ！ ……見つかっちゃった。ぼくの 雷に、3回も おいつくなんて！」',
      '「いつも ひとりで あそんでたんだ。みんな、雷が こわいって にげちゃうから」',
      '「ねえ、いっしょに 走ろう！ 木の上も、屋根の上も、ぴかっと ひとっとびだよ！」',
    ],
  },
  x_cla: {
    mk: 'mkClara',
    n: 'クラーケンの子 クララ',
    say: [
      '「ぷはっ！ どうして いつも わかるの！？ ……すごい すごーい！」',
      '「わたし、クララ。かくれんぼ、だいすき。でも、見つけてもらえたの はじめて」',
      '「おれいに、この 8本の うでを かしてあげる。のぼるのも、つかむのも、とくいなんだから！」',
    ],
  },
  x_mok: {
    mk: 'mkMokumo',
    n: '雲の巨人 モクモ',
    say: [
      '「……ふわぁ。だれじゃな、おなかを つんつんするのは……。おや、ちいさな おきゃくさん」',
      '「雲の ふりをして ねむると、だれにも 気づかれんのでな。……100年ぶりかのう」',
      '「おきた ついでじゃ。雲を ちぎって、すきな 空を 作ってあげよう」',
    ],
  },
  x_mir: {
    mk: 'mkMira',
    n: 'かがみの蝶 ミラ',
    say: [
      '「……わたしが、見えるの？ 水の中の わたしじゃなくて、ほんとうの わたしが」',
      '「わたしの はねは かがみだから、みんな、うつった 自分しか 見ないの」',
      '「あなたになら、うつし身を 見せてあげる。とりにも、魚にも、虫にも なれるのよ」',
    ],
  },
  x_elm: {
    mk: 'mkErumu',
    n: 'せかい樹のシカ エルム',
    say: [
      '「……花の 足あとを、ふまずに ついてきてくれたんだね。ありがとう」',
      '「ぼくの 角は、いつか 大きな 木になる。それまで、いろんな 土を 歩いて おぼえるんだ」',
      '「きみの 知っている 場所も、おしえて。歩いたところに、花を さかせるから」',
    ],
  },
  x_kan: {
    mk: 'mkKanade',
    n: '音の鳥 カナデ',
    say: [
      '「ぴるる！ すてき！ ぜんぶ おなじに うたえたね！」',
      '「わたしの うた、いつも とちゅうで おわっちゃうの。つづきを うたってくれる人を、ずっと さがしてたんだ」',
      '「いっしょなら、うたが 道になるよ。おんぷに のって、空まで いこう！」',
    ],
  },
  x_oji: {
    mk: 'mkOjiji',
    n: '島ガメ オジジ',
    say: [
      '「ふぉっ ふぉっ。わしを 島だと 思ったじゃろう？ みんな そうじゃ」',
      '「せなかに 木が はえ、小屋が たち……。気がつけば 300年。さて、また 旅に 出たくなってきたわい」',
      '「おまえさん、いっしょに 来るかね。せなかは、すきに 使ってよいぞ」',
    ],
  },
};
const DENI = [
    ['x_rai', 'forest', 'n', 'r', '', '雨の夜の 森に、雷が おちる。ぱちぱち 光る わを さがして、先まわりしよう'],
    ['x_cla', 'sea', '', '', '', '島の南、海から ほばしらが 見える。しずんだ船の つぼに、かくれている'],
    ['x_mok', 'snow', 'd', '', '', 'しろがね山の てっぺんで 昼に。雲の中に 1つだけ、寝息を たてている雲'],
    ['x_mir', 'lake', 'd', 's', '', '晴れた昼の 湖。水面に うつった 影だけが 見える。影の 上に いよう'],
    ['x_elm', 'forest', 'd', '', '', '昼の 森に、花が さいた 足あと。そっと たどっていくと……'],
    ['x_kan', 'meadow', 'd', '', '', '昼の さくら草原で、どこからか 歌が。音の わを たどって、おなじ ふしを かえそう'],
    ['x_oji', 'beach', '', '', '', '朝の なぎさに きりが かかると、見なれない 小島が あらわれる'],
  ],
  isDen = (k) => !!DEN[k];
for (const [k, b, ti, we, se, h] of DENI) MYTH[k] = [DEN[k].n, b, ti, we, se, 'den', '#ffffff', '#ffffff', h];
Object.assign(MOUNTS, {
  x_rai: {
    sp: 18,
    w: 15,
    j: 1.7,
    den: 'rai',
    at: [1.17, -0.3],
    cd: 11,
    b: 'いなずま渡り',
    d: '「いなずま渡り」（Cキー）で、光の わが 出ている 木や屋根へ ぴかっと とぶ。つづけるほど 遠くへ',
  },
  x_cla: {
    sp: 14,
    w: 15,
    deep: 19,
    j: 1.5,
    den: 'cla',
    climb: 1,
    s: 0.8,
    at: [1.75, -0.48],
    cd: 11,
    b: 'どこでも のぼれる',
    d: 'がけも 木も 家も、おしつけると のぼる。「つかむ」（Cキー）で 岩や つぼを もって、なげたり つんだり',
  },
  x_mok: {
    sp: 13,
    w: 13,
    j: 1.4,
    den: 'mok',
    s: 0.62,
    at: [3.62, -0.03],
    cd: 16,
    cy: 3.4,
    b: '天気と 雲の足場',
    d: '雲を ちぎって、足場・雨・雪・にじの橋を つくる（下の ボタンか 1〜4キー）',
  },
  x_mir: {
    sp: 15,
    w: 15,
    air: 17,
    fly: 1,
    j: 1.1,
    den: 'mir',
    at: [1.62, -0.42],
    cd: 10.5,
    b: 'うつし身',
    d: '見つけた 生きものの すがたに なる。とり・魚・うさぎ・虫（下の ボタンか 1〜4キー）',
  },
  x_elm: {
    sp: 17,
    top: 30,
    w: 15,
    j: 1.6,
    den: 'elm',
    at: [1.94, -0.25],
    cd: 11.5,
    cy: 2.6,
    b: '花と 実り',
    d: '歩いたあとに 花が さく。「みのり」（Cキー）で、のぼれる 木と、季節の 実りを くれる',
  },
  x_kan: {
    sp: 15,
    w: 14,
    j: 1.6,
    den: 'kan',
    at: [1.62, -0.42],
    cd: 11,
    b: 'うたの道',
    d: '「うたう」（Cキー）で、空へ のぼる おんぷの道。さいしょの おんぷに のると、曲に あわせて はねていく',
  },
  x_oji: {
    sp: 6,
    w: 25,
    j: 1,
    den: 'oji',
    s: 0.8,
    at: [2.4, 0.08],
    cd: 17,
    cy: 3.2,
    b: 'うごく 秘密基地',
    d: '海を すいすい。「いかり」（Cキー）で とまると、せなかに おりて、家具を かざったり 野菜を とったり できる',
  },
});
// ---- 形 ----
const dnM = {};
let dnEnv = null;
function denEnv() {
  if (dnEnv || typeof ren == 'undefined' || !ren) return dnEnv;
  const s = new T.Scene(),
    m = new T.Mesh(
      new T.SphereGeometry(20, 36, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader:
          'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 p;void main(){float y=p.y,a=atan(p.x,p.z);vec3 c=mix(vec3(1.,.82,.72),vec3(.35,.62,.98),smoothstep(-.02,.75,y));c=mix(c,vec3(1.,.72,.85),smoothstep(.35,0.,abs(y-.14))*(.5+.5*sin(a*2.)));float w=sin(a*5.)*.06+sin(a*11.)*.03;c=mix(vec3(.42,.72,.45),c,smoothstep(-.05+w,-.02+w,y));c=mix(c,vec3(.98,.85,.5),smoothstep(-.25,-.6,y));gl_FragColor=vec4(c,1.);}',
      }),
    );
  s.add(m);
  const p = new T.PMREMGenerator(ren);
  dnEnv = p.fromScene(s, 0.004).texture;
  p.dispose();
  m.geometry.dispose();
  m.material.dispose();
  return dnEnv;
}
const denMake = (k) => Kata()[DEN[k].mk](k == 'x_mir' ? denEnv() : undefined);
// 動く体（1体につき 1つだけ。会うときも 乗るときも 同じもの）
const denModel = (k) => (dnM[k] ||= denMake(k));
// うごかない 1まいの形（図鑑・置物・リュックの絵）
FORMS.den = (k) => {
  const q = DQ;
  DQ = 0.4;
  const o = denMake(k);
  DQ = q;
  o.anim(0.6);
  o.g.updateMatrixWorld(true);
  const L = [];
  o.g.traverseVisible((m) => {
    if (!m.isMesh) return;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(),
      n = g.attributes.position.count,
      c = m.material.color,
      a = new Float32Array(n * 3),
      s = g.attributes.color;
    for (let i = 0; i < n; i++)
      a.set(s && m.material.vertexColors ? [s.getX(i) * c.r, s.getY(i) * c.g, s.getZ(i) * c.b] : [c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2).fill(0.02), 2));
    g.applyMatrix4(m.matrixWorld);
    if (m.matrixWorld.determinant() < 0)
      for (const e of ['position', 'normal', 'color']) {
        const v = g.attributes[e].array;
        for (let i = 0; i < n; i += 3)
          for (let j = 0; j < 3; j++) [v[i * 3 + 3 + j], v[i * 3 + 6 + j]] = [v[i * 3 + 6 + j], v[i * 3 + 3 + j]];
      }
    L.push(g);
  });
  const b = new T.Box3();
  L.forEach((g) => (g.computeBoundingBox(), b.union(g.boundingBox)));
  const s = 1.4 / Math.max(b.max.y - b.min.y, (b.max.x - b.min.x) * 0.72, (b.max.z - b.min.z) * 0.62);
  return L.map((g) => g.translate(0, -b.min.y, 0).scale(s, s, s));
};
for (const k in DEN) stFurn(k);
function denMount(k) {
  denEnd();
  if (k == 'x_oji') ojFree();
  const o = denModel(k),
    q = new T.Group(),
    i = new T.Group();
  i.scale.setScalar(MOUNTS[k].s || 1);
  i.add(o.g);
  q.add(i);
  o.g.visible = true;
  if (k == 'x_oji') ojDress();
  return { q, w: [], f: 'den', den: o, in: i };
}
function denOff(m) {
  // おりたとき（形は つかいまわすので、こわさない）
  if (m.d.den == 'mir') denForm(m, null);
  if (kanR) kanEnd();
  dnAim && (dnAim.visible = false);
  if (m.hold) dnDropRock(m, P.pos.x + Math.sin(P.yaw) * 2, P.pos.z + Math.cos(P.yaw) * 2);
  m.in.remove(m.den.g);
  hero.g.scale.setScalar(1);
  denHud();
}
const freshDen = () => ({ den: { f: ['', '', '', ''], v: 0, s: 0 } }); // f: オジジの かざり、v: 実った野菜、s: えらんだ ボタン
function cleanDen(o, f, num, obj) {
  Object.assign(f, freshDen());
  const d = obj(o.den);
  if (Array.isArray(d.f))
    f.den.f = range(4).map((i) =>
      typeof d.f[i] == 'string' && Object.prototype.hasOwnProperty.call(FURN, d.f[i]) ? d.f[i] : '',
    );
  f.den.v = num(d.v, 0, 6, 0);
}

// ---- とちゅうで つかう 小さな しくみ ----
const dnGlow = (c, a = 0.7) =>
    new T.MeshBasicMaterial({
      color: c,
      transparent: true,
      opacity: a,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
      side: T.DoubleSide,
    }),
  dnV = (x, y, z) => V3(x, y, z);
// ぎざぎざの いなずま
function dnBolt(a, b, L = 0.35, r = 0.12, c = '#fff3a0') {
  const n = Math.max(4, Math.min(12, Math.round(a.distanceTo(b) / 3.2))),
    G_ = [];
  let q = a.toArray();
  for (let i = 1; i <= n; i++) {
    const p = a.clone().lerp(b, i / n);
    if (i < n) p.add(dnV((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4));
    G_.push(...limb(q, p.toArray(), r, r, '#fff9d0'));
    q = p.toArray();
  }
  const m = new T.Mesh(merge(G_), dnGlow(c, 1));
  oroAdd(m, L, (o, e) => {
    o.visible = e < L * 0.35 || e > L * 0.5;
    o.material.opacity = clamp((L - e) * (3 / L));
  });
}
// しばらく のこる足場。col: そのあいだ ぶつからなくする もの
let dnP = [];
function dnPerch(x, z, y, r, L = 60, m = null, col = null, ex = {}) {
  const p = { x, z, y, r, ...ex };
  platforms.push(p);
  if (col) col.rm = -9;
  const e = { p, t: L, m, col };
  if (m) scene.add(m);
  dnP.push(e);
  return e;
}
function dnUnperch(e) {
  const i = platforms.indexOf(e.p);
  if (i >= 0) platforms.splice(i, 1);
  if (e.col) delete e.col.rm;
  if (e.m) oroDrop(e.m);
  e.back?.();
}
function dnPerches(dt) {
  for (let i = dnP.length - 1; i >= 0; i--) {
    const e = dnP[i],
      d = hyp(e.p.x - P.pos.x, e.p.z - P.pos.z);
    e.t -= dt;
    e.f?.(e, dt);
    // 上に いるあいだは きえない
    if ((e.t <= 0 && (d > (e.p.r || e.p.w) + 1 || P.pos.y < e.p.y - 1.5)) || d > 170 || (e.col && d > (e.p.r || 2) + 7))
      dnUnperch(e), dnP.splice(i, 1);
    else if (e.m && !e.f) e.m.scale.setScalar(Math.max(0.001, clamp(e.t / 0.6) * Math.min(1, (e.g = (e.g || 0) + dt * 4))));
  }
}
// ぶつかる ものの てっぺんの 高さ（木・家・岩）
const dnRay = new T.Raycaster();
function dnTop(c) {
  if (c.tp !== undefined) return c.tp;
  const h = height(c.x, c.z);
  let best = null;
  for (const [ox, oz] of [
    [0, 0],
    [c.r * 0.45, 0],
    [0, c.r * 0.45],
    [-c.r * 0.45, -c.r * 0.3],
  ]) {
    dnRay.set(dnV(c.x + ox, h + 42, c.z + oz), dnV(0, -1, 0));
    dnRay.far = 41.5;
    dnRay.camera = cam;
    const L = scene.children.filter(
      (o) =>
        o.visible &&
        !o.isPoints &&
        !o.isLight &&
        o !== sky &&
        o !== water &&
        o !== terrainG &&
        o !== hero.g &&
        o !== P.mt?.q &&
        !grass.includes(o) &&
        !(o.isMesh && (o.material.transparent || o.frustumCulled === false)),
    );
    let H = [];
    try {
      H = dnRay.intersectObjects(L, true);
    } catch (e) {}
    const q = H.find(
      (e) => !e.object.isSprite && !e.object.material.transparent && e.object.material.blending != T.AdditiveBlending,
    );
    if (q && q.point.y > h + 0.5) best = Math.max(best ?? -99, q.point.y);
  }
  return (c.tp = best == null ? null : best - 0.25);
}
// まわりの ぶつかる もの
function* dnCols(x, z, R) {
  const n = Math.ceil(R / 8),
    a = Math.floor(x / 8) + 200,
    b = Math.floor(z / 8) + 200;
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) for (const c of HASH.get((a + i) * 1000 + b + j) || []) if (!c.rm) yield c;
}
const dnSay = (s) => {
  const e = $('#dnt');
  if (e) (e.textContent = s), (dnSayT = 1.8);
};
let dnSayT = 0,
  dnAim = null;

// ---- 能力 ----
// ライ: いなずま渡り
function raiTarget(m) {
  const R = Math.min(100, 28 + (m.ch || 0) * 13),
    p = P.pos,
    fx_ = -Math.sin(Cam.yaw),
    fz = -Math.cos(Cam.yaw),
    L = [];
  for (const c of dnCols(p.x, p.z, R)) {
    const dx = c.x - p.x,
      dz = c.z - p.z,
      d = hyp(dx, dz);
    if (d < 5 || d > R || c.r > 3.4 || c.tp === null) continue;
    const a = Math.acos(clamp((dx * fx_ + dz * fz) / d, -1, 1));
    if (a < 0.42) L.push([a * 60 + Math.abs(d - R * 0.72) * 0.5, c, d]);
  }
  L.sort((a, b) => a[0] - b[0]);
  // 高い木や 家を えらぶ。なければ 岩や しげみ
  let lo = null;
  for (const [, c] of L.slice(0, 7)) {
    const y = dnTop(c);
    if (y == null || Math.abs(y - p.y) > 45) continue;
    const q = { x: c.x, z: c.z, y, c };
    if (y - height(c.x, c.z) > 2.4) return q;
    lo ||= q;
  }
  if (lo) return lo;
  const d = R * 0.7,
    x = p.x + fx_ * d,
    z = p.z + fz * d;
  if (hyp(x, z) > (seaOpen() ? 930 : 600) && !dimOf(x)) return null;
  const y = Math.max(footing(x, z, p.y + 3), -0.05);
  return y - p.y > 45 ? null : { x, z, y };
}
function raiGo(m) {
  const t = m.tg;
  if (!t || m.bl) return;
  m.bl = { a: P.pos.clone(), b: dnV(t.x, t.y + 0.1, t.z), t: 0, L: clamp(hyp(t.x - P.pos.x, t.z - P.pos.z) / 190, 0.12, 0.34) };
  m.ch = m.ct > 0 ? Math.min(6, (m.ch || 0) + 1) : 1;
  m.ct = 3;
  if (t.c) dnPerch(t.x, t.z, t.y, Math.max(1.5, t.c.r * 0.8), 20, null, t.c);
  P.yaw = Math.atan2(t.x - P.pos.x, t.z - P.pos.z);
  dnBolt(P.pos.clone().setY(P.pos.y + 1), m.bl.b.clone().setY(t.y + 1), 0.45, 0.13);
  puff(dnV(P.pos.x, P.pos.y + 1, P.pos.z), 24, ['#ffe25a', '#fff', '#8f9af0'], { s: 5, vy: 3 });
  Snd.note(1500 + m.ch * 120, 0, 0.14, 0.09, 'sawtooth', 300);
  Snd.note(80, 0, 0.35, 0.14, 'triangle', 40);
  dnSay(m.ch > 1 ? m.ch + 'れんぞく！' : 'ぴかっ！');
  // とおり道の しんじゅを ひろう
  const { a, b } = m.bl,
    q = dnV();
  let n = 0;
  for (const e of pearls) {
    if (e.off) continue;
    const u = clamp(
      ((e.x - a.x) * (b.x - a.x) + (e.y - a.y) * (b.y - a.y) + (e.z - a.z) * (b.z - a.z)) / (a.distanceToSquared(b) || 1),
    );
    if (q.lerpVectors(a, b, u).distanceToSquared(e) < 9) (e.off = 240), n++;
  }
  if (n) getPearl(n * (fxOn('pearl') ? 2 : 1)), Snd.play('pearl'), showPearls(), hud();
}
function raiStep(m, dt, t) {
  m.ct = Math.max(0, (m.ct || 0) - dt);
  if (!m.ct) m.ch = 0;
  if (m.bl) {
    const b = m.bl;
    b.t += dt;
    const k = clamp(b.t / b.L);
    P.pos.lerpVectors(b.a, b.b, k);
    P.vel.set(0, 0, 0);
    P.ground = false;
    P.air = 0.2;
    if (k >= 1) {
      m.bl = null;
      P.vel.y = 1.5;
      puff(dnV(P.pos.x, P.pos.y + 0.6, P.pos.z), 26, ['#ffe25a', '#fff', '#8f9af0'], { s: 5, vy: 4 });
    }
    m.tq = 0;
  }
  if ((m.tq = (m.tq || 0) - dt) < 0) (m.tq = 0.14), (m.tg = raiTarget(m));
  if (!dnAim) {
    dnAim = new T.Group();
    dnAim.add(
      new T.Mesh(new T.TorusGeometry(1.1, 0.07, 8, 40).rotateX(Math.PI / 2), dnGlow('#ffe25a', 0.95)),
      new T.Mesh(new T.TorusGeometry(0.7, 0.05, 8, 32).rotateX(Math.PI / 2), dnGlow('#fff6c0', 0.8)),
      new T.Mesh(Kata().boltG(0.9), dnGlow('#ffe25a', 1)),
    );
    dnAim.children[2].position.y = 1.5;
    scene.add(dnAim);
  }
  dnAim.visible = !!m.tg && !m.bl && !talk.on && !panel;
  if (m.tg) {
    dnAim.position.lerp(dnV(m.tg.x, m.tg.y + 0.25, m.tg.z), 1 - Math.exp(-dt * 16));
    dnAim.rotation.y = t * 2;
    dnAim.children[2].position.y = 1.5 + Math.sin(t * 5) * 0.15;
    dnAim.scale.setScalar(1 + clamp(hyp(m.tg.x - P.pos.x, m.tg.z - P.pos.z) / 60) * 1.2);
  }
}
// クララ: のぼる・つかむ・なげる・つむ
const ROCKS = { rock: 1, drock: 1, basalt: 1, mush: 1, glow: 1, glow2: 1 };
function claGrab(m) {
  const p = P.pos;
  let b = null,
    bd = 6;
  if (!dimOf(p.x))
    for (const s of sectors) {
      if (!ROCKS[s.t] || Math.abs(s.x - p.x) > SEC * 0.5 + 8 || Math.abs(s.z - p.z) > SEC * 0.5 + 8) continue;
      for (const q of yProps(s)) {
        const d = hyp(q.x - p.x, q.z - p.z);
        if (d < bd && !q.hd && q.k < 2.4 && Math.abs(q.y - p.y) < 4) (b = q), (bd = d);
      }
    }
  let g;
  if (b) {
    const s = 0.75 / YPROP[b.s.t][1];
    g = new T.Mesh(b.s.full, b.s.im.material);
    g.scale.setScalar(s);
    g.userData.nd = 1;
    yHide(b, 1);
    b.hd = 1;
    puff(dnV(b.x, b.y + 0.5, b.z), 16, dirtC(), { s: 3, vy: 3, g: 9 });
  } else {
    // 近くに なにも ないときは、ぼうしから つぼを 出す
    g = new T.Mesh(
      merge([
        part(
          new T.LatheGeometry(
            [
              [0, 0],
              [0.34, 0],
              [0.42, 0.12],
              [0.62, 0.5],
              [0.58, 0.86],
              [0.4, 1.06],
              [0.48, 1.18],
              [0.44, 1.22],
              [0, 1.2],
            ].map((v) => new T.Vector2(...v)),
            26,
          ),
          { c: '#b8734c', t: '#dba077' },
        ),
        part(tor(0.6, 0.035, 8, 30), { c: '#3f8fa6', p: [0, 0.52, 0], r: [Math.PI / 2, 0, 0] }),
      ]),
      M_('#ffffff', { v: 1, r: 0.8 }),
    );
  }
  g.castShadow = true;
  scene.add(g);
  m.hold = { g, q: b };
  Snd.note(220, 0, 0.2, 0.14, 'triangle', 440);
  dnSay(b ? YPROP[b.s.t][0] + 'を つかんだ！' : 'つぼを 出した！');
}
// なげた・おいた ものは、上に のれる 足場に なる
function dnDropRock(m, x, z, y0) {
  const h = m.hold;
  if (!h) return;
  m.hold = null;
  const y = Math.max(ground(x, z, y0 ?? P.pos.y + 1.5), -0.05),
    e = dnPerch(x, z, y + 1.16, 0.95, 120, h.g);
  h.g.position.set(x, y, z);
  e.f = () => {}; // 大きさは そのまま
  e.back = () => {
    if (h.q) yHide(h.q, 0), (h.q.hd = 0);
  };
  if (h.g.userData.nd) (e.m = null), (e.back = () => (scene.remove(h.g), h.q && (yHide(h.q, 0), (h.q.hd = 0))));
  puff(dnV(x, y + 0.2, z), 18, dirtC(), { s: 3.5, vy: 3, g: 9 });
  Snd.note(90, 0, 0.3, 0.2, 'triangle', 50);
  const L = dnP.filter((q) => q.rock);
  e.rock = 1;
  if (L.length > 11) (L[0].t = 0), (L[0].p.y = -99);
  return e;
}
function claThrow(m) {
  const run = hyp(P.vel.x, P.vel.z) > 5,
    d = run ? 13 : 3.1,
    x = P.pos.x + Math.sin(P.yaw) * d,
    z = P.pos.z + Math.cos(P.yaw) * d;
  if (!run) return dnDropRock(m, x, z, P.pos.y + 3), dnSay('つんだ！');
  m.fly = { h: m.hold, a: m.hold.g.position.clone(), x, z, t: 0 };
  m.hold = null;
  dnSay('それっ！');
  Snd.play('dbl');
}
function claStep(m, dt, t) {
  const p = P.pos,
    v = P.vel;
  if (m.hold) {
    const q = m.den.arm?.(1);
    m.hold.g.position.set(
      p.x + Math.sin(P.yaw + 0.9) * 1.5,
      p.y + 1.9 + Math.sin(t * 2) * 0.08,
      p.z + Math.cos(P.yaw + 0.9) * 1.5,
    );
    m.hold.g.rotation.y = P.yaw;
  }
  if (m.fly) {
    const f = m.fly,
      y1 = Math.max(ground(f.x, f.z, p.y + 3), -0.05);
    f.t += dt / 0.7;
    const k = Math.min(1, f.t);
    f.h.g.position.set(lerp(f.a.x, f.x, k), lerp(f.a.y, y1, k) + Math.sin(k * Math.PI) * 3.4, lerp(f.a.z, f.z, k));
    f.h.g.rotation.x = k * TAU;
    if (k >= 1) {
      f.h.g.rotation.x = 0;
      m.hold = f.h;
      m.fly = null;
      dnDropRock(m, f.x, f.z, p.y + 3);
      for (let i = 0; i < 2; i++)
        if (Math.random() < 0.6) S.make && !dimOf(p.x) ? dropMat(dnV(f.x, y1, f.z), 1.6, 1) : oroPearl(dnV(f.x, y1, f.z), 1);
    }
  }
  if (m.deep) return;
  // ものに おしつけると、のぼる
  const go = hyp(In.x + GP[0].x, In.y + GP[0].y) > 0.2 || K.KeyW || K.KeyA || K.KeyS || K.KeyD;
  m.wall = null;
  if (go && !talk.on && !panel)
    for (const c of dnCols(p.x, p.z, 8)) {
      const dx = c.x - p.x,
        dz = c.z - p.z,
        d = hyp(dx, dz);
      if (d > c.r + 0.62 || d < 0.01 || (dx * Math.sin(P.yaw) + dz * Math.cos(P.yaw)) / d < 0.45 || p.y > height(c.x, c.z) + 40)
        continue;
      const y = c.top < 1e8 ? c.top : dnTop(c);
      if (y == null || p.y > y + 0.3) continue;
      m.wall = c;
      v.y = 8.5;
      P.ground = false;
      P.air = 0.2;
      if (Math.random() < dt * 14)
        puff(dnV(p.x + dx * 0.6, p.y + 0.6, p.z + dz * 0.6), 2, ['#ffb3a6', '#fff'], { s: 1, vy: 0.4 });
      if (p.y > y - 0.25) {
        // てっぺん
        dnPerch(c.x, c.z, y, Math.max(1.3, c.r * 0.9), 20, null, c);
        p.y = y + 0.15;
        p.x += (dx / d) * Math.min(c.r * 0.6 + 0.4, d);
        p.z += (dz / d) * Math.min(c.r * 0.6 + 0.4, d);
        v.y = 1;
        dnSay('てっぺん！');
        Snd.play('dbl');
      }
      break;
    }
}
// モクモ: 雲を ちぎる
const mokG = () =>
  Kata().bb(
    [
      [0, 0, 0, 1.15],
      [1.15, -0.05, 0.1, 0.8],
      [-1.15, -0.05, 0, 0.82],
      [0.3, 0, 0.95, 0.75],
      [-0.3, 0, -0.95, 0.78],
    ],
    '#bccdf4',
    '#ffffff',
    { k: 0.14 },
  );
let mokGeo = null;
const mokCloud = () => {
  const m = new T.Mesh((mokGeo ||= merge([mokG().scale(1, 0.42, 1)])).clone(), M_('#ffffff', { v: 1, r: 1 }));
  m.castShadow = m.receiveShadow = true;
  return m;
};
const DNB = {
  mok: [
    ['足場', '#ffffff'],
    ['雨', '#7fa8ff'],
    ['雪', '#cfeaff'],
    ['にじ', '#ffb0d0'],
  ],
  mir: [
    ['とり', '#7fd0ff'],
    ['魚', '#6fa8ff'],
    ['うさぎ', '#ffc0d8'],
    ['虫', '#a8e08a'],
  ],
  oji: [
    ['いかり', '#8fd0e8'],
    ['野菜', '#a8e08a'],
    ['かざり', '#ffc98a'],
  ],
};
function mokDo(m, i) {
  const p = P.pos;
  if (i == 0) {
    const L = dnP.filter((e) => e.mk);
    if (L.length > 9) L[0].t = Math.min(L[0].t, 0.6);
    const x = p.x + Math.sin(P.yaw) * 4.2,
      z = p.z + Math.cos(P.yaw) * 4.2,
      y = Math.max(p.y + 1.7, height(x, z) + 0.6),
      c = mokCloud();
    c.position.set(x, y - 0.42, z);
    dnPerch(x, z, y, 2.1, 50, c).mk = 1;
    puff(dnV(x, y, z), 18, ['#fff', '#dfe8ff'], { s: 3, vy: 1, g: 0.5, sz: 0.4 });
    Snd.note(520 + L.length * 40, 0, 0.3, 0.1, 'sine', 780);
    dnSay('ぽふっ');
    return;
  }
  if (i < 3) {
    if (dimOf(p.x)) return toast('ここでは、空を かえられないみたい');
    if (i == 1) (G.wx = weather() == 2 && !G.dsnow ? 0 : 2), (G.dsnow = 0);
    else (G.dsnow = G.dsnow ? 0 : 1), (G.wx = G.dsnow ? 1 : 0);
    oroSky = 300;
    toast(
      G.dsnow
        ? '雪雲を ちぎった！ ふわふわ 雪が ふってきた'
        : G.wx == 2
          ? '雨雲を ちぎった！ 雨が ふってきた'
          : '雲を はらった！ はれ！',
    );
    puff(dnV(p.x, p.y + 9, p.z), 60, ['#fff', '#c4d0f0'], { s: 7, vy: 1, g: 3, r: 4, sz: 0.5, l: 1.6 });
    return Snd.play('bell');
  }
  // にじの橋
  for (const e of dnP) if (e.nj) e.t = 0.01;
  const W = 30,
    A = 11,
    yw = P.yaw,
    y = Math.max(p.y, 0.1),
    cx = p.x + Math.sin(yw) * (W - 1),
    cz = p.z + Math.cos(yw) * (W - 1),
    g = new T.Mesh(
      merge(
        ['#ff7f8f', '#ffb45a', '#ffe66a', '#8fdf8a', '#6ec4f5', '#b49af0'].map((c, j) =>
          part(
            new T.TubeGeometry(
              new T.CatmullRomCurve3(range(17).map((q) => dnV((j - 2.5) * 0.72, A * (1 - (q / 8 - 1) ** 2), (q / 8 - 1) * W))),
              60,
              0.4,
              7,
            ).scale(1, 0.98, 1),
            { c },
          ),
        ),
      ),
      M_('#ffffff', { v: 1, e: 0.22, r: 0.5 }),
    );
  g.position.set(cx, y - 0.42, cz);
  g.rotation.y = yw;
  const e = dnPerch(cx, cz, y, 0, 60, g, null, { w: W, d: 2.3, a: yw + Math.PI / 2, arc: A });
  delete e.p.r;
  e.nj = 1;
  e.g = 0;
  e.f = (q, dt) => ((q.g = Math.min(1, q.g + dt * 1.6)), g.scale.set(1, q.g * clamp(q.t / 0.8) + 0.001, 1));
  [523, 587, 659, 784, 880, 1047].forEach((f, j) => Snd.note(f, (Snd.x?.currentTime || 0) + j * 0.07, 0.4, 0.09));
  dnSay('にじの橋！');
}
// ミラ: うつし身
const MIRF = [
  { n: 'とり', f: /^(bird|bat|toucan|ptera|duck|swan)$/, h: 1.5, d: { fly: 1, air: 25, sp: 15, j: 1.2 } },
  { n: '魚', fish: 1, h: 1.35, d: { fly: 0, deep: 28, w: 26, sp: 9, j: 1.2 } },
  { n: 'うさぎ', f: /^(bunny|beast|frog)$/, h: 1.5, d: { fly: 0, j: 2.7, n: 3, sp: 23 } },
  { n: '虫', f: /^(bug|beetle|glow|fly|snail)$/, h: 1.25, d: { fly: 0, tiny: 1, sp: 13, j: 1.5, cd: 5 } },
];
let mirG = []; // 草の中の きらめき
function mirPick(i) {
  const F = MIRF[i];
  if (F.fish) {
    const L = Object.keys(FISH).filter((k) => S.book[k] && !isLeg(k) && !LUFISH[k]);
    return L[(Math.random() * L.length) | 0];
  }
  // 近くに いる 生きものを まず うつす
  const c = critM
    .filter((c) => F.f.test(CRIT[c.k][5]) && S.book[c.k])
    .sort((a, b) => a.m.position.distanceTo(P.pos) - b.m.position.distanceTo(P.pos))[0];
  if (c && c.m.position.distanceTo(P.pos) < 18) return c.k;
  const L = Object.keys(CRIT).filter((k) => S.book[k] && F.f.test(CRIT[k][5]));
  return L[(Math.random() * L.length) | 0];
}
function denForm(m, i) {
  if (m.sm) {
    m.in.remove(m.sm);
    m.sm.geometry.dispose();
    m.sm = null;
  }
  for (const e of mirG) scene.remove(e);
  mirG = [];
  if (m.deep) (m.deep = 0), (P.swim = false), (P.pos.y = Math.max(P.pos.y, 0.3)), (P.vel.y = 6);
  m.fm = null;
  m.d = MOUNTS.x_mir;
  m.in.scale.setScalar(1);
  m.den.g.visible = true;
  hero.g.scale.setScalar(1);
  if (i == null) return;
  const F = MIRF[i],
    k = mirPick(i);
  if (!k) return toast(`${F.n}の すがたは、${F.fish ? '魚を つって' : 'そのなかまを 見つけて'} ずかんに のせると なれるよ`);
  const g = merge(F.fish ? fishGeo(k) : critGeo(k));
  g.computeBoundingBox();
  const b = g.boundingBox.clone(),
    s = F.h / Math.max(b.max.y - b.min.y, (b.max.z - b.min.z) * 0.6);
  g.translate(-(b.max.x + b.min.x) / 2, -b.min.y, -(b.max.z + b.min.z) / 2).scale(s, s, s);
  m.sm = new T.Mesh(g, M_('#ffffff', { v: 1, e: 0.1, ec: '#e0d0ff' }));
  m.sm.castShadow = true;
  m.in.add(m.sm);
  m.den.g.visible = false;
  m.fm = i + 1;
  m.d = { ...MOUNTS.x_mir, ...F.d, at: [(b.max.y - b.min.y) * s * (F.fish ? 0.78 : F.d.fly ? 0.76 : 0.62), -0.1] };
  if (F.d.tiny) {
    m.in.scale.setScalar(0.36);
    m.d.at = [m.d.at[0] * 0.36, 0];
    hero.g.scale.setScalar(0.36);
    if (!(mirCd > 0) && !dimOf(P.pos.x)) {
      for (let q = 0; q < 40 && mirG.length < 7; q++) {
        const a = Math.random() * TAU,
          d = 4 + Math.random() * 13,
          x = P.pos.x + Math.cos(a) * d,
          z = P.pos.z + Math.sin(a) * d,
          h = height(x, z);
        if (h < 0.3 || Math.abs(h - P.pos.y) > 6) continue;
        const e = new T.Mesh(star(0.16, 0.06), M_('#ffe27a', { e: 0.9 }));
        e.position.set(x, h + 0.35, z);
        scene.add(e);
        mirG.push(e);
      }
      if (mirG.length) toast('小さくなったら、草の中に かくれた きらめきが 見えた！');
    }
  }
  puff(dnV(P.pos.x, P.pos.y + 1, P.pos.z), 40, ['#e6dcff', '#fff', '#bfe4ff'], { s: 4, vy: 3, l: 1.1 });
  Snd.note(880, 0, 0.5, 0.1, 'sine', 1760);
  dnSay((F.fish ? FISH : CRIT)[k][0] + 'に なった！');
}
let mirCd = 0;
function mirStep(m, dt, t) {
  mirCd = Math.max(0, mirCd - dt);
  for (let i = mirG.length - 1; i >= 0; i--) {
    const e = mirG[i];
    e.rotation.y = t * 3 + i;
    if (hyp(e.position.x - P.pos.x, e.position.z - P.pos.z) > 0.9 || Math.abs(e.position.y - P.pos.y) > 2) continue;
    puff(e.position, 12, ['#ffe27a', '#fff'], { s: 2, vy: 3 });
    scene.remove(e);
    mirG.splice(i, 1);
    getPearl(3 * (fxOn('pearl') ? 2 : 1));
    Snd.play('pearl');
    hud();
    if (!mirG.length) (mirCd = 60), toast('きらめきを ぜんぶ 見つけた！');
  }
  if (m.sm) {
    const v = hyp(P.vel.x, P.vel.z);
    m.sm.rotation.z = MIRF[m.fm - 1].fish ? 0 : Math.sin(t * 9) * 0.05 * clamp(v / 8);
    m.sm.rotation.y = MIRF[m.fm - 1].fish ? Math.sin(t * 7) * 0.12 : 0;
    m.sm.position.y = m.d.fly && !P.ground ? Math.sin(t * 6) * 0.1 : 0;
  }
}
// エルム: 花の足あとと、みのり
let elF = null;
const ELN = 130,
  EM4 = new T.Matrix4(),
  EQ = new T.Quaternion(),
  EE = new T.Euler();
function elFlower(x, z, y, s = 1) {
  if (!elF) {
    const m = new T.InstancedMesh(
      merge([
        part(cyl(0.02, 0.028, 0.36, 6), { c: '#4f9a4a', p: [0, 0.18, 0] }),
        ...range(5).map((i) =>
          part(sph(0.1, 9, 6), {
            c: '#ffffff',
            p: [Math.cos(i * 1.257) * 0.115, 0.38, Math.sin(i * 1.257) * 0.115],
            s: [1, 0.45, 1],
          }),
        ),
        part(sph(0.065, 9, 6), { c: '#ffe27a', p: [0, 0.41, 0] }),
      ]),
      M_('#ffffff', { v: 1, e: 0.08, ec: '#ffd0e4' }),
      ELN,
    );
    m.frustumCulled = false;
    const cs = ['#ff9ccb', '#ffe08a', '#c9b0ff', '#ffffff', '#ffb0a0'];
    for (let i = 0; i < ELN; i++) m.setMatrixAt(i, EM4.makeScale(0, 0, 0)), m.setColorAt(i, C(cs[i % 5]));
    scene.add(m);
    elF = { m, i: 0, L: [] };
  }
  elF.L.push({ i: (elF.i = (elF.i + 1) % ELN), x, y, z, s: s * (0.75 + Math.random() * 0.5), a: Math.random() * TAU, t: 0 });
}
function stepElF(dt) {
  if (!elF) return;
  elF.m.visible = elF.L.length > 0;
  for (let j = elF.L.length - 1; j >= 0; j--) {
    const e = elF.L[j];
    e.t += dt;
    const live = e.t < 0.7 || e.t > 21;
    if (live) {
      const k = Math.max(0.0001, e.s * sstep(0, 0.6, e.t) * clamp((22.5 - e.t) / 1.5));
      elF.m.setMatrixAt(e.i, EM4.compose(dnV(e.x, e.y, e.z), EQ.setFromEuler(EE.set(0, e.a, 0)), dnV(k, k, k)));
      elF.m.instanceMatrix.needsUpdate = true;
    }
    if (e.t > 22.5) elF.L.splice(j, 1);
  }
  if (elF.L.length > ELN - 4) elF.L.splice(0, elF.L.length - ELN + 4);
}
const ELC = [
  ['#f58fb8', '#ffe3ef', 'ichigo'],
  ['#3f8f45', '#a8dd6a', 'tomato'],
  ['#d2552c', '#ffc04a', 'kabocha'],
  ['#b8d2ee', '#ffffff', 'ninjin'],
];
function elmTree(m) {
  if (m.cdn > 0) return toast('いま 力を ためているよ。もう すこし まってね');
  const p = P.pos,
    x = p.x + Math.sin(P.yaw) * 4,
    z = p.z + Math.cos(P.yaw) * 4,
    y = critY(x, z);
  if (y < 0.2 || Math.abs(y - p.y) > 4) return toast('ここには 木が はえないみたい。土の あるところで');
  m.cdn = 18;
  const se = season(),
    [c1, c2, cr] = ELC[se],
    { bb, tb } = Kata(),
    g = new T.Mesh(
      merge([
        tb(
          [
            [0, -0.2, 0],
            [0.12, 0.9, 0],
            [-0.05, 1.8, 0.05],
            [0.02, 2.7, 0],
          ],
          [0.32, 0.22, 0.17, 0.12],
          '#7d5638',
          '#a87a50',
          12,
          18,
        ),
        bb(
          [
            [0, 2.9, 0, 1.0],
            [0.95, 2.75, 0.1, 0.72],
            [-0.95, 2.75, 0, 0.74],
            [0.15, 2.8, 0.9, 0.7],
            [-0.15, 2.8, -0.9, 0.7],
          ],
          c1,
          c2,
          { k: 0.09, c: [0, 2.85, 0] },
        ),
      ]),
      M_('#ffffff', { v: 1, r: 0.9 }),
    );
  g.castShadow = true;
  g.position.set(x, y, z);
  const e = dnPerch(x, z, y + 3.75, 1.7, 100, g);
  e.p.y = y;
  e.f = (q, dt) => {
    q.g = Math.min(1, (q.g || 0) + dt * 0.9);
    const k = q.g * q.g * (3 - 2 * q.g) * clamp(q.t / 0.8) + 0.001;
    g.scale.set(k, k, k);
    q.p.y = y + 3.75 * k;
    // 木の上に のせたまま のびる
    if (q.g < 1 && hyp(P.pos.x - x, P.pos.z - z) < 1.7 && P.pos.y > y + 3 * k - 1) P.pos.y = Math.max(P.pos.y, q.p.y);
  };
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      d = 1 + Math.sqrt(i) * 0.7;
    elFlower(x + Math.cos(a) * d, z + Math.sin(a) * d, critY(x + Math.cos(a) * d, z + Math.sin(a) * d));
  }
  S.bag[cr] = Math.min(99, have(cr) + 3);
  if (S.make) for (let i = 0; i < 2; i++) dropMat(p, 3 + Math.random() * 3, 1, i ? 'hana' : 'ki');
  toast(`${CROPS[cr][0]}が 3つ みのった！ 木の上にも のれるよ`);
  puff(dnV(x, y + 1.5, z), 50, [c1, c2, '#fff'], { s: 4, vy: 5, g: 3, l: 1.6 });
  [392, 494, 587, 784].forEach((f, i) => Snd.note(f, (Snd.x?.currentTime || 0) + i * 0.1, 0.6, 0.09));
  save(1);
}
function elmStep(m, dt) {
  m.cdn = Math.max(0, (m.cdn || 0) - dt);
  m.den.se = season();
  if (!P.ground || overWater()) return;
  m.wk = (m.wk || 0) + hyp(P.vel.x, P.vel.z) * dt;
  if (m.wk < 1.5) return;
  m.wk = 0;
  for (const s of [-1, 1]) {
    const x = P.pos.x + Math.cos(P.yaw) * s * 0.45 + (Math.random() - 0.5) * 0.5,
      z = P.pos.z - Math.sin(P.yaw) * s * 0.45 + (Math.random() - 0.5) * 0.5;
    elFlower(x, z, Math.max(critY(x, z), P.pos.y - 0.5), 0.9);
  }
}
// カナデ: うたの道（曲は むかしから ある「きらきら星」と「かえるの合唱」、「メリーさんの ひつじ」の ふし）
const KANS = [
  [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0],
  [0, 2, 4, 5, 4, 2, 0, 4, 5, 7, 9, 7, 5, 4],
  [4, 2, 0, 2, 4, 4, 4, 2, 2, 2, 4, 7, 7, 4],
];
let kanR = null; // うたの道 { L: [{x,y,z,p,m}], i, s }
const kanC = ['#ff8fa8', '#ffb45a', '#ffe05a', '#8fdf8a', '#6fb8f5', '#a89af0', '#ff9ee0'];
function kanSing(m) {
  if (kanR) kanEnd();
  const s = KANS[(m.sn = ((m.sn ?? -1) + 1) % KANS.length)],
    p = P.pos,
    a = P.yaw,
    L = s.map((q, i) => {
      const d = 4 + i * 4.6,
        x = p.x + Math.sin(a) * d,
        z = p.z + Math.cos(a) * d,
        y = i ? Math.max(p.y + 0.4 + i * 0.95 + q * 0.12, height(x, z) + 1) : Math.max(p.y + 0.1, height(x, z) + 0.12),
        c = kanC[q % 7],
        g = new T.Mesh(
          merge([
            part(cyl(1.35, 1.35, 0.26, 30), { c, t: c, p: [0, -0.13, 0] }),
            part(tor(1.35, 0.1, 8, 32), { c, p: [0, -0.12, 0], r: [Math.PI / 2, 0, 0] }),
            part(sph(0.34, 14, 10), { c, p: [-0.18, 0.7, -1.2], s: [1.25, 0.85, 0.8], r: [0, 0, 0.35] }),
            part(cyl(0.055, 0.055, 1.1, 8), { c, p: [0.14, 1.3, -1.2] }),
            part(sph(0.16, 10, 8), { c, p: [0.32, 1.72, -1.2], s: [1.5, 0.6, 0.6], r: [0, 0, -0.6] }),
          ]),
          M_('#ffffff', { v: 1, e: 0.2, r: 0.45 }),
        );
      g.rotation.y = a;
      g.position.set(x, y, z);
      g.castShadow = true;
      const e = dnPerch(x, z, y, 1.5, 40, g);
      e.f = (e_, dt) => (
        (e_.g = Math.min(1, (e_.g ?? -i * 0.25) + dt * 5)),
        g.scale.setScalar(Math.max(0.001, clamp(e_.g) * clamp(e_.t / 0.5) * (1 + (e_.pl || 0) * 0.25))),
        (e_.pl = Math.max(0, (e_.pl || 0) - dt * 3))
      );
      return { x, y, z, e, q };
    });
  kanR = { L, i: 0, a };
  dnSay('♪ らら……');
  s.slice(0, 5).forEach((q, i) => Snd.note(784 * 2 ** (q / 12), (Snd.x?.currentTime || 0) + i * 0.13, 0.22, 0.07));
}
function kanEnd() {
  if (kanR) for (const n of kanR.L) n.e.t = Math.min(n.e.t, 0.5);
  kanR = null;
}
function kanStep(m, dt) {
  if (!P.ground && P.vel.y < 0 && (K.Space || In.held || GP[0].a)) P.vel.y = Math.max(P.vel.y, -2.6); // はばたいて ゆっくり おりる
  const r = kanR;
  if (!r) return;
  const n = r.L[r.i],
    p = P.pos;
  if (hyp(p.x - n.x, p.z - n.z) < 1.9 && p.y < n.y + 0.5 && p.y > n.y - 0.6 && P.vel.y <= 0.5) {
    n.e.pl = 1;
    Snd.note(523 * 2 ** (n.q / 12), 0, 0.5, 0.17);
    Snd.note(261.6 * 2 ** (n.q / 12), 0, 0.5, 0.08, 'triangle');
    puff(dnV(n.x, n.y + 0.4, n.z), 18, [kanC[n.q % 7], '#fff'], { s: 3.5, vy: 3 });
    r.i++;
    if (r.i >= r.L.length) {
      dnSay('ぜんぶ うたえた！');
      [523, 659, 784, 1047].forEach((f, i) => Snd.note(f, (Snd.x?.currentTime || 0) + 0.25 + i * 0.06, 0.9, 0.1));
      for (let i = 0; i < 6; i++) oroPearl(dnV(n.x, n.y + 2, n.z), 2);
      puff(dnV(n.x, n.y + 2, n.z), 60, kanC, { s: 6, vy: 6, l: 1.6 });
      kanR = null;
      return;
    }
    // つぎの おんぷへ はずむ
    const b = r.L[r.i],
      T_ = 0.46,
      G_ = 34;
    P.ground = false;
    P.jumps = 1;
    P.air = 0.2;
    r.h = { t: 0, T: T_, a: p.clone(), b };
    P.yaw = Math.atan2(b.x - p.x, b.z - p.z);
  }
  if (r.h) {
    const h = r.h;
    h.t += dt;
    const k = Math.min(1, h.t / h.T);
    p.set(lerp(h.a.x, h.b.x, k), lerp(h.a.y, h.b.y, k) + Math.sin(k * Math.PI) * 1.7, lerp(h.a.z, h.b.z, k));
    P.vel.set(0, k < 1 ? 0.2 : -1, 0);
    P.ground = false;
    P.yaw = Math.atan2(h.b.x - h.a.x, h.b.z - h.a.z);
    if (k >= 1) (r.h = null), (p.y = n.y + 0.05);
    if (In.jump > 0) kanR = null;
  }
  if (kanR && hyp(p.x - n.x, p.z - n.z) > 60) kanEnd();
}
// オジジ: うごく秘密基地
let oj = null; // いかりを おろした オジジ { g, x, y, z, P: 足場 }
const OJS = [
  [-0.12, 1.66, 0.42],
  [-0.92, 1.33, 0.42],
  [0.1, 1.7, -0.22],
  [1.02, 1.28, -0.02],
];
let ojV = [];
function ojDress() {
  const o = denModel('x_oji'),
    tu = o.g.children[0];
  if (!o.fu) tu.add((o.fu = new T.Group()));
  for (const c of [...o.fu.children]) o.fu.remove(c), c.geometry.dispose();
  S.den.f.forEach((k, i) => {
    if (!k || !FURN[k]) return;
    const m = new T.Mesh(furnGeo(k, 0).clone(), propMat);
    m.scale.setScalar(0.72);
    m.position.set(...OJS[i]);
    m.castShadow = true;
    o.fu.add(m);
  });
  // 実った 野菜
  ojV = range(6).map((i) => {
    const m = new T.Mesh(sph(0.1, 12, 9), M_('#ff7a3c', { e: 0.1 }));
    m.position.set(0.5 + ((i % 3) - 1) * 0.25, 1.62 - ((i % 3) - 1) * 0.05, 0.42 + (i > 2 ? 0.13 : -0.13) - ((i % 3) - 1) * 0.09);
    o.fu.add(m);
    return m;
  });
}
function ojFree() {
  if (!oj) return;
  for (const p of oj.P) platforms.splice(platforms.indexOf(p), 1);
  oj.g.remove(oj.in);
  scene.remove(oj.g);
  oj = null;
}
function ojAnchor() {
  const p = P.pos.clone(),
    yw = P.yaw,
    y = Math.max(height(p.x, p.z), 0);
  if (dimOf(p.x)) return toast('ここでは、いかりを おろせないみたい');
  if (Math.abs(p.y - y) > 2) return toast('水の上か、地面の上で いかりを おろそう');
  mountOff(1);
  const o = denModel('x_oji'),
    g = new T.Group(),
    i = new T.Group(),
    s = MOUNTS.x_oji.s;
  i.scale.setScalar(s);
  i.add(o.g);
  g.add(i);
  g.position.set(p.x, y, p.z);
  g.rotation.y = yw;
  scene.add(g);
  const P_ = [
    [3.55, 1.24],
    [3.0, 1.62],
    [2.5, 1.98],
    [1.95, 2.24],
    [1.3, 2.36],
  ].map(([r, h]) => ({ x: p.x, z: p.z, y: y + h, r }));
  platforms.push(...P_);
  oj = { g, in: i, x: p.x, y, z: p.z, P: P_, o };
  P.pos.set(p.x, y + 2.45, p.z);
  P.vel.set(0, 1, 0);
  P.ground = false;
  Snd.play('splash');
  puff(dnV(p.x + Math.sin(yw) * 3, y + 0.3, p.z + Math.cos(yw) * 3), 26, ['#fff', '#bdf3ff'], { s: 4, vy: 5, g: 9 });
  toast('いかりを おろした！ せなかの 島で、のんびり しよう。つりも できるよ');
  save(1);
}
function ojPick() {
  const n = Math.floor(S.den.v);
  if (!n) return toast('まだ 実っていないみたい。オジジと 旅を していると、だんだん 実るよ');
  const L = Object.keys(CROPS).filter((k) => !CROPS[k][6] && !['himawari', 'hoshi'].includes(k)),
    k = L[(Math.random() * L.length) | 0];
  S.den.v = 0;
  S.bag[k] = Math.min(99, have(k) + n);
  Snd.play('got');
  toast(`せなかの はたけで、${CROPS[k][0]}が ${n}こ とれた！`);
  save(1);
}
function stepOj(dt, t) {
  if (S.book.x_oji && S.den.v < 6 && (oj || P.mt?.k == 'x_oji')) S.den.v = Math.min(6, S.den.v + dt / 45);
  if (oj || P.mt?.k == 'x_oji') ojV.forEach((m, i) => (m.visible = i < Math.floor(S.den.v)));
  if (!oj) return;
  oj.o.anim(t);
  if (hyp(P.pos.x - oj.x, P.pos.z - oj.z) > 140) ojFree();
}
MORE.oji = (b) => {
  const cur = MORE.oji.i || 0,
    L = Object.keys(FURN).filter(
      (k) =>
        FURN[k][3] &&
        !FURN[k].mine &&
        S.homes.some((h) => (h.own[k] || 0) > 0) &&
        (FURN[k][2] || 1) <= 0.75 &&
        !isPlot(k) &&
        !FURN[k].wall,
    );
  b.innerHTML = `<h2>オジジの せなかを かざる</h2><p>もっている 小さめの 家具を、4つまで かざれます。家に おいた 分とは べつに 使えます。</p><div class="slots">${range(
    4,
  )
    .map(
      (i) =>
        `<button data-s="${i}" aria-pressed="${cur == i}">${['まんなか', '小屋の前', 'うしろ', 'やしの下'][i]}${S.den.f[i] ? '：' + FURN[S.den.f[i]][0] : ''}</button>`,
    )
    .join(
      '',
    )}</div><div class="grid"><button class="it" data-k="" aria-pressed="${!S.den.f[cur]}"><canvas width="8" height="8"></canvas><b>なし</b></button>${L.map(
    (k) =>
      `<button class="it" data-k="${k}" aria-pressed="${S.den.f[cur] == k}"><canvas data-u="${k}" width="160" height="160"></canvas><b>${FURN[k][0]}</b></button>`,
  ).join('')}</div>`;
  for (const e of b.querySelectorAll('[data-s]')) e.onclick = () => ((MORE.oji.i = +e.dataset.s), Snd.play('ui'), redraw());
  for (const e of b.querySelectorAll('[data-k]'))
    e.onclick = () => ((S.den.f[cur] = e.dataset.k), Snd.play('got'), ojDress(), save(1), redraw());
  thumbQ = [...b.querySelectorAll('[data-u]')];
};
// ---- ボタン ----
const denName = () => {
  const m = P.mt,
    d = m.d.den;
  if (d == 'rai') return 'いなずま\n渡り';
  if (d == 'cla')
    return m.deep || (canDive() && !m.hold) ? '' : m.hold ? (hyp(P.vel.x, P.vel.z) > 5 ? 'なげる' : 'つむ') : 'つかむ';
  if (d == 'mok') return DNB.mok[S.den.s][0];
  if (d == 'mir') return m.d.deep && (canDive() || m.deep) ? '' : m.fm ? 'もどる' : 'うつし身';
  if (d == 'elm') return 'みのり';
  if (d == 'kan') return 'うたう';
  return 'いかり';
};
function denSkill() {
  const m = P.mt,
    d = m?.d.den;
  if (!d || talk.on || panel) return;
  if (d == 'rai') raiGo(m);
  if (d == 'cla' && !m.deep && !(canDive() && !m.hold) && !m.fly) m.hold ? claThrow(m) : claGrab(m);
  if (d == 'mok') mokDo(m, S.den.s);
  if (d == 'mir' && !(m.d.deep && (canDive() || m.deep))) denForm(m, m.fm ? null : S.den.s);
  if (d == 'elm') elmTree(m);
  if (d == 'kan') kanSing(m);
  if (d == 'oji') ojAnchor();
  denHud();
}
function denBtn(i) {
  const m = P.mt,
    d = m?.d.den;
  if (!DNB[d]?.[i] || talk.on || panel) return;
  if (d == 'oji') return i == 0 ? ojAnchor() : i == 1 ? ojPick() : openPanel('oji');
  S.den.s = i;
  if (d == 'mok') mokDo(m, i);
  if (d == 'mir') denForm(m, m.fm == i + 1 ? null : i);
  denHud();
}
function denHud() {
  let e = $('#dnb');
  const d = P.mt?.d.den,
    L = DNB[d];
  if (!e) {
    e = document.createElement('div');
    e.id = 'dnb';
    e.innerHTML = '<div></div><p id="dnt"></p>';
    $('#hud').append(e);
  }
  const q = L ? d : '';
  if (e.dataset.d !== q) {
    e.dataset.d = q;
    e.firstChild.innerHTML = (L || []).map(([n, c], i) => `<button data-n="${i}" style="--c:${c}">${n}</button>`).join('');
    for (const b of e.querySelectorAll('[data-n]')) b.onclick = () => (b.blur(), denBtn(+b.dataset.n));
  }
  for (const b of e.querySelectorAll('[data-n]'))
    b.classList.toggle('on', d == 'mir' ? P.mt.fm == +b.dataset.n + 1 : d == 'mok' && S.den.s == +b.dataset.n);
}
function stepDenMount(dt, t) {
  const m = P.mt;
  if (!m?.den) return;
  m.den.anim(t);
  // 会うときと ちがい、足もとを 地面に あわせる
  const f = { rai: -0.22, mok: -0.35, mir: -0.35 }[MOUNTS[m.k].den] || 0;
  m.den.g.position.y += f;
  ({ rai: raiStep, cla: claStep, mir: mirStep, elm: elmStep, kan: kanStep })[MOUNTS[m.k].den]?.(m, dt, t);
  if (m.k == 'x_mok' && P.vel.y < -6) P.vel.y = -6; // 雲なので ふわっと おりる
  m.q.position.set(P.pos.x, P.pos.y + (m.d.fly && !m.sm ? 0.1 : 0), P.pos.z);
  if (m.k == 'x_oji') m.q.rotation.x = 0;
  seat(hero.g);
}
// 雲の足場や おんぷで のる高さが かわるとき、速さも
const denSpeed = (m) => (m.wall ? 3 : m.d.den == 'cla' && !m.deep && P.ground && slopeAt(P.pos.x, P.pos.z) > 0.9 ? 8 : 0);

function stepDen(dt, t) {
  dnPerches(dt);
  stepElF(dt);
  stepOj(dt, t);
  stepDenMount(dt, t);
  stepMeet(dt, t);
  dnSayT = Math.max(0, dnSayT - dt);
  const e = $('#dnt');
  if (e && !dnSayT && !DNX?.txt && e.textContent) e.textContent = '';
  if (DNX?.txt && !dnSayT) {
    if (!e) denHud();
    $('#dnt').textContent = DNX.txt;
  }
  if (oroSky <= 0 && G.dsnow) G.dsnow = 0;
  G.dfog = lerp(G.dfog || 0, DNX?.k == 'x_oji' && DNX.st == 'wild' ? 0.006 : 0, Math.min(1, dt * 0.6));
}
