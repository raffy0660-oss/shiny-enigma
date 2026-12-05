// ================= P3 S8 NAMING THE WATERFALL (111.68 - 167.54): narasi lalu debat nama: Reyhan, Mawar, Adit (Gujale), semua sepakat =================
const FWIDE = (x, z, h, tx, ty, tz) => () => AW(x, z).add(V3(0, h, 0)), FTGT = (x, y, z) => () => V3(x, y, z);
scn({ id: 'p3_s08', t0: 111.59, t1: 167.45, indoor: false,
  segs: [
    SHOT(111.59, 118.0, FWIDE(2.6, 25.0, 2.0), FTGT(1.2, 3.4, 8), 46, FWIDE(2.6, 26.0, 2.0), FTGT(1.2, 3.5, 8), 46.5),                                      // narasi: "Setelah perjalanan panjang ... harta karun yang sebenarnya" (wide, sinar sore)
    SHOT(118.0, 124.31, FWIDE(3.4, 22.0, 2.0), FTGT(1.4, 1.5, 10.5), 38, FWIDE(3.4, 22.6, 2.0), FTGT(1.4, 1.6, 10.5), 38.6),                          // narasi: "ada satu hal yang belum kami putuskan: nama air terjun ini." (kelompok di tepi kolam)
    TWO('rey', 'sat', 124.31, 131.9, { ang: -0.45, fov: 40, tm: 128, fy: 0.5, dy: 0.4, w0: 2.9, w1: 2.7 }),                                                  // Reyhan: "Air Terjun Reyhan aja" / Satria: "Kenapa harus nama lu?" / Reyhan: "yang paling berjasa"
    TWO('sat', 'rey', 131.9, 136.55, { fov: 40, ang: -0.45, tm: 134, fy: 0.5, dy: 0.4, w0: 2.8, w1: 2.7 }),                                       // Satria: "Berjasa bikin kita nyasar?" / Reyhan: "bagian dari petualangan"
    CUP3('mawar', 136.55, 143.17, { hf0: 1.8, hf1: 1.62, ang: 0.3, fov: 30, tm: 140, fy: 0.52, dy: 0.0 }),                                          // Mawar: "Air Terjun Mawar jauh lebih cocok"
    TWO('adit', 'rey', 143.17, 153.37, { ang: -0.45, fov: 40, tm: 148, fy: 0.5, dy: 0.4, w0: 2.0, w1: 1.85, pad: 1.4 }),                                      // Adit: "Air Terjun Gujale" / Reyhan: "Keren juga, Dit."
    SHOT(153.37, 159.11, FWIDE(-0.4, 23.0, 2.0), FTGT(1.4, 1.3, 10.6), 38, FWIDE(-0.4, 23.0, 2.0), FTGT(1.4, 1.3, 10.6), 38, { kind: 'wide' }),            // Satria setuju / Budi: gampang diingat / Reyhan: nama gue udah bagus (kelompok, bukan wawancara)
    TWO('adit', 'sat', 159.11, 167.45, { ang: -0.45, fov: 40, tm: 163, fy: 0.5, dy: 0.4, w0: 2.9, w1: 2.6 }),                                                 // Adit: "Bagus buat nama orang" / Satria: "kita sepakat ... Air Terjun Gujale"
  ],
  perform(t, c) { world3(t, c); } });
