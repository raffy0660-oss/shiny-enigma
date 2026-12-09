// ================= EP2 S24-S27 (78.55 - 88.96 s): Satria ke warung Bu Wati, pintu tak bisa dibuka lebar, ternyata Diamond Play Button mengganjal pintu =================
const P10 = [LW(-3.6, 0, 0.6), LW(-3.7, 0, -3.4), LW(-3.55, 0, -5.9)], KNOB = (a) => { WBU.setDoor(Math.min(1, a / 1.75)); return WBU.hinge.localToWorld(V3(0.93, 1.05, 0.07)); };
const doorU = (t) => 0.26 * E3(81.45, 82.0, t) + 0.0 * t, DANG = (t) => 0.46 * ss(81.4, 82.05, t) * (1 + 0.0) - 0.04 * Math.exp(-Math.max(0, t - 82.05) * 8) * Math.sin(Math.max(0, t - 82.05) * 30);
function act10(t) {
  skyOn(0); extras(t, { focus: LW(-3.7, 0, -6) }); WAJAN.group.visible = true; WAJAN.setFire(1); WAJAN.setSteam(1); WAJAN.update(t); warungLight(0.25 + 0.5 * ss(81.5, 83.5, t));
  const a = Math.max(0, DANG(t)); WBU.setDoor(a / 1.75); const wedgeP = WBU.doorStop(0.52); DIAM.group.visible = true; DIAM.group.position.copy(wedgeP).add(V3(0.1, 0, 0.12)); DIAM.group.rotation.set(0, Math.PI - 0.3, 0); DIAM.update(t);
  // Satria jalan ke pintu 78.69-81.2, berhenti, menarik gagang (81.45), pintu macet, membungkuk melihat bawah (82.5), tegak kaget (83.5)
  const walking = t < 81.2; let yaw = Math.PI;
  if (walking) { const w = pathWalk(sat, P10, 78.69, 81.1, t, { yaw1: Math.PI }); upright(sat); } else st('sat', P10[2], Math.PI, t, {});
  const bend = E3(82.45, 83.0, t) * (1 - E3(83.4, 83.7, t)); if (bend > 0.01) { leanSpine(sat, V3(1, 0, 0), 0.5 * bend); lookAtPoint(sat, wedgeP.clone().add(V3(0, 0.1, 0)), 0.9 * bend); }
  const pull = E3(81.3, 81.6, t) * (1 - E3(83.2, 83.6, t)), k = KNOB(a); if (pull > 0.01) { armPalm(sat, 'R_', k.clone().add(V3(0, 0, 0.0)), 0.0, -0.4, -0.2); if (t > 81.5 && t < 82.3) rotWorld(B(sat, 'Spine02'), basis(sat).l, 0.1 * Math.sin((t - 81.5) * 22) * 0.5); }
  face(sat, t, { expr: t < 81.3 ? 'bored' : t < 82.4 ? 'annoyed' : t < 83.5 ? 'confused' : t < 85.9 ? 'shocked' : 'surprised' });
  st('wati', LW(-8.1, 0.14, -7.2), 0, t, { expr: 'happy' }); face(wati, t, { mouth: 'smile' }); st('adit', LW(-3.0, 0, -3.6), 0.2, t, { expr: 'bored' });
  // Tuan Buas bersandar di tiang, tak peduli; Ucup + Koh Wilim jauh di belakang
  st('tuan', LW(-1.9, 0, -5.2), -0.5, t, { expr: 'bored' }); if (t < 88.9) armsCrossed(tuan);
  st('ucup', LW(1.3, 0, 0.5), 0.4, t, { expr: 'senang' }); /* kacamata dilepas */ st('koh', LW(3.7, 0, 0.5), -0.5, t, { expr: 'happy' });
}
scn({ id: 'tk2_s10', t0: 78.55, t1: 88.96, indoor: false, light: LIGHT_DAY,
  segs: [
    { kind: 'track', t0: 78.55, t1: 81.25, dof: 0.0022, maxblur: 0.006, keys: () => { const ks = []; for (let t = 78.55; t <= 81.25 + 1e-6; t += 0.4) { const { P } = pathAt(P10, 78.69, 81.1, t), u = (t - 78.55) / 2.7; ks.push(K(t, P.clone().add(V3(2.7 - 0.5 * u, 1.2 - 0.1 * u, 0.6 + 0.3 * u)), P.clone().add(V3(0, 1.0, 0.0)), 42 - 3 * u, 'flow')); } return ks; } },
    { kind: 'cu', t0: 81.25, t1: 82.45, dof: 0.003, maxblur: 0.009, keys: () => { const k = KNOB(0.0); return [K(81.25, k.clone().add(V3(0.5, 0.25, 0.9)), k.clone().add(V3(-0.1, 0.0, 0)), 34, 'flow'), K(82.45, k.clone().add(V3(0.7, 0.3, 1.1)), k.clone().add(V3(-0.15, -0.1, 0.1)), 36, 'flow')]; } },
    { kind: 'low', t0: 82.45, t1: 83.51, dof: 0.003, maxblur: 0.009, keys: () => { const d = WBU.doorStop(0.52).add(V3(0.1, 0.0, 0.12)); return [K(82.45, d.clone().add(V3(1.7, 0.55, 1.0)), d.clone().add(V3(-0.5, 0.45, 0.2)), 40, 'flow'), K(83.51, d.clone().add(V3(1.35, 0.42, 0.8)), d.clone().add(V3(-0.2, 0.3, 0.05)), 34, 'flow')]; } },
    { kind: 'ins', t0: 83.51, t1: 85.97, dof: 0.0025, maxblur: 0.009, keys: () => { const d = WBU.doorStop(0.52).add(V3(0.1, 0.0, 0.12)); return [K(83.51, d.clone().add(V3(1.05, 0.34, 0.85)), d.clone().add(V3(-0.05, 0.2, 0)), 34, 'flow'), K(85.97, d.clone().add(V3(0.75, 0.3, 0.65)), d.clone().add(V3(-0.05, 0.2, 0)), 30, 'flow')]; } },
    CU(sat, 85.97, 87.10, { hf: 0.8, hf1: 0.62, fov: 30, ang: 0.25, push: true, dof: 0.0035, tm: 86.5 }),
    { kind: 'wide', t0: 87.10, t1: 88.96, dof: 0.003, maxblur: 0.008, keys: [K(87.1, LW(-1.0, 1.2, -2.6), LW(-3.8, 0.55, -7.0), 44, 'flow'), K(88.96, LW(-1.7, 1.25, -2.4), LW(-3.3, 0.7, -6.6), 42, 'flow')] },
  ],
  perform(t) { act10(t); } });
