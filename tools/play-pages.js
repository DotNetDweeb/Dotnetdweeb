// Makes /snooker/, /pool/ and /table-tennis/ from batcave/index.html: the same room, opened straight at that game,
// with words of their own for people who arrive from a search.
// Run it after editing batcave/index.html or the words below:  node tools/play-pages.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), U = 'https://dotnetdweeb.com';
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// The words follow what people type into Google, from its own suggestions in January 2027: "snooker online free", "no download",
// "vs computer", "2 player", "3d", "browser game", "billiards online", "ping pong online", and for playing friends "online multiplayer", "with friends", "2 player" and "private room". Each is said once, where it is true.
const aim = ['Drag to aim, or use the arrow keys. Tap a ball to face it.', 'Pull the slider down and let go. With a mouse you can hold the right button, pull back and push through.', 'Tap the white ball in the corner for spin, and raise the cue there to curve the shot.'];
const free = ['Is it free? Do I need to download anything?', 'It is free, with no download, no account and no sign up. You play as a guest. It is a browser game, so it opens on a PC, a laptop, a tablet or a phone.'];
const PAGES = {
  snooker: {
    game: 'snooker', name: 'Snooker', link: 'Snooker online', also: ['Snooker online', 'Online multiplayer snooker', 'Snooker online with friends', '2 player snooker', '3D snooker', 'Snooker browser game'], h1: 'Play snooker online with friends', title: 'Dweeb Cues: Snooker Online Multiplayer | dotnetdweeb',
    desc: 'Dweeb Cues is free 3D snooker online. Send a link for a multiplayer game with friends, or play the computer. 6, 10 or 15 reds, no download, no sign up.',
    lead: 'Free 3D snooker in your browser. Send a friend a link for an online multiplayer game, or play the computer. No download and no sign up.',
    rules: ['Snooker rules and points', ['Pot a red, then a colour, then a red again. Colours come back to the table until the reds are gone.', 'A red is 1 point, yellow 2, green 3, brown 4, blue 5, pink 6 and black 7.', 'When the reds are gone, pot the colours in that order. Most points wins the frame.', 'Missing the right ball or potting the white is a foul, and gives the other player at least 4 points.']],
    how: ['How to play snooker online', aim],
    ask: [free, ['Can I play snooker against the computer?', 'Yes. There are three opponents, easy, normal and hard, and the computer can break too. You can also practise alone.'], ['How do I play snooker online with friends?', 'Press Invite a friend and send the link. They open it in their browser, type a name and your 2 player game starts in a private room. Others with the link can watch and play the winner. You can also share one device.'], ['Is this online multiplayer snooker against strangers?', 'No. Multiplayer is only for people who have your link, so you always know who you are playing.'], ['I am new to snooker. Where do I start?', 'Start with 6 reds on easy, and pick relaxed rules under More options. Aiming lines show where the balls will go.'], ['Does it have full snooker rules?', 'Yes: fouls, free balls, misses and snookers, with 6, 10 or 15 reds and matches up to the best of five frames.']],
  },
  pool: {
    game: 'pool', name: 'Pool', link: 'Pool online', also: ['Pool online', 'Online multiplayer pool', 'Pool online with friends', '8 ball pool with friends', '2 player pool', 'Billiards online', '8 ball pool online', '9 ball pool online', '3D pool game'], h1: 'Play pool online with friends', title: 'Dweeb Cues: 8 Ball Pool Online with Friends | dotnetdweeb',
    desc: 'Dweeb Cues is free 3D pool online: 8 ball, 9 ball and more. Send a link for a multiplayer game with friends, or play the computer. No download, no sign up.',
    lead: 'Free 3D pool and billiards in your browser. Send a friend a link for an online multiplayer game, or play the computer. Play starts 8 ball. Options has 9 ball and four more.',
    rules: ['Six pool games and their rules', [['8 ball pool', 'clear your solids or stripes, then pot the 8.'], ['9 ball pool', 'hit the lowest ball first. Whoever pots the 9 wins.'], ['10 ball', 'like 9 ball, but you call every shot.'], ['Blackball', 'British pub pool with reds and yellows, then the black.'], ['Straight pool', 'any ball counts one point, first to the target.'], ['Speed pool', 'clear the table against the clock.']]],
    how: ['How to play pool online', aim],
    ask: [free, ['Can I play pool against the computer?', 'Yes, on easy, normal or hard. The computer can break as well: toss a coin, lag for it, or choose who starts.'], ['How do I play 8 ball pool online with friends?', 'Press Invite a friend and send the link. They open it in their browser, type a name and your 2 player game starts in a private room. Others with the link can watch and play the winner. You can also share one device.'], ['Is this online multiplayer pool against strangers?', 'No. Multiplayer is only for people who have your link, so you always know who you are playing.'], ['Is this billiards or pool?', 'Both words are used for it. These are the games with six pockets and numbered balls. For the bigger table with reds and colours, play snooker.'], ['Can I practise alone?', 'Yes. Pick Alone to play without an opponent and take shots back, or play speed pool and try to beat your own time.']],
  },
  'table-tennis': {
    game: 'tennis', name: 'Table Tennis', link: 'Table tennis online', also: ['Table tennis online', 'Ping pong online', 'TT game', '3D table tennis', 'Ping pong browser game'], h1: 'Play table tennis online', title: 'Table Tennis Online Free, 3D Ping Pong | dotnetdweeb',
    desc: 'Play table tennis online free in 3D. A quick ping pong (TT) game against the computer on three levels, first to eleven. Works on phone and PC, no download, no sign up.',
    lead: 'A free 3D ping pong game in your browser. Play against the computer, first to eleven, with no download and no sign up.',
    rules: ['Table tennis rules', ['The first to eleven points wins, and you must win by two.', 'The ball has to bounce once on the other side of the net.', 'The serve changes hands every two points, and every point from 10 all.']],
    how: ['How to play table tennis online', ['Move the mouse, or slide your finger, to meet the ball.', 'Swing forward to hit hard, and sideways to aim.', 'Click, tap or press Space to serve.']],
    ask: [free, ['Who do I play against?', 'A robot on three levels: easy, normal or hard. There is no multiplayer yet, so it is always you against the computer.'], ['Are ping pong, TT and table tennis the same?', 'Yes, they are names for the same game. This one uses the normal scoring to eleven.'], ['Does it work on a phone?', 'Yes. Slide your finger to move the bat and flick forward to hit hard.']],
  },
};
const list = L => `<ul>${L.map(t => Array.isArray(t) ? `<li><b>${e(t[0])}:</b> ${e(t[1])}</li>` : `<li>${e(t)}</li>`).join('')}</ul>`;
const page = (src, slug) => {
  const p = PAGES[slug], url = `${U}/${slug}/`, shot = `${url}share.jpg`, swap = (from, to) => { if (!(from instanceof RegExp ? from.test(src) : src.includes(from))) throw new Error(`play-pages: batcave/index.html no longer has ${from}`); src = src.replace(from, () => to); };
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': ['VideoGame', 'WebApplication'], '@id': url + '#game', name: p.game === 'tennis' ? `${p.name} in the batcave` : `Dweeb Cues: ${p.name}`, alternateName: p.game === 'tennis' ? p.also : ['Dweeb Cues', ...p.also], url, description: p.desc, image: shot, inLanguage: 'en', genre: ['Sports', p.game === 'tennis' ? 'Table tennis' : 'Cue sports'], gamePlatform: 'Web browser', applicationCategory: 'GameApplication', operatingSystem: 'Any', browserRequirements: 'Needs JavaScript and WebGL', playMode: p.game === 'tennis' ? 'SinglePlayer' : ['SinglePlayer', 'MultiPlayer'], isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, author: { '@type': 'Person', '@id': U + '/#prabesh', name: 'Prabesh Basnet', url: U + '/' } },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'dotnetdweeb', item: U + '/' }, { '@type': 'ListItem', position: 2, name: 'The batcave', item: U + '/batcave/' }, { '@type': 'ListItem', position: 3, name: p.name, item: url }] }] };
  swap('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Made by tools/play-pages.js from batcave/index.html. Change it there. -->');
  swap('<html lang="en">', `<html lang="en" class="direct" data-game="${p.game}">`); swap('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../batcave/">');
  swap(/<title>.*?<\/title>/, `<title>${e(p.title)}</title>`); swap(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${e(p.desc)}">\n<meta name="robots" content="index, follow, max-image-preview:large">`);
  swap(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`); swap(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${e(p.title)}">`); swap(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${e(p.desc)}">`); swap(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
  swap(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${shot}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">`);
  swap('</head>', `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n</head>`);
  swap(/<div id="load">.*?<\/div>/s, `<div id="load"><main id="start-card">
${p.game === 'tennis' ? '' : '  <p id="brand">Dweeb Cues</p>\n'}  <h1>${e(p.h1)}</h1>
  <p>${e(p.lead)}</p>
  <p id="load-say">Setting up the table</p><i><b id="bar"></b></i>
  <div id="go-row"><button id="go" class="go">Play</button>${p.game === 'tennis' ? '' : '<button id="go-net">Invite a friend</button>'}<button id="go-opt">Options</button></div>
  <details><summary>How to play</summary><h2>${e(p.how[0])}</h2>${list(p.how[1])}<h2>${e(p.rules[0])}</h2>${list(p.rules[1])}</details>
  <details><summary>Questions</summary>${p.ask.map(([q, a]) => `<h2>${e(q)}</h2><p>${e(a)}</p>`).join('')}</details>
  <nav aria-label="More">${Object.entries(PAGES).filter(([s]) => s !== slug).map(([s, q]) => `<a href="../${s}/index.html">${e(q.link)}</a>`).join('')}<a href="index.html">Walk around the batcave</a></nav>
</main></div>`);
  swap(/<noscript>.*?<\/noscript>/s, '<noscript><style>#load i, #load-say { display: none; }</style></noscript>');
  return src;
};
module.exports = { slugs: Object.keys(PAGES), make() { const src = fs.readFileSync(path.join(root, 'batcave/index.html'), 'utf8').replace(/\r/g, ''), done = []; for (const slug of this.slugs) { const f = path.join(root, slug, 'index.html'), t = page(src, slug); fs.mkdirSync(path.dirname(f), { recursive: true }); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8').replace(/\r/g, '') !== t) { fs.writeFileSync(f, t); done.push(slug); } } return done; }, page, root };
if (require.main === module) { const d = module.exports.make(); console.log(d.length ? 'updated ' + d.join(', ') : 'nothing to change'); }
