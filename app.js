/* Souboj o 100 000 — společný skript všech stránek.
   Data a model žijí jen v index.html (běhy A/B přepisují jen DATA). Podstránky si je načtou z ../index.html. */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const nf = (v, d = 0) => Number(v).toLocaleString('cs-CZ', {minimumFractionDigits: d, maximumFractionDigits: d});
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PAGE = document.body.dataset.page, ROOT = document.body.dataset.root || '';
const PAGES = [
  {id: 'home', href: 'index.html', t: 'Start'},
  {id: 'poradi', href: 'poradi/index.html', t: 'Pořadí', e: '🏁'},
  {id: 'jezdci', href: 'jezdci/index.html', t: 'Jezdci', e: '🏎️'},
  {id: 'simulator', href: 'simulator/index.html', t: 'Tvůj jezdec', e: '🎛️'},
  {id: 'pravidla', href: 'pravidla/index.html', t: 'Pravidla', e: '📜'},
  {id: 'denik', href: 'denik/index.html', t: 'Deník', e: '📓'}
];
const RC = ['#ff5b1f', '#2f45ff', '#ff3d8b', '#11a85b', '#7a3cff', '#00a8c8', '#e0a100', '#ff7a59', '#4b5cff', '#d6336c', '#2b9348', '#9c36b5', '#f76707', '#1c7ed6', '#c2255c'];
const riderColor = c => RC[(c.bib - 1) % RC.length];

/* ---------- načtení dat a modelu ---------- */
async function loadModel() {
  if (typeof DATA !== 'undefined') return {DATA, simulate, standings, launchWeek, DEADLINE_DAY, START, DEADLINE, DAY, fmtD, fmtDs, kc, kcs};
  const html = await (await fetch(ROOT + 'index.html')).text();
  const s = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]); // stejné pravidlo jako tools/check.js
  return new Function(s[0] + '\n' + s[1] + '\nreturn {DATA, simulate, standings, launchWeek, DEADLINE_DAY, START, DEADLINE, DAY, fmtD, fmtDs, kc, kcs};')();
}

/* ---------- lišta, patička, další stránka ---------- */
const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="10" fill="#16132e"/><path d="M11 30V10" stroke="#fff4e2" stroke-width="2.6" stroke-linecap="round"/><path d="M12 10h17l-4 5 4 5H12z" fill="#ff5b1f"/><rect x="12" y="10" width="4.25" height="2.5" fill="#fff4e2"/><rect x="20.5" y="10" width="4.25" height="2.5" fill="#fff4e2"/><rect x="16.25" y="12.5" width="4.25" height="2.5" fill="#fff4e2"/><rect x="12" y="15" width="4.25" height="2.5" fill="#fff4e2"/><rect x="20.5" y="15" width="4.25" height="2.5" fill="#fff4e2"/><rect x="16.25" y="17.5" width="4.25" height="2.5" fill="#fff4e2"/><circle cx="29" cy="29" r="5" fill="#c8ff2e"/></svg>`;
function chrome() {
  const idx = PAGES.findIndex(p => p.id === PAGE);
  document.body.insertAdjacentHTML('afterbegin', `<div id="progress" aria-hidden="true"></div><div id="glow" aria-hidden="true"></div><canvas id="confetti" aria-hidden="true"></canvas>
  <header class="top"><div class="wrap"><div class="bar">
    <a class="logo" href="${ROOT}index.html" aria-label="Souboj o 100 000, úvod">${LOGO}<span>Souboj o 100 000</span></a>
    <nav id="nav" aria-label="Stránky">${PAGES.slice(1).map(p => `<a href="${ROOT + p.href}"${p.id === PAGE ? ' aria-current="page"' : ''}>${p.t}</a>`).join('')}</nav>
    <button class="theme" type="button" id="theme" aria-label="Přepnout světlý a tmavý režim">🌙</button>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu">☰</button>
  </div></div></header>`);
  const main = $('main');
  if (idx > 0 || PAGE === 'home') {
    const nx = PAGES[(idx + 1) % PAGES.length], pv = PAGES[(idx - 1 + PAGES.length) % PAGES.length];
    main.insertAdjacentHTML('beforeend', `<section class="nextsec" style="padding:70px 0"><div class="wrap">
      <a class="next" href="${ROOT + nx.href}" data-next><div><small>${nx.id === 'home' ? 'Zpátky na start' : 'Další zastávka'} · ${String((idx + 1) % PAGES.length).padStart(2, '0')} / 05</small><b>${nx.id === 'home' ? 'Start' : nx.t} ${nx.e || '🏠'}</b></div><span class="arr" aria-hidden="true">→</span></a>
      <div class="pager"><a href="${ROOT + pv.href}" data-prev>← ${pv.t}</a><a href="${ROOT}index.html">Úvod ↑</a></div>
    </div></section>`);
  }
  main.insertAdjacentHTML('afterend', `<footer><div class="wrap">
    <div class="word" id="word" aria-hidden="true">100 000 Kč</div>
    <div class="cols">
      <p>Soutěž způsobů online výdělku. Práci odvádí Claude dvakrát týdně podle souboru AGENT.md, částky jsou modelové odhady, dokud jezdec neprodává naostro. Nejde o finanční ani daňové poradenství; skutečné podnikání v Česku vyžaduje živnostenský list a přiznání příjmů. Ilustrační web, není to oficiální stránka žádné firmy.</p>
      <ul>${PAGES.map(p => `<li><a href="${ROOT + p.href}">${p.t}</a></li>`).join('')}</ul>
      <ul><li><a href="https://github.com/dv7kjkk6kd-star/souboj-100k" target="_blank" rel="noopener">Zdrojový kód ↗</a></li><li><a href="https://www.fontshare.com" target="_blank" rel="noopener">Písma: Fontshare ↗</a></li><li><span class="muted">Data: ${'objekt DATA v index.html'}</span></li></ul>
    </div></div></footer>`);
}

/* ---------- režim, menu, šipky, přechody ---------- */
function controls() {
  const root = document.documentElement, tb = $('#theme');
  const setT = t => { root.dataset.theme = t; tb.textContent = t === 'dark' ? '☀️' : '🌙'; try { localStorage.setItem('souboj-theme', t); } catch (e) {} };
  try { const t = localStorage.getItem('souboj-theme'); if (t) setT(t); } catch (e) {}
  tb.addEventListener('click', e => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (document.startViewTransition && !RM) document.startViewTransition(() => setT(t)).ready.catch(() => {}); else setT(t);
    burst(e.clientX, e.clientY, 18, 6);
  });
  const nav = $('#nav'), mb = $('.menu-btn');
  mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.textContent = o ? '✕' : '☰'; });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) mb.click();
    if (e.target.closest('input,select,textarea,[contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight') $('[data-next]')?.click();
    if (e.key === 'ArrowLeft') $('[data-prev]')?.click();
  });
  const quiet = vt => { if (vt) ['ready', 'finished', 'updateCallbackDone'].forEach(k => vt[k]?.catch(() => {})); };
  addEventListener('pageswap', e => quiet(e.viewTransition));
  addEventListener('pagereveal', e => quiet(e.viewTransition));
}

/* ---------- intro: startovní světla (jen poprvé v relaci) ---------- */
function intro() {
  const html = document.documentElement;
  if (!html.classList.contains('intro')) return;
  document.body.insertAdjacentHTML('afterbegin', `<div id="intro" aria-hidden="true"><div><div class="lights"><i></i><i></i><i></i><i></i><i></i></div><b>Start!</b><small>Kliknutím přeskočíš</small></div></div>`);
  const el = $('#intro'), L = $$('#intro i');
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
    el.classList.add('go'); setTimeout(() => el.classList.add('out'), 220);
    setTimeout(() => { el.remove(); html.classList.remove('intro'); $$('[data-auto]').forEach(x => x.classList.add('go')); }, 900);
  };
  L.forEach((l, i) => setTimeout(() => l.classList.add('on'), 120 + i * 150));
  setTimeout(finish, 1150);
  el.addEventListener('click', finish); addEventListener('keydown', finish, {once: true});
}

/* ---------- kawai: rozdělení na písmenka ---------- */
function split(root = document) {
  $$('.split', root).forEach(el => {
    if (el.dataset.done) return; el.dataset.done = 1;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    const wrap = node => [...node.childNodes].forEach(ch => {
      if (ch.nodeType !== 3) return wrap(ch);
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
        [...part].forEach(c => { const s = document.createElement('span'); s.className = 'c'; s.style.setProperty('--i', i++); s.textContent = c; w.append(s); });
        frag.append(w);
      });
      ch.replaceWith(frag);
    });
    wrap(el);
  });
}
/* kawai: Shuffle Text / Binary Decode */
function shuffle(el) {
  const final = el.dataset.final ?? (el.dataset.final = el.textContent);
  if (RM) return;
  const t0 = performance.now(), G = '0123456789';
  const tick = now => {
    const p = Math.min(1, (now - t0) / 900), keep = Math.floor(p * final.length);
    el.textContent = [...final].map((c, k) => k < keep || !/\d/.test(c) ? c : G[Math.random() * 10 | 0]).join('');
    if (p < 1) requestAnimationFrame(tick); else el.textContent = final;
  };
  requestAnimationFrame(tick);
}
function countUp(el, to, {dur = 1300, suf = ''} = {}) {
  if (RM) { el.textContent = nf(to) + suf; return; }
  const t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3; el.textContent = nf(to * e) + suf; if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
const slot = (el, txt) => { el.setAttribute('aria-label', txt); el.innerHTML = [...txt].map((c, i) => `<span class="slot" style="--i:${i}" aria-hidden="true">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join(''); };

let io;
function reveal(root = document) {
  split(root);
  io = io || new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const t = e.target; t.classList.add('in', 'go');
    $$('[data-shuffle]', t).forEach(shuffle); if (t.matches('[data-shuffle]')) shuffle(t);
    if (t.dataset.count) countUp(t, +t.dataset.count, {suf: t.dataset.suf || ''});
    io.unobserve(t);
  }), {threshold: .15});
  $$('.reveal,.split:not([data-auto]),[data-shuffle],[data-count],.pop', root).forEach(el => io.observe(el));
  if (!document.documentElement.classList.contains('intro')) $$('[data-auto]', root).forEach(x => x.classList.add('go'));
}

/* ---------- scroll: progress + parallax ---------- */
const onScroll = [];
function scrolly() {
  let ticking = false;
  const run = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (!RM) $$('.blob,[data-speed]').forEach(b => { const r = b.parentElement.getBoundingClientRect(); b.style.translate = `0 ${r.top * +(b.dataset.speed || .1)}px`; });
    onScroll.forEach(f => f());
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, {passive: true});
  run();
}

/* ---------- myš: záře, magnet, tilt + spotlight, patička ---------- */
function pointerFx(root = document) {
  if (!FINE || RM) return;
  if (root === document && !pointerFx.done) {
    pointerFx.done = 1;
    const glow = $('#glow');
    addEventListener('pointermove', e => { glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, {passive: true});
    const w = $('#word');
    w.addEventListener('pointermove', e => { const r = w.getBoundingClientRect(); w.style.setProperty('--fx', (e.clientX - r.left) + 'px'); w.style.setProperty('--fy', (e.clientY - r.top) + 'px'); });
  }
  $$('.mag', root).forEach(b => {
    if (b.dataset.fx) return; b.dataset.fx = 1;
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .3}px,${(e.clientY - r.top - r.height / 2) * .4}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
  $$('.tilt', root).forEach(c => {
    if (c.dataset.fx) return; c.dataset.fx = 1;
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--x', x + 'px'); c.style.setProperty('--y', y + 'px');
      const k = c.classList.contains('rider') ? .4 : 1;
      c.style.transform = `perspective(900px) rotateX(${(y / r.height - .5) * -9 * k}deg) rotateY(${(x / r.width - .5) * 11 * k}deg) translateY(-4px)`;
    });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* ---------- částice: konfety, jiskry, ohňostroj ---------- */
const FX = []; let fxRun = false;
const COLS = ['#ff5b1f', '#c8ff2e', '#2f45ff', '#ff3d8b', '#7fd6ff'];
function fxLoop() {
  const c = $('#confetti'), ctx = c.getContext('2d');
  if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; }
  ctx.clearRect(0, 0, c.width, c.height);
  for (let i = FX.length - 1; i >= 0; i--) {
    const p = FX[i];
    p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy; p.life -= p.decay; p.r += p.vr;
    if (p.life <= 0 || p.y > c.height + 30) { FX.splice(i, 1); continue; }
    ctx.globalAlpha = Math.min(1, p.life); ctx.fillStyle = p.c;
    if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }
    else if (p.kind === 'txt') { ctx.font = `${p.s}px serif`; ctx.fillText(p.t, p.x, p.y); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * p.life, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  if (FX.length) requestAnimationFrame(fxLoop); else fxRun = false;
}
function emit(list) { if (RM) return; FX.push(...list); if (FX.length > 900) FX.splice(0, FX.length - 900); if (!fxRun) { fxRun = true; requestAnimationFrame(fxLoop); } }
const part = o => ({vx: 0, vy: 0, g: 0, drag: 1, life: 1, decay: .02, r: 0, vr: 0, s: 3, kind: 'dot', c: COLS[Math.random() * 5 | 0], ...o});
function confetti(x = innerWidth / 2, y = innerHeight / 2) {
  emit(Array.from({length: 150}, () => part({x, y, kind: 'conf', vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, g: .45, drag: .99, decay: .006, r: Math.random() * 6.3, vr: (Math.random() - .5) * .4, s: 6 + Math.random() * 6})));
  emit(Array.from({length: 14}, () => part({x, y, kind: 'txt', t: Math.random() < .5 ? '💸' : '🏁', vx: (Math.random() - .5) * 12, vy: -Math.random() * 14 - 4, g: .4, drag: .99, decay: .008, s: 22 + Math.random() * 14})));
}
function burst(x, y, n = 14, speed = 5) {
  emit(Array.from({length: n}, (_, i) => { const a = i / n * 6.283 + Math.random() * .3, v = speed * (.6 + Math.random() * .6); return part({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: .92, decay: .035, s: 2.6, c: COLS[i % 5]}); }));
}
function fireworks() {
  for (let k = 0; k < 5; k++) setTimeout(() => {
    const x = innerWidth * (.2 + Math.random() * .6), y = innerHeight * (.15 + Math.random() * .35), col = [COLS[k % 5], '#fff'];
    emit(Array.from({length: 70}, (_, i) => { const a = i / 70 * 6.283, v = 3 + Math.random() * 4; return part({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .06, drag: .975, decay: .012, s: 2.4, c: col[i % 2]}); }));
  }, k * 260);
}
addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch' || e.isPrimary) burst(e.clientX, e.clientY, 10, 4);
  const b = e.target.closest('.btn,.chip'); if (!b || RM) return; // 21st waterripple
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
  s.className = 'rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.append(s); setTimeout(() => s.remove(), 700);
}, {passive: true});

/* ---------- canvas: DPR + běží jen když je vidět ---------- */
function loop(canvas, draw) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, vis = false, raf = 0;
  const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(ctx, w, h, performance.now()); };
  const frame = t => { draw(ctx, w, h, t); if (vis && !RM) raf = requestAnimationFrame(frame); };
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis && !RM) raf = requestAnimationFrame(frame); }).observe(canvas);
  return {redraw: () => draw(ctx, w, h, performance.now())};
}

/* ---------- 21st Shader Animation → WebGL „rychlostní“ gradient v hero ---------- */
function shader(c) {
  const gl = c.getContext && c.getContext('webgl', {antialias: false});
  if (!gl) return; // zůstane CSS gradient
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float dk;
  void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
  float s=0.;for(int i=1;i<6;i++){float f=float(i);p+=vec2(.5/f*sin(f*p.y*1.6+t*.35+m.x*2.),.4/f*cos(f*p.x*1.3+t*.3+m.y*2.));}
  float streak=smoothstep(.0,.9,sin(p.x*3.+p.y*1.2-t*.6)*.5+.5);
  vec3 cream=mix(vec3(1.,.957,.886),vec3(.08,.07,.17),dk);
  vec3 c=mix(cream,vec3(1.,.36,.12),smoothstep(.55,1.,streak)*.55);
  c=mix(c,vec3(.18,.27,1.),smoothstep(.75,1.,sin(p.y*2.4-t*.25)*.5+.5)*.35);
  c=mix(c,vec3(.78,1.,.18),smoothstep(.93,1.,streak)*.6);
  float lines=smoothstep(.992,1.,sin((uv.x*1.2-uv.y*.5)*70.-t*4.))*.12;c=mix(c,vec3(1.),lines);
  c=mix(cream,c,smoothstep(.3,1.,uv.x+uv.y*.15));
  gl_FragColor=vec4(c,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), uR = U('r'), uT = U('t'), uM = U('m'), uD = U('dk');
  const m = {x: 0, y: 0, tx: 0, ty: 0};
  addEventListener('pointermove', e => { m.tx = e.clientX / innerWidth - .5; m.ty = .5 - e.clientY / innerHeight; }, {passive: true});
  let vis = true;
  const f = now => {
    m.x += (m.tx - m.x) * .05; m.y += (m.ty - m.y) * .05;
    gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uT, RM ? 6 : now / 1000); gl.uniform2f(uM, m.x, m.y);
    gl.uniform1f(uD, document.documentElement.dataset.theme === 'dark' ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (vis && !RM) requestAnimationFrame(f);
  };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !RM) requestAnimationFrame(f); }).observe(c);
  new ResizeObserver(() => { c.width = c.clientWidth * .6; c.height = c.clientHeight * .6; gl.viewport(0, 0, c.width, c.height); f(performance.now()); }).observe(c);
}

/* ================= model-závislé pomocníky ================= */
let M, NOW, scen = 'real';
try { const s = localStorage.getItem('souboj-scen'); if (s) scen = s; } catch (e) {}
const dayDate = d => new Date(M.START.getTime() + d * M.DAY);
const active = () => M.DATA.contestants.filter(c => c.status !== 'retired');
const fixHref = f => /^(https?:|\.\.\/|\/)/.test(f) ? f : ROOT + f;
function statusPill(c, r) {
  if (c.status === 'retired') return '<span class="pill wait">✕ Vyřazen</span>';
  const fresh = c.added != null && NOW - c.added < 3 ? '<span class="pill sell" style="margin-right:4px">Nový</span>' : '';
  if (c.real && Object.keys(c.real).length) return fresh + '<span class="pill real">● Prodává naostro</span>';
  if (c.build.progress < 100) return fresh + `<span class="pill build">◐ Staví ${c.build.progress} %</span>`;
  if (NOW < r.L) return fresh + '<span class="pill wait">○ Čeká na spuštění</span>';
  return fresh + '<span class="pill sell">● Prodává (model)</span>';
}
function scenSeg(el, onChange) {
  if (!M.DATA.scenarios[scen]) scen = 'real';
  el.innerHTML = Object.entries(M.DATA.scenarios).map(([k, s]) => `<button type="button" data-k="${k}" aria-pressed="${k === scen}">${s.name}</button>`).join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    scen = b.dataset.k; try { localStorage.setItem('souboj-scen', scen); } catch (e) {}
    $$('button', el).forEach(x => x.setAttribute('aria-pressed', x.dataset.k === scen));
    onChange();
  });
}

/* ---------- závodní dráha (originkit Light Cables + Wire Terrain → noční okruh) ---------- */
function raceTrack(canvas, getRows, getWeek) {
  const maxW = Math.floor(M.DEADLINE_DAY / 7);
  return loop(canvas, (ctx, w, h, t) => {
    const rows = getRows(), wk = getWeek();
    ctx.clearRect(0, 0, w, h);
    const n = rows.length, top = 34, laneH = (h - top - 14) / n, x0 = 200, x1 = w - 70;
    // cílová šachovnice a mřížka měsíců
    for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10; ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, h - 10); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = '600 11px ui-monospace,Menlo,monospace'; ctx.textAlign = 'center';
    [0, 25, 50, 75, 100].forEach(p => ctx.fillText(nf(p * 1000) + ' Kč', x0 + (x1 - x0) * p / 100, 18));
    const sq = 8;
    for (let y = top; y < h - 10; y += sq) for (let k = 0; k < 2; k++) { ctx.fillStyle = ((y - top) / sq + k) % 2 < 1 ? '#fff' : '#16132e'; ctx.fillRect(x1 + k * sq, y, sq, sq); }
    rows.forEach(({c, r}, i) => {
      const y = top + laneH * i + laneH / 2;
      const v = wk <= 0 ? 0 : r.cum[Math.min(wk, r.cum.length) - 1];
      const p = clamp(v / M.DATA.meta.target, 0, 1), x = x0 + (x1 - x0) * p;
      const col = riderColor(c);
      ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(x0, y + laneH / 2); ctx.lineTo(x1, y + laneH / 2); ctx.stroke(); ctx.setLineDash([]);
      // světelná stopa
      const g = ctx.createLinearGradient(x0, 0, x, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, col);
      ctx.strokeStyle = g; ctx.lineWidth = Math.max(3, laneH * .22); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x, y); ctx.stroke(); ctx.lineWidth = 1;
      // auto
      const bob = RM ? 0 : Math.sin(t / 160 + i) * (p > 0 && p < 1 ? 1.2 : 0);
      ctx.save(); ctx.translate(x, y + bob);
      ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(-16, -laneH * .26, 30, laneH * .52, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff'; ctx.font = `400 ${Math.max(11, laneH * .34)}px Tanker,Impact,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(c.bib, -1, 1); ctx.restore();
      if (p >= 1) { ctx.font = `${Math.max(14, laneH * .5)}px serif`; ctx.fillText('🏆', x1 + 34, y); }
      ctx.fillStyle = 'rgba(255,244,226,.92)'; ctx.font = `700 ${Math.min(14, laneH * .42)}px Satoshi,system-ui,sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(c.name.length > 19 ? c.name.slice(0, 18) + '…' : c.name, x0 - 14, y);
    });
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  });
}

/* ---------- pixelový robot (fin-agent) ---------- */
const ROBOT_MAP = ['.......BB.......', '.......BB.......', '.......SS.......', '...HHHHHHHHHH...', '..HHHHHHHHHHHh..', '.KHVVVVVVVVVVhK.', '.KHVVVVVVVVVVhK.', '.KHVVVVVVVVVVhK.', '..HVVVVVVVVVVh..', '..HHHHHHHHHHHh..', '..HHHMmMmMmHHh..', '...HHHHHHHHhh...', '......NNNN......', '...TTTTTTTTTt...', '..TTTTTTTTTTTt..', '..TTCCCCTTGTTt..', '..TTCCCCTTrTTt..', '..TTTTTTTTTTTt..', '...TTTTTTTTTt...', '....LL....LL....', '...FFF....FFF...'];
const ROBOT_COL = {B: '#ff3d8b', S: '#9aa3ad', H: '#ff5b1f', h: '#c4430f', K: '#9aa3ad', V: '#17191d', M: '#3a1a08', m: '#8a3d16', N: '#9aa3ad', T: '#ff5b1f', t: '#c4430f', C: '#c8ff2e', G: '#3ddc84', r: '#ff3d8b', L: '#9aa3ad', F: '#5d636b', A: '#c4430f'};
function robotSVG() {
  const px = (x, y, c) => `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`;
  let body = '';
  ROBOT_MAP.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') body += px(x, y, ROBOT_COL[ch]); }));
  const arm = pts => pts.map(([x, y], i) => px(x, y, i === pts.length - 1 ? '#5d636b' : ROBOT_COL.A)).join('');
  const eo = [[4, 6], [5, 6], [4, 7], [5, 7], [10, 6], [11, 6], [10, 7], [11, 7]].map(([x, y]) => px(x, y, '#57f0ff')).join('');
  const ec = [[4, 7], [5, 7], [10, 7], [11, 7]].map(([x, y]) => px(x, y, '#57f0ff')).join('');
  return `<svg class="robot" viewBox="-0.5 -0.5 17 22" shape-rendering="crispEdges" role="img" aria-label="Pixelový robot Claude, klikni a zamává">${body}<g class="arm-l">${arm([[1, 14], [0, 15], [0, 16], [0, 17]])}</g><g class="arm-r">${arm([[14, 14], [15, 15], [15, 16], [15, 17]])}</g><g class="arm-w" style="display:none">${arm([[14, 14], [15, 13], [15, 12], [15, 11]])}</g><g class="eyes"><g class="eo">${eo}</g><g class="ec" style="display:none">${ec}</g></g></svg>`;
}
function wakeRobot(svg) {
  const eo = $('.eo', svg), ec = $('.ec', svg), aw = $('.arm-w', svg), ar = $('.arm-r', svg);
  const blink = () => { eo.style.display = 'none'; ec.style.display = ''; setTimeout(() => { eo.style.display = ''; ec.style.display = 'none'; }, 140); setTimeout(blink, 2600 + Math.random() * 3200); };
  if (!RM) setTimeout(blink, 1500);
  let waving = 0;
  svg.addEventListener('click', () => { if (waving) return; waving = 1; let n = 0; const f = () => { const up = n % 2 === 0; aw.style.display = up ? '' : 'none'; ar.style.display = up ? 'none' : ''; if (++n < 6) setTimeout(f, 220); else waving = 0; }; f(); });
  addEventListener('pointermove', e => {
    const r = svg.getBoundingClientRect(); if (!r.width) return;
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .33), d = Math.hypot(dx, dy) || 1;
    $('.eyes', svg).setAttribute('transform', `translate(${clamp(Math.round(dx / d * 1.4), -1, 1)} ${clamp(Math.round(dy / d * 1.2), -1, 1)})`);
  }, {passive: true});
}

/* ================= stránky ================= */
const PAGE_FN = {};

PAGE_FN.home = () => {
  const D = M.DATA, rows = M.standings('real', NOW), lead = rows[0];
  shader($('#shader'));
  // typewriter s měnícími se slovy (kawai Typewriter)
  const words = active().map(c => c.name.toLowerCase());
  const el = $('#typed');
  if (RM) el.textContent = words[0];
  else { let w = 0, n = 0, del = false; (function tick() { const word = words[w]; n += del ? -1 : 1; el.textContent = word.slice(0, n); let wait = del ? 30 : 65; if (!del && n === word.length) { del = true; wait = 1500; } else if (del && n === 0) { del = false; w = (w + 1) % words.length; wait = 280; } setTimeout(tick, wait); })(); }
  // tabule
  const today = new Date(), t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.max(0, Math.round((M.DEADLINE - t) / M.DAY));
  const real = D.contestants.reduce((s, c) => s + Object.values(c.real || {}).reduce((a, b) => a + Number(b), 0), 0);
  $('#board').innerHTML = `
    <div class="tile lead1 tilt reveal"><span class="k">🏆 Vede · #${lead.c.bib}</span><span class="v">${esc(lead.c.name)}</span><span class="s">${lead.r.hit ? '100 000 Kč dne ' + M.fmtD(dayDate(lead.r.hitDay)) : 'k 30. 6. ' + M.kcs(lead.r.atDeadline)}, realistický scénář</span></div>
    <div class="tile tilt reveal"><span class="k">Do prázdnin</span><span class="v num" data-count="${days}" data-suf=" dní">0</span><span class="s">cíl 30. 6. 2027</span></div>
    <div class="tile tilt reveal"><span class="k">Na trati</span><span class="v num" data-count="${active().length}" data-suf=" jezdců">0</span><span class="s">týden ${NOW} z ${Math.floor(M.DEADLINE_DAY / 7)}</span></div>
    <div class="tile tilt reveal"><span class="k">Skutečně vyděláno</span><span class="v num">${M.kc(real)}</span><span class="s">zbytek je model, ne výplata</span></div>`;
  $('#status').textContent = D.meta.status;
  $('#upd').textContent = `Aktualizace ${D.meta.updated} · další běh A ${D.meta.nextA.replace(' večer', '')}`;
  // marquee: jezdci a jejich odhad
  const mq = (id, arr) => { const h = arr.map(x => `<span>${x}</span><span aria-hidden="true">✦</span>`).join(''); $(id).innerHTML = h + h; };
  mq('#mq1', rows.filter(x => x.c.status !== 'retired').map(x => `#${x.c.bib} ${esc(x.c.name)}`));
  mq('#mq2', ['🏁 Start 23. 11. 2026', '💸 Cíl 100 000 Kč čistého', '⏱️ Do 30. 6. 2027', '🤖 Práci dělá Claude', '📅 Středa + neděle', '🏆 Vyhlášení 4. 7. 2027']);
  // mini závod na úvodu: přehraj sezónu
  const cv = $('#homeRace'); let wk = NOW, playing = null;
  const out = $('#homeWk');
  const top5 = rows.filter(x => x.c.status !== 'retired').slice(0, 6);
  const tr = raceTrack(cv, () => top5, () => wk);
  const label = () => { out.textContent = 'Týden ' + wk; };
  label();
  $('#homePlay').addEventListener('click', e => {
    clearInterval(playing); wk = 0; label(); tr.redraw();
    playing = setInterval(() => { wk++; label(); tr.redraw(); if (wk >= Math.floor(M.DEADLINE_DAY / 7) + 1) { clearInterval(playing); confetti(innerWidth / 2, innerHeight * .6); $('#homeMsg').textContent = top5[0].r.hit ? `🏆 ${top5[0].c.name} protíná cíl ${M.fmtD(dayDate(top5[0].r.hitDay))}.` : `Do prázdnin nikdo nedojel. Nejdál je ${top5[0].c.name}.`; } }, RM ? 1 : 110);
    burst(e.clientX, e.clientY, 20, 6);
  });
  $('#share').addEventListener('click', async e => {
    fireworks(); confetti(e.clientX, e.clientY);
    const url = location.href.split('#')[0];
    try { if (navigator.share) { await navigator.share({title: document.title, url}); $('#shared').textContent = '🎉 Díky za sdílení!'; } else { await navigator.clipboard.writeText(url); $('#shared').textContent = '✓ Odkaz zkopírován'; } } catch { $('#shared').textContent = url; }
  });
  $$('.hero .btn.primary').forEach(b => b.addEventListener('click', e => confetti(e.clientX, e.clientY)));
};

PAGE_FN.poradi = () => {
  const D = M.DATA; let selected = null, rows = [];
  const weeksShown = Math.floor(M.DEADLINE_DAY / 7) + 1;
  function tower() {
    const lead = rows[0].r;
    $('#tower').innerHTML = rows.map(({c, r}, i) => {
      const out = c.status === 'retired';
      const finish = r.hit ? `<b style="color:var(--ok)">${M.fmtD(dayDate(r.hitDay))}</b>` : r.hitDay != null ? `<span class="muted">až ${M.fmtD(dayDate(r.hitDay))}</span>` : '<span class="muted">ani do 3 let</span>';
      let gap = '–';
      if (i > 0 && !out) gap = lead.hitDay != null && r.hitDay != null ? '+' + Math.round((r.hitDay - lead.hitDay) / 7) + ' týd.' : '−' + M.kcs(lead.atDeadline - r.atDeadline);
      const pct = clamp(r.atDeadline / D.meta.target * 100, 0, 100);
      return `<tr class="${i === 0 ? 'p1' : ''} ${selected === c.id ? 'is-sel' : ''}" style="${out ? 'opacity:.55' : ''}" data-id="${c.id}" tabindex="0" aria-label="${esc(c.name)}, pozice ${i + 1}">
        <td class="pos">${out ? '–' : i + 1}</td>
        <td><div class="who"><span class="bib" style="background:${riderColor(c)}">#${c.bib}</span><div><b>${esc(c.name)}</b><span>${esc(c.short)}</span></div></div></td>
        <td>${statusPill(c, r)}</td><td>${finish}</td><td class="n">${gap}</td><td class="n">${M.kc(r.atDeadline)}</td>
        <td><div class="lane" title="${Math.round(pct)} % cíle k 30. 6."><span class="fill" style="width:${pct}%;background:${riderColor(c)}"></span><span class="flag"></span></div></td>
        <td class="n">${c.autonomy} %</td><td class="n">${nf(c.youWeek, 1)} h</td></tr>`;
    }).join('');
  }
  const W = 1060, H = 420, Mg = {l: 64, r: 150, t: 16, b: 34};
  const niceMax = v => [50000, 100000, 150000, 200000, 250000, 300000, 400000, 500000, 750000, 1e6].find(s => s >= v) || Math.ceil(v / 1e5) * 1e5;
  function chart() {
    const svg = $('#chart');
    const maxV = niceMax(Math.max(D.meta.target * 1.2, ...rows.map(x => x.r.cum[weeksShown - 1])));
    const x = d => Mg.l + d / (weeksShown * 7) * (W - Mg.l - Mg.r), y = v => Mg.t + (1 - Math.max(0, v) / maxV) * (H - Mg.t - Mg.b);
    let g = '';
    const yStep = maxV <= 150000 ? 25000 : maxV <= 300000 ? 50000 : 100000;
    for (let v = 0; v <= maxV; v += yStep) g += `<line x1="${Mg.l}" x2="${W - Mg.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${Mg.l - 8}" y="${y(v) + 4}" text-anchor="end">${v ? v / 1000 + ' tis.' : '0'}</text>`;
    for (let m = 0; m < 9; m++) {
      const dt = new Date(Date.UTC(2026, 11 + m, 1)), d = Math.round((dt - M.START) / M.DAY);
      if (d < 0 || d > weeksShown * 7) continue;
      g += `<text x="${x(d)}" y="${H - Mg.b + 18}" text-anchor="middle">${['led', 'úno', 'bře', 'dub', 'kvě', 'čvn', 'čvc', 'srp', 'zář', 'říj', 'lis', 'pro'][dt.getUTCMonth()]}</text>`;
    }
    g += `<line x1="${Mg.l}" x2="${W - Mg.r}" y1="${y(D.meta.target)}" y2="${y(D.meta.target)}" stroke="var(--orange)" stroke-width="2" stroke-dasharray="6 4"/><text x="${W - Mg.r + 6}" y="${y(D.meta.target) + 4}" style="fill:var(--orange);font-weight:800">cíl 100 tis.</text>`;
    g += `<line x1="${x(M.DEADLINE_DAY + 1)}" x2="${x(M.DEADLINE_DAY + 1)}" y1="${Mg.t}" y2="${H - Mg.b}" stroke="var(--ink)" stroke-dasharray="2 3"/><text x="${x(M.DEADLINE_DAY + 1) - 4}" y="${Mg.t + 10}" text-anchor="end">prázdniny</text>`;
    if (NOW > 0) g += `<line x1="${x(NOW * 7)}" x2="${x(NOW * 7)}" y1="${Mg.t}" y2="${H - Mg.b}" stroke="var(--muted)"/><text x="${x(NOW * 7) + 4}" y="${H - Mg.b - 6}">dnes</text>`;
    const path = r => { let p = `M${x(0)},${y(0)}`; for (let w = 0; w < weeksShown; w++) p += ` L${x((w + 1) * 7)},${y(r.cum[w])}`; return p; };
    const sel = rows.find(z => z.c.id === selected) || rows[0], sc = riderColor(sel.c);
    rows.forEach(z => { if (z !== sel) g += `<path d="${path(z.r)}" fill="none" stroke="${riderColor(z.c)}" stroke-opacity=".28" stroke-width="1.6"/>`; });
    g += `<path d="${path(sel.r)} L${x(weeksShown * 7)},${y(0)} L${x(0)},${y(0)}Z" fill="${sc}" fill-opacity=".12"/>`;
    g += `<path class="draw" d="${path(sel.r)}" fill="none" stroke="${sc}" stroke-width="3.5" stroke-linejoin="round" pathLength="1"/>`;
    const endV = sel.r.cum[weeksShown - 1];
    g += `<circle cx="${x(weeksShown * 7)}" cy="${y(endV)}" r="6" fill="${sc}" stroke="var(--paper)" stroke-width="2.5"/><text class="lbl" x="${x(weeksShown * 7) + 10}" y="${clamp(y(endV) + 4, Mg.t + 12, H - Mg.b - 4)}">${esc(sel.c.name)}</text>`;
    if (sel.r.hit) g += `<text x="${x(sel.r.hitDay + 1)}" y="${y(D.meta.target) - 10}" text-anchor="middle" font-size="20">🏁</text>`;
    g += `<line id="cross" x1="0" x2="0" y1="${Mg.t}" y2="${H - Mg.b}" stroke="var(--muted)" visibility="hidden"/><rect id="hit" x="${Mg.l}" y="${Mg.t}" width="${W - Mg.l - Mg.r}" height="${H - Mg.t - Mg.b}" fill="transparent"/>`;
    svg.innerHTML = g;
    const p = $('.draw', svg); if (!RM) p.animate([{strokeDasharray: '1 1', strokeDashoffset: 1}, {strokeDasharray: '1 1', strokeDashoffset: 0}], {duration: 1100, easing: 'cubic-bezier(.22,1,.36,1)'});
    $('#selHint').innerHTML = `Vybráno: <b>${esc(sel.c.name)}</b>, k 30. 6. ${M.kc(sel.r.atDeadline)}`;
    const tip = $('#tip'), box = $('#chartbox'), cross = $('#cross', svg);
    $('#hit', svg).addEventListener('pointermove', ev => {
      const rect = svg.getBoundingClientRect();
      const w = clamp(Math.round(((ev.clientX - rect.left) / rect.width * W - Mg.l) / (W - Mg.l - Mg.r) * weeksShown) - 1, 0, weeksShown - 1);
      const cx = x((w + 1) * 7); cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
      const list = rows.map(z => ({n: z.c.name, v: z.r.cum[w], s: z === sel})).sort((a, b) => b.v - a.v).slice(0, 8);
      tip.innerHTML = `<div class="d">Týden ${w} · do ${M.fmtD(dayDate(w * 7 + 6))}</div>` + list.map(l => `<div class="r ${l.s ? 's' : ''}"><span>${esc(l.n)}</span><span>${M.kcs(l.v)}</span></div>`).join('');
      tip.style.display = 'block';
      const bx = box.getBoundingClientRect(); let left = ev.clientX - bx.left + 14; if (left + 240 > bx.width) left -= 268;
      tip.style.left = Math.max(4, left) + 'px'; tip.style.top = Math.max(4, ev.clientY - bx.top - 60) + 'px';
    });
    $('#hit', svg).addEventListener('pointerleave', () => { tip.style.display = 'none'; cross.setAttribute('visibility', 'hidden'); });
  }
  function select(id) { selected = id; $$('#tower tr').forEach(tr => tr.classList.toggle('is-sel', tr.dataset.id === id)); chart(); }
  $('#tower').addEventListener('click', e => { const tr = e.target.closest('tr'); if (tr) select(tr.dataset.id); });
  $('#tower').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const tr = e.target.closest('tr'); if (tr) { e.preventDefault(); select(tr.dataset.id); } } });
  // dráha + přehrávání po týdnech
  const maxW = Math.floor(M.DEADLINE_DAY / 7) + 1;
  const rng = $('#wk'); rng.max = maxW; rng.value = maxW; // výchozí pohled: stav k prázdninám (dnes stojí skoro všichni na startu)
  const tr = raceTrack($('#race'), () => rows, () => +rng.value);
  const lbl = () => { const w = +rng.value; $('#wkOut').textContent = 'Týden ' + w; $('#wkDate').textContent = 'do ' + M.fmtD(dayDate(Math.max(0, w * 7 - 1))); tr.redraw(); };
  rng.addEventListener('input', lbl);
  let play = null;
  $('#play').addEventListener('click', () => {
    if (play) { clearInterval(play); play = null; $('#play').textContent = '▶ Přehrát sezónu'; return; }
    if (+rng.value >= maxW) rng.value = 0;
    $('#play').textContent = '⏸ Pauza';
    play = setInterval(() => { rng.value = +rng.value + 1; lbl(); if (+rng.value >= maxW) { clearInterval(play); play = null; $('#play').textContent = '▶ Přehrát sezónu'; confetti(innerWidth / 2, innerHeight / 2); } }, RM ? 1 : 140);
  });
  $('#today').addEventListener('click', () => { rng.value = NOW; lbl(); });
  function render() { rows = M.standings(scen, NOW); if (!selected) selected = rows[0].c.id; tower(); chart(); lbl(); }
  scenSeg($('#scen'), render);
  render();
};

PAGE_FN.jezdci = () => {
  const D = M.DATA; let filter = 'all', rows = [];
  function render() {
    rows = M.standings(scen, NOW);
    const order = D.contestants.slice().sort((a, b) => ((a.status === 'retired') - (b.status === 'retired')) || a.bib - b.bib)
      .filter(c => filter === 'all' || (filter === 'hit' ? rows.find(z => z.c.id === c.id).r.hit : c.group === filter));
    $('#count').textContent = order.length + ' ' + (order.length === 1 ? 'jezdec' : order.length < 5 ? 'jezdci' : 'jezdců');
    $('#riders').innerHTML = order.map(c => {
      const r = rows.find(z => z.c.id === c.id).r, pos = rows.findIndex(z => z.c.id === c.id) + 1;
      const last = c.work[c.work.length - 1] || {w: '–', text: 'Zatím nic.'}, s = c.sale, col = riderColor(c);
      const params = [];
      if (s.peak) params.push(['Cena za ' + s.unit, M.kc(s.price)], ['Poplatky platformy', Math.round(s.fee * 100) + ' %' + (s.fix ? ' + ' + s.fix + ' Kč' : '')], ['Špička (' + s.unit + ' / týden)', nf(s.peak, 1)]);
      if (c.rec) params.push(['Předplatné ' + c.rec.label, M.kc(c.rec.price)], ['Odchod za měsíc', Math.round(c.rec.churn * 100) + ' %']);
      if (c.rec && c.rec.peak) params.push(['Noví předplatitelé / týden', nf(c.rec.peak, 1)]);
      params.push(['Náběh', s.ramp + ' týdnů'], ['Výroba', c.build.weeks + ' týd., hotovo ' + c.build.progress + ' %'], ['Náklady / týden', M.kc(c.costWeek || 0)], ['Vstupní vklad', M.kc(c.startCost || 0)], ['Spuštění (model)', M.fmtD(dayDate(r.L * 7))]);
      const subs = c.rec && !s.peak, priceMax = subs ? Math.round(c.rec.price * 3) : Math.round(s.price * 2.5), peakVal = subs ? c.rec.peak : s.peak, peakMax = Math.max(1, Math.round(peakVal * 30) / 10);
      return `<article class="rider tilt ${c.status === 'retired' ? 'is-out' : ''}" style="--rc:${col}" id="c-${c.id}">
        <div class="t"><div style="display:flex;gap:6px;align-items:center"><span class="bib" style="background:${col}">#${c.bib}</span><span class="pill wait">Běh ${c.group} · ${c.group === 'A' ? 'neděle' : 'středa'}</span></div>${c.status === 'retired' ? '<span class="pill wait">mimo soutěž</span>' : `<span class="pill ${r.hit ? 'sell' : 'wait'}">${pos}. místo</span>`}</div>
        <div><h3>${esc(c.name)}</h3><p class="tag">${esc(c.tag)}</p></div>
        ${c.status === 'retired' ? `<p class="work"><b>Vyřazen:</b> ${esc(c.retiredWhy)}</p>` : ''}
        ${c.idea ? `<p class="src">Nápad přidán v týdnu ${c.added}: ${c.ideaUrl ? `<a href="${esc(c.ideaUrl)}" target="_blank" rel="noopener">${esc(c.idea)}</a>` : esc(c.idea)}</p>` : ''}
        <div class="mini"><div><span>100 000 Kč</span><b>${r.hit ? M.fmtDs(dayDate(r.hitDay)) : 'nestihne'}</b></div><div><span>K 30. 6.</span><b class="num">${M.kcs(r.atDeadline)}</b></div><div><span>Autonomie</span><b>${c.autonomy} %</b></div></div>
        <div>${statusPill(c, r)}</div>
        <div><div class="lab">Výroba ${c.build.progress} %</div><div class="prog"><i style="width:0" data-w="${c.build.progress}"></i></div></div>
        <dl class="plan"><dt>Zákazník</dt><dd>${esc(c.plan.zakaznik)}</dd><dt>Nabídka</dt><dd>${esc(c.plan.nabidka)}</dd><dt>Kanál</dt><dd>${esc(c.plan.kanal)}</dd><dt>První platící</dt><dd>${esc(c.plan.prvni)}</dd><dt>Zisk z prodeje</dt><dd>${esc(c.plan.ekonomika)}</dd></dl>
        <div><div class="lab">Poslední odevzdávka · týden ${last.w}</div><p class="work">${esc(last.text)}${last.file ? ` <a href="${esc(fixHref(last.file))}">Otevřít práci →</a>` : ''}</p></div>
        <div><div class="lab">Příští týden odevzdá</div><p class="small" style="margin:0">${esc(c.next)}</p></div>
        <details><summary>Páky a dělba práce</summary>
          <div class="lab" style="margin-top:10px">Páky k vyššímu výdělku</div><ul class="tight">${c.levers.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
          <div class="two" style="margin-top:10px"><div><div class="lab">Dělá Claude</div><ul class="tight">${c.claude.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><div><div class="lab">Děláš ty (${nf(c.youOnce, 1)} h jednou, ${nf(c.youWeek, 1)} h týdně)</div><ul class="tight">${c.you.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></div>
          ${c.work.length > 1 ? `<div class="lab" style="margin-top:10px">Všechny odevzdávky</div><ul class="tight">${c.work.map(w => `<li>Týden ${w.w}: ${w.file ? `<a href="${esc(fixHref(w.file))}">${esc(w.text.slice(0, 90))}${w.text.length > 90 ? '…' : ''}</a>` : esc(w.text)}</li>`).join('')}</ul>` : ''}
        </details>
        <details><summary>Model, rizika a zdroje</summary>
          <table class="params"><tbody>${params.map(p => `<tr><td>${esc(p[0])}</td><td>${esc(p[1])}</td></tr>`).join('')}</tbody></table>
          <p class="small"><b>Proč tato čísla:</b> ${esc(c.why)}</p>
          <div class="lab">Rizika</div><ul class="tight">${c.risks.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
          <p class="src">${c.sources.length ? 'Zdroje: ' + c.sources.map(z => `<a href="${esc(z.u)}" target="_blank" rel="noopener">${esc(z.t)}</a>`).join(' · ') : 'Prodeje jsou odhad Clauda, zatím bez měřeného zdroje.'}</p>
        </details>
        <details><summary>Co kdyby… 🎚️</summary>
          <div class="whatif" data-id="${c.id}">
            <div class="ctl"><label for="wp-${c.id}">${subs ? 'Předplatné / měs.' : 'Cena za ' + esc(s.unit)}</label><output id="wpo-${c.id}"></output><input type="range" id="wp-${c.id}" min="${Math.max(1, Math.round(priceMax / 25))}" max="${priceMax}" step="${priceMax > 5000 ? 100 : priceMax > 1000 ? 10 : 1}" value="${subs ? c.rec.price : s.price}"></div>
            <div class="ctl"><label for="wk-${c.id}">${subs ? 'Noví předplatitelé / týden' : 'Špička: ' + esc(s.unit) + ' / týden'}</label><output id="wko-${c.id}"></output><input type="range" id="wk-${c.id}" min="0.1" max="${peakMax}" step="0.1" value="${peakVal}"></div>
            <div class="res" id="wr-${c.id}" aria-live="polite"></div>
            <p class="small muted" style="margin:0">Přepočet jen u tebe v prohlížeči, scénář ${esc(M.DATA.scenarios[scen].name.toLowerCase())}. Data se nemění.</p>
          </div>
        </details>
      </article>`;
    }).join('');
    $$('.whatif').forEach(el => {
      const c = D.contestants.find(z => z.id === el.dataset.id), pr = $('input[id^="wp-"]', el), pk = $('input[id^="wk-"]', el);
      let hitBefore = null;
      const upd = () => {
        const copy = structuredClone(c), subs = c.rec && !c.sale.peak;
        if (subs) { copy.rec.price = +pr.value; copy.rec.peak = +pk.value; } else { copy.sale.price = +pr.value; copy.sale.peak = +pk.value; }
        const r = M.simulate(copy, D.scenarios[scen], NOW);
        $('#wpo-' + c.id).textContent = M.kc(+pr.value); $('#wko-' + c.id).textContent = nf(+pk.value, 1);
        $('#wr-' + c.id).textContent = r.hit ? '🏁 100 000 Kč ' + M.fmtD(dayDate(r.hitDay)) : 'K 30. 6.: ' + M.kc(r.atDeadline);
        if (hitBefore === false && r.hit) { const b = el.getBoundingClientRect(); confetti(b.left + b.width / 2, b.top); }
        hitBefore = r.hit;
      };
      pr.addEventListener('input', upd); pk.addEventListener('input', upd); upd();
    });
    pointerFx($('#riders')); reveal($('#riders'));
    requestAnimationFrame(() => $$('.prog i[data-w]').forEach(i => { i.style.width = i.dataset.w + '%'; }));
    if (location.hash) $(location.hash)?.scrollIntoView({block: 'start'});
  }
  $('#filter').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; $$('#filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); });
  scenSeg($('#scen'), render);
  render();
};

PAGE_FN.simulator = () => {
  const D = M.DATA, rows = M.standings('real', NOW), lead = rows[0];
  const sel = $('#preset'), inputs = {price: $('#sPrice'), peak: $('#sPeak'), ramp: $('#sRamp'), build: $('#sBuild'), fee: $('#sFee'), cost: $('#sCost')};
  sel.innerHTML = `<option value="">Vlastní nápad</option>` + active().map(c => `<option value="${c.id}">#${c.bib} ${esc(c.name)}</option>`).join('');
  let sc = 'real', wasHit = false;
  $('#sScen').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sc = b.dataset.k; $$('#sScen button').forEach(x => x.setAttribute('aria-pressed', x === b)); update(); });
  sel.addEventListener('change', () => {
    const c = D.contestants.find(z => z.id === sel.value); if (!c || !c.sale.peak) return update();
    inputs.price.value = c.sale.price; inputs.peak.value = c.sale.peak; inputs.ramp.value = c.sale.ramp;
    inputs.build.value = Math.max(0, Math.ceil((100 - c.build.progress) / (100 / c.build.weeks))); inputs.fee.value = Math.round(c.sale.fee * 100); inputs.cost.value = c.costWeek || 0;
    update();
  });
  Object.values(inputs).forEach(i => i.addEventListener('input', () => { sel.value = ''; update(); }));
  const me = () => ({id: 'me', bib: 0, name: 'Tvůj jezdec', build: {weeks: Math.max(1, +inputs.build.value), progress: +inputs.build.value ? 0 : 100}, setup: 1, sale: {unit: 'prodej', price: +inputs.price.value, fee: +inputs.fee.value / 100, fix: 0, peak: +inputs.peak.value, ramp: +inputs.ramp.value}, rec: null, costWeek: +inputs.cost.value, real: {}});
  const fig = $('#simChart'); let last = null;
  function draw() {
    if (!last) return;
    const W = fig.clientWidth, H = fig.clientHeight, P = {l: 50, r: 20, t: 14, b: 26}, weeks = Math.floor(M.DEADLINE_DAY / 7) + 1;
    const maxV = Math.max(D.meta.target * 1.15, last.cum[weeks - 1], lead.r.cum[weeks - 1]);
    const x = w => P.l + w / weeks * (W - P.l - P.r), y = v => P.t + (1 - Math.max(0, v) / maxV) * (H - P.t - P.b);
    const pts = r => Array.from({length: weeks + 1}, (_, w) => [x(w), y(w ? r.cum[w - 1] : 0)]);
    const ln = p => p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ',' + q[1].toFixed(1)).join('');
    const a = pts(last), b = pts(lead.r);
    let g = `<line x1="${P.l}" x2="${W - P.r}" y1="${y(D.meta.target)}" y2="${y(D.meta.target)}" stroke="#ff5b1f" stroke-dasharray="5 4"/><text x="${P.l + 4}" y="${y(D.meta.target) - 6}" fill="#ff5b1f" font-size="11">cíl 100 000 Kč</text>`;
    [0, .5, 1].forEach(k => g += `<text x="${P.l - 6}" y="${y(maxV * k) + 4}" fill="#a7a5d9" font-size="11" text-anchor="end">${nf(maxV * k / 1000)}k</text>`);
    g += `<path d="${ln(b)}" fill="none" stroke="#7fd6ff" stroke-width="2" stroke-dasharray="4 4"/>`;
    g += `<path d="${ln(a)} L${x(weeks)},${y(0)} L${x(0)},${y(0)}Z" fill="#c8ff2e" fill-opacity=".14"/><path d="${ln(a)}" fill="none" stroke="#c8ff2e" stroke-width="3"/>`;
    g += `<circle cx="${a[weeks][0]}" cy="${a[weeks][1]}" r="5" fill="#c8ff2e"/><circle cx="${b[weeks][0]}" cy="${b[weeks][1]}" r="4" fill="#7fd6ff"/>`;
    g += `<line id="sx" y1="${P.t}" y2="${H - P.b}" stroke="#a7a5d9" visibility="hidden"/><rect id="shit" x="${P.l}" y="${P.t}" width="${W - P.l - P.r}" height="${H - P.t - P.b}" fill="transparent"/>`;
    fig.setAttribute('viewBox', `0 0 ${W} ${H}`); fig.innerHTML = g;
    const tip = $('#simTip');
    $('#shit', fig).addEventListener('pointermove', e => {
      const r = fig.getBoundingClientRect(), w = clamp(Math.round((e.clientX - r.left - P.l) / (W - P.l - P.r) * weeks), 1, weeks);
      $('#sx', fig).setAttribute('x1', x(w)); $('#sx', fig).setAttribute('x2', x(w)); $('#sx', fig).setAttribute('visibility', 'visible');
      tip.style.display = 'block'; tip.style.left = Math.min(W - 230, e.clientX - r.left + 12) + 'px'; tip.style.top = (e.clientY - r.top - 40) + 'px';
      tip.innerHTML = `<div class="d">Týden ${w - 1}</div><div class="r s"><span>Tvůj jezdec</span><span>${M.kcs(last.cum[w - 1])}</span></div><div class="r"><span>${esc(lead.c.name)}</span><span>${M.kcs(lead.r.cum[w - 1])}</span></div>`;
    });
    $('#shit', fig).addEventListener('pointerleave', () => { tip.style.display = 'none'; $('#sx', fig).setAttribute('visibility', 'hidden'); });
  }
  new ResizeObserver(draw).observe(fig);
  function update() {
    const c = me(), r = M.simulate(c, D.scenarios[sc], NOW);
    $('#oPrice').textContent = M.kc(+inputs.price.value); $('#oPeak').textContent = nf(+inputs.peak.value, 1); $('#oRamp').textContent = inputs.ramp.value + ' týd.';
    $('#oBuild').textContent = inputs.build.value + ' týd.'; $('#oFee').textContent = inputs.fee.value + ' %'; $('#oCost').textContent = M.kc(+inputs.cost.value);
    const big = $('#big');
    big.classList.toggle('miss', !r.hit);
    slot(big, r.hit ? M.fmtDs(dayDate(r.hitDay)) : r.hitDay != null ? 'až ' + M.fmtDs(dayDate(r.hitDay)) : 'nikdy');
    $('#bigNote').textContent = r.hit ? `Tvůj jezdec má 100 000 Kč čistého ${M.fmtD(dayDate(r.hitDay))}, ještě před prázdninami.` : r.hitDay != null ? `Do prázdnin to nestihne, cíl až ${M.fmtD(dayDate(r.hitDay))}.` : 'Za tři roky se k cíli nedostane. Zkus vyšší cenu nebo víc prodejů.';
    const peakNet = +inputs.peak.value * (+inputs.price.value * (1 - inputs.fee.value / 100)) - +inputs.cost.value;
    const better = rows.filter(z => z.c.status !== 'retired' && (r.hit ? z.r.hit && z.r.hitDay < r.hitDay : z.r.hit || z.r.atDeadline > r.atDeadline)).length;
    $('#oDead').textContent = M.kc(r.atDeadline); $('#oDead').className = r.atDeadline >= 0 ? 'pos' : 'neg';
    $('#oWeek').textContent = M.kc(peakNet); $('#oWeek').className = peakNet >= 0 ? 'pos' : 'neg';
    $('#oPos').textContent = (better + 1) + '. místo';
    $('#oVs').textContent = `Mezi ${active().length} jezdci bys byl ${better + 1}. Lídr ${lead.c.name}: ${lead.r.hit ? M.fmtD(dayDate(lead.r.hitDay)) : M.kcs(lead.r.atDeadline)}.`;
    // měřák: kolik z ceny zůstane
    const gross = +inputs.peak.value * +inputs.price.value || 1, fee = gross * inputs.fee.value / 100, cost = Math.min(gross - fee, +inputs.cost.value), keep = Math.max(0, gross - fee - cost);
    $('#mKeep').style.width = keep / gross * 100 + '%'; $('#mFee').style.width = fee / gross * 100 + '%'; $('#mCost').style.width = cost / gross * 100 + '%';
    $('#mLbl').textContent = `Z každé koruny tržby ti zůstane ${nf(keep / gross * 100)} %`;
    if (r.hit && !wasHit) { const b = big.getBoundingClientRect(); confetti(b.left + b.width / 2, b.top + 30); }
    wasHit = r.hit; last = r; draw();
  }
  update();
};

PAGE_FN.pravidla = () => {
  $$('.rule').forEach(b => b.addEventListener('click', () => { b.classList.toggle('flip'); b.setAttribute('aria-pressed', b.classList.contains('flip')); }));
  $('#flipAll').addEventListener('click', e => { const on = !$('.rule.flip'); $$('.rule').forEach((b, i) => setTimeout(() => { b.classList.toggle('flip', on); b.setAttribute('aria-pressed', on); }, i * 60)); e.target.textContent = on ? 'Otočit zpět ↺' : 'Otočit všechny ↻'; });
  // scrollytelling: výpočet jednoho týdne vedoucího jezdce krok za krokem
  const rows = M.standings('real', NOW), c = rows.find(z => z.c.sale.peak && !z.c.rec)?.c || rows[0].c, s = c.sale;
  const net1 = s.price * (1 - s.fee) - s.fix, wk = s.peak * net1 - (c.costWeek || 0);
  const vals = [M.kc(s.price), M.kc(s.price * (1 - s.fee)), M.kc(net1), M.kc(s.peak * net1), M.kc(wk)];
  $('#exName').textContent = c.name;
  $('#exPeak').textContent = nf(s.peak, 1);
  const lis = $$('#chapters li'), toks = $$('#formula .t'), out = $('#fOut');
  const set = i => { lis.forEach((l, k) => l.classList.toggle('active', k === i)); toks.forEach(t => t.classList.toggle('on', +t.dataset.s <= i)); slot(out, vals[i]); $('#fLbl').textContent = ['cena za ' + s.unit, 'po poplatku platformy ' + Math.round(s.fee * 100) + ' %', 'čistý zisk z jednoho prodeje', 'na špičce: ' + nf(s.peak, 1) + ' prodejů týdně', 'čistý týden po nákladech'][i]; };
  const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(lis.indexOf(e.target)); }), {rootMargin: '-45% 0px -45% 0px'});
  lis.forEach(l => sio.observe(l)); set(0);
  console.assert(Math.abs(wk - (s.peak * (s.price * (1 - s.fee) - s.fix) - (c.costWeek || 0))) < 1e-6, 'vzorec nesedí');
};

PAGE_FN.denik = () => {
  const D = M.DATA;
  // okno s agentem: poslední běh krok za krokem (fin-agent welcomeBox + agentRun)
  const lastLog = D.log[D.log.length - 1];
  $('#robotBox').innerHTML = robotSVG(); wakeRobot($('#robotBox svg'));
  $('#wDate').textContent = lastLog.date;
  $('#wRecent').innerHTML = D.log.slice(-3).reverse().map(l => `<li>${esc(l.date)} · ${esc(l.text.split(':')[0])}</li>`).join('');
  $('#wWatch').innerHTML = M.standings('real', NOW).slice(0, 3).map(x => `<li>#${x.c.bib} ${esc(x.c.name)}</li>`).join('');
  const steps = lastLog.text.split(/\.\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ])/).filter(Boolean).slice(0, 8);
  const run = () => {
    const cmd = $('#cmd'), ul = $('#runSteps'), bar = $('#runBar');
    const text = `claude spust-beh --skupina ${/Běh B/.test(lastLog.text) ? 'B' : 'A'} --tyden ${String(Math.max(0, NOW - 1)).padStart(2, '0')}`;
    cmd.textContent = ''; ul.innerHTML = steps.map(s => { const [h, ...rest] = s.split(': '); return `<li>${esc(h.slice(0, 70))}${rest.length ? `<span class="subl">└ ${esc(rest.join(': ').slice(0, 110))}${rest.join(': ').length > 110 ? '…' : ''}</span>` : ''}</li>`; }).join(''); bar.style.width = 0;
    let i = 0;
    const type = () => { cmd.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(type, RM ? 0 : 28); else stepOn(0); };
    const stepOn = k => { const li = $$('#runSteps li'); if (k >= li.length) { $('#runDone').textContent = '✓ Běh dokončen, stránka aktualizována'; return; } li[k].classList.add('on'); setTimeout(() => { li[k].classList.add('ok'); bar.style.width = (k + 1) / li.length * 100 + '%'; stepOn(k + 1); }, RM ? 0 : 520); };
    $('#runDone').textContent = ''; type();
  };
  let started = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !started) { started = true; run(); } }, {threshold: .3}).observe($('#agent'));
  $('#replay').addEventListener('click', run);
  // živý feed: odevzdávky a změny modelu
  const items = [];
  D.contestants.forEach(c => c.work.forEach(w => items.push({d: 'týden ' + String(w.w).padStart(2, '0'), ty: 'w', tl: 'ODEVZDÁNO', t: `#${c.bib} ${c.name}: ${w.text}`})));
  D.modelChanges.forEach(m => items.push({d: m.date, ty: 'm', tl: 'MODEL', t: `${m.who}: ${m.what}`}));
  D.log.forEach(l => items.push({d: l.date, ty: 'l', tl: 'DENÍK', t: l.text}));
  items.sort(() => Math.random() - .5);
  const feed = $('#feed'); let fi = 0;
  const push = () => { const it = items[fi++ % items.length]; feed.insertAdjacentHTML('afterbegin', `<li><span>${esc(it.d)}</span><span class="ty ${it.ty}">${it.tl}</span><span>${esc(it.t.length > 150 ? it.t.slice(0, 150) + '…' : it.t)}</span></li>`); while (feed.children.length > 7) feed.lastElementChild.remove(); };
  for (let k = 0; k < 5; k++) push();
  let fvis = false; new IntersectionObserver(([e]) => { fvis = e.isIntersecting; }).observe(feed);
  setInterval(() => { if (fvis && !RM) push(); }, 2600);
  $('#nWork').dataset.count = D.contestants.reduce((s, c) => s + c.work.length, 0);
  $('#nModel').dataset.count = D.modelChanges.length;
  $('#nLog').dataset.count = D.log.length;
  // časová osa
  const ent = [...D.log.map(l => ({...l, k: 'l'})), ...D.modelChanges.map(m => ({date: m.date, text: `Změna modelu · ${m.who}: ${m.what}`, src: m.src, u: m.u, k: 'm'}))];
  const key = d => { const [dd, mm, yy] = d.split('.').map(s => parseInt(s)); return yy * 1e4 + mm * 100 + dd; };
  ent.sort((a, b) => key(b.date) - key(a.date) || (a.k === 'l' ? -1 : 1));
  $('#tl').innerHTML = '<div class="ln"></div>' + ent.map(e => `<article class="entry reveal ${e.k} ${e.text.length > 420 ? 'clamp' : ''}"><time>${esc(e.date)}</time><p>${esc(e.text)}${e.u ? ` <a class="src" href="${esc(e.u)}" target="_blank" rel="noopener">${esc(e.src || 'zdroj')} ↗</a>` : ''}</p>${e.text.length > 420 ? '<button type="button" class="more">Číst celé ↓</button>' : ''}</article>`).join('');
  $('#tl').addEventListener('click', e => { const b = e.target.closest('.more'); if (!b) return; const a = b.closest('.entry'); a.classList.toggle('clamp'); b.textContent = a.classList.contains('clamp') ? 'Číst celé ↓' : 'Sbalit ↑'; });
  onScroll.push(() => { const tl = $('#tl'), r = tl.getBoundingClientRect(); $('.ln', tl).style.height = clamp((innerHeight * .6 - r.top) / r.height, 0, 1) * 100 + '%'; });
};

/* ================= start ================= */
(async () => {
  intro(); chrome(); controls(); scrolly();
  try {
    M = await loadModel(); NOW = M.DATA.meta.week;
    PAGE_FN[PAGE]?.();
  } catch (err) {
    console.error(err);
    $('main').insertAdjacentHTML('afterbegin', `<p class="wrap" style="padding:30px 0">Data se nepodařilo načíst. Otevři <a href="${ROOT}index.html">úvodní stránku</a>.</p>`);
  }
  reveal(); pointerFx();
})();
