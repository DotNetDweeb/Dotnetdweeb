// The desk, drawn in code at low resolution. No image files.
// World coordinates: the main view is 0..640 by 0..360. Extra wall and floor
// surround it so tall phones and wide monitors never run out of room.
const WORLD = { x: -80, y: -250, w: 934, h: 790 };

const P = {
  k: '#17191f', wall: '#5b8279', wall2: '#557a72', rail: '#7a9a8c', wains: '#3f625e', wains2: '#385853',
  wood: '#b9733f', woodL: '#d08d52', woodD: '#8f5530', woodDD: '#6b3d25', metal: '#8b929c', metalD: '#5a616d', metalL: '#c3c8cc',
  cream: '#f1e4c3', paper: '#e6d3a3', red: '#c8342f', redD: '#8e2328', redL: '#e8604c', blue: '#2f5aa8', blueD: '#213c78', blueL: '#5f8fd6',
  yel: '#f0bf3c', yelD: '#c08a26', skin: '#e6ac7e', skinD: '#c48559', white: '#f2efe6', grey: '#747b86', greyD: '#4b515c',
  org: '#e27a2b', green: '#4f8b4a', greenD: '#33613a', black: '#22252e', black2: '#30343f', gold: '#e4b23f', goldD: '#a8752a', brown: '#70452b', brownL: '#935f3b',
};

/* ---------- small drawing kit ---------- */
function kit(ctx) {
  const px = (x, y, w = 1, h = 1, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ell = (cx, cy, rx, ry, c) => {
    ctx.fillStyle = c;
    for (let y = -Math.floor(ry); y <= ry; y++) {
      const hw = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.35)) ** 2)) + 0.3);
      ctx.fillRect(cx - hw, cy + y, hw * 2 + 1, 1);
    }
  };
  const line = (x0, y0, x1, y1, c, t = 1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    ctx.fillStyle = c;
    for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t);
  };
  const poly = (pts, c) => {
    ctx.fillStyle = c;
    const ys = pts.map(p => p[1]), a = Math.floor(Math.min(...ys)), b = Math.ceil(Math.max(...ys));
    for (let y = a; y < b; y++) {
      const xs = [];
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        if ((p[1] <= y + .5) !== (q[1] <= y + .5)) xs.push(p[0] + (y + .5 - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
      });
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) ctx.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1);
    }
  };
  // A box with a dark outline, a light top edge and a shaded right side
  const box = (x, y, w, h, c, hi, lo, out = P.k) => {
    px(x, y, w, h, out); px(x + 1, y + 1, w - 2, h - 2, c);
    if (hi) px(x + 1, y + 1, w - 2, 1, hi);
    if (lo) { px(x + w - 2, y + 1, 1, h - 2, lo); px(x + 1, y + h - 2, w - 2, 1, lo); }
  };
  const tiny = (s, x, y, c) => {
    ctx.fillStyle = c;
    for (const ch of String(s).toUpperCase()) {
      const g = TINY[ch];
      if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(x + i % 3, y + Math.floor(i / 3), 1, 1);
      x += 4;
    }
  };
  return { ctx, px, ell, line, poly, box, tiny };
}

const TINY = {};
('A010101111101101 B110101110101110 C011100100100011 D110101101101110 E111100110100111 F111100110100100 G011100101101011 H101101111101101 ' +
 'I111010010010111 J001001001101010 K101101110101101 L100100100100111 M101111111101101 N110101101101101 O010101101101010 P110101110100100 ' +
 'Q010101101111011 R110101110101101 S011100010001110 T111010010010010 U101101101101111 V101101101101010 W101101111111101 X101101010101101 ' +
 'Y101101010010010 Z111001010100111 0111101101101111 1010110010010111 2110001010100111 3110001010001110 4101101111001001 5111100110001110 ' +
 '6011100111101111 7111001010010010 8111101111101111 9111101111001110 .000000000000010 /001001010100100 -000000111000000 !010010010000010 ,000000000010100')
  .split(' ').forEach(t => { TINY[t[0]] = t.slice(1); });

/* ---------- sprites: left halves, mirrored ---------- */
const SPR = {
  // A runner in a mint tracksuit and flying goggles
  runner: { map: { M: '#46b394', m: '#2f8170', L: '#86dcc0', S: P.skin, s: P.skinD, B: '#4c2f22', Y: P.org, G: '#d9eef2', K: '#1c2430', W: '#f6f1e2' }, rows: [
    '...BBBBB', '..BBBBBB', '.BBBBBBB', '.BBBBBBB', '.YYYYYYY', '.YGGGYYG', '.YGKGYGG', '.BYGGYSS', '..SSSSSS', '..SSSsss', '...sSSSS',
    '..YYYYYY', '.MMYYYYY', '.MLMMMWW', '.MM.MMWW', '.mM.MMMW', '.mM.MMMW', '.SS.mMMW', '.SS.KKKK', '....KKKK', '...KKKK.', '...KKK..', '...KKK..', '...WWW..', '...YYY..', '..YYYY..'] },
};
function sprite(k, name, x, y, flip) {
  const s = SPR[name], H = s.rows.length;
  const at = (c, r) => { if (r < 0 || r >= H) return null; const w = s.rows[r].length; const cc = c < w ? c : 2 * w - 1 - c; const ch = s.rows[r][cc]; return ch && ch !== '.' ? ch : null; };
  const W = s.rows[0].length * 2;
  for (let r = -1; r <= H; r++) for (let c = -1; c <= W; c++) {
    const ch = c >= 0 && c < W ? at(c, r) : null, Y = flip ? H - 1 - r : r;
    if (ch) k.px(x + c, y + Y, 1, 1, s.map[ch]);
    else if ((c > 0 && c <= W && at(c - 1, r)) || (c < W - 1 && c >= -1 && at(c + 1, r)) || (c >= 0 && c < W && (at(c, r - 1) || at(c, r + 1)))) k.px(x + c, y + Y, 1, 1, P.k);
  }
}

/* ---------- everything the lamp lights ---------- */
function drawWall(ctx) {
  const k = kit(ctx), { px, ell, line, poly, box, tiny } = k;
  const X0 = WORLD.x, X1 = WORLD.x + WORLD.w;

  // wall: wide painted stripes, picture rail, panelling
  px(X0, WORLD.y, WORLD.w, 500, P.wall);
  for (let x = X0; x < X1; x += 20) px(x, WORLD.y, 10, 500, P.wall2);
  for (let i = 0; i < 390; i++) { const x = X0 + (i * 211) % 934, y = WORLD.y + (i * 97) % 410; px(x, y, 2 + i % 3, 1, i % 2 ? '#628a80' : '#527268'); }
  px(X0, 168, WORLD.w, 70, P.wains); px(X0, 164, WORLD.w, 4, P.rail); px(X0, 168, WORLD.w, 1, P.k);
  for (let x = X0; x < X1; x += 40) { px(x, 169, 1, 66, P.wains2); px(x + 1, 169, 1, 66, '#4a706b'); }
  px(316, -177, 9, 9, P.k); px(317, -176, 7, 7, P.metalD); // the shield's hook
  px(X0, -104, WORLD.w, 3, P.rail); px(X0, -101, WORLD.w, 1, '#456761');

}

/* ---------- everything that stands in front of the wall ---------- */
function drawRoom(ctx, SITE) {
  const k = kit(ctx), { px, ell, line, poly, box, tiny } = k;
  const X0 = WORLD.x, X1 = WORLD.x + WORLD.w;

  // prayer flags
  const fc = ['#3f6fb5', '#eae6d8', '#c8443a', '#4f8b4a', '#e3b13e'];
  for (const [a, b, sag, y0] of [[-80, 320, 16, -100], [320, 720, 16, -100], [720, 1120, 16, -100]]) {
    let last = null;
    for (let x = a; x <= Math.min(b, X1); x++) { const t = (x - a) / (b - a), y = Math.round(y0 + sag * 4 * t * (1 - t)); px(x, y, 1, 1, '#d9cba4'); last = y; if ((x - a) % 17 === 4) { const c = fc[Math.floor((x - a) / 17) % 5]; const n = 8 + (x * 7 % 3); px(x, y + 1, 12, n, c); px(x + 9, y + 1, 1, n, 'rgba(0,0,0,.18)'); px(x + 2, y + 4, 6, 1, 'rgba(0,0,0,.25)'); px(x + 2, y + 6, 5, 1, 'rgba(0,0,0,.2)'); } }
  }

  // window frame (the view itself is animated separately)
  box(20, 24, 132, 128, P.woodL, '#e4a86c', P.woodD); box(26, 30, 120, 116, P.woodD); px(27, 31, 118, 114, '#0d1420');
  box(14, 150, 144, 7, P.woodL, '#e4a86c', P.woodD); px(18, 157, 136, 2, '#304c49');
  // cape on a hook, far left; tall plant, far right
  for (const [a, b, c] of [[650, 110, 1], [668, 92, 0], [688, 104, 1], [706, 128, 0], [640, 146, 0], [712, 158, 1]]) { line(676, 236, a, b, P.greenD, 2); ell(a, b, 9, 5, P.k); ell(a, b, 8, 4, c ? P.green : P.greenD); line(a - 6, b + 1, a + 6, b - 1, '#79ad63'); }


  // wanted poster
  box(160, 96, 30, 44, P.paper, null, '#c3ab74', '#5a4426'); tiny('WANTED', 164, 99, '#4b2f1c'); px(164, 106, 22, 19, '#b9c3b0');
  ell(175, 114, 5, 6, '#6b4028'); ell(175, 116, 4, 4, P.skin); px(171, 109, 9, 3, '#33231c'); px(171, 115, 4, 3, P.k); px(176, 115, 4, 3, P.k); px(172, 116, 2, 1, '#dff'); px(177, 116, 2, 1, '#dff'); px(173, 119, 5, 1, '#7c3b2b'); px(168, 122, 15, 3, P.black);
  tiny('DWEEB', 166, 127, '#4b2f1c'); tiny('40,400', 164, 133, '#4b2f1c'); px(174, 94, 3, 3, P.red);

  // the long top shelf
  px(-68, -12, 778, 3, '#3d5e58'); box(-70, -18, 780, 6, P.wood, P.woodL, P.woodDD); for (let x = -66; x < 700; x += 34) px(x, -15, 12, 1, P.woodD); for (const x of [-30, 150, 330, 510, 680]) { px(x, -12, 5, 9, P.k); px(x + 1, -12, 3, 8, P.metalD); }
  const up = (t, x, y, c) => { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); tiny(t, 0, 0, c); ctx.restore(); };
  REAL.covers(k, -48, -18); // childhood shows as comic covers
  // radio
  box(112, -48, 46, 30, P.red, P.redL, P.redD); px(118, -54, 34, 2, P.k); px(118, -54, 2, 6, P.k); px(150, -54, 2, 6, P.k); line(152, -49, 164, -68, P.metalL); for (const x of [122, 148]) { ell(x, -31, 8, 8, P.k); ell(x, -31, 7, 7, P.black2); ell(x, -31, 4, 4, P.greyD); ell(x, -31, 1, 1, P.metalL); } box(130, -37, 11, 9, P.cream); px(132, -34, 2, 2, P.k); px(137, -34, 2, 2, P.k); px(116, -45, 38, 4, '#efe2bd'); for (let x = 118; x < 152; x += 4) px(x, -44, 1, 2, P.k); px(139, -45, 1, 4, P.red); for (let i = 0; i < 4; i++) px(130 + i * 3, -25, 2, 3, P.metalL);
  REAL.shelf(k, SITE.shelf);
  // television
  line(300, -58, 288, -74, P.metalL); line(302, -58, 316, -76, P.metalL); box(276, -60, 56, 42, P.brownL, '#b9784c', P.brown); box(280, -56, 38, 33, P.k); px(281, -55, 36, 31, '#22303a'); ell(325, -50, 3, 3, P.k); ell(325, -50, 2, 2, P.gold); ell(325, -41, 3, 3, P.k); ell(325, -41, 2, 2, P.metalL); for (let y = -34; y < -23; y += 3) px(322, y, 7, 1, P.k);
  REAL.aegis2(k, 350, -18); REAL.dancer(k, 409, -74);
  REAL.covers(k, 556, -18, 1); REAL.trophyFrame(k, -58, -240, 'GENSAN 2026'); REAL.trophyFrame(k, 525, -240, 'LUSAIL 2022'); // the shield hangs between them, its middle at 336, -173, 127 from each

  // shelves
  for (const [x, w] of [[158, 162], [360, 144]]) { px(x + 2, 92, w - 2, 3, '#3d5e58'); box(x, 86, w, 6, P.wood, P.woodL, P.woodDD); for (const b of [x + 12, x + w - 16]) { px(b, 92, 4, 7, P.k); px(b + 1, 92, 2, 6, P.metalD); } }


  REAL.web(k); small(k, [442, 38, 36, 49], q => REAL.hollow(q, 445, 87));
  // wall clock case (hands are live)
  ell(340, 52, 13, 13, P.k); ell(340, 52, 12, 12, P.red); ell(340, 52, 10, 10, P.white); for (let i = 0; i < 12; i++) px(340 + Math.sin(i * Math.PI / 6) * 8.4, 52 - Math.cos(i * Math.PI / 6) * 8.4, 1, 1, i % 3 ? '#9b9786' : P.k);


  // right wall: a journey map, blade pegs, jersey
  box(520, 18, 102, 66, P.woodD, P.wood, P.woodDD); px(524, 22, 94, 58, P.paper); for (const [x, y, w] of [[526, 24, 12], [590, 70, 24], [528, 74, 14], [604, 26, 11]]) px(x, y, w, 2, '#d3bd85');
  const ink = '#6a4a2c'; for (const [x, y] of [[548, 32], [555, 30], [562, 34], [569, 31], [576, 35], [552, 38], [566, 39]]) { line(x - 4, y + 6, x, y, ink); line(x, y, x + 4, y + 6, ink); px(x + 1, y + 3, 1, 3, ink); }
  let pp = [530, 44]; for (const q of [[540, 48], [550, 50], [562, 47], [574, 52], [586, 58], [600, 60]]) { const n = 5; for (let i = 0; i < n; i += 2) { const t = i / n; px(pp[0] + (q[0] - pp[0]) * t, pp[1] + (q[1] - pp[1]) * t, 2, 1, P.red); } pp = q; }
  line(536, 66, 552, 60, '#54809a'); line(552, 60, 570, 64, '#54809a'); line(570, 64, 584, 74, '#54809a'); for (const [x, y] of [[534, 58], [539, 60], [543, 57], [590, 40], [595, 43], [600, 40]]) { ell(x, y, 2, 2, '#718a55'); px(x, y + 2, 1, 2, ink); }
  ell(530, 43, 2, 2, ink); px(529, 43, 3, 2, '#4f8b4a'); line(600, 52, 606, 58, P.red, 2); line(606, 52, 600, 58, P.red, 2); tiny('SHIRE', 526, 34, ink); tiny('MORDOR', 591, 63, P.redD); tiny('MIDDLE EARTH', 545, 24, ink);
  // sword
  px(536, 98, 3, 4, P.k); px(604, 98, 3, 4, P.k);
  poly([[546, 92], [612, 92], [619, 95], [612, 98], [546, 98]], P.k); poly([[547, 93], [612, 93], [616, 95], [612, 97], [547, 97]], P.metalL); px(547, 95, 64, 1, P.metal); px(547, 93, 62, 1, '#edf1ef');
  poly([[541, 88], [546, 90], [546, 100], [541, 102], [543, 95]], P.k); px(543, 91, 2, 8, P.gold); px(527, 93, 15, 5, P.k); px(528, 94, 14, 3, P.brown); for (let x = 529; x < 541; x += 3) px(x, 94, 1, 3, P.gold); ell(525, 95, 2, 2, P.k); px(524, 94, 3, 3, P.gold);

  // ---------- desk ----------
  px(X0, 236, WORLD.w, 56, P.wood);
  for (const [y, c] of [[237, P.woodL], [250, P.woodD], [268, P.woodD]]) px(X0, y, WORLD.w, 1, c);
  for (let i = 0; i < 170; i++) { const x = X0 + (i * 137) % 910, y = 239 + (i * 53) % 48; px(x, y, 6 + i * 7 % 22, 1, i % 3 ? '#ad6939' : '#c67f48'); }
  px(X0, 236, WORLD.w, 1, P.k); px(X0, 288, WORLD.w, 7, P.woodL); px(X0, 288, WORLD.w, 1, '#e4a86c'); px(X0, 294, WORLD.w, 1, P.k);
  // under the desk
  px(X0, 295, WORLD.w, 77, '#34524e'); for (let x = X0; x < X1; x += 40) { px(x, 306, 1, 56, '#25403c'); px(x + 1, 306, 1, 56, '#416460'); }
  for (const [y, h, c] of [[295, 17, .34], [295, 11, .3], [295, 5, .3]]) px(X0, y, WORLD.w, h, `rgba(10,14,20,${c})`);
  px(X0, 361, WORLD.w, 11, '#7c573c'); px(X0, 361, WORLD.w, 1, '#a37a55'); px(X0, 363, WORLD.w, 1, '#593b28'); px(X0, 371, WORLD.w, 1, P.k);
  // floorboards get wider towards the front
  const tone = ['#80533a', '#885a3e', '#784d35', '#8e6042', '#7d5038'];
  for (let y = 372, h = 8, r = 0; y < WORLD.y + WORLD.h; y += h, h += 2, r++) {
    for (let x = X0 - (r * 67 % 110), n = r * 3; x < X1; x += 84 + n * 31 % 50, n++) {
      const w = 84 + n * 31 % 50; px(x, y, w, h, tone[n * 7 % 5]); px(x, y, w, 1, '#a06f4c'); px(x, y, 1, h, '#47291b');
      for (let i = 0; i < 5; i++) px(x + 5 + i * 41 % (w - 26), y + 2 + (i * 5 + n) % Math.max(2, h - 3), 9 + i * 7 % 14, 1, i % 2 ? '#6b432e' : '#946447'); if (n % 3 === 0) px(x + 3, y + (h >> 1), 1, 1, '#3d2418');
    }
    px(X0, y + h - 1, WORLD.w, 1, '#47291b');
  }
  px(X0, 372, WORLD.w, 5, 'rgba(12,10,16,.4)'); px(X0, 377, WORLD.w, 4, 'rgba(12,10,16,.2)');
  REAL.rug(k); CAVE.wall(k);
  for (const [x, w] of [[4, 196], [440, 196]]) {
    box(x, 295, w, 82, P.woodD, P.wood, P.woodDD);
    for (const [i, y] of [300, 338].entries()) { box(x + 8, y, w - 16, 34, P.wood, P.woodL, P.woodDD); box(x + w / 2 - 22, y + 20, 44, 5, P.metalL, '#eef1ee', P.metal); const L = x < 100 ? ['BIN', 'OBJ'] : ['SNACKS', 'CABLES']; box(x + w / 2 - 16, y + 6, 32, 10, P.cream, null, '#c9b88c'); tiny(L[i], x + w / 2 - L[i].length * 2 + 1, y + 9, P.brown); }
    px(x + 4, 383, w - 8, 4, 'rgba(12,10,16,.4)'); for (const f of [x + 6, x + w - 14]) { px(f, 377, 8, 9, P.k); px(f + 1, 377, 3, 8, P.woodDD); }
  }
  // waste bin with crumpled first drafts
  ell(410, 386, 24, 4, 'rgba(12,10,16,.45)');
  poly([[386, 346], [424, 346], [419, 386], [391, 386]], P.k); poly([[388, 348], [422, 348], [417, 384], [393, 384]], P.metalD); for (let x = 392; x < 420; x += 5) line(x, 349, x + (405 - x) * .16, 383, P.metal); for (const [x, y] of [[395, 344], [404, 341], [413, 345]]) { ell(x, y, 5, 4, P.k); ell(x, y, 4, 3, P.white); px(x - 2, y, 3, 1, '#b9b6a8'); }

  CHOPPER.bed(k);

  // shadows on the desk
  const sh = (cx, cy, rx, ry) => ell(cx, cy, rx, ry, '#7d4a2a');
  sh(60, 256, 46, 5); sh(320, 244, 46, 4); sh(530, 252, 42, 5); sh(600, 254, 36, 4); sh(203, 243, 19, 3); sh(118, 262, 14, 3); sh(160, 250, 24, 4); sh(428, 249, 15, 3); sh(474, 250, 12, 3);

  REAL.manhwa(k, SITE.manhwas); REAL.ps5(k);

  REAL.me(k);
  // mug

  // lamp
  ell(203, 240, 17, 4, P.k); ell(203, 239, 16, 3, P.red); px(192, 238, 14, 1, P.redL); line(202, 237, 186, 196, P.k, 4); line(203, 237, 187, 196, P.metalL, 2); line(186, 196, 206, 160, P.k, 4); line(187, 196, 207, 160, P.metalL, 2); ell(188, 197, 4, 4, P.k); ell(188, 197, 3, 3, P.red);
  poly([[203, 152], [216, 146], [236, 168], [204, 182]], P.k); poly([[205, 153], [215, 148], [233, 167], [206, 179]], P.red); poly([[206, 155], [211, 151], [213, 175], [207, 178]], P.redL); line(206, 180, 234, 168, P.metal);

  // name plaque
  poly([[132, 283], [134, 262], [240, 262], [242, 283]], P.k); poly([[133, 282], [135, 263], [239, 263], [241, 282]], P.brown); px(136, 263, 102, 1, P.brownL); px(133, 280, 108, 2, '#4f2f1e');
  px(137, 266, 100, 13, P.goldD); px(138, 267, 98, 11, P.gold); px(138, 267, 98, 1, '#f8dc82');
  ctx.font = '11px "Departure Mono"'; ctx.textBaseline = 'alphabetic';
  stamp(ctx, SITE.name.toUpperCase(), 187, 276, '#3b2413');

  // monitor
  px(306, 214, 28, 24, P.k); px(308, 214, 24, 22, P.black2); px(310, 214, 3, 22, P.greyD); ell(320, 239, 34, 4, P.k); ell(320, 238, 33, 3, P.black2); px(294, 237, 40, 1, P.greyD);
  box(234, 108, 172, 108, P.black2, P.greyD, P.black); px(239, 112, 162, 96, '#0a0c12'); px(316, 211, 8, 2, P.greyD);
  // notes stuck to the frame under the screen, hanging clear of the picture
  for (const [x, y, w, c, top, low, ink, a, b] of [[243, 210, 33, '#ec8f86', '#f7aca3', '#c9665d', P.redD, 'WALK', 'CHOPPER'], [372, 209, 21, P.yel, '#ffe07a', P.yelD, P.brown, 'FIX', 'BUGS']]) {
    px(x + 1, y + 2, w, 19, 'rgba(10,16,20,.35)'); px(x, y, w, 19, c); px(x, y, w, 3, top); px(x, y + 18, w - 3, 1, low); px(x + w - 3, y + 16, 3, 3, low); px(x + w - 3, y + 16, 2, 2, top); // the glued strip, and a corner that has started to curl
    tiny(a, x + 3, y + 4, ink); tiny(b, x + 3, y + 10, ink);
  }

  // duck on the monitor

  // keyboard, mat, mouse
  box(248, 250, 160, 34, '#2a3550', '#3b4a6e', '#1d2538'); px(251, 280, 154, 1, P.red);
  poly([[256, 254], [364, 254], [368, 276], [252, 276]], P.k); poly([[257, 255], [363, 255], [366, 273], [254, 273]], P.black2);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 15; c++) { const x = 258 - r + c * 7, w = r === 3 && c > 3 && c < 10 ? 7 : 5; const col = r === 3 && c > 3 && c < 10 ? P.cream : (c === 0 && r === 0) ? P.red : (c === 14 && r === 1) ? P.yel : (c < 1 || c > 12) ? '#8f98a8' : P.cream; px(x, 256 + r * 4, w, 3, col); px(x, 258 + r * 4, w, 1, 'rgba(0,0,0,.28)'); }
  ell(388, 266, 7, 9, P.k); ell(388, 266, 6, 8, P.black2); px(388, 259, 1, 6, P.red); px(384, 260, 3, 3, P.greyD); line(388, 257, 394, 240, P.k);

  // headphones on a stand
  box(417, 244, 24, 4, P.woodD, P.woodL); px(427, 208, 4, 37, P.k); px(428, 209, 2, 35, P.metalL);

  // the ring on its stand
  box(465, 243, 18, 6, P.black2, P.greyD); px(473, 236, 2, 8, P.metalD);
  ell(474, 230, 8, 7, P.k); ell(474, 230, 7, 6, P.gold); ell(474, 230, 5, 4, P.k); ell(474, 231, 4, 3, P.wains); px(469, 226, 4, 1, '#fff0b0'); px(478, 233, 2, 2, P.goldD);

  // stapler
  poly([[22, 279], [24, 269], [54, 265], [58, 271], [58, 280], [22, 283]], P.k); poly([[24, 275], [25, 270], [54, 266], [56, 271], [56, 273]], P.red); px(25, 279, 31, 2, P.metalL); px(26, 271, 20, 1, P.redL);
  // gamepad
  // paperwork
  poly([[508, 262], [558, 259], [562, 281], [512, 285]], P.k); poly([[509, 263], [557, 260], [560, 280], [513, 283]], P.white); for (let i = 0; i < 4; i++) line(515, 268 + i * 4, 545 - i * 4, 266 + i * 4, '#a9a696'); box(540, 268, 15, 9, P.white, null, null, P.red); tiny('OK', 544, 270, P.red); line(566, 282, 584, 264, P.k, 2); line(567, 281, 583, 265, P.blueL); 

  // gaming PC case (fans and lights are live)
  box(494, 128, 70, 122, P.black, P.greyD, '#14161d'); px(497, 124, 64, 5, P.k); for (let x = 500; x < 558; x += 4) px(x, 125, 2, 3, P.greyD); px(498, 250, 10, 3, P.k); px(550, 250, 10, 3, P.k); box(498, 133, 62, 112, '#0e1016', '#2b3040', '#0a0b0f'); px(500, 135, 1, 108, '#3a4053');

  // handheld

  // Potter pile: spell books, scarf, glasses, wand
  for (const [i, c] of ['#7a2a2e', '#2f5a45', '#30406e'].entries()) { const y = 242 - i * 10, x = 572 + (i * 5 % 7); box(x, y, 54 - i * 3, 11, c, 'rgba(255,255,255,.2)', 'rgba(0,0,0,.3)'); px(x + 5, y + 2, 1, 7, P.gold); px(x + 48 - i * 3, y + 2, 1, 7, P.gold); px(x + 16, y + 5, 18, 1, P.gold); }
  tiny('VII', 592, 245, P.gold); px(588, 247, 3, 1, '#7a2a2e');
  for (let y = 218; y < 262; y += 1) { const c = Math.floor((y - 216) / 6) % 2 ? '#e2ae35' : '#8c1f28'; const x = 610 + Math.round(Math.sin(y / 9)); px(x - 1, y, 14, 1, P.k); px(x, y, 12, 1, c); px(x + 9, y, 2, 1, 'rgba(0,0,0,.22)'); } px(609, 217, 14, 1, P.k); for (let x = 610; x < 622; x += 3) px(x, 262, 2, 4, '#e2ae35');
  for (const x of [584, 596]) { ell(x, 216, 5, 5, P.k); ell(x, 216, 4, 4, '#cfe0dc'); ell(x, 216, 3, 3, '#a9c4bf'); px(x - 2, 214, 2, 1, '#fff'); } px(589, 215, 3, 1, P.k); px(601, 214, 6, 1, P.k);
  line(570, 266, 606, 272, P.k, 3); line(571, 267, 605, 272, P.brownL); px(569, 265, 8, 4, P.k); px(570, 266, 6, 2, P.brown);
}

function stamp(ctx, text, cx, y, color) { // draws crisp, un-smoothed text
  const c = document.createElement('canvas'); c.width = 200; c.height = 16; const g = c.getContext('2d', { willReadFrequently: true });
  g.font = ctx.font; g.fillStyle = '#000'; g.fillText(text, 2, 12); const w = Math.ceil(g.measureText(text).width), d = g.getImageData(0, 0, 200, 16).data;
  ctx.fillStyle = color; for (let i = 0; i < 3200; i++) if (d[i * 4 + 3] > 120) ctx.fillRect(Math.round(cx - w / 2) + i % 200 - 2, y - 12 + Math.floor(i / 200), 1, 1);
}

/* ---------- light: stepped and dithered, like old game art ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bevel(img, ox, oy) { // edges facing the lamp catch light, the far edges fall away
  const d = img.data, W = img.width, H = img.height, src = new Uint8ClampedArray(d), dark = i => src[i + 3] < 9 || src[i] + src[i + 1] + src[i + 2] < 105;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = (y * W + x) * 4; if (dark(i)) continue;
    const s = x + ox > 222 ? -4 : 4, near = dark(i + s) + dark(i - W * 4), far = dark(i - s) + dark(i + W * 4); if (near === far) continue;
    const m = near > far ? 1.17 : .8; d[i] = src[i] * m; d[i + 1] = src[i + 1] * m; d[i + 2] = src[i + 2] * (near > far ? 1.08 : .88);
  }
}
function castShadows(wall, things) { // things drop a soft two-step shadow on the wall, away from the lamp
  const w = wall.data, t = things.data, W = wall.width, end = 236 - WORLD.y;
  for (let y = 6; y < end; y++) for (let x = 8; x < W - 8; x++) {
    const i = (y * W + x) * 4; if (t[i + 3] > 9) continue; const wx = x + WORLD.x, dx = Math.max(-5, Math.min(5, Math.round((wx - 222) / 45)));
    const hit = (a, b) => t[((y - b) * W + x - a) * 4 + 3] > 9; const m = hit(dx, 4) ? .66 : hit(Math.round(dx * 1.5), 6) || hit(0, 2) ? .82 : 1;
    if (m < 1) { w[i] *= m; w[i + 1] *= m; w[i + 2] *= m + (1 - m) * .25; }
  }
}
// LED strips behind the favourites. They come on when the lamp goes off: a thin tube round the edge, a soft wash on the wall, and some light on the piece itself.
// shape: a circle [x, y, r], a frame [x, y, w, h], or nothing: then the outline of whatever stands inside `r` is used
const LEDS = [
  { c: [90, 180, 255], ring: [336, -172, 62.5], r: [273, -235, 126, 126], wide: 30, fill: [336, -172, 128, 1.05, [1, 1.02, 1.08]] },
  { c: [255, 128, 44], r: [-58, -240, 206, 134], frame: 1, wide: 24, fill: [45, -174, 175, .5, [1, .84, .62]] },
  { c: [255, 128, 44], r: [525, -240, 206, 134], frame: 1, wide: 24, fill: [628, -174, 175, .5, [1, .84, .62]] },
  { c: [255, 206, 70], r: [157, 30, 43, 56], fill: [178, 58, 46, .95, [1, .95, .8]] },
  { c: [255, 78, 48], r: [241, 45, 39, 41], fill: [261, 66, 42, .95, [1, .88, .78]] },
  { c: [190, 110, 255], r: [443, 42, 31, 44], fill: [459, 64, 40, .8, [.95, .86, 1.05]] },
  { c: [255, 150, 60], r: [348, -76, 58, 57], fill: [377, -46, 52, .85, [1, .9, .72]] },
  { c: [80, 230, 220], r: [408, -74, 53, 55], fill: [434, -46, 50, .85, [.86, 1, 1]] },
  { fill: [450, 122, 40, .75, [1, .8, .78]] },
  { c: [255, 84, 84], r: [464, -92, 67, 73], skip: (x, y) => y < -74 && (y < -79 ? x < 497 || x > 508 : x < 484 || x > 516), fill: [497, -54, 56, .85, [1, .9, .82]] },
];
function lightStrips(img, flat, things, ox = WORLD.x, oy = WORLD.y) { // things: the drawing with only the pieces on it
  const d = img.data, W = img.width, H = img.height;
  for (const { c, r, ring, frame, skip, wide: R = 13 } of LEDS) {
    if (!c) continue;
    const x0 = Math.max(0, r[0] - ox - R), y0 = Math.max(0, r[1] - oy - R), x1 = Math.min(W, r[0] - ox + r[2] + R), y1 = Math.min(H, r[1] - oy + r[3] + R), w = x1 - x0, h = y1 - y0, D = new Float32Array(w * h).fill(99);
    const inside = (x, y) => ring ? Math.hypot(x + .5 - ring[0], y + .5 - ring[1]) < ring[2] : x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3] && !(skip && skip(x, y)) && (frame || things[((y - oy) * W + x - ox) * 4 + 3] > 120);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x + x0 + ox, y + y0 + oy)) D[y * w + x] = 0;
    const near = (i, j, v) => { if (D[j] + v < D[i]) D[i] = D[j] + v; }; // how far each point is from the piece
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x) near(i, i - 1, 1); if (y) { near(i, i - w, 1); if (x) near(i, i - w - 1, 1.41); if (x < w - 1) near(i, i - w + 1, 1.41); } }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (x < w - 1) near(i, i + 1, 1); if (y < h - 1) { near(i, i + w, 1); if (x < w - 1) near(i, i + w + 1, 1.41); if (x) near(i, i + w - 1, 1.41); } }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = D[y * w + x]; if (!v || v > R) continue; const i = ((y + y0) * W + x + x0) * 4, wall = things[i + 3] < 120;
      if (v < 1.2 && wall) { for (let k = 0; k < 3; k++) d[i + k] = c[k] * .72 + 255 * .28; continue; }
      const b = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16, q = Math.floor((1 - v / R) ** 2 * 9 + b) / 9 * (wall ? 1 : .45), m = (flat[i] + flat[i + 1] + flat[i + 2]) / 3; for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, d[i + k] + (m * .75 + flat[i + k] * .25 + 34) * c[k] / 255 * q);
    }
  }
}
const CAVE_LIGHT = [[722, 278, 92, .75, [1, .66, .32]], [806, 330, 74, .7, [.35, 1, 1]], [770, 300, 170, .3, [.9, .9, 1]]]; // the lantern beside the cave, the glow inside it
function lightRoom(img, lampOn, ox = WORLD.x, oy = WORLD.y, rig = [1, .5, .4]) {
  const d = img.data, W = img.width, H = img.height, N = 15;
  const amb = lampOn ? [.66, .68, .76] : [.17, .22, .34];
  const lights = lampOn
    ? [[222, 214, 310, 1.05, [1, .78, .48]], [320, 170, 170, .28, [.6, .85, 1]], [530, 180, 130, .42, rig], [300, -90, 420, .42, [1, .86, .66]], [600, 230, 170, .22, [1, .75, .5]], ...CAVE_LIGHT]
    : [[320, 180, 210, .75, [.55, .82, 1]], [84, 110, 150, .5, [.6, .72, 1]], [530, 185, 150, .7, rig], ...LEDS.map(l => l.fill), ...CAVE_LIGHT];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (!d[i + 3]) continue; const wx = x + ox, wy = y + oy, b = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
    let r = amb[0], g = amb[1], bl = amb[2];
    for (const [lx, ly, rad, pow, c] of lights) {
      const dx = (wx - lx) / rad, dy = (wy - ly) / rad * 1.15, q = 1 - Math.sqrt(dx * dx + dy * dy);
      if (q <= 0) continue;
      const v = Math.floor(q * q * (3 - 2 * q) * N + b) / N * pow; r += c[0] * v; g += c[1] * v; bl += c[2] * v;
    }
    if (wy > 236 && wy < 250 && wx > 244 && wx < 396) { const v = (250 - wy) / 14 * .2; g += v * .8; bl += v * 1.4; } // screen glow on the varnish
    d[i] = Math.min(255, d[i] * r); d[i + 1] = Math.min(255, d[i + 1] * g); d[i + 2] = Math.min(255, d[i + 2] * bl);
  }
}

/* ---------- the view from the window ---------- */
function drawView(k, w, h, signal, t) {
  const { px, ell, poly } = k;
  ['#141c33', '#18233f', '#1e2d4d', '#27395b', '#33496a'].forEach((c, i) => px(0, Math.round(h * .13 * i), w, h, c));
  for (let i = 0; i < 34; i++) if ((i + t) % 9) px((i * 47) % w, (i * 29) % (h * .5), 1, 1, i % 4 ? '#7f93b8' : '#e8ecdf');
  const my = h > w * 1.1 && !signal ? Math.round(h * .27) : 16; ell(Math.round(w * .84), my, 7, 7, '#efe9d2'); ell(Math.round(w * .84) + 3, my - 2, 5, 5, my > 16 ? '#1e2d4d' : '#1b2844');
  const pk = (pts, c, s) => { poly([[0, h], ...pts, [w, h]], c); if (s) pts.forEach((p, i) => { if (i % 2) { const q = Math.min(13, h * .13); poly([[p[0], p[1]], [p[0] + q * .8, p[1] + q], [p[0] + q * .2, p[1] + q * .7], [p[0] - q * .2, p[1] + q * 1.1], [p[0] - q * .75, p[1] + q]], s); } }); };
  pk([[0, h * .6], [w * .14, h * .42], [w * .26, h * .58], [w * .44, h * .3], [w * .6, h * .56], [w * .74, h * .4], [w, h * .62]].map((p, i) => p), '#43597c', '#c9d5e2');
  if (signal) {
    REAL.batSignal(k, 28, 28, 20, 104, h * .84);
  }
  poly([[0, h], [0, h * .74], [w * .2, h * .66], [w * .45, h * .76], [w * .7, h * .68], [w, h * .78], [w, h]], '#22344c');
  // hilltop stupa
  const sx = Math.round(w * .2), sy = Math.round(h * .66); ell(sx, sy + 1, 9, 5, '#cfcab6'); px(sx - 3, sy - 8, 7, 5, '#d9a93c'); px(sx - 2, sy - 6, 1, 1, '#22344c'); px(sx + 2, sy - 6, 1, 1, '#22344c'); poly([[sx - 2, sy - 8], [sx + .5, sy - 17], [sx + 3, sy - 8]], '#d9a93c');
  poly([[0, h], [0, h * .86], [w * .3, h * .8], [w * .6, h * .86], [w, h * .82], [w, h]], '#131d2d');
  for (let i = 0; i < 46; i++) { const x = (i * 31) % w, y = h * .86 + (i * 17) % (h * .13); if ((i * 5 + t) % 23) px(x, y, i % 5 ? 1 : 2, 1, i % 3 ? '#f0bf5a' : '#f3e3b0'); }
}

/* ---------- the same drawing, an eighth smaller ---------- */
// Scaling pixel art blurs it. This takes out the rows and columns that change least instead, so outlines stay whole.
function small(k, [X, Y, W, H], draw, { sym, foot = Y + H, top, by = .125, keep = [1e3, 0, 1e3, 0] } = {}) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.translate(-X, -Y); draw(kit(g));
  const d = g.getImageData(0, 0, W, H).data, at = (x, y) => (y * W + x) * 4, on = (x, y) => d[at(x, y) + 3] > 0;
  let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const gap = (a, b) => { let s = 0; for (let i = 0; i < 4; i++) s += Math.abs(d[a + i] - d[b + i]) * (i > 2 ? 2 : 1); return s; };
  const cols = x => { if (x + X >= keep[0] && x + X < keep[1]) return 1e9; let s = 0; for (let y = y0; y <= y1; y++) s += gap(at(x, y), at(x + 1, y)); return s; }, rows = y => { if (y + Y >= keep[2] && y + Y < keep[3]) return 1e9; let s = 0; for (let x = x0; x <= x1; x++) s += gap(at(x, y), at(x, y + 1)); return s; };
  const pick = (a, b, n, cost) => { const L = [], out = []; for (let i = a + 1; i < b - 1; i++) { const c = cost(i); if (c < 1e8) L.push([c, i]); } L.sort((p, q) => p[0] - q[0]); for (let room = 5; room > 0 && out.length < n; room--) for (const [, i] of L) if (out.length < n && out.every(o => Math.abs(o - i) >= room)) out.push(i); return out; };
  const n = Math.max(1, Math.round((x1 - x0 + 1) * by)), mid = sym - X; let gx;
  if (sym) { gx = pick(x0, Math.floor(mid) - 1, Math.round(n / 2), x => cols(x) + cols(Math.round(2 * mid - x) - 1)); gx = [...gx, ...gx.map(x => Math.round(2 * mid - x))]; } else gx = pick(x0, x1, n, cols);
  const gy = pick(y0, y1, Math.max(1, Math.round((y1 - y0 + 1) * by)), rows), xs = [], ys = []; for (let x = 0; x < W; x++) if (!gx.includes(x)) xs.push(x); for (let y = 0; y < H; y++) if (!gy.includes(y)) ys.push(y);
  const ox = sym ? X + gx.length / 2 : X + Math.round(gx.length / 2), oy = top ? foot : foot - ys.length;
  ys.forEach((y, j) => xs.forEach((x, i) => { if (on(x, y)) k.ctx.drawImage(c, x, y, 1, 1, ox + i, oy + j, 1, 1); }));
}

/* ---------- things that can leave their place, lit like the rest ---------- */
const LOOSE = { // things that can move. `cast` ones still drop their shadow on the wall
  cape: { cast: true, x: -66, y: 36, w: 50, h: 100, draw: ({ px, poly, line, ...k }) => { px(-44, 40, 6, 3, P.metalL); poly([[-52, 48], [-41, 42], [-30, 48], [-22, 130], [-34, 124], [-42, 132], [-52, 124], [-62, 130]], P.k); poly([[-51, 49], [-41, 44], [-31, 49], [-24, 127], [-34, 121], [-42, 129], [-52, 121], [-60, 127]], P.red); for (const x of [-52, -44, -35]) line(x + 6, 54, x, 120, P.redD); REAL.krypton({ ...k, px, poly, line }, -42, 78); } },
  batman: { cast: true, x: 150, y: 20, w: 56, h: 67, draw: k => small(k, [150, 20, 56, 67], q => REAL.batman(q, 155, 87), { sym: 178.5 }) },
  comics: { cast: true, x: 278, y: 46, w: 44, h: 41, draw: k => small(k, [278, 46, 44, 41], q => REAL.comics(q), { keep: [286, 314, 76, 83] }) },
  hat: { cast: true, x: 361, y: 50, w: 50, h: 37, draw: k => small(k, [361, 50, 50, 37], q => REAL.hat(q)) },
  band: { cast: true, x: 405, y: 54, w: 44, h: 32, draw: k => small(k, [405, 54, 44, 32], q => REAL.leafband(q, 408, 60)) },
  ship: { cast: true, x: 460, y: -96, w: 76, h: 78, draw: k => REAL.ship(k) },
  jersey: { cast: true, x: 570, y: 98, w: 60, h: 66, draw: k => REAL.jersey(k) },
  duck: { cast: true, x: 368, y: 88, w: 28, h: 21, draw: ({ ell, px }) => { ell(383, 103, 8, 5, P.k); ell(383, 103, 7, 4, P.yel); ell(378, 96, 5, 5, P.k); ell(378, 96, 4, 4, P.yel); px(371, 97, 4, 2, P.org); px(376, 95, 1, 2, P.k); ell(385, 102, 3, 2, P.yelD); px(389, 99, 2, 2, P.yel); } },
  phones: { cast: true, x: 408, y: 202, w: 44, h: 38, draw: ({ px, box }) => { for (let a = 0; a <= 32; a++) { const t = Math.PI * a / 32; px(428 - Math.cos(t) * 14, 220 - Math.sin(t) * 15, 3, 3, P.k); } for (let a = 0; a <= 32; a++) { const t = Math.PI * a / 32; px(429 - Math.cos(t) * 14, 221 - Math.sin(t) * 15, 1, 1, P.red); } box(411, 219, 9, 18, P.black2, P.greyD); box(439, 219, 9, 18, P.black2, P.greyD); px(413, 224, 3, 8, P.red); px(443, 224, 3, 8, P.red); } },
  mug: { x: 104, y: 237, w: 32, h: 26, draw: ({ px, box, tiny }) => { box(108, 240, 18, 20, P.white, '#fff', '#c9c5b6'); px(126, 244, 5, 2, P.k); px(130, 245, 2, 9, P.k); px(126, 253, 5, 2, P.k); px(126, 246, 3, 1, P.white); px(110, 241, 14, 2, '#4b2b1b'); px(112, 248, 2, 6, P.redD); px(114, 250, 7, 2, P.redD); tiny('C', 113, 248, P.redD); px(112, 248, 11, 7, P.white); tiny('C', 111, 249, P.redD); for (const [x, y] of [[117, 249], [120, 249], [117, 253], [120, 253]]) px(x, y, 1, 1, P.redD); px(116, 250, 6, 1, P.redD); px(116, 252, 6, 1, P.redD); } },
  pad: { x: 440, y: 256, w: 54, h: 30, draw: ({ px, ell, poly }) => { poly([[448, 262], [456, 259], [478, 259], [486, 262], [491, 278], [486, 283], [478, 276], [456, 276], [448, 283], [443, 278]], P.k); poly([[449, 263], [457, 260], [477, 260], [485, 263], [489, 278], [486, 281], [478, 274], [456, 274], [448, 281], [445, 278]], P.white); poly([[458, 267], [476, 267], [479, 274], [455, 274]], P.black2); px(461, 261, 12, 5, '#d5dbe2'); px(461, 261, 12, 1, '#7fb4e8'); px(451, 266, 5, 1, P.greyD); px(453, 264, 1, 5, P.greyD); for (const [x, y, c] of [[481, 264, '#4f8b7a'], [483, 266, P.red], [481, 268, P.blueL], [479, 266, '#c97fa8']]) px(x, y, 1, 1, c); ell(460, 270, 2, 2, P.k); ell(473, 270, 2, 2, P.k); px(459, 269, 1, 1, P.greyD); px(472, 269, 1, 1, P.greyD); } },
  handheld: { x: 603, y: 261, w: 62, h: 29, draw: ({ px, ell, poly }) => { poly([[606, 266], [660, 264], [662, 284], [606, 286]], P.k); poly([[607, 267], [616, 267], [616, 285], [607, 285]], '#38a9c4'); poly([[651, 265], [659, 265], [661, 283], [651, 284]], '#e2574c'); px(617, 267, 33, 17, P.black2); px(619, 268, 29, 14, '#6fb7d8'); px(619, 277, 29, 5, '#5c9a56'); ell(626, 278, 4, 3, '#7fbf6a'); ell(641, 279, 6, 3, '#7fbf6a'); px(632, 273, 3, 5, '#e8c25a'); px(633, 271, 1, 2, P.red); ell(643, 271, 2, 2, '#fff3c4'); ell(611, 272, 2, 2, P.k); px(611, 278, 1, 3, P.k); px(610, 279, 3, 1, P.k); ell(656, 278, 2, 2, P.k); for (const [x, y] of [[656, 269], [654, 271], [658, 271], [656, 273]]) px(x, y, 1, 1, P.white); } },
  toy: { x: 419, y: 272, w: 13, h: 13, draw: ({ ell, px }) => { ell(425, 278, 5, 5, P.k); ell(425, 278, 4, 4, '#c9d94a'); px(422, 275, 3, 1, '#e9f28a'); px(422, 281, 6, 1, '#93a52c'); px(421, 278, 2, 1, '#fbfaf0'); px(423, 279, 2, 1, '#fbfaf0'); px(425, 278, 2, 1, '#fbfaf0'); px(427, 277, 2, 1, '#fbfaf0'); } },
  shade: { x: 263, y: -229, w: 128, h: 128, draw: k => k.ell(327, -165, 62, 62, 'rgba(14,28,30,.36)') },
  disc: { x: 273, y: -236, w: 126, h: 126, draw: k => REAL.starShield(k, 336, -173, 61) },
  hammer: { x: 200, y: 40, w: 38, h: 47, draw: k => small(k, [200, 40, 38, 47], q => REAL.hammer(q, 200, 86)) },
  flash: { x: 242, y: 45, w: 38, h: 41, draw: k => small(k, [242, 45, 38, 41], q => REAL.flash(q, 242, 45)) },
  ball: { x: 473, y: 62, w: 25, h: 25, draw: k => small(k, [473, 62, 25, 25], q => REAL.volley(q)) },
  spidey: { x: 434, y: 40, w: 37, h: 114, draw: k => { k.px(452, 40, 1, 55, '#e9eef5'); small(k, [434, 92, 37, 58], q => REAL.spidey(q, 452, 94), { sym: 452, foot: 92, top: true }); } },
};
