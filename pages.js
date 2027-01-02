// The five portfolio pages and the collection. Each one fills the panel beside (or under) the thing it belongs to.
const safe = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const Pages = (() => {
  const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), today = () => { const d = new Date(); return d.getFullYear() + d.getMonth() / 12; };
  const when = (s, end) => { const m = s.trim().match(/^(?:(\w{3}) )?(\d{4})$/); return m ? +m[2] + (m[1] ? (MON.indexOf(m[1]) + (end ? 1 : 0)) / 12 : end ? 1 : 0) : today(); };
  const span = j => { const [a, b] = (j.when || '').split(' to '); return [when(a), /now$/.test(b || '') ? today() + 1 / 12 : when(b || a, true)]; };
  const isNow = j => /now$/.test(j.when || ''), long = j => { if (/^\d{4} /.test(j.when)) return ''; const [a, b] = span(j), m = Math.round((b - a) * 12); return [m >= 12 ? `${m / 12 | 0} yr` : '', m % 12 ? `${m % 12} mo` : ''].filter(Boolean).join(' '); };

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, glide = 'cubic-bezier(.2, .8, .2, 1)';
  // a handful of square pixels, moved on a coarse grid like everything else in the room
  function burst(el, colours, n = 14) {
    if (calm) return; const r = el.getBoundingClientRect(), c = document.createElement('canvas'), g = c.getContext('2d'), P = 4, w = 60, h = 50; c.className = 'spark'; c.width = w; c.height = h; Object.assign(c.style, { width: w * P + 'px', height: h * P + 'px', imageRendering: 'pixelated', transform: `translate(${Math.round(r.left + r.width / 2 - w * P / 2)}px, ${Math.round(r.top + r.height / 2 - h * P / 2)}px)` }); document.body.append(c);
    const L = Array.from({ length: n }, (_, i) => ({ x: 30 + (Math.random() - .5) * Math.min(40, r.width / P), y: 26, u: (Math.random() - .5) * 2.6, v: -1.2 - Math.random() * 1.8, c: colours[i % colours.length], life: 12 + Math.random() * 9 })); let t = 0;
    const go = setInterval(() => { g.clearRect(0, 0, w, h); if (++t > 21) { clearInterval(go); c.remove(); return; } for (const b of L) { if (t > b.life) continue; b.x += b.u; b.y += b.v; b.v += .22; g.fillStyle = b.c; g.fillRect(Math.round(b.x), Math.round(b.y), 2, 2); } }, 42);
  }

  // a few lines first, and the rest behind one button
  const more = (root, id, words) => { const b = root.querySelector(`[aria-controls=${id}]`), box = root.querySelector('#' + id); b.onclick = () => { box.hidden = false; b.remove(); Radio.fx('riffle'); box.tabIndex = -1; box.focus({ preventScroll: true }); if (!calm) box.animate([{ transform: 'translateY(-12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: glide }); }; };
  const teaser = (id, words, inner) => `<button type="button" class="btn more" aria-controls="${id}">${words}${icon('down', 24)}</button><div id="${id}" hidden>${inner}</div>`;

  function me(root) {
    const M = SITE.me, p = t => `<p>${safe(t)}</p>`;
    root.innerHTML = `<div class="about"><figure class="snap"><img src="${safe(M.photo)}" alt="Prabesh on a stage, smiling, in a grey shirt" width="560" height="700"><figcaption>${safe(SITE.name)}</figcaption></figure><div class="tale"><p class="lead">${safe(SITE.about)}</p></div></div>
      ${teaser('m-more', 'More about me', `<h3>${safe(M.title)}</h3>` + M.story.map(p).join('') + `<dl class="stats">${M.stats.map(([n, v]) => `<div><dt>${safe(n)}</dt><dd><span>${v}</span><i style="--v:${v}"></i></dd></div>`).join('')}</dl>`)}`; more(root, 'm-more');
  }

  // The career file: the staff badge of one job, beside all the years. Studies have a tab of their own.
  // A phone gets the same jobs the way it gets the projects: one on the screen, and the arrows or a swipe for the next
  const phone = matchMedia('(max-aspect-ratio: 11/10) and (max-width: 699px), (max-height: 480px)');
  function work(root, part, tools) {
    const J = SITE.career, tabs = ['Work', 'Studies'];
    root.innerHTML = `<div class="tabs" role="tablist">${tabs.map((t, i) => `<button type="button" role="tab" id="t${i}" aria-controls="folder">${t}</button>`).join('')}</div><div id="folder" role="tabpanel"></div>`;
    const folder = root.querySelector('#folder'), T = [...root.querySelectorAll('[role=tab]')]; let was = -1;
    const open = i => { if (i === was) return; T.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; }); folder.className = 'f' + i; folder.setAttribute('aria-labelledby', 't' + i); folder.classList.toggle('deck', phone.matches); tools.keys(null); if (phone.matches) deck([J, SITE.studies][i], i); else [jobs, studies][i](); if (was >= 0) Radio.fx('ui'); was = i; };
    T.forEach((b, i) => { b.onclick = () => open(i); b.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { open(1 - i); T[1 - i].focus(); e.stopPropagation(); } }; });

    phone.onchange = () => { if (!folder.isConnected) return; const i = was; was = -1; open(i); }; // the phone was turned round

    function deck(all, school) {
      const L = []; for (const j of all) L.at(-1)?.[0].at === j.at && !school ? L.at(-1).push(j) : L.push([j]); // the jobs at one company share a screen
      const N = L.length, time = c => c.some(j => /^\d{4} /.test(j.when)) ? '' : long({ when: `${c.at(-1).when.split(' to ')[0]} to ${c[0].when.split(' to ')[1]}` });
      const did = c => c.map(j => { const [x, y] = span(j), p = Math.round(Math.max(0, Math.min(1, (today() - x) / (y - x))) * 100); return j.what || (school ? (p >= 100 ? 'Completed.' : `${p}% of the way through.`) : ''); }).filter(Boolean).map(t => `<p>${safe(t)}</p>`).join(''); let at = -1;
      const slate = c => { const len = school ? '' : time(c), one = c.length === 1; return `<ul class="slate">${c[0].via ? `<li>Through ${safe(c[0].via)}</li>` : ''}${c.map(j => `<li>${safe(j.role)}<small>${safe(j.when)}</small></li>`).join('')}${len ? `<li>${len}${one ? '' : ' in all'}</li>` : ''}</ul>`; };
      folder.innerHTML = `<div class="bar"><button type="button" class="chip knob pv" aria-label="${school ? 'Previous' : 'Newer job'}">${icon('left')}</button><p aria-live="polite"><b></b><span></span></p><button type="button" class="chip knob nx" aria-label="${school ? 'Next' : 'Older job'}">${icon('right')}</button></div><div class="full"><div class="set"></div><div class="info"></div></div>`;
      const q = c => folder.querySelector(c), set = q('.set'), info = q('.info'), name = q('.bar b'), no = q('.bar span'), bar = q('.bar'), full = q('.full');
      const fill = i => { const c = L[i]; name.textContent = c[0].at; no.textContent = `${i + 1} of ${N}`; set.innerHTML = slate(c); info.innerHTML = did(c); };
      let bh = 0, fh = 0; L.forEach((_, i) => { fill(i); bh = Math.max(bh, bar.offsetHeight); fh = Math.max(fh, full.offsetHeight); }); bar.style.minHeight = bh + 'px'; if (innerHeight > 700) full.style.minHeight = fh + 'px'; // room for the longest one, so nothing jumps. A short phone fills its screen instead
      const show = (i, d) => { at = i; fill(i); if (!d) return; Radio.fx('click'); tools.buzz(8); if (calm) return; for (const e of [set.firstChild, info, name]) e.animate([{ transform: `translateX(${d * 40}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: glide }); };
      const turn = d => show((at + d + N) % N, d); q('.pv').onclick = () => turn(-1); q('.nx').onclick = () => turn(1); tools.keys(turn); show(0);
      let x0 = 0, y0 = 0; folder.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
      folder.ontouchend = e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (phone.matches && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(dx < 0 ? 1 : -1); };
    }
    function jobs() {
      const S = J.map(span), a = Math.floor(Math.min(...S.map(s => s[0]))), b = Math.ceil(today() + .01), pc = v => (v - a) / (b - a) * 100, years = Array.from({ length: b - a }, (_, i) => a + i); let at = -1;
      folder.innerHTML = `<div class="hang"><div class="badge" aria-live="polite"></div></div><div class="map"><div class="axis" aria-hidden="true">${years.map(y => `<span style="left:${pc(y)}%">${String(y).slice(2)}</span>`).join('')}</div><div class="years">${J.map((j, i) => `<button type="button" data-j="${i}" aria-label="${safe(j.role)}, ${safe(j.at)}, ${safe(j.when)}"><span class="who">${safe(j.at.split(',')[0])}</span><span class="track"><i class="${isNow(j) ? 'now' : ''}" style="left:${pc(S[i][0])}%;width:${Math.max(2.5, pc(S[i][1]) - pc(S[i][0]))}%"></i></span></button>`).join('')}</div></div>`;
      const badge = folder.querySelector('.badge'), rows = [...folder.querySelectorAll('[data-j]')];
      const pick = (i, quiet) => { if (i === at) return; at = i; const j = J[i], len = long(j); rows.forEach((r, n) => r.setAttribute('aria-pressed', n === i));
        badge.innerHTML = `<div class="slot"></div><div class="head"><b aria-hidden="true">${safe(j.at[0])}</b><div><h3>${safe(j.role)}</h3><p>${safe(j.at)}</p></div></div><dl>${j.via ? `<div><dt>Via</dt><dd>${safe(j.via)}</dd></div>` : ''}<div><dt>When</dt><dd>${safe(j.when)}</dd></div>${len ? `<div><dt>For</dt><dd>${len}</dd></div>` : ''}</dl>${j.what ? `<p>${safe(j.what)}</p>` : ''}${isNow(j) ? '<span class="stamp">Current</span>' : ''}<nav><button type="button" class="btn pv">${icon('left', 24)}Newer</button><button type="button" class="btn nx">Older${icon('right', 24)}</button></nav>`;
        for (const [c, d] of [['.pv', -1], ['.nx', 1]]) badge.querySelector(c).onclick = () => { pick((at + d + J.length) % J.length); badge.querySelector(c).focus({ preventScroll: true }); }; if (!quiet) Radio.fx('key'); };
      const see = () => { const low = document.getElementById('p-head').getBoundingClientRect().bottom, d = folder.getBoundingClientRect().top - low - 6; if (innerWidth / innerHeight < 1.1 && d < -6) document.getElementById('p-scroll').scrollBy({ top: d }); }; // on a phone the badge is above the years, so bring it back into view
      rows.forEach((r, i) => { r.onclick = () => { see(); pick(i); }; r.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && rows[i + d]) { e.preventDefault(); e.stopPropagation(); rows[i + d].focus(); pick(i + d); } }; });
      pick(0, true);
    }
    function studies() {
      folder.innerHTML = SITE.studies.map(j => { const [x, y] = span(j), p = Math.round(Math.max(0, Math.min(1, (today() - x) / (y - x))) * 100); return `<section class="diploma"><p class="at">${safe(j.when)}</p><h3>${safe(j.role)}</h3><p>${safe(j.at)}</p><div class="xp" role="img" aria-label="${p} percent of the course time has passed"><i style="--v:${p}"></i></div><p class="what">${p >= 100 ? 'Completed' : `${p}% of the way through`}</p></section>`; }).join('');
    }
    open(part === 'studies' ? 1 : 0);
  }

  // Every skill is a key. Press one and the little screen says where I used it
  function skills(root) {
    root.innerHTML = `<p class="lcd" aria-live="polite"><b>&gt;</b> <span>Press a key to see where I've used it.</span></p><div class="board">${Object.entries(SITE.skills).map(([g, L]) => `<section class="kit"><h4>${safe(g)}</h4><div class="keys">${L.map(s => `<button type="button" aria-pressed="false">${safe(s)}</button>`).join('')}</div></section>`).join('')}</div>`;
    const words = s => new RegExp(`(^|[^\\w.#])${s.replace(/s$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?(?![\\w#+]|\\.\\w)`, 'i'), places = s => [...SITE.projects.filter(p => words(s).test([p.what, ...(p.slate || [])].join(' '))).map(p => p.name), ...SITE.career.filter(j => !SITE.projects.some(p => j.at.startsWith(p.name + ' ')) && words(s).test(`${j.role} ${j.what || ''}`)).map(j => j.at.split(',')[0])], out = root.querySelector('.lcd span'), K = [...root.querySelectorAll('.keys button')];
    K.forEach(b => { b.onclick = () => { K.forEach(x => x.setAttribute('aria-pressed', x === b)); Radio.fx('key'); const L = [...new Set(places(b.textContent))]; out.textContent = `${b.textContent}: ${L.length ? L.slice(0, 4).join(', ') : 'part of the everyday toolbox'}`; }; });
  }

  // One television, one channel for each project. The arrows, the arrow keys and a swipe all change the channel.
  function projects(root, part, tools) {
    const L = SITE.projects, N = L.length; let at = -1, pic = 0, hiss = 0;
    root.innerHTML = `<div class="set"><canvas class="snow" width="60" height="40" aria-hidden="true"></canvas></div><p class="cap" aria-live="polite"></p>
      <div class="bar"><button type="button" class="chip knob pv" aria-label="Previous project">${icon('left')}</button><p aria-live="polite"><b></b><span></span></p><button type="button" class="chip knob nx" aria-label="Next project">${icon('right')}</button></div>
      <div class="strip" role="group" aria-label="Pictures of this project"></div><div class="info"></div>`;
    const q = s => root.querySelector(s), set = q('.set'), fuzz = q('.snow'), strip = q('.strip'), info = q('.info'), title = q('.bar b'), no = q('.bar span'), cap = q('.cap');
    const snow = () => { if (calm) return; const g = fuzz.getContext('2d'); let t = 0; clearInterval(hiss); fuzz.style.opacity = .85; hiss = setInterval(() => { if (++t > 5) { clearInterval(hiss); fuzz.style.opacity = 0; return; } for (let y = 0; y < 40; y++) for (let x = 0; x < 60; x++) { const v = Math.random() * 255 | 0; g.clearRect(x, y, 1, 1); g.fillStyle = `rgba(${v},${v},${v},${1 - t * .16})`; g.fillRect(x, y, 1, 1); } }, 45); };
    const screen = p => { // the pictures of one project side by side, or a slate of words when it has none
      const S = p.shots || [], e = document.createElement('div'); let due = 0; e.className = 'reel'; e.setAttribute('role', 'group'); e.setAttribute('aria-label', p.name); e.innerHTML = S.length ? S.map((s, n) => `<button type="button" data-s="${n}"><img src="${safe(s.src)}" alt="${safe(s.caption)}" ${n ? 'loading="lazy"' : ''} width="1200" height="800" draggable="false"></button>`).join('') : `<ul class="slate">${(p.slate || []).map(s => `<li>${safe(s)}</li>`).join('')}</ul>`;
      e.onscroll = () => { due ||= requestAnimationFrame(() => { due = 0; if (e.isConnected && L[at] === p) picture(Math.max(0, Math.min(S.length - 1, Math.round(e.scrollLeft / e.clientWidth)))); }); }; e.onclick = v => { const b = v.target.closest('[data-s]'); if (b && !swiped) tools.large(S[b.dataset.s]); };
      let x0 = 0, y0 = 0, l0 = 0, swiped = false; e.addEventListener('touchstart', v => { x0 = v.touches[0].clientX; y0 = v.touches[0].clientY; l0 = e.scrollLeft; swiped = false; }, { passive: true });
      // at the first or last picture the swipe belongs to the TV, not to the browser's own "go back" swipe
      e.addEventListener('touchmove', v => { const dx = v.touches[0].clientX - x0, dy = v.touches[0].clientY - y0; if (v.cancelable && Math.abs(dx) > Math.abs(dy) && (dx > 0 ? l0 <= 4 : l0 >= e.scrollWidth - e.clientWidth - 4)) v.preventDefault(); }, { passive: false });
      e.addEventListener('touchend', v => { const dx = v.changedTouches[0].clientX - x0, dy = v.changedTouches[0].clientY - y0; if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return; if (dx < 0 && l0 >= e.scrollWidth - e.clientWidth - 4) { swiped = true; turn(1); } else if (dx > 0 && l0 <= 4) { swiped = true; turn(-1); } }, { passive: true }); return e;
    };
    function picture(n) { const p = L[at], S = p.shots || []; if (n === pic) return; pic = n; cap.textContent = S[n]?.caption || p.caption || ''; [...strip.children].forEach((b, i) => { b.setAttribute('aria-pressed', i === n); if (i === n) strip.scrollLeft = b.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2; }); tools.tube(S[n]?.src || ''); }
    function show(i, d) {
      if (i === at) return; const old = [...set.querySelectorAll('.reel')], first = at < 0, p = L[i], S = p.shots || [], e = screen(p); at = i; pic = -1; old.slice(0, -1).forEach(x => x.remove()); set.prepend(e); const last = old.at(-1); if (last) { last.classList.add('gone'); last.inert = true; }
      title.textContent = p.name; no.textContent = `${i + 1} of ${N}`;
      strip.innerHTML = S.length > 1 ? S.map((s, n) => `<button type="button" aria-label="${safe(s.caption)}"><img src="${safe(s.src)}" alt="" width="1200" height="800" draggable="false"></button>`).join('') : ''; [...strip.children].forEach((b, n) => { b.onclick = () => { Radio.fx('tick'); e.scrollTo({ left: n * e.clientWidth, behavior: calm ? 'auto' : 'smooth' }); }; });
      info.innerHTML = `<p>${safe(p.what)}</p>${p.link ? `<a class="btn" href="${safe(p.link)}" target="_blank" rel="noopener">Open it${icon('out', 24)}</a>` : ''}${p.links ? `<div class="two">${p.links.map(([n, u]) => `<a class="btn" href="${safe(u)}" target="_blank" rel="noopener">${safe(n)}${icon('out', 24)}</a>`).join('')}</div>` : ''}`; picture(0);
      if (first || calm) { last?.remove(); if (first && !calm) e.classList.add('crt'); return; }
      const o = { duration: 420, easing: glide }; e.animate([{ transform: `translateX(${d * 100}%)` }, { transform: 'none' }], o); const a = last.animate([{ transform: 'none' }, { transform: `translateX(${d * -100}%)` }], { ...o, fill: 'forwards' }); a.onfinish = () => last.remove(); info.animate([{ transform: `translateX(${d * 32}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: glide }); title.animate([{ transform: `translateX(${d * 24}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: glide }); snow(); Radio.fx('click'); tools.buzz(8);
    }
    const turn = d => show((at + d + N) % N, d);
    for (const [k, d] of [['.pv', -1], ['.nx', 1]]) q(k).onclick = e => { turn(d); const b = e.currentTarget; b.style.setProperty('--k', d * 8 + 'px'); b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); };
    tools.keys(turn);
    { let x0 = 0, y0 = 0; info.addEventListener('touchstart', v => { x0 = v.touches[0].clientX; y0 = v.touches[0].clientY; }, { passive: true }); info.addEventListener('touchmove', v => { if (v.cancelable && Math.abs(v.touches[0].clientX - x0) > Math.abs(v.touches[0].clientY - y0)) v.preventDefault(); }, { passive: false }); info.addEventListener('touchend', v => { const dx = v.changedTouches[0].clientX - x0, dy = v.changedTouches[0].clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(dx < 0 ? 1 : -1); }, { passive: true }); }
    show(0, 1);
  }

  // Kathmandu through the day, 160 by 60: the hills, Swayambhu on its mound, and the sun or the moon going over
  const SKY = [[0, '#141c33', '#33496a'], [4.6, '#1a2440', '#4a4c72'], [6, '#5a6a94', '#f0a066'], [8, '#6db1cf', '#cfe3d6'], [15.5, '#62a8cc', '#d6e2c8'], [17.6, '#56688f', '#f2a65a'], [19, '#2a2f55', '#a8575a'], [20.5, '#161f39', '#3a4a6c'], [24, '#141c33', '#33496a']];
  function sky(c, h) {
    const k = kit(c.getContext('2d')), { px, ell, poly } = k, mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join(''); let i = 0; while (SKY[i + 1][0] <= h) i++; const [h0, a0, b0] = SKY[i], [h1, a1, b1] = SKY[i + 1], u = (h - h0) / (h1 - h0), top = mix(a0, a1, u), low = mix(b0, b1, u), day = Math.max(0, Math.min(1, Math.min(h - 5.2, 18.8 - h) / 1.4)), night = 1 - day;
    for (let y = 0; y < 8; y++) px(0, y * 6, 160, 6, mix(top, low, y / 7)); if (night > .4) for (let n = 0; n < 34; n++) px(n * 47 % 160, n * 23 % 34, 1, 1, n % 4 ? '#8d9fc4' : '#f4ead2');
    const sun = (h - 5.5) / 13, moon = ((h + 6) % 24) / 12; if (sun > 0 && sun < 1) { const x = Math.round(8 + sun * 144), y = Math.round(44 - Math.sin(sun * Math.PI) * 34); ell(x, y, 6, 6, '#ffe08a'); ell(x, y, 4, 4, '#fff3c4'); } if (moon > 0 && moon < 1) { const x = Math.round(8 + moon * 144), y = Math.round(44 - Math.sin(moon * Math.PI) * 34); if (night > .3) { ell(x, y, 5, 5, '#efe9d2'); ell(x + 2, y - 1, 4, 4, mix(top, low, y / 60)); } }
    const far = mix('#2b3a58', '#8fa9b8', day), mid = mix('#1d2c42', '#5c8a72', day), near = mix('#121c2a', '#3f6b4c', day), snowy = mix('#8b9ab8', '#ffffff', day);
    poly([[0, 60], [0, 36], [18, 26], [34, 36], [58, 17], [76, 34], [98, 22], [118, 36], [138, 24], [160, 38], [160, 60]], far); for (const [x, y] of [[18, 26], [58, 17], [98, 22], [138, 24]]) poly([[x, y], [x + 6, y + 5], [x + 2, y + 4], [x - 1, y + 7], [x - 6, y + 5]], snowy);
    poly([[0, 60], [0, 48], [30, 42], [56, 50], [80, 40], [104, 38], [128, 46], [160, 44], [160, 60]], mid);
    const X = 104, w = mix('#a9a48f', '#fff8e4', day), g = mix('#c08a26', '#f0bf3c', day); ell(X, 40, 10, 6, w); px(X - 11, 40, 23, 3, w); px(X - 4, 30, 8, 5, g); px(X - 3, 32, 2, 1, '#20304a'); px(X + 1, 32, 2, 1, '#20304a'); for (let n = 0; n < 6; n++) px(X - 3 + (n >> 1), 28 - n * 2, 6 - (n >> 1) * 2, 2, n % 2 ? mix('#94641c', '#d99a2a', day) : g); px(X - 1, 14, 2, 3, g);
    for (let n = 0; n < 9; n++) { px(X - 10 - n * 5, 26 + n * 2 - (n > 4 ? n - 4 : 0), 3, 2, ['#2f5aa8', '#f1e4c3', '#c8342f', '#4b8a4a', '#f0bf3c'][n % 5]); }
    poly([[0, 60], [0, 54], [40, 52], [90, 55], [160, 51], [160, 60]], near); for (let n = 0; n < 22; n++) { const x = n * 7 + (n * 5 % 4), t = 4 + n * 7 % 5; if (Math.abs(x - X) < 8) continue; px(x, 58 - t, 5, t + 2, mix(['#2a2430', '#33272c', '#262c3a'][n % 3], ['#b5663f', '#e3cf9d', '#c98a5a'][n % 3], day)); px(x + 1 + n % 2, 59 - t, 1, 1, night > .5 && n % 3 ? '#ffd45c' : '#3b2a2a'); px(x + 3, 60 - t, 1, 1, night > .5 && n % 2 ? '#f0a23c' : '#3b2a2a'); }
  }
  function contact(root, part, tools) {
    const now = () => { const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' }).split(':'); return h % 24 + m / 60; }, clock = h => { const m = Math.floor(h * 60 + .01) % 1440, H = m / 60 | 0; return `${H % 12 || 12}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`; }, doing = h => h < 7 ? 'I should be asleep. I am probably not.' : h < 18 ? 'I am most likely at this desk.' : 'I am most likely watching something.';
    root.innerHTML = `<p class="lead">Looking for a .NET/AI developer, or just want to say hello? LinkedIn is the quickest way to reach me.</p>
      <a class="btn go wide" href="${safe(SITE.linkedin)}" target="_blank" rel="noopener">Message me on LinkedIn${icon('out', 24)}</a>
      <div class="sky"><canvas width="160" height="60" aria-hidden="true"></canvas><input type="range" min="0" max="23.9" step="0.1" aria-label="Time in Kathmandu"></div><p class="time"></p>
      <div class="two">${[['GitHub', SITE.github], ['Instagram', SITE.instagram], ['Facebook', SITE.facebook]].filter(l => l[1]).map(([n, u]) => `<a class="btn" href="${safe(u)}" target="_blank" rel="noopener">${n}${icon('out', 24)}</a>`).join('')}<button type="button" class="btn" id="share">Share${icon('share', 24)}</button></div>
      <h3>Before you go</h3><p>The PC on the desk works, and it has a small game on it.</p><button type="button" class="btn" data-go="pc">Use the PC${icon('pc', 24)}</button>
      <p class="fine"><a href="portfolio.html">Plain text version</a> <a href="credits.html">Credits</a></p>`;
    const c = root.querySelector('.sky canvas'), dial = root.querySelector('.sky input'), told = root.querySelector('.time'); let back = 0, slide = 0;
    const set = (h, live) => { sky(c, h); told.innerHTML = live ? `It is <b>${clock(h)}</b> in Kathmandu. ${doing(h)} <span>Drag the sky.</span>` : `At <b>${clock(h)}</b> in Kathmandu: ${doing(h).toLowerCase().replace(/\bi\b/g, 'I')}`; };
    const reset = () => { let h = +dial.value; clearInterval(slide); const go = () => { if (!c.isConnected) return clearInterval(slide); const n = now(), d = n - h; if (Math.abs(d) < .4 || calm) { clearInterval(slide); dial.value = n; set(n, true); } else { h += d * .25; dial.value = h; set(h); } }; slide = setInterval(go, 60); };
    dial.oninput = () => { clearTimeout(back); clearInterval(slide); set(+dial.value); back = setTimeout(reset, 2600); }; dial.onkeydown = e => e.stopPropagation(); dial.value = now(); set(now(), true); const each = setInterval(() => { if (!c.isConnected) return clearInterval(each); if (document.activeElement !== dial && !back) set(now(), true); }, 30000);
    const b = root.querySelector('#share'), text = b.innerHTML; b.onclick = async () => { const url = 'https://dotnetdweeb.com/'; try { if (navigator.share) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); b.textContent = 'Link copied'; setTimeout(() => { b.innerHTML = text; }, 1800); } } catch {} };
  }

  function items(root, part, tools) {
    const { stops, seen, thumb } = tools, groups = [...new Set(stops.map(s => s.g))], n = stops.filter(s => seen.has(s.id)).length;
    root.innerHTML = `<p class="lead">${n === stops.length ? 'You found everything. Chopper is impressed.' : n ? `${n} found, ${stops.length - n} still out there. Tap a question mark for a hint.` : 'Nothing found yet. Tap things in the room, or tap a question mark here for a hint.'}</p><div class="xp big" role="img" aria-label="${n} of ${stops.length} found"><i style="--v:${n / stops.length * 100}"></i></div>${groups.map(g => { const L = stops.filter(s => s.g === g); return `<h3>${safe(g)}<span>${L.filter(s => seen.has(s.id)).length}/${L.length}</span></h3><ul class="bag">${L.map(s => seen.has(s.id) ? `<li class="rise"><button type="button" data-id="${s.id}" style="--r:${(s.id.length * 7 % 5 - 2) * 1.5}deg"><i></i><span>${safe(s.name)}</span></button></li>` : `<li><button type="button" class="new" data-id="${s.id}" aria-label="Not found yet. Show me where"><i>${icon('lock', 36)}</i><span>???</span></button></li>`).join('')}</ul>`; }).join('')}<p class="fine">The figures and props are fan art of my hobbies. <a href="credits.html">Credits</a></p>`;
    root.querySelectorAll('.bag button').forEach(b => { const s = stops.find(s => s.id === b.dataset.id); if (seen.has(s.id)) b.firstChild.append(thumb(s, 96)); b.onclick = () => seen.has(s.id) ? tools.go(s.id) : tools.hint(s); });
  }
  return { burst, me, work, projects, skills, contact, items };
})();
{
  const id = i => document.getElementById(i), menu = id('m-menu'), open = v => { menu.hidden = !v; id('m-name').setAttribute('aria-expanded', v); };
  id('m-list').innerHTML = TUNES.map((t, i) => `<li><button type="button" data-t="${i}">${safe(t.name)}</button></li>`).join('');
  id('m-vol').value = Math.round(Radio.volume * 100); id('m-vol').oninput = e => Radio.set(e.target.value / 100);
  id('m-play').onclick = () => Radio.on ? Radio.stop() : Radio.play(); id('m-name').innerHTML = icon('note') + icon('menu'); id('m-name').onclick = () => open(menu.hidden); id('m-list').onclick = e => { const b = e.target.closest('[data-t]'); if (b) Radio.play(+b.dataset.t); };
  addEventListener('pointerdown', e => { if (!id('player').contains(e.target)) open(false); }); id('player').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { open(false); id('m-name').focus(); } });
  Radio.changed = () => { id('m-play').innerHTML = icon(Radio.on ? 'pause' : 'play'); id('m-play').setAttribute('aria-label', Radio.on ? 'Pause music' : 'Play music'); id('q-play').innerHTML = `${icon(Radio.on ? 'pause' : 'play')}${Radio.on ? 'Pause' : 'Play'} the music`; id('m-now').textContent = Radio.on ? 'Now playing' : 'Paused'; id('m-list').querySelectorAll('button').forEach((b, i) => b.toggleAttribute('aria-current', i === Radio.at)); }; Radio.changed();
}
