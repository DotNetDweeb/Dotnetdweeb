// The scoreboard as an old map on the oak table: five places on the road to the castle, one for each of the best five at whatever the table is set to.
import * as T from '../vendor/three.module.min.js';
import { MAP } from './room.js';
import { scores } from './scores.js';
const W = 1536, H = 901, INK = '#3b2415', RED = '#8c1f1c', GOLD = '#b8842c', NUM = ['I', 'II', 'III', 'IV', 'V'], LEVEL = { easy: 'Easy', medium: 'Normal', hard: 'Hard' };
const REALM = { snooker: 'The Kingdom of Snooker', pool: 'The Realm of Eight Ball', nine: 'The Realm of Nine Ball', ten: 'The Realm of Ten Ball', black: 'The Realm of Blackball', straight: 'The Realm of Straight Pool', tennis: 'The Vale of Table Tennis' };
const PLACE = [[672, 292], [1262, 318], [1262, 640], [768, 690], [262, 640]]; // I to V: where each one stands
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

function paper() { // everything that never changes: old paper, the coast, hills, woods and the road
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rnd(77), dash = (...d) => g.setLineDash(d);
  const q = g.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, W * .62); q.addColorStop(0, '#e6cf9c'); q.addColorStop(.6, '#d8bb80'); q.addColorStop(.88, '#a87c45'); q.addColorStop(1, '#5a3618'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 420; i++) { const x = r() * W, y = r() * H, s = 8 + r() * 80, k = g.createRadialGradient(x, y, 0, x, y, s); k.addColorStop(0, i % 3 ? 'rgba(110,70,30,.055)' : 'rgba(255,240,200,.07)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(x - s, y - s, s * 2, s * 2); }
  for (const x of [W / 3, W * 2 / 3]) { const k = g.createLinearGradient(x - 14, 0, x + 14, 0); k.addColorStop(0, 'rgba(70,40,15,0)'); k.addColorStop(.45, 'rgba(70,40,15,.2)'); k.addColorStop(.55, 'rgba(255,240,205,.22)'); k.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = k; g.fillRect(x - 14, 0, 28, H); }
  g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = g.lineJoin = 'round';
  // frame of the map
  g.lineWidth = 5; g.strokeRect(34, 34, W - 68, H - 68); g.lineWidth = 2; g.strokeRect(46, 46, W - 92, H - 92); for (const [x, y] of [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]]) { g.fillStyle = RED; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x + 20, y); g.lineTo(x, y + 20); g.lineTo(x - 20, y); g.fill(); g.stroke(); }
  // the coast, with water lines outside it
  const P = []; for (let i = 0; i < 150; i++) { const a = i / 150 * 6.2832, k = 1 + .045 * Math.sin(a * 5 + 1) + .035 * Math.sin(a * 9 + 2) + (r() - .5) * .03, co = Math.cos(a), si = Math.sin(a), e = v => Math.sign(v) * Math.abs(v) ** .62; P.push([W / 2 + e(co) * 655 * k, H / 2 + 24 + e(si) * 350 * k]); }
  const shore = (f, w, al) => { g.globalAlpha = al; g.lineWidth = w; g.beginPath(); P.forEach(([x, y], i) => { const X = W / 2 + (x - W / 2) * f, Y = H / 2 + 24 + (y - H / 2 - 24) * f; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); }; g.save(); g.beginPath(); g.rect(48, 48, W - 96, H - 96); g.clip();
  shore(1.0, 1, 1); g.save(); g.fillStyle = 'rgba(60,96,92,.2)'; g.beginPath(); g.rect(0, 0, W, H); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill('evenodd'); g.restore(); shore(1, 5, .9); g.stroke(); shore(1.022, 2, .5); g.stroke(); shore(1.045, 2, .3); g.stroke(); g.restore(); g.globalAlpha = 1;
  const hill = (x, y, s) => { g.lineWidth = 3; g.fillStyle = '#d3b67c'; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * .12, y - s * 1.25); g.lineTo(x + s * .12, y - s * 1.1); g.lineTo(x + s, y); g.fill(); g.stroke(); g.lineWidth = 2; for (let i = 0; i < 5; i++) { const k = i / 5; g.beginPath(); g.moveTo(x + s * (.1 + k * .72), y - s * (1.05 - k * .95)); g.lineTo(x + s * (.0 + k * .5), y - s * (.72 - k * .74)); g.stroke(); } };
  for (const [x, y, s] of [[930, 214, 46], [1000, 246, 60], [1068, 214, 44], [340, 330, 40], [392, 372, 54], [452, 344, 38], [1010, 560, 34], [1052, 590, 44]]) hill(x, y, s);
  const tree = (x, y, s) => { g.lineWidth = 2.5; g.fillStyle = '#7d8a4e'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * .5); g.stroke(); g.beginPath(); g.moveTo(x - s * .45, y - s * .4); g.lineTo(x, y - s * 1.6); g.lineTo(x + s * .45, y - s * .4); g.closePath(); g.fill(); g.stroke(); }; for (let i = 0; i < 17; i++) tree(470 + (i % 6) * 30 + (i / 6 | 0) * 13, 520 + (i / 6 | 0) * 26 + r() * 8, 22 + r() * 8);
  // the road, from the fifth place to the castle
  g.strokeStyle = RED; g.lineWidth = 8; dash(22, 17); road(g); g.stroke(); dash(); g.strokeStyle = INK;
  // compass
  g.save(); g.translate(196, 236); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); const l = i % 2 ? 78 : 46; g.fillStyle = i % 2 ? RED : INK; g.beginPath(); g.moveTo(0, -l); g.lineTo(11, -12); g.lineTo(0, 0); g.fill(); g.fillStyle = '#e8d3a2'; g.beginPath(); g.moveTo(0, -l); g.lineTo(-11, -12); g.lineTo(0, 0); g.fill(); g.lineWidth = 2; g.stroke(); } g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 54, 0, 7); g.stroke(); g.restore();
  // a serpent in the bay
  g.lineWidth = 5; for (const [x, k] of [[948, 1], [1002, .8], [1046, .55]]) { g.fillStyle = '#6f8a74'; g.beginPath(); g.arc(x, 838, 24 * k, Math.PI, 0); g.lineTo(x + 12 * k, 838); g.arc(x, 838, 11 * k, 0, Math.PI, true); g.closePath(); g.fill(); g.lineWidth = 3; g.stroke(); }
  return c;
}
const road = g => { g.beginPath(); g.moveTo(262, 640); g.bezierCurveTo(420, 540, 600, 760, 768, 690); g.bezierCurveTo(930, 620, 1090, 740, 1262, 640); g.bezierCurveTo(1400, 540, 1130, 470, 1262, 318); g.bezierCurveTo(1120, 180, 900, 420, 672, 292); };

// the places themselves, drawn standing on (0, 0)
const wall = (g, x, y, w, h, c = '#cdb27e') => { g.fillStyle = c; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); }, roof = (g, x, y, w, h, c = RED) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y - h); g.lineTo(x + w, y); g.closePath(); g.fill(); g.stroke(); }, teeth = (g, x, y, w, n) => { for (let i = 0; i < n; i++) wall(g, x + i * w / n + w / n * .15, y - 11, w / n * .6, 11); }, door = (g, x, y, s) => { g.fillStyle = INK; g.beginPath(); g.arc(x, y - s, s * .6, Math.PI, 0); g.lineTo(x + s * .6, y); g.lineTo(x - s * .6, y); g.fill(); };
const DRAW = [
  g => { wall(g, -84, -58, 168, 58); teeth(g, -84, -58, 168, 9); for (const x of [-104, 72]) { wall(g, x, -92, 32, 92); roof(g, x - 5, -92, 42, 42); } wall(g, -30, -120, 60, 120); teeth(g, -30, -120, 60, 4); wall(g, -15, -152, 30, 32); roof(g, -21, -152, 42, 46); door(g, 0, 0, 22); g.fillStyle = GOLD; g.beginPath(); g.moveTo(0, -226); g.lineTo(34, -214); g.lineTo(0, -202); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -198); g.lineTo(0, -228); g.stroke(); },
  g => { wall(g, -52, -50, 104, 50); teeth(g, -52, -50, 104, 6); for (const x of [-66, 40]) { wall(g, x, -78, 26, 78); teeth(g, x, -78, 26, 3); } door(g, 0, 0, 18); },
  g => { wall(g, -22, -86, 44, 86); teeth(g, -26, -86, 52, 4); door(g, 0, 0, 14); g.fillStyle = INK; g.fillRect(-4, -62, 8, 16); },
  g => { wall(g, -46, -34, 58, 34); roof(g, -54, -34, 74, 34); wall(g, 18, -62, 26, 62); roof(g, 12, -62, 38, 40); door(g, -18, 0, 12); },
  g => { for (const [x, s] of [[-48, 1], [8, 1.15]]) { wall(g, x, -24 * s, 40 * s, 24 * s); roof(g, x - 7, -24 * s, 40 * s + 14, 28 * s, '#a8702f'); } door(g, 32, 0, 9); },
];
const crown = (g, x, y, s) => { g.fillStyle = '#e0a93a'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * 1.1, y - s * .9); g.lineTo(x - s * .5, y - s * .42); g.lineTo(x, y - s * 1.2); g.lineTo(x + s * .5, y - s * .42); g.lineTo(x + s * 1.1, y - s * .9); g.lineTo(x + s, y); g.closePath(); g.fill(); g.stroke(); };

const glass = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(72, 78, 4, 64, 64, 64); q.addColorStop(0, '#8fe9f7'); q.addColorStop(.35, '#2b93ad'); q.addColorStop(.75, '#12384f'); q.addColorStop(1, '#5fb6cc'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(44, 36, 13, 8, -.6, 0, 7); g.fill(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

export function buildRanks(scene, glowTex, calm) {
  const base = paper(), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
  const at = new T.Group(); at.position.set(MAP.x, MAP.y, MAP.z); at.rotation.y = Math.PI / 2; scene.add(at); const tilt = new T.Group(); tilt.rotation.x = MAP.tilt; at.add(tilt);
  const flat = (m, y) => { const o = new T.Mesh(new T.PlaneGeometry(MAP.w, MAP.d).rotateX(-Math.PI / 2), m); o.position.y = y; tilt.add(o); return o; }; flat(new T.MeshBasicMaterial({ map: tx, color: new T.Color(.66, .54, .43) }), .002);
  // the magic: the road and a ring of runes shine through the paper
  const l = document.createElement('canvas'); l.width = W / 2; l.height = Math.round(H / 2); const lg = l.getContext('2d'), ltx = new T.CanvasTexture(l), light = new T.MeshBasicMaterial({ map: ltx, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }); flat(light, .005);
  { lg.scale(.5, .5); lg.fillStyle = '#000'; lg.fillRect(0, 0, W, H); lg.lineCap = 'round'; for (const [w, k] of [[26, '#06161b'], [14, '#0c3440'], [5, '#4fc6dc']]) { lg.strokeStyle = k; lg.lineWidth = w; road(lg); lg.stroke(); }
    const r = rnd(19), rune = (x, y, s) => { lg.save(); lg.translate(x, y); for (const [w, k] of [[11, '#0a2c36'], [3.5, '#6fe0f2']]) { lg.strokeStyle = k; lg.lineWidth = w; const q = rnd(Math.floor(x * 7 + y) + 3); lg.beginPath(); lg.moveTo(0, -s); lg.lineTo(0, s); for (let i = 0; i < 2; i++) { const a = -s + q() * s * 1.2, d = q() < .5 ? -1 : 1; lg.moveTo(0, a); lg.lineTo(d * s * .7, a + (q() - .3) * s); if (q() < .4) lg.lineTo(0, a + s * .8); } lg.stroke(); } lg.restore(); };
    for (let i = 0; i < 21; i++) { rune(96 + i * 67.2, 68, 11); rune(96 + i * 67.2, H - 68, 11); } for (let i = 0; i < 11; i++) { rune(70, 120 + i * 66, 11); rune(W - 70, 120 + i * 66, 11); }
    PLACE.forEach(([x, y], i) => { const w = i ? 380 : 470; lg.fillStyle = '#000'; lg.fillRect(x - w / 2 - 38, y + 10, w + 76, i ? 118 : 134); });
    PLACE.forEach(([x, y], i) => { const q = lg.createRadialGradient(x, y - 40, 0, x, y - 40, i ? 110 : 190); q.addColorStop(0, i ? 'rgba(40,130,150,.5)' : 'rgba(255,170,60,.62)'); q.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = q; lg.fillRect(x - 200, y - 240, 400, 252); }); }
  // a seeing stone in its iron claw, a pool of light, and sparks that rise off the map
  const ball = new T.Mesh(new T.SphereGeometry(.068, 28, 20), new T.MeshMatcapMaterial({ matcap: glass(), toneMapped: false })); ball.position.set(1.0, .885 - MAP.y, .12); at.add(ball); const halo = (p, s, k) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: k, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); m.position.set(...p); m.scale.set(s, s, 1); at.add(m); return m; }; const orb = halo([1.0, .885 - MAP.y, .12], .34, 0x2f93ae), core = halo([1.0, .885 - MAP.y, .12], .1, 0x9feaff);
  const N = 22, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), r = rnd(5), M = Array.from({ length: N }, () => ({ x: (r() - .5) * MAP.w * .9, z: (r() - .5) * MAP.d * .8, t: r(), s: .1 + r() * .12, w: r() * 6 })), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); const dots = new T.Points(geo, new T.PointsMaterial({ map: glowTex, size: .034, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); dots.frustumCulled = false; at.add(dots);

  const ribbon = (x, y, i, s, w) => { const h = i ? 92 : 108, L = x - w / 2, gold = s?.king; g.lineWidth = 3; g.strokeStyle = INK;
    for (const d of [-1, 1]) { g.fillStyle = gold ? '#8a5f1a' : s ? '#6e5a34' : '#a18a5c'; g.beginPath(); const e = x + d * w / 2; g.moveTo(e - d * 8, y + 16); g.lineTo(e + d * 34, y + 16); g.lineTo(e + d * 18, y + 16 + h / 2); g.lineTo(e + d * 34, y + 16 + h); g.lineTo(e - d * 8, y + 16 + h); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = gold ? '#f0c860' : s ? '#f4e6bf' : '#d9c18d'; g.fillRect(L, y, w, h); g.strokeRect(L, y, w, h); g.lineWidth = 1.5; g.strokeRect(L + 6, y + 6, w - 12, h - 12);
    g.fillStyle = RED; g.beginPath(); g.arc(L + 4, y + h / 2, i ? 31 : 37, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = '#ffe9b8'; g.textAlign = 'center'; g.font = `${i === 2 ? 32 : i ? 40 : 50}px Jacquard, serif`; g.fillText(NUM[i], L + 4, y + h / 2 + (i ? 13 : 16));
    const cx = x + 16; g.fillStyle = s ? '#24140a' : '#6e5532'; let f = i ? 54 : 66; do g.font = `${f}px Jacquard, serif`; while (g.measureText(s ? s.name : 'Unclaimed').width > w - 74 && (f -= 3) > 26); g.fillText(s ? s.name : 'Unclaimed', cx, y + (i ? 45 : 54)); g.fillStyle = s ? RED : '#7d6338'; g.font = `${i ? 34 : 40}px Jacquard, serif`; g.fillText(s ? `${s.points} points, ${LEVEL[s.level]}` : 'Win here to take it', cx, y + (i ? 79 : 94));
    if (gold) crown(g, x + 16, y - 2, i ? 22 : 28); };
  let seen = '', dirty = true, busy = 0;
  const draw = game => { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    PLACE.forEach(([x, y], i) => { g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = 3; const k = i ? 1.12 : 1.02; g.scale(k, k); DRAW[i](g); g.restore(); }); const L = scores.top[game]; PLACE.forEach(([x, y], i) => ribbon(x, y + 14, i, L[i], i ? 380 : 470));
    g.font = '74px Jacquard, serif'; const w = g.measureText(REALM[game]).width; g.fillStyle = '#e9d5a4'; g.globalAlpha = .0; g.globalAlpha = 1; g.lineWidth = 14; g.strokeStyle = 'rgba(230,208,158,.85)'; const tx_ = 1068, ty = 128; g.strokeText(REALM[game], tx_, ty, 800); g.fillStyle = RED; g.fillText(REALM[game], tx_, ty, 800); tx.needsUpdate = true; };
  document.fonts.load('40px Jacquard').then(() => { dirty = true; }).catch(() => {}); const old = scores.changed.bind(scores); scores.changed = () => { old(); dirty = true; };
  return { step(dt, time, game, far) { if (dirty || seen !== game) { dirty = false; seen = game; draw(game); }
    if (far > 7) { dots.visible = false; return; } const t = calm ? 0 : time, a = .5 + .5 * Math.sin(t * 1.5); light.color.setScalar(.2 + .28 * a); orb.material.opacity = .55 + .25 * Math.sin(t * 2.1); core.material.opacity = .8; if (dots.visible = !calm) { M.forEach((m, i) => { m.t += dt * m.s; if (m.t > 1) m.t -= 1; const k = Math.sin(m.t * Math.PI) * .8; pos[i * 3] = m.x + Math.sin(time * .7 + m.w) * .04; pos[i * 3 + 1] = -m.z * Math.sin(MAP.tilt) + .02 + m.t * .42; pos[i * 3 + 2] = m.z * Math.cos(MAP.tilt) + Math.cos(time * .6 + m.w) * .03; const w = i % 4 ? [.35, .85, 1] : [1, .7, .3]; for (let j = 0; j < 3; j++) col[i * 3 + j] = w[j] * k; }); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; } } };
}
