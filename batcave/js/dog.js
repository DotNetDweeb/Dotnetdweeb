// Chopper, my dog. He runs out of the cave ahead of you, crosses the room, hops up on his couch and stays there.
import * as T from '../vendor/three.module.min.js';
import { loadCreature } from './creature.js';
import { Walker, damp, turnTo } from './walker.js';
import { route } from './walk.js';
import { CHAIR, CAVE } from './room.js';
import { hit } from './sound.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => x * x * (3 - 2 * x), OUT = Math.PI, SEAT = [CHAIR[0], CHAIR[1] - .04]; // OUT: the way the chair faces

export async function buildDog(scene, shadow, few, calm) {
  const C = await loadCreature('models/chopper.bin', { shells: few ? 7 : 10, freq: 25, locks: few ? 1900 : 4200 }), W = new Walker(C, { tailLift: 0 }), S = C.u.uSH.value; S[0].set(1.06, .92, .8); S[1].set(.05, .02, -.02); S[2].set(.36, .31, .25); S[3].set(-.06, -.04, .02);
  const shade = new T.Mesh(new T.PlaneGeometry(.62, .62).rotateX(-Math.PI / 2), shadow); shade.renderOrder = 1; scene.add(C.root, shade);
  const dog = { W, state: 'in', t: 0, path: [], joy: 0, alone: 0, trick: 0, get at() { return W.pos; },
    pet() { if (this.state !== 'home') return; hit(this.trick++ % 3 === 1 ? 'step' : 'woof', 4); this.joy = 2.6; this.alone = 0; if (this.trick % 3 === 0) this.hop(SEAT[0], CHAIR[2], SEAT[1], .15, .4, OUT, () => this.sit()); },
    hop(x, y, z, up, time, face, then) { this.jump = { b: [x, y, z], h0: W.heading, face, up, time, t: 0, then }; W.want = {}; this.state = 'jump'; },
    sit() { this.state = 'home'; W.want = { sit: 1 }; W.wagWant = .8; },
    step(dt, me, eye) {
      if (this.held && this.state === 'in') return;
      this.t += dt; this.joy = Math.max(0, this.joy - dt); const far = Math.hypot(me.x - W.pos.x, me.z - W.pos.z); let speed = 0, face = W.heading; C.setShells(far < 2.6 ? 10 : far < 5 ? (few ? 5 : 8) : few ? 3 : 5);
      if (this.state === 'in' && this.t > .25) { W.place(CAVE[0] + .3, -8.75, 0); W.y = 0; C.root.visible = true; hit('woof', 3); this.state = 'run'; W.pant = .8; W.wagWant = 1; const out = [CAVE[0] - .1, CAVE[1] + 1.1], p = route(...out, CHAIR[0], CHAIR[1] - 1.05); this.path = [[CAVE[0], CAVE[1] - .3], out, ...p.path]; }
      else if (this.state === 'run') { const p = this.path[0]; if (!p) { this.hop(SEAT[0], CHAIR[2], SEAT[1], .2, .5, W.heading, () => { this.state = 'settle'; this.t = 0; }); }
        else { const dx = p[0] - W.pos.x, dz = p[1] - W.pos.z, d = Math.hypot(dx, dz); face = Math.atan2(dx, dz); speed = this.path.length > 1 || d > 1.4 ? 3 : .7 + d * 1.6; if (d < (this.path.length > 1 ? .3 : .12)) this.path.shift(); } }
      else if (this.state === 'home') { this.alone = far < 4 ? 0 : this.alone + dt; const nap = this.alone > 25; W.want = nap ? { lie: 1, sleep: 1 } : { sit: 1 }; W.wagWant = nap ? 0 : this.joy ? 1.4 : far < 2.6 ? .8 : .25; W.pant = damp(W.pant, nap ? 0 : this.joy || far < 2 ? .8 : .25, 3, dt); W.tilt = damp(W.tilt ?? 0, this.joy > 1 ? .28 : 0, 5, dt); W.look = nap || far > 6.5 ? null : eye; face = OUT; }
      else if (this.state === 'settle') { face = OUT; if (Math.abs(turnTo(W.heading, OUT)) < .06 && this.t > .45) this.sit(); } // he turns round on the seat first, on his feet, then sits
      // a jump has three parts: gather and crouch, fly, then land front paws first and give with the legs
      const j = this.jump; W.crouch = damp(W.crouch ?? 0, 0, 9, dt);
      if (this.state === 'jump' && j) {
        j.t += dt; const GET = .26, u = clamp((j.t - GET) / j.time); face = j.h0; speed = 0;
        if (j.t < GET) W.crouch = smooth(clamp(j.t / GET / .85));
        else { j.a ??= [W.pos.x, W.y, W.pos.z]; W.crouch = 0; const y0 = j.a[1], y1 = j.b[1]; W.pos.set(j.a[0] + (j.b[0] - j.a[0]) * u, 0, j.a[2] + (j.b[2] - j.a[2]) * u); W.y = y0 + (y1 - y0) * u + 4 * u * (1 - u) * (j.up + Math.max(0, y1 - y0) * .55); W.heading = j.h0 + turnTo(j.h0, j.face) * smooth(u); W.speed = 0; W.turn = 0; W.fly(u); face = W.heading;
          if (u >= 1) { this.jump = null; W.air = null; W.y = y1; W.crouch = 1; hit('thud', 1); j.then(); } }
      }
      const before = W.steps.length; W.update(dt, speed, face); if (this.state === 'run' && W.steps.length && before === 0 && far < 5) hit('step', 1); const on = this.state === 'home' ? CHAIR[2] : .012, up = Math.max(0, W.y - on); shade.position.set(W.pos.x, W.y < -.1 ? -1 : on + .004, W.pos.z); shade.scale.setScalar(1 + up * .8);
    } };
  if (calm) { W.place(...SEAT, OUT); W.y = CHAIR[2]; dog.sit(); W.update(.05, 0, OUT); for (let i = 0; i < 60; i++) W.update(1 / 30, 0, OUT); } else { C.root.visible = false; W.place(CAVE[0], -8.9, 0); }
  return dog;
}
