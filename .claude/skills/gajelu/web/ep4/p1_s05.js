// ================= P1 S5 THE TREASURE HUNT TEAM (75.18 - 84.42): lanjutan S4. Narasi (75.2-80.0): enam karakter, tiap orang sibuk dengan wataknya; 80.4 Satria menunjukkan peta dan mengajak mulai. =================
{
scn({ id: 'p1_s05', t0: 75.18, t1: 84.42, indoor: false,
  segs: [
    { t0: 75.18, t1: 80.34, keys: [K(75.18, V3(-3.8, 2.1, -25.0), V3(-6.0, 1.0, -17.0), 42, 'flow'), K(80.34, V3(-7.4, 2.1, -24.6), V3(-6.0, 1.0, -17.0), 42)] },         // P1-13 slow orbit (6 characters, 2 rows deep, each doing their own thing)
    { t0: 80.34, t1: 84.42, keys: [K(80.34, V3(-2.7, 1.45, -22.3), V3(-4.5, 1.1, -16.6), 36, 'inout'), K(84.42, V3(-2.9, 1.42, -21.4), V3(-4.5, 1.15, -16.6), 36)] },       // P1-14 Satria holds up the map
  ],
  perform(t) { yard(t); } }); }
