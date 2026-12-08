// ================= P3 S9 PREPARING THE GROUP PHOTO (167.54 - 184.95): kamera di tripod, Reyhan berpose, Mawar mencari posisi, Budi mau di tengah, Ucup mau sebelahan =================
// v5 (Irav 5 Des): mulai 175.38 kamera = CLOSEUP ke orang yang sedang bicara (potong pada jeda): Adit / Budi / Reyhan / Budi / Ucup. Pembicara diam saat closeup-nya (jalan ke titik tersebar digeser ke saat kamera di orang lain).
scn({ id: 'p3_s09', t0: 167.45, t1: 184.95, indoor: false,
  segs: [
    CUT3('sat', 167.45, 169.2, { hf0: 2.5, hf1: 2.3, ang: 0.5, side: 1, fov: 30, fy: 0.45 }),
    CUT3('rey', 169.2, 172.05, { hf0: 2.5, hf1: 2.3, ang: 0.4, side: -1, fov: 30, fy: 0.45 }),
    CUT3('mawar', 172.05, 175.38, { hf0: 2.9, hf1: 2.5, ang: 0.7, side: 1, fov: 30, fy: 0.45 }),
    CUT3('adit', 175.38, 177.13, { hf0: 2.2, ang: 0.3, fy: 0.42 }),
    CUT3('budi', 177.13, 178.8, { hf0: 2.2, ang: 0.5, fy: 0.42 }),
    CUT3('rey', 178.8, 180.14, { hf0: 2.3, ang: 0.5, side: -1, fy: 0.44 }),
    CUT3('budi', 180.14, 181.55, { hf0: 2.2, ang: 0.5, fy: 0.42 }),
    CUT3('ucup', 181.55, 184.95, { hf0: 2.2, hf1: 2.0, ang: 0.45, fy: 0.42 }),
  ],
  perform(t, c) { world3(t, c); } });
