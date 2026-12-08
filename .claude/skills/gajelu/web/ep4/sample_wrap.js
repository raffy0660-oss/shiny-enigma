// ===== SAMPLE WRAP (animator, 5 Des): waktu LOKAL 0..DUR -> waktu VO + jeda beat. Disisipkan oleh scripts/build_ep4_sample.sh sebelum frame pertama. =====
{ const S = globalThis.SAMPLE, Lp = S.P - S.V0, EPS = S.EPS;
  const vOf = (L) => (L < Lp ? S.V0 + L : L < Lp + S.PAUSE ? S.P + (L - Lp) * EPS : S.P + S.PAUSE * EPS + (L - Lp - S.PAUSE));        // jeda: gambar+pose ditahan (waktu VO beku; EPS hanya untuk memilih shot kamera di dalam jeda)
  globalThis.SAMPLE.vOf = vOf; globalThis.SAMPLE.Lp = Lp;
  const f0 = window.frame, p0 = window.pose, qa0 = window.qaScan;
  window.frame = (L) => f0(vOf(L)); window.pose = (L) => p0(vOf(L));
  window.DURATION = S.DUR; globalThis.DURATION = S.DUR; }
