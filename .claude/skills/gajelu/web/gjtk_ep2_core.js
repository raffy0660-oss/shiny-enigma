// =====================================================================================================================
// Ep2: pembantu bersama gaya "chunky voxel-toy" (sama dengan Ep1: blok bevel tebal, cat lukis tangan, pastel jenuh).
//   toyMat(hex,{seed,rough,metal,scuff,grain}) -> material berpeta warna + normal (cat bergores halus, tepi aus)
//   blk(parent, w,h,d, mat, x,y,z, {r,seg,rot,shadow}) -> kotak bevel
//   rivets(parent, mat, pts, r) -> baut/paku kecil (instanced)
//   decalText(text, w,h,{font,color,stroke,bg}) -> kanvas teks
// =====================================================================================================================
import * as THREE from 'three';
import { TAU, rng, cvs, ctex, vnoise, fbm, pixCanvas, normalFromCanvas, hexRGB, rbox, mkm } from './gjtk_core.js';

const _toyCache = new Map();
export function toyMat(hex, { seed = 3, rough = 0.52, metal = 0.0, scuff = 0.5, grain = 0.06, repeat = 1, clear = 0, env = 0.9, extra = {} } = {}) {
  const key = [hex, seed, rough, metal, scuff, grain, repeat, clear, env].join('|'); if (_toyCache.has(key) && !Object.keys(extra).length) return _toyCache.get(key);
  const n = vnoise(seed), [br, bg, bb] = hexRGB(hex), r = rng(seed + 5);
  const sc = Array.from({ length: 26 }, () => ({ x: r(), y: r(), a: r() * Math.PI, l: 0.03 + r() * 0.12, w: 0.0008 + r() * 0.0018 }));   // goresan panjang
  const cc = pixCanvas(256, 256, (x, y, w, h) => { const u = x / w, v = y / h, f = fbm(n, u * 5, v * 5, 3), fine = n(x * 0.9, y * 0.9);
    let k = 0.95 + (f - 0.5) * 0.22 + (fine - 0.5) * grain, hv = 0.5 + (fine - 0.5) * 0.25 + (f - 0.5) * 0.1;
    for (const s of sc) { const dx = u - s.x, dy = v - s.y, ca = Math.cos(s.a), sa = Math.sin(s.a), along = dx * ca + dy * sa, across = -dx * sa + dy * ca; if (Math.abs(along) < s.l && Math.abs(across) < s.w) { k += 0.1 * scuff; hv -= 0.22 * scuff; } }
    return [br * k, bg * k, bb * k, hv]; });
  const map = ctex(cc.color, { rx: repeat, ry: repeat }), nm = normalFromCanvas(cc.height, 1.4); nm.repeat.set(repeat, repeat);
  const M = clear > 0 ? new THREE.MeshPhysicalMaterial({ map, normalMap: nm, normalScale: new THREE.Vector2(0.22, 0.22), roughness: rough, metalness: metal, clearcoat: clear, clearcoatRoughness: 0.2, envMapIntensity: env, ...extra })
    : new THREE.MeshStandardMaterial({ map, normalMap: nm, normalScale: new THREE.Vector2(0.22, 0.22), roughness: rough, metalness: metal, envMapIntensity: env, ...extra });
  if (!Object.keys(extra).length) _toyCache.set(key, M); return M;
}
export const blk = (parent, w, h, d, mat, x = 0, y = 0, z = 0, { r = 0.06, seg = 3, rot = null, shadow = true } = {}) => mkm(rbox(w, h, d, r, seg), mat, parent, [x, y, z], rot, shadow);
export function rivets(parent, mat, pts, r = 0.025) {
  const g = new THREE.CylinderGeometry(r, r * 1.15, r * 0.9, 8); g.rotateX(Math.PI / 2); const m = new THREE.InstancedMesh(g, mat, pts.length), d = new THREE.Object3D();
  pts.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.rotation.set(p[3] || 0, p[4] || 0, p[5] || 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.castShadow = false; parent.add(m); return m;
}
export function decalText(text, w = 512, h = 128, { font = '900 80px Oswald, Impact, sans-serif', color = '#ffffff', stroke = '#14213d', sw = 10, bg = null } = {}) {
  return cvs(w, h, (g) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (stroke) { g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(text, w / 2, h / 2 + 3); } g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 3); });
}
export function decalPlane(canvas, pw, ph) {
  const t = ctex(canvas, { wrap: false, aniso: 8 }); return new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false }));
}

// =====================================================================================================================
// LOFT: badan organik dari penampang superelips yang diinterpolasi (hull helikopter, kapal, dsb.). UV: u = sudut/2pi (0 = atas, .25 = sisi +x, .5 = bawah, .75 = sisi -x), v = 1 (z0, hidung = atas gambar) .. 0 (z1, ekor); kanvas flipY.
//   secs: [{ z, hw, top, bot, n }] urut z menurun; hw = setengah lebar, top/bot = tinggi atas (+) dan bawah (-), n = eksponen superelips (2 = elips, >2 = lebih kotak).
// =====================================================================================================================
export function loftHull(secs, { nu = 72, ns = 160, cap = 0.035 } = {}) {
  const z0 = secs[0].z, z1 = secs[secs.length - 1].z, K = ['hw', 'top', 'bot', 'n'];
  const hermite = (p0, p1, m0, m1, t) => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * p1 + (t3 - t2) * m1; };
  const at = (z, k) => { let i = 0; while (i < secs.length - 2 && z < secs[i + 1].z) i++; const a = secs[i], b = secs[i + 1], t = (a.z - z) / (a.z - b.z), s = (j) => secs[Math.max(0, Math.min(secs.length - 1, j))];
    const m = (j) => { const p = s(j - 1)[k], n = s(j + 1)[k]; return (n - p) / 2 * 1.0; }; return hermite(a[k], b[k], m(i), m(i + 1), t); };
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= ns; i++) { const f = i / ns, z = z0 + (z1 - z0) * f; const e = Math.min(1, Math.sqrt(Math.min(f, 1 - f) / cap)); const hw = at(z, 'hw') * e, top = at(z, 'top') * e, bot = at(z, 'bot') * e, n = Math.max(1.6, at(z, 'n')), p = 2 / n;
    for (let j = 0; j <= nu; j++) { const a = j / nu * TAU, s = Math.sin(a), c = Math.cos(a); pos.push(hw * Math.sign(s) * Math.pow(Math.abs(s), p), (c >= 0 ? top : bot) * Math.pow(Math.abs(c), p), z); uv.push(j / nu, 1 - f); } }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nu; j++) { const a = i * (nu + 1) + j, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.attributes.normal; for (let i = 0; i <= ns; i++) { const a = i * (nu + 1), b = a + nu; const x = nrm.getX(a) + nrm.getX(b), y = nrm.getY(a) + nrm.getY(b), zz = nrm.getZ(a) + nrm.getZ(b), l = Math.hypot(x, y, zz) || 1; nrm.setXYZ(a, x / l, y / l, zz / l); nrm.setXYZ(b, x / l, y / l, zz / l); }   // jahitan u=0/1 tanpa garis
  g.userData = { z0, z1 }; return g;
}
// kembalikan salinan geometri yang digeser sepanjang normal (kulit kaca)
export function offsetShell(geo, d) { const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d); return g; }
