// ================= P2 S5 THE ROUTE TO THE BAMBOO GROVE (47.49 - 59.19): narasi. Kelompok meninggalkan lubang galian, peta menunjuk jalur, rumpun bambu di pinggiran kampung. =================
scn({ id: 'p2_s05', t0: 47.49, t1: 59.19, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    { t0: 47.49, t1: 51.19, keys: () => walkKeys(47.49, 51.19, 5.0, 0.5, 1.55, 0.0, 0, 36, 1.2, 1.1) },                                         // "Dari petunjuk itu, kami mulai mencari aliran air yang dimaksud." (the group leaves the pit; the lens is ahead, looking back at the faces)
    CUw('adit', 51.19, 53.0, { chest: true, noTop: true, fy: 0.5, hf0: 1.25, hf1: 1.15, ang: 0.35, dy: 0.05 }),                              // "Peta menunjukkan jalur menuju ..." (insert: the map in his hands)
    CUw('adit', 53.0, 54.85, { chest: true, noTop: true, fy: 0.5, hf0: 1.15, hf1: 1.05, ang: 0.35, dy: 0.05, flip: true }),                  // "... area rumpun bambu di pinggiran kampung." (cut = the group has walked on to the bamboo: the leg jump of the route happens exactly here)
    { t0: 54.85, t1: 59.19, keys: () => walkKeys(54.85, 59.19, 6.5, -0.6, 2.0, 0.0, 0.3, 40, 1.5, 1.1) },                                      // "Kalau petunjuknya benar, ... saluran air tua di sekitar sini." (bamboo, the group walks in)
  ],
  perform(t, c) { world2(t, c); } });
