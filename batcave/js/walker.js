// Moves a creature the way an animal moves: every paw is planted on the floor in the room and stays there until it is lifted.
import * as T from '../vendor/three.module.min.js';
const V = () => new T.Vector3(), Q = () => new T.Quaternion(), X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const table = (K, x) => { let i = 1; while (i < K.length - 1 && x > K[i][0]) i++; const a = K[i - 1], b = K[i]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]))); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// When each paw lands, as a share of one stride. Walk: back, front, back, front. Trot: diagonal pairs. Run: back pair, then front pair.
const BEATS = { BL: [0, 0, 0], FL: [.24, .51, .47], BR: [.5, .5, .1], FR: [.74, .01, .58], ML: [.36, .5, .24], MR: [.86, 0, .34] };
const tmp = V(), tq = Q();

export class Walker {
  constructor(pet, o = {}) {
    this.pet = pet; this.B = pet.bones; this.root = pet.root; this.info = pet.info; this.o = o;
    const rest = {}; pet.info.bones.forEach(b => rest[b.name] = new T.Vector3(...b.p)); this.rest = rest;
    this.legs = pet.info.legs.map(({ n, back }) => { const J = [0, 1, 2, 3].map(i => rest[n + i]), a = J[1].clone().sub(J[0]), b = J[2].clone().sub(J[1]), r = J[2].clone().sub(J[0]), ax = V().crossVectors(r, a); if (ax.lengthSq() < 1e-8) ax.copy(X); ax.normalize();
      return { n, back, home: J[3].clone(), a, b, r, ax, foot: J[2].clone().sub(J[3]), l1: a.length(), l2: b.length(), p: J[3].clone(), from: J[3].clone(), down: true, phi: 0, tilt: 0, beat: BEATS[n][0], off: V(), up: 0, bones: [0, 1, 2, 3].map(i => this.B[n + i]) }; });
    const hips = this.legs.map(l => rest[l.n + 0].y); this.L = o.leg ?? hips.reduce((a, b) => a + b) / hips.length; // leg length sets the natural pace
    this.base = Math.sqrt(9.81 * this.L); this.cycle = 0; this.speed = 0; this.heading = 0; this.pos = V(); this.vel = V(); this.turn = 0; this.w = [1, 0, 0]; this.time = Math.random() * 50; this.pose = { sit: 0, lie: 0, bow: 0, sleep: 0 }; this.want = {};
    this.look = null; this.lookAt = [0, 0]; this.jaw = 0; this.pant = 0; this.wag = 0; this.wagWant = .3; this.sniff = 0; this.sniffWant = 0; this.steps = []; this.shake = 0; this.y = 0; this.air = null; this.tail = []; this.roll = 0; this.acc = 0;
    for (const [k, b] of Object.entries(this.B)) if (/^t[LR]?\w$/.test(k)) this.tail.push({ b, i: +k.slice(1) || 'abc'.indexOf(k.at(-1)) + 1, s: k[1] === 'R' ? -1 : 1, y: 0, vy: 0, x: 0, vx: 0 });
    for (const n of Object.keys(this.B)) this.B[n].userData.p0 ??= this.B[n].position.clone();
  }
  place(x, z, h = 0) { this.pos.set(x, 0, z); this.heading = h; this.root.position.copy(this.pos); this.root.rotation.y = h; this.legs.forEach(l => { this.home(l, l.p); l.from.copy(l.p); l.down = true; }); }
  home(l, out, ahead = 0) { const h = this.heading + this.turn * ahead, c = Math.cos(h), s = Math.sin(h), x = l.home.x + l.off.x, z = l.home.z + l.off.z; return out.set(this.pos.x + this.vel.x * ahead + x * c + z * s, l.home.y + this.y, this.pos.z + this.vel.z * ahead - x * s + z * c); }
  // speed in metres a second, heading in radians
  update(dt, speed, heading) {
    dt = Math.min(dt, .05); this.time += dt; this.ph ??= [0, 0, 0]; /* breath, pant, tail: each keeps its own place in its rhythm, so a change of pace never makes it jump */ this.ph[0] += dt * lerp(1.9 + this.pant * 2.6, 1.3, this.pose.sleep); this.ph[1] += dt * 14; this.ph[2] += dt * (this.o.weight ? 2 : 6.5 + this.wag * 5.5); const P = this.pose, B = this.B, L = this.L, t = this.time, small = this.o.weight ?? 0;
    for (const k in P) P[k] = damp(P[k], this.want[k] ?? 0, k === 'sleep' ? 2 : 4.5, dt);
    const still = Math.max(P.sit, P.lie, P.sleep), v0 = this.speed; speed *= 1 - sm(.05, .5, still);
    this.speed = damp(this.speed, speed, speed > this.speed ? 5 - small * 2.6 : 8 - small * 4, dt); if (this.speed < .004) this.speed = 0; this.acc = damp(this.acc, (this.speed - v0) / dt / this.base, 6, dt);
    const maxTurn = lerp(6.5, 2.6, small) * (1 - .5 * sm(.5, 1.6, this.speed / this.base)), dh = turnTo(this.heading, heading); this.turn = damp(this.turn, clamp(dh * 9, -maxTurn, maxTurn) * (1 - sm(.1, .5, still)), 12, dt); this.heading += this.turn * dt;
    this.vel.set(Math.sin(this.heading), 0, Math.cos(this.heading)).multiplyScalar(this.speed); this.pos.addScaledVector(this.vel, dt);
    const u = this.speed / this.base, move = sm(.015, .12, u), trot = sm(.34, .5, u), run = sm(1.02, 1.22, u), W = [1 - trot, trot - run, run];
    const hz = table([[0, 1], [.15, 1.2], [.42, 1.85], [.9, 2.35], [1.4, 2.8], [2.1, 3.1]], u) * Math.sqrt(.215 / L), duty = W[0] * table([[0, .75], [.42, .62]], u) + W[1] * .4 + W[2] * .26, T0 = 1 / hz;
    if (move > 0) this.cycle = (this.cycle + hz * dt) % 1; const c = this.cycle * TAU, stanceT = duty * T0;
    this.root.position.set(this.pos.x, this.y, this.pos.z); this.root.rotation.set(0, this.heading, 0);

    // --- body ---
    const amp = L * move, wv = (n, at) => Math.cos(this.cycle * TAU * n - at * TAU), breath = Math.sin(this.ph[0]) * (.008 + .006 * P.sleep + this.pant * .003);
    const bob = amp * (W[0] * .012 * wv(2, .2) + W[1] * .035 * wv(2, .24) + W[2] * .07 * wv(1, .42)), bodyP = W[2] * .13 * move * wv(1, .12) + W[1] * .012 * wv(2, 0) * move - clamp(this.acc * .1, -.1, .1), hipR = move * (W[0] * .07 * wv(1, .1) + W[1] * .03 * wv(1, .1));
    const low = L * (.5 * P.lie + .47 * P.sleep + .36 * P.sit + .2 * P.bow + .07 * move + .05 * W[2] * move + .34 * (this.crouch ?? 0)); // crouch: gathers before a jump, gives after a landing
    if (this.air) this.airK = this.air; if (this.air && !this.airW) for (const l of this.legs) { this.home(l, tmp); (l.d0 ??= V()).copy(l.p).sub(tmp); } this.airW = clamp((this.airW ?? 0) + (this.air ? dt / .12 : -dt / .2)); const aw = sm(0, 1, this.airW); // leaving the ground and coming back to it both blend
    this.pitch = damp(this.pitch ?? 0, this.air ? this.air.pitch : 0, this.air ? 14 : 9, dt);
    this.roll = damp(this.roll, clamp(-this.turn * this.speed * .035 / Math.sqrt(L / .215), -.2, .2), 6, dt);
    const root = B.root, h0 = root.userData.p0; root.position.set(0, h0.y - low + bob, h0.z - L * .2 * P.sit); root.rotation.set(-.78 * P.sit + .52 * P.bow + bodyP * .55 + this.pitch, 0, this.roll + hipR * .25);
    const flex = W[2] * .34 * move * wv(1, .46) + aw * (this.airK?.flex ?? 0) + .16 * (this.crouch ?? 0), side = clamp(this.turn * .13, -.32, .32);
    B.pelvis.rotation.set(flex + .16 * P.sit, -side * .6 - hipR * .5, hipR); B.spine.rotation.set(-flex * .5 + breath, side * .7, -hipR * .4); B.chest.rotation.set(-flex * .5 - bodyP * .2 + .1 * P.sit - .1 * P.bow, side * .8 + hipR * .4, -hipR * .6);
    if (this.shake > 0) { this.shake -= dt; const k = sm(0, .25, this.shake) * sm(1.1, .8, this.shake), s = Math.sin(t * 38); B.pelvis.rotation.z += s * .22 * k; B.chest.rotation.z += Math.sin(t * 38 + .9) * .3 * k; B.neck.rotation.z = Math.sin(t * 38 + 1.8) * .35 * k; } else B.neck.rotation.z = 0;

    // --- head: steady in the air, looks where it wants ---
    this.sniff = damp(this.sniff, this.sniffWant, 4, dt); let ly = clamp(this.turn * .22, -.5, .5), lx = 0;
    if (this.look) { tmp.copy(this.look).sub(this.root.position); const a = turnTo(this.heading, Math.atan2(tmp.x, tmp.z)), d = Math.hypot(tmp.x, tmp.z); if (Math.abs(a) < 2) ly = clamp(a, -1.15, 1.15); lx = clamp(-Math.atan2(tmp.y - this.rest.head.y + low, d), -.8, .6); }
    else if (u < .02 && !P.sleep) { ly += Math.sin(t * .43) * .35 * sm(.2, .8, Math.sin(t * .27)); lx += Math.sin(t * .31) * .1; }
    lx -= (this.yawn ?? 0) * .45; this.lv ??= [0, 0]; for (const [i, to] of [[0, ly], [1, lx]]) { const w = 5.5 - small * 2, e = Math.exp(-w * dt), c = this.lookAt[i] - to, k = (this.lv[i] + w * c) * dt; this.lv[i] = (this.lv[i] - w * k) * e; this.lookAt[i] = to + (c + k) * e; } // the head starts and stops softly
    if (B.lidL) { this.bl = (this.bl ?? 2) - dt; if (this.bl < 0) this.bl = Math.random() < .2 ? .32 : 1.8 + Math.random() * 3.6; const b = Math.max(sm(.17, .08, this.bl) * sm(0, .07, this.bl), P.sleep, (this.yawn ?? 0) * .92, (this.squint ?? 0) * .55); B.lidL.rotation.x = B.lidR.rotation.x = -1.85 * (1 - b); }
    const nod = move * (W[0] * .05 * wv(2, .33) + W[1] * .02 * wv(2, .1) + W[2] * .07 * wv(1, .3)), sn = this.sniff, hd = this.o.headDown ?? 0; const bodyPitch = root.rotation.x + B.chest.rotation.x + B.spine.rotation.x;
    B.neck.rotation.x = this.lookAt[1] * .4 - bodyPitch * .5 + nod + sn * .75 + .25 * W[2] * move + .5 * P.sleep + hd; B.neck.rotation.y = this.lookAt[0] * .45;
    B.head.rotation.set(this.lookAt[1] * .6 - bodyPitch * .5 - nod * .7 + sn * (.35 + Math.sin(t * 9) * .05) - .2 * W[2] * move + .22 * P.sleep - hd * .8, this.lookAt[0] * .55, (this.tilt ?? 0) + this.lookAt[0] * .08);
    B.jaw.rotation.x = clamp(this.jaw + this.pant * (.2 + .035 * Math.sin(this.ph[1])) + (this.yawn ?? 0) * .7, 0, .8);
    if (B.earL) for (const [e, s] of [[B.earL, 1], [B.earR, -1]]) { const tw = sm(.985, 1, Math.sin(t * .9 + s * 2)); e.rotation.set(-.5 * W[2] * move - .25 * W[1] * move - .5 * P.sleep + Math.sin(t * 30) * tw * .12, 0, s * -(.18 * run + .3 * P.sleep)); }

    // --- tail: a chain of springs, driven from its root ---
    this.wag = damp(this.wag, this.wagWant * (1 - P.sleep), 3, dt); const drive = Math.sin(this.ph[2]) * this.wag * .42;
    for (const k of this.tail) { const l = k.i, ay = drive * (l === 1 ? 1 : .5) * (this.o.tailWag ?? 1) - this.turn * .06 * l + (small ? Math.sin(t * 1.3 - l * .8) * .08 : 0), ax = (this.o.tailLift ?? 0) + (-W[2] * move * (this.o.tailStream ?? .22)) * (l === 1 ? 1.4 : .5) + Math.sin(t * 1.1 - l) * .02 + bob / L * (l > 1 ? 1.6 : .6);
      const st = 150 / (1 + l * .4), dm = 13; k.vy += ((ay - k.y) * st - k.vy * dm) * dt; k.y += k.vy * dt; k.vx += ((ax - k.x) * st - k.vx * dm) * dt; k.x += k.vx * dt; k.b.rotation.set(k.x + P.lie * (this.o.tailLie ?? 0), k.y, 0); }

    // --- legs ---
    this.steps.length = 0; const rate = 1 - Math.exp(-5 * dt); let busy = this.legs.filter(l => l.idle).length;
    root.updateMatrixWorld(true); this.root.updateMatrixWorld(true);
    for (const l of this.legs) {
      const f = !l.back, b = BEATS[l.n], sd = l.home.x > 0 ? 1 : -1, tb = b[run > .5 ? 2 : trot > .5 ? 1 : 0]; let d = tb - l.beat; d -= Math.round(d); l.beat += d * rate;
      l.off.set(sd * L * ((l.back ? .34 : .06) * P.sit + (l.back ? .28 : .1) * Math.max(P.lie, P.sleep)) - sd * Math.abs(l.home.x) * .35 * run, 0, L * (f ? .62 * Math.max(P.lie, P.sleep) + .5 * P.bow - .02 * P.sit : .62 * P.sit + .5 * Math.max(P.lie, P.sleep)));
      if (aw > 0) { l.idle = 0; l.down = true; this.home(l, l.p); const k = this.airK, [lift, z] = (l.back ? k.back : k.front).map(v => v * L * aw); if (this.air) l.p.addScaledVector(l.d0, 1 - aw); l.p.y += lift; l.p.x += Math.sin(this.heading) * z; l.p.z += Math.cos(this.heading) * z; l.phi = damp(l.phi, l.back ? k.toe * aw : lift / L * 1.1, 18, dt); l.tilt = damp(l.tilt, l.back ? .5 * k.toe * aw : lift / L * .6, 18, dt); this.solve(l); continue; } // off the ground
      if (u > .02) {
        l.idle = 0; const p = ((this.cycle - l.beat) % 1 + 1) % 1;
        if (p < duty) { if (!l.down) { l.down = true; this.steps.push(l); } const k = p / duty; l.p.y = (l.home.y + this.y); l.phi = damp(l.phi, lerp(-.12, l.back ? .42 : .5, k * k) * (.6 + .4 * move), 22, dt); l.tilt = damp(l.tilt, .5 * sm(.8, 1, k), 24, dt); l.up = 0; }
        else { if (l.down) { l.down = false; l.from.copy(l.p); } const s = (p - duty) / (1 - duty), e = s < .5 ? 2 * s * s : 1 - 2 * (1 - s) * (1 - s), left = (1 - s) * (1 - duty) * T0, half = Math.min(stanceT * .5, .5 * L / Math.max(this.speed, .01));
          this.home(l, tmp, left + half); l.p.x = lerp(l.from.x, tmp.x, e); l.p.z = lerp(l.from.z, tmp.z, e); const H = L * (W[0] * .13 + W[1] * .2 + W[2] * .27) * (f ? 1 : .8); l.up = Math.sin(Math.PI * Math.pow(s, .8)); l.p.y = (l.home.y + this.y) + H * l.up;
          const fold = Math.sin(Math.PI * clamp(s * 1.15)); l.phi = damp(l.phi, (l.back ? .45 : 1.15) * fold * (.65 + .35 * trot) - .1 * s, 26, dt); l.tilt = damp(l.tilt, (l.back ? .7 : 1) * Math.sin(Math.PI * clamp(s * 1.3)) - .12 * sm(.7, 1, s), 24, dt); }
      } else { // standing still: small corrective steps, one pair at a time
        this.home(l, tmp); const far = Math.hypot(tmp.x - l.p.x, tmp.z - l.p.z); if (!l.idle && (far > L * .2 || (far > L * .07 && still > .02) || !l.down) && busy < 2) { l.idle = .001; l.from.copy(l.p); l.y0 = l.p.y; busy++; }
        if (l.idle) { l.idle = Math.min(1, l.idle + dt / ((.2 + .16 * Math.max(still, P.bow)) * Math.sqrt(L / .215))); const e = sm(0, 1, l.idle); l.p.x = lerp(l.from.x, tmp.x, e); l.p.z = lerp(l.from.z, tmp.z, e); l.p.y = Math.max((l.home.y + this.y), lerp(l.y0, (l.home.y + this.y), e)) + L * .1 * Math.sin(Math.PI * l.idle); if (l.idle >= 1) { l.idle = 0; l.down = true; l.p.y = (l.home.y + this.y); this.steps.push(l); } } else l.p.y = (l.home.y + this.y);
        const flat = l.back ? 0 : Math.max(P.lie, P.sleep); l.phi = damp(l.phi, l.idle ? .4 * Math.sin(Math.PI * l.idle) : flat * -1.05 + (l.back ? -1.1 * Math.max(P.lie, P.sleep) - .85 * P.sit : -.35 * P.bow), 12, dt); l.tilt = damp(l.tilt, 0, 12, dt); }
      const k = f && l.n === 'FR' ? this.paw ?? 0 : 0; if (k > .001) { tmp.copy(l.p); const phi = l.phi, k0 = k; l.p.y += L * .62 * k; l.p.x += Math.sin(this.heading) * L * .5 * k; l.p.z += Math.cos(this.heading) * L * .5 * k; l.phi = lerp(phi, -.5, k0); this.solve(l); l.p.copy(tmp); l.phi = phi; } else this.solve(l);
    }
    // fur trails behind the movement and settles again
    const w = this.pet.u.uWind.value, c0 = Math.cos(-this.heading), s0 = Math.sin(-this.heading); this.fur ??= V(); const wx = -this.turn * .16, wz = -clamp(u, 0, 1.4) * .55; this.fvx = (this.fvx ?? 0) + ((wx - this.fur.x) * 120 - (this.fvx ?? 0) * 11) * dt; this.fur.x += this.fvx * dt; this.fur.z = damp(this.fur.z, wz, 5, dt); this.fur.y = damp(this.fur.y, -.12 - bob / L * 2.2, 9, dt); w.copy(this.fur); if (this.shake > 0) w.x += Math.sin(t * 38) * .6;
  }
  // One moment of a jump, u from 0 (hind legs push off) to 1 (front paws touch down)
  fly(u) {
    const at = K => table(K, u);
    this.air = { pitch: at([[0, -.42], [.3, -.3], [.65, .06], [1, .3]]), flex: at([[0, -.22], [.45, .2], [1, -.05]]), toe: at([[0, 1.1], [.4, .7], [1, .1]]),
      front: [at([[0, .5], [.35, .72], [.75, .4], [1, 0]]), at([[0, .28], [.35, .12], [.8, .4], [1, .3]])], back: [at([[0, 0], [.25, .2], [.6, .62], [1, .3]]), at([[0, -.7], [.25, -.72], [.6, -.15], [1, .18]])] };
  }
  solve(l) {
    const [b0, b1, b2, b3] = l.bones, par = b0.parent, yaw = (this._y ??= Q()).setFromAxisAngle(Y, this.heading), fq = (this._f ??= Q()).setFromAxisAngle(X, l.phi).premultiply(yaw), ank = (this._a ??= V()).copy(l.foot).applyQuaternion(fq).add(l.p);
    const pq = (this._p ??= Q()), hip = (this._h ??= V()), sc = (this._s ??= V()); par.updateWorldMatrix(true, false); par.matrixWorld.decompose(hip, pq, sc); hip.copy(b0.position).applyMatrix4(par.matrixWorld); const inv = (this._i ??= Q()).copy(pq).invert();
    const d = (this._d ??= V()).copy(ank).sub(hip).applyQuaternion(inv), D = clamp(d.length(), Math.abs(l.l1 - l.l2) * 1.05 + 1e-4, (l.l1 + l.l2) * .998), R = l.r.length(), ang = x => Math.acos(clamp((l.l1 * l.l1 + x * x - l.l2 * l.l2) / (2 * l.l1 * x), -1, 1)); d.normalize();
    const q0 = b0.quaternion.setFromUnitVectors((this._r ??= V()).copy(l.r).normalize(), d).multiply(tq.setFromAxisAngle(l.ax, ang(D) - ang(R)));
    const knee = (this._k ??= V()).copy(l.a).applyQuaternion(q0), sh = (this._sh ??= V()).copy(d).multiplyScalar(D).sub(knee).normalize(), bn = (this._bn ??= V()).copy(l.b).normalize().applyQuaternion(q0), q1 = (this._q1 ??= Q()).setFromUnitVectors(bn, sh).multiply(q0);
    b1.quaternion.copy(q0).invert().multiply(q1); const w1 = (this._w ??= Q()).copy(pq).multiply(q1); b2.quaternion.copy(w1).invert().multiply(fq); b3.quaternion.setFromAxisAngle(X, l.tilt).premultiply(yaw).premultiply(tq.copy(fq).invert());
  }
}
