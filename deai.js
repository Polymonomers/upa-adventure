'use strict';
// 7体の 会い方。いちどに あらわれるのは 1体だけ
let DNX = null, // { k, o: 体, g, st: wild/friend, ... }
  dnT = 10,
  wrk = null; // しずんだ船
const WRAT = [72, 512],
  dnNight = () => U.night.value > 0.5;
const DNC = {
  // あらわれる ところ
  x_rai: () => P.biome == 'forest' && dnNight() && wet(),
  x_mok: () => hyp(P.pos.x - PEAK.x, P.pos.z - PEAK.z) < 46 && P.pos.y > 78 && !dnNight(),
  x_mir: () => P.biome == 'lake' && !dnNight() && !wet() && hyp(P.pos.x, P.pos.z + 10) < 150,
  x_elm: () => P.biome == 'forest' && !dnNight() && P.ground,
  x_kan: () =>
    (P.biome == 'meadow' || P.biome == 'home') && !dnNight() && hyp(P.pos.x - VILLAGE.x, P.pos.z - VILLAGE.z) > 60 && P.ground,
  x_oji: () => (P.biome == 'beach' || P.biome == 'sea') && (S.time < 0.14 || S.time > 0.965) && P.pos.y > -2,
};
const dnFreeAt = (x, z) => height(x, z) > 0.5 && slopeAt(x, z) < 0.55 && yFree(x, z, 1.6);
// まわりで よい 場所を さがす
function dnFind(r0, r1, ok, n = 60) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      d = r0 + Math.random() * (r1 - r0),
      x = P.pos.x + Math.cos(a) * d,
      z = P.pos.z + Math.sin(a) * d;
    if (ok(x, z)) return [x, z];
  }
}
function dnBody(s = 1) {
  const o = denModel(DNX.k);
  DNX.o = o;
  o.g.visible = true;
  DNX.b = new T.Group();
  DNX.b.scale.setScalar(s);
  DNX.b.add(o.g);
  DNX.b.visible = false;
  DNX.g.add(DNX.b);
}
function dnPut(x, z, y) {
  DNX.x = x;
  DNX.z = z;
  DNX.y = y ?? height(x, z);
  DNX.b.position.set(x, DNX.y, z);
  DNX.b.rotation.y = Math.atan2(P.pos.x - x, P.pos.z - z);
}
function denEnd(msg) {
  if (!DNX) return;
  const d = DNX;
  DNX = null;
  if (d.b && d.o) d.b.remove(d.o.g), d.o.g.rotation.set(0, 0, 0), d.o.g.scale.setScalar(d.gs || 1);
  if (d.b) d.b.scale.setScalar(1);
  for (const p of d.P || []) platforms.splice(platforms.indexOf(p), 1);
  scene.remove(d.g);
  d.g.traverse((m) => m.geometry?.dispose());
  dnT = 25;
  $('#dsg')?.remove();
  if ($('#dnt')) $('#dnt').textContent = '';
  if (msg) toast(msg);
}
function denStart(k) {
  denEnd();
  DNX = { k, g: new T.Group(), st: 'wild', t: 0, n: 0 };
  scene.add(DNX.g);
  if (DNS[k](DNX) === false) {
    scene.remove(DNX.g);
    DNX = null;
    return false;
  }
  return true;
}
// なかよく なった: すがたを 見せて 待つ
function dnFriend(x, z, y) {
  DNX.st = 'friend';
  DNX.txt = '';
  DNX.b.visible = true;
  dnPut(x, z, y);
  puff(dnV(x, DNX.y + 1.5, z), 60, ['#fff', '#ffe27a', '#ffc4e6', '#bfe4ff'], { s: 6, vy: 5, l: 1.4 });
  Snd.play('got');
  toast(DEN[DNX.k].n + 'が 心をひらいた！ そばへ行って ふれあおう');
}
function denMeet() {
  const d = DNX,
    k = d.k,
    n = !S.book[k],
    M = DEN[k].n;
  d.st = 'talk';
  S.pearls += n ? 95 : 30;
  register(k, 1);
  if (n) for (const h of S.homes) h.own['st' + k.slice(1)] = (h.own['st' + k.slice(1)] || 0) + 1;
  save(1);
  Snd.play('win');
  puff(dnV(d.x, d.y + 1.6, d.z), 70, ['#ff9cc0', '#ffe27a', '#fff', '#c9a0ff'], { s: 6, vy: 6, l: 1.6 });
  say(
    M,
    n
      ? [
          ...DEN[k].say,
          `でんせつの「${M}」と 友だちになった！`,
          `しんじゅ100と「${M}の置物」を もらった！（置物は、おうちに1つずつ）`,
        ]
      : [`${M}は、あなたを おぼえていたみたい。しんじゅ30を くれた！`],
    () => {
      denEnd();
      if (Object.keys(MYTH).every((q) => S.book[q])) giveItem('uhorn');
      if (n) mountUp(k);
      hud();
      save(1);
    },
  );
}
const dnRing = (c, r = 1.6) => {
  const m = new T.Mesh(new T.TorusGeometry(r, 0.09, 8, 44).rotateX(Math.PI / 2), dnGlow(c, 0.9));
  DNX.g.add(m);
  return m;
};
const DNS = {
  // ライ: つぎに 雷が おちる わを 見わけて、先まわり
  x_rai(d) {
    dnBody(1);
    d.R = range(3).map((i) => dnRing(i ? '#8f9cff' : '#ffe25a'));
    d.w = 2.5;
    d.ph = 'wait';
    toast('ぱちぱち……。雷の けはい！ いちばん はげしく 光る わへ、先まわりしよう');
    Snd.play('bell');
  },
  // モクモ: 1つだけ 動きが ちがう 雲
  x_mok(d) {
    dnBody(0.62);
    d.C = range(6).map(() => {
      const m = mokCloud();
      d.g.add(m);
      return m;
    });
    d.P = d.C.map(() => ({ x: 0, y: -99, z: 0, r: 2.1 }));
    platforms.push(...d.P);
    mokDeal(d);
    toast('てっぺんの まわりに、雲が ただよっている。……1つだけ、寝息が きこえる？');
    Snd.play('bell');
  },
  x_mir(d) {
    const p = dnFind(12, 26, (x, z) => height(x, z) < -0.6 && hyp(x, z + 10) < 140);
    if (!p) return false;
    dnBody(1);
    [d.x, d.z] = p;
    d.gs = 1;
    d.a = Math.random() * TAU;
    d.b.visible = true;
    d.cal = 0;
    d.rg = range(2).map(() => dnRing('#e6dcff', 1));
    toast('水面に、だれかの かげが うつっている……。でも、空には だれも いない？');
    Snd.play('bell');
  },
  // エルム: 花の足あとを たどる
  x_elm(d) {
    const L = [];
    let x = P.pos.x,
      z = P.pos.z,
      a = P.yaw;
    for (let i = 0; i < 8; i++) {
      let ok = 0;
      for (let q = 0; q < 30 && !ok; q++) {
        const b = a + (Math.random() - 0.5) * (0.9 + q * 0.16),
          s = i ? 12 : 9,
          X = x + Math.sin(b) * s,
          Z = z + Math.cos(b) * s;
        if (biomeAt(X, Z) == 'forest' && dnFreeAt(X, Z)) L.push([X, Z]), (a = b), (x = X), (z = Z), (ok = 1);
      }
      if (!ok) return false;
    }
    dnBody(1);
    d.o.se = season();
    d.L = L;
    d.i = 0;
    elmPath(d);
    toast('あれ？ 地面に、花が さいた 足あとが つづいている……。たどってみよう');
    Snd.play('bell');
  },
  // カナデ: 音の わを たどって、おなじ ふしを かえす
  x_kan(d) {
    const p = dnFind(
      48,
      72,
      (x, z) => biomeAt(x, z) == 'meadow' && dnFreeAt(x, z) && hyp(x - VILLAGE.x, z - VILLAGE.z) > 56,
      120,
    );
    if (!p) return false;
    dnBody(1);
    dnPut(...p);
    d.W = range(4).map(() => {
      const m = new T.Mesh(new T.RingGeometry(0.965, 1, 72).rotateX(-Math.PI / 2), dnGlow('#ffb0d0', 0.6));
      d.g.add(m);
      return m;
    });
    toast('どこからか、歌が きこえる……。広がってくる 音の わの まんなかへ 行ってみよう');
  },
  // オジジ: きりの むこうの 小島
  x_oji(d) {
    const p = dnFind(
      46,
      90,
      (x, z) =>
        height(x, z) < -4 &&
        hyp(x, z) < 570 &&
        [0, 1, 2, 3, 4, 5].every((i) => height(x + Math.cos(i) * 7, z + Math.sin(i) * 7) < -1.5),
      160,
    );
    if (!p) return false;
    ojFree();
    dnBody(0.8);
    ojDress();
    dnPut(...p, 0);
    d.b.visible = true;
    d.P = [
      [3.55, 1.24],
      [3.0, 1.62],
      [2.5, 1.98],
      [1.95, 2.24],
      [1.3, 2.36],
    ].map(([r, h]) => ({ x: p[0], z: p[1], y: h, r }));
    platforms.push(...d.P);
    toast('きりが 出てきた……。沖に、あんな 小島、あったかな？');
    Snd.note(110, 0, 2.2, 0.16, 'sine', 90);
  },
  x_cla(d) {
    dnBody(0.34);
    d.i = (Math.random() * 5) | 0;
    d.ph = 'show';
    d.w = 2.4;
    d.b.visible = true;
  },
};
// モクモの 雲を ならべなおす
function mokDeal(d) {
  d.i = (Math.random() * 6) | 0;
  const o = Math.random() * TAU;
  d.C.forEach((m, i) => {
    const a = o + (i / 6) * TAU,
      r = 9 + ((i * 7) % 3) * 2.4,
      x = PEAK.x + Math.cos(a) * r,
      z = PEAK.z + Math.sin(a) * r;
    m.position.set(x, 0, z);
    m.y0 = 106.2 + ((i * 5) % 4) * 0.9;
  });
  d.lk = 1.2;
}
function elmPath(d) {
  const a = d.i ? d.L[d.i - 1] : [P.pos.x, P.pos.z],
    b = d.L[d.i];
  d.fl = { a, b, t: 0 };
}
const DNT = {
  x_rai(d, dt, t) {
    const p = P.pos;
    d.w -= dt;
    if (d.ph == 'wait') {
      d.R.forEach((r) => (r.visible = false));
      if (d.w > 0) return;
      // 3つの わ。1つだけが ほんもの
      d.S = [];
      for (let i = 0; i < 3; i++) {
        const q =
          dnFind(8, 17, (x, z) => height(x, z) > 0.5 && slopeAt(x, z) < 0.8 && d.S.every((s) => hyp(s[0] - x, s[1] - z) > 9)) ||
          dnFind(6, 18, (x, z) => height(x, z) > 0.4);
        if (!q) return denEnd();
        d.S.push(q);
      }
      d.ph = 'tell';
      d.w = 5.6 - d.n * 0.5;
      d.w0 = d.w;
      Snd.note(120, 0, d.w, 0.07, 'sawtooth', 420);
    }
    const k = 1 - d.w / d.w0;
    d.S.forEach(([x, z], i) => {
      const y = height(x, z) + 0.3,
        s = i ? Math.min(k, 0.42) * (k > 0.7 ? (1 - k) / 0.3 : 1) : k;
      d.R[i].visible = true;
      d.R[i].position.set(x, y, z);
      d.R[i].scale.setScalar(1.2 + Math.sin(t * (6 + s * 26) + i) * 0.12 * (0.4 + s));
      d.R[i].material.opacity = 0.25 + s * 0.75;
      if (Math.random() < dt * (3 + s * 46))
        puff(dnV(x, y, z), 1, i ? ['#8f9cff', '#c8d0ff'] : ['#ffe25a', '#fff'], {
          s: 1.6,
          vy: 1 + s * 4,
          g: 5,
          r: 1.5,
          sz: 0.2 + s * 0.14,
        });
    });
    d.txt = `先まわり ${d.n} / 3`;
    if (d.w > 0) return;
    const [x, z] = d.S[0],
      y = height(x, z);
    dnBolt(dnV(x + 3, y + 34, z + 2), dnV(x, y, z), 0.5, 0.2);
    puff(dnV(x, y + 0.4, z), 50, ['#ffe25a', '#fff', '#8f9af0'], { s: 7, vy: 7, g: 9 });
    Snd.note(1700, 0, 0.14, 0.1, 'sawtooth', 160);
    Snd.note(60, 0, 1.1, 0.24, 'triangle', 30);
    const ok = hyp(p.x - x, p.z - z) < 4.4 || p2near(x, P2.pos.y, z, 4.4);
    d.R.forEach((r) => (r.visible = false));
    d.ph = 'wait';
    d.w = 2;
    if (ok) {
      d.n++;
      if (d.n >= 3) return dnFriend(x + 1.6, z + 1.6);
      dnPut(x + 1.8, z + 1.2);
      d.b.visible = true;
      d.sh = 1;
      toast(d.n == 1 ? 'いた！ なにかが ぴょんと にげた！ あと 2回' : 'また 先まわり できた！ あと 1回');
    } else toast('ちがう わだったみたい。黄色く、どんどん はげしくなる わを さがそう');
  },
  x_mok(d, dt, t) {
    const p = P.pos;
    d.lk -= dt;
    d.C.forEach((m, i) => {
      const me = i == d.i,
        s = me ? 0.75 + d.n * 0.12 : 0;
      // ほかの雲は そろって ゆれ、モクモの雲は ゆっくり ふくらむ
      m.position.y = m.y0 + (me ? Math.sin(t * (1.25 - 0.5 * (1 - d.n * 0.2)) + 1) * 0.18 : Math.sin(t * 1.25) * 0.42);
      const b = me ? 1 + Math.sin(t * 1.3) * (0.1 - d.n * 0.022) : 1;
      m.scale.set(b, b, b);
      Object.assign(d.P[i], { x: m.position.x, z: m.position.z, y: m.position.y + 0.42 });
      if (me && Math.random() < dt * (0.9 - d.n * 0.25))
        puff(dnV(m.position.x, m.position.y + 1, m.position.z), 1, ['#dfe8ff'], { s: 0.2, vy: 0.9, g: -0.1, sz: 0.4, l: 2 });
    });
    d.txt = `ねむっている雲 ${d.n} / 3`;
  },
  x_mir(d, dt, t) {
    const p = P.pos,
      e = hyp(p.x - d.x, p.z - d.z),
      sp = hyp(P.vel.x, P.vel.z);
    // かげは 水面を ゆっくり すべる
    d.a += Math.sin(t * 0.5) * dt * 0.5;
    const v = e < 3 ? 1.5 : 2.6,
      x = d.x + Math.sin(d.a) * v * dt,
      z = d.z + Math.cos(d.a) * v * dt;
    if (height(x, z) < -0.6 && hyp(x, z + 10) < 145) (d.x = x), (d.z = z);
    else d.a += 1.9;
    d.b.position.set(d.x, 0.07, d.z);
    d.b.rotation.set(-Math.PI / 2, 0, d.a);
    d.b.scale.set(1, 1, 0.02);
    d.rg.forEach((r, i) => {
      const k = (t * 0.4 + i / 2) % 1;
      r.position.set(d.x, 0.1, d.z);
      r.scale.setScalar(1 + k * 3);
      r.material.opacity = (1 - k) * 0.6;
    });
    if (e < 3.2 && p.y < 4) {
      d.cal += dt * (sp > 17 ? -0.3 : 1);
      if (Math.random() < dt * 12)
        puff(dnV(d.x, 1 + Math.random() * 1.5, d.z), 1, ['#e6dcff', '#fff', '#bfe4ff'], { s: 0.6, vy: 1, g: 0, l: 1.2 });
    } else d.cal = Math.max(0, d.cal - dt * 0.5);
    const n = 5.5;
    d.txt =
      d.cal > 0.1
        ? 'かげの 上に いよう ' +
          '●'.repeat(Math.min(5, Math.floor((d.cal / n) * 5))) +
          '○'.repeat(5 - Math.min(5, Math.floor((d.cal / n) * 5)))
        : 'かげを おいかけて、上に いよう';
    if (d.cal < n) return;
    d.rg.forEach((r) => (r.visible = false));
    d.b.rotation.set(0, 0, 0);
    d.b.scale.setScalar(1);
    dnFriend(d.x, d.z, 0.25);
  },
  x_elm(d, dt) {
    const f = d.fl,
      p = P.pos;
    // つぎの 足あとまで、花が じゅんに さいていく
    if (f.t < 1) {
      const n0 = Math.floor(f.t * 9);
      f.t = Math.min(1, f.t + dt / 1.5);
      for (let i = n0; i < Math.floor(f.t * 9); i++) {
        const k = (i + 1) / 9,
          x = lerp(f.a[0], f.b[0], k),
          z = lerp(f.a[1], f.b[1], k),
          s = i % 2 ? 0.5 : -0.5;
        elFlower(x + s * 0.7, z + s * 0.4, height(x + s * 0.7, z + s * 0.4), 1.15);
        elFlower(x + s * 0.4, z + s * 0.8, height(x + s * 0.4, z + s * 0.8), 0.9);
        Snd.note(784 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12), 0, 0.2, 0.05);
      }
    }
    if (Math.random() < dt * 9)
      puff(dnV(f.b[0], height(...f.b) + 0.5, f.b[1]), 1, ['#ffe27a', '#ffb0d0', '#fff'], {
        s: 0.6,
        vy: 1.6,
        g: 0,
        l: 1.3,
        r: 0.8,
      });
    d.txt = `花の足あと ${d.i} / ${d.L.length}`;
    if (hyp(p.x - f.b[0], p.z - f.b[1]) > 3.6) return;
    d.i++;
    if (d.i >= d.L.length) return dnFriend(f.b[0] + Math.sin(P.yaw) * 5, f.b[1] + Math.cos(P.yaw) * 5);
    elmPath(d);
  },
  x_kan(d, dt, t) {
    const p = P.pos,
      e = hyp(p.x - d.x, p.z - d.z);
    if (d.sg) return kanGame(d, dt);
    d.W.forEach((m, i) => {
      const k = (t * 0.16 + i / 4) % 1;
      m.position.set(d.x, Math.max(d.y, height(p.x, p.z) * 0.5 + d.y * 0.5) + 1.2, d.z);
      m.scale.setScalar(1 + k * 64);
      m.material.opacity = (1 - k) * 0.75;
    });
    if ((d.w = (d.w || 0) - dt) < 0) {
      // 近いほど 大きく きこえる
      d.w = 2.6;
      [0, 4, 7, 9, 7].forEach((q, i) =>
        Snd.note(880 * 2 ** (q / 12), (Snd.x?.currentTime || 0) + i * 0.16, 0.22, clamp(0.14 - e / 800, 0.03, 0.14)),
      );
    }
    if (Math.random() < dt * 5)
      puff(dnV(d.x, d.y + 1 + Math.random() * 6, d.z), 1, ['#ffb0d0', '#ffe27a', '#8fd0ff'], {
        s: 0.6,
        vy: 2.4,
        g: 0,
        l: 2.2,
        sz: 0.4,
      });
    d.txt = `歌まで ${Math.round(e)}m`;
    if (e < 26) d.b.visible = true;
    d.b.rotation.y = Math.atan2(p.x - d.x, p.z - d.z);
    if (e < 6) {
      if (P.mt) mountOff();
      d.W.forEach((m) => (m.visible = false));
      kanOpen(d);
    }
  },
  x_oji(d, dt, t) {
    d.txt = d.n ? `こんこん ${d.n} / 3` : '';
    // 顔と ひれは 水の中
    const h = d.o.g.children[0].children;
    d.up = d.up || 0;
    h[3].visible = d.up > 0;
    for (const f of h.slice(4, 8)) f.visible = d.up > 0;
    if (S.time > 0.2 && S.time < 0.9 && hyp(P.pos.x - d.x, P.pos.z - d.z) > 12) denEnd('きりが はれたら、小島は きえていた……');
  },
  x_cla(d, dt, t) {
    d.w -= dt;
    const W = wrk;
    if (d.ph == 'show') {
      // クララが つぼに はいる
      const q = W.J[d.i];
      d.b.visible = true;
      d.b.position.set(q.position.x, q.position.y + 0.5 + Math.max(0, Math.min(1, d.w / 1.2)) * 1.4, q.position.z);
      d.b.rotation.y = Math.atan2(P.pos.x - q.position.x, P.pos.z - q.position.z);
      d.txt = 'どの つぼに はいるかな？';
      if (d.w < 0.1) d.b.visible = false;
      if (d.w > 0) return;
      d.ph = 'mix';
      d.m = 4 + d.n * 2;
      d.sw = null;
    }
    if (d.ph == 'mix') {
      d.txt = 'よーく 見て……';
      if (!d.sw) {
        if (d.m-- <= 0) return (d.ph = 'pick'), void toast('クララは どの つぼ？ そばで えらぼう');
        const a = (Math.random() * 5) | 0,
          b = (a + 1 + ((Math.random() * 4) | 0)) % 5;
        d.sw = { a, b, t: 0, A: W.J[a].position.clone(), B: W.J[b].position.clone() };
        Snd.note(330, 0, 0.12, 0.08, 'triangle', 440);
      }
      const s = d.sw;
      s.t = Math.min(1, s.t + dt / (0.85 - d.n * 0.17));
      const k = sstep(0, 1, s.t),
        o = Math.sin(k * Math.PI) * 1.5,
        n = s.B.clone().sub(s.A).setY(0).normalize();
      W.J[s.a].position.lerpVectors(s.A, s.B, k).add(dnV(-n.z * o, Math.sin(k * Math.PI) * 0.5, n.x * o));
      W.J[s.b].position.lerpVectors(s.B, s.A, k).add(dnV(n.z * o, Math.sin(k * Math.PI) * 0.5, -n.x * o));
      if (s.t >= 1) d.sw = null;
      return;
    }
    d.txt = `あてた 数 ${d.n} / 3`;
  },
};
// カナデの ふしを まねる
function kanOpen(d) {
  d.sg = { L: [], n: 3, i: 0, ph: 'play', t: 0.8, q: 0 };
  d.sg.L = range(3).map(() => (Math.random() * 5) | 0);
  const e = document.createElement('div');
  e.id = 'dsg';
  e.innerHTML = `<p>カナデの ふしを、おなじ じゅんで かえそう</p><div>${range(5)
    .map(
      (i) =>
        `<button data-i="${i}" style="--c:${['#ff8fa8', '#ffc24a', '#8fdf8a', '#6fb8f5', '#b79af0'][i]}">${['ド', 'レ', 'ミ', 'ソ', 'ラ'][i]}</button>`,
    )
    .join('')}</div>`;
  $('#hud').append(e);
  for (const b of e.querySelectorAll('button')) b.onclick = () => (b.blur(), kanHit(+b.dataset.i));
  d.txt = '';
}
const kanTone = (i) => {
  Snd.note(523 * 2 ** ([0, 2, 4, 7, 9][i] / 12), 0, 0.45, 0.17);
  const b = document.querySelectorAll('#dsg button')[i];
  if (b) b.classList.add('hit'), setTimeout(() => b.classList.remove('hit'), 260);
  if (DNX)
    puff(dnV(DNX.x, DNX.y + 2.4, DNX.z), 6, [['#ff8fa8', '#ffc24a', '#8fdf8a', '#6fb8f5', '#b79af0'][i], '#fff'], {
      s: 1.6,
      vy: 3,
      g: 1,
      l: 1.2,
    });
};
function kanGame(d, dt) {
  const s = d.sg;
  if (hyp(P.pos.x - d.x, P.pos.z - d.z) > 13) {
    d.sg = null;
    d.W.forEach((m) => (m.visible = true));
    return $('#dsg')?.remove();
  }
  s.t -= dt;
  if (s.ph == 'play' && s.t < 0) {
    if (s.q < s.L.length) kanTone(s.L[s.q++]), (s.t = 0.52);
    else (s.ph = 'you'), (s.i = 0), ($('#dsg p').textContent = `あなたの ばん！（${s.L.length}つの 音）`);
  }
  if (s.ph == 'ok' && s.t < 0) {
    if (s.L.length >= 5) {
      $('#dsg')?.remove();
      return dnFriend(d.x, d.z);
    }
    s.L = range(s.L.length + 1).map(() => (Math.random() * 5) | 0);
    Object.assign(s, { ph: 'play', q: 0, t: 0.4 });
    $('#dsg p').textContent = 'つぎの ふしだよ';
  }
}
function kanHit(i) {
  const s = DNX?.sg;
  if (!s || s.ph != 'you') return;
  kanTone(i);
  if (s.L[s.i] != i) {
    Object.assign(s, { ph: 'play', q: 0, t: 1.1 });
    $('#dsg p').textContent = 'おしい！ もういちど きいてね';
    return Snd.play('no');
  }
  if (++s.i < s.L.length) return;
  Object.assign(s, { ph: 'ok', t: 1 });
  $('#dsg p').textContent = 'せいかい！';
  setTimeout(() => Snd.play('got'), 250);
}
// しずんだ船と つぼ（いつも そこに ある）
function wrkBuild() {
  const g = new T.Group(),
    [X, Z] = WRAT,
    y = height(X, Z),
    { bb, tb, flat, grpAt } = Kata(),
    W1 = '#5f4632',
    W2 = '#9a7650',
    mat = M_('#ffffff', { v: 1, r: 0.95, d: 1 }),
    hull = new T.Mesh(
      merge([
        part(new T.SphereGeometry(1, 34, 16, Math.PI * 0.04, Math.PI * 1.55, Math.PI * 0.5, Math.PI * 0.5), {
          c: '#4a3626',
          t: W2,
          s: [3.1, 3.2, 8.2],
          p: [0, 3.1, 0],
        }),
        ...range(6).map((i) =>
          part(tor(1, 0.05, 6, 22, Math.PI), {
            c: '#4a3626',
            t: W2,
            s: [3.05 * Math.sqrt(1 - ((i - 2.5) / 3.9) ** 2), 3.1 * Math.sqrt(1 - ((i - 2.5) / 3.9) ** 2), 4],
            p: [0, 3.12, (i - 2.5) * 2.05],
            r: [0, 0, Math.PI],
          }),
        ),
        ...range(4).map((i) =>
          part(box(5.2 - Math.abs(i - 1.5) * 0.7, 0.14, 0.9), {
            c: W1,
            t: W2,
            p: [0, 2.7, -4 + i * 1.3],
            r: [0, 0, 0.05 * (i % 2 ? 1 : -1)],
          }),
        ),
      ]),
      mat,
    ),
    L = y < 0 ? -y : 8,
    mast = new T.Mesh(
      merge([
        part(cyl(0.16, 0.3, L + 6.5, 14), { c: W1, t: W2, p: [0, (L + 6.5) / 2 - 0.4, 0] }),
        part(cyl(0.09, 0.11, 4.6, 10), { c: W2, p: [0, L + 3.6, 0], r: [0, 0, Math.PI / 2 + 0.12] }),
        part(cyl(0.62, 0.5, 0.6, 16), { c: W1, t: W2, p: [0, L + 4.9, 0] }),
        part(
          flat(
            [
              [-1.9, 0.1],
              [1.9, -0.25],
              [1.7, -1.5],
              [1.1, -2.2],
              [0.7, -1.6],
              [0.1, -2.6],
              [-0.5, -1.7],
              [-1.1, -2.3],
              [-1.7, -1.4],
            ],
            0.03,
            { b: 0.01 },
          ),
          { c: '#d8cdb4', t: '#fff6e2', p: [0, L + 3.5, 0.08] },
        ),
        part(
          flat(
            [
              [0, 0],
              [1.1, 0.25],
              [0.75, 0.42],
              [1.05, 0.62],
              [0, 0.75],
            ],
            0.03,
            { b: 0.01 },
          ),
          { c: '#e2684a', p: [0.02, L + 5.45, 0] },
        ),
      ]),
      mat,
    );
  hull.position.set(X - 7.5, y - 0.9, Z + 1);
  hull.rotation.set(0.12, 0.35, 0.42);
  mast.position.set(X - 6.4, y - 0.4, Z - 0.5);
  mast.rotation.set(-0.04, 0.4, -0.1);
  hull.castShadow = mast.castShadow = true;
  g.add(hull, mast);
  const J = range(5).map((i) => {
    const m = new T.Mesh(
      merge([
        part(
          new T.LatheGeometry(
            [
              [0, 0],
              [0.42, 0],
              [0.55, 0.16],
              [0.82, 0.66],
              [0.76, 1.12],
              [0.5, 1.4],
              [0.6, 1.56],
              [0.55, 1.6],
              [0.42, 1.44],
              [0.4, 1.2],
            ].map((v) => new T.Vector2(...v)),
            30,
          ),
          { c: '#a8643f', t: '#d99a70' },
        ),
        part(tor(0.8, 0.045, 8, 34), { c: '#3f8fa6', p: [0, 0.72, 0], r: [Math.PI / 2, 0, 0] }),
      ]),
      mat,
    );
    const x = X + Math.sin((i - 2) * 0.42) * 7.6 + 1.5,
      z = Z - Math.cos((i - 2) * 0.42) * 7.6 + 6;
    m.position.set(x, height(x, z) - 0.05, z);
    m.castShadow = true;
    g.add(m);
    return m;
  });
  scene.add(g);
  addCollider(X - 7.5, Z + 1, 2.6, y + 3);
  wrk = { g, J, H: J.map((m) => m.position.clone()) };
}
function stepMeet(dt, t) {
  const p = P.pos,
    dw = dimOf(p.x) ? 999 : hyp(p.x - WRAT[0], p.z - WRAT[1]);
  if (!wrk && dw < 300 && G.playing) wrkBuild();
  if (wrk) {
    wrk.g.visible = dw < 420;
    if (dw < 40 && Math.random() < dt * 2 && !S.book.x_cla) {
      const j = wrk.J[(Math.random() * 5) | 0].position;
      if (p.y < 1) puff(dnV(j.x, j.y + 1.7, j.z), 2, ['#fff', '#bdf3ff'], { s: 0.4, vy: 1.6, g: -1, l: 1.6 });
    }
    if (dw < 60 && !wrk.hi && !S.book.x_cla) (wrk.hi = 1), toast('海から ほばしらが 出ている。……下に、しずんだ船が あるみたい');
  }
  const d = DNX;
  if (!d) {
    if ((dnT -= dt * (fxOn('friend') ? 2.5 : 1)) > 0) return;
    dnT = 5;
    if (
      myth ||
      P.room ||
      P.ride ||
      P.fish ||
      bs ||
      ta ||
      race ||
      placing ||
      tidy ||
      talk.on ||
      panel ||
      shoot ||
      G.mini ||
      G.sky6 ||
      G.fly7 ||
      frozen() ||
      YD ||
      dimOf(p.x) ||
      kanR
    )
      return;
    const L = Object.keys(DNC).filter((k) => P.mt?.k != k && DNC[k]() && (k != 'x_oji' || !oj));
    if (!L.length) return;
    // まだ 会っていない子を さきに
    const nw = L.filter((k) => !S.book[k]),
      k = nw[0] || L[(Math.random() * L.length) | 0];
    if (Math.random() < (nw.length ? 0.34 : 0.05)) denStart(k);
    return;
  }
  d.t += dt;
  if (P.room || P.ride || G.mini || dimOf(p.x) || G.sky6) return denEnd();
  if (d.o && d.st != 'talk') d.o.anim(t);
  if (d.k == 'x_mok' && d.st == 'friend') d.C.forEach((m) => (m.visible = false));
  if (d.st == 'friend') {
    const e = hyp(p.x - d.x, p.z - d.z);
    d.b.rotation.y +=
      Math.atan2(
        Math.sin(Math.atan2(p.x - d.x, p.z - d.z) - d.b.rotation.y),
        Math.cos(Math.atan2(p.x - d.x, p.z - d.z) - d.b.rotation.y),
      ) * Math.min(1, dt * 3);
    if (d.k == 'x_oji') {
      d.up = Math.min(1, (d.up || 0) + dt);
      const h = d.o.g.children[0].children;
      h[3].visible = true;
      for (const f of h.slice(4, 8)) f.visible = true;
      d.b.rotation.y = d.ry;
    }
    if (e > 95) denEnd();
    return;
  }
  if (d.st != 'wild') return;
  const at = { x_mok: [PEAK.x, PEAK.z], x_cla: WRAT }[d.k] || (d.x != null ? [d.x, d.z] : d.S?.[0] || d.fl?.b || [p.x, p.z]);
  if (hyp(p.x - at[0], p.z - at[1]) > (d.k == 'x_oji' ? 150 : d.k == 'x_kan' ? 110 : 62))
    return denEnd('けはいが きえてしまった……。また どこかで 会えるかな');
  if (frozen()) return;
  if (d.k == 'x_rai' && !wet()) return denEnd('雨が やんで、雷の けはいも きえてしまった……');
  if (d.sh && (d.sh -= dt * 1.1) <= 0)
    (d.sh = 0), (d.b.visible = false), puff(dnV(d.x, d.y + 1, d.z), 20, ['#ffe25a', '#fff'], { s: 5, vy: 5 });
  DNT[d.k](d, dt, t);
}
function denNear(c, D) {
  const d = DNX,
    p = P.pos;
  if (oj) {
    if (hyp(p.x - oj.x, p.z - oj.z) < 5 && Math.abs(p.y - oj.y) < 6) {
      const a = oj.g.rotation.y,
        q = (x, z) => [oj.x + Math.cos(a) * x + Math.sin(a) * z, oj.z - Math.sin(a) * x + Math.cos(a) * z],
        [hx, hz] = q(0.68, 0.57),
        [kx, kz] = q(-0.84, -0.5);
      if (S.den.v >= 1) c(hyp(p.x - hx, p.z - hz) + 0.4, `せなかの 野菜を とる（${Math.floor(S.den.v)}こ）`, ojPick);
      c(hyp(p.x - kx, p.z - kz) + 0.6, 'せなかを かざる', () => openPanel('oji'));
      c(2.2, 'オジジと 出発する', () => mountUp('x_oji'));
    }
  }
  if (!d && wrk && !P.mt?.hold) {
    const e = hyp(p.x - WRAT[0], p.z - WRAT[1] - 1);
    if (e < 9 && p.y < -3)
      c(2.4, S.book.x_cla ? 'クララの つぼあてで あそぶ' : 'つぼを のぞく', () => {
        if (denStart('x_cla') !== false) toast('あっ！ つぼに、ちいさな タコが かくれた！');
      });
  }
  if (!d) return;
  if (d.st == 'friend') {
    const e = hyp(p.x - d.x, p.z - d.z),
      r = { x_mok: 8, x_oji: 9 }[d.k] || 5.5;
    if (e < r) c(e * 0.3, 'そっと ふれあう', denMeet);
    return;
  }
  if (d.k == 'x_mok' && d.lk < 0)
    d.C.forEach((m, i) => {
      const e = Math.hypot(p.x - m.position.x, p.y - m.position.y, p.z - m.position.z);
      if (e < 3.8)
        c(e * 0.6, 'つんつん してみる', () => {
          if (i != d.i) {
            puff(m.position, 30, ['#fff', '#8fb4ff'], { s: 4, vy: 2, g: 6 });
            Snd.play('no');
            toast('ただの 雲だった。……ゆっくり ふくらんで、寝息を たてている雲は どれ？');
            return mokDeal(d);
          }
          d.n++;
          Snd.play('got');
          puff(m.position, 40, ['#fff', '#ffe27a'], { s: 5, vy: 3 });
          if (d.n < 3)
            return (
              toast(d.n == 1 ? '「……むにゃ」 この雲だ！ あと 2回、つんつんしよう' : '「……ふわ？」 もう すこしで おきそう！'),
              mokDeal(d)
            );
          for (const q of d.P) platforms.splice(platforms.indexOf(q), 1);
          d.P = [];
          const a = Math.atan2(p.x - PEAK.x, p.z - PEAK.z);
          if (hyp(p.x - PEAK.x, p.z - PEAK.z) > 6)
            (p.x = PEAK.x + Math.sin(a) * 3), (p.z = PEAK.z + Math.cos(a) * 3), (p.y = height(p.x, p.z) + 0.3);
          dnFriend(PEAK.x - Math.sin(a) * 4, PEAK.z - Math.cos(a) * 4);
        });
    });
  if (d.k == 'x_cla' && d.ph == 'pick')
    wrk.J.forEach((j, i) => {
      const e = Math.hypot(p.x - j.position.x, p.y - j.position.y - 0.8, p.z - j.position.z);
      if (e < 4.2)
        c(e * 0.6, 'この つぼ！', () => {
          const ok = i == d.i;
          puff(
            dnV(j.position.x, j.position.y + 1.6, j.position.z),
            40,
            ok ? ['#ffb3a6', '#ffe27a', '#fff'] : ['#3a3358', '#5a5080'],
            { s: 3, vy: 3, g: 0, l: 1.6 },
          );
          Snd.play(ok ? 'got' : 'no');
          if (ok) d.n++;
          if (d.n >= 3) {
            d.b.scale.setScalar(0.8);
            return dnFriend(j.position.x * 0.62 + WRAT[0] * 0.38, j.position.z - 3.4);
          }
          toast(
            ok
              ? d.n == 1
                ? 'あたり！ 「もういっかい！」'
                : 'また あたり！ 「つぎは もっと はやいよ！」'
              : 'はずれ！ すみを かけられちゃった。もういちど',
          );
          d.ph = 'show';
          d.w = 2.4;
        });
    });
  if (d.k == 'x_oji') {
    const e = hyp(p.x - d.x, p.z - d.z);
    if (e < 6.5 && p.y > -1.5)
      c(e * 0.4, 'こんこん たたいてみる', () => {
        d.n++;
        Snd.note(180, 0, 0.14, 0.24, 'triangle', 120);
        setTimeout(() => Snd.note(180, 0, 0.14, 0.24, 'triangle', 120), 190);
        puff(dnV(p.x, p.y + 0.3, p.z), 10, ['#e8cf94', '#fff'], { s: 2, vy: 2 });
        if (d.n < 3) return toast(d.n == 1 ? '……ぶるっ。いま、島が うごいた！？' : '「……ふぉ？」 下の方から、声が きこえた！');
        d.ry = d.b.rotation.y;
        dnFriend(d.x, d.z, 0);
        d.b.rotation.y = d.ry;
        puff(dnV(d.x, 0.5, d.z), 80, ['#fff', '#bdf3ff'], { s: 9, vy: 8, g: 10, r: 4 });
        Snd.play('splash');
      });
  }
}
// デバッグ: すぐに 会える 時間と 場所へ
function denDemo(k) {
  delete S.book[k];
  if (P.mt) mountOff(1);
  denEnd();
  ojFree();
  G.dsnow = 0;
  G.wx = k == 'x_rai' ? 2 : 0;
  S.time = k == 'x_rai' ? 0.68 : k == 'x_oji' ? 0.03 : 0.25;
  const A = { x_cla: [WRAT[0] + 3, WRAT[1] - 9], x_mok: [PEAK.x, PEAK.z], x_mir: [30, -25], x_kan: [30, 170] }[k];
  let a = A;
  if (!a) {
    const ok =
      k == 'x_oji'
        ? (x, z) => height(x, z) > 0.4 && biomeAt(x, z) == 'beach'
        : (x, z) =>
            biomeAt(x, z) == 'forest' &&
            dnFreeAt(x, z) &&
            biomeAt(x + 30, z) == 'forest' &&
            biomeAt(x - 30, z) == 'forest' &&
            biomeAt(x, z + 30) == 'forest' &&
            biomeAt(x, z - 30) == 'forest';
    for (let n = 0; n < 9000 && !a; n++) {
      const f = n * 2.39996,
        r = Math.sqrt(n / 9000) * 560,
        x = Math.cos(f) * r,
        z = Math.sin(f) * r;
      if (ok(x, z)) a = [x, z];
    }
  }
  if (k == 'x_cla') S.abil.dive = 1;
  if (k == 'x_mok') S.abil.warm = 1;
  return {
    a: k == 'x_cla' ? V3(a[0], -4, a[1]) : V3(a[0], Math.max(height(...a), k == 'x_mir' ? -0.4 : -9), a[1]),
    go: () => k != 'x_cla' && range(12).some(() => denStart(k)),
  };
}
