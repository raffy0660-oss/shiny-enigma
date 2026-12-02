// ================= P1 S2 UCUP DISCOVERS THE MAP (14.04 - 29.70): interior, same choreography living(t). P1-04 Ucup melongok, Satria kaget (15.9); P1-05 Ucup menunjuk, "peta harta karun"; P1-06 "Harta karun?" + "Aku ikut!" =================
{ const LX = 300, A = V3(LX - 0.95, 0.95, -0.7);
scn({ id: 'p1_s02', t0: 14.04, t1: 29.70, indoor: true,
  segs: [
    { t0: 14.04, t1: 17.9, keys: [K(14.04, V3(LX - 0.55, 1.4, 4.7), A, 36, 'inout'), K(17.9, V3(LX - 0.75, 1.38, 4.2), A, 36)] },                                   // P1-04 medium two-shot, slow push-in (startle at 15.9)
    { t0: 17.9, t1: 23.42, keys: [K(17.9, V3(LX - 0.2, 1.38, 4.3), A, 36, 'inout'), K(23.42, V3(LX - 1.0, 1.4, 4.2), A, 36)] },                                   // P1-05 gentle arc across the two while Ucup points and Satria explains
    { t0: 23.42, t1: 26.5, keys: [K(23.42, V3(LX + 0.5, 1.3, 3.6), V3(LX - 0.6, 1.1, -0.78), 34, 'inout'), K(26.5, V3(LX + 0.3, 1.28, 3.2), V3(LX - 0.62, 1.1, -0.78), 34)] },   // P1-06 on Ucup "Harta karun?"
    { t0: 26.5, t1: 29.70, keys: [K(26.5, V3(LX - 0.5, 1.45, 4.3), V3(LX - 0.9, 1.0, -0.5), 36, 'inout'), K(29.70, V3(LX - 0.7, 1.42, 3.85), V3(LX - 0.9, 1.0, -0.5), 36)] },   // Satria points at the place on the map; Ucup jumps "Aku ikut!"
  ],
  perform(t) { living(t); } }); }
