// 音: WebAudioで合成する、のんびりした音楽と効果音
'use strict';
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
  music() {
    // コード進行にそって、ときどき音をぬきながら歌う
    const x = this.x;
    if (x.state != 'running') {
      this.next = x.currentTime + 0.2;
      return;
    }
    const CH = [
        [0, 4, 7, 11],
        [9, 12, 16, 19],
        [5, 9, 12, 16],
        [7, 11, 14, 17],
      ],
      hz = (n) => 220 * 2 ** ((n + 3) / 12),
      st = this.night ? 0.36 : 0.27;
    while (this.next < x.currentTime + 0.4) {
      const i = this.i++,
        c = CH[(i >> 4) % 4],
        t = this.next;
      if (i % 16 == 0) {
        this.note(hz(c[0] - 12), t, 3.8, 0.09, 'triangle');
        for (const n of c) this.note(hz(n), t, 4, 0.022, 'sine');
      }
      if (i % 8 == 4) this.note(hz(c[2] - 12), t, 1.4, 0.05, 'triangle');
      if (Math.random() < (i % 2 ? 0.3 : 0.68)) {
        const n = c[(Math.random() * 4) | 0] + 12 * (Math.random() < 0.3 ? 2 : 1);
        this.note(hz(n), t, 0.9, 0.05, 'triangle');
        this.note(hz(n) * 2, t, 0.35, 0.014);
      }
      this.next += st;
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
