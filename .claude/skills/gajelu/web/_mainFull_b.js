
// ================= EPISODE 1 FULL (81.3 s): every shot follows the narration word by word =================
const { applyCamera, cameraAt } = await import('./camtrack.js');
const SkeletonUtils = await import('three/addons/utils/SkeletonUtils.js');
const END = 81.3;
const { loadMotions } = await import('./jrig.js');
const MO = await loadMotions();                                   // 92 clips from the Mawar files, same skeleton as everyone
const mo = (C, name, t, w = 1) => { if (w > 0.001 && MO.clips[name]) clipPose(C, MO, name, t, { weight: w }); };
const ease3 = (x) => x * x * (3 - 2 * x), expoOut = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const P3 = (a) => V3(a[0], a[1], a[2]);

// ---------- Adit's bike: wheelie pivot + smoke (same rig as the 20 s scene) ----------
let REAR = -1e9;
MOT.root.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let k = 0; k < p.count; k += 3) { const v = toLocal(V3(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(o.matrixWorld)); if (v.y < 0.1 && v.x > REAR) REAR = v.x; } });
REAR -= 0.12;
WH.attach(bike); WH.attach(adit.root);
const EXH = V3(REAR - 0.1, 0.24, -0.15);
const STOP_Z = -16.0;
// Adit's motions: hook (E1), the passing bike under "naik motor lewat" (J), the flashback replay (E2), arriving with the crowd at the end (EC)
const E1 = { sh0: 0.0, sh1: 1.0, stop: 1.2, appr: 1.2, from: 6.5, chk: 1.0, r0: 1.15, r1: 1.55, kick: 1.5, hi: 1.75, go: 2.3 };
const E2 = { sh0: 12.55, sh1: 13.8, stop: 13.9, appr: 1.6, from: 7, chk: 14.25, r0: 14.6, r1: 15.4, kick: 15.95, hi: 17.08, go: 18.15 };
function aditPlan(t) {
  if (t < 2.95) return { E: E1, x: 0.8 };
  if (t < 12.5) return { E: null, x: 0.8, z: -30 + 7.2 * (t - 9.0), speed: 7.2 };          // just riding past (present day)
  if (t < 20.6) return { E: E2, x: 0.8 };
  if (t >= 68.6) return { E: null, x: -0.9, z: 26 - 9 * ease3(Math.min(1, (t - 68.6) / 3.6)), speed: 1.5, heading: -1 };   // rides in with the warga (opposite lane)
  return null;                                                                                  // off stage
}
function bikeZ(t, E) {
  if (t < E.stop) { const u = cl((t - (E.stop - E.appr)) / E.appr); return STOP_Z - E.from * Math.pow(1 - u, 2.0); }
  if (t < E.go) return STOP_Z + 0.06 * ss(E.stop, E.go - 0.05, t);
  const d = t - E.go; return STOP_Z + 0.06 + 0.6 * d + 4.5 * d * d;
}
const pitchAt = (t, E) => !E || t < E.go ? 0 : 0.62 * ss(E.go, E.go + 0.42, t) + 0.05 * Math.sin(9 * (t - E.go)) * ss(E.go + 0.3, E.go + 0.7, t);
const _q = new THREE.Quaternion(), _z = V3(0, 0, 1);
function exhaustWorld(t, E, local = EXH) { const bx = -bikeZ(t, E), p = pitchAt(t, E);
  return toWorld(local.clone().sub(V3(REAR, 0, 0)).applyQuaternion(_q.setFromAxisAngle(_z, -p)).add(V3(bx + REAR, 0, 0))); }
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const PUFFS = [];
for (const E of [E1, E2]) {
  for (let k = 0; k < 22; k++) PUFFS.push({ E, te: E.go - 0.04 + k * 0.045, kind: 'exh', s: hsh(k * 1.7 + E.go) });
  for (let k = 0; k < 10; k++) PUFFS.push({ E, te: E.go + k * 0.04, kind: 'tyre', s: hsh(k * 3.3 + E.go * 2) });
}
const SPR = PUFFS.map(() => { const m = new THREE.SpriteMaterial({ map: smokeTex, color: '#e4e1e6', transparent: true, depthWrite: false, opacity: 0 }); const s = new THREE.Sprite(m); s.visible = false; scene.add(s); return s; });
function smoke(t) {
  PUFFS.forEach((P, i) => { const sp = SPR[i], age = t - P.te;
    const same = (P.E === E1 && t < 2.95) || (P.E === E2 && t >= 12.5 && t < 20.6);
    if (!same || age < 0 || age > 2.6) { sp.visible = false; return; }
    const o = P.kind === 'exh' ? exhaustWorld(P.te, P.E) : exhaustWorld(P.te, P.E, V3(REAR + 0.02, 0.05, (P.s - 0.5) * 0.2));
    const k = (1 - Math.exp(-age * 1.6)) / 1.6;
    const vel = P.kind === 'exh' ? V3((P.s - 0.5) * 0.7, 0.45 + 0.3 * P.s, -0.9 - 0.4 * P.s) : V3((P.s - 0.5) * 1.6, 0.25 + 0.2 * P.s, -0.5 + (P.s - 0.5));
    sp.position.copy(o).addScaledVector(vel, k).add(V3(0, 0.12 * age * age, 0));
    const size = (P.kind === 'exh' ? 0.14 : 0.3) + (P.kind === 'exh' ? 0.85 : 1.3) * (1 - Math.exp(-age * 1.3));
    sp.scale.setScalar(size); sp.material.rotation = P.s * 6 + age * 0.4 * (P.s - 0.5);
    const dc = sp.position.distanceTo(cam.position) - size * 0.5;
    sp.material.opacity = (P.kind === 'exh' ? 0.5 : 0.42) * Math.min(1, age / 0.06) * Math.exp(-age * 1.05) * ss(0.8, 2.2, dc); sp.visible = sp.material.opacity > 0.005; });
}

// ---------- Pak RT's matic: a second rider rig (bike front = local -x), lane +x heading +z ----------
const RIG2 = new THREE.Group(); RIG2.position.set(0.8, 0, 0); RIG2.rotation.y = Math.PI / 2; scene.add(RIG2);
const MRT2 = await loadMotor('motor_rt', 1.6);
const bike2 = new THREE.Group(); MRT2.root.rotation.y = Math.PI; bike2.add(MRT2.root); RIG2.add(bike2);
MRT.root.visible = false;                                                             // the parked one from the 20 s scene is not used
RIG2.updateMatrixWorld(true);
const toL2 = (v) => RIG2.worldToLocal(v.clone()), toW2 = (v) => RIG2.localToWorld(v.clone());
const rc2 = new THREE.Raycaster();
const down2 = (x, z) => { rc2.set(toW2(V3(x, 3, z)), V3(0, -1, 0)); const h = rc2.intersectObject(MRT2.root, true)[0]; return h ? toL2(h.point).y : 0; };
let maxY2 = 0, minX2 = 1e9, maxX2 = -1e9;
MRT2.root.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let k = 0; k < p.count; k += 3) { const v = toL2(V3(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(o.matrixWorld)); maxY2 = Math.max(maxY2, v.y); minX2 = Math.min(minX2, v.x); maxX2 = Math.max(maxX2, v.x); } });
let gL2 = null, gR2 = null;
MRT2.root.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let k = 0; k < p.count; k += 2) { const v = toL2(V3(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(o.matrixWorld));
  if (v.x < minX2 + (maxX2 - minX2) * 0.3 && v.y > maxY2 * 0.6 && v.y < maxY2 * 0.82 && Math.abs(v.z) < 0.42) { if (!gL2 || v.z > gL2.z) gL2 = v; if (!gR2 || v.z < gR2.z) gR2 = v; } } });
const SEAT2 = V3(minX2 + (maxX2 - minX2) * 0.62, 0, 0); SEAT2.y = down2(SEAT2.x, 0);
const GRIP2_L = gL2.clone().add(V3(0.02, 0, -0.05)), GRIP2_R = gR2.clone().add(V3(0.02, 0, 0.05)); GRIP2_L.y = GRIP2_R.y = Math.max(GRIP2_L.y, GRIP2_R.y) - 0.01;
const BOARD2 = down2(minX2 + (maxX2 - minX2) * 0.42, 0.1);
// the matic's stand, folded UP (the punchline: "memangnya saya lagi parkir?")
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 8), new THREE.MeshStandardMaterial({ color: '#2a2a2c', roughness: 0.45, metalness: 0.7 }));
  st.rotation.z = Math.PI / 2 - 0.1; st.position.set(SEAT2.x - 0.1, 0.16, 0.15); st.castShadow = true; bike2.add(st); }
RIG2.add(pakrt.root);                                                                 // Pak RT rides inside RIG2 until he gets off
// whistle prop in his right hand
const whistle = new THREE.Group();
{ const silver = new THREE.MeshStandardMaterial({ color: '#d9dee2', metalness: 0.9, roughness: 0.2, envMapIntensity: 1.5 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 20), silver); body.rotation.z = Math.PI / 2; whistle.add(body);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.016, 0.03), silver); mouth.position.set(0.045, 0.012, 0); whistle.add(mouth);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 14), silver); ring.position.set(-0.03, 0.03, 0); whistle.add(ring);
  whistle.scale.setScalar(1.6); whistle.visible = false; scene.add(whistle); }
// Budi's plastic stool at his "kantor" (bengkel spesialis standar)
const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.42, 16), new THREE.MeshStandardMaterial({ color: '#d8423a', roughness: 0.6 }));
stool.castShadow = stool.receiveShadow = true; scene.add(stool);

// ---------- the crowd: ONE joined black mass behind the main cast (Irav's reference: silhouettes shoulder to shoulder, overlapping, fading out at the feet) ----------
const CLONES = [];
const SIL = new THREE.MeshBasicMaterial({ color: '#0b0a0e', fog: false, transparent: true, depthWrite: true });
SIL.onBeforeCompile = (sh) => {                                       // fade to transparent toward the ground: legs dissolve like the reference
  sh.vertexShader = 'varying float vWY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vWY = (modelMatrix * vec4(transformed, 1.0)).y;');
  sh.fragmentShader = 'varying float vWY;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.a *= mix(0.12, 1.0, smoothstep(0.02, 0.85, vWY));'); };
{ const bases = Array.from({ length: 24 }, (_, i) => [wati, rey, wowo, budi, sat][(i * 3) % 5]);
  bases.forEach((C0, i) => { const root = SkeletonUtils.clone(C0.root); const bones = {}; root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
    const rest = {}; for (const [n, b] of Object.entries(C0.rest)) rest[n] = b.clone();
    const C = { name: C0.name + '_c' + i, root, bones, rest, armL: C0.armL, footY: C0.footY, hipY: C0.hipY, base: C0 };
    root.traverse((o) => { if (o.isMesh) { if (o.material && o.material.polygonOffset) o.visible = false; else { o.material = SIL; o.castShadow = false; o.renderOrder = 1; } } });   // silhouette: black, no painted face
    root.scale.multiplyScalar(0.94 + 0.16 * hsh(i * 7.1)); scene.add(root); CLONES.push(C); }); }
// formation: 3 tight rows (8 per row, 0.34 m apart = overlapping shoulders) right behind the main 4, rows staggered; the whole pack runs in together
const PACK_END = V3(-0.55, 0, 4.25), PACK_START = V3(-0.2, 0, 23.5), PACK_X = V3(1, 0, 0.32).normalize(), PACK_Z = V3(-0.32, 0, 1).normalize();
const CROWD = CLONES.concat([rey, wowo, wati, ucup]).map((C, i) => {
  if (!C.base) { const j = i - CLONES.length, a = 0.25 + (j / 3.5) * 2.35;      // main 4: arc r 2.2 in front of the pack
    const end = V3(1.2 + Math.cos(a + Math.PI / 2) * 1.98, 0, 2.6 + Math.sin(a + Math.PI / 2) * 1.21);
    return { C, start: V3(-1.2 + j * 0.8, 0, 20.5 + hsh(i * 9) * 1.5), end, delay: 0.1 + hsh(i * 2.3) * 0.25, seed: hsh(i * 4.1) * 6 }; }
  const row = i % 3, k = Math.floor(i / 3), off = PACK_X.clone().multiplyScalar((k - 3.5 + (row % 2) * 0.5) * 0.34 + (hsh(i * 1.3) - 0.5) * 0.08).addScaledVector(PACK_Z, row * 0.42 + (hsh(i * 3.7) - 0.5) * 0.1);
  return { C, start: PACK_START.clone().add(off), end: PACK_END.clone().add(off), delay: 0.2 + hsh(i * 2.3) * 0.3, seed: hsh(i * 4.1) * 6 };
});

// ---------- locations ----------
const LA = { rey: V3(1.91, 0, -14.28), wowo: V3(2.83, 0, -15.47), wati: V3(2.35, 0, -16.6), ucup: V3(1.95, 0, -13.6) };        // Jl. Jagang Raya, by the pos ronda
const GM = { gate: V3(-9.6, 0, -14.4), turn: V3(-8.9, 0, -16.3), stop: V3(-5.6, 0, -16.45), pole: V3(-2.75, 0, -16.4) };            // Gang Mawar walk
const LC = { budi: V3(2.65, 0, 1.15), sat: V3(1.85, 0, 2.95), stopZ: 0.55, rtStand: V3(1.75, 0, 0.95) };                          // bengkel spesialis standar
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
const lerpAng = (a, b, u) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * u; };
const hide = (C, v = false) => { C.root.visible = v; if (C.blob) C.blob.visible = v; };
// who speaks when (mouth + talking head windows, from audio/vo_words.json)
const SPK = { rey: [[0, 1.05], [12.55, 13.85]], warga: [[1.75, 2.5], [17.0, 18.05], [72.5, 75.15]], satNarr: [[2.9, 9.0]], sat: [[25.0, 26.8], [29.4, 30.9]],
  budi: [[27.2, 28.6], [31.4, 32.7], [38.55, 39.65], [43.3, 44.3], [60.7, 61.4]], pakrt: [[42.4, 43.05], [48.7, 50.15], [56.3, 58.45]] };
const speaking = (who, t) => SPK[who].some(([a, b]) => t >= a && t <= b);

// ================= ACTING =================
function performAdit(t) {
  const P = aditPlan(t);
  if (!P) { hide(adit); bike.visible = false; return; }
  hide(adit, true); bike.visible = true;
  const E = P.E, heading = P.heading || 1;
  RIG.position.set(P.x, 0, 0); RIG.rotation.y = heading > 0 ? Math.PI / 2 : -Math.PI / 2;
  const zNow = E ? bikeZ(t, E) : P.z;
  const bx = heading > 0 ? -zNow : zNow, speed = E ? Math.abs(bikeZ(t + 0.02, E) - bikeZ(t - 0.02, E)) / 0.04 : P.speed, p = pitchAt(t, E);
  WH.position.set(bx + REAR, 0, 0); WH.rotation.set(0, 0, -p);
  bike.position.set(-REAR, (p > 0.01 ? 0 : 0.003 * Math.sin(t * 23) * Math.min(1, speed)), 0); bike.rotation.set(0, 0, p > 0.01 ? 0 : 0.01 * Math.sin(t * 2.1));
  resetPose(adit); adit.root.rotation.set(0, -Math.PI / 2, 0); adit.root.position.set(-REAR + SEAT.x - 0.1, SEAT.y + 0.04 - adit.hipY, 0); RIG.updateMatrixWorld(true);
  const W = (v) => WH.localToWorld(v.clone().add(V3(-REAR, 0, 0)));
  const qWH = WH.getWorldQuaternion(new THREE.Quaternion()), rw = (v) => v.clone().applyQuaternion(qWH);
  const ev = (k, d = 99) => (E ? E[k] : d);
  const checking = E ? ss(E.chk, E.chk + 0.3, t) * (1 - ss(E.hi + 0.15, E.hi + 0.45, t)) : 0;
  const gun = E ? ss(E.go - 0.15, E.go + 0.2, t) : 0;
  lean(adit, 0.6 + 0.1 * checking + 0.35 * gun, 0.18 * checking);
  const reachOnBar = (Pp, grip) => { const sh = wpos(adit, Pp + 'Upperarm'), g = W(grip), c = W(BAR_C), maxR = adit.armL * 0.97;
    for (let k = 0; k <= 20; k++) { const q = g.clone().lerp(c, k / 20); if (q.distanceTo(sh) <= maxR) return q; } return sh.clone().add(c.clone().sub(sh).setLength(maxR)); };
  ik(B(adit, 'R_Upperarm'), B(adit, 'R_Forearm'), B(adit, 'R_Hand'), reachOnBar('R_', GRIP_R), wpos(adit, 'R_Upperarm').add(rw(V3(0.1, -0.35, -0.35))));
  ik(B(adit, 'L_Upperarm'), B(adit, 'L_Forearm'), B(adit, 'L_Hand'), reachOnBar('L_', GRIP_L), wpos(adit, 'L_Upperarm').add(rw(V3(0.1, -0.35, 0.35))));
  const footR = W(V3(-0.06, BOARD + 0.02, -0.13)), footBoardL = W(V3(-0.06, BOARD + 0.02, 0.13));
  const reach = E ? ss(E.r0, E.r1, t) * (1 - ss(E.hi + 0.2, E.hi + 0.5, t)) : 0;
  const kick = E ? Math.max(0, Math.sin(Math.PI * cl((t - E.kick) / 0.3))) * (t < E.kick + 0.3 ? 1 : 0) : 0;
  const footL = footBoardL.clone().lerp(W(V3(0.2 + 0.08 * kick, 0.14 - 0.05 * kick, 0.36)), reach);
  ik(B(adit, 'R_Thigh'), B(adit, 'R_Calf'), B(adit, 'R_Foot'), footR, wpos(adit, 'R_Thigh').add(rw(V3(-1, 0.4, -0.15))));
  ik(B(adit, 'L_Thigh'), B(adit, 'L_Calf'), B(adit, 'L_Foot'), footL, wpos(adit, 'L_Thigh').add(rw(V3(-1, 0.4, 0.35 * reach + 0.15))));
  const toRey = LA.rey.clone().sub(wpos(adit, 'Head')).setY(0).normalize(), lookDown = rw(V3(0.35, -1.6, 0.8));
  const ld = rw(V3(-0.5, 0, 0));
  if (E) { ld.lerp(toRey.clone().multiplyScalar(0.7), ss(E.sh0 + 0.2, E.sh0 + 0.5, t) * (1 - ss(E.chk - 0.05, E.chk + 0.1, t)));
    ld.lerp(lookDown.clone().multiplyScalar(0.45), checking * (1 - ss(E.hi + 0.02, E.hi + 0.2, t)));
    ld.lerp(toRey.clone().multiplyScalar(0.6), ss(E.hi + 0.02, E.hi + 0.2, t) * (1 - ss(E.go - 0.2, E.go, t))); }
  else ld.lerp(rw(V3(-0.3, 0, 0.5)), 0.4 * Math.sin(t * 1.3) * 0.5 + 0.2);                     // riding along, looking around
  look(adit, ld, 1);
  const a = {};
  if (E && t > E.chk && t < E.hi) Object.assign(a, { look: [0.3, 1], mouth: t > E.kick ? 'flat' : 'o', open: t > E.kick ? 0 : 0.35, brows: t > E.kick + 0.1 ? 'sad' : undefined });
  if (E && t >= E.hi) Object.assign(a, { wide: 1, blush: ss(E.hi, E.hi + 0.25, t), mouth: 'embarrassed', brows: 'sad', look: [-0.6, 0], sweat: cl((t - E.hi) * 2) });
  if (E && t >= E.go - 0.1) Object.assign(a, { mouth: 'embarrassed', blush: 1, wide: 1, brows: 'sad', look: [0, 0] });            // malu, kabur
  if (!E && t > 60) Object.assign(a, { mouth: 'grin', brows: 'up' });                                                              // finale: he's part of it now
  if (E && Math.abs(t - (E.sh0 + 0.55)) < 0.05) a.blink = 1;
  if (E) { const palm = ss(E.hi + 0.12, E.hi + 0.3, t) * (1 - ss(E.go - 0.25, E.go - 0.1, t));
    if (palm > 0.01) { const hd = wpos(adit, 'Head'), fw = rw(V3(-1, 0, 0)); const tgt = hd.clone().addScaledVector(fw, 0.13).add(V3(0, -0.03, 0)), cur = reachOnBar('L_', GRIP_L);
      ik(B(adit, 'L_Upperarm'), B(adit, 'L_Forearm'), B(adit, 'L_Hand'), cur.lerp(tgt, palm), wpos(adit, 'L_Upperarm').add(rw(V3(0.1, -0.4, 0.45)))); } }
  adit.setFace(a);
  { const bw = toWorld(V3(bx, 0, 0)); adit.blob.position.set(bw.x, 0.006, bw.z); adit.blob.scale.set(0.75, 1.8 * (1 - 0.3 * p), 1); }
}
// Reyhan + Wowo + Wati + Ucup at the pos ronda (t < 20.6): the prank, HIHUU, laughing
function performCrowdA(t) {
  const E = t < 8 ? E1 : E2;
  const bikeW = V3(0.8, 0, bikeZ(t, E)), far = bikeW.z < -26 || bikeW.z > 4 || (t > 2.95 && t < 12.5);
  const roadLook = V3(0.8, 0, -24);
  const laugh = t > E.hi + 0.45 ? ss(E.hi + 0.45, E.hi + 0.75, t) * (E === E1 ? 1 - ss(E.hi + 2.6, E.hi + 3.4, t) : 1) : 0;
  const shout = ss(E.sh0, E.sh0 + 0.12, t) * (1 - ss(E.sh1 - 0.05, E.sh1 + 0.15, t));
  const inhale = t > 10.9 && t < 12.5 ? ss(10.9, 12.3, t) : 0;                                                  // "pasti ada saja yang teriak:" -> filling his lungs
  const ry = far ? yawTo(LA.rey, roadLook) : yawTo(LA.rey, V3(0.8, 0, -19.5)) * (1 - ss(E.sh1 - 0.1, E.sh1 + 0.4, t)) + yawTo(LA.rey, bikeW) * ss(E.sh1 - 0.1, E.sh1 + 0.4, t);
  stand(rey, LA.rey, ry, t, { tc: E.hi, k: 1.1, sway: 0.3 * shout - 0.25 * inhale });
  if (t <= E.hi - 0.3) armsDown(rey, -0.06 * shout, 0.14 + 0.06 * shout + 0.1 * inhale);
  look(rey, V3(-0.4, 0.05 + 0.35 * inhale, -0.3).multiplyScalar(0.4), 1);
  for (const [C, Pp, dt, k, ph] of [[wowo, LA.wowo, -0.03, 1.2, 0], [wati, LA.wati, 0.05, 0.85, 1], [ucup, LA.ucup, 0.0, 1.35, 2]]) {
    stand(C, Pp, (far ? yawTo(Pp, roadLook) : yawTo(Pp, bikeW)) + 0.25, t, { tc: E.hi + dt, k, idle: ph });
    look(C, (far ? roadLook : bikeW).clone().sub(Pp).setY(0).normalize().multiplyScalar(0.25), 1);
  }
  if (laugh > 0.001) for (const [C, ph, nm] of [[rey, 0.2, 'laugh_02'], [wowo, 0, 'laugh_01'], [wati, 0.5, 'laugh_02'], [ucup, 0.3, 'laugh_01']]) mo(C, nm, 0.4 + ph + (t - E.hi - 0.45) * 1.0, laugh);
  const hiOn = t > E.hi - 0.04 && t < E.hi + 1.2, adW = wpos(adit, 'L_Foot');
  if (!(t > E.hi - 0.3 && laugh > 0.5)) handsOnHips(wati);
  if (t > E.hi + 0.1 && t < E.hi + 2.2) arm(wati, 'R_', at(wati, 'R_Upperarm', 0.18, -0.05, 0.3 + 0.04 * Math.sin(t * 26)), 0, -0.6, -0.2);
  if (t > E.hi + 0.1 && laugh > 0.3) { pointAt(wowo, 'R_', adW); arm(wowo, 'L_', at(wowo, 'Spine01', 0.22, 0.02, 0.0), 0.1, 0.6, -0.3); }
  if (t > E.hi + 0.15 && t < E.hi + 2.6) clap(ucup, t);
  if (t > E.hi + 0.25 && t < E.go + 0.6) pointAt(rey, 'R_', adW);
  const rfc = { screen: inhale > 0.2 ? 'normal' : 'normal', mouth: 'cheeky' };
  if (speaking('rey', t)) Object.assign(rfc, { screen: 'shout', mouth: 'shout', open: talk(t, 1.6) });
  if (inhale > 0.2) Object.assign(rfc, { mouth: 'o', open: 0.3 + 0.3 * inhale });
  if (hiOn) Object.assign(rfc, { screen: 'shout', mouth: 'shout', open: 0.1 + talk(t, 1.3) });
  if (laugh > 0.3 && !hiOn) Object.assign(rfc, { screen: 'happy', mouth: 'grin' });
  if (speaking('rey', t) || hiOn) speakHead(rey, t, 1.3, 0.5);
  rey.setFace(rfc);
  wowo.setFace(hiOn ? { mouth: 'shout', open: 0.25 + talk(t), happyEyes: true, brows: 'up' } : laugh > 0.3 ? { mouth: 'grin', happyEyes: true, brows: 'up' } : { mouth: 'cheeky', brows: 'up' });
  wati.setFace(hiOn ? { mouth: 'shout', open: 0.2 + talk(t), brows: 'angry' } : { mouth: laugh > 0.3 ? 'grin' : 'frown', look: [-0.4, 0], brows: 'angry' });
  ucup.setFace({ expr: hiOn ? 'ketawa' : laugh > 0.3 ? 'senang' : (t > E.sh0 && t < E.hi) ? 'kaget' : 'bingung', open: hiOn ? 0.15 + talk(t) : 0.4, look: [-0.5, 0] });
  if (hiOn) for (const [C, sd] of [[wowo, 1.1], [wati, 2.3], [ucup, 3.7]]) speakHead(C, t, 1.2, sd);
  for (const C of [rey, wowo, wati, ucup]) blobUnder(C);
}
// Satria: walk-and-talk through Gang Mawar (2.95-9), then the dialogue with Budi at the bengkel (24.8-33.4), then watching the finale
// Satria leaves his house (hero house, gjhouse.js): door -> teras -> gate -> gang -> stop by the corner pole. One smooth curve, speed integrated
// from a profile (slows at the gate), so position, heading and the walk cycle are continuous (30 Nov: the old 2-segment path jumped at 4.4 s).
const SATW = (() => { const H = window.HERO && window.HERO.satria; if (!H) return null;
  const L = (x, z) => H.group.localToWorld(new THREE.Vector3(x, 0, z)).setY(0), dx = H.door.x, fz = H.gate.z, fr = H.door.z;
  const pts = [L(dx + 0.32, fr - 0.8), L(dx + 0.22, fr - 0.2), L(dx + 0.05, fr + 0.6), L(dx, fr + 1.35), L(dx, fz), L(dx - 0.35, fz + 0.7), L(dx - 1.3, fz + 0.92), GM.stop.clone()];
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5), len = curve.getLength();
  const T0 = 3.45, T1 = 8.0, gateT = 4.55, vAt = (t) => ss(T0, T0 + 0.45, t) * (1 - ss(T1 - 0.6, T1, t)) * (1 - 0.5 * Math.exp(-(((t - gateT) / 0.28) ** 2)));
  const dt = 1 / 480, tab = []; let acc = 0; for (let t = T0; t <= T1 + 1e-9; t += dt) { tab.push(acc); acc += vAt(t) * dt; }
  const k = len / acc;                                                   // scale so the walk ends exactly at the stop
  const sAt = (t) => { if (t <= T0) return 0; if (t >= T1) return len; const f = (t - T0) / dt, i = Math.floor(f); return k * (tab[i] + (tab[Math.min(i + 1, tab.length - 1)] - tab[i]) * (f - i)); };
  return { curve, len, sAt, T0, T1, start: pts[0] }; })();
function satWalkPos(t) {
  if (SATW) { const s = SATW.sAt(t); return s <= 0 ? SATW.start.clone() : SATW.curve.getPointAt(Math.min(1, s / SATW.len)).setY(0); }
  const a = ss(2.95, 4.4, t), b = cl((t - 4.0) / 4.4);
  if (t < 4.4) return GM.gate.clone().lerp(GM.turn, a);
  return GM.turn.clone().lerp(GM.stop, ease3(Math.min(1, b)) * 0.25 + Math.min(1, b) * 0.75);
}
function satHeading(t) {                 // smooth heading from the curve tangent; faces the door before leaving, turns to the pole at the end
  if (!SATW) return null;
  const s = SATW.sAt(t), u = Math.min(0.999, Math.max(0.001, s / SATW.len)), tg = SATW.curve.getTangentAt(u), walkYaw = Math.atan2(tg.x, tg.z);
  const doorYaw = Math.atan2(tg.x, tg.z), poleYaw = yawTo(GM.stop, GM.pole);
  return lerpAng(walkYaw, poleYaw, ss(SATW.T1 - 0.2, SATW.T1 + 0.5, t)) + 0 * doorYaw;
}
function performHouse(t) {               // door + gate of Satria's house
  const H = window.HERO && window.HERO.satria; if (!H) return;
  H.setDoor(ss(3.02, 3.5, t)); H.setGate(ss(4.1, 4.5, t)); H.interiorLight.visible = t < 9.5;
}
function performSatria(t) {
  if (t >= 2.95 && t < 9.0) {
    hide(sat, true); resetPose(sat);
    const p = satWalkPos(t), pn = satWalkPos(t + 0.05), mv = pn.distanceTo(p) / 0.05, walking = cl(mv / 0.6);
    const yaw = SATW ? satHeading(t) : mv > 0.05 ? Math.atan2(pn.x - p.x, pn.z - p.z) : yawTo(p, cam.position) * 0.6 + Math.atan2(1, 0) * 0.4;
    sat.root.position.copy(p); sat.root.rotation.set(0, yaw, 0); sat.root.updateMatrixWorld(true);
    mo(sat, 'walk', SATW ? SATW.sAt(t) / 1.15 : t * 1.0, walking);                 // walk cycle driven by distance: no foot sliding
    if (walking < 1) clipPose(sat, SRC, 'look_around', 2 + t * 0.4, { weight: (1 - walking) * 0.5 });
    sat.root.updateMatrixWorld(true);
    const camDir = cam.position.clone().sub(wpos(sat, 'NeckTwist01')).setY(0).normalize();
    look(sat, camDir.multiplyScalar(0.35), 1);
    const beat = talk(t);
    if (walking < 0.6) arm(sat, 'L_', at(sat, 'Spine02', 0.27 + 0.04 * beat, 0.16, -0.12 + 0.07 * beat), 0.0, 0.6, -0.3);   // explaining gestures once he slows down
    { const H = window.HERO && window.HERO.satria;                       // hands: left pulls the door knob, right pushes the gate
      if (H && t > 2.95 && t < 3.65) { const wk = ss(2.97, 3.12, t) * (1 - ss(3.42, 3.62, t)), knob = H.door.leaf.localToWorld(V3(0.85, 1.02, -0.07)), cur = wpos(sat, 'L_Hand');
        arm(sat, 'L_', cur.lerp(knob, wk), 0.2, 0.5, -0.3); }
      if (H && t > 3.95 && t < 4.75) { const wk = ss(3.97, 4.12, t) * (1 - ss(4.45, 4.7, t)), bar = H.gateBarWorld(), cur = wpos(sat, 'R_Hand');
        arm(sat, 'R_', cur.lerp(bar, wk), 0.2, -0.5, -0.3); } }
    if (t > 8.0) { const pole = GM.pole.clone().add(V3(0, 1.1, 0)), sh = wpos(sat, 'R_Upperarm'); arm(sat, 'R_', sh.clone().add(pole.sub(sh).setLength(sat.armL * 0.9)), 0, -0.3, -0.5); }  // "...cukup aneh" thumbs at Budi behind the pole
    speakHead(sat, t, 1.0, 0.9);
    sat.setFace({ expr: t < 6.1 ? 'neutral' : t < 7.9 ? 'happy' : 'sly', talk: true, open: Math.min(0.95, talk(t, 1.2)), look: [0.1, 0.05], blink: Math.abs(t - 5.4) < 0.05 ? 1 : 0 });
    blobUnder(sat); return;
  }
  if (t >= 24.6 && t < END) {        // at the bengkel
    hide(sat, true); resetPose(sat);
    const arrive = ss(24.6, 25.6, t), p = LC.sat.clone().add(V3(-0.6 * (1 - arrive), 0, 1.0 * (1 - arrive)));
    const look2 = t > 68.5 ? V3(0.5, 0, 12) : t > 33.4 ? LC.budi.clone().lerp(V3(0.8, 0, LC.stopZ), ss(36, 37, t)) : LC.budi;
    sat.root.position.copy(p); sat.root.rotation.set(0, yawTo(p, look2), 0); sat.root.updateMatrixWorld(true);
    if (arrive < 1) clipPose(sat, SRC, 'walk', t * 1.05, { weight: 1 - arrive });
    stand(sat, p, yawTo(p, look2), t, { idle: 0.3, tc: t > 72 ? 74.3 : null, k: 0.9 });
    const sp = speaking('sat', t);
    if (sp && t > 29.3 && t < 31) { mo(sat, 'complain_01', (t - 29.3) * 1.0, 0.85); speakHead(sat, t, 1.1, 0.9); }                              // "kerja apaan cuma teriak-teriak?"
    else if (sp) { const beat = talk(t); arm(sat, 'L_', at(sat, 'Spine02', 0.28 + 0.05 * beat, 0.18, -0.08 + 0.08 * beat), 0, 0.6, -0.3); arm(sat, 'R_', at(sat, 'Spine02', 0.26 + 0.04 * beat, -0.2, -0.1 + 0.06 * beat), 0, -0.6, -0.3); speakHead(sat, t, 1.1, 0.9); }
    else if (t > 33.4 && t < 72) armsCrossed(sat);
    const sx = t < 26.9 ? 'confused' : t < 29.3 ? 'bored' : t < 31.2 ? 'annoyed' : t < 33.4 ? 'bored' : t < 46.9 ? 'neutral' : t < 52.6 ? 'shocked' : t < 67.3 ? 'surprised' : t < 68.2 ? 'shocked' : t < 74.2 ? 'surprised' : 'laughing';
    sat.setFace({ expr: sx, talk: sp, open: sp ? Math.min(0.95, talk(t, 1.25)) : 0.5 });
    blobUnder(sat); return;
  }
  hide(sat);
}
// Budi: peeks behind the corner pole in Gang Mawar (7.7-9), then his "kantor" at the bengkel: sits, shouts at Pak RT, freezes, panics
function performBudi(t) {
  if (t >= 7.6 && t < 9.0) {
    hide(budi, true); resetPose(budi);
    // real pole (Tripo): centre (-2.70, -16.50), 0.2 m square. Budi hides BEHIND it (away from Satria) and leans sideways so only his head clears its edge
    const peek = ss(7.8, 8.4, t), POLE = V3(-2.7, 0, -16.5), away = POLE.clone().sub(GM.stop).setY(0).normalize(), lat = V3(away.z, 0, -away.x).multiplyScalar(-1);
    const base = POLE.clone().addScaledVector(away, 0.62);
    budi.root.position.copy(base).addScaledVector(lat, 0.1 * peek); budi.root.rotation.set(0, yawTo(base, GM.stop), 0); budi.root.updateMatrixWorld(true);
    clipPose(budi, SRC, 'look_around', 4.0 + t * 0.6, { weight: 1 });
    lean(budi, 0.12, 0.35 * peek); rubHands(budi, t);
    budi.setFace({ open: 0.3 + 0.3 * Math.abs(Math.sin(t * 3)) }); blobUnder(budi); stool.visible = false; return;
  }
  if (t < 20.5) { hide(budi); stool.visible = false; return; }
  hide(budi, true); stool.visible = true; resetPose(budi);
  const p = LC.budi.clone(), faceRoad = yawTo(p, V3(0.8, 0, p.z - 0.6));
  const standUp = ss(35.0, 35.8, t);                               // "Budi mencoba..." gets up for the next victim
  budi.root.position.copy(p); budi.root.rotation.set(0, lerpAng(faceRoad, yawTo(p, LC.sat), ss(24.65, 25.15, t) * (1 - ss(33.3, 33.8, t))), 0); budi.root.updateMatrixWorld(true);
  const sitW = 1 - standUp;
  if (sitW > 0.01) clipPose(budi, SRC, 'sit', 1.2, { weight: sitW, loop: false });
  budi.root.updateMatrixWorld(true);
  if (!stool.userData.h && sitW > 0.99) { stool.userData.h = Math.max(0.25, wpos(budi, 'Hip').y - 0.18); }
  const sh = stool.userData.h || 0.42; stool.scale.set(1, sh / 0.42, 1); stool.position.set(p.x + 0.12, sh / 2, p.z + 0.02);
  if (standUp > 0.99) {                                             // standing: bouncy, then the shout, then frozen, panic
    const panic = ss(58.9, 59.3, t) * (1 - ss(66.0, 66.5, t)), frozen = t > 50.8 && t < 58.9;
    stand(budi, p, faceRoad + (t > 52.6 ? 0.5 : 0), t, { idle: frozen ? 0 : 0.7, sway: 0.15 * ss(38.4, 38.6, t) * (1 - ss(39.6, 39.9, t)) });
    budi.root.position.x += panic * 0.008 * Math.sin(t * 31); budi.root.updateMatrixWorld(true);       // trembling
    if (t < 38.4) rubHands(budi, t);
    else if (t < 40.2) { const k = ss(38.4, 38.6, t); for (const P of ['L_', 'R_']) arm(budi, P, at(budi, 'Head', 0.18, S_(P) * 0.07 * k, -0.08), 0.1, S_(P) * 0.5, -0.3); }   // cupped hands, shouting
    else if (t > 43.2 && t < 45.2) pointAt(budi, 'R_', toW2(V3(SEAT2.x - 0.1, 0.16, 0.2)));          // "standar motornya belum dinaikin"
    else if (frozen) mo(budi, 'frightened', 0.55, 0.85);                                                             // frozen stiff
    else if (panic > 0.1) mo(budi, 'scared_01', (t - 58.9) * 1.1, 0.9 * panic);
    if (t > 77.9) mo(budi, 'depressed', 0.6 + (t - 77.9) * 0.6, ss(77.9, 78.4, t));                                  // "...mengerjai pendirinya sendiri"
  } else if (t > 21.7 && t < 24.6) look(budi, V3(-0.6, 0, -0.8).multiplyScalar(0.3 * Math.sin(t * 2.5)), 1);   // eyes on the traffic
  const sp = speaking('budi', t);
  if (sp) speakHead(budi, t, 1.2, 2.2);
  const bx = t < 21.7 ? 'neutral' : t < 24.7 ? 'sly' : t < 27.1 ? 'cool' : t < 29.3 ? 'smug' : t < 31.3 ? 'bored' : t < 33.6 ? 'cool' : t < 38.5 ? 'excited' : t < 40.2 ? 'happy' : t < 43.2 ? 'sly' : t < 46.9 ? 'smug' : t < 48.2 ? 'confused' : t < 58.9 ? 'shocked' : t < 60.6 ? 'crying' : t < 62.0 ? 'sad' : t < 67.3 ? 'embarrassed' : t < 68.5 ? 'shocked' : t < 77.9 ? 'surprised' : 'crying';
  const f = { expr: bx, talk: sp, open: sp ? 0.15 + talk(t, 1.4) : 0.5 };
  if (t > 50.8 && t < 58.9) Object.assign(f, { sweat: 1, blink: Math.abs(t - 52.0) < 0.05 ? 1 : 0 });
  budi.setFace(f); blobUnder(budi);
}
// Pak RT: rides in calmly (36-40.3), stops, turns his head, looks down at the stand, the cold stare; off the bike and towering over Budi; the whistle
const RT_ARRIVE = 36.0, RT_STOP = 40.6;
function rtBikeZ(t) { if (t >= RT_STOP) return LC.stopZ; const u = cl((t - (RT_STOP - 6.0)) / 6.0); return LC.stopZ - 26 * Math.pow(1 - u, 1.7); }
const RT_OFF = 54.35;
function placeWhistle(t) {
  whistle.visible = t > 63.3 && t < 69.5;
  if (whistle.visible) { const h = wpos(pakrt, pakrt.bones.R_Palm ? 'R_Palm' : 'R_Hand'), q = B(pakrt, 'R_Hand').getWorldQuaternion(new THREE.Quaternion()); /* held in the palm, not at the wrist */ whistle.position.copy(h).add(V3(0, 0.02, 0)); whistle.quaternion.copy(q); whistle.rotateY(Math.PI / 2); }
}
function performPakRT(t) {
  if (t < 33.5) { hide(pakrt); bike2.visible = false; whistle.visible = false; return; }
  hide(pakrt, true); bike2.visible = true;
  const z = rtBikeZ(t), bx = -z;
  bike2.position.set(bx, 0, 0); RIG2.updateMatrixWorld(true);
  const toBudi = LC.budi.clone().add(V3(0, 1.0, 0));
  if (t < RT_OFF) {                                                                                    // on the matic
    if (pakrt.root.parent !== RIG2) RIG2.attach(pakrt.root);
    resetPose(pakrt); pakrt.root.rotation.set(0, -Math.PI / 2, 0); pakrt.root.position.set(bx + SEAT2.x - 0.08, SEAT2.y + 0.03 - pakrt.hipY, 0); RIG2.updateMatrixWorld(true);
    const W2 = (v) => toW2(v.clone().add(V3(bx, 0, 0))), rw2 = (v) => v.clone().applyQuaternion(RIG2.quaternion);
    lean(pakrt, 0.25, 0);
    ik(B(pakrt, 'R_Upperarm'), B(pakrt, 'R_Forearm'), B(pakrt, 'R_Hand'), W2(GRIP2_R), wpos(pakrt, 'R_Upperarm').add(rw2(V3(0.1, -0.35, -0.35))));
    if (!(t > 61.8)) ik(B(pakrt, 'L_Upperarm'), B(pakrt, 'L_Forearm'), B(pakrt, 'L_Hand'), W2(GRIP2_L), wpos(pakrt, 'L_Upperarm').add(rw2(V3(0.1, -0.35, 0.35))));
    for (const [P, zz] of [['R_', -0.12], ['L_', 0.12]]) ik(B(pakrt, P + 'Thigh'), B(pakrt, P + 'Calf'), B(pakrt, P + 'Foot'), W2(V3(SEAT2.x - 0.32, BOARD2 + 0.02, zz)), wpos(pakrt, P + 'Thigh').add(rw2(V3(-1, 0.4, zz))));
    // head: road ahead -> (40.2..41.7 berhenti, menoleh) slow turn to Budi -> (45.2..46.4) looks down at the stand -> (46.9..48.2) slowly back up at Budi
    const fwd = rw2(V3(-1, 0, 0)), dB = toBudi.clone().sub(wpos(pakrt, 'Head')).setY(0).normalize(), downStand = rw2(V3(0.2, -1.4, 0.5));
    const turn = ss(41.5, 42.3, t), lookDn = ss(45.4, 46.2, t) * (1 - ss(46.9, 48.0, t));
    const ld = fwd.clone().multiplyScalar(0.3).lerp(dB.clone().multiplyScalar(0.55), turn).lerp(downStand.clone().multiplyScalar(0.5), lookDn);
    look(pakrt, ld, 1);
  } else {                                                                                             // off the bike: walks to Budi, towers over him, the whistle
    if (pakrt.root.parent !== scene) scene.attach(pakrt.root);
    resetPose(pakrt);
    const off = toW2(V3(bx + SEAT2.x, 0, 0.55)), w = ss(RT_OFF, 56.0, t), p = off.clone().lerp(LC.rtStand, w);
    const yaw = lerpAng(yawTo(p, LC.budi), yawTo(p, V3(p.x - 0.4, 0, p.z - 3)), ss(68.25, 68.95, t));                  // finale: turns to the camera/crowd
    pakrt.root.position.copy(p); pakrt.root.rotation.set(0, yaw, 0); pakrt.root.updateMatrixWorld(true);
    stand(pakrt, p, yaw, t, { idle: 0.2, sway: 0.12 * ss(56, 56.6, t) * (1 - ss(58.6, 59, t)) });
    // manual walk (no emote clips for Pak RT, Irav): IK steps + bob + arm swing while he walks from the bike to Budi
    const wk = (t > RT_OFF && w < 1) ? Math.min(1, (t - RT_OFF) / 0.25, (1 - w) / 0.08) : 0;
    if (wk > 0.01) { const f = pakrt.root.getWorldDirection(V3()), ph = (t - RT_OFF) * Math.PI * 2 * 1.5;
      pakrt.root.position.y += wk * 0.018 * Math.abs(Math.cos(ph)); pakrt.root.updateMatrixWorld(true);
      const feet = ['L_', 'R_'].map((P, i) => { const th = wpos(pakrt, P + 'Thigh'), s2 = Math.sin(ph + i * Math.PI), lift = Math.max(0, Math.cos(ph + i * Math.PI)) * 0.07;
        return V3(th.x, p.y + pakrt.footY + lift * wk, th.z).addScaledVector(f, 0.15 * s2 * wk); });
      legsPlant(pakrt, feet); armsDown(pakrt, 0.12 * Math.sin(ph) * wk, 0.14); }
    // hands: arms crossed while he talks down to Budi; right hand to the chest pocket (61.8-63.4), whistle up (65.8-66.8), blows (67.3-68.0), finale fist up
    const pocket = ss(61.9, 62.6, t) * (1 - ss(63.6, 64.2, t)), show = ss(64.0, 64.6, t) * (1 - ss(65.8, 66.4, t)), blow = ss(65.9, 66.7, t) * (1 - ss(68.2, 68.8, t));
    if (t < 61.8 && wk < 0.5) armsCrossed(pakrt);
    else if (wk < 0.5) armsDown(pakrt, 0, 0.12);
    const hand = pocket > 0.01 ? at(pakrt, 'Spine02', 0.16, -0.1, 0.02) : show > 0.01 ? at(pakrt, 'Spine02', 0.32, -0.12, 0.06) : blow > 0.01 ? at(pakrt, 'Head', 0.12, -0.02, -0.07) : null;
    if (hand) armPalm(pakrt, 'R_', hand, 0, -0.6, -0.3);
    if (t > 68.8 && t < 77.9) arm(pakrt, 'R_', at(pakrt, 'R_Upperarm', 0.1, -0.12, 0.45), 0, -0.6, 0);  // ketua komunitas: fist up
    if (t > 66.9 && t < 68.0) rotWorld(B(pakrt, 'Head'), basis(pakrt).l, -0.18 * ss(66.9, 67.3, t));  // head back while blowing
    look(pakrt, t < 68.4 ? toBudi.clone().sub(wpos(pakrt, 'Head')).setY(-0.25).normalize().multiplyScalar(0.3) : V3(0, 0.05, 0), 1);
  }
  // whistle in the right hand (from the pocket on)
  placeWhistle(t);
  const sp = speaking('pakrt', t);
  if (sp) speakHead(pakrt, t, 0.6, 3.1);                                                             // calm, small head moves
  const f = { mouth: 'flat', brows: 'angry', open: sp ? 0.1 + talk(t, 1.1) : 0, look: [0, 0] };
  if (t > 46.9 && t < 51) Object.assign(f, { look: [-0.2, 0.1], blink: 0 });                          // the stare: no blinking
  if (t > 66.9 && t < 68.0) Object.assign(f, { mouth: 'o', open: 0.25, blink: 1 });
  if (t > 74.0) Object.assign(f, { mouth: 'smile', brows: 'up' });                                     // proud founder
  pakrt.setFace(f);
  blobUnder(pakrt);
}
// the 20 warga at the bengkel (68.6+): run in from the far end and Gang Melati, gather behind Pak RT, BANG JAGANG BANG, HIHUU
function performCrowdC(t) {
  const on = t >= 68.4;
  for (const M of CROWD) {
    const C = M.C;
    if (!on) { if (C.base) hide(C); continue; }
    if (C.base) hide(C, true); else hide(C, true);
    const u = cl((t - 68.8 - M.delay) / 3.2), run = u > 0 && u < 1;
    const p = M.start.clone().lerp(M.end, ease3(u)), nxt = M.start.clone().lerp(M.end, ease3(cl(u + 0.02)));
    const yaw = run ? Math.atan2(nxt.x - p.x, nxt.z - p.z) : yawTo(p, V3(1.0, 0, -4));
    resetPose(C);
    if (run) { C.root.position.copy(p); C.root.rotation.set(0, yaw, 0); C.root.updateMatrixWorld(true); mo(C, 'run', t * 1.2 + M.seed); }
    else stand(C, p, yaw, t, { tc: 74.3 + M.delay * 0.15, k: 1.0 + 0.3 * hsh(M.seed), idle: M.seed });
    if (!run && t > 72.4 && t < 74.2) { for (const P of ['L_', 'R_']) arm(C, P, at(C, 'Head', 0.16, S_(P) * 0.07, -0.08), 0.1, S_(P) * 0.5, -0.3); }   // cupped hands: BANG, JAGANG BANG!
    if (!run && t > 74.1 && t < 76.2) mo(C, 'cheer', (t - 74.1) * 1.1 + M.seed * 0.1, ss(74.1, 74.35, t) * (1 - ss(75.9, 76.2, t)));
    if (t > 75.9) mo(C, 'laugh_02', 0.5 + M.seed + (t - 75.9), ss(75.9, 76.3, t) * 0.8);
    C.root.updateMatrixWorld(true);
    if (C.setFace) { const shouting = speaking('warga', t);
      if (C === rey) C.setFace(shouting ? { screen: 'shout', mouth: 'shout', open: 0.1 + talk(t, 1.3) } : { screen: 'happy', mouth: 'grin' });
      else if (C === ucup) C.setFace({ expr: shouting ? 'ketawa' : 'senang', open: 0.15 + talk(t) });
      else C.setFace(shouting ? { mouth: 'shout', open: 0.2 + talk(t), brows: C === wati ? 'angry' : 'up' } : { mouth: 'grin', brows: 'up', happyEyes: C === wowo });
      if (shouting) speakHead(C, t, 1.2, M.seed); }
    if (C.blob) { const a = wpos(C, 'L_Foot'), b = wpos(C, 'R_Foot'); C.blob.position.set((a.x + b.x) / 2, 0.006, (a.z + b.z) / 2 + 0.02); C.blob.scale.set(0.6, 0.42, 1); }
  }
}

// ================= SHOTS: one per narration beat =================
// C(pos, tgt, fov) framings; hp = hold then punch-in (Irav: diam dulu, beberapa kata kemudian zoom jelas); fo = fast zoom-out (punchline); kf = keyframes; fn = custom (tracking / POV)
const C_ = (pos, tgt, fov) => ({ pos: P3(pos), tgt: P3(tgt), fov });
const mixC = (A, Bc, u) => ({ pos: A.pos.clone().lerp(Bc.pos, u), tgt: A.tgt.clone().lerp(Bc.tgt, u), fov: A.fov + (Bc.fov - A.fov) * u });
const SHOTS = [];
const hp = (t0, t1, A, Bc, at, dur = 0.7) => SHOTS.push({ t0, t1, f: (t) => mixC(A, Bc, ease3(cl((t - at) / dur))) });
const fo = (t0, t1, A, Bc, dur = 0.45, shake = 0.02) => SHOTS.push({ t0, t1, shake: [t0, shake], f: (t) => mixC(A, Bc, expoOut(cl((t - t0) / dur))) });
const kf = (t0, t1, A, Bc, e = ease3) => SHOTS.push({ t0, t1, f: (t) => mixC(A, Bc, e(cl((t - t0) / (t1 - t0)))) });
const fn = (t0, t1, f, extra = {}) => SHOTS.push({ t0, t1, f, ...extra });
const headOf = (C, dy = 0.1) => wpos(C, 'Head').add(V3(0, dy, 0));
// camera at `dist` from the head toward `from` (a world point), lens punch fov0 -> fov1 at `at` (+12 % dolly)
const face = (t0, t1, C, from, dist, fov0, fov1, at, dur = 0.5, dy = 0.04, aim = 0) => SHOTS.push({ t0, t1, f: (t) => { const h = headOf(C), k = ease3(cl((t - at) / dur));
  const d = P3(from).sub(h).setY(0).normalize(); return { pos: h.clone().addScaledVector(d, dist * 1.55 * (1 - 0.12 * k)).add(V3(0, dy, 0)), tgt: h.clone().add(V3(0, aim, 0)), fov: fov0 + (fov1 - fov0) * k }; } });
const near = (A, k, fov) => ({ pos: A.pos.clone().lerp(A.tgt, k), tgt: A.tgt.clone(), fov });         // same angle, closer
// --- hook ---
{ const A = C_([0.05, 1.2, -16.3], [1.92, 1.18, -14.28], 44); hp(0, 1.0, A, near(A, 0.38, 38), 0.3, 0.5); }
kf(1.0, 1.75, C_([1.65, 0.62, -18.7], [0.98, 0.45, -15.85], 40), C_([1.6, 0.62, -18.5], [0.98, 0.45, -15.85], 37));
fo(1.75, 2.3, C_([1.6, 0.64, -18.5], [0.98, 0.46, -15.85], 37), C_([0.9, 1.75, -21.6], [1.6, 0.95, -15.2], 50));
const povAdit = (t) => { const h = wpos(adit, 'Head'), p = pitchAt(t, aditPlan(t).E), heading = aditPlan(t).heading || 1, d = V3(0, Math.sin(p * 0.8), Math.cos(p * 0.8) * heading);
  return { pos: h.clone().add(V3(0, 0.16, 0)).addScaledVector(d, 0.3), tgt: h.clone().addScaledVector(d, 3).add(V3(0, -0.4, 0)), fov: 64 }; };
const frontAdit = (E) => (t) => { const zb = bikeZ(t, E); return { pos: V3(0.1, 0.95, zb + 2.5), tgt: V3(0.8, 1.15, zb + 0.15), fov: 44 }; };
fn(2.3, 2.62, povAdit, { shake: [2.3, 0.012] }); fn(2.62, 2.95, frontAdit(E1));
// --- Satria walks through Gang Mawar ---
const satSmooth = (t, win = 0.35) => { const v = V3(0, 0, 0); for (let i = 0; i < 8; i++) v.add(satWalkPos(t - win * i / 7)); return v.multiplyScalar(1 / 8); };   // camera follows a smoothed Satria
fn(2.95, 4.7, (t) => { const door = window.HERO && window.HERO.satria ? window.HERO.satria.group.localToWorld(V3(window.HERO.satria.door.x, 0, window.HERO.satria.door.z)) : GM.gate, k = ss(3.3, 4.6, t);
  const tg = door.clone().lerp(satSmooth(t), ss(3.25, 3.9, t)).add(V3(0, 1.12, 0)); return { pos: V3(-7.15 + 0.5 * k, 1.38, -18.05 + 0.25 * k), tgt: tg, fov: 42 - 3 * k }; });   // across the gang: door opens, Satria steps out, gate
fn(4.7, 6.08, (t) => { const p = satWalkPos(t), k = ease3(cl((t - 5.1) / 0.6)); return { pos: V3(p.x + 3.4 - 1.0 * k, 1.28, p.z - 0.35), tgt: V3(p.x, 1.12, p.z), fov: 44 - 4 * k }; });
kf(6.1, 6.78, C_([-6.2, 6.4, -22.5], [-3, 0.6, -12], 52), C_([-5.6, 7.6, -23.4], [-3, 0.6, -12], 52));
fn(6.8, 9.0, (t) => { const k = ease3(cl((t - 7.95) / 0.9)), sp = satSmooth(t).add(V3(0, 1.12, 0));            // over the fence: follow Satria, then the lens finds Budi peeking behind the pole
  return { pos: V3(-6.9, 1.45, -15.1).lerp(V3(-4.2, 1.3, -15.2), k), tgt: sp.lerp(V3(-2.1, 1.0, -16.05), k), fov: 44 - 4 * k }; });   // down Gang Mawar: Satria in front, then the lens finds Budi peeking behind the pole
fn(9.0, 10.88, (t) => { const zb = -30 + 7.2 * (t - 9.0); return { pos: V3(-1.0, 0.9, -19.4), tgt: V3(0.8, 0.7, zb), fov: 50 }; });
{ const A = C_([0.2, 1.25, -16.4], [1.92, 1.2, -14.28], 44); hp(10.9, 12.5, A, near(A, 0.42, 36), 11.6, 0.6); }
// --- flashback (black & white) ---
{ const A = C_([1.35, 1.4, -19.9], [1.85, 1.15, -14.4], 44); hp(12.5, 13.88, A, near(A, 0.35, 36), 13.05, 0.45); }
kf(13.9, 15.25, C_([-0.2, 1.25, -13.4], [0.85, 1.0, -16.0], 42), C_([0.0, 1.2, -13.8], [0.85, 1.0, -16.0], 40));
kf(15.28, 17.0, C_([1.8, 0.5, -17.3], [1.12, 0.22, -16.15], 40), C_([1.75, 0.52, -17.35], [1.12, 0.24, -16.15], 34));
fo(17.0, 18.15, C_([1.75, 0.55, -17.35], [1.12, 0.25, -16.15], 34), C_([0.9, 1.75, -21.6], [1.6, 0.95, -15.2], 50));
fn(18.15, 18.5, povAdit, { shake: [18.15, 0.012] }); fn(18.5, 19.66, frontAdit(E2));
kf(19.66, 20.6, C_([0.3, 1.4, -18.0], [2.2, 1.15, -15.0], 44), C_([0.6, 1.38, -17.6], [2.2, 1.15, -15.0], 41));
// --- Budi's "kantor" at the bengkel ---
kf(20.6, 21.76, C_([-1.8, 2.1, -6.8], [2.2, 0.8, 1.0], 48), C_([-1.4, 2.0, -6.0], [2.2, 0.8, 1.0], 47));
{ const A = C_([0.4, 1.0, -0.9], [2.65, 0.78, 1.15], 44); hp(21.78, 24.62, A, near(A, 0.4, 38), 22.35, 0.7); }
fn(24.65, 26.88, (t) => { const b = headOf(budi), s2 = headOf(sat), d = b.clone().sub(s2).setY(0).normalize(), side = V3(-d.z, 0, d.x), k = ease3(cl((t - 25.6) / 0.6));   // over Budi's shoulder onto Satria
  return { pos: b.clone().addScaledVector(d, 0.85).addScaledVector(side, 0.45).add(V3(0, 0.35, 0)), tgt: s2, fov: 42 - 8 * k }; });
{ const A = C_([0.9, 1.2, 3.2], [2.65, 0.85, 1.15], 42); hp(26.9, 28.98, A, near(A, 0.2, 36), 27.75, 0.5); }
{ const A = C_([0.6, 1.25, 1.0], [1.85, 1.12, 2.95], 42); hp(29.0, 31.18, A, near(A, 0.2, 36), 29.9, 0.5); }
face(31.2, 33.58, budi, [1.0, 0, 0.0], 1.7, 40, 30, 32.05);
// --- Pak RT ---
kf(33.6, 35.08, C_([-0.6, 4.2, 5.0], [1.0, 0.5, -8.0], 50), C_([-0.4, 4.0, 4.5], [1.0, 0.5, -8.0], 49));
kf(35.1, 36.3, C_([0.9, 1.2, 2.6], [2.65, 0.95, 1.15], 44), C_([1.1, 1.18, 2.4], [2.65, 0.95, 1.15], 42));
fn(36.3, 38.52, (t) => { const z = rtBikeZ(t); return { pos: V3(-1.25, 1.15, z + 0.5), tgt: V3(0.8, 0.95, z), fov: 46 }; });
face(38.55, 40.18, budi, [1.0, 0, 2.0], 1.7, 40, 30, 39.0, 0.4);
kf(40.2, 41.48, C_([-1.6, 1.4, 3.6], [1.3, 0.8, 0.0], 46), C_([-1.4, 1.38, 3.3], [1.3, 0.8, 0.2], 45));
face(41.5, 43.28, pakrt, [2.6, 0, 1.6], 2.1, 40, 30, 42.3);
face(43.3, 45.18, budi, [1.2, 0, 2.6], 2.1, 44, 40, 44.2, 0.8, 0.0, -0.15);
face(45.2, 46.02, pakrt, [0.9, 0, 3.5], 2.2, 40, 36, 45.4, 0.6, 0.1);
fn(46.02, 46.88, (t) => { const s3 = toW2(V3(-rtBikeZ(t) + SEAT2.x - 0.1, 0.16, 0.15)); return { pos: s3.clone().add(V3(0.6, 0.2, 0.28 - 0.06 * (t - 46.02))), tgt: s3, fov: 34 }; });   // insert: the stand is already UP
face(46.9, 48.68, pakrt, [-0.6, 0, 3.4], 2.2, 42, 30, 48.12, 0.22);   // snap zoom on the stare
face(48.7, 50.78, pakrt, [2.2, 0, 2.0], 2.0, 34, 30, 48.7, 2.0);
SHOTS.push({ t0: 50.8, t1: 52.58, shake: [51.6, 0.015], f: (t) => { const h = headOf(budi), A = { pos: h.clone().add(V3(-1.3, 0.04, 0.9)), tgt: h, fov: 34 }; return mixC(A, C_([0.0, 1.5, 3.6], [1.7, 0.9, 0.9], 50), expoOut(cl((t - 51.6) / 0.45))); } });   // frozen ... fast zoom-out: awkward silence
face(52.6, 54.33, pakrt, [2.6, 0, 0.0], 2.2, 40, 34, 53.2, 1.0, -0.45);
fn(54.35, 56.28, () => ({ pos: V3(3.7, 0.6, 0.0), tgt: headOf(pakrt, -0.05), fov: 44 }));
fn(56.3, 58.88, (t) => { const b = headOf(budi), r = headOf(pakrt), d = b.clone().sub(r).setY(0).normalize(), side = V3(-d.z, 0, d.x), k = ease3(cl((t - 57.2) / 0.5));   // low, over Budi: Pak RT towers
  return { pos: b.clone().addScaledVector(d, 0.7).addScaledVector(side, -0.4).add(V3(0, -0.35, 0)), tgt: r, fov: 46 - 8 * k }; });
face(58.9, 61.78, budi, [1.2, 0, 2.2], 1.7, 40, 30, 60.3, 0.4);
face(61.8, 64.48, pakrt, [3.4, 0, -0.9], 1.75, 44, 34, 63.0, 0.6, 0.0, -0.35);
fn(64.5, 65.78, (t) => { const w = whistle.position.clone(), d = V3(3.4, 0, -0.9).sub(headOf(pakrt)).setY(0).normalize(); return { pos: w.clone().addScaledVector(d, 1.3 - 0.08 * (t - 64.5)).add(V3(0, 0.25, 0)), tgt: w, fov: 30 }; });
SHOTS.push({ t0: 65.8, t1: 68.0, shake: [67.4, 0.03], f: (t) => { const h = headOf(pakrt), d = V3(3.2, 0, 0.8).sub(h).setY(0).normalize(), k = ease3(cl((t - 67.25) / 0.25)); return { pos: h.clone().addScaledVector(d, 2.3 * (1 - 0.1 * k)), tgt: h, fov: 42 - 12 * k }; } });
kf(68.0, 70.18, C_([0.5, 0.75, 4.5], [0.5, 1.0, 20.0], 46), C_([0.5, 0.78, 4.8], [0.5, 1.0, 20.0], 44));
kf(70.2, 72.58, C_([3.1, 1.95, -0.5], [0.0, 0.9, 8.5], 46), C_([3.0, 1.9, -0.2], [-0.2, 0.95, 7.0], 42));   // over Budi's shoulder: the black mass charges in
kf(72.6, 74.3, C_([3.0, 1.5, -1.3], [1.2, 1.1, 2.6], 46), C_([2.9, 1.48, -1.0], [1.2, 1.1, 2.6], 44));
fo(74.3, 75.18, C_([2.9, 1.48, -1.0], [1.2, 1.1, 2.6], 44), C_([2.3, 3.0, -2.2], [1.0, 1.0, 2.6], 54));
kf(75.2, 77.98, C_([0.9, 0.45, -0.6], [1.75, 1.35, 0.95], 48), C_([1.3, 0.45, -0.75], [1.75, 1.35, 0.95], 46));
face(78.0, 79.6, budi, [1.4, 0, 0.2], 1.7, 38, 30, 78.8);
kf(79.6, END, C_([1.4, 1.3, -0.8], [1.5, 1.0, 2.0], 44), C_([-1.2, 2.8, -6.5], [1.5, 1.0, 2.0], 54));
const SHOTS_BY_T0 = SHOTS.slice().sort((a, b) => a.t0 - b.t0);
const shotAt = (t) => { let s = SHOTS_BY_T0[0]; for (const x of SHOTS_BY_T0) if (x.t0 <= t + 1e-6) s = x; return s; };   // (29 Nov glitch: frames in the 0.02 s gaps between shots used the LAST shot)
function camera(t) {
  const s = shotAt(t); const c = s.f(t);
  if (s.shake) { const [t0, a] = s.shake, k = t > t0 ? a * Math.exp(-6 * (t - t0)) : 0; c.pos.x += (Math.sin(t * 29) * 0.7 + Math.sin(t * 17.3) * 0.3) * k; c.pos.y += (Math.cos(t * 23) * 0.7 + Math.cos(t * 13.1) * 0.3) * k; }   // shake < 5 Hz: no aliasing at 24 fps
  cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.tgt); cam.fov = c.fov; cam.updateProjectionMatrix();
  if (Q.get('cam')) { const v = Q.get('cam').split(',').map(Number); cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 45; cam.updateProjectionMatrix(); }
  const d = cam.position.distanceTo(c.tgt);
  WORLD.focus(c.tgt.x, c.tgt.z, c.pos.y > 4 ? 16 : 9);
  dof.uniforms.focus.value = d; dof.uniforms.aperture.value = Q.get('cam') ? 0 : d < 1.2 ? 0.006 : d < 3.2 ? 0.0035 : 0.0015;
  whip.uniforms.amt.value = 0;
  grade.uniforms.bw.value = ss(12.42, 12.62, t) * (1 - ss(20.45, 20.62, t));                        // flashback
  grade.uniforms.flash.value = 0.22 * (Math.exp(-30 * Math.abs(t - 12.5)) + Math.exp(-30 * Math.abs(t - 20.56)));
}

// ================= CAPTIONS =================
const CAPS = [[0.13, 'BANG,'], [0.5, 'JAGANG'], [0.74, 'BANG!'], [1.05, ''], [1.75, 'HIHUUU!'], [2.5, ''],
  [2.94, 'ENTAH SIAPA'], [3.88, 'YANG MEMULAINYA,'], [4.72, 'TAPI AKHIR-AKHIR INI'], [6.1, 'KAMPUNGKU PUNYA'], [7.02, 'KEBIASAAN BARU'], [7.8, 'YANG CUKUP ANEH.'], [8.95, ''],
  [9.04, 'SETIAP ADA ORANG'], [9.8, 'NAIK MOTOR LEWAT,'], [10.92, 'PASTI ADA SAJA'], [11.76, 'YANG TERIAK:'], [12.5, ''],
  [12.58, 'BANG,'], [13.1, 'JAGANG'], [13.4, 'BANG!'], [13.9, ''], [14.16, 'DAN BEGITU'], [14.62, 'PENGENDARANYA'], [15.28, 'MENGECEK STANDAR'], [16.02, 'MOTORNYA...'], [16.7, ''],
  [17.08, 'HIHUUU!'], [18.1, ''], [18.5, 'SATU KAMPUNG'], [19.68, 'LANGSUNG TERTAWA.'], [20.5, ''],
  [20.6, 'BAHKAN TEMANKU,'], [21.78, 'BUDI,'], [22.38, 'SAMPAI MENJADIKAN INI'], [23.32, 'SEBAGAI PEKERJAAN'], [24.1, 'SAMPINGAN.'], [24.8, ''],
  [25.0, 'BUD, LO NGAPAIN'], [26.0, 'DARI TADI'], [26.3, 'DI PINGGIR JALAN?'], [26.9, ''], [27.2, 'KERJA BRO,'], [28.2, 'CARI HIBURAN.'], [28.9, ''],
  [29.4, 'KERJA APAAN'], [30.3, 'CUMA TERIAK-TERIAK?'], [31.1, ''], [31.4, 'LO GAK NGERTI'], [32.3, 'EKONOMI KREATIF.'], [33.2, ''],
  [33.6, 'TAPI, SUATU SORE,'], [35.1, 'BUDI MENCOBA'], [35.8, 'MENGERJAI'], [36.3, 'SEORANG BAPAK'], [36.9, 'YANG SEDANG'], [37.5, 'MENGENDARAI MOTOR.'], [38.3, ''],
  [38.6, 'BANG,'], [39.1, 'JAGANG'], [39.5, 'BANG!'], [40.0, ''], [40.2, 'BAPAK ITU BERHENTI,'], [41.5, 'LALU MENOLEH.'], [42.2, ''],
  [42.4, 'KENAPA, DEK?'], [43.1, ''], [43.3, 'STANDAR MOTORNYA'], [44.1, 'BELUM DINAIKIN.'], [44.9, ''],
  [45.2, 'BAPAK ITU'], [45.7, 'MELIHAT KE BAWAH,'], [46.9, 'KEMUDIAN KEMBALI'], [47.8, 'MENATAP BUDI.'], [48.5, ''],
  [48.7, 'MEMANGNYA'], [49.5, 'SAYA LAGI PARKIR?'], [50.5, ''], [50.8, 'BUDI LANGSUNG'], [51.8, 'TERDIAM.'], [52.4, ''],
  [52.6, 'BELUM SEMPAT'], [53.2, 'DIA KABUR,'], [54.0, 'BAPAK ITU TURUN'], [54.8, 'DARI MOTOR'], [55.3, 'DAN MENGHAMPIRINYA.'], [56.1, ''],
  [56.3, 'JADI KAMU'], [57.2, 'YANG DARI TADI'], [57.9, 'TERIAK HIHU.'], [58.7, ''], [58.9, 'BUDI MULAI'], [60.0, 'PANIK.'], [60.5, ''], [60.7, 'IYA, PAK.'], [61.6, ''],
  [61.8, 'BAPAK ITU'], [62.3, 'MENGELUARKAN'], [62.9, 'SESUATU'], [63.5, 'DARI SAKUNYA.'], [64.3, ''], [64.5, 'SEBUAH'], [65.1, 'PELUIT.'], [65.6, ''],
  [65.8, 'LALU, DIA'], [66.5, 'MENIUPNYA'], [67.0, 'KERAS-KERAS.'], [67.45, 'PRIIIIT!'], [68.0, ''],
  [68.0, 'TIBA-TIBA,'], [68.8, 'DARI UJUNG JALAN'], [69.6, 'MUNCUL SEKITAR'], [70.6, '20 ORANG'], [71.5, 'SAMBIL BERTERIAK.'], [72.4, ''],
  [72.6, 'BANG,'], [73.2, 'JAGANG'], [73.7, 'BANG!'], [74.3, 'HIHUUU!'], [75.1, ''],
  [75.2, 'TERNYATA,'], [76.0, 'BAPAK ITU'], [76.5, 'KETUA KOMUNITAS'], [77.3, 'HIHUU.'], [77.9, ''],
  [78.0, 'DAN BUDI'], [78.8, 'BARU SAJA'], [79.6, 'MENGERJAI'], [80.1, 'PENDIRINYA SENDIRI.'], [END, '']];
const COL = { REYHAN: '#ffd23f', WARGA: '#ff8fb1', SATRIA: '#5fe0c8', BUDI: '#8fd3ff', 'PAK RT': '#ffb36b' };
function speakerAt(t) {
  if (t < 1.05 || (t >= 12.5 && t < 13.95)) return 'REYHAN';
  if ((t >= 1.7 && t < 2.6) || (t >= 16.95 && t < 18.2) || (t >= 72.5 && t < 75.2) || (t >= 67.4 && t < 68.0)) return t >= 67.4 && t < 68.0 ? 'PAK RT' : 'WARGA';
  if (speaking('budi', t)) return 'BUDI';
  if (speaking('pakrt', t)) return 'PAK RT';
  return 'SATRIA';
}
const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');
function watermark() {     // "GajeLu": "Gaje" white + "Lu" orange, no space
  const fs = 30 * W / 720, x = 24 * W / 720, y = 50 * W / 720;
  og.save(); og.font = `900 ${fs}px M`; og.textAlign = 'left'; og.textBaseline = 'alphabetic'; og.shadowColor = 'rgba(0,0,0,.45)'; og.shadowBlur = fs * 0.25; og.shadowOffsetY = fs * 0.05;
  og.fillStyle = 'rgba(255,255,255,.92)'; og.fillText('Gaje', x, y); const wG = og.measureText('Gaje').width;
  og.fillStyle = '#ffa630'; og.fillText('Lu', x + wG, y); og.restore();
}
function pill(cx, cy, text, fs, col) {
  og.save(); og.font = `700 ${fs}px O`; const tw = og.measureText(text).width, padX = fs * 0.55, h = fs * 1.45, w = tw + padX * 2;
  og.shadowColor = 'rgba(0,0,0,.35)'; og.shadowBlur = fs * 0.3; og.shadowOffsetY = fs * 0.08;
  og.fillStyle = col; og.beginPath(); og.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); og.fill();
  og.shadowColor = 'transparent'; og.fillStyle = '#141414'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(text, cx, cy + fs * 0.04); og.restore();
}
function caption(t) {
  watermark();
  if (Q.get('captions') === '0') return;
  let w = '', t0 = 0; for (const [tt, s] of CAPS) if (t >= tt) { w = s; t0 = tt; }
  if (!w) return;
  const big = w === 'HIHUUU!' || w === 'PRIIIIT!', sp = speakerAt(t0 + 0.05);   // speaker is locked to the caption line (30 Nov bug: tail of BUDI 'IYA, PAK.' showed SATRIA)
  const size = (big ? 108 : (w.length > 16 ? 40 : w.length > 13 ? 46 : 52)) * (W / 720) * (1 + 0.1 * Math.max(0, 1 - (t - t0) / 0.1));
  const cy = H * (big ? 0.3 : 0.72);
  og.save(); og.font = `700 ${size}px O`; og.textAlign = 'center'; og.textBaseline = 'middle';
  og.shadowColor = 'rgba(0,0,0,.55)'; og.shadowBlur = size * 0.25; og.shadowOffsetY = size * 0.06;
  og.fillStyle = big ? '#ffe14d' : (COL[sp] || '#fff'); og.fillText(w, W / 2, cy); og.restore();
  const fs = 24 * W / 720; pill(W / 2, cy - size * 0.62 - fs * 1.25, sp, fs, COL[sp] || '#fff');
}

// ================= FRAME =================
const CULL = makeCuller(STATIC_ROOTS, cam, WORLD.sun); window.CULL_ON = Q.get('nocull') !== '1'; window.CULL = CULL;
// ---- temporal pose filter (29 Nov deglitch): every character pose = weighted average of the poses at t-2..t+2 frames (1-4-6-4-1).
// Turns one-frame snaps into a short ease and removes vibration above ~6 Hz (IK flips, syllable twitches) while staying a pure function of t,
// so parallel / out-of-order rendering is unaffected. Teleports (> 0.5 m) and visibility changes are never blended; riders are left alone.
function evalAt(t) {
  performHouse(t); performAdit(t); performPakRT(t);
  if (t < 20.6) performCrowdA(t); else if (t < 68.4) for (const C of [rey, wowo, wati, ucup]) hide(C);
  performCrowdC(t); performBudi(t);
  camera(t);
  performSatria(t);
}
const FILTER_CAST = [sat, budi, pakrt, rey, wowo, wati, ucup, ...CLONES];
const _fM = new THREE.Matrix4(), _fP = new THREE.Vector3(), _fQ = new THREE.Quaternion(), _fS = new THREE.Vector3();
function snapPose() { return FILTER_CAST.map((C) => { C.root.updateMatrixWorld(true); C.root.matrixWorld.decompose(_fP, _fQ, _fS);
  const q = {}; for (const [n, b] of Object.entries(C.bones)) q[n] = b.quaternion.clone();
  return { vis: C.root.visible, rider: C.root.parent !== scene, p: _fP.clone(), r: _fQ.clone(), q, hip: C.bones.Hip ? C.bones.Hip.position.clone() : null }; }); }
function poseAt(t) {
  if (Q.get('nofilter') === '1') { evalAt(t); return; }
  const W = [1, 4, 6, 4, 1], S = [];
  for (let k = -2; k <= 2; k++) { if (k === 0) continue; evalAt(t + k / 24); S.push({ w: W[k + 2], s: snapPose() }); }
  evalAt(t); const cur = snapPose();                                  // the real frame last: faces, props and visibility come from t itself
  FILTER_CAST.forEach((C, ci) => { const c = cur[ci]; if (!c.vis || c.rider) return;
    const use = S.filter((x) => x.s[ci].vis && x.s[ci].p.distanceTo(c.p) < 0.5);   // samples still on the bike blend in: getting off is no longer a 1-frame snap
    if (!use.length) return;
    const wsum = 6 + use.reduce((a, x) => a + x.w, 0);
    const P = c.p.clone().multiplyScalar(6 / wsum); for (const x of use) P.addScaledVector(x.s[ci].p, x.w / wsum);
    const avgQ = (get) => { const q0 = get(c); let x = q0.x * 6, y = q0.y * 6, z = q0.z * 6, w = q0.w * 6;
      for (const u of use) { const q = get(u.s[ci]); const sg = (q.x * q0.x + q.y * q0.y + q.z * q0.z + q.w * q0.w) < 0 ? -1 : 1; x += sg * q.x * u.w; y += sg * q.y * u.w; z += sg * q.z * u.w; w += sg * q.w * u.w; }
      return new THREE.Quaternion(x, y, z, w).normalize(); };
    // root (world) -> back into the parent's space
    const R = avgQ((s) => s.r); _fM.compose(P, R, _fS.setFromMatrixScale(C.root.matrixWorld)); C.root.parent.updateMatrixWorld(true);
    _fM.premultiply(new THREE.Matrix4().copy(C.root.parent.matrixWorld).invert()); _fM.decompose(C.root.position, C.root.quaternion, C.root.scale);
    for (const n of Object.keys(C.bones)) C.bones[n].quaternion.copy(avgQ((s) => s.q[n]));
    if (C.bones.Hip && c.hip) { const h = c.hip.clone().multiplyScalar(6 / wsum); for (const u of use) h.addScaledVector(u.s[ci].hip, u.w / wsum); C.bones.Hip.position.copy(h); }
    C.root.updateMatrixWorld(true);
    if (C.blob && C.blob.visible && C.bones.L_Foot) { const a = wpos(C, 'L_Foot'), b = wpos(C, 'R_Foot'); C.blob.position.x = (a.x + b.x) / 2; C.blob.position.z = (a.z + b.z) / 2 + 0.02; }
  });
  placeWhistle(t); camera(t);                                         // the camera frames the filtered heads
}
window.frame = (t) => {
  poseAt(t); smoke(t);
  if (window.CULL_ON) CULL.update(); else CULL.restore();
  if (Q.get('raw') === '1') renderer.render(scene, cam); else composer.render();
  og.drawImage(renderer.domElement, 0, 0); caption(t);
  return out.toDataURL('image/jpeg', 0.92);
};
window.frameCam = (v) => { cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 45; cam.updateProjectionMatrix(); WORLD.focus(v[3], v[5], 14);
  composer.render(); og.clearRect(0, 0, W, H); og.drawImage(renderer.domElement, 0, 0); return out.toDataURL('image/jpeg', 0.85); };
// shot diagnostics (no render): occlusion grid + how big the nearest head is on screen
window.capAudit = () => { const out = []; for (let i = 0; i < Math.round(END * 24); i++) { const t = i / 24; let w = '', t0 = 0; for (const [tt, x] of CAPS) if (t >= tt) { w = x; t0 = tt; }
  if (w && speakerAt(t) !== speakerAt(t0 + 0.05)) out.push([i, w, speakerAt(t0 + 0.05), speakerAt(t)]); } return out; };
window.poseOnly = (t) => {     // animation + camera only (no render): for jitter analysis
  poseAt(t);
  const o = { cam: [...cam.position.toArray(), ...new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion).toArray(), cam.fov] };
  for (const [k, C] of Object.entries({ sat, budi, pakrt, adit, rey, wowo, wati, ucup })) { if (!C.root.visible) continue;
    for (const b of ['Head', 'L_Hand', 'R_Hand', 'Hip', 'L_Foot', 'R_Foot', 'L_Forearm', 'R_Forearm']) if (C.bones[b]) o[k + '.' + b] = wpos(C, b).toArray(); }
  return o; };
window.__CAM = cam; window.__THREE = THREE; window.__CH = { sat, budi, pakrt };
window.diag = (ts) => { const rc = new THREE.Raycaster(), res = [], CH = { sat, budi, pakrt, adit, rey, wowo, wati, ucup };
  const SEG = [['Head', null], ['NeckTwist01', 'Head'], ['Spine02', 'NeckTwist01'], ['Hip', 'Spine02'], ['L_Upperarm', 'L_Forearm'], ['R_Upperarm', 'R_Forearm'], ['L_Forearm', 'L_Hand'], ['R_Forearm', 'R_Hand'], ['L_Thigh', 'L_Calf'], ['R_Thigh', 'R_Calf']];
  const statics = []; for (const r of STATIC_ROOTS) r.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) statics.push(o); });
  const segD = (p, a, b) => { const ab = b.clone().sub(a), u = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(1e-6, ab.lengthSq()))); return p.distanceTo(a.clone().addScaledVector(ab, u)); };
  for (const t of ts) {
    window.frame(t);
    const c = shotAt(t).f(t), td = cam.position.distanceTo(c.tgt), occ = []; let n = 0, bad = 0;
    for (let iy = -1; iy <= 1; iy++) for (let ix = -1; ix <= 1; ix++) { n++;
      rc.setFromCamera(new THREE.Vector2(ix * 0.45, iy * 0.35), cam); rc.far = td * 0.7; rc.near = 0.03;
      const hits = rc.intersectObjects(statics, false).filter((h) => h.object.visible && !(h.object.material && h.object.material.transparent));
      if (hits.length) { bad++; let o = hits[0].object, nm = o.name; while (o.parent && !nm) { o = o.parent; nm = o.name; } occ.push(nm.slice(0, 18) + '@' + hits[0].distance.toFixed(1)); } }
    // characters: camera inside a body, or a body crossing the central view between camera and target
    const near = []; let best = null;
    for (const [k, C] of Object.entries(CH)) { if (!C.root.visible) continue; const h = wpos(C, 'Head'); const dd = h.distanceTo(c.tgt); if (!best || dd < best.dd) best = { k, h, dd };
      let dc = 1e9; for (const [a, b] of SEG) { if (!C.bones[a]) continue; const pa = wpos(C, a), pb = b && C.bones[b] ? wpos(C, b) : pa.clone().add(V3(0, 0.25, 0)); dc = Math.min(dc, segD(cam.position, pa, pb)); }
      if (dc < 0.45) near.push(k + ':' + dc.toFixed(2));
      const along = h.clone().sub(cam.position).dot(c.tgt.clone().sub(cam.position).normalize()), lat = segD(h, cam.position, c.tgt);
      if (dd > 0.6 && along > 0.1 && along < td - 0.4 && lat < 0.3) near.push('block:' + k); }
    let hw = null; if (best && best.dd < 0.6) { const d = cam.position.distanceTo(best.h), hf = Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * W / H); hw = +(0.42 / (2 * d * Math.tan(hf))).toFixed(2); }
    res.push({ t, subj: best && best.dd < 0.6 ? best.k : '-', headW: hw, occ: bad + '/' + n, what: [...new Set(occ.map((x) => x.split('@')[0]))].slice(0, 3).join(','), chars: near.join(' ') }); }
  return res; };
window.frame(+(Q.get('t') || 0)); document.body.appendChild(out); renderer.domElement.style.display = 'none';
window.DONE = true;
</script></body></html>
