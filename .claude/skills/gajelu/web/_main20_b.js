
// ================= 20 s: events, wheelie, smoke, cast =================
const { applyCamera, cameraAt } = await import('./camtrack.js');
const { SEGS, segAt, END } = await import('./cam20.js');
pakrt.root.visible = pakrt.blob.visible = false;                       // Pak RT is not in adegan 1-3 (his matic is parked as a hint)
// ---- wheelie pivot: rear tyre contact (rig local, bike at origin) ----
let REAR = -1e9;
MOT.root.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let k = 0; k < p.count; k += 3) { const v = toLocal(V3(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(o.matrixWorld)); if (v.y < 0.1 && v.x > REAR) REAR = v.x; } });
REAR -= 0.12;                                                            // contact patch is a bit inside the tyre's back edge
WH.attach(bike); WH.attach(adit.root);
const EXH = V3(REAR - 0.1, 0.24, -0.15);                                 // exhaust tip (right side, low, at the back)

// two prank events: the hook (flash-forward) and the replay the narration walks through
const STOP_Z = -16.0;
const E1 = { sh0: 0.0, sh1: 1.0, stop: 1.2, appr: 1.2, from: 6.5, chk: 1.0, r0: 1.15, r1: 1.55, kick: 1.5, hi: 1.75, go: 2.3 };
const E2 = { sh0: 12.55, sh1: 13.75, stop: 13.9, appr: 4.6, from: 26, chk: 14.2, r0: 14.55, r1: 15.4, kick: 15.95, hi: 16.88, go: 18.15 };
const evAt = (t) => (t < 8 ? E1 : E2);
function bikeZ(t, E) {
  if (t < E.stop) { const u = cl((t - (E.stop - E.appr)) / E.appr); return STOP_Z - E.from * Math.pow(1 - u, 2.0); }
  if (t < E.go) return STOP_Z + 0.06 * ss(E.stop, E.go - 0.05, t);
  const d = t - E.go; return STOP_Z + 0.06 + 0.6 * d + 4.5 * d * d;     // guns it
}
const pitchAt = (t, E) => t < E.go ? 0 : 0.62 * ss(E.go, E.go + 0.42, t) + 0.05 * Math.sin(9 * (t - E.go)) * ss(E.go + 0.3, E.go + 0.7, t);   // standing on the rear wheel
// rig-local transform helper for any time (used by the smoke, which must not depend on render order)
const _q = new THREE.Quaternion(), _z = V3(0, 0, 1);
function exhaustWorld(t, E, local = EXH) {
  const bx = -bikeZ(t, E), p = pitchAt(t, E);
  const v = local.clone().sub(V3(REAR, 0, 0)).applyQuaternion(_q.setFromAxisAngle(_z, -p)).add(V3(bx + REAR, 0, 0));
  return toWorld(v);
}
// ---- exhaust + burnout smoke: puffs fully determined by time ----
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const PUFFS = [];
for (const E of [E1, E2]) {
  for (let k = 0; k < 22; k++) PUFFS.push({ E, te: E.go - 0.04 + k * 0.045, kind: 'exh', s: hsh(k * 1.7 + E.go) });              // exhaust stream while he guns it (first ~1 s only)
  for (let k = 0; k < 10; k++) PUFFS.push({ E, te: E.go + k * 0.04, kind: 'tyre', s: hsh(k * 3.3 + E.go * 2) });                  // burnout cloud at the rear tyre
}
const SPR = PUFFS.map(() => { const m = new THREE.SpriteMaterial({ map: smokeTex, color: '#e4e1e6', transparent: true, depthWrite: false, opacity: 0 }); const s = new THREE.Sprite(m); s.visible = false; scene.add(s); return s; });
function smoke(t) {
  PUFFS.forEach((P, i) => { const sp = SPR[i], age = t - P.te;
    if (age < 0 || age > 2.6) { sp.visible = false; return; }
    const o = P.kind === 'exh' ? exhaustWorld(P.te, P.E) : exhaustWorld(P.te, P.E, V3(REAR + 0.02, 0.05, (P.s - 0.5) * 0.2));
    const k = (1 - Math.exp(-age * 1.6)) / 1.6;
    const vel = P.kind === 'exh' ? V3((P.s - 0.5) * 0.7, 0.45 + 0.3 * P.s, -0.9 - 0.4 * P.s) : V3((P.s - 0.5) * 1.6, 0.25 + 0.2 * P.s, -0.5 + (P.s - 0.5));
    sp.position.copy(o).addScaledVector(vel, k).add(V3(0, 0.12 * age * age, 0));
    const size = (P.kind === 'exh' ? 0.14 : 0.3) + (P.kind === 'exh' ? 0.85 : 1.3) * (1 - Math.exp(-age * 1.3));
    sp.scale.setScalar(size); sp.material.rotation = P.s * 6 + age * 0.4 * (P.s - 0.5);
    const dc = sp.position.distanceTo(cam.position) - size * 0.5;                     // never let a puff sit on the lens
    sp.material.opacity = (P.kind === 'exh' ? 0.5 : 0.42) * Math.min(1, age / 0.06) * Math.exp(-age * 1.05) * ss(0.8, 2.2, dc); sp.visible = sp.material.opacity > 0.005; });
}

// ---- characters ----
const POS = { rey: V3(1.91, 0, -14.28), wowo: V3(2.83, 0, -15.47), wati: V3(2.35, 0, -16.6), ucup: V3(1.95, 0, -13.6), sat: V3(3.13, 0, -10.81), budi: V3(5.41, 0, -14.79) };
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);
function performAdit(t, E) {
  const bx = -bikeZ(t, E), speed = Math.abs(bikeZ(t + 0.02, E) - bikeZ(t - 0.02, E)) / 0.04, p = pitchAt(t, E);
  WH.position.set(bx + REAR, 0, 0); WH.rotation.set(0, 0, -p);
  bike.position.set(-REAR, (p > 0.01 ? 0 : 0.003 * Math.sin(t * 23) * Math.min(1, speed)), 0); bike.rotation.set(0, 0, p > 0.01 ? 0 : 0.01 * Math.sin(t * 2.1));
  resetPose(adit); adit.root.rotation.set(0, -Math.PI / 2, 0); adit.root.position.set(-REAR + SEAT.x - 0.1, SEAT.y + 0.04 - adit.hipY, 0); RIG.updateMatrixWorld(true);
  const W = (v) => WH.localToWorld(v.clone().add(V3(-REAR, 0, 0)));
  const qWH = WH.getWorldQuaternion(new THREE.Quaternion()), rw = (v) => v.clone().applyQuaternion(qWH);
  const checking = ss(E.chk, E.chk + 0.3, t) * (1 - ss(E.hi + 0.15, E.hi + 0.45, t));
  const gun = ss(E.go - 0.15, E.go + 0.2, t);                              // tucks in and grips hard when he guns it
  lean(adit, 0.6 + 0.1 * checking + 0.35 * gun, 0.18 * checking);
  const reachOnBar = (P, grip) => { const sh = wpos(adit, P + 'Upperarm'), g = W(grip), c = W(BAR_C), maxR = adit.armL * 0.97;
    for (let k = 0; k <= 20; k++) { const q = g.clone().lerp(c, k / 20); if (q.distanceTo(sh) <= maxR) return q; } return sh.clone().add(c.clone().sub(sh).setLength(maxR)); };
  ik(B(adit, 'R_Upperarm'), B(adit, 'R_Forearm'), B(adit, 'R_Hand'), reachOnBar('R_', GRIP_R), wpos(adit, 'R_Upperarm').add(rw(V3(0.1, -0.35, -0.35))));
  ik(B(adit, 'L_Upperarm'), B(adit, 'L_Forearm'), B(adit, 'L_Hand'), reachOnBar('L_', GRIP_L), wpos(adit, 'L_Upperarm').add(rw(V3(0.1, -0.35, 0.35))));
  const footR = W(V3(-0.06, BOARD + 0.02, -0.13)), footBoardL = W(V3(-0.06, BOARD + 0.02, 0.13));
  const reach = ss(E.r0, E.r1, t) * (1 - ss(E.hi + 0.2, E.hi + 0.5, t));
  const kick = Math.max(0, Math.sin(Math.PI * cl((t - E.kick) / 0.3))) * (t < E.kick + 0.3 ? 1 : 0);
  const footL = footBoardL.clone().lerp(W(V3(0.2 + 0.08 * kick, 0.14 - 0.05 * kick, 0.36)), reach);
  ik(B(adit, 'R_Thigh'), B(adit, 'R_Calf'), B(adit, 'R_Foot'), footR, wpos(adit, 'R_Thigh').add(rw(V3(-1, 0.4, -0.15))));
  ik(B(adit, 'L_Thigh'), B(adit, 'L_Calf'), B(adit, 'L_Foot'), footL, wpos(adit, 'L_Thigh').add(rw(V3(-1, 0.4, 0.35 * reach + 0.15))));
  const toRey = POS.rey.clone().sub(wpos(adit, 'Head')).setY(0).normalize(), lookDown = rw(V3(0.35, -1.6, 0.8));
  const ld = rw(V3(-0.5, 0, 0));
  ld.lerp(toRey.clone().multiplyScalar(0.7), ss(E.sh0 + 0.2, E.sh0 + 0.5, t) * (1 - ss(E.chk - 0.05, E.chk + 0.1, t)));
  ld.lerp(lookDown.clone().multiplyScalar(0.45), checking * (1 - ss(E.hi + 0.02, E.hi + 0.2, t)));
  ld.lerp(toRey.clone().multiplyScalar(0.6), ss(E.hi + 0.02, E.hi + 0.2, t) * (1 - ss(E.go - 0.2, E.go, t)));
  look(adit, ld, 1);
  const a = {};
  if (t > E.chk && t < E.hi) Object.assign(a, { look: [0.3, 1], mouth: t > E.kick ? 'flat' : 'o', open: t > E.kick ? 0 : 0.35, brows: t > E.kick + 0.1 ? 'sad' : undefined });
  if (t >= E.hi) Object.assign(a, { wide: 1, blush: ss(E.hi, E.hi + 0.25, t), mouth: 'embarrassed', brows: 'sad', look: [-0.6, 0], sweat: cl((t - E.hi) * 2) });
  if (t >= E.go - 0.1) Object.assign(a, { mouth: 'shout', open: 0.5, brows: 'angry', look: [0, 0] });   // guns it, gritted
  if (Math.abs(t - (E.sh0 + 0.55)) < 0.05) a.blink = 1;
  { const palm = ss(E.hi + 0.12, E.hi + 0.3, t) * (1 - ss(E.go - 0.25, E.go - 0.1, t));      // malu: left hand over the face before he bolts
    if (palm > 0.01) { const hd = wpos(adit, 'Head'), fw = rw(V3(-1, 0, 0)); const tgt = hd.clone().addScaledVector(fw, 0.13).add(V3(0, -0.03, 0)), cur = reachOnBar('L_', GRIP_L);
      ik(B(adit, 'L_Upperarm'), B(adit, 'L_Forearm'), B(adit, 'L_Hand'), cur.lerp(tgt, palm), wpos(adit, 'L_Upperarm').add(rw(V3(0.1, -0.4, 0.45)))); } }
  adit.setFace(a);
  { const bw = toWorld(V3(bx, 0, 0)); adit.blob.position.set(bw.x, 0.006, bw.z); adit.blob.scale.set(0.75, 1.8 * (1 - 0.3 * p), 1); }
}
function performCrowd(t, E) {
  const bikeW = V3(0.8, 0, bikeZ(t, E)), far = bikeW.z < -26 || bikeW.z > 4;                 // bike off stage
  const roadLook = V3(0.8, 0, -24);
  const laugh = t > E.hi + 0.45 ? ss(E.hi + 0.45, E.hi + 0.75, t) * (E === E1 ? 1 - ss(E.hi + 2.6, E.hi + 3.4, t) : 1) : 0;
  // Reyhan: waits at the verge looking down the road; shouts (arms at his sides, per Irav) when the bike comes; HIHUU jump; points at the foot
  const shout = ss(E.sh0, E.sh0 + 0.12, t) * (1 - ss(E.sh1 - 0.05, E.sh1 + 0.15, t));
  const ry = far ? yawTo(POS.rey, roadLook) : yawTo(POS.rey, V3(0.8, 0, -19.5)) * (1 - ss(E.sh1 - 0.1, E.sh1 + 0.4, t)) + yawTo(POS.rey, bikeW) * ss(E.sh1 - 0.1, E.sh1 + 0.4, t);
  stand(rey, POS.rey, ry, t, { tc: E.hi, k: 1.1, sway: 0.3 * shout });
  if (t <= E.hi - 0.3) armsDown(rey, -0.06 * shout, 0.14 + 0.06 * shout);
  look(rey, V3(-0.4, 0.05, -0.3).multiplyScalar(0.4), 1);
  // warga
  for (const [C, P, dt, k, ph] of [[wowo, POS.wowo, -0.03, 1.2, 0], [wati, POS.wati, 0.05, 0.85, 1], [ucup, POS.ucup, 0.0, 1.35, 2]]) {
    stand(C, P, (far ? yawTo(P, roadLook) : yawTo(P, bikeW)) + 0.25, t, { tc: E.hi + dt, k, idle: ph });
    look(C, (far ? roadLook : bikeW).clone().sub(P).setY(0).normalize().multiplyScalar(0.25), 1);
  }
  if (laugh > 0.001) for (const [C, ph] of [[rey, 0.2], [wowo, 0], [wati, 0.5], [ucup, 0.3]]) clipPose(C, SRC, 'laugh_01', 1.2 + ph + (t - E.hi - 0.45) * 1.1, { weight: laugh });
  const hiOn = t > E.hi - 0.04 && t < E.hi + 1.4, adW = wpos(adit, 'L_Foot');
  if (!(t > E.hi - 0.3 && laugh > 0.5)) handsOnHips(wati);                                   // emak galak: kacak pinggang
  if (t > E.hi + 0.1 && t < E.hi + 2.2) arm(wati, 'R_', at(wati, 'R_Upperarm', 0.18, -0.05, 0.3 + 0.04 * Math.sin(t * 26)), 0, -0.6, -0.2);   // shaking fist
  if (t > E.hi + 0.1 && laugh > 0.3) { pointAt(wowo, 'R_', adW); arm(wowo, 'L_', at(wowo, 'Spine01', 0.22, 0.02, 0.0), 0.1, 0.6, -0.3); }  // points at Adit, holds his belly
  if (t > E.hi + 0.15 && t < E.hi + 2.6) clap(ucup, t);                                       // Ucup claps
  if (t > E.hi + 0.25 && t < E.go + 0.6) pointAt(rey, 'R_', adW);                             // Reyhan points at the foot
  // faces + mouths (VO) + talking heads
  const rfc = { screen: 'normal', mouth: 'cheeky' };
  if (t > E.sh0 && t < E.sh1) Object.assign(rfc, { screen: 'shout', mouth: 'shout', open: talk(t, 1.6) });
  if (hiOn) Object.assign(rfc, { screen: 'shout', mouth: 'shout', open: 0.1 + talk(t, 1.3) });
  if (laugh > 0.3 && !hiOn) Object.assign(rfc, { screen: 'happy', mouth: 'grin' });
  if ((t > E.sh0 && t < E.sh1 + 0.05) || hiOn) speakHead(rey, t, 1.3, 0.5);
  rey.setFace(rfc);
  wowo.setFace(hiOn ? { mouth: 'shout', open: 0.25 + talk(t), happyEyes: true, brows: 'up' } : laugh > 0.3 ? { mouth: 'grin', happyEyes: true, brows: 'up' } : { mouth: 'cheeky', happyEyes: false, brows: 'up' });
  wati.setFace(hiOn ? { mouth: 'shout', open: 0.2 + talk(t), brows: 'angry' } : { mouth: laugh > 0.3 ? 'grin' : 'frown', look: [-0.4, 0], brows: 'angry' });
  ucup.setFace({ expr: hiOn ? 'ketawa' : laugh > 0.3 ? 'senang' : (t > E.sh0 && t < E.hi) ? 'kaget' : 'bingung', open: hiOn ? 0.15 + talk(t) : 0.4, look: [-0.5, 0] });
  if (hiOn) for (const [C, sd] of [[wowo, 1.1], [wati, 2.3], [ucup, 3.7]]) speakHead(C, t, 1.2, sd);
  for (const C of [rey, wowo, wati, ucup]) blobUnder(C);
}
function performSatria(t) {
  const onCam = t >= 2.95 && t < 12.5;
  resetPose(sat); sat.root.position.copy(POS.sat);
  sat.root.rotation.set(0, onCam ? yawTo(POS.sat, cam.position) + 0.12 : yawTo(POS.sat, V3(0.8, 0, -16)), 0); sat.root.updateMatrixWorld(true);
  clipPose(sat, SRC, 'look_around', 2.0 + t * 0.35, { weight: 0.5 });
  sat.root.updateMatrixWorld(true);
  if (onCam) {
    const camDir = cam.position.clone().sub(wpos(sat, 'NeckTwist01')).setY(0).normalize();
    look(sat, camDir.multiplyScalar(0.3).add(V3(0, -env(t) * 0.05, 0)), 1);
    const beat = talk(t), pnt = ss(9.75, 10.0, t) * (1 - ss(11.6, 12.0, t));             // "naik motor lewat" -> points at the road; the camera follows his hand
    arm(sat, 'L_', at(sat, 'Spine02', 0.27 + 0.04 * beat, 0.16, -0.12 + 0.07 * beat), 0.0, 0.6, -0.3);
    const road = V3(0.8, 1.0, -17.0), restR = at(sat, 'Hip', 0.05 + 0.03 * beat, -0.2, 0.0);
    if (pnt > 0.01) { const sh = wpos(sat, 'R_Upperarm'); arm(sat, 'R_', restR.lerp(sh.clone().add(road.clone().sub(sh).setLength(sat.armL * 0.95)), pnt), 0, -0.3, -0.5); }
    else arm(sat, 'R_', restR, -0.1, -0.5, 0);
    speakHead(sat, t, 1.0, 0.9);
    sat.setFace({ mouth: 'smile', open: Math.min(0.95, talk(t, 1.2)), look: [0.1, 0.05], brows: t > 7.0 && t < 8.9 ? 'up' : undefined, blink: (Math.abs(t - 3.45) < 0.05 || Math.abs(t - 6.9) < 0.05) ? 1 : 0 });
  } else { armsDown(sat, 0.02 * Math.sin(t * 1.3), 0.12); sat.setFace({ mouth: 'smile', look: [-0.3, 0] }); }
  // Budi peeks from behind the pos ronda while Satria talks, rubbing his hands: next victim
  const peek = ss(7.6, 8.3, t) * (1 - ss(12.3, 12.6, t));
  resetPose(budi); budi.root.position.copy(POS.budi).add(V3(-0.3 * peek, 0, 0.15 * peek)); budi.root.rotation.set(0, yawTo(POS.budi, V3(0.9, 0, -8.8)), 0); budi.root.updateMatrixWorld(true);
  clipPose(budi, SRC, 'look_around', 4.0 + t * 0.6, { weight: 1 });
  lean(budi, 0.12, -0.35 * peek); rubHands(budi, t);
  budi.setFace({ open: 0.3 + 0.3 * Math.abs(Math.sin(t * 3)), blink: Math.abs(t - 9.1) < 0.05 ? 1 : 0 });
  for (const C of [sat, budi]) blobUnder(C);
}

// ================= CAMERA =================
function camera(t) {
  const s = segAt(t); const c = applyCamera(cam, s.keys, t);
  if (Q.get('cam')) { const v = Q.get('cam').split(',').map(Number); cam.position.set(v[0], v[1], v[2]); cam.lookAt(v[3], v[4], v[5]); cam.fov = v[6] || 45; cam.updateProjectionMatrix(); }
  const d = cam.position.distanceTo(c.tgt);
  WORLD.focus(c.tgt.x, c.tgt.z, 9);
  dof.uniforms.focus.value = d; dof.uniforms.aperture.value = Q.get('cam') ? 0 : d < 3.2 ? 0.0045 : 0.0018;
  whip.uniforms.amt.value = 0;
  grade.uniforms.flash.value = 0;
}

// ================= CAPTIONS (Kacaurus: Oswald caps, soft shadow, coloured speaker tag) =================
const CAPS = [[0.13, 'BANG,'], [0.5, 'JAGANG'], [0.74, 'BANG!'], [1.05, ''], [1.75, 'HIHUUU!'], [2.55, ''],
  [2.94, 'ENTAH SIAPA'], [3.88, 'YANG MEMULAINYA,'], [4.72, 'TAPI AKHIR-AKHIR INI'], [6.1, 'KAMPUNGKU PUNYA'], [7.02, 'KEBIASAAN BARU'], [7.8, 'YANG CUKUP ANEH.'], [8.95, ''],
  [9.04, 'SETIAP ADA ORANG'], [9.8, 'NAIK MOTOR LEWAT,'], [10.92, 'PASTI ADA SAJA'], [11.76, 'YANG TERIAK:'], [12.5, ''],
  [12.58, 'BANG,'], [13.1, 'JAGANG'], [13.4, 'BANG!'], [13.9, ''], [14.16, 'DAN BEGITU'], [14.62, 'PENGENDARANYA'], [15.28, 'MENGECEK STANDAR'], [16.02, 'MOTORNYA...'], [16.7, ''],
  [16.88, 'HIHUUU!'], [18.1, ''], [18.5, 'SATU KAMPUNG'], [19.68, 'LANGSUNG TERTAWA.'], [END, '']];
const SPEAKER = [[0, 1.05, 'REYHAN', '#ffd23f'], [1.7, 2.6, 'WARGA', '#ff8fb1'], [2.9, 12.5, 'SATRIA', '#5fe0c8'], [12.5, 13.95, 'REYHAN', '#ffd23f'], [14.0, 16.8, 'SATRIA', '#5fe0c8'], [16.85, 18.2, 'WARGA', '#ff8fb1'], [18.3, 99, 'SATRIA', '#5fe0c8']];
const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');
// watermark "GajeLu" ("Gaje" white + "Lu" orange, no space)
function watermark() {
  const fs = 30 * W / 720, x = 24 * W / 720, y = 50 * W / 720;
  og.save(); og.font = `900 ${fs}px M`; og.textAlign = 'left'; og.textBaseline = 'alphabetic'; og.shadowColor = 'rgba(0,0,0,.45)'; og.shadowBlur = fs * 0.25; og.shadowOffsetY = fs * 0.05;
  og.fillStyle = 'rgba(255,255,255,.92)'; og.fillText('Gaje', x, y); const wG = og.measureText('Gaje').width;
  og.fillStyle = '#ffa630'; og.fillText('Lu', x + wG, y); og.restore();
}
function pill(cx, cy, text, fs, col) {
  og.font = `700 ${fs}px O`; const tw = og.measureText(text).width, padX = fs * 0.55, h = fs * 1.45, w = tw + padX * 2, r = h / 2;
  og.save(); og.shadowColor = 'rgba(0,0,0,.35)'; og.shadowBlur = fs * 0.3; og.shadowOffsetY = fs * 0.08;
  og.fillStyle = col; og.beginPath(); og.roundRect(cx - w / 2, cy - h / 2, w, h, r); og.fill(); og.restore();
  og.save(); og.font = `700 ${fs}px O`; og.fillStyle = '#141414'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(text, cx, cy + fs * 0.04); og.restore();
}
function caption(t) {
  watermark();
  if (Q.get('captions') === '0') return;
  let w = '', t0 = 0; for (const [tt, s] of CAPS) if (t >= tt) { w = s; t0 = tt; }
  if (!w) return;
  const big = w === 'HIHUUU!', sp = SPEAKER.find(([a, b]) => t >= a && t < b);
  const size = (big ? 108 : (w.length > 14 ? 44 : 52)) * (W / 720) * (1 + 0.1 * Math.max(0, 1 - (t - t0) / 0.1));
  const cy = H * (big ? 0.3 : 0.72);
  og.save(); og.translate(W / 2, cy);
  og.font = `700 ${size}px O`; og.textAlign = 'center'; og.textBaseline = 'middle';
  og.shadowColor = 'rgba(0,0,0,.55)'; og.shadowBlur = size * 0.25; og.shadowOffsetY = size * 0.06;
  og.fillStyle = big ? '#ffe14d' : (sp ? sp[3] : '#ffffff'); og.fillText(w, 0, 0); og.restore();
  if (sp) { const fs = 24 * W / 720; pill(W / 2, cy - size * 0.62 - fs * 1.25, sp[2], fs, sp[3]); }   // name pill sits clearly above the line, with a gap
}
window.frame = (t) => {
  camera(t);
  performAdit(t, evAt(t)); performCrowd(t, evAt(t)); performSatria(t); smoke(t);
  if (Q.get('raw') === '1') renderer.render(scene, cam); else composer.render();
  og.drawImage(renderer.domElement, 0, 0); caption(t);
  return out.toDataURL('image/jpeg', 0.92);
};
window.frame(+(Q.get('t') || 0)); document.body.appendChild(out); renderer.domElement.style.display = 'none';
window.DONE = true;
</script></body></html>
