// ================= EP2 S28-S30 (88.96 - 99.45 s): Tuan Buas "Pintunya suka nutup sendiri." -> Satria patah hati =================
const P11 = { sat: LW(-3.55, 0, -5.9), tuan: LW(-2.0, 0, -5.1) };
function act11(t) {
  skyOn(0); extras(t, { focus: P11.tuan }); WAJAN.group.visible = true; WAJAN.setFire(1); WAJAN.setSteam(1); WAJAN.update(t); warungLight(0.8);
  WBU.setDoor(0.46 / 1.75); DIAM.group.visible = true; DIAM.group.position.copy(WBU.doorStop(0.52)).add(V3(0.1, 0, 0.12)); DIAM.group.rotation.set(0, Math.PI - 0.3, 0); DIAM.update(t);
  const yT = yawFrom(P11.tuan, P11.sat), yS = yawFrom(P11.sat, P11.tuan);
  st('tuan', P11.tuan, yT, t, { expr: 'bored' }); const shr = E3(89.3, 89.8, t) * (1 - E3(91.0, 91.6, t)); tiltHead(tuan, 0.08 * shr, 0, 0.06 * shr); if (t > 89.7 && t < 90.5) { const k = E3(89.7, 90.0, t) * (1 - E3(90.2, 90.5, t)); face(tuan, t, { mouth: 'o', open: 0.6 * k }); }
  holdKoper(tuan, t, { open: 0, side: 'L_' });
  st('sat', P11.sat, yS, t, { expr: t < 93.2 ? 'surprised' : t < 95.4 ? 'sad' : t < 97.5 ? 'sad' : t < 99.3 ? 'tired' : 'tired' }); lookAtPoint(sat, t < 93.2 ? fcp(tuan) : t < 97.0 ? DIAM.group.position.clone().add(V3(0, 0.2, 0)) : fcp(tuan), 0.8);
  if (t > 93.2) { const sl = E3(97.9, 98.4, t); if (sl > 0.01) rotWorld(B(sat, 'Spine02'), basis(sat).l, 0.12 * sl); const sh = E3(98.9, 99.3, t) * 0.0; handsOnHips(sat); }
  // air mata tipis (kilau) tidak digambar; napas panjang = bahu turun
  st('wati', LW(-8.1, 0.14, -7.2), 0, t, { expr: 'happy' }); face(wati, t, { mouth: 'smile' }); st('adit', LW(-3.0, 0, -3.6), 0.2, t, { expr: 'bored' });
  st('ucup', LW(1.3, 0, 0.5), 0.4, t, { expr: 'senang' }); /* kacamata dilepas */ st('koh', LW(3.7, 0, 0.5), -0.5, t, { expr: 'happy' });
}
scn({ id: 'tk2_s11', t0: 88.96, t1: 99.45, indoor: false, light: LIGHT_DAY,
  segs: [
    OTSH(tuan, sat, 88.96, 92.95, { back: 1.6, side: 0.75, dy: 0.24, fov: 34, hf1: 0.85, ty: 0.02, tm: 90.5 }),
    CUW(sat, 92.95, 95.55, { az: 2.1, hf: 0.82, hf1: 0.64, fov: 30, push: true, dof: 0.0035, tm: 94.2 }),
    { kind: 'mcu', t0: 95.55, t1: 97.60, dof: 0.003, maxblur: 0.008, keys: () => { POSEAT(96.5); const h = fcp(tuan); return [K(95.55, h.clone().add(V3(-1.2, 0.0, 1.6)), h.clone().add(V3(0, -0.12, 0)), 36, 'flow'), K(97.6, h.clone().add(V3(-0.9, 0.0, 1.35)), h.clone().add(V3(0, -0.1, 0)), 33, 'flow')]; } },
    CUW(sat, 97.60, 99.45, { az: 2.0, hf: 0.7, hf1: 0.56, fov: 28, push: true, dof: 0.003, tm: 98.5 }),
  ],
  perform(t) { act11(t); } });
