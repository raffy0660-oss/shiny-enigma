// ================= S04 Pentingnya kejujuran (VO 22,84-37,33). Jeda 1,0 s pada reaksi Erlangga (26,49). =================
scn({ id: 's04', t0: V(22.84), t1: V(37.33), segs: [
  CU('aqifu', V(22.84), V(24.89), { hf0: 1.05, ang: 0.7, pushTo: 1.06, hold: 0.7, fy: 0.38 }),
  CU('erlangga', V(24.89), V(26.49), { hf0: 1.0, ang: 0.45, drift: 1.2, kind: 'reaksi' }),                 // t1 = V(26.49): menutupi jeda 1,0 s (senyum memudar, hening)
  CU('asadun', V(26.49), V(29.64), { hf0: 1.5, ang: 0.55, pushTo: 1.1, hold: 0.6, fy: 0.34 }),
  CU('asadun', V(29.64), V(31.50), { hf0: 1.15, ang: 0.5, pushTo: 1.12, hold: 0.0, fy: 0.36 }),
  CU('asadun', V(31.50), V(33.55), { hf0: 1.1, ang: 0.4, pushTo: 1.06, hold: 0.0, fy: 0.38 }),
  SH(V(33.55), V(37.33), [V3(1.3, 1.6, 3.1), V3(0.3, 1.15, -0.2), 44], [V3(0.9, 1.58, 2.5), V3(0.3, 1.15, -0.2), 42], { kind: 'med' }),
], perform: (t) => choreo(t) });
