// =====================================================================================================================
// LAPTOP detail ("GajeBook"): badan aluminium, engsel, keyboard 6 baris (keycap + legenda), trackpad, port kiri/kanan, stiker di punggung layar, LED indikator, bezel + webcam.
// Layar: 'editor' (UI software animasi tiruan, kanvas animatif deterministik), 'teras' (tekstur jembatan seamless-zoom: render teras nyata atau cadangan 2D), 'off'.
// buildLaptop({ mode, open, scale }) -> { group, update(t), setScreen({mode,mix}), setOpen(rad), setTerasTexture(tex), setLeds({...}), screenWorld(), light, ... }
// Bingkai lokal: asal = tengah dasar badan di atas meja (y=0), depan (keyboard/trackpad) = +z, engsel di z = -D/2. Layar menghadap +z saat terbuka.
// =====================================================================================================================
import * as THREE from 'three';
import { TAU, clamp01, ss, lerp, rng, cvs, ctex, std, vnoise, fbm, matFrom, pixCanvas, normalFromCanvas, mkm, rbox, bar, shade, hexRGB } from './gjtk_core.js';
import { drawEditorUI, drawTerasFallback } from './gjtk_screens.js';

const LW = 0.32, LD = 0.222, BT = 0.014, LT = 0.0085, SW = 0.304, SH = 0.19;
const KB = (() => {   // tata letak keyboard: [{x(center,m), z, w, h(depth), label, kind}]
  const keys = [], u = 0.0178, x0 = -7.5 * u, rows = [
    { z: -0.085, d: 0.0105, spec: [['esc', 1.5, 'a'], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1), 1]), ['', 1.5, 'm']] },
    { z: -0.0675, d: 0.0158, spec: [...'`1234567890-='.split('').map((c) => [c, 1]), ['hapus', 2, 'm']] },
    { z: -0.050, d: 0.0158, spec: [['tab', 1.5, 'm'], ...'QWERTYUIOP[]'.split('').map((c) => [c, 1]), ['\\', 1.5]] },
    { z: -0.0325, d: 0.0158, spec: [['caps', 1.75, 'm'], ...'ASDFGHJKL;\''.split('').map((c) => [c, 1]), ['enter', 2.25, 'a']] },
    { z: -0.015, d: 0.0158, spec: [['shift', 2.25, 'm'], ...'ZXCVBNM,./'.split('').map((c) => [c, 1]), ['shift', 2.75, 'm']] },
    { z: 0.0025, d: 0.0158, spec: [['ctrl', 1.25, 'm'], ['alt', 1.25, 'm'], ['cmd', 1.25, 'm'], ['', 6.25], ['cmd', 1, 'm'], ['alt', 1, 'm'], ['<', 1], ['^v', 1], ['>', 1]] }];
  for (const r of rows) { let x = x0; for (const [label, w, kind] of r.spec) { keys.push({ x: x + w * u / 2, z: r.z, w: w * u - 0.0012, d: r.d, label, kind: kind || 'n' }); x += w * u; } } return keys; })();

function deckCC() {   // permukaan atas badan: aluminium disikat + grill speaker + cekungan trackpad + sumur keyboard
  const N = vnoise(5), Wp = 1024, Hp = Math.round(Wp * (LD - 0.004) / (LW - 0.004)); const base = pixCanvas(Wp, Hp, (x, y) => { const s = 0.94 + 0.06 * N(x * 0.02, y * 6) + 0.03 * N(x * 0.3, y * 0.5); return [184 * s, 181 * s, 175 * s, 0.5 + 0.35 * (N(x * 0.02, y * 6) - 0.5)]; });
  const c = base.color, h = base.height, g = c.getContext('2d'), hg = h.getContext('2d'); const mx = (m) => (m + (LW - 0.004) / 2) / (LW - 0.004) * Wp, mz = (m) => (m + (LD - 0.004) / 2) / (LD - 0.004) * Hp;
  // sumur keyboard
  g.fillStyle = 'rgba(45,42,48,.88)'; g.beginPath(); g.roundRect(mx(-0.14), mz(-0.0975), mx(0.14) - mx(-0.14), mz(0.0125) - mz(-0.0975), 8); g.fill(); hg.fillStyle = '#303030'; hg.beginPath(); hg.roundRect(mx(-0.14), mz(-0.0975), mx(0.14) - mx(-0.14), mz(0.0125) - mz(-0.0975), 8); hg.fill();
  // grill speaker (kiri + kanan sumur): barisan titik
  for (const sgn of [-1, 1]) for (let r = 0; r < 34; r++) for (let k = 0; k < 3; k++) { const x = mx(sgn * (0.1485 + k * 0.0042)), y = mz(-0.095 + r * 0.0025 + (k % 2) * 0.0012); g.fillStyle = 'rgba(40,38,44,.9)'; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); hg.fillStyle = '#000'; hg.beginPath(); hg.arc(x, y, 2.4, 0, TAU); hg.fill(); }
  // trackpad
  const tx0 = mx(-0.0575), tx1 = mx(0.0575), tz0 = mz(0.027), tz1 = mz(0.097); g.strokeStyle = 'rgba(70,66,66,.75)'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(tx0, tz0, tx1 - tx0, tz1 - tz0, 10); g.stroke(); g.fillStyle = 'rgba(255,255,255,.05)'; g.fill(); hg.strokeStyle = '#202020'; hg.lineWidth = 3; hg.beginPath(); hg.roundRect(tx0, tz0, tx1 - tx0, tz1 - tz0, 10); hg.stroke();
  // lekuk jari + tulisan kecil
  g.fillStyle = 'rgba(70,66,64,.65)'; g.font = '700 15px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('GajeBook', mx(0), mz(0.1075)); g.textAlign = 'left';
  // lubang mikrofon + lampu indikator cekung (pita kecil di depan)
  for (const x of [-0.152, 0.152]) { g.fillStyle = 'rgba(40,38,44,.9)'; g.beginPath(); g.arc(mx(x), mz(0.1), 2, 0, TAU); g.fill(); }
  return base;
}
function stickersCC() {   // punggung layar (sisi luar penutup): aluminium disikat + stiker
  const N = vnoise(9), Wp = 1280, Hp = Math.round(Wp * LD / LW); const base = pixCanvas(Wp / 2, Hp / 2, (x, y) => { const s = 0.95 + 0.05 * N(x * 0.015, y * 5) + 0.025 * N(x * 0.4, y * 0.6); return [188 * s, 185 * s, 178 * s, 0.5 + 0.3 * (N(x * 0.015, y * 5) - 0.5)]; });
  const c = cvs(Wp, Hp, (g) => { g.drawImage(base.color, 0, 0, Wp, Hp); }), h = cvs(Wp, Hp, (g) => { g.drawImage(base.height, 0, 0, Wp, Hp); }), g = c.getContext('2d'), hg = h.getContext('2d'); const R = rng(14);
  const sticker = (cx, cy, rot, draw, w, hh, shape = 'round') => { g.save(); g.translate(cx, cy); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.fillStyle = '#fbfaf5'; g.beginPath(); if (shape === 'circle') g.arc(0, 0, w / 2 + 9, 0, TAU); else g.roundRect(-w / 2 - 9, -hh / 2 - 9, w + 18, hh + 18, 22); g.fill(); g.shadowColor = 'transparent'; g.save(); g.beginPath(); if (shape === 'circle') g.arc(0, 0, w / 2, 0, TAU); else g.roundRect(-w / 2, -hh / 2, w, hh, 14); g.clip(); draw(g, w, hh); const gl = g.createLinearGradient(-w / 2, -hh / 2, w / 2, hh / 2); gl.addColorStop(0, 'rgba(255,255,255,.28)'); gl.addColorStop(0.45, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(-w / 2, -hh / 2, w, hh); g.restore(); g.restore();
    hg.save(); hg.translate(cx, cy); hg.rotate(rot); hg.fillStyle = '#d0d0d0'; hg.beginPath(); if (shape === 'circle') hg.arc(0, 0, w / 2 + 9, 0, TAU); else hg.roundRect(-w / 2 - 9, -hh / 2 - 9, w + 18, hh + 18, 22); hg.fill(); hg.restore(); };
  sticker(260, 250, -0.14, (g, w, hh) => { g.fillStyle = '#f2a05a'; g.fillRect(-w / 2, -hh / 2, w, hh); g.fillStyle = '#e8913f'; g.beginPath(); g.arc(0, 18, 82, 0, TAU); g.fill(); for (const s of [-1, 1]) { g.fillStyle = '#e8913f'; g.beginPath(); g.moveTo(s * 40, -52); g.lineTo(s * 78, -108); g.lineTo(s * 84, -30); g.fill(); g.fillStyle = '#f4b8b0'; g.beginPath(); g.moveTo(s * 50, -54); g.lineTo(s * 70, -88); g.lineTo(s * 74, -46); g.fill(); g.fillStyle = '#2a2230'; g.beginPath(); g.arc(s * 34, 8, 9, 0, TAU); g.fill(); g.strokeStyle = '#2a2230'; g.lineWidth = 3; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(s * 62, 36 + k * 8); g.lineTo(s * 118, 30 + k * 18); g.stroke(); } } g.fillStyle = '#f4a0a0'; g.beginPath(); g.moveTo(-9, 30); g.lineTo(9, 30); g.lineTo(0, 42); g.fill(); }, 230, 230, 'circle');
  sticker(640, 170, 0.1, (g, w, hh) => { const gr = g.createLinearGradient(0, -hh / 2, 0, hh / 2); gr.addColorStop(0, '#4f8fb0'); gr.addColorStop(1, '#2f5f8a'); g.fillStyle = gr; g.fillRect(-w / 2, -hh / 2, w, hh); g.fillStyle = '#f4e8c0'; g.font = '900 78px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BLOK', 0, -14); g.fillStyle = '#e8913f'; for (let i = 0; i < 6; i++) g.fillRect(-w / 2 + 28 + i * 44, 44, 34, 18); }, 300, 150);
  sticker(1010, 230, -0.08, (g, w, hh) => { g.fillStyle = '#f7e4c4'; g.fillRect(-w / 2, -hh / 2, w, hh); for (let i = 0; i < 5; i++) { g.fillStyle = ['#d9503f', '#e8913f', '#f0c24a', '#7bc47f', '#6fa7ae'][i]; g.fillRect(-w / 2, -hh / 2 + i * 14, w, 14); } g.fillStyle = '#3a3030'; g.font = '900 54px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('SANTAI', 0, 28); g.font = '700 22px Oswald, sans-serif'; g.fillText('ANIMASI KOTAK', 0, 58); }, 280, 150);
  sticker(930, 520, 0.2, (g, w, hh) => { g.fillStyle = '#f0c24a'; g.fillRect(-w / 2, -hh / 2, w, hh); g.fillStyle = '#2a2230'; g.beginPath(); g.arc(-26, -12, 10, 0, TAU); g.arc(26, -12, 10, 0, TAU); g.fill(); g.lineWidth = 7; g.strokeStyle = '#2a2230'; g.beginPath(); g.arc(0, 8, 44, 0.2, Math.PI - 0.2); g.stroke(); }, 190, 190, 'circle');
  sticker(210, 620, 0.06, (g, w, hh) => { g.fillStyle = '#1f222b'; g.fillRect(-w / 2, -hh / 2, w, hh); g.fillStyle = '#e5604d'; g.font = '900 78px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('404', 0, -10); g.fillStyle = '#dfe3ee'; g.font = '700 22px Oswald, sans-serif'; g.fillText('MOTIVASI TIDAK DITEMUKAN', 0, 44); }, 330, 130);
  sticker(560, 560, -0.05, (g, w, hh) => { g.fillStyle = '#2a2230'; g.fillRect(-w / 2, -hh / 2, w, hh); g.fillStyle = '#fff'; g.font = '900 54px Montserrat, Oswald, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Gaje', -w / 2 + 22, 0); const gw = g.measureText('Gaje').width; g.fillStyle = '#ffa630'; g.fillText('Lu', -w / 2 + 22 + gw, 0); }, 260, 100);
  sticker(760, 700, 0.35, (g, w, hh) => { g.fillStyle = '#d9503f'; g.fillRect(-w / 2, -hh / 2, w, hh); g.fillStyle = '#fff'; for (const [x, y] of [[0, -22], [-24, -40], [24, -40], [-36, -18], [36, -18], [-24, 4], [24, 4], [0, 26], [-12, 14], [12, 14]]) g.fillRect(x - 11, y - 11, 22, 22); }, 130, 130, 'circle');
  sticker(1130, 640, -0.25, (g, w, hh) => { const gr = g.createLinearGradient(0, -hh / 2, 0, hh / 2); gr.addColorStop(0, '#f08a8a'); gr.addColorStop(1, '#8d6bc0'); g.fillStyle = gr; g.fillRect(-w / 2, -hh / 2, w, hh); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(0, 8, 38, 0, TAU); g.fill(); g.fillStyle = '#3a2f5a'; g.fillRect(-w / 2, 26, w, hh); }, 160, 120);
  // kopian: ujung stiker terkelupas
  g.save(); g.translate(260 + 90, 250 + 105); g.fillStyle = '#e7e3da'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-44, 6); g.lineTo(6, -44); g.closePath(); g.fill(); g.restore();
  // logo cermin (tengah)
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(Wp / 2, Hp / 2 - 12, 22, 0, TAU); g.fill(); return { color: c, height: h };
}
export function buildLaptop({ mode = 'editor', open = 1.8, scale = 1.0, seed = 3 } = {}) {
  const G = new THREE.Group(); G.name = 'laptop'; const S = new THREE.Group(); S.scale.setScalar(scale); G.add(S);
  const aluM = new THREE.MeshStandardMaterial({ color: '#c7c3bb', roughness: 0.42, metalness: 0.45, envMapIntensity: 0.9 }), darkM = std({ color: '#26252d', roughness: 0.55 }), glassBlack = new THREE.MeshStandardMaterial({ color: '#0d0e13', roughness: 0.18, metalness: 0.1 });
  // ---- badan
  const baseGeo = rbox(LW, BT, LD, 0.0035, 3); mkm(baseGeo, aluM, S, [0, BT / 2, 0]);
  const dk = deckCC(), deckMat = matFrom(dk, { rx: 1, ry: 1, nStrength: 3, nScale: 0.8, rough: 0.5, metal: 0.4, extra: { envMapIntensity: 0.9 } }); deckMat.map.wrapS = deckMat.map.wrapT = THREE.ClampToEdgeWrapping; deckMat.normalMap.wrapS = deckMat.normalMap.wrapT = THREE.ClampToEdgeWrapping;
  const deck = mkm(new THREE.PlaneGeometry(LW - 0.004, LD - 0.004), deckMat, S, [0, BT + 0.00035, 0], [-Math.PI / 2, 0, 0], false); deck.receiveShadow = true;
  for (const [x, z] of [[-0.135, -0.09], [0.135, -0.09], [-0.135, 0.09], [0.135, 0.09]]) mkm(new THREE.CylinderGeometry(0.007, 0.007, 0.0016, 12), std({ color: '#2a2a30', roughness: 0.9 }), S, [x, 0.0008 - 0.0004, z], null, false);
  // ---- keyboard: keycap instansi + legenda
  const capH = 0.0036, capG = rbox(1, 1, 1, 0.1, 1), kc = new THREE.InstancedMesh(capG, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.0 }), KB.length), dm = new THREE.Object3D(), col = new THREE.Color();
  KB.forEach((k, i) => { dm.position.set(k.x, BT + 0.0012 + capH / 2, k.z); dm.scale.set(k.w, capH, k.d - 0.0012); dm.updateMatrix(); kc.setMatrixAt(i, dm.matrix); kc.setColorAt(i, col.set(k.kind === 'a' ? '#f0b27a' : k.kind === 'm' ? '#dcd5c7' : '#efeade')); }); kc.castShadow = true; kc.receiveShadow = true; kc.instanceMatrix.needsUpdate = true; kc.instanceColor.needsUpdate = true; S.add(kc);
  const lw = 2048, lh = Math.round(2048 * 0.11 / 0.28), leg = cvs(lw, lh, (g) => { g.clearRect(0, 0, lw, lh); g.fillStyle = '#4a4650'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const k of KB) { const cx = (k.x + 0.14) / 0.28 * lw, cz = (k.z + 0.0975) / 0.11 * lh, fs = (k.label.length > 2 ? 17 : k.kind === 'n' && k.d < 0.012 ? 14 : 25); g.font = `700 ${fs}px Oswald, sans-serif`; g.fillText(k.label === 'hapus' ? '<-' : k.label === '^v' ? '^v' : k.label, cx, cz + 1); } });
  const legT = ctex(leg, { wrap: false, aniso: 8 }); mkm(new THREE.PlaneGeometry(0.28, 0.11), new THREE.MeshBasicMaterial({ map: legT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: true, opacity: 0.9 }), S, [0, BT + 0.0012 + capH + 0.0002, -0.0425], [-Math.PI / 2, 0, 0], false).renderOrder = 3;
  // caps-lock LED (di keycap)
  const capsLed = mkm(new THREE.SphereGeometry(0.0009, 8, 6), new THREE.MeshBasicMaterial({ color: '#3a3a3a' }), S, [-0.1195, BT + 0.0012 + capH + 0.0003, -0.0285], null, false);
  // ---- trackpad (permukaan kaca sedikit lebih terang)
  mkm(rbox(0.113, 0.0006, 0.068, 0.003, 1), new THREE.MeshStandardMaterial({ color: '#d6d2ca', roughness: 0.3, metalness: 0.2 }), S, [0, BT + 0.0003, 0.062], null, false);
  // ---- port (sisi kiri x=-W/2: 2 USB-C + jack; kanan: USB-A + HDMI + SD) + LED
  const port = (side, z, w, h, tongue = true) => { const x = side * (LW / 2 + 0.0003); const p = mkm(rbox(0.0016, h, w, 0.0008, 1), glassBlack, S, [x, BT * 0.55, z], null, false); if (tongue) mkm(new THREE.BoxGeometry(0.0007, h * 0.35, w * 0.7), new THREE.MeshStandardMaterial({ color: '#8a8a90', roughness: 0.4, metalness: 0.8 }), S, [x - side * 0.0006, BT * 0.55, z], null, false); mkm(rbox(0.0009, h + 0.0016, w + 0.0016, 0.0009, 1), aluM, S, [x + side * 0.0001, BT * 0.55, z], null, false).scale.x = 0.2; };
  port(-1, -0.045, 0.0092, 0.0036); port(-1, -0.025, 0.0092, 0.0036); mkm(new THREE.CylinderGeometry(0.0018, 0.0018, 0.002, 12), glassBlack, S, [-LW / 2 - 0.0002, BT * 0.55, 0.03], [0, 0, Math.PI / 2], false);
  port(1, -0.04, 0.0148, 0.0058); port(1, -0.012, 0.0155, 0.0056); port(1, 0.03, 0.0245, 0.0022, false);
  const ledC = mkm(new THREE.SphereGeometry(0.0014, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffb04a', toneMapped: false }), S, [-LW / 2 + 0.0005, BT * 0.55, -0.06], null, false), ledP = mkm(new THREE.SphereGeometry(0.0011, 8, 6), new THREE.MeshBasicMaterial({ color: '#7dffb0', toneMapped: false }), S, [0.149, BT + 0.0009, -0.0975], null, false);
  // ---- engsel + tutup
  mkm(new THREE.CylinderGeometry(0.0052, 0.0052, 0.205, 18), std({ color: '#3a3940', roughness: 0.4, metalness: 0.5 }), S, [0, BT + 0.0006, -LD / 2 - 0.0008], [0, 0, Math.PI / 2], false); for (const s of [-1, 1]) mkm(new THREE.CylinderGeometry(0.0058, 0.0058, 0.012, 18), aluM, S, [s * 0.105, BT + 0.0006, -LD / 2 - 0.0008], [0, 0, Math.PI / 2], false);
  const lid = new THREE.Group(); lid.position.set(0, BT + 0.0006, -LD / 2 + 0.0004); S.add(lid);
  const lidBody = mkm(rbox(LW, LT, LD - 0.0012, 0.0035, 3), aluM, lid, [0, 0, (LD - 0.0012) / 2]);
  const st = stickersCC(), stM = matFrom(st, { rx: 1, ry: 1, nStrength: 2.2, nScale: 0.8, rough: 0.45, metal: 0.25, extra: { envMapIntensity: 0.8 } }); stM.map.wrapS = stM.map.wrapT = THREE.ClampToEdgeWrapping; stM.normalMap.wrapS = stM.normalMap.wrapT = THREE.ClampToEdgeWrapping;
  mkm(new THREE.PlaneGeometry(LW - 0.002, LD - 0.003), stM, lid, [0, LT / 2 + 0.0002, LD / 2 - 0.0006], [-Math.PI / 2, 0, Math.PI], false);
  // sisi dalam: bezel hitam + layar
  const zc = LD - 0.012 - SH / 2, innerY = -LT / 2 - 0.0002;
  mkm(new THREE.PlaneGeometry(LW - 0.004, LD - 0.004), glassBlack, lid, [0, innerY, (LD) / 2 - 0.0006], [Math.PI / 2, 0, 0], false);
  // layar: kanvas editor (1280x800) + bidang teras (RT) + kilau
  const edC = document.createElement('canvas'); edC.width = 1280; edC.height = 800; const edT = new THREE.CanvasTexture(edC); edT.colorSpace = THREE.SRGBColorSpace; edT.anisotropy = 8;
  const scrEd = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: edT, toneMapped: false })); scrEd.position.set(0, innerY - 0.0002, zc); scrEd.rotation.x = Math.PI / 2; lid.add(scrEd);
  const fbC = document.createElement('canvas'); fbC.width = 1280; fbC.height = 800; drawTerasFallback(fbC.getContext('2d'), 1280, 800, 0); const fbT = new THREE.CanvasTexture(fbC); fbT.colorSpace = THREE.SRGBColorSpace;
  const scrTe = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: fbT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); scrTe.position.set(0, innerY - 0.0004, zc); scrTe.rotation.x = Math.PI / 2; scrTe.renderOrder = 5; lid.add(scrTe);
  const glCv = cvs(256, 160, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0.25, 'rgba(255,255,255,0)'); gr.addColorStop(0.42, 'rgba(255,255,255,.7)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(0.62, 'rgba(255,255,255,.35)'); gr.addColorStop(0.7, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const glare = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glCv), transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); glare.position.set(0, innerY - 0.0006, zc); glare.rotation.x = Math.PI / 2; glare.renderOrder = 6; lid.add(glare);
  const cam = mkm(new THREE.CircleGeometry(0.0016, 12), new THREE.MeshBasicMaterial({ color: '#16171d' }), lid, [0, innerY - 0.0003, LD - 0.006], [Math.PI / 2, 0, 0], false); const camLed = mkm(new THREE.CircleGeometry(0.0007, 8), new THREE.MeshBasicMaterial({ color: '#46ff7a', toneMapped: false }), lid, [0.007, innerY - 0.0004, LD - 0.006], [Math.PI / 2, 0, 0], false);
  // lampu layar (memantul ke wajah/tangan)
  const light = new THREE.PointLight('#cfe0ff', 0, 1.6, 1.6); light.position.set(0, -0.12, zc); lid.add(light);
  // kabel charger (kiri) : opsional
  const cable = new THREE.Group(); S.add(cable); { const cc = new THREE.CatmullRomCurve3([new THREE.Vector3(-LW / 2 - 0.004, BT * 0.55, -0.045), new THREE.Vector3(-LW / 2 - 0.03, BT * 0.5, -0.05), new THREE.Vector3(-LW / 2 - 0.08, 0.004, -0.02), new THREE.Vector3(-LW / 2 - 0.13, 0.0035, 0.07), new THREE.Vector3(-LW / 2 - 0.2, 0.003, 0.0)]); mkm(new THREE.TubeGeometry(cc, 40, 0.0017, 8, false), std({ color: '#f1efe9', roughness: 0.55 }), cable, [0, 0, 0], null, false); mkm(rbox(0.012, 0.005, 0.008, 0.002, 1), std({ color: '#f1efe9', roughness: 0.5 }), cable, [-LW / 2 - 0.006, BT * 0.55, -0.045]); } cable.visible = false;
  // ---- state
  const st2 = { mode, mix: mode === 'teras' ? 1 : 0, open, t: 0, bright: 1, ledC: 'amber', cam: true };
  const avgC = document.createElement('canvas'); avgC.width = avgC.height = 4; const ag = avgC.getContext('2d', { willReadFrequently: true });
  function setOpen(a) { st2.open = a; lid.rotation.x = -a; scrEd.visible = scrTe.visible = glare.visible = a > 0.35; light.visible = a > 0.35; }
  function setScreen({ mode: m, mix, bright } = {}) { if (m !== undefined) st2.mode = m; if (mix !== undefined) st2.mix = mix; else if (m !== undefined) st2.mix = m === 'teras' ? 1 : 0; if (bright !== undefined) st2.bright = bright; apply(); }
  function apply() { const off = st2.mode === 'off'; scrEd.visible = !off && st2.open > 0.35 && st2.mix < 0.999; scrTe.visible = !off && st2.open > 0.35 && st2.mix > 0.001; scrTe.material.opacity = st2.mix; scrEd.material.color.setScalar(st2.bright); scrTe.material.color.setScalar(st2.bright); camLed.visible = st2.cam && !off; ledP.visible = true; }
  function setTerasTexture(tex, { toneMapped = true, flipY = false } = {}) { scrTe.material.map = tex; scrTe.material.toneMapped = toneMapped; scrTe.material.needsUpdate = true; st2.rt = !!tex; }
  function setLeds({ charge, cam: cm, caps, power } = {}) { if (charge !== undefined) { ledC.visible = charge !== 'off'; ledC.material.color.set(charge === 'green' ? '#7dffb0' : '#ffb04a'); } if (cm !== undefined) { st2.cam = cm; } if (caps !== undefined) capsLed.material.color.set(caps ? '#ffe9a0' : '#3a3a3a'); if (power !== undefined) ledP.visible = power; apply(); }
  function update(t) { st2.t = t; if (st2.mode !== 'off' && st2.mix < 0.999 && st2.open > 0.35) { drawEditorUI(edC.getContext('2d'), 1280, 800, t); edT.needsUpdate = true; }
    if (st2.mode !== 'off' && st2.open > 0.35 && !st2.rt) { drawTerasFallback(fbC.getContext('2d'), 1280, 800, t); fbT.needsUpdate = true; }
    const src = st2.mix > 0.5 ? (st2.rt ? null : fbC) : edC; if (src) { ag.drawImage(src, 0, 0, 4, 4); const d = ag.getImageData(0, 0, 4, 4).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; light.color.setRGB(r / n / 255, gg / n / 255, b / n / 255).lerp(new THREE.Color('#d8e6ff'), 0.5); light.intensity = (st2.mode === 'off' ? 0 : 0.55) * st2.bright; } }
  setOpen(open); apply(); update(0);
  const screenWorld = () => { G.updateMatrixWorld(true); const c = new THREE.Vector3(0, 0, 0), n = new THREE.Vector3(0, -1, 0), up = new THREE.Vector3(0, 0, 1); scrEd.localToWorld(c); const q = new THREE.Quaternion(); scrEd.getWorldQuaternion(q); const sc = new THREE.Vector3(); scrEd.getWorldScale(sc); n.set(0, 0, 1).applyQuaternion(q); up.set(0, 1, 0).applyQuaternion(q); return { center: c, normal: n.normalize(), up: up.normalize(), w: SW * scale, h: SH * scale, right: new THREE.Vector3(1, 0, 0).applyQuaternion(q) }; };
  const api = { group: G, update, setOpen, setScreen, setTerasTexture, setLeds, screenWorld, light, scrEd, scrTe, glare, lid, cable, showCharger(v) { cable.visible = v; }, setGlare(k) { glare.material.opacity = 0.07 * k; }, size: { W: LW * scale, D: LD * scale, screenW: SW * scale, screenH: SH * scale, aspect: SW / SH }, state: st2, ports: 5, keys: KB.length, editorCanvas: edC };
  G.userData.api = api; return api;
}
