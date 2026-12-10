// ================= EP3 S06-S08 (12.98 - 20.40 s): Satria melamun "Tuan Buas... kolabnya gimana?" -> "Kak!" -> "Mimpi" -> "adek gw di rumah sakit" (masih kamar Satria, basah) =================
scn({ id: 'tk3_s02', t0: 12.98, t1: 20.4, indoor: true, bounds: KBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    CU(sat, 12.98, 15.6, { hf: 0.9, fov: 30, ang: 0.4, fy: 0.5 }),
    CU(wati, 15.6, 16.3, { hf: 0.9, fov: 30, ang: 0.5, fy: 0.3 }),
    CU(sat, 16.3, 20.4, { hf: 0.9, fov: 30, ang: 0.4, fy: 0.32, push: true }),
  ],
  perform(t) { act01(t); const sx = t < 15.4 ? 'tired' : t < 17.9 ? 'shocked' : 'sad'; face(sat, t, { expr: sx }); if (t > 15.4 && t < 16.4) face(wati, t, { expr: 'angry' }); else face(wati, t, { expr: 'sad' }); } });
