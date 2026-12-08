// ================= P2 S6 THE 'MAKE OUR OWN RIVER' JOKE (59.19 - 72.45): Reyhan, Adit, Budi, Reyhan memuji Budi. Berjalan di tepi rumpun bambu. =================
scn({ id: 'p2_s06', t0: 59.19, t1: 72.45, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    CUw('rey', 59.19, 61.57, { hf0: 1.56, hf1: 1.44, ang: 0.5 }),                                                                            // "Kalau nggak ada, kita bikin sendiri aja."
    CUw('adit', 61.57, 64.17, { hf0: 1.52, hf1: 1.38, ang: 0.45 }),                                                                          // "Itu bukan cara kerja pencarian harta karun."
    CUw('budi', 64.17, 68.75, { hf0: 1.52, hf1: 1.34, ang: 0.5 }),                                                                           // "Kalau kita bikin sungai sendiri, berarti kita bisa bikin harta karun sendiri juga."
    CUw('rey', 68.75, 70.11, { hf0: 1.48, hf1: 1.44, ang: 0.5, flip: true }),                                                                // "Wah, Budi,"
    CUw('budi', 70.11, 72.45, { hf0: 1.46, hf1: 1.36, ang: 0.5, flip: true }),                                                               // "sekali-kali otak lu menyala juga." (Budi's proud reaction)
  ],
  perform(t, c) { world2(t, c); } });
