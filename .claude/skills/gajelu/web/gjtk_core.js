// =====================================================================================================================
// Kampung GajeLu "Misi Jadi Terkenal" (ep1 seri baru) - inti bersama: kanvas, noise, peta normal prosedural, material berlapis.
// Semua deterministik (rng berbenih, tanpa Math.random/Date). Satuan meter, tanah y=0.
// =====================================================================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const TAU = Math.PI * 2;
export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const cvs = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
export const ctex = (c, { srgb = true, rx = 1, ry = 1, wrap = true, aniso = 8 } = {}) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = aniso; return t; };
export const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, ...o });
export const hexRGB = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const rgbHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const shade = (hex, k) => { const [r, g, b] = hexRGB(hex); return rgbHex(r * k, g * k, b * k); };
export const mixHex = (a, b, t) => { const A = hexRGB(a), B = hexRGB(b); return rgbHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); };

// ---------- noise nilai 2D (halus), fbm ----------
export function vnoise(seed = 1) {
  const r = rng(seed), P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = r();
  const at = (x, y) => P[((y & 255) << 8) | (x & 255)];
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(lerp(at(xi, yi), at(xi + 1, yi), u), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), u), v); };
}
export const fbm = (n, x, y, o = 4) => { let a = 0.5, s = 0, f = 1; for (let i = 0; i < o; i++) { s += a * n(x * f, y * f); f *= 2.03; a *= 0.5; } return s / (1 - Math.pow(0.5, o)) * 0.5 + 0; };

// kanvas per-piksel: fn(x,y,w,h) -> [r,g,b,height0..1]; mengembalikan { color, height } (dua kanvas)
export function pixCanvas(w, h, fn) {
  const c = document.createElement('canvas'), hc = document.createElement('canvas'); c.width = hc.width = w; c.height = hc.height = h;
  const g = c.getContext('2d'), hg = hc.getContext('2d'), im = g.createImageData(w, h), hm = hg.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = fn(x, y, w, h), i = (y * w + x) * 4; im.data[i] = o[0]; im.data[i + 1] = o[1]; im.data[i + 2] = o[2]; im.data[i + 3] = 255; const hv = (o[3] ?? 0.5) * 255; hm.data[i] = hm.data[i + 1] = hm.data[i + 2] = hv; hm.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); hg.putImageData(hm, 0, 0); return { color: c, height: hc };
}
// tinggi (kanvas abu-abu) -> peta normal tangent-space (GL, Y+), data (bukan sRGB)
export function normalFromCanvas(hc, strength = 2, repeat = true) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data, oc = document.createElement('canvas'); oc.width = w; oc.height = h;
  const og = oc.getContext('2d'), img = og.createImageData(w, h);
  const H = (x, y) => { x = repeat ? ((x % w) + w) % w : Math.min(w - 1, Math.max(0, x)); y = repeat ? ((y % h) + h) % h : Math.min(h - 1, Math.max(0, y)); return src[(y * w + x) * 4] / 255; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255; img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i + 3] = 255; }
  og.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(oc); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
// material siap pakai dari { color, height } : map + normalMap (+ roughness opsional)
export function matFrom(cc, { rx = 1, ry = 1, nStrength = 2, nScale = 1, rough = 0.85, metal = 0, extra = {} } = {}) {
  const map = ctex(cc.color, { rx, ry }), nm = normalFromCanvas(cc.height, nStrength); nm.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({ map, normalMap: nm, normalScale: new THREE.Vector2(nScale, nScale), roughness: rough, metalness: metal, ...extra });
}

// ---------- tekstur prosedural ----------
const jit = (r, a) => (r() - 0.5) * a;
export function plasterCC(base, seed = 3, size = 512) {
  const n1 = vnoise(seed), n2 = vnoise(seed + 9), [br, bg, bb] = hexRGB(base);
  return pixCanvas(size, size, (x, y, w, h) => { const u = x / w * 4, v = y / h * 4; const big = fbm(n1, u, v, 3), fine = fbm(n2, x * 0.35, y * 0.35, 3), k = 0.9 + big * 0.2 + (fine - 0.5) * 0.05;
    return [br * k, bg * k, bb * (k * 0.99 + 0.008), 0.5 + (fine - 0.5) * 0.9 + (big - 0.5) * 0.15]; });
}
export function woodCC(base, { size = 512, boards = 6, vertical = true, seed = 5, knots = 3, dark = 0.0 } = {}) {
  const n = vnoise(seed), n3 = vnoise(seed + 5), [br, bg, bb] = hexRGB(base), r = rng(seed + 1), bt = Array.from({ length: boards }, () => 0.86 + r() * 0.26), off = Array.from({ length: boards }, () => r() * 40);
  const kn = Array.from({ length: knots }, () => ({ x: r(), y: r(), s: 0.02 + r() * 0.03 }));
  return pixCanvas(size, size, (x, y, w, h) => { const along = vertical ? y : x, across = vertical ? x : y, bw = (vertical ? w : h) / boards, bi = Math.min(boards - 1, Math.floor(across / bw)), lx = across - bi * bw; let gap = lx < 2 || lx > bw - 2.5 ? 1 : 0;
    let warp = 0; for (const k of kn) { const dx = (vertical ? x / w : y / h) - k.x, dy = (vertical ? y / h : x / w) - k.y, d = Math.hypot(dx, dy); warp += Math.exp(-d * d / (k.s * k.s)) * 0.9; }
    const gr = fbm(n, (across + off[bi]) * 0.09 + warp * 4, along * 0.012, 4), ring = Math.sin((across + off[bi]) * 0.16 + gr * 9 + warp * 12) * 0.5 + 0.5, f = bt[bi] * (0.9 + gr * 0.2 + ring * 0.07 - warp * 0.18) * (1 - dark);
    const fine = n3(across * 0.8, along * 0.05); const kk = gap ? 0.4 : f * (0.97 + fine * 0.06);
    return [br * kk, bg * kk, bb * kk, gap ? 0 : 0.55 + ring * 0.12 + (gr - 0.5) * 0.25]; });
}
export function tileCC(base, { size = 512, n = 4, seed = 8, grout = '#c9bfae', veins = true } = {}) {
  const nn = vnoise(seed), [br, bg, bb] = hexRGB(base), [gr, gg, gb] = hexRGB(grout), r = rng(seed + 2), tone = Array.from({ length: n * n }, () => 0.94 + r() * 0.1);
  return pixCanvas(size, size, (x, y, w, h) => { const s = w / n, tx = Math.floor(x / s), ty = Math.floor(y / s), lx = x - tx * s, ly = y - ty * s, g = lx < 2.5 || ly < 2.5 ? 1 : 0, t = tone[ty * n + tx];
    const vein = veins ? Math.pow(Math.abs(Math.sin((x + y * 0.6) * 0.03 + fbm(nn, x * 0.01, y * 0.01, 4) * 9)), 14) * 0.1 : 0, sp = fbm(nn, x * 0.05, y * 0.05, 3) * 0.06; const bev = Math.min(lx, ly) < 7 ? 0.97 : 1;
    return g ? [gr, gg, gb, 0.05] : [br * (t - vein + sp) * bev, bg * (t - vein + sp) * bev, bb * (t - vein + sp) * bev, 0.6]; });
}
// kain: 'plaid' (flanel kotak), 'stripe', 'knit', 'dots', 'plain'; c1 dasar, c2 aksen, c3 garis kecil
export function fabricCC(kind, c1, c2, c3 = '#ffffff', { size = 512, seed = 12, scale = 1 } = {}) {
  const n = vnoise(seed), A = hexRGB(c1), B = hexRGB(c2), C = hexRGB(c3);
  return pixCanvas(size, size, (x, y, w, h) => { const u = x / w, v = y / h; let m = 0, thread = 0.5 + 0.5 * Math.sin(x * 1.9) * Math.sin(y * 1.9), hv = 0.5 + (thread - 0.5) * 0.16, fz = fbm(n, x * 0.3, y * 0.3, 2) * 0.08;
    if (kind === 'plaid') { const a = Math.sin(u * TAU * 4 * scale) * 0.5 + 0.5, b = Math.sin(v * TAU * 4 * scale) * 0.5 + 0.5; m = Math.max(a > 0.8 ? 1 : 0, b > 0.8 ? 1 : 0) * 0.7; const th = Math.max(Math.abs(Math.sin(u * TAU * 16 * scale)) > 0.985 ? 1 : 0, Math.abs(Math.sin(v * TAU * 16 * scale)) > 0.985 ? 1 : 0); const k = 0.93 + thread * 0.12 + fz; const o0 = lerp(A[0], B[0], m), o1 = lerp(A[1], B[1], m), o2 = lerp(A[2], B[2], m); return [lerp(o0, C[0], th * 0.7) * k, lerp(o1, C[1], th * 0.7) * k, lerp(o2, C[2], th * 0.7) * k, hv]; }
    if (kind === 'stripe') { m = Math.sin(u * TAU * 6 * scale) > 0 ? 1 : 0; const k = 0.93 + thread * 0.12 + fz; return [lerp(A[0], B[0], m) * k, lerp(A[1], B[1], m) * k, lerp(A[2], B[2], m) * k, hv]; }
    if (kind === 'knit') { const cx = (x * 0.25) % 1, row = Math.floor(y * 0.25), off = (row % 2) * 0.5, s = Math.abs(((cx + off) % 1) - 0.5) * 2, vv = (y * 0.25) % 1, st = Math.pow(1 - Math.abs(s - vv), 2); const k = 0.82 + st * 0.3 + fz; return [A[0] * k, A[1] * k, A[2] * k, 0.3 + st * 0.6]; }
    if (kind === 'dots') { const gx = (u * 8 * scale) % 1, gy = (v * 8 * scale) % 1, d = Math.hypot(gx - 0.5, gy - 0.5); m = d < 0.16 ? 1 : 0; const k = 0.94 + thread * 0.1 + fz; return [lerp(A[0], B[0], m) * k, lerp(A[1], B[1], m) * k, lerp(A[2], B[2], m) * k, hv]; }
    const k = 0.94 + thread * 0.1 + fz; return [A[0] * k, A[1] * k, A[2] * k, hv]; });
}
export function rugCC(seed = 4, size = 512) {   // karpet tenun: bingkai + belah ketupat + bulu halus
  const n = vnoise(seed), pal = ['#b9654a', '#e8c98b', '#6f8f93', '#f2e3c6', '#8a4a3a'].map(hexRGB);
  return pixCanvas(size, size, (x, y, w, h) => { const u = x / w, v = y / h, e = Math.min(u, v, 1 - u, 1 - v); let c = pal[1];
    if (e < 0.05) c = pal[4]; else if (e < 0.085) c = pal[3]; else if (e < 0.13) c = pal[0]; else { const dd = Math.abs(((u * 4) % 1) - 0.5) + Math.abs(((v * 4) % 1) - 0.5); c = dd < 0.2 ? pal[2] : dd < 0.34 ? pal[3] : dd < 0.5 ? pal[0] : pal[1]; }
    const pile = n(x * 0.9, y * 0.9), k = 0.88 + pile * 0.22; return [c[0] * k, c[1] * k, c[2] * k, 0.4 + pile * 0.6]; });
}
export function glassyCanvasNoop() { return null; }

// ---------- helper mesh ----------
export const rbox = (w, h, d, r = 0.01, seg = 2) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
export const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
export const mkm = (geo, mat, parent, pos = [0, 0, 0], rot, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); if (rot) m.rotation.set(...rot); m.castShadow = shadow; m.receiveShadow = true; if (parent) parent.add(m); return m; };
export const cyl = (p, rt, rb, h, m, x, y, z, seg = 20, rot) => mkm(new THREE.CylinderGeometry(rt, rb, h, seg), m, p, [x, y, z], rot);
export const box = (p, w, h, d, m, x, y, z, r = 0.008, rot) => mkm(rbox(w, h, d, r), m, p, [x, y, z], rot);
// penanda benda untuk hitungan "jumlah objek": G.userData.props = [{name, ...}]
export function tag(obj, name, list) { obj.userData.prop = name; if (list) list.push(name); return obj; }
export function countProps(root) { const s = new Set(); let n = 0; root.traverse((o) => { if (o.userData && o.userData.prop) { n++; s.add(o.userData.prop); } }); return { objects: n, kinds: s.size }; }
// bayangan kontak palsu (AO kuat di sambungan): bidang gradien radial gelap-hangat
let _csTex = null;
export function contactShadow(parent, x, z, w, d, { y = 0.003, strength = 0.5, color = '20,12,16', rot = 0 } = {}) {
  _csTex ??= (() => { const c = cvs(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }); const t = new THREE.CanvasTexture(c); return t; })();
  const [r, gg, b] = color.split(',').map(Number);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(r / 255, gg / 255, b / 255), alphaMap: _csTex, transparent: true, opacity: strength, depthWrite: false, toneMapped: true, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, y, z); m.renderOrder = 1; m.receiveShadow = false; parent.add(m); return m;
}
// geometri vertex-warna gabungan (figur mainan voxel, dll): parts [{p:[x,y,z], s:[w,h,d], c:'#hex', r}]
export function voxFig(parts) {
  const gs = parts.map((pt) => { const g = rbox(pt.s[0], pt.s[1], pt.s[2], pt.r ?? 0.004, 1); g.translate(pt.p[0], pt.p[1], pt.p[2]); if (pt.rot) { g.translate(-pt.p[0], -pt.p[1], -pt.p[2]); g.rotateX(pt.rot[0] || 0); g.rotateY(pt.rot[1] || 0); g.rotateZ(pt.rot[2] || 0); g.translate(pt.p[0], pt.p[1], pt.p[2]); }
    const col = new THREE.Color(pt.c), n = g.attributes.position.count, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); return g; });
  return mergeGeometries(gs, false);
}
export { mergeGeometries };
// batang silinder dari titik a ke titik b (array [x,y,z])
export function bar(parent, a, b, r, mat, seg = 8, shadow = true) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), mat); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = shadow; m.receiveShadow = true; if (parent) parent.add(m); return m; }
// poster: kanvas -> bidang berbingkai
export function framedPlane(parent, w, h, canvas, { frame = '#f3ead8', fw = 0.012, x = 0, y = 0, z = 0, ry = 0, glossy = false, tilt = 0 } = {}) {
  const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.set(0, ry, tilt); parent.add(G);
  const t = ctex(canvas, { wrap: false, aniso: 8 }); const face = mkm(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: glossy ? 0.35 : 0.8, metalness: 0, envMapIntensity: 0.4 }), G, [0, 0, 0.007], null, false);
  mkm(rbox(w + fw * 2, h + fw * 2, 0.014, 0.004, 1), std({ color: frame, roughness: 0.7 }), G, [0, 0, 0], null, true); face.userData.poster = true; return G;
}
export function setShadowAll(root, cast = true, receive = true) { root.traverse((o) => { if (o.isMesh) { o.castShadow = cast && o.castShadow !== false; o.receiveShadow = receive; } }); }
