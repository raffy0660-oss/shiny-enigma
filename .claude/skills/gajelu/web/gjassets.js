// Swap the procedural stand-ins of Kampung GajeLu for the Blender-made GLB assets (same place, same rotation)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export async function upgradeAssets(WORLD) {
  const names = [...new Set(WORLD.SWAP.map((s) => s.asset))], L = new GLTFLoader(), src = {};
  await Promise.all(names.map(async (n) => { src[n] = (await L.loadAsync(`assets/${n}.glb`)).scene; src[n].traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); }));
  const recolor = (root, wall, roof) => root.traverse((o) => { if (!o.isMesh) return;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    o.material = ms.map((m) => { if (wall && m.name === 'wall') { m = m.clone(); m.color.set(wall); } else if (wall && m.name === 'wall_trim') { m = m.clone(); m.color.set(wall).multiplyScalar(0.82); }
      else if (roof && m.name === 'roof') { m = m.clone(); m.color.set(roof); } else if (roof && m.name === 'roof_alt') { m = m.clone(); m.color.set(roof).multiplyScalar(0.9); } return m; });
    if (o.material.length === 1) o.material = o.material[0]; });
  let n = 0;
  for (const s of WORLD.SWAP) {
    const a = src[s.asset].clone(true);
    if (s.wall || s.roof) recolor(a, s.wall, s.roof);
    const holder = new THREE.Group();
    if (s.pos) { holder.position.set(...s.pos); holder.rotation.y = s.ry || 0; WORLD.env.add(holder); }
    else { s.g.parent.add(holder); holder.position.copy(s.g.position); holder.rotation.copy(s.g.rotation); if (s.ry) holder.rotation.y += s.ry; }
    if (s.sx) a.scale.set(s.sx, 1, s.sz);
    holder.add(a); s.g.visible = false; n++;
  }
  // instanced vegetation: one InstancedMesh per mesh part of each plant GLB
  const vnames = [...new Set(WORLD.VEG.map((v) => v[0]))];
  const vsrc = {}; await Promise.all(vnames.map(async (nm) => { vsrc[nm] = (await L.loadAsync(`assets/${nm}.glb`)).scene; vsrc[nm].updateMatrixWorld(true); }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pos = new THREE.Vector3(), scl = new THREE.Vector3();
  for (const nm of vnames) {
    const list = WORLD.VEG.filter((v) => v[0] === nm); const parts = []; vsrc[nm].traverse((o) => { if (o.isMesh) parts.push(o); });
    for (const part of parts) {
      const im = new THREE.InstancedMesh(part.geometry, part.material, list.length); im.castShadow = nm !== 'rumput'; im.receiveShadow = true;
      list.forEach(([, x, z, ry, s], i) => { q.setFromAxisAngle(up, ry); pos.set(x, 0, z); scl.set(s, s, s); m4.compose(pos, q, scl).multiply(part.matrixWorld); im.setMatrixAt(i, m4); });
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); WORLD.env.add(im);
    }
  }
  return n;
}
