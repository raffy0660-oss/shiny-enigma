// ================= Tangan voxel berjari (3 Des 2026, Irav: "tangan seperti blok/sarung tangan tanpa jari, kaku, tidak bisa memegang benda") =================
// Diagnosis (tools/tangan/, docs/ref/tangan_diag_sheet.jpg): mesh Tripo tidak punya jari yang bisa ditekuk. Rig asli (satria, reyhan, adit, wowo, mawar) punya 24 tulang jari
// tapi bobotnya menyapu jari lebur jadi satu gumpalan (gripCurl 1,2 = kain kusut); rig donor Satria (ucup, budi, amba, wati, pakrt, masbakso, budi2) bobot jari = 0:
// tangan = SATU blok kaku di tulang Hand (fitSkeletonToBody memaksa semua vertex di luar pergelangan 100% ke Hand).
// Perbaikan: installHands(C) membuang segitiga mesh yang berbobot tangan lalu memasang tangan voxel prosedural (telapak + 4 jari 3 ruas + jempol 3 ruas, balok bulat berjenjang)
// sebagai anak tulang Hand. Warna kulit disampel dari tekstur tangan lama karakter itu. Pivot jari milik sendiri (tidak memakai tulang jari yang rusak).
// API:  setHand(C,'R_', pose, u=1, {r})   pose: 'terbuka' | 'rileks' | 'kepal' | 'genggam-botol' | 'genggam-gagang' | 'pinch' | 'tunjuk' | 'pegang-tutup' (atau objek pose)
//        u = 0..1 interpolasi dari rileks ke pose;  setHandMix(C,P,a,b,u) a->b;  handAnim(C,P,a,b,t0,t1,t) smoothstep;  r = jari-jari benda (m) untuk pose genggam (jari menutup MENGITARI benda)
//        pinchPoint(C,P) titik jepit ibu jari-telunjuk (dunia); C.hands.reset() = idle rileks (dipanggil resetPose); idle(t) napas jari halus (dipanggil clipPose)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addRim } from './jrig.js';
import { PALM } from './gjinteract.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)); const ss = (a, b, t) => { const x = clamp((t - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ---- pose: f = [mcp, pip, dip] per jari (telunjuk, tengah, manis, kelingking), sp = kipas jari, th = [abd, opp, f1, f2] jempol (abd + = menjauh dari telapak)
const rep = (a) => [a, a, a, a];
export const POSES = {
  'rileks': { f: [[0.2, 0.3, 0.18], [0.26, 0.4, 0.24], [0.34, 0.46, 0.28], [0.42, 0.5, 0.3]], sp: 0.05, th: [0.35, 0.25, 0.15, 0.15] },
  'terbuka': { f: rep([0.02, 0.02, 0.0]), sp: 0.24, th: [0.8, 0.0, 0.0, 0.0] },
  'kepal': { f: rep([1.5, 1.85, 1.1]), sp: 0.0, th: [-0.55, 0.8, 0.45, 0.6] },
  'genggam-botol': { wrap: 0.034, sp: 0.04, th: [0.05, 0.65, 0.55, 0.5] },
  'genggam-gagang': { wrap: 0.02, sp: 0.0, th: [-0.15, 0.8, 0.6, 0.6] },
  'pinch': { f: [[0.55, 0.75, 0.45], [0.95, 1.15, 0.6], [1.15, 1.35, 0.7], [1.25, 1.45, 0.7]], sp: 0.04, th: [0.1, 0.62, 0.45, 0.4] },
  'tunjuk': { f: [[0.02, 0.04, 0.02], [1.5, 1.85, 1.1], [1.5, 1.85, 1.1], [1.5, 1.85, 1.1]], sp: 0.0, th: [-0.3, 0.7, 0.3, 0.3] },
  'pegang-tutup': { f: [[0.6, 0.85, 0.5], [0.75, 0.95, 0.55], [1.05, 1.45, 0.8], [1.15, 1.5, 0.8]], sp: 0.08, th: [0.1, 0.55, 0.5, 0.5] },
};
const ALIAS = { open: 'terbuka', relax: 'rileks', fist: 'kepal', botol: 'genggam-botol', gagang: 'genggam-gagang', genggam: 'genggam-gagang', point: 'tunjuk', gabus: 'pegang-tutup', kertas: 'pinch', peta: 'pinch' };
const SPREAD = [1, 0.2, -0.5, -1];

function expand(def, H, r) {       // pose -> {f:[4][3], sp, th[4]}  (wrap: jari menutup mengitari silinder jari-jari r)
  if (def.f) return { f: def.f, sp: def.sp, th: def.th };
  const R = (r ?? def.wrap) / H.s + H.ft * 0.5, f = [];
  for (let i = 0; i < 4; i++) { const L = H.seg[i], ang = (l) => 2 * Math.asin(clamp(l / (2 * R), 0, 1)); f.push([Math.min(ang(L[0]) * 1.05, 1.55), Math.min(ang(L[1]) * 1.1, 1.85), Math.min(ang(L[2]) * 1.1, 1.2)]); }
  return { f, sp: def.sp, th: def.th };
}
const lerpPose = (a, b, u) => ({ f: a.f.map((j, i) => j.map((v, k) => v + (b.f[i][k] - v) * u)), sp: a.sp + (b.sp - a.sp) * u, th: a.th.map((v, i) => v + (b.th[i] - v) * u) });
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), AX = V(1, 0, 0), AZ = V(0, 0, 1);

function applyPose(S, p) {
  if (S.round) return applyRound(S, p);
  const sg = S.sgn;
  for (let i = 0; i < 4; i++) { const F = S.fingers[i]; _qa.setFromAxisAngle(AZ, -sg * p.sp * SPREAD[i]); _qb.setFromAxisAngle(AX, p.f[i][0]); F.p0.quaternion.copy(_qa.multiply(_qb)); F.p1.rotation.set(p.f[i][1], 0, 0); F.p2.rotation.set(p.f[i][2], 0, 0); }
  _qa.setFromAxisAngle(AZ, -sg * p.th[0]); _qb.setFromAxisAngle(AX, p.th[1]); S.th0.quaternion.copy(_qa.multiply(_qb)); S.th1.rotation.set(p.th[2], 0, 0); S.th2.rotation.set(p.th[3], 0, 0);
  S.cur = p;
}
function resolve(C, P, pose, r) { const S = C.hands.sides[P], key = typeof pose === 'string' ? (ALIAS[pose] || pose) : null, def = key ? POSES[key] : pose; if (!def) throw new Error('pose tangan tidak dikenal: ' + pose); return expand(def, S, r); }

export function setHand(C, P, pose, u = 1, { r = null } = {}) {
  const S = C.hands?.sides[P]; if (!S) return false; const rel = expand(POSES.rileks, S), tgt = resolve(C, P, pose, r);
  applyPose(S, u >= 1 ? tgt : lerpPose(rel, tgt, clamp(u, 0, 1))); return true;
}
export function setHandMix(C, P, a, b, u, o = {}) { const S = C.hands?.sides[P]; if (!S) return false; applyPose(S, lerpPose(resolve(C, P, a, o.r), resolve(C, P, b, o.r), clamp(u, 0, 1))); return true; }
export function handAnim(C, P, a, b, t0, t1, t, o = {}) { return setHandMix(C, P, a, b, ss(t0, t1, t), o); }
export function pinchPoint(C, P) {       // titik jepit: tengah antara ujung ibu jari dan ujung telunjuk (dunia)
  const S = C.hands?.sides[P]; if (!S) return null; C.root.updateMatrixWorld(true); const a = S.fingers[0].tip.getWorldPosition(V()), b = S.th2.children.find((c) => c.name === 'tip').getWorldPosition(V()); return a.add(b).multiplyScalar(0.5);
}
export function tipWorld(C, P, k = 'Index') { const S = C.hands?.sides[P]; if (!S) return null; C.root.updateMatrixWorld(true); return (k === 'Thumb' ? S.th2.children.find((c) => c.name === 'tip') : S.fingers[['Index', 'Middle', 'Ring', 'Pinky'].indexOf(k)].tip).getWorldPosition(V()); }

// ---- warna kulit: median tekstur di vertex tangan lama
const _imgCache = new WeakMap();
function texData(map) { let d = _imgCache.get(map.image); if (!d) { const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); d = { g, w: im.width, h: im.height }; _imgCache.set(map.image, d); } return d; }
function sampleColor(mesh, idx) {
  const map = mesh.material.map, uv = mesh.geometry.attributes.uv; if (!map || !map.image || !uv || !idx.length) return new THREE.Color(mesh.material.color || '#e8b48a'); const D = texData(map), R = [], G = [], B = [], st = Math.max(1, Math.floor(idx.length / 200));
  for (let q = 0; q < idx.length; q += st) { const i = idx[q], u = uv.getX(i), v = map.flipY ? 1 - uv.getY(i) : uv.getY(i), d = D.g.getImageData(clamp(Math.floor(u * (D.w - 1)), 1, D.w - 2), clamp(Math.floor(v * (D.h - 1)), 1, D.h - 2), 1, 1).data; R.push(d[0]); G.push(d[1]); B.push(d[2]); }
  const med = (a) => a.sort((x, y) => x - y)[Math.floor(a.length * 0.6)]; return new THREE.Color().setRGB(med(R) / 255, med(G) / 255, med(B) / 255, THREE.SRGBColorSpace);
}


// ================= Tangan BULAT (4 Des 2026, Irav: "tangan bulat sederhana ala Kacaurus, tanpa jari, supaya tidak ada bug jari") =================
// ?hands=round -> installHands memasang SATU bola/elipsoid membulat mulus (smooth shading, warna kulit disampel dari tekstur tangan lama) + jempol bola kecil + tonjolan telunjuk (hanya pose 'tunjuk')
// di tulang Hand, tanpa artikulasi jari. API sama (setHand/setHandMix/handAnim/pinchPoint/tipWorld/soket Palm); pose = skala bola: terbuka = pipih lebar, kepal = bulat kecil, tunjuk = bola + tonjolan.
// Benda yang dipegang menempel di soket Palm (permukaan telapak bola), jari tidak perlu menutup.
const ROUND = () => globalThis.HANDS_ROUND !== undefined ? !!globalThis.HANDS_ROUND : typeof location !== 'undefined' && /[?&]hands=round/.test(location.search);
function applyRound(S, p) {
  const c = clamp((p.f[1][0] + p.f[2][0] + p.f[3][0]) / 3 / 1.5, 0, 1), pt = p.f[0][0] < 0.35 && c > 0.5 ? 1 : 0, sg = S.sgn, k = S.k0, th = p.th, pinch = p.f[0][0] > 0.4 && p.f[0][0] < 1.0 && th[1] > 0.5 ? 1 : 0;
  const open = 1 - c;                                   // terbuka = pipih lebar; kepal = bulat padat
  S.ball.scale.set(k.x * (1 + 0.05 * open - 0.1 * c), k.y * (1 + 0.1 * open - 0.14 * c), k.z * (1 - 0.3 * open + 0.4 * c)); S.ball.position.set(0, k.cy - 0.06 * k.y * c, 0);
  S.bump.visible = !!pt; S.bump.scale.setScalar(pt ? 1 : 0.001);
  S.th0.rotation.set(0, 0, -sg * (0.15 + th[0] * 0.5)); S.th0.position.set(sg * k.x * 0.78, k.cy - k.y * 0.2 + th[1] * k.y * 0.15, k.z * (0.2 + th[1] * 0.55)); S.th0.scale.setScalar(0.75 + 0.35 * clamp(th[1], 0, 1) + 0.0 * open);
  S.fingers[0].tip.position.set(sg * k.x * 0.35, k.cy + k.y * (pt ? 1.55 : 0.8), k.z * 0.35); S.cur = p;
}
function buildRound(C, P, Hb, H, X, f, n, xc, ymin, zc, L, W, T, s, color, sgn, per, ymaxLocal) {
  const mat = new THREE.MeshStandardMaterial({ color: color.clone(), roughness: 0.62, metalness: 0 }); addRim(mat);
  const mk = (geo) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; return m; };
  const k0 = { x: W * 0.52, y: L * 0.46, z: T * 0.62, cy: 0.42 * L };       // radius elipsoid (nominal): ≈ 0.45 x lebar pergelangan, sedikit pipih
  const ball = mk(new THREE.SphereGeometry(1, 28, 20)); ball.name = 'ball'; H.add(ball);
  const wrist = mk(new THREE.CylinderGeometry(1, 1, 0.3 * L, 18, 1)); wrist.scale.set(W * 0.34, 1, T * 0.46); wrist.position.set(0, -0.05 * L, 0); H.add(wrist);      // manset: menutup ujung lengan bersih
  const bump = mk(new THREE.CapsuleGeometry(W * 0.15, L * 0.3, 6, 12)); bump.position.set(sgn * W * 0.2, k0.cy + k0.y * 1.0, 0); bump.visible = false; H.add(bump);
  const th0 = new THREE.Group(); th0.add(mk(new THREE.SphereGeometry(W * 0.17, 14, 10))); H.add(th0);
  const tip = new THREE.Object3D(), ttip = new THREE.Object3D(); ttip.name = 'tip'; H.add(tip); const th1 = new THREE.Group(), th2 = new THREE.Group(); th0.add(th1); th1.add(th2); th2.add(ttip); ttip.position.set(0, W * 0.15, W * 0.1);
  const stubF = []; for (let i = 0; i < 4; i++) stubF.push({ p0: new THREE.Group(), p1: new THREE.Group(), p2: new THREE.Group(), tip: i === 0 ? tip : new THREE.Object3D() });
  Hb.add(H);
  const sock = C.bones[P + 'Palm']; if (sock) { const q = V(0, k0.cy, k0.z * 1.05 + 0.015 / s); sock.position.copy(q.applyQuaternion(H.quaternion).add(H.position)); }
  const S = { Hb, H, round: true, ball, bump, fingers: stubF, th0, th1, th2, sgn, W, L, T, ft: T * 0.78, fw: W / 4 * 0.88, s, seg: [[L * 0.2, L * 0.15, L * 0.1], [L * 0.2, L * 0.15, L * 0.1], [L * 0.2, L * 0.15, L * 0.1], [L * 0.2, L * 0.15, L * 0.1]], color, per, cur: null, k0 };
  return S;
}

// ---- membangun satu tangan
function buildSide(C, P, meshes) {
  const Hb = C.bones[P + 'Hand']; if (!Hb) return null; const ax = (PALM[C.name] || PALM[C.base?.name] || PALM.satria)[P[0]];
  C.root.updateMatrixWorld(true); Hb.updateMatrixWorld(true);
  const fb = []; for (const n of ['Index1', 'Mid1', 'Middle1', 'Ring1', 'Pinky1']) if (C.bones[P + n]) fb.push(C.bones[P + n]);
  const f = V(...ax.f).normalize(), nn0 = V(...ax.n).multiplyScalar(-1),   // PALM.n = punggung tangan -> telapak = -n
     n = nn0.sub(f.clone().multiplyScalar(nn0.dot(f))).normalize(), X = new THREE.Vector3().crossVectors(f, n).normalize();
  const th1 = C.bones[P + 'Thumb1'], loc = (b) => Hb.worldToLocal(b.getWorldPosition(V())); let sgn = 1;
  if (th1 && C.bones[P + 'Index1'] && C.bones[P + 'Pinky1']) { const mid = loc(C.bones[P + 'Index1']).add(loc(C.bones[P + 'Pinky1'])).multiplyScalar(0.5); sgn = Math.sign(loc(th1).sub(mid).dot(X)) || 1; }
  // vertex tangan (dominan: jumlah bobot tulang tangan + jari > 0,5) dalam koordinat kanonik (x lintang, y sepanjang jari, z keluar telapak)
  const pts = [], per = [];
  for (const m of meshes) { const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, B = m.skeleton.bones, isH = B.map((b) => b.name === P + 'Hand' || new RegExp('^' + P + '(Thumb|Index|Mid|Middle|Ring|Pinky|Finger)').test(b.name));
    m.skeleton.update(); const flag = new Uint8Array(si.count), idx = [], v = V();
    for (let i = 0; i < si.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (isH[si.getComponent(i, k)]) w += sw.getComponent(i, k); if (w > 0.5) { flag[i] = 1; idx.push(i); m.getVertexPosition(i, v); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); Hb.worldToLocal(v); pts.push(v.x * X.x + v.y * X.y + v.z * X.z, v.x * f.x + v.y * f.y + v.z * f.z, v.x * n.x + v.y * n.y + v.z * n.z); } }
    per.push({ m, flag, idx }); }
  const N = pts.length / 3; if (N < 30) return null;
  const col = (k) => { const a = []; for (let i = 0; i < N; i++) a.push(pts[i * 3 + k]); return a.sort((p, q) => p - q); }, pc = (a, q) => a[clamp(Math.floor(q * (a.length - 1)), 0, a.length - 1)];
  const ys = col(1), ymin = pc(ys, 0.01), ymax = pc(ys, 0.99), L = ymax - ymin;
  const zone = (lo, hi, k) => { const a = []; for (let i = 0; i < N; i++) { const y = pts[i * 3 + 1]; if (y >= ymin + lo * L && y <= ymin + hi * L) a.push(pts[i * 3 + k]); } return a.sort((p, q) => p - q); };
  const fx = zone(0.55, 1.0, 0), pz = zone(0.0, 0.5, 2); let W = fx.length > 20 ? pc(fx, 0.97) - pc(fx, 0.03) : L * 0.6, T = pz.length > 20 ? pc(pz, 0.9) - pc(pz, 0.1) : L * 0.35;
  W = clamp(W, 0.5 * L, 0.95 * L); T = clamp(T, 0.26 * L, 0.5 * L);
  const xc = fx.length > 20 ? pc(fx, 0.5) : 0, zc = pz.length > 20 ? pc(pz, 0.5) : 0;
  // jangan sampai tangan lebih lebar dari lengan yang tersisa (pergelangan): ukur lengan sedikit di belakang pemotongan tidak dilakukan, pakai bentuk blok lama
  const big = per.reduce((q, r) => (r.idx.length > q.idx.length ? r : q), per[0]), color = sampleColor(big.m, big.idx);
  // ---- geometri
  const s = Hb.getWorldScale(V()).x, ft = T * 0.78, fw = W / 4 * 0.88, pitch = W / 4;
  const mat = (k) => { const c = color.clone(); c.offsetHSL(0, 0, k); const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.74, metalness: 0 }); addRim(m); return m; };
  const mats = [mat(0), mat(0.018), mat(-0.02), mat(0.03)];
  const box = (w, l, t, mi, y0 = 0) => { const rr = Math.min(w, t) * 0.2, g = new RoundedBoxGeometry(w, l, t, 2, rr); g.translate(0, y0 + l / 2, 0); const m = new THREE.Mesh(g, mats[mi]); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; return m; };
  const H = new THREE.Group(); H.name = P + 'VoxHand';
  const basis = new THREE.Matrix4().makeBasis(X, f, n); H.quaternion.setFromRotationMatrix(basis); H.position.copy(X.clone().multiplyScalar(xc)).addScaledVector(f, ymin).addScaledVector(n, zc);
  if (ROUND()) return buildRound(C, P, Hb, H, X, f, n, xc, ymin, zc, L, W, T, s, color, sgn, per);
  const palm = box(W * 1.0, 0.6 * L, T, 0, -0.1 * L); H.add(palm);
  const frac = [0.96, 1.0, 0.93, 0.76], seg = [], fingers = [], ratio = [0.42, 0.32, 0.26], kn = 0.5 * L;
  for (let i = 0; i < 4; i++) {
    const Lf = 0.5 * L * frac[i], l = ratio.map((r) => Lf * r), p0 = new THREE.Group(); p0.position.set(sgn * (W / 2 - pitch * (i + 0.5)), kn - 0.015 * L, 0); H.add(p0);
    const w = [fw, fw * 0.94, fw * 0.86], t = [ft, ft * 0.92, ft * 0.84]; p0.add(box(w[0], l[0] * 1.05, t[0], i & 1 ? 1 : 3, -0.03 * l[0]));
    const p1 = new THREE.Group(); p1.position.set(0, l[0], 0); p0.add(p1); p1.add(box(w[1], l[1] * 1.05, t[1], 1 + (i & 1), -0.04 * l[1]));
    const p2 = new THREE.Group(); p2.position.set(0, l[1], 0); p1.add(p2); p2.add(box(w[2], l[2] * 1.02, t[2], 0, -0.04 * l[2])); const tip = new THREE.Object3D(); tip.position.set(0, l[2] * 0.95, t[2] * 0.3); p2.add(tip);
    fingers.push({ p0, p1, p2, tip }); seg.push(l); }
  const th0 = new THREE.Group(); th0.position.set(sgn * (W / 2 - fw * 0.1), 0.14 * L, T * 0.08); H.add(th0); const tl = [0.27 * L, 0.22 * L, 0.18 * L], tw = fw * 1.14, tt = ft * 0.95;
  th0.add(box(tw, tl[0] * 1.05, tt, 2, -0.03 * tl[0])); const th1g = new THREE.Group(); th1g.position.set(0, tl[0], 0); th0.add(th1g); th1g.add(box(tw * 0.94, tl[1] * 1.05, tt * 0.92, 3, -0.04 * tl[1]));
  const th2g = new THREE.Group(); th2g.position.set(0, tl[1], 0); th1g.add(th2g); th2g.add(box(tw * 0.86, tl[2] * 1.02, tt * 0.84, 0, -0.04 * tl[2])); const ttip = new THREE.Object3D(); ttip.name = 'tip'; ttip.position.set(0, tl[2] * 0.95, tt * 0.25); th2g.add(ttip);
  Hb.add(H);
  // soket telapak = garis buku jari + keluar telapak sejauh (setengah jari + jari-jari benda kira-kira 2 cm): benda yang diletakkan di soket otomatis ada DI DALAM genggaman
  const sock = C.bones[P + 'Palm']; if (sock) { const q = V(0, kn - 0.02 * L, ft * 0.5 + 0.02 / s); sock.position.copy(q.applyQuaternion(H.quaternion).add(H.position)); }
  return { Hb, H, fingers, th0, th1: th1g, th2: th2g, sgn, W, L, T, ft, fw, s, seg, color, per, cur: null };
}

// ---- pemasangan
export function installHands(C, { sides = ['L_', 'R_'] } = {}) {
  if (C.hands || (typeof location !== 'undefined' && /[?&]nohands/.test(location.search))) return C.hands || null; const meshes = []; C.model.traverse((o) => { if (o.isSkinnedMesh && o.visible !== false) meshes.push(o); }); if (!meshes.length) return null;
  const sd = {}; for (const P of sides) { const S = buildSide(C, P, meshes); if (S) sd[P] = S; }
  // buang segitiga yang SEMUA vertexnya berbobot tangan (blok lama hilang). Segitiga campuran (cincin pergelangan + jembatan lengan melar) tetap, supaya lengan tidak putus saat melar; ditutup pangkal telapak baru
  let removed = 0, total = 0, shards = 0; for (const m of meshes) { const g = m.geometry, ix = g.index ? g.index.array : null, T = ix ? ix.length : g.attributes.position.count, keep = [];
    const flags = Object.values(sd).map((S) => S.per.find((p) => p.m === m).flag);
    for (let k = 0; k < T; k += 3) { const a = ix ? ix[k] : k, b = ix ? ix[k + 1] : k + 1, c = ix ? ix[k + 2] : k + 2; let hit = false; for (const fl of flags) if (globalThis.HAND_ANY ? (fl[a] || fl[b] || fl[c]) : (fl[a] && fl[b] && fl[c])) { hit = true; break; } if (!hit && !globalThis.NOSHARD) { let any = false; for (const fl of flags) if (fl[a] || fl[b] || fl[c]) { any = true; break; }
        if (any) { const pp = g.attributes.position, ax = pp.getX(a), ay = pp.getY(a), az = pp.getZ(a), e1x = pp.getX(b) - ax, e1y = pp.getY(b) - ay, e1z = pp.getZ(b) - az, e2x = pp.getX(c) - ax, e2y = pp.getY(c) - ay, e2z = pp.getZ(c) - az, e3x = e2x - e1x, e3y = e2y - e1y, e3z = e2z - e1z;
          const l1 = Math.hypot(e1x, e1y, e1z), l2 = Math.hypot(e2x, e2y, e2z), l3 = Math.hypot(e3x, e3y, e3z), L = Math.max(l1, l2, l3), cr = Math.hypot(e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x), hgt = cr / (L || 1e-9);
          if (L > 0.012 && L / (hgt || 1e-9) > 10) { hit = true; shards++; } } }   // 3 Des: serpihan runcing di cincin pergelangan (segitiga campuran tipis memanjang) dibuang
      if (hit) removed++; else keep.push(a, b, c); total++; }
    g.setIndex(new THREE.BufferAttribute(g.attributes.position.count > 65535 ? new Uint32Array(keep) : new Uint16Array(keep), 1)); }
  const hands = { sides: sd, removed, total, shards, s: 1, reset() { for (const P in sd) applyPose(sd[P], expand(POSES.rileks, sd[P])); }, curl(P, a, thumb) { setHand(C, P, 'genggam-gagang', clamp(a, 0, 1)); },
    idle(t) { for (const P in sd) { const S = sd[P], ph = (P === 'L_' ? 0 : 1.7) + (C.name.length * 0.9), b = expand(POSES.rileks, S), k = 0.05 * Math.sin(t * 2.2 + ph), k2 = 0.04 * Math.sin(t * 1.6 + ph * 1.3);
      applyPose(S, { f: b.f.map((j, i) => [j[0] + k * (1 + i * 0.3), j[1] + k2 * (1 + i * 0.2), j[2] + k]), sp: b.sp, th: [b.th[0] + k2, b.th[1], b.th[2] + k, b.th[3]] }); } } };
  C.hands = hands; hands.reset(); return hands;
}
