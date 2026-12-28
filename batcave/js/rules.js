// Rules of a snooker frame. Kept apart from the drawing so both can be checked on their own.
import { SPOT, A, R, B, BAULK } from './physics.js';
import * as pool from './pool.js';
export const NAME = { 1: 'red', 2: 'yellow', 3: 'green', 4: 'brown', 5: 'blue', 6: 'pink', 7: 'black' };
export const newFrame = reds => ({ score: [0, 0], turn: 0, on: 'red', brk: 0, reds, free: false, hand: true, over: false, best: [0, 0], shots: 0 });
const reds = L => L.filter(b => b.v === 1 && b.on).length;
export function legal(f, b) { if (f.kind === 'pool') return pool.legal(f, b); return b.on && b.v > 0 && (f.free ? true : f.on === 'red' ? b.v === 1 : f.on === 'any' ? b.v > 1 : b.v === f.on); }
export const onText = f => f.kind === 'pool' ? pool.onText(f) : f.over ? '' : f.free ? 'Free ball' : f.on === 'red' ? 'Red' : f.on === 'any' ? 'Any colour' : NAME[f.on][0].toUpperCase() + NAME[f.on].slice(1);
const clear = (L, x, z, skip) => L.every(b => !b.on || b === skip || Math.hypot(b.x - x, b.z - z) > 2 * R + 1e-4);
export function respot(L, b) { const put = (x, z) => { Object.assign(b, { x, z, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, on: true, drop: 0, move: false }); }; for (const v of [b.v, 7, 6, 5, 4, 3, 2]) if (clear(L, ...SPOT[v], b)) return put(...SPOT[v]); let [x, z] = SPOT[b.v]; while (x < A - R && !clear(L, x, z, b)) x += .003; if (x >= A - R) { x = SPOT[b.v][0]; while (!clear(L, x, z, b)) x -= .003; } put(x, z); }
export function cueSpot(L) { for (const [x, z] of [[BAULK - .08, .12], [BAULK - .08, -.12], [BAULK - .15, .05], [BAULK - .05, .2], [BAULK - .2, 0], [BAULK - .03, -.2]]) if (clear(L, x, z, L[0])) return [x, z]; return [BAULK - .1, 0]; }
// Can the cue ball reach both edges of at least one ball that is on?
export function snookered(L, f) { const c = L[0], T = L.filter(b => legal(f, b)); return !T.some(t => [-1, 1].every(s => { const dx = t.x - c.x, dz = t.z - c.z, d = Math.hypot(dx, dz), nx = -dz / d * s, nz = dx / d * s, gx = t.x + nx * 2 * R * .97, gz = t.z + nz * 2 * R * .97, ex = gx - c.x, ez = gz - c.z, l = Math.hypot(ex, ez); return L.every(b => { if (!b.on || b === c || legal(f, b)) return true; const u = ((b.x - c.x) * ex + (b.z - c.z) * ez) / l; if (u < 0 || u > l) return true; return Math.abs((b.x - c.x) * ez - (b.z - c.z) * ex) / l > 2 * R; }); })); }
// Works out what a finished shot means. Changes the frame and puts colours back on their spots.
export function settle(f, T) {
  if (f.kind === 'pool') return pool.settle(f, T);
  const L = T.b, by = id => L.find(b => b.id === id), first = T.first ? by(T.first) : null, pot = T.potted.map(by), cueIn = pot.some(b => b.id === 0), out = { foul: 0, gain: 0, potted: pot.filter(b => b.id).map(b => b.v), text: '' }; f.shots++;
  const onV = f.on === 'red' ? 1 : f.on === 'any' ? (first?.v ?? 7) : f.on; let bad = 0, why = '';
  const isOn = b => f.free ? (b.id === first?.id || (f.on === 'red' ? b.v === 1 : b.v === f.on)) : f.on === 'red' ? b.v === 1 : f.on === 'any' ? b.v > 1 && b.id === first?.id : b.v === f.on;
  const cost = v => { bad = Math.max(bad, 4, v); };
  if (!first) { cost(f.on === 'any' ? 7 : onV); why = 'Missed everything'; }
  else if (!f.free && (f.on === 'red' ? first.v !== 1 : f.on === 'any' ? first.v < 2 : first.v !== f.on)) { cost(Math.max(first.v, f.on === 'any' ? 4 : onV)); why = `Hit the ${NAME[first.v]} first`; }
  for (const b of pot) if (b.id && !isOn(b)) { cost(Math.max(b.v, onV)); why = `Potted the ${NAME[b.v]}`; }
  if (cueIn) { cost(Math.max(onV, first?.v ?? 0)); why = 'In-off: the white went down'; }
  const wasFree = f.free, was = f.on; f.free = false; f.hand = cueIn; const colours = pot.filter(b => b.v > 1), left = reds(L);
  if (bad) {
    for (const b of colours.sort((a, c) => c.v - a.v)) respot(L, b); f.score[1 - f.turn] += bad; out.foul = bad; out.text = why; f.brk = 0; f.turn = 1 - f.turn;
    if (was === 7 && !left) { f.over = true; }
    f.on = left ? 'red' : was === 'red' || was === 'any' ? 2 : was; if (!f.over && !cueIn && snookered(L, f)) { f.free = true; out.free = true; }
  } else {
    let g = 0; for (const b of pot) if (b.id) g += wasFree && b.id === first.id ? (was === 'red' ? 1 : was) : b.v;
    f.score[f.turn] += g; f.brk += g; out.gain = g; f.best[f.turn] = Math.max(f.best[f.turn], f.brk);
    if (was === 'red') { for (const b of colours) respot(L, b); if (g) f.on = 'any'; else { f.brk = 0; f.turn = 1 - f.turn; f.on = left ? 'red' : 2; } }
    else if (was === 'any') { for (const b of colours) respot(L, b); f.on = left ? 'red' : 2; if (!g) { f.brk = 0; f.turn = 1 - f.turn; } }
    else { if (wasFree && first.v !== was) for (const b of colours) if (b.id === first.id) respot(L, b); const gone = !L.find(b => b.v === was).on; if (gone) { if (was === 7) f.over = true; else f.on = was + 1; } if (!g) { f.brk = 0; f.turn = 1 - f.turn; } }
  }
  if (f.over && f.score[0] === f.score[1]) { f.over = false; f.on = 7; respot(L, L.find(b => b.v === 7)); f.hand = true; f.turn = Math.random() < .5 ? 0 : 1; out.text = 'Level scores: the black goes back on its spot'; f.brk = 0; }
  if (f.hand && !f.over) { const [x, z] = cueSpot(L); Object.assign(L[0], { x, z, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, on: true, drop: 0, move: false }); }
  out.next = f.turn; return out;
}
