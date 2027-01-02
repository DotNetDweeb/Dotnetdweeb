// What an online match is made of. Both the page and the server (rooms.js) use this file, so they always agree.
// A state is everything needed to draw the table as it stands: b the balls, f the frame, m the match around it, c a choice somebody still has to make.
import { use, rack, rackPool, ball } from './physics.js';
import { newFrame, HOUSE } from './rules.js';
import { poolFrame, RULES } from './pool.js';
export const FACES = ['👏', '🔥', '😂', '😮', '😭', '🎯'], GAMES = { snooker: 'Snooker', eight: '8 Ball', nine: '9 Ball', ten: '10 Ball', black: 'Blackball', straight: 'Straight Pool' };
export const pack = L => L.map(b => [b.id, b.v, b.x, b.z, b.on ? 1 : 0, b.pocket]), unpack = L => L.map(([id, v, x, z, on, pocket]) => ({ ...ball(id, v, x, z), on: !!on, pocket }));
const pick = (v, L, or) => L.includes(v) ? v : or;
// only what the menu offers
export const options = o => { const rule = pick(o?.rule, Object.keys(GAMES), 'eight'); return { rule, kind: rule === 'snooker' ? 'snooker' : 'pool', len: pick(o?.len, [6, 10, 15], 6), need: rule === 'straight' ? 1 : pick(o?.need, [1, 2, 3], 1), target: pick(o?.target, [15, 30, 50], 30), relaxed: o?.relaxed === true, rules: pick(o?.rules, Object.keys(HOUSE), 'world') }; };
export const stats = () => [0, 1].map(() => ({ shots: 0, scored: 0, balls: 0, best: 0, fouls: 0, long: 0 }));
// the balls racked for the next frame. m: the match so far
export function racked(o, turn, m) {
  use(o.kind); const pool = o.kind === 'pool';
  return { b: pack(pool ? rackPool(o.rule) : rack(o.len)), f: pool ? poolFrame(o.rule, { turn, target: o.target, relaxed: o.relaxed }) : newFrame(o.len, { turn, rules: o.rules }), m: { won: m?.won ?? [0, 0], n: (m?.n ?? 0) + 1, breaker: turn, run: [], stats: m?.stats ?? stats() }, c: null, back: null };
}
export const winner = f => f.win !== undefined ? f.win : f.score[0] > f.score[1] ? 0 : 1;
// player p gives up the frame
export function giveUp(f, p) { f.over = true; f.win = 1 - p; if (f.kind !== 'pool') f.score[1 - p] = Math.max(f.score[1 - p], f.score[p] + 1); return f; }
export const unit = rule => rule === 'snooker' ? 'frame' : RULES[rule].unit;
