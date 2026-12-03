

// ================= EPISODE 3 "BAKSO TERGANTUNG" - stage (cast, sets, props) =================
// Build: scripts/build_ep3.sh <NN|all>  =  _head5.js (+EP3 globals) + _ep3_a.js + acting helpers (_main20_a.js) + _ep3_b.js + ep3/sNN.js + _ep3_z.js
// Places (denah): Rumah Adit (20.3, -26.25) faces Gang Mawar (z -16.8); Rumah Pak RT (17.5, -10.15) across the gang; gerobak on the east verge of Jl. Jagang Raya (3.6, 12.5);
// Rumah Pak Amba = denah #15 (16.45, 13.3) facing Gang Melati (z 5.6), rebuilt by gjbakso.buildAmbaHouse; interior diorama at x = 300.
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
ao.blendIntensity = 0.6; ao.updateGtaoMaterial({ radius: 0.18, distanceExponent: 1.5, thickness: 0.6, scale: 1.0, samples: 24 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 12, rings: 3, samples: 24 });
dof.uniforms.maxblur.value = 0.0045;
const B = (C, n) => C.bones[n];
const donor = { donor: 'satria', srcRotY: -Math.PI / 2 };
const EP2 = false;
const { applyCamera, cameraAt } = await import('./camtrack.js');
const { loadMotions } = await import('./jrig.js');
const { buildAditYard, buildGerobak, buildBowl, buildNote, buildAmbaHouse, buildAmbaInterior, drawWhatsApp, drawAddressCard, WA_MSGS } = await import('./gjbakso.js');
const { reachPalm, reachWeighted, resetStretch, buildCollider, placeInPalm, gripCurl } = await import('./gjinteract.js');
const sat = await loadChar('satria'), adit = await loadChar('adit'), rey = await loadChar('reyhan', { rotY: -Math.PI / 2 }), budi = await loadChar('budi', donor);
const pakrt = await loadChar('pakrt', { ...donor, scale: 1.8 }), wowo = await loadChar('wowo', { scale: 1.95 }), mas = await loadChar('masbakso', { ...donor, scale: 1.62 }), amba = await loadChar('amba', { ...donor, scale: 1.8 });
const CAST = [sat, adit, rey, budi, pakrt, wowo, mas, amba];
{ const { installHands } = await import('./gjhand.js'); for (const C of CAST) installHands(C); }      // tangan voxel berjari (3 Des, gjhand.js); ?nohands=1 mematikan

for (const C of CAST) { scene.add(C.root); scene.add(C.blob); C.root.visible = C.blob.visible = false; }
const SRC = makeSource(sat);
// readable body light (ep2 recipe): glossier cloth + warm fresnel rim; Budi stays matte
for (const C of CAST) C.root.traverse((o) => { if (!o.isMesh || !o.material) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { if (!m.isMeshStandardMaterial) continue;
  const shiny = C !== budi && C !== amba; m.roughness = shiny ? 0.42 : 0.6; m.envMap = scene.environment; m.envMapIntensity = shiny ? 1.3 : 0.75;
  m.onBeforeCompile = (sh) => { sh.uniforms.rimColor = { value: new THREE.Color('#ffe2c2') }; sh.uniforms.rimK = { value: (shiny ? 0.95 : 0.3) * globalThis.TUNE.rk }; sh.uniforms.rimP = { value: 2.3 }; sh.uniforms.coolB = { value: globalThis.TUNE.cb }; sh.uniforms.coolR = { value: globalThis.TUNE.cr };
    sh.fragmentShader = 'uniform vec3 rimColor; uniform float rimK; uniform float rimP; uniform float coolB; uniform float coolR;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), rimP);\n totalEmissiveRadiance += rimColor * rimF * rimK;\n vec3 nW = inverseTransformDirection(normalize(normal), viewMatrix); float dn = clamp(-nW.y * 0.8 + 0.2, 0.0, 1.0); float up = clamp(nW.y, 0.0, 1.0);\n totalEmissiveRadiance += diffuseColor.rgb * vec3(0.42, 0.55, 1.0) * (dn * dn * coolB + rimF * coolR) * (1.0 - 0.6 * up);'); };
  m.customProgramCacheKey = () => 'gajelu-rim3'; m.needsUpdate = true; } });
const MOTIONS = await loadMotions();

// ---- sets in the kampung ----
// ep3: the electricity pole in the middle of the street meeting spot (x -2.75, z ~ -19) blocks the wide shots of scene 03 -> hide it (its cables stay)
WORLD.env.updateMatrixWorld(true); WORLD.env.traverse((o) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o), c = b.getCenter(V3()), sz = b.getSize(V3());
  if (c.x > -3.4 && c.x < -2.1 && c.z > -20.4 && c.z < -17.6 && sz.y > 1.0 && sz.x < 1.6) o.visible = false; });
// ---- teras rumah kuning Satria (hero house 'satria'): kursi merah + meja + kopi, a plain wooden stool for Satria; porch front = world -z ----
const PORCH_Y = (() => { const r = new THREE.Raycaster(V3(-6.3, 0.9, -14.3), V3(0, -1, 0), 0, 1.2), h = HERO.satria ? r.intersectObject(HERO.satria.group, true)[0] : null; return h && h.point.y < 0.6 ? h.point.y : 0; })();
// ep3: the east roof pillar + a planter stand where Satria sits and block every camera from the east -> hide them (the roof overhang does not show it)
if (HERO.satria) HERO.satria.group.traverse((o) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o), c = b.getCenter(V3()), sz = b.getSize(V3());
  if (c.x > -5.7 && c.x < -4.7 && c.z > -15.0 && c.z < -14.5 && sz.x < 0.45 && (sz.y > 2 || sz.y < 0.4)) o.visible = false; });
// ep3 (Irav, 1 Des): the front fence (wall + iron bars + gate) of Satria's house shows in the hook and is unwanted -> remove it for the whole episode
if (HERO.satria && HERO.satria.fence) { for (const o of HERO.satria.fence) o.visible = false; globalThis.FENCE = HERO.satria.fence; }
const YARD = buildAditYard({ slab: false }); YARD.group.position.set(-5.95, PORCH_Y - 0.12, -14.25); YARD.group.rotation.y = Math.PI; YARD.chair.position.x = 0.8; scene.add(YARD.group); YARD.group.updateMatrixWorld(true);
const STOOL = (() => { const g = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: '#8a5a34', roughness: 0.6 }); const top = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 24), w); top.position.y = 0.29; top.castShadow = true; g.add(top);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.013, 0.3, 8), w); l.position.set(Math.cos(i * 1.57 + 0.78) * 0.13, 0.15, Math.sin(i * 1.57 + 0.78) * 0.13); l.castShadow = true; g.add(l); }
  g.position.set(-5.2, PORCH_Y, -14.3); scene.add(g); return g; })();
const GRB = buildGerobak(); GRB.group.position.set(3.7, 0, 12.4); GRB.group.rotation.y = -Math.PI / 2; scene.add(GRB.group);   // customer side faces the main road (-x)
const AMBA = buildAmbaHouse({ gz: 5.8, slab: false, tentX: 5.9 });
if (globalThis.HERO_SLOTS && HERO_SLOTS.amba) { const g = HERO_SLOTS.amba; for (const c of g.children) c.visible = false; g.position.z += 4.2; g.rotation.y = Math.PI; g.add(AMBA.group); g.updateMatrixWorld(true); } else scene.add(AMBA.group);   // moved back 4.2 m so the yard (tent, chairs, crowd) fits between the house and Gang Melati
const AW = (x, y, z) => AMBA.group.localToWorld(V3(x, y, z));                    // Amba-house local -> world
// ---- interior diorama (x = 300): lorong + kamar, cool and dim ----
const INT = buildAmbaInterior(); INT.group.position.set(300, 0, 0); scene.add(INT.group);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#6f7472', roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.set(300, -0.21, 0); g.receiveShadow = true; scene.add(g);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.MeshBasicMaterial({ color: '#59626e', side: THREE.BackSide, fog: false, depthWrite: false })); dome.position.set(300, 0, 0); dome.renderOrder = -10; scene.add(dome); }
const IW = (x, y, z) => V3(300 + x, y, z);
// ---- thought-bubble set (x = -300): the bowl on a warm table under its own light ----
const BOWL = buildBowl(); BOWL.group.position.set(-300, 0.8, 0); scene.add(BOWL.group);
{ const t = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 40), new THREE.MeshStandardMaterial({ color: '#a8683a', roughness: 0.6 })); t.position.set(-300, 0.77, 0); t.receiveShadow = true; scene.add(t);
  const bg = new THREE.Mesh(new THREE.SphereGeometry(6, 20, 12), new THREE.MeshBasicMaterial({ color: '#ffd9a0', side: THREE.BackSide, fog: false })); bg.position.set(-300, 1, 0); scene.add(bg);
  const k = new THREE.PointLight('#fff1d6', 6, 6, 2); k.position.set(-299.3, 2.0, 0.9); scene.add(k); }
// ---- hand props ----
const NOTE = buildNote(); scene.add(NOTE.group); NOTE.group.visible = false;
const PHONE = (() => { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.155, 0.009), new THREE.MeshStandardMaterial({ color: '#1c1f24', roughness: 0.3, metalness: 0.4 })); g.add(body);
  const c = document.createElement('canvas'); c.width = 270; c.height = 585; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.147), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); scr.position.z = 0.0047; g.add(scr); g.userData = { c, tx, g2: c.getContext('2d') }; g.visible = false; scene.add(g); return g; })();
function phoneScreen(t, mode) { const { c, tx, g2 } = PHONE.userData; if (mode === 'home') { const gr = g2.createLinearGradient(0, 0, 0, c.height); gr.addColorStop(0, '#2b5876'); gr.addColorStop(1, '#4e4376'); g2.fillStyle = gr; g2.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 16; i++) { g2.fillStyle = i === 9 ? '#25d366' : ['#f2994a', '#56ccf2', '#bb6bd9', '#eb5757', '#6fcf97', '#f2c94c'][i % 6]; g2.beginPath(); g2.roundRect(22 + (i % 4) * 60, 90 + Math.floor(i / 4) * 78, 44, 44, 11); g2.fill(); } }
  else drawWhatsApp(g2, c.width, c.height, t, {}); tx.needsUpdate = true; }
// ---- crowd silhouettes (black, faceless, gently breathing; Irav ep1 rule: silhouettes, not cast clones) ----
const SILM = new THREE.MeshStandardMaterial({ color: '#16161b', roughness: 0.95 });
const SILS = AMBA.crowdSpots.map((p, i) => { const g = new THREE.Group(), h = 1.55 + ((i * 37) % 10) * 0.035, wd = 0.9 + ((i * 53) % 7) * 0.05;
  const add = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, SILM); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
  add(new THREE.CapsuleGeometry(0.17, 0.42, 4, 10), 0, h * 0.62, 0, wd, 1, 0.75); add(new THREE.SphereGeometry(0.115, 14, 10), 0, h * 0.9, 0);
  for (const s of [-1, 1]) { add(new THREE.CapsuleGeometry(0.055, 0.42, 3, 8), s * 0.2 * wd, h * 0.58, 0); add(new THREE.CapsuleGeometry(0.07, 0.5, 3, 8), s * 0.08, h * 0.24, 0); }
  g.userData = { p, ph: i * 1.7, yaw: Math.PI + ((i * 29) % 9 - 4) * 0.12 }; AMBA.group.add(g); g.visible = false; return g; });
const _cw = V3();
function crowd(t, on) { for (const g of SILS) { g.visible = on; if (!on) continue; const u = g.userData; g.getWorldPosition(_cw); if (_cw.distanceTo(cam.position) < 1.3 || CAST.some((C) => C.root.visible && Math.hypot(C.root.position.x - _cw.x, C.root.position.z - _cw.z) < 0.75)) { g.visible = false; continue; } g.position.copy(u.p); g.rotation.y = u.yaw + Math.sin(t * 0.4 + u.ph) * 0.08; g.scale.y = 1 + Math.sin(t * 1.3 + u.ph) * 0.006; } }

// ---- lighting mood: warm afternoon -> less warm -> cool and dim at Pak Amba's ----
// ---- softer, calmer warm palette (Irav 1 Des: "oren santai aja"): paler sky, creamier sun, gentler grade ----
scene.traverse((o) => { const m = o.material; if (m && m.isShaderMaterial && m.fragmentShader && m.fragmentShader.includes('vec3 top = vec3(.42,.52,.78)')) { m.fragmentShader = m.fragmentShader.replace('mid = vec3(.96,.74,.54), low = vec3(1.,.82,.62)', 'mid = vec3(.9,.8,.68), low = vec3(.95,.87,.76)').replace('vec3(1.,.8,.6) * (pow(s, 6.)', 'vec3(1.,.9,.76) * (pow(s, 6.)'); m.needsUpdate = true; } });
WORLD.sun.color.set('#ffe2c2'); scene.fog.color.set('#ebdcc8'); scene.traverse((o) => { if (o.isHemisphereLight) o.groundColor.set('#a8927a'); });
// ---- Kacaurus lighting recipe (docs/ANALISA_KACAURUS.md, Irav 1 Des): matte pastel grade (target brightness ~130, contrast ~119, saturation ~80, warm ~+28), blacks lifted to lavender-brown (p2 ~ .11-.25),
//      whites soft (p98 ~ .66-.82), lavender shadows, soft halation, almost no vignette; a cool lavender RIM (#A9B4FF) always behind the subject (see RIM in camera()) ----
const _q = (k, d) => (Q.get(k) !== null ? +Q.get(k) : d).toFixed(3); const TUNE = globalThis.TUNE = { sk: _q('sk', 0.55), hk: _q('hk', 0.6), hs: _q('hs', 1.0), ex: +_q('ex', 0.8), bs: +_q('bs', 0.14), bt: +_q('bt', 0.92), ri: +_q('ri', 0.8), rk: +_q('rk', 0.4), cb: +_q('cb', 4), cr: +_q('cr', 3), sun: +_q('sun', 1) };
grade.material.fragmentShader = grade.material.fragmentShader.replace('c = mix(vec3(l), c, 1.25);', `float wm = clamp((c.r - c.b) / max(max(c.r, c.g), .001), 0., 1.); c = mix(vec3(l), c, 1. + (mix(2.5, 1.3, wm) - 1.) * ${TUNE.sk}); { vec3 hi = max(c - ${TUNE.hk}, 0.); c = min(c, vec3(${TUNE.hk})) + hi / (1. + hi * ${TUNE.hs}); }`)   /* strong pastel colour, but warm/orange hues boosted least (Irav: not too orange) */.replace('vec3(1.05,1.0,.92)', 'vec3(1.03,1.0,.96)')
  .replace('smoothstep(.5, 0., l) * .5', 'smoothstep(.55, 0., l) * .7')
  .replace('c = vec3(.065, .055, .07) + c * (vec3(.95) - vec3(.065, .055, .07));', 'c = vec3(.09, .078, .11) + c * (vec3(.81, .80, .785) - vec3(.09, .078, .11));')
  .replace('smoothstep(.38, .85, length(q)) * .42', 'smoothstep(.45, .95, length(q)) * .18');
renderer.toneMappingExposure = TUNE.ex;
{ const bl = composer.passes.find((p) => p.constructor.name === 'UnrealBloomPass'); if (bl) { bl.strength = TUNE.bs; bl.radius = 0.65; bl.threshold = TUNE.bt; } }          // soft glow / halation on bright areas
scene.traverse((o) => { if (o.isDirectionalLight && o.color.getHex() === 0xa9b4ff) o.intensity = 0.2; });                                                      // the fixed world rim is replaced by a camera-following one
const RIM = new THREE.DirectionalLight('#a9b4ff', TUNE.ri); RIM.castShadow = false; scene.add(RIM, RIM.target);

grade.uniforms.cool = { value: 0 };
grade.material.fragmentShader = grade.material.fragmentShader.replace('uniform float time, flash, bw;', 'uniform float time, flash, bw, cool;').replace('c *= vec3(1.06, 1.0, .9);', 'c *= mix(vec3(1.025, 1.0, .955), vec3(.94, .98, 1.06), cool); c *= 1. - cool * .16;');
grade.material.needsUpdate = true;
const FOG0 = scene.fog.color.clone(), FOGC = new THREE.Color('#9fa8b4'), SUNC0 = WORLD.sun.color.clone(), SUNCC = new THREE.Color('#dfe6f2');

// ---- audio-driven data ----
const VO = await (await fetch('audio3/ep3_env.json')).json();
const env = (t) => { const i = Math.max(0, Math.min(VO.env.length - 1, t * VO.fps)), a = Math.floor(i), f = i - a; return VO.env[a] * (1 - f) + (VO.env[Math.min(a + 1, VO.env.length - 1)] || 0) * f; };
function restInfo(C) { const p = C.root.parent; scene.attach(C.root); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true);
  const hip = wpos(C, 'Hip'), sh = wpos(C, 'L_Upperarm'), el = wpos(C, 'L_Forearm'), ha = wpos(C, 'L_Hand'), th = wpos(C, 'L_Thigh'), kn = wpos(C, 'L_Calf'), ft = wpos(C, 'L_Foot');
  C.hipY = hip.y; C.armL = sh.distanceTo(el) + el.distanceTo(ha); C.legL = th.distanceTo(kn) + kn.distanceTo(ft); C.footY = ft.y; if (p !== scene) p.attach(C.root); }
CAST.forEach(restInfo);
for (const C of CAST) { resetPose(C); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); C.root.updateMatrixWorld(true); buildCollider(C); }
