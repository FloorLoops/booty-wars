/* Booty Wars: the body under the paint. No drawing in here, so it also runs in Node for the tests.
   A painting is a net of points (game/bodies.js). Every soft point is a bit of flesh on springs: tied to its neighbors, tied to the bone under it, and free
   where there is only air. A touch puts a real push on the points under the hand, and everything after that is the net answering:
     the dent, the ring running out from it, the weight swinging back, one cheek bumping the other, the ripple going on down the thigh and dying at the knee.
   Bone never moves, so a hip, a waist, a knee keep their shape. A plate is one solid piece on straps: flesh carries it along, and a blow on it comes out into the
   skin around its rim as a quick, small, short shiver. Lengths are painting widths, times are seconds. */
(function (root) {
  const BW = root.BW || (root.BW = {}), TAU = 6.283185, clamp = (x, a, b) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const CHEEK = 0, THIGH = 1, DRAPE = 2, KIT = 3, BOSOM = 4;

  /* ---------- what things are made of ----------
     k quickness, d how fast the swing dies, v how fast the small waves die, amp how far it travels, sq how much a squeeze bulges (water does not compress), reach how far it can be pulled, life
     lag: [swings a second, how fast that dies, share] what lies on the flesh and arrives late: fur, loose cloth, rings, leaves
     gl shine, gi glints, blush, fx what flies off, buzz for the phone, crunch small cracks after a touch
     rigid: [shivers a second, travel, turn, seconds it rings] a solid piece */
  const MATS = {
    skin: { k: 1.0, d: 1.0, v: 1.0, amp: 1.1, sq: 1.15, reach: 1.05, life: 1.1, gl: 1, blush: 1, buzz: [16] },
    sheer: { k: 1.07, d: 1.08, v: 1.1, amp: 1.0, sq: 1.1, reach: 0.98, life: 1.05, gl: 1.4, gi: 0.25, blush: 0.6, fx: 'glitter', buzz: [15] },
    silk: { k: 0.94, d: 0.95, v: 1.0, amp: 1.06, sq: 1.0, reach: 1.0, life: 1.1, gl: 2.4, lag: [4.2, 0.3, 0.3], buzz: [13] },
    velvet: { k: 0.93, d: 1.3, v: 1.7, amp: 0.9, sq: 1.0, reach: 0.9, life: 1.0, gl: 1.3, lag: [3.6, 0.45, 0.2], buzz: [12] },
    cloth: { k: 1.14, d: 1.4, v: 1.9, amp: 0.82, sq: 0.95, reach: 0.76, life: 0.9, gl: 0.6, lag: [4.6, 0.5, 0.2], fx: 'lint', buzz: [13] },
    kilt: { k: 0.86, d: 1.1, v: 1.3, amp: 0.95, sq: 0.8, reach: 0.95, life: 1.1, gl: 0.5, lag: [2.4, 0.28, 0.5], buzz: [12] },
    lycra: { k: 1.12, d: 1.12, v: 1.1, amp: 0.93, sq: 1.1, reach: 0.92, life: 1.0, gl: 1, buzz: [14] },
    denim: { k: 1.34, d: 1.85, v: 3.2, amp: 0.62, sq: 0.8, reach: 0.52, life: 0.75, gl: 0.35, fx: 'lint', buzz: [20] },
    leather: { k: 1.28, d: 1.5, v: 2.1, amp: 0.72, sq: 0.85, reach: 0.6, life: 0.85, gl: 2.2, buzz: [18] },
    gloss: { k: 1.2, d: 1.3, v: 1.7, amp: 0.8, sq: 0.95, reach: 0.7, life: 0.9, gl: 3, buzz: [17] },
    wool: { k: 1.05, d: 1.5, v: 2.2, amp: 0.8, sq: 0.9, reach: 0.8, life: 0.9, gl: 0.3, lag: [3.4, 0.5, 0.25], fx: 'lint', buzz: [11] },
    quilt: { k: 0.95, d: 1.6, v: 3.0, amp: 0.85, sq: 1.3, reach: 0.8, life: 0.95, gl: 0.3, lag: [3.0, 0.5, 0.2], fx: 'fluff', buzz: [11] },
    plush: { k: 0.92, d: 1.5, v: 2.6, amp: 0.92, sq: 1.2, reach: 0.95, life: 0.95, gl: 0.3, fx: 'fluff', buzz: [10] },
    fur: { k: 0.94, d: 1.25, v: 1.5, amp: 0.88, sq: 1.0, reach: 0.88, life: 1.25, gl: 0.6, lag: [3.0, 0.2, 0.55], fx: 'tuft', buzz: [11] },
    hide: { k: 1.08, d: 1.1, v: 1.1, amp: 0.85, sq: 1.0, reach: 0.7, life: 1.0, gl: 1.5, buzz: [18] },
    peach: { k: 1.0, d: 1.2, v: 1.2, amp: 0.85, sq: 1.3, reach: 0.8, life: 1.0, gl: 0.8, buzz: [14] },
    scale: { k: 0.9, d: 1.2, v: 1.4, amp: 0.66, sq: 0.7, reach: 0.55, life: 1.1, gl: 2, gi: 1, buzz: [9, 14, 9, 14, 9] },
    sequin: { k: 0.96, d: 1.05, v: 1.0, amp: 1.0, sq: 1.0, reach: 0.95, life: 1.1, gl: 2.2, gi: 0.8, lag: [5.0, 0.3, 0.25], fx: 'glitter', buzz: [14] },
    mail: { k: 0.84, d: 1.25, v: 1.5, amp: 0.82, sq: 0.6, reach: 0.75, life: 1.1, gl: 1.6, gi: 0.9, lag: [2.6, 0.25, 0.5], buzz: [10, 10, 10] },
    leaf: { k: 0.88, d: 1.5, v: 1.4, amp: 0.75, sq: 0.9, reach: 0.75, life: 1.2, gl: 0.6, lag: [2.8, 0.22, 0.55], fx: 'leaf', buzz: [9] },
    feather: { k: 0.9, d: 1.3, v: 1.3, amp: 0.85, sq: 0.8, reach: 0.85, life: 1.2, gl: 1.4, gi: 0.3, lag: [3.0, 0.22, 0.5], fx: 'leaf', buzz: [10] },
    jelly: { k: 0.8, d: 0.42, v: 0.35, amp: 1.2, sq: 0.9, reach: 0.95, life: 2.1, gl: 2.6, fx: 'drop', buzz: [10, 30, 10, 30, 10] },
    goo: { k: 0.6, d: 2.6, v: 3.2, amp: 0.9, sq: 1.2, reach: 1.25, life: 1.5, gl: 3, fx: 'drop', buzz: [22] },
    cloud: { k: 0.55, d: 1.5, v: 1.6, amp: 1.15, sq: 1.2, reach: 0.75, life: 1.5, gl: 0.3, lag: [1.1, 0.4, 0.5], fx: 'puff', buzz: [7] },
    sofa: { k: 1.25, d: 0.85, v: 2.2, amp: 0.85, sq: 1.3, reach: 0.7, life: 1.1, gl: 1.8, fx: 'dust', buzz: [12, 40, 8] },
    sail: { k: 0.7, d: 1.15, v: 1.3, amp: 0.85, sq: 0.7, reach: 0.62, life: 1.3, gl: 0.4, lag: [2.0, 0.25, 0.4], buzz: [9] },
    land: { k: 0.62, d: 1.3, v: 1.7, amp: 0.5, sq: 1.2, reach: 0.45, life: 1.3, gl: 0.4, fx: 'dust', buzz: [40] },
    crust: { k: 1.02, d: 1.7, v: 0.8, amp: 0.6, sq: 0.9, reach: 0.5, life: 1.2, gl: 0.5, gi: 0.35, fx: 'crumb', crunch: 3, buzz: [7, 16, 6, 14, 8, 12, 5, 10, 4] },
    fresh: { k: 1.42, d: 0.6, v: 0.6, amp: 0.98, sq: 1.45, reach: 0.8, life: 1.35, gl: 1.7, fx: 'juice', buzz: [9, 18, 6] },
    rock: { k: 0.6, d: 1.5, v: 2.0, amp: 0.4, sq: 1.1, reach: 0.35, life: 1.2, gl: 0.3, fx: 'rubble', buzz: [45] },
    plate: { rigid: [11, 0.05, 0.03, 0.55], d: 6, reach: 0.09, life: 1.4, ring: 1, fx: 'spark', buzz: [8, 24, 8] },
    glass: { rigid: [15, 0.03, 0.014, 0.4], d: 8, reach: 0.05, life: 1.2, ring: 0.8, fx: 'glitter', buzz: [6, 18, 6] },
    stone: { rigid: [19, 0.013, 0.006, 0.16], d: 13, reach: 0.03, life: 0.8, gl: 0.4, fx: 'dust', buzz: [28] },
  };
  /* ---------- how each part of a body moves: a thigh is a bone with flesh round it, a bosom hangs from the chest, a cheek hangs from the hip ----------
     k quickness, a how far, bone how close under the skin the bone lies, side how much stiffer it is sideways than up and down */
  const PART = [{ k: 1, a: 1, bone: 0.5, side: 1.12 }, { k: 1.55, a: 0.3, bone: 7, side: 1 }, { k: 0.76, a: 0.9, bone: 0.15, side: 0.85 }, { k: 1, a: 1, bone: 0, side: 1 }, { k: 0.95, a: 0.8, bone: 0.35, side: 1.3 }];
  /* Everything about one piece in numbers: its material, its size, the muscle in it, the skin on show, and what the card itself asks for (BW.OWN). */
  function feel(q, mat, R, F, own) {
    const t = F.tone, P = PART[q], f = F.firm || 1, big = F.big ? 1 : 0, O = own || {};
    if (mat.rigid) return { rigid: 1, hz: mat.rigid[0] * (big ? 0.6 : 1) * clamp(Math.pow(0.085 / R, 0.25), 0.8, 1.2) * (O.hz || 1), travel: mat.rigid[1] * (O.amp || 1), turn: mat.rigid[2], ring: mat.rigid[3] * (O.ring || 1), damp: mat.d * (big ? 0.6 : 1), reach: mat.reach, life: mat.life * (big ? 1.4 : 1) };
    const hz = ((2.55 * clamp(Math.pow(0.1 / R, 0.4), 0.72, 1.35) * mat.k * (0.84 + 0.6 * t) * P.k * f * (F.perk ? 1.35 : 1)) / (big ? 1.7 : 1)) * (O.hz || 1);
    return { hz, damp: ((1.55 * mat.d * (0.78 + 0.85 * t) * f * (q === THIGH ? 1.7 : 1)) / (big ? 1.5 : 1)) * (O.damp || 1), visc: 0.05 * mat.v * (0.8 + 0.7 * t) * (O.visc || 1), sq: 1.3 * mat.sq * (O.sq || 1),
      far: 0.3 * mat.amp * (1.2 - 0.62 * t) * (0.92 + 0.2 * F.bare) * P.a * (F.perk ? 1.12 : 1) * (O.amp || 1) / Math.sqrt(f), reach: 0.72 * mat.reach * (1.15 - 0.5 * t) * (q === THIGH ? 0.42 : 1), life: 2.6 * mat.life * (big ? 1.6 : 1) * (O.life || 1), up: F.perk ? 1 : 0, lag: O.lag || mat.lag || null };
  }

  /* ---------- the net ---------- */
  function decode(s, n) { const o = new Uint8Array(n); let k = 0; const re = /([A-Z\[\\\]^_`])([0-9a-z]*)/g; let m; while ((m = re.exec(s))) { const c = m[1].charCodeAt(0) - 65, r = m[2] ? parseInt(m[2], 36) : 1; for (let i = 0; i < r && k < n; i++) o[k++] = c; } return o; }
  /* How two neighbors hold on to each other. Different cheeks do not: they only bump. */
  function hold(a, b) { if (a === b) return 1; const s = a.q < b.q ? [a, b] : [b, a], x = s[0].q, y = s[1].q; if (y === KIT || a.K.rigid || b.K.rigid) return 0.5; if (x === CHEEK && y === THIGH) return s[1].own.includes(s[0].i) ? 0.38 : 0; if (y === DRAPE || x === DRAPE) return 0.22; return 0; }
  const RIM = 4; // how many points of open air around the body know which way the body beside them went

  function make(def, F, tall, own) {
    const [x0, y0, g, nx, ny, upx, upy, runs] = def, N = nx * ny, code = decode(runs, N), O = own || {};
    const P = F.z.map((z, i) => ({ i, q: z.q, mat: z.mat, name: z.name, R: z.R, x: z.x, y: z.y * tall, own: z.own || [], K: feel(z.q, z.mat, z.R, F, Object.assign({}, O.all, O[['cheek', 'thigh', 'drape', 'kit', 'bosom'][z.q]], O[i])), still: true, from: 0, to: 0, mx: 0, my: 0, hit: -9, hf: 0 }));
    const id = new Int32Array(N).fill(-1), at = []; // soft points first, piece by piece, then the solid ones
    for (const solid of [0, 1]) for (const p of P) { if (!!p.K.rigid !== !!solid) continue; p.from = at.length; for (let k = 0; k < N; k++) if (code[k] === p.i + 2) { id[k] = at.length; at.push(k); } p.to = at.length; }
    const A = at.length, soft = P.filter((p) => !p.K.rigid).reduce((m, p) => Math.max(m, p.to), 0), Z = A; // Z is bone: a point that never moves
    const f32 = () => new Float32Array(A + 1), X = new Float32Array(A + 1), Y = new Float32Array(A + 1), of = new Uint8Array(A + 1);
    for (let a = 0; a < A; a++) { X[a] = x0 + (at[a] % nx) * g; Y[a] = y0 + Math.floor(at[a] / nx) * g; of[a] = code[at[a]] - 2; }
    const B = { def, F, tall, nx, ny, g, x0, y0, N, code, P, id, at: Int32Array.from(at), A, soft, X, Y, of, up: [upx, upy], ux: f32(), uy: f32(), vx: f32(), vy: f32(), fx: f32(), fy: f32(), D: f32(), T: f32(), flush: f32(), t: 0, hands: [], grab: null, beat: null, ev: [], left: 0 };
    /* links */
    const nb = [0, 1, 2, 3].map(() => new Int32Array(soft).fill(Z)), wt = [0, 1, 2, 3].map(() => new Float32Array(soft)), dg = [0, 1, 2, 3].map(() => new Int32Array(soft).fill(Z)), full = new Uint8Array(soft), pairs = [], tied = new Uint8Array(soft);
    const step = [[-1, 0], [1, 0], [0, -1], [0, 1]], diag = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (let a = 0; a < soft; a++) {
      const k = at[a], i = k % nx, j = Math.floor(k / nx), me = P[of[a]]; let ok = 1;
      step.forEach(([dx, dy], n) => { const I = i + dx, J = j + dy; if (I < 0 || J < 0 || I >= nx || J >= ny) return; const c = code[J * nx + I]; if (c === 0) { ok = 0; return; } if (c === 1) { wt[n][a] = 1; tied[a] = 1; return; } const o = P[c - 2], h = hold(me, o), b = id[J * nx + I]; if (o !== me) ok = 0; if (h) { nb[n][a] = b; wt[n][a] = h; } else if (b < soft && b > a) pairs.push([a, b]); });
      diag.forEach(([dx, dy], n) => { const I = i + dx, J = j + dy, c = I < 0 || J < 0 || I >= nx || J >= ny ? 0 : code[J * nx + I]; if (c === 0 || (c > 1 && P[c - 2] !== me)) ok = 0; else if (c > 1) dg[n][a] = id[J * nx + I]; }); full[a] = ok;
    }
    B.nb = nb; B.wt = wt; B.dg = dg; B.full = full;
    /* how far each point is from the bone it hangs on, and from that how loose it is */
    for (const p of P) {
      if (p.K.rigid || p.to === p.from) continue; const d = new Float32Array(A + 1).fill(1e9), q = []; for (let a = p.from; a < p.to; a++) if (tied[a]) { d[a] = 0.5; q.push(a); }
      if (!q.length) for (let a = p.from; a < p.to; a++) if ((X[a] - p.x) * upx + (Y[a] - p.y) * upy > p.R * 0.55) { d[a] = 0.5; q.push(a); }
      for (let h = 0; h < q.length; h++) { const a = q[h]; for (let n = 0; n < 4; n++) { const b = nb[n][a]; if (b < soft && of[b] === p.i && d[b] > d[a] + 1) { d[b] = d[a] + 1; q.push(b); } } }
      const far = p.R / g, bone = PART[p.q].bone; for (let a = p.from; a < p.to; a++) { const m = Math.min(1, d[a] / (far * (p.q === THIGH ? 0.9 : 1.5))); B.T[a] = (bone + (p.q === THIGH ? 6 : 5) * (1 - m) * (1 - m)) / (p.R * p.R); }
    }
    /* Each piece is tuned like a drum: find its natural swing for springs of strength 1, then choose the strength that gives the swing we want. */
    for (const p of P) {
      p.n = p.to - p.from; if (p.K.rigid || !p.n) continue; const s = 1 + 0.5 * p.K.sq, x = f32(), r = f32(), d = f32(), Ad = f32(), n = p.n; let rr = 0;
      const mul = (v, out) => { for (let a = p.from; a < p.to; a++) { let q = B.T[a] * v[a]; for (let m = 0; m < 4; m++) { const w = wt[m][a]; if (w) { const b = nb[m][a]; q += (s * w * (v[a] - (b < A && of[b] === p.i ? v[b] : 0))) / (g * g); } } out[a] = q; } };
      for (let a = p.from; a < p.to; a++) { r[a] = d[a] = 1; rr += 1; } for (let it = 0; it < 90 && rr > n * 1e-5; it++) { mul(d, Ad); let dAd = 0; for (let a = p.from; a < p.to; a++) dAd += d[a] * Ad[a]; const al = rr / dAd; let r2 = 0; for (let a = p.from; a < p.to; a++) { x[a] += al * d[a]; r[a] -= al * Ad[a]; r2 += r[a] * r[a]; } const be = r2 / rr; for (let a = p.from; a < p.to; a++) d[a] = r[a] + be * d[a]; rr = r2; }
      let s1 = 0, s2 = 0, top = 1e-9; for (let a = p.from; a < p.to; a++) { s1 += x[a]; s2 += x[a] * x[a]; top = Math.max(top, x[a]); } p.w = TAU * p.K.hz; p.c2 = (p.w * p.w) / (s1 / s2); let m2 = 0; for (let a = p.from; a < p.to; a++) { B.D[a] = x[a] / top; m2 += B.D[a] * B.D[a]; B.T[a] *= p.c2; } p.m2 = m2;
    }
    let stiffest = 1; const vis = [0, 1, 2, 3].map(() => new Float32Array(soft)); B.vis = vis; B.cross = new Float32Array(soft); B.sq = new Float32Array(soft);
    for (let a = 0; a < soft; a++) { const p = P[of[a]]; let sum = 0; for (let n = 0; n < 4; n++) { const w = wt[n][a]; if (!w) continue; const b = nb[n][a], o = b < soft ? P[of[b]] : p; const c = o === p ? p.c2 : Math.min(p.c2, o.c2); wt[n][a] = (w * c) / (g * g); vis[n][a] = (w * p.K.visc * p.R * p.R) / (g * g); sum += wt[n][a]; } B.sq[a] = full[a] ? (p.c2 * p.K.sq) / (g * g) : 0; B.cross[a] = B.sq[a] * 0.25; stiffest = Math.max(stiffest, 2 * sum + 4 * B.sq[a] + B.T[a]); }
    B.dt = Math.min(1 / 240, 1.5 / Math.sqrt(stiffest)); B.steps = 0;
    /* cheek against cheek: resting on each other, pushing back when pressed, letting go when they part, and meeting again with a clap */
    B.pa = Int32Array.from(pairs, (q) => q[0]); B.pb = Int32Array.from(pairs, (q) => q[1]); B.pn = new Float32Array(pairs.length * 2); B.pk = new Float32Array(pairs.length); const meet = new Map();
    pairs.forEach(([a, b], i) => { const p = P[of[a]], o = P[of[b]], dx = o.x - p.x, dy = o.y - p.y, l = Math.hypot(dx, dy) || 1; B.pn[i * 2] = dx / l; B.pn[i * 2 + 1] = dy / l; B.pk[i] = (0.9 * Math.min(p.c2, o.c2)) / (g * g); const key = Math.min(p.i, o.i) * 16 + Math.max(p.i, o.i); if (!meet.has(key)) meet.set(key, { a: p, b: o, list: [], open: false, v: 0 }); meet.get(key).list.push(i); });
    B.meet = [...meet.values()].filter((m) => m.list.length > 2); B.rest = 0.012;
    /* solid pieces */
    for (const p of P) { if (!p.K.rigid) continue; let cx = 0, cy = 0; for (let a = p.from; a < p.to; a++) { cx += X[a]; cy += Y[a]; } p.cx = cx / (p.n || 1); p.cy = cy / (p.n || 1); p.s = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, ring: 0, ph: 0 }; let I = 0; for (let a = p.from; a < p.to; a++) I += (X[a] - p.cx) ** 2 + (Y[a] - p.cy) ** 2; p.I = I / (p.n || 1) || 1e-4; p.straps = []; }
    for (let a = 0; a < soft; a++) for (let n = 0; n < 4; n++) { const b = nb[n][a]; if (b >= soft && b < A) P[of[b]].straps.push([a, b, n]); }
    /* late things: fur, loose cloth, rings of mail */
    B.late = P.some((p) => p.K.lag); if (B.late) { B.lx = f32(); B.ly = f32(); B.wx = f32(); B.wy = f32(); }
    /* the rim of open air: each point copies the nearest point of the body, a little less */
    const rim = [], seen = new Uint8Array(N); let edge = []; for (let k = 0; k < N; k++) if (id[k] >= 0) { seen[k] = 1; edge.push([k, id[k]]); }
    for (let r = 0; r < RIM; r++) { const next = []; for (const [k, a] of edge) { const i = k % nx, j = Math.floor(k / nx); for (const [dx, dy] of step) { const I = i + dx, J = j + dy; if (I < 0 || J < 0 || I >= nx || J >= ny) continue; const m = J * nx + I; if (seen[m] || code[m] === 1) continue; seen[m] = 1; next.push([m, a]); rim.push([m, a]); } } edge = next; }
    B.rimK = Int32Array.from(rim, (r) => r[0]); B.rimA = Int32Array.from(rim, (r) => r[1]); B.out = new Float32Array(N * 4); return B;
  }

  /* ---------- a touch ---------- */
  /* The hand: a palm and four fingers lying along the way it moves. Each point under it gets its share. kind: slap, poke */
  function print(px, py, x, y, dx, dy, R, kind) {
    const rx = (x - px) / R, ry = (y - py) / R; if (kind === 'poke') return Math.exp(-(rx * rx + ry * ry) / 0.05); const u = rx * dx + ry * dy, w = -rx * dy + ry * dx; let s = Math.exp(-(((u + 0.2) / 0.36) ** 4) - (w / 0.34) ** 4);
    for (let i = 0; i < 4; i++) { const c = (i - 1.5) * 0.17, l = [0.5, 0.62, 0.6, 0.46][i], t = clamp(u, 0, l), a = c * (1 + t * 0.35); s = Math.max(s, 0.92 * Math.exp(-((w - a) ** 2 + (u - t) ** 2) / 0.0052)); } const tx = -0.12 + 0.3 * 0.55, q = clamp(u + 0.2, 0, 0.32); return Math.max(s, 0.7 * Math.exp(-((w - (0.3 + q * 0.75)) ** 2 + (u + 0.2 - q) ** 2) / 0.007) + tx * 0);
  }
  /* hit(B, x, y, {kind, f, dx, dy}): x, y on the painting in widths. Returns how the blow was shared out: [[piece, share], ...], the biggest first. */
  function hit(B, x, y, o) {
    const main = near(B, x, y), slap = o.kind !== 'poke', f = o.f || 1, R0 = main ? main.R : 0.1, R = slap ? clamp(R0 * 0.98, 0.05, 0.24) : R0; let dx = o.dx, dy = o.dy, l = Math.hypot(dx || 0, dy || 0); if (!l) { dx = main ? (main.x - x) : 0; dy = main ? (main.y - y) : 1; l = Math.hypot(dx, dy) || 1; } dx /= l; dy /= l;
    const share = new Float32Array(B.P.length), W = new Float32Array(B.P.length), idx = [], w = []; let all = 0;
    for (let a = 0; a < B.A; a++) { const s = print(x, y, B.X[a], B.Y[a], dx, dy, R, o.kind); if (s < 0.02) continue; idx.push(a); w.push(s); const p = B.of[a]; share[p] += s; W[p] += s * B.D[a]; all += s; } if (!all) return [];
    const T = slap ? 0.03 : 0.05, n = idx.length, h = { a: Int32Array.from(idx), jx: new Float32Array(n), jy: new Float32Array(n), t0: B.t + (o.wait || 0), T, solid: [] };
    const kick = new Map(); B.P.forEach((p, i) => { if (!share[i]) return; const part = Math.min(1, (share[i] / all) * 1.25); if (p.K.rigid) { const v = TAU * p.K.hz * p.K.travel * p.R * f * (slap ? 1.5 : 0.7) * part, sx = p.cx - x, sy = p.cy - y; h.solid.push([p, dx * v, dy * v, ((-sx * dy + sy * dx) / p.R) * p.K.turn * TAU * p.K.hz * f * part, slap ? f * part : 0.3 * part]); return; }
      const far = p.K.far * p.R * f * (slap ? 1 : 0.42) * Math.max(0.35, part), up = p.K.up ? -0.5 : 0; kick.set(i, { sway: (far * p.w * p.m2) / Math.max(1e-6, W[i]), dent: p.K.far * p.R * p.w * f * (slap ? 2.1 : 1.5), up }); p.still = false; });
    for (let i = 0; i < n; i++) { const a = idx[i], k = kick.get(B.of[a]); if (!k) continue; const s = w[i], rx = (B.X[a] - x) / R, ry = (B.Y[a] - y) / R, lim = B.D[a]; h.jx[i] = lim * (dx * s * k.sway + rx * s * k.dent); h.jy[i] = lim * (dy * s * k.sway + ry * s * k.dent + s * k.up * k.sway * 0.5); if (slap) { const m = B.P[B.of[a]].mat; B.flush[a] = Math.min(1.6, B.flush[a] + s * f * (m.blush || 0) * (B.F.cold ? 0 : clamp(B.F.bare * 1.15, 0, 1))); } }
    B.hands.push(h); return [...share].map((s, i) => [i, s / all]).filter((s) => s[1] > 0.02).sort((a, b) => b[1] - a[1]);
  }
  /* which piece lies at a place, or the nearest within reach */
  function near(B, x, y, reach) { const i = Math.round((x - B.x0) / B.g), j = Math.round((y - B.y0) / B.g); if (i >= 0 && j >= 0 && i < B.nx && j < B.ny) { const c = B.code[j * B.nx + i]; if (c > 1) return B.P[c - 2]; } let best = null, d = reach === undefined ? 1e9 : reach; for (const p of B.P) { if (!p.n) continue; const q = Math.hypot(x - p.x, y - p.y) / p.R - (p.q === THIGH ? 0 : 0.15); if (q < d) { d = q; best = p; } } return best; }

  /* ---------- time ---------- */
  function tick(B, dt) {
    const { ux, uy, vx, vy, fx, fy, nb, wt, vis, dg, cross, sq, T, D, P, of } = B, Z = B.A; B.t += dt;
    for (let q = B.hands.length - 1; q >= 0; q--) { const h = B.hands[q], s = B.t - h.t0; if (s < 0) continue; if (s >= h.T + dt) { B.hands.splice(q, 1); continue; } if (h.solid.length && !h.done) { h.done = 1; for (const [p, x, y, r, rg] of h.solid) { p.s.vx += x; p.s.vy += y; p.s.vr += r; p.s.ring = Math.min(1.6, p.s.ring + rg); p.still = false; p.hit = B.t; p.hf = rg; } } const e = (dt * (1 - Math.cos((TAU * Math.min(s, h.T)) / h.T))) / h.T; for (let i = 0; i < h.a.length; i++) { const a = h.a[i]; if (a < B.soft) { vx[a] += h.jx[i] * e; vy[a] += h.jy[i] * e; } } }
    let beat = 0; if (B.beat) { const b = B.beat, s = B.t - b.from; if (s > b.len) B.beat = null; else if (s > 0) beat = b.f * Math.sin(TAU * b.hz * s) * Math.min(1, s * 6) * smooth(0, 0.35, b.len - s); }
    const G = B.grab; if (G) { const s = 1 - Math.exp(-dt / 0.028); G.dx += (G.tx - G.dx) * s; G.dy += (G.ty - G.dy) * s; for (const p of P) if (p.i === G.i) p.still = false; }
    /* bumping */
    fx.fill(0); fy.fill(0); const rest = B.rest;
    for (const m of B.meet) { if (m.a.still && m.b.still) continue; let near = 0, close = 0; const r = rest * Math.min(m.a.R, m.b.R); for (const i of m.list) { const a = B.pa[i], b = B.pb[i], x = B.pn[i * 2], y = B.pn[i * 2 + 1], gap = (ux[a] - ux[b]) * x + (uy[a] - uy[b]) * y, v = (vx[a] - vx[b]) * x + (vy[a] - vy[b]) * y; let f; if (gap > -r) { f = B.pk[i] * gap + (gap > 0 ? 12 * v : 0); near++; close += v; } else f = -B.pk[i] * r; fx[a] -= f * x; fy[a] -= f * y; fx[b] += f * x; fy[b] += f * y; }
      const touch = near / m.list.length; if (touch < 0.45) m.open = true; else if (m.open && touch > 0.75) { m.open = false; const v = close / near / (m.a.R + m.b.R); if (v > 0.35 && B.t - (m.last || -1) > 0.12) { m.last = B.t; B.ev.push({ k: 'clap', a: m.a.i, b: m.b.i, v: Math.min(1.5, v) }); } } if (near && (!m.a.still || !m.b.still) && Math.abs(close / near) > 0.02) m.a.still = m.b.still = false; }
    /* flesh */
    const [l, r, u, d] = nb, [wl, wr, wu, wd] = wt, [ql, qr, qu, qd] = vis, [lu, ru, ld, rd] = dg;
    for (const p of P) {
      if (p.K.rigid || !p.n) continue; const db = beat && (p.q === CHEEK || p.q === THIGH) ? beat * p.R * p.w * p.w * (p.q === THIGH ? 0.25 : 1) * (p.sgn || 1) : 0; if (p.still) { if (db) p.still = false; else { let wake = 0; for (const o of P) if (o !== p && !o.still && (o.own.includes(p.i) || p.own.includes(o.i) || o.K.rigid)) wake = 1; if (!wake) continue; } }
      const lim = 1 / (0.42 * p.R * 0.42 * p.R), side = PART[p.q].side, damp = p.K.damp * 2, grab = G && G.i === p.i ? G : null, R2 = 1 / (p.R * p.R);
      for (let a = p.from; a < p.to; a++) {
        const x = ux[a], y = uy[a], L = l[a], R = r[a], U = u[a], W = d[a], stiff = 1 + (x * x + y * y) * lim * 1.5, s = sq[a], c = cross[a]; let ax = fx[a] + wl[a] * (ux[L] - x) + wr[a] * (ux[R] - x) + wu[a] * (ux[U] - x) + wd[a] * (ux[W] - x), ay = fy[a] + wl[a] * (uy[L] - y) + wr[a] * (uy[R] - y) + wu[a] * (uy[U] - y) + wd[a] * (uy[W] - y);
        if (s) { ax += s * (ux[L] + ux[R] - 2 * x) + c * (uy[rd[a]] - uy[ru[a]] - uy[ld[a]] + uy[lu[a]]); ay += s * (uy[U] + uy[W] - 2 * y) + c * (ux[rd[a]] - ux[ld[a]] - ux[ru[a]] + ux[lu[a]]); }
        const p1 = vx[a], p2 = vy[a]; ax += ql[a] * (vx[L] - p1) + qr[a] * (vx[R] - p1) + qu[a] * (vx[U] - p1) + qd[a] * (vx[W] - p1) - damp * p1 - T[a] * stiff * side * x; ay += ql[a] * (vy[L] - p2) + qr[a] * (vy[R] - p2) + qu[a] * (vy[U] - p2) + qd[a] * (vy[W] - p2) - damp * p2 - T[a] * stiff * y; if (stiff > 1.35) { ax -= p.w * p.w * (stiff - 1.35) * x; ay -= p.w * p.w * (stiff - 1.35) * y; }
        if (db) ay += db * D[a]; if (grab) { const gx = (B.X[a] - G.x) , gy = (B.Y[a] - G.y), q2 = (gx * gx + gy * gy) * R2; if (q2 < 1.4) { const e = Math.exp(-q2 / 0.22) * Math.min(1, D[a] * 2.5); ax += 1500 * e * (G.dx - x) - 70 * e * p1 + 240 * gx * Math.exp(-q2 / 0.13) * G.in * D[a]; ay += 1500 * e * (G.dy - y) - 70 * e * p2 + 240 * gy * Math.exp(-q2 / 0.13) * G.in * D[a]; } }
        fx[a] = ax; fy[a] = ay;
      }
      p.go = 1;
    }
    for (const p of P) { if (!p.go) continue; p.go = 0; let e = 0, sx = 0, sy = 0; for (let a = p.from; a < p.to; a++) { vx[a] += fx[a] * dt; vy[a] += fy[a] * dt; ux[a] += vx[a] * dt; uy[a] += vy[a] * dt; e += ux[a] * ux[a] + uy[a] * uy[a] + (vx[a] * vx[a] + vy[a] * vy[a]) / (p.w * p.w); sx += ux[a] * D[a]; sy += uy[a] * D[a]; } p.mx = sx / p.m2 / p.R; p.my = sy / p.m2 / p.R; p.e = e / p.n / (p.R * p.R); if (p.e < 6e-8 && !B.hands.length && !(G && G.i === p.i) && !beat) { p.still = true; p.mx = p.my = 0; for (let a = p.from; a < p.to; a++) ux[a] = uy[a] = vx[a] = vy[a] = 0; } }
    /* plates: carried by the flesh they are strapped to, and shaking on their own */
    for (const p of P) {
      if (!p.K.rigid || !p.n) continue; const s = p.s, w = TAU * p.K.hz, straps = p.straps, held = G && G.i === p.i ? G : null; let sx = 0, sy = 0, sr = 0, moving = 0; for (const [a, b, n] of straps) { if (P[of[a]].still) continue; moving = 1; const k = wt[n][a], x = k * (ux[a] - ux[b]), y = k * (uy[a] - uy[b]); sx += x; sy += y; sr += (B.X[b] - p.cx) * y - (B.Y[b] - p.cy) * x; } if (p.still && !moving && !held) continue; p.still = false; const M = p.n * 2.2; let ax = sx / M - s.x * w * w, ay = sy / M - s.y * w * w, ar = sr / (M * p.I) - s.r * w * w * 0.7; if (held) { ax += 1200 * (G.dx - s.x); ay += 1200 * (G.dy - s.y); } if (beat) ay += beat * 0.12 * p.R * w * w * 0.1 * (p.sgn || 1);
      const px = s.vx, py = s.vy, f = Math.exp(-p.K.damp * dt); s.vx = (s.vx + ax * dt) * f; s.vy = (s.vy + ay * dt) * f; s.vr = (s.vr + ar * dt) * f; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; s.ring *= Math.exp(-dt / p.K.ring); s.ph += TAU * 23 * dt; const cap = p.K.reach * p.R * 1.6, m = Math.hypot(s.x, s.y); if (m > cap) { s.x *= cap / m; s.y *= cap / m; }
      const j = Math.hypot(s.vx - px, s.vy - py) / dt / p.R; p.jolt = Math.max((p.jolt || 0) * Math.exp(-dt * 18), j); if (moving && p.jolt > 26 && B.t - (p.told || -1) > 0.09 && B.t - p.hit > 0.1) { p.told = B.t; B.ev.push({ k: 'rattle', a: p.i, v: Math.min(1.2, p.jolt / 90) }); }
      const q = Math.sin(s.ph) * s.ring * 0.0021; for (let a = p.from; a < p.to; a++) { const x = B.X[a] - p.cx, y = B.Y[a] - p.cy; ux[a] = s.x - s.r * y + (q * x) / p.R; uy[a] = s.y + s.r * x + (q * y) / p.R; } p.mx = s.x / p.R; p.my = s.y / p.R; p.e = (s.x * s.x + s.y * s.y) / (p.R * p.R) + s.r * s.r;
      if (!held && !moving && s.ring < 0.01 && p.e < 1e-8 && Math.abs(s.vx) + Math.abs(s.vy) < 1e-4) { p.still = true; s.x = s.y = s.r = s.vx = s.vy = s.vr = s.ring = 0; for (let a = p.from; a < p.to; a++) ux[a] = uy[a] = 0; }
    }
    /* what lies on the flesh comes after it */
    if (B.late) for (const p of P) { const g = p.K.lag; if (!g || p.still) { if (g && p.woke) { for (let a = p.from; a < p.to; a++) B.lx[a] = B.ly[a] = B.wx[a] = B.wy[a] = 0; p.woke = 0; } continue; } p.woke = 1; const w = TAU * g[0], c = 2 * g[1] * w; for (let a = p.from; a < p.to; a++) { B.wx[a] += (-w * w * (B.lx[a] - ux[a]) - c * (B.wx[a] - vx[a] * 0.35)) * dt; B.wy[a] += (-w * w * (B.ly[a] - uy[a]) - c * (B.wy[a] - vy[a] * 0.35)) * dt; B.lx[a] += B.wx[a] * dt; B.ly[a] += B.wy[a] * dt; } }
  }
  /* run(B, seconds): in steps small enough for the stiffest spring on the painting */
  function run(B, dt) { B.left += dt; let n = 0; while (B.left >= B.dt && n < 60) { tick(B, B.dt); B.left -= B.dt; n++; } if (n === 60) B.left = 0; const k = Math.exp(-dt / 5.5); for (let a = 0; a < B.soft; a++) if (B.flush[a]) B.flush[a] = B.flush[a] < 0.004 ? 0 : B.flush[a] * k; }
  const quiet = (B) => !B.hands.length && !B.grab && !B.beat && B.P.every((p) => p.still || !p.n);
  const rosy = (B) => { for (let a = 0; a < B.soft; a += 3) if (B.flush[a] > 0.02) return true; return false; };
  /* What the painter needs, point by point: across, down, how far it bulges toward us, how flushed. */
  function lay(B) {
    const { out, at, ux, uy, nx, id, code } = B; out.fill(0);
    for (let a = 0; a < B.A; a++) { const p = B.P[B.of[a]], k = at[a] * 4, g = p.K.lag, s = g && !p.still ? g[2] : 0; out[k] = s ? ux[a] * (1 - s) + B.lx[a] * s : ux[a]; out[k + 1] = s ? uy[a] * (1 - s) + B.ly[a] * s : uy[a]; out[k + 3] = B.flush[a]; if (a < B.soft && !p.still) { const L = B.nb[0][a], R = B.nb[1][a], U = B.nb[2][a], D = B.nb[3][a]; out[k + 2] = -((ux[R === B.A && !B.wt[1][a] ? a : R] - ux[L === B.A && !B.wt[0][a] ? a : L] + uy[D === B.A && !B.wt[3][a] ? a : D] - uy[U === B.A && !B.wt[2][a] ? a : U]) / (2 * B.g)); } }
    for (let i = 0; i < B.rimK.length; i++) { const k = B.rimK[i] * 4, a = at[B.rimA[i]] * 4; out[k] = out[a]; out[k + 1] = out[a + 1]; } return out;
  }
  const calm = (B) => { for (const p of B.P) { p.still = true; p.mx = p.my = 0; if (p.s) p.s = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, ring: 0, ph: 0 }; } for (const k of ['ux', 'uy', 'vx', 'vy', 'lx', 'ly', 'wx', 'wy', 'flush']) if (B[k]) B[k].fill(0); B.hands.length = 0; B.grab = B.beat = null; B.left = 0; };

  BW.Flesh = { MATS, PART, CHEEK, THIGH, DRAPE, KIT, BOSOM, feel, make, hit, near, tick, run, quiet, rosy, lay, calm, decode };
  if (typeof module !== 'undefined') module.exports = BW.Flesh;
})(typeof globalThis !== 'undefined' ? globalThis : this);
