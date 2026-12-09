// ================= EP2 S31-S35 (99.45 - 122.20 s): Satria bisik ke Adit "Play Button dapetnya dari subscriber" -> ngitung ulang -> bayangin Play Button sendiri =================
const PS12 = LW(-1.7, 0, -4.4), PA12 = LW(-0.7, 0, -4.4);
function act12(t) {
  skyOn(0); extras(t, { focus: PS12 }); WAJAN.group.visible = true; WAJAN.setFire(1); WAJAN.setSteam(1); WAJAN.update(t); warungLight(0.8);
  WBU.setDoor(0.46 / 1.75); DIAM.group.visible = true; DIAM.group.position.copy(WBU.doorStop(0.52)).add(V3(0.1, 0, 0.12)); DIAM.group.rotation.set(0, Math.PI - 0.3, 0); DIAM.update(t);
  const lean = E3(100.9, 101.6, t) * (1 - E3(106.9, 107.5, t));
  st('sat', PS12.clone().add(V3(0.12 * lean, 0, 0)), Math.PI / 2, t, { expr: t < 100.9 ? 'bored' : t < 105.2 ? 'surprised' : t < 107.3 ? 'excited' : t < 112.4 ? 'shocked' : 'bored' }); if (lean > 0.01) leanSpine(sat, V3(1, 0, 0), 0.22 * lean);
  const cup = E3(101.0, 101.5, t) * (1 - E3(107.0, 107.4, t)); if (cup > 0.01) handBlend(sat, 'R_', fcp(sat).add(V3(0.08, -0.09, 0.0)).add(V3(0.1, 0, 0)), cup, {}); lookAtPoint(sat, fcp(adit), 0.8);
  st('adit', PA12, -Math.PI / 2, t, { expr: 'bored' }); face(adit, t, { mouth: 'flat' }); lookAtPoint(adit, fcp(sat), 0.7); if (t > 107.2 && t < 111.8) { const sh = E3(110.2, 110.7, t) * 0.0; } if (t > 101.6) tiltHead(adit, 0.06 * lean, 0, 0);
  st('ucup', LW(1.2, 0, -1.6), yawFrom(LW(1.2, 0, -1.6), PS12), t, { expr: 'senang' }); /* kacamata dilepas */ holdPhone(ucup, PS12, t, {});
  st('tuan', LW(2.6, 0, -3.6), -0.6, t, { expr: 'bored' }); st('koh', LW(3.7, 0, -1.2), -0.7, t, { expr: 'happy' }); st('wati', LW(-8.1, 0.14, -7.2), 0, t, { expr: 'happy' }); face(wati, t, { mouth: 'smile' });
}
scn({ id: 'tk2_s12', t0: 99.45, t1: 112.45, indoor: false, light: LIGHT_DAY,
  segs: [
    CUW(sat, 99.45, 100.98, { az: 0.3, hf: 0.82, hf1: 0.7, fov: 30, push: true, dof: 0.0035, tm: 100.2 }),
    { kind: 'two', t0: 100.98, t1: 102.76, dof: 0.003, maxblur: 0.008, keys: [K(100.98, LW(-1.2, 1.25, -1.0), LW(-1.2, 0.95, -4.4), 42, 'flow'), K(102.76, LW(-1.2, 1.2, -1.6), LW(-1.2, 0.95, -4.4), 36, 'flow')] },
    OTSH(sat, adit, 102.76, 105.30, { back: 1.7, side: 0.85, dy: 0.2, fov: 32, hf1: 0.88, ty: 0.0, tm: 104.0 }),
    OTSH(sat, adit, 105.30, 107.24, { back: 1.5, side: 0.85, dy: 0.2, fov: 30, hf1: 0.9, ty: 0.0, tm: 106.3 }),
    CUW(adit, 107.24, 109.95, { az: -0.8, hf: 0.75, hf1: 0.62, fov: 30, push: true, dof: 0.003, tm: 108.6 }),
    OTSH(adit, sat, 109.95, 111.70, { back: 1.6, side: 0.85, dy: 0.2, fov: 32, hf1: 0.9, ty: 0.0, tm: 110.8 }),
    CUW(sat, 111.70, 112.45, { az: 0.5, hf: 0.7, hf1: 0.6, fov: 30, push: true, dof: 0.003, tm: 112.1 }),
  ],
  perform(t) { act12(t); } });
