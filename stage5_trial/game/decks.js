/* Booty Wars: ready-made decks, opponent deck styles, and the auto-builder. */
(function (root) {
  const BW = root.BW || {};
  const { BY, CARDS, TYPES, LIMIT, copyLimit } = BW;
  const SOFT = ['peach', 'bubble', 'pillow'], FIRM = ['steel', 'marble', 'granite'];
  const HIDE = ['leather', 'scale', 'fur'];

  /* Deck styles for Versus and for the campaign file. want nudges the builder's taste. */
  const STYLES = {
    peach:   { n: 'Orchard Court',    d: 'Peach. Heals as it hits.',              types: ['peach'],   face: 'pe12' },
    bubble:  { n: 'Canal Company',    d: 'Bubble. Quick, slippery, never there.', types: ['bubble'],  face: 'bu12' },
    pillow:  { n: 'Cushion Abbey',    d: 'Pillow. Big walls and long naps.',      types: ['pillow'],  face: 'pi12' },
    steel:   { n: 'Iron Garrison',    d: 'Steel. Armor on armor.',              types: ['steel'],   face: 'st12' },
    marble:  { n: 'Sculpture Court',  d: 'Marble. Takes your attack away.',       types: ['marble'],  face: 'ma16' },
    granite: { n: 'Quarry Clan',      d: 'Granite. Hits first, hits hardest.',    types: ['granite'], face: 'gr12' },
    soft:    { n: 'Soft Power',       d: 'The best of all three soft types.',     types: SOFT,        face: 'pi16' },
    hide:    { n: 'The Tannery',      d: 'Leather, scale and fur. Keeps its back to you.', types: ['leather', 'scale', 'fur'], face: 'le03' },
    firm:    { n: 'Hard Power',       d: 'The best of all three firm types.',     types: FIRM,        face: 'st16' },
    merger:  { n: 'The Merger',       d: 'Everything is half of something else.', types: null, want: { fuse: 3 }, face: 'bu14' },
    lodge:   { n: 'Trapper\u2019s Lodge', d: 'Six traps and a straight face.',    types: null, want: { trap: 6 }, face: 'gr22' },
  };

  /* A rough worth for one card, used to pick between cards of the same job. */
  function worth(id) {
    const c = BY[id]; const r = BW.RARITY[c.r].i; let v = r * 0.55;
    const val = (fx) => (fx || []).reduce((t, e) => t + ({ dmg: e[1] * (e[2] === 'foes' ? 1.5 : 0.8), heal: e[1] * 0.35, buff: (e[1] + e[2]) * (e[3] === 'allies' || e[3] === 'others' ? 1.1 : 0.7), weak: e[1] * (e[2] === 'foes' ? 1.4 : 0.7), draw: e[1] * 1.4, seat: e[1] === 'foes' ? 4 : 1.8, bounce: e[1] === 'foes' ? 6 : 2.4, kill: 4, ready: 2, fetch: 1.4, raise: 1.2, kw: 1.2, cancel: 1.8, counter: 1.8, mirror: 3 }[e[0]] || 0), 0);
    if (c.k === 'mon') {
      const body = c.a + c.h * 0.85, paid = c.st === 2 ? c.c + 1.5 : c.st === 3 ? c.c + 3 : c.st === 'F' ? c.c + 2 : c.c;
      v += body - paid * 1.9 + val(c.arr) * 0.8 + val(c.mv && c.mv.fx) * 0.35 + val(c.dawn) * 0.9 + val(c.fall) * 0.5;
      if (c.flip) v += (val(c.flip.back) + val(c.flip.front)) * 0.5; if (c.aura) v += 2.5; const k = c.kw || {}; v += (k.strut ? 1.2 : 0) + (k.slink ? 1 : 0) + (k.wide ? 0.8 : 0) + (k.sting ? 1 : 0) + (k.comfort ? 1.2 : 0) + (k.padded || 0) * 1.1;
    } else if (c.k === 'item' || c.k === 'stad') { v += ((c.a || 0) + (c.h || 0) * 0.7) * (c.k === 'stad' ? 1.6 : 0.8) - c.c * 0.6 + (c.kw ? 1.3 : 0); }
    else v += val(c.fx) - c.c * 0.8;
    return v;
  }
  /* The game's own measure of what each card adds, filled in from the simulations. */
  const TUNE = {};
  const rate = (id) => worth(id) + (TUNE[BY[id].alt || id] || 0);

  /* Build a legal 30-card deck from what is in pool ({id: count}).
     o.types  energy types to use (all of one family is best)     o.want  extra taste      o.rnd  for variety */
  function autoDeck(pool, o) {
    o = o || {}; const rnd = o.rnd || (() => 0.5), want = o.want || {}, spice = o.spice === undefined ? 0 : o.spice;
    const tries = o.types ? [o.types] : [...SOFT.map((t) => [t]), ...FIRM.map((t) => [t]), ...HIDE.map((t) => [t]), SOFT, FIRM, HIDE];
    let best = null;
    for (const types of tries) { const d = attempt(pool, types, want, rnd, spice); if (!best || d.v > best.v) best = d; }
    return best.ids;
  }
  const AUTO = { energy: 0 };
  function attempt(pool, types, want, rnd, spice, opts) {
    const main = types[0], fam = TYPES[main].fam, deck = [], used = {}, byBase = {};
    const left = (id) => Math.min((pool[id] || 0) - (used[id] || 0), copyLimit(BY[id].alt || id) - (byBase[BY[id].alt || id] || 0));
    const add = (id, n) => { let k = 0; while (k < n && left(id) > 0 && deck.length < LIMIT.deck) { deck.push(id); used[id] = (used[id] || 0) + 1; const b = BY[id].alt || id; byBase[b] = (byBase[b] || 0) + 1; k++; } return k; };
    /* the finer painting first, when you own one */
    const addBase = (id, n) => { let k = 0; for (const c of CARDS) if (c.alt === id) k += add(c.id, n - k); return k + add(id, n - k); };
    const have = (id) => CARDS.reduce((t, c) => t + (c.id === id || c.alt === id ? pool[c.id] || 0 : 0), 0);
    const jig = () => (rnd() - 0.5) * spice;
    const inFam = (c) => !!c.any || TYPES[c.t].fam === fam, on = (c) => (types.includes(c.t) ? 1.6 : inFam(c) ? 0 : -9);
    const loyal = (c) => (types.includes(c.t) || c.any ? 8 : 0); // a one-type deck wants its own lines, fusions and gods first
    const all = CARDS.filter((c) => !c.alt && have(c.id) > 0);

    const lines = all.filter((c) => c.st === 1 && inFam(c)).map((a) => {
      const b = all.find((x) => x.from === a.id), d = b && all.find((x) => x.from === b.id);
      return { a, b, d, v: rate(a.id) + (b ? rate(b.id) : -4) + (d ? rate(d.id) * 1.2 : -3) + loyal(a) + jig() * 2 };
    }).filter((l) => l.b).sort((x, y) => y.v - x.v).slice(0, want.fuse ? 1 : 2);
    lines.forEach((l, i) => { addBase(l.a.id, 3); addBase(l.b.id, i ? 2 : 3); if (l.d) addBase(l.d.id, 2); });

    all.filter((c) => 'GNM'.includes(c.r)).filter(inFam).map((c) => [c, rate(c.id) + loyal(c) + jig()]).sort((x, y) => y[1] - x[1]).slice(0, 2).forEach(([c]) => addBase(c.id, 1));

    all.filter((c) => c.fuse && inFam(c) && c.fuse.every((x) => have(x) > 0)).map((c) => [c, rate(c.id) + loyal(c) + jig()]).sort((x, y) => y[1] - x[1]).slice(0, want.fuse || 1).forEach(([c]) => { addBase(c.id, 1); c.fuse.forEach((x) => addBase(x, want.fuse ? 3 : 2)); });

    const kinds = [['spell', want.spell || 4], ['trap', want.trap || 2], ['item', want.item || 2], ['stad', 1]];
    for (const [k, n] of kinds) {
      const opts = all.filter((c) => c.k === k).map((c) => [c, rate(c.id) + (types.includes(c.t) ? 3 : 0) + jig()]).sort((x, y) => y[1] - x[1]); let got = 0;
      for (const [c] of opts) { if (got >= n) break; got += addBase(c.id, Math.min(k === 'spell' || want.trap ? 2 : 1, n - got)); }
    }
    /* fill with standalone monsters along a gentle cost curve */
    const curve = { 1: 4, 2: 8, 3: 6, 4: 4, 5: 2, 6: 3, 7: 1, 8: 1 };
    const rest = () => all.filter((c) => c.k === 'mon' && !c.from && !c.fuse && !'GNM'.includes(c.r) && have(c.id) - (byBase[c.id] || 0) > 0 && (byBase[c.id] || 0) < copyLimit(c.id));
    while (deck.length < LIMIT.deck) {
      const at = {}; deck.forEach((id) => { const c = BY[id]; if (c.k === 'mon') at[c.c] = (at[c.c] || 0) + 1; });
      let pick = null, pv = -1e9;
      for (const c of rest()) { const v = rate(c.id) + on(c) * 1.4 + ((curve[c.c] || 0) - (at[c.c] || 0)) * 0.7 - (byBase[c.id] || 0) * 0.4 + jig(); if (v > pv) { pv = v; pick = c; } }
      if (!pick || pv < -5) break;
      if (!addBase(pick.id, 1)) break;
    }
    /* still short: more helpers, then anything at all, which can at least be eaten */
    for (const c of all.filter((x) => x.k !== 'mon').sort((x, y) => rate(y.id) - rate(x.id))) if (deck.length < LIMIT.deck) addBase(c.id, 1);
    for (const c of all.slice().sort((x, y) => (inFam(y) ? 10 : 0) + rate(y.id) - (inFam(x) ? 10 : 0) - rate(x.id))) if (deck.length < LIMIT.deck) addBase(c.id, 3);
    const nE = opts && opts.energy !== undefined ? opts.energy : AUTO.energy; if (nE) {
      const soloW = (id) => { const c = BY[id]; return (c.k === 'mon' && (c.from || c.fuse || c.st === 1 || 'GNM'.includes(c.r))) ? 1e9 : rate(id) + on(c); }, cut = deck.map((id, i) => [soloW(id), i]).sort((x, y) => x[0] - y[0]).slice(0, nE).map((x) => x[1]).sort((x, y) => y - x);
      const count = {}; deck.forEach((id) => { if (BY[id].k === 'mon') count[BY[id].t] = (count[BY[id].t] || 0) + 1; }); const top = Object.keys(count).filter((t) => t !== 'moon').sort((x, y) => count[y] - count[x])[0];
      cut.forEach((i) => { deck[i] = 'en-' + top; }); }
    const v = deck.reduce((t, id) => t + rate(id) + (inFam(BY[id]) || BY[id].k !== 'mon' ? 0 : -8), 0) - (LIMIT.deck - deck.length) * 20;
    return { ids: deck, v };
  }

  /* What an opponent may put in a deck. Tier 1 is commons and the odd uncommon; tier 5 has everything. */
  const TIERS = { 1: { C: 3, U: 2 }, 2: { C: 3, U: 3, R: 2 }, 3: { C: 3, U: 3, R: 3, SR: 2 }, 4: { C: 3, U: 3, R: 3, SR: 3, UR: 2 }, 5: { C: 3, U: 3, R: 3, SR: 3, UR: 3, G: 1, N: 1 } };
  function tierPool(tier) { const p = {}, t = TIERS[tier] || TIERS[3]; for (const c of CARDS) if (t[c.r] && !c.one) p[c.id] = t[c.r]; return p; } // nobody else owns the one of a kind
  function styleDeck(style, tier, rnd) {
    const st = STYLES[style] || STYLES.soft; rnd = rnd || Math.random;
    const types = st.types || (rnd() < 0.5 ? SOFT : FIRM);
    return autoDeck(tierPool(tier), { types, want: st.want, rnd, spice: 2.2 });
  }

  /* The three starters. Each is a full 30-card deck around one evolution line. */
  const STARTERS = [
    { id: 'pe01', n: 'Nectarine', type: 'peach', d: 'Heals you as she hits. Forgiving, and gets there in the end.', deck: 'pe01*3 pe02*3 pe03*2 pe07*2 pe08*2 pe09*2 pe10*1 pe11*2 pi07*2 pi08*2 pi10*1 bu09*2 pe18*2 pe19*1 pe21*2 pe23*1' },
    { id: 'st01', n: 'Ironcheek', type: 'steel', d: 'Armor on armor. Every hit he takes is a smaller hit.', deck: 'st01*3 st02*3 st03*2 st07*2 st08*2 st09*2 st10*2 st11*1 gr08*2 gr09*2 ma09*2 st18*2 st20*1 st21*2 st23*2' },
    { id: 'bu01', n: 'The Sudswyrm', type: 'bubble', d: 'Slips past every wall. Quick, slippery and hard to hold.', deck: 'bu01*3 bu02*3 bu03*2 bu07*2 bu08*2 bu09*2 bu10*2 bu11*1 pe08*2 pi08*2 pi09*1 bu18*2 bu19*2 bu21*2 bu23*2' },
  ];
  STARTERS.forEach((s) => { s.ids = s.deck.split(' ').flatMap((x) => { const [id, n] = x.split('*'); return Array(+n).fill(id); }); });

  Object.assign(BW, { AUTO, HIDE, STYLES, STARTERS, TUNE, autoDeck, styleDeck, tierPool, rate, worth, SOFT, FIRM });
  if (typeof module !== 'undefined') module.exports = BW;
})(typeof globalThis !== 'undefined' ? globalThis : this);
