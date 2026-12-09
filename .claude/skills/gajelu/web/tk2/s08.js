// ================= EP2 S15-S19 (49.05 - 66.30 s): bau menyengat -> Koh Wilim masak gorengan 1000 kg -> Ucup ngerekam -> Koh Wilim "Kolaborasi sama koh!" =================
const WJC = LW(4.1, 0.9, -2.9), PK = LW(6.1, 0, -1.3), PU8 = LW(0.4, 0, 3.6), PS8 = LW(-1.6, 0, 3.2), PT8 = LW(-3.2, 0, 4.4);
function act08(t) {
  skyOn(0); extras(t, { focus: WJC }); WAJAN.group.visible = true; WAJAN.setFire(1); WAJAN.setSteam(1); WAJAN.update(t); HELI.group.visible = true; HELI.group.position.copy(LW(2, 0, 22)); HELI.group.rotation.set(0, Math.PI, 0); HELI.setRotor(1.8 - 1.2 * ss(49, 56, t)); HELI.setGrounded(true); HELI.setLights(false); HELI.setDoor(1); HELI.update(t);
  // Koh Wilim mengaduk (ujung tongkat berputar di wajan; <= 0,8 Hz)
  const ang = t * 3.2, tip = WJC.clone().add(V3(Math.cos(ang) * 0.75, -0.05, Math.sin(ang) * 0.75)); const yK = yawFrom(PK, WJC) + (t > 60.2 ? 0.0 : 0);
  const turnU = E3(60.0, 60.5, t) * (1 - E3(64.5, 65.0, t));            // sempat menoleh ke Ucup saat bicara
  st('koh', PK, lerpYaw(yK, yawFrom(PK, PU8), turnU * 0.8), t, { expr: (t > 60.3 && t < 66.2) ? 'happy' : 'smug' }); lookAtPoint(koh, turnU > 0.3 ? fcp(ucup) : tip, 0.7);
  { const hand = wpos(koh, 'R_Palm'); const grip = PK.clone().add(V3(-0.45, 0.72, 0)); stirStick(grip.clone().lerp(tip, -0.35).setY(0.72), tip); const fa = STIR.position; armPalm(koh, 'R_', grip.clone().add(V3(0, 0.0, 0)), 0.1, -0.3, -0.1); armPalm(koh, 'L_', grip.clone().lerp(tip, 0.3).add(V3(0, 0.05, 0)), 0.1, 0.3, -0.1); }
  // Satria + Tuan Buas + Ucup menonton
  const ps = t < 52.7 ? PS8 : LW(-1.2, 0, 3.4); st('sat', ps, yawFrom(ps, WJC), t, { expr: t < 52.7 ? 'annoyed' : t < 56.5 ? 'surprised' : 'bored' }); if (t < 50.9) { handBlend(sat, 'R_', fcp(sat).add(V3(0.04, -0.1, 0.1)), E3(49.3, 49.7, t) * 0.8, {}); tiltHead(sat, 0.05 * Math.sin(t * 18), -0.12 * E3(49.2, 49.6, t) * (0.6 + 0.4 * Math.sin(t * 17)), 0); }
  const rec = t >= 56.5; st('ucup', PU8, yawFrom(PU8, WJC), t, { expr: rec ? 'senang' : 'sokkeren' }); sunglassesOn(ucup, 1);
  if (rec) { holdPhone(ucup, WJC, t); EMBU.visible = true; EMBU.scale.setScalar(0.9); EMBU.position.copy(PU8).add(V3(0.5, 0.0, 0.1)); EMBU.rotation.set(0, 0, 0); } else holdBucket(ucup, t, { sway: 0.2 });
  st('tuan', PT8, yawFrom(PT8, WJC), t, { expr: 'serious' }); holdKoper(tuan, t, { open: 0 }); st('wati', LW(-6.3, 0, -5.7), yawFrom(LW(-6.3, 0, -5.7), PK), t, { expr: 'surprised' });
  st('adit', LW(-4.6, 0, 4.6), yawFrom(LW(-4.6, 0, 4.6), WJC), t, { expr: 'surprised' }); face(adit, t, { mouth: 'o' }); face(wati, t, { mouth: 'o' });
}
scn({ id: 'tk2_s08', t0: 49.05, t1: 66.30, indoor: false, light: LIGHT_DAY,
  segs: [
    CU(sat, 49.05, 50.90, { hf: 0.78, hf1: 0.66, fov: 30, ang: -0.45, push: true, dof: 0.0035, tm: 50.0 }),
    { kind: 'pan', t0: 50.90, t1: 52.72, dof: 0.003, maxblur: 0.008, keys: () => { POSEAT(50.9); const h = fcp(sat); return [K(50.9, h.clone().add(V3(-1.4, 0.05, 1.8)), h, 34, 'flow'), K(51.8, h.clone().add(V3(-1.4, 0.1, 1.8)), V3(LW(2.2).x, 1.5, -1.6), 40, 'flow'), K(52.72, LW(-0.2, 1.8, 3.8), V3(LW(3.8).x, 1.6, -2.8), 44, 'flow')]; } },
    { kind: 'wide', t0: 52.72, t1: 56.50, dof: 0.0025, maxblur: 0.007, keys: [K(52.72, LW(2.4, 1.7, 4.6), LW(5.5, 1.2, -1.8), 50, 'inout'), K(56.5, LW(3.6, 1.6, 3.2), LW(5.8, 1.1, -1.6), 44, 'inout')] },
    CU(ucup, 56.50, 60.20, { hf: 0.78, hf1: 0.64, fov: 30, ang: 0.55, push: true, dof: 0.0035, tm: 58.0 }),
    CU(koh, 60.20, 62.90, { hf: 0.82, hf1: 0.66, fov: 30, ang: -0.25, push: true, dy: 0.02, dof: 0.003, tm: 61.4 }),
    { kind: 'mcu', t0: 62.90, t1: 66.30, dof: 0.003, maxblur: 0.008, keys: [K(62.9, LW(3.0, 1.45, 1.7), LW(6.0, 1.3, -1.3), 38, 'inout'), K(66.3, LW(2.0, 1.6, 3.2), LW(5.4, 1.2, -1.6), 44, 'inout')] },
  ],
  perform(t) { act08(t); } });
// bau menyengat: garis-garis hijau-kuning melayang dari kanan layar (49.3-52.3)
overlayP((t) => { if (t < 49.3 || t > 52.6) return; const k = E3(49.3, 49.9, t) * (1 - E3(51.9, 52.6, t)); og.save(); og.globalAlpha = 0.5 * k; og.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const u = ((t * 0.6 + i * 0.17) % 1), x0 = W * (0.62 + 0.09 * i % 0.36), y0 = H * (0.86 - u * 0.62); og.strokeStyle = i % 2 ? '#b9d94a' : '#e3d84a'; og.lineWidth = W * 0.012; og.beginPath(); for (let s = 0; s <= 12; s++) { const yy = y0 - s * H * 0.018, xx = x0 + Math.sin(s * 0.9 + t * 4 + i) * W * 0.022; s ? og.lineTo(xx, yy) : og.moveTo(xx, yy); } og.stroke(); } og.restore(); });
// "1000 KG" (55.4-56.6)
overlayP((t) => { if (t < 55.3 || t > 56.7) return; const k = E3(55.3, 55.6, t) * (1 - E3(56.3, 56.7, t)); const fs = 150 * W / 720 * (0.85 + 0.15 * k + 0.08 * Math.exp(-(t - 55.35) * 8)); og.save(); og.globalAlpha = k; og.translate(W / 2, H * 0.22); og.rotate(-0.04); og.font = `700 ${fs}px O`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = fs * 0.12; og.strokeStyle = '#4a1608'; og.shadowColor = 'rgba(0,0,0,.5)'; og.shadowBlur = fs * 0.2;
  og.strokeText('1000 KG', 0, 0); og.fillStyle = '#ffd24a'; og.fillText('1000 KG', 0, 0); og.restore(); });
