
// ================= CAST =================
const adit = await loadChar('adit'), rey = await loadChar('reyhan', { rotY: -Math.PI / 2 }), sat = await loadChar('satria'), wowo = await loadChar('wowo', { scale: 1.95 });
const budi = await loadChar('budi', { donor: 'satria', srcRotY: -Math.PI / 2 });
const SRC = makeSource(sat);                                   // Satria's 6 Tripo clips drive everyone (same skeleton names)
const VO = await (await fetch('vo_env.json')).json();
const env = (t) => { const i = Math.max(0, Math.min(VO.env.length - 1, t * VO.fps)), a = Math.floor(i), f = i - a; return VO.env[a] * (1 - f) + (VO.env[Math.min(a + 1, VO.env.length - 1)] || 0) * f; };
const MOT = await loadMotor('motor_adit', 1.45);
const bike = new THREE.Group(); MOT.root.rotation.y = Math.PI; bike.add(MOT.root); scene.add(bike);       // front -> -x
for (const C of [adit, rey, sat, wowo, budi]) { scene.add(C.root); scene.add(C.blob); }
// the model's side stand is modelled DOWN; hide it and add the stand folded UP (the joke: it is already up)
MOT.root.traverse((o) => { if (o.name === 'tripo_part_36') o.visible = false; });
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), new THREE.MeshStandardMaterial({ color: '#2a2a2c', roughness: 0.45, metalness: 0.7 }));
  st.rotation.z = Math.PI / 2 - 0.12; st.position.set(0.1, 0.19, 0.13); st.castShadow = true; bike.add(st);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 0.035), st.material); foot.position.set(0.22, 0.205, 0.13); bike.add(foot); }
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const B = (C, n) => C.bones[n];
// ---- measure the bike (bike-local, bike at origin) ----
scene.updateMatrixWorld(true);
const rc = new THREE.Raycaster();
const down = (x, z) => { rc.set(V3(x, 3, z), V3(0, -1, 0)); const h = rc.intersectObject(MOT.root, true)[0]; return h ? h.point.y : 0; };
const SEAT = V3(0.24, down(0.24, 0), 0);
let gL = null, gR = null;
MOT.root.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let k = 0; k < p.count; k += 2) { const v = V3(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(o.matrixWorld);
  if (v.x < -0.12 && v.y > 0.74 && v.y < 0.98) { if (!gL || v.z > gL.z) gL = v; if (!gR || v.z < gR.z) gR = v; } } });
const GRIP_L = gL.clone().add(V3(0.02, 0, -0.06)), GRIP_R = gR.clone().add(V3(0.02, 0, 0.06));
const BOARD = down(-0.02, 0.12);
const BAR_C = GRIP_L.clone().add(GRIP_R).multiplyScalar(0.5);
GRIP_L.y = GRIP_R.y = Math.max(GRIP_L.y, GRIP_R.y) - 0.01;      // level the bar (grip probe picked the mirror stem on one side)
// ---- characters' rest measurements ----
function restInfo(C) { C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true);
  const hip = wpos(C, 'Hip'), sh = wpos(C, 'L_Upperarm'), el = wpos(C, 'L_Forearm'), ha = wpos(C, 'L_Hand'), th = wpos(C, 'L_Thigh'), kn = wpos(C, 'L_Calf'), ft = wpos(C, 'L_Foot');
  C.hipY = hip.y; C.armL = sh.distanceTo(el) + el.distanceTo(ha); C.legL = th.distanceTo(kn) + kn.distanceTo(ft); C.footY = ft.y; }
[adit, rey, sat, wowo, budi].forEach(restInfo);
window.MEAS = { SEAT: SEAT.toArray(), GRIP_L: GRIP_L.toArray(), GRIP_R: GRIP_R.toArray(), BOARD, aditHip: adit.hipY, armL: adit.armL, legL: adit.legL };

// ================= TIMING / ACTING =================
const cl = (x) => Math.min(1, Math.max(0, x));
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const outBack = (a, b, t) => { const x = cl((t - a) / (b - a)) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
const ring = (t0, t, w = 15, k = 4.5) => t < t0 ? 0 : Math.exp(-k * (t - t0)) * Math.sin(w * (t - t0));
const T_HI = 4.9, DUR = 5.9, LANE_Z = 0.85;
// bike path: rolls in, slows while the rider checks the stand, then bolts off after the HIHUU
function bikeX(t) {
  const stopX = 1.35;
  if (t < 3.1) { const u = t / 3.1; return stopX + 3.6 * Math.pow(1 - u, 2.2); }
  if (t < 5.25) return stopX - 0.06 * ss(3.1, 5.2, t);
  const d = t - 5.25; return stopX - 0.06 - 3.2 * d * d;
}
// arms hanging relaxed (from T-pose) with a little swing
function armsDown(C, swing = 0, out = 0.12) {
  const f = C.root.getWorldDirection(V3()), side = V3().crossVectors(V3(0, 1, 0), f).normalize();   // character's left
  for (const [s, P] of [[1, 'L_'], [-1, 'R_']]) {
    const sh = wpos(C, P + 'Upperarm');
    const tgt = sh.clone().add(V3(0, -C.armL * 0.93, 0)).addScaledVector(side, s * out * C.armL).addScaledVector(f, 0.05 + swing * s);
    ik(B(C, P + 'Upperarm'), B(C, P + 'Forearm'), B(C, P + 'Hand'), tgt, sh.clone().addScaledVector(f, -0.3).addScaledVector(side, s * 0.2).add(V3(0, -0.3, 0)));
  }
}
function legsPlant(C, feet) {  // keep feet on given world points (knees bend when the hips drop)
  const f = C.root.getWorldDirection(V3());
  for (const [P, tgt] of [['L_', feet[0]], ['R_', feet[1]]]) { const th = wpos(C, P + 'Thigh'); ik(B(C, P + 'Thigh'), B(C, P + 'Calf'), B(C, P + 'Foot'), tgt, th.clone().addScaledVector(f, 0.6).add(V3(0, -0.2, 0))); }
}
function lean(C, fwd = 0, side = 0) {  // bend the spine towards a point in front
  const f = C.root.getWorldDirection(V3()), s = V3().crossVectors(V3(0, 1, 0), f);
  const sp = wpos(C, 'Spine01'); aim(B(C, 'Spine01'), B(C, 'Spine02'), sp.clone().add(V3(0, 1, 0)).addScaledVector(f, fwd).addScaledVector(s, side));
}
function look(C, dir, w = 1) {     // tilt neck so the head faces `dir` (world vector)
  const n = wpos(C, 'NeckTwist01'); aim(B(C, 'NeckTwist01'), B(C, 'Head'), n.clone().add(V3(0, 1, 0).add(dir.clone().multiplyScalar(w))));
}
// cheer: arms up, jump
function cheer(C, t0, t, k = 1) {
  const u = t - t0; if (u < -0.25) return 0;
  const crouch = u < 0 ? ss(-0.25, 0, u) : 1 - ss(0, 0.08, u);
  const air = u > 0 && u < 0.42 ? Math.sin(Math.PI * u / 0.42) : 0;
  const up = air * 0.22 * k - 0.07 * crouch;
  const f = C.root.getWorldDirection(V3()), side = V3().crossVectors(V3(0, 1, 0), f).normalize();
  const arms = ss(-0.15, 0.08, u) * (1 - ss(1.2, 1.6, u));
  for (const [s, P] of [[1, 'L_'], [-1, 'R_']]) {
    const sh = wpos(C, P + 'Upperarm');
    const tgt = sh.clone().add(V3(0, C.armL * 0.85 * arms - C.armL * 0.93 * (1 - arms), 0)).addScaledVector(side, s * C.armL * (0.12 + 0.3 * arms)).addScaledVector(f, 0.08 + 0.05 * Math.sin(u * 18) * arms);
    ik(B(C, P + 'Upperarm'), B(C, P + 'Forearm'), B(C, P + 'Hand'), tgt, sh.clone().addScaledVector(f, -0.3).addScaledVector(side, s * 0.3).add(V3(0, -0.2, 0)));
  }
  return up;
}

const POS = { rey: V3(-0.55, 0, -0.6), sat: V3(-1.29, 0.5, -0.99), wowo: V3(0.15, 0, -1.2) };
const WARP = [[0, 0], [1.0, 1.6], [1.9, 3.05], [2.62, 4.9], [3.4, 5.75]];
const warp = (t) => { for (let i = 1; i < WARP.length; i++) if (t <= WARP[i][0]) { const [a0, b0] = WARP[i - 1], [a1, b1] = WARP[i]; return b0 + (b1 - b0) * (t - a0) / (a1 - a0); } return WARP[WARP.length - 1][1] + (t - WARP[WARP.length - 1][0]); };
const T_B = 3.4;   // scene B (Satria narrates) starts
function perform(tNew) {
  if (tNew >= T_B) return performB(tNew);
  const t = warp(tNew);
  budi.root.visible = false; budi.blob.visible = false;
  for (const C of [adit, rey, sat, wowo]) { C.root.visible = true; C.blob.visible = true; } bike.visible = true;
  // ---------- bike + Adit ----------
  const bx = bikeX(t), speed = (bikeX(t - 0.02) - bikeX(t + 0.02)) / 0.04;
  bike.position.set(bx, 0.0 + 0.004 * Math.sin(t * 23) * Math.min(1, speed), LANE_Z);
  bike.rotation.set(0, 0, 0.01 * Math.sin(t * 2.1));
  resetPose(adit);
  adit.root.rotation.set(0, -Math.PI / 2, 0);
  adit.root.position.set(bx + SEAT.x - 0.1, SEAT.y + 0.04 - adit.hipY, LANE_Z);
  adit.root.updateMatrixWorld(true);
  const W = (v) => v.clone().add(V3(bx, 0, LANE_Z));
  const checking = ss(1.6, 2.1, t) * (1 - ss(5.0, 5.4, t));
  lean(adit, 0.6 + 0.1 * checking, 0.18 * checking);
  // left hand lets go a little when he looks down, right hand stays on the throttle
  const reachOnBar = (P, grip) => {      // closest reachable point on the bar between the bar centre and the grip
    const sh = wpos(adit, P + 'Upperarm'), g = W(grip), c = W(BAR_C), maxR = adit.armL * 0.97;
    for (let k = 0; k <= 20; k++) { const p = g.clone().lerp(c, k / 20); if (p.distanceTo(sh) <= maxR) return p; }
    return sh.clone().add(c.clone().sub(sh).setLength(maxR)); };
  ik(B(adit, 'R_Upperarm'), B(adit, 'R_Forearm'), B(adit, 'R_Hand'), reachOnBar('R_', GRIP_R), wpos(adit, 'R_Upperarm').add(V3(0.1, -0.35, -0.35)));
  ik(B(adit, 'L_Upperarm'), B(adit, 'L_Forearm'), B(adit, 'L_Hand'), reachOnBar('L_', GRIP_L).add(V3(0.04, -0.01, 0.02).multiplyScalar(checking)), wpos(adit, 'L_Upperarm').add(V3(0.1, -0.35, 0.35)));
  // feet: right on the floorboard; left reflex: lift, reach back/down to the side stand, kick, hover, back
  const footR = W(V3(-0.06, BOARD + 0.02, -0.13)), footBoardL = W(V3(-0.06, BOARD + 0.02, 0.13));
  const reach = ss(2.2, 2.9, t) * (1 - ss(5.0, 5.35, t));
  const kick = Math.max(0, Math.sin(Math.PI * cl((t - 3.3) / 0.45))) * (t < 3.75 ? 1 : 0);
  const standPt = W(V3(0.2 + 0.08 * kick, 0.14 - 0.05 * kick, 0.36));
  const footL = footBoardL.clone().lerp(standPt, reach);
  const kneeFwd = V3(-1, 0.4, 0);
  ik(B(adit, 'R_Thigh'), B(adit, 'R_Calf'), B(adit, 'R_Foot'), footR, wpos(adit, 'R_Thigh').add(kneeFwd).add(V3(0, 0, -0.15)));
  ik(B(adit, 'L_Thigh'), B(adit, 'L_Calf'), B(adit, 'L_Foot'), footL, wpos(adit, 'L_Thigh').add(kneeFwd).add(V3(0, 0, 0.35 * reach + 0.15)));
  // head: watch the road, glance to Reyhan on the shout, then down at the stand, then snap up embarrassed
  const toRey = V3(-1.0, 0, -0.9).normalize(), lookDown = V3(0.35, -1.6, 0.8);
  let ld = V3(-0.5, 0, 0);
  ld.lerp(toRey.clone().multiplyScalar(0.7), ss(0.6, 1.0, t) * (1 - ss(1.6, 1.9, t)));
  ld.lerp(lookDown.clone().multiplyScalar(0.45), checking * (1 - ss(T_HI + 0.05, T_HI + 0.25, t)));
  ld.lerp(toRey.clone().multiplyScalar(0.6), ss(T_HI + 0.05, T_HI + 0.25, t) * (1 - ss(5.35, 5.6, t)));
  look(adit, ld, 1);
  const a = {};
  if (t > 1.6 && t < T_HI) Object.assign(a, { look: [0.3, 1], mouth: t > 3.3 ? 'flat' : 'o', open: t > 3.3 ? 0 : 0.35, brows: t > 3.9 ? 'sad' : undefined });
  if (t >= T_HI) Object.assign(a, { wide: 1, blush: ss(T_HI, T_HI + 0.3, t), mouth: 'embarrassed', brows: 'sad', look: [-0.6, 0], sweat: cl((t - T_HI) * 2) });
  if (Math.abs(t - 0.75) < 0.06 || Math.abs(t - 2.55) < 0.06) a.blink = 1;
  adit.setFace(a);

  // ---------- Reyhan: shout with cupped hands, then HIHUU jump ----------
  resetPose(rey);
  rey.root.position.copy(POS.rey); rey.root.rotation.set(0, 0.55 - 0.25 * ss(1.5, 2.5, t), 0); rey.root.updateMatrixWorld(true);
  const rf = rey.root.getWorldDirection(V3()), rs = V3().crossVectors(V3(0, 1, 0), rf).normalize();
  const shout = ss(0.0, 0.12, t) * (1 - ss(1.35, 1.6, t));
  let up = 0;
  if (t > T_HI - 0.3) up = cheer(rey, T_HI, t, 1.1);
  rey.root.position.y += up; rey.root.updateMatrixWorld(true);
  lean(rey, 0.35 * shout + 0.15 * ss(T_HI - 0.3, T_HI, t), 0.08 * shout);
  if (t <= T_HI - 0.3) {
    // shouting with the arms down at his sides (fists slightly back, chest pushed forward)
    armsDown(rey, -0.06 * shout + 0.02 * Math.sin(t * 2), 0.14 + 0.06 * shout);
  }
  legsPlant(rey, [POS.rey.clone().addScaledVector(rs, 0.11).add(V3(0, rey.footY, 0)), POS.rey.clone().addScaledVector(rs, -0.11).add(V3(0, rey.footY, 0))].map((p) => p.add(V3(0, Math.max(0, up - 0.02), 0))));
  look(rey, rf.clone().multiplyScalar(-0.2).add(V3(0.5, 0, 0.2)).multiplyScalar(0.4), 1);
  const syl = [[0.13, 0.35], [0.62, 0.8], [0.8, 0.92], [0.95, 1.25]].some(([a0, a1]) => t > a0 && t < a1);
  const rfc = { screen: 'normal', mouth: 'cheeky' };
  if (t < 1.4) Object.assign(rfc, { screen: 'shout', mouth: syl ? 'shout' : 'cheeky', open: syl ? 0.9 : 0.2 });
  if (t > T_HI - 0.05 && t < 5.55) Object.assign(rfc, { screen: 'shout', mouth: 'shout', open: 1 });
  if (t >= 5.55) Object.assign(rfc, { screen: 'happy', mouth: 'grin' });
  rey.setFace(rfc);

  // ---------- warga: Satria + Wowo watch, then HIHUU ----------
  for (const [C, P0, ry, dt, k] of [[sat, POS.sat, 0.35, 0.06, 0.9], [wowo, POS.wowo, 0.15, -0.04, 1.25]]) {
    resetPose(C); C.root.position.copy(P0); C.root.rotation.set(0, ry, 0); C.root.updateMatrixWorld(true);
    const f = C.root.getWorldDirection(V3()), s = V3().crossVectors(V3(0, 1, 0), f).normalize();
    let u = 0; if (t > T_HI + dt - 0.3) u = cheer(C, T_HI + dt, t, k); else armsDown(C, 0.02 * Math.sin(t * 1.7 + k));
    C.root.position.y += u; C.root.updateMatrixWorld(true);
    if (t > T_HI + dt - 0.3) cheer(C, T_HI + dt, t, k);
    lean(C, 0.08 + (t > T_HI ? 0.1 : 0), 0);
    legsPlant(C, [P0.clone().addScaledVector(s, 0.12).add(V3(0, C.footY + Math.max(0, u - 0.02), 0)), P0.clone().addScaledVector(s, -0.12).add(V3(0, C.footY + Math.max(0, u - 0.02), 0))]);
    look(C, V3(0.6, -0.1, 0.8).multiplyScalar(0.35), 1);
  }
  // contact shadows under the feet (between the two feet, on whatever they stand on)
  for (const C of [rey, sat, wowo]) { C.root.updateMatrixWorld(true); const a = wpos(C, 'L_Foot'), b = wpos(C, 'R_Foot'); const base = C === sat ? 0.505 : 0.006; const h = Math.max(0, (a.y + b.y) / 2 - base - C.footY * 0 - 0.08);
    C.blob.position.set((a.x + b.x) / 2, base, (a.z + b.z) / 2 + 0.03); const s = 0.55 * (1 - Math.min(0.6, h * 2.5)); C.blob.scale.set(s * 1.1, s * 0.7, 1); C.blob.material.opacity = 1 - Math.min(0.7, h * 3); }
  adit.blob.position.set(bike.position.x, 0.006, LANE_Z); adit.blob.scale.set(1.8, 0.75, 1);
  if (t > T_HI + 0.45) for (const [C, ph] of [[rey, 0.2], [wowo, 0], [sat, 0.4]]) { const w = ss(T_HI + 0.45, T_HI + 0.75, t); clipPose(C, SRC, 'laugh_01', 1.2 + ph + (t - T_HI - 0.45) * 1.1, { weight: w }); }
  // Reyhan's mouth follows the real voice
  if (tNew < 1.7 || (tNew > 2.55 && tNew < 3.25)) rey.setFace({ screen: 'shout', mouth: 'shout', open: Math.min(1, 0.25 + env(tNew) * 1.2) });
  sat.setFace(t > T_HI + 0.06 ? { mouth: 'shout', open: 1, wide: 1, brows: 'up' } : { mouth: 'smile', look: [0.5, 0.2] });
  wowo.setFace(t > T_HI - 0.04 ? { mouth: 'grin', happyEyes: true, brows: 'up' } : { mouth: 'cheeky', happyEyes: t > 1.5, brows: 'up' });
}

// ================= SCENE B: Satria walks + narrates, Budi peeks behind the pole =================
const SB = { start: V3(2.9, 0, -0.5), stop: V3(0.45, 0, -0.5), tStop: 6.3 };
function performB(t) {
  for (const C of [adit, rey, wowo]) { C.root.visible = false; C.blob.visible = false; } bike.visible = false;
  for (const C of [sat, budi]) { C.root.visible = true; C.blob.visible = true; }
  // Satria: walk clip (in place) moved along the verge, ease into a stop, turn to camera, talk with a gesture
  resetPose(sat);
  const u = ss(T_B, SB.tStop, t) * 0.35 + cl((t - T_B) / (SB.tStop - T_B)) * 0.65;
  const p = SB.start.clone().lerp(SB.stop, Math.min(1, u));
  const walking = 1 - ss(SB.tStop - 0.35, SB.tStop + 0.1, t);
  const face = -Math.PI / 2 * (1 - outBack(SB.tStop - 0.1, SB.tStop + 0.55, t)) + 0.15 * ss(SB.tStop, SB.tStop + 0.6, t);
  sat.root.position.copy(p); sat.root.rotation.set(0, face, 0); sat.root.updateMatrixWorld(true);
  clipPose(sat, SRC, 'walk', (t - T_B) * 1.05, { weight: walking });
  if (walking < 1) clipPose(sat, SRC, 'look_around', 2.0 + (t - SB.tStop) * 0.6, { weight: 1 - walking });
  if (t > 7.0) clipPose(sat, SRC, 'greet_03', 2.6 + (t - 7.0) * 0.9, { weight: 0.75 * ss(7.0, 7.35, t) * (1 - ss(8.5, 8.9, t)) });   // pointing gesture on "kebiasaan baru"
  sat.root.updateMatrixWorld(true);
  camera(t);                                   // place the camera for this frame first, so the head turns to the right spot
  const talkNod = env(t) * 0.25;
  const camDir = cam.position.clone().sub(wpos(sat, 'NeckTwist01')).setY(0).normalize();
  if (Q.get('nolook') !== '1') look(sat, camDir.multiplyScalar(0.25 + 0.15 * walking).add(V3(0, -talkNod * 0.3, 0)), 1);
  sat.setFace({ mouth: 'smile', open: Math.min(0.95, env(t) * 1.15), look: [0.15, 0.05], brows: t > 7.4 && t < 8.6 ? 'up' : undefined, blink: (Math.abs(t - 4.3) < 0.05 || Math.abs(t - 7.0) < 0.05) ? 1 : 0 });
  // Budi: peeks from behind the pole, shifty look-around, cheeky grin -> getting ready for the next victim
  resetPose(budi);
  const peek = ss(5.6, 6.2, t);
  budi.root.position.set(1.32 - 0.12 * peek, 0, -1.02); budi.root.rotation.set(0, -0.35, 0); budi.root.updateMatrixWorld(true);
  clipPose(budi, SRC, 'look_around', 4.0 + (t - T_B) * 0.8, { weight: 1 });
  lean(budi, 0.12, -0.35 * peek);
  budi.setFace({ mouth: t > 7.6 ? 'grin' : 'cheeky', look: [t > 6.4 && t < 7.4 ? 0.8 : -0.5, 0], brows: 'up' });
  for (const C of [sat, budi]) { C.root.updateMatrixWorld(true); const a = wpos(C, 'L_Foot'), b = wpos(C, 'R_Foot');
    C.blob.position.set((a.x + b.x) / 2, 0.006, (a.z + b.z) / 2 + 0.03); C.blob.scale.set(0.6, 0.4, 1); C.blob.material.opacity = 1; }
}

// ================= SHOTS =================
const SHOTS = [
  { t0: 0.0, t1: 1.0, A: true, f: (u, t) => [V3(0.15 - 0.1 * u, 1.2, 1.55 - 0.25 * u), V3(-0.62, 1.12, -0.6), 42] },
  { t0: 1.0, t1: 1.9, A: true, f: (u, t) => { const bx = bikeX(t); return [V3(bx - 1.5 + 0.15 * u, 1.2, LANE_Z + 2.15 - 0.3 * u), V3(bx + 0.1, 0.95, LANE_Z), 40]; } },
  { t0: 1.9, t1: 2.55, A: true, f: (u, t) => { const bx = bikeX(t); return [V3(bx + 1.55 - 0.15 * u, 0.62, LANE_Z + 2.55 - 0.25 * u), V3(bx + 0.12, 0.32, LANE_Z + 0.2), 36]; } },
  { t0: 2.55, t1: 3.4, A: true, f: (u, t) => [V3(0.1 + 0.15 * u, 1.35, 4.3 - 0.4 * u), V3(-0.45, 1.05, -0.5), 46] },
  { t0: 3.4, t1: 6.35, f: (u, t) => { const p = sat.root.position; return [V3(p.x - 1.55, 1.3, p.z + 1.85), V3(p.x - 0.1, 1.02, p.z), 40]; } },
  { t0: 6.35, t1: 9.0, f: (u, t) => [V3(0.75 - 0.05 * u, 1.28, 1.95 - 0.35 * u), V3(0.75, 1.08, -0.6), 40] },
];
function camera(t) {
  let i = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i], u = ss(s.t0, s.t1 + 0.3, t);
  let [pos, tgt, fov] = s.f(u, s.A ? warp(t) : t);
  if (i === 3) fov -= 7 * outBack(2.62, 2.78, t) * (1 - ss(3.2, 3.4, t));          // snap zoom on HIHUU
  const W0 = 0.12; let wamt = 0, side = 0;
  if (i < SHOTS.length - 1 && t > s.t1 - W0) { const k = (t - (s.t1 - W0)) / W0; wamt = k * k; side = wamt; }
  if (i > 0 && t < s.t0 + W0) { const k = 1 - (t - s.t0) / W0; wamt = Math.max(wamt, k * k); side = -k * k; }
  const right = V3(1, 0, 0).applyAxisAngle(V3(0, 1, 0), Math.atan2(pos.x - tgt.x, pos.z - tgt.z));
  tgt.addScaledVector(right, side * 1.2);
  const sh = t >= 2.62 && t < T_B ? Math.exp(-10 * (t - 2.62)) * 0.025 : 0;
  pos.x += Math.sin(t * 1.7) * 0.01 + Math.sin(t * 83) * sh; pos.y += Math.sin(t * 1.3 + 1) * 0.008 + Math.cos(t * 71) * sh;
  if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); pos.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); fov = c[6] || 45; wamt = 0; }
  cam.position.copy(pos); cam.lookAt(tgt); cam.fov = fov; cam.updateProjectionMatrix();
  dof.uniforms.focus.value = pos.distanceTo(tgt); dof.uniforms.aperture.value = Q.get('cam') ? 0 : (i === 1 || i === 2 || i === 4) ? 0.009 : 0.0015;
  whip.uniforms.amt.value = wamt * 0.09;
  grade.uniforms.flash.value = t >= 2.62 && t < T_B ? 0.12 * Math.exp(-22 * (t - 2.62)) : 0;
}
// character fill lights (keep faces readable in the night set)
{ const l1 = new THREE.PointLight('#ffd2a8', 0.0, 3.0, 2); scene.add(l1); window._fill = l1; }

// ================= CAPTIONS =================
const WORDS = [[0.13, 'Bang,'], [0.62, 'jagang'], [0.95, 'bang!'], [1.4, ''], [1.71, 'Dan'], [1.87, 'begitu'], [2.17, 'pengendaranya'], [2.83, 'mengecek'], [3.19, 'standar'], [3.57, 'motornya...'], [4.2, ''], [T_HI, 'HIHUUU!'], [5.75, '']];
const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');
// Kacaurus-style captions: condensed bold caps, soft shadow, 2-3 words, small coloured speaker tag
const SPEAKER = [[0.0, 1.4, 'REYHAN', '#ffd23f'], [T_HI, 5.75, 'REYHAN & WARGA', '#ff8fb1']];
function caption(t) {
  if (Q.get('captions') !== '1') return;
  let w = '', t0 = 0; for (const [tt, s] of WORDS) if (t >= tt) { w = s; t0 = tt; }
  if (!w) return;
  const big = w === 'HIHUUU!', sp = SPEAKER.find(([a, b]) => t >= a && t < b);
  const size = (big ? 104 : 50) * (W / 720) * (1 + 0.12 * Math.max(0, 1 - (t - t0) / 0.1));
  og.save(); og.translate(W / 2, H * (big ? 0.32 : 0.7));
  og.font = `700 ${size}px O`; og.textAlign = 'center'; og.textBaseline = 'middle';
  og.shadowColor = 'rgba(0,0,0,.55)'; og.shadowBlur = size * 0.25; og.shadowOffsetY = size * 0.06;
  og.fillStyle = big ? '#ffe14d' : (sp ? sp[3] : '#ffffff'); og.fillText(w.toUpperCase(), 0, 0);
  if (sp && !big) { og.shadowBlur = 0; const fs = size * 0.36; og.font = `700 ${fs}px O`; const tw = og.measureText(sp[2]).width + fs;
    og.fillStyle = sp[3]; og.fillRect(-tw / 2, -size * 0.95, tw, fs * 1.3); og.fillStyle = '#1b1b1b'; og.fillText(sp[2], 0, -size * 0.95 + fs * 0.68); }
  og.restore();
  og.save(); og.font = `700 ${18 * W / 720}px O`; og.fillStyle = 'rgba(255,255,255,.75)'; og.textAlign = 'left'; og.fillText('KAMPUNG HIHUU', 22 * W / 720, 40 * W / 720); og.restore();
}
window.frame = (t) => {
  perform(t); camera(t); grade.uniforms.time.value = t;
  
  if (Q.get('raw') === '1') renderer.render(scene, cam); else composer.render(); og.drawImage(renderer.domElement, 0, 0); caption(t);
  return out.toDataURL('image/jpeg', 0.9);
};
window.frame(+(Q.get('t') || 0)); document.body.appendChild(out); renderer.domElement.style.display = 'none';
window.DONE = true;
</script></body></html>
