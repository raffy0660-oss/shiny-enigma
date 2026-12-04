<!doctype html>
<html><head><meta charset="utf-8">
<style>@font-face{font-family:M;src:url(Montserrat-900.ttf)}@font-face{font-family:O;src:url(Oswald.ttf)}html,body{margin:0;background:#000}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js","three/addons/":"./node_modules/three/examples/jsm/"}}</script>
</head><body>
<script type="module">
import * as THREE from 'three';
import { loadChar, loadMotor, resetPose, aim, ik, wpos, makeSource, clipPose } from './jrig.js';
import { buildGajeLu } from './gajelu.js';
import { upgradeTripo } from './gjtripo.js';
import { makeCuller } from './cull.js';
import { buildHeroHouse, buildBudiHouse } from './gjhouse.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 720), H = +(Q.get('h') || 1280);
await document.fonts.load('900 40px M').catch(() => {}); await document.fonts.load('700 40px O').catch(() => {});
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(new THREE.Color('#f0c79f'), 22, 95);       // warm afternoon haze
const cam = new THREE.PerspectiveCamera(40, W / H, 0.03, 150);
const WORLD = buildGajeLu(scene, renderer); window.WORLD = WORLD; window.SWAPPED = await upgradeTripo(WORLD);
window.__R = { renderer, scene, get composer() { return composer; } };
const HERO = {};
if (globalThis.HERO_SLOTS && globalThis.HERO_SLOTS.satria) { const g = globalThis.HERO_SLOTS.satria; for (const c of g.children) c.visible = false; g.visible = true;
  const H = buildHeroHouse({ w: 9.8, d: 8, h: 2.9, wall: '#f2c766', roof: '#b64a28', trim: '#c8582a', pillar: '#f0b93a' }); g.add(H.group); g.updateMatrixWorld(true); HERO.satria = H; }
if (globalThis.HERO_SLOTS && globalThis.HERO_SLOTS.budi) { const g = globalThis.HERO_SLOTS.budi; for (const c of g.children) c.visible = false; g.visible = true;
  const H = buildBudiHouse(); H.group.scale.setScalar(1.1); H.group.position.set(-0.3, 0, 0.4); g.add(H.group); g.updateMatrixWorld(true); HERO.budi = H; }   // same plot as the Tripo version, door at a human scale
window.HERO = HERO;
const STATIC_ROOTS = scene.children.slice();   // the kampung itself; anything added later (cast, bikes, props) is dynamic
// ================= POST: bloom + whip blur + grade/vignette/grain =================
const composer = new EffectComposer(renderer);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
const ao = new GTAOPass(scene, cam, W, H); ao.blendIntensity = 0.9; ao.updateGtaoMaterial({ radius: 0.3, distanceExponent: 1.5, thickness: 1.0, scale: 1.0, samples: 16 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 8, rings: 2, samples: 16 }); if (Q.get('ao') !== '0') composer.addPass(ao);
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.2, 0.5, 0.88));
const whip = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, amt: { value: 0 }, dir: { value: new THREE.Vector2(1, 0) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float amt; uniform vec2 dir; varying vec2 vUv;
    void main(){ if (amt < 0.001) { gl_FragColor = texture2D(tDiffuse, vUv); return; }
      vec4 c = vec4(0.); for (int i = 0; i < 16; i++) { float f = float(i) / 15. - .5; c += texture2D(tDiffuse, vUv + dir * f * amt); } gl_FragColor = c / 16.; }`,
});
const dof = new BokehPass(scene, cam, { focus: 3.0, aperture: 0.0, maxblur: 0.008 }); composer.addPass(dof);
composer.addPass(whip);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, flash: { value: 0 }, bw: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, flash, bw; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      float l = dot(c, vec3(.299,.587,.114));
      c = mix(c, c * vec3(.9,.9,1.12), smoothstep(.5, 0., l) * .5);        // lavender shadows
      c = mix(c, c * vec3(1.05,1.0,.92), smoothstep(.35, 1., l) * .4);     // creamy highlights
      c *= vec3(1.06, 1.0, .9);                                            // warm golden-hour overall
      c = mix(vec3(l), c, 1.25);                                           // livelier colour (reference saturation)
      c = vec3(.065, .055, .07) + c * (vec3(.95) - vec3(.065, .055, .07));  // lifted blacks, soft whites (still matte, a bit more punch)
      vec2 q = vUv - .5; q.x *= .75; c *= 1. - smoothstep(.38, .85, length(q)) * .42;   // vignette
      { float g = dot(c, vec3(.3,.59,.11)); vec3 m = vec3(g) * vec3(1.02, 1.0, .96); m = (m - .5) * 1.12 + .5;   // flashback: warm-neutral black & white, a touch more contrast
        vec2 q2 = vUv - .5; q2.x *= .75; m *= 1. - smoothstep(.3, .8, length(q2)) * .35; c = mix(c, m, bw); }
      c += flash;
      gl_FragColor = vec4(c, 1.); }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());
if (Q.get('outline') === '1') { const { installOutline } = await import('./gjoutline.js'); window.OUTLINE = installOutline({ renderer, scene, cam, composer, ao, dof, W, H, Q }); }   // outline hitam (default MATI; lihat gjoutline.js)
if (Q.get('fastaux') === '1') for (const q of [ao, dof]) { const o = q.render.bind(q); q.render = (r, ...a) => { const sa = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; o(r, ...a); r.shadowMap.autoUpdate = sa; }; }   // opsional: pass bantu GTAO/Bokeh tidak merender ulang shadow map (piksel identik, -0,6 s/frame di 1080x1920 p1)


