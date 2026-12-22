// A tiny synthesiser and eight original tunes. No recordings, no samples.
// One letter per sixteenth note: 1-7 are notes of the scale, a-g the octave
// above, "-" holds the note, "." is silence.
const TUNES = [
  { name: 'Rooftop Patrol', bpm: 92, root: 50, scale: [0, 2, 3, 5, 7, 8, 11], wave: 'sawtooth', soft: 900, chords: [1, 6, 4, 5], drums: 'k.......s.......', pad: .8,
    lead: ['1---3---2-------', '1---6---5---4---', '4---6---a---7---', '5-------7-------', '3---5---b---a---', '6-----5-4---3---', '2---4---3---2---', '7---5---1-------'] },
  { name: 'No School Tomorrow', bpm: 172, root: 57, scale: [0, 2, 4, 5, 7, 9, 11], wave: 'square', soft: 2600, chords: [1, 4, 6, 5], drums: 'k.h.s.h.k.k.s.h.', pad: .2,
    lead: ['5.5.6.5.3---1...', '4.4.6.a.6---....', '6.6.5.3.6---5...', '5.6.7.b.7-5-....', '3.5.a-.a7.5.6...', '6-.4a.6.4---....', '3.3.6.3.a---7...', '7.6.5.2.5---....'] },
  { name: 'Pocket Aliens', bpm: 138, root: 52, scale: [0, 2, 3, 5, 7, 8, 10], wave: 'square', soft: 1700, chords: [1, 1, 7, 6], drums: 'k..hs..kk..hs.h.', pad: .3,
    lead: ['1.1.5...4.3.1...', '1.1.7...5.4.5...', '2.2.7...4.2.7...', 'a.6.5.3.6-------', '5.5.a...7.5.4...', '3.4.5.7.a-------', 'b.a.7.4.2.4.7...', '6.5.3.1.3-------'] },
  { name: 'Fossil Fuel', bpm: 150, root: 45, scale: [0, 2, 3, 5, 7, 9, 10], wave: 'sawtooth', soft: 2100, chords: [1, 3, 4, 7], drums: 'k.hks.h.k.hks.hh', pad: .2,
    lead: ['1--3--4-5---....', '5--4--3-7---....', '6--5--4-a---6...', '7--a--b-7---....', '1-1-5-5-4-3-4...', '3-3-7-7-5-4-5...', '4-4-a-a-6-5-6...', 'b-a-7-5-7---....'] },
  { name: 'Storm Dojo', bpm: 126, root: 50, scale: [0, 2, 5, 7, 9, 12, 14], wave: 'triangle', soft: 3000, chords: [1, 4, 2, 1], drums: 'k..k..s.k..k..ss', pad: .5,
    lead: ['4-3-4-5-........', '7-5-4-3-........', '2-3-5---4-3-2---', '1-------3-2-....', '5.5.4.5.7---....', '4.4.3.4.5---....', 'a-7-5-4-3-2-4---', '1---4---1-------'] },
  { name: 'Suspicious Umbrella', bpm: 112, root: 55, scale: [0, 2, 3, 5, 6, 7, 10], wave: 'triangle', soft: 1500, chords: [1, 4, 1, 6], drums: 'h...s..hh...s.h.', pad: 0,
    lead: ['1..3.5..6.5.3...', '4..6.a..6.4.....', '5..3.1..7.1.3...', '6.5.4.3.6---....', 'a..7.6..3.6.7...', '4.4...6.4...2...', '1.3.5.6.5.3.1...', '6...5...1-------'] },
  { name: 'Pizza Underground', bpm: 118, root: 48, scale: [0, 2, 3, 5, 7, 9, 10], wave: 'square', soft: 1300, chords: [1, 4, 1, 5], drums: 'k.hhs.hkk.hhs.h.', pad: .3,
    lead: ['..1.3.4.5..7.5..', '..4.6.a.6..4....', '..5.7.a.7..5.4..', '5.4.3.1.2---....', 'a.a.7.5.7..5....', '6.6.a.6.4..6....', '3.4.5.3.1..3....', '5..5..7.5---....'] },
  { name: 'Moon Base Assembly', bpm: 104, root: 53, scale: [0, 2, 4, 5, 7, 9, 11], wave: 'sawtooth', soft: 1500, chords: [1, 6, 2, 5], drums: 'k...s..kk...s...', pad: .9,
    lead: ['1-----5-3-------', '6-----a-5-------', '4-----6-b---a---', '7-------5-------', '3---5---a-----7-', '6---3---a-------', 'b-----a-6---4---', '5---7---2-------'] },
];

const Radio = (() => {
  let ctx, out, echo, noise, timer, step = 0, next = 0, beat = 0, vol = .45, want = false;
  const R = { on: false, at: 0, changed() {}, name: () => TUNES[R.at].name, get volume() { return vol; } };
  try { const v = parseFloat(localStorage.deskVolume); if (v >= 0 && v <= 1) vol = v; } catch {}
  function wake() {
    if (ctx) return true; const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    ctx = new C(); const squash = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = vol * .5; out.connect(squash).connect(ctx.destination);
    echo = ctx.createDelay(1); const back = ctx.createGain(), wet = ctx.createGain(); back.gain.value = .32; wet.gain.value = .28; echo.connect(back).connect(echo); echo.connect(wet).connect(out);
    noise = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return true;
  }
  function tone(midi, t, len, type, gain, soft, wet) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = type; o.frequency.value = 440 * 2 ** ((midi - 69) / 12); f.type = 'lowpass'; f.frequency.setValueAtTime(soft * 1.8, t); f.frequency.exponentialRampToValueAtTime(soft * .7, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .012); g.gain.setValueAtTime(gain * .8, t + len * .6); g.gain.linearRampToValueAtTime(0, t + len); o.connect(f).connect(g).connect(out); if (wet) g.connect(echo); o.start(t); o.stop(t + len + .02);
  }
  function drum(c, t) {
    if (c === 'k') { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .13); g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g).connect(out); o.start(t); o.stop(t + .22); beat = t; return; }
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), L = c === 's' ? .15 : .04; s.buffer = noise; f.type = 'highpass'; f.frequency.value = c === 's' ? 1400 : 7000; g.gain.setValueAtTime(c === 's' ? .24 : .1, t); g.gain.exponentialRampToValueAtTime(.001, t + L); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + L + .01);
  }
  const note = (T, d) => T.root + T.scale[(d - 1) % 7] + 12 * Math.floor((d - 1) / 7);
  function plan() { // looks a little ahead, so a busy page never breaks the beat
    const T = TUNES[R.at], S = 60 / T.bpm / 4; echo.delayTime.value = Math.min(.9, S * 3);
    if (next < ctx.currentTime) next = ctx.currentTime + .05;
    while (next < ctx.currentTime + .35) {
      const n = step % 16, bar = step / 16 | 0, ch = T.chords[bar % 4], line = T.lead[bar % 8], c = line[n], tune = bar % 24 >= 4 || bar % 24 < 0;
      if (T.drums[n] !== '.' && (bar % 24 >= 2)) drum(T.drums[n], next);
      if (n % 4 === 0 || n === 6 || n === 14) tone(note(T, ch) - 12, next, S * 1.8, 'triangle', .34, 900);
      if (n === 0 && T.pad) for (const k of [0, 2, 4]) tone(note(T, ch + k), next, S * 15.5, 'sawtooth', .035 * T.pad, 700, true);
      if (n % 2 === 0) tone(note(T, ch + [0, 2, 4, 7][n / 2 % 4]) + 12, next, S * 1.2, 'square', .035, 1500, true);
      if (tune && c !== '.' && c !== '-') { let l = 1; while (line[n + l] === '-') l++; tone(note(T, c > '7' ? c.charCodeAt(0) - 89 : +c) + 12, next, S * l * .95, T.wave, .11, T.soft, true); }
      next += S; step++;
    }
  }
  R.play = i => { if (!wake()) return; if (i !== undefined && i !== R.at || !R.on) step = 0; if (i !== undefined) R.at = i; R.on = want = true; ctx.resume(); next = ctx.currentTime + .08; clearInterval(timer); timer = setInterval(plan, 90); plan(); R.changed(); };
  R.stop = () => { R.on = want = false; clearInterval(timer); ctx?.suspend(); R.changed(); };
  R.skip = d => R.play((R.at + d + TUNES.length) % TUNES.length);
  R.set = v => { vol = v; if (out) out.gain.setTargetAtTime(v * .5, ctx.currentTime, .03); try { localStorage.deskVolume = v; } catch {} };
  R.level = () => ctx ? Math.max(0, 1 - Math.abs(ctx.currentTime - beat) * 5) : 0;
  R.hush = h => { if (!want) return; if (h) { clearInterval(timer); ctx.suspend(); } else R.play(); };
  return R;
})();
