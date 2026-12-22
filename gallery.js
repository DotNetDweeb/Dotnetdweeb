// The references, drawn one at a time from pictures Prabesh sent. All pixels are placed here, nothing is traced.
// Messi and the cup on one side, the signed shirt on the other.
REAL.messi = (k, X, Y) => {
  const w = 190, h = 118, c = document.createElement('canvas'); c.width = w; c.height = h; const g = kit(c.getContext('2d')), { px, ell, poly, line } = g;
  k.box(X, Y, w + 16, h + 16, '#8a6428', '#d8ad55', '#4d3413'); k.box(X + 3, Y + 3, w + 10, h + 10, '#5e4218', '#a37a34', '#c99b45'); k.px(X + 6, Y + 6, w + 4, h + 4, '#0b0d16');
  // one night, one stadium, right across the picture
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - 120) / 120, (y - 40) / 90), n = Math.max(0, Math.min(4, Math.floor((1.25 - d) * 4 + ((x + y) % 2 ? .25 : -.25)))); px(x, y, 1, 1, ['#080b16', '#0c1222', '#111b30', '#172641', '#1d3152'][n]); }
  for (const [x, y, r, a] of [[12, 14, 7, .2], [30, 5, 4, .26], [103, 10, 6, .24], [118, 30, 4, .18], [8, 42, 5, .18], [184, 9, 6, .24], [181, 66, 5, .16], [107, 52, 5, .16], [22, 30, 3, .22]]) { ell(x, y, r, r, `rgba(255,236,180,${a})`); ell(x, y, r - 2, r - 2, `rgba(255,244,214,${a})`); }
  for (let i = 0; i < 190; i++) px(i * 37 % w, 78 + i * 17 % 38, 1, 1, i % 3 ? '#2a3c62' : i % 5 ? '#54699a' : '#d9d2b8');

  // ---- the captain, square on to you
  const B = [[4, 118], [8, 88], [17, 74], [34, 66], [46, 60], [76, 60], [88, 66], [101, 74], [109, 88], [112, 118]];
  grow(B, P.k, g); cut(g, 0, 0, w, h, q => q.poly(B, '#f4f3ed'), q => {
    for (const [a, b] of [[28, 11], [54, 14], [83, 11]]) q.px(a, 56, b, 62, '#74aedd'); q.poly([[45, 58], [77, 58], [70, 72], [61, 77], [52, 72]], '#1a1c26'); q.poly([[48, 56], [74, 56], [68, 70], [61, 74], [54, 70]], '#b97c55');
    q.line(20, 80, 23, 117, 'rgba(26,36,72,.32)', 2); q.line(97, 80, 94, 117, 'rgba(26,36,72,.36)', 2); for (const [a, b, d, e] of [[42, 76, 47, 104], [78, 74, 74, 104], [34, 96, 40, 116]]) q.line(a, b, d, e, 'rgba(26,36,72,.16)', 3); q.line(12, 84, 34, 69, 'rgba(255,255,255,.9)', 2);
  });
  figure(g, 44, 42, 36, 30, [[17, 4, 17, 22, 11, 12, '#b97c55']]); px(50, 58, 24, 5, 'rgba(70,34,26,.45)');
  for (const s of [-1, 1]) { ell(61 + s * 19, 34, 3, 6, P.k); ell(61 + s * 19, 34, 2, 5, s < 0 ? '#d99a6c' : '#bd7d55'); px(61 + s * 19, 32, 1, 4, '#8d5236'); }
  const F = [[43, 20], [47, 13], [75, 13], [79, 20], [79, 36], [77, 45], [73, 52], [67, 57], [55, 57], [49, 52], [45, 45], [43, 36]];
  grow(F, P.k, g); cut(g, 0, 0, w, h, q => q.poly(F, '#e2a87b'), q => {
    for (let y = 12; y < 58; y++) for (let x = 42; x < 81; x++) { const u = (x - 60) / 19, v = (y - 34) / 26, l = 1.1 - Math.max(0, u + .1) ** 2 * .42 - Math.max(0, -u - .35) * .25 - Math.max(0, v) * .1; q.px(x, y, 1, 1, tone('#e0a578', step(l, 9))); }
    q.poly([[56, 20], [67, 20], [65, 26], [58, 26]], '#efbd92'); q.px(48, 38, 5, 2, '#ecb086'); q.px(69, 38, 4, 2, '#dc9a70');
    // beard: up the jaw, over the lip
    const D = ['#6d4129', '#5a3421', '#85543a']; for (let y = 34; y < 58; y++) for (let x = 42; x < 81; x++) { const a = Math.abs(x - 61), side = a > 17.5 - Math.max(0, y - 36) * .62, lip = y > 42 && a < 10 && y < 47 && !(a < 1 && y < 44), low = y > 46; if (side || lip || low) q.px(x, y, 1, 1, D[(x * 7 + y * 5 + (x * y) % 3) % 3]); }
  });
  // eyes on you
  for (const s of [-1, 1]) {
    const e = 61 + s * 9, m = (dx, y, W, H, col) => px(s > 0 ? e + dx : e - dx - W + 1, y, W, H, col);
    m(-4, 26, 3, 1, '#4a2e22'); m(-2, 25, 6, 1, '#33201a'); m(-3, 26, 7, 1, '#3d271f'); m(4, 26, 2, 1, '#5a3a2b');            // brow
    m(-5, 28, 9, 1, '#c08259'); m(-4, 30, 8, 1, '#2a1814'); m(3, 31, 2, 1, '#2a1814');            // lid, lashes
    m(-4, 31, 7, 2, '#f2ece2'); px(e - s - 1, 31, 3, 2, '#5a3520'); px(e - s, 31, 1, 2, '#140c0a'); px(e - s - 1, 31, 1, 1, '#fff');
    m(-4, 33, 7, 1, '#a9694a'); m(-3, 35, 6, 1, '#cf9068');
  }
  px(58, 29, 1, 9, '#c98d62'); px(60, 28, 2, 11, '#f3c59c'); px(64, 30, 1, 8, '#bb7b54'); px(57, 38, 9, 3, '#d99a6e'); px(59, 37, 4, 3, '#f3c59c'); px(56, 39, 1, 2, '#a9694a'); px(65, 39, 1, 2, '#96583c'); px(58, 41, 2, 1, '#6e3a28'); px(63, 41, 2, 1, '#6e3a28'); px(60, 41, 3, 1, '#b8754f');
  // hair: tight at the sides, brushed up on top
  const H = [[42, 31], [41, 21], [43, 12], [48, 6], [55, 4], [64, 1], [72, 3], [78, 8], [80, 14], [81, 22], [80, 31], [79, 31], [78, 22], [75, 16], [69, 14], [62, 16], [55, 14], [48, 16], [45, 22], [43, 31]];
  grow(H, P.k, g); cut(g, 0, 0, w, h, q => q.poly(H, '#2e1c16'), q => { for (let i = 0; i < 17; i++) { const a = 43 + i * 2.3; q.line(a, 17, a + 3 + i % 3, 5 + i % 4, i % 3 ? '#4d3124' : '#6d4730'); } for (let y = 19; y < 33; y++) for (const a of [41, 42, 43, 79, 80, 81]) q.px(a, y, 1, 1, (a + y) % 2 ? '#7a5340' : y > 25 ? '#8d6149' : '#5a3a2b'); q.line(50, 7, 61, 4, '#7d5539'); });
  px(44, 24, 1, 8, '#6b4431'); px(78, 24, 1, 8, '#4d2f22');

  // ---- the cup, its crown against his lips
  
  const C = [[50, 66], [72, 66], [70, 76], [67, 86], [69, 97], [74, 110], [48, 110], [53, 97], [55, 86], [52, 76]]; grow(C, P.k, g);
  cut(g, 0, 0, w, h, q => q.poly(C, '#d99a24'), q => { for (let y = 64; y < 112; y++) for (let x = 46; x < 77; x++) { const t = (x - 61) / 12, a = Math.sin((y - 64) * .2 + t * 3.4); q.px(x, y, 1, 1, tone(a > .55 ? '#ffd873' : a < -.45 ? '#a5680f' : '#dda02a', step(1.14 - Math.abs(t + .25) * .5))); } q.px(46, 101, 30, 3, '#2f8a58'); q.px(46, 106, 30, 2, '#2f8a58'); q.px(52, 101, 4, 1, '#8fe0ae'); });
  orb(g, 61, 62, 14, 14, (u, v) => { const a = Math.sin(u * 5 + v * 4) + Math.sin(v * 7 - u * 3); return a > .9 ? '#ffe28a' : a < -.9 ? '#a86c14' : '#e3a62c'; }, { gloss: 1 }); for (const [a, b, d, e] of [[52, 57, 57, 53], [62, 65, 70, 62]]) line(a, b, d, e, '#fff0b4');
  px(57, 46, 9, 1, '#4a2a1c'); px(58, 47, 7, 1, '#a9694f'); px(59, 48, 5, 1, '#7a4c10'); // the kiss
  // forearms come up from both sides and close around the stem
  figure(g, 0, 66, 122, 52, [[14, 30, 10, 52, 10, 11, '#f4f3ed'], [16, 47, 45, 23, 7.4, 5, '#d3966a'], [46, 21, 54, 15, 5, 4.2, '#e0a577'], [54, 11, 63, 10, 2.2, 2, '#e0a577'], [55, 15, 65, 14.6, 2.3, 2, '#e0a577'], [55, 19, 65, 19.2, 2.3, 2, '#e0a577'], [54, 23, 63, 23.6, 2.2, 1.9, '#e0a577']], q => { for (let i = 0; i < 46; i++) { const t = (i * 7 % 23) / 23; q.px(19 + t * 24, 46 - t * 20 + (i * 5 % 9) - 5, i % 3 ? 2 : 1, 1, i % 4 ? '#5b4a4e' : '#39343f'); } });
  figure(g, 0, 66, 122, 52, [[101, 30, 107, 52, 10, 11, '#f4f3ed'], [102, 49, 78, 35, 7.2, 5, '#c98a60'], [77, 33, 71, 29, 5, 4.2, '#dca073'], [69, 25.4, 60, 26, 2.2, 2, '#dca073'], [68, 29.6, 58, 30.4, 2.3, 2, '#dca073'], [68, 33.8, 59, 34.6, 2.2, 1.9, '#dca073']]);
  // ---- the shirt, hung in the lights on the right
  const S = [[22, 4], [29, 1], [41, 1], [48, 4], [59, 11], [69, 34], [57, 40], [53, 31], [53, 90], [17, 90], [17, 31], [13, 40], [1, 34], [11, 11]], sx = 117, sy = 14;
  // the shirt's own half: plain warm linen, lit from above
  for (let y = 0; y < h; y++) for (let x = 112; x < w; x++) { const d = Math.hypot((x - 152) / 52, (y - 42) / 84), n = Math.max(0, Math.min(3, Math.floor((1.3 - d) * 3.2 + ((x + y) % 2 ? .22 : -.22)))); px(x, y, 1, 1, ['#a39a8b', '#b3aa9a', '#c2b9a9', '#cec6b7'][n]); if ((x * 7 + y * 13) % 11 === 0) px(x, y, 1, 1, 'rgba(90,78,60,.10)'); }
  cut(g, sx + 3, sy + 4, 72, 94, q => q.poly(S, 'rgba(58,48,38,.38)'), () => {});
  px(sx + 34, 3, 3, 3, '#5b5348'); line(sx + 35, 4, sx + 35, 11, '#5b5348'); line(sx + 24, 16, sx + 35, 10, '#6e6558'); line(sx + 46, 16, sx + 35, 10, '#6e6558');
  cut(g, sx, sy, 72, 94, q => grow(S, P.k, q), () => {});
  cut(g, sx, sy, 72, 94, q => q.poly(S, '#f6f5ef'), q => {
    for (const [x, b] of [[20, 7], [31, 9], [44, 7]]) q.px(x, 0, b, 94, '#74aedd'); q.poly([[0, 0], [16, 0], [16, 34], [0, 44]], '#f6f5ef'); q.poly([[72, 0], [54, 0], [54, 34], [72, 44]], '#f6f5ef'); q.line(17, 12, 17, 34, 'rgba(40,50,90,.35)'); q.line(53, 12, 53, 34, 'rgba(40,50,90,.35)');
    q.line(1, 32, 13, 38, P.k, 2); q.line(57, 38, 69, 32, P.k, 2); q.px(17, 87, 37, 3, '#1a1c26'); q.px(18, 87, 35, 1, '#454a60'); q.poly([[26, 0], [44, 0], [41, 6], [29, 6]], '#1a1c26'); q.px(30, 4, 10, 1, '#e9e2cf');
    for (const [a, b, d, e, s] of [[6, 20, 12, 34, .16], [63, 20, 58, 34, .2], [21, 62, 24, 86, .14], [49, 58, 45, 86, .2], [35, 66, 34, 86, .1], [19, 44, 24, 58, .1], [51, 40, 47, 56, .16]]) q.line(a, b, d, e, `rgba(26,36,72,${s})`, 3); for (const [a, b, d, e] of [[14, 11, 23, 6], [19, 40, 19, 80], [28, 64, 29, 84]]) q.line(a, b, d, e, 'rgba(255,255,255,.65)');
  });
  const N = '#14151d'; let nx = sx + 20; for (const m of ['10001 11011 10101 10001 10001', '1111 1000 1110 1000 1111', '1111 1000 1111 0001 1111', '1111 1000 1111 0001 1111', '1 1 1 1 1']) { const R = m.split(' '); R.forEach((r, j) => [...r].forEach((b, i) => +b && px(nx + i + (m.length < 10 ? 0 : 0), sy + 13 + Math.round(j * 1.6), 1, j < 4 ? 2 : 1, N))); nx += R[0].length + 2; }
  const ny = sy + 27; poly([[sx + 21, ny + 4], [sx + 26, ny], [sx + 30, ny], [sx + 30, ny + 28], [sx + 25, ny + 28], [sx + 25, ny + 7], [sx + 21, ny + 9]], N); px(sx + 34, ny + 1, 16, 27, N); px(sx + 35, ny, 14, 29, N); px(sx + 39, ny + 6, 6, 17, '#8fbfe6'); px(sx + 40, ny + 5, 4, 19, '#8fbfe6');
  let z = [sx + 24, sy + 71]; for (const p of [[31, 62], [29, 73], [35, 65], [37, 71], [42, 66], [41, 72], [50, 64]]) { const b = [sx + p[0], sy + p[1]]; line(...z, ...b, '#2c3052'); z = b; }

  for (let i = 0; i < 74; i++) { const x = i * 53 % w, y = i * 31 % h; if ((x > 36 && x < 86) || (x < 113 && y > 64) || x > 105) continue; px(x, y, i % 3 ? 1 : 2, i % 4 ? 2 : 1, ['#ffd873', '#e3a62c', '#fff4cf', '#7fbde6'][i % 4]); }
  // the bar between the two halves, same moulding as the frame
  px(109, 0, 7, h, P.k); px(110, 0, 5, h, '#8a6428'); px(110, 0, 1, h, '#d8ad55'); px(112, 0, 1, h, '#5e4218'); px(114, 0, 1, h, '#4d3413'); px(116, 0, 2, h, 'rgba(50,40,30,.35)');
  k.ctx.drawImage(c, X + 8, Y + 8);
  for (let i = 0; i < 26; i++) { k.px(X + 9 + i, Y + 35 - i, 2, 1, 'rgba(255,255,255,.09)'); k.px(X + 176 + i, Y + 120 - i, 2, 1, 'rgba(255,255,255,.08)'); }
  k.box(X + 38, Y + h + 6, 50, 9, '#e4b23f', '#ffe39a', '#8a6420'); k.tiny('LUSAIL 2022', X + 42, Y + h + 8, '#4a3210');
};

// the aegis, redrawn from the reference photo. 54 x 52 plus a stand; X is its left edge, Y the shelf top.
REAL.aegis2 = (k, X, Y) => {
  const W = 54, H = 52, f = 320 / W, T = Y - H - 3;
  const inside = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
  // half outlines, mirrored about x = 160 (photo units)
  const half = p => [...p, ...p.slice().reverse().map(([x, y]) => [320 - x, y])];
  const out = half([[160, 0], [115, 5], [76, 22], [42, 52], [18, 92], [6, 135], [0, 186], [34, 200], [38, 236], [32, 272], [66, 294], [112, 304], [160, 308]]);
  const inn = half([[160, 34], [122, 38], [90, 52], [62, 78], [44, 112], [36, 150], [40, 176], [66, 190], [72, 232], [70, 254], [112, 268], [160, 272]]);
  const A = [[84, 66], [102, 74], [114, 92], [102, 118], [100, 146], [110, 172], [136, 184], [168, 182], [200, 192], [217, 214], [212, 236], [184, 246], [146, 244], [106, 226], [76, 192], [62, 150], [66, 104]];
  const B = [[128, 74], [136, 50], [164, 42], [208, 54], [246, 86], [268, 130], [270, 164], [256, 186], [232, 184], [212, 164], [220, 140], [214, 112], [190, 92], [156, 84], [138, 86]];
  const mat = (x, y) => {
    if (!inside(out, x, y)) return null;
    const cx = x - 160, cy = y - 136, r = Math.hypot(cx, cy), a = Math.atan2(cy, cx);
    for (const [u, v] of [[28, 164], [292, 164], [74, 260], [246, 260]]) { const d = Math.hypot(x - u, y - v); if (d < 15) return d > 11 ? '#3a2a18' : x - u + (y - v) < -3 ? '#e9cf95' : '#a98550'; }
    if (r < 45) { if (r > 28) return r < 38 + 6 * Math.cos(a * 8) ? (r < 32 ? '#4a361f' : '#a98550') : '#1d1716'; if (r < 6) return '#ecd6a2'; return r < 13 ? '#6e5230' : r < 20 ? (cx + cy < 0 ? '#d9b97c' : '#8a6a3e') : cx + cy < 0 ? '#b8935a' : '#5d4527'; }
    if (!inside(inn, x, y)) { // bronze rim with the knotwork cut through it
      const edge = !inside(out, x - 9, y) || !inside(out, x + 9, y) || !inside(out, x, y - 9) || !inside(out, x, y + 9), lip = inside(inn, x + (cx < 0 ? 8 : -8), y) || inside(inn, x, y + (cy < 0 ? 8 : -8));
      const lit = Math.min(1.08, .98 - (cx * .4 + cy * .55) / 480); if (edge || lip) return tone('#b48d52', step(lit + (edge && cy < 0 ? .1 : 0), 10));
      return Math.sin(Math.abs(a + Math.PI / 2) * 13) > -.15 ? tone('#8f6f40', step(lit, 8)) : '#231a14';
    }
    for (const Q of [A, B]) if (inside(Q, x, y)) { if (!inside(Q, x - 7, y - 7)) return '#eef0ee'; if (!inside(Q, x + 7, y + 7)) return '#6e7376'; const n = Math.sin(x * .13 + y * .21) + Math.sin(x * .27 - y * .11) * .9 + Math.sin(y * .31 + x * .05) * .6; return n > 1 ? '#d6dad9' : n > .1 ? '#b7bbbb' : n > -1.1 ? '#a0a5a7' : '#6d7275'; }
    return (Math.round(x / f) + Math.round(y / f)) % 2 && cy < 0 ? '#332825' : '#2a201e';
  };
  // stand: two dark wooden feet and a ledge
  k.box(X + 7, Y - 5, W - 14, 5, '#3b2618', '#6b4a30', '#1f130b'); k.box(X + 12, Y - 9, 5, 5, '#4a3120', '#7a5638', '#24160d'); k.box(X + W - 17, Y - 9, 5, 5, '#4a3120', '#7a5638', '#24160d');
  const at = (i, j) => mat((i + .5) * f, (j + .5) * f);
  for (let j = -1; j <= H; j++) for (let i = -1; i <= W; i++) { const c = at(i, j); if (c) k.px(X + i, T + j, 1, 1, c); else if (at(i + 1, j) || at(i - 1, j) || at(i, j + 1) || at(i, j - 1)) k.px(X + i, T + j, 1, 1, P.k); }
  // crest at the top, two curls at the foot
  const m = X + W / 2; k.px(m - 3, T + 2, 6, 3, '#d9b97c'); k.px(m - 1, T + 1, 2, 5, '#5d4527'); k.px(m - 4, T + 4, 2, 2, '#ecd6a2'); k.px(m + 2, T + 4, 2, 2, '#b08c55');
  for (const s of [-1, 1]) { const q = s < 0 ? m - 1 : m; k.px(q + s * 2, T + 44, 1, 6, '#d9b97c'); k.px(q + s * 4, T + 43, 2, 1, '#d9b97c'); k.px(q + s * 6, T + 45, 1, 3, '#b08c55'); }
};

// a Batman figure and a Captain America shield, own drawings after the references.
// Batman: 46 wide, 58 tall. X left edge, Y the shelf top.
REAL.batman = (k, X, Y) => {
  const T = Y - 60, N = '#24366b', ND = '#141d3f', NL = '#3d559a', G = '#8089a0', y0 = p => p.map(([a, b]) => [X + a, T + b]), sym = p => [...p, ...p.slice().reverse().map(([a, b]) => [46 - a, b])];
  k.px(X + 5, Y - 3, 36, 3, P.k); k.px(X + 6, Y - 3, 34, 1, '#5b6072'); k.px(X + 6, Y - 2, 34, 1, '#2a2c38');
  // cape, open behind him, scalloped hem
  const C = sym([[23, 17], [15, 19], [10, 23], [7, 33], [3, 44], [0, 52], [4, 50], [6, 54], [10, 51], [13, 55], [17, 51], [23, 52]]);
  grow(y0(C), P.k, k); cut(k, X, T, 46, 60, q => q.poly(C, N), q => {
    q.poly(sym([[23, 24], [13, 27], [11, 40], [12, 56], [23, 56]]), ND); for (const s of [0, 1]) for (const [a, b, c, d, e] of [[9, 28, 3, 50, NL], [11, 30, 7, 52, '#1b2853'], [8, 32, 5, 44, NL], [13, 34, 11, 53, '#1b2853']]) q.line(s ? 45 - a : a, b, s ? 45 - c : c, d, s && e === NL ? '#2c4080' : e);
  });
  // body: boots, legs, trunks, chest, arms with gauntlets
  figure(k, X, T, 46, 60, [
    [19, 37, 15.5, 47, 4.2, 3.2, G], [27, 37, 30.5, 47, 4.2, 3.2, G], [15.4, 47, 14, 54.5, 3.5, 2.8, N], [30.6, 47, 32, 54.5, 3.5, 2.8, N], [14, 55, 10.5, 55.6, 2.5, 2, N], [32, 55, 35.5, 55.6, 2.5, 2, N],
    [20, 36, 26, 36, 4.2, 4.2, N], [21, 30, 25, 30, 5.4, 5.4, G], [18.5, 25, 27.5, 25, 5.8, 5.8, G],
    [12.6, 23.5, 9.8, 30, 3.9, 3.2, G], [33.4, 23.5, 36.2, 30, 3.9, 3.2, G], [9.6, 30.5, 10.8, 37, 3.4, 2.9, N], [36.4, 30.5, 35.2, 37, 3.4, 2.9, N], [11.2, 39.5, 11.6, 40, 2.9, 2.7, N], [34.8, 39.5, 34.4, 40, 2.9, 2.7, N],
  ], q => {
    for (const s of [-1, 1]) { const m = (dx, y, w, h, c) => q.px(s < 0 ? 23 - dx - w : 23 + dx, y, w, h, c); m(12, 32, 1, 1, NL); m(15, 31, 1, 2, ND); m(15, 34, 1, 2, ND); m(6, 45, 5, 1, ND); m(2, 32, 3, 1, '#5d667d'); m(2, 31, 3, 1, '#6a738a'); m(7, 41, 1, 3, '#a3abbf'); m(1, 29, 6, 1, '#6a738a'); }
    q.px(23, 28, 1, 6, '#5d667d'); q.px(22, 28, 1, 6, '#6a738a');
    // belt
    q.px(15, 34, 16, 4, P.k); q.px(16, 35, 14, 2, '#f2c22e'); for (const x of [16, 19, 26, 29]) q.px(x, 35, 1, 2, '#a97b12'); q.px(21, 34, 4, 4, '#ffdf6a'); q.px(22, 35, 2, 2, '#c4921c');
    // the badge: a bat on a yellow oval
    q.px(18, 23, 10, 5, '#f7cb32'); q.px(17, 24, 12, 3, '#f7cb32'); q.px(19, 22, 8, 1, '#ffe27a'); for (const [x, y, w] of [[18, 22, 2], [22, 21, 1], [23, 21, 1], [26, 22, 2], [18, 23, 10], [20, 24, 2], [22, 24, 2], [24, 24, 2], [22, 22, 2]]) q.px(x, y + 2, w, 1, '#0f1222');
  });
  // cape over the shoulders
  const M = sym([[23, 16], [16, 17], [10, 20], [7, 25], [11, 24], [15, 21.5], [18, 19.5], [23, 20]]); grow(y0(M), P.k, k); k.poly(y0(M), N); k.line(X + 9, T + 22, X + 16, T + 18, NL); k.line(X + 30, T + 18, X + 37, T + 22, '#2c4080');
  // cowl
  const H = sym([[23, 5], [19.5, 5], [18, 0], [17, 0], [16.4, 6], [16.4, 13], [17.6, 17], [20, 19.4], [23, 19.8]]); grow(y0(H), P.k, k);
  cut(k, X, T, 46, 24, q => q.poly(H, N), q => {
    q.px(19, 14, 8, 6, '#e2a87b'); q.px(18, 13, 1, 3, N); q.px(27, 13, 1, 4, ND); q.px(25, 14, 2, 6, '#c4875d'); q.px(21, 16, 4, 1, '#7d4634'); q.px(22, 18, 2, 1, '#c4875d'); q.px(22, 12, 2, 2, NL);
    q.px(18, 10, 4, 1, ND); q.px(24, 10, 4, 1, ND); q.px(18, 11, 3, 1, '#fff'); q.px(20, 12, 2, 1, '#fff'); q.px(25, 11, 3, 1, '#fff'); q.px(24, 12, 2, 1, '#fff');
    q.px(17, 1, 1, 11, NL); q.line(19, 6, 22, 6, NL); q.px(28, 1, 1, 15, ND); q.px(27, 6, 1, 4, '#1b2853');
  });
};
// The shield: red, white, red, a blue heart and a star. cx, cy centre, r radius.
REAL.starShield = (k, cx, cy, r) => {
  const star = (R, x, y) => { let w = false; const p = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * .42 : R; return [Math.cos(a) * q, Math.sin(a) * q]; }); for (let i = 0, j = 9; i < 10; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) w = !w; } return w; };
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    const d = Math.hypot(x, y), a = Math.atan2(y, x); if (d > r + 1.3) continue; if (d > r + .35) { k.px(cx + x, cy + y, 1, 1, P.k); continue; }
    const R = r * .43, ring = d > r * .8 ? '#c8202a' : d > r * .61 ? '#e6e6ea' : d > R ? '#c8202a' : '#2348b8';
    // spun metal: bright wedges that sweep round the disc
    const sweep = Math.max(0, Math.cos((a + 2.1) * 1)) ** 14 * .55 + Math.max(0, Math.cos(a - 1.25)) ** 18 * .28, dark = Math.max(0, Math.cos(a - .15)) ** 3 * .34, edge = d > r - 1.4 ? .16 : 0;
    let c = tone(ring, step(Math.max(.55, 1 - dark - edge + sweep), 9));
    if (d < R && star(R * 1.02, x, y + .2)) c = x + y * .4 > 1 ? '#c3c8d2' : '#ffffff'; else if (d < R && star(R * 1.4, x, y + .2) && d < R - .6) c = '#16307f';
    for (const e of [.8, .61, .43]) if (Math.abs(d - r * e) < .55) c = tone(ring, x + y < 0 ? 1.35 : .6);
    
    k.px(cx + x, cy + y, 1, 1, c);
  }
  for (const [a, b, u, v] of [[-38, -22, -27, -31], [20, 38, 33, 30], [-20, 44, -11, 40], [41, -14, 46, -3], [-49, 10, -45, 21]]) { k.line(cx + a, cy + b, cx + u, cy + v, 'rgba(255,255,255,.4)'); k.line(cx + a, cy + b + 1, cx + u, cy + v + 1, 'rgba(20,20,30,.35)'); }
};

// the Flash, a leaf headband, the hollow mask, Spider-Man and the emblem on the cape. Own drawings after the references.
const disc = (k, cx, cy, rx, ry, paint, opt = {}) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const u = x / (rx + .4), v = y / (ry + .4), d = u * u + v * v; if (d > 1) continue; const e = Math.hypot(x / (rx - .6), y / (ry - .6)); if (e > 1) { k.px(cx + x, cy + y, 1, 1, P.k); continue; } const z = Math.sqrt(1 - d), l = .5 + z * .5 - u * .22 - v * .12; k.px(cx + x, cy + y, 1, 1, tone(paint(u, v, z), step(Math.min(1.45, l + (opt.gloss && Math.hypot(u + .35, v + .4) < .2 ? .5 : 0))))); } };
Object.assign(REAL, {
  // mid stride, 38 x 41. X, Y top left; the rod reaches the shelf at Y + 41
  flash(k, X, Y) {
    const R = '#d32025', D = '#8f1218', S = '#f3b72c', SD = '#b87c12', f = .8, m = L => L.map(([a, b, c, d, r, q, col]) => [a * f, b * f + 2, c * f, d * f + 2, r * f, q * f, col]);
    k.px(X + 17, Y + 30, 2, 9, '#d5dde6'); k.px(X + 9, Y + 38, 17, 3, P.k); k.px(X + 10, Y + 38, 15, 1, '#5b6072'); k.px(X + 10, Y + 39, 15, 1, '#2a2c38');
    figure(k, X, Y, 38, 41, m([
      [15, 22, 9, 24.5, 3.4, 2.8, '#b81a1f'], [9, 25, 5.4, 29, 2.7, 2.6, '#b81a1f'], [5, 31, 4.6, 31.6, 3.2, 3.1, '#c21c21'],
      [20, 33.5, 14.5, 37, 4, 3.3, '#b81a1f'], [14, 37.5, 11, 39, 3.2, 3, '#b81a1f'], [10, 39.5, 4.4, 42.6, 3, 2.4, S], [4.2, 42.6, 3, 45, 2.3, 1.8, S],
      [21, 20.5, 20, 30, 6.6, 4.7, R], [20, 31, 20.4, 33, 4.6, 4.5, R],
      [22, 34, 32, 35.6, 4.2, 3.7, R], [32.6, 36, 30, 40, 3.6, 3, R], [29.4, 40.4, 24, 43, 3.1, 2.5, S], [23.6, 43, 21.6, 45, 2.4, 1.8, S],
      [26, 20, 31, 26, 3.4, 2.9, R], [31.4, 26.4, 36.6, 24, 2.8, 2.5, R], [38.8, 21.8, 39.2, 21, 3.3, 3.2, R],
    ]), q => { q.px(12, 26, 9, 1, S); q.px(12, 27, 9, 1, SD); q.px(16, 26, 2, 2, '#ffe27a'); q.line(5, 23, 7, 24, S, 1); q.line(28, 20, 28, 23, S, 1); q.px(23, 28, 4, 1, '#ef5a55'); });
    k.ell(X + 17, Y + 20, 3, 3, P.k); k.ell(X + 17, Y + 20, 2, 2, '#fbfaf2'); for (const [a, b, w] of [[17, 18, 1], [16, 19, 2], [17, 20, 2], [16, 21, 2], [16, 22, 1]]) k.px(X + a, Y + b, w, 1, '#eaa516');
    disc(k, X + 21, Y + 8, 8, 8, () => R, { gloss: 1 }); k.poly([[20, 11], [28, 11], [27, 14], [25, 15], [22, 15], [20, 13]].map(([a, b]) => [X + a, Y + b]), '#f0bd92'); k.px(X + 21, Y + 14, 5, 1, '#d99a6e'); k.px(X + 24, Y + 13, 3, 1, '#8b4a38'); k.px(X + 19, Y + 11, 1, 4, D);
    k.px(X + 22, Y + 7, 6, 3, D); k.px(X + 23, Y + 7, 1, 3, '#fff'); k.px(X + 24, Y + 7, 2, 3, '#1c3f78'); k.px(X + 24, Y + 7, 1, 1, '#9cc6f2'); k.px(X + 22, Y + 6, 5, 1, P.k);
    const w = [[15, 9], [12, 7], [8, 7], [10, 5], [7, 3], [11, 2], [15, 5]].map(([a, b]) => [X + a, Y + b]); grow(w, P.k, k); k.poly(w, S); k.line(X + 9, Y + 3, X + 14, Y + 5, '#ffe27a'); k.px(X + 15, Y + 5, 2, 5, S); k.px(X + 16, Y + 6, 1, 4, SD);
  },
  // steel plate with the leaf cut into it, on a navy band. 38 x 27
  leafband(k, X, Y) {
    const band = '#27376a', dk = '#18224a';
    for (const [a, b, c, d] of [[33, 9, 37, 25], [31, 11, 32, 27]]) { k.line(X + a, Y + b, X + c, Y + d, P.k, 5); k.line(X + a + 1, Y + b, X + c + 1, Y + d - 1, band, 3); k.line(X + a + 1, Y + b + 3, X + c + 1, Y + d - 1, dk, 1); }
    k.box(X + 12, Y + 19, 12, 6, '#5a3a22', '#8a6038', '#2f1c0e'); k.box(X + 7, Y + 24, 22, 3, '#4a2f1b', '#7a5434', '#25160a');
    k.px(X - 1, Y + 3, 38, 14, P.k); k.px(X, Y + 4, 36, 12, band); k.px(X, Y + 4, 36, 2, '#3a4f8c'); k.px(X, Y + 14, 36, 2, dk);
    const x = X + 2, y = Y, W = 32, H = 19; k.px(x + 1, y, W - 2, H, P.k); k.px(x, y + 1, W, H - 2, P.k);
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const s = (i + j * .7) / (W + H * .7); k.px(x + i, y + j, 1, 1, tone('#a9afb9', step(.86 + Math.max(0, 1 - Math.abs(s - .3) * 7) * .4 - s * .14 + (j === 1 ? .2 : j === H - 2 ? -.2 : 0), 10))); }
    for (const [a, b] of [[3, 3], [W - 5, 3], [3, H - 5], [W - 5, H - 5]]) { k.px(x + a, y + b, 2, 2, '#4d535e'); k.px(x + a, y + b, 1, 1, '#fff'); }
    ['...........##.', '......#####...', '.....#........', '....#.........', '...#....####..', '...#...#....#.', '...#...#..#..#', '...#...#..#..#', '..##....##..#.', '.#..#......#..', '#....##..##...', '###########...'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') { k.px(x + 9 + i, y + 5 + j, 1, 1, 'rgba(255,255,255,.55)'); } }));
    ['...........##.', '......#####...', '.....#........', '....#.........', '...#....####..', '...#...#....#.', '...#...#..#..#', '...#...#..#..#', '..##....##..#.', '.#..#......#..', '#....##..##...', '###########...'].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') k.px(x + 9 + i, y + 4 + j, 1, 1, '#16181f'); }));
  },
  // half a mask: flame-shaped edge, red claw marks, one slit of an eye. 28 x 42, Y the shelf top
  hollow(k, X, Y) {
    const p = q => q.map(([a, b]) => [(a - 85) * .0372, (b - 75) * .0372]), at = (q, a, b, c, d, w, col = '#a92430') => q.poly(p([[a - w, b], [a + w, b + w * .5], [c + w * .5, d + 14], [c - w * .5, d - 14]]), col);
    k.box(X + 7, Y - 4, 16, 4, '#23252f', '#5b6072', '#0f1016'); k.px(X + 14, Y - 7, 3, 4, P.k);
    const M = p([[295, 75], [350, 75], [385, 120], [400, 180], [425, 200], [425, 262], [395, 300], [440, 345], [480, 290], [520, 215], [588, 115], [628, 115], [662, 180], [715, 145], [775, 190], [780, 290], [805, 305], [800, 520], [792, 620], [755, 640], [755, 760], [715, 870], [675, 935], [605, 975], [570, 1030], [500, 1065], [465, 1060], [395, 990], [392, 870], [330, 815], [325, 690], [255, 670], [160, 625], [105, 555], [75, 500], [75, 425], [125, 430], [165, 480], [255, 480], [300, 440], [305, 395], [215, 385], [205, 270], [250, 215], [290, 200]]);
    cut(k, X - 1, Y - 45, 32, 42, q => { q.ctx.translate(1, 1); grow(M, P.k, q); }, () => {});
    cut(k, X, Y - 44, 31, 41, q => q.poly(M, '#f4f1e8'), q => {
      const G = '#a9a69f'; q.poly(p([[60, 520], [170, 575], [270, 600], [345, 650], [345, 720], [240, 700], [100, 620]]), G); q.poly(p([[325, 760], [430, 770], [410, 880], [330, 850]]), G); q.poly(p([[395, 960], [500, 985], [610, 920], [700, 820], [740, 860], [560, 1070], [420, 1060]]), G); q.poly(p([[640, 600], [810, 500], [810, 640], [650, 640]]), G); q.poly(p([[372, 180], [430, 195], [430, 262], [395, 300]]), '#d6d2c6'); q.poly(p([[215, 340], [300, 350], [310, 396], [210, 396]]), '#d6d2c6');
      at(q, 600, 110, 440, 470, 46); at(q, 440, 460, 420, 560, 22); at(q, 770, 250, 520, 480, 46); at(q, 520, 480, 470, 560, 20); at(q, 815, 355, 660, 470, 32);
      for (const [a, b] of [[385, 585], [345, 625], [455, 590], [420, 630]]) q.px(...p([[a - 18, b - 18]])[0], 1, 1, '#a92430');
      q.poly(p([[395, 750], [470, 660], [560, 625], [760, 600], [760, 690], [690, 760], [400, 765]]), '#121318'); q.poly(p([[475, 725], [560, 670], [660, 650], [640, 705], [540, 730]]), '#8a9a45'); q.px(...p([[560, 672]])[0], 2, 1, '#dfe58a');
      q.poly(p([[600, 790], [690, 725], [760, 730], [735, 800], [715, 850], [670, 800]]), '#a92430'); q.poly(p([[500, 800], [610, 780], [610, 825], [500, 835]]), '#a92430'); q.px(...p([[470, 840]])[0], 1, 1, '#a92430');
      q.line(...p([[318, 95]])[0], ...p([[318, 300]])[0], '#fff'); q.line(...p([[420, 880]])[0], ...p([[430, 950]])[0], '#fff'); q.line(...p([[470, 590]])[0], ...p([[640, 560]])[0], '#fff');
    });
  },
  // upside down under his own signal. cx centre, Y the underside of the shelf; 60 tall
  spidey(k, cx, Y) {
    const R = '#dc3a2c', B = '#2467a8';
    k.px(cx, Y - 2, 1, 30, '#f4f6f8'); k.px(cx - 2, Y - 2, 5, 1, '#f4f6f8'); k.px(cx - 1, Y - 1, 3, 1, '#c5d3e2'); // the web line, stuck to the shelf
    figure(k, cx - 17, Y + 12, 35, 26, [
      [14.5, 16, 8.4, 9.4, 3.2, 3, B], [20.5, 16, 26.6, 9.4, 3.2, 3, B], [8.4, 9, 14.6, 5.4, 2.9, 2.6, R], [26.6, 9, 20.4, 5.4, 2.9, 2.6, R],
      [17.5, 14, 17.5, 21, 5, 5.6, B], [17.5, 13.5, 17.5, 22, 3.2, 4.2, R],
      [12, 21.5, 7, 17, 2.7, 2.5, B], [23, 21.5, 28, 17, 2.7, 2.5, B], [7, 16.6, 14.6, 12, 2.4, 2.4, R], [28, 16.6, 20.4, 12, 2.4, 2.4, R],
    ], q => { q.px(17, 0, 1, 12, '#f4f6f8'); q.px(16, 17, 3, 3, '#14141c'); q.px(15, 16, 1, 1, '#14141c'); q.px(19, 16, 1, 1, '#14141c'); q.px(15, 20, 1, 1, '#14141c'); q.px(19, 20, 1, 1, '#14141c'); });
    const hy = Y + 41; disc(k, cx, hy, 11, 10, (u, v) => (Math.abs(u) < .06 || Math.abs(Math.hypot(u, v * .9) - .45) < .05 || Math.abs(Math.hypot(u, v * .9) - .8) < .05 || Math.abs(Math.abs(u) - Math.abs(v)) < .05) ? '#a3241b' : R, {});
    for (const s of [-1, 1]) { const e = [[1.5, 1], [8, 4], [8.5, -1], [6, -5], [2.5, -4]].map(([a, b]) => [cx + .5 + s * a, hy + b]); grow(e, '#14141c', k); k.poly(e, '#fff'); k.line(cx + s * 7, hy - 2, cx + s * 7, hy + 2, '#c5d3e2'); }
  },
  // the emblem on the back of the cape
  krypton(k, cx, Y) {
    const S = [[-9, 0], [10, 0], [14, 5], [.5, 19], [-13, 5]], p = f => S.map(([a, b]) => [cx + .5 + (a - .5) * f * .86, Y + 8 + (b - 8) * f * .94]);
    k.poly(p(1.12), P.k); k.poly(p(1), '#c4161c'); k.poly(p(.8), '#f6c62f');
    ['..######..', '.########.', '.###...##.', '.####.....', '..######..', '....#####.', '......###.', '..#..###..', '...####...', '....##....'].forEach((r, j) => [...r].forEach((c, i) => c === '#' && k.px(cx - 4 + i - (j > 6 ? 0 : 0), Y + 3 + j, 1, 1, '#c4161c')));
  },
});

// Shows as covers on a two-tier rack: set 0 is the cartoons, set 1 the sitcoms. X, Y the rack's bottom left; 150 x 66.
REAL.covers = (k, X, Y, set = 0) => {
  const W = 28, H = 30, red = '#c8232c', yel = '#f6c62f', wht = '#f7f3e6', blk = '#14151d', skin = '#f0bd92';
  const book = (n, x, y, bg, draw) => { // one issue: cover, spine shade, issue number
    k.px(x - 1, y - 1, W + 2, H + 2, P.k); cut(k, x, y, W, H, q => q.px(0, 0, W, H, bg), q => { draw(q); q.px(0, 0, 1, H, 'rgba(0,0,0,.3)'); q.px(1, 0, 1, H, 'rgba(255,255,255,.28)'); q.px(0, H - 1, W, 1, 'rgba(0,0,0,.25)'); q.line(W - 9, 0, W - 1, 8, 'rgba(255,255,255,.12)', 2); });
  };
  const head = (q, s, y, c, bar) => { const w = s.length * 4 - 1, x = Math.round((W - w) / 2); if (bar) q.px(0, y - 1, W, 7, bar); q.tiny(s, x + 1, y + 1, 'rgba(0,0,0,.45)'); q.tiny(s, x, y, c); };
  const rays = (q, a, b, cx, cy) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) q.px(x, y, 1, 1, Math.floor((Math.atan2(y - cy, x - cx) + 3.2) * 3.2) % 2 ? a : b); };
  // a round helmet with a dark visor, for the two ranger teams
  const helm = (q, x, y, c, trim) => { q.ell(x, y, 5, 5, P.k); q.ell(x, y, 4, 4, c); q.px(x - 3, y - 1, 7, 3, blk); q.px(x - 2, y - 1, 2, 1, '#7fa6d8'); q.px(x - 1, y + 3, 3, 1, '#d5dbe2'); q.px(x - 1, y - 4, 3, 2, trim); q.poly([[x - 6, y + 6], [x + 7, y + 6], [x + 8, y + 14], [x - 7, y + 14]], c); q.px(x - 1, y + 6, 3, 8, wht); };
  const A = {
    batman: q => { for (let y = 0; y < H; y++) q.px(0, y, W, 1, ['#3a1424', '#5c1a26', '#8c2a28', '#c04a2c', '#e07a34'][Math.min(4, y / 6 | 0)]); q.ell(19, 14, 5, 5, '#ffe9a6'); q.px(0, 20, 8, 10, '#171a2b'); q.px(2, 17, 3, 4, '#171a2b'); q.px(22, 22, 6, 8, '#171a2b'); q.px(24, 24, 1, 1, yel); q.px(3, 23, 1, 1, yel); q.px(5, 26, 1, 1, yel); q.poly([[14, 12], [14, 9], [16, 11], [18, 11], [20, 9], [20, 12], [20, 16], [24, 21], [27, 30], [7, 30], [10, 21], [14, 16]], blk); q.px(15, 13, 2, 1, '#fff'); q.px(18, 13, 2, 1, '#fff'); q.line(11, 22, 9, 29, '#33406e'); head(q, 'BATMAN', 1, yel); },
    league: q => { rays(q, '#2b62b4', '#234f95', 14, 30); [[5, '#2458b8', red], [12, blk, '#6d7488'], [19, red, yel], [25, '#1f8a4c', blk]].forEach(([x, a, b], i) => { q.poly([[x - 4, 18], [x + 4, 18], [x + 4, 30], [x - 4, 30]], P.k); q.px(x - 3, 19, 7, 11, a); q.px(x - 1, 20, 3, 3, b); q.ell(x, 14, 3, 3, P.k); q.ell(x, 14, 2, 2, i === 1 ? blk : i === 2 ? red : skin); q.px(x - 1, 15, 3, 1, skin); if (i === 1) { q.px(x - 2, 10, 1, 3, blk); q.px(x + 2, 10, 1, 3, blk); q.px(x - 1, 14, 1, 1, '#fff'); q.px(x + 1, 14, 1, 1, '#fff'); } if (i === 0 || i === 3) q.px(x - 2, 11, 5, 2, i ? '#5b3a22' : blk); if (i === 3) q.px(x - 2, 14, 5, 1, '#1f8a4c'); }); head(q, 'JUSTICE', 1, wht, red); },
    tmnt: q => { q.px(0, 0, W, H, '#2e2440'); for (let i = 0; i < 6; i++) q.px(i * 5, 8 + i * 3 % 7, 4, 22, i % 2 ? '#3d3155' : '#372b4c'); [[8, 14, '#2f6fd0'], [20, 14, '#e8761e'], [7, 24, red], [20, 24, '#8a45b8']].forEach(([x, y, c]) => { q.ell(x, y, 6, 5, P.k); q.ell(x, y, 5, 4, '#5fae3c'); q.px(x - 5, y - 2, 11, 3, c); q.px(x - 3, y - 2, 2, 2, '#fff'); q.px(x + 2, y - 2, 2, 2, '#fff'); q.px(x - 2, y + 3, 5, 1, '#2c5f1e'); q.px(x - 3, y - 4, 4, 1, '#8fd663'); }); head(q, 'TMNT', 1, '#7ee04a'); },
    ben: q => { rays(q, '#1c7a2e', '#125a20', 14, 19); q.ell(14, 19, 10, 9, P.k); q.ell(14, 19, 9, 8, '#c9d0d6'); q.ell(14, 19, 7, 7, '#1c1f26'); q.poly([[9, 13], [20, 13], [15, 19], [20, 25], [9, 25], [13, 19]], '#5bf04a'); q.px(11, 14, 6, 1, '#d4ffc4'); for (const [a, b] of [[5, 19], [23, 19], [14, 11], [14, 27]]) q.px(a, b, 1, 1, '#5bf04a'); head(q, 'BEN 10', 1, wht, '#101418'); },
    phineas: q => { q.px(0, 0, W, 20, '#7fd0f0'); q.px(0, 20, W, 10, '#6cc04a'); q.ell(23, 11, 3, 3, '#fff2a0'); q.poly([[2, 11], [13, 17], [3, 24]], P.k); q.poly([[3, 12], [12, 17], [4, 23]], skin); q.poly([[2, 11], [1, 8], [5, 9], [7, 7], [7, 13], [3, 13]], '#e2561c'); q.ell(6, 15, 1, 1, '#fff'); q.px(6, 15, 1, 1, '#1d4fae'); q.poly([[3, 23], [8, 21], [9, 30], [2, 30]], '#f08a24'); q.px(3, 25, 6, 1, wht); q.px(16, 12, 8, 12, P.k); q.px(17, 13, 6, 11, '#f6cfa2'); q.px(15, 9, 9, 4, '#2f9a48'); q.px(16, 8, 2, 2, '#2f9a48'); q.px(20, 7, 2, 2, '#2f9a48'); q.px(17, 14, 2, 2, '#fff'); q.px(21, 13, 2, 2, '#fff'); q.px(18, 15, 1, 1, blk); q.px(21, 14, 1, 1, blk); q.px(16, 23, 8, 7, '#e9e2c2'); q.px(16, 27, 8, 3, '#7b4aa0'); head(q, 'PHINEAS', 1, wht, '#e2561c'); },
    dino: q => { rays(q, '#e08a24', '#c8641c', 14, 26); const T = [[27, 30], [27, 10], [23, 8], [17, 8], [9, 12], [9, 16], [18, 17], [11, 20], [13, 23], [19, 23], [18, 30]]; grow(T, P.k, q); q.poly(T, '#4f8a3a'); q.poly([[27, 30], [27, 14], [23, 18], [22, 30]], '#35652a'); q.line(11, 12, 18, 9, '#8cc46a'); q.px(18, 10, 3, 3, yel); q.px(19, 11, 1, 2, blk); for (const x of [10, 13, 16]) { q.px(x, 16, 1, 2, wht); q.px(x + 2, 19, 1, 1, wht); } helm(q, 6, 23, red, wht); head(q, 'DINO', 1, wht, '#7a1c14'); },
    ninja: q => { q.px(0, 0, W, H, '#28406e'); for (const [x, y, w] of [[0, 10, 14], [10, 13, 18], [2, 16, 12]]) { q.px(x, y, w, 3, '#5a78ac'); q.px(x + 2, y - 1, w - 5, 1, '#7f9ccb'); } q.line(21, 7, 17, 14, '#fff6a8', 2); q.line(17, 14, 21, 14, '#fff6a8', 2); q.line(21, 14, 17, 21, '#fff6a8', 2); helm(q, 5, 21, yel, blk); helm(q, 23, 21, '#2f7fd8', wht); helm(q, 14, 20, red, blk); head(q, 'NINJA', 1, '#fff6a8', '#141c38'); },
    gadget: q => { q.px(0, 0, W, H, '#e6c56a'); q.poly([[0, 30], [0, 22], [28, 12], [28, 30]], '#c99f45'); q.poly([[7, 30], [8, 22], [13, 19], [19, 22], [21, 30]], '#8d7f6b'); q.px(13, 20, 2, 10, '#5f5445'); q.px(12, 20, 4, 2, '#3a62b0'); q.ell(14, 17, 4, 4, skin); q.px(12, 16, 1, 1, blk); q.px(16, 16, 1, 1, blk); q.px(12, 19, 5, 1, '#8b4a38'); q.px(8, 13, 13, 2, '#6d6152'); q.px(10, 9, 9, 4, '#8d7f6b'); q.px(10, 12, 9, 1, '#3a3228'); q.line(18, 9, 22, 11, '#8a93a0'); q.line(22, 11, 24, 18, '#8a93a0'); q.px(22, 18, 5, 2, wht); q.ell(24, 21, 2, 2, red); head(q, 'GADGET', 1, wht, '#3f6b8c'); },
    eon: q => { rays(q, '#d8e6f2', '#a9c6de', 10, 18); q.poly([[4, 30], [5, 22], [12, 21], [15, 30]], '#c8232c'); q.ell(9, 17, 4, 4, skin); q.poly([[4, 16], [3, 11], [7, 12], [9, 9], [12, 12], [15, 12], [13, 16]], '#3a2a24'); q.px(8, 17, 1, 2, blk); q.px(11, 17, 1, 2, blk); q.poly([[12, 23], [17, 18], [19, 24], [14, 27]], '#5b6472'); q.ell(21, 19, 6, 6, P.k); q.ell(21, 19, 5, 5, '#8f9bab'); q.px(18, 15, 5, 1, '#dfe7ef'); for (const y of [17, 19, 21]) q.px(18, y, 7, 1, '#59636f'); q.ell(21, 23, 1, 1, '#4fd8ff'); head(q, 'EON KID', 1, wht, '#1c2a44'); },
    friends: q => { q.px(0, 0, W, H, '#8a6bb8'); q.px(0, 25, W, 5, '#5c3f2a'); q.px(6, 9, 16, 21, P.k); q.px(7, 10, 14, 20, '#6b4a9c'); q.px(8, 11, 12, 1, '#a287cc'); for (const y of [13, 22]) { q.px(9, y, 4, 6, '#573a85'); q.px(15, y, 4, 6, '#573a85'); } q.px(10, 12, 8, 9, '#8a5f12'); q.px(11, 13, 6, 7, yel); q.px(12, 14, 4, 5, '#6b4a9c'); q.px(14, 16, 1, 1, '#fff'); q.px(19, 20, 1, 2, yel); q.px(24, 14, 3, 11, '#2f8f86'); for (const [x, c] of [[2, red], [4, '#2f7fd8'], [23, yel], [25, red]]) q.px(x, 9, 1, 1, c); head(q, 'FRIENDS', 1, wht, blk); },
    bbt: q => { q.px(0, 0, W, H, '#14234a'); for (let i = 0; i < 26; i++) q.px(i * 11 % W, 8 + i * 7 % 20, 1, 1, i % 3 ? '#4e6cae' : '#fff'); const E = (t, c) => { for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36, x = Math.cos(a) * 11.5, y = Math.sin(a) * 3.8; q.px(14 + x * Math.cos(t) - y * Math.sin(t), 18.5 + x * Math.sin(t) + y * Math.cos(t), 1, 1, c); } }; E(0, '#ff8a3a'); E(1.05, '#5fd0f0'); E(-1.05, '#7ee04a'); q.ell(14, 18, 3, 3, P.k); q.ell(14, 18, 2, 2, red); q.px(13, 17, 1, 1, '#ffb0a8'); for (const [x, y] of [[25, 18], [8, 9], [8, 28]]) q.px(x - 1, y - 1, 2, 2, '#fff'); head(q, 'BBT', 1, yel, '#0b1530'); },
    himym: q => { q.px(0, 0, W, H, '#28406e'); for (let i = 0; i < 24; i++) q.px(i * 9 % W, 8 + i * 13 % 21, 1, 2, '#6d8fc4'); q.px(0, 27, W, 3, '#1a2a4c'); const U = [[3, 19], [5, 14], [9, 11], [14, 9], [19, 11], [23, 14], [25, 19], [21, 18], [18, 19], [14, 18], [10, 19], [7, 18]]; grow(U, P.k, q); q.poly(U, yel); q.poly([[3, 19], [5, 14], [9, 11], [12, 10], [8, 18]], '#ffe684'); q.line(14, 9, 10, 18, '#b8860f'); q.line(14, 9, 18, 18, '#b8860f'); q.px(14, 18, 1, 9, wht); q.px(12, 26, 3, 1, wht); q.px(12, 25, 1, 1, wht); q.ell(22, 25, 3, 3, '#5aa0f0'); q.ell(22, 25, 1, 1, '#28406e'); q.line(20, 23, 17, 22, '#5aa0f0'); head(q, 'HIMYM', 1, yel, blk); },
    office: q => { q.px(0, 0, W, 22, '#cfd6d8'); for (let x = 1; x < W; x += 4) q.px(x, 8, 2, 12, '#b4bec2'); q.px(0, 22, W, 8, '#8a6238'); q.px(0, 22, W, 1, '#b98a55'); q.px(3, 24, 18, 2, '#fff'); const J = [[4, 24], [6, 14], [8, 12], [16, 12], [18, 14], [20, 24]]; grow(J, P.k, q); q.poly(J, '#efbe2e'); q.poly([[7, 20], [15, 16], [17, 18], [17, 21], [7, 22]], '#4a3a1c'); q.px(9, 19, 5, 1, '#8b6f34'); q.line(6, 22, 8, 13, '#fff0a0'); q.px(22, 18, 5, 7, P.k); q.px(23, 19, 3, 5, '#fff'); q.px(27, 20, 1, 3, P.k); head(q, 'OFFICE', 1, wht, '#2c3440'); },
    parks: q => { q.px(0, 0, W, 18, '#8fd0ea'); q.ell(23, 11, 3, 3, '#fff0a0'); q.poly([[0, 30], [0, 18], [10, 14], [20, 18], [28, 15], [28, 30]], '#4f9a45'); q.poly([[0, 30], [0, 24], [28, 20], [28, 30]], '#3a7d38'); q.px(3, 14, 2, 8, '#6a4528'); q.ell(4, 12, 3, 3, '#2f6b34'); const c = '#e6dccb'; q.poly([[7, 20], [18, 20], [19, 25], [7, 25]], P.k); q.px(8, 20, 10, 5, c); q.px(8, 25, 2, 4, c); q.px(16, 25, 2, 4, c); q.px(11, 25, 1, 3, '#a99a86'); q.poly([[16, 21], [19, 14], [22, 14], [25, 18], [23, 20], [20, 19], [19, 23]], c); q.poly([[15, 21], [17, 14], [20, 12], [20, 15], [18, 21]], '#c9954a'); q.px(21, 16, 1, 1, blk); q.px(6, 20, 2, 6, '#c9954a'); q.px(11, 21, 4, 2, '#a8744a'); head(q, 'PARKS', 1, yel, '#1f5130'); },
    sunny: q => { rays(q, '#ffd75a', '#ffc12e', 14, 13); q.ell(14, 14, 5, 5, '#fff3b8'); q.px(0, 20, W, 10, '#5d7f9c'); for (const [x, h] of [[1, 6], [6, 9], [10, 5], [20, 8], [24, 5]]) q.px(x, 20 - h, 3, h, '#3f5a78'); q.px(5, 17, 18, 12, P.k); q.px(6, 18, 16, 10, '#14613a'); q.tiny('PUB', 9, 19, yel); q.px(12, 25, 2, 2, '#7be08c'); q.px(14, 25, 2, 2, '#7be08c'); q.px(13, 24, 2, 1, '#7be08c'); q.px(14, 27, 1, 1, '#7be08c'); head(q, 'SUNNY', 1, wht, '#1f3d5c'); },
    modern: q => { q.px(0, 0, W, H, '#b8d4c6'); q.px(2, 9, 24, 19, P.k); q.px(3, 10, 22, 17, wht); q.px(5, 12, 18, 13, '#6f8fa8'); [[7, 17, '#3a2a24', '#c8232c'], [11, 15, '#c9954a', '#2f7fd8'], [15, 16, '#e8e2d6', '#4f8a3a'], [19, 15, '#14151d', '#e2ae35'], [21, 19, '#5b3a22', '#a05ab0']].forEach(([x, y, h, s]) => { q.px(x - 1, y + 3, 4, 26 - y - 4, s); q.px(x, y, 2, 3, skin); q.px(x, y - 1, 2, 1, h); q.px(x - 1, y - 1, 1, 3, h); }); q.px(3, 25, 22, 2, wht); head(q, 'MODERN', 1, blk, '#f2efe6'); },
    middle: q => { for (let y = 0; y < 18; y++) q.px(0, y, W, 1, y < 11 ? '#f0b060' : '#f6cf86'); q.ell(20, 17, 4, 4, '#fff0b8'); q.px(0, 18, W, 12, '#b98f2c'); for (let i = 0; i < 40; i++) q.px(i * 7 % W, 19 + i * 5 % 11, 1, 2, i % 2 ? '#e0b848' : '#8a6a1c'); q.poly([[13, 18], [15, 18], [21, 30], [6, 30]], '#4a4d57'); for (const [y, h] of [[20, 1], [23, 2], [27, 3]]) q.px(14, y, 1, h, yel); q.px(3, 12, 7, 6, wht); q.poly([[2, 12], [6, 8], [11, 12]], '#8c3a2a'); q.px(6, 15, 2, 3, '#5b3a22'); q.px(4, 13, 1, 2, '#6f8fa8'); head(q, 'MIDDLE', 1, wht, '#7a3f1c'); },
  };
  const [top, low] = [[['batman', 'league', 'tmnt', 'ben', 'phineas'], ['dino', 'ninja', 'gadget', 'eon']], [['friends', 'bbt', 'himym', 'office'], ['parks', 'sunny', 'modern', 'middle']]][set];
  const row = (L, y) => L.forEach((n, i) => book(n, X + (L.length > 4 ? 4 + i * 29 : 8 + i * 36), y, '#fff', A[n]));
  // the rack: two wooden ledges with a lip
  k.box(X, Y - 66, 3, 66, P.woodDD, P.wood); k.box(X + 147, Y - 66, 3, 66, P.woodDD, P.wood);
row(top, Y - 66); k.box(X, Y - 36, 150, 4, P.wood, '#e0a868', P.woodDD);
  row(low, Y - 32); k.box(X, Y - 3, 150, 3, P.wood, '#e0a868', P.woodDD);
};

// ---- a hammer nobody can lift, and the light over the city
Object.assign(REAL, {
  // head up, strap down, on a small stone block. 38 x 46
  hammer(k, X, Y) {
    const { px, box } = k, cx = X + 19; box(X + 8, Y - 5, 22, 5, '#4a4f5c', '#7d8494', '#262a34'); px(cx - 4, Y - 28, 8, 24, P.k); px(cx - 3, Y - 28, 6, 23, '#7a4a30'); for (let i = 0; i < 6; i++) { k.line(cx - 3, Y - 26 + i * 4, cx + 2, Y - 24 + i * 4, '#4c2a19'); px(cx - 3, Y - 27 + i * 4, 1, 2, '#a86f4c'); } px(cx - 4, Y - 8, 8, 3, P.k); px(cx - 3, Y - 8, 6, 2, '#aeb6c2');
    const T = Y - 46; k.poly([[X + 5, T], [X + 33, T], [X + 37, T + 4], [X + 37, T + 15], [X + 33, T + 19], [X + 5, T + 19], [X + 1, T + 15], [X + 1, T + 4]], P.k);
    k.poly([[X + 6, T + 1], [X + 32, T + 1], [X + 36, T + 5], [X + 36, T + 14], [X + 32, T + 18], [X + 6, T + 18], [X + 2, T + 14], [X + 2, T + 5]], '#7f8794'); px(X + 6, T + 1, 26, 2, '#c3cad4'); px(X + 6, T + 15, 26, 3, '#4e5563'); px(X + 2, T + 5, 3, 9, '#a6aebb'); px(X + 33, T + 5, 3, 9, '#5a6170'); px(X + 6, T + 3, 1, 12, '#5a6170'); px(X + 31, T + 3, 1, 12, '#5a6170');
    for (const [a, b, c, d] of [[14, 13, 19, 5], [19, 5, 24, 13], [13, 11, 25, 11], [15, 6, 19, 14], [23, 6, 19, 14], [16, 5, 22, 5]]) k.line(X + a, T + b, X + c, T + d, '#474e5b'); px(X + 9, T + 6, 2, 1, '#aeb6c2'); px(X + 27, T + 12, 2, 1, '#aeb6c2');
  },
  // the light: a pale disc on the clouds with the bat cut out of it, thrown from a roof
  // the wind dancer, an original: long white braid, plum robe, a paper fan, balanced on a cloud. 50 x 56, feet at Y + 56
  dancer(k, X, Y) {
    const V = '#5b3a86', VD = '#3f2763', M = '#bfe6df', skin = '#b97f5a', hair = '#eceef5', gold = '#e0b04a';
    k.ell(X + 24, Y + 52, 14, 4, P.k); k.ell(X + 24, Y + 52, 13, 3, '#dfe9f2'); k.ell(X + 16, Y + 50, 6, 4, P.k); k.ell(X + 16, Y + 50, 5, 3, '#f4f8fc'); k.ell(X + 31, Y + 50, 7, 4, P.k); k.ell(X + 31, Y + 50, 6, 3, '#f4f8fc'); k.px(X + 13, Y + 53, 23, 1, '#a9bccd');
    // the long sash, caught by the wind behind
    const S = [[22, 30], [13, 33], [6, 29], [2, 33], [0, 40]]; for (let i = 1; i < S.length; i++) k.line(X + S[i - 1][0], Y + S[i - 1][1], X + S[i][0], Y + S[i][1], P.k, 5); for (let i = 1; i < S.length; i++) k.line(X + S[i - 1][0], Y + S[i - 1][1], X + S[i][0], Y + S[i][1], M, 3);
    figure(k, X, Y, 50, 52, [
      [20, 9, 12, 12, 2.6, 2.3, hair], [12, 12, 7, 18, 2.3, 2, hair], [7, 18, 8, 24, 2, 1.3, hair],
      [22, 21, 14, 17, 2.8, 2.6, V], [14, 17, 11, 9, 2.4, 1.9, skin],
      [25, 33, 24, 41, 4, 3, VD], [24, 41, 24, 47, 2.6, 2, skin], [24, 47.6, 26, 48, 2, 1.6, gold],
      [27, 32, 36, 32, 4.4, 3.6, V], [36, 33, 33, 40, 2.7, 2, skin], [33, 41, 35, 42, 2, 1.5, gold],
      [24, 20, 25, 31, 5, 4.6, V], [25, 30, 25, 34, 5.6, 6.4, V],
      [27, 21, 35, 21, 2.8, 2.5, V], [35, 21, 41, 17, 2.2, 1.8, skin],
      [21, 11, 21, 14, 4.4, 3, hair], [25.5, 11, 25.5, 12, 5.4, 5, skin], [21.5, 8, 27, 7, 3.8, 2, hair], [19, 4, 19, 3.6, 2.9, 2.6, hair],
    ], q => { q.line(22, 17, 27, 25, gold); q.line(27, 17, 23, 22, M); q.px(20, 28, 10, 2, gold); q.px(27, 11, 1, 2, '#20202c'); q.px(24, 11, 1, 2, '#20202c'); q.px(27, 14, 2, 1, '#7c3b2b'); q.px(20, 6, 3, 1, gold); q.line(21, 9, 26, 7, '#aeb4cc'); q.line(20, 11, 21, 14, '#aeb4cc'); for (const [a, b] of [[15, 10], [11, 12], [8, 16], [6, 20]]) q.line(a, b, a + 2, b + 2, '#9aa1bd'); q.px(20, 36, 11, 1, gold); });
    // open paper fan
    const F = [[41, 16], [36, 6], [41, 3], [46, 4], [49, 9]].map(([a, b]) => [X + a, Y + b]); grow(F, P.k, k); k.poly(F, '#f3ead2'); for (const [a, b] of [[37, 7], [41, 4], [45, 5], [48, 9]]) k.line(X + 41, Y + 15, X + a, Y + b, '#c0503f'); k.line(X + 38, Y + 9, X + 45, Y + 8, '#7fb9b4');
  },
  batSignal(k, cx, cy, r, fx, fy) {
    const { poly, ell } = k; poly([[fx - 3, fy], [cx - r * .62, cy + r * .8], [cx + r * .85, cy - r * .5], [fx + 3, fy]], 'rgba(255,246,206,.26)'); poly([[fx - 1, fy], [cx - r * .2, cy + r * .7], [cx + r * .6, cy - r * .1], [fx + 2, fy]], 'rgba(255,250,226,.34)');
    ell(cx, cy, r + 7, r + 7, 'rgba(255,240,180,.14)'); ell(cx, cy, r + 4, r + 4, 'rgba(255,242,190,.24)'); ell(cx, cy, r + 2, r + 2, 'rgba(255,246,210,.5)'); ell(cx, cy, r, r, '#fff0a8'); ell(cx, cy, r - 1, r - 1, '#fffbe2'); ell(cx, cy, r - 5, r - 5, '#fffef6');
    const f = r / 25, H = [[0, -5], [1.4, -5], [2.6, -9], [4, -4.6], [7, -4], [8, -8], [10, -12.5], [15, -11], [18.6, -5], [19.4, 0], [18.4, 6], [15.6, 10.6], [14.4, 6.6], [11, 5], [8.6, 9], [6.4, 6], [3.4, 7], [0, 14]]; poly([...H, ...H.slice().reverse().map(([a, b]) => [-a, b])].map(([a, b]) => [cx + .5 + a * f, cy + .5 + b * f]), '#3f4d78');
  },
});
