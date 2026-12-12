/* ================= STUDIO ENGINE: EP1 "10 Detik" =================
   renderAt(t) -> deterministik: semua (kamera, cahaya, prop, subtitle) fungsi dari waktu t (detik). */
const WORDS = __WORDS__;
const VOENV = __VOENV__;
const DUR = 70.5;
// Jendela DIALOG (R:) — di luar ini = NARASI, mulut Rafi WAJIB diem.
const DIALOG = [[3.955, 6.040], [19.040, 20.495], [27.305, 29.100], [37.850, 39.945], [54.345, 55.520], [67.180, 68.495]];
const inDialog = t => DIALOG.some(([a, b]) => t >= a - .05 && t < b + .1);
let dirty = true;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const EASE = {
  lin: k => k, io: k => k * k * (3 - 2 * k), out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k,
  io5: k => k < .5 ? 16 * k ** 5 : 1 - Math.pow(-2 * k + 2, 5) / 2, back: k => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
};
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise1 = (x) => { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), f * f * (3 - 2 * f)) * 2 - 1; };
const word = (s, from = 0) => WORDS.find(w => w.t0 >= from && w.w.toLowerCase().replace(/[^a-z]/g, '') === s);
const T = (s, from) => { const w = word(s, from); if (!w) throw new Error('kata tak ketemu: ' + s); return w.t0; };

/* ---------- character geometry numbers ---------- */
const charBB = (() => { charGeo.computeBoundingBox(); return charGeo.boundingBox.clone(); })();
const CH = charBB.max.y - charBB.min.y;       // world height of the whole picture
const HEADY = charBB.max.y - 0.146 * CH * 1.0; // eye-line-ish
const svgLocal = (x, y) => new THREE.Vector3(charBB.min.x + x / 600 * (charBB.max.x - charBB.min.x), charBB.max.y - y / 1300 * CH, 0);
const HEADP = new Set(['face', 'hair', 'headback', 'featL', 'featR', 'featC', 'earL', 'earR', 'skull', 'ear', 'feat']);

/* ---------- lights: presets ---------- */
let HEMI; scene.traverse(o => { if (o.isHemisphereLight) HEMI = o; });
const WINL = []; scene.traverse(o => { if (o.isPointLight && o.color.getHex() === 0xffb060) WINL.push(o); });
const PANES = []; scene.traverse(o => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.color.getHex() === 0xfbb878) PANES.push(o.material); });
const JARL = new THREE.PointLight(0x5fe8d8, 0, 5, 2); JARL.position.set(0.6, 1.9, -1.1); scene.add(JARL);
const SCRL = new THREE.PointLight(0x6dffe8, 0, 2.5, 2); SCRL.position.set(0.0, 1.5, -1.0); scene.add(SCRL);
const base = { hemi: HEMI.intensity, sun: sun.intensity, rim: rim.intensity, teal: tealFill.intensity, win: WINL.map(l => l.intensity), bnc: bnc.intensity };
const LP = {   //            hemi  sun   rim  teal  win  jar  exp   bloom fogD  fogC       tint
  dark:   { hemi: .10, sun: .10, rim: .55, teal: 3.0, win: .05, jar: 2.2, exp: 1.0, bloom: .60, fog: .060, fc: 0x14101a, tint: [.42, .55, .62], pane: .08 },
  bright: { hemi: 1.0, sun: 2.3, rim: 1.4, teal: 5.0, win: 1.00, jar: 0.8, exp: 1.0, bloom: .30, fog: .012, fc: 0x2a1f2a, tint: [1, 1, 1], pane: 1 },
  warm:   { hemi: .85, sun: 1.9, rim: 1.2, teal: 7.0, win: .90, jar: 1.6, exp: .98, bloom: .34, fog: .014, fc: 0x2a1f2a, tint: [1, .98, .95], pane: .95 },
  teal:   { hemi: .22, sun: .25, rim: .6, teal: 12., win: .12, jar: 7.0, exp: 1.0, bloom: .72, fog: .035, fc: 0x0c1a1c, tint: [.55, .95, .95], pane: .12 },
  tealHi: { hemi: .45, sun: .40, rim: .9, teal: 16., win: .20, jar: 12., exp: 1.05, bloom: .95, fog: .028, fc: 0x0e2426, tint: [.7, 1, 1], pane: .2 },
  smoke:  { hemi: .20, sun: .20, rim: .7, teal: 4.0, win: .12, jar: 3.0, exp: 1.0, bloom: .55, fog: .050, fc: 0x1a1620, tint: [.55, .6, .68], pane: .12 },
  gloom:  { hemi: .35, sun: .60, rim: .8, teal: 5.0, win: .30, jar: 2.2, exp: 1.0, bloom: .45, fog: .035, fc: 0x1c1622, tint: [.7, .72, .78], pane: .3 },
  blast:  { hemi: 2.5, sun: 6.0, rim: 3.0, teal: 20., win: 3.0, jar: 20., exp: 1.4, bloom: 1.4, fog: .010, fc: 0x9affee, tint: [1.6, 1.6, 1.6], pane: 2 },
  blaze:  { hemi: .24, sun: .14, rim: .55, teal: 3.0, win: .08, jar: 1, exp: 1.05, bloom: .62, fog: .038, fc: 0x1c0d08, tint: [.9, .68, .56], pane: .08 },
  red:    { hemi: .3, sun: .4, rim: .5, teal: 5.0, win: .1, jar: 4.0, exp: 1.0, bloom: .7, fog: .04, fc: 0x2a0c10, tint: [.8, .55, .55], pane: .15 },
};
const lpMix = (a, b, k) => { const r = {}; for (const key in a) { if (key === 'tint') r.tint = a.tint.map((v, i) => lerp(v, b.tint[i], k)); else if (key === 'fc') r.fc = new THREE.Color(a.fc).lerp(new THREE.Color(b.fc), k); else r[key] = lerp(a[key], b[key], k); } return r; };
const lp0 = (p) => { const r = { ...p }; r.fc = new THREE.Color(p.fc); return r; };
function applyLight(p, flick = 1) {
  HEMI.intensity = base.hemi * p.hemi * flick; sun.intensity = base.sun / 2.6 * p.sun * flick; rim.intensity = base.rim / 1.4 * p.rim; tealFill.intensity = base.teal / 6 * p.teal;
  bnc.intensity = base.bnc * Math.min(1, p.hemi * 1.2); WINL.forEach((l, i) => l.intensity = base.win[i] * p.win * flick);
  const pc = p.pane * flick; PANES.forEach(m => m.color.setRGB(.98 * pc, .72 * pc, .47 * pc));
  JARL.intensity = p.jar * (TM.level || 0) * 1.0 + (p.jar > 5 ? 0 : 0);
  renderer.toneMappingExposure = p.exp * .95; bloom.strength = p.bloom; bloom.threshold = .95;
  scene.fog.density = p.fog; scene.fog.color.copy(p.fc); scene.background.copy(p.fc).multiplyScalar(.6);
  charMat.color.setRGB(p.tint[0], p.tint[1], p.tint[2]);
  window.__shaft = clamp(p.pane * .9, 0, 1) * flick;
}

/* ---------- camera ---------- */
const camState = { fx: .1, fy: 1.5, fz: 0, d: 6.45, yaw: 7.1, el: .9, fov: 30, roll: 0 };
const KEYS = ['fx', 'fy', 'fz', 'd', 'yaw', 'el', 'fov', 'roll'];
const RAFI = new THREE.Vector3().copy(F);       // where he stands (can move per shot)
const WIDE = { fx: .1, fy: 1.5, fz: 0, d: 6.45, yaw: 7.1, el: .9, fov: 30, roll: 0 };
const HEAD = (o = {}) => ({ fx: RAFI.x, fy: HEADY, fz: RAFI.z, d: 2.1, yaw: 7.3, el: 1, fov: 30, roll: 0, ...o });
const w = (o) => ({ ...WIDE, ...o });
const JAR = [.6, 1.62, -1.58], CLK = [-.12, 1.84, -1.64], LCDP = [0, 1.45, -1.3];

/* ---------- SHOTS (waktu = detik VO) ---------- */
const tw = (s, f) => T(s, f);
const SHOTS = [
  // 1  hook: lab habis meledak, kebakaran, Rafi penuh jelaga
  { a: 0, b: 1.9, L: 'blaze', smoke: .25, ease: 'out', from: HEAD({ d: 4.6, yaw: -22, el: -8, fy: HEADY - .55, roll: 9 }), to: HEAD({ d: 3.3, yaw: -12, el: -3, fy: HEADY - .4, roll: 3 }), shake: [[.0, 1.4, .5], [1.5, .5, .25]] },
  { a: 1.9, b: 3.96, L: 'blaze', smoke: .25, ease: 'io', from: w({ yaw: 24, d: 8.2, el: 15, fy: 1.45, roll: -3 }), to: w({ yaw: 2, d: 5.8, el: 7, fy: 1.5, roll: 0 }), shake: [[2.6, .6, .3]] },
  // 2  "Oke." -> punch-in wajah di "jelasin"
  { a: 3.96, b: 5.9, L: 'blaze', smoke: .25, ease: 'out', from: HEAD({ d: 2.5, yaw: 12, el: 0, roll: -3 }), to: HEAD({ d: 1.15, yaw: 8, el: 1, roll: -6 }), shake: [[3.98, .7, .6], [5.35, .3, .5]] },
  // kartu judul 5.9 – 7.0 (kamera sudah di lab terang)
  // 3  lab terang, establishing orbit + push-in
  { a: 5.9, b: 11.93, L: 'bright', smoke: 0, ease: 'io', from: w({ yaw: -34, d: 7.4, el: 4, fy: 1.45 }), to: w({ yaw: 7, d: 5.0, el: 1.5, fy: 1.5 }) },
  // 4  cairan gak mau diem: insert tabung -> pull
  { a: 11.93, b: 14.57, L: 'bright', ease: 'in', from: HEAD({ fy: 1.95, fx: RAFI.x + .3, d: 1.7, yaw: 14, el: 4, roll: 5 }), to: HEAD({ fy: 1.9, fx: RAFI.x + .3, d: 1.05, yaw: 8, el: 3, roll: 10 }) },
  // 5  inserts meja
  { a: 14.57, b: 16.9, L: 'warm', ease: 'out', R: [-1.7, .4], from: { fx: .45, fy: 1.1, fz: -1.5, d: 5.2, yaw: 8, el: 80, fov: 30, roll: 6 }, to: { fx: .5, fy: 1.2, fz: -1.5, d: 3.4, yaw: 20, el: 52, fov: 30, roll: -2 } },
  { a: 16.9, b: 19.04, L: 'warm', ease: 'io', noslow: true, R: [-1.7, .4], from: { fx: 1.0, fy: 1.44, fz: -1.6, d: 2.1, yaw: 38, el: 16, fov: 30, roll: -3 }, to: { fx: -.1, fy: 1.8, fz: -1.64, d: 1.45, yaw: 8, el: 2, fov: 30, roll: 0 } },
  // 6  "Jangan tanya kenapa jam" punch-in wajah
  { a: 19.04, b: 20.5, L: 'bright', ease: 'out', from: HEAD({ d: 2.6, yaw: 0, el: 1, roll: 5 }), to: HEAD({ d: 1.15, yaw: 5, el: 2, roll: -5 }) },
  // 7  tuang cairan: lampu turun ke toska, push-in toples
  { a: 20.5, b: 23.67, L: ['bright', 'teal'], ease: 'io', from: { fx: .6, fy: 1.5, fz: -1.58, d: 2.4, yaw: 10, el: 80, fov: 30, roll: 4 }, to: { fx: .6, fy: 1.6, fz: -1.58, d: 1.45, yaw: 6, el: 3, fov: 30, roll: 2 } },
  // 8  jarum jam: ekstrem close-up jam
  { a: 23.67, b: 25.6, L: 'teal', ease: 'io', from: { fx: -.12, fy: 1.86, fz: -1.64, d: 2.0, yaw: 20, el: 6, fov: 30, roll: 4 }, to: { fx: -.12, fy: 1.86, fz: -1.64, d: .95, yaw: 3, el: 0, fov: 30, roll: 0 } },
  { a: 25.6, b: 27.3, L: ['teal', 'red'], ease: 'in', from: { fx: -.12, fy: 1.86, fz: -1.64, d: .95, yaw: 3, el: 0, fov: 30, roll: 0 }, to: { fx: -.12, fy: 1.86, fz: -1.64, d: .55, yaw: -3, el: 0, fov: 30, roll: -14 }, shake: [[26.0, 1.2, .4]] },
  // 9  "bukan arah yang bener" cut ke wajah, shake, ledakan
  { a: 27.3, b: 29.0, L: 'red', ease: 'in', from: HEAD({ d: 1.6, yaw: 6, el: 0, roll: -8 }), to: HEAD({ d: .85, yaw: 4, el: 0, roll: 11 }), shake: [[27.4, 1.6, .35], [28.3, 1.0, .5]] },
  // 10 asap ilang, nemu kertas (crane turun)
  { a: 29.0, b: 31.0, R: 'F', L: 'smoke', smoke: 1, ease: 'out', from: w({ d: 7.0, el: 74, fy: 1.0, yaw: -16, fx: .1, fz: -.5, roll: 7 }), to: w({ d: 5.2, el: 12, fy: 1.2, yaw: -8, fx: .0, fz: -.6, roll: 3 }), shake: [[29.0, 1.8, .6]] },
  { a: 31.0, b: 34.12, L: 'smoke', smoke: .7, ease: 'io', from: { fx: -.6, fy: 1.09, fz: -.95, d: 2.1, yaw: -20, el: 52, fov: 30, roll: 3 }, to: { fx: -.6, fy: 1.07, fz: -.95, d: 1.0, yaw: -8, el: 62, fov: 30, roll: -3 } },
  // 11 kertas close-up
  { a: 34.12, b: 37.85, L: 'smoke', smoke: .5, ease: 'io', from: { fx: -.6, fy: 1.07, fz: -.95, d: 1.0, yaw: -4, el: 66, fov: 30, roll: 0 }, to: { fx: -.6, fy: 1.07, fz: -.97, d: .62, yaw: 2, el: 74, fov: 30, roll: 2 } },
  // 12 wajah "gak pernah nulis ini"
  { a: 37.85, b: 39.95, L: 'gloom', smoke: .4, ease: 'in', from: HEAD({ d: 2.4, yaw: -10, el: 6, roll: -4 }), to: HEAD({ d: 1.3, yaw: -6, el: 3, roll: 8 }) },
  // 13 pulpen: kamera mengikuti terbang ke toples
  { a: 39.95, b: 41.45, L: 'gloom', smoke: .3, ease: 'io', from: HEAD({ d: 3.3, yaw: 20, el: 4, fx: RAFI.x + .2, roll: 0 }), to: HEAD({ d: 1.5, yaw: 18, el: 6, fx: RAFI.x + .15, fy: HEADY + .05, roll: -5 }) },
  { a: 41.45, b: 43.94, L: 'gloom', smoke: .2, ease: 'io', track: 'pen', from: { fx: 0, fy: 0, fz: 0, d: 1.7, yaw: 10, el: 6, fov: 30, roll: -4 }, to: { fx: 0, fy: 0, fz: 0, d: 1.2, yaw: -8, el: 14, fov: 30, roll: 4 } },
  // 14 "Pulpennya ilang." cut + flash
  { a: 43.94, b: 44.84, L: 'tealHi', ease: 'lin', from: { fx: .6, fy: 1.7, fz: -1.58, d: 1.7, yaw: 0, el: 6, fov: 30, roll: 0 }, to: { fx: .6, fy: 1.68, fz: -1.58, d: 1.5, yaw: 0, el: 5, fov: 30, roll: 0 } },
  // 15 nengok ke meja: swing + pulpen muncul
  { a: 44.84, b: 47.5, L: 'warm', smoke: 0, ease: 'io', R: [-1.7, .4], from: { fx: .5, fy: 1.40, fz: -1.28, d: 3.4, yaw: 38, el: 28, fov: 30, roll: -6 }, to: { fx: .12, fy: 1.1, fz: -.86, d: 1.1, yaw: 8, el: 42, fov: 30, roll: 3 } },
  { a: 47.5, b: 50.28, L: 'warm', ease: 'io', R: [-1.7, .4], from: { fx: .12, fy: 1.1, fz: -.86, d: 1.1, yaw: 8, el: 42, fov: 30, roll: 3 }, to: { fx: .15, fy: 1.35, fz: -1.2, d: 1.9, yaw: -6, el: 25, fov: 30, roll: -2 } },
  // 16 LCD: layar kecil, minus sepuluh detik
  { a: 50.28, b: 54.34, L: 'warm', ease: 'in', from: { fx: 0, fy: 1.40, fz: -1.28, d: 2.4, yaw: 14, el: 10, fov: 30, roll: -2 }, to: { fx: 0, fy: 1.40, fz: -1.28, d: .78, yaw: 1, el: 6, fov: 30, roll: 0 } },
  // 17 "Ini bukan baterai"
  { a: 54.34, b: 55.52, L: 'bright', ease: 'out', from: HEAD({ d: 2.2, yaw: 6, el: -20, fy: HEADY - .7, roll: 4 }), to: HEAD({ d: 1.3, yaw: 8, el: -9, fy: HEADY - .3, roll: -3 }) },
  // 18-19 orbit 360 mengitari Rafi + lega
  { a: 55.52, b: 62.69, L: ['tealHi', 'tealHi'], ease: 'io', orbit: 1, path: (k, o) => { o.el = k < .5 ? lerp(-16, 56, EASE.io(k * 2)) : lerp(56, 6, EASE.io((k - .5) * 2)); o.d += 1.6 * Math.sin(k * Math.PI); }, from: w({ d: 2.6, el: 3, fy: HEADY - .4, fx: RAFI.x, fz: RAFI.z, yaw: 0 }), to: w({ d: 4.2, el: 6, fy: HEADY - .5, fx: RAFI.x, fz: RAFI.z, yaw: 360 }) },
  // 20 angka melompat
  { a: 62.69, b: 64.36, L: 'tealHi', ease: 'in', from: { fx: 0, fy: 1.40, fz: -1.28, d: 1.5, yaw: 10, el: 8, fov: 30, roll: 0 }, to: { fx: 0, fy: 1.40, fz: -1.28, d: .72, yaw: 0, el: 6, fov: 30, roll: 5 }, shake: [[64.36, .6, .3], [65.19, 1, .3], [66.36, 1.6, .8]] },
  { a: 64.36, b: 66.36, L: 'tealHi', ease: 'in', from: { fx: 0, fy: 1.40, fz: -1.28, d: .72, yaw: 0, el: 6, fov: 30, roll: 5 }, to: { fx: 0, fy: 1.40, fz: -1.28, d: .5, yaw: -6, el: 4, fov: 30, roll: -10 } },
  { a: 66.36, b: 67.18, L: 'red', ease: 'in', from: { fx: 0, fy: 1.40, fz: -1.28, d: .5, yaw: -6, el: 4, fov: 30, roll: -10 }, to: { fx: 0, fy: 1.40, fz: -1.28, d: .56, yaw: 0, el: 3, fov: 30, roll: 14 } },
  // 21 "Ke mana dulu, ya?" smirk
  { a: 67.18, b: 68.5, L: 'tealHi', ease: 'out', from: HEAD({ d: 2.4, yaw: 3, el: -14, fy: HEADY - .6, roll: 0 }), to: HEAD({ d: .95, yaw: 6, el: -3, roll: -4 }) },
  { a: 68.5, b: 71, L: 'dark', ease: 'lin', from: HEAD({ d: .95, yaw: 6, el: 1, roll: -4 }), to: HEAD({ d: .95, yaw: 6, el: 1, roll: -4 }) },
];
const FLASHES = [[5.82, .35, 1], [29.0, 1.1, 1], [43.94, .45, .9], [55.52, .35, .8], [64.36, .12, .35], [65.19, .12, .35], [66.36, .2, .55], [67.17, .5, 1], [68.45, .8, 1]];
const SHAKES = [];  // global (also per-shot via shot.shake): [t, dur, amp]
const ev = {}; // key times
ev.pour0 = T('tuang'); ev.pour1 = T('banget') + .3;
ev.stop = T('berhenti') + .25; ev.rev0 = T('mulai', ev.stop);
ev.blast = 29.0;
ev.penOut = T('kuping') - .35; ev.penHit = T('pulpennya', 43.5);
ev.lcd0 = T('layar', 50); ev.lcdN = T('minus');
const REVEAL = { base: T('bikin') + .05, jar: T('wadah', 14.5) + .05, coil: T('tembaga') + .05, mag: T('magnet') + .03, clock: T('jam', 17.9) + .05, lcd: T('wadah', 14.5) + .5, gauge: T('tembaga') + .35, pipes: T('tembaga') + .3 };

/* ---------- helpers: shots, camera ---------- */
SHOTS.forEach(s => { if (!s.R && !s.track && s.from.fz < -.5) s.R = [-1.7, .4]; if (s.R === 'F') s.R = null; });
SHOTS.forEach(s => { if (s.track || s.orbit || s.noslow) return; for (const k of KEYS) { if (k === 'fov') continue; const f = s.from[k], to = s.to[k]; s.to[k] = f + (to - f) * (k === 'roll' ? .5 : .72); } if (s.shake) s.shake = s.shake.map(([a, b, c]) => [a, b * 1.2, c * .5]); });
function shotAt(t) { for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].a) return [SHOTS[i], i]; return [SHOTS[0], 0]; }
const penPos = new THREE.Vector3();
function penPath(u) {           // 0..1 from ear to jar top, arcing
  const a = penStart, b = new THREE.Vector3(.6, 2.05, -1.58), c = a.clone().lerp(b, .5); c.y += .55; c.x += .2;
  const p = a.clone().multiplyScalar((1 - u) * (1 - u)).add(c.clone().multiplyScalar(2 * (1 - u) * u)).add(b.clone().multiplyScalar(u * u)); return p;
}
const penStart = new THREE.Vector3();
{ charMesh.position.copy(F); charMesh.rotation.set(0, 7.3 * D, 0); charMesh.updateMatrixWorld(); penStart.copy(svgLocal(402, 190)); charMesh.localToWorld(penStart); }
function camAt(t) {
  const [s] = shotAt(t); const k = clamp((t - s.a) / (s.b - s.a)); const e = (EASE[s.ease] || EASE.io)(k);
  const o = {}; for (const key of KEYS) o[key] = lerp(s.from[key], s.to[key], e);
  if (s.path) s.path(e, o);
  if (s.track === 'pen') { const u = clamp((t - ev.penOut) / (ev.penHit - ev.penOut)); const pp = penPath(EASE.io(u)); o.fx = pp.x; o.fy = pp.y; o.fz = pp.z; }
  let shakeAmp = 0, sx = 0, sy = 0, sr = 0;
  for (const [t0, dur, amp] of [...(s.shake || []), ...SHAKES]) { const u = (t - t0) / dur; if (u >= 0 && u <= 1) { const a = amp * (1 - u) * (1 - u); shakeAmp += a; } }
  if (shakeAmp > 0) { const q = t * 38; sx = noise1(q) * shakeAmp * .035; sy = noise1(q + 40) * shakeAmp * .035; sr = noise1(q + 80) * shakeAmp * 1.6; }
  // handheld life
  const hx = noise1(t * .7) * .004, hy = noise1(t * .6 + 9) * .004;
  return { ...o, fx: o.fx + sx + hx, fy: o.fy + sy + hy, roll: o.roll + sr + noise1(t * .5 + 3) * .35, shot: s };
}
function placeCamera(o) {
  const y = o.yaw * D, e = o.el * D;
  camera.position.set(o.fx + o.d * Math.sin(y) * Math.cos(e), o.fy + o.d * Math.sin(e), o.fz + o.d * Math.cos(y) * Math.cos(e));
  camera.up.set(0, 1, 0); camera.lookAt(o.fx, o.fy, o.fz);
  camera.rotateZ(-o.roll * D);
  if (camera.fov !== o.fov) { camera.fov = o.fov; }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

/* ---------- character extra animation ---------- */
function mouthPath(m) {
  const k = clamp(m);
  return `M277 276 Q300 285 322 270 Q313 ${(274 + 24 * k).toFixed(1)} 299 ${(282 + 21 * k).toFixed(1)} Q283 ${(280 + 15 * k).toFixed(1)} 277 276Z`;
}
const FV = VIEWS[0];
const mouthEl = FV.doc.querySelector('[data-p="featC"] path[d^="M277 276"]');
let tongueEl = null;
if (mouthEl) { tongueEl = FV.doc.createElementNS('http://www.w3.org/2000/svg', 'ellipse'); tongueEl.setAttribute('fill', '#d9606f'); tongueEl.setAttribute('stroke', 'none'); mouthEl.parentNode.insertBefore(tongueEl, mouthEl.nextSibling); }
const SVGNS = 'http://www.w3.org/2000/svg';
FV.soot = [];
{ const add = (part, svg, clip) => { const g = FV.doc.querySelector(`[data-p="${part}"]`); const w = FV.doc.createElementNS(SVGNS, 'g'); w.setAttribute('stroke', 'none'); if (clip) w.setAttribute('clip-path', clip); w.innerHTML = svg; g.appendChild(w); FV.soot.push(w); };
  const sm = (cx, cy, rx, ry, a = .55) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(22,16,16,${a})"/>`;
  add('featC', sm(300, 236, 11, 7) + sm(300, 300, 26, 8, .4));
  add('featL', sm(236, 262, 24, 13) + sm(262, 168, 26, 8, .35) + '<path d="M246 196 L262 214 L252 232 M262 214 L286 208 M262 214 L270 238" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="2.2"/>');
  add('featR', sm(364, 258, 24, 13));
  add('coatL', sm(196, 760, 46, 96) + sm(240, 940, 40, 60, .45) + sm(210, 560, 30, 40, .4), 'url(#cCoatL)');
  add('coatR', sm(410, 800, 44, 90) + sm(360, 560, 26, 40, .4), 'url(#cCoatR)'); }
const PENS = []; for (const V of VIEWS) V.doc.querySelectorAll('use[href="#pen"]').forEach(u => { PENS.push(u); const n = u.nextElementSibling; if (n && n.tagName === 'path') PENS.push(n); });
function setMouth(m) {
  if (!mouthEl) return;
  if (m < .05) { mouthEl.setAttribute('d', 'M277 276 Q300 285 322 270'); mouthEl.setAttribute('fill', 'none'); tongueEl.setAttribute('rx', 0); }
  else { mouthEl.setAttribute('d', mouthPath(m)); mouthEl.setAttribute('fill', '#4a1620'); mouthEl.setAttribute('stroke-linejoin', 'round');
         tongueEl.setAttribute('cx', 300); tongueEl.setAttribute('cy', (281 + 15 * m).toFixed(1)); tongueEl.setAttribute('rx', (m > .3 ? 8 : 0)); tongueEl.setAttribute('ry', (2 + 3 * m).toFixed(1)); }
}
const mouthAt = t => { let s = 0; for (let k = -6; k <= 6; k++) s += VOENV[Math.max(0, Math.round(t * 100) + k * 2)] ?? 0; const e = s / 13 / 100; return clamp((e - .14) / .5) ** .9; };

/* ---------- props animation ---------- */
const popScale = (t, t0, dur = .45) => { const k = clamp((t - t0) / dur); return k <= 0 ? 0.0001 : EASE.back(k); };
let seedBub = 0;
function propsAt(t) {
  // reveals
  for (const name in REVEAL) { const g = TM.parts[name]; if (!g) continue; const s = popScale(t, REVEAL[name]); g.visible = t >= REVEAL[name]; g.scale.setScalar(Math.max(s, .0001)); }
  TM.parts.coil.scale.setScalar(Math.max(popScale(t, REVEAL.coil), .0001)); TM.parts.mag.scale.setScalar(Math.max(popScale(t, REVEAL.mag), .0001));
  // liquid level
  TM.level = sstep(ev.pour0 + .3, ev.pour1, t) * .86 + (t > ev.pour1 ? .04 * Math.sin(t * 2) : 0);
  const lv = TM.level; TM.liq.scale.y = Math.max(lv * .52, .0001); TM.liq.visible = lv > .005;
  TM.liqTop.position.y = TM.jarY0 + lv * .52 + .002; TM.liqTop.visible = lv > .005;
  const surge = t > 55.5 && t < 62.69 ? 1.6 : (t > 62.69 ? 2.2 : 1);
  TM.core.visible = lv > .1; TM.core.scale.set(1 + .15 * Math.sin(t * 9) * (surge - .5), Math.max(lv * 1.1, .01), 1 + .15 * Math.sin(t * 9));
  TM.core.position.y = TM.jarY0 + lv * .26;
  TM.liq.material.emissiveIntensity = (.9 + .4 * Math.sin(t * 3)) * surge * (t > ev.blast ? 1.4 : 1);
  TM.bub.visible = lv > .05; const m = new THREE.Matrix4(), sc = new THREE.Vector3(), q = new THREE.Quaternion();
  for (let i = 0; i < 22; i++) { const b = TM.bubSeed[i]; const ph = (t * b.s * surge + b.p) % 1; const hgt = lv * .5 * ph; const a = b.a + t * .6;
    sc.setScalar(b.z * (1 - ph * .3)); m.compose(new THREE.Vector3(Math.cos(a) * b.r, TM.jarY0 + .02 + hgt, Math.sin(a) * b.r), q, sc); TM.bub.setMatrixAt(i, m); }
  TM.bub.instanceMatrix.needsUpdate = true;
  // pour stream
  const ps = clamp((t - ev.pour0) / .35) * (1 - clamp((t - ev.pour1 + .2) / .4));
  STREAM.visible = ps > .02; if (STREAM.visible) { STREAM.scale.set(ps, 1, ps); STREAM.material.opacity = .85 * ps; STREAM.scale.x = ps * (1 + .1 * Math.sin(t * 40)); }
  // clock hands
  let sec;
  if (t < ev.stop) { const ts = Math.floor(t), fr = t - ts; sec = (ts + (1 - Math.pow(1 - clamp(fr * 6), 3)) + 20) * 6; }
  else { const s0 = (Math.floor(ev.stop) + 1 + 20) * 6; sec = t < ev.rev0 ? s0 + Math.sin(t * 90) * 1.2 : s0 - (t - ev.rev0) * 480 * (1 + (t > 62.69 ? 3 : 0) + sstep(55, 62, t) * .8); }
  TM.hands.s.rotation.z = -sec * D; TM.hands.m.rotation.z = -(sec / 60 + 60) * D; TM.hands.h.rotation.z = -(sec / 720 + 305) * D;
  // gauge needle
  const need = lv * 1.4 + (t > ev.stop ? .35 : 0) + (t > ev.blast ? .15 : 0) + (t > 62.69 ? .45 : 0) + Math.sin(t * 7) * .02 * (lv > 0);
  TM.needle.rotation.z = -(-135 + clamp(need, 0, 1.05) * 270) * D;
  // LCD
  lcdAt(t);
  // note, pen
  NOTE.visible = t >= 29.3 && t < 56.8; NOTE.scale.setScalar(Math.max(popScale(t, 29.6, .3), .0001));
  const penT = ev.penHit - ev.penOut;
  PEN.visible = false; HALO.visible = false;
  if (t >= ev.penOut && t < ev.penHit) { const u = (t - ev.penOut) / penT, p = penPath(EASE.io(u)); PEN.position.copy(p); PEN.visible = true;
    const p2 = penPath(EASE.io(Math.min(1, u + .02))); const dir = p2.clone().sub(p).normalize(); PEN.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); PEN.rotateX(u * 14); }
  else if (t >= 44.84) { PEN.visible = true; PEN.position.set(.12, 1.075, -.82); PEN.rotation.set(0, .5, 0); PEN.quaternion.setFromEuler(new THREE.Euler(0, .5, 0)); PEN.scale.setScalar(1.8 + (t < 45.3 ? (1 - (t - 44.84) / .46) * .5 : 0));
    const h = clamp((t - 44.84) / .3) * (1 - sstep(48, 50.3, t) * .75); HALO.visible = h > .01; HALO.position.set(.12, 1.09, -.82); HALO.scale.setScalar(.28 + .08 * Math.sin(t * 6)); HALO.material.opacity = h * .35 * (.8 + .2 * Math.sin(t * 6)); }
}
const STREAM = new THREE.Mesh(new THREE.CylinderGeometry(.013, .017, 1.05, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9ffff0).multiplyScalar(2), transparent: true, opacity: .85, toneMapped: false }));
STREAM.position.set(.6, 2.45, -1.58); STREAM.visible = false; scene.add(STREAM);
function lcdAt(t) {
  if (t < REVEAL.lcd) return;
  if (t < ev.lcd0) return drawLCD('', '');
  if (t < ev.lcdN) return drawLCD(Math.floor(t * 8) % 2 ? '- -' : '', 'MEMULAI', 0, 0);
  if (t < 62.69) return drawLCD('-10', 'DETIK', 0, t > 55.5 ? .4 : 0);
  if (t < T('sepuluh', 63)) return drawLCD('-10', 'DETIK', 0, 1.5);
  if (t < T('sepuluh', 65)) return drawLCD('10', 'DETIK', 0, .6);
  if (t < T('seribu')) return drawLCD('10', 'TAHUN', 0, .8);
  if (t < 67.18) return drawLCD('1000', 'TAHUN', 2, 1.4);
  drawLCD('????', 'KE MANA?', 2, 1);
}

/* ---------- subtitles / overlays ---------- */
const KEY = new Set(['mundur', 'ilang', 'pulpennya', 'pulpen', 'minus', 'sepuluh', 'seribu', 'tahun', 'berhenti']);
const CHUNKS = (() => { const out = []; let cur = [];
  for (let i = 0; i < WORDS.length; i++) { const x = WORDS[i]; cur.push(x); const last = i === WORDS.length - 1 || WORDS[i + 1].line !== x.line;
    if (last || /[,.:?!…]$/.test(x.w) || cur.length >= 3) { out.push(cur); cur = []; } }
  return out.map((ws, i) => ({ ws, a: ws[0].t0 - .03, b: ws[ws.length - 1].t1 + .3 })); })();
CHUNKS.forEach((c, i) => { const n = CHUNKS[i + 1]; if (n && n.a - c.b < .5 && n.ws[0].line === c.ws[0].line) c.b = n.a; });
function drawSubtitle(c, t) {
  const ch = CHUNKS.find(x => t >= x.a && t < x.b); if (!ch) return;
  const words = ch.ws.map(x => ({ x, s: x.w.replace(/[….,:?!]+/g, '').toUpperCase() })).filter(o => o.s);
  const fs = W * .088; c.save(); c.font = `900 ${fs}px Inter, "DejaVu Sans", sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.miterLimit = 2;
  const sp = fs * .28, widths = words.map(o => c.measureText(o.s).width);
  const total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let lines = [words.map((o, i) => i)]; if (total > W * .9) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h).map((o, i) => i), words.slice(h).map((o, i) => i + h)]; }
  const k = clamp((t - ch.a) / .18), sc = 1 + .1 * (1 - EASE.out(k)); const y0 = H * .64 - (lines.length - 1) * fs * .55;
  c.translate(W / 2, y0); c.scale(sc, sc);
  lines.forEach((idxs, li) => {
    const lw = idxs.reduce((a, i) => a + widths[i], 0) + sp * (idxs.length - 1); let x = -lw / 2; const y = li * fs * 1.1;
    idxs.forEach(i => { const o = words[i]; const spoken = t >= o.x.t0 - .02, cur = spoken && (i === words.length - 1 || t < words[i + 1].x.t0 - .02);
      const key = KEY.has(o.s.toLowerCase()) || (o.x.line === 18 && /MESIN|WAKTU/.test(o.s));
      c.globalAlpha = spoken ? 1 : .42; c.lineWidth = fs * .24; c.strokeStyle = '#000'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = fs * .18; c.shadowOffsetY = fs * .06;
      const cs = cur ? 1.07 : 1; c.save(); c.translate(x + widths[i] / 2, y); c.scale(cs, cs); c.strokeText(o.s, -widths[i] / 2, 0); c.shadowColor = 'transparent'; c.fillStyle = key ? '#ffd23f' : '#fff'; c.fillText(o.s, -widths[i] / 2, 0); c.restore();
      x += widths[i] + sp; });
  });
  c.restore();
}
function drawTitle(c, t) {
  const a0 = 5.88, a1 = 7.1; if (t < a0 || t > a1) return;
  const inK = clamp((t - a0) / .12), outK = 1 - sstep(6.45, a1, t);
  c.save(); c.globalAlpha = outK * .97; c.fillStyle = '#07040a'; c.fillRect(0, 0, W, H); c.globalAlpha = outK;
  c.translate(W / 2, H * .4); const sc = lerp(1.35, 1, EASE.out(clamp((t - a0) / .22))); c.scale(sc, sc);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = `900 ${W * .22}px Inter, "DejaVu Sans", sans-serif`; c.fillStyle = '#fff'; c.shadowColor = '#5fe8d8'; c.shadowBlur = W * .05; c.fillText('3 JAM', 0, 0);
  c.font = `800 ${W * .105}px Inter, "DejaVu Sans", sans-serif`; c.shadowBlur = W * .03; c.fillStyle = '#5fe8d8'; c.fillText('SEBELUMNYA', 0, W * .21);
  c.restore();
}
function drawEnd(c, t) {
  if (t < 68.5) return; const k = EASE.out(clamp((t - 68.5) / .5));
  c.save(); c.fillStyle = '#07040a'; c.globalAlpha = clamp((t - 68.5) / .15); c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  c.translate(W / 2, H * .45); const sc = lerp(1.3, 1, k); c.scale(sc, sc); c.globalAlpha = k;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `900 ${W * .125}px Inter, "DejaVu Sans", sans-serif`; c.fillStyle = '#fff'; c.shadowColor = '#5fe8d8'; c.shadowBlur = W * .06; c.fillText('BERSAMBUNG', 0, 0);
  c.font = `700 ${W * .045}px Inter, "DejaVu Sans", sans-serif`; c.shadowBlur = W * .02; c.fillStyle = '#5fe8d8'; c.fillText('EPISODE 1  ·  10 DETIK', 0, W * .13);
  c.restore();
}
function drawFlash(c, t) {
  let a = 0, col = '#fff';
  for (const [t0, dur, amp] of FLASHES) { const u = (t - t0) / dur; if (u >= 0 && u < 1) a = Math.max(a, amp * Math.pow(1 - u, 2.2)); }
  if (a > .003) { c.save(); c.globalAlpha = clamp(a); c.fillStyle = col; c.fillRect(0, 0, W, H); c.restore(); }
}

function fireAmt(t) { if (t < 5.82) return 1; if (t < 5.95) return 1 - (t - 5.82) / .13; if (t >= 28.95 && t < 38) return (t < 29.6 ? 1.2 : 1) * (1 - sstep(30, 38, t)) * .55; return 0; }
/* ---------- lights + smoke + character track per frame ---------- */
function lightsAt(t) {
  const [s, i] = shotAt(t);
  const spec = Array.isArray(s.L) ? s.L : [s.L, s.L];
  const k = clamp((t - s.a) / (s.b - s.a));
  const cur = lpMix(lp0(LP[spec[0]]), lp0(LP[spec[1]]), EASE.io(k));
  const prev = i > 0 ? SHOTS[i - 1] : null;
  let out = cur;
  if (prev && t - s.a < .25) { const ps = Array.isArray(prev.L) ? prev.L[1] : prev.L; out = lpMix(lp0(LP[ps]), cur, EASE.out(clamp((t - s.a) / .25))); }
  // blast, flicker
  let fl = 1;
  if (t > 5.8 && t < 5.9) fl = .3;
  if (t > ev.stop - 1.2 && t < ev.blast) fl = .75 + .25 * noise1(t * 26);
  if (t > 11.9 && t < 14.5) fl = .9 + .1 * noise1(t * 14);
  if (t >= ev.blast && t < ev.blast + .25) out = lpMix(lp0(LP.blast), out, EASE.out((t - ev.blast) / .25));
  if (t >= 43.94 && t < 44.3) out = lpMix(lp0(LP.blast), out, EASE.out((t - 43.94) / .36) * .7 + .3 * 0);
  if (t > 55.5 && t < 56.5) out = lpMix(lp0(LP.blast), out, .6 + .4 * EASE.out((t - 55.5)));
  if (t >= 67.17 && t < 68.5) out = lpMix(lp0(LP.blast), out, EASE.out((t - 67.17) / 1.2));
  applyLight(out, fl);
  smokeUpdate(t, s.smoke || 0);
  fireUpdate(t, fireAmt(t));
  return s;
}
const BEATS = WORDS.filter(x => x.w.replace(/[^a-zA-Z]/g, '').length >= 4).map(x => x.t0);
function beat(t, decay = .4) { let b = 0; for (const t0 of BEATS) { const u = t - t0; if (u >= 0 && u < 1) b = Math.max(b, Math.exp(-u / decay) * Math.min(1, u / .05)); } return b; }
const pulse = (t, t0, d = .3) => { const u = t - t0; return u < 0 || u > 1.5 ? 0 : Math.exp(-u / d) * Math.min(1, u / .04); };
const bump = (t, a, b, c, d) => sstep(a, b, t) * (1 - sstep(c, d, t));   // 0 -> 1 -> 0
// acting: tiap segmen memberi {lean, sq, tilt, arm, dx, dz, hop, soot}
// ACT: tiap NARASI -> Rafi ngelakuin yg diomongin (mulut diem).
// tiap DIALOG -> reaksi langsung (mulut gerak di luar array ini).
const ACT = [
  // NARASI 0-3.955 "Kenalin, gw Rafi. Dan tiga jam lalu… lab ini masih utuh."
  // -> duduk di lantai asap, kepala nunduk / nengok-nengok lab ancur, tangan nutupin dahi.
  [0, 3.955, t => ({
    lean: -14 + 3 * Math.sin(t * 1.1),                            // slumped
    sq: .96,                                                       // crouched
    tilt: 16 + 6 * Math.sin(t * 1.3) + 10 * pulse(t, 1.9, .5),    // head down, scans side
    arm: 38 + 6 * Math.sin(t * 1.7) + 12 * pulse(t, 2.6, .5),     // hand near face
    hop: 0, dx: 0, soot: 1
  })],
  // DIALOG 3.955-6.040 "Oke. Gw bisa jelasin."
  [3.955, 6.04, t => ({
    lean: 3 + 2 * Math.sin(t * 3),
    sq: 1 + .015 * Math.sin(t * 6),
    tilt: 6 + 3 * Math.sin(t * 3),
    arm: 6 - 22 * pulse(t, 5.54, .4),                              // hand-up shrug on "jelasin"
    hop: .02 * Math.abs(Math.sin(t * 7)), dx: 0, soot: 1
  })],
  // (6-6.5 kartu judul; 6.5-7.1 masih over hitam)
  // NARASI 7.1-11.93 "Waktu itu gw lagi bikin cairan baterai super. Satu tetes harusnya..."
  // -> jalan ke meja (5.9-9 di charAt), terus ANGKAT TABUNG tinggi di kata "bikin"/"cairan"
  [6.04, 11.93, t => ({
    lean: 1 * Math.sin(t * 1.1),
    sq: 1,
    tilt: 2 * Math.sin(t * 1.1) + (t > 9 ? -4 : 0),                // sedikit dongak liat tabung
    arm: -8 + (t > 9 ? -34 * sstep(9, 9.7, t) : 0) - 6 * bump(t, 10.4, 10.7, 11.6, 11.9),
    hop: 0, dx: 0, soot: 0
  })],
  // NARASI 11.93-14.57 "Masalahnya… cairan ini gak pernah mau diem."
  // -> goyangkan tabung keras-keras
  [11.93, 14.57, t => ({
    lean: 3 * Math.sin(t * 3.2),
    sq: 1,
    tilt: -4 + 3 * Math.sin(t * 5),
    arm: -36 + 14 * Math.sin(t * 11),                              // besar goyang
    hop: .01 * Math.abs(Math.sin(t * 9)), dx: 0, soot: 0
  })],
  // NARASI 14.57-19.04 "Jadi gw bikin wadah. Kabel tembaga. Magnet. Dan… jam dinding bekas."
  // -> merakit: tiap kata, tangan turun 'naruh' barang di meja
  [14.57, 19.04, t => ({
    lean: 2 * Math.sin(t * 1.5),
    sq: 1,
    tilt: 8 + 2 * Math.sin(t * 1.3),                                // nunduk ke meja
    arm: 10
      + 22 * pulse(t, 15.6, .3)   // wadah
      + 22 * pulse(t, 16.35, .3)  // kabel
      + 22 * pulse(t, 17.1, .3)   // magnet
      + 22 * pulse(t, 17.9, .35), // jam
    hop: 0, dx: 0, soot: 0
  })],
  // DIALOG 19.04-20.5 "Jangan tanya kenapa jam."
  [19.04, 20.5, t => ({
    lean: 4 * bump(t, 19.1, 19.5, 20.2, 20.5),
    sq: 1 - .04 * pulse(t, 19.9, .2),
    tilt: -9 * bump(t, 19.1, 19.6, 20.2, 20.5),
    arm: -4 + 10 * bump(t, 19.5, 19.9, 20.2, 20.5),                 // shrug
    hop: .03 * pulse(t, 19.9, .15), dx: 0, soot: 0
  })],
  // NARASI 20.5-23.67 "Gw tuang cairannya. Pelan. Pelan banget."
  // -> tangan tinggi, nuang pelan ke wadah
  [20.5, 23.67, t => ({
    lean: 2,
    sq: 1,
    tilt: 6,                                                         // nunduk ke wadah
    arm: -46 + 2 * Math.sin(t * 2),                                  // tangan tinggi
    hop: 0, dx: 0, soot: 0
  })],
  // NARASI 23.67-27.3 "Terus jarum jam itu berhenti… dan mulai muter mundur."
  // -> fokus lihat jam; tangan turun nunjuk
  [23.67, 27.3, t => ({
    lean: 1,
    sq: 1,
    tilt: 10 + 3 * pulse(t, 25, .6),                                 // nunduk tegang
    arm: -6 + 5 * Math.sin(t * 1.4),
    hop: 0, dx: 0, soot: 0
  })],
  // DIALOG 27.3-29.0 "…itu bukan arah yang bener."
  [27.3, 29.0, t => ({
    lean: -7 - 3 * Math.sin(t * 11),
    sq: 1 + .012 * Math.sin(t * 13),
    tilt: 4 * Math.sin(t * 8),
    arm: -34 + 5 * Math.sin(t * 10),                                 // tangan sambar wajah
    hop: 0, dx: .1 * (t - 27.3) / 1.7, soot: 0
  })],
  // 29.0-38.0 ledakan + NARASI "Pas asapnya ilang... Isinya cuma satu kalimat: masukin pulpennya."
  // jatuh duduk 29-31, bangun 31.2-33.6, baca kertas 34-37.85
  [29.0, 38.0, t => {
    const up = sstep(31.2, 33.6, t);
    const crouch = 1 - .38 * (1 - up);
    const read = sstep(34, 34.6, t);                                 // mulai baca kertas
    return {
      lean: lerp(-24, 0, up) + (up < 1 ? 3 * Math.sin(t * 6) * (1 - up) : 0),
      sq: crouch,
      tilt: lerp(12, 0, up) + read * 14,                             // nunduk baca
      arm: lerp(48, 6, up) + read * 22,                              // angkat kertas
      hop: 0, dx: .1,
      soot: sstep(29, 29.2, t) * (1 - sstep(34, 38, t) * .7)
    };
  }],
  // DIALOG 37.85-39.95 "Gw… gak pernah nulis ini."
  [37.85, 39.95, t => ({
    lean: -3,
    sq: 1,
    tilt: -4 + 3 * Math.sin(t * 1.5),                                // dongak kaget
    arm: 26 + 3 * Math.sin(t * 1.9),                                 // kertas masih diangkat
    hop: 0, dx: .1, soot: .3
  })],
  // NARASI 39.95-43.0 "Gw ambil pulpen merah dari kuping, terus gw masukin ke wadah."
  // -> ambil pulpen = tangan NAIK ke kuping di 40.22 ("ambil") / 41.8 ("kuping")
  //    terus masukin = tangan ayun ke wadah di 42.89 ("masukin")
  [39.95, 43.0, t => {
    const grab = bump(t, 40.0, 40.3, 41.9, 42.1);                    // tangan di kuping
    const throwIn = bump(t, 42.3, 42.6, 43.0, 43.2);                 // ayun ke wadah
    return {
      lean: 0,
      sq: 1,
      tilt: -6 * grab + 8 * throwIn,                                 // dongak ambil, nunduk lempar
      arm: 60 * grab - 50 * throwIn,                                 // tinggi ke kuping, turun ke wadah
      hop: .04 * pulse(t, 42.9, .15), dx: .1, soot: .3
    };
  }],
  // NARASI 43.0-44.84 "Pulpennya ilang." -> stunned, kedip
  [43.0, 44.84, t => ({
    lean: 2,
    sq: 1,
    tilt: 4,
    arm: -6,
    hop: 0, dx: .1, soot: .3
  })],
  // NARASI 44.84-50.0 "Tapi pas gw nengok ke meja… pulpen udah ada di situ. Dari tadi."
  // -> nengok ke meja (lean + tilt), terus terdiam
  [44.84, 50.0, t => {
    const ngk = bump(t, 45.6, 46.2, 48.5, 49.2);                     // nengok di "nengok" 46.06
    return {
      lean: -5 * ngk,
      sq: 1,
      tilt: 10 * ngk,                                                // nunduk ke meja
      arm: 6 + 4 * ngk,
      hop: 0, dx: .1, soot: .3
    };
  }],
  // NARASI 50.0-54.34 "Layar kecil di mesin nunjukin angka: minus sepuluh detik."
  // -> condong ke mesin, nunjuk LCD
  [50.0, 54.34, t => ({
    lean: -3,
    sq: 1,
    tilt: 8,                                                         // nunduk ke LCD
    arm: -14 + 2 * Math.sin(t * 2),                                  // nunjuk
    hop: 0, dx: .1, soot: 0
  })],
  // DIALOG 54.34-55.52 "Ini bukan baterai."
  [54.34, 55.52, t => ({
    lean: -7 * sstep(54.4, 55.2, t),
    sq: 1,
    tilt: -6 * sstep(54.4, 55.2, t),                                 // dongak sadar
    arm: 10,
    hop: 0, dx: .1, soot: 0
  })],
  // NARASI 55.52-62.69 "Ini mesin waktu. Gw tulis kalimat yang sama di kertas baru, terus gw kirim balik..."
  // -> 55.5-57: kagum, tangan ke mulut. 57.24-61: NULIS di kertas (tangan turun, nunduk).
  //    61-62.69: angkat kertas lihat hasil / 'kirim balik' ke wadah.
  [55.52, 62.69, t => {
    const amaze = 1 - sstep(56.6, 57.3, t);                          // kagum di awal
    const write = sstep(57.2, 57.8, t) * (1 - sstep(60.6, 61.0, t)); // nulis 57.3-60.6
    const send = sstep(60.6, 61.2, t) * (1 - sstep(62.3, 62.7, t));  // angkat & kirim
    return {
      lean: -4 * amaze + 3 * write,
      sq: 1,
      tilt: -8 * amaze + 18 * write - 6 * send,
      arm: -40 * amaze + 24 * write - 28 * send + (write ? 4 * Math.sin(t * 9) : 0),
      hop: .04 * pulse(t, 55.6, .2), dx: .1, soot: 0
    };
  }],
  // NARASI 62.69-67.18 "Terus angkanya mulai loncat. Sepuluh detik. Sepuluh tahun. Seribu tahun."
  // -> liat LCD, mata lebar, tangan ikut lompat per angka
  [62.69, 67.18, t => ({
    lean: 2 * Math.sin(t * 2.4),
    sq: 1 - .02 * (pulse(t, 64.36, .2) + pulse(t, 65.19, .2) + pulse(t, 66.36, .25)),
    tilt: 4,
    arm: -6 - 18 * (pulse(t, 64.36, .25) + pulse(t, 65.19, .25) + pulse(t, 66.36, .3)),
    hop: .06 * (pulse(t, 64.36, .15) + pulse(t, 65.19, .15) + pulse(t, 66.36, .2)),
    dx: .1, soot: 0
  })],
  // DIALOG 67.18-68.5 "Ke mana dulu, ya?"
  [67.18, 80, t => ({
    lean: 3 * sstep(67.2, 68.3, t),
    sq: 1,
    tilt: 7 * sstep(67.2, 68.3, t),                                  // nyengir dongak
    arm: lerp(0, -34, sstep(67.3, 68.2, t)),                         // angkat tabung lagi
    hop: 0, dx: .1, soot: 0
  })],
];
function actAt(t) {
  let i = ACT.findIndex(s => t >= s[0] && t < s[1]); if (i < 0) i = ACT.length - 1;
  let p = ACT[i][2](t);
  if (i > 0 && t - ACT[i][0] < .3) { const q = ACT[i - 1][2](ACT[i][0]), k = EASE.io((t - ACT[i][0]) / .3); const o = {}; for (const key in p) o[key] = lerp(q[key] ?? 0, p[key], k); p = o; }
  const bt = beat(t), nz = noise1(t * .9) * .6;
  const sit = t > 29 && t < 33.6 ? 0 : 1;
  return { lean: p.lean + nz, sq: (p.sq) * (1 + .008 * Math.sin(t * 2.3)), tilt: p.tilt + 2 * bt * sit, arm: p.arm - 5 * bt * sit, hop: p.hop, dx: p.dx ?? 0, soot: p.soot };
}
let ACTV = null;
function charAt(t, o) {
  const [s] = shotAt(t);
  RAFI.copy(F); if (s.R) { RAFI.x = s.R[0]; RAFI.z = s.R[1]; }
  const A = ACTV = actAt(t);
  // shot 3: dia jalan masuk ke posisi
  let wx = 0, wz = 0, step = 0;
  if (t >= 5.9 && t < 9.0) { const k = EASE.io(clamp((t - 6.0) / 2.6)); wx = lerp(-.9, 0, k); wz = lerp(.5, 0, k); step = Math.abs(Math.sin(t * 7.5)) * .045 * (1 - k * .9); }
  charMesh.position.set(RAFI.x + wx + (s.R ? 0 : A.dx), RAFI.y, RAFI.z + wz);
  const az = Math.atan2(camera.position.x - charMesh.position.x, camera.position.z - charMesh.position.z);
  const ang = az - 7.3 * D;
  charMesh.rotation.order = 'YXZ'; charMesh.rotation.y = az;
  { const dist = Math.hypot(camera.position.x - charMesh.position.x, camera.position.z - charMesh.position.z); const el = Math.atan2(camera.position.y - (charMesh.position.y + 1.2), dist) / D; const m = Math.max(0, Math.abs(el) - 20) * Math.sign(el); charMesh.rotation.x = -m * .8 * D; }
  let rz = 0, hop = A.hop + step;
  const bu = (t - ev.blast); if (bu > 0 && bu < 1.2) { rz = -.45 * Math.exp(-bu * 4) * Math.cos(bu * 9); hop += .22 * Math.max(0, Math.sin(bu * 11)) * Math.exp(-bu * 3.5); }
  charMesh.rotation.z = rz - A.lean * D;
  charMesh.scale.set(1 + (1 - A.sq) * .5, A.sq, 1);
  charMesh.position.y = RAFI.y + hop;
  shadowMesh.position.set(charMesh.position.x, RAFI.y, charMesh.position.z); shadowMesh.scale.set(1 + (1 - A.sq) * .5, A.sq, 1);
  charMesh.updateMatrixWorld();
  return ang;
}

/* ---------- main ---------- */
async function renderAt(t) {
  t = Math.max(0, Math.min(DUR, t));
  const s = lightsAt(t);                       // also sets smoke
  let cam = camAt(t);
  // position of the pen's start = his ear (needs the character placed)
  placeCamera(cam);
  const ang = charAt(t, cam);
  propsAt(t);
  const mL = inDialog(t) ? mouthAt(t) : 0;
  const bob = Math.sin(t * 5.2) * 1.4 + mL * 2.2;
  setMouth(mL);
  PENS.forEach(el => el.setAttribute('display', (t >= ev.penOut - .2) ? 'none' : 'inline'));
  const img = await characterImage(ang, { bob, tilt: ACTV.tilt, arm: ACTV.arm, soot: ACTV.soot });
  render3D(img, ang);
  const eff = Math.cos(ang); composite(ang);
  drawTitle(ctx, t); drawEnd(ctx, t); drawSubtitle(ctx, t); drawFlash(ctx, t);
  return t;
}
window.renderAt = renderAt;
window.__studio = { SHOTS, TM, camAt, F, CH, HEADY, charBB, ev, REVEAL };

setResolution(+new URLSearchParams(location.search).get('r') || 720);
window.__ready = true;
window.__studio.M = M; window.__studio.THREE = THREE;
