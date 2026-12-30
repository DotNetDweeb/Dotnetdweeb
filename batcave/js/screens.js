// The live screens in the room: three on the PC desk, one on each arcade machine. Far away they rest on a saved picture, so they cost nothing.
import * as T from '../vendor/three.module.min.js';
import { PCS, MON, DESK, CABS } from './room.js';
import { idle, sideCode, sidePic } from './pc.js';
const PW = .6, PH = Math.hypot(.47, .12), LEAN = Math.atan2(.12, .47);
export const CAB_N = [0, Math.sin(LEAN), -Math.cos(LEAN)], CAB_UP = [0, Math.cos(LEAN), Math.sin(LEAN)];
export function buildScreens(scene, calm) {
  const make = (w, h, W, H, col) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#0b0a16'; g.fillRect(0, 0, W, H); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, color: col })); scene.add(m); return { c, g, t, m }; };
  const pcs = PCS.map(([x, y, z, a]) => { const s = make(MON[0], MON[1], 640, 360, 0xf4f4f8), nx = -Math.cos(a), nz = Math.sin(a); s.m.position.set(DESK[0] - z + nx * .004, y, DESK[1] + x + nz * .004); s.m.rotation.y = Math.atan2(nx, nz); return s; });
  const cabs = CABS.map(([x, y, z]) => { const s = make(PW, PH, 480, 384, 0xf0f0f4), p = new T.Vector3(x, y, z).addScaledVector(new T.Vector3(...CAB_N), .006); s.m.position.copy(p); s.m.up.set(...CAB_UP); s.m.lookAt(p.clone().add(new T.Vector3(...CAB_N))); return s; });
  const all = [...cabs, ...pcs], mach = [null, null, null]; let A = null, loading = null, asked = false, t = 0, at = 0, side = 0, turnOf = 0, song = '';
  { const p = new Image(); p.src = 'tex/screens.webp'; p.onload = () => all.forEach((s, i) => { if (s.live) return; s.g.drawImage(p, i * 320, 0, 320, i < 3 ? 256 : 180, 0, 0, s.c.width, s.c.height); s.t.needsUpdate = true; }); }
  const show = s => { s.live = true; s.t.needsUpdate = true; }, machine = i => mach[i] ??= new A.Machine(i), home = () => { const s = pcs[1]; idle(s.g, 640, 360, t); show(s); };
  const load = () => { asked = true; return A ? Promise.resolve(A) : loading ??= import('./arcade.js').then(async m => { await document.fonts.load('16px Departure').catch(() => { }); return A = m; }).finally(() => { loading = null; }); };
  setTimeout(() => load().then(() => [0, 1, 2].forEach(i => setTimeout(() => machine(i), 60 * i))).catch(() => { asked = false; }), 1200); // fetched while the welcome card is up, not when you walk up to them
  const corners = (s, w, h) => { s.m.updateMatrixWorld(); return [[-w, h], [w, h], [w, -h], [-w, -h]].map(([x, y]) => new T.Vector3(x / 2, y / 2, 0).applyMatrix4(s.m.matrixWorld)); };
  return { pcs, cabs, load, machine, home, set song(v) { song = v; }, cornersOf: i => i < 3 ? corners(cabs[i], PW, PH) : corners(pcs[i - 3], ...MON), copy(i, c) { const s = cabs[i]; s.g.drawImage(c, 0, 0, s.c.width, s.c.height); show(s); },
    step(dt, me, busy, rest) { // the screens only redraw while you stand still: painting and sending a picture can cost a whole frame, and in a moving view that shows as a shake
      t += dt; at += dt; side += dt; if (busy || rest < .35 || (calm && t > 1 && all.every(s => s.live))) return; const dc = Math.hypot(me.x - 6.75, me.z - 6.4), dp = Math.hypot(me.x - 9.4, me.z - 4);
      if (A && dc < 4 && at > 1 / 12 && Math.cos(me.yaw) > -.2) { let n = 0, b = 9; CABS.forEach((c, i) => { const d = Math.hypot(me.x - c[0], me.z - c[2]); if (d < b) { b = d; n = i; } }); const u = Math.min(.1, at), m = machine(n); at = 0; if (m.state !== 'title') { m.state = 'title'; m.game.reset(); } m.step(u / 2); m.step(u / 2); m.draw(cabs[n].g, false); show(cabs[n]); return; }
      if (dp < 6 && side > (song ? .1 : .4) && Math.sin(me.yaw) > -.2) { side = 0; turnOf = (turnOf + 1) % 3; const n = song && turnOf ? 2 : turnOf; if (n === 0) { sideCode(pcs[0].g, 640, 360, t); show(pcs[0]); } else if (n === 2) { sidePic(pcs[2].g, 640, 360, t, song); show(pcs[2]); } else home(); } } }; // one screen at a time
}
