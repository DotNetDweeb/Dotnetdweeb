// Everything that moves when it is touched: the opening scene, things to grab and throw,
// Chopper's ball, the drawers, and the small effects each item plays.
// app.js hands over its camera, layers and state as `D`. Nothing here runs until something is touched.
function Play(D) {
  const { state, cam, world, body, loose, layer, redrawId, replay, say, place, overview, toWorld, calm, stops } = D;
  const fx = Radio.fx, W = WORLD, R = Math.random, S = Math.sin, PI = Math.PI;
  const el = id => loose[id], box4 = id => { const d = LOOSE[id]; return [d.x, d.y, d.w, d.h]; };

  /* ---------- short effects, each on a canvas of its own that goes away afterwards ---------- */
  const shows = new Map();
  function show(id, r, n, draw, under) { // r is where in the room, n how many ticks, and draw works in room coordinates
    if (calm) return; end(id); const c = layer(...r), k = kit(c.getContext('2d')); if (under) world.insertBefore(c, under === 'pictures' ? D.frames() : D.dog()); c.width = r[2] * D.K; c.height = r[3] * D.K; k.ctx.imageSmoothingEnabled = false;
    const s = { c, k, r, n, t: 0, draw }; shows.set(id, s); frame(s);
  }
  function frame(s) { const g = s.k.ctx, K = D.K; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s.c.width, s.c.height); g.setTransform(K, 0, 0, K, -s.r[0] * K, -s.r[1] * K); s.draw(s.k, s.t); }
  function end(id) { shows.get(id)?.c.remove(); shows.delete(id); }
  function step() { for (const [id, s] of shows) if (++s.t >= s.n) end(id); else frame(s); drawers.forEach(slide); }
  const bits = (n, make) => Array.from({ length: n }, (_, i) => make(i)); // particles: x, y, speed, colour
  const fly = (k, t, L, g = .25) => { for (const p of L) { const u = t - (p.wait || 0); if (u >= 0 && u < p.life) k.px(p.x + p.u * u, p.y + p.v * u + g * u * u / 2, p.w || 2, p.h || 2, p.c); } };
  const crop = (k, x, y, w, h, X = x, Y = y) => k.ctx.drawImage(D.room(), x - W.x, y - W.y, w, h, X, Y, w, h);
  const wave = (id, [x, y, w, h], n = 7, lift = 5) => show(id, [x, y - lift - 1, w, h + lift + 1], Math.ceil(w / n) + 12, (k, t) => { for (let i = 0; i * n < w; i++) { const u = t - i * .8, up = u > 0 && u < 9 ? Math.round(S(u / 9 * PI) * lift) : 0; if (up) crop(k, x + i * n, y, Math.min(n, w - i * n), h, x + i * n, y - up); } }, 'pictures');
  const burst = (k, x, y, a, b, c, out) => { const p = f => bits(20, i => { const q = i / 20 * PI * 2, d = (i % 2 ? .62 : 1) * f; return [x + Math.cos(q) * a * d, y + S(q) * b * d]; }); k.poly(p(1.12), out); k.poly(p(1), c); };
  const glow = (id, r, c, n = 22) => { // the thing itself lights up, not the wall behind it
    if (calm) return; const m = document.createElement('canvas'), g = m.getContext('2d'); m.width = r[2]; m.height = r[3]; g.drawImage(D.things(), r[0] - W.x, r[1] - W.y, r[2], r[3], 0, 0, r[2], r[3]); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, r[2], r[3]);
    show(id, r, n, (k, t) => { k.ctx.globalAlpha = Math.max(0, S(t / n * PI)) * .5 * (t % 4 < 2 ? 1 : .8); k.ctx.drawImage(m, r[0], r[1]); k.ctx.globalAlpha = 1; });
  };

  function glint(r, times = 1) { const x = r[0] + r[2] * (times > 1 ? .5 : .3 + R() * .4) | 0, y = r[1] + r[3] * (times > 1 ? .5 : .3 + R() * .3) | 0, z = times > 1 ? 14 : 6; show('glint', [x - z, y - z, z * 2 + 1, z * 2 + 1], 9 * times, (k, t) => { const u = t % 9, s = Math.round(S(u / 8 * PI) * z); if (!s) return; k.px(x - s, y, s * 2 + 1, 1, '#fff'); k.px(x, y - s, 1, s * 2 + 1, '#fff'); k.px(x - 1, y - 1, 3, 3, '#fff6c8'); if (s > 4) { k.px(x - 2, y - 2, 1, 1, '#ffe27a'); k.px(x + 2, y - 2, 1, 1, '#ffe27a'); k.px(x - 2, y + 2, 1, 1, '#ffe27a'); k.px(x + 2, y + 2, 1, 1, '#ffe27a'); } }); }

  /* ---------- the drawers ---------- */
  const inside = [
    k => { for (let i = 0; i < 46; i++) k.tiny(i * 7 % 3 ? '1' : '0', -86 + i * 37 % 172, 2 + i * 5 % 15, i % 4 ? '#5fae62' : '#a5dd8d'); for (const [x, c] of [[-60, '#e9dfc0'], [-6, '#cfd8e2'], [44, '#e9dfc0']]) { k.box(x, 3, 30, 17, c, '#fff', '#a89f83'); k.tiny('.DLL', x + 7, 8, '#4a4458'); } },
    k => { for (let i = 0; i < 7; i++) { const x = -84 + i * 24, c = ['#e0a63a', '#4b8f98', '#c8443a'][i % 3]; k.box(x, 6 - i % 2 * 3, 26, 18, c, 'rgba(255,255,255,.35)'); k.box(x + 2, 2 - i % 2 * 3, 11, 5, c); k.tiny('OBJ', x + 7, 11 - i % 2 * 3, '#2b2320'); } },
    k => { // momo, noodles and the good biscuits
      k.ell(-52, 14, 27, 8, P.k); k.ell(-52, 13, 26, 7, '#b98a4e'); k.ell(-52, 11, 23, 5, '#8a5f33'); for (const [x, y] of [[-66, 9], [-52, 6], [-38, 9], [-58, 13], [-45, 13]]) { k.ell(x, y, 6, 5, P.k); k.ell(x, y, 5, 4, '#f4ecd8'); k.px(x - 2, y - 3, 1, 3, '#cdbf9d'); k.px(x, y - 4, 1, 3, '#cdbf9d'); k.px(x + 2, y - 3, 1, 3, '#cdbf9d'); }
      k.box(-14, 1, 36, 21, '#d8412f', '#f2795f', '#9c2a20'); k.box(-9, 6, 26, 9, '#f6c62f', null, null, '#9c2a20'); k.tiny('NOODLE', -7, 8, '#7c1d18'); for (let i = 0; i < 4; i++) { const x = 38 + i * 11; k.ell(x, 12 - i % 2 * 3, 7, 7, P.k); k.ell(x, 12 - i % 2 * 3, 6, 6, '#c98b4b'); for (const [a, b] of [[-3, -1], [1, -3], [2, 2], [-1, 3]]) k.px(x + a, 12 - i % 2 * 3 + b, 2, 1, '#5b3420'); } },
    k => { for (const [n, c] of [[0, '#3b4252'], [1, '#c8443a'], [2, '#e6e1d0'], [3, '#4b6fb0']]) for (let i = 0; i < 300; i++) { const a = i / 300 * PI * 9 + n; k.px(-4 + n * 5 + Math.cos(a) * (70 - i * .14) + S(a * .37 + n) * 12, 11 + S(a * 1.3 + n) * 9, 2, 2, c); } k.box(-22, 5, 13, 9, '#22252e', '#5a616d'); k.px(-25, 7, 3, 2, P.metalL); k.px(-25, 10, 3, 2, P.metalL); k.box(32, 8, 16, 7, '#e6e1d0', '#fff'); k.px(48, 10, 4, 3, P.metalL); },
  ];
  const drawers = [[12, 300], [12, 338], [448, 300], [448, 338]].map(([x, y], i) => ({ x, y, i, o: 0, want: 0 })), GAP = 20;
  function fill(d) { // paint what is in it once, under the same light as the room
    const [s, g] = D.sheet(180, 26), k = kit(g); k.px(0, 0, 180, 26, '#1c1210'); k.px(0, 0, 180, 5, '#0e0909'); g.translate(90, 2); inside[d.i](k); const im = g.getImageData(0, 0, 180, 26); lightRoom(im, state.lamp, d.x, d.y, D.rig()); g.putImageData(im, 0, 0); d.full = s; d.lit = D.room();
  }
  function slide(d) {
    if (d.o === d.want && (d.o === 0 || d.lit === D.room())) return; d.o += Math.sign(d.want - d.o) * .25;
    if (!d.o) { d.c?.remove(); d.c = null; return; }
    if (!d.c) { d.c = layer(d.x, d.y, 180, 34 + GAP + 3); d.c.width = 180 * D.K; d.c.height = (37 + GAP) * D.K; world.insertBefore(d.c, D.dog()); }
    if (d.lit !== D.room()) fill(d); const k = kit(d.c.getContext('2d')), g = k.ctx, off = Math.round(GAP * d.o); g.setTransform(D.K, 0, 0, D.K, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 180, 60);
    k.px(0, 0, 180, off + 1, P.k); g.drawImage(d.full, 0, 0, 180, off, 0, 0, 180, off); k.px(0, 0, 3, off, '#5a3a24'); k.px(177, 0, 3, off, '#3d2518'); g.drawImage(D.room(), d.x - W.x, d.y - W.y, 180, 34, 0, off, 180, 34); k.px(2, off + 34, 176, 3, 'rgba(10,8,12,.45)');
  }
  const DRAWER = [['bin. Old builds, mostly. I keep meaning to empty it.'], ['obj. Nobody knows what is in here. Please do not touch it.'], ['Snacks. Chopper heard that.'], ['Every cable I have ever owned. One of them is the right one.']];
  function pull(i) {
    const d = drawers[i]; d.want = d.want ? 0 : 1; if (calm) d.o = d.want ? .75 : .25; slide(d); fx('drawer'); if (!d.want) return say('Closed again.'); say(DRAWER[i][0]);
    if (i === 2 && !calm && !toy.out && !CHOPPER.has) { CHOPPER.cry = 'SNACK?'; look2(); CHOPPER.visit(430, () => { CHOPPER.left = false; CHOPPER.play([['turn:0:', 2], ['front:0:', 2]], () => { fx('woof'); CHOPPER.settle(80); }); }); }
  }

  /* ---------- things that fly ---------- */
  // x and y are how far the thing is from its place, turn is its spin
  const make = (id, o) => ({ id, x: 0, y: 0, u: 0, v: 0, turn: 0, spin: 0, out: false, held: false, age: 0, hits: 0, g: 0, r: 10, cx: LOOSE[id].x + LOOSE[id].w / 2, cy: LOOSE[id].y + LOOSE[id].h / 2, ...o });
  const disc = make('disc', { r: 59 }), ball = make('ball', { r: 11, g: 900 }), toy = make('toy', { r: 5, g: 820, floor: 404 }), TOYS = { disc, ball, toy };
  let raf = 0, last = 0;
  const pose = o => { const c = el(o.id), on = o.out || o.held; c.style.transform = on || o === toy ? `translate(${o.x}px,${o.y}px) rotate(${o.turn}rad)` : ''; c.style.zIndex = on ? 3 : ''; c.style.willChange = on ? 'transform' : ''; if (o === disc) el('shade').style.opacity = on ? 0 : ''; };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tickle); } };
  const edges = () => { const [x0, y0] = toWorld(0, 0), [x1, y1] = toWorld(D.size()[0], D.size()[1]); return [Math.max(W.x, x0), Math.max(W.y, y0), Math.min(W.x + W.w, x1), Math.min(W.y + W.h, y1)]; };
  const homing = o => { const far = Math.hypot(o.x, o.y), T = Math.min(1.05, .42 + far / 620), cap = Math.min(1, far * 1.6 / (Math.hypot(o.u, o.v) * T || 1)), way = Math.sign(o.spin) || 1, full = PI * 2; o.home = { t: 0, T, x: o.x, y: o.y, u: o.u * cap * T, v: o.v * cap * T, a: o.turn, b: (way > 0 ? Math.ceil(o.turn / full + .35) : Math.floor(o.turn / full - .35)) * full }; };
  function knock(o) { for (const [id, d] of Object.entries(LOOSE)) if (!TOYS[id] && id !== 'shade' && id !== 'spidey' && !o.met.has(id) && Math.abs(d.x + d.w / 2 - o.cx - o.x) < o.r * .7 + d.w / 2 && Math.abs(d.y + d.h / 2 - o.cy - o.y) < o.r * .7 + d.h / 2) { o.met.add(id); replay(el(id), 'stuck'); fx('tick'); } }
  function back(o) { Object.assign(o, { x: 0, y: 0, turn: 0, u: 0, v: 0, out: false }); pose(o); }
  function tickle(t) {
    const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; let busy = false;
    for (const o of Object.values(TOYS)) {
      if (o.held) { busy = true; const k = 1 - Math.exp(-dt * 26); const px = o.x, py = o.y; o.x += (o.hx - o.x) * k; o.y += (o.hy - o.y) * k; if (dt) { o.u = o.u * .7 + (o.x - px) / dt * .3; o.v = o.v * .7 + (o.y - py) / dt * .3; } o.turn += o.u * dt / o.r * .25; pose(o); continue; }
      if (o === toy && CHOPPER.has) { busy = true; const [mx, my] = CHOPPER.lips(D.tick()); o.x = mx - o.cx; o.y = my - o.cy; pose(o); hand(); continue; }
      if (!o.out) continue; busy = true; o.age += dt; const [x0, y0, x1, y1] = edges();
      if (o.home) { // on its way back to where it lives
        const h = o.home, s = Math.min(1, (h.t += dt) / h.T), p = 1 + s * s * (2 * s - 3), q = s * (1 - s) * (1 - s), e = 1 - (1 - s) * (1 - s); // starts at the speed it had, arrives standing still
        o.x = h.x * p + h.u * q; o.y = h.y * p + h.v * q; o.turn = h.a + (h.b - h.a) * e; if (s >= 1) { o.home = false; back(o); if (o === disc) { fx('clang', .7); replay(el('disc'), 'clunk'); } else fx('thud', .3); continue; } pose(o); continue;
      }
      o.v += o.g * dt; o.x += o.u * dt; o.y += o.v * dt; o.turn += o.spin * dt; let X = o.cx + o.x, Y = o.cy + o.y, hit = 0; const r = o.r, inX = o === disc ? Math.min(0, o.cx - r - x0) : 0, inY = o === disc ? Math.min(0, o.cy - r - y0) : 0, outX = o === disc ? Math.max(0, o.cx + r - x1) : 0, low = o === toy ? o.floor : Math.min(404, y1), lo = low - r;
      if (X < x0 + r + inX) { X = x0 + r + inX; o.u = Math.abs(o.u) * .86; hit = 1; } if (X > x1 - r + outX) { X = x1 - r + outX; o.u = -Math.abs(o.u) * .86; hit = 1; }
      if (Y < y0 + r + inY && o !== toy) { Y = y0 + r + inY; o.v = Math.abs(o.v) * .86; hit = 1; }
      if (o === disc ? Y > y1 - r : Y > lo) { const speed = Math.abs(o.v); if (o === disc) { Y = y1 - r; o.v = -speed * .86; hit = 1; } else { Y = lo; o.v = speed > 46 ? -speed * .62 : 0; o.u *= speed > 46 ? .82 : Math.exp(-dt * 3.2); if (speed > 70) hit = Math.min(1, speed / 500); } }
      o.x = X - o.cx; o.y = Y - o.cy; if (o !== disc) o.spin = o.u / r; if (hit) { o.hits++; fx(o === disc ? 'clang' : 'thud', hit); if (o === disc) o.spin *= -.8; }
      if (o === disc) { knock(o); if (o.age > 1.7 || o.hits > 3) homing(o); }
      const resting = o.g && Y > lo - 1 && Math.abs(o.v) < 20 && Math.abs(o.u) < 14; if (o === ball && (resting ? (o.lie = (o.lie || 0) + dt) > 1.1 : o.age > 9)) { homing(o); o.lie = 0; fx('whoosh'); }
      if (o === toy) { chased.x = X; chased.live = !resting; if (resting) { o.out = false; o.u = o.v = 0; } hand(); } pose(o);
    }
    raf = busy ? requestAnimationFrame(tickle) : 0;
  }
  function toss(o, u, v) { const top = 1050, s = Math.min(1, top / (Math.hypot(u, v) || 1)); Object.assign(o, { u: u * s, v: v * s, out: true, held: false, home: false, age: 0, hits: 0, lie: 0, met: new Set() }); if (o === disc) o.spin = (u < 0 ? -1 : 1) * (6 + Math.hypot(o.u, o.v) / 60); fx('whoosh'); if (o === toy) send(); run(); }

  /* ---------- Chopper's ball ---------- */
  const chased = { x: 0, y: 404, live: false, held: false }; let fetched = 0;
  const RALLY = ['He brought it back. Slightly wet.', 'Again, apparently.', 'Ten years old and not even out of breath.', 'He will do this until one of you gives up. It will not be him.', 'Your arm is getting better. His is a mouth.'];
  const handle = document.createElement('button'); handle.type = 'button'; handle.dataset.id = 'toy'; handle.setAttribute('aria-label', "Throw Chopper's ball"); world.append(handle);
  function hand() { const x = toy.cx + toy.x, y = toy.cy + toy.y; Object.assign(handle.style, { left: x - 13 - W.x + 'px', top: y - 13 - W.y + 'px', width: '26px', height: '26px' }); }
  function look2() { if (state.at < 0 && toWorld(0, D.size()[1])[1] < 428) D.climb(1); } // bring the floor into view
  function send() { toy.floor = 400 + R() * 14; Object.assign(chased, { y: toy.floor - 4, live: true, held: false }); CHOPPER.cry = 'AGAIN!'; look2(); CHOPPER.chase(chased); D.hush(); }
  CHOPPER.on = what => { if (what === 'got') { fx('tick'); toy.out = false; run(); } else { const [mx] = CHOPPER.lips(D.tick()); toy.x = mx - toy.cx; toy.floor = CHOPPER.y + 5; toy.y = toy.floor - toy.r - toy.cy; pose(toy); hand(); chased.x = mx; fetched++; fx('woof'); if (state.at < 0) D.tell("Chopper's ball", RALLY[(fetched - 1) % RALLY.length], [CHOPPER.x - 50, CHOPPER.y - 80, 100, 80], () => D.open('dog')); } };
  CHOPPER.home = () => { const [x0, , x1] = edges(); return Math.round(Math.max(x0 + 60, Math.min(x1 - 60, 320))); };
  const lob = () => { if (calm) return pat(); const [x0, , x1] = edges(), from = toy.cx + toy.x, right = from - x0 < x1 - from; toss(toy, (right ? 1 : -1) * (150 + R() * 190), toy.cy + toy.y > 360 ? -430 : -190); };
  const pat = () => { const m = CHOPPER.react(D.tick(), calm); say(D.pets[m]); fx(m === 1 ? 'woof' : 'boop'); redrawId('dog'); if (calm) { clearTimeout(pat.t); pat.t = setTimeout(() => { CHOPPER.set('sleep', 1e9, D.tick()); redrawId('dog'); }, 2500); } };
  handle.onclick = e => { if (!D.dragged() && state.at < 0) { D.hush(); lob(); } };

  /* ---------- a hand on something ---------- */
  let grab = null, tries = 0;
  const LIFT = ['It did not move. Not worthy, but good form.', 'Still nothing. Try saying something noble first.', 'It wobbled. That was the shelf.'];
  function heave() { tries++; if (tries % 6 === 0) { replay(el('hammer'), 'worthy'); fx('zap'); state.bolt = D.tick() + 26; return say('It moved. You are worthy. Do not let it go to your head.'); } state.bolt = D.tick() + 9; redrawId('bolt'); fx('zap'); replay(el('hammer'), 'stuck'); say(LIFT[(tries - 1) % 3]); }
  let web = { a: 0, w: 0, pull: 0 }, webRaf = 0;
  function dangle(t) { // Spider-Man on his line: a pendulum
    const dt = Math.min(.034, (t - dangle.t) / 1000 || 0); dangle.t = t; const held = grab?.id === 'spidey'; if (!held) { web.w += (-web.a * 34 - web.w * 1.9) * dt; web.a += web.w * dt; web.pull *= Math.exp(-dt * 9); }
    el('spidey').style.transform = `rotate(${web.a}rad) translateY(${web.pull}px)`; if (held || Math.abs(web.a) > .015 || Math.abs(web.w) > .08) webRaf = requestAnimationFrame(dangle); else { webRaf = 0; el('spidey').style.transform = ''; el('spidey').classList.add('sway'); }
  }
  const HOLD = new Set(['disc', 'ball', 'toy', 'flash', 'hammer', 'spidey', 'dog']);
  function down(e) { // true when the finger has taken hold of something, so the room stays still
    const id = e.target.closest?.('#world button')?.dataset.id; if (calm || !HOLD.has(id) || (state.at >= 0 && !(id === 'dog' && stops[state.at].id === 'dog')) || (e.button || 0) > 0) return false;
    grab = { id, x: e.clientX, y: e.clientY, moved: false }; if (id === 'dog') { grab.t = setTimeout(stroke, 330); } return true;
  }
  function stroke() { if (grab?.id !== 'dog' || grab.on) return; grab.on = true; D.dragged(true); D.hush(); CHOPPER.pet(true); D.buzz(15); fx('boop'); if (toy.held) toy.held = false; }
  function move(e) {
    if (!grab) return false; const s = cam.s, dx = (e.clientX - grab.x) / s, dy = (e.clientY - grab.y) / s, id = grab.id;
    if (!grab.moved) { if (Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 7) return true; grab.moved = true; D.dragged(true); D.hush(); body.classList.add('holding'); const o = TOYS[id]; if (o) { Object.assign(o, { held: true, out: false, home: false, u: 0, v: 0, ox: o.x, oy: o.y, met: new Set() }); if (o === toy) { chased.held = true; CHOPPER.watch(); } run(); } if (id === 'spidey') { el('spidey').classList.remove('sway'); if (!webRaf) { dangle.t = performance.now(); webRaf = requestAnimationFrame(dangle); } } }
    const o = TOYS[id]; if (o) { o.hx = o.ox + dx; o.hy = o.oy + dy; }
    else if (id === 'flash') { grab.dx = Math.max(-60, Math.min(60, dx)); el('flash').style.transform = `translateX(${grab.dx}px)`; }
    else if (id === 'hammer') { const p = Math.tanh(-dy / 60) * 3; el('hammer').style.transform = `translate(${Math.tanh(dx / 60) * 1.5}px,${-p + (R() - .5) * .8}px)`; }
    else if (id === 'spidey') { const [x, y] = toWorld(e.clientX, e.clientY), a = Math.max(-1, Math.min(1, -Math.atan2(x - 452, Math.max(20, y - 95)))); web.w = web.w * .6 + (a - web.a) * 9; web.a = a; web.pull = Math.max(0, Math.min(26, Math.hypot(x - 452, y - 95) - 46)); }
    else if (id === 'dog') stroke();
    return true;
  }
  function up() {
    if (!grab) return false; const { id, moved, on, dx } = grab, o = TOYS[id]; clearTimeout(grab.t); grab = null; body.classList.remove('holding');
    if (id === 'dog') { if (on) { CHOPPER.pet(false); if (state.at < 0) D.tell('Chopper', 'He would like you to know that you stopped.', [CHOPPER.x - 50, CHOPPER.y - 80, 100, 80], () => D.open('dog')); else say('He would like you to know that you stopped.'); D.found('dog'); } return true; }
    if (!moved) return true;
    if (o) { o.held = false; if (Math.hypot(o.u, o.v) < 60 && o === disc) { o.out = true; homing(o); run(); } else toss(o, o.u, o.v); if (o !== toy) D.found(id); }
    else if (id === 'flash') { el('flash').style.transform = ''; dash(dx < 0 ? -1 : 1, dx); D.found('flash'); }
    else if (id === 'hammer') { el('hammer').style.transform = ''; D.touch('hammer'); }
    else if (id === 'spidey') { fx('whoosh'); D.found('spidey'); }
    return true;
  }
  function dash(d = 1, from = 0) { const c = el('flash'); c.style.setProperty('--d', d); c.style.setProperty('--from', from + 'px'); replay(c, 'run'); fx('zip'); show('bolt2', [W.x, 44, W.w, 46], 11, (k, t) => { const x = 261 + from + d * t * 62; for (let i = 0; i < 9; i++) for (const [j, c] of [[0, '#ffe27a'], [9, '#ff9a3c'], [19, '#fff6cf']]) k.px(x - d * (i * 13 + j), 60 + j + (i * 7 + t * 5) % 9, 10, 1, c); }); }
  const pull3 = n => { const L = { disc, ball, toy }[n]; if (L?.held) { L.held = false; toss(L, 0, 0); } if (n === 'dog') CHOPPER.pet(false); };
  function drop() { if (!grab) return; const { id } = grab; clearTimeout(grab.t); if (grab.moved || grab.on) pull3(id); if (id === 'flash' || id === 'hammer') el(id).style.transform = ''; grab = null; body.classList.remove('holding'); } // a second finger arrived, or the touch was taken away

  /* ---------- what each thing does ---------- */
  let bounty = 40400, steps = 0;
  function price() { if (bounty === 40400) return; const g = D.base.getContext('2d'), k = kit(g), [r, q, b] = D.room().getContext('2d').getImageData(162 - W.x, 131 - W.y, 1, 1).data, t = String(bounty).replace(/\B(?=(\d{3})+$)/g, ','), m = state.lamp ? 1 : .35; g.save(); g.setTransform(D.K, 0, 0, D.K, -W.x * D.K, -W.y * D.K); k.px(161, 132, 27, 7, `rgb(${r},${q},${b})`); k.tiny(t, 175 - t.length * 2 + 1, 133, `rgb(${120 * m | 0},${40 * m | 0},${30 * m | 0})`); g.restore(); }
  const confetti = (r, C, n = 60) => bits(n, i => ({ x: r[0] + R() * r[2], y: r[1] - 4 - R() * 10, u: (R() - .5) * 1.6, v: R() * 2, c: C[i % C.length], life: 40, wait: R() * 10 | 0, w: 2, h: i % 2 ? 1 : 3 }));
  const sparks = (x, y, n, C, sp = 2.4, life = 14) => bits(n, i => { const a = i / n * PI * 2 + R() * .4, s = sp * (.5 + R() * .7); return { x, y, u: Math.cos(a) * s, v: S(a) * s, c: C[i % C.length], life: life * (.6 + R() * .4) }; });
  const ROAD = [[530, 44], [540, 48], [550, 50], [562, 47], [574, 52], [586, 58], [603, 55]];
  const flashes = (k, t, F) => { for (const [x, y, w] of F) { const u = t - w; if (u >= 0 && u < 3) { const s = [7, 11, 5][u]; k.px(x - s, y, s * 2, 1, '#fff'); k.px(x, y - s, 1, s * 2, '#fff'); k.ell(x, y, s / 3, s / 3, '#fff'); } } }; // cameras going off
  const DO = {
    disc() { toss(disc, 620, 380); }, ball() { if (!ball.held) toss(ball, (R() < .5 ? -1 : 1) * (90 + R() * 90), -330); say('Mine!'); }, flash() { dash(R() < .8 ? 1 : -1); }, hammer: heave,
    dog: pat, drawers: () => pull(D.spot() ?? steps++ % 4),
    spidey() { web.a = web.w = web.pull = 0; const c = el('spidey'); c.style.transform = ''; c.classList.remove('sway'); replay(c, 'thwip'); fx('zip'); setTimeout(() => c.classList.add('sway'), 1500); },
    plaque() { fx('ting'); show('plaque', [136, 265, 104, 16], 16, (k, t) => { const x = 126 + t * 9; for (let y = 0; y < 13; y++) for (const [o, w, a] of [[0, 7, .75], [10, 3, .5]]) { const u = x + o - y, l = Math.max(137, u), r = Math.min(237, u + w); if (r > l) k.px(l, 266 + y, r - l, 1, `rgba(255,250,215,${a})`); } if (t > 9) { const s = 4 - Math.abs(t - 12); k.px(230 - s, 268, s * 2 + 1, 1, '#fff'); k.px(230, 268 - s, 1, s * 2 + 1, '#fff'); } }); },
    mug() { replay(el('mug'), 'sip'); fx('slurp'); const L = bits(26, i => ({ x: 111 + i % 5 * 3, y: 236, u: (R() - .5) * .7, v: -.8 - R(), c: `rgba(245,240,226,${.3 + R() * .45})`, life: 16 + R() * 14, wait: i % 9, w: 2 + i % 2, h: 2 })); show('mug', [92, 188, 52, 52], 34, (k, t) => fly(k, t, L, 0)); say('Coffee in, C# out. That one was mostly coffee.'); },
    clock() { fx('wind'); show('clock', [328, 40, 25, 25], 26, (k, t) => { const u = t / 26, a = u * u * (3 - 2 * u) * PI * 2; k.ell(340, 52, 9, 9, P.white); for (let i = 0; i < 12; i++) k.px(340 + S(i * PI / 6) * 8.4, 52 - Math.cos(i * PI / 6) * 8.4, 1, 1, i % 3 ? '#9b9786' : P.k); for (const [n, r, c] of [[1, 5, P.k], [6, 8, P.k], [11, 8, P.red]]) k.line(340, 52, 340 + S(a * n) * r, 52 - Math.cos(a * n) * r, c); }); say('Twelve hours gone, just like that. Still not finished.'); },
    phones() { replay(el('phones'), 'bop'); Radio.skip(1); const L = bits(6, i => [416 + i % 2 * 26, 214, i * 4, i % 2 ? 1 : -1]); show('phones', [388, 160, 84, 60], 44, (k, t) => { for (const [x, y, w, d] of L) { const u = t - w; if (u < 0 || u > 22) continue; const X = x + d * (u * .5) + S(u / 3) * 2, Y = y - u * 1.8, c = u > 17 ? '#8d8468' : '#ffe9a8'; k.px(X, Y, 3, 2, c); k.px(X + 2, Y - 6, 1, 6, c); k.px(X + 3, Y - 6, 2, 2, c); } }); say(`Now playing: ${Radio.name()}`); },
    champ() { fx('crowd'); const L = confetti([-52, -236, 196, 10], ['#d8322c', '#fff', '#e4b23f', '#8f9fc8'], 90), F = bits(7, () => [-46 + R() * 184, -226 + R() * 100, R() * 22 | 0]); show('champ', [-64, -250, 220, 150], 50, (k, t) => { flashes(k, t, F); fly(k, t, L, .12); }); say('GG, Strawhats. Well played.'); },
    kiss() { fx('crowd'); const L = confetti([531, -236, 196, 10], ['#8fd0ee', '#fff', '#8fd0ee', '#f6c62f'], 90), F = bits(7, () => [537 + R() * 184, -226 + R() * 100, R() * 22 | 0]); show('kiss', [519, -250, 220, 150], 50, (k, t) => { flashes(k, t, F); fly(k, t, L, .12); }); say('Campeones del mundo. Every single time.'); },
    aegis() { fx('horn'); glow('aegis', [346, -78, 62, 62], '#ffd35a', 26); const L = sparks(377, -46, 26, ['#ffd35a', '#fff3b8', '#e08a2a'], 3, 18); show('aegis2', [326, -100, 104, 90], 24, (k, t) => fly(k, t, L, -.06)); say('Aegis taken. You have five minutes. Go.'); },
    rug() { // two waves of creeps meet at the river
      fx('horn'); const hit = sparks(320, 416, 22, ['#fff3b8', '#ffb03a', '#fff'], 2.2, 12); show('rug', [150, 392, 350, 52], 66, (k, t) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const go = Math.min(t, 34), x = 320 - s * (150 - go * 4 + i * 13 + 6), y = 414 + (i % 2) * 7, up = (t + i) % 4 < 2 ? 1 : 0, c = s > 0 ? '#5fc46a' : '#e2574c', dk = s > 0 ? '#2d6f3a' : '#8e2328'; if (t > 40 + i * 5 && i < 4) continue; k.ell(x, y + 4, 4, 1, 'rgba(8,8,12,.5)'); k.box(x - 4, y - 5 - up, 8, 9, c, null, dk); k.px(x - 2 + (s > 0 ? 2 : 0), y - 3 - up, 2, 2, '#fff'); k.line(x + s * 4, y - up, x + s * 8, y - 4 - up - (t % 6 < 3 ? 3 : 0), '#dfe5e2'); } fly(k, t - 34, hit, .1); fly(k, t - 46, hit, .1); }, true); D.look2?.(); say('The creeps have met in mid. Nobody is winning, as usual.'); },
    console() { fx('chime'); glow('console', [136, 162, 46, 74], '#58a8ff', 34); say('It is on. That was the easy part of the evening.'); },
    pad() { replay(el('pad'), 'buzz'); fx('buzz'); show('pad', [452, 256, 30, 14], 22, (k, t) => { k.px(461, 261, 12, 1, t % 4 < 2 ? '#9fd4ff' : '#3d8fe0'); k.px(460, 260, 14, 1, 'rgba(120,190,255,.4)'); }); glow('console', [136, 162, 46, 74], '#58a8ff', 26); say('Rumble works. The PS5 noticed.'); },
    handheld() { fx('coin'); show('handheld', [612, 232, 44, 52], 40, (k, t) => { const c = t % 13, j = Math.round(S(c / 13 * PI) * 6); k.px(619, 268, 29, 14, '#6fb7d8'); k.px(619, 277, 29, 5, '#5c9a56'); k.px(632 - (t >> 3) % 2, 273 - j, 3, 5, P.red); k.px(633, 271 - j, 2, 2, '#e8c25a'); for (let i = 0; i < 3; i++) { const u = t - i * 13 - 5; if (u >= 0 && u < 11) { k.ell(633, 262 - u * 1.8, 3, 4, P.k); k.ell(633, 262 - u * 1.8, u % 4 < 2 ? 2 : 1, 3, '#f6c62f'); } } }); say('Three coins. Best thing I have done all day.'); },
    batman() { fx('whoosh'); replay(el('batman'), 'vanish'); state.rush = D.tick() + 60; const L = bits(40, i => ({ x: 164 + R() * 30, y: 84 - R() * 44, u: (R() - .5) * 1.2, v: -.3 - R() * .6, c: ['#3a4152', '#59627a', '#262b38'][i % 3], life: 10 + R() * 8, w: 5, h: 4 })); show('batman', [146, 16, 66, 74], 18, (k, t) => fly(k, t, L, 0)); say('He does that. He will be back when you are not looking.'); },
    cape() { replay(el('cape'), 'flap'); fx('whoosh'); say('No wind in here. It just does that.'); },
    comics() { replay(el('comics'), 'hop'); fx('pop'); const w = ['POW!', 'BAM!', 'ZAP!', 'BOOM!'][steps++ % 4]; show('comics', [262, 2, 76, 52], 17, (k, t) => { const s = t < 3 ? (t + 1) / 3.2 : 1 + S(t) * .03; burst(k, 300, 28, 31 * s, 20 * s, '#f6c62f', P.k); burst(k, 300, 28, 23 * s, 14 * s, '#fff6e2', '#e2574c'); if (t > 1) k.tiny(w, 301 - w.length * 2, 26, '#b82c29'); }); say('Issue one stays in the bag. Look with your eyes.'); },
    manhwa() { fx('level'); wave('manhwa', [16, 160, 86, 98], 9, 4); show('level', [6, 118, 110, 40], 46, (k, t) => { const o = Math.min(1, t / 4, (45 - t) / 4), h = Math.round(28 * o); if (h < 3) return; k.box(12, 138 - h / 2, 98, h, 'rgba(14,40,84,.92)', '#9fe0ff', '#2f7cc4', '#6cc4ff'); if (h > 24) { k.tiny('LEVEL UP!', 44, 130, '#dff5ff'); k.tiny('CHAPTERS LEFT: 1', 31, 139, '#8fcdf5'); } }); say('One more chapter. That is what the window always says.'); },
    hat() { replay(el('hat'), 'toss'); fx('zip'); say('Careful with that. It is a treasure.'); },
    ship() { replay(el('ship'), 'sail'); fx('sea'); show('ship', [452, -40, 92, 24], 46, (k, t) => { for (let j = 0; j < 3; j++) for (let x = 0; x < 88; x++) { const y = -22 + j * 2 + S(x / 7 + t / 3 + j * 2) * 2; k.px(454 + x, y, 1, 3, ['#7cc4dc', '#3f86ab', '#2b6286'][j]); if (!j && (x + t) % 9 < 3) k.px(454 + x, y, 1, 1, '#fff'); } }); say('Set sail. As far as the end of the shelf.'); },
    poster() { bounty = bounty > 9e5 ? 40400 : Math.min(999999, Math.round(bounty * (1.35 + R() * .5) / 100) * 100); if (bounty === 40400) D.repaint(); price(); fx('stamp'); const L = sparks(175, 136, 16, ['#f6c62f', '#fff3b8'], 1.8, 10); show('poster', [146, 108, 60, 52], 11, (k, t) => fly(k, t, L, .1)); say(bounty === 40400 ? 'Pardoned. Starting again.' : `The bounty just went up to ${bounty.toLocaleString('en-US')}.`); },
    band() { replay(el('band'), 'hop'); fx('whoosh'); show('band', [376, 10, 104, 84], 34, (k, t) => { for (let i = 0; i < 22; i++) { const a = t * .3 + i * .8, r = 8 + (i * 7 + t) % 34, y = 86 - (i * 11 + t * 2.4) % 74, x = 428 + Math.cos(a) * r; if (t > 28 && i % 2) continue; k.px(x, y, 3, 2, i % 3 ? '#6fae4e' : '#a3cf6b'); k.px(x + 1, y + 2, 2, 1, '#44793a'); } }); say('A gust of leaves. Very dramatic. He is only going to the shop.'); },
    jersey() { replay(el('jersey'), 'spike'); fx('boing'); setTimeout(() => { if (!ball.out && !ball.held) { toss(ball, 60, -260); fx('thud'); } }, 380); say('Look how high he gets. The ball is already gone.'); },
    spines() { wave('spines', [174, -68, 94, 50], 6, 6); fx('riffle'); say('Still in order. I checked.'); },
    potter() { fx('ting'); show('potter', [560, 228, 96, 84], 46, (k, t) => { const o = Math.min(1, t / 6, (45 - t) / 8), r = 26 * o; for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) { const d = Math.hypot(x, y) / r; if (d < 1 && (((x + y) / 2 | 0) & 1 ? d < .55 : d < .85)) k.px(606 + x, 272 + y, 2, 2, `rgba(255,246,205,${(.62 * (1 - d) + .08).toFixed(2)})`); } k.ell(606, 272, 2, 2, '#fff'); }); D.snitch(); say('Lumos. The snitch did not like that.'); },
    map() { fx('steps'); show('map', [522, 20, 98, 62], 56, (k, t) => { const u = Math.min(ROAD.length - 1.01, t / 48 * (ROAD.length - 1)), i = u | 0, f = u - i, a = ROAD[i], b = ROAD[i + 1], x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; for (let j = 0; j < 2; j++) { const X = x - j * 5, Y = y - (t + j * 2) % 4 / 3; k.px(X - 1, Y - 4, 3, 5, P.k); k.px(X, Y - 3, 1, 2, '#e8b98a'); k.px(X, Y - 1, 1, 2, j ? '#7a4a2c' : '#3c7a45'); } if (t > 46) k.ell(603, 55, 4 + t % 3, 4 + t % 3, 'rgba(255,120,40,.55)'); }); say('Two small people, a very long walk, and no snacks left.'); },
    tapes() { wave('tapes', [-49, -86, 152, 68], 15, 5); Radio.skip(1); say(`Home from school, bag on the floor, TV on. Now playing: ${Radio.name()}`); },
    sitcoms() { wave('sitcoms', [555, -86, 152, 68], 15, 5); fx('rimshot'); const L = bits(9, i => [566 + R() * 120, -80 + R() * 20, i * 3]); show('ha', [552, -140, 160, 90], 44, (k, t) => { for (const [x, y, w] of L) { const u = t - w; if (u > 0 && u < 18) { k.tiny('HA', x + 1, y - u * 2 + 1, P.k); k.tiny('HA', x, y - u * 2, u % 6 < 3 ? '#ffe27a' : '#fff6e2'); } } }); say('Filmed in front of a live studio dog.'); },
    // the ones that had something to do already, now with a sound
    duck() { replay(el('duck'), 'hop'); fx('quack'); }, sword: () => fx('ting'), ring: () => fx('wind'), mask: () => fx('zap'), dancer: () => fx('whoosh'), window: () => fx('flap'), tower: () => fx('level'), lamp: () => fx('click'),
  };

  /* ---------- light ---------- */
  // The dark room is laid over the lit one and eaten away in small squares, outwards from the lamp
  let dark = null;
  function cover() { // a still of the room as it is now
    const c = layer(W.x, W.y, W.w, W.h); c.width = W.w; c.height = W.h; c.className = 'dark'; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; D.still(g); const s = document.createElement('canvas'); s.width = W.w; s.height = W.h; s.getContext('2d').drawImage(c, 0, 0); return { c, g, s };
  }
  const RINGS = []; function rings() { if (RINGS.length) return RINGS; for (let y = 0; y < W.h; y += 4) for (let x = 0; x < W.w; x += 4) { const d = Math.hypot(x + W.x - 222, (y + W.y - 200) * 1.05) + (BAYER[(y >> 2 & 3) * 4 + (x >> 2 & 3)] / 16) * 70; (RINGS[d / 8 | 0] ||= []).push(x, y); } return RINGS; }
  const eat = (d, from, to) => { const L = rings(); for (let i = Math.max(0, from / 8 | 0); i < Math.min(L.length, to / 8); i++) if (L[i]) for (let j = 0; j < L[i].length; j += 2) d.g.clearRect(L[i][j], L[i][j + 1], 4, 4); };
  function spread(d, ms, done) { const t0 = performance.now(); let at = 0; const go = t => { if (!d.c.isConnected) return; const u = Math.min(1, (t - t0) / ms), r = u * u * (rings().length * 8 + 8); eat(d, at, r); at = r - r % 8; if (u < 1) requestAnimationFrame(go); else { d.c.remove(); done?.(); } }; requestAnimationFrame(go); }
  function lamp() { state.lamp = !state.lamp; if (calm || !state.lamp) { D.build(); return; } const d = cover(); D.build(); world.append(d.c); spread(d, 700); }

  function opening(done) {
    const wide = () => { const o = overview(); return D.size()[0] / D.size()[1] < 1.1 ? o : { s: o.s, x: 320, y: 236 }; };
    dark = cover(); state.lamp = true; state.boot = Infinity; body.classList.add('opening'); body.classList.remove('intro'); D.build(); world.append(dark.c); rings(); place(wide(), true); fx('click');
    let over = false; const flick = on => { if (on) { eat(dark, 0, 105); fx('buzz2'); } else dark.g.drawImage(dark.s, 0, 0); };
    const finish = () => { if (over) return; over = true; clearTimeout(timer); removeEventListener('pointerdown', skip, true); removeEventListener('keydown', skip, true); dark.c.remove(); dark = null; state.boot = Math.min(state.boot, D.tick() - 99); if (!Radio.on) Radio.play(0); body.classList.remove('opening'); done(); };
    const skip = e => { if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); addEventListener('click', c => { c.preventDefault(); c.stopPropagation(); }, { capture: true, once: true }); finish(); };
    const PLAN = [[380, () => flick(true)], [90, () => flick(false)], [230, () => flick(true)], [70, () => flick(false)], [330, () => { fx('switch'); spread(dark, 1050, () => {}); }], [320, () => { state.boot = D.tick(); fx('chime'); Radio.play(0); }], [450, () => CHOPPER.play([['rest:0:blink', 5], ['rest:0:', 24], ['rest:2:', 10], ['rest:0:blink', 4], ['rest:0:', 26], ['rest:2:blink', 14]], () => CHOPPER.set('sleep', 260, D.tick()))], [330, () => fx('woof')], [1150, () => place(overview(), true)], [1050, finish]];
    let timer, i = 0; const next = () => { if (over || i >= PLAN.length) return; const [ms, f] = PLAN[i++]; timer = setTimeout(() => { f(); next(); }, ms); }; next();
    setTimeout(() => { if (!over) { addEventListener('pointerdown', skip, true); addEventListener('keydown', skip, true); } }, 250);
  }

  hand(); return { step, down, move, up, drop, DO, lamp, opening, lob, glint, holds: id => HOLD.has(id), repaint: () => { pose(toy); price(); drawers.forEach(d => { if (d.o) slide(d); }); }, busy: () => !!grab, pull };
}
