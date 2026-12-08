// ================= P2 S9 THE OLD WATER CHANNEL (103.45 - 129.23): narasi lalu saluran air tua; Adit menemukan simbol tiga gelombang di batu (sama dengan peta); Reyhan / Budi / Adit =================
scn({ id: 'p2_s09', t0: 103.45, t1: 129.23, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    { t0: 103.45, t1: 108.0, keys: () => walkKeys(103.45, 108.0, 5.0, 0.3, 1.6, 0.0, 0, 38, 1.3, 1.1) },                                       // "Setelah kepanikan yang nggak perlu itu, kami akhirnya menemukan sesuatu ..." (relieved, walking on)
    { kind: 'ins', t0: 108.0, t1: 111.09, keys: [RC(108.0, RS.chan0 + 4.6, 0.7, 0.8, RS.chan0 + 1.0, -1.5, 0.15, 32, 'inout'), RC(111.09, RS.chan0 + 3.6, 0.6, 0.7, RS.chan0 + 0.4, -1.5, 0.15, 30)], dof: 0.003, maxblur: 0.007 },   // "... sebuah saluran air tua yang tertutup tanaman liar." (insert: the channel)
    CUw('sat', 111.09, 114.03, { hf0: 1.52, hf1: 1.38, ang: 0.45 }),                                                                          // "Coba lihat, ada saluran air di sini."
    { kind: 'ins', t0: 114.03, t1: 116.4, keys: () => { CH.group.updateMatrixWorld(true); const w = CH.symbolWorld(V3()), f = rFrame(RS.sym); return [K(114.03, V3(w.x - f.t.x * 0.9 + f.n.x * 1.5, w.y + 0.65, w.z - f.t.z * 0.9 + f.n.z * 1.5), w, 28, 'inout'), K(116.4, V3(w.x - f.t.x * 0.7 + f.n.x * 1.25, w.y + 0.55, w.z - f.t.z * 0.7 + f.n.z * 1.25), w, 26)]; }, dof: 0.003, maxblur: 0.007 },   // "Dan lihat bagian batunya," (insert: the symbol stone)
    CU('adit', 116.4, 117.93, { hf0: 1.4, hf1: 1.3, ang: 0.4, move: false }),                                                                 // "ada simbol yang sama seperti di peta." (compares the map with the stone)
    CU('rey', 117.93, 120.95, { hf0: 1.56, hf1: 1.42, ang: 0.5 }),                                                                            // "Bentuknya kayak tiga garis bergelombang." (draws the waves in the air)
    CU('budi', 120.95, 123.03, { hf0: 1.5, hf1: 1.36, ang: 0.5 }),                                                                            // "Berarti ini tanda ombak." (both hands wave)
    CU('adit', 123.03, 125.55, { hf0: 1.5, hf1: 1.36, ang: 0.45, flip: true }),                                                               // "Lebih tepatnya simbol aliran air."
    CU('rey', 125.55, 128.0, { hf0: 1.56, hf1: 1.44, ang: 0.5, flip: true }),                                                                 // "Wah, Adit bisa juga ya ngomong sesuatu yang berguna." (slow clap)
    CU('adit', 128.0, 129.23, { hf0: 1.46, hf1: 1.4, ang: 0.45 }),                                                                            // Adit's flat reaction before "Bisa diam sebentar."
  ],
  perform(t, c) { world2(t, c); } });
