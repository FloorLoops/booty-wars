/* Booty Wars: small helpers every screen uses. */
(function () {
  const BW = window.BW;

  /* h('button.btn.go', { onclick, 'aria-label': 'x' }, 'text', child)  Text is always set as text, never as markup. */
  function h(tag, props) {
    const [name, ...cls] = tag.split('.'), el = document.createElement(name || 'div');
    if (cls.length) el.className = cls.join(' ');
    for (const k in props || {}) {
      const v = props[k]; if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className += (el.className ? ' ' : '') + v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'svg') el.innerHTML = v; // only ever our own icons
      else if (k in el && typeof v !== 'string' && k !== 'list') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) kid.forEach((k) => add(el, k));
    else el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  const $ = (q, el) => (el || document).querySelector(q);
  const $$ = (q, el) => Array.from((el || document).querySelectorAll(q));
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* Reduced motion: the device's setting always wins; Options can also ask for it. */
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const calm = () => mq.matches || (BW.Save && BW.Save.data && BW.Save.data.set.calm);
  const showCalm = () => document.documentElement.classList.toggle('calm', !!calm());
  if (mq.addEventListener) mq.addEventListener('change', showCalm);

  const pace = () => (BW.Save && BW.Save.data && BW.Save.data.set.quick ? 0.45 : 1) * (window.__pace === undefined ? 1 : window.__pace);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * pace()));

  /* A panel over the page. Returns close(). Escape and the dimmed ground close it unless hold is set. */
  const open = [];
  function sheet(content, o) {
    o = o || {};
    const back = document.activeElement;
    const box = h('div.sheet' + (o.cls ? '.' + o.cls : ''), { role: 'dialog', 'aria-modal': 'true', 'aria-label': o.label || 'Panel', tabindex: '-1' }, content);
    const veil = h('div.veil' + (o.top ? '.top' : ''), { onclick: (e) => { if (e.target === veil && !o.hold) close(); } }, box);
    function close(quiet) {
      const at = open.indexOf(me); if (at < 0) return; open.splice(at, 1);
      veil.remove(); if (!open.length) document.body.classList.remove('locked');
      if (back && back.isConnected) back.focus({ preventScroll: true });
      if (o.onclose && !quiet) o.onclose();
    }
    const me = { close, hold: o.hold, box };
    open.push(me); document.body.append(veil); document.body.classList.add('locked');
    box.focus({ preventScroll: true });
    return close;
  }
  const closeAll = () => { while (open.length) open[open.length - 1].close(true); };
  addEventListener('keydown', (e) => {
    const t = open[open.length - 1]; if (!t) return;
    if (e.key === 'Escape' && !t.hold) { e.stopPropagation(); t.close(); }
    if (e.key === 'Tab') { // keep the focus inside
      const f = $$('button:not([disabled]),input,select,textarea,a[href],[tabindex="0"]', t.box).filter((x) => x.offsetParent); if (!f.length) { e.preventDefault(); return; }
      const first = f[0], last = f[f.length - 1], a = document.activeElement;
      if (e.shiftKey && (a === first || a === t.box)) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    }
  }, true);

  let toastBox, toastT;
  function toast(text) {
    if (!toastBox) { toastBox = h('div.toast', { role: 'status' }); document.body.append(toastBox); }
    toastBox.textContent = text; toastBox.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastBox.classList.remove('on'), 2600);
  }

  /* A button that asks for a second press before it does something you cannot take back. */
  function sure(label, again, fn, cls) {
    let t; const b = h('button.btn.' + (cls || 'plain'), { onclick: () => { if (t) { clearTimeout(t); t = 0; fn(); } else { b.textContent = again; b.classList.add('warn'); t = setTimeout(() => { t = 0; b.textContent = label; b.classList.remove('warn'); }, 3500); } } }, label);
    return b;
  }

  BW.UI = { h, $, $$, plural, clamp, calm, showCalm, wait, pace, sheet, closeAll, sheets: open, toast, sure };
})();
