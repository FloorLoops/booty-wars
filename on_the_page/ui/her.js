/* Booty Wars: Strixa's face and voice on the mark-up page. Nothing here touches her body.
   Three buttons say a line the way the game will (played, attacks, defends). The face row shows each face on the card.
   Faces come from art/f/<id>.webp, eight squares, four across; <id>m.webp says how much of each square lies over the painting.
   The back has no face row until its painting is final, because the faces are fitted to the painting. */
(function () {
  const BW = window.BW, { h, calm } = BW.UI, BOX = { sx01: [0.34681, 0.06985, 0.29984] }, CELL = ['smug', 'sultry', 'giggle', 'gasp', 'angry', 'bored', 'blink', 'talk'];
  const ROW = [['base', 'Base'], ['smug', 'Smug'], ['sultry', 'Sultry'], ['giggle', 'Giggling'], ['gasp', 'Surprised'], ['angry', 'Angry'], ['bored', 'Fed up']];
  const ACTS = [['play', 'Played'], ['hit', 'Attacks'], ['guard', 'Defends']], FACE = { play1: 'sultry', play2: 'smug', play3: 'sultry', hit1: 'smug', hit2: 'smug', hit3: 'giggle', guard1: 'sultry', guard2: 'angry', guard3: 'smug' };
  const N = 448, load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  let el = null, img = null, id = '', art = null, cv = null, worn = 'base', voice = null, clock = 0, bag = {}, turn = 0, back = 0;

  function sheet(k) { // the painted faces, and the two masks as see-through layers
    if (art && art.id === k) return art.p; const p = Promise.all([load(`art/f/${k}.webp`), load(`art/f/${k}m.webp`)]).then(([f, m]) => {
      const c = document.createElement('canvas'); c.width = m.naturalWidth; c.height = m.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0); const d = g.getImageData(0, 0, c.width, c.height);
      for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = d.data[i]; g.putImageData(d, 0, 0); return { f, m: c };
    }); art = { id: k, p }; return p;
  }
  function cut(A, name) { const i = CELL.indexOf(name), c = document.createElement('canvas'), g = c.getContext('2d'), lay = (p) => { const s = p.width / 4; g.drawImage(p, (i % 4) * s, (i >> 2) * s, s, s, 0, 0, N, N); }; c.width = c.height = N; lay(A.f); g.globalCompositeOperation = 'destination-in'; lay(A.m); return c; }
  function fit() { // over her painted face, however the card crops the painting
    if (!cv || !img || !img.naturalWidth) return; const W = img.clientWidth, H = img.clientHeight, r = img.naturalWidth / img.naturalHeight, w = Math.max(W, H * r), hh = w / r, p = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100), [x, y, s] = BOX[id];
    cv.style.left = img.offsetLeft + (W - w) * p[0] + x * w + 'px'; cv.style.top = img.offsetTop + (H - hh) * p[1] + y * w + 'px'; cv.style.width = cv.style.height = s * w + 'px';
  }
  const see = new ResizeObserver(fit);
  async function wear(name, lips) {
    worn = name; marks(); if (!BOX[id] || !img) return; const my = ++turn, mine = img; let A; try { A = await sheet(id); } catch (e) { return; } if (my !== turn || mine !== img) return;
    if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = N; cv.className = 'her-face'; cv.setAttribute('aria-hidden', 'true'); img.after(cv); see.observe(img); if (!img.complete) img.addEventListener('load', fit, { once: true }); }
    fit(); const g = cv.getContext('2d'), look = name === 'base' ? null : cut(A, name), open = lips ? cut(A, 'talk') : null; clearInterval(clock);
    const draw = (k) => { g.clearRect(0, 0, N, N); if (look) g.drawImage(look, 0, 0); if (open && k > 0) { g.globalAlpha = k; g.drawImage(open, 0, 0); g.globalAlpha = 1; } }; draw(0);
    if (open && !calm()) clock = setInterval(() => { const v = voice; if (!v || v.paused) return draw(0); const i = Math.floor((v.currentTime - lips[1]) * 24); draw(i < 0 || i >= lips[2].length ? 0 : Math.min(1, (+lips[2][i] / 9) * 1.2)); }, 42);
  }
  function hush() { clearInterval(clock); clearTimeout(back); if (voice) { voice.pause(); voice = null; } if (el) { el.line.textContent = ''; el.box.querySelectorAll('[data-act]').forEach((b) => b.setAttribute('aria-pressed', 'false')); } }
  function act(what, b) {
    hush(); let left = bag[what]; if (!left || !left.length) left = bag[what] = [1, 2, 3].sort(() => Math.random() - 0.5); const name = what + left.pop(), L = BW.LINES[name]; b.setAttribute('aria-pressed', 'true'); el.line.textContent = L[3];
    const v = (voice = new Audio(`voice/s/${name}.mp3`)), end = () => { if (voice !== v) return; clearTimeout(back); back = setTimeout(() => { if (voice === v) { hush(); wear('base'); } }, 900); };
    v.addEventListener('ended', end); v.addEventListener('error', () => { clearTimeout(back); back = setTimeout(end, 2600); }); v.play().catch(() => { back = setTimeout(end, 2600); }); wear(FACE[name], L);
  }
  function marks() { if (el) el.row.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.face === worn))); }
  function build(box) {
    const line = h('p.her-line', { role: 'status' }), row = h('div.her-row', { role: 'group', 'aria-label': 'Her face' }, ROW.map(([k, n]) => h('button.rv-chip', { type: 'button', 'data-face': k, 'aria-pressed': String(k === 'base'), onclick: () => { hush(); wear(k); } }, n)));
    box.append(h('div.her-acts', { role: 'group', 'aria-label': 'What she says' }, ACTS.map(([k, n]) => h('button.btn.plain', { type: 'button', 'data-act': k, 'aria-pressed': 'false', onclick: (e) => act(k, e.currentTarget) }, n))), line, row); el = { box, line, row };
  }
  /* show(box, picture, id): called each time a card is drawn. Any other card, and turning her over, ends what she was saying. */
  function show(box, picture, k) { leave(); const her = k === 'sx01' || k === 'sx01b'; box.hidden = !her; if (!her) return; if (!el) build(box); img = picture; id = k; el.row.querySelectorAll('button').forEach((b) => { b.disabled = !BOX[k]; }); marks(); }
  function leave() { turn++; hush(); see.disconnect(); if (cv) cv.remove(); cv = img = null; id = ''; worn = 'base'; }
  addEventListener('visibilitychange', () => { if (document.hidden && voice) { hush(); wear('base'); } });
  BW.Her = { show, leave, act, wear, _: () => ({ worn, id, talking: !!voice && !voice.paused, face: cv }) };
})();
