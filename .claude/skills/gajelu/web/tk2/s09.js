// ================= EP2 S20-S23 (66.30 - 78.55 s): Ucup direbutin kayak pemain bola -> mau mikir dulu, sarapan gorengan -> "Bentar ya, Koh. Aku lagi makan." =================
const PU9 = LW(1.3, 0, 0.6), PT9 = LW(-0.1, 0, 0.5), PK9 = LW(2.7, 0, 0.5);
function act09(t) {
  MEJA.group.visible = true; MEJA.group.position.copy(LW(1.55, 0, 2.6)); skyOn(0); extras(t, { focus: PU9 }); WAJAN.group.visible = true; WAJAN.setFire(1); WAJAN.setSteam(1); WAJAN.update(t); HELI.group.visible = true; HELI.group.position.copy(LW(2, 0, 22)); HELI.group.rotation.set(0, Math.PI, 0); HELI.setRotor(0.6); HELI.setGrounded(true); HELI.setLights(false); HELI.setDoor(1); HELI.update(t);
  warungLight(0);
  if (t < 71.6) {                                    // ---- rebutan: Tuan Buas tarik tangan kanan, Koh Wilim tarik tangan kiri, Ucup terseret kiri-kanan
    const sw = Math.sin(t * 2.4) * 0.28 + Math.sin(t * 1.1 + 1) * 0.12;
    const U = PU9.clone().add(V3(sw, 0, 0)); st('ucup', U, 0.15 * Math.sin(t * 2.4 + 0.5), t, { expr: 'putusasa' }); sunglassesOn(ucup, 1); EMBU.visible = true; EMBU.scale.setScalar(0.9); EMBU.position.copy(U).add(V3(-0.1, 0, 0.45)); EMBU.rotation.set(0, 0, 0);
    const lean = 0.14 + 0.07 * Math.sin(t * 2.4 + 3);
    st('tuan', PT9.clone().add(V3(-0.15 * Math.sin(t * 2.4 + 3) , 0, 0)), Math.PI / 2, t, { expr: 'determined' }); leanSpine(tuan, V3(-1, 0, 0), lean); st('koh', PK9.clone().add(V3(0.15 * Math.sin(t * 2.4 + 3), 0, 0)), -Math.PI / 2, t, { expr: 'determined' }); leanSpine(koh, V3(-1, 0, 0), lean);
    // tangan penarik menempel di pergelangan Ucup; lengan Ucup terentang lurus ke masing-masing penarik
    ucup.root.updateMatrixWorld(true); const uR = wpos(ucup, 'R_Upperarm'), uL = wpos(ucup, 'L_Upperarm'); const wr = (sh, dirx) => sh.clone().add(V3(dirx * ucup.armL * 0.95, 0.02, 0));
    armPalm(ucup, 'R_', wr(uR, -1), 0, 0.3, -0.2); armPalm(ucup, 'L_', wr(uL, 1), 0, -0.3, -0.2); ucup.root.updateMatrixWorld(true);
    armPalm(tuan, 'R_', wpos(ucup, 'R_Hand').add(V3(0.0, 0.0, 0.03)), 0.2, -0.3, 0); armPalm(tuan, 'L_', wpos(ucup, 'R_Hand').add(V3(0.0, 0.0, -0.03)), 0.2, 0.3, 0);
    armPalm(koh, 'L_', wpos(ucup, 'L_Hand').add(V3(0.0, 0.0, 0.03)), 0.2, 0.3, 0); armPalm(koh, 'R_', wpos(ucup, 'L_Hand').add(V3(0.0, 0.0, -0.03)), 0.2, -0.3, 0);
    st('sat', LW(-3.3, 0, 1.4), 0.5, t, { expr: 'sad' }); lookAtPoint(sat, fcp(ucup), 0.7); handsOnHips(sat);
  } else {                                           // ---- Ucup duduk di bangku meja, makan gorengan sambil "mikir"
    const seat = V3(LW(-0.2).x, 0.47, 3.28); sitOn(ucup, seat, Math.PI, t); upright(ucup); /* kacamata dilepas */
    const chew = Math.abs(Math.sin(t * 5.5)); const eatU = 0.5 + 0.5 * Math.sin(t * 1.3); const eatK = E3(71.9, 72.4, t);
    const mouthP = fcp(ucup).add(V3(0, -0.04, 0)).addScaledVector(basis(ucup).f, 0.08);
    const hP = wpos(ucup, 'R_Palm'); armPalm(ucup, 'R_', mouthP.clone().lerp(mouthP.clone().add(V3(0.05, -0.18, 0.12)), 1 - eatK * (0.6 + 0.4 * eatU)), 0.1, -0.3, -0.1);
    if (t < 75.9) { const chin = E3(72.8, 73.2, t) * (1 - E3(74.2, 74.6, t)); if (chin > 0.01) handBlend(ucup, 'L_', mouthP.clone().add(V3(0.0, -0.1, 0.02)), chin, {}); }
    GOR[0].visible = true; GOR[0].position.copy(wpos(ucup, 'R_Palm')).add(V3(0, 0.03, 0.04)); GOR[0].rotation.set(0, 0.4, 0.3);
    face(ucup, t, { expr: t < 73.4 ? 'curiga' : t < 75.96 ? 'senang' : 'normal' });
    EMBU.visible = true; EMBU.scale.setScalar(0.9); EMBU.position.copy(LW(-1.4, 0, 3.7)); EMBU.rotation.set(0, 0.3, 0);
    st('tuan', LW(-2.4, 0, 1.8), yawFrom(LW(-2.4, 0, 1.8), LW(-0.2, 0, 3.28)), t, { expr: 'bored' }); armsCrossed(tuan); holdKoper(tuan, t, { open: 0, side: 'L_' }); armsCrossed(tuan); KOPER.group.position.copy(LW(-2.6, 0, 1.5)); KOPER.group.rotation.set(0, 0.5, 0); KOPER.setOpen(0);
    st('koh', LW(2.9, 0, 1.7), yawFrom(LW(2.9, 0, 1.7), LW(-0.2, 0, 3.28)), t, { expr: 'happy' }); armsCrossed(koh);
    st('sat', LW(-3.6, 0, 0.6), 0.6, t, { expr: 'bored' }); armsCrossed(sat);
  }
  st('wati', LW(-6.3, 0, -5.7), yawFrom(LW(-6.3, 0, -5.7), LW(0, 0, 2)), t, { expr: 'surprised' }); face(wati, t, { mouth: 'smile' }); st('adit', LW(-5.0, 0, 5.8), 0.4, t, { expr: 'bored' });
}
scn({ id: 'tk2_s09', t0: 66.30, t1: 78.55, indoor: false, light: LIGHT_DAY,
  segs: [
    { kind: 'orbit', t0: 66.30, t1: 71.70, dof: 0.003, maxblur: 0.008, keys: [K(66.3, LW(1.3, 1.5, 7.2), LW(1.3, 1.1, 0.6), 46, 'flow'), K(68.6, LW(-2.4, 1.4, 6.4), LW(1.2, 1.1, 0.6), 46, 'flow'), K(71.7, LW(4.6, 1.4, 6.2), LW(1.4, 1.1, 0.6), 46, 'flow')] },
    { kind: 'mcu', t0: 71.70, t1: 75.96, dof: 0.0035, maxblur: 0.009, keys: () => { POSEAT(73.0); const h = fcp(ucup), o = (dx, dy, dz) => h.clone().add(V3(dx, dy, dz)); return [K(71.7, o(-1.6, 0.9, -1.7), h.clone().add(V3(0, -0.15, 0)), 40, 'flow'), K(75.96, o(-1.4, 0.75, -1.45), h.clone().add(V3(0, -0.1, 0)), 38, 'flow')]; } },
    { kind: 'cu', t0: 75.96, t1: 78.55, dof: 0.003, maxblur: 0.009, keys: () => { POSEAT(77.0); const h = fcp(ucup), o = (dx, dy, dz) => h.clone().add(V3(dx, dy, dz)); return [K(75.96, o(-1.0, 0.55, -1.1), h.clone().add(V3(0, -0.06, 0)), 34, 'flow'), K(78.55, o(-0.85, 0.45, -0.95), h.clone().add(V3(0, -0.06, 0)), 32, 'flow')]; } },
  ],
  perform(t) { act09(t); } });
