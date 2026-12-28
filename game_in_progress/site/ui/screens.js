/* Booty Wars: every screen except the fight itself. Each function returns one element. */
(function () {
  const BW = window.BW, U = BW.UI, { h, ic, sheet, toast, plural, sure } = U, { BY, CARDS, TYPES, RARITY, STYLES, HOUSE, LEVELS, STARTERS, CAMPAIGN, CHAPTERS, Card, Save } = BW;
  const D = () => Save.data, go = (n) => BW.go(n);
  const TY = Object.keys(TYPES).filter((t) => TYPES[t].fam !== 'any'), RA = Object.keys(RARITY), PRICE = 100, PITY = 10;
  const title = (t, sub, right) => h('header.head', {}, h('div', {}, h('h1', {}, t), sub ? h('p', {}, sub) : null), right || null);
  const purse = () => h('p.purse', { 'aria-label': `${D().coins} booty` }, ic('coin'), h('b', {}, D().coins), ' booty');
  const word = { soft: 'Soft', firm: 'Firm' };
  const face = (id, cls) => h('span.face' + (cls ? '.' + cls : ''), {}, h('img', { src: Card.small(id), alt: '', loading: 'lazy', style: Card.aim(id, 1) }));

  /* ---------- first visit: pick a starter ---------- */
  function start() {
    let at = 0; const box = h('div.starters');
    const pick = (i) => { at = i; draw(); };
    const draw = () => {
      const s = STARTERS[at], line = [s.id, CARDS.find((c) => c.from === s.id && !c.alt).id]; line.push(CARDS.find((c) => c.from === line[1] && !c.alt).id);
      box.replaceChildren(
        h('div.tabs', { role: 'tablist', 'aria-label': 'Starters' }, STARTERS.map((x, i) => h('button', { role: 'tab', 'aria-selected': String(i === at), onclick: () => pick(i) }, ic(x.type, 'tc-' + x.type), x.n.replace('The ', '')))),
        h('div.line3', {}, line.map((id, i) => h('div', {}, Card.mini(id, { eager: true, at: { onclick: () => Card.show(id, { list: line, hideOwn: true }) } }), h('span', {}, ['First', 'Then', 'In the end'][i])))),
        h('p.big', {}, s.d), h('p.dim', {}, `A full deck of 30 cards around ${TYPES[s.type].n} and the rest of the ${TYPES[s.type].fam} family. You can win or build the other two later.`),
        h('button.btn.go.wide', { id: 'take', onclick: () => { take(s); } }, `Take ${s.n}`));
    };
    const take = (s) => {
      const d = D(); s.ids.forEach((id) => Save.give(id)); d.news = {}; d.starter = s.id; d.packs = 3; d.coins = 100; d.decks = [{ id: 'd1', n: s.n, ids: s.ids.slice() }]; d.active = 'd1'; Save.touch(); BW.sound('evolve'); go('home');
    };
    draw();
    return h('main.page.start', {}, h('div.start-pic', {}, h('img', { src: 'art/title.webp', alt: 'An empty throne in oxblood velvet. The seat still holds the shape of whoever sat there last.' }), h('h1.logo', {}, 'Booty Wars')),
      h('div.start-main', {}, h('p.lead', {}, 'The Great Seat stood empty for a year. You were sent to fix the springs. You sat down to test them, and the Seat has decided. Five houses would like a word.'), h('h2', {}, 'Who gets up first?'), box));
  }

  /* ---------- home ---------- */
  const nextBattle = () => CAMPAIGN.find((b) => !D().done[b.id]);
  function home() {
    const d = D(), nx = nextBattle(), done = CAMPAIGN.filter((b) => d.done[b.id]).length, f = Save.battle, news = Object.keys(d.news).length;
    const link = (n, icon, t, sub) => h('button.tile', { onclick: () => go(n) }, ic(icon), h('span', {}, h('b', {}, t), h('small', {}, sub)));
    return h('main.page.home', {},
      h('div.hero', {}, h('img', { src: 'art/title.webp', alt: 'An empty throne in oxblood velvet. The seat still holds the shape of whoever sat there last.' }), h('h1.logo', {}, 'Booty Wars')),
      h('div.home-main', {},
        f ? h('button.next.resume', { onclick: () => BW.Battle.resume() }, face(f.cfg.foe.face), h('span', {}, h('small', {}, 'A fight is waiting'), h('b', {}, `Back to ${f.cfg.foe.n}`), h('small', {}, `Round ${Math.ceil(f.S.turn / 2)}, ${f.S.p[0].life} life to ${f.S.p[1].life}`)), ic('next')) : null,
        nx ? h('button.next' + (f ? '' : '.main'), { id: 'next', onclick: () => brief(nx) }, face(nx.face), h('span', {}, h('small', {}, `Campaign, battle ${done + 1} of ${CAMPAIGN.length}`), h('b', {}, nx.n), h('small', {}, nx.foe)), ic('next'))
          : h('button.next', { onclick: () => go('campaign') }, face('ma12'), h('span', {}, h('small', {}, 'Campaign complete'), h('b', {}, 'The Seat is yours'), h('small', {}, 'Play any battle again')), ic('next')),
        h('div.tiles', {}, link('campaign', 'crown', 'Campaign', `${done} of ${CAMPAIGN.length} won`), link('versus', 'attack', 'Versus', 'Pick your opponent'),
          link('packs', 'packs', 'Packs', d.packs ? plural(d.packs, 'pack') + ' to open' : `${d.coins} booty`), link('cards', 'cards', 'Cards', `${Object.keys(d.own).length} of ${CARDS.length}` + (news ? `, ${news} new` : '')),
          link('decks', 'deck', 'Decks', Save.deck() ? Save.deck().n : 'None'), link('rules', 'seat', 'How to play', 'Two minutes'))));
  }

  /* ---------- campaign ---------- */
  function campaign() {
    const d = D(), nx = nextBattle();
    return h('main.page', {}, title('Campaign', `${CAMPAIGN.filter((b) => d.done[b.id]).length} of ${CAMPAIGN.length} battles won`, purse()),
      CHAPTERS.map((c, i) => {
        const list = CAMPAIGN.filter((b) => b.ch === i + 1); if (!list.length) return null; const won = list.filter((b) => d.done[b.id]).length;
        return h('section.chap', { 'aria-label': c.n }, h('div.chap-top', {}, h('img', { src: Card.art(c.face), alt: '', loading: 'lazy', style: Card.aim(c.face, 3) }), h('div', {}, h('small', {}, `Chapter ${i + 1}, ${won} of ${list.length}`), h('h2', {}, c.n), h('p', {}, c.d))),
          h('ol.fights', {}, list.map((b) => { const ok = d.done[b.id], open = ok || b === nx;
            return h('li', {}, h('button.fight' + (ok ? '.won' : open ? '.now' : '.shut') + (b.boss ? '.boss' : ''), { disabled: !open, onclick: () => brief(b) }, face(b.face), h('span', {}, h('b', {}, b.n), h('small', {}, open ? b.foe : 'Win the one before it')), ok ? ic('check') : open ? ic('next') : ic('lock'))); })));
      }));
  }
  const ruleList = (ids) => h('ul.houses', {}, ids.map((r) => h('li', {}, h('b', {}, HOUSE[r].n + '. '), HOUSE[r].d)));
  const prize = (w) => h('div.prize', {}, w.booty ? h('span', {}, ic('coin'), `${w.booty} booty`) : null, w.packs ? h('span', {}, ic('packs'), plural(w.packs, 'pack')) : null, w.card ? h('button.rl', { onclick: () => Card.show(w.card, { top: true }) }, h('img', { src: Card.small(w.card), alt: '', style: Card.aim(w.card, 1) }), BY[w.card].n) : null);
  /* A painting on its own that still bounces. */
  function picture(id, ratio) { const img = h('img', { src: Card.art(id), alt: BW.PAINT[id].alt, style: Card.aim(id, ratio) }); return h('div.pic', { style: `aspect-ratio:${ratio}`, onclick: (e) => BW.Bounce.tap(img, id, { x: e.clientX, y: e.clientY }) }, img); }
  function deckLine(refresh) {
    const k = Save.deck(), bad = k ? BW.deckProblems(k.ids, D().own) : ['No deck'];
    return h('div.usedeck', {}, h('label', { for: 'usedeck' }, 'Your deck'), h('select', { id: 'usedeck', onchange: (e) => { D().active = e.target.value; Save.touch(); refresh(); } }, D().decks.map((x) => h('option', { value: x.id, selected: x.id === D().active }, x.n))), bad.length ? h('p.bad', {}, bad[0] + '. Mend it under Decks first.') : null);
  }
  const deckOk = () => { const k = Save.deck(); return k && !BW.deckProblems(k.ids, D().own).length; };
  function guard(start) { // one fight at a time
    if (!Save.battle) { start(); return; }
    const close = sheet(h('div.ask', {}, h('h2', {}, 'A fight is already waiting'), h('p', {}, `You are still up against ${Save.battle.cfg.foe.n}. Starting another one gives that fight up.`), h('div.btns', {}, h('button.btn.go', { onclick: () => { close(true); BW.UI.closeAll(); BW.Battle.resume(); } }, 'Go back to it'), h('button.btn.plain', { onclick: () => { close(true); Save.setBattle(null); start(); } }, 'Give it up'))), { label: 'A fight is already waiting', top: true });
  }
  function brief(b) {
    let close; const box = h('div.brief');
    const draw = () => box.replaceChildren(picture(b.face, 1.6), h('div.brief-in', {}, h('small', {}, CHAPTERS[b.ch - 1].n), h('h2', {}, b.n), h('p.story', {}, b.before),
      h('dl.facts', {}, h('div', {}, h('dt', {}, 'Against'), h('dd', {}, b.foe)), h('div', {}, h('dt', {}, 'Deck'), h('dd', {}, STYLES[b.deck].n)), h('div', {}, h('dt', {}, 'Plays'), h('dd', {}, LEVELS[b.ai].n)), h('div', {}, h('dt', {}, 'Life'), h('dd', {}, `${b.me || 30} to ${b.life}`))),
      b.rules.length ? [h('h3', {}, b.rules.length > 1 ? 'House rules' : 'House rule'), ruleList(b.rules)] : null,
      D().done[b.id] ? h('p.dim', {}, 'Already won. Playing again pays 30 booty.') : [h('h3', {}, 'For the first win'), prize(b.win)], deckLine(draw),
      h('div.btns', {}, h('button.btn.go', { id: 'fight', disabled: !deckOk(), onclick: () => guard(() => { close(true); BW.UI.closeAll(); BW.Battle.start({ mode: 'camp', id: b.id, level: b.ai, style: b.deck, tier: b.tier, rules: b.rules, life: [b.me || 30, b.life], foe: { n: b.foe, face: b.face } }); }) }, 'Fight'), h('button.btn.plain', { onclick: () => close() }, 'Not yet'))));
    draw(); close = sheet(box, { cls: 'wide', label: b.n });
  }

  /* ---------- versus ---------- */
  const vs = { style: 'peach', level: 2, life: 30, foe: 30, rules: [] };
  try { Object.assign(vs, JSON.parse(localStorage.getItem('booty-wars:versus') || '{}')); } catch (e) { /* no matter */ }
  if (!STYLES[vs.style]) vs.style = 'peach'; vs.rules = (vs.rules || []).filter((r) => HOUSE[r]);
  const versusPay = (l) => 25 + 15 * l;
  function versus() {
    const keep = () => { try { localStorage.setItem('booty-wars:versus', JSON.stringify(vs)); } catch (e) { /* no matter */ } };
    const page = h('main.page.versus');
    const draw = () => {
      keep(); const y = scrollY;
      page.replaceChildren(title('Versus', 'Set the table your way.', purse()),
        h('section', {}, h('h2', {}, 'Their deck'), h('div.styles', { role: 'radiogroup', 'aria-label': 'Opponent deck' }, Object.keys(STYLES).map((k) => h('button.style', { role: 'radio', 'aria-checked': String(vs.style === k), onclick: () => { vs.style = k; draw(); } }, h('img', { src: Card.small(STYLES[k].face), alt: '', loading: 'lazy', style: Card.aim(STYLES[k].face, 1.5) }), h('span', {}, h('b', {}, STYLES[k].n), h('small', {}, STYLES[k].d)))))),
        h('div.two', {},
          h('section', {}, h('h2', {}, 'How well they play'), h('div.levels', { role: 'radiogroup', 'aria-label': 'Difficulty' }, LEVELS.map((l, i) => (l ? h('button.level', { role: 'radio', 'aria-checked': String(vs.level === i), onclick: () => { vs.level = i; draw(); } }, h('span.pips', { 'aria-hidden': 'true' }, Array.from({ length: 5 }, (_, q) => h('i' + (q < i ? '.on' : '')))), h('span', {}, h('b', {}, l.n), h('small', {}, l.d)), h('span.pay', {}, ic('coin'), versusPay(i))) : null)))),
          h('section', {}, h('h2', {}, 'Starting life'), life('You', 'life'), life('Them', 'foe'),
            h('h2', {}, 'House rules'), h('div.toggles', {}, Object.keys(HOUSE).map((r) => h('label.tog', {}, h('input', { type: 'checkbox', id: 'hr-' + r, checked: vs.rules.includes(r), onchange: (e) => { vs.rules = vs.rules.filter((x) => x !== r); if (e.target.checked) vs.rules.push(r); keep(); } }), h('span', {}, h('b', {}, HOUSE[r].n), h('small', {}, HOUSE[r].d))))))),
        h('div.foot', {}, deckLine(draw), h('button.btn.go', { id: 'versus-go', disabled: !deckOk(), onclick: () => guard(() => BW.Battle.start({ mode: 'vs', level: vs.level, style: vs.style, tier: Math.min(5, vs.level + 1), rules: vs.rules.slice(), life: [vs.life, vs.foe], foe: { n: STYLES[vs.style].n, face: STYLES[vs.style].face } })) }, 'Fight')));
      scrollTo(0, y);
    };
    const life = (t, k) => { const out = h('output', { for: 'v-' + k }, vs[k]); return h('div.range', {}, h('label', { for: 'v-' + k }, t), h('input', { type: 'range', id: 'v-' + k, min: 10, max: 60, step: 5, value: String(vs[k]), oninput: (e) => { vs[k] = +e.target.value; out.textContent = vs[k]; keep(); } }), out); };
    draw(); return page;
  }

  /* ---------- packs ---------- */
  const HIT = { R: 56, SR: 25, UR: 11, SE: 3.5, G: 2.25, N: 2, M: 0.25 }, TOP = ['UR', 'SE', 'G', 'N', 'M'], ONE = CARDS.find((c) => c.one).id; // the Maker tier is one card; once you own her, that slot is an ordinary Nova
  function roll(w, rnd) { let t = 0; for (const k in w) t += w[k]; let x = rnd() * t; for (const k in w) { x -= w[k]; if (x < 0) return k; } return Object.keys(w)[0]; }
  /* Five cards: two commons, one common or better, one uncommon or better, one rare or better. */
  function pull(fam, sure10, rnd) {
    rnd = rnd || Math.random; const slots = ['C', 'C', roll({ C: 70, U: 30 }, rnd), roll({ U: 70, R: 30 }, rnd)];
    const hit = {}; for (const k in HIT) if (!sure10 || TOP.includes(k)) hit[k] = HIT[k]; slots.push(roll(hit, rnd)); const out = [];
    for (const r of slots) { if (r === 'M' && !D().own[ONE]) { out.push(ONE); continue; } const pool = CARDS.filter((c) => c.r === (r === 'M' ? 'N' : r) && (!fam || TYPES[c.t].fam === fam)), w = {}; pool.forEach((c) => { const have = (D().own[c.id] || 0) + out.filter((x) => x === c.id).length; w[c.id] = have >= Save.limitOf(c.id) ? 0.3 : 1; }); out.push(roll(w, rnd)); }
    return out;
  }
  function openPack(fam) {
    const d = D(); if (d.packs < 1) return; const got = pull(fam, d.pity >= PITY - 1); d.packs--; d.opened++; d.pity = got.some((id) => TOP.includes(BY[id].r)) ? 0 : d.pity + 1;
    const isNew = got.map((id) => !d.own[id]); got.forEach((id) => Save.give(id)); Save.touch(); BW.sound('tear');
    let shown = 0, close; const again = h('div.btns.hidden');
    const flip = (i) => { const c = cells[i]; if (c.classList.contains('up')) { Card.show(got[i], { list: got, top: true }); return; } c.classList.add('up'); BW.sound('flip', RARITY[BY[got[i]].r].i); shown++; c.setAttribute('aria-label', BY[got[i]].n + ', ' + RARITY[BY[got[i]].r].n); if (shown === 5) finish(); };
    const cells = got.map((id, i) => h('button.pull.r-' + BY[id].r, { 'aria-label': `Card ${i + 1}, face down`, onclick: () => flip(i) }, h('span.turn', {}, h('span.backside'), h('span.front', {}, Card.mini(id, { tag: 'span', eager: true, isNew: isNew[i], ratio: 0.8 }))), h('small', {}, RARITY[BY[id].r].n)));
    const finish = () => { all.remove(); again.classList.remove('hidden'); };
    const all = h('button.btn.plain', { onclick: async () => { for (let i = 0; i < 5; i++) if (!cells[i].classList.contains('up')) { flip(i); await U.wait(U.calm() ? 0 : 170); } } }, 'Turn them all over');
    again.append(...[d.packs ? h('button.btn.go', { onclick: () => { close(true); openPack(fam); } }, `Open another (${d.packs} left)`) : null, h('button.btn.plain', { id: 'pack-done', onclick: () => close() }, 'Done')].filter(Boolean));
    close = sheet(h('div.opening', {}, h('h2', {}, 'Turn them over'), h('div.pulls', {}, cells), all, again), { cls: 'wide.clear', label: 'Opening a pack', hold: true, onclose: () => BW.redraw() });
  }
  function packs() {
    const d = D(), ex = Save.extras(), worth = ex.reduce((t, [id, n]) => t + n * RARITY[BY[id].r].melt, 0), left = PITY - d.pity;
    const pct = (x) => (x < 10 ? x.toFixed(x % 1 ? 1 : 0) : Math.round(x)) + '%';
    return h('main.page.packs', {}, title('Packs', 'Five cards each, the last one Rare or better.', purse()),
      h('div.two', {}, h('section.packbox', {}, h('div.pack', { 'aria-hidden': 'true' }, h('span.backside')), h('div', {}, h('p.big', { id: 'pack-count' }, d.packs ? `${plural(d.packs, 'pack')} to open` : 'No packs left'), h('p.dim', {}, left <= 1 ? 'The next one holds an Ultra Rare or better, guaranteed.' : `An Ultra Rare or better is certain within ${left} packs.`),
        h('div.btns.col', {}, [['', 'Open a mixed pack'], ['soft', 'Open a soft pack'], ['firm', 'Open a firm pack']].map(([f, t], i) => h('button.btn' + (i ? '' : '.go'), { disabled: !d.packs, onclick: () => openPack(f) }, f ? h('span.tys', {}, TY.filter((x) => TYPES[x].fam === f).map((x) => ic(x, 'tc-' + x))) : null, t)),
          h('button.btn.plain', { id: 'buy', disabled: d.coins < PRICE, onclick: () => { d.coins -= PRICE; d.packs++; Save.touch(); BW.sound('coin'); BW.redraw(); } }, ic('coin'), `Buy a pack for ${PRICE}`)))),
        h('section', {}, h('h2', {}, 'What is in the last slot'), h('div.odds', {}, Object.keys(HIT).map((r) => h('div', {}, h('span', {}, RARITY[r].n), h('i', { style: `width:${Math.max(r === 'M' ? 1 : 2, HIT[r])}%` }), h('b', {}, r === 'M' ? '1 in 400' : pct(HIT[r]))))),
          h('p.dim', {}, 'The other four: two Commons, one Common or Uncommon (70 to 30), one Uncommon or Rare (70 to 30). Cards you already hold in full come up less often.'),
          h('h2', {}, 'Spare copies'), ex.length ? [h('p', {}, `You have ${plural(ex.reduce((t, x) => t + x[1], 0), 'copy', 'copies')} more than any deck may hold.`), sure(`Trade them in for ${worth} booty`, 'Press again to trade them in', () => { ex.forEach(([id, n]) => { d.own[id] -= n; }); d.coins += worth; Save.touch(); BW.sound('coin'); BW.redraw(); toast(`${worth} booty for your spares.`); })] : h('p.dim', {}, 'None yet. A deck holds three of a card, or one of a God or Nova. Anything beyond that can be traded in here.'))));
  }

  /* ---------- the collection ---------- */
  const look = { t: '', r: '', k: '', q: '', own: true };
  const matches = (c, f) => (!f.t || c.t === f.t) && (!f.r || c.r === f.r) && (!f.k || c.k === f.k) && (!f.q || (c.n + ' ' + BW.rulesLine(c.id) + ' ' + c.ft + ' ' + Card.lineOf(c.id)).toLowerCase().includes(f.q.toLowerCase()));
  function filters(f, redo, extra) {
    const sel = (k, all, o) => h('select', { 'aria-label': all, id: 'f-' + k, onchange: (e) => { f[k] = e.target.value; redo(); } }, h('option', { value: '' }, all), o.map(([v, t]) => h('option', { value: v, selected: f[k] === v }, t)));
    const types = h('div.tyrow', { role: 'group', 'aria-label': 'Type' }, TY.map((t) => h('button.tyb.tc-' + t, { 'aria-pressed': String(f.t === t), 'aria-label': TYPES[t].n, onclick: () => { f.t = f.t === t ? '' : t; U.$$('.tyb', types).forEach((b, i) => b.setAttribute('aria-pressed', String(f.t === TY[i]))); redo(); } }, ic(t))));
    return h('div.filters', {}, types, h('input', { type: 'search', id: 'f-q', placeholder: 'Search name or rules', 'aria-label': 'Search cards', value: f.q, oninput: (e) => { f.q = e.target.value; redo(); } }), sel('r', 'Any rarity', RA.map((r) => [r, RARITY[r].n])), sel('k', 'Any kind', [['mon', 'Monsters'], ['spell', 'Spells'], ['trap', 'Traps'], ['item', 'Items'], ['stad', 'Stadiums']]), extra || null);
  }
  function cards() {
    const d = D(), grid = h('div.grid'), count = h('p.dim', { 'aria-live': 'polite' });
    const redo = () => {
      const list = CARDS.filter((c) => matches(c, look) && (!look.own || d.own[c.id])), ids = list.map((c) => c.id);
      count.textContent = list.length ? `${plural(list.length, 'card')}, ${list.filter((c) => d.own[c.id]).length} of them yours` : 'Nothing matches that.';
      grid.replaceChildren(...list.map((c) => { const n = d.own[c.id] || 0; return Card.mini(c.id, { n: n ? '\u00d7' + n : null, cls: n ? '' : 'dim', isNew: !!d.news[c.id], say: n ? `you own ${n}` : 'not owned', at: { onclick: () => Card.show(c.id, { list: ids, onshow: (id) => { if (d.news[id]) { delete d.news[id]; Save.touch(); const m = U.$(`[data-id="${id}"] .new`, grid); if (m) m.remove(); } } }) } }); }));
    };
    const page = h('main.page', {}, title('Cards', `${Object.keys(d.own).length} of ${CARDS.length} collected`, purse()), filters(look, redo, h('label.tog.inline', {}, h('input', { type: 'checkbox', id: 'f-own', checked: look.own, onchange: (e) => { look.own = e.target.checked; redo(); } }), h('span', {}, 'Only mine'))), count, grid);
    redo(); return page;
  }

  /* ---------- decks ---------- */
  const count = (ids) => ids.reduce((o, id) => { o[id] = (o[id] || 0) + 1; return o; }, {});
  const KO = { mon: 0, spell: 1, trap: 2, item: 3, stad: 4 };
  const sorted = (ids) => Object.keys(count(ids)).sort((a, b) => KO[BY[a].k] - KO[BY[b].k] || BY[a].c - BY[b].c || (a < b ? -1 : 1));
  const deckFace = (k) => { const r = k.ids.slice().sort((a, b) => RARITY[BY[b].r].i - RARITY[BY[a].r].i)[0]; return r || 'pi14'; };
  function decks() {
    const d = D();
    const make = () => { if (d.decks.length >= 12) { toast('Twelve decks is the limit.'); return; } const id = 'd' + Date.now().toString(36); d.decks.push({ id, n: `Deck ${d.decks.length + 1}`, ids: [] }); Save.touch(); edit = id; go('deck'); };
    return h('main.page', {}, title('Decks', 'Thirty cards. The one in use goes into every fight.', h('button.btn.go', { id: 'new-deck', onclick: make }, 'New deck')),
      h('div.decklist', {}, d.decks.map((k) => { const bad = BW.deckProblems(k.ids, d.own), on = k.id === d.active, ty = TY.filter((t) => k.ids.some((id) => BY[id].t === t && BY[id].k === 'mon'));
        return h('article.deck' + (on ? '.on' : ''), {}, face(deckFace(k), 'sqr'), h('div', {}, h('h2', {}, k.n), h('p.tys', {}, ty.map((t) => ic(t, 'tc-' + t)), h('span', {}, bad.length ? bad[0] : '30 cards, ready')), h('div.btns', {}, h('button.btn', { onclick: () => { edit = k.id; go('deck'); } }, 'Edit'), on ? h('span.inuse', {}, ic('check'), 'In use') : h('button.btn.plain', { onclick: () => { d.active = k.id; Save.touch(); BW.redraw(); } }, 'Use this one')))); })));
  }
  let edit = null; const pool = { t: '', r: '', k: '', q: '' }; let tab = 'deck';
  function deck() {
    const d = D(), k = d.decks.find((x) => x.id === edit) || Save.deck(); if (!k) return decks(); edit = k.id; let before = null;
    const listBox = h('div.dk-list'), grid = h('div.grid.pool'), info = h('div.dk-info'), page = h('main.page.dk', { 'data-tab': tab });
    const free = (id) => { const base = BY[id].alt || id, n = count(k.ids), used = CARDS.reduce((t, c) => t + (c.id === base || c.alt === base ? n[c.id] || 0 : 0), 0); return Math.min((d.own[id] || 0) - (n[id] || 0), Save.limitOf(id) - used, 30 - k.ids.length); };
    const put = (id) => { if (free(id) <= 0) { toast(k.ids.length >= 30 ? 'That is thirty already.' : (d.own[id] || 0) <= (count(k.ids)[id] || 0) ? 'You own no more of that one.' : `A deck holds ${Save.limitOf(id)} of that card.`); return; } k.ids.push(id); BW.sound('tap'); save(); };
    const drop = (id) => { const i = k.ids.lastIndexOf(id); if (i >= 0) { k.ids.splice(i, 1); BW.sound('tap'); save(); } };
    const save = () => { Save.touch(); draw(); };
    const step = (id) => { const n = count(k.ids)[id] || 0; return h('span.step', {}, h('button', { 'aria-label': `One less ${BY[id].n}`, disabled: !n, onclick: () => drop(id) }, '\u2212'), h('b', {}, n), h('button', { 'aria-label': `One more ${BY[id].n}`, disabled: free(id) <= 0, onclick: () => put(id) }, '+')); };
    const draw = () => {
      const n = count(k.ids), bad = BW.deckProblems(k.ids, d.own), cost = Array(9).fill(0); k.ids.forEach((id) => { cost[Math.min(8, BY[id].c)]++; }); const top = Math.max(1, ...cost);
      info.replaceChildren(...[h('p.dk-n' + (bad.length ? '.bad' : ''), { 'aria-live': 'polite' }, h('b', {}, `${k.ids.length} of 30`), h('span', {}, bad.length ? bad.join('. ') + '.' : 'Ready to fight.')),
        h('div.curve', { role: 'img', 'aria-label': 'Cards by cost: ' + cost.map((x, i) => `${x} at ${i}`).slice(1).join(', ') }, cost.slice(1).map((x, i) => h('span', {}, h('i', { style: `height:${(x / top) * 100}%` }), h('small', {}, i + 1 === 8 ? '8' : i + 1)))),
        before ? h('button.btn.small', { onclick: () => { k.ids = before; before = null; save(); } }, 'Undo the auto-build') : null].filter(Boolean));
      const y = listBox.scrollTop; const kinds = [['mon', 'Monsters'], ['spell', 'Spells'], ['trap', 'Traps'], ['item', 'Items'], ['stad', 'Stadiums']];
      listBox.replaceChildren(...(k.ids.length ? kinds.flatMap(([kd, t]) => { const ids = sorted(k.ids).filter((id) => BY[id].k === kd); return ids.length ? [h('h3', {}, `${t}, ${ids.reduce((s, id) => s + n[id], 0)}`), ...ids.map((id) => h('div.row', {}, h('button.rowcard', { onclick: () => Card.show(id, { list: sorted(k.ids) }) }, h('b.cost', {}, BY[id].c), h('img', { src: Card.small(id), alt: '', style: Card.aim(id, 1.3) }), h('span', {}, h('b', {}, BY[id].n), h('small', {}, ic(BY[id].t, 'tc-' + BY[id].t), kd === 'mon' ? `${BY[id].a} attack, ${BY[id].h} health` : RARITY[BY[id].r].n))), step(id)))] : []; }) : [h('p.empty', {}, 'Nobody is sitting in this deck yet. Add cards one by one, or let the game build it.')])); listBox.scrollTop = y;
      U.$$('.pc', grid).forEach((x) => { const id = x.dataset.pid; x.replaceChild(step(id), x.lastChild); x.classList.toggle('in', !!n[id]); });
      U.$$('.tabs button', page).forEach((b) => { if (b.dataset.t === 'deck') b.textContent = `Deck, ${k.ids.length} of 30`; });
    };
    const redo = () => { const list = CARDS.filter((c) => d.own[c.id] && matches(c, pool)); grid.replaceChildren(...(list.length ? list.map((c) => h('div.pc', { 'data-pid': c.id }, Card.mini(c.id, { n: '\u00d7' + d.own[c.id], at: { onclick: () => Card.show(c.id, { list: list.map((x) => x.id) }) } }), h('span'))) : [h('p.empty', {}, 'You own nothing like that.')])); draw(); };
    const auto = () => {
      const run = (types, name) => { before = k.ids.slice(); k.ids = BW.autoDeck(d.own, types ? { types } : {}); close(true); save(); BW.sound('evolve'); toast(`Built from ${name}.`); };
      const btn = (t, types, i) => h('button.btn', { onclick: () => run(types, t.toLowerCase()) }, i ? h('span.tys', {}, i.map((x) => ic(x, 'tc-' + x))) : null, t);
      const close = sheet(h('div.ask', {}, h('h2', {}, 'Build it for me'), h('p', {}, 'Picks thirty of your cards that work together, and replaces what is in this deck now. You can undo it.'), h('button.btn.go.wide', { id: 'auto-best', onclick: () => run(null, 'the best you own') }, 'The best I own'), h('div.autos', {}, TY.map((t) => btn(TYPES[t].n, [t], [t])), btn('All soft types', BW.SOFT, BW.SOFT), btn('All firm types', BW.FIRM, BW.FIRM))), { label: 'Build it for me' });
    };
    const set = (t) => { tab = t; page.dataset.tab = t; U.$$('.tabs button', page).forEach((b) => b.setAttribute('aria-selected', String(b.dataset.t === t))); };
    page.append(h('header.head.dkh', {}, h('button.btn.sq', { 'aria-label': 'Back to decks', onclick: () => go('decks') }, ic('back')), h('input.name', { id: 'deck-name', 'aria-label': 'Deck name', maxlength: '28', value: k.n, onchange: (e) => { k.n = e.target.value.trim() || 'Deck'; e.target.value = k.n; Save.touch(); } }), h('button.btn.go', { id: 'auto', onclick: auto }, 'Build it for me')),
      h('div.tabs', { role: 'tablist' }, [['deck', 'Deck'], ['add', 'Add cards']].map(([t, n]) => h('button', { role: 'tab', 'data-t': t, 'aria-selected': String(tab === t), onclick: () => set(t) }, n))),
      h('div.dk-cols', {}, h('section.dk-left', { 'aria-label': 'Cards in this deck' }, info, listBox, d.decks.length > 1 ? h('div.btns.end', {}, sure('Delete this deck', 'Press again to delete it', () => { d.decks = d.decks.filter((x) => x !== k); if (d.active === k.id) d.active = d.decks[0].id; edit = null; Save.touch(); go('decks'); })) : null), h('section.dk-right', { 'aria-label': 'Your cards' }, filters(pool, redo), grid)));
    redo(); return page;
  }

  /* ---------- options and rules ---------- */
  function options() {
    const s = D().set, st = Save.status();
    const tog = (k, t, sub, on) => h('label.tog', {}, h('input', { type: 'checkbox', id: 'o-' + k, checked: !!s[k], onchange: (e) => { s[k] = e.target.checked; Save.touch(); U.showCalm(); if (on) on(); } }), h('span', {}, h('b', {}, t), h('small', {}, sub)));
    return h('main.page.opts', {}, title('Options'), h('section.toggles', {}, tog('sound', 'Sound', 'Bounces, bells and the table.', () => BW.sound('s')), tog('quick', 'Quick fights', 'Shorter pauses between moves.'), tog('calm', 'Less motion', 'Nothing bounces. Paintings light up instead. Always on when your device asks for less motion.')),
      h('section', {}, h('h2', {}, 'Your save'), h('p' + (st.ok ? '' : '.bad'), { id: 'save-state' }, st.t), h('p.dim', {}, `${D().wins} won, ${D().losses} lost, ${plural(D().opened, 'pack')} opened.`),
        sure('Start again from nothing', 'Press again to lose every card and all progress', () => { Save.reset(); go('home'); })),
      BW.CAMPAIGN_ERRORS.length ? h('section', {}, h('h2', {}, 'Campaign file'), h('p.bad', {}, 'These lines have a mistake in them and were left out.'), h('ul', {}, BW.CAMPAIGN_ERRORS.map((e) => h('li', {}, e)))) : null);
  }
  function rules() {
    const ty = (t) => h('span.tl', {}, ic(t, 'tc-' + t), TYPES[t].n), ring = (a) => h('p.ring', {}, a.flatMap((t, i) => [i ? h('span', {}, 'beats') : null, ty(t)]));
    return h('main.page.how', {}, title('How to play'),
      h('section', {}, h('h2', {}, 'The point'), h('p', {}, 'Both sides start with 30 life and a deck of 30. Take the other one down to nothing. You draw two cards a turn. Whoever starts has the smaller hand and draws nothing on the first turn.')),
      h('section', {}, h('h2', {}, 'Eat, then spend'), h('p', {}, 'Once a turn, eat a card from your hand. It is gone, and you have one more energy every turn for the rest of the fight. Soft cards give soft energy and firm cards give firm. A monster needs its own family. Everything else takes any energy.')),
      h('section', {}, h('h2', {}, 'Six types'), ring(['peach', 'pillow', 'bubble', 'peach']), ring(['steel', 'granite', 'marble', 'steel']), h('p', {}, 'Hitting the type you beat does 2 more.')),
      h('section', {}, h('h2', {}, 'Monsters'), h('p', {}, 'You have four places. A new monster waits a turn before it acts, unless it has Strut. Each turn it either attacks or uses its move. When two monsters fight, both take damage at once, and damage stays.'), h('p', {}, 'If the enemy has a Wide Load, you have to go through it first. Otherwise hit any monster, or the enemy directly.')),
      h('section', {}, h('h2', {}, 'Growing up'), h('p', {}, 'Put a later stage on top of the earlier one after it has been in play for a turn. It keeps its damage and its item, and it does not have to wait.'), h('p', {}, 'A Fusion needs two particular cards, both named on it. At least one has to be in play, and the other may be in your hand. The Fusion itself can come from your hand or straight out of your deck.')),
      h('section', {}, h('h2', {}, 'Everything else'), h('p', {}, 'Spells happen at once. Traps lie face down, three at most, and go off by themselves. An item stays on the monster that wears it. A stadium lifts all of your monsters, and you can have one.')),
      h('section', {}, h('h2', {}, 'Words on the cards'), Object.keys(BW.KW).map((k) => h('p.kwd', {}, ic(k), h('span', {}, h('b', {}, BW.KW[k].n + '. '), BW.KW[k].d)))),
      h('section', {}, h('h2', {}, 'An empty deck'), h('p', {}, 'Drawing from an empty deck costs you 1 life, then 2, then 3.')));
  }
  BW.Screens = { start, home, campaign, versus, packs, cards, decks, deck, options, rules, brief, prize, picture, pull, versusPay, guard, face, PRICE, PITY, HIT };
})();
