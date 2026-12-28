/* Booty Wars: the opponents. Five levels:
   1 plays almost at random, 2 plays the best-looking card with a shaky hand, 3 always takes the best single step,
   4 and 5 plan the whole turn, then play out the enemy's answer on the board before choosing.
   No level looks at your hand, your deck, the order of its own deck, or a face-down trap. */
(function (root) {
  const BW = root.BW || {};
  const { BY, FACE, clone, atk, hp, kw, legal, act, attackTargets, canAct, edge } = BW;
  const LEVELS = [null,
    { n: 'Cushioned',   d: 'Mostly here for the atmosphere.' },
    { n: 'Firm',        d: 'Plays the obvious card, not always the right one.' },
    { n: 'Hard Seat',   d: 'Always takes the best next step.' },
    { n: 'Saddle Sore', d: 'Plans its turn and your reply.' },
    { n: 'Bruising',    d: 'Plans further, and counts to lethal.' },
  ];

  /* How good a board looks for side s. */
  function side(S, s, W) {
    const P = S.p[s], L = P.life; let v = L * W.life;
    if (L < 15) v -= (15 - L) * 0.35; if (L < 8) v -= (8 - L) * 0.9;
    v += Math.min(P.hand.length, 7) * W.hand;
    const en = P.en.s + P.en.f + P.en.h + P.en.w; v += Math.min(en, 6) * W.en + Math.max(0, Math.min(en, 10) - 6) * W.en * 0.45;
    for (const t of P.traps) if (t) v += W.trap;
    if (P.stad) v += 0.8;
    let n = 0; for (const m of P.mons) if (m) n++;
    for (let i = 0; i < 4; i++) {
      const m = P.mons[i]; if (!m) continue;
      const A = atk(S, s, i), H = hp(S, s, i), c = BY[m.id]; if (H <= 0) continue;
      let x = 1.1 + A * 1.05 + Math.min(H, 12) * 0.72 + Math.max(0, H - 12) * 0.3;
      if (kw(S, s, i, 'wide')) x += 0.4 + H * 0.12;
      if (kw(S, s, i, 'slink')) x += A * 0.25;
      if (kw(S, s, i, 'comfort')) x += A * 0.28;
      if (kw(S, s, i, 'sting')) x += 1.2;
      const p = kw(S, s, i, 'padded'); if (p) x += 1.2 * p;
      if (c.mv) x += 0.8; if (c.aura) x += 1.4 * (n - 1); if (c.dawn) x += 1.5; if (c.flip) x += 3;
      if (m.seat) x -= A * 0.5; if (m.stung) x -= 2.2;
      if (c.st === 1) x += 0.5; if (c.st === 2) x += 0.7;
      v += x;
    }
    return v;
  }
  const STD = { life: 0.55, hand: 1.15, en: 2.1, trap: 1.7 };
  /* What the other side could do to my face next turn if nothing changes. */
  function threat(S, me) {
    const o = 1 - me; let wall = 0, open = 0, slip = 0;
    for (let i = 0; i < 4; i++) if (S.p[me].mons[i] && hp(S, me, i) > 0 && kw(S, me, i, 'wide')) wall++;
    for (let i = 0; i < 4; i++) { const m = S.p[o].mons[i]; if (!m || m.seat) continue; const A = atk(S, o, i); if (kw(S, o, i, 'slink')) slip += A; else open += A; }
    return slip + (wall ? 0 : open);
  }
  function score(S, me, W) {
    if (S.over) return S.over.w === me ? 5000 - S.turn : -5000 + S.turn;
    W = W || STD;
    return side(S, me, W) - side(S, 1 - me, W);
  }
  function guard(S, me) { const t = threat(S, me), L = S.p[me].life; return t >= L ? -30 : t >= L - 4 ? -5 : 0; }

  /* The board as this player may know it: the enemy hand and both decks are hidden, unknown traps do nothing. */
  function mask(S, me, rng) {
    const V = clone(S), o = 1 - me; V.sim = true; V.rng = (rng * 2147483647) | 0;
    V.p[o].hand = V.p[o].hand.map(() => null);
    V.p[o].deck = V.p[o].deck.map(() => null);
    if (!V.hr.curtains) V.p[o].traps = V.p[o].traps.map((t) => (t ? 'hidden' : null));
    BW.shuffle(V, V.p[me].deck);
    return V;
  }
  /* A hidden trap must not crash the lookup table. */
  BY.hidden = BY.hidden || { id: 'hidden', n: 'Unknown trap', k: 'trap', on: 'never', fx: [], t: 'peach', c: 0 };

  const next = (S, a) => { const T = clone(S); act(T, a, null); return T; };

  function greedy(S, me, noise, rnd) {
    const base = score(S, me) + guard(S, me); let best = null, bv = base + 0.05;
    for (const a of legal(S)) {
      if (a.t === 'end') continue;
      const T = next(S, a); let v = score(T, me) + (T.over ? 0 : guard(T, me));
      if (noise) v += (rnd() + rnd() - 1) * noise;
      if (v > bv) { bv = v; best = a; }
    }
    return best;
  }
  /* The enemy's answer: they use what is on the table as well as they can. Their hand is unknown, so it only counts as cards. */
  function reply(S, me) {
    const T = clone(S); if (T.over) return T;
    act(T, { t: 'end' }, null);
    for (let n = 0; n < 10 && !T.over; n++) {
      const o = T.cur; if (o === me) break;
      const acts = legal(T).filter((a) => a.t === 'attack' || a.t === 'move');
      let best = null, bv = score(T, o) + 0.05;
      for (const a of acts) { const U = next(T, a), v = score(U, o); if (v > bv) { bv = v; best = a; } }
      if (!best) break;
      act(T, best, null);
    }
    return T;
  }
  const mark = (S) => { // boards that look the same count once
    let k = ''; for (const P of S.p) { k += P.life + '/' + P.hand.join() + '/' + P.en.s + '.' + P.en.f + '.' + P.en.h + '/' + P.av.s + '.' + P.av.f + '.' + P.av.h + '.' + P.av.w + '/' + P.stad + P.traps.join() + '|'; for (const m of P.mons) k += m ? m.id + m.a + ',' + m.h + ',' + m.d + ',' + m.used + m.seat + m.item + (m.side || 0) + (m.t2 || '') + ';' : '-'; }
    return k;
  };
  /* Plan a whole turn: keep the most promising few lines at each step, then judge the finished ones after the enemy's answer. */
  function plan(S, me, width, depth, finals) {
    let line = [{ S, path: [], v: score(S, me) }]; const done = [], seen = new Set();
    for (let d = 0; d < depth && line.length; d++) {
      const grow = [];
      for (const n of line) {
        done.push(n);
        for (const a of legal(n.S)) {
          if (a.t === 'end') continue;
          const T = next(n.S, a), k = mark(T); if (seen.has(k)) continue; seen.add(k);
          const v = score(T, me); const g = { S: T, path: n.path.concat([a]), v };
          if (T.over) { if (T.over.w === me) return g.path; continue; }
          grow.push(g);
        }
      }
      grow.sort((a, b) => b.v - a.v); line = grow.slice(0, width);
    }
    done.push(...line);
    done.sort((a, b) => b.v - a.v);
    let best = null, bv = -Infinity;
    for (const n of done.slice(0, finals)) {
      const R = reply(n.S, me); let v = score(R, me) * 0.75 + n.v * 0.25 + (R.over ? 0 : guard(R, me) * 0.5);
      if (v > bv) { bv = v; best = n; }
    }
    return best ? best.path : [];
  }

  /* Can the damage on the table finish it right now? */
  function lethal(S, me) {
    let T = clone(S); const path = [];
    for (let i = 0; i < 4; i++) {
      if (!canAct(T, me, i)) continue;
      if (attackTargets(T, me, i).includes(FACE) && atk(T, me, i) > 0) { const a = { t: 'attack', m: i, tg: FACE }; act(T, a, null); path.push(a); if (T.over) return path; }
    }
    return null;
  }

  /* The next action for the side to move. mem carries the rest of a plan between calls. */
  function choose(S, level, mem, rnd) {
    rnd = rnd || Math.random; mem = mem || {};
    const me = S.cur, V = mask(S, me, rnd());
    const kill = level >= 3 ? lethal(V, me) : null; if (kill) { mem.plan = null; return kill[0]; }
    if (level <= 1) {
      const L = legal(V).filter((a) => a.t !== 'end');
      if (!L.length || rnd() < 0.12) return { t: 'end' };
      const eat = L.filter((a) => a.t === 'eat'); if (eat.length && rnd() < 0.7) return eat[Math.floor(rnd() * eat.length)];
      if (rnd() < 0.45) return greedy(V, me, 6, rnd) || { t: 'end' };
      return L[Math.floor(rnd() * L.length)];
    }
    if (level === 2) return greedy(V, me, 8, rnd) || { t: 'end' };
    if (level === 3) return greedy(V, me, 0, rnd) || { t: 'end' };
    if (mem.plan && mem.plan.length && mem.turn === S.turn && mem.key === mark(V)) {
      const a = mem.plan.shift(), T = next(V, a); mem.key = mark(T); return a;
    }
    const p = level === 4 ? plan(V, me, 4, 9, 6) : plan(V, me, 9, 12, 22);
    if (!p.length) return { t: 'end' };
    const a = p.shift(), T = next(V, a); mem.plan = p; mem.turn = S.turn; mem.key = mark(T);
    return a;
  }
  /* Which opening cards to send back: dear ones, and evolutions without their beginnings. */
  function mulligan(S, s, level) {
    const h = S.p[s].hand, out = []; if (level <= 1) return out;
    h.forEach((id, i) => { const c = BY[id]; if (c.c >= 5 || (c.from && !h.some((x) => BW.isA(x, c.from) || (BY[c.from].from && BW.isA(x, BY[c.from].from))))) out.push(i); });
    return out.slice(0, 3);
  }
  Object.assign(BW, { LEVELS, choose, score, mulligan, greedyStep: greedy });
  if (typeof module !== 'undefined') module.exports = BW;
})(typeof globalThis !== 'undefined' ? globalThis : this);
