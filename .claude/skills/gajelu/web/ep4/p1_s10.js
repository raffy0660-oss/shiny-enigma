// ================= P1 S10 THE BURIED PIPE (176.4 - 189.3): galian di akar beringin. Narasi: menggali, besi muncul. Budi "ada besi!", Reyhan "ternyata pipa", lalu BERSAMBUNG... (overlay 50 % hitam, tahan 3 s). =================
// The ending composition (everybody round the pipe, not opened) is unchanged so Part 2 still connects.
{ const D = DIG.pos;
scn({ id: 'p1_s10', t0: 176.4, t1: 189.3, indoor: false, light: { fog: '#cfd0dc', sun: 0.85, cool: 0.1, sat: 0.7 },
  segs: [
    { t0: 176.4, t1: 179.0, keys: [K(176.4, V3(D.x + 1.1, 1.5, D.z + 6.8), V3(D.x - 0.4, 1.0, D.z + 0.3), 38, 'inout'), K(179.0, V3(D.x + 1.05, 1.45, D.z + 6.5), V3(D.x - 0.35, 0.95, D.z + 0.25), 38)] },                  // group wide: they dig (action)
    { t0: 179.0, t1: 181.55, keys: [K(179.0, V3(D.x - 1.5, 0.7, D.z + 2.4), V3(D.x - 0.1, 0.25, D.z - 0.05), 28, 'inout'), K(181.55, V3(D.x - 1.15, 0.6, D.z + 2.0), V3(D.x - 0.1, 0.1, D.z - 0.05), 28)], dof: 0.004, maxblur: 0.008 },   // insert: the shovel in the pit, the iron shows
    CU('budi', 181.55, 183.0, { hf0: 1.40, hf1: 1.29, ang: 0.45 }),                                                                                                       // "Woy, ada besi!"
    CU('rey', 183.0, 184.8, { hf0: 1.44, hf1: 1.33, ang: 0.5 }),                                                                                                          // "Lah, kirain emas, ..." (slumps)
    { t0: 184.8, t1: 185.96, keys: [K(184.8, V3(D.x + 0.3, 2.5, D.z + 1.9), V3(D.x - 0.05, -0.35, D.z + 0.05), 32, 'inout'), K(185.96, V3(D.x + 0.25, 2.35, D.z + 1.7), V3(D.x - 0.05, -0.35, D.z + 0.05), 32)], dof: 0.002, maxblur: 0.005 },   // detail: the rusty pipe "... ternyata pipa."
    { t0: 185.96, t1: 189.3, keys: [K(185.96, V3(D.x + 0.8, 1.5, D.z + 6.4), V3(D.x - 0.2, 0.95, D.z + 0.2), 38, 'inout'), K(189.3, V3(D.x + 0.7, 1.45, D.z + 6.0), V3(D.x - 0.2, 0.95, D.z + 0.2), 38)] },             // everyone round the pipe, held under BERSAMBUNG
  ],
  perform(t) { clearing(t); } }); }
