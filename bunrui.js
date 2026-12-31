'use strict';
// 家具の 分けかた: 「なにに 使うか」だけで 分ける。大きさ・かべ用・もらいものは、ふだ（しるし）で しめす
// （F.cat は 前からの しくみ用。棚の 分けかたは kindOf を 使う）
const KINDS = {
  chair: 'いす・ソファ',
  desk: 'つくえ',
  bed: 'ベッド',
  shelf: 'たな',
  kit: 'キッチン・おふろ',
  lamp: 'あかり・だんろ',
  rug: 'しきもの',
  wall: 'かべかけ',
  green: 'みどり・水そう',
  play: 'あそび・音楽',
  plush: 'ぬいぐるみ',
  sm: '小もの',
  orn: 'おきもの',
  yard: 'にわ',
  mine: 'てづくり',
};
const KMAP = {};
for (const [k, L] of Object.entries({
  chair: 'chair sofa stool diner arm bean rock pouf bench o_chair o_throne o_lsofa sg_cube isl_3 yu_sofa',
  desk: 'table desk chabu cafe counter parasol o_table k_kota',
  bed: 'bed canopy futon bunk hammock o_bed k_ham yu_bed',
  shelf: 'shelf drawer closet cabinet cube shelfw o_library',
  kit: 'stove fridge sink shelfk nabe o_kitchen o_bath o_bar',
  lamp: 'lamp candle lantern starl floorl moon fire neon gaito toro camp o_fire o_chand pearlb ev_jack mame_lamp h7_lamp n_star n_sui k_mlamp k_suzu yu_lamp yu_star',
  rug: 'o_carpet o_persia k_rug yu_rug',
  green: 'plantb cactusp vase tank fishbowl bootpot ev_kingyo n_tree o_tree o_aqua o_fount isl_0',
  play: 'tv piano drum radio toybox tent o_organ o_bill o_theater o_carou k_piano k_gram k_tele k_tent',
  plush: 'teddy upad',
  orn: 'statue screen xmas o_pillar o_statue o_armor',
  yard: 'isl_5 isl_8',
}))
  for (const i of L.split(' ')) KMAP[i] = k;
const kindOf = (k) => {
  const F = FURN[k];
  if (F.mine) return 'mine';
  if (KMAP[k]) return KMAP[k];
  if (/^nui_/.test(k)) return 'plush';
  if (F.wall) return 'wall';
  if (F.cat == 'rug' || F.cat == 'yard' || F.cat == 'kit' || F.cat == 'lamp') return F.cat;
  return F.small ? 'sm' : 'orn';
};
const isBig = (k) => FURN[k].cat == 'big' && (!!FURN[k].hx || !!FURN[k].rug || k == 'o_chand');
// 家具 1こぶんの カード
function furnCard(k, h) {
  const f = FURN[k],
    got = k in h.own || h.items.some((i) => i.k == k),
    lock = f.cat == 'prize' && !got,
    tag = f.mine
      ? ''
      : [isBig(k) && ['big', '大きい'], f.wall && ['wl', 'かべ'], f.small && ['sm', '小さい']].filter(Boolean);
  return `<div class="it ${lock ? 'bk no' : ''}"><canvas data-u="${k}" width="160" height="160"></canvas>${
    f.mine
      ? nameBox('f', k)
      : `<b>${lock ? '？？？' : esc(f[0])}</b>${lock ? '' : tag.map(([c, t]) => `<i class="ktag ${c}">${t}</i>`).join('')}${
          f.hx ? `<small>はば ${(f.hx * 2).toFixed(1)}・おくゆき ${(f.hz * 2).toFixed(1)}</small>` : ''
        }`
  }${h.own[k] ? `<button class="mini" data-put="${k}">おく（${h.own[k]}）</button>` : ''}${
    f[1]
      ? `<button class="mini buy" data-buy="${k}" ${S.pearls < f[1] ? 'disabled' : ''}><i class="pl"></i>${f[1]}で買う</button>`
      : ''
  }</div>`;
}
// 棚の 中身。ふつう → 大きい → もらった たからもの の順
function kindPanel(t, h) {
  const grid = (L) => `<div class="grid">${L.map((k) => furnCard(k, h)).join('')}</div>`;
  if (t == 'prize')
    return (
      '<p>宝箱や、まぼろしのヌシをつりあげたとき、でんせつの生きものと友だちになったときなどに もらえる、ぜんぶの たからものです。もらったものは、それぞれの棚にも ならびます。</p>' +
      grid(Object.keys(FURN).filter((k) => FURN[k].cat == 'prize'))
    );
  const L = Object.keys(FURN).filter((k) => kindOf(k) == t);
  if (t == 'mine') return L.length ? grid(L) : '<p>さくら村の西にあるクラフト屋さんで、絵やつみきの家具を作れます。</p>';
  const pz = L.filter((k) => FURN[k].cat == 'prize' && (k in h.own || h.items.some((i) => i.k == k))),
    big = L.filter((k) => FURN[k].cat != 'prize' && isBig(k)),
    nm = L.filter((k) => FURN[k].cat != 'prize' && !isBig(k));
  return (
    (nm.length ? grid(nm) : '') +
    (big.length ? `<h2>大きいもの <small>広い部屋むき。小さな部屋には おけないものも あります</small></h2>${grid(big)}` : '') +
    (pz.length ? `<h2>もらった たからもの</h2>${grid(pz)}` : '')
  );
}
