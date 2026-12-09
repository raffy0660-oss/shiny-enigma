// ================= EP2 sets2: lapangan kampung (diorama x=600) + 2 warung + langit siang/badai + helikopter + wajan + hujan + prop =================
// Bingkai: LW(x,y,z) = dunia (600+x, y, z). Warung Bu Wati x=-5.6, Warung Koh Wilim x=+2.8 (dinding depan di z=-8, menghadap +z), lapangan ke arah +z, helipad di LW(2,0,22).
const E2 = await import('./gjterkenal2.js'); const WRG = await import('./gjtk_ep2_warung.js'); const { studioEnv } = await import('./gjtk_ep2_look.js'); const GK = await import('./gjtk_core.js');
const LW = (x = 0, y = 0, z = 0) => V3(600 + x, y, z); globalThis.LW = LW;
// ---- tanah: rumput + tanah lapangan + helipad
const GR = (() => { const R = GK.rng(9); return GK.cvs(512, 512, (g, w, h) => { g.fillStyle = '#7fb24f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '96,150,60' : '150,196,88'},${0.16 + R() * 0.2})`; g.beginPath(); g.ellipse(R() * w, R() * h, 6 + R() * 26, 3 + R() * 12, R() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 1400; i++) { g.strokeStyle = `rgba(${R() > 0.5 ? '70,120,40' : '190,225,120'},${0.25 + R() * 0.3})`; g.lineWidth = 1.2; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 4, y - 4 - R() * 7); g.stroke(); } }); })();
const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(300, 240), new THREE.MeshStandardMaterial({ map: GK.ctex(GR, { rx: 70, ry: 56 }), roughness: 1, envMapIntensity: 0.4 })); groundMesh.rotation.x = -Math.PI / 2; groundMesh.position.set(600, -0.01, 20); groundMesh.receiveShadow = true; scene.add(groundMesh);
const DIRT = (() => { const R = GK.rng(4); return GK.cvs(512, 512, (g, w, h) => { g.fillStyle = '#b9a478'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${R() > 0.5 ? '150,115,70' : '225,200,150'},${0.12 + R() * 0.2})`; g.beginPath(); g.arc(R() * w, R() * h, 2 + R() * 14, 0, 7); g.fill(); } }); })();
const dirtM = new THREE.MeshStandardMaterial({ map: GK.ctex(DIRT, { rx: 6, ry: 6 }), roughness: 1, envMapIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
{ const d = new THREE.Mesh(new THREE.CircleGeometry(9, 40), dirtM); d.rotation.x = -Math.PI / 2; d.scale.set(1.0, 0.6, 1); d.position.set(601, 0.004, 4.5); d.receiveShadow = true; scene.add(d);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.2), dirtM); st.rotation.x = -Math.PI / 2; st.position.set(597.5, 0.005, -5.0); st.receiveShadow = true; scene.add(st);
  const padT = GK.cvs(512, 512, (g, w, h) => { g.fillStyle = '#d4cfc2'; g.fillRect(0, 0, w, h); const R = GK.rng(2); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,115,100,${0.04 + R() * 0.08})`; g.beginPath(); g.arc(R() * w, R() * h, 3 + R() * 18, 0, 7); g.fill(); }
    g.strokeStyle = '#f2c230'; g.lineWidth = 16; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.stroke(); g.fillStyle = '#f2c230'; g.font = '900 250px Oswald, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 256, 262); });
  const pad = new THREE.Mesh(new THREE.CircleGeometry(5.8, 48), new THREE.MeshStandardMaterial({ map: GK.ctex(padT, { wrap: false }), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); pad.rotation.x = -Math.PI / 2; pad.position.set(602, 0.012, 22); pad.receiveShadow = true; scene.add(pad); }
// ---- langit: siang cerah (day) + badai biru pekat (storm), digambar di belakang semua benda, mengikuti kamera
const mkTex = (draw) => { const t = new THREE.CanvasTexture(GK.cvs(1024, 512, draw)); t.colorSpace = THREE.SRGBColorSpace; return t; };
const DAYT = mkTex((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f86e6'); gr.addColorStop(0.42, '#6fb6f4'); gr.addColorStop(0.5, '#cfe9fb'); gr.addColorStop(0.58, '#e8f2f4'); gr.addColorStop(1, '#dfe9df'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = GK.rng(31); for (let i = 0; i < 34; i++) { const x = R() * w, y = h * (0.18 + R() * 0.3), s = 40 + R() * 90; for (let k = 0; k < 7; k++) { const gg = g.createRadialGradient(x + (k - 3) * s * 0.35, y + Math.sin(k) * s * 0.1, 0, x + (k - 3) * s * 0.35, y, s * 0.55); gg.addColorStop(0, 'rgba(255,255,255,.85)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gg; g.beginPath(); g.arc(x + (k - 3) * s * 0.35, y, s * 0.55, 0, 7); g.fill(); } } });
const STORMT = mkTex((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#07123a'); gr.addColorStop(0.4, '#14286a'); gr.addColorStop(0.52, '#2a4a98'); gr.addColorStop(0.6, '#33559c'); gr.addColorStop(1, '#223a70'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = GK.rng(77); for (let i = 0; i < 60; i++) { const x = R() * w, y = h * (0.08 + R() * 0.5), s = 50 + R() * 120, gg = g.createRadialGradient(x, y, 0, x, y, s); gg.addColorStop(0, `rgba(${R() > 0.5 ? '10,20,60' : '70,95,160'},${0.25 + R() * 0.25})`); gg.addColorStop(1, 'rgba(10,20,60,0)'); g.fillStyle = gg; g.beginPath(); g.ellipse(x, y, s * 1.6, s * 0.55, 0, 0, 7); g.fill(); } });
const SKYU = { tDay: { value: DAYT }, tStorm: { value: STORMT }, k: { value: 0 }, dim: { value: 1 } };
const SKYD = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: SKYU,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D tDay, tStorm; uniform float k, dim; varying vec2 vUv; void main(){ vec3 c = mix(texture2D(tDay, vUv).rgb, texture2D(tStorm, vUv).rgb, k) * dim; gl_FragColor = vec4(c, 1.); }' }));
SKYD.renderOrder = -9; SKYD.frustumCulled = false; SKYD.visible = false; scene.add(SKYD);
RESETS.push(() => { SKYD.visible = false; });
globalThis.SKYD = SKYD; globalThis.skyOn = (storm = 0, dim = 1) => { SKYD.visible = true; SKYD.position.copy(cam.position); SKYU.k.value = Math.min(1, Math.max(0, storm)); SKYU.dim.value = dim; };
// ---- latar: PERMUKIMAN PADAT mengelilingi lapangan + warung (rumah Tripo berlapis, tiang listrik, pohon)
{ const jobs = [], H = (n, x, z, ry, h) => jobs.push(tripoProp(scene, n, [600 + x, 0, z], ry, h)), K_ = 4.4, T_ = 7.0;
  // baris 1: tepat di belakang warung (z -14.5), saling berdempetan, menghadap lapangan
  for (const [x, n, h] of [[-19.5, 'rumah_kecil', K_], [-13.8, 'rumah_tingkat_npc', T_], [-8.4, 'rumah_kecil', K_ + 0.4], [-2.8, 'rumah_tingkat_npc', T_ + 0.4], [2.6, 'rumah_kecil', K_], [7.8, 'rumah_tingkat_npc', T_], [13.4, 'rumah_kecil', K_ + 0.3], [19.0, 'rumah_tingkat_npc', T_ + 0.3]]) H(n, x, -14.8, ((x * 3) % 5) * 0.03, h);
  // baris 2: lebih belakang (z -21.5), selang-seling dengan baris 1
  for (const [x, n, h] of [[-22, 'rumah_tingkat_npc', T_], [-16.5, 'rumah_kecil', K_], [-10.8, 'rumah_tingkat_npc', T_ + 0.5], [-5.4, 'rumah_kecil', K_ + 0.3], [0.2, 'rumah_tingkat_npc', T_], [5.6, 'rumah_kecil', K_], [11, 'rumah_tingkat_npc', T_ + 0.6], [16.5, 'rumah_kecil', K_ + 0.4], [22, 'rumah_tingkat_npc', T_]]) H(n, x, -21.8, 0, h);
  // baris 3: jauh (z -29) supaya cakrawala penuh atap
  for (const [x, n, h] of [[-20, 'rumah_kecil', K_], [-12, 'rumah_tingkat_npc', T_], [-4, 'rumah_kecil', K_], [4, 'rumah_tingkat_npc', T_], [12, 'rumah_kecil', K_], [20, 'rumah_tingkat_npc', T_]]) H(n, x, -29.5, 0, h);
  // sisi kiri (x -19) dan kanan (x +20): menghadap ke tengah, rapat dari z -8 sampai 46
  for (let z = -8, i = 0; z <= 46; z += 7.4, i++) { H(i % 2 ? 'rumah_kecil' : 'rumah_tingkat_npc', -19.5, z, Math.PI / 2, i % 2 ? K_ : T_); H(i % 2 ? 'rumah_tingkat_npc' : 'rumah_kecil', 20.5, z, -Math.PI / 2, i % 2 ? T_ : K_); }
  for (let z = -4, i = 0; z <= 46; z += 9.2, i++) { H(i % 2 ? 'rumah_tingkat_npc' : 'rumah_kecil', -27.5, z, Math.PI / 2, i % 2 ? T_ : K_); H(i % 2 ? 'rumah_kecil' : 'rumah_tingkat_npc', 28.5, z, -Math.PI / 2, i % 2 ? K_ : T_); }
  // ujung lapangan (z +54) dan belakangnya
  for (const [x, n, h] of [[-22, 'rumah_tingkat_npc', T_], [-15, 'rumah_kecil', K_], [-8, 'rumah_tingkat_npc', T_], [-1, 'rumah_kecil', K_], [6, 'rumah_tingkat_npc', T_], [13, 'rumah_kecil', K_], [20, 'rumah_tingkat_npc', T_]]) H(n, x, 55, Math.PI, h);
  // tiang listrik + pohon sebagai sela
  for (const [x, z] of [[-14.5, -4], [15.5, -3.5], [-15, 17], [16, 19], [-15.5, 36], [16, 37]]) H('tiang_listrik_01', x, z, x < 0 ? 0.3 : -0.3, 7.6);
  for (const [n, x, z, h] of [['pohon_gede', -16.5, 2, 9.5], ['pohon_kelapa', -17.2, 24, 12], ['pohon_gede', 17.6, 8, 9], ['pohon_kelapa', 17.8, 28, 12], ['pohon_gede', -11, 47, 9], ['pohon_kelapa', 11, 48, 12], ['pohon_gede', -10.8, -11, 9.5], ['pohon_kelapa', 11.2, -11.5, 12], ['pohon_pisang', -15.4, 10, 3.2], ['pohon_pisang', 16.4, 13, 3.2], ['pohon_pisang', -13, -9.6, 3.4], ['pohon_pisang', 14.2, -9.8, 3.4], ['pohon_gede', 24, 14, 9.5], ['pohon_kelapa', -24, 12, 12]]) H(n, x, z, (x * 7 + z * 3) % 6, h);
  globalThis.LAPJOBS = Promise.all(jobs); await globalThis.LAPJOBS; }
// ---- warung
const WBU = WRG.buildWarung({ w: 6.4, d: 4.2, title: 'WARUNG BU WATI', sub: 'GORENGAN - KOPI - ES TEH', wall: '#f2d58e', roof: '#c0583a', trim: '#8a4a2a', door: true, awnA: '#d9473a', awnB: '#fbf1de', seed: 3 }); WBU.group.position.copy(LW(-5.6, 0, -8)); scene.add(WBU.group);
const WKW = WRG.buildWarung({ w: 7.4, d: 4.6, title: 'WARUNG KOH WILIM', sub: 'GORENGAN SERIBU KILO', wall: '#5fb8b0', roof: '#8a3a2a', trim: '#3a5a58', door: false, awnA: '#f2c230', awnB: '#fff7e0', seed: 9 }); WKW.group.position.copy(LW(2.9, 0, -8)); scene.add(WKW.group);
const WPOR = [[LW(-5.6).x, -8, 6.4, 4.2], [LW(2.9).x, -8, 7.4, 4.6]];
globalThis.GROUND_FLOOR = (x, z) => { for (const [cx, cz, w, d] of WPOR) if (Math.abs(x - cx) < w / 2 + 0.2 && z > cz - d && z < cz + 1.65) return 0.14; return 0; };
const WARLIGHT = [WBU.light, WKW.light]; RESETS.push(() => { for (const l of WARLIGHT) l.visible = false; });
globalThis.warungLight = (k) => { for (const l of WARLIGHT) { l.visible = true; l.intensity = 9 * k; } };
// ---- prop besar
const MEJA = E2.buildMejaWarung(); MEJA.group.position.copy(LW(0.2, 0, 2.6)); prop(MEJA.group);
const WAJAN = E2.buildWajanRaksasa({}); WAJAN.group.position.copy(LW(4.1, 0, -2.9)); prop(WAJAN.group);
const HELI = E2.buildHelikopter({ scale: 1 }); prop(HELI.group); HELI.group.position.copy(LW(2, 0, 22));
const DIAM = E2.buildDiamondPlayButton({ size: 0.7, envMap: studioEnv(renderer) }); prop(DIAM.group);
const KOPER = E2.buildKoperUang({ open: 1 }); prop(KOPER.group);
const RAIN = E2.buildHujan({ w: 34, d: 34, h: 16, count: 14000 }); prop(RAIN.group);
const EMBU = EMB.group.children[0].clone(true); EMBU.position.set(0, 0, 0); prop(EMBU);
Object.assign(globalThis, { WBU, WKW, MEJA, WAJAN, HELI, DIAM, KOPER, RAIN, EMBU, E2 });
// ---- kacamata hitam Ucup (dipasang di bidang wajah terukur; fungsi murni dari pose)
const SGL = (() => { const g = new THREE.Group(), blackM = new THREE.MeshStandardMaterial({ color: '#0d0e12', roughness: 0.18, metalness: 0.2, envMapIntensity: 1.6 }), frameM = new THREE.MeshStandardMaterial({ color: '#17181d', roughness: 0.4 });
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new RoundedBoxGeometry(0.115, 0.078, 0.02, 3, 0.02), blackM); l.position.set(s * 0.064, 0, 0.01); g.add(l); const fr = new THREE.Mesh(new RoundedBoxGeometry(0.125, 0.088, 0.012, 3, 0.02), frameM); fr.position.set(s * 0.064, 0, 0.0); g.add(fr);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.16), frameM); arm.position.set(s * 0.128, 0.01, -0.07); g.add(arm); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.012), frameM); br.position.set(0, 0.012, 0.004); g.add(br); g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g; })();
prop(SGL);
globalThis.sunglassesOn = (C, on = 1) => { if (on < 0.5) return; const ff = faceFrame(C), sc = C === ucup ? 1.0 : 1.1; SGL.visible = true; SGL.scale.setScalar(sc); SGL.position.copy(ff.c).addScaledVector(ff.u, 0.034 * sc).addScaledVector(ff.n, 0.022);
  SGL.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ff.r, ff.u, ff.n)); };
// ---- debu turun (downwash helikopter): titik cokelat muda yang melebar di tanah, murni dari t
const DUSTN = 260, DUSTG = new THREE.BufferGeometry(); DUSTG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DUSTN * 3), 3));
const DUSTP = new THREE.Points(DUSTG, new THREE.PointsMaterial({ color: '#d8c49a', size: 0.55, map: DUST_TEX, transparent: true, opacity: 0.5, depthWrite: false, sizeAttenuation: true, fog: true })); DUSTP.frustumCulled = false; prop(DUSTP);
globalThis.heliDust = (t, c, k) => { if (k < 0.01) return; DUSTP.visible = true; const a = DUSTG.attributes.position; for (let i = 0; i < DUSTN; i++) { const ang = hsh1(i) * 6.283 + t * (0.4 + hsh1(i + 5) * 0.8), u = ((t * (0.35 + hsh1(i + 9) * 0.5) + hsh1(i + 2)) % 1), r = 1.2 + u * (7 + 6 * hsh1(i + 7)) * k, y = 0.1 + 0.9 * u * hsh1(i + 11) * 1.4;
    a.setXYZ(i, c.x + Math.cos(ang) * r, c.y + y, c.z + Math.sin(ang) * r); } a.needsUpdate = true; DUSTP.material.opacity = 0.55 * k; };

// ================= EP2 helper akting =================
const LVP = V3(300, 0, 200), LVW = (x = 0, y = 0, z = 0) => V3(300 + x, y, 200 + z); globalThis.LVW = LVW;
const LV = buildLiving(); LV.group.position.copy(LVP); scene.add(LV.group); LV.group.traverse((o) => { if (o.isPointLight || o.isSpotLight) LV_LIGHTS.push([o, o.intensity]); }); globalThis.LV = LV;
// posisi + arah jalan di sepanjang jalur (salinan rumus pathWalk, tanpa menaruh tokoh): dipakai kamera pelacak
function pathAt(pts, t0, t1, t) { const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i].distanceTo(pts[i - 1]); L.push(d); tot += d; }
  const lin = cl((t - t0) / (t1 - t0)), u = (lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7) * tot; let s = u, i = 0; while (i < L.length - 1 && s > L[i]) { s -= L[i]; i++; }
  const P = pts[i].clone().lerp(pts[i + 1], Math.min(1, s / L[i])), dir = pts[i + 1].clone().sub(pts[i]).setY(0).normalize(); return { P, dir }; }
globalThis.pathAt = pathAt;
const st = (key, P, yaw, t, o = {}) => standAt(key, P, yaw, t, { fixYaw: yaw, ...o }); globalThis.st = st;
// ember dijinjing tangan kanan Ucup (bergoyang pelan, <= 2 Hz)
function holdBucket(C, t, { k = 1, sway = 1 } = {}) { C.root.updateMatrixWorld(true); const p = wpos(C, 'R_Palm'); EMBU.visible = true; EMBU.scale.setScalar(0.9); const hang = 0.58;
  EMBU.position.set(p.x, Math.max(0.02 + (C.root.position.y > 0.05 ? C.root.position.y : 0), p.y - hang), p.z); EMBU.rotation.set(0.05 * Math.sin(t * 6.0) * sway, 0, 0.07 * Math.sin(t * 4.3 + 1) * sway); EMBU.updateMatrixWorld(true); }
globalThis.holdBucket = holdBucket;
// HP dipegang kedua tangan di depan dada, layar menghadap kepala pemegang, kamera belakang menghadap target
function holdPhone(C, target, t, { up = 0.0, dist = 0.34, off = 0, k = 1 } = {}) { C.root.updateMatrixWorld(true); const { f, l } = basis(C), hd = wpos(C, 'Head'), c = hd.clone().addScaledVector(f, dist).add(V3(0, -0.2 + up, 0)).addScaledVector(l, off);
  for (const P of ['L_', 'R_']) armPalm(C, P, c.clone().addScaledVector(l, P === 'L_' ? 0.075 : -0.075), 0.0, S_(P) * 0.5, -0.2);
  const tg = target.clone().sub(c).setY(0).normalize(); PH.group.visible = true; PH.setMode('off'); PH.group.scale.setScalar(2.2); PH.group.position.copy(c).addScaledVector(f, 0.04);
  const nrm = f.clone().negate(), uu = V3(0, 1, 0), xx = V3().crossVectors(uu, nrm).normalize(); PH.group.quaternion.copy(mkBasis(xx, V3().crossVectors(nrm, xx).normalize(), nrm)); PH.group.updateMatrixWorld(true); PH.update(t); }
globalThis.holdPhone = holdPhone;
// gestur umum (tanpa klip): tangan terbuka lebar ke samping, tunjuk ke titik, koper dijinjing
function spread(C, k, up = 0.12) { if (k <= 0.001) return; for (const P of ['L_', 'R_']) armPalm(C, P, at(C, P + 'Upperarm', 0.18, S_(P) * C.armL * 0.92, C.armL * up), 0.1, S_(P) * 0.6, -0.1); }
globalThis.spread = spread;
function holdKoper(C, t, { open = 0, side = 'R_' } = {}) { C.root.updateMatrixWorld(true); const p = wpos(C, side + 'Palm'), { f } = basis(C), an = KOPER.anchors; KOPER.group.visible = true; KOPER.setOpen(open); KOPER.group.rotation.set(0, Math.atan2(f.x, f.z), 0); KOPER.group.updateMatrixWorld(true);
  const hl = an.handle.clone().applyQuaternion(KOPER.group.quaternion); KOPER.group.position.copy(p).sub(hl); KOPER.group.position.y = Math.max(KOPER.group.position.y, C.root.position.y + 0.02); KOPER.group.updateMatrixWorld(true); }
globalThis.holdKoper = holdKoper;
// tongkat pengaduk raksasa (Koh Wilim): silinder kayu + daun pengaduk, dari titik pegang ke ujung di dalam wajan
const STIR = (() => { const g = new THREE.Group(), wd = new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.7 }); const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 1, 10), wd); rod.rotation.x = Math.PI / 2; rod.position.z = 0.5; rod.castShadow = true; g.add(rod);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.42), wd); pad.position.set(0, 0, 1.0); pad.castShadow = true; g.add(pad); return g; })(); prop(STIR);
function stirStick(a, b) { STIR.visible = true; const d = b.clone().sub(a), L = d.length(); STIR.position.copy(a); STIR.lookAt(b); STIR.scale.set(1, 1, L); STIR.children[1].scale.set(1, 1, 1 / L); STIR.updateMatrixWorld(true); }
globalThis.stirStick = stirStick;
const GOR = [0, 1].map((i) => { const m = new THREE.Mesh(rbox2(0.13, 0.045, 0.085, 0.015), new THREE.MeshStandardMaterial({ color: i ? '#c98a3a' : '#e0b04a', roughness: 0.6 })); m.castShadow = true; prop(m); return m; });
function rbox2(w, h, d, r) { return new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)); }
globalThis.GOR = GOR;

// CU dengan arah kamera ABSOLUT (az = sudut dunia dari wajah ke kamera, atan2(x, z)); untuk adegan padat di mana "depan wajah" terhalang lawan bicara
function CUW(C, t0, t1, { az = 0, hf = 0.9, hf1 = null, fov = 30, dy = 0.0, fy = 0.36, tm = null, kind = 'cu', push = false, dof = 0.0045 } = {}) {
  hf *= HFK; if (hf1 !== null) hf1 *= HFK; hf1 = push ? (hf1 ?? hf) : hf; return { kind, t0, t1, dof, maxblur: 0.009, keys: () => { POSEAT(tm ?? (t0 + t1) / 2); const fc = fcp(C), dist = Math.max(hf, hf1) / (2 * Math.tan(fov * Math.PI / 360)), pos = fc.clone().add(V3(Math.sin(az) * dist, dy, Math.cos(az) * dist)), tg = V3(fc.x, fc.y - (0.5 - fy) * Math.max(hf, hf1), fc.z);
    const f0 = 2 * Math.atan(hf / (2 * dist)) * 180 / Math.PI, f1 = 2 * Math.atan(hf1 / (2 * dist)) * 180 / Math.PI; return Math.abs(f0 - f1) < 0.01 ? [K(t0, pos, tg, f0, 'hold'), K(t1, pos, tg, f0, 'hold')] : [K(t0, pos, tg, f0, 'flow'), K(t1, pos, tg, f1, 'flow')]; } }; }
globalThis.CUW = CUW;

// overlay PERMANEN (stage() mengosongkan OVER tiap frame, jadi overlay level-berkas harus lewat sini; digambar di _tk2_z sesudah OVER)
globalThis.POV = []; const overlayP = (fn) => globalThis.POV.push(fn); globalThis.overlayP = overlayP;

// ---- ekstra warga: Reyhan, Mawar, Budi, Pak RT, Pak Wowo berdiri di sekeliling lapangan (semua tokoh model Irav masuk frame)
const EXP = { rey: LW(-15.5, 0, -2.0), mawar: LW(-15.0, 0, 7.5), budi: LW(10.8, 0, -3.2), pakrt: LW(9.6, 0, 6.6), wowo: LW(12.8, 0, 1.0) };
const EXC = { rey: rey, mawar: mawar, budi: budi, pakrt: pakrt, wowo: wowo }, SHELTER = { rey: LW(-8.6, 0.14, -6.7), mawar: LW(-7.0, 0.14, -6.7), pakrt: LW(-5.3, 0.14, -6.9), budi: LW(6.2, 0.14, -6.9), wowo: LW(4.7, 0.14, -6.9) };
function extras(t, { focus = LW(0, 0, 3), look = null, wave = 0, flee = null, expr = 'surprised', only = null } = {}) {
  Object.keys(EXP).forEach((k, i) => { if (only && !only.includes(k)) return; const C = EXC[k], P = EXP[k]; const yawF = yawFrom(P, focus);
    if (flee !== null && t >= flee + 0.1 * i) { const t0 = flee + 0.1 * i, to = SHELTER[k], d = to.distanceTo(P), t1 = t0 + Math.max(1.3, d / 4.2); const lin = cl((t - t0) / (t1 - t0)), Q = P.clone().lerp(to, lin);
      place(C, Q, yawFrom(P, to)); if (lin < 1) { play(C, 'run', (t - t0) * 1.15); upright(C); } else { play(C, 'standing_relax', t); upright(C); } if (k === 'budi') C.setFace({ expr: 'surprised', open: 0.6, blink: 0 }); return; }
    st(k, P, yawF, t, { expr: k === 'budi' ? expr : undefined });
    if (wave > 0.01) { play(C, ['wave_goodbye_01', 'wave_goodbye_02', 'greet_01', 'greet_02', 'greet_03'][i % 5], ((t - 6.5) * (0.9 + 0.1 * i) + i * 0.7) % 3, { weight: wave * 0.9 }); upright(C); }
    else if (look) lookAtPoint(C, look, 0.85);
    else lookAtPoint(C, focus.clone().add(V3(0, 1.0, 0)), 0.7); }); }
globalThis.extras = extras;

// cahaya siang (revisi Irav 8 Des: "bagusin kualitas cahaya"): kunci hangat lebih kuat dari kiri-depan (bayangan jelas), fill biru lebih rendah (kontras), kabut tipis, hitam tidak terlalu terangkat
globalThis.LIGHT_DAY = { sun: 1.7, ex: 0.86, hemi: 0.6, sunDir: [-0.5, 0.6, 0.6], liftR: 0.004, liftG: 0.005, liftB: 0.012, gainR: 0.98, gainG: 0.97, gainB: 0.95, sat: 0.85, satHi: 0.6, fogNear: 60, fogFar: 260, vig: 0.2, cream: 0.2, shA: 0.05 };
const LIGHT_DAY = globalThis.LIGHT_DAY;
