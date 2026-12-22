// The career folder and the project television.
const safe = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const Sheets = (() => {
  const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), today = () => { const d = new Date(); return d.getFullYear() + d.getMonth() / 12; };
  const when = (s, end) => { const m = s.trim().match(/^(?:(\w{3}) )?(\d{4})$/); return m ? +m[2] + (m[1] ? (MON.indexOf(m[1]) + (end ? 1 : 0)) / 12 : end ? 1 : 0) : today(); };
  const span = j => { if (!j.when) return null; const [a, b] = j.when.split(' to '); return [when(a), /now$/.test(b || '') ? today() + 1 / 12 : when(b || a, true)]; };

  function career(root, tab = 0) {
    const J = SITE.career, tabs = ['Work', 'Studies', 'Skills'];
    root.innerHTML = `<div class="tabs" role="tablist">${tabs.map((t, i) => `<button type="button" role="tab" id="t${i}" aria-selected="${!i}" aria-controls="folder">${t}</button>`).join('')}</div><div id="folder" role="tabpanel"></div>`;
    const folder = root.querySelector('#folder'), T = [...root.querySelectorAll('[role=tab]')];
    const show = i => { T.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; }); folder.className = 'f' + i; [work, studies, skills][i](); };
    T.forEach((b, i) => { b.onclick = () => show(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + 3) % 3; show(n); T[n].focus(); e.stopPropagation(); } }; });

    function work() {
      const dated = J.map(span).filter(Boolean), a = Math.floor(Math.min(...dated.map(s => s[0]))), b = Math.ceil(today() + .01), pc = v => (v - a) / (b - a) * 100; let at = 0;
      const years = Array.from({ length: b - a }, (_, i) => a + i);
      folder.innerHTML = `<div class="badge" aria-live="polite"></div><div class="years"><div class="axis" aria-hidden="true">${years.map(y => `<span style="left:${pc(y)}%">${String(y).slice(2)}</span>`).join('')}</div>${J.map((j, i) => { const s = span(j); return `<button type="button" data-j="${i}" aria-label="${safe(j.role)}, ${safe(j.at)}"><span class="who">${safe(j.at.split(',')[0])}</span><span class="track">${s ? `<i class="${/now$/.test(j.when) ? 'now' : ''}" style="left:${pc(s[0])}%;width:${Math.max(2.5, pc(s[1]) - pc(s[0]))}%"></i>` : '<em>dates to add</em>'}</span></button>`; }).join('')}</div>`;
      const badge = folder.querySelector('.badge'), rows = [...folder.querySelectorAll('[data-j]')];
      const pick = (i, d = 1) => {
        at = i; const j = J[i], s = span(j), m = s && Math.round((s[1] - s[0]) * 12), open = j.when && /now$/.test(j.when); rows.forEach((r, n) => r.setAttribute('aria-pressed', n === i));
        const len = m ? [m >= 12 ? `${Math.floor(m / 12)} yr` : '', m % 12 ? `${m % 12} mo` : ''].filter(Boolean).join(' ') : '';
        badge.innerHTML = `<div class="slot"></div><div class="head"><b aria-hidden="true">${safe(j.at[0])}</b><div><h3>${safe(j.role)}</h3><p>${safe(j.at)}</p></div></div><dl><div><dt>When</dt><dd>${safe(j.when || 'To add')}</dd></div>${len && !/^\d{4} /.test(j.when) ? `<div><dt>For</dt><dd>${len}</dd></div>` : ''}</dl>${j.what ? `<p>${safe(j.what)}</p>` : ''}${open ? '<span class="stamp">Current</span>' : ''}<nav><button type="button" class="pv">Newer</button><button type="button" class="nx">Older</button></nav>`;
        badge.querySelector('.pv').onclick = () => pick((at - 1 + J.length) % J.length, -1); badge.querySelector('.nx').onclick = () => pick((at + 1) % J.length);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) badge.animate([{ transform: `rotate(${d * 5}deg) translateY(-14px)`, opacity: .2 }, { transform: `rotate(${-d * 1.6}deg)`, opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
      };
      rows.forEach((r, i) => { r.onclick = () => pick(i, i > at ? 1 : -1); }); pick(0);
    }
    function studies() {
      folder.innerHTML = SITE.studies.map(j => { const s = span(j), p = Math.round(Math.max(0, Math.min(1, (today() - s[0]) / (s[1] - s[0]))) * 100); return `<article class="diploma"><h3>${safe(j.role)}</h3><p>${safe(j.at)}</p><p>${safe(j.when)}</p><div class="xp" role="img" aria-label="${p} percent of the course time has passed"><i style="width:${p}%"></i></div><p>${p >= 100 ? 'Completed' : `In progress, ${p}% of the way through`}</p></article>`; }).join('');
    }
    function skills() {
      folder.innerHTML = `<div class="kits">${Object.entries(SITE.skills).map(([g, L], n) => `<section><h3>${safe(g)}</h3><div class="keys">${L.map((s, i) => `<button type="button" class="${i === 0 ? 'hot' : (i + n) % 4 === 3 ? 'cool' : ''}">${safe(s)}</button>`).join('')}</div></section>`).join('')}</div><p>The keyboard this desk runs on. Press them, they are quite satisfying.</p>`;
    }
    show(tab);
  }

  function projects(root, first = 0) {
    const L = SITE.projects; let at = 0, shot = 0, raf = 0, until = 0;
    root.innerHTML = `<div class="set"><div class="tube"><div class="pic"></div><canvas width="120" height="75" aria-hidden="true"></canvas></div><p class="cap"></p><div class="knobs"><button type="button" id="sh-b" aria-label="Previous screenshot">&#9666;</button><span id="sh-n"></span><button type="button" id="sh-f" aria-label="Next screenshot">&#9656;</button></div></div><div class="about" aria-live="polite"></div><div class="carts" role="group" aria-label="Projects">${L.map((p, i) => `<button type="button" data-p="${i}"><span>${safe(p.name)}</span></button>`).join('')}</div>`;
    const $$ = q => root.querySelector(q), pic = $$('.pic'), snow = $$('canvas'), g = snow.getContext('2d'), carts = [...root.querySelectorAll('[data-p]')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fizz = () => { cancelAnimationFrame(raf); if (calm) return; until = performance.now() + 320; let last = 0; const f = t => { if (t > until || !root.isConnected) { snow.style.opacity = 0; return; } raf = requestAnimationFrame(f); if (t - last < 40) return; last = t; snow.style.opacity = 1; const im = g.createImageData(120, 75), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 230; d[i] = v; d[i + 1] = v * 1.02; d[i + 2] = v * .96; d[i + 3] = 255; } g.putImageData(im, 0, 0); }; raf = requestAnimationFrame(f); };
    function screen() {
      const p = L[at], S = p.shots || []; fizz(); $$('.cap').textContent = S[shot]?.caption || p.caption || ''; $$('#sh-n').textContent = S.length ? `${shot + 1} of ${S.length}` : p.slate ? '' : 'No signal'; $$('.knobs').classList.toggle('off', !!p.slate); $$('#sh-b').disabled = $$('#sh-f').disabled = S.length < 2;
      if (S.length) { const im = new Image(); im.alt = S[shot].caption || `${p.name}, screenshot ${shot + 1}`; im.src = S[shot].src; pic.replaceChildren(im); }
      else if (p.slate) pic.innerHTML = `<ul class="slate">${p.slate.map(s => `<li>${safe(s)}</li>`).join('')}</ul>`;
      else pic.innerHTML = `<div class="bars">${['#e9e2cf', '#e0b13e', '#46a0a8', '#5a9a50', '#a3568f', '#c8443a', '#2f5aa8'].map(c => `<i style="background:${c}"></i>`).join('')}</div><p><b>${safe(p.name)}</b>Screenshots to come</p>`;
    }
    function insert(i) { at = i; shot = 0; const p = L[i]; carts.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); const row = $$('.carts'), c = carts[i]; row.scrollLeft = c.offsetLeft - row.offsetLeft - (row.clientWidth - c.offsetWidth) / 2; $$('.about').innerHTML = `<h3>${safe(p.name)}</h3>${p.what ? `<p>${safe(p.what)}</p>` : '<p class="todo">Placeholder: a line about this project goes here.</p>'}${p.link ? `<a href="${safe(p.link)}" target="_blank" rel="noopener">Open the project</a>` : ''}`; screen(); }
    carts.forEach((b, i) => { b.onclick = () => insert(i); });
    const turn = d => { const n = (L[at].shots || []).length; if (n > 1) { shot = (shot + d + n) % n; screen(); } }; $$('#sh-b').onclick = () => turn(-1); $$('#sh-f').onclick = () => turn(1);
    if (L.length) insert(first);
  }

  function about(root) {
    const M = SITE.me;
    root.innerHTML = `<figure class="snap"><img src="${safe(M.photo)}" alt="Prabesh on a stage, smiling, in a grey shirt" width="560" height="700"><figcaption>${safe(SITE.name)}</figcaption></figure><div class="tale"><h3>${safe(M.title)}</h3>${M.story.map(p => `<p>${safe(p)}</p>`).join('')}<dl class="stats">${M.stats.map(([n, v]) => `<div><dt>${safe(n)}</dt><dd><span>${v}</span><i style="width:${v}%"></i></dd></div>`).join('')}</dl></div>`;
  }
  return { Career: career, Projects: projects, About: about };
})();
function openSheet(n, at) { const d = document.getElementById('sheet'), b = document.getElementById('s-body'); document.getElementById('s-name').textContent = { Career: 'Career file', Projects: 'Projects', About: 'About me' }[n]; d.className = n.toLowerCase(); d.showModal(); Sheets[n](b, at); b.scrollTop = 0; }
{
  const id = i => document.getElementById(i), d = id('sheet'); id('s-close').onclick = () => d.close(); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => d.open || id('s-body').replaceChildren());
  const menu = id('m-menu'), open = v => { menu.hidden = !v; id('m-name').setAttribute('aria-expanded', v); };
  id('m-list').innerHTML = TUNES.map((t, i) => `<li><button type="button" data-t="${i}">${safe(t.name)}</button></li>`).join('');
  id('m-vol').value = Math.round(Radio.volume * 100); id('m-vol').oninput = e => Radio.set(e.target.value / 100);
  id('m-play').onclick = () => Radio.on ? Radio.stop() : Radio.play(); id('m-next').onclick = () => Radio.skip(1); id('m-name').onclick = () => open(menu.hidden); id('m-list').onclick = e => { const b = e.target.closest('[data-t]'); if (b) Radio.play(+b.dataset.t); };
  addEventListener('pointerdown', e => { if (!id('player').contains(e.target)) open(false); }); id('player').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { open(false); id('m-name').focus(); } });
  Radio.changed = () => { id('m-play').className = Radio.on ? 'on' : ''; id('m-play').setAttribute('aria-label', Radio.on ? 'Pause music' : 'Play music'); id('m-name').textContent = Radio.name(); id('m-list').querySelectorAll('button').forEach((b, i) => b.toggleAttribute('aria-current', i === Radio.at)); }; Radio.changed();
}
