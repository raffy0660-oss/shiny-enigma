// View culling for Kampung GajeLu (Irav, 29 Nov: "render yang kena pov kamera aja").
// Every frame, from the camera that will actually render that frame:
//   - static kampung objects inside the (slightly widened) view frustum      -> drawn normally (layer 0)
//   - outside the view but their shadow can fall into it (swept along the sun) -> drawn ONLY into the shadow map (layer 2)
//   - everything else (behind the camera, beyond the fog)                   -> not drawn at all
// It is evaluated per rendered frame from the real camera pose, so a fast camera move (whip, fast zoom-out) is
// culled correctly on every frame: nothing is cached between frames, the set follows the camera instantly.
// Characters, bikes, props and smoke (added after the world was built) are never touched.
import * as THREE from 'three';

const SHADOW_ONLY = 2;

export function makeCuller(staticRoots, cam, sun, { margin = 0.6, far = 100, fovPad = 1.12 } = {}) {
  const items = []; for (const r of staticRoots) r.updateMatrixWorld(true);
  const tmpS = new THREE.Sphere();
  for (const r of staticRoots) r.traverse((o) => {
    if (!(o.isMesh || o.isInstancedMesh || o.isLine || o.isPoints) || o.isSkinnedMesh) return;
    const g = o.geometry; if (!g) return;
    let ls;
    if (o.isInstancedMesh) { o.computeBoundingSphere(); ls = o.boundingSphere.clone(); }
    else { if (!g.boundingSphere) g.computeBoundingSphere(); ls = g.boundingSphere.clone(); }
    if (!isFinite(ls.radius)) return;
    items.push({ o, ls, s: new THREE.Sphere(), vis0: o.visible, cast0: o.castShadow });
  });
  const fr = new THREE.Frustum(), M = new THREE.Matrix4(), pc = new THREE.PerspectiveCamera();
  const sunDir = new THREE.Vector3(), P = new THREE.Vector3();
  let stats = { drawn: 0, shadowOnly: 0, culled: 0, total: items.length };

  function update() {
    // widened frustum: same camera with a slightly larger fov, so objects entering at the frame edge (and DOF/bloom spill) are present
    pc.copy(cam); pc.fov = Math.min(170, cam.fov * fovPad); pc.aspect = cam.aspect; pc.near = 0.05; pc.far = far; pc.updateProjectionMatrix();
    pc.updateMatrixWorld(true);
    fr.setFromProjectionMatrix(M.multiplyMatrices(pc.projectionMatrix, pc.matrixWorldInverse));
    sunDir.copy(sun.position).sub(sun.target.position).normalize();                // points toward the sun
    sun.shadow.camera.layers.enable(0); sun.shadow.camera.layers.enable(SHADOW_ONLY);
    cam.layers.set(0);
    let d = 0, so = 0, c = 0;
    for (const r of staticRoots) r.updateMatrixWorld(true);
    for (const it of items) {
      const { o, s } = it;
      if (!it.vis0) continue;
      s.copy(it.ls).applyMatrix4(o.matrixWorld); it.big = s.radius > 40;   // big = ground / sky / road: always drawn
      if (it.big) { o.visible = true; o.layers.set(0); d++; continue; }
      tmpS.center.copy(s.center); tmpS.radius = s.radius + margin;
      const dist = s.center.distanceTo(cam.position) - s.radius;
      if (dist < far && fr.intersectsSphere(tmpS)) { o.visible = true; o.layers.set(0); o.castShadow = it.cast0; d++; continue; }
      // shadow sweep: from the object down to the ground along -sun
      let hit = false;
      if (it.cast0 && sunDir.y > 0.05) {
        const len = (s.center.y + s.radius) / sunDir.y;
        for (let k = 1; k <= 4 && !hit; k++) { P.copy(s.center).addScaledVector(sunDir, -len * k / 4); tmpS.center.copy(P); if (fr.intersectsSphere(tmpS)) hit = true; }
      }
      if (hit) { o.visible = true; o.layers.set(SHADOW_ONLY); o.castShadow = true; so++; }
      else { o.visible = false; c++; }
    }
    stats = { drawn: d, shadowOnly: so, culled: c, total: items.length };
    return stats;
  }
  function restore() { for (const it of items) { it.o.visible = it.vis0; it.o.layers.set(0); it.o.castShadow = it.cast0; } }
  return { update, restore, get stats() { return stats; } };
}
