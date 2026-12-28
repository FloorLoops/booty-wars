/* Booty Wars: saving.
   Two private documents per person: "save" (cards, decks, coins, progress) and "battle" (a fight in progress).
   Both are kept in this browser at once, and in the artifact's own database so they follow you to other devices.
   Nothing is written to the database before its first answer has been read, so an old save is never overwritten by an empty one. */
(function () {
  const BW = window.BW, KEY = 'booty-wars';
  const fresh = () => ({ v: 1, epoch: 0, rev: 0, at: 0, starter: null, coins: 0, packs: 0, opened: 0, pity: 0, own: {}, decks: [], active: null, done: {}, news: {}, wins: 0, losses: 0, set: { sound: true, calm: false, quick: false } });
  const read = (k) => { try { return JSON.parse(localStorage.getItem(KEY + ':' + k) || 'null'); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(KEY + ':' + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  let me = read('device'); if (!me) { me = Math.random().toString(36).slice(2, 10); put('device', me); }
  const copy = (x) => JSON.parse(JSON.stringify(x));

  /* Any save, however old or damaged, comes out whole. */
  function mend(d) {
    if (!d || typeof d !== 'object') return null; const o = Object.assign(fresh(), copy(d)); o.set = Object.assign(fresh().set, o.set);
    const own = {}; for (const id in o.own || {}) if (BW.BY[id] && o.own[id] > 0) own[id] = Math.min(999, Math.floor(o.own[id])); o.own = own;
    o.decks = (Array.isArray(o.decks) ? o.decks : []).filter((x) => x && Array.isArray(x.ids)).map((x) => ({ id: String(x.id), n: String(x.n || 'Deck').slice(0, 28), ids: x.ids.filter((i) => BW.BY[i]) }));
    if (!o.decks.some((x) => x.id === o.active)) o.active = o.decks.length ? o.decks[0].id : null;
    for (const k of ['coins', 'packs', 'opened', 'pity', 'rev', 'at', 'epoch', 'wins', 'losses']) if (typeof o[k] !== 'number' || !isFinite(o[k])) o[k] = 0;
    return o;
  }
  /* Two saves become one: the newer one leads, and nothing earned on the other device is lost. */
  function merge(a, b) {
    if (!a) return b; if (!b) return a; if (a.epoch !== b.epoch) return a.epoch > b.epoch ? a : b;
    if (!a.starter) return b; if (!b.starter) return a;
    const hi = a.at >= b.at ? a : b, lo = hi === a ? b : a, o = copy(hi);
    for (const id in lo.own) o.own[id] = Math.max(o.own[id] || 0, lo.own[id]);
    for (const id in lo.done) if (!o.done[id]) o.done[id] = lo.done[id];
    o.opened = Math.max(a.opened, b.opened); o.wins = Math.max(a.wins, b.wins); o.losses = Math.max(a.losses, b.losses); o.rev = Math.max(a.rev, b.rev);
    return o;
  }
  const same = (a, b) => { const f = (x) => { const c = copy(x); delete c.rev; delete c.at; delete c.by; return JSON.stringify(c, Object.keys(c).sort().concat(Object.keys(c.own), Object.keys(c.done), ['id', 'n', 'ids', 'sound', 'calm', 'quick', 'own', 'done'])); }; return a && b && f(a) === f(b); };

  /* One document in the database: one write at a time, never before the first real answer. */
  function Doc(delay) {
    const d = { ref: null, ready: false, busy: false, want: null, timer: 0, tries: 0, state: 'off' };
    d.push = (v) => { d.want = v; clearTimeout(d.timer); if (d.ready) d.timer = setTimeout(d.flush, delay); };
    d.flush = async () => {
      if (!d.ready || d.busy || d.want === null) return; const v = d.want; d.want = null; d.busy = true;
      try { await d.ref.set(copy(v)); d.state = 'saved'; d.tries = 0; } catch (e) { d.state = 'failed'; if (d.want === null) d.want = v; d.tries++; clearTimeout(d.timer); d.timer = setTimeout(d.flush, Math.min(60000, 4000 * d.tries)); }
      d.busy = false; tell(); if (d.want !== null && d.state === 'saved') { clearTimeout(d.timer); d.timer = setTimeout(d.flush, delay); }
    };
    return d;
  }
  const cloud = { save: Doc(900), battle: Doc(1800), state: 'looking' }; // looking, on, off
  const hear = new Set(); const tell = (what) => hear.forEach((f) => f(what));

  const Save = {
    data: null, battle: null, cloud, device: me, onchange: (f) => (hear.add(f), () => hear.delete(f)),
    localOk: put('probe', 1),
    status() {
      if (cloud.state === 'looking') return { ok: true, t: 'Looking for your save on other devices' };
      if (cloud.state === 'on') return cloud.save.state === 'failed' ? { ok: false, t: 'Could not reach your account just now. Saved here, and still trying.' } : { ok: true, t: 'Saved to your account. It follows you to your other devices.' };
      return Save.localOk ? { ok: false, t: 'Saved on this device only. Your account could not be reached.' } : { ok: false, t: 'Nothing can be saved in this window. Progress ends when you close it.' };
    },
    touch() { const d = Save.data; d.rev++; d.at = Date.now(); d.by = me; put('save', d); cloud.save.push(d); tell('save'); },
    setBattle(b) { Save.battle = b; const v = b ? { ...b, at: Date.now(), by: me } : { none: true, at: Date.now(), by: me }; put('battle', v); cloud.battle.push(v); },
    reset() { const e = (Save.data ? Save.data.epoch : 0) + 1, set = Save.data.set; Save.setBattle(null); Save.data = Object.assign(fresh(), { epoch: e, set }); Save.touch(); },
    fresh,
  };
  function takeBattle(b) { if (!b || b.none || !b.S || !b.S.p || !b.cfg) return null; const ok = b.S.p.every((p) => [...p.deck, ...p.hand, ...p.disc, ...p.traps, ...p.mons.map((m) => m && m.id)].every((id) => !id || BW.BY[id])); return ok ? b : null; }

  /* Resolves once there is something to show: at once if this browser has a save, otherwise when the database answers or ten seconds pass. */
  Save.init = function () {
    const mine = mend(read('save')), fight = read('battle'); Save.data = mine || fresh(); Save.battle = takeBattle(fight);
    const linked = link(fight).catch(() => { cloud.state = 'off'; tell(); });
    if (mine && mine.starter) return Promise.resolve();
    return Promise.race([linked, new Promise((r) => setTimeout(r, 10000))]);
  };
  async function link(fight) {
    const c = window.claude; if (!c || !c.use) { cloud.state = 'off'; tell(); return; }
    const late = setTimeout(() => { if (cloud.state === 'looking') { cloud.state = 'off'; tell(); } }, 10000);
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]); const id = db && user ? await user.id() : null;
    if (!id) { clearTimeout(late); cloud.state = 'off'; tell(); return; }
    cloud.save.ref = db.doc('data/users/' + id + '/save'); cloud.battle.ref = db.doc('data/users/' + id + '/battle');
    await new Promise((done) => {
      cloud.save.ref.onSnapshot((snap) => {
        if (snap.metadata && snap.metadata.fromCache) return; // not a real answer yet
        const theirs = snap.exists ? mend(snap.data()) : null, first = !cloud.save.ready;
        if (first) { clearTimeout(late); cloud.save.ready = true; cloud.state = 'on'; if (theirs) cloud.save.state = 'saved'; }
        else if (!theirs || theirs.by === me) { done(); return; } // our own write coming back
        const was = Save.data, now = mend(merge(was, theirs));
        if (now && !same(now, was)) { const mineSet = was.starter ? was.set : now.set; Save.data = now; now.set = mineSet; put('save', now); tell(first ? 'loaded' : 'other'); }
        if (Save.data.starter && !same(Save.data, theirs)) cloud.save.push(Save.data);
        tell(); done();
      }, () => { cloud.save.state = 'failed'; if (!cloud.save.ready) cloud.state = 'off'; tell(); done(); });
    });
    try {
      const snap = await cloud.battle.ref.get(); if (snap.metadata && snap.metadata.fromCache) return;
      const b = snap.exists ? copy(snap.data()) : null; cloud.battle.ready = true;
      if (b && (!fight || b.at > fight.at) && !BW.inBattle) { Save.battle = takeBattle(b); put('battle', b); tell('battle'); } else if (fight && (!b || fight.at > b.at)) cloud.battle.push(fight);
    } catch (e) { /* the fight stays on this device */ }
  }
  addEventListener('visibilitychange', () => { if (document.hidden) { cloud.save.flush(); cloud.battle.flush(); } });
  addEventListener('pagehide', () => { cloud.save.flush(); cloud.battle.flush(); });
  addEventListener('storage', (e) => { if (e.key === KEY + ':save' && !BW.inBattle) { const d = mend(read('save')); if (d && d.at > Save.data.at) { Save.data = d; tell('other'); } } });

  /* ---------- what a save can do ---------- */
  const R = () => Save.data;
  Save.give = (id, n) => { const d = R(); if (!d.own[id]) d.news[id] = 1; d.own[id] = (d.own[id] || 0) + (n || 1); };
  Save.deck = () => R().decks.find((x) => x.id === R().active) || null;
  Save.limitOf = (id) => BW.copyLimit(BW.BY[id].alt || id);
  Save.extras = () => { const o = []; for (const id in R().own) { const x = R().own[id] - Save.limitOf(id); if (x > 0) o.push([id, x]); } return o; };
  BW.Save = Save; Save._ = { merge, mend, same, fresh };
})();
