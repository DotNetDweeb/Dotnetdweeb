// The big screen while nobody is watching: my picked pictures, one after another, each shown whole.
import * as T from '../vendor/three.module.min.js';
import { SCREEN } from './tv.js';
import { SAVERS } from './wall.js';
export function buildSaver(scene, calm) {
  const c = document.createElement('canvas'), W = c.width = 1024, H = c.height = 576, g = c.getContext('2d'), tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; g.fillStyle = '#050506'; g.fillRect(0, 0, W, H);
  const w = SCREEN.z[1] - SCREEN.z[0], h = SCREEN.y[1] - SCREEN.y[0], m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, color: 0xd6d2cc })); m.position.set(SCREEN.x - .004, (SCREEN.y[0] + SCREEN.y[1]) / 2, (SCREEN.z[0] + SCREEN.z[1]) / 2); m.rotation.y = -Math.PI / 2; scene.add(m);
  let at = 0, t = 0, now = null, next = null, fade = 0; const get = i => { const p = new Image(); p.src = `pictures/tv/${SAVERS[i]}.webp`; p.decode().then(() => next = p, () => { at = (i + 1) % SAVERS.length; }); };
  const draw = (p, a) => { if (!p) return; const k = Math.min(W / p.width, H / p.height), x = p.width * k, y = p.height * k; g.globalAlpha = a; g.fillStyle = '#050506'; g.fillRect(0, 0, W, H); g.drawImage(p, (W - x) / 2, (H - y) / 2, x, y); g.globalAlpha = 1; };
  get(0);
  return { get showing() { return SAVERS[at]; }, step(dt, far) {
    if (far > 11 && now) return; t += dt; // nobody near enough to see it change
    if (next && (!now || t > 12)) { fade = Math.min(1, fade + (calm || !now ? 1 : dt * 1.2)); draw(now, 1); draw(next, fade); tx.needsUpdate = true; if (fade >= 1) { now = next; next = null; fade = t = 0; at = (at + 1) % SAVERS.length; get(at); } }
  } };
}
