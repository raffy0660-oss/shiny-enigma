// ================= S07 Perubahan sikap Erlangga (VO 59,47-69,40). Jeda 1,2 s di awal (Erlangga terdiam). =================
scn({ id: 's07', t0: VB(59.47), t1: V(69.40), segs: [
  CU('erlangga', VB(59.47), V(61.53), { hf0: 1.0, ang: 0.5, pushTo: 1.1, hold: 1.3 }),
  INS(V(61.53), V(63.15), [V3(1.7, 1.3, 1.0), V3(1.0, 0.86, -0.1), 28], [V3(1.5, 1.25, 0.85), V3(0.9, 0.9, 0.05), 28]),
  CU('erlangga', V(63.15), V(65.39), { hf0: 1.2, ang: 0.5, pushTo: 1.12, hold: 0.6, fy: 0.38 }),
  CU('erlangga', V(65.39), V(66.97), { hf0: 1.0, ang: 0.35, pushTo: 1.08, hold: 0.0 }),
  SH(V(66.97), V(69.40), [V3(2.7, 1.55, 2.2), V3(0.5, 1.15, 0.0), 32], [V3(3.1, 1.7, 2.9), V3(0.45, 1.15, -0.05), 36], { kind: 'med' }),
], perform: (t) => choreo(t) });
