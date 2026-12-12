import * as THREE from 'three';
import { buildKala } from './character.js';
import { buildAttic, ATTIC } from './attic.js';

const q = new URLSearchParams(location.search);
const mode = q.get('mode') || 'scene';           // char | env | scene
const view = q.get('view') || 'wide';
const pose = q.get('pose') || 'idle';
const t = parseFloat(q.get('t') || '1.0');
const W = parseInt(q.get('w') || '1280'), H = parseInt(q.get('h') || '720');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(35, W / H, 0.1, 100);
const kala = buildKala();
let attic = null;

if (mode === 'char') {
  scene.background = new THREE.Color(0xf1e3c6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8a280, 2.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 5, 4); key.castShadow = true; scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd0a0, 1.2); rim.position.set(-4, 3, -3); scene.add(rim);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshToonMaterial({ color: 0xe0cba2 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  scene.add(kala);
  const a = parseFloat(q.get('angle') || '0') * Math.PI / 180;
  kala.rotation.y = a;
  if (view === 'face') { cam.fov = 22; cam.position.set(0, 2.35, 3.6); cam.lookAt(0, 2.25, 0); }
  else { cam.position.set(0, 1.25, 8.5); cam.lookAt(0, 1.2, 0); cam.fov = 26; }
} else {
  attic = buildAttic();
  scene.add(attic);
  scene.background = new THREE.Color(0x1a1226);
  if (mode === 'scene') {
    kala.position.set(parseFloat(q.get('kx') || '-1.3'), 0, parseFloat(q.get('kz') || '1.2'));
    kala.rotation.y = parseFloat(q.get('kry') || '0.55');
    kala.scale.setScalar(parseFloat(q.get('ks') || '0.9'));
    scene.add(kala);
  }
  const v = {
    wide:    [[0, 2.3, 8.2], [0, 1.7, -2.0], 55],
    machine: [[1.2, 1.6, 3.6], [0, 1.2, -1.4], 45],
    bench:   [[-1.6, 1.7, 1.4], [-2.9, 1.2, -2.5], 50],
    clocks:  [[1.6, 2.6, 2.6], [3.0, 2.8, -3.2], 48],
    kala:    [[1.2, 1.9, 5.0], [-1.2, 1.1, 1.0], 38],
    top:     [[0, 9, 6], [0, 0, -0.5], 55],
  }[view] || null;
  cam.position.set(...v[0]); cam.lookAt(...v[1]); cam.fov = v[2];
}
cam.updateProjectionMatrix();

function render(time) {
  kala.userData.update(time, pose);
  attic && attic.userData.update(time);
  renderer.render(scene, cam);
}
window.__render = render;
render(t);
window.__done = true;
