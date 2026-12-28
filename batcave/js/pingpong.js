// Table tennis: ball flight with drag and spin, rules to 11, and a rival. No graphics, so it can be checked on its own.
// The player stands at -x and looks along +x. Heights are from the floor.
//
// Time runs in fixed steps, so a ball that has just been hit can be followed to its end before it moves. Every hit works out
// at once where the other side should meet the ball and when. Bats start their swing from that, and so arrive on time.
export const HX = 1.37, HZ = .7625, TOP = .76, NET = .9125, BR = .02, REACH = 1.55, H = 1 / 400;
const DRAG = .11, LIFT = .0045, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a);
export const fly = (b, h = H) => { // top: negative dips a ball flying to +x. side: positive curves it to +z
  const s = Math.hypot(b.vx, b.vy, b.vz), k = DRAG * s; b.vx += (-k * b.vx - LIFT * b.top * b.vy) * h; b.vy += (-9.81 - k * b.vy + LIFT * b.top * b.vx) * h; b.vz += (-k * b.vz + LIFT * (b.side || 0) * Math.abs(b.vx)) * h;
  b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
};
export const bounce = b => { b.y = TOP + BR; b.vy = Math.abs(b.vy) * .89; b.vx -= (b.vx + b.top * BR) * .08; b.top *= .7; b.side = (b.side || 0) * .6; };
const onTable = b => Math.abs(b.x) < HX + .008 && Math.abs(b.z) < HZ + .008;

// Follows a hit to its end. serving: the ball owes a bounce on its own side first.
// Gives the bounces, the height over the net, and where the other side can best meet it (null when it is not a good ball).
export function follow(b0, dir, serving = false, quick = false, h = H) {
  const b = { ...b0 }, out = { hits: [], net: null, good: false, meet: null }, need = serving ? 2 : 1; let best = 1e9;
  for (let i = 1, N = 2.75 / h; i < N; i++) {
    const px = b.x; fly(b, h); const t = i * h;
    if (px * b.x <= 0 && out.net === null) out.net = b.y;
    if (b.y < TOP + BR && b.vy < 0 && b.y > TOP - .03 && onTable(b)) { const own = b.x * dir < 0; out.hits.push([b.x, b.z, t]); if (own !== (serving && out.hits.length === 1) || out.hits.length > need) return out; bounce(b); if (out.hits.length === need) { out.good = out.net !== null && out.net > NET + BR; if (quick || !out.good) return out; } }
    if (b.y < BR) return out;
    if (out.good && b.x * dir > .95 && b.x * dir < 2.4 && b.y > .8) { const c = Math.abs(b.x * dir - REACH) + Math.abs(b.y - 1.0) * .8; if (c < best) { best = c; out.meet = { x: b.x, y: b.y, z: b.z, t, n: i }; } }
  }
  return out;
}
const ROUGH = H * 4; // long steps while searching, short ones to check the answer
// The hit that lands on (tx, tz) after about T seconds and clears the net by a little. Slower and higher until it does.
export function aimAt(b, tx, tz, T, top = 0, side = 0) {
  const dir = Math.sign(tx);
  for (let k = 0; k < 16; k++, T += .04) {
    let vx = (tx - b.x) / T, vz = (tz - b.z) / T, vy = (TOP + BR - b.y) / T + 4.905 * T, q, r;
    for (let i = 0; i < 8; i++) { q = { x: b.x, y: b.y, z: b.z, vx, vy, vz, top, side }; r = follow(q, dir, false, true, ROUGH); const h = r.hits[0]; if (!h || h[0] * dir < 0) { vy += h ? .4 : -.12; if (!h) vx *= .96; continue; } const ex = tx - h[0], ez = tz - h[1]; if (Math.abs(ex) + Math.abs(ez) < .03) break; vx += ex / T * .85; vz += ez / T * .85; }
    if (r.good && r.net > NET + BR + .02 && (r = follow(q, dir, false, true)).good && r.net > NET + BR + .012) return q;
  }
  return null;
}
// A serve: bounces at x1 on its own side and x2 on the other. Always legal.
export function serveAt(b, x2, tz, pace, side = 0) {
  const dir = Math.sign(x2); let best = null, cost = 1e9;
  for (let vx = 2.7 + pace; vx < 4.6 + pace; vx += .22) for (let vy = -2.6; vy < .6; vy += .2) {
    const q = { x: b.x, y: b.y, z: b.z, vx: vx * dir, vy, vz: 0, top: 0, side }, r = follow(q, dir, true, true, ROUGH); if (!r.good || r.net < NET + BR + .035) continue;
    const c = Math.abs(r.hits[1][0] - x2) + Math.abs(vx - 3.2 - pace) * .12 + Math.max(0, r.net - 1.12); if (c < cost) { cost = c; best = q; }
  }
  if (!best) return null; for (let i = 0; i < 4; i++) { const r = follow(best, dir, true, true); if (!r.hits[1]) break; best.vz += (tz - r.hits[1][1]) / r.hits[1][2] * .9; } return follow(best, dir, true, true).good ? best : { ...best, vz: 0, side: 0 };
}
// v: how fast it moves its bat. wait: how long before it reads a shot. slip: how often it mishits. T: slow and fast shots
const LEVEL = { easy: { v: 1.3, wait: .26, slip: .12, T: [.52, .68], wide: .46, pace: 0, help: .15 }, medium: { v: 1.75, wait: .19, slip: .065, T: [.41, .55], wide: .56, pace: .3, help: .1 }, hard: { v: 2.6, wait: .14, slip: .045, T: [.36, .48], wide: .6, pace: .55, help: .07 } };
const GRAB = .115; // how far from the middle of the bat still counts

export class Match {
  constructor(level = 'easy') {
    this.level = level; this.L = LEVEL[level] ?? LEVEL.easy; this.score = [0, 0]; this.first = Math.random() < .5 ? 0 : 1; this.say = () => {}; this.hit = () => {};
    this.me = { x: -REACH, y: .98, z: 0, vz: 0, push: 0 }; this.it = { x: REACH, y: .98, z: 0 }; this.help = this.L.help;
    this.over = false; this.longest = 0; this.acc = 0; this.since = [9, 9]; this.power = [0, 0]; this.ready();
  }
  get server() { const n = this.score[0] + this.score[1], deuce = this.score[0] >= 10 && this.score[1] >= 10; return (this.first + (deuce ? n : n >> 1)) % 2; }
  ready() { this.phase = 'serve'; this.t = 0; this.rally = 0; this.by = this.server; this.meet = null; this.left = 0; this.serving = true; this.ball = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, top: 0, side: 0 }; this.hold(); }
  hold() { const s = this.server, p = s ? this.it : this.me; Object.assign(this.ball, { x: (s ? 1 : -1) * REACH, y: .95, z: p.z + (s ? -.02 : .02), vx: 0, vy: 0, vz: 0, top: 0, side: 0 }); }
  get heat() { return 1 - Math.min(.28, this.rally * .014); } // the longer a rally, the quicker it gets
  // throw the ball up; it is struck on the way down
  toss() { if (this.phase !== 'serve' || this.over) return false; this.phase = 'toss'; this.ball.vy = 2.25; this.left = Math.round(2 * 2.25 / 9.81 / H) - 6; return true; }
  // seconds until each side's next contact, or null
  due(i) { return this.phase === 'toss' ? (i === this.server ? this.left * H : null) : this.phase === 'play' && this.by !== i && this.meet ? this.left * H : null; }

  send(i, q, power) { // i has just hit the ball
    Object.assign(this.ball, q); this.by = i; this.since[i] = 0; this.power[i] = power; this.n = 0; const r = follow(this.ball, i ? -1 : 1, this.serving); this.meet = r.good ? r.meet : null; this.left = this.meet ? this.meet.n : 0; this.land = r.good ? r.hits.at(-1) : null; this.phase = 'play'; this.t = 0; this.hit('bat', 2.2 + power * 3);
    this.plan = null; this.ideas = 0; if (i === 0) { this.aim = this.meet; this.off = rnd(-.03, .03); }
  }
  spoil(q, dir) { // a mishit: into the net, or too long or wide
    const r = { ...q }, long = Math.random() < .5; for (let i = 0; i < 30; i++) { const f = follow(r, dir, false, true); if (long ? !f.hits.length && f.net > NET + BR : f.net !== null && f.net < NET - .01) return r; if (long) { r.vx *= 1.05; r.vy += .1; } else r.vy -= .16; } return r;
  }
  serve() { // the bat meets the thrown ball
    const s = this.server, b = this.ball, L = this.L, me = this.me; let tz, x2, pace, side; if (s) { tz = rnd(-L.wide, L.wide) * .8; x2 = -rnd(.78, 1.05); pace = L.pace + rnd(0, .4); side = rnd(-1, 1) * L.pace * 90; } else { const p = clamp(me.push, 0, 1); tz = clamp(me.vz * .3 + rnd(-.12, .12), -.6, .6); x2 = rnd(.82, .96) + p * .12; pace = .2 + p * .9; side = clamp(me.vz * 40, -90, 90); }
    this.serving = true; this.send(s, serveAt(b, x2, tz, pace, side) ?? serveAt(b, x2 > 0 ? .9 : -.9, 0, 0), s ? .35 : .3 + clamp(me.push, 0, 1) * .5);
  }
  // The rival decides on its next shot while the ball is still on its way: one idea a frame, so no frame has to do all the work
  think() { const L = this.L, at = this.aim; if (!this.meet || this.by !== 0 || this.plan || this.ideas > 7) return; this.ideas++; const c = aimAt(at, -rnd(.62, 1.02), rnd(-L.wide, L.wide), rnd(...L.T) * this.heat, rnd(40, 160), rnd(-1, 1) * L.pace * 120), m = c && follow(c, -1).meet; if (m && Math.abs(m.z) < .95) this.plan = c; }
  reply() { // the player's bat has met the ball
    const m = this.me, b = this.ball, dz = b.z - m.z, p = clamp(Math.max(m.push, Math.abs(m.vz) / 5 - .15), 0, 1), smash = p > .5 && b.y > 1.1; this.serving = false; this.rally++;
    const tz = clamp(m.vz * .28 + dz * 1.5 + (Math.abs(m.vz) < .35 ? rnd(-.22, .22) : 0), -.64, .64), tx = .74 + .3 * p, T = (.58 - .22 * p - (smash ? .06 : 0)) * this.heat, side = clamp(m.vz * 55, -170, 170) * p; let q = aimAt(b, tx, tz, T, -(50 + 230 * p), side) ?? aimAt(b, .75, 0, .7, 0) ?? { ...b, vx: 3.6, vy: 2.6, vz: -b.z, top: 0, side: 0 };
    if (p > .85 && Math.random() < .16) q = this.spoil(q, 1); if (smash) this.call?.('Smash!'); this.send(0, q, smash ? 1 : p);
  }
  answer() { // the rival's bat has met the ball
    const b = this.ball, L = this.L, press = this.power[0]; this.serving = false; this.rally++; let q = this.plan && { ...this.plan, x: b.x, y: b.y, z: b.z };
    q ??= aimAt(b, -.8, 0, .7, 0) ?? { ...b, vx: -3.6, vy: 2.6, vz: -b.z, top: 0, side: 0 }; const slip = L.slip + press * L.slip * 2 + Math.min(.12, this.rally * .004) - (this.rally < 3 ? L.slip * .6 : 0); if (Math.random() < slip) q = this.spoil(q, -1); this.send(1, q, clamp((L.T[1] + .1 - .5) + Math.random() * .5, .2, .8));
  }
  point(w, why) { if (this.phase !== 'play') return; this.phase = 'gap'; this.t = 0; this.meet = null; this.lost = w === 1; this.score[w]++; this.longest = Math.max(this.longest, this.rally); const [a, b] = this.score; if ((a > 10 || b > 10) && Math.abs(a - b) > 1) this.over = true; this.say(why, w); }

  step(dt) { this.acc += Math.min(dt, .05); this.t += dt; this.since[0] += dt; this.since[1] += dt; this.think(); while (this.acc >= H) { this.acc -= H; this.tick(); } }
  tick() {
    const m = this.me, it = this.it, b = this.ball, L = this.L, go = (k, to, v) => { const d = to - it[k]; it[k] += clamp(d * 14, -v, v) * H; };
    // the rival glides to where the ball will be, and back to the middle after its own hit
    { const a = this.phase === 'play' && this.by === 0 && this.t > L.wait ? this.aim : null; if (a) { go('z', a.z + this.off, L.v * (this.serving ? 1.5 : 1)); go('x', a.x, 2.5); go('y', a.y, 2.5); } else if (this.phase !== 'toss') { go('z', this.phase === 'serve' && this.server ? ((this.score[0] * 7 + this.score[1] * 3) % 5 - 2) * .13 : it.z * .3, 1.1); go('x', REACH, 1.5); go('y', .98, 1.5); } }
    if (this.phase === 'serve') { this.hold(); if (this.server === 1 && this.t > 1.0 && !this.wait) this.toss(); return; }
    if (this.phase === 'toss') { const p = this.server ? it : m; b.vy -= 9.81 * H; b.y += b.vy * H; b.z += (p.z - b.z) * .02; if (--this.left <= 0) this.serve(); return; }
    const px = b.x, py = b.y; fly(b);
    if (px * b.x <= 0 && b.y < NET + BR && b.y > TOP - .02 && Math.abs(b.z) < HZ + .15) { b.x = px; b.vx *= -.1; b.vz *= .3; b.vy *= .4; this.hit('net', 2); this.point(1 - this.by, this.by ? 'Into the net. Your point' : 'Into the net'); }
    if (this.phase === 'gap') { if (b.y < TOP + BR && py > TOP && b.vy < 0 && onTable(b)) { const v = b.vy; bounce(b); b.vy *= .85; if (v < -.6) this.hit('table', -v); } else if (b.y < BR) { b.y = BR; if (b.vy < -.5) this.hit('table', -b.vy * .5); b.vy = Math.abs(b.vy) * .72; b.vx *= .8; b.vz *= .8; } if (this.t > (this.over ? 9 : 1.35)) { if (!this.over) this.ready(); } return; }
    if (b.y < TOP + BR && b.vy < 0 && py > TOP - .03 && onTable(b)) { const own = (b.x > 0 ? 1 : 0) === this.by; this.hit('table', Math.hypot(b.vx, b.vy)); this.mark = [b.x, b.z]; bounce(b); this.n++; const need = this.serving ? 2 : 1; if (own && !(this.serving && this.n === 1)) return this.point(1 - this.by, 'Did not cross the net'); if (this.n > need) return this.point(this.by, this.by ? 'Too late' : this.rally ? 'Great shot!' : 'Ace!'); }
    if (this.meet && --this.left <= 0) { const p = this.by ? m : it; this.meet = null; if (Math.abs(b.z - p.z) < GRAB) { if (this.by) this.reply(); else this.answer(); return; } this.since[1 - this.by] = 0; this.power[1 - this.by] = .3; this.hit('whoosh', 1); }
    if (b.y < BR * 2 || Math.abs(b.x) > 4 || Math.abs(b.z) > 3) { const need = this.serving ? 2 : 1, good = this.n >= need; this.point(good ? this.by : 1 - this.by, good ? (this.by ? 'Missed it' : this.rally ? 'Great shot!' : 'Ace!') : this.by ? 'Out! Your point' : 'Out'); }
  }
}
