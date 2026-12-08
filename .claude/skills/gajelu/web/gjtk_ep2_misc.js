// =====================================================================================================================
// Ep2 - aset lain: DIAMOND PLAY BUTTON (plakat chrome bersegi + kristal segitiga, mengikuti referensi Irav), KOPER UANG 5 miliar (koper kulit hitam terbuka, sudut emas, tumpukan uang berpita),
// MEJA WARUNG (meja kayu panjang + bangku + toples kerupuk + gelas teh + piring gorengan), HUJAN deras (garis hujan + percikan + genangan).
// Semua deterministik dari t / parameter. Meter, tanah y=0.
// =====================================================================================================================
import * as THREE from 'three';
import { TAU, clamp01, ss, lerp, rng, cvs, ctex, std, vnoise, fbm, pixCanvas, normalFromCanvas, hexRGB, rbox, mkm, contactShadow, V3 } from './gjtk_core.js';
import { toyMat, decalText } from './gjtk_ep2_core.js';

// ====================================================================== DIAMOND PLAY BUTTON
// buildDiamondPlayButton({ size, seed, facets }) -> { group, update(t), anchors:{ center, front } }. Berdiri tegak, menghadap +z. Lebar ~0,62 m x size.
export function buildDiamondPlayButton({ size = 1, seed = 5, envMap = null } = {}) {
  const G = new THREE.Group(); G.name = 'diamond_playbutton'; const root = new THREE.Group(); root.scale.setScalar(size); G.add(root); const R = rng(seed), n = vnoise(seed);
  const WD = 0.62, HT = 0.5, NX = 8, NY = 6;
  const chrome = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 1, roughness: 0.04, envMapIntensity: 4.2, clearcoat: 0.8, clearcoatRoughness: 0.03 }); if (envMap) { chrome.envMap = envMap; chrome.envMapIntensity = 1.5; }
  const chromeD = new THREE.MeshPhysicalMaterial({ color: '#d8dee8', metalness: 1, roughness: 0.12, envMapIntensity: 3.0 }); if (envMap) { chromeD.envMap = envMap; chromeD.envMapIntensity = 1.2; }
  // plakat bersegi: kisi bergeser acak dipetakan ke persegi-bulat (superelips), tinggi per titik acak -> facet datar seperti kertas timah kusut
  const g0 = new THREE.PlaneGeometry(1, 1, NX, NY), P = g0.attributes.position; const jit = []; for (let i = 0; i < P.count; i++) jit.push([R() - 0.5, R() - 0.5, R() - 0.5]);
  const tri = (x, y) => { const px = (x + 0.22) / 0.42, py = y / 0.32; return Math.abs(py) < (1 - px) * 0.95 + 0.0 && px > 0 && px < 1; };   // segitiga play (menunjuk +x) di tengah
  for (let i = 0; i < P.count; i++) { const ix = i % (NX + 1), iy = Math.floor(i / (NX + 1)); let u = P.getX(i), v = P.getY(i); const edge = ix === 0 || ix === NX || iy === 0 || iy === NY;
    if (!edge) { u += jit[i][0] / NX * 0.55; v += jit[i][1] / NY * 0.55; } const m = Math.max(Math.abs(u), Math.abs(v)) * 2, nn = 5, d = Math.pow(Math.pow(Math.abs(u) * 2, nn) + Math.pow(Math.abs(v) * 2, nn), 1 / nn) || 1, k = m / d;
    const x = u * 2 * k * 0.5 * WD * 2 * 0.5 * 1.0, y = v * 2 * k * 0.5 * HT * 2 * 0.5; const r = Math.hypot(x / (WD / 2), y / (HT / 2)); let z = 0.04 * (1 - Math.pow(Math.min(1, r), 2)) + jit[i][2] * 0.1 * (edge ? 0.35 : 1) + (fbm(n, x * 4, y * 4, 2) - 0.5) * 0.05; if (tri(x, y)) z -= 0.05; P.setXYZ(i, x, y, z); }
  let plate = g0.toNonIndexed(); plate.computeVertexNormals(); const pm = new THREE.Mesh(plate, chrome); pm.position.z = 0.02; pm.castShadow = true; pm.receiveShadow = true; pm.name = 'facetPlate'; root.add(pm);
  // alas + tepi: persegi-bulat tebal berwarna chrome gelap
  { const sh = new THREE.Shape(), pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, c = Math.cos(a), s = Math.sin(a), nn = 5; pts.push(new THREE.Vector2(Math.sign(c) * Math.pow(Math.abs(c), 2 / nn) * WD / 2, Math.sign(s) * Math.pow(Math.abs(s), 2 / nn) * HT / 2)); } sh.setFromPoints(pts);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.045, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 48 }); const base = new THREE.Mesh(eg, chromeD); base.position.z = -0.045; base.castShadow = true; root.add(base); }
  // kristal segitiga (play) di relung tengah: bening, berfacet, bias bias bias
  { const t = new THREE.Shape(); const A = [[-0.17, 0.15], [-0.17, -0.15], [0.2, 0]], rr = 0.02; t.moveTo(A[0][0] + rr, A[0][1]); for (let i = 0; i < 3; i++) { const a = A[i], b = A[(i + 1) % 3], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); t.lineTo(b[0] - dx / L * rr, b[1] - dy / L * rr); const c = A[(i + 2) % 3]; const nx = A[(i + 1) % 3]; const nb = A[(i + 2) % 3]; const d2x = nb[0] - nx[0], d2y = nb[1] - nx[1], L2 = Math.hypot(d2x, d2y); t.quadraticCurveTo(nx[0], nx[1], nx[0] + d2x / L2 * rr, nx[1] + d2y / L2 * rr); }
    const cg = new THREE.ExtrudeGeometry(t, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 2, curveSegments: 4 }); const cgN = cg.toNonIndexed(); cgN.computeVertexNormals();
    const crystal = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0.0, transmission: 0.95, thickness: 0.12, ior: 2.4, envMapIntensity: 3.2, clearcoat: 1, iridescence: 0.6, iridescenceIOR: 1.6, specularIntensity: 1, attenuationColor: new THREE.Color('#cfeaff'), attenuationDistance: 0.4 }); if (envMap) { crystal.envMap = envMap; crystal.envMapIntensity = 1.8; }
    const cm = new THREE.Mesh(cgN, crystal); cm.position.set(-0.02, 0, 0.012); cm.castShadow = false; cm.name = 'crystalPlay'; root.add(cm);
    const eg2 = new THREE.EdgesGeometry(cg, 25); const lines = new THREE.LineSegments(eg2, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 })); lines.position.copy(cm.position); lines.userData.noOutline = true; root.add(lines); }
  // label putih di bawah (mirip referensi) + nama
  { const lc = cvs(512, 64, (g, w, h) => { g.fillStyle = '#f7f6f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1c24'; g.font = '700 30px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TUAN BUAS • DIAMOND CREATOR', w / 2, h / 2 + 2); g.strokeStyle = '#c9a24a'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6); });
    const lab = new THREE.Mesh(rbox(0.46, 0.05, 0.012, 0.004, 1), new THREE.MeshStandardMaterial({ map: ctex(lc, { wrap: false }), roughness: 0.5 })); lab.position.set(0, -HT / 2 + 0.035, 0.04); lab.rotation.x = -0.0; lab.castShadow = false; root.add(lab); }
  // baji penyangga belakang supaya bisa berdiri
  { const f = new THREE.Mesh(rbox(0.5, 0.05, 0.22, 0.02, 2), toyMat('#2a2f3c', { seed: 3, rough: 0.5, metal: 0.4 })); f.position.set(0, -HT / 2 + 0.01, -0.12); f.rotation.x = -0.25; root.add(f); }
  // kilau bintang
  const glT = cvs(128, 128, (g, w, h) => { g.translate(64, 64); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 14); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-64, -64, 128, 128); g.fillStyle = 'rgba(255,255,255,.95)'; for (const a of [0, Math.PI / 2]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(0, 3, 60, 0); g.quadraticCurveTo(0, -3, -60, 0); g.fill(); g.restore(); } });
  const gT = ctex(glT, { wrap: false }), gl = []; const gp = [[-0.2, 0.17, 0.09], [0.14, 0.2, 0.1], [0.24, -0.1, 0.09], [-0.1, -0.15, 0.1], [0.02, 0.02, 0.11], [-0.27, -0.02, 0.07]];
  gp.forEach((p, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false })); s.position.set(p[0], p[1], p[2]); s.userData = { ph: i * 0.37 }; s.userData.noOutline = true; s.renderOrder = 7; root.add(s); gl.push(s); });
  contactShadow(G, 0, -0.1, 0.8 * size, 0.5 * size, { strength: 0.3, y: -HT / 2 * size + 0.005 });
  const api = { group: G, root, anchors: { center: V3(0, 0, 0.05), front: V3(0, 0, 1) }, update(t) { gl.forEach((s) => { const k = Math.pow(Math.max(0, Math.sin(t * 2.2 + s.userData.ph * 6.3)), 6); s.material.opacity = k; s.scale.setScalar(0.06 + 0.09 * k); s.material.rotation = t * 0.5; }); } };
  G.userData.api = api; return api;
}

// ====================================================================== KOPER UANG
// buildKoperUang({ open, seed, rows }) -> { group, update(t), setOpen(u), anchors:{ stacks, handle } } meja/lantai di y=0, depan = +z. Isi: tumpukan uang kertas merah berpita (Rp 100.000, gaya prop), 5 miliar.
function noteCanvas(seed) {
  return cvs(512, 256, (g, w, h) => { g.fillStyle = '#c1283b'; g.fillRect(0, 0, w, h); const n = vnoise(seed);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(255,${180 + i * 2},${190 + i},.10)`; g.lineWidth = 1.5; g.beginPath(); for (let x = 0; x <= w; x += 8) { const y = h / 2 + Math.sin(x * 0.03 + i * 0.5) * (30 + i * 2) + (i - 13) * 4; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.strokeStyle = '#f3dfc0'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 2; g.strokeRect(22, 22, w - 44, h - 44);
    g.fillStyle = 'rgba(243,223,192,.9)'; g.beginPath(); g.ellipse(w * 0.28, h * 0.52, 62, 78, 0, 0, TAU); g.fill(); g.fillStyle = '#9b1f30'; g.beginPath(); g.arc(w * 0.28, h * 0.45, 24, 0, TAU); g.fill(); g.beginPath(); g.ellipse(w * 0.28, h * 0.74, 38, 28, 0, Math.PI, TAU); g.fill();
    g.fillStyle = '#f3dfc0'; g.font = '900 58px Oswald, Impact, sans-serif'; g.textAlign = 'center'; g.fillText('100.000', w * 0.7, h * 0.4); g.font = '700 22px Oswald, sans-serif'; g.fillText('SERATUS RIBU RUPIAH', w * 0.7, h * 0.62); g.font = '600 18px Oswald, sans-serif'; g.fillText('PROP • BUKAN UANG ASLI', w * 0.7, h * 0.78);
    const im = g.getImageData(0, 0, w, h); for (let i = 0; i < im.data.length; i += 4) { const k = 0.93 + n((i / 4 % w) * 0.2, Math.floor(i / 4 / w) * 0.2) * 0.14; im.data[i] *= k; im.data[i + 1] *= k; im.data[i + 2] *= k; } g.putImageData(im, 0, 0); });
}
export function buildKoperUang({ open = 1, seed = 8, rows = 4, cols = 6 } = {}) {
  const G = new THREE.Group(); G.name = 'koper_uang'; const R = rng(seed);
  const CW = 0.66, CD = 0.46, CH = 0.2, T = 0.025;
  const leather = (() => { const nn = vnoise(seed), cc = pixCanvas(256, 256, (x, y) => { const d = fbm(nn, x * 0.28, y * 0.28, 2), p = Math.pow(d, 2) * 255; const k = 0.7 + d * 0.5; return [30 * k, 30 * k, 34 * k, 0.4 + d * 0.5]; }); return new THREE.MeshPhysicalMaterial({ map: ctex(cc.color, { rx: 3, ry: 3 }), normalMap: normalFromCanvas(cc.height, 3.6), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.38, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.35, envMapIntensity: 1.1 }); })();
  const lining = toyMat('#3a3b44', { seed: 4, rough: 0.9 }), gold = new THREE.MeshPhysicalMaterial({ color: '#d9b04a', metalness: 1, roughness: 0.22, envMapIntensity: 1.6, clearcoat: 0.4 });
  const shell = (w, d, h, parent) => { const g = new THREE.Group(); parent.add(g); mkm(rbox(w, T, d, 0.02, 3), leather, g, [0, T / 2, 0]); mkm(rbox(T, h, d, 0.02, 3), leather, g, [-w / 2 + T / 2, h / 2, 0]); mkm(rbox(T, h, d, 0.02, 3), leather, g, [w / 2 - T / 2, h / 2, 0]); mkm(rbox(w, h, T, 0.02, 3), leather, g, [0, h / 2, -d / 2 + T / 2]); mkm(rbox(w, h, T, 0.02, 3), leather, g, [0, h / 2, d / 2 - T / 2]);
    mkm(rbox(w - 2 * T, 0.008, d - 2 * T, 0.003, 1), lining, g, [0, T + 0.002, 0], null, false); return g; };
  const base = shell(CW, CD, CH, G); const lidPivot = new THREE.Group(); lidPivot.position.set(0, CH, -CD / 2); G.add(lidPivot); const lid = shell(CW, CD, 0.09, lidPivot); lid.position.set(0, 0, CD / 2); lid.rotation.x = Math.PI;   // tutup = cangkang terbalik
  lid.position.set(0, 0.09, CD / 2); // tutup: sumbu engsel di tepi belakang
  // sudut emas + kunci + gagang
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = new THREE.Mesh(rbox(0.07, 0.07, 0.07, 0.02, 2), gold); c.position.set(sx * (CW / 2 - 0.012), 0.012, sz * (CD / 2 - 0.012)); c.castShadow = true; G.add(c); }
  for (const sx of [-1, 1]) { const l = new THREE.Mesh(rbox(0.07, 0.05, 0.02, 0.008, 2), gold); l.position.set(sx * 0.22, CH - 0.03, CD / 2 + 0.002); l.castShadow = true; G.add(l); const k = new THREE.Mesh(rbox(0.03, 0.02, 0.012, 0.004, 1), toyMat('#2a2630', { seed: 2 })); k.position.set(sx * 0.22, CH - 0.03, CD / 2 + 0.013); G.add(k); }
  { const hs = new THREE.CatmullRomCurve3([V3(-0.1, CH - 0.02, CD / 2 + 0.01), V3(-0.1, CH + 0.04, CD / 2 + 0.08), V3(0.1, CH + 0.04, CD / 2 + 0.08), V3(0.1, CH - 0.02, CD / 2 + 0.01)]); const h = new THREE.Mesh(new THREE.TubeGeometry(hs, 24, 0.016, 10, false), leather); h.castShadow = true; G.add(h); }
  { const lk = new THREE.Mesh(rbox(0.08, 0.07, 0.02, 0.01, 2), gold); lk.position.set(0, CH - 0.03, CD / 2 + 0.002); G.add(lk); }
  // tumpukan uang: ikatan 100 lembar, sisi bergaris, pita kertas
  const nC = noteCanvas(seed), noteTop = new THREE.MeshStandardMaterial({ map: ctex(nC, { wrap: false }), roughness: 0.7, envMapIntensity: 0.4 });
  const edge = new THREE.MeshStandardMaterial({ map: ctex(cvs(64, 64, (g, w, h) => { g.fillStyle = '#b8223a'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? '#f1e3d2' : '#a81e33'; g.fillRect(0, y, w, 2); } }), { wrap: false }), roughness: 0.8 });
  const bandM = new THREE.MeshStandardMaterial({ map: ctex(cvs(128, 64, (g, w, h) => { g.fillStyle = '#e9e0cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a6a48'; g.font = '700 20px Oswald, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Rp10.000.000', w / 2, h / 2); }), { wrap: false }), roughness: 0.7 });
  const SW = 0.16, SD = 0.065, SH = 0.05, stacks = new THREE.Group(); G.add(stacks); stacks.position.y = T + 0.006;
  const stackAt = (x, z, y, rotY = 0, tilt = [0, 0]) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(tilt[0], rotY, tilt[1]); const m = new THREE.Mesh(new THREE.BoxGeometry(SW, SH, SD), [edge, edge, noteTop, edge, edge, edge]); m.position.y = SH / 2; m.castShadow = true; m.receiveShadow = true; g.add(m);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.036, SH + 0.004, SD + 0.004), bandM); b.position.y = SH / 2; b.castShadow = false; g.add(b); stacks.add(g); return g; };
  const gx = (CW - 0.1) / cols, gz = (CD - 0.1) / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols / 2; c++) for (const side of [0, 1]) { const x = -CW / 2 + 0.06 + SW / 2 + (c * 2 + side) * (SW / 2 + 0.002) * 0 + (c * 2 + side) * ((CW - 0.12) / cols); void x; }
  const cellsX = 3, cellsZ = 5; for (let ix = 0; ix < cellsX; ix++) for (let iz = 0; iz < cellsZ; iz++) for (let ly = 0; ly < 2; ly++) { const x = -CW / 2 + 0.05 + SW / 2 + ix * ((CW - 0.1 - SW) / (cellsX - 1)), z = -CD / 2 + 0.05 + SD / 2 + iz * ((CD - 0.1 - SD) / (cellsZ - 1)); stackAt(x + (R() - 0.5) * 0.006, z, ly * SH, (R() - 0.5) * 0.04); }
  // beberapa ikat lepas di atas tumpukan
  stackAt(-0.12, 0.02, 2 * SH + 0.004, 0.5); stackAt(0.1, -0.05, 2 * SH + 0.004, -0.35, [0, 0.1]); stackAt(0.0, 0.1, 2 * SH + 0.004, 0.15);
  contactShadow(G, 0, 0, 0.9, 0.7, { strength: 0.45 });
  const api = { group: G, anchors: { stacks: V3(0, 0.12, 0), handle: V3(0, CH + 0.04, CD / 2 + 0.08), size: V3(CW, CH, CD) }, setOpen(u) { lidPivot.rotation.x = -1.95 * ss(0, 1, u) * 0 + (-0.1 - 1.85 * ss(0, 1, u)); }, update() {} };
  api.setOpen(open); G.userData.api = api; return api;
}

// ====================================================================== MEJA WARUNG
// buildMejaWarung({ seed }) -> { group, update(t), anchors:{ top, topY, front } } meja panjang 2,6 x 0,8 m, tinggi 0,76; bangku di kedua sisi; barang di atas meja.
export function buildMejaWarung({ seed = 4 } = {}) {
  const G = new THREE.Group(); G.name = 'meja_warung'; const R = rng(seed), nn = vnoise(seed);
  const wood = (hex, s) => { const cc = pixCanvas(512, 256, (x, y) => { const g = fbm(nn, x * 0.015, y * 0.2 + s, 4), ring = Math.sin(y * 0.08 + g * 7) * 0.5 + 0.5, k = 0.84 + g * 0.3 + ring * 0.07, plank = Math.floor(x / 64) % 2 ? 0.96 : 1.02, seam = x % 64 < 2 ? 0.5 : 1, [r, gg, b] = hexRGB(hex); return [r * k * plank * seam, gg * k * plank * seam, b * k * plank * seam, 0.55 + ring * 0.1 + (g - 0.5) * 0.3]; }); return new THREE.MeshStandardMaterial({ map: ctex(cc.color, { rx: 2, ry: 1 }), normalMap: normalFromCanvas(cc.height, 2.4), roughness: 0.78, envMapIntensity: 0.5 }); };
  const top = wood('#b98a55', 1), leg = wood('#8e623a', 7), L = 2.6, D = 0.8, H = 0.76;
  const tp = mkm(rbox(L, 0.06, D, 0.02, 2), top, G, [0, H - 0.03, 0]); tp.name = 'meja_top';
  for (const sx of [-1, 1]) { for (const sz of [-1, 1]) mkm(rbox(0.08, H - 0.06, 0.08, 0.015, 2), leg, G, [sx * (L / 2 - 0.12), (H - 0.06) / 2, sz * (D / 2 - 0.1)]); mkm(rbox(0.05, 0.08, D - 0.15, 0.01, 1), leg, G, [sx * (L / 2 - 0.12), 0.3, 0]); }
  mkm(rbox(L - 0.2, 0.06, 0.05, 0.01, 1), leg, G, [0, 0.32, 0]);
  for (const sz of [-1, 1]) { const bz = sz * (D / 2 + 0.28); mkm(rbox(L - 0.1, 0.05, 0.3, 0.015, 2), top, G, [0, 0.45, bz]); for (const sx of [-1, 1]) for (const dz of [-0.1, 0.1]) mkm(rbox(0.06, 0.43, 0.06, 0.01, 1), leg, G, [sx * (L / 2 - 0.2), 0.215, bz + dz]); }
  // barang di meja
  const glass = new THREE.MeshPhysicalMaterial({ color: '#d9ecf2', roughness: 0.04, transmission: 0.0, transparent: true, opacity: 0.55, envMapIntensity: 2.2, clearcoat: 1 }), tea = new THREE.MeshStandardMaterial({ color: '#b25a1c', roughness: 0.2, envMapIntensity: 1.2 });
  for (const [x, z] of [[-0.9, 0.12], [-0.55, -0.14], [0.85, 0.15]]) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.11, 18, 1, true), glass); gl.position.set(x, H + 0.055, z); G.add(gl); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.085, 18), tea); t.position.set(x, H + 0.045, z); G.add(t); }
  for (const x of [0.15, 0.45]) { const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.26, 24, 1, true), glass); jar.position.set(x, H + 0.13, -0.1); G.add(jar); const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.035, 24), toyMat('#d94a3a', { seed: 5, rough: 0.4 })); lid.position.set(x, H + 0.28, -0.1); G.add(lid); const kr = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.2, 18), toyMat('#e7c47a', { seed: 6, rough: 0.7 })); kr.position.set(x, H + 0.11, -0.1); G.add(kr); }
  { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.025, 28), toyMat('#f4f1ea', { seed: 8, rough: 0.3, clear: 0.5 })); pl.position.set(-0.1, H + 0.013, 0.17); G.add(pl); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, g = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), toyMat('#d9922f', { seed: 10 + i, rough: 0.5 })); g.scale.y = 0.55; g.position.set(-0.1 + Math.cos(a) * 0.07 * (i % 2 + 0.6), H + 0.045 + (i > 5 ? 0.04 : 0), 0.17 + Math.sin(a) * 0.07 * (i % 2 + 0.6)); G.add(g); } }
  contactShadow(G, 0, 0, L + 0.8, D + 1.2, { strength: 0.4 });
  const api = { group: G, anchors: { top: V3(0, H, 0), topY: H, front: V3(0, H, D / 2) }, update() {} }; G.userData.api = api; return api;
}

// ====================================================================== HUJAN DERAS
// buildHujan({ w, d, h, count, seed }) -> { group, update(t), setIntensity(u), setCenter(x,z) } garis hujan miring (instanced) + percikan cincin di tanah + genangan; deterministik dari t.
export function buildHujan({ w = 22, d = 22, h = 12, count = 15000, seed = 3, slant = 0.22 } = {}) {
  const G = new THREE.Group(); G.name = 'hujan'; const R = rng(seed);
  const sc = cvs(8, 128, (g, ww, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(235,245,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(2, 0, 4, hh); });
  const streak = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.034, 1.1), new THREE.MeshBasicMaterial({ map: ctex(sc, { wrap: false }), transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.7, fog: true, color: '#e4efff' }), count); streak.frustumCulled = false; streak.userData.noOutline = true; streak.renderOrder = 8; G.add(streak);
  const P = Array.from({ length: count }, () => ({ x: (R() - 0.5) * w, z: (R() - 0.5) * d, ph: R(), sp: 16 + R() * 8, ln: 0.7 + R() * 0.9 }));
  const NR = 260, ringT = cvs(128, 128, (g, ww, hh) => { g.strokeStyle = 'rgba(235,245,255,.95)'; g.lineWidth = 6; g.beginPath(); g.ellipse(64, 64, 52, 52, 0, 0, TAU); g.stroke(); }), rings = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ctex(ringT, { wrap: false }), transparent: true, depthWrite: false, opacity: 0.6, fog: true }), NR); rings.frustumCulled = false; rings.userData.noOutline = true; rings.renderOrder = 2; G.add(rings);
  const RP = Array.from({ length: NR }, () => ({ x: (R() - 0.5) * w * 0.7, z: (R() - 0.5) * d * 0.7, ph: R(), sp: 1.4 + R() * 1.2 }));
  const pu = cvs(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 20, 128, 128, 126); gr.addColorStop(0, 'rgba(120,138,168,.38)'); gr.addColorStop(0.7, 'rgba(120,138,168,.22)'); gr.addColorStop(1, 'rgba(150,185,215,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  const pud = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 28), new THREE.MeshStandardMaterial({ map: ctex(pu, { wrap: false }), transparent: true, roughness: 0.03, metalness: 0.0, envMapIntensity: 1.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 14); pud.userData.noOutline = true; pud.renderOrder = 1; pud.receiveShadow = false;
  const dm = new THREE.Object3D(); for (let i = 0; i < 14; i++) { dm.position.set((R() - 0.5) * w * 0.6, 0.006, (R() - 0.5) * d * 0.6); dm.rotation.set(-Math.PI / 2, 0, 0); dm.scale.setScalar(0.8 + R() * 2.4); dm.updateMatrix(); pud.setMatrixAt(i, dm.matrix); } G.add(pud);
  const api = { group: G, intensity: 1, setIntensity(u) { api.intensity = u; streak.material.opacity = 0.7 * clamp01(u); rings.material.opacity = 0.6 * clamp01(u); pud.visible = u > 0.4; streak.count = Math.floor(count * clamp01(u)); },
    setCenter(x, z) { G.position.set(x, 0, z); },
    update(t) { const ang = Math.atan(slant); for (let i = 0; i < count; i++) { const p = P[i], f = ((t * p.sp / h + p.ph) % 1 + 1) % 1, y = h * (1 - f); dm.position.set(p.x - slant * (h - y) * 0.0 + (y - h / 2) * -slant, y, p.z); dm.rotation.set(0, 0, ang); dm.scale.set(1, p.ln, 1); dm.updateMatrix(); streak.setMatrixAt(i, dm.matrix); } streak.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NR; i++) { const r = RP[i], f = ((t * r.sp + r.ph) % 1 + 1) % 1; dm.position.set(r.x, 0.012, r.z); dm.rotation.set(-Math.PI / 2, 0, 0); const s = 0.04 + f * 0.5; dm.scale.set(s, s, 1); dm.updateMatrix(); rings.setMatrixAt(i, dm.matrix); } rings.instanceMatrix.needsUpdate = true; } };
  G.userData.api = api; return api;
}
