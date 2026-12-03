// ================= P1 S1 THE MYSTERIOUS MAP (0.00 - 14.04): interior rumah Satria. Narasi (mulut Satria diam): P1-01 botol dipandangi, P1-02 gabus dibuka, P1-03 peta terbentang =================
// v2 camera (Irav 16-19): HOOK = slow zoom into Satria waist-up lifting the bottle (no wide), then inserts on the cork / the roll / the map, then Satria's face and a medium two-shot as Ucup walks in.
{ const LX = 300, bt = LIV.bt, mc = LIV.mc;
scn({ id: 'p1_s01', t0: 0, t1: 14.04, indoor: true,
  segs: [
    CU('sat', 0, 4.9, { hf0: 1.91, hf1: 1.17, ang: 0.2, fy: 0.4, dy: 0.0, dof: 0.0035, maxblur: 0.0075 }),                                                                   // HOOK 0-4.9: slow zoom to waist-up, he lifts the bottle, lowers it, grips the cork
    INS(4.9, 5.98, [V3(LX - 0.55, TBH + 0.7, 1.55), V3(bt.x + 0.02, TBH + 0.1, bt.z + 0.22), 28], [V3(LX - 0.7, TBH + 0.62, 1.4), V3(bt.x, TBH + 0.12, bt.z + 0.24), 28]),                 // insert: hands on the cork (pop 5.78)
    INS(5.98, 7.99, [V3(LX - 2.0, TBH + 0.95, 1.5), V3(bt.x - 0.05, TBH + 0.1, bt.z + 0.1), 28], [V3(LX - 1.85, TBH + 0.9, 1.3), V3(bt.x - 0.08, TBH + 0.05, bt.z + 0.05), 28]),         // insert: the roll slides out and starts to open
    { t0: 7.99, t1: 11.6, keys: [K(7.99, V3(LX - 1.25, 2.3, 1.15), V3(LX - 1.25, 0.76, 0.17), 30, 'inout'), K(11.6, V3(LX - 1.25, 2.1, 1.05), V3(LX - 1.25, 0.76, 0.17), 30)], dof: 0.002, maxblur: 0.005 },   // overhead: the full map held >= 3 s
    CU('sat', 11.6, 12.9, { hf0: 1.33, hf1: 1.21, ang: 0.3 }),                                                                                                                  // Satria's face: the hidden clue
    INS(12.9, 14.04, [V3(LX - 0.75, 1.5, 5.0), V3(LX - 0.65, 0.95, -0.5), 33], [V3(LX - 0.7, 1.48, 4.6), V3(LX - 0.65, 0.95, -0.5), 33]),                                      // medium two-shot: Ucup walks up beside Satria
  ],
  perform(t) { living(t); } }); }
