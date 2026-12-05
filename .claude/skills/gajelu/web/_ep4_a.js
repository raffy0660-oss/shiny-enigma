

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
dof.uniforms.maxblur.value = 0.0045;
globalThis.AO_REF = ao; globalThis.DOF_REF = dof;      // dipakai gjforest.applyForestGrade untuk ?look=k2 (kepekatan AO lebih ringan); default tidak mengubah apa pun

// ---------------- TUNE: the whole light + grade recipe of ep4 (defaults = calm Kacaurus; analyst recipe overrides these numbers) ----------------
const TD = {   // defaults = "ep4 awal" table of docs/BRIEF_ANALIS/resep-cahaya-ep4.md (analyst, 2 Des): untested guesses, tune with stills + scripts/ukur_cahaya.py
  ex: 0.74,                       // exposure
  sun: 0.85, sunCol: '#ffd9b0',   // outdoor sun: intensity x (WORLD.sun 3.5) and colour (soft orange)
  hemi: 1.15, hemiSky: '#b8c6ff', hemiGnd: '#a8927a',   // sky fill blue-lavender = the "blue light" that fills the shadows (key:fill ~ 1:0.5)
  fog: '#dcd6d8', fogNear: 24, fogFar: 110,
  rim: 0.5, rimCol: '#a9b4ff',    // cool rim directional behind the subject (accent only)
  rk: 0.15, rimBody: '#c9d4ff', cb: 1.2, cr: 0.5,   // body shader: thin cool fresnel rim (rk), bluish underside (cb) and edge (cr)
  clothRough: 0.75, clothEnv: 0.5,                  // matte cloth (Kacaurus is matte; ep3's glossy shirts blew out)
  shA: 0.08, shR: 0.45, shG: 0.52, shB: 0.75,       // small additive neutral-cool fill in the darkest parts (the hemisphere does the real work)
  shMulR: 0.95, shMulG: 1.0, shMulB: 1.07, shMulW: 0.35,   // shadow tint multiply: green is NOT lowered (that made ep3 magenta)
  sat: 0.45, satHi: 0.8,          // mid-tone/shadow saturation boost, reduced in the highlights by satHi (so orange highlights do not glare)
  knee: 0.72, kneeS: 0.8,         // soft shoulder for highlights
  cream: 0.4,
  liftR: 0.02, liftG: 0.025, liftB: 0.045, gainR: 0.84, gainG: 0.83, gainB: 0.81,   // blacks lifted only a little (floor p2 ~0.21), soft whites
  warmR: 1.03, warmG: 1.0, warmB: 0.95, coolR: 0.94, coolG: 0.98, coolB: 1.06,
  vig: 0.14,
  bloom: 0.07, bloomR: 0.3, bloomT: 1.0,            // narrow glow (<= 16 px)
  inSat: 0.22, inWarmR: 1.0, inWarmG: 1.0, inWarmB: 1.0, inSun: 2.0, inSunCol: '#ffd9a8', inHemi: 0.55, inLamp: 1.0,   // interior: sun through the window, ambient, lamps multiplier
};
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
const mawar = await loadChar('mawar', { scale: 1.65 }), amba = await loadChar('amba', { ...donor, scale: 1.8 });      // amba = PEMILIK RUMAH (caption label is a role, never "PAK AMBA")
if (!amba.setFace) amba.setFace = () => {};
const CAST = [sat, ucup, rey, adit, budi, mawar, amba]; globalThis.CAST_REF = CAST;
const { installHands, setHand, setHandMix, handAnim, pinchPoint, tipWorld } = await import('./gjhand.js'); for (const C of CAST) installHands(C);      // tangan voxel berjari (3 Des, gjhand.js); ?nohands=1 mematikan
{ const { installFeet } = await import('./gjfeet.js'); for (const C of CAST) installFeet(C); }      // kaki/sepatu voxel buatan sendiri (4 Des, gjfeet.js): default MATI, ?feet=1 menyalakan, ?nofeet=1 mematikan
{ const { installArms } = await import('./gjarms.js'); for (const C of CAST) installArms(C); }      // lengan kaku (4 Des, gjarms.js): default MATI, ?arms=rigid menyalakan (juga membatasi jangkauan = panjang asli), ?noarms=1 mematikan
if (/[?&]solid=1/.test(location.search)) { const { SOLID } = await import('./gjsolid.js'); globalThis.SOLID = SOLID; }      // ?solid=1: proksi tabrakan per frame (gjsolid.js), default MATI

for (const C of CAST) { scene.add(C.root); scene.add(C.blob); C.root.visible = C.blob.visible = false; }
const SRC = makeSource(sat);
const RIMU = [];          // live-tunable uniforms of the body shader
for (const C of CAST) C.root.traverse((o) => { if (!o.isMesh || !o.material) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { if (!m.isMeshStandardMaterial) continue;
  const shiny = C !== budi && C !== amba && C !== mawar; m.roughness = TUNE.clothRough; m.envMap = scene.environment; m.envMapIntensity = TUNE.clothEnv;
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
const VO = await (await fetch(`audio4/part${PART}_env.json`)).json();
const env = (t) => { const i = Math.max(0, Math.min(VO.env.length - 1, t * VO.fps)), a = Math.floor(i), f = i - a; return VO.env[a] * (1 - f) + (VO.env[Math.min(a + 1, VO.env.length - 1)] || 0) * f; };
function restInfo(C) { const p = C.root.parent; scene.attach(C.root); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true);
  const hip = wpos(C, 'Hip'), sh = wpos(C, 'L_Upperarm'), el = wpos(C, 'L_Forearm'), ha = wpos(C, 'L_Hand'), th = wpos(C, 'L_Thigh'), kn = wpos(C, 'L_Calf'), ft = wpos(C, 'L_Foot');
  C.hipY = hip.y; C.armL = sh.distanceTo(el) + el.distanceTo(ha); C.legL = th.distanceTo(kn) + kn.distanceTo(ft); C.footY = ft.y; if (p !== scene) p.attach(C.root); }
CAST.forEach(restInfo);
for (const C of CAST) { resetPose(C); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); C.root.updateMatrixWorld(true); buildCollider(C); }

// ================= SET 1: interior of Satria's house (buildLiving, x = 300) dressed with the art director's props (gjep4props.js): map table + window beam, bottle with the rolled map =================
const EP4P = await import('./gjep4props.js'); globalThis.EP4P = EP4P; await EP4P.ensureEp4Fonts();
const LV = buildLiving(); LV.group.position.set(300, 0, 0); scene.add(LV.group);
const LVW = (x = 0, y = 0, z = 0) => V3(300 + x, y, z);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(160, 90), new THREE.MeshStandardMaterial({ color: '#d9bd92', roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.set(315, -0.215, 0); g.receiveShadow = true; scene.add(g);
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const gg = c.getContext('2d'), gr = gg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#d8cdea'); gr.addColorStop(0.5, '#f1dcc2'); gr.addColorStop(1, '#e2c6a4'); gg.fillStyle = gr; gg.fillRect(0, 0, 4, 256);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const dome = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })); dome.position.set(300, 0, 0); dome.renderOrder = -10; scene.add(dome); }
const LVD = EP4P.dressLiving(LV, { x: -1.25, z: 0.1, beam: true });          // table (1.1 x 0.7, plaid runner) + a warm window beam (SpotLight)
const LV_LIGHTS = []; LV.group.traverse((o) => { if (o.isPointLight || o.isSpotLight) LV_LIGHTS.push([o, o.intensity]); });
const TBH = LVD.table.topY + 0.026 + 0.002;       // table top (the runner) in room coordinates
const LVT = { table: LVW(-1.25, 0, 0.1), top: TBH, stool: LVW(-2.6, 0.45, -0.55), satria: LVW(-1.25, 0, -0.52), chair: LVW(1.4, 0.5, 0.5), bottle: LVW(-1.52, TBH, -0.12), mapAnchor: LVW(-1.25, TBH, 0.4) };
{ const G = LV.group, wood = stdH({ map: texH(planksH('#a8703c', true)), roughness: 0.65 }), dark = stdH({ color: '#6a4426', roughness: 0.7 });      // low stool for Ucup
  const st = new THREE.Group(); st.position.set(-2.6, 0, -0.55); G.add(st); mkH(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 24), wood, st, [0, 0.43, 0]);
  for (let i = 0; i < 4; i++) mkH(new THREE.CylinderGeometry(0.018, 0.014, 0.43, 8), dark, st, [Math.cos(i * 1.57 + 0.78) * 0.14, 0.215, Math.sin(i * 1.57 + 0.78) * 0.14]); }
const BB = EP4P.buildBottleMap(); scene.add(BB.group); BB.group.visible = false;       // bottle + cork + the rolled map inside
const MAPG = BB.map.group, MAP0 = { p: MAPG.position.clone(), r: MAPG.rotation.clone(), slot: MAPG.parent };   // the map starts inside the bottle (slot); after the roll is taken out it is a free object
const MAPH = EP4P.buildTreasureMap({ unroll: 1 }); scene.add(MAPH.group); MAPH.group.visible = false;   // the opened map held in hands (S5-S9) and the 2D insert source
const MAPCANVAS = (() => { const m = MAPH.group.children.find((c) => c.material && c.material.map && c.material.map.image); return m ? m.material.map.image : null; })();

// ================= SET 2: banyan clearing at x = -300: the art director's site (ground + dig + buried pipe + grass) + banyan 9 m + own sky + horizon trees =================
const BG = { c: V3(-300, 0, 0) };
const SITE = EP4P.buildBeringinSite({ radius: 46, dig: [0.2, 5.0] }); SITE.group.position.copy(BG.c); scene.add(SITE.group);
const BER = await buildBeringin({ height: 9, wind: 1 }); BER.group.position.copy(BG.c); scene.add(BER.group);
const DIG = { x: BG.c.x + 0.2, z: BG.c.z + 5.0, pos: V3(BG.c.x + 0.2, 0, BG.c.z + 5.0) };
const gYb = (x, z) => SITE.heightAt(x - BG.c.x, z - BG.c.z);          // ground height in the clearing
{ if (globalThis.SKYMESH) { const sk = new THREE.Mesh(globalThis.SKYMESH.geometry, globalThis.SKYMESH.material); sk.position.copy(BG.c); sk.renderOrder = -10; scene.add(sk); }
  const hz = (a, r, n, h) => tripoProp(scene, n, [BG.c.x + Math.cos(a) * r, 0, BG.c.z + Math.sin(a) * r], a * 3.1, h);       // h = height in metres
  const jobs = []; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + 0.3, r = 24 + ((i * 53) % 17), k = i % 4 === 1 ? ['pohon_kelapa', 8.5] : i % 5 === 2 ? ['pohon_pisang', 3.8] : ['pohon_gede', 6.4]; jobs.push(hz(a, r, k[0], k[1] * (0.9 + ((i * 29) % 9) * 0.04))); }
  const bush = ['asset_semak_01', 'asset_semak_02', 'asset_semak_03', 'asset_semak_04', 'asset_semak_05', 'asset_semak_06'];
  for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2 + 0.1, r = 9 + ((i * 41) % 23); if (Math.abs(((a * 57.3 + 360) % 360) - 70) < 62 && r < 22) continue; jobs.push(tripoProp(scene, bush[i % 6], [BG.c.x + Math.cos(a) * r, 0, BG.c.z + Math.sin(a) * r], i * 1.7, 0.75 + ((i * 7) % 5) * 0.12)); }
  await Promise.all(jobs); }
const XMARK = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.strokeStyle = '#a3241c'; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 40); g.lineTo(216, 216); g.moveTo(216, 40); g.lineTo(40, 216); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.rotation.z = 0.3; m.position.set(DIG.x, 0.03, DIG.z); scene.add(m); m.visible = false; return m; })();
const SHOVELS = [EP4P.buildShovel({ kind: 'sekop', seed: 3 }), EP4P.buildShovel({ kind: 'sekop', seed: 5 }), EP4P.buildShovel({ kind: 'cangkul', seed: 8 })]; SHOVELS.forEach((s) => { s.group.visible = false; scene.add(s.group); });
const SHOVEL_GROUPS = SHOVELS.map((s) => s.group);

// ================= SET 3: the house of a villager (S7 "nyasar"), at (300, 0, -90): art director's buildWargaFront (hero house, other colour, half-open door) + own sky + a few trees =================
const WF = EP4P.buildWargaFront({ ground: true }); WF.group.position.set(300, 0, -90); scene.add(WF.group);
const WFW = (x = 0, y = 0, z = 0) => V3(300 + x, y, -90 + z);
{ if (globalThis.SKYMESH) { const sk = new THREE.Mesh(globalThis.SKYMESH.geometry, globalThis.SKYMESH.material); sk.position.set(300, 0, -90); sk.renderOrder = -10; scene.add(sk); }
  const jobs = []; for (let i = 0; i < 12; i++) { const a = Math.PI * (0.05 + i * 0.075), x = 300 + Math.cos(a) * (19 + (i % 3) * 3), z = -90 + 4 - Math.sin(a) * (12 + (i % 4) * 2) - 6; jobs.push(tripoProp(scene, i % 3 === 0 ? 'pohon_kelapa' : i % 3 === 1 ? 'pohon_pisang' : 'pohon_gede', [x, 0, -90 - 10 - ((i * 7) % 9) - 4], i, i % 3 === 0 ? 8 : i % 3 === 1 ? 3.6 : 6)); }
  await Promise.all(jobs); }
const WARGA_SPOT = WF.group.localToWorld(WF.ownerSpot.clone());

// ---- the kampung around the yellow house: pole pair in the middle of the meeting spot, the laundry banner on Gang Mawar and the front fence block the wide shots -> hidden for ep4 ----
WORLD.env.updateMatrixWorld(true); WORLD.env.children.forEach((ch) => { const b = new THREE.Box3().setFromObject(ch), c = b.getCenter(V3()), s = b.getSize(V3());
  if (c.x > -4.2 && c.x < -2 && c.z > -19.5 && c.z < -15.5 && s.y > 0.8 && s.x < 6 && s.z < 8) ch.visible = false; });
if (HERO.satria && HERO.satria.fence) for (const o of HERO.satria.fence) o.visible = false;
const PORCH_Y = (() => { const r = new THREE.Raycaster(V3(-6.3, 0.9, -14.3), V3(0, -1, 0), 0, 1.2), h = HERO.satria ? r.intersectObject(HERO.satria.group, true)[0] : null; return h && h.point.y < 0.6 ? h.point.y : 0; })();
// ---- shared by scenes: the stand-in "ground under a point" (teras of the yellow house is raised), props visible only when a scene shows them ----
