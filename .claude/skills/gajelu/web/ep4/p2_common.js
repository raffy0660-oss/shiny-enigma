// ================= P2 common (animator, 2 Des 2026): "Mengikuti Petunjuk" (VO 193.49 s + BERSAMBUNG 3 s) =================
// Build: scripts/build_ep4.sh 2  =  ... + ep4/p1_common.js (shared helpers: hand, holdMap, DP/CLR/clrPos, shovelPose, dig/stuck) + ep4/p2_common.js + ep4/p2_s01..s10.js
// Two places, both in the banyan site frame (BG.c = (-300,0,0), pit = DIG.pos): 0-47.5 s the clearing where Part 1 ended (same positions, shovels, pit); 47.5-196.5 s the forest route
// beringin -> rumpun bambu (s 41-70 m) -> saluran air tua (s 69 m on, symbol stone 73.5, text stone 75.4) climbing slowly. s = metres along the route from the pit. The waterfall is NOT shown.
// Every pose is a pure function of t (frame order does not matter).  The scene files (p2_sNN.js) only hold the camera keys; world2(t) does the rest.
const FP = EP4P, { poseOf, blendPose } = await import('./gjinteract.js');
// camera accents of Part 2 (jolt on hard words, snap-zoom on the two punchlines); read by CU() in p1_common.js
globalThis.GROUND_OVR = (x, z) => { const dx = x - BG.c.x, dz = z - BG.c.z; return Math.hypot(dx - 0.2, dz - 5.0) < 9 ? gYb(x, z) : FLOOR.heightAt(dx, dz); };      // groundFix: the forest floor under the route
globalThis.P2JOLT = [5.78, 26.94, 82.48, 83.06, 89.6, 126.0, 183.2]; globalThis.P2SNAP = [102.2, 157.6];
const RPTS = [[-3.5, 9.5], [0.2, 6.8], [6, 5.2], [11, -1], [15, -10], [19, -20], [23, -30], [27, -39], [29.5, -49], [27.5, -58], [29, -67], [33, -76], [36, -86], [34, -96], [38, -106], [44, -116], [50, -126], [57, -136], [64, -146]];
const ROUTE = FP.makeRoute(RPTS, { pit: [0.2, 6.8] });
const RS = { bamboo0: 41, bamboo1: 70, narrow0: 53, narrow1: 68, chan0: 69, sym: 73.5, txt: 75.4, hose: 66.5 };
const uS = (s) => Math.min(0.999, ROUTE.marks.pit + s / ROUTE.length), rFrame = (s) => ROUTE.frame(uS(s));
const TXT1 = ['Tempat ini adalah awal dari segalanya.', 'Ikuti aliran yang tak pernah berhenti.'], TXT2 = ['Saat air berhenti mengalir,', 'carilah tempat asalnya.'];

// ---- the forest world (site frame; lives at BG.c): floor following the route, trail, bamboo (wide + a narrow stretch), channel with symbol stone + text stone, hose ----
const FOREST = new THREE.Group(); FOREST.name = 'forest2'; FOREST.position.copy(BG.c); scene.add(FOREST);
const FLOOR = FP.buildForestFloor({ route: ROUTE, chanFrom: ROUTE.length * uS(RS.chan0), grass: 4200, fernN: 220, stones: 60 }); FOREST.add(FLOOR.group);
const gYw = (x, z) => { const dx = x - BG.c.x, dz = z - BG.c.z; return Math.hypot(dx - 0.2, dz - 5.0) < 2.7 ? gYb(x, z) : FLOOR.heightAt(dx, dz); };
const TRAIL = FP.buildTrail({ route: ROUTE, u0: uS(3), u1: 0.995, width: 1.7 }); FOREST.add(TRAIL.group);
const BAMBOO = FP.buildBambooGrove({ route: ROUTE, u0: uS(RS.bamboo0), u1: uS(RS.bamboo1), count: 230, seed: 5, heightAt: FLOOR.heightAt, groundPlane: false }); FOREST.add(BAMBOO.group);
const BAMBOO2 = FP.buildBambooGrove({ route: ROUTE, u0: uS(RS.narrow0), u1: uS(RS.narrow1), count: 90, seed: 9, off0: 1.5, offR: 0.9, minOff: 1.4, heightAt: FLOOR.heightAt, groundPlane: false }); FOREST.add(BAMBOO2.group);
const CHLEN = ROUTE.length * (0.985 - uS(RS.chan0));
const CH = FP.buildChannel({ route: ROUTE, u0: uS(RS.chan0), u1: 0.985, offset: -1.5, wide: 0.95, symAt: (RS.sym - RS.chan0) / CHLEN, textAt: (RS.txt - RS.chan0) / CHLEN, text: TXT2, ferns: 150, seed: 9, pathSideFerns: false }); FOREST.add(CH.group);
const HOSE = FP.buildHose(); scene.add(HOSE.group); HOSE.group.visible = false; PROPS.push(HOSE.group);
FOREST.updateMatrixWorld(true);
// bamboo stalks are instanced (too big for the lens-clearance test of cu()): invisible proxy cylinders on layer 5 make the close-up lens keep clear of them (RCN sees layer 5, the cameras do not)
{ RCN.layers.enable(5); const geo = new THREE.CylinderGeometry(0.15, 0.15, 3, 5); geo.translate(0, 1.5, 0); const mat = new THREE.MeshBasicMaterial(), M4 = new THREE.Matrix4(), PG = new THREE.Group(); PG.name = 'bambooProxy';
  for (const B of [BAMBOO, BAMBOO2]) B.group.traverse((o) => { if (o.isInstancedMesh && o.geometry.attributes.color) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M4); M4.premultiply(o.matrixWorld); const m = new THREE.Mesh(geo, mat); m.position.setFromMatrixPosition(M4); m.layers.set(5); m.matrixAutoUpdate = false; m.updateMatrix(); PG.add(m); } });
  scene.add(PG); PG.updateMatrixWorld(true); }
// the ring trees of the clearing that stand on the route are hidden; own sky follows the camera (the sky sphere of the clearing is only 90 m wide)
{ const smp = []; for (let i = 0; i <= 500; i++) { const p = ROUTE.at(i / 500); smp.push([BG.c.x + p.x, BG.c.z + p.z]); }
  const keep = new Set([FOREST, SITE.group, BER.group, ...CAST.map((c) => c.root), ...CAST.map((c) => c.blob)]);
  for (const ch of scene.children) { if (keep.has(ch) || ch.isLight || ch.isCamera || !ch.isGroup) continue; const dx = ch.position.x - BG.c.x, dz = ch.position.z - BG.c.z, r = Math.hypot(dx, dz); if (r < 8 || r > 70) continue;
    let dm = 1e9; for (const q of smp) dm = Math.min(dm, Math.hypot(q[0] - ch.position.x, q[1] - ch.position.z)); if (dm < 4.2) ch.visible = false; }
  scene.traverse((o) => { if (o.isMesh && globalThis.SKYMESH && o !== globalThis.SKYMESH && o.geometry === globalThis.SKYMESH.geometry && Math.abs(o.position.x - BG.c.x) < 1) o.visible = false; }); }
const SKY2 = globalThis.SKYMESH ? new THREE.Mesh(globalThis.SKYMESH.geometry, globalThis.SKYMESH.material) : null; if (SKY2) { SKY2.renderOrder = -10; SKY2.frustumCulled = false; scene.add(SKY2); }
// trees and bushes along the route (Tripo props, deterministic): big ones well outside the bamboo and the channel, bushes closer
{ const jobs = [], T = ['pohon_gede', 'pohon_kelapa', 'pohon_pisang'], B2 = ['asset_semak_01', 'asset_semak_02', 'asset_semak_03', 'asset_semak_04', 'asset_semak_05', 'asset_semak_06'];
  const wp = (s, lat) => { const F = rFrame(s), x = F.p.x + F.n.x * lat, z = F.p.z + F.n.z * lat; return [BG.c.x + x, FLOOR.heightAt(x, z), BG.c.z + z]; };
  for (let s = 9, i = 0; s < 138; s += (s > 100 ? 3.3 : 4.4), i++) for (const side of [-1, 1]) { const k = i * 2 + (side > 0 ? 1 : 0), inB = s > RS.bamboo0 - 4 && s < RS.bamboo1 + 4, lat = side * ((inB ? 9.5 : 6.4) + hsh(k * 3.7) * 12), ty = T[Math.floor(hsh(k * 1.9 + 4) * 3) % 3], hh = ty === 'pohon_kelapa' ? 8.5 : ty === 'pohon_pisang' ? 3.8 : 6.6;
    jobs.push(tripoProp(scene, ty, wp(s + hsh(k) * 2, lat), k * 1.3, hh * (0.85 + hsh(k * 5.1) * 0.3))); }
  for (let s = 7, i = 0; s < 138; s += (s > 100 ? 1.9 : 3.1), i++) { const side = hsh(i * 2.3) > 0.5 ? 1 : -1, inB = s > RS.bamboo0 - 2 && s < RS.bamboo1 + 1, lat = side * ((inB ? 6.0 : s > 100 ? 2.9 : 3.7) + hsh(i * 4.4) * 5); if (s > RS.chan0 && lat < 0 && lat > -3.4) continue; jobs.push(tripoProp(scene, B2[i % 6], wp(s, lat), i * 2.1, 0.8 + hsh(i * 7.7) * 0.5)); }
  await Promise.all(jobs); }

// ---- small props: dark mouth at the pipe end (the end disc is solid), metal box, old photo, the note, mud patches ----
const PIPE = SITE.pipe;
{ const dk = new THREE.Mesh(new THREE.CircleGeometry(PIPE.radius * 0.9, 24), new THREE.MeshStandardMaterial({ color: '#241c17', roughness: 1 })); dk.rotation.y = Math.PI / 2; dk.position.set(PIPE.length / 2 + 0.002, 0, 0); PIPE.group.add(dk); }
const BOX = FP.buildMetalBox({ w: 0.2, h: 0.075, d: 0.1 }); prop(BOX.group); const PHOTO = FP.buildOldPhoto({ w: 0.13 }); prop(PHOTO.group); const NOTE = FP.buildClueNote(TXT1, { width: 0.13, size: 0.085 }); prop(NOTE.group);
const TEXT_CARD = FP.drawNoteCanvas(TXT1, { W: 768, Hh: 1024, size: 0.075, seed: 72 });
const MUD = []; { const mm = new THREE.MeshStandardMaterial({ color: '#5b4633', roughness: 0.4, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3 }); for (let i = 0; i < 16; i++) { const s = 54 + i * 0.95 + hsh(i) * 0.4, lat = (hsh(i * 3.3) - 0.5) * 1.6, F = rFrame(s), x = F.p.x + F.n.x * lat, z = F.p.z + F.n.z * lat, m = new THREE.Mesh(new THREE.CircleGeometry(0.28 + hsh(i * 9) * 0.32, 28), mm);
  m.rotation.x = -Math.PI / 2; m.scale.set(1.6, 1, 1); m.rotation.z = hsh(i) * 3; m.position.set(BG.c.x + x, FLOOR.heightAt(x, z) + 0.004, BG.c.z + z); m.receiveShadow = true; scene.add(m); m.visible = false; MUD.push(m); } }
const STAGE2 = [BOX.group, PHOTO.group, NOTE.group, HOSE.group];

// ================= helpers =================
const rW = (s, lat = 0) => { const F = rFrame(s), x = F.p.x + F.n.x * lat, z = F.p.z + F.n.z * lat; return V3(BG.c.x + x, FLOOR.heightAt(x, z), BG.c.z + z); };
const rYaw = (s) => { const t = rFrame(s).t; return Math.atan2(t.x, t.z); };
const e01 = (x) => { const k = cl(x); return k * k * (3 - 2 * k); };
const mixYaw = (a, b, k) => lerpYaw(a, b, k);
const SPKR = { SATRIA: sat, ADIT: adit, REYHAN: rey, BUDI: budi, MAWAR: mawar, UCUP: ucup };
const speaker = (t) => SPKR[spkAt(t + 0.02)] || null;
const exOf = (list, t) => { for (const [u, v] of list) if (t < u) return v; return list[list.length - 1][1]; };      // [[until, value], ...]
const reach = (C, P, tgt, n = V3(0, 1, 0)) => hand(C, P, tgt, { n });
const ptHand = (C, P, k, tgt) => { if (k > 0.01) hand(C, P, at(C, 'Hip', 0.2, S_P(P) * -0.2, 0.1).lerp(tgt, k), { n: V3(0, 1, 0) }); };   // from the relaxed side to a target

// ---- walking: the group's arc position S(t) (m from the pit). Legs walk with a soft start/stop; between legs the group stands; the only jumps are at cuts ----
const LEGS = [[47.95, 53.0, 0.0, 4.6], [53.0, 58.7, 38.6, 44.0], [59.5, 72.4, 44.0, 55.4], [72.5, 81.5, 55.4, 63.4], [103.9, 111.5, 63.4, 70.2], [111.6, 114.4, 70.2, 72.4], [159.5, 196.5, 75.2, 114.0]];
function Sg(t) { let s = LEGS[0][2]; for (const [a, b, s0, s1] of LEGS) { if (t < a) return s; const k = cl((t - a) / (b - a)), e = 0.55 * k + 0.45 * k * k * (3 - 2 * k); s = s0 + (s1 - s0) * e; if (t < b) return s; } return s; }
const Sv = (t) => (Sg(t + 0.06) - Sg(t - 0.06)) / 0.12;
// formations: lateral (+ = right of travel = +x side) / longitudinal (+ = ahead) metres relative to the group centre
const FORMS = {
  wide:    { adit: [0.0, 1.9], sat: [-0.95, 0.5], ucup: [0.95, 0.4], rey: [-0.9, -1.2], budi: [0.9, -1.3], mawar: [0.0, -3.0] },
  bam:     { adit: [0.0, 1.9], sat: [-0.55, 0.5], ucup: [0.55, 0.4], rey: [-0.5, -1.2], budi: [0.5, -1.3], mawar: [0.0, -3.0] },      // first bamboo stretch: a tighter bunch (stalks stand 1+ m from the path)
  narrow:  { adit: [0.35, 3.0], rey: [-0.4, 1.8], sat: [0.35, 0.6], ucup: [-0.35, -0.6], mawar: [0.4, -1.8], budi: [-0.35, -3.0] },
  cluster: { adit: [0.55, -0.1], sat: [-0.45, 0.7], ucup: [0.6, 1.1], rey: [-0.6, -0.8], budi: [0.5, -1.3], mawar: [-0.55, -2.0] },
  back:    { adit: [0.55, -0.6], sat: [-0.45, 0.3], ucup: [0.6, 0.6], rey: [-0.6, -1.4], budi: [0.5, -1.9], mawar: [-0.55, -2.4] },         // S7 after the scare: pulled back from the hose
  chan:    { adit: [0.4, 0.6], sat: [1.7, -0.3], ucup: [0.6, -0.6], rey: [2.3, -1.2], budi: [1.2, -1.5], mawar: [2.2, -2.4] },       // by the symbol stone (stone at lat -0.86, the channel at -1.5)
  chan2:   { adit: [0.9, 2.0], sat: [1.4, 0.0], ucup: [0.5, 0.3], rey: [2.2, -0.9], budi: [1.0, -1.1], mawar: [1.9, -2.0] },       // by the text stone
  march:   { adit: [0.95, 1.2], sat: [1.7, 0.1], ucup: [0.55, -0.1], rey: [2.2, -1.3], budi: [1.25, -1.6], mawar: [1.6, -2.7] },    // along the channel (path right of the channel wall)
};
const FKEYS = [[0, 'wide'], [53.0, 'bam', 0.5], [72.5, 'narrow', 1.4], [82.6, 'back', 1.0], [103.0, 'cluster', 1.4], [104.4, 'narrow', 1.0], [111.5, 'chan', 1.6], [129.0, 'chan2', 1.4], [159.0, 'march', 1.5]];
function formAt(t) { let a = FKEYS[0][1], b = a, k = 0; for (const [t0, name, dur = 1] of FKEYS) { if (t >= t0) { a = b; b = name; k = e01((t - t0) / dur); } } const A = FORMS[a], B = FORMS[b], o = {}; for (const n of ORDER2) o[n] = OVR(n, t, [lerp(A[n][0], B[n][0], k), lerp(A[n][1], B[n][1], k)]); return o; }
const OVR = (n, t, f) => { if (n === 'rey') { const k = e01((t - 89.7) / 1.2) * (1 - e01((t - 102.0) / 1.3)); if (k > 0) return [lerp(f[0], -0.4, k), lerp(f[1], 2.0, k)]; } return f; };
const ORDER2 = ['adit', 'sat', 'ucup', 'rey', 'budi', 'mawar'], CN = { sat, ucup, adit, rey, budi, mawar }, IDX = { adit: 0, sat: 1, ucup: 2, rey: 3, budi: 4, mawar: 5 };
const WALK_K = 1.17;       // clip phase per metre walked (P1: 1.08 phase/s at 0.92 m/s)
// ---- clearing end positions (S3 end) -> formation: position of character n at time t on the route (pure function of t) ----
const CL2 = { sat: [0.5, 0.95], ucup: [1.4, 0.95], adit: [-1.7, 0.15], rey: [1.7, 0.2], budi: [-0.6, -0.9], mawar: [3.3, 1.9] };       // relative to the pit (x, z): where everybody stands in S2-S3
const CLY2 = { sat: 0.4, ucup: -0.55, adit: 0.7, rey: -0.7, budi: 0.3, mawar: -0.35 };
const clW = (n) => { const p = DP.clone().add(V3(CL2[n][0], 0, CL2[n][1])); p.y = gYb(p.x, p.z); return p; };
function posOn(n, t) { const f = formAt(t)[n], s = Sg(t) + f[1], P = rW(s, f[0]), k = e01((t - 47.95 - 0.14 * IDX[n]) / 4.0); if (k < 1) P.lerp(clW(n), 1 - k); return { P, s, lat: f[0], k }; }
// cumulative walked distance per character on a 0.1 s grid from 47.5 s (jumps at cuts > 2.5 m are not counted): drives the walk-clip phase (no sliding feet) and "is it moving"
const DT0 = 47.5, DTN = 1500, DTAB = {};
for (const n of ORDER2) { const a = new Float32Array(DTN + 1); let prev = posOn(n, DT0).P; for (let i = 1; i <= DTN; i++) { const q = posOn(n, DT0 + i * 0.1).P, d = q.distanceTo(prev); a[i] = a[i - 1] + (d > 2.5 ? 0 : d); prev = q; } DTAB[n] = a; }
const Dd = (n, t) => { const x = cl((t - DT0) / 0.1 / DTN) * DTN, i = Math.min(DTN - 1, Math.floor(x)), f = x - i; return DTAB[n][i] * (1 - f) + DTAB[n][i + 1] * f; };
const Vd = (n, t) => Math.abs(Dd(n, t + 0.1) - Dd(n, t - 0.1)) / 0.2;
// place one character on the route: yaw = heading blended toward the camera (faces must be seen) or toward a focus point
function onRoute(C, n, t, { focus = null } = {}) {
  const a = posOn(n, t), P = a.P, heading = rYaw(a.s); let yaw = focus ? mixYaw(heading, yawFrom(P, focus), 0.35) : heading;        // heading only (no dependence on the lens): the lens finds the faces (cu), speaker and listener twist toward each other (twistPairs)
  yaw = mixYaw(CLY2[n], yaw, a.k); place(C, P, yaw); const v = Vd(n, t), w = ss(0.1, 0.35, v);
  play(C, 'standing_relax', t * 0.8 + IDX[n] * 1.3); if (w > 0.01) play(C, 'walk', walkPhase(C, Dd(n, t) + 0.3 + IDX[n] * 0.37), { weight: w });        // clip phase = metres walked (feet planted, no sliding)
  upright(C); return { P, yaw, v, s: a.s, lat: a.lat }; }

// ================= CLEARING (0-47.5 s): the pit of Part 1, the pipe end is opened, box + photo + note, the "aliran" debate =================
const GZ = () => DP.clone().add(V3(0, 1.1, 0.5)), AHEAD = (t) => rW(Sg(t) + 9, 0).add(V3(0, 1.35, 0));      // deterministic default gaze (never the lens: the lens adapts to the faces)
const OWN = [['ucup', ucup], ['sat', sat], ['rey', rey]];       // owners of SHOVELS[0..2] at the end of Part 1 (Ucup, Satria, Reyhan's cangkul)
const upQ = (yaw) => new THREE.Quaternion().setFromAxisAngle(upV, yaw);
function shovelAtRest(i) { const n = OWN[i][0], pp = clrPos(n), toPit = DP.clone().sub(pp).setY(0).normalize(), tip = pp.clone().addScaledVector(toPit, 0.45); tip.y = gYb(tip.x, tip.z);
  shovelPose(SHOVELS[i].group, tip, V3(-toPit.x * 0.1, 1, -toPit.z * 0.1), Math.atan2(toPit.x, toPit.z)); return SHOVELS[i].group.localToWorld(SHOVELS[i].palmA.clone()); }
const capW = () => { SITE.group.updateMatrixWorld(true); return PIPE.capWorld(V3()); };
const palmW = (C, P) => wpos(C, P + 'Palm'), pinchOf = (C, P) => (pinchPoint(C, P) || wpos(C, P + 'Palm'));      // paper is held at the pinch point of thumb + index (after every IK of that hand)
function boxHoldPose(t) { const f = basis(sat).f, k = e01((t - 14.8) / 0.8), p = at(sat, 'Spine02', 0.4 - 0.06 * k, 0.02 + 0.16 * k, -0.12 - 0.2 * k + 0.01 * Math.sin(t * 1.7)); return { p, q: upQ(Math.atan2(f.x, f.z)) }; }
const BOXG = () => { const p = clW('sat').add(V3(0.5, 0.0, 0.4)); p.y = gYb(p.x, p.z) + 0.001; return { p, q: upQ(0.5) }; };
function boxPoseAt(t) {               // returns the world pose of the box (and sets its parent chain): inside the pipe -> slides out -> lifted to Satria's chest -> set on the ground
  BOX.group.parent && BOX.group.parent.remove(BOX.group); PIPE.group.add(BOX.group); const slide = 0.24 * e01((t - 11.0) / 0.95); BOX.group.position.set(0.485 + slide, -0.0375, 0); BOX.group.rotation.set(0, 0, 0); SITE.group.updateMatrixWorld(true); BOX.group.updateMatrixWorld(true);
  const A = { p: BOX.group.getWorldPosition(V3()), q: BOX.group.getWorldQuaternion(new THREE.Quaternion()) }; scene.add(BOX.group); BOX.group.position.copy(A.p); BOX.group.quaternion.copy(A.q);
  if (t < 11.95) return; const H = boxHoldPose(t), G = BOXG(); let pose = A; if (t < 21.0) blendPose(BOX.group, A, H, e01((t - 11.95) / 1.0)); else if (t < 22.5) blendPose(BOX.group, H, G, e01((t - 21.0) / 1.5)); else { BOX.group.position.copy(G.p); BOX.group.quaternion.copy(G.q); } void pose; }
function clr2(t) {
  SITE.setDig(1, e01((t - 7.0) / 2.4)); PIPE.setCap(cl((t - 9.3) / 2.3)); SITE.group.updateMatrixWorld(true);
  const f = (C) => basis(C).f, pit = DP.clone(), end = capW();
  // ---- places: P1 end -> S2/S3 positions (Satria steps in first, then Adit, Reyhan, Budi, Mawar a little closer)
  const MV = { sat: [0.5, 2.3], ucup: [3.8, 5.0], adit: [1.5, 3.4], rey: [1.0, 3.0], budi: [1.8, 3.8], mawar: [3.0, 6.0] };
  for (const n of ORDER2) { const C = CN[n], A = clrPos(n), Bp = clW(n); walkTo(C, A, Bp, MV[n][0], MV[n][1], t, { yaw0: CLY[n], yaw1: CLY2[n] }); }
  for (const n of ORDER2) upright(CN[n]); { const dn = dlgNow(t + 0.02); twistPairs(t, SPKR, dn && t < 10 && (dn.spk === 'UCUP' || dn.lis === 'UCUP') ? 0.15 : 1.0); }      // body upright; speaker and listener turn toward each other (butir 19-20), 3/4 to the lens: faces stay readable
  boxPoseAt(t);
  // ---- shovels: stand in the ground where Part 1 left them; hands stay on the handles at the very start, Ucup and Reyhan dig the pipe end wider 6.9-9.2
  const hA = [0, 1, 2].map(shovelAtRest);
  const dugU = t >= 6.95 && t < 9.3, dugR = t >= 7.15 && t < 9.4; if (dugU) dig(ucup, SHOVELS[0], t, 0.0, 1.0); if (dugR) dig(rey, SHOVELS[2], t, 0.3, 1.0);
  const hr = (k) => k; void hr;
  // ---- Satria: "Tunggu dulu" (palm up), points at the pipe end, "Ada sesuatu di dalamnya"; then the cap, the box, the note
  { const k0 = 1 - ss(0.25, 0.7, t);
    if (t < 0.7) { reach(sat, 'R_', hA[1].clone().lerp(at(sat, 'Spine02', 0.3, -0.25, 0.1), 1 - k0)); reach(sat, 'L_', hA[1].clone().add(V3(0, 0.02, 0)).lerp(at(sat, 'Spine02', 0.3, 0.25, 0.1), 1 - k0)); }
    const stop = pulse(0.5, 2.2, t); if (stop > 0.01) hand(sat, 'L_', at(sat, 'Hip', 0.1, 0.22, 0.2).lerp(at(sat, 'Spine02', 0.45, 0.2, 0.28), stop), { n: f(sat) });
    const pt = pulse(2.3, 5.6, t); if (pt > 0.01) pointAt(sat, 'R_', end.clone().lerp(pit, 0.15 * (1 - pt)));
    const bk = pulse(3.9, 5.7, t); if (bk > 0.01) hand(sat, 'L_', at(sat, 'Hip', 0.1, 0.22, 0.2).lerp(at(sat, 'Spine02', 0.38, 0.1, 0.12 + 0.07 * Math.sin((t - 3.9) * 6)), bk), { n: V3(0, 1, 0) });
    const lean = 0.28 * (ss(7.2, 9.0, t) * (1 - ss(11.0, 12.0, t))) + 0.15 * pulse(2.4, 5.4, t) + 0.3 * pulse(21.0, 22.5, t); if (lean > 0.01) leanSpine(sat, f(sat), lean);
    // cap twist 9.2-10.8, cap lifted off 10.8-11.6, box out 11.0-11.95
    const cp = capW().add(V3(0, 0.05, 0)), tw = pulse(9.0, 11.7, t);
    if (tw > 0.01) { const circ = V3(Math.cos((t - 9.2) * 5) * 0.03, 0, Math.sin((t - 9.2) * 5) * 0.03).multiplyScalar(1 - ss(10.6, 10.9, t)); reach(sat, 'R_', at(sat, 'Hip', 0.2, -0.2, 0.2).lerp(cp.clone().add(circ), tw), V3(0, 1, 0)); reach(sat, 'L_', at(sat, 'Hip', 0.2, 0.2, 0.2).lerp(end.clone().add(V3(-0.12, 0.0, 0.12)), tw), V3(0, 1, 0)); }
    const ho = ss(11.5, 12.2, t) * (1 - ss(14.4, 14.9, t)), box = BOX.group.position.clone();
    if (ho > 0.01 && t >= 11.5) { const bp = BOX.group.getWorldPosition(V3()), sd = V3(0, 0, 1).applyQuaternion(BOX.group.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize(), ln = V3(sd.z, 0, -sd.x); reach(sat, 'R_', at(sat, 'Hip', 0.2, -0.2, 0.2).lerp(bp.clone().addScaledVector(ln, -0.12).add(V3(0, 0.02, 0)), ho), V3(0, 1, 0)); reach(sat, 'L_', at(sat, 'Hip', 0.2, 0.2, 0.2).lerp(bp.clone().addScaledVector(ln, 0.12).add(V3(0, 0.02, 0)), ho), V3(0, 1, 0)); }
    void box;
    // the note: right hand takes it from the box 14.5-15.5, holds it facing the lens until the end; left hand holds the box (-21), sets it down, later gestures
    if (t >= 14.9) { const np = at(sat, 'Spine02', 0.4, -0.12, 0.1 + 0.01 * Math.sin(t * 1.3)); reach(sat, 'R_', np, f(sat).clone().negate().setY(0.3)); setHand(sat, 'R_', t < 15.6 ? 'terbuka' : 'pinch', 1); if (t < 21.0) reach(sat, 'L_', BOX.group.getWorldPosition(V3()).add(V3(0, -0.04, 0)), V3(0, 1, 0)); }
    if (t >= 21.0 && t < 22.6) { const k = e01((t - 21.0) / 0.7) * (1 - e01((t - 22.0) / 0.6)); reach(sat, 'L_', at(sat, 'Hip', 0.2, 0.2, 0.2).lerp(BOX.group.getWorldPosition(V3()).add(V3(0, 0.03, 0)), Math.max(k, 0)), V3(0, 1, 0)); }
    if (t >= 22.6 && t < 42.0) { const sw = pulse(35.5, 38.0, t); if (sw > 0.01) hand(sat, 'L_', at(sat, 'Hip', 0.35, 0.3, 0.45 * sw), { n: V3(0, 1, 0) }); }
    const sh = pulse(42.5, 44.6, t); if (sh > 0.01) { shrug(sat, 0.7 * sh); tiltHead(sat, 0.12 * sh, 0, 0); }
    const far = pulse(45.0, 47.2, t); if (far > 0.01) hand(sat, 'L_', at(sat, 'Hip', 0.3, 0.2, 0.15).lerp(at(sat, 'Spine02', 0.7, 0.2, 0.2), far), { n: V3(0, 1, 0) }); }
  // ---- Ucup: hands on the shovel, then arms up "Buka, Kak! Buka!" (hops), digging, then takes the photo (13.4-14.9) and holds it; asks "orang-orang di foto ini siapa?" (holds it toward Satria)
  { const hp = (a, b, h) => (t > a && t < b ? Math.abs(Math.sin((t - a) / (b - a) * Math.PI * 3)) * h : 0), jump = hp(5.7, 7.0, 0.13);
    if (jump) { ucup.root.position.y += jump; ucup.root.updateMatrixWorld(true); }
    if (t < 3.8) { reach(ucup, 'R_', hA[0], V3(0, 1, 0)); reach(ucup, 'L_', hA[0].clone().add(V3(0, 0.02, 0)), V3(0, 1, 0)); }
    else if (t < 6.95) { const k = pulse(5.2, 6.9, t); if (t < 5.2) { /* idle */ } else for (const P of ['L_', 'R_']) hand(ucup, P, at(ucup, 'Head', 0.12, S_P(P) * 0.3, 0.1 + 0.12 * Math.abs(Math.sin(t * 9)) * k).lerp(at(ucup, 'Hip', 0.2, S_P(P) * 0.2, 0.2), 1 - k)); }
    const lnU = 0.1 * ss(9.5, 11.0, t) * (1 - ss(13.2, 14.0, t)); if (lnU > 0.001 && !dugU) leanSpine(ucup, f(ucup), lnU);
    if (t >= 13.2) { const take = ss(13.3, 14.2, t), pp = t < 14.9 ? null : null; void pp; const hold = at(ucup, 'Spine02', 0.28, -0.13, 0.12), lift = pulse(39.3, 41.9, t), toS = at(ucup, 'Spine02', 0.45, -0.1, 0.32);
      const tgt = hold.clone().lerp(toS, lift); if (t < 14.2) reach(ucup, 'R_', BOX.group.getWorldPosition(V3()).add(V3(0.0, 0.14, 0.0)).lerp(tgt, take), V3(0, 1, 0)); else reach(ucup, 'R_', tgt, V3(0, 1, 0)); setHand(ucup, 'R_', t < 14.0 ? 'terbuka' : 'pinch', 1); } }
  // ---- Reyhan: slumps (Part 1 end), later the debate: "aliran musik?" (sways), "aliran dana" (rubs fingers), "gue mau ikut" (points to himself)
  { const sl = 1 - ss(0.0, 1.4, t); if (sl > 0.01) { shrug(rey, 0.8 * sl); tiltHead(rey, 0.15 * sl, 0.18 * sl, 0); }
    if (t < 0.7) { reach(rey, 'R_', hA[2], V3(0, 1, 0)); }
    const q1 = pulse(21.0, 22.4, t); if (q1 > 0.01) { shrug(rey, 0.6 * q1); tiltHead(rey, 0.18 * q1, 0, 0); }
    const mu = pulse(22.9, 24.1, t); if (mu > 0.01) { for (const P of ['L_', 'R_']) hand(rey, P, at(rey, 'Hip', 0.4, S_P(P) * 0.35 + Math.sin(t * 6) * 0.1 * S_P(P), 0.6 + 0.12 * Math.sin(t * 6 + S_P(P))), { n: V3(0, 1, 0) }); leanSpine(rey, f(rey), 0.04 * Math.sin(t * 6)); }
    const dn = pulse(24.3, 25.3, t); if (dn > 0.01) rubHands(rey, t);
    const me = pulse(25.5, 26.7, t); if (me > 0.01) hand(rey, 'R_', at(rey, 'Spine02', 0.3, 0.0, 0.0).lerp(at(rey, 'Hip', 0.2, -0.3, 0.2), 1 - me), { n: V3(0, 1, 0) });
    const lk = pulse(70.0, 71.4, t) * 0; void lk; }
  // ---- Adit: "Bukan." chop, glasses, finger up (aliran air), arms crossed + chin up, points at the photo
  { const ch = pulse(26.7, 28.2, t); if (ch > 0.01) hand(adit, 'R_', at(adit, 'Hip', 0.3, -0.25, 0.3).lerp(at(adit, 'Spine02', 0.45, -0.1, 0.05 + 0.1 * Math.sin((t - 26.7) * 8)), ch), { n: V3(0, 0, 1) });
    const gl = pulse(28.4, 29.6, t); if (gl > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(at(adit, 'Hip', 0.3, -0.1, 0.4), 1 - gl));
    const fu = pulse(29.6, 30.9, t); if (fu > 0.01) pointAt(adit, 'R_', wpos(adit, 'Head').add(V3(0, 1.0, 0.2)));
    const ac = pulse(34.7, 36.3, t); if (ac > 0.01) { armsCrossed(adit); tiltHead(adit, 0, -0.07 * ac, 0); }
    const ph = pulse(36.4, 38.6, t); if (ph > 0.01) pointAt(adit, 'R_', palmW(ucup, 'R_')); }
  // ---- Budi: "Air? Maksudnya kita disuruh mencari sungai?" scratches his head, then thinks; Mawar: arms crossed, glances at her nails
  { const sc = pulse(31.2, 34.0, t); if (sc > 0.01) scratchHead(budi, 'R_', t, sc); tiltHead(budi, 0.12 * pulse(31.2, 33.0, t), 0, 0);
    const mc = pulse(20.5, 30.0, t); if (mc > 0.01) { armsCrossed(mawar); }
    const mh = pulse(36.0, 39.0, t); if (mh > 0.01) hand(mawar, 'R_', at(mawar, 'Head', 0.02, -0.12, 0.14).lerp(at(mawar, 'Hip', 0.2, -0.2, 0.3), 1 - mh)); }
  // ---- props in hand
  { PHOTO.group.visible = t >= 13.3; if (t >= 13.3) { const tk = e01((t - 13.4) / 1.1), rise = e01((t - 13.3) / 0.6), bp = BOX.group.getWorldPosition(V3()), fromBox = bp.clone().add(V3(0, 0.05 + 0.08 * rise, 0)), hold = pinchOf(ucup, 'R_').add(V3(0.0, 0.055, 0.0)), pos = fromBox.lerp(hold, tk);
      const yawC = yawFrom(pos, cam.position); PHOTO.group.position.copy(pos); PHOTO.group.quaternion.copy(upQ(yawC)).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -0.25)); PHOTO.group.scale.setScalar(1 + 0.25 * pulse(39.4, 42.0, t)); }
    NOTE.group.visible = t >= 14.3; if (t >= 14.3) { const tk = e01((t - 14.5) / 1.0), rise = e01((t - 14.3) / 0.5), bp = BOX.group.getWorldPosition(V3()), fromBox = bp.clone().add(V3(0, 0.04 + 0.1 * rise, 0)), hold = pinchOf(sat, 'R_').add(V3(0.0, 0.085, 0.0)), pos = fromBox.lerp(hold, tk);
      NOTE.group.position.copy(pos); NOTE.group.quaternion.copy(upQ(yawFrom(pos, cam.position))).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -0.2)); NOTE.group.scale.setScalar(1.6); }
    BOX.group.visible = t >= 10.9; BOX.setLid(e01((t - 12.4) / 0.9)); }
  // ---- gaze + faces: everyone looks at the speaker (or at what is being handled), faces turned to the lens by the yaw blend
  const who = speaker(t), foc = (t < 12 ? end : t < 21 ? BOX.group.getWorldPosition(V3()) : null);
  for (const n of ORDER2) { const C = CN[n]; if (t < 0.9 && n !== 'sat') { lookAtPoint(C, pit.clone().add(V3(0, -0.3, 0)), 0.7); continue; }
    if (n === 'sat') { if (t >= 14.9 && t < 21) lookAtPoint(sat, NOTE.group.position, 0.75); else if (t < 2.2) lookAtPoint(sat, headOf(rey), 0.5); else if (t < 12) lookAtPoint(sat, end, 0.7); else if (who && who !== sat) lookAtPoint(sat, headOf(who), 0.6); else lookAtPoint(sat, GZ(), 0.35); continue; }
    if (t >= 6.9 && t < 9.3 && (n === 'ucup' || n === 'rey')) { lookAtPoint(C, end, 0.7); continue; }
    if (t >= 7.4 && t < 21 && foc) lookAtPoint(C, t < 12 ? end : BOX.group.getWorldPosition(V3()), 0.65); else if (who && who !== C) lookAtPoint(C, headOf(who), 0.6); else if (t >= 39.3 && n === 'ucup') lookAtPoint(C, headOf(sat), 0.6); else lookAtPoint(C, GZ(), 0.3); }
  const px = (a, b) => t >= a && t < b;
  face(sat, t, { expr: exOf([[2.2, 'serious'], [3.4, 'thinking'], [5.6, 'surprised'], [9.4, 'excited'], [12.4, 'surprised'], [15.6, 'excited'], [21, 'thinking'], [29.7, 'neutral'], [34.6, 'confused'], [39.3, 'thinking'], [42.1, 'neutral'], [44.5, 'embarrassed'], [47.6, 'neutral']], t), seed: 0.3 });
  face(ucup, t, { expr: exOf([[5.7, 'curiga'], [7.0, 'ketawa'], [9.3, 'senang'], [13.4, 'kaget'], [20.9, 'senang'], [26.9, 'bingung'], [39.3, 'normal'], [42.2, 'bingung'], [47.6, 'normal']], t) });
  face(rey, t, { mouth: px(0, 1.6) || px(21, 22.5) ? 'sad' : px(22.5, 26.9) ? 'open' : 'smile', brows: px(21, 22.4) ? 'up' : undefined });
  face(adit, t, { mouth: px(26.9, 30.9) || px(34.5, 39.1) ? 'smile' : 'flat', brows: px(29.6, 30.9) || px(36.4, 38.6) ? 'up' : undefined });
  face(budi, t, { mouth: px(31.1, 34.4) ? 'open' : 'flat', brows: px(31.1, 34.4) ? 'up' : undefined });
  face(mawar, t, { expr: exOf([[9.3, 'bored'], [20.9, 'surprised'], [28, 'cuek'], [36, 'bored'], [47.6, 'cuek']], t) });
}

// camera helper for the clearing: medium shot of character n at its S2/S3 place, from the lens side (+z); dx = sideways offset of the camera (faces must be seen)
const M2 = (t, n, d, dx = 1.2, fov = 36, ease = 'flow', ty = 1.1) => { const p = clW(n); return K(t, V3(p.x + dx, p.y + 1.45, p.z + d), V3(p.x - dx * 0.15, p.y + ty, p.z), fov, ease); };
const DPK = (t, cx, cy, cz, tx, ty, tz, fov = 36, ease = 'flow') => K(t, V3(DP.x + cx, cy, DP.z + cz), V3(DP.x + tx, ty, DP.z + tz), fov, ease);
const lerpHex = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
// light: P1's banyan preset (siang) drifting to a warmer afternoon; the forest is moister and the haze closes in (fogNear/fogFar); every number is a function of t
const LIGHTT = (t) => { const p = cl(t / 196), f = ss(46, 50, t); return { sunCol: lerpHex('#ffd9b0', '#ffc294', p), sun: lerp(0.85, 0.95, p), fog: lerpHex('#cfd0dc', '#dccdd2', p), sat: lerp(0.40, 0.46, p), ex: 0.83, liftR: 0.01, liftG: 0.012, liftB: 0.024, shA: 0.05, fogNear: lerp(24, 16, f) - 5 * ss(100, 196, t), fogFar: lerp(110, 92, f) - 26 * ss(100, 196, t) }; };
const LIGHT2 = { cool: 0.1 };
// ================= world dispatch: one call per frame from every scene's perform() =================
const SUN_EL = (t) => lerp(0.68, 0.46, cl(t / 196));              // sun elevation (rad): noon-ish -> afternoon, slow
const SUN_AZ = Math.atan2(0.4, 0.72);
function world2(t, c) {
  const forest = t >= 47.0; FOREST.visible = forest; BAMBOO.update(t); BAMBOO2.update(t); CH.update(t); FLOOR.update(t); TRAIL.group.visible = forest;
  for (const m of MUD) m.visible = forest && t >= 70 && t < 106;
  if (SKY2) SKY2.position.copy(cam.position);
  // sun: its direction drifts a little (shadows lengthen); the shadow camera is re-aimed at the same target
  { const sd = globalThis.SKYMESH && globalThis.SKYMESH.material.uniforms.sun.value, el = SUN_EL(t), h = Math.cos(el); if (sd) { sd.set(Math.cos(SUN_AZ) * h, Math.sin(el), Math.sin(SUN_AZ) * h); if (c) WORLD.focus(c.tgt.x, c.tgt.z, 9); } }
  if (t < 47.5) clr2(t); else trk(t);
  if ((t >= 108.0 && t < 111.09) || (t >= 114.03 && t < 116.4) || (t >= 132.17 && t < 135.89)) for (const n of ORDER2) { CN[n].root.visible = CN[n].blob.visible = false; }      // object inserts (carved stones): nobody stands between the lens and the stone
}

// ---- camera helpers for the forest: everything relative to the route (s, lateral), so the scene files stay short ----
const RC = (t, sA, latA, hA, sT, latT, hT, fov = 36, ease = 'flow') => { const a = rW(sA, latA), b = rW(sT, latT); return K(t, V3(a.x, a.y + hA, a.z), V3(b.x, b.y + hT, b.z), fov, ease); };
// group-relative walking shot: camera `aheadD` m ahead (negative = behind) of the group centre, looking at the point `tgtLead` m from the centre
const walkKeys = (t0, t1, aheadD, latA, hA, tgtLead, latT, fov = 38, dt = 1.5, hT = 1.1) => { const ks = [], n = Math.max(1, Math.round((t1 - t0) / dt)); for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, s = Sg(t); ks.push(RC(t, s + aheadD, latA, hA, s + tgtLead, latT, hT, fov, 'flow')); } return ks; };
// character-relative shot: camera `d` m ahead of character n along the route (lateral offset `lat`), looking at the character (follows it while walking)
const charKeys = (t0, t1, n, d, lat = 0.3, h = 1.5, fov = 34, dt = 1.5, ty = 1.1) => { const ks = [], m = Math.max(1, Math.round((t1 - t0) / dt)); for (let i = 0; i <= m; i++) { const t = t0 + (t1 - t0) * i / m, a = posOn(n, t), c = rW(a.s + d, a.lat + lat), p = a.P; ks.push(K(t, V3(c.x, c.y + h, c.z), V3(p.x, p.y + ty, p.z), fov, i === 0 ? 'inout' : 'flow')); } return ks; };

// ================= FOREST (47.5 s on): the group walks the route; bamboo, the hose scare, the old channel with the symbol and the second clue, then the climb along the channel =================
let HR = null;
function hoseUpdate(t, H) {          // H = where Reyhan's hand holds the nozzle end (or null); returns nothing, sets the tube
  if (!HR) { const o = rW(RS.hose, -1.0), yy = rYaw(RS.hose) + 1.15; HR = HOSE.snakePath(o, V3(Math.sin(yy), 0, Math.cos(yy)), { len: 2.5, amp: 0.3, waves: 2.2, heightAt: gYw }); }
  const k = H ? e01((t - 90.0) / 0.9) * (1 - e01((t - 99.3) / 0.9)) : 0; if (k < 0.001) { HOSE.setPath(HR); return; }
  const tail = HR[0], N = HR.length - 1, pts = HR.map((p, i) => { const u = i / N, hang = tail.clone().lerp(H, u); hang.y += -0.55 * Math.sin(Math.PI * u) * (1 - u * 0.2) + 0.0; hang.y = Math.max(hang.y, gYw(hang.x, hang.z) + 0.04); return p.clone().lerp(hang, k); }); HOSE.setPath(pts); }
function bump(C, dy) { if (dy > 0.001) { C.root.position.y += dy; C.root.updateMatrixWorld(true); } }
const hopW = (t, a, b, h) => (t > a && t < b ? Math.abs(Math.sin((t - a) / (b - a) * Math.PI)) * h : 0);
function trk(t) {
  CH.group.updateMatrixWorld(true); const symW = CH.symbolWorld(V3()), txtW = CH.textStone.getWorldPosition(V3()), hoseW = rW(RS.hose, -1.0).add(V3(0, 0.1, 0));
  const foc = t < 82.0 ? null : t < 103.5 ? hoseW : t < 111.5 ? null : t < 129.0 ? symW : t < 159 ? txtW : null, R = {};
  for (const n of ORDER2) R[n] = onRoute(CN[n], n, t, { focus: foc });
  twistPairs(t, SPKR, 0.75);      // torso yaw before maps/hands/gestures (otherwise the twist drags the hands off)
  const who = speaker(t), px = (a, b) => t >= a && t < b;
  const F = (C) => basis(C).f;
  // ---- the map: Adit leads with it (47.6-82.4) and compares it with the symbol (114.2-117.8)
  if (t < 82.4 || px(114.2, 117.8)) { const pt = pulse(50.8, 53.6, t) * (t < 53 ? 1 : 0) + pulse(54.0, 56.4, t), pf = pt > 0.01 && t < 60; const MG = mapGrip(adit, t, { show: true, scale: 0.5, free: pf ? ['R_'] : [] }); if (pf) pointFrom(adit, 'R_', MG.eR, rW(Sg(t) + 12, 0).add(V3(0, 1.2, 0)), pt); }
  // ---- S4 47.6-59: leaving the clearing: Satria points at the way, Reyhan stretches, Mawar checks her shoes
  { const sw = pulse(49.8, 52.0, t); if (sw > 0.01) pointAt(sat, 'R_', rW(Sg(t) + 12, 0.5).add(V3(0, 1.0, 0)));
    const nr = pulse(56.2, 58.6, t); if (nr > 0.01) { hand(sat, 'R_', at(sat, 'Hip', 0.3, -0.25, 0.4).lerp(at(sat, 'Spine02', 0.5, -0.15, 0.15), nr), { n: V3(0, 1, 0) }); }
    const mw = pulse(50.0, 52.5, t); if (mw > 0.01) { tiltHead(mawar, 0.1 * mw, 0.12 * mw, 0); } }
  // ---- S5 59.3-72: "bikin sendiri aja" (Reyhan sweeps the arm: draws a river), Adit "bukan cara kerja..." glasses, Budi thinks then proud, Reyhan pats Budi
  { const sw = pulse(59.4, 61.2, t); if (sw > 0.01) hand(rey, 'R_', at(rey, 'Hip', 0.3, -0.3, 0.4).lerp(at(rey, 'Hip', 0.6, -0.9 + 1.6 * ss(59.5, 61.0, t), 0.35), sw), { n: V3(0, 1, 0) });
    const gl = pulse(61.9, 63.7, t); if (gl > 0.01) { hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(at(adit, 'Hip', 0.3, -0.1, 0.4), 1 - gl)); tiltHead(adit, 0, -0.1 * gl, 0); }
    const bc = pulse(64.4, 66.0, t); if (bc > 0.01) hand(budi, 'R_', at(budi, 'Head', 0.1, -0.05, -0.12).lerp(at(budi, 'Hip', 0.3, -0.2, 0.2), 1 - bc), { n: V3(0, 1, 0) });
    const bm = pulse(66.2, 67.6, t); if (bm > 0.01) rubHands(budi, t);        // gag (Budi, money): rubs his fingers at "harta karun sendiri"
    const bp = pulse(67.7, 68.7, t); if (bp > 0.01) { handsOnHips(budi); leanSpine(budi, F(budi), -0.1 * bp); }
    const pat = pulse(69.2, 71.0, t); if (pat > 0.01) hand(rey, 'R_', at(rey, 'Hip', 0.3, -0.3, 0.4).lerp(wpos(budi, 'Head').add(V3(0, 0.05, 0)), pat), { n: V3(0, 1, 0) });
    const wg = pulse(70.6, 71.9, t); if (wg > 0.01) hand(rey, 'L_', at(rey, 'Head', 0.1, 0.1, 0.25 + 0.04 * Math.sin(t * 14)).lerp(at(rey, 'Hip', 0.3, 0.3, 0.3), 1 - wg), { n: V3(0, 1, 0) }); }
  // ---- S6 72.5-81.7 narrow muddy path: Mawar holds her skirt up, fans herself, steps carefully; Satria calms her
  { const sk = pulse(72.6, 79.2, t); if (sk > 0.01) { for (const P of ['L_', 'R_']) hand(mawar, P, at(mawar, 'Hip', 0.12, S_P(P) * 0.3, -0.12 + 0.05 * Math.sin(t * 4 + S_P(P))).lerp(at(mawar, 'Hip', 0.2, S_P(P) * 0.2, 0.0), 1 - sk), { n: V3(0, 1, 0) }); tiltHead(mawar, 0.1 * sk, 0.1 * sk, 0.08 * Math.sin(t * 2.2)); }
    const ca = pulse(79.4, 81.4, t); if (ca > 0.01) { hand(sat, 'R_', at(sat, 'Hip', 0.3, -0.3, 0.4).lerp(at(sat, 'Spine02', 0.5, -0.2, 0.1), ca), { n: V3(0, 1, 0) }); tiltHead(sat, 0, 0.05, 0.2 * ca); } }
  // ---- S7 81.8-103.3 the snake scare
  const hoseOn = t >= 79.5 && t < 104.5; HOSE.group.visible = hoseOn;
  if (t >= 80.0 && t < 104.5) {
    const up = pulse(82.3, 84.2, t); if (up > 0.01) pointAt(ucup, 'R_', hoseW);
    const j1 = hopW(t, 83.04, 83.6, 0.14), j2 = hopW(t, 83.78, 84.3, 0.12), j3 = hopW(t, 85.22, 85.8, 0.1); for (const n of ['sat', 'ucup', 'rey', 'budi', 'mawar']) bump(CN[n], j1 + j2 + j3);
    const pa = pulse(83.0, 86.0, t); if (pa > 0.01) { for (const P of ['L_', 'R_']) { hand(rey, P, at(rey, 'Head', 0.2, S_P(P) * 0.3, 0.1 + 0.1 * Math.abs(Math.sin(t * 9))).lerp(at(rey, 'Hip', 0.2, S_P(P) * 0.3, 0.2), 1 - pa), { n: V3(0, 1, 0) }); hand(mawar, P, at(mawar, 'Head', 0.18, S_P(P) * 0.12, -0.08).lerp(at(mawar, 'Hip', 0.2, S_P(P) * 0.3, 0.2), 1 - pa), { n: V3(0, 1, 0) }); hand(budi, P, at(budi, 'Spine02', 0.25, S_P(P) * 0.12, 0.0).lerp(at(budi, 'Hip', 0.2, S_P(P) * 0.3, 0.2), 1 - pa), { n: V3(0, 1, 0) }); } shrug(adit, 0.0); }
    const ca = pulse(85.9, 88.2, t); if (ca > 0.01) { for (const P of ['L_', 'R_']) hand(sat, P, at(sat, 'Hip', 0.2, S_P(P) * 0.3, 0.2).lerp(at(sat, 'Spine02', 0.5, S_P(P) * 0.28, 0.0), ca), { n: V3(0, -1, 0) }); }
    const pu2 = pulse(88.0, 89.5, t); if (pu2 > 0.01) pointAt(ucup, 'R_', hoseW);
    const H = at(rey, 'Hip', 0.35, -0.55, 0.8 + 0.12 * Math.sin(t * 3.1) * pulse(91, 98, t)); const lift = e01((t - 90.0) / 0.9) * (1 - e01((t - 99.3) / 0.9)); if (lift > 0.01) { reach(rey, 'R_', at(rey, 'Hip', 0.3, -0.3, 0.2).lerp(H, lift)); hoseUpdate(t, H); } else hoseUpdate(t, null);
    const dr = pulse(91.4, 94.2, t); if (dr > 0.01) { hand(rey, 'L_', at(rey, 'Spine02', 0.1, 0.0, 0.1).lerp(at(rey, 'Hip', 0.3, 0.3, 0.3), 1 - dr), { n: V3(0, 1, 0) }); tiltHead(rey, 0.2 * dr, 0.2 * dr, 0); }
    const sn = pulse(95.4, 97.4, t); if (sn > 0.01) hand(ucup, 'R_', at(ucup, 'Hip', 0.4, -0.15, 0.5 + 0.1 * Math.sin(t * 7)).lerp(at(ucup, 'Hip', 0.2, -0.3, 0.2), 1 - sn), { n: V3(0, 1, 0) });
    const sc = pulse(98.0, 100.2, t); if (sc > 0.01) { pointAt(adit, 'R_', wpos(adit, 'Head').add(V3(0, 0.9, 0.2))); tiltHead(adit, 0, -0.1 * sc, 0); }
    const cl2 = pulse(101.0, 103.2, t); if (cl2 > 0.01) { clap(rey, t, 5); tiltHead(rey, 0.15 * cl2, 0, 0); } }
  // ---- gags (small, inside the VO; list in CATATAN_PERBAIKAN): Adit pushes his glasses sheepishly at "ahli selang" 101.6; Adit taps his chin 139.7; Budi acts thirsty 149; Budi nods slowly at the punchline 158;
  //      Ucup hop-skips ahead while the others get tired 160-176; Mawar pats her hair while climbing 161
  { const gl = pulse(101.6, 103.2, t); if (gl > 0.01) { hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(at(adit, 'Hip', 0.3, -0.1, 0.4), 1 - gl)); tiltHead(adit, 0.08 * gl, -0.1 * gl, 0); }
    const ch = pulse(139.7, 142.2, t); if (ch > 0.01) { hand(adit, 'R_', at(adit, 'Head', 0.11, -0.03, -0.13).lerp(at(adit, 'Hip', 0.3, -0.2, 0.4), 1 - ch), { n: V3(0, 1, 0) }); tiltHead(adit, 0.0, 0.08 * ch, 0); }
    const th = pulse(149.0, 151.8, t); if (th > 0.01) { hand(budi, 'R_', at(budi, 'Spine02', 0.26, -0.04, 0.2).lerp(at(budi, 'Hip', 0.3, -0.2, 0.4), 1 - th), { n: V3(0, 1, 0) }); tiltHead(budi, -0.12 * th, 0, 0.1 * Math.sin(t * 5) * th); }
    const nd = pulse(158.1, 158.97, t); if (nd > 0.01) tiltHead(budi, 0.12 * Math.sin((t - 158.1) * 6) * nd, 0, 0);
    if (t >= 160 && t < 176) { const ph = ((t - 160) % 1.6) / 1.6; bump(ucup, 0.055 * Math.sin(Math.PI * ph) * ss(160, 161, t) * (1 - ss(174, 176, t))); }
    const hp = pulse(161.0, 163.2, t); if (hp > 0.01) { hand(mawar, 'R_', at(mawar, 'Head', 0.02, -0.12, 0.16 + 0.02 * Math.sin(t * 6)).lerp(at(mawar, 'Hip', 0.2, -0.2, 0.3), 1 - hp)); tiltHead(mawar, 0.0, 0.1 * hp, 0.1 * hp); } }
  // ---- S8 103.5-129: the channel: Satria points, Adit crouches to the symbol and shows the map, Reyhan draws three waves in the air, Budi waves both hands, Adit finger up, Reyhan slow-claps
  { const sp1 = pulse(111.3, 113.7, t); if (sp1 > 0.01) pointAt(sat, 'R_', rW(RS.chan0 + 2, -1.5).add(V3(0, 0.3, 0)));
    const cr = pulse(114.3, 117.7, t); if (cr > 0.01) { leanSpine(adit, F(adit), 0.18 * cr); }
    const wv = pulse(118.1, 120.6, t); if (wv > 0.01) { const w = Math.sin((t - 118.1) * 7); hand(rey, 'R_', at(rey, 'Hip', 0.3, -0.3, 0.4).lerp(symW.clone().add(V3(0, 0.45, 0)).addScaledVector(rFrame(RS.sym).t, 0.28 * w).add(V3(0, 0.05 * Math.cos((t - 118.1) * 14), 0)), wv), { n: V3(0, 1, 0) }); leanSpine(rey, F(rey), 0.08 * wv); }
    const om = pulse(121.1, 122.9, t); if (om > 0.01) { for (const P of ['L_', 'R_']) hand(budi, P, at(budi, 'Spine02', 0.38, S_P(P) * 0.22, -0.05 + 0.1 * Math.sin(t * 8 + S_P(P) * 1.5)).lerp(at(budi, 'Hip', 0.2, S_P(P) * 0.3, 0.2), 1 - om), { n: V3(0, 1, 0) }); }
    const fu = pulse(123.2, 125.2, t); if (fu > 0.01) { pointAt(adit, 'R_', wpos(adit, 'Head').add(V3(0, 0.9, 0.1))); tiltHead(adit, 0, -0.12 * fu, 0); }
    const cp = pulse(125.9, 128.9, t); if (cp > 0.01) { clap(rey, t, 3.3); }
    // S9 129.3-159
    const sh = pulse(129.4, 130.9, t); if (sh > 0.01) hand(adit, 'R_', at(adit, 'Hip', 0.2, -0.3, 0.3).lerp(at(adit, 'Spine02', 0.55, -0.1, 0.25), sh), { n: V3(0, 0, 1) });
    const rd = pulse(131.1, 136.0, t); if (rd > 0.01) { pointAt(adit, 'R_', txtW.clone().add(V3(0, 0.1, 0))); leanSpine(adit, F(adit), 0.1 * rd); }
    const bb = pulse(136.0, 139.6, t); if (bb > 0.01) { for (const P of ['L_', 'R_']) hand(budi, P, at(budi, 'Spine02', 0.3, S_P(P) * 0.35, 0.3).lerp(at(budi, 'Hip', 0.2, S_P(P) * 0.3, 0.2), 1 - bb), { n: V3(0, 1, 0) }); tiltHead(budi, 0.15 * bb, 0, 0.1 * bb); }
    const ex = pulse(139.9, 144.6, t); if (ex > 0.01) { pointAt(adit, 'R_', rW(Sg(t) + 14, 0.5).add(V3(0, 0.6, 0))); }
    const sc = pulse(145.2, 147.9, t); if (sc > 0.01) { hand(sat, 'R_', at(sat, 'Hip', 0.2, -0.2, 0.2).lerp(at(sat, 'Spine02', 0.5, -0.15, 0.2), sc), { n: V3(0, 1, 0) }); tiltHead(sat, 0, 0.1 * Math.sin((t - 145.2) * 5) * sc, 0); }
    const th = pulse(148.4, 151.6, t); if (th > 0.01) { hand(budi, 'R_', at(budi, 'Head', 0.12, -0.05, -0.2).lerp(at(budi, 'Hip', 0.2, -0.3, 0.2), 1 - th), { n: V3(0, 1, 0) }); tiltHead(budi, 0.12 * th, 0.1 * th, 0); }
    const pt2 = pulse(152.2, 154.7, t); if (pt2 > 0.01) hand(sat, 'L_', at(sat, 'Hip', 0.2, 0.2, 0.2).lerp(wpos(budi, 'Spine02').add(V3(0, 0.1, 0)), pt2 * 0.8), { n: V3(0, 1, 0) });
    const bw = pulse(155.1, 156.4, t); if (bw > 0.01) tiltHead(budi, 0.2 * bw, 0, 0.12 * bw);
    const dp = pulse(156.6, 158.8, t); if (dp > 0.01) { shrug(sat, 0.8 * dp); tiltHead(sat, 0.1 * dp, 0, 0); } }
  // ---- S10 159-196: the climb. Tired but sure: Satria raises a fist, Reyhan holds his back / limps, Adit glasses, Reyhan points at Adit, Mawar hand on forehead, Budi wipes his brow
  { const bw = pulse(160.4, 163.2, t); if (bw > 0.01) hand(budi, 'R_', at(budi, 'Head', 0.12, -0.05, 0.12).lerp(at(budi, 'Hip', 0.3, -0.2, 0.3), 1 - bw), { n: V3(0, 1, 0) });
    const fi = pulse(171.3, 174.0, t); if (fi > 0.01) pointAt(sat, 'R_', rW(Sg(t) + 14, 0.5).add(V3(0, 1.4, 0)));
    const lb = pulse(174.6, 179.8, t); if (lb > 0.01) { hand(rey, 'R_', at(rey, 'Hip', -0.2, -0.2, 0.08), { n: V3(0, 1, 0) }); leanSpine(rey, F(rey), -0.12 * lb); tiltHead(rey, 0.15 * lb, 0.1 * lb, 0); const wv = pulse(177.0, 178.6, t); if (wv > 0.01) hand(rey, 'L_', at(rey, 'Hip', 0.4, 0.3, 0.2 + 0.2 * Math.sin((t - 177) * 6)), { n: V3(0, 1, 0) }); }
    const gl = pulse(180.4, 182.5, t); if (gl > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.12, -0.06, -0.02).lerp(at(adit, 'Hip', 0.3, -0.1, 0.4), 1 - gl));
    const pa = pulse(183.3, 185.2, t); if (pa > 0.01) pointAt(rey, 'R_', wpos(adit, 'Head'));
    const ci = pulse(185.9, 187.2, t); if (ci > 0.01) { tiltHead(adit, 0, -0.14 * ci, 0); }
    const mf = pulse(187.7, 191.4, t); if (mf > 0.01) { hand(mawar, 'R_', at(mawar, 'Head', 0.1, -0.05, 0.1).lerp(at(mawar, 'Hip', 0.2, -0.2, 0.3), 1 - mf), { n: V3(0, 1, 0) }); tiltHead(mawar, 0.15 * mf, 0.12 * mf, 0); }
    const bt = pulse(192.0, 194.8, t); if (bt > 0.01) { hand(budi, 'R_', at(budi, 'Head', 0.12, -0.05, 0.08 + 0.02 * Math.sin(t * 6)).lerp(at(budi, 'Hip', 0.3, -0.2, 0.3), 1 - bt), { n: V3(0, 1, 0) }); } }
  if (t >= 159) { for (const n of ['rey', 'budi', 'mawar']) { const C = CN[n]; if (t < 192) leanSpine(C, F(C), 0.05 * ss(159, 175, t)); } }
  // ---- gaze + faces
  for (const n of ORDER2) { const C = CN[n]; let tg = null, w = 0.5; if (who && who !== C) tg = headOf(who);
    if (t >= 114.3 && t < 118 && n === 'adit') { tg = symW.clone().add(V3(0, 0.3, 0)); w = 0.7; } else if (t >= 131 && t < 136 && n === 'adit') { tg = txtW; w = 0.7; }
    else if (t >= 82.3 && t < 103.5 && !(who && who !== C)) { tg = hoseW; w = 0.6; }
    else if (t >= 89.5 && t < 99 && n === 'rey') { tg = hoseW.clone().add(V3(0, 0.6, 0)); w = 0.6; }
    else if (!tg && t < 82.4 && t > 59) { tg = n === 'adit' ? wpos(adit, 'Spine02').add(F(adit).clone().multiplyScalar(0.3)) : AHEAD(t); w = n === 'adit' ? 0.5 : 0.25; }
    let dfl = false; if (!tg) { tg = AHEAD(t); dfl = true; } if (dfl) w = n === 'mawar' || n === 'sat' ? 0.35 : 0.3; lookAtPoint(C, tg, w); }
  face(sat, t, { expr: exOf([[50, 'thinking'], [59, 'neutral'], [72.5, 'happy'], [79.4, 'annoyed'], [81.8, 'neutral'], [84, 'shocked'], [85.9, 'surprised'], [88, 'serious'], [89.6, 'shocked'], [95, 'embarrassed'], [103.5, 'tired'], [111.3, 'surprised'], [118, 'excited'], [129, 'happy'], [145, 'neutral'], [152, 'thinking'], [156.4, 'smug'], [171, 'neutral'], [174.5, 'determined'], [187, 'tired'], [196.6, 'tired']], t), seed: 0.3 });
  face(ucup, t, { expr: exOf([[60, 'senang'], [82.0, 'normal'], [83.1, 'kaget'], [86, 'cemas'], [89.6, 'bingung'], [95.2, 'malu'], [97.6, 'bingung'], [111, 'normal'], [129, 'senang'], [159, 'normal'], [187, 'lelah'], [196.6, 'lelah']], t) });
  face(rey, t, { mouth: px(174, 180) ? 'sad' : px(59, 62) || px(68.8, 72.3) || px(89.5, 95.5) || px(100.5, 103.4) || px(118, 121) || px(125.6, 129) || px(183, 186) ? 'smile' : 'flat', brows: px(83, 88) ? 'up' : px(174, 180) ? 'sad' : undefined });
  face(adit, t, { mouth: px(61.5, 64) || px(97.8, 100.5) || px(114, 118) || px(123, 125.5) || px(129, 136) || px(139.6, 145) || px(180, 183) || px(185.5, 187.5) ? 'smile' : 'flat', brows: px(97.8, 100.5) || px(123, 125.5) || px(185.5, 187.5) || px(83, 88) ? 'up' : undefined });
  face(budi, t, { mouth: px(64, 68.7) || px(121, 123) || px(135.9, 139.8) || px(148.2, 152) || px(155, 156.2) || px(191.9, 193.4) ? 'smile' : 'flat', brows: px(135.9, 139.8) || px(148.2, 152) || px(83, 88) ? 'up' : undefined });
  face(mawar, t, { expr: exOf([[72.5, 'cuek'], [79.4, 'disgusted'], [83.0, 'cuek'], [86.5, 'surprised'], [103, 'cuek'], [159, 'bored'], [187.5, 'tired'], [191.6, 'annoyed'], [196.6, 'tired']], t) });
}

// ---- camera helpers of v2 (cinematic): CUw = close-up that walks with the group (camera ahead of the travel direction), inserts at the route / pipe ----
const PRF = (t) => { const f = rFrame(Math.max(0, Sg(t))).t; return V3(f.x, 0, f.z); };
const CUw = (who, t0, t1, o = {}) => CU(who, t0, t1, { move: true, pref: PRF((t0 + t1) / 2), ...(who === 'rey' ? { yaw: rYaw(Sg((t0 + t1) / 2)) } : {}), ...o });      // Reyhan: the lens ahead along the travel direction (his TV screen is the face)
const PIPEEND = () => { const e = capW(); return e.clone(); };
function freshPose(S, t) { hideAll(); for (const f of RESETS) f(); S.perform(t, null); scene.updateMatrixWorld(true); }
