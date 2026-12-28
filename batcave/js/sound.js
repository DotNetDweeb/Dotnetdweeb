// All sounds are made on the spot: no recordings.
let ac, out, nz; export function wake() { if (ac) { ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); nz = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { ac = null; } }
const hum = (f, t, v, type = 'sine', to = f) => { const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(to, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(1e-4, n + t); o.connect(g).connect(out); o.start(); o.stop(n + t); };
const hiss = (f, q, t, v, type = 'bandpass') => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), n = ac.currentTime; s.buffer = nz; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(1e-4, n + t); s.connect(b).connect(g).connect(out); s.start(0, Math.random() * .3); s.stop(n + t); };
let last = 0; export function hit(kind, s) { if (!ac || ac.state !== 'running') return; const n = performance.now(); if (!/pocket|cheer|poof|morph|lock|woof|portal/.test(kind) && n - last < 9) return; last = n; const v = Math.min(1, s / 4);
  if (kind === 'ball') { const a = .03 + .5 * v; hum(2350 + Math.random() * 180, .045, a, 'sine', 1900); hum(4900, .018, a * .5); hiss(3600, 1.2, .012, a * .9); }
  else if (kind === 'rail') { hum(120, .14, .12 + .35 * v, 'sine', 62); hiss(320, .8, .08, .08 + .3 * v); }
  else if (kind === 'cue') { hiss(1500, 1.5, .025, .12 + .5 * v); hum(720, .035, .1 + .3 * v, 'triangle', 420); }
  else if (kind === 'step') { hiss(210 + Math.random() * 60, .9, .07, .1); hum(88, .06, .05, 'sine', 60); }
  else if (kind === 'bat') { hum(980 + Math.random() * 80, .05, .1 + .3 * v, 'triangle', 700); hiss(2200, 1.4, .02, .3); }
  else if (kind === 'table') { hum(1480, .035, .22, 'sine', 1180); hiss(3000, 2, .012, .2); }
  else if (kind === 'net') hiss(600, .8, .12, .2);
  else if (kind === 'morph') { hum(70, 2.2, .28, 'sawtooth', 190); hiss(700, .5, 2.2, .1); [0, 180, 360, 540, 900, 1100].forEach((t, i) => setTimeout(() => hum(420 + i * 130, .16, .07, 'square', 700 + i * 190), t)); }
  else if (kind === 'lock') { hum(220, .5, .3, 'triangle', 440); hum(880, .4, .12, 'sine', 1320); hiss(2400, .8, .2, .2); }
  else if (kind === 'thud') { hum(150, .12, .1 + .4 * v, 'sine', 70); hiss(500, .8, .05, .05 + .25 * v); }
  else if (kind === 'clang') { hum(1240, .5, .05 + .12 * v, 'triangle', 1210); hum(2710, .35, .03 + .07 * v, 'sine', 2680); hiss(4000, 2, .03, .2 * v); }
  else if (kind === 'whoosh') hiss(900, .7, .22, .22);
  else if (kind === 'dart') { hum(210, .07, .4, 'triangle', 90); hiss(1800, 1, .03, .3); }
  else if (kind === 'poof') { hiss(500, .5, .5, .6, 'lowpass'); hum(90, .3, .4, 'sine', 40); }
  else if (kind === 'woof') { hum(520, .11, .34, 'sawtooth', 210); hiss(1100, .9, .1, .3); hum(260, .1, .2, 'triangle', 130); }
  else if (kind === 'portal') { hum(180, .9, .16, 'triangle', 760); hiss(1400, .7, .8, .1); hum(90, .6, .2, 'sine', 45); }
  else if (kind === 'cheer') { for (let i = 0; i < 6; i++) setTimeout(() => hiss(900 + i * 130, .6, .5, .2), i * 90); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => hum(f, .25, .14, 'triangle'), i * 95)); }
  else { hum(150, .16, .4, 'sine', 70); setTimeout(() => { hum(420, .06, .12, 'triangle', 260); hiss(700, 1, .16, .14); }, 90); setTimeout(() => hum(300, .07, .08, 'triangle', 190), 210); } }
