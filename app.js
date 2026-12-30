{
const $ = id => document.getElementById(id), body = document.body, world = $('world'), stage = $('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const weak = (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const state = { lamp: false, rush: 0, sword: false, ring: 0, eyes: 0, bolt: 0, gust: 0, rgb: 0, boot: -99, at: -1, os: false, caught: 0 };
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
let flat = null, room = null, pieces = null, shapes = null; // the unlit drawing is kept, so the lamp only has to redo the light
function paintRoom() {
  const { x, y, w, h } = WORLD;
  if (!flat) {
    const [a, g] = sheet(w, h), [b, f] = sheet(w, h); g.translate(-x, -y); f.translate(-x, -y); drawWall(g); drawRoom(f, SITE);
    const wall = g.getImageData(0, 0, w, h), things = f.getImageData(0, 0, w, h); g.clearRect(x, y, w, h); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(b, 0, 0); g.translate(-x, -y); for (const d of Object.values(LOOSE)) if (d.cast) d.draw(kit(g)); castShadows(wall, g.getImageData(0, 0, w, h)); g.clearRect(x, y, w, h); bevel(things, x, y);
    g.putImageData(wall, 0, 0); f.putImageData(things, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(b, 0, 0); pieces = b; flat = g.getImageData(0, 0, w, h);
    { const [, m] = sheet(w, h); m.drawImage(b, 0, 0); m.translate(-x, -y); for (const [n, d] of Object.entries(LOOSE)) if (d.cast || n === 'flash') d.draw(kit(m)); shapes = m.getImageData(0, 0, w, h).data; }
  }
  const im = new ImageData(new Uint8ClampedArray(flat.data), w, h); lightRoom(im, state.lamp, x, y, rigLight()); if (!state.lamp) lightStrips(im, flat.data, shapes, x, y);
  const [c, g] = sheet(w, h); g.putImageData(im, 0, 0); room = c; enlarge(base, c);
}
const base = layer(WORLD.x, WORLD.y, WORLD.w, WORLD.h), loose = {};

const RIGS = [['Overdrive', '#f3c23c', '#d23630'], ['Midnight', '#8d7be0', '#4f86d8'], ['Cherry', '#e2574c', '#e58fb0'], ['Arctic', '#4fb4d8', '#f2efe6'], ['Meadow', '#7dbb5a', '#e4b23f']];
const LIVE = [
  { id: 'screen', r: [240, 113, 160, 94], every: 2, draw({ px, box, tiny, ell }) {
    px(0, 0, 160, 94, '#1c3552');
    if (body.classList.contains('intro') || state.boot === Infinity) { for (let y = 0; y < 94; y += 3) px(0, y, 160, 1, '#1a3049'); return; }
    const up = tick - state.boot; if (up < 40) { // starting up
      px(0, 0, 160, 94, '#0b0f16'); const L = [['DWEEB BIOS 10.0', '#f6c62f'], [`MEMORY ${Math.min(65536, up * 5461)} KB OK`, '#cfd8d2'], ['COFFEE: FOUND', '#cfd8d2'], ['SEMICOLONS: PRESENT', '#cfd8d2'], ['DOG: ASLEEP', '#cfd8d2']]; L.forEach(([t, c], i) => up > i * 4 && tiny(t, 8, 8 + i * 9, c)); if (up > 20) { px(8, 62, 104, 8, '#cbbf9f'); px(9, 63, 102, 6, '#0b0f16'); px(10, 64, Math.min(100, (up - 20) * 6), 4, '#7dbb5a'); tiny('LOADING DWEEB OS', 8, 76, '#8fa3a0'); } return; }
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
  { id: 'cave', r: CAVE.r, every: weak ? 2 : 1, draw(k) { CAVE.draw(k, tick); } },
  { id: 'dog', r: CHOPPER.r, get every() { return CHOPPER.quick ? 1e9 : CHOPPER.mood === 'sleep' ? 3 : 1; }, frame(n) {
    const D = CHOPPER, U = D.unlit, { W, H } = D; if (!this.lit) this.lit = {}; let c = this.lit[n];
    if (!c) { const [s, g] = sheet(W, H); if (!U[n]) { D.paint(g, n); U[n] = g.getImageData(0, 0, W, H); } const im = new ImageData(new Uint8ClampedArray(U[n].data), W, H); lightRoom(im, state.lamp, 268, 305, rigLight()); g.putImageData(im, 0, 0); c = this.lit[n] = s; } return c; }, draw(k) {
    const D = CHOPPER, { W } = D, c = this.frame(D.pose(tick));
    if (Math.abs(D.x - D.r[0] - 170) > 60) { D.r[0] = Math.round(D.x - 170); this.c.style.left = D.r[0] - WORLD.x + 'px'; } // the canvas keeps up with him
    const x = Math.round(D.x - D.r[0]), y = Math.round(D.y - D.r[1]), up = Math.round(D.hop(tick)), g = k.ctx; if (D.mood !== 'sleep') k.ell(x, y, 26 - up, 3, 'rgba(12,10,16,.35)');
    g.imageSmoothingEnabled = false; g.save(); g.translate(x, y - D.G - up); if (!D.left) g.scale(-1, 1); g.drawImage(c, -W / 2, 0); g.restore(); D.over(k, tick); } },
  { id: 'bolt', r: [186, 18, 66, 66], every: 1, draw({ line, px }) { if (state.bolt < tick) return; for (let i = 0; i < 5; i++) { let x = 33, y = 34; const s = (i * 71 + tick * 37) % 628 / 100; for (let j = 0; j < 4; j++) { const a = s + ((i * 13 + j * 29 + tick * 7) % 10 - 5) * .16, u = x + Math.cos(a) * 9, v = y + Math.sin(a) * 9; line(x, y, u, v, j % 2 ? '#fff' : '#9fdcff'); x = u; y = v; } px(x, y, 2, 2, '#fff'); } } },
  { id: 'gust', r: [384, -92, 100, 78], every: 1, draw({ px }) { const t = state.gust - tick; if (t <= 0) return; for (let j = 0; j < 5; j++) for (let i = 0; i < 26; i++) { const a = (tick * .34 + i * .075 + j * 1.3), r = 22 + j * 5 - i * .1, y = 66 - j * 13 + Math.sin(a) * 5, x = 50 + Math.cos(a) * r * 1.15; if (t > 8 || (i + tick) % 3) px(x, y, i > 17 ? 2 : 1, 1, i > 17 ? '#f4fbff' : i > 8 ? '#bfe6df' : '#86b7b5'); } } },
  { id: 'eyes', r: [456, 65, 16, 8], every: 2, draw({ px }) { if (state.eyes < tick) return; const c = tick % 6 < 4 ? '#ffdf5a' : '#fff8d0'; px(5, 3, 5, 2, c); px(7, 2, 3, 1, c); } },
];

const sn = { x: 570, y: 180, left: true };
const wing = layer(560, 176, 21, 9); wing.id = 'snitch';
function drawWing() { wing.width = 21 * K; wing.height = 9 * K; const g = wing.getContext('2d'); g.scale(K, K); const { poly, ell, px } = kit(g), u = tick % 2; if (sn.left) { g.translate(21, 0); g.scale(-1, 1); } poly([[0, u * 3], [9, 3], [7, 6]], '#fbfaf4'); poly([[20, u * 3], [11, 3], [13, 6]], '#dfe6ea'); ell(10, 5, 3, 3, P.k); ell(10, 5, 2, 2, '#f3bf38'); px(9, 4, 1, 1, '#fff3b0'); px(8, 6, 5, 1, '#b47f16'); }

// pictures in frames have their own pixels, finer than the room's: [stop, file, where it hangs, glint on the glass]
const PICS = [['me', 'shots/portrait.png', [70, 244, 28, 34], [18, 9]], ['champ', 'shots/champ.png', [-50, -232, 91, 116], [1, 28]], ['champ', 'shots/kaizoku.png', [48, -232, 92, 118], [80, 114]], ['kiss', 'shots/messi.png', [533, -232, 91, 116], [1, 28]], ['kiss', 'shots/shirt.png', [631, -232, 92, 118], [80, 114]]].map(([id, src, r, glint]) => ({ id, r, glint, c: layer(...r), im: Object.assign(new Image(), { src }) }));
function hang({ id, c, im, r, glint }) {
  if (!im.complete || !im.naturalWidth) return; const n = im.naturalWidth / r[2], g = c.getContext('2d'); c.width = im.naturalWidth; c.height = im.naturalHeight; g.drawImage(im, 0, 0);
  g.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 9 * n; i++) g.fillRect(glint[0] * n + i, glint[1] * n - i, n, 1);
  if (!state.lamp) { g.globalCompositeOperation = 'multiply'; const v = g.createLinearGradient(0, 0, 0, c.height); v.addColorStop(0, '#d9c8ae'); v.addColorStop(.55, '#968d8c'); v.addColorStop(1, '#c2ad92'); g.fillStyle = id === 'me' ? '#2b3448' : v; g.fillRect(0, 0, c.width, c.height); } // the pictures have LEDs round them
}
for (const p of PICS) p.im.onload = () => { hang(p); };

function build() {
  measure(); K = Math.max(2, Math.min(weak ? 2 : 3, Math.ceil(overview().s * (devicePixelRatio || 1))));
  paintRoom();
  for (const [n, d] of Object.entries(LOOSE)) {
    if (!loose[n]) { if (n === 'spidey') { const clip = document.createElement('div'); clip.className = 'clip'; Object.assign(clip.style, { left: 340 - WORLD.x + 'px', top: 92 - WORLD.y + 'px', width: '226px', height: '400px' }); world.append(clip); loose[n] = layer(d.x, d.y, d.w, d.h, clip, 340, 95); loose[n].classList.add('sway'); } else loose[n] = layer(d.x, d.y, d.w, d.h); }
    paintLit(loose[n], d.x, d.y, d.w, d.h, g => d.draw(kit(g)));
  }
  for (const a of LIVE) { a.lit = null; a.c = a.c || layer(...a.r); a.c.width = a.r[2] * K; a.c.height = a.r[3] * K; a.k = kit(a.c.getContext('2d')); a.k.ctx.scale(K, K); redraw(a); }
  world.append(tube, wing); drawWing(); PICS.forEach(hang); lightBoards(); play?.repaint();
}
let play = null; // see play.js
const redraw = a => { a.k.ctx.clearRect(0, 0, a.r[2], a.r[3]); a.draw(a.k); };
const redrawId = id => redraw(LIVE.find(a => a.id === id));

/* ---------- camera ---------- */
const cam = { x: 320, y: 180, s: 2 };
let vw = innerWidth, vh = innerHeight; const measure = () => { vw = stage.clientWidth || innerWidth; vh = stage.clientHeight || innerHeight; };
const size = () => [vw, vh], tall = () => vw / vh < 1.1; // tall: a phone or a tablet held upright
let bare = true, asked = false; const small = () => matchMedia('(max-aspect-ratio: 11/10), (max-height: 480px)').matches; // the room is only the room: its buttons stay away until they are asked for
const dockTop = () => tall() && !bare ? vh - $('dock').offsetTop : 0; // how much of the bottom the tabs cover
const footing = () => bare || !tall() && vh <= 480 ? 0 : Math.max(0, vh - $('dock').offsetTop + (tall() ? 0 : 8)); // the floor can be pulled up clear of the tabs, on any screen
function overview() { const h = vh - dockTop(); return { x: cam.homeX || 320, y: tall() ? 150 + (vh - h) / 2 / Math.max(vw / 660, h / 560) : 124, s: Math.max(vw / h < 1.67 ? Math.max(vw / 660, h / 560) : h / 404, vw / WORLD.w, h / WORLD.h) }; }
const widest = () => Math.max(vw / WORLD.w, (vh - dockTop()) / WORLD.h); // the furthest out anyone can go without seeing past the walls
function wideRoom() { return { x: cam.homeX || 320, y: tall() ? 145 : 158, s: widest() }; } // free to look round: as much of the room as the screen can hold
function place(c, move) {
  const hw = vw / 2 / c.s, hh = vh / 2 / c.s, mid = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
  cam.s = c.s; cam.x = mid(c.x, WORLD.x + hw - (c.before || 0), WORLD.x + WORLD.w - hw + (c.side || 0)); cam.y = mid(c.y, WORLD.y + hh, WORLD.y + WORLD.h - hh + (c.under ?? footing() / c.s));
  world.classList.toggle('move', !!move && !calm); world.classList.toggle('near', cam.s > K * .95 / (devicePixelRatio || 1) * 1.3);
  world.style.transform = `translate3d(${vw / 2 - (cam.x - WORLD.x) * cam.s}px,${vh / 2 - (cam.y - WORLD.y) * cam.s}px,0) scale(${cam.s})`;
}
const toScreen = (x, y) => [vw / 2 + (x - cam.x) * cam.s, vh / 2 + (y - cam.y) * cam.s];
const toWorld = (x, y) => [cam.x + (x - vw / 2) / cam.s, cam.y + (y - vh / 2) / cam.s];
function free() { // the part of the screen that no panel or card covers: left, top, width, height
  const p = $('panel'), c = $('card'), l = !tall() && vh <= 480 ? $('dock').offsetWidth : 0; if (!p.hidden) return tall() ? [0, 0, vw, $('p-gap').offsetHeight] : [l, 0, p.offsetLeft - l, vh]; if (!c.hidden) return tall() ? [0, 0, vw, c.offsetTop] : [0, 0, c.offsetLeft, vh]; return [0, 0, vw, vh];
}
function frame(r, near = 3.6) { const [ax, ay, aw, ah] = free(), o = overview().s, s = Math.max(o, Math.min(aw / (r[2] * 1.3 + 8), ah / (r[3] * 1.3 + 8), o * near)); return { s, under: (vh - ah) / s, side: (vw - ax - aw) / s, before: ax / s, x: r[0] + r[2] / 2 - (ax + aw / 2 - vw / 2) / s, y: r[1] + r[3] / 2 - (ay + ah / 2 - vh / 2) / s }; }
function introCam() { const s = Math.min(vw * (vw < vh ? .94 : .62) / 172, vh * .74 / 108); place({ x: 320, y: 166, s, under: 0 }); const [x0, y0] = toScreen(240, 113), [x1, y1] = toScreen(400, 207); Object.assign($('welcome').style, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px', fontSize: (x1 - x0) * .088 + 'px' }); }

/* ---------- where we are ---------- */
// Every place has an address: #me, #work, #projects, #contact, #items, #pc and one for each item. So the Back button works, and any of them can be sent to somebody.
const WORK = STOPS.filter(s => s.g === 'Portfolio').length, ITEMS = STOPS.slice(WORK), inWork = i => i < WORK; // the portfolio stops come first in STOPS
const PAGES = { me: ['me', 'About me'], work: ['papers', 'Work', 2.6], projects: ['tv', 'Projects', 5.2], skills: ['keys', 'Skills'], contact: ['pc', 'Say hello'], items: [null, 'Collection'] }, HERO = { me: 'flash', work: 'disc', projects: 'batman', skills: 'hammer', contact: 'band', items: 'hat' }, TOUR = ['me', 'work', 'projects', 'skills', 'contact'], DOOR = { me: 'me', papers: 'work', tv: 'projects', keys: 'skills', pc: 'pc' };
const index = id => STOPS.findIndex(s => s.id === id), known = h => PAGES[h.split('/')[0]] || h === 'pc' || index(h) >= WORK;
let here = '', deep = false; const remember = (h, how) => { try { history[how]({ in: true }, '', h ? '#' + h : location.pathname + location.search); } catch {} };
function nav(h) { if (h === here) return route(); if (!h && deep) { deep = false; const was = here; here = ''; try { history.back(); } catch {} route(was); return; } remember(h, here ? 'replaceState' : 'pushState'); deep = !!h; here = h; route(); }
addEventListener('click', e => { const b = e.target.closest?.('.btn.go'); if (b && b.id !== 'start') Pages.burst(b, ['#eeb443', '#fbf0d3', '#a93429'], 10); }, true);
addEventListener('popstate', () => { const h = decodeURIComponent(location.hash.slice(1)), was = here; if (body.classList.contains('intro') || body.classList.contains('opening') || h === was) return; here = known(h) ? h : ''; deep = !!here && !!history.state?.in; route(was); });
function route(was = '') { const [a, b] = here.split('/'), tour = TOUR.includes(a); if (body.classList.contains('tour') && !tour) asked = false; body.classList.toggle('tour', tour); wear(!asked && !PAGES[a]); hush(); if (state.os && a !== 'pc') shutPC(); document.querySelectorAll('dialog[open]').forEach(d => d.close()); if (PAGES[a]) openPage(a, b); else { shutPage(); if (a === 'pc') openPC(); else if (index(a) >= WORK) look(index(a)); else home(was); } marks(); }

/* ---------- the tabs ---------- */
const TABS = [['', 'room', 'Room'], ['me', 'me', 'Me'], ['work', 'work', 'Work'], ['projects', 'projects', 'Projects'], ['contact', 'contact', 'Contact']];
$('dock').innerHTML = TABS.map(([h, i, n]) => `<button type="button" data-tab="${h}">${icon(i)}${thing(i)}<span>${n}</span></button>`).join('') + `<button type="button" class="leg" id="t-back">${icon('left', 24)}<span>Back</span></button><p class="leg" id="t-at"></p><button type="button" class="leg" id="t-next"><span></span>${icon('right', 24)}</button>`; // in the portfolio the same bar holds Back and Next
const leg = d => { const n = TOUR.indexOf(page) + d; Radio.fx('ui'); buzz(8); nav(TOUR[n] || ''); }; $('t-back').onclick = () => leg(-1); $('t-next').onclick = () => leg(1);
const buzz = n => { try { navigator.vibrate?.(n); } catch {} };
$('dock').onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; const h = b.dataset.tab; Radio.fx('ui'); buzz(8); replay(b, 'tap'); if (h === here.split('/')[0]) { if (h) $('p-scroll').scrollTo({ top: tall() && $('p-scroll').scrollTop > 40 ? 0 : 0, behavior: calm ? 'auto' : 'smooth' }); else { cam.homeX = 320; place(wideRoom(), true); lift(); } } else nav(h); };
const marks = () => { const a = here.split('/')[0], n = TOUR.indexOf(a); if (n >= 0) { $('t-back').disabled = !n; $('t-at').innerHTML = `<b>${n + 1}</b> of ${TOUR.length}`; $('t-next').querySelector('span').textContent = TOUR[n + 1] ? 'Next' : 'The room'; } const t = PAGES[a] && a !== 'items' ? a : ''; $('dock').querySelectorAll('button').forEach(b => b.dataset.tab === t && a !== 'items' ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); };

/* ---------- pages ---------- */
let turner = null; const watchers = []; let due = 0; const scrolled = () => { due = 0; watchers.forEach(f => f()); $('p-head').classList.toggle('up', $('p-scroll').scrollTop > $('p-gap').offsetHeight - 30); }; $('p-scroll').onscroll = () => { due ||= requestAnimationFrame(scrolled); };
const rise = 'IntersectionObserver' in window && !calm ? new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rise.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
let boards = null; const lightBoards = () => { if (!boards) return; const im = new ImageData(new Uint8ClampedArray(boards.raw.data), WORLD.w, 400); lightRoom(im, state.lamp, WORLD.x, WORLD.y + WORLD.h, rigLight()); boards.g.putImageData(im, 0, 0); };
{ // the floor carries on below the room, for the phone's tabs to stand on
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.id = 'boards'; c.width = WORLD.w; c.height = 400; Object.assign(c.style, { left: 0, top: WORLD.h + 'px', width: WORLD.w + 'px', height: '400px' });
  for (let r = 0; r < 20; r++) for (let x = -(r * 67 % 90), n = r * 5; x < WORLD.w; n++) { const w = 86 + n * 53 % 60, y = r * 20; g.fillStyle = ['#54382c', '#4f3428', '#5a3d2f'][n % 3]; g.fillRect(x, y, w, 20); g.fillStyle = '#6a4b3a'; g.fillRect(x, y, w, 1); g.fillStyle = '#472e23'; for (let i = 0; i < 4; i++) g.fillRect(x + 6 + (n * 31 + i * 23) % (w - 20), y + 4 + (n * 7 + i * 5) % 13, 9, 1); g.fillStyle = '#2f1c15'; g.fillRect(x, y + 19, w, 1); g.fillRect(x + w - 1, y, 1, 20); x += w; }
  const raw = g.getImageData(0, 0, WORLD.w, 400), d = raw.data; for (let i = 0; i < d.length; i += 4) { d[i] *= 1.59; d[i + 1] *= 1.57; d[i + 2] *= 1.41; } /* the same tone as the floor above */ boards = { g, raw }; world.append(c); lightBoards();
}
const tube = new Image(); tube.id = 'tube'; tube.alt = ''; tube.hidden = true; Object.assign(tube.style, { left: 281 - WORLD.x + 'px', top: -55 - WORLD.y + 'px', width: '36px', height: '31px' }); world.append(tube); tube.onload = () => { tube.hidden = !here.startsWith('projects'); }; // the set on the shelf shows what the page shows
let page = '', aim = '';
const look3 = id => { if (aim === id) return; aim = id; const s = STOPS[index(id)]; state.at = index(id); place(frame(s.r, PAGES[page]?.[2]), true); };
function titled(t) { const h = $('p-name'), glide = 'cubic-bezier(.2, .8, .2, 1)'; h.textContent = t; $('p-hero').replaceChildren(thumb(STOPS[index(HERO[here.split('/')[0]])], 88)); if (calm) return; h.animate([{ transform: 'translateX(-26px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: glide }); }
function openPage(a, part) {
  const [stop, title] = PAGES[a], P = $('panel'), S = $('p-scroll'), fresh = P.hidden, from = TOUR.indexOf(page), to = TOUR.indexOf(a); $('card').hidden = true; hideTag(); drag = null;
  body.classList.add('paged'); body.classList.remove('focus'); body.classList.toggle('wide', a === 'work'); P.hidden = false; P.dataset.page = a; $('p-body').dataset.is = body.dataset.at = a; titled(title); turner = null; watchers.length = 0; page = a; aim = ''; tube.hidden = true; tube.removeAttribute('src');
  Pages[a]($('p-body'), part, { scroll: f => { watchers.push(f); }, tube: src => { if (src) { if (tube.getAttribute('src') !== src) tube.src = src; } else { tube.hidden = true; tube.removeAttribute('src'); } }, large, calm, buzz, seen, keys: f => { turner = f; }, aim: look3, rise: el => rise ? rise.observe(el) : el.classList.add('in'), thumb, stops: ITEMS, go: nav, hint: point });
  $('p-body').querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { Radio.fx('ui'); nav(b.dataset.go); }; }); $('p-body').querySelectorAll('.rise').forEach(e => rise ? rise.observe(e) : e.classList.add('in'));
  S.scrollTop = 0; if (stop) look3(stop); else { state.at = 0; const o = overview(), [ax, , aw] = free(); place(tall() ? o : { ...o, side: (vw - ax - aw) / o.s, x: 320 - (ax + aw / 2 - vw / 2) / o.s }, !fresh || true); }
  scrolled();
  if (!calm) { const glide = 'cubic-bezier(.2, .8, .2, 1)', d = to >= from ? 1 : -1; if (fresh) $('p-page').animate([{ transform: tall() ? 'translateY(70%)' : 'translateX(100%)' }, { transform: 'none' }], { duration: 460, easing: glide }); else $('p-body').animate([{ transform: `translateX(${d * 60}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: glide }); }
  $('p-name').focus({ preventScroll: true });
}
function shutPage() { if ($('panel').hidden) return; $('panel').hidden = true; body.classList.remove('paged', 'wide'); delete body.dataset.at; $('p-body').replaceChildren(); if (!document.activeElement || document.activeElement === body) document.querySelector('#dock [aria-current], #dock button')?.focus({ preventScroll: true }); watchers.length = 0; page = aim = ''; tube.hidden = true; tube.removeAttribute('src'); }
$('p-close').innerHTML = icon('close'); $('p-close').onclick = () => nav('');
{ // on a phone, pull the page down from its top to put it away
  let y0 = 0, d = 0, on = false; const S = $('p-scroll'), P = $('p-page');
  S.addEventListener('touchstart', e => { on = tall() && S.scrollTop <= 0 && e.touches.length === 1; y0 = e.touches[0].clientY; d = 0; }, { passive: true });
  S.addEventListener('touchmove', e => { if (!on) return; d = e.touches[0].clientY - y0; if (d < 0 && P.style.transform === '') { on = false; return; } if (e.target.closest?.('.reel') && !P.style.transform) return; if (e.cancelable) e.preventDefault(); P.style.transform = d > 0 ? `translateY(${d * .75}px)` : ''; }, { passive: false });
  const off = () => { if (!on) return; on = false; if (d > 110) { P.style.transform = ''; nav(''); } else if (P.style.transform) { const a = P.style.transform; P.style.transform = ''; if (!calm) P.animate([{ transform: a }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); } }; S.addEventListener('touchend', off); S.addEventListener('touchcancel', off);
  $('p-gap').onclick = () => nav('');
}
function large(s) { const im = new Image(); im.src = s.src; im.alt = s.caption; $('b-pan').replaceChildren(im); $('b-cap').textContent = s.caption; $('big').showModal(); im.onload = () => { $('b-pan').scrollLeft = (im.offsetWidth - $('b-pan').clientWidth) / 2; }; }
$('b-close').innerHTML = icon('close'); $('b-close').onclick = () => $('big').close(); $('big').onclick = e => { if (e.target === $('big') || e.target === $('b-pan')) $('big').close(); };

/* ---------- looking at things ---------- */
function words(s) {
  if (s.text === 'manhwa') return `<p>Read at 3 a.m., one more chapter at a time.</p><ul>${SITE.manhwas.map(m => `<li>${esc(m)}</li>`).join('')}</ul>`;
  return `<p>${esc(s.text)}</p>`;
}
const memo = { get(k) { try { return localStorage[k]; } catch {} }, set(k, v) { try { localStorage[k] = v; } catch {} } };
const seen = new Set((memo.get('seen') || '').split(',').filter(id => index(id) >= WORK));
let hinted = false; // the first time the room is open to explore, say how
function hint() { if (hinted) return; hinted = true; lure(); flash(`${matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click'} anything. Throw a few.`); }
function tally() { $('index').innerHTML = `${icon('items')}<span>${seen.size}<i>/${ITEMS.length}</i></span>`; $('index').setAttribute('aria-label', `Collection: ${seen.size} of ${ITEMS.length} found`); }
function flash(t) { $('tag').textContent = t; putTag(vw / 2, tall() ? 128 : 78); clearTimeout(flash.t); flash.t = setTimeout(hideTag, 3800); }
const step = d => { if (index(here) < WORK) return; state.dir = d; nav(ITEMS[(state.at - WORK + d + ITEMS.length) % ITEMS.length].id); state.dir = 0; };
function thumb(s, size) { // a small crop of the lit drawing
  const c = document.createElement('canvas'), m = Math.max(s.r[2], s.r[3]) + 6, g = c.getContext('2d'); c.width = c.height = size; g.imageSmoothingEnabled = m > size; const x = s.r[0] + s.r[2] / 2 - m / 2 - WORLD.x, y = s.r[1] + s.r[3] / 2 - m / 2 - WORLD.y; g.drawImage(room, x, y, m, m, 0, 0, size, size);
  const put = (el, r) => el && g.drawImage(el, (r[0] - WORLD.x - x) * size / m, (r[1] - WORLD.y - y) * size / m, r[2] * size / m, r[3] * size / m); const hit = r => r[0] < s.r[0] + s.r[2] && r[0] + r[2] > s.r[0] && r[1] < s.r[1] + s.r[3] && r[1] + r[3] > s.r[1];
  for (const p of PICS) if (hit(p.r)) put(p.c, p.r); for (const [n, d] of Object.entries(LOOSE)) { const r = [d.x, d.y, d.w, d.h]; if (hit(r)) put(loose[n], r); } for (const a of LIVE) if (hit(a.r)) put(a.c, a.r); return c;
}
function found(id) { if (seen.has(id)) return; seen.add(id); memo.set('seen', [...seen]); tally(); replay($('index'), 'got'); if (seen.size === ITEMS.length) flash('You found everything!'); }
function look(i) {
  const card = $('card'), s = STOPS[i]; state.at = i; if (s.id === 'dog') s.r = dogBox(); body.classList.add('focus'); hideTag(); found(s.id);
  $('c-name').textContent = s.name; $('c-from').innerHTML = s.from ? `From ${esc(s.from)}.${s.mine ? '' : ' <a href="credits.html">Fan art</a>'}` : ''; $('c-text').innerHTML = words(s); $('c-act').textContent = s.act; $('c-group').textContent = `${s.g} ${i + 1 - WORK}/${ITEMS.length}`; card.hidden = false; card.style.setProperty('--g', GROUPS[s.g]); $('c-text').scrollTop = 0;
  if (!calm) card.animate([{ opacity: 0, transform: state.dir ? `translateX(${state.dir * 26}px)` : 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'steps(5, end)' }); place(frame(s.r), true); $('c-name').focus({ preventScroll: true });
}
function home(was) { const s = STOPS[state.at], back = index(was); state.at = -1; $('card').hidden = true; body.classList.remove('focus'); if (s) cam.homeX = tall() ? s.r[0] + s.r[2] / 2 : 320; const o = wideRoom(), hh = vh / 2 / o.s - 16; if (s && back >= WORK) o.y = Math.min(Math.max(o.y, s.r[1] + s.r[3] - hh), s.r[1] + hh); place(o, true); lift(); if (back >= WORK) document.querySelector(`[data-id="${was}"]`)?.focus({ preventScroll: true }); if (!$('hello').open) hint(); }
function point(s) { nav(''); const o = overview(); cam.homeX = tall() ? s.r[0] + s.r[2] / 2 : 320; setTimeout(() => { place({ s: o.s, x: s.r[0] + s.r[2] / 2, y: s.r[1] + s.r[3] / 2 }, true); lift(); clearTimeout(flash.t); hideTag(); setTimeout(() => play.glint(s.id === 'dog' ? dogBox() : s.r, 3), calm ? 0 : 700); }, 30); }
// Everything but the room falls away, piece by piece, and drops back in when it is wanted again
function wear(on) { // the state itself, with no fuss
  bare = on; body.classList.toggle('bare', on); const b = $('hide'); b.innerHTML = icon(on ? 'eye' : 'shut'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Show the buttons' : 'Hide the buttons'); b.title = `${on ? 'Show' : 'Hide'} the buttons (H)`;
}
function strip(on) {
  if (on === bare) return; asked = !on; if (on && here) nav(''); hush(); hideTag(); buzz(on ? [10, 40, 10] : 12); Radio.fx(on ? 'zip' : 'riffle');
  if (on && !calm) for (const q of ['#who', '#index', '#player', '#dock']) Pages.burst(document.querySelector(q), ['#f0bf3c', '#9f2622', '#46403b', '#fff6e2'], 14); wear(on);
  setTimeout(() => { if (bare === on && !here) place(on || tall() ? { ...wideRoom(), x: cam.x } : wideRoom(), true); }, calm ? 0 : on ? 420 : 0); if (on) flash(small() || matchMedia('(pointer: coarse)').matches ? 'Tap the eye to bring them back' : 'Press H or the eye to bring them back');
}
$('q-play').onclick = () => $('m-play').click(); // on a phone it lives in the menu
$('hide').innerHTML = icon('shut'); $('hide').title = 'Hide the buttons (H)';
const replay = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); el.addEventListener('animationend', () => el.classList.remove(c), { once: true }); };
for (const [id, i] of [['close', 'close'], ['prev', 'left'], ['next', 'right']]) $(id).innerHTML = icon(i);
$('next').onclick = () => step(1); $('prev').onclick = () => step(-1); $('close').onclick = () => nav(''); $('hide').onclick = () => strip(!bare); $('index').onclick = () => nav('items'); $('who').onclick = () => nav('me');
{ let y0 = 0, x0 = 0; const c = $('card'); c.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; }, { passive: true }); c.addEventListener('touchend', e => { const dy = e.changedTouches[0].clientY - y0, dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1); else if (dy > 60 && $('c-text').scrollTop <= 0) nav(''); }, { passive: true }); }
let line = null; // what an item says back: on its card when that is open, otherwise in the small note beside it
const say = t => { line = t; if (state.at >= 0) $('c-text').innerHTML = `<p>${esc(t)}</p>`; };
const act = s => { ACT[s.id]?.(); play.DO[s.id]?.(); };
// An achievement plate at the very top: the picture drops in, the plate unfolds from it, and later it all drifts off slowly
let leaving = null; function tell(name, text, r, more) {
  const n = $('note'), was = !n.hidden && !leaving, s = name === DEN.name ? DEN : STOPS.find(s => s.name === name) || dogStop, fresh = s.id === tell.fresh; leaving?.cancel(); leaving = null; hideTag(); clearTimeout(tell.t); tell.fresh = '';
  $('n-pic').replaceChildren(thumb(s, 88)); $('n-name').textContent = name; $('n-new').textContent = fresh ? `Found ${seen.size}/${ITEMS.length}` : ''; $('n-text').textContent = text; $('n-go').firstChild.textContent = s === DEN ? text === ASK ? 'Go in' : 'Show me' : 'Details'; n.onclick = () => { hush(); more(); }; n.setAttribute('aria-label', `${name}. Open the details`); n.hidden = false; n.classList.toggle('fresh', fresh);
  const life = 2600 + text.length * 38, burn = n.querySelector('.fuse'); tell.t = setTimeout(fade, life); n.onpointerenter = e => { if (e.pointerType === 'mouse' && !leaving) { clearTimeout(tell.t); burn.getAnimations().forEach(a => a.pause()); } }; n.onpointerleave = e => { if (e.pointerType === 'mouse' && !n.hidden && !leaving) { clearTimeout(tell.t); tell.t = setTimeout(fade, 1600); } }; if (calm) return; burn.animate([{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: life, fill: 'forwards' });
  const pic = $('n-pic'), plate = n.querySelector('.plate'), out = 'cubic-bezier(.16, 1, .3, 1)';
  if (was) { pic.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.08)', offset: .5 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); n.querySelector('.words').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: out }); return; }
  const wide = (n.offsetWidth - pic.offsetWidth) / 2; n.animate([{ transform: `translate(${wide}px, -110px)` }, { transform: `translate(${wide}px, 0)`, offset: .42, easing: 'cubic-bezier(.5, 0, .1, 1)' }, { transform: 'none' }], { duration: 820, easing: 'cubic-bezier(.2, 1.35, .4, 1)' });
  pic.animate([{ transform: 'rotate(-180deg) scale(.5)' }, { transform: 'none' }], { duration: 380, easing: out }); plate.animate([{ clipPath: 'inset(-4px 100% -4px 0)' }, { clipPath: 'inset(-4px -4px -4px 0)' }], { duration: 480, delay: 340, easing: 'cubic-bezier(.5, 0, .1, 1)', fill: 'backwards' });
  n.querySelector('.words').animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 600, easing: out, fill: 'backwards' }); n.querySelector('.shine').animate([{ transform: 'translateX(-80px) skewX(-20deg)' }, { transform: `translateX(${n.offsetWidth + 80}px) skewX(-20deg)` }], { duration: 700, delay: 780, easing: 'ease-in-out', fill: 'both' });
}
function fade() { const n = $('note'); if (n.hidden || leaving) return; if (calm) return hush(); const a = leaving = n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-26px)' }], { duration: 1100, easing: 'cubic-bezier(.5, 0, .8, .5)', fill: 'forwards' }); a.onfinish = () => { if (leaving === a) { leaving = null; n.hidden = true; a.cancel(); } }; }
function hush() { leaving?.cancel(); leaving = null; $('note').hidden = true; clearTimeout(tell.t); }
$('n-go').innerHTML = `<b></b>${icon('right')}`;
{ let y = 0; const n = $('note'); n.addEventListener('touchstart', e => { y = e.touches[0].clientY; }, { passive: true }); n.addEventListener('touchmove', e => { if (y - e.touches[0].clientY > 18) fade(); }, { passive: true }); }
function touch(id) { const i = STOPS.findIndex(s => s.id === id), s = STOPS[i]; line = null; act(s); tell.fresh = seen.has(id) ? '' : id; found(id); if (state.at < 0) tell(s.name, line || s.text.match(/^.*?[.!?](?= |$)/)?.[0] || s.text, id === 'dog' ? dogBox() : s.r, () => nav(id)); buzz(12); }
const BUGS = ['Quack. Is it a missing semicolon?', 'Quack. Have you tried reading the error?', 'Quack. It was null. It is always null.', 'Quack. It is DNS.'];
const PETS = ['Head tilt. He knows exactly what he is doing.', 'He has opinions about the postman.', 'Up, up, up! Ten years old, allegedly.'];
let bug = 0, lift3 = 0;
const ACT = {
    radio() { Radio.skip(1); say(`Now playing: ${Radio.name()}`); }, lamp: () => { play.lamp(); say(state.lamp ? 'And there was light.' : 'Better for the bats.'); }, tower() { state.rgb = (state.rgb + 1) % RIGS.length; build(); say(`Light mode: ${RIGS[state.rgb][0]}.`); },
  window() { state.rush = tick + 90; say('There they go.'); }, sword() { state.sword = !state.sword; redrawId('edge'); say(state.sword ? 'Yes. Several. Act natural.' : 'All clear.'); }, ring() { state.ring = tick + 60; redrawId('ember'); say('There is writing on the inside. It is mostly terms and conditions.'); }, mask() { state.eyes = tick + 50; redrawId('eyes'); say('It looked back.'); }, dancer() { state.gust = tick + 34; redrawId('gust'); say('Hold on to your papers.'); }, duck: () => say(BUGS[bug++ % BUGS.length]),
};
const ROAM = new Set(['disc', 'ball', 'flash']); // these need the whole room, so the card steps aside first
$('c-act').onclick = () => { spot = null; const s = STOPS[state.at]; if (ROAM.has(s.id)) { nav(''); setTimeout(() => act(s), calm ? 0 : 640); } else act(s); };

const dogStop = STOPS.find(s => s.id === 'dog'), dogRest = dogStop.r, dogBox = () => CHOPPER.mood === 'sleep' ? dogRest : [CHOPPER.x - 54, CHOPPER.y - 72, 108, 78];
const hovers = matchMedia('(hover: hover)').matches; let spot = null; // which drawer
for (const [i, s] of STOPS.entries()) {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.id = s.id; b.setAttribute('aria-label', s.name);
  Object.assign(b.style, { left: s.r[0] - WORLD.x + 'px', top: s.r[1] - WORLD.y + 'px', width: s.r[2] + 'px', height: s.r[3] + 'px' });
  b.onclick = e => {
    if (dragged) return; spot = null; if (s.id === 'drawers' && e.detail) { const [x, y] = toWorld(e.clientX, e.clientY); spot = (y > 336 ? 1 : 0) + (x > 300 ? 2 : 0); }
    if (page || !$('card').hidden && state.at !== i) return nav(''); // a press outside puts away whatever is open
    if (inWork(i)) return nav(DOOR[s.id]);
    if (state.at === i) act(s); else if (e.detail) touch(s.id); else nav(s.id); // a click or a tap plays with it. The keyboard opens its card, where the button does the same
  };
  b.onpointerenter = e => e.pointerType === 'mouse' && hovers && state.at < 0 && showTag(s); b.onpointerleave = hideTag; b.onfocus = () => b.matches(':focus-visible') && state.at < 0 && showTag(s); b.onblur = hideTag; world.append(b);
}
const cables = world.querySelector('[data-id="drawers"]').cloneNode(); cables.tabIndex = -1; cables.setAttribute('aria-hidden', 'true'); cables.style.left = 440 - WORLD.x + 'px'; cables.onclick = e => world.querySelector('[data-id="drawers"]').onclick(e); world.append(cables); // the pair on the right belongs to the same item
/* ---------- the way to the batcave ---------- */
const ASK = 'Follow Chopper to my batcave?', gate = document.createElement('button'); gate.type = 'button'; gate.dataset.id = 'batcave'; gate.setAttribute('aria-label', ASK); Object.assign(gate.style, { left: 708 - WORLD.x + 'px', top: 188 - WORLD.y + 'px', width: '124px', height: '206px' }); world.append(gate);
const DEN = { id: 'batcave', name: 'My batcave', r: [708, 188, 124, 206] }; let going = false, asking = 0, told = !!memo.get('batcave');
const toCave = () => { hush(); const o = overview(); place({ s: o.s, x: DEN.r[0] + 62, y: 300 }, true); cam.homeX = tall() ? cam.x : 320; lift(); };
function lure() { if (told) return; told = true; setTimeout(function ask() { if (!$('note').hidden) return setTimeout(ask, 3000); if (state.at < 0 && !page && !state.os && !going && !$('hello').open && cam.x < 600) tell(DEN.name, 'There is a cave at the right end of the room.', DEN.r, toCave); }, 9000); }
function enterCave() { // the 3D room is a separate page, so none of it is fetched before this
  if (going) return skip?.(); going = true; memo.set('batcave', 1); hideTag(); hush(); buzz(20); remember('cave', 'replaceState'); const leave = () => { location.href = 'batcave/index.html'; }; if (calm) return leave();
  for (const f of ['data/light.bin', 'models/chopper.bin', 'js/main.js']) document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: 'batcave/' + f }));
  body.classList.add('diving'); play.drop?.(); chase(() => { skip = null; place({ s: Math.min(cam.s * 2.6, vw / 90), x: 777, y: 326, under: vh }, true); setTimeout(() => caveIris(...toScreen(777, 330), false, leave), 240); });
}
let skip = null;
function chase(then) { // Chopper gets up, runs the length of the room and into the cave, and the view keeps up with him. Clicking again skips it
  const D = CHOPPER, box = [180, 230, 660, 230], c = layer(...box), g = c.getContext('2d'), from = [D.x, D.y], pad = document.createElement('canvas'), pg = pad.getContext('2d'); c.width = box[2] * K; c.height = box[3] * K; g.imageSmoothingEnabled = false;
  const wake = D.mood === 'sleep' ? ['rest:0:', 'rest:0:', 'bow:0:.5', 'bow:0:1', 'bow:0:1', 'bow:0:.5', 'stand:0:happy', 'stand:0:happy'] : ['stand:0:happy', 'stand:0:happy'], z = tall() ? cam.s : Math.min(cam.s * 1.15, vw / 260), hy = Math.min(tall() ? 330 : 322, WORLD.y + WORLD.h - vh / 2 / z);
  // the way he takes: off his bed, along the front of the desk, then up into the tunnel, where he gets smaller and darker
  const P = [from, [Math.max(from[0] + 60, 470), 418], [660, 424], [728, 410], [764, 394], [777, 362]], legs = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], (p[1] - P[i][1]) * 1.4)), long = legs.reduce((a, b) => a + b, 0), at = d => { let i = 0; while (i < legs.length - 1 && d > legs[i]) d -= legs[i++]; const q = Math.min(1, d / legs[i]), p = n => P[Math.max(0, Math.min(P.length - 1, n))], f = k => { const [a, b, c2, e] = [p(i - 1)[k], p(i)[k], p(i + 1)[k], p(i + 2)[k]]; return .5 * (2 * b + (c2 - a) * q + (2 * a - 5 * b + 4 * c2 - e) * q * q + (3 * b - a - 3 * c2 + e) * q * q * q); }; return [f(0), f(1)]; };
  const A = wake.length * 85, t0 = performance.now(); let d = 0, v = 0, last = t0, over = false, step = 0, out = 0, cx = cam.x, cy = cam.y, cs = cam.s; dogLive.c.style.visibility = 'hidden'; Radio.fx('woof');
  const end = () => { if (over) return; over = true; skip = null; then(); setTimeout(() => c.remove(), 1500); }; skip = end;
  const mouth = new Path2D(); for (let y = 230; y < 392; y++) { let l = 0, r = 0; for (let x = 700; x < 840; x++) if (CAVE.arch(x, y) > 0) { l ||= x; r = x; } if (l) mouth.rect(l - box[0], y - box[1], r - l + 1, 1); } mouth.rect(0, 0, 716 - box[0], box[3]); mouth.rect(0, 388 - box[1], box[2], box[3]);
  const draw = (n, x, y, dark, size) => { const s = dogLive.frame(n), px = Math.round(x - box[0]), py = Math.round(y - box[1]); let im = s; if (dark > 0) { pad.width = s.width; pad.height = s.height; pg.drawImage(s, 0, 0); pg.globalCompositeOperation = 'source-atop'; pg.fillStyle = `rgba(14,26,40,${dark})`; pg.fillRect(0, 0, pad.width, pad.height); im = pad; } g.save(); if (x > 752) g.clip(mouth); g.fillStyle = 'rgba(12,10,16,.35)'; g.fillRect(px - 24 * size, py - 1, 48 * size, 3); g.translate(px, py); g.scale(-size, size); g.drawImage(im, -D.W / 2, -D.G); g.restore(); };
  const go = t => {
    if (over) return; const dt = Math.min(50, t - last), u = t - t0; last = t; g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, box[2], box[3]); let x = from[0], y = from[1];
    if (u < A) { g.save(); if (D.left) { const w = dogLive.frame(wake[u / 85 | 0]); g.fillStyle = 'rgba(12,10,16,.35)'; g.fillRect(Math.round(x - box[0]) - 24, Math.round(y - box[1]) - 1, 48, 3); g.drawImage(w, Math.round(x - box[0] - D.W / 2), Math.round(y - box[1]) - D.G); } else draw(wake[u / 85 | 0], x, y, 0, 1); g.restore(); }
    else if (u < A + 110 && D.left) draw('turn:0:', x, y, 0, 1);
    else { v += (.36 - v) * Math.min(1, dt / 260); d += v * dt; [x, y] = at(Math.min(d, long)); const q = Math.max(0, Math.min(1, (400 - y) / 38)); step += v * dt / 9.4 * (1 + q * .4); draw(`run:${(step | 0) % D.RUN}:`, x, y, q * .72, 1 - q * .45); if (d >= long) out += dt; }
    const kx = 1 - Math.exp(-dt / 210); cx += (Math.min(x + 40, 790) - cx) * kx; cy += (hy - cy) * kx; cs += (z - cs) * kx; place({ s: cs, x: cx, y: cy, under: vh });
    if (out > 120) return end(); requestAnimationFrame(go); };
  requestAnimationFrame(go);
}
addEventListener('click', e => { if (!going || gate.contains(e.target)) return; e.stopPropagation(); e.preventDefault(); skip?.(); }, true); // on the way into the cave a click anywhere only skips the run
gate.onclick = e => { if (dragged) return; if (going) return skip?.(); if (page || state.at >= 0) return nav(''); if (e.detail && !matchMedia('(hover: hover)').matches && performance.now() - asking > 9000) { asking = performance.now(); tell(DEN.name, ASK, DEN.r, enterCave); return; } enterCave(); }; // where there is no pointer to hover with, the first tap asks and the second goes in
gate.onpointerenter = e => e.pointerType === 'mouse' && hovers && state.at < 0 && !going && showTag({ name: ASK, r: DEN.r }); gate.onpointerleave = hideTag;
function arrive() { going = false; body.classList.remove('diving'); dogLive.c.style.visibility = ''; $('iris')?.remove(); here = ''; remember('', 'replaceState'); const o = wideRoom(); place({ ...o, x: 770 }); cam.homeX = tall() ? cam.x : 320; lift(); marks(); if (!calm) caveIris(...toScreen(770, 320), true); } // back out of the cave
addEventListener('pageshow', e => { if (e.persisted && going) arrive(); });

const catcher = document.createElement('button'); catcher.type = 'button'; catcher.setAttribute('aria-label', 'Golden Snitch'); Object.assign(catcher.style, { width: '27px', height: '17px', left: 0, top: 0 }); catcher.tabIndex = -1;
catcher.onclick = () => { if (dragged) return; state.caught++; const [x, y] = toScreen(sn.x, sn.y); $('tag').textContent = `150 points. ${state.caught * 150} so far.`; putTag(x, y - 34); clearTimeout(catcher.t); catcher.t = setTimeout(hideTag, 1500); hop(true); };
world.append(catcher);
function hop(far) { const was = sn.x, ang = Math.random() * 6.28, d = far ? 150 : 40; sn.x = Math.max(420, Math.min(630, sn.x + Math.cos(ang) * d)); sn.y = Math.max(110, Math.min(214, sn.y + Math.sin(ang) * d * .7)); sn.left = sn.x < was; for (const [el, ox, oy] of [[wing, 560 + 10, 176 + 4], [catcher, WORLD.x + 13, WORLD.y + 8]]) { el.style.transition = calm ? 'none' : `transform ${far ? .5 : 1.7}s ease-in-out`; el.style.transform = `translate(${sn.x - ox}px,${sn.y - oy}px)`; } }

function putTag(x, y) { const t = $('tag'); t.style.visibility = 'visible'; const w = t.offsetWidth; t.style.transform = `translate(${Math.round(Math.max(6, Math.min(vw - w - 6, x - w / 2)))}px,${Math.round(Math.max(6, y))}px)`; }
function showTag(s) { $('tag').textContent = s.name; const [x, y] = toScreen(s.r[0] + s.r[2] / 2, s.r[1]); putTag(x, y - 32); }
function hideTag() { $('tag').style.visibility = 'hidden'; }

/* ---------- dragging the view ---------- */
const floorY = l => { const o = wideRoom(); return l < 0 ? WORLD.y + 170 : l > 0 ? WORLD.y + WORLD.h : o.y; };
const level = () => { const o = wideRoom(), h = vh / 2 / cam.s, top = WORLD.y + h, low = WORLD.y + WORLD.h - h + footing() / cam.s; return cam.y < (top + o.y) / 2 ? -1 : cam.y > (low + o.y) / 2 ? 1 : 0; };
const lift = () => { const l = level(); document.querySelectorAll('#floors button').forEach(b => +b.dataset.level === l ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
const travel = l => { hush(); const o = wideRoom(); place({ s: o.s, x: cam.x, y: l < 0 ? WORLD.y : l > 0 ? WORLD.y + WORLD.h * 2 : o.y }, true); cam.homeX = tall() ? cam.x : 320; lift(); };
const climb = d => travel(Math.max(-1, Math.min(1, level() + d)));
$('to-cave').onclick = () => { Radio.fx('ui'); buzz(8); toCave(); }; $('floors').onclick = e => { const b = e.target.closest('[data-level]'); if (b) { Radio.fx('ui'); buzz(8); travel(+b.dataset.level); } };
let drag = null, dragged = false, pinch = null, glide = 0;
function coast(u, v) { let last = performance.now(); const f = t => { const dt = Math.min(40, t - last); last = t; const x = cam.x, y = cam.y; place({ s: cam.s, x: x + u * dt, y: y + v * dt }); cam.homeX = cam.x; const k = Math.exp(-dt / 240); u = cam.x === x ? 0 : u * k; v = cam.y === y ? 0 : v * k; if (Math.hypot(u, v) > .012) glide = requestAnimationFrame(f); else lift(); }; glide = requestAnimationFrame(f); } // let go while moving and the room carries on for a moment
const fingers = new Map(), still = () => body.classList.contains('intro') || body.classList.contains('opening') || state.os, pageZoom = () => (window.visualViewport?.scale || 1) > 1.01;
const hold = (x, y) => { drag = { x, y, cx: cam.x, cy: cam.y }; };
const zoomTo = (s, wx, wy, x, y) => { const o = overview().s; s = Math.max(widest(), Math.min(o * 4.5, s)); place({ s, x: wx - (x - vw / 2) / s, y: wy - (y - vh / 2) / s }); cam.homeX = cam.x; }; // keep the point (wx, wy) of the room under the spot (x, y) on screen, and never show past its walls
const span = () => { const [a, b] = [...fingers.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) }; };
stage.addEventListener('pointerdown', e => {
  cancelAnimationFrame(glide); if (e.isPrimary) { fingers.clear(); pinch = null; dragged = false; } if (going || still() || pageZoom() || page) return;
  if (e.pointerType === 'touch') fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (fingers.size > 1) play.drop(); else if (play.down(e)) { drag = null; return; }
  if (fingers.size === 2) { drag = null; dragged = true; if (state.at >= 0) return; const m = span(); pinch = { d: m.d, s: cam.s, at: toWorld(m.x, m.y) }; hideTag(); hush(); } // only the open room zooms, not a single thing in it
  else if (fingers.size < 2) hold(e.clientX, e.clientY);
});
addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId); if (f) { f.x = e.clientX; f.y = e.clientY; }
  if (pinch) { if (f && !pinch.due) { pinch.due = true; requestAnimationFrame(() => { if (!pinch) return; pinch.due = false; if (fingers.size < 2) return; const m = span(); zoomTo(pinch.s * m.d / pinch.d, ...pinch.at, m.x, m.y); }); } return; }
  if (play?.move(e)) return;
  if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!dragged && Math.hypot(dx, dy) < 8) return; dragged = true; if (state.at >= 0) return;
  hideTag(); hush(); body.classList.add('panning'); const t = performance.now(), x = cam.x, y = cam.y; place({ s: cam.s, x: drag.cx - dx / cam.s, y: drag.cy - dy / cam.s }); cam.homeX = cam.x; const q = Math.max(4, t - (drag.t || t - 16)); drag.t = t; drag.u = (drag.u || 0) * .6 + (cam.x - x) / q * .4; drag.v = (drag.v || 0) * .6 + (cam.y - y) / q * .4;
});
function release(e, swipe) {
  fingers.delete(e.pointerId); lift(); if (swipe) { if (play?.up()) return; } else play?.drop();
  if (pinch) { if (fingers.size < 2) { pinch = null; const [f] = fingers.values(); if (f) hold(f.x, f.y); } return; } // the finger still down carries on as a drag
  if (swipe && drag && dragged && state.at >= 0) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1); }
  if (swipe && drag && dragged && state.at < 0 && !calm && performance.now() - drag.t < 60) coast(drag.u, drag.v); drag = null; body.classList.remove('panning');
}
addEventListener('pointerup', e => release(e, true)); addEventListener('pointercancel', e => release(e, false));
stage.addEventListener('wheel', e => {
  if (going || still() || state.at >= 0) return; e.preventDefault(); cancelAnimationFrame(glide); hideTag(); hush(); if (e.ctrlKey) { zoomTo(cam.s * Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) / 100), ...toWorld(e.clientX, e.clientY), e.clientX, e.clientY); lift(); return; } // a trackpad pinch arrives as ctrl and wheel
  place({ s: cam.s, x: cam.x + e.deltaX / cam.s, y: cam.y + e.deltaY / cam.s }); lift();
}, { passive: false });
window.visualViewport?.addEventListener('resize', () => body.classList.toggle('zoomed', pageZoom())); // if the browser itself is zoomed in, let it zoom back out
for (const n of ['gesturestart', 'gesturechange']) document.addEventListener(n, e => { if (!pageZoom()) e.preventDefault(); }, { passive: false }); // Safari's own page zoom
addEventListener('wheel', e => { if (e.ctrlKey && !pageZoom()) e.preventDefault(); }, { passive: false }); // the same on a computer: ctrl and scroll or a trackpad pinch never zooms the page. Ctrl with plus or minus still does

stage.addEventListener('click', e => { if (dragged || still() || e.target.closest('#world button')) return; if (page || state.at >= 0) nav(''); else hush(); });
stage.addEventListener('dblclick', e => { if (still() || state.at >= 0 || e.target.closest('#world button')) return; const o = overview(); if (cam.s > o.s * 1.2) place({ ...o, x: cam.x, y: cam.y }, true); else { const [x, y] = toWorld(e.clientX, e.clientY); place({ s: o.s * 2, x, y }, true); } lift(); });
const welcome = () => { wear(true); place(overview(), true); lift(); marks(); if (state.at < 0 && !state.os) { $('hello').showModal(); sitUp(); } };
// Chopper sits in the batcave button and wags his tail for as long as the card is open
function sitUp(n = 0) { if (!$('hello').open) return; const g = $('h-cave').firstElementChild.getContext('2d'); g.clearRect(0, 0, 66, 64); g.drawImage(suited(n % 4), -31, -3); if (!calm) setTimeout(sitUp, 170, n + 1); }
// his night costume, only for that button: a pointed-ear mask, a grey vest with a bat on it and a dark cape, coloured straight onto the sitting pose
const SUITS = []; function suited(f) {
  if (SUITS[f]) return SUITS[f]; const W = 104, H = 88, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(dogLive.frame(`sit:${f}:happy`), 0, 0);
  const a = g.getImageData(0, 0, W, H).data, full = (x, y) => x >= 0 && y >= 0 && x < W && y < H && a[(y * W + x) * 4 + 3] > 0, px = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, oval = (x, y, X, Y, rx, ry) => ((x - X) / rx) ** 2 + ((y - Y) / ry) ** 2;
  const ear = (x, y, m) => { const u = m * (x - 52), t = (y - 4) / 21; return t >= 0 && t <= 1 && u >= 13.4 - t * 7.5 && u <= 14.4 + t * 2.6; }, face = (x, y) => oval(x, y, 52, 45.2, 9.8, 8.8) < 1 || oval(x, y, 52, 38, 5.2, 5) < 1;
  const hood = (x, y) => (ear(x, y, -1) || ear(x, y, 1) || oval(x, y, 52, 33.5, 17.6, 16) < 1 || y > 33 && y < 55 && Math.abs(x - 52) < 17.4 - Math.max(0, y - 42) * .55) && !face(x, y), vest = (x, y) => y > 47 && full(x, y) && oval(x, y, 52, 61, 20, 19) < 1 && !face(x, y) && !hood(x, y), cape = (x, y) => y > 47 && Math.abs(x - 52) < 15 + (y - 47) * .62;
  const G = ['#262937', '#363a4b', '#4a5064', '#626a80', '#7c859b'], V = ['#4b5160', '#697080', '#8a91a0', '#a3aab6'], C = ['#171923', '#212432', '#2d3143'], tone = (T, l) => T[Math.max(0, Math.min(T.length - 1, l * T.length | 0))];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x - 52) / 18, k = hood(x, y) ? 1 : vest(x, y) ? 2 : cape(x, y) && (!full(x, y) || x < 60 || Math.abs(x - 52) < 19) ? 3 : 0; if (!k) { if (full(x, y) && !face(x, y) && (y < 34 || x < 40)) g.clearRect(x, y, 1, 1); continue; }
    if (k === 1) { const rim = [[1, 0], [-1, 0], [0, -1], [0, 1]].some(([p, q]) => !hood(x + p, y + q)); px(x, y, 1, 1, rim ? '#171923' : tone(G, .74 - (y - 24) / 46 - Math.abs(u + .25) * .42)); }
    else if (k === 2) px(x, y, 1, 1, Math.abs(x - 52) > 13.5 ? tone(C, .8 - Math.abs(u) * .5) : tone(V, .92 - (y - 50) / 34 - Math.abs(u + .2) * .5));
    else px(x, y, 1, 1, tone(C, .55 - Math.abs(u) * .3 + (x % 5 ? 0 : .3)));
  }
  // brow, eyes and the bat
  for (const m of [-1, 1]) { const X = (u, w) => m > 0 ? 52 + u : 52 - u - w + 1; for (const [u, y, w] of [[2, 31, 3], [4, 30, 3], [7, 29, 3], [10, 28, 3]]) px(X(u, w), y, w, 2, '#171923'); for (const [u, y, w] of [[5, 32, 2], [6, 31, 6], [6, 32, 6], [7, 33, 4]]) px(X(u, w), y, w, 1, '#fffefa'); px(X(4, 2), 33, 2, 1, '#171923'); px(X(6, 1), 34, 5, 1, '#262937'); }
  ['#.......#.......#'.replace(/\./g, ' '), '##     ###     ##', '####  #####  ####', '#################', ' ############### ', '  ## ####### ##  ', '      #####      ', '        #        '].forEach((r, y) => [...r].forEach((q, x) => q === '#' && px(44 + x, 57 + y, 1, 1, '#171923')));
  return SUITS[f] = c;
}
const enter = () => { state.lamp = true; body.classList.remove('intro'); wear(true); build(); };
$('start').onclick = () => { wear(true); if (calm) { enter(); Radio.play(0); welcome(); } else { Radio.wake(); play.opening(welcome); } };
$('straight').onclick = e => { e.preventDefault(); body.classList.remove('intro'); state.lamp = false; place(overview()); play.lamp(); nav('work'); };
$('h-work').onclick = () => { $('hello').close(); nav('me'); }; $('h-room').onclick = () => { $('hello').close(); home(''); }; $('h-cave').onclick = () => { $('hello').close(); enterCave(); }; $('hello').oncancel = () => setTimeout(hint, 50); $('hello').onclick = e => { if (e.target === $('hello')) $('h-room').onclick(); }; // Escape and a tap beside the card both lead to the room
addEventListener('keydown', e => {
  if (going || document.querySelector('dialog[open]') || still() && !state.os) return;
  if (state.os) { if (e.key === 'Escape') $('win').hidden ? nav('') : closeWin(); return; }
  if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey) return strip(!bare); if (e.key === 'Escape') { if (here) nav(''); else if (!bare) strip(true); else hush(); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const d = e.key === 'ArrowRight' ? 1 : -1; if (!page) step(d); else if (turner && !$('big').open) turner(d); else if (TOUR.includes(page) && TOUR[TOUR.indexOf(page) + d]) leg(d); }
});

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
for (const [n, , draw] of APPS) { const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'); b.type = 'button'; c.width = c.height = 16; draw(kit(c.getContext('2d'))); b.append(c, n); b.onclick = () => ({ Career: () => nav('work'), Projects: () => nav('projects'), About: () => nav('me') }[n] || (() => openWin(n)))(); li.append(b); $('icons').append(li); }
function openWin(n) { stopGame(); const a = APPS.find(x => x[0] === n); $('w-body').scrollTop = 0; $('w-name').textContent = n; $('w-body').innerHTML = a[1](); $('win').hidden = false; $('w-name').focus({ preventScroll: true }); if (n === 'Dweeb Dash') startGame(); }
function closeWin() { stopGame(); $('win').hidden = true; $('icons').querySelector('button').focus(); }
function paper() { const [w, h] = size(), s = Math.max(2, Math.round(h / 240)), c = $('paper'); c.width = Math.ceil(w / s); c.height = Math.ceil(h / s); drawView(kit(c.getContext('2d')), c.width, c.height, false, 0); }
function clockText() { $('os-time').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function openPC() { // up to the screen first, then into it
  hush(); $('card').hidden = true; if (state.os) return; state.at = index('pc'); body.classList.add('focus'); const r = STOPS[state.at].r; place({ s: Math.max(vw / 150, vh / 90), x: r[0] + r[2] / 2, y: r[1] + r[3] / 2 - 2, under: 0 }, true);
  setTimeout(() => { if (here !== 'pc' || state.os) return; state.os = true; $('os').hidden = false; paper(); clockText(); $('icons').querySelector('button').focus({ preventScroll: true }); if (!calm) $('os').animate([{ opacity: 0 }, { opacity: 1 }], 160); }, calm ? 0 : 560);
}
function shutPC() { stopGame(); state.os = false; $('win').hidden = true; $('os').hidden = true; }
$('w-close').onclick = closeWin; $('off').onclick = () => nav('');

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
if (hovers) { // a pixel hand and arrow of our own
  const draw = (rows, x, y, back) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 32; rows.forEach((r, j) => [...r].forEach((v, i) => { if (v !== '.') { g.fillStyle = v === '#' ? '#0b0e15' : '#f4ead2'; g.fillRect(i * 2, j * 2, 2, 2); } })); return `url(${c.toDataURL()}) ${x} ${y}, ${back}`; };
  const R = document.documentElement.style, hand = ['....##......', '...#oo#.....', '...#oo#.....', '...#oo#.....', '...#oo###...', '...#oo#oo##.', '.###oo#oo#o#', '#oo#oooooooo', '#ooooooooooo', '.#oooooooooo', '..#oooooooo#', '...#oooooo#.', '...########.'], arrow = ['#...........', '##..........', '#o#.........', '#oo#........', '#ooo#.......', '#oooo#......', '#ooooo#.....', '#oooooo#....', '#ooooooo#...', '#oooo####...', '#o##oo#.....', '##..#oo#....', '.....###....'];
  R.setProperty('--point', draw(hand.map(r => r.length < 13 ? r + (r.endsWith('o') ? '#' : '.') : r), 8, 1, 'pointer')); R.setProperty('--hand', draw(arrow, 1, 1, 'grab')); body.classList.add('mouse');
}

/* ---------- run ---------- */
const dogButton = document.querySelector('[data-id="dog"]');
play = Play({ state, cam, world, body, loose, layer, sheet, base, calm, redrawId, replay, say, place, overview, toWorld, build, climb, tell, hush, found, touch, stops: STOPS, pets: PETS, rig: rigLight, open: nav, size, buzz, snitch: () => hop(true), spot: () => spot,
  get K() { return K; }, tick: () => tick, room: () => room, things: () => pieces, dog: () => dogLive.c, frames: () => PICS[0].c, dragged: v => v === undefined ? dragged : dragged = v, repaint: paintRoom,
  still(g) { const at = (c, x, y, w, h) => c?.width && g.drawImage(c, x - WORLD.x, y - WORLD.y, w, h); g.drawImage(room, 0, 0); for (const [n, d] of Object.entries(LOOSE)) at(loose[n], d.x, d.y, d.w, d.h); for (const a of LIVE) at(a.c, ...a.r); for (const p of PICS) at(p.c, ...p.r); } });
let then = 0, trot = 0; const dogLive = LIVE.find(a => a.id === 'dog'), frames = (n, N, end = '') => Array.from({ length: N }, (_, i) => `${n}:${i}${end}`), warm = [...frames('walk', CHOPPER.STEPS), ...frames('trot', CHOPPER.TROT, ':'), ...frames('run', CHOPPER.RUN, ':'), ...frames('trot', CHOPPER.TROT, ':full')];
const dogMoves = () => Object.assign(dogButton.style, (([x, y, w, h]) => ({ left: x - WORLD.x + 'px', top: y - WORLD.y + 'px', width: w + 'px', height: h + 'px' }))(dogBox()));
function loop(t) { // twelve frames a second is plenty for pixels, and kind to old machines
  requestAnimationFrame(loop); if (CHOPPER.quick && !state.os) { const ms = CHOPPER.beat, n = Math.min(4, (t - trot + 4) / ms | 0); if (n > 0) { trot = n > 3 ? t : trot + n * ms; for (let i = 0; i < n; i++) CHOPPER.glide(); redraw(dogLive); } } else trot = t;
  if (t - then < 82 || state.os) return; then = t; tick++; if ($('big').open || page && tall() && $('p-scroll').scrollTop > $('p-gap').offsetHeight) return; play.step(); if (state.at < 0 && !still() && tick % 48 === 0 && $('note').hidden && !$('hello').open) { const [x0, y0] = toWorld(20, 80), [x1, y1] = toWorld(vw - 20, vh - 90), L = ITEMS.filter(s => !seen.has(s.id) && s.r[0] + s.r[2] / 2 > x0 && s.r[0] + s.r[2] / 2 < x1 && s.r[1] + s.r[3] / 2 > y0 && s.r[1] + s.r[3] / 2 < y1); if (L.length) play.glint(L[Math.random() * L.length | 0].r); } // something you have not touched yet catches the light
  const hw = vw / 2 / cam.s, hh = vh / 2 / cam.s;
  const watched = state.at >= 0 && STOPS[state.at].id === 'dog'; CHOPPER.step(tick, watched); if (!watched) dogStop.r = dogRest; if (CHOPPER.quick || tick % 8 === 0) dogMoves(); if (tick > 30 && tick % 8 === 1 && CHOPPER.mood === 'sleep' && !world.classList.contains('move')) { const n = warm.find(n => !dogLive.lit?.[n]); if (n) dogLive.frame(n); } // draw the stride ahead of time, one frame at a go
  for (const a of LIVE) if (tick % a.every === 0 && Math.abs(a.r[0] + a.r[2] / 2 - cam.x) < hw + a.r[2] && Math.abs(a.r[1] + a.r[3] / 2 - cam.y) < hh + a.r[3]) redraw(a);
  if (!body.classList.contains('intro')) { drawWing(); if (tick % 20 === 0) hop(false); }
}
let rs, resized = small(); addEventListener('visibilitychange', () => Radio.hush(document.hidden)); addEventListener('resize', () => { if (pageZoom()) return; measure(); if (!body.classList.contains('intro') && small() !== resized) { resized = small(); wear(!asked && !page); } fit(); clearTimeout(rs); rs = setTimeout(() => { measure(); const o = K; const n = Math.max(2, Math.min(weak ? 2 : 3, Math.ceil(overview().s * (devicePixelRatio || 1)))); if (n !== o) build(); if (state.os) paper(); }, 200); });
function fit() { if (body.classList.contains('intro')) introCam(); else if (state.os) return; else if (page) { const a = aim; aim = ''; if (page === 'items') place(overview()); else look3(a || PAGES[page][0]); } else if (state.at >= 0) place(frame(STOPS[state.at].r)); else place($('hello').open ? overview() : wideRoom()); lift(); }
const font = document.fonts.load('11px "Departure Mono"').catch(() => {});
Promise.race([font, new Promise(r => setTimeout(r, 2500))]).then(() => { const h = decodeURIComponent(location.hash.slice(1)); if (known(h)) { enter(); place(overview()); here = h; route(); } else if (h === 'cave' || h === 'floor') { enter(); arrive(); } else { build(); fit(); } hop(false); if (!known(h)) here = ''; if (!calm) requestAnimationFrame(loop); else setInterval(() => redrawId('clock'), 1000); });
}
