// ================= P1 S7 THE WRONG WAY (109.62 - 134.18): depan rumah warga (set buildWargaFront di (300,0,-90)). Kelompok berhenti canggung, pemilik rumah (amba.glb, label "PEMILIK RUMAH") menegur dari ambang pintu, Reyhan keceplosan, Adit "Gue tahu!". =================
{ const Z0 = 8.0, FR = { sat: [-0.4, Z0], adit: [-1.6, Z0 + 0.2], rey: [-2.8, Z0], budi: [-3.8, Z0 + 1.0], mawar: [-5.0, Z0 + 0.8], ucup: [0.8, Z0 + 0.9] };
  const CS = { sat, adit, rey, budi, mawar, ucup }, PHS = { sat: 0.9, adit: 0, rey: 0.4, budi: 0.2, mawar: 0.1, ucup: 0.65 };
  const OWN = WARGA_SPOT.clone(), IN = WF.group.localToWorld(V3(WF.ownerSpot.x, 0.16, 0.9));
  const tgtW = (n) => WFW(FR[n][0], 0, FR[n][1]), arr = (n) => WFW(FR[n][0] + 7.5 + PHS[n] * 2, 0, FR[n][1] - 0.2 * (PHS[n] > 0.5 ? -1 : 1));
  const H = (x, y, z) => WFW(x, y, z);
scn({ id: 'p1_s07', t0: 109.62, t1: 134.24, indoor: false,
  segs: [
    { t0: 109.62, t1: 115.14, keys: [K(109.62, H(1.2, 1.5, 2.9), H(-2.0, 1.1, 8.3), 42, 'inout'), K(115.14, H(0.8, 1.5, 3.2), H(-2.0, 1.1, 8.3), 40)] },                       // P1-18 group stops awkwardly (house side: faces visible)
    { t0: 115.14, t1: 117.7, keys: [K(115.14, H(3.4, 1.7, 12.0), H(-1.3, 1.5, 2.3), 32, 'inout'), K(117.7, H(3.2, 1.7, 11.4), H(-1.3, 1.5, 2.3), 31)] },                       // P1-19 over the group's shoulders: the owner at the door scolds
    { t0: 117.7, t1: 124.52, keys: [K(117.7, H(0.4, 1.45, 2.8), H(-1.0, 1.15, 8.2), 38, 'inout'), K(124.52, H(0.2, 1.4, 3.3), H(-1.2, 1.15, 8.2), 38)] },                     // P1-20 Satria apologises, Reyhan blurts "harta karun"
    { t0: 124.52, t1: 134.24, keys: [K(124.52, H(1.0, 1.5, 2.8), H(-2.4, 1.15, 8.4), 42, 'inout'), K(133.2, H(0.8, 1.45, 3.2), H(-2.4, 1.15, 8.4), 40), K(134.24, H(0.8, 1.45, 3.2), H(-2.4, 1.15, 8.4), 40)] },   // P1-21 punchlines held
  ],
  perform(t) {
    const T0 = 109.62; WF.H.setGate(0); const door = 0.8 * (1 - ss(129.4, 130.6, t)); WF.H.setDoor(door);
    // the team: walks in from the right and stops by 111.6, then stays; each turns to the house (-z), faces toward the lens
    for (const n of Object.keys(CS)) { const C = CS[n], a = arr(n), b = tgtW(n), lin = cl((t - (T0 - 1.2 - PHS[n] * 0.4)) / 3.2), u = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7, p = a.clone().lerp(b, u), mv = lin > 0 && lin < 1;
      const yaw = mv ? lerpYaw(-PI / 2, PI, ss(0.8, 1, lin)) : PI + (n === 'sat' ? 0.15 : n === 'rey' ? -0.12 : 0) ; place(C, p, yaw); if (mv) play(C, 'walk', (t - T0) * 1.1 + PHS[n] * 3); else play(C, 'standing_relax', t * 0.8 + PHS[n] * 4); }
    holdMap(adit, t, { show: false }); hand(adit, 'L_', at(adit, 'Spine02', 0.3, 0.28, -0.05), { n: V3(0, 0, 1) }); hand(adit, 'R_', at(adit, 'Spine02', 0.3, -0.28, -0.05), { n: V3(0, 0, 1) });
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
    for (const n of Object.keys(CS)) { const C = CS[n]; if (spkOwner || (t > 115.1 && t < 117.8)) lookAtPoint(C, headOf(amba), 0.6); else if (who && who !== C) lookAtPoint(C, headOf(who), 0.55); else lookAtPoint(C, cam.position, 0.3); }
    face(adit, t, { mouth: t > 112.6 && t < 114.9 ? 'smile' : 'flat', brows: t > 133.3 ? 'up' : undefined }); face(rey, t, { mouth: t > 109.7 && t < 112 ? 'flat' : 'smile', brows: 'up' }); face(sat, t, { expr: t < 115.2 ? 'confused' : t < 117.7 ? 'shocked' : t < 122.4 ? 'embarrassed' : t < 124.5 ? 'annoyed' : 'tired' });
    face(budi, t, { mouth: 'flat' }); face(ucup, t, { expr: t < 115.2 ? 'bingung' : t < 117.7 ? 'kaget' : 'normal' }); face(mawar, t, { expr: t < 115.2 ? 'cuek' : t < 117.7 ? 'surprised' : t < 124 ? 'embarrassed' : 'annoyed' });
  } }); }
