// ================= P2 S8 THE SNAKE SCARE (81.73 - 103.45): Ucup "ada ular!", panik serentak, reveal selang hijau (insert), Reyhan memegang selang, Adit "secara ilmiah", Reyhan "ahli selang". Tanpa ular sungguhan. =================
scn({ id: 'p2_s08', t0: 81.73, t1: 103.45, indoor: false, light: LIGHT2, lightFn: LIGHTT,
  segs: [
    CU('ucup', 81.73, 82.95, { hf0: 1.52, hf1: 1.4, ang: 0.4 }),                                                                             // "Kak, ada ular!" (jolt on "ular")
    CU('sat', 82.95, 85.89, { hf0: 1.52, hf1: 1.4, ang: 0.45 }),                                                                             // "Hah! Mana! Mana ularnya? Mana!" (everybody hops and looks around)
    { t0: 85.89, t1: 87.95, keys: () => walkKeys(85.89, 87.95, 4.3, 0.3, 1.6, 0.0, 0, 40, 1.0, 1.1) },                                       // "Tenang, jangan bergerak sembarangan!" (the whole group freezes, medium-wide)
    CU('ucup', 87.95, 89.47, { hf0: 1.52, hf1: 1.44, ang: 0.4, flip: true }),                                                                // "Itu, yang hijau itu!" (points)
    { kind: 'ins', t0: 89.47, t1: 91.25, keys: [RC(89.47, 69.3, -0.2, 1.0, RS.hose, -1.0, 0.2, 32, 'inout'), RC(91.25, 69.0, -0.1, 0.9, RS.hose, -1.0, 0.25, 31)], dof: 0.004, maxblur: 0.008 },   // "Lah, itu selang air." (INSERT: the green hose)
    CU('rey', 91.25, 95.23, { hf0: 1.56, hf1: 1.4, ang: 0.5 }),                                                                              // "Ya ampun, gue hampir meninggalkan dunia cuma gara-gara selang." (hose in hand, hand on chest)
    CU('ucup', 95.23, 97.83, { hf0: 1.52, hf1: 1.4, ang: 0.4 }),                                                                             // "Tapi bentuknya mirip ular, Kak."
    CU('adit', 97.83, 100.45, { hf0: 1.5, hf1: 1.36, ang: 0.45 }),                                                                           // "Secara ilmiah, itu jelas bukan ular."
    CU('rey', 100.45, 103.45, { hf0: 1.56, hf1: 1.4, ang: 0.5, flip: true }),                                                                // "Iya, Dit. Makasih penjelasan dari ahli selang." (slow clap, snap-zoom on the punchline)
  ],
  perform(t, c) { world2(t, c); } });
