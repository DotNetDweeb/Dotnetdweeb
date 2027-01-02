// How a potted ball goes down: it tips over the lip, knocks against the back of the pocket and drops down the throat, still turning.
// Only for the eye. The physics counts the ball as potted the moment it crosses the lip, so nothing here can change a game.
import { POCKETS, R } from './physics.js';
const THROAT = [[0, 1], [-.035, .95], [-.085, .86], [-.17, .7], [-.24, .55], [-9, .55]]; // how the pocket narrows below the cloth, the same shape as in table.js
const wide = y => { if (y >= 0) return 1; for (let i = 1; ; i++) if (y >= THROAT[i][0]) { const [a, p] = THROAT[i - 1], [b, q] = THROAT[i]; return p + (q - p) * (y - a) / (b - a); } };
export const begin = b => { const k = POCKETS[b.pocket], s = { t: 0, k, x: b.x - k[0], z: b.z - k[1], y: R, vx: b.fvx || 0, vz: b.fvz || 0, vy: 0, w: [0, 0, 0] }, d = Math.hypot(s.x, s.z) || 1, v = Math.hypot(s.vx, s.vz), m = Math.min(1, 2.2 / (v || 1)), inn = -(s.vx * s.x + s.vz * s.z) / d; s.vx *= m; s.vz *= m;
  if (inn * m < .3) { const n = .3 - inn * m; s.vx -= s.x / d * n; s.vz -= s.z / d * n; } return s; }; // a ball that only just gets there still has to go over
export function fall(s, t) {
  const r = s.k[2], sx = Math.sign(s.k[0]), sz = Math.sign(s.k[1]), h = .001;
  for (; s.t < t - 1e-9; s.t += h) {
    s.vy -= 9.81 * h; s.x += s.vx * h; s.z += s.vz * h; s.y += s.vy * h; const d = Math.hypot(s.x, s.z) || 1e-6, nx = s.x / d, nz = s.z / d, mouth = -(nx * sx + nz * sz) / Math.hypot(sx, sz) > .3, out = s.vx * nx + s.vz * nz;
    if (s.y > 0 && mouth) { const g = r - d; if (g < R) { const top = g <= 0 ? R : Math.sqrt(R * R - g * g); if (s.y < top) { const ny = top / R, ni = g > 0 ? g / R : 0, vn = -out * ni + s.vy * ny; if (vn < 0) { s.vx += nx * vn * ni; s.vz += nz * vn * ni; s.vy -= vn * ny; } s.y = top; } } } // resting on the lip until it tips
    else { const W = Math.max(.002, r * wide(s.y) - R); if (d > W) { if (out > 0) { const e = out > .25 ? 1.3 : 1; s.vx = (s.vx - nx * out * e) * .86; s.vz = (s.vz - nz * out * e) * .86; if (out > .4) s.vy *= .8; } const p = Math.min(d - W, .0015); s.x -= nx * p; s.z -= nz * p; } }
  }
  return s;
}
