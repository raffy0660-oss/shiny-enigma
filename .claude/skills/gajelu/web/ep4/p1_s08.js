// ================= P1 S8 THE OLD BANYAN TREE (134.24 - 145.0): lahan beringin (set terpisah, potong bersih dari S7). Narasi: tilt-up beringin (low angle), kelompok tiba. Satria: "Pohon beringinnya sama persis!" + insert peta. =================
{ const D = DIG.pos, BX = BG.c.x;
scn({ id: 'p1_s08', t0: 134.24, t1: 145.0, indoor: false, light: { fog: '#cfd0dc', sun: 0.85, cool: 0.1, sat: 0.7 },
  segs: [
    { t0: 134.24, t1: 138.4, keys: [K(134.24, V3(BX + 0.8, 0.9, 13.2), V3(BX - 0.2, 7.8, 0.8), 52, 'inout'), K(138.4, V3(BX + 0.7, 1.3, 13.8), V3(BX - 0.1, 4.2, 1.5), 48)] },                // P1-22 low angle, tilt-up the whole tree (establishing)
    { t0: 138.4, t1: 142.25, keys: [K(138.4, V3(BX + 0.7, 1.3, 14.0), V3(BX - 0.1, 3.0, 2.0), 48, 'inout'), K(142.25, V3(BX - 0.1, 1.6, 13.4), V3(D.x, 1.7, D.z - 0.4), 45)] },          // settles on the group that arrived under the tree
    CU('sat', 142.25, 145.0, { hf0: 1.44, hf1: 1.25, ang: 0.4, dy: -0.25, fy: 0.4 }),                                                                                                   // "Nah, ini dia! Pohon beringinnya sama persis!" low angle, the banyan behind him
  ],
  perform(t) { clearing(t); } }); }
