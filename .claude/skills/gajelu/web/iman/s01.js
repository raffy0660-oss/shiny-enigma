// ================= S01 OPENING (VO 0,00-2,95): hujan di halaman sekolah -> fasad -> jendela kelas berlampu. Tanpa karakter. =================
{ const t0 = 0, t1 = V(2.95);
  // kamera dalam bingkai eksterior (EXT): fase A tilt-up dari genangan ke fasad (tepat 'halaman' 1,74), fase B dolly-in ke jendela kiri sampai kaca
  const pd = ext.puddles[1].position, P = (x, y, z) => EXT(V3(x, y, z));
  const keys = [{ t: 0, pos: P(pd.x - 0.3, 0.22, pd.z + 3.2).toArray(), tgt: P(pd.x + 0.2, 0.05, pd.z - 0.5).toArray(), fov: 38, ease: 'inout' },
    { t: 1.74, pos: P(pd.x * 0.5, 0.6, 12.5).toArray(), tgt: P(0, 2.1, 0).toArray(), fov: 38, ease: 'inout' },
    { t: t1, pos: P(0.1, 1.72, 2.0).toArray(), tgt: P(0.0, 1.7, -1.0).toArray(), fov: 34, ease: 'inout' }];
  scn({ id: 's01', t0, t1, segs: [{ t0, t1, kind: 'ins', keys, fx: [], dof: 0.0006, maxblur: 0.004 }], perform: (t) => choreo(t) }); }
