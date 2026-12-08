// ================= P3 S4 THE WATERFALL REVEAL (54.86 - 58.14): dolly pelan melewati foreground, membuka wide: air terjun, kolam, batu, kabut, sinar. Ucup "Wow" (suara saja). =================
scn({ id: 'p3_s04', t0: 54.86, t1: 58.14, indoor: false,
  segs: [ SHOT(54.86, 58.14, () => AW(0.6, 27.8).add(V3(0, 1.9, 0)), () => V3(0, 5.4, 0), 50, () => AW(0.6, 24.8).add(V3(0, 1.9, 0)), () => V3(0, 5.6, 0), 50, { dof: 0.0 }) ],
  perform(t, c) { world3(t, c); } });
