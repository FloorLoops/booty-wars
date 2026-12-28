/* Booty Wars: the fight on screen. The rules live in game/engine.js; this file shows them and passes taps along.
   Every change goes through perform(), which runs the engine once, keeps a picture of the board after each event,
   saves, and then plays those pictures back at a speed people can follow. */
(function () {
  const BW = window.BW, U = BW.UI, { h, ic, sheet, toast, calm, wait, $, $$ } = U, { BY, TYPES, FACE, KW, HOUSE, LEVELS, STYLES, CAMPAIGN, Card, Save, VOICE } = BW;
  let S = null, cfg = null, mem = [{}, {}], log = [], el = null, busy = false, sel = null, aim = null, tk = 0, ended = false;
  const wide = matchMedia('(min-width: 940px) and (min-height: 560px)');
  const uniq = (a) => Array.from(new Set(a)), mine = () => S && S.cur === 0 && !S.over && !busy;
  const foe = () => cfg.foe.n, who = (s) => (s === 0 ? 'You' : foe()), does = (s, a, b) => (s === 0 ? `You ${a}` : `${foe()} ${b}`);
  const famName = (id) => (TYPES[BY[id].t].fam === 'soft' ? 'soft' : 'firm');

  /* ---------- starting, resuming, leaving ---------- */
  function start(c) {
    const k = Save.deck(); if (!k) return; const rnd = Math.random;
    cfg = Object.assign({ gid: Date.now().toString(36), begun: false, deck: k.n }, c); mem = [{}, {}]; log = [];
    S = BW.newGame({ decks: [k.ids, BW.styleDeck(c.style, c.tier, rnd)], life: c.life, rules: c.rules });
    keep(); enter();
  }
  function resume() { const b = Save.battle; if (!b) return; S = JSON.parse(JSON.stringify(b.S)); cfg = b.cfg; log = b.log || []; mem = [{}, {}]; enter(); }
  const keep = () => Save.setBattle({ S, cfg, log: log.slice(-40) });
  function enter() { if (S.p.some((P) => [...P.deck, ...P.hand, ...P.mons.map((m) => m && m.id)].some((id) => id && VOICE[id]))) BW.sayReady(); BW.inBattle = true; ended = false; busy = false; sel = aim = null; BW.go('battle'); }
  function leave(to) { tk++; BW.inBattle = false; S = null; el = null; U.closeAll(); BW.go(to || 'home'); }

  function screen() {
    if (!S) { if (Save.battle) { resume(); } if (!S) return BW.Screens.home(); }
    build(); paint(S); const my = ++tk;
    setTimeout(() => { if (my !== tk) return; if (!cfg.begun) opening(); else next(); }, 60);
    return el.root;
  }

  /* ---------- the table ---------- */
  function build() {
    const mons = (s) => h('div.mons.' + (s ? 'foe' : 'me'), { role: 'group', 'aria-label': s ? 'Enemy monsters' : 'Your monsters' }, [0, 1, 2, 3].map((i) => h('button.slot', { 'data-s': s, 'data-i': i, onclick: (e) => tapSlot(s, i, e) })));
    const sup = (s) => h('div.sup.' + (s ? 'foe' : 'me'), {}, s ? null : h('button.lifeb', { 'data-life': 0, onclick: () => tapFace(0) }, ic('life'), h('b', {})),
      h('span.en', {}, ['soft', 'firm', 'any'].map((k) => h('span.e.' + k, {}, ic(k), h('b', {})))),
      h('span.traps', {}, [0, 1, 2].map((i) => h('button.trapb', { onclick: () => tapTrap(s, i) }, ic('trap')))), h('button.stadb', { onclick: () => tapStad(s) }, ic('stad')),
      h('span.piles', {}, s ? h('span.p', { 'data-p': 'hand' }, ic('hand'), h('b', {})) : null, h('span.p', { 'data-p': 'deck' }, ic('deck'), h('b', {}))));
    el = {};
    el.who = h('button.who', { 'data-life': 1, onclick: () => tapFace(1) }, h('span.face', {}, h('img', { src: Card.small(cfg.foe.face), alt: '', style: Card.aim(cfg.foe.face, 1) })), h('span.nm', {}, foe()), h('span.lifeb', {}, ic('life'), h('b', {})));
    el.bar = h('div.bar', {}, el.who, h('button.btn.sq', { 'aria-label': 'Fight menu', id: 'menu', onclick: menu }, ic('menu')));
    el.log = h('button.last', { 'aria-label': 'What has happened', onclick: showLog }, h('span', { 'aria-live': 'polite' }));
    el.fuse = h('button.btn.fuse', { id: 'fuse', onclick: fuseSheet }, ic('fuse'), h('span', {}, 'Fuse'));
    el.end = h('button.btn.end', { id: 'end', onclick: () => { if (mine()) { clear(true); perform({ t: 'end' }); } } }, 'End turn');
    el.sup = [sup(0), sup(1)]; el.mons = [mons(0), mons(1)]; el.hand = h('div.hand', { role: 'group', 'aria-label': 'Your hand' }); el.panel = h('div.panel'); el.fx = h('div.fx', { 'aria-hidden': 'true' });
    el.root = h('main.bt', { onclick: (e) => { if (e.target === el.root || e.target === el.hand) clear(); } }, el.bar, el.sup[1], el.mons[1], h('div.mid', {}, el.log, el.fuse, el.end), el.mons[0], el.sup[0], el.hand, el.panel, el.fx);
  }
  const at = (s, i) => (i === FACE ? (s ? $('.lifeb', el.who) : $('.lifeb', el.sup[0])) : el.mons[s].children[i]);

  function paint(V, quiet) {
    if (!el) return; const L = !quiet && mine() ? BW.legal(S) : [], yours = V.cur === 0 && !V.over;
    for (let s = 0; s < 2; s++) {
      const P = V.p[s], lb = at(s, FACE); lb.lastChild.textContent = Math.max(0, P.life); lb.classList.toggle('low', P.life <= 8);
      const cx = $('.en', el.sup[s]); [['s', 0], ['f', 1], ['w', 2]].forEach(([k, i]) => { const x = cx.children[i], have = P.en[k]; x.hidden = !have; x.lastChild.textContent = V.cur === s ? `${P.av[k]}/${have}` : have; x.classList.toggle('dry', V.cur === s && !P.av[k]); x.setAttribute('aria-label', `${P.av[k]} of ${have} ${['soft', 'firm', 'any'][i]} energy left`); });
      if (!P.en.s && !P.en.f && !P.en.w) { cx.children[0].hidden = false; cx.children[0].lastChild.textContent = '0'; cx.children[0].classList.add('dry'); }
      $$('.trapb', el.sup[s]).forEach((b, i) => { const id = P.traps[i], seen = id && (s === 0 || V.hr.curtains); b.classList.toggle('on', !!id); b.classList.toggle('seen', !!seen); b.setAttribute('aria-label', id ? (seen ? BY[id].n : 'A face-down trap') : 'No trap'); });
      const st = $('.stadb', el.sup[s]); st.classList.toggle('on', !!P.stad); st.setAttribute('aria-label', P.stad ? BY[P.stad].n : 'No stadium');
      $$('.p', el.sup[s]).forEach((p) => { const k = p.dataset.p; p.lastChild.textContent = P[k].length; p.setAttribute('aria-label', `${P[k].length} ${k === 'hand' ? 'cards in hand' : 'cards in the deck'}`); });
      for (let i = 0; i < 4; i++) drawMon(el.mons[s].children[i], V, s, i, L);
    }
    el.who.setAttribute('aria-label', `${foe()}, ${V.p[1].life} life`); at(0, FACE).setAttribute('aria-label', `You, ${V.p[0].life} life`);
    drawHand(V, L); drawPanel(V, L);
    const f = L.filter((a) => a.t === 'fuse'); el.fuse.hidden = !f.length; el.fuse.disabled = !mine();
    const more = L.some((a) => a.t !== 'end'); el.end.disabled = !mine(); el.end.classList.toggle('go', mine() && !more); el.end.textContent = yours || V.over ? 'End turn' : 'Their turn';
    el.root.classList.toggle('mine', yours); el.root.classList.toggle('has-panel', !!(sel || (aim && aim.hard)));
    const codes = aim && mine() ? aim.codes : []; el.who.classList.toggle('target', codes.includes(FACE)); $$('.slot', el.root).forEach((b) => b.classList.toggle('target', codes.includes(+b.dataset.s ? +b.dataset.i : 10 + +b.dataset.i)));
    el.root.classList.toggle('aiming', !!codes.length); const tip = quiet ? '' : hint(V, L); el.log.firstChild.textContent = tip || log[log.length - 1] || ''; el.log.classList.toggle('tip', !!tip);
  }
  /* The first three fights say what to do next. After that the line only tells what happened. */
  function hint(V, L) {
    if (!mine() || Save.data.wins + Save.data.losses > 2) return ''; const P = V.p[0];
    if (sel || aim) return sel && sel.k === 'mon' && aim ? 'Tap a lit target to attack it.' : '';
    if (L.some((a) => a.t === 'eat') && P.en.s + P.en.f + P.en.w < 6) return P.en.s + P.en.f + P.en.w ? 'Tap a card you can spare and eat it.' : 'Tap a card and eat it. It feeds you one energy every turn.';
    if (L.some((a) => ['play', 'evolve', 'fuse'].includes(a.t))) return 'Now play something. Cards you can afford have a green edge.';
    if (L.some((a) => a.t === 'attack' || a.t === 'move')) return 'Send your monsters. The ready ones have a green edge.'; return 'Nothing left to do. End your turn.';
  }
  function drawMon(b, V, s, i, L) {
    const m = V.p[s].mons[i], pid = m && (m.side ? m.id + 'b' : m.id), key = m ? m.u + ':' + pid : '-';
    if (b.dataset.key !== key) {
      b.dataset.key = key; b.className = 'slot' + (m ? ' t-' + BY[m.id].t + ' r-' + BY[m.id].r : ' empty');
      b.replaceChildren(...(m ? [h('img', { src: Card.small(pid), alt: '', draggable: 'false', style: Card.aim(pid, 0.8) }), h('span.kwi'), h('span.mname', {}, BY[m.id].s), h('b.a'), h('b.v')] : [h('i.dent')]));
      if (m && BW.PAINT[pid].live) BW.Bounce.alive($('img', b), pid);
    }
    if (V.hr.ceiling && i === 3) b.classList.add('shut');
    if (!m) { b.setAttribute('aria-label', V.hr.ceiling && i === 3 ? 'No fourth place under a low ceiling' : `Empty place ${i + 1}`); return; }
    const c = BY[m.id], a = BW.atk(V, s, i), v = BW.hp(V, s, i), mx = BW.maxhp(V, s, i), A = $('.a', b), H = $('.v', b);
    A.textContent = a; A.className = 'a' + (a > c.a ? ' up' : a < c.a ? ' down' : ''); H.textContent = Math.max(0, v); H.className = 'v' + (m.d > 0 ? ' hurt' : mx > c.h ? ' up' : '');
    const ks = []; for (const k of ['wide', 'slink', 'sting', 'comfort', 'strut']) if (BW.kw(V, s, i, k) > 0) ks.push([k]); const pad = BW.kw(V, s, i, 'padded'); if (pad > 0) ks.push(['padded', pad]);
    const st = []; if (m.seat) st.push(['seat', 'Seated']); if (m.stung) st.push(['sting', 'Stung']);
    const sig = JSON.stringify([ks, st, m.item]); const box = $('.kwi', b);
    if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.replaceChildren(...st.map(([k]) => ic(k, 'bad')), ...ks.map(([k, n]) => h('span.ic.k-' + k, { svg: U.icon(k) }, n > 1 || k === 'padded' ? h('i', {}, n) : null)), ...(m.item ? [ic('item', 'worn')] : [])); }
    const can = s === 0 && L.some((x) => (x.t === 'attack' || x.t === 'move') && x.m === i), idle = V.cur === s && (m.used || m.seat || (m.fresh && !BW.kw(V, s, i, 'strut')));
    b.classList.toggle('can', can); b.classList.toggle('idle', !!idle); b.classList.toggle('seated', !!m.seat); b.classList.toggle('wide', BW.kw(V, s, i, 'wide') > 0); b.classList.toggle('sel', !!(sel && sel.k === 'mon' && sel.s === s && sel.i === i));
    b.setAttribute('aria-label', `${c.n}, attack ${a}, health ${v}` + [...ks.map(([k, n]) => KW[k].n + (k === 'padded' ? ' ' + n : '')), ...st.map((x) => x[1])].map((x) => ', ' + x).join('') + (can ? ', ready to act' : ''));
  }
  function drawHand(V, L) {
    const ids = V.p[0].hand, sig = ids.join(), n = ids.length;
    if (el.hand.dataset.sig !== sig) {
      const old = el.hand.dataset.sig === undefined ? null : el.hand.dataset.sig.split(',').filter(Boolean); const left = old ? old.slice() : null; el.hand.dataset.sig = sig;
      el.hand.style.setProperty('--n', n); el.hand.style.setProperty('--n1', Math.max(1, n - 1));
      el.hand.replaceChildren(...ids.map((id, i) => { const k = left ? left.indexOf(id) : 0; const isNew = left && k < 0; if (left && k >= 0) left.splice(k, 1); const c = Card.mini(id, { eager: true, ratio: 0.86, cls: isNew && !calm() ? 'in' : '', at: { 'data-h': i, onclick: (e) => { e.stopPropagation(); tapHand(i, e); } } }); c.style.setProperty('--i', (i - (n - 1) / 2).toFixed(1)); return c; }));
      if (!n) el.hand.append(h('p.dim', {}, 'Your hand is empty.'));
    }
    Array.from(el.hand.querySelectorAll('.mini')).forEach((c, i) => { const id = ids[i]; const play = L.some((a) => (a.h !== undefined && a.t !== 'eat' && ids[a.h] === id) || (a.t === 'fuse' && a.id === id)); c.classList.toggle('can', play); c.classList.toggle('sel', !!(sel && sel.k === 'hand' && sel.h === i)); });
  }

  /* ---------- the panel for whatever is selected ---------- */
  function whyNot(V, id) {
    const c = BY[id], P = V.p[0], A = P.av; if (V.cur !== 0) return 'Wait for your turn.';
    const one = c.k === 'mon' && !c.any, have = one ? A[BW.famKey(id)] + A.w : A.s + A.f + A.w, cost = BW.costOf(V, id);
    if (c.fuse) { const f = c.fuse.map((x) => ({ x, on: P.mons.some((m) => m && BW.isA(m.id, x)), in: P.hand.some((z) => z && BW.isA(z, x)) })); const miss = f.filter((x) => !x.on && !x.in); if (miss.length) return `Needs ${miss.map((x) => BY[x.x].n).join(' and ')}.`; if (!f.some((x) => x.on)) return `One of ${f.map((x) => BY[x.x].s).join(' and ')} has to be in play.`; }
    if (have < cost) return `Costs ${cost}${one ? ' ' + famName(id) : ''} energy. You have ${have}.`;
    if (c.from) return P.mons.some((m) => m && BW.isA(m.id, c.from)) ? `${BY[c.from].n} has only just arrived. Next turn.` : `Goes on top of ${BY[c.from].n}, once that has been in play for a turn.`;
    if (c.k === 'mon') return 'Every place is taken.'; if (c.k === 'trap') return 'Three traps is the limit.'; if (c.k === 'item') return 'There is nobody to wear it.'; if (c.k === 'stad') return 'It is already up.';
    return 'There is nothing to aim it at.';
  }
  const btn = (t, fn, cls, dis) => h('button.btn' + (cls ? '.' + cls : ''), { onclick: (e) => { e.stopPropagation(); fn(); }, disabled: !!dis }, t);
  function drawPanel(V, L) {
    const p = el.panel; const sig = JSON.stringify([sel, aim && [aim.label, aim.hard], V.turn, V.cur, busy, wide.matches, sel && sel.k === 'mon' && V.p[sel.s].mons[sel.i], sel && sel.k === 'hand' && V.p[0].hand[sel.h], V.p[0].av, V.p[0].ate, V.p[0].mons.map((m) => m && m.id)]);
    if (p.dataset.sig === sig) return; p.dataset.sig = sig;
    if (!sel && !(aim && aim.hard)) { p.replaceChildren(...(wide.matches ? idle(V) : [])); return; }
    let id = null, acts = [], notes = [], live = null;
    if (sel && sel.k === 'hand') {
      id = V.p[0].hand[sel.h]; if (!id) { sel = null; p.replaceChildren(); return; } const c = BY[id], here = L.filter((a) => a.h !== undefined && V.p[0].hand[a.h] === id).map((a) => ({ ...a, h: sel.h }));
      const eat = here.find((a) => a.t === 'eat'), play = here.filter((a) => a.t === 'play'), evo = here.filter((a) => a.t === 'evolve'), fu = L.filter((a) => a.t === 'fuse' && a.id === id);
      if (play.length) acts.push(btn({ mon: 'Play', spell: 'Cast', trap: 'Set', item: 'Put it on', stad: 'Raise' }[c.k], () => pick(play), 'go'));
      if (evo.length) acts.push(btn('Evolve', () => pick(evo), 'go')); if (fu.length) acts.push(btn('Fuse', () => pick(fu), 'go'));
      if (!play.length && !evo.length && !fu.length) notes.push(whyNot(V, id));
      if (eat) acts.push(btn(c.any ? 'Eat for 1 of any kind' : `Eat for 1 ${famName(id)}`, () => perform(eat), acts.length ? '' : 'go')); else if (mine()) notes.push(V.p[0].ate ? 'You have eaten this turn.' : 'You are full: twelve energy is the most.');
    } else if (sel && sel.k === 'mon') {
      const m = V.p[sel.s].mons[sel.i]; if (!m) { sel = null; p.replaceChildren(); return; } id = m.id; const c = BY[id]; live = { a: BW.atk(V, sel.s, sel.i), v: BW.hp(V, sel.s, sel.i), mx: BW.maxhp(V, sel.s, sel.i) };
      const atk = L.filter((a) => a.t === 'attack' && a.m === sel.i && sel.s === 0), mv = L.filter((a) => a.t === 'move' && a.m === sel.i && sel.s === 0);
      if (atk.length) acts.push(btn('Attack', () => pick(atk), 'go')); if (mv.length) acts.push(btn(`${c.mv.n} (${c.mv.c})`, () => pick(mv)));
      if (m.item) notes.push(`Wears ${BY[m.item].n}: ${BW.rulesLine(m.item).replace('The wearer has ', '')}`); if (m.seat) notes.push('Seated. Misses its next turn.'); if (m.stung) notes.push('Stung. Loses 1 attack and 1 health each turn.');
      if (sel.s === 0 && V.cur === 0 && !atk.length && !mv.length) notes.push(m.used ? 'Has acted this turn.' : m.seat ? '' : m.fresh ? 'Just arrived. Acts next turn.' : 'Nothing it can do right now.'); else if (atk.length && !mv.length && c.mv) notes.push(`${c.mv.n} costs ${c.mv.c}, or has nothing to aim at.`);
    } else if (sel && sel.k === 'card') { id = sel.id; notes.push(sel.note); }
    if (aim && aim.hard) { acts = [btn('Never mind', () => { aim = null; softAim(); paint(S); }, 'plain')]; notes = [aim.label]; id = aim.id || id; }
    notes = notes.filter(Boolean); const c = BY[id], look = () => Card.show(id, { top: true, hideOwn: true });
    const stats = c.k === 'mon' ? h('span.ps', {}, ic('attack'), h('b', {}, live ? live.a : c.a), ic('life'), h('b', {}, live ? `${live.v}` + (live.v < live.mx ? ` of ${live.mx}` : '') : c.h)) : null;
    if (wide.matches) { const big = Card.big(id); p.replaceChildren(h('div.pbig', {}, big), h('div.pacts', {}, acts), h('div.pnote', {}, live ? h('p', {}, 'Now ', stats) : null, notes.map((n) => h('p' + (aim && aim.hard ? '.ask' : ''), {}, n))), btn('Close', () => clear(), 'plain')); return; }
    const im = h('img', { src: Card.art(id), alt: '', style: Card.aim(id, 0.8) });
    p.replaceChildren(h('button.ppic', { 'aria-label': `See ${c.n} in full`, onclick: look }, im, ic('eye')), h('div.ptext', { tabindex: '0' }, h('h3', {}, h('b.cost', {}, c.c), h('span' + (c.n.length > 20 ? '.long' : ''), {}, c.n), ic(c.t, 'tc-' + c.t)), stats, notes.length ? h('p.note' + (aim && aim.hard ? '.ask' : ''), {}, notes.join(' ')) : null, Card.rules(id)),
      h('button.btn.sq.px', { 'aria-label': 'Close', onclick: () => clear() }, ic('close')), h('div.pacts', {}, acts));
  }
  const idle = (V) => [h('div.pidle', {}, h('h3', {}, V.cur === 0 ? 'Your turn' : `${foe()} is thinking`), h('p', {}, V.cur === 0 ? 'Pick a card or a monster to see what it can do.' : ''), h('div.loglist', {}, log.slice(-9).reverse().map((t) => h('p', {}, t))))];

  /* ---------- taps ---------- */
  function clear(quiet) { sel = aim = null; if (!quiet) paint(S); }
  function softAim() { // a ready monster can be sent straight at a target
    aim = null; if (!sel || sel.k !== 'mon' || sel.s !== 0 || !mine()) return; const acts = BW.legal(S).filter((a) => a.t === 'attack' && a.m === sel.i);
    if (acts.length) aim = { acts, key: (a) => a.tg, codes: acts.map((a) => a.tg), label: '', hard: false };
  }
  function select(x) { sel = x; softAim(); paint(S); }
  function ask(acts, key, label, id) { aim = { acts, key, codes: uniq(acts.map(key)), label, hard: true, id }; paint(S); }
  function choose(code) { const left = aim.acts.filter((a) => aim.key(a) === code); aim = null; pick(left); }
  function pick(acts) {
    if (!acts.length || !mine()) return; const ms = uniq(acts.filter((a) => a.t === 'evolve').map((a) => a.m)), a0 = acts[0];
    const id = a0.t === 'fuse' ? a0.id : a0.h !== undefined ? S.p[0].hand[a0.h] : null;
    if (ms.length > 1) { ask(acts, (a) => 10 + a.m, 'Which one grows up?', id); return; }
    const combos = uniq(acts.filter((a) => a.t === 'fuse').map((a) => String([a.a, a.b]))); if (combos.length > 1) { fuseSheet(null, acts); return; }
    const tg = uniq(acts.map((a) => (a.tg === undefined ? -1 : a.tg))); if (tg.length > 1) { ask(acts, (a) => a.tg, tg[0] >= 10 ? 'Tap one of your monsters.' : 'Tap a target.', id); return; }
    perform(a0);
  }
  function wobble(b, e, quiet) { const im = $('img', b), id = b.dataset.key && b.dataset.key.split(':')[1]; if (im && id) BW.Bounce.tap(im, id, e && e.clientX ? { x: e.clientX, y: e.clientY } : null, { quiet, force: quiet ? 0.8 : 1 }); }
  function tapSlot(s, i, e) {
    e.stopPropagation(); const code = s ? i : 10 + i, m = S.p[s].mons[i], b = el.mons[s].children[i];
    if (busy || S.over) { if (m) wobble(b, e); return; }
    if (aim && aim.codes.includes(code)) { choose(code); return; }
    if (aim && aim.hard) { toast('Tap one of the lit ones, or press Never mind.'); return; }
    if (aim && s === 1 && m) { toast('A Wide Load is in the way.'); wobble(b, e); return; }
    if (!m) { clear(); return; } wobble(b, e);
    if (sel && sel.k === 'mon' && sel.s === s && sel.i === i) clear(); else select({ k: 'mon', s, i });
  }
  function tapFace(s) {
    if (busy || S.over) return; if (aim && s === 1 && aim.codes.includes(FACE)) { choose(FACE); return; }
    if (aim && s === 1) { toast(aim.hard ? 'Tap one of the lit ones, or press Never mind.' : 'A Wide Load is in the way.'); return; }
    if (s === 1) wobblePortrait();
  }
  function wobblePortrait() { const im = $('.face img', el.who); BW.Bounce.tap(im, cfg.foe.face, null); }
  function tapHand(i, e) { if (aim && aim.hard) { aim = null; } if (sel && sel.k === 'hand' && sel.h === i) { clear(); return; } BW.sound('tap'); select({ k: 'hand', h: i }); }
  function tapTrap(s, i) { const id = S.p[s].traps[i]; if (!id) { toast(s ? 'No trap there.' : 'Traps you set wait here.'); return; } if (s === 1 && !S.hr.curtains) { toast('A trap, face down. It goes off by itself.'); return; } select({ k: 'card', id, note: s ? 'Their trap.' : 'Your trap. It goes off by itself.' }); }
  function tapStad(s) { const id = S.p[s].stad; if (!id) { toast(s ? 'They have no stadium.' : 'Your stadium stands here.'); return; } select({ k: 'card', id, note: s ? 'Their stadium.' : 'Your stadium.' }); }
  function key(e) {
    if (!el || !S || U.sheets.length) return; if (/INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '')) return;
    if (e.key === 'Escape' && (sel || aim)) clear(); else if ((e.key === 'e' || e.key === 'E') && mine() && !e.ctrlKey && !e.metaKey) el.end.click();
  }
  addEventListener('keydown', key); (wide.addEventListener ? wide.addEventListener.bind(wide, 'change') : wide.addListener.bind(wide))(() => { if (el && S) { el.panel.dataset.sig = ''; paint(S); } });

  function fuseSheet(e, only) {
    if (!mine()) return; const all = only || BW.legal(S).filter((a) => a.t === 'fuse'), seen = {}, list = [];
    for (const a of all) { const k = a.id + a.a + a.b; if (!seen[k]) { seen[k] = 1; list.push(a); } }
    const from = (x) => { const id = x[0] === 'm' ? S.p[0].mons[x[1]].id : S.p[0].hand[x[1]]; return h('span.part', {}, h('img', { src: Card.small(id), alt: '', style: Card.aim(id, 1) }), h('small', {}, BY[id].s, h('i', {}, x[0] === 'm' ? 'in play' : 'in hand'))); };
    const close = sheet(h('div.fusions', {}, h('h2', {}, 'Fuse'), list.map((a) => h('div.fz', {}, h('button.fzc', { 'aria-label': `See ${BY[a.id].n}`, onclick: () => Card.show(a.id, { top: true, hideOwn: true }) }, Card.mini(a.id, { tag: 'span', eager: true, ratio: 0.8 })), h('div', {}, h('b', {}, BY[a.id].n), h('p.parts', {}, from(a.a), h('span', {}, '+'), from(a.b)), h('button.btn.go', { onclick: () => { close(true); sel = null; pick(all.filter((x) => x.id === a.id && String(x.a) === String(a.a) && String(x.b) === String(a.b))); } }, `Fuse for ${BW.costOf(S, a.id)}`)))), h('button.btn.plain', { onclick: () => close() }, 'Not now')), { label: 'Fuse', cls: 'wide' });
  }

  /* ---------- doing things ---------- */
  function perform(a) {
    if (S.over || (S.cur === 0 && !BW.isLegal(S, a))) { clear(); return Promise.resolve(); }
    busy = true; sel = aim = null; return run((rec) => BW.act(S, a, rec));
  }
  async function run(fn) {
    const my = tk, frames = [], rec = { push: (e) => { frames.push([e, BW.clone(S)]); } }; busy = true;
    fn(rec); const before = log.length; for (const [e, V] of frames) { const t = tell(e, V); if (t) log.push(t); } keep(); log.length = before; // saved whole, then shown line by line
    paint(frames.length ? frames[0][1] : S, true);
    for (let i = 0; i < frames.length; i++) {
      const [e, V] = frames[i], t = tell(e, V); if (t) log.push(t);
      try { await show(e, V, frames[i + 1] && frames[i + 1][0]); } catch (err) { console.error(err); }
      if (my !== tk) return; paint(V, true);
    }
    busy = false; paint(S); next();
  }
  async function next() {
    if (!S || !el) return; const my = tk;
    if (S.over) { if (!ended) { ended = true; busy = true; await wait(500); if (my === tk) finish(); } return; }
    if (S.cur === 0) { paint(S); return; }
    busy = true; paint(S, true); await wait(380); if (my !== tk) return;
    let a = null; try { a = BW.choose(S, cfg.level, mem[1], Math.random); } catch (err) { console.error(err); } if (!a || !BW.isLegal(S, a)) { mem[1] = {}; a = { t: 'end' }; }
    perform(a);
  }

  /* ---------- telling it ---------- */
  const nameAt = (V, s, i) => (i === FACE ? (s ? foe() : 'you') : V.p[s].mons[i] ? BY[V.p[s].mons[i].id].n : 'it');
  function tell(e, V) {
    const n = e.id && BY[e.id] ? BY[e.id].n : '';
    switch (e.t) {
      case 'turn': return `Round ${Math.ceil(e.n / 2)}. ${e.s === 0 ? 'Your turn.' : foe() + ' to play.'}`;
      case 'eat': return `${does(e.s, 'eat', 'eats')} ${n}.`; case 'summon': return `${does(e.s, 'play', 'plays')} ${n}.`; case 'spell': return `${does(e.s, 'cast', 'casts')} ${n}.`;
      case 'set': return e.s === 0 || V.hr.curtains ? `${does(e.s, 'set', 'sets')} ${n}.` : `${foe()} sets a trap.`; case 'stad': return `${does(e.s, 'raise', 'raises')} ${n}.`; case 'item': return `${nameAt(V, e.s, e.i)} puts on ${n}.`;
      case 'flip': return `${n} ${e.side ? 'turns around' : 'turns back'}.`;
      case 'evolve': { const m = V.p[e.s].mons[e.i]; return `${m && m.stack[0] ? BY[m.stack[0]].n : 'It'} becomes ${n}.`; } case 'fuse': return `${e.parts.slice(0, 2).map((x) => BY[x].n).join(' and ')} become ${n}.`;
      case 'attack': return `${nameAt(V, e.s, e.i)} attacks ${nameAt(V, 1 - e.s, e.tg)}.`; case 'move': return `${n}: ${e.n}.`; case 'trap': return `${e.s === 0 ? 'Your trap' : 'A trap'}: ${n}.`; case 'countered': return 'It is cancelled.';
      case 'die': return `${n} falls.`; case 'bounce': return `${n} goes back to the hand.`; case 'dmg': return e.i === FACE ? `${does(e.s, 'take', 'takes')} ${e.n}.` : ''; case 'heal': return e.i === FACE ? `${does(e.s, 'heal', 'heals')} ${e.n}.` : '';
      case 'seat': return `${nameAt(V, e.s, e.i)} is Seated.`; case 'stung': return `${nameAt(V, e.s, e.i)} is Stung.`; case 'empty': return `${e.s === 0 ? 'Your' : foe() + '\u2019s'} deck is empty. That costs ${e.n}.`; case 'full': return e.s === 0 ? 'Your hand is full.' : '';
      case 'fetch': return e.s === 0 ? `You find ${n}.` : `${foe()} finds a card.`; case 'raise': return `${n} is back in ${e.s === 0 ? 'your' : 'their'} hand.`; case 'over': return e.w === 0 ? 'You win.' : `${foe()} wins.`;
    }
    return '';
  }
  function pop(s, i, text, cls) {
    const t = at(s, i); if (!t || !el) return; const r = t.getBoundingClientRect(), o = el.root.getBoundingClientRect(), n = h('span.pop' + (cls ? '.' + cls : ''), { style: `left:${r.left - o.left + r.width / 2}px;top:${r.top - o.top + r.height * (i === FACE ? 0.5 : 0.42)}px` }, text); el.fx.append(n); setTimeout(() => n.remove(), 1000);
  }
  function kick(node, cls, ms) { if (!node || calm()) return; node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); setTimeout(() => node.classList.remove(cls), ms || 420); }
  async function reveal(id, note, ms, cls) {
    const box = h('div.reveal' + (cls ? '.' + cls : ''), {}, h('p', {}, note), Card.big(id, { still: true })); el.fx.append(box); await wait(ms); box.classList.add('gone'); setTimeout(() => box.remove(), 260);
  }
  /* The one of a kind: her words on screen, her voice if sound is on. */
  let saidAt = 0;
  function speak(id, what, near) {
    const L = VOICE[id][what], n = Math.floor(Math.random() * L.length); if (Date.now() - saidAt < 1500) return; saidAt = Date.now(); BW.say(what + (n + 1));
    const o = el.root.getBoundingClientRect(), r = near ? near.getBoundingClientRect() : null, b = h('p.says', {}, L[n]); el.fx.append(b);
    if (r) { const x = U.clamp(r.left - o.left + r.width / 2, b.offsetWidth / 2 + 8, o.width - b.offsetWidth / 2 - 8); b.style.left = x + 'px'; b.style.top = Math.max(8, r.top - o.top - 6) + 'px'; } else b.classList.add('low'); setTimeout(() => b.classList.add('gone'), 2600); setTimeout(() => b.remove(), 2900);
  }
  async function entrance(id) {
    let c = Card.big(id, { still: true }); const box = h('div.reveal.grand.one', {}, c); el.fx.append(box); BW.sound('fuse'); saidAt = 0; await wait(260); speak(id, 'play', null); await wait(1250);
    await Card.turnOver(c, () => { const n = Card.big(id, { still: true, side: 1 }); c.replaceWith(n); c = n; return n; }); await wait(1500); box.classList.add('gone'); setTimeout(() => box.remove(), 260);
  }
  const burst = { dmg: 1, heal: 1, block: 1, buff: 1, kw: 1, weak: 1, seat: 1, stung: 1, ache: 1, ready: 1 };
  const signed = (n) => (n < 0 ? '\u2212' + -n : '+' + n);
  /* What each event looks like. V is the board just after it happened. */
  async function show(e, V, then) {
    const slot = e.i !== undefined && e.i >= 0 && e.i < 4 ? at(e.s, e.i) : null, gap = then && burst[then.t] ? 110 : 330;
    switch (e.t) {
      case 'turn': { paint(V, true); if (V.over) return; const b = h('div.banner' + (e.s ? '.foe' : ''), {}, e.s === 0 ? 'Your turn' : `${foe()}\u2019s turn`); el.fx.append(b); if (e.s === 0) BW.sound('turn'); await wait(620); b.classList.add('gone'); setTimeout(() => b.remove(), 250); return; }
      case 'draw': paint(V, true); BW.sound('draw'); await wait(e.s === 0 ? 170 : 60); return;
      case 'empty': pop(e.s, FACE, '\u2212' + e.n, 'hurt'); BW.sound('hit'); paint(V, true); await wait(500); return;
      case 'eat': BW.sound('eat'); paint(V, true); kick($('.en', el.sup[e.s]), 'gain'); await wait(e.s === 0 ? 160 : 420); return;
      case 'summon': if (BY[e.id].one) await entrance(e.id); paint(V, true); BW.sound('play'); kick(at(e.s, e.i), 'arrive'); setTimeout(() => { if (el) wobble(at(e.s, e.i), null, true); }, 160 * U.pace()); await wait(e.s === 0 ? 360 : 640); return;
      case 'flip': { if (!calm()) { slot.classList.add('tout'); await wait(160); slot.classList.remove('tout'); } paint(V, true); BW.sound('flip', 0); kick(slot, 'tin', 260); setTimeout(() => { if (el) wobble(at(e.s, e.i), null, true); }, 200 * U.pace()); await wait(420); return; }
      case 'evolve': paint(V, true); BW.sound('evolve'); kick(at(e.s, e.i), 'grow', 700); setTimeout(() => { if (el) wobble(at(e.s, e.i), null, true); }, 260 * U.pace()); await wait(e.s === 0 ? 560 : 760); return;
      case 'fuse': BW.sound('fuse'); await reveal(e.id, e.s === 0 ? 'You fuse' : `${foe()} fuses`, 1050, 'grand'); paint(V, true); kick(at(e.s, e.i), 'grow', 700); await wait(260); return;
      case 'spell': BW.sound('spell'); await reveal(e.id, e.s === 0 ? 'You cast' : `${foe()} casts`, e.s === 0 ? 560 : 1150); return;
      case 'trap': BW.sound('trap'); paint(V, true); await reveal(e.id, e.s === 0 ? 'Your trap' : 'It is a trap', 1200, 'snap'); return;
      case 'countered': pop(1 - e.s, FACE, 'Cancelled', 'word'); await wait(420); return;
      case 'set': paint(V, true); BW.sound('play'); kick($$('.trapb', el.sup[e.s])[e.i], 'arrive'); await wait(330); return;
      case 'stad': BW.sound('play'); if (e.s) await reveal(e.id, `${foe()} raises`, 900); paint(V, true); kick($('.stadb', el.sup[e.s]), 'arrive'); await wait(260); return;
      case 'item': paint(V, true); BW.sound('block'); pop(e.s, e.i, BY[e.id].s, 'word'); kick(slot, 'arrive'); await wait(420); return;
      case 'attack': {
        const a = at(e.s, e.i), b = at(1 - e.s, e.tg); a.classList.add('fore'); const A = V.p[e.s].mons[e.i], D = e.tg === FACE ? null : V.p[1 - e.s].mons[e.tg]; if (A && VOICE[A.id]) speak(A.id, 'hit', a); else if (D && VOICE[D.id]) speak(D.id, 'guard', b); setTimeout(() => a.classList.remove('fore'), 520 * U.pace());
        if (!calm() && a.animate) { const x = a.getBoundingClientRect(), y = (e.tg === FACE && e.s === 0 ? el.who : b).getBoundingClientRect(), dx = (y.left + y.width / 2 - x.left - x.width / 2) * 0.62, dy = (y.top + y.height / 2 - x.top - x.height / 2) * 0.62; a.animate([{ transform: 'none' }, { transform: `translate(${-dx * 0.08}px,${-dy * 0.1}px)`, offset: 0.25 }, { transform: `translate(${dx}px,${dy}px) scale(1.05)`, offset: 0.55 }, { transform: 'none' }], { duration: 480 * U.pace(), easing: 'cubic-bezier(.5,0,.4,1)' }); }
        await wait(260); return; }
      case 'move': pop(e.s, e.i, e.n, 'word'); BW.sound('spell'); kick(slot, 'grow', 500); await wait(e.s === 0 ? 420 : 760); return;
      case 'dmg': pop(e.s, e.i, '\u2212' + e.n, 'hurt'); BW.sound('hit'); if (e.i === FACE) { kick(e.s ? el.who : el.sup[0], 'shake'); } else { kick(slot, 'shake'); wobble(slot, null, true); } paint(V, true); await wait(gap); return;
      case 'block': pop(e.s, e.i, 'No dent', 'word'); BW.sound('block'); await wait(gap); return;
      case 'heal': pop(e.s, e.i, '+' + e.n, 'good'); BW.sound('heal'); paint(V, true); await wait(gap); return;
      case 'buff': pop(e.s, e.i, `${signed(e.a)}/${signed(e.h)}`, e.a + e.h < 0 ? 'hurt' : 'good'); paint(V, true); await wait(gap); return;
      case 'kw': pop(e.s, e.i, KW[e.k].n + (e.k === 'padded' ? ' ' + e.n : ''), 'word'); paint(V, true); await wait(gap); return;
      case 'weak': pop(e.s, e.i, `\u2212${e.n} attack`, 'hurt'); paint(V, true); await wait(gap); return;
      case 'seat': pop(e.s, e.i, 'Seated', 'word'); paint(V, true); await wait(gap); return;
      case 'stung': pop(e.s, e.i, 'Stung', 'hurt'); paint(V, true); await wait(gap); return;
      case 'ache': pop(e.s, e.i, '\u22121/\u22121', 'hurt'); paint(V, true); await wait(gap); return;
      case 'ready': pop(e.s, e.i, 'Again', 'good'); paint(V, true); await wait(gap); return;
      case 'die': { BW.sound('die'); const b = at(e.s, e.i); if (b.dataset.key.split(':')[0] === String(e.u)) { b.classList.add('dying'); await wait(calm() ? 120 : 340); b.classList.remove('dying'); } paint(V, true); return; }
      case 'bounce': { BW.sound('draw'); const b = at(e.s, e.i); b.classList.add('leaving'); await wait(calm() ? 120 : 320); b.classList.remove('leaving'); paint(V, true); return; }
      case 'fetch': case 'raise': paint(V, true); BW.sound('draw'); await wait(300); return;
    }
  }

  /* ---------- sheets around the fight ---------- */
  function opening() {
    const P = S.p[0], out = new Set(), first = S.first === 0; let close;
    const go = h('button.btn.go.wide', { id: 'keep', onclick: () => { close(true); BW.swapHand(S, 0, [...out]); BW.swapHand(S, 1, BW.mulligan(S, 1, cfg.level)); cfg.begun = true; run((rec) => BW.begin(S, rec)); } }, 'Keep these');
    const cells = P.hand.map((id, i) => Card.mini(id, { eager: true, ratio: 0.86, at: { 'aria-pressed': 'false', onclick: () => { out.has(i) ? out.delete(i) : out.add(i); cells[i].classList.toggle('out', out.has(i)); cells[i].setAttribute('aria-pressed', String(out.has(i))); go.textContent = out.size ? `Send back ${out.size}` : 'Keep these'; } } }));
    close = sheet(h('div.openhand', {}, h('h2', {}, first ? 'You go first' : `${foe()} goes first`), h('p', {}, `Tap any cards you would rather swap. Once only. ${first ? 'Going first means five cards, not seven.' : ''}`), cfg.rules.length ? h('ul.houses', {}, cfg.rules.map((r) => h('li', {}, h('b', {}, HOUSE[r].n + '. '), HOUSE[r].d))) : null, h('div.cells', {}, cells), go), { label: 'Your opening hand', hold: true, cls: 'wide' });
  }
  function showLog() { sheet(h('div.loglist', {}, h('h2', {}, 'So far'), log.slice().reverse().map((t) => h('p' + (/^Round/.test(t) ? '.rd' : ''), {}, t))), { label: 'What has happened' }); }
  function menu() {
    const s = Save.data.set, tog = (k, t) => h('label.tog', {}, h('input', { type: 'checkbox', checked: !!s[k], onchange: (e) => { s[k] = e.target.checked; Save.touch(); U.showCalm(); } }), h('span', {}, t));
    const close = sheet(h('div.ask.fmenu', {}, h('h2', {}, foe()), h('p.dim', {}, `${STYLES[cfg.style].n}. Plays ${LEVELS[cfg.level].n.toLowerCase()}. You are using ${cfg.deck}.`), cfg.rules.length ? h('ul.houses', {}, cfg.rules.map((r) => h('li', {}, h('b', {}, HOUSE[r].n + '. '), HOUSE[r].d))) : null, tog('sound', 'Sound'), tog('quick', 'Quick fights'), tog('calm', 'Less motion'),
      h('button.btn', { onclick: () => { sheet(BW.Screens.rules(), { label: 'How to play', cls: 'wide', top: true }); } }, 'How to play'), h('button.btn', { id: 'leave', onclick: () => leave('home') }, 'Leave it for now'), U.sure('Give up', 'Press again to give up', () => { close(true); tk++; S.over = { w: 1 }; keep(); busy = true; ended = true; finish(); }), h('button.btn.go', { onclick: () => close() }, 'Back to the fight')), { label: 'Fight menu' });
  }
  const LOST = ['You have been unseated.', 'You sat down first.', 'The chair was pulled out.', 'You leave facing the wrong way.', 'A dignified exit, seen from every side.'];
  const WON = ['They need a moment to sit down.', 'Nobody saw them leave. Everybody watched.', 'The table is yours. So is the good chair.', 'They bow. It takes a while.', 'A clean win. The upholstery is untouched.'];
  function finish() {
    const won = S.over.w === 0, d = Save.data, b = cfg.mode === 'camp' ? CAMPAIGN.find((x) => x.id === cfg.id) : null, first = won && b && !d.done[b.id]; let pay = {};
    if (won) { d.wins++; pay = b ? (first ? b.win : { booty: 30 }) : { booty: BW.Screens.versusPay(cfg.level) }; if (first) d.done[b.id] = Date.now(); } else { d.losses++; pay = { booty: 10 }; }
    d.coins += pay.booty || 0; d.packs += pay.packs || 0; if (pay.card) Save.give(pay.card); Save.setBattle(null); Save.touch(); BW.sound(won ? 'win' : 'lose');
    const nx = CAMPAIGN.find((x) => !d.done[x.id]), again = () => { const c = cfg; tk++; el = null; S = null; U.closeAll(); start({ mode: c.mode, id: c.id, level: c.level, style: c.style, tier: c.tier, rules: c.rules, life: c.life, foe: c.foe }); BW.redraw(); };
    const pickLine = (a) => a[Math.floor(Math.random() * a.length)];
    sheet(h('div.brief.end', {}, BW.Screens.picture(won && b && b.boss ? b.face : cfg.foe.face, 1.6), h('div.brief-in', {}, h('h2', {}, won ? 'You win' : 'You lose'), h('p.story', {}, first ? b.after : won ? pickLine(WON) : pickLine(LOST)), h('h3', {}, won ? 'You earn' : 'For your trouble'), BW.Screens.prize(pay),
      first && !nx ? h('p.big', {}, 'That was the last battle. The Great Seat is yours.') : null,
      h('div.btns', {}, won ? [b && nx ? h('button.btn.go', { id: 'onward', onclick: () => { leave('campaign'); BW.Screens.brief(nx); } }, 'Next battle') : h('button.btn.go', { onclick: again }, 'Play again'), d.packs ? h('button.btn', { onclick: () => leave('packs') }, 'Open packs') : null] : [h('button.btn.go', { id: 'retry', onclick: again }, 'Try again'), h('button.btn', { onclick: () => leave('decks') }, 'Change your deck')], h('button.btn.plain', { id: 'tohome', onclick: () => leave('home') }, 'Home')))), { cls: 'wide', label: won ? 'You win' : 'You lose', hold: true });
  }
  BW.Battle = { start, resume, screen, leave, get S() { return S; }, get busy() { return busy; }, get cfg() { return cfg; }, perform, _set(x) { S = x; paint(S); } };
})();
