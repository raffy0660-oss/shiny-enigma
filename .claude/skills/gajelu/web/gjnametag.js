// ================= Overlay nama karakter saat MUNCUL PERTAMA KALI (film "Tiga Unsur dalam Satu Cahaya") =================
// Label 3D yang menempel di badan karakter (tulang Head + offset ke atas kepala), bukan overlay layar:
// pill gelap semi-transparan + garis aksen warna karakter + nama tebal + peran kecil ("Siswa" / "Guru PAI") + ujung penunjuk ke kepala.
// Murni fungsi t (deterministik): masuk ~0,4 s (geser naik + fade + sedikit overshoot), tahan ~2 s, keluar ~0,3 s. Tanpa state antar-frame -> aman untuk render paralel/acak.
//   const NT = nameTag(C, 'ASADUN', t0, { role: 'Siswa', accent: '#7fb8d6' });  scene.add(NT.sprite);
//   tiap frame setelah pose dan kamera:  NT.update(t, camera);
//   GTAO/Bokeh menggambar ulang scene dengan material depth: bungkus  NT.setVisible(false) ... render ... NT.setVisible(true)  (sama seperti setTransparentVisible air terjun).
// Keterbacaan: tinggi pill = opts.screenH (default 0,10 tinggi frame, 1080p -> 108 px; huruf nama ±50 px) pada jarak berapa pun (diskalakan dari jarak kamera dan fov); tidak menembus kepala: jangkar = puncak rambut (diukur sekali dari bbox bind pose) + 7 cm, depthTest mati, ujung penunjuk ke arah kepala.
import * as THREE from 'three';
const ssm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let fontsReady = null;
export function loadNameTagFonts(base = '') { return fontsReady || (fontsReady = (async () => { try { const f = new FontFace('NTOswald', `url(${base}Oswald.ttf)`, { weight: '700' }); await f.load(); document.fonts.add(f); } catch (e) { /* fallback sans */ } })()); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function drawTag(text, role, accent) {
  const W = 1024, H = 320, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const font = (px) => `700 ${px}px NTOswald, Oswald, "Arial Narrow", Arial, sans-serif`;
  g.font = font(120); const tw = g.measureText(text.toUpperCase()).width; g.font = font(58); const rw = role ? g.measureText(role.toUpperCase()).width + 6 * role.length : 0;
  const pw = Math.min(W - 40, 70 + Math.max(tw, rw) + 60), ph = 230, px = (W - pw) / 2, py = 10;
  g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = 'rgba(22,24,32,0.78)'; rr(g, px, py, pw, ph, 38); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = accent; rr(g, px + 22, py + 26, 12, ph - 52, 6); g.fill();                                   // garis aksen
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3; rr(g, px, py, pw, ph, 38); g.stroke();
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = font(120); g.fillText(text.toUpperCase(), px + 58, py + (role ? 128 : 158));
  if (role) { g.fillStyle = accent; g.font = font(58); if ('letterSpacing' in g) g.letterSpacing = '6px'; g.fillText(role.toUpperCase(), px + 60, py + 200); if ('letterSpacing' in g) g.letterSpacing = '0px'; }
  g.fillStyle = 'rgba(22,24,32,0.78)'; g.beginPath(); g.moveTo(W / 2 - 26, py + ph - 1); g.lineTo(W / 2 + 26, py + ph - 1); g.lineTo(W / 2, py + ph + 42); g.closePath(); g.fill();   // ujung penunjuk ke kepala
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { tex: t, W, H, pillH: ph + 42 };
}
export function nameTag(C, text, tAppear, { role = '', accent = '#ffb866', screenH = 0.1, lift = 0.07, tIn = 0.4, tHold = 2.0, tOut = 0.3, bone = 'Head' } = {}) {
  const T = drawTag(text, role, accent), mat = new THREE.SpriteMaterial({ map: T.tex, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false });
  const sprite = new THREE.Sprite(mat); sprite.renderOrder = 999; sprite.center.set(0.5, 0.0); sprite.visible = false; sprite.frustumCulled = false; sprite.name = 'nametag_' + text;
  const v = new THREE.Vector3(), asp = T.W / T.pillH; let vis = true; C.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(C.model || C.root), hw0 = C.bones[bone].getWorldPosition(new THREE.Vector3()), topOff = Math.max(0.1, bb.max.y - hw0.y);   // jarak tulang kepala -> puncak rambut (dunia, pose bind)
  const api = {
    sprite, tAppear, tEnd: tAppear + tIn + tHold + tOut, setVisible(b) { vis = b; if (!b) sprite.visible = false; },
    // u: 0..1 = kemajuan masuk, keluar: 0..1
    update(t, camera) {
      const a = t - tAppear; if (!vis || a < 0 || a > tIn + tHold + tOut) { sprite.visible = false; return false; }
      const inU = ssm(0, tIn, a), outU = ssm(tIn + tHold, tIn + tHold + tOut, a), os = 1 + 0.12 * Math.sin(Math.PI * inU) * (1 - inU);       // overshoot kecil
      C.root.updateMatrixWorld(true); const hb = C.bones[bone]; hb.getWorldPosition(v); const k = C.root.scale.x;
      v.y += topOff + lift - 0.12 * (1 - inU) - 0.06 * outU;     // dari kepala ke atas puncak rambut; masuk: mulai 12 cm lebih rendah lalu naik, keluar turun 6 cm
      sprite.position.copy(v);
      const d = camera.position.distanceTo(v), fov = camera.isPerspectiveCamera ? camera.fov : 30, frameH = 2 * d * Math.tan(fov * Math.PI / 360), hh = screenH * frameH * Math.max(0.2, inU) * os;
      sprite.scale.set(hh * asp, hh, 1); mat.opacity = inU * (1 - outU); sprite.visible = mat.opacity > 0.01; return true;
    },
  };
  return api;
}
