// ================= P3 S6 THE THREE-WAVE SYMBOL RETURNS (76.16 - 87.26): batu bersimbol di tepi kolam; Ucup menunjuk, Adit membaca dan membandingkan dengan peta =================
const SYMV = () => V3(SYMP.x, F3.heightAt(SYMP.x, SYMP.z) + 0.7, SYMP.z);
scn({ id: 'p3_s06', t0: 76.16, t1: 87.26, indoor: false,
  segs: [
    CUP3('ucup', 76.16, 79.0, { hf0: 2.0, hf1: 1.85, ang: -0.5, fov: 30, tm: 78.2, fy: 0.5 }),                                                      // Ucup: "Kak, lihat batu itu. Ada simbolnya."
    SHOT(79.0, 83.0, () => V3(5.5, 1.3, 10.8), () => V3(5.05, 1.05, 8.0), 30, () => V3(5.5, 1.3, 10.8), () => V3(5.05, 1.05, 8.0), 28.5, { kind: 'ins', dof: 0.003 }),      // insert: batu tiga garis bergelombang ("Tiga garis bergelombang, sama persis ...")
    CUP3('adit', 83.0, 87.26, { hf0: 1.9, hf1: 1.75, ang: -0.35, fov: 30, tm: 85, fy: 0.5 }),                                                       // Adit membandingkan peta: "Berarti ini memang tempat yang kita cari."
  ],
  perform(t, c) { world3(t, c); } });
