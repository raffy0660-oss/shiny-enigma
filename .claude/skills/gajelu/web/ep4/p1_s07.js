// ================= (v2 close-ups per speaker + facing pairs) P1 S7 THE WRONG WAY (109.62 - 134.18): depan rumah warga (set buildWargaFront di (300,0,-90)). Kelompok berhenti canggung, pemilik rumah (amba.glb, label "PEMILIK RUMAH") menegur dari ambang pintu, Reyhan keceplosan, Adit "Gue tahu!". =================
{ const Z0 = 8.0, FR = { sat: [-0.4, Z0], adit: [-1.6, Z0 + 0.2], rey: [-2.8, Z0], budi: [-3.8, Z0 + 1.0], mawar: [-5.0, Z0 + 0.8], ucup: [0.8, Z0 + 0.9] };
  const CS = { sat, adit, rey, budi, mawar, ucup }, PHS = { sat: 0.9, adit: 0, rey: 0.4, budi: 0.2, mawar: 0.1, ucup: 0.65 };
  const OWN = WARGA_SPOT.clone(), IN = WF.group.localToWorld(V3(WF.ownerSpot.x, 0.16, 0.9));
  const tgtW = (n) => WFW(FR[n][0], 0, FR[n][1]), arr = (n) => WFW(FR[n][0] + 4.0 + PHS[n] * 1.2, 0, FR[n][1] - 0.2 * (PHS[n] > 0.5 ? -1 : 1));
  const H = (x, y, z) => WFW(x, y, z), NZ = V3(0, 0, -1);
  const posS7 = (nm) => ({ SATRIA: tgtW('sat'), ADIT: tgtW('adit'), REYHAN: tgtW('rey'), BUDI: tgtW('budi'), MAWAR: tgtW('mawar'), UCUP: tgtW('ucup'), 'PEMILIK RUMAH': OWN })[nm];
scn({ id: 'p1_s07', t0: 109.62, t1: 134.24, indoor: false,
  segs: [
    { t0: 109.62, t1: 111.5, keys: [K(109.62, H(1.2, 1.5, 2.9), H(-2.0, 1.1, 8.3), 42, 'inout'), K(111.5, H(1.0, 1.5, 3.0), H(-2.0, 1.1, 8.3), 40)] },                                  // establishing: the team arrives and stops awkwardly in front of the house (Reyhan: "Dit, kok kita malah ...")
    CU('rey', 111.5, 112.55, { hf0: 1.52, hf1: 1.45, ang: 0.4, pref: NZ }),                                                                                       // ... "sampai depan rumah orang?"
    CU('adit', 112.55, 115.1, { hf0: 1.40, hf1: 1.29, ang: 0.45, pref: NZ }),                                                               // "Ini mungkin jalur alternatif."
    CU('amba', 115.1, 116.55, { hf0: 1.64, hf1: 1.48, ang: 0.35, pref: V3(0, 0, 1), dy: -0.2, fy: 0.38 }),                                  // "Woy! Kalian mau ngapain ..." the owner, low angle, from the team's side
    CU('sat', 116.55, 120.1, { hf0: 1.40, hf1: 1.21, ang: 0.45, pref: NZ }),                                                                // Satria's shock, then "Maaf, Pak, kami cuma lagi nyari jalan."
    CU('rey', 120.1, 122.3, { hf0: 1.44, hf1: 1.33, ang: 0.5, pref: NZ, flip: true }),                                                      // "Iya, Pak, kami nyari harta karun."
    CU('sat', 122.3, 124.45, { hf0: 1.36, hf1: 1.25, ang: 0.5, pref: NZ, flip: true }),                                                     // "Reyhan! Nggak usah diumbar semuanya!"
    CU('budi', 124.45, 126.5, { hf0: 1.44, hf1: 1.33, ang: 0.5, pref: NZ }),                                                                // "Lah, emang harta karunnya rahasia?"
    CU('adit', 126.5, 128.3, { hf0: 1.40, hf1: 1.29, ang: 0.45, pref: NZ, flip: true }),                                                    // "Sepertinya kita salah mengambil jalur."
    INS(128.3, 131.25, [H(1.6, 1.3, 6.4), OWN.clone().add(V3(0.2, 1.1, 0)), 28], [H(1.3, 1.3, 5.9), OWN.clone().add(V3(0.2, 1.1, 0)), 28]),       // cutaway: the owner goes in and the door closes (Adit's line goes on)
    CU('rey', 131.25, 133.3, { hf0: 1.44, hf1: 1.33, ang: 0.5, pref: NZ }),                                                                 // "Bahasa gampangnya nyasar."
    CU('adit', 133.3, 134.24, { hf0: 1.33, hf1: 1.17, ang: 0.4, pref: NZ, flip: true }),                                                     // "Gue tahu!"
  ],
  perform(t) {
    const T0 = 109.62; WF.H.setGate(0); const door = 0.8 * (1 - ss(129.4, 130.6, t)); WF.H.setDoor(door);
    // the team: walks in from the right and stops by 111.6, then stays; each turns to the house (-z), faces toward the lens
    for (const n of Object.keys(CS)) { const C = CS[n], a = arr(n), b = tgtW(n), lin = cl((t - (T0 - 1.2 - PHS[n] * 0.4)) / 3.2), u = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7, p = a.clone().lerp(b, u), mv = lin > 0 && lin < 1;
      const yaw = mv ? lerpYaw(-PI / 2, PI, ss(0.8, 1, lin)) : orientAt(({ sat: 'SATRIA', adit: 'ADIT', rey: 'REYHAN', budi: 'BUDI', mawar: 'MAWAR', ucup: 'UCUP' })[n], t, posS7, PI + (n === 'sat' ? 0.15 : n === 'rey' ? -0.12 : 0), 0.4); place(C, p, yaw); if (mv) { play(C, 'walk', walkPhase(C, u * a.distanceTo(b) + PHS[n] * 1.5)); const kb = ss(0.86, 1, lin); if (kb > 0.01) play(C, 'standing_relax', t * 0.8 + PHS[n] * 4, { weight: kb }); } else play(C, 'standing_relax', t * 0.8 + PHS[n] * 4); }
    holdMap(adit, t, { show: false }); handMap(adit, 'L_', at(adit, 'Spine02', 0.3, 0.12, -0.05), { n: V3(0, 0, 1) }); handMap(adit, 'R_', at(adit, 'Spine02', 0.3, -0.12, -0.05), { n: V3(0, 0, 1) });
    // ---- the owner (amba): stands at the door, arms crossed; scolds with the finger 115.2-117.4; goes in at 128.4-129.6 and the door closes
    const go = ss(128.3, 129.7, t); const op = OWN.clone().lerp(IN, go); place(amba, op, 0); play(amba, t > 115.1 && t < 117.6 ? 'angry_02' : 'standing_relax', t * 0.8);
    if (t < 115.1 || t > 117.6) { if (go < 0.5) armsCrossed(amba); } else hand(amba, 'R_', at(amba, 'Head', 0.5 + 0.05 * Math.sin(t * 9), -0.2, -0.1), { n: V3(0, 1, 0) });
    lookAtPoint(amba, WFW(-2, 1.3, 8.2), 0.5); amba.setFace({});
    // ---- gestures
    const pu = pulse(112.7, 114.8, t); if (pu > 0.01) { leanSpine(adit, basis(adit).f, -0.08 * pu); tiltHead(adit, 0, -0.14 * pu, 0); }
    const rc = pulse(109.9, 112.0, t); if (rc > 0.01) tiltHead(rey, 0.2 * rc, 0.05, 0);
    const jump = pulse(115.2, 116.4, t); for (const n of ['sat', 'rey', 'budi', 'mawar', 'ucup']) { if (jump > 0.01) { CS[n].root.position.y += 0.06 * jump * Math.abs(Math.sin((t - 115.2) * 5)); CS[n].root.updateMatrixWorld(true); } }
    const ap = pulse(117.8, 119.9, t); if (ap > 0.01) { hand(sat, 'R_', at(sat, 'Spine02', 0.3, -0.05, 0.0), { n: V3(0, 1, 0) }); hand(sat, 'L_', at(sat, 'Spine02', 0.3, 0.05, 0.0), { n: V3(0, 1, 0) }); tiltHead(sat, 0, 0.18 * ap, 0); }   // "Maaf, Pak" hands together, bow
    const bl = pulse(120.3, 122.0, t); if (bl > 0.01) { hand(rey, 'R_', at(rey, 'Head', 0.2, -0.1, -0.1).lerp(at(rey, 'Hip', 0.3, -0.2, 0.2), 1 - bl)); }
    const sc = pulse(122.4, 124.2, t); if (sc > 0.01) { hand(sat, 'R_', at(sat, 'Head', 0.12, -0.05, -0.02).lerp(at(sat, 'Hip', 0.3, -0.1, 0.4), 1 - sc)); shrug(rey, 0.5 * sc); }
    const bu = pulse(124.7, 126.4, t); if (bu > 0.01) tiltHead(budi, 0.15 * bu, 0, 0.1 * bu);
    const gs = pulse(126.8, 128.8, t); if (gs > 0.01) { shrug(adit, 0.6 * gs); }
    const nj = pulse(131.4, 133.2, t); if (nj > 0.01) hand(rey, 'L_', at(rey, 'Hip', 0.3, 0.35, 0.45 * nj));
    const tw = pulse(133.4, 134.1, t); if (tw > 0.01) hand(adit, 'R_', at(adit, 'Head', 0.1, -0.12, 0.2 * tw + 0.1));
    // ---- gaze: house/owner first, then the speaker, Satria/Mawar glance at the lens
    const who = { ADIT: adit, REYHAN: rey, BUDI: budi, SATRIA: sat, MAWAR: mawar, UCUP: ucup }[spkAt(t + 0.02)], spkOwner = spkAt(t + 0.02) === 'PEMILIK RUMAH';
    { const dn = dlgNow(t + 0.02), NMS = { ADIT: adit, REYHAN: rey, BUDI: budi, SATRIA: sat, MAWAR: mawar, UCUP: ucup, 'PEMILIK RUMAH': amba };
    for (const n of Object.keys(CS)) { const C = CS[n]; if (spkOwner || (t > 115.1 && t < 117.8)) lookAtPoint(C, headOf(amba), 0.6); else if (who && who !== C) lookAtPoint(C, headOf(who), 0.6); else if (dn && dn.lis && NMS[dn.lis]) lookAtPoint(C, headOf(NMS[dn.lis]), 0.6); else lookAtPoint(C, cam.position, 0.3); } }
    face(adit, t, { mouth: t > 112.6 && t < 114.9 ? 'smile' : 'flat', brows: t > 133.3 ? 'up' : undefined }); face(rey, t, { mouth: t > 109.7 && t < 112 ? 'flat' : 'smile', brows: 'up' }); face(sat, t, { expr: t < 115.2 ? 'confused' : t < 117.7 ? 'shocked' : t < 122.4 ? 'embarrassed' : t < 124.5 ? 'annoyed' : 'tired' });
    face(budi, t, { mouth: 'flat' }); face(ucup, t, { expr: t < 115.2 ? 'bingung' : t < 117.7 ? 'kaget' : 'normal' }); face(mawar, t, { expr: t < 115.2 ? 'cuek' : t < 117.7 ? 'surprised' : t < 124 ? 'embarrassed' : 'annoyed' });
  } }); }
