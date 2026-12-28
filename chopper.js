// Chopper, a small white Japanese Spitz. Sleeps under the desk, wakes up, stretches, goes for a wander.
// Fur is built from soft balls with ragged edges, shaded one pixel at a time.
const CHOPPER = {
  r: [150, 304, 340, 118], W: 104, H: 88, G: 80, unlit: {},
  x: 320, y: 385, left: true, mood: 'sleep', until: 260, tx: 320, near: false, trick: 0, legs: 0, since: 0, STEPS: 26, TROT: 18, RUN: 16, mouth: {}, ball: null, has: false,

  /* ---------- drawing ---------- */
  fur(k, parts) {
    const W = this.W, H = this.H, { px } = k, id = new Int8Array(W * H).fill(-1), lum = new Float32Array(W * H), soft = new Set();
    parts.forEach((p, n) => {
      if (p.soft) soft.add(n);
      if (p.ear) { const [t, a, b] = p.ear, s = (p, q, x, y) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = s(t, a, x + .5, y + .5), v = s(a, b, x + .5, y + .5), w = s(b, t, x + .5, y + .5); if ((u >= 0 && v >= 0 && w >= 0) || (u <= 0 && v <= 0 && w <= 0)) { id[y * W + x] = n; lum[y * W + x] = p.far ? .5 : .76; } } return; }
      p.b.forEach(([cx, cy, rx, ry], j) => {
        for (let y = Math.max(0, cy - ry - 3 | 0); y < Math.min(H, cy + ry + 4); y++) for (let x = Math.max(0, cx - rx - 4 | 0); x < Math.min(W, cx + rx + 5); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry, a = Math.atan2(v, u), d = Math.hypot(u, v), q = Math.max(6, Math.round((rx + ry) * .5)), tuft = ((a / (Math.PI * 2) + 1) * q + j * .4) % 1;
          if (d > 1 + (p.smooth ? 0 : (tuft - .4) * (Math.min(rx, ry) > 8 ? .2 : .14))) continue;
          const i = y * W + x, strand = p.smooth ? 0 : Math.sin(a * q * 1.6 + d * 8 + j) * .08 + (((x * 5 + y * 3) % 7) - 3) * .012, l = (p.far ? p.leg ? .4 : .47 : .8) - v * .27 - u * .1 - Math.max(0, d - .7) * .5 + strand;
          lum[i] = id[i] === n ? Math.max(lum[i], l) : l; id[i] = n;
        }
      });
    });
    const T = ['#858aa8', '#a9aec6', '#ccd0db', '#e6e6e5', '#f7f4eb', '#fffefa'];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, n = id[i], at = (a, b) => x + a < 0 || x + a >= W || y + b < 0 || y + b >= H ? -1 : id[i + a + b * W], N = [at(1, 0), at(-1, 0), at(0, 1), at(0, -1)];
      if (n < 0) { if (N.some(m => m >= 0)) px(x, y, 1, 1, '#2d2f45'); continue; }
      let l = lum[i] * 5.2 | 0; if (N.some(m => m > n && !soft.has(m) && !(parts[m].leg && parts[n].trunk))) l = Math.min(l, 1); px(x, y, 1, 1, T[Math.max(0, Math.min(5, l))]);
    }
  },
  paint(ctx, name) { // every pose faces left and stands on y = G
    const k = kit(ctx), { px, ell, poly, line } = k, [pose, a, b] = name.split(':'), f = +a || 0, e = '#20202c', pink = '#e5a99b', lip = '#4a4658';
    const eye = (x, y, shut) => { if (shut) { px(x - 2, y, 1, 1, e); px(x - 1, y + 1, 3, 1, e); px(x + 2, y, 1, 1, e); } else { ell(x, y, 2, 2, e); px(x - 1, y - 1, 1, 1, '#fff'); px(x + 1, y + 1, 1, 1, '#7a5a42'); } };
    if (pose === 'sleep') { // on his side, long nose on his paws, plume laid over his back
      const up = f % 3, tw = f === 3 ? 2 : 0;
      this.fur(k, [
        { b: [[62, 58 - up, 27, 17 + up / 2], [44, 62 - up / 2, 17, 15]] }, { b: [[81, 65, 14, 14]] }, { b: [[70, 77, 11, 3.6]], smooth: 1 },
        { b: [[92, 58, 7, 9], [87, 47 - up, 9, 9], [77, 42 - up, 10, 7], [67, 43 - up, 8, 5]] },
        { b: [[24, 78, 11, 3]], smooth: 1, far: 1 }, { ear: [[39, 46 + tw], [33, 57], [45, 59]], far: 1 }, { b: [[41, 66, 11, 12]] }, { b: [[27, 77, 12, 3.6]], smooth: 1 },
        { ear: [[29 - tw, 43 + tw], [23, 58], [37, 57]] }, { b: [[31, 63, 11, 10]] }, { b: [[22, 68, 8, 6], [16, 70, 7, 5]], smooth: 1, soft: 1 },
      ]);
      poly([[29 - tw, 47 + tw], [27, 56], [33, 55]], pink); px(8, 66, 5, 3, e); px(9, 69, 3, 1, e); px(9, 66, 2, 1, '#8a8da2'); line(11, 73, 19, 74, lip); px(18, 73, 2, 1, lip);
      px(21, 62, 2, 1, e); px(23, 63, 3, 1, e); px(26, 62, 1, 1, e); px(20, 61, 1, 1, e); px(22, 58, 3, 1, '#d8d6da'); for (const x of [17, 20]) px(x, 77, 1, 2, '#9a9db5');
    } else if (pose === 'sit') { // facing you: f wags the tail, b tilts the head and opens the smile
      const w = [-3, 0, 3, 0][f], t = b === 'tilt' ? 1 : 0, lean = { left: -.13, right: .13 }[b] || 0, happy = b === 'happy' || t || lean, r = (x, y) => { const q = t * .2 + lean, X = x - 52, Y = y - 44; return [52 + X * Math.cos(q) - Y * Math.sin(q), 44 + X * Math.sin(q) + Y * Math.cos(q)]; }, B = (x, y, ...s) => [...r(x, y), ...s];
      this.fur(k, [
        { b: [[74, 62, 9, 8], [80 + w, 52, 9, 9], [77 + w, 42, 8, 7], [71 + w, 37, 6, 5]] }, { b: [[52, 60, 18, 18]] }, { b: [[37, 71, 9, 8]] }, { b: [[67, 71, 9, 8]] },
        { b: [[45, 68, 5.5, 11]] }, { b: [[59, 68, 5.5, 11]] }, { b: [[44, 78, 6, 2.8]], smooth: 1 }, { b: [[60, 78, 6, 2.8]], smooth: 1 },
        { b: [[52, 53, 17, 12], [52, 61, 11, 9]] }, { ear: [r(39, 13), r(36, 30), r(50, 23)] }, { ear: [r(65, 13), r(54, 23), r(68, 30)] },
        { b: [B(52, 31, 15, 12), B(42, 38, 8, 8), B(62, 38, 8, 8)] }, { b: [B(52, 41, 8, 6.5), B(52, 45, 6, 5)], smooth: 1, soft: 1 },
      ]);
      poly([r(40, 17), r(40, 27), r(46, 23)], pink); poly([r(64, 17), r(58, 23), r(64, 27)], pink);
      for (const x of [43, 61]) { const p = r(x, 32).map(Math.round); if (happy && !t) { px(p[0] - 2, p[1] + 1, 1, 1, e); px(p[0] - 1, p[1], 3, 1, e); px(p[0] + 2, p[1] + 1, 1, 1, e); } else eye(p[0], p[1], b === 'blink'); }
      const [nx, ny] = r(52, 38).map(Math.round); px(nx - 3, ny - 1, 7, 3, e); px(nx - 2, ny + 2, 5, 1, e); px(nx - 1, ny + 3, 3, 1, e); px(nx - 2, ny - 1, 3, 1, '#8a8da2'); px(nx, ny + 4, 1, 2, lip);
      if (happy) { px(nx - 5, ny + 5, 1, 1, lip); px(nx + 5, ny + 5, 1, 1, lip); px(nx - 4, ny + 6, 9, 1, lip); px(nx - 3, ny + 7, 7, 2, '#6b2530'); px(nx - 2, ny + 8, 5, 4, '#ea808b'); px(nx - 1, ny + 12, 3, 1, '#ea808b'); px(nx, ny + 8, 1, 4, '#c95c6a'); } else { px(nx - 4, ny + 5, 1, 1, lip); px(nx - 3, ny + 6, 3, 1, lip); px(nx + 1, ny + 6, 3, 1, lip); px(nx + 4, ny + 5, 1, 1, lip); }
      for (const x of [42, 45, 58, 61]) px(x, 78, 1, 2, '#9a9db5');
    } else if (pose === 'front') { // mid-turn, on his feet and facing you. f lifts one paw, then the other
      const up = [0, 3, 0, -3][f], L = Math.max(0, up), R = Math.max(0, -up), hy = 28;
      this.fur(k, [
        { b: [[60, 36, 9, 9], [66, 28, 8, 8]] }, { b: [[43, 68, 4.4, 9], [43, 77, 5, 2.6]], far: 1 }, { b: [[61, 68, 4.4, 9], [61, 77, 5, 2.6]], far: 1 }, { b: [[52, 53, 16, 14]] },
        { b: [[46, 66 - L, 4.6, 9], [46, 78 - L, 5.4, 2.6]] }, { b: [[58, 66 - R, 4.6, 9], [58, 78 - R, 5.4, 2.6]] }, { b: [[52, 48, 15, 12], [52, 57, 10, 9]] },
        { ear: [[39, hy - 18], [36, hy - 1], [50, hy - 8]] }, { ear: [[65, hy - 18], [54, hy - 8], [68, hy - 1]] }, { b: [[52, hy, 15, 12], [42, hy + 7, 8, 8], [62, hy + 7, 8, 8]] }, { b: [[52, hy + 10, 8, 6.5], [52, hy + 14, 6, 5]], smooth: 1, soft: 1 },
      ]);
      poly([[40, hy - 14], [40, hy - 4], [46, hy - 8]], pink); poly([[64, hy - 14], [58, hy - 8], [64, hy - 4]], pink); eye(43, hy + 1, b === 'blink'); eye(61, hy + 1, b === 'blink');
      px(49, hy + 6, 7, 3, e); px(50, hy + 9, 5, 1, e); px(51, hy + 10, 3, 1, e); px(50, hy + 6, 3, 1, '#8a8da2'); px(48, hy + 12, 9, 1, lip); px(49, hy + 13, 7, 2, '#6b2530'); px(50, hy + 14, 5, 3, '#ea808b');
    } else { // side on: the walk, the trot, the gallop, standing, stretching, nose to the floor, or lying down with his head up
      const walk = pose === 'walk', trot = pose === 'trot', run = pose === 'run', bow = pose === 'bow', down = pose === 'rest', pick = pose === 'pick' ? +b : 0, gait = walk || trot || run, q = pose === 'turn' ? .6 : 1, u = f / (run ? this.RUN : trot ? this.TROT : this.STEPS), C = Math.PI * 2, R = Math.round, wave = (n, at) => Math.cos((u - at) * C * n);
      const deep = bow ? +b : 0, X = x => 54 + (x - 54) * q, breath = !gait && f % 4 > 1 ? 1 : 0;
      // How real dogs do it. down: the share of a stride a paw spends on the floor. px: floor covered in one stride. beat: when each paw lands, near back, near front, far back, far front.
      // walk: back, front, back, front, three paws down. trot: diagonal pairs. gallop: front, front, all four tucked in the air, back, back, all four stretched in the air.
      const G = run ? { down: .28, px: 48, beat: [.5, .13, .61, 0], lift: 8, past: 5 } : trot ? { down: .44, px: 36, beat: [0, .52, .5, .02], lift: 5.5, past: 2 } : { down: .62, px: 26, beat: [0, .22, .5, .72], lift: 4, past: 1 };
      const A = G.down * G.px / 2, tuck = run ? wave(1, .42) : 0; // tuck: 1 with the back rounded and the legs gathered, -1 at full stretch
      const sh = run ? R(wave(1, .2) * 2 - Math.max(0, wave(2, .42))) : trot ? R(wave(2, .2) * 1.2) : walk ? R(wave(2, .24) * .8) : R(deep * 12 + pick * 4), hp = run ? R(wave(1, .72) * 2 - Math.max(0, wave(2, .42))) : trot ? R(wave(2, .2) * 1.2) : walk ? R(wave(2, .02) * .8) : 0, nod = run ? 4 + R(wave(1, .28) * 2) : trot ? 1 + R(wave(2, .28)) : walk ? R(wave(2, .3) * 1.1) : 0;
      const wag = n => gait ? Math.sin((run ? u : u * 2) * C - n * .6) * (1 + n * .35) : [0, 1.4, 0, -1.4][f % 4] * (n * .4 + .4);
      const keys = (K, s) => { let i = 1; while (i < K.length - 1 && s > K[i][0]) i++; const [a, x] = K[i - 1], [c, y] = K[i], t = (s - a) / (c - a); return x + (y - x) * t * t * (3 - 2 * t); };
      // one paw through a whole stride: flat on the floor and carried back with it, then up, folded, swung forward and reaching for the floor again
      const paw = n => { const p = ((u - G.beat[n]) % 1 + 1) % 1; if (p < G.down) return [p * G.px - A, 0, 0]; const s = (p - G.down) / (1 - G.down); return [keys([[0, A], [.16, A + G.past], [.84, -A - G.past], [1, -A]], s), keys([[0, 0], [run ? .22 : .4, G.lift], [run ? .7 : .8, G.lift * (run ? .8 : .45)], [1, 0]], s), keys([[0, 0], [run ? .22 : .35, 1], [.6, .8], [.9, 0], [1, 0]], s)]; };
      const joint = (a, c, l1, l2, dir) => { const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.min(l1 + l2 - .1, Math.hypot(dx, dy)), m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)), n = Math.hypot(dx, dy) || 1; return [a[0] + dx / n * m + dir * dy / n * h, a[1] + dy / n * m - dir * dx / n * h]; };
      const bone = (a, c, r1, r2) => { const N = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 2) || 1; return Array.from({ length: N + 1 }, (_, i) => { const s = i / N, r = r1 + (r2 - r1) * s; return [a[0] + (c[0] - a[0]) * s, a[1] + (c[1] - a[1]) * s, r, r]; }); }, toes = [];
      // A leg is one piece of fur, wide where it leaves the body and narrow at the paw. The far pair stands a little higher on the floor and in the shade.
      const paws = (g, curl, far) => { if (!far) toes.push([g[0] - 1 + curl * 2, g[1] + curl, curl]); return [[g[0] - 1.4 + curl * 2, g[1] + .2 + curl * .8, 5.2 - curl * 1.2, 2.9 + curl * .5]]; };
      // front: shoulder, elbow against the ribs, a straight forearm, a wrist that folds under. back: a round thigh, the knee forward, the hock back
      const front = (x, n, far) => { const [o, up, curl] = gait ? paw(n) : [deep ? -9 * deep : pick * -3, 0, 0], a = [X(x) + tuck * 2 + o * .1, 52 + sh * .9], g = [X(x) + tuck * 2 + o, 76.8 - up - (far ? 1.5 : 0)], c = [g[0] + .8 - curl * 4, g[1] - 6 + curl * 1.5], el = joint(a, c, 9.5, 10, 1); return { b: [...bone(a, el, 8, 6.2), ...bone(el, c, 5.8, 4), ...bone(c, g, 4, 3.6), ...paws(g, curl, far)], far, leg: 1 }; };
      const back = (x, n, far) => { const [o, up, curl] = gait ? paw(n) : [0, 0, 0], a = [X(x) - tuck * 3.5, 50 + hp], g = [X(x) - tuck * 3.5 + 1 + o, 76.8 - up - (far ? 1.5 : 0)], hock = [g[0] + 3.6 - o * .15 + curl, g[1] - 8 + curl * 1.5], kn = joint(a, hock, 10.5, 11, -1); return { b: [...bone(a, kn, 10.5, 7.6), ...bone(kn, hock, 7, 4.1), ...bone(hock, g, 4, 3.6), ...paws(g, curl * .7, far)], far, leg: 1 }; };
      const hx = R(X(24) - (down ? -4 : deep * 2 + (run ? 4 - tuck * 2 : 0) + pick * 2)), hy = R((down ? 30 : 31) + nod + sh * .4 + (down ? 16 : deep * 7 + pick * 32)), ear = run ? 3 + R(wave(1, .75) * 1.4) : gait ? R(wave(2, .55) * .9) : 0, by = 3 + hp - breath * .4, hipX = -tuck * 3;
      this.mouth[name] = [hx - 13 - this.W / 2, hy + 9 - this.G];
      const head = [pick ? { b: [[hx + 13, hy + 10 - pick * 19, 12, 12]] } : { b: [[hx + 12, hy + 13, 12, 13]] }, { ear: [[hx + 2, hy - 21 + ear], [hx - 6, hy - 6], [hx + 9, hy - 7]] }, { b: [[hx + 2, hy, 12, 10.5], [hx + 7, hy + 6, 9, 8]] }, { b: [[hx - 6, hy + 4, 8, 6], [hx - 11, hy + 5, 7, 5]], smooth: 1, soft: 1 }];
      const farEar = { ear: [[hx + 12, hy - 19 + ear], [hx + 4, hy - 7], [hx + 16, hy - 4]], far: 1 };
      if (down) this.fur(k, [
        { b: [[62, 59 - breath, 27, 17], [44, 63, 17, 15]] }, { b: [[81, 65, 14, 14]] }, { b: [[70, 77, 11, 3.6]], smooth: 1 }, { b: [[92, 57, 7, 9], [88 + wag(1), 46, 9, 9], [79 + wag(2), 40, 10, 7], [69 + wag(3), 41, 8, 5]] },
        { b: [[24, 78, 11, 3]], smooth: 1, far: 1 }, farEar, { b: [[42, 65, 12, 12]] }, { b: [[27, 77, 12, 3.6]], smooth: 1 }, ...head,
      ]);
      else this.fur(k, [
        front(45, 3, 1), back(77, 2, 1), { b: [[X(79) + hipX, 42 + by, 8, 9], [X(84) + hipX + wag(1), 32 + by, 9, 9], [X(78) + hipX + wag(2), 23 + by, 10, 7.5], [X(68) + hipX + wag(3), 23 + by, 8, 6], [X(62) + hipX + wag(4), 27 + by, 5, 4]] },
        { b: [[X(55), 48.5 + (sh + hp) * .45 - tuck * 2, 20 * q, 11], [X(70) + hipX, 48.5 + by - 3, 12.5, 11.5], [X(39) + tuck * 1.5, 49.5 + sh * .9, 12.5, 12.5]], trunk: 1 }, back(71, 0, 0), front(39, 1, 0), { b: [[X(38) + tuck * 1.5, 49 + sh * .9, 10.5, 10]], soft: 1 }, farEar, ...head,
      ]);
      for (const [x, y, c] of toes) if (c < .5) for (const d of [-3, 0]) px(R(x + d), R(y + 1), 1, 2, '#9a9db5');
      const shut = b === 'blink' || deep > .8, full = b === 'full' || pick; // full: something in his mouth
      poly([[hx + 2, hy - 17 + ear], [hx - 2, hy - 8], [hx + 4, hy - 9]], pink); px(hx - 19, hy + 1, 5, 3, e); px(hx - 18, hy + 4, 3, 1, e); px(hx - 18, hy + 1, 2, 1, '#8a8da2'); eye(hx - 5, hy - 2, shut);
      line(hx - 15, hy + 9, hx - 6, hy + 9, lip); px(hx - 6, hy + 8, 2, 1, lip); if (!down && !full && (pose !== 'stand' || b === 'happy')) { const pant = walk ? (f / 8 | 0) % 2 : gait ? (f / 4 | 0) % 2 : f & 1; px(hx - 12, hy + 10, 7, 2, '#6b2530'); px(hx - 11, hy + 11, 4, 3 + pant, '#ea808b'); px(hx - 10, hy + 14 + pant, 2, 1, '#ea808b'); }
    }
  },
  bed(k) { // the empty cushion, part of the room
    const { px, ell, tiny } = k, X = 320, Y = 384;
    ell(X, Y + 8, 66, 12, 'rgba(20,14,16,.45)'); ell(X, Y + 3, 63, 15, P.k); ell(X, Y + 3, 62, 14, '#24505a'); ell(X, Y, 62, 13, '#3f7f86'); ell(X, Y - 2, 58, 11, '#54989c'); ell(X, Y - 1, 54, 10, '#1f444d'); ell(X, Y, 53, 9, '#e9d8b0');
    for (let i = 0; i < 44; i++) px(X - 50 + i * 37 % 100, Y - 6 + i * 7 % 13, 3, 1, '#d6c193'); for (let x = -56; x < 58; x += 7) if (Math.abs(x) > 21) px(X + x, Y + 8 + Math.round(5 * Math.sqrt(Math.max(0, 1 - (x / 62) ** 2))), 3, 1, '#e9d8b0');
    px(X - 18, Y + 8, 37, 9, P.k); px(X - 17, Y + 9, 35, 7, P.yel); tiny('CHOPPER', X - 13, Y + 10, '#5a3517');
  },

  /* ---------- behaviour ---------- */
  // Moods last a number of ticks. Walking and changing pose run on a faster clock of their own, in glide().
  queue: [], trips: 0,
  set(m, n, tick) { this.mood = m; this.since = tick; this.until = tick + n; },
  play(list, then) { this.queue = list.map(q => [...q]); this.then = then; this.mood = 'act'; },
  get quick() { return this.mood === 'walk' || this.mood === 'act' || this.mood === 'run'; },
  get faces() { return ['sit', 'love', 'woof', 'jump', 'beg', 'pet'].includes(this.mood); },
  react(tick, still) { // a click: three different answers
    this.trick = (this.trick + 1) % 3; const m = ['love', 'woof', 'jump'][this.trick], go = () => this.set(m, 42, this.now), asleep = this.mood === 'sleep'; this.now = tick;
    if (still || this.faces) go(); else this.play(asleep ? [['rest:0:', 5], ['front:0:', 4]] : [['turn:0:', 2], ['front:0:', 3]], go);
    if (asleep) this.trips = 1; return this.trick;
  },
  up() { return this.mood === 'sleep' ? [['rest:0:', 3], ['bow:0:.5', 2], ['stand:0:', 2]] : this.faces ? [['front:1:', 2], ['turn:0:', 2]] : [['stand:0:', 1]]; }, // on his feet, quickly
  /* fetch. The ball is { x, y, live, held }: live while it still moves, held while somebody has it */
  watch() { // somebody picked the ball up: sit and stare at it
    this.has = false; if (this.mood === 'beg') return; const eye = () => this.set('beg', 1e6, this.now); this.play(this.mood === 'sleep' ? [['rest:0:', 3], ['front:0:', 3]] : this.faces ? [['sit:0:', 1]] : [['turn:0:', 2], ['front:0:', 2]], eye);
  },
  chase(ball) { this.ball = ball; this.has = false; this.play(this.up(), () => this.dash()); },
  dash() { this.mood = 'run'; this.legs = this.dashed = 0; this.fast = false; },
  settle(n) { this.set('beg', n, this.now); this.trips = 0; },
  stop() { this.ball = null; this.has = false; if (this.mood === 'run' || this.mood === 'act' || this.mood === 'beg') this.play([['stand:0:', 4], ['turn:0:', 2], ['front:0:', 3]], () => this.settle(20)); },
  visit(x, then) { this.ball = null; this.has = false; this.play(this.up(), () => { this.goal = { x, y: 402, then }; this.dash(); }); }, // run somewhere for a reason of his own
  sprint() { // he sets off and pulls up at a trot, two pixels of floor a frame, and gallops in between, three a frame. With something in his mouth he only trots
    const b = this.ball, g = this.goal, side = b && !g ? (Math.abs(b.x - this.x) < 8 ? this.left : b.x < this.x) : null, tx = g ? g.x : b.x + (side ? 45 : -45), ty = g ? g.y : b.y, d = tx - this.x;
    this.y += Math.max(-2, Math.min(2, ty - this.y));
    if (Math.abs(d) > 3) { const fast = !this.has && ++this.dashed > 9 && Math.abs(d) > 40, [n, v] = fast ? [this.RUN, 3] : [this.TROT, 2]; if (fast !== this.fast) { this.legs = Math.round(this.legs / (fast ? this.TROT : this.RUN) * n); this.fast = fast; } this.left = d < 0; this.x += Math.sign(d) * v; this.legs = (this.legs + 1) % n; this.wait = false; return; }
    this.x = tx; if (g) { this.goal = null; return g.then(); }
    this.left = side; this.wait = true; if (b.live || b.held || Math.abs(ty - this.y) > 1) return;
    this.play([['pick:0:.5', 2], ['pick:0:1', 4]], () => { this.has = true; this.on?.('got'); this.play([['pick:0:1', 2], ['pick:0:.5', 2], ['stand:0:full', 3]], () => { this.goal = { x: this.home?.() ?? 320, y: 398, then: () => this.drop() }; this.dash(); }); });
  },
  drop() { this.play([['stand:0:full', 2], ['pick:0:.5', 2], ['pick:0:1', 4]], () => { this.has = false; this.ball = null; this.on?.('back'); this.play([['pick:0:1', 2], ['pick:0:.5', 2], ['stand:0:', 3], ['turn:0:', 2], ['front:0:', 3]], () => this.settle(110)); }); },
  lips(tick) { const n = this.pose(tick), [x, y] = this.mouth[n] || [-45, -40]; return [this.x + (this.left ? x : -x), this.y + y - this.hop(tick)]; }, // where his mouth is in the room
  pet(on) { // a hand on his back
    if (on) { if (this.mood === 'pet') return; this.goal = this.ball = null; this.has = false; const go = () => this.set('pet', 1e6, this.now); this.faces ? go() : this.play(this.mood === 'sleep' ? [['rest:0:', 4], ['front:0:', 3]] : [['turn:0:', 2], ['front:0:', 2]], go); }
    else if (this.mood === 'pet') this.set('love', 26, this.now); else if (this.mood === 'act') this.then = () => this.set('love', 26, this.now);
  },
  go(x, y, then) { // turn to face the way he is going, then set off
    const left = x < this.x, set = () => { Object.assign(this, { tx: x, ty: y, then, mood: 'walk', legs: 4, pace: 0 }); };
    if (Math.abs(x - this.x) < 2) { this.x = x; this.y = y; return then(); }
    if (this.faces) this.play([['front:1:', 4], ['front:3:', 4], ['turn:0:', 3, left], ['stand:0:', 2]], set);
    else if (left !== this.left) this.play([['turn:0:', 3], ['front:1:', 4], ['front:3:', 4], ['turn:0:', 3, left], ['stand:0:', 2]], set);
    else set();
  },
  get beat() { return this.mood === 'walk' ? 38 : 33; }, // milliseconds between two calls of glide()
  glide() { // one stride frame of the walk is exactly one pixel of floor, so his paws never slide
    if (this.mood === 'run') return this.sprint();
    if (this.mood === 'walk') {
      const dx = this.tx - this.x, n = Math.abs(dx); this.pace++; if ((this.pace < 10 || n < 8) && this.pace % 2) return; // ease off and in
      if (n < 1) { this.x = this.tx; this.y = this.ty; return this.then(); }
      this.left = dx < 0; this.x += Math.sign(dx); this.y += (this.ty - this.y) / n; this.legs = (this.legs + 1) % this.STEPS;
    } else if (this.mood === 'act') {
      const q = this.queue[0]; if (!q) return this.then(); if (q.length > 2) this.left = q[2]; if (--q[1] <= 0) { this.queue.shift(); if (!this.queue.length) this.queue.last = q[0]; }
    }
  },
  step(tick, watched) {
    this.now = tick; if (this.quick || tick < this.until) return;
    const reach = watched ? 34 : 104, sit = n => () => this.play([['stand:0:', 5], ['turn:0:', 3], ['front:0:', 4]], () => this.set('sit', n, this.now));
    if (this.mood === 'sleep') { this.trips = 2; this.play([['rest:0:blink', 10], ['rest:0:', 22], ['rest:0:blink', 4], ['rest:2:', 14], ['bow:0:.5', 4], ['bow:0:1', 12], ['bow:1:1', 12], ['bow:0:.5', 4], ['stand:0:', 10]], () => this.set('look', 14, this.now)); }
    else if (this.trips > 0) { this.trips--; const side = this.x > 320 ? -1 : 1; this.go(Math.round(320 + side * (reach * (.55 + Math.random() * .45))), watched ? 392 : 400 + Math.random() * 14, Math.random() < .5 ? sit(34) : () => this.set('look', 34, this.now)); }
    else this.go(320, 385, () => { const lie = [['stand:0:', 8], ['rest:0:', 26], ['rest:0:blink', 5], ['rest:2:', 16], ['rest:0:blink', 14]]; this.play(this.left ? lie : [['turn:0:', 3], ['front:1:', 4], ['turn:0:', 3, true], ...lie], () => this.set('sleep', 260 + Math.random() * 240, this.now)); });
  },
  pose(tick) {
    const t = tick - this.since; switch (this.mood) {
      case 'sleep': return tick % 150 < 6 ? 'sleep:3' : 'sleep:' + [0, 1, 2, 2, 1, 0][(tick / 6 | 0) % 6];
      case 'walk': return 'walk:' + this.legs; case 'run': return this.wait ? `stand:${(tick >> 1) % 4}:happy` : `${this.fast ? 'run' : 'trot'}:${this.legs}:${this.has ? 'full' : ''}`; case 'beg': return `sit:${(t >> 1) % 4}:${t % 40 > 26 ? 'tilt' : 'happy'}`; case 'pet': return `sit:${(t >> 1) % 4}:${(t / 9 | 0) % 2 ? 'left' : 'right'}`; case 'act': return this.queue[0] ? this.queue[0][0] : this.queue.last;
      case 'look': return `stand:${(t >> 2) % 4}:${t % 26 < 3 ? 'blink' : 'happy'}`; case 'sit': return `sit:${(t >> 2) % 4}:${t % 26 < 3 ? 'blink' : ''}`;
      case 'love': return `sit:${(t >> 1) % 4}:tilt`; case 'woof': return `sit:${(t >> 1) % 4}:${t % 14 < 7 ? 'happy' : ''}`; default: return `sit:${(t >> 1) % 4}:happy`;
    }
  },
  hop(tick) { const t = tick - this.since; return this.mood === 'jump' && t < 32 ? Math.abs(Math.sin(t / 8 * Math.PI)) * 9 : this.mood === 'woof' && t % 14 < 3 ? 2 : 0; },
  over(k, tick) { // what floats above him. x and y are inside the canvas
    const [rx, ry] = this.r, X = this.x - rx, Y = this.y - ry, t = tick - this.since, { px, tiny, ctx, box } = k;
    if (this.mood === 'sleep') for (let i = 0; i < 3; i++) { const q = (tick + i * 20) % 60, a = Math.sin(q / 60 * Math.PI); if (a > .25) { ctx.globalAlpha = a * .8; tiny('Z', X - 40 - q * .13 + Math.sin(q / 6 + i) * 2, Y - 42 - q * .4, '#f3ecd6'); } }
    if (this.mood === 'love' || this.mood === 'jump' || this.mood === 'pet') for (let i = 0; i < 4; i++) { const q = (t + i * 7) % 28, a = Math.sin(q / 28 * Math.PI), x = X - 24 + i * 15 + Math.sin(q / 5 + i) * 2, y = Y - 50 - q * .8; if (a > .25) { ctx.globalAlpha = a; for (const [u, v, w, h] of [[0, 0, 2, 2], [3, 0, 2, 2], [0, 1, 5, 2], [1, 3, 3, 1], [2, 4, 1, 1]]) px(x + u, y + v, w, h, P.redL); } }
    ctx.globalAlpha = 1; if (this.mood === 'beg' && this.cry && t > 14 && t % 40 < 24) { const w = this.cry.length * 4 + 5; box(X + 22, Y - 78, w, 11, '#fff6e2'); px(X + 24, Y - 68, 4, 2, '#fff6e2'); px(X + 23, Y - 67, 1, 3, P.k); tiny(this.cry, X + 25, Y - 75, '#8e2328'); }
    if (this.mood === 'woof' && t % 14 < 9) { box(X + 22, Y - 78, 25, 11, '#fff6e2'); px(X + 24, Y - 68, 4, 2, '#fff6e2'); px(X + 23, Y - 67, 1, 3, P.k); tiny('WOOF!', X + 25, Y - 75, '#8e2328'); }
  },
};
