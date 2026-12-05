// ================= P3 S7 THE REAL TREASURE (87.26 - 111.68): "Mana emasnya?"; narasi Satria (mulut diam); "harta karun = sumber air"; foto dulu =================
scn({ id: 'p3_s07', t0: 87.26, t1: 111.68, indoor: false,
  segs: [
    TWO('rey', 'sat', 87.26, 92.0, { ang: -0.45, fov: 40, tm: 89.5, fy: 0.55, dy: 0.3, w0: 3.0, w1: 2.8 }),                                                    // Reyhan: "Tapi mana emasnya?" (Satria tersenyum)
    CUP3('sat', 92.0, 100.57, { hf0: 2.1, hf1: 1.75, ang: 0.3, fov: 30, tm: 96, fy: 0.52, dy: 0.0 }),                                              // narasi: "itu dia pertanyaan yang dari tadi gue tunggu ..." (Satria diam, menatap air terjun, zoom pelan)
    TWO('ucup', 'sat', 100.57, 106.43, { ang: -0.3, fov: 38, tm: 103.5, fy: 0.5, dy: 0.3, w0: 2.0, w1: 1.8 }),                                              // Ucup: "Berarti kita berhasil ... Kak?" / Satria: "Iya, Cup. Kita berhasil."
    TWO('sat', 'ucup', 106.43, 111.59, { fov: 38, ang: 0.3, tm: 109, fy: 0.5, dy: 0.3, w0: 1.9, w1: 1.75 }),                                      // Ucup: "Tapi kalau nggak bisa dibawa pulang?" / Satria: "minimal kita foto dulu"
  ],
  perform(t, c) { world3(t, c); } });
