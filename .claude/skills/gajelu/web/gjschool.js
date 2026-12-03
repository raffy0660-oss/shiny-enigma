// =====================================================================================================================
// Film "Tiga Unsur dalam Satu Cahaya" - set dan properti (art director 3D, 3 Des 2026).
// Gaya: voxel GajeLu (bentuk geometris sederhana, sudut membulat kecil), tekstur kanvas bersih (bukan fotorealistik), warna hangat-tenang, matte.
// Semua fungsi build* deterministik (rng berbenih, tanpa Math.random/Date/performance.now); animasi = fungsi murni t -> aman untuk render paralel/acak.
// Bingkai lokal: lantai y = 0, satuan meter.
//   buildClassroom(opts)      kelas SMA 8 x 7.2 x 3.2 m. Depan (papan) di z = -3.6, siswa menghadap -z. JENDELA di dinding KIRI (x = -4) dilihat dari belakang kelas.
//                             -> { group, update(t,cam), setLight(u), setRain(r), mainTable{topY,slot}, desks[], teacherDesk, chairs, anchors, setCut({back,ceiling}) }
//                             Dinding = bidang satu sisi menghadap ke dalam: kamera di luar ruangan melihat tembus, bidang tidak perlu disembunyikan.
//   buildSchoolExterior(opts) halaman + gedung SMA + hujan sedang + genangan + pohon bergoyang + langit mendung; slot kelas: ext.mountClassroom(cls) (jendela kelas
//                             jadi jendela facade, kamera bisa menembus kaca). Halaman menghadap +z (kamera di z > 0 melihat facade di z = 0).
//   buildMaket({state})       maket rumah karton; setState(u) 0 = RUSAK, 1 = DIPERBAIKI, bertahap per bagian (PARTS); anchors untuk tangan
//   buildTools()              lem, karton lembar, gunting, penghapus/lap
//   dressDesk(desk, opts)     tas, buku, kotak pensil, botol di meja siswa
//   buildBag(seed)            tas ransel
//   LIGHT_KEYS / lightAt(u)   resep cahaya film (awal dingin mendung -> konflik kontras -> hangat -> sinar matahari lembut)
// Fungsi pembantu: await ensureSchoolFonts() (opsional, font Oswald untuk tulisan papan).
// =====================================================================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const cvs = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const ctex = (c, { srgb = true, rx = 1, ry = 1, wrap = true } = {}) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; return t; };
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, ...o });
const hexA = (hex, d) => { const n = parseInt(hex.slice(1), 16), c = (v) => Math.max(0, Math.min(255, Math.round(v + d))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
const mkm = (geo, mat, parent, pos = [0, 0, 0], rot, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = shadow; m.receiveShadow = true; if (parent) parent.add(m); return m; };
const rbox = (w, h, d, r = 0.008) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
const cyl = (r0, r1, h, s = 14) => new THREE.CylinderGeometry(r0, r1, h, s);
export async function ensureSchoolFonts() { try { const f = new FontFace('SchoolO', 'url(Oswald.ttf)', { weight: '700' }); await f.load(); document.fonts.add(f); } catch (e) { /* fallback */ } }
const FONT = (px, w = 700) => `${w} ${px}px SchoolO, Oswald, "Arial Narrow", Arial, sans-serif`;
const blobs = (g, w, h, rnd, n, r0, r1, tpl, a) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = r0 + (r1 - r0) * rnd(), gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, tpl.replace('A', a)); gr.addColorStop(1, tpl.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } };
// kanvas tinggi (abu-abu) -> peta normal (GL, Y+)
function normalFromCanvas(hc, strength = 2, repeat = true) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data, oc = document.createElement('canvas'); oc.width = w; oc.height = h;
  const og = oc.getContext('2d'), img = og.createImageData(w, h);
  const H = (x, y) => { x = repeat ? ((x % w) + w) % w : Math.min(w - 1, Math.max(0, x)); y = repeat ? ((y % h) + h) % h : Math.min(h - 1, Math.max(0, y)); return src[(y * w + x) * 4] / 255; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
  og.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(oc); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}
const _cache = {}; const cached = (k, f) => (_cache[k] ??= f());

// =====================================================================================================================
// 0. PALET + CAHAYA (resep Kacaurus tenang, docs/BRIEF_ANALIS/resep-cahaya-ep4.md; storyboard "Lighting progression")
// =====================================================================================================================
export const PAL = { wallUp: '#efe0c8', wallLow: '#93ae9f', floor: '#d8ccb6', grout: '#b7a98f', wood: '#b88a5b', woodDark: '#8d6440', board: '#35574b', frame: '#7d5a3a', sage: '#7f9f90', orange: '#e8a26b', cloth: '#f1e6cf', lav: '#9a94b8' };
// u: 0 awal (natural, agak dingin, mendung) | 0.3 konflik (sedikit kontras) | 0.55 penjelasan (natural, lebih hangat) | 0.8 penyelesaian (hangat, nyaman) | 1 ending (sinar matahari lembut menembus jendela)
export const LIGHT_KEYS = [
  { u: 0.0,  hemiSky: '#c3cfff', hemiGnd: '#a9a29a', hemi: 1.6,  key: '#dfe8ff', keyI: 0.8,  keyR: 8, fill: '#ffe9d0', fillI: 0.5,  view: '#cfd6e2', viewK: 0.86, sun: 0, ex: 0.76 },
  { u: 0.3,  hemiSky: '#b8c4f0', hemiGnd: '#968e86', hemi: 0.95, key: '#d8e2ff', keyI: 2.4,  keyR: 4, fill: '#ffe3c4', fillI: 0.45, view: '#bcc4d4', viewK: 0.78, sun: 0, ex: 0.72 },
  { u: 0.55, hemiSky: '#c7cff0', hemiGnd: '#b0a08e', hemi: 1.3,  key: '#f3e6d6', keyI: 1.5,  keyR: 5, fill: '#ffd9ae', fillI: 0.8,  view: '#d6d2cf', viewK: 0.9,  sun: 0, ex: 0.74 },
  { u: 0.8,  hemiSky: '#ccd0e8', hemiGnd: '#bba58f', hemi: 1.2,  key: '#ffe0b8', keyI: 2.3,  keyR: 3, fill: '#ffd09a', fillI: 1.1,  view: '#e6d6c0', viewK: 1.0,  sun: 0.3, ex: 0.76 },
  { u: 1.0,  hemiSky: '#d2d4ea', hemiGnd: '#c2a98f', hemi: 1.05, key: '#ffd29c', keyI: 4.4,  keyR: 1.5, fill: '#ffcf94', fillI: 1.0, view: '#f2dcb8', viewK: 1.1,  sun: 1,    ex: 0.8 },
];
export function lightAt(u) {
  u = clamp01(u); let i = 0; while (i < LIGHT_KEYS.length - 2 && LIGHT_KEYS[i + 1].u <= u) i++;
  const a = LIGHT_KEYS[i], b = LIGHT_KEYS[i + 1], k = ss(0, 1, (u - a.u) / (b.u - a.u)), o = { u };
  for (const key of Object.keys(a)) { if (key === 'u') continue; if (typeof a[key] === 'number') o[key] = lerp(a[key], b[key], k); else o[key] = '#' + new THREE.Color(a[key]).lerp(new THREE.Color(b[key]), k).getHexString(); }
  return o;
}

// =====================================================================================================================
// 1. TEKSTUR
// =====================================================================================================================
function floorTex() {      // keramik 40 x 40 cm, 4 x 4 per tekstur (1,6 m), variasi per ubin + nat
  return cached('floor', () => {
    const rnd = rng(81), N = 4, S = 256, W = N * S;
    const c = cvs(W, W, (g) => { g.fillStyle = PAL.grout; g.fillRect(0, 0, W, W);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = (rnd() - 0.5) * 14, gr = g.createLinearGradient(x * S, y * S, (x + 1) * S, (y + 1) * S); gr.addColorStop(0, hexA(PAL.floor, v + 5)); gr.addColorStop(1, hexA(PAL.floor, v - 6)); g.fillStyle = gr; g.fillRect(x * S + 4, y * S + 4, S - 8, S - 8); }
      blobs(g, W, W, rnd, 26, 40, 160, 'rgba(255,248,230,A)', 0.14); blobs(g, W, W, rnd, 16, 30, 120, 'rgba(120,100,70,A)', 0.07); });
    const hc = cvs(W, W, (g) => { g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, W, W); g.filter = 'blur(1.5px)'; g.fillStyle = '#000'; for (let i = 0; i <= N; i++) { g.fillRect(i * S - 4, 0, 8, W); g.fillRect(0, i * S - 4, W, 8); } g.filter = 'none'; });
    return { map: ctex(c, { rx: 1, ry: 1 }), normalMap: normalFromCanvas(hc, 3) };
  });
}
function wallTex() {       // 2 m lebar x 3,2 m tinggi: cat krem + wainscot hijau sage di bawah 1,1 m + garis rel, plester halus
  return cached('wall', () => { const rnd = rng(82), W = 512, H = 820, yR = H * (1 - 1.1 / 3.2);
    const c = cvs(W, H, (g) => { g.fillStyle = PAL.wallUp; g.fillRect(0, 0, W, H); blobs(g, W, H, rnd, 30, 60, 220, 'rgba(255,248,230,A)', 0.2); blobs(g, W, H, rnd, 22, 50, 200, 'rgba(190,150,100,A)', 0.07);
      g.fillStyle = PAL.wallLow; g.fillRect(0, yR, W, H - yR); blobs(g, W, H, rnd, 18, 50, 180, 'rgba(255,255,240,A)', 0.07); g.fillStyle = hexA(PAL.wallLow, -26); g.fillRect(0, yR - 5, W, 5); g.fillStyle = hexA(PAL.wallLow, 16); g.fillRect(0, yR + 5, W, 3);
      g.fillStyle = 'rgba(70,60,45,.18)'; g.fillRect(0, H - 22, W, 22);                          // bekas sepatu/kotor di kaki dinding
      for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${rnd() > 0.5 ? '255,250,235' : '110,90,60'},${0.03 + rnd() * 0.04})`; g.lineWidth = 6 + rnd() * 12; g.beginPath(); const x = rnd() * W, y = rnd() * H; g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - 0.5) * 80, y + (rnd() - 0.5) * 20, x + (rnd() - 0.5) * 160, y + (rnd() - 0.5) * 30); g.stroke(); } });
    return ctex(c, { rx: 1, ry: 1 }); });
}
function plankTex(base, seed = 83) {
  return cached('plank' + base + seed, () => { const rnd = rng(seed), W = 512, n = 5, s = W / n;
    const c = cvs(W, W, (g) => { g.fillStyle = base; g.fillRect(0, 0, W, W); for (let i = 0; i < n; i++) { g.fillStyle = hexA(base, (rnd() - 0.5) * 22); g.fillRect(i * s, 0, s - 2, W);
        for (let k = 0; k < 16; k++) { g.strokeStyle = `rgba(70,40,18,${0.05 + rnd() * 0.11})`; g.lineWidth = 1 + rnd() * 2; const x = i * s + 4 + rnd() * (s - 8); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rnd() - 0.5) * 8, W * 0.3, x + (rnd() - 0.5) * 8, W * 0.7, x + (rnd() - 0.5) * 6, W); g.stroke(); } }
      blobs(g, W, W, rnd, 12, 40, 130, 'rgba(255,230,190,A)', 0.12); });
    const hc = cvs(W, W, (g) => { g.fillStyle = '#909090'; g.fillRect(0, 0, W, W); g.fillStyle = '#000'; for (let i = 0; i < n; i++) g.fillRect(i * s - 1, 0, 3, W); g.strokeStyle = '#6a6a6a'; g.lineWidth = 1.2; const r2 = rng(seed + 5); for (let k = 0; k < 90; k++) { const x = r2() * W; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 5, W * 0.3, x - 5, W * 0.7, x, W); g.stroke(); } });
    return { map: ctex(c), normalMap: normalFromCanvas(hc, 1.6) }; });
}
const woodMat = (base = PAL.wood, seed = 83, rx = 1, ry = 1) => { const T = plankTex(base, seed), m = std({ color: '#ffffff', map: T.map.clone(), normalMap: T.normalMap.clone(), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.78 }); m.map.repeat.set(rx, ry); m.normalMap.repeat.set(rx, ry); m.map.needsUpdate = m.normalMap.needsUpdate = true; return m; };
// bidang dengan UV skala dunia (u = x/su, v = y/sv)
function uvScale(geo, su, sv, axes = 'xy') { const p = geo.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const a = { x: p.getX(i), y: p.getY(i), z: p.getZ(i) }; uv[i * 2] = a[axes[0]] / su; uv[i * 2 + 1] = a[axes[1]] / sv; } geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo; }
// dinding satu sisi (menghadap +z lokal) dengan lubang persegi: [{x,y,w,h}] x = pusat, y = bawah
function wallPlane(w, h, holes) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x - o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y); p.closePath(); s.holes.push(p); }
  const g = new THREE.ShapeGeometry(s); return uvScale(g, 2, 3.2); }

// =====================================================================================================================
// 2. PERABOT: meja/kursi siswa, meja guru, meja utama, papan, jam, kalender, poster, rak, tas
// =====================================================================================================================
const matWood = () => cached('mWood', () => woodMat(PAL.wood, 83, 1, 1));
const matWoodD = () => cached('mWoodD', () => woodMat(PAL.woodDark, 84, 1, 1));
const matLeg = () => cached('mLeg', () => std({ color: '#7d7d92', roughness: 0.7, metalness: 0.05 }));
export function buildChair({ seed = 1 } = {}) {
  const G = new THREE.Group(); G.name = 'kursi'; const w = matWood(), lg = matLeg();
  mkm(rbox(0.42, 0.04, 0.42, 0.012), w, G, [0, 0.45, 0]); mkm(rbox(0.42, 0.22, 0.03, 0.01), w, G, [0, 0.72, -0.2], [-0.08, 0, 0]);
  for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) mkm(rbox(0.03, 0.43, 0.03, 0.006), lg, G, [x, 0.215, z]);
  for (const x of [-0.18, 0.18]) mkm(rbox(0.026, 0.3, 0.026, 0.006), lg, G, [x, 0.58, -0.2], [-0.08, 0, 0]);
  mkm(rbox(0.36, 0.02, 0.02, 0.005), lg, G, [0, 0.2, 0.18]); G.userData.seatY = 0.47; return G;       // depan kursi = +z lokal
}
export function buildStudentDesk({ seed = 2 } = {}) {
  const G = new THREE.Group(); G.name = 'meja_siswa'; const w = matWood(), lg = matLeg();
  mkm(rbox(0.72, 0.04, 0.52, 0.012), w, G, [0, 0.74, 0]); mkm(rbox(0.64, 0.025, 0.42, 0.008), matWoodD(), G, [0, 0.5, 0.01]);
  for (const [x, z] of [[-0.32, -0.22], [0.32, -0.22], [-0.32, 0.22], [0.32, 0.22]]) mkm(rbox(0.035, 0.72, 0.035, 0.006), lg, G, [x, 0.36, z]);
  mkm(rbox(0.64, 0.025, 0.025, 0.006), lg, G, [0, 0.3, 0.22]); mkm(rbox(0.64, 0.025, 0.025, 0.006), lg, G, [0, 0.3, -0.22]);
  G.userData.topY = 0.76; return G;       // murid duduk di sisi +z (depan = -z menghadap papan)
}
export function buildTeacherDesk() {
  const G = new THREE.Group(); G.name = 'meja_guru'; const w = matWood(), wd = matWoodD();
  mkm(rbox(1.4, 0.05, 0.7, 0.012), w, G, [0, 0.76, 0]); mkm(rbox(0.42, 0.66, 0.6, 0.01), wd, G, [0.46, 0.4, 0]); mkm(rbox(0.05, 0.7, 0.62, 0.008), wd, G, [-0.62, 0.38, 0]); mkm(rbox(1.3, 0.62, 0.03, 0.008), wd, G, [0, 0.4, -0.31]);
  for (let i = 0; i < 3; i++) { mkm(rbox(0.36, 0.17, 0.02, 0.006), w, G, [0.46, 0.64 - i * 0.2, 0.31]); mkm(rbox(0.1, 0.02, 0.02, 0.004), matLeg(), G, [0.46, 0.66 - i * 0.2, 0.33]); }
  G.userData.topY = 0.785; return G;       // sisi murid = +z, guru duduk di -z
}
// papan tulis besar (hijau tua, bekas hapusan kapur + tulisan samar)
function boardCanvas(text) {
  return cvs(2048, 640, (g, W, H) => { const rnd = rng(91); g.fillStyle = PAL.board; g.fillRect(0, 0, W, H); blobs(g, W, H, rnd, 40, 80, 420, 'rgba(210,225,215,A)', 0.07); blobs(g, W, H, rnd, 12, 60, 240, 'rgba(10,25,20,A)', 0.1);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(225,235,228,${0.025 + rnd() * 0.04})`; g.lineWidth = 12 + rnd() * 22; g.beginPath(); const x = rnd() * W, y = rnd() * H; g.moveTo(x, y); g.quadraticCurveTo(x + 120, y + (rnd() - 0.5) * 50, x + 260 + rnd() * 120, y + (rnd() - 0.5) * 70); g.stroke(); }   // bekas hapusan
    g.fillStyle = 'rgba(240,244,238,.9)'; g.font = FONT(96); g.textAlign = 'left'; g.fillText(text[0], 120, 150); g.font = FONT(64); g.fillStyle = 'rgba(240,244,238,.78)'; g.fillText(text[1], 120, 240);
    g.strokeStyle = 'rgba(240,244,238,.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(120, 168); g.lineTo(1050, 168); g.stroke(); });
}
function buildBoard({ w = 3.6, h = 1.25, text = ['PENDIDIKAN AGAMA ISLAM', 'Tugas kelompok: maket rumah'] } = {}) {
  const G = new THREE.Group(); G.name = 'papan_tulis'; const fr = std({ color: PAL.frame, roughness: 0.7 }), tx = ctex(boardCanvas(text), { wrap: false });
  mkm(new THREE.PlaneGeometry(w, h), std({ map: tx, roughness: 0.95 }), G, [0, 0, 0.012], null, false);
  for (const [x, y, ww, hh] of [[0, h / 2 + 0.03, w + 0.12, 0.06], [0, -h / 2 - 0.03, w + 0.12, 0.06], [-w / 2 - 0.03, 0, 0.06, h], [w / 2 + 0.03, 0, 0.06, h]]) mkm(rbox(ww, hh, 0.05, 0.01), fr, G, [x, y, 0.02]);
  mkm(rbox(w * 0.8, 0.03, 0.07, 0.008), fr, G, [0, -h / 2 - 0.075, 0.05]);                                                 // ledge kapur
  mkm(rbox(0.12, 0.05, 0.05, 0.01), std({ color: '#c9b79a' }), G, [0.5, -h / 2 - 0.035, 0.07]);                           // penghapus papan
  for (let i = 0; i < 3; i++) mkm(cyl(0.007, 0.007, 0.07, 8), std({ color: '#f4efe4' }), G, [-0.6 + i * 0.08, -h / 2 - 0.045, 0.07], [0, 0, Math.PI / 2]);
  return G;
}
export function buildWallClock({ hh = 9, mm = 12 } = {}) {
  const G = new THREE.Group(); G.name = 'jam_dinding'; const R = 0.21;
  const face = cvs(512, 512, (g) => { g.fillStyle = '#f4ecdc'; g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill(); g.strokeStyle = '#3a3636'; g.fillStyle = '#3a3636'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT(58);
    for (let i = 1; i <= 12; i++) { const a = i / 12 * TAU - Math.PI / 2; g.fillText(String(i), 256 + Math.cos(a) * 196, 256 + Math.sin(a) * 196 + 4); } for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.lineWidth = i % 5 ? 2 : 5; g.beginPath(); g.moveTo(256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236); g.lineTo(256 + Math.cos(a) * (i % 5 ? 228 : 218), 256 + Math.sin(a) * (i % 5 ? 228 : 218)); g.stroke(); } });
  mkm(cyl(R + 0.02, R + 0.02, 0.04, 40), std({ color: PAL.frame, roughness: 0.6 }), G, [0, 0, 0.02], [Math.PI / 2, 0, 0]);
  mkm(new THREE.CircleGeometry(R, 40), std({ map: ctex(face, { wrap: false }), roughness: 0.8 }), G, [0, 0, 0.042], null, false);
  const hand = (len, wd, col, z) => { const p = new THREE.Group(); mkm(rbox(wd, len, 0.004, 0.001), std({ color: col, roughness: 0.6 }), p, [0, len / 2 - 0.02, 0], null, false); p.position.z = z; G.add(p); return p; };
  const hH = hand(0.12, 0.014, '#2e2a2a', 0.046), hM = hand(0.17, 0.01, '#2e2a2a', 0.049), hS = hand(0.19, 0.004, '#b4533c', 0.052);
  const set = (t) => { const sec = ((t % 60) + 60) % 60 + 0, tot = hh * 3600 + mm * 60 + t; hS.rotation.z = -Math.floor(sec) / 60 * TAU; hM.rotation.z = -(tot / 60 % 60) / 60 * TAU; hH.rotation.z = -(tot / 3600 % 12) / 12 * TAU; };   // jarum detik loncat per detik, menit/jam halus
  set(0); return { group: G, update: set };
}
export function buildCalendar() {
  const G = new THREE.Group(); G.name = 'kalender_sekolah';
  const c = cvs(512, 720, (g, W, H) => { g.fillStyle = '#f6efe0'; g.fillRect(0, 0, W, H); g.fillStyle = '#b86f4a'; g.fillRect(0, 0, W, 118); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = FONT(44); g.fillText('KALENDER SEKOLAH', W / 2, 52); g.font = FONT(34); g.fillText('SMA GAJELU  2026/2027', W / 2, 98);
    g.fillStyle = '#d9e5d6'; g.fillRect(24, 140, W - 48, 62); g.fillStyle = '#33403a'; g.font = FONT(42); g.fillText('JANUARI', W / 2, 184); const d = ['S', 'S', 'R', 'K', 'J', 'S', 'M']; g.font = FONT(26);
    d.forEach((t, i) => { g.fillStyle = i === 6 ? '#b4533c' : '#5a524a'; g.fillText(t, 62 + i * 64, 242); }); let n = 1; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const idx = r * 7 + k - 3; if (idx < 0 || idx >= 31) continue; n = idx + 1; g.fillStyle = k === 6 ? '#b4533c' : '#3b3530'; g.font = FONT(30, 400); g.fillText(String(n), 62 + k * 64, 296 + r * 62); }
    g.strokeStyle = '#c9bca4'; g.lineWidth = 2; g.strokeRect(24, 262, W - 48, 340); g.fillStyle = '#5a524a'; g.font = FONT(24, 400); g.fillText('Libur nasional ditandai merah', W / 2, 650); });
  mkm(rbox(0.36, 0.5, 0.012, 0.004), std({ map: ctex(c, { wrap: false }), roughness: 0.85 }), G, [0, 0, 0.006], null, false); mkm(cyl(0.01, 0.01, 0.02, 8), std({ color: '#7d7d92' }), G, [0, 0.265, 0.012], [Math.PI / 2, 0, 0]); return G;
}
function posterCanvas(kind) {
  return cvs(512, 720, (g, W, H) => { const rnd = rng(95 + kind.length); g.textAlign = 'center';
    if (kind === 'tabel') { g.fillStyle = '#f4ecdc'; g.fillRect(0, 0, W, H); g.fillStyle = '#6b8fae'; g.fillRect(0, 0, W, 90); g.fillStyle = '#fff'; g.font = FONT(46); g.fillText('TABEL SISTEM PERIODIK', W / 2, 62); const cols = ['#e9b6a0', '#f2d28f', '#b9d2a0', '#9cc3cf', '#c8b4d6', '#e5c4d4']; for (let r = 0; r < 7; r++) for (let c = 0; c < 18; c++) { if ((r === 0 && c > 0 && c < 17) || (r < 3 && c > 1 && c < 12)) continue; g.fillStyle = cols[(r * 3 + c * 2) % cols.length]; g.fillRect(24 + c * 26, 120 + r * 70, 23, 62); } g.fillStyle = '#4d4640'; g.font = FONT(26, 400); g.fillText('Unsur-unsur kimia', W / 2, 650); }
    else if (kind === 'peta') { g.fillStyle = '#cfe0e4'; g.fillRect(0, 0, W, H); g.fillStyle = '#f0e6cf'; g.fillRect(0, 0, W, 86); g.fillStyle = '#7d4f3a'; g.font = FONT(46); g.fillText('PETA INDONESIA', W / 2, 60); g.fillStyle = '#9dbb86';
      for (const [x, y, w, h] of [[60, 250, 150, 70], [110, 330, 140, 56], [270, 360, 120, 36], [250, 270, 110, 90], [330, 270, 90, 70], [420, 380, 70, 50], [200, 450, 40, 20], [300, 470, 60, 20], [150, 500, 50, 24]]) { g.beginPath(); g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, rnd() * 0.5, 0, TAU); g.fill(); } g.fillStyle = '#4d4640'; g.font = FONT(26, 400); g.fillText('Nusantara', W / 2, 650); }
    else if (kind === 'literasi') { g.fillStyle = '#f5d9b4'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8a26b'; g.fillRect(0, 0, W, 130); g.fillStyle = '#fff'; g.font = FONT(64); g.fillText('GEMAR', W / 2, 62); g.fillText('MEMBACA', W / 2, 118); g.fillStyle = '#9a6b4a'; g.fillRect(96, 250, 150, 220); g.fillRect(266, 250, 150, 220); g.fillStyle = '#f4ecdc'; g.fillRect(108, 262, 126, 196); g.fillRect(278, 262, 126, 196);
      g.strokeStyle = '#b9a58a'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(120, 290 + i * 28); g.lineTo(224, 290 + i * 28); g.moveTo(290, 290 + i * 28); g.lineTo(394, 290 + i * 28); g.stroke(); } g.fillStyle = '#5a524a'; g.font = FONT(36); g.fillText('Buku adalah jendela dunia', W / 2, 560); }
    else { g.fillStyle = '#e7efe6'; g.fillRect(0, 0, W, H); g.fillStyle = '#7f9f90'; g.fillRect(0, 0, W, 100); g.fillStyle = '#fff'; g.font = FONT(52); g.fillText('JADWAL PIKET', W / 2, 70); g.fillStyle = '#4a5550'; g.font = FONT(34, 400); ['SENIN  Kelompok 1', 'SELASA  Kelompok 2', 'RABU  Kelompok 3', 'KAMIS  Kelompok 4', 'JUMAT  Kelompok 5'].forEach((t, i) => { g.fillText(t, W / 2, 190 + i * 90); g.strokeStyle = '#bfd0c4'; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 218 + i * 90); g.lineTo(W - 60, 218 + i * 90); g.stroke(); }); } });
}
export function buildPoster(kind = 'tabel', w = 0.5) { const G = new THREE.Group(); G.name = 'poster_' + kind; mkm(rbox(w, w * 1.4, 0.01, 0.003), std({ map: ctex(posterCanvas(kind), { wrap: false }), roughness: 0.85 }), G, [0, 0, 0.005], null, false); return G; }
function flagMesh() { const G = new THREE.Group(); G.name = 'bendera'; const c = cvs(256, 170, (g, W, H) => { g.fillStyle = '#c8443c'; g.fillRect(0, 0, W, H / 2); g.fillStyle = '#f6f0e6'; g.fillRect(0, H / 2, W, H / 2); });
  const geo = new THREE.PlaneGeometry(0.6, 0.4, 12, 6), m = mkm(geo, std({ map: ctex(c, { wrap: false }), side: THREE.DoubleSide, roughness: 0.9 }), G, [0.3, 0, 0], null, false); mkm(cyl(0.014, 0.014, 0.7, 8), std({ color: PAL.frame }), G, [0.0, -0.1, 0]);
  const p0 = geo.attributes.position.array.slice(); G.userData.wave = (t, amp = 0.025) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p0[i * 3] + 0.3; p.setZ(i, Math.sin(x * 9 - t * 1.6 + p0[i * 3 + 1] * 3) * amp * x / 0.6); } p.needsUpdate = true; geo.computeVertexNormals(); }; return G; }
export function buildBag(seed = 1) {
  const rnd = rng(seed * 31 + 7), G = new THREE.Group(); G.name = 'tas_sekolah'; const cols = ['#c9795a', '#6f8fb0', '#8fa77a', '#c9a45a', '#8a7bb0', '#b86f7a'], col = cols[Math.floor(rnd() * cols.length)];
  const b = std({ color: col, roughness: 0.82 }), d = std({ color: hexA(col, -42), roughness: 0.85 });
  mkm(rbox(0.3, 0.4, 0.14, 0.04), b, G, [0, 0.2, 0]); mkm(rbox(0.25, 0.17, 0.06, 0.025), d, G, [0, 0.13, 0.095]); mkm(rbox(0.2, 0.02, 0.01, 0.004), std({ color: '#d8d2c6' }), G, [0, 0.27, 0.075]);
  mkm(rbox(0.05, 0.05, 0.02, 0.01), std({ color: '#e9dcc0' }), G, [0.0, 0.34, 0.075]); for (const x of [-0.09, 0.09]) mkm(rbox(0.045, 0.34, 0.02, 0.01), d, G, [x, 0.2, -0.08]);
  mkm(new THREE.TorusGeometry(0.04, 0.008, 6, 14, Math.PI), d, G, [0, 0.4, 0]); return G;
}
export function dressDesk(desk, { bag = true, bagSeed = 1, books = 2, pencilCase = true, bottle = false, openBook = false, onChair = null, seed = 5 } = {}) {
  const rnd = rng(seed * 17 + bagSeed), top = desk.userData.topY ?? 0.76, out = {}, cols = ['#d9b36a', '#7fa3b8', '#c98a7a', '#9db58a'];
  for (let i = 0; i < books; i++) { const b = mkm(rbox(0.2, 0.025, 0.28, 0.004), std({ color: cols[Math.floor(rnd() * cols.length)], roughness: 0.8 }), desk, [-0.2 + (rnd() - 0.5) * 0.02, top + 0.0125 + i * 0.026, 0.0], [0, (rnd() - 0.5) * 0.12, 0]); mkm(rbox(0.19, 0.02, 0.27, 0.003), std({ color: '#f4ecdc' }), b, [0.004, 0, 0.0]); (out.books ||= []).push(b); }
  if (openBook) { const ob = new THREE.Group(); mkm(rbox(0.2, 0.012, 0.27, 0.003), std({ color: '#f4ecdc' }), ob, [-0.1, 0, 0]); mkm(rbox(0.2, 0.012, 0.27, 0.003), std({ color: '#f4ecdc' }), ob, [0.1, 0, 0]); ob.position.set(0.05, top + 0.006, 0.02); desk.add(ob); out.openBook = ob; }
  if (pencilCase) out.pencilCase = mkm(rbox(0.19, 0.04, 0.06, 0.015), std({ color: '#7f9fb5', roughness: 0.7 }), desk, [0.22, top + 0.02, -0.12], [0, 0.2, 0]);
  if (bottle) out.bottle = mkm(cyl(0.03, 0.03, 0.2, 14), std({ color: '#9fc3cf', roughness: 0.4 }), desk, [0.3, top + 0.1, 0.12]);
  if (bag === true) { const B = buildBag(bagSeed); B.position.set(0.0, 0, 0.62); B.rotation.y = Math.PI; if (onChair) { onChair.add(B); B.position.set(0, 0.5, -0.27); B.rotation.set(-0.12, 0, 0); B.scale.setScalar(0.95); } else desk.add(B); out.bag = B; }
  else if (bag === 'desk') { const B = buildBag(bagSeed); B.rotation.set(-Math.PI / 2 + 0.2, 0, 0); B.position.set(-0.1, top + 0.07, 0.05); desk.add(B); out.bag = B; }
  return out;
}
function buildCabinet() {
  const G = new THREE.Group(); G.name = 'rak_lemari'; const w = matWood(), wd = matWoodD();
  mkm(rbox(0.9, 1.7, 0.4, 0.015), w, G, [0, 0.85, 0]); mkm(rbox(0.84, 0.82, 0.02, 0.008), wd, G, [0, 1.22, 0.205]); mkm(rbox(0.84, 0.7, 0.02, 0.008), wd, G, [0, 0.4, 0.205]);
  for (const y of [1.22, 0.4]) { mkm(rbox(0.02, 0.1, 0.02, 0.004), matLeg(), G, [-0.05, y, 0.225]); mkm(rbox(0.02, 0.1, 0.02, 0.004), matLeg(), G, [0.05, y, 0.225]); }
  mkm(rbox(0.8, 0.02, 0.3, 0.004), wd, G, [0, 1.72, 0.0]); const rnd = rng(97), cols = ['#d9b36a', '#7fa3b8', '#c98a7a', '#9db58a', '#c8c0e0']; for (let i = 0; i < 6; i++) mkm(rbox(0.05 + rnd() * 0.03, 0.2, 0.2, 0.004), std({ color: cols[i % 5] }), G, [-0.3 + i * 0.1, 1.84, 0.0]);
  return G;
}
function buildWallShelf() { const G = new THREE.Group(); G.name = 'rak_dinding'; mkm(rbox(1.6, 0.03, 0.26, 0.006), matWoodD(), G, [0, 0, 0.13]); const rnd = rng(98), cols = ['#d9b36a', '#7fa3b8', '#c98a7a', '#9db58a', '#c8c0e0', '#e6c49a'];
  let x = -0.72; for (let i = 0; i < 12; i++) { const w = 0.045 + rnd() * 0.04, h = 0.18 + rnd() * 0.08; mkm(rbox(w, h, 0.17, 0.004), std({ color: cols[i % 6] }), G, [x + w / 2, 0.015 + h / 2, 0.13]); x += w + 0.005; if (x > 0.5) break; }
  mkm(cyl(0.06, 0.05, 0.1, 12), std({ color: '#c9795a' }), G, [0.62, 0.065, 0.14]); mkm(new THREE.IcosahedronGeometry(0.075, 1), std({ color: '#7fa56e' }), G, [0.62, 0.17, 0.14]); return G; }
function buildBin() { const G = new THREE.Group(); G.name = 'tempat_sampah'; mkm(cyl(0.16, 0.13, 0.36, 14), std({ color: '#8a9aa8', roughness: 0.7 }), G, [0, 0.18, 0]); mkm(cyl(0.165, 0.165, 0.02, 14), std({ color: '#7a8a98' }), G, [0, 0.37, 0]); return G; }

// =====================================================================================================================
// 3. KACA HUJAN (kanvas animatif deterministik dari t) + PEMANDANGAN DI LUAR JENDELA
// =====================================================================================================================
// tetes menempel (manik statis, menguap pelan saat hujan mereda) + aliran air yang merayap turun dengan kecepatan beda; semua dihitung dari t dan benih.
export function makeRainGlass({ size = 512, beads = 78, streaks = 17, seed = 401 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), rnd = rng(seed);
  const B = Array.from({ length: beads }, () => ({ x: rnd() * size, y: rnd() * size, r: 1.6 + rnd() * rnd() * 7, k: rnd() }));
  const S = Array.from({ length: streaks }, () => ({ x: 18 + rnd() * (size - 36), sp: 14 + rnd() * 34, ph: rnd() * (size + 140), len: 70 + rnd() * 120, r: 2.4 + rnd() * 2.6, sw: rnd() * TAU, hold: rnd() }));
  const base = new THREE.CanvasTexture(c); base.colorSpace = THREE.SRGBColorSpace; base.anisotropy = 8; const clones = [];
  const drop = (x, y, r, a) => { g.fillStyle = `rgba(40,62,84,${0.30 * a})`; g.beginPath(); g.arc(x + r * 0.18, y + r * 0.22, r, 0, TAU); g.fill(); g.fillStyle = `rgba(214,230,244,${0.34 * a})`; g.beginPath(); g.arc(x, y, r * 0.9, 0, TAU); g.fill();
    g.fillStyle = `rgba(255,255,255,${0.7 * a})`; g.beginPath(); g.arc(x - r * 0.32, y - r * 0.34, Math.max(0.7, r * 0.28), 0, TAU); g.fill(); };
  function draw(t, rain = 1) {
    g.clearRect(0, 0, size, size); g.fillStyle = 'rgba(205,220,232,0.10)'; g.fillRect(0, 0, size, size);
    for (const b of B) { const a = clamp01(1.25 - (1 - rain) * 1.6 * (0.4 + b.k) - 0.0); if (a > 0.02) drop(b.x, b.y, b.r, a); }                                     // manik: hilang bertahap saat hujan mereda
    S.forEach((s, i) => { if (i / streaks > 0.25 + 0.75 * rain) return; const cyc = size + s.len + 60, y = ((s.ph + s.sp * t) % cyc) - s.len, sway = (yy) => Math.sin(yy * 0.045 + s.sw) * 1.6;
      const g2 = g.createLinearGradient(0, y - s.len, 0, y); g2.addColorStop(0, 'rgba(210,228,242,0)'); g2.addColorStop(1, 'rgba(210,228,242,0.38)'); g.strokeStyle = g2; g.lineWidth = s.r * 0.75; g.lineCap = 'round'; g.beginPath(); g.moveTo(s.x + sway(y - s.len), y - s.len); for (let k = 1; k <= 8; k++) { const yy = y - s.len + s.len * k / 8; g.lineTo(s.x + sway(yy), yy); } g.stroke();
      g.strokeStyle = `rgba(40,62,84,0.16)`; g.lineWidth = 1; g.beginPath(); g.moveTo(s.x + s.r * 0.5, y - s.len * 0.7); g.lineTo(s.x + s.r * 0.5 + sway(y), y); g.stroke(); drop(s.x + sway(y), y, s.r * 1.35, 1); });
    base.needsUpdate = true; for (const q of clones) q.needsUpdate = true; }
  const pane = (ox = 0, flip = false) => { const q = base.clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.offset.set(ox, 0); if (flip) { q.repeat.set(-1, 1); q.offset.x = 1 + ox; } q.colorSpace = THREE.SRGBColorSpace; q.needsUpdate = true; clones.push(q); return q; };
  draw(0, 1); return { draw, pane };
}
// pemandangan buram di luar kelas (gedung seberang, pohon, langit mendung) - kanvas 1 kali, MeshBasic supaya warna dikendalikan setLight
function viewCanvas() {
  return cached('view', () => cvs(1024, 512, (g, W, H) => { const rnd = rng(412), sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#aab4c4'); sky.addColorStop(0.55, '#cdd3dc'); sky.addColorStop(1, '#d6d6d6'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    blobs(g, W, H, rnd, 18, 80, 260, 'rgba(255,255,255,A)', 0.28); blobs(g, W, H, rnd, 10, 60, 200, 'rgba(120,130,150,A)', 0.2);
    g.fillStyle = '#b7aa98'; g.fillRect(40, 190, 520, 190); g.fillStyle = '#9a6d56'; g.beginPath(); g.moveTo(20, 192); g.lineTo(120, 130); g.lineTo(480, 130); g.lineTo(580, 192); g.fill();         // gedung seberang
    g.fillStyle = '#8fa399'; for (let i = 0; i < 6; i++) g.fillRect(70 + i * 82, 230, 52, 70);
    for (const [x, r] of [[650, 90], [790, 120], [920, 100], [-10, 100], [610, 60]]) { g.fillStyle = '#7d8f78'; g.beginPath(); g.arc(x, 250, r, 0, TAU); g.fill(); g.fillStyle = '#6f8268'; g.beginPath(); g.arc(x - r * 0.3, 270, r * 0.7, 0, TAU); g.fill(); g.fillStyle = '#6b5a48'; g.fillRect(x - 8, 290, 16, 100); }
    g.fillStyle = '#9aa0a2'; g.fillRect(0, 390, W, 122); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, 392, W, 4); blobs(g, W, H, rnd, 16, 40, 140, 'rgba(255,255,255,A)', 0.12);
    g.filter = 'blur(5px)'; g.drawImage(g.canvas, 0, 0); g.filter = 'none'; }));
}

// =====================================================================================================================
// 4. KELAS SMA
// =====================================================================================================================
const RW = 8, RD = 7.2, RH = 3.2;        // lebar (x), kedalaman (z), tinggi
export function buildClassroom({ maket = null, text = ['PENDIDIKAN AGAMA ISLAM', 'Tugas kelompok: maket rumah'], clock = { hh: 9, mm: 12 }, rainSeed = 401, studentDesks = true } = {}) {
  const G = new THREE.Group(); G.name = 'kelas'; const updates = [], wm = std({ color: '#fff', map: wallTex(), roughness: 0.93 }), Fl = floorTex();
  // lantai + plafon
  const fl = mkm(new THREE.PlaneGeometry(RW, RD), std({ map: Fl.map.clone(), normalMap: Fl.normalMap.clone(), normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.55 }), G, [0, 0, 0], [-Math.PI / 2, 0, 0], false);
  fl.material.map.repeat.set(RW / 1.6, RD / 1.6); fl.material.normalMap.repeat.set(RW / 1.6, RD / 1.6); fl.material.map.needsUpdate = fl.material.normalMap.needsUpdate = true;
  const ceilMat = std({ color: '#f4ead8', roughness: 0.95 }), ceil = mkm(new THREE.PlaneGeometry(RW, RD), ceilMat, G, [0, RH, 0], [Math.PI / 2, 0, 0], true); ceil.name = 'plafon';
  // dinding (satu sisi, menghadap ke dalam). dinding kiri x=-RW/2 punya 3 jendela besar
  const winH = [{ z: -2.3 }, { z: 0 }, { z: 2.3 }], WW = 1.75, WH = 1.45, WY = 0.95, W = {};
  const holesL = winH.map((w) => ({ x: w.z, y: WY, w: WW, h: WH }));                                          // x lokal bidang = z ruang
  W.left = mkm(wallPlane(RD, RH, holesL), wm, G, [-RW / 2, 0, 0], [0, Math.PI / 2, 0], true);                  // normal +x (ke dalam); sumbu x bidang = -z ruang (lubang simetris)
  W.right = mkm(wallPlane(RD, RH, []), wm, G, [RW / 2, 0, 0], [0, -Math.PI / 2, 0], true);
  W.front = mkm(wallPlane(RW, RH, []), wm, G, [0, 0, -RD / 2], [0, 0, 0], true);
  W.back = mkm(wallPlane(RW, RH, [{ x: -2.6, y: 0, w: 1.0, h: 2.1 }]), wm, G, [0, 0, RD / 2], [0, Math.PI, 0], true); W.back.name = 'dinding_belakang';
  for (const k of Object.keys(W)) W[k].name = 'dinding_' + k;
  // kusen + kaca + kisi di tiap jendela
  const frame = std({ color: '#8aa797', roughness: 0.62 }), sill = std({ color: '#d9ccb4', roughness: 0.8 }), glassNeeds = [], RG = makeRainGlass({ seed: rainSeed });
  const glassMats = []; const viewTex = ctex(viewCanvas(), { wrap: false });
  winH.forEach((w, i) => { const cx = -RW / 2, cz = w.z, cy = WY + WH / 2, f = 0.07;
    mkm(rbox(0.1, f, WW + 0.12, 0.01), frame, G, [cx + 0.03, WY + WH + f / 2 - 0.02, cz]); mkm(rbox(0.1, f, WW + 0.12, 0.01), frame, G, [cx + 0.03, WY + f / 2 - 0.04, cz]);
    mkm(rbox(0.1, WH, f, 0.01), frame, G, [cx + 0.03, cy, cz - WW / 2 - f / 2 + 0.03]); mkm(rbox(0.1, WH, f, 0.01), frame, G, [cx + 0.03, cy, cz + WW / 2 + f / 2 - 0.03]);
    mkm(rbox(0.07, WH, 0.05, 0.008), frame, G, [cx + 0.03, cy, cz]); mkm(rbox(0.07, 0.05, WW, 0.008), frame, G, [cx + 0.03, WY + WH * 0.72, cz]);               // tiang tengah + palang atas (ventilasi)
    mkm(rbox(0.26, 0.04, WW + 0.2, 0.01), sill, G, [cx + 0.1, WY - 0.02, cz]);                                                                                  // ambang jendela
    const gm = new THREE.MeshStandardMaterial({ color: '#dce8f0', map: RG.pane(i * 0.31, i % 2 === 1), transparent: true, opacity: 1, roughness: 0.08, metalness: 0, envMapIntensity: 0.9, depthWrite: false, side: THREE.DoubleSide }); glassMats.push(gm);
    const gl = mkm(new THREE.PlaneGeometry(WW, WH), gm, G, [cx - 0.015, cy, cz], [0, Math.PI / 2, 0], false); gl.renderOrder = 3; gl.name = 'kaca_hujan_' + i; glassNeeds.push(gl);
  });
  // pemandangan di luar (bidang di x=-9) + sedikit atap koridor
  const viewMat = new THREE.MeshBasicMaterial({ map: viewTex, fog: false }), view = mkm(new THREE.PlaneGeometry(26, 13), viewMat, G, [-RW / 2 - 7, 3.6, 0], [0, Math.PI / 2, 0], false); view.name = 'pemandangan_luar';
  // papan tulis, bendera, jam, kalender, poster
  const board = buildBoard({ text }); board.position.set(-0.2, 1.6, -RD / 2); G.add(board); const flag = flagMesh(); flag.position.set(1.95, 2.62, -RD / 2 + 0.05); flag.rotation.y = 0; G.add(flag); updates.push((t) => flag.userData.wave(t));
  const CK = buildWallClock(clock); CK.group.position.set(2.7, 2.7, -RD / 2); G.add(CK.group); updates.push(CK.update);
  const cal = buildCalendar(); cal.position.set(2.9, 1.65, -RD / 2 + 0.01); G.add(cal);
  const p1 = buildPoster('tabel', 0.62); p1.position.set(RW / 2, 1.75, -1.7); p1.rotation.y = -Math.PI / 2; G.add(p1); const p2 = buildPoster('peta', 0.62); p2.position.set(RW / 2, 1.75, -0.8); p2.rotation.y = -Math.PI / 2; G.add(p2);
  const p3 = buildPoster('literasi', 0.58); p3.position.set(RW / 2, 1.75, 1.2); p3.rotation.y = -Math.PI / 2; G.add(p3); const p4 = buildPoster('piket', 0.5); p4.position.set(-1.6, 1.7, RD / 2); p4.rotation.y = Math.PI; G.add(p4);
  const p5 = buildPoster('tabel', 0.42); p5.position.set(-3.1, 1.9, -RD / 2); G.add(p5);
  // pintu belakang (tertutup, kusen kayu)
  const door = new THREE.Group(); mkm(rbox(0.92, 2.04, 0.045, 0.01), matWoodD(), door, [0, 1.02, 0]); mkm(rbox(0.3, 0.45, 0.05, 0.01), std({ color: '#c3d6df', roughness: 0.2, transparent: true, opacity: 0.8 }), door, [0, 1.6, 0.0], null, false); mkm(cyl(0.015, 0.015, 0.09, 8), matLeg(), door, [-0.36, 1.02, 0.05], [0, 0, Math.PI / 2]);
  door.position.set(2.6, 0, RD / 2 - 0.03); door.rotation.y = Math.PI; G.add(door); for (const x of [-0.5, 0.5]) mkm(rbox(0.06, 2.12, 0.1, 0.01), matWoodD(), G, [2.6 + x, 1.06, RD / 2 - 0.04]); mkm(rbox(1.06, 0.06, 0.1, 0.01), matWoodD(), G, [2.6, 2.13, RD / 2 - 0.04]);
  // lampu tabung plafon
  const tube = new THREE.MeshStandardMaterial({ color: '#fffaf0', emissive: '#fff5e0', emissiveIntensity: 1.1, roughness: 0.4 }); for (const [x, z] of [[-1.6, -1.5], [1.6, -1.5], [-1.6, 1.6], [1.6, 1.6]]) { mkm(rbox(1.25, 0.04, 0.2, 0.01), std({ color: '#d8d8d8' }), G, [x, RH - 0.025, z], null, false); mkm(rbox(1.12, 0.02, 0.12, 0.005), tube, G, [x, RH - 0.05, z], null, false); }
  // perabot: meja utama di tengah + 5 kursi, meja siswa, meja guru, lemari, rak, tempat sampah
  const MT = new THREE.Group(); MT.name = 'meja_utama'; mkm(rbox(2.1, 0.05, 1.05, 0.015), matWood(), MT, [0, 0.74, 0]); for (const [x, z] of [[-0.95, -0.45], [0.95, -0.45], [-0.95, 0.45], [0.95, 0.45]]) mkm(rbox(0.07, 0.72, 0.07, 0.008), matWoodD(), MT, [x, 0.36, z]);
  mkm(rbox(1.95, 0.05, 0.05, 0.008), matWoodD(), MT, [0, 0.62, 0.45]); mkm(rbox(1.95, 0.05, 0.05, 0.008), matWoodD(), MT, [0, 0.62, -0.45]); MT.position.set(0.2, 0, 0.1); G.add(MT);
  const slot = new THREE.Object3D(); slot.name = 'slot_maket'; slot.position.set(0, 0.765, 0); MT.add(slot); G.userData.mainTable = { group: MT, topY: 0.765, slot };
  const chairs = []; const seats = [[-0.7, 0.62, Math.PI], [0.1, 0.62, Math.PI], [0.9, 0.62, Math.PI], [-0.55, -0.62, 0], [0.75, -0.62, 0]];
  seats.forEach(([x, z, ry], i) => { const c = buildChair({ seed: i }); c.position.set(x, 0, z); c.rotation.y = ry; MT.add(c); chairs.push(c); });
  const desks = [];
  if (studentDesks) { const spots = [[-2.7, -1.5], [-2.7, -0.5], [-2.7, 0.5], [-2.7, 1.5], [3.0, -0.2], [3.0, 0.8], [3.0, 1.8], [-0.6, 2.55], [0.9, 2.55]];
    spots.forEach(([x, z], i) => { const d = buildStudentDesk({ seed: i }), c = buildChair({ seed: i + 20 }); d.position.set(x, 0, z); c.position.set(x, 0, z + 0.56); G.add(d, c); desks.push(d); dressDesk(d, { bag: i % 3 === 0 ? 'desk' : (i % 3 === 1 ? true : false), bagSeed: i + 1, books: 1 + (i % 2), openBook: i === 2, bottle: i % 4 === 1, onChair: i % 3 === 1 ? c : null, seed: i }); }); }
  const td = buildTeacherDesk(), tch = buildChair({ seed: 40 }); td.position.set(2.45, 0, -2.75); td.rotation.y = 0; G.add(td); tch.position.set(2.45, 0, -3.3); tch.rotation.y = Math.PI; G.add(tch);
  { const tb = mkm(rbox(0.3, 0.04, 0.22, 0.005), std({ color: '#d9cfae' }), td, [-0.4, 0.805, 0.1], [0, 0.2, 0]); for (let i = 0; i < 2; i++) mkm(rbox(0.22, 0.025, 0.3, 0.004), std({ color: i ? '#7fa3b8' : '#c98a7a' }), td, [0.1, 0.81 + i * 0.026, 0.05], [0, 0.1 * i, 0]); mkm(cyl(0.045, 0.04, 0.09, 12), std({ color: '#c9795a' }), td, [-0.55, 0.835, -0.15]); mkm(new THREE.IcosahedronGeometry(0.06, 1), std({ color: '#7fa56e' }), td, [-0.55, 0.93, -0.15]); }
  const cab = buildCabinet(); cab.position.set(3.55, 0, 2.4); cab.rotation.y = -Math.PI / 2; G.add(cab); const sh = buildWallShelf(); sh.position.set(-0.6, 1.95, RD / 2 - 0.26); sh.rotation.y = Math.PI; sh.position.z = RD / 2; G.add(sh);
  const bin = buildBin(); bin.position.set(3.55, 0, 1.2); G.add(bin);
  // anchor/slot untuk adegan
  const A = {}; const anc = (n, x, y, z, ry = 0) => { const o = new THREE.Object3D(); o.name = 'anchor_' + n; o.position.set(x, y, z); o.rotation.y = ry; G.add(o); A[n] = o; return o; };
  anc('teacherStand', 1.5, 0, -2.6, 0); anc('boardStand', -0.2, 0, -2.9, 0); anc('doorStand', 2.6, 0, 3.0, Math.PI);
  seats.forEach(([x, z, ry], i) => { const o = new THREE.Object3D(); o.name = 'anchor_seat' + i; o.position.set(0.2 + x, 0, 0.1 + z + (ry ? -0.55 : 0.55)); o.rotation.y = ry + Math.PI; G.add(o); A['stand' + i] = o; });
  // ---- cahaya ruangan + resep film ----
  const L = {}; const hemi = new THREE.HemisphereLight('#c3cfff', '#a9a29a', 1.2); const key = new THREE.DirectionalLight('#dfe8ff', 1.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 40 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.03; key.position.set(-9, 6, 2.2); key.target.position.set(0, 0.8, 0.2);
  const fill = new THREE.PointLight('#ffe9d0', 0.55, 12, 1.6); fill.position.set(0.2, 2.8, 0.2); const rimL = new THREE.DirectionalLight('#a9b4ff', 0.35); rimL.position.set(3, 3, 6); rimL.target.position.set(0, 1, 0);
  const lights = new THREE.Group(); lights.name = 'cahaya_kelas'; lights.add(hemi, key, key.target, fill, rimL, rimL.target); G.add(lights); Object.assign(L, { hemi, key, fill, rimL });
  const state = { u: 0, rain: 1 }; let lastT = 0;
  const setLight = (u) => { const p = lightAt(u); state.u = u; hemi.color.set(p.hemiSky); hemi.groundColor.set(p.hemiGnd); hemi.intensity = p.hemi; key.color.set(p.key); key.intensity = p.keyI; key.shadow.radius = p.keyR; fill.color.set(p.fill); fill.intensity = p.fillI; viewMat.color.set(p.view).multiplyScalar(p.viewK); G.userData.exposureHint = p.ex;
    key.position.set(-9, lerp(6, 3.6, p.sun), lerp(2.2, 1.0, p.sun)); for (const m of glassMats) m.color.set('#dce8f0').lerp(new THREE.Color('#fff1da'), p.sun * 0.6); return p; };
  const setRain = (r) => { state.rain = r; };
  const useExternalLight = (on = true) => { hemi.visible = key.visible = rimL.visible = !on; };      // adegan gabungan: cahaya dari luar (exterior.setLight) menembus jendela ke dalam kelas
  const update = (t) => { lastT = t; RG.draw(t, state.rain); updates.forEach((f) => f(t)); };
  const setCut = ({ back = false, ceiling = false } = {}) => { W.back.visible = !back; door.visible = !back; ceil.visible = !ceiling; };
  setLight(0); update(0);
  Object.assign(G.userData, { desks, chairs, anchors: A, teacherDesk: td, lights: L, glass: glassNeeds, walls: W, setLight, setRain, setCut, useExternalLight, update, state, size: { w: RW, d: RD, h: RH }, putMaket(m) { slot.add(m.group || m); } });
  if (maket) slot.add(maket.group || maket);
  return { group: G, update, setLight, setRain, setCut, useExternalLight, mainTable: G.userData.mainTable, desks, chairs, teacherDesk: td, anchors: A, lights: L, glass: glassNeeds, size: G.userData.size, putMaket: G.userData.putMaket, state };
}

// =====================================================================================================================
// 5. MAKET RUMAH KARTON (RUSAK <-> DIPERBAIKI), api setState(u) bertahap per bagian
// =====================================================================================================================
// Bingkai: asal = tengah alas karton, y = 0 = permukaan meja, depan rumah (pintu) = +z. Alas 0,70 x 0,50 m. Skala = benda tugas siswa sungguhan (rumah ±0,32 x 0,22 m, tinggi ±0,25 m).
// PARTS: urutan perbaikan (u = 0 rusak, 1 selesai). Tiap bagian = grup yang bergerak (anchors.<nama>) dari pose rusak ke pose selesai dengan lengkung angkat, sehingga animasi tangan bisa mengikuti:
//   scraps [0,0.30]   potongan karton berserakan dikumpulkan ke tumpukan (anchors.scrapPile), lalu [0.30,0.40] dibuang (tersembunyi)
//   baseFix [0.10,0.30]  sudut alas sobek dilem kembali     | pillar [0.15,0.40] tiang depan-kiri patah, bagian atas disambung  | fence [0.20,0.40] pagar roboh ditegakkan
//   wallChip [0.30,0.52] serpih dinding samping dipasang     | door [0.35,0.55] pintu lepas engsel dipasang kembali              | roofB [0.50,0.72] atap belakang miring diluruskan
//   roofF [0.62,0.88]  atap depan (terlepas, tergeletak) diangkat dan dipasang | tree [0.72,0.90] pohon mini roboh ditegakkan  | deco [0.80,0.96] pot bunga tegak, bunga, kerikil rapi
//   glue [0.20,0.95]   garis lem putih mengilap di sambungan muncul bertahap; retakan rambut tetap terlihat di keadaan selesai (tidak sempurna, sesuai naskah)
export const MAKET_PARTS = { scraps: [0.0, 0.3], baseFix: [0.1, 0.3], pillar: [0.15, 0.4], fence: [0.2, 0.4], wallChip: [0.3, 0.52], door: [0.35, 0.55], roofB: [0.5, 0.72], roofF: [0.62, 0.88], tree: [0.72, 0.9], deco: [0.8, 0.96], glue: [0.2, 0.95] };
function cardboardTex() {
  return cached('cardboard', () => { const rnd = rng(501), W = 512, c = cvs(W, W, (g) => { g.fillStyle = '#b8916a'; g.fillRect(0, 0, W, W); blobs(g, W, W, rnd, 40, 20, 90, 'rgba(235,205,160,A)', 0.2); blobs(g, W, W, rnd, 30, 20, 80, 'rgba(120,80,40,A)', 0.14);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,235,200' : '90,58,30'},${0.04 + rnd() * 0.1})`; g.fillRect(rnd() * W, rnd() * W, 1 + rnd() * 3, 1 + rnd() * 2); } });
    const hc = cvs(W, W, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, W, W); for (let i = 0; i < 64; i++) { const gr = g.createLinearGradient(i * 8, 0, i * 8 + 8, 0); gr.addColorStop(0, '#8a8a8a'); gr.addColorStop(0.5, '#6a6a6a'); gr.addColorStop(1, '#8a8a8a'); g.fillStyle = gr; g.fillRect(i * 8, 0, 8, W); } });
    return { map: ctex(c), normalMap: normalFromCanvas(hc, 1.1) }; });
}
function paperTex(kind) {
  return cached('paper' + kind, () => { const rnd = rng(510 + kind.length * 7), W = 512; let base = '#f0e2c6', line = null;
    if (kind === 'roof') base = '#c98660'; if (kind === 'concrete') base = '#b9b1a2'; if (kind === 'felt') base = '#8fae6e'; if (kind === 'gravel') base = '#d6c8a6'; if (kind === 'balsa') base = '#e2c898'; if (kind === 'door') base = '#9a6a4a';
    const c = cvs(W, W, (g) => { g.fillStyle = base; g.fillRect(0, 0, W, W); blobs(g, W, W, rnd, 28, 20, 120, 'rgba(255,248,230,A)', 0.13); blobs(g, W, W, rnd, 22, 20, 100, 'rgba(70,50,30,A)', 0.09);
      if (kind === 'wall') { g.strokeStyle = 'rgba(150,120,80,.18)'; g.lineWidth = 2; for (let y = 0; y < W; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 42 % 2) * 40; x < W; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 42); g.stroke(); } } }
      if (kind === 'roof') { for (let y = 0; y < W; y += 64) for (let x = (y / 64 % 2) * 32; x < W + 64; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, 'rgba(60,20,0,.28)'); gr.addColorStop(0.45, 'rgba(255,220,180,.2)'); gr.addColorStop(1, 'rgba(60,20,0,.3)'); g.fillStyle = gr; g.fillRect(x + 2, y + 2, 60, 60); g.fillStyle = 'rgba(50,15,0,.3)'; g.fillRect(x + 2, y + 56, 60, 6); } }
      if (kind === 'balsa') { for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(120,80,40,${0.08 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const x = rnd() * W; g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 12, W); g.stroke(); } }
      if (kind === 'felt' || kind === 'gravel' || kind === 'concrete') { for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${kind === 'felt' ? (rnd() > 0.5 ? '60,100,50' : '190,215,150') : (rnd() > 0.5 ? '90,80,64' : '245,238,220')},${0.08 + rnd() * 0.16})`; g.fillRect(rnd() * W, rnd() * W, 1 + rnd() * 3, 1 + rnd() * 3); } } });
    const hc = cvs(W, W, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, W, W); const r2 = rng(520 + kind.length); for (let i = 0; i < 1800; i++) { const v = 100 + r2() * 60; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r2() * W, r2() * W, 1 + r2() * 3, 1 + r2() * 3); }
      if (kind === 'roof') for (let y = 0; y < W; y += 64) { g.fillStyle = '#505050'; g.fillRect(0, y + 58, W, 6); } });
    return { map: ctex(c), normalMap: normalFromCanvas(hc, kind === 'felt' ? 1.4 : 0.9) }; });
}
const paperMat = (kind, rx = 1, ry = 1, extra = {}) => { const T = paperTex(kind), m = std({ color: '#fff', map: T.map.clone(), normalMap: T.normalMap.clone(), normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.92, ...extra }); m.map.repeat.set(rx, ry); m.normalMap.repeat.set(rx, ry); m.map.needsUpdate = m.normalMap.needsUpdate = true; return m; };
function extrudeWall(w, h, depth, holes, notch, mat) {            // dinding w x h, tebal depth (ke arah -z lokal), lubang [{x,y,w,h}] (x = pusat dari tengah), serpih sudut kanan-atas notch {w,h}
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); if (notch) { s.lineTo(w / 2, h - notch.h); s.lineTo(w / 2 - notch.w, h - notch.h); s.lineTo(w / 2 - notch.w, h); } else s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x - o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y); p.closePath(); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth); uvScale(g, 0.3, 0.3); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
function crackCanvas(seed, w = 512, h = 256, n = 3) { return cvs(w, h, (g) => { const rnd = rng(seed); g.clearRect(0, 0, w, h); for (let k = 0; k < n; k++) { let x = rnd() * w, y = rnd() * h * 0.3; g.strokeStyle = 'rgba(60,42,28,.75)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 9; i++) { x += (rnd() - 0.5) * 36; y += 10 + rnd() * 18; g.lineTo(x, y); if (rnd() > 0.7) { g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 40, y + 8 + rnd() * 14); g.moveTo(x, y); } } g.stroke(); } }); }
const mover = (obj, a, b, lift = 0) => { const qa = new THREE.Quaternion().setFromEuler(new THREE.Euler(...a.rot)), qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(...b.rot)); const pa = V3(...a.pos), pb = V3(...b.pos);
  return (v) => { const e = ss(0, 1, v); obj.position.lerpVectors(pa, pb, e); obj.position.y += lift * Math.sin(Math.PI * e); obj.quaternion.slerpQuaternions(qa, qb, e); }; };
export function buildMaket({ state = 0, seed = 7 } = {}) {
  const G = new THREE.Group(); G.name = 'maket_rumah'; const rnd = rng(seed * 13 + 3), A = {}, P = {}, applies = {};
  const T = cardboardTex(), cardM = std({ color: '#fff', map: T.map.clone(), normalMap: T.normalMap.clone(), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.92 }); cardM.map.repeat.set(1.4, 1); cardM.normalMap.repeat.set(1.4, 1); cardM.map.needsUpdate = cardM.normalMap.needsUpdate = true;
  const wallM = paperMat('wall', 1, 1), roofM = paperMat('roof', 1.2, 0.6), concM = paperMat('concrete', 1.2, 1), feltM = paperMat('felt', 2.2, 1.6), gravM = paperMat('gravel', 1, 1), balM = paperMat('balsa', 0.3, 1), doorM = paperMat('door', 0.4, 0.4);
  const glueM = new THREE.MeshPhysicalMaterial({ color: '#f6f1e2', roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.2, transparent: true, opacity: 0.0 });
  // alas karton + halaman mini
  const base = new THREE.Group(); base.name = 'alas'; G.add(base); mkm(rbox(0.70, 0.014, 0.50, 0.003), cardM, base, [0, 0.007, 0]); mkm(rbox(0.66, 0.004, 0.46, 0.002), feltM, base, [0, 0.016, 0]);
  { const s = new THREE.Shape(); s.moveTo(-0.022, 0); s.lineTo(0.022, 0); s.lineTo(0.05, 0.16); s.lineTo(-0.05, 0.16); s.closePath(); const pg = new THREE.ShapeGeometry(s); pg.rotateX(-Math.PI / 2); uvScale(pg, 0.2, 0.2, 'xz'); mkm(pg, gravM, base, [-0.02, 0.0185, 0.072], null, false); }
  P.base = base; A.base = base;
  // sudut alas sobek (potongan segitiga) - bagian 'baseFix'
  const corner = new THREE.Group(); corner.name = 'sudut_alas'; { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.09, 0); s.lineTo(0, 0.07); s.closePath(); const cg = new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false }); cg.rotateX(Math.PI / 2); cg.translate(0, 0.014, 0); uvScale(cg, 0.3, 0.3, 'xz'); mkm(cg, cardM, corner); const fg = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }); fg.rotateX(Math.PI / 2); fg.translate(0, 0.018, 0); mkm(fg, feltM, corner); }
  G.add(corner); A.baseFix = corner; applies.baseFix = mover(corner, { pos: [0.52, 0.0, 0.33], rot: [0.0, Math.PI + 0.7, 0.04] }, { pos: [0.35, 0, 0.25], rot: [0, Math.PI, 0] }, 0.05);
  { const hs = new THREE.Shape(); hs.moveTo(0, 0); hs.lineTo(0.09, 0); hs.lineTo(0, 0.07); hs.closePath(); const hg = new THREE.ShapeGeometry(hs); hg.rotateX(-Math.PI / 2); hg.rotateY(Math.PI); const hole = mkm(hg, std({ color: '#6e4f33', roughness: 1 }), G, [0.35, 0.0195, 0.25], null, false); hole.position.z = 0.25; P.baseHole = hole; hole.name = 'sobekan_alas'; }
  // pondasi + dinding + kusen
  const house = new THREE.Group(); house.name = 'rumah'; house.position.set(0, 0, -0.04); G.add(house); A.house = house;
  mkm(rbox(0.38, 0.04, 0.26, 0.004), concM, house, [0, 0.038, 0]).name = 'pondasi';
  for (const x of [-0.17, -0.057, 0.057, 0.17]) mkm(rbox(0.004, 0.036, 0.256, 0.0015), std({ color: '#9a9184' }), house, [x, 0.038, 0.0], null, false);       // alur pondasi
  const y0 = 0.058, hw = 0.13, wt = 0.006;
  const front = extrudeWall(0.32, hw, wt, [{ x: -0.02, y: 0, w: 0.048, h: 0.088 }, { x: -0.115, y: 0.052, w: 0.05, h: 0.046 }, { x: 0.09, y: 0.052, w: 0.05, h: 0.046 }], null, wallM); front.position.set(0, y0, 0.11 + wt); house.add(front);
  const back = extrudeWall(0.32, hw, wt, [], null, wallM); back.position.set(0, y0, -0.11); house.add(back);
  const left = extrudeWall(0.22, hw, wt, [{ x: 0, y: 0.052, w: 0.05, h: 0.046 }], null, wallM); left.rotation.y = -Math.PI / 2; left.position.set(-0.16, y0, 0.0); house.add(left);
  const right = extrudeWall(0.22, hw, wt, [], { w: 0.06, h: 0.05 }, wallM); right.rotation.y = Math.PI / 2; right.position.set(0.16, y0, 0.0); house.add(right);
  for (const [x, y, ww, hh, zf] of [[-0.115, 0.052, 0.05, 0.046, 0.1155 + wt], [0.09, 0.052, 0.05, 0.046, 0.1155 + wt]]) { const fr = std({ color: '#e8e0cf', roughness: 0.8 }); for (const [dx, dy, a, b] of [[0, 0.023, 0.058, 0.006], [0, -0.023, 0.058, 0.006], [-0.026, 0, 0.006, 0.05], [0.026, 0, 0.006, 0.05], [0, 0, 0.003, 0.046], [0, 0, 0.05, 0.003]]) mkm(rbox(a, b, 0.006, 0.001), fr, house, [x + dx, y0 + y + 0.023 + dy, zf], null, false);
    mkm(new THREE.PlaneGeometry(0.05, 0.046), std({ color: '#cfe3ee', roughness: 0.1, transparent: true, opacity: 0.38 }), house, [x, y0 + y + 0.023, zf - 0.006], null, false); }
  mkm(rbox(0.056, 0.006, 0.01, 0.001), std({ color: '#e8e0cf' }), house, [-0.115, y0 + 0.052, 0.12 + wt]).name = 'ambang';
  // serpih dinding (wallChip): pasangan notch di dinding kanan
  const chip = new THREE.Group(); chip.name = 'serpih_dinding'; { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.06, 0); s.lineTo(0.06, 0.05); s.lineTo(0, 0.05); s.closePath(); const cg = new THREE.ExtrudeGeometry(s, { depth: wt, bevelEnabled: false }); uvScale(cg, 0.3, 0.3); const m = mkm(cg, wallM, chip, [-0.03, -0.025, 0]); m.rotation.set(0, 0, 0); }
  G.add(chip); A.wallChip = chip;
  applies.wallChip = mover(chip, { pos: [0.40, 0.004, 0.02], rot: [-Math.PI / 2 + 0.05, 0.3, 0.9] }, { pos: [0.16 - wt, y0 + 0.105, -0.12], rot: [0, Math.PI / 2, 0] }, 0.06);
  // tiang kecil (balsa): 4 sudut; tiang depan-kiri patah (pillar)
  const PH = hw + 0.004, pillars = [];
  for (const [x, z] of [[0.172, 0.084], [-0.172, -0.164], [0.172, -0.164]]) { const p = mkm(rbox(0.014, PH, 0.014, 0.002), balM, G, [x, y0 + PH / 2, z]); p.name = 'tiang'; pillars.push(p); }
  const pxz = [-0.172, 0.084];       // tiang depan-kiri (x, z dunia)
  const stub = mkm(rbox(0.014, PH * 0.45, 0.014, 0.002), balM, G, [pxz[0], y0 + PH * 0.225, pxz[1]]); stub.name = 'tiang_bawah';
  const ptop = new THREE.Group(); ptop.name = 'tiang_atas'; const topM = mkm(rbox(0.014, PH * 0.55, 0.014, 0.002), balM, ptop, [0, 0, 0]); G.add(ptop); A.pillar = ptop;
  applies.pillar = mover(ptop, { pos: [-0.26, 0.007 + 0.007, 0.26], rot: [0, 0.5, Math.PI / 2] }, { pos: [pxz[0], y0 + PH * 0.45 + PH * 0.275, pxz[1]], rot: [0, 0, 0] }, 0.12);
  // pintu (pintu lepas dari engsel kiri) + gagang
  const door = new THREE.Group(); door.name = 'pintu'; mkm(rbox(0.046, 0.086, 0.004, 0.001), doorM, door, [0.023, 0.043, 0]); mkm(cyl(0.003, 0.003, 0.008, 8), std({ color: '#c9a45a', roughness: 0.4, metalness: 0.2 }), door, [0.038, 0.043, 0.005], [Math.PI / 2, 0, 0]); mkm(rbox(0.026, 0.05, 0.002, 0.001), std({ color: '#7e553a' }), door, [0.023, 0.043, 0.003], null, false);
  door.position.set(-0.02 - 0.024, y0, 0.11 + wt - 0.002); house.add(door); A.door = door;       // engsel di x = -0.044 (dalam bingkai rumah), pintu terbuka sedikit bila selesai
  applies.door = mover(door, { pos: [-0.044, y0 - 0.008, 0.118 + 0.004], rot: [0.05, -1.1, -0.3] }, { pos: [-0.044, y0, 0.11 + wt - 0.002], rot: [0, -0.35, 0] }, 0.03);
  // atap (2 sisi) + bubungan
  const mkRoof = (name) => { const g = new THREE.Group(); g.name = name; mkm(rbox(0.40, 0.006, 0.172, 0.002), roofM, g, [0, 0, 0]); for (const x of [-0.19, 0.19]) mkm(rbox(0.012, 0.012, 0.17, 0.002), std({ color: '#b87550' }), g, [x, 0.006, 0], null, false); return g; };
  const roofB = mkRoof('atap_belakang'), roofF = mkRoof('atap_depan'); G.add(roofB, roofF); A.roofB = roofB; A.roofF = roofF; const ridgeZ = -0.04, ang = 0.5;
  const rb1 = { pos: [0, 0.2134, ridgeZ - 0.0755], rot: [-ang, 0, 0] }, rf1 = { pos: [0, 0.2134, ridgeZ + 0.0755], rot: [ang, 0, 0] };
  applies.roofB = mover(roofB, { pos: [0.0, 0.2, ridgeZ - 0.09], rot: [-ang + 0.3, 0.05, 0.07] }, rb1, 0.04);             // setengah jatuh: ujung bawah menggantung
  applies.roofF = mover(roofF, { pos: [-0.2, 0.0035 + 0.0, 0.3], rot: [-0.06, 0.42, 0.04] }, rf1, 0.22);                     // terlepas, tergeletak di meja depan-kiri
  const ridge = mkm(rbox(0.41, 0.013, 0.028, 0.004), std({ color: '#b87550' }), G, [0, 0.258, ridgeZ]); ridge.name = 'bubungan'; A.ridge = ridge; applies.ridge = (v) => { ridge.visible = v > 0.01; };
  // pohon mini (roboh -> tegak) + pohon kedua tetap
  const mkTree = (s = 1) => { const t = new THREE.Group(); mkm(cyl(0.005 * s, 0.007 * s, 0.05 * s, 8), std({ color: '#8a6a48', roughness: 0.9 }), t, [0, 0.025 * s, 0]); const lc = ['#7fa56e', '#8fb37a', '#6f9561'];
    [[0, 0.075, 0, 0.034], [-0.022, 0.062, 0.006, 0.024], [0.022, 0.066, -0.004, 0.026], [0.004, 0.098, 0.004, 0.022]].forEach(([x, y, z, r], i) => mkm(rbox(r * 2 * s, r * 1.7 * s, r * 2 * s, 0.01 * s), std({ color: lc[i % 3], roughness: 0.92 }), t, [x * s, y * s, z * s])); return t; };
  const tree = mkTree(1); G.add(tree); A.tree = tree; applies.tree = mover(tree, { pos: [0.31, 0.034, 0.2], rot: [0.0, 0.5, Math.PI / 2 - 0.15] }, { pos: [0.27, 0.018, 0.14], rot: [0, 0.4, 0] }, 0.07);
  const tree2 = mkTree(0.8); tree2.position.set(-0.27, 0.018, -0.05); G.add(tree2); A.tree2 = tree2;
  // pagar batang es krim (roboh sebagian)
  const fence = new THREE.Group(); fence.name = 'pagar'; const fm = std({ color: '#e9d5ad', roughness: 0.85 }), fixed = new THREE.Group(), down = new THREE.Group(); G.add(fence);
  for (let i = 0; i < 21; i++) { const x = -0.3 + i * 0.03; if (x > 0.1) continue; mkm(rbox(0.009, 0.04, 0.004, 0.001), fm, fence, [x, 0.038, 0.215]); }
  mkm(rbox(0.40, 0.006, 0.004, 0.001), fm, fence, [-0.1, 0.03, 0.215]); mkm(rbox(0.40, 0.006, 0.004, 0.001), fm, fence, [-0.1, 0.048, 0.215]);
  const fseg = new THREE.Group(); fseg.name = 'pagar_roboh'; for (let i = 0; i < 4; i++) mkm(rbox(0.009, 0.04, 0.004, 0.001), fm, fseg, [i * 0.03, 0.0, 0]); mkm(rbox(0.1, 0.006, 0.004, 0.001), fm, fseg, [0.045, -0.008, 0]); mkm(rbox(0.1, 0.006, 0.004, 0.001), fm, fseg, [0.045, 0.01, 0]); G.add(fseg); A.fence = fseg;
  applies.fence = mover(fseg, { pos: [0.13, 0.006, 0.26], rot: [Math.PI / 2 - 0.1, 0.35, 0.0] }, { pos: [0.13, 0.038, 0.215], rot: [0, 0, 0] }, 0.05);
  // pot bunga + bunga + kerikil (deco)
  const pot = new THREE.Group(); pot.name = 'pot_bunga'; mkm(cyl(0.017, 0.012, 0.022, 10), std({ color: '#c9795a' }), pot, [0, 0.011, 0]); mkm(new THREE.IcosahedronGeometry(0.015, 1), std({ color: '#7fa56e', flatShading: true }), pot, [0, 0.03, 0]); mkm(new THREE.IcosahedronGeometry(0.006, 0), std({ color: '#e0a0b0' }), pot, [0.005, 0.043, 0.003]); G.add(pot); A.pot = pot;
  applies.deco = mover(pot, { pos: [-0.1, 0.03, 0.2], rot: [0.0, 0.3, Math.PI / 2 + 0.2] }, { pos: [-0.12, 0.018, 0.13], rot: [0, 0, 0] }, 0.04);
  const flowers = new THREE.Group(); flowers.name = 'bunga'; const fc = ['#e8a0b0', '#f2d58f', '#c8b4e0', '#f0f0e8']; for (let i = 0; i < 14; i++) { const a = rnd() * TAU, r = 0.12 + rnd() * 0.14; const fl = new THREE.Group(); mkm(cyl(0.0015, 0.0015, 0.014, 5), std({ color: '#5d8a4a' }), fl, [0, 0.007, 0], null, false); mkm(new THREE.IcosahedronGeometry(0.005, 0), std({ color: fc[i % 4] }), fl, [0, 0.016, 0], null, false); fl.position.set(Math.cos(a) * r * 1.5, 0.018, Math.sin(a) * r * 0.9 + 0.02); if (Math.abs(fl.position.x) < 0.2 && fl.position.z < 0.1 && fl.position.z > -0.15) continue; flowers.add(fl); } G.add(flowers); A.flowers = flowers;
  applies.flowers = (v) => { flowers.visible = true; flowers.children.forEach((f, i) => { const e = ss(0.1 + 0.03 * (i % 5), 0.6, v); f.scale.setScalar(0.001 + e); }); };
  for (let i = 0; i < 12; i++) { const st = mkm(new THREE.IcosahedronGeometry(0.006 + rnd() * 0.004, 0), std({ color: '#c9bfae', flatShading: true }), G, [-0.02 + (rnd() - 0.5) * 0.08, 0.021, 0.12 + rnd() * 0.1], [rnd() * 3, rnd() * 3, 0], false); st.scale.y = 0.6; }
  // potongan karton berserakan (scraps): dikumpulkan ke tumpukan lalu dibuang
  const pileAnc = new THREE.Object3D(); pileAnc.name = 'tumpukan_sisa'; pileAnc.position.set(0.50, 0.0, 0.24); G.add(pileAnc); A.scrapPile = pileAnc;
  const scraps = []; const scMat = [cardM, wallM, roofM, cardM, concM, wallM, cardM];
  const scatter = [[-0.46, 0.12, 0.3], [0.43, -0.14, 1.1], [0.08, 0.36, 2.0], [-0.30, 0.34, 0.6], [0.52, 0.30, 1.7], [-0.06, -0.37, 2.6], [-0.42, -0.2, 0.2]];
  scatter.forEach(([x, z, a], i) => { const n = 5 + (i % 3), s = new THREE.Shape(); const rr = rng(530 + i), R0 = 0.022 + rr() * 0.026; for (let k = 0; k < n; k++) { const ang = k / n * TAU, rad = R0 * (0.6 + rr() * 0.7); k ? s.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad) : s.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad); } s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false }); g.rotateX(-Math.PI / 2); uvScale(g, 0.15, 0.15, 'xz'); const m = mkm(g, scMat[i], G, [x, 0.0, z], [0, a, 0]); m.name = 'sisa_karton_' + i; scraps.push(m);
    m.userData.p0 = m.position.clone(); m.userData.q0 = m.quaternion.clone(); m.userData.p1 = V3(0.50 + (rr() - 0.5) * 0.05, 0.003 * (1 + i % 3), 0.24 + (rr() - 0.5) * 0.05); m.userData.q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rr() * 3, 0)); });
  A.scraps = scraps; const scrapsApply = (v) => { scraps.forEach((m, i) => { const sv = ss(i * 0.05, 0.75 + i * 0.03, v), e = sv; m.position.lerpVectors(m.userData.p0, m.userData.p1, e); m.position.y += 0.05 * Math.sin(Math.PI * e) * (e > 0 && e < 1 ? 1 : 0); m.quaternion.slerpQuaternions(m.userData.q0, m.userData.q1, e); }); };
  applies.scraps = scrapsApply; applies.scrapGone = (v) => { const e = ss(0, 1, v); scraps.forEach((m) => { m.scale.setScalar(Math.max(0.001, 1 - e)); m.visible = e < 0.999; }); };
  // retakan rambut (tetap ada setelah diperbaiki) + garis lem
  const crackM = new THREE.MeshBasicMaterial({ map: ctex(crackCanvas(555, 512, 256, 4), { wrap: false }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, opacity: 0.9, toneMapped: true });
  const crackF = mkm(new THREE.PlaneGeometry(0.2, 0.1), crackM, house, [-0.0, y0 + 0.07, 0.1175 + wt], null, false); crackF.name = 'retakan_depan'; crackF.position.x = 0.05; crackF.position.y = y0 + 0.095;
  const crackB = mkm(new THREE.PlaneGeometry(0.2, 0.1), crackM, G, [-0.12, 0.0192, 0.2], [-Math.PI / 2, 0, 0.4], false); crackB.name = 'retakan_alas'; A.cracks = [crackF, crackB];
  const glue = new THREE.Group(); glue.name = 'garis_lem'; G.add(glue); const gl = (w, h, d, pos, rot) => mkm(rbox(w, h, d, Math.min(w, h, d) * 0.4), glueM, glue, pos, rot, false);
  gl(0.016, 0.003, 0.016, [pxz[0], y0 + PH * 0.45, pxz[1]]); gl(0.003, 0.05, 0.003, [-0.046, y0 + 0.03, 0.11 + wt + 0.001], null); gl(0.003, 0.003, 0.06, [0.163, y0 + 0.079, -0.12]); gl(0.40, 0.003, 0.003, [0, 0.262, ridgeZ + 0.006]); gl(0.09, 0.003, 0.003, [0.30, 0.0185, 0.21], [0, 0.3, 0]); gl(0.1, 0.003, 0.003, [0.13, 0.025, 0.213]);
  applies.glue = (v) => { glueM.opacity = clamp01(v * 1.6) * 0.92; glue.visible = v > 0.01; glue.scale.set(1, 1, 1); };
  // ---- state ----
  const setPart = (name, v) => { applies[name]?.(v); };
  const partU = (name, u) => { const [a, b] = MAKET_PARTS[name]; return ss(a, b, u); };
  const setState = (u) => { u = clamp01(u); for (const n of Object.keys(MAKET_PARTS)) { if (n === 'scraps') { applies.scraps(partU('scraps', u)); applies.scrapGone(ss(0.3, 0.4, u)); } else if (applies[n]) applies[n](partU(n, u)); }
    applies.flowers(partU('deco', u)); applies.ridge(partU('roofF', u)); crackM.opacity = lerp(0.95, 0.6, ss(0.5, 1, u)); G.userData.u = u; baseHoleVis(partU('baseFix', u)); return u; };
  const baseHoleVis = (v) => { P.baseHole.visible = true; corner.visible = true; };
  // posisi sudut alas sobek: segitiga kanan-depan alas; saat rusak sudut itu hilang dari alas utama -> alas utama terpotong visual lewat bidang gelap 'baseHole'
  Object.assign(G.userData, { parts: MAKET_PARTS, setPart, partU, anchors: A, size: { w: 0.70, d: 0.50, h: 0.26 }, scraps, door, roofF, roofB, tree, pillarTop: ptop });
  setState(state);
  return { group: G, setState, setPart, partU, anchors: A, parts: MAKET_PARTS, size: G.userData.size };
}

// =====================================================================================================================
// 6. ALAT: lem, karton lembar, gunting, penghapus / lap
// =====================================================================================================================
// Titik genggam (lokal tiap benda) dibaca gjgrip.js: grip.<nama> = { pos, face (arah jari/menunjuk), n (normal telapak) }.
function labelCanvas(text, bg, fg, sub) { return cvs(256, 256, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; for (const cx of [W * 0.25, W * 0.75]) { g.font = FONT(70); g.fillText(text, cx, 112); if (sub) { g.font = FONT(34, 400); g.fillText(sub, cx, 160); } } g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, W, 16); g.fillRect(0, H - 16, W, 16); }); }
export function buildTools() {
  const out = {}, rnd = rng(601);
  // --- lem putih (botol remas) ---
  { const G = new THREE.Group(); G.name = 'lem'; const pts = [[0, 0], [0.019, 0], [0.021, 0.004], [0.022, 0.03], [0.021, 0.07], [0.016, 0.092], [0.008, 0.102], [0.0, 0.103]].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.Group(); body.name = 'badan_lem'; mkm(new THREE.LatheGeometry(pts, 20), std({ color: '#f6f2e8', roughness: 0.5 }), body, [0, 0, 0]);
    const lab = mkm(new THREE.CylinderGeometry(0.0224, 0.0224, 0.045, 20, 1, true), std({ map: ctex(labelCanvas('LEM', '#e8a26b', '#fffaf0', 'PUTIH'), { wrap: false }), roughness: 0.6 }), body, [0, 0.042, 0]); G.add(body);
    const cap = mkm(new THREE.ConeGeometry(0.009, 0.026, 12), std({ color: '#e8a26b', roughness: 0.55 }), G, [0, 0.116, 0]); mkm(cyl(0.011, 0.011, 0.01, 12), std({ color: '#e8a26b', roughness: 0.55 }), G, [0, 0.108, 0]);
    const bead = mkm(new THREE.SphereGeometry(0.0045, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#fbf8ee', roughness: 0.2, clearcoat: 0.6 }), G, [0, 0.131, 0], null, false); bead.scale.setScalar(0.001);
    out.glue = { group: G, setSqueeze(u) { const k = 1 - 0.1 * u; body.scale.set(1 + 0.05 * u, k, 1 - 0.1 * u); bead.scale.setScalar(Math.max(0.001, u * 1.4)); bead.position.y = 0.128 + 0.006 * u; }, tip: V3(0, 0.13, 0), height: 0.13 };
    out.glue.grip = { pos: V3(0, 0.05, 0), up: V3(0, 1, 0), radius: 0.022 }; }
  // --- karton lembar (bergelombang) ---
  { const G = new THREE.Group(); G.name = 'karton_lembar'; const T = cardboardTex(), m = std({ color: '#fff', map: T.map.clone(), normalMap: T.normalMap.clone(), normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.92 }); m.map.repeat.set(1.2, 0.9); m.normalMap.repeat.set(1.2, 0.9); m.map.needsUpdate = m.normalMap.needsUpdate = true;
    mkm(rbox(0.40, 0.004, 0.30, 0.0012), m, G, [0, 0.002, 0]); const lines = cvs(512, 384, (g, W, H) => { g.strokeStyle = 'rgba(40,40,60,.55)'; g.lineWidth = 3; g.setLineDash([14, 9]); g.strokeRect(60, 50, 390, 280); g.beginPath(); g.moveTo(60, 190); g.lineTo(450, 190); g.stroke(); });
    mkm(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshBasicMaterial({ map: ctex(lines, { wrap: false }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), G, [0, 0.0045, 0], [-Math.PI / 2, 0, 0], false);
    out.cardboard = { group: G, size: [0.40, 0.30], grip: { edge: V3(0.2, 0.002, 0), corner: V3(0.2, 0.002, 0.15) } }; }
  // --- gunting (bisa dibuka): pivot di (0,0,0), bilah ke -z, cincin pegangan ke +z, rebah di bidang xz ---
  { const G = new THREE.Group(); G.name = 'gunting'; const steel = std({ color: '#c8ccd2', roughness: 0.35, metalness: 0.5 }), hcol = ['#7a95c9', '#e8a26b'];
    const mkBlade = (side) => { const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.012 * side, -0.02); s.lineTo(0.008 * side, -0.1); s.lineTo(0, -0.105); s.lineTo(-0.0015 * side, -0.05); s.closePath(); const bg = new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: false }); bg.rotateX(-Math.PI / 2); mkm(bg, steel, g, [0, 0.004 * (side > 0 ? 1 : 0), 0]);
      const ring = mkm(new THREE.TorusGeometry(0.019, 0.0055, 8, 18), std({ color: hcol[side > 0 ? 0 : 1], roughness: 0.55 }), g, [-0.014 * side, 0.003, 0.072], [Math.PI / 2, 0, 0]); ring.scale.set(1, 1.25, 1); mkm(rbox(0.012, 0.007, 0.05, 0.003), std({ color: hcol[side > 0 ? 0 : 1], roughness: 0.55 }), g, [-0.004 * side, 0.003, 0.025]); g.userData.ring = ring; return g; };
    const bA = mkBlade(1), bB = mkBlade(-1); G.add(bA, bB); mkm(cyl(0.005, 0.005, 0.012, 10), std({ color: '#8d9299', metalness: 0.5, roughness: 0.4 }), G, [0, 0.006, 0]);
    out.scissors = { group: G, setOpen(u) { const a = u * 0.38; bA.rotation.y = a; bB.rotation.y = -a; }, grip: { thumbRing: V3(-0.014, 0.003, 0.072), fingerRing: V3(0.014, 0.003, 0.072), tip: V3(0, 0, -0.105) } }; out.scissors.setOpen(0.3); }
  // --- penghapus papan tulis + lap kecil ---
  { const G = new THREE.Group(); G.name = 'penghapus'; mkm(rbox(0.13, 0.035, 0.055, 0.008), std({ color: '#c9b79a', roughness: 0.8 }), G, [0, 0.0175 + 0.012, 0]); mkm(rbox(0.13, 0.012, 0.055, 0.004), std({ color: '#3a3a44', roughness: 1 }), G, [0, 0.006, 0]); out.eraser = { group: G, grip: { top: V3(0, 0.05, 0) } }; }
  { const G = new THREE.Group(); G.name = 'lap'; const geo = new THREE.PlaneGeometry(0.17, 0.14, 16, 12); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, r2 = rng(611);
    const w = cvs(256, 256, (g, W, H) => { g.fillStyle = '#e9c46a'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 8) { g.fillStyle = y % 16 ? 'rgba(255,240,200,.35)' : 'rgba(150,100,30,.18)'; g.fillRect(0, y, W, 4); } g.strokeStyle = 'rgba(150,100,30,.22)'; g.lineWidth = 3; g.strokeRect(6, 6, W - 12, H - 12); });
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.003 + 0.004 * Math.sin(x * 38 + z * 21 + 1) * Math.cos(z * 30) + 0.0025 * r2()); } geo.computeVertexNormals();
    mkm(geo, std({ map: ctex(w, { wrap: false }), roughness: 0.97, side: THREE.DoubleSide }), G, [0, 0, 0]); out.cloth = { group: G, grip: { center: V3(0, 0.005, 0) } }; }
  out.group = new THREE.Group(); out.group.name = 'alat'; return out;
}

// =====================================================================================================================
// 7. EKSTERIOR SEKOLAH: halaman basah, gedung SMA, hujan sedang, genangan beriak, pohon bergoyang, langit mendung
// =====================================================================================================================
// Bingkai: tanah y = 0; facade gedung di bidang z = 0 menghadap +z (kamera di z > 0); gedung memanjang di x (3 kelas x 7,4 m = 22,2 m), dalam 8,4 m ke -z.
// Kelas tengah = slot: ext.mountClassroom(cls) -> jendela kelas menjadi jendela facade; kamera bisa menembus kaca (kaca hujan dobel-sisi).
// Hujan: garis (LineSegments) posisinya dihitung di shader dari t dan posisi kamera, deterministik, sedang (bukan dramatis). ext.update(t, camera) tiap frame.
const BAY = 7.4, NBAY = 3, BLEN = BAY * NBAY, BDEP = 8.4, BHT = 3.5;
function pavingTex() { return cached('paving', () => { const rnd = rng(701), N = 4, S = 256, W = N * S; const c = cvs(W, W, (g) => { g.fillStyle = '#9d9a96'; g.fillRect(0, 0, W, W);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = (rnd() - 0.5) * 12, gr = g.createLinearGradient(x * S, y * S, (x + 1) * S, (y + 1) * S); gr.addColorStop(0, `rgb(${178 + v},${172 + v},${166 + v})`); gr.addColorStop(1, `rgb(${166 + v},${160 + v},${156 + v})`); g.fillStyle = gr; g.fillRect(x * S + 3, y * S + 3, S - 6, S - 6); }
    blobs(g, W, W, rnd, 30, 40, 200, 'rgba(70,80,95,A)', 0.2); blobs(g, W, W, rnd, 14, 30, 110, 'rgba(255,255,255,A)', 0.07); });
  const hc = cvs(W, W, (g) => { g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, W, W); g.fillStyle = '#000'; for (let i = 0; i <= N; i++) { g.fillRect(i * S - 3, 0, 6, W); g.fillRect(0, i * S - 3, W, 6); } });
  return { map: ctex(c), normalMap: normalFromCanvas(hc, 2.4) }; }); }
function lawnTex() { return cached('lawn', () => { const rnd = rng(702), W = 512, c = cvs(W, W, (g) => { g.fillStyle = '#7f9a62'; g.fillRect(0, 0, W, W); blobs(g, W, W, rnd, 40, 30, 120, 'rgba(160,190,120,A)', 0.2); blobs(g, W, W, rnd, 30, 30, 100, 'rgba(60,90,50,A)', 0.2); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '70,110,60' : '170,200,130'},${0.12 + rnd() * 0.2})`; g.fillRect(rnd() * W, rnd() * W, 2, 2 + rnd() * 5); } });
  return ctex(c); }); }
function skyCanvas() { return cached('sky', () => cvs(1024, 512, (g, W, H) => { const rnd = rng(703), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9aa3b8'); gr.addColorStop(0.45, '#b9bfcc'); gr.addColorStop(0.5, '#cfd2d6'); gr.addColorStop(1, '#d8d6d2'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 34; i++) { const x = rnd() * W, y = rnd() * H * 0.5, r = 60 + rnd() * 160, cl = g.createRadialGradient(x, y, 0, x, y, r); const dk = rnd() > 0.5; cl.addColorStop(0, dk ? 'rgba(120,128,148,.28)' : 'rgba(235,238,245,.3)'); cl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = cl; g.save(); g.translate(x, y); g.scale(1.8, 0.6); g.translate(-x, -y); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); } })); }
function bigTree(seed, s = 1) {
  const rnd = rng(seed), G = new THREE.Group(), trunk = std({ color: '#8a6a4c' }), cols = ['#6f9a63', '#7fa86f', '#5f8c58', '#88b077'];
  mkm(cyl(0.22 * s, 0.34 * s, 3.2 * s, 8), trunk, G, [0, 1.6 * s, 0]); mkm(cyl(0.1 * s, 0.16 * s, 1.6 * s, 7), trunk, G, [0.5 * s, 3.5 * s, 0.1 * s], [0, 0, -0.6]);
  const crown = new THREE.Group(); crown.name = 'tajuk'; crown.position.y = 3.2 * s; G.add(crown);
  for (let i = 0; i < 13; i++) { const a = rnd() * TAU, r = (0.4 + rnd() * 1.5) * s, y = (rnd() * 1.8 + 0.2) * s, w = (1.2 + rnd() * 0.9) * s; mkm(rbox(w, w * 0.8, w, 0.22 * s), std({ color: cols[i % 4], roughness: 0.93 }), crown, [Math.cos(a) * r, y, Math.sin(a) * r], [rnd() * 0.5, rnd() * 3, rnd() * 0.3]); }
  G.userData.crown = crown; G.userData.phase = rnd() * TAU; G.userData.amp = 0.016 + rnd() * 0.012; return G;
}
export function buildSchoolExterior({ seed = 3, rainCount = 2600, puddles = 8 } = {}) {
  const G = new THREE.Group(); G.name = 'sekolah_luar'; const updates = [], pav = pavingTex(), rnd = rng(seed * 101 + 9);
  // tanah: halaman paving basah + rumput di depan gedung + jalur
  const yard = mkm(new THREE.PlaneGeometry(120, 90), std({ color: '#e2dbd2', map: pav.map.clone(), normalMap: pav.normalMap.clone(), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.62, envMapIntensity: 0.5 }), G, [0, 0, 22], [-Math.PI / 2, 0, 0], false); yard.material.map.repeat.set(120 / 2, 90 / 2); yard.material.normalMap.repeat.set(60, 45); yard.material.map.needsUpdate = yard.material.normalMap.needsUpdate = true; yard.name = 'halaman';
  const lawnM = std({ color: '#fff', map: lawnTex().clone(), roughness: 0.95 }); lawnM.map.repeat.set(10, 1.2); lawnM.map.needsUpdate = true;
  mkm(new THREE.PlaneGeometry(BLEN + 14, 2.2), lawnM, G, [0, 0.012, 3.9], [-Math.PI / 2, 0, 0], false); mkm(new THREE.PlaneGeometry(130, 40), std({ color: '#8aa271', map: lawnTex().clone(), roughness: 0.95 }), G, [0, -0.02, -34], [-Math.PI / 2, 0, 0], false);
  // gedung: dinding facade dengan lubang jendela (tiap kelas 3 jendela seperti di dalam), selasar, atap
  const wallM = std({ color: '#f0e4cf', roughness: 0.93, map: (() => { const t = wallTex().clone(); t.repeat.set(1, 1); t.needsUpdate = true; return t; })() }), bandM = std({ color: '#93ae9f', roughness: 0.9 }), frameM = std({ color: '#8aa797', roughness: 0.62 });
  const holes = []; for (let b = 0; b < NBAY; b++) for (const dz of [-2.3, 0, 2.3]) holes.push({ x: (b - 1) * BAY + dz, y: 0.95, w: 1.75, h: 1.45 });
  // posisi jendela kelas tengah: ruang z -> x facade: x_world = -z_kelas?  (kelas diputar +90 derajat) jadi simetris; kelas lain memakai pola sama.
  const sh = new THREE.Shape(); sh.moveTo(-BLEN / 2, 0); sh.lineTo(BLEN / 2, 0); sh.lineTo(BLEN / 2, BHT); sh.lineTo(-BLEN / 2, BHT); sh.closePath();
  for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x - o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y); p.closePath(); sh.holes.push(p); }
  const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.17, bevelEnabled: false }); fg.translate(0, 0, -0.17); uvScale(fg, 2, 3.2); const facade = mkm(fg, wallM, G, [0, 0, -0.03]); facade.name = 'facade';
  mkm(rbox(BLEN, 1.1, 0.19, 0.01), bandM, G, [0, 0.55, -0.025]).name = 'wainscot_luar';                                         // pita bawah hijau sage di luar (menutupi lubang? lubang mulai y 0.95 jadi tidak)
  mkm(rbox(BLEN + 0.6, 0.35, 0.3, 0.02), std({ color: '#b2564a', roughness: 0.88 }), G, [0, BHT + 0.1, 0.1]);                  // lisplang
  // dinding belakang/samping (polos)
  mkm(new THREE.PlaneGeometry(BLEN, BHT), wallM, G, [0, BHT / 2, -BDEP], [0, Math.PI, 0]); for (const sx of [-1, 1]) mkm(new THREE.PlaneGeometry(BDEP, BHT), wallM, G, [sx * BLEN / 2, BHT / 2, -BDEP / 2], [0, sx * Math.PI / 2, 0]);
  // kelas lain: kusen + kaca hujan + isi dibelakang (kotak hangat) supaya tidak terlihat kosong
  const RGl = makeRainGlass({ seed: 777 }), glassAll = [];
  for (let b = 0; b < NBAY; b++) { if (b === 1) continue; for (const dz of [-2.3, 0, 2.3]) { const cx = (b - 1) * BAY + dz, cy = 0.95 + 0.725;
      mkm(rbox(1.9, 0.07, 0.12, 0.01), frameM, G, [cx, 0.95 + 1.45 + 0.03, 0.01]); mkm(rbox(1.9, 0.07, 0.12, 0.01), frameM, G, [cx, 0.95 - 0.03, 0.01]); mkm(rbox(0.07, 1.5, 0.12, 0.01), frameM, G, [cx - 0.9, cy, 0.01]); mkm(rbox(0.07, 1.5, 0.12, 0.01), frameM, G, [cx + 0.9, cy, 0.01]); mkm(rbox(0.05, 1.45, 0.06, 0.008), frameM, G, [cx, cy, 0.01]);
      const gm = new THREE.MeshStandardMaterial({ color: '#d7e2ea', map: RGl.pane(0.17 * (b + dz), b === 2), transparent: true, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide }); const gl = mkm(new THREE.PlaneGeometry(1.75, 1.45), gm, G, [cx, cy, 0.0], null, false); gl.renderOrder = 3; glassAll.push(gm); mkm(new THREE.PlaneGeometry(1.75, 1.45), std({ color: '#cdb994', roughness: 1 }), G, [cx, cy, -0.4], null, false); } }
  // kusen kelas tengah dari luar disediakan oleh buildClassroom; slot: kelas diputar +90 derajat, jendela kiri (x=-4 lokal) = bidang z = -0.2
  const slot = new THREE.Object3D(); slot.name = 'slot_kelas'; slot.rotation.y = Math.PI / 2; slot.position.set(0, 0, -0.2 - 4); G.add(slot);
  // selasar: lantai, 4 tiang per kelas, atap datar + papan nama
  mkm(rbox(BLEN + 0.6, 0.16, 2.6, 0.02), std({ color: '#c8c0b2', roughness: 0.7 }), G, [0, 0.08, 1.3]);                       // lantai selasar
  for (let i = 0; i <= NBAY * 2; i++) mkm(rbox(0.28, 3.1, 0.28, 0.02), std({ color: '#efe4d0', roughness: 0.9 }), G, [-BLEN / 2 + 0.3 + i * (BLEN - 0.6) / (NBAY * 2), 1.7, 2.3]);
  mkm(rbox(BLEN + 0.6, 0.22, 2.9, 0.02), std({ color: '#e7dcc6', roughness: 0.9 }), G, [0, 3.3, 1.35]); mkm(rbox(BLEN + 0.6, 0.3, 0.08, 0.01), std({ color: '#b2564a', roughness: 0.88 }), G, [0, 3.22, 2.82]);
  // atap pelana (genteng terakota lembut) di atas seluruh gedung
  const roofT = paperMat('roof', BLEN / 1.6, 4, { roughness: 0.9 }), rl = Math.hypot(BDEP / 2 + 0.7, 1.4);
  for (const sg of [1, -1]) { const r = mkm(rbox(BLEN + 1.0, 0.1, rl, 0.02), roofT, G, [0, BHT + 0.65, -BDEP / 2 + sg * (BDEP / 4 + 0.35) * 0 - 0.0 + sg * 0], [sg * Math.atan2(1.4, BDEP / 2 + 0.7), 0, 0]); r.position.z = -BDEP / 2 + sg * (BDEP / 4 + 0.3); r.position.y = BHT + 0.75; }
  // papan nama sekolah + tiang bendera
  const sc = cvs(1024, 160, (g, W, H) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, W, H); g.fillStyle = '#a3463d'; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14); g.fillStyle = '#33403a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT(84); g.fillText('SMA NEGERI 1 GAJELU', W / 2, H / 2 + 4); });
  const sign = mkm(rbox(4.2, 0.66, 0.08, 0.02), std({ map: ctex(sc, { wrap: false }), roughness: 0.75 }), G, [0, 3.88, 0.12]); sign.name = 'papan_nama'; mkm(rbox(4.3, 0.76, 0.05, 0.02), std({ color: '#7d5a3a' }), G, [0, 3.88, 0.09], null, false);
  const flag = flagMesh(); flag.scale.setScalar(2.6); flag.position.set(7.5, 8.6, 11); G.add(flag); mkm(cyl(0.05, 0.07, 9.2, 10), std({ color: '#c8c8d0', metalness: 0.3, roughness: 0.5 }), G, [7.5, 4.6, 11]); mkm(cyl(0.3, 0.3, 0.3, 14), std({ color: '#c8c0b2' }), G, [7.5, 0.15, 11]); updates.push((t) => flag.userData.wave(t, 0.03));
  // perlengkapan halaman: bangku, bak tanaman, tong sampah
  for (const x of [-6, 5.4]) { const bn = new THREE.Group(); mkm(rbox(1.5, 0.06, 0.4, 0.015), matWood(), bn, [0, 0.45, 0]); mkm(rbox(1.5, 0.3, 0.05, 0.012), matWood(), bn, [0, 0.72, -0.18]); for (const dx of [-0.65, 0.65]) mkm(rbox(0.06, 0.45, 0.4, 0.01), matLeg(), bn, [dx, 0.22, 0]); bn.position.set(x, 0.16, 2.4); G.add(bn); }
  for (const x of [-9.2, -3.3, 3.2, 9.2]) { const pl = new THREE.Group(); mkm(rbox(1.2, 0.5, 0.5, 0.03), std({ color: '#d8b189' }), pl, [0, 0.25, 0]); mkm(rbox(1.1, 0.12, 0.42, 0.04), std({ color: '#7fa56e', roughness: 0.95 }), pl, [0, 0.55, 0]); for (let i = 0; i < 6; i++) mkm(new THREE.IcosahedronGeometry(0.16 + (i % 3) * 0.04, 1), std({ color: ['#7fa56e', '#6f9561', '#8fb37a'][i % 3], flatShading: true }), pl, [-0.45 + i * 0.18, 0.72, (i % 2) * 0.06]); pl.position.set(x, 0, 3.6); G.add(pl); }
  // pohon bergoyang
  const trees = []; [[-14, 12, 1.1], [-11, 24, 1.3], [12, 20, 1.2], [15, 9, 1.0], [-17, 3, 1.4], [18, -3, 1.3], [3, 30, 1.2], [-6, 36, 1.4]].forEach(([x, z, s], i) => { const T = bigTree(seed * 17 + i, s); T.position.set(x, 0, z); G.add(T); trees.push(T); });
  updates.push((t) => { for (const T of trees) { const a = Math.sin(t * 0.55 + T.userData.phase) * 0.6 + Math.sin(t * 0.31 + T.userData.phase * 2.3) * 0.4; T.userData.crown.rotation.z = a * T.userData.amp; T.userData.crown.rotation.x = Math.sin(t * 0.43 + T.userData.phase * 1.7) * T.userData.amp * 0.6; T.userData.crown.position.x = a * 0.04; } });
  // genangan + riak (kanvas animatif)
  const rip = document.createElement('canvas'); rip.width = rip.height = 256; const rg = rip.getContext('2d'), rbase = new THREE.CanvasTexture(rip); rbase.colorSpace = THREE.SRGBColorSpace; const ripSeeds = Array.from({ length: 9 }, () => ({ x: rnd() * 256, y: rnd() * 256, per: 0.9 + rnd() * 0.9, ph: rnd() }));
  const ripTex = []; const drawRipples = (t) => { rg.clearRect(0, 0, 256, 256); for (const s of ripSeeds) for (let k = 0; k < 2; k++) { const u = (((t / s.per + s.ph + k * 0.5) % 1) + 1) % 1, r = u * 52; rg.strokeStyle = `rgba(235,242,250,${0.55 * (1 - u) * (1 - u)})`; rg.lineWidth = 1.6; rg.beginPath(); rg.ellipse(s.x, s.y, r, r * 0.9, 0, 0, TAU); rg.stroke(); } rbase.needsUpdate = true; for (const q of ripTex) q.needsUpdate = true; };
  const pm = []; for (let i = 0; i < puddles; i++) { const x = (rnd() - 0.5) * 28 + (i % 2 ? 4 : -4), z = 3 + rnd() * 20, rx = 1.1 + rnd() * 1.8, rz = 0.8 + rnd() * 1.1;
    const m = new THREE.MeshStandardMaterial({ color: '#8e98a8', roughness: 0.04, metalness: 0, envMapIntensity: 1.5, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }), puddle = mkm(new THREE.CircleGeometry(1, 28), m, G, [x, 0.012, z], [-Math.PI / 2, 0, rnd() * 3], false); puddle.scale.set(rx, rz, 1); puddle.name = 'genangan_' + i; puddle.receiveShadow = false;
    const q = rbase.clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set(rx * 0.7, rz * 0.7); q.offset.set(rnd(), rnd()); q.colorSpace = THREE.SRGBColorSpace; q.needsUpdate = true; ripTex.push(q);
    const ov = mkm(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ map: q, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, fog: false }), G, [x, 0.0135, z], [-Math.PI / 2, 0, puddle.rotation.z], false); ov.scale.set(rx, rz, 1); pm.push(puddle); }
  updates.push(drawRipples);
  // langit mendung (kubah) + hujan
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), new THREE.MeshBasicMaterial({ map: ctex(skyCanvas(), { wrap: false }), side: THREE.BackSide, fog: false, depthWrite: false })); sky.name = 'langit_mendung'; sky.renderOrder = -10; G.add(sky);
  const N = rainCount, pos = new Float32Array(N * 6), end = new Float32Array(N * 2), r3 = rng(seed * 7 + 5);
  for (let i = 0; i < N; i++) { const x = r3() * 40, y = r3() * 18, z = r3() * 40, sp = 0.85 + r3() * 0.3; for (let k = 0; k < 2; k++) { pos[i * 6 + k * 3] = x; pos[i * 6 + k * 3 + 1] = y; pos[i * 6 + k * 3 + 2] = z; end[i * 2 + k] = k; } }
  const rg2 = new THREE.BufferGeometry(); rg2.setAttribute('position', new THREE.BufferAttribute(pos, 3)); rg2.setAttribute('aEnd', new THREE.BufferAttribute(end, 1)); rg2.setAttribute('aSp', new THREE.BufferAttribute(Float32Array.from({ length: N * 2 }, (_, i) => 0.85 + ((Math.imul(i >> 1, 2654435761) >>> 8) % 300) / 1000), 1));
  const rainM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uCam: { value: V3() }, uDen: { value: 1 }, uCol: { value: new THREE.Color('#d6dde8') } },
    vertexShader: `attribute float aEnd; attribute float aSp; uniform float uT; uniform vec3 uCam; uniform float uDen; varying float vA; void main(){ vec3 b = position; float fall = 11.0*aSp; float y = mod(b.y - uT*fall, 18.0); vec3 p = vec3(b.x, y, b.z); p.x -= (18.0 - y) * 0.09; p = uCam + (mod(p - uCam + vec3(20.,0.,20.), vec3(40.,18.,40.)) - vec3(20.,0.,20.)); p.y = y;
      float tail = aEnd > 0.5 ? 0.0 : 0.55; p.y += tail; p.x += tail*0.05; vec4 mv = modelViewMatrix * vec4(p,1.0); gl_Position = projectionMatrix * mv; float d = length(mv.xyz); vA = (1.0 - smoothstep(14.0, 38.0, d)) * smoothstep(0.0, 0.7, p.y) * (aEnd > 0.5 ? 1.0 : 0.25) * uDen; }`,
    fragmentShader: `uniform vec3 uCol; varying float vA; void main(){ gl_FragColor = vec4(uCol, vA * 0.75); }` });
  const rain = new THREE.LineSegments(rg2, rainM); rain.frustumCulled = false; rain.name = 'hujan'; rain.renderOrder = 5; G.add(rain);
  // cahaya luar: hemisphere dingin + matahari lembut dari kiri-depan (menembus jendela kelas ke dalam)
  const hemi = new THREE.HemisphereLight('#c3cfff', '#a9a29a', 1.2), key = new THREE.DirectionalLight('#dfe8ff', 1.6); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.position.set(-7, 9, 16); key.target.position.set(0, 1, -2);
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, near: 1, far: 60 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.04; const rimL = new THREE.DirectionalLight('#a9b4ff', 0.3); rimL.position.set(8, 5, -12); const lights = new THREE.Group(); lights.name = 'cahaya_luar'; lights.add(hemi, key, key.target, rimL); G.add(lights);
  const state = { rain: 1 }; const setLight = (u) => { const p = lightAt(u); hemi.color.set(p.hemiSky); hemi.groundColor.set(p.hemiGnd); hemi.intensity = p.hemi; key.color.set(p.key); key.intensity = p.keyI * (1 + 0.15 * p.sun); key.shadow.radius = p.keyR; key.position.set(lerp(-7, -9, p.sun), lerp(9, 4.6, p.sun), 16); G.userData.exposureHint = p.ex; rainM.uniforms.uCol.value.set(p.view).multiplyScalar(0.62).lerp(new THREE.Color('#7f8ca3'), 0.35); return p; };
  const setRain = (r) => { state.rain = r; rainM.uniforms.uDen.value = r; rg2.setDrawRange(0, Math.floor(N * 2 * clamp01(r))); for (const g of glassAll) { /* kaca luar ikut kaca dalam */ } };
  const focus = (x, z, r = 14) => { key.target.position.set(x, 0, z); key.position.set(x - 7, 9, z + 16); Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r }); key.shadow.camera.updateProjectionMatrix(); };
  const update = (t, camera) => { RGl.draw(t, state.rain); updates.forEach((f) => f(t)); rainM.uniforms.uT.value = t; if (camera) rainM.uniforms.uCam.value.copy(camera.position); sky.position.copy(camera ? camera.position : V3()); };
  const mountClassroom = (cls) => { const g = cls.group || cls; slot.add(g); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); cls.useExternalLight?.(true); cls.setCut?.({ ceiling: false }); return g; };
  setLight(0); update(0, null);
  return { group: G, update, setLight, setRain, focus, mountClassroom, slot, lights: { hemi, key, rimL }, trees, puddles: pm, rain, sky, size: { w: BLEN, d: BDEP, h: BHT }, windowCenter: V3(0, 1.675, 0) };
}
