// ================= P3 S2 IS WATER THE TREASURE? (19.82 - 42.64): dialog di tepi saluran: Ucup, Reyhan, Adit, Mawar, Satria =================
scn({ id: 'p3_s02', t0: 19.82, t1: 42.64, indoor: false,
  segs: [
    TWO('ucup', 'rey', 19.82, 25.27, { pad: 1.2, fov: 34, tm: 22.5, fy: 0.44, w0: 2.15, w1: 1.95 }),                                                // "Jadi, harta karunnya air?" / "Lah, gue jauh-jauh ke sini cuma buat nyari air." (Reyhan menjatuhkan bahu)
    CUP3('adit', 25.27, 32.99, { auto: false, hf0: 1.75, hf1: 1.55, ang: -0.3, fov: 28, tm: 29 }),                                                              // Adit: jangan terburu-buru menyimpulkan (7,7 s, zoom pelan)
    CUP3('mawar', 32.99, 36.67, { auto: false, hf0: 1.75, hf1: 1.6, ang: -0.25, fov: 28, tm: 34.8 }),                                                             // Mawar: "taman rahasia"
    TWO('sat', 'ucup', 36.67, 42.64, { fov: 34, tm: 39.5, fy: 0.44, w0: 2.1, w1: 1.85 }),                                                           // Satria: "terus mengikuti alirannya" / Ucup: "Ayo, Kak" (two-shot, zoom pelan)
  ],
  perform(t, c) { world3(t, c); } });
