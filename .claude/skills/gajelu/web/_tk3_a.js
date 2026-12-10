// ===== EP2 "VIRAL BANGET" (fork _tk_a.js, 8 Des 2026): + Tuan Buas + Koh Wilim =====
// ===== (asal) EP1 "DUA PENONTON" (Kampung GajeLu - Misi Jadi Terkenal): stage = cast + TUNE + grade (fork _ep4_a.js; set ep4 dibuang, set ep1 di tk/sets.js) =====


// ================= EPISODE 4 "BERBURU HARTA KARUN" - stage: cast, sets, props, TUNE (calm Kacaurus light) =================
// Build: scripts/build_ep4.sh <part> [NN]  =  _head5.js (+EP4 globals) + _ep4_a.js + acting helpers (_main20_a.js) + _ep4_b.js + ep4/pN_sNN.js + _ep4_z.js
// Irav 2 Des: the ep3 light is TOO bright and not calm enough -> ep4 does NOT start from ep3's TUNE. Reference = Kacaurus itself: shadows are BLUE LIGHT (not grey/black),
// warm orange bright-but-calm. Everything tunable lives in ONE object, TUNE (query ?ex=0.7&shA=0.6 ... overrides any number, window.TUNE can be edited live):
// the cinematographer re-tunes it from docs/BRIEF_ANALIS/resep-cahaya-ep4.md when that exists. Scenes may give a preset: scn({ light: { ex: 0.6 } }).
// Places: interior Satria (buildLiving) at x=300; beringin diorama at x=-300 (own ground + sky); the rest is the real kampung (Gang Mawar z=-16.8, Jl. Jagang Raya x=0).
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PART = globalThis.PART || 1;
const B = (C, n) => C.bones[n];
const donor = { donor: 'satria', srcRotY: -Math.PI / 2 };
const EP2 = false;
ao.blendIntensity = 0.6; ao.updateGtaoMaterial({ radius: 0.18, distanceExponent: 1.5, thickness: 0.6, scale: 1.0, samples: 24 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 12, rings: 3, samples: 24 });
ao._overrideVisibility = function () { const cache = this._visibilityCache; this.scene.traverse((o) => { const m = o.material, tr = o.isSprite || o.isPoints || o.isLine || (m && !Array.isArray(m) && m.transparent && m.depthWrite === false); if (tr && o.visible) { o.visible = false; cache.push(o); } }); };      // EP2: uap/debu/api/hujan tidak masuk G-buffer AO (kotak gelap)
dof.uniforms.maxblur.value = 0.0045;
globalThis.AO_REF = ao; globalThis.DOF_REF = dof;      // dipakai gjforest.applyForestGrade untuk ?look=k2 (kepekatan AO lebih ringan); default tidak mengubah apa pun

// ---------------- TUNE: the whole light + grade recipe of ep4 (defaults = calm Kacaurus; analyst recipe overrides these numbers) ----------------
const TD = {   // defaults = "ep4 awal" table of docs/BRIEF_ANALIS/resep-cahaya-ep4.md (analyst, 2 Des): untested guesses, tune with stills + scripts/ukur_cahaya.py
  ex: 0.74,                       // exposure
  sun: 0.85, sunCol: '#ffd9b0',   // outdoor sun: intensity x (WORLD.sun 3.5) and colour (soft orange)
  hemi: 1.15, hemiSky: '#c6d0f2', hemiGnd: '#a8927a',   // sky fill blue-lavender = the "blue light" that fills the shadows (key:fill ~ 1:0.5)
  fog: '#dcd6d8', fogNear: 24, fogFar: 110,
  rim: 0.5, rimCol: '#a9b4ff',    // cool rim directional behind the subject (accent only)
  rk: 0.15, rimBody: '#c9d4ff', cb: 1.2, cr: 0.5,   // body shader: thin cool fresnel rim (rk), bluish underside (cb) and edge (cr)
  clothRough: 0.75, clothEnv: 0.5,                  // matte cloth (Kacaurus is matte; ep3's glossy shirts blew out)
  shA: 0.035, shR: 0.45, shG: 0.52, shB: 0.7,       // small additive neutral-cool fill in the darkest parts (the hemisphere does the real work)
  shMulR: 0.97, shMulG: 1.0, shMulB: 1.04, shMulW: 0.22,   // shadow tint multiply: green is NOT lowered (that made ep3 magenta)
  sat: 0.6, satHi: 0.8,          // mid-tone/shadow saturation boost, reduced in the highlights by satHi (so orange highlights do not glare)
  knee: 0.72, kneeS: 0.8,         // soft shoulder for highlights
  cream: 0.4,
  liftR: 0.01, liftG: 0.012, liftB: 0.024, gainR: 0.94, gainG: 0.93, gainB: 0.9,   // blacks lifted only a little (floor p2 ~0.21), soft whites
  warmR: 1.03, warmG: 1.0, warmB: 0.95, coolR: 0.94, coolG: 0.98, coolB: 1.06,
  vig: 0.1,
  bloom: 0.07, bloomR: 0.3, bloomT: 1.0,            // narrow glow (<= 16 px)
  inSat: 0.62, inWarmR: 1.0, inWarmG: 1.0, inWarmB: 1.0, inSun: 2.0, inSunCol: '#ffd9a8', inHemi: 0.55, inLamp: 1.0,   // interior: sun through the window, ambient, lamps multiplier
};
// FOG (Irav 6 Des: 'bagusan ada fog'): default = grade berkabut lama (lift/gain/bayangan lavender); ?fog=0 = grade bersih
const FOGMODE = globalThis.FOGMODE = Q.get('fog') !== '0';
if (FOGMODE) Object.assign(TD, { liftR: 0.012, liftG: 0.015, liftB: 0.027, gainR: 0.90, gainG: 0.89, gainB: 0.87, shA: 0.05, shR: 0.45, shG: 0.52, shB: 0.75, shMulR: 0.95, shMulG: 1.0, shMulB: 1.07, shMulW: 0.35, sat: 0.55, vig: 0.14, inSat: 0.28, hemiSky: '#b8c6ff' });
const TUNE = globalThis.TUNE = TD; for (const k of Object.keys(TD)) if (typeof TD[k] === 'number' && Q.get(k) !== null) TD[k] = +Q.get(k);
for (const k of ['sunCol', 'hemiSky', 'hemiGnd', 'fog', 'rimCol', 'rimBody', 'inSunCol']) if (Q.get(k)) TD[k] = '#' + Q.get(k).replace('#', '');
const TUNE0 = { ...TD };

const { applyCamera, cameraAt } = await import('./camtrack.js');
const { loadMotions } = await import('./jrig.js');
const { buildLiving } = await import('./gjrooms.js');
const { prop: tripoProp } = await import('./gjtripo.js');
const { buildBeringin } = await import('./gjberingin.js');
const { cv: cvH, tex: texH, std: stdH, planks: planksH, mk: mkH, rbox: rboxH } = await import('./gjhouse.js');
const { reachPalm, reachWeighted, resetStretch, buildCollider, placeInPalm, gripCurl } = await import('./gjinteract.js');

// ---------------- cast ----------------
const sat = await loadChar('satria'), ucup = await loadChar('ucup', { ...donor, scale: 1.38 }), rey = await loadChar('reyhan', { rotY: -Math.PI / 2 }), adit = await loadChar('adit'), budi = await loadChar('budi', donor);
const mawar = await loadChar('mawar', { scale: 1.65 }), wati = await loadChar('wati', { ...donor, scale: 1.68 }), amba = wati;      // wati = IBU REYHAN (penanda penonton, S23); amba = alias (kode ep4)
globalThis.ARM_CUSTOM = { tuan_buas: { R: 0.088, sleeve: [0.40, 0.15, 0.58], skin: [0.91, 0.64, 0.49] }, koh_wilim: { R: 0.092, long: true, sleeve: [0.09, 0.09, 0.12] }, dr_trito: { R: 0.09, long: true, sleeve: [0.88, 0.90, 0.94], skin: [0.93, 0.72, 0.58], farK: 0.72, farY: 0.3, farLo: 0.5, cap: 1.12 }, perawat: { R: 0.075, sleeve: [0.95, 0.86, 0.90], skin: [0.96, 0.78, 0.66], farK: 0.8, farY: 0.2, farLo: 0.45, cap: 1.12 } };
const tuan = await loadChar('tuan_buas', { ...donor, scale: 1.92 }), koh = await loadChar('koh_wilim', { ...donor, scale: 1.66 });
const pakrt = await loadChar('pakrt', { ...donor, scale: 1.8 }), wowo = await loadChar('wowo', { scale: 1.95 });      // ekstra warga: seluruh tokoh model Irav ikut masuk frame
const dr = await loadChar('dr_trito', { ...donor, scale: 1.85 }), nurse = await loadChar('perawat', { ...donor, scale: 1.62 });      // Ep3: dokter + perawat (model smooth dari Irav, 10 Des)
{ const { addMouth } = await import('./gjtk_mouth.js'); addMouth(dr, { dy: 0.038 }); addMouth(nurse, { dy: 0.03 }); dr.noFace = nurse.noFace = true; }      // mulut bicara (elips + lidah) di tulang Head      // wajah sudah ada di tekstur model (smooth), tanpa kanvas wajah
const CAST = [sat, ucup, rey, adit, budi, mawar, wati, tuan, koh, pakrt, wowo, dr, nurse]; globalThis.CAST_REF = CAST;
const { installHands, setHand, setHandMix, handAnim, pinchPoint, tipWorld } = await import('./gjhand.js'); { globalThis.HAND_ANY = true; installHands(tuan); installHands(koh); installHands(dr); installHands(nurse); globalThis.HAND_ANY = false; }      // revisi Irav 8 Des: tangan Tuan Buas + Koh Wilim = tangan BULAT gaya animasi kita (buatan sendiri); sisa segitiga lengan/tangan model asli dibuang total (HAND_ANY)
for (const C of CAST) installHands(C);      // tangan voxel berjari (3 Des, gjhand.js); ?nohands=1 mematikan
{ const { installFeet } = await import('./gjfeet.js'); for (const C of CAST) installFeet(C); }      // kaki/sepatu voxel buatan sendiri (4 Des, gjfeet.js): default MATI, ?feet=1 menyalakan, ?nofeet=1 mematikan
{ const { installArms } = await import('./gjarms.js'); for (const C of CAST) installArms(C); }      // lengan kaku (4 Des, gjarms.js): default MATI, ?arms=rigid menyalakan (juga membatasi jangkauan = panjang asli), ?noarms=1 mematikan
if (/[?&]solid=1/.test(location.search)) { const { SOLID } = await import('./gjsolid.js'); globalThis.SOLID = SOLID; }      // ?solid=1: proksi tabrakan per frame (gjsolid.js), default MATI

for (const C of CAST) { scene.add(C.root); scene.add(C.blob); C.root.visible = C.blob.visible = false; }
const SRC = makeSource(sat);
const RIMU = [];          // live-tunable uniforms of the body shader
for (const C of CAST) C.root.traverse((o) => { if (!o.isMesh || !o.material) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { if (!m.isMeshStandardMaterial) continue;
  const shiny = C !== budi && C !== amba && C !== mawar; m.roughness = TUNE.clothRough; m.envMap = scene.environment; m.envMapIntensity = TUNE.clothEnv; (globalThis.ENVM = globalThis.ENVM || []).push(m);
  m.onBeforeCompile = (sh) => { const u = { rimColor: { value: new THREE.Color(TUNE.rimBody) }, rimK: { value: TUNE.rk }, rimP: { value: 2.3 }, coolB: { value: TUNE.cb }, coolR: { value: TUNE.cr } }; Object.assign(sh.uniforms, u); RIMU.push({ u, shiny });
    sh.fragmentShader = 'uniform vec3 rimColor; uniform float rimK; uniform float rimP; uniform float coolB; uniform float coolR;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), rimP);\n totalEmissiveRadiance += rimColor * rimF * rimK;\n vec3 nW = inverseTransformDirection(normalize(normal), viewMatrix); float dn = clamp(-nW.y * 0.8 + 0.2, 0.0, 1.0); float up = clamp(nW.y, 0.0, 1.0);\n totalEmissiveRadiance += diffuseColor.rgb * vec3(0.70, 0.80, 1.0) * (dn * dn * coolB + rimF * coolR) * (1.0 - 0.6 * up);'); };
  m.customProgramCacheKey = () => 'gajelu-rim3'; m.needsUpdate = true; } });
const MOTIONS = await loadMotions();

// ---------------- the grade (own copy: every number from TUNE; blue light in the shadows) ----------------
grade.uniforms.cool = { value: 0 };
Object.assign(grade.uniforms, { uSh: { value: new THREE.Vector3() }, uShA: { value: 0 }, uSat: { value: 0.5 }, uSatHi: { value: 0.8 }, uShMul: { value: new THREE.Vector4(.95,1,1.07,.35) }, uKnee: { value: 0.5 }, uKS: { value: 1 }, uCream: { value: 0.4 }, uLift: { value: new THREE.Vector3() }, uGain: { value: new THREE.Vector3() }, uWarm: { value: new THREE.Vector3() }, uCoolC: { value: new THREE.Vector3() }, uVig: { value: 0.16 } });
grade.material.fragmentShader = `uniform sampler2D tDiffuse; uniform float time, flash, bw, cool; uniform vec4 uShMul; uniform vec3 uSh, uLift, uGain, uWarm, uCoolC; uniform float uShA, uSat, uSatHi, uKnee, uKS, uCream, uVig; varying vec2 vUv;
  void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
    float l = dot(c, vec3(.299,.587,.114));
    float sh = 1. - smoothstep(0., .55, l);
    c = mix(c, c * uShMul.rgb, sh * uShMul.w * 2.);                  // shadows cool down ...
    c += uSh * sh * sh * uShA;                                    // ... and are filled with BLUE-LAVENDER LIGHT (Kacaurus: shadow = coloured light, not grey)
    float wm = clamp((c.r - c.b) / max(max(c.r, c.g), .001), 0., 1.);
    c = mix(vec3(l), c, 1. + (mix(2.5, 1.3, wm) - 1.) * uSat * (1. - smoothstep(.5, .85, l) * uSatHi));   // pastel colour, warm/orange boosted least (not too orange)
    { vec3 hi = max(c - uKnee, 0.); c = min(c, vec3(uKnee)) + hi / (1. + hi * uKS); }   // soft knee: highlights never harsh
    c = mix(c, c * vec3(1.03,1.0,.96), smoothstep(.35, 1., l) * uCream);
    c *= mix(uWarm, uCoolC, cool); c *= 1. - cool * .12;
    c = uLift + c * (uGain - uLift);                              // lifted blacks, soft whites (matte pastel)
    vec2 q = vUv - .5; q.x *= .75; c *= 1. - smoothstep(.45, .95, length(q)) * uVig;
    { float g = dot(c, vec3(.3,.59,.11)); vec3 m = vec3(g) * vec3(1.02, 1.0, .96); m = (m - .5) * 1.12 + .5; vec2 q2 = vUv - .5; q2.x *= .75; m *= 1. - smoothstep(.3, .8, length(q2)) * .35; c = mix(c, m, bw); }
    c += flash;
    gl_FragColor = vec4(c, 1.); }`;
grade.material.needsUpdate = true;
const BLOOM = composer.passes.find((p) => p.constructor.name === 'UnrealBloomPass');
// the world: calmer sky, creamier sun (same idea as ep3 but paler), the fixed world rim is replaced by a camera-following one
scene.traverse((o) => { const m = o.material; if (m && m.isShaderMaterial && m.fragmentShader && m.fragmentShader.includes('vec3 top = vec3(.42,.52,.78)')) { m.fragmentShader = m.fragmentShader.replace('mid = vec3(.96,.74,.54), low = vec3(1.,.82,.62)', 'mid = vec3(.88,.78,.7), low = vec3(.93,.85,.77)').replace('vec3(1.,.8,.6) * (pow(s, 6.)', 'vec3(1.,.88,.74) * (pow(s, 6.)'); m.needsUpdate = true; globalThis.SKYMESH = o; } });
scene.traverse((o) => { if (o.isDirectionalLight && o.color.getHex() === 0xa9b4ff) o.intensity = 0.2; });
const RIM = new THREE.DirectionalLight(TUNE.rimCol, TUNE.rim); RIM.castShadow = false; scene.add(RIM, RIM.target);
const HEMI = []; scene.traverse((o) => { if (o.isHemisphereLight) HEMI.push(o); });
const SUN0 = WORLD.sun.intensity;
const FOGC = new THREE.Color();

// ---------------- audio-driven data ----------------
const VO = await (await fetch('terkenal/ep3_env.json')).json();
const env = (t) => { const i = Math.max(0, Math.min(VO.env.length - 1, t * VO.fps)), a = Math.floor(i), f = i - a; return VO.env[a] * (1 - f) + (VO.env[Math.min(a + 1, VO.env.length - 1)] || 0) * f; };
function restInfo(C) { const p = C.root.parent; scene.attach(C.root); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true);
  const hip = wpos(C, 'Hip'), sh = wpos(C, 'L_Upperarm'), el = wpos(C, 'L_Forearm'), ha = wpos(C, 'L_Hand'), th = wpos(C, 'L_Thigh'), kn = wpos(C, 'L_Calf'), ft = wpos(C, 'L_Foot');
  C.hipY = hip.y; C.armL = sh.distanceTo(el) + el.distanceTo(ha); C.legL = th.distanceTo(kn) + kn.distanceTo(ft); C.footY = ft.y; if (p !== scene) p.attach(C.root); }
CAST.forEach(restInfo);
for (const C of CAST) { resetPose(C); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); C.root.updateMatrixWorld(true); buildCollider(C); }

// ---- the kampung around the yellow house: pole pair in the middle of the meeting spot, the laundry banner on Gang Mawar and the front fence block the wide shots -> hidden for ep4 ----
WORLD.env.updateMatrixWorld(true); WORLD.env.children.forEach((ch) => { const b = new THREE.Box3().setFromObject(ch), c = b.getCenter(V3()), s = b.getSize(V3());
  if (c.x > -4.2 && c.x < -2 && c.z > -19.5 && c.z < -15.5 && s.y > 0.8 && s.x < 6 && s.z < 8) ch.visible = false; });
if (HERO.satria && HERO.satria.fence) for (const o of HERO.satria.fence) o.visible = false;
const PORCH_Y = (() => { const r = new THREE.Raycaster(V3(-6.3, 0.9, -14.3), V3(0, -1, 0), 0, 1.2), h = HERO.satria ? r.intersectObject(HERO.satria.group, true)[0] : null; return h && h.point.y < 0.6 ? h.point.y : 0; })();
// ---- shared by scenes: the stand-in "ground under a point" (teras of the yellow house is raised), props visible only when a scene shows them ----
