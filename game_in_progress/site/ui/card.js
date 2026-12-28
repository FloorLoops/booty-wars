/* Booty Wars: drawing a card. big() is the whole card, mini() is the small one used in the hand, the collection and lists. */
(function () {
  const BW = window.BW, { h, ic, icon } = BW.UI, { BY, TYPES, RARITY } = BW;
  const KIND = { mon: 'monster', spell: 'spell', trap: 'trap', item: 'item', stad: 'stadium' };
  const art = (id) => `art/${id}.webp`, small = (id) => `art/s/${id}.webp`;
  const stageOf = (c) => (c.k !== 'mon' ? '' : c.fuse ? 'Fusion' : c.st ? 'Stage ' + c.st : c.r === 'G' ? 'God' : c.r === 'N' ? 'Goddess' : c.r === 'M' ? '' : 'Basic');
  const lineOf = (id) => { const c = BY[id], r = RARITY[c.r].n; const a = `${TYPES[c.t].n} ${c.r === 'M' ? 'goddess' : KIND[c.k]}`; const s = stageOf(c); return [a, s && s !== r && !(c.r === 'N' && s === 'Goddess') ? s : '', r].filter(Boolean).join(', '); };
  const base = (id) => (BY[id] ? id : id.slice(0, -1)); // the back of a two-sided card is <id>b
  const pos = (id) => { const [x, y] = BW.Bounce.focus(id); return `object-position:${(x * 100).toFixed(0)}% ${(y * 100).toFixed(0)}%`; };
  /* For a frame narrower or flatter than the painting: centre the crop on the cheeks, not on the same percentage. */
  function aim(id, frameRatio) { // frameRatio = width / height of the frame
    const full = RARITY[BY[base(id)].r].full, W = full ? 0.75 : 1.25, [x, y] = BW.Bounce.focus(id); let px = 50, py = 50;
    if (frameRatio < W) { const f = frameRatio / W; px = BW.UI.clamp((x - f / 2) / (1 - f), 0, 1) * 100; } else if (frameRatio > W) { const f = W / frameRatio; py = BW.UI.clamp((y - f / 2) / (1 - f), 0, 1) * 100; }
    return `object-position:${px.toFixed(1)}% ${py.toFixed(1)}%`;
  }
  const foil = (r) => (r === 'C' || r === 'U' || r === 'R' ? null : h('i.foil', { 'aria-hidden': 'true' }));

  function rules(id) {
    return BW.rulesText(id).map((r) => (r.b ? h('p.kws', {}, r.b) : h('p', {}, r.h ? h('b', {}, r.h + '. ') : null, r.x)));
  }
  function big(id, o) {
    o = o || {}; const c = BY[id], full = RARITY[c.r].full, back = o.side === 1 && !!c.flip, pid = back ? id + 'b' : id; // a two-sided card's back is all painting
    const img = h('img', { src: art(pid), alt: '', width: full ? 768 : 1040, height: full ? 1024 : 832, draggable: 'false', decoding: 'async' });
    const pic = h('div.card-art', { role: 'button', tabindex: '0', 'aria-label': `Painting: ${BW.PAINT[pid].alt} Press to make it move, S to slap it.`,
      onclick: (e) => e.stopPropagation(), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); BW.Bounce.tap(img, pid, null); } else if (e.key === 's' || e.key === 'S') BW.Bounce.slap(img, pid, null); } }, img, c.r === 'SR' ? foil(c.r) : null);
    BW.Bounce.hold(pic, img, pid); img.addEventListener('error', () => pic.classList.add('lost'), { once: true }); pic.dataset.alt = BW.PAINT[pid].alt;
    const el = h(`div.card.${full ? 'full' : 'std'}.t-${c.t}.r-${c.r}` + (back ? '.back' : ''), { 'data-id': id, 'data-pid': pid },
      h('div.card-in', {}, pic, back ? null : [
        h('div.card-top', {}, h('b.cost', { 'aria-label': `Costs ${c.c}` }, c.c), h('span.nm' + (c.n.length > 30 ? '.long' : c.n.length > 23 ? '.mid' : ''), {}, c.n), ic(c.t, 'ty')),
        h('div.card-body', {}, c.k === 'mon' ? [h('b.stat.atk', { 'aria-label': `Attack ${c.a}` }, ic('attack'), c.a), h('b.stat.hp', { 'aria-label': `Health ${c.h}` }, ic('life'), c.h)] : ic(c.k, 'kindmark'), h('p.line', {}, lineOf(id)), h('div.rules', {}, rules(id)), h('p.ft', {}, c.ft))]),
      c.r !== 'SR' ? foil(c.r) : null, c.r === 'N' || c.r === 'M' ? h('i.spark', { 'aria-hidden': 'true' }) : null);
    const [fx, fy] = BW.Bounce.focus(pid); el.style.setProperty('--fx', (fx * 100).toFixed(1) + '%'); el.style.setProperty('--fy', (fy * 100).toFixed(1) + '%');
    if ((BW.PAINT[pid].live || (BW.FILM && BW.FILM[pid])) && !o.frozen) BW.Bounce.alive(img, pid); // she is never quite still
    if (!o.still) tilt(el);
    return el;
  }
  /* The foil follows the finger or the mouse. */
  function tilt(el) {
    const set = (x, y) => { el.style.setProperty('--mx', x.toFixed(3)); el.style.setProperty('--my', y.toFixed(3)); };
    set(0.5, 0.5);
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); if (!r.width) return; const x = BW.UI.clamp((e.clientX - r.left) / r.width, 0, 1), y = BW.UI.clamp((e.clientY - r.top) / r.height, 0, 1); set(x, y); el.classList.add('held'); });
    const go = () => { el.classList.remove('held'); set(0.5, 0.5); };
    el.addEventListener('pointerleave', go); el.addEventListener('pointercancel', go);
  }

  /* o: n count owned, dim, isNew, tag, ratio of the picture frame, plus any button attributes in o.at */
  function mini(id, o) {
    o = o || {}; const c = BY[id];
    const el = h((o.tag || 'button') + `.mini.t-${c.t}.r-${c.r}` + (o.cls ? '.' + o.cls : ''), Object.assign({ 'data-id': id, type: o.tag ? null : 'button', 'aria-label': `${c.n}, ${lineOf(id)}, costs ${c.c}` + (c.k === 'mon' ? `, attack ${c.a}, health ${c.h}` : '') + (o.say ? ', ' + o.say : '') }, o.at || {}),
      h('span.mp', {}, h('img', { src: small(id), alt: '', loading: o.eager ? null : 'lazy', decoding: 'async', draggable: 'false', width: 400, height: RARITY[c.r].full ? 533 : 320, style: aim(id, o.ratio || 0.92) }), foil(c.r)),
      h('b.cost', { 'aria-hidden': 'true' }, c.c), ic(c.t, 'ty'),
      h('span.mn', { 'aria-hidden': 'true' }, c.s),
      c.k === 'mon' ? h('span.ms', { 'aria-hidden': 'true' }, h('b', {}, c.a), h('b', {}, c.h)) : h('span.ms.k', { 'aria-hidden': 'true' }, ic(c.k), KIND[c.k]),
      o.n !== undefined ? h('span.mc' + (o.full ? '.full' : ''), {}, o.n) : null, o.isNew ? h('span.new', {}, 'New') : null);
    return el;
  }

  /* A two-sided card goes edge-on, changes, and comes round again. swap() puts the other side in and returns it. */
  function turnOver(el, swap) {
    if (BW.UI.calm()) return Promise.resolve(swap()); BW.sound('flip', 0); el.classList.add('tout');
    return new Promise((r) => setTimeout(() => { const n = swap(); n.classList.add('tin'); setTimeout(() => { n.classList.remove('tin', 'tout'); const im = n.querySelector('img'), id = n.dataset.pid; if (im && id) BW.Bounce.tap(im, id, null, { quiet: true, force: 0.8 }); r(n); }, 230); }, 160));
  }
  /* The full card on a dark ground, with its relatives and what you own. list lets you step through neighbours. */
  function show(id, o) {
    o = o || {}; const { sheet } = BW.UI; let at = o.list ? o.list.indexOf(id) : -1, close;
    const stage = h('div.look'), side = h('div.look-side'), nav = h('div.look-nav');
    const draw = () => {
      const c = BY[id], own = BW.Save.data ? BW.Save.data.own[id] || 0 : 0; let card = big(id), bare = false, face = 0;
      stage.replaceChildren(card);
      const rel = []; const link = (t, ids) => { if (ids.length) rel.push(h('div.rel', {}, h('span', {}, t), ids.map((x) => h('button.rl', { onclick: () => { id = x; at = o.list ? o.list.indexOf(x) : -1; draw(); } }, h('img', { src: small(x), alt: '', style: aim(x, 1) }), BY[x].n)))); };
      if (c.from) link('Evolves from', [c.from]); link('Evolves into', BW.CARDS.filter((x) => x.from === id && !x.alt).map((x) => x.id));
      if (c.fuse) link('Made from', c.fuse); link('Fuses into', BW.CARDS.filter((x) => x.fuse && !x.alt && x.fuse.includes(c.alt || id)).map((x) => x.id));
      if (c.alt) link('Another painting of', [c.alt]); link('Also painted as', BW.CARDS.filter((x) => x.alt === id && own + (BW.Save.data.own[x.id] || 0) > 0).map((x) => x.id));
      const words = []; const seen = JSON.stringify([c.kw, c.arr, c.fall, c.dawn, c.mv, c.aura, c.fx, c.kw]); for (const k in BW.KW) if (seen.includes(`"${k}"`) && !(k === 'seat' && !/"seat"/.test(seen))) words.push(h('p.kwd', {}, ic(k), h('span', {}, h('b', {}, BW.KW[k].n + '. '), BW.KW[k].d)));
      side.replaceChildren(...[o.note || null, o.hideOwn ? null : h('p.own', {}, own ? `You own ${own}.` : 'Not in your collection yet.', c.r === 'SE' ? ' Plays exactly like the card it repaints.' : ''), ...words, ...rel, o.actions ? o.actions(id, draw, () => close()) : null].filter(Boolean));
      const eye = h('button.btn.small', { 'aria-pressed': 'false', onclick: () => { bare = !bare; card.classList.toggle('bare', bare); eye.setAttribute('aria-pressed', bare); eye.lastChild.textContent = bare ? 'Show the words' : 'Just the painting'; } }, ic('eye'), 'Just the painting');
      nav.replaceChildren(...[o.list && o.list.length > 1 ? h('button.btn.sq', { 'aria-label': 'Previous card', onclick: () => step(-1) }, ic('back')) : null, eye, o.list && o.list.length > 1 ? h('button.btn.sq', { 'aria-label': 'Next card', onclick: () => step(1) }, ic('next')) : null, h('button.btn.sq', { 'aria-label': 'Close', onclick: () => close() }, ic('close'))].filter(Boolean));
      if (c.flip) nav.insertBefore(h('button.btn.small.go', { id: 'turnover', onclick: () => { face = 1 - face; turnOver(card, () => { const n = big(id, { side: face }); card.replaceWith(n); card = n; if (bare) n.classList.add('bare'); return n; }); } }, ic('turn'), 'Turn her over'), nav.firstChild);
      if (o.onshow) o.onshow(id);
    };
    const step = (d) => { if (!o.list || !o.list.length) return; at = (at + d + o.list.length) % o.list.length; id = o.list[at]; draw(); };
    const body = h('div.look-in', {}, stage, h('div.look-more', {}, nav, side));
    body.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
    draw(); close = sheet(body, { cls: 'wide', label: BY[id].n, top: o.top, onclose: o.onclose }); return close;
  }
  BW.Card = { base, turnOver, big, mini, show, art, small, lineOf, stageOf, rules, aim, pos, KIND };
})();
