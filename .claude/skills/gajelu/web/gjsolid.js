// ================= Solid (4 Des 2026, Irav: "badan karakter SOLID supaya tidak tembus-tembus") — LAPIS RUNTIME =================
// solveCollisions(list,{margin,iters,props,boxes}) deterministik (tanpa random, tanpa state antar frame): dipanggil tiap frame SETELAH perform(t), memakai proksi dari buildCollider (bola kepala + kapsul badan Hip..Spine02):
//  (a) telapak tangan yang masuk badan/kepala SENDIRI didorong ke permukaan terdekat + margin (reachPalm, lengan melar bila perlu)
//  (b) telapak yang masuk badan/kepala karakter LAIN didorong keluar; akar dua karakter yang berdempetan dipisah (separateRoots) hanya bila sekat < celah
//  (c) props = [{obj, pts:[Vector3 lokal], P:'R_', holder:C}] : titik prop (mis. tepi peta/ujung sekop) yang masuk badan mana pun -> tangan pemegang + prop digeser bersama (dorongan kontinu terhadap kedalaman, tidak terpental)
//  (d) boxes = [{min:Vector3,max:Vector3}] AABB prop solid (dinding/meja): kepala + badan didorong ke luar kotak (sumbu penetrasi terkecil, hanya x/z)
// Aktif hanya bila ?solid=1 (default MATI supaya render lama tidak berubah). Pemasangan: _ep4_z.js / _iman_z.js memanggil globalThis.SOLID.solve(CAST) bila ada.
import * as THREE from 'three';
import { wpos } from './jrig.js';
import { reachPalm, keepOutPoint, depthInside, separateRoots } from './gjinteract.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const ENABLED = () => typeof location !== 'undefined' && /[?&]solid=1/.test(location.search);
const PROPS = [], BOXES = [];
export const registerProp = (p) => { PROPS.push(p); return p; };       // {obj, pts, P, holder}
export const registerBox = (b) => { BOXES.push(b); return b; };          // {min, max} dunia
export const clearSolid = () => { PROPS.length = 0; BOXES.length = 0; };

export function solveCollisions(list, { margin = 0.025, iters = 3, gap = 0.04, props = PROPS, boxes = BOXES, separate = true } = {}) {
  const L = list.filter((C) => C.root.visible && C.col); let moved = 0; if (!L.length) return 0;
  L.forEach((C) => C.root.updateMatrixWorld(true));
  if (separate) { const before = L.map((C) => C.root.position.clone()); separateRoots(L, gap); L.forEach((C, i) => { if (!C.root.position.equals(before[i])) { C.root.updateMatrixWorld(true); moved++; } }); }
  for (let it = 0; it < iters; it++) {
    for (const C of L) for (const P of ['L_', 'R_']) { if (!C.bones[P + 'Palm']) continue;
      for (const O of L) { const p = wpos(C, P + 'Palm'), d = depthInside(p, O); if (d > 0.004) { let T = keepOutPoint(p.clone(), O, margin); const soft = globalThis.IK_ITER, ha = C.bones[P + 'Hand'], qw = soft ? ha.getWorldQuaternion(new THREE.Quaternion()) : null;
        if (soft) T = p.clone().lerp(T, Math.min(1, Math.max(0, (d - 0.004) / 0.02)));       // Part 3: dorongan bertahap (bukan mendadak) + orientasi telapak dipertahankan (dulu telapak ikut terputar 100+ derajat)
        reachPalm(C, P, T, { stretch: false }); if (soft) { ha.quaternion.copy(ha.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qw)); ha.updateMatrixWorld(true); } C.root.updateMatrixWorld(true); moved++; } } }      // O === C: badan sendiri
    for (const pr of props) { const C = pr.holder; if (!C || !C.root.visible || !pr.obj.visible) continue; pr.obj.updateMatrixWorld(true); let push = V(), worst = 0;
      for (const lp of pr.pts) { const w = lp.clone().applyMatrix4(pr.obj.matrixWorld); for (const O of L) { const d = depthInside(w, O); if (d > worst) { worst = d; push = keepOutPoint(w.clone(), O, margin).sub(w); } } }
      if (worst > 0.004) { const tgt = wpos(C, pr.P + 'Palm').add(push); reachPalm(C, pr.P, tgt, { stretch: false }); pr.obj.position.add(push); pr.obj.updateMatrixWorld(true); moved++; } }
  }
  for (const b of boxes) for (const C of L) { const hc = wpos(C, 'HeadC'), r = C.col.headR, hip = wpos(C, 'Hip'), rt = C.col.torsoR;
    for (const [c, rad] of [[hc, r], [hip, rt]]) { const ex = Math.max(b.min.x - c.x, 0, c.x - b.max.x), ez = Math.max(b.min.z - c.z, 0, c.z - b.max.z), inY = c.y > b.min.y - rad && c.y < b.max.y + rad;
      if (inY && ex === 0 && ez === 0 && c.x > b.min.x && c.x < b.max.x && c.z > b.min.z && c.z < b.max.z) { const px = Math.min(c.x - b.min.x, b.max.x - c.x) + rad, pz = Math.min(c.z - b.min.z, b.max.z - c.z) + rad; if (px < pz) C.root.position.x += (c.x - b.min.x < b.max.x - c.x ? -px : px); else C.root.position.z += (c.z - b.min.z < b.max.z - c.z ? -pz : pz); C.root.updateMatrixWorld(true); moved++; }
      else if (inY) { const dx = c.x - Math.min(Math.max(c.x, b.min.x), b.max.x), dz = c.z - Math.min(Math.max(c.z, b.min.z), b.max.z), dd = Math.hypot(dx, dz); if (dd > 1e-6 && dd < rad) { const k = (rad - dd) / dd; C.root.position.x += dx * k; C.root.position.z += dz * k; C.root.updateMatrixWorld(true); moved++; } } } }
  return moved;
}
export const SOLID = { solve: (list, o) => solveCollisions(list, o), registerProp, registerBox, clearSolid, depth: depthInside };
