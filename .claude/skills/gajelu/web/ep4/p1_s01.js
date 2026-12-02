// ================= P1 S1 THE MYSTERIOUS MAP (0.00 - 14.04): interior rumah Satria. Narasi (mulut Satria diam): P1-01 botol dipandangi, P1-02 gabus dibuka, P1-03 peta terbentang (overhead, tahan >= 3 s) =================
const LX = 300;
scn({ id: 'p1_s01', t0: 0, t1: 14.04, indoor: true,
  segs: [
    { t0: 0, t1: 3.36, keys: [K(0, V3(LX - 1.8, 1.5, 5.0), V3(LX - 1.85, 0.78, 0.2), 38, 'inout'), K(3.36, V3(LX - 1.8, 1.48, 4.5), V3(LX - 1.8, 0.8, 0.15), 38)] },          // P1-01 wide, slow push-in, Satria + Ucup + botol
    { t0: 3.36, t1: 5.98, keys: [K(3.36, V3(LX - 0.3, 1.55, 3.0), V3(LX - 1.15, 0.98, -0.3), 34, 'inout'), K(5.98, V3(LX - 0.45, 1.5, 2.7), V3(LX - 1.15, 0.97, -0.25), 34)] },   // P1-02 closer on hands and cork (not too close)
    { t0: 5.98, t1: 7.99, keys: [K(5.98, V3(LX - 0.7, 1.6, 2.8), V3(LX - 1.2, 0.95, -0.2), 34, 'inout'), K(7.99, V3(LX - 0.8, 1.7, 2.55), V3(LX - 1.25, 0.9, -0.05), 34)] },       // the roll slides out and starts to open
    { t0: 7.99, t1: 11.6, keys: [K(7.99, V3(LX - 1.25, 2.3, 1.15), V3(LX - 1.25, 0.76, 0.17), 30, 'inout'), K(11.6, V3(LX - 1.25, 2.1, 1.05), V3(LX - 1.25, 0.76, 0.17), 30)] },      // overhead: the full map held >= 3 s
    { t0: 11.6, t1: 14.04, keys: [K(11.6, V3(LX - 1.0, 1.5, 4.7), V3(LX - 1.0, 0.8, 0.0), 38, 'inout'), K(14.04, V3(LX - 0.95, 1.46, 4.2), V3(LX - 0.95, 0.82, -0.2), 38)] },    // back to the two of them
  ],
  perform(t) { living(t); } });
