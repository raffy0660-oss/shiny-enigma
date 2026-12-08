// Beringin (Ficus benghalensis) hero Part 1 ep4 "Berburu Harta Karun".
//   const { group, update, info } = await buildBeringin({ height: 9, wind: 1 });
//   scene.add(group); update(t);   // t detik, fungsi murni waktu (aman untuk render paralel)
// Model: web/lo/beringin.glb (Tripo, ±140k segitiga, 2 tekstur jpeg 1024, matte).
// Depan = +z, pivot di tanah (y=0, di tengah jejak akar), tinggi akhir = opts.height (default 9 m, keputusan Irav),
// tajuk ±18-20 m. Ayunan angin: vertex shader tanpa rig, bobot dari tinggi dan jarak ke poros batang
// (tajuk bergetar halus, ujung akar gantung berayun), semua dari fungsi t, frekuensi < 1 Hz
// (aman dari batas Nyquist 24 fps).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const clamp01 = (v) => Math.max(0, Math.min(1, v));

export async function buildBeringin(opts = {}) {
  const { height = 9, wind = 1, url = './lo/beringin.glb', tint = '#ffffff', shadows = true, yaw = 0, sink = 0.025, lift = 1 } = opts;
  const gltf = await new GLTFLoader().loadAsync(url);
  const model = gltf.scene;

  // ukur di unit asli
  const box0 = new THREE.Box3().setFromObject(model);
  const sz0 = box0.getSize(new THREE.Vector3());
  const s = height / (sz0.y * (1 - sink));   // sink: ujung akar gantung terpanjang terbenam (tanah memotongnya)
  // pusatkan x/z pada tengah kotak batas, dasar akar di y=0
  const cx = (box0.min.x + box0.max.x) / 2, cz = (box0.min.z + box0.max.z) / 2;
  const yMin = box0.min.y, hUnit = sz0.y;

  const uT = { value: 0 }, uA = { value: wind };
  const mats = new Set();
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = shadows; o.receiveShadow = shadows;
    const m = o.material;
    // matte: tanpa metal, roughness tinggi, tanpa env yang berlebihan
    m.metalness = 0; m.roughness = Math.max(m.roughness ?? 1, 0.92); m.metalnessMap = null; m.roughnessMap = null;
    m.envMapIntensity = 0.6; m.color.set(tint);
    m.emissive.set('#2b2234'); m.emissiveIntensity = 0.5 * lift;   // lantai gelap lavender: tidak ada hitam mati di bawah tajuk
    if (m.normalScale) m.normalScale.set(0.8, 0.8);
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = uT; sh.uniforms.uA = uA;
      sh.uniforms.uY0 = { value: yMin }; sh.uniforms.uH = { value: hUnit };
      sh.uniforms.uC = { value: new THREE.Vector2(cx, cz) };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uT,uA,uY0,uH;uniform vec2 uC;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          float h = clamp((position.y - uY0) / uH, 0.0, 1.0);
          vec2 d = position.xz - uC; float r = length(d);
          float crown = smoothstep(0.40, 0.95, h) * smoothstep(0.10, 0.40, r);   // tajuk, makin ke tepi makin bergerak
          float root = (1.0 - smoothstep(0.0, 0.55, h)) * smoothstep(0.12, 0.38, r) * 0.6; // akar gantung di bawah tajuk
          float w = (crown + root) * uA;
          float ph = position.x * 9.0 + position.z * 7.0;
          float gx = sin(uT * 0.9 + ph) * 0.6 + sin(uT * 0.5 + ph * 0.6 + 1.7) * 0.4;
          float gz = sin(uT * 0.7 + ph * 1.3 + 2.1) * 0.6 + sin(uT * 0.4 + ph * 0.4) * 0.4;
          transformed.x += gx * w * 0.0045;
          transformed.z += gz * w * 0.0045;
          transformed.y += sin(uT * 1.1 + ph) * w * 0.0012;
        }`);
    };
    m.customProgramCacheKey = () => 'beringin_wind';
    mats.add(m);
  });

  const inner = new THREE.Group();
  inner.add(model);
  model.position.set(-cx, -yMin - sink * hUnit, -cz);
  inner.scale.setScalar(s);
  inner.rotation.y = yaw;
  const group = new THREE.Group(); group.name = 'beringin'; group.add(inner);

  const info = {
    scale: s, height, crownWidth: Math.max(sz0.x, sz0.z) * s,
    sizeM: new THREE.Vector3(sz0.x * s, sz0.y * s, sz0.z * s), sinkM: sink * hUnit * s,
    // titik bantu untuk set: pangkal batang (pusat tapak) dan jari-jari akar menonjol kasar
    trunkBase: new THREE.Vector3(0, 0, 0),
  };
  const update = (t) => { uT.value = t; uA.value = wind; };
  update(0);
  return { group, update, info };
}
