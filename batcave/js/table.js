// The snooker and the pool table: one rail all the way round, cushions with shaped ends, and pockets that sit in the rail.
// Everything is drawn for one quarter and mirrored. The shapes follow the same numbers the balls obey in physics.js.
import { A, B, POCKETS, JAWS } from './physics.js';
const W = .17, RC = .062, BACK = .045, TOP = .05, NOSE = .036, H = Math.PI / 2, mix = (a, b, t) => a + (b - a) * t, span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
// o: wood tint (top, side), lip and plate colours, apron profile
export function buildTable({ put, hex, lathe, sheet, box, TY }, o) {
  // rows of points, joined into a skin. Normals are weighted by size, so flat parts stay flat and edges turn softly. face(p) says roughly which way is out.
  const skin = (mat, rows, face, uv, c, g) => { const J = rows.length, N = rows[0].length, V = [], I = []; for (const r of rows) for (const p of r) V.push({ p, n: [0, 0, 0], uv: uv(p), c: hex(c), g }); let s = 0;
    const tri = (a, b, d) => { const P = V[a].p, Q = V[b].p, R = V[d].p, e = Q.map((v, i) => v - P[i]), f = R.map((v, i) => v - P[i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; if (Math.hypot(...n) < 1e-10) return; const w = face(P.map((v, i) => (v + Q[i] + R[i]) / 3)); s += n[0] * w[0] + n[1] * w[1] + n[2] * w[2]; for (const q of [a, b, d]) for (let i = 0; i < 3; i++) V[q].n[i] += n[i]; I.push(a, b, d); };
    for (let j = 0; j < J - 1; j++) for (let i = 0; i < N - 1; i++) { const k = j * N + i; tri(k, k + 1, k + N); tri(k + 1, k + N + 1, k + N); }
    if (s < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; } for (const v of V) { const l = (Math.hypot(...v.n) || 1) * (s < 0 ? -1 : 1); v.n = v.n.map(k => k / l); } put(mat, V, I); };
  // f(s, t, y): s along the rail from its middle, t outwards from the nose of the cushion
  const four = (f, long) => { for (const a of [-1, 1]) for (const b of [-1, 1]) f((s, t, y) => long ? [a * s, TY + y, b * (B + t)] : [b * (A + t), TY + y, a * s]); };
  const corner = POCKETS[5], middle = POCKETS[3], LIN = .012, kc = corner[0] - A, rc = corner[2] + LIN, km = middle[1] - B, rm = middle[2] + LIN, ends = Math.asin((BACK - kc) / rc), endm = Math.asin((BACK - km) / rm);
  const away = p => [p[0] / A, 1.2, p[2] / B];
  for (const long of [true, false]) {
    const L = long ? A : B, grain = p => long ? [p[0] * .62, p[2] * 1.5] : [p[2] * .62 + .4, p[0] * 1.5];
    // --- the rail: inner line, and the place on the outer line that goes with each of its points ---
    const inn = [], out = [], xm = long ? Math.cos(endm) * rm : 0, xc = L + kc - Math.cos(ends) * rc, C = L + W - RC;
    if (long) for (const q of span(H, endm, 12)) { inn.push([Math.cos(q) * rm, km + Math.sin(q) * rm]); out.push([(H - q) / (H - endm) * (xm + .012)]); }
    const n = Math.round((xc - xm) / .06); span(0, 1, n).forEach((k, i) => { if (long && !i) return; inn.push([mix(xm, xc, k), BACK]); out.push([mix(long ? xm + .012 : 0, xc - .012, k)]); });
    const arcs = span(Math.PI - ends, Math.PI / 4, 16), run = C - (xc - .012), total = run + RC * Math.PI / 4; arcs.forEach((q, i) => { if (!i) return; inn.push([L + kc + Math.cos(q) * rc, kc + Math.sin(q) * rc]); const d = i / 16 * total; out.push(d < run ? [xc - .012 + d] : [0, H - (d - run) / RC]); });
    const edge = (q, d) => q.length === 1 ? [q[0], W - d] : [C + (RC - d) * Math.cos(q[1]), W - RC + (RC - d) * Math.sin(q[1])];
    const BULL = .018, rows = [[0, TOP - .006], [.003, TOP - .0012], [.006, TOP]];
    four(at => {
      const P = rows.map(([d, y]) => inn.map((p, i) => { const e = edge(out[i], BULL), l = Math.hypot(e[0] - p[0], e[1] - p[1]), k = Math.min(.5, d / l); return at(mix(p[0], e[0], k), mix(p[1], e[1], k), y); }));
      for (const k of [.3, .55, .8]) P.push(inn.map((p, i) => { const e = edge(out[i], BULL); return at(mix(p[0], e[0], k), mix(p[1], e[1], k), TOP); }));
      for (const q of span(0, H, 6)) P.push(out.map(u => at(...edge(u, BULL * (1 - Math.sin(q))), TOP - BULL * (1 - Math.cos(q)))));
      for (const [d, y] of [[0, .008], [0, -.026], [.003, -.034], [.01, -.037], [.034, -.037]]) P.push(out.map(u => at(...edge(u, d), y)));
      skin('wood', P, away, grain, o.top);
      // the frame under it, one band at a time
      const fine = []; for (const u of out) fine.push(u); for (const [mat, c, prof, g] of o.apron) skin(mat, prof.map(([d, y]) => fine.map(u => at(...edge(u, d), y))), p => [p[0] / A, -.1, p[2] / B], grain, c, g);
    }, long);
    // --- the cushion: its nose turns into the pocket and runs back until it meets the rail ---
    const { JC, GC, JM, GM } = JAWS, nose = [], turn = (x, r, a0, a1, side, hit) => { const J = span(a0, a1, 10).map(q => [x + side * r * Math.cos(q), r + r * Math.sin(q)]), e = J.at(-1), w = a1 > a0 ? 1 : -1, d = [side * -Math.sin(a1) * w, Math.cos(a1) * w]; let t = 0; while (e[1] + d[1] * t < BACK && !hit(e[0] + d[0] * t, e[1] + d[1] * t) && t < .09) t += .0005; for (const k of [.33, .66, 1]) J.push([e[0] + d[0] * t * k, e[1] + d[1] * t * k]); return J; };
    if (long) nose.push(...turn(GM, JM, -H, -Math.PI + .2, 1, (x, z) => false).map(p => p).reverse());
    const cs = L - GC; span(nose.at(-1)?.[0] ?? 0, cs, Math.round(cs / .05)).slice(nose.length ? 1 : 0, -1).forEach(s => nose.push([s, 0])); nose.push(...turn(cs, JC, -H, -.75, 1, (x, z) => Math.hypot(x - L - kc, z - kc) < corner[2] + .002));
    const prof = [[.011, -.001], [.0035, .022], [.0008, .031], [0, NOSE - .001], [.0012, NOSE + .003], [.005, NOSE + .0058], [.014, NOSE + .0072], [.03, NOSE + .0085], [BACK + .002, TOP - .0045]];
    four(at => skin('felt', prof.map(([d, y]) => nose.map(([s, t]) => { const w = Math.max(0, BACK + .002 - t), k = Math.min(1, w / (BACK + .002)); return at(s, t + d * k, y); })), p => long ? [0, .6, -p[2] / B] : [-p[0] / A, .6, 0], p => [p[0] * 1.6, (p[2] + p[1]) * 1.6], o.cloth ?? 0xffffff), long);
  }
  // --- pockets: a dark throat, a soft lining set in the rail, and a metal plate around it ---
  POCKETS.forEach((k, i) => {
    const mid = i === 2 || i === 3, r = k[2], sx = Math.sign(k[0]), sz = Math.sign(k[1]), Rr = mid ? rm : rc, e = mid ? endm : ends, face = mid ? sz * H : Math.atan2(sz, sx), half = mid ? H - e : Math.PI * .75 - e, out = p => [p[0] - k[0], .4, p[2] - k[1]];
    lathe('leather', k[0], TY, k[1], [[.55, -.24], [.7, -.17], [.86, -.085], [.95, -.035], [.99, -.008], [1.004, .0005], [1.02, .001]].reverse().map(([a, b]) => [a * r, b]), { n: 40, c: o.throat, wrap: 3, t: 3 }); lathe('plain', k[0], TY - .235, k[1], [[.001, 0], [r * .6, 0]], { n: 20, c: 0x030303 });
    const ring = (mat, prof, a, c, cap, face2) => { const L = span(face - a, face + a, mid ? 24 : 34), m = (Math.min(...prof.map(p => p[0])) + Math.max(...prof.map(p => p[0]))) / 2, at = (q, [R, y], f = 0) => { R = mix(R, m, f); return [k[0] + Math.cos(q) * R, TY + y, k[1] + Math.sin(q) * R]; };
      skin(mat, prof.map(p => [...(cap ? [at(L[0] - .035, p, 1), at(L[0] - .03, p, .45)] : []), ...L.map(q => at(q, p)), ...(cap ? [at(L.at(-1) + .03, p, .45), at(L.at(-1) + .035, p, 1)] : [])]), face2, p => [Math.atan2(p[2] - k[1], p[0] - k[0]) * .5, p[1] * 3], c); };
    ring('gloss', [[r + .001, -.03], [r + .001, 0], [r + .001, .03], [r + .0015, .046], [r + .0035, .0518], [r + .007, .0535], [r + .0105, .0522], [Rr + .0005, .0495], [Rr + .0005, .03], [Rr + .0005, 0], [Rr + .0005, -.03]], half - .03, o.lip, true, p => { const d = Math.hypot(p[0] - k[0], p[2] - k[1]) - r - .0065; return [(p[0] - k[0]) * d * 900, p[1] > TY + .046 ? 1 : 0, (p[2] - k[1]) * d * 900]; });
    const w = mid ? .0085 : .017; ring('metal', [[Rr, .049], [Rr + .0004, .0513], [Rr + .0015, .0518], [Rr + w - .0015, .0518], [Rr + w - .0004, .0513], [Rr + w, .049]], half - (mid ? .2 : .12), o.plate, false, () => [0, 1, 0]);
  });
}
