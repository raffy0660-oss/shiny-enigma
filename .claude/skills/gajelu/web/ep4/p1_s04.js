// ================= P1 S4 THE GROUP INVITATION (38.96 - 75.18): halaman depan rumah kuning Satria (teras). Narasi 38.9-45.2: Satria + Ucup keluar pintu, teman-teman sudah sibuk sendiri di halaman. Lalu ajakan: Reyhan / Adit / Budi / Mawar. =================
{ const M = (t, sx, sz, d, dx = 1.6, fov = 36, ease = 'flow') => K(t, V3(sx + dx, 1.45, sz - d), V3(sx - dx * 0.15, 1.1, sz), fov, ease);       // medium shot from the road side, never closer than ~5 m (9:16: not too close)
scn({ id: 'p1_s04', t0: 38.96, t1: 75.18, indoor: false,
  segs: [
    { t0: 38.96, t1: 42.4, keys: [K(38.96, V3(-6.0, 1.5, -20.6), V3(-7.5, 1.1, -14.2), 40, 'inout'), K(42.4, V3(-5.8, 1.5, -20.0), V3(-7.3, 1.1, -14.6), 40)] },                         // P1-08 Satria steps out of the door toward us (narration: mouth shut)
    { t0: 42.4, t1: 45.2, keys: [K(42.4, V3(-4.6, 1.6, -24.5), V3(-5.9, 1.0, -16.6), 40, 'inout'), K(45.2, V3(-4.9, 1.55, -23.6), V3(-5.9, 1.05, -16.7), 40)] },                        // wide: the friends in the yard, Satria arrives
    { t0: 45.2, t1: 49.66, keys: [M(45.2, -4.0, -17.0, 5.6, 1.8, 36, 'inout'), M(49.66, -4.2, -17.0, 5.0, 1.8, 36)] },                       // P1-09 Satria + Ucup call everyone
    { t0: 49.66, t1: 54.82, keys: [M(49.66, -5.7, -17.6, 5.4, 1.2, 36, 'inout'), M(54.82, -5.7, -17.6, 4.8, 1.2, 36)] },                     // Reyhan jumps "penderitaan gue berakhir"
    { t0: 54.82, t1: 60.76, keys: [M(54.82, -6.7, -16.4, 5.4, -1.3, 36, 'inout'), M(60.76, -6.7, -16.4, 4.8, -1.3, 36)] },                     // P1-10 Adit doubts, arms crossed
    { t0: 60.76, t1: 66.78, keys: [M(60.76, -7.8, -17.7, 5.6, 1.2, 36, 'inout'), M(66.78, -7.6, -17.5, 5.0, 1.2, 36)] },                     // P1-11 Budi "boleh langsung dibagi", Satria sighs (narasi)
    { t0: 66.78, t1: 69.3, keys: [M(66.78, -4.5, -16.8, 5.6, 1.8, 36, 'inout'), M(69.3, -4.6, -16.8, 5.1, 1.8, 36)] },                       // Satria "besok kumpul, jangan telat"
    { t0: 69.3, t1: 75.18, keys: [M(69.3, -9.0, -16.6, 5.6, 1.3, 36, 'inout'), M(75.18, -9.0, -16.6, 4.9, 1.3, 34)] },                      // P1-12 Mawar prominent: "jangan bikin penampilanku berantakan"
  ],
  perform(t) { yard(t); } }); }
