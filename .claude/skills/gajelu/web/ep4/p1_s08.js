// ================= P1 S8 THE OLD BANYAN TREE (134.24 - 145.1): lahan beringin (set terpisah, potong bersih dari S7). Narasi: tilt-up beringin, kelompok tiba. Satria: "Pohon beringinnya sama persis!" + insert peta. =================
{ const D = DIG.pos, BX = BG.c.x;
scn({ id: 'p1_s08', t0: 134.24, t1: 145.1, indoor: false, light: { fog: '#cfd0dc', sun: 0.85, cool: 0.1, sat: 0.7 },
  segs: [
    { t0: 134.24, t1: 138.4, keys: [K(134.24, V3(BX + 0.8, 1.1, 13.2), V3(BX - 0.2, 7.6, 0.8), 52, 'inout'), K(138.4, V3(BX + 0.7, 1.5, 13.8), V3(BX - 0.1, 4.2, 1.5), 48)] },                // P1-22 low angle, tilt-up the whole tree
    { t0: 138.4, t1: 142.3, keys: [K(138.4, V3(BX + 0.7, 1.6, 14.0), V3(BX - 0.1, 3.0, 2.0), 48, 'inout'), K(142.3, V3(BX - 0.1, 1.7, 13.4), V3(D.x, 1.7, D.z - 0.4), 45)] },                  // settles on the group that arrived under the tree
    { t0: 142.3, t1: 145.1, keys: [K(142.3, V3(D.x + 0.6, 1.55, D.z + 5.4), V3(D.x - 0.7, 1.15, D.z + 1.0), 36, 'inout'), K(145.1, V3(D.x + 0.5, 1.5, D.z + 4.9), V3(D.x - 0.8, 1.2, D.z + 1.0), 36)] },   // P1-23 Satria with the map, the tree behind
  ],
  perform(t) { clearing(t); } }); }
