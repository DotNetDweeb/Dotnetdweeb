// The big screen. Each channel is a short list of videos from the official YouTube channels, shown in YouTube's own player.
// Nothing is asked of YouTube until someone turns the TV on.
import * as T from '../vendor/three.module.min.js';
const HOST = 'https://www.youtube-nocookie.com', $ = id => document.getElementById(id);
export const SCREEN = { x: 9.86, y: [.82, 2.7], z: [-5.77, -2.43] };
// [video, title, whose channel]
const CHANNELS = [
  ['Batman', ['DpbdtYw3Ksg', 'Batman: The Animated Series, Holiday Knights', 'DC Kids'], ['TEWwuz8SOBM', 'Batman: The Animated Series, back to back', 'DC Kids'], ['3T5YHKbPi9w', 'Batman Beyond', 'DC Kids'], ['KFdc0dEK_q8', 'The Batman', 'DC Kids']],
  ['Ben 10', ['RIvHMizsEpM', 'Ben 10: Alien Force', 'Ben 10'], ['lei5bqds-xQ', 'Ben 10', 'Ben 10'], ['vAgGOtsc98o', 'Ben 10', 'Ben 10'], ['G41y4cjCwCA', 'Ben 10', 'Cartoon Network'], ['AB-BI72XivU', 'Ben 10', 'Cartoon Network Australia']],
  ['Power Rangers', ['0Fa1jVSz008', 'Power Rangers Dino Thunder', 'Power Rangers Official'], ['A_KOc7fBRiM', 'Power Rangers Ninja Storm', 'Power Rangers Official'], ['QAA0Qr3u0sQ', 'Power Rangers', 'Power Rangers Official'], ['eqQumK1L-3k', 'Power Rangers', 'Power Rangers Official'], ['Sd9lIoNin9Q', 'Power Rangers', 'Power Rangers Official']],
  ['Anime', ['h_tL16PZ0IE', 'SPY x FAMILY, episode 1', 'Muse Asia'], ['O1hbt4c1X9o', 'Attack on Titan, episode 1', 'Muse Asia'], ['uUAz7rC4-SA', 'One-Punch Man', 'Muse Asia'], ['RkwFDpJAuik', 'Bleach, episode 1', 'Ani-One Asia'], ['YXKE5sr1FiQ', 'Haikyu!!', 'Ani-One Asia'], ['ogdU9aCsne4', 'Naruto', 'the official Naruto channel'], ['nI6bHXu8TpM', 'One Piece', 'the official One Piece channel']],
  ['Superheroes', ['XLkTxwDye0w', 'Justice League', 'DC Kids'], ['4mBB2Plmwk0', 'Spider-Man', 'Marvel HQ'], ['5mhFgemm6t8', 'Superman: The Animated Series', 'DC Kids'], ['9C74EF7iHOk', 'Hulk', 'Marvel HQ'], ['8IuA4p1wNf0', 'Justice League', 'DC Kids'], ['_879X68fBL4', 'Marvel HQ', 'Marvel HQ']],
  ['Cartoons', ['fLWBx37eKBM', 'Phineas and Ferb', 'Disney Channel Animation'], ['CJDBuCBCh_A', 'Teenage Mutant Ninja Turtles', 'Teenage Mutant Ninja Turtles'], ['UqTzJpTwFFc', 'Inspector Gadget', 'WildBrain'], ['4sLQWwy_6aE', 'Avatar: The Last Airbender', 'the official Avatar channel'], ['ED4jrBs2WEI', 'Tom and Jerry', 'the official channel'], ['467GFAwZvR4', 'Phineas and Ferb', 'Disney Channel Animation'], ['177hHVA-1jE', 'Teenage Mutant Ninja Turtles (2012)', 'Teenage Mutant Ninja Turtles'], ['rJKht7IY-Xg', 'Inspector Gadget', 'WildBrain']],
  ['Sci-fi', ['Y1ujpoDlgRU', 'The Transformers', 'Hasbro Pulse'], ['wLiH4xrCITI', 'Thunderbirds', 'Shout! Studios'], ['RUNLK2oN5c4', 'Doctor Who', 'Doctor Who'], ['8uqqmsIMgeE', 'Thunderbirds', 'the official channel'], ['07yYfhX69Ac', 'The Transformers', 'Hasbro Pulse'], ['LDwNuawSUmM', 'Star Trek', 'the official channel']],
];

export function buildTV(cam, sound) {
  let on = false, set = false, ch = 0, vid = CHANNELS.map(() => 0), frame = null, bad = 0, talk = 0, snow = 0; const box = $('screen'), fuzz = $('fuzz'), g = fuzz.getContext('2d'), px = g.createImageData(fuzz.width, fuzz.height), v = new T.Vector3();
  const flicker = () => { for (let i = 0; i < px.data.length; i += 4) { const k = Math.random() ** 2 * 150; px.data[i] = k * .8; px.data[i + 1] = k * .9; px.data[i + 2] = k; px.data[i + 3] = 255; } g.putImageData(px, 0, 0); };
  const stop = () => { clearInterval(talk); clearInterval(snow); frame?.remove(); frame = null; };
  const tell = o => frame?.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: 'widget', ...o }), HOST);
  function play() {
    stop(); const list = CHANNELS[ch].slice(1), [id, title, by] = list[vid[ch] % list.length]; $('tv-ch').textContent = `${ch + 1}  ${CHANNELS[ch][0]}`; $('tv-what').textContent = title; $('tv-by').textContent = 'From ' + by + ' on YouTube'; $('tv-by').href = 'https://www.youtube.com/watch?v=' + id;
    flicker(); snow = setInterval(flicker, 70); if (!set) return;
    const f = frame = document.createElement('iframe'); f.title = title; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.src = `${HOST}/embed/${id}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    f.onload = () => { if (f !== frame) return; clearInterval(snow); f.style.opacity = 1; let n = 0; talk = setInterval(() => { tell({ event: 'listening' }); if (++n > 20) clearInterval(talk); }, 250); }; box.append(f);
  }
  const next = () => { vid[ch] = (vid[ch] + 1) % (CHANNELS[ch].length - 1); play(); }, flip = d => { ch = (ch + d + CHANNELS.length) % CHANNELS.length; bad = 0; sound('step', 4); play(); };
  // YouTube's player says when a video ends, or can't be shown in this country: then the next one goes on
  addEventListener('message', e => { if (!frame || e.origin !== HOST || e.source !== frame.contentWindow) return; let m; try { m = JSON.parse(e.data); } catch { return; }
    if (m.event === 'initialDelivery' || m.event === 'onReady') { clearInterval(talk); for (const n of ['onError', 'onStateChange']) tell({ event: 'command', func: 'addEventListener', args: [n] }); }
    if (m.event === 'onStateChange') { if (m.info === 1) bad = 0; if (m.info === 0) next(); }
    if (m.event === 'onError') { if (++bad < CHANNELS[ch].length - 1) next(); else { stop(); $('tv-what').textContent = 'Nothing on this channel can be shown in your country'; } } });
  $('tv-prev').onclick = () => flip(-1); $('tv-next').onclick = () => flip(1); $('tv-more').onclick = () => { bad = 0; next(); };
  return {
    get on() { return on; }, get set() { return set; }, flip,
    open() { on = true; set = false; bad = 0; $('tv').hidden = false; play(); },
    close() { on = set = false; stop(); $('tv').hidden = true; },
    place(still) { // keep the picture exactly over the screen in the room; the player goes in once the view has settled
      const a = v.set(SCREEN.x, SCREEN.y[1], SCREEN.z[0]).project(cam).clone(), b = v.set(SCREEN.x, SCREEN.y[0], SCREEN.z[1]).project(cam), X = q => (q + 1) / 2 * innerWidth, Y = q => (1 - q) / 2 * innerHeight, x = Math.min(X(a.x), X(b.x)), y = Y(a.y); Object.assign(box.style, { left: x + 'px', top: y + 'px', width: Math.abs(X(b.x) - X(a.x)) + 'px', height: Y(b.y) - y + 'px' });
      if (still && !set) { set = true; play(); }
    } };
}
