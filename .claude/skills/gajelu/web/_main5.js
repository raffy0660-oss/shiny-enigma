// ================= SAMPLE 5 s: "Bang, jagang bang! HIHUU!" on Jl. Jagang Raya (Tripo world + all 8 Tripo characters) =================
// 0.00-1.00 S1 Reyhan shouts (VO 0.13-0.95)        1.00-1.75 S2 Adit checks the side stand
// 1.75-2.95 S3 HIHUU! Reyhan + Wowo + Wati + Ucup  2.95-5.00 S4 Satria narrates at the pos ronda, Pak RT + Budi behind
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const B = (C, n) => C.bones[n];
const donor = { donor: 'satria', srcRotY: -Math.PI / 2 };
const [adit, rey, sat, wowo] = [await loadChar('adit'), await loadChar('reyhan', { rotY: -Math.PI / 2 }), await loadChar('satria'), await loadChar('wowo', { scale: 1.95 })];
const [budi, wati, pakrt, ucup] = [await loadChar('budi', donor), await loadChar('wati', { ...donor, scale: 1.68 }), await loadChar('pakrt', { ...donor, scale: 1.8 }), await loadChar('ucup', { ...donor, scale: 1.38 })];
const CAST = [adit, rey, sat, wowo, budi, wati, pakrt, ucup];
for (const C of CAST) { scene.add(C.root); scene.add(C.blob); }
const SRC = makeSource(sat);
const VO = await (await fetch('vo_env.json')).json();
const env = (t) => { const i = Math.max(0, Math.min(VO.env.length - 1, t * VO.fps)), a = Math.floor(i), f = i - a; return VO.env[a] * (1 - f) + (VO.env[Math.min(a + 1, VO.env.length - 1)] || 0) * f; };

// ---- Adit's bike: everything rider-related is solved in the rig's local frame (bike front = local -x), the rig is turned so local -x = world +z
const RIG = new THREE.Group(); RIG.position.set(0.8, 0, 0); RIG.rotation.y = Math.PI / 2; scene.add(RIG);
const MOT = await loadMotor('motor_adit', 1.45);
const bike = new THREE.Group(); MOT.root.rotation.y = Math.PI; bike.add(MOT.root); RIG.add(bike); RIG.add(adit.root);
MOT.root.traverse((o) => { if (o.name === 'tripo_part_36') o.visible = false; });       // modelled side stand is down; the joke: it is already up
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), new THREE.MeshStandardMaterial({ color: '#2a2a2c', roughness: 0.45, metalness: 0.7 }));
  st.rotation.z = Math.PI / 2 - 0.12; st.position.set(0.1, 0.19, 0.13); st.castShadow = true; bike.add(st); }
// Pak RT's matic parked by the pos ronda
const MRT = await loadMotor('motor_rt', 1.35); MRT.root.position.set(5.95, 0, -11.2); MRT.root.rotation.y = 0.35; scene.add(MRT.root);

// ---- measure the bike (rig local, bike at origin) ----
RIG.updateMatrixWorld(true);
const toLocal = (v) => RIG.worldToLocal(v.clone()), toWorld = (v) => RIG.localToWorld(v.clone());
const rc = new THREE.Raycaster();
const down = (x, z) => { const o = toWorld(V3(x, 3, z)), d = V3(0, -1, 0); rc.set(o, d); const h = rc.intersectObject(MOT.root, true)[0]; return h ? toLocal(h.point).y : 0; };
const SEAT = V3(0.24, down(0.24, 0), 0);
let gL = null, gR = null;
MOT.root.traverse((o) => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let k = 0; k < p.count; k += 2) { const v = toLocal(V3(p.getX(k), p.getY(k), p.getZ(k)).applyMatrix4(o.matrixWorld));
  if (v.x < -0.12 && v.y > 0.74 && v.y < 0.98) { if (!gL || v.z > gL.z) gL = v; if (!gR || v.z < gR.z) gR = v; } } });
const GRIP_L = gL.clone().add(V3(0.02, 0, -0.06)), GRIP_R = gR.clone().add(V3(0.02, 0, 0.06)), BAR_C = GRIP_L.clone().add(GRIP_R).multiplyScalar(0.5);
GRIP_L.y = GRIP_R.y = Math.max(GRIP_L.y, GRIP_R.y) - 0.01;
const BOARD = down(-0.02, 0.12);
function restInfo(C) { const p = C.root.parent; scene.attach(C.root); C.root.position.set(0, 0, 0); C.root.rotation.set(0, 0, 0); resetPose(C); C.root.updateMatrixWorld(true);
  const hip = wpos(C, 'Hip'), sh = wpos(C, 'L_Upperarm'), el = wpos(C, 'L_Forearm'), ha = wpos(C, 'L_Hand'), th = wpos(C, 'L_Thigh'), kn = wpos(C, 'L_Calf'), ft = wpos(C, 'L_Foot');
  C.hipY = hip.y; C.armL = sh.distanceTo(el) + el.distanceTo(ha); C.legL = th.distanceTo(kn) + kn.distanceTo(ft); C.footY = ft.y; if (p !== scene) p.attach(C.root); }
CAST.forEach(restInfo);

// ---- acting helpers (from the Bang Jagang Bang test) ----
const cl = (x) => Math.min(1, Math.max(0, x));
const ss = (a, b, t) => { const x = cl((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const outBack = (a, b, t) => { const x = cl((t - a) / (b - a)) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
function armsDown(C, swing = 0, out = 0.12) {
  const f = C.root.getWorldDirection(V3()), side = V3().crossVectors(V3(0, 1, 0), f).normalize();
  for (const [s, P] of [[1, 'L_'], [-1, 'R_']]) { const sh = wpos(C, P + 'Upperarm');
    const tgt = sh.clone().add(V3(0, -C.armL * 0.93, 0)).addScaledVector(side, s * out * C.armL).addScaledVector(f, 0.05 + swing * s);
    ik(B(C, P + 'Upperarm'), B(C, P + 'Forearm'), B(C, P + 'Hand'), tgt, sh.clone().addScaledVector(f, -0.3).addScaledVector(side, s * 0.2).add(V3(0, -0.3, 0))); }
}
function legsPlant(C, feet) { const f = C.root.getWorldDirection(V3());
  for (const [P, tgt] of [['L_', feet[0]], ['R_', feet[1]]]) { const th = wpos(C, P + 'Thigh'); ik(B(C, P + 'Thigh'), B(C, P + 'Calf'), B(C, P + 'Foot'), tgt, th.clone().addScaledVector(f, 0.6).add(V3(0, -0.2, 0))); } }
function lean(C, fwd = 0, side = 0) { const f = C.root.getWorldDirection(V3()), s = V3().crossVectors(V3(0, 1, 0), f);
  const sp = wpos(C, 'Spine01'); aim(B(C, 'Spine01'), B(C, 'Spine02'), sp.clone().add(V3(0, 1, 0)).addScaledVector(f, fwd).addScaledVector(s, side)); }
function look(C, dir, w = 1) { const n = wpos(C, 'NeckTwist01'); aim(B(C, 'NeckTwist01'), B(C, 'Head'), n.clone().add(V3(0, 1, 0).add(dir.clone().multiplyScalar(w)))); }
function cheer(C, t0, t, k = 1) {
  const u = t - t0; if (u < -0.25) return 0;
  const crouch = u < 0 ? ss(-0.25, 0, u) : 1 - ss(0, 0.08, u), air = u > 0 && u < 0.42 ? Math.sin(Math.PI * u / 0.42) : 0, up = air * 0.22 * k - 0.07 * crouch;
  const f = C.root.getWorldDirection(V3()), side = V3().crossVectors(V3(0, 1, 0), f).normalize(), arms = ss(-0.15, 0.08, u) * (1 - ss(1.2, 1.6, u));
  for (const [s, P] of [[1, 'L_'], [-1, 'R_']]) { const sh = wpos(C, P + 'Upperarm');
    const tgt = sh.clone().add(V3(0, C.armL * 0.85 * arms - C.armL * 0.93 * (1 - arms), 0)).addScaledVector(side, s * C.armL * (0.12 + 0.3 * arms)).addScaledVector(f, 0.08 + 0.05 * Math.sin(u * 18) * arms);
    ik(B(C, P + 'Upperarm'), B(C, P + 'Forearm'), B(C, P + 'Hand'), tgt, sh.clone().addScaledVector(f, -0.3).addScaledVector(side, s * 0.3).add(V3(0, -0.2, 0))); }
  return up;
}
// stand a character at P facing yaw, optional cheer at tc; returns the hop height
function stand(C, P, yaw, t, { tc = null, k = 1, idle = 0, sway = 0 } = {}) {
  resetPose(C); C.root.position.copy(P); C.root.rotation.set(0, yaw, 0); C.root.updateMatrixWorld(true);
  const f = C.root.getWorldDirection(V3()), s = V3().crossVectors(V3(0, 1, 0), f).normalize();
  let u = 0; if (tc !== null && t > tc - 0.3) u = cheer(C, tc, t, k); else armsDown(C, 0.02 * Math.sin(t * 1.7 + idle), 0.12);
  C.root.position.y += u; C.root.updateMatrixWorld(true);
  if (tc !== null && t > tc - 0.3) cheer(C, tc, t, k);
  lean(C, 0.06 + sway, 0);
  legsPlant(C, [P.clone().addScaledVector(s, 0.12).add(V3(0, C.footY + Math.max(0, u - 0.02), 0)), P.clone().addScaledVector(s, -0.12).add(V3(0, C.footY + Math.max(0, u - 0.02), 0))]);
  return u;
}
// ---- hand interaction helpers: basis (forward f, character-left l), point relative to a bone, arm IK with an elbow pole offset ----
function basis(C) { const f = C.root.getWorldDirection(V3()); f.y = 0; f.normalize(); return { f, l: V3().crossVectors(V3(0, 1, 0), f).normalize() }; }
function at(C, bone, df, dl, du) { const { f, l } = basis(C); return wpos(C, bone).addScaledVector(f, df).addScaledVector(l, dl).add(V3(0, du, 0)); }
function arm(C, P, target, pf, pl, pu) { const { f, l } = basis(C), sh = wpos(C, P + 'Upperarm'); ik(B(C, P + 'Upperarm'), B(C, P + 'Forearm'), B(C, P + 'Hand'), target, sh.clone().addScaledVector(f, pf).addScaledVector(l, pl).add(V3(0, pu, 0))); }
const S_ = (P) => (P === 'L_' ? 1 : -1);
function handsOnHips(C) { const hw = wpos(C, 'L_Thigh').distanceTo(wpos(C, 'R_Thigh')) / 2 + 0.08; for (const P of ['L_', 'R_']) arm(C, P, at(C, 'Hip', 0.0, S_(P) * hw, 0.06), -0.15, S_(P) * 0.6, 0); }
function pointAt(C, P, tgt) { const sh = wpos(C, P + 'Upperarm'); arm(C, P, sh.clone().add(tgt.clone().sub(sh).setLength(C.armL * 0.97)), 0, S_(P) * 0.2, -0.5); }
function armsCrossed(C) { arm(C, 'L_', at(C, 'Spine02', 0.17, -0.09, -0.1), 0.3, 0.5, -0.2); arm(C, 'R_', at(C, 'Spine02', 0.2, 0.09, -0.07), 0.3, -0.5, -0.2); }
function clap(C, t, rate = 13) { const g = 0.015 + 0.07 * Math.abs(Math.sin(t * rate)); for (const P of ['L_', 'R_']) arm(C, P, at(C, 'Spine02', 0.24, S_(P) * g, 0.02), 0.1, S_(P) * 0.5, -0.3); }
function rubHands(C, t) { const c = Math.sin(t * 9) * 0.03; for (const P of ['L_', 'R_']) arm(C, P, at(C, 'Spine01', 0.2, S_(P) * 0.025 + c * S_(P) * 0.4, 0.04 + c * S_(P)), 0.1, S_(P) * 0.5, -0.3); }
// ---- talking head: small nods / tilts / turns driven by the voice (Irav: "kalau ngomong kepalanya gerak dikit, jangan diam") ----
function rotWorld(bone, axis, ang) { if (Math.abs(ang) < 1e-5) return; bone.updateWorldMatrix(true, false);
  const qb = bone.getWorldQuaternion(new THREE.Quaternion()), qp = bone.parent.getWorldQuaternion(new THREE.Quaternion());
  bone.quaternion.copy(qp.invert().multiply(new THREE.Quaternion().setFromAxisAngle(axis, ang).multiply(qb))); bone.updateWorldMatrix(false, true); }
// word onsets: transcript words (audio/vo_words.json) + loudness rises the transcript missed (shouts like HIHUU)
const VW = await (await fetch('audio/vo_words.json')).json();
const ONSETS = (() => { const o = VW.map((w) => w[0]); const e = VO.env, F = VO.fps;
  for (let k = 2; k < e.length; k++) if (e[k] > 0.25 && e[k] - e[k - 2] > 0.18 && !o.some((x) => Math.abs(x - k / F) < 0.16)) o.push(k / F);
  return o.sort((a, b) => a - b); })();
// syllables inside each word: count vowel groups (Indonesian ~ 1 syllable per vowel group), spread over the word's duration
const SYL = VW.flatMap(([a, b, txt]) => { const n = Math.max(1, (txt.toLowerCase().match(/[aiueo]+/g) || []).length), d = Math.max(0.08, b - a); return Array.from({ length: n }, (_, i) => a + d * i / n); });
const hsh = (x) => { const v = Math.sin(x * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function speakHead(C, t, amt = 1, seed = 0) {     // 1 word = 1 micro head move (nod / tilt / turn, different every word)
  const { f, l } = basis(C); let nod = 0, tilt = 0, turn = 0;
  for (let k = 0; k < ONSETS.length; k++) { const u = t - ONSETS[k]; if (u < 0) break; if (u > 0.6) continue;
    const p = Math.sin(Math.min(1, u / 0.07) * Math.PI / 2) * Math.exp(-u / 0.2), r1 = hsh(k + seed * 7.3), r2 = hsh(k * 3.1 + seed), r3 = hsh(k * 5.7 + seed * 2.1);
    nod += p * (0.03 + 0.06 * r1); tilt += p * (r2 - 0.5) * 0.12; turn += p * (r3 - 0.5) * 0.1; }
  for (let k = 0; k < SYL.length; k++) { const u = t - SYL[k]; if (u < 0) break; if (u > 0.3) continue;       // syllable sub-pulses (~1/3 of a word move)
    const p = Math.sin(Math.min(1, u / 0.04) * Math.PI / 2) * Math.exp(-u / 0.09); nod += p * 0.022; tilt += p * (hsh(k * 2.3 + seed) - 0.5) * 0.03; }
  const e = Math.min(1, env(t) * 1.3);
  if (!VW.some(([a, b]) => t >= a && t <= b + 0.05)) nod += 0.02 * e * Math.abs(Math.sin(Math.PI * 6.2 * t));   // shouts without transcript: chatter on the loudness
  tilt += amt * 0.015 * Math.sin(t * 0.9 + seed); turn += 0.01 * e * Math.sin(t * 1.3 + seed);   // slow living drift
  rotWorld(B(C, 'Head'), l, amt * nod); rotWorld(B(C, 'Head'), f, amt * tilt); rotWorld(B(C, 'Head'), V3(0, 1, 0), amt * turn);
  rotWorld(B(C, 'Spine02'), l, amt * nod * 0.25);
}
const talk = (t, k = 1.25) => Math.min(1, env(t) * k) * (0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 6.2 * t)));   // loudness x syllable chatter (~6 syllables/s) so the mouth visibly opens and closes
function blobUnder(C, base = 0.006, k = 0.55) { C.root.updateMatrixWorld(true); const a = wpos(C, 'L_Foot'), b = wpos(C, 'R_Foot'), h = Math.max(0, (a.y + b.y) / 2 - base - 0.08);
  C.blob.position.set((a.x + b.x) / 2, base, (a.z + b.z) / 2 + 0.02); const s = k * (1 - Math.min(0.6, h * 2.5)); C.blob.scale.set(s * 1.1, s * 0.75, 1); C.blob.material.opacity = 1 - Math.min(0.7, h * 3); }

// ================= TIMING =================
const T_S2 = 1.0, T_HI = 1.75, T_S4 = 2.95, END = 5.0;
const STOP_Z = -16.0;                 // world z where Adit brakes next to Reyhan
function bikeZ(t) {                   // world z of the bike along the lane (moving +z)
  if (t < 1.2) { const u = t / 1.2; return STOP_Z - 6.5 * Math.pow(1 - u, 2.0); }
  if (t < 2.35) return STOP_Z + 0.06 * ss(1.2, 2.3, t);
  const d = t - 2.35; return STOP_Z + 0.06 + 6.0 * d * d;
}
const POS = { rey: V3(1.91, 0, -14.28), wowo: V3(2.83, 0, -15.47), wati: V3(2.35, 0, -16.6), ucup: V3(1.95, 0, -13.6),
  sat: V3(3.13, 0, -10.81), pakrt: V3(3.25, 0, -12.75), budi: V3(5.41, 0, -14.79) };
const yawTo = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

function perform(t) {
  const A = t < T_S4;
  for (const C of [adit, rey, wowo, wati, ucup]) { C.root.visible = C.blob.visible = A; } bike.visible = A;
  for (const C of [sat, pakrt, budi]) { C.root.visible = C.blob.visible = !A; } MRT.root.visible = !A;
  if (A) performA(t); else performB(t);
}
function performA(t) {
  // ---------- bike + Adit (rig local: bike moves along -x) ----------
  const bx = -(bikeZ(t)), speed = Math.abs(bikeZ(t + 0.02) - bikeZ(t - 0.02)) / 0.04;
  bike.position.set(bx, 0.003 * Math.sin(t * 23) * Math.min(1, speed), 0); bike.rotation.set(0, 0, 0.01 * Math.sin(t * 2.1));
  resetPose(adit); adit.root.rotation.set(0, -Math.PI / 2, 0); adit.root.position.set(bx + SEAT.x - 0.1, SEAT.y + 0.04 - adit.hipY, 0); RIG.updateMatrixWorld(true);
  const W = (v) => toWorld(v.clone().add(V3(bx, 0, 0)));
  const checking = ss(1.0, 1.3, t) * (1 - ss(T_HI + 0.15, T_HI + 0.45, t));
  lean(adit, 0.6 + 0.1 * checking, 0.18 * checking);
  const reachOnBar = (P, grip) => { const sh = wpos(adit, P + 'Upperarm'), g = W(grip), c = W(BAR_C), maxR = adit.armL * 0.97;
    for (let k = 0; k <= 20; k++) { const p = g.clone().lerp(c, k / 20); if (p.distanceTo(sh) <= maxR) return p; } return sh.clone().add(c.clone().sub(sh).setLength(maxR)); };
  const rw = (v) => v.clone().applyQuaternion(RIG.quaternion);        // rig-local direction -> world
  ik(B(adit, 'R_Upperarm'), B(adit, 'R_Forearm'), B(adit, 'R_Hand'), reachOnBar('R_', GRIP_R), wpos(adit, 'R_Upperarm').add(rw(V3(0.1, -0.35, -0.35))));
  ik(B(adit, 'L_Upperarm'), B(adit, 'L_Forearm'), B(adit, 'L_Hand'), reachOnBar('L_', GRIP_L), wpos(adit, 'L_Upperarm').add(rw(V3(0.1, -0.35, 0.35))));
  const footR = W(V3(-0.06, BOARD + 0.02, -0.13)), footBoardL = W(V3(-0.06, BOARD + 0.02, 0.13));
  const reach = ss(1.15, 1.55, t) * (1 - ss(T_HI + 0.2, T_HI + 0.5, t));
  const kick = Math.max(0, Math.sin(Math.PI * cl((t - 1.5) / 0.3))) * (t < 1.8 ? 1 : 0);
  const footL = footBoardL.clone().lerp(W(V3(0.2 + 0.08 * kick, 0.14 - 0.05 * kick, 0.36)), reach);
  ik(B(adit, 'R_Thigh'), B(adit, 'R_Calf'), B(adit, 'R_Foot'), footR, wpos(adit, 'R_Thigh').add(rw(V3(-1, 0.4, -0.15))));
  ik(B(adit, 'L_Thigh'), B(adit, 'L_Calf'), B(adit, 'L_Foot'), footL, wpos(adit, 'L_Thigh').add(rw(V3(-1, 0.4, 0.35 * reach + 0.15))));
  const toRey = POS.rey.clone().sub(wpos(adit, 'Head')).setY(0).normalize(), lookDown = rw(V3(0.35, -1.6, 0.8));
  const ld = rw(V3(-0.5, 0, 0));
  ld.lerp(toRey.clone().multiplyScalar(0.7), ss(0.2, 0.5, t) * (1 - ss(0.95, 1.1, t)));
  ld.lerp(lookDown.clone().multiplyScalar(0.45), checking * (1 - ss(T_HI + 0.02, T_HI + 0.2, t)));
  ld.lerp(toRey.clone().multiplyScalar(0.6), ss(T_HI + 0.02, T_HI + 0.2, t) * (1 - ss(2.35, 2.6, t)));
  look(adit, ld, 1);
  const a = {};
  if (t > 1.0 && t < T_HI) Object.assign(a, { look: [0.3, 1], mouth: t > 1.5 ? 'flat' : 'o', open: t > 1.5 ? 0 : 0.35, brows: t > 1.6 ? 'sad' : undefined });
  if (t >= T_HI) Object.assign(a, { wide: 1, blush: ss(T_HI, T_HI + 0.25, t), mouth: 'embarrassed', brows: 'sad', look: [-0.6, 0], sweat: cl((t - T_HI) * 2) });
  if (Math.abs(t - 0.55) < 0.05) a.blink = 1;
  { const palm = ss(T_HI + 0.12, T_HI + 0.3, t) * (1 - ss(2.3, 2.45, t));      // malu: left hand over the face
    if (palm > 0.01) { const hd = wpos(adit, 'Head'), fw = rw(V3(-1, 0, 0)); const tgt = hd.clone().addScaledVector(fw, 0.13).add(V3(0, -0.03, 0)), cur = reachOnBar('L_', GRIP_L);
      ik(B(adit, 'L_Upperarm'), B(adit, 'L_Forearm'), B(adit, 'L_Hand'), cur.lerp(tgt, palm), wpos(adit, 'L_Upperarm').add(rw(V3(0.1, -0.4, 0.45)))); } }
  adit.setFace(a);
  { const bw = W(V3(0, 0, 0)); adit.blob.position.set(bw.x, 0.006, bw.z); adit.blob.scale.set(0.75, 1.8, 1); }

  // ---------- Reyhan: shout (arms at his sides, chest out), then the HIHUU jump ----------
  const bikeW = V3(0.8, 0, bikeZ(t));
  const ryRey = yawTo(POS.rey, V3(0.8, 0, -19.5)) * (1 - ss(0.9, 1.4, t)) + yawTo(POS.rey, bikeW) * ss(0.9, 1.4, t);
  const shout = ss(0.0, 0.12, t) * (1 - ss(0.95, 1.15, t));
  const up = stand(rey, POS.rey, ryRey, t, { tc: T_HI, k: 1.1, sway: 0.3 * shout });
  if (t <= T_HI - 0.3) armsDown(rey, -0.06 * shout, 0.14 + 0.06 * shout);
  look(rey, V3(-0.4, 0.05, -0.3).multiplyScalar(0.4), 1);
  const rfc = { screen: 'normal', mouth: 'cheeky' };
  if (t < 1.0) Object.assign(rfc, { screen: 'shout', mouth: 'shout', open: talk(t, 1.6) });
  if (t > T_HI - 0.05 && t < 2.5) Object.assign(rfc, { screen: 'shout', mouth: 'shout', open: 0.1 + talk(t, 1.3) });
  if (t >= 2.5) Object.assign(rfc, { screen: 'happy', mouth: 'grin' });
  if (t < 1.05 || (t > T_HI - 0.05 && t < 2.6)) speakHead(rey, t, 1.3, 0.5);
  rey.setFace(rfc);
  // ---------- warga: Wowo, Wati, Ucup watch, then HIHUU ----------
  for (const [C, P, dt, k, ph] of [[wowo, POS.wowo, -0.03, 1.2, 0], [wati, POS.wati, 0.05, 0.85, 1], [ucup, POS.ucup, 0.0, 1.35, 2]]) {
    stand(C, P, yawTo(P, bikeW) + 0.25, t, { tc: T_HI + dt, k, idle: ph });
    look(C, bikeW.clone().sub(P).setY(0).normalize().multiplyScalar(0.25), 1);
  }
  if (t > T_HI + 0.45) for (const [C, ph] of [[rey, 0.2], [wowo, 0], [wati, 0.5], [ucup, 0.3]]) clipPose(C, SRC, 'laugh_01', 1.2 + ph + (t - T_HI - 0.45) * 1.1, { weight: ss(T_HI + 0.45, T_HI + 0.75, t) });
  const hi = t > T_HI - 0.04;
  const adW = wpos(adit, 'L_Foot');
  if (t < T_HI - 0.3) handsOnHips(wati);                                                     // emak galak: kacak pinggang
  if (t > T_HI + 0.1) { arm(wati, 'R_', at(wati, 'R_Upperarm', 0.18, -0.05, 0.3 + 0.04 * Math.sin(t * 26)), 0, -0.6, -0.2); }   // shaking fist
  if (t > T_HI + 0.1) { pointAt(wowo, 'R_', adW); arm(wowo, 'L_', at(wowo, 'Spine01', 0.22, 0.02, 0.0), 0.1, 0.6, -0.3); }        // point at Adit + hold the belly
  if (t > T_HI + 0.15) clap(ucup, t);                                                        // Ucup claps
  if (t > T_HI + 0.25) pointAt(rey, 'R_', adW);                                              // Reyhan points at the foot (arm down while shouting, per Irav)
  wowo.setFace(hi ? { mouth: 'shout', open: 0.25 + talk(t), happyEyes: true, brows: 'up' } : { mouth: 'cheeky', happyEyes: t > 0.8, brows: 'up' });
  wati.setFace(hi ? { mouth: 'shout', open: 0.2 + talk(t), brows: 'angry' } : { mouth: 'frown', look: [-0.4, 0], brows: 'angry' });   // emak galak: ikut teriak sambil melotot
  ucup.setFace({ expr: t < 1.0 ? 'kaget' : !hi ? 'bingung' : t < 2.5 ? 'ketawa' : 'senang', open: hi ? 0.15 + talk(t) : 0.4, look: [-0.5, 0] });   // Ucup sheet expressions
  if (hi && t < 2.6) for (const [C, sd] of [[wowo, 1.1], [wati, 2.3], [ucup, 3.7]]) speakHead(C, t, 1.2, sd);
  for (const C of [rey, wowo, wati, ucup]) blobUnder(C);
}
function performB(t) {
  // ---------- Satria narrates to camera in front of the pos ronda ----------
  camera(t);
  resetPose(sat); sat.root.position.copy(POS.sat); sat.root.rotation.set(0, yawTo(POS.sat, cam.position) + 0.12, 0); sat.root.updateMatrixWorld(true);
  clipPose(sat, SRC, 'look_around', 2.0 + (t - T_S4) * 0.5, { weight: 0.55 });
  sat.root.updateMatrixWorld(true);
  const camDir = cam.position.clone().sub(wpos(sat, 'NeckTwist01')).setY(0).normalize();
  look(sat, camDir.multiplyScalar(0.3).add(V3(0, -env(t) * 0.06, 0)), 1);
  { const beat = talk(t), pnt = ss(3.5, 3.7, t) * (1 - ss(4.0, 4.2, t));
    arm(sat, 'L_', at(sat, 'Spine02', 0.27 + 0.04 * beat, 0.16, -0.12 + 0.07 * beat), 0.0, 0.6, -0.3);                         // open palm (left), bobbing on the words
    const road = V3(0.8, 1.0, -15.5), restR = at(sat, 'Hip', 0.05 + 0.03 * beat, -0.2, 0.0);
    if (pnt > 0.01) { const sh = wpos(sat, 'R_Upperarm'); arm(sat, 'R_', restR.lerp(sh.clone().add(road.clone().sub(sh).setLength(sat.armL * 0.95)), pnt), 0, -0.3, -0.5); }   // right hand points at the road ("siapa yang...")
    else arm(sat, 'R_', restR, -0.1, -0.5, 0); }
  speakHead(sat, t, 1.0, 0.9);
  sat.setFace({ mouth: 'smile', open: Math.min(0.95, talk(t, 1.2)), look: [0.1, 0.05], brows: t > 4.0 && t < 4.6 ? 'up' : undefined, blink: Math.abs(t - 3.45) < 0.05 ? 1 : 0 });
  // ---------- Pak RT: calm, stands by his matic, slow head turn to camera (the secret founder) ----------
  stand(pakrt, POS.pakrt, yawTo(POS.pakrt, V3(0.9, 0, -8.8)) - 0.7, t, { idle: 0.5 });
  look(pakrt, V3(0.9, 0, -8.8).sub(POS.pakrt).normalize().multiplyScalar(0.3 * ss(3.6, 4.4, t)), 1);
  armsCrossed(pakrt);
  pakrt.setFace({ mouth: 'flat', look: [-0.6 * ss(3.6, 4.4, t), 0], brows: 'angry', blink: Math.abs(t - 3.3) < 0.05 ? 1 : 0 });
  // ---------- Budi peeks from behind the pos ronda, cheeky: getting ready for the next victim ----------
  const peek = ss(3.3, 3.8, t);
  resetPose(budi); budi.root.position.copy(POS.budi).add(V3(-0.3 * peek, 0, 0.15 * peek)); budi.root.rotation.set(0, yawTo(POS.budi, V3(0.9, 0, -8.8)), 0); budi.root.updateMatrixWorld(true);
  clipPose(budi, SRC, 'look_around', 4.0 + (t - T_S4) * 0.8, { weight: 1 });
  lean(budi, 0.12, -0.35 * peek);
  rubHands(budi, t);
  budi.setFace({ open: 0.3 + 0.3 * Math.abs(Math.sin(t * 3)), blink: Math.abs(t - 4.1) < 0.05 ? 1 : 0 });   // plenger (default derp face)
  for (const C of [sat, pakrt, budi]) blobUnder(C);
}

// ================= SHOTS =================
const SHOTS = [
  { t0: 0.0, t1: T_S2, f: (u, t) => [V3(0.05 + 0.1 * u, 1.2, -16.3 + 0.12 * u), V3(1.95, 1.15, -14.3), 40, [2.0, -15.5]] },                                        // S1 Reyhan medium, slow push
  { t0: T_S2, t1: T_HI, f: (u, t) => { const z = bikeZ(t); return [V3(1.65 - 0.05 * u, 0.62, z - 2.7), V3(0.98, 0.45, z + 0.15), 40, [1, z]]; } },                     // S2 low on the foot/stand
  { t0: T_HI, t1: T_S4, f: (u, t) => [V3(0.2 + 0.08 * u, 1.38, -10.4 - 0.2 * u), V3(1.65, 0.95, -15.3), 50, [1.6, -14.5]] },                                            // S3 wide HIHUU
  { t0: T_S4, t1: END + 0.1, f: (u, t) => [V3(0.9 + 0.12 * u, 1.36, -8.8 - 0.2 * u), V3(2.85, 1.25, -11.15), 50, [4, -12]] },                                   // S4 Satria narrates
];
let lastFocus = '';
function camera(t) {
  let i = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i], u = ss(s.t0, s.t1 + 0.3, t);
  let [pos, tgt, fov, fc] = s.f(u, t);
  if (i === 2) fov -= 6 * outBack(T_HI, T_HI + 0.16, t) * (1 - ss(2.6, 2.95, t));                 // snap zoom on HIHUU
  const W0 = 0.1; let wamt = 0, side = 0;
  if (i < SHOTS.length - 1 && t > s.t1 - W0) { const k = (t - (s.t1 - W0)) / W0; wamt = k * k; side = wamt; }
  if (i > 0 && t < s.t0 + W0) { const k = 1 - (t - s.t0) / W0; wamt = Math.max(wamt, k * k); side = -k * k; }
  const right = V3(1, 0, 0).applyAxisAngle(V3(0, 1, 0), Math.atan2(pos.x - tgt.x, pos.z - tgt.z));
  tgt.addScaledVector(right, side * 1.0);
  const sh = t >= T_HI && t < T_S4 ? Math.exp(-10 * (t - T_HI)) * 0.025 : 0;
  pos.x += Math.sin(t * 1.7) * 0.008 + Math.sin(t * 83) * sh; pos.y += Math.sin(t * 1.3 + 1) * 0.006 + Math.cos(t * 71) * sh;
  if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); pos.set(c[0], c[1], c[2]); tgt.set(c[3], c[4], c[5]); fov = c[6] || 45; wamt = 0; }
  cam.position.copy(pos); cam.lookAt(tgt); cam.fov = fov; cam.updateProjectionMatrix();
  const key = i + ''; if (key !== lastFocus) { WORLD.focus(fc[0], fc[1], 9); lastFocus = key; }
  dof.uniforms.focus.value = pos.distanceTo(tgt); dof.uniforms.aperture.value = i === 1 ? 0.006 : i === 2 ? 0.0012 : 0.0035;
  whip.uniforms.amt.value = wamt * 0.08;
  grade.uniforms.flash.value = t >= T_HI && t < T_S4 ? 0.12 * Math.exp(-22 * (t - T_HI)) : 0;
}

// ================= CAPTIONS (Kacaurus: Oswald caps, soft shadow, coloured speaker tag) =================
const WORDS = [[0.13, 'Bang,'], [0.5, 'jagang'], [0.74, 'bang!'], [1.05, ''], [T_HI, 'HIHUUU!'], [2.55, ''], [3.2, 'Entah'], [3.54, 'siapa yang'], [4.02, 'memulainya,'], [4.62, ''], [4.74, 'tapi...']];
const SPEAKER = [[0.0, 1.05, 'REYHAN', '#ffd23f'], [T_HI, 2.55, 'REYHAN & WARGA', '#ff8fb1'], [3.2, 9, 'SATRIA', '#5fe0c8']];
const out = document.createElement('canvas'); out.width = W; out.height = H; const og = out.getContext('2d');
function caption(t) {
  if (Q.get('captions') === '0') return;
  let w = '', t0 = 0; for (const [tt, s] of WORDS) if (t >= tt) { w = s; t0 = tt; }
  og.save(); og.font = `700 ${18 * W / 720}px O`; og.fillStyle = 'rgba(255,255,255,.75)'; og.textAlign = 'left'; og.fillText('KAMPUNG GAJELU', 22 * W / 720, 40 * W / 720); og.restore();
  if (!w) return;
  const big = w === 'HIHUUU!', sp = SPEAKER.find(([a, b]) => t >= a && t < b);
  const size = (big ? 108 : 52) * (W / 720) * (1 + 0.12 * Math.max(0, 1 - (t - t0) / 0.1));
  og.save(); og.translate(W / 2, H * (big ? 0.3 : 0.72));
  og.font = `700 ${size}px O`; og.textAlign = 'center'; og.textBaseline = 'middle';
  og.shadowColor = 'rgba(0,0,0,.55)'; og.shadowBlur = size * 0.25; og.shadowOffsetY = size * 0.06;
  og.fillStyle = big ? '#ffe14d' : (sp ? sp[3] : '#ffffff'); og.fillText(w.toUpperCase(), 0, 0);
  if (sp && !big) { og.shadowBlur = 0; const fs = size * 0.36; og.font = `700 ${fs}px O`; const tw = og.measureText(sp[2]).width + fs;
    og.fillStyle = sp[3]; og.fillRect(-tw / 2, -size * 0.95, tw, fs * 1.3); og.fillStyle = '#1b1b1b'; og.fillText(sp[2], 0, -size * 0.95 + fs * 0.68); }
  og.restore();
}
window.frame = (t) => {
  perform(t); camera(t); grade.uniforms.time.value = t;
  if (Q.get('raw') === '1') renderer.render(scene, cam); else composer.render();
  og.drawImage(renderer.domElement, 0, 0); caption(t);
  return out.toDataURL('image/jpeg', 0.92);
};
window.frame(+(Q.get('t') || 0)); document.body.appendChild(out); renderer.domElement.style.display = 'none';
window.DONE = true;
</script></body></html>
