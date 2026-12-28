/* Booty Wars: starting up, moving between screens, and the bar at the bottom. */
(function () {
  const BW = window.BW, U = BW.UI, { h, ic, $ } = U, { Screens, Save, Battle } = BW;
  const root = document.getElementById('app');
  const VIEWS = { home: Screens.home, campaign: Screens.campaign, versus: Screens.versus, packs: Screens.packs, cards: Screens.cards, decks: Screens.decks, deck: Screens.deck, options: Screens.options, rules: Screens.rules, battle: Battle.screen };
  const NAV = [['home', 'home', 'Home'], ['cards', 'cards', 'Cards'], ['decks', 'deck', 'Decks'], ['packs', 'packs', 'Packs'], ['options', 'options', 'Options']];
  let now = 'home', ready = false;

  function draw(keepScroll) {
    if (!ready) return; const y = scrollY; let name = now;
    if (!Save.data.starter) name = 'start'; if (name !== 'battle' && BW.inBattle) { BW.Battle.leave(name); return; }
    const view = name === 'start' ? Screens.start() : (VIEWS[name] || Screens.home)();
    const fight = name === 'battle' && view.classList.contains('bt'); document.body.classList.toggle('fighting', fight);
    const bar = name === 'start' || fight ? null : h('nav.nav', { 'aria-label': 'Main' }, NAV.map(([n, i, t]) => h('button' + (n === name || (n === 'decks' && name === 'deck') || (n === 'home' && ['campaign', 'versus', 'rules'].includes(name)) ? '.on' : ''), { 'aria-current': n === name ? 'page' : null, onclick: () => go(n) }, ic(i), h('span', {}, t), n === 'packs' && Save.data.packs ? h('b.dot', { 'aria-label': `${Save.data.packs} to open` }, Save.data.packs) : null)));
    root.replaceChildren(...[view, bar].filter(Boolean)); scrollTo(0, keepScroll ? y : 0);
  }
  function go(name) { if (name === now && ('#' + name === location.hash || name === 'home')) { draw(); return; } now = name; const want = name === 'home' ? '' : '#' + name; if (location.hash !== want && !(name === 'home' && !location.hash)) location.hash = want || '#home'; else draw(); }
  addEventListener('hashchange', () => { const n = location.hash.slice(1) || 'home'; if (!VIEWS[n]) return; if (U.sheets.length && n !== now) U.closeAll(); now = n; draw(); });
  Object.assign(BW, { go, redraw: () => draw(true) });

  Save.onchange((what) => {
    if (!ready) return; const s = $('#save-state'); if (s) { const st = Save.status(); s.textContent = st.t; s.classList.toggle('bad', !st.ok); }
    if (BW.inBattle || U.sheets.length) return;
    if (what === 'loaded' || what === 'battle') draw(true); if (what === 'other') { draw(true); U.toast('Picked up from your other device.'); }
  });
  addEventListener('error', (e) => { console.error(e.message); });

  async function boot(kept) {
    const note = $('#boot p'); const slow = setTimeout(() => { if (note) note.textContent = 'Looking for your saved game.'; }, 1200);
    await Save.init(); clearTimeout(slow); U.showCalm(); ready = true;
    now = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'home'; if (now === 'battle' && !Save.battle) now = 'home'; if (kept && kept.view && VIEWS[kept.view] && !location.hash) now = kept.view;
    draw();
  }
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ view: now }));
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
})();
