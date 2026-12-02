// ================= P1 S10 THE BURIED PIPE (176.4 - 189.2): galian di akar beringin. Narasi: menggali, tanah dibersihkan, besi muncul. Budi "ada besi!" (detail pipa), Reyhan "ternyata pipa", lalu BERSAMBUNG... (overlay 50 % hitam, tahan 3 s). =================
{ const D = DIG.pos;
scn({ id: 'p1_s10', t0: 176.4, t1: 189.3, indoor: false, light: { fog: '#cfd0dc', sun: 0.85, cool: 0.1, sat: 0.7 },
  segs: [
    { t0: 176.4, t1: 181.6, keys: [K(176.4, V3(D.x + 1.1, 1.5, D.z + 6.8), V3(D.x - 0.4, 1.0, D.z + 0.3), 38, 'inout'), K(181.6, V3(D.x + 1.0, 1.4, D.z + 6.2), V3(D.x - 0.3, 0.85, D.z + 0.2), 37)] },                  // P1-28 slow dolly-in as the iron shows
    { t0: 181.6, t1: 183.0, keys: [K(181.6, V3(D.x + 0.3, 2.5, D.z + 1.9), V3(D.x - 0.05, -0.35, D.z + 0.05), 32, 'inout'), K(183.0, V3(D.x + 0.25, 2.35, D.z + 1.7), V3(D.x - 0.05, -0.35, D.z + 0.05), 32)] },      // P1-29 detail: the rusty pipe (Budi "ada besi!")
    { t0: 183.0, t1: 189.3, keys: [K(183.0, V3(D.x + 0.8, 1.5, D.z + 6.4), V3(D.x - 0.2, 0.95, D.z + 0.2), 38, 'inout'), K(189.3, V3(D.x + 0.7, 1.45, D.z + 6.0), V3(D.x - 0.2, 0.95, D.z + 0.2), 38)] },       // P1-30/31 everyone round the pipe, Reyhan's punchline, then the held composition under BERSAMBUNG
  ],
  perform(t) { clearing(t); } }); }
