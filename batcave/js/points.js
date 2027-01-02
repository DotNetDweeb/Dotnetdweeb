// How a won match turns into points. The page and the scoreboard's server (worker.js) both read this file.
const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
export const GAMES = ['snooker', 'pool', 'nine', 'ten', 'black', 'straight', 'tennis'], LEVELS = ['easy', 'medium', 'hard'], TIMES = { easy: 1, medium: 1.5, hard: 2 };
export function points(game, level, r) {
  let n = 0;
  if (game === 'snooker') { if (!whole(r.me, 1, 200) || !whole(r.them, 0, 200) || r.me <= r.them || !whole(r.best, 0, 147) || r.best > r.me) return 0; n = r.me + 2 * r.best; }
  else if (game === 'pool' || game === 'black') { if (!whole(r.left, 0, 7) || !whole(r.best, 0, 8)) return 0; n = 60 + 10 * r.left + 5 * r.best; }
  else if (game === 'nine' || game === 'ten') { const all = game === 'nine' ? 9 : 10; if (!whole(r.own, 0, all) || !whole(r.best, 0, all) || r.best > r.own) return 0; n = 60 + 8 * r.own + 5 * r.best; }
  else if (game === 'straight') { if (!whole(r.me, 10, 200) || !whole(r.them, -300, 200) || r.me <= r.them || !whole(r.best, 0, 200)) return 0; n = 40 + r.me + 2 * Math.min(r.best, r.me); }
  else if (game === 'tennis') { if (!whole(r.me, 1, 40) || !whole(r.them, 0, 40) || r.me <= r.them || !whole(r.best, 0, 999)) return 0; n = 60 + 10 * Math.min(11, r.me - r.them) + Math.min(40, r.best); }
  return Math.round(n * TIMES[level]);
}
