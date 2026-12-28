/* Booty Wars: the mark-up page. One card at a time, Strixa first: tap to see it move, draw on it, drop numbered notes, keep it or change it.
   Every card's marks are one small document: { say, at, by, a: side, b: side }   side: { tags: [], note, title, foot, pins: [{ x, y, t }], draws: [{ l: ['x y x y'], t: why }] }
   All positions are on the card itself: x and pins 0 to 1 across, y 0 to 1 down; lines run 0 to 1000 across and 0 to 1400 down.
   Side b is only used by the two-sided card. Marks are kept in this browser at once, and in the artifact's own database, where Claude reads them. */
(function () {
  const BW = window.BW, { h, ic, clamp, toast, calm } = BW.UI, { BY, TYPES, RARITY, CARDS } = BW, KEY = 'booty-review:';
  Object.assign(BW.UI.ICONS, {
    pencil: '<path d="M15.800 2.800 21.200 8.200 9 20.400l-6.400 1 1-6.400Z"/><path d="m13.400 5.200 5.400 5.400" stroke="var(--cut,#1b0a0d)" stroke-width="1.600"/>',
    pin: '<path d="M3 3.600h18v12.800h-8.600L7.400 21.400v-5H3Z"/><path d="M7 8h10M7 12h6.600" stroke="var(--cut,#1b0a0d)" stroke-width="1.800" stroke-linecap="round"/>',
    undo: '<path d="M9.600 4 4 9.400l5.600 5.400M4.600 9.400H14a5.600 5.600 0 0 1 0 11.200H9" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>',
    zoom: '<path d="M10.400 3.400a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5.200 12.200 5 5" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M10.400 7.400v6M7.400 10.400h6" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    wipe: '<path d="m8.600 5 9.600 9.600-5.800 5.800H8.200l-5-5Z"/><path d="M13 20.400h8" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>',
    wobble: '<path d="M12 5.400C9.400 3.400 3.400 4.800 3.400 11.400c0 5 4 8.200 8.600 8.200s8.600-3.200 8.600-8.200c0-6.600-6-8-8.600-6Z"/><path d="M12 6v12.600" stroke="var(--cut,#1b0a0d)" stroke-width="1.800" stroke-linecap="round"/>',
    turn: '<path d="M4 8.400C6 5 9 3.600 12 3.600c4.600 0 8.400 3.600 8.400 8.200M20 15.600c-2 3.400-5 4.800-8 4.800-4.600 0-8.400-3.600-8.400-8.200" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M3.200 3.200v6h6ZM20.800 20.800v-6h-6Z"/>',
  });

  /* ---------- the marks ---------- */
  const read = (k) => { try { return JSON.parse(localStorage.getItem(KEY + k) || 'null'); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  let me = read('device'); if (!me) { me = Math.random().toString(36).slice(2, 10); put('device', me); }
  const copy = (x) => JSON.parse(JSON.stringify(x)), txt = (x, n) => String(x === undefined || x === null ? '' : x).slice(0, n), num = (x) => (typeof x === 'number' && isFinite(x) ? x : 0);
  /* Two of the quick asks open a field of their own, with the card's present wording above it. The old single "Change the words" turns into both. */
  const WORDS = { 'Change the title': ['title', 'Title', (c) => c.n], 'Change the footer sentence': ['foot', 'Footer sentence', (c) => c.ft] }, split = (t) => (t === 'Change the ' + 'words' ? Object.keys(WORDS) : [t]);
  const side0 = () => ({ tags: [], note: '', title: '', foot: '', pins: [], draws: [] });
  const isLine = (l) => typeof l === 'string' && /^[\d\s-]+$/.test(l), mendDraws = (s) => (Array.isArray(s.draws) ? s.draws.map((d) => ({ l: (d && Array.isArray(d.l) ? d.l : []).filter(isLine), t: txt(d && d.t, 2000) })).filter((d) => d.l.length) : (Array.isArray(s.ink) ? s.ink : []).filter(isLine).map((l) => ({ l: [l], t: '' }))); // older marks: every line becomes a drawing of its own
  const mendSide = (s) => { s = s || {}; return { tags: [...new Set((Array.isArray(s.tags) ? s.tags : []).map((t) => txt(t, 40)).flatMap(split))], note: txt(s.note, 4000), title: txt(s.title, 1000), foot: txt(s.foot, 1000), pins: (Array.isArray(s.pins) ? s.pins : []).map((p) => ({ x: clamp(num(p.x), 0, 1), y: clamp(num(p.y), 0, 1), t: txt(p.t, 2000) })), draws: mendDraws(s) }; };
  /* When a card is painted again its number here goes up. Marks made on the old painting are then listed as earlier notes instead of being pinned to the new one. */
  const ART = BW.ART || {}, words1 = (s) => s.pins.map((p) => p.t).concat(s.draws.map((d) => d.t), s.tags, s.title, s.foot, s.note).filter((t) => t && t.trim()), list = (x) => (Array.isArray(x) ? x : []).map((t) => txt(t, 2000));
  const mend = (d, id) => {
    if (!d || typeof d !== 'object') return null; const now = ART[id] || 1, old = (num(d.art) || 1) < now, a = mendSide(d.a), b = mendSide(d.b), w = d.was || {}, was = { a: list(w.a).concat(old ? words1(a) : []), b: list(w.b).concat(old ? words1(b) : []) };
    return { v: 1, art: now, say: !old && (d.say === 'keep' || d.say === 'change') ? d.say : '', at: num(d.at), by: txt(d.by, 12), a: old ? side0() : a, b: old ? side0() : b, was };
  };
  const M = {}; for (const c of CARDS) { const d = mend(read(c.id), c.id); if (d) M[c.id] = d; }
  const of = (id) => M[id] || (M[id] = { v: 1, art: ART[id] || 1, say: '', at: 0, by: me, a: side0(), b: side0(), was: { a: [], b: [] } });
  const any = (s) => s.tags.length || s.note.trim() || s.pins.length || s.draws.length;

  /* ---------- keeping them ---------- */
  const cloud = { state: 'looking', base: '', db: null, ready: false, want: new Set(), busy: new Set(), timer: {}, tries: 0, bad: false };
  function touch(id, wait) { const d = of(id); d.at = Math.max(Date.now(), d.at + 1); d.by = me; put(id, d); cloud.want.add(id); plan(id, wait === undefined ? 500 : wait); status(); }
  function plan(id, ms) { if (!cloud.ready) return; clearTimeout(cloud.timer[id]); cloud.timer[id] = setTimeout(() => send(id), ms); }
  async function send(id) {
    if (!cloud.ready || cloud.busy.has(id) || !cloud.want.has(id)) return; cloud.want.delete(id); cloud.busy.add(id); status(); let again = 0;
    try { await cloud.db.doc(cloud.base + '/' + id).set(copy(M[id])); cloud.tries = 0; cloud.bad = false; } catch (e) { cloud.want.add(id); cloud.bad = true; again = Math.min(60000, 3000 * ++cloud.tries); }
    cloud.busy.delete(id); status(); if (cloud.want.has(id)) plan(id, again || 500);
  }
  const flush = () => { for (const id of cloud.want) send(id); };
  addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); addEventListener('pagehide', flush);
  async function link() {
    const c = window.claude, off = () => { if (cloud.state === 'looking') { cloud.state = 'off'; status(); } }; if (!c || !c.use) return off();
    const late = setTimeout(off, 10000), [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = db && user ? await user.id() : null;
    if (!id) { clearTimeout(late); return off(); }
    cloud.db = db; cloud.base = 'data/users/' + id + '/lists/review';
    db.collection(cloud.base).onSnapshot((snap) => {
      if (snap.metadata && snap.metadata.fromCache) return; // not a real answer yet, so nothing may be written
      clearTimeout(late); const first = !cloud.ready, seen = {}; let changed = false; cloud.ready = true; cloud.state = 'on';
      for (const doc of snap.docs) { const t = mend(doc.data(), doc.id); if (!t || !BY[doc.id]) continue; seen[doc.id] = t.at; if (t.at > of(doc.id).at && !cloud.want.has(doc.id) && !cloud.busy.has(doc.id)) { M[doc.id] = t; put(doc.id, t); if (doc.id === cur.id) changed = true; } }
      if (first) for (const k in M) if (M[k].at > (seen[k] || 0)) { cloud.want.add(k); plan(k, 200); }
      if (view === 'all') all(); else if (changed && !(document.activeElement && document.activeElement.tagName === 'TEXTAREA')) show(cur.id, cur.s, true);
      status();
    }, () => { clearTimeout(late); cloud.ready = false; cloud.state = 'off'; status(); });
  }

  /* ---------- the order, and where we are ---------- */
  const RO = ['M', 'N', 'G', 'SE', 'UR', 'SR', 'R', 'U', 'C'], TO = ['peach', 'bubble', 'pillow', 'steel', 'marble', 'granite', 'moon'];
  const order = CARDS.map((c) => c.id).sort((a, b) => { const x = BY[a], y = BY[b]; return (y.one || 0) - (x.one || 0) || RO.indexOf(x.r) - RO.indexOf(y.r) || TO.indexOf(x.t) - TO.indexOf(y.t) || (a < b ? -1 : 1); });
  const cur = { id: order[0], s: 'a' }; let view = 'card', tool = 'wobble', filter = 'all', words = true, scroll = 0; const past = {};
  const two = (id) => !!BY[id].flip, pid = () => (cur.s === 'b' ? cur.id + 'b' : cur.id), now = () => of(cur.id)[cur.s];
  const fits = (id) => { const s = M[id] ? M[id].say : ''; return filter === 'all' || (filter === 'new' ? !!ART[id] : filter === 'todo' ? !s : s === filter); };
  const HER = { a: ['More smirk', 'Eyes glow more', 'Hair more colorful', 'Bigger crown', 'Bigger wings', 'More belly', 'More bosom', 'Less bosom', 'More hips', 'More gold', 'Shinier', 'More jiggle', 'Less jiggle', 'Change the title', 'Change the footer sentence'], b: ['Leans further', 'Rounder', 'Bigger', 'Shinier', 'More skin', 'Looks back more', 'Bigger wings', 'Longer claws', 'Hair more colorful', 'More gold', 'More jiggle', 'Less jiggle', 'Slower jiggle', 'Faster jiggle'] };
  const ANY = ['More booty', 'Rounder', 'Slimmer', 'More skin', 'Hotter', 'Better face', 'Funnier', 'Odd anatomy', 'Wrong pose', 'Not enough jiggle', 'Change the title', 'Change the footer sentence', 'Paint it again'];

  /* ---------- the page ---------- */
  const root = h('div.rv'); let E = {}; const Z = { z: 1, x: 0, y: 0 };
  function status() {
    if (!E.saved) return; const left = cloud.want.size + cloud.busy.size, s = cloud.state === 'looking' ? 'Connecting' : cloud.state === 'off' ? 'Saved on this device only' : cloud.bad ? 'Trying to save' : left ? 'Saving' : 'Saved';
    E.saved.textContent = s; E.saved.className = 'rv-saved ' + (cloud.state === 'off' || cloud.bad ? 'warn' : cloud.state === 'on' && !left ? 'ok' : '');
  }
  function remember() { const p = past[pid()] || (past[pid()] = []); p.push(JSON.stringify(now())); if (p.length > 60) p.shift(); if (E.undo) E.undo.disabled = false; }
  function marked() { const d = of(cur.id); if (!d.say) { d.say = 'change'; verdict(); } touch(cur.id); if (E.wipe) E.wipe.hidden = !now().draws.length; }
  function undo() { const p = past[pid()]; if (!p || !p.length) return; of(cur.id)[cur.s] = mendSide(JSON.parse(p.pop())); E.undo.disabled = !p.length; ink(); pins(); panel(); touch(cur.id); }

  function build() {
    const t = (id, label) => h('button.rv-t', { type: 'button', 'data-tool': id, 'aria-pressed': 'false', onclick: () => pick(id) }, ic(id), label);
    E = { name: h('h1'), place: h('span'), saved: h('span.rv-saved', { role: 'status' }), sides: h('div.tabs.rv-sides', { role: 'tablist', 'aria-label': 'Which side' }), stage: h('div.rv-stage', { tabindex: '0', role: 'application', 'aria-label': 'The card' }), move: h('div.rv-move'), turn: h('div.rv-turn'), hint: h('p.rv-hint'), her: h('div.rv-her', { hidden: true }), panel: h('div.rv-panel'),
      undo: h('button.btn.sq.plain', { type: 'button', 'aria-label': 'Undo', title: 'Undo', disabled: true, onclick: undo }, ic('undo')),
      wipe: h('button.btn.sq.plain.rv-wipe', { type: 'button', 'aria-label': 'Rub out every drawing on this side', title: 'Rub out the drawings', hidden: true, onclick: () => { remember(); now().draws = []; ink(); pins(); panel(); marked(); } }, ic('wipe')),
      zoom: h('button.btn.sq.plain', { type: 'button', 'aria-label': 'Zoom', title: 'Zoom', onclick: () => { const r = E.stage.getBoundingClientRect(), f = BW.Bounce.focus(pid()), m = E.move.getBoundingClientRect(); zoomTo(Z.z > 1 ? 1 : 2.4, m.left + f[0] * m.width, Z.z > 1 ? r.top : m.top + f[1] * m.height * (RARITY[BY[cur.id].r].full ? 1 : 0.6), true); } }, ic('zoom')),
      words: h('button.btn.sq.plain', { type: 'button', 'aria-label': 'Just the painting', title: 'Just the painting, or the whole card', onclick: () => { words = !words; bare(); } }, ic('eye')),
      keep: h('button.btn.rv-keep', { type: 'button', 'aria-pressed': 'false', onclick: () => decide('keep') }, ic('check'), 'Keep'), change: h('button.btn.rv-change', { type: 'button', 'aria-pressed': 'false', onclick: () => decide('change') }, ic('pencil'), 'Change'),
      prev: h('button.btn.sq.plain', { type: 'button', 'aria-label': 'Previous card', onclick: () => step(-1) }, ic('back')), next: h('button.btn.sq.plain', { type: 'button', 'aria-label': 'Next card', onclick: () => step(1) }, ic('next')), all: h('div.rv-all', { hidden: true }) };
    const small = matchMedia('(max-width: 899px)'), seat = () => (small.matches ? E.stage.before(E.her) : E.hint.after(E.her)); E.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); E.svg.setAttribute('viewBox', '0 0 1000 1400'); E.svg.setAttribute('preserveAspectRatio', 'none'); E.svg.setAttribute('aria-hidden', 'true'); E.svg.classList.add('rv-ink');
    E.pins = h('div.rv-pins'); E.move.append(E.turn, E.svg, E.pins); E.stage.append(E.move);
    E.one = h('main.rv-one', {}, h('section.rv-left', {}, E.stage), h('section.rv-right', {}, h('div.rv-tools', {}, h('div.rv-pick', { role: 'group', 'aria-label': 'What a tap does' }, t('wobble', 'Jiggle'), t('slap', 'Slap'), t('pencil', 'Draw'), t('pin', 'Note')), h('div.rv-acts', {}, E.undo, E.wipe, E.words, E.zoom)), E.hint, E.her, E.panel), h('div.rv-bar', {}, E.prev, E.keep, E.change, E.next));
    root.replaceChildren(h('header.rv-top', {}, h('button.btn.sq', { type: 'button', 'aria-label': 'All cards', title: 'All cards', onclick: () => go('all') }, ic('cards')), h('div.rv-name', {}, E.name, h('p', {}, E.place, E.saved)), E.sides), E.one, E.all);
    seat(); small.addEventListener('change', seat); wire(); // on a phone her buttons sit above the card, so the face they change is in view
  }
  const HINT = { wobble: ['Tap, or hold, drag and let go. Flick it to slap.', 'Click, or hold, drag and let go. Flick it to slap.'], slap: ['Every tap is a slap.', 'Every click is a slap.'], pencil: ['Draw as many as you like. Each one gets its own field below.', 'Draw as many as you like. Each one gets its own field.'], pin: ['Tap the exact spot, then type what to change.', 'Click the exact spot, then type what to change.'] };
  const touchy = () => tool === 'wobble' || tool === 'slap';
  function pick(id) { tool = id; if (E.img) { if (touchy()) BW.Bounce.alive(E.img, pid()); else BW.Bounce.stop(E.img); } root.querySelectorAll('.rv-t').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tool === id)); E.stage.dataset.tool = id; E.hint.textContent = HINT[id][matchMedia('(hover:hover) and (pointer:fine)').matches ? 1 : 0]; }
  function bare() { const c = E.turn.firstChild, plain = ['C', 'U', 'R'].includes(BY[cur.id].r); E.words.hidden = plain; E.words.setAttribute('aria-pressed', !words); if (c) c.classList.toggle('bare', !plain && !words); }
  function verdict() { const s = of(cur.id).say; E.keep.setAttribute('aria-pressed', s === 'keep'); E.change.setAttribute('aria-pressed', s === 'change'); }

  function face() { const c = BW.Card.big(cur.id, { side: cur.s === 'b' ? 1 : 0, still: true, frozen: !touchy() }), art = c.querySelector('.card-art'); art.style.background = `url(${BW.Card.small(pid())}) 50%/cover`; E.turn.replaceChildren(c); E.img = c.querySelector('img'); c.inert = true; bare(); if (BW.Her) BW.Her.show(E.her, E.img, pid()); }
  function show(id, s, quiet) {
    if (view === 'all') scroll = scrollY; // where the list was, for the way back
    const flip = id === cur.id && s !== cur.s && view === 'card' && E.turn.firstChild; cur.id = id; cur.s = s === 'b' && two(id) ? 'b' : 'a'; view = 'card'; E.one.hidden = false; E.all.hidden = true;
    const c = BY[id]; E.name.textContent = two(id) ? c.s : c.n; E.place.textContent = `${order.indexOf(id) + 1} of ${order.length}${ART[id] ? ' · New painting' : ''}`; put('last', pid());
    E.sides.hidden = !two(id); if (two(id)) E.sides.replaceChildren(...[['a', 'Front'], ['b', 'Back']].map(([k, n]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === cur.s), onclick: () => k !== cur.s && go(k === 'b' ? id + 'b' : id) }, n, any(of(id)[k]) ? h('i.rv-dot', { 'aria-label': 'has marks' }) : null)));
    if (!quiet) { Z.z = 1; Z.x = Z.y = 0; }
    const swap = () => { face(); ink(); pins(); place(); }; clearTimeout(E.t1); E.turn.className = 'rv-turn'; E.svg.style.opacity = E.pins.style.opacity = '';
    if (flip && !calm()) { E.turn.classList.add('out'); E.svg.style.opacity = E.pins.style.opacity = 0; E.t1 = setTimeout(() => { swap(); E.turn.className = 'rv-turn in'; E.svg.style.opacity = E.pins.style.opacity = ''; E.t1 = setTimeout(() => { E.turn.className = 'rv-turn'; }, 210); }, 150); } else swap();
    E.undo.disabled = !(past[pid()] || []).length; verdict(); panel(); status();
    const i = order.indexOf(id), n = order[i + 1]; if (two(id)) new Image().src = BW.Card.art(id + (cur.s === 'a' ? 'b' : '')); if (n) setTimeout(() => { new Image().src = BW.Card.art(n); }, 600);
  }
  function go(name) { if (location.hash === '#' + name) route(); else location.replace('#' + name); }
  function route() { const k = location.hash.slice(1); if (k === 'all') { all(); return; } const b = k.endsWith('b') && BY[k.slice(0, -1)] && two(k.slice(0, -1)), id = b ? k.slice(0, -1) : k; if (BY[id]) { show(id, b ? 'b' : 'a'); scrollTo(0, 0); } }
  addEventListener('hashchange', route);
  /* Keep goes on to the next card that is still open, inside the list you picked. */
  function step(d, fresh) { const open = fresh && filter !== 'change' && filter !== 'keep'; let i = order.indexOf(cur.id) + d; while (order[i] && !(fits(order[i]) && (!open || !of(order[i]).say))) i += d; if (order[i]) go(order[i]); else { toast(d > 0 ? 'That was the last one.' : 'That is the first one.'); if (d > 0) go('all'); } }
  function decide(s) {
    const d = of(cur.id), same = d.say === s; d.say = same ? '' : s; verdict(); touch(cur.id); if (same) return;
    if (s === 'keep') { const id = cur.id; setTimeout(() => { if (cur.id === id && of(id).say === 'keep' && view === 'card') step(1, true); }, 420); } else if (!any(d.a) && !any(d.b)) { if (touchy()) pick('pencil'); toast('Draw on it, drop a note, or tap a quick ask.'); }
  }

  /* ---------- drawings and pins ---------- */
  function path(line) { const n = line.trim().split(/\s+/).map(Number); let s = `M${n[0]} ${n[1]}`; if (n.length < 4) return s + 'l.1 0'; for (let i = 2; i < n.length - 2; i += 2) s += `Q${n[i]} ${n[i + 1]} ${(n[i] + n[i + 2]) / 2} ${(n[i + 1] + n[i + 3]) / 2}`; return s + `L${n[n.length - 2]} ${n[n.length - 1]}`; }
  function stroke(line) { const g = document.createElementNS(E.svg.namespaceURI, 'g'); for (const c of ['under', 'over']) { const p = document.createElementNS(E.svg.namespaceURI, 'path'); p.setAttribute('class', c); g.append(p); } g.draw = (l) => { const d = path(l); for (const p of g.children) p.setAttribute('d', d); }; g.draw(line); return g; }
  function ink() { E.svg.replaceChildren(...now().draws.flatMap((d) => d.l.map(stroke))); E.wipe.hidden = !now().draws.length; }
  const LET = (i) => (i < 26 ? String.fromCharCode(65 + i) : String(i + 1)), dots = (l) => { const n = l.trim().split(/\s+/).map(Number), o = []; for (let i = 0; i + 1 < n.length; i += 2) o.push([n[i], n[i + 1]]); return o; };
  const box = (ls, m) => { const p = ls.flatMap(dots), x = p.map((q) => q[0]), y = p.map((q) => q[1]); return [Math.min(...x) - m, Math.min(...y) - m, Math.max(...x) + m, Math.max(...y) + m]; };
  const tip = (d) => { const p = d.l.flatMap(dots).reduce((a, b) => (b[1] < a[1] ? b : a)); return [clamp(p[0] / 1000, 0.04, 0.96), clamp(p[1] / 1400, 0.03, 0.98)]; };
  /* Lines made straight after one another in the same place are one drawing (a cross, a circle and its arrow). Anything else starts a new one, with its own letter and its own field. */
  let began = 0, ended = 0, hit = null;
  function drawn(line, mouse) {
    const D = now().draws, z = D[D.length - 1], l = line.join(' '); let same = false;
    if (z && began - ended < 2500 && !z.t.trim()) { const p = box(z.l, 40), q = box([l], 0); same = p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3]; }
    if (line.length < 4 && !same) { ink(); return; } // a stray tap
    ended = performance.now(); remember(); if (same) z.l.push(l); else D.push({ l: [l], t: '' }); ink(); pins(); panel(); marked();
    if (mouse) { const f = E.panel.querySelectorAll('.rv-d textarea')[D.length - 1]; if (f) f.focus({ preventScroll: true }); }
  }
  function pins() { E.pins.replaceChildren(...now().draws.map((d, i) => { const [x, y] = tip(d); return h('button.pin.let' + (d.t.trim() ? '' : '.ask') + (x > 0.7 ? '.lft' : ''), { type: 'button', 'aria-label': `Drawing ${LET(i)}: ${d.t || 'say why'}`, style: `left:${x * 100}%;top:${y * 100}%`, onclick: (e) => { e.stopPropagation(); const f = E.panel.querySelectorAll('.rv-d textarea')[i]; if (f) f.focus(); } }, LET(i), h('i', {}, 'why?')); }), ...now().pins.map((p, i) => h('button.pin', { type: 'button', 'aria-label': `Note ${i + 1}: ${p.t || 'empty'}`, style: `left:${p.x * 100}%;top:${p.y * 100}%`, onclick: (e) => { e.stopPropagation(); const f = E.panel.querySelectorAll('.rv-n:not(.rv-d) textarea')[i]; if (f) f.focus(); } }, i + 1))); }
  const grow = (f) => { f.style.height = 'auto'; f.style.height = Math.max(46, f.scrollHeight + 3) + 'px'; };
  function field(o) { const f = h('textarea', { rows: 1, placeholder: o.hint, 'aria-label': o.label, id: o.id, maxlength: '2000' }); f.value = o.value; let first = true; f.addEventListener('focus', () => { first = true; }); f.addEventListener('input', () => { if (first) { remember(); first = false; } o.set(f.value); grow(f); marked(); }); return f; }
  function panel() {
    const s = now(), her = two(cur.id), list = her ? HER[cur.s] : ANY;
    const notes = s.pins.map((p, i) => h('div.rv-n', {}, h('b', {}, i + 1), field({ id: 'pin' + i, label: `Note ${i + 1}`, hint: 'What should change here?', value: p.t, set: (v) => { p.t = v; } }), h('button.btn.sq.plain', { type: 'button', 'aria-label': `Remove note ${i + 1}`, onclick: () => { remember(); s.pins.splice(i, 1); pins(); panel(); marked(); } }, ic('close'))));
    const why = s.draws.map((d, i) => h('div.rv-n.rv-d', {}, h('b', {}, LET(i)), field({ id: 'draw' + i, label: `Why you drew ${LET(i)}`, hint: 'Why did you mark this?', value: d.t, set: (v) => { d.t = v; const g = E.pins.querySelectorAll('.let')[i]; if (g) g.classList.toggle('ask', !v.trim()); } }), h('button.btn.sq.plain', { type: 'button', 'aria-label': `Rub out drawing ${LET(i)}`, onclick: () => { remember(); s.draws.splice(i, 1); ink(); pins(); panel(); marked(); } }, ic('close'))));
    const chips = [...new Set(list.concat(s.tags))].map((t) => h('button.rv-chip', { type: 'button', 'aria-pressed': String(s.tags.includes(t)), onclick: (e) => { remember(); const on = s.tags.includes(t); if (on) s.tags.splice(s.tags.indexOf(t), 1); else s.tags.push(t); e.currentTarget.setAttribute('aria-pressed', String(!on)); marked(); if (WORDS[t]) { panel(); const f = !on && E.panel.querySelector('#w-' + WORDS[t][0]); if (f) f.focus(); } } }, t));
    const words2 = Object.keys(WORDS).filter((t) => s.tags.includes(t)).map((t) => { const [k, name, get] = WORDS[t]; return h('div.rv-w', {}, h('p', {}, h('b', {}, name), h('q', {}, get(BY[cur.id]) || '')), field({ id: 'w-' + k, label: `What is wrong with the ${name.toLowerCase()}`, hint: 'What is wrong with it?', value: s[k], set: (v) => { s[k] = v; } })); });
    const was = E.panel.querySelector('.rv-chips'), sx = was && E.panel.dataset.of === pid() ? was.scrollLeft : 0; E.panel.dataset.of = pid();
    E.panel.replaceChildren(...[h('div.rv-chips', { role: 'group', 'aria-label': 'Quick asks' }, chips), why.length ? h('div.rv-notes', {}, why) : null, ...words2, notes.length ? h('div.rv-notes', {}, notes) : null, h('h2', {}, her ? (cur.s === 'a' ? 'Anything else about her front' : 'Anything else about her back') : 'Anything else'), field({ id: 'note', label: 'Anything else', hint: 'Type it here, in your own words.', value: s.note, set: (v) => { s.note = v; } }), (of(cur.id).was[cur.s] || []).length ? h('details.rv-was', {}, h('summary', {}, `Your earlier notes (${of(cur.id).was[cur.s].length})`), h('ul', {}, of(cur.id).was[cur.s].map((t) => h('li', {}, t)))) : null].filter(Boolean));
    E.panel.querySelectorAll('textarea').forEach(grow); E.panel.firstChild.scrollLeft = sx;
  }

  /* ---------- fingers, pen and mouse ---------- */
  function place() {
    const W = E.stage.clientWidth, H = E.stage.clientHeight, w = E.move.offsetWidth, hh = E.move.offsetHeight, ox = E.move.offsetLeft, oy = E.move.offsetTop, fit = (v, S, s, o) => (s * Z.z <= S + 0.5 ? (S - s * Z.z) / 2 - o : clamp(v, S - s * Z.z - o, -o));
    Z.x = fit(Z.x, W, w, ox); Z.y = fit(Z.y, H, hh, oy); E.move.style.transform = Z.z === 1 ? '' : `translate(${Z.x.toFixed(1)}px,${Z.y.toFixed(1)}px) scale(${Z.z.toFixed(3)})`; E.move.style.setProperty('--z', Z.z); E.stage.classList.toggle('in', Z.z > 1.01); E.zoom.setAttribute('aria-pressed', Z.z > 1.01);
  }
  function zoomTo(z, cx, cy, mid) { // keep the point under the fingers where it is, or bring it to the middle
    z = clamp(z, 1, 6); const r = E.stage.getBoundingClientRect(), px = cx - r.left - E.move.offsetLeft, py = cy - r.top - E.move.offsetTop, k = z / Z.z; Z.x = px - (px - Z.x) * k; Z.y = py - (py - Z.y) * k; if (mid) { Z.x += r.width / 2 - (cx - r.left); Z.y += r.height / 2 - (cy - r.top); } Z.z = z; place();
  }
  function wire() {
    const P = new Map(); let held = null, trail = null, t0 = 0, mode = '', line = null, live = null, last = null, pinch = null; const st = E.stage;
    const on = (e) => { const r = E.move.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    const add = (e) => { const [x, y] = on(e), a = Math.round(clamp(x, 0, 1) * 1000), b = Math.round(clamp(y, 0, 1) * 1400); if (last && Math.hypot(a - last[0], b - last[1]) < 4 / Math.sqrt(Z.z)) return; last = [a, b]; line.push(a, b); };
    const drop = () => { if (live) live.remove(); live = line = last = null; };
    st.addEventListener('pointerdown', (e) => {
      hit = e.target.closest('.pin'); if (e.button || (hit && tool !== 'pencil')) return; for (const p of P.values()) if (p.kind === 'pen' && e.pointerType === 'touch') return; // a resting palm
      if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') document.activeElement.blur(); try { st.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ }
      P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, kind: e.pointerType, far: false });
      if (P.size === 2) { drop(); if (held) held.up(true); held = null; mode = 'pinch'; const [a, b] = [...P.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: Z.z, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
      else if (P.size === 1) { mode = tool === 'pencil' ? 'draw' : 'tap'; if (mode === 'draw') { began = performance.now(); line = []; last = null; add(e); live = stroke(line.join(' ')); E.svg.append(live); } else if (touchy()) { held = BW.Bounce.press(E.img, pid(), { x: e.clientX, y: e.clientY, t: e.timeStamp }, { slap: tool === 'slap' }); if (held) mode = 'hold'; else trail = [[(t0 = e.timeStamp), e.clientX, e.clientY]]; } }
    });
    st.addEventListener('pointermove', (e) => {
      const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (Math.hypot(p.x - p.x0, p.y - p.y0) > 9) p.far = true;
      if (mode === 'hold') held.move(e.clientX, e.clientY, e.timeStamp); else if (mode === 'draw') { for (const c of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) add(c); live.draw(line.join(' ')); }
      else if (mode === 'pinch' && P.size >= 2) { const [a, b] = [...P.values()], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; Z.x += mx - pinch.x; Z.y += my - pinch.y; pinch.x = mx; pinch.y = my; zoomTo(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, mx, my); }
      else if (mode === 'tap' && p.far) { if (trail) trail.push([e.timeStamp, e.clientX, e.clientY]); if (Z.z > 1.01) { Z.x += dx; Z.y += dy; place(); } else scrollBy(0, -dy); }
    });
    const up = (e) => {
      const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); const lost = e.type === 'pointercancel';
      if (mode === 'hold' && held) { held.up(lost, e.timeStamp); held = null; } else if (mode === 'draw' && line) { if (lost && line.length < 6) drop(); else if (hit && line.length < 4) { drop(); hit.click(); } else { const l = line; live = line = last = null; drawn(l, e.pointerType === 'mouse'); } }
      else if (mode === 'tap' && !p.far && !lost) { if (tool === 'pin') { const [x, y] = on(e); if (x >= 0 && x <= 1 && y >= 0 && y <= 1) { remember(); now().pins.push({ x: +x.toFixed(4), y: +y.toFixed(4), t: '' }); pins(); panel(); marked(); const f = E.panel.querySelectorAll('.rv-n textarea'); f[f.length - 1].focus(); } } else BW.Bounce[tool === 'slap' ? 'slap' : 'tap'](E.img, pid(), { x: e.clientX, y: e.clientY }); } else if (mode === 'tap' && trail && !lost) BW.Bounce.swipe(E.img, pid(), trail, t0, e.timeStamp);
      trail = null;
      if (!P.size) { mode = ''; if (Z.z < 1.06 && Z.z !== 1) { Z.z = 1; place(); } } else if (mode === 'pinch') mode = 'done';
    };
    st.addEventListener('mousedown', (e) => { if (!e.target.closest('.pin')) e.preventDefault(); }); // or the tap's own mouse events would pull the cursor out of a new note
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
    st.addEventListener('wheel', (e) => { if (!e.ctrlKey && Z.z <= 1.01) return; e.preventDefault(); if (e.ctrlKey) zoomTo(Z.z * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY); else { Z.x -= e.deltaX; Z.y -= e.deltaY; place(); } }, { passive: false });
    st.addEventListener('keydown', (e) => { if (e.target !== st) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); BW.Bounce[tool === 'slap' ? 'slap' : 'tap'](E.img, pid(), null); } });
    addEventListener('keydown', (e) => { if (view !== 'card' || /TEXTAREA|INPUT|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); } });
    addEventListener('resize', place);
  }

  /* ---------- every card at once ---------- */
  function asText() {
    const out = []; for (const id of order) { const d = M[id]; if (!d || (d.say !== 'change' && !any(d.a) && !any(d.b))) continue; for (const k of two(id) ? ['a', 'b'] : ['a']) { const s = d[k]; if (!any(s) && k === 'b') continue; out.push(`${BY[id].n} (${id}${two(id) ? (k === 'a' ? ', front' : ', back') : ''}): ${d.say || 'marked'}`); if (s.tags.length) out.push('  ' + s.tags.join(', ')); s.pins.forEach((p, i) => out.push(`  ${i + 1}. at ${Math.round(p.x * 100)}% across, ${Math.round(p.y * 100)}% down: ${p.t}`)); if (s.note.trim()) out.push('  ' + s.note.trim()); s.draws.forEach((d, i) => { const q = box(d.l, 0); out.push(`  Drawing ${LET(i)}, ${Math.round((q[0] + q[2]) / 20)}% across, ${Math.round((q[1] + q[3]) / 28)}% down: ${d.t}`); }); } }
    return out.join('\n');
  }
  function all() {
    const back = view === 'card', keepAt = back ? scroll : scrollY; view = 'all'; if (BW.Her) BW.Her.leave(); E.sides.hidden = true; E.one.hidden = true; E.all.hidden = false; E.name.textContent = 'All cards'; const n = { keep: 0, change: 0 }; for (const id of order) if (M[id] && M[id].say) n[M[id].say]++;
    E.place.textContent = `${n.keep + n.change} of ${order.length} decided`;
    const tab = (k, label) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(filter === k), onclick: () => { filter = k; all(); } }, label), list = order.filter(fits), groups = [];
    for (const r of RO) { const ids = list.filter((id) => BY[id].r === r); if (!ids.length) continue; groups.push(h('section', {}, h('h2', {}, RARITY[r].n), h('div.grid', {}, ids.map((id) => { const s = M[id] ? M[id].say : ''; const m = BW.Card.mini(id, { say: s === 'keep' ? 'kept' : s === 'change' ? 'to change' : 'not decided', at: { onclick: () => go(id) } }); if (s) m.append(h('span.rv-mark.' + s, { 'aria-hidden': 'true' }, ic(s === 'keep' ? 'check' : 'pencil'))); return m; })))); }
    E.all.replaceChildren(h('div.rv-lead', {}, h('claude-share', {}), h('p', {}, 'Strixa first, then the rarest down. Repainted cards collect under New as they are finished, already jiggling. When you have marked what you want, say so in the chat and Claude reads it from here.'), h('div.tabs', { role: 'tablist', 'aria-label': 'Show' }, tab('all', 'All'), Object.keys(ART).length ? tab('new', `New ${order.filter((id) => ART[id]).length}`) : null, tab('todo', `To do ${order.length - n.keep - n.change}`), tab('change', `Change ${n.change}`), tab('keep', `Keep ${n.keep}`)),
      n.change ? h('button.btn.plain.small', { type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(asText()); toast('Copied. Paste it anywhere.'); } catch (e) { toast('This window does not allow copying.'); } } }, 'Copy my notes as text') : null), ...(groups.length ? groups : [h('p.big', {}, 'Nothing here yet.')])); status(); scrollTo(0, keepAt);
    const m = back && E.img && E.all.querySelector(`.mini[data-id="${cur.id}"]`), r = m && m.getBoundingClientRect(); if (r && (r.top < 70 || r.bottom > innerHeight)) scrollBy(0, r.top + r.height / 2 - innerHeight / 2); // back where you were, with the card you came from in view
  }

  BW.Review = { start(el) { build(); el.replaceChildren(root); document.documentElement.classList.toggle('calm', !!calm()); pick('wobble'); link().catch(() => { cloud.state = 'off'; status(); });
    const H = window.claude && window.claude.hot, boot = (d) => { const k = (d && d.at) || location.hash.slice(1) || read('last'), id = k && (BY[k] ? k : k === 'all' || (BY[k.slice(0, -1)] && two(k.slice(0, -1))) ? k : ''); if (d && d.tool) pick(d.tool); go(id || order[0]); }; if (H && H.snapshot) H.snapshot(() => ({ at: view === 'all' ? 'all' : pid(), tool })); if (H && H.ready) H.ready(boot); else boot(H && H.data); }, marks: M, cloud, order, asText, show, go };
})();
