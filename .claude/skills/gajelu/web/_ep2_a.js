

// ================= EPISODE 2 "IKAN PELIHARAAN GUE HILANG!" - stage (cast, rooms, motion library) =================
// Build: scripts/build_ep2.sh <NN|all>  =  _head5.js + _ep2_a.js + (acting helpers cut from _main20_a.js) + _ep2_b.js + ep2/sNN.js + _ep2_z.js
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Irav (30 Nov): "frame kresek-kresek" -> GTAO speckle on thin decals (posters a few mm off the wall) + crunchy low-res bokeh. Softer AO, tighter radius, stronger denoise; gentler DOF.
ao.blendIntensity = 0.6; ao.updateGtaoMaterial({ radius: 0.18, distanceExponent: 1.5, thickness: 0.6, scale: 1.0, samples: 24 }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 12, rings: 3, samples: 24 });
dof.uniforms.maxblur.value = 0.0045;
const B = (C, n) => C.bones[n];
const donor = { donor: 'satria', srcRotY: -Math.PI / 2 };
const EP2 = true;
const { applyCamera, cameraAt } = await import('./camtrack.js');
const { loadMotions } = await import('./jrig.js');
const { loadCat, poseCat } = await import('./gjcat.js');
const { buildLiving, buildKitchen, buildBedroom } = await import('./gjrooms.js');
const { makeFish } = await import('./gjfish.js');
const { reachPalm, reachWeighted, resetStretch, buildCollider } = await import('./gjinteract.js');   // rubber-hose arms: the palm really reaches (chibi arms are only ~0.4 m)
const NEED = globalThis.EP2_NEED || { cat: true, vario: true, budi: true, budi2: true, wowo: true };
const sat = await loadChar('satria');
const wowo = NEED.wowo ? await loadChar('wowo', { scale: 1.95 }) : null;
const budi = NEED.budi ? await loadChar('budi', donor) : null;           // WITH the goldfish bowl on his head (the reveal)
const budi2 = NEED.budi2 ? await loadChar('budi2', donor) : null;        // WITHOUT the fish (flashback in the thought bubble)
const CAST = [sat, wowo, budi, budi2].filter(Boolean);
{ const { installHands } = await import('./gjhand.js'); for (const C of CAST) installHands(C); }      // tangan voxel berjari (3 Des, gjhand.js); ?nohands=1 mematikan

for (const C of CAST) { scene.add(C.root); scene.add(C.blob); C.root.visible = C.blob.visible = false; }
const SRC = makeSource(sat);
// Irav (30 Nov): stronger, more readable lighting on the bodies -> glossier cloth (env reflections show), warm fresnel rim that wraps the silhouette
for (const C of CAST) C.root.traverse((o) => { if (!o.isMesh || !o.material) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { if (!m.isMeshStandardMaterial) continue;
  const shiny = C !== budi; m.roughness = shiny ? 0.42 : 0.6; m.envMap = scene.environment; m.envMapIntensity = shiny ? 1.3 : 0.75;   /* Budi's fish bag blew out to white when glossy */
  m.onBeforeCompile = (sh) => { sh.uniforms.rimColor = { value: new THREE.Color('#ffe2c2') }; sh.uniforms.rimK = { value: shiny ? 0.95 : 0.3 }; sh.uniforms.rimP = { value: 2.3 };
    sh.fragmentShader = 'uniform vec3 rimColor; uniform float rimK; uniform float rimP;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), rimP);\n totalEmissiveRadiance += rimColor * rimF * rimK;'); };
  m.customProgramCacheKey = () => 'gajelu-rim2'; m.needsUpdate = true; } });
const MOTIONS = await loadMotions();                                     // 92 clips, same skeleton as every GajeLu character
const CAT = NEED.cat ? await loadCat(0.42) : null; if (CAT) { scene.add(CAT.root); CAT.root.visible = false; }   // 0.42: Irav, the cat read too big
const FISH = makeFish(0.34); scene.add(FISH.root); FISH.root.visible = false;
let VARIO = null; if (NEED.vario) { const m = await loadMotor('vario', 1.5); const VB = new THREE.Group(); VB.add(m.root); scene.add(VB); VB.visible = false; VARIO = { root: VB, inner: m.root }; }   // VB = pivot on the ground, front = +x (fixed in measureVario)

// ---- interiors (open cross-section dioramas, far from the kampung): bedroom | TV room share a doorway; kitchen on its own ----
const LV = buildLiving(), BD = buildBedroom(), KT = buildKitchen();
LV.group.position.set(300, 0, 0); BD.group.position.set(300 - 3.5 - 3.2, 0, 0); KT.group.position.set(330, 0, 0);
scene.add(LV.group, BD.group, KT.group);
const wp = (R, v) => R.group.localToWorld(v.clone());                    // room-local -> world
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(160, 90), new THREE.MeshStandardMaterial({ color: '#d9bd92', roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.set(315, -0.215, 0); g.receiveShadow = true; scene.add(g); }
{ // warm studio backdrop behind the interiors (the kampung sky dome is far away from x = 300)
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#f6d9a8'); gr.addColorStop(0.5, '#f7e3bd'); gr.addColorStop(1, '#e8c89a'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const dome = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, depthWrite: false })); dome.position.set(315, 0, 0); dome.renderOrder = -10; scene.add(dome); }
const FOGC = scene.fog.color.clone();
const INDOOR_ROOMS = [LV.group, BD.group, KT.group];

// ---- audio-driven data ----
const VO = await (await fetch('audio2/ep2_env.json')).json();
const env = (t) => { const i = Math.max(0, Math.min(VO.env.length - 1, t * VO.fps)), a = Math.floor(i), f = i - a; return VO.env[a] * (1 - f) + (VO.env[Math.min(a + 1, VO.env.length - 1)] || 0) * f; };
function restInfo(C) { const p = C.root.parent; scene.attach(C.root); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true);
  const hip = wpos(C, 'Hip'), sh = wpos(C, 'L_Upperarm'), el = wpos(C, 'L_Forearm'), ha = wpos(C, 'L_Hand'), th = wpos(C, 'L_Thigh'), kn = wpos(C, 'L_Calf'), ft = wpos(C, 'L_Foot');
  C.hipY = hip.y; C.armL = sh.distanceTo(el) + el.distanceTo(ha); C.legL = th.distanceTo(kn) + kn.distanceTo(ft); C.footY = ft.y; if (p !== scene) p.attach(C.root); }
CAST.forEach(restInfo);
for (const C of CAST) { resetPose(C); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); C.root.updateMatrixWorld(true); buildCollider(C); }   // bind-pose collider (gives C.col.armL for the rubber-hose reach)
