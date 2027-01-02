// How the menu is played: with a finger, a mouse, the arrow keys or a controller. The choices are ordinary radio buttons underneath, so they also work with a screen reader.
const $ = id => document.getElementById(id);
const ART = { // 13 by 11 pixels each
  pc: ['.###########.', '.#.........#.', '.#..#...#..#.', '.#..#...#..#.', '.#.........#.', '.#..#####..#.', '.#.........#.', '.###########.', '.....###.....', '...#######...', '.............'],
  net: ['....#####....', '..##..#..##..', '.#...#.#...#.', '.#..#...#..#.', '#############', '#...#...#...#', '#############', '.#..#...#..#.', '.#...#.#...#.', '..##..#..##..', '....#####....'],
  two: ['..###...###..', '..###...###..', '..###...###..', '.............', '.#####.#####.', '#############', '######.######', '######.######', '.#.##...##.#.', '...##...##...', '...##...##...'],
  one: ['.....###.....', '.....###.....', '.....###.....', '.............', '....#####....', '...#######...', '...#.###.#...', '...#.###.#...', '.....#.#.....', '.....#.#.....', '....##.##....'],
};
const draw = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 13 11'); s.setAttribute('shape-rendering', 'crispEdges'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('fill', 'currentColor'); p.setAttribute('d', ART[k].flatMap((r, y) => [...r].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')); s.append(p); return s; };
export function buildMenu({ sound, closed }) {
  const menu = $('menu'), rows = () => [...menu.querySelectorAll('fieldset')].filter(f => !f.hidden && f.offsetParent), focusOf = f => f.querySelector('input:checked') ?? f.querySelector('input');
  for (const e of menu.querySelectorAll('[data-i]')) e.append(draw(e.dataset.i));
  const turn = (f, by) => { const L = [...f.querySelectorAll('input')], i = L.findIndex(e => e.checked), n = L[(i + by + L.length) % L.length]; n.checked = true; n.dispatchEvent(new Event('change', { bubbles: true })); return n; };
  for (const f of menu.querySelectorAll('.step')) { const b = (t, by) => { const e = document.createElement('button'); e.type = 'button'; e.tabIndex = -1; e.textContent = t; e.setAttribute('aria-hidden', 'true'); e.className = by < 0 ? 'prev' : 'nextb'; e.onclick = () => turn(f, by); return e; }; f.querySelector('legend').after(b('\u25c0', -1)); f.append(b('\u25b6', 1)); f.addEventListener('click', e => { if (e.target.matches('label span, label')) { e.preventDefault(); turn(f, 1); } }); }
  menu.addEventListener('change', () => sound('tick'));
  // up and down go through the rows, left and right change the one you are on
  const act = k => { const R = rows(), a = document.activeElement, here = a?.closest?.('#menu fieldset'), feet = [...menu.querySelectorAll('footer button')]; let i = here ? R.indexOf(here) : feet.includes(a) ? R.length : -1;
    if (k === 'up' || k === 'down') { i = i < 0 ? 0 : i + (k === 'up' ? -1 : 1); if (i < 0) i = R.length; if (i > R.length) i = 0; const e = i === R.length ? $('start') : focusOf(R[i]); e.focus({ preventScroll: true }); (R[i] ?? $('start')).scrollIntoView({ block: 'nearest' }); }
    else if (k === 'left' || k === 'right') { const by = k === 'left' ? -1 : 1; if (here) turn(here, by).focus({ preventScroll: true }); else if (feet.includes(a)) feet[(feet.indexOf(a) + by + feet.length) % feet.length].focus(); }
    else if (k === 'go') { if (a?.matches?.('#menu button')) a.click(); else $('start').click(); } else if (k === 'back') closed(); };
  document.addEventListener('keydown', e => { if (menu.hidden) return; const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'go', Escape: 'back' }[e.key]; if (!k || k === 'go' && e.target.matches('button')) return; e.preventDefault(); e.stopPropagation(); act(k); });
  menu.addEventListener('pointerdown', e => { if (e.target === menu) e.preventDefault(); });
  // a controller: the cross or the stick moves, A plays, B goes back
  let was = '', held = 0; const pad = dt => { const g = [...(navigator.getGamepads?.() ?? [])].find(p => p?.connected); if (!g) return; const b = i => g.buttons[i]?.pressed, x = g.axes[0] ?? 0, y = g.axes[1] ?? 0, k = b(12) || y < -.6 ? 'up' : b(13) || y > .6 ? 'down' : b(14) || x < -.6 ? 'left' : b(15) || x > .6 ? 'right' : b(0) ? 'go' : b(1) ? 'back' : ''; held = k === was ? held + dt : 0; if (k && (k !== was || held > .38 && !/go|back/.test(k))) { if (k === was) held -= .12; was = k; act(k); } was = k; };
  return { pad, focus: () => focusOf(rows()[0])?.focus({ preventScroll: true }) };
}
