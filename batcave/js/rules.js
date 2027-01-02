// Rules of a snooker frame, with free balls, foul and a miss, and playing again after a foul. Kept apart from the drawing so both can be checked on their own.
import { SPOT, A, R, B, BAULK, len, sin, cos, Table, copy, strike } from './physics.js';
import * as pool from './pool.js';
export const NAME = { 1: 'red', 2: 'yellow', 3: 'green', 4: 'brown', 5: 'blue', 6: 'pink', 7: 'black' };
// The ways to play. miss: 0 never called, 1 called when there was a clear path to a ball on, 2 also when snookered and an escape was there.
// ask: whether the other player may make you play again after a foul. Written down in full, because the menu shows these lines as they are.
export const HOUSE = {
  world: { name: 'World rules', miss: 1, ask: 1, free: 1, line: 'The official rules, used all over the world.', how: ['A foul gives the other player 4 points, or more when a blue, pink or black is involved.', 'After a foul they choose: play on, or make you play again from there.', 'If you could see a ball you had to hit and did not hit it first, it is a foul and a miss. They may also have the balls put back so you try the same shot again.', 'Three misses in a row with a full ball to aim at lose the frame. You are warned first.', 'No miss is called once a player needs snookers.', 'If a foul leaves them snookered, they get a free ball: any ball counts as the one they need.'] },
  // as prabesh described Nepal's snooker houses: fouls at the ball's own value, the white back in the D, a reshot on request, and the usual rules for the rest. miss 3: always the other player's call
  nepali: { name: 'Typical Nepali', miss: 3, ask: 1, free: 1, low: 1, line: 'How it is played in the local snooker houses of Nepal.', how: ['A foul costs what the ball is worth: 1 for a red, 2 for the yellow, up to 7 for the black. There is no minimum of 4.', 'If more than one ball is involved, the dearest one counts.', 'If the white goes past the red without hitting it, it is a foul. The points are given and the game carries on.', 'The other player then decides: play on from there, or ask for a reshot. For a reshot the balls go back and the same player tries again.', 'They can ask for a reshot every time. Nobody loses the frame for missing.', 'If the white goes in a pocket, it is placed anywhere in the D.', 'Everything else is as in the world rules: red, then a colour, colours back on their spots, then yellow to black. A free ball if a foul leaves you snookered.'] },
  pro: { name: 'Professional', miss: 2, ask: 1, free: 1, line: 'As on television: a miss is called in a snooker too.', how: ['Everything in the world rules.', 'A miss is also called when you are snookered and there was a way out off one or more cushions, so you keep trying until you hit it.'] },
  club: { name: 'Club', miss: 0, ask: 1, free: 1, line: 'No misses, as most clubs play without a referee.', how: ['A foul gives the other player 4 points, or more when a blue, pink or black is involved.', 'They play on, or make you play again from where the balls stopped.', 'Balls are never put back.', 'If a foul leaves them snookered, they get a free ball.'] },
  easy: { name: 'Relaxed', miss: 0, ask: 0, free: 1, line: 'Fouls only cost points. Nobody is put back in.', how: ['A foul gives the other player 4 points, or more when a blue, pink or black is involved.', 'The other player always plays next.', 'If a foul leaves them snookered, they get a free ball.'] },
};
const house = f => HOUSE[f.rules] ?? HOUSE.world;
export const newFrame = (reds, { turn = 0, relaxed = false, rules = relaxed ? 'easy' : 'world' } = {}) => ({ rules, clear: false, full: false, touch: 0, reach: false, out: false, tries: 0, score: [0, 0], turn, on: 'red', brk: 0, reds, free: false, hand: true, over: false, best: [0, 0], shots: 0 });
const reds = L => L.filter(b => b.v === 1 && b.on).length;
export function legal(f, b) { if (f.kind === 'pool') return pool.legal(f, b); return b.on && b.v > 0 && (f.free ? true : f.on === 'red' ? b.v === 1 : f.on === 'any' ? b.v > 1 : b.v === f.on); }
export const onText = f => f.kind === 'pool' ? pool.onText(f) : f.over ? '' : f.free ? 'Free ball' : f.on === 'red' ? 'Red' : f.on === 'any' ? 'Any colour' : NAME[f.on][0].toUpperCase() + NAME[f.on].slice(1);
const onNow = (f, b) => f.free || (f.on === 'red' ? b.v === 1 : f.on === 'any' ? b.v > 1 : b.v === f.on);
const clear = (L, x, z, skip) => L.every(b => !b.on || b === skip || len(b.x - x, b.z - z) > 2 * R + 1e-4);
export function respot(L, b) { const put = (x, z) => { Object.assign(b, { x, z, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, on: true, drop: 0, move: false }); }; for (const v of [b.v, 7, 6, 5, 4, 3, 2]) if (clear(L, ...SPOT[v], b)) return put(...SPOT[v]); let [x, z] = SPOT[b.v]; while (x < A - R && !clear(L, x, z, b)) x += .003; if (x >= A - R) { x = SPOT[b.v][0]; while (!clear(L, x, z, b)) x -= .003; } put(x, z); }
export function cueSpot(L) { for (const [x, z] of [[BAULK - .08, .12], [BAULK - .08, -.12], [BAULK - .15, .05], [BAULK - .05, .2], [BAULK - .2, 0], [BAULK - .03, -.2]]) if (clear(L, x, z, L[0])) return [x, z]; return [BAULK - .1, 0]; }
// Can the cue ball reach both edges of at least one ball that is on?
export function snookered(L, f) { const c = L[0], T = L.filter(b => legal(f, b)); return !T.some(t => [-1, 1].every(s => { const dx = t.x - c.x, dz = t.z - c.z, d = len(dx, dz), nx = -dz / d * s, nz = dx / d * s, gx = t.x + nx * 2 * R * .97, gz = t.z + nz * 2 * R * .97, ex = gx - c.x, ez = gz - c.z, l = len(ex, ez); return L.every(b => { if (!b.on || b === c || legal(f, b)) return true; const u = ((b.x - c.x) * ex + (b.z - c.z) * ez) / l; if (u < 0 || u > l) return true; return Math.abs((b.x - c.x) * ez - (b.z - c.z) * ex) / l > 2 * R; }); })); }
// What the player at the table has in front of them, noted just before the stroke: whether any part of a ball on can be hit straight (clear), whether one can be hit full in the face (full),
// whether the white is touching a ball on (touch), whether a snooker has a way out (reach), and whether somebody already needs snookers (out).
export function sight(L, f) {
  const c = L[0], T = L.filter(b => legal(f, b)), open = (t, k) => { const dx = t.x - c.x, dz = t.z - c.z, d = len(dx, dz), ex = dx - dz / d * k * 2 * R, ez = dz + dx / d * k * 2 * R, l = len(ex, ez); return L.every(b => { if (!b.on || b === c || b === t || legal(f, b)) return true; const u = ((b.x - c.x) * ex + (b.z - c.z) * ez) / l; return u < 0 || u > l || Math.abs((b.x - c.x) * ez - (b.z - c.z) * ex) / l > 2 * R; }); };
  f.touch = f.hand ? 0 : T.find(t => len(t.x - c.x, t.z - c.z) < 2 * R + .0003)?.id ?? 0; f.full = !!f.touch || T.some(t => open(t, 0)); f.clear = f.full || T.some(t => [-.25, .25, -.5, .5, -.75, .75, -.95, .95].some(k => open(t, k))); f.out = Math.abs(f.score[0] - f.score[1]) > remaining(f, L);
  f.reach = false; if (!f.clear && house(f).miss > 1) for (let i = 0; i < 150 && !f.reach; i++) { const W = new Table(copy(L)); strike(W.b[0], (i * 77 % 150) / 150 * Math.PI * 2, 3.6, 0, 0); W.begin(); while (!W.first && W.t < 3 && W.step(W.dt)); const b = W.first && L.find(b => b.id === W.first); f.reach = !!b && legal(f, b); }
  return f;
}
// did the free ball itself hide every ball the next player has to hit? That is a foul, unless only two balls are left
const hidBehind = (L, f, b) => L.filter(x => x.id && x.on).length > 2 && snookered(L, f) && !snookered(L.filter(x => x !== b), f);
// the most that can still be scored from here
export function remaining(f, L) { if (f.over) return 0; const n = reds(L); if (n || f.on === 'red' || f.on === 'any') return n * 8 + (f.on === 'any' ? 7 : 0) + 27; let s = 0; for (let v = f.on; v < 8; v++) s += v; return s; }
// Works out what a finished shot means. Changes the frame and puts colours back on their spots.
export function settle(f, T) {
  if (f.kind === 'pool') return pool.settle(f, T);
  const L = T.b, H = house(f), by = id => L.find(b => b.id === id), touched = f.touch ? by(f.touch) : null, struck = T.first ? by(T.first) : null, first = touched && !(struck && onNow(f, struck)) ? touched : struck, pot = T.potted.map(by), cueIn = pot.some(b => b.id === 0), out = { foul: 0, gain: 0, potted: pot.filter(b => b.id).map(b => b.v), text: '' }; f.shots++;
  const onV = f.on === 'red' ? 1 : f.on === 'any' ? (first?.v ?? 7) : f.on; let bad = 0, why = '';
  const isOn = b => f.free ? (b.id === first?.id || (f.on === 'red' ? b.v === 1 : b.v === f.on)) : f.on === 'red' ? b.v === 1 : f.on === 'any' ? b.v > 1 && b.id === first?.id : b.v === f.on;
  const cost = v => { bad = Math.max(bad, H.low ?? 4, v); };
  if (touched && struck === touched) { cost(Math.max(onV, touched.v)); why = 'Pushed the touching ball'; }
  else if (!first) { cost(f.on === 'any' ? 7 : onV); why = 'Missed everything'; }
  else if (!f.free && (f.on === 'red' ? first.v !== 1 : f.on === 'any' ? first.v < 2 : first.v !== f.on)) { cost(Math.max(first.v, f.on === 'any' ? 4 : onV)); why = `Hit the ${NAME[first.v]} first`; }
  for (const b of pot) if (b.id && !isOn(b)) { cost(Math.max(b.v, onV)); why = `Potted the ${NAME[b.v]}`; }
  if (cueIn) { cost(Math.max(onV, first?.v ?? 0)); why = 'In-off: the white went down'; }
  // a miss: the ball that had to be hit was not hit first, though it could have been. Nobody is put back for it once snookers are needed, except in the middle of a run of misses
  const wrong = !!bad && (!first || /first$/.test(why)) && !!H.miss, me = f.turn, third = wrong && H.miss < 3 && f.full && f.tries > 1;
  const wasFree = f.free, was = f.on; f.free = false; f.hand = cueIn; const colours = pot.filter(b => b.v > 1), left = reds(L);
  if (bad) {
    for (const b of colours.sort((a, c) => c.v - a.v)) respot(L, b); f.score[1 - f.turn] += bad; out.foul = bad; out.text = why; f.brk = 0; f.turn = 1 - f.turn;
    if (was === 7 && !left) { f.over = true; }
    f.on = left ? 'red' : was === 'red' || was === 'any' ? 2 : was; if (third) { f.over = true; f.win = 1 - me; out.third = true; out.text = 'Third miss in a row'; }
    const miss = wrong && !third && !f.over && (H.miss > 2 || (f.clear || f.reach) && (f.full && f.tries > 0 || !f.out && Math.abs(f.score[0] - f.score[1]) <= remaining(f, L))); if (!miss) f.tries = 0;
    if (H.free && !f.over && !cueIn && snookered(L, f)) { f.free = true; out.free = true; }
    if (!f.over && (H.ask || miss)) out.choice = { who: f.turn, kind: 'foul', miss, warn: miss && H.miss < 3 && f.full && f.tries > 0 };
  } else {
    f.tries = 0; let g = 0; for (const b of pot) if (b.id) g += wasFree && b.id === first.id ? (was === 'red' ? 1 : was) : b.v;
    f.score[f.turn] += g; f.brk += g; out.gain = g; f.best[f.turn] = Math.max(f.best[f.turn], f.brk);
    if (was === 'red') { for (const b of colours) respot(L, b); if (g) f.on = 'any'; else { f.brk = 0; f.turn = 1 - f.turn; f.on = left ? 'red' : 2; } }
    else if (was === 'any') { for (const b of colours) respot(L, b); f.on = left ? 'red' : 2; if (!g) { f.brk = 0; f.turn = 1 - f.turn; } }
    else { if (wasFree && first.v !== was) for (const b of colours) if (b.id === first.id) respot(L, b); const gone = !L.find(b => b.v === was).on; if (gone) { if (was === 7) f.over = true; else f.on = was + 1; } if (!g) { f.brk = 0; f.turn = 1 - f.turn; } }
  }
  if (!bad && wasFree && !out.gain && first.v !== (was === 'red' ? 1 : was) && first.on && !f.over && hidBehind(L, f, first)) { const n = Math.max(H.low ?? 4, was === 'red' ? 1 : was); f.score[f.turn] += n; out.foul = n; out.text = 'Snookered them behind the free ball'; f.free = true; out.free = true; if (H.ask) out.choice = { who: f.turn, kind: 'foul', miss: false }; }
  if (f.over && f.win === undefined && f.score[0] === f.score[1]) { f.over = false; f.on = 7; respot(L, L.find(b => b.v === 7)); f.hand = true; f.turn = Math.random() < .5 ? 0 : 1; out.text = 'Level scores: the black goes back on its spot'; f.brk = 0; }
  if (f.hand && !f.over) { const [x, z] = cueSpot(L); Object.assign(L[0], { x, z, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, on: true, drop: 0, move: false }); }
  out.next = f.turn; return out;
}
// after a foul the other player may make you play again from where the balls stopped
export function again(f) { f.turn = 1 - f.turn; f.free = false; f.tries = 0; }
// or have the balls put back. b is the frame as it was before the miss
export function putBack(f, b) { f.turn = 1 - f.turn; Object.assign(f, { on: b.on, free: b.free, hand: b.hand, tries: house(f).miss > 2 ? 0 : (b.tries ?? 0) + (b.full ? 1 : 0) }); }
