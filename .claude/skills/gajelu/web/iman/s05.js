// ================= S05 Iman sebagai pondasi (VO 37,33-45,35): Rafi menjelaskan, tilt ke pondasi =================
scn({ id: 's05', t0: V(37.33), t1: V(45.35), segs: [
  TILT('rafi', V(37.33), V(39.68), () => V3(0.2, 0.84, 0.2), { hf0: 1.0, ang: 0.55, tilt: [0.7, 1.5], fovTo: 24 }),
  CU('rafi', V(39.68), V(41.79), { hf0: 1.0, ang: 0.45, pushTo: 1.1, hold: 0.5 }),
  CU('rafi', V(41.79), V(45.35), { hf0: 1.0, ang: 0.25, pushTo: 1.14, hold: 0.8, fy: 0.42 }),
], perform: (t) => choreo(t) });
