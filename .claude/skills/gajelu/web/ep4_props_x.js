// Panel uji tambahan ep4_props.html (teras, warung, warga, bambu, saluran, rute)
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
export default async function ({ scene, cam, ctrl, updates, INFO, sun, floor, r, THREE, P, SHEET }) {
  if (SHEET === 'teras') {
    const H = (await import('./gjhouse.js')).buildHeroHouse({ w: 9.8, d: 8, h: 2.9, wall: '#f2c766', roof: '#b64a28', trim: '#c8582a', pillar: '#f0b93a' }); H.group.rotation.y = Math.PI; scene.add(H.group);
    for (const o of H.fence) o.visible = false; P.dressTeras(H); H.setDoor(0.0); sun.position.set(-8, 9, -14); sun.target.position.set(-9, 0, -4);
    H.group.updateMatrixWorld(true); const f = (x, y, z) => H.group.localToWorld(new THREE.Vector3(x, y, z)).toArray();
    cam(f(-1, 1.5, 9.5), f(-1, 1.0, 4.4), 52); cam(f(-3.4, 1.4, 7.0), f(-3.4, 0.3, 4.4), 46); cam(f(3, 2.0, 11), f(0, 1.2, 4), 62);
  }
  if (SHEET === 'warung') {
    floor.material.color.set('#9a9a8a'); const g = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('tripo_env/umkm_indonesia_09.glb')).scene; g.updateMatrixWorld(true);
    let b = new THREE.Box3().setFromObject(g); const k = 2.9 / (b.max.y - b.min.y), c = b.getCenter(new THREE.Vector3()); g.scale.setScalar(k); g.position.set(-c.x * k, -b.min.y * k, -c.z * k); const hold = new THREE.Group(); hold.add(g); scene.add(hold);
    g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); b = new THREE.Box3().setFromObject(hold); INFO.warungSize = b.getSize(new THREE.Vector3()).toArray(); INFO.warungMax = b.max.toArray(); INFO.warungMin = b.min.toArray();
    const W = P.buildWarungFront(); W.group.position.z = b.max.z + 0.05; scene.add(W.group); updates.push(W.update); sun.position.set(-6, 9, 9); sun.target.position.set(0, 0, 1);
    cam([0, 1.7, b.max.z + 6], [0, 1.1, b.max.z], 52); cam([-4, 1.6, b.max.z + 3.4], [0, 0.9, b.max.z + 0.4], 50); cam([4, 1.4, b.max.z + 3], [0.5, 0.8, b.max.z + 0.4], 50);
  }
  if (SHEET === 'warga') { const W = P.buildWargaFront(); scene.add(W.group); floor.visible = false; sun.position.set(-6, 9, 14); sun.target.position.set(0, 0, 3); cam([0, 1.7, 15], [0, 1.4, 3], 50); cam([4, 1.6, 9.5], [0, 1.2, 3.5], 52); cam([-3, 1.5, 8.5], [-1.4, 1.0, 3.5], 50); }
  if (SHEET === 'bambu') {
    floor.visible = false; const R = P.ROUTE_P1, B = P.buildBambooGrove({}), T = P.buildTrail({ u0: R.marks.bambuMasuk - 0.03, u1: R.marks.bambuKeluar + 0.03 }), GR = P.buildTrail({ u0: R.marks.bambuMasuk - 0.12, u1: R.marks.bambuKeluar + 0.1, width: 44, tint: '#a8a070', fade: false, dy: -0.01 }); scene.add(B.group, T.group, GR.group); updates.push((t) => B.update(t)); INFO.bamboo = B.info; INFO.marks = R.marks; INFO.routeLen = R.length;
    const F = R.frame(R.marks.bambuMasuk + 0.01), p = F.p; sun.position.set(p.x - 8, 12, p.z + 8); sun.target.position.copy(p); sun.shadow.camera.left = -22; sun.shadow.camera.right = 22; sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22; sun.shadow.camera.updateProjectionMatrix();
    const at = (u, h, back, side = 0, look = 6) => { const Fr = R.frame(u); return { p: [Fr.p.x - Fr.t.x * back + Fr.n.x * side, Fr.p.y + h, Fr.p.z - Fr.t.z * back + Fr.n.z * side], t: [Fr.p.x + Fr.t.x * look, Fr.p.y + 1.2, Fr.p.z + Fr.t.z * look] }; };
    const a = at(R.marks.bambuMasuk + 0.01, 1.5, 3, 0, 9), b = at(R.marks.bambuMasuk + 0.04, 0.35, 2, 0.4, 8), c = at(R.marks.bambuMasuk + 0.05, 1.4, 6, 3.2, 5);
    cam(a.p, a.t, 52); cam(b.p, [b.t[0], b.t[1] + 4, b.t[2]], 60); cam(c.p, [c.t[0], c.t[1] + 3.5, c.t[2]], 55);
    const tt = (i) => 2.0 + i * 0.9; void tt; INFO.note = 'panel 3 = t+1.4 s (ayun)';
  }
  if (SHEET === 'saluran') {
    floor.visible = false; const R = P.ROUTE_P1, C = P.buildChannel({}), T = P.buildTrail({ u0: R.marks.saluranMulai - 0.03, u1: R.marks.saluranAkhir }), GR = P.buildTrail({ u0: R.marks.saluranMulai - 0.06, u1: R.marks.saluranAkhir + 0.02, width: 40, tint: '#98b068', fade: false, dy: -0.01 }); scene.add(C.group, T.group, GR.group); updates.push((t) => C.update(t));
    const sp = C.symbolWorld(); INFO.symbol = sp.toArray(); INFO.channelLen = C.length; sun.position.set(sp.x - 8, 12, sp.z + 8); sun.target.position.copy(sp);
    const F = R.frame(R.marks.saluranMulai + 0.02), q = R.frame(R.marks.saluranMulai + 0.1);
    cam([F.p.x - F.t.x * 2.5 + F.n.x * 1.2, F.p.y + 1.5, F.p.z - F.t.z * 2.5 + F.n.z * 1.2], [F.p.x + F.t.x * 8, F.p.y + 0.3, F.p.z + F.t.z * 8], 55);
    cam([sp.x + 1.9, sp.y + 0.5, sp.z + 0.4], [sp.x, sp.y, sp.z], 40); cam([q.p.x - q.t.x * 3 + q.n.x * 0.6, q.p.y + 0.55, q.p.z - q.t.z * 3 + q.n.z * 0.6], [q.p.x + q.t.x * 6 - q.n.x * 1.4, q.p.y + 0.1, q.p.z + q.t.z * 6 - q.n.z * 1.4], 46);
  }
  if (SHEET === 'beringin') {
    floor.visible = false; const { buildBeringin } = await import('./gjberingin.js'); const S = P.buildBeringinSite({}); scene.add(S.group); updates.push((t) => S.update(t));
    const B = await buildBeringin({ height: 9, wind: 1 }); scene.add(B.group); updates.push((t) => B.update(t)); INFO.beringin = B.info.sizeM.toArray();
    const sg = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('lo/satria.glb')).scene; sg.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(sg); const k = 1.7 / (bb.max.y - bb.min.y); sg.scale.setScalar(k); sg.position.set(-1.0, -bb.min.y * k, 6.4); sg.rotation.y = 0.9; sg.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(sg);
    const sh1 = P.buildShovel({ kind: 'sekop' }), sh2 = P.buildShovel({ kind: 'cangkul' }); sh1.group.position.set(1.6, 0, 5.9); sh1.group.rotation.set(0.25, 0.4, 0.12); scene.add(sh1.group); sh2.group.position.set(-0.6, 0, 6.6); sh2.group.rotation.set(-0.4, 2.2, 0); scene.add(sh2.group);
    sun.position.set(-10, 14, 12); sun.target.position.set(0.2, 0, 5); sun.shadow.camera.left = -14; sun.shadow.camera.right = 14; sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -14; sun.shadow.camera.updateProjectionMatrix();
    cam([6, 3.0, 19], [0, 3.6, 0], 40); cam([2.6, 1.7, 9.6], [0.4, 0.4, 5.0], 46); cam([0.2, 2.9, 7.4], [0.2, -0.3, 5.0], 44);
    ctrl.setup = [() => S.setDig(1, 0), () => S.setDig(0.95, 0), () => S.setDig(1, 0.6)];
  }
  if (SHEET === 'akar') {
    floor.visible = false; const { buildBeringin } = await import('./gjberingin.js'); const B = await buildBeringin({ height: 9, wind: 0 }); scene.add(B.group); B.update(0); B.group.updateMatrixWorld(true);
    const meshes = []; B.group.traverse((o) => { if (o.isMesh) meshes.push(o); }); const rc = new THREE.Raycaster(); const rows = []; const clear = [];
    const H = (xx, zz) => { rc.set(new THREE.Vector3(xx, 2.2, zz), new THREE.Vector3(0, -1, 0)); rc.far = 3; const h = rc.intersectObjects(meshes, false)[0]; return h ? h.point.y : -9; };
    for (let z = 9; z >= -3; z -= 0.5) { let row = ''; for (let xx = -7; xx <= 7; xx += 0.5) { const h = H(xx, z); row += h < -5 ? ' ' : h < 0.12 ? '.' : h < 0.4 ? 'o' : '#'; } rows.push(`${z.toFixed(1).padStart(5)} ${row}`); }
    INFO.grid = rows;
    // cari cakram bebas (tinggi akar < 0.12 pada radius 0.95) di sisi depan (+z), jarak 2.2..6 dari batang
    for (let z = 1.5; z <= 7; z += 0.5) for (let xx = -4; xx <= 4; xx += 0.5) { if (Math.hypot(xx, z) < 2.2) continue; let ok = true; for (let a = 0; a < 12 && ok; a++) for (const rr of [0, 0.5, 0.95]) { if (H(xx + Math.cos(a * 0.5236) * rr, z + Math.sin(a * 0.5236) * rr) > 0.12) { ok = false; break; } } if (ok) clear.push([xx, z]); }
    INFO.clear = clear; cam([0, 22, 2], [0, 0, 2], 40, [0, 0, -1]);
  }
}
