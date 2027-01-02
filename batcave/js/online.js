// Playing with friends over the internet: the invite link, the line to the room on the server (rooms.js), who is here, and the quick faces.
// Shots and aiming go through cue.js; this file only carries them.
import { FACES, GAMES } from './match.js';
import { HOUSE } from './rules.js';
const $ = id => document.getElementById(id), make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const store = (box, k, v) => { try { if (v === undefined) return box().getItem(k); v === null ? box().removeItem(k) : box().setItem(k, v); } catch {} return null; }, local = () => localStorage, session = () => sessionStorage;
const uid = () => crypto.randomUUID?.() ?? [...crypto.getRandomValues(new Uint8Array(16))].map(n => n.toString(16).padStart(2, '0')).join('');
const ROOT = new URL('../../', import.meta.url), CODE = /^[A-Z0-9]{8}$/;
// the invite in the address: /join/CODE, or #join=CODE after a reload of the page that made the room
export const invited = () => document.documentElement.dataset.join || (/[#&]join=([A-Za-z0-9]{8})/.exec(location.hash)?.[1] ?? '').toUpperCase();

export function buildOnline({ hit, cue, enter, lobby, left }) {
  const root = make('div'); root.id = 'net'; root.hidden = true; root.innerHTML = '<p id="net-line" role="status" hidden></p><div id="net-toasts" aria-live="polite"></div><div id="net-faces" hidden></div><button id="net-say" aria-label="Send a quick reaction" aria-expanded="false" hidden>☺</button><div id="net-card" role="dialog" aria-modal="true" aria-labelledby="net-t" hidden><div></div></div>'; document.body.append(root);
  const back = make('button', 'Back to the game', 'go'); back.id = 'net-back'; back.hidden = true; $('walk').append(back);
  let ws = null, room = null, me = 0, code = '', tries = 0, alive = false, closing = false, beat = 0, heard = 0, retry = 0, unsent = null, lastAim = '', aimT = 0, saidT = 0, inGame = false, title = document.title, cb = null;
  const N = { q: [], at: 0, seen: null, get room() { return room; }, get me() { return me; }, get code() { return code; }, get live() { return alive; }, get name() { return myName(); } };
  const nameOf = p => p === me ? 'You' : room?.people.find(x => x.p === p)?.name ?? 'Somebody', person = p => room?.people.find(x => x.p === p), here = () => room?.people.filter(p => p.on) ?? [];
  const link = () => new URL(`join/${code}`, ROOT).href, C = () => cue();
  const show = (id, on) => { $(id).hidden = !on; }, card = (...kids) => { $('net-card').firstElementChild.replaceChildren(...kids.filter(Boolean)); show('net-card', true); root.hidden = false; }, uncard = () => show('net-card', false);
  const head = t => { const h = make('h2', t); h.id = 'net-t'; return h; }, button = (t, go, main) => { const b = make('button', t, main ? 'go' : ''); b.type = 'button'; b.onclick = () => { hit('tick', 1); go(b); }; return b; }, row = (...b) => { const d = make('div', '', 'row'); d.append(...b.filter(Boolean)); return d; };
  const toast = (t, face) => { const e = make('p'); if (face) e.append(make('b', face)); e.append(t); $('net-toasts').append(e); while ($('net-toasts').children.length > 3) $('net-toasts').firstChild.remove(); setTimeout(() => e.remove(), face ? 2600 : 3600); };
  const line = (t, act) => { const e = $('net-line'), k = t + (act?.[0] ?? ''); if (e.dataset.k === k) return; e.dataset.k = k; e.replaceChildren(t); if (act) e.append(button(...act)); e.hidden = !t; };

  // ---------------------------------------------------------------- the line to the room
  const send = m => { if (ws?.readyState === 1 && alive) { ws.send(JSON.stringify(m)); return true; } return false; };
  function open() {
    clearTimeout(retry); closing = false; root.hidden = false; const url = new URL(`api/room/${code}/live`, ROOT); url.protocol = url.protocol.replace('http', 'ws'); let w; try { w = ws = new WebSocket(url); } catch { return again(); }
    w.onopen = () => { heard = performance.now(); w.send(JSON.stringify({ t: 'hello', id: id(), tab: tab(), name: myName() })); };
    w.onmessage = e => { if (w !== ws) return; heard = performance.now(); if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch { return; } take(m); };
    w.onclose = e => { if (w !== ws) return; ws = null; alive = false; if (closing) return; if (e.code === 4004) return ended(); if (e.code === 4001) { line('This game is open in another tab.'); return; } again(); };
  }
  const again = () => { alive = false; tries++; if (tries === 1) line('Connection lost. Getting you back...'); else if (tries > 2) fetch(new URL(`api/room/${code}`, ROOT)).then(r => { if (r.status === 404) { closing = true; clearTimeout(retry); ended(); } else if (r.status > 499) line('Online games are not answering right now. Still trying...'); }).catch(() => {}); clearTimeout(retry); retry = setTimeout(open, Math.min(15000, 500 * 1.8 ** tries) * (.7 + Math.random() * .6)); };
  // the browser says nothing when a phone loses its signal, so a small ping goes out and has to come back
  setInterval(() => { if (!ws || ws.readyState !== 1 || document.hidden) return; const now = performance.now(); if (now - heard > 34000) { const w = ws; ws = null; w.close(); return again(); } if (now - beat > 15000) { beat = now; ws.send('ping'); } status(); }, 3000);
  const nudge = () => { if (document.hidden || !code || closing) return; document.title = title; if (!ws) { clearTimeout(retry); open(); } else if (ws.readyState === 1) { beat = performance.now(); ws.send('ping'); const w = ws, t = beat; setTimeout(() => { if (ws === w && heard < t) { ws = null; w.close(); again(); } }, 4000); } };
  document.addEventListener('visibilitychange', nudge); addEventListener('online', nudge);
  const tab = () => { let t = store(session, 'cave-tab'); if (!t) store(session, 'cave-tab', t = uid()); return t; }, id = () => { let t = store(session, 'cave-id') || store(local, 'cave-id'); if (!t) store(local, 'cave-id', t = uid()); return t; };
  const myName = v => v === undefined ? store(local, 'cave-name') || '' : store(local, 'cave-name', v);

  // ---------------------------------------------------------------- what the room says
  function take(m) {
    if (m.t === 'no') { closing = true; ws?.close(); ws = null; askName(m.why); return; }
    if (unsent && m.seq >= unsent.n) unsent = null;
    if (m.t === 'sync' && unsent && /next|claim|concede/.test(unsent.kind) && (N.q.at(-1)?.seq ?? N.at) >= m.room.seq) { unsent = null; return news(m.room); } // the other player was quicker
    if (m.t === 'welcome' || m.t === 'sync') {
      if (m.t === 'welcome') { alive = true; if (tries) toast('You are back'); tries = 0; line(''); me = m.p; if (m.id !== id()) store(session, 'cave-id', m.id); cb?.(); cb = null; } news(m.room); const was = N.at, seq = m.room.seq;
      if (unsent && m.t === 'welcome' && unsent.n === seq + 1) { send(unsent); return; } unsent = null; // the shot that was on its way when the line broke
      if (!seq) { N.at = 0; return waiting(); } if (inGame && was === seq && m.t === 'welcome' && !N.q.length) return; const have = N.q.length ? N.q.at(-1).seq : was; if (inGame && have === seq && m.t === 'welcome') return;
      if (m.last && (have === seq - 1 && inGame || m.last.match && !inGame && m.room.phase === 'play')) { N.q.push(m.last); if (!inGame) N.enter('new', N.q.shift()); return; }
      N.q.length = 0; N.at = seq; N.enter('now', { seq, state: m.state ?? m.last.state, seats: m.room.seats }); return;
    }
    if (m.t === 'room') return news(m); if (m.t === 'ok') { if (unsent && unsent.n <= m.seq) unsent = null; return; }
    if (m.t === 'aim') { if (!room || room.seats[m.s] !== me) N.seen = { n: m.d[8], d: m.d }; return; }
    if (m.t === 'say') { toast(nameOf(m.p), m.e); hit('tick', 1); return; }
    if (m.seq) { if (m.seq <= (N.q.at(-1)?.seq ?? N.at)) return; if (!inGame && m.match) { N.at = m.seq; if (document.hidden) document.title = 'Your game is starting!'; return N.enter('new', m); } if (inGame) N.q.push(m); }
  }
  function news(r) {
    const old = room; room = r; if (old) for (const p of r.people) { const q = old.people.find(x => x.p === p.p); if (p.p === me) continue; if (p.on && !q?.on) { toast(q ? `${p.name} is back` : r.seats.includes(p.p) || r.phase === 'wait' ? `${p.name} is here` : `${p.name} is watching`); hit('coin', 1); if (document.hidden) document.title = `${p.name} is here!`; } else if (!p.on && q?.on) toast(`${p.name} left`); }
    for (const p of r.people) p.since = performance.now() - p.gone; if (r.phase === 'wait') waiting(); else { uncard(); if (inGame && r.phase === 'over') C().recard(); } status();
  }
  const names = seats => seats.map(nameOf);
  // takes the page to the table. how: 'new' for the start of a match, 'now' to drop in where it is
  N.enter = (how, e) => { uncard(); inGame = true; if (e.seats) N.seats = e.seats; N.at = e.seq; const o = { ...room.o, seat: N.seats.indexOf(me), names: names(N.seats), toss: e.toss }; show('net-say', true); enter(room.o.kind, () => { if (inGame) C().join(o, e.state, how); }); hit('lock', 1); };
  N.act = m => { N.at++; unsent = m = { t: 'act', n: N.at, ...m }; if (/concede|claim|next/.test(m.kind)) N.at--; /* the server answers these with the new table */ send(m); };
  // where the cue points, a few times a second and only while it moves
  N.aim = d => { const now = performance.now(); if (now - aimT < 220) return; const k = d.map(v => Math.round(v * 2000)).join(); if (k === lastAim) return; if (here().length < 2) return; lastAim = k; aimT = now; d = d.map(v => Math.round(v * 1e4) / 1e4); d[8] = N.at + 1; send({ t: 'aim', d }); };

  // ---------------------------------------------------------------- the match around the frame
  const other = () => N.seats && N.seats.includes(me) ? person(N.seats.find(p => p !== me)) : null;
  function status() {
    if (!room || !alive) return; if (!inGame || room.phase !== 'play') return line(''); const o = other(), gone = (N.seats ?? []).filter(p => p !== me).map(person).find(p => p && !p.on); if (!gone) return line('');
    const s = (performance.now() - gone.since) / 1000; if (o) line(`${o.name} lost the connection.${s > 46 ? '' : ' Keeping their place...'}`, s > 46 ? ['Take the win', () => N.act({ kind: 'claim' })] : null); else line(`${gone.name} lost the connection.`);
  }
  N.after = (won, word) => {
    const seated = N.seats.includes(me); if (!won) return seated ? { note: '', buttons: [[`Next ${word}`, () => N.act({ kind: 'next' })]] } : { note: `Waiting for the players to start the next ${word}.`, buttons: [] };
    const two = room.pair, mine = two.includes(me), r = room.ready.includes(me), rest = two.filter(p => !room.ready.includes(p) && p !== me).map(nameOf), again = two.length === 2 && two.every(p => N.seats.includes(p)); const wins = room.people.filter(p => p.wins).sort((a, b) => b.wins - a.wins).map(p => `${p.p === me ? 'You' : p.name} ${p.wins}`).join(', ');
    const note = (two.length < 2 ? 'Nobody else is here. Send the link again to play on.' : `Next: ${two.map(nameOf).join(' v ')}.${mine && r ? ` Waiting for ${rest[0] ?? 'the table'}.` : ''}`) + (wins ? ` Games won: ${wins}.` : '');
    return { note, buttons: [mine && two.length === 2 && !r ? [again ? 'Play again' : 'I am ready', () => send({ t: 'ready' })] : two.length < 2 ? ['Invite a friend', () => share()] : null].filter(Boolean) };
  };
  N.extras = () => { const w = here().filter(p => !N.seats?.includes(p.p)); return [[`Invite link${w.length ? ` (${w.length} watching)` : ''}`, () => share()]]; };

  // ---------------------------------------------------------------- cards: the name, the link, the wait
  const copyLink = async b => { let ok = false; try { await navigator.clipboard.writeText(link()); ok = true; } catch { const i = $('net-link'); if (i) { i.select(); try { ok = document.execCommand('copy'); } catch {} } } if (b) { const t = b.textContent; b.textContent = ok ? 'Copied' : 'Press and hold the link'; setTimeout(() => { b.textContent = t; }, 1800); } else toast(ok ? 'Link copied' : link()); };
  const shareIt = async b => { try { await navigator.share({ title: `${GAMES[room?.o.rule] ?? 'Pool'} with ${myName()}`, text: `Play me at ${GAMES[room?.o.rule] ?? 'pool'}. Open this and you are at the table:`, url: link() }); } catch (e) { if (e?.name !== 'AbortError') copyLink(b); } };
  const linkBox = () => { const i = make('input'); i.id = 'net-link'; i.readOnly = true; i.value = link(); i.setAttribute('aria-label', 'Invite link'); i.onfocus = () => i.select(); return i; }, linkRow = () => navigator.share ? row(button('Send the link', shareIt, true), button('Copy', copyLink)) : row(button('Copy the link', copyLink, true));
  function share() { C().shut?.(); card(head('Invite link'), make('p', 'One person plays you. Everybody else with the link can watch, and play the winner.'), linkBox(), linkRow(), row(button('Back to the game', uncard))); }
  function waiting() {
    if (!room || inGame) return; const host = person(room.host), mine = room.host === me; if (!$('net-link') || $('net-card').hidden || $('net-t').textContent !== (mine ? 'Invite a friend' : 'You are in')) {
      card(head(mine ? 'Invite a friend' : 'You are in'), make('p', mine ? 'Send this link. The game starts as soon as they open it.' : ''), linkBox(), linkRow(), make('p', room.o.rule === 'snooker' ? `Snooker, ${HOUSE[room.o.rules]?.name ?? HOUSE.world.name}. ${HOUSE[room.o.rules]?.line ?? ''}` : ''), Object.assign(make('p', '', 'dots'), { id: 'net-wait' }), row(button('Cancel', () => N.leave())));
    } $('net-wait').textContent = mine ? 'Waiting for your friend' : host?.on ? `Waiting for ${host.name}` : `${host?.name ?? 'Your friend'} stepped away. The game starts when they are back`;
  }
  function askName(why, go) {
    const f = make('form'), i = make('input'), b = make('button', 'Go on', 'go'), p = make('p', why || '', 'bad'); i.maxLength = 14; i.required = true; i.value = myName(); i.autocomplete = 'nickname'; i.id = 'net-name'; const l = make('label', 'Your name'); l.htmlFor = 'net-name'; f.append(l, i, b, p); N.retry = go ?? N.retry; f.onsubmit = e => { e.preventDefault(); myName(i.value.trim()); uncard(); N.retry?.(); };
    card(head('Who is playing?'), f, row(button('Cancel', () => N.leave()))); i.focus({ preventScroll: true });
  }
  function ended() { const was = inGame; forget(); inGame = false; line(''); card(head('This game has ended'), make('p', 'Links stop working a day after the last shot. Start a new game to get a fresh one.'), row(button('OK', () => { uncard(); root.hidden = true; left(was); }, true))); }
  const forget = () => { if (/join=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); code = ''; room = null; back.hidden = true; N.q.length = 0; N.at = 0; N.seen = null; unsent = null; };

  // ---------------------------------------------------------------- coming and going
  // makes a room and shows its link. o: the game picked in the menu
  N.host = o => {
    if (!myName()) return askName('', () => N.host(o)); lobby(); card(head('Invite a friend'), make('p', 'Making your link', 'dots'), row(button('Cancel', () => N.leave()))); const t = code = '~' + Math.random();
    fetch(new URL('api/room', ROOT), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: myName(), o }) }).then(async r => { const j = await r.json().catch(() => ({})); if (code !== t) return; if (r.status === 400) return askName(j.error, () => N.host(o)); if (!j.code) throw j; code = j.code; fresh(); history.replaceState(null, '', location.pathname + location.search + '#join=' + code); open(); })
      .catch(e => { if (code !== t) return; forget(); card(head('No luck'), make('p', e?.error || 'Online games are not answering right now. Everything else here still works.'), row(button('Try again', () => N.host(o), true), button('Close', () => N.leave()))); });
  };
  const fresh = () => { room = null; me = 0; inGame = false; N.q.length = 0; N.at = 0; N.seen = null; N.seats = null; unsent = null; tries = 0; };
  // opens a link that somebody sent
  N.join = (c, name) => { if (!CODE.test(c)) return ended(); if (name) myName(name); code = c; fresh(); if (!myName()) return askName('', () => N.join(c)); N.retry = () => N.join(c); lobby(); card(head('Joining'), make('p', 'Finding your table', 'dots'), row(button('Cancel', () => N.leave()))); open(); };
  // away from the table, into the room. The link still works, so a button brings you back
  N.leave = () => { const was = inGame, c = code; closing = true; clearTimeout(retry); send({ t: 'bye' }); const w = ws; ws = null; alive = false; setTimeout(() => w?.close(), 300); inGame = false; N.q.length = 0; unsent = null; uncard(); line(''); show('net-say', false); show('net-faces', false); if (!was) forget(); else { back.hidden = false; back.onclick = () => { back.hidden = true; N.join(c); }; } root.hidden = true; left(was); };

  // ---------------------------------------------------------------- quick faces
  $('net-faces').append(...FACES.map(f => { const b = make('button', f); b.type = 'button'; b.onclick = () => { faces(false); const now = performance.now(); if (now - saidT < 900) return; saidT = now; if (send({ t: 'say', e: f })) toast('You', f); }; return b; })); const faces = on => { show('net-faces', on); $('net-say').setAttribute('aria-expanded', on); }; $('net-say').onclick = () => { hit('tick', 1); faces($('net-faces').hidden); }; addEventListener('pointerdown', e => { if (!$('net-faces').hidden && !e.target.closest('#net-faces, #net-say')) faces(false); });
  $('net-card').addEventListener('keydown', e => e.stopPropagation());
  N.test = { drop: () => { ws?.close(); }, get unsent() { return unsent; }, get ws() { return ws; } };
  return N;
}
