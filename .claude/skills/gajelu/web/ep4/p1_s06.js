// ================= P1 S6 ADIT'S CONFIDENT DIRECTION (84.42 - 109.62): jalan kampung (Gang Mawar), kelompok berjalan ke timur mengikuti Adit yang membaca peta. v2: one speaker = one close-up with the camera walking backwards ahead of the group (faces visible), speaker and listener twist toward each other. =================
{ const T0 = 84.42, X0 = -8.2, V = 0.92, xc = (t) => X0 + V * (t - T0);                       // group centre walks east at ~1 m/s
  const LANE = { adit: [0.0, -17.2], rey: [-1.3, -18.8], sat: [-1.4, -16.8], budi: [-3.0, -19.6], ucup: [-3.0, -15.5], mawar: [-4.4, -17.3] };      // v2: a V behind Adit so every face has a clear line to a lens ahead of the group
  const CASTS = { adit, rey, sat, budi, ucup, mawar }, PH = { adit: 0, rey: 0.4, sat: 0.9, budi: 0.2, ucup: 0.65, mawar: 0.1 };
  const pos = (n, t) => V3(xc(t) + LANE[n][0] + 0.12 * Math.sin(t * 0.7 + PH[n] * 9), 0, LANE[n][1] + 0.1 * Math.sin(t * 0.45 + PH[n] * 5));
  const PE = V3(1, 0, -0.5), gc = (t, dz = 0) => V3(xc(t) - 1.4, 1.1, -17.2 + dz);
  const ck = (t0, t1, n, d, h, dx, dz, fov, tgtFn) => { const a = []; for (let t = t0; t <= t1 + 1e-6; t += (t1 - t0) / Math.max(2, Math.round((t1 - t0) / 1.5))) { const g = tgtFn(t); a.push(K(t, V3(g.x + dx, h, dz), g, fov, 'flow')); } return a; };
scn({ id: 'p1_s06', t0: 84.42, t1: 109.62, indoor: false,
  segs: [
    CU('adit', 84.42, 85.9, { move: true, hf0: 1.52, hf1: 1.40, ang: 0.45, pref: PE }),                                           // "Berdasarkan arah mata angin ..." Adit leads, camera walks backwards ahead of him
    CU('adit', 85.9, 87.5, { move: true, chest: true, noTop: true, fy: 0.5, hf0: 1.25, hf1: 1.1, ang: 0.35, pref: PE, dy: 0.05 }),    // insert: the map in his hands
    CU('adit', 87.5, 88.7, { move: true, hf0: 1.40, hf1: 1.33, ang: 0.45, pref: PE, flip: true }),                                  // "... kita harus ke arah timur." (points)
    CU('rey', 88.7, 91.75, { move: true, hf0: 1.48, hf1: 1.36, ang: 0.5, pref: PE }),                                              // "Wih, Adit, lo kayak kompas berjalan!"
    CU('adit', 91.75, 95.2, { move: true, hf0: 1.40, hf1: 1.29, ang: 0.45, pref: PE }),                                              // "Iya memang, kalau soal logika ..."
    CU('budi', 95.2, 98.5, { move: true, hf0: 1.44, hf1: 1.33, ang: 0.5, pref: PE }),                                                // "Berarti kalau kita tersesat ..."
    CU('adit', 98.5, 99.25, { move: true, hf0: 1.40, hf1: 1.33, ang: 0.4, pref: PE, flip: true }),                                  // "Betul sekali!"
    CU('sat', 99.25, 102.3, { move: true, hf0: 1.48, hf1: 1.36, ang: 0.5, pref: PE }),                                              // "Ya udah, kita ikuti petunjuk Adit."
    { t0: 102.3, t1: 106.3, keys: () => ck(102.3, 106.3, 'b', 0, 1.55, 7.2, -24.8, 36, (t) => V3(xc(t) - 1.2, 1.1, -17.2)) },     // narration: the group walks on (3/4 front from the north side, tracking)
    { t0: 106.3, t1: 109.62, keys: () => ck(106.3, 109.62, 'c', 0, 3.0, -8.5, -17.0, 38, (t) => V3(xc(t) + 0.8, 1.0, -17.2)) },     // narration: from behind, the camera rises; full of confidence
  ],
  perform(t) {
    const x = xc(t); for (const n of Object.keys(CASTS)) { const C = CASTS[n], p = pos(n, t); place(C, p, Math.PI / 2 + 0.06 * Math.sin(t * 0.8 + PH[n] * 7)); play(C, 'walk', walkPhase(C, p.x - (X0 + LANE[n][0]) + PH[n] * 2.0)); }
    const A = CASTS.adit; holdMap(A, t, { show: true });
    // arms: Adit holds the map with both hands; points east with the right hand at 86-88 and 98.5 (Betul sekali)
    const ptE = pulse(85.8, 88.6, t) + pulse(98.5, 99.6, t); handMap(adit, 'L_', at(adit, 'Spine02', 0.3, 0.12, -0.05), { n: V3(0, 0, 1) }); if (ptE > 0.01) pointAt(adit, 'R_', V3(x + 12, 1.3, -17)); else handMap(adit, 'R_', at(adit, 'Spine02', 0.3, -0.12, -0.05), { n: V3(0, 0, 1) });
    { const gl = pulse(93.0, 94.3, t); if (gl > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.14, -0.05, -0.0).lerp(at(adit, 'Spine02', 0.3, -0.12, -0.05), 1 - gl), { n: V3(0, 0, 1) });      // gag: Adit pushes his glasses up while analysing
      const mh = pulse(103.2, 105.2, t); if (mh > 0.01) { hand(mawar, 'R_', at(mawar, 'Head', 0.02, -0.12, 0.14 + 0.02 * Math.sin(t * 6)).lerp(at(mawar, 'Hip', 0.2, -0.2, 0.3), 1 - mh)); tiltHead(mawar, 0.14 * mh, 0, 0); } }      // gag: Mawar fixes her hat while walking
    const pr = pulse(88.9, 91.3, t); if (pr > 0.01) { hand(rey, 'R_', at(rey, 'Hip', 0.35, -0.35, 0.5 * pr)); hand(rey, 'L_', at(rey, 'Hip', 0.35, 0.35, 0.5 * pr)); }
    const pu = pulse(92.0, 95.0, t); if (pu > 0.01) { leanSpine(adit, basis(adit).f, -0.1 * pu); tiltHead(adit, 0, -0.14 * pu, 0); }
    const bq = pulse(95.4, 98.2, t); if (bq > 0.01) hand(budi, 'R_', at(budi, 'Head', 0.1, -0.08, 0.0).lerp(at(budi, 'Hip', 0.3, -0.2, 0.2), 1 - bq));
    const nd = pulse(99.6, 101.8, t); if (nd > 0.01) tiltHead(sat, 0, 0.1 * Math.sin((t - 99.6) * 6) * nd, 0);
    // gaze: everyone to the speaker, otherwise ahead; Satria and Mawar glance at the lens now and then (faces)
    const who = { ADIT: adit, REYHAN: rey, BUDI: budi, SATRIA: sat, MAWAR: mawar, UCUP: ucup }[spkAt(t + 0.02)];
    { const dn = dlgNow(t + 0.02), NMS = { ADIT: adit, REYHAN: rey, BUDI: budi, SATRIA: sat, MAWAR: mawar, UCUP: ucup };
    for (const n of Object.keys(CASTS)) { const C = CASTS[n]; if (who && who !== C) lookAtPoint(C, headOf(who), 0.6); else if (dn && dn.lis && NMS[dn.lis]) lookAtPoint(C, headOf(NMS[dn.lis]), 0.6); else if (C !== adit) lookAtPoint(C, cam.position, 0.25 + 0.2 * Math.sin(t * 0.5 + PH[n] * 8)); } }
    twistPairs(t, { ADIT: adit, REYHAN: rey, BUDI: budi, SATRIA: sat, MAWAR: mawar, UCUP: ucup });
    face(adit, t, { mouth: 'smile', brows: 'up' }); face(rey, t, { mouth: 'smile' }); face(sat, t, { expr: t > 102.3 ? 'determined' : t > 99.3 ? 'neutral' : 'happy' }); face(budi, t, { mouth: 'smile' }); face(ucup, t, { expr: 'senang' }); face(mawar, t, { expr: 'cuek' });
  } }); }
