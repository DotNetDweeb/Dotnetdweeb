// The extras around the snooker and pool table: the coin, the rack, chalk dust, the called pocket and the light under the lamp.
import * as T from '../vendor/three.module.min.js';
import { A, POCKETS, game } from './physics.js';
import { TY } from './room.js';
export const CLOTHS = { green: [0x0a4422, 'Green'], blue: [0x0b2f74, 'Blue'], teal: [0x0b5860, 'Teal'], red: [0x7a1420, 'Burgundy'], purple: [0x3d1d7a, 'Purple'], slate: [0x2a3138, 'Slate'] };
export const CUES = { ash: [0xd9b27a, 0x1c1210, 0xd9a441, 'Ash'], ebony: [0xb98a55, 0x08080a, 0xd8dde4, 'Ebony'], rose: [0xd9a878, 0x6a1a1c, 0xe8c36a, 'Rosewood'], ocean: [0xe0c79a, 0x0d3c6e, 0x8fe3ff, 'Ocean'], neon: [0x26282e, 0x141018, 0xff3fa0, 'Midnight'] };
export function buildFx(S, envMap) {
  const scene = S.scene, glow = S.glowTex, add = m => { m.visible = false; scene.add(m); return m; };
  // --- a coin with a crown on one side and crossed cues on the other ---
  const face = tails => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#d9a441'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#7a4d0e'; g.lineWidth = 9; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; g.beginPath(); g.arc(128 + Math.cos(a) * 99, 128 + Math.sin(a) * 99, 3, 0, 7); g.fill(); }
    if (tails) { for (const s of [-1, 1]) { g.lineWidth = 11; g.beginPath(); g.moveTo(128 - s * 62, 186); g.lineTo(128 + s * 62, 70); g.stroke(); } g.beginPath(); g.arc(128, 62, 17, 0, 7); g.fill(); g.beginPath(); g.arc(128, 194, 17, 0, 7); g.fill(); } else { g.beginPath(); g.moveTo(66, 178); g.lineTo(54, 92); g.lineTo(97, 128); g.lineTo(128, 70); g.lineTo(159, 128); g.lineTo(202, 92); g.lineTo(190, 178); g.closePath(); g.fill(); g.fillRect(66, 186, 124, 14); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const gold = map => new T.MeshStandardMaterial({ map: map ?? null, color: map ? 0xffffff : 0xd9a441, metalness: .85, roughness: .3, envMap, envMapIntensity: 2.4, emissive: 0xffc24a, emissiveIntensity: .85, emissiveMap: map ?? null });
  const coin = add(new T.Mesh(new T.CylinderGeometry(.055, .055, .006, 48), [gold(), gold(face(false)), gold(face(true))]));
  // --- the wooden triangle, or the diamond for 9 ball ---
  const wood = new T.MeshStandardMaterial({ color: 0x8a4a22, roughness: .4, envMap, envMapIntensity: 2.2, emissive: 0x2c1407 }), frames = {};
  const outline = P => { const g = new T.Group(), n = P.length; P.forEach((p, i) => { const q = P[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), m = new T.Mesh(new T.BoxGeometry(l + .004, .034, .012), wood), c = new T.Mesh(new T.CylinderGeometry(.006, .006, .034, 12), wood); m.position.set((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2); m.rotation.y = -Math.atan2(dz, dx); c.position.set(p[0], 0, p[1]); g.add(m, c); }); return add(g); };
  const rackOf = rule => { const key = rule === 'nine' ? 'd' : (rule === 'snooker' ? 's' : rule === 'ten' ? 't4' : rule === 'black' ? 'tb' : 't5'); if (frames[key]) return frames[key]; const r = key === 's' ? .02625 : .028575, g = r * 2, h = g * .8662, x0 = A / 2 + (key === 's' ? r * 2 + .002 : key === 'tb' ? -2 * h : 0), e = r * 1.14 + .007; if (key === 'd') { const m = x0 + 2 * h; return frames[key] = outline([[x0 - e * 2, 0], [m, g + e * 2 / Math.sqrt(3)], [x0 + 4 * h + e * 2, 0], [m, -g - e * 2 / Math.sqrt(3)]]); } const rows = key === 't4' ? 4 : 5, b = x0 + (rows - 1) * h + e, half = (rows - 1) * r + e * Math.sqrt(3); return frames[key] = outline([[x0 - e * 2, 0], [b, half], [b, -half]]); };
  let tri = null, triT = 9;
  // --- chalk dust from the tip ---
  const N = 26, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); const puffM = new T.PointsMaterial({ map: glow, color: 0x7fb6d8, size: .03, transparent: true, opacity: 0, depthWrite: false }), dust = add(new T.Points(pg, puffM)); dust.frustumCulled = false; dust.renderOrder = 6; let dustT = 9;
  // --- rings on the pockets, a see-through ball where the white will be, and the light under the lamp ---
  const ringM = new T.MeshBasicMaterial({ color: 0xffd23e, transparent: true, opacity: .9, depthWrite: false, depthTest: false }), ring = add(new T.Mesh(new T.RingGeometry(1.02, 1.2, 48).rotateX(-Math.PI / 2), ringM)); ring.renderOrder = 8;
  const ghost = add(new T.Mesh(new T.SphereGeometry(1, 28, 18), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .16, depthWrite: false }))); ghost.renderOrder = 4;
  const beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { k: { value: 0 } }, vertexShader: 'varying float h; varying vec3 n, v; void main(){ h = uv.y; vec4 p = modelViewMatrix*vec4(position, 1.); n = normalize(normalMatrix*normal); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }', fragmentShader: 'varying float h; varying vec3 n, v; uniform float k; void main(){ float e = pow(abs(dot(normalize(n), normalize(v))), 1.6); gl_FragColor = vec4(vec3(1., .86, .62)*k*e*pow(h, 1.7)*.13, 1.); }' });
  const beam = add(new T.Mesh(new T.CylinderGeometry(.75, 1.02, 1.05, 48, 1, true), beamM)); beam.position.y = TY + .6; beam.renderOrder = 5;
  const put = new T.Quaternion(), face0 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2), ax = new T.Vector3();
  return {
    coin, ghost,
    // u from 0 to 1: up, over and back down, ending with heads or tails on top
    flip(u, tails) { coin.visible = u >= 0; if (u < 0) return; const e = Math.min(1, u), y = TY + .24 + Math.sin(Math.min(1, e) * Math.PI) * .2, turns = 9 + (tails ? 1 : 0), a = (1 - (1 - e) ** 1.7) * turns * Math.PI; coin.position.set(0, y, 0); coin.quaternion.setFromAxisAngle(ax.set(1, 0, 0), a).multiply(face0); const tip = Math.min(1, Math.max(0, (e - .8) / .2)); put.setFromAxisAngle(ax.set(1, 0, 0), .75 * tip); coin.quaternion.premultiply(put); },
    rack(rule) { tri && (tri.visible = false); tri = rackOf(rule); triT = -99; tri.visible = true; tri.position.set(0, TY + .019, 0); tri.scale.setScalar(1); },
    lift() { if (triT < 0) triT = 0; }, unrack() { if (tri) tri.visible = false; triT = 9; },
    puff(x, y, z, a, v) { dustT = 0; dust.visible = true; for (let i = 0; i < N; i++) { pos.set([x, y, z], i * 3); const s = .1 + Math.random() * .35 * Math.min(1.6, .4 + v * .2), q = a + (Math.random() - .5) * 2.4; vel.set([Math.cos(q) * s, .05 + Math.random() * .22, Math.sin(q) * s], i * 3); } pg.attributes.position.needsUpdate = true; },
    pocket(i, ok = true) { ring.visible = i >= 0 && !!POCKETS[i]; if (ring.visible) { const p = POCKETS[i]; ring.position.set(p[0], TY + .055, p[1]); ring.scale.setScalar(p[2]); ringM.color.setHex(ok ? 0xffd23e : 0x8fa0b0); } },
    light(k) { beam.visible = k > .01; beamM.uniforms.k.value = k; const s = game === 'pool' ? [1.15, 1, .82] : [1.72, 1, 1.0]; beam.scale.set(...s); },
    cue(id) { const c = CUES[id] ?? CUES.ash, m = S.cue.children.map(x => x.material); m[1].color.setHex(c[2]); m[2].color.setHex(c[0]); m[3].color.setHex(c[1]); m[4].color.setHex(c[2]); },
    step(dt, time) {
      if (ring.visible) ringM.opacity = .65 + .3 * Math.sin(time * 5);
      if (tri?.visible && triT >= 0) { triT += dt; const k = Math.min(1, triT / 1.1), e = k * k; tri.position.y = TY + .019 + e * .55; tri.position.x = e * .25; tri.scale.setScalar(1); if (k >= 1) tri.visible = false; }
      if (dustT < .9) { dustT += dt; puffM.opacity = .5 * (1 - dustT / .9) ** 2; for (let i = 0; i < N * 3; i++) { vel[i] *= Math.exp(-5 * dt); pos[i] += vel[i] * dt; } pg.attributes.position.needsUpdate = true; if (dustT >= .9) dust.visible = false; }
    },
  };
}
