// ミニゲーム: ふたりで あそぶもの（大物つり・気球の星あつめ・りょうり分担）と、おまつりの屋台
'use strict';
let ag = null; // いま遊んでいるもの
const agp = {}; // さわっている指 { x, y, x0, t }
let agk = [0, 0]; // 前のコマで 押していたか
const AF = (n) => `900 ${n}px "Zen Maru Gothic",sans-serif`;
const sprC = {};
// 3Dの絵を、2Dの画面で使う。t は data 属性の名前
function spr(t, k) {
  const id = t + k;
  if (sprC[id]) return sprC[id];
  const q = document.createElement('canvas');
  q.width = q.height = 160;
  q.dataset[t] = k;
  if (!thumbs) openThumbs();
  moreThumb(q);
  return (sprC[id] = q);
}
const pic = (g, s, x, y, w, r = 0, fx = 1) => {
  g.save();
  g.translate(x, y);
  g.rotate(r);
  g.scale(fx, 1);
  g.drawImage(s, -w / 2, -w / 2, w, w);
  g.restore();
};
const txt = (g, t, x, y, n, c = '#fff', o = '#0b4f5c', al = 'center') => {
  g.font = AF(n);
  g.textAlign = al;
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  if (o) {
    g.lineWidth = n * 0.28;
    g.strokeStyle = o;
    g.strokeText(t, x, y);
  }
  g.fillStyle = c;
  g.fillText(t, x, y);
};
const ell = (g, x, y, a, b, c, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const rbox = (g, x, y, w, h, r, c) => {
  g.fillStyle = c;
  g.beginPath();
  if (g.roundRect) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h); // 古いSafari
  g.fill();
};
// うぱの顔。m: 0ふつう 1にっこり 2びっくり
const UC = [
  ['#ffc2d2', '#ff5f8a', '#ffe3ea'],
  ['#a8ecd4', '#2fb898', '#e0fbf2'],
];
function upa2(g, x, y, s, i = 0, m = 0, t = 0) {
  const [c, gl, b] = UC[i];
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  for (const q of [-1, 1])
    for (let k = 0; k < 3; k++) {
      g.save();
      g.translate(q * 0.8, -0.28 + k * 0.26);
      g.rotate(q * (-0.55 + k * 0.42) + Math.sin(t * 4 + k) * 0.08 * q);
      ell(g, q * 0.27, 0, 0.36, 0.1, gl);
      for (let j = 0; j < 3; j++) ell(g, q * (0.14 + j * 0.15), -0.09, 0.05, 0.12, gl, q * 0.4);
      g.restore();
    }
  ell(g, 0, 0.82, 0.48, 0.42, c);
  ell(g, 0, 0.9, 0.3, 0.3, b);
  ell(g, 0, 0, 0.92, 0.68, c);
  ell(g, 0, -0.36, 0.5, 0.16, '#ffffff33');
  for (const q of [-1, 1]) {
    if (m == 1) {
      g.strokeStyle = '#2a2030';
      g.lineWidth = 0.075;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(q * 0.44, 0.03, 0.13, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
    } else {
      ell(g, q * 0.44, 0, m == 2 ? 0.15 : 0.12, m == 2 ? 0.17 : 0.14, '#2a2030');
      ell(g, q * 0.44 - 0.04, -0.05, 0.045, 0.045, '#fff');
    }
    ell(g, q * 0.62, 0.2, 0.13, 0.08, '#ff7f9e88');
  }
  g.strokeStyle = '#8a3a52';
  g.lineWidth = 0.055;
  g.beginPath();
  if (m == 2) g.ellipse(0, 0.27, 0.1, 0.12, 0, 0, TAU);
  else g.arc(0, 0.12, 0.17, 0.35, Math.PI - 0.35);
  g.stroke();
  g.restore();
}
const sky2 = (g, W, H, a, b, y = H) => {
  const q = g.createLinearGradient(0, 0, 0, y);
  q.addColorStop(0, a);
  q.addColorStop(1, b);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
};
const cloud2 = (g, x, y, s, c = '#ffffffcc') => {
  for (const [a, b, r] of [
    [-0.9, 0.1, 0.5],
    [-0.3, -0.2, 0.7],
    [0.45, -0.05, 0.6],
    [1, 0.15, 0.4],
  ])
    ell(g, x + a * s, y + b * s, r * s, r * s * 0.72, c);
};
const hills = (g, W, H, y, c, k, o) => {
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, y + Math.sin(x / k + o) * k * 0.14 + Math.sin(x / (k * 0.43) + o) * k * 0.05);
  g.lineTo(W, H);
  g.fill();
};
// 点がふえたときの きらきら
const pop2 = (a, x, y, t, c = '#ffe27a') => {
  a.fx.push({ x, y, t: 0, m: t, c });
};
const drawPop = (a, g, dt) => {
  a.fx = a.fx.filter((f) => (f.t += dt) < 0.9);
  for (const f of a.fx) {
    g.globalAlpha = clamp(1.8 - f.t * 2);
    for (let i = 0; i < 7; i++)
      ell(g, f.x + Math.cos(i * 0.9) * f.t * 70, f.y + Math.sin(i * 0.9) * f.t * 70, 5 * (1 - f.t), 5 * (1 - f.t), f.c);
    txt(g, f.m, f.x, f.y - 24 - f.t * 40, 26, f.c);
    g.globalAlpha = 1;
  }
};

// ---- あそび ---- [名前, せつめい, 秒, ふたり用か, はじめ, うごき, 絵]
const fishOf = (i) => {
  const L = Object.keys(FISH).filter((k) => !LUFISH[k] && FISH[k][5] >= Math.min(4, 1 + (i >> 1)));
  return L[(Math.random() * L.length) | 0];
};
const ASOBI = {
  // 魚が引く方と 反対の人が ひっぱる。両方なら二人で、とびはねたら 手をはなす
  tsuri: {
    n: 'ちからを合わせて 大物つり',
    how: ['「ひいて！」と光った人だけ ボタンを長おし。', '「はなして！」は、二人とも 手をはなそう。'],
    lim: 75,
    two: 1,
    init(a) {
      a.n = 0;
      this.next(a);
    },
    next(a) {
      a.k = fishOf(a.n);
      a.cm = Math.round(FISH[a.k][6][1] * (1.2 + Math.random() * 1.2 + a.n * 0.25));
      a.d = 1;
      a.sig = 3;
      a.st = 0;
      a.grace = 1.2;
      a.up = 0;
    },
    step(a, dt) {
      if (a.up > 0) {
        if ((a.up -= dt) <= 0) this.next(a);
        return;
      }
      if ((a.st -= dt) <= 0) {
        let s;
        do s = [1, 2, 3, 3, 0][(Math.random() * 5) | 0];
        while (s == a.sig);
        a.sig = s;
        a.st = (s ? 2.4 : 1.5) * Math.max(0.62, 1 - a.n * 0.07);
        a.grace = 0.6;
      }
      a.grace -= dt;
      const ok = (a.h[0] ? 1 : 0) + (a.h[1] ? 2 : 0) == a.sig;
      a.good = ok;
      if (ok && a.sig) a.d -= dt * (0.17 - Math.min(0.07, a.n * 0.012));
      else if (!ok && a.grace < 0) a.d = Math.min(1.05, a.d + dt * 0.11);
      if (a.d <= 0) {
        a.n++;
        a.sc[0] += Math.round(10 + a.cm / 12);
        a.up = 1.9;
        Snd.play('win');
        pop2(a, a.W / 2, a.H * 0.4, `${FISH[a.k][0]} ${a.cm}cm！`);
      }
    },
    draw(a, g, W, H, t) {
      sky2(g, W, H, '#8fd8ff', '#e8f8ff', H * 0.45);
      cloud2(g, W * 0.2 + ((t * 8) % W), H * 0.12, 46);
      cloud2(g, W * 0.75, H * 0.2, 36);
      hills(g, W, H, H * 0.4, '#2f9fc8', 170, t * 0.6);
      hills(g, W, H, H * 0.47, '#1f7fae', 130, -t * 0.8);
      const u = Math.min(W, H),
        by = H * 0.38 + Math.sin(t * 1.6) * 6;
      // ふね
      g.fillStyle = '#b8744a';
      g.beginPath();
      g.moveTo(W / 2 - u * 0.36, by);
      g.quadraticCurveTo(W / 2, by + u * 0.26, W / 2 + u * 0.36, by);
      g.fill();
      rbox(g, W / 2 - u * 0.38, by - 9, u * 0.76, 18, 9, '#e0a070');
      const m = a.up > 0 ? 1 : a.sig == 0 ? 2 : 0;
      for (const i of [0, 1])
        upa2(g, W / 2 + (i ? 1 : -1) * u * 0.22 + (a.h[i] ? (i ? 7 : -7) : 0), by - u * 0.14, u * 0.09, i, m, t);
      const fx = W / 2 + (a.up > 0 ? 0 : a.sig == 1 ? W * 0.13 : a.sig == 2 ? -W * 0.13 : Math.sin(t * 9) * 6),
        fy = a.up > 0 ? by - u * 0.3 - Math.sin((1.9 - a.up) * 1.6) * u * 0.1 : lerp(by + u * 0.22, H * 0.86, clamp(a.d));
      a.fx_ = lerp(a.fx_ ?? fx, fx, 0.12);
      a.fy_ = lerp(a.fy_ ?? fy, fy, 0.12);
      g.strokeStyle = '#fff';
      g.lineWidth = 3;
      for (const q of [-1, 1]) {
        g.beginPath();
        g.moveTo(W / 2 + q * u * 0.16, by - u * 0.1);
        g.lineTo(a.fx_, a.fy_);
        g.stroke();
      }
      g.globalAlpha = a.up > 0 ? 1 : 0.55 + (1 - clamp(a.d)) * 0.4;
      pic(g, spr('x', a.k), a.fx_, a.fy_, u * (0.36 + a.n * 0.03), a.sig == 0 ? Math.sin(t * 14) * 0.5 : 0, a.sig == 2 ? 1 : -1);
      g.globalAlpha = 1;
      if (a.up <= 0) {
        rbox(g, W / 2 - u * 0.2, H * 0.93, u * 0.4, 16, 8, '#0b4f5c88');
        rbox(g, W / 2 - u * 0.2, H * 0.93, u * 0.4 * clamp(1 - a.d), 16, 8, '#ffe27a');
      }
      for (const i of [0, 1]) {
        const on = a.up <= 0 && a.sig & (i + 1),
          x = i ? W * 0.87 : W * 0.13,
          y = H * 0.68,
          r = u * 0.11;
        ell(g, x, y, r * 1.12, r * 1.12, on ? '#fff' : '#ffffff55');
        ell(g, x, y, r, r, on ? (a.h[i] ? '#ff9a3a' : '#ff5f8a') : a.h[i] ? '#6a7a8a' : UC[i][1] + '88');
        txt(g, a.up > 0 ? 'やった！' : on ? 'ひいて！' : 'はなして', x, y, u * 0.036, '#fff', '#00000055');
      }
    },
    res: (a) => `つった大物 ${a.n}ひき`,
    pay: (a) => a.n * 18,
  },
  // 長おしで上がり、はなすと下がる。同じ空を、二人で べつべつに飛ぶ
  hoshi: {
    n: 'ききゅうで 星あつめ きょうそう',
    how: ['ボタンを長おしで 上がる。はなすと 下がる。', '星は 1点、大きな星は 3点。かみなり雲は −2点！'],
    lim: 45,
    two: 1,
    init(a) {
      a.y = [0.5, 0.5];
      a.v = [0, 0];
      a.hit = [0, 0];
      a.L = [];
      let y = 0.5;
      for (let x = 1.4; x < 24; x += 0.34) {
        y = clamp(y + (Math.random() - 0.5) * 0.5, 0.14, 0.86);
        const r = Math.random();
        a.L.push({ x, y, k: r < 0.13 ? 2 : r < 0.25 ? 1 : 0, got: [0, 0] });
      }
    },
    step(a, dt) {
      a.x = (a.x || 0) + dt * (0.42 + a.t * 0.003);
      for (const i of [0, 1]) {
        a.v[i] = clamp(a.v[i] + (a.h[i] ? -1.5 : 1.2) * dt, -0.62, 0.62);
        a.y[i] += a.v[i] * dt;
        if (a.y[i] < 0.08 || a.y[i] > 0.92) (a.y[i] = clamp(a.y[i], 0.08, 0.92)), (a.v[i] = 0);
        a.hit[i] -= dt;
        for (const o of a.L) {
          const d = o.x - a.x;
          if (!o.got[i] && Math.abs(d - 0.24) < 0.09 && Math.abs(o.y - a.y[i]) < (o.k == 2 ? 0.075 : 0.1)) {
            o.got[i] = 1;
            const p = o.k == 2 ? -2 : o.k ? 3 : 1;
            a.sc[i] = Math.max(0, a.sc[i] + p);
            if (p < 0) (a.hit[i] = 0.8), Snd.play('no');
            else Snd.play('pearl');
            const [bx, by, bw, bh] = this.box(a, i);
            pop2(a, bx + bw * 0.26, by + bh * a.y[i], p > 0 ? '+' + p : '' + p, p > 0 ? '#ffe27a' : '#b8c8ff');
          }
        }
      }
    },
    box: (a, i) => (a.W > a.H ? [i ? a.W / 2 + 4 : 0, 0, a.W / 2 - 4, a.H] : [0, i ? 0 : a.H / 2 + 4, a.W, a.H / 2 - 4]),
    draw(a, g, W, H, t) {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, W, H);
      for (const i of [0, 1]) {
        const [x, y, w, h] = this.box(a, i),
          s = Math.min(w, h);
        g.save();
        g.beginPath();
        g.rect(x, y, w, h);
        g.clip();
        g.translate(x, y);
        sky2(g, w, h, i ? '#4a5ac8' : '#5a4ab0', i ? '#9fd8f0' : '#ffb8c8');
        for (let k = 0; k < 7; k++)
          cloud2(
            g,
            ((((k * 0.31 - (a.x || 0) * 0.35) % 1.4) + 1.4) % 1.4) * w * 1.1 - w * 0.2,
            h * (0.1 + ((k * 0.37) % 0.85)),
            s * 0.07,
            '#ffffff66',
          );
        hills(g, w, h, h * 0.94, i ? '#3f8fa8' : '#a86aa0', 120, (a.x || 0) * 5);
        for (const o of a.L) {
          const X = (o.x - (a.x || 0)) * Math.min(w, h * 1.2);
          if (X < -60 || X > w + 60 || o.got[i]) continue;
          if (o.k == 2) {
            cloud2(g, X, o.y * h, s * 0.075, '#4a4a68');
            g.fillStyle = '#ffe04a';
            g.beginPath();
            for (const [u, v] of [
              [0, 0.05],
              [-0.04, 0.11],
              [0, 0.11],
              [-0.02, 0.17],
              [0.05, 0.09],
              [0.01, 0.09],
              [0.03, 0.05],
            ])
              g.lineTo(X + u * s, o.y * h + v * s);
            g.fill();
          } else star2(g, X, o.y * h, s * (o.k ? 0.065 : 0.036), o.k ? '#ff9a3a' : '#ffe04a', t * 2 + o.x);
        }
        const bx = Math.min(w, h * 1.2) * 0.24,
          by = a.y[i] * h,
          r = s * 0.1;
        g.save();
        g.translate(bx, by);
        g.rotate(a.v[i] * 0.3 + (a.hit[i] > 0 ? Math.sin(t * 40) * 0.12 : 0));
        ell(g, 0, -r * 0.9, r, r * 1.12, UC[i][1]);
        ell(g, 0, -r * 0.9, r * 0.55, r * 1.12, '#fff6ea');
        ell(g, 0, -r * 0.9, r * 0.2, r * 1.12, UC[i][1]);
        g.strokeStyle = '#7a5236';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(-r * 0.5, 0);
        g.lineTo(-r * 0.35, r * 0.75);
        g.moveTo(r * 0.5, 0);
        g.lineTo(r * 0.35, r * 0.75);
        g.stroke();
        upa2(g, 0, r * 0.62, r * 0.34, i, a.hit[i] > 0 ? 2 : a.h[i] ? 1 : 0, t);
        rbox(g, -r * 0.45, r * 0.8, r * 0.9, r * 0.5, 5, '#b8744a');
        g.restore();
        txt(g, `${a.sc[i]}`, w - 46, h - 40, 44, '#fff', UC[i][1]);
        g.restore();
      }
      if (W > H) g.fillRect(W / 2 - 4, 0, 8, H);
    },
    res: (a) =>
      a.sc[0] == a.sc[1]
        ? `ひきわけ！ ${a.sc[0]}点`
        : `${a.sc[0] > a.sc[1] ? '1人目' : '2人目'}の かち！ ${a.sc[0]} − ${a.sc[1]}`,
    pay: (a) => Math.round((a.sc[0] + a.sc[1]) * 0.7),
  },
  // 流れてくる材料を、ちゅうもんに合うときだけ なべに入れる
  ryori: {
    n: 'ふたりで りょうり ぶんたん',
    how: ['ほしい材料が 光るわくに来たら、ボタンをぽん！', 'ちがう材料を入れると、時間がへるよ。'],
    lim: 70,
    two: 1,
    init(a) {
      a.b = [[], []];
      a.g = [0, 0];
      a.f = [0, 0];
      this.next(a);
    },
    next(a) {
      const L = Object.keys(DISH).filter((k) => k != a.k && !DISH[k][1].sakana && !DISH[k][1].hoshi);
      a.k = L[(Math.random() * L.length) | 0];
      a.need = { ...DISH[a.k][1] };
    },
    step(a, dt) {
      if (a.ok > 0) {
        if ((a.ok -= dt) <= 0) this.next(a);
        return;
      }
      const V = 0.3 + a.sc[0] * 0.012;
      for (const i of [0, 1]) {
        a.f[i] -= dt;
        if ((a.g[i] -= dt) <= 0) {
          a.g[i] = 0.98 / (1 + a.sc[0] * 0.03);
          const w = Object.keys(a.need).filter((k) => a.need[k] > 0),
            all = Object.keys(CROPS).filter((k) => !CROPS[k][6] && k != 'hoshi');
          a.b[i].push({
            y: -0.1,
            k: Math.random() < 0.46 && w.length ? w[(Math.random() * w.length) | 0] : all[(Math.random() * all.length) | 0],
          });
        }
        for (const o of a.b[i]) o.y += dt * V;
        a.b[i] = a.b[i].filter((o) => o.y < 1.1);
        if (a.p[i]) {
          const o = a.b[i].find((q) => Math.abs(q.y - 0.72) < 0.1),
            [x, y] = this.at(a, i, 0.72);
          if (!o) continue;
          a.b[i].splice(a.b[i].indexOf(o), 1);
          if (a.need[o.k] > 0) {
            a.need[o.k]--;
            a.f[i] = 0.4;
            Snd.play('got');
            pop2(a, x, y, 'ナイス！');
            if (Object.values(a.need).every((n) => !n)) {
              a.sc[0]++;
              a.ok = 1.5;
              Snd.play('win');
              pop2(a, a.W / 2, a.H * 0.42, `${DISH[a.k][0]} かんせい！`);
            }
          } else {
            a.lim -= 2;
            Snd.play('no');
            pop2(a, x, y, '−2秒', '#ff8a9a');
          }
        }
      }
    },
    at: (a, i, y) => [a.W * (i ? 0.84 : 0.16), a.H * (0.02 + y * 0.98)],
    draw(a, g, W, H, t) {
      sky2(g, W, H, '#ffe8c8', '#ffd0a8');
      for (let y = 0; y < H; y += 60) for (let x = (y / 60) % 2 ? 0 : 60; x < W; x += 120) rbox(g, x, y, 60, 60, 0, '#ffffff33');
      const u = Math.min(W, H);
      for (const i of [0, 1]) {
        const w = u * 0.2,
          [x, y] = this.at(a, i, 0.72);
        rbox(g, x - w / 2, -20, w, H + 40, 26, '#8a6a5a');
        for (let k = 0; k < 12; k++) rbox(g, x - w / 2 + 8, ((k * 80 + t * 90) % (H + 80)) - 60, w - 16, 5, 3, '#a8887a');
        rbox(g, x - w * 0.56, y - w * 0.52, w * 1.12, w * 1.04, 22, a.f[i] > 0 ? '#ffe27acc' : '#ffffff88');
        g.strokeStyle = UC[i][1];
        g.lineWidth = 7;
        g.strokeRect(x - w * 0.5, y - w * 0.46, w, w * 0.92);
        for (const o of a.b[i]) pic(g, spr('y', 'c_' + o.k), ...this.at(a, i, o.y), u * 0.17);
      }
      rbox(g, W / 2 - u * 0.27, H * 0.13, u * 0.54, u * 0.33, 24, '#fffdf6');
      txt(g, a.ok > 0 ? 'できあがり！' : `ちゅうもん：${DISH[a.k][0]}`, W / 2, H * 0.13 + u * 0.05, u * 0.036, '#0b4f5c', null);
      if (a.ok > 0) pic(g, spr('y', 'd_' + a.k), W / 2, H * 0.13 + u * 0.2, u * 0.25);
      else {
        const L = Object.keys(a.need);
        L.forEach((k, j) => {
          const x = W / 2 + (j - (L.length - 1) / 2) * u * 0.15;
          g.globalAlpha = a.need[k] ? 1 : 0.3;
          pic(g, spr('y', 'c_' + k), x, H * 0.13 + u * 0.17, u * 0.14);
          g.globalAlpha = 1;
          txt(g, a.need[k] ? '×' + a.need[k] : 'OK', x, H * 0.13 + u * 0.28, u * 0.035, a.need[k] ? '#0b4f5c' : '#2fa86a', null);
        });
      }
      ell(g, W / 2, H * 0.86, u * 0.22, u * 0.13, '#4a4a5a');
      ell(g, W / 2, H * 0.8, u * 0.22, u * 0.06, '#ffb45a');
      for (let k = 0; k < 5; k++)
        ell(
          g,
          W / 2 + Math.sin(k * 2.1 + t) * u * 0.14,
          H * 0.8 + Math.cos(k * 1.7 + t * 1.3) * u * 0.03,
          u * 0.014,
          u * 0.01,
          '#fff3c8',
        );
      for (const i of [0, 1]) upa2(g, W / 2 + (i ? 1 : -1) * u * 0.29, H * 0.76, u * 0.075, i, a.f[i] > 0 || a.ok > 0 ? 1 : 0, t);
    },
    res: (a) => `つくった りょうり ${a.sc[0]}さら`,
    pay: (a) => a.sc[0] * 14,
  },
  // おちてくるものを、かごで受けとめる。しなものは おまつりごとに変わる
  catch: {
    n: 'うけとめ キャッチ',
    how: ['指か スティックで、かごを左右に うごかそう。', '黒い いがぐりは、よけてね！'],
    lim: 35,
    init(a) {
      a.x = 0.5;
      a.L = [];
      a.g = 0;
      a.st = 0;
    },
    step(a, dt) {
      const to = a.ptr ? a.ptr.x / a.W : clamp(a.x + a.ax * dt * 4, 0, 1);
      a.x = clamp(lerp(a.x, to, 1 - Math.exp(-dt * 16)), 0.06, 0.94);
      a.st -= dt;
      if ((a.g -= dt) <= 0) {
        a.g = Math.max(0.24, 0.62 - a.t * 0.011);
        const r = Math.random();
        a.L.push({
          x: 0.06 + Math.random() * 0.88,
          y: -0.08,
          k: r < 0.2 ? 'bad' : r < 0.3 ? 'big' : 'ok',
          v: 0.3 + Math.random() * 0.16 + a.t * 0.005,
          r: Math.random() * 6,
          c: (Math.random() * 5) | 0,
        });
      }
      for (const o of a.L) {
        o.y += o.v * dt;
        if (!o.d && o.y > 0.8 && o.y < 0.9 && Math.abs(o.x - a.x) * a.W < Math.min(a.W, a.H) * 0.11) {
          o.d = 1;
          const p = { bad: -3, big: 5, ok: 1 }[o.k];
          a.sc[0] = Math.max(0, a.sc[0] + p);
          if (p < 0) (a.st = 0.7), Snd.play('no');
          else Snd.play(p > 1 ? 'got' : 'pearl');
          pop2(a, o.x * a.W, o.y * a.H, p > 0 ? '+' + p : '' + p, p > 0 ? '#ffe27a' : '#b8c8ff');
        }
      }
      a.L = a.L.filter((o) => !o.d && o.y < 1.1);
    },
    draw(a, g, W, H, t) {
      const [c1, c2, h1, item] = CATCH[a.skin] || CATCH.futsu,
        u = Math.min(W, H);
      sky2(g, W, H, c1, c2);
      hills(g, W, H, H * 0.78, h1 + '88', 190, 1);
      hills(g, W, H, H * 0.9, h1, 150, 3);
      for (const o of a.L) {
        const x = o.x * W,
          y = o.y * H,
          s = u * (o.k == 'big' ? 0.062 : 0.042);
        g.save();
        g.translate(x, y);
        g.rotate(Math.sin(t * 2 + o.r) * 0.5);
        if (o.k == 'bad') {
          g.fillStyle = '#4a3528';
          g.beginPath();
          for (let i = 0; i < 24; i++)
            g.lineTo(Math.cos((i / 24) * TAU) * s * (i % 2 ? 0.75 : 1.25), Math.sin((i / 24) * TAU) * s * (i % 2 ? 0.75 : 1.25));
          g.fill();
          ell(g, -s * 0.25, -s * 0.1, s * 0.12, s * 0.16, '#fff');
          ell(g, s * 0.25, -s * 0.1, s * 0.12, s * 0.16, '#fff');
        } else item(g, s, o.k == 'big' ? '#ffd23f' : BLOOM[o.c], o.k == 'big', o.c);
        g.restore();
      }
      const x = a.x * W;
      upa2(g, x, H * 0.9, u * 0.075, 0, a.st > 0 ? 2 : 1, t);
      g.fillStyle = '#c08a52';
      g.beginPath();
      g.moveTo(x - u * 0.11, H * 0.815);
      g.lineTo(x + u * 0.11, H * 0.815);
      g.lineTo(x + u * 0.08, H * 0.875);
      g.lineTo(x - u * 0.08, H * 0.875);
      g.fill();
      rbox(g, x - u * 0.115, H * 0.805, u * 0.23, u * 0.02, u * 0.01, '#e8b878');
    },
    res: (a) => `${a.sc[0]}点`,
    pay: (a) => Math.round(a.sc[0] * 0.8),
    med: (a) => clamp(Math.floor(a.sc[0] / 9), 0, 6),
  },
  // うごくまとを タッチ。夏は 金魚すくい
  mato: {
    n: 'まとあて',
    how: ['うごく まとを、タッチして あてよう。', '小さいほど、点が高いよ！'],
    lim: 35,
    init(a) {
      a.L = [];
      a.g = 0;
      if (a.skin == 'natsu') a.nm = '金魚すくい';
    },
    step(a, dt) {
      if ((a.g -= dt) <= 0 && a.L.length < 9) {
        a.g = 0.55;
        const q = (Math.random() * 3) | 0,
          d = Math.random() < 0.5 ? 1 : -1;
        a.L.push({
          q,
          d,
          x: d > 0 ? -0.1 : 1.1,
          y: 0.24 + Math.random() * 0.56,
          v: (0.12 + q * 0.07 + a.t * 0.002) * d,
          r: Math.random() * 9,
        });
      }
      for (const o of a.L) o.x += o.v * dt;
      a.L = a.L.filter((o) => !o.z && o.x > -0.15 && o.x < 1.15);
      for (const p of a.tap) {
        const u = Math.min(a.W, a.H),
          o = a.L.filter((o) => !o.z && hyp(o.x * a.W - p.x, this.y(o, a) - p.y) < u * [0.11, 0.09, 0.075][o.q]).sort(
            (x, y) => y.q - x.q,
          )[0];
        if (o) {
          o.z = 1;
          const s = [1, 2, 4][o.q];
          a.sc[0] += s;
          Snd.play(s > 2 ? 'got' : 'pearl');
          pop2(a, p.x, p.y, '+' + s);
        } else {
          Snd.play('talk');
          a.miss = [p.x, p.y, 0.25];
        }
      }
      if (a.miss) (a.miss[2] -= dt) < 0 && (a.miss = null);
    },
    y: (o, a) => (o.y + Math.sin(a.t * 1.6 + o.r) * 0.03) * a.H,
    draw(a, g, W, H, t) {
      const u = Math.min(W, H),
        fishy = a.skin == 'natsu',
        R = [0.085, 0.065, 0.048];
      if (fishy) {
        sky2(g, W, H, '#6fd0ec', '#2f9fd0');
        for (let i = 0; i < 9; i++) {
          g.strokeStyle = '#ffffff44';
          g.lineWidth = 4;
          g.beginPath();
          g.ellipse(((i * 0.37 + 0.1) % 1) * W, ((i * 0.23 + 0.2) % 1) * H, u * 0.1 + Math.sin(t + i) * 9, u * 0.03, 0, 0, TAU);
          g.stroke();
        }
      } else {
        sky2(g, W, H, '#5a2f4a', '#a8486a');
        for (let i = 0; i < 4; i++) rbox(g, 0, H * (0.32 + i * 0.17), W, 12, 0, '#7a4a35');
        for (let i = 0; i * 70 < W + 70; i++) rbox(g, i * 70, 0, 70, H * 0.1, 0, i % 2 ? '#fff6ea' : '#ff5f6a');
      }
      for (const o of a.L) {
        const x = o.x * W,
          y = this.y(o, a),
          s = R[o.q] * u;
        if (fishy) {
          g.save();
          g.translate(x, y);
          g.scale(o.d, 1);
          const c = ['#ff7a4a', '#ff4a5a', '#2a2a3a'][o.q];
          ell(g, -s * 1.1, Math.sin(t * 9 + o.r) * s * 0.2, s * 0.7, s * 0.42, c + 'aa', Math.sin(t * 9 + o.r) * 0.3);
          ell(g, 0, 0, s, s * 0.6, c);
          ell(g, s * 0.1, s * 0.15, s * 0.6, s * 0.3, '#ffffff44');
          ell(g, s * 0.6, -s * 0.12, s * 0.13, s * 0.13, '#fff');
          ell(g, s * 0.63, -s * 0.12, s * 0.07, s * 0.07, '#111');
          g.restore();
        } else {
          ell(g, x, y, s, s, '#fff');
          ell(g, x, y, s * 0.72, s * 0.72, ['#5ab8ff', '#ffb03a', '#ff5f8a'][o.q]);
          ell(g, x, y, s * 0.42, s * 0.42, '#fff');
          star2(g, x, y, s * 0.3, '#ffd23f', t + o.r);
        }
      }
      if (a.miss) {
        g.strokeStyle = '#ffffffaa';
        g.lineWidth = 5;
        g.beginPath();
        g.arc(a.miss[0], a.miss[1], (0.3 - a.miss[2]) * 160, 0, TAU);
        g.stroke();
      }
    },
    res: (a) => `${a.sc[0]}点`,
    pay: (a) => Math.round(a.sc[0] * 0.7),
    med: (a) => clamp(Math.floor(a.sc[0] / 11), 0, 6),
  },
  // 風の道の中に、たこを うかせつづける
  tako: {
    n: 'たこあげ',
    how: ['長おしで 糸を引いて 上げる。はなすと 下がる。', '白く光る「風の道」の中に いるほど 点が入るよ。'],
    lim: 35,
    init(a) {
      a.y = 0.7;
      a.v = 0;
      a.b = 0.5;
      a.s = 0;
    },
    step(a, dt) {
      a.v = clamp(a.v + (a.h[0] || a.h[1] || a.ptr ? -1.25 : 0.95) * dt, -0.55, 0.5);
      a.y = clamp(a.y + a.v * dt, 0.1, 0.82);
      if (a.y <= 0.1 || a.y >= 0.82) a.v = 0;
      a.b = 0.45 + Math.sin(a.t * 0.55) * 0.2 + Math.sin(a.t * 1.37) * 0.09;
      a.in = Math.abs(a.y - a.b) < 0.115 - a.t * 0.0008;
      if (a.in) {
        a.s += dt;
        const n = Math.floor(a.s * 2);
        if (n > a.sc[0]) (a.sc[0] = n), n % 4 == 0 && Snd.play('pearl');
      }
    },
    draw(a, g, W, H, t) {
      const u = Math.min(W, H),
        w = (0.115 - a.t * 0.0008) * H;
      sky2(g, W, H, '#5ab0f0', '#fff0d8');
      ell(g, W * 0.84, H * 0.16, u * 0.08, u * 0.08, '#ff6a4a');
      for (let i = 0; i < 5; i++)
        cloud2(g, W * 1.2 - ((t * 26 + i * W * 0.31) % (W * 1.4)), H * (0.12 + i * 0.13), u * 0.05, '#ffffff99');
      g.fillStyle = a.in ? '#ffffff88' : '#ffffff44';
      g.beginPath();
      for (let x = 0; x <= W; x += 24) g.lineTo(x, a.b * H - w + Math.sin(x / 90 + t * 4) * 9);
      for (let x = W; x >= 0; x -= 24) g.lineTo(x, a.b * H + w + Math.sin(x / 90 + t * 4) * 9);
      g.fill();
      g.fillStyle = '#4a7ab8';
      g.beginPath();
      g.moveTo(W * 0.1, H * 0.88);
      g.lineTo(W * 0.42, H * 0.6);
      g.lineTo(W * 0.74, H * 0.88);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.moveTo(W * 0.328, H * 0.68);
      g.lineTo(W * 0.42, H * 0.6);
      g.lineTo(W * 0.512, H * 0.68);
      g.lineTo(W * 0.46, H * 0.665);
      g.lineTo(W * 0.42, H * 0.69);
      g.lineTo(W * 0.38, H * 0.665);
      g.fill();
      hills(g, W, H, H * 0.86, '#8fc86a', 200, 2);
      const kx = W * 0.58 + Math.sin(t * 1.3) * u * 0.04,
        ky = a.y * H,
        ux = W * 0.2,
        uy = H * 0.84;
      g.strokeStyle = '#fff';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(ux + u * 0.07, uy);
      g.quadraticCurveTo((ux + kx) / 2, Math.max(uy, ky) - 10, kx, ky);
      g.stroke();
      g.save();
      g.translate(kx, ky);
      g.rotate(a.v * 0.5 + Math.sin(t * 5) * 0.05);
      const s = u * 0.09;
      for (const q of [-1, 1]) {
        g.strokeStyle = '#ff5f6a';
        g.lineWidth = 9;
        g.beginPath();
        g.moveTo(q * s * 0.5, s);
        g.quadraticCurveTo(q * s * 0.5 + Math.sin(t * 6 + q) * 26, s * 1.9, q * s * 0.5 + Math.sin(t * 6 + q + 1) * 20, s * 2.7);
        g.stroke();
      }
      rbox(g, -s * 0.8, -s, s * 1.6, s * 2, 8, '#fffaf0');
      rbox(g, -s * 0.8, -s, s * 1.6, s * 0.4, 8, '#ff5f6a');
      upa2(g, 0, s * 0.1, s * 0.5, 0, a.in ? 1 : 0, t);
      g.restore();
      upa2(g, ux, uy, u * 0.075, 0, a.in ? 1 : 0, t);
    },
    res: (a) => `${a.sc[0]}点`,
    pay: (a) => Math.round(a.sc[0] * 0.6),
    med: (a) => clamp(Math.floor(a.sc[0] / 8), 0, 6),
  },
};
function star2(g, x, y, r, c, a = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(a) * 0.35);
  g.fillStyle = c;
  g.strokeStyle = '#ffffff';
  g.lineWidth = r * 0.16;
  g.lineJoin = 'round';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const q = i % 2 ? r * 0.5 : r,
      b = (i / 10) * TAU - Math.PI / 2;
    g.lineTo(Math.cos(b) * q, Math.sin(b) * q);
  }
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}
// キャッチの見た目 [空, 空の下, 丘, おちるもの]
const gift2 = (g, s, c, big) => {
    rbox(g, -s, -s * 0.8, s * 2, s * 1.7, s * 0.2, c);
    rbox(g, -s * 0.2, -s * 0.8, s * 0.4, s * 1.7, 0, big ? '#ff5f6a' : '#fff');
    ell(g, -s * 0.4, -s, s * 0.4, s * 0.22, big ? '#ff5f6a' : '#fff', 0.4);
    ell(g, s * 0.4, -s, s * 0.4, s * 0.22, big ? '#ff5f6a' : '#fff', -0.4);
  },
  CATCH = {
    futsu: ['#3a3a78', '#ff9a8a', '#5a4a80', (g, s, c, b) => star2(g, 0, 0, s * 1.15, b ? '#ff9a3a' : '#ffe04a')],
    shogatsu: [
      '#ff9a7a',
      '#fff0c8',
      '#7ab86a',
      (g, s, c, b) => {
        ell(g, 0, s * 0.35, s * 1.15, s * 0.6, '#fffdf6');
        if (b) ell(g, 0, -s * 0.3, s * 0.8, s * 0.48, '#fffdf6'), ell(g, 0, -s * 0.85, s * 0.34, s * 0.3, '#ff9a2a');
        else ell(g, s * 0.1, s * 0.15, s * 0.5, s * 0.16, '#ffd9a8');
      },
    ],
    hanami: [
      '#a8dcff',
      '#ffe4ee',
      '#8fcf7a',
      (g, s, c, b) => {
        for (let i = 0; i < 5; i++)
          ell(
            g,
            Math.cos(i * 1.257) * s * 0.6,
            Math.sin(i * 1.257) * s * 0.6,
            s * 0.55,
            s * 0.36,
            b ? '#ff6fa8' : '#ffb0d0',
            i * 1.257,
          );
        ell(g, 0, 0, s * 0.25, s * 0.25, '#ffe27a');
      },
    ],
    natsu: [
      '#1a2a6a',
      '#5a6ac8',
      '#2a5a5a',
      (g, s, c, b) => {
        ell(g, 0, -s * 0.3, s, s * 0.7, b ? '#ff8ab0' : c);
        ell(g, 0, -s * 0.55, s * 0.6, s * 0.35, '#ffffffaa');
        g.fillStyle = '#e8f8ff';
        g.beginPath();
        g.moveTo(-s, 0);
        g.lineTo(s, 0);
        g.lineTo(s * 0.45, s * 1.1);
        g.lineTo(-s * 0.45, s * 1.1);
        g.fill();
      },
    ],
    hallo: [
      '#2a1a4a',
      '#ff8a4a',
      '#3a2a4a',
      (g, s, c, b) => {
        if (b) {
          for (const q of [-0.5, 0, 0.5]) ell(g, q * s, 0, s * 0.62, s * 0.85, '#ff8a2a');
          for (const q of [-1, 1]) ell(g, q * s * 0.38, -s * 0.15, s * 0.16, s * 0.2, '#4a2a1a');
          rbox(g, -s * 0.4, s * 0.25, s * 0.8, s * 0.2, s * 0.1, '#4a2a1a');
        } else {
          for (const q of [-1, 1]) {
            g.fillStyle = '#fff';
            g.beginPath();
            g.moveTo(q * s * 0.6, 0);
            g.lineTo(q * s * 1.4, -s * 0.5);
            g.lineTo(q * s * 1.4, s * 0.5);
            g.fill();
          }
          ell(g, 0, 0, s * 0.8, s * 0.62, c);
          ell(g, -s * 0.15, -s * 0.2, s * 0.3, s * 0.12, '#ffffff99');
        }
      },
    ],
    xmas: ['#16305a', '#7ab0d8', '#f4faff', gift2],
  };

// ---- すすめ方 ---- せつめい → 3・2・1 → あそぶ → けっか
function startAsobi(k, o = {}) {
  const A = ASOBI[k];
  if (A.two && !P2.on) return toast('さきに「2人目を よぶ」を押してね');
  closePanel();
  resetInput();
  for (const q in agp) delete agp[q];
  agk = [1, 1];
  ag = {
    gk: k,
    k,
    A,
    ph: 'how',
    t: 0,
    pt: 0,
    lim: A.lim,
    sc: [0, 0],
    h: [0, 0],
    p: [0, 0],
    ax: 0,
    tap: [],
    fx: [],
    T: 0,
    nm: A.n,
    ...o,
  };
  asSize();
  A.init(ag);
  $('#asobi').hidden = false;
  $('#hud').hidden = true;
  Snd.play('got');
}
function asSize() {
  const c = $('#asc'),
    r = Math.min(devicePixelRatio || 1, 2),
    w = innerWidth,
    h = innerHeight;
  if (c.width != Math.round(w * r) || c.height != Math.round(h * r)) {
    c.width = Math.round(w * r);
    c.height = Math.round(h * r);
  }
  Object.assign(ag, { W: w, H: h, R: r });
}
function endAsobi(done) {
  const a = ag;
  if (!a) return;
  ag = null;
  $('#asobi').hidden = true;
  $('#hud').hidden = !!(shoot || P.ride);
  resetInput();
  if (!done) return;
  const pay = a.A.pay(a),
    s = a.A.two && a.gk == 'hoshi' ? Math.max(...a.sc) : a.sc[0],
    top = s > (S.px.ds[a.gk] || 0);
  S.pearls += pay;
  if (top) S.px.ds[a.gk] = Math.min(9999, s);
  if (pay) toast(`しんじゅ +${pay}${top && s ? ' さいこう記録！' : ''}`);
  a.done?.(a);
  hud();
  save(1);
}
function stepAsobi(dt) {
  const a = ag,
    c = $('#asc'),
    g = c.getContext('2d');
  if (innerWidth != a.W || innerHeight != a.H) asSize();
  a.T += dt;
  a.pt += dt;
  tick++;
  stepPads(dt);
  // 入力: 左がわ（1人目）と 右がわ（2人目）。1人用は どこでも
  const L = Object.values(agp),
    was = a.h;
  a.h = [
    K.Space || K.KeyW || K.KeyE || GP[0].a || L.some((p) => !a.A.two || p.x < a.W / 2),
    K.Enter || K.ArrowUp || K.Slash || GP[1].a || L.some((p) => a.A.two && p.x >= a.W / 2),
  ].map((v) => (v ? 1 : 0));
  if (a.A.two && a.gk == 'hoshi' && a.W <= a.H)
    a.h = [
      K.Space || K.KeyW || GP[0].a || L.some((p) => p.y > a.H / 2),
      K.Enter || K.ArrowUp || GP[1].a || L.some((p) => p.y <= a.H / 2),
    ].map((v) => (v ? 1 : 0));
  a.p = a.h.map((v, i) => (v && !was[i] ? 1 : 0));
  a.ptr = L[0];
  a.ax = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + GP[0].x;
  const press = a.p[0] || a.p[1];
  if (a.ph == 'how' && press && a.pt > 0.5) (a.ph = a.A.free ? 'go' : 'cnt'), (a.pt = 0), Snd.play('ui');
  else if (a.ph == 'cnt' && a.pt > 2.4) (a.ph = 'go'), (a.pt = 0), Snd.play('bell');
  else if (a.ph == 'go') {
    a.t += dt;
    a.A.step(a, dt);
    if (a.t >= a.lim) (a.ph = 'end'), (a.pt = 0), Snd.play('win');
  } else if (a.ph == 'end' && press && a.pt > 1.2) return endAsobi(1);
  a.tap.length = 0;
  g.setTransform(a.R, 0, 0, a.R, 0, 0);
  const { W, H } = a,
    u = Math.min(W, H);
  a.A.draw(a, g, W, H, a.T);
  drawPop(a, g, dt);
  if (!a.A.free && (a.ph == 'go' || a.ph == 'cnt')) {
    const l = Math.max(0, Math.ceil(a.lim - a.t));
    txt(g, `のこり ${l}`, W / 2, 34, 26, l < 10 ? '#ff8a9a' : '#fff');
    if (a.gk != 'hoshi') txt(g, a.gk == 'ryori' ? `${a.sc[0]}さら` : `${a.sc[0]}点`, 24, 34, 28, '#ffe27a', '#0b4f5c', 'left');
  }
  if (a.ph == 'cnt') txt(g, '' + (3 - Math.floor(a.pt / 0.8)), W / 2, H * 0.55, 130 * (1.2 - (a.pt % 0.8) * 0.4), '#ffe27a');
  if (a.ph == 'how' || a.ph == 'end') {
    g.fillStyle = '#0b3a4a99';
    g.fillRect(0, 0, W, H);
    const w = Math.min(W - 32, 620),
      h = 300,
      x = (W - w) / 2,
      y = (H - h) / 2;
    rbox(g, x, y, w, h, 30, '#fffdf6');
    const f = (t, k = 0.045, mx = 22) => Math.min(mx, (w - 44) / t.length / 1.02, w * k * 1.6);
    if (a.ph == 'how') {
      txt(g, a.nm, W / 2, y + 48, f(a.nm, 0.06, 30), '#ff5f8a', null);
      a.A.how.forEach((t, i) => txt(g, t, W / 2, y + 108 + i * 38, f(t), '#0b4f5c', null));
      const c = a.A.two ? (W > H || a.gk != 'hoshi' ? '左がわが 1人目、右がわが 2人目' : '下がわが 1人目、上がわが 2人目') : '';
      if (c) txt(g, c, W / 2, y + 194, f(c, 0.04, 18), '#5a7a80', null);
      txt(g, 'タッチで スタート', W / 2, y + 250, 26 + Math.sin(a.T * 5) * 1.5, '#fff', '#ff5f8a');
    } else {
      txt(g, 'おしまい！', W / 2, y + 48, 32, '#ff5f8a', null);
      const r = a.A.res(a);
      txt(g, r, W / 2, y + 118, f(r, 0.07, 34), '#0b4f5c', null);
      const m = `しんじゅ ${a.A.pay(a)}こ` + (a.fes ? `　メダル ${a.A.med(a)}こ` : '');
      txt(g, m, W / 2, y + 176, f(m, 0.05, 24), '#c8862a', null);
      if (a.pt > 1.2) txt(g, 'タッチで もどる', W / 2, y + 250, 24, '#fff', '#2fb898');
    }
  }
}
function bindAsobi() {
  const c = $('#asc');
  c.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try {
      c.setPointerCapture(e.pointerId);
    } catch (_) {}
    agp[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (ag?.ph == 'go') ag.tap.push({ x: e.clientX, y: e.clientY });
  });
  c.addEventListener('pointermove', (e) => {
    const p = agp[e.pointerId];
    if (p) (p.x = e.clientX), (p.y = e.clientY);
  });
  for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, (e) => delete agp[e.pointerId]);
  $('#asq').onclick = () => endAsobi(ag?.ph == 'end');
}
// 「ふたりで」の画面にならべる
function duoGames(b) {
  const L = Object.keys(ASOBI).filter((k) => ASOBI[k].two);
  $('#duob').insertAdjacentHTML(
    'afterend',
    `<h2>ふたりの ミニゲーム</h2>${L.map((k) => `<button class="q row" data-as="${k}" ${P2.on ? '' : 'disabled'}><span><b>${ASOBI[k].n}</b><small>${ASOBI[k].how[0]}${S.px.ds[k] ? `　さいこう ${S.px.ds[k]}` : ''}</small></span></button>`).join('')}${P2.on ? '' : '<p>「2人目を よぶ」と 遊べます。</p>'}<h2>あそびかた</h2>`,
  );
  for (const e of b.querySelectorAll('[data-as]')) e.onclick = () => startAsobi(e.dataset.as);
}
