// 子どもがおどろく大きな魚・深海魚と、衣装のお気に入り
const FISHG = {
  // 頭のあかりで さそう、チョウチンアンコウ
  angler: (a, b) => [
    part(sph(0.5, 22, 16), { c: b, t: a, s: [0.92, 0.86, 1.1] }),
    part(sph(0.36, 16, 10), { c: '#2a1220', p: [0, -0.04, 0.42], s: [1.02, 0.62, 0.6] }),
    ...range(11).flatMap((i) => {
      const w = -1.15 + i * 0.23;
      return [1, -1].map((u) =>
        part(cone(0.03, 0.17, 5), {
          c: '#fffbe6',
          p: [Math.sin(w) * 0.36, -0.03 + u * 0.17, 0.42 + Math.cos(w) * 0.2],
          r: [u > 0 ? Math.PI : 0, 0, 0],
        }),
      );
    }),
    ...LR((s) => [
      part(sph(0.1, 10, 8), { c: '#f6ffd0', k: 1.2, p: [s * 0.27, 0.27, 0.34] }),
      part(sph(0.05, 8, 6), { c: '#181018', p: [s * 0.3, 0.29, 0.42] }),
      part(sph(0.2, 10, 8), { c: a, p: [s * 0.46, -0.12, -0.12], r: [0, s * 0.6, 0], s: [0.2, 0.8, 1] }),
    ]),
    ...limb([0, 0.4, 0.12], [0, 0.72, 0.34], 0.03, 0.02, a),
    ...limb([0, 0.72, 0.34], [0, 0.66, 0.66], 0.02, 0.015, a),
    part(sph(0.1, 12, 9), { c: '#fff6a0', t: '#ffffff', k: 2.4, p: [0, 0.62, 0.7] }),
    part(cone(0.3, 0.42, 5), { c: a, p: [0, 0, -0.68], r: [Math.PI / 2, 0, 0], s: [0.22, 1, 1] }),
    ...range(9).map((i) =>
      part(cone(0.035, 0.12, 5), { c: a, p: [Math.sin(i * 2.4) * 0.34, 0.2 + (i % 3) * 0.09, -0.4 + (i % 4) * 0.12] }),
    ),
  ],
  // 10本のうで、ダイオウイカ
  kraken: (a, b) => [
    part(sph(0.4, 20, 14), { c: b, t: a, p: [0, 0, 0.9], s: [0.62, 0.62, 2.1] }),
    ...LR((s) => [
      part(cone(0.42, 0.8, 4), { c: a, p: [s * 0.24, 0, 1.42], r: [Math.PI / 2, 0, -s * 0.35], s: [1, 1, 0.14] }),
      part(sph(0.17, 14, 10), { c: '#fffbe6', p: [s * 0.23, 0.02, 0.05] }),
      part(sph(0.095, 10, 8), { c: '#16101c', p: [s * 0.33, 0.03, 0.05] }),
      part(sph(0.03, 6, 5), { c: '#fff', k: 1.5, p: [s * 0.41, 0.08, 0.1] }),
      // 長い2本の うで
      ...range(9).map((i) =>
        part(sph(0.055, 7, 5), { c: a, p: [s * (0.14 + Math.sin(i * 0.8) * 0.16), -0.05, -0.2 - i * 0.24], s: [1, 1, 2.3] }),
      ),
      part(sph(0.14, 10, 8), { c: a, t: b, p: [s * 0.2, -0.05, -2.36], s: [0.8, 0.5, 1.9] }),
      ...range(5).map((i) => part(sph(0.03, 6, 4), { c: '#fff0ea', p: [s * 0.2, -0.12, -2.56 + i * 0.1] })),
    ]),
    part(sph(0.3, 14, 10), { c: a, p: [0, 0, 0.02], s: [0.95, 0.85, 0.9] }),
    ...range(8).flatMap((i) => {
      const w = (i / 8) * TAU;
      return range(7).map((q) =>
        part(sph(0.085 - q * 0.009, 7, 5), {
          c: q % 2 ? b : a,
          p: [Math.cos(w) * (0.15 + q * 0.045 + Math.sin(q + i) * 0.03), Math.sin(w) * (0.13 + q * 0.03), -0.2 - q * 0.17],
          s: [1, 1, 1.7],
        }),
      );
    }),
  ],
  // もようの うつくしい、ジンベエザメ
  whale: (a, b) => [
    part(sph(0.5, 24, 16), { c: b, t: a, s: [0.85, 0.7, 2.2] }),
    part(sph(0.3, 14, 8), { c: '#e8f2f6', p: [0, -0.04, 0.98], s: [1.25, 0.3, 0.4] }),
    part(sph(0.24, 14, 8), { c: '#23304a', p: [0, 0, 1.05], s: [1.35, 0.14, 0.3] }),
    ...LR((s) => [
      part(sph(0.045, 8, 6), { c: '#141822', p: [s * 0.36, 0.02, 0.82] }),
      part(cone(0.3, 0.8, 4), { c: a, p: [s * 0.62, -0.16, 0.35], r: [0, 0, -s * 1.9], s: [1, 1, 0.2] }),
    ]),
    part(cone(0.26, 0.5, 4), { c: a, p: [0, 0.5, -0.12], r: [-0.4, 0, 0], s: [0.2, 1, 1] }),
    part(cone(0.24, 0.72, 4), { c: a, p: [0, 0.3, -1.25], r: [-0.7, 0, 0], s: [0.2, 1, 1] }),
    part(cone(0.18, 0.42, 4), { c: a, p: [0, -0.17, -1.2], r: [Math.PI + 0.7, 0, 0], s: [0.2, 1, 1] }),
    ...range(13).map((i) => {
      const u = i / 13,
        w = (i * 2.4) % 2.6,
        z = 0.95 - u * 1.8,
        r = Math.sqrt(Math.max(0.05, 1 - (z / 1.1) ** 2));
      return part(sph(0.055, 14, 10), {
        c: '#dcecf4',
        p: [Math.sin(w - 1.3) * 0.395 * r, 0.02 + Math.cos(w - 1.3) * 0.315 * r, z],
      });
    }),
  ],
  // 横にひろい頭、シュモクザメ
  hammer: (a, b) => [
    part(sph(0.42, 20, 14), { c: b, t: a, s: [0.7, 0.72, 2.1] }),
    part(sph(0.3, 16, 8), { c: a, p: [0, 0.02, 0.95], s: [2.2, 0.36, 0.62] }),
    ...LR((s) => [
      part(sph(0.07, 8, 6), { c: '#fff', p: [s * 0.64, 0.03, 0.98] }),
      part(sph(0.045, 8, 6), { c: '#141822', p: [s * 0.69, 0.03, 1.01] }),
      part(cone(0.22, 0.62, 4), { c: a, p: [s * 0.46, -0.14, 0.24], r: [0, 0, -s * 1.95], s: [1, 1, 0.2] }),
    ]),
    ...range(7).map((i) => part(cone(0.03, 0.09, 4), { c: '#fff', p: [-0.18 + i * 0.06, -0.13, 0.86], r: [Math.PI, 0, 0] })),
    part(cone(0.24, 0.72, 4), { c: a, p: [0, 0.5, 0.1], r: [-0.35, 0, 0], s: [0.2, 1, 1] }),
    part(cone(0.2, 0.8, 4), { c: a, p: [0, 0.32, -1.05], r: [-0.7, 0, 0], s: [0.2, 1, 1] }),
    part(cone(0.14, 0.4, 4), { c: a, p: [0, -0.15, -1], r: [Math.PI + 0.7, 0, 0], s: [0.2, 1, 1] }),
  ],
  // 耳でおよぐ、メンダコ
  dumbo: (a, b) => [
    part(sph(0.42, 20, 14), { c: a, t: b, p: [0, 0.1, 0], s: [1, 0.86, 1] }),
    part(cyl(0.5, 0.68, 0.2, 20), { c: a, p: [0, -0.18, 0] }),
    ...range(8).map((i) =>
      part(sph(0.13, 9, 6), { c: b, p: [Math.cos(i * 0.785) * 0.6, -0.26, Math.sin(i * 0.785) * 0.6], s: [1, 0.6, 1] }),
    ),
    ...LR((s) => [
      part(sph(0.17, 10, 8), { c: b, p: [s * 0.4, 0.38, 0], r: [0, 0, -s * 0.7], s: [0.5, 1.2, 0.9] }),
      part(sph(0.085, 10, 8), { c: '#fff', p: [s * 0.17, 0.12, 0.37] }),
      part(sph(0.055, 8, 6), { c: '#1f1a2b', p: [s * 0.18, 0.12, 0.43] }),
    ]),
  ],
  // 赤いひれの、リュウグウノツカイ
  oar: (a, b) => [
    ...range(20).map((i) => {
      const u = i / 19;
      return part(sph(0.17 * (1 - u * 0.75), 10, 8), {
        c: a,
        t: b,
        p: [Math.sin(i * 0.55) * 0.09, Math.cos(i * 0.5) * 0.04, 1.4 - i * 0.16],
        s: [0.34, 1.15, 0.8],
      });
    }),
    ...range(20).map((i) =>
      part(cone(0.07, 0.2, 4), {
        c: '#ff4a5a',
        t: '#ff9aa0',
        p: [Math.sin(i * 0.55) * 0.09, 0.2 * (1 - i / 26) + 0.03, 1.4 - i * 0.16],
        s: [0.25, 1, 1],
      }),
    ),
    ...range(5).map((i) =>
      part(cone(0.035, 0.75 - i * 0.08, 4), {
        c: '#ff4a5a',
        p: [0, 0.48 - i * 0.03, 1.34 - i * 0.1],
        r: [-0.2 - i * 0.16, 0, 0],
        s: [0.5, 1, 1],
      }),
    ),
    ...LR((s) => [
      part(sph(0.07, 10, 8), { c: '#fff', p: [s * 0.06, 0.05, 1.46] }),
      part(sph(0.045, 8, 6), { c: '#1f1a2b', p: [s * 0.1, 0.05, 1.48] }),
      ...limb([s * 0.05, -0.12, 1.3], [s * 0.22, -0.62, 1.02], 0.018, 0.012, '#ff4a5a'),
      part(sph(0.05, 8, 6), { c: '#ff4a5a', p: [s * 0.22, -0.64, 1.01] }),
    ]),
  ],
  // ぐるぐる貝の、オウムガイ
  nauti: (a, b) => [
    ...range(24).map((i) => {
      const u = 1 - i / 26,
        w = i * 0.36 - 0.4;
      return part(sph(0.3 * u + 0.04, 12, 9), {
        c: i % 3 ? '#fff6e6' : a,
        t: i % 3 ? '#ffffff' : b,
        p: [0, Math.sin(w) * 0.42 * u + 0.06, -Math.cos(w) * -0.42 * u - 0.12],
        s: [0.85, 1, 1],
      });
    }),
    ...range(12).map((i) =>
      part(new T.CapsuleGeometry(0.03, 0.26, 2, 6), {
        c: '#ffd9c0',
        p: [Math.cos(i * 0.52) * 0.13, -0.08 + Math.sin(i * 0.52) * 0.13, 0.62],
        r: [Math.PI / 2 + Math.sin(i * 0.52) * 0.5, 0, -Math.cos(i * 0.52) * 0.5],
      }),
    ),
    ...LR((s) => [
      part(sph(0.08, 10, 8), { c: '#fff', p: [s * 0.24, 0.02, 0.42] }),
      part(sph(0.04, 8, 6), { c: '#1f1a2b', p: [s * 0.3, 0.02, 0.45] }),
    ]),
  ],
  // よろいの頭、ダンクルオステウス
  dunk: (a, b) => [
    part(sph(0.5, 20, 14), { c: b, t: a, p: [0, 0, -0.25], s: [0.8, 0.85, 1.6] }),
    part(sph(0.52, 10, 7), { c: '#8a8f8a', t: '#c4c0a4', p: [0, 0.02, 0.45], s: [0.95, 0.98, 0.85] }),
    part(sph(0.34, 14, 8), { c: '#3a1520', p: [0, -0.16, 0.72], s: [1.05, 0.55, 0.7] }),
    ...LR((s) => [
      part(cone(0.11, 0.34, 4), { c: '#fffbe6', p: [s * 0.14, -0.06, 0.95], r: [Math.PI, 0, 0] }),
      part(cone(0.1, 0.28, 4), { c: '#fffbe6', p: [s * 0.15, -0.36, 0.92] }),
      part(tor(0.12, 0.035, 8, 18), { c: '#6f746f', p: [s * 0.42, 0.14, 0.66], r: [0, s * 1.1, 0] }),
      part(sph(0.09, 10, 8), { c: '#ffd84d', p: [s * 0.43, 0.14, 0.66] }),
      part(sph(0.05, 8, 6), { c: '#1f1a2b', p: [s * 0.49, 0.14, 0.7] }),
      part(cone(0.22, 0.6, 4), { c: a, p: [s * 0.5, -0.22, 0.02], r: [0, 0, -s * 2], s: [1, 1, 0.2] }),
    ]),
    part(cone(0.26, 0.6, 4), { c: a, p: [0, 0.48, -0.4], r: [-0.4, 0, 0], s: [0.2, 1, 1] }),
    part(cone(0.3, 0.7, 4), { c: a, t: b, p: [0, 0.05, -1.2], r: [-Math.PI / 2, 0, 0], s: [0.2, 1, 1.2] }),
  ],
};
Object.assign(FISH, {
  chouchin: [
    'チョウチンアンコウ',
    'sea ruin',
    'n',
    '',
    '',
    3,
    [40, 120],
    '#4a3a5a',
    '#7a5f7a',
    'angler',
    '夜の海の、ふかいところで 光っている',
  ],
  daiou: [
    'ダイオウイカ',
    'sea',
    'n',
    '',
    '',
    4,
    [600, 1300],
    '#e8503f',
    '#ffb8a0',
    'kraken',
    '夜の海の底から、うでが のびてくる……',
  ],
  jinbei: [
    'ジンベエザメ',
    'sea south',
    'd',
    '',
    '',
    4,
    [500, 1200],
    '#3f6f9a',
    '#cfe4ee',
    'whale',
    '昼の海を、ゆうゆうと およぐ 大きな水玉',
  ],
  shumoku: [
    'シュモクザメ',
    'south',
    '',
    '',
    '',
    3,
    [180, 380],
    '#7a8a9a',
    '#e4ecf0',
    'hammer',
    'にじの島の海に、トンカチみたいな頭',
  ],
  mendako: ['メンダコ', 'sea ruin', 'n', '', '', 2, [15, 30], '#ff7a5a', '#ffc0a0', 'dumbo', '夜の海で、耳をぱたぱた'],
  tsukai: ['リュウグウノツカイ', 'sea', '', 'r', '', 4, [300, 800], '#c9d6e4', '#ffffff', 'oar', '雨の日の海に、赤いかんむり'],
  oumu: [
    'オウムガイ',
    'south ruin',
    'n',
    '',
    '',
    2,
    [15, 26],
    '#c4603a',
    '#e89a6a',
    'nauti',
    '夜のにじの島に、むかしのままの すがたで',
  ],
});
// つったとき、画面がゆれるほど おどろく魚
const WOW = {
  daiou: 'で、でたーーっ！！',
  jinbei: 'でっっかーーい！！',
  chouchin: 'うわっ！ 光ってる！',
  shumoku: 'サ、サメだーーっ！！',
  tsukai: 'まぼろしの魚だ！！',
  dunkle: 'ガブッ！！ かせき魚だーーっ！！',
};
function wow(f) {
  if (!WOW[f.k] && !f.g) return;
  fmsg('');
  $('#toast').innerHTML = '';
  toast(f.g ? (f.g > 1 ? `な、なにこれーー！！ ${f.cm}cm の ${FISH[f.k][0]}！？` : `でっっっかい！！ ${f.cm}cm！`) : WOW[f.k]);
  f.shake = 1.1;
  Snd.note(70, 0, 0.9, 0.3, 'sawtooth', 36);
  Snd.note(140, 0.02, 0.5, 0.12, 'square', 50);
  hero.sqv = -9;
  puff(f.m.position, 90, ['#fff', '#bdf3ff', '#ffe27a'], { s: 12, vy: 8, g: 7, r: 2.4, l: 1.5 });
}

// ---- 見た目のお気に入り ----
const FAVN = 8;
const SETS = Object.keys(SLOTS);
const eqNow = () => Object.fromEntries(SETS.filter((s) => S.eq[s]).map((s) => [s, S.eq[s]]));
const sameEq = (e) => SETS.every((s) => (S.eq[s] || null) == (e[s] || null));
function useFav(i) {
  const f = S.fav[i];
  if (!f) return;
  for (const s of SETS) S.eq[s] = S.items[f.eq[s]] ? f.eq[s] : s == 'skin' ? S.eq.skin || 'pink' : null;
  wearAll();
  hero.sqv = 4;
  puff(V3(P.pos.x, P.pos.y + 0.9, P.pos.z), 34, RB, { s: 3.5, vy: 4 });
  Snd.play('got');
  save();
}
const favBar = () =>
  `<h2>おきにいり <small>1タップで きがえ</small></h2><div class="favs">${S.fav
    .map(
      (f, i) =>
        `<div class="fv" aria-pressed="${sameEq(f.eq)}"><button data-fv="${i}"><canvas data-fs="${i}" width="160" height="160"></canvas></button><input class="nm" data-fn="${i}" type="text" maxlength="8" value="${esc(f.n)}" aria-label="セットの名前" autocomplete="off"><button class="fx" data-fx="${i}" aria-label="けす">×</button></div>`,
    )
    .join('')}${S.fav.length < FAVN ? '<button class="fv add" id="fadd"><b>＋</b>いまの見た目を とうろく</button>' : ''}</div>`;
function bindFav(b) {
  const on = (q, f) => b.querySelectorAll(q).forEach((e) => (e.onclick = () => f(e, +Object.values(e.dataset)[0])));
  on('[data-fv]', (e, i) => (useFav(i), redraw()));
  const sure = {};
  on('[data-fx]', (e, i) => {
    if (!sure[i]) return (sure[i] = 1), (e.textContent = 'けす？');
    S.fav.splice(i, 1);
    Snd.play('ui');
    save(1);
    redraw();
  });
  on('#fadd', () => {
    S.fav.push({ n: 'セット' + (S.fav.length + 1), eq: eqNow() });
    Snd.play('pearl');
    toast('いまの見た目を とうろくしたよ');
    save(1);
    redraw();
  });
  for (const e of b.querySelectorAll('[data-fn]'))
    e.onchange = () => {
      S.fav[+e.dataset.fn].n = e.value = cleanName(e.value, 8) || 'セット' + (+e.dataset.fn + 1);
      save(1);
      scrollTo(0, 0);
    };
}
// 着たすがたの見本
function favThumb(c) {
  const { r, s, h, c: q } = thumbs,
    e = S.fav[+c.dataset.fs]?.eq;
  if (!e) return;
  for (const z of SETS) h.equip(z, S.items[e[z]] ? e[z] : z == 'skin' ? 'pink' : null);
  h.animate(0.016, { speed: 0 });
  for (const y of h.eyes) y.scale.y = 1;
  q.position.set(2.3, 1.45, 4.3);
  q.lookAt(0, 0.82, 0);
  r.render(s, q);
  c.getContext('2d').drawImage(r.domElement, 0, 0, 160, 160);
}
function cleanFav(o, f, obj) {
  f.fav = [];
  if (!Array.isArray(o.fav)) return;
  for (const v of o.fav.slice(0, FAVN)) {
    const e = {};
    for (const s of SETS) {
      const k = obj(obj(v).eq)[s];
      if (typeof k == 'string' && f.items[k] === 1 && slotOf(f, k) == s) e[s] = k;
    }
    f.fav.push({ n: cleanName(obj(v).n, 8) || 'セット', eq: { skin: 'pink', ...e } });
  }
}
// ---- BGM ---- いまの場所に合う曲
function bgmKey() {
  const kb = ksBgm();
  if (kb) return kb;
  if (P.fish && (P.fish.st == 'reel' || P.fish.st == 'bite')) return 'fight';
  if (bs || G.tense) return 'boss';
  if (ta || race) return 'race';
  if (panel == 'shop' || panel == 'craft') return 'shop';
  if (sg) return { 10: 'village', 100: 'city', 1000: 'race' }[sg.fee];
  if (P.ride?.bal) return 'sky';
  if (P.ride?.aq) return 'city';
  if (P.ride?.bye || G.mini?.id == 't9' || (inPast6() && (st('w5') == 1 || st('t8') == 1 || gone()))) return 'wakare';
  if (G.fes) return 'matsuri';
  if (P.room) return 'home';
  const b = P.biome;
  if (G.bgm) {
    const k = G.bgm();
    if (k) return k;
  }
  if (S.make && inTown(P.pos.x, P.pos.z, 64)) return S.town.song || 'town';
  if (b == 'meadow' && hyp(P.pos.x - VILLAGE.x, P.pos.z - VILLAGE.z) < 62) return 'village';
  if (OLDB.includes(b)) return 'mukasi';
  return { sea: 'beach', beach: 'beach', lake: 'lake' }[b] || (THEMES[b] ? b : 'meadow');
}
let bgmT = 0;
function stepBgm(dt) {
  if ((bgmT -= dt) > 0) return;
  bgmT = 0.4;
  Snd.want = bgmKey();
}
