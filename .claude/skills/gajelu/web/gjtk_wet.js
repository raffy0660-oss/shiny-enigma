// =====================================================================================================================
// EFEK BASAH KUYUP untuk karakter voxel (Ep3: Satria disiram ember). Semua deterministik dari t.
//   const W = installWet(C, { scene, floorY })  ->  { set(k), update(t, { t0 }), splash(t, from, dir), setFloor(y), group }
//   - k (0..1): kain/kulit lebih gelap dan jenuh, kekasaran turun (mengilap), kilau tepi (fresnel) biru-putih, genangan di lantai makin melebar
//   - tetesan meluncur turun dari titik di badan (diambil dari titik-titik vertex SkinnedMesh yang ikut animasi), tetesan jatuh dari tepi bawah
//     (dagu, tepi topi, ujung lengan, ujung baju) dengan riak di genangan
//   - splash(t, ...): semburan air saat ember tumpah (partikel balistik + lembaran air), memanjang searah kecepatan
// =====================================================================================================================
import * as THREE from 'three';

const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const WET_U = { value: 0 };

export function installWet(C, { scene, floorY = 0, seed = 5, nSlide = 85, nFall = 30 } = {}) {
  const R = rng(seed), group = new THREE.Group(); group.name = 'wet_' + (C.name || ''); scene.add(group);
  const skinned = []; C.root.traverse((o) => { if (o.isSkinnedMesh) skinned.push(o); });
  // ---------------- 1. bahan: gelap + jenuh + mengilap + kilau tepi ----------------
  const mats = new Set(); C.root.traverse((o) => { if (o.isMesh && o.material && !o.userData.noWet) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.add(m)); });
  const saved = new Map(); for (const m of mats) { if (!m.color) continue; saved.set(m, { color: m.color.clone(), rough: m.roughness, env: m.envMapIntensity ?? 1 });
    if (!m.userData.wetPatched) { m.userData.wetPatched = true; const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
      m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); sh.uniforms.uWet = WET_U; const uvv = sh.fragmentShader.includes('vMapUv') ? 'vMapUv' : 'vec2(0.0)';
        sh.fragmentShader = 'uniform float uWet;\nfloat wHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat wNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wHash(i), wHash(i + vec2(1, 0)), f.x), mix(wHash(i + vec2(0, 1)), wHash(i + vec2(1, 1)), f.x), f.y); }\n' + sh.fragmentShader
          .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 wuv = ${uvv}; float wm = clamp(uWet * (0.78 + 0.22 * wNoise(wuv * vec2(60.0, 16.0))), 0.0, 1.0); float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          diffuseColor.rgb = mix(vec3(lum), diffuseColor.rgb, 1.0 + 0.30 * wm); diffuseColor.rgb *= mix(1.0, 0.50, wm) * mix(vec3(1.0), vec3(0.93, 0.97, 1.06), wm); }`)
          .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.09, clamp(uWet, 0.0, 1.0));`); };
      m.customProgramCacheKey = () => prevKey() + '|wet'; m.needsUpdate = true; } }
  const tmpC = new THREE.Color(), wetTint = new THREE.Color('#5a6f93');
  function setLook(k) { WET_U.value = k; for (const [m, s] of saved) { m.color.copy(s.color); m.roughness = s.rough + (0.12 - s.rough) * k * 0.9; m.envMapIntensity = s.env + 1.6 * k; } }
  // ---------------- 2. titik tetesan di permukaan (vertex SkinnedMesh) ----------------
  const verts = []; // { mesh, idx, ny, y0 }
  for (const mesh of skinned) { const p = mesh.geometry.attributes.position, nrm = mesh.geometry.attributes.normal; if (!p || !nrm) continue; const v = new THREE.Vector3(); let ymin = 1e9, ymax = -1e9; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); ymin = Math.min(ymin, v.y); ymax = Math.max(ymax, v.y); } const span = ymax - ymin;
    for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); verts.push({ mesh, idx: i, ny: nrm.getY(i), ny2: nrm.getZ(i), h: (v.y - ymin) / (span || 1) }); } }
  const pickRand = (cond, n) => { const pool = verts.filter(cond); const out = []; for (let i = 0; i < n && pool.length; i++) out.push(pool[Math.floor(R() * pool.length)]); return out; };
  const slideSrc = pickRand((q) => q.h > 0.5 && q.ny > -0.3, nSlide);              // tetesan meluncur: dari badan atas, kepala, bahu
  const fallSrc = pickRand((q) => (q.h > 0.1 && q.ny < 0.2) || q.h < 0.12, nFall);    // tetesan jatuh: dari tepi bawah (ny menghadap bawah), ujung kaki
  const slide = slideSrc.map((s) => ({ s, ph: R(), sp: 0.35 + R() * 0.55, len: 0.09 + R() * 0.22, r: 0.006 + R() * 0.006 }));
  const fall = fallSrc.map((s) => ({ s, ph: R(), per: 0.55 + R() * 0.9, r: 0.008 + R() * 0.006, jit: R() }));
  const dropMat = new THREE.MeshStandardMaterial({ color: '#b4c8dc', roughness: 0.02, metalness: 0.0, transparent: true, opacity: 0.42, envMapIntensity: 3.6 });
  const dg = new THREE.SphereGeometry(1, 10, 8), slideIM = new THREE.InstancedMesh(dg, dropMat, slide.length), fallIM = new THREE.InstancedMesh(dg, dropMat, fall.length);
  for (const im of [slideIM, fallIM]) { im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; im.renderOrder = 6; group.add(im); }
  // genangan + riak
  const puddleTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 20, 128, 128, 126); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.7, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); return t; })();
  const puddle = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: '#2c3440', roughness: 0.03, metalness: 0.0, transparent: true, opacity: 0.0, alphaMap: puddleTex, envMapIntensity: 2.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); puddle.rotation.x = -Math.PI / 2; puddle.renderOrder = 2; puddle.receiveShadow = true; group.add(puddle);
  const ripM = new THREE.MeshBasicMaterial({ color: '#e6f2ff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), ripples = []; for (let i = 0; i < fall.length; i++) { const rp = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 24), ripM.clone()); rp.rotation.x = -Math.PI / 2; rp.renderOrder = 3; rp.visible = false; group.add(rp); ripples.push(rp); }
  // semburan (splash): kolom air dari mulut ember ke kepala + percikan radial di titik tumbuk
  const NS = 110, sp = Array.from({ length: NS }, () => ({ a: R() * Math.PI * 2, el: 0.2 + R() * 1.1, v: 0.9 + R() * 2.1, r: 0.012 + R() * 0.02, d: R() * 0.5 }));
  const splIM = new THREE.InstancedMesh(dg, dropMat.clone(), NS); splIM.frustumCulled = false; splIM.visible = false; splIM.renderOrder = 6; group.add(splIM); let splashSt = null;
  const streamM = new THREE.MeshStandardMaterial({ color: '#c9dcf0', roughness: 0.03, transparent: true, opacity: 0.5, envMapIntensity: 3.0, emissive: '#6f8fb5', emissiveIntensity: 0.25, side: THREE.DoubleSide, depthWrite: false });
  const NSEG = 18, ribGeo = new THREE.BufferGeometry(); ribGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NSEG + 1) * 2 * 3), 3)); { const idx = []; for (let i = 0; i < NSEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } ribGeo.setIndex(idx); }
  const stream = new THREE.Mesh(ribGeo, streamM); stream.visible = false; stream.renderOrder = 6; stream.frustumCulled = false; group.add(stream);
  const stream2 = new THREE.Mesh(ribGeo.clone(), streamM.clone()); stream2.visible = false; stream2.renderOrder = 6; stream2.frustumCulled = false; group.add(stream2); let pourSt = null;
  const sheet = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), streamM.clone()); sheet.visible = false; sheet.renderOrder = 6; sheet.frustumCulled = false; group.add(sheet);
  // ---------------- per-frame ----------------
  const V = new THREE.Vector3(), N = new THREE.Vector3(), D = new THREE.Object3D(), tmpM = new THREE.Matrix4();
  const wv = (q, out) => { q.mesh.getVertexPosition(q.idx, out); return out.applyMatrix4(q.mesh.matrixWorld); };
  let k = 0;
  function update(t, { t0 = 0, rate = 1, puddleAt = null } = {}) {
    const kk = k; group.visible = true; const sinceWet = Math.max(0, t - t0), calm = 1 - 0.55 * ss(0, 5, sinceWet);   // tetesan paling deras tepat setelah disiram, lalu mereda
    C.root.updateMatrixWorld(true);
    for (const m of skinned) { m.skeleton.update && m.skeleton.update(); }
    slide.forEach((d, i) => { const u = ((t * d.sp * 0.55 * rate + d.ph) % 1), vis = kk > 0.05 && sinceWet > 0.05 ? 1 : 0, appear = ss(0.0, 0.12, u) * (1 - ss(0.86, 1.0, u)); wv(d.s, V); V.y -= u * d.len; V.x += 0.0; D.position.copy(V); const g = d.r * (0.6 + 0.6 * appear) * (vis * kk * calm > 0.02 ? 1 : 0.0001); D.scale.set(g, g * (1.6 + 2.0 * u), g); D.updateMatrix(); slideIM.setMatrixAt(i, D.matrix); });
    slideIM.instanceMatrix.needsUpdate = true;
    const fy = floorY + 0.004;
    fall.forEach((d, i) => { const per = d.per, u = ((t * rate / per + d.ph) % 1), cyc = Math.floor(t * rate / per + d.ph), vis = (kk > 0.05 && sinceWet > 0.25 ? 1 : 0) * kk * (0.35 + 0.65 * calm); wv(d.s, V); const hgt = Math.max(0.05, V.y - fy), tf = Math.sqrt(2 * hgt / 9.8) * 0.8 + 0.001, uf = clamp01(u / 0.8);   // jatuh selama 0.8 siklus, riak sisanya
      const y = V.y - 0.5 * 9.8 * Math.pow(uf * tf, 2) * 0.8 * 1.0; const gone = u > 0.8; const hang = ss(0, 0.2, u) * (1 - ss(0.0, 0.0, u));       // menggantung di tepi dulu
      D.position.set(V.x + (d.jit - 0.5) * 0.01, gone ? -50 : Math.max(fy, V.y - (hgt) * uf * uf), V.z); const gs = d.r * (gone || !vis ? 0.0001 : (0.7 + 0.5 * Math.min(1, u * 5))); D.scale.set(gs, gs * (1 + 1.6 * uf), gs); D.updateMatrix(); fallIM.setMatrixAt(i, D.matrix);
      const rp = ripples[i], ru = clamp01((u - 0.8) / 0.2); rp.visible = vis > 0 && gone && ru < 1; if (rp.visible) { rp.position.set(V.x, fy + 0.001, V.z); const rs = 0.02 + 0.13 * ru; rp.scale.setScalar(rs); rp.material.opacity = 0.55 * (1 - ru) * kk; } });
    fallIM.instanceMatrix.needsUpdate = true;
    // genangan: pusat di bawah akar karakter, melebar
    const rp0 = puddleAt ? V.copy(puddleAt) : C.root.getWorldPosition(V); puddle.position.set(rp0.x, fy, rp0.z); const pr = 0.18 + 1.05 * ss(0.1, 6.0, sinceWet) * kk; puddle.scale.setScalar(pr * 2); puddle.material.opacity = 0.85 * ss(0.4, 1.4, sinceWet) * kk;
    // splash
    if (pourSt && pourSt.flow > 0.01) { const { from, to, flow, width } = pourSt, dy = Math.max(0.06, from.y - to.y), tf = Math.max(0.1, Math.sqrt(2 * dy / 9.8)), vh = new THREE.Vector3(to.x - from.x, 0, to.z - from.z).divideScalar(tf), len = clamp01(flow * 1.6);
      for (const [mesh, wmul, off] of [[stream, 1.0, 0], [stream2, 0.7, 0.012]]) { const pos = mesh.geometry.attributes.position; for (let i = 0; i <= NSEG; i++) { const sN = i / NSEG * len, tau = sN * tf, wob = Math.sin(t * 31 + i * 1.7) * 0.012 * sN, wd = (width * (1 - 0.45 * sN) * (0.85 + 0.15 * flow) + wob) * wmul * 0.5;
          const px = from.x + vh.x * tau, py = from.y - 4.9 * tau * tau + off, pz = from.z + vh.z * tau; if (mesh === stream2) { pos.setXYZ(i * 2, px - wd, py, pz); pos.setXYZ(i * 2 + 1, px + wd, py, pz); } else { pos.setXYZ(i * 2, px, py, pz - wd); pos.setXYZ(i * 2 + 1, px, py, pz + wd); } } pos.needsUpdate = true; mesh.geometry.computeVertexNormals(); mesh.visible = true; mesh.material.opacity = (mesh === stream ? 0.8 : 0.55) * clamp01(flow * 2.5); } }
    else { stream.visible = false; stream2.visible = false; }
    sheet.visible = false;
    if (splashSt) { const u = t - splashSt.t0, dur = splashSt.dur; splIM.visible = u > 0 && u < dur + 1.4;
      if (splIM.visible) { sp.forEach((p, i) => { const tt = Math.max(0, u - 0.12 - p.d * 0.4), v0 = new THREE.Vector3(Math.sin(p.el) * Math.cos(p.a), Math.cos(p.el) * 0.9, Math.sin(p.el) * Math.sin(p.a)).multiplyScalar(p.v); const pos = splashSt.to.clone().addScaledVector(v0, tt); pos.y -= 4.9 * tt * tt; const hit = pos.y < floorY + 0.01; D.position.copy(pos); const gs = (hit || tt <= 0 ? 0.0001 : p.r) * (1 - ss(1.0, 1.6, u)); D.scale.set(gs, gs * 1.4, gs); const vel = v0.clone(); vel.y -= 9.8 * tt; D.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vel.normalize()); D.updateMatrix(); splIM.setMatrixAt(i, D.matrix); D.quaternion.identity(); }); splIM.instanceMatrix.needsUpdate = true; } }
  }
  function set(kv) { k = clamp01(kv); setLook(k); }
  function splash(t0, from, to, dur = 0.7) { splashSt = { t0, from: from.clone(), to: to.clone(), dur }; }
  function setPour(o) { pourSt = o; }
  function setFloor(y) { floorY = y; }
  set(0);
  return { set, update, splash, setPour, setFloor, group, get k() { return k; } };
}
