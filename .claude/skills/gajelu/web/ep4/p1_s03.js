// ================= P1 S3 UCUP JOINS THE ADVENTURE (29.64 - 38.96): Satria menguji ("kuat jalan jauh?"), Ucup membusungkan dada, "Ya udah", "Siap!" (hormat). =================
{
scn({ id: 'p1_s03', t0: 29.64, t1: 38.96, indoor: true,
  segs: [
    CU('sat', 29.64, 31.88, { hf0: 1.36, hf1: 1.25, ang: 0.45 }),                                                                 // "Emang lu kuat jalan jauh?"
    CU('ucup', 31.88, 33.7, { hf0: 1.64, hf1: 1.48, ang: 0.45 }),                                                                  // Ucup puffs his chest (medium close-up)
    CU('ucup', 33.7, 35.46, { hf0: 1.48, hf1: 1.36, ang: 0.4, flip: true }),
    CU('sat', 35.46, 38.08, { hf0: 1.33, hf1: 1.21, ang: 0.4, flip: true }),                                                      // "Ya udah, ..." (nods)
    CU('ucup', 38.08, 38.96, { hf0: 1.56, hf1: 1.48, ang: 0.45 }),                                                                 // "Siap!" (salute)
  ],
  perform(t) { living(t); } }); }
