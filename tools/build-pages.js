// Rebuilds portfolio.html, credits.html, the three game pages, sitemap.xml and the search details in index.html from content.js.
// Run it after editing content.js:  node tools/build-pages.js
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..') + path.sep, S = new Function(fs.readFileSync(D + 'content.js', 'utf8') + '; return SITE;')();
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), U = 'https://dotnetdweeb.com', today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kathmandu' });
// Leave a file alone when only the date would change, so rebuilding twice gives the same result.
const play = require('./play-pages.js'); // /snooker/, /pool/ and /table-tennis/
const undated = s => s.replace(/\r/g, '').replace(/(dateModified":"|<lastmod>)[\d-]+/g, '$1');
const save = (name, text) => { const f = D + name, old = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; if (undated(old) !== undated(text)) { fs.writeFileSync(f, text); console.log('updated ' + name); } };
const job = j => `    <li><h3>${e(j.role)}</h3><p class="at">${e(j.at)}${j.via ? `, through ${e(j.via)}` : ''}, ${e(j.when)}</p>${j.what ? `<p>${e(j.what)}</p>` : ''}</li>`;
const work = p => { const s = (p.shots || [])[0]; return `    <li>${s ? `<img src="${s.src}" alt="${e(p.name)}: ${e(s.caption)}" width="546" height="364" loading="lazy">` : ''}<div><h3>${e(p.name)}</h3><p>${e(p.what)}</p>${/^Recreated/.test(s?.caption || '') ? '<p class="at">The picture is a recreated mockup with sample data.</p>' : ''}${p.link ? `<p><a href="${e(p.link)}">Open ${e(p.name)}</a></p>` : ''}${p.links ? `<p>${p.links.map(([n, u]) => `<a href="${e(u)}">${e(n)}</a>`).join(' &middot; ')}</p>` : ''}</div></li>`; };
const links = [['LinkedIn', S.linkedin], ['GitHub', S.github], ['Instagram', S.instagram], ['Facebook', S.facebook]].filter(l => l[1]);
const title = 'Prabesh Basnet, .NET/AI Developer in Kathmandu, Nepal - dotnetdweeb', desc = 'Prabesh Basnet is a full stack .NET/AI developer in Kathmandu, Nepal. C#, ASP.NET Core, microservices, React and Azure. Experience, projects and contact.';
const person = { '@type': 'Person', '@id': U + '/#prabesh', name: S.name, alternateName: S.handle, url: U + '/', image: U + '/shots/prabesh.webp', jobTitle: 'Full Stack .NET/AI Developer', description: desc, worksFor: { '@type': 'Organization', name: 'Virtual Champs Global' }, affiliation: { '@type': 'CollegeOrUniversity', name: 'Coventry University' }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'Patan Multiple Campus' }, address: { '@type': 'PostalAddress', addressLocality: 'Kathmandu', addressCountry: 'NP' }, knowsAbout: ['.NET', 'C#', 'ASP.NET Core', 'Microservices', 'REST APIs', 'React', 'Angular', 'Azure', 'AWS', 'AI engineering'], sameAs: links.map(l => l[1]) };
const ld = g => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>`;
const site = { '@type': 'WebSite', '@id': U + '/#site', url: U + '/', name: 'dotnetdweeb', alternateName: ['Prabesh Basnet - dotnetdweeb', 'The Dweeb Desk'], inLanguage: 'en', author: { '@id': U + '/#prabesh' } };
save('portfolio.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${desc}">
<meta name="author" content="Prabesh Basnet">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#b8302b">
<link rel="canonical" href="${U}/portfolio">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="dotnetdweeb">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${U}/portfolio">
<meta property="og:image" content="${U}/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="plain.css">
${ld([{ '@type': 'ProfilePage', '@id': U + '/portfolio', url: U + '/portfolio', name: title, dateModified: today, isPartOf: { '@id': U + '/#site' }, mainEntity: { '@id': U + '/#prabesh' } }, person, site])}
</head>
<body>
<header>
  <a class="home" href="index.html">dotnetdweeb</a>
  <nav aria-label="On this page"><a href="#experience">Experience</a> <a href="#projects">Projects</a> <a href="#skills">Skills</a> <a href="#contact">Contact</a></nav>
</header>
<main>
<section class="top">
  <img src="${S.me.photo}" alt="Prabesh Basnet, .NET/AI developer" width="220" height="275">
  <div>
    <h1>Prabesh Basnet</h1>
    <p class="lead">Full stack .NET/AI developer in Kathmandu, Nepal</p>
    <p>${e(S.about)}</p>
    <p>Most of my work is .NET: C# and ASP.NET Core on the server, REST APIs and microservices, with React, Angular or plain JavaScript in front, running on Azure or AWS. I also do AI engineering, and train AI models on code.</p>
    <p><a class="go" href="index.html">Explore my desk</a></p>
  </div>
</section>
<section id="experience">
  <h2>Experience</h2>
  <ul class="jobs">
${S.career.map(job).join('\n')}
  </ul>
</section>
<section id="projects">
  <h2>Projects</h2>
  <ul class="work">
${S.projects.map(work).join('\n')}
  </ul>
</section>
<section id="skills">
  <h2>Skills</h2>
  <dl>
${[...Object.entries(S.skills)].sort((a, b) => (b[0] === 'Back end') - (a[0] === 'Back end')).map(([k, v]) => `    <div><dt>${e(k)}</dt><dd>${v.map(e).join(', ')}</dd></div>`).join('\n')}
  </dl>
</section>
<section>
  <h2>Education</h2>
  <ul class="jobs">
${S.studies.map(job).join('\n')}
  </ul>
</section>
<section id="contact">
  <h2>Contact</h2>
  <p>Looking for a .NET/AI developer, or just want to say hello? LinkedIn is the quickest way to reach me.</p>
  <p class="links">${links.map(([n, u]) => `<a rel="me" href="${e(u)}">${n}</a>`).join(' ')}</p>
</section>
</main>
<footer><p>Prabesh Basnet, also known as dotnetdweeb. <a href="index.html">Back to the desk</a>. <a href="credits.html">Credits</a>. Games: <a href="snooker/index.html">snooker online with friends</a>, <a href="pool/index.html">pool online with friends</a> and <a href="table-tennis/index.html">table tennis online</a>.</p></footer>
</body>
</html>
`);
const own = [
  ['Heroes', [['Batman, Superman, The Flash and the Bat-Signal', 'DC'], ["Captain America, Spider-Man and Thor's hammer", 'Marvel']]],
  ['Anime, manga and manhwa', [['One Piece', 'Eiichiro Oda, Shueisha and Toei Animation'], ['Naruto', 'Masashi Kishimoto and Shueisha'], ['Bleach', 'Tite Kubo and Shueisha'], ['Haikyu!!', 'Haruichi Furudate and Shueisha'], [S.manhwas.join(', '), 'their authors, artists and publishers']]],
  ['Books and films', [['Harry Potter', 'J.K. Rowling and Warner Bros.'], ['The Lord of the Rings', 'the Tolkien Estate, Middle-earth Enterprises and Warner Bros.']]],
  ['Games', [['Dota 2 and the Aegis of Champions', 'Valve'], ['PlayStation', 'Sony Interactive Entertainment'], ['Nintendo Switch', 'Nintendo'], ['The VCG name and logo on my shirt', 'VirtualChamps Global']]],
  ['Football', [['World Cup trophy', 'FIFA'], ['Argentina shirt', 'the Argentine Football Association and its kit maker'], ['Lionel Messi', 'drawn as a fan. He has nothing to do with this site.'], ['The picture of Messi kissing the cup', "my pixel recreation of a press photo from the final, 18 December 2022. The original photo belongs to its photographer. I don't know their name yet, so if it is yours, tell me and I'll add it here."]]],
  ['TV shows', [["Avatar: The Last Airbender", 'Michael Dante DiMartino, Bryan Konietzko and Nickelodeon. The wind dancer is my own original figure and a nod to the show.'], ["The cartoons and sitcoms on the shelves", 'their creators, studios and networks. The covers are my own versions, not the official ones.']]],
];
save('credits.html', `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Credits - Prabesh Basnet, dotnetdweeb</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="The figures and props on Prabesh Basnet's desk are fan art of personal hobbies. Who owns what, and how to get in touch.">
<link rel="canonical" href="${U}/credits">
<link rel="icon" href="favicon.ico" sizes="32x32">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="plain.css">
</head>
<body>
<header><a class="home" href="index.html">dotnetdweeb</a> <nav><a href="portfolio.html">Portfolio</a></nav></header>
<main>
<section>
  <h1>Credits</h1>
  <p class="lead">The things on my desk are my hobbies.</p>
  <p>This is a personal, non-commercial site. The figures, props and covers are pixel fan art of the shows, games, books and heroes I love. Nothing here is for sale, and nobody listed below made, sponsors or endorses this site. All names, characters and trademarks belong to their owners.</p>
</section>
<section>
  <h2>Who owns what</h2>
  <dl>
${own.map(([g, L]) => `    <div><dt>${e(g)}</dt><dd>${L.map(([a, b]) => `<p><b>${e(a)}</b>: ${e(b)}</p>`).join('')}</dd></div>`).join('\n')}
  </dl>
</section>
<section>
  <h2>Made for this site</h2>
  <p>The toys, plushies and pictures in the batcave are photos of my own collection, from my real room in Kathmandu. The characters belong to their owners: DC, Marvel, Eiichiro Oda and Shueisha (One Piece), Koyoharu Gotouge and Shueisha (Demon Slayer), Haruichi Furudate and Shueisha (Haikyu!!), Tadatoshi Fujimaki and Shueisha (Kuroko's Basketball), Tatsuki Fujimoto and Shueisha (Chainsaw Man), The Pokémon Company, Paramount (Teenage Mutant Ninja Turtles), Universal and Illumination (Minions), and Matt Furie (Pepe the Frog).</p>
  <p>The comic page bat, the framed Flash drawing and the small gold cup. Credits: ASK</p>
  <p>The room, the desk, Chopper, the wind dancer and the music are original. The pixel font is <a href="departure-mono-LICENSE.txt">Departure Mono by Helena Zhang</a>, and the blackletter on the scoreboard is <a href="batcave/jacquard-24-LICENSE.txt">Jacquard 24 by the Soft Type Project</a>, both under the SIL Open Font License. The referees' voices were made with <a href="https://github.com/hexgrad/kokoro">Kokoro</a>, a free speech model under the Apache 2.0 licence. The <a href="batcave/index.html">batcave</a> runs on <a href="batcave/vendor/three-LICENSE.txt">three.js</a>, under the MIT License. The cave rock texture is <a href="https://polyhaven.com/a/rock_face_03">rock_face_03 from Poly Haven</a> (CC0).</p>
</section>
<section>
  <h2>Pictures by other people in the batcave</h2>
  ${fs.readFileSync(__dirname + '/batcave-pictures.html', 'utf8').replace(/h2>/g, 'h3>').trim()}
  <p>Sizes were reduced to fit the frames and the screen. Pictures marked ND are shown whole and unchanged.</p>
</section>
<section>
  <h2>Own something here?</h2>
  <p>If you would like a piece credited differently or removed, message me on <a href="${e(S.linkedin)}">LinkedIn</a>.</p>
</section>
</main>
<footer><p><a href="index.html">Back to the desk</a></p></footer>
</body>
</html>
`);
let h = fs.readFileSync(D + 'index.html', 'utf8');
h = h.replace(/<script type="application\/ld\+json">.*?<\/script>/s, () => ld([{ ...site }, person]));
save('index.html', h);
save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/portfolio', '/credits', '/batcave/', ...play.slugs.map(s => `/${s}/`)].map(p => `  <url><loc>${U}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
for (const s of play.make()) console.log(`updated ${s}/index.html`);
