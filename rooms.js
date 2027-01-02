// Online pool and snooker: one room for each invite link. The room keeps the table as it stands, passes every shot on, and sleeps in between.
// The shot itself is worked out on the players' own devices, which all get the same answer (see physics.js), so nothing here has to run while balls roll.
import { DurableObject } from 'cloudflare:workers';
import { options, racked, winner, giveUp, FACES, GAMES } from './batcave/js/match.js';

const DAY = 86400e3, MOST = 20, AWAY = 45e3, LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const CODE = /^[A-HJ-NP-Z2-9]{8}$/, newCode = () => [...crypto.getRandomValues(new Uint8Array(8))].map(n => LETTERS[n % 32]).join('');
const num = v => typeof v === 'number' && Number.isFinite(v), pair2 = a => Array.isArray(a) && a.length === 2 && a.every(num);
// is this a table that could be drawn? It came from a player's device, so it is checked before anybody else gets it
const sound = (s, old) => !!s && Array.isArray(s.b) && s.b.length === old.b.length && s.b.every((b, i) => Array.isArray(b) && b.length === 6 && b.every(num) && b[0] === i && Math.abs(b[2]) < 3 && Math.abs(b[3]) < 3) && !!s.f && (s.f.turn === 0 || s.f.turn === 1) && pair2(s.f.score) && typeof s.f.over === 'boolean' && s.f.rule === old.f.rule && s.f.kind === old.f.kind && !!s.m && Array.isArray(s.m.run) && s.m.run.length < 200 && Array.isArray(s.m.stats) && s.m.stats.length === 2 && (s.c === null || s.c?.who === 0 || s.c?.who === 1);

export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.r = undefined; this.busy = new WeakMap(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); } // pings are answered without waking the room
  async load() { return this.r === undefined ? (this.r = await this.ctx.storage.get('room') ?? null) : this.r; }
  async save() { this.r.used = Date.now(); await this.ctx.storage.put('room', this.r); }

  async make(code, o, by) {
    if (await this.load()) return false; const now = Date.now();
    this.r = { code, by, o: options(o), made: now, used: now, seq: 0, phase: 'wait', next: 1, people: [], seats: [], line: [], ready: [], host: 0, winner: 0, games: 0, state: null, last: null };
    await this.save(); await this.ctx.storage.setAlarm(now + DAY); return true;
  }
  async info() { const r = await this.load(); return r && { game: r.o.rule, name: GAMES[r.o.rule], kind: r.o.kind, host: r.people.find(p => p.p === r.host)?.name ?? r.by, phase: r.phase }; }
  async alarm() { const r = await this.load(); if (r && Date.now() - r.used < DAY - 1000) return this.ctx.storage.setAlarm(r.used + DAY); for (const ws of this.ctx.getWebSockets()) ws.close(4004, 'ended'); this.r = null; await this.ctx.storage.deleteAll(); }

  async fetch() {
    if (!await this.load()) return new Response('No such game', { status: 404 }); if (this.ctx.getWebSockets().length >= MOST + 6) return new Response('Full', { status: 429 });
    const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b); return new Response(null, { status: 101, webSocket: a });
  }
  // ---------------------------------------------------------------- who is here
  sockets() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && w.deserializeAttachment()?.p); }
  on(p) { return this.sockets().some(w => w.deserializeAttachment().p === p); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  all(m, but) { const t = JSON.stringify(m); for (const w of this.sockets()) if (w !== but) try { w.send(t); } catch {} }
  view() { const r = this.r, here = new Set(this.sockets().map(w => w.deserializeAttachment().p)); return { t: 'room', code: r.code, o: r.o, phase: r.phase, seq: r.seq, host: r.host, people: r.people.map(p => ({ p: p.p, name: p.name, on: here.has(p.p), wins: p.wins, gone: here.has(p.p) ? 0 : Math.max(0, Date.now() - p.gone) })), seats: r.seats, pair: this.pair(), ready: r.ready, winner: r.winner, games: r.games }; }
  tell() { this.all(this.view()); }
  // who plays next: the winner stays on and meets the first in the line. Before the first game the host is always one of the two
  pair() { const r = this.r, L = [r.phase === 'wait' ? r.host : r.winner, ...r.line].filter((p, i, a) => p && a.indexOf(p) === i && this.on(p)); return L.slice(0, 2); }
  async begin() {
    const r = this.r, two = this.pair(); if (r.phase === 'play' || two.length < 2) return false; if (!(r.phase === 'wait' && two.includes(r.host)) && !two.every(p => r.ready.includes(p))) return false;
    const toss = !r.games, first = toss ? crypto.getRandomValues(new Uint8Array(1))[0] & 1 : 1; r.seats = two; r.line = r.line.filter(p => !two.includes(p)); r.ready = []; r.phase = 'play'; r.games++; r.state = racked(r.o, first); r.seq++;
    r.last = { t: 'frame', seq: r.seq, match: true, toss, seats: r.seats, state: r.state }; await this.save(); this.tell(); this.all(r.last); return true;
  }
  close2(w) { const r = this.r, [won, lost] = [r.seats[w], r.seats[1 - w]]; r.phase = 'over'; r.winner = won; r.ready = []; r.people.find(p => p.p === won).wins++; r.line = [...r.line.filter(p => p !== won && p !== lost), lost]; }

  // ---------------------------------------------------------------- what the players send
  // eighteen messages a second is more than any real player sends
  calm(ws) { const now = Date.now(), b = this.busy.get(ws) ?? { t: now, n: 0, bad: 0 }; if (now - b.t > 1000) { b.t = now; b.n = 0; } b.n++; this.busy.set(ws, b); if (b.n > 18 && ++b.bad > 60) ws.close(4008, 'too fast'); return b.n <= 18; }
  async webSocketMessage(ws, text) {
    if (typeof text !== 'string' || text.length > 24000 || !this.calm(ws)) return; let m; try { m = JSON.parse(text); } catch { return; } const r = await this.load(); if (!r) return ws.close(4004, 'ended'); if (!m || typeof m !== 'object') return;
    if (m.t === 'hello') return this.hello(ws, m); const p = ws.deserializeAttachment()?.p; if (!p) return; const seat = r.phase === 'wait' ? -1 : r.seats.indexOf(p);
    if (m.t === 'aim') { if (r.phase === 'play' && seat >= 0 && Array.isArray(m.d) && m.d.length === 9 && m.d.every(num)) this.all({ t: 'aim', s: seat, d: m.d }, ws); return; }
    if (m.t === 'say') { if (FACES.includes(m.e)) this.all({ t: 'say', p, e: m.e }, ws); return; }
    if (m.t === 'ready') { if (r.phase !== 'play' && this.pair().includes(p) && !r.ready.includes(p)) { r.ready.push(p); if (!await this.begin()) { await this.save(); this.tell(); } } return; }
    if (m.t === 'act') return this.act(ws, m, seat);
    if (m.t === 'bye') { ws.serializeAttachment({}); await this.away(p, true); ws.close(1000, 'bye'); }
  }
  async hello(ws, m) {
    const r = this.r, id = String(m.id).slice(0, 64), tab = String(m.tab).slice(0, 64), now = Date.now(); let who = r.people.find(p => p.id === id), fresh = null;
    if (who) for (const w of this.sockets()) { const a = w.deserializeAttachment(); if (a.p !== who.p || w === ws) continue; const heard = this.ctx.getWebSocketAutoResponseTimestamp(w)?.getTime() ?? a.at; if (a.tab === tab || now - heard > 50e3) { w.serializeAttachment({}); w.close(4001, 'opened again'); } else { who = null; fresh = crypto.randomUUID(); break; } } // the same link in a second tab is a second person
    if (!who) {
      const [name, why] = roomName(m.name); if (!name) return this.send(ws, { t: 'no', why }); if (r.people.length >= MOST) { r.people = r.people.filter(p => r.seats.includes(p.p) || p.p === r.host || this.on(p.p)); r.line = r.line.filter(p => r.people.some(q => q.p === p)); if (r.people.length >= MOST) return this.send(ws, { t: 'no', why: 'This room is full.' }); }
      let n = name, k = 2; while (r.people.some(p => p.name.toLowerCase() === n.toLowerCase())) n = `${name.slice(0, 12)} ${k++}`; who = { p: r.next++, id: fresh ?? id, name: n, wins: 0, gone: 0 }; r.people.push(who); r.host ||= who.p; r.line.push(who.p);
    }
    ws.serializeAttachment({ p: who.p, tab, at: now }); who.gone = 0; who.left = false; await this.save(); 
    this.send(ws, { t: 'welcome', p: who.p, id: who.id, room: this.view(), state: r.state, last: r.last }); this.tell(); if (r.phase === 'wait') await this.begin();
  }
  async act(ws, m, seat) {
    const r = this.r, s = r.state, no = () => this.send(ws, { t: 'sync', room: this.view(), state: r.state }); if (r.phase !== 'play' || seat < 0) return no(); if (m.n === r.seq && r.last?.by === seat && r.last.kind === m.kind) return this.send(ws, { t: 'ok', seq: r.seq }); // sent twice after a lost connection
    if (m.n !== r.seq + 1) return no(); const over = s.f.over, turn = s.c ? s.c.who : s.f.turn; let e;
    if (m.kind === 'shot') { if (over || s.c || turn !== seat || !sound(m.state, s) || !Array.isArray(m.shot) || m.shot.length !== 5 || !m.shot.every(num) || !m.pre || !num(m.pre.x) || !num(m.pre.z) || !m.r || !Array.isArray(m.r.potted)) return no(); e = { shot: m.shot, pre: m.pre, r: m.r }; r.state = { ...m.state, m: { ...m.state.m, won: s.m.won, n: s.m.n, breaker: s.m.breaker } }; }
    else if (m.kind === 'pick') { if (over || !s.c || turn !== seat || !sound(m.state, s)) return no(); e = { c: s.c, v: m.v }; r.state = { ...m.state, m: { ...m.state.m, won: s.m.won, n: s.m.n } }; }
    else if (m.kind === 'next') { if (!over) return no(); const won = [...s.m.won]; won[winner(s.f)]++; r.state = racked(r.o, 1 - s.m.breaker, { ...s.m, won }); e = { t: 'frame' }; }
    else if (m.kind === 'concede') { if (over) return no(); giveUp(s.f, seat); s.c = null; e = { t: 'end' }; }
    else if (m.kind === 'claim') { const them = r.people.find(p => p.p === r.seats[1 - seat]); if (over && winner(s.f) === 1 - seat && s.m.won[1 - seat] + 1 >= r.o.need || this.on(them.p) || !them.left && Date.now() - them.gone < AWAY) return no(); giveUp(s.f, 1 - seat); s.m.won[seat] = r.o.need - 1; s.c = null; e = { t: 'end', gone: true }; }
    else return no();
    r.seq++; r.last = { t: m.kind, kind: m.kind, seq: r.seq, by: seat, ...e, state: r.state }; if (r.state.f.over) { const w = winner(r.state.f); if (r.state.m.won[w] + 1 >= r.o.need) this.close2(w); }
    await this.save(); if (m.kind === 'shot' || m.kind === 'pick') { this.send(ws, { t: 'ok', seq: r.seq }); this.all(r.last, ws); } else this.all(r.last); if (r.phase === 'over') this.tell();
  }
  // somebody closed the page or lost the connection: their place is kept
  async away(p, left = false) { const r = await this.load(), who = r?.people.find(q => q.p === p); if (!who || this.on(p)) return; who.gone = Date.now(); who.left = left; r.ready = r.ready.filter(q => q !== p); await this.save(); this.tell(); }
  async webSocketClose(ws) { const p = ws.deserializeAttachment()?.p; ws.serializeAttachment({}); if (p) await this.away(p); try { ws.close(); } catch {} }
  async webSocketError(ws) { await this.webSocketClose(ws); }
}

const RUDE = ['fuck', 'shit', 'cunt', 'nigg', 'fagg', 'bitch', 'whore', 'slut', 'rape', 'penis', 'vagina', 'pussy', 'dick', 'cock', 'nazi', 'hitler', 'muji', 'machikne', 'randi', 'chikne', 'putangina'];
// a private room, so any script will do and no name is reserved
export function roomName(raw) { const name = String(raw ?? '').normalize('NFC').replace(/\s+/g, ' ').trim(), low = name.toLowerCase().replace(/[^a-z]/g, ''); if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _.-]{0,13}$/u.test(name) || /^you$/i.test(name)) return [null, 'Use 1 to 14 letters or numbers.']; if (RUDE.some(w => low.includes(w))) return [null, 'Pick a kinder name.']; return [name, '']; }

// ---------------------------------------------------------------- the invite page: the game's own page, with the invitation on it
export async function invite(request, env, code) {
  const info = CODE.test(code) ? await env.ROOMS.get(env.ROOMS.idFromName(code)).info() : null, page = await env.ASSETS.fetch(new URL(info?.kind === 'snooker' ? '/snooker/' : '/pool/', request.url)), set = t => ({ element(e) { e.setInnerContent(t); } }), put = t => ({ element(e) { e.setAttribute('content', t); } });
  const title = info ? `${info.host || 'A friend'} invites you to play ${info.name}` : 'This game has ended', line = info ? 'Open the link, type your name and you are at the table. Free, no download, no sign up.' : 'Invite links stop working a day after the last shot. You can start a new game here.';
  const R = new HTMLRewriter().on('title', set(title)).on('meta[property="og:title"]', put(title)).on('meta[property="og:description"]', put(line)).on('meta[name="description"]', put(line)).on('meta[name="robots"]', put('noindex')).on('link[rel="canonical"], meta[property="og:url"], script[type="application/ld+json"]', { element(e) { e.remove(); } }).on('#start-card h1', set(title)).on('#start-card > p:first-of-type', set(info ? 'Type your name and you are at the table.' : line));
  if (info) R.on('html', { element(e) { e.setAttribute('data-join', code); } }).on('#start-card details, #start-card nav, #go-row', { element(e) { e.remove(); } }).on('#load-say', { element(e) { e.before('<form id="join-form"><label for="join-name">Your name</label><input id="join-name" maxlength="14" autocomplete="nickname" required><button class="go" id="join-go" disabled>Join</button><p id="join-say" role="alert"></p></form>', { html: true }); } });
  const out = R.transform(page), h = new Headers(out.headers); h.set('Cache-Control', 'no-store'); h.delete('ETag'); return new Response(out.body, { status: info ? 200 : 404, headers: h });
}
