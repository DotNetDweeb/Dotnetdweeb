// Quick checks before the site goes out:  node tools/check.js
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), bad = [], say = m => bad.push(m);
const files = fs.readdirSync(root), pages = files.filter(f => f.endsWith('.html'));

for (const f of files.filter(f => f.endsWith('.js'))) try { execFileSync(process.execPath, ['--check', path.join(root, f)], { stdio: 'pipe' }); } catch (e) { say(`${f} has a syntax error:\n${e.stderr}`); }

const exists = (from, url) => { const u = url.split(/[?#]/)[0]; if (!u || /^(https?:|mailto:|data:)/.test(url)) return; const f = u === '/' ? 'index.html' : u.replace(/^\.?\//, ''); if (!fs.existsSync(path.join(root, f))) say(`${from} points to ${url}, which does not exist`); };
for (const f of pages) { for (const m of read(f).matchAll(/(?:src|href)="([^"]+)"/g)) exists(f, m[1]); if (!/<title>[^<]+<\/title>/.test(read(f))) say(`${f} has no title`); }
for (const m of read('content.js').matchAll(/['"](shots\/[^'"]+)['"]/g)) if (!m[1].includes('name.png')) exists('content.js', m[1]);

for (const f of pages) for (const m of read(f).matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) try { JSON.parse(m[1]); } catch { say(`${f} has broken search details`); }
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
for (const f of walk('batcave')) { // the 3D room
  if (fs.statSync(path.join(root, f)).size > 25 * 1024 * 1024) say(`${f} is over 25 MB, which Cloudflare does not accept`);
  if (f.endsWith('.js')) for (const m of read(f).matchAll(/(?:from|import)\s*['"](\.[^'"]+)['"]/g)) if (!fs.existsSync(path.join(root, path.dirname(f), m[1]))) say(`${f} loads ${m[1]}, which does not exist`);
}
for (const m of read('batcave/index.html').matchAll(/(?:src|href)="([^"]+)"/g)) if (!/^https?:/.test(m[1]) && !fs.existsSync(path.join(root, 'batcave', m[1].split(/[?#]/)[0]))) say(`batcave/index.html points to ${m[1]}, which does not exist`);
const play = require('./play-pages.js'), room = read('batcave/index.html').replace(/\r/g, '');
for (const s of play.slugs) { // the pages people find in a search
  const f = s + '/index.html'; if (!fs.existsSync(path.join(root, f))) { say(`${f} is missing. Run node tools/play-pages.js`); continue; } const h = read(f).replace(/\r/g, '');
  if (h !== play.page(room, s)) say(`${f} is out of date. Run node tools/play-pages.js`); if (!read('sitemap.xml').includes(`/${s}/<`)) say(`${s} is not in sitemap.xml`); if (!fs.existsSync(path.join(root, s, 'share.jpg'))) say(`${s}/share.jpg is missing`);
  for (const m of h.matchAll(/<(?:script|link|a|img)\b[^>]*?(?:src|href)="([^"]+)"/g)) if (!/^https?:/.test(m[1]) && !fs.existsSync(path.join(root, 'batcave', m[1].split(/[?#]/)[0]))) say(`${f} points to ${m[1]}, which does not exist`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) try { JSON.parse(m[1]); } catch { say(`${f} has broken search details`); }
}
try { JSON.parse(read('site.webmanifest')); } catch { say('site.webmanifest is not valid JSON'); }
for (const f of fs.readdirSync(path.join(root, 'shots'))) if (fs.statSync(path.join(root, 'shots', f)).size > 1024 * 1024) say(`shots/${f} is over 1 MB, which is slow on phones`);

if (bad.length) { console.error(bad.map(b => '- ' + b).join('\n')); process.exit(1); }
console.log(`All good: ${pages.length + play.slugs.length} pages checked.`);
