# The Dweeb Desk

My portfolio, drawn as a pixel-art desk you can click around. Live at [dotnetdweeb.com](https://dotnetdweeb.com).

![A pixel-art desk with a name plaque, a keyboard and a white dog asleep underneath](share.jpg)

It starts with five short stops: about me, career, projects, skills and contact. After that the whole room opens up, with things to click on every shelf and a dog called Chopper who gets up and wanders about. If you only want the facts, there is a [text version](https://dotnetdweeb.com/portfolio).

It is plain HTML, CSS and JavaScript. There is no framework, nothing to install and no build step. Almost everything in the room is drawn in code on a canvas.

## Run it

Clone the repository and open `index.html` in a browser.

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

## What is where

| File | What it does |
| --- | --- |
| `content.js` | Words, links and projects |
| `scene.js` | The room, the desk and the lighting |
| `real.js`, `trophies.js`, `gallery.js` | The things on the shelves and walls |
| `chopper.js` | Chopper |
| `music.js` | The tunes, played by the browser as notes |
| `sheets.js` | The About, Career and Projects windows |
| `app.js` | Clicking, moving around and the PC |
| `portfolio.html`, `credits.html`, `plain.css` | The text pages |
| `wrangler.jsonc`, `.assetsignore`, `_headers` | Cloudflare settings, security and caching |
| `tools/` | The page builder and the checks |

## Credits

The figures and props are fan art of my hobbies. The [credits page](https://dotnetdweeb.com/credits) says who owns what. The font is [Departure Mono](departure-mono-LICENSE.txt) by Helena Zhang, under the SIL Open Font License.
