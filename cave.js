// The way to the batcave: a hole broken through the wall where the desk ends. The 3D room is a page of its own, in batcave/, and loads only when somebody goes in.
const CAVE = {
  r: [694, 176, 146, 226], x: 770, floor: 392, edge: 694, // edge: where the desk stops
  // the outline of the opening. `k` steps back into the tunnel, which runs straight in and climbs a little
  arch(x, y, k = 0) { // how far inside the opening a point is, 0 at the edge and 1 in the middle
    const s = .81 ** k, cx = CAVE.x + k * 1.5, base = CAVE.foot(k), w = 47 * s, h = 150 * .78 ** k, v = (base - y) / h; if (v < 0 || v > 1) return -1;
    const a = Math.atan2(y - base + h * .45, x - cx), bump = Math.sin(a * 5 + k * 2.1) * .03 + Math.sin(a * 11 + k * 1.7) * .02, half = w * (v < .5 ? 1 + .05 * Math.sin(v * 6.3) : Math.sqrt(Math.max(0, 1 - ((v - .5) / .5) ** 2))) * (1 + bump);
    return half < 1 ? -1 : 1 - Math.abs(x - cx) / half;
  },
  foot: k => 392 - [0, 13, 23, 31, 37, 42][k], // where the floor of each ring lies
  // the path between the rings: how lit it is, from the mouth (0) to the light (1), or -1 off it
  path(x, y) { const top = CAVE.foot(5), u = (392 - y) / (392 - top); if (u < 0 || u > 1) return -1; let n = 0; while (n < 4 && y <= CAVE.foot(n + 1)) n++; const q = (CAVE.foot(n) - y) / (CAVE.foot(n) - CAVE.foot(n + 1)), w = 47 * .81 ** (n + q), cx = CAVE.x + (n + q) * 1.5; return Math.abs(x - cx) < w + 1 ? u : -1; },
  hash: (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); },
  // cut stone, one pixel at a time: the nearest two stones say where the joints are, and light comes from the top left
  stone(x, y, size, tones) {
    const { hash } = CAVE, gx = Math.floor(x / size), gy = Math.floor(y / size * 1.25); let a = 1e9, b = 1e9, id = 0, ox = 0, oy = 0;
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const cx = (gx + i + .15 + hash(gx + i, gy + j) * .7) * size, cy = (gy + j + .15 + hash(gy + j, gx + i + 40) * .7) * size / 1.25, d = Math.hypot(x - cx, (y - cy) * 1.15); if (d < a) { b = a; a = d; id = hash(gx + i + 9, gy + j + 3); ox = x - cx; oy = y - cy; CAVE.cx = cx; CAVE.cy = cy; } else if (d < b) b = d; }
    const gap = b - a; if (gap < 1.1) return tones[0]; const lit = -(ox * .5 + oy) / size, grain = hash(x * 3 + 1, y * 7) - .5; return tones[Math.max(1, Math.min(5, Math.round(2.6 + lit * 2.7 + (id - .5) * 1.5 + grain * .8 - (gap < 2.4 ? .5 : 0))))];
  },
  // where the wall gives way to rock, from the ceiling down to the floor: the whole corner of the room is the hillside
  side(y) { const P = [[-260, 806], [-190, 792], [-104, 800], [-30, 780], [50, 774], [118, 750], [168, 730], [205, 712], [250, 704], [310, 703], [372, 697], [420, 690]]; let i = 1; while (i < P.length - 1 && y > P[i][0]) i++; const [a, b] = [P[i - 1], P[i]], u = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * u; },
  wall(k) { // the end of the desk, the last of the wall, then the corner where the rock comes through
    const { px, ell, box, line } = k, X = CAVE.edge, R = WORLD.x + WORLD.w, W = R - X, T = WORLD.y, H = 408 - T, rock = ['#151a20', '#29323a', '#3d494f', '#546266', '#71807e', '#97a49b'], deep = ['#0b0f17', '#101722', '#172130', '#1f2d3d', '#2a3d4c', '#3a5461'], { hash } = CAVE;
    px(X, 236, W, 126, P.wains); for (let x = 720; x < X + W; x += 40) { px(x, 236, 1, 126, P.wains2); px(x + 1, 236, 1, 126, '#4a706b'); } px(X, 361, W, 11, '#7c573c'); px(X, 361, W, 1, '#a37a55'); px(X, 363, W, 1, '#593b28'); px(X, 371, W, 1, P.k); px(X, 372, W, 5, 'rgba(12,10,16,.4)');
    px(X, 242, 7, 130, 'rgba(12,10,16,.3)'); box(X - 9, 295, 9, 88, P.woodD, P.wood, P.woodDD); px(X - 1, 236, 1, 59, P.k); px(X - 3, 237, 2, 57, P.woodD); // the last leg of the desk
    // whole stones only: one belongs to the rock when its middle is past the line, so the edge is made of stones and not of a curve
    const X0 = 670, N = R - X0, M = new Uint8Array(N * H), C = new Array(N * H), size = y => y < 120 ? 25 : 19;
    for (let j = 0; j < H; j++) for (let i = 0; i < N; i++) { const x = X0 + i, y = T + j, z = size(y), c = CAVE.stone(x, y, z, rock), foot = 390 + 5 * hash(Math.round(CAVE.cx), 3); if (CAVE.cx > CAVE.side(CAVE.cy) && y < foot + 4 * Math.sin(x * .4)) { M[j * N + i] = 1; C[j * N + i] = c; } }
    const at = (x, y) => x >= R || y < T ? 1 : x < X0 || y >= T + H ? 0 : M[(y - T) * N + x - X0];
    for (let y = T; y < 372; y++) { // the wall runs straight into the rock, with only the shade of the stones on it
      let e = X0; while (e < R && !at(e, y)) e++;
      for (let x = Math.max(X + 1, e - 16); x < R; x++) { if (at(x, y) || y > 236 && x < X + 8) continue; let d = 16; for (let v = -8; v < 9; v += 2) for (let u = 0; u < 16; u++) if (at(x + u, y + v)) { d = Math.min(d, Math.hypot(u, v)); break; } if (BAYER[(y & 3) * 4 + (x & 3)] / 16 > d / 13) px(x, y, 1, 1, 'rgba(12,16,20,.34)'); }
    }
    for (let y = 372; y < 408; y++) for (let x = X - 6; x < R; x++) { const q = (y - 384) / 22, w = (x - CAVE.x) / 86, d = q * q + w * w + .16 * (hash(x >> 2, y >> 1) - .5); if (d < 1) px(x, y, 1, 1, d < .55 ? 'rgba(12,10,16,.5)' : 'rgba(12,10,16,.28)'); } // the boards are darker and dusty in front of it
    for (let y = T; y < T + H; y++) for (let x = X0; x < R; x++) {
      const v = y > 200 ? CAVE.arch(x, y) : -1;
      const way = y > 340 ? CAVE.path(x, y) : -1;
      if (v > 0 || way >= 0) { // inside: every ring of the tunnel is a doorway of rock with the next one behind it, and a worn path runs through to the light
        const b = BAYER[(y & 3) * 4 + (x & 3)] / 16; if (way >= 0) { const c = Math.abs(x - CAVE.x - way * 7) / (47 * .81 ** (way * 5)), t = .9 + way * 3.6 - c * 1.5 + (hash(x >> 2, y) - .5) * .5; px(x, y, 1, 1, ['#12181f', '#1a242d', '#24343d', '#2f4a52', '#3f6a70', '#63a09c'][Math.max(0, Math.min(5, Math.floor(t + b)))]); continue; }
        let n = 0; for (let i = 1; i < 6; i++) if (CAVE.arch(x, y, i) > 0) n = i; if (n === 5) { px(x, y, 1, 1, '#0c1420'); continue; }
        const e = CAVE.arch(x, y, n), next = Math.min(n + 1, 5), near = CAVE.arch(x + (x < CAVE.x ? 2 : -2), y + 2, next) > 0, i = deep.indexOf(CAVE.stone(x + n * 31, y + n * 17, 15 - n * 1.8, deep)), shade = e < .1 ? 1 : 0; // the back of each doorway is in the shade of its own edge, and the edge of the next catches the light
        px(x, y, 1, 1, deep[Math.max(0, Math.min(5, i - 2 - shade + (n * .55 + b * .9 | 0) + (near ? 2 : 0)))]); continue;
      }
      if (!at(x, y) || y > 391 && Math.abs(x - CAVE.x) < 48) continue;
      const rim = y > 200 && (y < 312 ? Math.hypot(x - CAVE.x, (y - 312) * .56) : Math.abs(x - CAVE.x)) - 45, edge = !at(x - 1, y) || !at(x, y - 1) || !at(x, y + 1); let i = rock.indexOf(C[(y - T) * N + x - X0]);
      const b = BAYER[(y & 3) * 4 + (x & 3)] / 16, round = Math.sin(y * .035 + 1.2) * .5 + Math.sin(y * .083 + x * .05) * .5, deepen = (x - 815) / 60 + (y < 150 ? (150 - y) / 520 : 0) - round * .55; // big swellings in the rock, falling into shade towards the corner and the ceiling
      if (i > 0) { if (rim !== false && rim > 0 && rim < 13) i = Math.min(5, i + (rim < 9 ? 1 : b > .5 ? 1 : 0)); if (deepen > b) i--; if (deepen - 1 > b) i--; i = Math.max(1, i); }
      px(x, y, 1, 1, edge || rim !== false && rim > -2 && rim < 1 && CAVE.arch(x + (x < CAVE.x ? 2 : -2), y + 2) > 0 ? P.k : rock[i]);
      { const f = 1 - (x - CAVE.side(y)) / 34; if (f > 0 && i > 0 && !edge && f * .8 > b) px(x, y, 1, 1, ['', '#22383a', '#30504f', '#42655f', '#587a70', '#769686'][i]); } // the stones next to the wall carry its green, so one runs into the other
      if (!edge && !at(x - 3, y - 2) && i > 0) px(x, y, 1, 1, rock[Math.min(5, i + 1)]);
      if (i > 2 && !edge && hash(x >> 1, y >> 1) > .72 && hash(Math.round(x / 14), Math.round(y / 11)) > .74) px(x, y, 1, 1, hash(x, y) > .5 ? '#4f7a4a' : '#6f9a5a'); // moss
    }
    for (const [x, y, l, n] of [[757, 118, 62, 1], [768, 92, 40, 2], [842, 60, 128, 3], [832, 214, 44, 4], [735, 228, 30, 5], [748, 240, 14, 6], [812, 240, 20, 7], [795, -40, 52, 8], [836, -190, 96, 9], [820, -120, 60, 10]]) { let vx = x; for (let i = 0; i < l; i++) { vx = x + Math.round(Math.sin(i * .11 + n) * 2.4); px(vx, y + i, 1, 1, P.greenD); if (i % 5 === n % 5 && i > 2) { const s = (i / 5 | 0) % 2 ? 1 : -3; px(vx + s, y + i, 3, 2, P.k); px(vx + s, y + i, 3, 1, i % 2 ? P.green : '#79ad63'); px(vx + s + (s > 0 ? 0 : 1), y + i + 1, 2, 1, P.greenD); } } } // creepers, the same green as the plant on the desk
    for (const [x, y, r] of [[702, 394, 8], [714, 401, 5], [692, 400, 4], [829, 398, 9], [815, 404, 5], [844, 402, 8], [724, 407, 3], [804, 408, 2], [683, 405, 2], [738, 410, 2], [850, 411, 4]]) { ell(x, y + r - 1, r + 3, 2, 'rgba(12,10,16,.42)'); ell(x, y, r, r - 1, P.k); if (r > 2) { ell(x, y, r - 1, r - 2, rock[2]); ell(x - 1, y - 1, r - 2, Math.max(1, r - 3), rock[3]); px(x - r + 3, y - r + 3, Math.max(1, r - 2), 1, rock[4]); } else px(x - 1, y - 1, 2, 1, rock[4]); } // what fell out of the wall
    for (const [x, y, l] of [[752, 232, 13], [763, 230, 8], [781, 230, 15], [792, 236, 9]]) for (let i = 0; i < l; i++) { const w = Math.max(1, Math.round(4 * (1 - i / l))); px(x - (w >> 1), y + i, w, 1, i > l - 3 ? deep[4] : deep[3]); } // stalactites
    px(721, 262, 9, 2, P.k); px(722, 262, 2, 8, P.k); px(727, 256, 2, 7, P.k); box(716, 270, 13, 17, '#3a2a1c', '#a8752a', '#241810'); px(719, 273, 7, 10, '#0c0a08'); px(717, 268, 11, 2, P.goldD); // the lantern on its hook
    px(798, -99, 6, 4, P.k); px(799, -98, 4, 2, P.metalD); // the prayer flags are pinned to the rock
    CAVE.buckle(px); // the name, on a gold belt buckle set in the rock over the arch
  },
  // the wings on the buckle: is the spot x, y from its middle inside them
  wings(x, y) { x = Math.abs(x); if (x > 43) return false; const top = x < 1.5 ? -8 : x < 4 ? -12 + (x - 1.5) * 1.2 : x < 11 ? -9 + (x - 4) * .3 : x < 30 ? -6.9 - (x - 11) * .24 : -11.5 + (x - 30) * .1, low = x < 5 ? 13 - x * 1.1 : x < 17 ? 8.6 - 2.6 * Math.sin((x - 5) / 12 * Math.PI) : x < 31 ? 8.6 - 2.6 * Math.sin((x - 17) / 14 * Math.PI) : 8.6 - 19 * ((x - 31) / 12) ** 1.6; return y >= top && y <= low; },
  buckle(px) {
    const X = CAVE.x, Y = 217, A = 53, B = 20, d = (x, y, a, b) => (Math.abs(x) / a) ** 2.4 + (Math.abs(y) / b) ** 2.4, gold = ['#4a2f10', '#8a5a1a', '#c08a2a', '#e8b83e', '#ffdc6e', '#fff3b0'];
    for (let y = -B - 1; y < B + 8; y++) for (let x = -A - 2; x < A + 7; x++) if (d(x - 3, y - 4, A + 1, B + 1) < 1) px(X + x, Y + y, 1, 1, 'rgba(12,10,16,.5)');
    for (let y = -B - 1; y <= B + 1; y++) for (let x = -A - 1; x <= A + 1; x++) {
      const e = d(x, y, A + 1, B + 1); if (e >= 1) continue; const b = BAYER[(y & 3) * 4 + (x & 3)] / 16; let c;
      if (d(x, y, A, B) >= 1) c = '#17120e'; else if (d(x, y, A - 4, B - 4) >= 1) { const l = -(x / A * .45 + y / B) * 1.7 + 3; c = gold[Math.max(1, Math.min(5, Math.floor(l + b * .9)))]; } // the raised rim, lit from the lamp side
      else if (d(x, y, A - 5, B - 5) >= 1) c = gold[0]; else c = gold[Math.max(2, Math.min(4, Math.floor(3.1 + (-y / B - x / A * .4) * .9 + b * .8)))];
      if (d(x, y, A - 5, B - 5) < 1 && CAVE.wings(x, y * 1.04)) c = CAVE.wings(x, (y - 1) * 1.04) ? '#1c1a20' : '#08080b'; px(X + x, Y + y, 1, 1, c);
    }
    px(X - 26, Y - B + 1, 16, 1, '#fffbe0'); px(X - 8, Y - B + 1, 3, 1, '#fffbe0');
  },
  frames: null, sign: null,
  open() { // the light at the end, four steps of a slow breath, and the lettering on the board
    const tones = ['#10283a', '#17465a', '#237183', '#46a7ab', '#9fe3d2', '#e6fff2'], [X, Y, W, H] = CAVE.r;
    CAVE.frames = [0, 1, 2, 3].map(n => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; for (let y = 176; y < 392; y++) for (let x = X; x < X + W; x++) { const v = CAVE.arch(x, y, 5); if (v <= 0 && CAVE.path(x, y) >= 0) { const u = CAVE.path(x, y), c = Math.abs(x - CAVE.x - 7) / (15 + (1 - u) * 26), b = BAYER[(y & 3) * 4 + (x & 3)] / 16; if ((u * 1.15 + n * .03) * (1 - c) > b) { g.fillStyle = u > .8 ? '#9fe3d2' : u > .5 ? '#46a7ab' : '#237183'; g.fillRect(x - X, y - Y, 1, 1); } continue; } if (v <= 0) { for (let i = 4; i > 1; i--) { const e = CAVE.arch(x, y, i); if (e > 0) { const f = 1 - Math.hypot(x - CAVE.x - 7, (y - 326) * .8) / (46 + n * 2), b = BAYER[(y & 3) * 4 + (x & 3)] / 16; if (f > 0 && f * .62 > b) { g.fillStyle = `rgba(70,167,171,${i === 4 ? .34 : .2})`; g.fillRect(x - X, y - Y, 1, 1); } break; } } continue; } const q = Math.min(1, v * 1.5) * 3.3 + 1.3 + n * .16 + BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5; g.fillStyle = tones[Math.max(0, Math.min(5, Math.round(q)))]; g.fillRect(x - X, y - Y, 1, 1); } return c; });
    const c = CAVE.sign = document.createElement('canvas'), g = c.getContext('2d'); c.width = 76; c.height = 16; g.font = '11px "Departure Mono", monospace'; stamp(g, 'BATCAVE', 38, 12, '#ffd75e');
  },
  draw(k, tick) {
    if (!CAVE.frames) CAVE.open(); const { px, ell, ctx: g } = k, [X, Y] = CAVE.r; g.imageSmoothingEnabled = false; g.drawImage(CAVE.frames[[0, 1, 2, 3, 3, 2, 1, 0][(tick >> 3) % 8]], 0, 0); g.drawImage(CAVE.sign, 732 - X, 208 - Y);
    const f = [0, 1, 0, 2, 1, 0, 2, 1][(tick >> 1) % 8]; px(721 - X, 278 - Y - f, 3, 4 + f, '#f08a2c'); px(722 - X, 279 - Y - (f >> 1), 1, 3 + (f >> 1), '#ffe07a'); px(719 - X, 282 - Y, 7, 1, '#ffb347'); // flame
    { const t = tick % 170; if (t > 60 && t < 150 && !(t > 98 && t < 102)) for (const [x, y] of [[757, 268], [772, 252]]) { if (y === 252 && t < 90) continue; px(x - X, y - Y, 2, 1, '#ffcf5e'); px(x + 4 - X, y - Y, 2, 1, '#ffcf5e'); } } // somebody hanging from the roof, watching
    for (let i = 0; i < 3; i++) { const t = (tick + i * 9) % 260; if (t > 62) continue; const u = t / 62, x = CAVE.x + 7 - u * (52 + i * 22) + Math.sin(u * 9 + i) * 7, y = 318 - u * 84 + Math.sin(u * 14 + i * 2) * 9, s = 1 + u * 2.2, up = (tick + i) % 4 < 2 ? -1 : 1; for (const d of [-1, 1]) { px(x - X + (d < 0 ? -s * 2 : 1), y - Y + up * s * .5, s * 2, Math.max(1, s * .7), '#0b0f17'); px(x - X + (d < 0 ? -s * 3 : s * 2), y - Y + up * s, s, 1, '#0b0f17'); } px(x - X - 1, y - Y - 1, 2, Math.max(2, s), '#0b0f17'); } // bats on their way out
    { const t = tick % 46, y = 246 + t * t * .16; if (y < 382) px(781 - X, y - Y, 1, 2, '#7fc4cf'); else if (t < 34) { px(777 - X, 382 - Y, 2, 1, '#7fc4cf'); px(784 - X, 382 - Y, 2, 1, '#7fc4cf'); } } // a drip
  },
};
// The screen closes in on the mouth of the cave in big pixels, and opens again on the way back
function caveIris(x, y, open, done) {
  const c = document.createElement('canvas'), S = Math.max(12, Math.round(Math.max(innerWidth, innerHeight) / 56)), w = c.width = Math.ceil(innerWidth / S), h = c.height = Math.ceil(innerHeight / S), g = c.getContext('2d'), far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / S + 6, t0 = performance.now(), ms = open ? 620 : 760;
  c.id = 'iris'; document.body.append(c); const cells = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) cells.push([i, j, Math.hypot(i + .5 - x / S, j + .5 - y / S) + BAYER[(j & 3) * 4 + (i & 3)] / 16 * 4]);
  const step = t => { if (!c.isConnected) return; const u = Math.min(1, Math.max(0, (t - t0) / ms)), e = open ? u * u : 1 - (1 - u) * (1 - u), r = open ? e * far : (1 - e) * far; g.clearRect(0, 0, w, h); for (const [i, j, d] of cells) if (d >= r) { g.fillStyle = d < r + 1.6 && u < 1 ? '#237183' : '#0b0807'; g.fillRect(i, j, 1, 1); } if (u < 1) requestAnimationFrame(step); else { if (open) c.remove(); done?.(); } }; step(t0);
}
