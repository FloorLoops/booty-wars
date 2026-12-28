/* Booty Wars: every icon, drawn as one-colour shapes on a 24 by 24 square. */
(function () {
  const BW = window.BW;
  const P = {
    /* the six types */
    peach: '<path d="M12.4 7.2C9.6 4.9 3 6.3 3 13c0 5.2 4.3 8.4 9 8.4S21 18.2 21 13c0-6.6-6-8-8.6-5.8Z"/><path d="M12.3 8.2c-1.7 3.4-1.7 8.6-.2 12.4" fill="none" stroke="var(--cut,#1b0a0d)" stroke-width="1.6" stroke-linecap="round"/><path d="M12.6 6.6c.3-2.9 2.6-4.3 5.6-4-.3 2.9-2.7 4.5-5.6 4Z"/>',
    bubble: '<circle cx="8.6" cy="14.2" r="6.4"/><circle cx="16.8" cy="8.6" r="5"/><path d="M5.3 12.6c.6-1.6 1.7-2.5 3.2-2.8M14.4 7c.6-1 1.4-1.6 2.5-1.8" fill="none" stroke="var(--cut,#1b0a0d)" stroke-width="1.5" stroke-linecap="round"/>',
    pillow: '<path d="M3.2 4.4c2 .9 4 1.200 8.800 1.200s6.800-.3 8.800-1.200c-.7 2.400-1 4.600-1 7.600s.3 5.200 1 7.600c-2-.9-4-1.200-8.800-1.200s-6.800.3-8.800 1.200c.7-2.400 1-4.600 1-7.600s-.3-5.200-1-7.600Z"/><path d="M8 8.400 12 12l4-3.600M8 15.600 12 12l4 3.600" fill="none" stroke="var(--cut,#1b0a0d)" stroke-width="1.500" stroke-linecap="round"/>',
    steel: '<path d="M11.200 3.600C5.800 3.600 2.600 7 2.600 12s3.200 8.400 8.600 8.400Z"/><path d="M12.800 3.600c5.400 0 8.600 3.400 8.600 8.400s-3.200 8.400-8.600 8.400Z"/><circle cx="6.400" cy="8.600" r="1.100" fill="var(--cut,#1b0a0d)"/><circle cx="6.400" cy="15.400" r="1.100" fill="var(--cut,#1b0a0d)"/><circle cx="17.600" cy="8.600" r="1.100" fill="var(--cut,#1b0a0d)"/><circle cx="17.600" cy="15.400" r="1.100" fill="var(--cut,#1b0a0d)"/>',
    marble: '<path d="M4 3h16v3H4zM3.400 18.200h17.200V21.400H3.400z"/><path d="M6 6.800h12c-.8 3.400-.8 7.200 0 10.600H6c.8-3.400.8-7.200 0-10.600Z"/><path d="M9.600 8v8.400M12 8v8.400M14.400 8v8.400" stroke="var(--cut,#1b0a0d)" stroke-width="1.200"/>',
    granite: '<path d="M2 17.600 3.400 11l3.800-3.600 4 1.400 1.400 4.600-.8 5-3.400 1.800-4.600-.4Z"/><path d="m13.400 19.800.8-6.200 2-5 2.800-.8 2.600 4 .6 5.600-2.400 2.600Z"/><path d="M12.400 7.200 14.600 4l2.200 1-1.800 3.400Z"/>',
    moon: '<circle cx="12" cy="12" r="9.400"/><path d="M12 3.800c-1.900 5-1.900 11.400 0 16.400" fill="none" stroke="var(--cut,#1b0a0d)" stroke-width="1.700" stroke-linecap="round"/><circle cx="7.200" cy="9" r="1.300" fill="var(--cut,#1b0a0d)" fill-opacity=".55"/><circle cx="16.800" cy="14.400" r="1.600" fill="var(--cut,#1b0a0d)" fill-opacity=".55"/><circle cx="15.600" cy="8" r=".9" fill="var(--cut,#1b0a0d)" fill-opacity=".55"/>',
    /* keywords and states */
    strut: '<path d="M4 4.600 12.600 12 4 19.400V4.600ZM12.400 4.600 21 12l-8.600 7.400V4.600Z"/>',
    wide: '<path d="M2 8.400h20v5H2zM4 14.800h3.400v5H4zM16.600 14.800H20v5h-3.400zM5 4h14v3H5z"/>',
    slink: '<path d="M18.600 5.400c-3-2.600-10-2-10 2 0 4.600 8.400 3 8.400 7.600 0 4-7.400 5-11.600 1.800" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/>',
    sting: '<path d="M4 20 15.200 8.800M14 3.600l6.400 6.400-7.400.8Z" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>',
    comfort: '<path d="M12 20.600C5.400 16 2.600 12.800 2.600 9a4.900 4.900 0 0 1 9.400-2 4.900 4.900 0 0 1 9.400 2c0 3.800-2.800 7-9.400 11.600Z"/>',
    padded: '<path d="M12 2.400 21.600 12 12 21.600 2.400 12Z"/><path d="M7.200 7.200 16.800 16.800M16.800 7.200 7.200 16.800" stroke="var(--cut,#1b0a0d)" stroke-width="1.500"/>',
    seat: '<path d="M6 2.600h3v8.800h9.600c1.200 0 2 .8 2 2v2.200H6Z"/><path d="M6 16.800h3v4.600H6zM17.600 16.800h3v4.600h-3z"/>',
    item: '<path d="M4 8.600h16l-1.400 11.800H5.400Z"/><path d="M8.400 8.200V6.600a3.600 3.600 0 0 1 7.200 0v1.600" fill="none" stroke="currentColor" stroke-width="2.200"/>',
    /* the table */
    life: '<path d="M4.600 3.200h14.800v9.200H4.600z"/><path d="M2.400 13.400h19.200v4.200H2.400zM4.400 18.600h3v2.800h-3zM16.600 18.600h3v2.800h-3z"/>',
    soft: '<path d="M12 2.600c4 5 6.600 8.200 6.600 11.800a6.600 6.600 0 0 1-13.200 0c0-3.600 2.600-6.800 6.600-11.800Z"/>',
    firm: '<path d="m12 2.600 8.200 4.700v9.400L12 21.400l-8.200-4.700V7.300Z"/>',
    any: '<path d="m12 2.400 2.800 6.400 7 .7-5.300 4.600 1.600 6.900L12 17.400 5.900 21l1.600-6.900L2.200 9.500l7-.7Z"/>',
    hand: '<rect x="3" y="6.500" width="9" height="13" rx="1.600" transform="rotate(-12 7.500 13)"/><rect x="11.500" y="6" width="9" height="13" rx="1.600" transform="rotate(12 16 12.500)"/>',
    slap: '<path d="M8.200 21.400c-1.700-1.100-3.500-3.900-4.900-6.300-.7-1.200.9-2.500 2-1.500l1.700 1.600V6.200c0-1.700 2.300-1.700 2.400 0l.3 4.600.3-6.500c.1-1.600 2.400-1.600 2.400 0l.1 6.500.9-5.800c.2-1.500 2.400-1.300 2.300.3l-.6 6.300 1.200-3.500c.5-1.400 2.400-.8 2.200.6-.5 3.100-.9 6.300-2.200 8.900-.8 1.600-1.600 2.800-2.300 3.800Z"/><path d="M20.600 3.200l1.600-1.600M18.200 2.400l.3-1.600M21.300 5.800l1.600-.1" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/>',
    deck: '<path d="M6.600 2.600h12c1 0 1.800.8 1.800 1.800V17h-2V5.400c0-.4-.3-.8-.8-.8H6.600Z"/><rect x="3.600" y="6" width="13" height="15.400" rx="1.800"/>',
    attack: '<path d="M20.600 3.400 9 15l-1-1L18.400 2.800ZM4 12.600 11.400 20l-1.600 1.600-2.600-2.600-3.400 2.600-1.400-1.400L5 16.800l-2.600-2.600Z"/>',
    trap: '<path d="M2.4 13.6a9.6 8.4 0 0 1 19.2 0l-2.600.2-1.200-2.400-1.600 3-1.800-3.800L12 14.400 9.600 10.600 7.800 14.400l-1.600-3L5 13.800Z"/><path d="M2.400 15.400h19.200c-.4 3-2 4.800-4.200 5.800H6.600c-2.200-1-3.800-2.800-4.200-5.800Z"/>',
    stad: '<path d="M2.400 20.600V9.400l4.600 2V6l5 3 5-3v5.400l4.600-2v11.200Z"/>',
    spell: '<path d="M12 1.800 14 9l7.200 2-7.200 2-2 7.200L10 13l-7.200-2L10 9Z"/><circle cx="19" cy="18.600" r="2"/>',
    fuse: '<circle cx="8.400" cy="12" r="6.400"/><circle cx="15.600" cy="12" r="6.400" fill-opacity=".62"/>',
    /* navigation */
    home: '<path d="M6 21V8.600C6 5 8.400 2.600 12 2.600S18 5 18 8.600V21h-3v-3.400H9V21Zm3-6.400h6v-3.200H9Z"/><path d="M2.600 12.400h2.600V21H2.600zM18.800 12.400h2.600V21h-2.600z"/>',
    cards: '<rect x="2.800" y="3" width="8" height="8" rx="1.400"/><rect x="13.200" y="3" width="8" height="8" rx="1.400"/><rect x="2.800" y="13" width="8" height="8" rx="1.400"/><rect x="13.200" y="13" width="8" height="8" rx="1.400"/>',
    packs: '<path d="M4 5.600 5.800 3l1.700 2 1.700-2 1.700 2 1.700-2 1.700 2 1.700-2 1.700 2L20 3v18H4Z"/><circle cx="10" cy="13.600" r="3" fill="var(--cut,#1b0a0d)"/><circle cx="14.200" cy="13.600" r="3" fill="var(--cut,#1b0a0d)"/>',
    options: '<path d="M3 6h9M17 6h4M3 12h3M11 12h10M3 18h11M19 18h2" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><circle cx="14.500" cy="6" r="2.600"/><circle cx="8.500" cy="12" r="2.600"/><circle cx="16.500" cy="18" r="2.600"/>',
    coin: '<circle cx="12" cy="12" r="10"/><circle cx="9.400" cy="12.400" r="3.500" fill="var(--cut,#1b0a0d)"/><circle cx="14.600" cy="12.400" r="3.500" fill="var(--cut,#1b0a0d)"/>',
    menu: '<path d="M4 6.600h16M4 12h16M4 17.400h16" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
    turn: '<path d="M4 8.400C6 5 9 3.600 12 3.600c4.600 0 8.400 3.600 8.400 8.200M20 15.600c-2 3.400-5 4.800-8 4.800-4.600 0-8.400-3.600-8.400-8.200" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M3.200 3.200v6h6ZM20.800 20.800v-6h-6Z"/>',
    back: '<path d="M14.800 4.600 7.400 12l7.400 7.400" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
    next: '<path d="M9.200 4.600 16.600 12l-7.400 7.400" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
    close: '<path d="m5.600 5.600 12.800 12.800M18.400 5.600 5.600 18.400" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/>',
    eye: '<path d="M1.800 12C4.400 7.400 7.900 5.200 12 5.200s7.600 2.200 10.200 6.800c-2.600 4.600-6.100 6.800-10.200 6.800S4.400 16.600 1.800 12Z"/><circle cx="12" cy="12" r="3.200" fill="var(--cut,#1b0a0d)"/>',
    lock: '<path d="M5 10.400h14V21H5z"/><path d="M8 10.400V7.600a4 4 0 0 1 8 0v2.800" fill="none" stroke="currentColor" stroke-width="2.400"/>',
    check: '<path d="m4.600 12.800 5 5L19.600 6.600" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    crown: '<path d="M3 7.400 7.600 11 12 4.400 16.400 11 21 7.400 19.200 17H4.800ZM4.800 18.400h14.400v2.400H4.800z"/>',
    sound: '<path d="M3 9h4l5-4.400v14.800L7 15H3Z"/><path d="M15.400 8.600a5 5 0 0 1 0 6.800M18.200 6a8.600 8.600 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    mute: '<path d="M3 9h4l5-4.400v14.800L7 15H3Z"/><path d="m15.400 9.200 5.600 5.600M21 9.200l-5.600 5.600" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  };
  const icon = (n, cls) => `<svg class="i ${cls || ''}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${P[n] || ''}</svg>`;
  const ic = (n, cls) => BW.UI.h('span.ic' + (cls ? '.' + cls : ''), { svg: icon(n), 'aria-hidden': 'true' });
  Object.assign(BW.UI, { icon, ic, ICONS: P });
})();
