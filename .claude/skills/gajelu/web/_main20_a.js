// ================= "BANG, JAGANG BANG! HIHUU!" 20 s (storyboard adegan 1-3) =================
// 0-1 hook: Reyhan shouts | 1-2.95 Adit's foot, HIHUU, he guns it into a wheelie with exhaust smoke
// 2.95-12.5 Satria narrates at the pos ronda (Budi peeks), points at the road where Adit comes again
// 12.5-20.6 replay: shout -> stops -> checks the stand -> silent beat -> HIHUU -> wheelie in smoke, the whole kampung laughs
// Camera: web/cam20.js keyframes through web/camtrack.js (slow, 3 clean cuts, no whips).
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const B = (C, n) => C.bones[n];
const donor = { donor: 'satria', srcRotY: -Math.PI / 2 };
const [adit, rey, sat, wowo] = [await loadChar('adit'), await loadChar('reyhan', { rotY: -Math.PI / 2 }), await loadChar('satria'), await loadChar('wowo', { scale: 1.95 })];
const [budi, wati, pakrt, ucup] = [await loadChar('budi', donor), await loadChar('wati', { ...donor, scale: 1.68 }), await loadChar('pakrt', { ...donor, scale: 1.8 }), await loadChar('ucup', { ...donor, scale: 1.38 })];
const CAST = [adit, rey, sat, wowo, budi, wati, pakrt, ucup];
{ const { installHands } = await import('./gjhand.js'); for (const C of CAST) installHands(C); }      // tangan voxel berjari (3 Des, gjhand.js); ?nohands=1 mematikan

for (const C of CAST) { scene.add(C.root); scene.add(C.blob); }
const SRC = makeSource(sat);
const EP2 = Q.get('ep') === '2';
const VO = await (await fetch(EP2 ? 'audio2/ep2_env.json' : 'vo_env_full.json')).json();
const env = (t) => { const i = Math.max(0, Math.min(VO.env.length - 1, t * VO.fps)), a = Math.floor(i), f = i - a; return VO.env[a] * (1 - f) + (VO.env[Math.min(a + 1, VO.env.length - 1)] || 0) * f; };

// ---- Adit's bike: everything rider-related is solved in the rig's local frame (bike front = local -x), the rig is turned so local -x = world +z
const RIG = new THREE.Group(); RIG.position.set(0.8, 0, 0); RIG.rotation.y = Math.PI / 2; scene.add(RIG);
const MOT = await loadMotor('motor_adit', 1.45);
const bike = new THREE.Group(); MOT.root.rotation.y = Math.PI; bike.add(MOT.root); RIG.add(bike); RIG.add(adit.root);
const WH = new THREE.Group(); RIG.add(WH);     // wheelie pivot (rear tyre contact); bike + Adit are moved into it after measuring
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
// palm IK (30 Nov): the PALM reaches the target, not the wrist joint (big cartoon hands: Pak RT's palm is 9 cm past his wrist)
function armPalm(C, P, target, pf, pl, pu) { const palm = C.bones[P + 'Palm']; if (!palm) return arm(C, P, target, pf, pl, pu);
  for (let k = 0; k < 3; k++) { C.root.updateMatrixWorld(true); const off = wpos(C, P + 'Palm').sub(wpos(C, P + 'Hand')); arm(C, P, target.clone().sub(off), pf, pl, pu); } }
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
const VW = await (await fetch(EP2 ? 'audio2/ep2_words.json' : 'audio/vo_words.json')).json();
const ONSETS = (() => { const o = VW.map((w) => w[0]); const e = VO.env, F = VO.fps;
  for (let k = 2; k < e.length; k++) if (e[k] > 0.25 && e[k] - e[k - 2] > 0.18 && !o.some((x) => Math.abs(x - k / F) < 0.16)) o.push(k / F);
  return o.sort((a, b) => a - b); })();
// syllables inside each word: count vowel groups (Indonesian ~ 1 syllable per vowel group), spread over the word's duration
const SYL = VW.flatMap(([a, b, txt]) => { const n = Math.max(1, (txt.toLowerCase().match(/[aiueo]+/g) || []).length), d = Math.max(0.08, b - a); return Array.from({ length: n }, (_, i) => a + d * i / n); });
const hsh = (x) => { const v = Math.sin(x * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function speakHead(C, t, amt = 1, seed = 0) {     // 1 word = 1 micro head move (nod / tilt / turn, different every word)
  const { f, l } = basis(C); let nod = 0, tilt = 0, turn = 0;
  for (let k = 0; k < ONSETS.length; k++) { const u = t - ONSETS[k]; if (u < 0) break; if (u > 0.6) continue;
    const p = Math.sin(Math.min(1, u / 0.12) * Math.PI / 2) * Math.exp(-u / 0.25), r1 = hsh(k + seed * 7.3), r2 = hsh(k * 3.1 + seed), r3 = hsh(k * 5.7 + seed * 2.1);
    nod += p * (0.03 + 0.06 * r1); tilt += p * (r2 - 0.5) * 0.12; turn += p * (r3 - 0.5) * 0.1; }
  for (let k = 0; k < SYL.length; k++) { const u = t - SYL[k]; if (u < 0) break; if (u > 0.45) continue;       // syllable sub-pulses (~1/3 of a word move)
    const p = Math.sin(Math.min(1, u / 0.1) * Math.PI / 2) * Math.exp(-u / 0.14); nod += p * 0.022; tilt += p * (hsh(k * 2.3 + seed) - 0.5) * 0.03; }
  const e = Math.min(1, env(t) * 1.3);
  if (!VW.some(([a, b]) => t >= a && t <= b + 0.05)) nod += 0.02 * e * Math.abs(Math.sin(Math.PI * 3.1 * t));   // shouts without transcript: chatter on the loudness
  tilt += amt * 0.015 * Math.sin(t * 0.9 + seed); turn += 0.01 * e * Math.sin(t * 1.3 + seed);   // slow living drift
  rotWorld(B(C, 'Head'), l, amt * nod); rotWorld(B(C, 'Head'), f, amt * tilt); rotWorld(B(C, 'Head'), V3(0, 1, 0), amt * turn);
  rotWorld(B(C, 'Spine02'), l, amt * nod * 0.25);
}
const talk = (t, k = 1.25) => Math.min(1, env(t) * k) * (0.35 + 0.65 * Math.abs(Math.sin(Math.PI * 6.2 * t)));   // loudness x syllable chatter (~6 syllables/s) so the mouth visibly opens and closes
function blobUnder(C, base = 0.006, k = 0.55) { C.root.updateMatrixWorld(true); const a = wpos(C, 'L_Foot'), b = wpos(C, 'R_Foot'), h = Math.max(0, (a.y + b.y) / 2 - base - 0.08);
  C.blob.position.set((a.x + b.x) / 2, base, (a.z + b.z) / 2 + 0.02); const s = k * (1 - Math.min(0.6, h * 2.5)); C.blob.scale.set(s * 1.1, s * 0.75, 1); C.blob.material.opacity = 1 - Math.min(0.7, h * 3); }

