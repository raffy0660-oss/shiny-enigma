// ================= P3 S7 THE REAL TREASURE (87.26 - 111.68): "Mana emasnya?"; narasi Satria (mulut diam); "harta karun = sumber air"; foto dulu =================
scn({ id: 'p3_s07', t0: 87.26, t1: 111.68, indoor: false,
  segs: [
    TWOT('rey', 'sat', 87.26, 92.0, { w0: 2.8, w1: 2.5, fov: 38, dy: 0.45, fy: 0.5, ang: -0.35 }),
    CUB('sat', 92.0, 96.2, { hf0: 2.3, hf1: 2.0, az: 0.3, fov: 30, fy: 0.46 }),
    CUB('mawar', 96.2, 100.57, { hf0: 2.0, hf1: 1.8, az: -0.45, fov: 30, fy: 0.46 }),
    CUT3('ucup', 100.57, 103.6, { hf0: 2.0, hf1: 1.85, ang: 0.45, fov: 30, fy: 0.46 }),
    CUT3('sat', 103.6, 106.43, { hf0: 2.0, hf1: 1.85, ang: 0.45, fov: 30, fy: 0.46 }),
    TWOT('ucup', 'sat', 106.43, 111.59, { w0: 2.1, w1: 1.9, fov: 36, dy: 0.4, fy: 0.5, ang: 0.3 }),
  ],
  perform(t, c) { world3(t, c); } });
