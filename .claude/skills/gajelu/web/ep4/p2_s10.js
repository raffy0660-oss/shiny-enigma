// ================= P2 S10 THE SECOND CLUE (129.23 - 158.97): tulisan kedua di batu, Budi bingung, Adit "ikuti saluran", Satria menyimpulkan, Budi takut kehausan, punchline "air yang nggak bikin sakit perut" =================
scn({ id: 'p2_s10', t0: 129.23, t1: 158.97, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    CU('adit', 129.23, 130.43, { hf0: 1.46, hf1: 1.4, ang: 0.45 }),                                                                           // "Bisa diam sebentar."
    CU('adit', 130.43, 132.17, { hf0: 1.46, hf1: 1.36, ang: 0.45, flip: true }),                                                              // "Ada tulisan lagi di sini."
    { kind: 'ins', t0: 132.17, t1: 135.89, keys: () => { CH.group.updateMatrixWorld(true); const w = CH.textStone.getWorldPosition(V3()), f = rFrame(RS.txt); return [K(132.17, V3(w.x - f.t.x * 1.0 + f.n.x * 2.8, w.y + 0.8, w.z - f.t.z * 1.0 + f.n.z * 2.8), w, 38, 'inout'), K(135.89, V3(w.x - f.t.x * 0.8 + f.n.x * 2.45, w.y + 0.7, w.z - f.t.z * 0.8 + f.n.z * 2.45), w, 36)]; }, dof: 0.003, maxblur: 0.007 },   // "Saat air berhenti mengalir, carilah tempat asalnya." (the text on the stone)
    CU('budi', 135.89, 137.27, { hf0: 1.5, hf1: 1.42, ang: 0.5 }),                                                                            // "Maksudnya gimana?"
    CU('budi', 137.27, 139.59, { hf0: 1.5, hf1: 1.36, ang: 0.5, flip: true }),                                                                // "Kalau airnya berhenti, kita cari dari mana?"
    CU('adit', 139.59, 142.4, { hf0: 1.52, hf1: 1.36, ang: 0.45 }),                                                                           // "Mungkin kita harus mengikuti saluran ini ..."
    { t0: 142.4, t1: 144.99, keys: () => { const s = Sg(142.4); return [RC(142.4, s - 3.6, 0.9, 2.5, s + 10, -1.2, 0.3, 38, 'inout'), RC(144.99, s - 3.2, 0.9, 2.5, s + 10, -1.2, 0.3, 36)]; } },      // "... sampai menemukan sumber airnya." (the channel leads the eye along the route)
    CU('sat', 144.99, 148.23, { hf0: 1.54, hf1: 1.38, ang: 0.45 }),                                                                           // "Jadi kita harus mencari dari mana air ini berasal."
    CU('budi', 148.23, 151.99, { hf0: 1.52, hf1: 1.36, ang: 0.5, flip: true }),                                                               // "Tapi kalau sumbernya jauh, kita bisa kehausan duluan dong."
    CU('sat', 151.99, 155.03, { hf0: 1.5, hf1: 1.36, ang: 0.45, flip: true }),                                                                // "Tenang, Bud. Kalau haus, minum air."
    CU('budi', 155.03, 156.43, { hf0: 1.5, hf1: 1.42, ang: 0.5 }),                                                                            // "Air yang mana?"
    CU('sat', 156.43, 158.97, { hf0: 1.56, hf1: 1.34, ang: 0.45 }),                                                                           // "Air yang nggak bikin sakit perut." (deadpan, snap-zoom)
  ],
  perform(t, c) { world2(t, c); } });
