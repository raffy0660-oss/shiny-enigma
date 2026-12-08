// =====================================================================================================================
// Ep2 "Satria Pengen Terkenal" - HELIKOPTER Tuan Buas. Deterministik dari t / parameter. Meter, tanah y=0, depan = +z.
// Badan = SATU permukaan mulus (loft penampang superelips: kabin membulat -> boom ekor ramping), bukan kotak. Cat, garis panel, pintu, kaca, baut, goresan, tulisan
// dilukis ke tekstur 2048 (warna + peta tinggi untuk normal + ORM: kekasaran/metal). Kaca = kulit transparan beralpha-map (jendela) berkilap.
// buildHelikopter({ scale, doorOpen, seed }) -> { group, update(t), setRotor(rev_per_s), setDoor(u), setLights(on), setGrounded(on), anchors:{ doorStep, seat, nose, tail, rotorHub, rotorRadius } }
// =====================================================================================================================
import * as THREE from 'three';
import { TAU, clamp01, ss, lerp, rng, cvs, ctex, std, vnoise, fbm, normalFromCanvas, contactShadow, V3, rbox, lathe, mkm } from './gjtk_core.js';
import { toyMat, loftHull, offsetShell } from './gjtk_ep2_core.js';

const SECS = [   // penampang badan gemuk ala kartun (kubah kaca besar di depan), z menurun
  { z: 2.5, hw: 0.08, top: -0.2, bot: -0.5, n: 2.1 }, { z: 2.35, hw: 0.55, top: 0.22, bot: -0.68, n: 2.2 }, { z: 1.9, hw: 0.9, top: 0.64, bot: -0.85, n: 2.3 }, { z: 1.0, hw: 1.12, top: 0.94, bot: -0.9, n: 2.4 },
  { z: 0.0, hw: 1.18, top: 1.02, bot: -0.9, n: 2.4 }, { z: -1.0, hw: 1.06, top: 0.92, bot: -0.84, n: 2.5 }, { z: -1.8, hw: 0.72, top: 0.64, bot: -0.62, n: 2.3 }, { z: -2.4, hw: 0.4, top: 0.38, bot: -0.34, n: 2.1 },
  { z: -3.2, hw: 0.27, top: 0.26, bot: -0.22, n: 2.0 }, { z: -4.2, hw: 0.21, top: 0.2, bot: -0.17, n: 2.0 }, { z: -5.3, hw: 0.16, top: 0.16, bot: -0.13, n: 2.0 }];
const N = 2048, Z0 = 2.5, Z1 = -5.3;
const Yz = (z) => (Z0 - z) / (Z0 - Z1) * N, Xu = (u) => u * N;

// ---- cat fuselage: tiga kanvas sinkron (warna, tinggi, ORM) + mask kaca ----
function paintFuselage(seed) {
  const R = rng(seed), mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }, CC = mk(), HC = mk(), OC = mk(), GC = mk();
  const cg = CC.getContext('2d'), hg = HC.getContext('2d'), og = OC.getContext('2d'), gg = GC.getContext('2d');
  const rgb = (h) => h, orm = (r, m = 0) => `rgb(255,${Math.round(r * 255)},${Math.round(m * 255)})`, hv = (v) => `rgb(${v},${v},${v})`;
  cg.fillStyle = '#ee5a2f'; cg.fillRect(0, 0, N, N); hg.fillStyle = hv(128); hg.fillRect(0, 0, N, N); og.fillStyle = orm(0.38); og.fillRect(0, 0, N, N); gg.fillStyle = '#000'; gg.fillRect(0, 0, N, N);
  // gradasi cat halus (lebih terang di punggung, lebih gelap di bawah) supaya cat tidak datar
  { const gr = cg.createLinearGradient(0, 0, N, 0); gr.addColorStop(0, 'rgba(255,200,150,.18)'); gr.addColorStop(0.25, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(10,10,40,.28)'); gr.addColorStop(0.75, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(255,200,150,.18)'); cg.fillStyle = gr; cg.fillRect(0, 0, N, N); }
  // primitif: s = { c: warna, h: tinggi(0-255), r: kekasaran, m: metal }; fn menggambar path (u,z -> piksel)
  const wrapDraw = (fn) => { for (const o of [0, -N, N]) { for (const g of [cg, hg, og, gg]) { g.save(); g.translate(o, 0); } fn(); for (const g of [cg, hg, og, gg]) g.restore(); } };
  const polyPath = (g, pts) => { g.beginPath(); pts.forEach(([u, z], i) => (i ? g.lineTo(Xu(u), Yz(z)) : g.moveTo(Xu(u), Yz(z)))); g.closePath(); };
  const fillPoly = (pts, { c, h, r, m = 0, glass = false, wrap = false }) => { const run = () => { for (const [g, st] of [[cg, c], [hg, h === undefined ? null : hv(h)], [og, r === undefined ? null : orm(r, m)], [gg, glass ? '#fff' : null]]) { if (!st) continue; g.fillStyle = st; polyPath(g, pts); g.fill(); } }; wrap ? wrapDraw(run) : run(); };
  const strokePoly = (pts, { c, h, r, lw = 5, wrap = false, join = 'round' }) => { const run = () => { for (const [g, st] of [[cg, c], [hg, h === undefined ? null : hv(h)], [og, r === undefined ? null : orm(r)]]) { if (!st) continue; g.strokeStyle = st; g.lineWidth = lw; g.lineJoin = join; polyPath(g, pts); g.stroke(); } }; wrap ? wrapDraw(run) : run(); };
  const mirror = (pts) => pts.map(([u, z]) => [1 - u, z]);
  const both = (pts, fn) => { fn(pts); fn(mirror(pts)); };
  const rrect = (u0, u1, z0, z1, rr = 0.012) => { const pts = []; const cs = [[u0, z0], [u1, z0], [u1, z1], [u0, z1]]; for (let i = 0; i < 4; i++) { const a = cs[i], b = cs[(i + 1) % 4], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx / (u1 - u0 || 1), dz / (z0 - z1 || 1)); pts.push([a[0] + dx * 0.0, a[1] + dz * 0.0]); } return [[u0, z0], [u1, z0], [u1, z1], [u0, z1]]; };
  // pita warna
  fillPoly([[0.40, Z0 + 1], [0.60, Z0 + 1], [0.60, Z1 - 1], [0.40, Z1 - 1]], { c: '#2c3b6c', h: 128, r: 0.5 });                        // perut biru tua
  for (const u of [0.388, 0.612]) fillPoly([[u - 0.007, Z0 + 1], [u + 0.007, Z0 + 1], [u + 0.007, Z1 - 1], [u - 0.007, Z1 - 1]], { c: '#f6b93b', h: 150, r: 0.26, m: 0.6 });   // garis emas
  fillPoly([[-0.065, 0.45], [0.065, 0.45], [0.065, -1.6], [-0.065, -1.6]], { c: '#f7ecd4', h: 128, r: 0.45, wrap: true });          // atap krem
  fillPoly([[0.0, -3.2], [0.07, -3.2], [0.07, -3.55], [0.0, -3.55]], { c: '#f7ecd4', h: 128, r: 0.45, wrap: true }); for (const u of [0.2, 0.3]) null;
  for (const z of [-3.3, -4.6]) fillPoly([[0, z], [1, z], [1, z - 0.22], [0, z - 0.22]], { c: z === -3.3 ? '#2c3b6c' : '#f7ecd4', h: 128, r: 0.45 });   // cincin boom
  // kaca depan (bergelung di punggung) + jendela samping, kerangka krem
  const ws = [[-0.2, 0.5], [0.2, 0.5], [0.12, 2.15], [-0.12, 2.15]];
  fillPoly(ws, { c: '#1d3b48', h: 100, r: 0.04, glass: true, wrap: true }); strokePoly(ws, { c: '#f7ecd4', h: 150, r: 0.4, lw: 16, wrap: true });
  { const run = () => { for (const [g, st] of [[cg, '#f7ecd4'], [hg, hv(150)], [og, orm(0.4)]]) { g.fillStyle = st; g.fillRect(Xu(-0.012), Yz(2.15), Xu(0.024), Yz(0.5) - Yz(2.15)); } }; wrapDraw(run); }   // tiang tengah
  both([[0.13, -0.7], [0.31, -0.7], [0.31, 0.85], [0.27, 1.45], [0.15, 1.65]], (p) => { fillPoly(p, { c: '#1d3b48', h: 100, r: 0.04, glass: true }); strokePoly(p, { c: '#f7ecd4', h: 150, r: 0.4, lw: 14 }); });
  // pintu: garis recess + gagang + engsel
  both([[0.115, -1.4], [0.385, -1.4], [0.385, 0.85], [0.115, 0.85]], (p) => strokePoly(p, { c: '#4a1d10', h: 40, r: 0.7, lw: 4 }));
  both([[0.285, -1.15], [0.33, -1.15], [0.33, -0.85], [0.285, -0.85]], (p) => fillPoly(p, { c: '#f6b93b', h: 190, r: 0.22, m: 0.7 }));
  // garis panel melintang + baut
  for (const z of [1.7, -1.5, -2.1, -2.9]) fillPoly([[0, z], [1, z], [1, z - 0.012], [0, z - 0.012]], { c: '#7a2a14', h: 70, r: 0.6 });
  for (const u of [0.07, 0.43, 0.57, 0.93]) fillPoly([[u, Z0], [u + 0.003, Z0], [u + 0.003, Z1], [u, Z1]], { c: '#7a2a14', h: 90, r: 0.6 });
  for (let z = 2.2; z > -2.2; z -= 0.17) for (const u of [0.378, 0.622]) for (const [g, c] of [[cg, '#cfd5dc'], [hg, hv(215)], [og, orm(0.3, 0.8)]]) { g.fillStyle = c; g.beginPath(); g.arc(Xu(u), Yz(z), 5, 0, TAU); g.fill(); }
  // tulisan "TUAN BUAS" di dua sisi (dibaca dari hidung ke ekor di sisi kanan; dicerminkan di sisi kiri)
  const txt = (side) => { for (const [g, fill, stroke, sw] of [[cg, '#f7ecd4', '#2c3b6c', 14], [hg, hv(168), hv(110), 6], [og, orm(0.35), orm(0.5), 6]]) { g.save(); const cu = side > 0 ? 0.345 : 0.655; g.translate(Xu(cu), Yz(-0.3)); if (side > 0) g.transform(0, 1, 1, 0, 0, 0); else g.transform(0, -1, -1, 0, 0, 0); g.font = '900 92px Oswald, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText('TUAN BUAS', 0, 4); g.fillStyle = fill; g.fillText('TUAN BUAS', 0, 4); g.restore(); } };
  txt(1); txt(-1);
  // lambang berlian emas di sisi depan pintu
  const dia = (cu, cz, s) => { for (const [g, fill, st] of [[cg, '#f6b93b', '#2c3b6c'], [hg, hv(190), hv(110)], [og, orm(0.25, 0.7), orm(0.5)]]) { g.save(); g.translate(Xu(cu), Yz(cz)); g.rotate(cu < 0.5 ? Math.PI / 2 : -Math.PI / 2); g.fillStyle = fill; g.strokeStyle = st; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.9, -s * 0.2); g.lineTo(0, s); g.lineTo(-s * 0.9, -s * 0.2); g.closePath(); g.fill(); g.stroke(); g.restore(); } };
  dia(0.335, 1.75, 62); dia(0.665, 1.75, 62);
  // aus + goresan + noda: bintik, goresan panjang, aliran jelaga di belakang knalpot
  for (let i = 0; i < 9000; i++) { const x = R() * N, y = R() * N, a = R() * 0.07; cg.fillStyle = R() < 0.5 ? `rgba(20,10,10,${a})` : `rgba(255,235,210,${a * 0.8})`; cg.fillRect(x, y, 1 + R() * 2, 1 + R() * 2); }
  for (let i = 0; i < 70; i++) { const x = R() * N, y = R() * N, l = 12 + R() * 60, a = R() * Math.PI; cg.strokeStyle = 'rgba(255,240,225,.28)'; cg.lineWidth = 1.2; cg.beginPath(); cg.moveTo(x, y); cg.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); cg.stroke(); hg.strokeStyle = hv(90); hg.lineWidth = 1.2; hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); hg.stroke(); og.strokeStyle = orm(0.8); og.lineWidth = 2; og.beginPath(); og.moveTo(x, y); og.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); og.stroke(); }
  { const gr = cg.createLinearGradient(0, Yz(-1.2), 0, Yz(-3.6)); gr.addColorStop(0, 'rgba(30,20,20,.38)'); gr.addColorStop(1, 'rgba(30,20,20,0)'); for (const u of [0.06, 0.94]) { cg.fillStyle = gr; cg.fillRect(Xu(u - 0.025), Yz(-1.2), Xu(0.05), Yz(-3.6) - Yz(-1.2)); } }
  { const gr = cg.createLinearGradient(0, 0, 0, N); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.08)'); cg.fillStyle = gr; cg.fillRect(0, 0, N, N); }
  return { color: CC, height: HC, orm: OC, glass: GC };
}

export function buildHelikopter({ scale = 1, doorOpen = 0, seed = 7 } = {}) {
  const G = new THREE.Group(); G.name = 'helikopter'; const root = new THREE.Group(); G.add(root); root.scale.setScalar(scale);
  const P = paintFuselage(seed); const aniso = 8;
  const colT = ctex(P.color, { wrap: false, aniso }), nrmT = normalFromCanvas(P.height, 3.0, false), ormT = ctex(P.orm, { srgb: false, wrap: false, aniso }), gT = ctex(P.glass, { srgb: false, wrap: false, aniso });
  nrmT.wrapS = nrmT.wrapT = THREE.RepeatWrapping; colT.wrapS = THREE.RepeatWrapping; ormT.wrapS = THREE.RepeatWrapping; gT.wrapS = THREE.RepeatWrapping;
  const cutC = document.createElement('canvas'); cutC.width = cutC.height = N; { const g = cutC.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'difference'; g.drawImage(P.glass, 0, 0); } const cutT = ctex(cutC, { srgb: false, wrap: false, aniso: 1 }); cutT.wrapS = THREE.RepeatWrapping; cutT.generateMipmaps = false; cutT.minFilter = THREE.LinearFilter; gT.generateMipmaps = false; gT.minFilter = THREE.LinearFilter;
  const hullMat = new THREE.MeshPhysicalMaterial({ alphaMap: cutT, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide, map: colT, normalMap: nrmT, normalScale: new THREE.Vector2(0.9, 0.9), roughnessMap: ormT, metalnessMap: ormT, roughness: 1, metalness: 1, clearcoat: 0.8, clearcoatRoughness: 0.14, envMapIntensity: 1.15 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#8fd6ff', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.42, alphaMap: gT, envMapIntensity: 3.0, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false });
  const fus = new THREE.Group(); root.add(fus); fus.position.y = 1.62;
  const navy2 = () => toyMat('#2c3b6c', { seed: seed + 13, rough: 0.6 });
  const hullG = loftHull(SECS, { nu: 96, ns: 200 });
  const hull = new THREE.Mesh(hullG, hullMat); hull.castShadow = true; hull.receiveShadow = true; hull.name = 'hull'; fus.add(hull);
  const glass = new THREE.Mesh(offsetShell(hullG, 0.012), glassMat); glass.renderOrder = 3; glass.name = 'cockpitGlass'; fus.add(glass);

  // material bersama
  const orange = toyMat('#ee5a2f', { seed: seed, rough: 0.36, clear: 0.8, scuff: 0.6 }), cream = toyMat('#f7ecd4', { seed: seed + 2, rough: 0.42, clear: 0.6 }), navy = toyMat('#2c3b6c', { seed: seed + 3, rough: 0.46, clear: 0.5 }),
    gold = toyMat('#f6b93b', { seed: seed + 4, rough: 0.26, metal: 0.65, env: 1.3 }), dark = toyMat('#2a2630', { seed: seed + 5, rough: 0.55, metal: 0.2 }), steel = toyMat('#cfd5dc', { seed: seed + 6, rough: 0.28, metal: 0.85, env: 1.3 }), rubber = toyMat('#26232b', { seed: seed + 8, rough: 0.85 });

  // ---------- interior kokpit (terlihat lewat kaca) ----------
  { const seatM = toyMat('#3d3550', { seed: seed + 11, rough: 0.75 }), trim = toyMat('#f7ecd4', { seed: seed + 12, rough: 0.5 });
    for (const sx of [-0.45, 0.45]) { const b = new THREE.Mesh(rbox(0.7, 0.2, 0.7, 0.09, 4), seatM); b.position.set(sx, -0.45, 0.8); fus.add(b); const bk = new THREE.Mesh(rbox(0.7, 0.95, 0.2, 0.09, 4), seatM); bk.position.set(sx, 0.02, 0.38); bk.rotation.x = -0.12; fus.add(bk); const hr = new THREE.Mesh(rbox(0.38, 0.28, 0.14, 0.06, 3), seatM); hr.position.set(sx, 0.62, 0.34); fus.add(hr);
      const stk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.55, 10), dark); stk.position.set(sx, -0.32, 1.35); stk.rotation.x = 0.25; fus.add(stk); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), rubber); kn.position.set(sx, -0.03, 1.28); fus.add(kn); }
    const dash = new THREE.Mesh(rbox(1.15, 0.3, 0.5, 0.12, 4), dark); dash.position.set(0, -0.2, 1.45); dash.rotation.x = -0.28; fus.add(dash);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), new THREE.MeshStandardMaterial({ color: '#12303c', emissive: '#40d6ff', emissiveIntensity: 0.7, roughness: 0.3 })); scr.position.set(0, -0.02, 1.27); scr.rotation.x = -0.28 - 0.0; fus.add(scr);
    const fl = new THREE.Mesh(rbox(2.0, 0.08, 2.4, 0.03, 2), navy2()); fl.position.set(0, -0.72, 0.6); fus.add(fl); }
  // ---------- rumah mesin (loft kecil di atap) ----------
  { const cg = loftHull([{ z: 0.5, hw: 0.2, top: 0.12, bot: -0.02, n: 2.2 }, { z: 0.2, hw: 0.56, top: 0.5, bot: -0.2, n: 2.6 }, { z: -0.6, hw: 0.64, top: 0.62, bot: -0.28, n: 2.8 }, { z: -1.4, hw: 0.56, top: 0.5, bot: -0.28, n: 2.6 }, { z: -2.0, hw: 0.28, top: 0.22, bot: -0.12, n: 2.2 }], { nu: 48, ns: 70, cap: 0.08 });
    const cowl = new THREE.Mesh(cg, orange); cowl.position.set(0, 0.82, -0.05); cowl.castShadow = true; fus.add(cowl);
    const gc = cvs(256, 128, (g, w, h) => { g.fillStyle = '#1b1820'; g.fillRect(0, 0, w, h); g.fillStyle = '#4b4756'; for (let i = 0; i < 9; i++) g.fillRect(8, 10 + i * 12, w - 16, 4); }); const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.3), new THREE.MeshStandardMaterial({ map: ctex(gc, { wrap: false }), roughness: 0.5, metalness: 0.4 })); grille.position.set(0, 1.35, 0.17); grille.rotation.x = -0.18; fus.add(grille);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.6, 20, 1, true), steel); e.position.set(s * 0.42, 1.5, -1.55); e.rotation.x = Math.PI / 2 - 0.3; e.castShadow = true; fus.add(e); const ci = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 20), dark); ci.position.copy(e.position).addScaledVector(V3(0, 0.12, -0.3), 0); ci.position.y -= 0.0; ci.rotation.copy(e.rotation); ci.scale.set(0.82, 0.9, 0.82); fus.add(ci); } }
  // ---------- ekor: sirip + stabilizer + rotor ekor ----------
  { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.1, 0.4, 0.35, 1.1, 0.75, 1.75); sh.lineTo(1.18, 1.75); sh.bezierCurveTo(1.12, 1.1, 0.98, 0.45, 0.9, 0); sh.lineTo(0, 0);
    const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.045, bevelSegments: 5, curveSegments: 24 }); fg.translate(0, 0, -0.05); fg.rotateY(-Math.PI / 2);   // sirip mengarah ke atas, tebal di x, panjang di z
    fg.computeBoundingBox(); const bb = fg.boundingBox, fp = fg.attributes.position, fuv = []; for (let i = 0; i < fp.count; i++) fuv.push((fp.getZ(i) - bb.min.z) / (bb.max.z - bb.min.z), (fp.getY(i) - bb.min.y) / (bb.max.y - bb.min.y)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(fuv, 2));
    const fc = cvs(256, 256, (g, w, h) => { g.fillStyle = '#ee5a2f'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c3b6c'; g.fillRect(0, h * 0.18, w, h * 0.2); g.fillStyle = '#f6b93b'; g.fillRect(0, h * 0.4, w, h * 0.04); g.fillStyle = '#f7ecd4'; g.fillRect(0, h * 0.0, w, h * 0.04); }); const fm = new THREE.MeshPhysicalMaterial({ map: ctex(fc, { wrap: false }), roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.15, envMapIntensity: 1.1 });
    const fin = new THREE.Mesh(fg, fm); fin.position.set(0, 0.08, -4.35); fin.castShadow = true; fus.add(fin);
    const st = new THREE.Mesh(rbox(1.95, 0.08, 0.62, 0.04, 3), navy); st.position.set(0, 0.2, -4.75); st.castShadow = true; fus.add(st); for (const s of [-1, 1]) { const w = new THREE.Mesh(rbox(0.07, 0.34, 0.66, 0.03, 3), cream); w.position.set(s * 0.98, 0.2, -4.75); fus.add(w); } }
  { const tr = new THREE.Group(); tr.position.set(0.24, 1.55, -5.18); fus.add(tr); const hubm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 20), steel); hubm.rotation.z = Math.PI / 2; tr.add(hubm); const piv = new THREE.Group(); tr.add(piv); piv.userData.tail = true;
    for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.rotation.x = i * TAU / 4; piv.add(a); const bl = new THREE.Mesh(rbox(0.035, 0.7, 0.13, 0.015, 2), navy); bl.position.set(0.04, 0.4, 0); bl.castShadow = true; a.add(bl); } api_trPiv = piv; }
  // ---------- rotor utama ----------
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.1, 20), dark); mast.position.set(0, 2.1, -0.6); mast.castShadow = true; fus.add(mast);
  const hub = new THREE.Group(); fus.add(hub); hub.position.set(0, 2.7, -0.6);
  const swash = new THREE.Mesh(lathe([[0.0, 0.0], [0.3, 0.0], [0.34, 0.06], [0.3, 0.12], [0.2, 0.14], [0.14, 0.3], [0.0, 0.32]], 28), steel); swash.position.y = -0.1; hub.add(swash);
  const rot = new THREE.Group(); hub.add(rot); rot.position.y = 0.12;
  const bladeC = cvs(512, 64, (g, w, h) => { g.fillStyle = '#2b3158'; g.fillRect(0, 0, w, h); g.fillStyle = '#ee5a2f'; g.fillRect(w * 0.86, 0, w * 0.14, h); g.fillStyle = '#f7ecd4'; g.fillRect(w * 0.86, 0, w * 0.015, h); g.fillStyle = '#f6b93b'; g.fillRect(w * 0.12, h * 0.4, w * 0.02, h * 0.2); const n = vnoise(4); for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${n(i, 3) * 0.05})`; g.fillRect(Math.random() * 0, 0, 0, 0); } });
  const bladeM = new THREE.MeshPhysicalMaterial({ map: ctex(bladeC, { wrap: false }), roughness: 0.42, metalness: 0.2, clearcoat: 0.5, envMapIntensity: 1.0 });
  for (let i = 0; i < 4; i++) { const pv = new THREE.Group(); pv.rotation.y = i * TAU / 4; rot.add(pv); const bg = rbox(4.9, 0.07, 0.62, 0.032, 3), bp = bg.attributes.position; for (let k = 0; k < bp.count; k++) { const x = bp.getX(k), tp = clamp01((x + 2.45) / 4.9); bp.setZ(k, bp.getZ(k) * (1 - 0.22 * tp)); bp.setY(k, bp.getY(k) + (tp * tp) * 0.02); } bg.computeVertexNormals();
    const bl = new THREE.Mesh(bg, bladeM); bl.position.set(2.95, 0, 0); bl.rotation.x = 0.05; bl.castShadow = true; pv.add(bl); const gr = new THREE.Mesh(rbox(0.7, 0.16, 0.3, 0.07, 3), steel); gr.position.set(0.55, 0, 0); pv.add(gr); const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 10), steel); ar.rotation.z = Math.PI / 2; ar.position.set(0.5, 0.0, 0.26); pv.add(ar); }
  const bc = cvs(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 126); gr.addColorStop(0, 'rgba(44,59,108,0)'); gr.addColorStop(0.18, 'rgba(44,59,108,.10)'); gr.addColorStop(0.92, 'rgba(44,59,108,.24)'); gr.addColorStop(1, 'rgba(44,59,108,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const blur = new THREE.Mesh(new THREE.CircleGeometry(5.9, 64), new THREE.MeshBasicMaterial({ map: ctex(bc, { wrap: false }), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); blur.rotation.x = -Math.PI / 2; blur.position.y = 0.14; blur.renderOrder = 4; blur.userData.noOutline = true; hub.add(blur);
  // ---------- skid: tabung melengkung + penopang + palang ----------
  const sk = new THREE.Group(); root.add(sk);
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([V3(s * 1.12, 0.42, -1.6), V3(s * 1.12, 0.16, -1.25), V3(s * 1.12, 0.1, -0.5), V3(s * 1.12, 0.1, 1.9), V3(s * 1.12, 0.14, 2.4), V3(s * 1.12, 0.36, 2.85)]);
    const t = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.065, 14, false), dark); t.castShadow = true; sk.add(t);
    for (const z of [-0.45, 1.35]) { const a = V3(s * 1.1, 0.14, z), b = V3(s * 0.84, 0.93, z + (z < 0 ? 0.05 : -0.05)), m = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, a.distanceTo(b), 12), steel); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); m.castShadow = true; sk.add(m);
      const fr = new THREE.Mesh(rbox(0.09, 0.5, 0.2, 0.04, 2), dark); fr.position.set(s * 1.0, 0.45, z); fr.rotation.z = s * 0.16; sk.add(fr); } }
  for (const z of [-0.45, 1.35]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1.68, 10), dark); m.rotation.z = Math.PI / 2; m.position.set(0, 0.96, z); m.castShadow = true; sk.add(m); }
  // ---------- lampu ----------
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: '#ff3b3b', emissive: '#ff2a2a', emissiveIntensity: 1.6 })); beacon.position.set(0, 2.0, -1.1); fus.add(beacon);
  const landing = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshStandardMaterial({ color: '#fff6d6', emissive: '#fff0b0', emissiveIntensity: 2.2, roughness: 0.2 })); landing.position.set(0, -0.62, 2.78); landing.scale.z = 0.6; fus.add(landing);
  for (const [c, s] of [['#3bff7a', 1], ['#ff3b3b', -1]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4 })); m.position.set(s * 1.0, 0.2, -4.75); fus.add(m); }
  { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 6), steel); a.position.set(0.35, 1.85, -1.7); a.rotation.z = -0.3; fus.add(a); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 6), steel); b.position.set(-0.25, -0.95, 1.4); b.rotation.z = 0.25; fus.add(b); }
  contactShadow(G, 0, 0.3, 3.9 * scale, 8.2 * scale, { strength: 0.42, color: '40,36,60' }); const csh = G.children[G.children.length - 1];
  const api = { group: G, root, rotor: rot, shadow: csh, rev: 0, anchors: { doorStep: V3(1.25 * scale, 0.1, 0.0), seat: V3(0.4 * scale, 1.7 * scale, 0.5 * scale), nose: V3(0, 1.4 * scale, 2.8 * scale), tail: V3(0, 1.8 * scale, -5.2 * scale), rotorHub: V3(0, 4.4 * scale, -0.6 * scale), rotorRadius: 5.9 * scale },
    setDoor() {}, setRotor(rev) { api.rev = rev; blur.material.opacity = clamp01((rev - 1.5) / 6) * 0.85; },
    setLights(on) { beacon.material.emissiveIntensity = on ? 1.8 : 0; landing.material.emissiveIntensity = on ? 2.4 : 0; }, setGrounded(on) { csh.visible = on; },
    update(t) { const a = t * TAU * api.rev; rot.rotation.y = -a; if (api_trPiv) api_trPiv.rotation.x = a * 4.4; if (api.rev > 0) beacon.material.emissiveIntensity = Math.sin(t * 9) > 0.2 ? 1.8 : 0.1; } };
  G.userData.api = api; G.userData.paint = P; return api;
}
let api_trPiv = null;
