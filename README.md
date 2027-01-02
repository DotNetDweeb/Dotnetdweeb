# The Dweeb Desk v2

My portfolio, drawn as a pixel-art desk you can click around. Live at [dotnetdweeb.com](https://dotnetdweeb.com).

![A pixel-art desk with a name plaque, a keyboard and a white dog asleep underneath](share.jpg)

It starts with five short stops: about me, career, projects, skills and contact. After that the whole room opens up, with things to click on every shelf and a dog called Chopper who gets up and wanders about. A cave at the right end of the room leads to the batcave, a 3D room where you can play snooker, pool and table tennis. If you only want the facts, there is a [text version](https://dotnetdweeb.com/portfolio).

It is plain HTML, CSS and JavaScript. There is no framework, nothing to install and no build step. Almost everything in the room is drawn in code on a canvas.

## What is new in v2

- The batcave: a 3D room behind the cave, with snooker, six kinds of pool, table tennis, darts and things to throw.
- Dweeb Cues, the snooker and pool game, plays like a full game: coin toss or lag for the break, match rules, cue controls with spin, television cameras, slow motion and replays. Pool is 8 ball, 9 ball, 10 ball, blackball, straight pool and speed pool. Snooker has five rule sets, from the official world rules to Typical Nepali, with fouls shown again and reshots. A referee makes the calls, and the batcave's four records play while you do.
- Play a friend online: an invite link opens straight at the pool or snooker table. Others with the link watch and play the winner.
- A scoreboard for snooker, pool and table tennis, on easy, normal and hard. The top 5 in each game go in the Hall of Fame.
- A collection shelf with pieces from my own room, and a TV with childhood shows.
- A shorter portfolio, new controls made for phones, and a view of the whole room.
- Chopper redrawn, with new ways to walk, trot and run.

Version 1 was the desk on its own, online since 23 December 2026.

## How it was built

I planned, tested and gave the feedback. Claude wrote the code. These numbers cover both versions, from 22 to 29 December 2026.

| | |
| --- | --- |
| Prompts I wrote | about 250 |
| Preview versions made for review | 64 |
| Working time | about 14.5 hours over five days |
| Tokens written by Claude | 2.8 million |
| Tokens in total | about 307 million |

Most of the total is Claude rereading the project as it worked: 292 million tokens came from its cache. The time is estimated from the message times, leaving out breaks of 15 minutes or more. The token counts leave out the planning chat.

## Run it

Clone the repository and open `index.html` in a browser. The batcave needs a small web server, because browsers do not load 3D files straight from a folder: `npx wrangler dev` runs the whole site as Cloudflare does.

## Change the words

Everything I say on the site lives in `content.js`: the About text, career, projects, skills, links and every card in the room. Project pictures go in `shots/`.

After editing it, rebuild the text pages and run the checks. Both need [Node.js](https://nodejs.org).

```
node tools/build-pages.js
node tools/check.js
```

Edit `portfolio.html` and `credits.html` through `tools/build-pages.js`, because the build overwrites them.

## Publish

Cloudflare Workers is connected to this repository and publishes every push to `main` with `npx wrangler deploy`. `wrangler.jsonc` holds the settings, and `.assetsignore` lists the files that stay off the live site.

GitHub Actions checks the code, links and pictures on each push. It reports problems but does not hold back the publish, so run the checks before pushing.

## The scoreboard

Beating the computer in the batcave lets a visitor save a name and a score. The first deploy makes the database by itself. My own scores need a password: in Cloudflare, open the Worker, then Settings, Variables and Secrets, and add a secret called `ADMIN_PASSWORD` with at least 10 characters. It is never kept in this repository. To try it locally, put `ADMIN_PASSWORD=something-long` in a file called `.dev.vars`, which Git ignores.

## Playing online

Each invite link (`/join/CODE`) is a room in a Cloudflare Durable Object, made by `rooms.js`. Whoever shoots works the shot out and sends it together with the table as it will be afterwards, and everybody else plays the same shot. That only works if every browser gets exactly the same answer, so `physics.js` uses its own `sin`, `cos` and `len` instead of the ones in `Math`, which differ between browsers. Keep it that way. Rooms close a day after the last shot.

## What is where

| File | What it does |
| --- | --- |
| `content.js` | Words, links and projects |
| `scene.js` | The room, the desk and the lighting |
| `real.js`, `trophies.js`, `gallery.js` | The things on the shelves and walls |
| `chopper.js` | Chopper |
| `music.js` | The tunes, played by the browser as notes |
| `pages.js`, `icons.js` | The Me, Work, Projects, Contact and Collection pages, and the pixel icons |
| `play.js` | What each thing does when touched, and what can be thrown |
| `app.js` | Clicking, moving around and the PC |
| `cave.js` | The cave at the end of the room and the way into it |
| `batcave/` | The 3D room, a page of its own that loads only when somebody goes in |
| `snooker/`, `pool/`, `table-tennis/` | The pages people find in a search. Each opens the batcave straight at that game. `node tools/play-pages.js` makes them from `batcave/index.html`, so run it after changing that file |
| `worker.js` | The scoreboard's small server: saves scores in a Cloudflare Durable Object |
| `rooms.js` | The online rooms: one Durable Object for each invite link, asleep between shots |
| `batcave/js/online.js`, `match.js` | The page's side of an online game, and what both sides agree on |
| `portfolio.html`, `credits.html`, `plain.css` | The text pages |
| `wrangler.jsonc`, `.assetsignore`, `_headers` | Cloudflare settings, security and caching |
| `tools/` | The page builder and the checks |

## Credits

The figures and props are fan art of my hobbies. The [credits page](https://dotnetdweeb.com/credits) says who owns what. The font is [Departure Mono](departure-mono-LICENSE.txt) by Helena Zhang, under the SIL Open Font License, and the scoreboard uses [Jacquard 24](batcave/jacquard-24-LICENSE.txt), under the same licence. The batcave runs on [three.js](batcave/vendor/three-LICENSE.txt), under the MIT License.
