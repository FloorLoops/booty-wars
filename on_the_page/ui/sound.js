/* Booty Wars: every sound is made on the spot with Web Audio. No files. */
(function () {
  const BW = window.BW;
  let ctx = null, out = null, noise = null;
  const on = () => BW.Save && BW.Save.data ? BW.Save.data.set.sound !== false : true;
  function wake() { // browsers only allow sound after a tap
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try {
      ctx = new A(); out = ctx.createDynamicsCompressor(); const g = ctx.createGain(); g.gain.value = 0.5; out.connect(g); g.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
  }
  addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);

  function tone(o) { // f from, to; t start delay; d length; v volume; w wave
    const t = ctx.currentTime + (o.t || 0), s = ctx.createOscillator(), g = ctx.createGain();
    s.type = o.w || 'sine'; s.frequency.setValueAtTime(o.f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || o.d));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.2, t + (o.a || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(g); g.connect(out); s.start(t); s.stop(t + o.d + 0.05); return s;
  }
  function hiss(o) { // filtered noise: f centre, to, q
    const t = ctx.currentTime + (o.t || 0), s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; b.type = o.type || 'bandpass'; b.Q.value = o.q || 1; b.frequency.setValueAtTime(o.f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + o.d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.2, t + (o.a || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d);
    s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.4); s.stop(t + o.d + 0.05);
  }
  /* What a touch sounds like, by what was touched. crack: [pitch, loudness, seconds] the snap of it; body: [pitch from, to, loudness, seconds] the weight behind it;
     spring: how much it wobbles after. The rest are extras, by loudness: see MORE. */
  const STUFF = {
    skin: { crack: [2300, 0.5, 0.05], body: [185, 88, 0.36, 0.13], spring: 1 }, sheer: { crack: [2800, 0.44, 0.045], body: [195, 95, 0.32, 0.12], spring: 1, shimmer: 0.3 }, silk: { crack: [1700, 0.3, 0.05], body: [165, 84, 0.34, 0.14], spring: 1, swish: 0.08 },
    velvet: { crack: [900, 0.24, 0.07], body: [140, 74, 0.4, 0.16], spring: 0.8, swish: 0.04 }, cloth: { crack: [1200, 0.34, 0.055], body: [150, 80, 0.4, 0.12], spring: 0.6 }, kilt: { crack: [1000, 0.28, 0.06], body: [140, 76, 0.38, 0.13], spring: 0.6, swish: 0.08 },
    lycra: { crack: [2100, 0.42, 0.045], body: [190, 100, 0.34, 0.11], spring: 0.9 }, denim: { crack: [1500, 0.5, 0.035], body: [130, 72, 0.5, 0.1], spring: 0.25 }, leather: { crack: [3000, 0.52, 0.028], body: [160, 84, 0.42, 0.1], spring: 0.35, creak: 0.06 }, gloss: { crack: [3400, 0.52, 0.03], body: [175, 92, 0.36, 0.1], spring: 0.5, creak: 0.05 },
    wool: { crack: [800, 0.2, 0.06], body: [120, 66, 0.46, 0.14], spring: 0.4, puff: 0.06 }, quilt: { crack: [600, 0.2, 0.07], body: [105, 60, 0.5, 0.16], spring: 0.4, puff: 0.12 }, plush: { crack: [650, 0.2, 0.07], body: [110, 60, 0.48, 0.16], spring: 0.5, puff: 0.12 }, fur: { crack: [700, 0.2, 0.07], body: [115, 62, 0.46, 0.17], spring: 0.5, rustle: 0.05 },
    hide: { crack: [1700, 0.46, 0.05], body: [130, 66, 0.5, 0.14], spring: 0.5 }, peach: { crack: [1300, 0.3, 0.05], body: [150, 80, 0.42, 0.13], spring: 0.8 }, scale: { crack: [3600, 0.4, 0.03], body: [110, 58, 0.46, 0.16], spring: 0.3, rattle: 0.16 }, sequin: { crack: [2600, 0.36, 0.04], body: [170, 88, 0.34, 0.12], spring: 0.8, shimmer: 0.8 },
    mail: { crack: [2600, 0.24, 0.04], body: [105, 58, 0.5, 0.15], spring: 0.2, jingle: 0.8 }, feather: { crack: [1500, 0.16, 0.05], body: [120, 66, 0.36, 0.15], spring: 0.3, rustle: 0.1, swish: 0.04 }, leaf: { crack: [2400, 0.14, 0.05], body: [100, 60, 0.34, 0.15], spring: 0.2, rustle: 0.15 }, jelly: { crack: [900, 0.2, 0.05], body: [130, 70, 0.38, 0.2], spring: 2, wet: 0.2 }, goo: { crack: [600, 0.18, 0.08], body: [90, 52, 0.42, 0.24], spring: 0.7, wet: 0.28 },
    cloud: { crack: [300, 0.1, 0.2], body: [80, 48, 0.3, 0.3], spring: 0.3, puff: 0.2 }, sofa: { crack: [800, 0.26, 0.06], body: [120, 66, 0.44, 0.14], spring: 0, boing: 0.2 }, sail: { crack: [500, 0.28, 0.09], body: [90, 50, 0.36, 0.2], spring: 0.2, flap: 0.2 }, land: { crack: [400, 0.16, 0.1], body: [58, 32, 0.7, 0.7], spring: 0, grit: 0.1 }, rock: { crack: [700, 0.24, 0.06], body: [62, 34, 0.7, 0.6], spring: 0, grit: 0.18 },
    crust: { crack: [1900, 0.42, 0.03], body: [96, 52, 0.55, 0.22], spring: 0, crunch: 0.42 }, fresh: { crack: [2100, 0.34, 0.026], body: [250, 140, 0.42, 0.1], spring: 1, wet: 0.08 },
    plate: { bell: 1 }, glass: { ting: 1 }, stone: { crack: [2200, 0.34, 0.022], body: [230, 120, 0.5, 0.07], spring: 0, knock: 0.32, grit: 0.07 },
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const MORE = {
    swish: (v) => hiss({ f: 5200, to: 2200, d: 0.24, v, q: 0.7, a: 0.03 }), creak: (v) => hiss({ t: 0.03, f: 950, to: 560, d: 0.13, v: v * 3, q: 14 }), puff: (v) => hiss({ f: 420, to: 200, d: 0.3, v, q: 0.6, a: 0.02 }), flap: (v) => [0, 0.11, 0.2].forEach((t, i) => hiss({ t, f: 420 - i * 60, d: 0.1, v: v * (1 - i * 0.25), q: 0.8 })),
    shimmer: (v) => { for (let i = 0; i < 9; i++) tone({ t: rnd(0, 0.32), f: rnd(4200, 8200), d: rnd(0.12, 0.4), v: 0.012 * v }); }, jingle: (v) => { for (let i = 0; i < 16; i++) tone({ t: rnd(0, 0.34), f: rnd(2600, 6800), d: rnd(0.05, 0.18), v: 0.022 * v, w: 'triangle' }); },
    rattle: (v) => { for (let i = 0; i < 13; i++) hiss({ t: 0.012 + i * 0.022 + rnd(0, 0.008), f: rnd(3400, 6400), d: 0.018, v: v * (1 - i / 15), q: 4 }); }, rustle: (v) => { for (let i = 0; i < 6; i++) hiss({ t: i * 0.055 + rnd(0, 0.03), f: rnd(2800, 6000), d: rnd(0.05, 0.11), v: v * (1 - i / 8), q: 0.9 }); }, grit: (v) => { for (let i = 0; i < 9; i++) hiss({ t: rnd(0.05, 0.6), f: rnd(1000, 2600), d: rnd(0.015, 0.045), v: v * rnd(0.4, 1), q: 2 }); },
    crunch: (v) => { for (let i = 0; i < 14; i++) hiss({ t: i * 0.017 + rnd(0, 0.012), f: rnd(1400, 4600), d: rnd(0.012, 0.03), v: v * rnd(0.45, 1) * (1 - i / 18), q: 1.6 }); },
    wet: (v) => { hiss({ f: 520, to: 1500, d: 0.1, v, q: 2.4 }); tone({ t: 0.05, f: 230, to: 480, d: 0.07, v: v * 0.6 }); }, boing: (v) => wobble({ f: 150, to: 215, d: 0.5, v, w: 'triangle' }, 12, 34), knock: (v) => tone({ f: 860, to: 620, d: 0.035, v, w: 'triangle' }), ting: () => [[2093, 0.12, 1.1], [3322, 0.07, 0.8], [5274, 0.04, 0.5]].forEach(([f, v, d]) => tone({ f, v, d, a: 0.002 })),
  };
  function wobble(o, hz, deep) { const s = tone(o), l = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + (o.t || 0); l.frequency.value = hz; g.gain.setValueAtTime(deep, t); g.gain.linearRampToValueAtTime(0, t + o.d); l.connect(g); g.connect(s.frequency); l.start(t); l.stop(t + o.d + 0.05); }
  function strike(o, hard, t) { // one touch: o.m what of, o.k how big, o.t how firm
    const s = STUFF[o.m] || STUFF.cloth, k = o.k || 1, f = o.f || 1, v = hard ? f : 0.55; if (s.bell) { S.a(k * (hard ? 1.12 : 0.95)); if (hard) { tone({ f: 700 / k, to: 520 / k, d: 0.09, v: 0.22, w: 'square' }); hiss({ f: 3200, d: 0.05, v: 0.3, q: 0.6 }); } return; } if (s.ting) { MORE.ting(); if (hard) hiss({ f: 6000, d: 0.04, v: 0.2, q: 0.8 }); return; }
    const [cf, cv, cd] = s.crack, [b0, b1, bv, bd] = s.body; if (hard) [0, 0.006, 0.014].forEach((d, i) => hiss({ t: t + d, f: cf * (1 - i * 0.12), d: cd * (0.5 + i * 0.4), v: Math.min(0.8, cv * v * (1 - i * 0.25)), q: 0.55, a: 0.001 })); else hiss({ t, f: cf * 0.5, d: 0.04, v: cv * 0.24, q: 0.8 });
    tone({ t, f: b0 / k, to: b1 / k, d: bd * (hard ? 1 : 1.5) * Math.sqrt(k), v: Math.min(0.8, bv * v) }); const sp = s.spring * (1.25 - 0.8 * (o.t || 0)); if (sp > 0.1) wobble({ t: t + (hard ? 0.03 : 0), f: 150 / k, to: 94 / k, glide: 0.1, d: 0.32 + 0.16 * sp * k, v: (hard ? 0.2 : 0.26) * Math.min(1, sp), w: 'triangle' }, 7 / Math.sqrt(k), (26 * sp) / k);
    if (o.wet && hard) hiss({ t: 0.02, f: 5200, to: 3000, d: 0.12, v: 0.12, q: 0.8 }); if (t) return; for (const x in MORE) if (s[x]) MORE[x](s[x] * (hard ? f : 0.5));
  }
  const S = {
    slap(o) { strike(o, true, 0); },
    poke(o) { if (o.beats) for (let n = 0; n < o.beats + 2; n++) strike({ ...o, k: o.k * (n & 1 ? 0.92 : 1.08) }, false, n * 0.152); else strike(o, false, 0); },
    /* soft: a springy bend with a wobble that follows the picture */
    s(k) { const s = tone({ f: 150 / k, to: 92 / k, d: 0.5, glide: 0.1, v: 0.34, w: 'triangle' }); const l = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; l.frequency.value = 7; g.gain.setValueAtTime(26 / k, t); g.gain.linearRampToValueAtTime(0, t + 0.5); l.connect(g); g.connect(s.frequency); l.start(t); l.stop(t + 0.55); hiss({ f: 700, d: 0.05, v: 0.12, q: 0.8 }); },
    h(k) { tone({ f: 82 / k, to: 44, d: 0.9, glide: 0.35, v: 0.5 }); const s = tone({ f: 120 / k, to: 70, d: 0.8, glide: 0.3, v: 0.12, w: 'triangle' }); const l = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; l.frequency.value = 2.8; g.gain.setValueAtTime(16, t); g.gain.linearRampToValueAtTime(0, t + 0.9); l.connect(g); g.connect(s.frequency); l.start(t); l.stop(t + 1); },
    t(k) { for (let n = 0; n < 9; n++) { tone({ t: n * 0.1515, f: (n & 1 ? 172 : 138) / k, to: 84 / k, d: 0.17, glide: 0.08, v: 0.3 * (1 - n * 0.06), w: 'triangle' }); hiss({ t: n * 0.1515, f: 900, d: 0.035, v: 0.09, q: 0.9 }); } },
    x(k) { S.s(k * 1.25); tone({ f: 70, to: 46, d: 0.8, glide: 0.3, v: 0.34 }); [1175, 1568, 2093].forEach((f, i) => tone({ f, t: 0.05 + i * 0.07, d: 0.7, v: 0.022, w: 'triangle' })); },
    g(k) { const s = tone({ f: 188 / k, to: 128 / k, d: 0.42, glide: 0.1, v: 0.2, w: 'triangle' }); const l = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; l.frequency.value = 5; g.gain.setValueAtTime(16, t); g.gain.linearRampToValueAtTime(0, t + 0.42); l.connect(g); g.connect(s.frequency); l.start(t); l.stop(t + 0.46); [1175, 1568].forEach((f, i) => tone({ f, t: 0.04 + i * 0.07, d: 0.6, v: 0.018, w: 'triangle' })); },
    m() { hiss({ f: 1300, to: 500, d: 0.07, v: 0.34, q: 0.9 }); tone({ f: 190, to: 120, d: 0.12, v: 0.3, w: 'triangle' }); },
    a(k) { const f = 392 / k; [[1, 0.2, 1.7], [2.01, 0.12, 1.3], [2.76, 0.09, 1.0], [4.07, 0.05, 0.7], [5.43, 0.035, 0.45]].forEach(([r, v, d]) => tone({ f: f * r, d, v, a: 0.002 })); hiss({ f: 4200, d: 0.03, v: 0.14, q: 0.7 }); },
    draw() { hiss({ f: 1800, to: 3600, d: 0.11, v: 0.1, q: 0.7 }); },
    play() { hiss({ f: 900, to: 300, d: 0.12, v: 0.2, q: 0.7 }); tone({ f: 130, to: 80, d: 0.16, v: 0.3 }); },
    eat() { [0, 0.09, 0.17].forEach((t, i) => hiss({ t, f: 1500 - i * 300, to: 600, d: 0.06, v: 0.16, q: 1.6 })); },
    hit() { hiss({ f: 800, to: 240, d: 0.1, v: 0.34, q: 0.7 }); tone({ f: 170, to: 62, d: 0.18, v: 0.42 }); },
    block() { tone({ f: 620, to: 590, d: 0.16, v: 0.12, w: 'triangle' }); tone({ f: 930, d: 0.1, v: 0.06 }); },
    heal() { [523, 659, 784].forEach((f, i) => tone({ f, t: i * 0.055, d: 0.26, v: 0.11 })); },
    die() { tone({ f: 240, to: 60, d: 0.4, v: 0.26, w: 'triangle' }); hiss({ f: 500, to: 160, d: 0.3, v: 0.14 }); },
    spell() { [440, 554, 740, 880].forEach((f, i) => tone({ f, t: i * 0.04, d: 0.3, v: 0.08, w: 'triangle' })); hiss({ f: 3000, to: 7000, d: 0.25, v: 0.05, q: 2 }); },
    trap() { hiss({ f: 2400, to: 500, d: 0.06, v: 0.4, q: 0.8 }); tone({ f: 220, to: 110, t: 0.03, d: 0.25, v: 0.26, w: 'square' }); },
    evolve() { [262, 330, 392, 523, 659].forEach((f, i) => tone({ f, t: i * 0.06, d: 0.32, v: 0.11, w: 'triangle' })); },
    fuse() { [196, 247, 294, 392, 494, 587].forEach((f, i) => tone({ f, t: i * 0.055, d: 0.5, v: 0.11, w: 'triangle' })); tone({ f: 60, to: 110, d: 0.6, v: 0.3 }); },
    turn() { tone({ f: 392, d: 0.18, v: 0.1, w: 'triangle' }); tone({ f: 523, t: 0.1, d: 0.26, v: 0.1, w: 'triangle' }); },
    win() { [392, 392, 523, 659, 784].forEach((f, i) => tone({ f, t: [0, 0.12, 0.24, 0.38, 0.54][i], d: 0.5, v: 0.14, w: 'triangle' })); },
    lose() { [330, 294, 247, 196].forEach((f, i) => tone({ f, t: i * 0.19, d: 0.45, v: 0.13, w: 'triangle' })); },
    coin() { tone({ f: 988, d: 0.09, v: 0.1, w: 'square' }); tone({ f: 1319, t: 0.07, d: 0.24, v: 0.09, w: 'square' }); },
    tear() { hiss({ f: 2600, to: 900, d: 0.34, v: 0.3, q: 0.5 }); },
    flip(r) { hiss({ f: 1500, to: 2800, d: 0.08, v: 0.12 }); if (r >= 3) [523, 659, 784, 1047, 1319, 1568].slice(0, r).forEach((f, i) => tone({ f, t: 0.05 + i * 0.055, d: 0.42, v: 0.09, w: 'triangle' })); },
    tap() { hiss({ f: 1100, d: 0.03, v: 0.08, q: 1.2 }); },
  };
  function sound(n, x) { if (!on() || document.hidden) return; wake(); if (!ctx || ctx.state !== 'running') return; try { S[n] && S[n](x === undefined ? 1 : x); } catch (e) { /* a missed sound is no reason to stop the game */ } }
  /* Recorded lines: voice/<name>.mp3, fetched the first time they are needed and played through the same volume. One at a time. */
  const tape = new Map(); let talking = null;
  const load = (n) => { if (!tape.has(n)) tape.set(n, fetch(`voice/${n}.mp3`).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => ctx.decodeAudioData(b)).catch(() => { tape.delete(n); return null; })); return tape.get(n); };
  BW.say = async function (n) {
    if (!on() || document.hidden) return false; wake(); if (!ctx || ctx.state !== 'running') return false; const b = await load(n); if (!b || !on()) return false;
    try { if (talking) talking.stop(); } catch (e) { /* it had finished */ } const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 1.5; s.buffer = b; s.connect(g); g.connect(ctx.destination); s.start(); talking = s; s.onended = () => { if (talking === s) talking = null; }; return true;
  };
  BW.sayReady = () => { if (ctx && on()) for (const k of ['play', 'hit', 'guard']) for (let i = 1; i < 4; i++) load(k + i); };
  BW.sound = sound;
})();
