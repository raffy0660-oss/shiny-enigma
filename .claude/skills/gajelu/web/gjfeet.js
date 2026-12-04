// ================= Kaki / sepatu buatan sendiri (4 Des 2026, Irav: "potong tangan dan kaki, buatkan baru buatanmu sendiri, supaya tidak sering bug") =================
// Diagnosis: sepatu Tripo = mesh tak beraturan berbobot Foot + ToeBase. Titik terendahnya (soleLow) = vertex mana pun yang paling bawah, jadi saat jalan titik kontak
// meloncat antara tumit dan ujung (tanah "berubah-ubah": tenggelam / melayang / meluncur), pergelangan meninggalkan serpihan segitiga, dan soket L_Sole/R_Sole kadang 10-25 cm dari mesh.
// Perbaikan: installFeet(C) membuang segitiga bobot-kaki (+ sisa sepatu berbobot betis yang seluruhnya di dalam kotak telapak) lalu memasang kaki voxel prosedural: outsole datar (tebal tetap),
// midsole bergerigi, tumit + badan sepatu, toe box + tutup ujung, tali / tab / hiasan, dan MANSET kaus kaki (elips) yang menutup ujung betis. Tiap kaki = 2 bagian kaku:
// belakang (tumit-telapak) anak tulang Foot, depan (ujung) anak tulang ToeBase bila sendinya masuk akal. Titik kontak = 4 sudut outsole datar per bagian -> soleLow() pasti.
// Warna: k-means pada piksel tekstur sepatu asli (sol = vertex terendah, badan = klaster terbesar bukan sol, tali/tab = klaster berikutnya, kaus kaki = vertex betis di atas potongan).
// API:  installFeet(C,{on})  -> F | null.  Default MATI; hidup bila ?feet=1 (atau {on:true}); ?nofeet=1 selalu mematikan.
//       F.soleLow()   y dunia terendah dari semua titik kontak (kedua kaki)       F.contact(P) -> {y, x, z, n} kaki P ('L_'|'R_'): y terendah + pusat titik yang <1,5 cm darinya
//       F.clamp(g)    geser C.root.y supaya F.soleLow()=g                          F.tilt(P) derajat kemiringan sol terhadap tanah (0 = rata)
//       F.sides[P] = { Lf, Wf, Hs, ts (tebal sol), colors:{sole,upper,accent,tab,sock,cap}, G, GF }   F.removed / F.total = segitiga mesh lama yang dibuang / seluruhnya
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { addRim } from './jrig.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// gaya per karakter: ts = tebal sol / tinggi sepatu, kind = 'shoe' | 'sandal', cap = warna tutup ujung ('sole' = krem sol, 'upper' = warna badan), deco = hiasan
const STYLE = {
  satria: { kind: 'shoe', ts: 0.3, cap: 'sole', deco: 'tab' }, reyhan: { kind: 'shoe', ts: 0.3, cap: 'upper', deco: 'duck' }, adit: { kind: 'shoe', ts: 0.3, cap: 'sole', deco: 'tab', swap: true },
  budi: { kind: 'shoe', ts: 0.3, cap: 'upper', deco: 'tab' }, mawar: { kind: 'shoe', ts: 0.42, cap: 'sole', deco: 'bar' }, ucup: { kind: 'shoe', ts: 0.3, cap: 'sole', deco: 'bear' },
  masbakso: { kind: 'shoe', ts: 0.3, cap: 'sole', deco: 'tab', swap: true }, amba: { kind: 'shoe', ts: 0.28, cap: 'sole', deco: 'tab' },
  wati: { kind: 'sandal', ts: 0.22 }, pakrt: { kind: 'sandal', ts: 0.24 }, wowo: { kind: 'sandal', ts: 0.24 },
};

// ---- tekstur prosedural kecil: normal map dari derau kanvas (kain / karet), dipakai bersama
function noiseNormal(seed, scale = 1, size = 96) {
  const h = new Float32Array(size * size); let s = seed >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let k = 0; k < 3; k++) { const f = 3 << k, g = []; for (let i = 0; i < (f + 1) * (f + 1); i++) g.push(rnd()); const gi = (i, j) => g[(j % f) * (f + 1) + (i % f)];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = (x / size) * f, v = (y / size) * f, i0 = Math.floor(u), j0 = Math.floor(v), a = u - i0, b = v - j0; h[y * size + x] += ((gi(i0, j0) * (1 - a) + gi(i0 + 1, j0) * a) * (1 - b) + (gi(i0, j0 + 1) * (1 - a) + gi(i0 + 1, j0 + 1) * a) * b) / (1 << k); } }
  const c = document.createElement('canvas'); c.width = c.height = size; const g2 = c.getContext('2d'), im = g2.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const H = (xx, yy) => h[((yy + size) % size) * size + ((xx + size) % size)], dx = (H(x + 1, y) - H(x - 1, y)) * scale * 4, dy = (H(x, y + 1) - H(x, y - 1)) * scale * 4, l = Math.hypot(dx, dy, 1), o = (y * size + x) * 4; im.data[o] = (-dx / l * 0.5 + 0.5) * 255; im.data[o + 1] = (dy / l * 0.5 + 0.5) * 255; im.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; im.data[o + 3] = 255; }
  g2.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export const clothNormal = () => NM().cloth;
let _NM = null; const NM = () => _NM || (_NM = { cloth: noiseNormal(7, 0.7), rubber: noiseNormal(21, 1.3) });

// ---- warna dari tekstur
const _img = new WeakMap();
function texData(map) { let d = _img.get(map.image); if (!d) { const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); d = { g, w: im.width, h: im.height }; _img.set(map.image, d); } return d; }
function vcolor(mesh, i) { const mt = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material, map = mt.map, uv = mesh.geometry.attributes.uv; if (!map || !map.image || !uv) { const c = mt.color || new THREE.Color('#bbb'); return [c.r, c.g, c.b]; }
  const D = texData(map), u = uv.getX(i), v = map.flipY ? 1 - uv.getY(i) : uv.getY(i), d = D.g.getImageData(clamp(Math.floor(u * (D.w - 1)), 1, D.w - 2), clamp(Math.floor(v * (D.h - 1)), 1, D.h - 2), 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; }
const lin = (a) => new THREE.Color().setRGB(a[0], a[1], a[2], THREE.SRGBColorSpace);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const med = (arr, k) => { const a = arr.map((c) => c[k]).sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
const medCol = (arr) => (arr.length ? [med(arr, 0), med(arr, 1), med(arr, 2)] : null);
function kmeans(S, k) {     // S = [[r,g,b]]; init terjauh-pertama dari median; hasil terurut menurun menurut jumlah
  if (!S.length) return []; const C = [medCol(S)]; while (C.length < k) { let bi = 0, bd = -1; S.forEach((s, i) => { const d = Math.min(...C.map((c) => dist(c, s))); if (d > bd) { bd = d; bi = i; } }); C.push(S[bi].slice()); }
  const asg = new Array(S.length).fill(0); for (let it = 0; it < 12; it++) { S.forEach((s, i) => { let b = 0, bd = 9; C.forEach((c, j) => { const d = dist(c, s); if (d < bd) { bd = d; b = j; } }); asg[i] = b; });
    for (let j = 0; j < k; j++) { const m = S.filter((_, i) => asg[i] === j); if (m.length) C[j] = medCol(m); } }
  return C.map((c, j) => ({ c, n: asg.filter((x) => x === j).length })).filter((q) => q.n > 0).sort((a, b) => b.n - a.n);
}
const lighten = (c, k) => c.map((x) => clamp(x + (1 - x) * k, 0, 1)), darken = (c, k) => c.map((x) => x * (1 - k));

// ---- satu kaki
function buildFoot(C, P, meshes, st) {
  const Fb = C.bones[P + 'Foot']; if (!Fb) return null; const Tb = C.bones[P + 'ToeBase'] || C.bones[P + 'Toe']; const re = new RegExp('^' + P + '(Foot|ToeBase|Toe)');
  C.root.updateMatrixWorld(true); const info = [], pts = [];
  meshes.forEach((m, mi) => { const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, B = m.skeleton.bones, isF = B.map((b) => re.test(b.name)); m.skeleton.update();
    const N = si.count, flag = new Uint8Array(N), P3 = new Float32Array(N * 3), v = V(); for (let i = 0; i < N; i++) { m.getVertexPosition(i, v); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); P3[i * 3] = v.x; P3[i * 3 + 1] = v.y; P3[i * 3 + 2] = v.z;
      let w = 0; for (let k = 0; k < 4; k++) if (isF[si.getComponent(i, k)]) w += sw.getComponent(i, k); if (w > 0.5) { flag[i] = 1; pts.push({ x: v.x, y: v.y, z: v.z, i, mi }); } }
    info.push({ m, flag, P3 }); });
  if (pts.length < 40) return null;
  const pc = (a, q) => { a = a.slice().sort((x, y) => x - y); return a[clamp(Math.floor(q * (a.length - 1)), 0, a.length - 1)]; };
  const Y0 = pc(pts.map((p) => p.y), 0.002), yTopF = pc(pts.map((p) => p.y), 0.97);
  // arah telapak: PCA bidang xz dari vertex bagian bawah, condong ke +z
  const low = pts.filter((p) => p.y < Y0 + 0.45 * (yTopF - Y0)), mx = low.reduce((s, p) => s + p.x, 0) / low.length, mz = low.reduce((s, p) => s + p.z, 0) / low.length; let sxx = 0, szz = 0, sxz = 0; for (const p of low) { const dx = p.x - mx, dz = p.z - mz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
  let th = 0.5 * Math.atan2(2 * sxz, szz - sxx); const ratio = Math.hypot(szz - sxx, 2 * sxz) / (sxx + szz + 1e-9); th = ratio > 0.25 ? clamp(th, -0.4, 0.4) : 0;
  const F = V(Math.sin(th), 0, Math.cos(th)), X = V(Math.cos(th), 0, -Math.sin(th)), uOf = (p) => p.x * F.x + p.z * F.z, wOf = (p) => p.x * X.x + p.z * X.z;
  const us = pts.map(uOf), ws = pts.map(wOf), u0 = pc(us, 0.01), u1 = pc(us, 0.99), w0 = pc(ws, 0.01), w1 = pc(ws, 0.99), Lf = u1 - u0, Wf = w1 - w0, pad = 0.08 * Lf, uc = (u0 + u1) / 2, wc = (w0 + w1) / 2;
  // ---- potong: vertex berbobot kaki (>0.5), + sisa sepatu berbobot betis yang seluruhnya di dalam kotak telapak dan di bawah puncak potongan
  let removed = 0, total = 0; const ring = [], cut = [];
  info.forEach(({ m, flag, P3 }) => { const g = m.geometry, ix = g.index ? g.index.array : null, T = ix ? ix.length : g.attributes.position.count, keep = [], rem = [];
    const inBox = (i) => { const u = P3[i * 3] * F.x + P3[i * 3 + 2] * F.z, w = P3[i * 3] * X.x + P3[i * 3 + 2] * X.z; return u > u0 - pad && u < u1 + pad && w > w0 - pad && w < w1 + pad && P3[i * 3 + 1] < yTopF - 0.004; };
    for (let k = 0; k < T; k += 3) { const a = ix ? ix[k] : k, b = ix ? ix[k + 1] : k + 1, c = ix ? ix[k + 2] : k + 2; const hit = flag[a] || flag[b] || flag[c] || (inBox(a) && inBox(b) && inBox(c)); if (hit) { removed++; rem.push(a, b, c); } else keep.push(a, b, c); total++; }
    for (const i of rem) if (!flag[i]) { const x = P3[i * 3], y = P3[i * 3 + 1], z = P3[i * 3 + 2], u = x * F.x + z * F.z, w = x * X.x + z * X.z; if (u > u0 - pad && u < u1 + pad && w > w0 - pad && w < w1 + pad) ring.push({ x, y, z, u, w, m, i }); }
    cut.push({ g, keep }); });
  for (const { g, keep } of cut) g.setIndex(new THREE.BufferAttribute(g.attributes.position.count > 65535 ? new Uint32Array(keep) : new Uint16Array(keep), 1));
  // ---- cincin = ujung betis yang tersisa
  let ra = null;
  if (ring.length > 8) { const ys = ring.map((r) => r.y), yr = pc(ys, 0.97) - 0.012, top0 = ring.filter((r) => r.y > yr - 0.014), top = top0.length > 8 ? top0 : ring, rw = top.map((r) => r.w), ru = top.map((r) => r.u);
    ra = { u: (pc(ru, 0.05) + pc(ru, 0.95)) / 2, w: (pc(rw, 0.05) + pc(rw, 0.95)) / 2, rz: Math.max(0.012, (pc(ru, 0.95) - pc(ru, 0.05)) / 2), rx: Math.max(0.012, (pc(rw, 0.95) - pc(rw, 0.05)) / 2), yMax: pc(ys, 0.97), y: yr, pts: ring }; }
  if (!ra) { const a = Fb.getWorldPosition(V()); ra = { u: uOf(a), w: wOf(a), rz: 0.03, rx: 0.03, yMax: Y0 + 0.8 * (yTopF - Y0), y: Y0 + 0.8 * (yTopF - Y0), pts: [] }; }
  const Hs = Math.max(0.07, Math.max(ra.yMax, Y0 + 0.5 * (yTopF - Y0)) - Y0);       // tinggi sepatu sampai ujung potongan betis
  // ---- warna
  const sub = pts.filter((_, q) => q % Math.max(1, Math.floor(pts.length / 500)) === 0), cs = sub.map((p) => ({ c: vcolor(meshes[p.mi], p.i), h: (p.y - Y0) / Math.max(0.05, yTopF - Y0) }));
  let lowBand = cs.filter((s) => s.h > 0.07 && s.h < 0.3), sl = kmeans(lowBand.map((s) => s.c), 2), soleC = (sl[0] && sl[0].c) || medCol(cs.map((s) => s.c)) || [0.8, 0.75, 0.68];
  const sat = (c) => Math.max(...c) - Math.min(...c), rest = cs.filter((s) => s.h >= 0.25 && dist(s.c, soleC) > 0.2).map((s) => s.c), cl = kmeans(rest, 4).map((q) => ({ ...q, k: q.n * (0.25 + sat(q.c)) })).sort((a, b) => b.k - a.k);
  let tabBear = null, upperC0 = cl[0] ? cl[0].c : darken(soleC, 0.35); if (st.swap && upperC0) { const t = soleC; soleC = upperC0; upperC0 = t; }
  if (st.deco === 'bear') { tabBear = upperC0; upperC0 = lighten(soleC, 0.12); }
  const upperC = upperC0, accentC = cl[1] ? cl[1].c : darken(soleC, 0.25), tabC = tabBear || (cl[2] ? cl[2].c : darken(upperC, 0.3));
  const above = []; info.forEach(({ m, flag, P3 }, mi) => { const N = P3.length / 3, stp = Math.max(1, Math.floor(N / 40000)); for (let i = 0; i < N; i += stp) { if (flag[i]) continue; const y = P3[i * 3 + 1]; if (y < ra.yMax - 0.005 || y > ra.yMax + 0.06) continue; const x = P3[i * 3], z = P3[i * 3 + 2], u = x * F.x + z * F.z, w = x * X.x + z * X.z; if (Math.abs(u - ra.u) < ra.rz * 1.5 + 0.02 && Math.abs(w - ra.w) < ra.rx * 1.5 + 0.02) above.push(vcolor(m, i)); } });
  const near = above.length > 6 ? above : ra.pts.filter((r) => r.y > ra.y - 0.02).filter((_, q, a) => q % Math.max(1, Math.floor(a.length / 120)) === 0).map((r) => vcolor(r.m, r.i)), sockC = medCol(near) || lighten(soleC, 0.3), capC = st.cap === 'upper' ? upperC : lighten(soleC, 0.25);
  const colors = { sole: lin(soleC), upper: lin(upperC), accent: lin(accentC), tab: lin(tabC), sock: lin(sockC), cap: lin(capC) };
  const matCache = {}; const mat = (key, c, rough, nm, off = 0) => { const k = key + off; if (matCache[k]) return matCache[k]; const col = c.clone(); if (off) col.offsetHSL(0, 0, off); const m = new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: 0, normalMap: NM()[nm], normalScale: new THREE.Vector2(0.55, 0.55) }); addRim(m); return (matCache[k] = m); };
  // ---- geometri (lokal: x lateral, y naik dari bidang sol, z depan; z = 0 tengah telapak)
  const ts = clamp(st.ts * Hs * 0.85, 0.016, 0.06), z0 = -Lf / 2, z1 = Lf / 2, hw = Wf / 2, rr = (w, h, d) => Math.max(0.0015, Math.min(w, h, d) * 0.22);
  const parts = { rear: {}, front: {} }, addG = (grp, key, g) => { const q = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); (parts[grp][key] || (parts[grp][key] = [])).push(q); };
  const box = (grp, key, w, h, d, x, y0, z, r) => { const g = new RoundedBoxGeometry(w, h, d, 2, r ?? rr(w, h, d)); g.translate(x, y0 + h / 2, z); addG(grp, key, g); };
  const flat = (grp, key, w, h, d, x, y0, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y0 + h / 2, z); addG(grp, key, g); };
  const rimG = (grp, key, rx, h, rz, x, y0, z, rs = 14) => { const g = new THREE.CylinderGeometry(1, 1, h, rs, 1); g.scale(rx, 1, rz); g.translate(x, y0 + h / 2, z); addG(grp, key, g); };
  const cutZ = Tb ? uOf(Tb.getWorldPosition(V())) - uc : null, useToe = cutZ !== null && cutZ > z0 + Lf * 0.38 && cutZ < z1 - Lf * 0.2, zSplit = useToe ? cutZ : z0 + Lf * 0.56;       // sendi ujung (bila masuk akal)
  const slab = (g, za, zb) => { if (zb - za < 0.004) return; const zm = (za + zb) / 2, d = zb - za; flat(g, 'rubber', Wf * 0.96, ts * 0.34, d, 0, 0, zm); box(g, 'sole', Wf, ts * 0.7, d, 0, ts * 0.3, zm, Math.min(ts * 0.3, d * 0.3));
    const n = Math.max(1, Math.round(d / 0.04)); for (let q = 0; q < n; q++) { const zq = za + (q + 0.5) * d / n; for (const sx of [-1, 1]) box(g, 'rubber', Wf * 0.04, ts * 0.32, d / n * 0.5, sx * (hw + 0.001), ts * 0.04, zq, 0.002); } };
  slab('rear', z0, zSplit); slab('front', zSplit, z1);
  const ub = ts * 0.9, grp = (z) => (z >= zSplit ? 'front' : 'rear');
  if (st.kind === 'sandal') {
    const fh = Math.max(0.02, (Hs - ts) * 0.5);
    box('rear', 'upper', Wf * 0.74, fh, zSplit - z0 - Lf * 0.12, 0, ub, (z0 + Lf * 0.12 + zSplit) / 2);
    box('front', 'upper', Wf * 0.82, fh * 0.62, z1 - zSplit - Lf * 0.12, 0, ub, (zSplit + z1 - Lf * 0.12) / 2);
    const tw = Wf * 0.8 / 5; for (let q = 0; q < 5; q++) { const ln = Lf * (0.13 - 0.012 * Math.abs(q - 1)); box('front', 'upper', tw * 0.94, fh * 0.55, ln, (q - 2) * tw * 1.04, ub, z1 - ln / 2 - 0.004, 0.003); }
    const sz = zSplit - Lf * 0.08; box(grp(sz), 'accent', Wf * 0.86, fh * 0.5 + 0.006, Lf * 0.12, 0, ub + fh * 0.5 - 0.004, sz, 0.004); for (const sx of [-1, 1]) box(grp(sz), 'accent', Wf * 0.09, ts * 0.9, Lf * 0.12, sx * Wf * 0.39, ub - ts * 0.3, sz, 0.003);
    colors.accent.copy(colors.sole);
  } else {
    const hUp = Hs * 0.8, hToe = Hs * 0.44, hMid = Hs * 0.62, zh = z0 + Lf * 0.38;
    box('rear', 'upper', Wf * 0.94, hUp - ub, zh - z0, 0, ub, (z0 + zh) / 2, rr(Wf, hUp, 0.1) * 1.1);                       // tumit tinggi
    box('rear', 'upper', Wf * 0.92, hMid - ub, zSplit - zh + Lf * 0.1, 0, ub, (zh + zSplit + Lf * 0.1) / 2, rr(Wf, hMid, 0.1));    // punggung kaki
    box('rear', 'accent', Wf * 0.2, Hs * 0.78 - ub, Lf * 0.045, 0, ub, z0 + Lf * 0.012, 0.004);
    const tz0 = Math.min(zSplit - Lf * 0.04, z1 - Lf * 0.45), tl = z1 - tz0; box('front', 'upper', Wf * 0.96, hToe - ub, tl, 0, ub, (tz0 + z1) / 2, rr(Wf, hToe, tl) * 1.15);
    const capL = Lf * 0.22; box('front', 'cap', Wf * 0.99, hToe * 0.8 - ub * 0.6, capL, 0, ub * 0.75, z1 - capL / 2 + 0.002, rr(Wf, hToe, capL) * 1.2);
    const sz = zh + Lf * 0.04; box('rear', 'accent', Wf * 0.97, hMid - ub + 0.006, Lf * 0.09, 0, ub, sz, 0.004);
    const dk = st.deco; if (dk === 'tab') box('rear', 'tab', Wf * 0.42, Hs * 0.16, Lf * 0.16, 0, hMid - 0.005, sz + Lf * 0.06, 0.004);
    if (dk === 'bar') box('rear', 'accent', Wf * 0.96, Hs * 0.1, Lf * 0.5, 0, hUp - 0.004, (z0 + zSplit) / 2, 0.003);
    if (dk === 'duck') { const sy = hUp - 0.004; box('rear', 'duck', Wf * 0.36, Hs * 0.2, Lf * 0.16, 0, sy, sz + Lf * 0.04, 0.005); box('rear', 'beak', Wf * 0.16, Hs * 0.07, Lf * 0.07, 0, sy + Hs * 0.04, sz + Lf * 0.14, 0.002); }
    if (dk === 'bear') { for (const sx of [-1, 1]) { box('front', 'tab', Wf * 0.2, Wf * 0.2, Wf * 0.2, sx * Wf * 0.3, hToe - 0.008, z1 - Lf * 0.2, 0.01); box('front', 'dark', Wf * 0.09, Wf * 0.09, 0.008, sx * Wf * 0.2, hToe * 0.6, z1 + 0.001, 0.002); } box('front', 'dark', Wf * 0.14, Wf * 0.08, 0.01, 0, hToe * 0.45, z1 + 0.002, 0.003); }
    rimG('rear', 'accent', ra.rx * 1.14 + 0.004, Hs * 0.06, ra.rz * 1.14 + 0.004, ra.w - wc, hUp - 0.01, ra.u - uc);       // kerah empuk
  }
  // manset kaus kaki: elips, dari dalam sepatu naik menutupi cincin betis lama
  const cx = ra.w - wc, cz = ra.u - uc, cy0 = ts * 0.8, cy1 = ra.yMax - Y0 + 0.018;
  rimG('rear', 'sock', ra.rx * 1.04 + 0.003, Math.max(0.03, cy1 - cy0), ra.rz * 1.04 + 0.003, cx, cy0, cz, 16);
  rimG('rear', 'sockrim', ra.rx * 1.1 + 0.004, 0.014, ra.rz * 1.1 + 0.004, cx, cy1 - 0.012, cz, 16);
  // ---- rakit
  const mats = { rubber: mat('rubber', colors.sole.clone().offsetHSL(0, 0, -0.12), 0.95, 'rubber'), sole: mat('sole', colors.sole, 0.9, 'rubber'), upper: mat('upper', colors.upper, 0.82, 'cloth'), accent: mat('accent', colors.accent, 0.78, 'cloth', 0.02),
    cap: mat('cap', colors.cap, 0.8, 'cloth', 0.03), tab: mat('tab', colors.tab, 0.85, 'cloth'), sock: mat('sock', colors.sock, 0.92, 'cloth'), sockrim: mat('sockrim', colors.sock, 0.92, 'cloth', 0.05),
    duck: mat('duck', new THREE.Color('#f5c542'), 0.6, 'cloth'), beak: mat('beak', new THREE.Color('#e9833a'), 0.6, 'cloth'), dark: mat('dark', new THREE.Color('#3a2a22'), 0.7, 'cloth') };
  const M = new THREE.Matrix4().makeBasis(X, V(0, 1, 0), F).setPosition(V().addScaledVector(X, wc).addScaledVector(F, uc).setY(Y0));       // lokal -> dunia (bind)
  const mk = (gname, bone) => { const G = new THREE.Group(); G.name = P + 'Vox' + gname; G.matrixAutoUpdate = false;
    for (const [key, arr] of Object.entries(parts[gname])) { const g = arr.length > 1 ? mergeGeometries(arr, false) : arr[0]; const me = new THREE.Mesh(g, mats[key]); me.castShadow = true; me.receiveShadow = false; me.frustumCulled = false; G.add(me); }
    bone.updateMatrixWorld(true); G.matrix.copy(bone.matrixWorld).invert().multiply(M); bone.add(G); return G; };
  const G = mk('rear', Fb), GF = mk('front', useToe ? Tb : Fb);
  // titik kontak: 4 sudut outsole datar per bagian (lokal), dalam bingkai grup masing-masing; grup memakai bingkai bone, jadi simpan titik di bingkai M lalu pindahkan
  const cn = (za, zb) => [[-1, za + 0.002], [1, za + 0.002], [-1, zb - 0.002], [1, zb - 0.002]].map(([s, z]) => V(s * (Wf * 0.96 / 2 - 0.002), 0, z));
  const contacts = [{ g: G, p: cn(z0, zSplit) }, { g: GF, p: cn(zSplit, z1) }];
  const sock = C.bones[P + 'Sole']; if (sock) sock.position.copy(Fb.worldToLocal(V().setFromMatrixPosition(M)));       // soket sol: tengah telapak di bidang sol
  const _p = V();
  return { P, Lf, Wf, Hs, ts, Y0, colors, G, GF, removed, total, ring: ra, pts() { const o = []; for (const { g, p } of contacts) { g.updateWorldMatrix(true, false); for (const q of p) o.push(_p.copy(q).applyMatrix4(g.matrixWorld).clone()); } return o; } };
}

export function installFeet(C, { on = false, sides = ['L_', 'R_'] } = {}) {
  if (C.feet) return C.feet; const q = typeof location !== 'undefined' ? location.search : ''; if (/[?&]nofeet/.test(q) || !(on || /[?&]feet=1/.test(q))) return null;
  const meshes = []; C.model.traverse((o) => { if (o.isSkinnedMesh && o.visible !== false) meshes.push(o); }); if (!meshes.length) return null; const st = STYLE[C.name] || STYLE[C.base?.name] || { kind: 'shoe', ts: 0.3, cap: 'sole', deco: 'tab' };
  const sd = {}; let removed = 0, total = 0; for (const P of sides) { const S = buildFoot(C, P, meshes, st); if (S) { sd[P] = S; removed += S.removed; total += S.total; } }
  if (!Object.keys(sd).length) return null;
  const F = { sides: sd, removed, total, style: st,
    soleLow() { C.root.updateMatrixWorld(true); let m = 9; for (const P in sd) for (const p of sd[P].pts()) if (p.y < m) m = p.y; return m; },
    contact(P) { C.root.updateMatrixWorld(true); const pp = sd[P].pts(); let y = 9, id = 0; pp.forEach((p, q) => { if (p.y < y) { y = p.y; id = q; } }); const sel = pp.filter((p) => p.y < y + 0.015), c = sel.reduce((s, p) => s.add(p), V()).multiplyScalar(1 / sel.length); return { y, x: c.x, z: c.z, n: sel.length, id, ix: pp[id].x, iz: pp[id].z }; },
    clamp(g = 0) { const d = g - F.soleLow(); C.root.position.y += d; C.root.updateMatrixWorld(true); return d; },
    tilt(P) { C.root.updateMatrixWorld(true); const pp = sd[P].pts(), mid = (a, b) => a.clone().add(b).multiplyScalar(0.5), f = mid(pp[2], pp[3]).sub(mid(pp[0], pp[1])).normalize(), s = mid(pp[1], pp[3]).sub(mid(pp[0], pp[2])).normalize(), n = new THREE.Vector3().crossVectors(s, f).normalize(); return Math.acos(clamp(Math.abs(n.y), 0, 1)) * 180 / Math.PI; } };
  C.feet = F; return F;
}
