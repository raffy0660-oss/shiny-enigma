// ================= P3 S1 THE OLD PAPER BY THE CHANNEL (0.00 - 19.82): Ucup memanggil, kertas tua dari batu, Satria membaca. Kamera tenang: 5 shot, tanpa gerak cepat =================
scn({ id: 'p3_s01', t0: 0, t1: 19.82, indoor: false,
  segs: [
    CUP3('ucup', 0, 2.43, { hf0: 2.3, hf1: 2.05, ang: 0.2, fov: 30, dy: 0.0, tm: 1.2, fy: 0.46 }),                                                // "Kak, tunggu! Ada kertas lagi!" (hook: Ucup di batu, setengah badan; Satria masuk dari belakang lensa)
    TWO('sat', 'ucup', 2.43, 4.97, { pad: 1.2, fov: 34, tm: 3.8, fy: 0.44 }),                                                                      // "Hah? Mana?" / "Di dekat batu itu!" (two-shot)
    CUT3('ucup', 4.97, 8.5, { hf0: 2.7, hf1: 2.4, ang: 0.75, side: 1, fov: 30, fy: 0.42 }),                                       // v6: Ucup berjalan ke batu, menyapu tanah, mengambil kertas (belakang-samping, aksi jelas)
    TWOT('ucup', 'sat', 8.5, 10.51, { w0: 2.5, ang: 0.3, fov: 34, fy: 0.45 }),                                                       // kertas diserahkan ke Satria
    { kind: 'ins', t0: 10.51, t1: 15.2, dof: 0.003, maxblur: 0.007, keys: () => { POSEAT(12.6); const pp = NOTE3.group.getWorldPosition(V3()), d = cam.position.clone().sub(pp).setY(0).normalize(); if (d.lengthSq() < 0.1) d.set(0, 0, 1); const tg = pp.clone().add(V3(0, 0.0, 0)), pos = tg.clone().addScaledVector(d, 0.75).add(V3(0, 0.04, 0)); return zoomKeys(10.51, 15.2, pos, tg, 26, 24.5); } },      // insert: kertas di tangan Satria ("Jika suatu hari kalian menemukan...")
    CUP3('sat', 15.2, 19.82, { hf0: 1.55, hf1: 1.4, ang: -0.35, fov: 28, tm: 17.5 }),                                                                // reaksi Satria membaca "... jangan biarkan tempat ini dilupakan"
  ],
  perform(t, c) { world3(t, c); } });
