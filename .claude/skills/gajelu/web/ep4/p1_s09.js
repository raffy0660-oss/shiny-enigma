// ================= P1 S9 THE SEARCH NEAR THE ROOTS (145.1 - 176.4): di akar beringin. Adit menunjuk tanda X, Reyhan membayangkan emas, Mawar menjaga jarak, Ucup + Satria mulai menggali, Reyhan vs Adit. =================
{ const D = DIG.pos, M = (t, sx, sz, d, dx = 1.2, fov = 36, ease = 'flow') => K(t, V3(sx + dx, 1.45, sz + d), V3(sx - dx * 0.15, 1.1, sz), fov, ease);       // medium from the +z side (lens), never closer than ~5 m
scn({ id: 'p1_s09', t0: 145.1, t1: 176.4, indoor: false, light: { fog: '#cfd0dc', sun: 0.85, cool: 0.1, sat: 0.7 },
  segs: [
    { t0: 145.1, t1: 151.7, keys: [M(145.1, D.x - 0.9, D.z - 0.1, 8.6, 1.8, 40, 'inout'), M(151.7, D.x - 0.4, D.z - 0.1, 7.6, 1.8, 40)] },                // P1-24 Adit shows the X (wide: the cross on the ground is the centre)
    { t0: 151.7, t1: 154.4, keys: [M(151.7, D.x + 2.1, D.z - 0.1, 5.8, 1.2, 36, 'inout'), M(154.4, D.x + 2.1, D.z - 0.1, 5.2, 1.2, 36)] },                // Reyhan "Atau uang. Banyak uang."
    { t0: 154.4, t1: 162.94, keys: [M(154.4, D.x + 3.5, D.z + 1.9, 6.0, 1.2, 36, 'inout'), M(162.94, D.x + 2.4, D.z + 1.4, 6.2, 1.2, 36)] },             // P1-25 Mawar apart at the edge, Satria's reply
    { t0: 162.94, t1: 166.3, keys: [M(162.94, D.x + 0.9, D.z + 1.0, 5.6, 1.0, 36, 'inout'), M(166.3, D.x - 0.2, D.z + 0.8, 5.4, 1.0, 36)] },               // P1-26 Ucup "Aku bantu gali", Satria encourages, both dig
    { t0: 166.3, t1: 170.0, keys: [M(166.3, D.x + 2.1, D.z - 0.1, 6.2, 1.4, 38, 'inout'), M(170.0, D.x + 1.2, D.z - 0.1, 6.0, 1.4, 38)] },             // P1-27 Reyhan steps up
    { t0: 170.0, t1: 176.4, keys: [M(170.0, D.x - 1.9, D.z - 0.1, 6.0, 1.6, 38, 'inout'), M(176.4, D.x - 0.5, D.z - 0.1, 7.2, 1.6, 40)] },             // Adit lectures technique, "Profesor" sarcasm
  ],
  perform(t) { clearing(t); } }); }
