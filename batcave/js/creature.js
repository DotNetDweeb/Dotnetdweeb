// Loads Chopper, my dog, and gives him his coat and wet eyes. The model is made by tools/dog in the drafts.
import { STAGE } from './scene.js';
import * as T from '../vendor/three.module.min.js';

// Fur strands live in a small repeating block of space, so they never stretch or show seams.
let strands;
function strandBlock() {
  if (strands) return strands;
  const N = 64, P = 13, data = new Uint8Array(N ** 3), cell = N / P, pts = [];
  let seed = 7; const rnd = () => ((seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 1013904223 | 0) >>> 0) / 4294967296;
  for (let i = 0; i < P ** 3; i++) pts.push([rnd(), rnd(), rnd(), .45 + rnd() * .55]);
  const at = (x, y, z) => pts[((x + P) % P) + P * (((y + P) % P) + P * ((z + P) % P))];
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const X = x / cell, Y = y / cell, Z = z / cell, a = X | 0, b = Y | 0, c = Z | 0; let best = 0;
    for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = at(a + i, b + j, c + k), d = Math.hypot(a + i + p[0] - X, b + j + p[1] - Y, c + k + p[2] - Z); best = Math.max(best, p[3] * (1 - d / .92)); }
    data[x + N * (y + N * z)] = Math.min(255, best * 290);
  }
  strands = new T.Data3DTexture(data, N, N, N); strands.format = T.RedFormat; strands.wrapS = strands.wrapT = strands.wrapR = T.RepeatWrapping;
  strands.minFilter = T.LinearMipmapLinearFilter; strands.magFilter = T.LinearFilter; strands.generateMipmaps = true; strands.unpackAlignment = 1; strands.needsUpdate = true;
  return strands;
}

export const newProbe = () => Array.from({ length: 4 }, () => new T.Vector3());
const PROBE = 'uniform vec3 uSH[4];';
const PROBE_ADD = `#include <lights_fragment_maps>
  { vec3 wn = inverseTransformDirection(normal, viewMatrix); irradiance += max(vec3(0.), uSH[0] + uSH[1]*wn.x + uSH[2]*wn.y + uSH[3]*wn.z) * PI; }`;

const FACE = `uniform sampler2D uTuft; varying vec3 vNo, vAt;`;

function skin(kind, u, extra, soft) { // kind: base (skin under the fur), shell (fur), hard (horns, eyes)
  const m = new T.MeshStandardMaterial({ roughness: kind === 'hard' ? .5 : .82, metalness: 0, ...extra });
  m.customProgramCacheKey = () => 'pet-' + kind + (soft ? 's' : '');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, STAGE); s.fragmentShader = s.fragmentShader.replace('#include <common>', 'uniform float uDim;\n#include <common>').replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb *= 1. - .72*uDim;\n#include <tonemapping_fragment>');
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aCol, aExt; attribute float aAo; varying vec3 vNo, vAt; varying vec4 vCol; varying vec3 vRest; varying vec4 vFur; uniform float uFur; uniform vec3 uWind;
      ${kind === 'shell' ? 'attribute float aShell;' : ''}`)
      .replace('#include <begin_vertex>', `vec3 transformed = position; vCol = vec4(aCol.rgb*aCol.rgb, aCol.a); vRest = position; vNo = objectNormal; vAt = position;
      ${kind === 'hard' || kind === 'hair' ? '' : `{ float cl = length(aExt.xyz); if (cl > .05) { vec3 cd = aExt.xyz/cl; vRest -= cd*dot(position, cd)*.5*min(1., cl*1.6); } }`}
      ${kind === 'shell' ? `float hd = smoothstep(.3, .335, position.y)*smoothstep(.115, .15, position.z), len = min(aExt.w*uFur, mix(.046, .0075, hd)), h = aShell; vec3 dir = normalize(objectNormal*(1.15 - h*.6) + aExt.xyz*(.35 + h*1.15) + uWind*h*h);
        transformed += dir*len*h; vFur = vec4(h, len, aAo, 0.);` : kind === 'hair' ? 'vFur = vec4(aExt.w, aExt.y, aAo, aExt.x); transformed += uWind*aExt.w*aExt.w*.02;' : `vFur = vec4(0., aExt.w${kind === 'hard' ? '' : '*uFur'}, aAo, 0.);`}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vCol; varying vec3 vRest; varying vec4 vFur; uniform mediump sampler3D uStrand; uniform float uFreq, uGlow, uSize; ${PROBE} ${FACE}`)
      .replace('#include <map_fragment>', `vec4 fc = vec4(0.); float rimE = smoothstep(.0122, .0096, length(vec3((abs(vAt.x) - .0236)*.85, vAt.y - .3888, (vAt.z - .232)*.6)));
        vec3 own = ${kind === 'hard' ? 'vCol.rgb*mix(1., .3, step(.279, vAt.z)*step(.355, vAt.y)*step(vAt.y, .383)*step(abs(vAt.x), .0135))' : 'mix(vec3(.93, .925, .91), min(vCol.rgb, vec3(.2, .16, .15)), rimE*.9)'};
        ` + (kind === 'shell' ? `
        if (vFur.y < .0016*uSize) discard;
        float hh = vFur.x, st = texture(uStrand, vRest*uFreq).r, clump = texture(uStrand, vRest*uFreq*.36).r;
        float a = smoothstep(hh - .05, hh + .12, st*(.42 + clump*1.05) + clump*.12); if (a < .12) discard;
        diffuseColor.rgb = own*mix(mix(.74, 1.06, pow(hh, .7))*(.9 + .2*clump), .97 + .05*hh, fc.a); diffuseColor.a = a;`
        : kind === 'base' ? `float gr = texture(uStrand, vRest*uFreq*.8).r; diffuseColor.rgb = own*mix(mix(.8 + .3*gr, .6, smoothstep(.001*uSize, .009*uSize, vFur.y)), .97, fc.a);` : kind === 'hair' ? `vec2 tuv = vec2((clamp(floor(vFur.y*6.35 + .5), 0., 5.) + .5 + vFur.w*.49)/6., 1. - vFur.x*.985 - .01); vec4 tf = texture2D(uTuft, tuv); float lod = max(0., log2(length(vec2(length(dFdx(tuv)*vec2(1024., 512.)), length(dFdy(tuv)*vec2(1024., 512.))))*.707));
          float a = min(1., tf.g*(1. + lod*.32)*smoothstep(0., .1, vFur.x)); if (${soft ? 'a < .03 || a >= .5' : 'a < .5'}) discard; diffuseColor.a = ${soft ? 'min(1., a*1.7)' : '1.'};
          diffuseColor.rgb = own*mix(vCol.a > .5 ? .97 : .7, 1.04, smoothstep(0., .75, vFur.x))*mix(vCol.a > .5 ? .84 : .58, vCol.a > .5 ? 1.07 : 1.12, tf.r);` : 'diffuseColor.rgb = own;'))
      .replace('#include <normal_fragment_begin>', kind === 'hair' ? '#include <normal_fragment_begin>\n normal *= faceDirection;' : '#include <normal_fragment_begin>')
      .replace('#include <roughnessmap_fragment>', kind === 'hard' ? 'float roughnessFactor = vFur.y;' : kind === 'base' ? 'float roughnessFactor = mix(.5, .9, smoothstep(0., .01, vFur.y)) + .15*gr;' : 'float roughnessFactor = .78;')
      .replace('#include <normal_fragment_maps>', kind === 'base' ? `#include <normal_fragment_maps>
        { float b = texture(uStrand, vRest*uFreq*.55).r*.0026*uSize*(1. - smoothstep(.0, .004*uSize, vFur.y)); vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); normal = normalize(abs(det)*normal - sign(det)*(dFdx(b)*r1 + dFdy(b)*r2)); }` : '#include <normal_fragment_maps>')
      .replace('#include <emissivemap_fragment>', '' + (kind === 'hair' ? '' : 'totalEmissiveRadiance += vCol.rgb*vCol.a*uGlow;'))
      .replace('#include <lights_fragment_maps>', PROBE_ADD)
      .replace('#include <aomap_fragment>', `float occ = vFur.z*${kind === 'shell' || kind === 'hair' ? 'mix(.55, 1., vFur.x)' : '1.'}; reflectedLight.indirectDiffuse *= occ; reflectedLight.directDiffuse *= mix(1., occ, .55); reflectedLight.indirectSpecular *= occ*occ; reflectedLight.directSpecular *= occ;
        ${kind === 'shell' || kind === 'hair' ? `{ float rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5); vec3 L = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse; reflectedLight.indirectDiffuse += L*rim*.9*vFur.x; reflectedLight.directSpecular *= .35; }` : ''}`);
  };
  return m;
}

// The fluff on his head: how long it is and which way it lies. Short beside the eyes and lips, long on the cheeks and crown, and forward round the nose so that only its tip shows.
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function headLen(x, y, z) {
  const ax = Math.abs(x); if (y < .315 || z < .1 || (y > .405 && ax > .026 && z < .2) || (Math.hypot(ax - .048, y - .412) < .02 && z < .19)) return 0;
  const eye = Math.hypot(ax - .0236, y - .3888, (z - .232) * .7), lip = z > .225 && ax < .04 ? sm(.349, .358, y) : 1, chin = z > .2 && y < .345 ? .009 : 0;
  const L = (.022 - .008 * sm(.4, .43, y)) * (1 - sm(.17, .235, z)) + .0105 + .016 * sm(.03, .06, ax) * (1 - sm(.39, .41, y));
  return Math.max(chin, L * lip) * sm(.0115, .034, eye) * (1 - .22 * sm(.265, .28, z));
}
function headWay(x, y, z, near) {
  const ax = Math.abs(x), s = Math.sign(x) || 1; let d;
  if (near > 0) { const l = Math.hypot(x, y - .369) || 1; d = [x / l * .42, (y - .369) / l * .42, .9]; }
  else d = [s * (.25 + ax * 9), y > .39 ? .35 : -.35 - (y < .36 ? .3 : 0), -.75];
  const ex = ax - .0236, ey = y - .3888, e = Math.hypot(ex, ey), k = near > 0 ? 0 : 1 - sm(.018, .04, e); // round an eye it grows away from it
  d[0] += s * ex / (e || 1) * k * .9; d[1] += ey / (e || 1) * k * .9; const l = Math.hypot(...d); return d.map(v => v / l);
}

// The long coat as fur cards: small curved strips, each showing a soft tuft of fine hairs, layered over the short dense fur so that no single strip can be seen.
function hair(g, fur, n, short, head) {
  const P = g.attributes.position.array, N = g.attributes.normal, E = g.attributes.aExt, C = g.attributes.aCol.array, A = g.attributes.aAo, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, S = head ? 4 : short ? 2 : 5;
  let seed = head ? 23 : short ? 5 : 11; const rnd = () => ((seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 1013904223 | 0) >>> 0) / 4294967296, unit = d => { const l = Math.hypot(...d) || 1; return d.map(x => x / l); };
  const sum = [], pick = []; let t = 0;
  for (let i = 0; i < P.length / 3; i++) { const f = E.getW(i) * fur, y = P[i * 3 + 1], z = P[i * 3 + 2], w = head ? headLen(P[i * 3], y, z) * (z > .255 ? 760 : z > .22 ? 330 : 75) : short ? (z > .222 && y < .364 ? 0 /* his lips stay clear */ : f > (y > .335 && z > .12 ? .0028 : .0055) && f < .042 ? (y > .33 && z > .12 ? 4.2 : .5) : 0) : f > .026 ? .4 + f * 9 + (z < -.05 && y > .27 ? 1.2 : 0) : 0; if (w) { t += w; sum.push(t); pick.push(i); } }
  const V = n * (S + 1) * 2, pos = new Float32Array(V * 3), nor = new Int8Array(V * 4), col = new Uint8Array(V * 4), ext = new Int8Array(V * 4), ao = new Float32Array(V), I = new Uint32Array(n * S * 6), J = new Uint8Array(V * 4), K = new Uint8Array(V * 4); let v = 0, q = 0;
  for (let k = 0; k < n; k++) {
    const r = rnd() * t; let lo = 0, hi = sum.length - 1; while (lo < hi) { const m = lo + hi >> 1; sum[m] < r ? lo = m + 1 : hi = m; }
    const i = pick[lo], f = E.getW(i) * fur, nx = [N.getX(i), N.getY(i), N.getZ(i)], cb = [E.getX(i), E.getY(i), E.getZ(i)], x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const wisp = rnd() < (f > .09 ? 0 : .12), top = !head && short && y > .335 && z > .12, near = head ? Math.max(0, 1 - Math.hypot(x / 1.1, y - .369, (z - .284) * .8) / .026) : 0, L = head ? headLen(x, y, z) * (.75 + rnd() * .5) : top ? .0035 + Math.min(f, .02) * (.85 + rnd() * .45) : short ? .009 + f * (.7 + rnd() * .35) : f * (.72 + rnd() * .5) * (wisp ? 1.12 : 1), wide = head ? .0015 + L * .1 + rnd() * .0008 : top ? .0014 + Math.min(f, .02) * .09 : short ? .0026 + f * .1 : .0055 + Math.min(f, .06) * .07 + rnd() * .003, roll = (rnd() - .5) * (head ? (z > .215 ? .35 : .8) : short ? .5 : 2), tint = .97 + rnd() * .03, kind = wisp || top ? 4 + (rnd() * 2 | 0) : rnd() * 4 | 0, flip = rnd() < .5 ? -1 : 1;
    // neighbours lean the same way, so the coat flows in soft waves
    const way = head ? headWay(x, y, z, near) : cb; const flow = [Math.sin(x * 31 + y * 23 + 1) + Math.sin(z * 37 - y * 19), Math.sin(z * 29 + x * 17 + 2), Math.sin(y * 33 - z * 21 + 4) + Math.sin(x * 27)].map(e => e * .11 + (rnd() - .5) * .34);
    let p = [0, 1, 2].map(a => P[i * 3 + a] + (rnd() - .5) * (head ? (z > .22 ? .0045 : .006) : short ? .004 : .012) - nx[a] * (short ? .001 : .004));
    for (let s = 0; s <= S; s++) {
      const h = s / S, out = head ? (near > 0 ? .22 : z > .22 ? .2 - h * .12 : .85 - h * .55) : top ? (f < .007 ? .1 : .3) - h * .1 : short ? .2 - h * .1 : .95 - h * .55, d = unit([0, 1, 2].map(a => nx[a] * out + way[a] * (head ? .7 + h * .3 : short ? .95 : .62 + h * .25) + flow[a] * (head ? (z > .22 ? .3 : .5 + h * .4) : short ? .45 : .5 + h) - (a === 1 && !short ? .05 + .34 * h : 0))); if (s) p = p.map((e, a) => e + d[a] * L / S);
      if (near > 0) { const a = p[0] / .0108, b = (p[1] - .3692) / .0097, l = Math.hypot(a, b) || 1, m = 1.14 + wide / .0108; if (p[2] > .276 && l < m) { p[0] *= m / l; p[1] = .3692 + (p[1] - .3692) * m / l; } p[2] = Math.min(p[2], .2925); } // round his nose, never across it
      const u = unit([d[1] * nx[2] - d[2] * nx[1], d[2] * nx[0] - d[0] * nx[2], d[0] * nx[1] - d[1] * nx[0]]), c = Math.cos(roll), e = Math.sin(roll), nn = unit(nx.map((o, a) => o + d[a] * .25));
      for (const m of [-1, 1]) { for (let a = 0; a < 3; a++) { pos[v * 3 + a] = p[a] + m * wide * (.8 + .35 * h) * (u[a] * c + nx[a] * e); nor[v * 4 + a] = nn[a] * 127; col[v * 4 + a] = Math.min(255, C[i * 4 + a] * tint); } for (let a = 0; a < 4; a++) { J[v * 4 + a] = si[i * 4 + a]; K[v * 4 + a] = sw[i * 4 + a]; } ext[v * 4] = m * flip * 127; ext[v * 4 + 1] = kind * 20; ext[v * 4 + 3] = h * 127; col[v * 4 + 3] = short ? 255 : 0; ao[v] = A.getX(i); v++; }
      if (s) { const b = v - 4; I.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], q); q += 6; }
    }
  }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(pos, 3)); o.setAttribute('normal', new T.BufferAttribute(nor, 4, true)); o.setAttribute('aCol', new T.BufferAttribute(col, 4, true)); o.setAttribute('aExt', new T.BufferAttribute(ext, 4, true)); o.setAttribute('aAo', new T.BufferAttribute(ao, 1)); o.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); o.setAttribute('skinWeight', new T.BufferAttribute(K, 4, true)); o.setIndex(new T.BufferAttribute(I, 1)); o.boundingSphere = g.boundingSphere; return o;
}

export async function loadCreature(url, { shells = 20, freq = 7, glow = 2, locks = 9000 } = {}) {
  const buf = await (await fetch(url)).arrayBuffer(), n = new DataView(buf).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n;
  const bones = info.bones.map(b => Object.assign(new T.Bone(), { name: b.name }));
  info.bones.forEach((b, i) => { const p = b.parent < 0 ? [0, 0, 0] : info.bones[b.parent].p; bones[i].position.set(b.p[0] - p[0], b.p[1] - p[1], b.p[2] - p[2]); if (b.parent >= 0) bones[b.parent].add(bones[i]); });
  const root = new T.Group(), u = { uStrand: { value: strandBlock() }, uFreq: { value: freq }, uFur: { value: info.fur }, uGlow: { value: glow }, uSize: { value: info.scale }, uWind: { value: new T.Vector3() }, uSH: { value: newProbe() }, uTuft: { value: null } };
  await new Promise((ok, no) => new T.TextureLoader().load(url.replace(/chopper\.bin.*/, 'chopper-fur.webp'), t => { t.flipY = false; t.anisotropy = 8; u.uTuft.value = t; ok(); }, undefined, no));
  root.add(bones[0]); root.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(bones), parts = [];
  const geo = s => {
    const g = new T.InstancedBufferGeometry(), N = s.n, q = new Int16Array(buf, at + s.pos, N * 4), p = new Float32Array(N * 3); for (let i = 0; i < N; i++) for (let a = 0; a < 3; a++) p[i * 3 + a] = q[i * 4 + a] / 32767 * info.scale;
    const nr = new T.InterleavedBuffer(new Int8Array(buf, at + s.nrm, N * 4), 4);
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(nr, 3, 0, true)); g.setAttribute('aAo', new T.InterleavedBufferAttribute(nr, 1, 3, true));
    g.setAttribute('aCol', new T.BufferAttribute(new Uint8Array(buf, at + s.col, N * 4), 4, true)); g.setAttribute('aExt', new T.BufferAttribute(new Int8Array(buf, at + s.ext, N * 4), 4, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(buf, at + s.si, N * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(buf, at + s.sw, N * 4), 4, true));
    g.setIndex(new T.BufferAttribute(new (s.wide ? Uint32Array : Uint16Array)(buf, at + s.idx, s.i), 1)); g.instanceCount = 1; g.boundingSphere = new T.Sphere(new T.Vector3(0, info.scale * .4, 0), info.scale * 1.4); return g;
  };
  const add = (g, m, shadow) => { const o = new T.SkinnedMesh(g, m); o.bind(skeleton, new T.Matrix4()); o.castShadow = shadow; o.receiveShadow = true; o.frustumCulled = false; root.add(o); parts.push(o); return o; };
  const g0 = geo(info.secs[0]); add(g0, skin('base', u), true);
  if (info.secs[1]) add(geo(info.secs[1]), skin('hard', u), true);
  if (locks) { const m = skin('hair', u, { side: T.DoubleSide }), m2 = skin('hair', u, { side: T.DoubleSide, transparent: true, depthWrite: false }, true); // solid hearts of the hairs first, then their soft edges
    for (const c of [hair(g0, info.fur, locks, false), hair(g0, info.fur, locks * 2 | 0, true), hair(g0, info.fur, locks * .7 | 0, true, true)]) { add(c, m, false); add(c, m2, false).renderOrder = 3; } }
  let shell = null;
  if (info.fur > .002 && shells) { const g = new T.InstancedBufferGeometry(); g.index = g0.index; Object.assign(g.attributes, g0.attributes); g.boundingSphere = g0.boundingSphere;
    g.setAttribute('aShell', new T.InstancedBufferAttribute(Float32Array.from({ length: shells }, (_, i) => (i + 1) / shells), 1)); g.instanceCount = shells;
    shell = add(g, skin('shell', u, { transparent: true, alphaToCoverage: false }), false); shell.renderOrder = 2; }
  const B = {}; bones.forEach(b => B[b.name] = b);
  return { info, root, bones: B, u, shell, parts, setShells(k) { if (shell) shell.geometry.instanceCount = Math.min(k, shells); } };
}
