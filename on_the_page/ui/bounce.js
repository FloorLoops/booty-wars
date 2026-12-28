/* Booty Wars: touch a painting and what is in it moves.
   Every cheek, thigh, hanging skirt and plate traced in game/zones.js is its own piece, cut to its true outline on the painting. Soft ones are small
   sheets of springs: a tap lands where the finger lands, that spot gives way, the dent travels, the weight swings and settles. Hard ones rattle whole.
   What a piece is made of, how firm it is, how much skin is showing and how big it is decide how quick, how far and how long it moves.
   One hidden WebGL canvas draws for every card on the page; the picture is copied onto a canvas laid over the card's own <img>, and removed when things
   settle. Without WebGL, soft-edged patches of the painting slide instead.

   tap    one touch: that piece alone jiggles; the thigh under it only feels a little of it
   press  hold and drag: it stretches with you; let go and it snaps back
   slap   a quick flick, or a second tap: a dent, a ripple that runs across the piece and on into the thigh, and whatever the material does about it
   live   a painting with a "live" entry in paintings.js never quite holds still: wings, hair, cloth and lights move by themselves.
          live: { sway: [[cx, cy, rx, ry, pivot x, pivot y, turn, dx, dy, beats a second, phase], ...], glow: [[x, y, r, strength, beats a second, phase, 'r,g,b'], ...] }
   With reduced motion on, nothing moves: the painting lights up where you touched, once. */
(function () {
  const BW = window.BW, U = BW.UI, clamp = U.clamp, MAX = 8, TAU = 6.2832;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- what things are made of ---------- */
  /* k quickness, d how fast it dies, rp how fast the small waves die, amp how far it travels, bulk how much a squeeze bulges, reach how far it can be pulled, life.
     w the ripple of a slap: [crests, speed, wavelength, height, seconds], in radii of the piece. gl shine, gi glints. fx what flies off. buzz for the phone.
     crunch: how many smaller cracks follow each touch. rigid: [shakes a second, travel, turn] is a solid piece. Words after a # say what the numbers are after. */
  const MATS = {
    skin: { k: 1.0, d: 1.0, rp: 0.8, amp: 1.1, bulk: 1.15, reach: 1.05, life: 1.1, w: [2.6, 5.0, 0.44, 0.060, 0.34], gl: 1, blush: 1, buzz: [16] },
    sheer: { k: 1.07, d: 1.08, rp: 0.9, amp: 1.0, bulk: 1.1, reach: 0.98, life: 1.05, w: [2.6, 5.4, 0.42, 0.050, 0.30], gl: 1.4, gi: 0.25, blush: 0.6, fx: 'glitter', buzz: [15] }, // tights: held a little, sparkling
    silk: { k: 0.92, d: 0.95, rp: 0.85, amp: 1.06, bulk: 1.0, reach: 1.0, life: 1.1, w: [3.2, 4.3, 0.50, 0.052, 0.38], gl: 2.4, buzz: [13] }, // slides, and the light slides with it
    velvet: { k: 0.93, d: 1.3, rp: 1.4, amp: 0.9, bulk: 1.0, reach: 0.9, life: 1.0, w: [2, 3.8, 0.62, 0.042, 0.30], gl: 1.3, buzz: [12] },
    cloth: { k: 1.14, d: 1.4, rp: 1.5, amp: 0.82, bulk: 0.95, reach: 0.76, life: 0.9, w: [1.8, 5.0, 0.58, 0.034, 0.21], gl: 0.6, fx: 'lint', buzz: [13] },
    kilt: { k: 0.86, d: 1.1, rp: 1.0, amp: 0.95, bulk: 0.8, reach: 0.95, life: 1.1, w: [2.6, 3.8, 0.60, 0.046, 0.34], gl: 0.5, buzz: [12] }, // loose: swings after
    lycra: { k: 1.12, d: 1.12, rp: 0.95, amp: 0.93, bulk: 1.1, reach: 0.92, life: 1.0, w: [2.6, 5.8, 0.43, 0.045, 0.26], gl: 1, buzz: [14] },
    denim: { k: 1.34, d: 1.85, rp: 2.2, amp: 0.62, bulk: 0.8, reach: 0.52, life: 0.75, w: [1.2, 5.6, 0.74, 0.026, 0.16], gl: 0.35, fx: 'lint', buzz: [20] }, // holds tight: one thump
    leather: { k: 1.28, d: 1.5, rp: 1.6, amp: 0.72, bulk: 0.85, reach: 0.6, life: 0.85, w: [1.8, 6.6, 0.52, 0.032, 0.18], gl: 2.2, buzz: [18] },
    gloss: { k: 1.2, d: 1.3, rp: 1.3, amp: 0.8, bulk: 0.95, reach: 0.7, life: 0.9, w: [2.2, 6.4, 0.48, 0.038, 0.21], gl: 3, buzz: [17] },
    wool: { k: 1.05, d: 1.5, rp: 1.6, amp: 0.8, bulk: 0.9, reach: 0.8, life: 0.9, w: [1.6, 4.2, 0.62, 0.034, 0.24], gl: 0.3, fx: 'lint', buzz: [11] },
    quilt: { k: 0.95, d: 1.6, rp: 1.9, amp: 0.85, bulk: 1.3, reach: 0.8, life: 0.95, w: [1.3, 3.4, 0.80, 0.044, 0.28], gl: 0.3, fx: 'fluff', buzz: [11] },
    plush: { k: 0.92, d: 1.5, rp: 1.7, amp: 0.92, bulk: 1.2, reach: 0.95, life: 0.95, w: [1.4, 3.2, 0.78, 0.046, 0.30], gl: 0.3, fx: 'fluff', buzz: [10] },
    fur: { k: 0.94, d: 1.25, rp: 1.1, amp: 0.88, bulk: 1.0, reach: 0.88, life: 1.15, w: [3, 2.7, 0.54, 0.052, 0.60], gl: 0.6, fx: 'tuft', buzz: [11] }, // the pile is still waving when the flesh has stopped
    hide: { k: 1.08, d: 1.1, rp: 0.9, amp: 0.85, bulk: 1.0, reach: 0.7, life: 1.0, w: [2.4, 5.2, 0.46, 0.042, 0.27], gl: 1.5, buzz: [18] },
    peach: { k: 1.0, d: 1.2, rp: 1.0, amp: 0.85, bulk: 1.3, reach: 0.8, life: 1.0, w: [2.2, 4.2, 0.50, 0.046, 0.33], gl: 0.8, buzz: [14] },
    scale: { k: 0.9, d: 1.2, rp: 1.2, amp: 0.72, bulk: 0.7, reach: 0.55, life: 1.1, w: [4, 4.4, 0.34, 0.024, 0.55], gl: 2, gi: 1, buzz: [9, 14, 9, 14, 9] }, // soft underneath, hard on top: it moves as one weight, and the scales tip and flash row by row
    sequin: { k: 0.96, d: 1.05, rp: 0.95, amp: 1.0, bulk: 1.0, reach: 0.95, life: 1.1, w: [3.4, 4.8, 0.38, 0.040, 0.42], gl: 2.2, gi: 0.8, fx: 'glitter', buzz: [14] },
    mail: { k: 0.84, d: 1.25, rp: 1.2, amp: 0.82, bulk: 0.6, reach: 0.75, life: 1.1, w: [3, 3.4, 0.38, 0.040, 0.46], gl: 1.6, gi: 0.9, buzz: [10, 10, 10] }, // a heavy curtain of rings
    leaf: { k: 0.88, d: 1.5, rp: 1.2, amp: 0.75, bulk: 0.9, reach: 0.75, life: 1.1, w: [3, 2.9, 0.50, 0.054, 0.60], gl: 0.6, fx: 'leaf', buzz: [9] },
    feather: { k: 0.9, d: 1.3, rp: 1.1, amp: 0.85, bulk: 0.8, reach: 0.85, life: 1.15, w: [3, 3.0, 0.48, 0.052, 0.55], gl: 1.4, gi: 0.3, fx: 'leaf', buzz: [10] },
    jelly: { k: 0.8, d: 0.42, rp: 0.3, amp: 1.2, bulk: 0.9, reach: 0.95, life: 2.1, w: [4.5, 3.6, 0.38, 0.075, 0.85], gl: 2.6, fx: 'drop', buzz: [10, 30, 10, 30, 10] },
    goo: { k: 0.6, d: 2.6, rp: 2.6, amp: 0.9, bulk: 1.2, reach: 1.25, life: 1.5, w: [1.2, 2.0, 0.85, 0.055, 0.50], gl: 3, fx: 'drop', buzz: [22] }, // stretches, sticks, creeps back
    cloud: { k: 0.55, d: 1.5, rp: 1.3, amp: 1.15, bulk: 1.2, reach: 0.75, life: 1.5, w: [2, 1.7, 0.90, 0.080, 1.0], gl: 0.3, fx: 'puff', buzz: [7] },
    sofa: { k: 1.25, d: 0.85, rp: 1.5, amp: 0.85, bulk: 1.3, reach: 0.7, life: 1.1, w: [1.3, 4.2, 0.80, 0.036, 0.25], gl: 1.8, fx: 'dust', buzz: [12, 40, 8] },
    sail: { k: 0.7, d: 1.15, rp: 1.1, amp: 0.85, bulk: 0.7, reach: 0.62, life: 1.3, w: [2.2, 3.0, 0.80, 0.055, 0.55], gl: 0.4, buzz: [9] },
    land: { k: 0.62, d: 1.3, rp: 1.4, amp: 0.5, bulk: 1.2, reach: 0.45, life: 1.3, w: [2, 2.6, 0.70, 0.040, 0.70], gl: 0.4, fx: 'dust', buzz: [40] },
    crust: { k: 1.02, d: 1.7, rp: 0.55, amp: 0.66, bulk: 0.9, reach: 0.5, life: 1.2, w: [6, 4.2, 0.20, 0.026, 0.46], gl: 0.5, gi: 0.35, fx: 'crumb', crunch: 3, buzz: [7, 16, 6, 14, 8, 12, 5, 10, 4] }, // crunchy: gives way in small cracking steps, like a boot on fresh snow
    fresh: { k: 1.42, d: 0.6, rp: 0.5, amp: 0.98, bulk: 1.45, reach: 0.8, life: 1.35, w: [3.4, 6.2, 0.36, 0.054, 0.42], gl: 1.7, fx: 'juice', buzz: [9, 18, 6] }, // ripe fruit flicked with a finger: taut, quick, springs straight back and keeps trembling
    rock: { k: 0.6, d: 1.5, rp: 1.6, amp: 0.42, bulk: 1.1, reach: 0.35, life: 1.2, w: [1.8, 2.8, 0.70, 0.030, 0.55], gl: 0.3, fx: 'rubble', buzz: [45] }, // a small earthquake
    plate: { rigid: [13, 0.055, 0.024], d: 7, reach: 0.09, life: 1.4, ring: 1, fx: 'spark', buzz: [8, 24, 8] },
    glass: { rigid: [17, 0.032, 0.012], d: 8, reach: 0.05, life: 1.3, ring: 0.8, fx: 'glitter', buzz: [6, 18, 6] },
    stone: { rigid: [21, 0.016, 0.006], d: 13, reach: 0.03, life: 0.8, w: [3, 9, 0.30, 0.0085, 0.13], gl: 0.4, fx: 'dust', buzz: [28] }, // a hard knock and a fast shiver over the surface
  };
  const CHEEK = 0, THIGH = 1, DRAPE = 2, KIT = 3, BOSOM = 4, soft = (q) => q === CHEEK || q === BOSOM;
  const PART = [{ k: 1, a: 1 }, { k: 1.2, a: 0.62 }, { k: 0.76, a: 0.9 }, { k: 1, a: 1 }, { k: 1, a: 0.84 }]; // a thigh is quicker and moves less than a cheek; hanging cloth is slower
  /* How one piece moves: its material, then size on the painting, muscle, skin on show, sauce, and the card's own firm and perk. */
  function feel(q, mat, R, F) {
    const t = F.tone, p = F.perk ? 1 : 0, f = F.firm || 1, big = F.big ? 1 : 0, P = PART[q];
    if (mat.rigid) return { rigid: 1, hz: mat.rigid[0] * (big ? 0.6 : 1) * clamp(Math.pow(0.085 / R, 0.25), 0.8, 1.2), travel: mat.rigid[1], turn: mat.rigid[2], damp: mat.d * (big ? 0.6 : 1), reach: mat.reach, life: mat.life * (big ? 1.4 : 1) };
    const hz = (2.3 * clamp(Math.pow(0.085 / R, 0.35), 0.75, 1.32) * mat.k * (0.84 + 0.6 * t) * P.k * f * (p ? 1.35 : 1)) / (big ? 1.7 : 1);
    const A = (mat.amp * (1.2 - 0.58 * t) * (0.92 + 0.22 * F.bare) * (1 + 0.1 * F.spice) * P.a * (p ? 1.15 : 1)) / Math.sqrt(f);
    return { hz, damp: (1.5 * mat.d * (0.78 + 0.85 * t) * f) / (big ? 1.5 : 1), ripple: Math.min(0.9, 0.3 * mat.rp * (1.12 - 0.35 * F.bare)), bulk: 1.45 * mat.bulk, tap: 1.45 * hz * A, slap: 3.5 * hz * A, reach: 0.78 * mat.reach * (1.15 - 0.5 * t) * P.a, life: 3 * mat.life * (big ? 1.6 : 1) * (1 + 0.15 * F.spice), up: p };
  }

  /* ---------- the pieces of a painting ---------- */
  /* An outline is 24 distances, clockwise from the right, in eighteenths of the piece's radius (base 36). Beside each stands what lies beyond it:
     0 the other cheek, 1 open air, 2 its own thigh or cheek, 3 a belt, a hem, more of the same body. That decides how sharply the movement stops there. */
  const DIRS = 24, EDGES = [[0.76, 1.0, 0.5, 1.7], [0.95, 1.1, 0.8, 0.8], [0.84, 1.22, 0.62, 0.7], [0.76, 1.0, 0.5, 2.2]]; // where the movement starts to fade, where it is gone, where it starts to be held, how hard
  const known = new Map();
  function parts(id) {
    let F = known.get(id); if (F) return F; const S = BW.FLESH && BW.FLESH[id];
    if (S) F = { tone: S.f[0], bare: S.f[1], spice: S.f[2], big: S.big, firm: S.firm, perk: S.perk, wet: S.wet, dance: S.dance, cold: S.cold, z: S.z.map((a) => ({ q: a[0], mat: MATS[a[1]] || MATS.cloth, name: a[1], x: a[2], y: a[3], R: a[4], own: a[5], o: Float32Array.from(a[6], (c) => parseInt(c, 36) / 18), e: Array.from(a[7], (c) => EDGES[+c]) })) };
    else F = { tone: 0.4, bare: 0, spice: 0.3, z: BW.PAINT[id].c.slice(0, MAX).map((c) => ({ q: CHEEK, mat: MATS.cloth, name: 'cloth', x: c[0], y: c[1], R: c[2], own: [], o: new Float32Array(DIRS).fill(1), e: Array(DIRS).fill(EDGES[2]) })) };
    F.z.forEach((z) => { z.far = Math.max(...z.o) * 1.46; }); F.soft = F.z.map((z, i) => i).filter((i) => soft(F.z[i].q)); F.z.forEach((z) => { if (z.q !== BOSOM) z.own = z.own.filter((i) => F.z[i].q !== BOSOM); }); known.set(id, F); return F;
  }
  /* The outline in one direction: [distance, fade from, fade to, hold from, hold]. */
  const way = [0, 0, 0, 0, 0];
  function toward(z, dx, dy) { let f = (Math.atan2(dy, dx) / TAU) * DIRS; if (f < 0) f += DIRS; const i = Math.floor(f) % DIRS, j = (i + 1) % DIRS, b = f - Math.floor(f), a = 1 - b, p = z.e[i], q = z.e[j]; way[0] = z.o[i] * a + z.o[j] * b; for (let n = 0; n < 4; n++) way[n + 1] = p[n] * a + q[n] * b; return way; }

  /* ---------- the sheet of springs: a disc, stretched over the piece so that 1 is always its outline ---------- */
  const N = 29, NN = N * N, EDGE = 1.62, H = (2 * EDGE) / (N - 1), PX = new Float32Array(NN), PY = new Float32Array(NN), IN = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, x = -EDGE + i * H, y = -EDGE + j * H; PX[k] = x; PY[k] = y; if (Math.hypot(x, y) < EDGE - H * 0.6 && i && j && i < N - 1 && j < N - 1) IN.push(k); }
  const INSIDE = Int32Array.from(IN), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function piece(z, F) {
    const s = { d: z, k: feel(z.q, z.mat, z.R, F), mx: 0, my: 0, still: true, hit: -9, hf: 0, sgn: 1, o: -1, nx: 0, ny: 0, src: z.own || [], ax: 0, ay: -1 };
    if (s.k.rigid) { s.v = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }; return s; }
    s.x = new Float32Array(NN); s.y = new Float32Array(NN); s.p = new Float32Array(NN); s.q = new Float32Array(NN); s.hold = new Float32Array(NN);
    for (let a = 0; a < INSIDE.length; a++) {
      const k = INSIDE[a], x = PX[k], y = PY[k], r = Math.hypot(x, y) || 1e-6, w = toward(z, x, y), e = clamp((r - w[3]) / 0.85, 0, 1.3), up = clamp(-y / r, 0, 1), dn = clamp(y / r, 0, 1);
      s.hold[k] = z.q === DRAPE ? Math.pow(clamp((-y - 0.15) / 1.0, 0, 1), 2) * 2.4 : e * e * w[4] * (z.q === THIGH ? 1.2 : 1 + 0.9 * up - 0.5 * dn) + (z.q === THIGH ? 0.05 : 0);
    }
    return s;
  }
  function follow(s) { s.near = new Float32Array(NN); const wide = s.d.q === DRAPE; for (let a = 0; a < INSIDE.length; a++) { const k = INSIDE[a], t = PX[k] * s.ax + PY[k] * s.ay; s.near[k] = smooth(wide ? -0.6 : 0.1, wide ? 0.7 : 1.1, t); } } // the end of a thigh or a skirt that hangs from a cheek

  /* One short step for one soft piece. */
  function ease(m, n, dt) {
    const z = m.z[n], K = z.k, G = m.grab && m.grab.n === n ? m.grab : null, B = m.beat * z.sgn, o = z.o < 0 ? null : m.z[z.o], w = TAU * K.hz;
    const push = o ? Math.max(0, (z.mx - o.mx) * z.nx + (z.my - o.my) * z.ny - 0.1) * w * w * 0.22 : 0; let fx0 = 0, fy0 = 0;
    for (const i of z.src) { const s = m.z[i], g = (s.d.R / z.d.R) / z.src.length; fx0 += s.mx * g; fy0 += s.my * g; } const D = z.d.q === DRAPE, led = z.near && Math.abs(fx0) + Math.abs(fy0) > 0.004, pull = led ? w * w * (D ? 1.6 : 0.8) : 0; if (led) { const g = D ? 0.85 : 0.34; fx0 *= g; fy0 *= g; }
    if (z.still && !G && !B && !push && !led) return; z.still = false;
    const { x, y, p, q, hold, near } = z, c2 = Math.pow((w * EDGE) / 2.9, 2), hh = 1 / (H * H), bulk = c2 * K.bulk, rim = w * w * 5, core = w * w * 0.22; let ev = 0;
    for (let a = 0; a < INSIDE.length; a++) {
      const k = INSIDE[a], l = k - 1, r = k + 1, u = k - N, d = k + N, X = x[k], Y = y[k], stiff = 1 + 1.6 * (X * X + Y * Y);
      let fx = c2 * (x[l] + x[r] + x[u] + x[d] - 4 * X) * hh + bulk * ((x[r] - 2 * X + x[l]) + (y[d + 1] - y[u + 1] - y[d - 1] + y[u - 1]) * 0.25) * hh - (core + rim * hold[k]) * stiff * X - K.damp * p[k] * 2 + K.ripple * (p[l] + p[r] + p[u] + p[d] - 4 * p[k]) * hh;
      let fy = c2 * (y[l] + y[r] + y[u] + y[d] - 4 * Y) * hh + bulk * ((y[d] - 2 * Y + y[u]) + (x[d + 1] - x[u + 1] - x[d - 1] + x[u - 1]) * 0.25) * hh - (core + rim * hold[k]) * stiff * Y - K.damp * q[k] * 2 + K.ripple * (q[l] + q[r] + q[u] + q[d] - 4 * q[k]) * hh;
      if (B) fy += B * (1 - Math.min(1, hold[k]) * 0.5); if (push) { const c = Math.max(0, PX[k] * z.nx + PY[k] * z.ny); fx -= push * z.nx * c; fy -= push * z.ny * c; }
      if (pull) { const t = pull * near[k]; fx += t * (fx0 - X); fy += t * (fy0 - Y); }
      if (G) { const gx = PX[k] - G.x, gy = PY[k] - G.y, d2 = gx * gx + gy * gy; if (d2 < 1.7) { const s = Math.exp(-d2 / 0.3); fx += 1500 * s * (G.dx - X) - 70 * s * p[k] + 260 * gx * Math.exp(-d2 / 0.16) * G.in; fy += 1500 * s * (G.dy - Y) - 70 * s * q[k] + 260 * gy * Math.exp(-d2 / 0.16) * G.in; } }
      NX[k] = p[k] + fx * dt; NY[k] = q[k] + fy * dt;
    }
    let sx = 0, sy = 0, e = 0; const C = INSIDE.length; for (let a = 0; a < C; a++) { const k = INSIDE[a]; p[k] = NX[k]; q[k] = NY[k]; x[k] += p[k] * dt; y[k] += q[k] * dt; sx += x[k]; sy += y[k]; e += x[k] * x[k] + y[k] * y[k]; ev += p[k] * p[k] + q[k] * q[k]; }
    z.mx = (sx / C) * 2.4; z.my = (sy / C) * 2.4; if (e / C < 2e-8 && ev / C < 4e-6 && !G && !B && !led) { z.still = true; z.mx = z.my = 0; x.fill(0); y.fill(0); p.fill(0); q.fill(0); }
  }
  function rattle(m, n, dt) { // a solid piece shakes whole, and turns a little
    const z = m.z[n], K = z.k, G = m.grab && m.grab.n === n ? m.grab : null, B = m.beat * z.sgn * 0.02; if (z.still && !G && !B) return; z.still = false; const v = z.v, w2 = Math.pow(TAU * K.hz, 2), f = Math.exp(-K.damp * dt), tx = G ? G.dx : 0, ty = (G ? G.dy : 0) + B * 0.02;
    v.vx = (v.vx + (tx - v.x) * w2 * dt) * f; v.vy = (v.vy + (ty - v.y) * w2 * dt) * f; v.vr = (v.vr - v.r * w2 * 0.7 * dt) * f; v.x += v.vx * dt; v.y += v.vy * dt; v.r += v.vr * dt; z.mx = v.x; z.my = v.y;
    if (!G && !B && Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.r) < 1e-5 && Math.abs(v.vx) + Math.abs(v.vy) + Math.abs(v.vr) < 1e-3) { z.still = true; v.x = v.y = v.r = v.vx = v.vy = v.vr = z.mx = z.my = 0; }
  }
  /* A touch at (qx, qy) on a piece: the spot is pushed outward from the finger, and the whole weight is sent away from it and down. A slap says which way. */
  function strike(z, qx, qy, force, s) {
    const K = z.k, l = Math.hypot(qx, qy); z.still = false; if (l > 1.1) { qx *= 1.1 / l; qy *= 1.1 / l; } let dx = s ? s.dx : -qx * 0.95, dy = s ? s.dy : -qy * 0.95 + (K.up ? -0.6 : 0.55); const D = Math.hypot(dx, dy) || 1; dx /= D; dy /= D;
    if (K.rigid) { const w = TAU * K.hz, a = K.travel * force * (s ? 1.5 : 0.8) * w; z.v.vx += dx * a; z.v.vy += dy * a; z.v.vr += (qx * dy - qy * dx) * K.turn * force * (s ? 1.6 : 0.9) * w; return; }
    const N1 = 2.4 * K.tap * force * (s ? 1.9 : 1), F1 = K.slap * force * (s ? 1.42 : 1);
    for (let a = 0; a < INSIDE.length; a++) { const k = INSIDE[a], gx = PX[k] - qx, gy = PY[k] - qy, d2 = gx * gx + gy * gy, near = Math.exp(-d2 / (s ? 0.27 : 0.2)) * N1, far = Math.exp(-d2 / 1.1) * F1; z.p[k] += gx * near + dx * far; z.q[k] += gy * near + dy * far; }
  }

  /* ---------- the painter ---------- */
  const VS = `attribute vec2 r; attribute vec3 o; attribute vec4 f; uniform vec4 crop; varying vec2 v; varying float s; varying vec4 fw;
    void main(){ v = r; s = o.z; fw = f; vec2 q = (r + o.xy - crop.xy)/crop.zw; gl_Position = vec4(q.x*2.-1., 1.-q.y*2., 0., 1.); }`;
  const FS = `precision highp float;
    varying vec2 v; varying float s; varying vec4 fw; uniform sampler2D t; uniform float tall; uniform int n; uniform vec4 c[${MAX}]; uniform vec4 e[${MAX}];
    /* rings of light on metal. c: x, y, radius    e: ring radius, ring strength, glint
       ripples of a slap.       ra: x, y, how far the front has run, height    rb: wavelength, width of the train, shine, glints    rc: blush, grain, reach, palm */
    uniform int rn; uniform vec4 ra[4]; uniform vec4 rb[4]; uniform vec4 rc[4];
    #ifdef LIVE
    uniform int sn; uniform vec4 sa[${MAX}]; uniform vec4 sb[${MAX}]; uniform int gn; uniform vec4 ga[${MAX}]; uniform vec4 gb[${MAX}];
    #endif
    float hash(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7)))*43758.5453); }
    void main(){
      vec2 p = vec2(v.x, v.y*tall), off = vec2(0.); float light = 0., shade = 0., blush = 0.; vec3 lamp = vec3(0.);
      #ifdef LIVE
      for (int i=0;i<${MAX};i++){ if(i>=sn) break; vec2 g = (p - sa[i].xy)/sa[i].zw; float u = dot(g,g); if(u<1.){ float w = (1.-u)*(1.-u); vec2 q = p - sb[i].xy; off += vec2(q.y,-q.x)*sb[i].z*w; off.y -= sb[i].w*w; } }
      for (int i=0;i<${MAX};i++){ if(i>=gn) break; vec2 g = p - ga[i].xy; lamp += gb[i].rgb*ga[i].w*exp(-dot(g,g)/(ga[i].z*ga[i].z)); }
      #endif
      for (int i=0;i<${MAX};i++){ if(i>=n) break; vec2 g = p - c[i].xy; float R = c[i].z, L = length(g);
        light += exp(-pow((L/R - e[i].x)/.10, 2.))*e[i].y*smoothstep(1.12,.94,L/R); light += exp(-pow((g.x+g.y*.45)/R*1.1 - e[i].z, 2.)*22.)*smoothstep(1.06,.86,L/R)*e[i].y*1.3; }
      for (int i=0;i<4;i++){ if(i>=rn) break; float w = i==0 ? fw.x : i==1 ? fw.y : i==2 ? fw.z : fw.w; if(w<.004) continue;
        vec2 g = p - ra[i].xy; float L = length(g) + 1e-5, q = L - ra[i].z, a = exp(-q*q/(rb[i].y*rb[i].y))*exp(-L/rc[i].z)*w*smoothstep(0.,.16*rc[i].w,L), h = 6.2832*q/rb[i].x; vec2 d = g/L;
        off -= d*ra[i].w*a*sin(h); shade += dot(d, vec2(-.5,-.86))*cos(h)*ra[i].w*6.2832/rb[i].x*a*rb[i].z;
        if(rb[i].w>0.){ vec2 z = p/rc[i].y; z.y *= 1.5; float row = floor(z.y); z.x += .5*mod(row,2.); vec2 id = vec2(floor(z.x),row), m = fract(z) - vec2(.5,0.); float k = hash(id), one = smoothstep(1.,.62,4.4*m.x*m.x + m.y*m.y*m.y); light += rb[i].w*a*one*smoothstep(.35,.8,k)*(.45+.55*sin(h+k*5.))*(1.15-m.y); }
        blush += .72*rc[i].x*exp(-L*L/(rc[i].w*rc[i].w))*w; }
      vec2 a = p + off; vec3 k = texture2D(t, clamp(vec2(a.x, a.y/tall), 0., 1.)).rgb;
      vec3 col = k + light*(vec3(1.,.93,.78)*.42 + k*.55); float hi = smoothstep(.45,.95,dot(k,vec3(.35,.5,.15))), z = clamp(s + shade, -.34, .42);
      col *= 1. + z*(1. + hi*.9); col = mix(col, col*vec3(1.13,.79,.77) + vec3(.035,0.,.004), clamp(blush,0.,1.)); gl_FragColor = vec4(col + lamp*(.35+k),1.);
    }`;
  let gl = null, cv = null, loc = null, dead = false, progs = {}, quad = null; const tex = new Map();
  function start() {
    if (gl || dead) return gl;
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
      if (!gl) throw 0;
      const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const make = (lively) => {
        const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, (lively ? '#define LIVE\n' : '') + FS)); ['r', 'o', 'f'].forEach((a, i) => gl.bindAttribLocation(pr, i, a)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
        const l = {}; for (const u of ['t', 'crop', 'tall', 'n', 'rn', 'sn', 'gn']) l[u] = gl.getUniformLocation(pr, u); for (const u of ['c', 'e', 'ra', 'rb', 'rc', 'sa', 'sb', 'ga', 'gb']) l[u] = gl.getUniformLocation(pr, u + '[0]'); return { pr, l };
      };
      progs = { use(lively) { const k = lively ? 'live' : 'plain'; if (!progs[k]) progs[k] = make(lively); if (progs.now !== k) { gl.useProgram(progs[k].pr); progs.now = k; } loc = progs[k].l; } };
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); progs.use(false);
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; tex.clear(); live.forEach((m) => { m.mesh = null; }); dead = true; setTimeout(() => { dead = false; }, 1500); });
    } catch (e) { if (window.__bounceLog) window.__bounceLog(e); gl = null; dead = true; }
    return gl;
  }
  function texture(img) {
    const key = img.currentSrc || img.src; let x = tex.get(key);
    if (x) { tex.delete(key); tex.set(key, x); gl.bindTexture(gl.TEXTURE_2D, x); return; }
    if (tex.size >= 6) { const [k, old] = tex.entries().next().value; gl.deleteTexture(old); tex.delete(k); }
    x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); tex.set(key, x);
  }
  /* The part of the painting that can move, as a fine net. Each knot knows which pieces carry it, and how much. */
  function net(m) {
    let x0 = 9, y0 = 9, x1 = -9, y1 = -9, small = 9; for (const { d } of m.z) { const r = d.R * d.far; x0 = Math.min(x0, d.x - r); x1 = Math.max(x1, d.x + r); y0 = Math.min(y0, d.y * m.tall - r); y1 = Math.max(y1, d.y * m.tall + r); small = Math.min(small, d.R); }
    let gap = small * 0.1; while (((x1 - x0) / gap) * ((y1 - y0) / gap) > 15000) gap *= 1.06; const nx = Math.max(12, Math.ceil((x1 - x0) / gap)), ny = Math.max(12, Math.ceil((y1 - y0) / gap)), V = (nx + 1) * (ny + 1), data = new Float32Array(V * 5), idx = new Uint16Array(nx * ny * 6), carry = m.z.map(() => [[], [], [], [], [], [], []]);
    for (let j = 0, v = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, v++) {
      const x = x0 + ((x1 - x0) * i) / nx, y = y0 + ((y1 - y0) * j) / ny; data[v * 5] = x; data[v * 5 + 1] = y / m.tall;
      m.z.forEach(({ d }, n) => {
        const dx = x - d.x, dy = y - d.y * m.tall, l = Math.hypot(dx, dy) || 1e-6; if (l > d.R * d.far) return; const w = toward(d, dx, dy), u = l / (d.R * w[0]), k = 1 - (d.mat.rigid ? smooth(0.97, 1.1, u) : smooth(w[1], w[2], u)); if (k < 0.004) return;
        const gx = ((dx / l) * u + EDGE) / H, gy = ((dy / l) * u + EDGE) / H; if (gx <= 0 || gy <= 0 || gx >= N - 1 || gy >= N - 1) return; const ix = Math.floor(gx), iy = Math.floor(gy); [v, iy * N + ix, gx - ix, gy - iy, k, dx, dy].forEach((q, a) => carry[n][a].push(q));
      });
    }
    for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.set([a, b, c, b, d, c], q); q += 6; }
    const vb = gl.createBuffer(), ib = gl.createBuffer(), wb = gl.createBuffer(), fw = new Float32Array(V * 4); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, wb); gl.bufferData(gl.ARRAY_BUFFER, fw, gl.DYNAMIC_DRAW);
    return { data, fw, vb, ib, wb, count: idx.length, carry: carry.map(([v, k, a, b, w, x, y]) => ({ v: Int32Array.from(v), k: Int32Array.from(k), a: Float32Array.from(a), b: Float32Array.from(b), w: Float32Array.from(w), x: Float32Array.from(x), y: Float32Array.from(y) })) };
  }
  function lay(m) { // springs to knots
    const D = m.mesh.data; for (let v = 2; v < D.length; v += 5) D[v] = D[v + 1] = D[v + 2] = 0;
    m.mesh.carry.forEach((C, n) => {
      const z = m.z[n], R = z.d.R, Ry = R / m.tall; if (z.still) return;
      if (z.k.rigid) { const t = z.v; for (let i = 0; i < C.v.length; i++) { const o = C.v[i] * 5; D[o + 2] += (t.x * R - t.r * C.y[i]) * C.w[i]; D[o + 3] += ((t.y * R + t.r * C.x[i]) / m.tall) * C.w[i]; } return; }
      const { x, y } = z, S = (0.3 / H) * Math.sqrt(z.d.mat.gl);
      for (let i = 0; i < C.v.length; i++) { const k = C.k[i], a = C.a[i], b = C.b[i], g = C.w[i], o = C.v[i] * 5, w0 = (1 - a) * (1 - b) * g, w1 = a * (1 - b) * g, w2 = (1 - a) * b * g, w3 = a * b * g;
        D[o + 2] += (x[k] * w0 + x[k + 1] * w1 + x[k + N] * w2 + x[k + N + 1] * w3) * R; D[o + 3] += (y[k] * w0 + y[k + 1] * w1 + y[k + N] * w2 + y[k + N + 1] * w3) * Ry;
        D[o + 4] += clamp(((y[k] - y[k + N] + y[k + 1] - y[k + N + 1]) * 0.36 + (x[k] - x[k + 1] + x[k + N] - x[k + N + 1]) * 0.16) * S, -0.17, 0.2) * g; } }); // light slides over a slope that tips
  }

  /* ---------- one painting on the move ---------- */
  const live = new Map(); // img -> its movement
  let raf = 0;

  function cropOf(img) { // which part of the painting the <img> shows, following object-fit and object-position
    const w = img.clientWidth || 1, h = img.clientHeight || 1, W = img.naturalWidth || 1, HH = img.naturalHeight || 1, st = getComputedStyle(img);
    if (st.objectFit !== 'cover') return [0, 0, 1, 1];
    const s = Math.max(w / W, h / HH), fw = w / (W * s), fh = h / (HH * s), pos = st.objectPosition.split(' ').map((x) => parseFloat(x) / 100);
    return [(1 - fw) * (isNaN(pos[0]) ? 0.5 : pos[0]), (1 - fh) * (isNaN(pos[1]) ? 0.5 : pos[1]), fw, fh];
  }
  /* Where on the painting a touch landed, as fractions of the whole painting. */
  function spot(img, x, y) { const r = img.getBoundingClientRect(), c = cropOf(img); return [c[0] + ((x - r.left) / r.width) * c[2], c[1] + ((y - r.top) / r.height) * c[3]]; }
  /* The piece under a touch: [which, across, down, how far out (1 is its outline)], then the spot on the painting, then how far outside the outline, in widths of the painting. What is worn on top is touched first. */
  function under(img, id, x, y) {
    const [px, py] = spot(img, x, y), tall = img.naturalHeight / img.naturalWidth, F = parts(id); let best = null, score = 99;
    F.z.forEach((z, i) => { const dx = px - z.x, dy = (py - z.y) * tall, l = Math.hypot(dx, dy) || 1e-6, w = z.R * toward(z, dx, dy)[0], u = l / w, s = u < 1 ? u * 0.5 - (z.q === KIT ? 1 : soft(z.q) ? 0.12 : 0) : u + 0.5; if (s < score) { score = s; best = [i, (dx / l) * u, (dy / l) * u, u, px, py, l - w]; } });
    return best;
  }
  /* A touch counts only on the painted part itself, give or take the edge of a fingertip. Anywhere else nothing moves. */
  const SLACK = 7; // pixels on the screen
  const miss = (img, hit) => hit[6] > 0 && hit[6] * (img.getBoundingClientRect().width / cropOf(img)[2]) > SLACK;

  function begin(img, id) {
    stop(img); const F = parts(id), tall = img.naturalHeight / img.naturalWidth, over = U.h('canvas.jig', { 'aria-hidden': 'true' }); img.after(over);
    const m = { img, id, F, over, ctx: over.getContext('2d', { alpha: true }), tall, z: F.z.map((z) => piece(z, F)), t: 0, end: 0, last: 0, kicks: [], rip: [], fx: [], grab: null, beat: 0, dance: null, slow: 0, left: 0, life: 0 };
    let odd = 0; m.z.forEach((s, i) => {
      m.life = Math.max(m.life, s.k.life); if (soft(s.d.q)) { s.sgn = odd++ & 1 ? -1 : 1; let near = 9; F.z.forEach((z, j) => { if (j === i || z.q !== s.d.q || z.q === BOSOM) return; const dx = z.x - s.d.x, dy = (z.y - s.d.y) * tall, l = Math.hypot(dx, dy); if (l < near && l < (z.R + s.d.R) * 1.35) { near = l; s.o = j; s.nx = dx / l; s.ny = dy / l; } }); }
    });
    m.z.forEach((s) => { if (!s.src.length) { if (!soft(s.d.q)) s.sgn = 0; return; } let x = 0, y = 0; for (const i of s.src) { x += F.z[i].x - s.d.x; y += (F.z[i].y - s.d.y) * tall; } const l = Math.hypot(x, y) || 1; s.ax = x / l; s.ay = y / l; if (!soft(s.d.q)) s.sgn = s.src.length > 1 ? 0 : m.z[s.src[0]].sgn * 0.35; if (!s.k.rigid) follow(s); });
    live.set(img, m); fit(m); return m;
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const ready = (img, fn) => { if (img.complete && img.naturalWidth) return true; if (fn) img.addEventListener('load', fn, { once: true }); return false; };
  const size = (z, F) => clamp(0.7 + z.R * 4 + (F.big ? 0.5 : 0), 0.8, 1.9);
  const mine = (img, id) => { const m = live.get(img); return m && m.id === id ? m : begin(img, id); };
  /* Twerkers dance to any touch. The shameless ones answer a slap with a wiggle of their own. */
  function dance(m, after, beats, force, lead) { const z = m.z[m.F.soft[0]]; if (!z) return 0; const hz = z.k.rigid ? 3 : clamp(z.k.hz, 2.3, 3.4); m.dance = { from: m.t + after, to: m.t + after + beats / hz, hz, f: force, way: m.z[lead].sgn < 0 ? -1 : 1 }; return after + beats / hz; }

  const crackle = (m, i, x, y, p, s) => { const c = m.z[i].d.mat.crunch || 0; for (let j = 1; j <= c; j++) m.kicks.push({ i, t: m.t + j * 0.058, p: p * (0.62 - j * 0.12), x: x + Math.random() * 0.5 - 0.25, y: y + Math.random() * 0.5 - 0.25, s }); };

  /* tap(img, id, {x, y} on screen or null, {force, quiet}) */
  function tap(img, id, at, o) {
    o = o || {}; if (!img || !BW.PAINT[id]) return; if (!ready(img, () => tap(img, id, at, o))) return;
    const F = parts(id), any = F.soft[Math.floor(Math.random() * F.soft.length)], hit = at ? under(img, id, at.x, at.y) : [any, Math.random() * 0.8 - 0.4, -0.35, 0], lead = hit[0], force = o.force || 1; if (at && miss(img, hit)) return;
    if (!o.quiet) BW.sound('poke', { m: F.z[lead].name, k: size(F.z[lead], F), t: F.tone, q: F.z[lead].q, beats: F.dance ? 7 : 0 }); if (U.calm()) { glow(img, F, lead); return; }
    const m = mine(img, id); let last = 0; // a finger moves the one piece it lands on; something that shakes the whole card moves each of them, every one in its own time
    if (at) { m.kicks.push({ i: lead, t: m.t, p: force, x: hit[1], y: hit[2] }); crackle(m, lead, hit[1], hit[2], force); }
    else F.soft.forEach((i) => { const late = i === lead ? 0 : 0.03 + Math.random() * 0.09; last = Math.max(last, late); m.kicks.push({ i, t: m.t + late, p: force * (0.75 + Math.random() * 0.3), x: Math.random() * 0.9 - 0.45, y: -0.15 - Math.random() * 0.35 }); });
    if (F.dance) last = dance(m, 0.05, 7, force, lead); m.end = Math.max(m.end, m.t + last + m.life); go();
  }

  /* slap(img, id, {x, y} on screen or null, {dx, dy which way the hand goes, force, quiet, plain: no star, no shake}) */
  function slap(img, id, at, o) {
    o = o || {}; if (!img || !BW.PAINT[id]) return; if (!ready(img, () => slap(img, id, at, o))) return;
    const F = parts(id), any = F.soft[Math.floor(Math.random() * F.soft.length)]; let hit = at ? under(img, id, at.x, at.y) : null; if (hit && miss(img, hit)) return; if (!hit) { const z = F.z[any], x = Math.random() * 0.5 - 0.25, y = 0.05 + Math.random() * 0.25; hit = [any, x, y, 0, z.x + x * z.R, z.y + (y * z.R * img.naturalWidth) / img.naturalHeight]; }
    const n = hit[0], d = F.z[n], M = d.mat, f = clamp(o.force || 1, 0.5, 1.5); if (!o.quiet) BW.sound('slap', { m: d.name, k: size(d, F), t: F.tone, f, wet: F.wet, big: F.big }); if (U.calm()) { glow(img, F, n); return; }
    const m = mine(img, id), z = m.z[n]; let dx = o.dx, dy = o.dy; if (dx === undefined || (!dx && !dy)) { dx = (z.sgn < 0 ? -1 : 1) * 0.75; dy = -0.65; } const l = Math.hypot(dx, dy); dx /= l; dy /= l;
    m.kicks.push({ i: n, t: m.t, p: f, x: hit[1], y: hit[2], s: { dx, dy } }); crackle(m, n, hit[1], hit[2], f, { dx, dy }); m.z.forEach((s, i) => { if (i !== n && s.k.rigid && s.src.includes(n)) m.kicks.push({ i, t: m.t + 0.03, p: f * 0.5, x: 0, y: -0.6, s: { dx, dy } }); });
    m.slow = o.plain ? 0 : 0.06; ripple(m, n, hit[4], hit[5], f); if (!o.plain) { sparks(m, n, hit[4], hit[5], dx, dy, f); shake(img, dx, dy, f); if (!o.quiet) buzz(M.buzz); }
    const last = F.dance ? dance(m, 0.12, 9, Math.min(1.2, f), n) : F.spice >= 0.85 && d.q === CHEEK && !M.rigid ? dance(m, 0.62, 3, 0.36, n) : 0; m.end = Math.max(m.end, m.t + last + m.life); go();
  }
  const buzz = (b) => { try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(b); } catch (e) { /* no motor */ } };
  function shake(img, dx, dy, f) { const el = img.closest('.rv-turn,.card,.slot,.pic,.face,.ppic') || img.parentElement; if (!el || !el.animate) return; const a = 5 * f, t = (k, r) => ({ transform: `translate(${(dx * a * k).toFixed(1)}px,${(dy * a * k).toFixed(1)}px) rotate(${(dx * r).toFixed(2)}deg)` }); try { el.animate([t(0, 0), t(1, 0.7), t(-0.55, -0.4), t(0.25, 0.15), t(0, 0)], { duration: 260, easing: 'ease-out', composite: 'add' }); } catch (e) { /* an old browser: no shake */ } }

  /* The ripple itself is drawn by the painter, pixel by pixel. It runs over the piece that was hit and on into the thigh or skirt that belongs to it. */
  function ripple(m, n, px, py, f) {
    const z = m.z[n], M = z.d.mat; z.hit = m.t; z.hf = f; if (!M.w || !start()) return; if (!m.mesh) m.mesh = net(m); let q = [0, 1, 2, 3].find((i) => !m.rip[i]); if (q === undefined) q = m.rip.indexOf(m.rip.reduce((a, b) => (a.t < b.t ? a : b)));
    m.rip[q] = { t: m.t, x: px, y: py * m.tall, R: z.d.R, M, f, soft: m.F.big ? 0.75 : 1.2 - 0.32 * m.F.tone, slow: m.F.big ? 0.6 : 1, blush: m.F.cold ? 0 : (M.blush || 0) * clamp(m.F.bare * 1.1, 0, 1) }; const W = m.mesh.fw; for (let v = q; v < W.length; v += 4) W[v] = 0;
    m.mesh.carry.forEach((C, i) => { const own = i === n ? 1 : z.src.includes(i) || m.z[i].src.includes(n) ? 0.6 : 0; if (!own || m.z[i].k.rigid) { if (i !== n) return; } for (let a = 0; a < C.v.length; a++) { const v = C.v[a] * 4 + q; W[v] = Math.max(W[v], C.w[a] * own); } });
    gl.bindBuffer(gl.ARRAY_BUFFER, m.mesh.wb); gl.bufferData(gl.ARRAY_BUFFER, W, gl.DYNAMIC_DRAW);
  }

  /* press(img, id, {x, y}, {slap}): take hold. Returns { move(x, y), up(quietly) }, or null when there is nothing to hold there. up() decides what it was: a tap, a pull, a flick or a second tap, which is a slap. */
  let lastTap = { t: -1e9 };
  function press(img, id, at, o) {
    if (!img || !BW.PAINT[id] || !ready(img) || U.calm()) return null; const hit = under(img, id, at.x, at.y); if (miss(img, hit)) return null;
    if (o && o.slap) { slap(img, id, at); return { move() {}, up() {} }; }
    const m = mine(img, id), z = m.z[hit[0]], K = z.k, r = img.getBoundingClientRect(), crop = cropOf(img), per = (r.width / crop[2]) * z.d.R, g = { n: hit[0], x: hit[1], y: hit[2], dx: 0, dy: 0, tx: 0, ty: 0, in: 1 }, t0 = at.t || performance.now(), trail = [[t0, at.x, at.y]]; let far = 0, open = true; // t is the moment of the event itself: on a busy phone it can be handled late
    m.grab = g; m.dance = null; m.end = m.t + 1e6; go();
    return {
      move(x, y, t) { if (!open) return; trail.push([t || performance.now(), x, y]); if (trail.length > 24) trail.shift(); const dx = (x - at.x) / per, dy = (y - at.y) / per, l = Math.hypot(dx, dy) || 1e-6, s = (K.reach * (1 - Math.exp(-l / (K.reach * 1.25)))) / l; far = Math.max(far, l); g.tx = dx * s; g.ty = dy * s; if (l > 0.12) g.in = 0; },
      up(quietly, t) {
        if (!open) return; open = false; if (m.grab === g) m.grab = null; m.end = m.t + m.life; if (live.get(img) !== m || quietly) return; const now = t || performance.now(), pulled = Math.hypot(g.dx, g.dy), fl = flick(trail, t0, now, per);
        if (fl) { const mid = { x: (at.x + fl.x) / 2, y: (at.y + fl.y) / 2 }; slap(img, id, miss(img, under(img, id, mid.x, mid.y)) ? at : mid, fl); lastTap.t = -1e9; } else if (far < 0.16 && now - t0 < 420) { if (now - lastTap.t < 340 && lastTap.img === img && Math.hypot(at.x - lastTap.x, at.y - lastTap.y) < 46) { slap(img, id, at); lastTap.t = -1e9; } else { tap(img, id, at); lastTap = { t: now, img, x: at.x, y: at.y }; } } else if (pulled > 0.04) BW.sound('poke', { m: z.d.name, k: size(z.d, m.F), t: m.F.tone, q: z.d.q });
      },
    };
  }
  /* Was that a flick? Quick, and still moving at the end. size: the radius of the piece in screen pixels, so that a small one on a phone needs only a small flick. */
  function flick(trail, t0, now, size) { const far = clamp(size * 0.8, 16, 26), fast = clamp(size * 0.0055, 0.14, 0.35); const e = trail[trail.length - 1], a = trail[0], dt = now - t0, dx = e[1] - a[1], dy = e[2] - a[2], l = Math.hypot(dx, dy); if (dt > 320 || l < far || now - e[0] > 90) return null; const v = l / Math.max(16, e[0] - t0); return v < fast ? null : { dx: dx / l, dy: dy / l, force: clamp(0.65 + v * 0.45, 0.8, 1.5), x: e[1], y: e[2] }; }

  function fit(m) {
    const r = m.img.getBoundingClientRect(), cw = m.img.clientWidth || 1, dpr = Math.min(Math.min(window.devicePixelRatio || 1, 2.5) * clamp(r.width / cw, 1, 4), Math.max(1, 1600 / cw)); // sharper when zoomed in
    m.w = Math.max(2, Math.round(m.img.clientWidth * dpr)); m.h = Math.max(2, Math.round(m.img.clientHeight * dpr)); if (m.over.width !== m.w || m.over.height !== m.h) { m.over.width = m.w; m.over.height = m.h; }
    m.over.style.left = m.img.offsetLeft + 'px'; m.over.style.top = m.img.offsetTop + 'px'; m.over.style.width = m.img.clientWidth + 'px'; m.over.style.height = m.img.clientHeight + 'px';
    m.crop = cropOf(m.img);
  }
  function stop(img) { const m = live.get(img); if (m) { if (m.mesh && gl) for (const b of [m.mesh.vb, m.mesh.ib, m.mesh.wb]) gl.deleteBuffer(b); m.over.remove(); live.delete(img); } }

  const TICK = 1 / 480;
  function step(m, dt) {
    m.t += dt; for (let q = m.kicks.length - 1; q >= 0; q--) { const k = m.kicks[q]; if (k.t > m.t) continue; m.kicks.splice(q, 1); const z = m.z[k.i]; if (z.d.mat.ring) { z.hit = m.t; z.hf = k.p; } strike(z, k.x, k.y, k.p, k.s); }
    if (!m.grab && !m.dance && m.z.every((z) => z.still)) return;
    m.left += dt; while (m.left >= TICK) { m.left -= TICK; if (m.grab) { const g = m.grab, s = 1 - Math.exp(-TICK / 0.028); g.dx += (g.tx - g.dx) * s; g.dy += (g.ty - g.dy) * s; }
      m.beat = 0; if (m.dance) { const d = m.dance, a = m.t - m.left; if (a >= d.to) m.dance = null; else if (a > d.from) m.beat = 105 * d.f * d.way * Math.sin(TAU * d.hz * (a - d.from)); }
      for (let n = 0; n < m.z.length; n++) if (m.z[n].k.rigid) rattle(m, n, TICK); else if (m.z[n].k.hz > 5) { ease(m, n, TICK / 2); ease(m, n, TICK / 2); } else ease(m, n, TICK); }
  }
  const C = new Float32Array(MAX * 4), E = new Float32Array(MAX * 4), RA = new Float32Array(16), RB = new Float32Array(16), RC = new Float32Array(16);
  function rings(m) { // light running over metal
    C.fill(0); E.fill(0); let n = 0; for (const z of m.z) { if (!z.d.mat.ring || n >= MAX) continue; const a = m.t - z.hit, k = n * 4; if (a < 0 || a > 2) continue; const f = Math.exp(-a * 4.2) * z.d.mat.ring; C[k] = z.d.x; C[k + 1] = z.d.y * m.tall; C[k + 2] = z.d.R; E[k] = 0.15 + a * 2.5; E[k + 1] = f * Math.min(1, a * 30) * (z.hf || 1); E[k + 2] = -1.5 + a * 4.4; n++; } return n;
  }
  function waves(m) {
    let n = 0; for (let i = 0; i < 4; i++) { const r = m.rip[i], k = i * 4; RA[k + 3] = RC[k] = RB[k + 3] = 0; RB[k] = RB[k + 1] = RC[k + 1] = RC[k + 2] = RC[k + 3] = 1; if (!r) continue; const [crests, speed, len, high, secs] = r.M.w, a = m.t - r.t; if (a > 2.4) { m.rip[i] = null; continue; } n = i + 1;
      RA[k] = r.x; RA[k + 1] = r.y; RA[k + 2] = r.R * speed * r.slow * a; RA[k + 3] = r.R * high * r.f * r.soft * Math.exp((-a * r.slow) / secs) * Math.min(1, a / 0.018); RB[k] = r.R * len; RB[k + 1] = r.R * (len * crests * 0.36 + a * 0.4); RB[k + 2] = 0.42 * Math.sqrt(r.M.gl); RB[k + 3] = (r.M.gi || 0) * 1.5 * r.f * Math.exp((-a * r.slow) / (secs * 1.4));
      RC[k] = r.blush * Math.min(1, a / 0.05) * Math.exp(-a / 0.85) * Math.min(1, r.f) * smooth(2.4, 1.7, a); RC[k + 1] = r.R * 0.115; RC[k + 2] = r.R * 2.7; RC[k + 3] = r.R * 0.46; } return n;
  }
  function paint(m) {
    const n = rings(m);
    if (start()) {
      if (cv.width !== m.w || cv.height !== m.h) { cv.width = m.w; cv.height = m.h; }
      try {
        progs.use(!!m.alive); gl.viewport(0, 0, m.w, m.h); texture(m.img); gl.uniform1i(loc.t, 0); if (m.alive) living(m); gl.uniform4fv(loc.crop, m.crop); gl.uniform1f(loc.tall, m.tall); gl.uniform1i(loc.n, n); gl.uniform4fv(loc.c, C); gl.uniform4fv(loc.e, E); gl.uniform1i(loc.rn, waves(m)); gl.uniform4fv(loc.ra, RA); gl.uniform4fv(loc.rb, RB); gl.uniform4fv(loc.rc, RC);
        gl.disableVertexAttribArray(2); gl.vertexAttrib4f(2, 0, 0, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!m.mesh) m.mesh = net(m); lay(m); gl.bindBuffer(gl.ARRAY_BUFFER, m.mesh.vb); gl.bufferData(gl.ARRAY_BUFFER, m.mesh.data, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
        gl.enableVertexAttribArray(2); gl.bindBuffer(gl.ARRAY_BUFFER, m.mesh.wb); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 16, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.mesh.ib); gl.drawElements(gl.TRIANGLES, m.mesh.count, gl.UNSIGNED_SHORT, 0);
        m.ctx.drawImage(cv, 0, 0); if (m.fx.length) fly(m); return;
      } catch (err) { if (window.__bounceLog) window.__bounceLog(err); gl = null; dead = true; }
    }
    flat(m); if (m.fx.length) fly(m);
  }
  /* The slow life of a living painting: every sway has its own beat, with a smaller, faster one on top so it never looks like a machine. */
  const SA = new Float32Array(MAX * 4), SB = new Float32Array(MAX * 4), GA = new Float32Array(MAX * 4), GB = new Float32Array(MAX * 4);
  function living(m) {
    const L = BW.PAINT[m.id].live, t = m.t, wave = (hz, ph) => Math.sin(TAU * (hz * t + ph)) * 0.8 + Math.sin(TAU * (hz * 2.3 * t + ph * 1.7)) * 0.2, up = m.rise = Math.min(1, (m.rise || 0) + 0.02);
    L.sway.slice(0, MAX).forEach((s, i) => { const k = i * 4, v = wave(s[9], s[10]) * up; SA[k] = s[0]; SA[k + 1] = s[1] * m.tall; SA[k + 2] = s[2]; SA[k + 3] = s[3] * m.tall; SB[k] = s[4]; SB[k + 1] = s[5] * m.tall; SB[k + 2] = s[6] * v; SB[k + 3] = s[8] * v; });
    L.glow.slice(0, MAX).forEach((g, i) => { const k = i * 4, c = g[6].split(','); GA[k] = g[0]; GA[k + 1] = g[1] * m.tall; GA[k + 2] = g[2]; GA[k + 3] = g[3] * up * (0.5 + 0.5 * wave(g[4], g[5])); for (let q = 0; q < 3; q++) GB[k + q] = +c[q]; });
    gl.uniform1i(loc.sn, Math.min(MAX, L.sway.length)); gl.uniform4fv(loc.sa, SA); gl.uniform4fv(loc.sb, SB); gl.uniform1i(loc.gn, Math.min(MAX, L.glow.length)); gl.uniform4fv(loc.ga, GA); gl.uniform4fv(loc.gb, GB);
  }
  /* alive(img, id): start a painting that has a live entry. It stops by itself when the picture leaves the page. */
  function alive(img, id, tries) {
    if (!BW.PAINT[id] || !BW.PAINT[id].live || U.calm() || !start()) return; if (!img.isConnected || !img.complete || !img.naturalWidth) { if ((tries || 0) < 60) setTimeout(() => alive(img, id, (tries || 0) + 1), 100); return; }
    const m = mine(img, id); m.alive = true; go();
  }

  /* ---------- what flies off: drawn in ink on top of the painting ---------- */
  function sparks(m, n, px, py, dx, dy, f) {
    const z = m.z[n].d, M = z.mat, R = z.R, rnd = (a, b) => a + Math.random() * (b - a), y = py * m.tall, add = (k, c, fn) => { for (let i = 0; i < c; i++) m.fx.push(Object.assign({ k, t0: m.t, x: px, y, vx: 0, vy: 0, g: 0, life: 0.5, s: R * 0.1, r: rnd(0, TAU), vr: rnd(-6, 6) }, fn(i))); };
    const spread = (v) => { const a = Math.atan2(dy, dx) + rnd(-1.15, 1.15), q = rnd(0.45, 1) * v * R; return { vx: Math.cos(a) * q, vy: Math.sin(a) * q - R * 1.2 }; }, tint = () => shadeOf(m, px, py);
    const c = Math.round(9 * f); switch (M.fx) {
      case 'glitter': add('twink', c + 5, () => ({ ...spread(5.5), g: R * 9, life: rnd(0.35, 0.85), s: R * rnd(0.05, 0.12) })); break;
      case 'tuft': { const q = tint(); add('tuft', c + 3, () => ({ ...spread(4), g: R * 5, drag: 3, life: rnd(0.6, 1.2), s: R * rnd(0.13, 0.24), c: q })); break; }
      case 'fluff': add('puff', c, () => ({ ...spread(2.6), drag: 3.5, life: rnd(0.5, 1.0), s: R * rnd(0.07, 0.15), c: '#fff8ea' })); break;
      case 'lint': { const q = tint(); add('puff', Math.round(c * 0.7), () => ({ ...spread(2.4), drag: 4, life: rnd(0.35, 0.65), s: R * rnd(0.04, 0.085), c: q })); break; }
      case 'puff': add('puff', c + 3, () => ({ ...spread(1.9), drag: 2, life: rnd(0.9, 1.7), s: R * rnd(0.13, 0.3), c: '#f4f1ff' })); break;
      case 'leaf': { const q = tint(); add('leaf', c + 4, () => ({ ...spread(4.4), g: R * 6, drag: 2.4, life: rnd(0.8, 1.5), s: R * rnd(0.1, 0.17), c: q })); break; }
      case 'drop': { const q = tint(); add('drop', c, () => ({ ...spread(5), g: R * 15, life: rnd(0.45, 0.8), s: R * rnd(0.05, 0.1), c: q })); break; }
      case 'dust': add('puff', c + 2, () => ({ ...spread(2.2), drag: 3, life: rnd(0.5, 1.1), s: R * rnd(0.06, 0.15), c: '#cdbfa8' })); add('chip', 5, () => ({ ...spread(4), g: R * 16, life: rnd(0.4, 0.7), s: R * rnd(0.03, 0.06), c: tint() })); break;
      case 'crumb': add('puff', Math.round(c * 0.6), () => ({ ...spread(2.4), drag: 3, life: rnd(0.4, 0.8), s: R * rnd(0.05, 0.11), c: '#e6e9f0' })); add('chip', c + 7, () => ({ ...spread(4.6), g: R * 13, life: rnd(0.5, 0.95), s: R * rnd(0.03, 0.075), c: tint() })); break;
      case 'juice': add('drop', c + 3, () => ({ ...spread(5.6), g: R * 15, life: rnd(0.4, 0.75), s: R * rnd(0.035, 0.08), c: '#ffcf8a' })); break;
      case 'rubble': add('puff', c + 4, () => ({ ...spread(1.6), drag: 2, life: rnd(0.8, 1.5), s: R * rnd(0.09, 0.2), c: '#a99c88' })); add('chip', c, () => ({ ...spread(3.2), g: R * 11, life: rnd(0.6, 1.1), s: R * rnd(0.05, 0.1), c: tint() })); break;
      case 'spark': add('spark', c + 6, () => ({ ...spread(8), g: R * 14, life: rnd(0.22, 0.5), s: R * rnd(0.09, 0.17) })); break;
    }
    if (m.F.wet) add('drop', c + 4, () => ({ ...spread(6), g: R * 15, life: rnd(0.4, 0.75), s: R * rnd(0.035, 0.075), c: '#d7f2ff' }));
  }
  /* Where the piece ends in open air, nearest to the way it is swinging: motion lines belong beside a cheek, never across its neighbor. */
  function air(z, dx, dy) { let best = null, top = -2; for (let i = 0; i < DIRS; i++) { if (z.e[i] !== EDGES[1] || z.e[(i + 1) % DIRS] !== EDGES[1] || z.e[(i + DIRS - 1) % DIRS] !== EDGES[1]) continue; const a = (i / DIRS) * TAU, d = Math.abs(Math.cos(a) * dx + Math.sin(a) * dy) - 0.3 * Math.abs(Math.sin(a)); if (d > top) { top = d; best = a; } } return best; }
  let dab = null;
  function shadeOf(m, x, y) { try { if (!dab) { dab = document.createElement('canvas'); dab.width = dab.height = 3; dab = dab.getContext('2d', { willReadFrequently: true }); } const W = m.img.naturalWidth, h = m.img.naturalHeight, s = W * 0.03; dab.drawImage(m.img, clamp(x * W - s / 2, 0, W - s), clamp(y * h - s / 2, 0, h - s), s, s, 0, 0, 3, 3); const d = dab.getImageData(1, 1, 1, 1).data, l = (v) => Math.min(255, Math.round(v * 1.12 + 26)); return `rgb(${l(d[0])},${l(d[1])},${l(d[2])})`; } catch (e) { return '#f0dcc0'; } }
  function fly(m) {
    const g = m.ctx, u = m.w / m.crop[2], X = (x) => (x - m.crop[0]) * u, Y = (y) => (y / m.tall - m.crop[1]) * (m.h / m.crop[3]), INK = '#1a090b'; g.save(); g.lineJoin = g.lineCap = 'round';
    m.fx = m.fx.filter((p) => m.t - p.t0 < p.life);
    for (const p of m.fx) {
      const a = m.t - p.t0; if (a < 0) continue; const f = a / p.life, d = p.drag ? (1 - Math.exp(-p.drag * a)) / p.drag : a, x = X(p.x + p.vx * d), y = Y(p.y + p.vy * d + 0.5 * p.g * a * a), s = p.s * u; if (s < 0.4) continue; g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, x, y);
      if (p.k === 'star') { const q = s * (0.72 + f * 0.5), n = p.seed.length; g.globalAlpha = f < 0.5 ? 1 : (1 - f) / 0.5; g.rotate(p.r); g.lineWidth = Math.max(1.2, s * 0.045); g.strokeStyle = INK; g.fillStyle = '#fff4d6'; p.seed.forEach((k, i) => { const b = (i / n) * TAU, i0 = q * (0.52 + f * 0.25), o0 = q * (0.62 + 0.62 * k), w = 0.17; g.beginPath(); g.moveTo(Math.cos(b - w) * i0, Math.sin(b - w) * i0); g.lineTo(Math.cos(b) * o0, Math.sin(b) * o0); g.lineTo(Math.cos(b + w) * i0, Math.sin(b + w) * i0); g.closePath(); g.stroke(); g.fill(); }); }
      else if (p.k === 'arc') { g.globalAlpha = 0.95 * (1 - f * f); const q = s * (1 + f * 0.1), w = 0.3 * (1 - f * 0.45); for (const [c, l] of [[INK, 0.055], ['#fff4d6', 0.028]]) { g.beginPath(); g.arc(0, 0, q, p.a - w, p.a + w); g.strokeStyle = c; g.lineWidth = Math.max(1, s * l); g.stroke(); } }
      else if (p.k === 'twink') { g.globalAlpha = (1 - f) * (0.45 + 0.55 * Math.abs(Math.sin(a * 26 + p.r))); g.beginPath(); g.arc(0, 0, Math.max(0.7, s * 0.22), 0, TAU); g.fillStyle = '#fff6da'; g.fill(); }
      else if (p.k === 'spark') { g.globalAlpha = 1 - f; const vx = p.vx, vy = p.vy + p.g * a, l = Math.hypot(vx, vy) || 1; g.beginPath(); g.moveTo(0, 0); g.lineTo((-vx / l) * s * 1.6, (-vy / l) * s * 1.6); g.strokeStyle = f < 0.4 ? '#fffbe6' : '#ffb84a'; g.lineWidth = Math.max(1, s * 0.22); g.stroke(); }
      else { g.globalAlpha = f < 0.6 ? 1 : (1 - f) / 0.4; g.rotate(p.k === 'drop' ? Math.atan2(p.vy + p.g * a, p.vx) - Math.PI / 2 : p.r + p.vr * a); g.beginPath();
        if (p.k === 'puff') { const q = s * (0.8 + f * 1.3), c = g.createRadialGradient(0, 0, q * 0.15, 0, 0, q); c.addColorStop(0, p.c); c.addColorStop(0.55, p.c); c.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha *= 0.62; g.fillStyle = c; g.arc(0, 0, q, 0, TAU); g.fill(); continue; } else if (p.k === 'tuft') { g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.75, s, s * 0.1); g.quadraticCurveTo(0, -s * 0.15, -s, 0); } else if (p.k === 'leaf') { g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.8, s, 0); g.quadraticCurveTo(0, s * 0.8, -s, 0); }
        else if (p.k === 'drop') { g.moveTo(0, -s * 1.7); g.quadraticCurveTo(s, 0, 0, s); g.quadraticCurveTo(-s, 0, 0, -s * 1.7); } else { g.moveTo(-s, -s * 0.5); g.lineTo(s * 0.4, -s); g.lineTo(s, s * 0.4); g.lineTo(-s * 0.3, s * 0.8); g.closePath(); }
        if (p.k !== 'puff') { g.strokeStyle = INK; g.lineWidth = Math.max(1, s * 0.22); g.stroke(); } g.fillStyle = p.c; g.fill(); }
    }
    g.restore();
  }

  /* No WebGL: soft-edged patches of the painting, slid and squashed by the average of each piece. */
  let patch = null;
  function flat(m) {
    const g = m.ctx, W = m.w / m.crop[2], HH = m.h / m.crop[3], ox = -m.crop[0] * W, oy = -m.crop[1] * HH; g.globalAlpha = 1; g.drawImage(m.img, ox, oy, W, HH);
    patch = patch || document.createElement('canvas');
    for (const z of m.z) {
      const c = z.d, r = c.R * W * 1.25, S = Math.ceil(r * 2), x = c.x * W + ox, y = c.y * HH + oy, sq = clamp(z.my * 0.6, -0.3, 0.3), a = m.t - z.hit, ring = c.mat.ring && a >= 0 ? Math.exp(-a * 4.2) : 0; if (S < 4 || (z.still && ring < 0.02)) continue;
      patch.width = patch.height = S; const q = patch.getContext('2d');
      q.save(); q.translate(r + z.mx * c.R * W, r + z.my * c.R * W); q.scale(1 + sq * 0.5, 1 - sq * 0.5); q.drawImage(m.img, ox - x, oy - y, W, HH); q.restore();
      q.globalCompositeOperation = 'destination-in'; const f = q.createRadialGradient(r, r, r * 0.45, r, r, r); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = f; q.fillRect(0, 0, S, S); q.globalCompositeOperation = 'source-over';
      g.drawImage(patch, x - r, y - r);
      if (ring > 0.02) { g.strokeStyle = `rgba(255,238,205,${0.6 * ring})`; g.lineWidth = r * 0.09; g.beginPath(); g.arc(x, y, Math.max(1, (0.15 + a * 2.5) * c.R * W), 0, 7); g.stroke(); }
    }
  }
  function frame(now) {
    raf = 0;
    for (const [img, m] of live) {
      const rest = m.t >= m.end && !m.kicks.length && !m.grab; if (rest && m.alive && now - m.last < 30) continue; // half speed is plenty for breathing
      let dt = m.last ? clamp((now - m.last) / 1000, 0, rest ? 0.07 : 0.034) : 0.016; m.last = now;
      if (!img.isConnected) { stop(img); continue; } if (m.slow > 0) { m.slow -= dt; dt *= 0.3; } // a slap lands, and for a blink everything holds its breath
      step(m, dt); if (!m.alive && rest && m.t >= m.end) { stop(img); continue; }
      if (m.img.clientWidth) paint(m);
    }
    if (live.size) raf = requestAnimationFrame(frame);
  }
  /* Reduced motion: one still wash of light, then it is gone. */
  function glow(img, F, lead) {
    stop(img); if (img._glow) { img._glow.remove(); clearTimeout(img._gt); }
    const over = U.h('canvas.jig', { 'aria-hidden': 'true' }); img.after(over); const m = { img, over }; fit(m); const g = over.getContext('2d'), W = m.w / m.crop[2], HH = m.h / m.crop[3];
    g.globalCompositeOperation = 'lighter';
    F.z.forEach((c, i) => { if (i !== lead) return; const x = (c.x - m.crop[0]) * W, y = (c.y - m.crop[1]) * HH, r = c.R * W * 1.25, f = g.createRadialGradient(x, y, 0, x, y, r), a = 0.42; f.addColorStop(0, `rgba(255,232,190,${a})`); f.addColorStop(0.7, `rgba(255,232,190,${a * 0.5})`); f.addColorStop(1, 'rgba(255,232,190,0)'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); });
    img._glow = over; img._gt = setTimeout(() => { over.remove(); img._glow = null; }, 650);
  }
  /* The middle of the action, for cropping: keeps the point of the painting in every small frame. */
  function focus(id) { const c = BW.PAINT[id].c, x = c.reduce((t, a) => t + a[0], 0) / c.length, y = c.reduce((t, a) => t + a[1], 0) / c.length; return [x, y]; }
  /* hold(el, img, id): fingers and mouse on a painting. A piece can be tapped, held and dragged, flicked or tapped twice; a flick may start outside it; a tap anywhere else moves nothing. */
  function hold(el, img, id) {
    let h = null, from = null, trail = null; const near = (e) => ready(img) && !miss(img, under(img, id, e.clientX, e.clientY));
    el.addEventListener('touchstart', (e) => { if (e.touches.length === 1 && !U.calm() && near(e.touches[0])) e.preventDefault(); }, { passive: false }); // no scrolling away with a cheek in hand
    el.addEventListener('pointerdown', (e) => { if (e.button || h) return; from = { x: e.clientX, y: e.clientY, id: e.pointerId, t: e.timeStamp }; trail = [[from.t, from.x, from.y]]; h = press(img, id, from); if (h) { try { el.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } } });
    el.addEventListener('pointermove', (e) => { if (!from || e.pointerId !== from.id) return; if (h) h.move(e.clientX, e.clientY, e.timeStamp); else trail.push([e.timeStamp, e.clientX, e.clientY]); });
    const up = (e) => { if (!from || e.pointerId !== from.id) return; if (h) h.up(e.type === 'pointercancel', e.timeStamp); else if (e.type === 'pointerup') { if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 10) tap(img, id, from); else swipe(img, id, trail, from.t, e.timeStamp); } h = from = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  /* A flick that started beside a cheek and ran across it. */
  function swipe(img, id, trail, t0, t) { if (!ready(img)) return false; const F = parts(id), R = F.z[F.soft[0]].R * (img.getBoundingClientRect().width / cropOf(img)[2]), f = flick(trail, t0, t || performance.now(), R); if (!f) return false; const a = trail[0]; for (let i = 1; i < 12; i++) { const x = a[1] + ((f.x - a[1]) * i) / 11, y = a[2] + ((f.y - a[2]) * i) / 11; if (under(img, id, x, y)[3] < 0.8) { slap(img, id, { x, y }, f); return true; } } return false; }
  addEventListener('resize', () => live.forEach((m) => fit(m)));
  BW.Bounce = { tap, slap, press, swipe, hold, stop, focus, alive, live, parts, under, mats: MATS, webgl: () => !!start(), _: { piece, ease, rattle, strike, feel, INSIDE, N, EDGE, step, begin } };
})();
