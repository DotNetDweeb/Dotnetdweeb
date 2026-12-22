// Real objects: shaded by curve and material instead of flat colour.
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const tone = (c, f) => { const v = hex(c), t = f > 1 ? f - 1 : 0; return `rgb(${v.map(n => Math.round(Math.min(255, t ? n + (255 - n) * t : n * f))).join()})`; };
const step = (v, n = 6) => Math.round(v * n) / n;
// A curved solid. paint(u, v, nx, ny) gives the colour of each point, light comes from the lower left.
function orb(k, cx, cy, rx, ry, paint, opt = {}) {
  for (let y = -ry - 1; y <= ry + 1; y++) for (let x = -rx - 1; x <= rx + 1; x++) {
    const u = x / rx, v = y / ry, d = u * u + v * v; if (d > (1 + 1 / rx) ** 2) continue;
    if (d > 1) { k.px(cx + x, cy + y, 1, 1, P.k); continue; }
    const z = Math.sqrt(1 - d), l = opt.flat ? 1 : .5 + z * .5 - u * .22 - v * .12, c = paint(u, v, z); if (!c) continue;
    k.px(cx + x, cy + y, 1, 1, tone(c, step(Math.min(1.45, l + (opt.gloss && Math.hypot(u + .35, v + .4) < .2 ? .5 : 0)))));
  }
}
// Draw something on its own sheet, so patterns can be cut to its shape.
function cut(k, x, y, w, h, shape, inside) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = kit(c.getContext('2d')); shape(g); g.ctx.globalCompositeOperation = 'source-atop'; inside(g); k.ctx.drawImage(c, x, y);
}
const grow = (pts, c, g) => { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.poly(pts.map(p => [p[0] + a, p[1] + b]), c); };

// Rounded limbs for the action figures: [x0, y0, x1, y1, r0, r1, colour], back to front, outlined together.
function figure(k, x, y, w, h, limbs, extra) {
  const id = new Int8Array(w * h).fill(-1), sh = new Float32Array(w * h);
  limbs.forEach(([x0, y0, x1, y1, r0, r1], n) => { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = Math.max(0, Math.min(1, ((i + .5 - x0) * dx + (j + .5 - y0) * dy) / L)), r = r0 + (r1 - r0) * t, u = (i + .5 - x0 - dx * t) / r, v = (j + .5 - y0 - dy * t) / r, d = u * u + v * v; if (d <= 1) { id[j * w + i] = n; sh[j * w + i] = .62 + Math.sqrt(1 - d) * .46 - u * .22 - v * .16; } } });
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = j * w + i, at = (a, b) => i + a < 0 || i + a >= w || j + b < 0 || j + b >= h ? -1 : id[q + a + b * w], N = [at(1, 0), at(-1, 0), at(0, 1), at(0, -1)]; if (id[q] < 0) { if (N.some(m => m >= 0)) k.px(x + i, y + j, 1, 1, P.k); continue; } const c = limbs[id[q]][6], seam = N.some(m => m > id[q] && limbs[m][6] === c); k.px(x + i, y + j, 1, 1, tone(c, step(Math.min(1.4, sh[q]) * (seam ? .68 : 1), 7))); }
  extra?.({ px: (a, b, c, d, e) => k.px(x + a, y + b, c, d, e), line: (a, b, c, d, e, f) => k.line(x + a, y + b, x + c, y + d, e, f), poly: (p, c) => k.poly(p.map(([a, b]) => [x + a, y + b]), c) });
}
const stand = (k, x, y, w) => { k.box(x, y, w, 4, '#23252f', '#5b6072', '#0f1016'); k.px(x + w / 2 - 4, y + 1, 8, 2, P.gold); };

const REAL = {

  // the favourites: manga volumes in order, then comics, then novels
  shelf(k, S) {
    const { box, px, ctx, tiny } = k, up = (t, x, y, c) => { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); tiny(t, 0, 0, c); ctx.restore(); };
    let x = 174; const M = [['#f4c430', '#c8342f', '#fff'], ['#f07c22', '#1d1d24', '#fff'], ['#f4f1e8', '#1d1d24', '#1d1d24'], ['#ea6b2d', '#f7f1e2', '#1d1d24']];
    S.manga.forEach((t, i) => { for (const v of [1, 2]) { const h = 49, y = -18 - h, [a, b, c] = M[i % 4]; box(x, y, 8, h, a); px(x + 1, y + 1, 6, 1, '#fffbe9'); px(x + 1, y + 2, 6, 8, b); tiny(v, x + 2, y + 4, b === '#f7f1e2' ? '#1d1d24' : '#fff'); up(t, x + 1, -20, i === 0 ? '#7a1418' : i === 3 ? '#1d1d24' : c); x += 7; } });
    x += 1; const C = ['#1d2230', '#27509a', '#b8272b', '#d8a21e'];
    S.comics.forEach((t, i) => { const h = 53 - i % 2 * 2, y = -18 - h; box(x, y, 8, h, C[i % 4], 'rgba(255,255,255,.35)'); px(x + 1, y + 2, 6, 4, '#e9e2cf'); px(x + 2, y + 3, 4, 2, C[(i + 2) % 4]); up(t, x + 2, -21, i === 3 ? '#5a1a1a' : '#fff'); px(x + 1, y + 7, 1, h - 9, 'rgba(255,255,255,.22)'); x += 7; });
    x += 1; const B = ['#5a2330', '#33472f'];
    S.books.forEach((t, i) => { const h = 44 + i * 3, y = -18 - h; box(x, y, 9, h, B[i % 2], 'rgba(255,255,255,.2)', 'rgba(0,0,0,.35)'); for (const r of [4, 9, h - 5, h - 9]) px(x + 1, y + r, 7, 1, '#cf9f3c'); up(t, x + 2, -29, '#e9c46a'); x += 8; });
  },

  // manhwa: volumes 1 to 10 standing in order, with one picture running across the spines
  manhwa(k, titles) {
    const { box, px, tiny } = k, X = 18, W = 8, Y = 194, H = 62;
    const sky = ['#1b1f3a', '#2d2c56', '#54386e', '#96456f', '#d9635a', '#f09a4f'];
    for (let i = 0; i < 10; i++) {
      const x = X + i * W; box(x, Y, W + 1, H, '#f3efe4');
      for (let c = 1; c < W; c++) for (let y = 12; y < 47; y++) {
        const wx = i * W + c, r = Math.min(5, (y - 12) / 6 | 0), hill = 38 - Math.abs((wx + 6) % 34 - 17) * .5 - (wx > 30 && wx < 60 ? 5 : 0), sun = Math.hypot(wx - 58, y - 27); let col = sky[r];
        if (sun < 8) col = '#ffe2a0'; else if (sun < 10) col = '#f7b765'; if (y > hill) col = '#14162a'; else if (y > hill - 1.5) col = '#3b2f55';
        px(x + c, Y + y, 1, 1, col);
      }
      // a lone swordsman on the ridge, split over two volumes
      px(x + 1, Y + 1, W - 1, 10, '#fbf8ee'); px(x + 1, Y + 11, W - 1, 1, '#c8342f'); tiny(i + 1, x + (i > 8 ? 1 : 3), Y + 4, '#1d1d24');
      px(x + 1, Y + 47, W - 1, 1, '#c8342f'); px(x + 2, Y + 50, 5, 1, '#5b5a66'); px(x + 2, Y + 52, 5, 1, '#5b5a66'); px(x + 3, Y + 56, 3, 3, '#c8342f'); px(x + W - 1, Y + 1, 1, H - 2, 'rgba(0,0,0,.25)'); px(x + 1, Y + 1, 1, H - 2, 'rgba(255,255,255,.3)');
    }
    const s = '#0d0e1c'; px(X + 29, Y + 20, 3, 3, s); px(X + 28, Y + 23, 5, 7, s); px(X + 26, Y + 24, 2, 9, s); px(X + 28, Y + 30, 2, 5, s); px(X + 31, Y + 30, 2, 5, s); k.line(X + 33, Y + 25, X + 40, Y + 19, '#dfe6ee');
    // the ones being read right now lie on top
    const B = [['#2f6f8a', '#e9e2cf', 0], ['#b8323a', '#ffe08a', 3], ['#e2ddcc', '#3a2c4a', -1], ['#23242f', '#8fd0e0', 1]];
    titles.slice(0, 4).reverse().forEach((t, i, L) => { const [a, b, o] = B[i + 4 - L.length], y = Y - 9 - i * 8, n = t.replace(/^The Greatest /, '').replace(/[^\w ]/g, ''); box(X + 3 + o, y, 74, 9, a, 'rgba(255,255,255,.35)', 'rgba(0,0,0,.35)'); tiny(n, X + 8 + o, y + 2, b); px(X + 5 + o, y + 1, 1, 7, b); });
    
  },

  // the console: a glossy black core between two curved white wings
  ps5(k) {
    const { px, ell } = k, X = 158, T = 168, B = 247, n = B - T;
    ell(X, B + 1, 14, 3, P.k); ell(X, B, 13, 2, '#454a58'); px(X - 9, B - 1, 18, 1, '#6b7283');
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), y = T + i, bow = Math.sin(t * Math.PI) * 1.6, tip = 4.2 * Math.pow(1 - t, 4), foot = 1.6 * Math.pow(t, 9);
      if (i > 7) { px(X - 8, y, 17, 1, '#0b0c12'); const g = Math.round(X - 5 + t * 3); px(g, y, 2, 1, '#343a4c'); px(g + 2, y, 1, 1, '#1d212d'); if (i < 26 && i % 2) px(X - 6, y, 13, 1, '#262a37'); }
      for (const s of [-1, 1]) {
        const disc = s > 0 && t > .52 && t < .95 ? 2.6 * Math.pow(Math.sin((t - .52) / .43 * Math.PI), .4) : 0, out = 11 + bow + tip + foot + disc, inn = 6 + tip * .9 + (t < .12 ? (.12 - t) * 14 : 0) - bow * .3, a = Math.round(inn), b = Math.round(out);
        if (i < 2 && b - a < 2) continue; const lo = i === 0 ? a + 1 : a, hi = i === 0 ? b - 1 : b;
        for (let q = lo; q <= hi; q++) { const f = (q - a) / Math.max(1, b - a); let c = s < 0 ? (f > .7 ? '#dcd9d6' : f > .45 ? '#c3c3c8' : f > .15 ? '#a9acb8' : '#7f8496') : (f > .75 ? '#7d8294' : f > .5 ? '#9a9eac' : f > .2 ? '#b9bbc4' : '#dcdcdc'); if (q === hi || i === 0) c = P.k; px(X + s * q, y, 1, 1, c); }
        if (i > 9 && i < n - 5) px(X + s * (a - 1), y, 1, 1, s < 0 ? '#7ccaff' : '#3f8fdc');
      }
    }
    px(X + 12, T + 50, 1, 19, '#565c6e'); px(X + 1, T + 52, 3, 1, '#7d8496'); px(X + 1, T + 57, 3, 2, '#3a4052'); px(X + 2, T + 62, 1, 1, '#cfd5e2');
  },

  // a long box, bagged and boarded
  comics(k) {
    const { box, px, tiny } = k; [['#c8342f', 0], ['#e9e2cf', 1], ['#2f5aa8', 0], ['#e0a63a', 2], ['#4f8b4a', 1], ['#7c3f6a', 0], ['#e27a2b', 1]].forEach(([c, d], i) => { box(284 + i * 4, 53 + d, 9, 12, c, 'rgba(255,255,255,.6)'); px(285 + i * 4, 55 + d, 7, 2, '#f7efd8'); });
    box(282, 62, 36, 24, '#ddd3bd', '#f6efdd', '#b3a88e'); px(283, 66, 34, 1, '#b3a88e'); px(283, 63, 34, 3, '#e9e0cb'); box(294, 69, 12, 4, '#3a3026', null, null, '#8f846c'); for (let i = 0; i < 5; i++) px(284 + i * 7, 67 + i * 5 % 17, 5, 1, '#cfc4ab'); px(286, 76, 28, 7, '#fbf8ee'); tiny('COMICS', 288, 77, '#8e2328');
  },

  // plaited straw, sun-bleached, red ribbon
  hat(k) {
    const cx = 386; orb(k, cx, 81, 22, 5, (u, v) => ((u * 40 | 0) + (v * 9 | 0)) % 3 ? '#e2b75a' : '#c08f38'); k.ell(cx, 80, 13, 2, '#8a6224');
    cut(k, cx - 14, 58, 29, 23, g => { g.ell(14, 12, 13, 11, P.k); g.px(1, 12, 27, 9, P.k); g.ell(14, 12, 12, 10, '#e2b75a'); g.px(2, 12, 25, 8, '#e2b75a'); }, g => {
      for (let y = 2; y < 20; y++) for (let x = 2; x < 27; x++) { const u = (x - 14) / 12, l = 1.08 - Math.max(0, u) * .4 - (u < -.7 ? .15 : 0) - (y < 4 ? 0 : 0); if (g.ctx) g.px(x, y, 1, 1, tone((x + (y % 2) * 2) % 4 < 2 ? '#e2b75a' : '#cc9b42', step(l))); }
      for (let x = 2; x < 27; x++) { const u = (x - 14) / 12; g.px(x, 14, 1, 5, tone('#b3282b', step(1.12 - Math.max(0, u) * .5))); } g.px(2, 14, 25, 1, '#dd5a4c'); g.px(2, 18, 25, 1, '#741a1e');
    }); for (const [x, y] of [[366, 80], [372, 83], [401, 83], [406, 79], [381, 58]]) k.px(x, y, 2, 1, '#f3d48a');
    k.ell(cx, 58, 1, 0, P.k);
  },
  volley(k) {
    orb(k, 485, 74, 11, 11, (u, v, z) => { const a = u * .8 + v * .6, b = -u * .6 + v * .8, q = Math.floor((a + z * .25) * 3.2 + 40), r = Math.floor((b - z * .2) * 3.2 + 40), f = (a > 0) !== (b > 0); if (Math.abs(a) < .05 || Math.abs(b) < .05) return '#8a6a1e'; return (f ? q : r) % 2 ? '#24509c' : '#f2c22e'; }, { gloss: 1 });
  },
  web(k) { // spun under the end of the shelf
    const c = 'rgba(232,230,218,.55)', E = [[0, 22], [9, 20], [17, 14], [22, 6], [24, 0]]; for (const [x, y] of E) k.line(478, 93, 478 - x, 93 + y, c); for (const s of [.35, .6, .85]) for (let i = 0; i < 4; i++) { const [a, b] = E[i], [d, e] = E[i + 1]; const m = [(a + d) / 2 * s * .88, (b + e) / 2 * s * .88]; k.line(478 - a * s, 93 + b * s, 478 - m[0], 93 + m[1], c); k.line(478 - m[0], 93 + m[1], 478 - d * s, 93 + e * s, c); }
  },
  jersey(k) {
    const S = [[13, 2], [20, 1], [24, 5], [28, 1], [35, 2], [47, 11], [42, 19], [37, 16], [37, 48], [11, 48], [11, 16], [6, 19], [1, 11]]; k.px(600, 102, 1, 6, P.metalL); k.line(600, 107, 588, 113, P.metalL); k.line(600, 107, 612, 113, P.metalL);
    cut(k, 576, 110, 50, 52, g => grow(S, P.k, g), () => {}); cut(k, 576, 110, 50, 52, g => g.poly(S, '#23242d'), g => {
      const o = '#ea7a2a'; g.poly([[1, 11], [6, 19], [8, 18], [3, 10]], o); g.poly([[47, 11], [42, 19], [40, 18], [45, 10]], o); g.poly([[13, 2], [16, 2], [16, 48], [11, 48], [11, 16]], '#2e303c'); g.line(17, 2, 15, 48, o); g.line(31, 2, 33, 48, o); g.px(11, 45, 27, 1, o); g.poly([[19, 0], [29, 0], [24, 7]], o); g.poly([[20, 0], [28, 0], [24, 5]], '#12131a');
      for (const [a, b, c, d] of [[14, 20, 17, 34], [34, 18, 31, 32], [22, 34, 21, 47], [28, 36, 30, 47], [8, 9, 11, 16]]) { g.line(a, b, c, d, 'rgba(255,255,255,.09)', 2); g.line(a + 2, b, c + 2, d, 'rgba(0,0,0,.3)'); }
      g.px(16, 18, 2, 2, '#f4f1e6'); g.px(18, 16, 3, 17, '#f4f1e6'); g.px(24, 16, 9, 17, '#f4f1e6'); g.px(27, 19, 3, 11, '#23242d'); g.px(20, 36, 9, 1, '#f4f1e6');
    });
  },
};
function tone2(c, f) { const v = hex(c); return '#' + v.map(n => Math.max(0, Math.min(255, n * f | 0)).toString(16).padStart(2, '0')).join(''); }

// Bats over the city, crossing the beam. Wings beat one frame at a time.
function drawBats(k, tick, rush) {
  const N = rush ? 9 : 3; for (let i = 0; i < N; i++) {
    const sp = .7 + i % 3 * .25, x = 128 - (tick * sp + i * 57) % 150, y = (rush ? 14 + i * 11 % 34 : 70 + i * 4) + Math.sin(tick / 9 + i * 2) * (rush ? 5 : 3), b = (tick + i * 3 >> 1) % 4, s = i % 3 === 0 ? 1.5 : 1, up = [-3, -1, 2, -1][b] * s, c = '#0b0f1c';
    k.poly([[x, y - 1], [x - 3 * s, y + up * .6], [x - 7 * s, y + up], [x - 6 * s, y + up + 3 * s], [x - 3 * s, y + 2 * s], [x, y + 3 * s], [x + 3 * s, y + 2 * s], [x + 6 * s, y + up + 3 * s], [x + 7 * s, y + up], [x + 3 * s, y + up * .6]], c); k.px(x - 1, y - 2 * s, 1, 1, c); k.px(x + 1, y - 2 * s, 1, 1, c); k.px(x - 1, y - 1, 3, 3 * s, c);
  }
}
