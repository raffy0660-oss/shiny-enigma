// Ep3 "Bakso Tergantung": props + sets that did not exist yet (Irav 1 Dec).
//   buildAditYard()   teras Adit: kursi merah, meja kecil, kopi beruap
//   buildGerobak()    gerobak bakso hero (kaca etalase, panci beruap, tenda, papan nama)
//   buildBowl()       semangkuk bakso untuk thought bubble
//   buildNote()       secarik kertas alamat
//   buildAmbaHouse()  rumah Pak Amba: halaman berduka (tenda, kursi plastik, bendera kuning) + rumah hero dingin/redup
//   buildAmbaInterior() lorong + pintu kamar (dollhouse), slot gantung untuk model Pak Amba
//   drawWhatsApp()    UI grup WhatsApp dark mode, pesan satu-satu + typing + sentuhan + notifikasi
//   drawAddressCard() insert alamat full-screen
// Semua fungsi murni waktu (aman untuk render paralel). Depan = +z, tanah y=0.
import * as THREE from 'three';
import { cv, tex, std, soft, plaster, terrazzo, planks, mk, rbox, R, rr, buildHeroHouse } from './gjhouse.js';

const box = (p, w, h, d, m, x, y, z, r = 0.015) => mk(rbox(w, h, d, r), m, p, [x, y, z]);
const cyl = (p, rt, rb, h, m, x, y, z, seg = 24) => mk(new THREE.CylinderGeometry(rt, rb, h, seg), m, p, [x, y, z]);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------------- steam (soft billboards, pure function of time) ----------------
const steamTex = (() => { let t; return () => (t ??= (() => { const c = cv(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; })()); })();
function makeSteam(parent, pos, { n = 6, h = 0.35, w = 0.09, size = 0.12, tint = '#ffffff' } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); parent.add(g);
  const sp = []; for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex(), color: tint, transparent: true, depthWrite: false, opacity: 0 })); g.add(m); sp.push({ m, ph: i / n, x: rr(-1, 1), z: rr(-1, 1), k: rr(0.8, 1.3) }); }
  return { group: g, update(t, strength = 1) { for (const s of sp) { const u = (t * 0.35 * s.k + s.ph) % 1; s.m.position.set(s.x * w * u + Math.sin(u * 7 + s.ph * 9) * w * 0.5, u * h, s.z * w * u); s.m.scale.setScalar(size * (0.6 + u * 1.4)); s.m.material.opacity = Math.sin(u * Math.PI) * 0.5 * strength; } } };
}

// ---------------- material kit: procedural normal maps (height canvas -> tangent normal) ----------------
const _nm = {};
function normalFrom(key, size, drawH, strength = 3) {
  if (_nm[key]) return _nm[key];
  const hc = cv(size, size, drawH), src = hc.getContext('2d').getImageData(0, 0, size, size).data;
  const oc = document.createElement('canvas'); oc.width = oc.height = size; const og = oc.getContext('2d'), img = og.createImageData(size, size);
  const H = (x, y) => src[((((y % size) + size) % size) * size + (((x % size) + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
  og.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(oc); t.wrapS = t.wrapT = THREE.RepeatWrapping; return (_nm[key] = t);   // data texture: stays NoColorSpace
}
const grey = (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); };
const NM = {
  fabric: () => normalFrom('fabric', 256, (g, w, h) => { grey(g, w, h); for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, y, w, 2); } for (let x = 0; x < w; x += 4) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x, 0, 2, h); } soft(g, w, h, 30, 6, 20, 'rgba(0,0,0,A)', 0.12); }, 2.2),
  wood: () => normalFrom('wood', 512, (g, w, h) => g.drawImage(planks('#8a5a34', true), 0, 0, w, h), 2.5),
  bump: () => normalFrom('bump', 256, (g, w, h) => { grey(g, w, h); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '255,255,255' : '0,0,0'},${rr(0.15, 0.4)})`; g.beginPath(); g.arc(R() * w, R() * h, rr(1, 4), 0, 6.28); g.fill(); } }, 4),
  paint: () => normalFrom('paint', 256, (g, w, h) => { grey(g, w, h); soft(g, w, h, 60, 4, 14, 'rgba(0,0,0,A)', 0.18); soft(g, w, h, 40, 4, 12, 'rgba(255,255,255,A)', 0.15); }, 1.4),
  weave: () => normalFrom('weave', 256, (g, w, h) => { grey(g, w, h); const s = 16; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { const o = ((x + y) / s) % 2; const gr = o ? g.createLinearGradient(x, y, x + s, y) : g.createLinearGradient(x, y, x, y + s); gr.addColorStop(0, 'rgba(0,0,0,.4)'); gr.addColorStop(0.5, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = gr; g.fillRect(x + 1, y + 1, s - 2, s - 2); } }, 2.5),
};
const withNM = (m, nm, rep = 1, k = 1) => { const t = nm().clone(); t.repeat.set(rep, rep); t.needsUpdate = true; m.normalMap = t; m.normalScale = new THREE.Vector2(k, k); return m; };
const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
// bowl profile with real wall thickness (outer up, lip, inner down)
const bowlPts = (r, h, t = 0.006, foot = 0.4) => [[0, 0], [r * foot, 0], [r * foot + 0.004, 0.008], [r * 0.82, h * 0.55], [r, h], [r - t * 0.3, h + t * 0.6], [r - t, h], [r * 0.82 - t, h * 0.55 + t * 0.4], [r * foot, 0.008 + t], [0, 0.008 + t]];
const jitter = (geo, a) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 91 + p.getY(i) * 57) * 0.5 + Math.sin(p.getZ(i) * 73 + p.getX(i) * 31) * 0.5) * a; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } geo.computeVertexNormals(); return geo; };
const tubeAlong = (p, pts, r, m, closed = false, seg = 64) => mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v)), closed), seg, r, 8, closed), m, p, [0, 0, 0]);
const roundRectPath = (w, d, r, y, n = 6) => { const pts = []; for (const [cx, cz, a0] of [[w / 2 - r, d / 2 - r, 0], [-w / 2 + r, d / 2 - r, Math.PI / 2], [-w / 2 + r, -d / 2 + r, Math.PI], [w / 2 - r, -d / 2 + r, Math.PI * 1.5]]) for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]); } return pts; };

// ---------------- Adit's yard: kursi merah + meja kecil + kopi ----------------
export function buildAditYard({ slab = true } = {}) {
  const G = new THREE.Group(); G.name = 'aditYard';
  const tile = std({ map: tex(terrazzo(), 1 / 1.6, 1 / 1.6), roughness: 0.5 });
  const woodC = std({ map: tex(planks('#7a4b2a', true)), roughness: 0.5 }); withNM(woodC, NM.wood, 1, 0.6);
  const velvet = new THREE.MeshPhysicalMaterial({ color: '#b5161c', roughness: 0.72, sheen: 1, sheenColor: new THREE.Color('#ff7a7a'), sheenRoughness: 0.45 }); withNM(velvet, NM.fabric, 6, 0.5);
  const piping = new THREE.MeshPhysicalMaterial({ color: '#8e0f14', roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color('#ff9a9a') });
  const brass = std({ color: '#c9a04a', roughness: 0.28, metalness: 0.95 }), button = std({ color: '#6e0a0e', roughness: 0.4 });
  mk(rbox(3.8, 0.12, 2.8, 0.02), tile, G, [0, 0.06, 0]);                                                   // teras
  mk(rbox(3.86, 0.36, 0.16, 0.03), std({ color: '#c8582a', roughness: 0.85 }), G, [0, 0.18, 1.42]);        // lis depan teras
  // ---- kursi merah retro (menghadap +z), pusat x=-0.8 ----
  const ch = new THREE.Group(); ch.position.set(-0.8, 0.12, 0.05); G.add(ch);
  mk(rbox(0.7, 0.07, 0.62, 0.02), woodC, ch, [0, 0.33, 0]);                                                 // rangka kayu
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = cyl(ch, 0.024, 0.015, 0.32, woodC, x * 0.29, 0.155, z * 0.24, 12); l.rotation.set(-z * 0.12, 0, x * 0.12); const f = cyl(ch, 0.017, 0.017, 0.03, brass, x * 0.307, 0.015, z * 0.258, 12); f.rotation.copy(l.rotation); }
  mk(rbox(0.6, 0.15, 0.56, 0.06), velvet, ch, [0, 0.44, 0.02]);                                             // dudukan empuk
  tubeAlong(ch, roundRectPath(0.6, 0.56, 0.06, 0.515).map(([x, y, z]) => [x, y, z + 0.02]), 0.009, piping, true, 80);
  const back = new THREE.Group(); back.position.set(0, 0.5, -0.24); back.rotation.x = -0.16; ch.add(back);
  mk(rbox(0.64, 0.62, 0.14, 0.06), velvet, back, [0, 0.31, 0]);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const b = mk(new THREE.SphereGeometry(0.014, 10, 8), button, back, [(c - 1) * 0.17, 0.2 + r * 0.2, 0.068]); b.scale.z = 0.5; }   // kancing tufting
  tubeAlong(back, [[-0.3, 0.62, 0.07], [-0.15, 0.635, 0.07], [0, 0.64, 0.07], [0.15, 0.635, 0.07], [0.3, 0.62, 0.07]], 0.009, piping, false, 24);
  for (const s of [-1, 1]) { mk(rbox(0.1, 0.24, 0.58, 0.04), velvet, ch, [s * 0.35, 0.58, 0]); const arm = mk(new THREE.CapsuleGeometry(0.065, 0.46, 6, 14), velvet, ch, [s * 0.35, 0.71, 0.02]); arm.rotation.x = Math.PI / 2; }   // lengan gulung
  // ---- meja bundar kecil (bibir bevel, rak bawah, kaki melebar) ----
  const tb = new THREE.Group(); tb.position.set(0.1, 0.12, 0.3); G.add(tb);
  mk(lathe([[0, 0], [0.285, 0], [0.3, 0.012], [0.302, 0.03], [0.29, 0.04], [0, 0.04]], 48), woodC, tb, [0, 0.48, 0]);
  mk(new THREE.TorusGeometry(0.24, 0.014, 8, 40), woodC, tb, [0, 0.47, 0], [Math.PI / 2, 0, 0]);
  mk(lathe([[0, 0], [0.18, 0], [0.19, 0.012], [0, 0.016]], 40), woodC, tb, [0, 0.18, 0]);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; const l = cyl(tb, 0.02, 0.013, 0.5, woodC, Math.cos(a) * 0.19, 0.24, Math.sin(a) * 0.19, 10); l.rotation.set(Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14); }
  // ---- kopi: cangkir keramik berdinding, lepek, crema, sendok ----
  const cup = new THREE.Group(); cup.position.set(-0.05, 0.52, 0.02); tb.add(cup);
  const ceramic = new THREE.MeshPhysicalMaterial({ color: '#f5f2ea', roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.1 });
  mk(lathe([[0, 0], [0.05, 0], [0.056, 0.004], [0.095, 0.009], [0.102, 0.014], [0.098, 0.016], [0.06, 0.011], [0.032, 0.012], [0, 0.012]], 48), ceramic, cup, [0, 0, 0]);
  mk(lathe([[0, 0.012], [0.036, 0.012], [0.04, 0.016], [0.052, 0.05], [0.06, 0.088], [0.062, 0.092], [0.058, 0.092], [0.054, 0.06], [0.044, 0.026], [0, 0.024]], 48), ceramic, cup, [0, 0, 0]);
  const crema = tex(cv(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, '#3a1d0c'); gr.addColorStop(0.55, '#5e3416'); gr.addColorStop(0.85, '#a8743f'); gr.addColorStop(1, '#c99a5e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(220,180,120,.35)'; g.lineWidth = 5; g.beginPath(); for (let a = 0; a < 12; a += 0.1) g.lineTo(w / 2 + Math.cos(a) * a * 8, h / 2 + Math.sin(a) * a * 8); g.stroke(); }), 1, 1);
  mk(new THREE.CircleGeometry(0.055, 40), std({ map: crema, roughness: 0.15 }), cup, [0, 0.082, 0], [-Math.PI / 2, 0, 0]);
  const hd = mk(new THREE.TorusGeometry(0.024, 0.0065, 10, 20, Math.PI * 1.25), ceramic, cup, [0.064, 0.052, 0]); hd.rotation.z = -Math.PI * 0.62;
  const steel = std({ color: '#d9dde0', roughness: 0.22, metalness: 0.95 });
  const sp = new THREE.Group(); sp.position.set(0.0, 0.018, 0.07); sp.rotation.y = 0.5; cup.add(sp); const bowlS = mk(new THREE.SphereGeometry(0.012, 12, 8), steel, sp, [0.055, 0, 0]); bowlS.scale.set(1.5, 0.35, 1); mk(rbox(0.07, 0.003, 0.007, 0.001), steel, sp, [0.012, 0.002, 0]);
  const steam = makeSteam(cup, [0, 0.095, 0], { n: 6, h: 0.3, w: 0.05, size: 0.07 });
  // ---- pelengkap teras: pot lidah mertua, sandal jepit, keset, rak sepatu ----
  const pot = new THREE.Group(); pot.position.set(1.45, 0.12, -0.7); G.add(pot);
  mk(lathe([[0, 0], [0.13, 0], [0.15, 0.02], [0.2, 0.3], [0.215, 0.32], [0.205, 0.33], [0.19, 0.31], [0, 0.29]], 32), withNM(std({ color: '#b5603a', roughness: 0.9 }), NM.paint, 2, 1), pot, [0, 0, 0]);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, h = rr(0.45, 0.7); const leaf = mk(new THREE.CylinderGeometry(0.004, 0.035, h, 5), std({ color: i % 2 ? '#3d8a44' : '#5aa04e', roughness: 0.7 }), pot, [Math.cos(a) * 0.07, 0.3 + h / 2, Math.sin(a) * 0.07]); leaf.scale.z = 0.25; leaf.rotation.set(Math.sin(a) * 0.3, a, -Math.cos(a) * 0.3); }
  const rubber = std({ color: '#1f5fa8', roughness: 0.6 });
  for (const s of [-1, 1]) { const sd = new THREE.Group(); sd.position.set(-1.55 + s * 0.07, 0.125, 0.95); sd.rotation.y = 0.2 + s * 0.08; G.add(sd); const sole = mk(new THREE.CylinderGeometry(0.05, 0.05, 0.016, 20), rubber, sd, [0, 0, 0]); sole.scale.set(1, 1, 2.4); tubeAlong(sd, [[-0.04, 0.008, 0.02], [0, 0.03, -0.04], [0.04, 0.008, 0.02]], 0.005, std({ color: '#e8e8e8', roughness: 0.5 }), false, 12); }
  mk(rbox(0.6, 0.012, 0.4, 0.004), withNM(std({ color: '#7a6a4a', roughness: 1 }), NM.weave, 3, 0.8), G, [0.9, 0.126, 1.0]);   // keset
  if (!slab) { G.children[0].visible = G.children[1].visible = false; pot.visible = false; for (const c of G.children) if (c.position.z > 0.8 || c.position.x > 1.2) c.visible = false; }   // on an existing porch (Satria's): drop the terrace slab, pot, sandals and mat
  return { group: G, chair: ch, seat: new THREE.Vector3(-0.8, 0.12 + 0.6, 0.05), cup, cupPos: new THREE.Vector3(0.05, 0.12 + 0.52, 0.32), tableTop: 0.12 + 0.52, coffee: cup,
    update(t) { steam.update(t); } };
}

// ---------------- gerobak bakso ----------------
function signTex(lines, bg, fg, w = 1024, h = 256, stroke = null) {
  return tex(cv(w, h, (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(14, 14, W - 28, H - 28); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([txt, size, y, col]) => { g.font = `900 ${size}px Montserrat, Oswald, Arial Black, sans-serif`; if (stroke) { g.strokeStyle = stroke; g.lineWidth = size * 0.14; g.lineJoin = 'round'; g.strokeText(txt, W / 2, y); } g.fillStyle = col || fg; g.fillText(txt, W / 2, y); }); }), 1, 1);
}
function paintTex(base, band, text) {   // cat badan gerobak: merah + list krem + tulisan + aus (kelupas, kotor bawah, gores)
  return tex(cv(1024, 384, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = band; g.fillRect(0, h * 0.62, w, h * 0.16); g.fillStyle = '#7a1612'; g.fillRect(0, h * 0.6, w, 6); g.fillRect(0, h * 0.78, w, 6);
    if (text) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 150px Montserrat, Oswald, Arial Black, sans-serif'; g.lineJoin = 'round'; g.strokeStyle = '#7a1612'; g.lineWidth = 18; g.strokeText(text[0], w / 2, h * 0.3); g.fillStyle = '#fff6df'; g.fillText(text[0], w / 2, h * 0.3); g.font = '800 46px Montserrat, Oswald, Arial Black, sans-serif'; g.fillStyle = '#c0261a'; g.fillText(text[1], w / 2, h * 0.7); }
    const gr = g.createLinearGradient(0, h * 0.7, 0, h); gr.addColorStop(0, 'rgba(60,30,10,0)'); gr.addColorStop(1, 'rgba(60,30,10,.35)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(245,230,210,${rr(0.25, 0.6)})`; const x = R() * w, y = R() < 0.6 ? rr(h * 0.8, h) : R() * h; g.beginPath(); g.ellipse(x, y, rr(1, 5), rr(1, 3), R() * 3, 0, 6.28); g.fill(); }
    g.strokeStyle = 'rgba(255,240,220,.18)'; g.lineWidth = 1; for (let i = 0; i < 30; i++) { const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-40, 40), y + rr(-6, 6)); g.stroke(); }
    soft(g, w, h, 20, 30, 120, 'rgba(40,10,5,A)', 0.1); }), 1, 1);
}
export function buildGerobak() {
  const G = new THREE.Group(); G.name = 'gerobak';
  const steel = std({ color: '#d4d9dc', roughness: 0.25, metalness: 0.9 }), alu = std({ color: '#b9c0c4', roughness: 0.35, metalness: 0.85 }), dark = std({ color: '#26211d', roughness: 0.55 });
  const rubberM = withNM(std({ color: '#1b1b1b', roughness: 0.92 }), NM.bump, 4, 0.6), woodM = withNM(std({ map: tex(planks('#6b3d22', true)), roughness: 0.6 }), NM.wood, 1, 0.7);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#e8f6fb', transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 });
  const paintFront = withNM(std({ map: paintTex('#c9302c', '#f3e6c8', ['BAKSO', 'URAT • GAJELU']), roughness: 0.5 }), NM.paint, 3, 0.6);
  const paintSide = withNM(std({ map: paintTex('#c9302c', '#f3e6c8', null), roughness: 0.5 }), NM.paint, 3, 0.6);
  const body = new THREE.Group(); G.add(body);
  const X = 1.8, Z = 0.8, y0 = 0.32, y1 = 1.0;
  // kabinet bawah: tiang kayu, panel cat, list aluminium, pintu geser belakang
  mk(rbox(X + 0.3, 0.04, Z, 0.01), woodM, body, [0.15, y0, 0]);                                              // lantai gerobak (lebih panjang ke kanan untuk tabung gas)
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mk(rbox(0.06, y1 - y0, 0.06, 0.01), woodM, body, [x * (X / 2 - 0.03), (y0 + y1) / 2, z * (Z / 2 - 0.03)]);
  mk(new THREE.PlaneGeometry(X - 0.06, y1 - y0 - 0.02), paintFront, body, [0, (y0 + y1) / 2, Z / 2 - 0.005]);
  for (const s of [-1, 1]) mk(new THREE.PlaneGeometry(Z - 0.06, y1 - y0 - 0.02), paintSide, body, [s * (X / 2 - 0.005), (y0 + y1) / 2, 0], [0, s * Math.PI / 2, 0]);
  for (const s of [-1, 1]) { const dr = mk(rbox(X / 2 - 0.04, y1 - y0 - 0.06, 0.02, 0.005), paintSide, body, [s * (X / 4) + (s > 0 ? -0.02 : 0.02), (y0 + y1) / 2, -Z / 2 + 0.012 - (s > 0 ? 0.022 : 0)]); mk(rbox(0.12, 0.025, 0.02, 0.006), alu, body, [s * (X / 4) - s * 0.25, (y0 + y1) / 2, -Z / 2 - 0.02]); }
  for (const y of [y0 + 0.03, y1 - 0.01]) for (const z of [-1, 1]) mk(rbox(X + 0.01, 0.025, 0.012, 0.004), alu, body, [0, y, z * (Z / 2 + 0.002)]);
  // meja stainless dengan bibir gulung
  mk(rbox(X + 0.06, 0.03, Z + 0.06, 0.012), steel, body, [0, y1 + 0.015, 0]);
  // etalase kaca (kiri): rangka aluminium + kaca + tulisan cat di kaca + isi 2 rak
  const vit = new THREE.Group(); vit.position.set(-0.42, y1 + 0.03, 0); body.add(vit); const VW = 0.92, VH = 0.56, VD = 0.72;
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mk(rbox(0.022, VH, 0.022, 0.004), alu, vit, [x * VW / 2, VH / 2, z * VD / 2]);
  for (const y of [0, VH]) { for (const z of [-1, 1]) mk(rbox(VW, 0.022, 0.022, 0.004), alu, vit, [0, y, z * VD / 2]); for (const x of [-1, 1]) mk(rbox(0.022, 0.022, VD, 0.004), alu, vit, [x * VW / 2, y, 0]); }
  mk(new THREE.PlaneGeometry(VW, VH), glass, vit, [0, VH / 2, VD / 2]); mk(new THREE.PlaneGeometry(VD, VH), glass, vit, [VW / 2, VH / 2, 0], [0, Math.PI / 2, 0]); mk(new THREE.PlaneGeometry(VD, VH), glass, vit, [-VW / 2, VH / 2, 0], [0, Math.PI / 2, 0]); mk(new THREE.PlaneGeometry(VW, VD), glass, vit, [0, VH, 0], [-Math.PI / 2, 0, 0]);
  const lettering = mk(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshStandardMaterial({ map: signTex([['BAKSO', 180, 128, '#fff8e6']], null, '#fff', 1024, 256, '#c0261a'), transparent: true, roughness: 0.4, depthWrite: false }), vit, [0, VH * 0.78, VD / 2 + 0.002]); lettering.castShadow = false;
  mk(new THREE.PlaneGeometry(VW - 0.04, VD - 0.04), glass, vit, [0, VH * 0.48, 0], [-Math.PI / 2, 0, 0]);                       // rak kaca tengah
  const tray = (x, z) => { mk(rbox(0.38, 0.025, 0.3, 0.008), steel, vit, [x, 0.03, z]); };
  tray(-0.22, -0.12); tray(0.2, -0.12);
  const ballM = [withNM(std({ color: '#cbb390', roughness: 0.6 }), NM.bump, 1, 0.9), withNM(std({ color: '#9f7b55', roughness: 0.62 }), NM.bump, 1, 0.9), withNM(std({ color: '#e3d6bd', roughness: 0.55 }), NM.bump, 1, 0.9)];
  for (let i = 0; i < 22; i++) { const r = i < 4 ? 0.055 : rr(0.028, 0.038); mk(jitter(new THREE.SphereGeometry(r, 16, 12), 0.06), ballM[i % 3], vit, [-0.37 + (i % 6) * 0.06 + rr(-0.008, 0.008), 0.05 + r * 0.9 + (i > 15 ? r * 1.4 : 0), -0.24 + Math.floor((i % 12) / 6) * 0.1 + rr(-0.01, 0.01)]); }
  const tahu = withNM(std({ color: '#c2873e', roughness: 0.65 }), NM.bump, 1, 0.8); for (let i = 0; i < 9; i++) mk(rbox(0.06, 0.04, 0.06, 0.012), tahu, vit, [0.08 + (i % 3) * 0.075, 0.064 + Math.floor(i / 6) * 0.04, -0.2 + (Math.floor(i / 3) % 2) * 0.08]).rotation.y = rr(-0.3, 0.3);
  const mie = std({ color: '#f0d27a', roughness: 0.55 }), bihun = std({ color: '#f4f0e6', roughness: 0.6 });
  for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) mk(new THREE.TorusGeometry(0.04 - k * 0.004, 0.006, 6, 18), i < 2 ? mie : bihun, vit, [-0.3 + i * 0.13, VH * 0.48 + 0.01 + k * 0.009, -0.18], [Math.PI / 2 + rr(-0.2, 0.2), 0, R() * 3]);
  const sawi = std({ color: '#4f9a3a', roughness: 0.7, side: THREE.DoubleSide }); for (let i = 0; i < 7; i++) { const lf = mk(new THREE.SphereGeometry(0.05, 10, 6, 0, Math.PI), sawi, vit, [0.25 + rr(-0.06, 0.06), VH * 0.48 + 0.03, -0.15 + rr(-0.06, 0.06)], [rr(-1, 1), R() * 6, Math.PI / 2]); lf.scale.set(1, 0.3, 1.8); }
  const bowlM = new THREE.MeshPhysicalMaterial({ color: '#f7f6f1', roughness: 0.2, clearcoat: 0.7, side: THREE.DoubleSide });
  for (let k = 0; k < 4; k++) mk(lathe(bowlPts(0.085, 0.055)), bowlM, vit, [0.22, VH * 0.48 + 0.005 + k * 0.022, 0.15]);
  // panci (dandang) kanan: tungku, panci lathe, kuah, tutup miring, centong, uap
  const pan = new THREE.Group(); pan.position.set(0.5, y1 + 0.03, 0); body.add(pan);
  mk(new THREE.TorusGeometry(0.2, 0.012, 8, 32), dark, pan, [0, 0.02, 0], [Math.PI / 2, 0, 0]); for (let i = 0; i < 3; i++) { const a = i * 2.094; cyl(pan, 0.01, 0.01, 0.04, dark, Math.cos(a) * 0.2, 0.01, Math.sin(a) * 0.2, 6); }
  mk(lathe([[0, 0.02], [0.24, 0.02], [0.262, 0.04], [0.268, 0.36], [0.285, 0.375], [0.28, 0.385], [0.258, 0.37], [0.25, 0.04], [0, 0.035]], 48), steel, pan, [0, 0.02, 0]);
  const broth = tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#c78c48'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,214,140,${rr(0.3, 0.7)})`; g.beginPath(); g.arc(R() * w, R() * h, rr(2, 9), 0, 6.28); g.fill(); } soft(g, w, h, 10, 30, 80, 'rgba(90,40,10,A)', 0.2); }), 1, 1);
  mk(new THREE.CircleGeometry(0.25, 40), std({ map: broth, roughness: 0.08 }), pan, [0, 0.34, 0], [-Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) { const hh = mk(new THREE.TorusGeometry(0.035, 0.008, 6, 14, Math.PI), dark, pan, [s * 0.285, 0.3, 0]); hh.rotation.set(0, s > 0 ? -Math.PI / 2 : Math.PI / 2, -Math.PI / 2); }
  const lidG = new THREE.Group(); lidG.position.set(0, 0.36, -0.29); lidG.rotation.x = -1.22; pan.add(lidG); mk(lathe([[0, 0.04], [0.06, 0.035], [0.27, 0.0], [0.275, -0.01], [0, -0.005]], 40), steel, lidG, [0, 0, 0]); cyl(lidG, 0.025, 0.025, 0.02, dark, 0, 0.05, 0, 12);   // tutup panci bersandar di belakang panci
  const ladle = new THREE.Group(); ladle.position.set(0.12, 0.3, 0.05); ladle.rotation.set(0.15, 0, -0.55); pan.add(ladle); mk(lathe(bowlPts(0.045, 0.03, 0.003, 0.5), 24), steel, ladle, [0, 0, 0]); cyl(ladle, 0.006, 0.006, 0.42, steel, -0.02, 0.22, 0, 8).rotation.z = 0.1;
  const steam = makeSteam(pan, [0, 0.38, 0], { n: 10, h: 0.75, w: 0.16, size: 0.22 });
  // tabung gas 3 kg (hijau) di ujung kanan, selang ke tungku
  const lpg = new THREE.Group(); lpg.position.set(1.08, y0 + 0.02, 0.05); body.add(lpg);
  mk(lathe([[0, 0], [0.1, 0], [0.12, 0.03], [0.125, 0.06], [0.125, 0.2], [0.11, 0.25], [0.06, 0.28], [0.03, 0.29], [0, 0.29]], 32), withNM(std({ color: '#3c8a3a', roughness: 0.45, metalness: 0.3 }), NM.paint, 2, 0.8), lpg, [0, 0, 0]);
  mk(new THREE.TorusGeometry(0.06, 0.012, 6, 20), std({ color: '#3c8a3a', roughness: 0.5 }), lpg, [0, 0.33, 0], [0, 0, 0]); cyl(lpg, 0.015, 0.015, 0.05, steel, 0, 0.31, 0, 10);
  tubeAlong(body, [[1.08, y0 + 0.36, 0.05], [1.0, y0 + 0.5, 0.15], [0.85, y1 + 0.03, 0.2], [0.62, y1 + 0.05, 0.15]], 0.008, std({ color: '#d84315', roughness: 0.5 }), false, 24);
  // atap lengkung (triplek dicat belang) di 4 tiang aluminium + papan nama + lampu + kerupuk gantung
  for (const s of [-1, 1]) for (const z of [-1, 1]) cyl(body, 0.016, 0.016, 0.98, alu, s * (X / 2 - 0.03), y1 + 0.5, z * (Z / 2 - 0.03), 10);
  const RR = 1.3, arcW = 1.15, roofY = 2.02, stripe = tex(cv(512, 128, (g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#f6efe0' : '#d62d20'; g.fillRect(i * w / 12, 0, w / 12, h); } soft(g, w, h, 14, 20, 60, 'rgba(60,20,0,A)', 0.12); }), 1, 1);
  const rg = new THREE.PlaneGeometry(X + 0.24, arcW, 1, 20), rp = rg.attributes.position; for (let i = 0; i < rp.count; i++) { const a = rp.getY(i) / RR; rp.setXYZ(i, rp.getX(i), Math.cos(a) * RR - RR, Math.sin(a) * RR); } rg.computeVertexNormals(); rg.rotateX(0);
  const roofM = mk(rg, withNM(std({ map: stripe, roughness: 0.6, side: THREE.DoubleSide }), NM.paint, 2, 0.5), body, [0, roofY, 0]); roofM.rotation.x = 0;
  { const zE = Math.sin(arcW / 2 / RR) * RR, yE = roofY + Math.cos(arcW / 2 / RR) * RR - RR; for (const s of [-1, 1]) { const e = cyl(body, 0.016, 0.016, X + 0.26, alu, 0, yE - 0.01, s * zE, 10); e.rotation.z = Math.PI / 2; }
    for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 16; i++) { const v = -arcW / 2 + (i / 16) * arcW, a = v / RR; pts.push([s * (X / 2 + 0.12), roofY + Math.cos(a) * RR - RR - 0.005, Math.sin(a) * RR]); } tubeAlong(body, pts, 0.014, alu, false, 32); }
    // kerupuk dalam plastik, digantung di depan
    const bagM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, roughness: 0.15, clearcoat: 1, depthWrite: false }), krM = std({ color: '#f2dfa6', roughness: 0.7 });
    for (let i = 0; i < 3; i++) { const bx = -0.55 + i * 0.32, by = yE - 0.3; cyl(body, 0.002, 0.002, 0.22, dark, bx, yE - 0.12, zE - 0.01, 4); const bag = mk(new THREE.SphereGeometry(0.1, 16, 12), bagM, body, [bx, by, zE - 0.01]); bag.scale.set(1, 1.5, 0.6); bag.castShadow = false; for (let k = 0; k < 6; k++) mk(new THREE.CylinderGeometry(0.045, 0.045, 0.008, 14), krM, body, [bx + rr(-0.04, 0.04), by + rr(-0.1, 0.08), zE - 0.01 + rr(-0.02, 0.02)], [R() * 3, R() * 3, R() * 3]); }
    // papan nama di atas atap depan, rangka aluminium + bohlam
    const sb = new THREE.Group(); sb.position.set(0, roofY + 0.2, zE * 0.55); sb.rotation.x = -0.12; body.add(sb);
    mk(rbox(1.56, 0.42, 0.04, 0.02), alu, sb, [0, 0, -0.01]); const board = mk(new THREE.PlaneGeometry(1.5, 0.375), std({ map: signTex([['BAKSO', 120, 98], ['PAK AMBA', 70, 196]], '#d62d20', '#fff7e0'), roughness: 0.55 }), sb, [0, 0, 0.012]); board.castShadow = false;
    for (let i = 0; i < 7; i++) mk(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff3c8', emissive: '#ffcf70', emissiveIntensity: 2.2 }), sb, [-0.72 + i * 0.24, 0.225, 0.01]).castShadow = false;
    cyl(body, 0.003, 0.003, 0.2, dark, 0.1, roofY - 0.1, 0, 4); mk(new THREE.SphereGeometry(0.04, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff6dc', emissive: '#ffd27a', emissiveIntensity: 2.5 }), body, [0.1, roofY - 0.22, 0]).castShadow = false; }
  // barang di meja: botol saus (lathe), toples sambal, kotak tisu, gelas sendok
  const bottle = (x, z, c, capC) => { mk(lathe([[0, 0], [0.032, 0], [0.034, 0.01], [0.034, 0.12], [0.022, 0.15], [0.014, 0.17], [0, 0.17]], 20), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 0.8 }), body, [x, y1 + 0.03, z]); cyl(body, 0.014, 0.014, 0.025, std({ color: capC, roughness: 0.4 }), x, y1 + 0.215, z, 12); };
  bottle(0.72, -0.3, '#c62a1e', '#ffffff'); bottle(0.8, -0.3, '#3a1a0c', '#e0a526'); bottle(0.88, -0.3, '#e6dcc0', '#2a6fb5');
  const jar = new THREE.Group(); jar.position.set(0.05, y1 + 0.03, 0.27); body.add(jar); mk(lathe([[0, 0], [0.05, 0], [0.052, 0.01], [0.052, 0.09], [0.04, 0.1], [0, 0.1]], 20), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false }), jar, [0, 0, 0]); cyl(jar, 0.046, 0.046, 0.06, std({ color: '#b3200e', roughness: 0.5 }), 0, 0.035, 0, 16); cyl(jar, 0.004, 0.004, 0.16, steel, 0.015, 0.1, 0, 6).rotation.z = 0.25;
  mk(rbox(0.16, 0.07, 0.1, 0.01), std({ color: '#f0e6d0', roughness: 0.8 }), body, [-0.75, y1 + 0.065, 0.3]); mk(new THREE.SphereGeometry(0.03, 10, 8), std({ color: '#ffffff', roughness: 1 }), body, [-0.75, y1 + 0.11, 0.3]).scale.set(1.2, 0.7, 0.8);
  cyl(body, 0.03, 0.026, 0.09, bowlM, 0.2, y1 + 0.075, 0.3, 16); for (let i = 0; i < 4; i++) cyl(body, 0.004, 0.004, 0.14, steel, 0.2 + rr(-0.01, 0.01), y1 + 0.13, 0.3 + rr(-0.01, 0.01), 6).rotation.set(rr(-0.2, 0.2), 0, rr(-0.2, 0.2));
  // roda jari-jari + kaki depan + pegangan
  for (const s of [-1, 1]) { const wh = new THREE.Group(); wh.position.set(s * (X / 2 + 0.07), 0.3, -0.05); wh.rotation.y = Math.PI / 2; body.add(wh);
    mk(new THREE.TorusGeometry(0.265, 0.035, 12, 40), rubberM, wh, [0, 0, 0]); mk(new THREE.TorusGeometry(0.23, 0.012, 8, 40), steel, wh, [0, 0, 0]);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, sp = cyl(wh, 0.0035, 0.0035, 0.22, steel, Math.cos(a) * 0.115, Math.sin(a) * 0.115, (i % 2 ? 1 : -1) * 0.006, 4); sp.rotation.z = a - Math.PI / 2; }
    cyl(wh, 0.035, 0.035, 0.07, steel, 0, 0, 0, 14).rotation.x = Math.PI / 2; }
  for (const s of [-1, 1]) mk(rbox(0.05, y0, 0.05, 0.008), woodM, body, [s * 0.78, y0 / 2, Z / 2 - 0.05]);
  const hb = cyl(body, 0.018, 0.018, X - 0.1, steel, 0, y1 - 0.08, -Z / 2 - 0.2, 12); hb.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const br = cyl(body, 0.014, 0.014, 0.22, steel, s * 0.82, y1 - 0.08, -Z / 2 - 0.09, 8); br.rotation.x = Math.PI / 2; const gp = cyl(body, 0.024, 0.024, 0.12, std({ color: '#222', roughness: 0.8 }), s * 0.8, y1 - 0.08, -Z / 2 - 0.2, 12); gp.rotation.z = Math.PI / 2; }
  // dingklik plastik (lathe) di sebelah gerobak
  const stool = (x, z, c) => { const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.35, clearcoat: 0.5 }); const st = mk(lathe([[0.15, 0], [0.165, 0], [0.13, 0.27], [0.165, 0.29], [0.165, 0.31], [0, 0.31], [0, 0.29], [0.12, 0.28], [0.148, 0.005]], 28), m, G, [x, 0, z]); return st; };
  stool(1.6, 0.45, '#2a6fb5'); stool(1.95, 0.05, '#d6b02a');
  return { group: G, body, steam, anchors: { seller: new THREE.Vector3(0, 0, -0.95), customer: new THREE.Vector3(0, 0, 1.0), pot: new THREE.Vector3(0.5, 1.4, 0), counter: y1 + 0.03 }, update(t) { steam.update(t); } };
}

// ---------------- semangkuk bakso (thought bubble) ----------------
export function buildBowl() {
  const G = new THREE.Group(); G.name = 'bowl';
  const bowlM = new THREE.MeshPhysicalMaterial({ color: '#f7f6f0', roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
  mk(lathe(bowlPts(0.37, 0.215, 0.014, 0.45), 56), bowlM, G, [0, 0, 0]);
  mk(new THREE.TorusGeometry(0.352, 0.006, 6, 56), std({ color: '#2a6fb5', roughness: 0.3 }), G, [0, 0.19, 0], [Math.PI / 2, 0, 0]);
  mk(new THREE.TorusGeometry(0.33, 0.004, 6, 56), std({ color: '#c0261a', roughness: 0.3 }), G, [0, 0.172, 0], [Math.PI / 2, 0, 0]);
  const broth = tex(cv(512, 512, (g, w, h) => { g.fillStyle = '#c9904c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,220,150,${rr(0.25, 0.7)})`; g.beginPath(); g.arc(R() * w, R() * h, rr(2, 12), 0, 6.28); g.fill(); g.strokeStyle = 'rgba(120,60,20,.25)'; g.stroke(); } soft(g, w, h, 12, 40, 120, 'rgba(110,50,10,A)', 0.18); }), 1, 1);
  mk(new THREE.CircleGeometry(0.335, 56), std({ map: broth, roughness: 0.06 }), G, [0, 0.185, 0], [-Math.PI / 2, 0, 0]);
  const mie = std({ color: '#efcd70', roughness: 0.45 }); for (let i = 0; i < 9; i++) { const pts = []; const a0 = R() * 6, r0 = rr(0.05, 0.22); for (let k = 0; k < 8; k++) { const a = a0 + k * 0.5, r = r0 + Math.sin(k * 1.3) * 0.04; pts.push([Math.cos(a) * r, 0.19 + Math.sin(k * 2.1 + i) * 0.012, Math.sin(a) * r]); } tubeAlong(G, pts, 0.0065, mie, false, 40); }
  const bihun = std({ color: '#f6f2e8', roughness: 0.5 }); for (let i = 0; i < 6; i++) { const pts = []; const a0 = R() * 6; for (let k = 0; k < 7; k++) { const a = a0 + k * 0.45; pts.push([Math.cos(a) * rr(0.1, 0.25), 0.192, Math.sin(a) * rr(0.1, 0.25)]); } tubeAlong(G, pts, 0.003, bihun, false, 36); }
  const ballM = [withNM(std({ color: '#b8956c', roughness: 0.55 }), NM.bump, 1, 1), withNM(std({ color: '#d4bf9c', roughness: 0.5 }), NM.bump, 1, 1)];
  for (const [x, z, r, m] of [[-0.1, -0.06, 0.1, 0], [0.11, -0.07, 0.085, 1], [0.0, 0.11, 0.09, 0], [0.16, 0.1, 0.06, 1], [-0.16, 0.1, 0.055, 1]]) mk(jitter(new THREE.SphereGeometry(r, 28, 20), 0.05), ballM[m], G, [x, 0.19 + r * 0.55, z]);
  const tahuM = withNM(std({ color: '#c2873e', roughness: 0.6 }), NM.bump, 1, 0.8); mk(rbox(0.09, 0.06, 0.09, 0.015), tahuM, G, [-0.2, 0.21, -0.12]).rotation.y = 0.5;
  const sawi = std({ color: '#3f8f3a', roughness: 0.6, side: THREE.DoubleSide }); for (let i = 0; i < 4; i++) { const lf = mk(new THREE.SphereGeometry(0.07, 14, 8, 0, Math.PI), sawi, G, [0.2 + rr(-0.04, 0.04), 0.2, -0.13 + rr(-0.05, 0.05)], [rr(-0.5, 0.5), R() * 6, Math.PI / 2 + rr(-0.3, 0.3)]); lf.scale.set(1, 0.25, 1.9); }
  for (let i = 0; i < 26; i++) mk(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 8), std({ color: '#5aa84a', roughness: 0.6 }), G, [rr(-0.24, 0.24), 0.2 + rr(0, 0.07), rr(-0.24, 0.24)], [R() * 3, 0, R() * 3]);   // daun bawang
  for (let i = 0; i < 30; i++) mk(new THREE.BoxGeometry(0.012, 0.004, 0.008), std({ color: '#8a4a1c', roughness: 0.7 }), G, [rr(-0.22, 0.22), 0.2 + rr(0, 0.08), rr(-0.22, 0.22)], [R() * 3, R() * 3, R() * 3]);   // bawang goreng
  const steel = std({ color: '#dfe3e6', roughness: 0.2, metalness: 0.95 }); const sp = new THREE.Group(); sp.position.set(0.24, 0.22, 0.16); sp.rotation.set(0, -0.7, 0.35); G.add(sp); const sb = mk(new THREE.SphereGeometry(0.035, 16, 10), steel, sp, [0, 0, 0]); sb.scale.set(1.4, 0.3, 1); mk(rbox(0.22, 0.006, 0.018, 0.003), steel, sp, [0.15, 0.03, 0]).rotation.z = 0.25;
  const steam = makeSteam(G, [0, 0.26, 0], { n: 8, h: 0.55, w: 0.14, size: 0.17 });
  return { group: G, update(t) { steam.update(t); } };
}

// ---------------- secarik kertas alamat (sobekan, terlipat) ----------------
export function buildNote() {
  const G = new THREE.Group(); G.name = 'note';
  const W = 512, Hh = 340, edge = []; for (let x = 0; x <= W; x += 8) edge.push([x, rr(0, 14)]);
  const t = tex(cv(W, Hh, (g, w, h) => { g.fillStyle = '#f6efd8'; g.fillRect(0, 0, w, h); soft(g, w, h, 14, 30, 110, 'rgba(150,110,50,A)', 0.1); g.strokeStyle = 'rgba(70,110,170,.35)'; g.lineWidth = 2; for (let y = 70; y < h; y += 44) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = 'rgba(200,60,60,.35)'; g.beginPath(); g.moveTo(30, 0); g.lineTo(30, h); g.stroke();
    g.fillStyle = '#1b2a4a'; g.textAlign = 'left'; g.font = '700 44px "Segoe Print", "Comic Sans MS", cursive'; g.fillText('JL. GAJELU NO. 67', 46, 140); g.fillText('RUMAH PAK AMBA', 46, 228); g.strokeStyle = '#1b2a4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(46, 244); g.lineTo(440, 250); g.stroke();
    g.strokeStyle = 'rgba(120,90,50,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }), 1, 1);   // bekas lipatan
  const alpha = new THREE.CanvasTexture(cv(W, Hh, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, h); for (const [x, y] of edge) g.lineTo(x, y); g.lineTo(w, h); g.closePath(); g.fill(); }));
  const m = mk(new THREE.PlaneGeometry(0.2, 0.133, 16, 10), std({ map: t, alphaMap: alpha, alphaTest: 0.5, roughness: 0.92, side: THREE.DoubleSide }), G, [0, 0, 0]);
  const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -Math.abs(x) * 0.08 - Math.abs(y) * 0.05 + Math.sin(x * 40) * 0.002); } p.needsUpdate = true; m.geometry.computeVertexNormals();   // lipatan silang
  return { group: G };
}

// ---------------- kursi plastik monoblok (kursi hajatan/takziah) ----------------
function monobloc(parent, x, z, ry, c) {
  const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = ry; parent.add(ch);
  const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, clearcoat: 0.3 });
  mk(rbox(0.44, 0.035, 0.42, 0.015), m, ch, [0, 0.44, 0]);
  const s = new THREE.Shape(); s.moveTo(-0.21, 0); s.lineTo(0.21, 0); s.lineTo(0.2, 0.36); s.quadraticCurveTo(0, 0.4, -0.2, 0.36); s.lineTo(-0.21, 0);
  for (let i = 0; i < 4; i++) { const hp = new THREE.Path(), hx = -0.135 + i * 0.09; hp.moveTo(hx - 0.022, 0.08); hp.lineTo(hx + 0.022, 0.08); hp.lineTo(hx + 0.022, 0.3); hp.lineTo(hx - 0.022, 0.3); hp.lineTo(hx - 0.022, 0.08); s.holes.push(hp); }
  const bg = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }); const bk = mk(bg, m, ch, [0, 0.46, -0.2]); bk.rotation.x = -0.12;
  for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = mk(rbox(0.045, 0.45, 0.045, 0.012), m, ch, [lx * 0.19, 0.22, lz * 0.18]); l.rotation.set(-lz * 0.08, 0, lx * 0.08); }
  return ch;
}

// ---------------- rumah Pak Amba (eksterior) ----------------
export function buildAmbaHouse(o = {}) {
  const G = new THREE.Group(); G.name = 'ambaHouse';
  const H = buildHeroHouse({ number: '67', w: 9.2, d: 7.4, h: 2.9, wall: '#b9b8a8', trim: '#6f6a5c', roof: '#6a4034', pillar: '#a8a48f' });   // dingin, pudar (bukan kuning-oranye ceria)
  G.add(H.group);
  const gz = o.gz ?? 4.3 + 3.2;                                                                           // halaman depan (kampung: lebih dekat, tenda sampai bibir jalan)
  if (o.slab !== false) mk(rbox(11, 0.06, 7.2, 0.01), std({ color: '#a7a398', roughness: 0.95, map: tex(cv(512, 512, (g, w, h) => { g.fillStyle = '#a9a69b'; g.fillRect(0, 0, w, h); soft(g, w, h, 40, 20, 90, 'rgba(60,60,55,A)', 0.12); g.strokeStyle = 'rgba(50,50,45,.5)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); } }), 11 / 2.5, 7.2 / 2.5) }), G, [0, 0.03, gz - 0.4]);
  // tenda terpal biru + tiang + kursi plastik berbaris + karpet
  const tent = new THREE.Group(); tent.position.set(o.tentX ?? -3.1, 0, gz + 0.9); G.add(tent);
  const tarp = std({ color: '#2b5f9e', roughness: 0.7, side: THREE.DoubleSide });
  for (const x of [-2.1, 2.1]) for (const z of [-1.5, 1.5]) cyl(tent, 0.04, 0.04, 2.5, std({ color: '#c9c9c4', roughness: 0.4, metalness: 0.6 }), x, 1.3, z, 10);
  const roof = mk(new THREE.PlaneGeometry(4.6, 3.4, 10, 8), tarp, tent, [0, 2.5, 0], [-Math.PI / 2, 0, 0]); const pp = roof.geometry.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 1.6) * 0.06 - Math.abs(pp.getY(i)) * 0.03); pp.needsUpdate = true; roof.geometry.computeVertexNormals();
  mk(rbox(4.2, 0.012, 3.1, 0.004), withNM(std({ roughness: 0.95, map: tex(cv(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { g.fillStyle = ((x + y) / 16) % 2 ? '#d9c79a' : '#4f7a4a'; g.fillRect(x, y, 16, 16); } g.fillStyle = '#a33a2a'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); soft(g, w, h, 12, 20, 60, 'rgba(60,40,20,A)', 0.15); }), 3, 2) }), NM.weave, 6, 0.8), tent, [0, 0.012, 0]);   // tikar pandan
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) monobloc(tent, -1.8 + c * 0.9, -1.0 + r * 1.0, rr(-0.12, 0.12), r === 1 && c === 3 ? '#3a6fb0' : '#e6e2d8');
  // dus air mineral gelas bertumpuk + sandal berserakan di teras (khas rumah duka)
  const dus = std({ roughness: 0.9, map: tex(cv(256, 128, (g, w, h) => { g.fillStyle = '#c9a26a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a6fb5'; g.fillRect(20, 30, w - 40, 60); g.fillStyle = '#fff'; g.font = '900 30px Arial'; g.textAlign = 'center'; g.fillText('AIR MINERAL', w / 2, 70); soft(g, w, h, 8, 10, 40, 'rgba(80,50,20,A)', 0.2); }), 1, 1) });
  for (let i = 0; i < 5; i++) mk(rbox(0.4, 0.26, 0.3, 0.01), dus, G, [3.2 + (i % 2) * 0.42, 0.13 + Math.floor(i / 2) * 0.26, 4.35 + (i === 4 ? 0.05 : 0)]).rotation.y = rr(-0.08, 0.08);
  const sandalC = ['#1f5fa8', '#c62a1e', '#2a2a2a', '#3c8a3a', '#d6b02a', '#7a4a2a']; for (let i = 0; i < 16; i++) { const so = mk(new THREE.CylinderGeometry(0.05, 0.05, 0.016, 16), std({ color: sandalC[i % 6], roughness: 0.6 }), G, [-2.4 + rr(0, 4.6), 0.07, 4.2 + rr(0, 0.5)]); so.scale.set(1, 1, 2.4); so.rotation.y = R() * 6; }
  // bendera kuning di tiang bambu, di sisi gerbang
  const fp = new THREE.Group(); fp.position.set(5.1, 0, gz - 0.2); G.add(fp);
  cyl(fp, 0.025, 0.035, 3.2, std({ color: '#8a7a4a', roughness: 0.8 }), 0, 1.6, 0, 8);
  const flag = mk(new THREE.PlaneGeometry(0.55, 0.36, 12, 6), std({ color: '#e8c21c', roughness: 0.7, side: THREE.DoubleSide }), fp, [0.37, 2.95, 0]);
  const fpos = flag.geometry.attributes.position, f0 = Float32Array.from(fpos.array);
  const crowd = []; for (let i = 0; i < 26; i++) crowd.push(new THREE.Vector3(-4.6 + (i % 9) * 0.82 + rr(-0.2, 0.2), 0, gz - 1.0 + Math.floor(i / 9) * 0.9 + rr(-0.2, 0.2)));   // titik siluet kerumunan
  return { group: G, house: H, door: H.door, setDoor: H.setDoor, setGate: H.setGate, crowdSpots: crowd, flagY: 2.95,
    update(t) { for (let i = 0; i < fpos.count; i++) { const x = f0[i * 3], u = x / 0.7 + 0.5; fpos.setZ(i, Math.sin(u * 5 - t * 3) * 0.04 * u); } fpos.needsUpdate = true; } };
}

// ---------------- interior Pak Amba: lorong + pintu kamar (dollhouse, mundur ke -z) ----------------
export function buildAmbaInterior() {
  const G = new THREE.Group(); G.name = 'ambaInterior';
  const W = 3.4, L = 8.0, H = 2.8, z1 = 4.0, z0 = -4.0;
  const wallLo = std({ map: tex(plaster('#7f8a82'), 1 / 2.2, 1 / 2.2), roughness: 0.9, side: THREE.DoubleSide }), wallHi = std({ map: tex(plaster('#cfcab9'), 1 / 2.2, 1 / 2.2), roughness: 0.95, side: THREE.DoubleSide });
  const floor = std({ map: tex(cv(512, 512, (g, w, h) => { const n = 4, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = rr(-8, 8); g.fillStyle = `rgb(${150 + v},${154 + v},${152 + v})`; g.fillRect(x * s, y * s, s, s); g.fillStyle = 'rgba(40,45,45,.55)'; g.fillRect(x * s, y * s, s, 3); g.fillRect(x * s, y * s, 3, s); } soft(g, w, h, 16, 30, 100, 'rgba(255,255,255,A)', 0.08); }), 1 / 1.6, 1 / 1.6), roughness: 0.38 });
  mk(new THREE.BoxGeometry(W + 0.4, 0.2, L + 0.4), floor, G, [0, -0.1, 0]);
  const ceil = mk(new THREE.BoxGeometry(W, 0.1, L), wallHi, G, [0, H + 0.05, 0]); ceil.name = 'ceiling';
  // dinding kiri/kanan: separuh bawah hijau-abu (cat dinding), atas krem; kanan punya jendela, kiri pintu samping
  const sideWall = (sx, win) => { const holes = win ? [{ x: 0, y: 1.0, w: 1.3, h: 1.1 }] : [{ x: -2.4, y: 0, w: 0.95, h: 2.05 }];
    const s = new THREE.Shape(); s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, H); s.lineTo(-L / 2, H); s.lineTo(-L / 2, 0); for (const o of holes) { const p = new THREE.Path(); p.moveTo(o.x - o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y + o.h); p.lineTo(o.x + o.w / 2, o.y); p.lineTo(o.x - o.w / 2, o.y); s.holes.push(p); }
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); g.translate(0, 0, -0.06); const uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i), ps.getY(i));
    const m = mk(g, wallHi, G, [sx * W / 2, 0, 0], [0, -sx * Math.PI / 2, 0]); mk(new THREE.BoxGeometry(0.02, 1.0, L), wallLo, G, [sx * (W / 2 - 0.07), 0.5, 0]); return m; };
  sideWall(-1, false); sideWall(1, true);
  // dinding ujung (z=-4) dengan bukaan pintu kamar di tengah (1.0 x 2.1), + kusen + lintel tempat 'gantung'
  const DW = 1.0, DH = 2.1, endZ = -3.0;
  const es = new THREE.Shape(); es.moveTo(-W / 2, 0); es.lineTo(W / 2, 0); es.lineTo(W / 2, H); es.lineTo(-W / 2, H); es.lineTo(-W / 2, 0); const eh = new THREE.Path(); eh.moveTo(-DW / 2, 0); eh.lineTo(-DW / 2, DH); eh.lineTo(DW / 2, DH); eh.lineTo(DW / 2, 0); eh.lineTo(-DW / 2, 0); es.holes.push(eh);
  const eg = new THREE.ExtrudeGeometry(es, { depth: 0.14, bevelEnabled: false }); eg.translate(0, 0, -0.07); { const uv = eg.attributes.uv, ps = eg.attributes.position; for (let i = 0; i < ps.count; i++) uv.setXY(i, ps.getX(i), ps.getY(i)); }
  mk(eg, wallHi, G, [0, 0, endZ]); mk(new THREE.BoxGeometry(W - 0.02, 1.0, 0.02), wallLo, G, [0, 0.5, endZ + 0.08]);
  const frameM = std({ map: tex(planks('#5a3720'), 1, 1), roughness: 0.65 });
  box(G, DW + 0.2, 0.1, 0.22, frameM, 0, DH + 0.05, endZ, 0.01); for (const s of [-1, 1]) box(G, 0.1, DH, 0.22, frameM, s * (DW / 2 + 0.05), DH / 2, endZ, 0.01);
  const hang = new THREE.Group(); hang.position.set(0, DH, endZ + 0.12); hang.name = 'hangSlot'; G.add(hang);   // titik gantung: menghadap +z (membelakangi kamera dari lorong = model Pak Amba menghadap -z)
  // daun pintu kamar, engsel kiri, setengah terbuka (jadi foreground)
  const hinge = new THREE.Group(); hinge.position.set(-DW / 2, 0, endZ + 0.08); G.add(hinge);
  const leaf = mk(rbox(DW - 0.02, DH - 0.02, 0.05, 0.01), std({ map: tex(planks('#7a4a2a'), 1, 1), roughness: 0.6 }), hinge, [DW / 2, DH / 2, 0]); mk(new THREE.SphereGeometry(0.03, 10, 8), std({ color: '#d6a640', metalness: 0.9, roughness: 0.3 }), hinge, [DW - 0.1, 1.0, 0.04]);
  // kamar di balik pintu: gelap, jendela dengan cahaya dingin, tirai, bagian ranjang
  const bed = new THREE.Group(); bed.position.set(0, 0, -5.4); G.add(bed);
  mk(new THREE.BoxGeometry(3.4, 0.08, 3.4), floor, bed, [0, 0.04, 0]); mk(new THREE.BoxGeometry(3.4, H, 0.12), wallHi, bed, [0, H / 2, -1.7]); for (const s of [-1, 1]) mk(new THREE.BoxGeometry(0.12, H, 3.4), wallHi, bed, [s * 1.7, H / 2, 0]);
  box(bed, 1.6, 0.4, 2.0, std({ color: '#6a5a4a', roughness: 0.8 }), 0.9, 0.3, -0.5, 0.03); box(bed, 1.5, 0.18, 1.9, std({ color: '#b9b3c4', roughness: 0.95 }), 0.9, 0.58, -0.5, 0.06);
  const winM = mk(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ color: '#cfe0ff' }), bed, [-1.62, 1.5, -0.4], [0, Math.PI / 2, 0]);
  for (const s of [-1, 1]) box(bed, 0.04, 1.5, 0.5, std({ color: '#8a8fa8', roughness: 1 }), -1.6, 1.4, -0.4 + s * 0.7, 0.01);
  // lorong: rak sepatu, bangku, foto keluarga, jam dinding, lampu gantung dingin, pot, sandal
  box(G, 0.5, 0.5, 0.9, std({ map: tex(planks('#6b4a2f', true)), roughness: 0.7 }), -1.45, 0.25, 1.2, 0.01);
  for (let i = 0; i < 3; i++) { const sh = box(G, 0.12, 0.05, 0.28, std({ color: ['#1f1f1f', '#8a5a34', '#2a4a7a'][i], roughness: 0.6 }), -1.45, 0.52, 0.95 + i * 0.25, 0.01); sh.rotation.y = rr(-0.3, 0.3); }
  for (const [z, c] of [[-0.6, '#b8896a'], [0.2, '#a8b8a0'], [0.9, '#c9b090']]) { box(G, 0.03, 0.34, 0.26, std({ color: '#4a3220' }), -W / 2 + 0.1, 1.7, z, 0.005); box(G, 0.025, 0.28, 0.2, std({ color: c, roughness: 0.9 }), -W / 2 + 0.115, 1.7, z, 0.002); }
  const clk = cyl(G, 0.2, 0.2, 0.04, std({ color: '#efe9d8', roughness: 0.5 }), W / 2 - 0.1, 2.15, -1.6, 28); clk.rotation.z = Math.PI / 2; for (const [h, a] of [[0.13, 0.3], [0.09, 3.9]]) { const hd = box(G, 0.012, h, 0.01, std({ color: '#222' }), W / 2 - 0.125, 2.15 + Math.cos(a) * h / 2, -1.6 + Math.sin(a) * h / 2, 0.002); }
  cyl(G, 0.006, 0.006, 0.4, std({ color: '#222' }), 0, H - 0.2, 0.5, 6); const lamp = mk(new THREE.ConeGeometry(0.22, 0.2, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#e6eefc', emissive: '#9fb8e8', emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 0.6 }), G, [0, H - 0.5, 0.5]);
  // cahaya dingin dan redup: bola lampu kecil + cahaya jendela
  const L1 = new THREE.PointLight('#bcd0ff', 2.2, 8, 2); L1.position.set(0, H - 1.1, 0.5); G.add(L1);
  const L2 = new THREE.PointLight('#a8bce8', 1.6, 6, 2); L2.position.set(1.2, 1.7, -1.0); G.add(L2);
  const L3 = new THREE.PointLight('#cfe0ff', 9, 7, 2); L3.position.set(0.1, 2.0, -5.4); G.add(L3);   // bedroom window light: backlights the doorway (silhouette)
  return { group: G, hang, door: { leaf, hinge }, setDoor(u) { hinge.rotation.y = -1.45 * clamp01(u); }, ceiling: ceil,
    anchors: { entry: new THREE.Vector3(0, 0, z1 - 0.6), doorway: new THREE.Vector3(0, 0, endZ), hallLen: L, roomCentre: new THREE.Vector3(0, 0, -5.4) },
    lights: [L1, L2, L3], setMood(k) { L1.intensity = 2.2 * k; L2.intensity = 1.6 * k; L3.intensity = 9 * k; } };
}

// ---------------- WhatsApp (dark mode, semua teks putih) ----------------
export const WA_GROUP = { title: 'GajeLu Gang', members: ['Satria', 'Budi Tubles', 'Reyhan WhatsApp', 'Adit Kalkulus'] };
export const WA_MSGS = [   // t = awal ujaran di VO (detik), who: nama anggota; mine = pesan Satria (kanan)
  { who: 'Satria', text: 'Woi, pada kosong nggak? Ngebakso yuk!', t: 18.40, mine: true },
  { who: 'Reyhan WhatsApp', text: 'Gas!', t: 20.38 },
  { who: 'Budi Tubles', text: 'Di mana?', t: 21.48 },
  { who: 'Satria', text: 'Belum tahu, cari aja nanti.', t: 22.22, mine: true },
  { who: 'Adit Kalkulus', text: 'Lah, ngajak ngebakso tapi tempatnya belum tahu?', t: 24.52 },
  { who: 'Satria', text: 'Yang penting kumpul dulu.', t: 28.54, mine: true },
];
const AV = { 'Satria': '#e0a526', 'Budi Tubles': '#8a5a34', 'Reyhan WhatsApp': '#3a9a5a', 'Adit Kalkulus': '#4a7ac8' };
export function drawWhatsApp(g, W, H, t, o = {}) {
  const s = W / 1080, msgs = o.msgs || WA_MSGS, avatars = o.avatars || {}, title = o.title || WA_GROUP.title;
  g.save(); g.clearRect(0, 0, W, H); g.scale(s, s); const w = 1080, h = H / s;
  g.fillStyle = '#0b141a'; g.fillRect(0, 0, w, h);                                                       // latar chat gelap + doodle samar
  g.globalAlpha = 0.06; g.strokeStyle = '#8fb2c0'; g.lineWidth = 3; for (let i = 0; i < 60; i++) { const x = (i * 197) % w, y = (i * 331) % h; g.beginPath(); g.arc(x, y, 18 + (i % 4) * 6, 0, 6.28); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = '#1f2c34'; g.fillRect(0, 0, w, 220);                                                       // header
  g.fillStyle = '#fff'; g.font = '500 30px Arial'; g.textAlign = 'left'; g.fillText('9:41', 60, 62); g.textAlign = 'right'; g.fillText('5G  ▮▮▮  87%', w - 50, 62);
  g.textAlign = 'left'; g.font = '600 56px Arial'; g.fillText('‹', 40, 160);
  g.fillStyle = '#2f9a6a'; g.beginPath(); g.arc(160, 148, 46, 0, 6.28); g.fill(); g.fillStyle = '#fff'; g.font = '700 38px Arial'; g.textAlign = 'center'; g.fillText('GG', 160, 162);
  g.textAlign = 'left'; g.font = '600 44px Arial'; g.fillText(title, 230, 140); g.font = '400 27px Arial'; g.fillStyle = '#c9d4d9'; g.fillText(WA_GROUP.members.join(', '), 230, 182);
  // layout semua pesan, lalu scroll supaya pesan terbaru selalu di atas keyboard
  const FONT = '400 44px Arial', maxW = 620; g.font = FONT; const items = []; let y = 0;
  for (const m of msgs) { const words = m.text.split(' '), lines = []; let cur = ''; for (const wd of words) { const tt = cur ? cur + ' ' + wd : wd; if (g.measureText(tt).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
    const bw = Math.max(...lines.map((l) => g.measureText(l).width), g.measureText(m.who).width * 0.8) + 70, bh = lines.length * 58 + (m.mine ? 56 : 104); items.push({ m, lines, bw, bh, y }); y += bh + 26; }
  const view = h - 220 - 190, appear = (m) => m.t - (o.lead ?? 0), vis = items.filter((it) => t >= appear(it.m)), last = vis[vis.length - 1];
  const bottom = (it) => it.y + it.bh; let off = 0; if (last) { const k = ss(0, 0.35, t - appear(last.m)); const prev = vis[vis.length - 2]; off = Math.max(0, bottom(prev || { y: 0, bh: 0 }) - view + 40) * (1 - k) + Math.max(0, bottom(last) - view + 40) * k; }
  g.save(); g.beginPath(); g.rect(0, 220, w, view + 190); g.clip();
  for (const it of vis) { const m = it.m, k = ss(0, 0.22, t - appear(m)), by = 250 + it.y - off + (1 - k) * 30, bx = m.mine ? w - 40 - it.bw : 40; if (by > h) continue;
    g.globalAlpha = k; if (!m.mine) { g.fillStyle = AV[m.who] || '#667'; g.beginPath(); g.arc(bx + 6, by + 30, 0, 0, 0); g.fill(); }
    g.fillStyle = m.mine ? '#005c4b' : '#202c33'; g.beginPath(); g.roundRect(bx, by, it.bw, it.bh, 28); g.fill();
    let ty = by + 56; if (!m.mine) { g.fillStyle = AV[m.who] ? '#7fe0b0' : '#fff'; g.font = '600 32px Arial'; g.textAlign = 'left'; g.fillStyle = ({ 'Budi Tubles': '#d2a47c', 'Reyhan WhatsApp': '#f2c14e', 'Adit Kalkulus': '#c3c6cc' })[m.who] || '#fff'; g.fillText(m.who, bx + 34, ty); ty += 56; }
    g.fillStyle = '#fff'; g.font = FONT; g.textAlign = 'left'; for (const l of it.lines) { g.fillText(l, bx + 34, ty); ty += 58; }
    g.fillStyle = '#9fb3bb'; g.font = '400 24px Arial'; g.textAlign = 'right'; g.fillText('9:41' + (m.mine ? ' ✓✓' : ''), bx + it.bw - 22, by + it.bh - 14); g.globalAlpha = 1; }
  // typing indicator: pengirim berikutnya mengetik sebelum pesan muncul
  const nxt = items.find((it) => t < appear(it.m)), typeLead = o.typeLead ?? 0.7;
  if (nxt && t >= appear(nxt.m) - typeLead && !nxt.m.mine) { const by = 250 + (last ? last.y + last.bh + 26 : 0) - off, bx = 40, a = ss(0, 0.2, t - (appear(nxt.m) - typeLead));
    g.globalAlpha = a; g.fillStyle = '#202c33'; g.beginPath(); g.roundRect(bx, by, 190, 84, 42); g.fill(); g.fillStyle = '#9fb3bb'; for (let i = 0; i < 3; i++) { const bounce = Math.max(0, Math.sin(t * 9 - i * 0.9)); g.beginPath(); g.arc(bx + 56 + i * 40, by + 42 - bounce * 9, 10, 0, 6.28); g.fill(); } g.globalAlpha = 1; }
  g.restore();
  g.fillStyle = '#1f2c34'; g.fillRect(0, h - 190, w, 190); g.fillStyle = '#2a3942'; g.beginPath(); g.roundRect(40, h - 160, w - 200, 100, 50); g.fill(); g.fillStyle = '#8696a0'; g.font = '400 38px Arial'; g.textAlign = 'left'; g.fillText('Pesan', 100, h - 95);
  g.fillStyle = '#00a884'; g.beginPath(); g.arc(w - 80, h - 110, 52, 0, 6.28); g.fill();
  for (const tp of (o.taps || [])) { const u = (t - tp.t) / 0.5; if (u < 0 || u > 1) continue; g.globalAlpha = 0.5 * (1 - u); g.fillStyle = '#fff'; g.beginPath(); g.arc(tp.x, tp.y, 30 + u * 60, 0, 6.28); g.fill(); g.globalAlpha = 1; }     // sentuhan layar
  if (o.notif) { const n = o.notif, u = (t - n.t) / 3.2; if (u >= 0 && u <= 1) { const yy = -160 + 220 * Math.min(ss(0, 0.12, u), 1 - ss(0.85, 1, u)); g.fillStyle = '#2a3942'; g.beginPath(); g.roundRect(40, yy, w - 80, 150, 36); g.fill(); g.fillStyle = '#00a884'; g.beginPath(); g.arc(120, yy + 75, 40, 0, 6.28); g.fill(); g.fillStyle = '#fff'; g.font = '600 36px Arial'; g.textAlign = 'left'; g.fillText(n.title, 190, yy + 62); g.font = '400 32px Arial'; g.fillStyle = '#c9d4d9'; g.fillText(n.text, 190, yy + 108); } }
  g.restore();
}

// ---------------- insert alamat full-screen ----------------
export function drawAddressCard(g, W, H, t) {
  const s = W / 1080; g.save(); g.scale(s, s); const w = 1080, h = H / s;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2430'); gr.addColorStop(1, '#0d1118'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const a = ss(0, 0.5, t), b = ss(0.35, 0.85, t); g.textAlign = 'center'; g.fillStyle = '#fff';
  g.globalAlpha = a; g.font = '900 108px Oswald, Arial Black, sans-serif'; g.fillText('JL. GAJELU', w / 2, h / 2 - 150); g.font = '900 190px Oswald, Arial Black, sans-serif'; g.fillText('NOMOR 67', w / 2, h / 2 + 30);
  g.globalAlpha = b; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 300 * b, h / 2 + 90); g.lineTo(w / 2 + 300 * b, h / 2 + 90); g.stroke(); g.font = '800 96px Oswald, Arial Black, sans-serif'; g.fillText('RUMAH PAK AMBA', w / 2, h / 2 + 220); g.globalAlpha = 1; g.restore();
}
