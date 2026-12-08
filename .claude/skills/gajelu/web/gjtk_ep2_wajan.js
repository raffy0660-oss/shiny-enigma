// =====================================================================================================================
// Ep2 - WAJAN RAKSASA Koh Wilim: wajan besi cor 3,2 m di atas tungku bata + kayu bakar, penuh minyak panas bergelembung dan gunungan 1000 kg gorengan
// (bakwan, tahu, tempe, pisang goreng, risol), uap, nyala api di mulut tungku, serokan raksasa. Deterministik dari t / parameter. Meter, tanah y=0, mulut tungku menghadap +z.
// buildWajanRaksasa({ gorengan, seed, count }) -> { group, update(t), setSteam(u), setFire(u), anchors:{ rim, oilY, heapTop, mouth, radius } }
// =====================================================================================================================
import * as THREE from 'three';
import { TAU, clamp01, ss, lerp, rng, cvs, ctex, std, vnoise, fbm, pixCanvas, normalFromCanvas, hexRGB, rbox, lathe, mkm, contactShadow, V3 } from './gjtk_core.js';
import { toyMat } from './gjtk_ep2_core.js';

const R = 1.6, DEP = 0.82, Y0 = 0.62;                    // jari-jari mulut wajan, kedalaman, tinggi dasar wajan dari tanah
const bowlY = (r) => DEP * Math.pow(Math.min(1, r / R), 2.3);

// ---- tekstur gorengan: emas renyah dengan bintik karamel, serpih sayur ----
function fryCC(kind, seed) {
  const n = vnoise(seed), n2 = vnoise(seed + 7), r = rng(seed);
  const pal = { bakwan: ['#d9962f', '#a85d17', '#f1c260'], tahu: ['#e3a93f', '#b8702a', '#f4d27a'], tempe: ['#cf8a2a', '#7a4514', '#e8b650'], pisang: ['#d18a26', '#8c4a12', '#efc15a'], risol: ['#d6892a', '#9a5516', '#f0bf58'] }[kind].map(hexRGB);
  const flecks = Array.from({ length: kind === 'bakwan' ? 80 : 20 }, () => ({ x: r(), y: r(), s: 0.01 + r() * 0.025, c: r() < 0.5 ? [112, 150, 52] : [226, 120, 40] }));
  return pixCanvas(256, 256, (x, y, w, h) => { const u = x / w, v = y / h, f = fbm(n, u * 9, v * 9, 4), lace = Math.pow(Math.abs(Math.sin(fbm(n2, u * 14, v * 14, 3) * 13)), 3), crisp = 0.65 + f * 0.7, k = pal[0].map((c, i) => lerp(pal[1][i], pal[2][i], clamp01(crisp + lace * 0.25 - 0.35)));
    let c = [k[0], k[1], k[2]]; if (kind === 'tempe') { const sp = n2(x * 0.35, y * 0.35); if (sp > 0.62) c = [c[0] * 0.38, c[1] * 0.32, c[2] * 0.25]; }
    if (kind === 'bakwan') for (const fl of flecks) { const d = Math.hypot(u - fl.x, v - fl.y); if (d < fl.s) { const a = 1 - d / fl.s; c = [lerp(c[0], fl.c[0], a * 0.9), lerp(c[1], fl.c[1], a * 0.9), lerp(c[2], fl.c[2], a * 0.9)]; } }
    return [c[0], c[1], c[2], 0.45 + f * 0.5 + lace * 0.15]; });
}
const fryMat = (kind, seed) => { const cc = fryCC(kind, seed), map = ctex(cc.color, { rx: 1, ry: 1 }), nm = normalFromCanvas(cc.height, 3.2); return new THREE.MeshPhysicalMaterial({ map, normalMap: nm, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.35, envMapIntensity: 0.9 }); };
const lumpy = (g, seed, amp, freq) => { const n = vnoise(seed), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (fbm(n, x * freq + 5, z * freq + y * freq * 0.7, 3) - 0.5) * amp; p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; };
function fryGeo(kind, seed) {
  if (kind === 'bakwan') { const g = lumpy(new THREE.IcosahedronGeometry(1, 3), seed, 0.9, 1.6); g.scale(1.0, 0.5, 0.9); return g; }
  if (kind === 'tahu') { const g = new THREE.BoxGeometry(1, 0.62, 1, 8, 5, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), pf = 1 - Math.min(1, (x * x + z * z) * 1.1); p.setY(i, y + (y > 0 ? 0.1 * pf : 0)); const r = Math.max(Math.abs(x), Math.abs(z)); const e = 0.08 * Math.pow(Math.max(0, (Math.max(Math.abs(x), Math.abs(y) * 1.6, Math.abs(z)) - 0.38) * 3), 1.5); p.setX(i, x * (1 - e)); p.setZ(i, z * (1 - e)); } return lumpy(g, seed, 0.18, 2.5); }
  if (kind === 'tempe') { const g = new THREE.BoxGeometry(1.25, 0.2, 0.72, 8, 2, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = 0.06 * Math.sin(x * 9 + seed) * Math.sin(z * 7); p.setY(i, p.getY(i) + e * (p.getY(i) > 0 ? 1 : 0.4)); } return lumpy(g, seed, 0.14, 2.2); }
  if (kind === 'pisang') { const c = new THREE.CatmullRomCurve3([V3(-0.62, -0.05, 0), V3(-0.3, 0.05, 0.02), V3(0.05, 0.08, 0), V3(0.38, 0.02, -0.03), V3(0.64, -0.12, 0)]), g = new THREE.TubeGeometry(c, 20, 0.17, 12, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 13) / 20, k = 0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, u * 1.05 + 0.02)); const cx = c.getPoint(Math.min(1, u)); p.setXYZ(i, cx.x + (p.getX(i) - cx.x) * k, cx.y + (p.getY(i) - cx.y) * k * 0.9, cx.z + (p.getZ(i) - cx.z) * k); } g.computeVertexNormals(); return lumpy(g, seed, 0.12, 3); }
  const g = lumpy(new THREE.SphereGeometry(1, 24, 14), seed, 0.25, 2.2); g.scale(1.05, 0.36, 0.72); return g;   // risol: bulan sabit gepeng
}
const FRY = [['bakwan', 0.34, 0.27], ['tahu', 0.2, 0.2], ['tempe', 0.2, 0.19], ['pisang', 0.14, 0.26], ['risol', 0.12, 0.25]];   // [jenis, bagian, ukuran m]

const smokeTex = () => { const r = rng(3), c = cvs(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const x = 64 + (r() - 0.5) * 50, y = 64 + (r() - 0.5) * 50, rad = 18 + r() * 22, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } const e = g.createRadialGradient(64, 64, 20, 64, 64, 64); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = e; g.fillRect(0, 0, w, h); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const flameTex = () => { const c = cvs(128, 256, (g, w, h) => { const gr = g.createRadialGradient(64, 190, 6, 64, 150, 120); gr.addColorStop(0, 'rgba(255,250,190,1)'); gr.addColorStop(0.25, 'rgba(255,190,60,.95)'); gr.addColorStop(0.6, 'rgba(238,92,24,.55)'); gr.addColorStop(1, 'rgba(238,92,24,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(64, 4); g.bezierCurveTo(96, 80, 124, 140, 100, 220); g.bezierCurveTo(88, 250, 40, 250, 28, 220); g.bezierCurveTo(4, 140, 32, 80, 64, 4); g.fill(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function buildWajanRaksasa({ gorengan = 1, seed = 11, count = 950 } = {}) {
  const G = new THREE.Group(); G.name = 'wajan_raksasa'; const rn = rng(seed), n = vnoise(seed);
  // ---------- tungku bata ----------
  const brickCC = pixCanvas(256, 128, (x, y, w, h) => { const rowH = 32, row = Math.floor(y / rowH), ox = (row % 2) * 64, bx = (x + ox) % 128, mortar = (y % rowH < 3 || bx < 3) ? 1 : 0, f = fbm(n, x * 0.05, y * 0.05, 3), k = 0.82 + f * 0.36 + (n(Math.floor((x + ox) / 128) * 7.1, row * 3.3) - 0.5) * 0.3; const soot = 1 - clamp01((y / h)) * 0.0; return mortar ? [196, 178, 150, 0.3] : [172 * k, 82 * k, 58 * k, 0.6 + f * 0.3]; });
  const brickM = new THREE.MeshStandardMaterial({ map: ctex(brickCC.color, { rx: 1, ry: 1 }), normalMap: normalFromCanvas(brickCC.height, 2.6), roughness: 0.88, envMapIntensity: 0.5 });
  const NB = 24, rows = 6, bh = 0.13, bd = 0.2, bl = 0.46, brR = 1.02;
  const bricks = new THREE.InstancedMesh(rbox(bl, bh * 0.94, bd, 0.025, 2), brickM, NB * rows), dm = new THREE.Object3D(); let bi = 0, nb = 0;
  for (let rI = 0; rI < rows; rI++) for (let i = 0; i < NB; i++) { const a = (i + (rI % 2) * 0.5) / NB * TAU; const front = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))); if (rI < 3 && front < 0.62) continue;   // mulut tungku di depan (+z)
    dm.position.set(Math.cos(a) * brR, 0.07 + rI * bh, Math.sin(a) * brR); dm.rotation.set(0, -a + Math.PI / 2 + (rn() - 0.5) * 0.05, 0); dm.updateMatrix(); bricks.setMatrixAt(bi++, dm.matrix); nb++; }
  bricks.count = nb; bricks.castShadow = true; bricks.receiveShadow = true; G.add(bricks);
  { const ap = new THREE.Mesh(new THREE.TorusGeometry(brR, 0.14, 10, 48), toyMat('#3a3030', { seed: 5, rough: 0.9 })); ap.rotation.x = Math.PI / 2; ap.position.y = 0.05; ap.scale.set(1.15, 1.15, 0.5); G.add(ap); }
  // jelaga di atas mulut tungku
  { const sc = cvs(256, 128, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 5, 128, 128, 120); gr.addColorStop(0, 'rgba(10,6,6,.85)'); gr.addColorStop(1, 'rgba(10,6,6,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshBasicMaterial({ map: ctex(sc, { wrap: false }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(0, 0.55, brR + 0.12); G.add(m); }
  // kayu bakar + bara
  const bark = new THREE.MeshStandardMaterial({ map: ctex(pixCanvas(128, 128, (x, y) => { const k = 0.7 + fbm(n, x * 0.04, y * 0.4, 3) * 0.6; return [120 * k, 80 * k, 52 * k, 0.5 + fbm(n, x * 0.04, y * 0.4, 3) * 0.4]; }).color, { rx: 2, ry: 1 }), roughness: 0.95 });
  for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.34; const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.95, 10), bark); log.position.set(Math.sin(a) * 0.55, 0.12 + (i % 2) * 0.07, 0.85 - Math.abs(a) * 0.15); log.rotation.set(Math.PI / 2 - 0.1, 0, a * 0.8 + 0.5 * (i % 2 ? 1 : -1)); log.castShadow = true; G.add(log); }
  const embers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 1), new THREE.MeshStandardMaterial({ color: '#2a0f06', emissive: '#ff5a1a', emissiveIntensity: 2.2, roughness: 0.6 }), 26);
  for (let i = 0; i < 26; i++) { dm.position.set((rn() - 0.5) * 1.1, 0.07 + rn() * 0.06, 0.4 + rn() * 0.7); dm.scale.setScalar(0.7 + rn() * 0.9); dm.rotation.set(rn() * 3, rn() * 3, rn() * 3); dm.updateMatrix(); embers.setMatrixAt(i, dm.matrix); } dm.scale.setScalar(1); embers.castShadow = false; G.add(embers);
  const fl = []; const flT = flameTex(); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.0), new THREE.MeshBasicMaterial({ map: flT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.9, fog: false })); m.position.set((i - 4) * 0.12, 0.45, 0.55 + (i % 3) * 0.12); m.rotation.y = i * 0.7; m.userData.ph = i * 0.9; m.userData.noOutline = true; m.renderOrder = 5; G.add(m); fl.push(m); }
  const fireL = new THREE.PointLight('#ff7a2a', 6, 4.5, 2); fireL.position.set(0, 0.5, 0.9); G.add(fireL);
  // ---------- wajan ----------
  const wok = new THREE.Group(); wok.position.y = Y0; G.add(wok);
  const prof = []; const S = 30; for (let i = 0; i <= S; i++) { const r = R * i / S; prof.push([r, bowlY(r)]); } prof.push([R + 0.02, DEP + 0.015], [R + 0.05, DEP + 0.035], [R - 0.01, DEP + 0.05]); const th = 0.045; for (let i = S; i >= 0; i--) { const r = R * i / S * 0.992; prof.push([Math.max(0.0, r - th * 0.4), bowlY(r) + th]); }
  const ironCC = pixCanvas(512, 512, (x, y, w, h) => { const u = x / w, v = y / h, dents = fbm(n, u * 22, v * 22, 3), fine = n(x * 0.8, y * 0.8), k = 0.55 + dents * 0.5 + (fine - 0.5) * 0.12, heat = Math.pow(v, 2.5);   // v: 0 = dasar, 1 = bibir
    return [(54 + 60 * heat) * k, (46 + 38 * heat) * k, (42 + 30 * heat) * k, 0.4 + dents * 0.7]; });
  const ironM = new THREE.MeshPhysicalMaterial({ map: ctex(ironCC.color, { rx: 4, ry: 1 }), normalMap: normalFromCanvas(ironCC.height, 3.2), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.5, metalness: 0.7, envMapIntensity: 1.1, side: THREE.DoubleSide });
  const bowl = new THREE.Mesh(lathe(prof, 72), ironM); bowl.castShadow = true; bowl.receiveShadow = true; wok.add(bowl);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 12, 30), toyMat('#2c2828', { seed: 9, rough: 0.5, metal: 0.6 })); h.position.set(s * (R + 0.18), DEP - 0.1, 0); h.rotation.y = Math.PI / 2; h.scale.set(1, 1.15, 1); h.castShadow = true; wok.add(h); const bk = new THREE.Mesh(rbox(0.22, 0.1, 0.18, 0.04, 2), toyMat('#2c2828', { seed: 9, rough: 0.5, metal: 0.6 })); bk.position.set(s * (R - 0.04), DEP - 0.02, 0); wok.add(bk); }
  // ---------- minyak ----------
  const yO = 0.52, rO = R * Math.pow(yO / DEP, 1 / 2.3);
  const rip = cvs(256, 256, (g, w, h) => { const nn = vnoise(13); const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = fbm(nn, x * 0.04, y * 0.04, 4), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = v * 255; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
  const rN = normalFromCanvas(rip, 5); rN.repeat.set(3, 3);
  const oil = new THREE.Mesh(new THREE.CircleGeometry(rO, 64), new THREE.MeshPhysicalMaterial({ color: '#c8741a', roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.93, normalMap: rN, normalScale: new THREE.Vector2(0.6, 0.6), envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.03 })); oil.rotation.x = -Math.PI / 2; oil.position.y = yO; oil.userData.oil = true; wok.add(oil);
  const NBUB = 160, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#ffe3a0', roughness: 0.05, transparent: true, opacity: 0.8, envMapIntensity: 2.4, clearcoat: 1 }), NBUB); bub.castShadow = false; wok.add(bub);
  const bd0 = Array.from({ length: NBUB }, () => { const a = rn() * TAU, rr = Math.sqrt(rn()) * rO * 0.96; return { x: Math.cos(a) * rr, z: Math.sin(a) * rr, ph: rn(), sp: 0.5 + rn() * 1.0, s: 0.4 + rn() * 1.2 }; });
  // ---------- gorengan: gunungan ----------
  const heapH = 0.7 * gorengan, items = []; const total = count;
  for (const [kind, frac, size] of FRY) { const cnt = Math.round(total * frac * gorengan), mat = fryMat(kind, seed + kind.length * 13), geo = fryGeo(kind, seed + kind.length), im = new THREE.InstancedMesh(geo, mat, Math.max(1, cnt)); im.castShadow = true; im.receiveShadow = true; im.name = 'gorengan_' + kind;
    for (let i = 0; i < cnt; i++) { const a = rn() * TAU, outer = rn() < 0.07, k = outer ? 0.7 + rn() * 0.14 : Math.pow(rn(), 0.62) * 0.7, rr = k * rO, hy0 = outer ? yO + 0.04 : yO + heapH * (1 - Math.pow(rr / (rO * 0.7), 2.0)) - rn() * 0.26, hy = Math.max(hy0, bowlY(rr + 0.2) + 0.12, yO + 0.03), sc = size * (0.82 + rn() * 0.4);
      dm.position.set(Math.cos(a) * rr, hy + 0.02, Math.sin(a) * rr); const sl = Math.pow(rr / rO, 1.5) * 0.6; dm.rotation.set((rn() - 0.5) * 0.9 + Math.sin(a) * sl, rn() * TAU, (rn() - 0.5) * 0.9 - Math.cos(a) * sl); dm.scale.setScalar(sc * 1.0); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix);
      const c = new THREE.Color().setHSL(0.085 + (rn() - 0.5) * 0.04, 0.3 * rn(), 0.74 + rn() * 0.42); im.setColorAt(i, c); }
    im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; wok.add(im); items.push(im); }
  // ---------- uap ----------
  const steamG = new THREE.Group(); G.add(steamG); const sT = smokeTex(), spr = [];
  for (let i = 0; i < 34; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: sT, transparent: true, depthWrite: false, opacity: 0, color: '#fff3df', fog: true })); m.userData = { ph: rn(), x: (rn() - 0.5) * 2.6, z: (rn() - 0.5) * 2.6, sp: 0.5 + rn() * 0.4, s: 0.8 + rn() * 1.1 }; m.renderOrder = 6; steamG.add(m); spr.push(m); }
  // ---------- serokan raksasa (bersandar di bibir wajan) ----------
  { const sk = new THREE.Group(); sk.position.set(R * 0.55, Y0 + DEP + 0.02, R * 0.78); sk.rotation.set(0.0, -0.6, 0); G.add(sk); const wood = toyMat('#b78a4a', { seed: 17, rough: 0.7 });
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 3.4, 12), wood); hd.rotation.x = Math.PI / 2 - 0.35; hd.position.set(0, 0.5, 0.9); hd.castShadow = true; sk.add(hd);
    const bs = new THREE.Group(); bs.position.set(0, -0.35, -0.55); bs.rotation.x = -0.35; sk.add(bs); const tor = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 8, 40), toyMat('#cfd5dc', { seed: 3, rough: 0.3, metal: 0.85 })); bs.add(tor);
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.46, 40), new THREE.MeshStandardMaterial({ color: '#cfd5dc', metalness: 0.85, roughness: 0.3, alphaMap: ctex(cvs(128, 128, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 3; for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }), { srgb: false, wrap: false }), transparent: true, side: THREE.DoubleSide })); bs.add(mesh); }
  contactShadow(G, 0, 0.1, 4.6, 4.6, { strength: 0.5, color: '30,24,24' });
  const api = { group: G, wok, items, oil, anchors: { rim: V3(0, Y0 + DEP, 0), oilY: Y0 + yO, heapTop: V3(0, Y0 + yO + heapH, 0), mouth: V3(0, 0.4, brR + 0.2), radius: R }, steam: 1, fire: 1,
    setSteam(u) { api.steam = u; steamG.visible = u > 0; }, setFire(u) { api.fire = u; fireL.intensity = 6 * u; for (const m of fl) m.visible = u > 0; embers.material.emissiveIntensity = 2.2 * u; },
    update(t) { const d = new THREE.Object3D();
      for (let i = 0; i < NBUB; i++) { const b = bd0[i], ph = (t * b.sp * 0.6 + b.ph) % 1, s = b.s * Math.sin(Math.PI * ph); d.position.set(b.x, yO + 0.006 + s * 0.012, b.z); d.scale.set(s, s * 0.7, s); d.updateMatrix(); bub.setMatrixAt(i, d.matrix); } bub.instanceMatrix.needsUpdate = true; rN.offset.set(t * 0.02, -t * 0.03);
      for (const m of fl) { const k = m.userData.ph, f = 0.8 + 0.35 * Math.sin(t * 11 + k * 2.3) * Math.sin(t * 7.3 + k); m.scale.set(0.9 + 0.2 * Math.sin(t * 9 + k), f * api.fire, 1); m.position.y = 0.2 + 0.5 * f * api.fire * 0.5; m.material.opacity = 0.65 + 0.3 * Math.sin(t * 13 + k); }
      fireL.intensity = 6 * api.fire * (0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5.1));
      for (const s of spr) { const u = s.userData, ph = (t * 0.22 * u.sp + u.ph) % 1; s.position.set(u.x * (0.6 + ph * 0.4) + Math.sin(t * 0.7 + u.ph * 9) * 0.25 * ph, Y0 + yO + heapH * 0.8 + ph * 3.2, u.z * (0.6 + ph * 0.4)); const sc = (1.3 + ph * 2.6) * u.s; s.scale.set(sc, sc, 1); s.material.opacity = Math.sin(Math.PI * ph) * 0.3 * api.steam; } } };
  G.userData.api = api; return api;
}
