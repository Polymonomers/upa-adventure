// ゲーム本体: 進行、操作、カメラ、描画、画面
'use strict';
const $ = (s) => document.querySelector(s),
  esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt() + ';');
const KEY = 'upa-adventure-v1',
  fresh = () => ({
    v: 1,
    t: 0,
    pearls: 0,
    items: { pink: 1 },
    eq: { skin: 'pink' },
    abil: {},
    q: {},
    chest: {},
    ct: {},
    way: { 0: 1 },
    pos: null,
    time: 0.16,
    track: null,
    board: null,
    boardN: 0,
    set: { q: 'auto', vol: 0.6, bgm: 1, sens: 1 },
    ...freshMore(),
  });
let S = fresh();
const valid = (o) => o && o.v === 1 && o.items && o.q;
// セーブから、知っている項目だけを取り出す。こわれたデータや、はりつけられたコードでも安全に読めるようにする
// まえの版は、カブトムシと カブトウオが おなじ記録（kabuto）だった。1より大きければ 魚の長さなので、2つに わける
function splitKabuto(o) {
  const b = o.book;
  if (!b || typeof b != 'object' || b.kabutouo || !(b.kabuto > 1)) return o;
  const aq = o.px?.aq,
    g = o.nk?.g;
  return {
    ...o,
    book: { ...b, kabuto: 1, kabutouo: b.kabuto },
    ...(Array.isArray(aq) && { px: { ...o.px, aq: aq.map((k) => (k == 'kabuto' ? 'kabutouo' : k)) } }),
    ...(Array.isArray(g) && { nk: { ...o.nk, g: g.map((k) => (k == 'x_kabuto' ? 'x_kabutouo' : k)) } }),
  };
}
function clean(o) {
  o = splitKabuto(o);
  const f = fresh(),
    obj = (v) => (v && typeof v == 'object' ? v : {}),
    num = (v, lo, hi, d) => (typeof v == 'number' && isFinite(v) ? clamp(v, lo, hi) : d),
    int = (v, lo, hi, d) => Math.round(num(v, lo, hi, d)),
    flags = (v) =>
      Object.fromEntries(
        Object.keys(obj(v))
          .filter((k) => /^\d{1,3}$/.test(k) && v[k])
          .map((k) => [k, 1]),
      );
  f.t = num(o.t, 0, 1e14, 0);
  f.pearls = int(o.pearls, 0, 999999, 0);
  f.time = num(o.time, 0, 1, f.time);
  f.boardN = int(o.boardN, 0, 99999, 0);
  for (const k in ITEMS) if (!ITEMS[k].mine && obj(o.items)[k]) f.items[k] = 1;
  cleanMine(o, f, num, obj);
  for (const s in SLOTS) {
    const k = obj(o.eq)[s];
    if (typeof k == 'string' && f.items[k] === 1 && slotOf(f, k) == s) f.eq[s] = k;
  }
  for (const k in ABIL) if (obj(o.abil)[k]) f.abil[k] = 1;
  for (const k of [...Object.keys(Qs), 'board']) {
    const q = obj(obj(o.q)[k]);
    if (q.st !== 1 && q.st !== 2) continue;
    const got = [...new Set(Array.isArray(q.got) ? q.got : [])].filter((i) => Number.isInteger(i) && i >= 0 && i < 60);
    f.q[k] = { st: q.st, got };
  }
  const b = obj(o.board);
  if (f.q.board && Number.isInteger(b.k) && BOARD[b.k])
    f.board = { k: b.k, n: int(b.n, 1, 20, 5), pay: int(b.pay, 0, 500, 20), seed: int(b.seed, 0, 1e9, 1) };
  else delete f.q.board;
  f.chest = flags(o.chest);
  cleanChest(f, o, obj);
  f.way = { 0: 1, ...flags(o.way) };
  if (Array.isArray(o.pos) && o.pos.length == 3 && o.pos.every((v) => typeof v == 'number' && isFinite(v)))
    f.pos = [clamp(o.pos[0], -3150, 21150), clamp(o.pos[1], -60, 250), clamp(o.pos[2], -950, 950)];
  if (Object.keys(f.q).includes(o.track)) f.track = o.track;
  cleanMore(o, f, num, obj);
  const c = obj(o.set);
  f.set = {
    q: ['high', 'mid', 'low'].includes(c.q) ? c.q : 'auto',
    vol: num(c.vol, 0, 1, 0.6),
    bgm: num(c.bgm, 0, 1, 1),
    sens: num(c.sens, 0.4, 2, 1),
  };
  return f;
}
const adopt = (o) => {
  S = clean(o);
  syncMine();
};
try {
  const l = JSON.parse(localStorage.getItem(KEY));
  if (valid(l)) adopt(l);
} catch (e) {}
// セーブコード: ほかの端末やブラウザへ引っこすための文字列
const toCode = () =>
  'UPA1-' + btoa(JSON.stringify(S).replace(/[\u0080-\uffff]/g, (c) => '\\u' + c.charCodeAt().toString(16).padStart(4, '0')));
function fromCode(text) {
  const m = String(text)
    .replace(/\s+/g, '')
    .match(/UPA1-([A-Za-z0-9+/]+=*)/);
  try {
    const o = JSON.parse(atob(m[1]));
    return valid(o) ? clean(o) : null;
  } catch (e) {
    return null;
  }
}
// claude.ai の上で新しい版に入れかわったとき、題名画面にもどさずつづきから始める
const hot = window.claude?.hot,
  hotData = hot?.ready ? new Promise((ok) => hot.ready(ok)) : Promise.resolve(hot?.data);
hot?.snapshot?.(() => ({ S: G.realS || S, playing: G.playing }));
const Cloud = {
  // claude.ai で開いたときだけ使える、本人だけの保存領域。別の端末でもつづきから遊べる（GitHub Pages では何もしない）
  doc: null,
  ok: false,
  last: 0,
  busy: false,
  remote: null,
  bootT: S.t,
  fails: 0,
  async init() {
    try {
      const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      this.doc = db.doc('data/users/' + id + '/save');
      const s = await this.doc.get();
      if (s.exists) {
        const d = JSON.parse(s.data().json);
        if (valid(d) && d.t > this.bootT) {
          if (!G.playing) {
            adopt(d);
            G.applySave?.();
            this.ok = true;
          } else {
            this.remote = d;
            toast('ほかの端末のセーブがあります。せっていから読みこめます');
          }
          return;
        }
      } else if (s.metadata?.fromCache) return;
      this.ok = true;
    } catch (e) {}
  },
  async push() {
    if (!this.ok || this.busy || G.debug) return;
    this.busy = true;
    this.last = performance.now();
    try {
      await this.doc.set({ json: JSON.stringify(S) });
      this.fails = 0;
    } catch (e) {
      if (++this.fails > 4) this.ok = false; // 一時的な失敗なら、次の機会にまた保存する
    }
    this.busy = false;
  },
};
function save(big) {
  if (!G.playing || G.debug) return;
  S.t = Date.now();
  if (P.room) {
    const h = HOMES[P.room - 1];
    S.pos = h.tt ? [oj?.x ?? 0, 0, oj?.z ?? 560] : [h.x, height(h.x, h.z), h.z + 4.9];
  } else if (P.ride) S.pos = [P.ride.from.x, P.ride.from.y, P.ride.from.z];
  else S.pos = dimOf(P.pos.x) == 'hara' ? [...S.per.b] : [P.pos.x, P.pos.y, P.pos.z];
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
  if ((big && performance.now() - Cloud.last > 4000) || performance.now() - Cloud.last > 60000) Cloud.push();
}

const G = (window.UPA = { playing: false, manual: false });
// iPadのSafariはMacと名乗るので、タッチできるMacをiPadとみなす
const UA = navigator.userAgent,
  IOS = /iP(ad|hone|od)/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1),
  MOBILE = IOS || matchMedia('(pointer:coarse)').matches,
  APP = navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
let touch; // タッチ用のボタンを出しているか。キーボードを使うと消え、画面にさわるとまた出る
function setTouch(on) {
  if (touch === on) return;
  touch = on;
  document.body.classList.toggle('touch', on);
}
setTouch(MOBILE);
const canvas = $('#view');
let ren, scene, cam, sun, hemi, sky, water, grass, hero, post, thumbs;
const P = {
    pos: V3(),
    vel: V3(),
    yaw: Math.PI,
    ground: false,
    air: 0,
    jumps: 0,
    swim: false,
    glide: false,
    light: false,
    dance: 0,
    wet: 0,
    fall: 0,
    mt: null, // 乗っている でんせつの生きもの
    fx: {}, // 料理の効果: のこり秒数
  },
  K = {},
  In = { x: 0, y: 0, jump: 0, held: false, dash: false, dive: false };
const Cam = { yaw: 0, pitch: 0.3, dist: 7.5, d: 7.5, idle: 9, at: V3(), ox: 0, oy: 0 };

// ---- 後処理: にじむ光、色調整、水中の青 ----
// 明るさを細かく持てる描画先が使えるか、1色ぬって読みもどして確かめる（使えない端末だと画面がまっ黒になるため）
function pickFormat(r) {
  const sc = new T.Scene(),
    cm = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    q = new T.Mesh(new T.PlaneGeometry(2, 2)),
    out = new T.WebGLRenderTarget(1, 1),
    px = new Uint8Array(4),
    t = { value: null },
    mk = (f) =>
      new T.ShaderMaterial({
        depthTest: false,
        uniforms: { t },
        vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: f,
      }),
    paint = mk('void main(){gl_FragColor=vec4(.9,.5,.25,1.);}'),
    copy = mk('uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vec2(.5));}'),
    draw = (m, to) => {
      q.material = m;
      r.setRenderTarget(to);
      r.render(sc, cm);
    };
  q.frustumCulled = false;
  sc.add(q);
  let found = { type: T.UnsignedByteType, samples: 0 };
  for (const [type, samples] of [
    [T.HalfFloatType, 4],
    [T.HalfFloatType, 0],
    [T.UnsignedByteType, 4],
  ]) {
    const rt = new T.WebGLRenderTarget(8, 8, { type, samples });
    draw(paint, rt);
    t.value = rt.texture;
    draw(copy, out);
    px.fill(0);
    r.readRenderTargetPixels(out, 0, 0, 1, 1, px);
    rt.dispose();
    if (Math.abs(px[0] - 230) < 5 && Math.abs(px[1] - 128) < 5) {
      found = { type, samples };
      break;
    }
  }
  r.setRenderTarget(null);
  out.dispose();
  return found;
}
class Post {
  constructor(r) {
    this.r = r;
    const { type, samples } = (this.fmt = pickFormat(r)),
      o = { type };
    this.a = new T.WebGLRenderTarget(4, 4, { ...o, samples });
    this.b = [0, 1, 2, 3].map(() => new T.WebGLRenderTarget(4, 4, o));
    this.sc = new T.Scene();
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.q.frustumCulled = false;
    this.sc.add(this.q);
    const mk = (u, f) =>
      new T.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: u,
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: 'varying vec2 u;' + f,
      });
    this.down = mk(
      { t: { value: null }, px: { value: new T.Vector2() } },
      'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;c+=min(texture2D(t,u+o*px).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,1.7,l),1.);}',
    );
    this.blur = mk(
      { t: { value: null }, d: { value: new T.Vector2() } },
      'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;float w[5];w[0]=.17;w[1]=.115;w[2]=.065;w[3]=.033;w[4]=.017;for(int i=0;i<5;i++){vec2 o=d*(float(i)*1.6+1.);c+=(texture2D(t,u+o).rgb+texture2D(t,u-o).rgb)*w[i];}gl_FragColor=vec4(c,1.);}',
    );
    this.fin = mk(
      {
        t: { value: null },
        b1: { value: null },
        b2: { value: null },
        bl: { value: 1 },
        un: { value: 0 },
        time: U.time,
        asp: { value: 1 },
      },
      `uniform sampler2D t,b1,b2;uniform float bl,un,time,asp;void main(){vec2 p=u;p+=un*vec2(sin(p.y*22.+time*1.6),cos(p.x*20.+time*1.3))*.0018;vec3 c=texture2D(t,p).rgb;if(bl>0.)c+=(texture2D(b1,p).rgb*.5+texture2D(b2,p).rgb*.55)*bl;c=mix(c,c*vec3(.5,.95,1.08)+vec3(0.,.02,.035),un);
      c*=1.02;vec3 k=max(c-.62,0.);c=min(c,vec3(.62))+.38*(1.-exp(-k/.38*.8));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.06);vec2 v=(u-.5)*vec2(min(asp,1.4),1.);c*=1.-.22*smoothstep(.35,.95,length(v));c=max(c,0.);gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}`,
    );
  }
  size(w, h) {
    this.a.setSize(w, h);
    this.b.forEach((b, i) => b.setSize(Math.max(2, w >> (i < 2 ? 2 : 4)), Math.max(2, h >> (i < 2 ? 2 : 4))));
    this.fin.uniforms.asp.value = w / h;
  }
  pass(m, to) {
    this.q.material = m;
    this.r.setRenderTarget(to);
    this.r.render(this.sc, this.cam);
  }
  render(scene, cam, bloom) {
    const r = this.r;
    r.setRenderTarget(this.a);
    r.shadowMap.autoUpdate = shadowDue();
    r.render(scene, cam);
    r.shadowMap.autoUpdate = false;
    const b = this.b,
      f = this.fin.uniforms;
    if (bloom) {
      this.down.uniforms.t.value = this.a.texture;
      this.down.uniforms.px.value.set(1 / this.a.width, 1 / this.a.height);
      this.pass(this.down, b[0]);
      const B = this.blur.uniforms;
      for (const [s, d, x, y] of [
        [0, 1, 1, 0],
        [1, 0, 0, 1],
        [0, 2, 1, 0],
        [2, 3, 1, 0],
        [3, 2, 0, 1],
      ]) {
        B.t.value = b[s].texture;
        B.d.value.set(x / b[s].width, y / b[s].height);
        this.pass(this.blur, b[d]);
      }
      f.b1.value = b[0].texture;
      f.b2.value = b[2].texture;
    }
    f.bl.value = bloom ? 1 : 0;
    f.t.value = this.a.texture;
    this.pass(this.fin, null);
    r.shadowMap.autoUpdate = true;
  }
}
// 画質。hz: 1秒に描く回数、pr: 画素の細かさ、sh: 影の細かさ、gr: 草の数、far: 木を描く距離、ms: ふちのなめらかさ
const QL = {
  high: { hz: 60, pr: 1.75, sh: 2048, gr: 26000, far: 1, bloom: 1, ms: 4 },
  mid: { hz: 45, pr: MOBILE ? 1.5 : 1.15, sh: 1024, gr: 14000, far: 0.75, bloom: 1, ms: MOBILE ? 2 : 4 },
  low: { hz: 30, pr: MOBILE ? 1 : 0.75, sh: 0, gr: 5000, far: 0.5, bloom: 0, ms: MOBILE ? 2 : 4 },
};
let ql = QL.high,
  qName = 'high',
  VW = 1, // 画面の大きさ（CSSピクセル）
  VH = 1,
  resized = false;
function setQuality(n) {
  qName = n;
  ql = QL[n];
  sun.castShadow = !!ql.sh;
  if (ql.sh) {
    sun.shadow.mapSize.set(ql.sh, ql.sh);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
  }
  const ms = Math.min(ql.ms, post.fmt.samples);
  if (post.a.samples != ms) {
    post.a.samples = ms;
    post.a.dispose();
  }
  grassN(grass[0], ql.gr);
  grassN(grass[1], (ql.gr / 7) | 0);
  resize();
}
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  VW = w;
  VH = h;
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, ql.pr));
  ren.setSize(w, h, false);
  const s = ren.getDrawingBufferSize(new T.Vector2());
  post.size(s.x, s.y);
  cam.aspect = w / h;
  cam.fov = w < h ? 66 : 52;
  cam.updateProjectionMatrix();
  // 粒の大きさを、画素の細かさによらず同じに見せる
  fx.material.uniforms.h.value = amb.material.uniforms.h.value = (s.y * 0.6) / Math.tan((cam.fov * Math.PI) / 360);
}

// ---- 建物・小物 ----
const platforms = [],
  drafts = [],
  chests = [],
  npcs = {},
  ways = [];
function ground(x, z, y) {
  let g = height(x, z);
  for (const p of platforms) {
    if ((p.off && !skyOn()) || (p.rm && p.rm != roomNow())) continue;
    if (p.fn) {
      // 形に そった 足場（オジジの せなか）
      const h = p.fn(x, z);
      if (h != null && y > h - 1.3) g = Math.max(g, h);
      continue;
    }
    if (p.r) {
      if (y > p.y - 1.3 && hyp(x - p.x, z - p.z) < p.r) g = Math.max(g, p.y);
    } else {
      const dx = x - p.x,
        dz = z - p.z,
        c = Math.cos(p.a),
        s = Math.sin(p.a),
        u = dx * c - dz * s,
        v = dx * s + dz * c;
      if (Math.abs(u) < p.w && Math.abs(v) < p.d) {
        const t = p.y + (p.arc || 0) * (1 - (u / p.w) ** 2);
        if (y > t - 1.1) g = Math.max(g, t);
      }
    }
  }
  if (P.room) g = stairG(x, z, g);
  return g;
}
const addProp = (parts, x, y, z, ry = 0, s = 1, mat) => {
  const m = new T.Mesh(merge(parts), mat || propMat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  m.scale.setScalar(s);
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
  return m;
};
function buildPlaces() {
  const VY = 6,
    house = (x, z, roof, roof2, ry, s = 1) => {
      const y = height(x, z);
      const L = [
        part(cyl(2.1, 2.35, 2.9, 20), { c: '#f3e3c8', t: '#fff8ea', p: [0, 1.35, 0] }),
        part(new T.SphereGeometry(3.15, 26, 12, 0, TAU, 0, 1.55), { c: roof, t: roof2, p: [0, 2.5, 0], s: [1, 0.82, 1] }),
        part(cyl(3.1, 2.2, 0.3, 24), { c: '#fdeed8', p: [0, 2.45, 0] }),
        part(box(1.05, 1.8, 0.2), { c: '#8a5a3c', t: '#a8754f', p: [0, 0.9, 2.22] }),
        part(cyl(0.52, 0.52, 0.2, 20), { c: '#a8754f', p: [0, 1.8, 2.22], r: [Math.PI / 2, 0, 0] }),
        part(sph(0.07), { c: '#ffd34d', p: [0.33, 0.95, 2.36] }),
        part(cyl(0.28, 0.32, 1.3), { c: '#d9b48c', p: [1.4, 5.1, -0.5] }),
        part(box(1.8, 0.15, 1), { c: '#cdbfae', p: [0, 0.02, 2.8] }),
      ];
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          u = 0.3 + (i % 3) * 0.35;
        L.push(
          part(sph(0.34, 12, 8), {
            c: '#fffaf0',
            p: [Math.sin(a) * Math.sin(u) * 3.12, 2.5 + Math.cos(u) * 2.56, Math.cos(a) * Math.sin(u) * 3.12],
            s: [1, 0.5, 1],
          }),
        );
      }
      addProp(L, x, y, z, ry, s);
      const wn = addProp(
        [-1, 1].map((q) => {
          const g = cyl(0.4, 0.4, 0.14, 18)
            .rotateX(Math.PI / 2)
            .rotateY(q * 0.85)
            .translate(Math.sin(q * 0.85) * 2.2, 1.65, Math.cos(q * 0.85) * 2.2);
          return part(g, { c: '#ffd98a' });
        }),
        x,
        y,
        z,
        ry,
        s,
        glowMat,
      );
      wn.castShadow = false;
      addCollider(x, z, 2.6 * s);
    };
  const V = VILLAGE;
  house(V.x - 15, V.z - 12, '#e0554f', '#ff9a80', 0.75, 1.1);
  house(V.x + 3, V.z - 22, '#4a9fd0', '#a6dcf5', 0.05);
  house(V.x + 24, V.z + 8, '#f0a63c', '#ffdc7a', -1.3, 1.05);
  house(V.x + 27, V.z - 17, '#8d6fd1', '#cdb6ff', -0.9);
  {
    const x = 131,
      z = 203,
      y = height(x, z),
      L = [part(box(3.6, 0.9, 1.1), { c: '#a8754f', t: '#d9a878', p: [0, 0.45, 0] })];
    for (const a of [-1, 1])
      for (const b of [-1, 1]) L.push(part(cyl(0.08, 0.08, 2.7), { c: '#8a5a3c', p: [a * 1.7, 1.35, b * 0.8] }));
    for (let i = 0; i < 8; i++)
      L.push(part(box(0.48, 0.1, 2.3), { c: i % 2 ? '#fffaf0' : '#ff7a92', p: [-1.68 + i * 0.48, 2.75, 0], r: [0.16, 0, 0] }));
    for (let i = 0; i < 5; i++)
      L.push(part(sph(0.2), { c: ['#ff6f91', '#ffd34d', '#6fd0c0', '#8d6fd1', '#7cc25f'][i], p: [-1.3 + i * 0.65, 1.08, 0] }));
    addProp(L, x, y, z, -2.3);
    addCollider(x, z, 1.6);
  }
  {
    const [x, z] = [112, 200],
      y = height(x, z);
    addProp(
      [
        part(box(2.4, 1.5, 0.14), { c: '#c4946a', t: '#d9ae84', p: [0, 1.6, 0] }),
        ...[-1, 1].map((s) => part(cyl(0.09, 0.1, 2.5), { c: '#8a5a3c', p: [s * 1.15, 1.25, 0] })),
        part(box(2.8, 0.14, 0.6), { c: '#e0554f', p: [0, 2.5, 0], r: [0.2, 0, 0] }),
        ...[
          [-0.65, 1.8, '#fff'],
          [0.05, 1.5, '#fff3b8'],
          [0.7, 1.75, '#ffd9e4'],
          [-0.5, 1.2, '#d6f4ff'],
        ].map(([a, b, c], i) => part(box(0.55, 0.45, 0.04), { c, p: [a, b, 0.1], r: [0, 0, (i - 1.5) * 0.07] })),
      ],
      x,
      y,
      z,
      0.1,
    );
    addCollider(x, z, 0.8);
    G.boardAt = V3(x, y, z);
  }
  for (const [x, z] of [
    [98, 206],
    [124, 220],
    [102, 224],
    [118, 196],
    [66, 146],
    [52, 112],
  ]) {
    const y = height(x, z);
    addProp([part(cyl(0.07, 0.11, 2.6), { c: '#5f4a42', p: [0, 1.3, 0] })], x, y, z);
    addProp([part(sph(0.27, 16, 12), { c: '#ffd37a' })], x, y + 2.7, z, 0, 1, glowMat).castShadow = false;
  }
  const planks = (n, w, d, arc) => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * 2 - 1;
      L.push(
        part(box(((w * 2) / n) * 0.9, 0.14, d * 2), {
          c: i % 3 ? '#b98a60' : '#a87a52',
          t: '#cfa277',
          p: [u * w, arc * (1 - u * u) - 0.07, 0],
          r: [0, 0, -Math.atan((2 * arc * u) / w)],
        }),
      );
    }
    for (const s of [-1, 1])
      for (let i = 0; i <= 6; i++) {
        const u = i / 3 - 1;
        L.push(part(cyl(0.09, 0.1, 3), { c: '#8a5a3c', p: [u * w * 0.98, arc * (1 - u * u) - 0.7, s * d] }));
        if (i < 6) {
          const v = (i + 1) / 3 - 1,
            a = arc * (1 - u * u),
            b = arc * (1 - v * v),
            l = hyp((v - u) * w, b - a);
          L.push(
            part(cyl(0.055, 0.055, l, 6), {
              c: '#d9ae84',
              p: [((u + v) / 2) * w, (a + b) / 2 + 0.65, s * d],
              r: [0, 0, Math.atan2(b - a, (v - u) * w) - Math.PI / 2],
            }),
          );
        }
      }
    return L;
  };
  addProp(planks(26, 14.5, 2, 2.6), BRIDGE.x, 2.1, BRIDGE.z);
  platforms.push({ x: BRIDGE.x, z: BRIDGE.z, y: 2.1, w: 14.5, d: 2, a: 0, arc: 2.6 });
  {
    const x = 38,
      z = 88;
    addProp(planks(20, 11, 1.7, 0), x, 0.95, z, 1.15);
    platforms.push({ x, z, y: 0.95, w: 11, d: 1.7, a: 1.15 });
  }
  {
    const [x, z] = landNear(402, 262, 1.8),
      y = height(x, z);
    G.lh = V3(x, y + 13.2, z);
    const L = [];
    for (let i = 0; i < 6; i++)
      L.push(part(cyl(1.95 - i * 0.16, 2.1 - i * 0.16, 2, 24), { c: i % 2 ? '#f2654f' : '#fffaf2', p: [0, 1 + i * 2, 0] }));
    L.push(
      part(cyl(1.7, 1.5, 0.3, 24), { c: '#fffaf2', p: [0, 12.1, 0] }),
      part(cone(1.4, 1.3, 24), { c: '#f2654f', p: [0, 14.8, 0] }),
      part(box(0.9, 1.7, 0.2), { c: '#2c6a86', p: [0, 0.85, 2] }),
    );
    addProp(L, x, y - 0.3, z, 2.4);
    addProp([part(cyl(0.95, 0.95, 1.9, 18), { c: '#ffe39a', k: 1.3 })], x, y + 12.9, z, 0, 1, glowMat);
    addCollider(x, z, 2.5);
  }
  for (const [i, [x, y, z, r]] of SKY.entries()) {
    platforms.push({ x, y, z, r });
    const g = rockGeo(i + 2, r),
      p = g.attributes.position;
    for (let q = 0; q < p.count; q++) {
      const Y = p.getY(q);
      p.setY(q, Y > 0 ? Math.min(Y, 0.0) : Y * (0.75 + 0.25 * Math.sin(p.getX(q))));
    }
    g.computeVertexNormals();
    const L = [
      part(g, { c: '#8a7f95', t: '#c9b8a8', p: [0, -0.55, 0], s: [1, 0.95, 1] }),
      part(cyl(r * 1.02, r * 0.96, 0.7, 36), { c: '#5a9a45', t: '#7dbb55', p: [0, -0.35, 0] }),
    ];
    for (let q = 0; q < 9; q++) {
      const a = q * 2.4 + i,
        d = r * (0.35 + (q % 4) * 0.17),
        b = new T.Mesh(PG[['pbush', 'bush', 'rock', 'pbush'][q % 4]].g, propMat);
      b.position.set(x + Math.cos(a) * d, y - 0.05, z + Math.sin(a) * d);
      b.scale.setScalar(q % 4 == 2 ? 0.45 : 0.9);
      b.rotation.y = a;
      b.castShadow = b.receiveShadow = true;
      scene.add(b);
    }
    addProp(L, x, y, z);
    const G2 = i == 4 ? 'sakura' : 'oak',
      t = new T.Mesh(PG[G2].g, propMat);
    t.position.set(x - r * 0.5, y - 0.1, z + r * 0.4 * (i % 2 ? -1 : 1));
    t.scale.setScalar(i == 4 ? 1.9 : 1.05);
    t.castShadow = true;
    scene.add(t);
    addCollider(t.position.x, t.position.z, 0.6, y + 9);
  }
  // 上むきの風
  const dr = (x, y, z, top, r = 2.6) => drafts.push({ x, y, z, top, r });
  dr(76, height(76, -322), -322, 128);
  SKY.forEach(([x, y, z, r], i) => i < 4 && dr(x + r * 0.45, y, z + r * 0.45 * (i % 2 ? 1 : -1), y + 27));
  for (const [x, z, h] of [
    [84, 258, 30],
    [385, -8, 34],
    [-345, -95, 36],
    [-262, 318, 28],
    [185, 45, 30],
    [0, -10, 26],
  ])
    dr(x, Math.max(0, height(x, z)), z, Math.max(0, height(x, z)) + h, 3);
  dr(VOLC.x, height(VOLC.x, VOLC.z + 23), VOLC.z + 23, 106, 2.4);
  for (const [x, z] of [
    [640, -540],
    [690, -470],
    [600, -600],
  ])
    dr(x, Math.max(0, height(x, z)), z, Math.max(0, height(x, z)) + 28, 3);
  const dm = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    uniforms: { t: U.time, night: U.night },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,night;${GLSL_NOISE}void main(){float a=vn(vec2(sin(u.x*6.283)*3.+sin(u.y*5.)*.6+9.,cos(u.x*6.283)*3.+u.y*5.-t*1.6));a=smoothstep(.55,.9,a);gl_FragColor=vec4(vec3(.85,1.,1.)*(1.-night*.6),(a*.42+.03)*smoothstep(0.,.05,u.y)*smoothstep(1.,.6,u.y));}`,
  });
  for (const d of drafts) {
    const m = new T.Mesh(new T.CylinderGeometry(d.r * 1.15, d.r * 0.85, d.top - d.y, 28, 1, true), dm);
    m.position.set(d.x, (d.y + d.top) / 2, d.z);
    m.renderOrder = 3;
    scene.add(m);
  }
  WAYS.forEach(([n, x, z, sea, wy], i) => {
    const [X, Z] = sea ? [x, z] : landNear(x, z, 1.5, 120, 0.7),
      y = wy ?? height(X, Z),
      m = addProp(
        [
          part(cyl(0.75, 0.95, 0.35, 8), { c: '#a9a4b3', t: '#d3cfda', p: [0, 0.15, 0] }),
          part(cyl(0.05, 0.07, 1.3, 8), { c: '#5fae45', p: [0, 0.9, 0] }),
          ...[0, 1, 2, 3, 4, 5].map((k) =>
            part(sph(0.24, 10, 8), {
              c: '#ff6f91',
              t: '#ffd3df',
              k: 1.3,
              p: [Math.cos(k * 1.047) * 0.3, 1.62, Math.sin(k * 1.047) * 0.3],
              r: [0, -k * 1.047, 0.5],
              s: [1.2, 0.4, 0.75],
            }),
          ),
          part(sph(0.17), { c: '#ffe27a', k: 1.8, p: [0, 1.68, 0] }),
        ],
        X,
        y,
        Z,
      );
    ways.push({ n, x: X, y, z: Z, m, sky: !!wy });
  });
}
let PG;
const chestGeo = () => [
  merge([
    part(box(1.1, 0.55, 0.75), { c: '#a8623c', t: '#c98552', p: [0, 0.28, 0] }),
    ...[-0.42, 0.42].map((x) => part(box(0.12, 0.58, 0.79), { c: '#ffcf4d', p: [x, 0.28, 0] })),
  ]),
  merge([
    part(new T.CylinderGeometry(0.375, 0.375, 1.1, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX((-Math.PI / 2) * 0), {
      c: '#c98552',
      p: [0, 0, 0.375],
      r: [-Math.PI / 2, 0, 0],
    }),
    part(sph(0.1), { c: '#ffcf4d', p: [0, 0.02, 0.76] }),
    part(box(0.12, 0.1, 0.8), { c: '#ffcf4d', p: [0, 0.36, 0.375] }),
  ]),
];
function buildChests() {
  const r = rng(44),
    L = [];
  const fix = [
    [...waterNear(-22, -22, -20, -12), 'blue'],
    [...landNear(-420, -150), 'wild'],
    [...landNear(465, 20), 't_star'],
    [SKY[4][0] + 6, SKY[4][2] - 6, 'night', SKY[4][1]],
  ];
  for (const f of fix) L.push(f);
  for (const [x, z] of [
    [60, 290],
    [190, 260],
    [-20, 330],
    [-120, 210],
    [-180, 40],
    [-300, 60],
    [-400, 0],
    [-260, -170],
    [-340, 380],
    [-210, 360],
    [430, 110],
    [330, -110],
    [400, -90],
    [250, 180],
    [230, -20],
    [120, -240],
    [-20, -300],
    [90, -390],
    [-100, -200],
    [30, 130],
  ])
    L.push([...landNear(x + r() * 20, z + r() * 20, 1.6, 95, 0.55), 0]);
  // 第2章のぶん。前からあるものの番号が変わらないように、うしろに足す
  for (const [x, z] of [
    [560, -540],
    [640, -470],
    [720, -470],
    [800, -520],
    [850, -640],
    [780, -760],
    [660, -760],
    [560, -700],
    [700, -610],
  ])
    L.push([...landNear(x, z, 1.6, 95, 0.6), 0]);
  for (const [x, z] of [
    [46, 20],
    [-50, -34],
    [12, -72],
    [-88, 24],
  ])
    L.push([CITY.x + x, CITY.z + z, 0]);
  const [a, b] = chestGeo();
  L.forEach(([x, z, it, y], i) => {
    y ??= height(x, z);
    const g = new T.Group(),
      lid = new T.Mesh(b, propMat),
      bs = new T.Mesh(a, propMat);
    lid.position.set(0, 0.55, -0.375);
    bs.castShadow = lid.castShadow = true;
    g.add(bs, lid);
    g.position.set(x, y, z);
    g.rotation.y = r() * TAU;
    scene.add(g);
    chests.push({ i, x, y, z, it, lid, open: S.chest[i] ? 1 : 0, amt: 10 + ((r() * 4) | 0) * 5 });
  });
}
let pearlMesh;
// 近くにある、まだ取っていないしんじゅだけを描く
function showPearls() {
  const m = new T.Matrix4();
  let n = 0;
  for (const q of pearls)
    if (!q.off && hyp(q.x - P.pos.x, q.z - P.pos.z) < 150) pearlMesh.setMatrixAt(n++, m.makeTranslation(q.x, q.y, q.z));
  pearlMesh.count = n;
  pearlMesh.instanceMatrix.needsUpdate = true;
}
const pearls = [];
function buildPearls() {
  const r = rng(99),
    add = (x, y, z) => pearls.push({ x, y, z, off: 0 });
  for (const p of PATHS)
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1],
        [bx, bz] = p[i],
        n = (hyp(bx - ax, bz - az) / 26) | 0;
      for (let k = 1; k <= n; k++) {
        const t = k / (n + 1),
          x = lerp(ax, bx, t),
          z = lerp(az, bz, t);
        add(x, Math.max(ground(x, z, 50), 0) + 0.8, z);
      }
    }
  for (let c = 0; c < 46; c++) {
    const x = (r() - 0.5) * 900,
      z = (r() - 0.5) * 900,
      h = height(x, z);
    if (h < -17) continue;
    const n = 4 + ((r() * 3) | 0),
      a0 = r() * TAU,
      line = r() < 0.5;
    for (let k = 0; k < n; k++) {
      const X = x + (line ? Math.cos(a0) * k * 2.4 : Math.cos((k / n) * TAU) * 3),
        Z = z + (line ? Math.sin(a0) * k * 2.4 : Math.sin((k / n) * TAU) * 3);
      add(X, height(X, Z) + 0.8, Z);
    }
  }
  const r2 = rng(202);
  for (let c = 0; c < 34; c++) {
    const [ox, oz, R] = c < 24 ? [ISLE.x, ISLE.z, 215] : [CITY.x, CITY.z, 110],
      a = r2() * TAU,
      d = R * Math.sqrt(r2()),
      x = ox + Math.cos(a) * d,
      z = oz + Math.sin(a) * d;
    if (c < 24 && height(x, z) < 1) continue;
    for (let k = 0; k < 5; k++) {
      const X = x + Math.cos(k * 1.257) * 3,
        Z = z + Math.sin(k * 1.257) * 3;
      add(X, height(X, Z) + 0.8, Z);
    }
  }
  for (const d of drafts) for (let k = 1; k < 4; k++) add(d.x, lerp(d.y, d.top, k / 3.4) + 1, d.z);
  for (const [x, y, z, R] of SKY)
    for (let k = 0; k < 5; k++) add(x + Math.cos(k * 1.257) * R * 0.7, y + 0.8, z + Math.sin(k * 1.257) * R * 0.7);
  const m = M_('#fff0f6', { r: 0.12, e: 0.35, ec: '#ffb8d8' });
  pearlMesh = new T.InstancedMesh(sph(0.23, 10, 7), m, pearls.length);
  pearlMesh.frustumCulled = false;
  scene.add(pearlMesh);
  showPearls();
}

// ---- 粒 ----
let fx, amb;
const FXN = 520,
  fxl = Array.from({ length: FXN }, () => ({ l: 0 }));
let fxi = 0;
function buildParticles() {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(FXN * 3), 3));
  g.setAttribute('col', new T.BufferAttribute(new Float32Array(FXN * 4), 4));
  g.setAttribute('sz', new T.BufferAttribute(new Float32Array(FXN), 1));
  g.setAttribute('sh', new T.BufferAttribute(new Float32Array(FXN), 1));
  fx = new T.Points(
    g,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { h: { value: 800 } },
      vertexShader:
        'attribute vec4 col;attribute float sz,sh;varying vec4 c;varying float k,w;uniform float h;void main(){c=col;k=floor(sh+.001);w=(sh-k)*6.283;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*h/max(-p.z,.1);gl_Position=projectionMatrix*p;}',
      fragmentShader: `varying vec4 c;varying float k,w;
void main(){vec2 p=gl_PointCoord-.5;p.y=-p.y;float d=length(p),a,g=smoothstep(.3,0.,d)*.6;
if(k<.5){a=smoothstep(.5,.32,d);}else{
float r=k<1.5||(k>2.5&&k<3.5)||(k>5.5&&k<6.5)?w:k<2.5||k>6.5?sin(w)*.35:0.;p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;vec2 q=abs(p);
if(k<1.5){float b=atan(p.x,p.y);b=abs(mod(b+.6283,1.2566)-.6283);vec2 u=length(p)*vec2(cos(b),sin(b));vec2 A=vec2(.49,0.),B=.25*vec2(.809,.588);float e=dot(u-A,normalize(vec2(B.y,A.x-B.x)));a=smoothstep(.015,-.02,e);g=smoothstep(-.02,-.16,e)*.55;}
else if(k<2.5){vec2 u=p*2.35;u.y-=.12;float e=length(vec2(u.x,u.y*1.12-.62*sqrt(abs(u.x))+.1));a=smoothstep(1.,.9,e);g=smoothstep(.85,.2,e)*.35+smoothstep(.13,.03,length(p-vec2(-.17,.17)))*.9;}
else if(k<3.5){float e=q.x-.26*(.5+p.y)*(1.55-1.7*(p.y+.5)*.55);a=smoothstep(.03,-.02,e)*smoothstep(.5,.46,abs(p.y))*smoothstep(-.01,.03,length(vec2(p.x*1.6,p.y-.5))-.13);g=smoothstep(.3,-.5,p.y)*.35;}
else if(k<4.5){float e=sqrt(q.x)+sqrt(q.y);a=smoothstep(.72,.58,e);g=smoothstep(.55,.2,e);}
else if(k<5.5){a=smoothstep(.49,.45,d)*mix(.22,1.,smoothstep(.34,.43,d))+smoothstep(.1,.04,length(p-vec2(-.16,.17)));g=.35;}
else if(k<6.5){float e=max(length(p-vec2(.3,0.)),length(p+vec2(.3,0.)))-.56;a=smoothstep(.0,-.04,e);g=-smoothstep(.03,.0,q.x)*.3+.15;}
else if(k<7.5){float e=length(p*vec2(1.5,1.));a=smoothstep(.49,.45,e);g=smoothstep(.37,.4,e)*.5-step(max(q.x,q.y),.1)*.45;}
else{float e=min(min(length(p-vec2(-.2,-.08))-.2,length(p-vec2(.21,-.09))-.19),length(p-vec2(0.,.06))-.26);a=smoothstep(.02,-.05,e);g=smoothstep(-.2,.3,p.y)*.3;}
}
a=clamp(a,0.,1.)*c.a;if(a<.02)discard;gl_FragColor=vec4(c.rgb*(1.+g),a);}`,
    }),
  );
  fx.frustumCulled = false;
  fx.renderOrder = 4;
  scene.add(fx);
  const n = 420,
    a = new Float32Array(n * 3),
    b = new Float32Array(n),
    r = rng(6);
  for (let i = 0; i < n; i++) {
    a.set([r(), r(), r()], i * 3);
    b[i] = r();
  }
  const q = new T.BufferGeometry();
  q.setAttribute('position', new T.BufferAttribute(a, 3));
  q.setAttribute('sd', new T.BufferAttribute(b, 1));
  amb = new T.Points(
    q,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        t: U.time,
        h: { value: 800 },
        c: { value: V3() },
        col: { value: C('#fff') },
        col2: { value: C('#fff') },
        al: { value: 0 },
        vel: { value: V3() },
        size: { value: 0.1 },
        tw: { value: 0 },
        sway: { value: 1 },
        dens: { value: 1 },
        oval: { value: 0 },
        line: { value: 0 },
        fz: { value: 0 },
      },
      vertexShader:
        'attribute float sd;uniform float t,h,size,tw,sway,dens,fz;uniform vec3 c,vel;varying float a,s;void main(){s=sd;vec3 B=vec3(38.,18.,38.);vec3 o=position*B+vel*t*(.6+sd*.8);o.xz+=sway*vec2(sin(t*.9+sd*40.),cos(t*.7+sd*55.));o.y+=sway*.3*sin(t*1.3+sd*70.);vec3 w=mod(o-c+B*.5,B)-B*.5+c;vec4 p=viewMatrix*vec4(w,1.);float d=-p.z;a=smoothstep(.6,2.,d)*smoothstep(20.,13.,length(w.xz-c.xz))*step(sd,dens)*mix(1.,pow(.5+.5*sin(t*2.2+sd*90.),2.),tw);gl_PointSize=size*(1.+fz*.8)*(.6+sd*.8)*h/max(d,.1);gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'uniform vec3 col,col2;uniform float al,oval,t,line,fz;varying float a,s;void main(){vec2 p=gl_PointCoord-.5;if(line>.5&&fz>.5){float w=mix(.012,.07,smoothstep(-.3,.1,p.y));float r=p.y<.1?step(-.3,p.y)*(1.-smoothstep(w*.55,w,abs(p.x))):smoothstep(.07,.05,length(vec2(p.x,p.y-.1)));float g=smoothstep(.03,.01,length(p-vec2(-.02,.08)));gl_FragColor=vec4(mix(vec3(.55,.8,1.),vec3(1.),g),r*a*.85);return;}if(line>.5){float r=smoothstep(.022,.006,abs(p.x+p.y*.07))*smoothstep(.5,.1,abs(p.y));gl_FragColor=vec4(col,r*a*al);return;}float an=s*50.+t*(s+.4)*1.5;p=mat2(cos(an),-sin(an),sin(an),cos(an))*p;p.y*=1.+oval*(.8+.7*sin(t*2.+s*30.));float v=smoothstep(.5,mix(.1,.4,oval),length(p));gl_FragColor=vec4(mix(col,col2,s),v*a*al);}',
    }),
  );
  amb.frustumCulled = false;
  amb.renderOrder = 5;
  scene.add(amb);
}
function puff(p, n, cols, o = {}) {
  for (let i = 0; i < n; i++) {
    const e = fxl[(fxi = (fxi + 1) % FXN)],
      a = Math.random() * TAU,
      s = (o.s ?? 2) * (0.4 + Math.random() * 0.8);
    e.l = e.L = (o.l ?? 0.8) * (0.6 + Math.random() * 0.6);
    e.x = p.x + (o.r || 0.2) * Math.cos(a);
    e.y = p.y + (o.y || 0) + Math.random() * 0.2;
    e.z = p.z + (o.r || 0.2) * Math.sin(a);
    e.vx = Math.cos(a) * s;
    e.vz = Math.sin(a) * s;
    e.vy = (o.vy ?? 2) * (0.5 + Math.random());
    e.g = o.g ?? 4;
    e.sh = (o.sh || 0) + (o.sh ? Math.random() * 0.98 : 0);
    e.sz = (o.sz ?? 0.18) * (0.7 + Math.random() * 0.7);
    e.c = C(cols[(Math.random() * cols.length) | 0]);
  }
}
function stepFx(dt) {
  const p = fx.geometry.attributes.position,
    c = fx.geometry.attributes.col,
    s = fx.geometry.attributes.sz,
    sh = fx.geometry.attributes.sh;
  sh.needsUpdate = true;
  fxl.forEach((e, i) => {
    if (e.l > 0) {
      e.l -= dt;
      e.vy -= e.g * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.z += e.vz * dt;
      e.vx *= 0.97;
      e.vz *= 0.97;
      p.setXYZ(i, e.x, e.y, e.z);
      sh.setX(i, e.sh || 0);
      const a = clamp((e.l / e.L) * 2);
      c.setXYZW(i, e.c.r, e.c.g, e.c.b, a);
      s.setX(i, e.sz);
    } else s.setX(i, 0);
  });
  p.needsUpdate = c.needsUpdate = s.needsUpdate = true;
}
const AMB = {
  meadow: ['#ffb7ce', '#ffeaf1', 0.9, [1.1, -0.9, 0.4], 0.17, 0, 1.2, 0.3, 1],
  forest: ['#e8ff9a', '#fff7c0', 0.7, [0.3, -0.25, 0.2], 0.1, 0.6, 1, 0.4, 0],
  desert: ['#ffe0a0', '#fff2cc', 0.5, [3.5, 0.1, 1], 0.07, 0, 0.4, 0.5, 0],
  snow: ['#ffffff', '#e6f3ff', 0.95, [1, -2.4, 0.4], 0.15, 0, 0.8, 1, 0],
  marsh: ['#c6ff7a', '#8effd8', 1, [0.1, 0.15, 0.1], 0.16, 1, 1.6, 0.3, 0],
  beach: ['#ffffff', '#fff3c4', 0.5, [0.8, 0.1, 0.3], 0.08, 0.7, 1, 0.15, 0],
  lake: ['#ffffff', '#d6fbff', 0.6, [0.4, 0.1, 0.2], 0.09, 0.8, 1, 0.2, 0],
  sky: ['#fff8d6', '#ffe0f0', 0.9, [0.4, 0.4, 0.2], 0.12, 0.8, 1, 0.4, 0],
  under: ['#e6ffff', '#a8f0ff', 0.55, [0.1, 0.7, 0.1], 0.13, 0, 0.5, 0.3, 0],
  night: ['#e2ff8a', '#fff6a0', 1, [0.1, 0.1, 0.1], 0.14, 1, 1.6, 0.12, 0],
};
let ambK = '';
function stepAmb(dt, k) {
  const u = amb.material.uniforms;
  u.c.value.copy(cam.position);
  u.fz.value = frozen(); // とまった雨つぶは、しずくの形で見せる
  if (k != ambK) {
    u.al.value -= dt * 1.5;
    if (u.al.value <= 0) {
      ambK = k;
      const a = AMB[k] || AMB.beach;
      u.col.value.set(a[0]);
      u.col2.value.set(a[1]);
      amb.T = a[2];
      u.vel.value.set(...a[3]);
      u.size.value = a[4];
      u.tw.value = a[5];
      u.sway.value = a[6];
      u.dens.value = a[7];
      u.oval.value = a[8];
      u.line.value = a[9] || 0;
      u.al.value = 0;
    }
  } else u.al.value = Math.min(amb.T, u.al.value + dt);
}

// ---- 生きもの ----
let fish, flies;
function buildLife() {
  const fg = merge([
    part(sph(0.22, 12, 8), { c: '#ff8a4a', t: '#ffd38a', s: [0.45, 0.75, 1.3] }),
    part(cone(0.18, 0.26, 4), { c: '#ff6f5a', p: [0, 0, -0.36], r: [Math.PI / 2, 0, 0], s: [0.25, 1, 1] }),
    ...[-1, 1].map((s) => part(sph(0.035, 5, 4), { c: '#222', p: [s * 0.08, 0.04, 0.17] })),
  ]);
  fish = new T.InstancedMesh(fg, M_('#ffffff', { v: 1 }), 70);
  const r = rng(8),
    co = new T.Color();
  fish.d = Array.from({ length: 70 }, (_, i) => {
    const sea = i > 44,
      c = sea
        ? waterNear((r() - 0.5) * 1000, 420 * (r() < 0.5 ? -1 : 1), -14, -5)
        : waterNear((r() - 0.5) * 130, -10 + (r() - 0.5) * 120, -20, -5);
    fish.setColorAt(i, co.setHSL([0.02, 0.12, 0.55, 0.9][i % 4], 0.8, 0.78));
    return {
      x: c[0],
      z: c[1],
      y: Math.max(height(...c) + 1, -1 - r() * 6),
      r: 2 + r() * 5,
      s: (0.25 + r() * 0.4) * (r() < 0.5 ? 1 : -1),
      o: r() * TAU,
    };
  });
  fish.frustumCulled = false;
  scene.add(fish);
  const wg = new T.BufferGeometry();
  const v = [];
  for (const side of [-1, 1])
    for (const [cx, cz, rx, rz, tilt] of [
      [0.15, 0.09, 0.15, 0.1, 0.5], // 前ばね
      [0.11, -0.07, 0.11, 0.08, -0.6], // 後ろばね
    ])
      for (let i = 0; i < 9; i++) {
        const at = (k) => {
          const a = (k / 9) * TAU,
            x = Math.cos(a) * rx,
            z = Math.sin(a) * rz;
          return [
            side * Math.max(0, cx + x * Math.cos(tilt) - z * Math.sin(tilt)),
            0,
            cz + x * Math.sin(tilt) + z * Math.cos(tilt),
          ];
        };
        v.push(side * cx, 0, cz, ...at(i), ...at(i + 1));
      }
  wg.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  wg.setAttribute(
    'normal',
    new T.Float32BufferAttribute(
      v.map((_, i) => (i % 3 == 1 ? 1 : 0)),
      3,
    ),
  );
  const bm = new T.MeshLambertMaterial({ side: T.DoubleSide });
  bm.onBeforeCompile = (s) => {
    s.uniforms.t = U.time;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float t;')
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed=position;transformed.y+=abs(position.x)*sin(t*16.+instanceMatrix[3].x)*1.1;',
      );
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', SOFT_NORMAL);
  };
  flies = new T.InstancedMesh(wg, bm, 26);
  flies.d = Array.from({ length: 26 }, (_, i) => {
    flies.setColorAt(i, C(['#ffd34d', '#ff8fb5', '#8fd0ff', '#ffffff'][i % 4]));
    return { x: 0, z: 0, o: i * 7.3, y: 1 + r() * 1.6 };
  });
  flies.frustumCulled = false;
  scene.add(flies);
}
const _m = new T.Matrix4(),
  _q = new T.Quaternion(),
  _e = new T.Euler(),
  _s1 = V3(1, 1, 1),
  _s2 = V3(),
  _v = V3();
function stepLife(t, fz) {
  fish.visible = P.pos.y < 14;
  if (fish.visible) {
    fish.d.forEach((f, i) => {
      const a = f.o + t * f.s;
      _v.set(f.x + Math.cos(a) * f.r, f.y + Math.sin(t * 0.7 + f.o) * 0.3, f.z + Math.sin(a) * f.r);
      if (height(_v.x, _v.z) > _v.y - 0.3) _v.y = -50;
      _q.setFromEuler(_e.set(0, -a + (f.s > 0 ? 0 : Math.PI) + Math.sin(t * 8 + f.o) * 0.18, 0));
      fish.setMatrixAt(i, _m.compose(_v, _q, _s1));
    });
    fish.instanceMatrix.needsUpdate = true;
  }
  flies.visible = U.night.value < 0.5;
  if (flies.visible) {
    flies.d.forEach((f, i) => {
      if (hyp(f.x - P.pos.x, f.z - P.pos.z) > 30) {
        const a = Math.random() * TAU,
          d = 10 + Math.random() * 18;
        f.x = P.pos.x + Math.cos(a) * d;
        f.z = P.pos.z + Math.sin(a) * d;
        f.on = sampleG(FLOWER, f.x, f.z) > 0.25;
      }
      const x = f.x + Math.sin(t * 0.6 + f.o) * 2.4,
        z = f.z + Math.cos(t * 0.47 + f.o) * 2.4;
      const close = hyp(x - cam.position.x, z - cam.position.z) < 2.6; // カメラのすぐ前を大きく横切らないようにする
      _v.set(x, f.on && !close ? height(x, z) + f.y + Math.sin(t * 2.3 + f.o) * 0.3 : -99, z);
      _q.setFromEuler(_e.set(0, t * 0.6 + f.o, 0));
      flies.setMatrixAt(i, _m.compose(_v, _q, _s1));
    });
    flies.instanceMatrix.needsUpdate = true;
  }
}

// ---- タスク ----
const live = {}; // id -> {pts, objs}
const boardDef = () => {
  const b = S.board;
  if (!b) return null;
  const [n, o, pl, x, z, r] = BOARD[b.k];
  return {
    npc: 'board',
    n: n,
    goal: pl + 'で ' + b.n + 'こ あつめる',
    o,
    pts: () => scatter(b.seed, x, z, r, b.n),
    pearls: b.pay,
  };
};
const Q = (id) => (id == 'board' ? boardDef() : Qs[id]),
  st = (id) => S.q[id]?.st || 0;
const canTake = (id) => !st(id) && (Qs[id].need || []).every((k) => st(k) == 2) && (Qs[id].season ?? season()) == season(),
  who = (q) => q.end || q.npc, // ほうこくする相手
  total = (id) => {
    const q = Q(id);
    return q.go ? 0 : q.deliver || q.chk ? 1 : live[id]?.pts.length || q.pts().length;
  },
  count = (id) => (Qs[id]?.chk ? (st(id) == 2 || Qs[id].chk() ? 1 : 0) : S.q[id]?.got.length || 0),
  ready = (id) => st(id) == 1 && count(id) >= total(id);
const active = () => Object.keys(S.q).filter((k) => S.q[k].st == 1 && Q(k));
function spawnQuest(id) {
  const q = Q(id);
  if (!q || q.deliver || q.go || q.chk || live[id]) return;
  const L = (live[id] = { pts: q.pts(), objs: [] });
  if (q.boss) return spawnBoss(id, q, L);
  L.pts.forEach((p, i) => {
    if (q.race) {
      const m = mesh(tor(2.1, 0.16, 12, 40), M_('#ffd34d', { e: 0.7 }), p);
      const n = L.pts[i + 1] || L.pts[i - 1];
      m.rotation.y = Math.atan2(n[0] - p[0], n[2] - p[2]);
      scene.add(m);
      L.objs.push(m);
      return;
    }
    if (S.q[id].got.includes(i) && !q.act) {
      L.objs.push(null);
      return;
    }
    const m = objModel(q.o);
    if (!q.act) m.scale.setScalar(1.35);
    if (q.o == 'bell') p[1] = height(p[0], p[2]) - 0.1;
    if (q.o == 'stone') {
      p[1] -= 0.3;
      addCollider(p[0], p[2], 1);
      m.rotation.y = i * 1.3;
    }
    m.position.set(...p);
    m.userData.y = p[1];
    if (!q.act) {
      const b = new T.Mesh(beamG, beamM);
      b.position.y = 1.5;
      m.add(b);
    }
    scene.add(m);
    L.objs.push(m);
  });
}
const beamG = new T.CylinderGeometry(0.16, 0.3, 5, 12, 1, true).translate(0, 2, 0),
  beamM = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: 'varying float y;void main(){y=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(1.,.93,.55,(1.-y)*.4);}',
  });
function clearQuest(id) {
  if (Q(id)?.act || Q(id)?.boss) return;
  for (const o of live[id]?.objs || []) if (o) scene.remove(o);
  delete live[id];
}
function gotObj(id, i) {
  const q = Q(id),
    a = S.q[id].got;
  if (a.includes(i)) return;
  a.push(i);
  const o = live[id].objs[i],
    n = count(id),
    t = total(id);
  puff(o.position, 16, ['#ffe27a', '#fff', '#ff9cc0'], { s: 3, sz: 0.22 });
  if (!q.act && !q.boss) {
    scene.remove(o);
    live[id].objs[i] = null;
  }
  Snd.play(q.o == 'bell' ? 'bell' : 'got');
  toast(n >= t ? (q.npc == 'board' ? 'けいじばんへ もどろう！' : NPCS[who(q)].n + 'に ほうこくしよう！') : `${q.n}　${n} / ${t}`);
  S.track = id;
  hud();
  save(1);
}
function reward(id) {
  const q = Q(id);
  clearQuest(id);
  if (id == 'board' && S.board.day) S.daily = today();
  if (id == 'board') {
    delete S.q.board;
    S.board = null;
    S.boardN++;
  } else S.q[id].st = 2;
  S.pearls += q.pearls;
  Snd.play('win');
  puff(P.pos, 60, ['#ff8fb5', '#ffe27a', '#8be8ff', '#fff'], { s: 5, vy: 6, sz: 0.26, l: 1.4 });
  toast('しんじゅ +' + q.pearls);
  for (const k of [q.item, ...(q.items || [])]) if (k) giveItem(k);
  P.dance = 3;
  if (S.track == id) S.track = active()[0] || null;
  if (q.abil) {
    S.abil[q.abil] = 1;
    setTimeout(() => showAbil(q.abil), 700);
  }
  if (id == 'stones') toast('島に虹がかかった！');
  onReward(id);
  hud();
  save(1);
}
function giveItem(k) {
  if (S.items[k]) return;
  S.items[k] = 1;
  toast('「' + ITEMS[k].n + '」を手にいれた！ きせかえで着られるよ');
}
function start(id) {
  S.q[id] = { st: 1, got: [] };
  S.track = id;
  spawnQuest(id);
  onStart(id);
  if (Q(id).race) startRace(id);
  Snd.play('got');
  hud();
  save(1);
}
let race = null;
const startRace = (id) => {
  S.q[id].got = [];
  if (!live[id]) spawnQuest(id);
  mountOff(1);
  race = { id, t: Q(id).race };
  toast('スタート！');
};
function stepQuests(dt, t) {
  for (const id in live) {
    const q = Q(id),
      L = live[id];
    if (q.boss) {
      stepBoss(id, q, L, dt, t);
      continue;
    }
    if (q.race) {
      L.objs.forEach((o, i) => {
        const n = count(id);
        o.visible = st(id) == 1 && !!race && i >= n && i < n + 3;
        o.scale.setScalar(i == n ? 1 + Math.sin(t * 5) * 0.06 : 0.8);
      });
      if (race && !talk.on) {
        race.t -= dt;
        const o = L.objs[count(id)];
        if (o && hyp(o.position.x - P.pos.x, o.position.y - P.pos.y - 0.5, o.position.z - P.pos.z) < 3) {
          S.q[id].got.push(count(id));
          puff(o.position, 24, ['#ffe27a', '#fff'], { s: 5, r: 1.6 });
          Snd.play('pearl');
          if (ready(id)) {
            race = null;
            toast('ゴール！ ' + NPCS[q.npc].n + 'に ほうこくしよう！');
            Snd.play('win');
            save(1);
          }
        }
        if (race && race.t <= 0) {
          race = null;
          S.q[id].got = [];
          Snd.play('no');
          toast('時間ぎれ！ ' + NPCS[q.npc].n + 'に話すと、もういちど挑戦できるよ');
        }
        hud();
      }
      continue;
    }
    if (q.act) {
      L.objs.forEach((o, i) => {
        if (S.q[id]?.got.includes(i) && !o.lit) {
          o.lit = 1;
          if (q.o == 'stone') {
            o.material = o.material.clone();
            o.material.emissive = C('#2fd8c8');
            o.material.emissiveIntensity = 0.7;
          }
        }
        if (q.o == 'bell') o.rotation.z = (o.sw = (o.sw || 0) * 0.985) * Math.sin(t * 6);
      });
      continue;
    }
    L.objs.forEach((o, i) => {
      if (!o) return;
      const t = U.time.value; // 時をとめると、おとしものも とまる
      o.position.y = o.userData.y + Math.sin(t * 2 + i) * 0.14;
      o.rotation.y = t * 1.2 + i;
      if (q.o == 'fly') {
        o.position.x = L.pts[i][0] + Math.sin(t * 0.8 + i) * 1.2;
        o.position.z = L.pts[i][2] + Math.cos(t * 0.7 + i * 2) * 1.2;
        o.rotation.y = t * 0.8;
      }
      const d = hyp(o.position.x - P.pos.x, o.position.y - P.pos.y - 0.6, o.position.z - P.pos.z);
      if ((d < 1.9 || p2near(o.position.x, o.position.y - 0.6, o.position.z, 1.9)) && !talk.on) gotObj(id, i);
    });
  }
}
// 海をはさんだ向こうへ行くときは、おおガメのマルを案内する
function target() {
  if (P.room || P.ride) return null;
  if (G.mini) return { id: st(G.mini.id) == 1 ? G.mini.id : null, p: G.mini.tgt || P.pos, y: 2.4 };
  const g = goal();
  if (!g || !seaOpen()) return g;
  // 地下や月との行き来は、ドリル博士
  const d0 = dimOf(P.pos.x);
  if (d0 != dimOf(g.p.x)) {
    const d1 = dimOf(g.p.x);
    if (d0 == 'hara') return null;
    if (d0 == 'isle') return sailor ? { ...g, p: sailor.position, y: 2.8, ferry: '船長の ナギ' } : null;
    const f7 = ferry7(g, d0, d1);
    if (f7) return f7;
    if (TK('w7') && g.id == 'w8' && (d0 == 'old' || !d0) && (d1 == 'old' || !d1)) {
      const x = g.p.x + (d1 ? -OX : OX);
      return { ...g, p: V3(x, height(x, g.p.z), g.p.z), y: 3, ferry: d1 ? '千年まえの この場所' : '現代の この場所' };
    }
    if (d0 == 'maze') return null;
    if (d0 == 'old') return { ...g, p: OL(...OGATE), y: 5, ferry: '都の門' };
    if (d0 == 'past' && d1 == 'old') return { ...g, p: PA(...CEXIT), y: 5, ferry: '島への 門' };
    if (d0 == 'past') return { ...g, p: PA(...GATE0), y: 5, ferry: '時の門' };
    if (isPast(g.p.x) && d0 == 'ruin') return { ...g, p: RU(...GATE0), y: 5, ferry: '時の門' };
    return { ...g, p: npcs[d0 == 'ruin' ? 'doril2' : d0 ? 'doril3' : 'doril'].g.position, y: 2.6, ferry: 'もぐらの ドリル博士' };
  }
  if (d0) return g;
  const at = zone,
    a = at(P.pos);
  // 雲の王国との行き来は、雲の船
  if ((a == 3) != (at(g.p) == 3)) {
    if (a == 3 || !a) return { ...g, p: npcs[a ? 'moku2' : 'moku'].g.position, y: 3, ferry: 'ひつじのモク' };
    if (a == 1) return { ...g, p: npcs.maru2.g.position, y: 3.4, ferry: 'おおガメのマル' };
  }
  if (a != 2 && at(g.p) != a) {
    const f = npcs[a ? 'maru2' : 'maru'].g.position;
    if (f.distanceTo(P.pos) < g.p.distanceTo(P.pos)) return { ...g, p: f, y: 3.4, ferry: 'おおガメのマル' };
  }
  return g;
}
function goal() {
  // いま向かう場所
  const gp = gd?.p();
  if (gp) return { p: gp, y: 2.6, gd: gd.n };
  let id = S.track;
  if (!id || st(id) != 1) id = active()[0];
  if (!id) {
    let b = null,
      bd = 1e9;
    for (const k in Qs)
      if (canTake(k)) {
        const n = npcs[Qs[k].npc],
          d = n.g.position.distanceTo(P.pos);
        if (d < bd) {
          bd = d;
          b = n;
        }
      }
    return b ? { p: b.g.position, y: 2.6, next: b } : { p: G.boardAt, y: 3, board: 1 };
  }
  const q = Q(id),
    n = q.npc == 'board' ? { g: { position: G.boardAt } } : npcs[who(q)];
  if (ready(id) || (q.race && !race)) return { id, p: n.g.position, y: 2.6, back: 1 };
  if (q.chk) return { id, p: q.at(), y: 2.6 };
  if (q.deliver) return { id, p: npcs[q.deliver].g.position, y: 2.6 };
  if (q.race) return { id, p: live[id].objs[count(id)].position, y: 0 };
  let b = null,
    bd = 1e9;
  live[id].objs.forEach((o, i) => {
    if (!o || S.q[id].got.includes(i)) return;
    const d = o.position.distanceTo(P.pos);
    if (d < bd) {
      bd = d;
      b = o;
    }
  });
  return b && { id, p: b.position, y: q.boss ? 7 : q.act ? 3 : 1 };
}

// ---- 会話 ----
const talk = { on: false };
let typer;
function say(name, lines, end) {
  talk.on = true;
  document.body.classList.add('talking');
  $('#prompt').hidden = true;
  let i = 0;
  const el = $('#talk');
  el.hidden = false;
  el.querySelector('h3').textContent = name;
  const p = el.querySelector('p'),
    r = el.querySelector('.r');
  let full = '',
    n = 0;
  const show = () => {
    full = lines[i];
    n = 0;
    talk.choice = false;
    r.replaceChildren();
    clearInterval(typer);
    typer = setInterval(() => {
      n++;
      p.textContent = full.slice(0, n);
      if (n % 2) Snd.play('talk');
      if (n >= full.length) {
        clearInterval(typer);
        btns();
      }
    }, 28);
  };
  const close = (f) => {
    clearInterval(typer);
    el.hidden = true;
    talk.on = false;
    document.body.classList.remove('talking');
    talk.next = null;
    talk.cool = 0.3;
    canvas.focus({ preventScroll: true });
    if (f) f();
  };
  const btns = () => {
    const last = i == lines.length - 1,
      L = last && Array.isArray(end) ? end : [[last ? 'とじる' : 'つぎへ', last ? end : 0]];
    talk.choice = L.length > 1;
    r.replaceChildren(
      ...L.map(([t, f], k) => {
        const b = document.createElement('button');
        b.className = 'btn' + (k ? ' sub' : '');
        b.textContent = t;
        b.onclick = (e) => {
          e.stopPropagation();
          Snd.play('ui');
          last ? close(f) : (i++, show());
        };
        return b;
      }),
    );
  };
  talk.next = () => {
    if (n < full.length) {
      n = full.length;
      clearInterval(typer);
      p.textContent = full;
      btns();
    } else r.firstChild?.click();
  };
  el.onclick = () => !talk.choice && talk.next?.();
  show();
}
function talkTo(k) {
  const n = npcs[k],
    d = NPCS[k];
  n.hop = 1;
  if (d.ferry) return ferry(k);
  if (d.act) return d.act();
  if (d.sugo) return sgTalk();
  if (d.boat) return boatTalk(k);
  {
    const g = n.g.position,
      a = Math.atan2(g.x - P.pos.x, g.z - P.pos.z);
    P.yaw = a;
    Cam.zoom = a + Math.PI + 0.75 || 0.001;
  }
  const ids = Object.keys(Qs);
  const del = ids.find((i) => Qs[i].deliver == k && st(i) == 1 && !count(i));
  if (del)
    return say(d.n, Qs[del].mid, () => {
      S.q[del].got = [0];
      Snd.play('got');
      toast(NPCS[Qs[del].npc].n + 'に ほうこくしよう！');
      hud();
      save(1);
    });
  const rd = ids.find((i) => who(Qs[i]) == k && ready(i));
  if (rd) return say(d.n, Qs[rd].b, () => reward(rd));
  if (yuSleep(k)) return say(d.n, yuSleep(k)[2]);
  if (k == 'yumeru' && end8()) return yumeTalk();
  if (k == 'ulu7' && end7()) return uluTalk();
  if (d.gate && ruinOn() && !ids.some((i) => Qs[i].npc == k && canTake(i))) return gateTalk(k);
  const ac = ids.find((i) => Qs[i].npc == k && st(i) == 1);
  if (ac) {
    const q = Qs[ac];
    S.track = ac;
    if (ac == 'h10' || ac == 'h11') return say(d.n, [tourWord()], hud);
    if (q.race)
      return say(d.n, q.again, [
        ['スタート！', () => startRace(ac)],
        ['あとで', 0],
      ]);
    if (q.go || q.boss || q.chk) return say(d.n, [`「${q.goal}」、たのんだよ！`], hud);
    return say(d.n, [`「${q.goal}」、まってるね。いまは ${count(ac)} / ${total(ac)} だよ。`], hud);
  }
  if (d.shop)
    return say(
      d.n,
      ['いらっしゃい！ しんじゅと、すてきな服やアクセサリーを交換するよ。'],
      [
        ['おみせを見る', () => openPanel('shop')],
        ['またね', 0],
      ],
    );
  if (d.craft)
    return say(
      d.n,
      [
        'いらっしゃい！ しんじゅで、せかいに1つだけのものを作れるよ。',
        'かいた絵は 服や家具に、そだてた花は「花かざり」にしてあげる。なにを作る？',
      ],
      [
        ['ふくをつくる', () => openCraft('w')],
        ['花かざりをつくる', () => openCraft('h')],
        ['かぐをつくる', () => openCraft('f')],
        ['またね', 0],
      ],
    );
  const nw = ids.find((i) => Qs[i].npc == k && canTake(i));
  if (nw)
    return say(d.n, Qs[nw].a, [
      ['まかせて！', () => start(nw)],
      ['あとで', 0],
    ]);
  const open = (x) => st(x) == 1 || canTake(x),
    lock = ids.find((i) => Qs[i].npc == k && !st(i) && Qs[i].need?.some((x) => open(x) && Qs[x].npc != k));
  if (lock && Math.random() < 0.6) {
    const w = Qs[lock].need.find((x) => open(x) && Qs[x].npc != k);
    return say(d.n, [`いつか、おねがいしたいことがあるんだ。まずは ${NPCS[Qs[w].npc].n}を手つだってあげて。`]);
  }
  say(d.n, [d.idle[(Math.random() * d.idle.length) | 0]], k == 'kon' ? [['じゃあね', 0]] : null);
}
function useBoard() {
  const n = 'けいじばん';
  if (S.board) {
    if (ready('board')) return say(n, ['おつかい完了！ ありがとうございました。'], () => reward('board'));
    return say(
      n,
      [`「${Q('board').n}」のとちゅうです。${count('board')} / ${total('board')}`],
      [
        [
          'つづける',
          () => {
            S.track = 'board';
            hud();
          },
        ],
        [
          'やめる',
          () => {
            clearQuest('board');
            delete S.q.board;
            S.board = null;
            hud();
          },
        ],
      ],
    );
  }
  const r = rng(S.boardN * 77 + 5),
    ks = BOARD.map((_, i) => i)
      .filter((i) => i < 5 || S.abil.warm)
      .sort(() => r() - 0.5)
      .slice(0, 3);
  const day = [];
  if (S.daily != today()) {
    const s = [...today()].reduce((a, c) => (a * 31 + c.charCodeAt()) % 99991, 7),
      k = s % (S.abil.warm ? 6 : 5);
    day.push([
      `きょうだけ：${BOARD[k][0]}（8こ・しんじゅ100）`,
      () => {
        S.board = { k, n: 8, pay: 100, seed: s, day: 1 };
        start('board');
      },
    ]);
  }
  say(
    n,
    ['島のみんなからの おつかいです。どれをひきうける？（なんどでも挑戦できます）'],
    [
      ...day,
      ...ks.map((k, i) => {
        const c = 5 + i * 2,
          pay = c * 4 + i * 5;
        return [
          `${BOARD[k][0]}（${c}こ・しんじゅ${pay}）`,
          () => {
            S.board = { k, n: c, pay, seed: S.boardN * 13 + k + 100 };
            start('board');
          },
        ];
      }),
    ],
  );
}

// ---- 近くのものを調べる ----
let near = null;
function findNear() {
  let b = null,
    bd = 3.4;
  const c = (d, t, f) => {
      if (d < bd) {
        bd = d;
        b = { t, f };
      }
    },
    D = (x, y, z) => hyp(x - P.pos.x, (y - P.pos.y) * 0.7, z - P.pos.z);
  for (const k in npcs) {
    if ((NPCS[k].show && !NPCS[k].show()) || npcs[k].away) continue;
    if (k == 'uru' && uruDo?.st == 'with' && !Object.keys(Qs).some((i) => who(Qs[i]) == k && ready(i))) continue; // 旅のとちゅうは、ほうこくだけ
    const g = npcs[k].g.position;
    c(D(g.x, g.y, g.z), NPCS[k].n + 'と話す', () => talkTo(k));
  }
  c(D(G.boardAt.x, G.boardAt.y, G.boardAt.z), 'けいじばんを見る', useBoard);
  for (const h of chests)
    if (!S.chest[h.i])
      c(D(h.x, h.y, h.z) + 0.3, 'たからばこをあける', () => {
        openChest(h);
      });
  for (const id of active()) {
    const q = Q(id);
    if (q.act)
      live[id].objs.forEach((o, i) => {
        if (!S.q[id].got.includes(i))
          c(D(o.position.x, o.position.y, o.position.z) - 0.8, q.act, () => {
            if (q.light && !P.light) {
              P.light = true;
            }
            if (q.o == 'bell') o.sw = 0.5;
            puff(V3(o.position.x, o.position.y + 2, o.position.z), 40, ['#7dfff0', '#fff'], { s: 4 });
            gotObj(id, i);
          });
      });
  }
  moreNear(c, D);
  return b;
}

// ---- 動き ----
function stepPlayer(dt, t) {
  if (P.ride) return stepRide(dt, t);
  const busy =
    talk.on ||
    !G.playing ||
    !$('#get').hidden ||
    P.fish ||
    shoot ||
    dressing() ||
    panel == 'home' ||
    placing ||
    G.mini?.hold ||
    G.sky6;
  let ix = 0,
    iy = 0;
  if (!busy) {
    ix = (K.KeyD || (K.ArrowRight && !P2.on) ? 1 : 0) - (K.KeyA || (K.ArrowLeft && !P2.on) ? 1 : 0) + In.x + GP[0].x;
    iy = (K.KeyW || (K.ArrowUp && !P2.on) ? 1 : 0) - (K.KeyS || (K.ArrowDown && !P2.on) ? 1 : 0) + In.y + GP[0].y;
  }
  const l = hyp(ix, iy);
  if (l > 1) {
    ix /= l;
    iy /= l;
  }
  const mag = Math.min(l, 1);
  const p = P.pos,
    v = P.vel,
    dash = S.abil.dash && (K.ShiftLeft || (K.ShiftRight && !P2.on) || In.dash || GP[0].dash) && mag > 0.1,
    bio = P.biome,
    cold = (bio == 'snow' || bio == 'icev') && !S.abil.warm && !fxOn('warm'),
    hot = bio == 'volcano' && !S.abil.cool && !fxOn('warm');
  if (cold && !P.cold) toast('さむくて うまく歩けない… からだを温める力が必要みたい');
  P.cold = cold;
  if (hot && !P.hot) toast('あつくて うまく歩けない… ひんやりする力が必要みたい');
  P.hot = hot;
  const dvk = S.abil.dive && !busy && (K.KeyC || K.ControlLeft || In.dive || GP[0].dive);
  mountDive(dvk);
  mountSkill(!busy && !!(K.KeyC || K.ControlLeft || In.dive || GP[0].dive));
  const g0 = footing(p.x, p.z, p.y),
    wasSwim = P.swim;
  P.swim = g0 < -0.85 && p.y < -0.35 && !swIn(p.x, p.z);
  const hold = !busy && (K.Space || In.held || GP[0].a);
  let sp = P.swim ? (dash ? 11.5 : 7) : P.glide ? 12.5 : dash ? 14.5 : 7.8;
  P.surf = !!(P.swim && !P.mt && dash && S.abil.surf && p.y > -1.1 && !K.KeyC && !In.dive);
  if (P.surf) sp = 22;
  if (P.mt) sp = P.mt.deep ? P.mt.d.deep : gallop(dt, mag);
  else {
    if (cold || hot) sp *= 0.32;
    if (P.swim && fxOn('swim')) sp *= 1.45;
    if (P.glide && fxOn('glide')) sp *= 1.35;
  }
  if (fxOn('speed')) sp *= 1.25;
  const fx_ = -Math.sin(Cam.yaw),
    fz = -Math.cos(Cam.yaw),
    tx = (fx_ * iy - fz * ix) * sp,
    tz = (fz * iy + fx_ * ix) * sp,
    k = 1 - Math.exp(-dt * (P.ground ? 13 : P.swim ? 5 : 4.5));
  P.stun = Math.max(0, (P.stun || 0) - dt); // ぬしにはねとばされた直後は、そのまま飛ばされる
  if (!P.stun) {
    v.x = lerp(v.x, tx, k);
    v.z = lerp(v.z, tz, k);
  }
  if (mag > 0.05) {
    P.dance = 0;
    const w = Math.atan2(tx, tz);
    let d = ((w - P.yaw + Math.PI * 3) % TAU) - Math.PI;
    P.turn = lerp(P.turn || 0, d, 0.1);
    P.yaw += d * (1 - Math.exp(-dt * 11));
  } else P.turn = lerp(P.turn || 0, 0, 0.1);
  if (!P.swim) P.air = P.ground ? 0 : P.air + dt;
  if (!busy && In.jump > 0 && mocJump()) In.jump = 0;
  const want = !busy && In.jump > 0;
  In.jump -= dt;
  P.glide = false;
  if (P.swim) {
    const dv = dvk,
      vs = P.mt ? 2.3 : 1;
    if (!S.abil.dive && !busy && K.KeyC && !P.noDive) {
      P.noDive = 1;
      toast('まだ深くもぐれない。湖のケロが知っているかも');
    }
    P.jumps = 0;
    if (!wasSwim && v.y < -3) {
      Snd.play('splash');
      puff(V3(p.x, 0, p.z), 26, ['#fff', '#bdf3ff'], { s: 3.5, vy: 5, g: 10 });
      hero.sqv = -3;
    }
    const surf = p.y > -1.1;
    let ty = 0;
    if (dv) ty = -6 * vs;
    else if (hold && !surf) ty = 6 * vs;
    else if (surf) ty = (-0.52 + Math.sin(t * 2) * 0.04 - p.y) * 6;
    v.y = lerp(v.y, ty, 1 - Math.exp(-dt * 6));
    if (want && surf && !dv) {
      v.y = P.mt ? 13 : 9.2;
      p.y = P.mt ? 0.2 : -0.3;
      if (P.mt) P.mt.deep = P.air = 0;
      In.jump = 0;
      Snd.play('splash');
      puff(V3(p.x, 0, p.z), 14, ['#fff', '#bdf3ff'], { s: 2.5, vy: 4, g: 10 });
    }
  } else {
    const ju = (P.mt?.d.j || 1) * (fxOn('jump') ? 1.2 : 1);
    if (want && P.air < 0.13 && P.jumps == 0) {
      v.y = 9.8 * ju;
      P.jumps = 1;
      In.jump = 0;
      P.air = 0.2;
      P.ground = false;
      hero.sqv = 3.2;
      Snd.play('jump');
      puff(p, 7, ['#fff', '#e9e2cf'], { s: 1.6, vy: 0.8 });
    } else if (
      want &&
      (P.mt ? P.mt.d.n : S.abil.dbl) && // でんせつは 1回だけ（九尾は 9回）
      !P.mt?.d.fly &&
      P.jumps < (P.mt?.d.n || (S.abil.cjump ? 3 : 2)) &&
      P.air > 0.13
    ) {
      v.y = 10 * ju;
      P.jumps = Math.max(P.jumps, 1) + 1;
      if (P.jumps == 3) puff(p, 18, ['#ffffff', '#e6eeff'], { s: 2.6, vy: 0.2, y: 0.1, sz: 0.45, g: 0, l: 1 });
      In.jump = 0;
      hero.sqv = 3.5;
      Snd.play('dbl');
      puff(p, 14, P.mt?.d.n ? ['#ffb14a', '#ff6a5a', '#fff0b8'] : ['#8be8ff', '#fff'], { s: 2.4, vy: 0.5, y: 0.2 });
    }
    v.y -= (v.y > 0 && !hold ? 34 : 25) * (fxOn('star') ? 0.62 : 1) * (bio == 'moon' ? 0.36 : zeroG() ? 0.11 : 1) * yGrav() * dt;
    if (S.abil.glide && !P.mt && hold && v.y < 0 && !P.ground && P.air > 0.2) {
      P.glide = true;
      v.y = Math.max(v.y, fxOn('glide') ? -1 : -1.7);
    }
    v.y = Math.max(v.y, -32);
  }
  if (P.mt?.d.fly && !P.swim && !P.ground && P.air > 0.12) {
    v.y = hold ? lerp(v.y, 9, 1 - Math.exp(-dt * 4)) : Math.max(v.y, -3.4);
    if (p.y > flyTop()) v.y = Math.min(v.y, 0);
  }
  if (P.mt?.d.n && p.y > flyTop()) v.y = Math.min(v.y, 0);
  if (P.glide || (P.air > 0.1 && S.abil.glide && !P.mt && hold))
    for (const d of drafts)
      if (hyp(p.x - d.x, p.z - d.z) < d.r + 0.6 && p.y > d.y - 2 && p.y < d.top) {
        v.y = lerp(v.y, 13, 1 - Math.exp(-dt * 5));
        P.glide = true;
        if (Math.random() < 0.3) puff(p, 1, ['#fff', '#bdf3ff'], { vy: 5, g: 0, y: -0.5 });
      }
  if (P.mt) P.glide = false;
  let nx = p.x + v.x * dt,
    nz = p.z + v.z * dt;
  const ed = hyp(nx, nz);
  if (P.room) {
    const h = HOMES[P.room - 1];
    nx = h.x + clamp(nx - h.x, 0.5 - HW, HW - 0.5);
    nz = h.z + clamp(nz - h.z, 0.5 - HD, HD - 0.5);
    if (P.fl == 2) ([nx, nz] = midPush(nx - h.x, nz - h.z)), (nx += h.x), (nz += h.z);
    [nx, nz] = stairPush(p.x, p.z, nx, nz);
    if (h.tt) ([nx, nz] = ttPush(nx - h.x, nz - h.z)), (nx += h.x), (nz += h.z);
  } else if (dimOf(p.x) == 'maze') [nx, nz] = mazeWall(p, nx, nz);
  else if (dimOf(p.x) == 'old') {
    const d = hyp(nx - OX, nz);
    if (d > 600) (nx = OX + ((nx - OX) * 600) / d), (nz *= 600 / d);
  } else if (dimOf(p.x)) {
    const c = DIM[dimOf(p.x)].x,
      R = DIM[dimOf(p.x)].r || DR,
      d = hyp(nx - c, nz);
    if (d > R) (nx = c + ((nx - c) * R) / d), (nz *= R / d);
  } else if (seaOpen()) {
    nx = clamp(nx, -940, 940);
    nz = clamp(nz, -940, 940);
  } else if (ed > 610) {
    nx *= 610 / ed;
    nz *= 610 / ed;
  }
  if (wt) [nx, nz] = wtPush(p, nx, nz);
  if (cutS) [nx, nz] = swPush(p, nx, nz);
  const hx = Math.floor(nx / 8) + 200,
    hz = Math.floor(nz / 8) + 200;
  if (!P.mt?.dig && !P.mt?.d.tiny && !P.mt?.wl && !P.mt?.nc)
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++)
        for (const c of HASH.get((hx + a) * 1000 + hz + b) || []) {
          if ((c.rm || 0) != roomNow()) continue;
          const dx = nx - c.x,
            dz = nz - c.z,
            d = hyp(dx, dz),
            R = c.r + (RL ? Math.min(1.5, RL.vr * 0.75) : 0.38);
          if (
            d < R &&
            p.y < c.top &&
            p.y > (c.bot ?? -1e9) &&
            p.y > height(c.x, c.z) - 3 &&
            (c.top < 1e8 || p.y < height(c.x, c.z) + 9)
          ) {
            nx = c.x + (dx / (d || 1)) * R;
            nz = c.z + (dz / (d || 1)) * R;
          }
        }
  const g1 = footing(nx, nz, p.y),
    run = hyp(nx - p.x, nz - p.z);
  if (P.ground && !P.mt?.dig && !P.mt?.d.climb && g1 - g0 > run * 1.35 + 0.02 && g1 > g0 + 0.05 && g1 - g0 > 0.12) {
    nx = p.x;
    nz = p.z;
    v.x *= 0.3;
    v.z *= 0.3;
  } else if (!P.ground && !P.swim && g1 > p.y + 0.9) {
    nx = p.x;
    nz = p.z;
  }
  p.x = nx;
  p.z = nz;
  const g = footing(nx, nz, p.y);
  p.y += v.y * dt;
  const was = P.ground,
    minY = P.swim ? g + 0.12 : g;
  if (p.y <= minY || (was && !P.swim && v.y <= 0 && p.y - g < (P.mt?.dig ? 4 : P.mt ? 1.1 : 0.45))) {
    if (!was && !P.swim) {
      if (v.y < -7) {
        hero.sqv = -Math.min(5, -v.y * 0.28);
        puff(V3(p.x, g, p.z), 9, ['#fff', '#e9e2cf'], { s: 2.2, vy: 0.8 });
        Snd.play('step');
      }
    }
    p.y = minY;
    v.y = Math.max(0, v.y);
    if (P.swim) v.y = Math.max(0, v.y);
    else v.y = 0;
    P.ground = !P.swim;
    P.jumps = 0;
  } else P.ground = false;
  const hs = hyp(v.x, v.z);
  if (P.ground && hs > 2) {
    P.st = (P.st || 0) + hs * dt;
    if (P.st > 2.1) {
      P.st = 0;
      Snd.play('step');
      if (dash)
        puff(p, 3, bio == 'snow' ? ['#fff'] : bio == 'desert' ? ['#ffe2a8'] : ['#fff8e6', '#d9efb0'], { s: 1, vy: 1, sz: 0.24 });
    }
  }
  const tr = ITEMS[S.eq.trail]?.trail;
  if (tr && hs > 2) {
    P.tr = (P.tr || 0) + dt;
    if (P.tr > 0.06) {
      P.tr = 0;
      trailPuff(p, S.eq.trail, P.yaw);
    }
  }
  if (P.swim && p.y > -1.1 && hs > 3 && Math.random() < 0.35)
    puff(V3(p.x, 0.02, p.z), 1, ['#fff'], { s: 1, vy: 1.4, g: 6, sz: 0.14 });
  P.dance = Math.max(0, P.dance - dt);
  hero.g.position.copy(p);
  if (P.surf) hero.g.position.y += 0.72;
  board.visible = P.surf;
  hero.g.rotation.y = P.yaw;
  U.hero.value.set(p.x, p.y, p.z);
  water.material.uniforms.rip.value = (P.swim && p.y > -1.2) || (g < 0 && p.y < 0.1) ? 1 : 0;
  hero.animate(dt, {
    speed: P.surf || P.mt ? 0 : P.swim ? hs / 9 : hs / 8.5,
    air: !P.ground && !P.swim && P.air > 0.08 && !P.mt,
    swim: P.swim && !P.surf && !P.mt,
    glide: P.glide,
    dance: P.dance > 0,
    vy: v.y,
    turn: P.turn * 0.6,
    light: P.light,
  });
  bubble.visible = P.glide;
  if (P.glide) {
    bubble.position.set(p.x, p.y + 0.85, p.z);
    bubble.scale.setScalar(1.45 + Math.sin(t * 5) * 0.04);
  }
  {
    const w = dressing(),
      a = w ? Cam.yaw + 0.5 : P.yaw,
      r = w ? 2.6 : 1;
    lamp.position.set(p.x + Math.sin(a) * r, p.y + 1.9, p.z + Math.cos(a) * r);
    lamp.intensity = lerp(lamp.intensity, w ? 2 : P.light ? 15 : 0, 0.1);
  }
  P.biome = P.room
    ? 'home'
    : p.y > 120 && skyOn() && nearCloud(p.x, p.z)
      ? 'cloud'
      : p.y > 60 && platforms.some((q) => q.r && p.y > q.y - 2 && hyp(p.x - q.x, p.z - q.z) < q.r + 6)
        ? 'sky'
        : biomeAt(p.x, p.z);
  for (const q of pearls) {
    if (q.off) {
      if ((q.off -= dt) <= 0) {
        q.off = 0;
      }
    } else if (
      (P.mt?.d.nose && hyp(q.x - p.x, q.z - p.z) < magR() && Math.abs(q.y - p.y) < 16) ||
      (Math.abs(q.x - p.x) < 1.6 && Math.abs(q.z - p.z) < 1.6 && Math.abs(q.y - p.y - 0.6) < 1.7 && G.playing) ||
      p2near(q.x, q.y - 0.6, q.z, 1.7)
    ) {
      q.off = 240;
      getPearl(fxOn('pearl') ? 2 : 1);
      Snd.play('pearl');
      puff(q, 7, ['#fff', '#ffc7de'], { s: 1.8, sz: 0.15 });
      showPearls();
    }
  }
  ways.forEach((w, i) => {
    if (
      !S.way[i] &&
      (!w.sky || skyOn()) &&
      ((i != 11 && i != 13) || homeOpen()) &&
      hyp(w.x - p.x, w.z - p.z) < 7 &&
      Math.abs(w.y - p.y) < 8
    ) {
      S.way[i] = 1;
      Snd.play('got');
      toast('ワープの花「' + w.n + '」が ひらいた！ ちずから飛べるよ');
      save(1);
    }
  });
}
let bubble, lamp, board;
function stepNpcs(dt, t) {
  for (const k in npcs) {
    const n = npcs[k],
      g = n.g;
    const d = g.position.distanceTo(P.pos);
    if (k == 'uru' && uruDo?.st == 'follow') continue;
    if (n.away) {
      g.visible = n.mk.visible = false; // 大合奏に ついていっている
      continue;
    }
    g.visible = d < 170 && !(d < 7 && dressing()) && (NPCS[k].show?.() ?? true);
    if (!g.visible) {
      n.mk.visible = false;
      continue;
    }
    const w = d < 9 && !yuSleep(k) ? Math.atan2(P.pos.x - g.position.x, P.pos.z - g.position.z) : n.yaw;
    g.rotation.y += (((w - g.rotation.y + Math.PI * 3) % TAU) - Math.PI) * Math.min(1, dt * 5);
    n.hop = Math.max(0, (n.hop || 0) - dt * 1.6);
    g.children[0].position.y = Math.abs(Math.sin(n.hop * 9)) * 0.35 * (n.hop > 0 ? 1 : 0);
    const b = Math.sin(t * 2.3 + n.o) * 0.022;
    g.children[0].scale.set(1 - b, 1 + b, 1 - b);
    g.children[0].rotation.z = Math.sin(t * 1.1 + n.o) * 0.035;
    const rd = Object.keys(Qs).some((i) => (who(Qs[i]) == k && ready(i)) || (Qs[i].deliver == k && st(i) == 1 && !count(i))),
      nw = Object.keys(Qs).some((i) => Qs[i].npc == k && canTake(i)),
      zz = yuSleep(k);
    if (zz) (g.children[0].rotation.z = 0.24 + Math.sin(t * 1.2) * 0.04), (g.children[0].rotation.x = 0.1);
    else g.children[0].rotation.x = 0;
    n.mk.visible = (rd || nw || !!zz) && !G.yuEat;
    n.mk.material = rd ? MK.q : nw && !zz ? MK.n : zz ? MK.z : MK.n;
    n.mk.position.set(
      g.position.x,
      g.position.y + 2.75 * (NPCS[k].look.sc > 1.5 ? 1.5 : 1) + Math.sin(t * 3) * 0.1,
      g.position.z,
    );
  }
  for (const h of chests) {
    h.open = lerp(h.open, S.chest[h.i] ? 1 : 0, Math.min(1, dt * 6));
    h.lid.rotation.x = -h.open * 1.9;
  }
  ways.forEach((w, i) => {
    w.m.scale.y = lerp(w.m.scale.y, S.way[i] ? 1 : 0.55, 0.05);
    w.m.rotation.y = S.way[i] ? t * 0.4 : 0;
  });
}
const MK = {};
function markTex(ch, bg) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.strokeStyle = '#fff';
  g.lineWidth = 9;
  g.beginPath();
  g.arc(64, 60, 48, 0, TAU);
  g.fill();
  g.stroke();
  g.fillStyle = '#fff';
  g.font = '900 78px "Mochiy Pop One",sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(ch, 64, 64);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return new T.SpriteMaterial({ map: t, depthTest: true });
}

// ---- カメラと光 ----
function stepCam(dt, snap) {
  if (te) return tedCam();
  if (P.ride?.bye) return byeCam();
  if (G.sky6) {
    // 画面のよこずれ（パネルの分）を もどしてから うつす
    if (Cam.ox || Cam.oy) (Cam.ox = Cam.oy = 0), cam.clearViewOffset(), cam.updateProjectionMatrix();
    return G.sky6.cam(dt);
  }
  Cam.idle += dt;
  const p = panel == 'duo' && P2.on ? P2.pos : P.pos,
    sh = dressing(),
    two = duoCam(),
    vx = P.vel.x + (two ? P2.vel.x : 0),
    vz = P.vel.z + (two ? P2.vel.z : 0);
  if (!sh && G.playing && Cam.idle > 1.6 && hyp(vx, vz) > (two ? 9 : 3)) {
    const w = (two ? Math.atan2(vx, vz) : P.yaw) + Math.PI,
      d = ((w - Cam.yaw + Math.PI * 5) % TAU) - Math.PI;
    if (Math.abs(d) < 2.4) Cam.yaw += d * dt * 0.9;
  }
  if (!G.playing) {
    Cam.yaw = P.yaw + 0.35 + Math.sin(U.time.value * 0.12) * 0.25;
    Cam.pitch = 0.1;
  }
  if (Cam.zoom) {
    const d = ((Cam.zoom - Cam.yaw + Math.PI * 5) % TAU) - Math.PI;
    Cam.yaw += d * Math.min(1, dt * 5);
    Cam.pitch = lerp(Cam.pitch, 0.12, Math.min(1, dt * 5));
    if (Math.abs(d) < 0.02) Cam.zoom = 0;
  }
  let want = sh
    ? 4.1
    : !G.playing
      ? 5.2
      : talk.on
        ? 6
        : P.ride?.aq
          ? Cam.dist * 0.95
          : P.ride?.bal
            ? (VW < VH ? 31 : 24) * (Cam.dist / 9.5) ** 0.5
            : P.ride
              ? Math.max(11, Cam.dist)
              : P.fish?.st == 'land'
                ? Math.max(5.2, P.fish.len * (VW < VH ? 2.6 : 1.7) + 3.2)
                : bs && !shoot
                  ? Math.max(11, Cam.dist)
                  : wtF?.k == 'grow' || (wt && wtH() > WT - 2)
                    ? Math.max(wtF ? 21 : 15, Cam.dist)
                    : P.mt
                      ? Math.max(RL ? 8.5 + RL.vr * 3.4 : P.mt.d.cd || (P.mt.f == 'kujira' || P.mt.oro ? 12.5 : 10), Cam.dist)
                      : two
                        ? clamp(6.5 + duoSep() * (VW < VH ? 1.35 : 0.95), Cam.dist, 34)
                        : oj?.on && !P.room
                          ? Math.max(12.5, Cam.dist) // オジジの せなか: 島が 見わたせる 高さから
                          : Cam.dist;
  if (dimOf(p.x) == 'maze') (want = VW < VH ? 19 : 14.5), (Cam.pitch = Math.max(Cam.pitch, 0.95)); // 水路は、上から見る
  if (showHouse()) want = (VH > VW ? 21 : 17) * houseView();
  Cam.d = lerp(Cam.d, want, 1 - Math.exp(-dt * 5));
  _v.set(
    p.x,
    p.y +
      (sh || !G.playing
        ? 0.85
        : P.fish?.st == 'land'
          ? 0.95 + P.fish.h * 0.5
          : P.mt
            ? RL
              ? 1.4 + RL.vr * 1.2
              : P.mt.d.cy || 2.3
            : P.ride?.bal
              ? 4.6
              : 1.35),
    p.z,
  );
  const hv = showHouse();
  if (hv != !!Cam.hv) {
    // 増改築の画面: 家を正面から見て、閉じたらもとの向きへ
    if (hv) (Cam.hv = [Cam.yaw, Cam.pitch]), (Cam.yaw = 0.42), (Cam.pitch = 0.2);
    else ([Cam.yaw, Cam.pitch] = Cam.hv), (Cam.hv = null);
  }
  if (hv)
    _v.set(HOMES[curHome()].x, height(HOMES[curHome()].x, HOMES[curHome()].z) + 2.6 * houseView() ** 1.4, HOMES[curHome()].z);
  else if (placing) _v.copy(placing.aim);
  else if (tidy?.room) _v.set(HOMES[tidy.n].x, roomM.position.y + 0.6, HOMES[tidy.n].z);
  if (sg) (_v.x = lerp(p.x, SGP.x, 0.3)), (_v.z -= 4.5);
  if (two) _v.lerp(_s2.set(P2.pos.x, P2.pos.y + 1.35, P2.pos.z), 0.5);
  if (snap) Cam.at.copy(_v), (Cam.d = want);
  else {
    const k = 1 - Math.exp(-dt * 14);
    Cam.at.x = lerp(Cam.at.x, _v.x, k);
    Cam.at.z = lerp(Cam.at.z, _v.z, k);
    Cam.at.y = lerp(Cam.at.y, _v.y, 1 - Math.exp(-dt * 9));
  }
  const c = Math.cos(Cam.pitch);
  let D = Cam.d;
  const dx = Math.sin(Cam.yaw) * c,
    dy = Math.sin(Cam.pitch),
    dz = Math.cos(Cam.yaw) * c;
  for (let i = 1; i <= 8; i++) {
    const q = (i / 8) * D,
      y = Cam.at.y + dy * q,
      h = height(Cam.at.x + dx * q, Cam.at.z + dz * q);
    if (dimOf(p.x) == 'maze') break;
    // われた 海の 道の 中では、水の かべの 手前まで
    if (cutS && y < 0.4 && swIn(p.x, p.z) && !swIn(Cam.at.x + dx * q, Cam.at.z + dz * q, -0.5) && h < -0.6) {
      D = Math.max(1.8, q - D / 8);
      break;
    }
    if (wt && q > 1.2 && wtCam(Cam.at.x + dx * q, y, Cam.at.z + dz * q)) {
      D = Math.max(1.8, q - D / 8);
      break;
    }
    if (y < h + 0.25 || inHouse(Cam.at.x + dx * q, y, Cam.at.z + dz * q)) {
      D = Math.max(1.6, q - D / 8);
      break;
    }
    // 町の建物のかげに入るときは、少しだけ寄る
    if (!P.fish && !P.ride?.bal && q > 4 && inTownB(Cam.at.x + dx * q, y, Cam.at.z + dz * q)) {
      D = Math.max(4, q - D / 8);
      break;
    }
  }
  cam.position.set(Cam.at.x + dx * D, Cam.at.y + dy * D, Cam.at.z + dz * D);
  const h = height(cam.position.x, cam.position.z) + 0.35;
  if (cam.position.y < h) cam.position.y = h;
  if (openAir()) cam.position.y = Math.max(cam.position.y, skyRoom(P.room - 1, P.fl) + 0.35);
  const deep = P.swim && P.pos.y < -1.4;
  if (!deep && !swIn(cam.position.x, cam.position.z) && cam.position.y < 0.35 && height(cam.position.x, cam.position.z) < 0.3)
    cam.position.y = 0.35;
  if (deep && cam.position.y > -0.3) cam.position.y = Math.min(cam.position.y, -0.3);
  if (P.ride?.mu) {
    const p = cam.position;
    p.set(
      clamp(p.x, MU.x - MUW + 0.8, MU.x + MUW - 0.8),
      clamp(p.y, MU.y + 0.5, MU.y + 17),
      clamp(p.z, MU.z - MUD + 0.8, MU.z + MUD - 0.6),
    );
  } else if (P.ride?.lu) {
    const p = cam.position;
    p.set(lerp(LUV.x, P.pos.x, 0.7), clamp(P.pos.y + 2, LUV.y + 0.4, LUV.y + 8), P.pos.z + (VW < VH ? 10 : 7.6));
  } else if (P.ride?.aq) {
    // ガラスのトンネルの中から見る
    const p = cam.position;
    if (P.ride.sw) p.set(clamp(p.x, AQ.x - 90, AQ.x + 90), clamp(p.y, AQ.y + 1, AQ.y + 68), clamp(p.z, AQ.z - 90, AQ.z + 90));
    else p.set(clamp(p.x, AQ.x - 3.2, AQ.x + 3.2), clamp(p.y, AQ.y + 0.5, AQ.y + 3), clamp(p.z, AQ.z - 36.5, AQ.z + 36.5));
  }
  cam.lookAt(Cam.at);
  const w = VW,
    H_ = VH,
    m = w <= 600;
  let ox = 0,
    oy = 0;
  if (panel) {
    if (m) oy = H_ * 0.29;
    else ox = Math.min(460, w * 0.52) / 2;
  } else if (shoot) oy = H_ * 0.11;
  else if (P.fish?.card) VW < VH * 1.15 ? (oy = H_ * 0.2) : (ox = Math.min(430, VW * 0.4) * 0.42);
  else if (!G.playing) oy = -H_ * 0.015;
  Cam.ox = lerp(Cam.ox, ox, snap ? 1 : 0.14);
  Cam.oy = lerp(Cam.oy, oy, snap ? 1 : 0.14);
  if (Math.abs(Cam.ox) + Math.abs(Cam.oy) > 0.5) cam.setViewOffset(w, H_, Cam.ox, Cam.oy, w, H_);
  else if (cam.view) cam.clearViewOffset();
}
const PAL = {
    zen: ['#0a1746', '#5b62b8', '#2f86e6'].map(C),
    hor: ['#2b4a7e', '#ffb594', '#c3e8f7'].map(C),
    sun: ['#a9c4ff', '#ffb070', '#fff0d2'].map(C),
    sk: ['#6f8fe0', '#c9a6d6', '#cfe8ff'].map(C),
    gr: ['#35557a', '#a88f88', '#a8b07a'].map(C),
  },
  mix3 = (o, a, n, d, y) => o.copy(a[0]).lerp(a[1], d).lerp(a[2], y);
const UNDER = C('#0f7f97'),
  UNDERN = C('#0a2a4a');
function stepLight(dt) {
  if (G.playing && !talk.on && !frozen()) S.time = (S.time + dt / 660) % 1;
  const a = S.time * TAU,
    e = Math.sin(a);
  U.sunDir.value.set(Math.cos(a) * 0.85, e, 0.42).normalize();
  const y = U.sunDir.value.y,
    day = sstep(0.05, 0.38, y),
    dk = sstep(-0.22, 0.0, y),
    night = 1 - dk,
    dusk = dk * (1 - day);
  U.night.value = night;
  U.dusk.value = dusk;
  U.glow.value = Math.max(night, dusk * 0.5);
  mix3(U.zen.value, PAL.zen, 0, dk, day);
  mix3(U.hor.value, PAL.hor, 0, dk, day);
  mix3(U.sunCol.value, PAL.sun, 0, dk, day);
  mix3(hemi.color, PAL.sk, 0, dk, day);
  mix3(hemi.groundColor, PAL.gr, 0, dk, day);
  sun.color.copy(U.sunCol.value);
  sun.intensity = lerp(1.15, 3.1, day) * (0.35 + 0.65 * Math.abs(sstep(0.0, 0.12, Math.abs(y + 0.1)))) + dusk * 0.8;
  hemi.intensity = lerp(1.7, 1.75, day) + dusk * 0.5;
  akLight(U.glow.value);
  const un = camWet() && height(cam.position.x, cam.position.z) < 0 ? 1 : 0;
  post.fin.uniforms.un.value = lerp(post.fin.uniforms.un.value, un && P.biome == 'city' ? 0.22 : un, 0.25);
  const f = scene.fog;
  f.color.copy(U.hor.value);
  let fd = 0.0021 + night * 0.0006;
  if (P.biome == 'snow') {
    P.sn = lerp(P.sn || 0, 1, 0.01);
  } else P.sn = lerp(P.sn || 0, 0, 0.01);
  fd += P.sn * 0.0014;
  P.clr = lerp(P.clr || 0, P.ride?.bal ? 1 : 0, 0.02); // 気球からは、遠くまで見える
  fd *= 1 - P.clr * 0.5;
  if (un) {
    f.color.copy(UNDER).lerp(UNDERN, night);
    fd = 0.03;
  }
  if (P.ride?.aq) {
    f.color.set('#1f86b8');
    fd = 0.0065;
    if (P.ride.mu) {
      // 博物館は いつも おなじ あかるさ
      f.color.set('#cdb8e0');
      fd = 0.0025;
      sun.color.set('#fff2dc');
      sun.intensity = 1.7;
      hemi.color.set('#efe6ff');
      hemi.groundColor.set('#c8a8a0');
      hemi.intensity = 1.25;
    }
  }
  f.density = U.fogD.value = fd + (G.dfog || 0);
  sky.visible = !un && !P.ride?.aq;
  scene.background = un || P.ride?.aq ? f.color : null;
  yMood();
  U.rainbow.value = lerp(U.rainbow.value, st('stones') == 2 ? 1 : 0, 0.02);
  const L = _v.copy(U.sunDir.value);
  if (y < -0.1) L.negate();
  if (L.y < 0.22) {
    L.y = 0.22;
    L.normalize();
  }
  const s = (84 / Math.max(512, ql.sh || 512)) * 4,
    cx = Math.round(P.pos.x / s) * s,
    cz = Math.round(P.pos.z / s) * s,
    cy = P.pos.y;
  sun.target.position.set(cx, cy, cz);
  sun.position.set(cx + L.x * 120, cy + L.y * 120, cz + L.z * 120);
  sun.target.updateMatrixWorld();
  sky.position.copy(cam.position);
  water.position.set(Math.round(cam.position.x / 50) * 50, 0, Math.round(cam.position.z / 50) * 50);
  Snd.night = night > 0.5;
}

// ---- 画面 ----
function toast(t) {
  note(t);
  const d = document.createElement('div');
  d.textContent = t;
  const b = $('#toast');
  for (const e of b.children) if (e.textContent == t) e.remove(); // 同じ おしらせは 重ねない
  b.append(d);
  while (b.children.length > 3) b.firstChild.remove();
  setTimeout(() => d.remove(), 4200);
}
function hud() {
  $('#pn').textContent = S.pearls;
  const g = target(),
    e = $('#track');
  if (g?.gd) e.innerHTML = `<b>${esc(g.gd)}</b><span>案内中${g.ferry ? `（まずは ${g.ferry}のところへ）` : ''}</span>`;
  else if (g?.id) {
    const q = Q(g.id);
    e.innerHTML = `<b>${esc(q.n)}</b><span>${g.back ? (q.race && !ready(g.id) ? esc(NPCS[q.npc].n) + 'に話してレース開始' : q.go ? esc(q.goal) : esc(q.npc == 'board' ? 'けいじばん' : NPCS[who(q)].n + 'の ところ') + 'へ もどろう') : esc(q.goal)}</span>${g.ferry ? `<span>（まずは ${g.ferry}のところへ）</span>` : ''}${q.deliver || q.go || q.boss || q.chk ? '' : ` <span class="n">${count(g.id)} / ${total(g.id)}</span>`}`;
  } else
    e.innerHTML = g?.next
      ? `<b>つぎの冒険</b><span>${esc(NPCS[Object.keys(npcs).find((k) => npcs[k] == g.next)].n)}に 会いにいこう</span>`
      : `<b>島をのんびり</b><span>けいじばんで おつかいを さがそう</span>`;
  $('#bd').hidden = !S.abil.dash;
  $('#bl').hidden = !S.abil.light;
  $('#mtb').hidden = !friends().length;
  $('#mtb').classList.toggle('on', !!P.mt);
  $('#mtb').setAttribute('aria-label', P.mt ? 'おりる' : 'のる');
  measure();
}
// 目的地のしるしが、すみの表示やボタンと重ならないように、場所を測っておく
let hudBox = { lx: 310, ly: 130, rx: 9999, ry: 330, py: 90 };
function measure() {
  const a = $('#lt').getBoundingClientRect(),
    b = $('#rt').getBoundingClientRect(),
    c = $('#pad').getBoundingClientRect();
  if (a.width) hudBox = { lx: a.right, ly: a.bottom, rx: b.left, ry: b.bottom, py: c.height ? VH - c.top + 14 : 90 };
}
function popup({ lead, title, text, key, btn, done }) {
  const e = $('#get'),
    put = (q, t) => {
      const n = e.querySelector(q);
      n.textContent = t || '';
      n.hidden = !t;
    };
  put('.lead', lead);
  put('h2', title);
  put('p', text);
  put('.k', key);
  put('.btn', btn);
  e.hidden = false;
  const b = e.querySelector('.btn');
  b.onclick = () => {
    e.hidden = true;
    Snd.play('ui');
    canvas.focus({ preventScroll: true });
    done?.();
  };
  b.focus({ preventScroll: true });
}
function showAbil(k) {
  const a = ABIL[k];
  popup({ lead: 'あたらしい能力をおぼえた！', title: a.n, text: a.d, key: touch ? a.m : a.k, btn: 'やったね' });
  Snd.play('win');
}
let panel = null,
  wslot = 'head',
  mapImg;
const dressing = () => ['wear', 'shop', 'pets', 'craft', 'duo'].includes(panel); // うぱを見せる画面
function openPanel(t) {
  if (talk.on || !G.playing) return;
  if (t != 'debug' && (G.fly7 || G.sky6 || document.body.classList.contains('ride7'))) return; // のりものの とちゅうは 開かない
  panel = t;
  mapI = null;
  $('#panel').hidden = false;
  $('#hud').hidden = true;
  if (shoot || P.fish || placing || (P.ride && !(P.ride.aq && t == 'aq')))
    return void ((panel = null),
    ($('#panel').hidden = true),
    ($('#hud').hidden = !!(shoot || (P.ride && !P.ride.bal && !P.ride.aq))));
  if (dressing()) {
    mountOff();
    for (const k in npcs) {
      const g = npcs[k].g.position;
      if (g.distanceTo(P.pos) < 7) P.yaw = Math.atan2(P.pos.x - g.x, P.pos.z - g.z);
    }
    if (t == 'duo') P2.yaw = P.yaw;
    Cam.zoom = P.yaw + 0.25 || 0.001;
  }
  for (const b of document.querySelectorAll('#tabs [data-tab]')) {
    b.setAttribute('aria-selected', b.dataset.tab == t);
    if (b.dataset.tab == t) b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.clientWidth / 2 + b.offsetWidth / 2;
  }
  $('#pb').scrollTop = 0;
  drawPanel();
  Snd.play('ui');
}
function closePanel() {
  if (!panel) return;
  if (panel == 'shop' || panel == 'craft') wearAll();
  panel = null;
  $('#panel').hidden = true;
  $('#hud').hidden = false;
  hud();
  save(1);
  canvas.focus({ preventScroll: true });
}
function wearAll() {
  for (const s in SLOTS) if (hero.eq[s] !== S.eq[s]) hero.equip(s, S.eq[s]);
}
let tryId = null,
  shopSlot = 'face';
function drawPanel() {
  const b = $('#pb');
  thumbQ = [];
  if (MORE[panel]) return MORE[panel](b);
  if (panel == 'wear' || panel == 'shop') {
    const shop = panel == 'shop',
      L = Object.entries(ITEMS).filter(([k, i]) => (shop ? i.price && i.s == shopSlot : i.s == wslot)),
      own = Object.keys(S.items).length,
      all = Object.keys(ITEMS).length;
    b.innerHTML =
      (shop
        ? `<h2>ポンのおみせ</h2><div class="row"><span>しんじゅ <b>${S.pearls}</b></span><button class="btn" id="buy" disabled>えらんでね</button></div><div class="slots">${Object.entries(
            SLOTS,
          )
            .map(([k, n]) => `<button data-s="${k}" aria-pressed="${k == shopSlot}">${n}</button>`)
            .join('')}</div>`
        : favBar() +
          `<h2>きせかえ <small>${own} / ${all}</small></h2><div class="slots">${Object.entries(SLOTS)
            .map(([k, n]) => `<button data-s="${k}" aria-pressed="${k == wslot}">${n}</button>`)
            .join('')}</div>`) +
      `<div class="grid">${shop || wslot == 'skin' ? '' : `<button class="it" data-i="" aria-pressed="${!S.eq[wslot]}"><canvas width="8" height="8"></canvas>なし</button>`}${L.map(
        ([k, i]) => {
          const o = S.items[k];
          return `<button class="it" data-i="${k}" ${(!shop && !o) || (shop && o) ? 'disabled' : ''} aria-pressed="${shop ? tryId == k : S.eq[i.s] == k}"><canvas data-t="${k}" width="160" height="160"></canvas>${!shop && !o ? '？？？' : esc(i.n)}${shop ? `<em>${o ? 'もっている' : 'しんじゅ' + i.price}</em>` : !o && i.price ? '<em>おみせ</em>' : ''}</button>`;
        },
      ).join(
        '',
      )}</div>${!shop && ITEMS[S.eq[wslot]]?.mine ? `<div class="row"><label>なまえ</label>${nameBox('w', S.eq[wslot])}</div>` : ''}`;
    if (shop) for (const c of b.querySelectorAll('.it:disabled canvas')) c.style.filter = 'none';
    else bindFav(b);
    for (const s of b.querySelectorAll('[data-s]'))
      s.onclick = () => {
        if (shop) (shopSlot = s.dataset.s), (tryId = null), wearAll();
        else wslot = s.dataset.s;
        Snd.play('ui');
        drawPanel();
      };
    const upd = () => {
      const y = $('#buy'),
        i = ITEMS[tryId];
      if (!y || !i) return;
      const ok = S.pearls >= i.price;
      y.disabled = !ok;
      y.textContent = ok ? 'これをかう' : 'しんじゅが たりない';
      y.onclick = () => {
        S.pearls -= i.price;
        S.items[tryId] = 1;
        S.eq[i.s] = tryId;
        tryId = null;
        Snd.play('win');
        P.dance = 2;
        toast(i.n + 'を かった！');
        drawPanel();
        save(1);
      };
    };
    for (const e of b.querySelectorAll('[data-i]'))
      e.onclick = () => {
        const k = e.dataset.i;
        Snd.play('ui');
        hero.sqv = 2.5;
        if (shop) {
          wearAll();
          tryId = k;
          hero.equip(ITEMS[k].s, k);
        } else {
          S.eq[wslot] = S.eq[wslot] == k && wslot != 'skin' ? null : k || null;
          wearAll();
          save();
        }
        for (const q of b.querySelectorAll('[data-i]'))
          q.setAttribute('aria-pressed', shop ? q.dataset.i == tryId : (S.eq[wslot] || '') == q.dataset.i);
        if ((shop ? ITEMS[k].s : wslot) == 'back') Cam.zoom = P.yaw + 2.6;
        else Cam.zoom = P.yaw + 0.25;
        upd();
      };
    thumbQ = [...b.querySelectorAll('[data-fs],[data-t]')];
  } else if (panel == 'task') {
    const ac = active(),
      ca = Object.keys(Qs).filter(canTake),
      dn = Object.keys(Qs).filter((k) => st(k) == 2);
    b.innerHTML = `<button class="btn" id="goguide">やりたいことから さがす</button><h2>すすめているタスク</h2>${
      ac
        .map((k) => {
          const q = Q(k),
            n = count(k),
            t = total(k);
          return `<button class="q ${S.track == k ? 'on' : ''}" data-k="${k}"><b>${esc(q.n)}</b><small>${esc(q.goal)}${q.go ? '' : `（${n} / ${t}）`}${S.track == k ? '・案内中' : ''}</small><div class="m"><i style="width:${t ? (n / t) * 100 : 50}%"></i></div></button>`;
        })
        .join('') || '<p>いまはありません。下のなかまに話しかけてみよう。</p>'
    }${ca.length ? '<h2>おねがいがありそうな なかま</h2>' + ca.map((k) => `<div class="q"><b>${NPCS[Qs[k].npc].n}</b><small>${Qs[k].n}</small></div>`).join('') : ''}<h2>おぼえた能力</h2>${Object.entries(
      ABIL,
    )
      .map(([k, a]) =>
        S.abil[k]
          ? `<div class="q"><b>${a.n}</b><small>${a.d}<br>${touch ? a.m : a.k}</small></div>`
          : `<div class="q done"><b>？？？</b><small>${NPCS[Qs[Object.keys(Qs).find((i) => Qs[i].abil == k)].npc].n}が教えてくれる</small></div>`,
      )
      .join(
        '',
      )}${dn.length ? '<h2>おわったタスク</h2>' + dn.map((k) => `<div class="q done"><b>${Qs[k].n}</b></div>`).join('') : ''}`;
    $('#goguide').onclick = () => openPanel('guide');
    for (const e of b.querySelectorAll('[data-k]'))
      e.onclick = () => {
        S.track = e.dataset.k;
        gd = null;
        Snd.play('ui');
        drawPanel();
      };
  } else if (panel == 'map') {
    b.innerHTML = `<h2>ちず</h2>${seaOpen() ? `<div class="slots">${VIEWS.map((v, i) => ((i == 2 && !st('song')) || (i == 4 && !skyOn()) || (i == 5 && !ruinOn()) || (i == 6 && !moonOn()) || [7, 8, 10].includes(i) != inPast() || (i == 9 && !starOn()) || (i == 10 && !star0On()) || (i == 11 && !isOn()) ? '' : `<button data-v="${i}" aria-pressed="${v == mapV()}">${v[0]}</button>`)).join('')}</div>` : ''}<canvas id="big" width="800" height="800"></canvas><h2>ワープの花</h2><div class="slots">${inPast() ? '<p>いまは 千年まえ。ここから とべるのは、千年まえの中だけです。もとの時代へは、時の門か ウロボロスで もどろう。</p>' : ''}${ways.map((w, i) => (!sameEra(w) ? '' : `<button data-w="${i}" ${S.way[i] ? '' : 'disabled style="opacity:.55"'}>${S.way[i] ? esc(w.n) : '？？？'}</button>`)).join('')}</div><p>花に近づくとひらき、いつでも飛べるようになります。</p>`;
    drawBig();
    for (const e of b.querySelectorAll('[data-v]'))
      e.onclick = () => {
        mapI = +e.dataset.v;
        Snd.play('ui');
        redraw();
      };
    for (const e of b.querySelectorAll('[data-w]')) e.onclick = () => warp(+e.dataset.w);
    $('#big').onclick = (e) => {
      const r = e.target.getBoundingClientRect(),
        x = ((e.clientX - r.left) / r.width - 0.5) * 2 * mapV()[3] + mapV()[1],
        z = ((e.clientY - r.top) / r.height - 0.5) * 2 * mapV()[3] + mapV()[2];
      const i = ways.findIndex((w, i) => S.way[i] && sameEra(w) && hyp(w.x - x, w.z - z) < mapV()[3] * 0.075);
      if (i >= 0) warp(i);
    };
  } else {
    const o = (k, n) => `<button data-q="${k}" aria-pressed="${S.set.q == k}">${n}</button>`;
    b.innerHTML = `<h2>せってい</h2><div class="row"><label for="vol">おとの大きさ</label><input id="vol" type="range" min="0" max="1" step=".05" value="${S.set.vol}"></div><div class="row"><label for="bgmv">音楽の大きさ</label><input id="bgmv" type="range" min="0" max="1" step=".05" value="${S.set.bgm}"></div><div class="row"><label for="sens">カメラの速さ</label><input id="sens" type="range" min=".4" max="2" step=".1" value="${S.set.sens}"></div><p>グラフィック</p><div class="slots">${o('auto', 'おまかせ') + o('high', 'きれい（60回）') + o('mid', 'ふつう（45回）') + o('low', 'かるい（30回）')}</div><p>数字は、1秒に 絵を えがく回数です。少ないほど、電池が 長もちします。おまかせは「きれい」から はじめて、重いときは 下げ、軽くなったら 上げます（いまは「${{ high: 'きれい', mid: 'ふつう', low: 'かるい' }[qName]}」）。</p><h2>そうさ</h2><div class="keys">${(touch
      ? [
          ['左がわ', 'さわった所がスティックになって移動'],
          ['右がわ', 'なぞってカメラをまわす'],
          ['右で2本指', 'ひろげてズーム'],
          ['黄色いボタン', '話す・しらべる'],
          ['うぱをタップ', 'おどる'],
          ['つり', '「いま！」で押し、魚にあわせて長押し。「つかれてる」時がチャンス'],
        ]
      : [
          ['W A S D', '移動（やじるしキーでもOK）'],
          ['ドラッグ', 'カメラをまわす'],
          ['ホイール', 'ズーム'],
          ['Space', 'ジャンプ'],
          ['E', '話す・しらべる'],
          ['Shift', 'ダッシュ'],
          ['C  T', 'もぐる・なかまの とくぎ、時をとめる（ウロボロス）'],
          ['F', 'エラを光らせる'],
          ['G', 'おどる'],
          ['B  M  Q', 'きせかえ・ちず・タスク'],
          ['N  P', 'ずかん・しゃしん'],
          ['I  R', 'リュック・でんせつの なかまに のる'],
          ['つり', 'E でひっかけ、Space を押したりはなしたり'],
        ]
    )
      .map(([a, c]) => `<kbd>${a}</kbd><span>${c}</span>`)
      .join(
        '',
      )}</div><h2 id="svh">セーブ</h2>${nagDue() ? `<p class="nagp">${S.px.bk ? 'しばらく 控えていません。' : 'まだ 控えがありません。'}下の「コードをコピー」か「ほかのアプリへ送る」で、メモなどに 控えておくと安心です。</p>` : ''}<p>${Cloud.ok ? '自動で保存されます。claude.aiの同じアカウントなら、ほかの端末でもつづきから遊べます。' : '自動で、このブラウザの中に保存されます。ほかの端末へは、セーブコードで引っこせます。'}</p><div class="slots">${Cloud.remote ? '<button id="rem">ほかの端末のセーブを読みこむ</button>' : ''}<button id="copy">セーブコードをコピー</button><button id="share" hidden>ほかのアプリへ送る</button><button id="load">コードを読みこむ</button></div><textarea id="code" aria-label="セーブコード" autocapitalize="off" autocorrect="off" spellcheck="false" hidden></textarea><p id="codemsg" role="status" hidden></p><h2>そのほか</h2><div class="slots"><button id="home">さくら村へもどる</button><button id="reset">さいしょから遊ぶ</button></div><div id="rsf" class="q" hidden><b>いまの セーブは ぜんぶ消えて、もとに もどせません</b><small>本当に さいしょから遊ぶときは、下に「${RSWORD}」と 入力してください。</small><input type="text" id="rsw" aria-label="${RSWORD} と入力" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><div class="slots"><button id="rsno">やめる</button><button id="rsok" disabled>消して さいしょから遊ぶ</button></div></div>`;
    bindCode();
    bindShare();
    $('#vol').oninput = (e) => {
      S.set.vol = +e.target.value;
      Snd.set(S.set.vol);
    };
    $('#bgmv').oninput = (e) => ((S.set.bgm = +e.target.value), Snd.setBgm(S.set.bgm));
    $('#sens').oninput = (e) => (S.set.sens = +e.target.value);
    for (const e of b.querySelectorAll('[data-q]'))
      e.onclick = () => {
        S.set.q = e.dataset.q;
        autoQ();
        drawPanel();
      };
    $('#home').onclick = () => warp(0);
    // まちがって 消さないように、ことばを 打ちこんで はじめて 押せる
    $('#reset').onclick = () => {
      Snd.play('ui');
      const f = $('#rsf');
      f.hidden = !f.hidden;
      $('#rsw').value = '';
      $('#rsok').disabled = true;
      if (!f.hidden) f.scrollIntoView({ block: 'nearest' });
    };
    const rsOK = () => $('#rsw').value.normalize('NFKC').replace(/\s/g, '') == RSWORD;
    $('#rsw').oninput = () => ($('#rsok').disabled = !rsOK());
    $('#rsno').onclick = () => ($('#rsf').hidden = true);
    $('#rsok').onclick = () => {
      if (!rsOK()) return;
      const s = S.set;
      S = fresh();
      S.set = s;
      G.applySave();
      closePanel();
      save(1);
    };
    if ($('#rem'))
      $('#rem').onclick = () => {
        adopt(Cloud.remote);
        Cloud.remote = null;
        Cloud.ok = true;
        G.applySave();
        autoQ();
        closePanel();
      };
  }
}
const RSWORD = 'うぱのだいぼうけん';
// セーブコードのコピーと読みこみ
function bindCode() {
  const area = $('#code'),
    msg = (t) => {
      if (!$('#codemsg')) return; // もう 画面を とじている
      $('#codemsg').textContent = t;
      $('#codemsg').hidden = false;
      $('#codemsg').scrollIntoView({ block: 'nearest' });
    };
  let next = null;
  $('#copy').onclick = async () => {
    save();
    const code = toCode();
    next = null;
    area.hidden = true;
    try {
      await navigator.clipboard.writeText(code);
      markBk();
      msg('コピーしました。メモやメールで送り、うつした先の「せってい」→「コードを読みこむ」ではりつけてください。');
    } catch (e) {
      area.hidden = false;
      area.value = code;
      area.select();
      markBk();
      msg('上の文字をぜんぶコピーして、うつした先で読みこんでください。');
    }
  };
  $('#load').onclick = () => {
    if (next) {
      adopt(next);
      G.applySave();
      autoQ();
      closePanel();
      save(1);
      toast('セーブを読みこみました');
      return;
    }
    if (area.hidden || !area.value.trim() || area.value == toCode()) {
      area.hidden = false;
      area.value = '';
      area.focus();
      return msg('コードをはりつけてから、もういちど「コードを読みこむ」を押してください。');
    }
    next = fromCode(area.value);
    if (!next) return msg('コードが読みとれません。「UPA1-」から最後まで、ぜんぶコピーできているか見てください。');
    msg(
      `しんじゅ${next.pearls}・きせかえ${Object.keys(next.items).length}こ・おわったタスク${Object.values(next.q).filter((q) => q.st == 2).length}このセーブです。いまの進みぐあいは消えます。もういちど押すと読みこみます。`,
    );
  };
  area.oninput = () => (next = null);
  area.onblur = () => scrollTo(0, 0); // iPadのキーボードで画面がずれたままになるのをもどす
}
function warp(i) {
  const w = ways[i];
  if (P.fish || P.ride || P.mt?.era) return;
  if (!sameEra(w))
    return toast(
      inPast() ? 'いまは 千年まえ。もとの時代へは、時の門か ウロボロスで もどろう' : '千年まえへは、時の門か ウロボロスで',
    );
  G.mini?.end();
  closePanel();
  P.room = 0;
  P.pos.set(w.x + 1.8, w.y + 1, w.z + 1.8);
  P.sky = 0;
  P.vel.set(0, 0, 0);
  P.ground = false;
  stepCam(0, 1);
  cullSectors(P.pos, ql.far);
  showPearls();
  petSnap();
  if (P2.on) p2snap();
  puff(P.pos, 40, ['#ff8fb5', '#ffe27a', '#fff'], { s: 4 });
  Snd.play('dbl');
  toast(w.n);
}
function autoQ() {
  setQuality(S.set.q == 'auto' ? 'high' : S.set.q);
  perfNew();
}
// アイテムの見本を1つずつ描く
let thumbQ = [];
const thumbC = {};
function openThumbs() {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setSize(160, 160);
  const s = new T.Scene(),
    h = new Axolotl();
  s.add(h.g, new T.HemisphereLight('#ffffff', '#ffd9d0', 2.4));
  const l = new T.DirectionalLight('#fff6e6', 2.6);
  l.position.set(2, 3, 3);
  s.add(l);
  thumbs = { r, s, h, c: new T.PerspectiveCamera(28, 1, 0.1, 200) };
}
function stepThumb() {
  const c = thumbQ.shift();
  if (!c) return;
  if (!thumbs) openThumbs();
  if (c.dataset.fs) return favThumb(c);
  if (c.dataset.x || c.dataset.hq || c.dataset.u || c.dataset.y) return moreThumb(c);
  const k = c.dataset.t;
  if (!thumbC[k]) {
    const { r, s, h, c: q } = thumbs,
      i = ITEMS[k];
    for (const z in SLOTS) h.equip(z, z == 'skin' ? 'pink' : null);
    h.equip(i.s, k);
    h.animate(0.016, { speed: 0 });
    for (const e of h.eyes) e.scale.y = 1;
    const v = {
      head: [0, 1.3, 0, 0.5, 0.35, 4],
      face: [0, 1.08, 0, 0.3, 0.1, 3],
      body: [0, 0.62, 0, 0.5, 0.12, 2.7],
      back: [0, 0.75, 0, 2.6, 0.3, 4.6],
      skin: [0, 0.85, 0, 0.45, 0.12, 4.6],
      trail: [0, 0.85, 0, 0.45, 0.12, 4.6],
    }[i.s];
    q.position.set(v[0] + Math.sin(v[3]) * v[5], v[1] + v[4] * 2.4, v[2] + Math.cos(v[3]) * v[5]);
    q.lookAt(v[0], v[1], v[2]);
    r.render(s, q);
    const o = (thumbC[k] = document.createElement('canvas'));
    o.width = o.height = 160;
    const g = o.getContext('2d');
    g.drawImage(r.domElement, 0, 0, 160, 160);
    if (i.trail) {
      const z = rng(k.length * 9);
      for (let n = 0; n < 22; n++) {
        g.fillStyle = i.trail[n % i.trail.length];
        const [sh, , sp] = TRS[k] || [0];
        trailShape(
          g,
          sh,
          z() * 160,
          z() * 160,
          (sh ? 5 : k == 't_star' ? 2 : 3) + z() * (sp ? 7 : 4),
          sh == 2 || sh == 8 ? (z() - 0.5) * 0.7 : z() * TAU,
        );
      }
    }
  }
  c.getContext('2d').drawImage(thumbC[k], 0, 0);
}
function makeMap() {
  const c = document.createElement('canvas');
  c.width = c.height = M;
  const g = c.getContext('2d'),
    im = g.createImageData(M, M),
    t = new T.Color(),
    a = C('#3fc0c0'),
    b = C('#125c80');
  for (let k = 0; k < M * M; k++) {
    const h = H[k],
      s = clamp(1 + (H[k] - H[Math.min(M * M - 1, k + M + 1)]) * 0.13, 0.65, 1.35);
    if (h < 0) t.copy(a).lerp(b, clamp(-h / 11));
    else t.setRGB(COL[k * 3] * s, COL[k * 3 + 1] * s, COL[k * 3 + 2] * s);
    if (h >= 0 && h < 0.5) t.set('#fff3cf');
    t.convertLinearToSRGB();
    im.data.set([t.r * 255, t.g * 255, t.b * 255, 255], k * 4);
  }
  g.putImageData(im, 0, 0);
  mapImg = c;
}
function icons(g, X, s) {
  const dot = (x, z, c, r, tx) => {
    const [a, b] = X(x, z);
    g.beginPath();
    g.arc(a, b, r, 0, TAU);
    g.fillStyle = c;
    g.fill();
    g.lineWidth = r * 0.35;
    g.strokeStyle = '#fff';
    g.stroke();
    if (tx) {
      g.fillStyle = '#fff';
      g.font = `900 ${r * 1.5}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(tx, a, b + r * 0.08);
    }
  };
  ways.forEach((w, i) => (!w.sky || skyOn()) && dot(w.x, w.z, S.way[i] ? '#ff6f91' : '#8a9aa0', s * 0.8));
  for (const k in npcs) {
    if (NPCS[k].show && !NPCS[k].show()) continue;
    const p = npcs[k].g.position,
      n =
        npcs[k].mk.visible ||
        Object.keys(Qs).some((i) => Qs[i].npc == k && canTake(i)) ||
        Object.keys(Qs).some((i) => who(Qs[i]) == k && ready(i));
    dot(p.x, p.z, n ? '#f0a020' : '#0b4f5c', s, n ? '!' : '');
  }
  dot(G.boardAt.x, G.boardAt.z, '#8a5a3c', s * 0.8);
  if (wt) dot(wt.x, wt.z, '#3f9f4a', s * 1.3);
  if (homeOpen()) for (const [i, h] of HOMES.slice(0, 2).entries()) dot(h.x, h.z, ROOFS[S.homes[i].roof][1], s);
  for (const k in TAS) if (k != 'isle' || seaOpen()) dot(TAS[k].at.x, TAS[k].at.z, '#2aa7d8', s * 0.7);
  for (const id of active())
    live[id]?.objs.forEach((o, i) => {
      if (o && !S.q[id].got.includes(i) && !Qs[id]?.race) dot(o.position.x, o.position.z, '#ffd34d', s * 0.75);
    });
}
const arrow = (g, x, y, a, s) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, -s);
  g.lineTo(s * 0.75, s * 0.8);
  g.lineTo(0, s * 0.35);
  g.lineTo(-s * 0.75, s * 0.8);
  g.closePath();
  g.fillStyle = '#ff4f7b';
  g.strokeStyle = '#fff';
  g.lineWidth = s * 0.28;
  g.stroke();
  g.fill();
  g.restore();
};
function drawMini() {
  const c = $('#mini'),
    g = c.getContext('2d'),
    w = c.width,
    R = 130,
    k = w / (2 * R),
    f = CELL * k;
  g.fillStyle = '#125c80';
  g.fillRect(0, 0, w, w);
  g.imageSmoothingEnabled = true;
  g.drawImage(mapImg, (-HALF - P.pos.x + R) * k, (-HALF - P.pos.z + R) * k, M * f, M * f);
  drawDimMap(g, P.pos.x, P.pos.z, R, w);
  cloudIcons(g, (x, z) => [(x - P.pos.x + R) * k, (z - P.pos.z + R) * k], k);
  icons(g, (x, z) => [(x - P.pos.x + R) * k, (z - P.pos.z + R) * k], 11);
  const v = target();
  if (v) {
    let a = v.p.x - P.pos.x,
      b = v.p.z - P.pos.z,
      l = hyp(a, b);
    if (l > R * 0.86) {
      a *= (R * 0.86) / l;
      b *= (R * 0.86) / l;
      g.beginPath();
      g.arc((a + R) * k, (b + R) * k, 12, 0, TAU);
      g.fillStyle = '#ffe066';
      g.fill();
      g.lineWidth = 5;
      g.strokeStyle = '#0b4f5c';
      g.stroke();
    }
  }
  arrow(g, w / 2, w / 2, Math.PI - P.yaw, 17);
}
// ちずの見える範囲: [名前, 中心x, 中心z, はば]
const VIEWS = [
  ['さくらの島', 0, 0, 580],
  ['にじの島', 700, -595, 265],
  ['みなもの都', CITY.x, CITY.z, 170],
  ['ぜんたい', 85, -150, 870],
  ['雲の王国', CLOUD.x + 5, CLOUD.z - 45, 130],
];
VIEWS.push(
  ['ちていの いせき', DIM.ruin.x, 0, 156],
  ['月', DIM.moon.x, 0, 156],
  ['千年まえの 都', DIM.past.x, 0, 156],
  ['千年まえの さくらの島', DIM.old.x, 0, 580],
  ['ひかりの みやこ', DIM.star.x, 0, 156],
  ['千年まえの 星', DIM.star0.x, 0, 156],
  ['離島', DIM.isle.x, 0, 125],
);
let mapI = null;
const mapV = () =>
  VIEWS[
    mapI == null && isOn()
      ? 11
      : seaOpen()
        ? (mapI ??
          (dimOf(P.pos.x)
            ? { ruin: 5, moon: 6, past: 7, maze: 7, hara: 7, old: 8, star: 9, star0: 10 }[dimOf(P.pos.x)]
            : zone(P.pos) == 3 && skyOn()
              ? 4
              : nearIsle(P.pos.x, P.pos.z, 330)
                ? 1
                : 0))
        : 0
  ];
function drawBig() {
  const c = $('#big');
  if (!c) return;
  const g = c.getContext('2d'),
    [, mx, mz, R] = mapV(),
    k = 400 / R,
    all = R > 600;
  g.fillStyle = '#125c80';
  g.fillRect(0, 0, 800, 800);
  g.drawImage(mapImg, (-HALF - mx + R) * k, (-HALF - mz + R) * k, M * CELL * k, M * CELL * k);
  drawDimMap(g, mx, mz, R, 800);
  const X = (x, z) => [(x - mx + R) * k, (z - mz + R) * k];
  g.font = (all ? '900 21px' : '900 25px') + ' "Zen Maru Gothic",sans-serif';
  g.textAlign = 'center';
  g.lineWidth = 7;
  g.lineJoin = 'round';
  for (const [n, x, z] of [
    ['さくら草原', 130, 335],
    ['みなもの湖', 0, -20],
    ['こもれびの森', -340, -110],
    ['こがね砂丘', 385, -20],
    ['ほたる湿地', -270, 330],
    ['しろがね山', 40, -390],
    ['なぎさ', 400, 330],
    ...(all ? [['にじの島', 700, -835]] : []),
    ['ほむら火山', 760, -670],
    ['こおりの谷', 590, -725],
    ['みどりの入り江', 700, -455],
    ...(st('song') ? [['みなもの都', CITY.x, CITY.z - 60]] : []),
    ...(skyOn()
      ? all
        ? [['雲の王国', CLOUD.x, CLOUD.z + 90]]
        : [
            ['ほしの原', CLOUD.x + 52, CLOUD.z - 84],
            ['にじの森', CLOUD.x - 52, CLOUD.z - 78],
            ['でんせつの庭', CLOUD.x + 64, CLOUD.z - 22],
            ['かざぐるまの丘', CLOUD.x - 72, CLOUD.z - 24],
          ]
      : []),
    ...DIMNAMES,
  ]) {
    if (all && x > 400 && z < -400 && n != 'にじの島') continue;
    const [a, b] = X(x, z);
    g.strokeStyle = '#0b4f5c';
    g.strokeText(n, a, b);
    g.fillStyle = '#fff';
    g.fillText(n, a, b);
  }
  cloudIcons(g, X, k);
  icons(g, X, all ? 9 : 12);
  arrow(g, ...X(P.pos.x, P.pos.z), Math.PI - P.yaw, 20);
}
function stepMark() {
  const m = $('#mark'),
    g = G.playing && !panel && !talk.on ? target() : null;
  if (!g) {
    m.hidden = true;
    return;
  }
  const d = g.p.distanceTo(P.pos);
  _v.copy(g.p);
  _v.y += g.y;
  _v.project(cam);
  const w = VW,
    h = VH,
    off = _v.z > 1;
  let x = (_v.x * (off ? -1 : 1) * 0.5 + 0.5) * w,
    y = off ? h : (-_v.y * 0.5 + 0.5) * h;
  x = clamp(x, 46, w - 46);
  y = clamp(y, 60, h - (x < 230 || x > w - 260 ? hudBox.py : 90));
  if (x < hudBox.lx + 24 && y < hudBox.ly + 52) y = hudBox.ly + 52;
  if (x > hudBox.rx - 24 && y < hudBox.ry + 52) x = hudBox.rx - 24;
  m.hidden = d < (g.next || g.back ? 12 : 4); // なかまの近くでは、頭の上のマークだけにする
  m.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
  m.lastChild.textContent = Math.round(d) + 'm';
}

// ---- 入力 ----
const pt = {}; // 画面にさわっている指やマウス
let stick = null, // 移動スティックにしている指
  pinch = 0;
function dropStick() {
  stick = null;
  In.x = In.y = 0;
  $('#stick i').style.transform = '';
  $('#stick').removeAttribute('style');
}
function resetInput() {
  for (const k in K) K[k] = 0;
  for (const k in pt) delete pt[k];
  In.held = In.dive = false;
  pinch = 0;
  dropStick();
  dropStick2();
  P2.In.held = P2.In.dive = false;
}
function bindInput() {
  bindKeys();
  bindCanvas();
  teBind();
  bindBal();
  bindAsobi();
  bindAq();
  bindButtons();
  new ResizeObserver(() => (resized = true)).observe(canvas);
  document.addEventListener('gesturestart', (e) => e.preventDefault()); // Safariのページ拡大を止める
  // ほかのアプリに切りかえたら、保存して音も止める
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save(1);
      resetInput();
      Snd.pause();
    } else Snd.wake();
  });
  addEventListener('pagehide', () => save(1));
  // iPadは、画面にさわったときにしか音を出しはじめられない
  for (const t of ['pointerup', 'touchend', 'keydown']) addEventListener(t, () => Snd.wake(), { capture: true, passive: true });
  // メモリ不足などで3D表示が止められたとき
  canvas.addEventListener('webglcontextlost', () => {
    save();
    setTimeout(() => {
      if (!ren.getContext().isContextLost()) return;
      const text = 'ここまでの進みぐあいは保存されています。何度も止まるときは、せっていの「かるい」をためしてください。';
      popup({ title: 'ひとやすみ', text, btn: 'つづける', done: () => location.reload() });
    }, 3000);
  });
}
function bindKeys() {
  addEventListener('keydown', (e) => {
    if (e.isComposing || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (!G.playing) return;
    const c = e.code;
    if (te && $('#get').hidden) return e.preventDefault(), K[c] || teKey(c), void (K[c] = 1);
    if (touch && /^(Key[WASD]|Arrow)/.test(c)) setTouch(false);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(c) && !(panel && c == 'Tab'))
      e.preventDefault();
    if (!K[c]) {
      if (!$('#get').hidden) {
        if (c == 'Space' || c == 'Enter' || c == 'KeyE') {
          e.preventDefault();
          $('#get .btn').click();
        }
        return;
      }
      if (talk.on) {
        if (['KeyE', 'Space', 'Enter'].includes(c)) {
          e.preventDefault();
          talk.next?.();
        }
        K[c] = 1;
        return;
      }
      if (P.fish) {
        if (c == 'Space' || c == 'KeyE' || (c == 'Enter' && P.fish.st == 'land')) e.preventDefault(), fishPress();
        else if (c == 'Escape' && P.fish.st != 'land') endFish();
        K[c] = 1;
        return;
      }
      if (shoot) {
        if (c == 'Space' || c == 'Enter') e.preventDefault(), snap();
        if (c == 'Escape' || c == 'KeyP') closePhoto();
        return;
      }
      if (ag || Yume.on) return void (K[c] = 1);
      if (tidy && !placing && ['Escape', 'Delete', 'Backspace', 'KeyX', 'KeyZ', 'KeyC', 'KeyR'].includes(c)) {
        e.preventDefault();
        ({ Escape: endTidy, Delete: putAway, Backspace: putAway, KeyX: putAway, KeyZ: undoTidy, KeyC: tintFurn, KeyR: moveFurn })[
          c
        ]();
        return;
      }
      if (placing) {
        if (c == 'KeyR') turnPlace();
        else if (c == 'KeyC') nextTint();
        else if (c == 'KeyV') okView();
        else if (c == 'KeyG') okSnapT();
        else if (c == 'KeyE' || c == 'Enter') endPlace(1);
        else if (c == 'Escape') endPlace(0);
        else K[c] = 1;
        return;
      }
      if (P2.on && p2key(c)) {
        K[c] = 1;
        return;
      }
      if (c == 'KeyP') return openPhoto();
      if (c == 'KeyR') return mountKey();
      if (c == 'KeyV' && P.mt) return awGo();
      if (c == 'KeyT' && (onUro() || G.fly7)) return toggleHold(), void (K[c] = 1);
      if (e.repeat && /^Digit/.test(c)) return; // おしっぱなしで 出つづけないように
      if (P.mt?.d.oro && !panel && /^Digit[1-9]$/.test(c)) return c == 'Digit9' ? oroAll() : oroFire(+c[5] - 1);
      if (denKey() && !panel && /^Digit[1-5]$/.test(c)) return denBtn(+c[5] - 1);
      if (c == 'Space') In.jump = 0.14;
      if (c == 'KeyE' && near && !panel) useNear();
      if (c == 'KeyL' && !panel && $('#lub') && !$('#lub').hidden) $('#lub').click();
      if (c == 'KeyF') light();
      if (c == 'KeyG') P.dance = P.dance > 0 ? 0 : 6;
      const t = { KeyB: 'wear', KeyM: 'map', KeyQ: 'task', KeyN: 'book', KeyI: 'bag' }[c];
      if (t) panel == t ? closePanel() : openPanel(t);
      if (c == 'Escape') panel ? closePanel() : openPanel('set');
    }
    K[c] = 1;
  });
  addEventListener('keyup', (e) => {
    K[e.code] = 0;
  });
  addEventListener('blur', resetInput);
}
// 3Dの画面: 左がわは移動スティック、それ以外はカメラ
function bindCanvas() {
  const pad = $('#stick'),
    knob = $('#stick i');
  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus({ preventScroll: true });
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
    const x = e.clientX,
      y = e.clientY,
      finger = e.pointerType != 'mouse';
    pt[e.pointerId] = { x, y, x0: x, y0: y, t: performance.now() };
    if (finger) setTouch(true);
    if ((placing || tidy) && Object.keys(pt).length == 1 && grabFurn(x, y)) {
      pt[e.pointerId].furn = 1;
      return;
    }
    if (P2.on && finger && !stick2 && !placing && !panel && !shoot && x > VW * 0.5 && x < VW * 0.78 && y > VH * 0.45) {
      const e2 = $('#stick2'),
        r = e2.offsetWidth / 2;
      stick2 = { id: e.pointerId, x, y, r };
      Object.assign(e2.style, { left: x - r + 'px', top: y - r + 'px', bottom: 'auto' });
    }
    if (
      finger &&
      !stick &&
      !placing &&
      !panel &&
      !shoot &&
      !P.fish &&
      x < VW * (P2.on ? 0.3 : 0.45) &&
      y > VH * (P2.on ? 0.45 : 0.35)
    ) {
      const r = pad.offsetWidth / 2;
      stick = { id: e.pointerId, x, y, r };
      Object.assign(pad.style, { left: x - r + 'px', top: y - r + 'px', bottom: 'auto' });
    }
    pinch = 0;
  });
  canvas.addEventListener('pointermove', (e) => {
    const q = pt[e.pointerId];
    if (!q) return;
    const dx = e.clientX - q.x,
      dy = e.clientY - q.y;
    q.x = e.clientX;
    q.y = e.clientY;
    if (q.furn) return void dragFurn(q.x, q.y);
    const two = stick2?.id == e.pointerId,
      sk = two ? stick2 : stick;
    if (sk?.id == e.pointerId) {
      let a = (q.x - sk.x) / (sk.r * 0.72),
        b = (q.y - sk.y) / (sk.r * 0.72);
      const l = hyp(a, b);
      if (l > 1) {
        a /= l;
        b /= l;
      }
      const I = two ? P2.In : In;
      I.x = l < 0.15 ? 0 : a;
      I.y = l < 0.15 ? 0 : -b;
      (two ? $('#stick2 i') : knob).style.transform = `translate(${a * sk.r * 0.62}px,${b * sk.r * 0.62}px)`;
      return;
    }
    const fr = Object.keys(pt).filter((k) => k != stick?.id && k != stick2?.id);
    if (fr.length > 1) {
      const [a, b] = fr.map((k) => pt[k]),
        d = hyp(a.x - b.x, a.y - b.y);
      if (pinch) Cam.dist = clamp((Cam.dist * pinch) / d, shoot ? 2 : 3.5, P.room ? 32 : 16);
      pinch = d;
      return;
    }
    if (!G.playing) return;
    Cam.zoom = 0;
    Cam.idle = 0;
    Cam.yaw -= dx * 0.0052 * S.set.sens;
    Cam.pitch = clamp(Cam.pitch + dy * 0.004 * S.set.sens, -0.55, 1.3);
  });
  const up = (e) => {
    const q = pt[e.pointerId];
    delete pt[e.pointerId];
    pinch = 0;
    if (q?.furn) return void dropFurn();
    if (stick?.id == e.pointerId) dropStick();
    if (stick2?.id == e.pointerId) dropStick2();
    if (q && e.type == 'pointerup' && performance.now() - q.t < 350 && hyp(q.x - q.x0, q.y - q.y0) < 12) tap(q.x, q.y);
  };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      Cam.dist = clamp(Cam.dist * (1 + Math.sign(e.deltaY) * 0.1), shoot ? 2 : 3.5, P.room ? 32 : 16);
    },
    { passive: false },
  );
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
// 画面をかるくたたいたとき: 会話中なら先へすすみ、うぱにさわったらおどる
function tap(x, y) {
  if (!G.playing || panel || shoot || P.fish) return;
  if (placing) return tapPlace(x, y);
  if (tidy) return tapTidy(x, y);
  if (talk.on) {
    if (!talk.choice) talk.next?.();
    return;
  }
  if (aw && awTap(x, y)) return;
  if (npBubs.length && npTap(x, y)) return;
  _v.set(P.pos.x, P.pos.y + 0.85, P.pos.z).project(cam);
  if (hyp((_v.x * 0.5 + 0.5) * VW - x, (-_v.y * 0.5 + 0.5) * VH - y) > Math.max(56, VH * 0.11)) return;
  P.dance = P.dance > 0 ? 0 : 5;
  hero.sqv = 3;
  Snd.play('dbl');
}
function bindButtons() {
  // 押しているあいだだけ効くボタン。指がボタンの外へずれても、はなすまでは押したままにする
  const hold = (q, on, off) => {
    const e = $(q);
    let id = null;
    e.addEventListener('pointerdown', (v) => {
      v.preventDefault();
      id = v.pointerId;
      e.classList.add('press');
      on();
    });
    const end = (v) => {
      if (v.pointerId !== id) return;
      id = null;
      e.classList.remove('press');
      off();
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
  };
  hold(
    '#bj',
    () => {
      In.jump = 0.14;
      In.held = true;
    },
    () => (In.held = false),
  );
  hold(
    '#bc',
    () => (In.dive = true),
    () => (In.dive = false),
  );
  bindDuo(hold);
  bindNames();
  for (const e of document.querySelectorAll('[data-nud]')) {
    const [x, y] = e.dataset.nud.split(',').map(Number);
    hold(
      '#' + e.id,
      () => placing && (okTap(x, y), (placing.nud = { x, y, t: 0 })),
      () => placing && (placing.nud = null),
    );
  }
  $('#mtb').onclick = mountKey;
  $('#sgr').onclick = sgRoll;
  $('#sgq').onclick = () => sg?.st == 'idle' && sgEnd(1);
  $('#bd').onclick = () => {
    In.dash = !In.dash;
    $('#bd').classList.toggle('on', In.dash);
    $('#d1d').classList.toggle('on', In.dash);
  };
  $('#bl').onclick = () => light();
  $('#bt').onclick = $('#skt').onclick = () => ($('#skt').blur(), toggleHold());
  $('#skc').onclick = () => (mountSkill(true), $('#skc').blur());
  hold(
    '#fishb',
    () => {
      P.pull = true;
      fishPress();
    },
    () => (P.pull = false),
  );
  $('#fishx').onclick = endFish;
  $('#fcok').onclick = closeCard;
  $('#tintb').onclick = nextTint;
  $('#tput').onclick = putAway;
  $('#tmove').onclick = moveFurn;
  $('#tcol').onclick = tintFurn;
  $('#tundo').onclick = undoTidy;
  $('#tend').onclick = endTidy;
  $('#put').onclick = () => endPlace(1);
  $('#turn').onclick = turnPlace;
  $('#oksnap').onclick = okSnapT;
  $('#oktop').onclick = okView;
  $('#nput').onclick = () => endPlace(0);
  $('#snap').onclick = snap;
  $('#px').onclick = closePhoto;
  $('#photob').onclick = openPhoto;
  $('#prompt').onclick = () => useNear();
  $('#track').onclick = () => openPanel(gd ? 'guide' : 'task');
  for (const b of document.querySelectorAll('[data-tab]')) b.onclick = () => openPanel(b.dataset.tab);
  $('#x').onclick = closePanel;
  // Safariは、ほかの指が画面にさわっているとclickを出さない。スティックで走りながらでもボタンを押せるように、
  // 指をはなした場所で自分でclickを出す（パネルの中は、スクロールと区別するためSafariにまかせる）
  const down = {};
  for (const q of ['#hud', '#talk', '#get', '#place2', '#fish', '#tidy']) {
    const area = $(q);
    area.addEventListener('pointerdown', (e) => {
      if (e.pointerType != 'mouse') down[e.pointerId] = { b: e.target.closest('button,#talk'), x: e.clientX, y: e.clientY };
    });
    area.addEventListener('pointerup', (e) => {
      const d = down[e.pointerId];
      delete down[e.pointerId];
      if (d?.b?.isConnected && hyp(e.clientX - d.x, e.clientY - d.y) < 30) d.b.click();
    });
    area.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  for (const q of ['#view', '#hud', '#talk', '#get', '#place2', '#fish', '#tidy'])
    $(q).addEventListener('touchstart', (e) => e.cancelable && e.preventDefault(), { passive: false });
}
function light() {
  if (!S.abil.light) return;
  P.light = !P.light;
  Snd.play('ui');
  $('#bl').classList.toggle('on', P.light);
}

// ---- ループ ----
const perf = {},
  ORDER = ['high', 'mid', 'low'],
  perfNew = () => Object.assign(perf, { n: 0, t: 0, skip: 1.5, from: null, fps: 0, cap: false, up: null, ok: 0, wait: 30 });
perfNew();
// おまかせ: 4秒ごとの速さを見て、画質を下げたり 上げたりする。
// ・重いとき: 1段下げる。省電力モードのiPadのように 30コマで頭打ちの端末では、下げても速くならないので もとにもどす
// ・軽いとき: しばらく安定していたら、回数の上限を 60 にして よゆうを たしかめ（probe）、1段上げて ためす（try）。
//   だめなら もどして、つぎに ためすまでの時間を のばす
function judge(raw, goal) {
  if (perf.skip > 0) return void (perf.skip -= raw);
  perf.n++;
  perf.t += raw;
  if (perf.t < 4) return;
  const fps = perf.n / perf.t,
    { from, up } = perf,
    at = ORDER.indexOf(qName),
    lower = ORDER[at + 1],
    upper = ORDER[at - 1],
    change = (n) => {
      setQuality(n);
      perf.skip = 1.5;
    },
    later = () => ((perf.wait = Math.min(480, perf.wait * 2)), (perf.ok = 0));
  perf.n = perf.t = 0;
  perf.from = perf.up = null;
  if (from) {
    if (fps < perf.fps * 1.15 && perf.fps > 26) (perf.cap = true), change(from);
    else if (lower && fps < 26) (perf.from = qName), (perf.fps = fps), change(lower);
    perf.ok = 0;
  } else if (up == 'probe') {
    if (fps > 55) (perf.up = 'try'), change(upper);
    else later();
  } else if (up == 'try' && fps < goal * 0.85) later(), change(lower);
  else if (up == 'try') (perf.wait = 30), (perf.ok = 0);
  else if (lower && (fps < 26 || (fps < goal * 0.65 && !perf.cap))) {
    perf.from = qName;
    perf.fps = fps;
    perf.ok = 0;
    change(lower);
  } else if (upper) {
    perf.ok = fps > goal * 0.95 ? perf.ok + 4 : 0;
    if (perf.ok >= perf.wait) (perf.up = 'probe'), (perf.skip = 0.5);
  }
}
let last = 0,
  tick = 0,
  sv = 0;
// 「しらべる」を おす。すばやく 2回おしても、おなじことが 2回おきないように
function useNear() {
  const n = near;
  near = null;
  n?.f();
}
function step(dt, draw = true) {
  if (ag) return stepAsobi(dt); // ミニゲームのあいだ、世界は止めておく
  if (Yume.on) return stepYume(dt, draw);
  const fz = frozen();
  G.dt = dt;
  if (!fz) U.time.value += dt;
  U.rt.value = (U.rt.value || U.time.value) + dt;
  const t = U.rt.value, // うぱたちの時計。時をとめても すすむ
    w = U.time.value, // 世界の時計
    dw = fz ? 0 : dt;
  tick++;
  stepPlayer(dt, t);
  stepCam(dt);
  stepLight(dt);
  stepMore(dt, t);
  stepNpcs(dw, w);
  if (G.playing) stepQuests(dt, t);
  stepLife(w, fz);
  stepFx(dt);
  stepAmb(dt, ambKind());
  if (tick % 10 == 1) cullSectors(cam.position, ql.far);
  if (tick % 30 == 2) showPearls();
  talk.cool = Math.max(0, (talk.cool || 0) - dt);
  if (tick % 6 == 0 && G.playing) {
    near = !talk.on && !panel && !talk.cool && !P.fish && !P.ride && !shoot && !placing && !tidy ? findNear() : null;
    const p = $('#prompt');
    p.hidden = !near;
    if (near) p.lastChild.textContent = near.t;
    if (!panel) drawMini();
    $('#place').textContent =
      (frozen() ? '⏸ ' : '') +
      (P.room ? (inTT() ? 'オジジの おうち' : RMS[here()][0]) : isOn() && ISP ? ISP.n : BIOME_NAME[P.biome]);
    $('#heat').style.opacity = P.hot ? 1 : 0;
    {
      const k = skillName();
      $('#bc').hidden = !canDive() && !k;
      $('#bc').textContent = k || 'もぐる';
      $('#bc').classList.toggle('sk', k.length > 5);
      $('#bt').hidden = !G.fly7 && (!onUro() || !canEra()); // ほかの場所では、もぐるボタンが「時をとめる」になる
      // マウスとキーボードのときの、なかまの とくぎ
      $('#skc').hidden = !k || (onUro() && !canEra());
      $('#skc').lastChild.textContent = k.replace('\n', '');
      $('#skt').hidden = !onUro() && !G.fly7;
      if ($('#bt').innerText != holdName()) $('#bt').innerText = holdName();
      $('#skt').lastChild.textContent = holdName().replace('\n', '');
    }
    $('#frost').style.opacity = P.cold ? 1 : 0;
    document.body.classList.toggle('held', !!frozen());
    const r = $('#timer');
    r.hidden = !race && !ta && !G.mini?.txt;
    if (race) r.textContent = Math.ceil(race.t);
    else if (G.mini) r.textContent = G.mini.txt;
    else if (ta) r.textContent = ta.t.toFixed(1);
    if (Snd.sea)
      Snd.sea.gain.setTargetAtTime(
        P.biome == 'sea' || P.biome == 'beach' ? 0.22 : P.biome == 'lake' ? 0.1 : 0.03,
        Snd.x.currentTime,
        0.8,
      );
    if (tick % 60 == 0) hud();
  }
  if (panel) stepThumb(), gcStep(dt);
  stepMark();
  if ((sv += dt) > 5) {
    sv = 0;
    save();
  }
  if (draw) {
    renderWorld();
  }
}
let nextT = 0,
  drawN = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (G.manual) return;
  if (resized) {
    resized = false;
    if (canvas.clientWidth != VW || canvas.clientHeight != VH) resize(), (drawN = 0);
  }
  if (now < nextT - 4) return; // つぎの コマまで 休む
  const w = pace(now),
    raw = (now - last) / 1000;
  nextT = Math.max(nextT + 1000 / w.f, now);
  last = now;
  step(clamp(raw, 0.001, 0.05), drawN <= 0);
  drawN = drawN <= 0 ? w.d - 1 : Math.min(drawN - 1, w.d - 1);
  if (S.set.q == 'auto' && w.ok && raw < 0.5) judge(raw, w.f);
}
G.applySave = () => {
  for (const id in live) {
    for (const o of live[id].objs) if (o) scene.remove(o);
    delete live[id];
  }
  race = null;
  P.light = false;
  for (const id in Qs) if (st(id) == 1 || ((Qs[id].act || Qs[id].boss) && st(id) == 2)) spawnQuest(id);
  if (S.board && S.q.board) spawnQuest('board');
  wearAll();
  if (!G.playing) {
    const [x, z] = landNear(30, 112, 1.6);
    P.pos.set(x, height(x, z), z);
    P.yaw = 0.12;
    P.vel.set(0, 0, 0);
  } else if (S.pos) P.pos.set(...S.pos), (P.pos.y += 0.3);
  else {
    P.pos.set(103, 0, 243);
    P.pos.y = height(103, 243);
    P.yaw = Math.PI * 1.1;
  }
  Cam.yaw = P.yaw + Math.PI;
  Snd.set(S.set.vol);
  Snd.setBgm(S.set.bgm);
  applyMore();
  hud();
};
async function boot() {
  const pr = async (p, t) => {
    $('#bar i').style.width = p + '%';
    if (t) $('#lmsg').textContent = t;
    await new Promise((r) => setTimeout(r, 20));
  };
  try {
    ren = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    if (!ren.capabilities.isWebGL2) throw 0;
  } catch (e) {
    $('#lmsg').textContent =
      'このブラウザでは3D表示（WebGL2）が使えません。別のブラウザか、ハードウェアアクセラレーションを有効にしてお試しください。';
    return;
  }
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = T.PCFSoftShadowMap;
  ren.toneMapping = T.NoToneMapping;
  scene = new T.Scene();
  scene.fog = new T.FogExp2('#cfeaf5', 0.002);
  cam = new T.PerspectiveCamera(52, 1, 0.15, 1700);
  sun = new T.DirectionalLight('#fff', 3);
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -42;
  sc.right = sc.top = 42;
  sc.near = 10;
  sc.far = 260;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.06;
  hemi = new T.HemisphereLight('#fff', '#888', 1.6);
  scene.add(sun, sun.target, hemi);
  post = new Post(ren);
  await pr(15, '山と湖をほっています…');
  makeTerrain(scene);
  await pr(40, 'さくらを植えています…');
  makeMats();
  for (const k in NPCS) {
    const n = NPCS[k],
      [x, z] = n.u ? n.at : n.ferry ? landNear(...n.at, 1.1, 3.5) : landNear(...n.at);
    n.pos = [x, z];
    KEEP.push({ x, z, r: 6 });
  }
  for (const w of WAYS) KEEP.push({ x: w[1], z: w[2], r: 6 });
  KEEP.push({ x: 402, z: 262, r: 9 }, { x: BRIDGE.x, z: BRIDGE.z, r: 20 });
  PG = propGeos();
  plant(scene);
  await pr(65, 'お店をひらいています…');
  sky = makeSky(scene);
  water = makeWater(scene);
  grass = makeGrass(scene, 26000, 38);
  buildPlaces();
  buildChests();
  buildSky();
  buildReef();
  buildPearls();
  buildParticles();
  buildLife();
  await pr(80, 'なかまを起こしています…');
  try {
    await Promise.race([document.fonts.load('78px "Mochiy Pop One"', '!？'), new Promise((r) => setTimeout(r, 1200))]);
  } catch (e) {}
  MK.n = markTex('!', '#ff6f91');
  MK.q = markTex('？', '#f0a020');
  MK.z = markTex('Z', '#8a78d8');
  buildRes();
  for (const k in NPCS) {
    const n = NPCS[k],
      g = n.make ? n.make() : critter(n.look),
      [x, z] = n.pos;
    g.position.set(x, n.y ?? height(x, z), z);
    const yaw = k == 'tanu' ? -2.3 : n.show ? 0 : Math.atan2(103 - x, 243 - z);
    g.rotation.y = yaw;
    const mk = new T.Sprite(MK.n);
    mk.scale.setScalar(0.85);
    scene.add(g, mk);
    if (n.y) addCollider(x, z, 0.5, n.y + 2, n.y - 1);
    else addCollider(x, z, 0.5);
    npcs[k] = { g, mk, yaw, o: x };
  }
  hero = new Axolotl();
  scene.add(hero.g);
  bubble = new T.Mesh(
    sph(1, 32, 24),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { t: U.time },
      vertexShader:
        'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'varying vec3 n,v;uniform float t;void main(){float f=1.-max(dot(normalize(n),normalize(v)),0.);vec3 c=.75+.35*cos(6.28*(f*1.3+t*.12+vec3(0.,.33,.67)));float s=smoothstep(.93,.97,dot(normalize(n),normalize(vec3(-.45,.6,.65))));gl_FragColor=vec4(c+s,pow(f,2.4)*.75+.07+s*.7);}',
    }),
  );
  bubble.renderOrder = 6;
  bubble.visible = false;
  scene.add(bubble);
  board = new T.Mesh(
    merge([
      part(sph(0.75, 24, 12), { c: '#ff8fb5', t: '#fff0f5', s: [0.72, 0.1, 1.75] }),
      part(sph(0.5, 18, 8), { c: '#ffe066', p: [0, 0.05, 0], s: [0.3, 0.08, 2.2] }),
    ]),
    propMat,
  );
  board.visible = false;
  hero.g.add(board);
  buildMore();
  lamp = new T.PointLight('#ffd0dc', 0, 24, 1.4);
  scene.add(lamp);
  makeMap();
  bindInput();
  G.applySave();
  autoQ();
  stepCam(0, 1);
  cullSectors(P.pos, ql.far);
  await pr(100, '');
  step(0.016);
  $('#bar').hidden = $('#lmsg').hidden = true;
  const b = $('#start');
  b.hidden = false;
  $('#tip').hidden = !IOS || APP || !!window.claude || self !== top;
  setInterval(() => {
    if (!G.playing && S.t) b.textContent = 'つづきから あそぶ';
  }, 300);
  Object.assign(G, {
    ren,
    S: () => S,
    P,
    Cam,
    K,
    In,
    step,
    warp,
    talkTo,
    start,
    npcs,
    live,
    chests,
    openPanel,
    closePanel,
    talk,
    setQuality,
    reward,
    U,
    ways,
    near: () => near,
  });
  b.onclick = () => {
    if (G.playing) return;
    G.playing = true;
    dropStick();
    G.applySave();
    stepCam(0, 1);
    cullSectors(P.pos, ql.far);
    Snd.vol = S.set.vol;
    Snd.bg = S.set.bgm;
    Snd.init();
    Snd.x?.resume();
    $('#title').style.cssText = 'opacity:0;pointer-events:none';
    setTimeout(() => ($('#title').hidden = true), 600);
    $('#hud').hidden = false;
    resized = true;
    Cam.yaw = P.yaw + Math.PI;
    Cam.pitch = 0.26;
    canvas.focus({ preventScroll: true });
    bookGift();
    champ();
    hud();
    if (!Object.keys(S.q).length) {
      const how = touch ? '左がわにさわると移動、右がわをなぞるとカメラ' : 'WASDで移動、ドラッグでカメラ、Spaceでジャンプ';
      setTimeout(() => toast(how), 700);
      setTimeout(() => toast('「！」マークの うさぎのモモに話しかけてみよう'), 2600);
    }
    save();
  };
  Album.open();
  Cloud.init();
  last = performance.now();
  requestAnimationFrame(frame);
  G.ready = true;
  hotData.then((d) => {
    if (G.playing || !valid(d?.S) || d.S.t < S.t) return;
    adopt(d.S);
    if (d.playing ?? Date.now() - d.S.t < 20000) b.onclick();
  });
}
boot().catch((e) => {
  $('#lmsg').textContent = '起動できませんでした（' + e.message + '）。ページを読みこみなおしてみてください。';
  throw e;
});
