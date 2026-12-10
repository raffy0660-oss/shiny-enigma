// ================= Lengan RIGID buatan sendiri (4 Des 2026, Irav: "lengan paling sering bug, bahu seperti karet — buang dan buat sendiri yang kaku") =================
// Diagnosis: segitiga lengan Tripo di-skin lunak (Clavicle/Upperarm/Forearm saling campur): saat lengan diangkat / menunjuk / menggali, segitiga bahu dan siku meregang-menekuk (efek karet), dan
// reachPalm menambah "lengan melar" sampai x3. Perbaikan: installArms(C) membuang semua segitiga yang punya vertex berbobot Upperarm/Forearm (tangan sudah diganti gjhand.js), lalu memasang
// bagian KAKU anak tulang: bola bahu (Upperarm, menutup sambungan badan-lengan), lengan atas = tumpukan 5 cincin silinder bertingkat (jari-jari + warna per cincin disampel dari mesh asli: lengan baju,
// garis, manset tetap terbawa sebagai warna), bola siku + lengan bawah (Forearm) sama. Tidak ada skin => tidak ada regang. ?arms=rigid -> globalThis.ARMS_RIGID = 1 : reachPalm tidak melar (jangkauan = panjang asli)
// dan batas puntir bahu ±80 derajat (limitArm di gjinteract.js). Default MATI; ?noarms=1 mematikan. API: installArms(C,{on}) -> C.arms = { sides:{L_,R_}, removed, total, parts }.
import * as THREE from 'three';
import { addRim } from './jrig.js';
import { clothNormal } from './gjfeet.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const NB = 5;
const _img = new WeakMap();
function texData(map) { let d = _img.get(map.image); if (!d) { const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); d = { g, w: im.width, h: im.height }; _img.set(map.image, d); } return d; }
function vcolor(mesh, i) { const mt = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material, map = mt.map, uv = mesh.geometry.attributes.uv; if (!map || !map.image || !uv) { const c = mt.color || new THREE.Color('#bbb'); return [c.r, c.g, c.b]; }
  const D = texData(map), u = uv.getX(i), v = map.flipY ? 1 - uv.getY(i) : uv.getY(i), d = D.g.getImageData(clamp(Math.floor(u * (D.w - 1)), 1, D.w - 2), clamp(Math.floor(v * (D.h - 1)), 1, D.h - 2), 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255]; }
const med = (a) => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
const pct = (a, q) => { a = a.slice().sort((x, y) => x - y); return a.length ? a[clamp(Math.floor(q * (a.length - 1)), 0, a.length - 1)] : 0; };

function buildArm(C, P, meshes, info) {
  const Up = C.bones[P + 'Upperarm'], Lo = C.bones[P + 'Forearm'], Ha = C.bones[P + 'Hand']; if (!Up || !Lo || !Ha) return null;
  C.root.updateMatrixWorld(true); const S = Up.getWorldPosition(V()), E = Lo.getWorldPosition(V()), W = Ha.getWorldPosition(V()), d1 = E.clone().sub(S), l1 = d1.length(), d2 = W.clone().sub(E), l2 = d2.length(); d1.normalize(); d2.normalize();
  const segs = [{ name: 'Upperarm', bone: Up, o: S, d: d1, len: l1, v: [] }, { name: 'Forearm', bone: Lo, o: E, d: d2, len: l2, v: [] }];
  info.forEach(({ m, P3, wUp, wFo }, mi) => { const N = P3.length / 3; for (let i = 0; i < N; i++) { for (const [sg, w] of [[segs[0], wUp[P]], [segs[1], wFo[P]]]) if (w[i] > 0.5) { const p = V(P3[i * 3], P3[i * 3 + 1], P3[i * 3 + 2]).sub(sg.o), t = clamp(p.dot(sg.d) / sg.len, 0, 1), r = p.addScaledVector(sg.d, -p.dot(sg.d)).length(); sg.v.push({ t, r, mi, i }); } } });
  const parts = []; const out = { P, segs: [] };
  for (const sg of segs) { const bins = []; for (let b = 0; b < NB; b++) { const vs = sg.v.filter((q) => q.t >= b / NB && q.t < (b + 1) / NB + 1e-9); bins.push(vs); }
    const rad = bins.map((vs) => (vs.length > 6 ? pct(vs.map((q) => q.r), 0.7) : 0)), fallback = rad.filter((x) => x > 0); const rf = fallback.length ? med(fallback) : 0.035; for (let b = 0; b < NB; b++) if (!rad[b]) rad[b] = rf;
    const col = bins.map((vs) => { const st = Math.max(1, Math.floor(vs.length / 40)), cs = vs.filter((_, q) => q % st === 0).map((q) => vcolor(meshes[q.mi], q.i)); return cs.length ? [med(cs.map((c) => c[0])), med(cs.map((c) => c[1])), med(cs.map((c) => c[2]))] : null; });
    for (let b = 0; b < NB; b++) if (!col[b]) col[b] = col.find((c) => c) || [0.8, 0.6, 0.5];
    out.segs.push({ rad, col, len: sg.len }); }
  { const AC = (globalThis.ARM_CUSTOM || {})[C.name]; if (AC) {      // LENGAN BUATAN SENDIRI (8 Des, Irav: 'potong tangan lengan Tuan Buas + Koh Wilim, ganti versi buatan kamu'): tabung bersih, warna lengan baju + kulit, tanpa sisa model asli
    const Rm = AC.R || Math.max(...out.segs[0].rad, 0.03) * AC.k, sl = AC.sleeve || out.segs[0].col[0], sk = AC.long ? sl : (AC.skin || out.segs[1].col[1] || out.segs[0].col[NB - 1]), lighter = (c) => c.map((x) => Math.min(1, x * 1.35 + 0.05));
    out.segs[0].rad = [1.08, 1.04, AC.long ? 1.0 : 1.14, 0.95, 0.92].map((x) => Rm * x); out.segs[0].col = AC.long ? [sl, sl, sl, sl, sl] : [sl, sl, sl, sk, sk];
    out.segs[1].rad = [0.88, 0.84, 0.8, 0.76, AC.long ? 0.82 : 0.72].map((x) => Rm * x); out.segs[1].col = AC.long ? [sl, sl, sl, sl, lighter(sl)] : [sk, sk, sk, sk, sk]; } }
  const shoulderR = out.segs[0].rad[0] * ((globalThis.ARM_CUSTOM || {})[C.name] && (globalThis.ARM_CUSTOM || {})[C.name].cap ? (globalThis.ARM_CUSTOM || {})[C.name].cap : 1.05), elbowR = Math.max(out.segs[0].rad[NB - 1], out.segs[1].rad[0]) * ((globalThis.ARM_CUSTOM || {})[C.name] && (globalThis.ARM_CUSTOM || {})[C.name].cap ? 1.06 : 1.0);
  const mats = new Map(), mat = (c) => { const k = c.map((x) => x.toFixed(2)).join(); if (!mats.has(k)) { const m = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace), roughness: 0.84, metalness: 0, normalMap: clothNormal(), normalScale: new THREE.Vector2(0.5, 0.5) }); addRim(m); mats.set(k, m); } return mats.get(k); };
  const mkMesh = (g, c) => { const me = new THREE.Mesh(g, mat(c)); me.castShadow = true; me.receiveShadow = false; me.frustumCulled = false; return me; };
  const mkGroup = (sg, bone, i) => { const G = new THREE.Group(); G.name = P + 'Rigid' + sg.name; G.matrixAutoUpdate = false; const a = Math.abs(sg.d.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0), x = a.clone().cross(sg.d).normalize(), z = x.clone().cross(sg.d).normalize(), M = new THREE.Matrix4().makeBasis(x, sg.d, z).setPosition(sg.o);
    const S2 = out.segs[i], h = sg.len * (i === 1 ? 1.06 : 1.0) / NB, ext = (b) => (i === 1 && b === NB - 1 ? sg.len * 0.06 : 0);
    for (let b = 0; b < NB; b++) { const rb = b === 0 ? S2.rad[0] : (S2.rad[b - 1] + S2.rad[b]) / 2, rt = b === NB - 1 ? S2.rad[NB - 1] : (S2.rad[b] + S2.rad[b + 1]) / 2; const g = new THREE.CylinderGeometry(Math.max(rt, 0.008), Math.max(rb, 0.008), h * 1.03 + ext(b), 20, 1); g.translate(0, b * h + (h * 1.03 + ext(b)) / 2 - h * 0.015, 0); G.add(mkMesh(g, S2.col[b])); }
    bone.updateMatrixWorld(true); G.matrix.copy(bone.matrixWorld).invert().multiply(M); bone.add(G); parts.push(G); return G; };
  mkGroup(segs[0], Up, 0); mkGroup(segs[1], Lo, 1);
  const ball = (r, p, bone, c, nm) => { const g = new THREE.SphereGeometry(r, 22, 16), me = mkMesh(g, c); me.name = nm; me.matrixAutoUpdate = true; bone.updateMatrixWorld(true); me.position.copy(bone.worldToLocal(p.clone())); me.scale.set(1 / bone.getWorldScale(V()).x, 1 / bone.getWorldScale(V()).y, 1 / bone.getWorldScale(V()).z); bone.add(me); parts.push(me); return me; };
  ball(shoulderR, S, Up, out.segs[0].col[0], P + 'RigidShoulder'); ball(elbowR, E, Lo, out.segs[0].col[NB - 1], P + 'RigidElbow');
  return { P, shoulderR, elbowR, segs: out.segs, parts, lengths: [l1, l2] };
}

export function installArms(C, { on = false, sides = ['L_', 'R_'] } = {}) {
  if (C.arms) return C.arms; const q = typeof location !== 'undefined' ? location.search : ''; if (/[?&]noarms/.test(q) || !(on || /[?&]arms=rigid/.test(q))) return null;
  const meshes = []; C.model.traverse((o) => { if (o.isSkinnedMesh && o.visible !== false) meshes.push(o); }); if (!meshes.length) return null;
  C.root.updateMatrixWorld(true); const info = [];
  meshes.forEach((m) => { const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, B = m.skeleton.bones, N = si.count, v = V(), P3 = new Float32Array(N * 3); m.skeleton.update(); const wUp = {}, wFo = {};
    for (const P of sides) { wUp[P] = new Float32Array(N); wFo[P] = new Float32Array(N); } const ixU = {}, ixF = {}; for (const P of sides) { ixU[P] = B.map((b) => b.name === P + 'Upperarm'); ixF[P] = B.map((b) => b.name === P + 'Forearm'); }
    for (let i = 0; i < N; i++) { m.getVertexPosition(i, v); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); P3[i * 3] = v.x; P3[i * 3 + 1] = v.y; P3[i * 3 + 2] = v.z;
      for (let k = 0; k < 4; k++) { const b = si.getComponent(i, k), w = sw.getComponent(i, k); for (const P of sides) { if (ixU[P][b]) wUp[P][i] += w; if (ixF[P][b]) wFo[P][i] += w; } } }
    info.push({ m, P3, wUp, wFo }); });
  const sd = {}, parts = []; for (const P of sides) { const S = buildArm(C, P, meshes, info); if (S) { sd[P] = S; parts.push(...S.parts); } }
  // buang segitiga lengan (sesudah pengukuran): bobot Upperarm/Forearm > 0,5 pada vertex mana pun
  const AC2 = (globalThis.ARM_CUSTOM || {})[C.name], FAR = {}; if (AC2) { const rp = C.root.getWorldPosition(V()); for (const P of Object.keys(sd)) { const S = C.bones[P + 'Upperarm'].getWorldPosition(V()); FAR[P] = { dx: Math.abs(S.x - rp.x) * (AC2.farK || 1.04), cx: rp.x, y: S.y + (AC2.farY ?? 0.14), yLo: S.y - (AC2.farLo ?? 0.3) }; } }      // buang SEMUA segitiga di luar lebar bahu (sisa lengan baju/tangan model asli) di bawah garis bahu
  let removed = 0, total = 0; info.forEach(({ m, wUp, wFo, P3 }) => { const g = m.geometry, ix = g.index ? g.index.array : null, T = ix ? ix.length : g.attributes.position.count, keep = [];
    for (let k = 0; k < T; k += 3) { const a = ix ? ix[k] : k, b = ix ? ix[k + 1] : k + 1, c = ix ? ix[k + 2] : k + 2; let hit = false; const thr = (globalThis.ARM_CUSTOM || {})[C.name] ? 0.1 : 0.5; for (const P of Object.keys(sd)) for (const i of [a, b, c]) { if (wUp[P][i] > thr || wFo[P][i] > thr) hit = true; if (AC2) { const f = FAR[P]; if (f && Math.abs(P3[i * 3] - f.cx) > f.dx && P3[i * 3 + 1] < f.y && P3[i * 3 + 1] > f.yLo) hit = true; } } if (hit) removed++; else keep.push(a, b, c); total++; }
    g.setIndex(new THREE.BufferAttribute(g.attributes.position.count > 65535 ? new Uint32Array(keep) : new Uint16Array(keep), 1)); });
  if (!Object.keys(sd).length) return null; globalThis.ARMS_RIGID = 1.0; C.arms = { sides: sd, removed, total, parts }; return C.arms;
}
