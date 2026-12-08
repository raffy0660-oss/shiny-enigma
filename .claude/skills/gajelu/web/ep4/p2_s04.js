// ================= P2 S4 THE OLD PHOTO (39.27 - 47.49): Ucup bertanya siapa orang di foto, Satria tidak tahu, "diambil di Kampung Gajelu zaman dulu" =================
scn({ id: 'p2_s04', t0: 39.27, t1: 47.49, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    CU('ucup', 39.27, 40.95, { hf0: 1.56, hf1: 1.5, ang: 0.4 }),                                                                             // "Kak,"
    CU('ucup', 40.95, 42.09, { hf0: 1.85, hf1: 1.75, ang: 0.6, fy: 0.68, noTop: true }),                                          // "orang-orang di foto ini siapa?" (the photo as a 2D card above his head)
    CU('sat', 42.09, 43.57, { hf0: 1.46, hf1: 1.4, ang: 0.45 }),                                                                             // "Gue juga nggak tahu, Cuk."
    CU('sat', 43.57, 47.49, { hf0: 1.5, hf1: 1.34, ang: 0.45, flip: true }),                                                                 // "Tapi sepertinya foto ini diambil di Kampung Gajelu dulu, zaman dulu."
  ],
  perform(t, c) { world2(t, c); overlay(() => insertCard(PHOTO.canvas, t, 40.95, 42.09, { cy: 0.2, w: 0.42, rot: 0.03 })); } });
