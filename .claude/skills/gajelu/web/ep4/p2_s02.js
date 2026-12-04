// ================= P2 S2 THE METAL BOX, OLD PHOTO AND FIRST NOTE (7.35 - 20.79): narasi. Ujung pipa dibuka, kotak logam kecil, foto lama + secarik kertas, petunjuk 1 dibaca. =================
scn({ id: 'p2_s02', t0: 7.35, t1: 20.79, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    { t0: 7.35, t1: 9.79, keys: [DPK(7.35, 1.3, 1.7, 3.9, 0.7, 0.45, 0.4, 36, 'inout'), DPK(9.79, 1.1, 1.6, 3.5, 0.7, 0.45, 0.4, 34)] },       // "Setelah berhasil membuka bagian ujungnya," (Ucup and Reyhan dig the pipe end free)
    { kind: 'ins', t0: 9.79, t1: 12.35, keys: () => { const e = PIPEEND(); return [K(9.79, V3(e.x + 0.2, e.y + 3.0, e.z + 0.6), V3(e.x - 0.1, e.y, e.z - 0.05), 27, 'inout'), K(12.35, V3(e.x + 0.2, e.y + 2.75, e.z + 0.55), V3(e.x + 0.05, e.y, e.z - 0.05), 26)]; }, dof: 0.004, maxblur: 0.008 },   // "kami menemukan sebuah kotak logam kecil." (the cap is twisted off, the box slides out)
    CU('sat', 12.35, 15.51, { move: false, chest: true, noTop: true, fy: 0.5, hf0: 0.95, hf1: 0.82, ang: 0.3, dy: 0.1 }),                      // "Di dalamnya ada foto lama dan secarik kertas." (insert: the box in his hands, the lid opens)
    CU('sat', 15.51, 18.37, { hf0: 1.5, hf1: 1.36, ang: 0.4 }),                                                                              // "Tempat ini adalah awal dari segalanya." (reads the note)
    CU('sat', 18.37, 20.79, { hf0: 1.62, hf1: 1.5, ang: 0.4, flip: true, fy: 0.68, noTop: true }),                                           // "Ikuti aliran yang tak pernah berhenti." (the 2D card above his head)
  ],
  perform(t, c) { world2(t, c); overlay(() => insertCard(TEXT_CARD, t, 15.9, 20.7, { cy: 0.22, w: 0.4, rot: -0.04 })); } });
