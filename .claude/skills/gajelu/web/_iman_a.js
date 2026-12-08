<!doctype html>
<html><head><meta charset="utf-8">
<style>@font-face{font-family:M;src:url(Montserrat-900.ttf)}@font-face{font-family:O;src:url(Oswald.ttf)}html,body{margin:0;background:#000}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js","three/addons/":"./node_modules/three/examples/jsm/"}}</script>
</head><body>
<script type="module">
// ================= FILM "TIGA UNSUR DALAM SATU CAHAYA" (16:9 1920x1080, 24 fps) - panggung: render, kelas, pemeran, grade =================
// Build: bash scripts/build_iman.sh  =  _iman_a.js (panggung) + _iman_b.js (kerangka: waktu, kamera, caption, helper) + iman/common.js (blocking + koreografi) + iman/sNN.js + _iman_z.js (frame loop, QA)
// Waktu: t = detik VIDEO, mulai 0 di kata VO 'Pagi itu' (intro 15,5 s terpisah). VO + JEDA: t_video = t_vo + jeda sebelumnya (lihat JEDA di _iman_b.js, docs/IMAN_ANALISA.md 'Jeda').
import * as THREE from 'three';
import { loadMotions, resetPose, aim, ik, wpos, clipPose, FACES } from './jrig.js';
import { IMAN, IMAN_NAMES, loadIman, actAt, headNod, headShake, rotW } from './gjiman.js';
import { holdProp, releaseProp, applyCurl, holdTwo, pointAt, GRIP_PRESETS } from './gjgrip.js';
import { reachPalm, reachWeighted, resetStretch, buildCollider, palmFrame, gripCurl, lookAtPoint, leanSpine, orientPalm } from './gjinteract.js';
import * as SCH from './gjschool.js';
import { nameTag, loadNameTagFonts } from './gjnametag.js';
import * as GC from './gjcam.js';
import { applyCamera } from './camtrack.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
await document.fonts.load('900 40px M').catch(() => {}); await document.fonts.load('700 40px O').catch(() => {});
await SCH.ensureSchoolFonts(); await loadNameTagFonts();
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.78;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#c9ced8');
const cam = new THREE.PerspectiveCamera(35, W / H, 0.03, 400);
{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'varying vec3 p; void main(){ float h = p.y; vec3 c = mix(vec3(.62,.58,.55), vec3(.85,.86,.9), smoothstep(-.3, .3, h)); c = mix(c, vec3(.72,.78,.92), smoothstep(.2, .9, h)); gl_FragColor = vec4(c, 1.); }' })));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; scene.environmentIntensity = 0.45; pm.dispose(); }

// ---------------- set: kelas di titik asal (lantai y=0, papan tulis di z=-3.6, jendela kiri x=-4), eksterior ditaruh supaya jendela kelas = jendela facade ----------------
const cls = SCH.buildClassroom(); scene.add(cls.group);
const MK = SCH.buildMaket({ state: 0 }); cls.putMaket(MK);
cls.chairs.forEach((c) => { c.visible = false; });                                              // siswa berdiri: kursi meja utama disingkirkan (sisi dekat kamera kosong)
{ const td = cls.teacherDesk; td.children.forEach((c) => { if (c.position.y > 0.79 && c.position.y < 0.9 && Math.abs(c.position.x + 0.55) > 0.05) c.visible = false; }); }          // buku + buku tulis di meja guru disingkirkan (maket diletakkan di sini)
const BEAM = new THREE.SpotLight('#ffd9a8', 0, 16, 0.17, 1, 2); BEAM.position.set(-3.7, 2.7, -0.3); BEAM.target.position.set(2.4, 0.9, -2.75); scene.add(BEAM, BEAM.target);   // sinar matahari lembut dari jendela kiri (ending)
const ext = SCH.buildSchoolExterior(); scene.add(ext.group);
{ const slotM = new THREE.Matrix4().compose(V3(0, 0, -4.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), V3(1, 1, 1)); ext.group.matrixAutoUpdate = false; ext.group.matrix.copy(slotM).invert(); ext.group.matrixWorldNeedsUpdate = true; ext.group.updateMatrixWorld(true); }
const EXT = (p) => ext.group.localToWorld(p.clone ? p.clone() : V3(...p));                       // titik dari bingkai eksterior ke dunia
const TL = SCH.buildTools(); for (const k of ['glue', 'cardboard', 'scissors', 'eraser', 'cloth']) scene.add(TL[k].group);
const BIN = (() => { const G = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#6f8fa6', roughness: 0.8 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.13, 16, 1, true), Object.assign(m, { side: THREE.DoubleSide })); b.position.y = 0.065; b.castShadow = b.receiveShadow = true; G.add(b);
  const bot = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshStandardMaterial({ color: '#4d6578', roughness: 0.9 })); bot.rotation.x = -Math.PI / 2; bot.position.y = 0.004; G.add(bot); scene.add(G); return G; })();
const CUTPIECE = TL.cardboard.group.clone(true); scene.add(CUTPIECE); const SCRAP = TL.cardboard.group.clone(true); scene.add(SCRAP); SCRAP.scale.set(0.12, 1, 0.12);
const EXTCAM = { position: V3() };

// ---------------- post: bloom + bokeh + grade (resep ep4: lantai terangkat sedikit, saturasi di nada tengah, bayangan biru-lavender, glow sempit) ----------------
const composer = new EffectComposer(renderer); composer.setSize(W, H); composer.addPass(new RenderPass(scene, cam));
const ao = new GTAOPass(scene, cam, W, H); ao.blendIntensity = 0.6; ao.updateGtaoMaterial({ radius: 0.18, distanceExponent: 1.5, thickness: 0.6, scale: 1.0, samples: 16 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, rings: 2, samples: 16 }); if (Q.get('ao') !== '0') composer.addPass(ao);
const BLOOM = new UnrealBloomPass(new THREE.Vector2(W, H), 0.07, 0.3, 1.0); composer.addPass(BLOOM);
const dof = new BokehPass(scene, cam, { focus: 3.0, aperture: 0.0, maxblur: 0.006 }); composer.addPass(dof);
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, flash: { value: 0 }, fade: { value: 0 }, uSh: { value: new THREE.Vector3() }, uShA: { value: 0 }, uSat: { value: 0.5 }, uSatHi: { value: 0.8 }, uShMul: { value: new THREE.Vector4(.95, 1, 1.07, .35) }, uKnee: { value: 0.5 }, uKS: { value: 1 }, uCream: { value: 0.4 }, uLift: { value: new THREE.Vector3() }, uGain: { value: new THREE.Vector3() }, uWarm: { value: new THREE.Vector3(1, 1, 1) }, uVig: { value: 0.12 }, uCon: { value: 1.0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float flash, fade; uniform vec4 uShMul; uniform vec3 uSh, uLift, uGain, uWarm; uniform float uShA, uSat, uSatHi, uKnee, uKS, uCream, uVig, uCon; varying vec2 vUv;
  void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(.299,.587,.114)); float sh = 1. - smoothstep(0., .55, l);
    c = mix(c, c * uShMul.rgb, sh * uShMul.w * 2.); c += uSh * sh * sh * uShA;
    float wm = clamp((c.r - c.b) / max(max(c.r, c.g), .001), 0., 1.); c = mix(vec3(l), c, 1. + (mix(2.5, 1.3, wm) - 1.) * uSat * (1. - smoothstep(.5, .85, l) * uSatHi));
    { vec3 hi = max(c - uKnee, 0.); c = min(c, vec3(uKnee)) + hi / (1. + hi * uKS); }
    c = mix(c, c * vec3(1.03, 1.0, .96), smoothstep(.35, 1., l) * uCream); c *= uWarm; c = (c - .42) * uCon + .42; c = uLift + max(c, 0.) * (uGain - uLift);
    vec2 q = vUv - .5; q.x *= .75; c *= 1. - smoothstep(.45, .95, length(q)) * uVig; c += flash; c *= 1. - fade; gl_FragColor = vec4(c, 1.); }` });
composer.addPass(grade); composer.addPass(new OutputPass());
// TUNE: seluruh resep grade (bisa diganti lewat query ?sat=0.7&ex=0.8 ...). Cahaya per waktu datang dari SCH.lightAt(u) (progres dingin -> hangat).
const TUNE = globalThis.TUNE = { exK: 1.12, con: 1.13, warmK: 0.25, sat: 0.4, satHi: 0.8, knee: 0.72, kneeS: 0.8, cream: 0.4, liftR: 0.014, liftG: 0.014, liftB: 0.03, gainR: 0.9, gainG: 0.88, gainB: 0.86, shA: 0.08, shR: 0.45, shG: 0.52, shB: 0.75, shMulR: 0.95, shMulG: 1.0, shMulB: 1.07, shMulW: 0.35, vig: 0.12, bloom: 0.07, warmR: 1.0, warmG: 1.0, warmB: 1.0 };
for (const k of Object.keys(TUNE)) if (Q.get(k) !== null) TUNE[k] = +Q.get(k);

// ---------------- pemeran ----------------
const M = await loadMotions();
const CHARS = {}; for (const n of IMAN_NAMES) CHARS[n] = await loadIman(n);
const NAMES = IMAN_NAMES.slice();                         // arip erlangga asadun rafi aqifu butuha
const STUDENTS = NAMES.filter((n) => n !== 'butuha');
for (const n of NAMES) { const C = CHARS[n]; scene.add(C.root); scene.add(C.blob); C.root.visible = C.blob.visible = false; C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true); buildCollider(C);
  const hip = wpos(C, 'Hip'), sh = wpos(C, 'L_Upperarm'), el = wpos(C, 'L_Forearm'), ha = wpos(C, 'L_Hand'); C.hipY = hip.y; C.armL = sh.distanceTo(el) + el.distanceTo(ha); C.footY = wpos(C, 'L_Foot').y; }
const CAST = NAMES.map((n) => CHARS[n]);
if (/[?&]solid=1/.test(location.search)) { const { SOLID } = await import('./gjsolid.js'); globalThis.SOLID = SOLID; }      // ?solid=1: gjsolid.js, default MATI
const NAME_OF = new Map(NAMES.map((n) => [CHARS[n], n]));
const tagScene = new THREE.Scene();

// ---------------- data audio ----------------
const VW = await (await fetch('audio_iman/vo_words.json')).json();             // [mulai, selesai, kata] (detik VO)
const SPK = await (await fetch('audio_iman/vo_spk.json')).json();              // [mulai, selesai, PEMBICARA] (detik VO)
const VOENV = await (await fetch('audio_iman/vo_env.json')).json();
const env = (tv) => { const i = Math.max(0, Math.min(VOENV.env.length - 1, tv * VOENV.fps)), a = Math.floor(i), f = i - a; return VOENV.env[a] * (1 - f) + (VOENV.env[Math.min(a + 1, VOENV.env.length - 1)] || 0) * f; };
