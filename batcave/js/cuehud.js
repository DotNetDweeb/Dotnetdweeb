// Everything drawn over the picture while you play snooker or pool: the score, the ball and power controls, banners, choices, results and settings.
import { onText as poolOn } from './pool.js';
import { onText, remaining } from './rules.js';
import { CLOTHS, CUES } from './cuefx.js';
const $ = id => document.getElementById(id), show = (id, on) => { const e = $(id); if (e.hidden === on) e.hidden = !on; };
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined && text !== null) e.textContent = text; if (cls) e.className = cls; return e; };
const POOL = ['#f6f0de', '#e8ae12', '#1c3fae', '#c4201c', '#4a2183', '#e0651a', '#13703a', '#7c1a20', '#141416'], SNOOK = ['#f3ecd8', '#c0141a', '#e9b110', '#12824a', '#7a3d1b', '#1c4fd0', '#f07a94', '#17171a'];
// Pixel balls: drawn once in a few hard steps of light, then scaled up without smoothing
const made = {}, rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const sprite = (c, { stripe, spot, n = 12 } = {}) => made[[c, stripe, spot, n]] ??= (() => { const k = document.createElement('canvas'); k.width = k.height = n; const g = k.getContext('2d'), m = (n - 1) / 2, b = rgb(c), w = rgb('#f6ecd2'); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x - m) / (n / 2), Y = (y - m) / (n / 2), d = Math.hypot(X, Y); if (d > 1) continue; const l = (-X * .55 - Y * .7) + Math.sqrt(Math.max(0, 1 - d * d)) * .55, base = spot && Math.hypot(X, Y) < .47 || stripe && Math.abs(Y) > .52 ? w : b, f = d > 1 - 1.5 / n ? .42 : l < -.15 ? .62 : l < .35 ? .84 : l < .95 ? 1 : 1.16, hi = Math.hypot(X + .42, Y + .46) < .17; g.fillStyle = hi ? '#fffdf2' : `rgb(${base.map(v => Math.min(255, Math.round(v * f + (f > 1 ? 14 : 0)))).join()})`; g.fillRect(x, y, 1, 1); } return `url(${k.toDataURL()})`; })();
export const ball = (v, kind, cls = '') => { const e = make('i', null, 'ball ' + cls), pub = kind === 'black', c = kind === 'snooker' ? SNOOK[v] : pub && v !== 8 ? v > 8 ? '#e0a312' : '#c0141a' : POOL[v > 8 ? v - 8 : v], num = kind !== 'snooker' && !pub && v > 0; e.style.setProperty('--s', sprite(c, { stripe: num && v > 8, spot: num })); if (kind !== 'snooker' && !pub) { if (v > 8) e.classList.add('stripe'); if (v) e.append(make('u', v)); } return e; };
const fill = (e, L) => { const k = L.map(x => x.outerHTML).join(''); if (e.dataset.k === k) return; e.dataset.k = k; e.replaceChildren(...L); };
const text = (e, t) => { t = String(t); if (e.textContent !== t) e.textContent = t; };
export const clock = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}.${Math.floor(s * 10 % 10)}`;

export function buildHud({ touch, click }) {
  for (const [id, n] of [['q-spin', 26], ['q-face', 42]]) $(id).style.setProperty('--s', sprite('#f2e8cf', { n })); $('q-power').lastElementChild.style.setProperty('--s', sprite('#f2e8cf', { n: 18 }));
  let bt = 0, asked = null, on = false, closing = null;
  // one window for the match menu, the settings and the controls. It also opens over the game menu, when no match is on
  const panel = (title, part, buttons, close) => { closing = close; text($('q-st'), title); show('q-rows', part === 'q-rows'); show('q-how', part === 'q-how'); const d = $('q-more'); d.className = part ? '' : 'list'; d.replaceChildren(...buttons.map(([t, go], i) => { const b = make('button', t, i ? '' : 'main'); b.type = 'button'; b.onclick = () => { click(); go(); }; return b; })); $('cue').classList.toggle('bare', !on); show('cue', true); show('q-panel', true); d.firstElementChild.focus({ preventScroll: true }); };
  const hud = {
    show(v) { on = v; $('cue').classList.remove('bare'); show('cue', v); if (!v) { hud.unask(); closing = null; show('q-card', false); show('q-panel', false); } },
    // --- the score, in the manner of a television broadcast ---
    score(M, f, L, { time = 0 } = {}) {
      const kind = M.kind === 'snooker' ? 'snooker' : M.rule, pairs = M.rule === 'eight' || M.rule === 'black';
      for (const p of [0, 1]) { const e = $('q-p' + p); text(e.querySelector('b'), M.names[p]); text(e.querySelector('strong'), M.rule === 'speed' ? f.score[0] : f.score[p]); e.classList.toggle('turn', !f.over && f.turn === p && M.live); text(e.querySelector('em'), M.need > 1 ? M.won[p] : ''); e.querySelector('em').hidden = M.need < 2;
        const row = e.querySelector('span'); if (pairs && f.group[p]) { const a = f.group[p] === 'solid' ? 1 : 9; fill(row, [...Array.from({ length: 7 }, (_, i) => ball(a + i, kind, L.some(b => b.v === a + i && b.on) ? '' : 'gone')), ball(8, kind, f.on === 'eight' && f.turn === p ? 'next' : 'dim')]); } else if ((M.rule === 'nine' || M.rule === 'ten') && f.fouls[p]) fill(row, [make('q', f.fouls[p] === 1 ? '1 foul' : `${f.fouls[p]} fouls`)]); else fill(row, []); }
      $('q-score').classList.toggle('solo', M.who === 'solo'); text($('q-mid').querySelector('small'), M.need > 1 ? `Best of ${M.need * 2 - 1}` : M.rule === 'straight' ? `First to ${f.target}` : M.title);
      const on = M.kind === 'snooker' ? onText(f) : poolOn(f); text($('q-mid').querySelector('b'), M.lag ? 'Lag' : on || (M.kind === 'snooker' ? 'Frame' : 'Rack'));
      const s = [], put = (k, v) => { const d = make('p'); d.append(make('small', k)); d.append(...[v].flat().map(x => x instanceof Node ? x : make('b', x))); s.push(d); };
      // one line of news at a time: the break while it runs, otherwise what is left to play for
      if (M.kind === 'snooker') { const r = remaining(f, L), d = Math.abs(f.score[0] - f.score[1]); if (M.run.length) put('Break ' + f.brk, M.run.slice(-14).map(v => ball(v, 'snooker'))); else if (M.who !== 'solo' && d > r && !f.over) put('', 'Snookers needed'); else put('Points left', r); }
      else if (M.rule === 'nine' || M.rule === 'ten') s.push(...Array.from({ length: M.rule === 'nine' ? 9 : 10 }, (_, i) => ball(i + 1, kind, L.some(b => b.v === i + 1 && b.on) ? i + 1 === f.low ? 'next' : '' : 'gone')));
      else if (M.rule === 'straight') { if (f.brk) put('Run', f.brk); } else if (M.rule === 'speed') put('Time', clock(time)); else if (f.brk > 1) put('Run', f.brk); else if (!f.group[0] && f.broken) put('', 'Open table');
      fill($('q-strip'), s); show('q-strip', s.length > 0);
    },
    // --- a line that slides in and out: kind is 'foul', 'great' or '' ---
    banner(title, sub = '', kind = '', ms = 2600) { const e = $('q-banner'); clearTimeout(bt); e.className = kind; e.replaceChildren(make('b', title)); if (sub) e.append(make('span', sub)); void e.offsetWidth; e.classList.add('in'); if (ms) bt = setTimeout(() => e.classList.remove('in'), ms); },
    quiet() { clearTimeout(bt); $('q-banner').classList.remove('in'); },
    hint(t) { text($('q-hint'), t); show('q-hint', !!t); },
    // --- a choice to make: options are [label, value, note] ---
    ask(title, sub, options, then) { const e = $('q-ask'); asked = then; e.replaceChildren(make('b', title)); if (sub) e.append(make('p', sub)); const row = make('div'); options.forEach(([label, value, note], i) => { const b = make('button', null, i ? '' : 'main'); b.type = 'button'; b.append(make('span', label)); if (note) b.append(make('small', note)); b.onclick = () => { click(); const t = asked; hud.unask(); t?.(value); }; row.append(b); }); e.append(row); show('q-ask', true); if (!touch) row.firstElementChild.focus({ preventScroll: true }); },
    unask() { asked = null; show('q-ask', false); }, get asking() { return !!asked; },
    // --- the title before a match ---
    title(M, line) { const e = $('q-card'); e.className = 'title'; e.replaceChildren(make('small', line), make('h2', M.title)); if (M.who !== 'solo') { const v = make('p'); v.append(make('b', M.names[0]), make('i', 'v'), make('b', M.names[1])); e.append(v); } show('q-card', true); },
    untitle() { if ($('q-card').className === 'title') show('q-card', false); },
    // --- the result of a frame or a match ---
    result({ over, title, rows, names, buttons, note }) { const e = $('q-card'); e.className = 'result'; const t = make('table'); if (names) { const h = make('tr'); h.append(make('th', names[0]), make('td', ''), make('th', names[1] ?? '')); t.append(h); } for (const [k, a, b] of rows) { const r = make('tr'); r.append(make('th', a), make('td', k)); if (b !== undefined) r.append(make('th', b)); t.append(r); } const d = make('div'); buttons.forEach(([label, go], i) => { const b = make('button', label, i ? '' : 'main'); b.type = 'button'; b.onclick = () => { click(); go(); }; d.append(b); }); e.replaceChildren(make('small', over), make('h2', title), t); if (note) e.append(make('p', note)); e.append(d); show('q-card', true); if (!touch) d.firstElementChild.focus({ preventScroll: true }); },
    uncard() { show('q-card', false); },
    bars(on) { $('cue').classList.toggle('film', on); }, rec(on) { show('q-rec', on); }, skip(on) { show('q-skip', on); },
    busy(on) { $('cue').classList.toggle('busy', on); },
    power(p) { const e = $('q-power'), h = e.clientHeight - 62; e.style.setProperty('--p', p); e.children[0].style.height = (p > 0 ? 31 + p * h : 0) + 'px'; e.children[2].style.transform = `translateY(${p * h}px)`; e.setAttribute('aria-valuenow', Math.round(p * 100)); text($('q-pn'), p > .01 ? Math.round(p * 100) : ''); },
    spin(x, y) { for (const [id, r] of [['q-spin', 37], ['q-face', 37]]) $(id).lastElementChild.style.transform = `translate(${x * r * ($(id).clientWidth || 100) / 100}px,${-y * r * ($(id).clientWidth || 100) / 100}px)`; const v = Math.abs(y) < .15 ? '' : y > 0 ? 'Follow' : 'Screw', h = Math.abs(x) < .15 ? '' : x > 0 ? 'right' : 'left'; text($('q-sn'), v && h ? `${v}, ${h}` : v || (h ? h === 'left' ? 'Left side' : 'Right side' : '')); },
    raise(a) { text($('q-deg'), Math.round(a * 57.3) + '°'); const r = $('q-raise'); if (+r.value !== Math.round(a * 57.3)) r.value = Math.round(a * 57.3); },
    cam(id) { text($('q-cam').querySelector('span'), { cue: 'Cue', above: 'Above', stand: 'Room' }[id]); },
    // --- settings: a list of [id, label, [[value, label], ...]] ---
    settings(list, get, set, back) { const e = $('q-rows'); e.replaceChildren(); for (const [id, label, opts] of list) { const f = make('fieldset'), g = make('legend', label); f.append(g); for (const [v, t, c] of opts) { const b = make('button', c === undefined ? t : null); b.type = 'button'; if (c !== undefined) { b.className = 'dot'; b.style.setProperty('--c', c); b.setAttribute('aria-label', t); b.title = t; } b.setAttribute('aria-pressed', get(id) === v); b.onclick = () => { click(); set(id, v); for (const o of f.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b); }; f.append(b); } e.append(f); } panel('Settings', 'q-rows', [['Done', back]], back); },
    // --- the menu during a match: a short list of things to do ---
    pause(list, title = 'Menu') { panel(title, '', list, hud.unset); },
    how(back) { panel('How to play', 'q-how', [['Back', back]], back); },
    rules(h, back) { const e = $('q-rows'), l = make('ul', null, 'law'); l.append(...h.how.map(t => make('li', t))); e.replaceChildren(make('p', h.line), l); panel(h.name, 'q-rows', [['Back', back]], back); },
    unset() { closing = null; show('q-panel', false); $('cue').classList.remove('bare'); if (!on) show('cue', false); }, get open() { return !$('q-panel').hidden; },
    shut() { (closing ?? hud.unset)(); },
  };
  return hud;
}
export const hex = c => '#' + c.toString(16).padStart(6, '0');
// the colours come out darker under the lamp than in a button, so the buttons are lighter
const lighter = c => hex([16, 8, 0].reduce((s, k) => s | Math.min(255, Math.round((c >> k & 255) * 1.5 + 14)) << k, 0));
export const SETTINGS = [
  ['aim', 'Aiming lines', [['long', 'Long'], ['short', 'Short'], ['off', 'Off']]],
  ['film', 'Close ups and replays', [['full', 'Every pot'], ['some', 'Big shots'], ['off', 'Off']]],
  ['fouls', 'Show fouls again', [['on', 'On'], ['off', 'Off']]],
  ['room', 'Room lights', [['dim', 'Dim'], ['up', 'Bright']]],
  ['speed', 'Show frames per second', [['off', 'Off'], ['on', 'On']]],
  ['sound', 'Sounds', [['on', 'On'], ['off', 'Off']]],
  ['music', 'Music', [['on', 'On'], ['off', 'Off']]],
  ['ref', 'Referee’s voice', [['on', 'On'], ['off', 'Off']]],
  ['cloth', 'Cloth', Object.entries(CLOTHS).map(([k, [c, n]]) => [k, n, lighter(c)])],
  ['cue', 'Cue', Object.entries(CUES).map(([k, c]) => [k, c[3], lighter(c[1])])],
];
