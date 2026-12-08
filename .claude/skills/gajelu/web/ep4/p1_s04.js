// ================= P1 S4 GRUP WHATSAPP (38.96 - 75.18): Irav 2 Des. Satria di rumah (kamar tamu, dingklik) memegang HP. Teman-teman HANYA menjawab di grup chat. =================
// Cuts: Satria close-up (narration, mouth shut) <-> full-frame WhatsApp (bubbles pop up on the start of each VO line). The phone/input typing and every bubble time are in WA4_MSGS (p1_common.js).
{
scn({ id: 'p1_s04', t0: 38.96, t1: 75.18, indoor: true,
  segs: [
    CU('sat', 38.96, 41.0, { hf0: 1.48, hf1: 1.33, ang: 0.45 }),                                                                   // "Gue langsung sadar kalau nyari harta karun sendirian bakal ribet."
    CU('sat', 41.0, 42.9, { hf0: 1.25, hf1: 1.13, ang: 0.35, flip: true }),                                                       // phone out of the pocket
    CU('sat', 42.9, 45.2, { hf0: 1.13, hf1: 1.13, ang: 0.35, flip: true }),                                                      // [WA full-frame: he types the invitation]
    CU('sat', 45.2, 47.6, { hf0: 1.36, hf1: 1.25, ang: 0.4 }),                                                                    // "Oi, temen-temen! Gue punya sesuatu."
    CU('sat', 47.6, 48.8, { hf0: 0.95, hf1: 0.85, ang: 0.3, chest: true, noTop: true, fy: 0.5, off: V3(0.0, -0.18, 0), dy: 0.1 }),   // insert: thumb on the phone
    CU('sat', 48.8, 52.7, { hf0: 1.25, hf1: 1.25, ang: 0.4 }),                                                                     // [WA full-frame: his message, Reyhan types, "Harta karun? Gue siap!..."]
    CU('sat', 52.7, 53.9, { hf0: 1.29, hf1: 1.29, ang: 0.45, flip: true }),                                                       // reads, grins
    CU('sat', 53.9, 58.0, { hf0: 1.25, hf1: 1.25, ang: 0.45, flip: true }),                                                        // [WA: Adit's analysis]
    CU('sat', 58.0, 60.0, { hf0: 1.33, hf1: 1.33, ang: 0.4 }),                                                                     // deadpan at Adit's lecture
    CU('sat', 60.0, 63.4, { hf0: 1.17, hf1: 1.17, ang: 0.4 }),                                                                     // [WA: Budi "boleh langsung dibagi"]
    CU('sat', 63.4, 64.9, { hf0: 1.40, hf1: 1.40, ang: 0.45, flip: true }),                                                       // narration: "Belum juga berangkat, Budi udah mikirin pembagian." (sighs)
    CU('sat', 64.9, 66.75, { hf0: 1.17, hf1: 1.17, ang: 0.45, flip: true }),                                                       // [WA: he types the reply]
    CU('sat', 66.75, 68.5, { hf0: 1.29, hf1: 1.17, ang: 0.4 }),                                                                   // "Pokoknya besok kumpul, jangan ada yang telat."
    CU('sat', 68.5, 72.7, { hf0: 1.25, hf1: 1.25, ang: 0.4 }),                                                                     // [WA: "Mawar My Bini" answers]
    CU('sat', 72.7, 75.18, { hf0: 1.33, hf1: 1.33, ang: 0.45, flip: true }),                                                       // his reaction to the long message
  ],
  perform(t) { wa(t); } }); }
