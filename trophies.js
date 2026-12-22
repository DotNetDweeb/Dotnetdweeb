// The Going Merry, the rug and the framed photo.
Object.assign(REAL, {

  // the Going Merry: round belly, sheep on the bow, straw hat on the sail
  ship(k) {
    k.ctx.save(); k.ctx.translate(-72, 0); const { px, line, poly, box, ell } = k; box(550, -22, 44, 4, P.woodDD, P.wood); px(560, -26, 3, 5, P.woodDD); px(581, -26, 3, 5, P.woodDD);
    line(571, -36, 571, -82, P.k, 3); line(572, -36, 572, -82, '#9a6a3c'); line(586, -40, 586, -66, P.k, 2);
    const hull = [[549, -42], [556, -38], [578, -38], [582, -46], [597, -48], [595, -34], [588, -26], [561, -25], [553, -31]]; grow(hull, P.k, k);
    cut(k, 540, -56, 62, 34, q => q.poly(hull.map(([a, b]) => [a - 540, b + 56]), '#b9743c'), q => { for (let y = 0; y < 34; y += 4) { q.px(0, y, 62, 1, '#8a5229'); q.px(0, y + 1, 62, 1, '#cf8c50'); } q.px(0, 19, 62, 2, '#f1e6c8'); q.poly([[0, 28], [62, 26], [62, 34], [0, 34]], '#3b6f7c'); q.px(42, 9, 16, 2, '#f1e6c8'); });
    for (const x of [562, 570, 578]) { ell(x, -32, 2, 2, P.k); px(x - 1, -33, 2, 2, '#ffd873'); } for (let x = 557; x < 579; x += 4) px(x, -42, 1, 4, '#f1e6c8'); px(556, -43, 24, 1, '#f1e6c8');
    orb(k, 547, -47, 5, 5, () => '#efe6d2'); poly([[540, -47], [546, -49], [546, -43], [541, -43]], '#efe6d2'); px(540, -45, 2, 1, P.k); px(545, -49, 1, 2, P.k); for (const [r, c] of [[4, P.k], [3, '#c99545'], [1, '#7a5422']]) ell(550, -48, r, r, c); px(544, -53, 3, 2, '#c99545');
    const sail = [[557, -78], [586, -77], [590, -62], [586, -49], [557, -48], [561, -62]]; grow(sail, P.k, k); cut(k, 555, -80, 38, 34, q => q.poly(sail.map(([a, b]) => [a - 555, b + 80]), '#f6eeda'), q => { q.ell(18, 17, 7, 6, P.k); q.ell(18, 17, 6, 5, '#fff'); q.px(14, 20, 9, 5, P.k); q.px(15, 20, 7, 4, '#fff'); q.px(17, 21, 1, 3, P.k); q.px(19, 21, 1, 3, P.k); q.px(14, 16, 3, 3, P.k); q.px(20, 16, 3, 3, P.k); q.px(18, 19, 1, 1, P.k); q.px(9, 13, 19, 2, '#e8b04a'); q.ell(18, 11, 6, 4, '#e8b04a'); q.px(12, 11, 13, 2, '#c8342f'); for (const s of [-1, 1]) q.line(18 + s * 7, 21, 18 + s * 12, 26, P.k, 2); q.poly([[27, 0], [38, 0], [38, 34], [29, 34], [33, 18]], 'rgba(60,40,50,.22)'); q.line(1, 3, 32, 4, 'rgba(255,255,255,.7)'); q.line(2, 30, 32, 30, 'rgba(80,50,40,.35)', 2); });
    line(571, -86, 571, -78, P.k, 2); poly([[572, -87], [582, -84], [572, -81]], '#c8342f'); poly([[587, -66], [598, -52], [587, -51]], P.k); poly([[588, -63], [596, -53], [588, -52]], '#f6eeda'); line(549, -46, 570, -79, 'rgba(20,20,26,.7)'); line(596, -48, 574, -80, 'rgba(20,20,26,.7)');
    k.ctx.restore();
  },
  // three lanes, one river, two ancients, no agreement about who is mid
  rug(k) {
    const { px } = k;
    for (let y = 398; y < 446; y++) {
      const half = Math.round(178 + (y - 398) * .62), v = (y - 398) / 47; px(320 - half - 1, y + 2, half * 2 + 4, 1, 'rgba(12,10,16,.45)');
      for (let x = -half; x < half; x++) {
        const u = x / half, m = 1 - Math.abs(u), e = Math.min(v, 1 - v), s = (u + 1) / 2, n = ((Math.floor(s * 90) * 73 + Math.floor(v * 24) * 151) % 97) / 97; let c;
        if (m < .01 || e < .03) c = P.k; else if (m < .035 || e < .1) c = (Math.floor(s * 84) + Math.floor(v * 8)) % 2 ? '#d9a441' : '#7a4f1d'; else if (m < .045 || e < .14) c = P.k;
        else {
          const S = (s - .045 / 2) / .955, V = (v - .14) / .72, green = V > S, river = Math.abs(S - V + Math.sin(S * 9) * .035), mid = Math.abs(S - (1 - V)), edge = Math.min(S * 5, V, (1 - S) * 5, 1 - V);
          c = green ? (n > .72 ? '#2f7a3e' : n > .4 ? '#23602f' : '#1b4a27') : (n > .72 ? '#8a2a24' : n > .4 ? '#6a1d1e' : '#4e151a');
          if (river < .035) c = '#7fd6e0'; else if (river < .085) c = '#2c86a4'; else if (river < .11) c = '#1a4f66';
          if (mid < .045 || (edge > .1 && edge < .19)) c = river < .085 ? '#8fb6a8' : green ? '#c9b77a' : '#c08a62';
          for (const [a, b, g] of [[.055, .82, 1], [.945, .18, 0]]) { const d = Math.hypot((S - a) * 7.2, V - b); if (d < .3) c = d < .1 ? '#fffbe0' : d < .18 ? (g ? '#9dff7a' : '#ff8a4a') : d < .24 ? P.k : (g ? '#4fbf4a' : '#d8431e'); }
          for (const t of [.2, .34, .66, .8]) if (Math.hypot((S - t) * 7.2, V - (1 - t)) < .09) c = t < .5 ? '#d8ffb0' : '#ffd0a0';
          for (const [a, b, g] of [[.05, .42, 1], [.3, .86, 1], [.55, .86, 1], [.95, .58, 0], [.7, .14, 0], [.45, .14, 0]]) if (Math.hypot((S - a) * 7.2, V - b) < .08) c = g ? '#d8ffb0' : '#ffd0a0';
        }
        px(320 + x, y, 1, 1, c); if ((x + y) % 2 && c !== P.k) px(320 + x, y, 1, 1, 'rgba(0,0,0,.1)');
      }
      if (y % 2) for (const s of [-1, 1]) px(320 + s * half - (s < 0 ? 7 : 0), y, 7, 1, '#e2c07a');
    }
  },
});

// the owner, shrunk from a photo to 28 by 34 pixels; the full picture is in the About sheet
REAL.me = k => {
  const X = 66, Y = 240, C = 'd9c7bad2b8a8eaaf86aeafb8e89e70ce916ea1a1a5919091c17c54b46e4a7e7a738166555b46394f2d2d3e2a28361f1d301716221111140c0b0b0505080403070504070303060303060302060202050303050202040202040201030201020000', D = 'WUUWWWUUWWZWY1YTW1YZZ1Z1ZZZZUUWWWWUWW1UUTRPNOQTZZZZZ111ZUUWYYXWX1RPPONNNMNPQU3Z1111ZTUWYYXYUQPQNOOQQPPNNPR3YZZYZUUUZYTTQQRQNPRRPNPQNNPTWZZZZUUWY1RPQRQPNPPPPRQQOPNPW1Z1ZUWYYZRQQRRQPRRNOPQOMOMNT1111WYYZZQRRRRRPPRPONMNMMMNT1121YYYZZRRSRRQOPIIIIEJNNONR3121WYZ1URRRRRQOJEEEFCCFIOOR41Z1WZZ2TRRRRRPJIEQQQCCQQNS32212YZZ1WSTRPQPJIIEEECCCEQ5X2222ZZ10ZTSIIJPJIEEPPEECPP5X2212ZYYXXTRIIJJJIICCCEFCCO5W2222ZYYYWTTNFIJJJICCCFFCCJ5X2222YYWUUUTTIEJJJFCCEFJJCF502222ZYWUUTSWSJJJJECCECCCCJ5X2222XXXUUWSTUNJNJECLAAAJCR502222XWWWWYTTUJJNNIECJJJCF502222210XX121TTJJNNJICCCCCS502222222222222TJIIJMNJECCJ5X22222222222X4SNJIEIJJJIFJT422222223322050PNJECCFECCP502222222232025SRNNKECCECCCI02222222222055PHOPLMGCCCCCCEK50222222205SKGDLSLIHACCCCCIAN520022224QKDDDHRNGKMFCCCCIHDPV552122QLHGDGDHMGMTSFACEIHGDHLO0502NMKGAHDAMGDKQQCCEIKGLKGDKS50MMKKDDHALKDDGOMCFIGDHKKGGHS5MLLGKDKAHKDDDDMIFFDDDDLGGDHTMKKKHHKDDKDGDDALKDGDDDKKGDDOMKGLGHKDDKDGDDAKHDGDDDDHHDHMMLDKGGKDDKDDDDAKHDHDDDDDHGHH';
  k.poly([[X + 30, 276], [X + 41, 284], [X + 32, 284]], P.k); k.box(X, Y, 36, 43, '#8f5a2e', '#d2955a', '#55311a'); k.box(X + 3, Y + 3, 30, 36, P.k);
  for (let i = 0; i < D.length; i++) { const c = D.charCodeAt(i), n = (c > 64 ? c - 65 : c - 48 + 26) * 6; k.px(X + 4 + i % 28, Y + 4 + (i / 28 | 0), 1, 1, '#' + C.slice(n, n + 6)); }
  for (let i = 0; i < 9; i++) k.px(X + 22 + i, Y + 13 - i, 1, 1, 'rgba(255,255,255,.22)');
};
