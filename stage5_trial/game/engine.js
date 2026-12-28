/* Booty Wars: the rules. No drawing and no page code in here, so it also runs in Node for the simulations.
   A battle is one plain JSON object, S. Every change goes through act(S, action, events). */
(function (root) {
  const BW = root.BW || (typeof require !== 'undefined' ? require('./cards.js') : {});
  const { BY, TYPES } = BW;
  const LIMIT = { hand: 9, slots: 4, traps: 3, deck: 30, copies: 3, energy: 12 };
  const FACE = 4; // target codes: 0-3 enemy slot, 4 the enemy, 10-13 own slot, -1 none

  const HOUSE = {
    buffet:   { n: 'Open Buffet',      d: 'Everyone may eat two cards a turn.' },
    sprung:   { n: 'Sprung Floor',     d: 'Every monster has Strut.' },
    thick:    { n: 'Thick Skin',       d: 'Every monster has Padded 1.' },
    deal:     { n: 'Generous Dealer',  d: 'Everyone draws one extra card a turn.' },
    head:     { n: 'Head Start',       d: 'Everyone begins with 2 energy of any kind.' },
    dry:      { n: 'Hard Chairs',      d: 'Nobody can be healed.' },
    curtains: { n: 'Thin Curtains',    d: 'Traps are set face up.' },
    rivalry:  { n: 'Old Grudges',      d: 'The type that beats yours hits 4 harder, not 2.' },
    closing:  { n: 'Closing Time',     d: 'From round 8 everyone loses 2 life at the start of their turn.' },
    ceiling:  { n: 'Low Ceiling',      d: 'Only three monsters a side.' },
    open:     { n: 'Open Door',        d: 'Wide Load does nothing. Attack whom you like.' },
    bargain:  { n: 'Shotgun Wedding',  d: 'Fusions cost 2 less.' },
  };
  const KW = {
    strut:   { n: 'Strut',     d: 'Acts the turn it arrives.' },
    wide:    { n: 'Wide Load', d: 'Must be attacked first.' },
    slink:   { n: 'Slink',     d: 'Slips past Wide Loads.' },
    sting:   { n: 'Sting',     d: 'What it hits is Stung: it loses 1 attack and 1 health at the start of each of its turns.' },
    comfort: { n: 'Comfort',   d: 'You heal for the damage it deals.' },
    padded:  { n: 'Padded',    d: 'Takes that much less from every hit.' },
    seat:    { n: 'Seat',      d: 'A Seated monster misses its next turn.' },
  };

  /* ---------- small helpers ---------- */
  function rnd(S) {
    S.rng = (S.rng + 0x6D2B79F5) | 0;
    let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  const famKey = (id) => ({ soft: 's', firm: 'f', hide: 'h' })[TYPES[BY[id].t].fam] || 'w';
  const slots = (S) => (S.hr.ceiling ? 3 : LIMIT.slots);

  function clone(S) {
    const cp = (P) => ({
      life: P.life, max: P.max, deck: P.deck.slice(), hand: P.hand.slice(), disc: P.disc.slice(), eaten: P.eaten.slice(),
      mons: P.mons.map((m) => (m ? { id: m.id, u: m.u, a: m.a, h: m.h, d: m.d, kw: m.kw ? { ...m.kw } : null, ta: m.ta, tk: m.tk ? { ...m.tk } : null, item: m.item, stack: m.stack.slice(), stung: m.stung, seat: m.seat, fresh: m.fresh, used: m.used, side: m.side, t2: m.t2 } : null)),
      traps: P.traps.slice(), stad: P.stad, en: { ...P.en }, av: { ...P.av }, ate: P.ate, fat: P.fat, joined: P.joined,
    });
    return { turn: S.turn, cur: S.cur, first: S.first, hr: S.hr, rng: S.rng, uid: S.uid, over: S.over, sim: S.sim, p: [cp(S.p[0]), cp(S.p[1])] };
  }

  /* ---------- types working together ----------
     Two of a type on your side, then three. Only monsters of that type get it. A joined monster counts as both of its types. */
  const PACT = {
    peach:   [{ dawn: 2 }, { dawn: 4 }],
    bubble:  [{ a: 1 }, { a: 1, kw: 'slink' }],
    pillow:  [{ h: 1 }, { h: 2, kw: 'padded' }],
    steel:   [{ h: 1 }, { h: 1, kw: 'padded' }],
    marble:  [{ h: 1 }, { h: 1, foe: -1 }],
    granite: [{ a: 1 }, { a: 2 }],
    leather: [{ a: 1 }, { a: 1, kw: 'strut' }],
    scale:   [{ h: 1 }, { h: 1, kw: 'sting' }],
    fur:     [{ h: 1 }, { a: 1, h: 2 }],
  };
  const RULE = { pact: 1, join: 1, cost: 3, en: 2 }; // switches, for trying one rule at a time
  const isT = (m, t) => BY[m.id].t === t || m.t2 === t;
  function pact(S, s, t) { if (!RULE.pact || !PACT[t]) return null; let n = 0; for (const m of S.p[s].mons) if (m && isT(m, t)) n++; return n >= 3 ? PACT[t][1] : n === 2 ? PACT[t][0] : null; }
  function pacts(S, s, m, f) { let v = 0; const p = pact(S, s, BY[m.id].t), q = m.t2 && m.t2 !== BY[m.id].t ? pact(S, s, m.t2) : null; if (p) v += f(p); if (q) v += f(q); return v; }

  /* ---------- reading the board ---------- */
  function atk(S, s, i) {
    const P = S.p[s], m = P.mons[i]; let v = BY[m.id].a + m.a + m.ta;
    if (m.item) v += BY[m.item].a || 0;
    if (P.stad) v += BY[P.stad].a || 0;
    v += pacts(S, s, m, (x) => x.a || 0); { const q = pact(S, 1 - s, 'marble'); if (q && q.foe) v += q.foe; }
    for (let j = 0; j < 4; j++) { const o = P.mons[j]; if (o && j !== i) { const u = BY[o.id].aura; if (u && u.a) v += u.a; } }
    return v > 0 ? v : 0;
  }
  function maxhp(S, s, i) {
    const P = S.p[s], m = P.mons[i]; let v = BY[m.id].h + m.h;
    if (m.item) v += BY[m.item].h || 0;
    if (P.stad) v += BY[P.stad].h || 0;
    v += pacts(S, s, m, (x) => x.h || 0);
    for (let j = 0; j < 4; j++) { const o = P.mons[j]; if (o && j !== i) { const u = BY[o.id].aura; if (u && u.h) v += u.h; } }
    return v;
  }
  const hp = (S, s, i) => maxhp(S, s, i) - S.p[s].mons[i].d;
  function kw(S, s, i, k) {
    if (k === 'wide' && S.hr.open) return 0;
    const P = S.p[s], m = P.mons[i], c = BY[m.id]; let v = 0;
    if (c.kw && c.kw[k]) v += c.kw[k];
    if (m.kw && m.kw[k]) v += m.kw[k];
    if (m.tk && m.tk[k]) v += m.tk[k];
    if (m.item) { const x = BY[m.item].kw; if (x && x[k]) v += x[k]; }
    if (P.stad) { const x = BY[P.stad].kw; if (x && x[k]) v += x[k]; }
    for (let j = 0; j < 4; j++) { const o = P.mons[j]; if (o && j !== i) { const u = BY[o.id].aura; if (u && u.kw && u.kw[k]) v += u.kw[k]; } }
    v += pacts(S, s, m, (x) => (x.kw === k ? 1 : 0));
    if (k === 'strut' && S.hr.sprung) v += 1;
    if (k === 'padded' && S.hr.thick) v += 1;
    return v;
  }
  const edge = (S, a, b) => (TYPES[a].beats === b ? (S.hr.rivalry ? 4 : 2) : 0);
  const edge2 = (S, m, d) => Math.max(edge(S, BY[m.id].t, BY[d.id].t), m.t2 ? edge(S, m.t2, BY[d.id].t) : 0);
  function canAct(S, s, i) {
    const m = S.p[s].mons[i];
    return !!m && S.cur === s && !S.over && !m.used && !m.seat && (!m.fresh || kw(S, s, i, 'strut') > 0);
  }
  function attackTargets(S, s, i) {
    const o = 1 - s, E = S.p[o], out = [];
    if (!kw(S, s, i, 'slink')) {
      for (let j = 0; j < 4; j++) if (E.mons[j] && kw(S, o, j, 'wide')) out.push(j);
      if (out.length) return out;
    }
    for (let j = 0; j < 4; j++) if (E.mons[j]) out.push(j);
    out.push(FACE);
    return out;
  }
  const costOf = (S, id) => { const c = BY[id]; return c.fuse && S.hr.bargain ? Math.max(1, c.c - 2) : c.c; };
  function canPay(S, s, id, cost) {
    const A = S.p[s].av;
    return BY[id].k === 'mon' && !BY[id].any ? A[famKey(id)] + A.w >= cost : A.s + A.f + A.h + A.w >= cost;
  }
  function pay(S, s, id, cost) {
    const P = S.p[s], A = P.av; let order;
    if (BY[id].k === 'mon' && !BY[id].any) order = [famKey(id), 'w'];
    else {
      const need = { s: 0, f: 0, h: 0 }; for (const h of P.hand) if (h && BY[h].k === 'mon' && !BY[h].any) need[famKey(h)]++;
      order = ['s', 'f', 'h'].sort((x, y) => need[x] - need[y] || A[y] - A[x]).concat('w'); // spend what the hand needs least
    }
    for (const k of order) { const x = Math.min(A[k], cost); A[k] -= x; cost -= x; }
  }

  /* ---------- changing the board ---------- */
  function draw(S, ev, s, n) {
    const P = S.p[s];
    for (let q = 0; q < n; q++) {
      if (!P.deck.length) { P.fat++; P.life -= P.fat; if (ev) ev.push({ t: 'empty', s, n: P.fat }); continue; }
      if (P.hand.length >= LIMIT.hand) { if (ev) ev.push({ t: 'full', s }); break; }
      const id = P.deck.pop();
      P.hand.push(S.sim ? null : id);
      if (ev) ev.push({ t: 'draw', s, id });
    }
  }
  function healFace(S, ev, s, n) {
    if (S.hr.dry || n <= 0) return;
    const P = S.p[s], g = Math.min(n, P.max - P.life);
    if (g > 0) { P.life += g; if (ev) ev.push({ t: 'heal', s, i: FACE, n: g }); }
  }
  function healMon(S, ev, s, i, n) {
    if (S.hr.dry) return;
    const m = S.p[s].mons[i], g = Math.min(n, m.d);
    if (g > 0) { m.d -= g; if (ev) ev.push({ t: 'heal', s, i, n: g }); }
  }
  function hurtFace(S, ev, s, n) { if (n > 0) { S.p[s].life -= n; if (ev) ev.push({ t: 'dmg', s, i: FACE, n }); } return Math.max(0, n); }
  function hit(S, ev, s, i, n) {
    const m = S.p[s].mons[i]; if (!m) return 0;
    const pad = kw(S, s, i, 'padded'), x = Math.max(0, n - pad);
    if (x > 0) { m.d += x; if (ev) ev.push({ t: 'dmg', s, i, n: x, u: m.u }); } else if (ev) ev.push({ t: 'block', s, i, u: m.u });
    return x;
  }
  /* Taking a health boost away never kills by itself: the wearer is left on 1. */
  function losing(S, s, fn) {
    const P = S.p[s], alive = P.mons.map((m, j) => (m ? hp(S, s, j) > 0 : false));
    fn();
    for (let j = 0; j < 4; j++) { const m = P.mons[j]; if (m && alive[j]) { const mx = maxhp(S, s, j); if (mx - m.d <= 0) m.d = Math.max(0, mx - 1); } }
  }
  function sweep(S, ev) {
    for (let guard = 0; guard < 24; guard++) {
      const dead = [];
      for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) { const m = S.p[s].mons[i]; if (m && BY[m.id].eternal && hp(S, s, i) <= 0) m.d = Math.max(0, maxhp(S, s, i) - 1); } // cannot be defeated: left standing on 1
      for (let s = 0; s < 2; s++) for (let i = 0; i < 4; i++) if (S.p[s].mons[i] && hp(S, s, i) <= 0) dead.push([s, i, S.p[s].mons[i].u]);
      if (!dead.length) return;
      for (const [s, i, u] of dead) { const m = S.p[s].mons[i]; if (m && m.u === u) destroy(S, ev, s, i); }
    }
  }
  function destroy(S, ev, s, i) {
    const P = S.p[s], m = P.mons[i], c = BY[m.id];
    losing(S, s, () => { P.mons[i] = null; });
    P.disc.push(m.id, ...m.stack); if (m.item) P.disc.push(m.item);
    if (ev) ev.push({ t: 'die', s, i, id: m.id, u: m.u });
    if (c.fall) run(S, ev, s, c.fall, { id: m.id, i: -1, tg: -1 });
  }
  function bounce(S, ev, s, i) {
    const P = S.p[s], m = P.mons[i], c = BY[m.id];
    losing(S, s, () => { P.mons[i] = null; });
    if (ev) ev.push({ t: 'bounce', s, i, id: m.id, u: m.u });
    if (m.item) P.disc.push(m.item);
    const back = m.stack.slice();
    if (c.fuse) { P.deck.push(m.id); shuffle(S, P.deck); } else back.unshift(m.id);
    for (const id of back) (P.hand.length < LIMIT.hand ? P.hand : P.disc).push(id);
  }
  function giveKw(m, k, v, turn) { const f = turn ? 'tk' : 'kw'; m[f] = m[f] || {}; m[f][k] = (m[f][k] || 0) + v; }

  /* ---------- effects ---------- */
  function targets(S, side, to, ctx) {
    const o = 1 - side, out = [];
    const all = (s, skip) => { for (let j = 0; j < 4; j++) if (S.p[s].mons[j] && j !== skip) out.push([s, j]); };
    if (to === 'foes') all(o, -1);
    else if (to === 'allies') all(side, -1);
    else if (to === 'others') all(side, ctx.i);
    else if (to === 'foe' || to === 'any') { if (ctx.tg >= 0 && ctx.tg < 4 && S.p[o].mons[ctx.tg] && (ctx.tu === undefined || S.p[o].mons[ctx.tg].u === ctx.tu)) out.push([o, ctx.tg]); }
    else if (to === 'ally') { if (ctx.tg >= 10 && S.p[side].mons[ctx.tg - 10]) out.push([side, ctx.tg - 10]); }
    else if (to === 'self') { if (ctx.i >= 0 && S.p[side].mons[ctx.i]) out.push([side, ctx.i]); }
    else if (to === 'it') { const m = ctx.it && S.p[ctx.it.s].mons[ctx.it.i]; if (m && m.u === ctx.it.u) out.push([ctx.it.s, ctx.it.i]); }
    return out;
  }
  const fits = (S, s, i, lim) => !lim || ((lim.maxA === undefined || atk(S, s, i) <= lim.maxA) && (lim.maxC === undefined || BY[S.p[s].mons[i].id].c <= lim.maxC));

  const stays = (S, ev, s, i) => { const m = S.p[s].mons[i]; if (!BY[m.id].eternal) return false; if (ev) ev.push({ t: 'block', s, i, u: m.u }); return true; };
  function run(S, ev, side, fx, ctx) {
    const flags = {};
    if (ctx.tg >= 0 && ctx.tg < 4 && ctx.tu === undefined) { const m = S.p[1 - side].mons[ctx.tg]; ctx.tu = m ? m.u : -1; }
    const soothe = () => ctx.i >= 0 && S.p[side].mons[ctx.i] && kw(S, side, ctx.i, 'comfort') > 0;
    for (const e of fx) {
      const op = e[0];
      if (op === 'dmg') {
        let sum = 0;
        if (e[2] === 'any' && ctx.tg === FACE) sum += hurtFace(S, ev, 1 - side, e[1]);
        else for (const [s, i] of targets(S, side, e[2], ctx)) sum += hit(S, ev, s, i, e[1]);
        if (sum && soothe()) healFace(S, ev, side, sum);
      } else if (op === 'heal') {
        if (e[2] === 'me') healFace(S, ev, side, e[1]); else for (const [s, i] of targets(S, side, e[2], ctx)) healMon(S, ev, s, i, e[1]);
      } else if (op === 'buff') {
        for (const [s, i] of targets(S, side, e[3], ctx)) { const m = S.p[s].mons[i]; if (e[4]) m.ta += e[1]; else { m.a += e[1]; m.h += e[2]; } if (ev) ev.push({ t: 'buff', s, i, a: e[1], h: e[2] }); }
      } else if (op === 'kw') {
        for (const [s, i] of targets(S, side, e[3], ctx)) { giveKw(S.p[s].mons[i], e[1], e[2], e[4]); if (ev) ev.push({ t: 'kw', s, i, k: e[1], n: e[2] }); }
      } else if (op === 'weak') {
        for (const [s, i] of targets(S, side, e[2], ctx)) { S.p[s].mons[i].a -= e[1]; if (ev) ev.push({ t: 'weak', s, i, n: e[1] }); }
      } else if (op === 'draw') draw(S, ev, side, e[1]);
      else if (op === 'seat') {
        for (const [s, i] of targets(S, side, e[1], ctx)) { const m = S.p[s].mons[i]; m.seat = Math.max(m.seat, S.cur === s ? 2 : 1); if (ev) ev.push({ t: 'seat', s, i }); }
      } else if (op === 'bounce') {
        for (const [s, i] of targets(S, side, e[1], ctx)) if (fits(S, s, i, e[2]) && !stays(S, ev, s, i)) bounce(S, ev, s, i);
      } else if (op === 'kill') {
        for (const [s, i] of targets(S, side, e[1], ctx)) if (fits(S, s, i, e[2]) && !stays(S, ev, s, i)) destroy(S, ev, s, i);
      } else if (op === 'ready') {
        for (const [s, i] of targets(S, side, e[1], ctx)) { const m = S.p[s].mons[i]; m.used = 0; m.fresh = 0; m.seat = 0; if (ev) ev.push({ t: 'ready', s, i }); }
      } else if (op === 'fetch') {
        const P = S.p[side]; const at = P.deck.findIndex((id) => BY[id].k === e[1]);
        if (at >= 0 && P.hand.length < LIMIT.hand) { const id = P.deck.splice(at, 1)[0]; P.hand.push(id); if (ev) ev.push({ t: 'fetch', s: side, id }); }
      } else if (op === 'raise') {
        const P = S.p[side]; let best = -1, bv = -1;
        P.disc.forEach((id, j) => { const c = BY[id]; if (c.k === 'mon' && !c.from && !c.fuse && c.a + c.h > bv) { bv = c.a + c.h; best = j; } });
        if (best >= 0 && P.hand.length < LIMIT.hand) { const id = P.disc.splice(best, 1)[0]; P.hand.push(id); if (ev) ev.push({ t: 'raise', s: side, id }); }
      } else if (op === 'mirror') {
        for (const [s, i] of targets(S, side, 'it', ctx)) hit(S, ev, s, i, atk(S, s, i));
        flags.cancel = 1;
      } else flags[op] = 1; // cancel, counter
    }
    return flags;
  }

  /* One trap at most answers each thing the enemy does. It waits if it would do nothing. */
  function spring(S, ev, owner, on, it, face) {
    const P = S.p[owner];
    for (let i = 0; i < 3; i++) {
      const id = P.traps[i]; if (!id) continue;
      const c = BY[id];
      if (!(c.on === on || (on === 'attack' && face && c.on === 'direct'))) continue;
      if (c.fx.some((e) => e[0] === 'kill' && !fits(S, it.s, it.i, e[2]))) continue;
      P.traps[i] = null; P.disc.push(id);
      if (ev) ev.push({ t: 'trap', s: owner, i, id });
      return run(S, ev, owner, c.fx, { id, i: -1, tg: -1, it });
    }
    return {};
  }
  function arrive(S, ev, s, i, tg) {
    const m = S.p[s].mons[i], c = BY[m.id];
    if (c.arr) { run(S, ev, s, c.arr, { id: m.id, i, tg }); sweep(S, ev); }
    if (S.p[s].mons[i] === m && !decided(S)) { spring(S, ev, 1 - s, 'summon', { s, i, u: m.u }); sweep(S, ev); }
  }
  const newMon = (S, id) => ({ id, u: S.uid++, a: 0, h: 0, d: 0, kw: null, ta: 0, tk: null, item: null, stack: [], stung: 0, seat: 0, fresh: 1, used: 0, side: 0, t2: null });
  const decided = (S) => S.p[0].life <= 0 || S.p[1].life <= 0;
  function judge(S, ev) {
    if (S.over || !decided(S)) return;
    const a = S.p[0].life <= 0, b = S.p[1].life <= 0;
    S.over = { w: a && b ? S.cur : a ? 1 : 0 }; // both down at once: whoever's turn it is wins
    if (ev) ev.push({ t: 'over', w: S.over.w });
  }

  /* ---------- what may be done ---------- */
  function wants(fx) { for (const e of fx || []) for (const x of e) if (x === 'foe' || x === 'any' || x === 'ally') return [x, e]; return null; }
  function chosen(S, s, fx, selfSlot) {
    const w = wants(fx); if (!w) return null;
    const [to, e] = w, lim = typeof e[2] === 'object' ? e[2] : null, out = [];
    if (to === 'ally') { for (let j = 0; j < 4; j++) if (S.p[s].mons[j] && j !== selfSlot) out.push(10 + j); }
    else { for (let j = 0; j < 4; j++) if (S.p[1 - s].mons[j] && fits(S, 1 - s, j, lim)) out.push(j); if (to === 'any') out.push(FACE); }
    return out;
  }
  const isA = (id, want) => id === want || BY[id].alt === want;
  const freeSlot = (S, s) => { for (let i = 0; i < slots(S); i++) if (!S.p[s].mons[i]) return i; return -1; };

  function fusions(S, s) {
    const P = S.p[s], out = [], seen = {};
    const look = (id, from) => {
      if (!id || seen[id] || !BY[id].fuse) return; seen[id] = 1;
      if (!canPay(S, s, id, costOf(S, id))) return;
      const [x, y] = BY[id].fuse, find = (w) => { const r = []; P.mons.forEach((m, i) => { if (m && isA(m.id, w)) r.push(['m', i]); }); const h = P.hand.findIndex((z) => z && isA(z, w)); if (h >= 0) r.push(['h', h]); return r; };
      const A = find(x), B = find(y);
      for (const a of A) for (const b of B) if (a[0] === 'm' || b[0] === 'm') { out.push({ id, from, a, b }); if (a[0] === 'm' && b[0] === 'm') continue; }
    };
    P.hand.forEach((id) => look(id, 'hand')); P.deck.forEach((id) => look(id, 'deck'));
    return out;
  }

  /* Any two monsters: both in play. Weaker than a named fusion: 3 energy, once a turn, and the second one's keywords, move and boosts are lost.
     The first keeps its name and picture, adds the other's printed attack and health, and counts as both types. Two of the same type get +1/+1 more. Once per monster. */
  function joins(S, s) {
    const P = S.p[s], A = P.av, out = [], seen = {}; if (A.s + A.f + A.h + A.w < RULE.cost || P.joined) return out;
    for (let i = 0; i < 4; i++) { const m = P.mons[i]; if (!m || m.t2 || BY[m.id].one) continue;
      for (let j = 0; j < 4; j++) { const o = P.mons[j]; if (o && j !== i && !o.t2 && !BY[o.id].one) out.push({ m: i, b: ['m', j] }); } }
    return out;
  }
  const joinGain = (S, s, m, id) => { const c = BY[id], same = BY[m.id].t === c.t ? 1 : 0; return [c.a + same, c.h + same]; };

  /* All legal actions for the side to move. */
  function legal(S) {
    const out = []; if (S.over) return out;
    const s = S.cur, P = S.p[s], seen = {};
    const eats = S.hr.buffet ? 2 : 1, total = P.en.s + P.en.f + P.en.h + P.en.w;
    const push = (base, fx, self) => { const t = chosen(S, s, fx, self); if (!t || !t.length) out.push({ ...base, tg: -1 }); else for (const tg of t) out.push({ ...base, tg }); };
    for (let h = 0; h < P.hand.length; h++) {
      const id = P.hand[h]; if (!id || seen[id]) continue; seen[id] = 1;
      const c = BY[id];
      if (P.ate < eats && total < LIMIT.energy) out.push({ t: 'eat', h });
      if (c.k === 'energy' || c.fuse || !canPay(S, s, id, c.c)) continue;
      if (c.k === 'mon') {
        if (c.from) { for (let i = 0; i < 4; i++) { const m = P.mons[i]; if (m && isA(m.id, c.from) && !m.fresh) push({ t: 'evolve', h, m: i }, c.arr, i); } }
        else if (freeSlot(S, s) >= 0) push({ t: 'play', h }, c.arr, -1);
      } else if (c.k === 'item') { for (let i = 0; i < 4; i++) if (P.mons[i]) out.push({ t: 'play', h, tg: 10 + i }); }
      else if (c.k === 'trap') { if (P.traps.some((x) => !x)) out.push({ t: 'play', h, tg: -1 }); }
      else if (c.k === 'stad') { if (P.stad !== id) out.push({ t: 'play', h, tg: -1 }); }
      else { const t = chosen(S, s, c.fx, -1); if (!t) out.push({ t: 'play', h, tg: -1 }); else for (const tg of t) out.push({ t: 'play', h, tg }); }
    }
    if (RULE.join) for (const j of joins(S, s)) out.push({ t: 'join', m: j.m, b: j.b, tg: -1 });
    for (const f of fusions(S, s)) push({ t: 'fuse', id: f.id, a: f.a, b: f.b }, BY[f.id].arr, -1);
    for (let i = 0; i < 4; i++) {
      if (!canAct(S, s, i)) continue;
      if (atk(S, s, i) > 0) for (const tg of attackTargets(S, s, i)) out.push({ t: 'attack', m: i, tg });
      const c = BY[P.mons[i].id];
      if (c.mv && canPay(S, s, c.id, c.mv.c)) { const t = chosen(S, s, c.mv.fx, -1); if (!t) out.push({ t: 'move', m: i, tg: -1 }); else for (const tg of t) out.push({ t: 'move', m: i, tg }); }
    }
    out.push({ t: 'end' });
    return out;
  }
  const same = (a, b) => a.t === b.t && a.h === b.h && a.m === b.m && a.id === b.id && (a.tg === undefined ? -1 : a.tg) === (b.tg === undefined ? -1 : b.tg) && String(a.a) === String(b.a) && String(a.b) === String(b.b);
  function isLegal(S, a) {
    const P = S.p[S.cur];
    // legal() lists one copy of each hand card, so compare by card, not by position
    const key = (x) => (x.h === undefined ? x : { ...x, h: P.hand[x.h] });
    return legal(S).some((x) => same(key(x), key(a)));
  }

  /* ---------- doing it ---------- */
  function act(S, a, ev) {
    if (S.over) return false;
    const s = S.cur, o = 1 - s, P = S.p[s];
    if (a.t === 'eat') {
      const id = P.hand.splice(a.h, 1)[0], k = BY[id].any ? 'w' : famKey(id);
      P.eaten.push(id); P.en[k]++; P.av[k]++; P.ate++;
      if (ev) ev.push({ t: 'eat', s, id });
      if (BY[id].k === 'energy' && P.mons.filter((m) => m && isT(m, BY[id].t)).length >= RULE.en) draw(S, ev, s, 1);
    } else if (a.t === 'play') {
      const id = P.hand.splice(a.h, 1)[0], c = BY[id];
      pay(S, s, id, c.c);
      if (c.k === 'mon') {
        const i = a.sl !== undefined && !P.mons[a.sl] ? a.sl : freeSlot(S, s);
        P.mons[i] = newMon(S, id);
        if (ev) ev.push({ t: 'summon', s, i, id });
        arrive(S, ev, s, i, a.tg);
      } else if (c.k === 'item') {
        const m = P.mons[a.tg - 10];
        if (m.item) { const old = m.item; losing(S, s, () => { m.item = id; }); P.disc.push(old); } else m.item = id;
        if (ev) ev.push({ t: 'item', s, i: a.tg - 10, id });
      } else if (c.k === 'trap') {
        const i = P.traps.findIndex((x) => !x); P.traps[i] = id;
        if (ev) ev.push({ t: 'set', s, i, id });
      } else if (c.k === 'stad') {
        const old = P.stad; losing(S, s, () => { P.stad = id; }); if (old) P.disc.push(old);
        if (ev) ev.push({ t: 'stad', s, id });
      } else {
        if (ev) ev.push({ t: 'spell', s, id, tg: a.tg });
        P.disc.push(id);
        const f = spring(S, ev, o, 'spell', null);
        if (f.counter) { if (ev) ev.push({ t: 'countered', s, id }); } else run(S, ev, s, c.fx, { id, i: -1, tg: a.tg });
        sweep(S, ev);
      }
    } else if (a.t === 'evolve') {
      const id = P.hand.splice(a.h, 1)[0], m = P.mons[a.m];
      pay(S, s, id, BY[id].c);
      m.stack.unshift(m.id);
      losing(S, s, () => { m.id = id; });
      m.stung = 0; m.seat = 0;
      if (ev) ev.push({ t: 'evolve', s, i: a.m, id });
      arrive(S, ev, s, a.m, a.tg);
    } else if (a.t === 'fuse') {
      pay(S, s, a.id, costOf(S, a.id));
      const parts = [a.a, a.b], boards = parts.filter((x) => x[0] === 'm'), hands = parts.filter((x) => x[0] === 'h').map((x) => x[1]).sort((x, y) => y - x);
      const f = newMon(S, a.id), at = boards[0][1]; let ready = false;
      losing(S, s, () => {
        for (const [, i] of boards) {
          const m = P.mons[i]; f.stack.push(m.id, ...m.stack);
          if (m.item) { if (!f.item) f.item = m.item; else P.disc.push(m.item); }
          if (canAct(S, s, i) || (!m.fresh && !m.used && m.seat)) ready = true;
          P.mons[i] = null;
        }
      });
      for (const h of hands) f.stack.push(P.hand.splice(h, 1)[0]);
      const hi = P.hand.indexOf(a.id); if (hi >= 0) P.hand.splice(hi, 1); else P.deck.splice(P.deck.indexOf(a.id), 1);
      if (ready) f.fresh = 0;
      P.mons[at] = f;
      if (ev) ev.push({ t: 'fuse', s, i: at, id: a.id, parts: f.stack.slice() });
      arrive(S, ev, s, at, a.tg);
    } else if (a.t === 'join') {
      P.joined = 1; { let c = RULE.cost, A = P.av; for (const k of ['s', 'f', 'h'].sort((x, y) => A[y] - A[x]).concat('w')) { const x = Math.min(A[k], c); A[k] -= x; c -= x; } }
      const m = P.mons[a.m], fromHand = a.b[0] === 'h', o2 = fromHand ? null : P.mons[a.b[1]], id = fromHand ? P.hand[a.b[1]] : o2.id, [ga, gh] = joinGain(S, s, m, id);
      losing(S, s, () => { if (fromHand) { P.hand.splice(a.b[1], 1); m.stack.push(id); } else { P.mons[a.b[1]] = null; m.stack.push(o2.id, ...o2.stack); if (o2.item) { if (!m.item) m.item = o2.item; else P.disc.push(o2.item); } } m.a += ga; m.h += gh; m.t2 = BY[id].t; });
      if (ev) ev.push({ t: 'join', s, i: a.m, id: m.id, with: id, a: ga, h: gh }); sweep(S, ev);
    } else if (a.t === 'attack') strike(S, ev, a.m, a.tg);
    else if (a.t === 'move') {
      const m = P.mons[a.m], c = BY[m.id];
      pay(S, s, c.id, c.mv.c); m.used = 1;
      if (ev) ev.push({ t: 'move', s, i: a.m, id: m.id, n: c.mv.n, tg: a.tg });
      const f = spring(S, ev, o, 'move', { s, i: a.m, u: m.u });
      if (!f.cancel) run(S, ev, s, c.mv.fx, { id: m.id, i: a.m, tg: a.tg });
      sweep(S, ev);
    } else if (a.t === 'end') {
      for (const m of P.mons) if (m && m.seat > 0) m.seat--;
      S.cur = o; S.turn++;
      startTurn(S, ev);
    }
    judge(S, ev);
    return true;
  }
  function strike(S, ev, i, tg) {
    const s = S.cur, o = 1 - s, m = S.p[s].mons[i], face = tg === FACE;
    m.used = 1;
    if (ev) ev.push({ t: 'attack', s, i, tg });
    const f = spring(S, ev, o, 'attack', { s, i, u: m.u }, face); sweep(S, ev);
    if (f.cancel || S.p[s].mons[i] !== m || m.seat) return;
    if (face) { const n = hurtFace(S, ev, o, atk(S, s, i)); if (n && kw(S, s, i, 'comfort')) healFace(S, ev, s, n); return; }
    const d = S.p[o].mons[tg]; if (!d) return;
    const A = atk(S, s, i), D = atk(S, o, tg), ta = BY[m.id].t, td = BY[d.id].t;
    const c1 = kw(S, s, i, 'comfort'), c2 = kw(S, o, tg, 'comfort'), z1 = kw(S, s, i, 'sting'), z2 = kw(S, o, tg, 'sting');
    const x = hit(S, ev, o, tg, A > 0 ? A + edge2(S, m, d) : 0), y = D > 0 ? hit(S, ev, s, i, D + edge2(S, d, m)) : 0;
    if (x && z1) { d.stung = 1; if (ev) ev.push({ t: 'stung', s: o, i: tg }); }
    if (y && z2) { m.stung = 1; if (ev) ev.push({ t: 'stung', s, i }); }
    if (x && c1) healFace(S, ev, s, x);
    if (y && c2) healFace(S, ev, o, y);
    sweep(S, ev);
  }
  function startTurn(S, ev) {
    const s = S.cur, P = S.p[s];
    if (ev) ev.push({ t: 'turn', s, n: S.turn });
    P.ate = 0; P.joined = 0; P.av = { ...P.en };
    P.mons.forEach((m, i) => {
      if (!m) return;
      m.ta = 0; m.tk = null; m.fresh = 0; m.used = 0;
      if (m.stung) { m.a -= 1; m.d += 1; if (ev) ev.push({ t: 'ache', s, i }); }
    });
    sweep(S, ev);
    if (S.hr.closing && Math.ceil(S.turn / 2) >= 8) { P.life -= 2; if (ev) ev.push({ t: 'dmg', s, i: FACE, n: 2 }); }
    for (let i = 0; i < 4; i++) { // a two-sided card turns over, and the side now showing does its work
      const m = P.mons[i], f = m && BY[m.id].flip; if (!f) continue;
      m.side = m.side ? 0 : 1; if (ev) ev.push({ t: 'flip', s, i, id: m.id, side: m.side }); run(S, ev, s, m.side ? f.back : f.front, { id: m.id, i, tg: -1 });
    }
    for (let i = 0; i < 4; i++) { const m = P.mons[i]; if (m && BY[m.id].dawn) run(S, ev, s, BY[m.id].dawn, { id: m.id, i, tg: -1 }); }
    { const q = pact(S, s, 'peach'); if (q) healFace(S, ev, s, q.dawn); }
    if (P.stad && BY[P.stad].dawn) run(S, ev, s, BY[P.stad].dawn, { id: P.stad, i: -1, tg: -1 });
    sweep(S, ev);
    draw(S, ev, s, S.turn === 1 ? 0 : 2 + (S.hr.deal ? 1 : 0)); // whoever starts does not draw on the first turn
  }

  /* ---------- starting ---------- */
  function newGame(o) {
    const side = (d, life) => ({ life, max: life, deck: d.slice(), hand: [], disc: [], eaten: [], mons: [null, null, null, null], traps: [null, null, null], stad: null, en: { s: 0, f: 0, h: 0, w: 0 }, av: { s: 0, f: 0, h: 0, w: 0 }, ate: 0, fat: 0, joined: 0 });
    const hr = {}; (o.rules || []).forEach((r) => { if (HOUSE[r]) hr[r] = 1; });
    const life = o.life || [30, 30];
    const S = { turn: 1, cur: 0, first: 0, hr, rng: (o.seed === undefined ? Math.floor(Math.random() * 2147483647) : o.seed) | 0, uid: 1, over: null, sim: false, p: [side(o.decks[0], life[0]), side(o.decks[1], life[1])] };
    S.first = S.cur = o.first === undefined ? (rnd(S) < 0.5 ? 0 : 1) : o.first;
    for (let s = 0; s < 2; s++) { shuffle(S, S.p[s].deck); if (hr.head) S.p[s].en.w = 2; draw(S, null, s, s === S.first ? 5 : 7); }
    return S;
  }
  function swapHand(S, s, idx) {
    const P = S.p[s], out = idx.slice().sort((a, b) => b - a).map((i) => P.hand.splice(i, 1)[0]);
    draw(S, null, s, out.length); P.deck.push(...out); shuffle(S, P.deck);
  }
  const begin = (S, ev) => { startTurn(S, ev); judge(S, ev); return S; };

  /* ---------- checking a deck ---------- */
  function deckProblems(ids, have) {
    const out = [], n = {}, own = {};
    for (const id of ids) { if (!BY[id]) { out.push('Unknown card ' + id); continue; } const b = BY[id].alt || id; n[b] = (n[b] || 0) + 1; own[id] = (own[id] || 0) + 1; }
    if (ids.length !== LIMIT.deck) out.push(ids.length < LIMIT.deck ? `${LIMIT.deck - ids.length} more to add` : `${ids.length - LIMIT.deck} too many`);
    for (const b in n) { const lim = copyLimit(b); if (n[b] > lim) out.push(`Only ${lim} of ${BY[b].n}`); }
    if (have) for (const id in own) if (own[id] > (have[id] || 0)) out.push(`You own ${have[id] || 0} of ${BY[id].n}`);
    return out;
  }
  const copyLimit = (id) => (BY[id].k === 'energy' ? LIMIT.deck : 'GNM'.includes(BY[id].r) ? 1 : LIMIT.copies);

  /* ---------- rules text, written from the data so it cannot drift ---------- */
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  function list(a) { return a.length < 2 ? a.join('') : a.length === 2 ? a.join(' and ') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  const signed = (n) => (n < 0 ? String(n) : '+' + n);
  function fxText(fx, where) {
    let named = false; const out = [];
    const whom = (to, lim) => {
      if (to === 'foe' || to === 'any') {
        if (named) return 'it'; named = true;
        const l = lim ? (lim.maxA !== undefined ? ` with ${lim.maxA} attack or less` : ` that costs ${lim.maxC} or less`) : '';
        return to === 'any' ? 'an enemy monster or the enemy' : 'an enemy monster' + l;
      }
      return { foes: 'every enemy monster', ally: where === 'arr' ? 'another of your monsters' : 'one of your monsters', allies: 'all your monsters', others: 'your other monsters', self: 'it', it: 'it' }[to];
    };
    for (let q = 0; q < fx.length; q++) {
      const e = fx[q], op = e[0], till = e[4] ? ' until your next turn' : '';
      if ((op === 'buff' || op === 'kw') && e[3] !== 'self') {
        const gifts = [], gift = (x) => (x[0] === 'buff' ? `${signed(x[1])}/${signed(x[2])}` : KW[x[1]].n + (x[1] === 'padded' ? ' ' + x[2] : ''));
        while (fx[q] && (fx[q][0] === 'buff' || fx[q][0] === 'kw') && fx[q][3] === e[3] && !!fx[q][4] === !!e[4]) gifts.push(gift(fx[q++]));
        q--; out.push(`give ${whom(e[3])} ${list(gifts)}${till}`); continue;
      }
      if (op === 'dmg') out.push(`deal ${e[1]} to ${whom(e[2])}`);
      else if (op === 'heal') out.push(e[2] === 'me' ? `heal ${e[1]} life` : `heal ${whom(e[2])} for ${e[1]}`);
      else if (op === 'buff') out.push(`gain ${signed(e[1])}/${signed(e[2])}${till}`);
      else if (op === 'weak') out.push(`take ${e[1]} attack from ${whom(e[2])}`);
      else if (op === 'draw') out.push(e[1] === 1 ? 'draw a card' : `draw ${e[1]} cards`);
      else if (op === 'seat') out.push(`Seat ${whom(e[1])}`);
      else if (op === 'bounce') { const w = whom(e[1], e[2]); out.push(`return ${w} to ${e[1] === 'foes' ? 'the enemy hand' : 'its owner\u2019s hand'}`); }
      else if (op === 'kill') out.push(e[1] === 'it' && e[2] ? `destroy it if it costs ${e[2].maxC} or less` : `destroy ${whom(e[1], e[2])}`);
      else if (op === 'ready') out.push(`${whom(e[1])} may act again this turn`);
      else if (op === 'fetch') out.push(`take an ${e[1]} from your deck`);
      else if (op === 'raise') out.push('return your strongest fallen basic monster to your hand');
      else if (op === 'cancel') out.push('cancel it');
      else if (op === 'counter') out.push('cancel it');
      else if (op === 'mirror') out.push('cancel it, and the attacker takes its own attack as damage');
    }
    return list(out);
  }
  const TRAPON = { attack: 'When an enemy monster attacks', direct: 'When an enemy monster attacks you directly', summon: 'When an enemy monster arrives', spell: 'When the enemy casts a spell', move: 'When an enemy monster uses its move' };
  const bonus = (o) => { const p = []; if (o.a || o.h) p.push(`${signed(o.a || 0)}/${signed(o.h || 0)}`); if (o.kw) for (const k in o.kw) p.push(KW[k].n + (k === 'padded' ? ' ' + o.kw[k] : '')); return list(p); };
  function rulesText(id) {
    const c = BY[id], out = [];
    if (c.kw && c.k === 'mon') out.push({ b: Object.keys(c.kw).map((k) => KW[k].n + (k === 'padded' ? ' ' + c.kw[k] : '')).join(', ') });
    if (c.any) out.push({ x: 'Runs on any energy.' }); if (c.eternal) out.push({ x: 'Cannot be defeated.' });
    if (c.from) out.push({ x: `Evolves from ${BY[c.from].n}.` });
    if (c.fuse) out.push({ x: `Fuse ${BY[c.fuse[0]].n} with ${BY[c.fuse[1]].n}.` });
    if (c.aura) out.push({ x: `Your other monsters have ${bonus(c.aura)}.` });
    if (c.hands) out.push({ h: 'She arrives with her hands full', x: c.arr.map((e, i) => `${c.hands[i]}: ${fxText([e])}.`).join(' ') });
    else if (c.arr) out.push({ h: 'On arrival', x: cap(fxText(c.arr, 'arr')) + '.' });
    if (c.dawn && c.k === 'mon') out.push({ h: 'Each turn', x: cap(fxText(c.dawn)) + '.' });
    if (c.flip) out.push({ h: 'Each turn she turns over', x: `Front: ${fxText(c.flip.front)}. Back: ${fxText(c.flip.back)}.` });
    if (c.fall) out.push({ h: 'When it falls', x: cap(fxText(c.fall)) + '.' });
    if (c.mv) out.push({ h: `${c.mv.n} (${c.mv.c})`, x: cap(fxText(c.mv.fx)) + '.' });
    if (c.k === 'spell') out.push({ x: cap(fxText(c.fx)) + '.' });
    if (c.k === 'trap') out.push({ x: `${TRAPON[c.on]}, ${fxText(c.fx)}.` });
    if (c.k === 'item') out.push({ x: `The wearer has ${bonus(c)}.` });
    if (c.k === 'stad') { out.push({ x: `All your monsters have ${bonus(c)}.` }); if (c.dawn) out.push({ h: 'Each turn', x: cap(fxText(c.dawn)) + '.' }); }
    return out;
  }
  const rulesLine = (id) => rulesText(id).map((r) => (r.b ? r.b + '.' : (r.h ? r.h + ': ' : '') + r.x)).join(' ');

  Object.assign(BW, { LIMIT, FACE, HOUSE, KW, clone, atk, hp, maxhp, kw, edge, canAct, attackTargets, costOf, canPay, chosen, fusions, legal, isLegal, joins, joinGain, pact, PACT, RULE, isT, act, newGame, begin, swapHand, deckProblems, copyLimit, rulesText, rulesLine, fxText, famKey, isA, slots, rnd, shuffle });
  root.BW = BW;
  if (typeof module !== 'undefined') module.exports = BW;
})(typeof globalThis !== 'undefined' ? globalThis : this);
