// ================= EP2 klip HP 'ucup' (video 'Ucup jatuh ke ember', direkam HP di tripod): salinan fungsi ucupFall/halamanFrame dari Ep1 s10 (waktu relatif u = 0..4) =================
// Render frame: node scripts/render.js terkenal_ep2.html out/clip_ucup 1000 1004 24 540 960 "clip=1"  -> salin ke web/terkenal/clips/ucup/f_0001.jpg (jpg)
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
const UCLIP = { tTrip: 1.9, tSplash: 2.9 };
function halamanClip(u) { nightOn(); YARDL.visible = YARDB.visible = true; YARDL.intensity = 26; YARDB.intensity = 70; globalThis.POSMAP = () => null;
  EMB.group.visible = true; ucupFall(u, UCLIP.tTrip, UCLIP.tSplash, false); const tS = UCLIP.tSplash, sp = E3(tS, tS + 0.12, u) * (1 - E3(tS + 0.2, tS + 1.1, u));
  EMB.setSplash(sp); EMB.setSpill(E3(tS + 0.1, tS + 1.6, u)); EMB.setTilt(0.45 * E3(tS, tS + 0.5, u) * (1 - 0.6 * E3(tS + 0.6, tS + 1.6, u))); EMB.setCableTaut(E3(UCLIP.tTrip - 0.25, UCLIP.tTrip, u) * (1 - E3(UCLIP.tTrip, UCLIP.tTrip + 0.2, u))); EMB.update(u);
  const R = RECS[0]; R.visible = false; }
scn({ id: 'tk2_clip_ucup', t0: 1000, t1: 1004, indoor: false, light: { ...LT_MALAM },
  segs: [{ kind: 'pov', t0: 1000, t1: 1004, dof: 0.0015, keys: [K(1000, V3(-11.3, 1.0, -19.7), V3(-11.1, 0.78, -16.5), 46, 'inout'), K(1001.9, V3(-9.7, 1.0, -19.5), V3(-9.3, 0.72, -16.6), 44, 'inout'), K(1004, V3(-8.9, 1.0, -19.0), V3(-8.4, 0.55, -17.0), 42, 'inout')] }],
  perform(t, c) { halamanClip(t - 1000); } });
