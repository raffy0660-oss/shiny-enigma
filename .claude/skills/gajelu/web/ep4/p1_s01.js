// ================= P1 S1 THE MYSTERIOUS MAP (0.00 - 14.04): interior rumah Satria. Narasi (mulut Satria diam): P1-01 botol dipandangi, P1-02 gabus dibuka, P1-03 peta terbentang =================
// v2 camera (Irav 16-19): HOOK = slow zoom into Satria waist-up lifting the bottle (no wide), then inserts on the cork / the roll / the map, then Satria's face and a medium two-shot as Ucup walks in.
{ const LX = 300, bt = LIV.bt, mc = LIV.mc;
scn({ id: 'p1_s01', t0: 0, t1: 14.04, indoor: true,
  segs: [
    CU('sat', 0, 2.55, { hf0: 1.25, hf1: 1.0, ang: 0.3, fy: 0.42, dy: 0.0, dof: 0.0035, maxblur: 0.0075 }),                                                                    // HOOK: right in front of Satria's face, the bottle he lifts and studies is clear in the frame (slow zoom in)
    { t0: 2.55, t1: 5.98, kind: 'ins', keys: [K(2.55, V3(LX - 0.95, 1.22, 1.2), V3(bt.x, 1.0, bt.z), 24, 'inout'), K(5.98, V3(LX - 1.0, 1.2, 0.98), V3(bt.x, 1.04, bt.z), 24)], dof: 0.04, maxblur: 0.03 },      // FOCUS on the bottle + his hands on the cork (face behind, out of focus): the palm wraps the cork and pulls it, pop 5.78
    { t0: 5.98, t1: 11.6, kind: 'ins', keys: [K(5.98, V3(LX - 1.0, TBH + 0.5, 1.25), V3(bt.x, TBH + 0.1, bt.z + 0.15), 28, 'flow'), K(7.6, V3(LX - 1.15, TBH + 0.8, 1.35), V3(LX - 1.3, TBH + 0.05, 0.25), 29, 'flow'), K(9.6, V3(LX - 1.25, 2.2, 1.12), V3(LX - 1.25, 0.76, 0.17), 30, 'flow'), K(11.6, V3(LX - 1.25, 2.3, 1.1), V3(LX - 1.25, 0.76, 0.17), 30)], dof: 0.002, maxblur: 0.005 },   // the map is laid on the table: the camera DOLLIES BACK slowly until the whole map is on screen, held to 11.6
    CU('sat', 11.6, 12.9, { hf0: 1.7, hf1: 1.55, ang: 0.3 }),                                                                                                                  // Satria's face: the hidden clue
    INS(12.9, 14.04, [V3(LX - 0.75, 1.5, 5.0), V3(LX - 0.65, 0.95, -0.5), 33], [V3(LX - 0.7, 1.48, 4.6), V3(LX - 0.65, 0.95, -0.5), 33]),                                      // medium two-shot: Ucup walks up beside Satria
  ],
  perform(t) { living(t); } }); }
