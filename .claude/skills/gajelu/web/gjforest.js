// Hutan + Air Terjun Gujale (ep4 "Berburu Harta Karun", Part 3 klimaks). Dibuat sinematografer 2 Des 2026.
//   import { buildForest, timeOfDay } from './gjforest.js';
//   const F = await buildForest({ scene, renderer });  scene.add(F.group);
//   tiap frame:  const T = F.update(t, camera);  renderer.toneMappingExposure = T.exp;   // T = keadaan jam pada t (juga untuk grade)
// Semua gerak/cahaya = fungsi murni t (RNG ber-seed, tanpa Math.random/Date/clock): aman untuk render paralel dan md5 sama.
// Bingkai lokal = bingkai air terjun (gjwaterfall.js): titik jatuh di (0,0,0), tirai menghadap +z, tebing di -z, jalur setapak datang dari +z.
//
// timeOfDay(t): siklus PAGI -> SIANG -> SORE awal -> SORE PEAK (golden hour) -> senja. t = detik VO Part 3 (titik kunci di TOD_KEYS):
//   42.64 mulai susur hutan (pagi) | 47.5 siang | 51.5 sore awal | 54.86 reveal air terjun = PEAK | 90 peak lanjut | 124.34 senja hangat.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildWaterfall, rng, patchRock, fbm } from './gjwaterfall.js';
import { buildBeringin } from './gjberingin.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const Col = (h) => new THREE.Color(h), DEG = Math.PI / 180;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// =====================================================================================================================================
//  timeOfDay(t): satu-satunya sumber jam. Mengatur arah/warna/intensitas matahari, hemisphere, kabut, rim, exposure, bayangan biru, grade.
//  az: 0 = matahari di arah +z (belakang kamera yang menghadap air terjun), +90 = kanan (+x), 180 = di belakang tebing (-z), -90 = kiri (-x).
// =====================================================================================================================================
const KEY = (o) => { const r = { ...o }; for (const k of ['sunCol', 'hemiSky', 'hemiGnd', 'fogCol', 'rim', 'skyTop', 'skyMid', 'skyLow', 'shLift', 'warm']) r[k] = Col(o[k]); return r; };
export const TOD_KEYS = [
  // pagi: matahari rendah dari timur-depan, dingin-lembut, kabut pagi tebal, bayangan panjang biru-lavender
  KEY({ t: 0, name: 'pagi', el: 13, az: 62, sunCol: '#ffe6cf', sunI: 2.5, hemiSky: '#b4c6ff', hemiGnd: '#8c92b8', hemiI: 0.95, fogCol: '#cdd3ee', fogNear: 3, fogFar: 56, rim: '#a9b4ff', rimI: 0.75, exp: 0.66, env: 0.30,
    skyTop: '#7f9ae0', skyMid: '#c2cbe8', skyLow: '#eee4e2', mist: 0.95, shafts: 0.55, glow: 0.0, motes: 0.7, sat: 0.95, shLift: '#050a22', warm: '#f4f6ff', hk: 0.5 }),
  KEY({ t: 42.64, name: 'pagi', el: 13, az: 62, sunCol: '#ffe6cf', sunI: 2.5, hemiSky: '#b4c6ff', hemiGnd: '#8c92b8', hemiI: 0.95, fogCol: '#cdd3ee', fogNear: 3, fogFar: 56, rim: '#a9b4ff', rimI: 0.75, exp: 0.66, env: 0.30,
    skyTop: '#7f9ae0', skyMid: '#c2cbe8', skyLow: '#eee4e2', mist: 0.95, shafts: 0.55, glow: 0.0, motes: 0.7, sat: 0.95, shLift: '#050a22', warm: '#f4f6ff', hk: 0.5 }),
  // siang: matahari tinggi, krem-putih lembut, kabut menipis, bayangan pendek biru
  KEY({ t: 47.5, name: 'siang', el: 58, az: 8, sunCol: '#fff0dc', sunI: 3.0, hemiSky: '#b2c4ff', hemiGnd: '#9e9ab6', hemiI: 0.85, fogCol: '#d6dcee', fogNear: 6, fogFar: 80, rim: '#a9b4ff', rimI: 0.6, exp: 0.72, env: 0.34,
    skyTop: '#6f96e0', skyMid: '#bdd0ee', skyLow: '#ece8e6', mist: 0.25, shafts: 0.28, glow: 0.05, motes: 0.45, sat: 1.0, shLift: '#04092a', warm: '#fbf8f2', hk: 0.5 }),
  // sore awal: kuning-madu, matahari turun dari kiri-depan, kabut mulai hangat
  KEY({ t: 51.5, name: 'sore awal', el: 33, az: -52, sunCol: '#ffd8a6', sunI: 3.3, hemiSky: '#b4b8ff', hemiGnd: '#9a86a8', hemiI: 0.80, fogCol: '#e6d0d6', fogNear: 5, fogFar: 70, rim: '#a9b4ff', rimI: 0.85, exp: 0.80, env: 0.32,
    skyTop: '#7a8ee0', skyMid: '#d8c6dc', skyLow: '#f5d8c0', mist: 0.55, shafts: 0.7, glow: 0.45, motes: 0.8, sat: 1.0, shLift: '#080b2c', warm: '#fff4e6', hk: 0.5 }),
  // sore PEAK: golden hour di air terjun. matahari rendah dari kiri-belakang (menembus pepohonan + kabut), tirai menyala, bayangan biru-lavender
  KEY({ t: 54.86, name: 'sore PEAK', el: 19, az: -128, sunCol: '#ffb676', sunI: 3.3, hemiSky: '#a8b2ff', hemiGnd: '#8c80b4', hemiI: 1.0, fogCol: '#e6c8c6', fogNear: 9, fogFar: 66, rim: '#a9b4ff', rimI: 1.0, exp: 0.72, env: 0.30,
    skyTop: '#7a82dc', skyMid: '#dcb8d4', skyLow: '#ffc99a', mist: 1.0, shafts: 1.0, glow: 1.0, motes: 1.0, sat: 0.95, shLift: '#0a0a34', warm: '#fff0dc', hk: 0.5 }),
  KEY({ t: 90, name: 'sore PEAK', el: 16, az: -132, sunCol: '#ffae6c', sunI: 3.2, hemiSky: '#a4aefa', hemiGnd: '#8a7cb0', hemiI: 0.98, fogCol: '#e4c2c2', fogNear: 9, fogFar: 66, rim: '#a9b4ff', rimI: 1.0, exp: 0.64, env: 0.28,
    skyTop: '#7478d8', skyMid: '#d8b0d0', skyLow: '#ffc090', mist: 1.0, shafts: 1.0, glow: 1.0, motes: 1.0, sat: 0.95, shLift: '#0a0a34', warm: '#fff0dc', hk: 0.5 }),
  KEY({ t: 124.34, name: 'senja', el: 11, az: -138, sunCol: '#ff9e66', sunI: 2.8, hemiSky: '#9aa0f2', hemiGnd: '#8478b0', hemiI: 0.95, fogCol: '#dcb8bc', fogNear: 8, fogFar: 62, rim: '#a9b4ff', rimI: 1.0, exp: 0.64, env: 0.26,
    skyTop: '#6e6cd0', skyMid: '#d0a0c8', skyLow: '#ffb084', mist: 0.95, shafts: 0.9, glow: 0.9, motes: 0.9, sat: 1.0, shLift: '#0c0a36', warm: '#fff0e0', hk: 0.5 }),
];
const NUMK = ['el', 'az', 'sunI', 'hemiI', 'fogNear', 'fogFar', 'rimI', 'exp', 'env', 'mist', 'shafts', 'glow', 'motes', 'sat', 'hk'];
const COLK = ['sunCol', 'hemiSky', 'hemiGnd', 'fogCol', 'rim', 'skyTop', 'skyMid', 'skyLow', 'shLift', 'warm'];
// ---- ?look=k2 (5 Des 2026, sinematografer): preset "oranye-kuning terang ala Kacaurus", bayangan hijau-biru netral (bukan ungu). Default MATI (Part 1-3 tidak berubah).
//      Aktif lewat ?look=k2 atau globalThis.LOOK_K2 = true/false (untuk uji A/B di satu halaman). Semua angka di K2 (bisa diubah live: globalThis.K2 = {...}).
export const K2 = globalThis.K2 = { sunI: 0.88, elMin: 25, sunCol: '#ffb878', hemiSky: '#8cb0ff', hemiGnd: '#9c8e80', hemiI: 1.5, env: 1.25, exp: 1.12, fogCol: '#f0d4b4', rimI: 0.8, shLift: '#061424', warm: '#fff0d0', shadowI: 0.8, aoBlend: 0.4,
  gradeTint: [0.84, 1.0, 1.12], gradeTintW: 0.3, mulR: 1.07, mulG: 0.96, mulB: 0.88, top: [0.87, 0.85, 0.8], lift: [0.065, 0.068, 0.074], hk: 0.8, sat: 0.5 };
export const LOOK_K2_ON = () => (globalThis.LOOK_K2 !== undefined ? !!globalThis.LOOK_K2 : /[?&]look=k2/.test(globalThis.location ? location.search : ''));
export const HY = globalThis.HY = { exp: 1.1, hemiI: 1.25, env: 1.1, rimI: 1.15, hemiSky: '#9fb8ff', hemiGnd: '#9a8a88', shLift: '#061424', skyMix: 0.55,   // ?look=hybrid (5 Des): dasar = default (hangat atmosferis) + perbaikan k2 (bayangan tanpa ungu) + vibrance + clarity
  tint: [0.9, 1.0, 1.06], mul: [1.03, 0.99, 0.95], sat: 0.88, vib: 0.35, hk: 0.62, hs: 1.0, sc: 0.08, top: [0.86, 0.84, 0.8], lift: [0.06, 0.065, 0.078], clar: 0.55, clarR: 0.014, sharp: 0.35, sharpR: 0.0016, fill: 0.12, aoBlend: 0.5, dof: 0.75, shadowI: 0.9, capStroke: 0.085 };
export const LOOK_HY_ON = () => (globalThis.LOOK_HY !== undefined ? !!globalThis.LOOK_HY : /[?&]look=hybrid/.test(globalThis.location ? location.search : ''));
const _k2c = (h) => new THREE.Color(h);
function HY_TOD(T) { T.exp *= HY.exp; T.hemiI *= HY.hemiI; T.env *= HY.env; T.rimI *= HY.rimI;
  T.hemiSky.lerp(_k2c(HY.hemiSky), HY.skyMix); T.hemiGnd.lerp(_k2c(HY.hemiGnd), 0.8); T.shLift.lerp(_k2c(HY.shLift), 1); T.k2 = 1; }
function K2_TOD(T) {   // aktif di SEMUA t (halaman sample boleh memetakan waktu sendiri); bobot penuh = 1
  const w = 1;
  T.sunI = mix(T.sunI, T.sunI * K2.sunI, w); T.el = mix(T.el, Math.max(T.el, K2.elMin), w); T.sunCol.lerp(_k2c(K2.sunCol), w); T.hemiSky.lerp(_k2c(K2.hemiSky), w); T.hemiGnd.lerp(_k2c(K2.hemiGnd), w);
  T.hemiI = mix(T.hemiI, T.hemiI * K2.hemiI, w); T.env = mix(T.env, T.env * K2.env, w); T.exp = mix(T.exp, T.exp * K2.exp, w); T.fogCol.lerp(_k2c(K2.fogCol), w); T.rimI = mix(T.rimI, T.rimI * K2.rimI, w);
  T.shLift.lerp(_k2c(K2.shLift), w); T.warm.lerp(_k2c(K2.warm), w); T.k2 = w; }
export function timeOfDay(t, keys = TOD_KEYS) {
  let i = 0; while (i < keys.length - 2 && keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], u = b.t > a.t ? sstep(0, 1, (t - a.t) / (b.t - a.t)) : 0;
  const T = { t, name: u < 0.5 ? a.name : b.name, u };
  for (const k of NUMK) T[k] = mix(a[k], b[k], u);
  for (const k of COLK) T[k] = new THREE.Color().lerpColors(a[k], b[k], u);
  if (LOOK_HY_ON()) HY_TOD(T); else if (LOOK_K2_ON()) K2_TOD(T);
  const el = T.el * DEG, az = T.az * DEG; T.sunDir = V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
  return T;
}


// =====================================================================================================================================
//  GRADE hutan (resep cahaya ep4: lift .04/.045/.065, top .84/.83/.81, bayangan lavender tanpa memotong hijau, saturasi di nada tengah, kurva S halus).
//  Pakai:  const pass = new ShaderPass(FOREST_GRADE());  ...  tiap frame setelah F.update:  applyForestGrade(pass.uniforms, T);  (sebelum OutputPass)
// =====================================================================================================================================
export const FOREST_GRADE = () => ({
  uniforms: { tDiffuse: { value: null }, warm: { value: new THREE.Color(1, 1, 1) }, shLift: { value: new THREE.Color(0, 0, 0) }, sat: { value: 0.85 }, hk: { value: 0.72 }, hs: { value: 0.8 }, sk: { value: 0.62 }, lift: { value: V3(0.04, 0.045, 0.065) }, top: { value: V3(0.84, 0.83, 0.81) }, vig: { value: 0.18 }, sc: { value: 0.10 }, k2: { value: 0 }, hy: { value: 0 }, hyVib: { value: 0 }, hyClar: { value: 0 }, hyClarR: { value: 0.014 }, hySharp: { value: 0 }, hySharpR: { value: 0.0016 }, k2Tint: { value: V3(.94, 1., 1.03) }, k2Mul: { value: V3(1.07, 1.03, .88) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 warm, shLift, lift, top; uniform float sat, hk, hs, sk, vig, sc, k2, hy, hyVib, hyClar, hyClarR, hySharp, hySharpR; uniform vec3 k2Tint, k2Mul; varying vec2 vUv;
    float lumB(vec2 uv, float r, float asp){ float a = 0.; for (int i = 0; i < 8; i++){ float t = 6.2831853 * float(i) / 8. + .39; a += dot(texture2D(tDiffuse, uv + vec2(cos(t) / asp, sin(t)) * r).rgb, vec3(.299,.587,.114)); } return a / 8.; }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(.299,.587,.114));
      if (hy > 0.){ vec2 ts = vec2(textureSize(tDiffuse, 0)); float asp = ts.x / ts.y, lw = .5 * (lumB(vUv, hyClarR, asp) + lumB(vUv, hyClarR * 2.2, asp)), ls = lumB(vUv, hySharpR, asp);   // clarity (unsharp lebar pada luma, dibatasi: tanpa halo) + ketajaman halus
        c *= 1. + hyClar * clamp((l - lw) / (lw + .08), -.35, .35) * smoothstep(.02, .2, l); c += hySharp * clamp(l - ls, -.05, .05); l = dot(c, vec3(.299,.587,.114)); }
      c = mix(c, c * mix(vec3(.95,1.0,1.07), k2Tint, k2), smoothstep(.55, 0., l) * mix(.35, .45, k2));
      c = mix(c, c * vec3(1.03,1.0,.96), smoothstep(.35, 1., l) * .4);
      c *= warm; c *= mix(vec3(1.), k2Mul, k2 * smoothstep(.12, .45, l));      // k2: tengah-terang makin kuning-oranye, bayangan dalam tidak ikut (tidak jadi magenta)
      float wm = clamp((c.r - c.b) / max(max(c.r, c.g), .001), 0., 1.);
      c = mix(vec3(l), c, 1. + (mix(2.5, 1.3, wm) - 1.) * sk * (sat / .85) * (1. - smoothstep(.5, .85, l) * .8));
      if (hy > 0.){ float lv = dot(c, vec3(.299,.587,.114)); float mg = clamp((min(c.r, c.b) - c.g) * 6., 0., 1.); c = mix(vec3(lv), c, 1. + hyVib * (1. - wm) * (1. - mg) * (1. - smoothstep(.55, .9, lv))); }   // vibrance: biru/hijau/merah lebih kaya, oranye tidak ikut
      { vec3 hi = max(c - hk, 0.); c = min(c, vec3(hk)) + hi / (1. + hi * hs); }
      c = mix(c, c * c * (3. - 2. * c), sc);
      c = lift + c * (top - lift);
      c += shLift * 0.8 * smoothstep(.5, 0., l);
      vec2 q = vUv - .5; q.x *= .75; c *= 1. - smoothstep(.45, .95, length(q)) * vig;
      gl_FragColor = vec4(c, 1.); }` });
export function applyForestGrade(u, T) { u.warm.value.copy(T.grade.warm); u.shLift.value.copy(T.grade.shLift); u.sat.value = T.grade.sat; u.hk.value = 0.72;
  const hy = LOOK_HY_ON(); u.hy.value = hy ? 1 : 0;
  if (hy) { u.k2.value = 1; u.k2Tint.value.set(...HY.tint); u.k2Mul.value.set(...HY.mul); u.hk.value = HY.hk; u.hs.value = HY.hs; u.sc.value = HY.sc; u.sat.value = HY.sat; u.top.value.set(...HY.top); u.lift.value.set(...HY.lift);
    u.hyVib.value = HY.vib; u.hyClar.value = HY.clar; u.hyClarR.value = HY.clarR; u.hySharp.value = HY.sharp; u.hySharpR.value = HY.sharpR; }
  else { u.hs.value = 0.8; u.sc.value = 0.10; }
  const on = !hy && LOOK_K2_ON(), k = on ? (T.k2 || 0) : 0; if (!hy) u.k2.value = k;   // 0 = persis seperti sebelumnya
  if (on) { u.k2Tint.value.set(...K2.gradeTint); u.k2Mul.value.set(K2.mulR, K2.mulG, K2.mulB); u.hk.value = mix(0.72, K2.hk, k); u.sat.value = mix(T.grade.sat, K2.sat, k); u.top.value.set(...[0, 1, 2].map((i) => mix([0.84, 0.83, 0.81][i], K2.top[i], k))); u.lift.value.set(...[0, 1, 2].map((i) => mix([0.04, 0.045, 0.065][i], K2.lift[i], k))); }
  else if (!hy) { u.top.value.set(0.84, 0.83, 0.81); u.lift.value.set(0.04, 0.045, 0.065); }
  const ao = globalThis.AO_REF; if (ao) { if (ao._b0 === undefined) ao._b0 = ao.blendIntensity; ao.blendIntensity = hy ? HY.aoBlend : on ? mix(ao._b0, K2.aoBlend, k) : ao._b0; }
  const dof = globalThis.DOF_REF; if (dof && hy) dof.uniforms.maxblur.value *= HY.dof;   // maxblur diset ulang tiap frame oleh camera(), jadi tidak menumpuk
  const cast = globalThis.CAST_REF; if (cast && (hy || cast._fl)) { cast._fl = true;   // fill lembut khusus karakter (emissive x albedo): wajah/pakaian tidak gelap di depan latar terang
    for (const C of cast) C.root.traverse((o) => { const m = o.isMesh && o.material; if (!m || !m.isMeshStandardMaterial || !m.map) return;
      if (m.userData._fl === undefined) { if (!hy || m.emissiveMap || m.emissive.getHex() !== 0) { m.userData._fl = false; return; } m.userData._fl = true; m.emissiveMap = m.map; m.emissive.setRGB(1, 1, 1); m.needsUpdate = true; }
      if (m.userData._fl) m.emissiveIntensity = hy ? HY.fill : 0; }); } }

// =====================================================================================================================================
//  tekstur kanvas (daun, pakis, bambu, keladi, rumput, simbol) - seed tetap
// =====================================================================================================================================
function canvasTex(w, h, draw, seed) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h, rng(seed));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
const leafFill = (g, r, lo = 150, hi = 255) => { const s = lo + (hi - lo) * r(); g.fillStyle = `rgb(${(s * 0.92) | 0},${s | 0},${(s * 0.80) | 0})`; };
const ellipseLeaf = (g, L, Wd) => { g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -Wd * 1.25, L, 0); g.quadraticCurveTo(0, Wd * 1.25, -L, 0); g.closePath(); g.fill(); };
const texCanopy = () => canvasTex(512, 512, (g, w, h, r) => { for (let i = 0; i < 150; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.65) * w * 0.40, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d * 0.94, L = w * (0.055 + r() * 0.05), rot = a + (r() - 0.5) * 1.5;
    g.save(); g.translate(x, y); g.rotate(rot); leafFill(g, r, 140 + 60 * (1 - d / (w * 0.4))); ellipseLeaf(g, L, L * 0.42); g.strokeStyle = 'rgba(70,95,60,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L * 0.9, 0); g.stroke(); g.restore(); } }, 11);
const texFern = () => canvasTex(256, 512, (g, w, h, r) => { g.strokeStyle = 'rgb(120,150,100)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, h * 0.03); g.stroke();
  for (let k = 0; k < 26; k++) { const t = k / 26, y = h * (0.97 - t * 0.93), len = w * 0.48 * Math.sin(Math.PI * (0.12 + 0.86 * (1 - t))) + 6;
    for (const sd of [-1, 1]) { g.save(); g.translate(w / 2, y); g.rotate(sd * (-0.95 - t * 0.2)); leafFill(g, r, 170); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5 * sd, -len * 0.16, len * sd, -len * 0.05); g.quadraticCurveTo(len * 0.5 * sd, len * 0.09, 0, 0); g.fill(); g.restore(); } } }, 12);
const texBamboo = () => canvasTex(256, 256, (g, w, h, r) => { for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.1, L = w * (0.34 + r() * 0.14); g.save(); g.translate(w / 2, h * 0.92); g.rotate(a + Math.PI / 2); leafFill(g, r, 160); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -L * 0.07, L, 0); g.quadraticCurveTo(L * 0.5, L * 0.06, 0, 0); g.fill(); g.restore(); } }, 13);
const texKeladi = () => canvasTex(256, 256, (g, w, h, r) => { g.fillStyle = 'rgb(225,245,210)'; g.beginPath(); g.moveTo(w * 0.5, h * 0.05); g.bezierCurveTo(w * 1.02, h * 0.1, w * 0.95, h * 0.72, w * 0.52, h * 0.97); g.bezierCurveTo(w * 0.48, h * 0.97, w * 0.05, h * 0.72, w * -0.02, h * 0.1); g.bezierCurveTo(w * 0.05, h * 0.05, w * 0.4, h * 0.02, w * 0.5, h * 0.05); g.fill();
  g.strokeStyle = 'rgba(255,255,230,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.5, h * 0.05); g.lineTo(w * 0.5, h * 0.92); g.stroke(); g.lineWidth = 1.6; for (let k = 1; k < 7; k++) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.5, h * (0.1 + k * 0.11)); g.lineTo(w * (0.5 + sd * 0.4), h * (0.1 + k * 0.08)); g.stroke(); } }, 14);
const texGrass = () => canvasTex(128, 256, (g, w, h, r) => { for (let i = 0; i < 11; i++) { const x0 = w * (0.2 + r() * 0.6), bend = (r() - 0.5) * w * 0.6, hh = h * (0.5 + r() * 0.48); leafFill(g, r, 170); g.beginPath(); g.moveTo(x0 - 4, h); g.quadraticCurveTo(x0 + bend * 0.3, h - hh * 0.6, x0 + bend, h - hh); g.quadraticCurveTo(x0 + bend * 0.3 + 3, h - hh * 0.6, x0 + 4, h); g.fill(); } }, 15);
const texSymbol = () => canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const wave = (y, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); for (let x = 0.12; x <= 0.88; x += 0.01) { const px = x * w, py = y * h + Math.sin((x - 0.12) / 0.76 * Math.PI * 3) * h * 0.06; x === 0.12 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke(); };
  for (const y of [0.32, 0.5, 0.68]) { wave(y + 0.012, 'rgba(255,238,215,.55)', 9); wave(y, 'rgba(46,38,58,.92)', 8); } }, 16);

// =====================================================================================================================================
//  pembangun kartu daun (satu geometri per tekstur) dan bahan bergoyang + tembus cahaya
// =====================================================================================================================================
function Cards() { const P = [], N = [], C = [], U = [], S = [], I = []; let n = 0; const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  return { off: false, add(c, r, u, nrm, col, s0, s1, flip) { if (this.off) return; for (let k = 0; k < 4; k++) { const [a, b] = sq[k]; P.push(c.x + r.x * a + u.x * b, c.y + r.y * a + u.y * b, c.z + r.z * a + u.z * b); N.push(nrm.x, nrm.y, nrm.z); C.push(col.r, col.g, col.b); U.push(flip ? 1 - (a + 1) / 2 : (a + 1) / 2, (b + 1) / 2); S.push(b > 0 ? s1 : s0); }
      I.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4; },
    get count() { return n / 4; },
    geo() { if (!n) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aSway', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I); return g; } }; }
const _a = V3(), _b = V3(), _c = V3();
function randBasis(r, out) { const nx = r() * 2 - 1, ny = r() * 2 - 1, nz = r() * 2 - 1; const n = _a.set(nx, ny, nz).normalize(), rt = _b.crossVectors(n, Math.abs(n.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0)).normalize(), up = _c.crossVectors(n, rt).normalize(); out.n = n.clone(); out.r = rt.clone(); out.u = up.clone(); return out; }

// ---- bahan: sway angin (frekuensi < 1 Hz, murni fungsi uT) + tembus cahaya matahari dari belakang (daun menyala hangat) ----
function swayMat(U, { map = null, alphaTest = 0, trans = 0.6, sway = 1, rough = 0.78, key = 'f' } = {}) {
  const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest, side: THREE.DoubleSide, roughness: rough });
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uT: U.uT, uSunV: U.uSunV, uSunCol: U.uSunCol, uTrans: { value: trans }, uSway: { value: sway } });
    sh.vertexShader = 'attribute float aSway; uniform float uT, uSway;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float ph = position.x * .35 + position.z * .27; float w = (sin(uT * 1.1 + ph) * .6 + sin(uT * .63 + ph * 1.9 + 1.3) * .4) * aSway * uSway; transformed.x += w * .07; transformed.z += w * .05; transformed.y += sin(uT * 1.7 + ph * 1.3) * aSway * .012 * uSway; }`);
    sh.fragmentShader = 'uniform vec3 uSunV, uSunCol; uniform float uTrans;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n { float nfd = length(vViewPosition); if (smoothstep(1.2, 3.6, nfd) < fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))) discard; }').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 Vn = normalize(vViewPosition); float bk = pow(clamp(dot(uSunV, -Vn), 0., 1.), 3.); totalEmissiveRadiance += diffuseColor.rgb * uSunCol * bk * uTrans * .3; }`); };
  m.customProgramCacheKey = () => 'gjforest-' + key; return m; }

function taperedTube(points, r0, r1, seg = 8, rad = 5) { const curve = new THREE.CatmullRomCurve3(points), g = new THREE.TubeGeometry(curve, seg, 1, rad, false), p = g.attributes.position;
  for (let i = 0; i <= seg; i++) { const c = curve.getPointAt(i / seg), r = mix(r0, r1, i / seg); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; p.setXYZ(k, c.x + (p.getX(k) - c.x) * r, c.y + (p.getY(k) - c.y) * r, c.z + (p.getZ(k) - c.z) * r); } }
  g.deleteAttribute('uv'); g.computeVertexNormals(); return g; }
const paint = (g, c, f = (i) => 1, sw = null) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { const k = f(i); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; s[i] = sw ? sw(i) : 0; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('aSway', new THREE.BufferAttribute(s, 1)); return g; };

// =====================================================================================================================================
//  modul utama
// =====================================================================================================================================
export async function buildForest(opts = {}) {
  const o = { seed: 7, quality: 1, scene: null, renderer: null, beringin: true, beringinHeight: 9, keys: TOD_KEYS, shadow: 2048, shadowR: 30, stageClear: [], ...opts };      // stageClear: [[z0, z1, lat]] = zona jalur tanpa pakis/keladi/rumput/semak (panggung tokoh Part 3); aliran RNG TIDAK berubah (kartu hanya tidak dipasang)
  const rn = rng(o.seed * 7919 + 13), group = new THREE.Group(); group.name = 'forest';
  const U = { uT: { value: 0 }, uSunV: { value: V3(0, 1, 0) }, uSunCol: { value: Col('#ffd8a6') } };

  // ---------- jalur setapak: datang dari +z, berkelok, berakhir di tepi kolam ----------
  const pathX = (z) => (3.4 * Math.sin(z * 0.075 + 0.6) + 1.6 * Math.sin(z * 0.17 + 2.0)) * sstep(10, 30, z);
  const pathD = (x, z) => Math.abs(x - pathX(z));

  // ---------- air terjun (tebing berundak natural, tirai, kolam, busa, kabut berlapis) + lantai hutan ----------
  const SEEDF = 4, R = 8.5;
  const floorFn = (x, z, y, col, k) => { const r = Math.hypot(x, z) / R, land = sstep(1.0, 1.5, r); if (land <= 0) return;
    const n = fbm(x * 0.5 + 9, z * 0.5, 5, SEEDF, 3), n2 = fbm(x * 2.3, z * 2.3, 6, SEEDF, 2), n3 = fbm(x * 0.13, z * 0.13, 8, SEEDF, 2);
    const litter = [mix(0.50, 0.66, sstep(0.45, 0.72, n)) * (0.85 + n2 * 0.3), mix(0.46, 0.40, sstep(0.45, 0.72, n)) * (0.85 + n2 * 0.3), mix(0.26, 0.22, sstep(0.45, 0.72, n))];   // daun gugur olive -> oker
    const fresh = sstep(0.55, 0.8, n3);                                                      // bercak lumut/rumput hijau pastel
    const moss = [0.34, 0.52, 0.27];
    const d = pathD(x, z), pm = (1 - sstep(0.55, 1.25, d)) * sstep(8.2, 13, z), side = (1 - sstep(1.2, 2.6, d)) * sstep(8.2, 13, z) * 0.4;
    const earth = [0.62 * (0.92 + n2 * 0.16), 0.50 * (0.92 + n2 * 0.16), 0.41 * (0.92 + n2 * 0.16)];
    for (let q = 0; q < 3; q++) { let v = col[k + q]; v = mix(v, mix(litter[q], moss[q], fresh * 0.7), land * 0.62); v = mix(v, earth[q], clamp(pm * 0.92 + side * 0.25)); col[k + q] = v; } };
  const WF = buildWaterfall({ quality: o.quality, reflect: true, rainbow: 0, shafts: 0, ferns: 0, leaves: 0, seed: SEEDF, poolR: R, floorFn, glint: Math.round(500 * o.quality),
    clear: [{ x: 0, z: 10.6, r: 3.6 }], sunDir: o.keys[0].sunCol ? timeOfDay(0, o.keys).sunDir : V3(0.7, 0.5, 0.4) });
  group.add(WF.group); const heightAt = WF.heightAt, H = WF.height, zLip = WF.lip.z;
  const stats = { tris: {} };
  const countTris = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;

  // ---------- tanah luar (cincin di luar lantai bawaan 76 m): menyambung ke cakrawala berkabut ----------
  { const SZ = 220, CELL = 2, NG = SZ / CELL, HOLE = 38, pos = [], col = [], wetA = [], idx = []; const tmp = [0, 0, 0];
    for (let j = 0; j <= NG; j++) for (let i = 0; i <= NG; i++) { const x = -SZ / 2 + i * CELL, z = -SZ / 2 + j * CELL, y = heightAt(x, z) - 0.03, gr = fbm(x * 0.25, z * 0.25, 6, SEEDF, 3), t = fbm(x * 1.5, z * 1.5, 4, SEEDF, 3), gm = sstep(0.22, 0.5, gr);
      const grass = [0.32 + gr * 0.12, 0.50 + gr * 0.08, 0.25], earth = [0.55, 0.45, 0.38]; for (let q = 0; q < 3; q++) tmp[q] = mix(earth[q], grass[q], gm) * (0.86 + t * 0.26); floorFn(x, z, y, tmp, 0);
      pos.push(x, y, z); col.push(tmp[0], tmp[1], tmp[2]); wetA.push(0.1); }
    for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) { const cx = -SZ / 2 + (i + 0.5) * CELL, cz = -SZ / 2 + (j + 0.5) * CELL; if (Math.abs(cx) < HOLE && Math.abs(cz) < HOLE) continue; const a = j * (NG + 1) + i, b = a + 1, c = a + NG + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aWet', new THREE.Float32BufferAttribute(wetA, 1)); g.setIndex(idx); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, patchRock(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), WF.U)); mesh.receiveShadow = true; mesh.name = 'groundRing'; group.add(mesh); stats.tris.ring = countTris(g); }

  // ---------- daftar tempat (RNG ber-seed) ----------
  const poolZone = (x, z) => Math.hypot(x, z) < R * 1.45;
  const stageFree = (x, z) => o.stageClear.some(([z0, z1, lat]) => z >= z0 && z <= z1 && pathD(x, z) < lat);
  const clearing = (x, z) => Math.abs(x) < 11 && z > 5.5 && z < 16;                    // area berdiri tokoh + kamera kolam: tanaman tinggi dilarang
  const sight = (x, z) => z < 20 && Math.abs(x) < 6.8;                                 // garis pandang ke air terjun dari tepi kolam
  const placed = [];                                                                   // pohon yang sudah ditempatkan (jarak minimal)
  const spot = (xr, zr, minD, rejectFn, tries = 60) => { for (let i = 0; i < tries; i++) { const x = mix(xr[0], xr[1], rn()), z = mix(zr[0], zr[1], rn()); if (rejectFn && rejectFn(x, z)) continue; if (placed.some((p) => Math.hypot(p.x - x, p.z - z) < Math.max(minD, p.m))) continue; return [x, z]; } return null; };

  // ---------- kartu daun: tajuk pohon, semak, pakis, bambu, keladi, rumput (tekstur kanvas, alphaTest) ----------
  const CAN = Cards(), FERN = Cards(), BAM = Cards(), KEL = Cards(), GRS = Cards(), basis = {};
  const leafCol = (hBase, hv, shade) => new THREE.Color().setHSL(hBase + (rn() - 0.5) * 0.05, 0.34 + rn() * 0.16 + 0.04 * hv, clamp(0.30 + 0.20 * hv + shade * 0.10 + (rn() - 0.5) * 0.05), THREE.SRGBColorSpace);
  function canopyClump(cx, cy, cz, rad, ncards, size, hv, hueBase = 0.275) {
    for (let i = 0; i < ncards; i++) { randBasis(rn, basis); const off = V3((rn() - 0.5) * rad, (rn() - 0.4) * rad * 0.7, (rn() - 0.5) * rad), c = V3(cx, cy, cz).add(off), sz = size * (0.7 + rn() * 0.6);
      const out = off.clone().normalize().multiplyScalar(0.8).add(V3(0, 0.45, 0)).normalize(); const hv2 = clamp(hv + off.y / rad * 0.35);
      CAN.add(c, basis.r.clone().multiplyScalar(sz), basis.u.clone().multiplyScalar(sz), out, leafCol(hueBase, hv2, rn()), 0.35 + 0.5 * hv2, 0.45 + 0.5 * hv2, rn() < 0.5); } }
  const trunkGeos = [], rootGeos = [], branchGeos = [];
  function addTree(x, z, h, r0, cr, opt = {}) {
    const y0 = opt.y0 ?? (heightAt(x, z) - 0.25), lean = V3((rn() - 0.5) * 0.14, 0, (rn() - 0.5) * 0.14), ph = rn() * 6.28, SEG = 12, RAD = 8, P = [], Cc = [], I = [];
    const bark = new THREE.Color().setHSL(0.07 + rn() * 0.03, 0.12 + rn() * 0.08, 0.30 + rn() * 0.08, THREE.SRGBColorSpace), mossC = Col('#7a9a58'), ctr = [];
    for (let j = 0; j <= SEG; j++) { const t = j / SEG, y = y0 + t * h, cxj = x + lean.x * t * t * h + 0.22 * Math.sin(t * 3.2 + ph), czj = z + lean.z * t * t * h + 0.22 * Math.cos(t * 2.7 + ph), flare = Math.exp(-(t * h) / 1.05); ctr.push([cxj, y, czj]);
      for (let k = 0; k < RAD; k++) { const a = k / RAD * 6.283, lobe = 0.5 + 0.5 * Math.cos(a * 3 + ph), r = r0 * (1 + 1.6 * flare * (0.35 + lobe)) * (1 - 0.42 * t) * (1 + (fbm(a * 1.3 + ph, t * 6, 3, 5, 2) - 0.5) * 0.28);
        P.push(cxj + Math.cos(a) * r, y, czj + Math.sin(a) * r); const st = 0.82 + 0.3 * fbm(a * 5 + ph, t * 3, 9, 5, 2), mo = clamp((1 - t * 2.2) * 0.5 + (fbm(a * 2 + ph, t * 4, 7, 5, 2) - 0.45) * 1.4) * (0.6 + 0.4 * lobe);
        Cc.push(mix(bark.r, mossC.r, mo) * st, mix(bark.g, mossC.g, mo) * st, mix(bark.b, mossC.b, mo) * st); } }
    for (let j = 0; j < SEG; j++) for (let k = 0; k < RAD; k++) { const a = j * RAD + k, b = j * RAD + (k + 1) % RAD, c = a + RAD, d = b + RAD; I.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals(); trunkGeos.push(g);
    const top = ctr[SEG], tx = top[0], ty = top[1], tz = top[2];
    if (!opt.noRoots) for (let q = 0; q < 3; q++) { const a = rn() * 6.283, L = 1.4 + rn() * 2.4, sx = x + Math.cos(a) * r0 * 1.1, sz = z + Math.sin(a) * r0 * 1.1, ex = x + Math.cos(a) * (r0 + L), ez = z + Math.sin(a) * (r0 + L), wob = (rn() - 0.5) * 0.8;
      const pts = [V3(sx, y0 + 0.5, sz), V3(mix(sx, ex, 0.35) - Math.sin(a) * wob * 0.4, heightAt(mix(sx, ex, 0.35), mix(sz, ez, 0.35)) + 0.30, mix(sz, ez, 0.35) + Math.cos(a) * wob * 0.4), V3(mix(sx, ex, 0.7) + Math.sin(a) * wob, heightAt(mix(sx, ex, 0.7), mix(sz, ez, 0.7)) + 0.12, mix(sz, ez, 0.7) - Math.cos(a) * wob), V3(ex, heightAt(ex, ez) - 0.08, ez)];
      rootGeos.push(paint(taperedTube(pts, 0.17 + r0 * 0.3, 0.035, 8, 5), mixCol(bark, mossC, 0.25))); }
    if (opt.noCanopy) return top;
    const nb = opt.branches ?? 3; for (let q = 0; q < nb; q++) { const a = rn() * 6.283, tt = 0.6 + rn() * 0.3, by = y0 + h * tt, bx = ctr[Math.round(tt * SEG)][0], bz = ctr[Math.round(tt * SEG)][2], L = cr * (0.7 + rn() * 0.5);
      branchGeos.push(paint(taperedTube([V3(bx, by, bz), V3(bx + Math.cos(a) * L * 0.5, by + L * 0.25, bz + Math.sin(a) * L * 0.5), V3(bx + Math.cos(a) * L, by + L * 0.55, bz + Math.sin(a) * L)], r0 * 0.38, 0.03, 5, 5), bark)); }
    const nc = opt.clumps ?? Math.round((9 + rn() * 4) * (o.quality * 0.5 + 0.5)); for (let q = 0; q < nc; q++) { const a = rn() * 6.283, d = Math.sqrt(rn()) * cr, cy = ty + (rn() - 0.15) * cr * 0.75;
      canopyClump(tx + Math.cos(a) * d, cy, tz + Math.sin(a) * d, cr * 0.5, 6, 1.35 + cr * 0.12, clamp((cy - ty) / (cr * 0.7) * 0.5 + 0.55)); }
    placed.push({ x, z, m: opt.minD ?? (r0 * 6 + 1.4) }); return top; }
  const mixCol = (a, b, t) => new THREE.Color(mix(a.r, b.r, t), mix(a.g, b.g, t), mix(a.b, b.b, t));

  // --- pohon tinggi + sedang: koridor jalur ---
  const inRegion = (x, z) => (poolZone(x, z) || (z > 12 && pathD(x, z) < 2.6) || sight(x, z) || clearing(x, z));
  for (let i = 0; i < Math.round(34 * o.quality); i++) { const s = spot([-40, 40], [10, 84], 4.5, inRegion); if (!s) continue; addTree(s[0], s[1], 11 + rn() * 6, 0.26 + rn() * 0.14, 3.4 + rn() * 1.6); }
  for (let i = 0; i < Math.round(22 * o.quality); i++) { const s = spot([-34, 34], [12, 70], 3.4, inRegion); if (!s) continue; addTree(s[0], s[1], 5.5 + rn() * 3.5, 0.16 + rn() * 0.1, 2.1 + rn() * 1.0); }
  // --- kedua sisi ngarai (menyembunyikan ujung tebing) + sekitar kolam ---
  for (let i = 0; i < Math.round(16 * o.quality); i++) { const sd = i % 2 ? 1 : -1, s = spot([sd * 21, sd * 40], [-14, 18], 4, (x, z) => poolZone(x, z)); if (!s) continue; addTree(s[0], s[1], 13 + rn() * 6, 0.32 + rn() * 0.12, 4.0 + rn() * 1.6); }
  for (let i = 0; i < Math.round(9 * o.quality); i++) { const sd = i % 2 ? 1 : -1, s = spot([sd * 12, sd * 24], [-4, 24], 3.6, (x, z) => poolZone(x, z) || clearing(x, z) || sight(x, z)); if (!s) continue; addTree(s[0], s[1], 6 + rn() * 5, 0.2 + rn() * 0.1, 2.6 + rn() * 1.0); }
  // --- puncak tebing: pohon tumbuh di lereng belakang bibir air terjun (tajuk kecil-kecil, bukan gumpalan besar) ---
  for (let i = 0; i < Math.round(16 * o.quality); i++) { const x = mix(-24, 24, (i + rn() * 0.8) / 16), yy = H + 0.5 + rn() * 3.2, zz = WF.wallZ(x, yy) - 0.6 - rn() * 1.5; if (Math.abs(x) < 3.6) continue;
    addTree(x, zz, 7 + rn() * 5, 0.22 + rn() * 0.08, 2.8 + rn() * 1.2, { y0: yy - 0.4, noRoots: true, minD: 0.1, branches: 2 }); }
  // --- pohon "gerbang" tepat sebelum reveal: batang kiri jalur + lengkungan daun, supaya air terjun hanya terlihat sebagian dari balik pepohonan ---
  const GZ = 30.5, gx = pathX(GZ);
  addTree(gx - 3.0, GZ + 0.5, 12, 0.34, 4.2, { minD: 0.1 }); addTree(gx + 4.4, GZ - 2.0, 9.5, 0.26, 3.6, { minD: 0.1 });
  addTree(gx + 0.3, GZ - 11, 5.5, 0.2, 3.0, { minD: 0.1 });                                      // pohon kecil di sumbu: memotong pandangan sampai kamera lewat
  // --- semak rendah di bawah tajuk ---
  for (let i = 0; i < Math.round(80 * o.quality); i++) { const s = spot([-36, 36], [8, 80], 0, (x, z) => poolZone(x, z) || clearing(x, z) || sight(x, z) || (z > 12 && pathD(x, z) < 1.2), 20); if (!s) continue; const y = heightAt(s[0], s[1]); CAN.off = stageFree(s[0], s[1]);
    for (let q = 0; q < 3; q++) canopyClump(s[0] + (rn() - 0.5) * 0.8, y + 0.55 + rn() * 0.4, s[1] + (rn() - 0.5) * 0.8, 1.2, 5, 0.62 + rn() * 0.3, 0.2 + rn() * 0.3, 0.30); }
  CAN.off = false;

  // --- bambu: rumpun di kedua sisi jalur (batang bersegmen + kartu daun) ---
  const stalkGeos = [];
  function bambooClump(cx, cz, nSt, hMin, hMax, spread) { const y0 = heightAt(cx, cz) - 0.15, stalk = new THREE.Color().setHSL(0.19 + rn() * 0.05, 0.40, 0.42 + rn() * 0.1, THREE.SRGBColorSpace);
    for (let i = 0; i < nSt; i++) { const a = rn() * 6.283, d = Math.sqrt(rn()) * spread, bx = cx + Math.cos(a) * d, bz = cz + Math.sin(a) * d, h = hMin + rn() * (hMax - hMin), ld = (0.5 + rn() * 1.8) * (d / spread + 0.3), la = a + (rn() - 0.5) * 0.7;
      const pts = []; for (let k = 0; k <= 5; k++) { const t = k / 5; pts.push(V3(bx + Math.cos(la) * ld * t * t, y0 + h * t, bz + Math.sin(la) * ld * t * t + 0.3 * Math.sin(t * 3 + i))); }
      const SEG = 18, g = taperedTube(pts, 0.055, 0.02, SEG, 5), RADV = 6, n = g.attributes.position.count, col = new Float32Array(n * 3), sw = new Float32Array(n);
      for (let v = 0; v < n; v++) { const ring = Math.floor(v / RADV), t = ring / SEG, node = (ring % 3 === 0) ? 0.62 : 1.0, sh = node * (0.9 + 0.2 * ((i * 13 + 7) % 5) / 5); col[v * 3] = stalk.r * sh; col[v * 3 + 1] = stalk.g * sh; col[v * 3 + 2] = stalk.b * sh; sw[v] = t * t; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aSway', new THREE.BufferAttribute(sw, 1)); stalkGeos.push(g);
      const top = pts[5]; for (let k = 0; k < 11; k++) { const t = 0.5 + 0.5 * rn(), pp = pts[Math.min(5, Math.round(t * 5))].clone(), aa = rn() * 6.283; pp.add(V3(Math.cos(aa) * 0.3, -rn() * 0.8, Math.sin(aa) * 0.3)); randBasis(rn, basis); const sz = 0.7 + rn() * 0.6; const up = V3(Math.cos(aa) * 0.7, 0.45, Math.sin(aa) * 0.7).normalize();
        BAM.add(pp.add(up.clone().multiplyScalar(sz * 0.5)), basis.r.clone().multiplyScalar(sz), up.clone().multiplyScalar(sz), V3(0, 1, 0).add(up).normalize(), leafCol(0.24, 0.6, rn()), 0.7 + t * 0.3, 0.8 + t * 0.2, rn() < 0.5); } } }
  bambooClump(pathX(54) - 6.5, 54, 12, 6.5, 9.5, 1.5); bambooClump(pathX(41) + 6.0, 41, 11, 6, 9, 1.4); bambooClump(pathX(28.5) + 5.4, 28.5, 12, 6, 8.5, 1.5); bambooClump(pathX(46) - 5.5, 46, 10, 6, 9, 1.3);
  bambooClump(pathX(66) + 7, 66, 12, 7, 10, 1.6); bambooClump(-9.5, 15, 9, 5.5, 8, 1.2); bambooClump(13, 20, 10, 6, 9, 1.4);

  // --- pakis, keladi, rumput ---
  const seeFree = (x, z) => poolZone(x, z) || (z > 12 && pathD(x, z) < 0.55);
  for (let i = 0; i < Math.round(220 * o.quality); i++) { let x, z; if (i % 3) { z = 10 + rn() * 66; x = pathX(z) + (rn() < 0.5 ? -1 : 1) * (0.9 + Math.pow(rn(), 1.6) * 7); } else { x = (rn() - 0.5) * 70; z = 6 + rn() * 74; }
    if (seeFree(x, z) || (clearing(x, z) && Math.abs(x) < 4.5) || sight(x, z) && Math.abs(x) < 3) continue; const y = heightAt(x, z), sc = 0.7 + rn() * 0.7, hv = rn(), nF = 6; FERN.off = stageFree(x, z);
    for (let q = 0; q < nF; q++) { const a = (q + rn() * 0.5) / nF * 6.283, L = (0.8 + rn() * 0.5) * sc, tilt = 0.55 + rn() * 0.5, dir = V3(Math.cos(a), 0, Math.sin(a)), up = V3(0, 1, 0), mid = V3(x, y + 0.08, z).addScaledVector(dir, L * 0.5).addScaledVector(up, L * 0.4 * tilt);
      const rt = V3(-dir.z, 0, dir.x).multiplyScalar(0.2 * sc), uu = dir.clone().multiplyScalar(L * 0.5).addScaledVector(up, L * 0.4 * tilt); FERN.add(mid, rt, uu, V3(0, 1, 0).addScaledVector(dir, 0.3).normalize(), leafCol(0.27, 0.5 + 0.4 * hv, rn()), 0.1, 0.9, false); } }
  FERN.off = false;
  for (let i = 0; i < Math.round(36 * o.quality); i++) { let x, z; if (i % 2) { z = 12 + rn() * 50; x = pathX(z) + (rn() < 0.5 ? -1 : 1) * (1.6 + rn() * 5); } else { x = (rn() - 0.5) * 60; z = 4 + rn() * 60; }
    if (seeFree(x, z) || clearing(x, z) || sight(x, z)) continue; const y = heightAt(x, z); const nl = 2 + (rn() * 2) | 0; KEL.off = stageFree(x, z);
    for (let q = 0; q < nl; q++) { const a = rn() * 6.283, st = 0.45 + rn() * 0.55, sz = 0.36 + rn() * 0.3, px = x + Math.cos(a) * 0.3, pz = z + Math.sin(a) * 0.3, dir = V3(Math.cos(a), 0, Math.sin(a)), tilt = 0.6 + rn() * 0.5;
      const stalkG = paint(taperedTube([V3(px, y, pz), V3(px + dir.x * 0.1, y + st * 0.6, pz + dir.z * 0.1), V3(px + dir.x * 0.25, y + st, pz + dir.z * 0.25)], 0.012, 0.008, 3, 3), Col('#5d7f3e'), () => 1, () => 0.3); if (!KEL.off) rootGeos.push(stalkG);
      const c = V3(px + dir.x * (0.25 + sz * 0.45), y + st + sz * 0.2, pz + dir.z * (0.25 + sz * 0.45)), rt = V3(-dir.z, 0, dir.x).multiplyScalar(sz), uu = dir.clone().multiplyScalar(sz * 0.95).addScaledVector(V3(0, 1, 0), tilt * sz * 0.35);
      KEL.add(c, rt, uu, V3(0, 1, 0), leafCol(0.30, 0.5 + rn() * 0.3, rn()), 0.2, 0.6, false); } }
  KEL.off = false;
  for (let i = 0; i < Math.round(280 * o.quality); i++) { const z = 8 + rn() * 70, x = pathX(z) + (rn() < 0.5 ? -1 : 1) * (0.7 + rn() * 2.4); if (seeFree(x, z) || (clearing(x, z) && Math.abs(x) < 4.5)) continue; const y = heightAt(x, z), sz = 0.28 + rn() * 0.26, a = rn() * 3.14; GRS.off = stageFree(x, z);
    for (let q = 0; q < 2; q++) { const aa = a + q * 1.57, rt = V3(Math.cos(aa), 0, Math.sin(aa)).multiplyScalar(sz * 0.6); GRS.add(V3(x, y + sz, z), rt, V3(0, sz, 0), V3(0, 1, 0), leafCol(0.24, 0.5, rn()), 0, 0.9, false); } }
  GRS.off = false;
  // --- foreground di sepanjang jalur: daun menggantung rendah (kamera susur melewati, bagian dari "foreground daun") ---
  for (let i = 0; i < Math.round(26 * o.quality); i++) { const z = 34 + rn() * 34, sd = rn() < 0.5 ? -1 : 1, x = pathX(z) + sd * (1.3 + rn() * 1.4), y = heightAt(x, z) + 1.0 + rn() * 1.5; KEL.off = stageFree(x, z);
    for (let q = 0; q < 3; q++) { const sz = 0.26 + rn() * 0.2, a = rn() * 6.283, rt = V3(Math.cos(a), 0.15, Math.sin(a)).multiplyScalar(sz), uu = V3(-Math.sin(a) * 0.3, -1, Math.cos(a) * 0.3).normalize().multiplyScalar(sz * 1.2);
      KEL.add(V3(x + (rn() - 0.5) * 0.5, y, z + (rn() - 0.5) * 0.5), rt, uu, V3(0, 1, 0), leafCol(0.29, 0.6, rn()), 0.4, 0.9, rn() < 0.5); } }
  KEL.off = false;
  // gerbang: daun besar menggantung di kedua sisi jalur di z=gerbang (kamera lewat di tengah)
  for (let sd of [-1, 1]) for (let q = 0; q < 5; q++) { const z = GZ + 1.8 - q * 0.9 + rn() * 0.5, x = pathX(z) + sd * (1.15 + rn() * 0.5), y = heightAt(x, z) + 0.9 + rn() * 1.6, sz = 0.3 + rn() * 0.22, a = rn() * 6.283;
    KEL.add(V3(x, y, z), V3(Math.cos(a) * sz, 0.1, Math.sin(a) * sz), V3(-Math.sin(a) * 0.35, -1, Math.cos(a) * 0.35).normalize().multiplyScalar(sz * 1.2), V3(0, 1, 0), leafCol(0.29, 0.6, rn()), 0.5, 0.95, rn() < 0.5); }

  // ---------- gabungkan menjadi mesh ----------
  const matTrunk = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 });
  const addMesh = (name, geos, mat, cast = true, recv = true) => { if (!geos.length) return null; const g = geos.length > 1 ? mergeGeometries(geos) : geos[0]; const m = new THREE.Mesh(g, mat); m.name = name; m.castShadow = cast; m.receiveShadow = recv; group.add(m); stats.tris[name] = countTris(g); return m; };
  addMesh('trunks', trunkGeos.map((g) => { g.deleteAttribute('uv'); return g; }), matTrunk);
  const matStem = swayMat(U, { alphaTest: 0, trans: 0.1, sway: 0.7, rough: 0.9, key: 'stem' });
  const cardMesh = (name, C, tex, opt) => { const g = C.geo(); if (!g) return null; const m = new THREE.Mesh(g, swayMat(U, { map: tex, alphaTest: 0.5, ...opt })); m.name = name; m.castShadow = !!opt.cast; m.receiveShadow = true; m.frustumCulled = false; group.add(m); stats.tris[name] = C.count * 2; return m; };
  const meshCanopy = cardMesh('canopy', CAN, texCanopy(), { trans: 0.9, sway: 1.0, key: 'can', cast: true }), meshFern = cardMesh('ferns', FERN, texFern(), { trans: 0.5, sway: 0.8, key: 'fern' }),
    meshBam = cardMesh('bambooLeaves', BAM, texBamboo(), { trans: 0.8, sway: 1.2, key: 'bam', cast: true }), meshKel = cardMesh('keladi', KEL, texKeladi(), { trans: 0.7, sway: 0.9, key: 'kel' }), meshGrs = cardMesh('grass', GRS, texGrass(), { trans: 0.4, sway: 1.0, key: 'grs' });
  const cardMeshes = [meshCanopy, meshFern, meshBam, meshKel, meshGrs].filter(Boolean);
  const meshStalks = addMesh('bambooStalks', stalkGeos, matStem, true, true);
  const meshRoots = addMesh('roots', [...rootGeos, ...branchGeos].map((g) => { if (g.attributes.uv) g.deleteAttribute('uv'); return g; }), matStem, true, true);

  // ---------- batu berlumut, batang tumbang, batu bersimbol tiga gelombang ----------
  { const list = [], ROCKS = Math.round(26 * o.quality);
    for (let n = 0; n < ROCKS; n++) { const s = spot([-30, 30], [4, 64], 0, (x, z) => poolZone(x, z) || (z > 12 && pathD(x, z) < 1.0) || sight(x, z) && Math.abs(x) < 3 && z < 12, 20); if (!s) continue; let g = new THREE.IcosahedronGeometry(1, 5); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = new THREE.BufferGeometry().copy(g);
      const p = g.attributes.position, sd = 1 + rn() * 900 | 0, sc = 0.35 + Math.pow(rn(), 2.0) * 1.5, fl = 0.5 + rn() * 0.35, y0 = heightAt(s[0], s[1]);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 1 + (fbm(x * 1.3 + sd, y * 1.3, z * 1.3, sd, 4) - 0.5) * 0.95; p.setXYZ(i, s[0] + x * d * sc, y0 + y * d * sc * fl - 0.12 * sc, s[1] + z * d * sc); }
      g.computeVertexNormals(); const nrm = g.attributes.normal, cl = new Float32Array(p.count * 3), wet = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) - y0, ny = nrm.getY(i), t = fbm(p.getX(i) * 0.8, y * 0.8, p.getZ(i) * 0.8, sd, 3), moss = clamp((Math.max(ny, 0) * 1.4 + t - 0.62) * 2.4); wet[i] = 0.12; const b = [0.56 + t * 0.12, 0.52 + t * 0.1, 0.57 + t * 0.06], mc = [0.44, 0.60, 0.30]; for (let q = 0; q < 3; q++) cl[i * 3 + q] = mix(b[q], mc[q], moss) * (0.82 + 0.22 * ny); }
      g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('aWet', new THREE.BufferAttribute(wet, 1)); list.push(g); }
    // batang tumbang berlumut di tepi jalur
    { const lz = 36, lx = pathX(lz) - 3.2, L = 5.5, r0 = 0.34, g = new THREE.CylinderGeometry(r0, r0 * 1.12, L, 10, 6, false); g.rotateZ(Math.PI / 2); g.rotateY(0.5); g.translate(lx, heightAt(lx, lz) + r0 * 0.85, lz); g.deleteAttribute('uv'); const p = g.attributes.position, cl = new Float32Array(p.count * 3), wet = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) { const t = fbm(p.getX(i) * 1.2, p.getY(i) * 3, p.getZ(i) * 1.2, 3, 3), up = clamp((p.getY(i) - heightAt(lx, lz)) / (r0 * 1.7)), moss = clamp((up - 0.35) * 2.2 + (t - 0.5)); wet[i] = 0.1; const b = [0.40, 0.33, 0.34], mc = [0.40, 0.58, 0.28]; for (let q = 0; q < 3; q++) cl[i * 3 + q] = mix(b[q], mc[q], moss) * (0.85 + t * 0.3); }
      g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('aWet', new THREE.BufferAttribute(wet, 1)); g.computeVertexNormals(); list.push(g); }
    const g = mergeGeometries(list.map((q) => { if (q.index) q = q.toNonIndexed(); return q; })), mesh = new THREE.Mesh(g, patchRock(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), WF.U)); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'rocks'; group.add(mesh); stats.tris.rocks = countTris(g); }
  // batu bersimbol (tiga gelombang) dekat air terjun: P3-10; papan gambar menempel di muka batu yang menghadap jalur
  const SYM = { x: 5.6, z: 7.4 }; { const sx = SYM.x, sz = SYM.z, y0 = heightAt(sx, sz); let g = new THREE.IcosahedronGeometry(1, 5); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = new THREE.BufferGeometry().copy(g); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = 1 + (fbm(x * 1.1 + 5, y * 1.1, z * 1.1, 21, 4) - 0.5) * 0.35; p.setXYZ(i, sx + x * d * 0.9, y0 + y * d * 0.95 + 0.55, sz + z * d * 0.7); }
    g.computeVertexNormals(); const cl = new Float32Array(p.count * 3), wet = new Float32Array(p.count), nrm = g.attributes.normal; for (let i = 0; i < p.count; i++) { const ny = nrm.getY(i), t = fbm(p.getX(i), p.getY(i), p.getZ(i), 4, 3), moss = clamp(Math.max(ny, 0) * 1.3 + t - 0.9) * 0.9; wet[i] = 0.2; const b = [0.58, 0.55, 0.60], mc = [0.45, 0.60, 0.32]; for (let q = 0; q < 3; q++) cl[i * 3 + q] = mix(b[q], mc[q], moss) * (0.8 + 0.2 * ny); }
    g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('aWet', new THREE.BufferAttribute(wet, 1));
    const mesh = new THREE.Mesh(g, patchRock(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }), WF.U)); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'symbolStone'; group.add(mesh);
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshStandardMaterial({ map: texSymbol(), transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }));
    decal.position.set(sx - 0.55, y0 + 0.78, sz + 0.62); decal.rotation.y = -0.62; decal.name = 'symbolDecal'; group.add(decal); }

  // ---------- akar menyilang jalur, liana menggantung, akar bergantung di tebing ----------
  { const geos = [], bark = Col('#8a6a50');
    for (let i = 0; i < 7; i++) { const z = 16 + i * 8 + rn() * 4, x0 = pathX(z) - 2.3, x1 = pathX(z) + 2.3, y = (x) => heightAt(x, z);
      geos.push(paint(taperedTube([V3(x0, y(x0) - 0.05, z), V3(mix(x0, x1, 0.3), y(mix(x0, x1, 0.3)) + 0.16, z + 0.2), V3(mix(x0, x1, 0.7), y(mix(x0, x1, 0.7)) + 0.12, z - 0.15), V3(x1, y(x1) - 0.05, z)], 0.085, 0.06, 10, 5), bark, () => 1, () => 0)); }
    const vine = Col('#6f8450');
    for (let i = 0; i < Math.round(36 * o.quality); i++) { const z = 34 + rn() * 38, sd = rn() < 0.5 ? -1 : 1, x = pathX(z) + sd * (0.4 + rn() * 4), top = 7 + rn() * 4, len = 3 + rn() * 5, pts = []; for (let k = 0; k <= 5; k++) { const t = k / 5; pts.push(V3(x + Math.sin(t * 3 + i) * 0.25, heightAt(x, z) + top - len * t, z + Math.cos(t * 2.4 + i) * 0.2)); }
      const g = taperedTube(pts, 0.04, 0.02, 8, 4), n = g.attributes.position.count, sw = new Float32Array(n), cl = new Float32Array(n * 3); for (let v = 0; v < n; v++) { const t = Math.floor(v / 4) / 8; sw[v] = t * 1.4; cl[v * 3] = vine.r; cl[v * 3 + 1] = vine.g; cl[v * 3 + 2] = vine.b; } g.setAttribute('aSway', new THREE.BufferAttribute(sw, 1)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); geos.push(g);
      for (let q = 0; q < 3; q++) { const pp = pts[1 + q + (rn() * 2 | 0)], sz = 0.14 + rn() * 0.1, a = rn() * 6.283; KEL.add(pp.clone(), V3(Math.cos(a) * sz, 0, Math.sin(a) * sz), V3(0, -sz * 1.2, 0), V3(0, 1, 0), leafCol(0.28, 0.5, rn()), 0.9, 1.0, false); } }
    // akar bergantung dari bibir tebing + sulur
    for (let i = 0; i < 26; i++) { const x = (rn() - 0.5) * 36; if (Math.abs(x) < 3.5) continue; const yT = H + 0.4 + rn() * 2.4, len = 2.5 + rn() * 8, pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6, yy = Math.max(yT - len * t, 0.3); pts.push(V3(x + Math.sin(t * 4 + i) * 0.15, yy, WF.wallZ(x, yy) + 0.12 + Math.sin(t * 5 + i * 2) * 0.05)); }
      const g = taperedTube(pts, 0.05, 0.012, 10, 4), n = g.attributes.position.count, sw = new Float32Array(n), cl = new Float32Array(n * 3); for (let v = 0; v < n; v++) { const t = Math.floor(v / 5) / 10; sw[v] = t * 0.9; const c = i % 3 ? bark : vine; cl[v * 3] = c.r; cl[v * 3 + 1] = c.g; cl[v * 3 + 2] = c.b; } g.setAttribute('aSway', new THREE.BufferAttribute(sw, 1)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); geos.push(g); }
    addMesh('lianas', geos, matStem, false, true); }

  // ---------- serasah daun di lantai hutan (kartu kecil rata) ----------
  { const NLT = Math.round(5200 * o.quality), P = [], Nn = [], Cc = [], I = []; let n = 0; const pal = [Col('#b88a4a'), Col('#a8703c'), Col('#8f8a40'), Col('#c9a65a'), Col('#7d6a3a'), Col('#9aa352')];
    for (let i = 0; i < NLT; i++) { const z = 6 + rn() * 76, near = rn() < 0.45, x = near ? pathX(z) + (rn() - 0.5) * 7 : (rn() - 0.5) * 70; if (poolZone(x, z) || (z > 12 && pathD(x, z) < 0.5 && rn() < 0.8)) continue; const y = heightAt(x, z) + 0.025, a = rn() * 6.283, s = 0.07 + rn() * 0.1, c = pal[(rn() * pal.length) | 0].clone().multiplyScalar(0.8 + rn() * 0.4), tx = (rn() - 0.5) * 0.25, tz = (rn() - 0.5) * 0.25;
      const cs = Math.cos(a), sn = Math.sin(a); for (const [qx, qz] of [[-s, -s * 0.6], [s, -s * 0.6], [s, s * 0.6], [-s, s * 0.6]]) { P.push(x + qx * cs - qz * sn, y + tx * qx + tz * qz, z + qx * sn + qz * cs); Nn.push(0, 1, 0); Cc.push(c.r, c.g, c.b); }
      I.push(n, n + 2, n + 1, n, n + 3, n + 2); n += 4; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.name = 'litter'; m.userData.noOutline = true; m.frustumCulled = false; group.add(m); stats.tris.litter = n / 2; }

  // ---------- beringin Tripo (buildBeringin({height: 9})): dua besar di sisi jalur + satu kecil di tepi kolam kiri ----------
  const beringins = [];
  if (o.beringin) { const B = await buildBeringin({ height: o.beringinHeight, wind: 1, tint: '#e4e2cf', lift: 0.9 });
    const put = (g, x, z, yaw, sc) => { g.position.set(x, heightAt(x, z), z); g.rotation.y = yaw; g.scale.setScalar(sc); group.add(g); beringins.push(g); };
    put(B.group, -19.5, 40, 0.6, 1); put(B.group.clone(), 21, 60, 2.2, 1.0); put(B.group.clone(), -22, 9, -0.5, 0.78);
    group.userData.beringinInfo = B.info; group.userData.beringinUpdate = B.update; }

  // ---------- cahaya, langit, kabut ----------
  const sun = new THREE.DirectionalLight('#ffe2c2', 3); sun.castShadow = true; sun.shadow.mapSize.set(o.shadow, o.shadow);
  Object.assign(sun.shadow.camera, { left: -o.shadowR, right: o.shadowR, top: o.shadowR, bottom: -o.shadowR, near: 1, far: 260 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3; sun.shadow.camera.updateProjectionMatrix();
  const hemi = new THREE.HemisphereLight('#b4c0ff', '#9a8aa8', 0.8), rim = new THREE.DirectionalLight('#a9b4ff', 0.8); group.add(sun, sun.target, hemi, rim, rim.target);
  const skyU = { sun: { value: V3(0, 1, 0) }, top: { value: Col('#7f9ae0') }, mid: { value: Col('#c2cbe8') }, low: { value: Col('#eee4e2') }, sunCol: { value: Col('#ffd8a6') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 sun, top, mid, low, sunCol; varying vec3 p; void main(){ float h = clamp(p.y, -.1, 1.); vec3 c = mix(low, mid, smoothstep(0., .16, h)); c = mix(c, top, smoothstep(.14, .8, h));
      float s = max(dot(p, sun), 0.); c += sunCol * (pow(s, 5.) * .16 + pow(s, 120.) * .38); gl_FragColor = vec4(c, 1.); }` }));
  sky.renderOrder = -10; group.add(sky);
  if (o.scene && o.renderer) { const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec3 p; void main(){ float h = p.y; vec3 c = mix(vec3(.50,.44,.50), vec3(.92,.80,.70), smoothstep(-.3, .05, h)); c = mix(c, vec3(.52,.62,.88), smoothstep(.1, .8, h)); c += vec3(1.,.82,.6) * pow(max(dot(p, normalize(vec3(0.,.3,1.))), 0.), 30.) * 1.2; gl_FragColor = vec4(c, 1.); }' })));
    const pm = new THREE.PMREMGenerator(o.renderer); o.scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose(); if (!o.scene.fog) o.scene.fog = new THREE.Fog('#cdd3ee', 4, 60); }

  // ---------- berkas cahaya (searah matahari, mengikuti jam), kabut berlapis di hutan, serbuk cahaya / kunang-kunang, daun jatuh ----------
  const shaftU = { uT: U.uT, uTex: { value: WF.U.uTex.value }, uInt: { value: 0.1 }, uCol: { value: Col('#ffdcaa') } };
  const shaftMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: shaftU,
    vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: `uniform sampler2D uTex; uniform float uT, uInt; uniform vec3 uCol; varying vec2 vUv; varying vec3 vW;
      void main(){ float ac = abs(vUv.x - .5) * 2., b = exp(-ac * ac * 3.) * smoothstep(0., .15, vUv.y) * smoothstep(1., .55, vUv.y); float lf = .4 + .6 * texture(uTex, vec2(vUv.x * 2. + vW.x * .05, vUv.y * 1.5 + vW.z * .03 - uT * .03)).r;
        float d = length(cameraPosition - vW), nd = smoothstep(1.5, 5., d) * (1. - smoothstep(34., 70., d)); gl_FragColor = vec4(uCol * b * lf * uInt * nd, 1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
  const shafts = [], SHN = Math.round(16 * o.quality), SHLEN = 26, shaftGroup = new THREE.Group(); shaftGroup.name = 'shafts'; const shaftG = [];
  for (let i = 0; i < SHN; i++) { const gz = 6 + rn() * 58, gx = pathX(gz) + (rn() - 0.5) * 26, w = 0.8 + rn() * 1.9, h = new THREE.Group(); const geo = new THREE.PlaneGeometry(w, SHLEN);
    for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(geo, shaftMat); m.rotation.y = k * Math.PI / 2; m.frustumCulled = false; m.renderOrder = 5; h.add(m); } shaftGroup.add(h); shafts.push(h); shaftG.push(V3(gx, 1 + rn() * 3, gz)); }
  group.add(shaftGroup);
  // sprite dunia (kabut hutan) dan serbuk: shader sendiri, murni fungsi t
  const mistU = { uT: U.uT, uTex: WF.U.uTex, uCol: { value: Col('#e0e0f0') }, uAmt: { value: 1 }, uBack: { value: 0 }, uSunCol: U.uSunCol };
  { const n = Math.round(70 * o.quality), base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv); g.instanceCount = n;
    const a = new Float32Array(n * 4), r = rng(o.seed + 77); for (let i = 0; i < a.length; i++) a[i] = r(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: mistU,
      vertexShader: `uniform float uT; attribute vec4 aS; varying vec2 vUv; varying float vA, vD, vSeed;
        void main(){ float z = 4. + aS.y * 78., x = ${'${PX}'}(z) + (aS.x - .5) * 44.; float y = .5 + aS.z * 3.2 + sin(uT * .13 + aS.w * 20.) * .2; x += sin(uT * .09 + aS.w * 31.) * 1.2; float sz = 5. + aS.w * 7.; vec3 c = vec3(x, y, z); vec4 mv = modelViewMatrix * vec4(c, 1.); vD = -mv.z; vSeed = aS.x; vA = smoothstep(.5, 4., vD) * (1. - smoothstep(40., 74., vD)) * (.55 + .45 * sin(uT * .11 + aS.x * 30.)); vUv = uv; mv.xy += position.xy * sz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uAmt, uBack; uniform vec3 uCol, uSunCol; varying vec2 vUv; varying float vA, vD, vSeed;
        void main(){ vec2 q = vUv * 2. - 1.; float r = length(q), n = texture(uTex, vUv * .5 + vSeed * 7.).r; float a = exp(-r * r * (2.4 + n * 1.2)) * smoothstep(1., .85, r) * vA * uAmt * .085; vec3 c = uCol + uSunCol * uBack * .55;
          gl_FragColor = vec4(c, a); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
    m.vertexShader = m.vertexShader; // eslint-disable-line
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3.5; mesh.name = 'forestMist'; group.add(mesh); stats.tris.forestMist = 2 * n; var mistMesh = mesh; }
  const moteU = { uT: U.uT, uCtr: { value: V3() }, uBox: { value: V3(26, 8, 34) }, uAmt: { value: 1 }, uCol: { value: Col('#ffe2b0') }, uPx: { value: 1 } };
  { const n = Math.round(420 * o.quality), base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv); g.instanceCount = n;
    const a = new Float32Array(n * 4), r = rng(o.seed + 99); for (let i = 0; i < a.length; i++) a[i] = r(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: moteU,
      vertexShader: `uniform float uT; uniform vec3 uCtr, uBox; attribute vec4 aS; varying vec2 vUv; varying float vA;
        void main(){ vec3 base = aS.xyz * uBox; vec3 dr = vec3(sin(uT * .31 + aS.w * 40.) * .9, sin(uT * .23 + aS.w * 17.) * .5 + uT * .02 * (aS.w - .5), cos(uT * .27 + aS.w * 29.) * .9); vec3 p = base + dr; p = uCtr + (mod(p - uCtr + .5 * uBox, uBox) - .5 * uBox);
          float big = step(.93, aS.z), tw = .5 + .5 * sin(uT * (.8 + aS.w * 1.3) + aS.w * 60.); float sz = mix(.016 + aS.w * .02, .075 + aS.w * .04, big); vec4 mv = modelViewMatrix * vec4(p, 1.); float d = -mv.z;
          vA = (.25 + .75 * tw) * smoothstep(.8, 3., d) * (1. - smoothstep(14., 24., d)) * (1. + big * .8); vUv = uv; mv.xy += position.xy * sz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uAmt; uniform vec3 uCol; varying vec2 vUv; varying float vA; void main(){ vec2 q = vUv * 2. - 1.; float r = dot(q, q); float a = exp(-r * 4.5) * smoothstep(1., .6, r) * vA * uAmt;
          gl_FragColor = vec4(uCol * a, 1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 8; mesh.name = 'motes'; group.add(mesh); stats.tris.motes = 2 * n; var moteMesh = mesh; }
  // daun jatuh pelan (kartu kecil berputar di dalam kotak di sekitar kamera)
  const fallU = { uT: U.uT, uCtr: { value: V3() }, uBox: { value: V3(22, 9, 30) }, uAmt: { value: 1 }, uLight: { value: Col('#fff0dc') } };
  { const n = Math.round(24 * o.quality), base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv); g.instanceCount = n;
    const a = new Float32Array(n * 4), r = rng(o.seed + 123); for (let i = 0; i < a.length; i++) a[i] = r(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: fallU,
      vertexShader: `uniform float uT; uniform vec3 uCtr, uBox; attribute vec4 aS; varying vec2 vUv; varying vec3 vC; varying float vA;
        void main(){ float life = 22. + aS.w * 16., ph = fract(aS.y + uT / life); vec3 p = vec3(aS.x * uBox.x, (1. - ph) * uBox.y, aS.z * uBox.z); p.x += sin(uT * .55 + aS.w * 40.) * .7; p.z += cos(uT * .43 + aS.w * 23.) * .6;
          p.xz = uCtr.xz + (mod(p.xz - uCtr.xz + .5 * uBox.xz, uBox.xz) - .5 * uBox.xz); p.y += .3; float ang = uT * (.5 + aS.w) + aS.z * 20., c = cos(ang), s = sin(ang); vec2 q = position.xy * vec2(1., .55 + .45 * abs(cos(uT * .8 + aS.x * 30.)));
          vec4 mv = modelViewMatrix * vec4(p, 1.); float d = -mv.z; mv.xy += vec2(q.x * c - q.y * s, q.x * s + q.y * c) * .13; vA = smoothstep(1., 3., d) * (1. - smoothstep(16., 26., d)) * smoothstep(0., .06, ph) * (1. - smoothstep(.94, 1., ph));
          float k = aS.w; vC = mix(mix(vec3(.62, .55, .22), vec3(.70, .44, .20), step(.5, k)), vec3(.46, .56, .22), step(.8, k)); vUv = uv; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uLight; varying vec2 vUv; varying vec3 vC; varying float vA; void main(){ vec2 q = vUv * 2. - 1.; float r = dot(q, q); float a = smoothstep(1., .75, r) * vA; if (a < .05) discard; gl_FragColor = vec4(vC * uLight * .8, a * .95); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 7; mesh.name = 'fallingLeaves'; group.add(mesh); stats.tris.fallingLeaves = 2 * n; var fallMesh = mesh; }
  // pathX untuk shader kabut: diganti string polinom (jalur dihitung di shader dengan rumus yang sama)
  mistMesh.material.vertexShader = mistMesh.material.vertexShader.replace('${PX}', 'pathX');
  mistMesh.material.vertexShader = 'float pathX(float z){ return (3.4 * sin(z * .075 + .6) + 1.6 * sin(z * .17 + 2.0)) * smoothstep(10., 30., z); }\n' + mistMesh.material.vertexShader;

  // ---------- kendali per frame ----------
  const _f = V3(), _v = V3(), _t = V3(), _qa = new THREE.Quaternion(), UP = V3(0, 1, 0);
  const grade = { warm: new THREE.Color(), shLift: new THREE.Color(), sat: 0.8, hk: 0.5 };
  function update(t, camera, focus) {
    const T = timeOfDay(t, o.keys), sd = T.sunDir; U.uT.value = t; if (group.userData.beringinUpdate) group.userData.beringinUpdate(t);
    camera.updateMatrixWorld(); camera.getWorldPosition(_v); camera.getWorldDirection(_f);
    // matahari + bayangan (kotak bayangan mengikuti titik pandang, dibulatkan 0,5 m)
    const fc = focus ? _t.copy(focus) : _t.copy(_v).addScaledVector(_f, 12); fc.set(Math.round(fc.x * 2) / 2, Math.round(Math.max(fc.y, 0) * 2) / 2, Math.round(fc.z * 2) / 2);
    sun.target.position.copy(fc); sun.position.copy(fc).addScaledVector(sd, 110); sun.target.updateMatrixWorld(); sun.color.copy(T.sunCol); sun.intensity = T.sunI; sun.shadow.intensity = LOOK_HY_ON() ? HY.shadowI : LOOK_K2_ON() ? mix(1, K2.shadowI, T.k2 || 0) : 1;
    hemi.color.copy(T.hemiSky); hemi.groundColor.copy(T.hemiGnd); hemi.intensity = T.hemiI; if (o.scene) { o.scene.environmentIntensity = T.env; o.scene.environmentRotation.set(0, T.az * DEG, 0); }
    // rim dingin mengikuti kamera (di belakang subjek, dari sisi kamera)
    { const dir = _v.set(_f.x, 0, _f.z).normalize(), side = V3(-dir.z, 0, dir.x); rim.position.copy(fc).addScaledVector(dir, 7).addScaledVector(side, 2.2).add(V3(0, 4.5, 0)); rim.target.position.copy(fc); rim.target.updateMatrixWorld(); rim.color.copy(T.rim); rim.intensity = T.rimI; camera.getWorldPosition(_v); }
    // kabut + langit
    if (o.scene && o.scene.fog) { o.scene.fog.color.copy(T.fogCol); o.scene.fog.near = T.fogNear; o.scene.fog.far = T.fogFar; }
    skyU.sun.value.copy(sd); skyU.top.value.copy(T.skyTop); skyU.mid.value.copy(T.skyMid); skyU.low.value.copy(T.skyLow); skyU.sunCol.value.copy(T.sunCol); sky.position.copy(_v);
    // air terjun: matahari, kabut, tirai menyala, percikan berkilau
    const sf = T.sunI / 3.4; U.uSunCol.value.copy(T.sunCol).multiplyScalar(0.9 * sf); WF.U.uSunCol.value.copy(U.uSunCol.value); WF.SH.uSkyCol.value.copy(T.skyMid).lerp(T.hemiSky, 0.5); WF.setSun(sd); WF.parts.pool.material.uniforms.uRefl.value = 0.28; WF.U.uGlow.value = T.glow * 0.8; WF.U.uGlint.value = 0.15 + 0.85 * T.glow;
    WF.parts.glint.material.uniforms.uAlpha.value = 0.05 + 0.95 * T.glow; WF.parts.spray.material.uniforms.uAlpha.value = 0.4 + 0.2 * T.glow; for (const k of ['mist', 'mistLow', 'mistHigh']) WF.parts[k].material.uniforms.uCol.value.copy(T.fogCol).lerp(Col('#ffffff'), 0.25);
    WF.parts.mistLow.material.uniforms.uAlpha.value = 0.04 + 0.05 * T.mist; WF.parts.mistHigh.material.uniforms.uAlpha.value = 0.015 + 0.025 * T.mist; WF.update(t, camera);
    // daun
    U.uSunV.value.copy(sd).transformDirection(camera.matrixWorldInverse);
    // berkas cahaya: searah sinar, intensitas dari jam
    shaftU.uInt.value = 0.085 * T.shafts; shaftU.uCol.value.copy(T.sunCol).lerp(Col('#ffffff'), 0.1); shaftGroup.visible = T.shafts > 0.02;
    _qa.setFromUnitVectors(UP, sd); for (let i = 0; i < shafts.length; i++) { shafts[i].quaternion.copy(_qa); shafts[i].position.copy(shaftG[i]).addScaledVector(sd, SHLEN * 0.28); }
    // kabut hutan + serbuk + daun jatuh
    mistU.uCol.value.copy(T.fogCol).lerp(Col('#ffffff'), 0.2); mistU.uAmt.value = 0.25 + 0.7 * T.mist; { const back = Math.pow(Math.max(_f.dot(sd), 0), 3); mistU.uBack.value = back; }
    moteU.uCtr.value.set(_v.x + _f.x * 8, 2.6, _v.z + _f.z * 8); moteU.uAmt.value = 0.25 + 0.75 * T.motes; moteU.uCol.value.copy(T.sunCol).lerp(Col('#ffffff'), 0.3);
    fallU.uCtr.value.set(_v.x + _f.x * 8, 0, _v.z + _f.z * 8); fallU.uLight.value.copy(T.sunCol).lerp(T.hemiSky, 0.5);
    grade.warm.copy(T.warm); grade.shLift.copy(T.shLift); grade.sat = T.sat; grade.hk = T.hk; T.grade = grade; return T; }

  // GTAOPass/BokehPass menggambar ulang dengan material depth/normal: kartu daun (alphaTest di material asli) dan semua yang transparan harus disembunyikan selama pass itu
  const hide = [...cardMeshes, mistMesh, moteMesh, fallMesh, shaftGroup, sky].filter(Boolean), vis0 = new Map();
  const setTransparentVisible = (v) => { WF.setTransparentVisible(v); for (const m of hide) { if (!v) { vis0.set(m, m.visible); m.visible = false; } else m.visible = vis0.has(m) ? vis0.get(m) : true; } };
  const total = () => Object.values(stats.tris).reduce((a, b) => a + b, 0) + WF.stats().total + beringins.length * 139974;
  return { group, update, WF, timeOfDay: (t) => timeOfDay(t, o.keys), heightAt, pathX, setTransparentVisible, stats: () => ({ forest: stats.tris, wf: WF.stats().tris, total: total() }), parts: { trunks: group.getObjectByName('trunks'), beringins }, symbolStone: SYM, gateZ: GZ, sun, hemi, rim, scene: o.scene };
}
export const buildForestWaterfall = buildForest;   // nama API resmi untuk scene Part 3 (lihat docs/EP4_ASET_RENCANA.md bagian API hutan)
