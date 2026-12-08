// ================= P3 S6 THE THREE-WAVE SYMBOL RETURNS (76.16 - 87.26): batu bersimbol di tepi kolam; Ucup menunjuk, Adit membaca dan membandingkan dengan peta =================
const SYMV = () => V3(SYMP.x, F3.heightAt(SYMP.x, SYMP.z) + 0.7, SYMP.z);
scn({ id: 'p3_s06', t0: 76.16, t1: 87.26, indoor: false,
  segs: [
    TWOT('ucup', 'adit', 76.16, 79.0, { w0: 2.6, w1: 2.4, fov: 32, dy: 0.35, fy: 0.46, ang: -0.1 }),                                          // Ucup berlari ke batu
    TWOT('ucup', 'adit', 79.0, 83.0, { w0: 2.8, w1: 2.5, fov: 34, dy: 0.45, fy: 0.5, ang: 0.35 }),                                    // OTS dari belakang: Ucup menunjuk, Adit memeriksa batu simbol
    CUP3('adit', 83.0, 87.26, { hf0: 1.9, hf1: 1.75, ang: -0.35, fov: 30, tm: 85, fy: 0.5 }),
  ],
  perform(t, c) { world3(t, c); } });
