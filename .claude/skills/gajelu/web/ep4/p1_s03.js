// ================= P1 S3 UCUP JOINS THE ADVENTURE (29.70 - 38.96): interior. Satria menguji ("kuat jalan jauh?"), Ucup membusungkan dada, "Ya udah", "Siap!" (hormat). Tidak pindah ke gudang. =================
{ const LX = 300, A = V3(LX - 0.95, 1.0, -0.7);
scn({ id: 'p1_s03', t0: 29.70, t1: 38.96, indoor: true,
  segs: [
    { t0: 29.70, t1: 35.52, keys: [K(29.70, V3(LX - 0.2, 1.35, 4.5), A, 36, 'inout'), K(35.52, V3(LX - 0.4, 1.32, 3.9), A, 36)] },                        // medium two-shot, slow push-in
    { t0: 35.52, t1: 38.96, keys: [K(35.52, V3(LX - 0.9, 1.4, 4.2), V3(LX - 0.95, 1.0, -0.55), 36, 'inout'), K(38.96, V3(LX - 0.85, 1.38, 3.8), V3(LX - 0.95, 1.0, -0.6), 36)] },   // "Siap!" then Satria looks at the map / thinks whom to invite
  ],
  perform(t) { living(t); } }); }
