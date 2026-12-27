// 音: WebAudioで合成する、のんびりした音楽と効果音
'use strict';
const c7 = (r, q = 'M') => [
  r,
  r + (q == 'm' ? 3 : q == 's' ? 5 : 4),
  r + (q == 'd' ? 6 : 7),
  r + (q == 'M' ? 11 : q == '6' ? 9 : 10),
];
// bpm 速さ、root 高さ、ch コード、sc 音階、lead [音色, 高さ, 大きさ]、bass/dr は16こまの楽譜、out 夜はしずかになる
const THEMES = {
  meadow: {
    bpm: 92,
    root: 0,
    seed: 11,
    sc: 'maj',
    dens: 0.62,
    out: 1,
    ch: [c7(0), c7(9, 'm'), c7(5), c7(7, '7')],
    ch2: [c7(5), c7(7, '7'), c7(4, 'm'), c7(9, 'm')],
    lead: ['triangle', 0, 0.055],
    bass: '1.......5.......',
    arp: 4,
    bell: 1,
  },
  village: {
    bpm: 112,
    root: 5,
    seed: 24,
    sc: 'maj',
    dens: 0.75,
    sw: 0.18,
    out: 1,
    ch: [c7(0), c7(5), c7(0), c7(7, '7')],
    ch2: [c7(9, 'm'), c7(5), c7(2, 'm'), c7(7, '7')],
    lead: ['triangle', 0, 0.055],
    bass: '1...5...1...5...',
    dr: { h: '..x...x...x...x.', k: 'x.......x.......' },
    arp: 4,
  },
  forest: {
    bpm: 78,
    root: -3,
    seed: 37,
    sc: 'dor',
    dens: 0.5,
    out: 1,
    ch: [c7(0, 'm'), c7(5, '7'), c7(0, 'm'), c7(10)],
    ch2: [c7(3), c7(5, '7'), c7(7, 'm'), c7(0, 'm')],
    lead: ['sine', 12, 0.06],
    ll: 5,
    bass: '1.........5.....',
    arp: 2,
    av: 0.016,
  },
  lake: {
    bpm: 74,
    root: 2,
    seed: 5,
    sc: 'lyd',
    dens: 0.42,
    out: 1,
    ch: [c7(0), c7(2, '7'), c7(0), c7(11, 'm')],
    ch2: [c7(4, 'm'), c7(9, 'm'), c7(2, '7'), c7(7)],
    lead: ['sine', 12, 0.055],
    ll: 6,
    arp: 2,
    av: 0.02,
    bass: '1...............',
    bell: 1,
  },
  beach: {
    bpm: 104,
    root: 7,
    seed: 52,
    sc: 'pen',
    dens: 0.7,
    sw: 0.12,
    out: 1,
    ch: [c7(0, '6'), c7(5), c7(7, '7'), c7(0, '6')],
    ch2: [c7(5), c7(0), c7(2, '7'), c7(7, '7')],
    lead: ['triangle', 0, 0.055],
    bass: '1..5..1.5..1..5.',
    dr: { h: 'x.x.x.x.x.x.x.x.', k: 'x.....x...x.....' },
    arp: 0,
  },
  desert: {
    bpm: 88,
    root: -5,
    seed: 63,
    sc: 'arab',
    dens: 0.68,
    busy: 0.3,
    out: 1,
    ch: [c7(0), c7(1), c7(0), c7(10, 'm')],
    ch2: [c7(5, 'm'), c7(1), c7(10, 'm'), c7(0)],
    lead: ['sawtooth', 0, 0.02],
    bass: '1..1..5.1..1..5.',
    dr: { k: 'x..x....x..x....', s: '......x.......x.', h: '..x.x.x...x.x.x.' },
  },
  snow: {
    bpm: 70,
    root: 4,
    seed: 71,
    sc: 'maj',
    dens: 0.44,
    out: 1,
    ch: [c7(0), c7(4, 'm'), c7(5), c7(5, 'm')],
    ch2: [c7(9, 'm'), c7(4, 'm'), c7(5), c7(7, '7')],
    lead: ['sine', 12, 0.05],
    ll: 5,
    bell: 1,
    arp: 2,
    av: 0.022,
    bass: '1...............',
  },
  marsh: {
    bpm: 80,
    root: -7,
    seed: 83,
    sc: 'mpen',
    dens: 0.5,
    sw: 0.25,
    out: 1,
    ch: [c7(0, 'm'), c7(0, 'm'), c7(5, 'm'), c7(3)],
    ch2: [c7(8), c7(3), c7(7, 'm'), c7(0, 'm')],
    lead: ['square', 0, 0.016],
    bass: '1.....1.5.......',
    arp: 4,
    av: 0.018,
    aw: 'triangle',
  },
  sky: {
    bpm: 96,
    root: 7,
    seed: 97,
    sc: 'lyd',
    dens: 0.6,
    ch: [c7(0), c7(2), c7(4, 'm'), c7(2)],
    lead: ['triangle', 0, 0.05],
    arp: 2,
    av: 0.02,
    bass: '1.......5.......',
    bell: 1,
  },
  jungle: {
    bpm: 116,
    root: 2,
    seed: 101,
    sc: 'pen',
    dens: 0.72,
    busy: 0.3,
    out: 1,
    ch: [c7(0, '7'), c7(5, '7'), c7(0, '7'), c7(10)],
    lead: ['triangle', 0, 0.05],
    bass: '1..1..5...1.5...',
    dr: { k: 'x..x..x...x..x..', h: '..x...x.x.x...x.', s: '....x.......x...' },
  },
  volcano: {
    bpm: 100,
    root: -8,
    seed: 113,
    sc: 'min',
    dens: 0.55,
    out: 1,
    ch: [c7(0, 'm'), c7(8), c7(10, '7'), c7(0, 'm')],
    ch2: [c7(5, 'm'), c7(3), c7(8), c7(7, '7')],
    lead: ['sawtooth', 0, 0.018],
    bass: '1.1.1.1.1.1.5.5.',
    dr: { k: 'x...x...x...x.x.', s: '....x.......x...' },
  },
  icev: {
    bpm: 84,
    root: 9,
    seed: 127,
    sc: 'pen',
    dens: 0.6,
    out: 1,
    ch: [c7(0), c7(9, 'm'), c7(4, 'm'), c7(5)],
    lead: ['sine', 0, 0.06],
    bell: 1,
    arp: 2,
    av: 0.024,
    bass: '1.......1.......',
  },
  city: {
    bpm: 68,
    root: -2,
    seed: 139,
    sc: 'lyd',
    dens: 0.44,
    ch: [c7(0), c7(7), c7(2), c7(9, 'm')],
    ch2: [c7(4, 'm'), c7(2), c7(9, 'm'), c7(7)],
    lead: ['sine', 12, 0.05],
    ll: 7,
    arp: 1,
    av: 0.011,
    bass: '1...............',
    bell: 1,
  },
  cloud: {
    bpm: 100,
    root: 5,
    seed: 149,
    sc: 'pen',
    dens: 0.62,
    sw: 0.1,
    ch: [c7(0), c7(4, 'm'), c7(5), c7(0)],
    ch2: [c7(5), c7(7), c7(9, 'm'), c7(5)],
    lead: ['triangle', 12, 0.036],
    bell: 1,
    arp: 2,
    av: 0.02,
    bass: '1.......8.......',
  },
  ruin: {
    bpm: 72,
    root: -10,
    seed: 157,
    sc: 'hir',
    dens: 0.46,
    ch: [c7(0, 'm'), c7(8), c7(0, 'm'), c7(7, 'm')],
    ch2: [c7(5, 'm'), c7(8), c7(3), c7(7, 'm')],
    lead: ['triangle', 12, 0.045],
    ll: 6,
    bass: '1.........1.....',
    dr: { k: 'x.........x.....' },
    arp: 0,
  },
  valley: {
    bpm: 108,
    root: -5,
    seed: 163,
    sc: 'dor',
    dens: 0.66,
    ch: [c7(0, 'm'), c7(5, '7'), c7(10), c7(0, 'm')],
    lead: ['triangle', 0, 0.05],
    bass: '1..5..1.1..5....',
    dr: { k: 'x.....x.x.......', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
  },
  moon: {
    bpm: 66,
    root: 3,
    seed: 173,
    sc: 'who',
    dens: 0.4,
    ch: [c7(0), c7(2), c7(6), c7(2)],
    ch2: [c7(9, 'm'), c7(7), c7(5), c7(0)],
    lead: ['sine', 12, 0.05],
    ll: 8,
    arp: 1,
    av: 0.012,
    bass: '1...............',
    bell: 1,
  },
  past: {
    bpm: 96,
    root: 5,
    seed: 612,
    sc: 'maj',
    dens: 0.62,
    sw: 0.12,
    out: 1,
    ch: [c7(0), c7(4, 'm'), c7(5), c7(7)],
    ch2: [c7(9, 'm'), c7(4, 'm'), c7(5), c7(7, '7')],
    lead: ['triangle', 12, 0.055],
    bass: '1.....5.1.....5.',
    dr: { k: 'x.......x..x....', h: '..x...x...x...x.', s: '........x.......' },
    arp: 4,
  },
  maze: {
    bpm: 66,
    root: 2,
    seed: 909,
    sc: 'min',
    dens: 0.26,
    sw: 0,
    ch: [c7(0, 'm'), c7(8), c7(0, 'm'), c7(7, 'm')],
    lead: ['sine', 12, 0.05],
    bass: '1...............',
    dr: { k: '................', h: '................', s: '................' },
    arp: 2,
  },
  mukasi: {
    bpm: 84,
    root: 7,
    seed: 1001,
    sc: 'maj',
    dens: 0.48,
    sw: 0.08,
    out: 1,
    ch: [c7(0), c7(9, 'm'), c7(5), c7(7)],
    ch2: [c7(5), c7(4, 'm'), c7(2, 'm'), c7(7)],
    lead: ['triangle', 12, 0.055],
    bass: '1.......5...1...',
    dr: { k: 'x.......x.......', h: '....x.......x...', s: '................' },
    arp: 4,
  },
  star: {
    bpm: 112,
    root: 4,
    seed: 2077,
    sc: 'maj',
    dens: 0.6,
    sw: 0,
    ch: [c7(0), c7(9, 'm'), c7(4, 'm'), c7(5)],
    ch2: [c7(5), c7(7), c7(4, 'm'), c7(9, 'm')],
    lead: ['triangle', 12, 0.05],
    bass: '1..1..5.1..1..5.',
    dr: { k: 'x...x...x...x...', h: '..x...x...x...x.', s: '....x.......x...' },
    arp: 4,
  },
  star0: {
    bpm: 70,
    root: 2,
    seed: 77007,
    sc: 'maj',
    dens: 0.36,
    sw: 0.06,
    ch: [c7(9, 'm'), c7(5), c7(0), c7(7)],
    ch2: [c7(5), c7(0), c7(2, 'm'), c7(4, 'm')],
    lead: ['sine', 12, 0.06],
    bass: '1.......5.......',
    dr: { k: 'x...............', h: '................', s: '................' },
    arp: 4,
  },
  wakare: {
    bpm: 72,
    root: 5,
    seed: 44,
    sc: 'maj',
    dens: 0.5,
    sw: 0,
    ch: [c7(0), c7(7), c7(9, 'm'), c7(4, 'm')],
    ch2: [c7(5), c7(0), c7(2, 'm'), c7(7)],
    lead: ['sine', 12, 0.07],
    bass: '1.......5.......',
    dr: { k: '................', h: '................', s: '................' },
    arp: 4,
  },
  matsuri: {
    bpm: 132,
    root: 2,
    seed: 77,
    sc: 'maj',
    dens: 0.86,
    sw: 0.2,
    ch: [c7(0), c7(0), c7(9, 'm'), c7(7)],
    ch2: [c7(5), c7(0), c7(2, 'm'), c7(7)],
    lead: ['triangle', 12, 0.05],
    bass: '1...5...1...5...',
    dr: { k: 'x..x..x.x...x.x.', h: '..x...x...x...x.', s: '....x..x....x...' },
    arp: 4,
  },
  town: {
    bpm: 120,
    root: 0,
    seed: 181,
    sc: 'maj',
    dens: 0.78,
    sw: 0.14,
    out: 1,
    ch: [c7(0), c7(9, 'm'), c7(2, 'm'), c7(7, '7')],
    ch2: [c7(5), c7(5, 'm'), c7(4, 'm'), c7(9, '7')],
    lead: ['triangle', 0, 0.05],
    bass: '1.5.1.5.1.5.1.5.',
    dr: { k: 'x...x...x...x...', h: '..x...x...x...x.', s: '....x.......x...' },
    arp: 4,
  },
  home: {
    bpm: 80,
    root: 5,
    seed: 191,
    sc: 'maj',
    dens: 0.5,
    sw: 0.16,
    ch: [c7(2, 'm'), c7(7, '7'), c7(0), c7(9, 'm')],
    lead: ['sine', 0, 0.06],
    ll: 4,
    arp: 4,
    av: 0.024,
    bass: '1.......5...3...',
  },
  shop: {
    bpm: 126,
    root: 3,
    seed: 199,
    sc: 'pen',
    dens: 0.74,
    sw: 0.2,
    ch: [c7(0, '6'), c7(9, '7'), c7(2, 'm'), c7(7, '7')],
    lead: ['square', 0, 0.016],
    bass: '1.5.3.5.1.5.3.5.',
    dr: { h: '..x...x...x...x.', s: '....x.......x...' },
  },
  race: {
    bpm: 152,
    root: 2,
    seed: 211,
    sc: 'maj',
    dens: 0.8,
    busy: 0.3,
    now: 1,
    ch: [c7(0), c7(7), c7(9, 'm'), c7(5)],
    lead: ['square', 0, 0.018],
    bass: '1.1.5.1.1.1.5.8.',
    dr: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  },
  boss: {
    bpm: 140,
    root: -5,
    seed: 223,
    sc: 'min',
    dens: 0.7,
    busy: 0.25,
    now: 1,
    ch: [c7(0, 'm'), c7(8), c7(3), c7(10, '7')],
    ch2: [c7(5, 'm'), c7(0, 'm'), c7(8), c7(7, '7')],
    lead: ['sawtooth', 0, 0.02],
    bass: '1.11.1.11.11.1.5',
    dr: { k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  },
  fight: {
    bpm: 144,
    root: 0,
    seed: 229,
    sc: 'mpen',
    dens: 0.72,
    now: 1,
    ch: [c7(0, 'm'), c7(10), c7(8), c7(10)],
    lead: ['triangle', 0, 0.045],
    bass: '1.1.1.5.1.1.1.8.',
    dr: { k: 'x...x...x...x...', h: '..x...x...x...x.' },
  },
};
const Snd = {
  vol: 0.6,
  init() {
    if (this.x) return;
    try {
      const x = (this.x = new (window.AudioContext || webkitAudioContext)()),
        g = (this.out = x.createGain());
      g.gain.value = this.vol;
      const d = x.createDelay();
      d.delayTime.value = 0.33;
      const f = x.createGain();
      f.gain.value = 0.32;
      const l = x.createBiquadFilter();
      l.frequency.value = 2400;
      this.fx = x.createGain();
      this.fx.connect(g);
      this.fx.connect(d);
      d.connect(l);
      l.connect(f);
      f.connect(d);
      f.connect(g);
      g.connect(x.destination);
      this.mg = x.createGain();
      this.mg.gain.value = this.bg;
      this.mg.connect(this.fx);
      // 低い音と打楽器は、こだまを通さない（こだまが拍とずれて、別の曲のように聞こえるため）
      this.bs = x.createGain();
      this.bs.gain.value = this.bg;
      this.bs.connect(g);
      this.wave();
      this.next = x.currentTime + 0.3;
      this.i = 0;
      setInterval(() => this.music(), 120);
    } catch (e) {}
  },
  // 画面を離れたら止め、もどったら鳴らす。iPadでは電話や画面ロックのあとも止まったままになるので、さわるたびに確かめる
  pause() {
    this.x?.suspend();
  },
  wake() {
    if (this.x && this.x.state != 'running' && !document.hidden) this.x.resume().catch(() => {});
  },
  set(v) {
    this.vol = v;
    if (this.x) this.out.gain.setTargetAtTime(v, this.x.currentTime, 0.05);
  },
  note(f, t = 0, d = 0.3, v = 0.15, w = 'sine', to) {
    if (!this.x || !this.vol) return;
    const x = this.x,
      s = Math.max(x.currentTime, t || 0),
      o = x.createOscillator(),
      g = x.createGain();
    o.type = w;
    o.frequency.setValueAtTime(f, s);
    if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(v, s + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    o.connect(g);
    g.connect(this.fx);
    o.start(s);
    o.stop(s + d + 0.02);
  },
  wave() {
    const x = this.x,
      b = x.createBuffer(1, x.sampleRate * 3, x.sampleRate),
      d = b.getChannelData(0);
    let l = 0;
    for (let i = 0; i < d.length; i++) {
      l = l * 0.97 + (Math.random() * 2 - 1) * 0.03;
      d[i] = l * 3;
    }
    const s = x.createBufferSource();
    s.buffer = b;
    s.loop = true;
    const g = (this.sea = x.createGain());
    g.gain.value = 0;
    s.connect(g);
    g.connect(this.out);
    s.start();
  },
  // ---- BGM ---- 場所ごとの曲。コード進行と種から、くりかえしのあるメロディーを組み立てる
  want: 'meadow',
  cur: null,
  setBgm(v) {
    this.bg = v;
    if (this.x) for (const g of [this.mg, this.bs]) g.gain.setTargetAtTime(v, this.x.currentTime, 0.1);
  },
  bg: 1,
  mnote(f, t, d, v, w, to, dry) {
    const fx = this.fx;
    this.fx = dry ? this.bs : this.mg;
    this.note(f, t, d, v, w, to);
    this.fx = fx;
  },
  hit(k, t, v = 1) {
    if (k == 'k') return this.mnote(95, t, 0.12, 0.06 * v, 'sine', 40, 1);
    const x = this.x,
      s = x.createBufferSource(),
      f = x.createBiquadFilter(),
      g = x.createGain();
    this.nz ??= (() => {
      const b = x.createBuffer(1, x.sampleRate * 0.4, x.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return b;
    })();
    s.buffer = this.nz;
    f.type = k == 's' ? 'bandpass' : 'highpass';
    f.frequency.value = k == 's' ? 1700 : 7000;
    const d = k == 's' ? 0.13 : 0.045;
    g.gain.setValueAtTime((k == 's' ? 0.06 : 0.022) * v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f);
    f.connect(g);
    g.connect(this.bs);
    s.start(t);
    s.stop(t + d + 0.02);
  },
  // 曲のメロディー: 4小節のまとまりを A A B A の順にならべる
  tune(k) {
    const M = THEMES[k];
    if (M.mel) return M.mel;
    const r = rng(M.seed),
      SC = {
        maj: [0, 2, 4, 5, 7, 9, 11],
        pen: [0, 2, 4, 7, 9],
        min: [0, 2, 3, 5, 7, 8, 10],
        mpen: [0, 3, 5, 7, 10],
        lyd: [0, 2, 4, 6, 7, 9, 11],
        dor: [0, 2, 3, 5, 7, 9, 10],
        hir: [0, 2, 3, 7, 8],
        arab: [0, 1, 4, 5, 7, 8, 11],
        who: [0, 2, 4, 6, 8, 10],
      }[M.sc],
      near = (n, c) =>
        c.reduce((a, q) => {
          for (let o = -12; o < 37; o += 12) if (Math.abs(q + o - n) < Math.abs(a - n)) a = q + o;
          return a;
        }, 99),
      part = (ch) => {
        const L = [];
        let p = SC[(r() * SC.length) | 0] + 12;
        const rh = Array.from({ length: 2 }, () =>
          Array.from({ length: 16 }, (_, i) =>
            i % 4 == 0 ? r() < 0.55 + M.dens * 0.4 : i % 2 == 0 ? r() < M.dens * 0.75 : r() < M.dens * (M.busy || 0.12),
          ),
        );
        for (let b = 0; b < 4; b++)
          for (let i = 0; i < 16; i++) {
            if (!rh[b == 3 ? 1 : b % 2][i]) {
              L.push(null);
              continue;
            }
            const at = SC.map((n) => [n, n + 12, n + 24])
              .flat()
              .sort((a, b) => a - b);
            let q = at.findIndex((n) => n >= p);
            q = clamp((q < 0 ? 9 : q) + ((r() * 5) | 0) - 2 - (p > 22 ? 1 : 0) + (p < 6 ? 1 : 0), 0, at.length - 1);
            p = at[q];
            if (i % 8 == 0) p = near(p, ch[b % ch.length]);
            L.push(p);
          }
        return L;
      };
    return (M.mel = [part(M.ch), part(M.ch2 || M.ch)]);
  },
  music() {
    const x = this.x;
    if (x.state != 'running') {
      this.next = x.currentTime + 0.2;
      return;
    }
    while (this.next < x.currentTime + 0.4) {
      const key = this.want + (this.night && THEMES[this.want].out ? '*' : '');
      if (key != this.cur && (this.i % 16 == 0 || THEMES[this.want].now)) {
        // 小節の区切りで、つぎの場所の曲へ
        this.cur = key;
        this.i = 0;
        this.next += 0.12;
      }
      const ni = this.cur.endsWith('*'),
        M = THEMES[this.cur.replace('*', '')],
        [A, B] = this.tune(this.cur.replace('*', '')),
        i = this.i++,
        bar = i >> 4,
        s = i % 16,
        form = (bar >> 2) % 4,
        mel = form == 2 ? B : A,
        CH = form == 2 && M.ch2 ? M.ch2 : M.ch,
        c = CH[(bar % 4) % CH.length],
        t = this.next,
        d = (15 / M.bpm) * (ni ? 1.25 : 1),
        hz = (n) => 220 * 2 ** ((n + 3 + M.root) / 12),
        [lw, lo, lv] = M.lead;
      if (s == 0) for (const n of c) this.mnote(hz(n), t, d * 16.5, M.pad || 0.02, 'sine');
      if (M.bass)
        [...M.bass].forEach((q, k) => {
          if (k == s && q != '.') {
            // 低音: 主旋律より ひかえめに、低い高さへ そろえる
            let f = hz(c[q == '5' ? 2 : q == '3' ? 1 : 0] - 12);
            while (f > 150) f /= 2;
            this.mnote(q == '8' ? f * 2 : f, t, d * Math.min(2.4, M.bl || 2.4), 0.034, 'triangle', 0, 1);
          }
        });
      if (M.arp && s % M.arp == 0 && !(ni && s % 4))
        this.mnote(hz(c[(s / M.arp) % c.length] + 12), t, d * 2.4, M.av || 0.022, M.aw || 'sine');
      if (M.dr && !ni && bar > 1) {
        for (const k in M.dr) if (M.dr[k][s] == 'x') this.hit(k, t);
      }
      const n = mel[i % 64];
      if (n != null && !(form == 1 && bar % 8 == 7) && !(ni && s % 4 && s % 3)) {
        this.mnote(hz(n + lo), t, d * (M.ll || 3.2), lv, ni ? 'sine' : lw);
        if (M.bell) this.mnote(hz(n + lo + 12), t, d * 1.4, lv * 0.3);
      }
      this.next += d * (M.sw && !ni ? (s % 2 ? 1 - M.sw : 1 + M.sw) : 1);
    }
  },
  play(k) {
    const t = this.x?.currentTime || 0,
      n = (f, d, l, v, w, to) => this.note(f, t + d, l, v, w, to);
    ({
      jump: () => n(330, 0, 0.18, 0.11, 'sine', 700),
      dbl: () => n(480, 0, 0.22, 0.11, 'sine', 1050),
      pearl: () => {
        n(1180, 0, 0.16, 0.09);
        n(1760, 0.06, 0.28, 0.09);
      },
      got: () => [784, 988, 1175, 1568].forEach((f, i) => n(f, i * 0.07, 0.35, 0.1, 'triangle')),
      talk: () => n(420 + Math.random() * 260, 0, 0.06, 0.05, 'triangle'),
      ui: () => n(700, 0, 0.08, 0.07, 'triangle', 900),
      splash: () => {
        n(500, 0, 0.25, 0.1, 'sine', 160);
        n(800, 0.05, 0.2, 0.06, 'sine', 1300);
      },
      win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => n(f, i * 0.1, 0.7, 0.11, 'triangle')),
      bell: () => [262, 524, 786, 1310].forEach((f, i) => n(f, 0, 4.5 - i * 0.8, 0.16 / (i + 1))),
      step: () => n(150 + Math.random() * 40, 0, 0.05, 0.03, 'triangle', 90),
      no: () => n(260, 0, 0.25, 0.09, 'triangle', 180),
    })[k]?.();
  },
};
