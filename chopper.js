// Chopper, a small white Japanese Spitz. Sleeps under the desk, wakes up, stretches, goes for a wander.
// Fur is built from soft balls with ragged edges, shaded one pixel at a time.
const CHOPPER = {
  r: [150, 304, 340, 118], W: 104, H: 88, G: 80, unlit: {},
  x: 320, y: 385, left: true, mood: 'sleep', until: 260, tx: 320, near: false, trick: 0, legs: 0, since: 0, STEPS: 20,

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
          const i = y * W + x, strand = p.smooth ? 0 : Math.sin(a * q * 1.6 + d * 8 + j) * .08 + (((x * 5 + y * 3) % 7) - 3) * .012, l = (p.far ? .52 : .8) - v * .27 - u * .1 - Math.max(0, d - .7) * .5 + strand;
          lum[i] = id[i] === n ? Math.max(lum[i], l) : l; id[i] = n;
        }
      });
    });
    const T = ['#858aa8', '#a9aec6', '#ccd0db', '#e6e6e5', '#f7f4eb', '#fffefa'];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, n = id[i], at = (a, b) => x + a < 0 || x + a >= W || y + b < 0 || y + b >= H ? -1 : id[i + a + b * W], N = [at(1, 0), at(-1, 0), at(0, 1), at(0, -1)];
      if (n < 0) { if (N.some(m => m >= 0)) px(x, y, 1, 1, '#2d2f45'); continue; }
      let l = lum[i] * 5.2 | 0; if (N.some(m => m > n && !soft.has(m))) l = Math.min(l, 1); px(x, y, 1, 1, T[Math.max(0, Math.min(5, l))]);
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
      const w = [-3, 0, 3, 0][f], t = b === 'tilt' ? 1 : 0, happy = b === 'happy' || t, r = (x, y) => { const q = t * .2, X = x - 52, Y = y - 44; return [52 + X * Math.cos(q) - Y * Math.sin(q), 44 + X * Math.sin(q) + Y * Math.cos(q)]; }, B = (x, y, ...s) => [...r(x, y), ...s];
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
    } else { // side on: the walk, standing, stretching, or lying down with his head up
      const walk = pose === 'walk', bow = pose === 'bow', down = pose === 'rest', q = pose === 'turn' ? .6 : 1, u = f / this.STEPS, S = Math.sin, C = Math.PI * 2, R = Math.round;
      const deep = bow ? +b : 0, X = x => 54 + (x - 54) * q, breath = !walk && f % 4 > 1 ? 1 : 0;
      // the shoulders dip as a front paw lands, the hips as a back one does, and the head nods a beat later
      const sh = walk ? R(S((u * 2 + .02) * C) * .9) : R(deep * 14), hp = walk ? R(S((u * 2 + .52) * C) * .9) : 0, nod = walk ? R(S((u * 2 - .14) * C) * 1.2) : 0, wag = n => walk ? S(u * C * 2 - n * .7) * (1 + n * .35) : [0, 1.4, 0, -1.4][f % 4] * (n * .4 + .4);
      // one paw through a whole stride: flat on the floor and moving back with it, then up, folded and forward
      const paw = p => { p = ((p % 1) + 1) % 1; const D = .6; if (p < D) return [p / D * 12 - 6, 0, 0]; const s = (p - D) / (1 - D), z = s * s * (3 - 2 * s); return [6 - z * 12, S(Math.pow(s, .8) * Math.PI) * 5, S(s * Math.PI) * (1 - s * .7)]; };
      const joint = (a, c, l1, l2, dir) => { const dx = c[0] - a[0], dy = c[1] - a[1], d = Math.min(l1 + l2 - .1, Math.hypot(dx, dy)), m = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)), n = Math.hypot(dx, dy) || 1; return [a[0] + dx / n * m + dir * dy / n * h, a[1] + dy / n * m - dir * dx / n * h]; };
      const bone = (a, c, r1, r2) => [0, .34, .67, 1].map(s => [a[0] + (c[0] - a[0]) * s, a[1] + (c[1] - a[1]) * s, r1 + (r2 - r1) * s, r1 + (r2 - r1) * s + .4]);
      const front = (x, p, far) => { const [o, up, curl] = walk ? paw(p) : [deep ? -9 * deep : 0, 0, 0], a = [X(x), 57 + sh * .8], c = [X(x) + o + curl * 2, 74 - up - curl], el = joint(a, c, 9.5, 9.5, 1); return { b: [...bone(a, el, 6, 4.2), ...bone(el, c, 4, 3.2), [c[0] - 1.5 + curl * 2.5, c[1] + 3.6 + curl * .6, 4.8 - curl, 2.6 + curl * .6]], far }; };
      const back = (x, p, far) => { const [o, up, curl] = walk ? paw(p) : [0, 0, 0], a = [X(x), 53 + hp], g = [X(x) + 1 + o, 77.6 - up], hock = [g[0] + 3.2 + curl * 2, g[1] - 6.5 + curl * 1.5], kn = joint(a, hock, 11, 10, -1); return { b: [...bone(a, kn, 8, 5.6), ...bone(kn, hock, 5, 3.2), ...bone(hock, [g[0] + 1, g[1] - 1], 3.1, 3), [g[0] - 1.5 + curl * 2, g[1], 4.8, 2.6]], far }; };
      const hx = R(X(24) - (down ? -4 : deep * 2)), hy = R(30 + nod + sh * .4 + (down ? 16 : deep * 9)), ear = walk ? R(S((u * 2 - .3) * C) * .9) : 0, by = hp - breath * .4;
      const head = [{ b: [[hx + 12, hy + 13, 12, 13]] }, { ear: [[hx + 2, hy - 21 + ear], [hx - 6, hy - 6], [hx + 9, hy - 7]] }, { b: [[hx + 2, hy, 12, 10.5], [hx + 7, hy + 6, 9, 8]] }, { b: [[hx - 6, hy + 4, 8, 6], [hx - 11, hy + 5, 7, 5]], smooth: 1, soft: 1 }];
      const farEar = { ear: [[hx + 12, hy - 19 + ear], [hx + 4, hy - 7], [hx + 16, hy - 4]], far: 1 };
      if (down) this.fur(k, [
        { b: [[62, 59 - breath, 27, 17], [44, 63, 17, 15]] }, { b: [[81, 65, 14, 14]] }, { b: [[70, 77, 11, 3.6]], smooth: 1 }, { b: [[92, 57, 7, 9], [88 + wag(1), 46, 9, 9], [79 + wag(2), 40, 10, 7], [69 + wag(3), 41, 8, 5]] },
        { b: [[24, 78, 11, 3]], smooth: 1, far: 1 }, farEar, { b: [[42, 65, 12, 12]] }, { b: [[27, 77, 12, 3.6]], smooth: 1 }, ...head,
      ]);
      else this.fur(k, [
        front(41, u + .25, 1), back(75, u + .5, 1), { b: [[X(79), 45 + by, 8, 9], [X(83) + wag(1), 34 + by, 9, 9], [X(77) + wag(2), 25 + by, 10, 7.5], [X(67) + wag(3), 25 + by, 8, 6], [X(61) + wag(4), 29 + by, 5, 4]] },
        back(71, u, 0), { b: [[X(56), 50 + (sh + hp) * .45, 20 * q, 12.5], [X(70), 49 + by, 13, 12], [X(39), 50 + sh * .9, 13, 13.5]] }, front(37, u + .75, 0), { b: [[X(40), 52 + sh * .9, 10, 10]], soft: 1 }, farEar, ...head,
      ]);
      const shut = b === 'blink' || deep > .8;
      poly([[hx + 2, hy - 17 + ear], [hx - 2, hy - 8], [hx + 4, hy - 9]], pink); px(hx - 19, hy + 1, 5, 3, e); px(hx - 18, hy + 4, 3, 1, e); px(hx - 18, hy + 1, 2, 1, '#8a8da2'); eye(hx - 5, hy - 2, shut);
      line(hx - 15, hy + 9, hx - 6, hy + 9, lip); px(hx - 6, hy + 8, 2, 1, lip); if (!down && (pose !== 'stand' || b === 'happy')) { const pant = walk ? (f / 5 | 0) % 2 : f & 1; px(hx - 12, hy + 10, 7, 2, '#6b2530'); px(hx - 11, hy + 11, 4, 3 + pant, '#ea808b'); px(hx - 10, hy + 14 + pant, 2, 1, '#ea808b'); }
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
  get quick() { return this.mood === 'walk' || this.mood === 'act'; },
  get faces() { return ['sit', 'love', 'woof', 'jump'].includes(this.mood); },
  react(tick, still) { // a click: three different answers
    this.trick = (this.trick + 1) % 3; const m = ['love', 'woof', 'jump'][this.trick], go = () => this.set(m, 42, this.now), asleep = this.mood === 'sleep'; this.now = tick;
    if (still || this.faces) go(); else this.play(asleep ? [['rest:0:', 5], ['front:0:', 4]] : [['turn:0:', 2], ['front:0:', 3]], go);
    if (asleep) this.trips = 1; return this.trick;
  },
  go(x, y, then) { // turn to face the way he is going, then set off
    const left = x < this.x, set = () => { Object.assign(this, { tx: x, ty: y, then, mood: 'walk', legs: 4, pace: 0 }); };
    if (Math.abs(x - this.x) < 2) { this.x = x; this.y = y; return then(); }
    if (this.faces) this.play([['front:1:', 4], ['front:3:', 4], ['turn:0:', 3, left], ['stand:0:', 2]], set);
    else if (left !== this.left) this.play([['turn:0:', 3], ['front:1:', 4], ['front:3:', 4], ['turn:0:', 3, left], ['stand:0:', 2]], set);
    else set();
  },
  glide() { // about thirty times a second. One stride frame is exactly one pixel of floor, so his paws never slide
    if (this.mood === 'walk') {
      const dx = this.tx - this.x, n = Math.abs(dx); this.pace++; if ((this.pace < 12 || n < 8) && this.pace % 2) return; // ease off and in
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
      case 'walk': return 'walk:' + this.legs; case 'act': return this.queue[0] ? this.queue[0][0] : this.queue.last;
      case 'look': return `stand:${(t >> 2) % 4}:${t % 26 < 3 ? 'blink' : 'happy'}`; case 'sit': return `sit:${(t >> 2) % 4}:${t % 26 < 3 ? 'blink' : ''}`;
      case 'love': return `sit:${(t >> 1) % 4}:tilt`; case 'woof': return `sit:${(t >> 1) % 4}:${t % 14 < 7 ? 'happy' : ''}`; default: return `sit:${(t >> 1) % 4}:happy`;
    }
  },
  hop(tick) { const t = tick - this.since; return this.mood === 'jump' && t < 32 ? Math.abs(Math.sin(t / 8 * Math.PI)) * 9 : this.mood === 'woof' && t % 14 < 3 ? 2 : 0; },
  over(k, tick) { // what floats above him. x and y are inside the canvas
    const [rx, ry] = this.r, X = this.x - rx, Y = this.y - ry, t = tick - this.since, { px, tiny, ctx, box } = k;
    if (this.mood === 'sleep') for (let i = 0; i < 3; i++) { const q = (tick + i * 20) % 60, a = Math.sin(q / 60 * Math.PI); if (a > .25) { ctx.globalAlpha = a * .8; tiny('Z', X - 40 - q * .13 + Math.sin(q / 6 + i) * 2, Y - 42 - q * .4, '#f3ecd6'); } }
    if (this.mood === 'love' || this.mood === 'jump') for (let i = 0; i < 4; i++) { const q = (t + i * 7) % 28, a = Math.sin(q / 28 * Math.PI), x = X - 24 + i * 15 + Math.sin(q / 5 + i) * 2, y = Y - 50 - q * .8; if (a > .25) { ctx.globalAlpha = a; for (const [u, v, w, h] of [[0, 0, 2, 2], [3, 0, 2, 2], [0, 1, 5, 2], [1, 3, 3, 1], [2, 4, 1, 1]]) px(x + u, y + v, w, h, P.redL); } }
    ctx.globalAlpha = 1; if (this.mood === 'woof' && t % 14 < 9) { box(X + 22, Y - 78, 25, 11, '#fff6e2'); px(X + 24, Y - 68, 4, 2, '#fff6e2'); px(X + 23, Y - 67, 1, 3, P.k); tiny('WOOF!', X + 25, Y - 75, '#8e2328'); }
  },
};
