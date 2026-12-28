// Eight-ball pool. frame.on is what the player at the table must hit: 'open', 'solid', 'stripe' or 'eight'.
import { A, B, R } from './physics.js';
const suit = v => v === 8 ? 'eight' : v < 8 ? 'solid' : 'stripe', other = g => g === 'solid' ? 'stripe' : 'solid';
export const poolFrame = () => ({ kind: 'pool', score: [0, 0], turn: 0, on: 'open', group: [null, null], broken: false, hand: true, kitchen: true, over: false, win: -1, best: [0, 0], brk: 0, shots: 0 });
export const legal = (f, b) => b.on && b.v > 0 && (f.on === 'open' ? b.v !== 8 || !f.broken : suit(b.v) === f.on);
export const onText = f => f.over ? '' : !f.broken ? 'Break' : { open: 'Any', solid: 'Solids', stripe: 'Stripes', eight: 'The 8' }[f.on];
const free = (L, x, z, skip) => L.every(b => !b.on || b === skip || Math.hypot(b.x - x, b.z - z) > 2 * R + 1e-4), spot = (L, b, x, step) => { while (!free(L, x, 0, b) && Math.abs(x) < A - R) x += step; Object.assign(b, { x, z: 0, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, on: true, drop: 0, move: false }); };
export const want = (f, L, p) => !f.group[p] ? 'open' : L.some(b => b.on && suit(b.v) === f.group[p] && b.v) ? f.group[p] : 'eight';
export function settle(f, T) {
  const L = T.b, by = id => L.find(b => b.id === id), first = T.first ? by(T.first) : null, pot = T.potted.map(by), cueIn = pot.some(b => !b.id), down = pot.filter(b => b.id), me = f.turn, brk = !f.broken, out = { foul: 0, gain: 0, potted: down.map(b => b.v), text: '' }; f.shots++; f.broken = true; f.kitchen = false; let why = '';
  if (!first) why = 'Missed everything'; else if (!brk && (f.on === 'open' ? first.v === 8 : suit(first.v) !== f.on)) why = first.v === 8 ? 'Hit the 8 first' : 'Hit the wrong ball first'; else if (!brk && !down.length && !T.rails) why = 'Nothing reached a cushion'; if (cueIn) why = 'The white went down';
  const eight = down.find(b => b.v === 8); if (eight) { if (brk) spot(L, eight, A / 2, .004); else { f.over = true; f.win = !why && f.on === 'eight' ? me : 1 - me; out.text = f.win === me ? '' : why || 'The 8 went down too early'; out.foul = f.win === me ? 0 : 1; } }
  if (!f.over) {
    const own = down.filter(b => b.v !== 8); if (!why && !brk && f.on === 'open' && own.length) { const g = suit(own[0].v); f.group[me] = g; f.group[1 - me] = other(g); out.text = `${g === 'solid' ? 'Solids' : 'Stripes'} from here`; }
    const good = own.filter(b => !f.group[me] || suit(b.v) === f.group[me]).length; if (!why) { out.gain = good; f.brk += good; f.best[me] = Math.max(f.best[me], f.brk); } if (why) { out.foul = 1; out.text = why; }
    if (why || !good) { f.turn = 1 - me; f.brk = 0; } f.hand = !!why; if (why) spot(L, L[0], -A / 2, -.004);
  }
  for (const p of [0, 1]) f.score[p] = f.group[p] ? 7 - L.filter(b => b.on && b.v && suit(b.v) === f.group[p]).length : 0; if (!f.over) f.on = want(f, L, f.turn); return out;
}
