/* Booty Wars: touch a painting and the body in it answers.
   ui/flesh.js works out how the body moves; this file is the hands and the eyes: what your finger did, and drawing the result.
   Every painting has a cut-out (art/m/<id>.webp) that says, pixel by pixel, what can move and what stands in front. So when a cheek swings, the wall behind it, the
   belt on it and the man standing in front of it stay exactly where they were painted; the sliver it uncovers is filled in with what is around it.
   One hidden WebGL canvas draws for every card on the page; the picture is copied onto a canvas laid over the card's own <img>, and removed when things settle.

   tap    one touch: a dent under the finger, a jiggle, and only in the piece that was touched
   press  hold and drag: it stretches with you; let go and it snaps back
   slap   a quick flick, or a second tap. The faster the flick, the harder the slap
   live   a painting with a "live" entry in paintings.js never quite holds still
   With reduced motion on, nothing moves: the painting lights up where you touched, once. */
(function () {
  const BW = window.BW, U = BW.UI, L = BW.Flesh, clamp = U.clamp, MAX = 8, TAU = 6.2832, { CHEEK, THIGH, DRAPE, KIT, BOSOM } = L, soft = (q) => q === CHEEK || q === BOSOM;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- what a painting is made of ---------- */
  const known = new Map();
  function parts(id) {
    let F = known.get(id); if (F) return F; const S = BW.FLESH && BW.FLESH[id];
    if (S) F = { tone: S.f[0], bare: S.f[1], spice: S.f[2], big: S.big, firm: S.firm, perk: S.perk, wet: S.wet, dance: S.dance, cold: S.cold, z: S.z.map((a) => ({ q: a[0], mat: L.MATS[a[1]] || L.MATS.cloth, name: a[1], x: a[2], y: a[3], R: a[4], own: a[5] })) };
    else F = { tone: 0.4, bare: 0, spice: 0.3, z: BW.PAINT[id].c.map((c) => ({ q: CHEEK, mat: L.MATS.cloth, name: 'cloth', x: c[0], y: c[1], R: c[2], own: [] })) };
    F.soft = F.z.map((z, i) => i).filter((i) => soft(F.z[i].q)); if (!F.soft.length) F.soft = [0]; known.set(id, F); return F;
  }

  /* ---------- the painter ---------- */
  const VS = `#version 300 es
    in vec2 r; uniform vec4 crop; out vec2 v; void main(){ v = r*crop.zw + crop.xy; gl_Position = vec4(r.x*2.-1., 1.-r.y*2., 0., 1.); }`;
  const FS = `#version 300 es
    precision highp float; precision highp sampler2D;
    in vec2 v; out vec4 o; uniform float tall, now; uniform vec4 box; uniform vec2 net;
    uniform sampler2D T;  /* the painting */  uniform sampler2D M;  /* the cut-out. r: can move  g: stands in front  b: can move, with the part hidden behind the green */
    uniform sampler2D N;  /* the net of points: across, down, bulge, flush */  uniform sampler2D K, S; /* what is behind, and the body itself, for filling slivers */
    uniform vec2 sun; uniform vec4 look; /* shine, glints, grain, size of a cheek */  uniform int pn; uniform vec4 pa[${MAX}]; uniform vec4 pb[${MAX}]; /* solid pieces: x, y, radius, ring   light: how far it has run */
    #ifdef LIVE
    uniform int sn; uniform vec4 sa[${MAX}]; uniform vec4 sb[${MAX}]; uniform int gn; uniform vec4 ga[${MAX}]; uniform vec4 gb[${MAX}];
    #endif
    #ifdef FILM /* she is filmed: V is this moment of it, D where every spot of the painting has drifted to, A her faces, B how much of each lies over the painting */
    uniform sampler2D V, D, A, B; uniform vec4 fb, fw; uniform vec2 fm; uniform float fo; /* face: x, y, size, there or not   from, to, how far, lids   mouth */
    vec2 dr(vec2 p){ return texture(D, vec2(p.x, p.y/tall)).xy*fo; }
    vec3 lay(vec3 c, float n, vec2 f, float k){ if (n < 0. || k <= 0.) return c; vec2 g = (vec2(mod(n, 4.), floor(n/4.)) + clamp(f, .004, .996))/vec2(4., 2.); return mix(c, textureLod(A, g, 0.).rgb, textureLod(B, g, 0.).r*k); }
    vec3 pic(vec2 q, vec2 here){ vec2 u = vec2(here.x, here.y/tall); vec3 c = fo > .5 ? textureLod(V, u, 0.).rgb : textureLod(T, u, 0.).rgb; vec2 f = (q - fb.xy)/fb.z; if (fb.w > .5 && f.x > 0. && f.y > 0. && f.x < 1. && f.y < 1.) { c = mix(lay(c, fw.x, f, 1.), lay(c, fw.y, f, 1.), fw.z); c = lay(c, 6., f, fw.w); c = lay(c, 7., f, fm.x); } return c; }
    #define PIC(q) pic(q, (q) + dr(q))
    #else
    #define PIC(q) texture(T, vec2((q).x, (q).y/tall)).rgb
    #endif
    float hash(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7)))*43758.5453); }
    vec4 at(vec2 p){ /* the net between its points, smooth as skin */
      vec2 g = (p - box.xy)/box.zw; if (g.x < -1. || g.y < -1. || g.x > net.x || g.y > net.y) return vec4(0.);
      vec2 i = floor(g), f = g - i, e = 1. - f, w0 = e*e*e/6., w1 = (4. - 6.*f*f + 3.*f*f*f)/6., w3 = f*f*f/6., w2 = 1. - w0 - w1 - w3, a = w0 + w1, b = w2 + w3, x = (i - .5 + w1/a)/net, y = (i + 1.5 + w3/b)/net;
      return (texture(N, x)*a.x + texture(N, vec2(y.x, x.y))*b.x)*a.y + (texture(N, vec2(x.x, y.y))*a.x + texture(N, y)*b.x)*b.y; }
    vec3 fill(sampler2D s, vec2 u){ vec4 c = vec4(0.); for (float l = 0.; l < 8.; l += 1.) { c = textureLod(s, u, l); if (c.a > .3) break; } return c.rgb/max(c.a, .001); }
    void main(){
      vec2 p = vec2(v.x, v.y*tall), P = p; vec2 u0 = v; vec3 lamp = vec3(0.);
      #ifdef FILM
      p = P - dr(P); p = P - dr(p); /* from here on p is the spot on the painting that is under this pixel now */
      #endif
      vec2 s = vec2(p.x, p.y/tall); vec3 mp = texture(M, s).rgb;
      #ifdef LIVE
      { vec2 off = vec2(0.); for (int i=0;i<${MAX};i++){ if(i>=sn) break; vec2 g = (p - sa[i].xy)/sa[i].zw; float u = dot(g,g); if(u<1.){ float w = (1.-u)*(1.-u); vec2 q = p - sb[i].xy; off += vec2(q.y,-q.x)*sb[i].z*w; off.y -= sb[i].w*w; } }
        off *= 1. - smoothstep(.0, .5, mp.b); vec2 a = p + off; float hid = smoothstep(.1, .6, texture(M, vec2(a.x, a.y/tall)).b); u0 = vec2(a.x, a.y/tall); u0 = mix(u0, v, hid);
        for (int i=0;i<${MAX};i++){ if(i>=gn) break; vec2 g = p - ga[i].xy; lamp += gb[i].rgb*ga[i].w*exp(-dot(g,g)/(ga[i].z*ga[i].z)); } }
      #endif
      #ifdef FILM
      vec3 still = pic(p, P);
      #else
      vec3 still = texture(T, u0).rgb;
      #endif
      vec3 col = still; vec4 m = at(p); float busy = dot(abs(m), vec4(400., 400., 12., 40.));
      vec2 q = p - m.xy; vec4 n = m;
      if (busy > .001) {
        n = at(q); q = p - n.xy; n = at(q); q = p - n.xy; n = at(q); q = p - n.xy; vec2 w = vec2(q.x, q.y/tall); vec3 mq = texture(M, w).rgb; float R = look.w, e = R*.11;
        vec2 tip = vec2(at(q + vec2(e,0.)).z - at(q - vec2(e,0.)).z, at(q + vec2(0.,e)).z - at(q - vec2(0.,e)).z)*R/(2.*e); /* which way the surface leans */
        vec3 back = mix(still, fill(K, s), smoothstep(.04, .5, mp.b)), skin = PIC(q); skin = mix(fill(S, w), skin, smoothstep(.5, .9, mq.r/max(mq.b, .02)));
        float hi = smoothstep(.42, .95, dot(skin, vec3(.35,.5,.15))), lean = clamp(-dot(tip, sun)*.15*look.x, -.32, .4); skin *= 1. + lean*(1. + hi*.9);
        if (look.y > 0.) { vec2 z = q/look.z; z.y *= 1.5; float row = floor(z.y); z.x += .5*mod(row, 2.); vec2 id = vec2(floor(z.x), row), c = fract(z) - vec2(.5, 0.); float k = hash(id)*6.283, one = smoothstep(1., .55, 4.4*c.x*c.x + c.y*c.y*c.y), l = dot(tip*.55 + n.xy/R*2.2, vec2(cos(k), sin(k))); skin += (skin*.9 + vec3(.16,.15,.13))*look.y*one*smoothstep(.16, .6, l); }
        skin = mix(skin, skin*vec3(1.14,.76,.74) + vec3(.045,0.,.004), clamp(n.w*.62, 0., .8));
        float go = smoothstep(.00012, .0011, length(n.xy) + length(m.xy)); col = mix(mix(back, skin, mq.b), still, mp.g); col = mix(mix(still, still*(1. + lean*mp.r*(1.-mp.g)), 1.), col, go); if (go < .5 && n.w > .01) col = mix(col, mix(col, col*vec3(1.14,.76,.74) + vec3(.045,0.,.004), clamp(n.w*.62, 0., .8)*mp.r*(1.-mp.g)), 1. - go);
      }
      for (int i=0;i<${MAX};i++){ if(i>=pn) break; vec2 g = q - pa[i].xy; float d = length(g)/pa[i].z; if (d > 1.25 || pa[i].w < .004) continue; float in_ = smoothstep(1.06, .94, d)*mp.r*(1.-mp.g); /* struck metal: the reflections shiver, and a band of light runs across */
        vec2 j = g/pa[i].z*sin(d*17. - now*150.)*pa[i].w*.0042; vec3 k = PIC(q + j); float band = exp(-pow((g.x + g.y*.45)/pa[i].z*1.1 - pb[i].x, 2.)*22.)*pa[i].w; col = mix(col, k*(1. + band*.55) + band*vec3(.24,.22,.18), in_*min(1., pa[i].w*3.)); }
      o = vec4(col + lamp*(.35 + col), 1.);
    }`;
  /* once for each painting: the background and the body, each alone, small, with softer and softer copies to fill slivers from */
  const FILL = `#version 300 es
    precision highp float; in vec2 v; out vec4 o; uniform sampler2D T, M; uniform float body; void main(){ vec3 m = texture(M, v).rgb; float w = body > .5 ? smoothstep(.75, 1., m.r) : (1. - smoothstep(0., .08, m.b))*(1. - smoothstep(0., .2, m.g)); o = vec4(texture(T, v).rgb*w, w); }`;
  let gl = null, cv = null, dead = false, prog = {}, loc = null, quad = null, fbo = null; const tex = new Map(), cuts = new Map();
  function start() {
    if (gl || dead) return gl;
    try {
      cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2');
      const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const make = (fs) => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'r'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); const l = {}, n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(pr, i).name; l[u.replace('[0]', '')] = gl.getUniformLocation(pr, u); } return { pr, l }; };
      const src = { plain: FS, live: FS.replace('precision highp float;', '#define LIVE\n    precision highp float;'), film: FS.replace('precision highp float;', '#define FILM\n    precision highp float;'), fill: FILL }; prog = { now: '', use(k) { if (!this[k]) this[k] = make(src[k]); if (this.now !== k) { gl.useProgram(this[k].pr); this.now = k; const l = this[k].l; ['T', 'M', 'N', 'K', 'S', 'V', 'D', 'A', 'B'].forEach((s, i) => { if (l[s] !== undefined) gl.uniform1i(l[s], i); }); } loc = this[k].l; } };
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); fbo = gl.createFramebuffer(); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); prog.use('plain');
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; tex.clear(); live.forEach((m) => { m.net = null; if (m.film) m.film.V = m.film.D = m.film.A = null; }); dead = true; setTimeout(() => { dead = false; }, 1500); });
    } catch (e) { if (window.__bounceLog) window.__bounceLog(e); gl = null; dead = true; }
    return gl;
  }
  function sheet(unit, mip) { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return x; }
  const bind = (unit, x) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); };
  /* The cut-out of a painting, fetched as soon as the painting is on the page, so the first touch does not wait for it. */
  function cutout(id) { let c = cuts.get(id); if (!c) { c = new Image(); c.decoding = 'async'; c.src = `art/m/${id}.webp`; c.onload = go; c.onerror = () => { c.lost = true; go(); }; cuts.set(id, c); } return c; }
  function pictures(img, id) {
    const key = img.currentSrc || img.src; let x = tex.get(key); if (x) { tex.delete(key); tex.set(key, x); ['T', 'M', 0, 'K', 'S'].forEach((n, i) => { if (n) bind(i, x[n]); }); return x; }
    if (tex.size >= 5) { const [k, old] = tex.entries().next().value; for (const n of ['T', 'M', 'K', 'S']) gl.deleteTexture(old[n]); tex.delete(k); }
    x = { T: sheet(0) }; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); x.M = sheet(1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cutout(id));
    const w = 256, h = Math.round((256 * img.naturalHeight) / img.naturalWidth); prog.use('fill'); gl.uniform4f(loc.crop, 0, 1, 1, -1); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND);
    for (const [n, unit, body] of [['K', 3, 0], ['S', 4, 1]]) { x[n] = sheet(unit, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x[n], 0); gl.uniform1f(loc.body, body); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); for (const [n, unit] of [['K', 3], ['S', 4]]) { bind(unit, x[n]); gl.generateMipmap(gl.TEXTURE_2D); } tex.set(key, x); return x;
  }

  /* ---------- one painting on the move ---------- */
  const live = new Map(); // img -> its movement
  let raf = 0;
  function cropOf(img) { // which part of the painting the <img> shows, following object-fit and object-position
    const w = img.clientWidth || 1, h = img.clientHeight || 1, W = img.naturalWidth || 1, HH = img.naturalHeight || 1, st = getComputedStyle(img); if (st.objectFit !== 'cover') return [0, 0, 1, 1];
    const s = Math.max(w / W, h / HH), fw = w / (W * s), fh = h / (HH * s), pos = st.objectPosition.split(' ').map((x) => parseFloat(x) / 100); return [(1 - fw) * (isNaN(pos[0]) ? 0.5 : pos[0]), (1 - fh) * (isNaN(pos[1]) ? 0.5 : pos[1]), fw, fh];
  }
  /* Where on the painting a touch landed, as fractions of the whole painting. */
  function spot(img, x, y) { const r = img.getBoundingClientRect(), c = cropOf(img); return [c[0] + ((x - r.left) / r.width) * c[2], c[1] + ((y - r.top) / r.height) * c[3]]; }
  /* While the film runs she has breathed a little away from where she was painted: which spot of the painting is under this one now? */
  function settle(img, [x, y]) { const m = live.get(img), F = m && m.film; if (!F || !F.on) return [x, y]; let a = x, b = y; for (let i = 0; i < 2; i++) { const d = drift(F, a, b); a = x - d[0]; b = y - d[1] / m.tall; } return [a, b]; }
  function drift(F, x, y) { const [w, h] = F.d.g, u = clamp(x * w - 0.5, 0, w - 1.001), v = clamp(y * h - 0.5, 0, h - 1.001), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, at = (a, b, c) => F.grid[(b * w + a) * 2 + c]; return [0, 1].map((c) => (at(i, j, c) * (1 - f) + at(i + 1, j, c) * f) * (1 - g) + (at(i, j + 1, c) * (1 - f) + at(i + 1, j + 1, c) * f) * g); }
  const bodies = new Map();
  function body(id, tall) { let b = bodies.get(id); if (b) { bodies.delete(id); bodies.set(id, b); return b; } if (!BW.BODY || !BW.BODY[id]) return null; b = L.make(BW.BODY[id], parts(id), tall, (BW.OWN || {})[id]); const F = parts(id); let odd = 0; b.P.forEach((p) => { p.sgn = soft(p.q) ? (F.dance ? 1 : odd++ & 1 ? -1 : 1) : p.own.length ? 0.35 : 0; }); if (bodies.size >= 6) bodies.delete(bodies.keys().next().value); bodies.set(id, b); return b; }
  /* The piece under a touch: [which, across, down, how far out (1 is its edge), and the spot on the painting]. What is worn on top is touched first. */
  function under(img, id, x, y) {
    const [px, py] = settle(img, spot(img, x, y)), tall = img.naturalHeight / img.naturalWidth, B = body(id, tall), F = parts(id); if (!B) return [0, 0, 0, 9, px, py];
    const i = Math.round((px - B.x0) / B.g), j = Math.round((py * tall - B.y0) / B.g), c = i >= 0 && j >= 0 && i < B.nx && j < B.ny ? B.code[j * B.nx + i] : 0; let best = c > 1 ? c - 2 : -1, u = 0.5;
    if (best < 0) { let d = 1e9; for (let a = 0; a < B.A; a += 2) { const q = (B.X[a] - px) ** 2 + (B.Y[a] - py * tall) ** 2; if (q < d) { d = q; best = B.of[a]; } } u = 1 + Math.sqrt(d) / F.z[best].R; }
    const z = F.z[best]; return [best, (px - z.x) / z.R, ((py - z.y) * tall) / z.R, u, px, py];
  }
  function begin(img, id) {
    stop(img); const F = parts(id), tall = img.naturalHeight / img.naturalWidth, B = body(id, tall); if (!B) return null; for (const [im, m] of live) if (m.B === B) stop(im); L.calm(B); cutout(id); const over = U.h('canvas.jig', { 'aria-hidden': 'true' }); img.after(over);
    const m = { img, id, F, B, over, ctx: over.getContext('2d', { alpha: true }), tall, P: B.P, z: B.P, t: 0, end: 0, last: 0, later: [], fx: [], slow: 0, life: Math.max(...B.P.map((p) => p.K.life)) };
    const at = F.soft.map((i) => F.z[i]), main = at[0], mat = main.mat; m.look = [Math.sqrt(mat.gl || 0.4), 0, main.R * 0.115, at.reduce((s, z) => s + z.R, 0) / at.length]; m.look[1] = Math.max(...F.z.map((z) => z.mat.gi || 0)); live.set(img, m); fit(m); return m;
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const ready = (img, fn) => { if (img.complete && img.naturalWidth) return true; if (fn) img.addEventListener('load', fn, { once: true }); return false; };
  const size = (z, F) => clamp(0.7 + z.R * 4 + (F.big ? 0.5 : 0), 0.8, 1.9), mine = (img, id) => { const m = live.get(img); return m && m.id === id ? m : begin(img, id); };
  /* Twerkers dance to any touch. The shameless ones answer a slap with a wiggle of their own. */
  function dance(m, after, beats, force) { const p = m.P[m.F.soft[0]], hz = p.K.rigid ? 3 : clamp(p.K.hz, 2.3, 3.4); m.B.beat = { from: m.B.t + after, len: beats / hz, hz, f: 0.2 * force }; return after + beats / hz; }
  const voice = (m, i, more) => Object.assign({ id: m.id, m: m.F.z[i].name, k: size(m.F.z[i], m.F), t: m.F.tone, q: m.F.z[i].q, big: m.F.big, wet: m.F.wet }, more); // what the sound needs to know
  const later = (m, s, fn) => m.later.push([m.t + s, fn]);

  /* tap(img, id, {x, y} on screen or null, {force, quiet}) */
  function tap(img, id, at, o) {
    o = o || {}; if (!img || !BW.PAINT[id]) return; if (!ready(img, () => tap(img, id, at, o))) return; if (at && own('touch', img, id, at, 0)) return; const F = parts(id), any = F.soft[Math.floor(Math.random() * F.soft.length)], hit = at ? under(img, id, at.x, at.y) : null, lead = hit ? hit[0] : any, force = o.force || 1;
    if (U.calm()) { if (!o.quiet) BW.sound('poke', { id, m: F.z[lead].name, k: size(F.z[lead], F), t: F.tone, q: F.z[lead].q }); glow(img, F, lead); return; } const m = mine(img, id); if (!m) return; let last = 0;
    if (!o.quiet) BW.sound('poke', voice(m, lead, { f: force })); // a finger moves the one piece it lands on; something that shakes the whole card moves each cheek in its own time
    if (at) { const near = hit[3] <= 1.35, x = near ? hit[4] : F.z[lead].x, y = (near ? hit[5] : F.z[lead].y) * m.tall; L.hit(m.B, x, y, { kind: 'poke', f: force, dx: F.z[lead].x - x, dy: F.z[lead].y * m.tall - y + 0.02 }); crackle(m, lead, x, y, force, 'poke'); own('poke', m, lead, x, y, force); }
    else F.soft.forEach((i) => { const z = F.z[i], late = i === lead ? 0 : 0.03 + Math.random() * 0.09; last = Math.max(last, late); L.hit(m.B, z.x + (Math.random() - 0.5) * z.R * 0.7, z.y * m.tall - z.R * (0.1 + Math.random() * 0.3), { kind: 'slap', f: force * 0.42, dx: Math.random() - 0.5, dy: 1, wait: late }); m.B.flush.fill(0); });
    if (F.dance) last = dance(m, 0.05, 7, force); m.end = Math.max(m.end, m.t + last + m.life); go();
  }
  const crackle = (m, i, x, y, f, kind, dx, dy) => { const c = m.F.z[i].mat.crunch || 0, R = m.F.z[i].R; for (let j = 1; j <= c; j++) later(m, j * 0.058, () => L.hit(m.B, x + (Math.random() - 0.5) * R * 0.5, y + (Math.random() - 0.5) * R * 0.5, { kind, f: f * (0.55 - j * 0.12), dx, dy })); };

  /* slap(img, id, {x, y} on screen or null, {dx, dy which way the hand goes, force, quiet, plain: nothing flies off}) */
  function slap(img, id, at, o) {
    o = o || {}; if (!img || !BW.PAINT[id]) return; if (!ready(img, () => slap(img, id, at, o))) return; if (at && own('touch', img, id, at, clamp(o.force || 1, 0.5, 1.5))) return; const F = parts(id), any = F.soft[Math.floor(Math.random() * F.soft.length)], tall = img.naturalHeight / img.naturalWidth; let hit = at ? under(img, id, at.x, at.y) : null; if (hit && hit[3] > 1.6) hit = null;
    if (!hit) { const z = F.z[any], x = (Math.random() * 0.5 - 0.25) * z.R, y = (0.05 + Math.random() * 0.25) * z.R; hit = [any, 0, 0, 0, z.x + x, z.y + y / tall]; } const n = hit[0], d = F.z[n], f = clamp(o.force || 1, 0.5, 1.5); if (U.calm()) { if (!o.quiet) BW.sound('slap', { id, m: d.name, k: size(d, F), t: F.tone, f, q: d.q, wet: F.wet, big: F.big }); glow(img, F, n); return; }
    const m = mine(img, id); if (!m) return; let dx = o.dx, dy = o.dy; if (dx === undefined || (!dx && !dy)) { dx = (hit[4] < d.x ? 1 : -1) * 0.75; dy = -0.65; } const l = Math.hypot(dx, dy); dx /= l; dy /= l; const x = hit[4], y = hit[5] * m.tall;
    const share = L.hit(m.B, x, y, { kind: 'slap', f, dx, dy }); crackle(m, n, x, y, f, 'slap', dx, dy); if (!o.quiet) BW.sound('slap', voice(m, n, { f, share: share.map(([i, s]) => [F.z[i].name, s]) })); if (!o.plain) { m.slow = 0.05; debris(m, n, x, y, dx, dy, f); if (!o.quiet) buzz(d.mat.buzz); }
    const last = F.dance ? dance(m, 0.14, 9, Math.min(1.2, f)) : F.spice >= 0.85 && soft(d.q) && !d.mat.rigid ? dance(m, 0.75, 3, 0.4) : 0; m.end = Math.max(m.end, m.t + last + m.life); own('slap', m, n, x, y, dx, dy, f); go();
  }
  const own = (what, ...a) => (BW.Own && BW.Own[what] ? BW.Own[what](...a) : false);
  const buzz = (b) => { try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(b); } catch (e) { /* no motor */ } };

  /* press(img, id, {x, y}, {slap}): take hold. Returns { move(x, y), up(quietly) }, or null when there is nothing to hold there. up() decides what it was: a tap, a pull, a flick or a second tap, which is a slap. */
  let lastTap = { t: -1e9 };
  function press(img, id, at, o) {
    if (!img || !BW.PAINT[id] || !ready(img) || U.calm()) return null; const hit = under(img, id, at.x, at.y); if (hit[3] > 1.3) return null; if (o && o.slap) { slap(img, id, at); return { move() {}, up() {} }; }
    const m = mine(img, id); if (!m) return null; const z = m.F.z[hit[0]], K = m.P[hit[0]].K, r = img.getBoundingClientRect(), crop = cropOf(img), per = r.width / crop[2], g = { i: hit[0], x: hit[4], y: hit[5] * m.tall, dx: 0, dy: 0, tx: 0, ty: 0, in: 1 }, t0 = at.t || performance.now(), trail = [[t0, at.x, at.y]]; let far = 0, open = true; // t is the moment of the event itself: on a busy phone it can be handled late
    m.B.grab = g; m.B.beat = null; m.end = m.t + 1e6; go(); const t1 = setTimeout(() => { if (open && m.B.grab === g) own('held', m, g.i, 1); }, 1300), t2 = setTimeout(() => { if (open && m.B.grab === g) own('held', m, g.i, 2); }, 7500);
    return {
      move(x, y, t) { if (!open) return; trail.push([t || performance.now(), x, y]); if (trail.length > 24) trail.shift(); const dx = (x - at.x) / per, dy = (y - at.y) / per, l = Math.hypot(dx, dy) || 1e-6, lim = K.reach * z.R, s = (lim * (1 - Math.exp(-l / (lim * 1.25)))) / l; far = Math.max(far, l / z.R); g.tx = dx * s; g.ty = dy * s; if (l > 0.12 * z.R) g.in = 0; },
      up(quietly, t) {
        if (!open) return; open = false; clearTimeout(t1); clearTimeout(t2); if (m.B.grab === g) m.B.grab = null; m.end = m.t + m.life; if (live.get(img) !== m || quietly) return; const now = t || performance.now(), pulled = Math.hypot(g.dx, g.dy) / z.R, fl = flick(trail, t0, now, per * z.R);
        if (fl) { slap(img, id, { x: (at.x + fl.x) / 2, y: (at.y + fl.y) / 2 }, fl); lastTap.t = -1e9; } else if (far < 0.16 && now - t0 < 420) { if (now - lastTap.t < 340 && lastTap.img === img && Math.hypot(at.x - lastTap.x, at.y - lastTap.y) < 46) { slap(img, id, at); lastTap.t = -1e9; } else { tap(img, id, at); lastTap = { t: now, img, x: at.x, y: at.y }; } } else if (pulled > 0.04) BW.sound('poke', voice(m, hit[0], { f: 0.7, pull: pulled }));
      },
    };
  }
  /* Was that a flick? Quick, and still moving at the end. size: the radius of the piece in screen pixels, so that a small one on a phone needs only a small flick. */
  function flick(trail, t0, now, size) { const far = clamp(size * 0.8, 16, 26), fast = clamp(size * 0.0055, 0.14, 0.35); const e = trail[trail.length - 1], a = trail[0], dt = now - t0, dx = e[1] - a[1], dy = e[2] - a[2], l = Math.hypot(dx, dy); if (dt > 320 || l < far || now - e[0] > 90) return null; const v = l / Math.max(16, e[0] - t0); return v < fast ? null : { dx: dx / l, dy: dy / l, force: clamp(0.65 + v * 0.45, 0.8, 1.5), x: e[1], y: e[2] }; }
  function fit(m) {
    const r = m.img.getBoundingClientRect(), cw = m.img.clientWidth || 1, dpr = Math.min(Math.min(window.devicePixelRatio || 1, 2.5) * clamp(r.width / cw, 1, 4), Math.max(1, 1600 / cw)); // sharper when zoomed in
    m.w = Math.max(2, Math.round(m.img.clientWidth * dpr)); m.h = Math.max(2, Math.round(m.img.clientHeight * dpr)); if (m.over.width !== m.w || m.over.height !== m.h) { m.over.width = m.w; m.over.height = m.h; }
    m.over.style.left = m.img.offsetLeft + 'px'; m.over.style.top = m.img.offsetTop + 'px'; m.over.style.width = m.img.clientWidth + 'px'; m.over.style.height = m.img.clientHeight + 'px'; m.crop = cropOf(m.img);
  }
  function stop(img) { const m = live.get(img); if (m) { if (m.film) shut(m.film); if (m.net && gl) gl.deleteTexture(m.net); m.over.remove(); live.delete(img); } }

  const PA = new Float32Array(MAX * 4), PB = new Float32Array(MAX * 4);
  function metal(m) { let n = 0; for (const p of m.P) { if (!p.s || !p.mat.ring || n >= MAX) continue; const a = m.B.t - p.hit, k = n * 4; PA[k] = p.cx; PA[k + 1] = p.cy; PA[k + 2] = p.R; PA[k + 3] = p.s.ring * p.mat.ring; PB[k] = -1.5 + a * 4.4; n++; } return n; }
  function paint(m) {
    const c = cutout(m.id); if (!start() || !c.complete || !c.naturalWidth) return false; // the painting itself stays in view until everything is here
    try {
      if (cv.width < m.w || cv.height < m.h) { cv.width = Math.max(cv.width, m.w); cv.height = Math.max(cv.height, m.h); } pictures(m.img, m.id); const F = m.film; prog.use(F ? 'film' : m.alive ? 'live' : 'plain'); gl.viewport(0, 0, m.w, m.h); const B = m.B, out = L.lay(B);
      if (!m.net) { m.net = sheet(2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, B.nx, B.ny, 0, gl.RGBA, gl.FLOAT, out); } else { bind(2, m.net); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, B.nx, B.ny, gl.RGBA, gl.FLOAT, out); }
      gl.uniform4fv(loc.crop, m.crop); gl.uniform1f(loc.tall, m.tall); gl.uniform1f(loc.now, m.t % 60); gl.uniform4f(loc.box, B.x0, B.y0, B.g, B.g); gl.uniform2f(loc.net, B.nx, B.ny); const s = (BW.SUN && BW.SUN[m.id]) || [-0.5, -0.86]; gl.uniform2f(loc.sun, s[0], s[1]); gl.uniform4fv(loc.look, m.look); gl.uniform1i(loc.pn, metal(m)); gl.uniform4fv(loc.pa, PA); gl.uniform4fv(loc.pb, PB); if (F) showing(m, F); else if (m.alive) living(m);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); m.ctx.drawImage(cv, 0, cv.height - m.h, m.w, m.h, 0, 0, m.w, m.h); if (m.fx.length) fly(m); return true;
    } catch (err) { if (window.__bounceLog) window.__bounceLog(err); gl = null; dead = true; return false; }
  }
  /* The slow life of a living painting: every sway has its own beat, with a smaller, faster one on top so it never looks like a machine. */
  const SA = new Float32Array(MAX * 4), SB = new Float32Array(MAX * 4), GA = new Float32Array(MAX * 4), GB = new Float32Array(MAX * 4);
  function living(m) {
    const E = BW.PAINT[m.id].live, t = m.t, wave = (hz, ph) => Math.sin(TAU * (hz * t + ph)) * 0.8 + Math.sin(TAU * (hz * 2.3 * t + ph * 1.7)) * 0.2, up = (m.rise = Math.min(1, (m.rise || 0) + 0.02));
    E.sway.slice(0, MAX).forEach((s, i) => { const k = i * 4, v = wave(s[9], s[10]) * up; SA[k] = s[0]; SA[k + 1] = s[1] * m.tall; SA[k + 2] = s[2]; SA[k + 3] = s[3] * m.tall; SB[k] = s[4]; SB[k + 1] = s[5] * m.tall; SB[k + 2] = s[6] * v; SB[k + 3] = s[8] * v; });
    E.glow.slice(0, MAX).forEach((g, i) => { const k = i * 4, c = g[6].split(','); GA[k] = g[0]; GA[k + 1] = g[1] * m.tall; GA[k + 2] = g[2]; GA[k + 3] = g[3] * up * (0.5 + 0.5 * wave(g[4], g[5])); for (let q = 0; q < 3; q++) GB[k + q] = +c[q]; });
    gl.uniform1i(loc.sn, Math.min(MAX, E.sway.length)); gl.uniform4fv(loc.sa, SA); gl.uniform4fv(loc.sb, SB); gl.uniform1i(loc.gn, Math.min(MAX, E.glow.length)); gl.uniform4fv(loc.ga, GA); gl.uniform4fv(loc.gb, GB);
  }
  /* ---------- a filmed painting ----------
     BW.FILM[id] = { src, n frames, fps, g: the grid, q, a, b: where every spot is in each frame, squeezed to a few slow waves; face: { img, mask, box, n: names } }
     The film is the painting itself, moved; so a face, a dent or a ripple is worked out on the still painting and shown wherever that spot is now. */
  const FACES = new Map(), pic = (src) => { let i = FACES.get(src); if (!i) { i = new Image(); i.decoding = 'async'; i.src = src; i.onload = go; FACES.set(src, i); } return i; };
  function screen(m) {
    const d = BW.FILM && BW.FILM[m.id]; if (!d) return null; const F = { d, k: 0, on: false, grid: new Float32Array(d.g[0] * d.g[1] * 2), wave: d.b.map((b) => Float32Array.from(b, (v) => (v / 99) * d.q)), from: -1, to: -1, mix: 1, want: -1, lids: 0, open: 0, wink: 2 + Math.random() * 3 };
    if (d.face) { pic(d.face.img); pic(d.face.mask); } if (!d.src) return F; const v = (F.v = document.createElement('video')); v.muted = v.defaultMuted = true; v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = d.src;
    const next = (t, info) => { if (F.gone) return; F.k = Math.round((info ? info.mediaTime : v.currentTime) * d.fps) % d.n; F.fresh = true; grab(m, F); if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(next); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(next); else F.poll = next;
    v.addEventListener('canplay', () => { if (!F.gone) v.play().catch(() => { /* no film on this phone: she keeps still, and still answers */ }); }, { once: true }); return F;
  }
  function grab(m, F) { // this moment of the film, and where she is in it; both change together
    if (!start() || F.v.readyState < 2) return; try { if (!F.V) F.V = sheet(5); else bind(5, F.V); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, F.v); } catch (e) { return; }
    const g = F.grid, d = F.d; g.fill(0); F.wave.forEach((w, j) => { const a = d.a[j][F.k]; if (a) for (let i = 0; i < g.length; i++) g[i] += a * w[i]; }); if (!F.D) F.D = sheet(6); else bind(6, F.D); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, d.g[0], d.g[1], 0, gl.RG, gl.FLOAT, g); F.on = true;
  }
  function showing(m, F) {
    const f = F.d.face; if (F.on) { bind(5, F.V); bind(6, F.D); } if (f && !F.A) { const a = pic(f.img), b = pic(f.mask); if (a.complete && a.naturalWidth && b.complete && b.naturalWidth) { F.A = sheet(7); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a); F.B = sheet(8); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); } }
    if (F.A) { bind(7, F.A); bind(8, F.B); } gl.uniform1f(loc.fo, F.on ? 1 : 0); gl.uniform4f(loc.fb, f ? f.box[0] : 0, f ? f.box[1] * m.tall : 0, f ? f.box[2] : 1, F.A ? 1 : 0); const e = F.mix * F.mix * (3 - 2 * F.mix); gl.uniform4f(loc.fw, F.from, F.to, e, F.lids); gl.uniform2f(loc.fm, F.open, 0);
  }
  function shut(F) { F.gone = true; if (F.v) { F.v.pause(); F.v.removeAttribute('src'); F.v.load(); } if (gl) for (const k of ['V', 'D', 'A', 'B']) if (F[k]) gl.deleteTexture(F[k]); }
  /* face(img, name): the same painting, another expression. 'base' is the face she was painted with. */
  function face(img, name) { const m = live.get(img), F = m && m.film; if (!F || !F.d.face) return; F.want = F.d.face.n.indexOf(name); go(); }
  function mien(F, dt) { // faces change in an eighth of a second, never two at once; between faces she blinks
    if (F.mix < 1) F.mix = Math.min(1, F.mix + dt / 0.13); else if (F.want !== F.to) { F.from = F.to; F.to = F.want; F.mix = 0; } const n = F.to < 0 ? 'base' : F.d.face.n[F.to]; F.wink -= dt; if (F.wink < -0.2) F.wink = 2.4 + Math.random() * 3.6; const w = -F.wink / 0.2; F.lids = w > 0 && !(n === 'giggle' || n === 'gasp' || (n === 'base' && F.on)) ? Math.sin(Math.PI * Math.min(1, w)) ** 0.6 : 0;
    const say = BW.lips ? BW.lips() : 0, o = n === 'giggle' || n === 'gasp' ? 0 : n === 'angry' ? 0 : smooth(0.22, 0.6, say); F.open += (o - F.open) * Math.min(1, dt * 26); F.busy = F.mix < 1 || F.want !== F.to || F.lids > 0 || F.open > 0.02 || say > 0;
  }
  addEventListener('visibilitychange', () => live.forEach((m) => { const v = m.film && m.film.v; if (!v) return; if (document.hidden) v.pause(); else v.play().catch(() => {}); }));

  /* alive(img, id): start a painting that has a live entry. It stops by itself when the picture leaves the page. */
  function alive(img, id, tries) {
    if (!BW.PAINT[id] || !(BW.PAINT[id].live || (BW.FILM && BW.FILM[id])) || U.calm() || !start()) return; if (!img.isConnected || !img.complete || !img.naturalWidth) { if ((tries || 0) < 60) setTimeout(() => alive(img, id, (tries || 0) + 1), 100); return; }
    const m = mine(img, id); if (!m) return; m.alive = true; if (!m.film) m.film = screen(m); go();
  }

  /* ---------- what flies off: drawn in ink on top of the painting ---------- */
  function debris(m, n, x, y, dx, dy, f, kind) {
    const z = m.F.z[n], M = z.mat, R = z.R, rnd = (a, b) => a + Math.random() * (b - a), add = (k, c, fn) => { for (let i = 0; i < c; i++) m.fx.push(Object.assign({ k, t0: m.t, x: x + rnd(-0.25, 0.25) * R, y: y + rnd(-0.25, 0.25) * R, vx: 0, vy: 0, g: 0, life: 0.5, s: R * 0.1, r: rnd(0, TAU), vr: rnd(-6, 6) }, fn(i))); };
    const spread = (v) => { const a = Math.atan2(dy, dx) + rnd(-1.15, 1.15), q = rnd(0.45, 1) * v * R * (0.7 + 0.4 * f); return { vx: Math.cos(a) * q, vy: Math.sin(a) * q - R * 1.2 }; }, tint = () => shadeOf(m, x, y / m.tall), own = (BW.OWN || {})[m.id];
    const c = Math.round(9 * f); for (const what of kind ? [kind] : [M.fx].concat((own && own.fx) || [])) switch (what) {
      case 'glitter': add('twink', c + 5, () => ({ ...spread(5.5), g: R * 9, life: rnd(0.35, 0.85), s: R * rnd(0.05, 0.12) })); break;
      case 'tuft': { const q = tint(); add('tuft', c + 3, () => ({ ...spread(4), g: R * 5, drag: 3, life: rnd(0.6, 1.2), s: R * rnd(0.13, 0.24), c: q })); break; }
      case 'fluff': add('puff', c, () => ({ ...spread(2.6), drag: 3.5, life: rnd(0.5, 1.0), s: R * rnd(0.07, 0.15), c: '#fff8ea' })); break;
      case 'lint': { const q = tint(); add('puff', Math.round(c * 0.6), () => ({ ...spread(2.4), drag: 4, life: rnd(0.35, 0.65), s: R * rnd(0.03, 0.06), c: q })); break; }
      case 'puff': add('puff', c + 3, () => ({ ...spread(1.9), drag: 2, life: rnd(0.9, 1.7), s: R * rnd(0.13, 0.3), c: '#f4f1ff' })); break;
      case 'snow': add('puff', c + 5, () => ({ ...spread(3), g: R * 4, drag: 2, life: rnd(0.7, 1.4), s: R * rnd(0.03, 0.09), c: '#ffffff' })); break;
      case 'leaf': { const q = tint(); add('leaf', c + 4, () => ({ ...spread(4.4), g: R * 6, drag: 2.4, life: rnd(0.8, 1.5), s: R * rnd(0.1, 0.17), c: q })); break; }
      case 'plume': { const q = ['#e9a94e|#8a5a22|#ffe3a8', '#d98a45|#7a3f20|#ffd9a0', '#c77fb0|#6d3a86|#ffd9ea', '#8f74d8|#4a2f86|#e2d4ff', '#f3cf8a|#a9772f|#fff3cf']; add('plume', Math.round(c * 0.75) + 2, () => ({ ...spread(4.6), g: R * rnd(1.5, 2.6), drag: rnd(2.6, 3.6), life: rnd(2.2, 4.2), s: R * rnd(0.15, 0.3), c: q[Math.floor(rnd(0, 5))], hz: rnd(2.1, 3.3), lean: rnd(-0.5, 0.5), sway: rnd(0.6, 1.3) })); break; }
      case 'halo': break;
      case 'petal': add('leaf', c + 2, () => ({ ...spread(3.6), g: R * 3, drag: 2.6, life: rnd(1.1, 2), s: R * rnd(0.08, 0.14), c: ['#ffb7c9', '#ffd3dc', '#f7e3c8'][Math.floor(rnd(0, 3))], sway: rnd(0.4, 1) })); break;
      case 'drop': { const q = tint(); add('drop', c, () => ({ ...spread(5), g: R * 15, life: rnd(0.45, 0.8), s: R * rnd(0.05, 0.1), c: q })); break; }
      case 'spray': add('drop', c + 7, () => ({ ...spread(6.5), g: R * 15, life: rnd(0.45, 0.85), s: R * rnd(0.03, 0.075), c: '#d7f2ff' })); break;
      case 'dust': add('puff', c + 2, () => ({ ...spread(2.2), drag: 3, life: rnd(0.5, 1.1), s: R * rnd(0.06, 0.15), c: '#cdbfa8' })); add('chip', 5, () => ({ ...spread(4), g: R * 16, life: rnd(0.4, 0.7), s: R * rnd(0.03, 0.06), c: tint() })); break;
      case 'crumb': add('puff', Math.round(c * 0.6), () => ({ ...spread(2.4), drag: 3, life: rnd(0.4, 0.8), s: R * rnd(0.05, 0.11), c: '#e6e9f0' })); add('chip', c + 7, () => ({ ...spread(4.6), g: R * 13, life: rnd(0.5, 0.95), s: R * rnd(0.03, 0.075), c: tint() })); break;
      case 'juice': add('drop', c + 3, () => ({ ...spread(5.6), g: R * 15, life: rnd(0.4, 0.75), s: R * rnd(0.035, 0.08), c: '#ffcf8a' })); break;
      case 'rubble': add('puff', c + 4, () => ({ ...spread(1.6), drag: 2, life: rnd(0.8, 1.5), s: R * rnd(0.09, 0.2), c: '#a99c88' })); add('chip', c, () => ({ ...spread(3.2), g: R * 11, life: rnd(0.6, 1.1), s: R * rnd(0.05, 0.1), c: tint() })); break;
      case 'spark': add('spark', c + 6, () => ({ ...spread(8), g: R * 14, life: rnd(0.22, 0.5), s: R * rnd(0.09, 0.17) })); break;
      case 'mud': add('drop', c + 2, () => ({ ...spread(5), g: R * 16, life: rnd(0.45, 0.8), s: R * rnd(0.04, 0.1), c: '#5b4431' })); break;
    }
    if (m.F.wet && !kind) add('drop', c + 4, () => ({ ...spread(6), g: R * 15, life: rnd(0.4, 0.75), s: R * rnd(0.035, 0.075), c: '#d7f2ff' }));
  }
  let dab = null;
  function shadeOf(m, x, y) { try { if (!dab) { dab = document.createElement('canvas'); dab.width = dab.height = 3; dab = dab.getContext('2d', { willReadFrequently: true }); } const W = m.img.naturalWidth, h = m.img.naturalHeight, s = W * 0.03; dab.drawImage(m.img, clamp(x * W - s / 2, 0, W - s), clamp(y * h - s / 2, 0, h - s), s, s, 0, 0, 3, 3); const d = dab.getImageData(1, 1, 1, 1).data, l = (v) => Math.min(255, Math.round(v * 1.12 + 26)); return `rgb(${l(d[0])},${l(d[1])},${l(d[2])})`; } catch (e) { return '#f0dcc0'; } }
  const QUILL = new Map();
  function quill(c) { // one feather, drawn once for each colour: a curved shaft, two vanes of barbs, a split or two, down at the root
    let k = QUILL.get(c); if (k) return k; k = document.createElement('canvas'); k.width = 160; k.height = 64; const g = k.getContext('2d'), [a, b, d] = c.split('|'), Y = (t) => 32 + Math.sin(t * 2.6) * 5 - 2, W = (t, s) => (s < 0 ? 15 : 20) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.09 + t * 0.93)), 0.62) * (0.86 + 0.14 * Math.sin(t * 9)); g.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 74; i++) { const t = i / 74; if ((i > 30 && i < 33 && s > 0) || (i > 51 && i < 53 && s < 0)) continue; const x = 26 + t * 122, y = Y(t), w = W(t, s) * (0.94 + 0.06 * Math.random()), q = g.createLinearGradient(x, y, x + 13, y + s * w); q.addColorStop(0, d); q.addColorStop(0.45, a); q.addColorStop(1, b); g.strokeStyle = q; g.lineWidth = 2.1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y + s * w * 0.6, x + 15 + t * 4, y + s * w); g.stroke(); }
    g.globalAlpha = 0.6; for (let i = 0; i < 16; i++) { const s = i & 1 ? 1 : -1, x = 18 + i * 0.9; g.strokeStyle = d; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, Y(0)); g.quadraticCurveTo(x + 2, 32 + s * 6, x - 4 + Math.random() * 6, 32 + s * (7 + Math.random() * 5)); g.stroke(); } g.globalAlpha = 1;
    g.strokeStyle = 'rgba(30,12,8,.75)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(5, Y(-0.12)); for (let i = 0; i <= 20; i++) g.lineTo(18 + (i / 20) * 128, Y(i / 20)); g.stroke(); g.strokeStyle = '#fff3d6'; g.lineWidth = 1.1; g.stroke(); QUILL.set(c, k); return k;
  }
  function fly(m) {
    const g = m.ctx, u = m.w / m.crop[2], X = (x) => (x - m.crop[0]) * u, Y = (y) => (y / m.tall - m.crop[1]) * (m.h / m.crop[3]), INK = '#1a090b'; g.save(); g.lineJoin = g.lineCap = 'round'; m.fx = m.fx.filter((p) => m.t - p.t0 < p.life);
    for (const p of m.fx) {
      const a = m.t - p.t0; if (a < 0) continue; const f = a / p.life, d = p.drag ? (1 - Math.exp(-p.drag * a)) / p.drag : a, drop = p.drag ? (p.g / p.drag) * (a - d) : 0.5 * p.g * a * a, x = X(p.x + p.vx * d + (p.sway && p.k !== 'plume' ? Math.sin(a * 5 + p.r) * p.s * p.sway * Math.min(1, a * 2) : 0)), y = Y(p.y + p.vy * d + drop), s = p.s * u; if (s < 0.4) continue; g.globalAlpha = 1; g.setTransform(1, 0, 0, 1, x, y);
      if (p.k === 'twink') { g.globalAlpha = (1 - f) * (0.45 + 0.55 * Math.abs(Math.sin(a * 26 + p.r))); g.beginPath(); g.arc(0, 0, Math.max(0.7, s * 0.22), 0, TAU); g.fillStyle = '#fff6da'; g.fill(); }
      else if (p.k === 'spark') { g.globalAlpha = 1 - f; const vx = p.vx, vy = p.vy + p.g * a, l = Math.hypot(vx, vy) || 1; g.beginPath(); g.moveTo(0, 0); g.lineTo((-vx / l) * s * 1.6, (-vy / l) * s * 1.6); g.strokeStyle = f < 0.4 ? '#fffbe6' : '#ffb84a'; g.lineWidth = Math.max(1, s * 0.22); g.stroke(); }
      else if (p.k === 'plume') { const w = Math.min(1, a * 1.6), sw = Math.sin(a * p.hz + p.r) * w, turn = p.r * (1 - w) + p.lean + Math.cos(a * p.hz + p.r) * 0.85 * w, flat = 0.28 + 0.72 * Math.abs(Math.cos(a * p.hz * 0.5 + p.r * 2)); g.globalAlpha = f < 0.75 ? 1 : (1 - f) / 0.25; g.translate(sw * p.sway * s * 2.2, -Math.abs(sw) * s * 0.5); g.rotate(turn); g.scale(1, flat); g.drawImage(quill(p.c), -s * 1.35, -s * 0.54, s * 2.7, s * 1.08); }
      else if (p.k === 'halo') { const e = Math.min(1, a / 0.09) * (1 - f) * (1 - f), q = s * (0.7 + 0.6 * f), c = g.createRadialGradient(0, 0, 0, 0, 0, q); g.globalCompositeOperation = 'lighter'; c.addColorStop(0, p.c); c.addColorStop(0.35, p.c); c.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.75 * e; g.fillStyle = c; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
      else { g.globalAlpha = f < 0.6 ? 1 : (1 - f) / 0.4; g.rotate(p.k === 'drop' ? Math.atan2(p.vy + p.g * a, p.vx) - Math.PI / 2 : p.r + p.vr * a); g.beginPath();
        if (p.k === 'puff') { const q = s * (0.8 + f * 1.3), c = g.createRadialGradient(0, 0, q * 0.15, 0, 0, q); c.addColorStop(0, p.c); c.addColorStop(0.55, p.c); c.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha *= 0.62; g.fillStyle = c; g.arc(0, 0, q, 0, TAU); g.fill(); continue; } else if (p.k === 'tuft') { g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.75, s, s * 0.1); g.quadraticCurveTo(0, -s * 0.15, -s, 0); } else if (p.k === 'leaf') { g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.8, s, 0); g.quadraticCurveTo(0, s * 0.8, -s, 0); }
        else if (p.k === 'drop') { g.moveTo(0, -s * 1.7); g.quadraticCurveTo(s, 0, 0, s); g.quadraticCurveTo(-s, 0, 0, -s * 1.7); } else { g.moveTo(-s, -s * 0.5); g.lineTo(s * 0.4, -s); g.lineTo(s, s * 0.4); g.lineTo(-s * 0.3, s * 0.8); g.closePath(); }
        g.strokeStyle = INK; g.lineWidth = Math.max(1, s * 0.22); g.stroke(); g.fillStyle = p.c; g.fill(); }
    }
    g.restore();
  }

  function advance(m, dt) {
    const B = m.B; m.t += dt; for (let i = m.later.length - 1; i >= 0; i--) if (m.later[i][0] <= m.t) m.later.splice(i, 1)[0][1](); L.run(B, dt);
    for (const e of B.ev) if (e.k === 'clap') BW.sound('clap', voice(m, e.a, { v: e.v })); else if (e.k === 'rattle') BW.sound('rattle', voice(m, e.a, { v: e.v })); B.ev.length = 0; own('frame', m, dt);
  }
  function frame(now) {
    raf = 0; for (const [img, m] of live) {
      const B = m.B, F = m.film, rest = m.t >= m.end && L.quiet(B) && !m.later.length && !m.fx.length, warm = rest && L.rosy(B); if (F && F.poll && F.v.currentTime !== F.seen) { F.seen = F.v.currentTime; F.poll(); } if (rest && (m.alive || warm) && !(F && F.fresh) && now - m.last < (warm && !m.alive ? 60 : F && !F.busy ? 100 : 30)) continue; // half speed is plenty for breathing, and a film sets its own pace
      let dt = m.last ? clamp((now - m.last) / 1000, 0, rest ? 0.07 : 0.034) : 0.016; m.last = now; if (!img.isConnected) { stop(img); continue; } if (m.slow > 0) { m.slow -= dt; dt *= 0.35; } // a slap lands, and for a blink everything holds its breath
      if (F) { F.fresh = false; mien(F, dt); } advance(m, dt);
      if (!m.alive && rest && !warm) { stop(img); continue; } if (m.img.clientWidth) paint(m);
    }
    if (live.size) raf = requestAnimationFrame(frame);
  }
  /* Reduced motion, or no way to draw: one still wash of light, then it is gone. */
  function glow(img, F, lead) {
    stop(img); if (img._glow) { img._glow.remove(); clearTimeout(img._gt); } const over = U.h('canvas.jig', { 'aria-hidden': 'true' }); img.after(over); const m = { img, over }; fit(m); const g = over.getContext('2d'), W = m.w / m.crop[2], HH = m.h / m.crop[3], c = F.z[lead];
    g.globalCompositeOperation = 'lighter'; const x = (c.x - m.crop[0]) * W, y = (c.y - m.crop[1]) * HH, r = c.R * W * 1.25, f = g.createRadialGradient(x, y, 0, x, y, r), a = 0.42; f.addColorStop(0, `rgba(255,232,190,${a})`); f.addColorStop(0.7, `rgba(255,232,190,${a * 0.5})`); f.addColorStop(1, 'rgba(255,232,190,0)'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    img._glow = over; img._gt = setTimeout(() => { over.remove(); img._glow = null; }, 650);
  }
  /* The middle of the action, for cropping: keeps the point of the painting in every small frame. */
  function focus(id) { const c = BW.PAINT[id].c, x = c.reduce((t, a) => t + a[0], 0) / c.length, y = c.reduce((t, a) => t + a[1], 0) / c.length; return [x, y]; }
  /* hold(el, img, id): fingers and mouse on a painting. A piece can be tapped, held and dragged, flicked or tapped twice; a flick may start outside it; anywhere else a tap reaches the nearest one. */
  function hold(el, img, id) {
    let h = null, from = null, trail = null; const near = (e) => ready(img) && under(img, id, e.clientX, e.clientY)[3] <= 1.3; if (!U.calm()) cutout(id);
    el.addEventListener('touchstart', (e) => { if (e.touches.length === 1 && !U.calm() && near(e.touches[0])) e.preventDefault(); }, { passive: false }); // no scrolling away with a cheek in hand
    el.addEventListener('pointerdown', (e) => { if (e.button || h) return; from = { x: e.clientX, y: e.clientY, id: e.pointerId, t: e.timeStamp }; trail = [[from.t, from.x, from.y]]; h = press(img, id, from); if (h) { try { el.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ } } });
    el.addEventListener('pointermove', (e) => { if (!from || e.pointerId !== from.id) return; if (h) h.move(e.clientX, e.clientY, e.timeStamp); else trail.push([e.timeStamp, e.clientX, e.clientY]); });
    const up = (e) => { if (!from || e.pointerId !== from.id) return; if (h) h.up(e.type === 'pointercancel', e.timeStamp); else if (e.type === 'pointerup') { if (Math.hypot(e.clientX - from.x, e.clientY - from.y) < 10) tap(img, id, from); else swipe(img, id, trail, from.t, e.timeStamp); } h = from = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  /* A flick that started beside a cheek and ran across it. */
  function swipe(img, id, trail, t0, t) { if (!ready(img)) return false; const F = parts(id), R = F.z[F.soft[0]].R * (img.getBoundingClientRect().width / cropOf(img)[2]), f = flick(trail, t0, t || performance.now(), R); if (!f) return false; const a = trail[0]; for (let i = 1; i < 12; i++) { const x = a[1] + ((f.x - a[1]) * i) / 11, y = a[2] + ((f.y - a[2]) * i) / 11; if (under(img, id, x, y)[3] < 1) { slap(img, id, { x, y }, f); return true; } } return false; }
  addEventListener('resize', () => live.forEach((m) => fit(m)));
  /* light(m, x, y, size, colour): something on the painting flares up. Lengths in painting widths. */
  const light = (m, x, y, s, c, life) => { m.fx.push({ k: 'halo', t0: m.t, x, y, vx: 0, vy: 0, g: 0, life: life || 0.7, s, r: 0, vr: 0, c: c || '#ffc766' }); go(); };
  BW.Bounce = { tap, slap, press, swipe, hold, stop, focus, face, light, spot, settle, go, alive, live, parts, under, debris, mats: L.MATS, webgl: () => !!start(), _: { begin, paint, cutout, body, advance } };
})();
