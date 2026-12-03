// ================= P1 S2 UCUP DISCOVERS THE MAP (14.04 - 29.64): P1-04 Ucup melongok, Satria kaget (15.9); P1-05 Ucup menunjuk, "peta harta karun"; P1-06 "Harta karun?" + "Aku ikut!" =================
// v2: one speaker = one close-up (cut at the start of each line: spk.json), the two stand FACE TO FACE (Satria yaw +1.3, Ucup -1.3), map inserts on "peta harta karun" and "lokasinya".
{ const mc = LIV.mc;
scn({ id: 'p1_s02', t0: 14.04, t1: 29.64, indoor: true,
  segs: [
    CU('ucup', 14.04, 15.72, { hf0: 1.25, hf1: 1.13, ang: 0.5 }),                                                                 // "Kak, itu apa, Kak?"  (over Satria's shoulder)
    CU('sat', 15.72, 17.84, { hf0: 1.40, hf1: 1.26, ang: 0.45 }),                                                                 // "Eh, Ucup! Ngagetin aja, lu!" (startle 15.9)
    CU('ucup', 17.84, 19.86, { hf0: 1.29, hf1: 1.17, ang: 0.5 }),                                                                 // "Kakak lagi gambar harta karun?"
    CU('sat', 19.86, 21.5, { hf0: 1.33, hf1: 1.21, ang: 0.4, flip: true }),                                                       // "Bukan gambar biasa."
    INS(21.5, 23.42, [mc.clone().add(V3(0.6, 0.85, 1.25)), mc.clone().add(V3(0, 0.03, 0)), 30], [mc.clone().add(V3(0.42, 0.68, 0.98)), mc.clone().add(V3(0, 0.03, 0)), 30]),     // insert: the map "Ini peta harta karun"
    CU('ucup', 23.42, 24.54, { hf0: 1.56, hf1: 1.44, ang: 0.4 }),                                                                 // "Harta karun?" (jumps)
    CU('sat', 24.54, 26.0, { hf0: 1.33, hf1: 1.25, ang: 0.5 }),                                                                    // "Iya, dan kayaknya ..."
    INS(26.0, 28.2, [mc.clone().add(V3(-0.55, 0.75, 1.05)), mc.clone().add(V3(0, 0.06, 0.08)), 30], [mc.clone().add(V3(-0.4, 0.6, 0.85)), mc.clone().add(V3(0, 0.06, 0.08)), 30]),   // insert: his finger on the place "lokasinya"
    CU('ucup', 28.2, 29.64, { hf0: 1.56, hf1: 1.44, ang: 0.4, flip: true }),                                                      // "Aku ikut!" (jump)
  ],
  perform(t) { living(t); } }); }
