// =====================================================================================================================
// Ep2: "tampilan produksi" untuk halaman uji aset. Menyalin resep pasca-render Ep1 (_head5.js + _tk_a.js, TUNE mode kabut):
// ACES exposure 0,74 -> GTAO -> bloom sempit -> grade (bayangan = cahaya biru-lavender, hitam terangkat, vinyet) -> OutputPass,
// cahaya: matahari oranye lembut + hemisphere biru-lavender + rim dingin dari belakang, kabut hangat, langit pastel.
// Supaya aset dinilai di bawah cahaya yang sama dengan episode, bukan di panggung polos. Deterministik.
//   const L = await setupLook(ctx, { outline: false })  ->  { composer, scene, render(cam), sun, rim, hemi, sky, ground, setMood(o) }
// =====================================================================================================================
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { cvs, ctex, vnoise, fbm, pixCanvas, hexRGB } from './gjtk_core.js';

export const TUNE = { ex: 0.74, sun: 0.85, sunCol: '#ffd9b0', hemi: 1.15, hemiSky: '#b8c6ff', hemiGnd: '#a8927a', fog: '#dcd6d8', fogNear: 24, fogFar: 110, rim: 0.5, rimCol: '#a9b4ff',
  shA: 0.05, shR: 0.45, shG: 0.52, shB: 0.75, shMulR: 0.95, shMulG: 1.0, shMulB: 1.07, shMulW: 0.35, sat: 0.55, satHi: 0.8, knee: 0.72, kneeS: 0.8, cream: 0.4,
  liftR: 0.012, liftG: 0.015, liftB: 0.027, gainR: 0.90, gainG: 0.89, gainB: 0.87, warmR: 1.03, warmG: 1.0, warmB: 0.95, coolR: 0.94, coolG: 0.98, coolB: 1.06, vig: 0.14,
  bloom: 0.07, bloomR: 0.3, bloomT: 1.0 };

const GRADE_FS = `uniform sampler2D tDiffuse; uniform vec4 uShMul; uniform vec3 uSh, uLift, uGain, uWarm; uniform float uShA, uSat, uSatHi, uKnee, uKS, uCream, uVig; varying vec2 vUv;
  void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
    float l = dot(c, vec3(.299,.587,.114));
    float sh = 1. - smoothstep(0., .55, l);
    c = mix(c, c * uShMul.rgb, sh * uShMul.w * 2.);
    c += uSh * sh * sh * uShA;
    float wm = clamp((c.r - c.b) / max(max(c.r, c.g), .001), 0., 1.);
    c = mix(vec3(l), c, 1. + (mix(2.5, 1.3, wm) - 1.) * uSat * (1. - smoothstep(.5, .85, l) * uSatHi));
    { vec3 hi = max(c - uKnee, 0.); c = min(c, vec3(uKnee)) + hi / (1. + hi * uKS); }
    c = mix(c, c * vec3(1.03,1.0,.96), smoothstep(.35, 1., l) * uCream);
    c *= uWarm;
    c = uLift + c * (uGain - uLift);
    vec2 q = vUv - .5; q.x *= .75; c *= 1. - smoothstep(.45, .95, length(q)) * uVig;
    gl_FragColor = vec4(c, 1.); }`;

export async function setupLook(ctx, { outline = false, ao = true, fog = true, skyTop = '#8fa9e6', skyMid = '#dccfc6', skyLow = '#f3dcc3', groundColor = '#b9b48e', size = 14 } = {}) {
  const { r, W, H, Q } = ctx; const T = { ...TUNE };
  for (const k of Object.keys(T)) if (typeof T[k] === 'number' && Q.get(k) !== null) T[k] = +Q.get(k);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = T.ex; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); ctx.scene = scene;
  if (fog) scene.fog = new THREE.Fog(new THREE.Color(T.fog), T.fogNear, T.fogFar);
  // langit pastel (bola gradien, tidak masuk G-buffer)
  const skyM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(skyTop) }, mid: { value: new THREE.Color(skyMid) }, low: { value: new THREE.Color(skyLow) } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; uniform vec3 top, mid, low; void main(){ float h = p.y; vec3 c = mix(low, mid, smoothstep(-.05, .25, h)); c = mix(c, top, smoothstep(.2, .85, h)); gl_FragColor = vec4(c, 1.); }' });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 24), skyM); sky.userData.noOutline = true; scene.add(sky);
  // tanah: pastel dengan bintik halus + jalan
  const gc = cvs(512, 512, (g, w, h) => { const [br, bg, bb] = hexRGB(groundColor), n = vnoise(21); const im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = 0.9 + fbm(n, x * 0.02, y * 0.02, 4) * 0.22 + (n(x * 0.6, y * 0.6) - 0.5) * 0.06, i = (y * w + x) * 4; im.data[i] = br * k; im.data[i + 1] = bg * k; im.data[i + 2] = bb * k; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: ctex(gc, { rx: 24, ry: 24 }), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // cahaya
  const hemi = new THREE.HemisphereLight(T.hemiSky, T.hemiGnd, T.hemi * 0.95); scene.add(hemi);
  const sun = new THREE.DirectionalLight(T.sunCol, 3.0 * T.sun); sun.position.set(-9, 12, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 70 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(T.rimCol, T.rim * 1.6); rim.castShadow = false; rim.position.set(6, 6, -10); scene.add(rim);
  { const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec3 p; void main(){ vec3 c = mix(vec3(.55,.5,.5), vec3(.62,.7,.95), smoothstep(-.3,.9,p.y)); c += vec3(1.,.82,.6) * pow(max(dot(p, normalize(vec3(-.5,.6,.6))),0.),12.)*1.6; gl_FragColor = vec4(c,1.); }' }))); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(es, 0.03).texture; scene.environmentIntensity = 0.7; pm.dispose(); }
  // pasca-render
  const cam0 = new THREE.PerspectiveCamera(40, W / H, 0.03, 400);
  const composer = new EffectComposer(r); composer.setSize(W, H); const rp = new RenderPass(scene, cam0); composer.addPass(rp);
  let aoP = null; if (ao && Q.get('ao') !== '0') { aoP = new GTAOPass(scene, cam0, W, H); aoP.blendIntensity = 0.6; aoP.updateGtaoMaterial({ radius: 0.18, distanceExponent: 1.5, thickness: 0.6, scale: 1.0, samples: 24 }); aoP.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 12, rings: 3, samples: 24 }); composer.addPass(aoP);
    // GTAO bawaan memasukkan sprite/benda transparan ke G-buffer sebagai bidang padat -> kotak gelap keras (uap, kaca, api). Sembunyikan dari pass AO.
    aoP._overrideVisibility = function () { const cache = this._visibilityCache; this.scene.traverse((o) => { const m = o.material, tr = o.isSprite || o.isPoints || o.isLine || o.isLine2 || (m && !Array.isArray(m) && m.transparent && m.depthWrite === false); if (tr && o.visible) { o.visible = false; cache.push(o); } }); }; }
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), T.bloom, T.bloomR, T.bloomT); composer.addPass(bloom);
  const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uShMul: { value: new THREE.Vector4(T.shMulR, T.shMulG, T.shMulB, T.shMulW) }, uSh: { value: new THREE.Vector3(T.shR, T.shG, T.shB) }, uLift: { value: new THREE.Vector3(T.liftR, T.liftG, T.liftB) }, uGain: { value: new THREE.Vector3(T.gainR, T.gainG, T.gainB) }, uWarm: { value: new THREE.Vector3(T.warmR, T.warmG, T.warmB) },
      uShA: { value: T.shA }, uSat: { value: T.sat }, uSatHi: { value: T.satHi }, uKnee: { value: T.knee }, uKS: { value: T.kneeS }, uCream: { value: T.cream }, uVig: { value: T.vig } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: GRADE_FS });
  composer.addPass(grade); composer.addPass(new OutputPass());
  let OL = null; if (outline || Q.get('outline') === '1') { const { installOutline } = await import('./gjoutline.js'); OL = installOutline({ renderer: r, scene, cam: cam0, composer, ao: aoP, dof: null, W, H, Q }); }
  ctx.doGrade = false;
  const api = { composer, scene, sun, rim, hemi, sky, ground, grade, bloom, ao: aoP, T, OL,
    // pasang kamera dan render satu frame ke r.domElement; rim mengikuti kamera (dari belakang subjek)
    render(cam, tgt = null) { cam.aspect = W / H; cam.updateProjectionMatrix(); rp.camera = cam; if (aoP) aoP.camera = cam; if (OL && OL.setCamera) OL.setCamera(cam);
      if (tgt) { const d = new THREE.Vector3().subVectors(tgt, cam.position).setY(0).normalize(), sd = new THREE.Vector3(-d.z, 0, d.x); rim.position.copy(tgt).addScaledVector(d, 7).addScaledVector(sd, 2.2).add(new THREE.Vector3(0, 4.5, 0)); rim.target.position.copy(tgt); rim.target.updateMatrixWorld(); }
      composer.render(); },
    setMood(o = {}) { if (o.ex !== undefined) r.toneMappingExposure = o.ex; if (o.sun !== undefined) sun.intensity = 3.0 * o.sun; if (o.hemi !== undefined) hemi.intensity = o.hemi * 0.95; if (o.fog !== undefined && scene.fog) scene.fog.color.set(o.fog); } };
  ctx.look = api; return api;
}

// Lingkungan studio kontras tinggi untuk chrome/kristal (softbox putih + pita gelap + lantai), supaya logam terlihat berkilau, bukan abu-abu kusam.
export function studioEnv(r) {
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 p; float box(vec3 d, vec3 c, float w, float h){ vec3 q = normalize(d); float a = dot(q, normalize(c)); vec3 t = normalize(cross(vec3(0.,1.,0.), c)); vec3 u = cross(normalize(c), t); float x = dot(q, t), y = dot(q, u); return step(0.3, a) * smoothstep(w, w*0.85, abs(x/a)) * smoothstep(h, h*0.85, abs(y/a)); }
      void main(){ vec3 c = mix(vec3(.08,.09,.12), vec3(.55,.62,.78), smoothstep(-.2,.9,p.y)); c = mix(c, vec3(.18,.17,.2), smoothstep(0., -.5, p.y));
        c += vec3(1.,.97,.92) * box(p, vec3(-.7,.5,.6), .55, .35) * 3.2; c += vec3(.9,.95,1.) * box(p, vec3(.8,.3,.5), .4, .5) * 2.6; c += vec3(1.) * box(p, vec3(0.,1.,.15), .6, .5) * 2.2; c += vec3(1.,.85,.6) * box(p, vec3(.1,.15,-.9), .5, .25) * 2.0;
        c *= 1.0 - .55 * step(.0, sin(p.x * 9.) * sin(p.z * 7.)) * smoothstep(-.1, .4, p.y) * .4; gl_FragColor = vec4(c, 1.); }` }))); const pm = new THREE.PMREMGenerator(r); const t = pm.fromScene(es, 0.0).texture; pm.dispose(); return t;
}
