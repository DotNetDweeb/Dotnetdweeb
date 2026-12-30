// The big screen while nobody is watching: my picked pictures, one after another, each shown whole.
import * as T from '../vendor/three.module.min.js';
import { SCREEN } from './tv.js';
import { BACKS } from './wall.js';
export function buildSaver(scene, calm) {
  // Two sheets, one behind the other. A picture is painted and sent to the graphics card once, while you stand still; the change is only the front sheet growing clear or solid.
  const W = 1024, H = 576, w = SCREEN.z[1] - SCREEN.z[0], h = SCREEN.y[1] - SCREEN.y[0], sheet = i => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; g.fillStyle = '#050506'; g.fillRect(0, 0, W, H); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, color: 0xd6d2cc, transparent: !!i, opacity: i ? 0 : 1, depthWrite: !i })); m.position.set(SCREEN.x - .004 - i * .003, (SCREEN.y[0] + SCREEN.y[1]) / 2, (SCREEN.z[0] + SCREEN.z[1]) / 2); m.rotation.y = -Math.PI / 2; m.visible = !i; scene.add(m); return { g, tx, m }; }, S = [sheet(0), sheet(1)];
  let at = 0, t = 0, now = false, next = null, front = 0, want = 0; const get = i => { const p = new Image(); p.src = `pictures/${BACKS[i][0]}.webp`; p.decode().then(() => next = p, () => { at = (i + 1) % BACKS.length; get(at); }); };
  const draw = (s, p) => { const k = Math.min(W / p.width, H / p.height), x = p.width * k, y = p.height * k, g = s.g; g.fillStyle = '#050506'; g.fillRect(0, 0, W, H); g.drawImage(p, (W - x) / 2, (H - y) / 2, x, y); s.tx.needsUpdate = true; };
  get(0);
  return { get showing() { return BACKS[at][0]; }, step(dt, far, rest = 1) {
    if (front !== want) { front = calm ? want : want ? Math.min(1, front + dt * 1.2) : Math.max(0, front - dt * 1.2); S[1].m.material.opacity = front * front * (3 - 2 * front); S[1].m.visible = front > 0; }
    if (far > 11 && now) return; t += dt; // nobody near enough to see it change
    if (next && (!now || (t > 12 && rest > .5 && front === want))) { const s = now ? 1 - want : 0; draw(S[s], next); if (s) S[1].m.visible = true; want = s; now = true; next = null; t = 0; at = (at + 1) % BACKS.length; get(at); }
  } };
}
