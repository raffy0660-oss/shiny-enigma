// ================= EP2 S39-S44 (122.20 - 139.30 s): Satria naik meja warung, semua diam menunggu, berdehem, pengumuman "Ucup akan berkolaborasi dengan..." =================
const MC = LW(0.2, 0.76, 2.6), CR = { tuan: LW(-3.4, 0, 7.6), koh: LW(3.9, 0, 7.4), ucup: LW(0.7, 0, 8.6), adit: LW(-1.5, 0, 9.0), wati: LW(2.3, 0, 9.2) };
function crowd(t, { wob = 1 } = {}) {
  for (const [k, C, ex] of [['tuan', tuan, 'serious'], ['koh', koh, 'serious'], ['ucup', ucup, 'senang'], ['adit', adit, 'bored'], ['wati', wati, 'surprised']]) { const P = CR[k]; st(k, P, yawFrom(P, MC), t, { expr: ex }); lookAtPoint(C, MC.clone().add(V3(0, 1.1, 0)), 0.8); }
  armsCrossed(tuan); face(tuan, t, { expr: 'serious' }); if (t > 127.8) tiltHead(tuan, 0.05 * Math.sin(t * 3), 0, 0); armsCrossed(koh); sunglassesOn(ucup, 1); holdPhone(ucup, MC, t, {}); armsCrossed(adit); face(wati, t, { mouth: 'o' }); face(adit, t, { mouth: 'flat' });
  EMBU.visible = true; EMBU.scale.setScalar(0.9); EMBU.position.copy(CR.ucup).add(V3(0.45, 0, 0.1)); EMBU.rotation.set(0, 0.3, 0);
  KOPER.group.visible = true; KOPER.setOpen(0); KOPER.group.position.copy(CR.tuan).add(V3(0.5, 0, -0.3)); KOPER.group.rotation.set(0, 0.7, 0);
}
function act14(t) {
  skyOn(0); extras(t, { focus: MC }); WAJAN.group.visible = true; WAJAN.setFire(1); WAJAN.setSteam(1); WAJAN.update(t); warungLight(0.5); MEJA.group.visible = true; HELI.group.visible = true; HELI.group.position.copy(LW(2, 0, 22)); HELI.group.rotation.set(0, Math.PI, 0); HELI.setRotor(0); HELI.setGrounded(true); HELI.setLights(false); HELI.setDoor(1); HELI.update(t);
  WBU.setDoor(0.46 / 1.75); DIAM.group.visible = true; DIAM.group.position.copy(WBU.doorStop(0.52)).add(V3(0.1, 0, 0.12)); DIAM.group.rotation.set(0, Math.PI - 0.3, 0); DIAM.update(t);
  crowd(t);
  // Satria: jalan ke meja (122.2-122.85), lompat naik (122.85-123.4), berdiri tegak. Setelah itu: bertolak pinggang -> berdehem (132.4) -> pengumuman
  const yS = lerpYaw(Math.PI, 0, E3(123.35, 123.9, t)); const ground = LW(0.2, 0, 4.3);
  if (t < 122.85) { const w = pathWalk(sat, [LW(-1.6, 0, 6.0), ground], 122.2, 122.85, t, { yaw1: Math.PI }); upright(sat); face(sat, t, { expr: 'determined' }); }
  else { const hop = E3(122.85, 123.4, t), arc = Math.sin(Math.PI * hop) * 0.35; st('sat', MC.clone().lerp(ground, 0), yS, t, { expr: t < 132.2 ? 'determined' : 'smug' }); sat.root.position.set(MC.x, hop * 0.76 + arc, MC.z + (1 - hop) * 1.7); sat.root.updateMatrixWorld(true); if (hop < 1) play(sat, 'jump', 0.2 + hop * 0.5, { weight: 0.9 * (1 - hop) }); sat.root.position.set(MC.x, hop * 0.76 + arc, MC.z + (1 - hop) * 1.7); sat.root.updateMatrixWorld(true);
    if (t > 123.5 && t < 132.2) { handsOnHips(sat); }
    const eh = E3(132.35, 132.7, t) * (1 - E3(133.1, 133.35, t)); if (eh > 0.01) { handBlend(sat, 'R_', fcp(sat).add(basis(sat).f.clone().multiplyScalar(0.12)).add(V3(0, -0.09, 0)), eh, {}); tiltHead(sat, 0, -0.1 * eh, 0); }
    if (t > 133.28) { const k = E3(133.3, 133.9, t); spread(sat, k * 0.9, 0.5 + 0.2 * Math.sin(t * 1.5)); } if (talking(t, 'SATRIA')) face(sat, t, { expr: 'smug' }); }
}
scn({ id: 'tk2_s14', t0: 122.20, t1: 139.30, indoor: false, light: LIGHT_DAY,
  segs: [
    { kind: 'track', t0: 122.20, t1: 123.86, dof: 0.003, maxblur: 0.008, keys: [K(122.2, LW(-0.2, 1.1, 8.8), LW(0.0, 0.9, 4.6), 42, 'flow'), K(123.0, LW(1.4, 0.8, 7.4), LW(0.2, 1.0, 3.4), 44, 'flow'), K(123.86, LW(1.9, 0.9, 6.5), LW(0.2, 1.5, 2.6), 42, 'flow')] },
    { kind: 'low', t0: 123.86, t1: 127.55, dof: 0.0032, maxblur: 0.009, keys: [K(123.86, LW(-1.9, 0.95, 5.9), LW(0.2, 1.55, 2.6), 42, 'inout'), K(127.55, LW(1.4, 1.05, 5.5), LW(0.2, 1.6, 2.6), 38, 'inout')] },
    CU(tuan, 127.55, 129.95, { hf: 0.8, hf1: 0.66, fov: 30, ang: 0.4, push: true, dof: 0.003, tm: 128.7 }),
    CU(koh, 129.95, 132.15, { hf: 0.8, hf1: 0.66, fov: 30, ang: -0.35, push: true, dof: 0.003, tm: 131.0 }),
    { kind: 'cu', t0: 132.15, t1: 133.28, dof: 0.0035, maxblur: 0.009, keys: [K(132.15, LW(-1.2, 1.7, 5.4), LW(0.2, 1.7, 2.6), 28, 'hold'), K(133.28, LW(-0.9, 1.68, 5.0), LW(0.2, 1.7, 2.6), 26, 'flow')] },
    { kind: 'low', t0: 133.28, t1: 139.30, dof: 0.0035, maxblur: 0.009, keys: [K(133.28, LW(-0.4, 0.9, 7.2), LW(0.2, 1.62, 2.6), 40, 'inout'), K(136.4, LW(0.0, 1.0, 6.3), LW(0.2, 1.62, 2.6), 36, 'inout'), K(139.3, LW(0.2, 1.15, 5.6), LW(0.2, 1.62, 2.6), 33, 'inout')] },
  ],
  perform(t) { act14(t); } });
