// ================= P2 S11 FOLLOWING THE CHANNEL (158.97 - 196.49): menyusur saluran menanjak; narasi, lalu Satria / Reyhan / Adit / Mawar / Budi saling sindir dan capek; berakhir BERSAMBUNG (air terjun TIDAK tampil) =================
scn({ id: 'p2_s11', t0: 158.97, t1: 196.49, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    { t0: 158.97, t1: 161.85, keys: () => walkKeys(158.97, 161.85, 5.0, 0.6, 1.5, 0.0, 0, 36, 1.0, 1.1) },                                       // "Kami mengikuti saluran air tua itu lebih jauh." (ahead of the group, faces visible)
    { kind: 'ins', t0: 161.85, t1: 164.13, keys: () => { const s = Sg(162.5); return [RC(161.85, s + 3.4, 0.2, 0.45, s + 0.6, 0.3, 0.2, 30, 'inout'), RC(164.13, s + 6.0, 0.2, 0.45, s + 3.4, 0.3, 0.2, 30)]; }, dof: 0.003, maxblur: 0.007 },       // "Jalurnya semakin sulit dilewati." (low, the boots on the climbing path)
    { t0: 164.13, t1: 167.5, keys: () => { const s = Sg(164.13); return [RC(164.13, s - 1.0, 4.0, 1.6, s + 0.5, 0.0, 1.1, 38, 'inout'), RC(167.5, s + 1.5, 4.0, 1.6, s + 3.5, 0.0, 1.1, 36)]; } },      // "Tapi semakin jauh kami berjalan, ..." (from the side, tracking)
    { t0: 167.5, t1: 171.03, keys: () => walkKeys(167.5, 171.03, -5.5, 0.4, 2.3, 5.0, -0.9, 40, 1.2, 0.9) },                                    // "... kami berada di jalur yang benar." (the channel leading to the depth)
    CUw('sat', 171.03, 172.55, { hf0: 1.46, hf1: 1.36, ang: 0.45 }),                                                                          // "Ayo, sedikit lagi!"
    CUw('sat', 172.55, 174.43, { hf0: 1.46, hf1: 1.36, ang: 0.45, flip: true }),                                                              // "Jangan sampai kita berhenti sekarang!" (fist)
    CUw('rey', 174.43, 176.43, { hf0: 1.56, hf1: 1.44, ang: 0.5 }),                                                                           // "Sedikit lagi katanya."
    CUw('rey', 176.43, 178.23, { hf0: 1.56, hf1: 1.44, ang: 0.5, flip: true }),                                                               // "Dari tadi sedikit lagi."
    CUw('rey', 178.23, 180.07, { hf0: 1.5, hf1: 1.4, ang: 0.5 }),                                                                             // "Kaki gue udah minta pensiun." (limps, hand on the back)
    CUw('adit', 180.07, 183.09, { hf0: 1.52, hf1: 1.36, ang: 0.45 }),                                                                         // "Kalau lu nggak banyak mengeluh, mungkin kita udah sampai."
    CUw('rey', 183.09, 185.63, { hf0: 1.56, hf1: 1.4, ang: 0.5, flip: true }),                                                                // "Lah, yang tadi bikin kita nyasar siapa?" (jolt on "Lah")
    CUw('adit', 185.63, 187.51, { hf0: 1.46, hf1: 1.4, ang: 0.45, flip: true }),                                                              // "Itu cuma kesalahan perhitungan."
    CUw('mawar', 187.51, 189.97, { hf0: 1.5, hf1: 1.36, ang: 0.45 }),                                                                         // "Bisa nggak kalian berdua berhenti berdebat?"
    CUw('mawar', 189.97, 191.89, { hf0: 1.44, hf1: 1.4, ang: 0.45, flip: true }),                                                             // "Aku udah capek denger kalian."
    CUw('budi', 191.89, 193.25, { hf0: 1.46, hf1: 1.4, ang: 0.5 }),                                                                           // "Aku juga capek."
    { t0: 193.25, t1: 196.49, keys: () => walkKeys(193.25, 196.49, 11, 1.4, 2.8, -1.0, 0.8, 40, 1.6, 0.8) },                                  // wide: the group still walks tired, the channel leads the eye to the depth (BERSAMBUNG, no waterfall)
  ],
  perform(t, c) { world2(t, c); } });
