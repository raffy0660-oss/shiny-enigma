// ================= Modul genggaman bersama (dipindah/diperluas dari holdProp + gripTool di ep4/p1_common.js) =================
// Dua cara, dua-duanya tanpa melayang/tembus:
//  1) holdProp(C, 'R_', obj, 'gunting' | preset)   benda DIANAK-KAN ke socket telapak (L_Palm/R_Palm = anak tulang tangan) SEKALI -> ikut gerak tangan tiap frame persis (nol lag, tidak perlu dihitung ulang).
//     Pose benda terhadap telapak ditentukan preset (titik genggam benda + dua arah benda dipetakan ke kerangka telapak f = pergelangan->jari, n = keluar telapak, z = melintang).
//     Dilepas: releaseProp(obj, scene) (menjaga transformasi dunia) lalu letakkan/animasikan sendiri.
//  2) gripTool(C, 'R_', worldPoint, { toward })  tangan mengejar benda (dua tangan memegang atap/karton/tas/sekop): reachPalm telapak ke titik di benda, telapak menghadap benda, jari menutup.
//     holdTwo(C, obj, [localA, localB]) = dua tangan di dua titik lokal benda, tiap frame setelah benda diposisikan.
//  gripCurl: jari menutup. Rig donor (siswa/guru film ini): 5 jari kaku per tulang jari seperti pada kerangka Satria; hasilnya dicek di docs/ref/iman_grip_sheet.jpg.
//  pointAt(C, 'R_', target): telapak menunjuk (lengan lurus ke target, jari searah). 
//  Preset: gunting, botol_lem, karton, kecil (dijepit), tas (selempang di bahu + tangan di tali), tunjuk, lap, penghapus.
import * as THREE from 'three';
import { palmFrame, reachPalm, gripCurl, V } from './gjinteract.js';
import { setHand } from './gjhand.js';       // hanya berpengaruh bila karakter punya C.hands (installHands); film Iman tidak memanggilnya
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
const axis = (s, F) => { const sg = s.startsWith('-') ? -1 : 1, k = s.replace('-', ''); return F[k].clone().multiplyScalar(sg); };
// gp: titik genggam (lokal benda). map: [[arahBenda, 'f'|'n'|'z'|'-f'..], [arahBenda2, ..]]. off: [sepanjang f, sepanjang n, melintang z] dari socket telapak, curl: tutupan jari
// Kerangka telapak tangan kanan donor: f = jari ke depan, n = keluar dari telapak, z = f x n = arah ibu jari (tangan kanan telapak ke kiri: ibu jari ke ATAS).
// Tangan model Tripo = mitten/kepalan blok (jari tidak terpisah, gripCurl hampir tak terlihat): benda masuk ke kepalan, ujungnya menyembul di depan/atas.
export const GRIP_PRESETS = {
  gunting:    { pose: 'grip',   gp: [0, 0.003, 0.072], map: [[[0, 0, -1], 'f'], [[0, 1, 0], 'z']],  off: [0.035, 0.0, 0.0],   curl: 0.55, note: 'bilah searah jari, bidang bilah mendatar (cincin di dalam kepalan)' },
  botol_lem:  { pose: 'grip',   gp: [0, 0.025, 0],     map: [[[0, 1, 0], 'z'], [[0, 0, 1], 'n']],   off: [0.0, 0.0, 0.0],   curl: 0.95, note: 'botol tegak di kepalan (ibu jari ke ujung); miringkan lewat extraRot' },
  karton:     { pose: 'grip',   gp: [0.2, 0.002, 0],   map: [[[-1, 0, 0], 'f'], [[0, 1, 0], 'n']],  off: [0.0, 0.0, 0.0],   curl: 0.7,  note: 'lembar dijepit di tepi; lembar menjulur ke depan (searah jari), bidang lembar tegak' },
  kecil:      { pose: 'grip',   gp: [0, 0, 0],         map: [[[0, 1, 0], 'n'], [[0, 0, 1], 'f']],   off: [0.06, 0.0, 0.035], curl: 0.8,  note: 'benda kecil dijepit di ujung ibu jari dan jari' },
  tas:        { pose: 'grip',   gp: [0, 0.34, 0],      map: [[[0, 1, 0], 'z'], [[0, 0, 1], 'n']],   off: [0.0, 0.0, 0.0],   curl: 0.85, note: 'tali tas digenggam; untuk selempang gunakan shoulderBag()' },
  lap:        { pose: 'palmUp', gp: [0, 0.005, 0],     map: [[[0, 1, 0], 'n'], [[1, 0, 0], 'f']],   off: [0.03, 0.012, 0.0], curl: 0.3,  note: 'lap rebah di telapak menghadap atas' },
  penghapus:  { pose: 'grip',   gp: [0, 0.047, 0],     map: [[[0, 1, 0], '-n'], [[1, 0, 0], 'f']],  off: [0.02, 0.0, 0.0],  curl: 0.5,  note: 'penghapus papan: telapak menekan bagian atas, panjang searah jari' },
};
export function holdProp(C, P, obj, preset = 'kecil', { off = null, curl = null, scale = 1, extraRot = null } = {}) {
  const pr = typeof preset === 'string' ? GRIP_PRESETS[preset] : preset; if (!pr) throw new Error('preset genggam tidak dikenal: ' + preset);
  const sock = C.bones[P + 'Palm']; if (!sock) throw new Error('socket telapak tidak ada: ' + P + 'Palm');
  C.root.updateMatrixWorld(true); const F = palmFrame(C, P);
  const [[a1, n1], [a2, n2]] = pr.map, A1 = V(...a1).normalize(), A2 = V(...a2).normalize(), W1 = axis(n1, F), W2 = axis(n2, F);
  const bl = new THREE.Matrix4().makeBasis(A1, A2, A1.clone().cross(A2)), bw = new THREE.Matrix4().makeBasis(W1, W2.clone().sub(W1.clone().multiplyScalar(W2.dot(W1))).normalize(), W1.clone().cross(W2).normalize());
  const q = new THREE.Quaternion().setFromRotationMatrix(bw).multiply(new THREE.Quaternion().setFromRotationMatrix(bl).invert()); if (extraRot) q.multiply(_q.setFromEuler(new THREE.Euler(...extraRot)));
  if (pr.tilt) q.premultiply(_q.setFromAxisAngle(F.z, pr.tilt));
  const o = off || pr.off, gpW = F.pos.clone().addScaledVector(F.f, o[0]).addScaledVector(F.n, o[1]).addScaledVector(F.z, o[2]);
  obj.removeFromParent(); obj.scale.setScalar(scale); obj.quaternion.copy(q); obj.position.copy(gpW).sub(V(...pr.gp).multiplyScalar(scale).applyQuaternion(q)); obj.updateMatrixWorld(true);
  const parent = C.root.parent || C.root; parent.add(obj); obj.updateMatrixWorld(true); sock.attach(obj);        // attach menjaga transformasi dunia (skala benda tetap ukuran nyata)
  obj.userData.heldBy = { C, P }; obj.userData.presetName = typeof preset === 'string' ? preset : null; const cv = curl ?? pr.curl; obj.userData.curl = cv; return obj;
}
// panggil tiap frame SETELAH pose tulang: menutup jari (tidak mengubah benda: benda sudah anak socket telapak)
const HAND_OF = { gunting: ['genggam-gagang', 0.012], botol_lem: ['genggam-botol', 0.02], karton: ['pinch'], kecil: ['pegang-tutup'], tas: ['genggam-gagang', 0.012], penghapus: ['genggam-botol', 0.03] };
export function applyCurl(C, P, obj) { if (C.hands) { const h = HAND_OF[obj?.userData?.presetName]; if (h) { setHand(C, P, h[0], 1, { r: h[1] }); return; } } try { gripCurl(C, P, obj?.userData?.curl ?? 0.7); } catch (e) { /* rig tanpa jari */ } }
export function releaseProp(obj, parent) { obj.updateMatrixWorld(true); parent.attach(obj); delete obj.userData.heldBy; return obj; }
// ---- tangan mengejar benda ----
export function gripTool(C, P, world, { toward = null, curl = 0.9, roll = null } = {}) {
  const f = toward ? toward.clone().sub(world).normalize() : null; const err = reachPalm(C, P, world, { n: f, f: roll || undefined, stretch: true }); if (C.hands) setHand(C, P, 'genggam-gagang', 1, { r: 0.02 }); else try { gripCurl(C, P, curl); } catch (e) {} return err;
}
export function holdTwo(C, obj, [la, lb], { curl = 0.9, towardCenter = true } = {}) {
  obj.updateMatrixWorld(true); const wa = obj.localToWorld(V(...la)), wb = obj.localToWorld(V(...lb)), mid = wa.clone().add(wb).multiplyScalar(0.5);
  // tangan kiri/kanan terhadap karakter: titik yang lebih ke kiri karakter -> tangan kiri
  const left = C.root.localToWorld(V(-1, 0, 0)).sub(C.root.localToWorld(V())).normalize(); void left; const sa = wa.clone().sub(wb);
  const toL = (w) => w.clone().sub(C.bones.Hip.getWorldPosition(V())).dot(V(1, 0, 0).applyQuaternion(C.root.getWorldQuaternion(_q)));
  const [pL, pR] = toL(wa) >= toL(wb) ? [wa, wb] : [wb, wa];       // basis karakter: +x lokal = kiri karakter (model menghadap +z)
  const e = [gripTool(C, 'L_', pL, { toward: mid, curl }), gripTool(C, 'R_', pR, { toward: mid, curl })]; return e;
}
export function pointAt(C, P, target, { reach = 0.0, curl = 0.0 } = {}) {
  const hp = C.bones[P + 'Hand'].getWorldPosition(V()), d = target.clone().sub(hp).normalize(); const sh = C.bones[P + 'Upperarm'].getWorldPosition(V());
  const tgt = target.clone().addScaledVector(d, -reach); return reachPalm(C, P, tgt.clone().lerp(sh.clone().addScaledVector(d, 0.35), 0.0), { n: V(0, 1, 0), f: d, stretch: true });
}
// tas selempang: tali di bahu (tulang Spine02), tas menggantung di sisi pinggul; tangan boleh memegang tali dengan holdProp(C,P,strapGrip,'tas')
export function shoulderBag(C, bag, side = 'R', { drop = 0.34, out = 0.15 } = {}) {
  C.root.updateMatrixWorld(true); const sp = C.bones.Spine02, s = side === 'R' ? -1 : 1, k = C.root.scale.x;
  bag.removeFromParent(); sp.updateMatrixWorld(true); const p = sp.getWorldPosition(V()); const fwd = V(0, 0, 1).applyQuaternion(C.root.getWorldQuaternion(_q)), l = V(0, 1, 0).cross(fwd).normalize();
  bag.position.copy(p).addScaledVector(l, s * out * k * 0.6).add(V(0, -drop * k, 0)).addScaledVector(fwd, -0.02); bag.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(l.clone().multiplyScalar(-s), V(0, 1, 0), fwd.clone().multiplyScalar(-s * -1)));
  (C.root.parent || C.root).add(bag); bag.updateMatrixWorld(true); sp.attach(bag); return bag;
}
