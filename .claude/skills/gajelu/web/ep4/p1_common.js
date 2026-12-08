// ================= v2 CINEMA (animator, 2 Des; Irav items 16-19): speaker close-ups, facing pairs, inserts, WhatsApp =================
// cu(S, C, t0, t1, o) = keys of a slow push-in close-up on C (shoulders-up lens ~85 mm look: vertical fov 28); hf = frame height at the subject (m), fy = where the face sits from the top of the frame (0..1)
// the camera sits in FRONT of the subject (its facing direction, rotated by `ang` for a 3/4 view; the sign is chosen toward `pref`), so the face is always visible; hat tops are never cropped (HTOP).
const CIN_FACE = 0.09, lerpN = (a, b, u) => a + (b - a) * u, CINC = new Map();
const HAIR = new Set([ucup, budi, adit]);
const FACEOFF = new Map([[sat, 0.10], [ucup, 0.03], [rey, 0.08], [adit, 0.10], [budi, 0.03], [mawar, 0.06], [amba, 0.10]]);      // face centre above the Head bone (measured from FACES x scale)
const HTOP = new Map(CAST.map((C) => { C.root.updateMatrixWorld(true); return [C, new THREE.Box3().setFromObject(C.root).max.y - wpos(C, 'Head').y]; }));
const NMC = () => ({ SATRIA: sat, UCUP: ucup, REYHAN: rey, ADIT: adit, BUDI: budi, MAWAR: mawar, 'PEMILIK RUMAH': amba });
const HQ0 = new Map(CAST.map((C) => { C.root.updateMatrixWorld(true); return [C, B(C, 'Head').getWorldQuaternion(new THREE.Quaternion()).invert()]; }));        // rest orientation of each Head bone (the face looks +z at rest)
const _hq = new THREE.Quaternion();
function headFace(D) { B(D, 'Head').getWorldQuaternion(_hq); const v = V3(0, 0, 1).applyQuaternion(_hq.multiply(HQ0.get(D))); v.y = 0; return v.lengthSq() < 1e-6 ? basis(D).f.clone() : v.normalize(); }      // where the FACE points now (head turn included)
function cinSamp(S, t, C) {            // head position + facing of C at time t (+ everybody else on stage), by posing the scene itself (deterministic, cached)
  const tt = Math.min(Math.max(t, S.t0), S.t1 - 0.02), key = S.id + '|' + tt.toFixed(2); let all = CINC.get(key);
  if (!all) { const n = OVER.length, st = { ...STATE }; hideAll(); for (const f of RESETS) f(); S.perform(tt, null); OVER.length = n; Object.assign(STATE, st); scene.updateMatrixWorld(true); all = new Map();
    for (const D of CAST) if (D.root.visible) all.set(D, { h: headOf(D).clone(), f: basis(D).f.clone(), fh: headFace(D), p: D.root.position.clone(), chest: wpos(D, 'Spine02'), hands: [wpos(D, 'L_Palm'), wpos(D, 'R_Palm'), wpos(D, 'L_Forearm'), wpos(D, 'R_Forearm')] }); CINC.set(key, all); }
  const r = all.get(C) || { h: headOf(C).clone(), f: basis(C).f.clone(), fh: headFace(C), p: C.root.position.clone(), chest: wpos(C, 'Spine02') }; return { ...r, others: [...all.entries()].filter(([D]) => D !== C).map(([, v]) => v) }; }
let OBSL = null; const RCN = new THREE.Raycaster();
function obsNear(c, R = 11) { if (!OBSL) { OBSL = []; const skip = new Set(); for (const C of CAST) { C.root.traverse((o) => skip.add(o)); skip.add(C.blob); } PROPS.forEach((m) => m.traverse((o) => skip.add(o))); STAGE_PROPS.forEach((m) => m && m.traverse((o) => skip.add(o))); scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || o.isSprite || skip.has(o) || !o.geometry || (o.material && o.material.side === THREE.BackSide) || (o.material && o.material.transparent && o.material.opacity < 0.6)) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const bs = o.geometry.boundingSphere, sc = Math.max(o.matrixWorld.getMaxScaleOnAxis(), 1e-3); if (bs.radius * sc > 25) return; OBSL.push({ o, c: bs.center.clone().applyMatrix4(o.matrixWorld), r: bs.radius * sc }); }); }
  return OBSL.filter((e) => e.c.distanceTo(c) < R + e.r).map((e) => e.o); }
const visO = (o) => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
const DIR6 = [V3(1, 0, 0), V3(-1, 0, 0), V3(0, 1, 0), V3(0, -1, 0), V3(0, 0, 1), V3(0, 0, -1)];
function lensTight(c, list) { for (const d of DIR6) { RCN.set(c, d); RCN.far = 0.45; for (const h of RCN.intersectObjects(list, false)) if (visO(h.object)) return true; } return false; }       // camera too close to a wall/prop
function lensBlocked(c, fc, list) { const d = fc.clone().sub(c), L = d.length(); RCN.set(c, d.normalize()); RCN.far = L - 0.25; for (const h of RCN.intersectObjects(list, false)) if (visO(h.object)) return true; return false; }
const segDist = (a, b, p) => { const ab = b.clone().sub(a), u = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq())); return a.clone().addScaledVector(ab, u).distanceTo(p); };
function cu(S, C, t0, t1, o = {}) {
  const { hf0 = 1.8, hf1 = hf0 * 0.88, fov = 28, ang = 0.5, dy = (C === sat || C === amba ? -0.12 : C === ucup ? -0.2 : C === budi ? -0.05 : -0.03), fy = 0.36, move = false, pref = V3(0, 0, 1), yaw = null, off = null, chest = false, flip = false, noTop = false } = o;
  const n = move ? Math.max(2, Math.round((t1 - t0) / 2.0)) : 2, tan = Math.tan(fov * Math.PI / 360), samples = [];
  for (let i = 0; i <= n; i++) { const u = i / n, t = t0 + (t1 - t0) * u, r = cinSamp(S, t, C), hf = lerpN(hf0, hf1, u), fyy = chest ? r.chest.y : r.h.y + (FACEOFF.get(C) ?? CIN_FACE) + (off ? off.y : 0);
    samples.push({ t, r, hf, fyy, f0: yaw === null ? (r.fh || r.f).clone() : V3(Math.sin(yaw), 0, Math.cos(yaw)), fc: V3(r.h.x + (off ? off.x : 0), fyy, r.h.z + (off ? off.z : 0)), dist: (move ? hf : Math.max(hf0, hf1)) / (2 * tan) }); }
  // the camera sits in front of the subject at `ang` (3/4 view); the side is chosen toward `pref`, and the angle is widened until no other character blocks the lens (over-the-shoulder at most)
  const cands = []; for (const k of [1, 1.35, 0.7, 1.75, 2.2, 0.45]) { const a = ang * k; if (a > (HAIR.has(C) ? 0.62 : 1.25)) continue; const sgn = [1, -1]; sgn.sort((x, y) => { const dx = samples[0].f0.clone().applyAxisAngle(upV, x * a).dot(pref), dy_ = samples[0].f0.clone().applyAxisAngle(upV, y * a).dot(pref); return (dy_ - dx) * (flip ? -1 : 1); }); for (const sg of sgn) cands.push(sg * a); }
  const camAt = (sm, a, dyy) => { const d = sm.f0.clone().applyAxisAngle(upV, a); return V3(sm.fc.x + d.x * sm.dist, sm.fyy + dyy, sm.fc.z + d.z * sm.dist); };
  const clear = (a, dyy, noOthers = false) => { let m = 9; for (const sm of samples) { const c = camAt(sm, a, dyy), near = obsNear(sm.fc); if (lensTight(c, near)) return -1; const dirv = sm.fc.clone().sub(c).setY(0).normalize(), rt = V3().crossVectors(upV, dirv).normalize(), hw = sm.hf * 0.5625 * 0.5, hh = sm.hf * 0.5;
      for (const [ux, uy] of [[0, 0], [-1, 0], [1, 0], [-1, 0.6], [1, 0.6], [0, 0.6], [0, -0.25]]) { const tp = sm.fc.clone().addScaledVector(rt, ux * hw).add(V3(0, uy * hh, 0)); if (lensBlocked(c, tp, near)) return -1; }      // nothing of the set stands inside the frame between the lens and the subject
      if (!noOthers) for (const q of sm.r.others) for (const pt of [q.h, q.chest, ...(q.hands || [])]) { const d = segDist(c, sm.fc, pt) - (pt === q.h ? 0.45 : pt === q.chest ? 0.34 : 0.22); m = Math.min(m, d); const dc = c.distanceTo(pt) - 0.8; m = Math.min(m, dc); } } return m; };
  let best = cands[0], bdy = dy, bm = -9; search: for (const dyy of [dy, dy + 0.3, dy + 0.6]) for (const a of cands) { const m = clear(a, dyy); if (m > 0.02) { best = a; bdy = dyy; bm = m; break search; } if (m > bm) { bm = m; best = a; bdy = dyy; } }
  if (bm <= 0.02 && (HAIR.has(C) || PART !== 1)) { const clr2 = (a, dyy) => { let m = 9; for (const sm of samples) { const c = camAt(sm, a, dyy), near = obsNear(sm.fc); if (lensTight(c, near)) return -1; for (const [ux, uy] of [[0, 0], [-1, 0.3], [1, 0.3]]) { const tp = sm.fc.clone().add(V3(0, uy * sm.hf * 0.5, 0)); if (lensBlocked(c, tp, near)) return -1; }
      for (const q of sm.r.others) for (const pt of [q.h, q.chest, ...(q.hands || [])]) m = Math.min(m, segDist(c, sm.fc, pt) - (pt === q.h ? 0.28 : pt === q.chest ? 0.2 : 0.16)); } return m; };
    let bb = -9; for (const dyy of [dy, dy + 0.15, dy + 0.3]) for (const a of cands) { const m = clr2(a, dyy); if (m > 0.02) { best = a; bdy = dyy; bm = m; bb = 1; break; } } if (bb < 0) bm = -1; }       // hair hides the face from the side: accept an over-the-shoulder with the other character's edge in the foreground (never over the face)
  if (bm <= 0.02 && PART !== 1) {      // Part 2 (forest, bamboo, tight clearing): nothing clear at the first distance -> a longer lens (same framing, narrower fov), then take the first clear view
    const d0 = samples.map((sm) => sm.dist); search2: for (const kd of [1.35, 1.7, 2.1]) { samples.forEach((sm, i) => { sm.dist = d0[i] * kd; }); for (const dyy of [dy, dy + 0.3]) for (const a of cands) { const m = clear(a, dyy); if (m > 0.02) { best = a; bdy = dyy; bm = m; break search2; } if (m > bm) { bm = m; best = a; bdy = dyy; } } }
    if (bm <= 0.02) samples.forEach((sm, i) => { sm.dist = d0[i]; }); }
  const bs = samples[1];        // a static shot keeps ONE lens position (the middle of the shot); only the slow zoom changes
  const ks = samples.filter((sm, i) => move || i !== 1).map((sm0) => { const sm = move ? sm0 : { ...bs, hf: sm0.hf, t: sm0.t }, c = camAt(sm, best, bdy), hm = move ? sm.hf : Math.min(hf0, hf1), fyE = noTop ? fy : Math.max(fy, (HTOP.get(C) + 0.07 - (FACEOFF.get(C) ?? CIN_FACE)) / hm), hT = move ? sm.hf : Math.sqrt(hf0 * hf1);
    const fv = move ? fov : 2 * Math.atan(sm.hf / (2 * sm.dist)) * 180 / Math.PI;                       // static lens position, the push-in is a slow zoom (K: push-in is a zoom 118/397; no parallax, no tilt)
    return { t: sm.t, pos: c.toArray(), tgt: [sm.fc.x, sm.fyy - (0.5 - fyE) * hT, sm.fc.z], fov: fv, ease: move ? 'flow' : 'inout' }; });
  cu.log = cu.log || []; cu.log.push({ id: S.id, who: C.name, t0, t1, ang: +best.toFixed(2), dy: +bdy.toFixed(2), clear: +bm.toFixed(2) });
  return ks; }
Object.assign(globalThis, { obsNear, lensTight, lensBlocked });
globalThis.cu = cu; globalThis.GROUNDS = (x, z) => gYs(x, z); globalThis.GROUNDB = (x, z) => gYb(x, z); globalThis.cinSamp = cinSamp; globalThis.WA4_WIN_ = () => WA4_WIN;
// segment helpers: who = 'sat' | 'ucup' | ... ; DOF is shallow in close-ups (dof/maxblur are read by camera())
const CINW = { sat, ucup, rey, adit, budi, mawar, amba };
// accents on emphatic words (gjcam jolt, K measures 2.4/min): startle, shouts, the punchline gets a snap-zoom
const SNAPT = 133.36, JOLTS = [16.32, 28.3, 38.2, 115.2, 122.38, SNAPT, 142.3, 181.66];
const JOLTS_ = () => (PART === 1 ? JOLTS : (globalThis.P2JOLT || [])), SNAPT_ = () => (PART === 1 ? SNAPT : (globalThis.P2SNAP || [])), ACC_ = (t0, t1) => [...JOLTS_().filter((j) => j > t0 + 0.05 && j < t1 - 0.25).map((j) => GC.jolt({ t0: j, zoom: 1.055, f: 2, k: 7 })), ...SNAPT_().filter((j) => j > t0 + 0.05 && j < t1 - 0.25).map((j) => GC.snapZoom({ t0: j, dur: 0.44, to: 1.2, ease: 'sineInOut' }))];
const CU = (who, t0, t1, o0 = {}) => { const k = who === 'sat' && !o0.chest ? 1.12 : 1, o = { ...o0, hf0: (o0.hf0 ?? 1.5) * k, hf1: o0.hf1 !== undefined ? o0.hf1 * k : undefined }; return ({ kind: o.chest ? 'ins' : 'cu', t0, t1, fx: PART === 1 ? JOLTS.filter((j) => j > t0 + 0.05 && j < t1 - 0.25).map((j) => (j === SNAPT ? GC.snapZoom({ t0: j, dur: 0.44, to: 1.2, ease: 'sineInOut' }) : GC.jolt({ t0: j, zoom: 1.055, f: 2, k: 7 }))) : ACC_(t0, t1), keys: () => cu(sceneAt(t0 + 0.01), CINW[who], t0, t1, o), dof: o.dof ?? 0.0055, maxblur: o.maxblur ?? 0.0105, focusOn: 'tgt'  }); };
// insert / wide with explicit points: INS(t0,t1,[pos0,tgt0,fov0],[pos1,tgt1,fov1]) (vectors or arrays)
const INS = (t0, t1, a, b = a, o = {}) => ({ kind: 'ins', t0, t1, keys: [K(t0, a[0], a[1], a[2] ?? 28, 'inout'), K(t1, a[0], a[1], (b[2] ?? a[2] ?? 28) * 0.93, 'inout')], dof: o.dof ?? 0.004, maxblur: o.maxblur ?? 0.008 });
// ---- who talks to whom (data: audio4/partN_spk.json): the addressee of a line = previous speaker (<=1.2 s) else next speaker; everybody else listens to the speaker ----
function dlgSpan(j) { const s = SPK[j]; if (!s || s[2] === 'NARASI') return null; const p = SPK[j - 1], n = SPK[j + 1]; let lis = null;
  if (p && p[2] !== 'NARASI' && p[2] !== s[2] && s[0] - p[1] < 1.2) lis = p[2]; else if (n && n[2] !== 'NARASI' && n[2] !== s[2] && n[0] - s[1] < 1.2) lis = n[2];
  return { spk: s[2], lis }; }
function cinYaw(name, j, posOf, base, bias) { const d = dlgSpan(j); if (!d) return base; let tgt = null;
  if (d.spk === name) tgt = d.lis; else if (d.lis === name) tgt = d.spk; else tgt = d.spk;                   // speaker -> addressee, addressee -> speaker, bystanders -> speaker
  if (!tgt || tgt === name) return base; const a = posOf(name), b = posOf(tgt); if (!a || !b) return base; return lerpYaw(yawFrom(a, b), base, name === 'BUDI' || name === 'UCUP' ? Math.max(bias, 0.8) : bias); }       // hair hides Budi's / Ucup's face from the side: they stay mostly frontal
// body yaw of `name` at time t: faces the other person of the current line (body + head), blended back toward `base` (the camera side) by `bias`; changes smoothly around each line start
function orientAt(name, t, posOf, base, bias = 0.2) { let j = 0; while (j + 1 < SPK.length && SPK[j + 1][0] - 0.25 <= t) j++;
  const k = ss(SPK[j][0] - 0.25, SPK[j][0] + 0.3, t), y1 = cinYaw(name, j, posOf, base, bias), y0 = j > 0 ? cinYaw(name, j - 1, posOf, base, bias) : base; return lerpYaw(y0, y1, k); }
globalThis.UPRIGHT_LOOK = true; const upright = (C) => leanSpine(C, V3(1, 0, 0), 0); globalThis.upright = upright;      // upright(C): Spine01->Spine02 exactly vertical (removes the clip's own 5-9 deg slouch); call right after play(), before the hands      // Irav 3 Des butir 20: gaze = head yaw only (gjinteract lookAtPoint), body turns by yaw, never by lean/tilt
// torso YAW toward a world point while the legs keep walking (upright: only rotation about the vertical axis). Difference < ~40 deg: head only (no twist); > ~55 deg: the whole upper body turns to full (smooth ramp). Call BEFORE lookAtPoint (the head sits on the twisted chest).
function twistTo(C, p, k = 1, max = 0.7) { const { f } = basis(C), d = p.clone().sub(wpos(C, 'Hip')).setY(0).normalize(); let a = Math.atan2(d.x, d.z) - Math.atan2(f.x, f.z); a = Math.atan2(Math.sin(a), Math.cos(a)); a = Math.max(-1.3, Math.min(1.3, a)) * ss(0.7, 0.95, Math.abs(a)) * k;
  rotWorld(B(C, 'Spine01'), upV, a * 0.5); rotWorld(B(C, 'Spine02'), upV, a * 0.5); }

// during a line the speaker and the addressee twist their torso toward each other (walking scenes: the legs keep going); `who` = map NAME -> character
function dlgNow(t) { let j = 0; while (j + 1 < SPK.length && SPK[j + 1][0] - 0.05 <= t) j++; return dlgSpan(j); }
function twistPairs(t, who, k = 1) { let j = 0; while (j + 1 < SPK.length && SPK[j + 1][0] - 0.2 <= t) j++; const d = dlgSpan(j), s = SPK[j]; if (!d || !d.lis) return; const w = k * ss(s[0] - 0.2, s[0] + 0.4, t) * (1 - ss(s[1] - 0.2, s[1] + 0.1, t)), A = who[d.spk], Bc = who[d.lis]; if (!A || !Bc || w < 0.01) return;
  A.root.updateMatrixWorld(true); twistTo(A, headOf(Bc), w); twistTo(Bc, headOf(A), w * 0.8); }

// ================= P1 common: the living room (S1-S3, 0-38.9 s) is ONE continuous choreography, living(t) poses Satria + Ucup + bottle + map for any t =================
// Irav (2 Des): no gudang. Satria is already at home, puzzled, lifts the bottle with the map and looks at it, then opens it. Ucup is in the frame from the first second (on a stool, bored),
// walks over while the map is on the table, and is at Satria's side at 14.1 ("Kak, itu apa, Kak?").
// Coordinates: living room local (x -3.5..3.5, z -2.5..2.5, camera side +z). Satria stands BEHIND the table (z = -0.62) facing +z (the lens); +x = his left = the right of the frame.
const hand = (C, P, target, o = {}) => reachPalm(C, P, target, { stretch: true, ...o }); globalThis.hand = hand;
const handMap = (C, P, target, o = {}) => { const e = hand(C, P, target, o); setHand(C, P, 'pinch', 1); return e; };      // tangan menjepit tepi peta/kertas: ibu jari + telunjuk, jari lain menekuk (3 Des) globalThis.gripCurl = gripCurl;
const ML_ = MAPH.info.length, MW_ = MAPH.info.width;
const LIV = { T: LVT.table, top: LVT.top, bt: LVT.bottle.clone(), mc: LVT.mapAnchor.clone().add(V3(0, 0.003, -ML_ / 2)), anchor: LVT.mapAnchor.clone(), cork: LVT.bottle.clone().add(V3(0, 0, 0.3)),
  uStart: LVT.stool.clone().setY(0), uHome: LVW(0.5, 0, -0.5), uYaw: -0.85, satYaw: 0, satTurn: 1.0 };      // v2: after 14 s Satria (yaw +1.3 = toward +x) and Ucup (yaw -1.3 = toward -x) stand FACE TO FACE, both 3/4 to the lens
LIV.walk = [LIV.uStart, LVW(-2.45, 0, 0.95), LVW(0.5, 0, 1.0), LVW(0.5, 0, 0.2), LIV.uHome];
const satYawAt = (t) => lerpYaw(LIV.satYaw, LIV.satTurn, ss(13.0, 14.3, t));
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
const LVMV = LV.group.children.filter((c) => c.type === 'Group' && c.children.length > 1 && c.position.x < -2.3 && c.position.z > 1.2).map((o) => ({ o, z: o.position.z }));      // fan + plant stand in the camera's way: after the map scene they stand in the back corner
function living(t, o = {}) {
  const noTbl = (t >= 23.3 && t < 24.75) || (t >= 37.95 && t < 39.0); LVD.table.group.visible = !noTbl;       // two one-second Ucup close-ups from the table side: the table is out of the way (Satria is not in frame)
  for (const m of LVMV) m.o.position.z = t >= 11.5 ? -1.95 : m.z;
  const sp = LVT.satria.clone();
  // ---- Satria: startle (15.9), small lean-back; steps in place otherwise
  const startle = pulse(15.86, 16.5, t) * (1 - ss(16.2, 16.6, t)) + 0; const back = 0.14 * (ss(15.86, 16.05, t) - ss(16.5, 17.2, t));
  const sy = satYawAt(t); place(sat, sp.clone().addScaledVector(V3(Math.sin(sy), 0, Math.cos(sy)), -back), sy); play(sat, 'standing_relax', t * 0.8); upright(sat);
  const f = basis(sat).f;
  // bottle (art director's buildBottleMap) and hands
  const held = at(sat, 'Head', 0.34, -0.12, -0.14 + 0.025 * Math.sin(t * 1.3));      // right palm while he looks at the bottle
  const lower = ss(2.6, 3.45, t), base = held.clone().add(V3(0, -0.2, 0)).lerp(LIV.bt, lower);
  const cu = t < 5.4 ? 0.5 * ss(4.0, 5.3, t) : 0.5 + 0.5 * ss(5.5, 6.0, t);
  BB.group.visible = t < 13.5; BB.group.position.copy(base); BB.group.rotation.set(0, -PI / 2 * lower, 0); BB.setCork(cu); BB.setScrollOut(ss(5.95, 6.9, t)); BB.group.updateMatrixWorld(true);
  const corkW = BB.cork.getWorldPosition(V3()); mapPose(t); if (noTbl) MAPG.visible = false; MAPG.updateMatrixWorld(true);
  const coilW = MAPG.localToWorld(BB.map.coilCenter()), tmp = 0;
  const unrolled = ss(7.7, 10.0, t);
  const work = ss(2.6, 3.4, t) * (1 - ss(10.8, 11.6, t)); leanSpine(sat, f, 0.12 * work);        // v3: lean FIRST, then the hands reach (the lean used to drag the palms off the cork)
  let rT, lT;
  if (t < 3.45) { rT = held.clone().add(V3(0, 0.0, 0)); lT = base.clone().add(V3(0.1, 0.06, 0)); }
  else if (t < 6.0) { rT = t < 5.5 ? corkW.clone().add(V3(0, 0.035, 0)) : corkW.clone().add(V3(0, 0.05, 0)); lT = base.clone().add(V3(0.0, 0.24, -0.08)); }
  else if (t < 7.0) { rT = coilW.clone().add(V3(0, 0.03, 0)); lT = base.clone().add(V3(0.0, 0.24, -0.08)); }
  else if (t < 10.0) { rT = coilW.clone().add(V3(0, 0.03, 0.01)); lT = LIV.mc.clone().add(V3(0.12, 0.03, 0.08)); }
  else { const k = ss(10.0, 10.8, t), flatR = LIV.anchor.clone().add(V3(-MW_ * 0.38, 0.03, -ML_ * 0.92)), flatL = LIV.anchor.clone().add(V3(MW_ * 0.38, 0.03, -ML_ * 0.92));
    rT = coilW.clone().add(V3(0, 0.03, 0.01)).lerp(flatR, k); lT = LIV.mc.clone().add(V3(0.12, 0.03, 0.08)).lerp(flatL, k); }
  const R0 = LIV.anchor.clone().add(V3(-0.22, 0.03, -ML_ * 0.9)), L0 = LIV.anchor.clone().add(V3(0.22, 0.03, -ML_ * 0.9));
  { const rest = ss(13.4, 14.2, t); R0.lerp(at(sat, 'Hip', 0.12, -0.3, 0.14), rest); L0.lerp(at(sat, 'Hip', 0.12, 0.3, 0.14), rest); }       // v3: once he turns to Ucup his hands rest at his sides (the stretched arms across the table blocked the lens)
  if (t < 11.2) { const grip = t > 3.45 && t < 7.0, nR = grip ? V3(0, -1, 0) : V3(0, 1, 0), bottleHold = t > 3.45 && t < 6.9;      // v3: the right palm comes DOWN onto the cork (fingers wrap round it), the left palm holds the bottle neck from the side
    if (bottleHold) lT = base.clone().add(V3(0.062, 0.2, -0.01));
    hand(sat, 'R_', grip && t < 6.0 ? corkW.clone().add(V3(0, 0.03, 0)) : rT, { n: nR }); hand(sat, 'L_', lT, { n: bottleHold ? V3(-1, 0, 0) : V3(0, 1, 0) }); gripCurl(sat, 'R_', grip ? 0.95 : 0.1); if (bottleHold) gripCurl(sat, 'L_', 0.8); }
  else { hand(sat, 'R_', R0, { n: V3(0, 1, 0) }); hand(sat, 'L_', L0, { n: V3(0, 1, 0) }); }
  // ---- gestures after the map is open (S2/S3 dialogue): tap the map, point, sweep outward, ask Ucup
  if (t >= 19.9) { const tap = pulse(20.3, 22.8, t), pt = pulse(24.7, 27.0, t), sweep = pulse(26.6, 28.2, t), ask = pulse(29.75, 32.0, t), nod = pulse(35.5, 37.5, t);
    const tapT = LIV.mc.clone().add(V3(0.03, 0.03 + 0.07 * Math.abs(Math.sin((t - 20.3) * 5.5)), 0.04)), ptT = LIV.mc.clone().add(V3(0.0, 0.12, 0.16));
    if (tap > 0.01) hand(sat, 'R_', R0.clone().lerp(tapT, tap), { n: V3(0, 1, 0) }); if (pt > 0.01) hand(sat, 'R_', R0.clone().lerp(ptT, pt), { n: V3(0, 1, 0) });
    if (sweep > 0.01) hand(sat, 'L_', L0.clone().lerp(at(sat, 'Hip', 0.55, 0.62, 0.55), sweep));
    if (ask > 0.01) hand(sat, 'L_', L0.clone().lerp(at(sat, 'Hip', 0.45, 0.32, 0.42), ask), { n: V3(0, 1, 0) });
    if (nod > 0.01) tiltHead(sat, 0, 0.1 * Math.sin((t - 35.5) * 7) * nod, 0); }
  // head: looks at the bottle, then at what the hands do, then at the map; startle turns to Ucup
  const lookTgt = t < 3.4 ? base.clone().add(V3(0, 0.3, 0)) : t < 6 ? corkW : LIV.mc;
  if (t < 13.4) lookAtPoint(sat, lookTgt, 0.75);
  else if (t < 14.1) lookAtPoint(sat, lookTgt.clone().lerp(headOf(ucup), ss(13.4, 14.0, t)), 0.75);
  else if ((t >= 20.5 && t < 21.9) || (t >= 24.7 && t < 27.5)) lookAtPoint(sat, LIV.mc, 0.7);
  else lookAtPoint(sat, headOf(ucup).add(V3(0, 0.16, 0)), 0.7);
  const puzzled = pulse(0.3, 2.4, t); if (puzzled > 0.01) tiltHead(sat, 0.14 * puzzled, 0.04, 0);
  const expr = t < 2.6 ? 'confused' : t < 6.0 ? 'thinking' : t < 13.8 ? (t > 9.4 ? 'excited' : 'surprised') : t < 15.86 ? 'neutral' : t < 16.8 ? 'surprised' : t < 17.9 ? 'annoyed' : t < 19.9 ? 'neutral' : t < 23.4 ? 'smug' : t < 29.7 ? 'excited' : t < 32.1 ? 'thinking' : t < 35.5 ? 'smug' : 'happy';
  face(sat, t, { expr, seed: 0.3 });
  // ---- Ucup: bored on the stool (0-10.8), walks to Satria's side (10.8-13.9), leans in to look, then reacts to every line
  const hop = (a, b, h) => (t > a && t < b ? Math.abs(Math.sin((t - a) / (b - a) * Math.PI * 2)) * h : 0);
  if (t < 10.8) { sitOn(ucup, LVT.stool, 0.3, t); const g = Math.sin(t * 0.8); lookAtPoint(ucup, V3(300 + 1.4, 1.0, -2.3), 0.3 + 0.2 * g); face(ucup, t, { expr: t > 2 && t < 4 ? 'bingung' : 'normal' }); }
  else { const w = pathWalk(ucup, LIV.walk, 10.8, 13.9, t, { yaw1: LIV.uYaw }); const hp = hop(23.5, 24.5, 0.12) + hop(28.3, 29.5, 0.16); if (hp) { ucup.root.position.y += hp; ucup.root.updateMatrixWorld(true); }
    upright(ucup);
    // (3 Des) no lean toward Satria: Ucup stands upright, his body yaw (pathWalk yaw1) + head look at Satria
    if (t >= 17.9 && t < 19.7) { const pk = pulse(18.0, 19.5, t); hand(ucup, 'R_', LIV.mc.clone().add(V3(0.0, 0.06 + 0.02 * Math.sin(t * 6), 0.0)).lerp(at(ucup, 'Hip', 0.3, -0.2, 0.3), 1 - pk), { n: V3(0, 1, 0) }); }
    if (t >= 23.5 && t < 24.6 || t >= 28.3 && t < 29.6) { const k = pulse(23.5, 24.5, t) + pulse(28.3, 29.5, t); for (const P of ['L_', 'R_']) hand(ucup, P, at(ucup, 'Head', 0.1, S_P(P) * 0.35, 0.2 * k)); }
    if (t >= 32.2 && t < 35.5) { const k = pulse(32.2, 33.2, t) * (1 - ss(35.0, 35.5, t)); if (k > 0.01) { handsOnHips(ucup); } }
    if (t >= 38.15 && t < 38.9) { const k = pulse(38.15, 38.8, t); hand(ucup, 'R_', at(ucup, 'Head', 0.08, -0.12, 0.1).lerp(at(ucup, 'Hip', 0.2, -0.2, 0.2), 1 - k)); }
    { const gl = (t >= 12.6 && t < 14.0) || (t >= 18.0 && t < 18.9) ? 1 : 0; lookAtPoint(ucup, headOf(sat).add(V3(0, 0.3, 0)).lerp(LIV.mc, gl * 0.85), 0.85); }       // v3: chin a little up so the eyes show under the fringe       // Ucup looks at Satria (the map only for a glance while he points)
    const ex = t < 14.1 ? 'curiga' : t < 15.9 ? 'bingung' : t < 17.7 ? 'malu' : t < 19.9 ? 'bingung' : t < 23.5 ? 'senang' : t < 24.6 ? 'kaget' : t < 28.3 ? 'senang' : t < 29.7 ? 'ketawa' : t < 32.1 ? 'normal' : t < 35.5 ? 'sokkeren' : 'senang'; face(ucup, t, { expr: ex }); }
  if (o.after) o.after(t);
}


// ONE grip helper for everything held in a hand (Irav 3 Des, D): the prop is placed on the palm socket EVERY frame after the arm IK (no lag), the fingers close round it (rigs with finger bones), never parented loosely in world space
function holdProp(C, P, obj, { off = V3(0, 0, 0), face = null, curl = 0.7, scale = null, pose = null, r = null } = {}) {
  const palm = wpos(C, P + 'Palm'); obj.visible = true; obj.position.copy(palm).add(off); if (face) obj.lookAt(face); if (scale) obj.scale.setScalar(scale); if (C.hands && pose) { setHand(C, P, pose, 1, { r }); return obj; } try { gripCurl(C, P, curl); } catch (e) {} return obj; }
// ================= WHATSAPP GROUP (38.96-80.0, Irav 2 Des): Satria at home (kamar tamu, on the stool) with the phone; the friends only answer in the chat =================
const WA4 = { title: 'GajeLu Gang', members: 'Satria, Budi Tubles, Reyhan WhatsApp, Adit Kalkulus, Mawar My Bini \u{1F495}\u{1F495}' };
const WA4_MSGS = [     // t = start of the line in the VO (the bubble pops up exactly there); type = [start, end] of Satria typing in the input box
  { who: 'Satria', mine: true, t: 45.26, type: [43.15, 45.2], time: '19:41', text: 'Oi, temen-temen! Gue punya sesuatu. Besok ikut gue nyari harta karun. Mau nggak?' },
  { who: 'Reyhan WhatsApp', t: 49.66, typ: 48.85, time: '19:41', text: 'Harta karun? Gue siap! Akhirnya penderitaan gue selama ini akan berakhir!' },
  { who: 'Adit Kalkulus', t: 54.82, typ: 54.0, time: '19:42', text: 'Jangan langsung percaya, bisa aja itu cuma peta biasa. Kita harus menganalisis dulu keasliannya.' },
  { who: 'Budi Tubles', t: 60.76, typ: 60.05, time: '19:42', text: 'Kalau ketemu hartanya, boleh langsung dibagi.' },
  { who: 'Satria', mine: true, t: 66.78, type: [65.1, 66.7], time: '19:43', text: 'Pokoknya besok kumpul, jangan ada yang telat.' },
  { who: 'Mawar My Bini \u{1F495}\u{1F495}', t: 69.34, typ: 68.55, time: '19:43', text: 'Aku ikut, tapi ingat ya, jangan sampai perjalanan ini bikin penampilanku berantakan.' },
];
const WA4_COL = { 'Reyhan WhatsApp': '#f2c14e', 'Adit Kalkulus': '#c3c6cc', 'Budi Tubles': '#d2a47c', 'Mawar My Bini \u{1F495}\u{1F495}': '#ff9ccf', Satria: '#8fc6ff' };
const WA4_WIN = [[42.9, 45.2], [48.8, 52.7], [53.9, 58.0], [60.0, 63.4], [64.9, 66.75], [68.5, 72.7]];       // full-frame chat windows (captions are off there: the bubbles carry the words)
NOCAP.push(...WA4_WIN);
function drawWA4(g, W, H, t, o = {}) {
  const s = W / 1080, w = 1080, h = H / s, EF = ', "Noto Color Emoji", "Apple Color Emoji"', FONT = '400 43px Arial' + EF, maxW = 650, big = o.big || 1;
  g.save(); g.clearRect(0, 0, W, H); g.scale(s, s);
  if (big !== 1) { g.translate(w / 2, h / 2); g.scale(big, big); g.translate(-w / 2, -h / 2); }
  g.fillStyle = '#0b141a'; g.fillRect(0, 0, w, h); g.globalAlpha = 0.06; g.strokeStyle = '#8fb2c0'; g.lineWidth = 3; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc((i * 197) % w, (i * 331) % h, 18 + (i % 4) * 6, 0, 6.28); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = '#1f2c34'; g.fillRect(0, 0, w, 235);
  g.fillStyle = '#fff'; g.font = '500 30px Arial'; g.textAlign = 'left'; g.textAlign = 'center'; g.fillText('19:4' + (t > 60 ? 3 : t > 52 ? 2 : 1), 540, 62); g.textAlign = 'left'; g.textAlign = 'right'; g.fillText('5G  ▮▮▮  87%', w - 50, 62);
  g.textAlign = 'left'; g.font = '600 56px Arial'; g.fillText('‹', 40, 165);
  g.fillStyle = '#2f9a6a'; g.beginPath(); g.arc(165, 150, 48, 0, 6.28); g.fill(); g.fillStyle = '#fff'; g.font = '700 40px Arial'; g.textAlign = 'center'; g.fillText('GG', 165, 164);
  g.textAlign = 'left'; g.font = '600 46px Arial'; g.fillText(WA4.title, 235, 142); g.font = '400 27px Arial' + EF; g.fillStyle = '#c9d4d9';
  let mem = WA4.members; while (g.measureText(mem).width > 700 && mem.length > 4) mem = mem.slice(0, -2); if (mem !== WA4.members) mem += '…'; g.fillText(mem, 235, 188);
  g.fillStyle = '#e9edef'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(1010, 125 + i * 22, 4.5, 0, 6.28); g.fill(); }
  // layout (incoming bubbles have an avatar + name)
  g.font = FONT; const items = []; let y = 0;
  for (const m of WA4_MSGS) { const words = m.text.split(' '), lines = []; let cur = ''; for (const wd of words) { const tt = cur ? cur + ' ' + wd : wd; if (g.measureText(tt).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur);
    g.font = '600 31px Arial' + EF; const nw = m.mine ? 0 : g.measureText(m.who).width; g.font = FONT;
    const bw = Math.max(...lines.map((l) => g.measureText(l).width), nw) + 66 + 60, bh = lines.length * 57 + (m.mine ? 66 : 112); items.push({ m, lines, bw, bh, y }); y += bh + 24; }
  const view = h - 235 - 200, vis = items.filter((it) => t >= it.m.t), last = vis[vis.length - 1], bottom = (it) => it.y + it.bh;
  let off = 0; if (last) { const k = ss(0, 0.35, t - last.m.t), prev = vis[vis.length - 2]; off = Math.max(0, bottom(prev || { y: 0, bh: 0 }) - view + 40) * (1 - k) + Math.max(0, bottom(last) - view + 40) * k; }
  g.save(); g.beginPath(); g.rect(0, 235, w, view + 200); g.clip();
  for (const it of vis) { const m = it.m, k = ss(0, 0.22, t - m.t), by = 262 + it.y - off + (1 - k) * 28, bx = m.mine ? w - 36 - it.bw : 36 + 82;
    g.globalAlpha = k; const col = WA4_COL[m.who] || '#fff';
    if (!m.mine) { g.fillStyle = col; g.globalAlpha = k * 0.9; g.beginPath(); g.arc(36 + 36, by + 40, 36, 0, 6.28); g.fill(); g.globalAlpha = k; g.fillStyle = '#1b1b22'; g.font = '700 36px Arial'; g.textAlign = 'center'; g.fillText(m.who[0], 72, by + 53); }
    g.fillStyle = m.mine ? '#005c4b' : '#202c33'; g.beginPath(); g.roundRect(bx, by, it.bw, it.bh, 28); g.fill();
    let ty = by + 58; g.textAlign = 'left';
    if (!m.mine) { g.fillStyle = col; g.font = '600 31px Arial' + EF; g.fillText(m.who, bx + 32, ty); ty += 54; }
    g.fillStyle = '#fff'; g.font = FONT; for (const l of it.lines) { g.fillText(l, bx + 32, ty); ty += 57; }
    g.fillStyle = '#9fb3bb'; g.font = '400 24px Arial'; g.textAlign = 'right'; g.fillText(m.time + (m.mine ? '  ✓✓' : ''), bx + it.bw - 22, by + it.bh - 14); g.globalAlpha = 1; }
  // "typing..." bubble of the next sender
  const nxt = items.find((it) => t < it.m.t);
  if (nxt && !nxt.m.mine && t >= nxt.m.typ) { const by = 262 + (last ? last.y + last.bh + 24 : 0) - off, bx = 118, a = ss(0, 0.2, t - nxt.m.typ);
    g.globalAlpha = a; g.fillStyle = '#202c33'; g.beginPath(); g.roundRect(bx, by, 200, 84, 42); g.fill(); g.fillStyle = '#9fb3bb'; for (let i = 0; i < 3; i++) { const bn = Math.max(0, Math.sin(t * 6 - i * 0.9)); g.beginPath(); g.arc(bx + 58 + i * 42, by + 42 - bn * 9, 10, 0, 6.28); g.fill(); }
    g.fillStyle = WA4_COL[nxt.m.who] || '#fff'; g.font = '500 26px Arial' + EF; g.textAlign = 'left'; g.fillText(nxt.m.who.split(' ')[0] + ' sedang mengetik…', bx + 12, by + 112); g.globalAlpha = 1; }
  g.restore();
  // input bar: Satria's own text is typed in here before it is sent
  g.fillStyle = '#1f2c34'; g.fillRect(0, h - 200, w, 200); g.fillStyle = '#2a3942'; g.beginPath(); g.roundRect(36, h - 170, w - 190, 104, 52); g.fill();
  const mine = WA4_MSGS.find((m) => m.mine && t >= m.type[0] - 0.4 && t < m.t); g.textAlign = 'left';
  if (mine) { const u = cl((t - mine.type[0]) / (mine.type[1] - mine.type[0])), n = Math.floor(mine.text.length * (u * u * (3 - 2 * u) * 0.35 + u * 0.65)), tx = mine.text.slice(0, n); g.fillStyle = '#fff'; g.font = '400 40px Arial' + EF;
    let shown = tx; while (g.measureText(shown).width > w - 330 && shown.length > 3) shown = shown.slice(2); if (shown !== tx) shown = '…' + shown; g.fillText(shown + (Math.floor(t * 2.2) % 2 ? '' : '|'), 90, h - 104); }
  else { g.fillStyle = '#8696a0'; g.font = '400 40px Arial'; g.fillText('Ketik pesan', 90, h - 104); }
  g.fillStyle = '#00a884'; g.beginPath(); g.arc(w - 78, h - 118, 52, 0, 6.28); g.fill(); g.fillStyle = '#0b141a'; g.beginPath(); g.moveTo(w - 98, h - 142); g.lineTo(w - 54, h - 118); g.lineTo(w - 98, h - 94); g.closePath(); g.fill();
  g.restore(); }
// the phone in Satria's hand (small copy of the chat on its screen)
const PH4 = (() => { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.155, 0.009), new THREE.MeshStandardMaterial({ color: '#1c1f24', roughness: 0.3, metalness: 0.4 })); g.add(body);
  const c = document.createElement('canvas'); c.width = 270; c.height = 585; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.147), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); scr.position.z = 0.0047; g.add(scr); g.userData = { c, tx, g2: c.getContext('2d') }; return g; })();
prop(PH4);
const WAY = { stool: LVT.stool, yaw: 0.3 };
function wa(t, o = {}) {
  for (const m of LVMV) m.o.position.z = -1.95;
  sitOn(sat, WAY.stool, WAY.yaw, t); const f = basis(sat).f;
  const out = ss(40.4, 41.3, t), tap = 0.5 + 0.5 * Math.sin(t * 9), typing = (t > 43.1 && t < 45.3) || (t > 65.0 && t < 66.8);
  const pocket = at(sat, 'Hip', 0.26, -0.24, 0.14), pos = at(sat, 'Head', 0.4, -0.12, -0.30 + 0.015 * Math.sin(t * 1.4)), lift = pulse(47.0, 48.6, t) * 0.04;
  const ph = pocket.clone().lerp(pos.clone().add(V3(0, lift, 0)), out);
  armPalm(sat, 'R_', ph, 0.2, -0.4, 0.5);
  if (t < 41.0) armPalm(sat, 'L_', at(sat, 'Hip', 0.26, 0.24, 0.14), 0.2, 0.4, -0.2); else armPalm(sat, 'L_', at(sat, 'R_Palm', 0.07, 0.03, 0.02 + (typing ? 0.025 * tap : 0.0)), 0.2, 0.4, -0.2);
  if (out > 0.02) holdProp(sat, 'R_', PH4, { off: V3(0, 0.05, 0), face: wpos(sat, 'Head').add(V3(0, -0.02, 0)), curl: 0.55, scale: 1.9 }); else PH4.visible = false;
  { const { c, tx, g2 } = PH4.userData; drawWA4(g2, c.width, c.height, t, {}); tx.needsUpdate = true; }
  const sig = pulse(63.6, 66.0, t); if (sig > 0.01) { shrug(sat, sig * 0.6); tiltHead(sat, 0, 0.1 * sig, 0.1 * Math.sin((t - 63.6) * 3) * sig); }
  const smile = pulse(75.6, 79.8, t); if (smile > 0.01) { tiltHead(sat, 0.14 * smile, 0, 0); shrug(sat, 0.5 * smile); }
  if (t < 40.6) lookAtPoint(sat, headOf(sat).add(f.clone().multiplyScalar(1.5)).add(V3(0, 0.35 + 0.1 * Math.sin(t), 0)).addScaledVector(basis(sat).l, 0.6 * Math.sin(t * 0.6)), 0.6);
  else if (t >= 70.0 && t < 74.6) lookAtPoint(sat, PH4.position.clone().lerp(headOf(sat).add(f.clone().multiplyScalar(1.5)), 0.25 * pulse(71, 73, t)), 0.6);
  else lookAtPoint(sat, PH4.position, 0.62 - 0.12 * pulse(72.9, 74.8, t));
  const expr = t < 41.0 ? 'thinking' : t < 43.0 ? 'tired' : t < 45.2 ? 'determined' : t < 49.6 ? 'happy' : t < 51.9 ? 'excited' : t < 54.8 ? 'happy' : t < 58.0 ? 'confused' : t < 60.7 ? 'annoyed' : t < 63.4 ? 'confused' : t < 66.7 ? 'tired' : t < 69.3 ? 'serious' : t < 72.4 ? 'embarrassed' : t < 75.4 ? 'tired' : 'happy';
  face(sat, t, { expr, seed: 0.3 });
  const win = WA4_WIN.some(([a, b]) => t >= a && t < b); if (win) STATE.full = (g, tt) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); drawWA4(g, W, H, tt, { big: 1 + 0.012 * (tt - (WA4_WIN.find(([a, b]) => tt >= a && tt < b) || [tt])[0]) }); };
}

// ================= SELFIE (77.6-80.2, Irav 3 Des E): the six of them squeezed together like a group photo, facing the lens, one funny pose each =================
const SELFIE = { U: V3(-5.35, 0, -17.35), S: V3(-5.95, 0, -17.35), M: V3(-6.55, 0, -17.35), A: V3(-5.1, 0, -16.55), R: V3(-5.7, 0, -16.55), Bd: V3(-6.3, 0, -16.55) };
function selfie(t) {
  const G = HERO.satria; if (G) G.setDoor(0); const k = ss(77.6, 78.1, t), sq = 1 + 0.02 * Math.sin(t * 9) * pulse(78.5, 79.4, t);
  const P = { ucup: SELFIE.U, sat: SELFIE.S, mawar: SELFIE.M, adit: SELFIE.A, rey: SELFIE.R, budi: SELFIE.Bd }, C = { ucup, sat, mawar, adit, rey, budi }, tilt = { ucup: -0.12, sat: 0.0, mawar: 0.2, adit: -0.08, rey: 0.1, budi: 0.15 };
  for (const [n, c] of Object.entries(C)) { place(c, P[n], PI + (n === 'ucup' ? 0.15 : n === 'mawar' ? -0.15 : n === 'adit' ? 0.1 : n === 'budi' ? -0.1 : 0)); play(c, 'standing_relax', t * 0.8 + CAST.indexOf(c)); upright(c); }
  // arms round each other's shoulders (bodies touch): Adit -> Reyhan, Budi -> Reyhan, Ucup -> Satria, Mawar -> Satria
  const sh = (c, side) => at(c, 'Spine02', 0.0, side * 0.3, 0.08);
  hand(adit, 'L_', sh(rey, -1).add(V3(0.0, 0.0, 0.0)), { n: V3(0, -1, 0) }); hand(budi, 'R_', sh(rey, 1), { n: V3(0, -1, 0) });
  hand(ucup, 'L_', sh(sat, -1), { n: V3(0, -1, 0) }); hand(mawar, 'R_', sh(sat, 1), { n: V3(0, -1, 0) });
  // poses: Reyhan dramatic arms up, Ucup cheers, Mawar peace sign by the cheek, Adit pushes his glasses, Budi rubs fingers (money), Satria flat
  const jump = Math.abs(Math.sin((t - 77.9) * 6)) * 0.05 * pulse(78.0, 79.2, t); ucup.root.position.y += jump; ucup.root.updateMatrixWorld(true);
  hand(ucup, 'R_', at(ucup, 'Head', 0.05, -0.28, 0.32 + 0.05 * Math.sin(t * 8)), { n: V3(0, 0, 1) });
  hand(rey, 'R_', at(rey, 'Hip', 0.1, -0.55, 0.85 * k + 0.05 * Math.sin(t * 7)), { n: V3(0, 0, 1) }); hand(rey, 'L_', at(rey, 'Hip', 0.1, 0.55, 0.85 * k + 0.05 * Math.cos(t * 7)), { n: V3(0, 0, 1) }); leanSpine(rey, basis(rey).f, -0.1 * k);
  hand(mawar, 'L_', at(mawar, 'Head', 0.1, 0.17, -0.02), { n: V3(0, 0, 1) });
  hand(adit, 'R_', at(adit, 'Head', 0.14, -0.05, 0.0), { n: V3(0, 0, 1) });
  rubHands(budi, t); hand(budi, 'R_', at(budi, 'Spine02', 0.3, -0.12, 0.0)); hand(budi, 'L_', at(budi, 'Spine02', 0.3, 0.08 + 0.03 * Math.sin(t * 9), 0.0));
  for (const [n, c] of Object.entries(C)) { if (n === 'sat') tiltHead(c, 0.0, 0.0, 0); else tiltHead(c, tilt[n] * k, 0, 0); lookAtPoint(c, cam.position, 0.75); }
  face(sat, t, { expr: 'tired' }); face(ucup, t, { expr: 'ketawa' }); face(rey, t, { mouth: 'open', brows: 'up' }); face(adit, t, { mouth: 'smile', brows: 'up' }); face(budi, t, { mouth: 'smile' }); face(mawar, t, { expr: 'smug' });
}
// ================= outdoor: the yard in front of the yellow house, the NEXT MORNING (80.2-84.42): the team has gathered, Satria shows the map =================
const YD = { U: V3(-3.4, 0, -17.2), S: V3(-5.6, 0, -19.4), R: V3(-5.9, 0, -16.7), A: V3(-7.5, 0, -17.2), Bd: V3(-8.9, 0, -18.0), M: V3(-4.2, 0, -15.9), door: V3(-7.8, 0, -13.2) };      // v2: Satria stands in FRONT of the team (toward the lens side, z -19.4); everybody faces him
const PI = Math.PI, yawTo = (a, b) => yawFrom(a, b);
// v6 (3 Des, bug peta melayang): chest frame from the SHOULDERS (follows the twist of Spine01/02, unlike basis(C) = root yaw).
function chestFrame(C) { C.root.updateMatrixWorld(true); const l = wpos(C, 'L_Upperarm').sub(wpos(C, 'R_Upperarm')).setY(0).normalize(), f = V3().crossVectors(l, upV).normalize(); return { f, l, c: wpos(C, 'Spine02') }; }
// mapGrip(C, t, {show, free, scale}): call AFTER play/upright/twistPairs/leanSpine of that character (the last thing that moves the torso). The LEFT hand pinches the map's left edge (IK, pinch tip iterated onto the target),
// the map is then PARENTED to the L_Hand bone with its world pose computed from the final pinch point (so it follows the hand each frame), and the RIGHT hand pinches the map's right edge (unless it is in `free`, e.g. pointing).
// show: front of the map faces the viewer (character facing the lens); !show: front faces the character (he reads it). Returns { eR (right edge point), pL }.
function mapGrip(C, t, { show = true, free = [], scale = 0.8, fwd = 0.27, up = -0.05 } = {}) {
  const g = MAPH.group; scene.add(g); g.visible = true; MAPH.setUnroll(1); g.scale.setScalar(scale);
  const W = MAPH.info.width * scale, Ln = MAPH.info.length * scale, hH = 0.69 * Ln, cf = chestFrame(C), hx = show ? 1 : -1, X = cf.l.clone().multiplyScalar(hx);
  const reach = (P, E) => { setHand(C, P, 'pinch', 1); const T = E.clone(); for (let i = 0; i < 3; i++) { hand(C, P, T, { n: cf.f }); T.add(E.clone().sub(pinchPoint(C, P))); } hand(C, P, T, { n: cf.f }); return pinchPoint(C, P); };
  const pL = reach('L_', cf.c.clone().addScaledVector(cf.f, fwd).addScaledVector(cf.l, W / 2).add(V3(0, up, 0)));
  const ctr = pL.clone().addScaledVector(cf.l, -W / 2), nm = V3().crossVectors(X, upV).normalize(), yaw = Math.atan2(nm.x, nm.z);
  g.position.copy(ctr).add(V3(0, -hH, 0)); g.quaternion.setFromAxisAngle(upV, yaw).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), PI / 2)); g.updateMatrixWorld(true);
  C.bones.L_Hand.updateMatrixWorld(true); C.bones.L_Hand.attach(g);       // parented to the hand bone: follows the hand from here on
  const eR = pL.clone().addScaledVector(cf.l, -W); globalThis.MAPFREE = free; if (!free.includes('R_')) reach('R_', eR);
  return { eR, pL }; }
// the free right hand leaves the map edge toward a pointing target (k 0..1 smooth): the arm reaches along shoulder->target, index finger out
function pointFrom(C, P, eEdge, tgt, k) { if (k < 0.01) return; const sh = wpos(C, P + 'Upperarm'), tp = sh.clone().add(tgt.clone().sub(sh).setLength(C.armL * 0.97)); hand(C, P, eEdge.clone().lerp(tp, Math.min(1, k)), k < 0.5 ? { n: V3(0, 0, 1) } : { n: null }); setHandMix(C, P, 'pinch', 'tunjuk', ss(0.3, 0.8, k)); }
globalThis.pointFrom = pointFrom;
globalThis.mapGrip = mapGrip;
// QA (3 Des v6): jarak titik jepit tangan (ibu jari-telunjuk) ke TEPI peta yang dipegang (m); dipanggil dari tools/ep4/mapgap.js setelah window.pose(t)
globalThis.mapGap = (C) => { const out = {}, g = MAPH.group, s = g.getWorldScale(V3()).x, W = MAPH.info.width * s, L = MAPH.info.length * s; g.updateMatrixWorld(true);
  for (const P of ['L_', 'R_']) { if ((globalThis.MAPFREE || []).includes(P)) continue; const pp = pinchPoint(C, P); if (!pp) continue; const q = g.worldToLocal(pp.clone()); const x = q.x * s, z = q.z * s, y = q.y * s;
    const inX = W / 2 - Math.abs(x), inZ = Math.min(-z, z + L); const dEdge = (inX >= 0 && inZ >= 0) ? Math.min(inX, inZ) : Math.hypot(Math.max(-inX, 0), Math.max(-inZ, 0)); out[P] = +Math.hypot(dEdge, y).toFixed(4); } return out; };
const YDP = { SATRIA: YD.S, UCUP: YD.U, REYHAN: YD.R, ADIT: YD.A, BUDI: YD.Bd, MAWAR: YD.M };
function yardMeet(t) {
  const G = HERO.satria; if (G) G.setDoor(0);
  const ords = { SATRIA: sat, UCUP: ucup, REYHAN: rey, ADIT: adit, BUDI: budi, MAWAR: mawar }, base = { SATRIA: PI + 0.2, UCUP: PI + 0.6, REYHAN: PI + 0.25, ADIT: PI + 0.1, BUDI: PI - 0.1, MAWAR: PI - 0.6 };
  for (const [n, C] of Object.entries(ords)) { const P = YDP[n]; place(C, P, n === 'SATRIA' ? lerpYaw(base[n], yawTo(P, V3(-6.0, 0, -17.2)), ss(80.2, 80.9, t)) : lerpYaw(base[n], yawTo(P, YD.S), 0.8 * ss(80.2, 81.0, t))); play(C, n === 'REYHAN' && t > 81.1 && t < 82.2 ? 'cheer' : 'standing_relax', n === 'REYHAN' && t > 81.1 ? Math.min(t - 81.1, 2.6) : t * 0.8 + CAST.indexOf(C) * 1.3, n === 'REYHAN' && t > 81.1 ? { loop: false } : {}); if (!(n === 'REYHAN' && t > 81.1 && t < 82.2)) upright(C); }
  const sp_ = spkAt(t + 0.02);
  const pt = pulse(83.0, 84.3, t); const MS = mapGrip(sat, t, { show: true, free: pt > 0.01 ? ['R_'] : [] });
  if (pt > 0.01) { const tp = at(sat, 'Spine02', 0.36, -0.1, 0.18 * pt); hand(sat, 'R_', MS.eR.clone().lerp(tp, ss(0, 0.3, pt)), { n: V3(0, 0, 1) }); }
  for (const [n, C] of Object.entries(ords)) { if (n === 'SATRIA') lookAtPoint(sat, t < 82.2 ? V3(-6.6, 1.0, -17.4).lerp(headOf(ucup), 0.4) : cam.position, 0.6); else lookAtPoint(C, headOf(sat), 0.6); }
  const nod = pulse(81.2, 82.2, t); for (const C of [ucup, rey, budi]) if (nod > 0.01) tiltHead(C, 0, 0.12 * Math.sin((t - 81.2) * 8) * nod, 0);
  face(sat, t, { expr: t < 82.0 ? 'determined' : 'excited' }); face(ucup, t, { expr: 'senang' }); face(rey, t, { mouth: 'smile' }); face(adit, t, { mouth: 'smile', brows: 'up' }); face(budi, t, { mouth: 'smile' }); face(mawar, t, { expr: 'cuek' });
}

// ================= banyan clearing (S8-S10, 134-186 s): the team arrives, finds the X at the roots, digs, finds the pipe =================
const DP = DIG.pos;                       // dig centre (world), the pit is in front (+z) of the roots; the lens stands at +z looking at the tree
const CLR = { sat: V3(-0.95, 0, 1.0), ucup: V3(0.95, 0, 1.0), adit: V3(-2.1, 0, -0.1), rey: V3(2.1, 0, -0.1), budi: V3(-0.7, 0, -1.1), mawar: V3(3.5, 0, 1.9) };
const CLY = { sat: 0.5, ucup: -0.5, adit: 0.75, rey: -0.75, budi: 0.3, mawar: -0.35 };      // yaw: faces the lens, turned toward the pit (3/4: faces visible)
const clrPos = (n) => { const p = DP.clone().add(CLR[n]); p.y = gYb(p.x, p.z); return p; };
const CCAST = { sat, ucup, adit, rey, budi, mawar }, CNAME = { sat: 'SATRIA', ucup: 'UCUP', adit: 'ADIT', rey: 'REYHAN', budi: 'BUDI', mawar: 'MAWAR' };
const clPosByName = (nm) => { const k = Object.keys(CNAME).find((x) => CNAME[x] === nm); return k ? DP.clone().add(CLR[k]) : null; };
const DIGGER = (n, t) => t >= 164.4 && (n === 'sat' || n === 'ucup' || (n === 'rey' && t >= 176.3));
const ARR = { sat: [136.1, 141.0], ucup: [136.5, 141.2], adit: [135.9, 140.7], rey: [136.3, 141.1], budi: [137.0, 141.7], mawar: [137.3, 142.1] };
function gripTool(C, P, world, curl = 0.92) { const l = basis(C).l.clone(); hand(C, P, world, { n: P === 'R_' ? l : l.negate(), stretch: true }); if (C.hands) { setHand(C, P, 'genggam-gagang', 1, { r: 0.019 }); return; } try { gripCurl(C, P, curl); } catch (e) {} }      // jari menutup MENGITARI gagang (jari-jari 1,9 cm), tangan voxel      // two-hand tools (shovel, hoe): the palm faces the handle (right palm toward the left, left palm toward the right), fingers close round it
function shovelPose(g, tip, h, spin = 0, sc = 1) { g.visible = true; g.scale.setScalar(sc); g.position.copy(tip); g.quaternion.setFromUnitVectors(V3(0, 1, 0), h.clone().normalize()); g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), spin)); g.updateMatrixWorld(true); }
// ===================== v6 (3 Des, Irav: "gerakan menggali aneh"): digging redesigned =====================
// Each digger runs a cycle (period T per character, phase offset, small per-cycle variation): READY (shovel lifted, light pause) -> PLUNGE (accelerating, ease-in cubic) -> PRESS (front foot on the blade rim, hips drop, torso leans FORWARD along
// the line to the pit, knees bend) -> LEVER (handle drawn back, soil loaded on the blade) -> SWING (torso yaw + arc to the pile) -> TOSS (blade tips, clods fly on deterministic ballistic arcs onto the pile) -> RETURN.
// The shovel is defined by its tip + handle tilt + azimuth, hands grip at 1.3 (right, top) and 0.9 (left, 40 cm lower) along the handle; legs are planted by IK (wide stance, no sliding); body lean = world-forward lean for effort (butir 20 only forbids it when FACING someone).
const DGS = {
  sat:  { T: 1.38, ph0: 0.05, t0: 164.0, tc: 164.9, stance: V3(-0.80, 0, 0.66), pile: V3(-1.10, 0, 0.05), amp: 1.0, press: 'R_', idx: 1, vtilt: 0.0 },
  ucup: { T: 1.22, ph0: 0.55, t0: 164.5, tc: 165.4, stance: V3(0.80, 0, 0.66), pile: V3(1.55, 0, 0.35), amp: 0.85, press: 'L_', idx: 2, vtilt: 0.1 },
  rey:  { T: 1.58, ph0: 0.25, t0: 176.4, tc: 177.3, stance: V3(1.30, 0, -0.10), pile: V3(2.15, 0, -0.85), amp: 1.1, press: 'R_', idx: 3, vtilt: -0.05 } };
const DGO = {};       // per digger: clod pool, soil load on the blade, pile heap (made once, hidden every frame by clearing())
const DSEED = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const kf = (p, K) => { if (p <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (p <= K[i][0]) return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * ss(K[i - 1][0], K[i][0], p); return K[K.length - 1][1]; };
const digStand = (n) => { const q = DP.clone().add(DGS[n].stance); q.y = gYb(q.x, q.z); return q; };
const digPile = (n) => { const q = DP.clone().add(DGS[n].pile); q.y = gYb(q.x, q.z); return q; };
const digYaw = (n) => lerpYaw(yawFrom(digStand(n), DP.clone().add(V3(0.0, 0, 0.2))), 0, 0.2 + DGS[n].vtilt);
function digObjs(n, S) { if (DGO[n]) return DGO[n]; const soil = new THREE.MeshStandardMaterial({ color: '#6f5f4c', roughness: 1 }), mk = (r) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), soil); m.castShadow = true; m.scale.set(1, 0.7, 1); return m; };
  const o = { clods: [], load: mk(0.085), heap: mk(1) }; for (let k = 0; k < 8; k++) o.clods.push(prop(mk(0.03 + 0.012 * (k % 3)))); S.group.add(o.load); o.load.position.set(0, 0.13, 0.055); o.load.scale.set(1, 0.45, 0.8);
  prop(o.heap); o.heap.material = soil; DGO[n] = o; return o; }
// base pose of a digger from the moment his step toward the pit starts (t0): shuffles from his arrival spot to the dig stance (foot-locked walk), then stands (wide stance is added by digWork)
function digBase(n, t, off) { const C = CCAST[n], G = DGS[n], from = clrPos(n), to = digStand(n), k = cl((t - G.t0) / 0.9), e = k * k * (3 - 2 * k), pp = from.clone().lerp(to, e); pp.y = gYb(pp.x, pp.z);
  const y0 = lerpYaw(CLY[n], yawFrom(from, DP), 0.45), yw = lerpYaw(y0, digYaw(n), e); place(C, pp, yw);
  if (k < 1) { play(C, 'walk', walkPhase(C, e * from.distanceTo(to) + off)); const kb = ss(0.8, 1, k); if (kb > 0.01) play(C, 'standing_relax', t * 0.8 + off, { weight: kb }); } else play(C, 'standing_relax', t * 0.8 + off); upright(C); }
// digWork(n, t, u): everything the digger does with the tool (call after digBase)
function digWork(n, t, u) {
  const C = CCAST[n], G = DGS[n], S = SHOVELS[G.idx - 1], O = digObjs(n, S), R = C.root.position.clone(), g = R.y, H = wpos(C, 'Spine02').y - g, ks = 1, up = V3(0, 1, 0);
  S.palmB.set(0, 0.9, 0); const gA = 1.3 * ks;
  const e1 = ss(0, 1, u), rad = 0.10 + 0.34 * e1, dirC = R.clone().sub(DP).setY(0).normalize(), pileP = digPile(n), eT = pileP.clone().sub(R).setY(0).normalize(), dB = DP.clone().sub(R).setY(0).normalize();
  const wind = ss(180.9, 181.8, t), uu = (t - G.tc) / G.T + G.ph0, nn = Math.floor(uu), p = uu < 0 ? 0 : uu - nn, cyc = uu < 0 ? -1 : nn, v1 = DSEED(cyc, G.idx), v2 = DSEED(cyc, G.idx + 7), v3 = DSEED(cyc, G.idx + 13);
  const lat = V3().crossVectors(up, dB).normalize(), B = DP.clone().addScaledVector(dirC, rad).addScaledVector(lat, (v2 - 0.5) * 0.12); B.y = gYb(B.x, B.z);      // blade bites the near wall of the pit, a little to the side each time
  const dd = (0.10 + 0.13 * v1) * G.amp, aD = Math.atan2(dB.x, dB.z), aT = Math.atan2(eT.x, eT.z), dA = Math.atan2(Math.sin(aT - aD), Math.cos(aT - aD));
  const thR = 0.60 + 0.1 * v3, thP = 0.16, thL = 0.60, thS = 1.15, thT = 0.60;
  const yR = Math.max(0.16, Math.min(0.4, H + 0.05 - gA * Math.cos(thR))) * (0.9 + 0.2 * v3), ready = R.clone().addScaledVector(dB, 0.52).setY(g + yR);
  const deep = B.clone().addScaledVector(dB, 0.04).setY(B.y - dd), loaded = B.clone().addScaledVector(dB, -0.10).setY(B.y + 0.10 - dd * 0.4);
  const tossTip = (v) => R.clone().addScaledVector(eT, 0.72 * ks + 0.05).setY(g + 0.26 + 0.07 * v);
  const toss = tossTip(v1);
  // --- tip, tilt, azimuth by phase
  let tip = ready.clone(), th = thR, az = 0;
  const pu = (a, b) => cl((p - a) / (b - a));
  if (p < 0.16) { const h = ss(0.0, 0.1, p); tip.copy(ready).y += 0.07 * Math.sin(Math.PI * Math.min(1, p / 0.16)) * (0.6 + 0.4 * v1); th = thR - 0.05 * h; }                   // light pause: lifts a little, anticipation
  else if (p < 0.30) { const q = pu(0.16, 0.30), a = q * q * q; tip.copy(ready).lerp(B, a); th = thR - 0.05 + (thP - thR + 0.05) * (1 - (1 - q) * (1 - q)); }               // plunge: accelerating
  else if (p < 0.48) { const q = pu(0.30, 0.48), a = 1 - Math.pow(1 - q, 3); tip.copy(B).lerp(deep, a); th = thP; }                                                         // press: sinks in under weight
  else if (p < 0.60) { const q = ss(0.48, 0.60, p); tip.copy(deep).lerp(loaded, q); th = thP + (thL - thP) * q; }                                                         // lever: handle back, soil on the blade
  else if (p < 0.80) { const q = ss(0.60, 0.80, p); tip.copy(loaded).lerp(toss, q); tip.y += 0.08 * Math.sin(Math.PI * q); th = thL + (thS - thL) * q; az = dA * q; }          // swing to the pile (arc)
  else if (p < 0.88) { const q = pu(0.80, 0.88), a = 1 - (1 - q) * (1 - q); tip.copy(toss); tip.y += 0.05 * Math.sin(Math.PI * q); th = thS + (thT - thS) * a; az = dA; }      // toss: the blade tips forward fast
  else { const q = ss(0.88, 1.0, p); tip.copy(toss).lerp(ready, q); tip.y += 0.12 * Math.sin(Math.PI * q); th = thT + (thR - 0.0 - thT) * q; az = dA * (1 - q); }               // return to ready
  // blend into the resting pose (shovel stuck in the ground beside him) while the digging winds down
  if (wind > 0) { const rest = R.clone().addScaledVector(dB, 0.45); rest.y = gYb(rest.x, rest.z); tip.lerp(rest, wind); th += (0.1 - th) * wind; az *= 1 - wind; }
  const lean = kf(p, [[0, -0.03], [0.16, 0.0], [0.30, 0.07], [0.44, 0.21], [0.56, 0.1], [0.72, 0.04], [0.84, 0.1], [1.0, -0.03]]) * (1 - wind) * (0.85 + 0.3 * v1) + 0.02 * wind;
  const dip = kf(p, [[0, 0.0], [0.16, 0.0], [0.30, 0.035], [0.44, 0.10], [0.56, 0.07], [0.72, 0.03], [0.84, 0.05], [1.0, 0.0]]) * ks * (1 - wind) * (uu < 0 ? 0 : 1);
  const twist = (ss(0.58, 0.76, p) - ss(0.86, 1.0, p)) * dA * 0.5 * (1 - wind), pressW = (ss(0.17, 0.34, p) - ss(0.54, 0.68, p)) * (1 - wind) * (uu < 0 ? 0 : 1);
  // --- legs first (wide stance, planted by IK; hips drop on the press; the front foot rises onto the blade rim), then the torso, then the HANDS decide the handle (arms are short: hands stay near the chest, the grip slides along the handle)
  const ad = aD + az, e = V3(Math.sin(ad), 0, Math.cos(ad)), f0 = { L_: wpos(C, 'L_Foot'), R_: wpos(C, 'R_Foot') }, sd = V3().crossVectors(up, dB).normalize(), side = G.press === 'L_' ? 1 : -1;      // sd = his left
  const ft = {}; for (const P of ['L_', 'R_']) { const sg = P === 'L_' ? 1 : -1, fr = P === G.press ? 0.27 : -0.10; ft[P] = f0[P].clone().addScaledVector(sd, sg * 0.10).addScaledVector(dB, fr); }
  const rim = tip.clone().add(V3(0, 0.27 * ks, 0)).addScaledVector(sd, side * 0.075).addScaledVector(dB, -0.03).add(V3(0, 0.085, 0)); ft[G.press].lerp(rim, pressW); ft[G.press].y += 0.09 * Math.sin(Math.PI * Math.min(1, pressW)) * (pressW < 0.999 ? 1 : 0);
  C.root.position.y -= dip; C.root.updateMatrixWorld(true); if (C.blob) C.blob.position.y = C.root.position.y + 0.006; legsPlant(C, [ft.L_, ft.R_]);
  if (Math.abs(twist) > 1e-4) { rotWorld(C.bones.Spine01, up, twist * 0.5); rotWorld(C.bones.Spine02, up, twist * 0.5); } leanSpine(C, dB, lean);
  C.root.updateMatrixWorld(true); const SC = wpos(C, 'L_Upperarm').add(wpos(C, 'R_Upperarm')).multiplyScalar(0.5);
  const hf = kf(p, [[0, 0.30], [0.16, 0.30], [0.30, 0.42], [0.48, 0.40], [0.60, 0.20], [0.72, 0.26], [0.84, 0.38], [1.0, 0.30]]), hd = kf(p, [[0, 0.06], [0.16, 0.02], [0.30, 0.20], [0.48, 0.34], [0.60, 0.22], [0.72, 0.16], [0.84, 0.12], [1.0, 0.06]]);
  const aS = Math.min(1, Math.max(0.45, C.col.armL / 0.4)), A = SC.clone().addScaledVector(e, hf * aS).add(V3(0, -hd * aS, 0)); let hv = A.clone().sub(tip), sA = hv.length(); hv.multiplyScalar(1 / sA); sA = Math.min(1.38, Math.max(0.8, sA)); A.copy(tip).addScaledVector(hv, sA);
  const Bp = tip.clone().addScaledVector(hv, sA - 0.40), wl = ss(0.5, 0.6, p) * (1 - ss(0.80, 0.88, p)) * (uu < 0 ? 0 : 1) * (1 - wind), nE = e.clone().addScaledVector(hv, -e.dot(hv)).normalize(), nU = up.clone().addScaledVector(hv, -up.dot(hv)).normalize(), nrm = nE.clone().lerp(nU, wl).normalize(), xl = V3().crossVectors(hv, nrm).normalize();
  S.group.visible = true; S.group.scale.setScalar(1); S.group.position.copy(tip); S.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xl, hv, nrm)); S.group.updateMatrixWorld(true);
  gripTool(C, 'R_', A); gripTool(C, 'L_', Bp); const h = hv;
  // --- soil: loaded on the blade between lever and toss; three clods fly on deterministic ballistic arcs (release at p = 0.82) onto the pile
  O.load.visible = p >= 0.5 && p < 0.82 && uu >= 0 && wind < 0.5; if (O.load.visible) { const k = ss(0.5, 0.58, p); O.load.scale.set(k, 0.45 * k, 0.8 * k); }
  for (let c = 0; c < 8; c++) O.clods[c].visible = false;
  for (const m of [cyc, cyc - 1]) { if (m < 0) continue; const tR = G.tc + (m + 0.82 - G.ph0) * G.T; if (tR > 180.9) continue; const s = t - tR; if (s < 0 || s > 1.6) continue;
    for (let k = 0; k < 3; k++) { const o = O.clods[(m & 1) * 4 + k], w1 = DSEED(m, G.idx * 3 + k), w2 = DSEED(m * 3 + k, G.idx + 5), tau = 0.40 + 0.08 * w1, tgt = pileP.clone().add(V3((w1 - 0.5) * 0.4, 0, (w2 - 0.5) * 0.4)); tgt.y = gYb(tgt.x, tgt.z) + 0.02 + 0.03 * w2 + Math.min(0.14, 0.012 * m);
      const p0 = tossTip(DSEED(m, G.idx)).add(V3(0, 0.12, 0)).addScaledVector(e, 0.04).addScaledVector(xl, (k - 1) * 0.04), v0 = tgt.clone().sub(p0).multiplyScalar(1 / tau); v0.y = (tgt.y - p0.y + 4.9 * tau * tau) / tau;
      const ss_ = Math.min(s, tau); o.position.set(p0.x + v0.x * ss_, p0.y + v0.y * ss_ - 4.9 * ss_ * ss_, p0.z + v0.z * ss_); o.rotation.set(s * 7 + k, s * 5, k); const sc = s > tau + 1.0 ? 0 : (s > tau ? 1 - ss(tau + 0.6, tau + 1.0, s) * 0.8 : 1); o.scale.set(sc, sc * 0.7, sc); o.visible = sc > 0.02; } }
  (globalThis.DIGSTATE ||= {})[n] = { p, pressW, press: G.press }; return { pressW, lean, dip, tip, th, p }; }
// piles: the heap beside each digger grows with the number of tosses (deterministic from t)
function digHeaps(t) { for (const n of Object.keys(DGS)) { const G = DGS[n], O = DGO[n]; if (!O) continue; const cnt = Math.max(0, Math.min(Math.floor((Math.min(t, 181.6) - G.tc) / G.T + G.ph0 - 0.82) + 1, 14)); if (n === 'sat' || cnt <= 0) { O.heap.visible = false; continue; }
    const k = cnt / 14, pp = digPile(n); O.heap.visible = true; O.heap.position.copy(pp); O.heap.position.y = gYb(pp.x, pp.z) - 0.02; O.heap.scale.set(0.12 + 0.3 * k, (0.03 + 0.17 * k) / 0.7, 0.12 + 0.3 * k); } }
// legacy stroke (Part 2 still uses dig()/stuck(); Part 1 uses digWork above)
function dig(C, S, t, ph, depth) {
  const f = basis(C).f, p = ((t / 1.5 + ph) % 1 + 1) % 1, plunge = ss(0.25, 0.5, p) * (1 - ss(0.5, 0.62, p)), lift = ss(0.62, 0.9, p) * (1 - ss(0.9, 1.0, p));
  const toPit = DP.clone().sub(C.root.position).setY(0).normalize(), tipIn = DP.clone().add(V3(0, -0.05 - 0.28 * depth, 0)).addScaledVector(toPit, -0.18), tipUp = DP.clone().add(V3(-0.7, 0.35, 0.1)).addScaledVector(toPit, -0.1), tipBack = C.root.position.clone().addScaledVector(toPit, 0.5).add(V3(0, 0.4, 0));
  let tip = tipBack.clone().lerp(tipIn, ss(0.2, 0.5, p)); if (p > 0.55) tip = tipIn.clone().lerp(tipUp, ss(0.55, 0.88, p)); if (p > 0.88) tip = tipUp.clone().lerp(tipBack, ss(0.88, 1.0, p));
  const ang = 0.35 + 0.55 * (1 - plunge) * (p < 0.55 || p > 0.9 ? 1 : 0.4), h = toPit.clone().multiplyScalar(-Math.sin(ang)).add(V3(0, Math.cos(ang), 0));
  shovelPose(S.group, tip, h, Math.atan2(toPit.x, toPit.z));
  const A = S.group.localToWorld(S.palmA.clone()), Bp = S.group.localToWorld(S.palmB.clone());
  gripTool(C, 'R_', A); gripTool(C, 'L_', Bp);
  leanSpine(C, f, 0.12 * plunge + 0.06 * lift - 0.04); }
function stuck(C, S) {
  const toPit = DP.clone().sub(C.root.position).setY(0).normalize(), tip = C.root.position.clone().addScaledVector(toPit, 0.45).add(V3(0, 0.0, 0)); tip.y = gYb(tip.x, tip.z);
  shovelPose(S.group, tip, V3(-toPit.x * 0.1, 1, -toPit.z * 0.1), Math.atan2(toPit.x, toPit.z)); const A = S.group.localToWorld(S.palmA.clone());
  gripTool(C, 'R_', A); gripTool(C, 'L_', S.group.localToWorld(S.palmB.clone())); }
function clearing(t) {
  for (const n in DGO) DGO[n].load.visible = DGO[n].heap.visible = false;
  const u = ss(164.6, 182.0, t); SITE.setDig(t < 163 ? 0 : u); XMARK.visible = t > 143 && t < 166;
  const tree = BG.c.clone().add(V3(0, 5.5, 0));
  for (const n of Object.keys(CCAST)) { if (DGS[n] && t >= DGS[n].t0) { digBase(n, t, ['sat', 'ucup', 'adit', 'rey', 'budi', 'mawar'].indexOf(n) * 0.5); continue; } const C = CCAST[n], a = ARR[n], tp = clrPos(n), start = V3(BG.c.x + 5.5 + CLR[n].x * 0.2, 0, DP.z + 4.5 + CLR[n].z * 0.5 + (n === 'mawar' ? 1 : 0)), lin = cl((t - a[0]) / (a[1] - a[0])), e = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7, p = start.clone().lerp(tp, e); p.y = gYb(p.x, p.z); const mv = lin > 0 && lin < 1;
    const trav = yawFrom(start, tp); const yFin = DIGGER(n, t) ? lerpYaw(CLY[n], yawFrom(p, DP) , 0.45) : orientAt(CNAME[n], t, clPosByName, CLY[n], 0.45), yaw = t < a[0] ? trav : lerpYaw(trav, yFin, ss(0.78, 1, lin)); place(C, t < a[0] ? start : p, yaw); if (mv) { play(C, 'walk', walkPhase(C, e * start.distanceTo(tp) + ['sat', 'ucup', 'adit', 'rey', 'budi', 'mawar'].indexOf(n) * 0.5)); const kb = ss(0.86, 1, lin); if (kb > 0.01) play(C, 'standing_relax', t * 0.8 + ['sat', 'ucup', 'adit', 'rey', 'budi', 'mawar'].indexOf(n) * 1.3, { weight: kb }); } else play(C, 'standing_relax', t * 0.8 + ['sat', 'ucup', 'adit', 'rey', 'budi', 'mawar'].indexOf(n) * 1.3); upright(C);
    if (t < 142.3) { if (t > 136.5) lookAtPoint(C, tree, 0.55); else lookAtPoint(C, tree, 0.3); } }
  // 134.2-142: nobody on screen before they walk in (they are placed far at the right edge until their start): hide the ones that have not started
  for (const n of Object.keys(CCAST)) if (t < ARR[n][0] - 0.01) CCAST[n].root.visible = CCAST[n].blob.visible = false;
  const who = { ADIT: adit, REYHAN: rey, BUDI: budi, SATRIA: sat, MAWAR: mawar, UCUP: ucup }[spkAt(t + 0.02)];
  // ---- 142.3-145: Satria compares the map with the tree ("persis sama"); a 2D insert of the map pops in
  if (t >= 142.3 && t < 145.2) { mapGrip(sat, t, { show: true, fwd: 0.28, up: 0.0 }); lookAtPoint(sat, tree, 0.5 * (0.5 + 0.5 * Math.sin(t * 3))); }
  if (MAPCANVAS && t > 142.35 && t < 144.6) overlay(() => insertCard(MAPCANVAS, t, 142.4, 144.5, { cy: 0.2, w: 0.36, rot: -0.04 }));
  // ---- 145.1-154: Adit shows the X (points at the ground), Reyhan dreams of gold bars, then money (arms up, rubs hands)
  if (t >= 145.2 && t < 154.3) { const pt = pulse(146.0, 148.2, t); const MG = mapGrip(adit, t, { show: false, free: pt > 0.01 ? ['R_'] : [] }); pointFrom(adit, 'R_', MG.eR, V3(DP.x, 0.05, DP.z), pt);
    const dm = pulse(148.9, 151.6, t); if (dm > 0.01) { hand(rey, 'R_', at(rey, 'Hip', 0.2, -0.35, 0.55 * dm + 0.1 * Math.sin(t * 8) * dm)); hand(rey, 'L_', at(rey, 'Hip', 0.2, 0.35, 0.55 * dm + 0.1 * Math.cos(t * 8) * dm)); leanSpine(rey, basis(rey).f, -0.1 * dm); }
    const mo = pulse(152.2, 154.0, t); if (mo > 0.01) rubHands(rey, t); }
  // ---- 154.4-162.5: Mawar keeps away from the soil (hand on hip, one foot lifted, disgusted), Satria answers dryly
  { const mw = pulse(154.6, 159.4, t); if (mw > 0.01) { tiltHead(mawar, 0.12 * mw, 0, 0); hand(mawar, 'R_', at(mawar, 'Hip', 0.0, -0.2, 0.05)); hand(mawar, 'L_', at(mawar, 'Hip', 0.12, 0.2, -0.02)); }
    const sh = pulse(159.8, 162.2, t); if (sh > 0.01) { shrug(sat, 0.8 * sh); tiltHead(sat, 0.1 * sh, 0, 0); } }
  // ---- gags (Irav 3 Des E): Budi counts the share on his fingers while the others dig (176.8-179.4); Reyhan strikes a heroic pose with the cangkul (166.3-169.7, chin up)
  { const bc = pulse(176.8, 179.4, t); if (bc > 0.01) { rubHands(budi, t); tiltHead(budi, 0.1 * bc, 0.14 * bc, 0); } }
  // ---- shovels: lie at the right until 162.6; Ucup takes one at 163 (Satria 164.6, Reyhan 166.4 holds the cangkul on his shoulder); digging 164.6-182
  const rest = [DP.clone().add(V3(3.1, 0, -0.9)), DP.clone().add(V3(3.5, 0, -0.6)), DP.clone().add(V3(3.8, 0, -1.0))]; SHOVELS.forEach((S, i) => { const q = rest[i]; q.y = gYb(q.x, q.z); S.group.visible = false; });
  const digOn = t < 181.6;
  const have = [t >= 162.8, t >= 164.0, t >= 166.3 && t < 172.6];
  SHOVELS.forEach((S, i) => { if (!have[i]) { S.group.visible = t < 183 || i === 2; shovelPose(S.group, rest[i], V3(0.3 * (i - 1), 1, 0.25), i); } });
  if (t < 162.8 || t >= 186.5) SHOVELS.forEach((S, i) => { S.group.visible = t < 162.8; });
  const depth = SITE ? u : 0;
  if (have[0]) { if (t < 164.5) { shovelPose(SHOVELS[0].group, clrPos('ucup').add(V3(0.2, 1.3, 0.1)), V3(-0.15, -1, 0.1), 0.3); /* gag: Ucup carries the shovel UPSIDE DOWN (blade up), proud */ gripTool(ucup, 'R_', SHOVELS[0].group.localToWorld(SHOVELS[0].palmA.clone())); gripTool(ucup, 'L_', SHOVELS[0].group.localToWorld(SHOVELS[0].palmB.clone())); const jump = pulse(163.0, 164.1, t); ucup.root.position.y += 0.08 * jump * Math.abs(Math.sin((t - 163) * 6)); ucup.root.updateMatrixWorld(true); } else digWork('ucup', t, u); }
  if (have[1]) digWork('sat', t, u);
  if (t >= 166.3 && t < 176.4) { const rr = SHOVELS[2]; shovelPose(rr.group, clrPos('rey').add(V3(0.3, 0, 0.1)), V3(0.25, 1, 0.1), -0.4); const ps = pulse(166.6, 169.6, t); gripTool(rey, 'R_', rr.group.localToWorld(rr.palmA.clone())); hand(rey, 'L_', at(rey, 'Hip', 0.2, 0.3, 0.1 + 0.3 * ps)); leanSpine(rey, basis(rey).f, -0.14 * ps); tiltHead(rey, 0, -0.16 * ps, 0); }
  if (t >= 176.4) { SHOVELS[2].group.visible = true; digWork('rey', t, u); }
  digHeaps(t);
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
