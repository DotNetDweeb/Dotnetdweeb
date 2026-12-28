// Loads Chopper, my dog, and gives him his coat and wet eyes. The model is made by tools/dog in the drafts.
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

function skin(kind, u, extra) { // kind: base (skin under the fur), shell (fur), hard (horns, eyes)
  const m = new T.MeshStandardMaterial({ roughness: kind === 'hard' ? .5 : .82, metalness: 0, ...extra });
  m.customProgramCacheKey = () => 'pet-' + kind;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aCol, aExt; attribute float aAo; varying vec4 vCol; varying vec3 vRest; varying vec4 vFur; uniform float uFur; uniform vec3 uWind;
      ${kind === 'shell' ? 'attribute float aShell;' : ''}`)
      .replace('#include <begin_vertex>', `vec3 transformed = position; vCol = vec4(aCol.rgb*aCol.rgb, aCol.a); vRest = position;
      ${kind === 'hard' ? '' : `{ float cl = length(aExt.xyz); if (cl > .05) { vec3 cd = aExt.xyz/cl; vRest -= cd*dot(position, cd)*.5*min(1., cl*1.6); } }`}
      ${kind === 'shell' ? `float len = aExt.w*uFur, h = aShell; vec3 dir = normalize(objectNormal*(1.15 - h*.6) + aExt.xyz*(.35 + h*1.15) + uWind*h*h);
        transformed += dir*len*h; vFur = vec4(h, len, aAo, 0.);` : kind === 'hair' ? 'vFur = vec4(aExt.w, 1., aAo, 0.); transformed += uWind*aExt.w*aExt.w*.02;' : `vFur = vec4(0., aExt.w${kind === 'hard' ? '' : '*uFur'}, aAo, 0.);`}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vCol; varying vec3 vRest; varying vec4 vFur; uniform mediump sampler3D uStrand; uniform float uFreq, uGlow, uSize; ${PROBE}`)
      .replace('#include <map_fragment>', kind === 'shell' ? `
        if (vFur.y < .0016*uSize) discard;
        float hh = vFur.x, st = texture(uStrand, vRest*uFreq).r, clump = texture(uStrand, vRest*uFreq*.36).r;
        float a = smoothstep(hh - .05, hh + .12, st*(.55 + clump*.75)); if (a < .12) discard;
        diffuseColor.rgb = vCol.rgb*mix(.66, 1.1, pow(hh, .7))*(.88 + .24*clump); diffuseColor.a = a;`
        : kind === 'base' ? `float gr = texture(uStrand, vRest*uFreq*.8).r; diffuseColor.rgb = vCol.rgb*mix(.8 + .3*gr, .45, smoothstep(.001*uSize, .009*uSize, vFur.y));` : kind === 'hair' ? 'diffuseColor.rgb = vCol.rgb*mix(.72, 1.1, vFur.x);' : 'diffuseColor.rgb = vCol.rgb;')
      .replace('#include <normal_fragment_begin>', kind === 'hair' ? '#include <normal_fragment_begin>\n normal *= faceDirection;' : '#include <normal_fragment_begin>')
      .replace('#include <roughnessmap_fragment>', kind === 'hard' ? 'float roughnessFactor = vFur.y;' : kind === 'base' ? 'float roughnessFactor = mix(.5, .9, smoothstep(0., .01, vFur.y)) + .15*gr;' : 'float roughnessFactor = .78;')
      .replace('#include <normal_fragment_maps>', kind === 'base' ? `#include <normal_fragment_maps>
        { float b = texture(uStrand, vRest*uFreq*.55).r*.0026*uSize*(1. - smoothstep(.0, .004*uSize, vFur.y)); vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); normal = normalize(abs(det)*normal - sign(det)*(dFdx(b)*r1 + dFdy(b)*r2)); }` : '#include <normal_fragment_maps>')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vCol.rgb*vCol.a*uGlow;')
      .replace('#include <lights_fragment_maps>', PROBE_ADD)
      .replace('#include <aomap_fragment>', `float occ = vFur.z*${kind === 'shell' || kind === 'hair' ? 'mix(.55, 1., vFur.x)' : '1.'}; reflectedLight.indirectDiffuse *= occ; reflectedLight.directDiffuse *= mix(1., occ, .55); reflectedLight.indirectSpecular *= occ*occ; reflectedLight.directSpecular *= occ;
        ${kind === 'shell' || kind === 'hair' ? `{ float rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5); vec3 L = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse; reflectedLight.indirectDiffuse += L*rim*.9*vFur.x; reflectedLight.directSpecular *= .35; }` : ''}`);
  };
  return m;
}

// Long hair: thin ribbons in small locks, rooted where the coat is long, so the mane and tail hang like hair.
function longHair(g, fur, locks) {
  const P = g.attributes.position.array, N = g.attributes.normal, E = g.attributes.aExt, C = g.attributes.aCol, A = g.attributes.aAo, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array;
  let seed = 11; const rnd = () => ((seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 1013904223 | 0) >>> 0) / 4294967296;
  const sum = [], pick = []; let t = 0; for (let i = 0; i < P.length / 3; i++) { const f = E.getW(i) * fur; if (f > .0085) { t += Math.max(.011, f - .012); sum.push(t); pick.push(i); } }
  const S = 4, W = 6, n = locks * W * (S + 1) * 2, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), ext = new Int8Array(n * 4), ao = new Float32Array(n), I = new Uint32Array(locks * W * S * 6), J = new Uint8Array(n * 4), K = new Uint8Array(n * 4); let v = 0, q = 0;
  for (let k = 0; k < locks; k++) {
    const r = rnd() * t; let lo = 0, hi = sum.length - 1; while (lo < hi) { const m = lo + hi >> 1; sum[m] < r ? lo = m + 1 : hi = m; }
    const i = pick[lo], f = E.getW(i) * fur, nx = [N.getX(i), N.getY(i), N.getZ(i)], cb = [E.getX(i), E.getY(i), E.getZ(i)], top = Math.max(0, nx[1] - .55) / .45 * Math.min(1, f / .06), long = f * (1 + rnd() * .55) * (1 - top * .45), bend = [rnd() - .5, rnd() - .5, rnd() - .5], tint = .9 + rnd() * .13;
    for (let w = 0; w < W; w++) {
      const off = [0, 1, 2].map(() => (rnd() - .5) * Math.min(.024, f * .55)), L = long * (.5 + rnd() * .55), roll = rnd() * 3.14, wide = .0005 + rnd() * .0007, curl = [0, 1, 2].map(() => (rnd() - .5) * .9), wave = rnd() * 6.28; let p = [0, 1, 2].map(a => P[i * 3 + a] + off[a] - nx[a] * .003);
      for (let s = 0; s <= S; s++) {
        const h = s / S, d = [0, 1, 2].map(a => nx[a] * (1.15 - h * .75) * (1 - top * .5) + cb[a] * (.35 + h * 1.15) + bend[a] * (.8 + top * 1.5) * h + curl[a] * (1 - top * .75) * Math.sin(wave + h * 2.6) - off[a] * 13 * h - (a === 1 ? h * h * .55 : 0)), dl = Math.hypot(...d) || 1; if (s) p = p.map((x, a) => x + d[a] / dl * L / S);
        const u = [d[1] * nx[2] - d[2] * nx[1], d[2] * nx[0] - d[0] * nx[2], d[0] * nx[1] - d[1] * nx[0]], ul = Math.hypot(...u) || 1, c = Math.cos(roll), e = Math.sin(roll);
        for (const m of [-1, 1]) { for (let a = 0; a < 3; a++) { pos[v * 3 + a] = p[a] + m * wide * (1 - h * h * .92) * (u[a] / ul * c + nx[a] * e); nor[v * 4 + a] = nx[a] * 127; col[v * 4 + a] = Math.min(255, C.array[i * 4 + a] * tint); J[v * 4 + a] = si[i * 4 + a]; K[v * 4 + a] = sw[i * 4 + a]; } J[v * 4 + 3] = si[i * 4 + 3]; K[v * 4 + 3] = sw[i * 4 + 3]; ext[v * 4 + 3] = h * 127; ao[v] = A.getX(i); v++; }
        if (s) { const b = v - 4; I.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], q); q += 6; }
      }
    }
  }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(pos, 3)); o.setAttribute('normal', new T.BufferAttribute(nor, 4, true)); o.setAttribute('aCol', new T.BufferAttribute(col, 4, true)); o.setAttribute('aExt', new T.BufferAttribute(ext, 4, true)); o.setAttribute('aAo', new T.BufferAttribute(ao, 1)); o.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); o.setAttribute('skinWeight', new T.BufferAttribute(K, 4, true)); o.setIndex(new T.BufferAttribute(I, 1)); o.boundingSphere = g.boundingSphere; return o;
}

export async function loadCreature(url, { shells = 20, freq = 7, glow = 2, locks = 4200 } = {}) {
  const buf = await (await fetch(url)).arrayBuffer(), n = new DataView(buf).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n;
  const bones = info.bones.map(b => Object.assign(new T.Bone(), { name: b.name }));
  info.bones.forEach((b, i) => { const p = b.parent < 0 ? [0, 0, 0] : info.bones[b.parent].p; bones[i].position.set(b.p[0] - p[0], b.p[1] - p[1], b.p[2] - p[2]); if (b.parent >= 0) bones[b.parent].add(bones[i]); });
  const root = new T.Group(), u = { uStrand: { value: strandBlock() }, uFreq: { value: freq }, uFur: { value: info.fur }, uGlow: { value: glow }, uSize: { value: info.scale }, uWind: { value: new T.Vector3() }, uSH: { value: newProbe() } };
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
  if (locks) add(longHair(g0, info.fur, locks), skin('hair', u, { side: T.DoubleSide }), false);
  let shell = null;
  if (info.fur > .002 && shells) { const g = new T.InstancedBufferGeometry(); g.index = g0.index; Object.assign(g.attributes, g0.attributes); g.boundingSphere = g0.boundingSphere;
    g.setAttribute('aShell', new T.InstancedBufferAttribute(Float32Array.from({ length: shells }, (_, i) => (i + 1) / shells), 1)); g.instanceCount = shells;
    shell = add(g, skin('shell', u, { transparent: true, alphaToCoverage: false }), false); shell.renderOrder = 2; }
  const B = {}; bones.forEach(b => B[b.name] = b);
  return { info, root, bones: B, u, shell, parts, setShells(k) { if (shell) shell.geometry.instanceCount = Math.min(k, shells); } };
}
