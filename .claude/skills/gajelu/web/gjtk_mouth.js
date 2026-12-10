// =====================================================================================================================
// MULUT untuk model smooth (dokter, perawat): wajah sudah ada di tekstur, jadi mulut bicara = elips gelap (+ lidah) yang menempel di tulang Head dan membuka sesuai envelope suara.
//   const M = addMouth(C, { yFrac, xOff, w, h })  ->  C.setFace({ open, expr }) membuka/menutup mulut; posisi dihitung dari kotak titik-titik vertex yang dikuasai tulang Head pada pose istirahat.
// =====================================================================================================================
import * as THREE from 'three';
export function addMouth(C, { yFrac = 0.3, dy = 0, xOff = 0, zIn = 0.02, w = 0.03, h = 0.017, color = '#3b1212', tongue = '#c8605f' } = {}) {
  const head = C.bones.Head, sk = C.skinned, bones = sk.skeleton.bones, bi = bones.indexOf(head), g = sk.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, pos = g.attributes.position;
  C.root.updateMatrixWorld(true); for (const b of Object.values(C.bones)) b.updateMatrixWorld(true);
  const box = new THREE.Box3(), v = new THREE.Vector3(), hy = head.getWorldPosition(new THREE.Vector3()).y;
  for (let i = 0; i < pos.count; i++) { let wt = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === bi) wt += sw.getComponent(i, k); if (wt > 0.6) { sk.getVertexPosition(i, v); v.applyMatrix4(sk.matrixWorld); if (v.y > hy - 0.01) box.expandByPoint(v); } }
  const sc = C.root.scale.x, pW = new THREE.Vector3((box.min.x + box.max.x) / 2 + xOff, box.min.y + yFrac * (box.max.y - box.min.y) + dy, box.max.z - zIn);
  const qh = head.getWorldQuaternion(new THREE.Quaternion()), grp = new THREE.Group(); head.add(grp); grp.position.copy(head.worldToLocal(pW.clone())); grp.quaternion.copy(qh.clone().invert());
  const lw = w / sc, lh = h / sc, mouth = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); mouth.renderOrder = 8; grp.add(mouth);
  const tg = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: tongue, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 })); tg.renderOrder = 9; tg.position.set(0, -0.35, 0.001); tg.scale.set(0.55, 0.5, 1); mouth.add(tg);
  mouth.userData.noWet = tg.userData.noWet = true; mouth.visible = true;
  const api = { group: grp, box, setOpen(op, smile = 0) { const o = Math.max(0, Math.min(1, op)); mouth.scale.set(lw * (0.8 + 0.3 * o + 0.25 * smile), lh * (0.07 + 0.95 * o), 1); mouth.material.color.set(o < 0.06 ? '#6b3a32' : '#3b1212'); tg.visible = o > 0.4; } };
  C.setFace = (o = {}) => api.setOpen(o.open || 0, o.expr === 'senang' || o.expr === 'happy' ? 1 : 0); C.mouth = api; return api;
}
