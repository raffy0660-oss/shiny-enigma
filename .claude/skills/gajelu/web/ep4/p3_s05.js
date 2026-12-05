// ================= P3 S5 THE GROUP REACTS (58.14 - 76.16): tepi kolam. Satria/Reyhan (two-shot), Adit (CU), Satria menyadari saluran mengarah ke sini =================
scn({ id: 'p3_s05', t0: 58.14, t1: 76.16, indoor: false,
  segs: [
    TWOT('sat', 'rey', 58.14, 60.45, { w0: 2.7, w1: 2.5, fov: 40, dy: 0.5, fy: 0.55, ang: 0.15 }),                                        // v6: dari belakang, air terjun di depan mereka (Satria menunjuk)
    CUT3('rey', 60.45, 62.89, { hf0: 2.3, hf1: 2.1, ang: 0.45, fov: 30, fy: 0.46 }),                                          // Reyhan girang
    CUT3('adit', 62.89, 67.37, { hf0: 2.0, hf1: 1.8, ang: 0.45, fov: 30, fy: 0.46 }),                                         // Adit mengamati aliran
    CUT3('sat', 67.37, 73.9, { hf0: 2.1, hf1: 1.85, ang: 0.35, side: 1, fov: 30, fy: 0.45 }),                                          // Satria membuka peta
    CUB('sat', 73.9, 76.16, { hf0: 2.3, hf1: 2.0, az: 0.25, fov: 30, fy: 0.46 }),                                          // Satria menatap air terjun
  ],
  perform(t, c) { world3(t, c); } });
