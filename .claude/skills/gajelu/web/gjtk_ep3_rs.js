// =====================================================================================================================
// RUMAH SAKIT ("Satria Pengen Terkenal" ep3, "Penonton Pertama"). Kamar rawat satu pasien yang terang dan bersih, dengan banyak benda medis kecil.
// buildRumahSakit({ seed }) -> { group, anchors, props, update(t), setState({lamp,phone,monitor,door}), setCutaway(on), counts() }
// Bingkai lokal: lantai y=0, x in [-2.5,2.5], z in [-2.2,2.2], tinggi 2.8. Kepala kasur di dinding belakang (z=-2.2), jendela besar di dinding belakang kanan,
// pintu di dinding kiri (z=+1.2), TV + papan info di dinding kanan. Dinding depan (z=+2.2) dan langit-langit bisa disembunyikan (setCutaway) untuk kamera luar.
// Satria berdiri/duduk di kursi dekat kasur, Ucup duduk bersandar di kasur (anchors.bedSit). Deterministik dari t.
// =====================================================================================================================
import * as THREE from 'three';
import { TAU, clamp01, ss, lerp, rng, cvs, ctex, std, matFrom, plasterCC, fabricCC, mkm, cyl, box, rbox, lathe, contactShadow, countProps, pixCanvas, vnoise, fbm, bar, V3, hexRGB } from './gjtk_core.js';
import * as D from './gjtk_decor.js';

const W = 5.0, Dp = 4.4, H = 2.8, T = 0.16;
const M = (color, rough = 0.6, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });

function wallSlab(parent, w, h, t, mat, x, y, z, ry = 0, holes = []) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  for (const o of holes) { const hp = new THREE.Path(); hp.moveTo(o.x - o.w / 2, o.y); hp.lineTo(o.x - o.w / 2, o.y + o.h); hp.lineTo(o.x + o.w / 2, o.y + o.h); hp.lineTo(o.x + o.w / 2, o.y); hp.lineTo(o.x - o.w / 2, o.y); s.holes.push(hp); }
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2);
  const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i), pos.getY(i));
  return mkm(g, mat, parent, [x, y, z], [0, ry, 0]);
}

// ---------- kanvas ----------
// pemandangan siang di luar jendela (langit biru pastel, awan, deretan atap kampung, pohon)
function dayViewCanvas(W2 = 1536, H2 = 768) {
  return cvs(W2, H2, (g, w, h) => {
    const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#86c4f2'); sk.addColorStop(0.55, '#c3e4fb'); sk.addColorStop(1, '#f4f0dc'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    const R = rng(11); for (let i = 0; i < 9; i++) { const x = R() * w, y = 70 + R() * 220, s = 70 + R() * 90; g.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + (k - 2.5) * s * 0.45, y + Math.sin(k * 1.7) * s * 0.12, s * 0.55, s * 0.32, 0, 0, TAU); g.fill(); } }
    g.fillStyle = '#9cc8a0'; g.beginPath(); g.moveTo(0, h * 0.72); for (let x = 0; x <= w; x += 32) g.lineTo(x, h * 0.66 - Math.sin(x * 0.011) * 26 - Math.sin(x * 0.027) * 12); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    for (let i = 0; i < 16; i++) { const x = 30 + i * 96 + R() * 40, y = h * 0.66 + R() * 40, bw = 70 + R() * 40, bh = 46 + R() * 22; g.fillStyle = ['#f4e8d2', '#f1d6b4', '#ead2c0', '#f6f0e4'][i % 4]; g.fillRect(x, y, bw, bh); g.fillStyle = ['#d9573f', '#c9553a', '#b8482f'][i % 3]; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + bw / 2, y - 34); g.lineTo(x + bw + 8, y); g.fill(); g.fillStyle = '#7fa8c4'; g.fillRect(x + 12, y + 14, 16, 18); g.fillRect(x + bw - 28, y + 14, 16, 18); }
    for (let i = 0; i < 11; i++) { const x = R() * w, y = h * 0.78 + R() * 40, s = 38 + R() * 26; g.fillStyle = '#5f9f62'; g.beginPath(); g.arc(x, y - s, s, 0, TAU); g.arc(x + s * 0.6, y - s * 0.7, s * 0.8, 0, TAU); g.fill(); g.fillStyle = '#7a5736'; g.fillRect(x - 5, y - s * 0.6, 10, s * 0.9); }
    g.fillStyle = '#7fbf6e'; g.fillRect(0, h * 0.9, w, h * 0.1);
  });
}
// papan info pasien (spidol di papan putih)
function boardCanvas() {
  return cvs(512, 340, (g, w, h) => {
    g.fillStyle = '#f9faf8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9db5b0'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#2f8f8a'; g.fillRect(10, 10, w - 20, 54); g.fillStyle = '#fff'; g.font = '800 34px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('DATA PASIEN', w / 2, 49);
    g.textAlign = 'left'; g.fillStyle = '#2c3a4a'; g.font = '600 28px Oswald, sans-serif';
    const rows = [['Nama', 'Ucup'], ['Kamar', 'Mawar 3'], ['Dokter', 'dr. Rina'], ['Diet', 'Bubur + jeruk'], ['Status', 'STABIL']];
    rows.forEach(([a, b], i) => { const y = 108 + i * 46; g.fillStyle = '#6b7d88'; g.fillText(a, 36, y); g.fillStyle = i === 4 ? '#1e9b5a' : '#1f2d3a'; g.font = (i === 4 ? '800' : '600') + ' 30px Oswald, sans-serif'; g.fillText(': ' + b, 170, y); g.font = '600 28px Oswald, sans-serif'; });
    g.strokeStyle = '#5b6b78'; g.lineWidth = 3; g.beginPath(); g.moveTo(330, 300); g.lineTo(370, 280); g.lineTo(400, 306); g.lineTo(440, 276); g.stroke();
  });
}
// poster dinding: pemandangan tenang (gunung + danau) dan poster cuci tangan
function calmPrint() {
  return cvs(400, 280, (g, w, h) => { const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#f6d9b4'); sk.addColorStop(1, '#bfe0e6'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8a86a'; g.beginPath(); g.arc(280, 100, 34, 0, TAU); g.fill(); g.fillStyle = '#8fb3bd'; g.beginPath(); g.moveTo(0, 170); g.lineTo(90, 90); g.lineTo(170, 160); g.lineTo(250, 70); g.lineTo(400, 180); g.lineTo(400, 280); g.lineTo(0, 280); g.fill();
    g.fillStyle = '#6f9ca8'; g.fillRect(0, 190, w, 90); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) g.fillRect(40 + i * 40, 210 + (i % 3) * 18, 60, 3); });
}
function handwashPoster() {
  return cvs(320, 440, (g, w, h) => { g.fillStyle = '#eaf6f4'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f8f8a'; g.fillRect(0, 0, w, 66); g.fillStyle = '#fff'; g.font = '800 32px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('CUCI TANGAN', w / 2, 46);
    for (let i = 0; i < 6; i++) { const x = 28 + (i % 2) * 150, y = 90 + Math.floor(i / 2) * 112; g.fillStyle = '#fff'; g.strokeStyle = '#8ac3bd'; g.lineWidth = 3; g.fillRect(x, y, 130, 96); g.strokeRect(x, y, 130, 96); g.fillStyle = '#f2c7a2'; g.beginPath(); g.ellipse(x + 50, y + 50, 24, 20, 0.5 * i, 0, TAU); g.ellipse(x + 82, y + 46, 24, 20, -0.4 * i, 0, TAU); g.fill(); g.fillStyle = '#2f8f8a'; g.font = '700 22px Oswald, sans-serif'; g.fillText(String(i + 1), x + 16, y + 28); }
    g.fillStyle = '#2c3a4a'; g.font = '600 22px Oswald, sans-serif'; g.fillText('20 detik, pakai sabun', w / 2, 424); });
}
// layar monitor pasien: EKG bergulir, HR, SpO2, tekanan darah
function drawMonitor(g, t, w = 320, h = 220) {
  g.fillStyle = '#04100d'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(80,255,170,.07)'; g.lineWidth = 1; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  const ecg = (u) => { const p = u % 1; let v = 0; v += Math.exp(-Math.pow((p - 0.18) / 0.03, 2)) * 0.12; v -= Math.exp(-Math.pow((p - 0.29) / 0.012, 2)) * 0.14; v += Math.exp(-Math.pow((p - 0.32) / 0.012, 2)) * 1.0; v -= Math.exp(-Math.pow((p - 0.355) / 0.014, 2)) * 0.22; v += Math.exp(-Math.pow((p - 0.56) / 0.05, 2)) * 0.22; return v; };
  const hr = 78, cyc = hr / 60; g.strokeStyle = '#46ffa8'; g.lineWidth = 2.2; g.shadowColor = '#46ffa8'; g.shadowBlur = 6; g.beginPath(); for (let x = 0; x < 214; x++) { const u = (x / 214) * 3.3 + t * cyc * 0.55, y = 64 - ecg(u) * 44; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.shadowBlur = 0;
  g.strokeStyle = '#4fc3ff'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < 214; x++) { const u = (x / 214) * 3.3 + t * cyc * 0.55 - 0.18, y = 134 - (Math.pow(Math.max(0, Math.sin(u * TAU - 0.4)), 1.6) * 0.8 + Math.exp(-Math.pow(((u % 1) - 0.62) / 0.06, 2)) * 0.12) * 40; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = '#46ffa8'; g.font = '700 14px Oswald, sans-serif'; g.fillText('HR', 226, 20); g.font = '800 54px Oswald, sans-serif'; g.fillText(String(hr + Math.round(Math.sin(t * 0.7) * 1)), 224, 70);
  g.fillStyle = '#4fc3ff'; g.font = '700 14px Oswald, sans-serif'; g.fillText('SpO2', 226, 98); g.font = '800 42px Oswald, sans-serif'; g.fillText('98', 226, 138);
  g.fillStyle = '#ffd23f'; g.font = '700 14px Oswald, sans-serif'; g.fillText('NIBP', 14, 172); g.font = '800 34px Oswald, sans-serif'; g.fillText('118/76', 14, 206);
  g.fillStyle = '#ff6a6a'; g.font = '700 14px Oswald, sans-serif'; g.fillText('TEMP', 150, 172); g.font = '800 34px Oswald, sans-serif'; g.fillText('36.8', 150, 206);
  if (Math.floor(t * cyc) % 1 === 0 && ((t * cyc) % 1) < 0.18) { g.fillStyle = '#ff4a4a'; g.beginPath(); g.arc(300, 20, 6, 0, TAU); g.fill(); }
}

export function buildRumahSakit({ seed = 3 } = {}) {
  const G = new THREE.Group(); G.name = 'rumah_sakit'; const P = []; const tg = (o, n) => { o.userData.prop = n; P.push(n); return o; }; const R = rng(seed + 400), E = {};
  // ---------------- bahan ----------------
  const wallUp = matFrom(plasterCC('#efe6d2', 5, 512), { rx: 1 / 1.8, ry: 1 / 1.8, nStrength: 1.0, nScale: 0.5, rough: 0.9, extra: { side: THREE.DoubleSide } });
  const wallLo = matFrom(plasterCC('#6fb4a9', 6, 512), { rx: 1 / 1.8, ry: 1 / 1.8, nStrength: 1.1, nScale: 0.5, rough: 0.82, extra: { side: THREE.DoubleSide } });
  const vinyl = (() => { const n = vnoise(21), n2 = vnoise(23); const cc = pixCanvas(512, 512, (x, y, w, h) => { const sp = n(x * 0.9, y * 0.9), big = fbm(n2, x * 0.01, y * 0.01, 3), seam = (x % 256 < 1.5 || y % 256 < 1.5) ? 0.86 : 1, k = (0.93 + big * 0.1 + (sp > 0.8 ? 0.06 : sp < 0.2 ? -0.05 : 0)) * seam; return [186 * k, 181 * k, 168 * k, 0.5 + (sp - 0.5) * 0.2]; }); return matFrom(cc, { rx: W / 2, ry: Dp / 2, nStrength: 0.8, nScale: 0.4, rough: 0.45, extra: { envMapIntensity: 0.45 } }); })();
  const ceilM = (() => { const cc = pixCanvas(256, 256, (x, y) => { const g1 = (x % 128 < 2 || y % 128 < 2) ? 0.78 : 1, sp = vnoise(5)(x * 0.5, y * 0.5), k = g1 * (0.95 + sp * 0.06); return [240 * k, 240 * k, 236 * k, g1 < 1 ? 0.1 : 0.5]; }); return matFrom(cc, { rx: 2.5, ry: 2.2, nStrength: 1.2, rough: 0.95 }); })();
  const white = M('#f4f6f3', 0.45), steel = M('#c9ced2', 0.28, 0.85), steelD = M('#8b9298', 0.35, 0.85), black = M('#23262b', 0.5, 0.2), rubber = M('#1b1d20', 0.8), teal = M('#2f8f8a', 0.5), tealL = M('#8fc9c0', 0.55);
  const vinylBed = M('#5aa9b8', 0.4, 0, { envMapIntensity: 0.6 }), vinylChair = M('#2f8f8a', 0.42), woodLam = matFrom(D.__noop ? null : (() => { const n = vnoise(31); return pixCanvas(256, 256, (x, y) => { const gr = fbm(n, x * 0.015, y * 0.4, 3), k = 0.9 + gr * 0.22; return [214 * k, 178 * k, 128 * k, 0.5 + gr * 0.3]; }); })(), { rx: 1, ry: 1, nStrength: 1.2, rough: 0.5 });

  // ---------------- cangkang ----------------
  const shell = new THREE.Group(); G.add(shell);
  mkm(new THREE.BoxGeometry(W + 0.4, 0.2, Dp + 0.4), vinyl, shell, [0, -0.1, 0]);
  const win = { x: 1.3, w: 1.6, y: 0.95, h: 1.4 };
  wallSlab(shell, W + T, H, T, wallUp, 0, 0, -Dp / 2 - T / 2, 0, [{ x: win.x, y: win.y, w: win.w, h: win.h }]);
  wallSlab(shell, Dp, H, T, wallUp, -W / 2 - T / 2, 0, 0, Math.PI / 2, [{ x: -1.2, y: 0, w: 1.0, h: 2.12 }]);
  wallSlab(shell, Dp, H, T, wallUp, W / 2 + T / 2, 0, 0, -Math.PI / 2);
  const front = wallSlab(shell, W + T, H, T, wallUp, 0, 0, Dp / 2 + T / 2, Math.PI); front.userData.front = true; front.visible = false;
  const ceil = mkm(new THREE.BoxGeometry(W + 0.4, 0.14, Dp + 0.4), ceilM, shell, [0, H + 0.07, 0]); ceil.castShadow = true;
  // panel dinding bawah (hijau mint) + rel pegangan + bumper + plint
  const lo = 1.02;
  for (const [w, d, x, z] of [[W, 0.02, 0, -Dp / 2 + 0.01], [0.02, Dp, -W / 2 + 0.01, 0], [0.02, Dp, W / 2 - 0.01, 0]]) {
    box(shell, w, lo, d, wallLo, x, lo / 2, z, 0.002); box(shell, w, 0.05, d + 0.045, white, x, lo + 0.02, z + (d > 0.1 ? 0 : 0) * 0, 0.01); box(shell, w, 0.1, d + 0.03, tealL.clone ? M('#3d9a93', 0.55) : tealL, x, 0.05, z, 0.006); box(shell, w, 0.1, d + 0.06, white, x, 0.62, z, 0.012);
  }
  { const rail = M('#e9efec', 0.4); for (const [a, b] of [[[-W / 2 + 0.07, 0.86, -Dp / 2 + 0.07], [-W / 2 + 0.07, 0.86, Dp / 2]], [[W / 2 - 0.07, 0.86, -Dp / 2], [W / 2 - 0.07, 0.86, Dp / 2]]]) bar(shell, a, b, 0.022, rail, 10); }
  // pita aksen di dinding atas
  box(shell, W, 0.12, 0.02, teal, 0, H - 0.34, -Dp / 2 + 0.012, 0.004); box(shell, 0.02, 0.12, Dp, teal, -W / 2 + 0.012, H - 0.34, 0, 0.004); box(shell, 0.02, 0.12, Dp, teal, W / 2 - 0.012, H - 0.34, 0, 0.004);
  // ---------------- pintu (dinding kiri, z=+1.2) ----------------
  { const dz = 1.2, fr = M('#e9ece8', 0.5); box(shell, 0.2, 2.16, 0.07, fr, -W / 2, 1.08, dz - 0.54); box(shell, 0.2, 2.16, 0.07, fr, -W / 2, 1.08, dz + 0.54); box(shell, 0.2, 0.07, 1.14, fr, -W / 2, 2.14, dz);
    const hinge = new THREE.Group(); hinge.position.set(-W / 2, 0, dz + 0.5); G.add(hinge);
    const leaf = box(hinge, 0.05, 2.08, 1.0, woodLam, 0, 1.04, -0.5, 0.01); for (const y of [0.55, 1.0, 1.75]) box(hinge, 0.056, 0.03, 0.96, M('#c4b28c', 0.55), 0, y, -0.5, 0.004); box(hinge, 0.058, 0.3, 0.12, steel, 0, 1.0, -0.9, 0.01); box(hinge, 0.056, 0.4, 1.0, steelD, 0, 0.2, -0.5, 0.006); mkm(new THREE.PlaneGeometry(0.28, 0.62), M('#9ec8da', 0.1, 0.1, { transparent: true, opacity: 0.55 }), hinge, [0.03, 1.46, -0.5], [0, Math.PI / 2, 0], false);
    box(hinge, 0.04, 0.04, 0.32, steel, 0.06, 1.0, -0.88, 0.01); mkm(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 10), steel, hinge, [0.045, 1.0, -0.9], [Math.PI / 2, 0, 0]);
    const plate = mkm(new THREE.PlaneGeometry(0.34, 0.12), new THREE.MeshStandardMaterial({ map: ctex(cvs(256, 90, (g, w, h) => { g.fillStyle = '#2f8f8a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 44px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('MAWAR 3', w / 2, 58); }), { wrap: false }), roughness: 0.4 }), hinge, [0.03, 1.88, -0.5], [0, Math.PI / 2, 0], false);
    hinge.rotation.y = -0.0; E.door = hinge; E.setDoor = (u) => { hinge.rotation.y = -1.55 * clamp01(u); }; tg(hinge, 'pintu kamar');
    const out = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: '#d8e2de' })); out.position.set(-W / 2 - 0.4, 1.05, dz); out.rotation.y = Math.PI / 2; G.add(out); E.outside = out; }
  // ---------------- jendela besar (dinding belakang kanan) + kerai + pemandangan siang ----------------
  { const winG = new THREE.Group(); winG.position.set(win.x, 0, -Dp / 2); G.add(winG); tg(winG, 'jendela'); const fm = M('#f2f4f1', 0.4), fw = 0.06;
    for (const [w, h, x, y] of [[win.w + 0.12, fw, 0, win.y + win.h], [win.w + 0.12, fw, 0, win.y], [fw, win.h, -win.w / 2, win.y + win.h / 2], [fw, win.h, win.w / 2, win.y + win.h / 2], [0.04, win.h, -0.2, win.y + win.h / 2], [0.04, win.h, 0.4, win.y + win.h / 2]]) box(winG, w, h, 0.1, fm, x, y, 0, 0.005);
    box(winG, win.w + 0.3, 0.05, 0.26, white, 0, win.y - 0.03, 0.12, 0.012);
    mkm(new THREE.PlaneGeometry(win.w, win.h), M('#cfe6f5', 0.05, 0, { transparent: true, opacity: 0.07, depthWrite: false }), winG, [0, win.y + win.h / 2, 0.01], null, false).renderOrder = 3;
    const vw = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.3), new THREE.MeshBasicMaterial({ map: ctex(dayViewCanvas(), { wrap: false }), toneMapped: true })); vw.position.set(win.x, 1.62, -Dp / 2 - 1.5); G.add(vw); E.view = vw;
    const bl = new THREE.Group(); bl.position.set(0, win.y + win.h, 0.06); winG.add(bl); tg(bl, 'kerai jendela'); const slatM = M('#eef1ee', 0.5); box(bl, win.w + 0.1, 0.05, 0.05, steelD, 0, 0.0, 0, 0.01);
    for (let i = 0; i < 11; i++) { const s = box(bl, win.w + 0.02, 0.012, 0.075, slatM, 0, -0.07 - i * 0.052, 0.0, 0.003, [0.55, 0, 0]); } for (const x of [-0.5, 0.5]) bar(bl, [x, 0, 0.01], [x, -0.62, 0.01], 0.004, M('#b9c0bf', 0.5), 5); }
  // ---------------- lampu langit-langit panel (menyala) ----------------
  const panels = [];
  for (const [x, z] of [[-0.9, -0.4], [1.0, -0.4], [-0.9, 1.3], [1.0, 1.3]]) { const g = new THREE.Group(); g.position.set(x, H - 0.005, z); G.add(g); box(g, 0.62, 0.03, 1.22, white, 0, -0.012, 0, 0.004); const fm2 = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#f4fbff', emissiveIntensity: 3.0, roughness: 0.5 }); mkm(new THREE.PlaneGeometry(0.54, 1.14), fm2, g, [0, -0.03, 0], [Math.PI / 2, 0, 0], false); panels.push(fm2); tg(g, 'lampu panel'); }
  const cl1 = new THREE.PointLight('#f2f9ff', 0, 8.5, 1.5); cl1.position.set(-0.2, H - 0.35, 0.2); G.add(cl1);
  const cl2 = new THREE.SpotLight('#fff1d8', 0, 9, 1.3, 0.9, 1.3); cl2.position.set(0.1, H - 0.1, 0.4); cl2.target.position.set(-0.4, 0, -1.0); cl2.castShadow = true; cl2.shadow.mapSize.set(1024, 1024); cl2.shadow.bias = -0.0006; cl2.shadow.normalBias = 0.03; cl2.shadow.camera.near = 0.3; G.add(cl2, cl2.target);
  const hemi = new THREE.HemisphereLight('#dfeaff', '#b9aea0', 0.7); G.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d4', 2.4); sun.position.set(win.x + 1.2, 3.0, -Dp / 2 - 5.5); sun.target.position.set(0.2, 0.2, -0.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; G.add(sun, sun.target);

  // ---------------- kasur rumah sakit ----------------
  const bed = new THREE.Group(); bed.position.set(-0.75, 0, -1.0); G.add(bed); tg(bed, 'kasur rumah sakit');
  { const base = new THREE.Group(); bed.add(base); box(base, 0.92, 0.1, 1.9, steel, 0, 0.36, 0.0, 0.015); box(base, 0.9, 0.05, 1.86, steelD, 0, 0.28, 0, 0.01);
    for (const [x, z] of [[-0.37, -0.82], [0.37, -0.82], [-0.37, 0.82], [0.37, 0.82]]) { box(base, 0.05, 0.2, 0.05, steelD, x, 0.2, z, 0.008); const wh = mkm(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 20), rubber, base, [x, 0.075, z], [0, 0, Math.PI / 2]); mkm(new THREE.CylinderGeometry(0.03, 0.03, 0.056, 12), steel, base, [x, 0.075, z], [0, 0, Math.PI / 2]); }
    bar(base, [0, 0.3, -0.5], [0, 0.12, -0.5], 0.03, steelD, 8); bar(base, [0, 0.3, 0.5], [0, 0.12, 0.5], 0.03, steelD, 8); box(base, 0.5, 0.04, 0.05, steelD, 0, 0.12, -0.5, 0.008); box(base, 0.5, 0.04, 0.05, steelD, 0, 0.12, 0.5, 0.008); box(base, 0.2, 0.04, 0.1, M('#d44a3a', 0.5), 0.2, 0.06, 0.62, 0.01); }                            // pedal rem merah
  // kasur: bagian kaki datar + bagian kepala ditegakkan
  const mat1 = new THREE.Group(); mat1.position.set(0, 0.45, -0.0); bed.add(mat1);
  const matFoot = box(mat1, 0.86, 0.15, 1.05, vinylBed, 0, 0.075, 0.42, 0.04);
  const mat2 = new THREE.Group(); mat2.position.set(0, 0.0, -0.1); mat1.add(mat2); mat2.rotation.x = 0.0; E.backrest = mat2; E.setBack = (u) => { mat2.rotation.x = u; };
  const matHead = box(mat2, 0.86, 0.15, 0.98, vinylBed, 0, 0.075, -0.47, 0.04); E.setBack(0.52);
  // alas + selimut
  const sheetM = matFrom(fabricCC('plain', '#f7f9f7', '#f7f9f7', '#fff', { seed: 7, size: 256 }), { rx: 2, ry: 2, nStrength: 2.2, nScale: 0.7, rough: 0.92 });
  box(mat1, 0.9, 0.04, 1.1, sheetM, 0, 0.17, 0.45, 0.02); box(mat2, 0.9, 0.035, 0.98, sheetM, 0, 0.168, -0.47, 0.02);
  const blanketM = matFrom(fabricCC('stripe', '#9ed1c8', '#f4faf8', '#fff', { seed: 9, size: 256, scale: 1.2 }), { rx: 1.5, ry: 1.5, nStrength: 2.4, nScale: 0.9, rough: 0.95 });
  { const bl = new THREE.Group(); bl.position.set(0, 0.2, 0.55); mat1.add(bl); box(bl, 0.92, 0.07, 0.72, blanketM, 0, 0, 0.0, 0.03); box(bl, 0.94, 0.045, 0.2, M('#f5f7f6', 0.9), 0, 0.06, -0.28, 0.02); box(bl, 0.93, 0.03, 0.06, teal, 0, 0.02, 0.36, 0.01); tg(bl, 'selimut'); E.blanket = bl; }
  for (const x of [-0.2, 0.2]) { const p = D.buildPillow({ w: 0.4, h: 0.13, d: 0.3, color: '#ffffff', seed: 40 + x * 5, dent: 0.4 }); p.position.set(x, 0.2, -0.82); p.rotation.set(-0.0, x * 0.2, 0); mat2.add(tg(p, 'bantal')); }
  // papan kepala + papan kaki (plastik putih berpanel teal) + pagar samping stainless
  { const hb = new THREE.Group(); hb.position.set(0, 0.0, -0.98); bed.add(hb); box(hb, 0.96, 0.62, 0.05, white, 0, 0.78, 0, 0.02); box(hb, 0.8, 0.44, 0.015, tealL, 0, 0.78, 0.03, 0.01); box(hb, 0.97, 0.05, 0.07, steel, 0, 1.1, 0, 0.02);
    const fb = new THREE.Group(); fb.position.set(0, 0.0, 0.96); bed.add(fb); box(fb, 0.96, 0.4, 0.05, white, 0, 0.64, 0, 0.02); box(fb, 0.8, 0.22, 0.015, tealL, 0, 0.64, -0.03, 0.01); box(fb, 0.97, 0.05, 0.07, steel, 0, 0.86, 0, 0.02);
    for (const s of [-1, 1]) { const rl = new THREE.Group(); rl.position.set(s * 0.475, 0, -0.1); bed.add(rl); for (const [y, l] of [[0.84, 1.0], [0.72, 1.0], [0.6, 1.0]]) bar(rl, [0, y, -l / 2 - 0.15], [0, y, l / 2 - 0.15], 0.014, steel, 8); for (const z of [-0.65, -0.25, 0.1]) bar(rl, [0, 0.5, z], [0, 0.88, z], 0.013, steel, 6); box(rl, 0.02, 0.04, 0.12, black, 0, 0.95 - 0.1, -0.5, 0.005);
      rl.visible = true; if (s > 0) E.railR = rl; else E.railL = rl; }
    const rem = box(bed, 0.07, 0.04, 0.12, black, 0.5, 0.78, 0.15, 0.008); }
  // ---------------- tiang infus + kantong cairan + selang ----------------
  { const iv = new THREE.Group(); iv.position.set(-1.62, 0, -1.2); G.add(iv); tg(iv, 'tiang infus'); cyl(iv, 0.013, 0.013, 2.0, steel, 0, 1.05, 0, 10); cyl(iv, 0.02, 0.02, 0.28, steel, 0, 0.26, 0, 10); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; bar(iv, [0, 0.12, 0], [Math.sin(a) * 0.3, 0.07, Math.cos(a) * 0.3], 0.015, steel, 6); const wx = Math.sin(a) * 0.3, wz = Math.cos(a) * 0.3; mkm(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 14), rubber, iv, [wx, 0.035, wz], [0, 0, Math.PI / 2]); }
    const top = new THREE.Group(); top.position.set(0, 2.03, 0); iv.add(top); for (const a of [0, 1.57, 3.14, 4.71]) bar(top, [0, 0, 0], [Math.sin(a) * 0.14, -0.03, Math.cos(a) * 0.14], 0.007, steel, 5), mkm(new THREE.SphereGeometry(0.012, 8, 6), steel, top, [Math.sin(a) * 0.14, -0.03, Math.cos(a) * 0.14]);
    const bagG = new THREE.Group(); bagG.position.set(0.06, 1.88, 0.14); iv.add(bagG); const bagC = cvs(128, 256, (g, w, h) => { g.fillStyle = 'rgba(235,248,255,0.55)'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9eef5'; g.fillRect(14, 70, w - 28, h - 100); g.strokeStyle = '#3a8aa6'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(w - 30, 90 + i * 24); g.lineTo(w - 14, 90 + i * 24); g.stroke(); } g.fillStyle = '#2d6f8a'; g.font = '800 20px Oswald, sans-serif'; g.fillText('NaCl 0,9%', 18, 52); g.font = '600 15px Oswald, sans-serif'; g.fillText('500 mL', 18, 74); });
    const bagM = new THREE.MeshPhysicalMaterial({ map: ctex(bagC, { wrap: false }), transparent: true, opacity: 0.88, roughness: 0.15, clearcoat: 0.7, envMapIntensity: 1.2, side: THREE.DoubleSide }); const bagGeo = new THREE.BoxGeometry(0.18, 0.3, 0.05, 6, 8, 3); { const p = bagGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), z = p.getZ(i); const bulge = 1 - Math.pow(Math.abs(x) / 0.09, 3); p.setZ(i, z * (0.5 + 0.8 * Math.max(0, bulge)) * (0.6 + 0.4 * ss(-0.15, 0.1, -y))); p.setX(i, x * (1 - 0.1 * ss(0.05, 0.15, y))); } bagGeo.computeVertexNormals(); }
    const bag = mkm(bagGeo, bagM, bagG, [0, 0, 0], null, false); bag.renderOrder = 4; box(bagG, 0.1, 0.03, 0.03, M('#f0f4f6', 0.4), 0, 0.17, 0, 0.008); mkm(new THREE.TorusGeometry(0.018, 0.004, 6, 14), steel, bagG, [0, 0.2, 0], [0, 0, 0]);
    const dc = new THREE.Group(); dc.position.set(0.06, 1.55, 0.14); iv.add(dc); cyl(dc, 0.025, 0.025, 0.1, M('#e8f2f6', 0.12, 0, { transparent: true, opacity: 0.55 }), 0, 0, 0, 14); cyl(dc, 0.026, 0.026, 0.012, white, 0, 0.056, 0, 14); cyl(dc, 0.026, 0.026, 0.012, white, 0, -0.056, 0, 14); const drop = mkm(new THREE.SphereGeometry(0.008, 8, 6), M('#cfeaf5', 0.1, 0, { transparent: true, opacity: 0.9 }), dc, [0, 0.02, 0], null, false); E.drop = drop;
    const hose = D.cableTube([[0.06, 1.72, 0.14], [0.06, 1.62, 0.14], [0.06, 1.5, 0.14], [0.08, 1.2, 0.16], [0.2, 1.0, 0.2], [0.55, 0.85, 0.15], [0.78, 0.83, 0.08]], { r: 0.0042, color: '#eaf6f9', rough: 0.2 }); iv.add(hose); E.hose = hose; E.ivPos = V3(-1.62, 0, -1.2);
    const clamp = box(iv, 0.04, 0.05, 0.03, M('#2f8f8a', 0.5), 0.06, 1.38, 0.14, 0.008); contactShadow(G, -1.62, -1.2, 0.8, 0.8, { strength: 0.42 }); }
  // ---------------- monitor pasien di dinding belakang kiri ----------------
  { const mg = new THREE.Group(); mg.position.set(-2.0, 1.78, -Dp / 2 + 0.09); G.add(mg); tg(mg, 'monitor pasien'); box(mg, 0.5, 0.36, 0.08, M('#2a2e34', 0.4, 0.1), 0, 0, 0, 0.02); box(mg, 0.1, 0.16, 0.12, steelD, 0, 0.0, -0.06, 0.01);
    const mc = cvs(320, 220, (g) => drawMonitor(g, 0)); const mt = new THREE.CanvasTexture(mc); mt.colorSpace = THREE.SRGBColorSpace; const sm = new THREE.MeshBasicMaterial({ map: mt, toneMapped: false }); mkm(new THREE.PlaneGeometry(0.44, 0.3), sm, mg, [0, 0.0, 0.042], null, false); E.mon = { cnv: mc, tex: mt }; E.monMat = sm;
    const ml = new THREE.PointLight('#6dffb8', 0.0, 1.8, 1.8); ml.position.set(0, -0.1, 0.35); mg.add(ml); E.monLight = ml; mkm(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: '#46ff9a' }), mg, [0.2, -0.176, 0.043], null, false); }
  // ---------------- panel kepala kasur (gas medis + lampu baca + tombol panggil) ----------------
  { const hw = new THREE.Group(); hw.position.set(-0.75, 1.4, -Dp / 2 + 0.06); G.add(hw); tg(hw, 'panel gas medis'); box(hw, 1.5, 0.3, 0.1, white, 0, 0, 0, 0.03); box(hw, 1.46, 0.04, 0.11, steel, 0, 0.1, 0.0, 0.01);
    for (const [x, c, l] of [[-0.55, '#3b82f6', 'O2'], [-0.4, '#f7f7f7', 'AIR'], [-0.25, '#f2c230', 'VAC']]) { cyl(hw, 0.035, 0.035, 0.03, M(c, 0.4), x, -0.02, 0.06, 18, [Math.PI / 2, 0, 0]); cyl(hw, 0.018, 0.018, 0.035, black, x, -0.02, 0.07, 12, [Math.PI / 2, 0, 0]); }
    box(hw, 0.1, 0.1, 0.03, M('#d83c34', 0.4), 0.45, -0.02, 0.07, 0.02); box(hw, 0.34, 0.06, 0.04, M('#fff7e0', 0.3, 0, { emissive: '#ffe8b0', emissiveIntensity: 0.8 }), 0.05, 0.0, 0.07, 0.02); }
  // ---------------- meja samping + HP + buah + bunga ----------------
  const cab = new THREE.Group(); cab.position.set(0.3, 0, -1.88); G.add(cab); tg(cab, 'lemari samping kasur');
  { box(cab, 0.5, 0.72, 0.4, woodLam, 0, 0.36, 0, 0.012); box(cab, 0.54, 0.035, 0.44, white, 0, 0.74, 0.0, 0.01); box(cab, 0.42, 0.18, 0.02, M('#d8c19a', 0.5), 0, 0.58, 0.205, 0.008); box(cab, 0.44, 0.34, 0.02, M('#d8c19a', 0.5), 0, 0.26, 0.205, 0.008); for (const y of [0.58, 0.32]) box(cab, 0.16, 0.018, 0.02, steel, 0, y + 0.02, 0.225, 0.005);
    for (const [x, z] of [[-0.2, -0.16], [0.2, -0.16], [-0.2, 0.16], [0.2, 0.16]]) mkm(new THREE.SphereGeometry(0.025, 10, 8), rubber, cab, [x, 0.01, z]); contactShadow(G, 0.3, -1.88, 0.8, 0.7, { strength: 0.45 });
    const ph = new THREE.Group(); ph.position.set(-0.08, 0.76, 0.0); ph.rotation.set(-Math.PI / 2 + 0.05, 0, 0.3); cab.add(ph); box(ph, 0.07, 0.15, 0.008, M('#15171b', 0.3, 0.3), 0, 0, 0, 0.006); const phs = new THREE.MeshBasicMaterial({ color: '#1a1d26' }); mkm(new THREE.PlaneGeometry(0.062, 0.138), phs, ph, [0, 0, 0.0045], null, false); E.phScr = phs; E.phone = ph; tg(ph, 'HP Ucup');
    const phl = new THREE.PointLight('#bcd4ff', 0, 1.2, 1.8); phl.position.set(-0.08, 0.9, 0.0); cab.add(phl); E.phLight = phl;
    const jug = new THREE.Group(); jug.position.set(0.14, 0.76, -0.08); cab.add(jug); cyl(jug, 0.05, 0.055, 0.2, M('#d6ebf2', 0.1, 0, { transparent: true, opacity: 0.55 }), 0, 0.1, 0, 20); cyl(jug, 0.046, 0.046, 0.12, M('#b4e0ee', 0.1, 0, { transparent: true, opacity: 0.6 }), 0, 0.07, 0, 20); cyl(jug, 0.055, 0.055, 0.02, teal, 0, 0.21, 0, 18); tg(jug, 'teko air');
    const gl = D.buildGlass({ amount: 0.65 }); gl.position.set(0.0, 0.76, 0.1); cab.add(tg(gl, 'gelas air'));
    const tb = new THREE.Group(); tb.position.set(-0.18, 0.76, -0.1); cab.add(tb); box(tb, 0.12, 0.06, 0.1, M('#a7d9d0', 0.5), 0, 0.03, 0, 0.012); mkm(new THREE.PlaneGeometry(0.04, 0.05), white, tb, [0, 0.075, 0], [-0.4, 0.3, 0.2], false); tg(tb, 'kotak tisu'); }
  // vas bunga di meja samping (di dinding)
  { const vs = new THREE.Group(); vs.position.set(0.5, 0.0, -1.7); G.add(vs); }
  // ---------------- meja makan di atas kasur + keranjang buah (jeruk!) + kartu ----------------
  { const ot = new THREE.Group(); ot.position.set(-0.2, 0, -0.55); ot.rotation.y = 0.06; G.add(ot); tg(ot, 'meja kasur'); box(ot, 0.75, 0.03, 0.36, woodLam, 0, 0.92, 0, 0.01); box(ot, 0.77, 0.014, 0.38, steel, 0, 0.895, 0, 0.005); cyl(ot, 0.02, 0.02, 0.85, steel, 0.3, 0.46, 0, 10); box(ot, 0.14, 0.03, 0.5, steelD, 0.3, 0.1, 0, 0.01); box(ot, 0.5, 0.03, 0.06, steelD, 0.04, 0.07, 0.22, 0.01); for (const [x, z] of [[0.3, 0.2], [0.3, -0.2], [0.04, 0.22]]) mkm(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 12), rubber, ot, [x, 0.03, z], [0, 0, Math.PI / 2]);
    E.overbed = ot;
    const bk = new THREE.Group(); bk.position.set(-0.12, 0.94, 0.0); ot.add(bk); tg(bk, 'keranjang buah');
    const wick = matFrom(fabricCC('knit', '#c9a066', '#c9a066', '#fff', { seed: 22, size: 128 }), { rx: 5, ry: 2, nStrength: 2.4, rough: 0.9, extra: { side: THREE.DoubleSide } }); mkm(new THREE.CylinderGeometry(0.15, 0.11, 0.1, 26, 1, true), wick, bk, [0, 0.05, 0]); mkm(new THREE.CircleGeometry(0.11, 20), wick, bk, [0, 0.005, 0], [-Math.PI / 2, 0, 0]);
    mkm(new THREE.TorusGeometry(0.15, 0.011, 8, 28), M('#b78a50', 0.7), bk, [0, 0.1, 0], [Math.PI / 2, 0, 0]); const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.009, 8, 22, Math.PI), M('#b78a50', 0.7)); hnd.position.set(0, 0.1, 0); hnd.rotation.set(0, 0, 0); hnd.castShadow = true; bk.add(hnd);
    const orange = (x, y, z, s = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.052 * s, 18, 14), new THREE.MeshStandardMaterial({ color: '#f08a1c', roughness: 0.55, map: ctex(cvs(64, 64, (g, w, h) => { g.fillStyle = '#f08a1c'; g.fillRect(0, 0, w, h); const r = rng(5); g.fillStyle = 'rgba(190,90,10,.35)'; for (let i = 0; i < 90; i++) g.fillRect(r() * w, r() * h, 1.5, 1.5); g.fillStyle = 'rgba(255,200,110,.18)'; for (let i = 0; i < 30; i++) g.fillRect(r() * w, r() * h, 2, 2); }), { wrap: false }) })); o.position.set(x, y, z); o.castShadow = true; bk.add(o); const nub = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.008, 8), M('#7a8f35', 0.7)); nub.position.set(x, y + 0.052 * s, z); bk.add(nub); return o; };
    for (const [x, y, z] of [[-0.05, 0.12, -0.03], [0.05, 0.11, 0.04], [0.02, 0.12, -0.08], [-0.07, 0.11, 0.05], [0.09, 0.12, -0.04], [0.0, 0.17, 0.0]]) orange(x, y, z);
    const ap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), M('#c8352c', 0.45)); ap.scale.set(1, 0.9, 1); ap.position.set(0.0, 0.12, 0.0); bk.add(ap); ap.position.set(-0.1, 0.12, -0.07);
    const cel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.1, 22, 1, true), M('#eaf6f8', 0.1, 0, { transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); cel.position.set(0, 0.2, 0); bk.add(cel); const bow = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.01, 6, 14), M('#e04a5f', 0.5)); bow.position.set(0.0, 0.14, 0.15); bk.add(bow);
    const cd = new THREE.Group(); cd.position.set(0.22, 0.935, 0.02); cd.rotation.set(-Math.PI / 2, 0, 0.3); ot.add(cd); const cdc = cvs(200, 260, (g, w, h) => { g.fillStyle = '#fff1d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#e05a4a'; g.font = '800 40px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('CEPAT', w / 2, 70); g.fillText('SEMBUH', w / 2, 118); g.fillStyle = '#e05a4a'; g.beginPath(); g.moveTo(100, 210); g.bezierCurveTo(30, 160, 60, 130, 100, 168); g.bezierCurveTo(140, 130, 170, 160, 100, 210); g.fill(); }); mkm(new THREE.PlaneGeometry(0.1, 0.13), new THREE.MeshStandardMaterial({ map: ctex(cdc, { wrap: false }), roughness: 0.7 }), cd, [0, 0, 0.002], null, false); box(cd, 0.105, 0.135, 0.002, white, 0, 0, 0.0, 0.001);
    const tr = new THREE.Group(); tr.position.set(0.15, 0.94, -0.06); ot.add(tr); tg(tr, 'nampan makan'); box(tr, 0.3, 0.012, 0.22, M('#f2f2ee', 0.5), 0, 0.006, 0, 0.006); cyl(tr, 0.07, 0.055, 0.04, white, -0.06, 0.03, 0, 22); cyl(tr, 0.055, 0.04, 0.012, M('#e9d6ac', 0.7), -0.06, 0.046, 0, 18); const sp = box(tr, 0.01, 0.008, 0.16, steel, 0.1, 0.016, 0, 0.003); const cup = D.buildMug({ color: '#f3f0ea', band: '#2f8f8a', liquid: '#caa06a' }); cup.position.set(0.1, 0.012, -0.05); cup.scale.setScalar(0.8); tr.add(cup); }
  // ---------------- kursi pengunjung + bangku ----------------
  { const ch = new THREE.Group(); ch.position.set(0.45, 0, -0.2); ch.rotation.y = -1.9; G.add(ch); tg(ch, 'kursi pengunjung'); box(ch, 0.5, 0.08, 0.48, vinylChair, 0, 0.46, 0, 0.03); box(ch, 0.5, 0.42, 0.07, vinylChair, 0, 0.74, -0.24, 0.03, [-0.1, 0, 0]); for (const s of [-1, 1]) { bar(ch, [s * 0.2, 0.45, -0.2], [s * 0.2, 0.0, -0.22], 0.016, steel, 8); bar(ch, [s * 0.2, 0.45, 0.2], [s * 0.2, 0.0, 0.22], 0.016, steel, 8); bar(ch, [s * 0.27, 0.62, -0.2], [s * 0.27, 0.6, 0.15], 0.014, steel, 8); bar(ch, [s * 0.27, 0.6, 0.15], [s * 0.2, 0.46, 0.15], 0.014, steel, 8); mkm(new THREE.SphereGeometry(0.018, 8, 6), rubber, ch, [s * 0.2, 0.01, -0.22]); mkm(new THREE.SphereGeometry(0.018, 8, 6), rubber, ch, [s * 0.2, 0.01, 0.22]); } E.chair = ch; contactShadow(G, 0.45, -0.2, 0.7, 0.7, { strength: 0.4 }); }
  // ---------------- kursi roda, sampah medis, rambu lantai licin, hand sanitizer, jam, TV, papan, poster ----------------
  { const wc = new THREE.Group(); wc.position.set(1.95, 0, 1.45); wc.rotation.y = -2.5; G.add(wc); tg(wc, 'kursi roda'); box(wc, 0.46, 0.06, 0.44, black, 0, 0.5, 0, 0.02); box(wc, 0.46, 0.42, 0.04, black, 0, 0.78, -0.21, 0.02); for (const s of [-1, 1]) { const wh = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.014, 8, 36), steel); wh.position.set(s * 0.29, 0.3, -0.05); wh.rotation.y = Math.PI / 2; wh.castShadow = true; wc.add(wh); const tire = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.018, 8, 36), rubber); tire.position.copy(wh.position); tire.rotation.copy(wh.rotation); wc.add(tire); cyl(wc, 0.03, 0.03, 0.04, steelD, s * 0.29, 0.3, -0.05, 12, [0, 0, Math.PI / 2]); bar(wc, [s * 0.24, 0.5, -0.2], [s * 0.24, 0.9, -0.24], 0.014, steel, 8); bar(wc, [s * 0.24, 0.62, 0.12], [s * 0.24, 0.62, -0.2], 0.014, steel, 8); mkm(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 14), rubber, wc, [s * 0.24, 0.07, 0.24], [0, 0, Math.PI / 2]); bar(wc, [s * 0.2, 0.48, 0.12], [s * 0.24, 0.1, 0.24], 0.012, steel, 8); } contactShadow(G, 1.95, 1.45, 0.9, 0.9, { strength: 0.4 }); }
  { const bn = new THREE.Group(); bn.position.set(-2.15, 0, 1.95); G.add(bn); tg(bn, 'tempat sampah medis'); mkm(new THREE.CylinderGeometry(0.15, 0.12, 0.42, 22), M('#f2c22e', 0.5), bn, [0, 0.21, 0]); mkm(new THREE.CylinderGeometry(0.155, 0.155, 0.04, 22), M('#d6a91f', 0.5), bn, [0, 0.44, 0]); box(bn, 0.14, 0.03, 0.04, black, 0, 0.47, 0.0, 0.006);
    const hz = cvs(128, 128, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 128, 128); g.strokeStyle = '#3a2a00'; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(64 + Math.cos(i * 2.09) * 20, 64 + Math.sin(i * 2.09) * 20, 24, 0, TAU); g.stroke(); } g.beginPath(); g.arc(64, 64, 6, 0, TAU); g.stroke(); }); mkm(new THREE.PlaneGeometry(0.17, 0.17), new THREE.MeshBasicMaterial({ map: ctex(hz, { wrap: false }), transparent: true }), bn, [0, 0.22, 0.158], null, false); contactShadow(G, -2.15, 1.95, 0.5, 0.5, { strength: 0.4 }); }
  { const ws = new THREE.Group(); ws.position.set(-0.9, 0, 1.75); ws.rotation.y = 0.4; G.add(ws); tg(ws, 'rambu lantai licin'); const wsc = cvs(128, 192, (g, w, h) => { g.fillStyle = '#f2c22e'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1b'; g.font = '800 22px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('LANTAI', w / 2, 36); g.fillText('LICIN', w / 2, 62); g.beginPath(); g.moveTo(64, 80); g.lineTo(110, 160); g.lineTo(18, 160); g.closePath(); g.lineWidth = 5; g.stroke(); g.font = '800 54px Oswald, sans-serif'; g.fillText('!', 64, 150); }); const wm = new THREE.MeshStandardMaterial({ map: ctex(wsc, { wrap: false }), roughness: 0.5 }); for (const s of [-1, 1]) { const pnl = mkm(new THREE.PlaneGeometry(0.27, 0.5), wm, ws, [0, 0.28, s * 0.07], [s * 0.2 * -1, s > 0 ? 0 : Math.PI, 0], false); pnl.position.set(0, 0.26, s * 0.1); pnl.rotation.set(-s * 0.0, s > 0 ? 0 : Math.PI, 0); pnl.rotation.x = s * 0.22 * (s > 0 ? -1 : 1); } box(ws, 0.3, 0.02, 0.2, M('#d6a91f', 0.5), 0, 0.01, 0, 0.005); }
  { const hs = new THREE.Group(); hs.position.set(-W / 2 + 0.06, 1.25, 0.4); hs.rotation.y = Math.PI / 2; G.add(hs); tg(hs, 'dispenser sanitizer'); box(hs, 0.1, 0.22, 0.07, white, 0, 0, 0, 0.02); box(hs, 0.05, 0.03, 0.06, teal, 0, -0.12, 0.02, 0.01); mkm(new THREE.PlaneGeometry(0.07, 0.1), new THREE.MeshStandardMaterial({ color: '#7fd3c8', roughness: 0.4 }), hs, [0, 0.04, 0.036], null, false); }
  { const wcK = D.buildWallClock({ hh: 14, mm: 20 }), wcl = wcK.group; wcl.position.set(W / 2 - 0.05, 2.15, -0.9); wcl.rotation.y = -Math.PI / 2; wcl.scale.setScalar(0.9); G.add(tg(wcl, 'jam dinding')); E.clock = wcK; }
  { const tvg = new THREE.Group(); tvg.position.set(W / 2 - 0.1, 1.95, 0.7); tvg.rotation.y = -Math.PI / 2 - 0.25; G.add(tvg); tg(tvg, 'TV dinding'); box(tvg, 0.78, 0.46, 0.05, M('#1b1d22', 0.35, 0.2), 0, 0, 0, 0.012); const tvs = mkm(new THREE.PlaneGeometry(0.74, 0.42), new THREE.MeshStandardMaterial({ color: '#0e1217', roughness: 0.12, metalness: 0.4, envMapIntensity: 1.3 }), tvg, [0, 0, 0.027], null, false); E.tv = tvs; bar(tvg, [0, 0, -0.03], [0.1, 0, -0.15], 0.012, steelD, 6); box(tvg, 0.07, 0.035, 0.03, steelD, 0.12, 0, -0.16, 0.008); }
  { const bd = new THREE.Group(); bd.position.set(W / 2 - 0.04, 1.5, -1.45); bd.rotation.y = -Math.PI / 2; G.add(bd); tg(bd, 'papan data pasien'); box(bd, 0.9, 0.62, 0.025, steel, 0, 0, 0, 0.01); mkm(new THREE.PlaneGeometry(0.86, 0.58), new THREE.MeshStandardMaterial({ map: ctex(boardCanvas(), { wrap: false }), roughness: 0.3, envMapIntensity: 0.8 }), bd, [0, 0, 0.014], null, false); }
  { const pr = D.__noop ? null : null; const cp = new THREE.Group(); cp.position.set(-0.75, 1.88, -Dp / 2 + 0.04); G.add(cp); const f1 = (() => { const g = new THREE.Group(); const t = ctex(calmPrint(), { wrap: false }); mkm(new THREE.PlaneGeometry(0.62, 0.43), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), g, [0, 0, 0.012], null, false); box(g, 0.68, 0.49, 0.02, white, 0, 0, 0, 0.005); return g; })(); cp.add(tg(f1, 'lukisan tenang')); const f2 = new THREE.Group(); f2.position.set(-W / 2 + 0.04, 1.6, -0.8); f2.rotation.y = Math.PI / 2; G.add(f2); mkm(new THREE.PlaneGeometry(0.34, 0.47), new THREE.MeshStandardMaterial({ map: ctex(handwashPoster(), { wrap: false }), roughness: 0.55 }), f2, [0, 0, 0.012], null, false); box(f2, 0.37, 0.5, 0.015, white, 0, 0, 0, 0.004); tg(f2, 'poster cuci tangan'); }
  // tanaman di ambang jendela + balon + bunga di pojok kanan belakang
  { const pt = D.buildPothos({ seed: 4, height: 0.18, vines: 3, hang: 0.3, potColor: '#e9efe9', potH: 0.12 }); pt.position.set(win.x + 0.5, win.y + 0.05, -Dp / 2 + 0.2); G.add(tg(pt, 'tanaman jendela')); }
  { const fl = new THREE.Group(); fl.position.set(2.0, 0, -1.7); G.add(fl); tg(fl, 'bunga + vas'); cyl(fl, 0.09, 0.07, 0.28, M('#cfe4e8', 0.15, 0, { transparent: true, opacity: 0.7 }), 0, 0.14, 0, 20); cyl(fl, 0.085, 0.065, 0.14, M('#5aa9b8', 0.2, 0, { transparent: true, opacity: 0.55 }), 0, 0.08, 0, 20);
    const Rr = rng(77); for (let i = 0; i < 9; i++) { const a = Rr() * TAU, tilt = 0.12 + Rr() * 0.3, len = 0.4 + Rr() * 0.22; const tip = V3(Math.sin(a) * tilt * len, 0.28 + len * 0.9, Math.cos(a) * tilt * len); bar(fl, [0, 0.2, 0], [tip.x, tip.y, tip.z], 0.004, M('#4a8f4a', 0.7), 5); const col = ['#ff8fa3', '#ffd23f', '#ffffff', '#ff6a8a'][i % 4]; for (let p = 0; p < 7; p++) { const pa = p / 7 * TAU; const pet = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(col, 0.6)); pet.scale.set(1, 0.4, 0.7); pet.position.set(tip.x + Math.sin(pa) * 0.035, tip.y, tip.z + Math.cos(pa) * 0.035); pet.rotation.y = pa; fl.add(pet); } mkm(new THREE.SphereGeometry(0.018, 8, 6), M('#f2b84a', 0.5), fl, [tip.x, tip.y + 0.005, tip.z], null, false); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; const lf = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), M('#3f8f4a', 0.7)); lf.scale.set(1, 0.18, 0.55); lf.position.set(Math.sin(a) * 0.1, 0.42 + (i % 3) * 0.05, Math.cos(a) * 0.1); lf.rotation.set(0.2, a, 0.3); fl.add(lf); } contactShadow(G, 2.0, -1.7, 0.45, 0.45, { strength: 0.4 });
    const bg = new THREE.Group(); bg.position.set(1.8, 0, -1.75); G.add(bg); tg(bg, 'balon get well'); const bcols = ['#ff6a8a', '#5aa9ff', '#ffd23f']; bcols.forEach((c, i) => { const bx = (i - 1) * 0.16, by = 1.55 + (i % 2) * 0.16; const bl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.15, clearcoat: 0.9, envMapIntensity: 1.2 })); bl.scale.set(1, 1.18, 1); bl.position.set(bx, by, 0); bl.castShadow = true; bg.add(bl); const kn = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.03, 8), M(c, 0.4)); kn.position.set(bx, by - 0.17, 0); kn.rotation.x = Math.PI; bg.add(kn); bar(bg, [bx, by - 0.18, 0], [0.0, 0.55, 0.02], 0.0018, M('#f2f2ee', 0.5), 4); }); const wgt = mkm(new THREE.CylinderGeometry(0.03, 0.04, 0.03, 12), steel, bg, [0, 0.52, 0.02]); }
  // kabel & selang lantai: kabel panggil perawat
  { const cb = D.cableTube([[-0.3, 0.76, -0.95], [-0.2, 0.62, -0.7], [-0.25, 0.3, -0.7], [-0.4, 0.04, -0.5], [-0.6, 0.012, -0.2], [-0.7, 0.012, 0.0]], { r: 0.004, color: '#2d3036' }); G.add(cb); }
  // ---------------- tirai privasi (rel langit-langit, menumpuk dekat dinding kiri) ----------------
  { const cg = new THREE.Group(); cg.position.set(-W / 2 + 0.28, 0, -0.35); G.add(cg); tg(cg, 'tirai privasi');
    const cm = matFrom(fabricCC('stripe', '#8cc4bc', '#e9f3f0', '#fff', { seed: 61, size: 256, scale: 1.0 }), { rx: 1, ry: 1, nStrength: 2.2, nScale: 1.0, rough: 0.95, extra: { side: THREE.DoubleSide } });
    const gg = new THREE.PlaneGeometry(0.62, 1.7, 60, 20), pp = gg.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i); pp.setZ(i, Math.sin(x / 0.62 * TAU * 4.5) * (0.045 + 0.02 * (1 - (y + 0.85) / 1.7))); } gg.computeVertexNormals();
    const cur = mkm(gg, cm, cg, [0, 1.4, 0], [0, Math.PI / 2, 0]); const netG = new THREE.PlaneGeometry(0.62, 0.38, 20, 4), nn2 = new THREE.Mesh(netG, M('#f3f5f3', 0.9, 0, { transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); nn2.position.set(0, 2.43, 0); nn2.rotation.y = Math.PI / 2; cg.add(nn2);
    for (let i = 0; i < 8; i++) mkm(new THREE.TorusGeometry(0.012, 0.003, 5, 10), steel, cg, [0, 2.57, -0.28 + i * 0.08], [0, Math.PI / 2, 0], false); bar(cg, [0, 2.6, -1.0], [0, 2.6, 1.8], 0.008, steel, 6); }
  // stopkontak + sakelar dinding dekat pintu
  { for (const [z, y, k] of [[0.35, 1.25, 'sw'], [-1.2, 0.45, 'ou']]) { const pl = new THREE.Group(); pl.position.set(-W / 2 + 0.012, y, z); pl.rotation.y = Math.PI / 2; G.add(pl); box(pl, 0.08, 0.12, 0.012, white, 0, 0, 0, 0.004); if (k === 'sw') box(pl, 0.03, 0.05, 0.01, M('#dfe5e1', 0.4), 0, 0, 0.008, 0.003); else for (const dx of [-0.018, 0.018]) mkm(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 8), black, pl, [dx, 0, 0.008], [Math.PI / 2, 0, 0], false); } }
  // ---------------- anchors & update ----------------
  const A = { bedSit: V3(-0.75, 0.82, -1.35), bedSitFaceYaw: 0.0, bedHead: V3(-0.75, 1.05, -1.75), bedLie: V3(-0.75, 0.68, -1.1), chairSeat: V3(0.45, 0.5, -0.2), chairYaw: -1.9, standSatria: V3(0.35, 0, 0.1), doorIn: V3(-W / 2 + 0.6, 0, 1.2), doorOut: V3(-W / 2 - 0.9, 0, 1.2), doorHinge: V3(-W / 2, 0, 1.7), phone: V3(0.22, 0.8, -1.88), phonePos: V3(0.22, 0.8, -1.88), monitor: V3(-2.0, 1.78, -Dp / 2 + 0.15), ivBag: V3(-1.56, 1.9, -1.06), ivArm: V3(-0.32, 0.9, -1.15), fruit: V3(-0.32, 0.98, -0.55), window: V3(win.x, 1.65, -Dp / 2), cabinetTop: V3(0.3, 0.77, -1.88), overbed: V3(-0.2, 0.93, -0.55), W, D: Dp, H };
  const state = { lamp: 1, phone: 0, monitor: 1, door: 0 };
  let lastDrop = -1;
  function setState(s = {}) { Object.assign(state, s); const L = state.lamp; for (const m of panels) m.emissiveIntensity = 2.4 * L; cl1.intensity = 3.0 * L; cl2.intensity = 6 * L; hemi.intensity = 0.3 + 0.2 * L; sun.intensity = 3.2; E.setDoor(state.door); E.monLight.intensity = 0.5 * state.monitor; }
  function update(t) {
    // EKG + tetes infus + notifikasi HP (deterministik dari t)
    if (state.monitor) { drawMonitor(E.mon.cnv.getContext('2d'), t); E.mon.tex.needsUpdate = true; }
    const dp = (t * 1.1) % 1; E.drop.position.y = 0.04 - dp * 0.08; E.drop.visible = dp < 0.9; E.drop.scale.setScalar(dp < 0.1 ? dp * 10 : 1);
    const ph = state.phone, pulse = ph > 0 ? (0.5 + 0.5 * Math.sin(t * 9)) * (Math.floor(t * 1.6) % 2 === 0 ? 1 : 0.35) : 0; E.phScr.color.set(ph > 0 ? new THREE.Color('#2b6cff').lerp(new THREE.Color('#ffffff'), 0.3 + 0.7 * pulse) : '#14161c'); E.phLight.intensity = 1.4 * ph * (0.4 + 0.6 * pulse); E.phone.position.x = -0.08 + (ph > 0 ? Math.sin(t * 46) * 0.0016 * pulse : 0);
    E.tv.material.emissive = E.tv.material.emissive || new THREE.Color(0); E.tv.material.emissive.set('#0b1624').multiplyScalar(0.4 + 0.2 * Math.sin(t * 0.5));
  }
  setState({}); update(0);
  const ret = { group: G, anchors: A, props: P, update, setState, state, E, bed, setDoor: E.setDoor, setBack: E.setBack,
    setCutaway(on) { front.visible = !on; }      // dinding depan (+z) disembunyikan; langit-langit TETAP ada supaya tidak ada area hitam di atas (kamera berada di dalam ruangan), counts: () => countProps(G), lights: { hemi, sun, cl1, cl2 } };
  ret.setCutaway(true); G.userData.api = ret; return ret;
}
