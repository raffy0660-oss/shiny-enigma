// ================= EP3 S01-S05 (0 - 12.98 s): byur -> Satria (tidur miring) terbangun basah kuyup -> Ibu (Bu Wati) memegang ember biru -> "Kak! Bangun! Ucup kesetrum" -> "Otak gw masih di helikopter" =================
const T_HIT1 = 0.35, T_CUT1 = 1.5, HEAD_LIE = KW(-1.36, 0.745, -1.43), SEAT3 = KW(-1.16, 0.52, -0.62), SYAW3 = Math.PI / 2;
const satExpr3 = (t) => (t < 5.4 ? 'shocked' : t < 10.6 ? 'sad' : t < 12.5 ? 'tired' : 'tired');
globalThis.act01 = act01; function act01(t) {
  kamarLight({ morning: 1, lamp: 0, phone: 0.0, k: 1.0 }); KM.lights.moon.intensity *= 1.9;
  const hit = t >= T_HIT1, sleeping = t < T_CUT1; let hd;
  if (sleeping) { lieSide(sat, t); sat.root.updateMatrixWorld(true); hd = wpos(sat, 'Head'); sat.setFace({ expr: hit ? 'shocked' : 'tired', blink: hit ? 0 : 1 }); if (hit) tiltHead(sat, 0.1 * Math.sin(t * 38) * Math.exp(-(t - T_HIT1) * 2.2), 0, 0); }
  else { resetPose(sat); sat.root.quaternion.identity(); sitOn(sat, SEAT3, SYAW3, t); leanSpine(sat, V3(1, 0, 0), -0.05 - 0.04 * E3(T_CUT1, T_CUT1 + 0.3, t)); sat.root.updateMatrixWorld(true); hd = wpos(sat, 'Head'); face(sat, t, { expr: satExpr3(t) }); tiltHead(sat, 0.05 * Math.sin(t * 5) * Math.exp(-(t - T_CUT1) * 0.6), -0.1, 0); if (t > 10.6) lookAtPoint(sat, V3(300 + 0.4, 1.2, 0.3), 0.3); }
  const P = buckerPour(t, { T_HIT: T_HIT1, headLie: HEAD_LIE, hdNow: sleeping ? hd : HEAD_LIE.clone().add(V3(0.0, 0.0, 0.0)), tOut: 1.25 }); P.apply('angry'); face(wati, t, { expr: t > 6.4 ? 'surprised' : 'angry' });
  wetSat(t, { t0: T_HIT1, puddleAt: KW(-1.3, 0, -0.62) });
}
// kamera: lurus dari ujung kaki kasur (0-1.5), close wajah Satria, medium Bu Wati + ember, close Bu Wati, close Satria melamun
scn({ id: 'tk3_s01', t0: 0, t1: 12.98, indoor: true, bounds: KBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    { kind: 'mcu', t0: 0, t1: T_CUT1, dof: 0.0, maxblur: 0.002, keys: () => [K(0, KW(-0.4, 1.95, 1.3), KW(-1.25, 0.92, -1.4), 44, 'hold'), K(T_CUT1, KW(-0.55, 1.85, 1.1), KW(-1.3, 0.92, -1.4), 40, 'inout')] },
    { kind: 'cu', t0: T_CUT1, t1: 2.7, dof: 0.0, maxblur: 0.002, keys: () => { POSEAT(2.0); const fc = faceFrame(sat).c.clone(), s = (d, a, b) => fc.clone().add(V3(d, a, b)); return [K(T_CUT1, s(1.15, 0.05, 1.9), s(0.0, -0.3, 0.0), 40, 'inout'), K(2.7, s(0.95, 0.0, 1.6), s(0.0, -0.3, 0.0), 36, 'inout')]; } },
    { kind: 'mcu', t0: 2.7, t1: 5.3, dof: 0.0, maxblur: 0.002, keys: () => { POSEAT(4.0); const w = faceFrame(wati).c.clone(); return [K(2.7, w.clone().add(V3(-1.1, -0.15, 1.7)), w.clone().add(V3(-0.15, -0.35, 0)), 40, 'hold'), K(5.3, w.clone().add(V3(-1.0, -0.15, 1.55)), w.clone().add(V3(-0.15, -0.35, 0)), 38, 'inout')]; } },
    CU(wati, 5.3, 10.6, { hf: 0.9, fov: 30, ang: 0.5, fy: 0.3 }),
    CU(sat, 10.6, 12.98, { hf: 0.9, fov: 30, ang: 0.4, fy: 0.5 }),
  ],
  perform(t) { act01(t); } });
