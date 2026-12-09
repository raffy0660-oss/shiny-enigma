// ================= EP2 S10-S14 (34.80 - 49.05 s): Tuan Buas "Mana Ucup?" -> "Aku, Tuan?" -> "Kolaborasi sama gue. Gue kasih lima miliar. Tunai." -> Satria lupa napas =================
const PT = LW(0.6, 0, 7.8), PU = LW(-1.5, 0, 4.5), PS = LW(-3.9, 0, 5.4), PA = LW(-5.7, 0, 4.2);
function act07(t) {
  skyOn(0); extras(t, { focus: PT }); const yT = yawFrom(PT, PU) + 0.0, yU = yawFrom(PU, PT);
  HELI.group.visible = true; HELI.group.position.copy(LW(2, 0, 22)); HELI.group.rotation.set(0, Math.PI, 0); HELI.setRotor(3.0 - 1.2 * ss(36, 46, t)); HELI.setGrounded(true); HELI.setLights(false); HELI.setDoor(1); HELI.update(t);
  // Tuan Buas
  const talkT = talking(t, 'TUAN BUAS'); st('tuan', PT, yT, t, { expr: t < 40.3 ? 'smug' : 'happy' });
  const spr = E3(35.0, 35.7, t) * (1 - E3(36.8, 37.3, t)) + E3(37.5, 37.9, t) * (1 - E3(38.7, 39.1, t)); spread(tuan, Math.min(1, spr));
  const chest = E3(40.5, 40.9, t) * (1 - E3(41.8, 42.2, t)); if (chest > 0.01) handBlend(tuan, 'R_', at(tuan, 'Spine02', 0.2, -0.05, 0.02), chest, {});
  const kp = E3(42.35, 43.2, t) * (1 - E3(46.2, 46.9, t));
  if (kp > 0.01) { tuan.root.updateMatrixWorld(true); const { f, l } = basis(tuan), c = wpos(tuan, 'Spine02').addScaledVector(f, 0.42).add(V3(0, -0.3, 0)); KOPER.group.visible = true; KOPER.setOpen(E3(42.9, 43.6, t)); KOPER.group.position.copy(c); KOPER.group.rotation.set(Math.PI / 2 * kp * 0.62, Math.atan2(f.x, f.z), 0, 'YXZ'); KOPER.group.position.y += 0.03 - 0.1 * (1 - kp);
    for (const P of ['L_', 'R_']) handBlend(tuan, P, c.clone().addScaledVector(l, P === 'L_' ? 0.3 : -0.3).add(V3(0, -0.12, 0)), kp, {}); }
  else if (t < 42.35) holdKoper(tuan, t, { open: 0 });
  // Ucup (kacamata hitam, ember di tangan)
  st('ucup', PU, yU, t, { expr: t < 38.95 ? 'sokkeren' : t < 40.4 ? 'kaget' : 'senang' }); sunglassesOn(ucup, 1); holdBucket(ucup, t, { sway: 0.2 });
  if (t > 38.95 && t < 40.4) { const k = E3(38.95, 39.2, t); handBlend(ucup, 'L_', wpos(ucup, 'Spine02').add(basis(ucup).f.clone().multiplyScalar(0.25)), k * (1 - E3(40.0, 40.4, t)), {}); }       // menunjuk dirinya: "Aku, Tuan?"
  // Satria, Adit, Bu Wati
  st('sat', PS, yawFrom(PS, PT), t, { expr: t < 45.2 ? 'surprised' : t < 47.0 ? 'shocked' : 'shocked' }); if (t < 45.2) armsCrossed(sat); lookAtPoint(sat, fcp(tuan), 0.7);
  if (t > 46.9) tiltHead(sat, 0, 0, 0.02 * Math.sin(t * 20));
  st('adit', PA, yawFrom(PA, PT), t, { expr: 'surprised' }); face(adit, t, { mouth: 'o' }); st('wati', LW(-6.3, 0, -5.7), yawFrom(LW(-6.3, 0, -5.7), PT), t, { expr: 'surprised' }); face(wati, t, { mouth: 'o', brows: 'up' });
  warungLight(0);
}
scn({ id: 'tk2_s07', t0: 34.80, t1: 49.05, indoor: false, light: LIGHT_DAY,
  segs: [
    OTSH(tuan, ucup, 34.80, 38.95, { back: 1.15, side: 0.5, dy: 0.22, fov: 34, hf1: 0.78, ty: 0.02, tm: 36.5 }),
    CU(ucup, 38.95, 40.37, { hf: 0.62, hf1: 0.5, fov: 28, ang: 0.35, push: true, dof: 0.003, tm: 39.6 }),
    CU(tuan, 40.37, 42.20, { hf: 0.78, hf1: 0.64, fov: 30, ang: -0.3, push: true, dof: 0.003, tm: 41.3 }),
    { kind: 'mcu', t0: 42.20, t1: 44.20, dof: 0.003, maxblur: 0.009, keys: () => { POSEAT(43.4); const c = KOPER.group.position.clone(); const f = basis(tuan).f.clone(); return [K(42.2, c.clone().addScaledVector(f, 1.9).add(V3(0.5, 0.55, 0)), c.clone().add(V3(0, 0.25, 0)), 36, 'flow'), K(44.2, c.clone().addScaledVector(f, 1.25).add(V3(0.2, 0.42, 0)), c.clone().add(V3(0, 0.2, 0)), 34, 'flow')]; } },
    { kind: 'ins', t0: 44.20, t1: 45.20, dof: 0.003, maxblur: 0.009, keys: () => { POSEAT(44.7); const c = KOPER.group.position.clone(), f = basis(tuan).f.clone(); return [K(44.2, c.clone().addScaledVector(f, 1.1).add(V3(0.15, 0.3, 0)), c.clone().add(V3(0, 0.15, 0)), 34, 'flow'), K(45.2, c.clone().addScaledVector(f, 0.85).add(V3(0.1, 0.22, 0)), c.clone().add(V3(0, 0.12, 0)), 30, 'flow')]; } },
    CU(sat, 45.20, 46.95, { hf: 0.8, hf1: 0.66, fov: 30, ang: 0.3, push: true, dof: 0.0035, tm: 46.0 }),
    CU(sat, 46.95, 49.05, { hf: 0.62, hf1: 0.5, fov: 28, ang: 0.3, push: true, dof: 0.003, tm: 47.9 }),
  ],
  perform(t) { act07(t); } });
// ---- teks uang: "Rp 5.000.000.000" + stempel "TUNAI"
overlayP((t) => { if (t < 42.55 || t > 46.8) return; const k = E3(42.55, 42.95, t) * (1 - E3(45.2, 45.6, t)); if (k < 0.01) return; const fs = 76 * W / 720 * (0.92 + 0.08 * k);
  og.save(); og.globalAlpha = k; og.translate(W / 2, H * 0.1); og.rotate(-0.05); og.font = `700 ${fs}px O`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = fs * 0.14; og.strokeStyle = '#3a0f06'; og.shadowColor = 'rgba(0,0,0,.5)'; og.shadowBlur = fs * 0.3;
  const txt = 'Rp 5.000.000.000'; og.strokeText(txt, 0, 0); const gr = og.createLinearGradient(0, -fs / 2, 0, fs / 2); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(1, '#f2a21c'); og.fillStyle = gr; og.fillText(txt, 0, 0); og.restore();
  const u = t - 44.37; if (u > 0) { const sc = 1 + 0.5 * Math.exp(-u * 9) * Math.cos(u * 14), a = E3(44.37, 44.5, t) * (1 - E3(45.0, 45.2, t)); og.save(); og.globalAlpha = a; og.translate(W / 2, H * 0.2); og.rotate(0.16); og.scale(sc, sc); og.font = `700 ${100 * W / 720}px O`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineWidth = 9; og.strokeStyle = '#d63a2a'; og.strokeRect(-210 * W / 720, -78 * W / 720, 420 * W / 720, 156 * W / 720); og.fillStyle = '#d63a2a'; og.fillText('TUNAI', 0, 4); og.restore(); } });
