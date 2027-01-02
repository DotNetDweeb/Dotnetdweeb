// The scoreboard, and the way into the online rooms (rooms.js). Everything else on the site is a plain file; only /api/ and /join/ come here (see wrangler.jsonc).
// Scores live in one small database that Cloudflare makes by itself on the first deploy.
// The owner's password is the secret ADMIN_PASSWORD, set in the Cloudflare dashboard. It is never in this folder.
import { DurableObject } from 'cloudflare:workers';
import { points, GAMES, LEVELS } from './batcave/js/points.js'; // worked out here from the result of the match, so a page can't just send a big number
import { Room, CODE, newCode, invite, roomName } from './rooms.js';
export { Room };

const KING = 'KaizokuOu';
const QUICKEST = { snooker: 60, pool: 40, nine: 25, ten: 40, black: 40, straight: 60, tennis: 40 }; // no real match is over sooner than this many seconds
const YEAR = 31536000, enc = new TextEncoder();

const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sign = async (key, text) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(text)));
const same = async (a, b) => { const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', enc.encode(String(s))))); return crypto.subtle.timingSafeEqual(x, y); };
const strong = env => typeof env.ADMIN_PASSWORD === 'string' && env.ADMIN_PASSWORD.length >= 10;

async function isKing(request, env) {
  if (!strong(env)) return false;
  const m = /(?:^|;\s*)king=(\d+)\.([0-9a-f]{64})/.exec(request.headers.get('Cookie') || '');
  return !!m && +m[1] > Date.now() / 1000 && await same(m[2], await sign(env.ADMIN_PASSWORD, 'king.' + m[1]));
}
const cookie = (value, age) => ({ 'Set-Cookie': `king=${value}; Max-Age=${age}; Path=/api/; HttpOnly; Secure; SameSite=Strict` });

// a name as it is compared: no spaces or marks, and the usual digits read as letters
const plain = s => s.toLowerCase().replace(/[013457]/g, d => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' })[d]).replace(/[^a-z]/g, '');
const RESERVED = ['kaizokuou', 'kaizokuo', 'kaizoku', 'prabesh', 'dotnetdweeb', 'admin'], RUDE = ['fuck', 'shit', 'cunt', 'nigg', 'fagg', 'bitch', 'whore', 'slut', 'rape', 'penis', 'vagina', 'pussy', 'dick', 'cock', 'nazi', 'hitler', 'muji', 'machikne', 'randi', 'chikne', 'putangina'];
export function cleanName(raw) {
  const name = String(raw ?? '').replace(/\s+/g, ' ').trim(), p = plain(name);
  if (!/^[A-Za-z0-9][A-Za-z0-9 _.-]{1,13}$/.test(name)) return [null, 'Use 2 to 14 letters or numbers.'];
  if (RESERVED.some(r => p.startsWith(r) || p.replace(/l/g, 'i').startsWith(r))) return [null, 'That name belongs to the owner of this cave.'];
  if (RUDE.some(r => p.includes(r))) return [null, 'Pick a kinder name.'];
  return [name, ''];
}
export class Scores extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.hits = new Map();
    this.sql.exec(`CREATE TABLE IF NOT EXISTS scores (id INTEGER PRIMARY KEY, game TEXT NOT NULL, level TEXT NOT NULL, name TEXT NOT NULL, points INTEGER NOT NULL, king INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL);
      CREATE UNIQUE INDEX IF NOT EXISTS one ON scores (game, level, name COLLATE NOCASE); CREATE INDEX IF NOT EXISTS best ON scores (game, points DESC);
      CREATE TABLE IF NOT EXISTS matches (id TEXT PRIMARY KEY, game TEXT NOT NULL, level TEXT NOT NULL, at INTEGER NOT NULL);`);
  }
  // so many tries for each visitor in a while. Kept in memory only: no address is ever saved
  calm(who, most, seconds) { const now = Date.now(); if (this.hits.size > 5000) this.hits.clear(); const L = (this.hits.get(who) || []).filter(t => now - t < seconds * 1000); L.push(now); this.hits.set(who, L.slice(-most - 1)); return L.length <= most; }
  board() {
    const top = {}, levels = {}, row = r => ({ id: r.id, name: r.name, points: r.points, level: r.level, king: !!r.king });
    for (const g of GAMES) {
      top[g] = this.sql.exec('SELECT * FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY name COLLATE NOCASE ORDER BY points DESC, at) AS n FROM scores WHERE game = ?) WHERE n = 1 ORDER BY points DESC, at LIMIT 5', g).toArray().map(row);
      levels[g] = {}; for (const l of LEVELS) levels[g][l] = this.sql.exec('SELECT * FROM scores WHERE game = ? AND level = ? ORDER BY points DESC, at LIMIT 5', g, l).toArray().map(row);
    }
    return { top, levels };
  }
  start(who, game, level) {
    if (!this.calm('m' + who, 40, 3600)) return null; const id = crypto.randomUUID(), now = Date.now();
    this.sql.exec('DELETE FROM matches WHERE at < ?', now - 4 * 3600e3); this.sql.exec('INSERT INTO matches VALUES (?, ?, ?, ?)', id, game, level, now); return id;
  }
  save(who, id, name, king, result) {
    if (!this.calm('s' + who, 30, 3600)) return { error: 'Too many scores at once. Try again later.' };
    const m = this.sql.exec('SELECT * FROM matches WHERE id = ?', id).toArray()[0]; if (!m) return { error: 'This match has already been saved, or took too long.' };
    const n = Date.now() - m.at < QUICKEST[m.game] * 1000 ? 0 : points(m.game, m.level, result); if (!n) return { error: 'That result could not be saved.' };
    this.sql.exec('DELETE FROM matches WHERE id = ?', id);
    this.sql.exec('INSERT INTO scores (game, level, name, points, king, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET points = excluded.points, at = excluded.at WHERE excluded.points > points', m.game, m.level, name, n, king ? 1 : 0, Date.now());
    const best = this.sql.exec('SELECT id, points, at FROM scores WHERE game = ? AND level = ? AND name = ? COLLATE NOCASE', m.game, m.level, name).one(), place = 1 + this.sql.exec('SELECT COUNT(*) AS n FROM scores WHERE game = ? AND level = ? AND (points > ? OR (points = ? AND at < ?))', m.game, m.level, best.points, best.points, best.at).one().n;
    // the map only ever shows a few names, so the long tail does not pile up
    this.sql.exec('DELETE FROM scores WHERE king = 0 AND game = ? AND level = ? AND id NOT IN (SELECT id FROM scores WHERE game = ? AND level = ? ORDER BY points DESC, at LIMIT 200)', m.game, m.level, m.game, m.level);
    return { id: best.id, points: n, best: best.points, place, game: m.game, level: m.level, ...this.board() };
  }
  remove(id) { this.sql.exec('DELETE FROM scores WHERE id = ?', id); return this.board(); }
}

// an online room: GET api/room/CODE says what it is, GET api/room/CODE/live opens the line to it
async function room(request, env, path) {
  const [, code, live] = path.split('/'); if (!CODE.test(code)) return json({ error: 'Not found' }, 404); const it = env.ROOMS.get(env.ROOMS.idFromName(code));
  if (live !== 'live') { const info = await it.info(); return info ? json(info) : json({ error: 'This game has ended.' }, 404); }
  if (request.headers.get('Upgrade') !== 'websocket') return json({ error: 'Not allowed' }, 426); if (request.headers.get('Origin') !== new URL(request.url).origin) return json({ error: 'Not allowed' }, 403);
  return it.fetch(request);
}
async function api(request, env, path) {
  if (request.method === 'GET' && path.startsWith('room/')) return room(request, env, path);
  const db = env.SCORES.get(env.SCORES.idFromName('cave')), king = await isKing(request, env), who = request.headers.get('CF-Connecting-IP') || 'here';
  if (request.method === 'GET') return path === 'scores' ? json({ ...await db.board(), king }) : json({ error: 'Not found' }, 404);
  if (request.method !== 'POST') return json({ error: 'Not allowed' }, 405);
  const from = request.headers.get('Origin'); if (!from || from !== new URL(request.url).origin || !(request.headers.get('Content-Type') || '').startsWith('application/json')) return json({ error: 'Not allowed' }, 403);
  const text = await request.text(); if (text.length > 2000) return json({ error: 'Too long' }, 413);
  let b; try { b = JSON.parse(text); } catch { return json({ error: 'Not readable' }, 400); } if (!b || typeof b !== 'object') return json({ error: 'Not readable' }, 400);
  if (path === 'start') { if (!GAMES.includes(b.game) || !LEVELS.includes(b.level)) return json({ error: 'No such game' }, 400); const id = await db.start(who, b.game, b.level); return id ? json({ id }) : json({ error: 'Slow down a little.' }, 429); }
  if (path === 'room') { const [name, why] = roomName(b.name); if (!name) return json({ error: why }, 400); if (!await db.calm('r' + who, 30, 3600)) return json({ error: 'That is a lot of games. Try again in a while.' }, 429); const code = newCode(); return await env.ROOMS.get(env.ROOMS.idFromName(code)).make(code, b.o, name) ? json({ code }) : json({ error: 'Try again.' }, 503); }
  if (path === 'save') { const [name, why] = king ? [KING, ''] : cleanName(b.name); if (!name) return json({ error: why }, 400); const r = await db.save(who, String(b.id), name, king, b.result && typeof b.result === 'object' ? b.result : {}); return json({ ...r, name, king }, r.error ? 400 : 200); }
  if (path === 'king') {
    if (!strong(env)) return json({ error: 'No password is set in Cloudflare yet, or it is shorter than 10 characters.' }, 503);
    if (!await db.calm('k' + who, 5, 900)) return json({ error: 'Too many tries. Wait 15 minutes.' }, 429);
    if (typeof b.password !== 'string' || !await same(b.password, env.ADMIN_PASSWORD)) return json({ error: 'The gate stays shut. Wrong password.' }, 401);
    const until = Math.floor(Date.now() / 1000) + YEAR; return json({ king: true }, 200, cookie(`${until}.${await sign(env.ADMIN_PASSWORD, 'king.' + until)}`, YEAR));
  }
  if (path === 'leave') return json({ king: false }, 200, cookie('', 0));
  if (path === 'remove') return king ? json({ ...await db.remove(+b.id || 0), king }) : json({ error: 'Not allowed' }, 403);
  return json({ error: 'Not found' }, 404);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url); if (pathname.startsWith('/join/')) return invite(request, env, pathname.slice(6).replace(/\/$/, '').toUpperCase()); if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try { return await api(request, env, pathname.slice(5)); } catch (e) { console.error(e); return json({ error: 'The scribe dropped his ink. Try again.' }, 500); }
  }
};
