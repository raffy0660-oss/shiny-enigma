// ================= S03 Usulan untuk berbohong (VO 15,66-22,84): Arip panik, Erlangga santai, Aqifu tidak setuju =================
scn({ id: 's03', t0: V(15.66), t1: V(22.84), segs: [
  CU('arip', V(15.66), V(16.89), { hf0: 1.05, ang: 0.6, still: true }),
  CU('arip', V(16.89), V(18.77), { hf0: 1.05, ang: 0.5, pushTo: 1.1, hold: 0.6 }),
  CU('erlangga', V(18.77), V(21.44), { hf0: 1.2, ang: 0.6, pushTo: 1.12, hold: 0.8 }),
  CU('aqifu', V(21.44), V(22.84), { hf0: 1.05, ang: 0.5, drift: 1.0, kind: 'reaksi' }),
], perform: (t) => choreo(t) });
