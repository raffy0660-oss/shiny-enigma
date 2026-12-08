// gjcam.js — gerak kamera GajeLu sebagai FUNGSI MURNI dari t (deterministik, tanpa Math.random).
// Parameter default = hasil ukur 34 video referensi (analisa_ref/kamera/_agregat.json, _katalog.json;
// resep: docs/BRIEF_ANALIS/resep-kamera-ep4.md). Satuan:
//   zoom  = faktor skala gambar (1.15 = isi membesar 15 %); pada mode 'fov' diterapkan ke FOV, mode 'dolly' ke jarak.
//   pan/tilt = % lebar/tinggi frame (dikonversi ke derajat lewat FOV saat itu), roll = derajat.
// Pola pakai (renderer memanggil window.frame(t)):
//   import * as GC from './gjcam.js';
//   const base = { pos:[0,1.4,4], tgt:[0,1.1,0], fov:35 };
//   const st = GC.compose(base, t, [ GC.push({t0:2,t1:6,to:1.12}), GC.handheld({amp:0.12}) ]);
//   GC.apply(camera, st);  dof.uniforms.focus.value = st.focus ?? dof.uniforms.focus.value;
// Setiap layer = fungsi (state, t) -> state baru. Urutan: posisi/target (dolly, arc, track) -> arah (pan/tilt) -> zoom -> getar.
import * as THREE from 'three';

// ---------- easing (u in 0..1) ----------
const cl = (x) => Math.max(0, Math.min(1, x));
export const EASE = {
  linear: (u) => u,
  sineInOut: (u) => 0.5 - 0.5 * Math.cos(Math.PI * u),
  cubicInOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  quintInOut: (u) => (u < 0.5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2),
  smoother: (u) => u * u * u * (u * (u * 6 - 15) + 10),
  cubicOut: (u) => 1 - Math.pow(1 - u, 3),
  expoOut: (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)),
  quadIn: (u) => u * u,
  sineIn: (u) => 1 - Math.cos((Math.PI * u) / 2),
  // kurva "power in-out" berparameter: p=1 linear, p=2 quad, p=3 cubic (dipakai hasil fit: EASE.pow(p))
  pow: (p) => (u) => (u < 0.5 ? Math.pow(2 * u, p) / 2 : 1 - Math.pow(2 - 2 * u, p) / 2),
  // asimetris: percepat dengan pangkat a, perlambat dengan pangkat b (fit Kacaurus: masuk pelan, tiba lebih pelan)
  asym: (a, b) => (u) => { const k = a / (a + b); return u < k ? k * Math.pow(u / k, a) : 1 - (1 - k) * Math.pow((1 - u) / (1 - k), b); },
};
const ez = (e) => (typeof e === 'function' ? e : EASE[e] || EASE.sineInOut);
export const prog = (t, t0, t1, e = 'sineInOut') => ez(e)(cl((t - t0) / Math.max(1e-6, t1 - t0)));

// ---------- noise deterministik (jumlah sinus dengan fase dari seed) ----------
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function noise1(t, seed = 0, freqs = [0.31, 0.53, 0.87, 1.41], amps = [1, 0.6, 0.35, 0.2]) {
  let v = 0, a = 0;
  for (let i = 0; i < freqs.length; i++) { v += amps[i] * Math.sin(2 * Math.PI * freqs[i] * t + 6.2832 * hash(seed * 13.7 + i)); a += amps[i] * amps[i]; }
  return v / Math.sqrt(a / 2); // rms ~ 1/sqrt2 * ... -> dinormalisasi ke rms ~1
}

// ---------- state ----------
const V3 = (a) => (a && a.isVector3 ? a.clone() : new THREE.Vector3(...a));
export function state(base) {
  return { pos: V3(base.pos), tgt: V3(base.tgt), fov: base.fov ?? 35, roll: base.roll ?? 0, zoom: 1, yaw: 0, pitch: 0,
    focus: base.focus ?? null, aspect: base.aspect ?? 9 / 16, mode: base.mode ?? 'fov' };
}
export function compose(base, t, layers = []) { let s = state(base); for (const L of layers) if (L) s = L(s, t) || s; return s; }

// % layar -> derajat, memakai FOV vertikal sekarang
const vfovRad = (s) => THREE.MathUtils.degToRad(s.fov);
const hfovRad = (s) => 2 * Math.atan(Math.tan(vfovRad(s) / 2) * s.aspect);
export const pctW2deg = (s, p) => THREE.MathUtils.radToDeg(Math.atan((p / 100) * 2 * Math.tan(hfovRad(s) / 2)));
export const pctH2deg = (s, p) => THREE.MathUtils.radToDeg(Math.atan((p / 100) * 2 * Math.tan(vfovRad(s) / 2)));

export function apply(cam, s) {
  // zoom: mode fov -> perkecil FOV; mode dolly -> maju ke target (jarak/zoom)
  let pos = s.pos.clone(); const tgt = s.tgt.clone(); let fov = s.fov;
  if (s.mode === 'dolly') { const d = pos.clone().sub(tgt); pos = tgt.clone().add(d.multiplyScalar(1 / s.zoom)); }
  else fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) / s.zoom));
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(tgt);
  if (s.yaw) cam.rotateY(THREE.MathUtils.degToRad(s.yaw));
  if (s.pitch) cam.rotateX(THREE.MathUtils.degToRad(s.pitch));
  if (s.roll) cam.rotateZ(THREE.MathUtils.degToRad(s.roll));
  cam.fov = fov; cam.updateProjectionMatrix();
  return cam;
}

// ---------- layer gerak ----------
// PUSH-IN / PULL-OUT pelan. Default = median Kacaurus: total 1.10 dalam durasi shot, ~3-5 %/s, sineInOut.
export const push = ({ t0, t1, from = 1, to = 1.1, ease = 'sineInOut', mode } = {}) => (s, t) => {
  const u = prog(t, t0, t1, ease); s.zoom *= from * Math.pow(to / from, u); if (mode) s.mode = mode; return s;
};
// SNAP-ZOOM / zoom punchline: cepat, expo-out (0.15-0.35 s), lalu tahan.
export const snapZoom = ({ t0, dur = 0.25, to = 1.35, ease = 'expoOut' } = {}) => push({ t0, t1: t0 + dur, to, ease });
// KICK: kamera diam lalu "tendang" singkat (zoom naik lalu kembali sebagian, teredam). amp = zoom tambahan puncak.
export const kick = ({ t0, amp = 0.06, hold = 0.6, decay = 6, keep = 0.5 } = {}) => (s, t) => {
  if (t < t0) return s; const x = t - t0;
  const rise = 1 - Math.exp(-x / 0.05); const fall = keep + (1 - keep) * Math.exp(-Math.max(0, x - 0.08) * decay / Math.max(0.2, hold));
  s.zoom *= 1 + amp * rise * fall; return s;
};
// PAN / TILT (rotasi kamera di tempat), dalam % frame total.
export const pan = ({ t0, t1, pct = 10, ease = 'sineInOut' } = {}) => (s, t) => { s.yaw -= pctW2deg(s, pct * prog(t, t0, t1, ease)); return s; };
export const tilt = ({ t0, t1, pct = 10, ease = 'sineInOut' } = {}) => (s, t) => { s.pitch += pctH2deg(s, pct * prog(t, t0, t1, ease)); return s; };
// ROLL / dutch (derajat).
export const roll = ({ t0, t1, deg = 2, ease = 'sineInOut' } = {}) => (s, t) => { s.roll += deg * prog(t, t0, t1, ease); return s; };
// DOLLY / TRUCK / BOOM: geser posisi kamera DAN target bersama (parallax nyata). d = [x,y,z] meter dalam ruang kamera
// (x = kanan/truck, y = atas/boom-crane, z = maju/dolly).
export const move = ({ t0, t1, d = [0, 0, -1], ease = 'sineInOut', aimFixed = false } = {}) => (s, t) => {
  const u = prog(t, t0, t1, ease);
  const fwd = s.tgt.clone().sub(s.pos).normalize(); const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd);
  const off = right.multiplyScalar(d[0] * u).add(up.multiplyScalar(d[1] * u)).add(fwd.multiplyScalar(-d[2] * u));
  s.pos.add(off); if (!aimFixed) s.tgt.add(off); return s;
};
export const dolly = (o) => move({ ...o, d: [0, 0, -(o.dist ?? 1)] });
export const truck = (o) => move({ ...o, d: [o.dist ?? 0.5, 0, 0] });
export const crane = (o) => move({ ...o, d: [0, o.dist ?? 0.5, 0], aimFixed: o.aimFixed ?? true });
// ARC / ORBIT mengelilingi pusat (meter, derajat). Radius & tinggi tetap; kamera selalu memandang center.
export const arc = ({ t0, t1, center, a0 = 0, a1 = 20, radius, height, ease = 'sineInOut' } = {}) => (s, t) => {
  const c = V3(center ?? s.tgt); const rel = s.pos.clone().sub(c);
  const r = radius ?? Math.hypot(rel.x, rel.z); const h = height ?? rel.y; const base = Math.atan2(rel.x, rel.z);
  const a = base + THREE.MathUtils.degToRad(a0 + (a1 - a0) * prog(t, t0, t1, ease));
  s.pos.set(c.x + r * Math.sin(a), c.y + h, c.z + r * Math.cos(a)); s.tgt.copy(c); return s;
};
// DRIFT: geser sangat pelan linear (tidak pernah beku), pct/s.
export const drift = ({ t0 = 0, panPct_s = 0.6, tiltPct_s = 0, zoomPct_s = 0.5 } = {}) => (s, t) => {
  const x = Math.max(0, t - t0); s.yaw -= pctW2deg(s, panPct_s * x); s.pitch += pctH2deg(s, tiltPct_s * x); s.zoom *= Math.exp(zoomPct_s / 100 * x); return s;
};
// SETTLE setelah potongan: shot dibuka dengan sisa gerak kecil yang melambat (ease-out) — terukur di Kacaurus.
export const settle = ({ t0, dur = 0.4, panPct = 4, tiltPct = 0, zoom = 1 } = {}) => (s, t) => {
  const r = 1 - prog(t, t0, t0 + dur, 'cubicOut'); s.yaw -= pctW2deg(s, -panPct * r); s.pitch += pctH2deg(s, -tiltPct * r); s.zoom *= Math.pow(zoom, r); return s;
};
// HANDHELD sway: jumlah sinus deterministik. amp = rms % layar, freq = skala frekuensi (1 = 0.3-1.4 Hz).
// Ukur: Kacaurus nyaris tanpa goyang — rms 0,05 % (wide) .. 0,11 % (close-up) .. 0,19 % (OTS); dasar estimator 0,006 %.
// Uji tertutup: amp 0,2 -> terukur 0,107, jadi amp 0,1 ~ 0,05 % (wide K), amp 0,35 ~ 0,19 % (OTS K).
export const handheld = ({ amp = 0.1, rollDeg = 0.03, freq = 1, seed = 1, t0 = -1e9, t1 = 1e9 } = {}) => (s, t) => {
  if (t < t0 || t > t1) return s; const f = (k) => noise1(t * freq, seed + k);
  s.yaw -= pctW2deg(s, amp * f(0)); s.pitch += pctH2deg(s, amp * f(1)); s.roll += rollDeg * f(2); return s;
};
// SHAKE benturan: getar teredam (Hz < 6 agar aman Nyquist 24 fps), amp % layar.
export const impact = ({ t0, amp = 1.5, hz = 5, decay = 7, rollDeg = 0.6, seed = 3 } = {}) => (s, t) => {
  if (t < t0) return s; const x = t - t0; const env = Math.exp(-decay * x); if (env < 0.003) return s;
  const ph = 6.2832 * hash(seed);
  s.yaw -= pctW2deg(s, amp * env * Math.sin(2 * Math.PI * hz * x + ph));
  s.pitch += pctH2deg(s, amp * 0.7 * env * Math.sin(2 * Math.PI * hz * 0.83 * x + ph * 1.7));
  s.roll += rollDeg * env * Math.sin(2 * Math.PI * hz * 0.6 * x); return s;
};
// JOLT / sentak aksen (ciri Kacaurus, 15/16 video, 2,4/menit): kamera melompat cepat ke framing baru dengan pantulan kecil.
// Respons pegas teredam: x(t) = A (1 - e^{-k t} (cos w t + k/w sin w t)), w = 2 pi f. Fit K: f ~1,5-2,5 Hz, k 6-8 /s,
// geser median 2,5 % (p75 6,8 %), zoom median 5,9 %. Contoh c3ca6f3f 90,8 s ("GENGSI"): geser 12 %, f 2,5 Hz, k 8.
export const jolt = ({ t0, panPct = 0, tiltPct = 0, zoom = 1.06, f = 2.0, k = 7 } = {}) => (s, t) => {
  if (t < t0) return s; const x = t - t0, w = 2 * Math.PI * f;
  const r = 1 - Math.exp(-k * x) * (Math.cos(w * x) + (k / w) * Math.sin(w * x));
  s.yaw -= pctW2deg(s, panPct * r); s.pitch += pctH2deg(s, tiltPct * r); s.zoom *= Math.pow(zoom, r); return s;
};
// RACK FOCUS: jarak fokus berpindah d0 -> d1 (meter) — pasang ke dof.uniforms.focus.
export const rackFocus = ({ t0, t1, d0, d1, ease = 'cubicInOut' } = {}) => (s, t) => { s.focus = d0 + (d1 - d0) * prog(t, t0, t1, ease); return s; };
// TRACK: ikut target bergerak (fungsi posisi p(t) -> [x,y,z]) dengan lag (s) dan lead (s). Murni: tidak ada state antar frame.
// Lag ditiru dengan rata-rata berbobot eksponensial p(t - k*dt) (pendekatan analitik kamera teredam).
export const track = ({ target, offset = [0, 1.2, 3.5], aimY = 1.0, lag = 0.35, lead = 0, n = 12, followPos = true } = {}) => (s, t) => {
  const P = (x) => V3(target(x)); let acc = new THREE.Vector3(), w = 0;
  for (let k = 0; k < n; k++) { const dt = (lag * 3 * k) / n; const wk = Math.exp(-(dt / Math.max(1e-3, lag))); acc.add(P(t - dt + lead).multiplyScalar(wk)); w += wk; }
  acc.multiplyScalar(1 / w);
  s.tgt.set(acc.x, acc.y + aimY, acc.z); if (followPos) s.pos.set(acc.x + offset[0], acc.y + offset[1], acc.z + offset[2]); return s;
};
// WHIP (hanya untuk perbandingan; Irav TIDAK suka whip + woosh — jangan dipakai di episode).
export const whip = ({ t0, dur = 0.2, pct = 100 } = {}) => pan({ t0, t1: t0 + dur, pct, ease: 'cubicInOut' });

// ---------- shot helper: rangkaian keyframe sederhana per shot ----------
// shots: [{t0, t1, base, layers:[...]}]; mengembalikan state shot aktif (shot terakhir dengan t0 <= t; tanpa celah).
export function shotAt(shots, t) { let a = shots[0]; for (const s of shots) if (s.t0 <= t) a = s; return a; }
export function stateAt(shots, t) { const sh = shotAt(shots, t); return compose(sh.base, t, sh.layers || []); }

// ---------- resep cepat dari pengukuran (lihat resep-kamera-ep4.md §Resep) ----------
export const RESEP = {
  // bicara: diam dulu ~1/3 shot, lalu push pelan sampai akhir (Kacaurus median ~3-5 %/s)
  // K: push dari 0,1 s, +7 % dalam 2,5 s (sineInOut). Irav: diam dulu ±2 kata (0,8 s) lalu push JELAS sampai 1,15 (≤ 6 %/s puncak).
  bicara: (t0, t1, to = 1.15) => [push({ t0: t0 + Math.min(0.8, (t1 - t0) / 3), t1, to, ease: EASE.asym(2, 1.6) })],
  bicara_k: (t0, t1) => [push({ t0: t0 + 0.1, t1: t1 - 0.13, to: 1.072, ease: 'sineInOut' })],   // persis median K
  reaksi: (t0, t1) => [push({ t0, t1, to: 1.04, ease: 'linear' })],
  punchline: (t0) => [snapZoom({ t0, dur: 0.44, to: 1.25, ease: 'sineInOut' })],            // K snap-zoom median: +24,6 % dalam 0,44 s
  aksen: (t0) => [jolt({ t0, zoom: 1.06, f: 2, k: 7 })],                                      // sentak kecil pada kata tegas
  reaksi_kick: (t0) => [push({ t0, t1: t0 + 0.95, to: 1.32, ease: 'sineInOut' })],              // diam lama lalu push +32 % (K median)
  reveal_mundur: (t0) => [push({ t0, t1: t0 + 1.36, to: 0.5, ease: 'sineInOut', mode: 'dolly' })], // pull-out cepat K: terukur -40 %
  benturan: (t0) => [impact({ t0, amp: 1.5, hz: 5, decay: 7 })],
  hook: (t0, t1) => [push({ t0, t1, to: 1.25, ease: 'sineInOut' })],
};
