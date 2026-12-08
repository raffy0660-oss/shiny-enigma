// =====================================================================================================================
// Ep4 "Berburu Harta Karun" - properti dan lokasi untuk PART 1 (art director 3D, 2 Des 2026).
// Semua fungsi build* deterministik (rng berbenih, tanpa Math.random/Date), mengembalikan { group, ... , update(t) bila beranimasi }.
// Bingkai lokal: tanah y = 0, depan = +z, satuan meter. Material matte pastel (roughness tinggi, tanpa metal), kanvas prosedural tajam.
//   drawWaveSymbol(ctx,x,y,size)      simbol tiga gelombang (SATU gambar untuk peta, saluran, batu air terjun)
//   buildTreasureMap({unroll})        kertas peta tua; setUnroll(u) 0 = gulungan .. 1 = terbentang penuh
//   buildBottleMap()                  botol kaca + gabus + gulungan peta di dalam; setCork(u), setScrollOut(u)
//   buildMapTable(), dressLiving(LV)  meja untuk peta di ruang tengah rumah Satria (buildLiving di gjrooms.js)
//   buildPipe(), buildBeringinSite()  pipa besi berkarat + tanah/galian di akar beringin (setDig(u, ext))
//   buildShovel()                     sekop/cangkul (titik genggam palm)
//   dressTeras(H), buildWarungFront(), buildWargaFront()   teras Satria, depan toko Bu Wati, rumah warga (S7)
//   buildBambooGrove(), buildChannel(), buildTrail(), ROUTE_P1   bambu, saluran air tua, jalur, spline rute
// Panggil `await ensureEp4Fonts()` sebelum build pertama bila halaman memuat font M/O (huruf kompas di peta).
// =====================================================================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildHeroHouse } from './gjhouse.js';

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const cvs = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const ctex = (c, { srgb = true, rx = 1, ry = 1, wrap = true } = {}) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; return t; };
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
const _cache = {}; const cached = (k, f) => (_cache[k] ??= f());
export async function ensureEp4Fonts() { try { await document.fonts.load('900 40px M'); await document.fonts.load('700 40px O'); } catch (e) { /* font opsional */ } }
// blobs lembut: tpl = 'rgba(r,g,b,A)'
const blobs = (g, w, h, rnd, n, r0, r1, tpl, a, wrap = false) => { for (let i = 0; i < n; i++) { const x0 = rnd() * w, y0 = rnd() * h, r = r0 + (r1 - r0) * rnd(); for (const ox of wrap ? [-w, 0, w] : [0]) for (const oy of wrap ? [-h, 0, h] : [0]) { const x = x0 + ox, y = y0 + oy; if (x + r < 0 || y + r < 0 || x - r > w || y - r > h) continue; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, tpl.replace('A', a)); gr.addColorStop(1, tpl.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } } };
// tinggi (kanvas abu-abu) -> peta normal tangent-space (GL, Y+), data (bukan sRGB)
function normalFromCanvas(hc, strength = 2, repeat = true) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data, oc = document.createElement('canvas'); oc.width = w; oc.height = h;
  const og = oc.getContext('2d'), img = og.createImageData(w, h);
  const H = (x, y) => { x = repeat ? ((x % w) + w) % w : Math.min(w - 1, Math.max(0, x)); y = repeat ? ((y % h) + h) % h : Math.min(h - 1, Math.max(0, y)); return src[(y * w + x) * 4] / 255; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
  og.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(oc); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}
const greyFill = (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); };
const mkm = (geo, mat, parent, pos = [0, 0, 0], rot, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = shadow; m.receiveShadow = true; if (parent) parent.add(m); return m; };
const rbox = (w, h, d, r = 0.01) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

// angin: ayun halus murni fungsi uT (frekuensi < 1 Hz, aman untuk 24 fps). Dipasang pada material instancing.
// attr:true -> pangkal ayunan dibaca dari atribut instance aBase (daun yang menempel di ujung batang).
function windify(mat, uT, key, { amp = 0.12, hMax = 1, attr = false, flutter = 0 } = {}) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT; sh.uniforms.uAmp = { value: amp }; sh.uniforms.uHMax = { value: hMax }; sh.uniforms.uFl = { value: flutter };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT; uniform float uAmp; uniform float uHMax; uniform float uFl;\n${attr ? 'attribute vec3 aBase;' : ''}`)
      .replace('#include <project_vertex>', `
        vec4 mvPosition = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
          vec3 ib = ${attr ? 'aBase' : 'instanceMatrix[3].xyz'};
        #else
          vec3 ib = vec3(0.0);
        #endif
        float hh = max(mvPosition.y - ib.y, 0.0);
        float kk = uAmp * (hh * hh) / (uHMax * uHMax);
        float ph = ib.x * 0.9 + ib.z * 0.7;
        mvPosition.x += kk * (sin(uT * 0.9 + ph) * 0.65 + sin(uT * 0.47 + ph * 1.7) * 0.35);
        mvPosition.z += kk * (sin(uT * 0.7 + ph * 1.3 + 2.0) * 0.6 + sin(uT * 0.41 + ph) * 0.4) * 0.7;
        mvPosition.y += uFl * sin(uT * 3.1 + mvPosition.x * 7.0 + mvPosition.z * 5.0) * 0.5;
        mvPosition.x += uFl * sin(uT * 2.3 + position.y * 9.0 + ph * 3.0);
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`);
  };
  mat.customProgramCacheKey = () => key;
}

// =====================================================================================================================
// 1. SIMBOL TIGA GELOMBANG: satu fungsi, dipakai identik di peta, ukiran saluran, dan batu air terjun
// =====================================================================================================================
export const WAVE_SYMBOL = { lines: 3, periods: 1.5, lineWidth: 0.085, gap: 0.27, amp: 0.11, width: 1.0 };
/** Gambar simbol tiga gelombang berpusat di (x,y), lebar = size. Warna = ctx.strokeStyle milik pemanggil. */
export function drawWaveSymbol(g, x, y, size) {
  const S = WAVE_SYMBOL, lw = size * S.lineWidth, gap = size * S.gap, amp = size * S.amp, w = size * S.width;
  g.save(); g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let k = -1; k <= 1; k++) { g.beginPath(); for (let i = 0; i <= 64; i++) { const u = i / 64, px = x + (u - 0.5) * w, py = y + k * gap + Math.sin(u * TAU * S.periods) * amp; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); }
  g.restore();
}
/** Dekal ukiran (batu): { map: warna+alfa sRGB, normalMap, w, h }. draw(g,W,H,mode) menggambar goresan (mode 'ink'|'height'). */
export function carvedDecal(W, H, draw, { depthStrength = 6, alpha = 0.62 } = {}) {
  const ink = cvs(W, H, (g) => { g.clearRect(0, 0, W, H); g.strokeStyle = `rgba(44,32,24,${alpha})`; g.fillStyle = `rgba(44,32,24,${alpha})`; draw(g, W, H, 'ink'); });
  const hc = cvs(W, H, (g) => { greyFill(g, W, H); g.filter = `blur(${Math.max(1.5, W / 220)}px)`; g.strokeStyle = '#000'; g.fillStyle = '#000'; draw(g, W, H, 'height'); g.filter = 'none'; });
  const nm = normalFromCanvas(hc, depthStrength, false);
  return { map: ctex(ink, { wrap: false }), normalMap: nm };
}

// =====================================================================================================================
// 2. PETA HARTA KARUN (kanvas peta + kertas yang bisa dibuka)
// =====================================================================================================================
const MAP_W = 1536, MAP_H = 2304;
const INK = '#5b4129', INK2 = '#7a5a3a', GREEN = '#a9bd82', GREEN2 = '#869f64', BARK = '#a58360', WATER = '#93bcc0', REDX = '#b4533c', ROOF = '#c98c64';
function wob(rnd, pts, a) { return pts.map(([x, y]) => [x + (rnd() - 0.5) * a, y + (rnd() - 0.5) * a]); }
function drawMapCanvas() {
  const W = MAP_W, H = MAP_H;
  return cvs(W, H, (g) => {
    const rnd = rng(4101), r = (a, b) => a + (b - a) * rnd();
    // kertas tua: krem hangat, noda teh, serat, tepi menggelap
    const gr = g.createLinearGradient(0, 0, W * 0.35, H); gr.addColorStop(0, '#ecd9ae'); gr.addColorStop(0.5, '#e7d2a4'); gr.addColorStop(1, '#ddc493'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    blobs(g, W, H, rnd, 26, 120, 420, 'rgba(176,128,70,A)', 0.10); blobs(g, W, H, rnd, 22, 90, 300, 'rgba(255,246,222,A)', 0.16); blobs(g, W, H, rnd, 9, 40, 120, 'rgba(140,96,52,A)', 0.16);
    for (let i = 0; i < 520; i++) { g.strokeStyle = `rgba(${rnd() > 0.5 ? '255,248,226' : '130,96,56'},${r(0.03, 0.08)})`; g.lineWidth = r(1, 2.4); g.beginPath(); const x = rnd() * W, y = rnd() * H; g.moveTo(x, y); g.lineTo(x + r(-80, 80), y + r(-30, 30)); g.stroke(); }
    // lipatan bekas dilipat
    for (const [x0, y0, x1, y1] of [[W / 2, 0, W / 2, H], [0, H / 3, W, H / 3], [0, 2 * H / 3, W, 2 * H / 3]]) { g.strokeStyle = 'rgba(110,74,40,.20)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(255,248,230,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 3, y0 + 3); g.lineTo(x1 + 3, y1 + 3); g.stroke(); }
    // bingkai ganda
    g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(72, 72, W - 144, H - 144); g.lineWidth = 2.5; g.strokeRect(96, 96, W - 192, H - 192);
    // ---- jalur putus-putus (digambar dulu supaya gambar di atasnya) ----
    const route = [[420, 2040], [520, 1930], [640, 1800], [800, 1700], [930, 1580], [1020, 1420], [1130, 1250], [1180, 1110], [1060, 960], [900, 860], [740, 760], [600, 660], [500, 520], [430, 360], [380, 200], [340, 0]];
    const curve = new THREE.CatmullRomCurve3(route.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal'); const cp = curve.getSpacedPoints(400);
    g.strokeStyle = '#a2432f'; g.lineWidth = 11; g.lineCap = 'round'; g.setLineDash([36, 30]); g.beginPath(); cp.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); g.setLineDash([]);
    // titik awal
    g.fillStyle = '#a2432f'; g.beginPath(); g.arc(route[0][0], route[0][1], 22, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    // ---- kampung (rumah kecil) di bawah ----
    const hut = (x, y, s, rf) => { g.fillStyle = '#e4cfa0'; g.strokeStyle = INK; g.lineWidth = 5; g.fillRect(x - 60 * s, y - 70 * s, 120 * s, 70 * s); g.strokeRect(x - 60 * s, y - 70 * s, 120 * s, 70 * s);
      g.fillStyle = rf; g.beginPath(); g.moveTo(x - 78 * s, y - 70 * s); g.lineTo(x, y - 128 * s); g.lineTo(x + 78 * s, y - 70 * s); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK2; g.fillRect(x - 12 * s, y - 40 * s, 24 * s, 40 * s); };
    hut(300, 2150, 1.0, ROOF); hut(560, 2200, 0.85, '#b9795a'); hut(170, 2060, 0.8, ROOF);
    // ---- beringin (gambar pertama): tajuk berawan, batang melebar, akar gantung, akar papan, tanda silang di akar ----
    { const bx = 560, by = 1700; const cl = [[-190, -400, 150], [0, -470, 195], [195, -395, 160], [-95, -310, 140], [120, -290, 145], [-255, -260, 112], [262, -262, 118]];
      g.lineWidth = 11; g.strokeStyle = INK; for (const [dx, dy, rr] of cl) { g.beginPath(); g.arc(bx + dx, by + dy, rr, 0, TAU); g.stroke(); }
      g.fillStyle = GREEN; for (const [dx, dy, rr] of cl) { g.beginPath(); g.arc(bx + dx, by + dy, rr - 5, 0, TAU); g.fill(); }
      g.save(); g.beginPath(); for (const [dx, dy, rr] of cl) { g.moveTo(bx + dx + rr - 5, by + dy); g.arc(bx + dx, by + dy, rr - 5, 0, TAU); } g.clip();
      g.fillStyle = 'rgba(110,140,84,.55)'; for (const [dx, dy, rr] of cl) { g.beginPath(); g.arc(bx + dx + rr * 0.28, by + dy + rr * 0.34, rr * 0.8, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(70,92,52,.55)'; g.lineWidth = 3; for (let i = 0; i < 90; i++) { const x = bx + r(-340, 340), y = by + r(-600, -150); g.beginPath(); g.arc(x, y, r(10, 20), 0.2, 2.6); g.stroke(); } g.restore();
      // akar gantung
      g.strokeStyle = INK2; g.lineWidth = 5; for (let i = 0; i < 17; i++) { const x = bx + (i - 8) * 30 + r(-8, 8), y0 = by - 260 + Math.abs(i - 8) * 4, ln = r(150, 260) - Math.abs(i - 8) * 8; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + r(-14, 14), y0 + ln * 0.3, x + r(-14, 14), y0 + ln * 0.7, x + r(-6, 6), y0 + ln); g.stroke(); }
      // batang + akar papan
      g.fillStyle = BARK; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(bx - 230, by + 20); g.bezierCurveTo(bx - 120, by - 20, bx - 70, by - 90, bx - 62, by - 300); g.lineTo(bx + 62, by - 300); g.bezierCurveTo(bx + 76, by - 90, bx + 130, by - 20, bx + 240, by + 20); g.bezierCurveTo(bx + 120, by + 40, bx - 120, by + 40, bx - 230, by + 20); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(80,56,36,.6)'; g.lineWidth = 3.5; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(bx + i * 18, by - 290); g.bezierCurveTo(bx + i * 26, by - 180, bx + i * 38, by - 80, bx + i * 54, by + 20); g.stroke(); }
      // tanda silang di dekat akar
      g.strokeStyle = REDX; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx + 250, by + 70); g.lineTo(bx + 350, by + 170); g.moveTo(bx + 350, by + 70); g.lineTo(bx + 250, by + 170); g.stroke();
      g.strokeStyle = 'rgba(91,65,41,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(bx + 300, by + 120, 92, 0, TAU); g.stroke(); }
    // ---- rumpun bambu (kanan tengah) ----
    { const bx = 1190, by = 1180; for (let i = 0; i < 7; i++) { const x = bx + (i - 3) * 34 + r(-6, 6), ln = r(300, 430), lean = r(-18, 18); g.strokeStyle = INK; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, by); g.lineTo(x + lean, by - ln); g.stroke();
        g.strokeStyle = '#b9c27a'; g.lineWidth = 15; g.beginPath(); g.moveTo(x, by); g.lineTo(x + lean, by - ln); g.stroke(); g.strokeStyle = INK; g.lineWidth = 4; for (let k = 1; k < 6; k++) { const u = k / 6; g.beginPath(); g.moveTo(x + lean * u - 12, by - ln * u); g.lineTo(x + lean * u + 12, by - ln * u); g.stroke(); }
        g.fillStyle = GREEN2; g.strokeStyle = INK; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const a = -0.9 + k * 0.6 + r(-0.15, 0.15), lx = x + lean, ly = by - ln; g.save(); g.translate(lx, ly + k * 14); g.rotate(a - Math.PI / 2); g.beginPath(); g.ellipse(46, 0, 52, 11, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); } }
      g.strokeStyle = INK2; g.lineWidth = 4; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(bx - 130 + i * 24, by + 8); g.lineTo(bx - 120 + i * 24, by - 14); g.stroke(); } }
    // ---- saluran air tua (kiri atas): dua tepi berombak diagonal + batu + panah aliran ----
    { const a = [[330, 900], [520, 800], [700, 710], [880, 640], [1060, 600]], b = a.map(([x, y]) => [x - 30, y + 90]);
      g.fillStyle = 'rgba(147,188,192,.6)'; g.beginPath(); a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); [...b].reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round'; for (const L of [a, b]) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
      g.fillStyle = '#d6c398'; g.lineWidth = 4; for (let i = 0; i < 12; i++) { const L = i % 2 ? a : b, k = (i >> 1) % 4, x = lerp(L[k][0], L[k + 1][0], 0.5) + r(-30, 30), y = lerp(L[k][1], L[k + 1][1], 0.5) + (i % 2 ? -34 : 34); g.beginPath(); g.ellipse(x, y, r(22, 34), r(14, 22), r(-0.5, 0.5), 0, TAU); g.fill(); g.stroke(); }
      g.strokeStyle = '#4f7a80'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { const x = lerp(a[0][0], a[4][0], 0.15 + i * 0.22), y = lerp(a[0][1], a[4][1], 0.15 + i * 0.22) + 42; g.beginPath(); g.moveTo(x - 20, y - 12); g.lineTo(x + 8, y); g.lineTo(x - 20, y + 12); g.stroke(); } }
    // ---- simbol tiga gelombang pada batu bertanda (kiri-tengah atas) ----
    { const cx = 330, cy = 540; g.fillStyle = '#d8c598'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(cx - 190, cy - 190, 380, 380, 56); g.fill(); g.stroke(); g.lineWidth = 3; g.beginPath(); g.roundRect(cx - 168, cy - 168, 336, 336, 42); g.stroke();
      g.strokeStyle = INK; drawWaveSymbol(g, cx, cy, 250); }
    // ---- kompas (kanan atas): U T S B ----
    { const cx = 1185, cy = 400, R = 140; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R * 0.78, 0, TAU); g.stroke();
      const pt = (a, l, w) => { g.beginPath(); g.moveTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); g.lineTo(cx + Math.sin(a + Math.PI / 2) * w, cy - Math.cos(a + Math.PI / 2) * w); g.lineTo(cx + Math.sin(a - Math.PI / 2) * w, cy - Math.cos(a - Math.PI / 2) * w); g.closePath(); g.fill(); };
      g.fillStyle = REDX; pt(0, R * 0.95, 24); g.fillStyle = INK; pt(Math.PI / 2, R * 0.9, 20); pt(Math.PI, R * 0.9, 20); pt(-Math.PI / 2, R * 0.9, 20);
      g.fillStyle = 'rgba(91,65,41,.5)'; for (const a of [Math.PI / 4, 3 * Math.PI / 4, -Math.PI / 4, -3 * Math.PI / 4]) pt(a, R * 0.55, 10);
      g.fillStyle = INK; g.font = '900 74px M, Oswald, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('U', cx, cy - R - 58); g.fillText('S', cx, cy + R + 60); g.fillText('T', cx + R + 54, cy + 4); g.fillText('B', cx - R - 54, cy + 4); }
    // ---- skala (garis berpetak tanpa angka) ----
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(1000, 2120); g.lineTo(1330, 2120); g.stroke(); for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(1000 + i * 55, 2106); g.lineTo(1000 + i * 55, 2134); g.stroke(); }
    // tepi gosong
    for (const [x0, y0, x1, y1, ex, ey] of [[0, 0, 0, H, 1, 0], [W, 0, W, H, -1, 0], [0, 0, W, 0, 0, 1], [0, H, W, H, 0, -1]]) { const gg = g.createLinearGradient(x0, y0, x0 + ex * 150, y0 + ey * 150); gg.addColorStop(0, 'rgba(120,76,36,.55)'); gg.addColorStop(1, 'rgba(120,76,36,0)'); g.fillStyle = gg; g.fillRect(0, 0, W, H); }
  });
}
// alfa tepi sobek: bagian dalam putih; tepi bergerigi + 4 sudut sedikit lecet
function drawMapAlpha() {
  const W = MAP_W, H = MAP_H;
  return cvs(W, H, (g) => { const rnd = rng(77), r = (a, b) => a + (b - a) * rnd(); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.beginPath(); const e = () => r(0, 12);
    g.moveTo(0, 0); for (let x = 0; x <= W; x += 22) g.lineTo(x, e()); for (let y = 0; y <= H; y += 22) g.lineTo(W - e(), y); for (let x = W; x >= 0; x -= 22) g.lineTo(x, H - e()); for (let y = H; y >= 0; y -= 22) g.lineTo(e(), y); g.closePath(); g.fill();
    g.fillStyle = '#000'; for (const [cx, cy] of [[0, 0], [W, 0], [0, H], [W, H]]) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (cx ? -1 : 1) * r(20, 44), cy); g.lineTo(cx, cy + (cy ? -1 : 1) * r(20, 44)); g.closePath(); g.fill(); } });
}
function mapTextures() {
  return cached('map', () => {
    const front = drawMapCanvas();
    const back = cvs(768, 1152, (g, w, h) => { const rnd = rng(9); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#e0c997'); gr.addColorStop(1, '#d3b784'); g.fillStyle = gr; g.fillRect(0, 0, w, h); blobs(g, w, h, rnd, 20, 60, 220, 'rgba(150,104,56,A)', 0.14); blobs(g, w, h, rnd, 14, 60, 180, 'rgba(255,244,214,A)', 0.14);
      g.save(); g.globalAlpha = 0.07; g.translate(w, 0); g.scale(-1, 1); g.drawImage(front, 0, 0, w, h); g.restore(); });
    const nh = cvs(1024, 1536, (g, w, h) => { greyFill(g, w, h); const rnd = rng(31); for (let i = 0; i < 1400; i++) { g.strokeStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.05 + rnd() * 0.1})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 90, y + (rnd() - 0.5) * 40); g.stroke(); }
      for (const [x0, y0, x1, y1] of [[w / 2, 0, w / 2, h], [0, h / 3, w, h / 3], [0, 2 * h / 3, w, 2 * h / 3]]) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } });
    return { front: ctex(front, { wrap: false }), back: ctex(back, { wrap: false }), alpha: ctex(drawMapAlpha(), { srgb: false, wrap: false }), normal: normalFromCanvas(nh, 1.4, false) };
  });
}

/**
 * buildTreasureMap({ unroll=1, width=0.30, length=0.45 }) -> { group, setUnroll(u), unroll, coilCenter(v), info }
 * Kertas melintang X (lebar) dan membentang ke -z (panjang). Tepi dekat (z=0) tetap, gulungan menggelinding menjauh ke -z.
 * Gambar peta terbaca tegak bila kamera atas memakai up = -z (pengamat di sisi +z). u=0 gulungan rapat, u=1 datar.
 */
export function buildTreasureMap({ unroll = 1, width = 0.30, length = 0.45, rhoIn = 0.006, pack = 0.0032 } = {}) {
  const T = mapTextures(), NS = 260, NV = 12, W = width, L = length;
  const pos = new Float32Array((NS + 1) * (NV + 1) * 3), uv = new Float32Array((NS + 1) * (NV + 1) * 2), idx = [];
  for (let j = 0; j <= NS; j++) for (let i = 0; i <= NV; i++) { const k = j * (NV + 1) + i; uv[k * 2] = i / NV; uv[k * 2 + 1] = j / NS; }
  for (let j = 0; j < NS; j++) for (let i = 0; i < NV; i++) { const a = j * (NV + 1) + i, b = a + 1, c = a + NV + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const front = new THREE.Mesh(geo, std({ map: T.front, normalMap: T.normal, normalScale: new THREE.Vector2(0.5, 0.5), alphaMap: T.alpha, alphaTest: 0.5, roughness: 0.95, color: '#fff6e4' }));
  const back = new THREE.Mesh(geo, std({ map: T.back, alphaMap: T.alpha, alphaTest: 0.5, roughness: 0.95, side: THREE.BackSide, color: '#fff6e4' }));
  for (const m of [front, back]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; }
  const G = new THREE.Group(); G.name = 'treasureMap'; G.add(front, back);
  let cur = 1, cc = V3();
  function setUnroll(u) {
    u = clamp01(u); cur = u; const f = L * u, Lr = L - f; let n = 0, rOut = 0;
    if (Lr > 1e-6) { n = (-TAU * rhoIn + Math.sqrt(TAU * TAU * rhoIn * rhoIn + 4 * Math.PI * pack * Lr)) / (TAU * pack); rOut = rhoIn + n * pack; }
    for (let j = 0; j <= NS; j++) {
      const a = L * j / NS; let p, y;
      if (a <= f) { p = a; y = 0; } else { const aa = a - f, disc = Math.max(0, rOut * rOut - pack * aa / Math.PI), th = (rOut - Math.sqrt(disc)) / (pack / TAU), rho = rOut - pack * th / TAU; p = f + rho * Math.sin(th); y = rOut - rho * Math.cos(th); }
      const flat = a <= f ? clamp01((f - a) / 0.06) : 0;
      for (let i = 0; i <= NV; i++) { const x = (i / NV - 0.5) * W, e = Math.abs(x / (W / 2)), k = (j * (NV + 1) + i) * 3;
        pos[k] = x; pos[k + 1] = y + flat * (0.0045 * e * e * e + 0.0012 * Math.sin(a * 38 + x * 22)) + 0.0004; pos[k + 2] = -p; }
    }
    cc.set(0, rOut, -f); geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  }
  setUnroll(unroll);
  return { group: G, setUnroll, get unroll() { return cur; }, coilCenter(t = V3()) { return t.copy(cc); }, info: { width: W, length: L }, front, back };
}

// =====================================================================================================================
// 3. BOTOL KACA + GABUS + GULUNGAN PETA
// =====================================================================================================================
function corkTextures() {
  return cached('cork', () => {
    const c = cvs(256, 256, (g, w, h) => { const rnd = rng(5); g.fillStyle = '#c9a676'; g.fillRect(0, 0, w, h); blobs(g, w, h, rnd, 20, 20, 70, 'rgba(160,118,70,A)', 0.4); blobs(g, w, h, rnd, 14, 15, 50, 'rgba(235,206,160,A)', 0.4); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(95,66,38,${0.25 + rnd() * 0.3})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 2, rnd() * 3, 0, TAU); g.fill(); } });
    const hc = cvs(256, 256, (g, w, h) => { greyFill(g, w, h); const rnd = rng(6); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.25 + rnd() * 0.4})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 3.5, 1 + rnd() * 2.5, rnd() * 3, 0, TAU); g.fill(); } });
    return { map: ctex(c), normal: normalFromCanvas(hc, 3) };
  });
}
function glassMaterial(tint = '#c7e6dc') {
  const m = new THREE.MeshPhysicalMaterial({ color: tint, transparent: true, opacity: 0.30, roughness: 0.06, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.1, envMapIntensity: 1.3, depthWrite: false, side: THREE.FrontSide });
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float frG = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.4);\n diffuseColor.a = mix(diffuseColor.a, 0.82, frG);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'ep4glass'; return m;
}
const BOTTLE_OUT = [[0, 0], [0.05, 0], [0.066, 0.014], [0.072, 0.045], [0.072, 0.24], [0.062, 0.285], [0.04, 0.325], [0.031, 0.345], [0.031, 0.395], [0.0365, 0.402], [0.0365, 0.418], [0.027, 0.418],
  [0.027, 0.345], [0.034, 0.325], [0.058, 0.285], [0.068, 0.24], [0.068, 0.048], [0.05, 0.016], [0, 0.012]];
/**
 * buildBottleMap({ cork=0, scrollOut=0, mapUnroll=0 }) -> { group, map (buildTreasureMap), cork (Object3D), setCork(u), setScrollOut(u), releaseCork(parent), releaseMap(parent), height }
 * Botol tegak (alas di y=0), tinggi 0,418 m. setCork: 0 menempel .. 0.5 terangkat lepas .. 1 tergeletak di meja di samping (+x).
 * setScrollOut: 0 gulungan di dalam .. 1 gulungan keluar penuh di atas leher botol. releaseMap memindahkan gulungan ke parent lain tanpa melompat.
 */
export function buildBottleMap({ cork = 0, scrollOut = 0 } = {}) {
  const G = new THREE.Group(); G.name = 'bottleMap';
  const glass = mkm(lathe(BOTTLE_OUT, 48), glassMaterial(), G, [0, 0, 0], null, true); glass.renderOrder = 2;
  // debu/kerak tipis di dasar botol (pasir kering)
  mkm(new THREE.CylinderGeometry(0.06, 0.064, 0.008, 28), std({ color: '#cdb98f', roughness: 1 }), G, [0, 0.016, 0], null, false);
  // gulungan peta di dalam
  const map = buildTreasureMap({ unroll: 0 }); map.setUnroll(0); const cc = map.coilCenter(); const slot = new THREE.Group(); G.add(slot);
  map.group.rotation.z = Math.PI / 2; map.group.position.set(cc.y, 0, -cc.z); slot.add(map.group); slot.position.y = 0.19; slot.rotation.z = 0.035;
  // tali rami di leher + gabus
  const twine = std({ color: '#c4ae82', roughness: 1 }); for (let k = 0; k < 4; k++) mkm(new THREE.TorusGeometry(0.0325, 0.0017, 6, 28), twine, G, [0, 0.372 + k * 0.0055, 0], [Math.PI / 2, 0, 0], false); mkm(new THREE.SphereGeometry(0.006, 8, 6), twine, G, [0.033, 0.38, 0], null, false);
  const C = corkTextures(), cg = new THREE.Group(); G.add(cg);
  const corkMesh = mkm(lathe([[0, 0], [0.0245, 0], [0.0262, 0.03], [0.030, 0.045], [0.0318, 0.052], [0.0314, 0.062], [0.0, 0.062]], 28), std({ map: C.map, normalMap: C.normal, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 1 }), cg, [0, 0, 0]);
  cg.position.set(0, 0.375, 0);
  function setCork(u) { u = clamp01(u); const a = ss(0, 0.5, u), b = ss(0.5, 1, u);
    cg.position.set(0.30 * b, lerp(0.375 + 0.075 * a, 0.03, b), 0.04 * b); cg.rotation.set(0, a * TAU * 1.5, -b * Math.PI / 2); }
  function setScrollOut(u) { u = clamp01(u); slot.position.y = 0.19 + 0.44 * ss(0, 1, u); slot.rotation.z = lerp(0.035, -0.22, ss(0.6, 1, u)); }
  setCork(cork); setScrollOut(scrollOut);
  return { group: G, map, cork: cg, corkMesh, glass, slot, setCork, setScrollOut, height: 0.418,
    releaseCork(parent) { parent.attach(cg); }, releaseMap(parent) { parent.attach(map.group); } };
}

// =====================================================================================================================
// 4. MEJA UNTUK PETA (ruang tengah rumah Satria)
// =====================================================================================================================
export function buildMapTable({ w = 1.1, d = 0.7, h = 0.72 } = {}) {
  const G = new THREE.Group(); G.name = 'mapTable';
  const wood = cached('tblWood', () => { const c = cvs(512, 512, (g, W, H) => { const rnd = rng(3); g.fillStyle = '#9c6a40'; g.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '70,40,20' : '200,150,100'},${0.08 + rnd() * 0.1})`; g.fillRect(0, i * (H / 6), W, H / 6 - 3); g.fillStyle = 'rgba(40,20,10,.3)'; g.fillRect(0, i * (H / 6), W, 3); }
      for (let k = 0; k < 120; k++) { g.strokeStyle = `rgba(60,34,16,${0.05 + rnd() * 0.12})`; g.lineWidth = 1 + rnd() * 2; const y = rnd() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + (rnd() - 0.5) * 12, W * 0.7, y + (rnd() - 0.5) * 12, W, y + (rnd() - 0.5) * 6); g.stroke(); } });
    const hc = cvs(512, 512, (g, W, H) => { greyFill(g, W, H); const rnd = rng(4); for (let k = 0; k < 200; k++) { g.strokeStyle = `rgba(0,0,0,${0.1 + rnd() * 0.2})`; g.lineWidth = 1 + rnd() * 2; const y = rnd() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + (rnd() - 0.5) * 12, W * 0.7, y + (rnd() - 0.5) * 12, W, y); g.stroke(); } });
    return { map: ctex(c), normal: normalFromCanvas(hc, 2) }; });
  const topM = std({ map: wood.map, normalMap: wood.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.7 });
  mkm(rbox(w, 0.05, d, 0.012), topM, G, [0, h - 0.025, 0]); mkm(rbox(w - 0.12, 0.07, d - 0.12, 0.01), std({ color: '#7a4e2c', roughness: 0.8 }), G, [0, h - 0.085, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mkm(new THREE.CylinderGeometry(0.03, 0.022, h - 0.05, 12), std({ color: '#7a4e2c', roughness: 0.8 }), G, [sx * (w / 2 - 0.06), (h - 0.05) / 2, sz * (d / 2 - 0.06)]);
  // taplak kotak-kotak pastel (runner) agar peta krem terbaca
  const cloth = cached('tblCloth', () => { const c = cvs(512, 512, (g, W, H) => { g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(122,168,172,.55)'; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 64, 0, 64, H); g.fillRect(0, i * 64, W, 64); } g.fillStyle = 'rgba(70,110,118,.25)'; for (let i = 0; i < 8; i += 2) for (let j = 0; j < 8; j += 2) g.fillRect(i * 64, j * 64, 64, 64);
 }); const hc = cvs(256, 256, (g, W, H) => { greyFill(g, W, H); g.fillStyle = '#9a9a9a'; for (let i = 0; i < W; i += 4) { g.fillRect(i, 0, 2, H); g.fillRect(0, i, W, 2); } }); return { map: ctex(c, { rx: 4, ry: 2.6 }), normal: normalFromCanvas(hc, 1.6) }; });
  cloth.normal.repeat.set(4 * 8, 2.6 * 8);
  mkm(new THREE.PlaneGeometry(w * 0.86, d * 0.9), std({ map: cloth.map, normalMap: cloth.normal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 1 }), G, [0, h + 0.0012, 0], [-Math.PI / 2, 0, 0], false);
  return { group: G, topY: h, size: { w, d, h } };
}
/** Taruh meja + (opsional) sinar jendela ke ruang tengah. LV = hasil buildLiving(). Mengembalikan titik taruh botol/peta (koordinat LV.group). */
export function dressLiving(LV, { x = -0.35, z = 1.0, beam = true } = {}) {
  const T = buildMapTable(); T.group.position.set(x, 0.026, z); T.group.rotation.y = 0; LV.group.add(T.group);
  let spot = null;
  if (beam) { spot = new THREE.SpotLight('#ffcf94', 7, 9, 0.42, 0.7, 1.4); spot.position.set(3.3, 1.75, 0.35); spot.target.position.set(x, T.topY, z); LV.group.add(spot, spot.target); }
  return { table: T, bottleSpot: V3(x - 0.3, T.topY + 0.026, z), mapSpot: V3(x, T.topY + 0.026 + 0.002, z + 0.3), spot };
}

// =====================================================================================================================
// 5. PIPA BESI BERKARAT
// =====================================================================================================================
function rustTextures() {
  return cached('rust', () => {
    const c = cvs(1024, 1024, (g, w, h) => { const rnd = rng(2025), r = (a, b) => a + (b - a) * rnd();
      g.fillStyle = '#6f5849'; g.fillRect(0, 0, w, h); blobs(g, w, h, rnd, 60, 40, 170, 'rgba(158,112,76,A)', 0.40, true); blobs(g, w, h, rnd, 40, 30, 120, 'rgba(96,66,50,A)', 0.4); blobs(g, w, h, rnd, 18, 40, 150, 'rgba(196,146,100,A)', 0.22, true);
      for (let i = 0; i < 26; i++) { const x = rnd() * w, y = rnd() * h, ww = r(40, 160), hh = r(20, 90); g.fillStyle = 'rgba(132,148,138,.4)'; g.beginPath(); g.ellipse(x, y, ww * 0.5, hh * 0.5, rnd() * 3, 0, TAU); g.fill(); g.strokeStyle = 'rgba(140,100,66,.35)'; g.lineWidth = 4; g.stroke(); }   // sisa cat tua abu-hijau
      for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(52,36,30,${r(0.25, 0.55)})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, r(1.5, 6), 0, TAU); g.fill(); }
      for (let i = 0; i < 140; i++) { const x = rnd() * w, y0 = rnd() * h; const gg = g.createLinearGradient(0, y0, 0, y0 + r(80, 260)); gg.addColorStop(0, 'rgba(90,56,36,.28)'); gg.addColorStop(1, 'rgba(90,56,36,0)'); g.fillStyle = gg; g.fillRect(x, y0, r(2, 7), 260); }
      g.strokeStyle = 'rgba(214,170,120,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, h * 0.5); g.lineTo(w, h * 0.5); g.stroke(); });
    const hc = cvs(1024, 1024, (g, w, h) => { greyFill(g, w, h); const rnd = rng(2026); blobs(g, w, h, rnd, 90, 20, 90, 'rgba(0,0,0,A)', 0.35); blobs(g, w, h, rnd, 70, 20, 80, 'rgba(255,255,255,A)', 0.3); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.2 + rnd() * 0.5})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 5, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, h * 0.5); g.lineTo(w, h * 0.5); g.stroke(); });
    return { map: ctex(c), normal: normalFromCanvas(hc, 3.2) };
  });
}
/**
 * buildPipe({ length=1.2, radius=0.08, dirt=0.6 }) -> { group, body, cap, setCap(u), length, radius, capWorld(v) }
 * Pipa rebah sepanjang sumbu X, pusat di origin (sumbu di y=0), tutup ulir di ujung +x. setCap: 0 terpasang .. 1 terlepas (Part 2).
 */
export function buildPipe({ length = 1.2, radius = 0.08, dirt = 0.6, seed = 11 } = {}) {
  const G = new THREE.Group(); G.name = 'pipe'; const rnd = rng(seed), R = rustTextures();
  const mat = std({ map: R.map, normalMap: R.normal, normalScale: new THREE.Vector2(1, 1), roughness: 0.92, metalness: 0.1, color: '#d9c9bd' });
  const bg = new THREE.CylinderGeometry(radius, radius, length, 36, 24, false); bg.rotateZ(Math.PI / 2);
  { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, y), k = 1 + 0.018 * Math.sin(x * 9 + a * 2.0) + 0.012 * Math.sin(x * 23 + a * 3); p.setXYZ(i, x, y * k, z * k); } bg.computeVertexNormals(); }
  const body = mkm(bg, mat, G); body.name = 'pipeBody';
  for (const sx of [-1, 1]) { const col = mkm(new THREE.CylinderGeometry(radius * 1.16, radius * 1.16, 0.05, 36), mat, G, [sx * (length / 2 - 0.05), 0, 0], [0, 0, Math.PI / 2]); col.scale.set(1, 1, 1); }
  mkm(new THREE.CylinderGeometry(radius * 1.12, radius * 1.12, 0.12, 36), mat, G, [-0.1, 0, 0], [0, 0, Math.PI / 2]);        // kopling tengah
  mkm(new THREE.CylinderGeometry(radius * 1.2, radius * 1.2, 0.04, 36), mat, G, [-length / 2 + 0.01, 0, 0], [0, 0, Math.PI / 2]);
  // tutup ulir: mur segi-8 + ulir + kubah
  const cap = new THREE.Group(); cap.position.set(length / 2, 0, 0); G.add(cap);
  const nut = mkm(new THREE.CylinderGeometry(radius * 1.25, radius * 1.25, 0.1, 8), mat, cap, [0.04, 0, 0], [0, 0, Math.PI / 2]); nut.rotation.x = 0.2;
  mkm(new THREE.SphereGeometry(radius * 1.05, 20, 10, 0, TAU, 0, Math.PI / 2), mat, cap, [0.09, 0, 0], [0, 0, -Math.PI / 2]);
  for (let k = 0; k < 3; k++) mkm(new THREE.TorusGeometry(radius * 1.02, 0.006, 6, 30), mat, cap, [-0.02 - k * 0.012, 0, 0], [0, Math.PI / 2, 0]);
  // gumpalan tanah menempel
  const soil = std({ color: '#7c5f40', roughness: 1 }), n = Math.round(26 * dirt);
  for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * length * 0.92, a = rnd() * TAU, s = 0.012 + rnd() * 0.03; const m = mkm(new THREE.IcosahedronGeometry(s, 1), soil, G, [x, Math.cos(a) * radius * 0.98, Math.sin(a) * radius * 0.98], [rnd() * 3, rnd() * 3, rnd() * 3]); m.scale.set(1.3, 0.55, 1); m.lookAt(m.position.clone().multiplyScalar(2)); }
  function setCap(u) { u = clamp01(u); const a = ss(0, 0.6, u), b = ss(0.6, 1, u); cap.rotation.x = a * TAU * 2; cap.position.set(length / 2 + 0.06 * a + 0.35 * b, -radius * 0.9 * b, 0); }
  return { group: G, body, cap, setCap, length, radius, capWorld(t = V3()) { cap.updateMatrixWorld(true); return cap.getWorldPosition(t); } };
}

// =====================================================================================================================
// 6. LOKASI BERINGIN: tanah hutan-tepi-kampung + galian (setDig) + pipa terkubur
// =====================================================================================================================
function groundTextures() {
  return cached('ground', () => {
    const c = cvs(1024, 1024, (g, w, h) => { const rnd = rng(808), r = (a, b) => a + (b - a) * rnd(); g.fillStyle = '#d8d2c2'; g.fillRect(0, 0, w, h); blobs(g, w, h, rnd, 50, 60, 220, 'rgba(255,250,235,A)', 0.30, true); blobs(g, w, h, rnd, 50, 50, 200, 'rgba(120,110,90,A)', 0.18, true);
      for (let i = 0; i < 360; i++) { const lx = r(40, w - 40), ly = r(40, h - 40); g.save(); g.translate(lx, ly); g.rotate(rnd() * TAU); g.fillStyle = `rgba(${rnd() > 0.5 ? '96,84,60' : '246,240,222'},${r(0.05, 0.13)})`; g.beginPath(); g.ellipse(0, 0, r(8, 20), r(3, 7), 0, 0, TAU); g.fill(); g.restore(); }   // daun kering
      for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${rnd() > 0.5 ? '255,255,240' : '90,80,60'},${r(0.05, 0.12)})`; g.lineWidth = r(1, 2); g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + r(-10, 10), y + r(-14, 4)); g.stroke(); } });
    const hc = cvs(512, 512, (g, w, h) => { greyFill(g, w, h); const rnd = rng(809); blobs(g, w, h, rnd, 120, 10, 60, 'rgba(0,0,0,A)', 0.25, true); blobs(g, w, h, rnd, 120, 10, 60, 'rgba(255,255,255,A)', 0.25, true); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '0,0,0' : '255,255,255'},${0.1 + rnd() * 0.3})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 3, 0, TAU); g.fill(); } });
    return { map: ctex(c, { rx: 1, ry: 1 }), normal: normalFromCanvas(hc, 2.4) };
  });
}
const nz = (x, z) => Math.sin(x * 1.7 + Math.sin(z * 1.3) * 1.5) * 0.5 + Math.sin(z * 2.1 + x * 0.6) * 0.3 + Math.sin((x + z) * 3.7) * 0.2;
/**
 * buildBeringinSite({ radius=46, dig=[0.2,5.0], seed }) -> { group, setDig(u, ext=0), pipe, heightAt(x,z), digCenter, setMark(on), update(t), uT }
 * Titik (0,0,0) = pangkal batang beringin (letakkan buildBeringin({height:9}).group di group ini atau di origin yang sama).
 * Galian berada di dig=[x,z] (depan +z, di akar). u 0..1 = menggali sampai pipa terlihat; ext 0..1 = ujung pipa dilebarkan (Part 2).
 */
export function buildBeringinSite({ radius = 46, dig = [0.2, 5.0], seed = 7, grass = 2200 } = {}) {
  const G = new THREE.Group(); G.name = 'beringinSite'; const GT = groundTextures(), [cx, cz] = dig, R0 = 2.5, SEG = 96, rnd = rng(seed);
  const terrainH = (x, z) => 0.38 * nz(x * 0.06, z * 0.06) * ss(8, 26, Math.hypot(x, z));
  const mat = std({ map: GT.map, normalMap: GT.normal, normalScale: new THREE.Vector2(0.7, 0.7), vertexColors: true, roughness: 1 });
  const c0 = new THREE.Color(), cA = new THREE.Color('#8fae62'), cB = new THREE.Color('#a8b36c'), cN = new THREE.Color('#928067'), cF = new THREE.Color('#7e9f63');
  const gcol = (x, z, rr, out) => { const wet = 0.5 + 0.5 * nz(x * 0.2, z * 0.2), near = 1 - ss(2.5, 8, Math.hypot(x, z)); return out.copy(cA).lerp(cB, clamp01(wet)).lerp(cN, near * 0.7).lerp(cF, ss(30, 60, rr) * 0.5); };
  // -- cincin luar (kasar) --
  const K = 28, ringPos = [], ringCol = [], ringUv = [], ringIdx = [];
  for (let k = 0; k <= K; k++) { const rr = R0 * Math.pow(radius / R0, k / K); for (let s = 0; s <= SEG; s++) { const a = s / SEG * TAU, x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr, y = terrainH(x, z);
    ringPos.push(x, y, z); ringUv.push(x / 3, z / 3); gcol(x, z, rr, c0); ringCol.push(c0.r, c0.g, c0.b); } }
  for (let k = 0; k < K; k++) for (let s = 0; s < SEG; s++) { const a = k * (SEG + 1) + s, b = a + 1, c = a + SEG + 1, d = c + 1; ringIdx.push(a, b, c, b, d, c); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(ringPos, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(ringUv, 2)); rg.setAttribute('color', new THREE.Float32BufferAttribute(ringCol, 3)); rg.setIndex(ringIdx); rg.computeVertexNormals();
  const ring = mkm(rg, mat, G, [0, 0, 0], null, false); ring.name = 'ground';
  // -- tambalan halus di galian --
  const radii = []; for (let i = 0; i <= 3; i++) radii.push(0.12 * i / 3); for (let r = 0.16; r < 1.2; r += 0.04) radii.push(r); for (let r = 1.2; r < R0 - 1e-6; r += 0.12) radii.push(r); radii.push(R0);
  const NR = radii.length, pPos = new Float32Array(NR * (SEG + 1) * 3), pCol = new Float32Array(NR * (SEG + 1) * 3), pUv = new Float32Array(NR * (SEG + 1) * 2), pIdx = [];
  for (let k = 0; k < NR - 1; k++) for (let s = 0; s < SEG; s++) { const a = k * (SEG + 1) + s, b = a + 1, c = a + SEG + 1, d = c + 1; pIdx.push(a, b, c, b, d, c); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pCol, 3)); pg.setAttribute('uv', new THREE.BufferAttribute(pUv, 2)); pg.setIndex(pIdx);
  const patch = mkm(pg, mat, G, [0, 0, 0], null, false); patch.name = 'digPatch'; patch.frustumCulled = false; patch.castShadow = true;
  const cDry = new THREE.Color('#9d8a6c'), cWet = new THREE.Color('#5d4a3d'), cMound = new THREE.Color('#a8947a'), cGrass = new THREE.Color('#9db06a'), cBare = new THREE.Color('#908069'), cc = new THREE.Color();
  let curU = -1, curE = -1; const MOUND_A = Math.PI - 0.15;      // tumpukan tanah ke arah -x (akar beringin di sisi -z; ujung pipa bertutup ada di +x tetap bebas untuk Part 2)
  const mx = Math.cos(MOUND_A), mz = Math.sin(MOUND_A);
  function parts(u, ext) { const e1 = ss(0, 1, u); return { e1, rx: (0.12 + 0.38 * e1) * (1 + 0.9 * ext), rz: 0.12 + 0.34 * e1, depth: 0.04 + 0.62 * e1, mh: 0.04 + 0.38 * e1, mr: 0.45 + 0.4 * e1, md: 0.5 + 0.35 * e1 }; }
  function pitH(x, z, P) {            // x,z relatif ke pusat galian
    const th = Math.atan2(z, x), an = 1 + 0.10 * Math.sin(3 * th + 1) + 0.06 * Math.sin(5 * th + 2), q = Math.hypot(x / (P.rx * an), z / (P.rz * an));
    let y = -P.depth * ss(1.0, 0.8, q);
    y += 0.025 * Math.exp(-Math.pow((q - 1.08) / 0.16, 2)) * ss(0.02, 0.2, P.e1);            // bibir tanah naik sedikit
    const dm = Math.hypot(x - mx * (P.rz + P.md * 0.6), z - mz * (P.rz + P.md * 0.6)); y += P.mh * Math.exp(-Math.pow(dm / P.mr, 2) * 1.6) * (1 + 0.15 * nz(x * 4, z * 4));
    y += 0.012 * nz(x * 6, z * 6) * ss(0.0, 0.3, P.e1);
    return y * (1 - ss(1.7, R0, Math.hypot(x, z)));
  }
  function setDig(u = 1, ext = 0) {
    u = clamp01(u); ext = clamp01(ext); if (u === curU && ext === curE) return; curU = u; curE = ext; const P = parts(u, ext);
    for (let k = 0; k < NR; k++) for (let s = 0; s <= SEG; s++) { const a = s / SEG * TAU, rr = radii[k], lx = Math.cos(a) * rr, lz = Math.sin(a) * rr, i = k * (SEG + 1) + s, y = pitH(lx, lz, P);
      pPos[i * 3] = cx + lx; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = cz + lz; pUv[i * 2] = (cx + lx) / 3; pUv[i * 2 + 1] = (cz + lz) / 3;
      const th = Math.atan2(lz, lx), an = 1 + 0.10 * Math.sin(3 * th + 1) + 0.06 * Math.sin(5 * th + 2), q = Math.hypot(lx / (P.rx * an), lz / (P.rz * an)), dm = Math.hypot(lx - mx * (P.rz + P.md * 0.6), lz - mz * (P.rz + P.md * 0.6));
      gcol(cx + lx, cz + lz, rr, cc); cc.lerp(cBare, 1 - ss(0.8, 2.2, rr)); if (P.e1 > 0.01) { cc.lerp(cDry, ss(1.5, 1.0, q) * 0.8); cc.lerp(cMound, Math.exp(-Math.pow(dm / (P.mr * 1.2), 2)) * 0.9); cc.lerp(cWet, ss(1.0, 0.82, q) * (0.55 + 0.45 * ss(0, 0.5, P.e1))); }
      pCol[i * 3] = cc.r; pCol[i * 3 + 1] = cc.g; pCol[i * 3 + 2] = cc.b; }
    pg.attributes.position.needsUpdate = true; pg.attributes.color.needsUpdate = true; pg.attributes.uv.needsUpdate = true; pg.computeVertexNormals(); pg.computeBoundingSphere();
    // gumpalan tanah di sekitar galian
    for (let i = 0; i < clods.length; i++) { const c = clods[i], x = mx * (P.rz + P.md * 0.6) + c.dx * P.mr * 1.3, z = mz * (P.rz + P.md * 0.6) + c.dz * P.mr * 1.3, qq = Math.hypot(x / P.rx, z / P.rz), on = ss(c.t, c.t + 0.12, P.e1) * ss(1.15, 1.4, qq);
      dummy.position.set(cx + x, pitH(x, z, P) + c.s * 0.3, cz + z); dummy.rotation.set(c.a, c.b, c.a * 0.5); dummy.scale.set(c.s * on, c.s * 0.65 * on, c.s * on); dummy.updateMatrix(); clodMesh.setMatrixAt(i, dummy.matrix); }
    clodMesh.instanceMatrix.needsUpdate = true;
  }
  const dummy = new THREE.Object3D(), clods = []; for (let i = 0; i < 64; i++) clods.push({ dx: (rnd() - 0.5) * 1.2, dz: (rnd() - 0.5) * 1.2, s: 0.014 + rnd() * 0.03, a: rnd() * 3, b: rnd() * 3, t: rnd() * 0.8 });
  const clodMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), std({ color: '#7d6e5c', roughness: 1 }), clods.length); clodMesh.castShadow = true; clodMesh.receiveShadow = true; clodMesh.frustumCulled = false; G.add(clodMesh);
  // pipa terkubur: sumbu x, di dasar galian
  const pipe = buildPipe({ dirt: 0.9, seed: 21 }); pipe.group.position.set(cx, -(0.04 + 0.62) + pipe.radius + 0.004, cz); pipe.group.rotation.y = 0.12; G.add(pipe.group);
  // tanda silang dari dua ranting (opsional)
  const mark = new THREE.Group(); mark.visible = false; G.add(mark); for (const s of [-1, 1]) mkm(new THREE.CylinderGeometry(0.012, 0.016, 0.7, 6), std({ color: '#7a5b3a' }), mark, [cx + 0.1, 0.02, cz + 1.0], [Math.PI / 2, 0, s * 0.8 + 0.3]);
  // rumput berayun + beberapa batu
  const uT = { value: 0 };
  { const gm = std({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide }); windify(gm, uT, 'ep4grass', { amp: 0.35, hMax: 0.3 });
    const geo = new THREE.ConeGeometry(0.03, 0.3, 3, 1, true); geo.translate(0, 0.15, 0); const im = new THREE.InstancedMesh(geo, gm, grass), d = new THREE.Object3D(), col = new THREE.Color(); let n = 0;
    for (let i = 0; i < grass * 3 && n < grass; i++) { const a = rnd() * TAU, r = 1.4 + Math.sqrt(rnd()) * (radius * 0.55), x = Math.cos(a) * r, z = Math.sin(a) * r + 1; if (Math.hypot(x - cx, z - cz) < R0 + 0.2 || Math.hypot(x, z) < 1.6) continue;
      d.position.set(x, terrainH(x, z), z); d.rotation.set((rnd() - 0.5) * 0.4, rnd() * TAU, (rnd() - 0.5) * 0.4); const s = 0.6 + rnd() * 0.8; d.scale.set(s, s * (0.7 + rnd() * 0.5), s); d.updateMatrix(); im.setMatrixAt(n, d.matrix);
      col.set(['#8fae62', '#a6bb6e', '#7d9c58', '#c3bb7a'][(rnd() * 4) | 0]).multiplyScalar(0.8 + rnd() * 0.3); im.setColorAt(n, col); n++; }
    im.count = n; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; G.add(im);
    const sg = new THREE.IcosahedronGeometry(1, 1); const stones = new THREE.InstancedMesh(sg, std({ color: '#b6aebf', roughness: 1, flatShading: false }), 34);
    for (let i = 0; i < 34; i++) { const a = rnd() * TAU, r = 3.4 + rnd() * 14, x = Math.cos(a) * r, z = Math.sin(a) * r + 1, s = 0.08 + rnd() * 0.22; d.position.set(x, terrainH(x, z) + s * 0.2, z); d.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); d.scale.set(s * 1.4, s * 0.8, s); d.updateMatrix(); stones.setMatrixAt(i, d.matrix); }
    stones.castShadow = stones.receiveShadow = true; stones.frustumCulled = false; G.add(stones); }
  setDig(1, 0);
  return { group: G, setDig, pipe, heightAt: (x, z) => (Math.hypot(x - cx, z - cz) < R0 ? pitH(x - cx, z - cz, parts(Math.max(curU, 0), Math.max(curE, 0))) : terrainH(x, z)),
    digCenter: V3(cx, 0, cz), setMark(on) { mark.visible = !!on; }, update(t) { uT.value = t; }, uT, ground: ring, patch };
}

// =====================================================================================================================
// 7. SEKOP / CANGKUL (dipakai Satria, Ucup, Reyhan di galian)
// =====================================================================================================================
/** buildShovel({kind:'sekop'|'cangkul'}) -> { group, palmA (tangan atas), palmB (tangan bawah), tip }. Asal = ujung bilah di tanah (y=0), gagang ke atas (+y). */
export function buildShovel({ kind = 'sekop', seed = 3 } = {}) {
  const G = new THREE.Group(); G.name = kind; const R = rustTextures(), rnd = rng(seed);
  const wood = std({ color: '#a37a4c', roughness: 0.85 }), iron = std({ map: R.map, normalMap: R.normal, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.9, metalness: 0.1, color: '#d9c4b4', side: THREE.DoubleSide });
  const hl = 1.15; mkm(new THREE.CylinderGeometry(0.017, 0.02, hl, 10), wood, G, [0, 0.3 + hl / 2, 0]);
  mkm(new THREE.CylinderGeometry(0.026, 0.02, 0.1, 10), iron, G, [0, 0.3, 0.0]);              // soket
  if (kind === 'sekop') { const s = new THREE.Shape(); s.moveTo(-0.11, 0.26); s.lineTo(-0.115, 0.1); s.quadraticCurveTo(-0.1, 0.0, 0, -0.01); s.quadraticCurveTo(0.1, 0.0, 0.115, 0.1); s.lineTo(0.11, 0.26); s.lineTo(-0.11, 0.26);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false }); g.translate(0, 0, -0.003); const b = mkm(g, iron, G, [0, 0.0, 0.03], [-0.12, 0, 0]); b.name = 'blade'; }
  else { const b = mkm(rbox(0.2, 0.17, 0.007, 0.002), iron, G, [0, 0.07, 0.07], [0.9, 0, 0]); b.name = 'blade'; mkm(new THREE.CylinderGeometry(0.014, 0.02, 0.17, 8), iron, G, [0, 0.2, 0.02], [0.35, 0, 0]); }
  mkm(rbox(0.035, 0.04, 0.2, 0.004), wood, G, [0, 0.3 + hl + 0.01, 0]);                          // gagang T
  return { group: G, palmA: V3(0, 1.3, 0), palmB: V3(0, 0.78, 0), tip: V3(0, 0, 0.03), length: 1.5 };
}


// =====================================================================================================================
// 8. RUTE CERITA: satu spline kontinu beringin -> bambu -> saluran (bingkai situs: pangkal batang beringin = (0,0,0), +z = sisi depan/arah datang dari kampung)
// =====================================================================================================================
const RP = [[-5, 0, 36], [-2, 0, 22], [0.4, 0, 11], [0.2, 0, 6.8], [6, 0, 5.2], [11, 0, -1], [15, 0.1, -10], [19, 0.3, -20], [23, 0.6, -30], [27, 0.9, -40], [30, 1.3, -50], [31, 1.7, -58], [35, 2.3, -66], [40, 3.2, -76], [46, 4.4, -88], [52, 5.6, -101], [58, 6.8, -114]];
const routeCurve = new THREE.CatmullRomCurve3(RP.map((p) => V3(...p)), false, 'centripetal');
const _samp = routeCurve.getSpacedPoints(1600);
const uNear = (x, z) => { let b = 0, bd = 1e9; _samp.forEach((p, i) => { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = i; } }); return b / 1600; };
/** ROUTE_P1: at(u) posisi, tangent(u) arah jalan, frame(u) {p,t,n(kanan)}, marks = u dari tiap lokasi, length (m). u = 0..1 menurut panjang busur. */
export const ROUTE_P1 = {
  curve: routeCurve, length: routeCurve.getLength(), points: RP,
  at: (u, t = V3()) => routeCurve.getPointAt(clamp01(u), t), tangent: (u, t = V3()) => routeCurve.getTangentAt(clamp01(u), t),
  frame(u) { const p = routeCurve.getPointAt(clamp01(u)), t = routeCurve.getTangentAt(clamp01(u)), n = V3(-t.z, 0, t.x).normalize(); return { p, t, n }; },
  marks: { beringin: uNear(0.2, 6.8), bambuMasuk: uNear(23, -30), bambuKeluar: uNear(30, -50), saluranMulai: uNear(31, -58), saluranAkhir: uNear(52, -101) },
  // dari teras rumah Satria ke timur lewat Gang Mawar (koordinat DUNIA kampung; S4-S7). Berakhir di ujung timur gang; beringin = lokasi terpisah (potong bersih saat S8).
  kampung: new THREE.CatmullRomCurve3([[-7.8, 0, -15.6], [-6.5, 0, -16.8], [-2.5, 0, -16.8], [0, 0, -16.8], [6, 0, -16.8], [12, 0, -16.8], [18, 0, -16.8], [24, 0, -16.8]].map((p) => V3(...p)), false, 'centripetal'),
};
export const SITE_NOTES = { beringinHeight: 9, dig: [0.2, 5.0], note: 'letakkan site (buildBeringinSite) dan beringin (buildBeringin({height:9})) di origin yang sama; hutan/bambu/saluran memakai ROUTE_P1 di bingkai yang sama' };

// =====================================================================================================================
// 9. RUMPUN BAMBU (InstancedMesh; batang dan daun berayun halus dari t)
// =====================================================================================================================
function bambooTex() {
  return cached('bamboo', () => {
    const c = cvs(128, 512, (g, w, h) => { const rnd = rng(61); g.fillStyle = '#e8e6d8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,245' : '110,120,80'},${0.1 + rnd() * 0.12})`; g.fillRect(rnd() * w, 0, 1 + rnd() * 5, h); } blobs(g, w, h, rnd, 8, 20, 60, 'rgba(90,100,60,A)', 0.12, true); });
    const leaf = cvs(256, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const rnd = rng(62); for (let i = 0; i < 6; i++) { const a = -0.55 + i * 0.22 + (rnd() - 0.5) * 0.1, L = w * (0.62 + rnd() * 0.3); g.save(); g.translate(8, h * 0.5); g.rotate(a); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, '#8aa55c'); gr.addColorStop(1, '#a9c070'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.45, -h * 0.14, L, 0); g.quadraticCurveTo(L * 0.45, h * 0.1, 0, 0); g.fill(); g.strokeStyle = 'rgba(70,92,44,.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke(); g.restore(); } });
    return { stalk: ctex(c), leaf: ctex(leaf, { wrap: false }) };
  });
}
/**
 * buildBambooGrove({ route=ROUTE_P1, u0, u1, count=44, seed }) -> { group, update(t), uT, info }
 * Rumpun di kedua sisi segmen rute [u0,u1] (default bambuMasuk..bambuKeluar), jalur tengah 3 m dibiarkan terbuka. Batang tinggi 5-8 m, ayunan < 1 Hz murni fungsi t.
 */
export function buildBambooGrove({ route = ROUTE_P1, u0 = ROUTE_P1.marks.bambuMasuk - 0.02, u1 = ROUTE_P1.marks.bambuKeluar + 0.02, count = 120, seed = 5, off0 = 2.1, offR = 5.5, minOff = 1.7, groundPlane = true, heightAt = null } = {}) {
  const G = new THREE.Group(); G.name = 'bambooGrove'; const rnd = rng(seed), BT = bambooTex(), uT = { value: 0 };
  // geometri satu batang: tinggi 1, 16 ruas, cincin ruas menonjol, warna vertex lebih gelap di ruas
  const NODES = 14, prof = [], cols = []; const r0 = 0.05;
  for (let k = 0; k <= NODES; k++) { const y = k / NODES, r = r0 * (1 - 0.35 * y);
    if (k > 0) { prof.push([r * 0.96, y - 0.5 / NODES]); cols.push(1); } prof.push([r * 1.03, y - 0.01]); cols.push(0.8); prof.push([r * 1.2, y]); cols.push(0.6); prof.push([r * 1.03, y + 0.01]); cols.push(0.8); }
  const sg = lathe(prof, 6); { const n = sg.attributes.position.count, ca = new Float32Array(n * 3), per = prof.length; for (let i = 0; i < n; i++) { const j = i % per, c = cols[j]; ca[i * 3] = ca[i * 3 + 1] = ca[i * 3 + 2] = c; } sg.setAttribute('color', new THREE.BufferAttribute(ca, 3)); }
  const sm = std({ map: BT.stalk, vertexColors: true, roughness: 0.78, color: '#ffffff' }); windify(sm, uT, 'ep4bamboo', { amp: 0.16, hMax: 7 });
  const stalks = new THREE.InstancedMesh(sg, sm, count); stalks.castShadow = true; stalks.receiveShadow = true; stalks.frustumCulled = false;
  // daun: kartu bergerombol di 40% teratas
  const LPC = 11, lg = new THREE.PlaneGeometry(0.95, 0.34, 3, 1); lg.translate(0.475, 0, 0); { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.12 * p.getX(i) * p.getX(i)); lg.computeVertexNormals(); }
  const lm = std({ map: BT.leaf, alphaTest: 0.62, side: THREE.DoubleSide, roughness: 0.85, color: '#ffffff', emissive: '#2d3a1c', emissiveIntensity: 0.35 }); windify(lm, uT, 'ep4bambooleaf', { amp: 0.16, hMax: 7, attr: true, flutter: 0.012 });
  const leaves = new THREE.InstancedMesh(lg, lm, count * LPC); leaves.castShadow = true; leaves.receiveShadow = true; leaves.frustumCulled = false;
  const base = new Float32Array(count * LPC * 3); lg.setAttribute('aBase', new THREE.InstancedBufferAttribute(base, 3)); const baseAttr = lg.attributes.aBase;
  const d = new THREE.Object3D(), col = new THREE.Color(), q = new THREE.Quaternion(); let n = 0, nl = 0;
  const hues = ['#aebd78', '#9db36c', '#b9bf7c', '#a2b574', '#c0c283'];
  let guard = 0;
  while (n < count && guard++ < count * 40) {
    const u = lerp(u0, u1, rnd()), F = route.frame(u), side = rnd() > 0.5 ? 1 : -1, off = side * (1.7 + Math.pow(rnd(), 1.4) * 9), clump = ((n / 8) | 0);
    const cr = rng(seed * 100 + clump), cu = lerp(u0, u1, cr()), cF = route.frame(cu), cs = cr() > 0.5 ? 1 : -1, coff = cs * (off0 + cr() * offR);   // pusat rumpun (7 batang per rumpun)
    const cx = cF.p.x + cF.n.x * coff + (rnd() - 0.5) * 1.1, cz = cF.p.z + cF.n.z * coff + (rnd() - 0.5) * 1.1, cy = heightAt ? heightAt(cF.p.x + cF.n.x * coff, cF.p.z + cF.n.z * coff) - 0.08 : cF.p.y;
    if (Math.abs(coff) < minOff) continue; void off; void side; void F;
    const H = 5 + rnd() * 3.2, ph = rnd() * TAU, tilt = 0.02 + rnd() * 0.1, rs = 0.85 + rnd() * 0.5;
    q.setFromAxisAngle(V3(Math.sin(ph), 0, -Math.cos(ph)), tilt); d.position.set(cx, cy, cz); d.quaternion.copy(q); d.scale.set(rs, H, rs); d.updateMatrix(); stalks.setMatrixAt(n, d.matrix);
    stalks.setColorAt(n, col.set(hues[(rnd() * hues.length) | 0]).multiplyScalar(0.92 + rnd() * 0.16));
    for (let k = 0; k < LPC; k++) { const hu = 0.52 + 0.46 * (k / LPC) + rnd() * 0.04, hy = H * hu, ox = Math.cos(ph) * Math.sin(tilt) * hy, oz = Math.sin(ph) * Math.sin(tilt) * hy;
      d.position.set(cx + ox, cy + Math.cos(tilt) * hy, cz + oz); d.rotation.set((rnd() - 0.5) * 0.5, rnd() * TAU, -0.15 - rnd() * 0.8); const ls = 0.9 + rnd() * 0.7; d.scale.set(ls, ls, ls); d.updateMatrix(); leaves.setMatrixAt(nl, d.matrix);
      base[nl * 3] = cx; base[nl * 3 + 1] = cy; base[nl * 3 + 2] = cz; leaves.setColorAt(nl, col.set('#ffffff').multiplyScalar(0.85 + rnd() * 0.25)); nl++; }
    n++; }
  stalks.count = n; leaves.count = nl; for (const m of [stalks, leaves]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } baseAttr.needsUpdate = true;
  G.add(stalks, leaves);
  // lantai serasah daun kering di sepanjang segmen
  if (groundPlane) { const g = groundTextures(), L = route.length * (u1 - u0), geo = new THREE.PlaneGeometry(26, L + 16, 1, 1); const mid = route.frame((u0 + u1) / 2); const m = mkm(geo, std({ map: g.map.clone(), normalMap: g.normal.clone(), color: '#c4b27a', roughness: 1 }), G, [mid.p.x, mid.p.y + 0.004, mid.p.z], [-Math.PI / 2, 0, 0], false);
    m.material.map.repeat.set(26 / 3, (L + 16) / 3); m.material.map.needsUpdate = true; m.material.normalMap.repeat.copy(m.material.map.repeat); m.rotation.z = Math.atan2(-mid.t.x, -mid.t.z) * -1 + Math.PI; m.name = 'serasah'; }
  return { group: G, update(t) { uT.value = t; }, uT, info: { culms: n, leafCards: nl, tris: n * prof.length * 6 * 2 + nl * 6 } };
}

// =====================================================================================================================
// 10. SALURAN AIR TUA (batu berlumut, air tipis mengalir, simbol tiga gelombang terukir)
// =====================================================================================================================
function stoneTex() {
  return cached('stone', () => {
    const c = cvs(512, 512, (g, w, h) => { const rnd = rng(77); g.fillStyle = '#d8d2c6'; g.fillRect(0, 0, w, h); blobs(g, w, h, rnd, 40, 40, 160, 'rgba(255,250,240,A)', 0.3, true); blobs(g, w, h, rnd, 40, 30, 120, 'rgba(112,102,94,A)', 0.22, true); blobs(g, w, h, rnd, 26, 20, 70, 'rgba(126,150,96,A)', 0.3, true);
      for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '70,64,80' : '255,252,244'},${0.06 + rnd() * 0.1})`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 1 + rnd() * 4, 1 + rnd() * 3, rnd() * 3, 0, TAU); g.fill(); } });
    const hc = cvs(256, 256, (g, w, h) => { greyFill(g, w, h); const rnd = rng(78); blobs(g, w, h, rnd, 60, 8, 40, 'rgba(0,0,0,A)', 0.3, true); blobs(g, w, h, rnd, 60, 8, 40, 'rgba(255,255,255,A)', 0.3, true); });
    const wn = cvs(256, 256, (g, w, h) => { greyFill(g, w, h); const rnd = rng(79); for (let i = 0; i < 90; i++) { const x = rnd() * w, y = rnd() * h, l = 30 + rnd() * 90; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${0.25 + rnd() * 0.3})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 2 - rnd() * 3, y, 3 + rnd() * 5, l); g.fillRect(x - 2 - rnd() * 3 + w, y, 3 + rnd() * 5, l); } });
    return { map: ctex(c), normal: normalFromCanvas(hc, 2), water: normalFromCanvas(wn, 3) };
  });
}
/**
 * buildChannel({ route=ROUTE_P1, u0, u1, offset=-1.5, wide=0.95, seed }) -> { group, update(t), symbolStone, symbolWorld(v), centerAt(f) }
 * Saluran batu bertingkat (dinding 0,5 m di atas tanah, dasar mengikuti y rute) sejajar rute dengan jarak lateral `offset`. Air tipis mengalir turun (berlawanan arah jalan).
 * Satu batang batu bertanda memuat simbol tiga gelombang dari drawWaveSymbol (identik dengan peta).
 */
export function buildChannel({ route = ROUTE_P1, u0 = ROUTE_P1.marks.saluranMulai, u1 = ROUTE_P1.marks.saluranAkhir, offset = -1.5, wide = 0.95, seed = 9, symAt = 0.34, textAt = null, text = null, ferns = 46, pathSideFerns = true } = {}) {
  const G = new THREE.Group(); G.name = 'channel'; const rnd = rng(seed), ST = stoneTex(), uT = { value: 0 };
  const N = 120, pts = []; for (let i = 0; i <= N; i++) { const F = route.frame(lerp(u0, u1, i / N)); pts.push({ p: F.p.clone().addScaledVector(F.n, offset), t: F.t.clone(), n: F.n.clone() }); }
  const len = pts.reduce((a, c, i) => (i ? a + c.p.distanceTo(pts[i - 1].p) : 0), 0);
  // balok batu: rounded box dengan warna vertex (lumut di atas, bawah lebih gelap)
  const bg = new RoundedBoxGeometry(1, 1, 1, 1, 0.1); { const p = bg.attributes.position, nn = bg.attributes.normal, ca = new Float32Array(p.count * 3), cm = new THREE.Color('#6f9a58'); for (let i = 0; i < p.count; i++) { const top = ss(0.35, 0.8, nn.getY(i)) * (0.45 + 0.4 * nz(p.getX(i) * 9, p.getZ(i) * 9)), low = ss(-0.1, -0.5, p.getY(i)) * 0.22; const c = new THREE.Color(1, 1, 1).lerp(cm, clamp01(top)).multiplyScalar(1 - low); ca[i * 3] = c.r; ca[i * 3 + 1] = c.g; ca[i * 3 + 2] = c.b; } bg.setAttribute('color', new THREE.BufferAttribute(ca, 3)); }
  const stoneM = std({ map: ST.map, normalMap: ST.normal, normalScale: new THREE.Vector2(0.9, 0.9), vertexColors: true, roughness: 0.95 });
  const blocks = []; const cols = ['#d2ccc2', '#dccfb4', '#bcc2ae', '#cdbfb8', '#c6c3c8'];
  for (const side of [-1, 1]) { let s = 0; while (s < len - 0.4) { const bl = 0.38 + rnd() * 0.32, f = (s + bl / 2) / len, i = Math.min(N, Math.round(f * N)), P = pts[i]; for (let c = 0; c < 2; c++) { if (c === 1 && rnd() < 0.28) continue; const hh = c === 0 ? 0.3 + rnd() * 0.06 : 0.2 + rnd() * 0.08, yy = P.p.y + (c === 0 ? hh / 2 - 0.04 : 0.3 + hh / 2 - 0.05);
        blocks.push({ x: P.p.x + P.n.x * side * (wide / 2 + 0.17 + (rnd() - 0.5) * 0.05), y: yy, z: P.p.z + P.n.z * side * (wide / 2 + 0.17), ry: Math.atan2(P.t.x, P.t.z) + (rnd() - 0.5) * 0.12, sx: 0.34 + rnd() * 0.08, sy: hh, sz: bl * 0.97, tilt: (rnd() - 0.5) * 0.06, col: cols[(rnd() * cols.length) | 0], side, s }); } s += bl; } }
  const im = new THREE.InstancedMesh(bg, stoneM, blocks.length), d = new THREE.Object3D(), col = new THREE.Color();
  blocks.forEach((b, i) => { d.position.set(b.x, b.y, b.z); d.rotation.set(b.tilt, b.ry, b.tilt * 0.6); d.scale.set(b.sx, b.sy, b.sz); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.set(b.col).multiplyScalar(0.92 + rnd() * 0.14)); });
  im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; G.add(im);
  // dasar + air tipis (strip mengikuti rute, UV memanjang untuk aliran)
  const strip = (hw, dy, vScale) => { const pos = [], uv = [], idx = []; let acc = 0; pts.forEach((P, i) => { if (i) acc += P.p.distanceTo(pts[i - 1].p); for (const sx of [-1, 1]) { pos.push(P.p.x + P.n.x * sx * hw, P.p.y + dy, P.p.z + P.n.z * sx * hw); uv.push(sx < 0 ? 0 : 1, acc * vScale); } });
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  mkm(strip(wide / 2 + 0.03, 0.0, 0.4), std({ map: ST.map.clone(), color: '#9b8e7c', roughness: 1, side: THREE.DoubleSide }), G, [0, 0, 0], null, false);
  const wn = ST.water.clone(); wn.repeat.set(1, 1); wn.needsUpdate = true;
  const wm = new THREE.MeshStandardMaterial({ color: '#9fcfd0', roughness: 0.12, metalness: 0, normalMap: wn, normalScale: new THREE.Vector2(0.6, 0.6), transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 });
  const water = mkm(strip(wide / 2 - 0.02, 0.055, 0.5), wm, G, [0, 0, 0], null, false); water.renderOrder = 3; water.name = 'air';
  // batu bersimbol: balok besar di dinding (sisi jalan), simbol terukir identik dengan peta
  const sym = new THREE.Group(); const ip = pts[Math.round(N * symAt)]; sym.position.set(ip.p.x + ip.n.x * (wide / 2 + 0.17), ip.p.y + 0.3, ip.p.z + ip.n.z * (wide / 2 + 0.17));
  sym.rotation.y = Math.atan2(ip.t.x, ip.t.z); const outward = -1;   // dinding sisi +n (sisi jalan): sumbu x lokal = -n, jadi muka yang menghadap pejalan ada di x lokal negatif
  { const blk = mkm(new THREE.Mesh(bg, stoneM).geometry, std({ map: ST.map, normalMap: ST.normal, vertexColors: true, roughness: 0.95, color: '#d6cfc6' }), sym, [0, 0, 0]); blk.scale.set(0.42, 0.62, 0.9); blk.rotation.z = 0.01;
    const dec = carvedDecal(1024, 1024, (g, W, Hh) => { g.strokeStyle = g.strokeStyle; drawWaveSymbol(g, W / 2, Hh / 2, W * 0.74); });
    const dm = new THREE.MeshStandardMaterial({ map: dec.map, normalMap: dec.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), transparent: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), dm); plane.rotation.y = -Math.PI / 2; plane.position.set(outward * 0.215, 0.02, 0); plane.name = 'simbol'; plane.receiveShadow = true; sym.add(plane); }
  G.add(sym);
  // batu kedua dengan TULISAN petunjuk 2 (P2 S9): satu balok lebih panjang, teks terukir (kanvas tajam, kapital Oswald), sejajar batu simbol
  let textStoneG = null;
  if (textAt !== null && text) { const tp = pts[Math.round(N * textAt)]; const tg = new THREE.Group(); tg.position.set(tp.p.x + tp.n.x * (wide / 2 + 0.17), tp.p.y + 0.3, tp.p.z + tp.n.z * (wide / 2 + 0.17)); tg.rotation.y = Math.atan2(tp.t.x, tp.t.z);
    const blk = mkm(new THREE.Mesh(bg, stoneM).geometry, std({ map: ST.map, normalMap: ST.normal, vertexColors: true, roughness: 0.95, color: '#d2cbc2' }), tg, [0, 0, 0]); blk.scale.set(0.42, 0.62, 1.55); blk.rotation.z = -0.008;
    const dec = carvedDecal(2048, 800, (g, Wd, Hh) => { g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = Hh * 0.27; g.font = `700 ${fs}px O`; const lines = Array.isArray(text) ? text : [text]; lines.forEach((ln, i) => g.fillText(ln, Wd / 2, Hh / 2 + (i - (lines.length - 1) / 2) * fs * 1.22)); }, { alpha: 0.92 });
    const dm = new THREE.MeshStandardMaterial({ map: dec.map, normalMap: dec.normalMap, normalScale: new THREE.Vector2(1.4, 1.4), transparent: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), dm); plane.rotation.y = -Math.PI / 2; plane.position.set(-0.215, 0.02, 0); plane.name = 'tulisan'; plane.receiveShadow = true; tg.add(plane); G.add(tg); textStoneG = tg; }
  // pakis/keladi di tepi (kartu daun instans berayun)
  { const fr = cached('fern', () => ctex(cvs(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); const rnd = rng(81); g.translate(8, h / 2); for (let k = 0; k < 17; k++) { const x = k * 14, L = 90 * (1 - k / 22); for (const sd of [-1, 1]) { g.save(); g.translate(x, 0); g.rotate(sd * (1.0 - k * 0.02)); g.fillStyle = k % 2 ? '#7fa05a' : '#8fae64'; g.beginPath(); g.ellipse(L / 2, 0, L / 2, 7, 0, 0, TAU); g.fill(); g.restore(); } } g.strokeStyle = '#5d7d44'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(240, 0); g.stroke(); }), { wrap: false }));
    const fg = new THREE.PlaneGeometry(1.0, 1.0, 2, 1); fg.rotateX(-Math.PI / 2); fg.translate(0.5, 0.02, 0); const fm = std({ map: fr, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9, emissive: '#2a3a1c', emissiveIntensity: 0.3 }); windify(fm, uT, 'ep4fern', { amp: 0.05, hMax: 0.5, flutter: 0.01 });
    const nf = ferns, fi = new THREE.InstancedMesh(fg, fm, nf); for (let i = 0; i < nf; i++) { const P = pts[(rnd() * N) | 0], side = pathSideFerns ? (rnd() > 0.5 ? 1 : -1) : -1, off = wide / 2 + 0.2 + rnd() * 0.7; d.position.set(P.p.x + P.n.x * side * off, P.p.y + 0.18 + rnd() * 0.1, P.p.z + P.n.z * side * off); d.rotation.set(-0.35 - rnd() * 0.3, rnd() * TAU, 0); const sc = 0.7 + rnd() * 0.9; d.scale.set(sc, sc, sc); d.updateMatrix(); fi.setMatrixAt(i, d.matrix); fi.setColorAt(i, col.set('#ffffff').multiplyScalar(0.85 + rnd() * 0.25)); }
    fi.instanceMatrix.needsUpdate = true; fi.instanceColor.needsUpdate = true; fi.castShadow = true; fi.receiveShadow = true; fi.frustumCulled = false; G.add(fi); }
  return { group: G, update(t) { uT.value = t; wn.offset.y = -t * 0.35; }, uT, symbolStone: sym, textStone: textStoneG, pts, symbolWorld(v = V3()) { sym.updateMatrixWorld(true); return sym.getWorldPosition(v); }, centerAt(f, v = V3()) { return v.copy(pts[Math.round(clamp01(f) * N)].p); }, length: len };
}

// =====================================================================================================================
// 11. JALUR SETAPAK (pita tanah mengikuti rute, naik pelan)
// =====================================================================================================================
export function buildTrail({ route = ROUTE_P1, u0 = 0, u1 = 1, width = 1.7, seed = 4, tint = '#9c8c6c', fade = true, dy = 0.014 } = {}) {
  const N = Math.max(8, Math.round(route.length * (u1 - u0) / 0.6)), pos = [], col = [], uv = [], idx = [], rnd = rng(seed); let acc = 0, prev = null; const GT = groundTextures(), c = new THREE.Color();
  for (let i = 0; i <= N; i++) { const F = route.frame(lerp(u0, u1, i / N)); if (prev) acc += F.p.distanceTo(prev); prev = F.p;
    for (let k = 0; k <= 4; k++) { const f = k / 4 * 2 - 1, wv = width * 0.5 * (1 + 0.12 * nz(i * 0.3, k)); pos.push(F.p.x + F.n.x * f * wv, F.p.y + dy - (fade ? Math.abs(f) * 0.012 : 0), F.p.z + F.n.z * f * wv); uv.push(f * wv / 3, acc / 3);
      const a = fade ? 1 - ss(0.55, 1.0, Math.abs(f)) : 1; c.set(tint).lerp(new THREE.Color('#8a7452'), 0.5 * (0.5 + 0.5 * nz(i * 0.2, k * 3))); col.push(c.r, c.g, c.b, a); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 1, cc = a + 5, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals(); void rnd;
  const m = mkm(g, std({ map: GT.map, normalMap: GT.normal, normalScale: new THREE.Vector2(0.8, 0.8), vertexColors: true, transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), null, [0, 0, 0], null, false); m.name = 'jalur';
  const G = new THREE.Group(); G.name = 'trail'; G.add(m); return { group: G };
}

// =====================================================================================================================
// 12. TERAS RUMAH SATRIA, DEPAN TOKO BU WATI, DEPAN RUMAH WARGA (S4-S7)
// =====================================================================================================================
function plasticStool(c = '#d96f5a') { const G = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, clearcoat: 0.2 }); mkm(new THREE.CylinderGeometry(0.19, 0.17, 0.035, 24), m, G, [0, 0.3, 0]); mkm(new THREE.TorusGeometry(0.18, 0.012, 6, 24), m, G, [0, 0.285, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; const l = mkm(new THREE.CylinderGeometry(0.018, 0.026, 0.3, 8), m, G, [Math.cos(a) * 0.13, 0.15, Math.sin(a) * 0.13]); l.rotation.set(Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14); } return G; }
function tikarTex() { return cached('tikar', () => ctex(cvs(512, 320, (g, w, h) => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, w, h); const cl = ['#c9694f', '#4f8f8a', '#d6a64e', '#7b9d63']; for (let i = 0; i < 16; i++) { g.fillStyle = cl[i % 4]; g.globalAlpha = 0.6; g.fillRect(0, i * (h / 16) + 2, w, h / 16 - 4); } g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < w; x += 10) g.fillRect(x, 0, 2, h); g.fillStyle = '#7a5a3c'; g.fillRect(0, 0, 8, h); g.fillRect(w - 8, 0, 8, h); }), { wrap: false })); }
function teaSet(parent, x, y, z) { const G = new THREE.Group(); G.position.set(x, y, z); parent.add(G); const ceramic = std({ color: '#f1ebdc', roughness: 0.35 }), blue = std({ color: '#5f8fb0', roughness: 0.4 });
  mkm(lathe([[0, 0], [0.07, 0], [0.085, 0.05], [0.07, 0.11], [0.04, 0.125], [0.0, 0.125]], 24), blue, G, [0, 0, 0]); mkm(new THREE.TorusGeometry(0.04, 0.008, 6, 14, Math.PI * 1.4), blue, G, [0.09, 0.07, 0], [0, 0, -Math.PI / 2 - 0.7]); mkm(new THREE.CylinderGeometry(0.01, 0.02, 0.07, 8), blue, G, [-0.1, 0.09, 0], [0, 0, 0.9]);
  for (let i = 0; i < 3; i++) mkm(lathe([[0, 0], [0.028, 0], [0.035, 0.07], [0.0335, 0.07], [0.0, 0.006]], 14), ceramic, G, [0.2 + i * 0.09, 0, 0.1 - i * 0.04], null);
  const pl = mkm(new THREE.CylinderGeometry(0.13, 0.11, 0.018, 24), ceramic, G, [-0.06, 0.009, 0.28]); const rnd = rng(8); for (let i = 0; i < 6; i++) mkm(new THREE.SphereGeometry(0.035, 10, 6), std({ color: ['#d9a24a', '#c88a3c', '#e0b85c'][i % 3], roughness: 0.8 }), G, [-0.06 + (rnd() - 0.5) * 0.12, 0.034, 0.28 + (rnd() - 0.5) * 0.12]).scale.y = 0.65; return G; }
/**
 * dressTeras(H, { w=9.8, d=8 }) -> { group }   H = buildHeroHouse(). Menambah (tanpa menggandakan bangku/pot/sandal bawaan): tikar anyaman + meja lesehan + set teh/gorengan,
 * 3 dingklik plastik, sangkar burung gantung. Sisi kiri teras (x -4.5..-2.6) dipakai; tengah (pintu x -1,96) dan kanan (bangku bawaan x 2,2) dibiarkan lapang untuk blocking 6 tokoh.
 */
export function dressTeras(H, { w = 9.8, d = 8 } = {}) {
  const G = new THREE.Group(); G.name = 'terasDress'; const front = -0.4 + d / 2, y = 0.16;
  const mat = mkm(new THREE.PlaneGeometry(1.7, 1.06), std({ map: tikarTex(), roughness: 1 }), G, [-3.5, y + 0.004, front + 0.75], [-Math.PI / 2, 0, 0.04], false);
  const tb = new THREE.Group(); tb.position.set(-3.45, y + 0.004, front + 0.75); G.add(tb); mkm(new THREE.CylinderGeometry(0.34, 0.34, 0.035, 28), std({ color: '#a5764a', roughness: 0.7 }), tb, [0, 0.34, 0]); mkm(new THREE.CylinderGeometry(0.03, 0.04, 0.33, 10), std({ color: '#7a4e2c', roughness: 0.8 }), tb, [0, 0.165, 0]);
  teaSet(tb, -0.1, 0.358, -0.08);
  for (const [sx, sz, c] of [[-4.15, front + 1.1, '#d96f5a'], [-2.8, front + 1.15, '#5f93b8'], [-3.35, front + 0.28, '#e0b85c']]) { const st = plasticStool(c); st.position.set(sx, y, sz); st.rotation.y = sx; G.add(st); }
  const cage = new THREE.Group(); cage.position.set(w / 2 - 1.5, 2.2, front + 0.9); G.add(cage); mkm(new THREE.CylinderGeometry(0.003, 0.003, 0.3, 4), std({ color: '#333' }), cage, [0, 0.3, 0]); const cm = std({ color: '#c9b685', roughness: 0.7 });
  mkm(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 20), cm, cage, [0, 0, 0]); mkm(new THREE.SphereGeometry(0.13, 16, 8, 0, TAU, 0, Math.PI / 2), cm, cage, [0, 0.2, 0]).material = new THREE.MeshStandardMaterial({ color: '#c9b685', wireframe: true });
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14; mkm(new THREE.CylinderGeometry(0.003, 0.003, 0.24, 4), cm, cage, [Math.cos(a) * 0.125, 0.12, Math.sin(a) * 0.125], null, false); } mkm(new THREE.CylinderGeometry(0.135, 0.135, 0.015, 20), cm, cage, [0, 0.245, 0]);
  H.group.add(G); return { group: G };
}
/**
 * buildWarungFront() -> { group, update(t) }  Dressing depan toko Bu Wati. Bingkai lokal: origin di tanah, di muka toko, +z menjauhi toko. Letakkan di muka model warung (lihat dressWarung).
 * Isi: bangku kayu panjang, 2 dingklik, boks es biru, rak toples kaca, rencengan sachet warna-warni (bergoyang halus), galon.
 */
export function buildWarungFront() {
  const G = new THREE.Group(); G.name = 'warungFront'; const wood = std({ color: '#9a6a3e', roughness: 0.8 });
  const bench = new THREE.Group(); bench.position.set(-0.9, 0, 1.1); G.add(bench); mkm(rbox(1.7, 0.05, 0.3, 0.01), wood, bench, [0, 0.45, 0]); for (const s of [-1, 1]) { mkm(rbox(0.05, 0.45, 0.28, 0.01), wood, bench, [s * 0.75, 0.225, 0]); mkm(rbox(0.05, 0.05, 0.28, 0.01), wood, bench, [s * 0.75, 0.2, 0]); }
  for (const [x, z, c] of [[0.8, 1.0, '#5f93b8'], [1.3, 1.2, '#d96f5a']]) { const st = plasticStool(c); st.position.set(x, 0, z); st.rotation.y = x; G.add(st); }
  const cool = new THREE.Group(); cool.position.set(2.2, 0, 0.2); G.add(cool); mkm(rbox(0.8, 0.46, 0.46, 0.04), std({ color: '#6f9fcf', roughness: 0.5 }), cool, [0, 0.23, 0]); mkm(rbox(0.82, 0.06, 0.48, 0.02), std({ color: '#eee8da', roughness: 0.6 }), cool, [0, 0.49, 0]); mkm(rbox(0.1, 0.03, 0.04, 0.01), std({ color: '#c9c3b6' }), cool, [0, 0.53, 0.2]);
  const rk = new THREE.Group(); rk.position.set(-2.35, 0, -0.45); G.add(rk); for (const y of [0.95, 1.25]) mkm(rbox(1.0, 0.03, 0.26, 0.005), wood, rk, [0, y, 0]); for (const s of [-1, 1]) mkm(rbox(0.04, 1.3, 0.04, 0.005), wood, rk, [s * 0.5, 0.65, -0.1]);
  const jm = new THREE.MeshPhysicalMaterial({ color: '#d7ecec', transparent: true, opacity: 0.4, roughness: 0.08, depthWrite: false }), snack = ['#d9a24a', '#c9664f', '#e6cf86', '#8bb36a'];
  for (const [i, y] of [[0, 0.95], [1, 1.25]]) for (let k = 0; k < 4; k++) { const x = -0.36 + k * 0.24; mkm(lathe([[0, 0], [0.07, 0], [0.075, 0.2], [0.05, 0.215], [0.0, 0.215]], 16), jm, rk, [x, y + 0.016, 0]).renderOrder = 2; mkm(new THREE.CylinderGeometry(0.058, 0.064, 0.13, 14), std({ color: snack[(k + i) % 4], roughness: 0.9 }), rk, [x, y + 0.085, 0], null, false); mkm(new THREE.CylinderGeometry(0.078, 0.078, 0.025, 16), std({ color: '#c0463a' }), rk, [x, y + 0.23, 0]); }
  // rencengan sachet: 9 untai, tiap untai 7 kantong (instans), bergoyang pelan
  const strips = new THREE.Group(); strips.position.set(0.0, 2.05, -0.12); G.add(strips); mkm(new THREE.CylinderGeometry(0.004, 0.004, 3.2, 4), std({ color: '#444' }), strips, [0, 0, 0], [0, 0, Math.PI / 2], false);
  const rnd = rng(12), sg = new THREE.BoxGeometry(0.07, 0.1, 0.006), sm = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }), sach = new THREE.InstancedMesh(sg, sm, 9 * 7), dd = new THREE.Object3D(), col = new THREE.Color(), stripX = [];
  const pal = ['#e3a64f', '#cf6a58', '#79aa86', '#6f9fcf', '#e8d385', '#b88ab0']; let ii = 0; for (let s = 0; s < 9; s++) { stripX.push({ x: -1.4 + s * 0.35 + (rnd() - 0.5) * 0.08, ph: rnd() * TAU, ln: 5 + ((rnd() * 3) | 0) }); for (let k = 0; k < 7; k++) { sach.setColorAt(ii, col.set(pal[(s + k * 2) % 6])); ii++; } }
  sach.instanceColor.needsUpdate = true; sach.castShadow = true; sach.frustumCulled = false; strips.add(sach);
  const upd = (t) => { let i = 0; for (const S of stripX) for (let k = 0; k < 7; k++) { const sw = Math.sin(t * 1.1 + S.ph + k * 0.2) * 0.02 * (k / 6 + 0.3); dd.position.set(S.x + sw, -0.05 - k * 0.12, 0); dd.rotation.set(0, sw * 4, sw * 2); dd.visible = k < S.ln; dd.scale.setScalar(k < S.ln ? 1 : 0); dd.updateMatrix(); sach.setMatrixAt(i++, dd.matrix); } sach.instanceMatrix.needsUpdate = true; }; upd(0);
  const gal = new THREE.Group(); gal.position.set(-2.4, 0, 0.5); G.add(gal); mkm(new THREE.CylinderGeometry(0.14, 0.14, 0.4, 20), new THREE.MeshPhysicalMaterial({ color: '#7fb4de', transparent: true, opacity: 0.6, roughness: 0.2 }), gal, [0, 0.4, 0]); mkm(new THREE.CylinderGeometry(0.06, 0.1, 0.1, 16), new THREE.MeshPhysicalMaterial({ color: '#7fb4de', transparent: true, opacity: 0.6, roughness: 0.2 }), gal, [0, 0.65, 0]);
  mkm(rbox(0.3, 0.2, 0.3, 0.02), std({ color: '#d8d4cc' }), gal, [0, 0.1, 0]);
  return { group: G, update: upd };
}
/** dressWarung(scene, { pos=[-4.7,0,-8.2], ry=Math.PI/2, front=2.48 }) -> menaruh buildWarungFront di muka toko Bu Wati kampung (warung Tripo di denah #10, menghadap +x dunia). */
export function dressWarung(scene, { pos = [-4.7, 0, -8.2], ry = Math.PI / 2, front = 2.48 } = {}) {
  const W = buildWarungFront(); const h = new THREE.Group(); h.position.set(...pos); h.rotation.y = ry; W.group.position.z = front; h.add(W.group); scene.add(h); return { ...W, holder: h };
}
/** buildWargaFront({ ground=true }) -> { group, H, ownerSpot } rumah warga (S7 "nyasar"): rumah hero berwarna lain, pintu terbuka sebagian, pagar+gerbang; ownerSpot = titik berdiri pemilik di ambang pintu (lokal). */
export function buildWargaFront({ ground = true } = {}) {
  const G = new THREE.Group(); G.name = 'wargaFront';
  const H = buildHeroHouse({ w: 7.4, d: 6, h: 2.8, wall: '#b9c9d8', roof: '#a85a3a', trim: '#7a5a46', pillar: '#e6d8b4', number: '12' }); G.add(H.group); H.setDoor(0.8); H.setGate(0.0);
  if (ground) { const gt = groundTextures(); const lawn = mkm(new THREE.PlaneGeometry(40, 30), std({ map: gt.map.clone(), color: '#8fae62', roughness: 1 }), G, [0, -0.002, 4], [-Math.PI / 2, 0, 0], false); lawn.material.map.repeat.set(13, 10);
    const rd = mkm(new THREE.PlaneGeometry(40, 3.2), std({ color: '#8c867e', roughness: 0.95 }), G, [0, 0.003, 9.4], [-Math.PI / 2, 0, 0], false); void rd; }
  const front = -0.4 + 3; return { group: G, H, ownerSpot: V3(-0.2 * 7.4, 0.16, front - 0.4) };
}

// =====================================================================================================================
// PART 2 (animator, 2 Des 2026): rute hutan menanjak, lantai hutan, kotak logam, foto lama, kertas petunjuk, selang-ular
// Bingkai situs sama dengan Part 1 (pangkal beringin = (0,0,0), galian = (0.2, 5.0)); letakkan di origin yang sama dengan buildBeringinSite.
//   makeRoute(points, marks)          spline rute dengan API ROUTE_P1 (at/tangent/frame/marks/length) + nearest(x,z)
//   buildForestFloor({route})         tanah hutan mengikuti rute (naik pelan) + rumput berayun + pakis + batu; heightAt(x,z) dalam bingkai situs
//   buildMetalBox(), buildOldPhoto(), buildClueNote(lines), buildHose()
// =====================================================================================================================
export const terrainSite = (x, z) => 0.38 * nz(x * 0.06, z * 0.06) * ss(8, 26, Math.hypot(x, z));
export function makeRoute(points, markPts = {}, { climbFrom = 55, climbRate = 0.07 } = {}) {
  const flat = new THREE.CatmullRomCurve3(points.map((p) => V3(p[0], 0, p[1])), false, 'centripetal'), flatS = flat.getSpacedPoints(1600), flatL = flat.getLength();
  const flatU = (x, z) => { let b = 0, bd = 1e9; for (let i = 0; i < flatS.length; i++) { const d = (flatS[i].x - x) ** 2 + (flatS[i].z - z) ** 2; if (d < bd) { bd = d; b = i; } } return b / 1600; };
  const climb = (s) => { const a = Math.max(0, s - climbFrom); return a < 20 ? climbRate * a * a / 40 : climbRate * (a - 10); };
  const pts3 = points.map((p) => V3(p[0], terrainSite(p[0], p[1]) + climb(flatU(p[0], p[1]) * flatL), p[1]));
  const curve = new THREE.CatmullRomCurve3(pts3, false, 'centripetal'), L = curve.getLength(), samp = curve.getSpacedPoints(800);
  const nearest = (x, z) => { let b = 0, bd = 1e9; for (let i = 0; i < samp.length; i++) { const d = (samp[i].x - x) ** 2 + (samp[i].z - z) ** 2; if (d < bd) { bd = d; b = i; } } return { u: b / 800, d: Math.sqrt(bd), p: samp[b] }; };
  const R = { curve, length: L, points: pts3, climb, flatL,
    at: (u, t = V3()) => curve.getPointAt(clamp01(u), t), tangent: (u, t = V3()) => curve.getTangentAt(clamp01(u), t),
    frame(u) { const p = curve.getPointAt(clamp01(u)), t = curve.getTangentAt(clamp01(u)), n = V3(-t.z, 0, t.x).normalize(); return { p, t, n }; }, nearest, marks: {} };
  for (const k of Object.keys(markPts)) R.marks[k] = nearest(markPts[k][0], markPts[k][1]).u;
  return R;
}
/** buildForestFloor({ route, siteR=46, width=38, chanFrom }) -> { group, heightAt(x,z), update(t) }  (x,z dalam bingkai situs; di dalam lingkar situs (r < 46 dari galian) tinggi = tanah situs, di luar menanjak mengikuti rute) */
export function buildForestFloor({ route, siteR = 46, width = 38, cell = 1.5, chanFrom = 1, seed = 31, grass = 5200, fernN = 260, stones = 70 } = {}) {
  const G = new THREE.Group(); G.name = 'forestFloor'; const GT = groundTextures(), rnd = rng(seed), [cx, cz] = [0.2, 5.0];
  const bank = (d) => 0.012 * Math.pow(Math.max(0, d - 3), 1.8), rr = (x, z) => Math.hypot(x - cx, z - cz);
  const heightAt = (x, z) => { const r = rr(x, z), w = ss(40, 50, r), base = terrainSite(x, z); if (w <= 0) return base; const n = route.nearest(x, z); return base + w * (route.climb(n.u * route.flatL) + bank(n.d)); };
  // mesh: cells whose centre is within `width` of the route and outside the site ring (the ring has its own coarse ground); the overlap is lifted 1 cm
  const xs = route.points.map((p) => p.x), zs = route.points.map((p) => p.z), x0 = Math.min(...xs) - width, x1 = Math.max(...xs) + width, z0 = Math.min(...zs) - width, z1 = Math.max(...zs) + width + 6;
  const nx = Math.ceil((x1 - x0) / cell), nz_ = Math.ceil((z1 - z0) / cell), pos = [], col = [], uv = [], idx = [], vid = new Int32Array((nx + 1) * (nz_ + 1)).fill(-1), c0 = new THREE.Color(), cA = new THREE.Color('#86a05e'), cB = new THREE.Color('#9aa766'), cN = new THREE.Color('#8b7a5c'), cD = new THREE.Color('#6f8a55');
  const dist = new Float32Array((nx + 1) * (nz_ + 1)).fill(-1);
  const dAt = (i, j) => { const k = j * (nx + 1) + i; if (dist[k] < 0) dist[k] = route.nearest(x0 + i * cell, z0 + j * cell).d; return dist[k]; };
  const need = (i, j) => { const k = j * (nx + 1) + i; if (vid[k] >= 0) return vid[k]; const x = x0 + i * cell, z = z0 + j * cell, n = route.nearest(x, z), y = heightAt(x, z) + (rr(x, z) < siteR ? 0.012 : 0);
    const wet = 0.5 + 0.5 * nz(x * 0.2, z * 0.2); c0.copy(cA).lerp(cB, clamp01(wet)).lerp(cD, ss(5, 22, n.d) * 0.6).lerp(cN, (1 - ss(1.2, 4.5, n.d)) * 0.6); pos.push(x, y, z); col.push(c0.r, c0.g, c0.b); uv.push(x / 3, z / 3); vid[k] = pos.length / 3 - 1; return vid[k]; };
  for (let j = 0; j < nz_; j++) for (let i = 0; i < nx; i++) { const xc = x0 + (i + 0.5) * cell, zc = z0 + (j + 0.5) * cell; if (dAt(i, j) > width && dAt(i + 1, j + 1) > width) continue; if (rr(xc, zc) < siteR - 3) continue;
    const a = need(i, j), b = need(i + 1, j), c = need(i, j + 1), d = need(i + 1, j + 1); idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const floor = mkm(g, std({ map: GT.map, normalMap: GT.normal, normalScale: new THREE.Vector2(0.7, 0.7), vertexColors: true, roughness: 1 }), G, [0, 0, 0], null, false); floor.name = 'forestGround'; floor.receiveShadow = true;
  // vegetation near the route: grass blades (wind), fern cards, stones. Everything from rng(seed): deterministic.
  const uT = { value: 0 }, d3 = new THREE.Object3D(), col2 = new THREE.Color(), S = route.length, place = (lat0, lat1, uMin = 0.05) => { for (let k = 0; k < 40; k++) { const u = uMin + rnd() * (1 - uMin), F = route.frame(u), side = rnd() > 0.5 ? 1 : -1, lat = side * (lat0 + Math.pow(rnd(), 1.3) * (lat1 - lat0)), x = F.p.x + F.n.x * lat, z = F.p.z + F.n.z * lat;
      if (rr(x, z) < 4.5) continue; if (u * S > chanFrom && lat > -2.9 && lat < (lat0 > 1.5 ? 3.0 : 1.3)) continue; if (lat > -1.3 && lat < (lat0 > 1.5 ? 3.0 : 1.3)) continue; return { x, z, y: heightAt(x, z) }; } return null; };
  { const gm = std({ color: '#ffffff', roughness: 1, side: THREE.DoubleSide }); windify(gm, uT, 'ep4grass2', { amp: 0.35, hMax: 0.3 });
    const geo = new THREE.ConeGeometry(0.03, 0.34, 3, 1, true); geo.translate(0, 0.17, 0); const im = new THREE.InstancedMesh(geo, gm, grass); let n = 0;
    for (let i = 0; i < grass; i++) { const p = place(1.3, 15); if (!p) continue; d3.position.set(p.x, p.y - 0.01, p.z); d3.rotation.set((rnd() - 0.5) * 0.4, rnd() * TAU, (rnd() - 0.5) * 0.4); const s = 0.6 + rnd() * 0.8; d3.scale.set(s, s * (0.7 + rnd() * 0.6), s); d3.updateMatrix(); im.setMatrixAt(n, d3.matrix);
      im.setColorAt(n, col2.set(['#8fae62', '#a6bb6e', '#7d9c58', '#c3bb7a'][(rnd() * 4) | 0]).multiplyScalar(0.8 + rnd() * 0.3)); n++; }
    im.count = n; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; G.add(im); }
  { const fr = cached('fern', () => ctex(cvs(256, 256, (g2, w, h) => { g2.clearRect(0, 0, w, h); const r2 = rng(81); void r2; g2.translate(8, h / 2); for (let k = 0; k < 17; k++) { const x = k * 14, L = 90 * (1 - k / 22); for (const sd of [-1, 1]) { g2.save(); g2.translate(x, 0); g2.rotate(sd * (1.0 - k * 0.02)); g2.fillStyle = k % 2 ? '#7fa05a' : '#8fae64'; g2.beginPath(); g2.ellipse(L / 2, 0, L / 2, 7, 0, 0, TAU); g2.fill(); g2.restore(); } } g2.strokeStyle = '#5d7d44'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(240, 0); g2.stroke(); }), { wrap: false }));
    const fg = new THREE.PlaneGeometry(1.0, 1.0, 2, 1); fg.rotateX(-Math.PI / 2); fg.translate(0.5, 0.02, 0); const fm = std({ map: fr, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9, emissive: '#2a3a1c', emissiveIntensity: 0.3 }); windify(fm, uT, 'ep4fern2', { amp: 0.05, hMax: 0.5, flutter: 0.01 });
    const fi = new THREE.InstancedMesh(fg, fm, fernN); let n = 0; for (let i = 0; i < fernN; i++) { const p = place(2.0, 13); if (!p) continue; d3.position.set(p.x, p.y + 0.12 + rnd() * 0.1, p.z); d3.rotation.set(-0.3 - rnd() * 0.3, rnd() * TAU, 0); const sc = 0.8 + rnd() * 1.1; d3.scale.set(sc, sc, sc); d3.updateMatrix(); fi.setMatrixAt(n, d3.matrix); fi.setColorAt(n, col2.set('#ffffff').multiplyScalar(0.8 + rnd() * 0.3)); n++; }
    fi.count = n; fi.instanceMatrix.needsUpdate = true; fi.instanceColor.needsUpdate = true; fi.castShadow = true; fi.receiveShadow = true; fi.frustumCulled = false; G.add(fi); }
  { const sg = new THREE.IcosahedronGeometry(1, 1), sm = std({ color: '#b4adb8', roughness: 1 }), im = new THREE.InstancedMesh(sg, sm, stones); let n = 0; for (let i = 0; i < stones; i++) { const p = place(2.0, 16); if (!p) continue; const s = 0.1 + rnd() * 0.28; d3.position.set(p.x, p.y + s * 0.15, p.z); d3.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); d3.scale.set(s * 1.4, s * 0.8, s); d3.updateMatrix(); im.setMatrixAt(n, d3.matrix); n++; }
    im.count = n; im.castShadow = im.receiveShadow = true; im.frustumCulled = false; G.add(im); }
  return { group: G, heightAt, update(t) { uT.value = t; }, uT, route };
}

// ---- KOTAK LOGAM KECIL (P2 S2): kotak besi tua kusam berdebu, tutup berengsel di belakang, kait di depan ----
/** buildMetalBox({w,h,d}) -> { group, setLid(u 0..1), size, lidW(v), insidePoint(v) }  asal = tengah dasar (y=0); depan = +z; tutup membuka ke atas-belakang. */
export function buildMetalBox({ w = 0.24, h = 0.1, d = 0.16, seed = 41 } = {}) {
  const G = new THREE.Group(); G.name = 'metalBox'; const R = rustTextures(), rnd = rng(seed);
  const tex = R.map.clone(); tex.repeat.set(0.6, 0.6); tex.needsUpdate = true;
  const body = std({ map: tex, normalMap: R.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.82, metalness: 0.15, color: '#b9b5ae' }), inner = std({ color: '#4a3d34', roughness: 1, side: THREE.DoubleSide }), brass = std({ color: '#a8884c', roughness: 0.55, metalness: 0.35 });
  const t = 0.008, hb = h * 0.62;                                  // body height (lower tray); lid is the rest
  mkm(rbox(w, t, d, 0.004), body, G, [0, t / 2, 0]); for (const sx of [-1, 1]) mkm(rbox(t, hb, d, 0.004), body, G, [sx * (w / 2 - t / 2), hb / 2, 0]); for (const sz of [-1, 1]) mkm(rbox(w, hb, t, 0.004), body, G, [0, hb / 2, sz * (d / 2 - t / 2)]);
  mkm(new THREE.PlaneGeometry(w - 2 * t, d - 2 * t), inner, G, [0, t + 0.002, 0], [-Math.PI / 2, 0, 0], false);
  const lid = new THREE.Group(); lid.position.set(0, hb, -d / 2); G.add(lid);                // hinge at the back top edge
  const lh = h - hb; mkm(rbox(w, t, d, 0.004), body, lid, [0, lh, d / 2]); for (const sx of [-1, 1]) mkm(rbox(t, lh, d, 0.004), body, lid, [sx * (w / 2 - t / 2), lh / 2, d / 2]); mkm(rbox(w, lh, t, 0.004), body, lid, [0, lh / 2, d - t / 2]); mkm(rbox(w, lh, t, 0.004), body, lid, [0, lh / 2, t / 2]);
  mkm(rbox(0.03, 0.022, 0.008, 0.002), brass, lid, [0, lh * 0.5, d + 0.002]);                    // hasp
  mkm(rbox(0.018, 0.018, 0.012, 0.002), brass, G, [0, hb - 0.012, d / 2 + 0.004]);              // latch on the tray
  for (const sx of [-0.7, 0.7]) mkm(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), brass, G, [sx * w * 0.32, hb, -d / 2], [0, 0, Math.PI / 2]);   // hinge barrels
  // dust + rust blobs on top (decals as small flat dark ellipses)
  const dust = std({ color: '#8d7c64', roughness: 1, transparent: true, opacity: 0.45 }); for (let i = 0; i < 7; i++) { const e = mkm(new THREE.CircleGeometry(0.012 + rnd() * 0.02, 10), dust, lid, [(rnd() - 0.5) * w * 0.8, lh + 0.0015, 0.02 + rnd() * (d - 0.04)], [-Math.PI / 2, 0, 0], false); e.scale.set(1.4, 1, 1); }
  function setLid(u) { lid.rotation.x = -clamp01(u) * 1.9; }
  setLid(0);
  return { group: G, lid, setLid, size: { w, h, d }, hinge: lid, lidTipWorld(v = V3()) { lid.updateMatrixWorld(true); return lid.localToWorld(v.set(0, lh, d)); } };
}

// ---- FOTO LAMA (P2 S2): foto sepia bergaris tepi putih, siluet warga zaman dulu tanpa wajah. canvas = sumber insert 2D. ----
export function drawOldPhotoCanvas(W = 1024, Hh = 740) {
  return cvs(W, Hh, (g, w, h) => { const rnd = rng(55), r = (a, b) => a + (b - a) * rnd();
    const sky = g.createLinearGradient(0, 0, 0, h * 0.62); sky.addColorStop(0, '#cdbb98'); sky.addColorStop(1, '#e6d7b6'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.fillStyle = '#a89870'; g.beginPath(); g.moveTo(0, h * 0.5); for (let x = 0; x <= w; x += 32) g.lineTo(x, h * 0.46 + Math.sin(x * 0.012) * 14 + Math.sin(x * 0.031) * 8); g.lineTo(w, h * 0.62); g.lineTo(0, h * 0.62); g.fill();      // distant trees / hills
    for (const [x, s] of [[0.14, 1.0], [0.88, 1.15], [0.66, 0.7]]) { g.fillStyle = '#7b6a48'; g.fillRect(w * x - 5 * s, h * (0.62 - 0.2 * s), 10 * s, h * 0.22 * s); g.fillStyle = '#8e7e56'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(w * x + Math.cos(k * 1.05) * 40 * s, h * (0.42 - 0.2 * s + 0.2) - 30 * s + Math.sin(k * 1.05) * 14, 46 * s, 14 * s, k * 0.5, 0, TAU); g.fill(); } }   // palms
    g.fillStyle = '#9b8a62'; g.fillRect(w * 0.3, h * 0.38, w * 0.26, h * 0.24); g.fillStyle = '#6e5c3e'; g.beginPath(); g.moveTo(w * 0.27, h * 0.38); g.lineTo(w * 0.43, h * 0.24); g.lineTo(w * 0.59, h * 0.38); g.fill(); g.fillStyle = '#5d4d34'; g.fillRect(w * 0.4, h * 0.46, w * 0.06, h * 0.16);   // old thatched house
    g.fillStyle = '#c4b088'; g.fillRect(0, h * 0.62, w, h * 0.38); const gr = g.createLinearGradient(0, h * 0.62, 0, h); gr.addColorStop(0, 'rgba(160,140,100,.5)'); gr.addColorStop(1, 'rgba(120,100,70,.5)'); g.fillStyle = gr; g.fillRect(0, h * 0.62, w, h * 0.38);
    // villagers: dark silhouettes in two rows (no faces): peci men, bun women, children
    const person = (x, y, s, kind) => { g.fillStyle = kind === 'w' ? '#4e4030' : '#3f3326'; g.beginPath(); g.ellipse(x, y - 118 * s, 15 * s, 17 * s, 0, 0, TAU); g.fill();
      if (kind === 'w') { g.beginPath(); g.arc(x, y - 138 * s, 9 * s, 0, TAU); g.fill(); } else if (kind === 'm') g.fillRect(x - 15 * s, y - 138 * s, 30 * s, 9 * s);
      g.beginPath(); g.moveTo(x - 24 * s, y - 98 * s); g.quadraticCurveTo(x, y - 108 * s, x + 24 * s, y - 98 * s); g.lineTo(kind === 'w' ? x + 32 * s : x + 22 * s, y); g.lineTo(kind === 'w' ? x - 32 * s : x - 22 * s, y); g.fill(); if (kind !== 'w') { g.fillRect(x - 20 * s, y - 4 * s, 15 * s, 8 * s); g.fillRect(x + 5 * s, y - 4 * s, 15 * s, 8 * s); } };
    const row2 = [0.2, 0.31, 0.43, 0.55, 0.67, 0.79], row1 = [0.26, 0.38, 0.5, 0.62, 0.74]; row2.forEach((x, i) => person(w * x, h * 0.8, 0.95, i % 3 === 1 ? 'w' : 'm')); row1.forEach((x, i) => person(w * x, h * 0.93, i === 2 ? 0.6 : 1.12, i % 2 ? 'w' : i === 2 ? 'c' : 'm'));
    // sepia wash, vignette, fold lines, scratches and stains (smooth, no per-pixel grain)
    g.fillStyle = 'rgba(140,100,50,.18)'; g.fillRect(0, 0, w, h); const vg = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.68); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(60,36,14,.5)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
    blobs(g, w, h, rnd, 14, 40, 140, 'rgba(110,70,30,A)', 0.14); g.strokeStyle = 'rgba(255,248,230,.35)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); const x = rnd() * w, y = rnd() * h; g.moveTo(x, y); g.lineTo(x + r(-80, 80), y + r(-120, 120)); g.stroke(); }
    g.strokeStyle = 'rgba(255,248,230,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.5, 0); g.lineTo(w * 0.5 + 10, h); g.stroke(); });
}
/** buildOldPhoto() -> { group, canvas, size } foto 0,14 x 0,10 m (tipis, tepi putih krem), muka +z; asal = pusat. */
export function buildOldPhoto({ w = 0.15 } = {}) {
  const G = new THREE.Group(); G.name = 'oldPhoto'; const cvp = drawOldPhotoCanvas(), aspect = cvp.height / cvp.width, bw = 0.012, hh = w * aspect;
  const frameCv = cvs(512, 420, (g, W2, H2) => { g.fillStyle = '#eadfc6'; g.fillRect(0, 0, W2, H2); blobs(g, W2, H2, rng(56), 10, 30, 90, 'rgba(150,110,60,A)', 0.2); g.strokeStyle = 'rgba(120,90,50,.5)'; g.lineWidth = 3; g.strokeRect(2, 2, W2 - 4, H2 - 4); });
  const edge = std({ map: ctex(frameCv, { wrap: false }), roughness: 0.9 }), img = std({ map: ctex(cvp, { wrap: false }), roughness: 0.75 });
  const base = mkm(new THREE.BoxGeometry(w + bw * 2, hh + bw * 3, 0.0025), edge, G, [0, 0, 0]); base.name = 'foto';
  const face = mkm(new THREE.PlaneGeometry(w, hh), img, G, [0, bw * 0.5, 0.00135], null, false); face.name = 'fotoMuka'; face.receiveShadow = true;
  return { group: G, canvas: cvp, size: { w: w + bw * 2, h: hh + bw * 3 } };
}

// ---- KERTAS PETUNJUK (P2 S2 dan P3 S1): kertas tua tulisan tangan (kanvas tajam, ejaan persis dari naskah) ----
export function drawNoteCanvas(lines, { W = 768, Hh = 1024, ink = '#3a2a1e', size = 0.1, seed = 71, torn = true } = {}) {
  return cvs(W, Hh, (g, w, h) => { const rnd = rng(seed), r = (a, b) => a + (b - a) * rnd(); g.fillStyle = '#e4d3ac'; g.fillRect(0, 0, w, h); blobs(g, w, h, rnd, 26, 50, 180, 'rgba(176,134,76,A)', 0.2); blobs(g, w, h, rnd, 16, 30, 120, 'rgba(255,246,222,A)', 0.2); blobs(g, w, h, rnd, 6, 30, 80, 'rgba(96,60,28,A)', 0.2);
    g.strokeStyle = 'rgba(120,86,46,.22)'; g.lineWidth = 2; for (let y = h * 0.13; y < h * 0.95; y += h * 0.075) { g.beginPath(); g.moveTo(w * 0.06, y); g.lineTo(w * 0.94, y + r(-2, 2)); g.stroke(); }
    const fs = w * size; g.font = `700 ${fs}px O`; g.fillStyle = ink; g.textBaseline = 'alphabetic'; let y = h * 0.2; const maxW = w * 0.8;
    for (const para of lines) { const words = para.split(' '); let ln = ''; const emit = (txt) => { let x = w * 0.1; for (const ch of txt) { g.save(); g.translate(x, y + Math.sin(x * 0.03) * 3 + r(-1.5, 1.5)); g.rotate(r(-0.03, 0.03)); g.globalAlpha = 0.86 + rnd() * 0.12; g.fillText(ch, 0, 0); g.restore(); x += g.measureText(ch).width; } y += fs * 1.25; };
      for (const wd of words) { const t2 = ln ? ln + ' ' + wd : wd; if (g.measureText(t2).width > maxW && ln) { emit(ln); ln = wd; } else ln = t2; } if (ln) emit(ln); y += fs * 0.3; }
    if (torn) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= w; x += 12) g.lineTo(x, r(0, 12)); g.lineTo(w, 0); g.fill(); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 12) g.lineTo(x, h - r(0, 14)); g.lineTo(w, h); g.fill(); for (const sx of [0, w]) { g.beginPath(); g.moveTo(sx, 0); for (let yy = 0; yy <= h; yy += 14) g.lineTo(sx + (sx ? -1 : 1) * r(0, 12), yy); g.lineTo(sx, h); g.fill(); } g.globalCompositeOperation = 'source-over'; }
    const vg = g.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, h * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(70,40,14,.28)'); g.fillStyle = vg; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; });
}
/** buildClueNote(lines, {width}) -> { group, canvas, size } secarik kertas (lengkung halus), muka +z; asal = pusat */
export function buildClueNote(lines, { width = 0.14, size = 0.085, seed = 71, curl = 0.35 } = {}) {
  const G = new THREE.Group(); G.name = 'clueNote'; const cv = drawNoteCanvas(lines, { size, seed }), h = width * cv.height / cv.width, geo = new THREE.PlaneGeometry(width, h, 10, 10), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, curl * (x * x * 1.2 + y * y * 0.35) * 0.4 + 0.004 * Math.sin(x * 40 + y * 25)); } geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ctex(cv, { wrap: false }), roughness: 0.95, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = true; m.name = 'kertas'; G.add(m);
  return { group: G, canvas: cv, size: { w: width, h } };
}

// ---- SELANG AIR HIJAU "ULAR" (P2 S7): tabung hijau tua berurat kuning, ujung kuningan; dibentuk dari titik (setPath) supaya bisa meliuk di tanah atau menjuntai dari tangan ----
export function buildHose({ radius = 0.032, color = '#3f8f4a', seed = 17 } = {}) {
  const G = new THREE.Group(); G.name = 'hose'; const rnd = rng(seed);
  const tex = cvs(64, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,235,120,.55)'; g.fillRect(w * 0.18, 0, w * 0.1, h); g.fillRect(w * 0.68, 0, w * 0.05, h); });
  const mat = std({ color, map: ctex(tex, { wrap: true }), roughness: 0.55 }), brass = std({ color: '#b08a45', roughness: 0.45, metalness: 0.4 });
  const tube = new THREE.Mesh(new THREE.BufferGeometry(), mat); tube.castShadow = true; tube.receiveShadow = true; tube.frustumCulled = false; G.add(tube);
  const nozzle = new THREE.Group(); G.add(nozzle); mkm(new THREE.CylinderGeometry(radius * 1.3, radius * 1.3, 0.07, 14), brass, nozzle, [0, 0, 0.035], [Math.PI / 2, 0, 0]); mkm(new THREE.CylinderGeometry(radius * 0.8, radius * 1.15, 0.05, 14), brass, nozzle, [0, 0, 0.095], [Math.PI / 2, 0, 0]);
  mkm(new THREE.CylinderGeometry(radius * 1.2, radius * 1.2, 0.05, 6), brass, nozzle, [0, 0, -0.025], [Math.PI / 2, 0, 0]);      // ujung kuningan yang tampak setelah reveal
  const tail = new THREE.Group(); G.add(tail); mkm(new THREE.CylinderGeometry(radius * 1.25, radius * 1.25, 0.04, 14), brass, tail, [0, 0, 0], [Math.PI / 2, 0, 0]);
  let last = [];
  function setPath(points) {           // points: >= 4 Vector3 from tail end to nozzle end (world of the group)
    last = points; const c = new THREE.CatmullRomCurve3(points, false, 'centripetal'), n = Math.max(24, points.length * 6), geo = new THREE.TubeGeometry(c, n, radius, 10, false);
    const uv = geo.attributes.uv, L = c.getLength(); for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * L / 0.5);
    tube.geometry.dispose(); tube.geometry = geo; const e = c.getPoint(1), e2 = c.getPoint(0.98), s0 = c.getPoint(0), s1 = c.getPoint(0.02);
    nozzle.position.copy(e); nozzle.lookAt(e.clone().add(e.clone().sub(e2))); tail.position.copy(s0); tail.lookAt(s0.clone().add(s0.clone().sub(s1))); return c; }
  // resting S-curve on the ground (a hose that looks like a snake from afar): origin at the head side
  function snakePath(origin, dir, { len = 2.2, amp = 0.28, waves = 2.2, lift = 0.03, heightAt = null } = {}) { const f = dir.clone().setY(0).normalize(), n = V3(-f.z, 0, f.x), pts = [], N = 16;
    for (let i = 0; i <= N; i++) { const u = i / N, a = Math.sin(u * waves * TAU + 0.6) * amp * (0.5 + 0.5 * Math.sin(u * 3.1)), p = origin.clone().addScaledVector(f, u * len * 0.82).addScaledVector(n, a); p.y = (heightAt ? heightAt(p.x, p.z) : origin.y) + radius + lift * Math.sin(u * 3.0) * 0.3 + (i === 0 ? 0 : 0); pts.push(p); } return pts; }
  void rnd;
  return { group: G, tube, nozzle, tail, setPath, snakePath, radius };
}
