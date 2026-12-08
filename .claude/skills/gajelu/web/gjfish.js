// Ikan oranye peliharaan Satria (ep2): bulat, mata gede, ekor kipas. Voxel-ish chubby look to match the Tripo cast.
// makeFish(scale) -> { root, swim(t, {circle, spin, wiggle}) }.  Pure function of time (render-order safe).
import * as THREE from 'three';

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0, ...o });

export function makeFish(scale = 1) {
  const root = new THREE.Group(); root.name = 'fish';
  const body = new THREE.Group(); root.add(body);                         // faces +x
  const orange = std('#ff8a1f', { emissive: '#ff6a00', emissiveIntensity: 0.18 }), belly = std('#ffc27a'), white = new THREE.MeshBasicMaterial({ color: '#ffffff' }), black = new THREE.MeshBasicMaterial({ color: '#10101a' });
  const m = (geo, mat, p, s = [1, 1, 1], r = [0, 0, 0]) => { const o = new THREE.Mesh(geo, mat); o.position.set(...p); o.scale.set(...s); o.rotation.set(...r); o.castShadow = true; body.add(o); return o; };
  m(new THREE.SphereGeometry(0.5, 28, 20), orange, [0, 0, 0], [1.0, 0.9, 0.78]);                         // round body
  m(new THREE.SphereGeometry(0.5, 20, 14), belly, [0.02, -0.17, 0], [0.82, 0.55, 0.62]);                // lighter belly
  const eyes = [];
  for (const s of [-1, 1]) {
    m(new THREE.SphereGeometry(0.19, 18, 14), white, [0.33, 0.17, s * 0.27]);                           // BIG eyes (the clue: "matanya gede")
    const p = m(new THREE.SphereGeometry(0.095, 12, 10), black, [0.46, 0.17, s * 0.28]); eyes.push(p);
  }
  m(new THREE.SphereGeometry(0.05, 8, 6), std('#d9591a'), [0.5, -0.07, 0], [1, 0.6, 1]);               // little mouth
  const tail = new THREE.Group(); tail.position.set(-0.45, 0, 0); body.add(tail);
  for (const k of [-1, 0, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 4), std('#ff9d3d', { transparent: true, opacity: 0.92, side: THREE.DoubleSide })); f.rotation.z = Math.PI / 2 + k * 0.45; f.position.set(-0.22, k * 0.1, 0); f.scale.z = 0.35; f.castShadow = true; tail.add(f); }
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.34, 4), std('#ff9d3d', { transparent: true, opacity: 0.92 })); dorsal.position.set(-0.05, 0.42, 0); dorsal.scale.z = 0.3; body.add(dorsal);
  for (const s of [-1, 1]) { const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), std('#ffad5a')); fin.position.set(0.05, -0.08, s * 0.38); fin.rotation.set(s * 1.1, 0, 1.2); body.add(fin); }
  root.scale.setScalar(scale);
  return {
    root, body, eyes,
    // circle: radius of the swim circle (0 = in place), spin: extra yaw to show the round body, wiggle: tail amplitude
    swim(t, { circle = 0, speed = 1.6, spin = 0, wiggle = 1, bob = 0.03 } = {}) {
      const a = t * speed;
      if (circle > 0) { root.position.set(Math.sin(a) * circle, Math.sin(t * 2.3) * bob, -Math.cos(a) * circle * 0.6); root.rotation.y = -a + Math.PI; }
      body.rotation.y = spin; tail.rotation.y = Math.sin(t * 11) * 0.42 * wiggle; body.rotation.z = Math.sin(t * 5.5) * 0.05 * wiggle;
    },
  };
}
