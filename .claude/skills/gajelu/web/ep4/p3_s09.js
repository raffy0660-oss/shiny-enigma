// ================= P3 S9 PREPARING THE GROUP PHOTO (167.54 - 184.95): kamera di tripod, Reyhan berpose, Mawar mencari posisi, Budi mau di tengah, Ucup mau sebelahan =================
// v5 (Irav 5 Des): mulai 175.38 kamera = CLOSEUP ke orang yang sedang bicara (potong pada jeda): Adit / Budi / Reyhan / Budi / Ucup. Pembicara diam saat closeup-nya (jalan ke titik tersebar digeser ke saat kamera di orang lain).
scn({ id: 'p3_s09', t0: 167.45, t1: 184.95, indoor: false,
  segs: [
    SHOT(167.45, 172.05, FWIDE(-0.2, 21.5, 2.0), FTGT(0.0, 1.2, 11.6), 38, FWIDE(-0.2, 21.5, 2.0), FTGT(0.0, 1.2, 11.6), 38, { kind: 'wide' }),         // Satria memasang kamera di tripod / Reyhan: "urusan foto, gue paling siap" (berpose)
    SHOT(172.05, 175.38, FWIDE(0.0, 22.8, 2.0), FTGT(0.0, 1.2, 10.8), 38, FWIDE(0.0, 22.8, 2.0), FTGT(0.0, 1.2, 10.8), 38, { kind: 'wide' }),          // Mawar mencari posisi paling bagus
    CUT3('adit', 175.38, 177.13, { hf0: 2.2, ang: 0.3, fy: 0.42 }),         // Adit: "Foto doang juga ribet."
    CUT3('budi', 177.13, 178.8, { hf0: 2.2, ang: 0.5, fy: 0.42 }),         // Budi: "Aku berdiri di tengah aja ya."
    CUT3('rey', 178.8, 180.14, { hf0: 2.3, ang: 0.5, side: -1, fy: 0.44 }),          // Reyhan: "Kenapa harus di tengah?"
    CUT3('budi', 180.14, 181.55, { hf0: 2.2, ang: 0.5, fy: 0.42 }),        // Budi: "Biar kelihatan semua orang."
    CUT3('ucup', 181.55, 184.95, { hf0: 2.2, hf1: 2.0, ang: 0.45, fy: 0.42 }),    // Ucup: "Kak Satria, aku mau sebelahan sama Kak." (push-in sangat pelan)
  ],
  perform(t, c) { world3(t, c); } });
