// ================= P2 S3 WHAT DOES 'THE FLOW' MEAN? (20.79 - 39.27): Reyhan (aliran musik / dana), Adit (aliran air), Budi (cari sungai?), Adit menjelaskan. Satu kalimat = satu closeup pembicara. =================
scn({ id: 'p2_s03', t0: 20.79, t1: 39.27, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    CU('rey', 20.79, 22.79, { hf0: 1.56, hf1: 1.44, ang: 0.5 }),                                                                             // "Aliran? Aliran apa?"
    CU('rey', 22.79, 25.33, { hf0: 1.6, hf1: 1.46, ang: 0.5, flip: true }),                                                                  // "Aliran musik? Aliran dana mungkin."
    CU('rey', 25.33, 26.83, { hf0: 1.46, hf1: 1.46, ang: 0.45 }),                                                                            // "Kalau ada dana, gue mau ikut."
    CU('adit', 26.83, 28.09, { hf0: 1.5, hf1: 1.5, ang: 0.45 }),                                                                             // "Bukan." (jolt)
    CU('adit', 28.09, 31.09, { hf0: 1.52, hf1: 1.36, ang: 0.45, flip: true }),                                                               // "Kemungkinan besar ini mengarah pada aliran air."
    CU('budi', 31.09, 34.49, { hf0: 1.5, hf1: 1.36, ang: 0.5 }),                                                                             // "Air? Maksudnya kita disuruh mencari sungai?"
    CU('adit', 34.49, 35.49, { hf0: 1.46, hf1: 1.46, ang: 0.45 }),                                                                           // "Bisa jadi."
    CU('adit', 35.49, 39.27, { hf0: 1.52, hf1: 1.34, ang: 0.45, flip: true }),                                                               // "Tapi kita harus cari tahu dulu hubungan foto ini ..."
  ],
  perform(t, c) { world2(t, c); } });
