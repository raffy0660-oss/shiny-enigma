// ================= P1 common: the living room (S1-S3, 0-38.9 s) is ONE continuous choreography, living(t) poses Satria + Ucup + bottle + map for any t =================
// Irav (2 Des): no gudang. Satria is already at home, puzzled, lifts the bottle with the map and looks at it, then opens it. Ucup is in the frame from the first second (on a stool, bored),
// walks over while the map is on the table, and is at Satria's side at 14.1 ("Kak, itu apa, Kak?").
// Coordinates: living room local (x -3.5..3.5, z -2.5..2.5, camera side +z). Satria stands BEHIND the table (z = -0.62) facing +z (the lens); +x = his left = the right of the frame.
const hand = (C, P, target, o = {}) => reachPalm(C, P, target, { stretch: true, ...o });
const ML_ = MAPH.info.length, MW_ = MAPH.info.width;
const LIV = { T: LVT.table, top: LVT.top, bt: LVT.bottle.clone(), mc: LVT.mapAnchor.clone().add(V3(0, 0.003, -ML_ / 2)), anchor: LVT.mapAnchor.clone(), cork: LVT.bottle.clone().add(V3(0, 0, 0.3)),
  uStart: LVT.stool.clone().setY(0), uHome: LVW(-0.2, 0, -0.8), uYaw: -0.5, satYaw: 0 };
LIV.walk = [LIV.uStart, LVW(-2.45, 0, 0.95), LVW(-0.3, 0, 0.95), LVW(-0.2, 0, 0.1), LIV.uHome];
const _q1 = new THREE.Quaternion(), _p1 = V3();
// the map lives inside the bottle (slot) until the roll is pulled out, then it is a free object on the table; poses are recomputed from t every frame (no state)
function mapPose(t) {
  const BBp = BB.group.position.clone(), BBr = BB.group.rotation.clone();
  if (t < 7.0) { MAP0.slot.add(MAPG); MAPG.position.copy(MAP0.p); MAPG.rotation.copy(MAP0.r); MAPG.scale.setScalar(1); MAPG.visible = true; BB.map.setUnroll(0); return; }
  // release pose = the roll at the bottle neck (bottle standing on the table, scroll fully out)
  BB.group.position.copy(LIV.bt); BB.group.rotation.set(0, -PI / 2, 0); BB.setScrollOut(1); MAP0.slot.add(MAPG); MAPG.position.copy(MAP0.p); MAPG.rotation.copy(MAP0.r); BB.group.updateMatrixWorld(true);
  MAPG.matrixWorld.decompose(_p1, _q1, V3()); const p0 = _p1.clone(), q0 = _q1.clone();
  scene.add(MAPG); const k = ss(7.0, 7.7, t), tq = new THREE.Quaternion(), tp = LIV.anchor.clone().add(V3(0, 0.004, 0));
  MAPG.position.copy(p0).lerp(tp, k); MAPG.quaternion.copy(q0).slerp(tq, k); MAPG.visible = true; BB.map.setUnroll(ss(7.7, 10.0, t));
  BB.group.position.copy(BBp); BB.group.rotation.copy(BBr); BB.setScrollOut(ss(5.95, 6.9, t)); }
function living(t, o = {}) {
  const sp = LVT.satria.clone();
  // ---- Satria: startle (15.9), small lean-back; steps in place otherwise
  const startle = pulse(15.86, 16.5, t) * (1 - ss(16.2, 16.6, t)) + 0; const back = 0.14 * (ss(15.86, 16.05, t) - ss(16.5, 17.2, t));
  place(sat, sp.clone().add(V3(0, 0, -back)), LIV.satYaw); play(sat, 'standing_relax', t * 0.8);
  const f = basis(sat).f;
  // bottle (art director's buildBottleMap) and hands
  const held = at(sat, 'Head', 0.34, -0.12, -0.14 + 0.025 * Math.sin(t * 1.3));      // right palm while he looks at the bottle
  const lower = ss(2.6, 3.45, t), base = held.clone().add(V3(0, -0.2, 0)).lerp(LIV.bt, lower);
  const cu = t < 5.4 ? 0.5 * ss(4.0, 5.3, t) : 0.5 + 0.5 * ss(5.5, 6.0, t);
  BB.group.visible = t < 13.5; BB.group.position.copy(base); BB.group.rotation.set(0, -PI / 2 * lower, 0); BB.setCork(cu); BB.setScrollOut(ss(5.95, 6.9, t)); BB.group.updateMatrixWorld(true);
  const corkW = BB.cork.getWorldPosition(V3()); mapPose(t); MAPG.updateMatrixWorld(true);
  const coilW = MAPG.localToWorld(BB.map.coilCenter()), tmp = 0;
  const unrolled = ss(7.7, 10.0, t);
  let rT, lT;
  if (t < 3.45) { rT = held.clone().add(V3(0, 0.0, 0)); lT = base.clone().add(V3(0.1, 0.06, 0)); }
  else if (t < 6.0) { rT = t < 5.5 ? corkW.clone().add(V3(0, 0.035, 0)) : corkW.clone().add(V3(0, 0.05, 0)); lT = base.clone().add(V3(0.0, 0.24, -0.08)); }
  else if (t < 7.0) { rT = coilW.clone().add(V3(0, 0.03, 0)); lT = base.clone().add(V3(0.0, 0.24, -0.08)); }
  else if (t < 10.0) { rT = coilW.clone().add(V3(0, 0.03, 0.01)); lT = LIV.mc.clone().add(V3(0.12, 0.03, 0.08)); }
  else { const k = ss(10.0, 10.8, t), flatR = LIV.anchor.clone().add(V3(-MW_ * 0.38, 0.03, -ML_ * 0.92)), flatL = LIV.anchor.clone().add(V3(MW_ * 0.38, 0.03, -ML_ * 0.92));
    rT = coilW.clone().add(V3(0, 0.03, 0.01)).lerp(flatR, k); lT = LIV.mc.clone().add(V3(0.12, 0.03, 0.08)).lerp(flatL, k); }
  const R0 = LIV.anchor.clone().add(V3(-0.22, 0.03, -ML_ * 0.9)), L0 = LIV.anchor.clone().add(V3(0.22, 0.03, -ML_ * 0.9));
  if (t < 11.2) { hand(sat, 'R_', rT, { n: V3(0, 1, 0) }); hand(sat, 'L_', lT, { n: V3(0, 1, 0) }); gripCurl(sat, 'R_', t < 6.0 && t > 3.45 ? 0.6 : 0.1); }
  else { hand(sat, 'R_', R0, { n: V3(0, 1, 0) }); hand(sat, 'L_', L0, { n: V3(0, 1, 0) }); }
  const work = ss(2.6, 3.4, t) * (1 - ss(10.8, 11.6, t));
  leanSpine(sat, f, 0.12 * work);
  // ---- gestures after the map is open (S2/S3 dialogue): tap the map, point, sweep outward, ask Ucup
  if (t >= 19.9) { const tap = pulse(20.3, 22.8, t), pt = pulse(24.7, 27.0, t), sweep = pulse(26.6, 28.2, t), ask = pulse(29.75, 32.0, t), nod = pulse(35.5, 37.5, t);
    const tapT = LIV.mc.clone().add(V3(0.03, 0.03 + 0.07 * Math.abs(Math.sin((t - 20.3) * 5.5)), 0.04)), ptT = LIV.mc.clone().add(V3(0.0, 0.12, 0.16));
    if (tap > 0.01) hand(sat, 'R_', R0.clone().lerp(tapT, tap), { n: V3(0, 1, 0) }); if (pt > 0.01) hand(sat, 'R_', R0.clone().lerp(ptT, pt), { n: V3(0, 1, 0) });
    if (sweep > 0.01) hand(sat, 'L_', L0.clone().lerp(at(sat, 'Hip', 0.55, 0.62, 0.55), sweep));
    if (ask > 0.01) hand(sat, 'L_', L0.clone().lerp(at(sat, 'Hip', 0.45, 0.32, 0.42), ask), { n: V3(0, 1, 0) });
    if (nod > 0.01) tiltHead(sat, 0, 0.1 * Math.sin((t - 35.5) * 7) * nod, 0); }
  // head: looks at the bottle, then at what the hands do, then at the map; startle turns to Ucup
  const lookTgt = t < 3.4 ? base.clone().add(V3(0, 0.3, 0)) : t < 6 ? corkW : t < 15.86 ? LIV.mc : null;
  if (t < 15.86) lookAtPoint(sat, lookTgt, 0.75);
  else if (t >= 24.6 && t < 27.5) lookAtPoint(sat, LIV.mc, 0.7);
  else lookAtPoint(sat, headOf(ucup), 0.45);
  const puzzled = pulse(0.3, 2.4, t); if (puzzled > 0.01) tiltHead(sat, 0.14 * puzzled, 0.04, 0);
  const expr = t < 2.6 ? 'confused' : t < 6.0 ? 'thinking' : t < 13.8 ? (t > 9.4 ? 'excited' : 'surprised') : t < 15.86 ? 'neutral' : t < 16.8 ? 'surprised' : t < 17.9 ? 'annoyed' : t < 19.9 ? 'neutral' : t < 23.4 ? 'smug' : t < 29.7 ? 'excited' : t < 32.1 ? 'thinking' : t < 35.5 ? 'smug' : 'happy';
  face(sat, t, { expr, seed: 0.3 });
  // ---- Ucup: bored on the stool (0-10.8), walks to Satria's side (10.8-13.9), leans in to look, then reacts to every line
  const hop = (a, b, h) => (t > a && t < b ? Math.abs(Math.sin((t - a) / (b - a) * Math.PI * 2)) * h : 0);
  if (t < 10.8) { sitOn(ucup, LVT.stool, 0.3, t); const g = Math.sin(t * 0.8); lookAtPoint(ucup, V3(300 + 1.4, 1.0, -2.3), 0.3 + 0.2 * g); face(ucup, t, { expr: t > 2 && t < 4 ? 'bingung' : 'normal' }); }
  else { const w = pathWalk(ucup, LIV.walk, 10.8, 13.9, t, { yaw1: LIV.uYaw }); const hp = hop(23.5, 24.5, 0.12) + hop(28.3, 29.5, 0.16); if (hp) { ucup.root.position.y += hp; ucup.root.updateMatrixWorld(true); }
    const lean = ss(13.4, 14.2, t) * (1 - ss(15.9, 16.4, t)) + 0.5 * pulse(17.9, 19.6, t); if (lean > 0 && !w.moving) leanSpine(ucup, basis(ucup).f, 0.1 * lean);
    if (t >= 17.9 && t < 19.7) { const pk = pulse(18.0, 19.5, t); hand(ucup, 'R_', LIV.mc.clone().add(V3(0.0, 0.06 + 0.02 * Math.sin(t * 6), 0.0)).lerp(at(ucup, 'Hip', 0.3, -0.2, 0.3), 1 - pk), { n: V3(0, 1, 0) }); }
    if (t >= 23.5 && t < 24.6 || t >= 28.3 && t < 29.6) { const k = pulse(23.5, 24.5, t) + pulse(28.3, 29.5, t); for (const P of ['L_', 'R_']) hand(ucup, P, at(ucup, 'Head', 0.1, S_P(P) * 0.35, 0.2 * k)); }
    if (t >= 32.2 && t < 35.5) { const k = pulse(32.2, 33.2, t) * (1 - ss(35.0, 35.5, t)); if (k > 0.01) { handsOnHips(ucup); leanSpine(ucup, basis(ucup).f, -0.12 * k); } }
    if (t >= 38.15 && t < 38.9) { const k = pulse(38.15, 38.8, t); hand(ucup, 'R_', at(ucup, 'Head', 0.08, -0.12, 0.1).lerp(at(ucup, 'Hip', 0.2, -0.2, 0.2), 1 - k)); }
    if (t < 15.9 || t > 17.7) lookAtPoint(ucup, t < 24 ? LIV.mc : headOf(sat), 0.6); else lookAtPoint(ucup, headOf(sat), 0.8);
    const ex = t < 14.1 ? 'curiga' : t < 15.9 ? 'bingung' : t < 17.7 ? 'malu' : t < 19.9 ? 'bingung' : t < 23.5 ? 'senang' : t < 24.6 ? 'kaget' : t < 28.3 ? 'senang' : t < 29.7 ? 'ketawa' : t < 32.1 ? 'normal' : t < 35.5 ? 'sokkeren' : 'senang'; face(ucup, t, { expr: ex }); }
  if (o.after) o.after(t);
}

// ================= outdoor: the yard in front of the yellow house (S4 invitation, S5 team) 38.96-84.42 =================
// camera side = Gang Mawar (z -21), looking +z at the house: screen-RIGHT = world -x. Satria's friends are already in the yard doing their own thing when he steps out of the door (-7.8, -13.6).
const YD = { U: V3(-3.3, 0, -17.4), S: V3(-4.5, 0, -16.6), R: V3(-5.7, 0, -17.6), A: V3(-6.7, 0, -16.4), Bd: V3(-7.8, 0, -17.7), M: V3(-9.0, 0, -16.6), door: V3(-7.8, 0, -13.2) };
const PI = Math.PI, yawTo = (a, b) => yawFrom(a, b);
// body 3/4 toward the lens, head on whoever matters (faces must be visible)
const camYaw = (P, toward, k = 0.5) => PI + Math.sign(toward.x - P.x) * -k * -1;
function holdMap(C, t, { show = true } = {}) {      // the opened map held upright in front of the waist/chest (front faces the viewer when show); anchor edge = bottom
  const f = basis(C).f, yaw = Math.atan2(f.x, f.z) + (show ? 0 : PI), p = at(C, 'Spine02', 0.26, 0, -0.3);
  MAPH.group.visible = true; MAPH.setUnroll(1); MAPH.group.position.copy(p); MAPH.group.quaternion.setFromAxisAngle(upV, yaw).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), PI / 2)); MAPH.group.scale.setScalar(0.8); }
function yard(t) {
  const S = YD.S, G = HERO.satria;
  // ---- Satria steps out (39.1-43.6) and Ucup follows; the door opens first
  if (G) G.setDoor(ss(38.7, 39.5, t) * (1 - 0));
  const sp = [V3(-7.8, 0, -12.6), V3(-7.8, 0, -14.9), V3(-6.6, 0, -16.1), S.clone()], up = [V3(-7.8, 0, -12.0), V3(-7.8, 0, -14.9), V3(-5.6, 0, -16.3), YD.U.clone()];
  const satYaw = PI + 0.6, ucYaw = PI + 0.45;
  if (t < 44.0) { pathWalk(sat, sp, 39.1, 43.7, t, { yaw1: satYaw }); pathWalk(ucup, up, 39.8, 44.0, t, { yaw1: ucYaw }); }
  else { idle(sat, S, satYaw, t); idle(ucup, YD.U, ucYaw, t); }
  // ---- friends: each busy with their own little thing until Satria calls (45.26), then they turn to him
  const call = ss(45.3, 46.0, t);
  const act = (C, P, yaw0, clipName, off) => { place(C, P, lerpYaw(yaw0, yawTo(P, S) , 0)); play(C, clipName, t * 0.8 + off); };
  // Reyhan: stretches / then excited jump at 49.7
  place(rey, YD.R, PI - 0.45); if (t < 49.66) play(rey, t < 45.3 ? 'warm_up' : 'standing_relax', t * 0.8); else play(rey, 'cheer', Math.min(t - 49.66, 2.6) , { loop: false });
  if (t > 52.8) play(rey, 'standing_relax', t * 0.8 + 2);
  place(adit, YD.A, PI - 0.4); play(adit, 'standing_relax', t * 0.8 + 1); if (t < 45.3) { const k = pulse(41.5, 43.0, t); if (k > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.12, -0.05, 0.0).lerp(at(adit, 'Hip', 0.2, -0.2, 0.3), 1 - k)); }
  place(budi, YD.Bd, PI - 0.35); play(budi, t < 45.3 ? 'wait' : 'standing_relax', t * 0.8 + 3);
  place(mawar, YD.M, PI - 0.3); play(mawar, 'standing_relax', t * 0.8 + 4);
  if (t < 45.3) { const k = pulse(40.2, 41.8, t) + pulse(43.3, 44.6, t); if (k > 0.01) hand(mawar, 'R_', at(mawar, 'Head', 0.05, -0.1, 0.12).lerp(at(mawar, 'Hip', 0.2, -0.2, 0.3), 1 - Math.min(1, k))); }
  // ---- 45.26-49.44 Satria calls them: open hand beckons; 66.8 points a finger "besok kumpul"
  const beck = pulse(45.5, 48.9, t); if (beck > 0.01) hand(sat, 'L_', at(sat, 'Hip', 0.4, 0.15, 0.55 + 0.06 * Math.sin(t * 5)).lerp(at(sat, 'Hip', 0.1, 0.18, 0.1), 1 - beck), { n: V3(0, 1, 0) });
  const fin = pulse(66.9, 69.0, t); if (fin > 0.01) pointAt(sat, 'R_', V3(YD.M.x, 1.0, YD.M.z));
  const sigh = pulse(63.6, 66.2, t); if (sigh > 0.01) { shrug(sat, sigh * 0.8); tiltHead(sat, 0, 0, 0.12 * Math.sin((t - 63.6) * 4.5) * sigh); }
  // ---- Reyhan 49.66: arms up (cheer clip). Adit 54.8-60.4: arms crossed, chin up. Budi 60.8-63.2: rubs hands. Mawar 69.3-74.7: tidies hair, brushes her skirt
  const ac = pulse(54.9, 60.4, t); if (ac > 0.01) { armsCrossed(adit); tiltHead(adit, 0, -0.05 * ac, 0); }
  const sg = pulse(57.6, 58.8, t); if (sg > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(at(adit, 'Hip', 0.3, -0.1, 0.4), 1 - sg));
  const rb = pulse(61.0, 63.0, t); if (rb > 0.01) rubHands(budi, t);
  const hr = pulse(69.6, 72.0, t); if (hr > 0.01) { hand(mawar, 'R_', at(mawar, 'Head', 0.02, -0.12, 0.14 + 0.02 * Math.sin(t * 6)).lerp(at(mawar, 'Hip', 0.2, -0.2, 0.3), 1 - hr)); tiltHead(mawar, 0.1 * hr, 0, 0); }
  const sk = pulse(72.2, 74.4, t); if (sk > 0.01) hand(mawar, 'L_', at(mawar, 'Hip', 0.14, 0.12, -0.05 + 0.04 * Math.sin(t * 7)).lerp(at(mawar, 'Hip', 0.1, 0.2, 0.1), 1 - sk));
  // ---- gaze: everybody looks at the speaker (heads), Satria at whoever he addresses
  const sp_ = spkAt(t + 0.02), who = { REYHAN: rey, ADIT: adit, BUDI: budi, MAWAR: mawar, UCUP: ucup, SATRIA: sat }[sp_];
  const faceAt = (C) => { if (C === sat) { lookAtPoint(sat, who && who !== sat ? headOf(who) : cam.position, 0.7); return; } if (t < 45.3) return; lookAtPoint(C, who && who !== C ? headOf(who) : headOf(sat), 0.65); };
  for (const C of [sat, ucup, rey, adit, budi, mawar]) if (C !== sat || t > 44) faceAt(C);
  if (t < 44 && t > 41) lookAtPoint(sat, headOf(rey), 0.5);
  // ---- ending of S5 (80.4-84.4): Satria shows the map to the team and points
  if (t >= 80.2) { holdMap(sat, t, { show: true }); hand(sat, 'R_', at(sat, 'Spine02', 0.3, -0.28, -0.05), { n: V3(0, 0, 1) }); hand(sat, 'L_', at(sat, 'Spine02', 0.3, 0.28, -0.05), { n: V3(0, 0, 1) }); }
  // ---- 75.2-80.0 narration: "tim paling nggak meyakinkan": every one keeps being themselves (Ucup bounces, Reyhan poses, Budi scratches, Adit adjusts glasses, Mawar checks her hair, Satria deadpan)
  if (t >= 75.2 && t < 80.2) { const k = pulse(75.4, 79.8, t);
    if (ucup.root.visible) { ucup.root.position.y += Math.abs(Math.sin((t - 75.2) * 4)) * 0.07 * k; ucup.root.updateMatrixWorld(true); }
    scratchHead(budi, 'R_', t, pulse(76.0, 78.0, t)); const ad = pulse(76.4, 77.8, t); if (ad > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(at(adit, 'Hip', 0.3, -0.1, 0.4), 1 - ad));
    const mh = pulse(77.6, 79.4, t); if (mh > 0.01) hand(mawar, 'R_', at(mawar, 'Head', 0.02, -0.12, 0.14).lerp(at(mawar, 'Hip', 0.2, -0.2, 0.3), 1 - mh));
    const rp = pulse(75.6, 77.6, t); if (rp > 0.01) { hand(rey, 'R_', at(rey, 'Hip', 0.2, -0.3, 0.3 * rp)); hand(rey, 'L_', at(rey, 'Hip', 0.2, 0.3, 0.3 * rp)); } if (t < 80.2) { armsCrossed(sat); } }
  // ---- expressions
  const ex = (C, o) => face(C, t, o);
  ex(sat, { expr: t < 43.7 ? 'thinking' : t < 49.5 ? 'excited' : t < 63.4 ? 'happy' : t < 66.7 ? 'tired' : t < 69.3 ? 'serious' : t < 75.2 ? 'neutral' : t < 80.4 ? 'smug' : 'determined' });
  ex(ucup, { expr: t < 45.3 ? 'senang' : t < 60 ? 'senang' : 'normal' });
  ex(rey, { mouth: t < 49.66 ? 'smile' : 'open' }); ex(adit, { mouth: t > 54.8 && t < 60.4 ? 'flat' : 'smile', brows: t > 54.8 && t < 60.4 ? 'up' : undefined }); ex(budi, { mouth: 'flat' });
  ex(mawar, { expr: t < 69.3 ? 'cuek' : t < 74.7 ? 'smug' : 'cuek' });
}

// ================= banyan clearing (S8-S10, 134-186 s): the team arrives, finds the X at the roots, digs, finds the pipe =================
const DP = DIG.pos;                       // dig centre (world), the pit is in front (+z) of the roots; the lens stands at +z looking at the tree
const CLR = { sat: V3(-0.95, 0, 1.0), ucup: V3(0.95, 0, 1.0), adit: V3(-2.1, 0, -0.1), rey: V3(2.1, 0, -0.1), budi: V3(-0.7, 0, -1.1), mawar: V3(3.5, 0, 1.9) };
const CLY = { sat: 0.5, ucup: -0.5, adit: 0.75, rey: -0.75, budi: 0.3, mawar: -0.35 };      // yaw: faces the lens, turned toward the pit (3/4: faces visible)
const clrPos = (n) => { const p = DP.clone().add(CLR[n]); p.y = gYb(p.x, p.z); return p; };
const CCAST = { sat, ucup, adit, rey, budi, mawar };
const ARR = { sat: [136.1, 141.0], ucup: [136.5, 141.2], adit: [135.9, 140.7], rey: [136.3, 141.1], budi: [137.0, 141.7], mawar: [137.3, 142.1] };
function shovelPose(g, tip, h, spin = 0) { g.visible = true; g.position.copy(tip); g.quaternion.setFromUnitVectors(V3(0, 1, 0), h.clone().normalize()); g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), spin)); g.updateMatrixWorld(true); }
// one digging stroke cycle (period 1.5 s): lift (back) -> plunge into the pit -> lever -> toss to the mound (-x side)
function dig(C, S, t, ph, depth) {
  const f = basis(C).f, p = ((t / 1.5 + ph) % 1 + 1) % 1, plunge = ss(0.25, 0.5, p) * (1 - ss(0.5, 0.62, p)), lift = ss(0.62, 0.9, p) * (1 - ss(0.9, 1.0, p));
  const toPit = DP.clone().sub(C.root.position).setY(0).normalize(), tipIn = DP.clone().add(V3(0, -0.05 - 0.28 * depth, 0)).addScaledVector(toPit, -0.18), tipUp = DP.clone().add(V3(-0.7, 0.35, 0.1)).addScaledVector(toPit, -0.1), tipBack = C.root.position.clone().addScaledVector(toPit, 0.5).add(V3(0, 0.4, 0));
  let tip = tipBack.clone().lerp(tipIn, ss(0.2, 0.5, p)); if (p > 0.55) tip = tipIn.clone().lerp(tipUp, ss(0.55, 0.88, p)); if (p > 0.88) tip = tipUp.clone().lerp(tipBack, ss(0.88, 1.0, p));
  const ang = 0.35 + 0.55 * (1 - plunge) * (p < 0.55 || p > 0.9 ? 1 : 0.4), h = toPit.clone().multiplyScalar(-Math.sin(ang)).add(V3(0, Math.cos(ang), 0));
  shovelPose(S.group, tip, h, Math.atan2(toPit.x, toPit.z));
  const A = S.group.localToWorld(S.palmA.clone()), Bp = S.group.localToWorld(S.palmB.clone());
  hand(C, 'R_', A, { n: V3(0, 1, 0), stretch: true }); hand(C, 'L_', Bp, { n: V3(0, 1, 0), stretch: true });
  leanSpine(C, f, 0.12 * plunge + 0.06 * lift - 0.04); }
function stuck(C, S) {       // the shovel stands in the ground beside the pit, the hands rest on the handle
  const toPit = DP.clone().sub(C.root.position).setY(0).normalize(), tip = C.root.position.clone().addScaledVector(toPit, 0.45).add(V3(0, 0.0, 0)); tip.y = gYb(tip.x, tip.z);
  shovelPose(S.group, tip, V3(-toPit.x * 0.1, 1, -toPit.z * 0.1), Math.atan2(toPit.x, toPit.z)); const A = S.group.localToWorld(S.palmA.clone());
  hand(C, 'R_', A, { n: V3(0, 1, 0) }); hand(C, 'L_', A.clone().add(V3(0, 0.02, 0)), { n: V3(0, 1, 0) }); }
function clearing(t) {
  const u = ss(164.6, 182.0, t); SITE.setDig(t < 163 ? 0 : u); XMARK.visible = t > 143 && t < 166;
  const tree = BG.c.clone().add(V3(0, 5.5, 0));
  for (const n of Object.keys(CCAST)) { const C = CCAST[n], a = ARR[n], tp = clrPos(n), start = V3(BG.c.x + 9.5 + CLR[n].x * 0.2, 0, DP.z + 4.5 + CLR[n].z * 0.5 + (n === 'mawar' ? 1 : 0)), lin = cl((t - a[0]) / (a[1] - a[0])), e = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7, p = start.clone().lerp(tp, e); p.y = gYb(p.x, p.z); const mv = lin > 0 && lin < 1;
    const trav = yawFrom(start, tp); const yaw = t < a[0] ? trav : lerpYaw(trav, CLY[n], ss(0.78, 1, lin)); place(C, t < a[0] ? start : p, yaw); if (mv) play(C, 'walk', (t - a[0]) * 1.1 + ['sat', 'ucup', 'adit', 'rey', 'budi', 'mawar'].indexOf(n) * 0.7); else play(C, 'standing_relax', t * 0.8 + ['sat', 'ucup', 'adit', 'rey', 'budi', 'mawar'].indexOf(n) * 1.3);
    if (t < 142.3) { if (t > 136.5) lookAtPoint(C, tree, 0.55); else lookAtPoint(C, tree, 0.3); } }
  // 134.2-142: nobody on screen before they walk in (they are placed far at the right edge until their start): hide the ones that have not started
  for (const n of Object.keys(CCAST)) if (t < ARR[n][0] - 0.01) CCAST[n].root.visible = CCAST[n].blob.visible = false;
  const who = { ADIT: adit, REYHAN: rey, BUDI: budi, SATRIA: sat, MAWAR: mawar, UCUP: ucup }[spkAt(t + 0.02)];
  // ---- 142.3-145: Satria compares the map with the tree ("persis sama"); a 2D insert of the map pops in
  if (t >= 142.3 && t < 145.2) { holdMap(sat, t, { show: true }); hand(sat, 'R_', at(sat, 'Spine02', 0.28, -0.3, 0.0), { n: V3(0, 0, 1) }); hand(sat, 'L_', at(sat, 'Spine02', 0.28, 0.3, 0.0), { n: V3(0, 0, 1) }); lookAtPoint(sat, tree, 0.5 * (0.5 + 0.5 * Math.sin(t * 3))); }
  if (MAPCANVAS && t > 142.35 && t < 144.6) overlay(() => insertCard(MAPCANVAS, t, 142.4, 144.5, { cy: 0.2, w: 0.36, rot: -0.04 }));
  // ---- 145.1-154: Adit shows the X (points at the ground), Reyhan dreams of gold bars, then money (arms up, rubs hands)
  if (t >= 145.2 && t < 154.3) { holdMap(adit, t, { show: false }); hand(adit, 'L_', at(adit, 'Spine02', 0.3, 0.28, -0.05), { n: V3(0, 0, 1) }); const pt = pulse(146.0, 148.2, t); if (pt > 0.01) pointAt(adit, 'R_', V3(DP.x, 0.05, DP.z)); else hand(adit, 'R_', at(adit, 'Spine02', 0.3, -0.28, -0.05), { n: V3(0, 0, 1) });
    const dm = pulse(148.9, 151.6, t); if (dm > 0.01) { hand(rey, 'R_', at(rey, 'Hip', 0.2, -0.35, 0.55 * dm + 0.1 * Math.sin(t * 8) * dm)); hand(rey, 'L_', at(rey, 'Hip', 0.2, 0.35, 0.55 * dm + 0.1 * Math.cos(t * 8) * dm)); leanSpine(rey, basis(rey).f, -0.1 * dm); }
    const mo = pulse(152.2, 154.0, t); if (mo > 0.01) rubHands(rey, t); }
  // ---- 154.4-162.5: Mawar keeps away from the soil (hand on hip, one foot lifted, disgusted), Satria answers dryly
  { const mw = pulse(154.6, 159.4, t); if (mw > 0.01) { tiltHead(mawar, 0.12 * mw, 0, 0); hand(mawar, 'R_', at(mawar, 'Hip', 0.0, -0.2, 0.05)); hand(mawar, 'L_', at(mawar, 'Hip', 0.12, 0.2, -0.02)); }
    const sh = pulse(159.8, 162.2, t); if (sh > 0.01) { shrug(sat, 0.8 * sh); tiltHead(sat, 0.1 * sh, 0, 0); } }
  // ---- shovels: lie at the right until 162.6; Ucup takes one at 163 (Satria 164.6, Reyhan 166.4 holds the cangkul on his shoulder); digging 164.6-182
  const rest = [DP.clone().add(V3(3.1, 0, -0.9)), DP.clone().add(V3(3.5, 0, -0.6)), DP.clone().add(V3(3.8, 0, -1.0))]; SHOVELS.forEach((S, i) => { const q = rest[i]; q.y = gYb(q.x, q.z); S.group.visible = false; });
  const digOn = t < 181.6;
  const have = [t >= 162.8, t >= 164.4, t >= 166.3 && t < 172.6];
  SHOVELS.forEach((S, i) => { if (!have[i]) { S.group.visible = t < 183 || i === 2; shovelPose(S.group, rest[i], V3(0.3 * (i - 1), 1, 0.25), i); } });
  if (t < 162.8 || t >= 186.5) SHOVELS.forEach((S, i) => { S.group.visible = t < 162.8; });
  const depth = SITE ? u : 0;
  if (have[0]) { if (t < 164.5) { shovelPose(SHOVELS[0].group, clrPos('ucup').add(V3(0.2, 0, 0.1)), V3(-0.15, 1, 0.1), 0.3); hand(ucup, 'R_', SHOVELS[0].group.localToWorld(SHOVELS[0].palmA.clone()), { n: V3(0, 1, 0) }); hand(ucup, 'L_', SHOVELS[0].group.localToWorld(SHOVELS[0].palmB.clone()), { n: V3(0, 1, 0) }); const jump = pulse(163.0, 164.1, t); ucup.root.position.y += 0.08 * jump * Math.abs(Math.sin((t - 163) * 6)); ucup.root.updateMatrixWorld(true); } else if (digOn) dig(ucup, SHOVELS[0], t, 0.0, depth); else stuck(ucup, SHOVELS[0]); }
  if (have[1]) { if (digOn) dig(sat, SHOVELS[1], t, 0.45, depth); else stuck(sat, SHOVELS[1]); }
  if (t >= 166.3 && t < 176.4) { const rr = SHOVELS[2]; shovelPose(rr.group, clrPos('rey').add(V3(0.3, 0, 0.1)), V3(0.25, 1, 0.1), -0.4); const ps = pulse(166.6, 169.6, t); hand(rey, 'R_', rr.group.localToWorld(rr.palmA.clone()), { n: V3(0, 1, 0) }); hand(rey, 'L_', at(rey, 'Hip', 0.2, 0.3, 0.1 + 0.3 * ps)); leanSpine(rey, basis(rey).f, -0.08 * ps); }
  if (t >= 176.4) { SHOVELS[2].group.visible = true; if (digOn) dig(rey, SHOVELS[2], t, 0.2, depth); else stuck(rey, SHOVELS[2]); }
  // Adit's lecture (169.9-173.2): miming a stroke with both hands, then pushes his glasses; Mawar stays out
  { const lc = pulse(169.9, 173.2, t); if (lc > 0.01) { hand(adit, 'R_', at(adit, 'Hip', 0.35, -0.2, 0.55 + 0.2 * Math.sin((t - 169.9) * 3) * lc)); hand(adit, 'L_', at(adit, 'Hip', 0.3, 0.15, 0.35)); tiltHead(adit, 0, -0.1 * lc, 0); }
    const st = pulse(173.4, 175.8, t); if (st > 0.01) { armsCrossed(rey); }
    const gl = pulse(174.2, 175.6, t); if (gl > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(at(adit, 'Hip', 0.3, -0.1, 0.4), 1 - gl)); }
  // ---- 176.4-186: dig on, the pipe shows, Budi's shout, everybody gathers round the pipe: heads down, then Reyhan slumps
  if (t >= 181.5) { for (const n of ['adit', 'budi', 'mawar']) { if (n === 'mawar') continue; const C = CCAST[n]; lookAtPoint(C, DP.clone().add(V3(0, -0.4, 0)), 0.7 * ss(181.5, 182.4, t)); } }
  const bd = pulse(181.7, 182.9, t); if (bd > 0.01) { hand(budi, 'R_', DP.clone().add(V3(-0.3, 0.15 + 0.15 * Math.sin(t * 9) * bd, 0.3)).lerp(at(budi, 'Hip', 0.3, -0.2, 0.3), 1 - bd)); }
  const sl = ss(183.1, 184.6, t); if (sl > 0.01) { shrug(rey, 0.8 * sl); tiltHead(rey, 0.15 * sl, 0.18 * sl, 0); }
  // gaze at the speaker (only when nobody is busy digging/looking down)
  if (t >= 145.2 && t < 181.5) for (const n of ['sat', 'ucup', 'adit', 'rey', 'budi', 'mawar']) { const C = CCAST[n]; if (t > 164.6 && (n === 'sat' || n === 'ucup')) { lookAtPoint(C, DP.clone().add(V3(0, -0.2, 0)), 0.55); continue; } if (who && who !== C) lookAtPoint(C, headOf(who), 0.55); else lookAtPoint(C, cam.position, 0.3); }
  // ---- faces
  const px = (a, b) => t >= a && t < b;
  face(sat, t, { expr: t < 142.3 ? 'excited' : t < 145.2 ? 'excited' : t < 154 ? 'happy' : t < 162.6 ? 'annoyed' : t < 176 ? 'determined' : 'excited' });
  face(ucup, t, { expr: t < 142 ? 'senang' : t < 163 ? 'senang' : t < 176 ? 'sokkeren' : t < 182 ? 'senang' : 'kaget' });
  face(adit, t, { mouth: t > 145 && t < 148.2 ? 'smile' : t > 169 && t < 173.3 ? 'smile' : 'flat', brows: px(169.9, 173.3) ? 'up' : undefined });
  face(rey, t, { mouth: t > 148.3 && t < 154.2 ? 'smile' : t > 166.3 && t < 169.7 ? 'smile' : t > 183 ? 'sad' : 'smile', brows: t > 148.3 && t < 154 ? 'up' : t > 183 ? 'sad' : undefined });
  face(budi, t, { mouth: px(181.7, 183) ? 'open' : 'flat' });
  face(mawar, t, { expr: t < 145 ? 'surprised' : t < 154.4 ? 'cuek' : t < 162.6 ? 'disgusted' : t < 176 ? 'bored' : 'tired' });
}
