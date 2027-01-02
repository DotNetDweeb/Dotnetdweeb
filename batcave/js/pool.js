// Every pool game played on the blue table. A frame is a plain object, so the computer player can copy it and try shots on it.
//   eight     8 ball        solids or stripes, then the 8 in a pocket you call
//   nine      9 ball        lowest number first, the 9 wins whenever it drops legally
//   ten       10 ball       the same, but every shot is called and the 10 comes last
//   black     blackball     reds and yellows, with a free shot after a foul
//   straight  straight pool any ball, called, one point each, up to a target
//   speed     against the clock, alone, any ball in any order
// frame.on is what must be hit: 'open', 'solid', 'stripe', 'eight', 'low' or 'any'.
import { A, R, place, len } from './physics.js';
export const RULES = {
  eight: { name: '8 Ball', line: 'Solids or stripes, then the 8.', unit: 'rack' },
  nine: { name: '9 Ball', line: 'Lowest number first. Sink the 9 to win.', unit: 'rack' },
  ten: { name: '10 Ball', line: 'Call every shot. The 10 goes last.', unit: 'rack' },
  black: { name: 'Blackball', line: 'Pub rules. Reds or yellows, then the black.', unit: 'rack' },
  straight: { name: 'Straight Pool', line: 'Any ball, called. First to the target.', unit: 'game' },
  speed: { name: 'Speed Pool', line: 'You against the clock. Clear the table.', unit: 'run' },
};
const suit = v => v === 8 ? 'eight' : v < 8 ? 'solid' : 'stripe', other = g => g === 'solid' ? 'stripe' : 'solid';
const pairs = f => f.rule === 'eight' || f.rule === 'black', climbs = f => f.rule === 'nine' || f.rule === 'ten';
const low = L => Math.min(...L.filter(b => b.on && b.v).map(b => b.v));
export const suitName = (f, g) => f.rule === 'black' ? (g === 'solid' ? 'Reds' : 'Yellows') : g === 'solid' ? 'Solids' : 'Stripes';

// relaxed leaves out the calls, push outs and choices after a foul. turn is who breaks
export const poolFrame = (rule = 'eight', { turn = 0, target = 30, relaxed = false } = {}) => ({ kind: 'pool', rule, relaxed, target, score: [0, 0], turn, on: climbs({ rule }) ? 'low' : pairs({ rule }) ? 'open' : 'any', group: [null, null], broken: false, hand: true, kitchen: true, free: false, over: false, win: -1, best: [0, 0], brk: 0, shots: 0, fouls: [0, 0], push: false, pushing: false, call: null, low: 1 });

export function legal(f, b) {
  if (!b.on || !b.v) return false; if (f.pushing) return true;
  if (climbs(f)) return b.v === f.low; if (!pairs(f)) return true;
  if (f.free) return b.v !== 8 || f.on === 'eight';
  return f.on === 'open' ? b.v !== 8 || !f.broken : suit(b.v) === f.on;
}
// must this shot name its pocket?
export const calls = f => f.broken && !f.relaxed && !f.over && !f.pushing && (f.rule === 'ten' || f.rule === 'straight' || (f.rule === 'eight' && f.on === 'eight'));
export const onText = f => f.over ? '' : !f.broken ? 'Break' : f.pushing ? 'Push out' : climbs(f) ? 'The ' + f.low : f.on === 'eight' ? f.rule === 'black' ? 'Black' : 'The 8' : f.on === 'any' ? 'Any ball' : f.on === 'open' ? 'Any' : suitName(f, f.on);

const free = (L, x, z, skip) => L.every(b => !b.on || b === skip || len(b.x - x, b.z - z) > 2 * R + 1e-4);
const put = (b, x, z) => Object.assign(b, { x, z, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, on: true, drop: 0, pocket: -1, move: false });
const spot = (L, b, x, step) => { while (!free(L, x, 0, b) && Math.abs(x) < A - R) x += step; put(b, x, 0); };
export const want = (f, L, p) => climbs(f) ? 'low' : !pairs(f) ? 'any' : !f.group[p] ? 'open' : L.some(b => b.on && b.v && suit(b.v) === f.group[p]) ? f.group[p] : 'eight';

// fourteen balls go back in the triangle without its front ball; the last one and the white stay, unless they are in the way
function fourteen(f, L) {
  const keep = L.find(b => b.on && b.v), inside = b => b.x > A / 2 - R * 2.1 && b.x < A / 2 + R * 9.5 && Math.abs(b.z) < R * 2 + (b.x - A / 2 + R * 2) * .6, spots = place(5).slice(1);
  L.filter(b => b.v && b !== keep).forEach((b, i) => { if (spots[i]) put(b, ...spots[i]); });
  const w = L[0]; if (keep && inside(keep)) put(keep, -A / 2, 0); if (w.on && inside(w) || keep && len(w.x - keep.x, w.z - keep.z) < 2 * R) { put(w, -A / 2 - .1, .1); f.hand = f.kitchen = true; }
}

export function settle(f, T) {
  const L = T.b, by = id => L.find(b => b.id === id), first = T.first ? by(T.first) : null, pot = T.potted.map(by), cueIn = pot.some(b => !b.id), down = pot.filter(b => b.id), me = f.turn, opp = 1 - me, brk = !f.broken;
  const out = { foul: 0, gain: 0, potted: down.map(b => b.v), text: '', brk }, called = calls(f), call = f.call, pushing = f.pushing, rails = [...T.railed].filter(Boolean).length;
  f.shots++; f.broken = true; f.hand = f.kitchen = false; f.call = null; f.pushing = false; f.push = false; const wasFree = f.free; f.free = false; let why = '';
  // --- was it a foul? ---
  const right = first && (pushing || (climbs(f) ? first.v === f.low : pairs(f) ? brk || (wasFree ? first.v !== 8 || f.on === 'eight' : f.on === 'open' ? first.v !== 8 : suit(first.v) === f.on) : true));
  if (!first) { if (!pushing) why = 'Missed everything'; } else if (!right) why = climbs(f) ? `Hit the ${first.v} before the ${f.low}` : first.v === 8 ? `Hit the ${f.rule === 'black' ? 'black' : '8'} first` : 'Hit the wrong ball first'; else if (!brk && !pushing && !down.length && !T.rails) why = 'Nothing reached a cushion';
  if (cueIn) why = 'The white went down';
  const weak = brk && !why && !down.length && (f.rule === 'black' ? T.crossed.size < 2 : f.rule !== 'speed' && rails < 4);
  if (weak && f.rule === 'black') why = 'Fewer than two balls crossed the middle';
  const inCall = b => !called || call === null || b.pocket === call, good = []; const end = (who, text) => { f.over = true; f.win = who; out.text = text; };

  // --- what went down ---
  if (pairs(f)) {
    const eight = down.find(b => b.v === 8), own = down.filter(b => b.v !== 8), on = f.on;
    if (eight && brk) { if (f.rule === 'black') { out.rerack = true; out.text = 'The black went down on the break, so it is racked again'; } else spot(L, eight, A / 2, .004); }
    else if (eight) { const won = !why && on === 'eight' && inCall(eight); end(won ? me : opp, won ? '' : why || (on === 'eight' ? 'The 8 went in the wrong pocket' : `The ${f.rule === 'black' ? 'black' : '8'} went down too early`)); if (!won) out.foul = 1; }
    if (!f.over) {
      if (!why && !brk && f.on === 'open' && own.length && !wasFree && (f.rule === 'eight' || own.every(b => suit(b.v) === suit(own[0].v)))) { const g = suit(own[0].v); f.group[me] = g; f.group[opp] = other(g); out.text = `${suitName(f, g)} from here`; out.group = g; }
      good.push(...own.filter(b => wasFree || !f.group[me] || suit(b.v) === f.group[me])); if (f.rule === 'black' && !why && own.length && !good.length) why = 'Potted one of theirs';
    }
  } else if (climbs(f)) {
    const top = f.rule === 'nine' ? 9 : 10, money = down.find(b => b.v === top), last = !L.some(b => b.on && b.v && b !== money);
    if (money) { const won = !why && !pushing && (f.rule === 'nine' || (last && !brk && inCall(money))); if (won) { good.push(money); end(me, brk ? 'The 9 on the break!' : ''); } else spot(L, money, A / 2, .004); }
    for (const b of down) if (b.v !== top && !why && !pushing && (brk || inCall(b))) good.push(b);
    if (called && !why && down.length && !good.length && !f.over) out.stray = true;
  } else if (f.rule === 'straight') {
    if (!why && (brk || down.some(inCall))) good.push(...down); else for (const b of down) spot(L, b, A / 2, .004);
  } else good.push(...down);

  // --- who plays next, and from where ---
  const n = good.length; if (!why) { out.gain = n; f.brk += n; f.best[me] = Math.max(f.best[me], f.brk); } else { out.foul = 1; out.text = why; }
  if (!pairs(f) && !f.over || climbs(f) && f.over) f.score[me] += why ? 0 : n;
  if (!f.over) {
    f.fouls[me] = why ? f.fouls[me] + 1 : 0; const three = f.fouls[me] >= 3 && (climbs(f) || f.rule === 'straight') && !f.relaxed;
    if (f.rule === 'straight') { if (why) f.score[me]--; if (three) { f.score[me] -= 15; f.fouls[me] = 0; out.text = 'Third foul in a row: 15 points off'; } if (f.score[me] >= f.target) end(me, ''); else if (L.filter(b => b.on && b.v).length < 2) { fourteen(f, L); out.rack = true; } }
    else if (three) end(opp, 'Third foul in a row'); else if (climbs(f) && f.fouls[me] === 2 && !f.relaxed) out.warn = true;
    if (f.rule === 'speed') { if (!L.some(b => b.on && b.v)) end(0, ''); if (why) out.penalty = 10; }
  }
  if (!f.over) {
    if (f.rule !== 'speed' && (why || !n || pushing)) { f.turn = opp; f.brk = 0; }
    if (why) { f.hand = true; f.kitchen = f.rule === 'black' || (f.rule === 'straight' && cueIn); if (f.rule === 'straight' && !cueIn) f.hand = false; if (cueIn) spot(L, L[0], -A / 2, -.004); if (f.rule === 'black' && !brk) f.free = true; if (f.rule === 'black' && brk) f.free = true; }
    if (!f.relaxed) {
      if (climbs(f) && brk && !why && !weak) f.push = true;
      if (pushing && !why) { out.text = 'Push out'; out.choice = { who: f.turn, kind: 'push' }; } else if (out.stray) { out.text = 'Not the pocket that was called'; out.choice = { who: f.turn, kind: 'push' }; }
      else if (weak && f.rule !== 'black') { out.text = 'Weak break'; out.sub = 'Fewer than four balls reached a cushion'; out.choice = { who: f.turn, kind: 'weak' }; }
      else if (why && f.rule === 'black' && !cueIn) out.choice = { who: f.turn, kind: 'free' };
    }
    if (out.rerack) { f.turn = me; f.broken = false; f.hand = f.kitchen = true; f.free = false; f.brk = 0; f.group = [null, null]; }
  }
  if (pairs(f)) for (const p of [0, 1]) f.score[p] = f.group[p] ? 7 - L.filter(b => b.on && b.v && suit(b.v) === f.group[p]).length + (f.over && f.win === p ? 1 : 0) : 0;
  if (climbs(f)) f.low = low(L); if (!f.over) f.on = want(f, L, f.turn); return out;
}
// what the player who had a choice decided
export function decide(f, L, kind, yes) {
  if (kind === 'push' && !yes) { f.turn = 1 - f.turn; f.on = want(f, L, f.turn); } // hand it back
  if (kind === 'free') { if (yes) { f.hand = false; f.kitchen = false; } } // leave the white where it is
}
