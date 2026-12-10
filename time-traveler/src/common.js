import * as THREE from 'three';

/* Shared toon-look helpers: stepped shading + inverted-hull outline. */
export const OUTLINE = 0x2a1620;

let _grad;
function gradient() {
  if (_grad) return _grad;
  const d = new Uint8Array([70, 135, 200, 255]);
  _grad = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  _grad.minFilter = _grad.magFilter = THREE.NearestFilter;
  _grad.needsUpdate = true;
  return _grad;
}

export function toon(color, extra = {}) {
  return new THREE.MeshToonMaterial({ color, gradientMap: gradient(), ...extra });
}

export function glow(color, intensity = 1.5, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: intensity, roughness: 0.4, ...extra,
  });
}

function outlineMaterial(t) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { t: { value: t }, c: { value: new THREE.Color(OUTLINE) } },
    vertexShader: 'uniform float t; void main(){ vec3 p = position + normal * t; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }',
  });
}

/* Adds a dark hull to every mesh under root unless userData.noOutline is set. */
export function outline(root, t = 0.012) {
  const list = [];
  root.traverse(o => { if (o.isMesh && !o.userData.noOutline && !o.userData.isOutline) list.push(o); });
  for (const m of list) {
    const s = (Math.abs(m.scale.x) + Math.abs(m.scale.y) + Math.abs(m.scale.z)) / 3;
    const h = new THREE.Mesh(m.geometry, outlineMaterial(t / s));
    h.userData.isOutline = true;
    m.add(h);
  }
}

export function add(parent, geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (o.pos) m.position.set(...o.pos);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scl) m.scale.set(...o.scl);
  if (o.noOutline) m.userData.noOutline = true;
  m.castShadow = o.shadow !== false;
  m.receiveShadow = o.receive !== false;
  parent.add(m);
  return m;
}

export function group(parent, pos = [0, 0, 0], name = '') {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.name = name;
  parent.add(g);
  return g;
}

export function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

/* Small deterministic PRNG so renders are reproducible. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
