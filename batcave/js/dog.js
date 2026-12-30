// Chopper, my dog. He runs out of the cave ahead of you, crosses the room, hops up on his couch and stays there.
import * as T from '../vendor/three.module.min.js';
import { loadCreature } from './creature.js';
import { Walker, damp, turnTo } from './walker.js';
import { route } from './walk.js';
import { CHAIR, CAVE } from './room.js';
import { hit } from './sound.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => x * x * (3 - 2 * x), OUT = Math.PI, SEAT = [CHAIR[0], CHAIR[1] - .04]; // OUT: the way the chair faces

export async function buildDog(scene, shadow, few, calm) {
  const C = await loadCreature('models/chopper.bin', { shells: few ? 5 : 7, freq: 25, locks: few ? 4500 : 9000 }), W = new Walker(C, { tailLift: 0 }), S = C.u.uSH.value; S[0].set(.9, .79, .69); S[1].set(.05, .02, -.02); S[2].set(.36, .31, .25); S[3].set(-.06, -.04, .02);
  const shade = new T.Mesh(new T.PlaneGeometry(.62, .62).rotateX(-Math.PI / 2), shadow); shade.renderOrder = 1; scene.add(C.root, shade);
  const dog = { W, state: 'in', t: 0, path: [], joy: 0, alone: 0, trick: 0, get at() { return W.pos; }, seen(v) { if (this.state !== 'in') C.root.visible = v; },
    pet() { if (this.state !== 'home') return; hit(this.trick++ % 3 === 1 ? 'step' : 'woof', 4); this.joy = 2.6; this.alone = 0; this.next = 6; if (this.act?.n === 'lie') { this.act.t = Math.min(this.act.t, this.act.for - 3); return; } /* he stays down if he was lying */ this.act = this.trick % 3 === 2 ? { n: 'paw', t: 0, for: 2.4 } : this.trick % 3 === 0 ? { n: 'lean', t: 0, for: 2.4 } : null; }, // eyes half shut, then a paw, then he leans his head into your hand
    hop(x, y, z, up, time, face, then) { this.jump = { b: [x, y, z], h0: W.heading, face, up, time, t: 0, then }; W.want = {}; this.state = 'jump'; },
    sit() { this.state = 'home'; W.want = { sit: 1 }; W.wagWant = .8; },
    step(dt, me, eye) {
      if (this.held && this.state === 'in') return;
      this.t += dt; this.joy = Math.max(0, this.joy - dt); const far = Math.hypot(me.x - W.pos.x, me.z - W.pos.z); let speed = 0, face = W.heading; const many = far < (this.many ? 6.4 : 5.8); if (many !== this.many) { this.many = many; C.setShells(many ? 7 : 4); }
      if (this.state === 'in' && this.t > .25) { W.place(CAVE[0] + .3, -8.75, 0); W.y = 0; C.root.visible = true; hit('woof', 3); this.state = 'run'; W.pant = .8; W.wagWant = 1; const out = [CAVE[0] - .1, CAVE[1] + 1.1], p = route(...out, CHAIR[0], CHAIR[1] - 1.05); this.path = [[CAVE[0], CAVE[1] - .3], out, ...p.path]; }
      else if (this.state === 'run') { const p = this.path[0]; if (!p) { this.hop(SEAT[0], CHAIR[2], SEAT[1], .2, .5, W.heading, () => { this.state = 'settle'; this.t = 0; }); }
        else { const dx = p[0] - W.pos.x, dz = p[1] - W.pos.z, d = Math.hypot(dx, dz); face = Math.atan2(dx, dz); speed = this.path.length > 1 || d > 1.4 ? 3 : .7 + d * 1.6; if (d < (this.path.length > 1 ? .3 : .12)) this.path.shift(); } }
      else if (this.state === 'home') { this.alone = far < 4.5 ? 0 : this.alone + dt; const nap = this.alone > 25, near = 1 - smooth(clamp((far - 1.8) / 2.6)); let A = this.act; // now and then he does something of his own, one thing at a time
        if (nap || calm) A = this.act = null; else if (A) { A.t += dt; if (A.t > A.for) { A = this.act = null; this.next = 5 + Math.random() * 7; } } else if ((this.next = (this.next ?? 6) - dt) < 0) { const L = [['yawn', 2.4], ['tilt', 2.2], ['lie', 13], ['stretch', 2.6], ['shake', 1.3], ['sniff', 1.8], ['lie', 9]].filter(q => q[0] !== this.was), q = L[Math.random() * L.length | 0]; this.was = q[0]; A = this.act = { n: q[0], t: 0, for: q[1] }; if (q[0] === 'shake') W.shake = 1.1; }
        const is = n => A?.n === n, wave = A ? Math.sin(Math.PI * clamp(A.t / A.for)) : 0; W.want = nap ? { lie: 1, sleep: 1 } : is('lie') ? { lie: 1 } : is('stretch') ? { bow: 1 } : { sit: 1 }; W.wagWant = nap ? 0 : this.joy ? 1.3 : is('lie') ? .12 : .18 + near * .5; W.pant = damp(W.pant, nap || is('yawn') || is('sniff') ? 0 : this.joy ? .9 : near * .45, 2, dt);
        W.yawn = is('yawn') ? smooth(wave) : damp(W.yawn ?? 0, 0, 6, dt); W.pawTo = damp(W.pawTo ?? 0, is('paw') && A.t < 1.7 ? 1 : 0, 9, dt); W.paw = damp(W.paw ?? 0, W.pawTo, 9, dt); W.sniffWant = is('sniff') ? .7 : 0; W.squint = damp(W.squint ?? 0, this.joy ? 1 : 0, 4, dt); W.tilt = damp(W.tilt ?? 0, is('lean') && A.t < 1.8 ? -.34 : is('tilt') || (this.joy > 1.2 && !is('paw')) ? .22 : 0, 3.2, dt); W.look = nap || far > 6.5 || is('yawn') || is('sniff') || is('stretch') ? null : eye; face = OUT; }
      else if (this.state === 'settle') { face = OUT; if (Math.abs(turnTo(W.heading, OUT)) < .06 && this.t > .45) this.sit(); } // he turns round on the seat first, on his feet, then sits
      // a jump has three parts: gather and crouch, fly, then land front paws first and give with the legs
      const j = this.jump, gather = this.state === 'jump' && j && j.t < .2; this.land = Math.max(0, (this.land ?? 0) - dt); W.crouch = damp(W.crouch ?? 0, gather || this.land > 0 ? 1 : 0, gather || this.land > 0 ? 13 : 8, dt); // never set at once, so his body can't snap
      if (this.state === 'jump' && j) {
        j.t += dt; const GET = .26, u = clamp((j.t - GET) / j.time); face = j.h0; speed = 0;
        if (j.t >= GET) { j.a ??= [W.pos.x, W.y, W.pos.z]; const y0 = j.a[1], y1 = j.b[1]; W.pos.set(j.a[0] + (j.b[0] - j.a[0]) * u, 0, j.a[2] + (j.b[2] - j.a[2]) * u); W.y = y0 + (y1 - y0) * u + 4 * u * (1 - u) * (j.up + Math.max(0, y1 - y0) * .55); W.heading = j.h0 + turnTo(j.h0, j.face) * smooth(u); W.speed = 0; W.turn = 0; W.fly(u); face = W.heading;
          if (u >= 1) { this.jump = null; W.air = null; W.y = y1; this.land = .1; hit('thud', 1); j.then(); } }
      }
      const before = W.steps.length; W.update(dt, speed, face); if (this.state === 'run' && W.steps.length && before === 0 && far < 5) hit('step', 1); const on = this.state === 'home' ? CHAIR[2] : .012, up = Math.max(0, W.y - on); shade.position.set(W.pos.x, W.y < -.1 ? -1 : on + .004, W.pos.z); shade.scale.setScalar(1 + up * .8);
    } };
  if (calm) { W.place(...SEAT, OUT); W.y = CHAIR[2]; dog.sit(); W.update(.05, 0, OUT); for (let i = 0; i < 60; i++) W.update(1 / 30, 0, OUT); } else { C.root.visible = false; W.place(CAVE[0], -8.9, 0); }
  return dog;
}
