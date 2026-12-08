// =====================================================================================================================
// Dekor kecil kamar Satria (ep1 "Misi Jadi Terkenal"): bantal, selimut berantakan, buku, figur, piala, tanaman, baju, sepatu, tas, snack, kabel, lampu, kipas, jam, poster, pemandangan malam.
// Semua build* mengembalikan THREE.Group (atau {group,...}) di titik asal, deterministik. Material berlapis: peta warna + normal prosedural.
// =====================================================================================================================
import * as THREE from 'three';
import { TAU, clamp01, ss, lerp, rng, cvs, ctex, std, vnoise, fbm, matFrom, fabricCC, woodCC, plasterCC, shade, mixHex, hexRGB, rgbHex, mkm, cyl, box, rbox, lathe, voxFig, mergeGeometries, normalFromCanvas, pixCanvas, bar } from './gjtk_core.js';

const matCache = {}; const cachedMat = (k, f) => (matCache[k] ??= f());

// ---------------- kain: bantal, guling, selimut ----------------
function pillowGeo(w, h, d, seed = 1, dent = 0.35, ex = 3.0) {
  const g = new THREE.SphereGeometry(1, 44, 30), p = g.attributes.position, n = vnoise(seed);
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const sg = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), 2 / e);
    x = sg(x, ex); y = sg(y, 2.2); z = sg(z, ex); const edge = Math.pow(Math.max(Math.abs(x), Math.abs(z)), 5); y *= 1 - 0.55 * edge; const r2 = (x * x + z * z); if (y > 0) y -= dent * 0.4 * Math.exp(-r2 / 0.28) * (0.6 + 0.4 * y);
    const wr = (fbm(n, x * 3 + 5, z * 3, 3) - 0.5) * 0.14; p.setXYZ(i, x * w / 2 + wr * 0.2 * w, y * h / 2 + wr * h * 0.3, z * d / 2 + wr * 0.2 * d); }
  g.computeVertexNormals(); return g;
}
export function buildPillow({ w = 0.6, h = 0.16, d = 0.4, color = '#f2c6a0', seed = 1, dent = 0.35, kind = 'plain', c2 = '#fff1dc' } = {}) {
  const m = matFrom(fabricCC(kind, color, c2, '#ffffff', { seed, size: 256, scale: 1.2 }), { rx: 2, ry: 2, nStrength: 2.4, nScale: 0.8, rough: 0.92, extra: { envMapIntensity: 0.3 } });
  const G = new THREE.Group(); mkm(pillowGeo(w, h, d, seed, dent), m, G, [0, h / 2, 0]); return G;
}
export function buildBolster({ len = 0.8, r = 0.1, color = '#f0b98f', c2 = '#fff4e2', seed = 3 } = {}) {   // bantal guling: silinder dengan ujung terkumpul + lipatan
  const pts = []; const N = 48; for (let i = 0; i <= N; i++) { const u = i / N, e = Math.min(u, 1 - u); const rad = r * (e < 0.08 ? 0.08 + (e / 0.08) ** 0.6 * 0.92 : 1); pts.push([rad, (u - 0.5) * len]); }
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 36), p = g.attributes.position, n = vnoise(seed);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), e = Math.abs(y) / (len / 2); const gather = ss(0.82, 1, e) * 0.012 * Math.sin(a * 9 + seed); const wr = (fbm(n, a * 1.5 + 2, y * 6, 3) - 0.5) * 0.02; const k = 1 + gather + wr / r; p.setXYZ(i, x * k, y, z * k); }
  g.computeVertexNormals(); g.rotateZ(Math.PI / 2);
  const m = matFrom(fabricCC('stripe', color, c2, '#fff', { seed, size: 256, scale: 1 }), { rx: 1, ry: 1, nStrength: 2, nScale: 0.7, rough: 0.92 });
  const G = new THREE.Group(); mkm(g, m, G, [0, r, 0]); return G;
}
// selimut berantakan: bidang bergelombang (domain-warp + lipatan), sisi menggantung, satu sudut terangkat. Bingkai: x = lebar, z = panjang, y = tinggi di atas kasur.
export function buildBlanket({ w = 1.45, l = 1.25, seed = 7, colors = ['#6fa7ae', '#f4e7cc', '#ffffff'], lift = 0.9, hangX = 0.6, kind = 'plaid' } = {}) {
  const sx = 110, sz = 96, g = new THREE.PlaneGeometry(w, l, sx, sz); g.rotateX(-Math.PI / 2); const p = g.attributes.position, n = vnoise(seed), n2 = vnoise(seed + 4);
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const u = x / w + 0.5, v = z / l + 0.5;
    const wx = (fbm(n, x * 2.4 + 3, z * 2.4, 3) - 0.5) * 0.5, wz = (fbm(n, x * 2.4, z * 2.4 + 7, 3) - 0.5) * 0.5; const q = Math.abs(Math.sin((x + wx) * 7.5 + (z + wz) * 3.2)), ridge = Math.pow(q, 1.6);
    let y = 0.035 + 0.075 * fbm(n2, x * 3.1, z * 3.1, 4) + 0.045 * ridge * (0.35 + fbm(n, x * 1.7 + 1, z * 1.7 + 2, 2));
    y += 0.07 * Math.exp(-(((x + 0.18) ** 2) + ((z - 0.1) ** 2)) / 0.05);                 // gundukan di tengah
    const cx = -w / 2 + 0.2, cz = l / 2 - 0.12, dc = Math.hypot(x - cx, z - cz); y += 0.26 * lift * Math.exp(-dc * dc / 0.045);        // sudut terangkat
    const ax = Math.abs(x); if (ax > hangX) { const over = ax - hangX; x = Math.sign(x) * (hangX + 0.025 + 0.03 * Math.sin(z * 11 + seed)); y = 0.03 - over * 0.95 + 0.012 * Math.sin(z * 17 + over * 5); }
    if (z > l / 2 - 0.02 && false) y -= 0.1; p.setXYZ(i, x, y, z); }
  g.computeVertexNormals();
  const m = matFrom(fabricCC(kind, colors[0], colors[1], colors[2], { seed, size: 512, scale: 0.9 }), { rx: 2.2, ry: 1.9, nStrength: 2.6, nScale: 0.9, rough: 0.95, extra: { side: THREE.DoubleSide, envMapIntensity: 0.25 } });
  const G = new THREE.Group(); mkm(g, m, G, [0, 0, 0]); return G;
}

// ---------------- buku, figur, piala, tanaman ----------------
const spineTex = (seed) => cachedMat('spine' + seed, () => { const r = rng(seed * 31 + 7), pal = ['#d4684e', '#4f8fb0', '#e8b84a', '#6aa36a', '#8f6bb8', '#e08a4a', '#3f7f86', '#c95a7a', '#f0e2c4', '#6b7ea8'], base = pal[Math.floor(r() * pal.length)], bk = shade(base, 0.82);
  const c = cvs(64, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = bk; g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); const bands = 1 + Math.floor(r() * 3); for (let i = 0; i < bands; i++) { g.fillStyle = r() > 0.5 ? '#fff4d8' : shade(base, 0.6); g.fillRect(0, 20 + i * 24 + r() * 14, w, 4 + r() * 8); } g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 3; i++) g.fillRect(14 + r() * 8, 110 + i * 16, 22 + r() * 18, 4); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(w - 18, 0, 4, h); });
  const t = ctex(c, { wrap: false }); return { spine: new THREE.MeshStandardMaterial({ map: t, roughness: 0.72 }), cover: std({ color: base, roughness: 0.75 }) }; });
const pageMat = () => cachedMat('page', () => std({ color: '#f1e6cf', roughness: 0.95 }));
export function buildBook(w, h, d, seed = 1, tilt = 0) {
  const t = spineTex(seed % 8), G = new THREE.Group(); const pm = pageMat();
  const body = mkm(new THREE.BoxGeometry(w, h, d), [t.cover, t.cover, pm, pm, t.spine, pm], G, [0, h / 2, 0]); G.rotation.z = tilt; return G;
}
export function bookRow(n, { seed = 1, hMin = 0.2, hMax = 0.3, d = 0.18, tiltEnd = 0 } = {}) {
  const r = rng(seed), G = new THREE.Group(); let x = 0; for (let i = 0; i < n; i++) { const w = 0.025 + r() * 0.03, h = hMin + r() * (hMax - hMin), b = buildBook(w, h, d, Math.floor(r() * 64), 0); b.position.x = x + w / 2; G.add(b); x += w + 0.002; }
  if (tiltEnd) { const last = G.children[G.children.length - 1]; last.rotation.z = -tiltEnd; last.position.x += 0.04; last.position.y += 0.004; }
  G.userData.width = x; return G;
}
export function buildFigure(kind = 'hero', seed = 1) {
  const S = {
    hero: [{ p: [0, 0.05, 0], s: [0.07, 0.1, 0.045], c: '#d9503f' }, { p: [0, 0.135, 0], s: [0.075, 0.075, 0.07], c: '#f0c9a0' }, { p: [0, 0.172, 0], s: [0.08, 0.025, 0.075], c: '#2c3e75' }, { p: [-0.05, 0.05, 0], s: [0.025, 0.09, 0.03], c: '#d9503f' }, { p: [0.05, 0.05, 0], s: [0.025, 0.09, 0.03], c: '#d9503f' }, { p: [-0.02, -0.04, 0], s: [0.03, 0.06, 0.035], c: '#2c3e75' }, { p: [0.02, -0.04, 0], s: [0.03, 0.06, 0.035], c: '#2c3e75' }, { p: [0, 0.07, -0.04], s: [0.09, 0.14, 0.012], c: '#e8b84a' }, { p: [-0.017, 0.14, 0.036], s: [0.012, 0.012, 0.004], c: '#222' }, { p: [0.017, 0.14, 0.036], s: [0.012, 0.012, 0.004], c: '#222' }, { p: [0, 0.07, 0.024], s: [0.03, 0.03, 0.006], c: '#f5d85a' }],
    robot: [{ p: [0, 0.05, 0], s: [0.085, 0.1, 0.06], c: '#9fb3c4' }, { p: [0, 0.14, 0], s: [0.075, 0.07, 0.06], c: '#c8d4de' }, { p: [0, 0.19, 0], s: [0.008, 0.04, 0.008], c: '#e0873a' }, { p: [0, 0.22, 0], s: [0.02, 0.02, 0.02], c: '#e0873a' }, { p: [-0.06, 0.05, 0], s: [0.025, 0.1, 0.03], c: '#7f94a8' }, { p: [0.06, 0.05, 0], s: [0.025, 0.1, 0.03], c: '#7f94a8' }, { p: [-0.022, -0.04, 0], s: [0.035, 0.07, 0.04], c: '#7f94a8' }, { p: [0.022, -0.04, 0], s: [0.035, 0.07, 0.04], c: '#7f94a8' }, { p: [-0.018, 0.145, 0.031], s: [0.02, 0.014, 0.004], c: '#59d6ff' }, { p: [0.018, 0.145, 0.031], s: [0.02, 0.014, 0.004], c: '#59d6ff' }, { p: [0, 0.055, 0.031], s: [0.04, 0.04, 0.004], c: '#e0873a' }],
    ninja: [{ p: [0, 0.05, 0], s: [0.07, 0.1, 0.045], c: '#2f3440' }, { p: [0, 0.135, 0], s: [0.075, 0.075, 0.07], c: '#2f3440' }, { p: [0, 0.14, 0.036], s: [0.075, 0.025, 0.004], c: '#f0c9a0' }, { p: [0, 0.155, 0.037], s: [0.078, 0.012, 0.005], c: '#d9503f' }, { p: [-0.05, 0.05, 0], s: [0.025, 0.09, 0.03], c: '#2f3440' }, { p: [0.05, 0.05, 0], s: [0.025, 0.09, 0.03], c: '#2f3440' }, { p: [-0.02, -0.04, 0], s: [0.03, 0.06, 0.035], c: '#232730' }, { p: [0.02, -0.04, 0], s: [0.03, 0.06, 0.035], c: '#232730' }, { p: [0.07, 0.12, 0], s: [0.008, 0.11, 0.008], c: '#cfd6de', rot: [0, 0, -0.35] }],
    kucing: [{ p: [0, 0.035, 0], s: [0.075, 0.07, 0.11], c: '#e8913f' }, { p: [0, 0.1, 0.05], s: [0.07, 0.065, 0.06], c: '#e8913f' }, { p: [-0.026, 0.145, 0.05], s: [0.02, 0.025, 0.015], c: '#e8913f' }, { p: [0.026, 0.145, 0.05], s: [0.02, 0.025, 0.015], c: '#e8913f' }, { p: [0, 0.07, -0.07], s: [0.018, 0.1, 0.018], c: '#d27a2c', rot: [0.5, 0, 0] }, { p: [-0.018, 0.1, 0.082], s: [0.012, 0.012, 0.004], c: '#222' }, { p: [0.018, 0.1, 0.082], s: [0.012, 0.012, 0.004], c: '#222' }, { p: [0, 0.088, 0.083], s: [0.014, 0.01, 0.004], c: '#f4a0a0' }],
    dino: [{ p: [0, 0.05, 0], s: [0.08, 0.09, 0.14], c: '#6ab06a' }, { p: [0, 0.12, 0.08], s: [0.07, 0.07, 0.08], c: '#6ab06a' }, { p: [0, 0.07, -0.1], s: [0.04, 0.05, 0.1], c: '#5a9a5a' }, { p: [0, 0.12, -0.14], s: [0.02, 0.03, 0.06], c: '#5a9a5a' }, { p: [-0.025, 0.14, 0.12], s: [0.012, 0.012, 0.004], c: '#222' }, { p: [0.025, 0.14, 0.12], s: [0.012, 0.012, 0.004], c: '#222' }, { p: [0, 0.11, 0.12], s: [0.05, 0.02, 0.004], c: '#e8d070' }, ...[-0.06, -0.02, 0.02, 0.06].map((z) => ({ p: [0, 0.105, z], s: [0.012, 0.03, 0.02], c: '#e8913f' })), { p: [-0.025, -0.01, 0.04], s: [0.03, 0.04, 0.03], c: '#5a9a5a' }, { p: [0.025, -0.01, 0.04], s: [0.03, 0.04, 0.03], c: '#5a9a5a' }, { p: [-0.025, -0.01, -0.04], s: [0.03, 0.04, 0.03], c: '#5a9a5a' }, { p: [0.025, -0.01, -0.04], s: [0.03, 0.04, 0.03], c: '#5a9a5a' }],
  }[kind];
  const geo = voxFig(S), G = new THREE.Group(); geo.computeBoundingBox(); const m = mkm(geo, cachedMat('fig', () => std({ vertexColors: true, roughness: 0.55 })), G, [0, -geo.boundingBox.min.y + 0.012, 0]); mkm(rbox(0.1, 0.012, 0.1, 0.004, 1), cachedMat('figbase', () => std({ color: '#3c3d4a', roughness: 0.6 })), G, [0, 0.006, 0]); return G;
}
export function buildTrophy(kind = 'cup', seed = 1) {
  const gold = cachedMat('gold', () => new THREE.MeshStandardMaterial({ color: '#e3b64b', roughness: 0.38, metalness: 0.55, envMapIntensity: 0.9 })), wood = cachedMat('trbase', () => std({ color: '#7a4c2c', roughness: 0.6 })), G = new THREE.Group();
  mkm(rbox(0.07, 0.025, 0.07, 0.006), wood, G, [0, 0.0125, 0]); mkm(lathe([[0, 0], [0.026, 0], [0.026, 0.008], [0.01, 0.016], [0.008, 0.04]], 20), gold, G, [0, 0.025, 0]);
  if (kind === 'cup') { mkm(lathe([[0.006, 0], [0.024, 0.012], [0.034, 0.05], [0.036, 0.075], [0.03, 0.078], [0.028, 0.05], [0.012, 0.014], [0.0, 0.0]], 24), gold, G, [0, 0.062, 0]); for (const s of [-1, 1]) mkm(new THREE.TorusGeometry(0.02, 0.004, 8, 14, Math.PI), gold, G, [s * 0.04, 0.115, 0], [0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2]); }
  else { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? 0.02 : 0.045; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } sh.closePath(); mkm(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }), gold, G, [0, 0.11, -0.006]); }
  return G;
}
export function buildMedal() { const G = new THREE.Group(), gold = cachedMat('gold2', () => new THREE.MeshStandardMaterial({ color: '#d9a640', roughness: 0.4, metalness: 0.5 })); const rib = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.12), std({ color: '#d9503f', side: THREE.DoubleSide })); rib.position.set(0, 0, 0); G.add(rib); mkm(cyl(null, 0.026, 0.026, 0.006, gold, 0, 0, 0, 24, [Math.PI / 2, 0, 0]).geometry, gold, G, [0, -0.15, 0.004], [Math.PI / 2, 0, 0]); return G; }
const leafTex = () => cachedMat('leaf', () => { const c = cvs(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.beginPath(); g.moveTo(64, 120); g.bezierCurveTo(8, 84, 8, 20, 54, 24); g.bezierCurveTo(60, 8, 68, 8, 74, 24); g.bezierCurveTo(120, 20, 120, 84, 64, 120); g.closePath(); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#77b35a'); gr.addColorStop(1, '#3f8a45'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(230,240,160,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 118); g.lineTo(64, 22); g.stroke(); g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(64, 100 - i * 20); g.lineTo(28 + i * 5, 80 - i * 17); g.moveTo(64, 100 - i * 20); g.lineTo(100 - i * 5, 80 - i * 17); g.stroke(); } g.fillStyle = 'rgba(240,230,120,.28)'; g.beginPath(); g.ellipse(46, 56, 14, 22, -0.4, 0, 7); g.fill(); });
  const t = ctex(c, { wrap: false }); return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }); });
export function buildPothos({ seed = 5, height = 0.2, vines = 4, hang = 0.45, potColor = '#d98a60', potH = 0.13 } = {}) {
  const G = new THREE.Group(), r = rng(seed), clay = matFrom(pixCanvas(128, 128, (x, y) => { const n = vnoise(3); const k = 0.9 + fbm(n, x * 0.2, y * 0.2, 3) * 0.2; const [R, Gg, B] = hexRGB(potColor); return [R * k, Gg * k, B * k, 0.5 + fbm(n, x * 0.3, y * 0.3, 3) * 0.4]; }), { nStrength: 1.6, rough: 0.85 });
  mkm(lathe([[0, 0], [0.058, 0], [0.075, potH], [0.082, potH + 0.0], [0.082, potH + 0.018], [0.07, potH + 0.018], [0.07, potH - 0.01], [0, potH - 0.01]], 28), clay, G, [0, 0, 0]);
  mkm(new THREE.CircleGeometry(0.068, 20), std({ color: '#3a2a22', roughness: 1 }), G, [0, potH - 0.008, 0], [-Math.PI / 2, 0, 0]);
  const leaves = []; for (let v = 0; v < vines; v++) { const a = v / vines * TAU + r(), up = height * (0.5 + r() * 0.5); const pts = []; const L = 10; for (let i = 0; i <= L; i++) { const u = i / L; const rr = 0.02 + u * 0.12; const y = potH + up * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) - Math.max(0, u - 0.4) * hang * (1.4 + r() * 0.4); pts.push(new THREE.Vector3(Math.cos(a) * rr * 1.2 + Math.sin(u * 9 + v) * 0.01, y, Math.sin(a) * rr * 1.2)); }
    const cur = new THREE.CatmullRomCurve3(pts); mkm(new THREE.TubeGeometry(cur, 24, 0.0045, 5, false), std({ color: '#5a8a42', roughness: 0.7 }), G, [0, 0, 0], null, false);
    for (let i = 2; i <= 22; i++) { const u = i / 22, pt = cur.getPoint(u), tg = cur.getTangent(u), s = 0.05 + 0.04 * r(), lg = new THREE.PlaneGeometry(s, s); lg.translate(0, s / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a) * 0.7 + (r() - 0.5), 0.35 - u * 0.4, Math.sin(a) * 0.7 + (r() - 0.5)).normalize()); lg.applyQuaternion(q); lg.translate(pt.x, pt.y, pt.z); leaves.push(lg); } }
  mkm(mergeGeometries(leaves, false), leafTex(), G, [0, 0, 0], null, true); return G;
}
export function buildCactus({ seed = 2 } = {}) {
  const G = new THREE.Group(), r = rng(seed), clay = std({ color: '#c9774e', roughness: 0.85 }), gm = std({ color: '#6fae6a', roughness: 0.7 });
  mkm(lathe([[0, 0], [0.04, 0], [0.052, 0.07], [0.056, 0.07], [0.056, 0.082], [0.0, 0.082]], 18), clay, G, [0, 0, 0]); const body = mkm(new THREE.CapsuleGeometry(0.03, 0.09, 4, 14), gm, G, [0, 0.14, 0]);
  const arm = mkm(new THREE.CapsuleGeometry(0.014, 0.04, 3, 8), gm, G, [0.04, 0.15, 0], [0, 0, 0.5]); mkm(new THREE.SphereGeometry(0.004, 6, 4), std({ color: '#f6e29a' }), G, [0, 0.19, 0.03]);
  for (let i = 0; i < 16; i++) { const a = i * 0.9, y = 0.1 + (i % 5) * 0.025; mkm(new THREE.ConeGeometry(0.0016, 0.012, 3), std({ color: '#f1e8c0' }), G, [Math.cos(a) * 0.03, y, Math.sin(a) * 0.03], [Math.sin(a) * 1.4, 0, -Math.cos(a) * 1.4], false); } return G;
}

// ---------------- baju, hanger, sepatu, tas ----------------
const SHIRT_PTS = {
  tee: [[-0.08, 0.335], [-0.04, 0.30], [0.04, 0.30], [0.08, 0.335], [0.21, 0.315], [0.345, 0.215], [0.30, 0.135], [0.215, 0.185], [0.215, -0.24], [-0.215, -0.24], [-0.215, 0.185], [-0.30, 0.135], [-0.345, 0.215], [-0.21, 0.315]],
  long: [[-0.08, 0.335], [-0.04, 0.30], [0.04, 0.30], [0.08, 0.335], [0.21, 0.315], [0.34, 0.24], [0.395, -0.13], [0.33, -0.15], [0.225, 0.14], [0.215, -0.24], [-0.215, -0.24], [-0.225, 0.14], [-0.33, -0.15], [-0.395, -0.13], [-0.34, 0.24], [-0.21, 0.315]],
};
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const nearPoly = (x, y, P) => { let m = 1e9, bx = x, by = y; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], [cx, cy] = P[i], dx = cx - ax, dy = cy - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), px = ax + t * dx, py = ay + t * dy, d = Math.hypot(x - px, y - py); if (d < m) { m = d; bx = px; by = py; } } return [bx, by]; };
const distPoly = (x, y, P) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], [bx, by] = P[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(x - ax - t * dx, y - ay - t * dy)); } return m; };
export function buildShirt({ color = '#d98d5f', kind = 'tee', seed = 1, hung = true, c2 = null } = {}) {
  const G = new THREE.Group(), P = SHIRT_PTS[kind === 'hoodie' ? 'long' : kind], n = vnoise(seed), nx = 46, ny = 56, x0 = -0.42, x1 = 0.42, y0 = -0.26, y1 = 0.36, pos = [], uv = [], idx = [];
  const vid = (i, j, side) => (j * (nx + 1) + i) * 2 + side;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { let x = lerp(x0, x1, i / nx), y = lerp(y0, y1, j / ny); const inside = inPoly(x, y, P); if (!inside) { [x, y] = nearPoly(x, y, P); } const d = inside ? distPoly(x, y, P) : 0; const th = (kind === 'hoodie' ? 0.026 : 0.017) * ss(0, 0.05, d); const w = (fbm(n, x * 7 + 2, y * 7, 3) - 0.5) * 0.02 + Math.sin(y * 24 + x * 6 + seed) * 0.003 * (1 - ss(-0.2, 0.3, y)); const sag = hung ? -Math.max(0, Math.abs(x) - 0.215) * 0.22 * (kind === 'tee' ? 1 : 0.5) : 0;
    for (const side of [1, -1]) { pos.push(x, y + sag, side * (th + w * ss(0, 0.04, d))); uv.push(x * 1.1 + 0.5, y * 1.1 + 0.5); } }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const cx = lerp(x0, x1, (i + 0.5) / nx), cy = lerp(y0, y1, (j + 0.5) / ny); if (!inPoly(cx, cy, P)) continue; const a = [vid(i, j, 0), vid(i + 1, j, 0), vid(i + 1, j + 1, 0), vid(i, j + 1, 0)], b = a.map((v) => v + 1); idx.push(a[0], a[1], a[2], a[0], a[2], a[3]); idx.push(b[0], b[2], b[1], b[0], b[3], b[2]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = matFrom(fabricCC(c2 ? 'stripe' : 'plain', color, c2 || color, '#fff', { seed, size: 128, scale: 2.5 }), { rx: 3, ry: 3, nStrength: 2.2, nScale: 0.8, rough: 0.93, extra: { side: THREE.DoubleSide } }); mkm(g, m, G, [0, 0, 0]);
  if (kind === 'hoodie') { mkm(new THREE.TorusGeometry(0.085, 0.032, 8, 20, Math.PI * 1.25), m, G, [0, 0.3, -0.03], [0.2, 0, Math.PI * 0.9 - 0.05]); mkm(rbox(0.26, 0.09, 0.04, 0.018), m, G, [0, -0.1, 0.04]); for (const s of [-1, 1]) mkm(new THREE.CylinderGeometry(0.003, 0.003, 0.11, 4), std({ color: '#f4efe4' }), G, [s * 0.025, 0.2, 0.034]); }
  return G;
}
export function buildHanger({ color = '#e8d6b8' } = {}) { const G = new THREE.Group(), m = cachedMat('hang', () => std({ color, roughness: 0.5 })); for (const s of [-1, 1]) bar(G, [0, 0.0, 0], [s * 0.22, -0.08, 0], 0.0042, m, 6, false); const hk = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.0, 0), new THREE.Vector3(0, 0.05, 0), new THREE.Vector3(0.015, 0.08, 0), new THREE.Vector3(0.0, 0.1, 0), new THREE.Vector3(-0.012, 0.085, 0)]); mkm(new THREE.TubeGeometry(hk, 12, 0.0035, 5, false), cachedMat('hang2', () => std({ color: '#c9ced4', roughness: 0.4, metalness: 0.6 })), G, [0, 0, 0], null, false); return G; }
export function buildSneaker({ color = '#f3efe6', accent = '#e8913f', seed = 1, kind = 'low' } = {}) {
  const G = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-0.14, 0.0); sh.lineTo(0.14, 0.0); sh.quadraticCurveTo(0.165, 0.012, 0.15, 0.045); sh.quadraticCurveTo(0.1, 0.07, 0.05, 0.075); sh.lineTo(-0.02, 0.1); sh.lineTo(-0.1, 0.105); sh.quadraticCurveTo(-0.15, 0.1, -0.145, 0.03); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 3 }); g.translate(0, 0.015, -0.03); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const t = ss(0, 0.17, x); p.setZ(i, z * (1 - 0.32 * t)); } g.computeVertexNormals();
  const up = matFrom(fabricCC('knit', color, color, '#fff', { seed, size: 128, scale: 1 }), { rx: 2, ry: 1, nStrength: 2, rough: 0.82 }); const body = mkm(g, up, G, [0, 0.018, 0]);
  const sole = cachedMat('sole', () => std({ color: '#f6f1e4', roughness: 0.7 })); const sg = rbox(0.32, 0.026, 0.108, 0.012); const sl = mkm(sg, sole, G, [0.005, 0.013, 0]); const pp = sg.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i); pp.setZ(i, z * (1 - 0.3 * ss(0, 0.17, x))); } sg.computeVertexNormals();
  mkm(rbox(0.1, 0.012, 0.11, 0.004), std({ color: accent, roughness: 0.6 }), G, [-0.1, 0.034, 0], null); mkm(rbox(0.1, 0.02, 0.06, 0.006), std({ color: accent, roughness: 0.6 }), G, [0.0, 0.1, 0], [0, 0, -0.5]);
  for (let i = 0; i < 4; i++) mkm(rbox(0.012, 0.006, 0.07 - i * 0.004, 0.003, 1), std({ color: '#fff', roughness: 0.85 }), G, [0.06 - i * 0.035, 0.087 + i * 0.012, 0], [0, 0, -0.3]); mkm(rbox(0.03, 0.01, 0.1, 0.004, 1), std({ color: '#2a2a32' }), G, [-0.14, 0.05, 0]);
  return G;
}
export function buildSandal({ color = '#3f86c9', seed = 1 } = {}) {
  const G = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(-0.13, 0); sh.quadraticCurveTo(-0.14, 0.04, -0.1, 0.045); sh.lineTo(0.08, 0.05); sh.quadraticCurveTo(0.15, 0.05, 0.15, 0); sh.quadraticCurveTo(0.14, -0.05, 0.07, -0.05); sh.lineTo(-0.1, -0.045); sh.quadraticCurveTo(-0.14, -0.04, -0.13, 0);
  const sm = matFrom(pixCanvas(64, 64, (x, y) => { const k = 0.92 + vnoise(5)(x * 0.4, y * 0.4) * 0.16; const [R, Gg, B] = hexRGB(color); return [R * k, Gg * k, B * k, 0.5 + vnoise(8)(x * 0.8, y * 0.8) * 0.3]; }), { nStrength: 2.2, rough: 0.55 });
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.018, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }); mkm(g, sm, G, [0, 0.0, 0], [-Math.PI / 2, 0, 0]); const st = new THREE.CatmullRomCurve3([new THREE.Vector3(0.05, 0.02, 0.0), new THREE.Vector3(0.02, 0.05, 0.03), new THREE.Vector3(-0.03, 0.06, 0.04)]); const st2 = new THREE.CatmullRomCurve3([new THREE.Vector3(0.05, 0.02, 0.0), new THREE.Vector3(0.02, 0.05, -0.03), new THREE.Vector3(-0.03, 0.06, -0.04)]);
  const stm = std({ color: shade(color, 0.85), roughness: 0.5 }); mkm(new THREE.TubeGeometry(st, 10, 0.009, 6, false), stm, G, [0, 0.015, 0]); mkm(new THREE.TubeGeometry(st2, 10, 0.009, 6, false), stm, G, [0, 0.015, 0]); return G;
}
export function buildBackpack({ color = '#4c5a78', accent = '#e8913f', seed = 4 } = {}) {
  const G = new THREE.Group(), fm = matFrom(fabricCC('knit', color, color, '#fff', { seed, size: 128 }), { rx: 3, ry: 4, nStrength: 2, rough: 0.9 }), dk = std({ color: shade(color, 0.7), roughness: 0.85 }), acc = std({ color: accent, roughness: 0.55 });
  const bd = mkm(rbox(0.3, 0.44, 0.16, 0.05, 3), fm, G, [0, 0.22, 0]); mkm(rbox(0.26, 0.2, 0.06, 0.03, 2), fm, G, [0, 0.14, 0.1]); mkm(rbox(0.2, 0.012, 0.006, 0.004, 1), dk, G, [0, 0.235, 0.132]); mkm(rbox(0.012, 0.03, 0.01, 0.004, 1), acc, G, [0.04, 0.225, 0.134]); mkm(rbox(0.012, 0.03, 0.01, 0.004, 1), acc, G, [-0.04, 0.225, 0.134]);
  mkm(rbox(0.2, 0.012, 0.006, 0.004, 1), dk, G, [0, 0.4, 0.081]); mkm(new THREE.TorusGeometry(0.045, 0.01, 8, 16, Math.PI), dk, G, [0, 0.44, 0], [0, 0, 0]); mkm(rbox(0.05, 0.2, 0.05, 0.02, 2), fm, G, [-0.165, 0.12, 0.02]);
  for (const s of [-1, 1]) mkm(rbox(0.05, 0.36, 0.018, 0.008, 1), dk, G, [s * 0.09, 0.22, -0.085], [0.05, 0, 0]); mkm(rbox(0.22, 0.14, 0.012, 0.006, 1), std({ color: '#f4e7cf', roughness: 0.85 }), G, [0, 0.3, 0.082]); return G;
}

// ---------------- snack, minuman, perabot kecil ----------------
function snackCanvas(kind) { const S = { chips: ['#f0c24a', '#d9503f', 'KRIPIK', 'PEDAS GAJE'], snack: ['#4f8fb0', '#f0e2c4', 'CIKI', 'BALAP'], mie: ['#d9503f', '#f4d070', 'MIE', 'GOSONG'], cokelat: ['#7a4c2c', '#f0c24a', 'COKLAT', 'BATANG'], biskuit: ['#6aa36a', '#f4ead0', 'BISKUIT', 'KALENG'] }[kind];
  return cvs(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, S[0]); gr.addColorStop(1, shade(S[0], 0.8)); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = S[1]; g.beginPath(); g.ellipse(w / 2, h * 0.42, 86, 66, 0.1, 0, 7); g.fill(); g.fillStyle = shade(S[0], 0.9); g.font = '900 52px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText(S[2], w / 2, h * 0.45); g.font = '700 28px Oswald, sans-serif'; g.fillStyle = '#fff'; g.fillText(S[3], w / 2, h * 0.7);
    g.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 40; i++) g.fillRect(((i * 53) % w), ((i * 91) % h), 10, 2); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, w, 22); g.fillRect(0, h - 22, w, 22); }); }
export function buildChipBag({ kind = 'chips', seed = 1, w = 0.17, h = 0.26, d = 0.05 } = {}) {
  const g = new THREE.BoxGeometry(w, h, d, 14, 20, 4), p = g.attributes.position, n = vnoise(seed);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), uy = y / (h / 2), ux = x / (w / 2); const puff = (1 - Math.pow(Math.abs(uy), 3)) * (1 - 0.35 * Math.pow(Math.abs(ux), 2)); const crimp = Math.abs(uy) > 0.88 ? Math.sin(x * 140) * 0.0018 : 0; p.setXYZ(i, x * (1 - 0.06 * Math.abs(uy)), y, z * puff + Math.sign(z) * 0.0015 + crimp + (fbm(n, x * 8, y * 8, 2) - 0.5) * 0.004); }
  g.computeVertexNormals(); const t = ctex(snackCanvas(kind), { wrap: false }); const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.38, metalness: 0.25, envMapIntensity: 0.6 }); const G = new THREE.Group(); mkm(g, m, G, [0, h / 2, 0]); return G;
}
export function buildNoodleCup({ seed = 1, burnt = false } = {}) {
  const G = new THREE.Group(), c = cvs(256, 128, (g, w, h) => { g.fillStyle = '#d9503f'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4d070'; g.fillRect(0, 0, w, 24); g.fillRect(0, h - 22, w, 22); g.fillStyle = '#fff'; g.font = '900 44px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('MIE GOSONG', w / 2, 74); g.font = '600 20px Oswald, sans-serif'; g.fillText('RASA PEDAS', w / 2, 104); });
  const t = ctex(c, { wrap: false }); mkm(new THREE.CylinderGeometry(0.045, 0.032, 0.095, 28, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, side: THREE.DoubleSide }), G, [0, 0.0475, 0]); mkm(new THREE.CylinderGeometry(0.0455, 0.0455, 0.005, 28), std({ color: '#f3ead8' }), G, [0, 0.095, 0]); mkm(new THREE.CircleGeometry(0.033, 20), std({ color: '#f3ead8' }), G, [0, 0.001, 0], [-Math.PI / 2, 0, 0]);
  const lid = new THREE.Mesh(new THREE.CircleGeometry(0.047, 20, 0, Math.PI), std({ color: '#f1c24a', side: THREE.DoubleSide, roughness: 0.5 })); lid.position.set(0, 0.098, 0); lid.rotation.x = -Math.PI / 2 + 0.0; lid.castShadow = true; G.add(lid); const lid2 = lid.clone(); lid2.rotation.set(-Math.PI / 2 - 1.1, 0, Math.PI); lid2.position.set(0, 0.098, 0); G.add(lid2);
  return G;
}
export function buildCan({ color = '#d9503f', label = 'COLA', seed = 1 } = {}) {
  const c = cvs(256, 128, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(0, 70); g.bezierCurveTo(70, 40, 130, 100, 256, 60); g.lineTo(256, 80); g.bezierCurveTo(130, 120, 70, 60, 0, 90); g.fill(); g.fillStyle = '#fff'; g.font = '900 34px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText(label, 64, 40); g.fillText(label, 192, 40); });
  const t = ctex(c, { wrap: false }), G = new THREE.Group(), al = new THREE.MeshStandardMaterial({ color: '#cfd4da', roughness: 0.35, metalness: 0.7, envMapIntensity: 0.8 });
  mkm(new THREE.CylinderGeometry(0.033, 0.033, 0.11, 28), new THREE.MeshStandardMaterial({ map: t, roughness: 0.38, metalness: 0.4, envMapIntensity: 0.7 }), G, [0, 0.062, 0]); mkm(new THREE.CylinderGeometry(0.03, 0.033, 0.006, 28), al, G, [0, 0.12, 0]); mkm(new THREE.CylinderGeometry(0.033, 0.03, 0.008, 28), al, G, [0, 0.0045, 0]); mkm(new THREE.TorusGeometry(0.012, 0.0018, 4, 10), al, G, [0.004, 0.124, 0], [-Math.PI / 2, 0, 0]); return G;
}
export function buildBottle({ liquid = '#c9803a', label = 'ES TEH', amount = 0.7, seed = 1 } = {}) {
  const G = new THREE.Group(), pet = new THREE.MeshPhysicalMaterial({ color: '#e8f6f8', transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0, depthWrite: false });
  const prof = [[0, 0], [0.028, 0], [0.034, 0.012], [0.034, 0.14], [0.03, 0.17], [0.016, 0.195], [0.0145, 0.215], [0.0, 0.215]]; mkm(lathe(prof, 24), pet, G, [0, 0, 0]).renderOrder = 2;
  const liq = new THREE.MeshStandardMaterial({ color: liquid, roughness: 0.2, transparent: true, opacity: 0.85, depthWrite: false }); const hy = 0.015 + amount * 0.15; mkm(lathe([[0, 0.003], [0.026, 0.003], [0.032, 0.014], [0.032, hy], [0, hy]], 20), liq, G, [0, 0, 0]);
  const c = cvs(256, 96, (g, w, h) => { g.fillStyle = '#2f9a5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 40px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText(label, w / 2, 62); g.fillStyle = '#f0c24a'; g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10); });
  mkm(new THREE.CylinderGeometry(0.0345, 0.0345, 0.05, 24, 1, true), new THREE.MeshStandardMaterial({ map: ctex(c, { wrap: false }), roughness: 0.5, side: THREE.DoubleSide }), G, [0, 0.075, 0]); mkm(new THREE.CylinderGeometry(0.0165, 0.0165, 0.014, 16), std({ color: '#2f9a5a', roughness: 0.5 }), G, [0, 0.222, 0]); return G;
}
export function buildWrapper({ color = '#f0c24a', seed = 1, s = 0.045 } = {}) {
  const g = new THREE.IcosahedronGeometry(s, 2), p = g.attributes.position, n = vnoise(seed); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (fbm(n, x * 40 + 3, y * 40 + z * 20, 3) - 0.5) * 0.9; p.setXYZ(i, x * k, y * k * 0.7, z * k); } g.computeVertexNormals();
  const G = new THREE.Group(); mkm(g, new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.35, flatShading: true }), G, [0, s * 0.5, 0]); return G;
}
export function buildMug({ color = '#f3ece0', band = '#e8913f', liquid = '#8a5a3a', seed = 1 } = {}) {
  const G = new THREE.Group(), cm = std({ color, roughness: 0.28 }); mkm(lathe([[0, 0], [0.036, 0], [0.04, 0.008], [0.042, 0.09], [0.04, 0.092], [0.0375, 0.088], [0.0375, 0.012], [0, 0.01]], 28), cm, G, [0, 0, 0]);
  mkm(new THREE.CylinderGeometry(0.0425, 0.0425, 0.018, 28, 1, true), std({ color: band, roughness: 0.35, side: THREE.DoubleSide }), G, [0, 0.05, 0]); mkm(new THREE.TorusGeometry(0.026, 0.006, 8, 16, Math.PI), cm, G, [0.043, 0.05, 0], [0, 0, -Math.PI / 2]);
  mkm(new THREE.CircleGeometry(0.037, 20), new THREE.MeshStandardMaterial({ color: liquid, roughness: 0.2 }), G, [0, 0.078, 0], [-Math.PI / 2, 0, 0]); return G;
}
export function buildGlass({ amount = 0.6 } = {}) {
  const G = new THREE.Group(); mkm(lathe([[0, 0], [0.03, 0.0], [0.034, 0.1], [0.0325, 0.1], [0.029, 0.006], [0, 0.006]], 24), new THREE.MeshPhysicalMaterial({ color: '#e8f4f8', transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false }), G, [0, 0, 0]).renderOrder = 2;
  mkm(lathe([[0, 0.006], [0.028, 0.006], [0.031, amount * 0.09], [0, amount * 0.09]], 20), new THREE.MeshStandardMaterial({ color: '#a8dcec', transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false }), G, [0, 0, 0]); return G;
}
export function cableTube(pts, { r = 0.0035, color = '#f2efe8', seg = 80, rough = 0.5 } = {}) { const cur = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); return mkm(new THREE.TubeGeometry(cur, seg, r, 6, false), cachedMat('cab' + color, () => std({ color, roughness: rough })), null, [0, 0, 0], null, true); }

// ---------------- lampu, kipas, jam ----------------
export function buildDeskLamp({ color = '#f2a65a' } = {}) {
  const G = new THREE.Group(), body = std({ color, roughness: 0.5 }), dark = std({ color: '#3b3a44', roughness: 0.5 });
  mkm(lathe([[0, 0], [0.075, 0], [0.08, 0.012], [0.05, 0.03], [0.02, 0.034], [0, 0.034]], 24), body, G, [0, 0, 0]);
  const J0 = [0, 0.034, 0], J1 = [0.06, 0.36, 0], J2 = [0.26, 0.47, 0];
  bar(G, J0, J1, 0.006, dark); bar(G, J1, J2, 0.006, dark); for (const j of [J0, J1, J2]) mkm(new THREE.SphereGeometry(0.0125, 10, 8), body, G, j);
  const head = new THREE.Group(); head.position.set(...J2); head.rotation.z = 0.5; G.add(head); mkm(new THREE.CylinderGeometry(0.028, 0.068, 0.09, 26, 1, true), new THREE.MeshStandardMaterial({ color, roughness: 0.45, side: THREE.DoubleSide }), head, [0, -0.04, 0]); mkm(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 14), body, head, [0, 0.008, 0]);
  const bulb = mkm(new THREE.SphereGeometry(0.024, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffd49a', emissiveIntensity: 0.0, roughness: 0.3 }), head, [0, -0.05, 0], null, false);
  const light = new THREE.SpotLight('#ffd3a0', 0, 3.2, 0.95, 0.7, 1.6); light.position.set(0, -0.05, 0); light.target.position.set(0, -1.0, 0); head.add(light, light.target);
  return { group: G, setOn(u) { bulb.material.emissiveIntensity = 2.5 * u; light.intensity = 9 * u; }, light, head, bulb };
}
export function buildFan({ seed = 1 } = {}) {
  const G = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: '#dfe3e6', roughness: 0.4, metalness: 0.5 }), body = std({ color: '#e9efe8', roughness: 0.55 }), acc = std({ color: '#5fa8c8', roughness: 0.5 });
  mkm(lathe([[0, 0], [0.2, 0], [0.22, 0.012], [0.2, 0.04], [0.08, 0.05], [0, 0.05]], 28), body, G, [0, 0, 0]); cyl(G, 0.018, 0.022, 0.78, steel, 0, 0.42, 0, 12);
  const head = new THREE.Group(); head.position.set(0, 0.82, 0); G.add(head); mkm(new THREE.CylinderGeometry(0.065, 0.075, 0.13, 20), acc, head, [0, 0, -0.04], [Math.PI / 2, 0, 0]);
  const wires = []; for (let i = 0; i < 3; i++) { const r = 0.07 + i * 0.07; const t = new THREE.TorusGeometry(r, 0.0035, 5, 28); t.translate(0, 0, 0.1); wires.push(t); } for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; const c = new THREE.CylinderGeometry(0.003, 0.003, 0.22, 4); c.rotateZ(Math.PI / 2); c.translate(0.11, 0, 0); c.rotateZ(a); c.translate(0, 0, 0.1); wires.push(c); }
  const back = wires.map((g) => g.clone().translate(0, 0, -0.14)); mkm(mergeGeometries(wires.concat(back), false), steel, head, [0, 0, 0], null, true);
  const blades = new THREE.Group(); blades.position.set(0, 0, 0.05); head.add(blades); const bs = new THREE.Shape(); bs.moveTo(0, 0); bs.quadraticCurveTo(0.06, 0.06, 0.045, 0.2); bs.quadraticCurveTo(0, 0.22, -0.045, 0.2); bs.quadraticCurveTo(-0.05, 0.08, 0, 0);
  const bm = new THREE.MeshStandardMaterial({ color: '#b8dcee', transparent: true, opacity: 0.72, side: THREE.DoubleSide, roughness: 0.35 }); for (let k = 0; k < 3; k++) { const b = mkm(new THREE.ExtrudeGeometry(bs, { depth: 0.004, bevelEnabled: false }), bm, blades, [0, 0, 0], [0.35, 0, 0]); const w = new THREE.Group(); b.parent.remove(b); w.add(b); w.rotation.z = k * TAU / 3; blades.add(w); }
  mkm(new THREE.SphereGeometry(0.03, 14, 10), acc, blades, [0, 0, 0.0]);
  return { group: G, update(t, on = 1) { blades.rotation.z = -t * 13 * on; head.rotation.y = 0.55 * Math.sin(t * 0.55 + seed) * (on ? 1 : 0); }, head };
}
export function clockCanvas(g, W = 256) { g.clearRect(0, 0, W, W); g.fillStyle = '#fbf3e2'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, 7); g.fill(); g.strokeStyle = 'rgba(80,50,30,.25)'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#4a3a30'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r0 = i % 3 === 0 ? W * 0.36 : W * 0.4, r1 = W * 0.44; g.lineWidth = i % 3 === 0 ? 7 : 3; g.strokeStyle = '#4a3a30'; g.beginPath(); g.moveTo(W / 2 + Math.sin(a) * r0, W / 2 - Math.cos(a) * r0); g.lineTo(W / 2 + Math.sin(a) * r1, W / 2 - Math.cos(a) * r1); g.stroke(); } }
export function buildWallClock({ hh = 23, mm = 42 } = {}) {
  const G = new THREE.Group(), c = cvs(256, 256, (g) => clockCanvas(g)); mkm(new THREE.CircleGeometry(0.17, 40), new THREE.MeshStandardMaterial({ map: ctex(c, { wrap: false }), roughness: 0.55 }), G, [0, 0, 0.012], null, false); mkm(new THREE.TorusGeometry(0.17, 0.014, 10, 40), std({ color: '#5a3a28', roughness: 0.5 }), G, [0, 0, 0.012]); mkm(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 36), std({ color: '#5a3a28' }), G, [0, 0, 0.0], [Math.PI / 2, 0, 0]);
  const hm = std({ color: '#2b2420', roughness: 0.5 }), mkHand = (len, w) => { const h = new THREE.Group(); mkm(rbox(w, len, 0.004, 0.001, 1), hm, h, [0, len / 2 - 0.01, 0], null, false); G.add(h); return h; }; const H = mkHand(0.08, 0.009), M = mkHand(0.12, 0.006), S = mkHand(0.135, 0.002); S.children[0].material = std({ color: '#d9503f' });
  H.position.z = 0.02; M.position.z = 0.023; S.position.z = 0.026; mkm(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 10), std({ color: '#d9503f' }), G, [0, 0, 0.028], [Math.PI / 2, 0, 0], false);
  const set = (h, m, s = 0) => { H.rotation.z = -((h % 12) + m / 60) / 12 * TAU; M.rotation.z = -(m + s / 60) / 60 * TAU; S.rotation.z = -s / 60 * TAU; }; set(hh, mm);
  return { group: G, set }; }

// ---------------- poster + pemandangan malam ----------------
export function posterCanvas(kind, W = 400, H = 560) {
  return cvs(W, H, (g, w, h) => { const r = rng(kind.length * 13 + 5);
    if (kind === 'film') { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c3a6b'); gr.addColorStop(0.55, '#e0875a'); gr.addColorStop(1, '#f2c76b'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.arc(w * 0.62, h * 0.38, 62, 0, 7); g.fill(); g.fillStyle = '#1d1f33'; for (let i = 0; i < 14; i++) { const bw = 22 + r() * 26, bh = 70 + r() * 150; g.fillRect(i * 30 - 10, h * 0.62 - bh + 70, bw, bh + h); } g.fillStyle = '#10121e'; g.fillRect(w * 0.42, h * 0.36, 34, 100); g.beginPath(); g.arc(w * 0.42 + 17, h * 0.34, 17, 0, 7); g.fill(); g.fillStyle = '#d9503f'; g.beginPath(); g.moveTo(w * 0.42, h * 0.38); g.lineTo(w * 0.3, h * 0.5); g.lineTo(w * 0.42, h * 0.46); g.fill();
      g.fillStyle = '#fff4d8'; g.font = '900 56px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('SEMESTA', w / 2, 70); g.fillText('BAYANGAN', w / 2, 128); g.font = '600 22px Oswald, sans-serif'; g.fillText('SEGERA DI BIOSKOP', w / 2, h - 28); }
    else if (kind === 'game') { g.fillStyle = '#2a2f5a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.fillRect(r() * w, r() * h * 0.6, 3, 3); } const px = 20; for (let x = 0; x < w; x += px) { const gh = 90 + Math.sin(x * 0.03) * 24 + (x % 60 < 30 ? 14 : 0); g.fillStyle = '#4f9a58'; g.fillRect(x, h - gh, px, px); g.fillStyle = '#7a5236'; g.fillRect(x, h - gh + px, px, gh); }
      g.fillStyle = '#e8b84a'; g.fillRect(w / 2 - 14, 210, 28, 28); g.fillStyle = '#d9503f'; g.fillRect(w / 2 - 26, 238, 52, 40); g.fillStyle = '#f0c9a0'; g.fillRect(w / 2 - 20, 214, 40, 22); g.fillStyle = '#cfd6de'; g.fillRect(w / 2 + 28, 212, 8, 70); g.fillRect(w / 2 + 20, 244, 24, 6); g.fillStyle = '#f4e8c0'; g.font = '900 64px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('BLOK', w / 2, 90); g.fillStyle = '#e8913f'; g.fillText('QUEST', w / 2, 152); g.fillStyle = '#fff'; g.font = '600 20px Oswald, sans-serif'; g.fillText('PETUALANGAN KOTAK', w / 2, 184); }
    else { g.fillStyle = '#f7e4c4'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.45, 260); gr.addColorStop(0, '#ffd89a'); gr.addColorStop(1, '#f7e4c4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = ['#e8913f', '#6fa7ae', '#d9503f', '#8bb36a'][i % 4]; g.fillRect(20 + (i % 4) * 96 + r() * 8, h * 0.75 + Math.floor(i / 4) * 24, 56, 14); }
      g.fillStyle = '#e8a05a'; g.fillRect(w / 2 - 70, 190, 140, 150); g.fillStyle = '#f2c9a0'; g.fillRect(w / 2 - 60, 120, 120, 90); g.fillStyle = '#2a2230'; g.fillRect(w / 2 - 34, 150, 14, 24); g.fillRect(w / 2 + 20, 150, 14, 24); g.fillStyle = '#d9503f'; g.fillRect(w / 2 - 22, 188, 44, 8); g.fillStyle = '#e8a05a'; g.fillRect(w / 2 - 110, 210, 34, 90); g.fillRect(w / 2 + 76, 210, 34, 90); g.fillStyle = '#6a4a38'; g.fillRect(w / 2 - 70, 340, 50, 70); g.fillRect(w / 2 + 20, 340, 50, 70);
      g.fillStyle = '#4a3a30'; g.font = '900 54px Oswald, sans-serif'; g.textAlign = 'center'; g.fillText('SI KOTAK', w / 2, 70); g.font = '600 22px Oswald, sans-serif'; g.fillText('FILM ANIMASI KELUARGA', w / 2, h - 24); }
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); });
}
export function nightViewCanvas(kind = 'night', W = 1536, H = 768) {
  return cvs(W, H, (g, w, h) => { const r = rng(kind === 'night' ? 21 : 33), nr = vnoise(kind === 'night' ? 4 : 5);
    const gr = g.createLinearGradient(0, 0, 0, h); if (kind === 'night') { gr.addColorStop(0, '#15204a'); gr.addColorStop(0.55, '#2c3d78'); gr.addColorStop(1, '#4b5d96'); } else { gr.addColorStop(0, '#9cc4e8'); gr.addColorStop(0.5, '#f7d9a8'); gr.addColorStop(1, '#f7b87a'); } g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (kind === 'night') { for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.7})`; const s = r() < 0.12 ? 3 : 2; g.fillRect(r() * w, r() * h * 0.5, s, s); } const mg = g.createRadialGradient(w * 0.72, h * 0.2, 0, w * 0.72, h * 0.2, 170); mg.addColorStop(0, 'rgba(220,235,255,.55)'); mg.addColorStop(0.3, 'rgba(160,190,255,.18)'); mg.addColorStop(1, 'rgba(120,150,255,0)'); g.fillStyle = mg; g.fillRect(0, 0, w, h); g.fillStyle = '#e8f0ff'; g.beginPath(); g.arc(w * 0.72, h * 0.2, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(160,180,230,.5)'; g.beginPath(); g.arc(w * 0.72 - 9, h * 0.2 - 6, 8, 0, 7); g.arc(w * 0.72 + 10, h * 0.2 + 10, 5, 0, 7); g.fill(); }
    else { const sg = g.createRadialGradient(w * 0.3, h * 0.42, 0, w * 0.3, h * 0.42, 330); sg.addColorStop(0, 'rgba(255,248,214,1)'); sg.addColorStop(0.2, 'rgba(255,230,160,.6)'); sg.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = sg; g.fillRect(0, 0, w, h); }
    for (let i = 0; i < 9; i++) { g.fillStyle = kind === 'night' ? `rgba(220,230,255,${0.05 + r() * 0.07})` : 'rgba(255,255,255,.45)'; g.beginPath(); const cx = r() * w, cy = h * (0.1 + r() * 0.3); for (let k = 0; k < 5; k++) g.ellipse(cx + k * 38, cy + Math.sin(k) * 8, 60, 16, 0, 0, 7); g.fill(); }
    const far = kind === 'night' ? '#26335f' : '#c79a82', mid = kind === 'night' ? '#1b2547' : '#a87a68', near = kind === 'night' ? '#10162f' : '#7a5548';
    const roofs = (col, base, minH, maxH, wn) => { g.fillStyle = col; let x = -20; while (x < w + 20) { const bw = 70 + r() * 90, bh = minH + r() * (maxH - minH); g.fillRect(x, base - bh, bw, bh + h); g.beginPath(); g.moveTo(x - 6, base - bh); g.lineTo(x + bw / 2, base - bh - 28 - r() * 16); g.lineTo(x + bw + 6, base - bh); g.fill(); if (wn) for (let k = 0; k < 3; k++) if (r() < 0.55) { g.fillStyle = kind === 'night' ? (r() < 0.7 ? '#ffd68a' : '#fff0c8') : 'rgba(255,255,240,.6)'; g.fillRect(x + 10 + k * 26, base - bh + 14 + (r() < 0.4 ? 28 : 0), 14, 18); g.fillStyle = col; } x += bw + r() * 12 - 4; } };
    roofs(far, h * 0.72, 40, 90, false); roofs(mid, h * 0.82, 55, 130, true); roofs(near, h * 0.95, 70, 120, true);
    for (const tx of [w * 0.12, w * 0.46, w * 0.83]) { g.strokeStyle = near; g.lineWidth = 9; g.beginPath(); g.moveTo(tx, h); g.quadraticCurveTo(tx + 8, h * 0.55, tx - 4, h * 0.38); g.stroke(); g.fillStyle = near; for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(tx - 4 + Math.cos(k * 0.8) * 4, h * 0.38, 70, 10, k * 0.8 - 1.2, 0, 7); g.fill(); } }
    g.fillStyle = near; g.fillRect(w * 0.64, h * 0.4, 7, h); g.fillRect(w * 0.64 - 30, h * 0.46, 70, 5); g.strokeStyle = near; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w * 0.64 + 35, h * 0.47); g.quadraticCurveTo(w * 0.82, h * 0.56, w, h * 0.5); g.moveTo(w * 0.64 - 30, h * 0.47); g.quadraticCurveTo(w * 0.35, h * 0.58, 0, h * 0.5); g.stroke();
    g.fillStyle = kind === 'night' ? 'rgba(10,15,40,.35)' : 'rgba(120,70,40,.18)'; g.fillRect(0, h * 0.9, w, h); });
}
