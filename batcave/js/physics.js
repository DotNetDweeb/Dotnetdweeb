// Snooker table and ball physics in real units: metres, seconds, radians. No graphics here, so the computer player can use it too.
// x runs from the baulk end (-A) to the black end (+A). z runs across. y is up.
// One set of physics serves snooker and pool: use('pool') swaps the measurements everywhere at once.
export const G = 9.81, SPOT = {}, JAWS = {}, ROUND = [], POCKETS = [];
export let A, B, R, BAULK, D, game, EDGE; let UR;
const KINDS = {
  // a, b half the bed; r ball; corner and middle mouths; how round the jaws are; pockets: centre offset, radius the ball drops in
  snooker: { a: 1.7845, b: .889, r: .02625, corner: .094, middle: .101, jc: .07, jm: .05, pc: .03, rc: .056, pm: .056, rm: .05, ur: .0095, baulk: -1.7845 + .737, d: .292 },
  pool: { a: 1.27, b: .635, r: .028575, corner: .122, middle: .134, jc: .03, jm: .022, pc: .036, rc: .069, pm: .066, rm: .066, ur: .011, baulk: -.635, d: .29 },
};
export function use(kind) {
  if (game === kind) return; const k = KINDS[kind]; game = kind; A = k.a; B = k.b; R = k.r; BAULK = k.baulk; D = k.d; UR = k.ur; const JC = k.jc, GC = (k.corner + 2 * JC) / Math.SQRT2 - JC, JM = k.jm, GM = JM + k.middle / 2; Object.assign(JAWS, { JC, GC, JM, GM }); // rounded cushion ends at the corner and middle pockets
  // Rounded ends of the cushions: [x, z, radius]
  ROUND.length = POCKETS.length = 0; for (const s of [-1, 1]) for (const t of [-1, 1]) ROUND.push([s * (A - GC), t * (B + JC), JC], [s * (A + JC), t * (B - GC), JC], [s * GM, t * (B + JM), JM]);
  // Pockets: [x, z, radius the ball drops in, aim point x, aim point z]
  POCKETS.push(...[-1, 0, 1].flatMap(s => [-1, 1].map(t => s ? [s * (A + k.pc), t * (B + k.pc), k.rc, s * (A - .012), t * (B - .012)] : [0, t * (B + k.pm), k.rm, 0, t * (B + .004)])));
  Object.assign(SPOT, { 2: [BAULK, D], 3: [BAULK, -D], 4: [BAULK, 0], 5: [0, 0], 6: [A / 2, 0], 7: [A - .324, 0] });
}
use('snooker');
// Two people playing online each work the shot out on their own device, so every browser must get exactly the same answer.
// Adding, multiplying and square roots are the same everywhere; Math.hypot, sin and cos are not. These three are made of the first kind only.
export const len = (x, y) => Math.sqrt(x * x + y * y);
const turns = a => { const q = Math.round(a / (Math.PI / 2)), x = a - q * (Math.PI / 2), y = x * x; let s = 0, c = 0; for (let n = 21; n > 1; n -= 2) s = (s + 1) * -y / (n * (n - 1)); for (let n = 20; n > 0; n -= 2) c = (c + 1) * -y / (n * (n - 1)); return [(s + 1) * x, c + 1, ((q % 4) + 4) % 4]; };
export const sin = a => { const [s, c, q] = turns(a); return [s, c, -s, -c][q]; }, cos = a => { const [s, c, q] = turns(a); return [c, -s, -c, s][q]; };
const US = .2, USP = 20, EB = .95, UB = .06, UC = .18;

export const ball = (id, v, x, z) => ({ id, v, x, z, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, on: true, drop: 0, pocket: -1, move: false });
export function rack(reds = 15) {
  const L = [ball(0, 0, BAULK - .08, .12)], rows = reds === 15 ? 5 : reds === 10 ? 4 : 3, g = R * 2 + .0004; let id = 1;
  for (let r = 0; r < rows; r++) for (let i = 0; i <= r; i++) L.push(ball(id++, 1, A / 2 + R * 2 + .002 + r * g * .8662, (i - r / 2) * g));
  for (let v = 2; v < 8; v++) L.push(ball(id++, v, ...SPOT[v])); return L;
}
// places in the triangle, row by row from the front; drop moves the whole rack
export const place = (rows, back = 0) => { const P = [], g = R * 2 + .0003; for (let r = 0; r < rows; r++) for (let i = 0; i <= r; i++) P.push([A / 2 + (r - back) * g * .8662, (i - r / 2) * g]); return P; };
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, upTo = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// what stands where at the start of each pool game
export function rackPool(rule = 'eight') {
  let P, V; if (rule === 'nine') { const g = R * 2 + .0003; P = [1, 2, 3, 2, 1].flatMap((n, r) => Array.from({ length: n }, (_, i) => [A / 2 + r * g * .8662, (i - (n - 1) / 2) * g])); V = mix(upTo(2, 8)); V.unshift(1); V.splice(4, 0, 9); }
  else if (rule === 'ten') { P = place(4); V = mix(upTo(2, 9)); V.unshift(1); V.splice(4, 0, 10); }
  else if (rule === 'straight' || rule === 'speed') { P = place(5); V = mix(upTo(1, 15)); }
  else { // the 8 in the middle, one of each kind in the back corners
    P = place(5, rule === 'black' ? 2 : 0); const S = mix(upTo(1, 7)), T = mix(upTo(9, 15)), flip = Math.random() < .5, back = [flip ? S.pop() : T.pop(), flip ? T.pop() : S.pop()], rest = mix([...S, ...T]); V = P.map((_, i) => i === 4 ? 8 : i === 10 ? back[0] : i === 14 ? back[1] : rest.pop()); }
  return [ball(0, 0, -A / 2, 0), ...P.map(([x, z], i) => ball(i + 1, V[i], x, z))];
}
// side and top run from -1 to 1 across the face of the ball. raise is how far the butt is lifted on purpose: side spin then curves the white
export function strike(c, ang, speed, side = 0, top = 0, raise = 0) {
  c.vx = cos(ang) * speed; c.vz = sin(ang) * speed; const k = 2.5 * speed / R * .5; // tip offset up to half a radius
  c.wx = sin(ang) * k * top; c.wz = -cos(ang) * k * top; c.wy = -k * side * .75; c.move = true;
  if (raise > 0) { const s = sin(raise), q = cos(raise), t = -k * side * .75; c.vx *= q; c.vz *= q; c.wy = t * q; c.wx += cos(ang) * t * s * -1; c.wz += sin(ang) * t * s * -1; }
}
export class Table {
  constructor(balls) { this.b = balls; this.hits = []; this.t = 0; this.first = 0; this.potted = []; this.rails = 0; this.onhit = null; this.railed = new Set(); this.crossed = new Set(); }
  get moving() { return this.b.some(b => b.move || b.drop > 0); }
  begin() { this.first = 0; this.potted = []; this.rails = 0; this.railed.clear(); this.crossed.clear(); } // railed: who has touched a cushion, crossed: who has come over the middle
  step(dt) {
    const b = this.b, n = b.length; this.t += dt; let any = false;
    for (let i = 0; i < n; i++) { const p = b[i]; if (!p.on) { if (p.drop > 0) { p.drop -= dt; any = true; } continue; } if (!p.move) continue; any = true;
      const ux = p.vx + p.wz * R, uz = p.vz - p.wx * R, u = len(ux, uz), ds = 3.5 * US * G * dt;
      if (u > ds) { const k = US * G * dt / u, ax = -ux * k, az = -uz * k; p.vx += ax; p.vz += az; p.wx -= 2.5 * az / R; p.wz += 2.5 * ax / R; }
      else { if (u > 0) { const ax = -ux / 3.5, az = -uz / 3.5; p.vx += ax; p.vz += az; } const s = len(p.vx, p.vz), d = UR * G * dt; if (s <= d) p.vx = p.vz = 0; else { p.vx -= p.vx / s * d; p.vz -= p.vz / s * d; } p.wz = -p.vx / R; p.wx = p.vz / R; if (s <= d && Math.abs(p.wy) < USP * dt) { p.wy = 0; p.move = false; } }
      const q = USP * dt; p.wy = Math.abs(p.wy) < q ? 0 : p.wy - Math.sign(p.wy) * q; p.x += p.vx * dt; p.z += p.vz * dt; if (p.x < 0 && p.id) this.crossed.add(p.id); this.edge(p); }
    if (any) for (let i = 0; i < n; i++) { const p = b[i]; if (!p.on) continue; for (let j = i + 1; j < n; j++) { const q = b[j]; if (!q.on || !(p.move || q.move)) continue; const dx = q.x - p.x, dz = q.z - p.z; if (dx > 2 * R || dx < -2 * R || dz > 2 * R || dz < -2 * R) continue; const d2 = dx * dx + dz * dz; if (d2 < 4 * R * R) this.pair(p, q, dt); } }
    return any;
  }
  pair(p, q, dt) {
    let dx = q.x - p.x, dz = q.z - p.z; const rx = q.vx - p.vx, rz = q.vz - p.vz; if (rx * dx + rz * dz >= 0) { const d = len(dx, dz), o = (2 * R - d) / 2 / d; if (d < 2 * R - 1e-6) { p.x -= dx * o; p.z -= dz * o; q.x += dx * o; q.z += dz * o; } return; }
    // wind back to the exact moment they touched
    const a = rx * rx + rz * rz, h = rx * dx + rz * dz, c = dx * dx + dz * dz - 4 * R * R, t = Math.min(dt, Math.max(0, (h + Math.sqrt(Math.max(0, h * h - a * c))) / a)); p.x -= p.vx * t; p.z -= p.vz * t; q.x -= q.vx * t; q.z -= q.vz * t; dx = q.x - p.x; dz = q.z - p.z; const d = len(dx, dz), nx = dx / d, nz = dz / d, vn = (q.vx - p.vx) * nx + (q.vz - p.vz) * nz;
    if (vn < 0) {
      const J = -(1 + EB) * vn / 2; // a little friction between the balls: this is what throws a cut shot slightly off
      // slip of the two surfaces where they touch: along the table (tangent) and up or down
      const tx = -nz, tz = nx, st = (q.vx - p.vx) * tx + (q.vz - p.vz) * tz + R * (p.wy + q.wy), sy = R * ((p.wz + q.wz) * nx - (p.wx + q.wx) * nz), s = len(st, sy);
      p.vx -= J * nx; p.vz -= J * nz; q.vx += J * nx; q.vz += J * nz;
      if (s > 1e-6) { const f = Math.min(UB * J, s / 7), ft = -f * st / s; q.vx += ft * tx; q.vz += ft * tz; p.vx -= ft * tx; p.vz -= ft * tz; const w = 2.5 * ft / R; p.wy += w; q.wy += w; const y = -2.5 * f * sy / s / R; p.wz += y * nx; q.wz += y * nx; p.wx -= y * nz; q.wx -= y * nz; }
      p.move = q.move = true; if (!this.first) { if (p.id === 0) this.first = q.id; else if (q.id === 0) this.first = p.id; } this.onhit?.('ball', -vn, p);
    }
    p.x += p.vx * t; p.z += p.vz * t; q.x += q.vx * t; q.z += q.vz * t; const ex = q.x - p.x, ez = q.z - p.z, e = len(ex, ez); if (e < 2 * R) { const o = (2 * R - e + 1e-7) / 2 / e; p.x -= ex * o; p.z -= ez * o; q.x += ex * o; q.z += ez * o; }
  }
  edge(p) {
    const ax = Math.abs(p.x), az = Math.abs(p.z); if (ax < A - R && az < B - R) return;
    for (let i = 0; i < 6; i++) { const k = POCKETS[i]; if (len(p.x - k[0], p.z - k[1]) < k[2]) return this.fall(p, i); }
    if (ax > A + .09 || az > B + .1) { let m = 0, d = 9; POCKETS.forEach((k, i) => { const e = len(p.x - k[0], p.z - k[1]); if (e < d) { d = e; m = i; } }); return this.fall(p, m); }
    if ((ax > A || az > B) && p.vx * p.vx + p.vz * p.vz < .04) { let m = 0, d = 9; POCKETS.forEach((k, i) => { const e = len(p.x - k[0], p.z - k[1]); if (e < d) { d = e; m = i; } }); return this.fall(p, m); } // creeping over the lip of a pocket: it drops, as it would
    if (az > B - R && ax > JAWS.GM && ax < A - JAWS.GC) this.bounce(p, 0, -Math.sign(p.z), az - (B - R)); if (ax > A - R && az < B - JAWS.GC) this.bounce(p, -Math.sign(p.x), 0, ax - (A - R));
    for (const c of ROUND) { const dx = p.x - c[0], dz = p.z - c[1], m = c[2] + R; if (Math.abs(dx) < m && Math.abs(dz) < m) { const d = len(dx, dz); if (d < m) this.bounce(p, dx / d, dz / d, m - d); } }
  }
  bounce(p, nx, nz, deep) {
    p.x += nx * deep; p.z += nz * deep; const vn = p.vx * nx + p.vz * nz; if (vn >= 0) return; const e = Math.max(.55, .86 - .035 * -vn), J = -(1 + e) * vn; p.vx += J * nx; p.vz += J * nz;
    const tx = -nz, tz = nx, st = p.vx * tx + p.vz * tz - R * p.wy, f = Math.min(UC * J, Math.abs(st) / 3.5) * -Math.sign(st); p.vx += f * tx; p.vz += f * tz; p.wy -= 2.5 * f / R; p.wx *= .45; p.wz *= .45; if (this.first) { this.rails++; this.railed.add(p.id); } this.onhit?.('rail', -vn, p);
  }
  fall(p, i) { p.on = false; p.move = false; p.pocket = i; p.drop = .45; p.fvx = p.vx; p.fvz = p.vz; p.vx = p.vz = p.wx = p.wy = p.wz = 0; this.potted.push(p.id); this.onhit?.('pocket', len(p.fvx, p.fvz), p); }
  get dt() { let s = 0; for (const b of this.b) if (b.move) s = Math.max(s, Math.abs(b.vx) + Math.abs(b.vz)); return s > 2.5 ? .0005 : s > .8 ? .001 : .002; }
  run(max = 25) { let t = 0; while (t < max) { const d = this.dt; if (!this.step(d)) break; t += d; } return t; }
}
export const copy = L => L.map(b => ({ ...b }));
