// ================= P2 S7 THE NARROW PATH AND MAWAR'S COMPLAINT (72.45 - 81.73): jalur sempit, Mawar mengeluh (rok, sepatu, lumpur), Satria menenangkan =================
scn({ id: 'p2_s07', t0: 72.45, t1: 81.73, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    { kind: 'cu', t0: 72.45, t1: 75.17, keys: () => charKeys(72.45, 75.17, 'mawar', 2.0, 0.5, 1.45, 30, 1.2, 1.0), dof: 0.0055, maxblur: 0.0105, focusOn: 'tgt' },                                                                          // "Aduh, kenapa jalannya makin sempit?"
    { kind: 'cu', t0: 75.17, t1: 76.75, keys: () => charKeys(75.17, 76.75, 'mawar', 1.8, -0.5, 1.4, 30, 1.2, 1.0), dof: 0.0055, maxblur: 0.0105, focusOn: 'tgt' },                                                              // "Ini belum selesai, kan?"
    { kind: 'ins', t0: 76.75, t1: 79.29, keys: () => charKeys(76.75, 79.29, 'mawar', 1.2, 0.35, 0.5, 30, 1.3, 0.12), dof: 0.004, maxblur: 0.008 },   // "Aku nggak mau pulang dengan baju penuh lumpur." (insert: shoes in the mud)
    { kind: 'cu', t0: 79.29, t1: 81.73, keys: () => charKeys(79.29, 81.73, 'sat', 2.1, 0.7, 1.5, 28, 1.2, 1.28), dof: 0.0055, maxblur: 0.0105, focusOn: 'tgt' },                                                                              // "Sabar, Mawar. Kita belum jauh." (two short lines of one speaker = one shot, a clear lens in the bamboo)
  ],
  perform(t, c) { world2(t, c); } });
