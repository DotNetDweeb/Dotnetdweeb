// The scores themselves: asked from the site's own small server. Where there is none (a preview, or no connection) they stay on this device.
import { points, GAMES, LEVELS } from './points.js';
const blank = () => ({ top: Object.fromEntries(GAMES.map(g => [g, []])), levels: Object.fromEntries(GAMES.map(g => [g, Object.fromEntries(LEVELS.map(l => [l, []]))])), king: false });
const KEY = 'cave-scores', mine = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const ask = async (path, body) => { const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}), d = await r.json(); if (!r.ok) throw Object.assign(new Error(d.error || 'Something went wrong. Try again.'), { told: true }); return d; };

export const scores = {
  ...blank(), online: false, ready: false, match: null, changed() {},
  take(d) { const b = blank(); this.top = { ...b.top, ...d.top }; this.levels = { ...b.levels, ...d.levels }; if ('king' in d) this.king = d.king; this.changed(); return d; },
  async load() { try { this.take(await ask('scores')); this.online = true; } catch { if (!this.online) this.local(); } this.ready = true; this.changed(); },
  local() { const b = blank(), all = mine().sort((p, q) => q.points - p.points); for (const g of GAMES) { const L = all.filter(s => s.game === g), seen = new Set(); b.top[g] = L.filter(s => !seen.has(s.name.toLowerCase()) && seen.add(s.name.toLowerCase())).slice(0, 5); for (const l of LEVELS) b.levels[g][l] = L.filter(s => s.level === l).slice(0, 5); } this.take(b); },
  // a match against the computer begins: the server notes the time, so only real matches count
  begin(game, level) { const m = this.match = { game, level, id: null }; if (this.online) m.asked = ask('start', { game, level }).then(d => { m.id = d.id; }).catch(() => {}); },
  worth(result) { return this.match ? points(this.match.game, this.match.level, result) : 0; },
  async save(name, result) {
    const m = this.match; if (!m) throw Object.assign(new Error('This match has already been saved.'), { told: true }); await m.asked;
    if (this.online) { const d = this.take(await ask('save', { id: m.id, name, result })); this.match = null; return d; }
    name = name.replace(/\s+/g, ' ').trim(); if (!/^[A-Za-z0-9][A-Za-z0-9 _.-]{1,13}$/.test(name)) throw Object.assign(new Error('Use 2 to 14 letters or numbers.'), { told: true });
    const n = points(m.game, m.level, result), L = mine(), old = L.find(s => s.game === m.game && s.level === m.level && s.name.toLowerCase() === name.toLowerCase()); if (old) old.points = Math.max(old.points, n); else L.push({ id: Date.now(), game: m.game, level: m.level, name, points: n }); try { localStorage.setItem(KEY, JSON.stringify(L)); } catch {} this.match = null; this.local();
    return { points: n, name, place: 1 + L.filter(s => s.game === m.game && s.level === m.level && s.points > n).length };
  },
  async king_(password) { const d = await ask('king', { password }); this.king = d.king; this.changed(); return d; },
  async leave() { await ask('leave', { bye: 1 }); this.king = false; this.changed(); },
  async remove(id) { this.take(await ask('remove', { id })); },
};
