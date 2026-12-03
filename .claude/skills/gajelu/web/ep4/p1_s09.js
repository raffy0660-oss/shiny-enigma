// ================= P1 S9 THE SEARCH NEAR THE ROOTS (145.0 - 176.4): di akar beringin. Adit menunjuk tanda X, Reyhan membayangkan emas, Mawar menjaga jarak, Ucup + Satria mulai menggali, Reyhan vs Adit. =================
// v2: one speaker = one close-up (cuts on the line starts of spk.json), inserts on Mawar's shoes and the shovel in the pit.
{ const D = DIG.pos, mp = () => DP.clone().add(CLR.mawar);
scn({ id: 'p1_s09', t0: 145.0, t1: 176.4, indoor: false, light: { fog: '#cfd0dc', sun: 0.85, cool: 0.1, sat: 0.7 },
  segs: [
    CU('adit', 145.0, 148.2, { hf0: 1.52, hf1: 1.36, ang: 0.45 }),                                                                 // "Coba lihat petanya. Ada tanda silang ..."
    CU('rey', 148.2, 151.9, { hf0: 1.52, hf1: 1.36, ang: 0.5 }),                                                                   // "Berarti tinggal gali. Siapa tahu isinya emas batangan."
    CU('rey', 151.9, 154.3, { hf0: 1.64, hf1: 1.48, ang: 0.5, flip: true }),                                                         // "Atau uang. Banyak uang." (rubs his hands)
    CU('mawar', 154.3, 157.6, { hf0: 1.48, hf1: 1.36, ang: 0.45 }),                                                                 // "Ih, jangan asal gali. Tanahnya kotor banget."
    { t0: 157.6, t1: 159.4, keys: () => { const m = mp(); return [K(157.6, V3(m.x + 0.9, 0.5, m.z + 1.6), V3(m.x, 0.2, m.z), 28, 'inout'), K(159.4, V3(m.x + 0.75, 0.42, m.z + 1.4), V3(m.x, 0.2, m.z), 28)]; }, dof: 0.004, maxblur: 0.008 },   // insert: her shoes ("Sepatu aku bisa rusak")
    CU('sat', 159.4, 162.85, { hf0: 1.44, hf1: 1.29, ang: 0.45 }),                                                                 // "Ya terus mau gimana? Masa hartanya kita tunggu keluar sendiri?"
    CU('ucup', 162.85, 164.35, { hf0: 1.56, hf1: 1.48, ang: 0.4 }),                                                                  // "Aku bantu gali, Kak." (jumps with the shovel)
    CU('sat', 164.35, 166.25, { hf0: 1.44, hf1: 1.33, ang: 0.45, flip: true }),                                                     // "Nah, itu baru semangat."
    CU('rey', 166.25, 167.7, { hf0: 1.48, hf1: 1.36, ang: 0.5 }),                                                                   // "Tenang, serahkan urusan menggali ..."
    INS(167.7, 169.85, [V3(D.x + 1.5, 0.9, D.z + 2.1), V3(D.x - 0.1, 0.15, D.z - 0.05), 30], [V3(D.x + 1.2, 0.75, D.z + 1.7), V3(D.x - 0.1, 0.1, D.z - 0.05), 30]),     // insert: the shovels bite the soil
    CU('adit', 169.85, 173.15, { hf0: 1.52, hf1: 1.36, ang: 0.45, flip: true }),                                                   // "Menggali itu butuh teknik, bukan asal mengayunkan tangan."
    CU('rey', 173.15, 176.4, { hf0: 1.56, hf1: 1.40, ang: 0.5, flip: true }),                                                        // "Ya udah, Profesor, coba tunjukin tekniknya."
  ],
  perform(t) { clearing(t); } }); }
