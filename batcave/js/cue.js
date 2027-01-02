// Snooker and pool as a full game: the toss, whose visit it is, the cue, the cameras, replays and the match around the frames.
// The rules live in rules.js and pool.js, the computer in rival.js, the overlay in cuehud.js and the coin, rack and dust in cuefx.js.
import { Table, rack, rackPool, use, strike, copy, ball, A, B, R, BAULK, D, POCKETS, JAWS, game } from './physics.js';
import { TY, SIZE } from './room.js';
import { newFrame, settle, legal, snookered, again, putBack, sight, HOUSE, NAME } from './rules.js';
import { RULES, poolFrame, want, calls, decide } from './pool.js';
import { think, likes } from './rival.js';
import { buildHud, SETTINGS, clock } from './cuehud.js';
import { buildFx, CLOTHS } from './cuefx.js';
import { points } from './points.js';
import { pack, unpack, stats, unit } from './match.js';
import { sound } from './sound.js';
import { call, hush, ready as warm } from './calls.js';
const $ = id => document.getElementById(id), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), soft = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const RIVALS = { easy: 'The Rookie', medium: 'The Hustler', hard: 'The Professor' }, BOARD = { snooker: 'snooker', eight: 'pool', nine: 'nine', ten: 'ten', black: 'black', straight: 'straight' };
const KEEP = 'cave-cue', saved = () => { try { return JSON.parse(localStorage.getItem(KEEP)) || {}; } catch { return {}; } };

export function buildCue(ctx) {
  const { S, hit, touch, calm, scores, leave, menu, online } = ctx;
  const fx = buildFx(S, S.envRoom), set = { aim: 'short', film: calm ? 'off' : 'some', fouls: calm ? 'off' : 'on', room: 'dim', ref: 'on', sound: 'on', speed: 'off', cloth: '', cue: 'ash', ...saved() }, click = () => hit('tick', 1), hud = buildHud({ touch, click });
  let M = null, table = new Table(rack(15)), frame = null, on = false, phase = 'idle', acc = 0, time = 0, wait = 0, then = null, dim = 0;
  let aim = 0, tilt = .3, zoom = 1, power = 0, spin = [0, 0], raise = 0, cam = 'cue', stand = { a: -2.2, e: .5, d: 2.6 }, locked = false, hurry = false;
  let stroke = null, after = null, el = .05, rival = null, before = null, story = null, rep = null, last = null, lag = null, charge = null, fine = 0, hold = 0, film = { id: '', t: 0 }, frameT = 0, backs = 0, glide = null;
  const later = (s, f) => { wait = s; then = f; }; // one thing at a time, on the game's own clock, so nothing is left running after you walk away
  const pool = () => M?.kind === 'pool', net = () => M?.who === 'net', me = () => net() ? frame.turn === M.seat : M.who !== 'rival' || frame.turn === 0, you = p => M.names[p] === 'You', who = p => you(p) ? 'You' : M.names[p], has = p => you(p) ? 'You have' : M.names[p] + ' has';
  const score = () => { if (M && frame) hud.score(M, frame, table.b, { time: frameT }); hud.busy(!(phase === 'aim' && (lag ? lag.at === 0 || M.who === 'two' : me()))); };
  const phaseTo = p => { phase = p; $('cue').dataset.phase = p; show('q-place', p === 'place'); tools(); };
  const show = (id, v) => { const e = $(id); if (e.hidden === v) e.hidden = !v; };
  const tools = () => { const a = phase === 'aim' && !lag && me(); show('q-push', !!(a && frame?.push)); $('q-push').setAttribute('aria-pressed', !!frame?.pushing); };
  // the referee: a few calls in a row, see calls.js. '+' first means it follows what is being said
  const voice = (...keys) => { if (set.ref !== 'on') return; const after = keys[0] === '+' && !!keys.shift(); call(pool() ? 'pool' : 'referee', keys.filter(Boolean).map(String), { after, duck: ctx.duck }); };
  const whose = p => 'break-' + (you(p) ? 'you' : M.who === 'rival' ? M.level : M.who === 'two' || M.seat < 0 ? 'p' + (p + 1) : 'opp');
  const listen = () => { table.onhit = (k, s, p) => { if (s > .04) hit(k, s); if (lag && k === 'rail' && p.x > 0) lag.far[p.id]++; }; };
  const fresh = () => { table = new Table(pool() ? rackPool(M.rule) : rack(M.len)); listen(); S.setBalls(table.b, M.rule); };
  const dress = () => { S.cloth(CLOTHS[set.cloth]?.[0] ?? CLOTHS[game === 'pool' ? 'blue' : 'green'][0]); fx.cue(set.cue); };

  // ---------------------------------------------------------------- the match
  // o: { kind, rule, who, level, len, need, target, first, relaxed }
  function begin(o) {
    const solo = o.who === 'solo' || o.rule === 'speed'; M = { ...o, who: solo ? 'solo' : o.who, title: o.kind === 'snooker' ? 'Snooker' : RULES[o.rule].name, names: solo ? ['You', ''] : o.who === 'two' ? ['Player 1', 'Player 2'] : ['You', RIVALS[o.level]], won: [0, 0], need: solo || o.rule === 'straight' ? 1 : o.need, n: 0, run: [], live: false, best: null, t: 0, stats: stats() };
    use(o.kind); if (set.ref === 'on') warm(pool() ? 'pool' : 'referee'); scores.match = null; if (M.who === 'rival' && BOARD[o.rule]) scores.begin(BOARD[o.rule], o.level);
    on = true; before = last = null; cam = 'cue'; hud.cam(cam); hud.show(true); hud.uncard(); hud.quiet(); dress(); setUp(0); dim = dim || .01; M.breaker = 0;
    hud.title(M, M.need > 1 ? `Best of ${M.need * 2 - 1}` : solo ? RULES[o.rule]?.line ?? `${o.len} reds` : o.rule === 'straight' ? `First to ${o.target}` : o.kind === 'snooker' ? `${o.len} reds, one frame` : 'One rack');
    hit('sting', 3); fx.rack(o.rule); hud.bars(true); hud.skip(true); phaseTo('intro'); film = { id: 'intro', t: 0 }; later(calm ? .8 : 5.6, met);
  }
  function met() { hud.untitle(); hud.bars(false); hud.skip(false); if (net()) return netToss(); if (M.who === 'solo') return open(0); if (M.first === 'me') return open(0); if (M.first === 'them') return open(1); M.first === 'lag' ? lagStart() : toss(); }
  function setUp(first) { frame = pool() ? poolFrame(M.rule, { turn: first, target: M.target, relaxed: M.relaxed }) : newFrame(M.len, { turn: first, rules: M.rules }); M.run = []; fresh(); frameT = 0; }
  // heads or tails
  function toss() { phaseTo('toss'); film = { id: 'toss', t: 0 }; fx.flip(0, false); score(); const caller = M.who === 'two' ? 'Player 1, call it' : 'Call the toss'; hud.ask(caller, 'The winner decides who breaks.', [['Heads', false], ['Tails', true]], tails => { const fell = Math.random() < .5; film = { id: 'flip', t: 0, tails: fell }; hit('coin', 2); hud.skip(false); later(1.75, () => { const won = fell === tails; hit('table', 1); hud.banner(fell ? 'Tails' : 'Heads', won ? M.who === 'two' ? 'Player 1 wins the toss' : 'You win the toss' : `${M.names[1]} wins the toss`, won ? 'great' : '', 2200); later(1.3, () => choose(won ? 0 : 1)); }); }); }
  const choose = p => { if (p && M.who === 'rival') { hud.banner(`${M.names[1]} will break`, '', '', 1900); return later(1.1, () => open(1)); } hud.ask(`${who(p)}${you(p) ? '' : ','} won it. Who breaks?`, '', [[you(p) ? 'I break' : `${M.names[p]} breaks`, p], [`${M.names[1 - p]} breaks`, 1 - p]], open); };
  // the lag: both players roll a ball up the table and back, and the one left closest to the near cushion chooses
  function lagStart() {
    lag = { at: 0, far: [0, 0], n: 0 }; const x = BAULK - .12, z = B * .45; table = new Table([ball(0, 0, x, z), ball(1, pool() ? 8 : 2, x, -z)]); listen(); S.setBalls(table.b, M.rule); fx.unrack(); M.live = false; lagAim(0); hud.banner('Lag for the break', 'Up the table and back. Closest to the near cushion wins.', '', 4200);
  }
  const lagAim = p => { lag.at = p; aim = 0; spin = [0, 0]; raise = 0; setPower(0); hud.spin(0, 0); phaseTo('aim'); hud.hint(`${M.who === 'two' ? M.names[p] + ': r' : 'R'}oll your ball to the far cushion and back. About half power.`); score(); };
  function lagPlay(v) {
    const go = (p, s) => strike(table.b[p], 0, s); table.begin(); go(lag.at, v); if (M.who === 'rival') { let lo = 1.5, hi = 6; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, T = new Table([ball(1, 1, table.b[1].x, table.b[1].z)]); strike(T.b[0], 0, m); let low = 9; while (T.step(T.dt)) low = Math.min(low, T.b[0].x); (low < -A + R + .004 || T.b[0].x < -A + R + .02 ? hi = m : lo = m); } go(1, lo * (1 + (Math.random() - .5) * { easy: .16, medium: .07, hard: .025 }[M.level])); }
    phaseTo('roll'); hud.hint('');
  }
  function lagDone() {
    if (M.who === 'two' && !lag.at) return lagAim(1); const far = p => { const b = table.b[p]; return !b.on || lag.far[p] !== 1 ? 99 : b.x + A - R; }, a = far(0), b = far(1); if (a > 50 && b > 50 || Math.abs(a - b) < .002) { hud.banner('Too close to call', 'Both players go again', '', 2200); return later(1.6, lagStart); }
    const w = a < b ? 0 : 1, say = d => d > 50 ? 'no good' : `${Math.round(d * 100)} cm off`; hud.banner(`${who(w)} ${you(w) ? 'win' : 'wins'} the lag`, `${M.names[0]}: ${say(a)}. ${M.names[1]}: ${say(b)}.`, w ? '' : 'great', 2800); phaseTo('wait'); later(1.9, () => { lag = null; choose(w); });
  }
  // the first visit of a frame
  function open(first) { lag = null; film = { id: '', t: 0 }; fx.flip(-1); if (M.n || first !== frame.turn || table.b.length < 4) setUp(first); M.breaker = first; M.n++; M.live = true; if (phase !== 'intro') fx.rack(M.rule); fx.lift(); before = null; last = null; cam = 'cue'; hud.cam(cam); voice(whose(first)); next(); }
  const end = () => { on = false; $('cue').classList.remove('net'); M && (M.live = false); then = null; hud.show(false); hud.bars(false); hud.rec(false); hud.skip(false); hud.quiet(); fx.flip(-1); fx.unrack(); fx.pocket(-1); fx.ghost.visible = false; stroke = after = rep = lag = charge = null; for (const m of [S.line, S.out, S.tan, S.ghost, S.target, S.cue]) m.visible = false; if (table.b.length < 4 && game !== 'tennis') { fresh(); } for (const b of table.b) b.move = false; hush(); phaseTo('idle'); };

  // ---------------------------------------------------------------- a visit to the table
  const setPower = p => { power = p; hud.power(p); };
  function next() {
    setPower(0); if (!pool() && !frame.over && !frame.hand) { const c = table.b[0], t = table.b.find(b => b.id && legal(frame, b) && Math.hypot(b.x - c.x, b.z - c.z) < 2 * R + .0003); if (t && M.touch !== frame.shots) { M.touch = frame.shots; voice('+', 'touch'); if (me()) hud.banner('Touching ball', 'Play away from it', '', 2600); } } spin = [0, 0]; raise = 0; locked = false; hud.spin(0, 0); hud.raise(0); hud.skip(false); if (frame.over) return finish(); nearest(); const c = table.b[0]; if (net()) { M.waits = false; M.c = null; }
    if (!me() && net()) { phaseTo('think'); score(); film = { id: 'think', t: 0 }; hud.hint(''); return; }
    if (!me()) { phaseTo('think'); cam = 'cue'; score(); film = { id: 'think', t: 0 }; hud.hint(''); return ask(); }
    if (frame.hand) { if (!legalSpot(c.x, c.z)) { const z = [0, .1, -.1, .2, -.2, .25, -.25].find(z => clear(pool() ? -A / 2 : BAULK - .08, z)); c.x = pool() ? -A / 2 : BAULK - .08; c.z = z ?? 0; } phaseTo('place'); hud.hint(pool() ? frame.kitchen ? 'Drag the white anywhere behind the line' : 'Ball in hand: drag the white anywhere' : 'Drag the white inside the D'); } else ready(); score();
  }
  function ready() { phaseTo('aim'); nearest(); if (M.retry != null) { if (me()) aim = M.retry; M.retry = null; } hud.hint(M.hinted ? '' : touch ? 'Drag to aim. Pull the slider down, then let go' : 'Drag to aim. Hold the right button, pull back and push through'); M.hinted = (M.hinted ?? 0) + 1; if (M.hinted > 1) hud.hint(calls(frame) && M.hinted < 5 ? 'Tap a pocket to call it' : ''); score(); }
  const clear = (x, z) => table.b.every(b => !b.id || !b.on || Math.hypot(b.x - x, b.z - z) > 2 * R + .001), legalSpot = (x, z) => clear(x, z) && (pool() ? !frame.kitchen || x <= -A / 2 + .001 : x <= BAULK + .001 && Math.hypot(x - BAULK, z) <= D + .001);
  const nearest = () => { const c = table.b[0]; let best = null; for (const b of table.b) if (b.id && legal(frame, b)) { const d = Math.hypot(b.x - c.x, b.z - c.z); if (!best || d < best[0]) best = [d, b]; } if (best) aim = Math.atan2(best[1].z - c.z, best[1].x - c.x); };
  // the computer works its shot out on another thread, so the picture never stops
  function ask() {
    const args = [copy(table.b), structuredClone(frame), M.level, 700, M.kind], id = ask.n = (ask.n ?? 0) + 1, t0 = performance.now(), got = r => { if (!on || phase !== 'think' || id !== ask.n || !r) return; if (r.place) { table.b[0].x = r.place[0]; table.b[0].z = r.place[1]; } frame.call = r.call ?? null; later(Math.max(.1, 1.1 - (performance.now() - t0) / 1000), () => { stroke = { t: 0, from: aim, to: aim + turnTo(aim, r.ang), v: r.v, side: r.side, top: r.top, ai: true }; phaseTo('stroke'); film = { id: 'theirs', t: 0 }; fx.pocket(calls(frame) ? frame.call ?? -1 : -1); }); };
    try { if (!rival) rival = new Worker(new URL('./rival.js', import.meta.url), { type: 'module' }); rival.onmessage = e => got(e.data); rival.onerror = e => { e.preventDefault?.(); rival = null; got(think(...args)); }; rival.postMessage(args); } catch { rival = null; later(.1, () => got(think(...args))); }
  }
  const speed = p => .3 + (pool() ? frame.broken || lag ? 7.6 : 9 : 6.6) * Math.pow(p, 1.7); // the break may be hit harder
  function shoot(through) { if (phase !== 'aim' || power < .03 || !lag && !me()) return setPower(0); if (calls(frame) && frame.call === null && !lag) frame.call = -1; stroke = { t: 1, v: speed(power), p: power, side: spin[0], top: spin[1], raise, ...(through ? { b0: .02 } : {}) }; hud.hint(''); hud.quiet(); phaseTo('stroke'); score(); }
  const white = () => table.b[lag ? lag.at : 0];
  function strikeNow() {
    const s = stroke, w = white(); stroke = null; after = { t: 0, x: w.x, z: w.z, a: aim, e: el, sp: [s.side, s.top], go: Math.min(.12, .02 + s.v * .02) }; hit('cue', s.v); fx.puff(w.x - Math.cos(aim) * R, TY + R, w.z - Math.sin(aim) * R, aim + Math.PI, s.v); fx.pocket(-1); setPower(0); show('q-push', false);
    if (lag) return lagPlay(s.v);
    before = { b: copy(table.b), f: structuredClone(frame), aim, run: [...M.run] }; if (!pool()) { sight(table.b, frame); Object.assign(before.f, { full: frame.full, tries: frame.tries }); } frame.hand = false; const shot = s.exact ?? [aim, s.v, s.side, s.top, s.raise ?? 0]; aim = shot[0]; last = { b: copy(table.b), shot, who: frame.turn };
    story = foresee(copy(table.b), shot, frame); if (net() && !s.exact) tellShot(shot, w); strike(w, ...shot); table.begin(); eyeOn.id = 0; eyeOn.x = w.x; eyeOn.z = w.z; eyeOn.d = 1.2; acc = 0; table.t = 0; film = { id: 'chase', t: 0 }; phaseTo('roll'); hud.hint(''); score();
  }
  // The physics gives the same answer every time, so the whole shot is played once in an instant. That tells the cameras where to be before it happens.
  function foresee(L, shot, f) {
    const T2 = new Table(L), at = L.map(b => [b.x, b.z]), out = { t1: 0, first: 0, pots: [], end: 0, brk: f.kind === 'pool' ? !f.broken : !f.shots, label: '', key: false }, rails = {}; T2.onhit = (k, s, p) => { if (k === 'ball' && !out.first && T2.first) { out.first = T2.first; out.t1 = T2.t; } if (k === 'rail' && s > .25 && (Math.abs(p.x) > A - R - .004 && Math.abs(p.z) < B - JAWS.GC || Math.abs(p.z) > B - R - .004 && Math.abs(p.x) > JAWS.GM && Math.abs(p.x) < A - JAWS.GC)) rails[p.id] = (rails[p.id] ?? 0) + 1; if (k === 'pocket') out.pots.push({ t: T2.t, id: p.id, v: p.v, pocket: p.pocket, rails: rails[p.id] ?? 0, d: Math.hypot(POCKETS[p.pocket][0] - at[p.id][0], POCKETS[p.pocket][1] - at[p.id][1]) }); };
    strike(T2.b[0], ...shot); T2.begin(); while (T2.t < 25 && T2.step(T2.dt)); out.end = T2.t; const g = structuredClone(f), r = settle(g, T2); Object.assign(out, { L, g, r }); const own = out.pots.filter(p => p.id); out.good = !r.foul && r.gain > 0; out.win = g.over; out.foul = r.foul;
    if (out.good && !out.brk && own.length) { const p = own.find(p => p.id === out.first) ?? own[0], a = at[out.first] ?? at[p.id], e = Math.hypot(a[0] - at[0][0], a[1] - at[0][1]), k = POCKETS[p.pocket], cut = Math.abs(turnTo(shot[0], Math.atan2(k[1] - at[p.id][1], k[0] - at[p.id][0]))), sn = f.kind !== 'pool'; out.pot = p; out.far = e + p.d;
      out.label = p.rails ? sn ? 'Double' : 'Bank shot' : p.id !== out.first ? sn ? 'Plant' : 'Combination' : own.length > 1 ? 'Two in one' : p.d > A * .95 || p.d > A * .5 && e > A * .95 ? 'Long pot' : cut > 1.05 && p.d > .35 ? 'Thin cut' : ''; out.key = !!out.label && out.label !== 'Thin cut' || out.win; }
    return out;
  }
  // ---------------------------------------------------------------- the balls have stopped
  // what the shot adds to the match around the frame
  function count(m, r, s, f, was) { const st = m.stats[was]; st.shots++; if (r.gain) { st.scored++; st.balls += r.potted.length; st.long = Math.max(st.long, s.good && s.pot ? s.far : 0); } if (r.foul) st.fouls++; st.best = Math.max(st.best, f.best[was]); if (r.foul || !r.gain) m.run = []; else m.run.push(...r.potted); }
  function done() {
    if (lag) return lagDone(); const was = frame.turn, s = story; let r; if (net()) { r = netDone(); } else { r = settle(frame, table); if (M.who === 'solo' && frame.turn === 1) { frame.turn = 0; frame.free = false; if (pool()) { if (!frame.over) frame.on = want(frame, table.b, 0); } else frame.score[1] = 0; }
    if (M.who === 'solo') frame.push = false; if (r.penalty) frameT += r.penalty; count(M, r, s, frame, was); if (r.rerack) fresh(); } if (r.rerack) { fx.rack(M.rule); fx.lift(); }
    const show = set.film !== 'off' && s.good && s.key && (s.win || set.film === 'full' || !M.cool || M.cool < 1); M.cool = show ? 2 : Math.max(0, (M.cool ?? 0) - 1); const tell = () => announce(r, was, s); if (show) { later(.25, () => replay(tell)); phaseTo('wait'); } else tell();
  }
  function announce(r, was, s) {
    score(); const opp = 1 - was, n = names => names.map(v => pool() ? M.rule === 'black' ? v === 8 ? 'the black' : v > 8 ? 'a yellow' : 'a red' : 'the ' + v : NAME[v]).join(' and '), big = s1 => s1[0].toUpperCase() + s1.slice(1); let hold = .1;
    if (r.foul) { hit('thud', 1.4); const side = M.who === 'solo' ? pool() ? r.penalty ? '10 seconds added' : 'Ball in hand' : `${r.foul} away` : frame.over ? '' : pool() ? M.rule === 'straight' ? 'One point off' : r.rerack ? '' : `${has(frame.turn)} ${M.rule === 'black' ? 'a free shot' : 'ball in hand'}` : `${r.foul} to ${you(opp) ? 'you' : M.names[opp]}${r.free ? ', and a free ball' : r.choice?.miss ? '. Foul and a miss' : ''}`; hud.banner(frame.over ? r.text || 'Foul' : `Foul: ${r.text[0].toLowerCase() + r.text.slice(1)}`, side + (r.warn ? '. One more in a row loses the rack' : ''), 'foul', 3200); if (pool()) voice(table.potted.includes(0) ? 'scratch' : 'foul', frame.over || M.rule === 'straight' || M.who === 'solo' || r.rerack ? '' : M.rule === 'black' ? 'freeshot' : 'hand', r.warn ? 'warn' : ''); else voice(r.choice?.miss && frame.rules !== 'nepali' ? 'miss' : 'foul', r.foul, r.free ? 'free' : ''); hold = 1.3; }
    else if (r.gain && !frame.over) { const label = s.good ? s.label : ''; if (label || r.text || r.group || r.gain > 1 && pool()) { hud.banner(label || r.text || `${r.gain} down`, label ? r.group ? r.text : big(n(r.potted)) : '', 'great', 2000); hold = .35; } if (label && label !== 'Thin cut') hit('clap', 1.4); if (pool()) { const g = frame.group?.[was], eight = frame.on === 'eight' && frame.turn === was && r.gain; if (r.group && g) voice((M.rule === 'black' ? { solid: 'reds', stripe: 'yellows' } : { solid: 'solids', stripe: 'stripes' })[g]); else if (eight && M.rule === 'eight') voice('eight'); else if (M.rule === 'straight') voice(Math.min(50, frame.brk)); else if (label && label !== 'Thin cut') voice('great' + (1 + Math.floor(Math.random() * 3))); } else { voice(Math.min(147, frame.brk)); for (const m of [50, 100]) if (frame.brk >= m && frame.brk - r.gain < m) { hud.banner(m === 50 ? 'Half century' : 'Century break!', `Break of ${frame.brk}`, 'great', 3200); hit('clap', 4); hold = 1; } } if (r.rack) { hud.banner('Fourteen more', 'The run goes on', '', 2400); fx.rack('straight'); fx.lift(); } }
    else if (r.choice || r.text) { if (!frame.over) { hud.banner(r.text, r.sub, '', 2600); hold = .9; } }
    else if (was !== frame.turn && M.who !== 'solo' && !frame.over && (M.who === 'two' || net() || you(frame.turn) || !pool() && before.run.length > 2)) hud.banner(you(frame.turn) ? 'Your turn' : `${M.names[frame.turn]} to play`, !pool() && before.run.length > 2 ? `Break of ${before.f.brk}` : '', '', 1500);
    const on = () => r.choice && M.who !== 'solo' && !frame.over ? offer(r.choice) : next(); if (r.foul && !frame.over || r.third) M.foul = { text: r.text, side: r.third ? 'The frame is lost' : `${pool() ? 'Foul' : `Foul, ${r.foul} ${r.foul === 1 ? 'point' : 'points'}`}` }; else M.foul = null;
    if (r.choice?.warn) voice('+', 'warn'); else if (!pool() && /^Level scores/.test(r.text)) voice('+', 'black');
    phaseTo('wait'); later(hold, () => M.foul && set.fouls === 'on' && M.rule !== 'speed' && !r.rerack && last ? foulAgain(on) : on());
  }
  // the foul once more, slowly and from above, with what went wrong written under it
  const foulAgain = then => { replay(() => { hud.quiet(); then(); }, true); hud.banner(M.foul.text, M.foul.side, 'foul', 0); };
  // after some shots the next player has a decision to make
  function offer({ who: p, kind, miss, warn }) {
    const mine = net() ? p === M.seat : M.who === 'two' || p === 0, name = M.who === 'two' ? M.names[p] + ': ' : '', take = v => {
      const bot = !mine, tell = t => bot && hud.banner(`${M.names[p]} ${t}`, '', '', 1900);
      if (kind === 'push') { decide(frame, table.b, 'push', v); tell(v ? 'plays it' : 'hands it back'); } else if (kind === 'weak') { if (v) tell('plays it from here'); else { setUp(p); M.breaker = p; fx.rack(M.rule); fx.lift(); } } else if (kind === 'free') decide(frame, table.b, 'free', v);
      else if (v === 'again') { again(frame); tell('puts you back in'); voice('again'); } else if (v === 'back') { backs++; const f = net() ? M.back : before.f, was = table.b.map(b => [b.x, b.z, b.on]); putBack(frame, f); table = new Table(net() ? unpack(M.back.b) : copy(before.b)); listen(); S.setBalls(table.b, M.rule); glide = { was, t: 0 }; M.retry = before?.aim ?? null; if (frame.tries > 1) hud.banner('Last try', 'One more miss loses the frame', 'foul', 3000); else tell(frame.rules === 'nepali' ? 'asks for a reshot' : 'has the balls put back'); voice('back', frame.tries > 1 ? 'warn' : ''); }
      if (v === true || v === 'play') backs = 0; if (net()) { M.c = M.back = null; online.act({ kind: 'pick', v, state: snap() }); } score(); mine ? next() : later(.9, next); };
    if (net()) { M.c = { who: p, kind, miss: !!miss, warn: !!warn }; if (!mine) { M.waits = true; phaseTo('think'); film = { id: 'think', t: 0 }; score(); hud.hint(`${M.names[p]} is choosing what to do`); return; } }
    const good = likes(table.b, frame), nep = frame.rules === 'nepali' && miss;
    if (!mine) return take(kind === 'foul' ? frame.free || good ? 'play' : miss && M.level !== 'easy' && backs < (M.level === 'hard' ? 9 : 2) ? 'back' : nep ? 'play' : 'again' : kind === 'weak' ? true : good);
    phaseTo('choose'); score(); if (kind === 'push') hud.ask(name + (frame.fouls && table.potted.length ? 'Play this, or hand it back?' : 'They pushed out. Your call'), '', [['Play it from here', true], ['Hand it back', false]], take);
    else if (kind === 'weak') hud.ask(name + 'The break was too soft', '', [['Play from here', true], ['Rack again, I break', false]], take); else if (kind === 'free') hud.ask(name + 'A free shot for you', 'You may hit any ball first.', [['Move the white', false, 'behind the line'], ['Leave it here', true]], take);
    else { const list = [[frame.free ? 'Play the free ball' : 'Play on', 'play', frame.free ? 'any ball counts' : 'from here'], ...(nep ? [] : [['Play again', 'again', 'they shoot from here']]), ...(miss ? [[nep ? 'Ask for a reshot' : 'Put the balls back', 'back', warn ? 'one more miss and they lose' : 'same shot again']] : []), ...(last ? [['Watch it again', 'see', 'slow motion']] : [])], put = () => { phaseTo('choose'); score(); hud.ask(name + (miss && !nep ? 'Foul and a miss' : 'They fouled') + '. What now?', M.foul?.text ? M.foul.text + '.' : '', list, v => { if (v !== 'see') return take(v); M.foul ??= { text: 'The last shot', side: '' }; foulAgain(put); }); }; put(); }
  }
  // ---------------------------------------------------------------- the end of a frame
  function finish() {
    const solo = M.who === 'solo', [a, b] = frame.score, w = solo ? 0 : frame.win ?? (a > b ? 0 : 1), speedy = M.rule === 'speed'; M.live = false; if (!solo) M.won[w]++; phaseTo('over'); M.carded = null; score(); film = { id: 'over', t: 0 }; fx.pocket(-1); hud.hint(''); hud.bars(true);
    if (w === 0 && M.who === 'rival') { const r = result(), n = points(BOARD[M.rule] ?? '', M.level, r); if (!M.best || n > M.best[1]) M.best = [r, n]; }
    const won = M.won[w] >= M.need || solo, cheer = solo ? frame.win !== 1 : net() ? M.seat < 0 || w === M.seat : M.who === 'two' || w === 0; if (cheer) { hit('clap', won ? 5 : 3); } else hit('thud', 2);
    const word = pool() ? RULES[M.rule].unit : 'frame', title = solo ? speedy ? clock(frameT) : pool() && frame.win === 1 ? 'Not this time' : 'Table cleared' : `${who(w)} ${you(w) ? 'win' : 'wins'}${won && M.need > 1 ? ' the match' : ''}`; if (!solo || frame.win !== 1) voice(solo ? 'clear' : won && M.need > 1 ? 'match' : 'frame');
    let note = ''; if (speedy) { let b = 0; try { b = +localStorage.getItem('cave-speed') || 0; if (!b || frameT < b) localStorage.setItem('cave-speed', frameT.toFixed(1)); } catch {} note = !b || frameT < b ? 'Your fastest on this device.' : `Your fastest on this device is ${clock(b)}.`; } if (scores.match && won && w) { scores.match = null; note = 'Win to put your name in the Hall of Fame.'; }
    later(calm ? .3 : 1.5, () => { M.carded = { won, w, title, note, word, solo }; card(M.carded); });
  }
  const result = () => M.rule === 'snooker' ? { me: frame.score[0], them: frame.score[1], best: Math.min(frame.score[0], frame.best[0]) } : M.rule === 'nine' || M.rule === 'ten' ? { own: Math.min(M.rule === 'nine' ? 9 : 10, frame.score[0]), best: Math.min(frame.best[0], frame.score[0]) } : M.rule === 'straight' ? { me: frame.score[0], them: frame.score[1], best: frame.best[0] } : { left: 7 - Math.min(7, frame.score[1]), best: Math.min(8, frame.best[0]) };
  function card({ won, w, title, note, word, solo }) {
    const S1 = M.stats, pc = s => s.shots ? Math.round(s.scored / s.shots * 100) + '%' : '0%', m = s => s.long ? s.long.toFixed(1) + ' m' : 'none', two = f => solo ? [f(0)] : [f(0), f(1)], rows = []; if (M.need > 1) rows.push(['Frames', ...two(p => M.won[p])]); if (M.rule !== 'speed') rows.push([pool() ? M.rule === 'straight' ? 'Points' : 'Balls' : 'Points', ...two(p => frame.score[p])]); rows.push([pool() ? 'Best run' : 'Best break', ...two(p => S1[p].best)], ['Shots', ...two(p => S1[p].shots)], ['Shots that scored', ...two(p => pc(S1[p]))], ['Longest pot', ...two(p => m(S1[p]))], ['Fouls', ...two(p => S1[p].fouls)]);
    const again = () => { hud.uncard(); hud.bars(false); begin({ ...M, who: M.who, first: M.first }); }, over = () => { const go = () => hud.result({ over: M.title, title, rows, names: solo ? null : M.names, note, buttons: [['Play again', again], ['Another game', () => { end(); menu(); }], ['Leave', leave]] }); if (scores.match && w === 0 && M.best?.[1]) ctx.hall.win(BOARD[M.rule], M.level, M.best[0], `${title}${M.need > 1 ? `, ${M.won[0]} to ${M.won[1]}` : ''}.`, go); else go(); };
    if (net()) { const q = online.after(won, word); return hud.result({ over: won ? M.title : `${word[0].toUpperCase() + word.slice(1)} ${M.n} of ${M.need * 2 - 1}`, title, rows, names: M.names, note: q.note, buttons: [...q.buttons, ['Leave', leave]] }); }
    if (won) return over(); hud.result({ over: `${word[0].toUpperCase() + word.slice(1)} ${M.n} of ${M.need * 2 - 1}`, title, rows, names: M.names, note, buttons: [[`Next ${word}`, () => { hud.uncard(); hud.bars(false); setUp(1 - M.breaker); open(1 - M.breaker); }], ['Leave', leave]] });
  }

  // ---------------------------------------------------------------- playing online
  // Whoever shoots works the whole shot out and sends it with the table as it will be afterwards. Everybody else plays the same shot and ends on that same table.
  const snap = () => ({ b: pack(table.b), f: structuredClone(frame), m: { won: [...M.won], n: M.n, breaker: M.breaker, run: [...M.run], stats: structuredClone(M.stats) }, c: M.c ?? null, back: M.back ?? null });
  let netShot = null;
  function tellShot(shot, w) {
    const s = story, r = s.r, f = s.g, m = { won: [...M.won], n: M.n, breaker: M.breaker, run: [...M.run], stats: structuredClone(M.stats) }, c = r.choice && !f.over ? { who: r.choice.who, kind: r.choice.kind, miss: !!r.choice.miss, warn: !!r.choice.warn } : null; count(m, r, s, f, frame.turn);
    const state = { b: pack(r.rerack ? rackPool(M.rule) : s.L), f, m, c, back: c?.miss ? { b: pack(before.b), on: before.f.on, free: before.f.free, hand: before.f.hand, tries: before.f.tries, full: before.f.full } : null }; netShot = { r, state }; online.act({ kind: 'shot', shot, pre: { x: w.x, z: w.z, call: before.f.call, pushing: before.f.pushing }, r, state });
  }
  // puts a table on the cloth exactly as it was sent
  function adopt(s) {
    frame = structuredClone(s.f); const L = unpack(s.b), same = L.length === table.b.length && L.every((b, i) => b.v === table.b[i].v); if (same) { L.forEach((b, i) => Object.assign(table.b[i], b)); table.begin(); } else { table = new Table(L); listen(); S.setBalls(table.b, M.rule); }
    Object.assign(M, { won: [...s.m.won], n: s.m.n, breaker: s.m.breaker, run: [...s.m.run], stats: structuredClone(s.m.stats), c: s.c, back: s.back });
  }
  function netDone() { const { r, state } = netShot, off = state.b.reduce((m, [, v, x, z, o], i) => { const b = table.b[i]; return o && b.on && b.v === v ? Math.max(m, Math.hypot(b.x - x, b.z - z)) : m; }, 0); M.off = r.rerack || r.rack || r.foul ? 0 : off; /* only colours back on their spots may differ here */ netShot = null; adopt(state); return r; }
  // o: the match, s: the table. 'new' begins it with the title and the toss, 'now' goes straight to the table as it stands
  function join(o, s, how) {
    stroke = after = rep = lag = charge = netShot = null; then = null; M = { ...o, who: 'net', title: o.kind === 'snooker' ? 'Snooker' : RULES[o.rule].name, live: false, best: null, t: 0, run: [] }; use(o.kind); scores.match = null; on = true; before = last = null; cam = 'cue'; hud.cam(cam); hud.show(true); hud.uncard(); hud.quiet(); hud.rec(false); hud.unask(); $('cue').classList.add('net'); table = new Table([]); adopt(s); dress(); dim = dim || .01; M.live = true;
    if (how !== 'new') { hud.untitle(); hud.bars(false); hud.skip(false); fx.unrack(); phaseTo('wait'); M.c ? offer(M.c) : next(); return; }
    M.live = false; hud.title(M, M.need > 1 ? `Best of ${M.need * 2 - 1}` : o.rule === 'straight' ? `First to ${o.target}` : o.kind === 'snooker' ? `${o.len} reds, one frame` : 'One rack'); hit('sting', 3); fx.rack(o.rule); hud.bars(true); hud.skip(true); phaseTo('intro'); film = { id: 'intro', t: 0 }; later(calm ? .8 : 4.2, met);
  }
  function netToss() {
    const p = frame.turn, go = () => { film = { id: '', t: 0 }; fx.flip(-1); netOpen(); }; if (!M.toss) return go(); phaseTo('toss'); film = { id: 'flip', t: 0, tails: p === 1 }; hit('coin', 2); score(); later(1.75, () => { hit('table', 1); hud.banner(`${who(p)} ${you(p) ? 'win' : 'wins'} the toss`, `${you(p) ? 'You break' : M.names[p] + ' breaks'}`, you(p) ? 'great' : '', 2200); later(1.5, go); });
  }
  function netOpen() { M.live = true; fx.rack(M.rule); fx.lift(); before = last = null; const p = frame.turn; if (M.n > 1 || !M.toss) hud.banner(M.n > 1 ? `${unit(M.rule) === 'frame' ? 'Frame' : 'Rack'} ${M.n}` : M.names.join(' v '), `${you(p) ? 'You break' : M.names[p] + ' breaks'}`, '', 2000); voice(whose(p)); next(); }
  // news from the other players waits here until the picture is ready for it
  function netStep(dt) {
    const q = online.q, rest = /^(think|over|aim|place|choose)$/.test(phase);
    if (q.length && (rest || q.length > 2)) { if (!rest || q.length > 1) { const e = q.length > 1 ? q[q.length - 2] : null; if (e) { const fresh = q.slice(0, -1).findLast(x => x.match); q.splice(0, q.length - 1); if (fresh) online.enter('now', fresh); stroke = after = rep = netShot = null; then = null; hud.bars(false); hud.rec(false); hud.skip(false); hud.unask(); hud.untitle(); fx.flip(-1); online.at = e.seq; { adopt(e.state); M.live = !frame.over; } } } return netNext(q.shift()); }
    const n = online.seen; if (phase === 'think' && n && n.n === online.at + 1 && !M.waits) { const [a, p, x, z, sx, sy, up, placing] = n.d, k = 1 - Math.exp(-11 * dt), c = table.b[0]; aim += turnTo(aim, a) * k; power += (p - power) * k; spin = [sx, sy]; raise = up; M.placing = !!placing; if (frame.hand) { c.x += (x - c.x) * k; c.z += (z - c.z) * k; } } else if (phase === 'think') M.placing = frame.hand;
    if ((phase === 'aim' || phase === 'place') && me()) { const c = table.b[0]; online.aim([aim, power, c.x, c.z, spin[0], spin[1], raise, phase === 'place' ? 1 : 0, 0]); }
  }
  function netNext(e) {
    then = null; online.at = e.seq; if (e.t === 'shot') { const c = table.b[0]; c.x = e.pre.x; c.z = e.pre.z; c.on = true; frame.call = e.pre.call ?? null; frame.pushing = !!e.pre.pushing; M.placing = M.waits = false; netShot = { r: e.r, state: e.state }; hud.hint(''); hud.quiet(); fx.pocket(calls(frame) ? frame.call ?? -1 : -1); setPower(0); stroke = { t: 1.7, from: aim, to: aim + turnTo(aim, e.shot[0]), v: e.shot[1], side: e.shot[2], top: e.shot[3], raise: e.shot[4], ai: true, exact: e.shot }; phaseTo('stroke'); film = { id: 'theirs', t: 0 }; return; }
    if (e.t === 'pick') { const { who: p, kind } = e.c, n = M.names[p], v = e.v; adopt(e.state); hud.hint(''); const t = kind === 'push' ? v ? 'plays it' : 'hands it back' : kind === 'weak' ? v ? 'plays it from here' : 'racks again' : kind === 'free' ? '' : v === 'again' ? 'makes them play again' : v === 'back' ? frame.rules === 'nepali' ? 'asks for a reshot' : 'has the balls put back' : ''; if (t) hud.banner(`${n} ${t}`, '', '', 1900); if (kind === 'weak' && !v) { fx.rack(M.rule); fx.lift(); } phaseTo('wait'); return later(t ? .9 : .1, next); }
    if (e.t === 'frame' && e.match) return online.enter('new', e); if (e.t === 'frame') { hud.uncard(); hud.bars(false); adopt(e.state); return netOpen(); }
    if (e.t === 'end') { hud.unask(); adopt(e.state); hud.banner(e.gone ? `${M.names[1 - e.by]} left the game` : `${who(e.by)} ${you(e.by) ? 'concede' : 'concedes'}`, '', '', 2200); phaseTo('wait'); later(.4, next); }
  }
  const recard = () => { if (on && net() && phase === 'over' && M.carded) card(M.carded); };

  // ---------------------------------------------------------------- replays
  function replay(back, foul = false) { if (!last) return back?.(); const s = foresee(copy(last.b), last.shot, before?.f ?? frame), T2 = new Table(copy(last.b)); strike(T2.b[0], ...last.shot); T2.begin(); const p = s.pots.find(p => p.id) , from = Math.max(0, p ? Math.min(s.t1 - .25, p.t - 1.5) : s.t1 - .5), to = foul ? Math.min(s.end, s.first ? Math.max(s.t1 + 1.1, p ? p.t + .3 : 0) : 3.4) : p ? p.t + .5 : Math.min(s.end, s.t1 + 2.5); while (T2.t < from && T2.step(T2.dt)); S.setBalls(T2.b, M.rule); rep = { foul, T: T2, s, to, p, back, acc: 0, side: Math.random() < .5 ? 1 : -1, id: (p?.id ?? s.first) || 0 }; after = null; film = { id: 'replay', t: 0 }; hud.bars(true); hud.rec(true); hud.skip(true); hud.quiet(); phaseTo('replay'); }
  function unreplay() { const b = rep?.back; rep = null; hud.bars(false); hud.rec(false); hud.skip(false); S.setBalls(table.b, M.rule); film = { id: 'chase', t: 0, cut: true }; b?.(); }
  const skip = () => { if (phase === 'replay') { click(); unreplay(); } else if (phase === 'intro') { click(); wait = 0; } };

  // ---------------------------------------------------------------- aiming
  // where the white will go: the first ball or cushion on its path
  function path() {
    const c = table.b[0], dx = Math.cos(aim), dz = Math.sin(aim); let best = 1e9, hitB = null;
    for (const b of table.b) { if (!b.id || !b.on) continue; const ex = b.x - c.x, ez = b.z - c.z, p = ex * dx + ez * dz; if (p <= 0) continue; const h = 4 * R * R - (ex * ex + ez * ez - p * p); if (h <= 0) continue; const d = p - Math.sqrt(h); if (d < best) { best = d; hitB = b; } }
    const w = wall(c.x, c.z, dx, dz); if (w < best) { best = w; hitB = null; } return { d: Math.max(0, best), ball: hitB, dx, dz };
  }
  const wall = (x, z, dx, dz) => Math.min(dx > 0 ? (A - R - x) / dx : dx < 0 ? (-A + R - x) / dx : 1e9, dz > 0 ? (B - R - z) / dz : dz < 0 ? (-B + R - z) / dz : 1e9);
  const seg = (m, x, z, a, l) => { m.visible = l > .005; m.position.x = x; m.position.z = z; m.rotation.y = -a; m.scale.x = l; };
  function marks() {
    const L = [S.line, S.out, S.tan, S.ghost, S.target], go = on && phase === 'aim' && !lag && me(); for (const m of L) m.visible = go; fx.ghost.visible = go && set.aim !== 'off'; if (!go) return;
    const c = table.b[0], p = path(), gx = c.x + p.dx * p.d, gz = c.z + p.dz * p.d, long = set.aim === 'long'; if (set.aim === 'off') { for (const m of L) m.visible = false; seg(S.line, c.x + p.dx * R * 1.3, c.z + p.dz * R * 1.3, aim, Math.min(.28, p.d)); } else { seg(S.line, c.x + p.dx * R * 1.2, c.z + p.dz * R * 1.2, aim, Math.max(0, p.d - R * 2.2)); S.ghost.position.x = gx; S.ghost.position.z = gz; fx.ghost.position.set(gx, TY + R, gz); fx.ghost.scale.setScalar(R); S.target.visible = !!p.ball; }
    let lineTo = -1; if (p.ball) { const nx = (p.ball.x - gx) / 2 / R, nz = (p.ball.z - gz) / 2 / R, k = nx * p.dx + nz * p.dz, ok = legal(frame, p.ball), a = Math.atan2(nz, nx); let bd = .5; POCKETS.forEach((q, i) => { const ex = q[3] - p.ball.x, ez = q[4] - p.ball.z, l = Math.hypot(ex, ez), off = Math.abs(turnTo(a, Math.atan2(ez, ex))); if (ex * nx + ez * nz > 0 && off < bd) { bd = off; lineTo = i; } });
      if (set.aim !== 'off') { const col = ok ? 0xffd23e : 0xff3b22; S.target.position.x = p.ball.x; S.target.position.z = p.ball.z; S.target.material.color.setHex(col); S.out.material.color.setHex(col); seg(S.out, p.ball.x + nx * R * 1.5, p.ball.z + nz * R * 1.5, a, long ? Math.min(wall(p.ball.x, p.ball.z, nx, nz), 1.6 * k + .2) : .42 * k); const sx = p.dx - nx * k, sz = p.dz - nz * k, l = Math.hypot(sx, sz); seg(S.tan, gx + sx / (l || 1) * R * 1.2, gz + sz / (l || 1) * R * 1.2, Math.atan2(sz, sx), (long ? .7 : .3) * l); } } else { S.out.visible = S.tan.visible = false; }
    if (calls(frame)) { if (!locked) frame.call = lineTo; fx.pocket(frame.call); } else fx.pocket(-1);
  }
  // how steeply the cue must point down so that it clears the cushion, the rail and any ball behind the white
  const HUMP = [[0, .0375], [.01, .0435], [.045, .0475], [.1, .051], [.17, .054]]; // the same rails on both tables
  function lift() {
    const c = white(), bx = -Math.cos(aim), bz = -Math.sin(aim), dx = Math.abs(bx) < 1e-6 ? 9 : ((bx > 0 ? A : -A) - c.x) / bx, dz = Math.abs(bz) < 1e-6 ? 9 : ((bz > 0 ? B : -B) - c.z) / bz, edge = Math.max(R * .8, Math.min(dx, dz)), lean = Math.max(.2, dx < dz ? Math.abs(bx) : Math.abs(bz)); let k = .05; const low = (stroke ? stroke.top : spin[1]) * R * .5, over = (s, h) => { if (s < 1.4) k = Math.max(k, (h + .0065 + s * .006 - R - low) / s); };
    for (const [d, h] of HUMP) over(edge + d / lean, h); for (const b of table.b) { if (b === c || !b.on) continue; const ex = b.x - c.x, ez = b.z - c.z, s = ex * bx + ez * bz, o = Math.abs(ex * bz - ez * bx); if (s > 0 && o < R + .012) over(Math.max(R, s - R * .3), 2 * R); } return Math.max(stroke ? stroke.raise ?? 0 : raise, Math.min(1.0, Math.atan(k)));
  }
  const cueAt = (x, z, a, d, sp, e) => { const px = -Math.sin(a), pz = Math.cos(a), off = -sp[0] * R * .5, up = sp[1] * R * .5, fw = -d * Math.cos(e) + up * Math.sin(e); S.cue.position.set(x + Math.cos(a) * fw - px * off, TY + R + up * Math.cos(e) + d * Math.sin(e), z + Math.sin(a) * fw - pz * off); S.cue.rotation.set(-e, -a - Math.PI / 2, 0, 'YXZ'); };
  function cuePose(dt) {
    // after the hit the cue follows through, then lifts away
    if (after) { after.t += dt; const t = after.t, k = Math.min(1, t / .16), out = Math.max(0, t - .22) / .4, e = after.e + out * out * .5; cueAt(after.x, after.z, after.a, R - (1 - (1 - k) * (1 - k)) * after.go + out * out * .35, after.sp, e); S.cue.visible = out < 1; if (out >= 1 || !on) { after = null; S.cue.visible = false; } return; }
    const go = on && (phase === 'aim' && (lag || me()) || phase === 'stroke' || phase === 'think' && net() && !M.waits && !M.placing); S.cue.visible = go; if (!go) return; const c = white(); let back = .02 + power * .3; const s = stroke;
    if (s?.ai) { s.t += dt; const e = soft(s.t / .9); aim = s.from + (s.to - s.from) * e; const w = s.t - 1, p = .06 + .05 * s.v; back = w < 0 ? .03 : w < .9 ? .03 + p * .5 * (.5 - .5 * Math.cos(w / .9 * Math.PI * 4)) : w < 1.45 ? .03 + p * (.5 - .5 * Math.cos((w - .9) / .55 * Math.PI)) : .03 + p - (w - 1.45) ** 2 * s.v * 7 - (w - 1.45) * .2; if (w > 1.45 && back <= .002) return strikeNow(); }
    else if (s) { s.u = (s.u ?? 0) + dt; s.b0 ??= .02 + s.p * .3; back = s.b0 - s.b0 * Math.min(1, s.u / clamp(2.2 * s.b0 / s.v, .03, .16)) ** 2; if (back <= .002) return strikeNow(); }
    const to = lift(); el += (to - el) * (1 - Math.exp(-(to > el ? 26 : 9) * dt)); const sp = s ? [s.side, s.top] : spin; cueAt(c.x, c.z, aim, R * Math.sqrt(1 - .25 * (sp[0] ** 2 + sp[1] ** 2)) + back, sp, el);
  }

  // ---------------------------------------------------------------- the cameras
  const V = { eye: [0, 1.6, 2], look: [0, TY, 0], fov: 58, near: .05, ease: 6, top: false, key: 'q', cut: false }, eyeOn = { x: 0, z: 0, d: 1.5, id: 0 }; let camAim = 0, sideZ = 1, was = '';
  // after the hit the camera goes with the ball that was shot at: to its pocket, or until it stops
  function chase(dt, from) {
    const t = table.b.find(b => b.id === table.first && b.id) ?? table.b[0], q = eyeOn; if (q.id !== t.id) { q.id = t.id; q.mix = 0; } const pk = !t.on && POCKETS[t.pocket], x = pk ? pk[0] : t.x, z = pk ? pk[1] : t.z; q.mix = Math.min(1, (q.mix ?? 1) + dt * 2.6); const k = t.id ? 1 - Math.exp(-(3 + 22 * q.mix) * dt) : 1; q.x += (x - q.x) * k; q.z += (z - q.z) * k;
    let n = 0; for (const b of table.b) if (b.on && b.move) n++; q.d = damp(q.d, n > 4 ? 2.0 : 1.45, 2, dt); if (t.id && Math.hypot(t.vx, t.vz) > .25) camAim += turnTo(camAim, Math.atan2(q.z - from.z, q.x - from.x)) * (1 - Math.exp(-2.2 * dt)); return q;
  }
  // which camera a rolling shot is on, worked out from what is about to happen
  function shotCam() {
    const s = story, t = table.t; if (lag) return 'lag'; if (!s || set.film === 'off') return 'chase'; if (s.brk) return s.first && pool() ? t < s.t1 + 1.5 ? 'rack' : 'high' : 'chase';
    const near = s.good && (s.key || set.film === 'full') && s.pot; if (near && s.pot.t > .5) { if (t > Math.max(s.t1 + .12, s.pot.t - .85) && t < s.pot.t + .6) return 'pocket'; if (t >= s.pot.t + .6) return 'high'; } return 'chase';
  }
  // the clock slows down at the moments worth seeing
  const pace = () => { const s = story, t = table.t; if (lag || !s || set.film === 'off') return 1; if (s.brk && pool()) return t > s.t1 - .05 && t < s.t1 + .22 ? .2 : 1; const id = shotCam(); return id === 'pocket' && t > s.pot.t - .3 && t < s.pot.t + .12 ? .35 : 1; };
  const atPocket = (i, b) => { const p = POCKETS[i], l = Math.hypot(p[0], p[1] * 1.3), nx = Math.abs(p[0]) < .1 ? .25 : p[0] / l, nz = p[1] * 1.3 / l, k = .5; V.eye = [p[0] + nx * k, TY + .3, p[1] + nz * k]; V.look = [p[0] + (b.x - p[0]) * .3, TY - .01, p[1] + (b.z - p[1]) * .3]; V.fov = 44; };
  function view(dt, tall, from) {
    film.t += dt; V.fov = tall ? 68 : 58; V.near = .05; V.top = false; V.ease = 6; let key = 'cue', cut = false; const c = white(), t = film.t, ks = A / 1.7845, wide = tall ? 1.45 : 1;
    if (phase === 'intro') { const d = t / 5.6; V.ease = 1e4; if (d < .5) { const e = soft(d * 2); V.eye = [-A * .55 + A * .75 * e, TY + .2 + .1 * e, (B + .36) * (tall ? 1.15 : 1)]; V.look = [A * .55, TY + .02, 0]; V.fov = tall ? 62 : 40; key = 'i1'; } else { const a = -2.5 + 1.0 * soft(d * 2 - 1), r = (A + .95) * (tall ? 1.15 : 1); V.eye = [Math.cos(a) * r, TY + .82, -Math.sin(a) * r * .72]; V.look = [.15, TY - .05, 0]; V.fov = tall ? 70 : 46; key = 'i2'; } cut = true; }
    else if (phase === 'toss' || film.id === 'flip' && phase !== 'aim') { V.eye = [-.1, TY + .5, .95 * (tall ? 1.1 : 1)]; V.look = [0, TY + (film.id === 'flip' && t < 1.6 ? .26 : .2), 0]; V.fov = tall ? 56 : 42; key = 'toss'; if (film.id === 'flip') fx.flip(t / 1.6, film.tails); else fx.coin.rotation.set(1.3, Math.PI / 2, 0), fx.coin.rotation.x += Math.sin(time * 1.3) * .1, fx.coin.position.set(0, TY + .26, 0); cut = was === 'i2'; }
    else if (lag) { V.eye = [-A - .85 * (tall ? 1.3 : 1), TY + .95, 0]; V.look = [-A * .25, TY - .1, 0]; V.fov = tall ? 62 : 46; key = 'lag'; }
    else if (phase === 'replay' && rep) { const b = rep.T.b[rep.id] ?? rep.T.b[0], k = clamp(rep.T.t / rep.to, 0, 1); if (rep.foul) { const w = rep.T.b[0], q = b.on ? b : w, mx = (w.x + q.x) / 2, mz = (w.z + q.z) / 2, s = Math.hypot(w.x - q.x, w.z - q.z); V.eye = [mx - .55, TY + .78 + Math.min(.5, s * .55), mz + (mz > 0 ? -.3 : .3)]; V.look = [mx, TY, mz]; V.fov = tall ? 66 : 46; V.ease = 5; key = 'rf'; } else if (rep.p && (rep.side > 0 || rep.T.t > rep.p.t - .5)) { atPocket(rep.p.pocket, b); V.fov = tall ? 54 : 38; key = 'r1'; } else { const q = b.on ? b : { x: POCKETS[b.pocket]?.[0] ?? b.x, z: POCKETS[b.pocket]?.[1] ?? b.z }, z = (q.z > 0 ? -1 : 1) * (B + .42); V.eye = [clamp(q.x * .75 - .35, -A, A), TY + .28 + .1 * k, z]; V.look = [q.x, TY + .01, q.z]; V.fov = tall ? 50 : 34; V.ease = 9; key = 'r2'; } cut = true; }
    else if (phase === 'over') { const a = -2.3 + t * .1, r = (A + 1.0) * (tall ? 1.2 : 1); V.eye = [Math.cos(a) * r, TY + .8, -Math.sin(a) * r * .75]; V.look = [0, TY - .1, 0]; V.fov = tall ? 66 : 48; key = 'over'; }
    else if ((cam === 'above' || phase === 'place') && phase !== 'roll' && phase !== 'wait') {
      const f = V.fov, tn = Math.tan(f / 2 * Math.PI / 180), h = ks * (tall ? 2.3 / tn : Math.max(1.16 / tn, 2.35 / tn / (innerWidth / innerHeight))), nearD = phase === 'place' && cam !== 'above' && (!pool() || frame.kitchen); V.top = true; V.ease = 7;
      if (nearD) { const px = pool() ? -A * .62 : BAULK - .1, hh = tall ? 1.32 : pool() ? 1.3 : 1.05; V.eye = [px, TY + hh, 0]; V.look = [px + .001, TY, 0]; } else { const g = tall ? 1.24 : 1.14, ox = tall ? .1 : 0, oz = tall ? .16 : -.03; V.eye = [ox, TY + h * g, oz]; V.look = [ox, TY, oz]; V.near = Math.max(.05, h * g - 1); } key = 'top' + (tall ? 'T' : 't') + (nearD ? 'd' : '');
    } else if (phase === 'think' && cam !== 'stand') { if (film.t <= dt * 1.5) sideZ = c.z > 0 ? -1 : 1; const a = aim + sideZ * (1.0 + Math.sin(time * .22) * .12), d = 1.35 * wide; V.eye = [c.x - Math.cos(a) * d, TY + .52, c.z - Math.sin(a) * d]; V.look = [c.x + Math.cos(aim) * .45, TY, c.z + Math.sin(aim) * .45]; V.fov = tall ? 62 : 48; V.ease = 2.6; key = 'think'; camAim = aim; }
    else if ((phase === 'aim' || phase === 'think') && cam === 'stand') { const r = stand.d * (tall ? 1.25 : 1); V.eye = [Math.cos(stand.a) * Math.cos(stand.e) * r, TY + Math.sin(stand.e) * r, Math.sin(stand.a) * Math.cos(stand.e) * r]; V.look = [0, TY, 0]; V.ease = 9; key = 'stand'; }
    else { const roll = phase === 'roll' || phase === 'wait' || phase === 'choose', id = phase === 'roll' ? shotCam() : roll ? was === 'pocket' ? 'high' : was || 'chase' : 'cue';
      if (id === 'rack') { V.eye = [A * .5 - .62, TY + .24, (B + .2) * (tall ? 1.3 : 1)]; V.look = [A * .5 + .12, TY + .02, 0]; V.fov = tall ? 64 : 46; cut = was !== 'rack'; key = 'rack'; V.ease = 12; }
      else if (id === 'high') { const s = c.z > 0 ? 1 : -1; if (was !== 'high') sideZ = s; V.eye = [clamp(c.x * .4, -.8, .8) - .5, 1.84, sideZ * (B + (pool() ? .75 : .85)) * (tall ? 1.25 : 1)]; V.look = [clamp(c.x * .7, -A * .6, A * .6), TY - .05, c.z * .4]; V.fov = tall ? 70 : 54; cut = was === 'pocket' || was === 'rack'; key = 'high'; V.ease = 3; }
      else if (id === 'pocket') { const b = table.b[story.pot.id]; atPocket(story.pot.pocket, b); if (tall) V.fov = 58; cut = was !== 'pocket'; key = 'pocket'; V.ease = 9; }
      else { let tx = c.x, tz = c.z, d = (tall ? 1.05 : .92) * zoom, e = Math.max(tilt, el > .08 ? Math.min(.9, el) + .2 : 0), ah = .35; if (roll) { const q = chase(dt, from); tx = q.x; tz = q.z; d = q.d; e = Math.max(.44, tilt); V.ease = 3.4; ah = .06; } else { V.ease = film.id === 'theirs' ? 4 : 11; camAim = aim; } V.eye = [tx - Math.cos(camAim) * d * Math.cos(e), TY + R + d * Math.sin(e), tz - Math.sin(camAim) * d * Math.cos(e)]; V.look = [tx + Math.cos(camAim) * ah, TY + .05, tz + Math.sin(camAim) * ah]; V.fov = tall ? 68 : 52; key = 'cue'; if (film.cut) { cut = true; film.cut = false; } }
      if (roll && phase === 'roll') was = id; else if (!roll) was = ''; }
    if (phase === 'intro' || phase === 'toss') was = key; if (!V.top) { V.eye[0] = clamp(V.eye[0], -SIZE.x + .35, SIZE.x - .35); V.eye[2] = clamp(V.eye[2], -SIZE.z + .25, SIZE.z - .25); V.eye[1] = clamp(V.eye[1], TY + .12, 1.86); } V.cut = cut && key !== V.key || cut && key === 'i1' && t <= dt * 1.5; V.key = key; return V;
  }

  // ---------------------------------------------------------------- every frame
  function step(dt) {
    time += dt; const want = on && set.room === 'dim' ? 1 : 0; if (Math.abs(dim - want) > .002) { dim = damp(dim, want, 2.6, dt); if (Math.abs(dim - want) <= .002) dim = want; S.stage(dim); fx.light(dim); } fx.step(dt, time); if (!on) { cuePose(dt); return; } const quick = hurry && M.who === 'rival' && !me() && /think|stroke|roll|wait/.test(phase) ? 2.6 : 1; dt *= quick; if (net()) netStep(dt);
    if (then) { wait -= dt; if (wait <= 0 && !hud.open) { const f = then; then = null; f(); } } if (M.live && M.rule === 'speed' && frame.broken && !frame.over && phase !== 'replay') { frameT += dt; score(); } M.t += dt;
    if (charge !== null) { charge += dt * .8; const c = charge % 2; setPower(c > 1 ? 2 - c : c); } const h = (fine || (held.left ? -1 : 0) + (held.right ? 1 : 0)) * (held.shift ? .25 : 1); if (phase === 'aim' && !lag && me()) { hold = h ? hold + dt : 0; if (h) aim += h * dt * Math.min(.5, .03 + hold * hold * .35); if (held.up) tilt = clamp(tilt + dt * .7, .1, 1.15); if (held.down) tilt = clamp(tilt - dt * .7, .1, 1.15); const sx = (held.l ? 1 : 0) - (held.j ? 1 : 0), sy = (held.i ? 1 : 0) - (held.k ? 1 : 0); if (sx || sy) putSpin(spin[0] + sx * dt * 1.2, spin[1] + sy * dt * 1.2); }
    if (phase === 'roll') { acc = Math.min(acc + dt * pace(), .1); while (acc > 0) { const d = table.dt; if (!table.step(d)) { acc = 0; phaseTo('wait'); later(table.potted.length ? .6 : .35, done); break; } acc -= d; } }
    if (phase === 'replay' && rep) { const t = rep.T.t, slow = rep.foul ? Math.abs(t - rep.s.t1) < .22 && rep.s.first ? .22 : .6 : rep.p && t > rep.p.t - .35 ? .3 : .62; rep.acc = Math.min(rep.acc + dt * slow, .1); while (rep.acc > 0) { const d = rep.T.dt; if (!rep.T.step(d) || rep.T.t > rep.to) return unreplay(); rep.acc -= d; } }
    cuePose(dt); marks();
  }
  const draw = dt => { if (glide && !rep) { glide.t += dt * 1.6; const k = Math.min(1, glide.t), e = k * k * (3 - 2 * k); S.drawBalls(table.b.map((b, i) => { const w = glide.was[i]; return w && w[2] && b.on ? { ...b, x: w[0] + (b.x - w[0]) * e, z: w[1] + (b.z - w[1]) * e } : b; }), dt, 0); if (k >= 1) glide = null; return; } const T = rep ? rep.T : table, k = rep ? .5 : phase === 'roll' ? pace() : 1; S.drawBalls(T.b, dt * k, rep ? rep.acc : phase === 'roll' ? acc : 0); };

  // ---------------------------------------------------------------- hands on: pointer and keys
  const held = {}, putSpin = (x, y) => { const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (l < .07) x = y = 0; spin = [x, y]; hud.spin(x, y); }, ready_ = () => phase === 'aim' && (lag || me()), watching = () => net() && phase === 'think';
  function place(p) { let [x, z] = p; const c = table.b[0]; if (pool()) { x = clamp(x, -A + R + .002, frame.kitchen ? -A / 2 : A - R - .002); z = clamp(z, -B + R + .002, B - R - .002); } else { x = Math.min(x, BAULK); const dx = x - BAULK, d = Math.hypot(dx, z); if (d > D) { x = BAULK + dx / d * D; z = z / d * D; } } if (clear(x, z)) { c.x = x; c.z = z; } }
  const input = {
    down(e, p, at) { if (phase === 'replay' || phase === 'intro') return skip(); if (M.who === 'rival' && !me() && phase !== 'aim') hurry = true; if (phase === 'place' && at) place(at); if (e.button === 2 && ready_()) { p.cue = { y: 0, peak: 0, t: performance.now(), v: 0 }; charge = null; } },
    move(e, p, others, at) {
      const dx = e.clientX - p.x, dy = e.clientY - p.y; if (phase === 'place') { if (at) place(at); return; }
      // the cue in your hand: pull back, then push through the ball. How far back and how fast you push both count
      if (p.cue) { const q = p.cue, now = performance.now(), ms = Math.max(4, now - q.t); q.t = now; q.v = q.v * .5 + (-dy / ms) * .5; q.y = clamp(q.y + dy / Math.min(360, innerHeight * .42), -.02, 1); q.peak = Math.max(q.peak * .998, q.y); if (ready_()) { if (q.y <= .004 && q.peak > .05 && q.v > .1) { setPower(clamp(q.peak * (.5 + .5 * Math.min(1, q.v / 1.5)), .03, 1)); p.cue = null; shoot(true); } else setPower(Math.max(0, q.y)); } return; }
      if (others.length) { const o = others[0], a = Math.hypot(p.x - o.x, p.y - o.y), b = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (a > 20) input.zoom(a / b); return; } if (!(ready_() || watching() && cam === 'stand') || lag || e.buttons === 2) return;
      if (cam === 'stand') { stand.a += dx * .005; stand.e = clamp(stand.e + dy * .004, .12, 1.2); } else if (cam === 'above') { const c = table.b[0]; if (at && p.far > 5 && Math.hypot(at[0] - c.x, at[1] - c.z) > .06) aim = Math.atan2(at[1] - c.z, at[0] - c.x); } else { const v = Math.abs(dx); aim += dx * (v < 2 ? .0009 : v < 7 ? .0022 : .0046) * (e.pointerType === 'mouse' ? .8 : 1) * (e.shiftKey ? .3 : 1); tilt = clamp(tilt + dy * .004, .1, 1.15); } },
    up(e, p, at) { hurry = false; if (p.cue) { setPower(0); return; } if (!ready_() || lag || p.far > 7 || !at) return; // a tap: on a pocket it calls it, on a ball it turns the cue to it
      const k = POCKETS.findIndex(q => Math.hypot(q[0] - at[0], q[1] - at[1]) < .13); if (k >= 0 && calls(frame)) { frame.call = k; locked = true; click(); return; } const c = table.b[0], b = table.b.filter(b => b.id && b.on).map(b => [Math.hypot(b.x - at[0], b.z - at[1]), b]).sort((a, b) => a[0] - b[0])[0]; if (b && b[0] < R * (touch ? 3 : 2)) { aim = Math.atan2(b[1].z - c.z, b[1].x - c.x); click(); } },
    zoom(k) { if (cam === 'stand') stand.d = clamp(stand.d * k, 1.1, 3.6); else zoom = clamp(zoom * k, .55, 2); },
    key(e, dn) { const k = e.key.toLowerCase(), K = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', shift: 'shift', i: 'i', j: 'j', k: 'k', l: 'l' }[k]; if (K) held[K] = dn;
      if (!dn) { if (k === ' ') { hurry = false; if (charge !== null) { charge = null; shoot(); } } return; } if (k === 'escape') { if (hud.open) hud.shut(); else if (!$('q-spinbox').hidden) show('q-spinbox', false); else if (phase === 'replay' || phase === 'intro') skip(); else pause(); return; } if (hud.open || /button|input/i.test(e.target.tagName) && (k === ' ' || k === 'enter')) return;
      if (k === ' ') { e.preventDefault(); if (e.repeat) return; if (phase === 'replay' || phase === 'intro') return skip(); if (phase === 'place') return $('q-place').click(); if (ready_()) { if (charge === null) charge = 0; } else if (phase !== 'over') hurry = true; } if (k === 'enter' && phase === 'place') $('q-place').click(); if (k === '1') look('cue'); if (k === '2') look('above'); if (k === '3') look('stand'); if (k === 'v') look({ cue: 'above', above: 'stand', stand: 'cue' }[cam]); if (k === 'r') rewatch(); if (k === 'c') putSpin(0, 0); },
    blur() { for (const k in held) held[k] = false; charge = null; hurry = false; },
  };
  const look = id => { if (phase !== 'aim' && phase !== 'place' && !watching()) return; cam = id; hud.cam(id); if (id === 'stand') { stand.a = aim + Math.PI + .25; stand.e = .48; } click(); };
  const keep = (id, v) => { set[id] = v; try { localStorage.setItem(KEEP, JSON.stringify(set)); } catch {} if (id === 'cloth' || id === 'cue') dress(); if (id === 'sound') sound(v === 'on'); if (id === 'speed') ctx.speed(v === 'on'); if (id === 'music') ctx.music(v === 'on'); if (id === 'ref') v === 'on' ? voice('quiet') : hush(); };
  const settings = (back = hud.unset) => hud.settings(SETTINGS, id => id === 'cloth' ? set.cloth || (game === 'pool' ? 'blue' : 'green') : id === 'music' ? ctx.music() ? 'on' : 'off' : set[id], keep, () => { hud.unset(); back(); });
  // the menu in a match: only what can be done right now
  const mine = () => phase === 'aim' && !lag && me(), rewatch = () => { if (!mine() || !last) return; const a = aim, f = { ...film }; replay(() => { aim = a; film = f; phaseTo('aim'); score(); }); };
  function pause() {
    const L = [['Back to the game', hud.unset]]; if (mine() && last) L.push(['Watch the last shot again', () => { hud.unset(); rewatch(); }]); if (mine() && M.who === 'solo' && M.rule !== 'speed' && before) L.push(['Take the shot back', () => { hud.unset(); undo(); }]); L.push(['Settings', () => settings(pause)], ['How to play', () => hud.how(pause)]); if (!pool()) L.push([`Rules: ${(HOUSE[frame?.rules] ?? HOUSE.world).name}`, () => hud.rules(HOUSE[frame?.rules] ?? HOUSE.world, pause)]);
    if (net()) L.push(...online.extras());
    if (M?.live && M.who !== 'solo' && /aim|place|choose/.test(phase) && me()) L.push([M.kind === 'snooker' ? 'Concede the frame' : 'Concede the rack', () => { hud.unset(); hud.unask(); if (net()) return online.act({ kind: 'concede' }); const p = frame.turn; frame.over = true; frame.win = 1 - p; if (!pool()) frame.score = p ? [Math.max(frame.score[0], frame.score[1] + 1), frame.score[1]] : [frame.score[0], Math.max(frame.score[1], frame.score[0] + 1)]; finish(); }]);
    L.push(['Leave the table', net() && M.live && M.seat >= 0 ? () => hud.pause([['Stay', hud.unset], ['Leave', leave]], 'Leave this game? The link brings you back, but they can take the win.') : leave]); hud.pause(L);
  }
  $('q-set').onclick = () => { click(); pause(); }; $('q-shut').onclick = () => hud.shut(); $('q-panel').onclick = e => { if (e.target === $('q-panel')) hud.shut(); };
  $('q-skip').onclick = skip; $('q-place').onclick = () => { if (phase !== 'place') return; click(); ready(); };
  $('q-push').onclick = () => { frame.pushing = !frame.pushing; click(); tools(); hud.hint(frame.pushing ? 'Push out: hit the white anywhere. They choose who plays next' : ''); score(); };
  const undo = () => { if (phase !== 'aim' || !before) return; table = new Table(copy(before.b)); listen(); frame = before.f; M.run = before.run; aim = before.aim; const a = aim; before = null; last = null; S.setBalls(table.b, M.rule); phaseTo('aim'); aim = a; score(); };
  $('q-cam').onclick = () => look({ cue: 'above', above: 'stand', stand: 'cue' }[cam]);
  for (const b of $('q-fine').children) { const stop = () => { fine = 0; }; b.addEventListener('pointerdown', () => { fine = +b.dataset.d; if (ready_() && !lag) aim += fine * .0006; }); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(n, stop); }
  { const pw = $('q-power'); let y0 = null; const at = e => clamp((e.clientY - y0) / (pw.clientHeight - 62), 0, 1); pw.addEventListener('pointerdown', e => { if (!ready_()) return; y0 = e.clientY; pw.setPointerCapture(e.pointerId); }); pw.addEventListener('pointermove', e => { if (y0 !== null) setPower(at(e)); }); pw.addEventListener('pointerup', () => { if (y0 !== null) { y0 = null; shoot(); } }); pw.addEventListener('pointercancel', () => { y0 = null; setPower(0); }); }
  // the ball in the corner: press it for a big one, or drag on it with a mouse to set the spin straight away
  const box = () => { if (!ready_() || lag) return; click(); show('q-spinbox', true); hud.spin(...spin); hud.raise(raise); }, onBall = e => { const q = e.currentTarget.getBoundingClientRect(), r = q.width * .37; putSpin((e.clientX - q.left - q.width / 2) / r, -(e.clientY - q.top - q.height / 2) / r); };
  { const f = $('q-spin'); let d = null; f.addEventListener('pointerdown', e => { if (!ready_() || lag) return; d = { x: e.clientX, y: e.clientY, drag: false }; if (e.pointerType === 'mouse') f.setPointerCapture(e.pointerId); }); f.addEventListener('pointermove', e => { if (!d || !f.hasPointerCapture?.(e.pointerId)) return; if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) d.drag = true; if (d.drag) onBall(e); }); f.onclick = () => { const was = d?.drag; d = null; if (!was) box(); }; }
  { const f = $('q-face'); f.addEventListener('pointerdown', e => { f.setPointerCapture(e.pointerId); onBall(e); }); f.addEventListener('pointermove', e => { if (f.hasPointerCapture?.(e.pointerId)) onBall(e); }); $('q-sok').onclick = () => { click(); show('q-spinbox', false); }; $('q-spinbox').onclick = e => { if (e.target === $('q-spinbox')) show('q-spinbox', false); }; $('q-zero').onclick = () => { putSpin(0, 0); raise = 0; hud.raise(0); }; }
  $('q-raise').oninput = e => { if (!ready_() || lag) { hud.raise(raise); return; } raise = +e.target.value / 57.3; hud.raise(raise); };
  dress(); hud.power(0); sound(set.sound === 'on'); ctx.speed(set.speed === 'on');
  return { begin, join, recard, get net() { return on && net(); }, get names() { return M?.names; }, rename(names) { if (!net()) return; M.names = names; score(); }, end, step, draw, view, input, skip, settings, umpire: (...k) => { if (set.ref === 'on') call('referee', k.map(String), { duck: ctx.duck }); }, hush, rules: (k, back) => hud.rules(HOUSE[k] ?? HOUSE.world, () => { hud.unset(); back(); }), get open() { return hud.open; }, shut: () => hud.shut(), get on() { return on; }, get table() { return table; }, retable(kind) { use(kind); M = null; table = new Table(kind === 'pool' ? rackPool() : rack(15)); listen(); S.setBalls(table.b); dress(); }, get state() { return { phase, frame, table, aim, power, M, film, cam, story, set, lag, view: V.key, was }; }, test: { aim: a => { aim = a; }, power: setPower, shoot, spin: putSpin, raise: a => { raise = a; }, next, get frame() { return frame; }, get off() { return M?.off; }, pick: v => { const b = [...$('q-ask').querySelectorAll('button')]; b[v]?.click(); } } };
}
