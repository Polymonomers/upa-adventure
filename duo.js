// 二人で同時に遊ぶ: 1つの画面に、うぱを2匹。P2 は 2人目
const P2 = {
  on: false,
  pos: V3(),
  vel: V3(),
  yaw: 0,
  ground: false,
  air: 0,
  jumps: 0,
  swim: false,
  glide: false,
  room: 0,
  far: 0,
  In: { x: 0, y: 0, jump: 0, held: false, dash: false, dive: false },
  near: null,
  h: null,
};
// コントローラー: 1人のときは 1P、2人のときは 1台なら 2P、2台なら 1P と 2P
const GP = [0, 1].map(() => ({ x: 0, y: 0, a: 0, dash: 0, dive: 0, b: [] }));
const pads = () => {
  try {
    return [...(navigator.getGamepads?.() || [])].filter((g) => g && g.connected && g.buttons.length > 3);
  } catch (e) {
    return [];
  }
};
function stepPads(dt) {
  const L = pads(),
    two = P2.on && L.length < 2;
  for (const i of [0, 1]) {
    const q = GP[i],
      g = two ? (i ? L[0] : null) : L[i];
    if (!g || (i && !P2.on)) {
      if (q.x || q.y || q.a || q.dash) Object.assign(q, { x: 0, y: 0, a: 0, dash: 0, dive: 0, b: [] });
      continue;
    }
    const b = g.buttons.map((v) => (v.pressed ? 1 : 0)),
      hit = (n) => b[n] && !q.b[n],
      ax = (n) => (Math.abs(g.axes[n] || 0) < 0.18 ? 0 : g.axes[n]);
    q.x = clamp(ax(0) + (b[15] || 0) - (b[14] || 0), -1, 1);
    q.y = clamp(-ax(1) + (b[12] || 0) - (b[13] || 0), -1, 1);
    q.a = b[0];
    q.dash = b[2] || b[5] || b[7];
    q.dive = b[4] || b[6];
    if (ax(2) || ax(3)) {
      Cam.idle = Cam.zoom = 0;
      Cam.yaw -= ax(2) * dt * 2.4;
      Cam.pitch = clamp(Cam.pitch + ax(3) * dt * 1.6, -0.55, 1.3);
    }
    if (Yume.on && !panel && !talk.on) {
      if (hit(0) || hit(1)) Yume.jump(i);
      q.b = b;
      continue;
    }
    if (hit(0) || hit(1)) {
      if (!G.playing) $('#start').click();
      else if (!$('#get').hidden) $('#get .btn').click();
      else if (talk.on) talk.next?.();
      else if (P.fish && !i) fishPress();
      else if (hit(1)) i ? useP2() : panel || useNear();
      else if (i) P2.In.jump = 0.14;
      else In.jump = 0.14;
    }
    if (!i && P.fish) P.pull = !!b[0];
    if (hit(3) && !talk.on && G.playing) i ? (P2.dance = P2.dance > 0 ? 0 : 5) : mountKey();
    if (hit(8) && G.playing && !talk.on && !panel) awGo();
    if (hit(9) && G.playing && !i) panel ? closePanel() : openPanel('map');
    q.b = b;
  }
}
const p2near = (x, y, z, r) => P2.on && hyp(x - P2.pos.x, y - P2.pos.y, z - P2.pos.z) < r;
function wearP2() {
  const h = P2.h;
  if (!h) return;
  const e = S.duo.eq;
  for (const s in SLOTS) if ((h.eq[s] || null) != (e[s] || null)) h.equip(s, e[s] || (s == 'skin' ? 'mint' : null));
}
function p2snap() {
  P2.pos.set(P.pos.x + Math.cos(P.yaw) * 1.5, P.pos.y + 0.2, P.pos.z - Math.sin(P.yaw) * 1.5);
  if (P.room) {
    const h = HOMES[P.room - 1];
    P2.pos.x = clamp(P2.pos.x, h.x - HW + 0.6, h.x + HW - 0.6);
    P2.pos.z = clamp(P2.pos.z, h.z - HD + 0.6, h.z + HD - 0.6);
  }
  P2.vel.set(0, 0, 0);
  P2.yaw = P.yaw;
  P2.room = P.room;
  P2.bub = 0;
  P2.far = 0;
}
function startDuo() {
  if (P2.on) return;
  if (touch && (VW < 700 || VH < 500) && !pads().length)
    return toast('この画面だと せますぎるみたい。iPadか、コントローラーで あそんでね');
  if (!P2.h) {
    P2.h = new Axolotl();
    scene.add(P2.h.g);
    P2.b = bubble.clone();
    scene.add(P2.b);
    P2.rings = ['#ff6f91', '#2fc4a8'].map((c) => {
      const m = mesh(
        tor(0.5, 0.045, 6, 34).rotateX(Math.PI / 2),
        new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85 }),
      );
      m.castShadow = false;
      scene.add(m);
      return m;
    });
  }
  P2.on = true;
  document.body.classList.add('duo');
  P2.h.g.visible = true;
  wearP2();
  p2snap();
  puff(P2.pos, 40, ['#8fe0c4', '#fff', '#ffe27a'], { s: 4, vy: 4 });
  Snd.play('win');
  toast('2人目の うぱが やってきた！ いっしょに ぼうけんしよう');
  hud();
}
function endDuo() {
  if (!P2.on) return;
  P2.on = false;
  document.body.classList.remove('duo');
  P2.h.g.visible = P2.b.visible = false;
  for (const m of P2.rings) m.visible = false;
  dropStick2();
  P2.In.held = P2.In.dash = false;
  $('#d2d').classList.remove('on');
  hud();
}
// 2人目が「しらべる」: 1人目とおなじことを、2人目のいる場所でする
function p2do(f) {
  const s = P.pos;
  P.pos = P2.pos;
  try {
    return f();
  } finally {
    P.pos = s;
  }
}
const P2NO = /おうちに入る|そとへ出る|もようがえ|つりをする/;
function useP2() {
  if (talk.on) return talk.next?.();
  if (panel || !P2.near) return;
  const n = P2.near;
  P2.near = null;
  p2do(n.f);
}
// 2人目のキー（やじるしキーで移動）
function p2key(c) {
  if (c == 'Enter' || c == 'Numpad0') return (P2.In.jump = 0.14), 1;
  if (c == 'Slash' || c == 'Period' || c == 'NumpadDecimal' || c == 'IntlRo') return useP2(), 1;
}
function p2push(nx, nz, y) {
  const hx = Math.floor(nx / 8) + 200,
    hz = Math.floor(nz / 8) + 200;
  for (let a = -1; a < 2; a++)
    for (let b = -1; b < 2; b++)
      for (const c of HASH.get((hx + a) * 1000 + hz + b) || []) {
        if ((c.rm || 0) != roomNow()) continue;
        const dx = nx - c.x,
          dz = nz - c.z,
          d = hyp(dx, dz),
          R = c.r + 0.38,
          h = height(c.x, c.z);
        if (d < R && y < c.top && y > (c.bot ?? -1e9) && y > h - 3 && (c.top < 1e8 || y < h + 9)) {
          nx = c.x + (dx / (d || 1)) * R;
          nz = c.z + (dz / (d || 1)) * R;
        }
      }
  return dimOf(nx) == 'maze' ? mazeWall(P2.pos, nx, nz) : [nx, nz];
}
function stepDuo(dt, t) {
  stepPads(dt);
  if (!P2.on) return;
  const p = P2.pos,
    v = P2.vel,
    I = P2.In,
    g_ = GP[1],
    h = P2.h,
    busy = talk.on || !!panel || !$('#get').hidden || shoot;
  P2.b.visible = false;
  if (tick % 6 == 3) duoUI();
  P2.dance = Math.max(0, (P2.dance || 0) - dt);
  const end = (a) => {
    h.g.position.copy(p);
    h.g.rotation.y = P2.yaw;
    h.animate(dt, a);
    P2.rings.forEach((m, i) => {
      const o = i ? P2 : P;
      m.visible = !P.ride && !P.mt && !shoot && !dressing() && (i ? P2.ground : P.ground);
      m.position.set(o.pos.x, o.pos.y + 0.07, o.pos.z);
    });
  };
  if (P.ride?.sw && !P.ride.on) {
    // すいぞくかんの 水そう: 2人目も じぶんで およぐ（1人目から 12まで）
    const ix = busy ? 0 : (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0) + I.x + g_.x,
      iy = busy ? 0 : (K.ArrowUp ? 1 : 0) - (K.ArrowDown ? 1 : 0) + I.y + g_.y,
      l = Math.max(1, hyp(ix, iy)),
      c = Math.cos(Cam.yaw),
      s = Math.sin(Cam.yaw),
      e = 1 - Math.exp(-dt * 4);
    v.set(lerp(v.x, ((c * ix - s * iy) / l) * 11, e), 0, lerp(v.z, ((-s * ix - c * iy) / l) * 11, e));
    p.addScaledVector(v, dt);
    let dx = p.x - P.pos.x,
      dz = p.z - P.pos.z,
      d = hyp(dx, dz);
    if (d < 1.3) (dx = d > 0.1 ? (dx / d) * 1.3 : c * 1.3), (dz = d > 0.1 ? (dz / d) * 1.3 : -s * 1.3);
    else if (d > 12) (dx *= 12 / d), (dz *= 12 / d);
    p.x = clamp(P.pos.x + dx, AQ.x - 84, AQ.x + 84);
    p.z = clamp(P.pos.z + dz, AQ.z - 84, AQ.z + 84);
    p.y = lerp(p.y, P.pos.y, e);
    // トンネルの 中には 入らない
    if (Math.abs(p.z - AQ.z) < 38.4 && hyp(p.x - AQ.x, p.y + 0.6 - AQ.y) < 5.4)
      p.y = AQ.y + Math.sqrt(Math.max(0, 29.2 - (p.x - AQ.x) ** 2)) - 0.6;
    const w = hyp(v.x, v.z);
    if (w > 0.6) P2.yaw = Math.atan2(v.x, v.z);
    return end({ speed: w / 9, swim: true, dance: P2.dance > 0 });
  }
  if (P.ride) {
    const bk = P.ride.bal ? 1.15 : 1.1;
    p.set(P.pos.x - Math.sin(P.yaw) * bk, P.pos.y, P.pos.z - Math.cos(P.yaw) * bk);
    P2.yaw = P.yaw;
    v.set(0, 0, 0);
    return end({ speed: P.ride.sw ? 0.6 : 0, swim: !!P.ride.sw, dance: P.dance > 0 });
  }
  if (P2.toss && p2Toss(dt)) return end({ speed: 0, air: P2.toss && !P2.toss.ok, dance: !!P2.toss?.ok });
  if (P.mt) {
    // 二人のり
    p.copy(P.pos);
    P2.yaw = P.yaw;
    v.copy(P.vel);
    end({ speed: 0, dance: P2.dance > 0 });
    seat(h.g, 1);
    return;
  }
  if (P2.room != (P.room || 0)) p2snap();
  const sx = P.pos.x - p.x,
    sy = P.pos.y - p.y,
    sz = P.pos.z - p.z,
    sep = hyp(sx, sy, sz);
  // はなれすぎたら、あわに入って 1人目のところへ
  if (!P2.bub && (sep > 26 || (sep > 9 && p.y < P.pos.y - 14)) && (P2.far += dt) > 0.5) {
    P2.bub = 1;
    Snd.play('dbl');
  } else if (sep <= 26) P2.far = 0;
  if (P2.bub) {
    if (sep > 300) p2snap();
    const k = Math.min(1, (dt * Math.max(30, sep * 2.2)) / Math.max(sep, 0.01));
    p.x += sx * k;
    p.y += (sy + 1.2) * k;
    p.z += sz * k;
    v.set(0, 0, 0);
    P2.yaw += dt * 5;
    P2.ground = false;
    if (sep < 2.6) {
      P2.bub = 0;
      P2.far = 0;
      p2snap();
      puff(p, 16, ['#bdf3ff', '#fff'], { s: 3 });
    }
    end({ speed: 0, glide: true, air: true, vy: 0 });
    P2.b.visible = true;
    P2.b.position.set(p.x, p.y + 0.85, p.z);
    P2.b.scale.setScalar(1.5);
    return;
  }
  let ix = 0,
    iy = 0;
  if (!busy) {
    ix = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0) + I.x + g_.x;
    iy = (K.ArrowUp ? 1 : 0) - (K.ArrowDown ? 1 : 0) + I.y + g_.y;
  }
  const l = hyp(ix, iy);
  if (l > 1) (ix /= l), (iy /= l);
  const mag = Math.min(l, 1),
    dash = S.abil.dash && (K.ShiftRight || I.dash || g_.dash) && mag > 0.1,
    hold = !busy && (K.Enter || K.Numpad0 || I.held || g_.a),
    want = !busy && I.jump > 0,
    g0 = ground(p.x, p.z, p.y),
    was = P2.swim;
  I.jump -= dt;
  P2.swim = g0 < -0.85 && p.y < -0.35 && !swIn(p.x, p.z);
  let sp = P2.swim ? (dash ? 11.5 : 7) * (fxOn('swim') ? 1.45 : 1) : P2.glide ? 12.5 : dash ? 14.5 : 7.8;
  const surf = P2.swim && dash && S.abil.surf && p.y > -1.1 && !I.dive && !g_.dive;
  if (surf) sp = 22;
  if ((P.cold || P.hot) && !fxOn('warm')) sp *= 0.32;
  if (fxOn('speed')) sp *= 1.25;
  const fx_ = -Math.sin(Cam.yaw),
    fz = -Math.cos(Cam.yaw),
    tx = (fx_ * iy - fz * ix) * sp,
    tz = (fz * iy + fx_ * ix) * sp,
    k = 1 - Math.exp(-dt * (P2.ground ? 13 : P2.swim ? 5 : 4.5));
  v.x = lerp(v.x, tx, k);
  v.z = lerp(v.z, tz, k);
  if (mag > 0.05) {
    P2.dance = 0;
    const d = ((Math.atan2(tx, tz) - P2.yaw + Math.PI * 7) % TAU) - Math.PI;
    P2.yaw += d * (1 - Math.exp(-dt * 11));
  }
  P2.air = P2.ground || P2.swim ? 0 : P2.air + dt;
  P2.glide = false;
  const ju = fxOn('jump') ? 1.2 : 1;
  if (P2.swim) {
    const dv = S.abil.dive && !busy && (K.ControlRight || I.dive || g_.dive),
      top = p.y > -1.1;
    P2.jumps = 0;
    if (!was && v.y < -3) Snd.play('splash'), puff(V3(p.x, 0, p.z), 20, ['#fff', '#bdf3ff'], { s: 3.5, vy: 5, g: 10 });
    let ty = 0;
    if (dv) ty = -6;
    else if (hold && !top) ty = 6;
    else if (top) ty = (-0.52 + Math.sin(t * 2 + 1) * 0.04 - p.y) * 6;
    v.y = lerp(v.y, ty, 1 - Math.exp(-dt * 6));
    if (want && top && !dv) {
      v.y = 9.2;
      p.y = -0.3;
      I.jump = 0;
      Snd.play('splash');
    }
  } else {
    if (want && P2.air < 0.13 && !P2.jumps) {
      v.y = 9.8 * ju;
      P2.jumps = 1;
      I.jump = 0;
      P2.air = 0.2;
      P2.ground = false;
      h.sqv = 3.2;
      Snd.play('jump');
    } else if (want && S.abil.dbl && P2.jumps < (S.abil.cjump ? 3 : 2) && P2.air > 0.13) {
      v.y = 10 * ju;
      P2.jumps = Math.max(P2.jumps, 1) + 1;
      I.jump = 0;
      h.sqv = 3.5;
      Snd.play('dbl');
      puff(p, 14, ['#8be8ff', '#fff'], { s: 2.4, vy: 0.5, y: 0.2 });
    }
    v.y -= (v.y > 0 && !hold ? 34 : 25) * (P.biome == 'moon' ? 0.36 : 1) * dt;
    if (S.abil.glide && hold && v.y < 0 && !P2.ground && P2.air > 0.2) {
      P2.glide = true;
      v.y = Math.max(v.y, -1.7);
    }
    v.y = Math.max(v.y, -32);
    if (P2.glide || (P2.air > 0.1 && S.abil.glide && hold))
      for (const d of drafts)
        if (hyp(p.x - d.x, p.z - d.z) < d.r + 0.6 && p.y > d.y - 2 && p.y < d.top) {
          v.y = lerp(v.y, 13, 1 - Math.exp(-dt * 5));
          P2.glide = true;
        }
  }
  let nx = p.x + v.x * dt,
    nz = p.z + v.z * dt;
  if (P.room) {
    const q = HOMES[P.room - 1];
    nx = q.x + clamp(nx - q.x, 0.5 - HW, HW - 0.5);
    nz = q.z + clamp(nz - q.z, 0.5 - HD, HD - 0.5);
    if (P.fl == 2) ([nx, nz] = midPush(nx - q.x, nz - q.z)), (nx += q.x), (nz += q.z);
    [nx, nz] = stairPush(p.x, p.z, nx, nz);
    if (q.tt) ([nx, nz] = ttPush(nx - q.x, nz - q.z)), (nx += q.x), (nz += q.z);
  }
  if (wt) [nx, nz] = wtPush(p, nx, nz);
  if (cutS) [nx, nz] = swPush(p, nx, nz);
  [nx, nz] = p2push(nx, nz, p.y);
  const g1 = ground(nx, nz, p.y),
    run = hyp(nx - p.x, nz - p.z);
  if (P2.ground && g1 - g0 > run * 1.35 + 0.02 && g1 - g0 > 0.12) {
    v.x *= 0.3;
    v.z *= 0.3;
  } else if (!(!P2.ground && !P2.swim && g1 > p.y + 0.9)) {
    p.x = nx;
    p.z = nz;
  }
  const g = ground(p.x, p.z, p.y),
    wg = P2.ground,
    mn = P2.swim ? g + 0.12 : g;
  p.y += v.y * dt;
  if (p.y <= mn || (wg && !P2.swim && v.y <= 0 && p.y - g < 0.45)) {
    if (!wg && !P2.swim && v.y < -7) h.sqv = -Math.min(5, -v.y * 0.28);
    p.y = mn;
    v.y = P2.swim ? Math.max(0, v.y) : 0;
    P2.ground = !P2.swim;
    P2.jumps = 0;
    if (P2.ground)
      for (const q of platforms)
        if (q.bo && skyOn() && hyp(p.x - q.x, p.z - q.z) < q.r && Math.abs(p.y - q.y) < 0.3)
          (v.y = 26), (P2.ground = false), (P2.air = 0.2), Snd.play('dbl');
  } else P2.ground = false;
  const hs = hyp(v.x, v.z);
  if (P2.swim && p.y > -1.1 && hs > 3 && Math.random() < 0.35)
    puff(V3(p.x, 0.02, p.z), 1, ['#fff'], { s: 1, vy: 1.4, g: 6, sz: 0.14 });
  const tr = ITEMS[S.duo.eq.trail]?.trail;
  if (tr && hs > 2 && Math.random() < dt * 16) trailPuff(p, S.duo.eq.trail, P2.yaw);
  end({
    speed: surf ? 0 : P2.swim ? hs / 9 : hs / 8.5,
    air: !P2.ground && !P2.swim && P2.air > 0.08,
    swim: P2.swim && !surf,
    glide: P2.glide,
    dance: P2.dance > 0,
    vy: v.y,
    light: P.light,
  });
  if (P2.glide) {
    P2.b.visible = true;
    P2.b.position.set(p.x, p.y + 0.85, p.z);
    P2.b.scale.setScalar(1.45 + Math.sin(t * 5) * 0.04);
  }
}
// 二人それぞれの「しらべる」ボタン
function duoUI() {
  const busy = talk.on || !!panel || !$('#get').hidden || shoot || P.ride || P.mt || P2.bub;

  const n = busy || P.fish || placing || tidy ? null : p2do(findNear);
  P2.near = n && !P2NO.test(n.t) ? n : null;
  const e = $('#d2a'),
    a = $('#d1a');
  e.hidden = !P2.near;
  if (P2.near) e.textContent = P2.near.t;
  a.hidden = !near;
  if (near) a.textContent = near.t;
  const q = $('#prompt2');
  q.hidden = !P2.near || touch;
  if (P2.near) q.lastChild.textContent = P2.near.t;
  const sk = skillName(),
    era = onUro() && canEra();
  $('#d1c').hidden = !canDive() && !sk;
  $('#d1c').textContent = sk || 'もぐる';
  $('#d1l').hidden = era ? false : !S.abil.light || !$('#d1c').hidden;
  $('#d1l').textContent = era ? '時を\nとめる' : 'ひかり';
  $('#d1l').classList.toggle('on', !era && !!P.light);
  $('#d2c').hidden = !(P2.swim && S.abil.dive);
  $('#d1d').hidden = $('#d2d').hidden = !S.abil.dash;
}
// カメラは二人のまんなか。はなれるほど引く
const duoCam = () => P2.on && !placing && !tidy && !P.mt && !P.ride && !P.fish && !shoot && !dressing() && !talk.on && !P2.bub;
const duoSep = () => hyp(P.pos.x - P2.pos.x, P.pos.z - P2.pos.z) + Math.abs(P.pos.y - P2.pos.y) * 0.8;

// ---- 2人目のスティックとボタン ----
let stick2 = null;
function dropStick2() {
  stick2 = null;
  P2.In.x = P2.In.y = 0;
  $('#stick2 i').style.transform = '';
  $('#stick2').removeAttribute('style');
}
function bindDuo(hold) {
  hold(
    '#d1j',
    () => ((In.jump = 0.14), (In.held = true)),
    () => (In.held = false),
  );
  hold(
    '#d2j',
    () => ((P2.In.jump = 0.14), (P2.In.held = true)),
    () => (P2.In.held = false),
  );
  hold(
    '#d1c',
    () => (In.dive = true),
    () => (In.dive = false),
  );
  hold(
    '#d2c',
    () => (P2.In.dive = true),
    () => (P2.In.dive = false),
  );
  $('#d1l').onclick = () => (onUro() && canEra() ? toggleHold() : light());
  $('#d1d').onclick = () => $('#bd').click();
  $('#d2d').onclick = () => $('#d2d').classList.toggle('on', (P2.In.dash = !P2.In.dash));
  $('#d1a').onclick = () => useNear();
  $('#d2a').onclick = $('#prompt2').onclick = useP2;
}
let dslot = 'skin';
MORE.duo = (b) => {
  const e = S.duo.eq,
    how = touch
      ? '画面の左がわが 1人目（ピンク）、右がわが 2人目（みどり）。それぞれのスティックと「ジャンプ」で うごけます。カメラは、画面の上のほうを なぞってね。'
      : '1人目は W A S D と Space と E、2人目は やじるしキーと Enter（ジャンプ）と「/」（しらべる）、右Shift（ダッシュ）。';
  b.innerHTML = `<h2>ふたりで あそぶ</h2><button class="btn ${P2.on ? 'sub' : ''}" id="duob">${P2.on ? 'ひとりに もどる' : '2人目を よぶ'}</button><p>${how}</p><p>Bluetoothのコントローラーも使えます。1台なら 2人目、2台なら 1人目と2人目になります。${pads().length ? `（いま ${pads().length}台 つながっています）` : ''}</p><p>しんじゅ・タスク・持ちものは 二人でいっしょ。はなれすぎると、2人目が あわに入って とんできます。</p><h2>2人目の きせかえ</h2><div class="slots">${Object.entries(
    SLOTS,
  )
    .map(([k, n]) => `<button data-s="${k}" aria-pressed="${k == dslot}">${n}</button>`)
    .join(
      '',
    )}</div><div class="grid">${dslot == 'skin' ? '' : `<button class="it" data-i="" aria-pressed="${!e[dslot]}"><canvas width="8" height="8"></canvas>なし</button>`}${Object.entries(
    ITEMS,
  )
    .filter(([k, i]) => i.s == dslot && (S.items[k] || k == 'mint'))
    .map(
      ([k, i]) =>
        `<button class="it" data-i="${k}" aria-pressed="${e[dslot] == k}"><canvas data-t="${k}" width="160" height="160"></canvas>${esc(i.n)}</button>`,
    )
    .join('')}</div>`;
  duoGames(b);
  $('#duob').onclick = () => (P2.on ? endDuo() : startDuo(), P2.on ? closePanel() : redraw());
  for (const q of b.querySelectorAll('[data-s]')) q.onclick = () => ((dslot = q.dataset.s), Snd.play('ui'), redraw());
  for (const q of b.querySelectorAll('[data-i]'))
    q.onclick = () => {
      const k = q.dataset.i;
      if (k) e[dslot] = k;
      else delete e[dslot];
      wearP2();
      if (P2.h) P2.h.sqv = 3;
      Snd.play('ui');
      save();
      redraw();
    };
  thumbQ = [...b.querySelectorAll('[data-t]')];
};
