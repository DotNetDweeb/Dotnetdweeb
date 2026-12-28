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
  R.wake = () => { if (wake()) ctx.resume(); }; // call from a click, so that sound is allowed later on
  const blip = (t, a, b, len, type, gain, soft = 4000) => { const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + len); f.type = 'lowpass'; f.frequency.value = soft; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
  const hiss = (t, len, a, b, gain, q = 1.2) => { const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + len); g.gain.setValueAtTime(.0008, t); g.gain.linearRampToValueAtTime(gain, t + len * .3); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len + .02); };
  const run = (t, L, gap, len, type, gain) => L.forEach((n, i) => { const f = 440 * 2 ** ((n - 69) / 12); blip(t + i * gap, f, f, len, type, gain); });
  const FX = { // small sounds, made the same way as the music
    click: t => { hiss(t, .03, 3000, 1800, .5); blip(t + .01, 220, 140, .05, 'square', .12); }, switch: t => { hiss(t, .04, 2400, 1200, .6); blip(t, 180, 90, .09, 'square', .2); hiss(t + .03, .9, 300, 2600, .12); }, buzz2: t => blip(t, 118, 120, .09, 'sawtooth', .09, 900),
    clang: (t, v = 1) => { for (const [f, l] of [[523, .9], [1319, .6], [1977, .4], [2793, .25]]) blip(t, f, f * .995, l, 'triangle', .13 * v); hiss(t, .05, 5000, 3000, .3 * v); }, thud: (t, v = 1) => { blip(t, 170, 70, .13, 'sine', .5 * v); hiss(t, .03, 900, 500, .25 * v); }, whoosh: t => hiss(t, .32, 500, 2200, .28), zip: t => { hiss(t, .4, 900, 5200, .3); blip(t, 300, 1500, .25, 'sawtooth', .05); },
    woof: t => { for (const d of [0, .2]) { blip(t + d, 520, 210, .11, 'sawtooth', .28, 1300); hiss(t + d, .08, 900, 500, .3); } }, quack: t => { for (const d of [0, .17]) blip(t + d, 420, 300, .12, 'sawtooth', .17, 1500); }, boop: t => blip(t, 420, 640, .1, 'sine', .2), tick: t => blip(t, 900, 700, .04, 'square', .07), boing: t => blip(t, 160, 620, .28, 'triangle', .28), pop: t => { blip(t, 260, 720, .09, 'square', .15); hiss(t, .06, 1500, 700, .4); },
    key: t => { hiss(t, .02, 4200, 2600, .5); blip(t + .004, 210, 150, .035, 'square', .1); }, ui: t => blip(t, 330, 440, .05, 'triangle', .14),
    ting: t => run(t, [88, 95], .06, .5, 'sine', .14), coin: t => { for (const d of [0, 1.05, 2.1]) run(t + .4 + d, [83, 88], .07, .28, 'square', .07); }, level: t => run(t, [64, 68, 71, 76, 80], .065, .22, 'square', .08), chime: t => run(t, [60, 67, 72, 79], .11, .7, 'sine', .13), horn: t => { for (const n of [45, 52, 57]) { const f = 440 * 2 ** ((n - 69) / 12); blip(t, f * .97, f, .9, 'sawtooth', .1, 1100); } },
    drawer: t => { hiss(t, .24, 380, 900, .5); blip(t + .22, 130, 80, .08, 'sine', .35); }, zap: t => { for (let i = 0; i < 5; i++) hiss(t + i * .06, .05, 5200, 2000, .4); blip(t, 90, 55, .4, 'sawtooth', .13, 700); }, buzz: t => { for (const d of [0, .22, .44]) blip(t + d, 70, 66, .15, 'square', .22, 420); }, slurp: t => { for (let i = 0; i < 6; i++) hiss(t + i * .06, .07, 700 + i * 130, 1300 + i * 160, .25, 4); }, wind: t => { for (let i = 0; i < 14; i++) blip(t + i * .13, 1300 + i % 2 * 300, 1000, .03, 'square', .05); },
    crowd: t => { hiss(t, 1.9, 600, 1100, .5, .6); run(t + .1, [67, 72, 76, 79], .1, .4, 'square', .05); }, stamp: t => { blip(t, 150, 60, .14, 'square', .3, 800); hiss(t, .06, 1200, 700, .5); }, riffle: t => { for (let i = 0; i < 12; i++) hiss(t + i * .055, .04, 2600 + i * 90, 1700, .22); }, steps: t => { for (let i = 0; i < 10; i++) blip(t + i * .38, i % 2 ? 190 : 160, 110, .06, 'sine', .22); }, sea: t => { hiss(t, 1.4, 350, 900, .35, .7); hiss(t + 1.3, 1.6, 700, 300, .3, .7); }, flap: t => { for (let i = 0; i < 9; i++) hiss(t + i * .09, .06, 1500, 700, .3); }, rimshot: t => { drum('s', t); drum('k', t + .16); drum('s', t + .34); hiss(t + .34, .7, 8000, 6500, .22, .5); },
  };
  R.fx = (name, v) => { if (ctx && ctx.state === 'running' && FX[name]) FX[name](ctx.currentTime + .005, v); }; // pausing the music makes the whole room quiet
  R.level = () => ctx ? Math.max(0, 1 - Math.abs(ctx.currentTime - beat) * 5) : 0;
  R.hush = h => { if (!want) return; if (h) { clearInterval(timer); ctx.suspend(); } else R.play(); };
  return R;
})();
