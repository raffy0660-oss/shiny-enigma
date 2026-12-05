// ================= P3 S5 THE GROUP REACTS (58.14 - 76.16): tepi kolam. Satria/Reyhan (two-shot), Adit (CU), Satria menyadari saluran mengarah ke sini =================
scn({ id: 'p3_s05', t0: 58.14, t1: 76.16, indoor: false,
  segs: [
    TWO('sat', 'rey', 58.14, 62.89, { ang: -0.15, fov: 40, tm: 60.5, fy: 0.55, dy: 0.3, w0: 3.2, w1: 3.0 }),                                                  // "Itu air terjun." / "Woy, kita nemu air terjun." (air terjun di belakang)
    CUP3('adit', 62.89, 67.37, { hf0: 1.8, hf1: 1.65, ang: 0.35, fov: 28, tm: 65, fy: 0.52, dy: 0.0 }),                                           // Adit: "Oke, aku akui. Tempat ini memang cantik banget."
    CUP3('sat', 67.37, 76.16, { hf0: 2.3, hf1: 1.9, ang: -0.3, fov: 30, tm: 71, fy: 0.55, dy: 0.0 }),                                               // Satria: aliran air tua memang mengarah ke sini (zoom pelan 1,7 %/s)
  ],
  perform(t, c) { world3(t, c); } });
