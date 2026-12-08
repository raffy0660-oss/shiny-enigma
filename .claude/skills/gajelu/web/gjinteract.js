// Interaction kit for Kampung GajeLu (30 Nov, Irav: "bawa kopi", "ambil barang di kepala, dilawan dan didorong").
// Everything here is a pure function of the pose it is given + time, so parallel / out-of-order rendering stays deterministic.
//   reachPalm   : IK so the PALM (not the wrist) reaches a point, with the palm facing a given direction (cup stays upright)
//   gripCurl    : curl the finger bones around what is held (native rigs; donor-rigged hands are one mitten block)
//   placeInPalm / headTop / handover : props that sit in a palm, on a head, and move between them without a jump
//   buildCollider / keepOutPoint / separateRoots / penetration : head sphere + torso capsule per character, so hands and bodies never pass through
//   pushHands / staggerOffset : shove with both palms on the chest, and the reaction of the one being shoved
import * as THREE from 'three';
import { ik, aim, wpos } from './jrig.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const ss = (a, b, t) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const UP = V(0, 1, 0), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();

// Hand-bone-local axes: n = out of the palm face, f = wrist -> fingers. Calibrated from the finger bones + the relaxed idle pose (calib.html, 30 Nov);
// all donor-rigged characters share Satria's skeleton, so they share these values.
const SAT = { L: { n: [-0.23, -0.011, 0.973], f: [0.02, 1, 0.016] }, R: { n: [-0.54, -0.006, 0.841], f: [0.015, 1, 0.017] } };
export const PALM = { satria: SAT, pakrt: SAT, budi: SAT, wati: SAT, ucup: SAT, reyhan: SAT, wowo: SAT, adit: SAT };
// SAT.n = punggung tangan (diukur 3 Des di pose-T: telapak ke bawah, ibu jari ke depan, n = +y). Tangan voxel (C.hands) memakai n = muka TELAPAK sebenarnya, jadi dibalik; blok lama simetris sehingga tak terlihat.
const axes = (C, P) => { const a = (PALM[C.name] || PALM[C.base?.name] || SAT)[P[0]]; return C.hands ? { f: a.f, n: a.n.map((x) => -x) } : a; };

export function basisOf(C) { const f = V(0, 0, 1).applyQuaternion(C.root.getWorldQuaternion(_q)).setY(0).normalize(); return { f, l: UP.clone().cross(f).normalize(), u: UP }; }

// ---- stretchy arms (chibi arms are 22-31 cm: Pak RT cannot even reach his own face) ----------------------------------------------
// Elbow and wrist are moved outward along the arm; the mesh in the blend zones stretches with them (rubber-hose cartoon stretch), the hand stays rigid.
const _arm = new WeakMap();
function armRest(C, P) { let r = _arm.get(C); if (!r) { r = {}; _arm.set(C, r); } if (!r[P]) r[P] = { fo: C.bones[P + 'Forearm'].position.clone(), ha: C.bones[P + 'Hand'].position.clone() }; return r[P]; }
export function stretchArm(C, P, k) { const r = armRest(C, P); C.bones[P + 'Forearm'].position.copy(r.fo).multiplyScalar(k); C.bones[P + 'Hand'].position.copy(r.ha).multiplyScalar(k); C.root.updateMatrixWorld(true); }
export function resetStretch(C) { for (const P of ['L_', 'R_']) { const r = _arm.get(C); if (r && r[P]) stretchArm(C, P, 1); } }
export const STRETCH_MAX = 3.0;
// batas sendi (?arms=rigid): puntiran lengan atas dibatasi ±80 derajat dari rest (swing-twist) supaya bahu tidak memutar tak wajar; siku tidak boleh menekuk ke belakang (hiperekstensi dikembalikan ke lurus)
const _qt = new THREE.Quaternion(), _qr = new THREE.Quaternion(), _qd = new THREE.Quaternion();
export function limitArm(C, P, maxTwist = 80 * Math.PI / 180) {
  if (globalThis.ARMS_NOLIMIT) return 0;                 // Part 3: batas puntir keras (+-80, lompat tanda di +-180) dimatikan: ia memutar siku dan membuat telapak meleset/flip 170 deg per frame
  const up = C.bones[P + 'Upperarm'], lo = C.bones[P + 'Forearm'], rest = C.rest && C.rest[P + 'Upperarm']; if (!up || !lo || !rest) return 0; const ax = lo.position.clone().normalize(); if (ax.lengthSq() < 0.5) return 0;
  _qd.copy(rest).invert().multiply(up.quaternion);                                  // delta dalam bingkai tulang (q = rest * delta)
  const proj = V(_qd.x, _qd.y, _qd.z).dot(ax); _qt.set(ax.x * proj, ax.y * proj, ax.z * proj, _qd.w); const l = _qt.length(); if (l < 1e-6) return 0; _qt.set(_qt.x / l, _qt.y / l, _qt.z / l, _qt.w / l);
  let ang = 2 * Math.atan2(Math.hypot(_qt.x, _qt.y, _qt.z), _qt.w); if (ang > Math.PI) ang -= 2 * Math.PI; if (Math.abs(ang) <= maxTwist) return 0;
  const sgn = Math.sign(ang), tw = new THREE.Quaternion().setFromAxisAngle(ax, sgn * maxTwist), swing = _qd.clone().multiply(_qt.clone().invert()); up.quaternion.copy(rest).multiply(swing.multiply(tw)); C.root.updateMatrixWorld(true); return Math.abs(ang) - maxTwist;
}

// ---- palm frame ------------------------------------------------------------------------------------------------------
export function palmFrame(C, P) {
  const hand = C.bones[P + 'Hand'], q = hand.getWorldQuaternion(new THREE.Quaternion()), a = axes(C, P);
  const f = V(...a.f).applyQuaternion(q).normalize(), n = V(...a.n).applyQuaternion(q).normalize();
  return { pos: wpos(C, P + 'Palm'), f, n, z: f.clone().cross(n), q };
}
export function orientPalm(C, P, nW, fW, w = 1) {
  const hand = C.bones[P + 'Hand'], a = axes(C, P);
  const dF = fW.clone().normalize(); let dN = nW.clone().sub(dF.clone().multiplyScalar(nW.dot(dF)));
  if (globalThis.IK_ITER) { const m = dN.length(), u = Math.min(1, Math.max(0, (m - 0.1) / 0.3)), sm = u * u * (3 - 2 * u); if (sm < 1) { const rf = UP.clone().sub(dF.clone().multiplyScalar(dF.y)); if (rf.lengthSq() < 1e-4) rf.set(1, 0, 0).sub(dF.clone().multiplyScalar(dF.x)); dN = dN.normalize().multiplyScalar(sm).addScaledVector(rf.normalize(), 1 - sm); } }   // telapak ~ sejajar jari: arah muka telapak berpindah halus ke acuan (bukan lompat 180)
  if (dN.lengthSq() < 1e-6) dN = Math.abs(dF.y) < 0.9 ? UP.clone().sub(dF.clone().multiplyScalar(dF.y)) : V(1, 0, 0); dN.normalize();
  const lF = V(...a.f).normalize(); let lN = V(...a.n); lN.sub(lF.clone().multiplyScalar(lN.dot(lF))).normalize();
  const Md = new THREE.Matrix4().makeBasis(dF, dN, dF.clone().cross(dN)), Ml = new THREE.Matrix4().makeBasis(lF, lN, lF.clone().cross(lN));
  const qd = new THREE.Quaternion().setFromRotationMatrix(Md), ql = new THREE.Quaternion().setFromRotationMatrix(Ml);
  const qW = qd.multiply(ql.invert()), pw = hand.parent.getWorldQuaternion(_q2).invert(), local = pw.multiply(qW);
  if (w >= 1) hand.quaternion.copy(local); else hand.quaternion.slerp(local, w);
  hand.updateMatrixWorld(true);
}
const defaultPole = (C, P) => { const b = basisOf(C), sh = wpos(C, P + 'Upperarm'), s = P[0] === 'L' ? 1 : -1;
  return sh.addScaledVector(b.f, -0.25).addScaledVector(b.l, s * 0.28).addScaledVector(UP, -0.3); };
// PALM at `target`, palm face toward `n`, fingers toward `f` (both optional). Re-solves a few times because turning the hand moves the palm.
export function reachPalm(C, P, target, { n = null, f = null, pole = null, w = 1, stretch = true } = {}) {
  const up = C.bones[P + 'Upperarm'], lo = C.bones[P + 'Forearm'], ha = C.bones[P + 'Hand'], T = target.clone(), pl = pole || defaultPole(C, P, T);
  // Part 3 (IK_ITER): bila arah jari tidak ditentukan, jari mengikuti arah lengan (bahu -> target) 70% + depan badan 30%. Arah 'depan badan' tetap membuat telapak tak terjangkau (lengan chibi pendek) -> galat 20 cm yang berosilasi acak antar frame.
  const fOf = () => { const f0 = f || basisOf(C).f; if (f || !globalThis.IK_ITER) return f0; const d = T.clone().sub(wpos(C, P + 'Upperarm')); return d.lengthSq() < 1e-6 ? f0 : f0.clone().multiplyScalar(0.3).addScaledVector(d.normalize(), 0.7).normalize(); };
  if (stretch) { const sh = wpos(C, P + 'Upperarm'), palmLen = wpos(C, P + 'Palm').distanceTo(wpos(C, P + 'Hand')); armRest(C, P);
    const need = Math.max(0, T.distanceTo(sh) - palmLen * 0.85), k = Math.min(globalThis.ARMS_RIGID ? +globalThis.ARMS_RIGID : STRETCH_MAX, Math.max(1, need / (C.col.armL * 0.97))); stretchArm(C, P, k); }
  if (globalThis.IK_ITER) globalThis.__IK_F = basisOf(C).f;       // pole anti-sejajar di jrig.ik (Part 3)
  // Part 3 (popscan): target di luar jangkauan (lengan kaku chibi 0,29 m, target ke kepala) -> iterasi 'target pergelangan = telapak - offset' tidak konvergen, arah lengan ditentukan pose awal dan loncat
  // 70-160 derajat per frame (Mawar 98.7 s, Adit 63-65 s, dll). Di luar jangkauan arah lengan = bahu -> target (kontinu), dicampur mulus (u) di sekitar batas jangkauan.
  let farU = 0, farDir = null, farLen = 0, farSh = null; if (globalThis.IK_ITER) { farSh = wpos(C, P + 'Upperarm'); const l1 = farSh.distanceTo(wpos(C, P + 'Forearm')), l2 = wpos(C, P + 'Forearm').distanceTo(wpos(C, P + 'Hand')), pLen = wpos(C, P + 'Palm').distanceTo(wpos(C, P + 'Hand')), dist = T.distanceTo(farSh), rm = l1 + l2 + pLen * 0.85;
    const x = Math.min(1, Math.max(0, (dist - (rm - 0.05)) / 0.08)); farU = x * x * (3 - 2 * x); farLen = l1 + l2 - 1e-3; farDir = dist > 1e-6 ? T.clone().sub(farSh).multiplyScalar(1 / dist) : null; if (!farDir) farU = 0; }
  const NIT = globalThis.IK_NIT || globalThis.IK_ITER || 4;                    // Part 3: 14 iterasi + berhenti dini (4 iterasi dari pose klip yang jauh dari target tidak konvergen -> telapak meleset acak antar frame)
  // Part 3 (popscan): iterasi 'wrist = telapak + gain*(T - telapak)' dengan gain tetap 0,6 TIDAK konvergen di dekat bahu (kesalahan akhir 4-5 cm, cabang solusi bergantung galat sisa -> siku/lengan loncat 70-170 derajat
  // antar frame saat target bergeser 2 mm). Sekarang descent bergaransi: langkah ditolak (pose dikembalikan, gain dibagi dua) bila galat naik; gain naik 15% bila berhasil. Hasil = fungsi kontinu dari target (mulai dari pose lengan terkunci).
  const DESC = !!globalThis.IK_ITER && globalThis.IK_DESC !== 0; let gain = globalThis.IK_ITER && globalThis.IK_G0 ? globalThis.IK_G0 : 0.6; C.root.updateMatrixWorld(true); let errCur = wpos(C, P + 'Palm').distanceTo(T);
  for (let k = 0; k < NIT; k++) {
    if (!DESC) errCur = wpos(C, P + 'Palm').distanceTo(T);       // tanpa descent: perilaku asli (galat dihitung ulang tiap iterasi)
    if (k >= 4 && errCur < 0.002) break;
    const snap = DESC ? [up, lo, ha].map((b) => b.quaternion.clone()) : null;
    if (n) orientPalm(C, P, n, fOf(), w);
    C.root.updateMatrixWorld(true); const off = wpos(C, P + 'Palm').sub(wpos(C, P + 'Hand')), hw = wpos(C, P + 'Hand'), want = T.clone().sub(off);
    if (globalThis.IK_ITER) want.lerp(hw, 1 - gain);           // redaman (gain adaptif): offset telapak ikut berputar bersama lengan
    if (globalThis.IK_ITER) { const sh = wpos(C, P + 'Upperarm'), dv = want.clone().sub(sh), r = dv.length(), td = T.clone().sub(sh);      // singularitas: target pergelangan (= telapak - offset 14 cm) hampir di bahu -> arah tak stabil (siku flip 170 deg antar frame). Arah dicampur ke arah target saat r kecil + jarak minimum.
      if (r < 0.2 && td.lengthSq() > 1e-6) { const u = Math.min(1, Math.max(0, (r - 0.06) / 0.1)), sm = u * u * (3 - 2 * u), dir = (r > 1e-6 ? dv.clone().multiplyScalar(sm / r) : new THREE.Vector3()).addScaledVector(td.normalize(), 1 - sm).normalize(); want.copy(sh).addScaledVector(dir, Math.max(r, 0.1)); } }
    if (farU > 0.001) want.lerp(farSh.clone().addScaledVector(farDir, farLen), farU);
    ik(up, lo, ha, want, pl); ha.updateMatrixWorld(true);
    if (DESC) { C.root.updateMatrixWorld(true); const e1 = wpos(C, P + 'Palm').distanceTo(T); if (e1 > errCur + 1e-4) { [up, lo, ha].forEach((b, q) => b.quaternion.copy(snap[q])); C.root.updateMatrixWorld(true); gain *= 0.5; if (gain < 0.03) break; } else { errCur = e1; gain = Math.min(0.9, gain * 1.15); } }
  }
  globalThis.__IK_F = null;
  if (n) { orientPalm(C, P, n, fOf(), w); C.root.updateMatrixWorld(true); }
  if (globalThis.ARMS_RIGID) limitArm(C, P);
  const errF = wpos(C, P + 'Palm').distanceTo(T); if (globalThis.IK_DBG) globalThis.IK_DBG.push([C.name, P, +errF.toFixed(3), +T.distanceTo(wpos(C, P + 'Upperarm')).toFixed(3), !!n, globalThis.IK_STK ? new Error().stack.split('\n').slice(2, 7).join('|') : '', up.quaternion.toArray(), 'reachPalm']);
  return errF;                       // reach error in metres (QA)
}
// the palm that is already in place keeps tracking a moving point (used after the pose filter smoothed a contact)
export function reachWeighted(C, P, target, opts, w) { if (w <= 0.001) return; const cur = wpos(C, P + 'Palm'); reachPalm(C, P, cur.lerp(target, w), opts); }

// ---- fingers ---------------------------------------------------------------------------------------------------------
function rotBoneWorld(b, axis, ang) {
  const qw = b.getWorldQuaternion(new THREE.Quaternion()), qr = new THREE.Quaternion().setFromAxisAngle(axis, ang), pw = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
  b.quaternion.copy(pw.multiply(qr.multiply(qw))); b.updateMatrixWorld(true);
}
export function gripCurl(C, P, amount, thumb = 0.5) {
  if (C.hands) { if (amount > 0.001) C.hands.curl(P, amount, thumb); return; }       // tangan voxel berjari (gjhand.js)
  if (amount <= 0.001 || !C.bones[P + 'Index1']) return;
  const F = palmFrame(C, P), axis = F.f.clone().cross(F.n).normalize();
  for (const [name, k] of [['Index', 1], ['Mid', 1.05], ['Ring', 1.0], ['Pinky', 0.9]]) for (const [j, a] of [[1, 0.75], [2, 0.95], [3, 0.7]]) { const b = C.bones[P + name + j]; if (b) rotBoneWorld(b, axis, amount * k * a); }
  for (const [j, a] of [[1, 0.35], [2, 0.5], [3, 0.4]]) { const b = C.bones[P + 'Thumb' + j]; if (b) rotBoneWorld(b, axis, amount * thumb * a); }
}

// ---- props ------------------------------------------------------------------------------------------------------------
export function placeInPalm(obj, C, P, off = [0, 0, 0], rot = null) {       // off in palm frame: x = along fingers, y = out of the palm (up when palm-up), z = across
  const F = palmFrame(C, P); obj.position.copy(F.pos).addScaledVector(F.f, off[0]).addScaledVector(F.n, off[1]).addScaledVector(F.z, off[2]);
  obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.f, F.n, F.z)); if (rot) obj.quaternion.multiply(_q.setFromEuler(new THREE.Euler(...rot)));
}
export function poseOf(obj) { return { p: obj.position.clone(), q: obj.quaternion.clone() }; }
export function blendPose(obj, A, B, u) { u = clamp01(u); obj.position.copy(A.p).lerp(B.p, u); obj.quaternion.copy(A.q).slerp(B.q, u); }
export function headTopPose(C, lift = 0.0) { const t = C.bones.HeadTop; const p = t.getWorldPosition(V()).addScaledVector(UP, lift), q = new THREE.Quaternion(); return { p, q }; }

// ---- colliders ---------------------------------------------------------------------------------------------------------
// Measured once in the bind pose: head sphere (+ a HeadTop / HeadC socket on the Head bone) and a torso capsule Hip -> Spine02.
export function buildCollider(C) {
  C.root.updateMatrixWorld(true); const sk = C.skinned, si = sk.geometry.attributes.skinIndex, sw = sk.geometry.attributes.skinWeight, B = sk.skeleton.bones, v = V();
  const H = { min: V(1e9, 1e9, 1e9), max: V(-1e9, -1e9, -1e9) }, T = { min: V(1e9, 1e9, 1e9), max: V(-1e9, -1e9, -1e9) }; let top = null;
  for (let i = 0; i < si.count; i++) { let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } }
    const bn = B[bi].name; const isH = bn === 'Head', isT = /^(Hip|Waist|Spine01|Spine02)$/.test(bn); if (!isH && !isT) continue;
    sk.getVertexPosition(i, v); sk.applyBoneTransform(i, v); v.applyMatrix4(sk.matrixWorld);
    if (isH) { H.min.min(v); H.max.max(v); if (!top || v.y > top.y) top = v.clone(); } else { T.min.min(v); T.max.max(v); } }
  const headC = H.min.clone().add(H.max).multiplyScalar(0.5), hs = H.max.clone().sub(H.min), headR = (hs.x + hs.y + hs.z) / 6 * 0.95;
  const head = C.bones.Head; head.updateMatrixWorld(true);
  const mkSock = (name, wp) => { const s = new THREE.Object3D(); s.name = name; s.position.copy(head.worldToLocal(wp.clone())); head.add(s); C.bones[name] = s; C.rest[name] = s.quaternion.clone(); };
  mkSock('HeadC', headC); mkSock('HeadTop', top);
  armRest(C, 'L_'); armRest(C, 'R_'); const ts = T.max.clone().sub(T.min); C.col = { headR, torsoR: Math.min(ts.x, ts.z) / 2 * 0.95, armL: wpos(C, 'L_Upperarm').distanceTo(wpos(C, 'L_Forearm')) + wpos(C, 'L_Forearm').distanceTo(wpos(C, 'L_Hand')) };
  return C.col;
}
const segPoint = (p, a, b) => { const ab = b.clone().sub(a), u = clamp01(p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq())); return a.clone().addScaledVector(ab, u); };
export function keepOutPoint(p, C, margin = 0.02) {
  const hc = wpos(C, 'HeadC'), r = C.col.headR + margin, d = p.clone().sub(hc); if (d.length() < r) p.copy(hc).add(d.setLength(r));
  const a = wpos(C, 'Hip'), b = wpos(C, 'Spine02'), c = segPoint(p, a, b), r2 = C.col.torsoR + margin, d2 = p.clone().sub(c); if (d2.length() < r2) p.copy(c).add(d2.setLength(r2));
  return p;
}
export function depthInside(p, C) {            // how deep (m) a point is inside the other character's head sphere / torso capsule (0 = outside)
  const hc = wpos(C, 'HeadC'), dh = C.col.headR - p.distanceTo(hc), c = segPoint(p, wpos(C, 'Hip'), wpos(C, 'Spine02')), dt = C.col.torsoR - p.distanceTo(c); return Math.max(0, dh, dt);
}
// any palm that ended up inside another character (free-hanging arms of two characters standing close) is moved out of that body
export function avoidHands(list, margin = 0.02) { let moved = 0;
  for (const C of list) for (const P of ['L_', 'R_']) for (const O of list) { if (O === C) continue; const p = wpos(C, P + 'Palm'); if (depthInside(p, O) > 0.004) { reachPalm(C, P, keepOutPoint(p.clone(), O, margin), { stretch: false }); moved++; } }
  return moved; }
export function separateRoots(list, gap = 0.04) {      // horizontal push-apart of character roots (torso radii)
  for (let it = 0; it < 3; it++) for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const A = list[i], Bc = list[j], pa = A.root.position, pb = Bc.root.position;
    const dx = pb.x - pa.x, dz = pb.z - pa.z, d = Math.hypot(dx, dz), need = A.col.torsoR + Bc.col.torsoR + gap; if (d < need && d > 1e-6) { const k = (need - d) / 2 / d; pa.x -= dx * k; pa.z -= dz * k; pb.x += dx * k; pb.z += dz * k; } }
}

// ---- pushing ------------------------------------------------------------------------------------------------------------
// Both palms of `pusher` on the chest of `target`. u: 0 = hands at the own chest, 1 = arms extended into the target. Returns the contact point.
export function pushHands(pusher, target, u, { spread = 0.13, height = 0.0 } = {}) {
  const pc = wpos(pusher, 'Spine02'), tc = wpos(target, 'Spine02'), dir = tc.clone().sub(pc).setY(0).normalize(), lat = UP.clone().cross(dir).normalize();
  const contact = tc.clone().addScaledVector(dir, -(target.col.torsoR + 0.02)).add(V(0, height, 0));
  const own = pc.clone().addScaledVector(dir, pusher.col.torsoR * 0.6 + 0.1).add(V(0, -0.02, 0)), e = u * u * (3 - 2 * u);
  for (const [P, s] of [['L_', 1], ['R_', -1]]) { const tp = own.clone().lerp(contact, e).addScaledVector(lat, s * spread); reachPalm(pusher, P, tp, { n: dir.clone(), f: UP.clone().addScaledVector(dir, 0.25), pole: wpos(pusher, P + 'Upperarm').addScaledVector(lat, s * 0.5).addScaledVector(UP, -0.1) }); }
  return contact;
}
// the shoved body: horizontal displacement along dir with a quick start and a soft settle, plus a lean back. Returns { dx, lean }.
export function staggerOffset(t, t0, dir, dist = 0.8, dur = 0.7) {
  const u = clamp01((t - t0) / dur), e = 1 - Math.pow(1 - u, 3), over = u < 1 ? 0 : 0, lean = Math.sin(Math.min(1, (t - t0) / (dur * 1.6)) * Math.PI) * (t >= t0 ? 1 : 0);
  return { off: dir.clone().multiplyScalar(dist * e + over), lean };
}
export function leanSpine(C, dirW, amount) { const sp = wpos(C, 'Spine01'); aim(C.bones.Spine01, C.bones.Spine02, sp.clone().add(UP).addScaledVector(dirW, amount)); }
// Irav 3 Des (butir 20): turning to somebody never tilts the body. When globalThis.UPRIGHT_LOOK is set (ep4 and later) the gaze is a pure head/neck YAW
// (clamped +-70 deg from the chest, which itself turns upright via root yaw / twistTo) plus a small nod; no roll, no sideways lean of the neck. Otherwise the old aim (ep1-ep3, iman).
const HEAD_YAW_MAX = 70 * Math.PI / 180, HEAD_PITCH_MAX = 0.42, _fl = new WeakMap();
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// SOFT_LOOK (Part 3): batas yaw/pitch kepala LUNAK (tanh) dan memudar ke 0 saat target tepat di belakang (|dyaw| -> 180): batas keras + wrap membuat kepala melompat +70 -> -70 dalam 1 frame
const softYaw = (a) => { const M = HEAD_YAW_MAX, s = Math.abs(a); const f = s <= 2.0 ? 1 : s >= Math.PI ? 0 : (u => u * u * (3 - 2 * u))((Math.PI - s) / (Math.PI - 2.0)); return Math.sign(a) * M * Math.tanh(s / M) * f; };
const clampYaw = (a) => (globalThis.SOFT_LOOK ? softYaw(a) : Math.max(-HEAD_YAW_MAX, Math.min(HEAD_YAW_MAX, a)));
const clampPitch = (a) => (globalThis.SOFT_LOOK ? HEAD_PITCH_MAX * Math.tanh(a / HEAD_PITCH_MAX) : Math.max(-HEAD_PITCH_MAX, Math.min(HEAD_PITCH_MAX, a)));
function rotUp(bone, axis, ang) { if (Math.abs(ang) < 1e-5) return; bone.updateWorldMatrix(true, false); const bw = bone.getWorldQuaternion(new THREE.Quaternion()), pw = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.copy(pw.invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis, ang).multiply(bw))); bone.updateWorldMatrix(false, true); }
export function chestForward(C) { return wpos(C, 'L_Upperarm').sub(wpos(C, 'R_Upperarm')).cross(UP).setY(0).normalize(); }      // shoulder line x up = where the chest faces (follows body twist)
function headForward(C) { let loc = _fl.get(C); const q = C.bones.Head.getWorldQuaternion(new THREE.Quaternion()); if (!loc) { loc = chestForward(C).applyQuaternion(q.clone().invert()); _fl.set(C, loc); } return loc.clone().applyQuaternion(q).normalize(); }
export function lookAtPoint(C, p, w = 0.8) {
  if (!globalThis.UPRIGHT_LOOK) { const n = wpos(C, 'NeckTwist01'), d = p.clone().sub(wpos(C, 'Head')).normalize(); aim(C.bones.NeckTwist01, C.bones.Head, n.clone().add(UP).addScaledVector(d, w)); return; }
  const k = Math.min(1, w * 1.3), hp = wpos(C, 'Head'), d = p.clone().sub(hp), hd = Math.hypot(d.x, d.z); if (hd < 1e-4) return;
  const chest = chestForward(C), cy = Math.atan2(chest.x, chest.z), want = cy + clampYaw(wrapA(Math.atan2(d.x, d.z) - cy)) * k;
  let hf = headForward(C), dy = wrapA(want - Math.atan2(hf.x, hf.z)); rotUp(C.bones.NeckTwist01, UP, dy * 0.4); rotUp(C.bones.Head, UP, dy * 0.6);
  hf = headForward(C); const pitchNow = Math.asin(Math.max(-1, Math.min(1, hf.y))), pitchWant = clampPitch(Math.atan2(d.y, hd)) * k, lat = UP.clone().cross(hf.clone().setY(0).normalize());
  rotUp(C.bones.Head, lat, -(pitchWant - pitchNow)); }

// ---- simple ballistic flight for a released prop (analytic, deterministic) ----------------------------------------------
export function ballistic(p0, v0, t, groundY, bounce = 0.35) {
  const g = -9.8; let y = p0.y, vy = v0.y, tt = 0, x = p0.x, z = p0.z, vx = v0.x, vz = v0.z, rest = false; const dt = 1 / 240;
  for (; tt < t; tt += dt) { vy += g * dt; y += vy * dt; x += vx * dt; z += vz * dt; if (y < groundY) { y = groundY; if (Math.abs(vy) > 0.5) { vy = -vy * bounce; vx *= 0.7; vz *= 0.7; } else { vy = 0; vx *= 0.9; vz *= 0.9; rest = true; } } }
  return { p: V(x, y, z), rest };
}

// ---- props: a rubber duck and a coffee cup (world size, metres) --------------------------------------------------------
export function makeDuck(s = 1) {
  const g = new THREE.Group(), y = new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: 0.45 }), o = new THREE.MeshStandardMaterial({ color: '#ff8a1f', roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.075 * s, 16, 12), y); body.scale.set(1.15, 0.85, 1); body.position.y = 0.065 * s; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.048 * s, 14, 10), y); head.position.set(0.06 * s, 0.14 * s, 0); g.add(head);
  const beak = new THREE.Mesh(new THREE.BoxGeometry(0.04 * s, 0.014 * s, 0.04 * s), o); beak.position.set(0.11 * s, 0.13 * s, 0); g.add(beak);
  for (const z of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.008 * s, 8, 6), new THREE.MeshBasicMaterial({ color: '#111' })); e.position.set(0.085 * s, 0.155 * s, z * 0.028 * s); g.add(e); }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.03 * s, 0.06 * s, 8), y); tail.position.set(-0.085 * s, 0.1 * s, 0); tail.rotation.z = Math.PI / 2 + 0.5; g.add(tail);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); return g;   // origin = underside of the body, +y up, beak toward +x
}
export function makeCup() {
  const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.35 }), c = new THREE.MeshStandardMaterial({ color: '#3a2214', roughness: 0.2 });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.044, 0.11, 20, 1, true), w); cup.position.y = 0.055; g.add(cup);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(0.044, 20), w); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.001; g.add(bot);
  const cof = new THREE.Mesh(new THREE.CircleGeometry(0.054, 20), c); cof.rotation.x = -Math.PI / 2; cof.position.y = 0.092; cof.name = 'coffee'; g.add(cof);
  const han = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 16, Math.PI), w); han.position.set(0.062, 0.058, 0); han.rotation.z = -Math.PI / 2; g.add(han);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.material.side = THREE.DoubleSide; } }); return g;   // origin = base of the cup, +y up
}
