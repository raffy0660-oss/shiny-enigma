// ================= P1 S6 ADIT'S CONFIDENT DIRECTION (84.42 - 109.62): jalan kampung (Gang Mawar), kelompok berjalan ke timur mengikuti Adit yang membaca peta. Kamera di depan kelompok (wajah terlihat), ikut berjalan. =================
{ const T0 = 84.42, X0 = -8.2, V = 0.92, xc = (t) => X0 + V * (t - T0);                       // group centre walks east at ~1 m/s
  const LANE = { adit: [0.0, -17.2], rey: [-1.1, -18.3], sat: [-1.5, -16.8], budi: [-2.5, -17.6], ucup: [-2.1, -17.0], mawar: [-3.3, -18.0] };
  const CASTS = { adit, rey, sat, budi, ucup, mawar }, PH = { adit: 0, rey: 0.4, sat: 0.9, budi: 0.2, ucup: 0.65, mawar: 0.1 };
  const pos = (n, t) => V3(xc(t) + LANE[n][0] + 0.12 * Math.sin(t * 0.7 + PH[n] * 9), 0, LANE[n][1] + 0.1 * Math.sin(t * 0.45 + PH[n] * 5));
  const gc = (t, dz = 0) => V3(xc(t) - 1.4, 1.1, -17.2 + dz);
  const ck = (t0, t1, n, d, h, dx, dz, fov, tgtFn) => { const a = []; for (let t = t0; t <= t1 + 1e-6; t += (t1 - t0) / Math.max(2, Math.round((t1 - t0) / 1.5))) { const g = tgtFn(t); a.push(K(t, V3(g.x + dx, h, dz), g, fov, 'flow')); } return a; };
scn({ id: 'p1_s06', t0: 84.42, t1: 109.62, indoor: false,
  segs: [
    { t0: 84.42, t1: 91.74, keys: () => ck(84.42, 91.74, 'a', 0, 1.5, 8.2, -18.4, 36, (t) => V3(xc(t) - 0.8, 1.15, -17.0)) },                      // P1-15 camera ahead, Adit leads and points east, Reyhan praises
    { t0: 91.74, t1: 102.32, keys: () => ck(91.74, 102.32, 'b', 0, 1.55, 7.2, -24.8, 36, (t) => V3(xc(t) - 1.2, 1.1, -17.2)) },                     // P1-16 3/4 front from the north side, tracking
    { t0: 102.32, t1: 109.62, keys: () => ck(102.32, 109.62, 'c', 0, 3.0, -8.5, -17.0, 38, (t) => V3(xc(t) + 0.8, 1.0, -17.2)) },                   // P1-17 narration: the camera rises a little, the group walks on full of confidence
  ],
  perform(t) {
    const x = xc(t); for (const n of Object.keys(CASTS)) { const C = CASTS[n], p = pos(n, t); place(C, p, Math.PI / 2 + 0.06 * Math.sin(t * 0.8 + PH[n] * 7)); play(C, 'walk', (t - T0) * 1.08 + PH[n] * 3.1); }
    const A = CASTS.adit; holdMap(A, t, { show: true });
    // arms: Adit holds the map with both hands; points east with the right hand at 86-88 and 98.5 (Betul sekali)
    const ptE = pulse(85.8, 88.6, t) + pulse(98.5, 99.6, t); hand(adit, 'L_', at(adit, 'Spine02', 0.3, 0.28, -0.05), { n: V3(0, 0, 1) }); if (ptE > 0.01) pointAt(adit, 'R_', V3(x + 12, 1.3, -17)); else hand(adit, 'R_', at(adit, 'Spine02', 0.3, -0.28, -0.05), { n: V3(0, 0, 1) });
    const pr = pulse(88.9, 91.3, t); if (pr > 0.01) { hand(rey, 'R_', at(rey, 'Hip', 0.35, -0.35, 0.5 * pr)); hand(rey, 'L_', at(rey, 'Hip', 0.35, 0.35, 0.5 * pr)); }
    const pu = pulse(92.0, 95.0, t); if (pu > 0.01) { leanSpine(adit, basis(adit).f, -0.1 * pu); tiltHead(adit, 0, -0.14 * pu, 0); }
    const bq = pulse(95.4, 98.2, t); if (bq > 0.01) hand(budi, 'R_', at(budi, 'Head', 0.1, -0.08, 0.0).lerp(at(budi, 'Hip', 0.3, -0.2, 0.2), 1 - bq));
    const nd = pulse(99.6, 101.8, t); if (nd > 0.01) tiltHead(sat, 0, 0.1 * Math.sin((t - 99.6) * 6) * nd, 0);
    // gaze: everyone to the speaker, otherwise ahead; Satria and Mawar glance at the lens now and then (faces)
    const who = { ADIT: adit, REYHAN: rey, BUDI: budi, SATRIA: sat, MAWAR: mawar, UCUP: ucup }[spkAt(t + 0.02)];
    for (const n of Object.keys(CASTS)) { const C = CASTS[n]; if (who && who !== C) lookAtPoint(C, headOf(who), 0.55); else if (C !== adit) lookAtPoint(C, cam.position, 0.25 + 0.2 * Math.sin(t * 0.5 + PH[n] * 8)); }
    face(adit, t, { mouth: 'smile', brows: 'up' }); face(rey, t, { mouth: 'smile' }); face(sat, t, { expr: t > 102.3 ? 'determined' : t > 99.3 ? 'neutral' : 'happy' }); face(budi, t, { mouth: 'smile' }); face(ucup, t, { expr: 'senang' }); face(mawar, t, { expr: 'cuek' });
  } }); }
