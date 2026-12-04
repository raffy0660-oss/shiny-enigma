// ================= P2 S1 OPENING THE PIPE (0.00 - 7.35): lanjutan P1 S10 (posisi, sekop, galian sama, pipa belum dibuka). Satria "Tunggu dulu ... Ada sesuatu di dalamnya", Ucup "Buka, Kak! Buka!" =================
// v2: 1 sentence = 1 shot, cuts 0.09 s before the first word, faces to the lens (cu), insert on the pipe end when it is named
scn({ id: 'p2_s01', t0: 0, t1: 7.35, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    { t0: 0, t1: 0.87, keys: [DPK(0, 0.7, 1.45, 6.0, -0.2, 0.95, 0.2, 38, 'inout'), DPK(0.87, 0.65, 1.42, 5.5, -0.15, 0.95, 0.2, 38)] },          // same composition as the end of P1 S10, "Tunggu dulu,"
    CU('sat', 0.87, 2.51, { hf0: 1.5, hf1: 1.32, ang: 0.45 }),                                                                              // "... ini bukan pipa biasa."
    { kind: 'ins', t0: 2.51, t1: 3.97, keys: () => { const e = PIPEEND(); return [K(2.51, V3(e.x + 0.15, e.y + 3.0, e.z + 0.55), V3(e.x - 0.25, e.y, e.z - 0.05), 26, 'inout'), K(3.97, V3(e.x + 0.1, e.y + 2.75, e.z + 0.5), V3(e.x - 0.25, e.y, e.z - 0.05), 25)]; }, dof: 0.004, maxblur: 0.008 },      // insert: the pipe end in the pit ("Coba lihat bagian ujungnya.")
    CU('sat', 3.97, 5.67, { hf0: 1.46, hf1: 1.3, ang: 0.45, flip: true }),                                                                  // "Ada sesuatu di dalamnya."
    CU('ucup', 5.67, 7.35, { hf0: 1.56, hf1: 1.45, ang: 0.4 }),                                                                              // "Buka, Kak! Buka!"
  ],
  perform(t, c) { world2(t, c); } });
