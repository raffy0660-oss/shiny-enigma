// ================= TK S35-S38 (138.15 - 152.79 s): teriakan dari luar, Ucup kesandung kabel, jatuh ke ember, kamera (HP di tripod, LED REC) masih menyala =================
// Halaman malam di depan teras kuning: ember cucian + kabel melintang (EMB), lampu teras hangat + sorot biru; semua fungsi t. Dua pengambilan jatuh: sekilas (S35, "Waaa-! Byur!" 139.86/140.85) dan rinci (S36, kabel 143.55, byur 144.74).
const ZE = V3(-8.2, 0, -17.2), TRIP = V3(-8.62, 0, -16.6), UST = V3(-12.0, 0, -15.95), RECP = V3(-12.7, 0, -18.4);
const arcP = (a, b, u, h) => { const p = a.clone().lerp(b, u); p.y += Math.sin(Math.PI * u) * h; return p; };
function ucupFall(t, tTrip, tSplash, run) {
  const P0 = UST.clone(), tw0 = tTrip - (run ? 1.1 : 1.6), pre = E3(0, 1, (t - tw0) / (tTrip - tw0));
  const w = (t < tTrip) ? 1 : 0, yawW = Math.atan2(TRIP.x - UST.x, TRIP.z - UST.z);
  if (t < tw0) { standAt('ucup', UST, yawW, t, { fixYaw: yawW, expr: 'normal' }); return; }
  if (t < tTrip) { const lin = (t - tw0) / (tTrip - tw0), u = lin * 0.75 + E3(0, 1, lin) * 0.25, P = P0.clone().lerp(TRIP, u); place(ucup, P, yawW); if (run) play(ucup, 'run', (t - tw0) * 1.1); else play(ucup, 'walk', walkPhase(ucup, u * P0.distanceTo(TRIP) + 0.3)); upright(ucup); face(ucup, t, { expr: t > tTrip - 0.45 ? 'kaget' : 'normal' }); return; }
  const flight = (tt) => { const fu = cl((tt - tTrip) / (tSplash - tTrip)), P = arcP(TRIP, V3(ZE.x + 0.02, 0.28, ZE.z), fu, 0.3); place(ucup, P, yawW - 0.45 * fu); ucup.root.position.y = P.y; play(ucup, 'fall', Math.min(0.8, 0.1 + fu * 0.8), { loop: false }); ucup.root.updateMatrixWorld(true); ucup.root.rotateX(0.9 * Math.sin(Math.PI * Math.min(1, fu * 1.15))); ucup.root.updateMatrixWorld(true); face(ucup, tt, { expr: 'shock' }); };
  if (t < tSplash) { flight(t); return; }
  const sitPose = (tt) => { sitOn(ucup, V3(ZE.x, 0.16, ZE.z), yawW - 0.45 + 0.9 * E3(tSplash, tSplash + 0.6, tt), tt); upright(ucup); const st = E3(tSplash + 0.3, tSplash + 0.7, tt);
    face(ucup, tt, { expr: tt < tSplash + 1.5 ? 'shock' : 'lelah' }); for (const Pn of ['L_', 'R_']) handBlend(ucup, Pn, EMB.group.localToWorld(V3(Pn === 'L_' ? 0.3 : -0.3, 0.46 + 0.04 * Math.sin(tt * 2.2), -0.05)), gw3(st) * 0.9, { n: V3(0, 1, 0) }); };
  if (t < tSplash + 0.4) { flight(tSplash - 0.001); const a = snapC(ucup); sitPose(tSplash + 0.4); const b2 = snapC(ucup); applySnap(ucup, a, b2, E3(tSplash, tSplash + 0.4, t)); return; }
  sitPose(t); }
function halamanFrame(t) {
  nightOn(); YARDL.visible = YARDB.visible = true; YARDL.intensity = 26; YARDB.intensity = 70; globalThis.POSMAP = () => null;
  EMB.group.visible = true; const A = t < 141.5; globalThis.__t3 = t;
  const cyc = A ? [140.0, 140.85, true] : [143.55, 144.74, false], show = (t > 139.3 && t < 140.84) || t > 141.95;
  if (show) ucupFall(t, ...cyc); const tS = A ? 140.85 : 144.74, sp = E3(tS, tS + 0.12, t) * (1 - E3(tS + 0.2, tS + 1.1, t));
  EMB.setSplash(sp); EMB.setSpill(E3(tS + 0.1, tS + 1.6, t)); EMB.setTilt(0.45 * E3(tS, tS + 0.5, t) * (1 - 0.6 * E3(tS + 0.6, tS + 1.6, t))); EMB.setCableTaut(A ? E3(139.7, 140.0, t) * (1 - E3(140.0, 140.2, t)) : E3(143.3, 143.55, t) * (1 - E3(143.55, 143.75, t))); EMB.update(t);
  // kamera perekam (HP di tripod, LED REC menyala sejak awal); menghadap ember
  const R = RECS[0]; R.visible = true; R.position.copy(RECP); R.rotation.y = Math.atan2(ZE.x - RECP.x, ZE.z - RECP.z); const led = 0.8 + 0.2 * Math.sin(t * 5.0); R.userData.led.scale.setScalar(led); R.userData.ll.visible = true; R.userData.ll.intensity = 1.2;
}
globalThis.halamanFrame = halamanFrame;
const REC0 = V3(RECP.x, 1.12, RECP.z);
scn({ id: 'tk_s10a', t0: 138.15, t1: 139.83, indoor: true, light: { inSun: 0, inHemi: 0.1, ex: 0.88, env: 0.12, bloom: 0.1 },
  segs: [{ kind: 'cu', t0: 138.15, t1: 139.83, dof: 0.003, keys: [K(138.15, KW(0.15, 1.2, 1.5), KW(-0.9, 0.98, 0.1), 32, 'hold'), K(139.83, KW(0.15, 1.2, 1.5), KW(-0.9, 0.98, 0.1), 32, 'hold')] }],
  perform(t, c) { STATE_KAMAR(t); } });
scn({ id: 'tk_s10', t0: 139.83, t1: 152.79, indoor: false, light: { ...LT_MALAM },
  segs: [
    { kind: 'wide', t0: 139.83, t1: 140.79, dof: 0.0025, keys: [K(139.83, V3(-6.0, 1.3, -21.8), V3(-9.0, 0.55, -16.7), 52, 'hold'), K(140.79, V3(-6.0, 1.3, -21.8), V3(-9.0, 0.55, -16.7), 52, 'hold')] },
    { kind: 'ins', t0: 140.79, t1: 141.91, dof: 0.003, keys: [K(140.79, V3(-6.9, 0.75, -18.6), V3(-8.2, 0.3, -17.2), 36, 'hold'), K(141.91, V3(-6.9, 0.75, -18.6), V3(-8.2, 0.3, -17.2), 36, 'hold')] },
    { kind: 'wide', t0: 141.91, t1: 145.62, dof: 0.0025, keys: [K(141.91, V3(-11.4, 1.0, -20.0), V3(-9.6, 0.45, -16.6), 50, 'inout'), K(144.6, V3(-11.2, 0.5, -19.8), V3(-8.9, 0.3, -17.0), 50, 'inout'), K(145.62, V3(-11.2, 0.5, -19.8), V3(-8.9, 0.3, -17.0), 50, 'hold')] },
    { kind: 'ins', t0: 145.62, t1: 148.64, dof: 0.003, keys: [K(145.62, REC0.clone().add(V3(-0.55, 0.22, -0.4)), REC0.clone().add(V3(0, 0.05, 0)), 40, 'inout'), K(148.64, REC0.clone().add(V3(-0.5, 0.2, -0.36)), REC0.clone().add(V3(0, 0.05, 0)), 38, 'inout')] },
    { kind: 'pov', t0: 148.64, t1: 152.79, dof: 0.002, keys: [K(148.64, REC0.clone().add(V3(0.12, 0.0, 0.05)), V3(-8.2, 0.42, -17.2), 44, 'hold'), K(152.79, REC0.clone().add(V3(0.12, 0.0, 0.05)), V3(-8.2, 0.42, -17.2), 44, 'hold')] },
  ],
  perform(t, c) { halamanFrame(t); } });
function STATE_KAMAR(t) { malamKamar(t); const k = E3(138.15, 138.4, t); sat.setFace({ expr: 'shocked', blink: 0 }); tiltHead(sat, 0, -0.35 * k, 0); }
