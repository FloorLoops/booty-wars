/* Booty Wars: Strixa. The one card that knows you are there.
   The body answers a touch by itself (flesh.js). This file is the woman in it: what she says about it, the face she makes, what flies off, and how much of you she can take.
   Touched where she is soft, bounce.js tells her how hard and where. Touched anywhere else, she looks at the place itself: her face, her crown, her wings, the things in her four hands.
   Every line is voice/s/<name>.mp3; the words, how long they last and how her mouth moves are in game/voices.js. */
(function () {
  const BW = window.BW, U = BW.UI, B = BW.Bounce, clamp = U.clamp, HER = { sx01: 'front', sx01b: 'back' }, now = () => performance.now(), rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- how she is made ----------
     One set of numbers for each side, because they are not the same: up front, two of the same size hanging free under a little satin; behind, more weight, held higher by the gold. */
  BW.OWN = Object.assign(BW.OWN || {}, {
    sx01: { bosom: { hz: 0.98, amp: 0.86, damp: 1.12, visc: 1.1, sq: 1.1 }, 0: { hz: 1.03 }, 1: { hz: 0.96 }, thigh: { amp: 0.8, damp: 1.15 }, drape: { amp: 0.8, damp: 1.2 }, fx: ['plume', 'glitter'] },
    sx01b: { cheek: { hz: 0.93, amp: 1.12, damp: 0.86, visc: 0.82, sq: 1.16, ring: 1.15 }, 1: { hz: 1.02 }, 2: { hz: 0.95 }, thigh: { amp: 0.85, damp: 1.1 }, drape: { damp: 1.1 }, fx: ['plume', 'glitter'] },
  });

  /* ---------- where things are ----------  o: a round place: across, down, how wide, how tall, turned   l: a long one: from, to, how thick   (fractions of the painting's width; down as a fraction of its height) */
  const PLACES = {
    sx01: [['eye', 'o', 0.44, 0.1515, 0.034, 0.024], ['eye', 'o', 0.511, 0.139, 0.034, 0.024], ['face', 'o', 0.482, 0.16, 0.082, 0.1, -13], ['crown', 'o', 0.47, 0.055, 0.2, 0.085], ['quill', 'l', 0.07, 0.262, 0.262, 0.055, 0.05], ['orb', 'o', 0.109, 0.43, 0.1, 0.1], ['lamp', 'o', 0.885, 0.43, 0.088, 0.09], ['staff', 'o', 0.915, 0.15, 0.1, 0.1], ['staff', 'l', 0.905, 0.03, 0.915, 0.655, 0.034], ['navel', 'o', 0.493, 0.425, 0.034, 0.036], ['jewel', 'o', 0.284, 0.29, 0.05, 0.05], ['jewel', 'o', 0.692, 0.31, 0.05, 0.05], ['jewel', 'o', 0.495, 0.27, 0.05, 0.075], ['belly', 'o', 0.495, 0.42, 0.125, 0.075], ['claw', 'o', 0.262, 0.925, 0.085, 0.085], ['claw', 'o', 0.757, 0.925, 0.085, 0.085], ['hand', 'o', 0.115, 0.2, 0.06, 0.06], ['hand', 'o', 0.905, 0.31, 0.06, 0.06], ['hand', 'o', 0.86, 0.525, 0.09, 0.05], ['hand', 'o', 0.13, 0.485, 0.1, 0.05], ['hair', 'o', 0.72, 0.235, 0.15, 0.14], ['hair', 'o', 0.6, 0.16, 0.06, 0.12], ['hair', 'o', 0.35, 0.25, 0.07, 0.1], ['wing', 'o', 0.15, 0.12, 0.22, 0.2], ['wing', 'o', 0.85, 0.12, 0.22, 0.2], ['leg', 'o', 0.34, 0.68, 0.09, 0.22], ['leg', 'o', 0.67, 0.68, 0.09, 0.22]],
    sx01b: [['eye', 'o', 0.644, 0.115, 0.034, 0.024], ['eye', 'o', 0.695, 0.107, 0.026, 0.022], ['face', 'o', 0.672, 0.124, 0.062, 0.076, 14], ['crown', 'o', 0.635, 0.045, 0.16, 0.07], ['quill', 'l', 0.89, 0.25, 0.965, 0.095, 0.05], ['orb', 'o', 0.892, 0.352, 0.09, 0.09], ['lamp', 'o', 0.108, 0.385, 0.075, 0.09], ['staff', 'o', 0.112, 0.127, 0.105, 0.105], ['staff', 'l', 0.13, 0.02, 0.115, 0.33, 0.034], ['jewel', 'o', 0.405, 0.265, 0.05, 0.05], ['jewel', 'o', 0.69, 0.232, 0.055, 0.05], ['jewel', 'o', 0.533, 0.35, 0.034, 0.03], ['claw', 'o', 0.3, 0.925, 0.09, 0.1], ['claw', 'o', 0.695, 0.755, 0.08, 0.085], ['hand', 'o', 0.13, 0.252, 0.06, 0.06], ['hand', 'o', 0.87, 0.21, 0.05, 0.05], ['hand', 'o', 0.1, 0.45, 0.1, 0.05], ['hand', 'o', 0.9, 0.425, 0.1, 0.05], ['hair', 'o', 0.36, 0.2, 0.2, 0.12, -14], ['hair', 'o', 0.52, 0.13, 0.1, 0.09], ['back', 'o', 0.575, 0.26, 0.1, 0.13], ['wing', 'o', 0.22, 0.06, 0.25, 0.12], ['wing', 'o', 0.87, 0.1, 0.17, 0.2], ['leg', 'o', 0.36, 0.68, 0.075, 0.2], ['leg', 'o', 0.62, 0.64, 0.07, 0.13]],
  };
  function where(id, x, y, tall) { // y in widths, like x
    for (const [n, k, ...a] of PLACES[id]) {
      if (k === 'o') { const t = ((a[4] || 0) * Math.PI) / 180, u = x - a[0], v = y - a[1] * tall, p = u * Math.cos(t) + v * Math.sin(t), q = -u * Math.sin(t) + v * Math.cos(t); if ((p / a[2]) ** 2 + (q / a[3]) ** 2 < 1) return n; }
      else { const x0 = a[0], y0 = a[1] * tall, dx = a[2] - x0, dy = a[3] * tall - y0, s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1); if (Math.hypot(x - x0 - dx * s, y - y0 - dy * s) < a[4]) return n; }
    } return 'sky';
  }

  /* ---------- what she has to say ----------  l: spoken lines   s: sounds without words   by place, and for the soft ones by how hard */
  const SAY = {
    seat1: { l: ['sit_l1', 'sit_l2', 'sit_l3', 'sit_l4'], s: ['hm1', 'hm1b', 'oh1', 'oh1b', 'hm3', 'hm3b', 'ch1'] }, seat2: { l: ['sit_m1', 'sit_m2', 'sit_m3', 'sit_m4'], s: ['oh2', 'oh2b', 'oh3', 'gi1', 'gi1b', 'ch2'] }, seat3: { l: ['sit_h1', 'sit_h2', 'sit_h3', 'sit_h4', 'sit_h5'], s: ['gr1', 'gr1b', 'gr2', 'gr2b', 'oh2', 'oh3b'] },
    chest1: { l: ['chest_l1', 'chest_l2'], s: ['oh1', 'hm2', 'oh3', 'tk1'] }, chest2: { l: ['chest_m1', 'chest_l2'], s: ['oh2b', 'oh3b', 'gi2'] }, chest3: { l: ['chest_h1', 'chest_h2'], s: ['gr2', 'oh2', 'si1'] },
    leg: { l: ['leg1', 'leg2', 'leg3'], s: ['gi1b', 'oh1b', 'hm2b', 'gi2b'] }, belly: { l: ['navel1', 'leg3'], s: ['gi1', 'gi2', 'oh3'] }, navel: { l: ['navel1', 'navel2'], s: ['gi2b', 'oh2'] }, back: { l: ['back1'], s: ['hm1', 'si1', 'hm3b'] }, armor: { l: ['wing1', 'wing2'], s: ['hm2', 'tk1', 'ch1b'] },
    eye: { l: ['face1', 'face3'], s: ['mad1'] }, face: { l: ['face2'], s: ['hm3', 'tk1'] }, crown: { l: ['hair1'], s: ['hm2b'] }, hair: { l: ['hair2'], s: ['si1', 'hm1b'] }, wing: { l: ['wing1', 'wing2'], s: ['oh1', 'hm2'] }, quill: { l: ['quill1'], s: ['tk1'] }, staff: { l: ['staff1'], s: ['ch1'] }, orb: { l: ['orb1'], s: ['tk1', 'hm2'] }, lamp: { l: ['lamp1'], s: ['ch1b'] }, claw: { l: ['claw1'], s: ['hm3'] }, jewel: { l: [], s: ['hm2', 'hm3b'] }, hand: { l: ['chest_l2'], s: ['hm1b', 'ch2b'] },
  };
  /* The face for each line. A slash means the first for a moment, then the second. */
  const FACE = {
    play1: 'sultry', play2: 'smug', play3: 'sultry', hit1: 'smug', hit2: 'smug', hit3: 'giggle', guard1: 'sultry', guard2: 'angry', guard3: 'smug', sit_l1: 'sultry', sit_l2: 'smug', sit_l3: 'smug', sit_l4: 'sultry', sit_m1: 'gasp/sultry', sit_m2: 'smug', sit_m3: 'sultry', sit_m4: 'smug', sit_h1: 'gasp/smug', sit_h2: 'gasp/giggle', sit_h3: 'gasp/sultry', sit_h4: 'giggle/gasp', sit_h5: 'gasp/smug',
    leg1: 'smug', leg2: 'smug', leg3: 'giggle/smug', wing1: 'smug', wing2: 'smug', hair1: 'sultry', hair2: 'smug', face1: 'angry/bored', face2: 'smug', face3: 'angry', mad1: 'angry', back1: 'smug', quill1: 'sultry', staff1: 'smug', orb1: 'angry/smug', lamp1: 'smug', claw1: 'smug', navel1: 'gasp/sultry', navel2: 'smug', chest_l1: 'sultry', chest_l2: 'smug', chest_m1: 'sultry', chest_h1: 'gasp/smug', chest_h2: 'gasp/smug', hold1: 'sultry', hold2: 'sultry', quick1: 'giggle/smug',
    idle1: 'sultry', idle2: 'bored/smug', idle3: 'sultry', idle4: 'smug', flip_b1: 'smug', flip_b2: 'base', flip_f1: 'smug', after1: 'smug', back_to: 'smug/sultry', fed5: 'angry/bored', fed9: 'angry', fed7: 'bored', oh1: 'gasp', oh2: 'gasp', oh3: 'gasp/smug', hm1: 'sultry', hm2: 'smug', hm3: 'sultry', gr1: 'gasp', gr2: 'gasp/smug', si1: 'sultry', si2: 'bored', ch1: 'giggle', ch2: 'giggle', gi1: 'giggle', gi2: 'giggle', tk1: 'smug',
  };
  const FED = ['fed1', 'fed2', 'fed3', 'fed4', 'fed5', 'fed6', 'fed7', 'fed8', 'fed11', 'fed12', 'fed9', 'fed10'], ENOUGH = 24; // this many touches without a rest and the act is over

  /* ---------- one mood for both sides of the card ---------- */
  const S = { n: 0, at: 0, until: 0, words: 0, gap: 0, fed: -1, nag: 0, faces: [], beat: [], idle: 0, idles: 0, flipAt: -1e9, mute: null, bag: {}, img: null };
  function pick(list) { const k = list[0]; let b = S.bag[k]; if (!b || !b.length) { b = list.slice().sort(() => Math.random() - 0.5); if (b.length > 1 && b[b.length - 1] === S.last) b.unshift(b.pop()); S.bag[k] = b; } return b.pop(); }
  function say(name, o) {
    const L = (BW.LINES || {})[name]; if (!L) return; o = o || {}; const t = now(), len = (L[1] + L[2].length / 24) * 1000; S.last = name; S.until = t + len; if (!/^(oh|hm|gr|si|ch|gi|tk)\d/.test(name)) { S.words = t + len; S.gap = rnd(2600, 5200); if (BW.Own.onsay) BW.Own.onsay(L[3], len + 900); }
    BW.say(name).then((d) => { S.mute = d ? null : { L, t0: now() }; }); const f = (FACE[name.replace(/b$/, '')] || (S.fed >= 0 ? 'bored' : 'smug')).split('/'); S.faces = [[t, f[0]]]; if (f[1]) S.faces.push([t + Math.max(330, Math.min(620, L[1] * 1000)), f[1]]); S.faces.push([t + len + (S.fed >= 0 ? 2500 : 1100), S.fed >= 0 ? 'bored' : 'base']);
  }
  const talkOver = () => now() > S.until + 120, lipsOut = BW.lips; BW.lips = () => { if (!S.mute) return lipsOut(); const i = Math.floor((now() - S.mute.t0) / 1000 * 24), m = S.mute.L[2]; return i < 0 || i >= m.length ? 0 : +m[i] / 9; }; // sound off: her mouth still moves
  const quiet = () => BW.UI.calm();

  /* One touch, whatever it was. place: which entry of SAY. hard: 0 a poke, or how hard the slap was. */
  function felt(place, hard) {
    const t = now(); BW.hum(true); if (t - S.at > 12000) S.n = Math.max(0, S.n - Math.floor((t - S.at) / 1500)); S.n++; S.at = t; S.idle = 0; S.beat.push(t); if (S.beat.length > 7) S.beat.shift();
    if (S.fed < 0 && S.n >= ENOUGH) { S.fed = 0; S.nag = 0; }
    if (S.fed >= 0) { // the act is over
      if (!talkOver()) { if (++S.nag === 7 && S.last !== 'mad1') { BW.hush(); say('mad1'); } return; }
      if (S.fed < FED.length) { say(FED[S.fed++]); return; } S.fed = -1; S.n = 0; S.bag = {}; say('sit_h4'); return;
    }
    const P = SAY[place]; if (!P) return; const d = S.beat, g = d.slice(1).map((x, i) => x - d[i]), mean = g.reduce((a, b) => a + b, 0) / (g.length || 1);
    if (g.length >= 6 && mean > 170 && mean < 520 && g.every((x) => Math.abs(x - mean) < mean * 0.22) && !S.beat.told) { S.beat = []; S.beat.told = true; BW.hush(); say('quick1'); return; } if (g.length && g[g.length - 1] > 1500) S.beat.told = false;
    const spoke = t < S.words + S.gap, first = !S.words; if (!talkOver() && !(hard > 1.2 && /^(hm|oh|ch)/.test(S.last || ''))) { if (hard) startle(); return; } // she finishes her sentence; the face still jumps
    if (P.l.length && (first || (!spoke && Math.random() < 0.8))) say(pick(P.l)); else if (P.s.length && t > S.until + 160) say(pick(P.s)); else if (hard) startle();
  }
  function startle() { const t = now(); if (S.fed >= 0) return; const rest = S.faces.filter((f) => f[0] > t + 340), was = S.faces.filter((f) => f[0] <= t).pop(); S.faces = [[t, 'gasp'], [t + 340, (was && was[1] !== 'gasp' ? was[1] : 'smug')], ...rest]; if (!rest.length) S.faces.push([t + 1500, 'base']); }

  /* ---------- the things in her hands, and the rest of her ---------- */
  const THING = {
    orb: (m, x, y) => { BW.sound('file', { n: 'orb1', v: 0.8 }); B.light(m, 0, 0, 0.2, '#ffb45e'); }, staff: (m) => { BW.sound('file', { n: 'staff1', v: 0.8 }); }, lamp: () => BW.sound('file', { n: 'lamp1', v: 0.9 }), quill: () => BW.sound('file', { n: 'quill1', v: 0.8 }), crown: () => BW.sound('file', { n: 'crown1', v: 0.6 }), claw: () => BW.sound('file', { n: 'claw1', v: 0.8 }), jewel: () => BW.sound('rattle', { v: 0.9 }),
    wing: () => { BW.sound('file', { n: 'wing1', v: 0.8 }); BW.sound('file', { n: 'plume2', v: 0.5, t: 0.08 }); }, hair: () => BW.sound('file', { n: 'satin2', v: 0.5 }), eye: () => BW.sound('file', { n: 'slapl1', v: 0.35, lp: 1800 }),
  };
  const GLOW = { orb: [0.2, '#ffb45e'], staff: [0.17, '#ff8a3c'], lamp: [0.17, '#ffd27a'], quill: [0.12, '#ffe6b0'], crown: [0.16, '#d9b6ff'], jewel: [0.08, '#b28cff'], eye: [0.1, '#fff4d6'], hair: [0.13, '#b06cff'], navel: [0.06, '#ffd27a'] };
  const CENTER = { sx01: { orb: [0.109, 0.43], staff: [0.915, 0.15], lamp: [0.885, 0.45] }, sx01b: { orb: [0.892, 0.352], staff: [0.112, 0.127], lamp: [0.108, 0.39] } };
  /* touch(): asked before the body is. True when the touch was not on anything soft, so the body stays still. */
  function touch(img, id, at, hard) {
    if (!HER[id]) return false; const u = B.under(img, id, at.x, at.y); if (u[3] <= 1.12) return false; const tall = img.naturalHeight / img.naturalWidth, x = u[4], y = u[5] * tall, n = where(id, x, y, tall); if (n === 'sky' && u[3] <= 1.3) return false; if (n === 'sky') return true;
    const m = B.live.get(img); if (THING[n]) THING[n](m || { fx: [] }, x, y); else BW.sound('poke', { m: 'skin', k: 0.8, f: hard ? 1 : 0.7, t: 0.6 });
    if (m && !quiet()) { const c = CENTER[id][n] || [x, u[5]], g = GLOW[n]; if (g) B.light(m, c[0], c[1] * tall, g[0], g[1], n === 'orb' || n === 'staff' ? 1.1 : 0.7); if (n === 'wing') B.debris(m, 0, x, y, x < 0.5 ? -0.3 : 0.3, 0.5, hard || 0.7, 'plume'); else if (n === 'hair' || n === 'crown') B.debris(m, 0, x, y, 0, -0.5, 0.6, 'glitter'); else if (n === 'hand' && hard) B.debris(m, 0, x, y, 0, -0.5, 0.5, 'glitter'); }
    felt(n, hard); return true;
  }
  /* What the body reports back: which piece, and how hard. */
  const spot = (m, n, hard) => { const z = m.F.z[n], lvl = !hard ? 1 : hard < 1.08 ? 2 : 3; return z.q === 0 ? 'seat' + lvl : z.q === 4 ? 'chest' + lvl : z.q === 1 ? 'leg' : z.name === 'mail' ? 'armor' : 'wing'; };
  function poke(m, n, x, y, f) { if (!HER[m.id]) return; if (m.F.z[n].q === 2) { BW.sound('file', { n: m.F.z[n].name === 'mail' ? 'chain1' : 'plume1', v: 0.45 }); if (m.F.z[n].name === 'feather') B.debris(m, n, x, y, 0, 0.4, 0.25, 'plume'); } felt(spot(m, n, 0), 0); }
  function slap(m, n, x, y, dx, dy, f) { if (!HER[m.id]) return; const p = spot(m, n, f); if (S.talk !== 1 && /[23]$/.test(p) && talkOver()) startle(); felt(p, f); }
  function held(m, n, k) { if (!HER[m.id] || S.fed >= 0 || !talkOver()) return; S.at = now(); say(k === 1 ? 'hold1' : 'hold2'); }

  /* ---------- time passing: her face keeps up with her voice, and if you only look, she notices ---------- */
  function frame(m) {
    if (!HER[m.id] || !m.alive) return; const t = now(); let f = null; while (S.faces.length && S.faces[0][0] <= t) f = S.faces.shift(); if (f) S.face = f[1]; if (S.shown !== S.face + m.id) { S.shown = S.face + m.id; B.face(m.img, S.face || 'base'); }
    if (document.hidden || !S.at) return; const still = t - Math.max(S.at, S.until);
    if (S.fed >= 0 && still > 19000) { S.fed = -1; S.n = 0; S.bag = {}; say('back_to'); S.at = t; } else if (S.fed < 0 && still > (S.idles ? 52000 : 26000) && S.idles < 4) { S.idles++; say(pick(['idle1', 'idle2', 'idle3', 'idle4'])); }
  }
  /* The moments that are not touches: act('play' | 'hit' | 'guard') and turning her over. */
  function act(what) { if (S.fed >= 0) { S.fed = -1; S.n = 0; } BW.hush(true); BW.hum(true); say(pick([what + '1', what + '2', what + '3'])); S.at = now(); }
  function turned(back) { const t = now(); BW.sound('file', { n: 'turn1', v: 0.8 }); S.shown = ''; if (S.fed >= 0 || t - S.flipAt < 25000 || !talkOver()) return; S.flipAt = t; S.at = S.at || t; setTimeout(() => { if (talkOver()) say(back ? pick(['flip_b1', 'flip_b2']) : 'flip_f1'); }, 320); }
  function wear(name) { const t = now(); BW.hush(); S.until = 0; S.faces = [[t, name], [t + 6000, 'base']]; }
  function leave() { BW.hush(); BW.hum(false); S.faces = [[now(), 'base']]; S.fed = -1; S.n = 0; S.at = 0; S.idles = 0; }
  BW.Own = { touch, poke, slap, held, frame, act, turned, wear, leave, say, onsay: null, names: ['base', 'smug', 'sultry', 'giggle', 'gasp', 'angry', 'bored'], is: (id) => !!HER[id], _: S, where };
})();
