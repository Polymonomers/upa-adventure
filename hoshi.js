'use strict';
// 形のある きらめきと、ひくい丘の 星空

// ---- きらめきの形 ---- 0 まる 1 星 2 ハート 3 花びら 4 きらっ 5 あわ 6 葉っぱ 7 こばん 8 くも
const TRS = {
  t_petal: [3, 0.2],
  t_star: [0, 0.11],
  t_bub: [5, 0.19],
  t_rain: [0, 0.15],
  comet: [4, 0.2],
  t_cloud: [8, 0.24],
  sg_coin: [7, 0.18],
  t_heart: [0, 0.15],
  t_gold: [4, 0.19],
  t_leaf: [6, 0.2],
  // ハートと星は、千年まえの たからばこ だけの形
  uro_trail: [1, 0.27, 1],
  t6_kokoro: [2, 0.28, 1],
};
ITEMS.uro_trail.n = '時の かけらの星';
ITEMS.t6_kokoro = { n: '千年の ハート', s: 'trail', trail: ['#ff4f86', '#ff8fb8', '#ffc23a', '#ff6f6f', '#c98aff'] };
// うぱが かくれないように、足もとの すぐ後ろへ 小さく のこす
function trailPuff(p, id, yaw) {
  const [sh, sz, sp] = TRS[id] || [0, 0.15],
    a = p.clone();
  a.x -= Math.sin(yaw) * 0.75;
  a.z -= Math.cos(yaw) * 0.75;
  puff(a, 1, ITEMS[id].trail, { s: 0.45, vy: 0.22, g: -0.08, sz, l: sp ? 1.7 : 1.3, y: 0.3, r: 0.35, sh });
  if (sp && Math.random() < 0.25)
    puff(a, 1, ['#ffffff', '#fff3b0'], { s: 0.6, vy: 0.4, g: -0.1, sz: 0.13, l: 1, y: 0.35, r: 0.4, sh: 4 });
}
// きせかえの画面に かく形
function trailShape(g, k, x, y, r, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  if (k == 1 || k == 4)
    for (let i = 0, n = k == 1 ? 10 : 8; i < n; i++) {
      const w = (i / n) * TAU - Math.PI / 2,
        q = r * (i % 2 ? (k == 1 ? 0.5 : 0.26) : 1.25);
      g.lineTo(Math.cos(w) * q, Math.sin(w) * q);
    }
  else if (k == 2) {
    g.moveTo(0, r);
    g.bezierCurveTo(-r * 1.9, -r * 0.2, -r * 0.9, -r * 1.4, 0, -r * 0.45);
    g.bezierCurveTo(r * 0.9, -r * 1.4, r * 1.9, -r * 0.2, 0, r);
  } else if (k == 3) {
    g.moveTo(0, r);
    g.quadraticCurveTo(-r * 1.2, -r * 0.3, -r * 0.35, -r);
    g.lineTo(0, -r * 0.65);
    g.lineTo(r * 0.35, -r);
    g.quadraticCurveTo(r * 1.2, -r * 0.3, 0, r);
  } else if (k == 6) {
    g.moveTo(0, -r * 1.2);
    g.quadraticCurveTo(r * 1.1, 0, 0, r * 1.2);
    g.quadraticCurveTo(-r * 1.1, 0, 0, -r * 1.2);
  } else if (k == 7) g.ellipse(0, 0, r * 0.7, r * 1.1, 0, 0, TAU);
  else if (k == 8)
    for (const [u, v, w] of [
      [-0.6, 0.2, 0.55],
      [0, -0.15, 0.75],
      [0.65, 0.2, 0.5],
    ])
      g.moveTo(u * r + w * r, v * r), g.arc(u * r, v * r, w * r, 0, TAU);
  else g.arc(0, 0, r, 0, TAU);
  if (k == 5) (g.lineWidth = r * 0.3), (g.strokeStyle = g.fillStyle), g.stroke();
  else g.fill();
  g.restore();
}

// ---- 星空 ---- ねころんで見あげる。天の川、流れ星、ふたりで つくる星座
const HGL = `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
function makeHoshi(yaw) {
  const R = 900,
    g = new T.Group(),
    r = rng(1000),
    // よこ ax・たて el（度）を、空の向きに
    D = (ax, el, k = R) => {
      const y = yaw - (ax * Math.PI) / 180,
        e = (el * Math.PI) / 180;
      return V3(Math.sin(y) * Math.cos(e), Math.sin(e), Math.cos(y) * Math.cos(e)).multiplyScalar(k);
    },
    add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide },
    U_ = { t: U.rt, al: { value: 0 }, h: { value: 800 } },
    ax = D(-34, 14, 1)
      .cross(D(26, 58, 1))
      .normalize(); // 天の川の じく（ななめに 空をよこぎる）
  // 天の川の もや
  const milk = new T.Mesh(
    new T.SphereGeometry(R + 60, 40, 24),
    new T.ShaderMaterial({
      ...add,
      uniforms: { al: U_.al, a: { value: ax }, c0: { value: D(-4, 38, 1) }, t: U.rt },
      vertexShader: HGL,
      fragmentShader: `varying vec3 d;uniform float al,t;uniform vec3 a,c0;${GLSL_NOISE}
void main(){vec3 v=normalize(d);float m=dot(v,a);vec3 f=normalize(c0-a*dot(c0,a)),b=cross(a,f);vec2 q=vec2(atan(dot(v,b),dot(v,f))*3.,m*4.);
float n=fb(q*1.6+3.),k=fb(q*3.4+20.);float w=exp(-pow((m+(n-.5)*.16)/.17,2.));float c=exp(-pow((m+(n-.5)*.1)/.07,2.));float dk=smoothstep(.45,.72,k)*c;
vec3 o=mix(vec3(.16,.2,.55),vec3(.62,.36,.72),n)*w*(.35+n)+vec3(1.,.82,.72)*c*.34*n;o*=1.-dk*.7;gl_FragColor=vec4(o*.85,al*smoothstep(-.02,.22,v.y));}`,
    }),
  );
  // 星
  const N = 3600,
    p = new Float32Array(N * 3),
    c = new Float32Array(N * 3),
    s = new Float32Array(N * 2),
    CO = ['#ffffff', '#cfe2ff', '#fff0c8', '#ffd2c0', '#b8d0ff'].map((q) => C(q)),
    v = V3();
  for (let i = 0; i < N; i++) {
    const mk = i > 1500;
    do {
      v.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1);
    } while (v.lengthSq() > 1 || v.lengthSq() < 0.01);
    v.normalize();
    if (mk) v.addScaledVector(ax, -v.dot(ax) * (0.86 + r() * 0.14)).normalize();
    v.y = Math.abs(v.y);
    p.set([v.x * R, v.y * R, v.z * R], i * 3);
    const q = CO[(r() * 5) | 0],
      b = r() ** 7;
    c.set([q.r, q.g, q.b], i * 3);
    s.set([mk ? 0.9 + r() * 1.1 : 1.5 + r() * 1.6 + b * 7.5, r() * TAU], i * 2);
  }
  const PT = (P_, C_, S_, u = {}) => {
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.BufferAttribute(P_, 3));
    q.setAttribute('col', new T.BufferAttribute(C_, 3));
    q.setAttribute('s', new T.BufferAttribute(S_, 2));
    const m = new T.Points(
      q,
      new T.ShaderMaterial({
        ...add,
        uniforms: { ...U_, k: { value: 1e4 }, ...u },
        vertexShader:
          'attribute vec3 col;attribute vec2 s;uniform float t,h,k;varying vec3 c;varying float b,z;void main(){c=col;z=s.x;float o=k>9e3?1.:smoothstep(0.,.5,k-s.y);b=(k>9e3?.62+.38*sin(t*(1.+fract(s.y*7.)*2.4)+s.y):.9+.1*sin(t*3.+s.y))*o;gl_PointSize=s.x*(1.+(k>9e3?0.:(1.-smoothstep(0.,1.2,k-s.y))*1.6))*h/420.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 c;varying float b,z;uniform float al;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);float a=smoothstep(.5,0.,d);a=a*a*a+smoothstep(.16,.05,d);if(z>4.5)a+=(smoothstep(.035,0.,abs(p.x))+smoothstep(.035,0.,abs(p.y)))*smoothstep(.5,0.,d)*.7;gl_FragColor=vec4(c*a,b*al);}',
      }),
    );
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  g.add(milk);
  PT(p, c, s);
  // 空にはる 光のおび。u は じゅんばん
  const RIB = (L, w, frag, u) => {
    const P_ = [],
      Q = [],
      I = [];
    L.forEach(([a, b], i) => {
      const sd = b.clone().sub(a).cross(a).normalize().multiplyScalar(w);
      for (const [e, f] of [
        [a, 0],
        [b, 1],
      ])
        for (const z of [-1, 1]) P_.push(e.x + sd.x * z, e.y + sd.y * z, e.z + sd.z * z), Q.push(i + f, z);
      const o = i * 4;
      I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
    });
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.Float32BufferAttribute(P_, 3));
    q.setAttribute('e', new T.Float32BufferAttribute(Q, 2));
    q.setIndex(I);
    const m = new T.Mesh(
      q,
      new T.ShaderMaterial({
        ...add,
        uniforms: { al: U_.al, t: U.rt, ...u },
        vertexShader:
          'attribute vec2 e;varying vec2 v;void main(){v=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: frag,
      }),
    );
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  // 流れ星
  const fly = [];
  const shoot = (big) => {
    const a = -34 + Math.random() * 60,
      e = 34 + Math.random() * 24,
      dx = (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 12),
      dy = -(9 + Math.random() * 9),
      k = { value: 0 },
      cl = { value: C(['#ffffff', '#bfe4ff', '#ffe9a8', '#ffc8e4'][(Math.random() * 4) | 0]) },
      m = RIB(
        [[D(a, e), D(a + dx * (big ? 1.35 : 1), e + dy * (big ? 1.35 : 1))]],
        big ? 9 : 4 + Math.random() * 2.5,
        'varying vec2 v;uniform float k,al;uniform vec3 cl;void main(){float x=v.x,y=abs(v.y);float a=step(x,k)*smoothstep(k-.55,k,x);float w=mix(.12,.62,smoothstep(k-.55,k,x));float s=a*a*smoothstep(w,0.,y);float h=smoothstep(.06,0.,length(vec2((x-k)*1.,y*.05)))*1.5;gl_FragColor=vec4(mix(cl,vec3(1.),a*a)*(s*1.5+h),al*smoothstep(1.5,1.,k));}',
        { k, cl },
      );
    const o = { m, k, t: 0, l: big ? 1.7 : 1.15 + Math.random() * 0.4, big, at: D(a + dx * 0.6, e + dy * 0.6, 30) };
    fly.push(o);
    note_(1568 + Math.random() * 700, 0, 1.1, big ? 0.07 : 0.035);
    if (big) note_(2093, 0.12, 1.3, 0.05);
    return o;
  };
  // 星座: 点と、つなぐ線。すこしずつ あらわれる
  const seiza = (cx, cy, pts, all, col, sc = 1) => {
    const k = { value: 0 },
      E = pts.map(([x, y]) => D(cx + (x * sc) / Math.cos((cy * Math.PI) / 180), cy + y * sc, R - 20)),
      q = C(col),
      first = pts.map((_, i) =>
        Math.max(
          0,
          all.findIndex((l) => l.includes(i)),
        ),
      ),
      lines = all.filter(([a, b]) => a != b); // 目は、点だけ
    PT(
      new Float32Array(E.flatMap((e) => [e.x, e.y, e.z])),
      new Float32Array(E.flatMap(() => [1, 0.96, 0.82])),
      new Float32Array(pts.flatMap(([, , z], i) => [z || 10, first[i]])),
      { k },
    );
    RIB(
      lines.map(([a, b]) => [E[a], E[b]]),
      1.5,
      'varying vec2 v;uniform float k,al,t;uniform vec3 cl;void main(){float o=smoothstep(0.,.03,k-v.x);float y=abs(v.y);gl_FragColor=vec4(cl*(smoothstep(1.,.3,y)*.75+smoothstep(.5,0.,y)*.5),o*al*(.82+.18*sin(t*2.+v.x)));}',
      { k, cl: { value: q } },
    );
    return { k, n: lines.length };
  };
  const EL = 33,
    hd = range(10).map((i) => [Math.sin(i * 0.628) * 9.4, Math.cos(i * 0.628) * 6.6, i % 2 ? 8 : 11]),
    gill = (s) => [
      [s * 13.4, 9.6, 12],
      [s * 15.6, 4.2, 10],
      [s * 14.6, -1.4, 9],
    ];
  const upa = seiza(
      -7,
      EL,
      [...hd, ...gill(1), ...gill(-1), [-4.3, 0.6, 16], [4.3, 0.6, 16], [-1.9, -1.9, 7], [0, -2.9, 7], [1.9, -1.9, 7]],
      [
        ...range(10).map((i) => [i, (i + 1) % 10]),
        [1, 10],
        [2, 11],
        [3, 12],
        [9, 13],
        [8, 14],
        [7, 15],
        [16, 16],
        [17, 17],
        [18, 19],
        [19, 20],
      ],
      '#ff9cc8',
      0.85,
    ),
    // 赤ちゃんの わっか: まるい頭と つぶらな目、にょろっとした からだ、ぴんと立った しっぽ
    wak = seiza(
      18,
      EL + 13,
      [
        ...range(7).map((i) => [-4 + Math.sin(i * 0.898 + 2.7) * 2.7, 2.6 + Math.cos(i * 0.898 + 2.7) * 2.3, i ? 8 : 10]),
        [-2.6, -2.2, 8],
        [-0.4, -3.6, 9],
        [1.5, -2, 8],
        [3.4, -3.5, 9],
        [5.5, -2.1, 8],
        [6.3, 0.6, 8],
        [5.6, 2.9, 15],
        [-4.9, 2.9, 14],
      ],
      [...range(7).map((i) => [i, (i + 1) % 7]), [0, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [14, 14]],
      '#8fe0ff',
      0.95,
    );
  g.renderOrder = 3;
  scene.add(g);
  return {
    g,
    D,
    upa,
    wak,
    fly,
    shoot,
    al: U_.al,
    step(dt) {
      U_.h.value = fx.material.uniforms.h.value * 1.0;
      g.position.copy(cam.position);
      for (let i = fly.length - 1; i >= 0; i--) {
        const f = fly[i];
        f.t += dt;
        f.k.value = (f.t / f.l) * 1.12;
        if (f.k.value < 1.5) continue;
        g.remove(f.m);
        f.m.geometry.dispose();
        f.m.material.dispose();
        fly.splice(i, 1);
      }
    },
    end() {
      scene.remove(g);
      g.traverse((o) => (o.geometry?.dispose(), o.material?.dispose()));
    },
  };
}

// 三人で ねころぶ 場面。at は たき火
function hoshiScene(at, done) {
  const yaw = Math.PI * 1.86, // 月と はんたいがわ
    f = V3(Math.sin(yaw), 0, Math.cos(yaw)),
    rt = V3(-Math.cos(yaw), 0, Math.sin(yaw)),
    H = makeHoshi(yaw),
    put_ = (o, x, z) => {
      const a = at.x + rt.x * x + f.x * z,
        b = at.z + rt.z * x + f.z * z;
      o.set(a, height(a, b), b);
    };
  let ph = 0,
    t0 = 0,
    wish = 0,
    gap = 1,
    look = [0, 21],
    now = [0, 17],
    tapT = 0,
    got = 0;
  const wx0 = G.wx,
    tapF = (e) => !talk.on && !panel && !e.target.closest?.('button,#talk,#panel') && (tapT = 0.25);
  G.wx = 0;
  document.body.classList.add('sky6');
  addEventListener('pointerdown', tapF);
  put_(P.pos, 0, 3);
  P.vel.set(0, 0, 0);
  uruDo = { st: 'with', run: 1 };
  const go = (n) => ((ph = n), (t0 = 0)),
    WISH = [
      'ウルの ねがい 「あしたも、三人で あそべますように！」',
      'わっかの ねがい 「きゅきゅ！」……おやつが いっぱい、だって',
      'うぱの ねがい …… ひみつ。',
    ];
  const o = {
    H,
    cam(dt) {
      t0 += dt;
      H.step(dt);
      H.al.value = Math.min(1, H.al.value + dt * 0.6);
      S.time = 0.68;
      U.cloud.value = -1; // 雲のない夜
      P.yaw = yaw;
      hero.g.rotation.x = -0.34;
      if (uru)
        put_(uru.g.position, -1.55, 2.9),
          (uru.g.rotation.y = yaw + 0.1),
          (uru.g.rotation.x = -0.34),
          uru.h.animate(dt, { speed: 0 });
      if (bud) put_(bud.g.position, 1.45, 3), (bud.g.rotation.y = yaw - 0.1), (bud.g.visible = true);
      for (const i of [0, 1]) now[i] = lerp(now[i], look[i], 1 - Math.exp(-dt * 0.9));
      const c = V3();
      put_(c, 0, -2.1);
      c.y = Math.max(c.y, P.pos.y) + 0.95;
      cam.position.copy(c);
      const v = H.D(now[0] + Math.sin(U.rt.value * 0.13) * 1.2, now[1] + Math.sin(U.rt.value * 0.17) * 0.6, 100);
      cam.lookAt(c.x + v.x, c.y + v.y, c.z + v.z);
      if (talk.on) return;
      tapT = Math.max(0, tapT - dt);
      const press = tapT > 0 || In.jump > 0;
      if (press) (tapT = 0), (In.jump = 0);
      if (ph == 0) {
        fade(1 - sstep(0.2, 2.2, t0));
        if (t0 > 3.4) {
          go(1);
          say(
            'ウル',
            [
              'わあ……！ ねころぶと、空が ぜんぶ 見える！',
              '白い川みたいなのが、天の川だよ。',
              'ほら、流れ星！ 光っているあいだに、ねがいごとを しよう！',
            ],
            () => go(2),
          );
        }
      } else if (ph == 2) {
        // 流れ星に ねがいごと。3つ かなったら（ゆっくり待っても）つぎへ
        if ((gap -= dt) < 0) (gap = 1.5 + Math.random() * 1.1), H.shoot(!got || Math.random() < 0.4);
        if (!wish && t0 < 6) capt(touch ? '流れ星が 光ったら、画面を タッチ！' : '流れ星が 光ったら、クリックか Space！');
        if (press) {
          const s = H.fly.find((q) => q.k.value < 1.1);
          if (s) {
            capt(WISH[wish++]);
            got = 1;
            gap = 2.6;
            s.big || (s.t *= 0.6);
            [784, 988, 1319, 1568].forEach((n, i) => note_(n, i * 0.09, 0.9, 0.09));
            puff(cam.position.clone().add(s.at), 26, ['#fff', '#ffe27a', '#ffb8d8'], {
              s: 4,
              vy: 1,
              g: 0,
              l: 1.6,
              sz: 0.9,
              sh: 1,
            });
            t0 = 0;
            if (wish > 2) go(3);
          } else H.fly.length || capt('まだまだ……。光るのを まとう');
        }
        if (t0 > 16 && wish < 3) capt(WISH[wish++]), (t0 = 7), wish > 2 && go(3);
      } else if (ph == 3) {
        if (t0 > 3.6 && look[1] != 33) {
          look = [-4, 27];
          capt('ウル「ねえ、あの星と あの星を つなぐと……」');
          look[1] = 33;
        }
        const k = Math.max(0, t0 - 5.5) * 2.6,
          q = H.upa.k.value | 0;
        H.upa.k.value = Math.min(H.upa.n + 2, k);
        if ((H.upa.k.value | 0) > q && q < H.upa.n) note_([523, 587, 659, 784, 880, 1047][q % 6], 0, 0.7, 0.07);
        if (k > H.upa.n + 3) {
          go(4);
          capt('');
          say(
            'ウル',
            [
              'ほら、うぱの顔！ 「うぱ座」って 名前に しようよ。',
              '（わっかが、「きゅ？」と じぶんを ゆびさした）',
              'もちろん！ わっかの星も、さがしてあげるね。',
            ],
            () => go(5),
          );
        }
      } else if (ph == 5) {
        look = [12, 40];
        const k = Math.max(0, t0 - 1.6) * 3,
          q = H.wak.k.value | 0;
        H.wak.k.value = Math.min(H.wak.n + 2, k);
        if ((H.wak.k.value | 0) > q && q < H.wak.n) note_([659, 784, 880, 1047, 1175, 1319][q % 6], 0, 0.7, 0.07);
        if (k > 2) capt('「わっか座」が できた！ しっぽの先が、いちばん 光ってる');
        if (k > H.wak.n + 5) go(6), capt('');
      } else if (ph == 6) {
        // 流星群
        look = [2, 36];
        if (t0 < 8 && (gap -= dt) < 0) (gap = 0.1 + Math.random() * 0.22), H.shoot(Math.random() < 0.22);
        if (t0 > 1 && t0 < 5) capt('流れ星が、つぎから つぎへ……！');
        if (t0 > 6.5) capt('');
        if (t0 > 9) {
          go(7);
          say(
            'ウル',
            [
              '……ねえ、うぱ。もし、とおくに 行っちゃっても、おなじ星を 見てたら、いっしょに いるのと おなじ、かな。',
              '……ううん、なんでもない！ ただ、きいてみた だけ！',
              '（わっかは、もう ふたりの あいだで ねむっている）',
            ],
            () => go(8),
          );
        }
      } else if (ph == 8) {
        if (t0 > 0.6 && !o.last) (o.last = 1), H.shoot(1);
        fade(sstep(1.8, 4, t0));
        if (t0 > 4.4) o.end(), done();
      }
    },
    end() {
      if (o.off) return;
      o.off = 1;
      G.sky6 = null;
      G.wx = wx0;
      U.cloud.value = 0;
      H.end();
      capt('');
      document.body.classList.remove('sky6');
      removeEventListener('pointerdown', tapF);
      hero.g.rotation.x = 0;
      if (uru) uru.g.rotation.x = 0;
      uruDo = null;
      In.jump = 0;
      Cam.yaw = yaw + Math.PI;
      Cam.pitch = 0.25;
    },
  };
  return (G.sky6 = o);
}
