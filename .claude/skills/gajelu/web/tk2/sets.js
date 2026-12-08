// ================= EP1 sets (sementara: kamar + laptop + HP) =================
const TKM = await import('./gjterkenal.js'); globalThis.TKAPI = TKM;
const KP = V3(300, 0, 0);      // kamar Satria (bingkai lokal: lantai y=0, x -2.2..2.2, z -1.9..1.9; sisi kamera +z)
const KM = TKM.buildKamar({ night: true, lampOn: false, closed: false }); KM.group.position.copy(KP); scene.add(KM.group); KM.setCutaway(true);
const LAP = TKM.buildLaptop({ open: 1.85 }); LAP.group.position.copy(KM.anchors.laptop); KM.group.add(LAP.group); LAP.showCharger(true);
const PH = TKM.buildPhone({}); await PH.ready(); scene.add(PH.group);
const KW = (x = 0, y = 0, z = 0) => V3(300 + x, y, z);
globalThis.TKUPDATE = (t) => { KM.update(t); };
Object.assign(globalThis, { KM, LAP, PH });

// ================= POSE REBAHAN MIRING (koreksi Irav 6 Des: bukan telentang; miring, kepala di bantal, satu tangan memegang HP di depan wajah) =================
// Karakter berbaring di sisi kirinya: kepala ke dinding belakang (-z), wajah ke +x (sisi kasur / kamera), lutut menekuk (campuran klip 'sit'), batang tubuh melengkung (curl),
// tangan kanan (sisi atas) memegang HP lewat IK + tangan bulat, tangan kiri menumpu di bawah bantal. Semua fungsi murni dari t.
const mkBasis = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
const SIDEQ = mkBasis(V3(0, -1, 0), V3(0, 0, -1), V3(1, 0, 0));      // lokal x(kiri) -> bawah, y(atas) -> -z (kepala), z(depan) -> +x
const LIE = { head: KW(-1.36, 0.745, -1.43), curl: 0.55, knees: 0.5, phoneOff: V3(0.32, -0.1, 0.06) };
function lieSide(C, t, o = {}) {
  const L = { ...LIE, ...o }; resetPose(C); C.root.visible = true; C.blob.visible = false;
  clipPose(C, MOTIONS, 'idle', t * 0.5, {}); clipPose(C, MOTIONS, 'sit', 99, { weight: L.knees, loop: false });
  C.root.quaternion.copy(SIDEQ); C.root.position.set(0, 0, 0); C.root.updateMatrixWorld(true);
  const br = Math.sin(t * 1.6) * 0.012;                                  // napas halus (<= 0,3 Hz): dada naik-turun
  rotWorld(B(C, 'Spine01'), V3(0, 1, 0), L.curl * 0.5); rotWorld(B(C, 'Spine02'), V3(0, 1, 0), L.curl * 0.5 + br); C.root.updateMatrixWorld(true);
  const h = wpos(C, 'Head'); C.root.position.add(L.head.clone().sub(h)); C.root.updateMatrixWorld(true);
  return L;
}
// kepala diputar pada SUMBU ATAS KEPALA (sumbu Y lokal tulang Head, di dunia = sumbu atas tubuh yang berbaring) sampai wajah (+Z lokal Head) menghadap titik target
const HEADAX = new Map(); function headAxes(C) { if (HEADAX.has(C)) return HEADAX.get(C); const p = C.root.position.clone(), r = C.root.rotation.clone(); resetPose(C); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); C.root.updateMatrixWorld(true); const q0 = C.bones.Head.getWorldQuaternion(new THREE.Quaternion()).invert();
  const ax = { f: V3(0, 0, 1).applyQuaternion(q0), u: V3(0, 1, 0).applyQuaternion(q0) }; C.root.position.copy(p); C.root.rotation.copy(r); C.root.updateMatrixWorld(true); HEADAX.set(C, ax); return ax; }
headAxes(sat);
function faceToward(C, target, w = 1) { C.root.updateMatrixWorld(true); const hb = C.bones.Head, ax = headAxes(C), q = hb.getWorldQuaternion(new THREE.Quaternion()), A = ax.u.clone().applyQuaternion(q).normalize(), cur = ax.f.clone().applyQuaternion(q), hp = wpos(C, 'Head'), tg = target.clone().sub(hp).normalize();
  const pc = cur.clone().addScaledVector(A, -cur.dot(A)).normalize(), pt = tg.clone().addScaledVector(A, -tg.dot(A)).normalize(), ang = Math.atan2(A.dot(V3().crossVectors(pc, pt)), pc.dot(pt)); rotWorld(hb, A, ang * w); C.root.updateMatrixWorld(true); }
globalThis.faceToward = faceToward;
function lieHold(C, t, L, { phone = true, thumbOn = true, rest = false } = {}) {
  if (Q.get('ft') === '1') faceToward(C, wpos(C, 'Head').add(L.phoneOff), 1);      // wajah menghadap HP/kamera (bukan ke langit-langit)
  const face = wpos(C, 'Head').add(V3(0, 0, -0.10)), phoneP = face.clone().add(L.phoneOff), n = face.clone().sub(phoneP).normalize();
  // tangan kiri (di bawah): menumpu di bawah bantal, di depan dada
  const lk2 = t < 2.6 ? 1 - E3(1.9, 2.6, t) : 0, lt = wpos(C, 'Head').add(V3(0.1, -0.13, 0.12).lerp(V3(-0.12, -0.38, -0.08), lk2)); hand(C, 'L_', lt, { n: V3(0, 1, 0) });      // hook: tangan kiri di bawah bantal (di luar frame), bukan kepalan di bawah dagu
  const rk = rest === 'hook' ? (t < 1.9 ? 1 - E3(1.1, 1.9, t) : 0) : rest ? 1 : 0, restT = wpos(C, 'Head').add(V3(0.0, -0.28, 0.3)), phT = phoneP.clone().addScaledVector(n, -0.03), palmT = restT.clone().lerp(phT, 1 - rk);      // rk: 1 = tangan istirahat (HP belum ada), 0 = memegang HP; 'hook' = HP terangkat halus 1.1-1.9 s
  hand(C, 'R_', palmT, { n: V3(0, 1, 0).lerp(n, 1 - rk).normalize() });
  if (rk < 0.5) try { setHand(C, 'R_', 'genggam-botol', 1, { r: 0.05 }); } catch (e) {}
  C.root.updateMatrixWorld(true);
  PH.group.visible = phone; globalThis.__rk = rk; if (phone) { PH.group.scale.setScalar(2.2); const pp = wpos(C, 'R_Palm').addScaledVector(n, 0.06), up = V3(0, 0, -1).addScaledVector(n, 0.0), zx = n.clone(), yx = up.clone().sub(zx.clone().multiplyScalar(up.dot(zx))).normalize(), xx = V3().crossVectors(yx, zx);
    PH.group.position.copy(pp); PH.group.quaternion.copy(mkBasis(xx, yx, zx)); PH.group.updateMatrixWorld(true); PH.update(t); const bk = 0.45 + 1.1 * PH.light.intensity; PH.light.intensity = 0; phoneBeams(pp.clone().addScaledVector(n, 0.03), n, face, t, bk); KM.setPhoneLight(t < 2.0 ? face.clone().add(V3(0.4, -0.12, 0.06)) : pp.clone().addScaledVector(n, 0.12), t < 2.0 ? 1.4 + 1.2 * E3(1.3, 2.0, t) : PHS_ON ? 2.8 : 9.0);
    if (PHS_ON) { PHS.visible = true; PHS.position.copy(t < 2.0 ? face.clone().add(V3(0.46, 0.0, 0.02)) : pp.clone().addScaledVector(n, 0.05)); PHP.visible = true; PHP.position.copy(PHS.position); PHP.intensity = 0.5; PHS.target.position.copy(face).add(V3(0, 0.0, 0.04)); PHS.target.updateMatrixWorld(); PHS.intensity = t < 2.0 ? 1.2 + 0.5 * E3(1.3, 2.0, t) : 1.7; } }
  return { face, phoneP, n };
}
Object.assign(globalThis, { lieSide, lieHold, LIE, SIDEQ });
// cahaya kamar: state (fungsi t dari scene) + peredam malam (k) untuk bulan/hemi jendela; phone = kekuatan sorot HP
function kamarLight({ lamp = 0, phone = 0, k = 0.3, morning = 0, nightLamp = 0, deskLamp = 0, monitor = 0 } = {}) {
  KM.setState({ lamp, phone, morning, nightLamp, deskLamp, monitor }); const dim = 1 - (1 - k) * (1 - Math.max(lamp, morning)); KM.lights.moon.intensity *= dim; KM.lights.hemi.intensity *= dim; }
globalThis.kamarLight = kamarLight;

// ================= BERKAS SINAR HP (volumetrik palsu, ala Kacaurus): 8 kerucut tipis aditif dari layar ke wajah/pipi/bantal + debu =================
// Gradien alpha memudar menjauhi layar; tebal/terang bervariasi; kedip halus = fungsi t x kecerahan layar (tanpa acak per frame). ?beam=0 mematikan. Arah ke pipi/dahi/dagu/bantal (tidak menutup mata).
const BEAM_ON = Q.get('beam') === '1';      // kerucut 3D dimatikan (default); berkas sekarang = overlay 2D (raysOverlay di s01.js)
const BEAMG = new THREE.Group(); BEAMG.visible = false; scene.add(BEAMG);
const BEAM_TEX = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#8a96a8'); gr.addColorStop(1, '#000000'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const BEAM_TH = [0.05, 0.02, 0.032, 0.016, 0.048, 0.02, 0.03, 0.016], BEAM_OP = [1.0, 0.8, 1.0, 0.6, 1.0, 0.7, 0.8, 0.55], BEAM_L = [0.7, 0.7, 0.85, 0.8, 0.95, 0.75, 0.9, 0.6];
const BEAMS = BEAM_TH.map((r, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.003, r, BEAM_L[i], 12, 1, true), new THREE.MeshBasicMaterial({ color: '#cfe0ff', map: BEAM_TEX, transparent: true, opacity: BEAM_OP[i], blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 6; BEAMG.add(m); return m; });
const DUST_N = 40, DUST_G = new THREE.BufferGeometry(); DUST_G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DUST_N * 3), 3));
const DUST_TEX = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
const DUST = new THREE.Points(DUST_G, new THREE.PointsMaterial({ color: '#dfeaff', size: 0.012, map: DUST_TEX, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, fog: false, toneMapped: false })); DUST.frustumCulled = false; BEAMG.add(DUST);
RESETS.push(() => { BEAMG.visible = false; });
const hsh1 = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function phoneBeams(pp, n, face, t, k = 1) {
  if (!BEAM_ON) return; BEAMG.visible = true; const side = V3().crossVectors(V3(0, 1, 0), n).normalize(), up = V3().crossVectors(n, side).normalize();
  const DS = [[0, -0.15], [0.7, 0.15], [-0.7, 0.2], [0.3, -0.7], [-0.4, -0.7], [1.5, -0.3], [-1.5, -0.2], [0.1, 0.9]], dirs = [];
  BEAMS.forEach((m, i) => { const d = n.clone().addScaledVector(side, DS[i][0]).addScaledVector(up, DS[i][1]).normalize(); dirs.push(d);
    m.position.copy(pp).addScaledVector(d, BEAM_L[i] / 2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().negate());
    const fl = 0.8 + 0.2 * Math.sin(t * 2.3 + i * 1.7) * Math.cos(t * 1.1 + i); m.material.opacity = BEAM_OP[i] * Math.min(1.4, k) * fl; });
  const a = DUST_G.attributes.position;
  for (let i = 0; i < DUST_N; i++) { const b = i % 8, d = dirs[b], s = (0.1 + 0.9 * ((hsh1(i) + t * 0.05 * (0.5 + hsh1(i + 9))) % 1)) * BEAM_L[b], lat = (hsh1(i + 3) - 0.5) * BEAM_TH[b] * 1.6 * (s / BEAM_L[b]), dr = Math.sin(t * 0.9 + i) * 0.006;
    a.setXYZ(i, pp.x + d.x * s + side.x * lat + up.x * dr, pp.y + d.y * s + side.y * lat + up.y * dr + dr, pp.z + d.z * s + side.z * lat + up.z * dr); }
  a.needsUpdate = true; DUST.material.opacity = 0.7 * Math.min(1.2, k); }
Object.assign(globalThis, { phoneBeams });

// ---- pengukuran langsung bidang wajah: mesh wajah (PlaneGeometry di bawah tulang Head, tekstur = C.face.t); normal = +Z lokal mesh, keluar dari kepala ----
const FACEMESH = new Map();
function faceFrame(C) { if (!FACEMESH.has(C)) { let m = null; C.bones.Head.traverse((o) => { if (o.isMesh && o.material && o.material.map && C.face && o.material.map === C.face.t) m = o; }); FACEMESH.set(C, m); }
  const m = FACEMESH.get(C); m.updateWorldMatrix(true, false); const q = m.getWorldQuaternion(new THREE.Quaternion()); return { c: m.getWorldPosition(V3()), n: V3(0, 0, 1).applyQuaternion(q), r: V3(1, 0, 0).applyQuaternion(q), u: V3(0, 1, 0).applyQuaternion(q) }; }
const HOOKD = V3(0.85, 0.3, 0.4).normalize();      // arah dari wajah ke kamera hook (sisi dagu/kaki, di atas): HP di +x tampak di tepi frame
// memutar kepala dengan quaternion tujuan: normal wajah -> arah ke kamera hook (blend w)
function hookTurn(C, w) { const ff = faceFrame(C), Q = new THREE.Quaternion().setFromUnitVectors(ff.n, HOOKD), Qw = new THREE.Quaternion().slerp(Q, w), hb = C.bones.Head, qw = hb.getWorldQuaternion(new THREE.Quaternion()), pq = hb.parent.getWorldQuaternion(new THREE.Quaternion());
  hb.quaternion.copy(pq.invert().multiply(Qw.multiply(qw))); C.root.updateMatrixWorld(true); }
Object.assign(globalThis, { faceFrame, hookTurn, HOOKD });

// ================= LOKASI LAIN =================
const mkL = (geo, mat, par, p = [0, 0, 0], r = null) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (r) m.rotation.set(...r); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
const stdM = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
function diorama(cx, cz, groundCol, { sky = true } = {}) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(160, 120), new THREE.MeshStandardMaterial({ color: groundCol, roughness: 1 })); g.rotation.x = -Math.PI / 2; g.position.set(cx, -0.0, cz); g.receiveShadow = true; scene.add(g);
  if (sky && globalThis.SKYMESH) { const sk = new THREE.Mesh(globalThis.SKYMESH.geometry, globalThis.SKYMESH.material); sk.position.set(cx, 0, cz); sk.renderOrder = -10; scene.add(sk); } return g; }
const _G = (list) => list; globalThis.GROUND_FLOOR = (x, z) => 0;
// ---- portal laptop -> teras ----
const TKP = await import('./gjtk_portal.js');
const RIG = TKP.makePortalRig(renderer, { W, H }); LAP.setTerasTexture(RIG.texture, { toneMapped: true });
const PORTAL = { roomCam: { pos: KW(0.62, 1.42, -0.12).toArray(), tgt: KW(1.25, 0.98, -1.4).toArray(), fov: 46 }, terasCam: { pos: [-9.2, 1.75, -23.3], tgt: [-9.2, 0.95, -14.65], fov: 62 }, zPost: 0.4 };
PORTAL.cfg = { laptop: LAP, roomCam: PORTAL.roomCam, terasCam: PORTAL.terasCam, zPost: PORTAL.zPost };
// ---- teras: tokoh berdiri di teras kuning (rumah hero; pagar disembunyikan di _tk_a) ----
{ const EP = await import('./gjep4props.js'); await EP.ensureEp4Fonts(); const D = EP.dressTeras(HERO.satria, { w: 9.8, d: 8 }); globalThis.TDRESS = D.group; }
const TSP = { sat: [-9.2, -14.45], ucup: [-10.0, -14.95], rey: [-10.95, -14.5], adit: [-8.4, -14.95], budi: [-7.55, -14.5], mawar: [-6.55, -14.95] };
const TPOS = (n) => V3(TSP[n][0], 0, TSP[n][1]);
// ---- kebun pisang (puisi) di (-300,0,0) ----
const PSG = V3(-300, 0, 0); diorama(-300, 0, '#8fae62');
const BANANAS = []; for (const [x, z, s, r] of [[-2.2, -3.0, 0.62, 0.3], [0.0, -3.7, 0.7, 1.4], [2.3, -3.1, 0.6, 2.2], [-4.2, -4.6, 0.7, 0.8], [4.0, -4.7, 0.66, 3.0], [-1.2, -6.5, 0.7, 2.0], [1.6, -6.8, 0.66, 4.0]]) { const B = TKM.buildBananaTree({}); B.group.position.set(-300 + x, 0, z); B.group.rotation.y = r; B.group.scale.setScalar(s); scene.add(B.group); BANANAS.push(B); }
{ const jobs = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + 0.4, r = 22 + (i * 7) % 9; jobs.push(tripoProp(scene, i % 3 ? 'pohon_gede' : 'pohon_kelapa', [-300 + Math.cos(a) * r, 0, Math.sin(a) * r], a * 2, i % 3 ? 6 : 8)); } await Promise.all(jobs); }
const STOOLS = [0, 1].map((i) => { const s = new THREE.Group(); const c = ['#d96f5a', '#5f93b8'][i]; mkL(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), stdM(c, 0.5), s, [0, 0.43, 0]); for (let k = 0; k < 4; k++) mkL(new THREE.CylinderGeometry(0.02, 0.016, 0.42, 6), stdM(c, 0.5), s, [Math.cos(k * 1.57 + 0.78) * 0.13, 0.21, Math.sin(k * 1.57 + 0.78) * 0.13]); scene.add(s); s.visible = false; return s; });
// kamera perekam di tripod: ponsel gelap + LED REC (fisik), dipakai puisi / mi / halaman malam
function buildRecCam() { const g = new THREE.Group(), m = stdM('#2d3036', 0.6); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; mkL(new THREE.CylinderGeometry(0.012, 0.016, 0.95, 6), m, g, [Math.cos(a) * 0.12, 0.47, Math.sin(a) * 0.12], null).quaternion.setFromUnitVectors(V3(0, 1, 0), V3(-Math.cos(a) * 0.2, 0.95, -Math.sin(a) * 0.2).normalize()); }
  mkL(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 10), m, g, [0, 0.96, 0]); const ph = new THREE.Group(); ph.position.set(0, 1.12, 0); g.add(ph); mkL(new RoundedBoxGeometry(0.17, 0.34, 0.03, 2, 0.02), stdM('#15161c', 0.3), ph);
  const scr = mkL(new THREE.PlaneGeometry(0.15, 0.32), new THREE.MeshBasicMaterial({ color: '#0a0b10', toneMapped: false }), ph, [0, 0, -0.0165]); scr.rotation.y = Math.PI;
  const led = mkL(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2a22', toneMapped: false }), ph, [0.05, 0.14, -0.022]); const lens = mkL(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 14), stdM('#101018', 0.2), ph, [0, 0.1, 0.02], [Math.PI / 2, 0, 0]); lens.visible = true;
  const ll = new THREE.PointLight('#ff3a2a', 0, 1.2, 2); ll.position.set(0.05, 0.14, -0.06); ph.add(ll); g.userData = { led, ll, ph }; g.visible = false; scene.add(g); return g; }
const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
const RECS = [buildRecCam(), buildRecCam()]; RECS.forEach((r) => PROPS.push(r));
// ---- dapur (mi) di (300,0,-90) ----
const { buildKitchen } = await import('./gjrooms.js');
const KTP = V3(300, 0, -90), KTW = (x = 0, y = 0, z = 0) => V3(300 + x, y, -90 + z);
const KIT = buildKitchen(); KIT.group.position.copy(KTP); scene.add(KIT.group);
const KOM = TKM.buildKompor({}); KOM.group.position.copy(KTW(0.35, 0, 0.05)); scene.add(KOM.group);
const FIRE = new THREE.PointLight('#ff8a2a', 0, 7, 1.6); FIRE.castShadow = true; FIRE.shadow.mapSize.set(1024, 1024); FIRE.shadow.bias = -0.0008; FIRE.shadow.radius = 4; scene.add(FIRE);
const FIRE2 = new THREE.PointLight('#ffb15a', 0, 4, 2); scene.add(FIRE2);       // pengisi hangat kecil dari sisi (rim oranye di pipi/rambut)
const flick = (t) => 1 + 0.07 * Math.sin(t * 25.8) + 0.05 * Math.sin(t * 39.7 + 1.3) + 0.04 * Math.sin(t * 13.9 + 2.1);      // 4,1 / 6,3 / 2,2 Hz: jumlah sinus tak periodik (deterministik)
function fireAt(t, k) { const p = KOM.group.localToWorld(V3(-0.1, 0.99, 0.0)); FIRE.position.copy(p); FIRE.position.y += 0.1 * k; FIRE.intensity = k > 0.02 ? (3.5 + 12.0 * k) * flick(t) : 0; FIRE2.position.copy(p).add(V3(0.5, 0.05, 0.45)); FIRE2.intensity = k * 4.5 * flick(t + 0.37); }
// ---- teori kerupuk: ruang gelap di (300,0,90), papan investigasi + sorot ----
const TRP = V3(300, 0, 90), TRW = (x = 0, y = 0, z = 0) => V3(300 + x, y, 90 + z);
const TRG = new THREE.Group(); TRG.position.copy(TRP); scene.add(TRG);
{ const wall = stdM('#2a2f4a', 0.95); mkL(new THREE.BoxGeometry(8, 3.2, 0.1), wall, TRG, [0, 1.6, -2.2]); mkL(new THREE.BoxGeometry(0.1, 3.2, 6), wall, TRG, [-4, 1.6, 0.8]); mkL(new THREE.BoxGeometry(0.1, 3.2, 6), wall, TRG, [4, 1.6, 0.8]); mkL(new THREE.BoxGeometry(8, 0.08, 6), stdM('#4a3b34', 0.9), TRG, [0, -0.04, 0.8]); mkL(new THREE.BoxGeometry(8, 0.1, 6), stdM('#20233a', 1), TRG, [0, 3.2, 0.8]); }
const BOARD = TKM.buildTheoryBoard({}); BOARD.group.position.set(0, 0, -1.9); TRG.add(BOARD.group);
const KRP = [TKM.buildKerupuk({ r: 0.11 }), TKM.buildKerupuk({ r: 0.1, seed: 5 })]; KRP.forEach((k) => { k.visible = false; scene.add(k); PROPS.push(k); });
const TSPOT = new THREE.SpotLight('#ffe2b0', 0, 12, 0.55, 0.6, 1.2); TSPOT.position.copy(TRW(1.5, 3.0, 2.2)); TSPOT.target.position.copy(TRW(0, 1.1, -1.0)); scene.add(TSPOT, TSPOT.target); TSPOT.castShadow = true; TSPOT.shadow.mapSize.set(1024, 1024);
const TSPOT2 = new THREE.SpotLight('#ffd9a0', 0, 10, 0.5, 0.7, 1.2); TSPOT2.position.copy(TRW(-1.2, 3.0, 2.0)); TSPOT2.target.position.copy(TRW(-0.6, 1.0, 0.2)); scene.add(TSPOT2, TSPOT2.target);
// ---- halaman malam: ember + kabel di depan teras ----
const EMB = TKM.buildEmberKabel({}); EMB.group.position.set(-8.2, 0, -17.2); scene.add(EMB.group); PROPS.push(EMB.group);
const YARDL = new THREE.PointLight('#ffcf90', 0, 9, 1.6); YARDL.position.set(-9.0, 2.6, -15.2); scene.add(YARDL);      // lampu teras (hangat) di malam hari
const YARDB = new THREE.SpotLight('#9fb4ff', 0, 14, 0.7, 0.8, 1.2); YARDB.position.set(-12.5, 6, -22); YARDB.target.position.set(-8.4, 0, -16.9); scene.add(YARDB, YARDB.target);
const PHS_ON = Q.get('phs') !== '0';
const PHS = new THREE.SpotLight('#d6e6ff', 0, 4.0, 1.15, 1.0, 1.7); PHS.castShadow = true; PHS.shadow.mapSize.set(1024, 1024); PHS.shadow.bias = -0.0006; PHS.shadow.radius = 5; scene.add(PHS, PHS.target);       // sorot layar HP ke wajah: terang dekat sumber, meredup menjauh, bayangan hidung/alis/dagu
const PHP = new THREE.PointLight('#bcd4ff', 0, 5.0, 1.2); scene.add(PHP);      // fill dingin lebar dari layar: dinding/headboard/rak/bantal di belakang kepala ikut tersiram (lebih redup dari wajah)
const LVL = [FIRE, FIRE2, YARDL, YARDB, TSPOT, TSPOT2, PHS, PHP]; globalThis.TKLIGHTS = LVL;
const hideSets = () => { for (const s of STOOLS) s.visible = false; };
Object.assign(globalThis, { TKP, RIG, PORTAL, TSP, TPOS, KOM, FIRE, EMB, BOARD, RECS, STOOLS, KIT });
const _tku = globalThis.TKUPDATE; globalThis.TKUPDATE = (t) => { _tku(t); };

// ================= lampu per-lokasi: dimatikan tiap frame (RESETS), dinyalakan oleh scene =================
const KML = []; KM.group.traverse((o) => { if (o.isLight) KML.push(o); }); const KITL = []; KIT.group.traverse((o) => { if (o.isLight) KITL.push([o, o.intensity]); });
RESETS.push(() => { for (const l of KML) l.visible = false; for (const [l] of KITL) l.visible = false; for (const l of LVL) l.visible = false; PH.group.visible = false; LAP.group.visible = true; });
const kamarOn = () => { for (const l of KML) l.visible = true; };
const _kl = globalThis.kamarLight; globalThis.kamarLight = (o) => { kamarOn(); _kl(o); };
const kitchenLight = (k) => { for (const [l, i0] of KITL) { l.visible = true; l.intensity = i0 * k; } };
// ================= AKTING umum =================
const CK = { sat, ucup, rey, adit, budi, mawar, wati, tuan, koh, pakrt, wowo }, CNM = { SATRIA: sat, UCUP: ucup, REYHAN: rey, ADIT: adit, BUDI: budi, MAWAR: mawar, 'BU WATI': wati, 'TUAN BUAS': tuan, 'KOH WILIM': koh }, IDLEC = { pakrt: 'standing_relax', wowo: 'idle', tuan: 'standing_relax', koh: 'idle', sat: 'standing_relax', ucup: 'idle', rey: 'standing_relax', adit: 'idle', budi: 'fold_arms', mawar: 'idle', wati: 'idle' };
globalThis.POSMAP = () => null;
// berdiri hidup: klip idle per watak, tegak, kepala menoleh ke lawan bicara (orientAt: badan menghadap lawan bicara pada kalimatnya), wajah/mulut hanya milik sendiri
function standAt(key, P, yawBase, t, o = {}) { const C = CK[key], nm = Object.keys(CNM).find((k) => CNM[k] === C);
  const yaw = o.fixYaw !== undefined ? o.fixYaw : orientAt(nm, t, (n) => globalThis.POSMAP(n), yawBase, o.bias ?? 0.5);
  place(C, P, yaw); play(C, o.clip || IDLEC[key], t * 0.8 + CAST.indexOf(C) * 1.3, o.cw ? { weight: o.cw } : {}); upright(C);
  if (o.look) lookAtPoint(C, o.look, o.lw ?? 0.6);
  face(C, t, { expr: o.expr, mouth: o.mouth, brows: o.brows, seed: CAST.indexOf(C) * 0.7 }); return C; }
// pose per-tulang: blending dua pose penuh (rebahan -> duduk -> berdiri)
const snapC = (C) => p3Snap([C])[0];
function applySnap(C, a, b, u) { const nm = Object.keys(C.bones); C.root.position.copy(a.p).lerp(b.p, u); C.root.quaternion.copy(a.r).slerp(b.r, u); nm.forEach((k, i) => C.bones[k].quaternion.copy(a.q[i]).slerp(b.q[i], u)); if (C.bones.Hip && a.hip) C.bones.Hip.position.copy(a.hip).lerp(b.hip, u); C.root.updateMatrixWorld(true); }
const E3 = (a, b, t) => { const k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k); };
const zk = (t0, t1, pos, tg, f0, f1 = f0) => (Math.abs(f0 - f1) < 0.01 && pos.distanceTo(pos) === 0 ? [K(t0, pos, tg, f0, 'hold'), K(t1, pos, tg, f0, 'hold')] : [K(t0, pos, tg, f0, 'flow'), K(t1, pos, tg, f1, 'flow')]);
const POSEAT = (t) => { const S = sceneAt(t); S.perform(t, null); scene.updateMatrixWorld(true); };
const fcp = (C) => { try { return faceFrame(C).c.clone(); } catch (e) { return wpos(C, 'Head').add(V3(0, FACEOFF.get(C) ?? 0.08, 0)); } };
// close-up pada wajah C: kamera di depan wajah (arah hadap badan + ang), tinggi bingkai hf -> hf1 (zoom pelan = fov), lensa diam. Dihitung sekali di frame pertama segmen.
const HFK = 1.7;      // revisi Irav 8 Des: 'kurang atas dan kebesaran' -> bingkai CU 1,7x lebih lebar, wajah lebih ke bawah (ruang untuk topi/rambut)
function CU(C, t0, t1, { hf = 0.9, hf1 = null, fov = 30, ang = 0.4, dy = 0.0, fy = 0.36, tm = null, kind = 'cu', push = false, dof = 0.0045 } = {}) {
  hf *= HFK; if (hf1 !== null) hf1 *= HFK; hf1 = push ? (hf1 ?? hf) : hf; /* lensa DIAM kecuali push:true */ return { kind, t0, t1, dof, maxblur: 0.009, keys: () => { POSEAT(tm ?? (t0 + t1) / 2); const fc = fcp(C), f = basis(C).f, a = Math.atan2(f.x, f.z) + ang, dist = Math.max(hf, hf1) / (2 * Math.tan(fov * Math.PI / 360)), pos = fc.clone().add(V3(Math.sin(a) * dist, dy, Math.cos(a) * dist)), tg = V3(fc.x, fc.y - (0.5 - fy) * Math.max(hf, hf1), fc.z);
    const f0 = 2 * Math.atan(hf / (2 * dist)) * 180 / Math.PI, f1 = 2 * Math.atan(hf1 / (2 * dist)) * 180 / Math.PI; return Math.abs(f0 - f1) < 0.01 ? [K(t0, pos, tg, f0, 'hold'), K(t1, pos, tg, f0, 'hold')] : [K(t0, pos, tg, f0, 'flow'), K(t1, pos, tg, f1, 'flow')]; } }; }
// OTS: kamera di belakang bahu pendengar (lis) menghadap pembicara (spk)
function OTSH(spk, lis, t0, t1, { back = 1.0, side = 0.45, dy = 0.25, fov = 32, hf1 = 1, ty = -0.05, kind = 'ots', tm = null } = {}) { back *= 1.45; side *= 1.15; dy += 0.12; ty -= 0.1; return { kind, t0, t1, dof: 0.0035, maxblur: 0.009, keys: () => { POSEAT(tm ?? (t0 + t1) / 2); const s = fcp(spk), l = fcp(lis); const k0 = camOTS(t0, s, l, { back, side, dy, fov, ty }); const k1 = camOTS(t1, s, l, { back: back * hf1, side, dy, fov, ty }); return hf1 === 1 ? [{ ...k0, ease: 'hold' }, { ...k0, t: t1, ease: 'hold' }] : [k0, k1]; } }; }
// two-shot / wide statis atau gerak pelan: titik + target + fov (konstanta world)
const WIDE = (t0, t1, p0, g0, f0, p1 = p0, g1 = g0, f1 = f0, kind = 'wide') => ({ kind, t0, t1, dof: 0.0025, maxblur: 0.007, keys: [K(t0, p0, g0, f0, p0 === p1 && g0 === g1 && f0 === f1 ? 'hold' : 'inout'), K(t1, p1, g1, f1, p0 === p1 && g0 === g1 && f0 === f1 ? 'hold' : 'inout')] });
Object.assign(globalThis, { standAt, CK, CNM, snapC, applySnap, E3, POSEAT, fcp, CU, OTSH, WIDE, kitchenLight, fireAt, flick });

// ---- kubah langit malam (halaman malam): digambar di belakang semua benda, mengikuti kamera ----
const NDOME = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#1c2350'); gr.addColorStop(0.55, '#3a3f78'); gr.addColorStop(1, '#6a6a96'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.SphereGeometry(120, 24, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthTest: false, depthWrite: false })); m.renderOrder = -9; m.frustumCulled = false; m.visible = false; scene.add(m); return m; })();
RESETS.push(() => { NDOME.visible = false; });
const nightOn = () => { NDOME.visible = true; NDOME.position.copy(cam.position); };
const FOGK = ['liftR', 'liftG', 'liftB', 'gainR', 'gainG', 'gainB', 'shA', 'shMulR', 'shMulG', 'shMulB', 'shMulW', 'sat', 'satHi', 'knee', 'vig', 'fog', 'fogNear', 'fogFar', 'hemiSky', 'cream'];
const fogify = (L, old = {}) => { if (!FOGMODE) return L; const o = { ...L }; for (const k of FOGK) delete o[k]; const r = { ...o, ...old }; const K = 0.6; for (const k of ['liftR', 'liftG', 'liftB', 'shA']) if (r[k] != null) r[k] *= K; for (const k of ['gainR', 'gainG', 'gainB']) if (r[k] != null) r[k] = 1 - (1 - r[k]) * K; if (r.sat != null) r.sat = r.sat + (1 - r.sat) * 0.2; return r; };   // kabut dikurangi ~40% (Irav)      // FOGMODE (default) = grade/kabut lama; arah key, rim, bounce, bayangan tegas tetap
globalThis.fogify = fogify;
const LT_MALAM = fogify({ sun: 0.12, sunCol: '#8fa8ff', sunDir: [-0.5, 0.7, -0.3], hemi: 0.5, hemiSky: '#5f78d0', hemiGnd: '#4a3d58', ex: 0.92, fog: '#2c3050', rim: 1.0, rimCol: '#a9b4ff', sat: 0.7, shA: 0.0, shMulB: 1.1, shMulW: 0.4, liftR: 0.0, liftG: 0.004, liftB: 0.012, gainR: 1.0, gainG: 0.97, gainB: 0.93 }, { hemiSky: '#7388dc', fog: '#33365a', sat: 0.45 });
Object.assign(globalThis, { nightOn, LT_MALAM, NDOME });
// slot overlay Remotion (kosong; hanya waktu): T1-T3 judul + BYUR! opsional (peta_waktu.json)
globalThis.TK_SLOTS = [{ id: 'T1', teks: 'VIDEO 1: PUISI DI DEPAN POHON PISANG', t0: 91.76, t1: 94.16 }, { id: 'T2', teks: 'VIDEO 2: TUTORIAL MASAK MI', t0: 102.86, t1: 105.26 }, { id: 'T3', teks: 'VIDEO 3: TEORI KONSPIRASI KERUPUK', t0: 111.64, t1: 114.04 }, { id: 'BYUR', teks: 'BYUR!', t0: 144.74, t1: 145.24, opsional: true }];

// objek emas kecil di kasur (bagian grup 'kasur', di bawah dagu pada kamera hook): disembunyikan 0-1.9 s
const GOLD = []; KM.group.updateMatrixWorld(true); KM.props.filter((p) => p.userData && p.userData.prop === 'kasur').forEach((p) => p.traverse((o) => { if (o.isMesh) { const b = new THREE.Box3().setFromObject(o), c = b.getCenter(V3()), sz = b.getSize(V3()); if (c.distanceTo(V3(298.89, 0.5, -1.54)) < 0.25 && sz.length() < 0.6) GOLD.push(o); } }));
RESETS.push(() => { for (const o of GOLD) o.visible = true; }); globalThis.GOLD = GOLD;
