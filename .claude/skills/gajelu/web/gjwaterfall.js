// Air Terjun Gujale (ep4 "Berburu Harta Karun", klimaks Part 3). PROTOTIPE, belum pernah dirender (render ep3 sedang jalan, dilarang membuka browser).
// Rencana lengkap + angka anggaran: docs/EP4_ASET_RENCANA.md.  API:  const WF = buildWaterfall(opts);  scene.add(WF.group);  tiap frame: WF.update(t, camera)
// Murni fungsi waktu t (tanpa Math.random, tanpa clock/Date): semua acak memakai RNG ber-seed, gerak air/spray/kabut dihitung di shader dari uniform uT.
// Bingkai lokal: asal = titik jatuh air di permukaan kolam (y=0), air terjun menghadap +z (kamera di sisi +z), tebing di -z.
// Format 9:16: air terjun TINGGI dan sempit (H 16 m, lebar tirai 6 m, ngarai menyempit) supaya mengisi tinggi frame; tilt dari kolam ke puncak.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

// ---------- RNG + noise ber-seed (tanpa DOM, jadi bisa dites di node) ----------
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hash = (x, y, z, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1442695041) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const fade = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sstep = (a, b, v) => fade(clamp((v - a) / (b - a)));
function vnoise(x, y, z, s, P = 0) {       // value noise 3D; P>0 = periodik P sel (untuk tekstur ubin)
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = fade(x - ix), fy = fade(y - iy), fz = fade(z - iz);
  const w = (v) => (P ? ((v % P) + P) % P : v); let r = 0;
  for (let k = 0; k < 8; k++) { const dx = k & 1, dy = (k >> 1) & 1, dz = (k >> 2) & 1; r += hash(w(ix + dx), w(iy + dy), iz + dz, s) * (dx ? fx : 1 - fx) * (dy ? fy : 1 - fy) * (dz ? fz : 1 - fz); }
  return r;
}
export const fbm = (x, y, z, s, oct = 4, P = 0) => { let a = 0.5, f = 1, r = 0, n = 0; for (let o = 0; o < oct; o++) { r += a * vnoise(x * f, y * f, z * f, s + o * 17, P ? P * f : 0); n += a; a *= 0.5; f *= 2; } return r / n; };

// ---------- tekstur data (256x256, ubin mulus): R/G/B = fbm 3 frekuensi, A = sel Worley (busa) ; normal-map air ; detail batu ----------
function dataTex(size, fn) { const d = new Uint8Array(size * size * 4); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const c = fn(x / size, y / size); for (let k = 0; k < 4; k++) d[(y * size + x) * 4 + k] = Math.round(clamp(c[k]) * 255); }
  const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
function worley(u, v, cells, s) { const x = u * cells, y = v * cells, ix = Math.floor(x), iy = Math.floor(y); let d = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = ix + i, cy = iy + j, wx = ((cx % cells) + cells) % cells, wy = ((cy % cells) + cells) % cells; const px = cx + hash(wx, wy, 1, s), py = cy + hash(wx, wy, 2, s); d = Math.min(d, Math.hypot(x - px, y - py)); } return d; }
export const sstepE = sstep, mixE = mix;
export function makeNoiseTex(seed = 1, size = 256) { return dataTex(size, (u, v) => [fbm(u * 4, v * 4, 0, seed, 4, 4), fbm(u * 8, v * 8, 0, seed + 31, 4, 8), 1 - Math.abs(2 * fbm(u * 16, v * 16, 0, seed + 63, 3, 16) - 1), 1 - clamp(worley(u, v, 8, seed + 5) * 1.15)]); }
export function makeNormalTex(seed = 1, size = 256, freq = 6, oct = 5, ridged = false, k = 3.2) {
  const h = new Float32Array(size * size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { let v = fbm(x / size * freq, y / size * freq, 0, seed, oct, freq); if (ridged) v = 1 - Math.abs(2 * v - 1); h[y * size + x] = v; }
  const at = (x, y) => h[((y + size) % size) * size + ((x + size) % size)];
  return dataTex(size, (u, v) => { const x = Math.round(u * size), y = Math.round(v * size), dx = (at(x + 1, y) - at(x - 1, y)) * size * k / freq * 0.12, dy = (at(x, y + 1) - at(x, y - 1)) * size * k / freq * 0.12; return [0.5 + dx, 0.5 + dy, 1, at(x, y)]; });
}
// peta kedalaman kolam: R = kedalaman 0..1 (0 = tepi), G = topeng busa tepi. Tepi tidak bulat (diganggu noise sudut), makin dalam ke arah titik jatuh.
function makeDepthTex(R, size, seed) { const S = size; return dataTex(S, (u, v) => { const x = (u - 0.5) * S2(R), z = (v - 0.5) * S2(R), r = Math.hypot(x, z) / R, a = Math.atan2(z, x);
  const edge = 1 + 0.16 * (fbm(Math.cos(a) * 1.5 + 2, Math.sin(a) * 1.5 + 2, 0, seed, 3) - 0.5) * 2 + 0.07 * Math.sin(a * 3 + 1), sd = edge - r;
  const dep = sstep(0, 0.5, sd) * (0.78 + 0.22 * (1 - clamp(Math.hypot(x, z) / R))), shore = (1 - sstep(0, 0.1, sd)) * sstep(-0.12, 0.0, sd); return [dep, shore, 0, 1]; }); }
const S2 = (R) => R * 2 * 1.3;

// ---------- GLSL bersama ----------
const GLSL_CAUSTIC = `
float caustic(vec2 p, float t){ p *= .6; vec2 i = p; float c = 1.; float inten = .006;
  for (int n = 0; n < 4; n++){ float tt = t * (1. - (3.5 / float(n + 1))); i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x)); c += 1. / max(length(vec2(p.x / (sin(i.x + tt) / inten + 1e-4), p.y / (cos(i.y + tt) / inten + 1e-4))), 1e-3); }
  c /= 4.; c = 1.17 - pow(min(c, 50.), 1.4); return min(pow(abs(c), 8.), 3.); }`;
const FOG_V = ['\n#include <fog_pars_vertex>\n', '\n#include <fog_vertex>\n'], FOG_F = ['\n#include <fog_pars_fragment>\n', '\n#include <fog_fragment>\n'];   // #include harus di awal baris
const C = (hex) => new THREE.Color(hex);

// ---------- batu: bahan standar + sisipan (basah, kaustik di garis air, detail triplanar). Dipakai tebing, bongkahan, dan bisa dipasang ke batu lain ----------
export function patchRock(mat, U) {      // U = uniform bersama { uT, uRock, uSunCol }
  mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uT: U.uT, uRock: U.uRock, uSunCol: U.uSunCol, uBump: { value: 0.55 } });
    sh.vertexShader = 'attribute float aWet; varying float vWet; varying vec3 vWPos, vWNrm, vLP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWet = aWet; vLP = transformed; vWPos = (modelMatrix * vec4(transformed, 1.)).xyz; vWNrm = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = 'uniform float uT, uBump; uniform sampler2D uRock; uniform vec3 uSunCol; varying float vWet; varying vec3 vWPos, vWNrm, vLP;\n' + GLSL_CAUSTIC + '\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(1., .66, vWet);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .24, vWet);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 { vec3 bn = pow(abs(normalize(vWNrm)), vec3(4.)); bn /= (bn.x + bn.y + bn.z); vec3 wp = vWPos * .42;
   vec2 gx = texture2D(uRock, wp.zy).rg - .5, gy = texture2D(uRock, wp.xz).rg - .5, gz = texture2D(uRock, wp.xy).rg - .5;
   vec3 dn = vec3(gz.x, gz.y, 0.) * bn.z + vec3(0., gx.y, gx.x) * bn.x + vec3(gy.x, 0., gy.y) * bn.y;
   normal = normalize(normal + (viewMatrix * vec4(dn, 0.)).xyz * uBump * 2.2); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 { float wl = 1. - smoothstep(0., .3, vLP.y); if (wl > .001) totalEmissiveRadiance += uSunCol * caustic(vLP.xz * 1.3 + vLP.y * .5, uT * .6) * wl * .28; }`); };
  mat.customProgramCacheKey = () => 'gj-wf-rock'; return mat; }

// ---------- modul utama ----------
export function buildWaterfall(opts = {}) {
  const o = { H: 16, W: 6, poolR: 8.5, seed: 4, vh: 1.0, quality: 1, reflect: true, reflectRes: 512, rainbow: 0.2, shafts: 10, ferns: 200,
    clear: [{ x: 0, z: 7, r: 3.4 }], sunDir: new THREE.Vector3(0.72, 0.58, 0.4), sunCol: '#ffe2c2', skyCol: '#c7b6e2', rimCol: '#a9b4ff', floorFn: null, leaves: 40, cliffCast: false, glint: 500, foam: 1, ...opts };
  const H = o.H, W = o.W, R = o.poolR, G = 9.8, tf = Math.sqrt(2 * H / G), zLip = -o.vh * tf;        // lip air di z = zLip, tirai mendarat di z = 0
  const group = new THREE.Group(); group.name = 'waterfall';
  const free = (x, z) => !o.clear.some((c) => Math.hypot(x - c.x, z - c.z) < c.r), rn = rng(o.seed), sunDir = o.sunDir.clone().normalize();
  const U = { uT: { value: 0 }, uTex: { value: makeNoiseTex(o.seed) }, uRock: { value: makeNormalTex(o.seed + 9, 256, 5, 5, true) }, uSunCol: { value: C(o.sunCol).multiplyScalar(0.9) }, uGlow: { value: 0 }, uGlint: { value: 0.3 } };
  const nrmTex = makeNormalTex(o.seed + 3, 256, 6, 5, false), depthTex = makeDepthTex(R, 128, o.seed);
  const SH = { uSunDir: { value: sunDir }, uSunCol: U.uSunCol, uSkyCol: { value: C(o.skyCol) }, uRim: { value: C(o.rimCol) } };
  const parts = {}, tris = {};
  const count = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;

  // ===== 1. tebing: heightfield ngarai + undak tak rata (lapisan keras menonjol, bawahnya menjorok), retakan vertikal, tonjolan, lumut di bibir undak, bekas aliran basah =====
  const lvOf = (x, y) => { const wy = y + (fbm(x * 0.13 + 5, y * 0.05, 21, o.seed, 3) - 0.5) * 5.0, sx = x + (fbm(y * 0.07, 3, 22, o.seed, 2) - 0.5) * 4.0; return wy * 0.42 + fbm(sx * 0.10, wy * 0.08, 3, o.seed, 2) * 2.6; };
  const crackAt = (x, y) => { const c = Math.abs(2 * fbm(x * 0.5 + y * 0.03, y * 0.07, 40, o.seed, 3) - 1); return 1 - sstep(0.0, 0.075, c); };       // 1 = di dalam retakan
  const relief = (x, y) => { const lv = lvOf(x, y), li = Math.floor(lv), f = lv - li, amp = 0.22 + 0.85 * hash(li, 7, 3, o.seed) * (0.5 + fbm(x * 0.12, li * 3.1, 5, o.seed, 2));
    const band = sstep(0.55, 0.69, f) * (1 - sstep(0.93, 1.0, f)) * (0.82 + 0.18 * f);
    const bulge = (fbm(x * 0.35, y * 0.3, 1, o.seed, 5) - 0.5) * 2.4, bump = (fbm(x * 1.7, y * 1.7, 2, o.seed, 3) - 0.5) * 0.4, knob = Math.max(fbm(x * 0.9, y * 0.8, 17, o.seed, 3) - 0.62, 0) * 3.2;
    return bulge + band * amp - amp * 0.35 + bump + knob - crackAt(x, y) * 0.42; };
  const wallZ = (x, y) => { const yy = Math.min(y, H + 0.2); let z = zLip - 0.55 - 0.9 * (1 - clamp(yy / H)) + relief(x, y);
      const ax = Math.abs(x), flank = Math.max(ax - (W / 2 + 0.8), 0); z += Math.min(0.035 * flank * flank, 7) * (0.6 + 0.6 * clamp(y / H));      // ngarai melengkung ke arah kamera
      if (y > H) z -= (y - H) * 1.4 - 0.6;                                                    // puncak: surut ke belakang
      { const zs = zLip + o.vh * Math.sqrt(2 * Math.max(H - Math.min(y, H), 0) / G), inside = 1 - sstep(W * 0.5 + 0.4, W * 0.5 + 3.0, ax); z = mix(z, Math.min(z, zs - 0.5), inside); }   // dinding tidak menembus tirai
      return z; };
  { const NX = 190, NY = 140, XM = W / 2 + 15, Y0 = -1.5, Y1 = H + 5, pos = new Float32Array((NX + 1) * (NY + 1) * 3), uv = new Float32Array((NX + 1) * (NY + 1) * 2), idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const x = mix(-XM, XM, i / NX), y = mix(Y0, Y1, j / NY), k = j * (NX + 1) + i; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = wallZ(x, y); uv[k * 2] = i / NX; uv[k * 2 + 1] = j / NY; }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const nrm = g.attributes.normal, col = new Float32Array(pos.length), wet = new Float32Array(pos.length / 3);
    for (let k = 0; k < wet.length; k++) { const x = pos[k * 3], y = pos[k * 3 + 1], ny = nrm.getY(k), nz = nrm.getZ(k);
      const near = 1 - sstep(W * 0.5 - 0.3, W * 0.5 + 2.8, Math.abs(x)), drip = sstep(0.62, 0.78, fbm(x * 2.4, y * 0.11, 31, o.seed, 3)), w = clamp(Math.max(1 - sstep(0, 1.6, y), near * 0.85 * sstep(-1, 3, y), drip * 0.7 * sstep(0, 4, y)) + (fbm(x * 0.5, y * 0.5, 7, o.seed, 2) - 0.5) * 0.3); wet[k] = y > H + 0.3 ? 0 : w;
      const strata = fbm(0.2, y * 0.35, 5, o.seed, 2), r0 = [0.60, 0.55, 0.58], r1 = [0.74, 0.64, 0.52], r2 = [0.52, 0.50, 0.60], t1 = sstep(0.4, 0.6, strata), c0 = r0.map((v, q) => mix(mix(v, r1[q], t1 * 0.7), r2[q], sstep(0.55, 0.8, fbm(x * 0.1, y * 0.1, 9, o.seed, 2)) * 0.6));
      const ao = 0.58 + 0.42 * sstep(-1.2, 0.9, relief(x, y)), top = Math.max(ny, 0), moss = clamp((0.15 + 1.2 * fbm(x * 0.4, y * 0.4, 11, o.seed, 4) + 1.1 * top - 0.6) * 1.9 + wet[k] * 0.25) * (y > H ? 0.6 : 1), mc = [0.50, 0.63, 0.31], mc2 = [0.38, 0.55, 0.28];
      const cr = crackAt(x, y), lich = sstep(0.7, 0.8, fbm(x * 3.1, y * 3.1, 33, o.seed, 2)) * (1 - moss) * 0.5;
      for (let q = 0; q < 3; q++) { let v = mix(c0[q], mix(mc[q], mc2[q], fbm(x * 1.3, y * 1.3, 35, o.seed, 2)), moss); v = mix(v, [0.8, 0.8, 0.66][q], lich); v *= ao * (0.92 + 0.16 * fbm(x * 2.2, y * 2.2, 13, o.seed, 2)) * (1 - cr * 0.38) * (1 - drip * 0.16); col[k * 3 + q] = v; } }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aWet', new THREE.BufferAttribute(wet, 1));
    const m = patchRock(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), U); const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = !!o.cliffCast; mesh.name = 'cliff'; group.add(mesh); parts.cliff = mesh; tris.cliff = count(g); }

  // ===== 2. bongkahan batu (kolam + dasar tebing): ikosahedron dipindah noise 3D, dilas, ber-lumut di sisi atas, basah dekat air =====
  { const list = [], N0 = Math.round(38 * o.quality + 6), NB = Math.round(30 * o.quality), N = N0 + NB;
    for (let n = 0; n < N; n++) { const wallB = n >= N0; let g = new THREE.IcosahedronGeometry(1, 6); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); const p = g.attributes.position, s = 1 + rn() * 1e3 | 0, sc = wallB ? 0.5 + rn() * 1.1 : 0.4 + Math.pow(rn(), 2.2) * 2.3, flat = wallB ? 0.55 + rn() * 0.3 : 0.55 + rn() * 0.35;
      const ang = rn() * Math.PI * 2, ring = n < N0 * 0.6, rr = ring ? R * (0.82 + rn() * 0.5) : 0; let bx = ring ? Math.cos(ang) * rr : (rn() - 0.5) * (W + 9), bz = ring ? Math.sin(ang) * rr * 0.9 + 1.5 : zLip - 0.2 + rn() * 2.6 - (rn() * 1.5), by = 0;
      if (wallB) { bx = (rn() - 0.5) * 2 * (W / 2 + 12.5); if (Math.abs(bx) < W / 2 + 1.4) bx += Math.sign(bx || 1) * (W / 2 + 2.4); by = 1.2 + rn() * (H - 1.5); bz = wallZ(bx, by) + 0.1; }
      const keep = free(bx, bz);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 1 + (fbm(x * 1.3 + s, y * 1.3, z * 1.3, s, 4) - 0.5) * 0.9; p.setXYZ(i, x * d * sc, y * d * sc * flat, z * d * sc); }
      g.computeVertexNormals(); g.translate(bx, by - 0.15 * sc * flat, bz); g.rotateY(0); const nrm = g.attributes.normal, col = new Float32Array(p.count * 3), wet = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i), ny = nrm.getY(i); wet[i] = wallB ? 0.1 : 1 - sstep(0.1, 0.9, y); const t = fbm(x * 0.8, y * 0.8, z * 0.8, s, 3), moss = clamp((Math.max(ny, 0) * 1.3 + t - 0.75) * 2.2) * (1 - wet[i] * 0.6);
        const b = [0.56 + t * 0.12, 0.52 + t * 0.1, 0.57 + t * 0.06], mc = [0.46, 0.60, 0.30]; for (let q = 0; q < 3; q++) col[i * 3 + q] = mix(b[q], mc[q], moss) * (0.8 + 0.25 * ny); }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aWet', new THREE.BufferAttribute(wet, 1)); if (keep) list.push(g); }
    const g = mergeGeometries(list), m = patchRock(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }), U); const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'boulders'; group.add(mesh); parts.boulders = mesh; tris.boulders = count(g); }

  // ===== 3. dasar kolam + lantai hutan (satu mesh besar: mangkuk di tengah, tepi landai, tanah berumput di luar; bedY() dipakai juga untuk menaruh tokoh) =====
  const bedY = (x, z) => { const r = Math.hypot(x, z) / R, far = sstep(1.4, 3.2, r); return -2.6 * (1 - sstep(0, 1.0, r)) + 0.4 * sstep(1.0, 1.15, r) - 0.05 + (fbm(x * 0.7, z * 0.7, 2, o.seed, 3) - 0.5) * 0.35 * (1 - far * 0.6) + far * (0.9 + 1.6 * fbm(x * 0.06, z * 0.06, 8, o.seed, 3)); };
  { const SZ = R * 9, SEG = Math.round(120 * Math.min(1, 0.6 + o.quality * 0.4)); const g = new THREE.PlaneGeometry(SZ, SZ, SEG, SEG); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), wet = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z) / R, y = bedY(x, z); p.setY(i, y); const t = fbm(x * 1.5, z * 1.5, 4, o.seed, 3), gr = fbm(x * 0.25, z * 0.25, 6, o.seed, 3);
      const sand = [0.72, 0.64, 0.50], grass = [0.32 + gr * 0.12, 0.50 + gr * 0.08, 0.25], earth = [0.55, 0.45, 0.38], land = sstep(1.0, 1.35, r), gm = sstep(0.22, 0.5, gr);
      for (let q = 0; q < 3; q++) col[i * 3 + q] = mix(sand[q], mix(earth[q], grass[q], gm), land) * (0.86 + t * 0.26); if (o.floorFn) o.floorFn(x, z, y, col, i * 3); wet[i] = 1 - land * 0.85 - 0.0 + (y < 0.05 ? 0 : 0); wet[i] = clamp(wet[i]) * (y < 0.25 ? 1 : 0.2); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aWet', new THREE.BufferAttribute(wet, 1)); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, patchRock(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), U)); mesh.receiveShadow = true; mesh.name = 'bed'; mesh.position.z = 0; group.add(mesh); parts.bed = mesh; tris.bed = count(g); }

  // ===== 4. tirai air: 3 lapis (parallax), alur dua-fasa tak perlu karena skrol seragam di ruang-g; lebar melebar ke bawah; 4 aliran di bibir =====
  { const NU = 40, NV = 90, sheetGeo = () => { const g = new THREE.BufferGeometry(), P = new Float32Array((NU + 1) * (NV + 1) * 3), UV = new Float32Array((NU + 1) * (NV + 1) * 2), S = new Float32Array((NU + 1) * (NV + 1)), idx = [];
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV, s = v * H, k = j * (NU + 1) + i, wd = W * (1 + 0.2 * Math.pow(v, 1.6)), z = zLip + o.vh * Math.sqrt(2 * s / G);
        P[k * 3] = (u - 0.5) * wd; P[k * 3 + 1] = H - s; P[k * 3 + 2] = z; UV[k * 2] = u; UV[k * 2 + 1] = v; S[k] = s; }
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); g.setAttribute('aS', new THREE.BufferAttribute(S, 1)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    const vs = `varying vec2 vUv; varying vec3 vW, vN; varying float vS; attribute float aS; uniform float uT, uLayer; ${FOG_V[0]}
      void main(){ vUv = uv; vS = aS; vec3 p = position; p.z += sin(p.x * 3.1 + aS * .55 - uT * 2.1 + uLayer * 6.) * (.045 + .05 * smoothstep(6., 16., aS)) * smoothstep(0., 4., aS) + (uLayer - 1.) * (.10 + .34 * smoothstep(5., 16., aS)) - .0; p.x *= 1. + (uLayer - 1.) * .02;
        vec4 wp = modelMatrix * vec4(p, 1.); vW = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition; ${FOG_V[1]} }`;
    const fs = `uniform sampler2D uTex; uniform float uT, uH, uWm, uOp, uSeed, uGlow; uniform vec3 uSunDir, uSunCol, uSkyCol, uRim, uDeep, uMid; varying vec2 vUv; varying vec3 vW, vN; varying float vS; ${FOG_F[0]}
      void main(){ float v = vUv.y, xm = (vUv.x - .5) * uWm, g = .2 * pow(max(vS, .01), .8);       // g(s): kecepatan jatuh naik ke bawah, tanpa distorsi menumpuk
        // alur memanjang (x rapat, y renggang) -> garis-garis air vertikal yang tegas; tiga skala bergerak beda kecepatan
        float a = texture(uTex, vec2(xm * .62 + uSeed, g * .20 - uT * .30)).r, b = texture(uTex, vec2(xm * 1.5 + uSeed * 2., g * .30 - uT * .46)).g, c = texture(uTex, vec2(xm * 3.6 - uSeed, g * .48 - uT * .80)).b;
        float body = a * .46 + b * .34 + c * .20, pul = smoothstep(.55, .82, texture(uTex, vec2(xm * .35 + uSeed * 3., g * .25 - uT * .5)).a);
        float u2 = abs(vUv.x * 2. - 1.), lat = 1. - pow(u2, 4.), chan = .5 + .5 * cos(vUv.x * 18.85 + (a - .5) * 2.5), cm = mix(chan * .85 + .15, 1., smoothstep(.0, .14, v));
        float th = lat * cm * (.62 + .8 * body), lace = texture(uTex, vec2(xm * 2.2 - uSeed, g * .8 - uT * .9)).b;
        float al = smoothstep(.2, .42, th - (1. - lat) * lace * .45 - smoothstep(.45, 1., v) * lace * .26) * smoothstep(0., .01, v) * (1. - smoothstep(.9 + lace * .06, 1., v));
        float pat = texture(uTex, vec2(xm * .30 + uSeed * 5., g * .06 - uT * .10)).g, thin = smoothstep(.50, .80, pat), clump = smoothstep(.62, .86, texture(uTex, vec2(xm * 1.1 - uSeed, g * .18 - uT * .55)).a);
        al *= 1. - .55 * thin * (1. - smoothstep(.85, 1., v));                                                        // bagian tipis: batu di belakang terlihat
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; N = normalize(N + vec3((a - .5) * .45 + (c - .5) * .2, (b - .5) * .12, 0.)); vec3 V = normalize(cameraPosition - vW); float nv = clamp(dot(N, V), 0., 1.);
        // gaya GajeLu: pita putih krem tegas (tepi lembut) di atas badan toska, bayangan biru-lavender, tanpa putih mentok
        float streak = smoothstep(.64, .76, body + pul * .08 + smoothstep(.6, 1., v) * .10), foamTop = smoothstep(.0, .2, 1. - v) * (1. - smoothstep(.0, .06, v)) * .0;
        float depthTint = clamp(th * .85 - streak * .5 + (1. - v) * .1, 0., 1.);
        vec3 body3 = mix(uMid, uDeep, depthTint * .6); body3 = mix(body3, vec3(.84, .93, .92), .10 + .30 * (1. - smoothstep(0., .5, v)));      // kurangi toska: atas hampir bening-krem                                                                   // toska muda -> toska dalam
        float ndl = clamp(dot(N, uSunDir) * .5 + .5, 0., 1.);
        vec3 lit = mix(vec3(.62, .66, .95), vec3(1., .96, .90), ndl);                                                    // bayangan biru-lavender -> key krem
        vec3 col = mix(body3 * lit * 1.05, vec3(.84, .90, .90) * lit, streak * .8);
        col = mix(col, uDeep * lit * .75, smoothstep(.50, .18, c) * (1. - streak) * .40 * (1. - smoothstep(.7, 1., v)));  // alur dalam lebih gelap: tekstur vertikal
        col = mix(col, vec3(1., .98, .95), clamp(pul * .25 + clump * .30 * smoothstep(.15, .6, v) + smoothstep(.88, 1., v) * lace * 1.1, 0., 1.) * .85);                          // busa di kaki air terjun
        col += uSunCol * pow(clamp(dot(-V, uSunDir), 0., 1.), 3.) * (.12 + th * .3) * (1. - streak * .5);               // tembus cahaya bila matahari di belakang tirai
        col += uSunCol * uGlow * (.10 + th * .22 + thin * .22) * (.5 + .5 * (1. - v)) * (1. - streak * .35);                          // tirai menyala hangat (cahaya sore menembus)
        col += uRim * pow(1. - nv, 2.4) * .32 + uSkyCol * pow(1. - nv, 3.) * .12;                                        // rim lavender
        col += uSunCol * pow(clamp(dot(reflect(-uSunDir, N), V), 0., 1.), 40.) * (.35 + body * .5);                       // kilau matahari
        col = mix(col, uSkyCol * 1.05, smoothstep(.9, 1., v) * .12);
        gl_FragColor = vec4(col, clamp(uOp * al * (.72 + .5 * th + streak * .3), 0., .96)); ${FOG_F[1]} \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }`;
    const geo = sheetGeo(); parts.sheets = []; tris.sheets = 0;
    for (let L = 0; L < 3; L++) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, vertexShader: vs, fragmentShader: fs,
        uniforms: { ...THREE.UniformsLib.fog, uTex: U.uTex, uT: U.uT, uH: { value: H }, uWm: { value: W }, uGlow: U.uGlow, uOp: { value: [1.0, 0.8, 0.6][L] }, uSeed: { value: 0.31 * L + 0.17 }, uLayer: { value: L }, uDeep: { value: C('#2f9fb6') }, uMid: { value: C('#7fdccf') }, ...SH } });   // sebar (bukan merge): merge menggandakan nilai sehingga uT tidak lagi dipakai bersama
      const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 2 + L * 0.1; mesh.frustumCulled = false; mesh.name = 'sheet' + L; group.add(mesh); parts.sheets.push(mesh); tris.sheets += count(geo); } }

  // ===== 4b. sungai di atas bibir: pita air mengalir di lereng sampai ke bibir (air tidak keluar dari dinding mati), melebar ke atas, buih memanjang =====
  { const NU = 22, NV = 36, P = [], UVs = [], I = [], y0 = H - 0.3, y1 = H + 5.4;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV, y = mix(y0, y1, v), hw = (W * 0.5 - 0.15) * (1 + 0.2 * v) * (1 + (fbm(y * 0.4, 3, 2, o.seed, 2) - 0.5) * 0.35), x = (u - 0.5) * 2 * hw;
      P.push(x, y, Math.max(wallZ(x, y) + 0.3 + 0.2 * v, zLip - 0.25 - Math.max(y - H, 0) * 1.1)); UVs.push(u, v); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; I.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UVs, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { ...THREE.UniformsLib.fog, uTex: U.uTex, uT: U.uT, uGlow: U.uGlow, uSunCol: SH.uSunCol, uSkyCol: SH.uSkyCol },
      vertexShader: `varying vec2 vUv; varying vec3 vW; ${FOG_V[0]}\nvoid main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition; ${FOG_V[1]} }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uT, uGlow; uniform vec3 uSunCol, uSkyCol; varying vec2 vUv; varying vec3 vW; ${FOG_F[0]}
        void main(){ float u2 = abs(vUv.x * 2. - 1.), f = texture(uTex, vec2(vUv.x * 2.4, vUv.y * .35 + uT * .16)).g, f2 = texture(uTex, vec2(vUv.x * 6. + .3, vUv.y * .9 + uT * .34)).b, f3 = texture(uTex, vec2(vUv.x * 1.3, vUv.y * .2 + uT * .08)).a;
          float edge = 1. - smoothstep(.62 + (f - .5) * .3, 1., u2), al = edge * smoothstep(0., .07, vUv.y) * (1. - smoothstep(.8, 1., vUv.y)) * (.7 + .3 * f3);
          float foam = smoothstep(.56, .8, f * .55 + f2 * .45 + (1. - edge) * .25 + smoothstep(.0, .25, 1. - vUv.y) * .1);
          vec3 water = mix(vec3(.30, .62, .66), vec3(.52, .84, .80), f3), col = mix(water, vec3(.95, .96, .94), foam * .85); col *= mix(vec3(.66, .70, .96), vec3(1., .96, .90), .55);
          col += uSunCol * uGlow * (.12 + foam * .2); col = mix(col, uSkyCol, smoothstep(.75, 1., vUv.y) * .3);
          gl_FragColor = vec4(col, al * .8); ${FOG_F[1]} \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 1.9; mesh.name = 'river'; group.add(mesh); parts.river = mesh; tris.river = count(g); }

  // ===== 5. permukaan kolam: Reflector (refleksi planar, tanpa MSAA) + shader air =====
  { const size = S2(R), vs = `uniform mat4 textureMatrix; varying vec4 vProj; varying vec3 vW; varying vec2 vP; ${FOG_V[0]}
      void main(){ vProj = textureMatrix * vec4(position, 1.); vP = vec2(position.x, -position.y); vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition; ${FOG_V[1]} }`;
    const fs = `uniform sampler2D tDiffuse, uTex, uNrm, uDepth; uniform vec3 color, uSunDir, uSunCol, uSkyCol, uShallow, uMid, uDeep; uniform float uT, uSize, uRefl, uGlint; uniform mat3 uRotG; varying vec4 vProj; varying vec3 vW; varying vec2 vP; ${FOG_F[0]}\n${GLSL_CAUSTIC}
      void main(){ vec2 p = vP; float d = length(p); vec3 V = normalize(cameraPosition - vW); vec2 duv = p / uSize + .5; vec4 dm = texture(uDepth, duv); float dep = dm.r, shore = dm.g;
        vec2 n1 = texture(uNrm, p * .11 + vec2(uT * .020, uT * .013)).rg * 2. - 1., n2 = texture(uNrm, p * .27 + vec2(-uT * .031, uT * .022)).rg * 2. - 1., n3 = texture(uNrm, p * .65 + vec2(uT * .05, -uT * .04)).rg * 2. - 1.;
        float turb = 1. - smoothstep(0., 4.5, d); vec2 dir = d > .001 ? p / d : vec2(0.); float ring = cos(d * 4.2 - uT * 3.2) * exp(-d * .22) * smoothstep(.6, 1.8, d);
        vec2 g = n1 * .35 + n2 * .28 + n3 * (.15 + turb * .9) + dir * ring * .35; vec3 N = normalize(uRotG * normalize(vec3(-g.x, 1.6, -g.y)));
        vec3 body = mix(uShallow, uMid, smoothstep(.05, .45, dep)); body = mix(body, uDeep, smoothstep(.45, 1., dep));
        float cs = caustic(p + g * .6, uT * .6); body += uSunCol * cs * (1. - smoothstep(.05, .7, dep)) * .5 + uSunCol * cs * .05;
        vec3 refl = texture(tDiffuse, vProj.xy / vProj.w + g * .035).rgb; float fr = clamp((.03 + .97 * pow(1. - clamp(dot(N, V), 0., 1.), 5.)) * 1.15 + .06, 0., .85) * uRefl;
        vec3 col = mix(body, refl, fr); col += uSunCol * pow(clamp(dot(reflect(-uSunDir, N), V), 0., 1.), 150.) * 2.2;
        float ph = fract(uT / 2.4), wA = 1. - abs(2. * ph - 1.), phB = fract(ph + .5);          // busa mengalir keluar: dua fasa agar tidak melar
        float cA = texture(uTex, p * .22 - dir * ph * 2.6 * .22 + vec2(0., uT * .01)).a, cB = texture(uTex, p * .22 - dir * phB * 2.6 * .22 + .37).a, cell = mix(cB, cA, wA);
        float fi = 1. - smoothstep(.6, 3.4, d + (cell - .5) * 2.0), foam = smoothstep(.42, .72, fi * .9 + cell * .5 - .3) * (turb * .8 + .2), sf = smoothstep(.45, .95, shore * (.55 + cell * .8));
        float bA = texture(uTex, p * .075 - dir * ph * 2.6 * .075 + vec2(.13)).a, bB = texture(uTex, p * .075 - dir * phB * 2.6 * .075 + vec2(.51)).a, big = mix(bB, bA, wA);
        float raft = smoothstep(.30, .60, big + (cell - .5) * .35) * (1. - smoothstep(1.2, 7.0, d + (big - .5) * 3.)), lacef = smoothstep(.70, .9, cell) * (1. - smoothstep(2., 8., d)) * .6;      // rakit busa besar + renda halus (bukan titik)
        foam = clamp(max(max(foam, raft * .92 * ${o.foam.toFixed(2)}), max(sf * .9, lacef * ${o.foam.toFixed(2)})), 0., 1.); col = mix(col, mix(vec3(.80, .84, .97), vec3(1., .97, .93), .35 + .65 * big), foam * .88);
        col += uSunCol * pow(clamp(dot(reflect(-uSunDir, normalize(N + vec3(g.x, 0., g.y) * 1.5)), V), 0., 1.), 500.) * 7. * uGlint;
        float alpha = max(mix(.45, .97, smoothstep(.1, .6, dep)) * smoothstep(0., .1, dep), foam * .95);
        gl_FragColor = vec4(col, alpha); ${FOG_F[1]} \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }`;
    const shader = { name: 'GJPool', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTex: U.uTex, uNrm: { value: nrmTex }, uDepth: { value: depthTex }, uT: U.uT, uSize: { value: size }, uRefl: { value: 1 }, uGlint: U.uGlint, uRotG: { value: new THREE.Matrix3() },
        uSunDir: SH.uSunDir, uSunCol: U.uSunCol, uSkyCol: SH.uSkyCol, uShallow: { value: C('#7bdcc9') }, uMid: { value: C('#2c9fb0') }, uDeep: { value: C('#15607a') }, ...THREE.UniformsLib.fog }, vertexShader: vs, fragmentShader: fs };
    const pool = new Reflector(new THREE.PlaneGeometry(size, size), { textureWidth: o.reflectRes, textureHeight: o.reflectRes, multisample: 0, clipBias: 0.003, shader });
    { const u = pool.material.uniforms; u.uTex.value = U.uTex; u.uNrm.value = nrmTex; u.uDepth.value = depthTex; u.uSunCol = U.uSunCol; u.uSkyCol = SH.uSkyCol; u.uSunDir = SH.uSunDir; u.uGlint = U.uGlint; }   // Reflector meng-klon uniform: pulihkan yang harus dibagi
    pool.rotation.x = -Math.PI / 2; pool.material.transparent = true; pool.material.depthWrite = false; pool.material.fog = true; pool.renderOrder = 1; pool.name = 'pool'; if (!o.reflect) pool.onBeforeRender = () => {}; pool.material.uniforms.uRefl.value = o.reflect ? 1 : 0; group.add(pool); parts.pool = pool; tris.pool = 2; }

  // ===== 6. tanaman tropis (digabung, sway di shader): pakis (paku) dan daun keladi di tepi kolam / dasar tebing =====
  { const list = [], fronds = Math.round(o.ferns * o.quality), leaves = Math.round(o.leaves * o.quality), tmp = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const place = (g, x, y, z, yaw, sc) => { e.set(0, yaw, 0); q.setFromEuler(e); tmp.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sc, sc, sc)); g.applyMatrix4(tmp); return g; };
    const shoreXZ = (spread) => { const a = rn() * Math.PI * 2, r = R * (0.9 + rn() * spread); return [Math.cos(a) * r, Math.sin(a) * r * 0.9 + 1.5]; };
    const frond = () => { const N = 14, P = [], C3 = [], A = [], L = 1.0 + rn() * 0.5, pitch = 0.45 + rn() * 0.7, hue = rn(); const at = (s) => [0, Math.sin(pitch * s * 2.0) * L * s * 0.0 + (s * L) * Math.sin(1.0 - pitch * 0.4) - s * s * L * 0.55 * pitch, s * L * Math.cos(1.0 - pitch * 0.4)];
      const push = (p, s, sh) => { P.push(...p); const d = mix(0.55, 1, s); C3.push(mix(0.30, 0.52, hue) * d, mix(0.55, 0.72, hue) * d, mix(0.20, 0.30, hue) * d); A.push(sh); };
      for (let k = 0; k < N; k++) for (const side of [-1, 1]) { const s = (k + 0.5) / N, s2 = s + 0.5 / N, a = at(s), b = at(Math.min(s2, 1)), ll = L * 0.3 * Math.sin(Math.PI * (0.12 + 0.88 * (1 - s))) + 0.04;
        push(a, s, s); push(b, s2, s2); push([a[0] + side * ll, a[1] - ll * 0.35, a[2] + ll * 0.18], s, s); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C3, 3)); g.setAttribute('aSway', new THREE.Float32BufferAttribute(A, 1)); return g; };
    const leaf = () => { const NA = 14, NR = 4, P = [], C3 = [], A = [], idx = [], len = 0.5 + rn() * 0.4, wid = len * 0.78, up = 0.7 + rn() * 0.9, hue = rn();
      P.push(0, 0, 0); for (let r = 1; r <= NR; r++) for (let a = 0; a < NA; a++) { const th = a / NA * Math.PI * 2, rho = r / NR, rad = 1 - 0.28 * Math.exp(-Math.pow((th - Math.PI * 1.5) / 0.55, 2)); P.push(Math.cos(th) * wid * rho * rad, -0.28 * rho * rho * len, Math.sin(th) * len * rho * rad + len * 0.55); }
      const n = P.length / 3; for (let i = 0; i < n; i++) { const k = i === 0 ? 0 : 1 + Math.floor((i - 1) / NA); C3.push(mix(0.22, 0.42, hue) * (0.75 + 0.25 * k / NR), mix(0.50, 0.68, hue) * (0.75 + 0.25 * k / NR), mix(0.18, 0.28, hue)); A.push(k / NR); }
      for (let a = 0; a < NA; a++) idx.push(0, 1 + a, 1 + (a + 1) % NA); for (let r = 1; r < NR; r++) for (let a = 0; a < NA; a++) { const i0 = 1 + (r - 1) * NA + a, i1 = 1 + (r - 1) * NA + (a + 1) % NA, j0 = i0 + NA, j1 = i1 + NA; idx.push(i0, j0, i1, i1, j0, j1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C3, 3)); g.setAttribute('aSway', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(idx);
      g.rotateX(-0.5 + rn() * 0.2); g.translate(0, up, 0); const st = new THREE.CylinderGeometry(0.012, 0.02, up, 5, 1, true); st.translate(0, up / 2, 0); const sp = st.attributes.position.count; st.setAttribute('color', new THREE.Float32BufferAttribute(new Array(sp * 3).fill(0).map((_, i) => [0.3, 0.45, 0.2][i % 3]), 3)); st.setAttribute('aSway', new THREE.Float32BufferAttribute(new Array(sp).fill(0.1), 1));
      const gi = g.toNonIndexed(), si = st.toNonIndexed(); gi.deleteAttribute('normal'); gi.deleteAttribute('uv'); si.deleteAttribute('normal'); si.deleteAttribute('uv'); return mergeGeometries([gi, si]); };
    for (let i = 0; i < fronds; i++) { const [x, z] = i % 3 ? shoreXZ(0.5) : [(rn() - 0.5) * (W + 12), zLip + rn() * 3]; if (!free(x, z)) continue; list.push(place(frond(), x, rn() * (i % 3 ? 0.4 : H * 0.12), z, rn() * Math.PI * 2, 0.7 + rn() * 0.9)); }
    for (let i = 0; i < leaves; i++) { const [x, z] = shoreXZ(0.6); if (!free(x, z)) continue; list.push(place(leaf(), x, 0.1, z, rn() * Math.PI * 2, 0.9 + rn() * 0.8)); }
    if (list.length) {
    const g = mergeGeometries(list.map((l) => { if (l.index) l = l.toNonIndexed(); l.deleteAttribute('normal'); l.deleteAttribute('uv'); return l; })); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => { sh.uniforms.uT = U.uT; sh.vertexShader = 'attribute float aSway; uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float wv = sin(uT * 1.3 + position.x * 1.7 + position.z * 1.1) * .06 + sin(uT * 2.3 + position.z * 2.9) * .025; transformed.x += wv * aSway * aSway; transformed.z += wv * .6 * aSway * aSway; transformed.y -= abs(wv) * .3 * aSway; }`); };
    m.customProgramCacheKey = () => 'gj-wf-plant'; const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'plants'; group.add(mesh); parts.plants = mesh; tris.plants = count(g); } }

  // ===== 7. spray + kabut (sprite ber-instance, posisi dihitung di shader dari waktu: tanpa state) =====
  const sprite = (n, cfg) => { const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv); g.instanceCount = n;
    const a = new Float32Array(n * 4), r = rng(cfg.seed); for (let i = 0; i < a.length; i++) a[i] = r(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: cfg.additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uT: U.uT, uTex: U.uTex, uLife: { value: new THREE.Vector2(...cfg.life) }, uOut: { value: new THREE.Vector2(...cfg.out) }, uUp: { value: new THREE.Vector2(...cfg.up) }, uGrav: { value: cfg.grav }, uSize: { value: new THREE.Vector2(...cfg.size) },
        uR0: { value: cfg.r0 }, uC: { value: new THREE.Vector3(0, cfg.y0, 0) }, uWind: { value: new THREE.Vector3(...cfg.wind) }, uAlpha: { value: cfg.alpha }, uFade: { value: cfg.fade || 9 }, uCol: { value: C(cfg.col) }, uSunCol: U.uSunCol, uRim: SH.uRim, uBack: { value: 0 } },
      vertexShader: `uniform float uT, uGrav, uR0, uFade; uniform vec2 uLife, uOut, uUp, uSize; uniform vec3 uC, uWind; attribute vec4 aS; varying vec2 vUv; varying float vA, vSeed, vD;
        void main(){ float life = mix(uLife.x, uLife.y, aS.y), ph = fract(aS.x + uT / life), age = ph * life, ang = aS.z * 6.2832, r0 = .4 + aS.w * uR0;
          vec3 dir = vec3(cos(ang), 0., sin(ang)); vec3 c = uC + dir * r0 + dir * mix(uOut.x, uOut.y, aS.y) * age + vec3(0., mix(uUp.x, uUp.y, aS.w) * age - .5 * uGrav * age * age, 0.) + uWind * age;
          c.y = max(c.y, .02); float sz = mix(uSize.x, uSize.y, ph) * (.6 + .8 * aS.y); vA = smoothstep(0., .12, ph) * (1. - smoothstep(.55, 1., ph)) * (1. - smoothstep(uFade * .55, uFade, length(c.xz - uC.xz))); vUv = uv; vSeed = aS.x;
          vec4 mv = modelViewMatrix * vec4(c, 1.); vD = -mv.z; mv.xy += position.xy * sz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uAlpha, uBack; uniform vec3 uCol, uSunCol, uRim; varying vec2 vUv; varying float vA, vSeed, vD;
        void main(){ vec2 q = vUv * 2. - 1.; float r = length(q), n = texture(uTex, vUv * .6 + vSeed * 7.).r; float a = exp(-r * r * (2.6 + n * 1.2)) * smoothstep(1., .85, r) * vA * uAlpha * smoothstep(.5, 2.5, vD);
          gl_FragColor = vec4(uCol + uSunCol * uBack * .5 + uRim * .05, a); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = cfg.order; mesh.name = cfg.name; group.add(mesh); parts[cfg.name] = mesh; tris[cfg.name] = 2 * n; return mesh; };
  sprite(Math.round(1400 * o.quality), { name: 'spray', fade: 8, seed: o.seed + 100, life: [1.2, 2.6], out: [0.4, 2.6], up: [1.2, 5.0], grav: 7.0, size: [0.1, 0.42], r0: 2.4, y0: 0.1, wind: [0, 0, 0.15], alpha: 0.5, col: '#f2f6ff', order: 3 });
  sprite(Math.round(36 * o.quality), { name: 'mistLow', fade: 11, seed: o.seed + 210, life: [10, 16], out: [0.1, 0.5], up: [0.02, 0.12], grav: 0, size: [4, 8], r0: R * 0.95, y0: 0.35, wind: [0.15, 0, 0.3], alpha: 0.10, col: '#eaeaf6', order: 4 });         // kabut rendah di atas kolam
  sprite(Math.round(18 * o.quality), { name: 'mistHigh', fade: 12, seed: o.seed + 220, life: [10, 16], out: [0.1, 0.4], up: [0.05, 0.2], grav: 0, size: [8, 14], r0: R * 0.8, y0: 5.0, wind: [0.1, 0, 0.3], alpha: 0.055, col: '#f0eaf4', order: 4 });          // kabut tinggi di kaki tebing
  sprite(Math.round(o.glint * o.quality), { name: 'glint', fade: 7, seed: o.seed + 230, life: [0.8, 1.8], out: [0.2, 1.6], up: [0.4, 2.6], grav: 4.0, size: [0.05, 0.13], r0: R * 0.55, y0: 0.3, wind: [0, 0, 0.1], alpha: 0.0, col: '#fff1da', order: 7, additive: true });                // percikan berkilau (alpha diatur oleh jam)
  sprite(Math.round(28 * o.quality), { name: 'mist', fade: 9, seed: o.seed + 200, life: [8, 14], out: [0.2, 0.7], up: [0.25, 0.65], grav: 0, size: [3, 7], r0: R * 0.45, y0: 0.6, wind: [0.1, 0, 0.35], alpha: 0.07, col: '#e9eef8', order: 4 });

  // ===== 7b. busa kaki tirai: gundukan busa berlapis (ikosahedron berubah bentuk), bergoyang pelan, menutup tepi bawah tirai =====
  { const list = [], r = rng(o.seed + 400), NF = 20;
    for (let n = 0; n < NF; n++) { let g = new THREE.IcosahedronGeometry(1, 4); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); const p = g.attributes.position, sd = 1 + r() * 900 | 0, sx = 0.6 + r() * 0.9, sy = 0.28 + r() * 0.45, sz = 0.6 + r() * 0.8, ph = new Float32Array(p.count).fill(r() * 6.28);
      const bx = (r() - 0.5) * W * 1.25, bz = -0.1 + r() * 1.9, by = -0.12 + r() * 0.35;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 1 + (fbm(x * 1.6 + sd, y * 1.6, z * 1.6, sd, 3) - 0.5) * 0.7; p.setXYZ(i, bx + x * d * sx, Math.max(by + y * d * sy, -0.2), bz + z * d * sz); }
      g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1)); list.push(g); }
    const g = mergeGeometries(list); g.computeVertexNormals();
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...THREE.UniformsLib.fog, uT: U.uT, uTex: U.uTex, ...SH },
      vertexShader: `attribute float aPh; uniform float uT; varying vec3 vW, vN; varying float vPh; ${FOG_V[0]}
        void main(){ vec3 p = position; p.y += sin(uT * 1.3 + aPh) * .05 * smoothstep(0., .6, p.y); p.x += sin(uT * .9 + aPh * 2.) * .03; vec4 wp = modelMatrix * vec4(p, 1.); vW = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vPh = aPh; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition; ${FOG_V[1]} }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uT; uniform vec3 uSunDir, uSunCol, uSkyCol, uRim; varying vec3 vW, vN; varying float vPh; ${FOG_F[0]}
        void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float nv = clamp(dot(N, V), 0., 1.);
          float c1 = texture(uTex, vW.xz * .7 + vW.y * .45 + vec2(uT * .02, -uT * .05)).a, c2 = texture(uTex, vW.xz * 1.9 - vW.y * .6 + vec2(vPh)).a;
          float ndl = clamp(dot(N, uSunDir) * .5 + .5, 0., 1.); vec3 lit = mix(vec3(.66, .72, .98), vec3(1., .96, .90), ndl);
          vec3 col = lit * (.84 + .16 * c1); col = mix(col, vec3(.76, .82, .98) * lit, (1. - c2) * .28);
          col += uSunCol * pow(clamp(dot(-V, uSunDir), 0., 1.), 3.) * .30 + uRim * pow(1. - nv, 2.5) * .22;
          float a = (.50 + .42 * pow(nv, .6)) * smoothstep(.10, .42, c1 * .6 + c2 * .5 + .14);
          gl_FragColor = vec4(col, clamp(a, 0., .93)); ${FOG_F[1]} \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 2.6; mesh.frustumCulled = false; mesh.name = 'footfoam'; group.add(mesh); parts.footfoam = mesh; tris.footfoam = count(g); }

  // ===== 8. berkas cahaya (god rays palsu): bidang silang aditif, noise bayangan daun yang bergerak pelan =====
  { const n = Math.round(o.shafts * o.quality), r = rng(o.seed + 300), dirDown = sunDir.clone().negate(), qd = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirDown), len = H * 1.2;
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: U.uT, uTex: U.uTex, uInt: { value: 0.09 }, uCol: { value: C('#ffdcaa') } },
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: `uniform sampler2D uTex; uniform float uT, uInt; uniform vec3 uCol; varying vec2 vUv; varying vec3 vW;
        void main(){ float ac = abs(vUv.x - .5) * 2., b = exp(-ac * ac * 3.) * smoothstep(0., .15, vUv.y) * smoothstep(1., .55, vUv.y); float lf = .5 + .5 * texture(uTex, vec2(vUv.x * 2. + vW.x * .05, vUv.y * 1.5 - uT * .03)).r;
          float nd = smoothstep(1., 4., length(cameraPosition - vW)); gl_FragColor = vec4(uCol * b * lf * uInt * nd, 1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
    const sg = new THREE.Group(); sg.name = 'shafts'; tris.shafts = 0;
    for (let i = 0; i < n; i++) { const w = 0.8 + r() * 1.8, g = new THREE.PlaneGeometry(w, len), top = new THREE.Vector3((r() - 0.5) * (W + 10), H * 0.75 + r() * 4, zLip + r() * 5 - 1); const holder = new THREE.Group(); holder.position.copy(top).addScaledVector(dirDown, len / 2); holder.quaternion.copy(qd);
      for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(g, mat); m.rotation.y = k * Math.PI / 2; m.frustumCulled = false; m.renderOrder = 5; holder.add(m); tris.shafts += 2; } sg.add(holder); }
    group.add(sg); parts.shafts = sg; }

  // ===== 9. pelangi tipis (opsional, dibuat artistik: busur menghadap kamera di dalam kabut, pastel, opasitas rendah) =====
  { const Rr = H * 0.5, g = new THREE.RingGeometry(Rr, Rr + 0.9, 96, 1, Math.PI * 0.18, Math.PI * 0.64);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uI: { value: o.rainbow }, uR: { value: Rr } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float uI, uR; varying vec3 vP; void main(){ float r = (length(vP.xy) - uR) / .9, th = atan(vP.y, vP.x); float band = smoothstep(0., .25, r) * smoothstep(1., .75, r), ends = smoothstep(.55, 1.0, sin((th - .565) / 2.01 * 3.1416));
          vec3 c = .5 + .5 * cos(6.2832 * (clamp(1. - r, 0., 1.) * .8 + vec3(0., .33, .67))); c = mix(vec3(1.), c, .55); gl_FragColor = vec4(c * band * ends * uI, 1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
    const rb = new THREE.Mesh(g, m); rb.position.set(0, H * 0.18, zLip + 1.3); rb.renderOrder = 6; rb.frustumCulled = false; rb.visible = o.rainbow > 0; rb.name = 'rainbow'; group.add(rb); parts.rainbow = rb; tris.rainbow = count(g); }

  // ---------- kendali ----------
  const _w = new THREE.Vector3(), _c = new THREE.Vector3();
  const total = () => Object.values(tris).reduce((a, b) => a + b, 0);
  function update(t, camera) {
    U.uT.value = t;                                                                  // satu-satunya sumber waktu: argumen t dari frame(t)
    group.updateWorldMatrix(true, false); const pu = parts.pool.material.uniforms; pu.uT.value = t; pu.uRotG.value.setFromMatrix4(group.matrixWorld);   // Reflector menggandakan uniform: waktu kolam disetel terpisah
    if (camera) { camera.getWorldPosition(_c); _w.set(0, H * 0.3, zLip + 1.5).applyMatrix4(group.matrixWorld); const dir = _w.sub(_c).normalize();
      const back = Math.pow(Math.max(dir.dot(sunDir), 0), 3); for (const k of ['spray', 'mist', 'mistLow', 'mistHigh', 'glint']) parts[k].material.uniforms.uBack.value = back;     // kabut lebih bercahaya bila menghadap matahari
      if (parts.rainbow.visible) parts.rainbow.lookAt(_c); }
  }
  // GTAOPass dan BokehPass menggambar ulang scene dengan material depth/normal: tirai, spray, kabut, berkas, pelangi akan terbaca sebagai dinding padat (halo AO, DOF salah).
  // Bungkus keduanya:  const wrap = (p) => { const r = p.render.bind(p); p.render = (...a) => { WF.setTransparentVisible(false); r(...a); WF.setTransparentVisible(true); }; }; wrap(ao); wrap(dof);
  const transp = [...parts.sheets, parts.river, parts.spray, parts.mist, parts.mistLow, parts.mistHigh, parts.glint, parts.footfoam, parts.shafts, parts.rainbow, parts.pool], vis0 = new Map();
  const setTransparentVisible = (v) => { for (const m of transp) { if (!v) { vis0.set(m, m.visible); m.visible = false; } else m.visible = vis0.has(m) ? vis0.get(m) : true; } };
  return { group, update, parts, setTransparentVisible, stats: () => ({ tris, total: total() }), U, SH, wallZ, impact: new THREE.Vector3(0, 0, 0), lip: new THREE.Vector3(0, H, zLip), height: H, poolRadius: R, heightAt: bedY, setSun(dir) { sunDir.copy(dir).normalize(); parts.pool.material.uniforms.uSunDir.value.copy(sunDir); } };
}
