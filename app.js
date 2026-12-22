{
const $ = id => document.getElementById(id), body = document.body, world = $('world'), stage = $('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const weak = (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const state = { lamp: false, rush: 0, sword: false, ring: 0, eyes: 0, bolt: 0, gust: 0, rgb: 0, at: -1, os: false, caught: 0 };
let K = 2, tick = 0;

/* ---------- canvases ---------- */
function layer(x, y, w, h, parent = world, px = WORLD.x, py = WORLD.y) {
  const c = document.createElement('canvas');
  Object.assign(c.style, { left: x - px + 'px', top: y - py + 'px', width: w + 'px', height: h + 'px' });
  parent.append(c); return c;
}
const rigLight = () => { const c = RIGS[state.rgb][1]; return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255); };
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
function enlarge(canvas, small) { canvas.width = small.width * K; canvas.height = small.height * K; const c = canvas.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(small, 0, 0, canvas.width, canvas.height); }
function paintLit(canvas, x, y, w, h, draw) { // draw small, light it, then enlarge without smoothing
  const [s, g] = sheet(w, h); g.translate(-x, -y); draw(g);
  const im = g.getImageData(0, 0, w, h); bevel(im, x, y); lightRoom(im, state.lamp, x, y, rigLight()); g.putImageData(im, 0, 0); enlarge(canvas, s);
}
let flat = null, room = null; // the unlit drawing is kept, so the lamp only has to redo the light
function paintRoom() {
  const { x, y, w, h } = WORLD;
  if (!flat) {
    const [a, g] = sheet(w, h), [b, f] = sheet(w, h); g.translate(-x, -y); f.translate(-x, -y); drawWall(g); drawRoom(f, SITE);
    const wall = g.getImageData(0, 0, w, h), things = f.getImageData(0, 0, w, h); castShadows(wall, things); bevel(things, x, y);
    g.putImageData(wall, 0, 0); f.putImageData(things, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(b, 0, 0); flat = g.getImageData(0, 0, w, h);
  }
  const im = new ImageData(new Uint8ClampedArray(flat.data), w, h); lightRoom(im, state.lamp, x, y, rigLight());
  const [c, g] = sheet(w, h); g.putImageData(im, 0, 0); room = c; enlarge(base, c);
}
const base = layer(WORLD.x, WORLD.y, WORLD.w, WORLD.h), loose = {};

const RIGS = [['Overdrive', '#f3c23c', '#d23630'], ['Midnight', '#8d7be0', '#4f86d8'], ['Cherry', '#e2574c', '#e58fb0'], ['Arctic', '#4fb4d8', '#f2efe6'], ['Meadow', '#7dbb5a', '#e4b23f']];
const LIVE = [
  { id: 'screen', r: [240, 113, 160, 94], every: 2, draw({ px, box, tiny, ell }) {
    px(0, 0, 160, 94, '#1c3552');
    if (body.classList.contains('intro')) { for (let y = 0; y < 94; y += 3) px(0, y, 160, 1, '#1a3049'); return; }
    px(0, 50, 160, 34, '#2a4d6b'); ell(118, 34, 12, 12, '#f1b56a'); for (let x = 0; x < 160; x++) px(x, 56 - Math.abs((x + 14) % 58 - 29) * .8, 1, 40, '#223f5c');
    [['#2f6db5', 'IN'], ['#c94a72', 'IG'], ['#34549b', 'FB'], ['#3b4252', 'GH'], ['#c8342f', 'GO']].forEach(([c, t], i) => { box(6, 3 + i * 16, 14, 13, c); tiny(t, 9, 7 + i * 16, '#fff'); });
    box(40, 12, 92, 62, P.cream, null, null); px(41, 13, 90, 7, P.redD); px(125, 15, 3, 3, P.cream);
    const L = [[0, 22, 'b'], [4, 34, 'g'], [8, 20, 'r'], [8, 44, 'g'], [12, 30, 'b'], [8, 12, 'r'], [4, 6, 'g'], [0, 28, 'b'], [4, 40, 'g']], n = tick / 3 % 70 | 0;
    L.forEach(([x, w, c], i) => { const s = Math.max(0, Math.min(w, (n - i * 5) * 9)); px(46 + x, 25 + i * 5, s, 2, { b: P.blue, g: '#6f6a5a', r: P.red }[c]); if (s > 0 && s < w) px(47 + x + s, 24 + i * 5, 2, 4, P.k); });
    px(0, 85, 160, 9, P.k); px(3, 87, 12, 5, P.red); tiny('DWEEB OS', 20, 87, '#cbbf9f'); } },
  { id: 'view', r: [27, 31, 118, 114], every: 14, draw(k) { drawView(k, 118, 114, true, tick / 14 | 0); k.px(57, 0, 3, 114, P.woodD); k.px(0, 62, 118, 3, P.woodD); } },
  { id: 'bats', r: [27, 31, 118, 114], every: weak ? 2 : 1, draw(k) { drawBats(k, tick, state.rush > tick); k.px(57, 0, 3, 114, P.woodD); k.px(0, 62, 118, 3, P.woodD); } },
  { id: 'rig', r: [499, 134, 60, 110], every: 1, draw({ px, ell, line, box, tiny }) {
    const [, a, b] = RIGS[state.rgb]; px(0, 0, 60, 110, '#0e1016'); px(4, 4, 34, 54, '#171b25'); for (let i = 0; i < 12; i++) px(7 + i * 11 % 28, 7 + i * 17 % 48, 5, 1, '#2b3446');
    for (let i = 0; i < 4; i++) { px(27 + i * 3, 10, 2, 22, '#2b3040'); px(27 + i * 3, 10, 2, 4 + (tick + i * 2) / 3 % 4, (i + tick / 6 | 0) % 2 ? a : b); }
    ell(16, 24, 9, 9, '#2b3040'); ell(16, 24, 8, 8, a); ell(16, 24, 6, 6, '#0b0d12'); tiny('D', 15, 22, b);
    box(2, 54, 40, 15, '#262b38', '#454d60', '#171a23'); px(4, 66, 36, 1, a); tiny('DWEEB', 6, 58, '#dcd6c2'); ell(33, 61, 4, 4, '#11141b'); line(33 - (tick % 2 ? 3 : 0), 61 - (tick % 2 ? 0 : 3), 33 + (tick % 2 ? 3 : 0), 61 + (tick % 2 ? 0 : 3), '#4b5468');
    px(0, 84, 60, 26, '#171b25'); px(0, 84, 60, 1, '#343b4d'); tiny('850W', 8, 95, '#6b7488');
    line(40, 76, 30, 84, '#222838', 2);
    for (let i = 0; i < 3; i++) { const cy = 15 + i * 27; const c = (i + (tick / 10 | 0)) % 2 ? a : b; ell(50, cy, 9, 12, c); ell(50, cy, 7, 10, '#10131b'); for (let j = 0; j < 4; j++) { const t = tick * .7 + i + j * Math.PI / 2; line(50, cy, 50 + Math.cos(t) * 6, cy + Math.sin(t) * 9, j % 2 ? '#59647c' : '#38415a'); } px(49, cy - 1, 3, 3, c); }
    for (let i = 0; i < 30; i++) px(3 + i, 3 + i * .6, 1, 1, 'rgba(255,255,255,.12)'); } },
  { id: 'clock', r: [328, 40, 25, 25], every: 12, draw({ line, px }) {
    const n = new Date(Date.now() + 345 * 6e4), h = n.getUTCHours(), m = n.getUTCMinutes(), s = n.getUTCSeconds(), a = (v, r) => [12 + Math.sin(v * 2 * Math.PI) * r, 12 - Math.cos(v * 2 * Math.PI) * r];
    line(12, 12, ...a((h % 12 + m / 60) / 12, 5), P.k, 1); line(12, 12, ...a(m / 60, 8), P.k, 1); line(12, 12, ...a(s / 60, 8), P.red); px(11, 11, 2, 2, P.k); } },
  { id: 'dust', r: [206, 168, 76, 72], every: 2, draw({ px }) { if (!state.lamp) return; for (let i = 0; i < 16; i++) { const t = (tick * (.12 + i % 4 * .05) + i * 23) % 70, x = 4 + (i * 17) % 60 + Math.sin(tick / 14 + i) * 4; if (x < 8 + t * .9) px(x, 70 - t, 1, 1, `rgba(255,236,180,${(.7 * Math.sin(t / 70 * Math.PI)).toFixed(2)})`); } } },
  { id: 'telly', r: [281, -55, 36, 31], every: 2, draw({ px, tiny }) { const n = tick / 40 | 0, c = ['#c8443a', '#3d7f86', '#e0a63a', '#4b6fb0'][n % 4]; if (tick % 40 < 3) { for (let i = 0; i < 90; i++) px((i * 37 + tick * 11) % 36, (i * 23 + tick * 7) % 31, 2, 1, i % 2 ? '#dfe5e2' : '#4a5560'); return; } px(0, 0, 36, 31, '#17242e'); px(3, 4, 30, 5, c); px(3, 12, 13, 13, '#2c4152'); px(19, 12, 14, 2, '#cfd8d2'); px(19, 17, 10, 2, '#8fa3a0'); px(19, 22, 12, 2, '#8fa3a0'); for (let y = 0; y < 31; y += 2) px(0, y, 36, 1, 'rgba(0,0,0,.16)'); } },
  { id: 'dial', r: [116, -46, 38, 24], every: 1, draw({ px, ell }) { if (!Radio.on) return; const b = Radio.level(); for (const x of [6, 32]) { ell(x, 15, 4 + b * 2, 4 + b * 2, '#6b7280'); ell(x, 15, 1, 1, P.metalL); } px(4 + (Radio.at * 7 + 3) % 30, 1, 1, 4, P.red); for (let i = 0; i < 4; i++) px(14 + i * 3, 21 - b * 3 * ((i + tick) % 3), 2, 3, '#f0bf3c'); } },
  { id: 'steam', r: [106, 216, 24, 24], every: 3, draw({ px }) { for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) if ((i + tick / 3 | 0) % 6 < 4) px(9 + j * 5 + Math.round(Math.sin((i + tick / 3) / 2 + j) * 1.6), 22 - i * 2 - j, 1, 2, `rgba(240,235,220,${.5 - i * .05})`); } },
  { id: 'edge', r: [544, 91, 74, 9], every: 4, draw({ px }) { if (!state.sword) return; px(3, 2, 64, 4, '#9fe4ff'); px(67, 3, 4, 2, '#9fe4ff'); px(3, 3, 64, 1, '#fff'); for (let i = 0; i < 9; i++) px((i * 23 + tick) % 66 + 3, i % 2 ? 0 : 7, 3, 1, '#4fa9dc'); } },
  { id: 'ember', r: [462, 218, 26, 26], every: 2, draw({ px }) { if (state.ring < tick) return; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; if ((i * 7 + (tick >> 2)) % 5) px(12 + Math.cos(a) * 6.4, 12 + Math.sin(a) * 5.4, 1, i % 3 ? 1 : 2, i % 2 ? '#ff7a2a' : '#ffd24a'); } } },
  { id: 'dog', r: CHOPPER.r, get every() { return CHOPPER.quick ? 1e9 : CHOPPER.mood === 'sleep' ? 3 : 1; }, frame(n) {
    const D = CHOPPER, U = D.unlit, { W, H } = D; if (!this.lit) this.lit = {}; let c = this.lit[n];
    if (!c) { const [s, g] = sheet(W, H); if (!U[n]) { D.paint(g, n); U[n] = g.getImageData(0, 0, W, H); } const im = new ImageData(new Uint8ClampedArray(U[n].data), W, H); lightRoom(im, state.lamp, 268, 305, rigLight()); g.putImageData(im, 0, 0); c = this.lit[n] = s; } return c; }, draw(k) {
    const D = CHOPPER, { W } = D, c = this.frame(D.pose(tick));
    const x = Math.round(D.x - D.r[0]), y = Math.round(D.y - D.r[1]), up = Math.round(D.hop(tick)), g = k.ctx; if (D.mood !== 'sleep') k.ell(x, y, 26 - up, 3, 'rgba(12,10,16,.35)');
    g.imageSmoothingEnabled = false; g.save(); g.translate(x, y - D.G - up); if (!D.left) g.scale(-1, 1); g.drawImage(c, -W / 2, 0); g.restore(); D.over(k, tick); } },
  { id: 'bolt', r: [186, 18, 66, 66], every: 1, draw({ line, px }) { if (state.bolt < tick) return; for (let i = 0; i < 5; i++) { let x = 33, y = 34; const s = (i * 71 + tick * 37) % 628 / 100; for (let j = 0; j < 4; j++) { const a = s + ((i * 13 + j * 29 + tick * 7) % 10 - 5) * .16, u = x + Math.cos(a) * 9, v = y + Math.sin(a) * 9; line(x, y, u, v, j % 2 ? '#fff' : '#9fdcff'); x = u; y = v; } px(x, y, 2, 2, '#fff'); } } },
  { id: 'gust', r: [384, -92, 100, 78], every: 1, draw({ px }) { const t = state.gust - tick; if (t < 0) return; for (let j = 0; j < 5; j++) for (let i = 0; i < 26; i++) { const a = (tick * .34 + i * .075 + j * 1.3), r = 22 + j * 5 - i * .1, y = 66 - j * 13 + Math.sin(a) * 5, x = 50 + Math.cos(a) * r * 1.15; if (t > 8 || (i + tick) % 3) px(x, y, i > 17 ? 2 : 1, 1, i > 17 ? '#f4fbff' : i > 8 ? '#bfe6df' : '#86b7b5'); } } },
  { id: 'eyes', r: [456, 65, 16, 8], every: 2, draw({ px }) { if (state.eyes < tick) return; const c = tick % 6 < 4 ? '#ffdf5a' : '#fff8d0'; px(5, 3, 5, 2, c); px(7, 2, 3, 1, c); } },
];

const sn = { x: 570, y: 180, left: true };
const wing = layer(560, 176, 21, 9); wing.id = 'snitch';
function drawWing() { wing.width = 21 * K; wing.height = 9 * K; const g = wing.getContext('2d'); g.scale(K, K); const { poly, ell, px } = kit(g), u = tick % 2; if (sn.left) { g.translate(21, 0); g.scale(-1, 1); } poly([[0, u * 3], [9, 3], [7, 6]], '#fbfaf4'); poly([[20, u * 3], [11, 3], [13, 6]], '#dfe6ea'); ell(10, 5, 3, 3, P.k); ell(10, 5, 2, 2, '#f3bf38'); px(9, 4, 1, 1, '#fff3b0'); px(8, 6, 5, 1, '#b47f16'); }

// pictures in frames have their own pixels, finer than the room's: [stop, file, where it hangs, glint on the glass]
const PICS = [['me', 'shots/portrait.png', [70, 244, 28, 34], [18, 9]], ['kiss', 'shots/messi.png', [332, -232, 91, 116], [1, 28]], ['kiss', 'shots/shirt.png', [430, -232, 92, 118], [80, 114]]].map(([id, src, r, glint]) => ({ id, r, glint, c: layer(...r), im: Object.assign(new Image(), { src }) }));
function hang({ c, im, r, glint }) {
  if (!im.complete || !im.naturalWidth) return; const n = im.naturalWidth / r[2], g = c.getContext('2d'); c.width = im.naturalWidth; c.height = im.naturalHeight; g.drawImage(im, 0, 0);
  g.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 9 * n; i++) g.fillRect(glint[0] * n + i, glint[1] * n - i, n, 1);
  if (!state.lamp) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#2b3448'; g.fillRect(0, 0, c.width, c.height); }
}
for (const p of PICS) p.im.onload = () => { hang(p); const i = STOPS.findIndex(s => s.id === p.id); $('strip').children[i]?.replaceChildren(thumb(STOPS[i], 48)); };

function build() {
  const o = overview(); K = Math.max(2, Math.min(weak ? 2 : 3, Math.ceil(o.s * (devicePixelRatio || 1))));
  paintRoom();
  for (const [n, d] of Object.entries(LOOSE)) {
    if (!loose[n]) { if (n === 'spidey') { const clip = document.createElement('div'); clip.className = 'clip'; Object.assign(clip.style, { left: 430 - WORLD.x + 'px', top: 92 - WORLD.y + 'px', width: '46px', height: '93px' }); world.append(clip); loose[n] = layer(d.x, d.y, d.w, d.h, clip, 430, 95); loose[n].classList.add('sway'); } else loose[n] = layer(d.x, d.y, d.w, d.h); }
    paintLit(loose[n], d.x, d.y, d.w, d.h, g => d.draw(kit(g)));
  }
  for (const a of LIVE) { a.lit = null; a.c = a.c || layer(...a.r); a.c.width = a.r[2] * K; a.c.height = a.r[3] * K; a.k = kit(a.c.getContext('2d')); a.k.ctx.scale(K, K); redraw(a); }
  world.append(wing); drawWing(); PICS.forEach(hang);
}
const redraw = a => { a.k.ctx.clearRect(0, 0, a.r[2], a.r[3]); a.draw(a.k); };
const redrawId = id => redraw(LIVE.find(a => a.id === id));

/* ---------- camera ---------- */
const cam = { x: 320, y: 180, s: 2 };
const size = () => [innerWidth, innerHeight], narrow = () => innerWidth <= 820 || innerWidth <= innerHeight;
function overview() { const [w, h] = size(); return { x: cam.homeX || 320, y: w / h < 1.4 ? 150 : 124, s: Math.max(w / h < 1.67 ? Math.max(w / 660, h / 560) : h / 404, w / WORLD.w) }; }
function place(c, move) {
  const [w, h] = size(), hw = w / 2 / c.s, hh = h / 2 / c.s, mid = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
  cam.s = c.s; cam.under = c.under || 0; cam.x = mid(c.x, WORLD.x + hw, WORLD.x + WORLD.w - hw); cam.y = mid(c.y, WORLD.y + hh, WORLD.y + WORLD.h - hh + cam.under);
  world.classList.toggle('move', !!move && !calm); world.classList.toggle('near', cam.s > K * .95 / (devicePixelRatio || 1) * 1.3);
  world.style.transform = `translate3d(${w / 2 - (cam.x - WORLD.x) * cam.s}px,${h / 2 - (cam.y - WORLD.y) * cam.s}px,0) scale(${cam.s})`;
}
const toScreen = (x, y) => [innerWidth / 2 + (x - cam.x) * cam.s, innerHeight / 2 + (y - cam.y) * cam.s];
function frame(r) { // fit an item into the part of the screen the card leaves free
  const [w, h] = size(), card = $('card'), low = h <= 480 && w > h, b = card.getBoundingClientRect(); let ax = 0, aw = w, ah = h;
  if (narrow() && !low) ah = b.top; else if (card.classList.contains('right')) aw = b.left; else { ax = b.right; aw = w - ax; }
  const s = Math.max(overview().s, Math.min(aw / (r[2] * 1.35 + 8), ah / (r[3] * 1.35 + 8), overview().s * 3.6));
  return { s, under: ah < h ? (h - ah) / s : 0, x: r[0] + r[2] / 2 - (ax + aw / 2 - w / 2) / s, y: r[1] + r[3] / 2 - (ah / 2 - h / 2) / s };
}
function introCam() { const [w, h] = size(), s = Math.min(w * (w < h ? .94 : .62) / 172, h * .74 / 108); place({ x: 320, y: 166, s }); const [x0, y0] = toScreen(240, 113), [x1, y1] = toScreen(400, 207); Object.assign($('welcome').style, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px', fontSize: (x1 - x0) * .088 + 'px' }); }

/* ---------- looking at things ---------- */
const note = s => `<p class="todo">${s}</p>`;
function words(s) {
  if (s.text === 'about') return `<p>${esc(SITE.about)}</p>`;
  if (s.text === 'career') { const now = SITE.career.filter(j => /now$/.test(j.when)); return `<p>Writing software since 2018. Right now:</p><ul>${now.map(j => `<li>${esc(j.role)}<br><small>${esc(j.at)}</small></li>`).join('')}</ul>`; }
  if (s.text === 'projects') return `<p>Pick one to put it on the TV.</p><ul class="pick">${SITE.projects.map((p, i) => `<li><button type="button" data-project="${i}">${esc(p.name)}</button></li>`).join('')}</ul>`;
  if (s.text === 'skills') return Object.entries(SITE.skills).map(([g, L]) => `<p><b class="lab">${esc(g)}</b>${L.slice(0, 4).map(esc).join(', ')}</p>`).join('');
  if (s.text === 'links') return `<p>The quickest ways to reach me. The PC has the rest, and a small game.</p><p class="links">${[['LinkedIn', SITE.linkedin], ['GitHub', SITE.github], ['Instagram', SITE.instagram], ['Facebook', SITE.facebook]].filter(l => l[1]).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</p>`;
  if (s.text === 'manhwa') return SITE.manhwas.length ? `<p>Read at 3 a.m., one more chapter at a time.</p><ul>${SITE.manhwas.map(m => `<li>${esc(m)}</li>`).join('')}</ul><p>And most of the shounen shelf after that.</p>` : '<p>Read at 3 a.m., one more chapter at a time.</p>' + note('Placeholder: the list of titles goes here, one per spine.');
  return `<p>${esc(s.text)}</p>`;
}
const WORK = STOPS.filter(s => s.g === 'Portfolio').length, inWork = i => i < WORK; // the portfolio stops come first in STOPS
const memo = { get(k) { try { return localStorage[k]; } catch {} }, set(k, v) { try { localStorage[k] = v; } catch {} } };
const seen = new Set((memo.get('seen') || '').split(',').filter(id => STOPS.some((s, i) => s.id === id && !inWork(i))));
let hinted = false; // the first time the room is open to explore, say how
function hint() { if (hinted) return; hinted = true; flash(matchMedia('(pointer: coarse)').matches ? 'Drag, pinch or tap anything' : 'Drag to look around, click anything'); }
function tally() { $('index').innerHTML = `<span class="lg">Everything here</span><span class="sm">all</span> ${seen.size}/${STOPS.length - WORK}`; }
function flash(t) { $('tag').textContent = t; putTag(innerWidth / 2, narrow() ? 70 : 18); clearTimeout(flash.t); flash.t = setTimeout(hideTag, 3800); }
const go = d => { const n = state.at + d; state.dir = d; if (state.at < 0) look(d < 0 ? -1 : WORK, false); else if (inWork(state.at)) { if (n >= WORK) home(); else look(Math.max(0, n), false); } else look(n < WORK ? STOPS.length - 1 : n >= STOPS.length ? WORK : n, false); state.dir = 0; };
function thumb(s, size) { // a small crop of the lit drawing
  const c = document.createElement('canvas'), m = Math.max(s.r[2], s.r[3]) + 6, g = c.getContext('2d'); c.width = c.height = size; g.imageSmoothingEnabled = m < size; const x = s.r[0] + s.r[2] / 2 - m / 2 - WORLD.x, y = s.r[1] + s.r[3] / 2 - m / 2 - WORLD.y; g.drawImage(room, x, y, m, m, 0, 0, size, size);
  const put = (el, r) => el && g.drawImage(el, (r[0] - WORLD.x - x) * size / m, (r[1] - WORLD.y - y) * size / m, r[2] * size / m, r[3] * size / m); const hit = r => r[0] < s.r[0] + s.r[2] && r[0] + r[2] > s.r[0] && r[1] < s.r[1] + s.r[3] && r[1] + r[3] > s.r[1];
  for (const p of PICS) if (hit(p.r)) put(p.c, p.r); for (const a of LIVE) if (hit(a.r)) put(a.c, a.r); for (const [n, d] of Object.entries(LOOSE)) { const r = [d.x, d.y, d.w, d.h]; if (hit(r)) put(loose[n], r); } return c;
}
function strip(i) { const el = $('strip'), w = inWork(i); if (!el.childElementCount) STOPS.forEach((s, n) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', s.name); b.append(thumb(s, 48)); b.onclick = () => { state.dir = n > state.at ? 1 : -1; look(n, false); state.dir = 0; }; el.append(b); }); [...el.children].forEach((b, n) => { b.hidden = inWork(n) !== w; b.toggleAttribute('aria-current', n === i); }); const b = el.children[i]; el.scrollTo({ left: b.offsetLeft - el.clientWidth / 2 + 28, behavior: calm ? 'auto' : 'smooth' }); }
function look(i, focus = true) {
  const card = $('card'), s = STOPS[i = (i + STOPS.length) % STOPS.length]; state.at = i; body.classList.add('focus'); hideTag();
  const w = inWork(i); if (!w && !seen.has(s.id)) { seen.add(s.id); memo.set('seen', [...seen]); tally(); if (seen.size === STOPS.length - WORK) flash('You found everything!'); }
  $('c-name').textContent = s.name; $('c-from').innerHTML = s.from ? `From ${esc(s.from)}. <a href="credits.html">Fan art</a>` : ''; $('c-text').innerHTML = words(s); $('c-act').hidden = !s.act; $('c-act').textContent = s.act || ''; $('count').textContent = w ? `${i + 1} of ${WORK}` : `${i + 1 - WORK} of ${STOPS.length - WORK}`; card.classList.toggle('brief', w); $('prev').disabled = w && i === 0; $('next').textContent = w && i === WORK - 1 ? 'The room' : 'Next'; $('skip').hidden = !w || i === WORK - 1;
  const side = state.dir || 1; card.hidden = false; card.style.setProperty('--g', GROUPS[s.g]); $('c-group').textContent = s.g; $('c-text').scrollTop = 0; strip(i);
  if (!calm) card.animate([{ opacity: 0, transform: `translateX(${side * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); $('card').classList.toggle('right', s.r[0] + s.r[2] / 2 < 330); place(frame(s.r), true); if (focus) $('c-name').focus({ preventScroll: true });
}
function home() { const was = STOPS[state.at]; state.at = -1; $('card').hidden = true; body.classList.remove('focus'); if (was) cam.homeX = narrow() ? was.r[0] + was.r[2] / 2 : 320; place(overview(), true); lift(); if (was) document.querySelector(`[data-id="${was.id}"]`)?.focus({ preventScroll: true }); hint(); }
const replay = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); el.addEventListener('animationend', () => el.classList.remove(c), { once: true }); };
const say = t => { $('c-text').innerHTML = `<p>${esc(t)}</p>`; };
const BUGS = ['Quack. Is it a missing semicolon?', 'Quack. Have you tried reading the error?', 'Quack. It was null. It is always null.', 'Quack. It is DNS.'];
const PETS = ['Head tilt. He knows exactly what he is doing.', 'He has opinions about the postman.', 'Up, up, up! Ten years old, allegedly.'];
const pat = () => { const D = CHOPPER; say(PETS[D.react(tick, calm)]); redrawId('dog'); if (calm) { clearTimeout(D.t); D.t = setTimeout(() => { D.set('sleep', 1e9, tick); redrawId('dog'); }, 2500); } };
const LIFT = ['It did not move. Not worthy, but good form.', 'Still nothing. Try saying something noble first.', 'It wobbled. That was the shelf.'];
let bug = 0, lift3 = 0;
const ACT = {
  me: () => openSheet('About'),
  pc: () => openPC(), papers: () => openSheet('Career'), keys: () => openSheet('Career', 2), tv: () => openSheet('Projects'), radio() { Radio.skip(1); say(`Now playing: ${Radio.name()}`); }, lamp: () => { state.lamp = !state.lamp; build(); }, tower() { state.rgb = (state.rgb + 1) % RIGS.length; build(); say(`Light mode: ${RIGS[state.rgb][0]}.`); },
  ball: () => replay(loose.ball, 'bounce'), disc() { replay(loose.disc, 'throw'); replay(loose.shade, 'gone'); }, flash: () => replay(loose.flash, 'run'), spidey() { loose.spidey.classList.remove('sway'); replay(loose.spidey, 'thwip'); setTimeout(() => loose.spidey.classList.add('sway'), 1500); },
  hammer() { state.bolt = tick + 9; redrawId('bolt'); replay(loose.hammer, 'stuck'); say(LIFT[lift3++ % LIFT.length]); },
  window() { state.rush = tick + 90; say('There they go.'); }, sword() { state.sword = !state.sword; redrawId('edge'); say(state.sword ? 'Yes. Several. Act natural.' : 'All clear.'); }, ring() { state.ring = tick + 60; redrawId('ember'); say('There is writing on the inside. It is mostly terms and conditions.'); }, mask() { state.eyes = tick + 50; redrawId('eyes'); say('It looked back.'); }, dog() { pat(); }, dancer() { state.gust = tick + 34; redrawId('gust'); say('Hold on to your papers.'); }, duck: () => say(BUGS[bug++ % BUGS.length]),
};
$('skip').onclick = home; $('c-text').addEventListener('click', e => { const b = e.target.closest('[data-project]'); if (b) openSheet('Projects', +b.dataset.project); });
$('c-act').onclick = () => ACT[STOPS[state.at].id]?.();

const dogStop = STOPS.find(s => s.id === 'dog'), dogRest = dogStop.r, dogBox = () => CHOPPER.mood === 'sleep' ? dogRest : [CHOPPER.x - 54, CHOPPER.y - 72, 108, 78];
for (const [i, s] of STOPS.entries()) {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.id = s.id; b.setAttribute('aria-label', s.name);
  Object.assign(b.style, { left: s.r[0] - WORLD.x + 'px', top: s.r[1] - WORLD.y + 'px', width: s.r[2] + 'px', height: s.r[3] + 'px' });
  b.onclick = () => { if (dragged) return; if (s.id === 'pc' && state.at < 0) { look(i); setTimeout(openPC, calm ? 0 : 480); } else { if (s.id === 'dog') s.r = dogBox(); look(i); if (s.id === 'dog') pat(); } };
  b.onpointerenter = e => e.pointerType === 'mouse' && state.at < 0 && showTag(s); b.onpointerleave = hideTag; b.onfocus = () => b.matches(':focus-visible') && state.at < 0 && showTag(s); b.onblur = hideTag; world.append(b);
}
const catcher = document.createElement('button'); catcher.type = 'button'; catcher.setAttribute('aria-label', 'Golden Snitch'); Object.assign(catcher.style, { width: '27px', height: '17px', left: 0, top: 0 }); catcher.tabIndex = -1;
catcher.onclick = () => { if (dragged) return; state.caught++; const [x, y] = toScreen(sn.x, sn.y); $('tag').textContent = `150 points. ${state.caught * 150} so far.`; putTag(x, y - 34); clearTimeout(catcher.t); catcher.t = setTimeout(hideTag, 1500); hop(true); };
world.append(catcher);
function hop(far) { const was = sn.x, ang = Math.random() * 6.28, d = far ? 150 : 40; sn.x = Math.max(420, Math.min(630, sn.x + Math.cos(ang) * d)); sn.y = Math.max(110, Math.min(214, sn.y + Math.sin(ang) * d * .7)); sn.left = sn.x < was; for (const [el, ox, oy] of [[wing, 560 + 10, 176 + 4], [catcher, WORLD.x + 13, WORLD.y + 8]]) { el.style.transition = calm ? 'none' : `transform ${far ? .5 : 1.7}s ease-in-out`; el.style.transform = `translate(${sn.x - ox}px,${sn.y - oy}px)`; } }

function putTag(x, y) { const t = $('tag'); t.style.visibility = 'visible'; const w = t.offsetWidth; t.style.transform = `translate(${Math.round(Math.max(6, Math.min(innerWidth - w - 6, x - w / 2)))}px,${Math.round(Math.max(6, y))}px)`; }
function showTag(s) { $('tag').textContent = s.name; const [x, y] = toScreen(s.r[0] + s.r[2] / 2, s.r[1]); putTag(x, y - 32); }
function hideTag() { $('tag').style.visibility = 'hidden'; }

/* ---------- dragging the view ---------- */
const level = () => { const o = overview(), h = innerHeight / 2 / cam.s; return cam.y < (WORLD.y + h + o.y) / 2 ? -1 : cam.y > (WORLD.y + WORLD.h - h + o.y) / 2 ? 1 : 0; };
const lift = () => { const l = level(); $('up').disabled = l < 0; $('down').disabled = l > 0; };
const climb = d => { const l = Math.max(-1, Math.min(1, level() + d)), o = overview(), s = l && !narrow() ? Math.max(innerWidth / WORLD.w, o.s * .88) : o.s; place({ s, x: l && !narrow() ? 320 : cam.x, y: l < 0 ? WORLD.y : l > 0 ? WORLD.y + WORLD.h : o.y }, true); cam.homeX = narrow() ? cam.x : 320; lift(); };
$('up').onclick = () => climb(-1); $('down').onclick = () => climb(1);
let drag = null, dragged = false, pinch = null;
const fingers = new Map(), still = () => body.classList.contains('intro') || state.os, pageZoom = () => (window.visualViewport?.scale || 1) > 1.01;
const hold = (x, y) => { drag = { x, y, cx: cam.x, cy: cam.y }; };
const zoomTo = (s, wx, wy, x, y) => { const o = overview().s; s = Math.max(innerWidth / WORLD.w, innerHeight / WORLD.h, Math.min(o * 4.5, s)); place({ s, x: wx - (x - innerWidth / 2) / s, y: wy - (y - innerHeight / 2) / s }); cam.homeX = cam.x; }; // keep the point (wx, wy) of the room under the spot (x, y) on screen, and never show past its walls
const toWorld = (x, y) => [cam.x + (x - innerWidth / 2) / cam.s, cam.y + (y - innerHeight / 2) / cam.s];
const span = () => { const [a, b] = [...fingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) }; };
stage.addEventListener('pointerdown', e => {
  if (e.isPrimary) { fingers.clear(); pinch = null; dragged = false; } if (still() || pageZoom()) return;
  if (e.pointerType === 'touch') fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size === 2) { drag = null; dragged = true; if (state.at >= 0) return; const m = span(); pinch = { d: m.d, s: cam.s, at: toWorld(m.x, m.y) }; hideTag(); } // only the open room zooms, not a single thing in it
  else if (fingers.size < 2) hold(e.clientX, e.clientY);
});
addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId); if (f) { f.x = e.clientX; f.y = e.clientY; }
  if (pinch) { if (f && !pinch.due) { pinch.due = true; requestAnimationFrame(() => { if (!pinch) return; pinch.due = false; if (fingers.size < 2) return; const m = span(); zoomTo(pinch.s * m.d / pinch.d, ...pinch.at, m.x, m.y); }); } return; }
  if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!dragged && Math.hypot(dx, dy) < 8) return; dragged = true; if (state.at >= 0) return;
  hideTag(); place({ s: cam.s, x: drag.cx - dx / cam.s, y: drag.cy - dy / cam.s }); cam.homeX = cam.x;
});
function release(e, swipe) {
  fingers.delete(e.pointerId); lift();
  if (pinch) { if (fingers.size < 2) { pinch = null; const [f] = fingers.values(); if (f) hold(f.x, f.y); } return; } // the finger still down carries on as a drag
  if (swipe && drag && dragged && state.at >= 0) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1); } drag = null;
}
addEventListener('pointerup', e => release(e, true)); addEventListener('pointercancel', e => release(e, false));
stage.addEventListener('wheel', e => {
  if (still() || state.at >= 0) return; e.preventDefault(); hideTag(); if (e.ctrlKey) { zoomTo(cam.s * Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) / 100), ...toWorld(e.clientX, e.clientY), e.clientX, e.clientY); lift(); return; } // a trackpad pinch arrives as ctrl and wheel
  place({ s: cam.s, x: cam.x + e.deltaX / cam.s, y: cam.y + e.deltaY / cam.s }); lift();
}, { passive: false });
window.visualViewport?.addEventListener('resize', () => body.classList.toggle('zoomed', pageZoom())); // if the browser itself is zoomed in, let it zoom back out
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => { if (!pageZoom()) e.preventDefault(); }, { passive: false }); // Safari's own page zoom
addEventListener('wheel', e => { if (e.ctrlKey && !pageZoom()) e.preventDefault(); }, { passive: false }); // the same on a computer: ctrl and scroll or a trackpad pinch never zooms the page. Ctrl with plus or minus still does

$('start').onclick = () => { state.lamp = true; Radio.play(0); body.classList.remove('intro'); build(); place(overview(), true); lift(); setTimeout(() => { if (state.at < 0 && !state.os) $('hello').showModal(); }, calm ? 0 : 800); };
$('h-work').onclick = () => { $('hello').close(); look(0); }; $('h-room').onclick = () => { $('hello').close(); home(); $('tour').focus({ preventScroll: true }); }; $('hello').oncancel = () => home();
$('tour').onclick = () => look(0); $('next').onclick = () => go(1); $('prev').onclick = () => go(-1); $('close').onclick = home;
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || body.classList.contains('intro')) return;
  if (state.os) { if (e.key === 'Escape') $('win').hidden ? closePC() : closeWin(); return; }
  if (e.key === 'Escape' && state.at >= 0) home(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
});

/* ---------- the plain list ---------- */
const groups = [...new Set(STOPS.map(s => s.g))];
$('l-body').innerHTML = groups.map(g => `<section><h3>${esc(g)}</h3><ul>${STOPS.map((s, i) => s.g === g ? `<li><button type="button" data-i="${i}"><i></i>${esc(s.name)}</button></li>` : '').join('')}</ul></section>`).join('') + '<p class="fan">The figures and props are fan art of my hobbies. <a href="credits.html">Credits</a></p>';
$('index').onclick = () => { $('list').querySelectorAll('[data-i]').forEach(b => b.classList.toggle('new', !inWork(+b.dataset.i) && !seen.has(STOPS[b.dataset.i].id))); $('list').querySelectorAll('i').forEach(e => { if (!e.firstChild) e.append(thumb(STOPS[e.parentNode.dataset.i], 64)); }); $('list').showModal(); }; $('l-close').onclick = () => $('list').close(); $('list').onclick = e => { if (e.target === $('list')) $('list').close(); const b = e.target.closest('[data-i]'); if (b) { $('list').close(); look(+b.dataset.i); } };

/* ---------- the PC ---------- */
const social = (n, url) => () => url ? `<p><a href="${esc(url)}" target="_blank" rel="noopener">Open ${n}</a></p><p>${esc(url)}</p>` : `<p>This opens ${n} for ${esc(SITE.name)}.</p>` + note(`Placeholder: the ${n} link has not been added yet.`);
const APPS = [
  ['Career', null, k => { k.box(3, 1, 11, 14, '#f2efe6'); k.box(5, 3, 3, 4, P.skin); for (let i = 0; i < 3; i++) k.px(5, 8 + i * 2, 7, 1, '#747b86'); k.px(9, 4, 3, 1, P.red); }],
  ['LinkedIn', social('LinkedIn', SITE.linkedin), k => { k.box(1, 1, 14, 14, '#2f6db5'); k.px(4, 7, 2, 5, '#fff'); k.px(4, 4, 2, 2, '#fff'); k.px(7, 7, 2, 5, '#fff'); k.px(9, 7, 3, 1, '#fff'); k.px(11, 8, 2, 4, '#fff'); }],
  ['Instagram', social('Instagram', SITE.instagram), k => { k.box(1, 1, 14, 14, '#c94a72'); k.px(2, 9, 12, 5, '#e2804a'); k.px(4, 4, 8, 8, '#fff'); k.px(5, 5, 6, 6, '#c94a72'); k.px(6, 6, 4, 4, '#fff'); k.px(7, 7, 2, 2, '#c94a72'); k.px(10, 5, 1, 1, '#fff'); }],
  ['Facebook', social('Facebook', SITE.facebook), k => { k.box(1, 1, 14, 14, '#34549b'); k.px(8, 4, 2, 11, '#fff'); k.px(9, 3, 3, 2, '#fff'); k.px(6, 7, 6, 2, '#fff'); }],
  ['GitHub', social('GitHub', SITE.github), k => { k.box(1, 1, 14, 14, '#3b4252'); k.px(5, 4, 1, 8, '#fff'); k.px(10, 5, 1, 3, '#fff'); k.line(10, 7, 6, 10, '#fff'); for (const [x, y] of [[4, 3], [4, 11], [9, 4]]) k.px(x, y, 3, 2, '#fff'); }],
  ['About', null, k => { k.box(3, 1, 11, 14, '#f2efe6'); for (let i = 0; i < 5; i++) k.px(5, 4 + i * 2, i % 2 ? 5 : 7, 1, '#747b86'); }],
  ['Projects', null, k => { k.px(1, 3, 7, 3, P.k); k.box(1, 4, 14, 10, P.yel, '#ffdf74', P.yelD); }],
  ['Dweeb Dash', () => '<canvas id="game" width="280" height="110" aria-label="A running game. Jump over the bugs."></canvas><p>Jump the bugs. Space, click or tap.</p>', k => { k.box(1, 4, 14, 9, '#30343f', '#5a616d'); k.px(4, 7, 1, 3, '#fff'); k.px(3, 8, 3, 1, '#fff'); k.px(10, 7, 2, 2, P.red); k.px(12, 9, 1, 1, P.yel); }],
];
for (const [n, , draw] of APPS) { const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; c.width = c.height = 16; draw(kit(c.getContext('2d'))); b.append(c, n); b.onclick = () => ['Career', 'Projects', 'About'].includes(n) ? openSheet(n) : openWin(n); li.append(b); $('icons').append(li); }
function openWin(n) { stopGame(); const a = APPS.find(x => x[0] === n); $('w-body').scrollTop = 0; $('w-name').textContent = n; $('w-body').innerHTML = a[1](); $('win').hidden = false; $('w-name').focus({ preventScroll: true }); if (n === 'Dweeb Dash') startGame(); }
function closeWin() { stopGame(); $('win').hidden = true; $('icons').querySelector('button').focus(); }
function paper() { const [w, h] = size(), s = Math.max(2, Math.round(h / 240)), c = $('paper'); c.width = Math.ceil(w / s); c.height = Math.ceil(h / s); drawView(kit(c.getContext('2d')), c.width, c.height, false, 0); }
function clockText() { $('os-time').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function openPC() { if (state.os || STOPS[state.at]?.id !== 'pc') return; state.os = true; $('os').hidden = false; paper(); clockText(); $('icons').querySelector('button').focus({ preventScroll: true }); }
function closePC() { stopGame(); state.os = false; $('win').hidden = true; $('os').hidden = true; if (open) home(); else $('c-act').focus({ preventScroll: true }); }
$('w-close').onclick = closeWin; $('off').onclick = closePC;

/* ---------- Dweeb Dash ---------- */
let game = null;
function stopGame() { if (game) { cancelAnimationFrame(game.raf); removeEventListener('keydown', game.key); game = null; } }
function startGame() {
  const c = $('game'), k = kit(c.getContext('2d')), { px, ell, tiny } = k; let best = 0; try { best = +localStorage.dash || 0; } catch {}
  const g = game = { y: 0, v: 0, d: 0, bugs: [], next: 220, over: false, wait: true, last: 0 };
  const jump = () => { if (g.over) { if (performance.now() - g.died < 350) return; Object.assign(g, { y: 0, v: 0, d: 0, bugs: [], next: 220, over: false }); } else if (g.wait) g.wait = false; if (g.y === 0) g.v = 238; };
  g.key = e => { if ((e.key === ' ' || e.key === 'ArrowUp') && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) jump(); } }; addEventListener('keydown', g.key); c.onpointerdown = e => { e.preventDefault(); jump(); };
  const step = t => {
    if (game !== g) return; g.raf = requestAnimationFrame(step); const dt = Math.min(.04, (t - g.last) / 1000 || 0); g.last = t; const sp = 105 + g.d * .035;
    if (!g.over && !g.wait) { g.d += sp * dt; g.v -= 640 * dt; g.y = Math.max(0, g.y + g.v * dt); if (!g.y) g.v = 0; if (g.d > g.next) { g.bugs.push({ x: g.d + 290, t: Math.random() > .7 ? 2 : 1 }); g.next = g.d + 105 + Math.random() * 130 + sp * .25; } g.bugs = g.bugs.filter(b => b.x > g.d - 20);
      for (const b of g.bugs) { const x = b.x - g.d; if (x < 48 && x + b.t * 10 > 35 && g.y < 9) { g.over = true; g.died = performance.now(); best = Math.max(best, g.d / 10 | 0); try { localStorage.dash = best; } catch {} } } }
    px(0, 0, 280, 110, '#1c2d48'); for (let i = 0; i < 9; i++) { const x = ((i * 44 - g.d * .2) % 396 + 396) % 396 - 60, h = 22 + i * 17 % 30; px(x, 88 - h, 34, h, '#263c5c'); for (let j = 0; j < 5; j++) px(x + 5 + j * 11 % 26, 92 - h + j * 7 % h, 2, 2, '#e0b458'); }
    px(0, 88, 280, 22, P.woodD); px(0, 88, 280, 2, P.woodL); for (let i = 0; i < 8; i++) px(((i * 40 - g.d) % 320 + 320) % 320 - 20, 96 + i % 3 * 4, 14, 1, P.woodDD);
    sprite(k, 'runner', 32, 62 - g.y); if (!g.over && !g.wait) for (let i = 0; i < 3; i++) px(12 + i * 5, 70 + i * 6 - g.y, 12, 1, i % 2 ? P.yel : P.red); if (!g.y && !g.wait && !g.over && (g.d / 9 | 0) % 2) px(35, 85, 5, 3, '#1c2d48');
    for (const b of g.bugs) for (let i = 0; i < b.t; i++) { const x = b.x - g.d + i * 11; ell(x + 4, 83, 5, 4, P.k); ell(x + 4, 83, 4, 3, P.green); px(x + 4, 80, 1, 6, P.greenD); px(x - 1, 82, 2, 2, '#f2efe6'); for (let j = 0; j < 3; j++) px(x + 1 + j * 3, 87, 1, 2, P.k); }
    tiny(`${g.d / 10 | 0}`, 8, 8, '#fff'); tiny(`BEST ${best}`, 236, 8, '#cbbf9f'); if (g.wait || g.over) { px(88, 38, 104, 17, P.k); tiny(g.over ? 'A BUG GOT YOU. AGAIN!' : 'JUMP TO START', g.over ? 98 : 114, 44, P.yel); }
  };
  g.raf = requestAnimationFrame(step);
}

tally();

/* ---------- run ---------- */
const dogButton = document.querySelector('[data-id="dog"]');
let then = 0, trot = 0; const dogLive = LIVE.find(a => a.id === 'dog'), warm = Array.from({ length: CHOPPER.STEPS }, (_, i) => 'walk:' + i);
const dogMoves = () => Object.assign(dogButton.style, (([x, y, w, h]) => ({ left: x - WORLD.x + 'px', top: y - WORLD.y + 'px', width: w + 'px', height: h + 'px' }))(dogBox()));
function loop(t) { // twelve frames a second is plenty for pixels, and kind to old machines
  requestAnimationFrame(loop); if (CHOPPER.quick && !state.os && !$('sheet').open && !$('list').open) { const n = Math.min(4, (t - trot + 4) / 33 | 0); if (n > 0) { trot = n > 3 ? t : trot + n * 33; for (let i = 0; i < n; i++) CHOPPER.glide(); redraw(dogLive); } } else trot = t;
  if (t - then < 82 || state.os) return; then = t; tick++; if ($('sheet').open || $('list').open) return;
  const hw = innerWidth / 2 / cam.s, hh = innerHeight / 2 / cam.s;
  const watched = state.at >= 0 && STOPS[state.at].id === 'dog'; CHOPPER.step(tick, watched); if (!watched) dogStop.r = dogRest; if (CHOPPER.quick || tick % 8 === 0) dogMoves(); if (tick > 30 && tick % 8 === 1 && CHOPPER.mood === 'sleep' && !world.classList.contains('move')) { const n = warm.find(n => !dogLive.lit?.[n]); if (n) dogLive.frame(n); } // draw the stride ahead of time, one frame at a go
  for (const a of LIVE) if (tick % a.every === 0 && Math.abs(a.r[0] + a.r[2] / 2 - cam.x) < hw + a.r[2] && Math.abs(a.r[1] + a.r[3] / 2 - cam.y) < hh + a.r[3]) redraw(a);
  if (!body.classList.contains('intro')) { drawWing(); if (tick % 20 === 0) hop(false); }
}
let rs; addEventListener('visibilitychange', () => Radio.hush(document.hidden)); addEventListener('resize', () => { if (pageZoom()) return; fit(); clearTimeout(rs); rs = setTimeout(() => { const o = K; const n = Math.max(2, Math.min(weak ? 2 : 3, Math.ceil(overview().s * (devicePixelRatio || 1)))); if (n !== o) build(); if (state.os) paper(); }, 200); });
function fit() { if (body.classList.contains('intro')) introCam(); else if (state.at >= 0) place(frame(STOPS[state.at].r)); else place(overview()); }
const font = document.fonts.load('11px "Departure Mono"').catch(() => {});
Promise.race([font, new Promise(r => setTimeout(r, 2500))]).then(() => { build(); fit(); hop(false); if (!calm) requestAnimationFrame(loop); else setInterval(() => redrawId('clock'), 1000); });
}
