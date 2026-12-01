
// ================= SCENE 03 - BERTEMU PAK RT (30.55 - 52.50): shot 7 kumpul di pinggir jalan, shot 8 tanya Pak RT, shot 9 mencari sendiri =================
// Gang Mawar depan rumah kuning Satria (jalan z = -16.8). Keempatnya berkumpul dari arah berbeda; Pak RT menyapu tak jauh dari mereka.
// Tidak ada yang tahu tempat bakso -> bingung (narasi, mulut diam). Satria bertanya, Pak RT menjawab datar, Reyhan bingung, Adit polos. Lalu mereka pergi ke timur.
const S3 = { meet: { sat: V3(-1.2, 0, -16.55), adit: V3(-2.3, 0, -16.95), rey: V3(-0.2, 0, -17.05), budi: V3(-3.2, 0, -16.6) }, rt: V3(1.6, 0, -16.7), rtYaw: -Math.PI / 2 };
const ROADY = (v) => v.clone();
function crowd4(t) {                          // gather (30.7-33.8): Adit from the gate, Budi from the west, Reyhan from the east, Satria from the porch
  const g = (a, b, u) => a.clone().lerp(b, u);
  const u = ss(30.6, 33.6, t), M = S3.meet, ph = (t - 31) * 1.1;
  const from = { sat: V3(-6.6, 0, -16.5), adit: V3(-7.9, 0, -16.5), rey: V3(4.2, 0, -16.9), budi: V3(-9.6, 0, -17.1) };
  const walkP = (C, a, b, yawEnd, who) => { const lin = cl((t - 30.6) / 3.0), uu = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7, P = g(a, b, uu), moving = t > 30.6 && t < 33.6; const yaw = lerpYaw(yawFrom(a, b), yawEnd, ss(33.0, 33.9, t));
    place(C, P, yaw); if (moving) play(C, 'walk', (t - 30.6) * 1.15 + 0.3 + (who || 0)); else play(C, 'standing_relax', t * 0.8 + (who || 0) * 1.7); return P; };
  return { sat: walkP(sat, from.sat, M.sat, yawFrom(M.sat, M.adit), 0), adit: walkP(adit, from.adit, M.adit, yawFrom(M.adit, M.sat), 1), rey: walkP(rey, from.rey, M.rey, yawFrom(M.rey, M.sat), 2), budi: walkP(budi, from.budi, M.budi, yawFrom(M.budi, M.sat), 3) };
}
function lookAround(C, t, t0, t1, seed) { const k = pulse(t0, t1, t); if (k < 0.01) return; const a = Math.sin((t - t0) * 1.7 + seed) * 0.9; lookAtPoint(C, headOf(C).clone().add(V3(Math.cos(a) * 2, -0.1, Math.sin(a) * 2)), 0.7 * k); }
function s3People(t) {
  const M = S3.meet; let P;
  if (t < 34.0) P = crowd4(t);
  else {                                      // 34.0-39.2 shrug / look around, 39.2+ Satria steps to Pak RT
    const stepK = ss(38.6, 39.5, t), satP = M.sat.clone().lerp(V3(0.35, 0, -16.65), stepK), away = ss(48.2, 50.2, t);
    const out = (p0, a, b) => p0.clone().lerp(b, away);
    place(sat, out(satP, 0, V3(30, 0, -16.7)).lerp(satP, 1 - away).lerp(satP, 0), t > 48 ? lerpYaw(yawFrom(M.sat, S3.rt), Math.PI / 2, ss(48.2, 49, t)) : yawFrom(satP, S3.rt)); play(sat, stepK > 0 && stepK < 1 ? 'walk' : 'standing_relax', t * 0.9);
    P = { sat: satP };
    place(adit, M.adit, yawFrom(M.adit, S3.rt) * ss(39, 39.8, t) + yawFrom(M.adit, M.sat) * (1 - ss(39, 39.8, t))); play(adit, 'standing_relax', t * 0.8 + 1);
    place(rey, M.rey, yawFrom(M.rey, S3.rt)); play(rey, 'standing_relax', t * 0.8 + 2);
    place(budi, M.budi, yawFrom(M.budi, S3.rt) * ss(39, 39.8, t) + yawFrom(M.budi, M.sat) * (1 - ss(39, 39.8, t))); play(budi, 'standing_relax', t * 0.8 + 3);
    if (t < 38.8) { lookAround(sat, t, 34.8, 37.8, 0.0); lookAround(adit, t, 35.0, 38.0, 1.7); lookAround(rey, t, 34.6, 37.2, 3.1); lookAround(budi, t, 35.3, 38.2, 4.4); }
    // shrugs while "nggak ada satu pun yang tahu"
    shrug(sat, pulse(36.2, 37.6, t) * 0.8); shrug(budi, pulse(37.0, 38.3, t) * 0.8);
  }
  return P;
}
function pakRtAt(t) {
  const sweep = t < 39.5 ? Math.sin(t * 3.2) * 0.08 : 0;
  place(pakrt, S3.rt, t < 39 ? Math.PI : yawFrom(S3.rt, V3(0.35, 0, -16.65))); play(pakrt, t < 39.5 ? 'standing_relax' : 'standing_relax', t * 0.7);
  const f = basis(pakrt); if (t < 39.2) { armPalm(pakrt, 'R_', at(pakrt, 'Hip', 0.35, -0.1, 0.12 + sweep), 0.2, -0.4, 0.4); armPalm(pakrt, 'L_', at(pakrt, 'Hip', 0.3, 0.15, 0.1), 0.2, 0.4, 0.3); }
  else { armsCrossed(pakrt); }
  // answers flat; slight nod
  face(pakrt, t, { mouth: 'flat' }); if (t > 42 && t < 43.7) tiltHead(pakrt, 0, 0.05 * Math.sin((t - 42) * 7), 0);
}
function reactions(t) {
  // Reyhan confused (43.75-45.3): TV screen shows "?" -> head tilt; Adit puzzled; Satria looks at Pak RT
  const rk = pulse(43.7, 45.4, t); if (rk > 0.01) tiltHead(rey, 0.2 * rk, 0.06 * rk, 0);
  const ak = pulse(45.3, 47.7, t); if (ak > 0.01) { scratchHead(adit, 'R_', t, ak); tiltHead(adit, -0.14 * ak, 0, 0); }
  face(sat, t, { mouth: 'smile', look: [0.3, 0] }); face(adit, t, { mouth: 'flat', brows: 'up' }); face(rey, t, { mouth: 'flat' }); face(budi, t, { mouth: 'flat', look: [0.2, 0.1] });
}
scn({ id: 's03', t0: 30.55, t1: 52.5, indoor: false,
  segs: [
    { t0: 30.55, t1: 33.9, keys: [K(30.55, V3(-10.5, 2.4, -21.4), V3(-3.0, 0.9, -16.6), 46), K(33.9, V3(-6.5, 2.2, -21.4), V3(-2.0, 0.95, -16.7), 44)] },
    { t0: 33.9, t1: 38.9, keys: [K(33.9, V3(-1.2, 2.3, -21.2), V3(-1.7, 0.95, -16.7), 46), K(36.4, V3(0.0, 2.2, -21.0), V3(-1.5, 1.0, -16.7), 45), K(38.9, V3(0.6, 2.1, -20.6), V3(-1.0, 1.0, -16.65), 44)] },
    { t0: 38.9, t1: 41.9, keys: [K(38.9, V3(0.9, 1.9, -21.2), V3(0.0, 1.0, -16.65), 42), K(41.9, V3(1.6, 1.7, -20.6), V3(1.0, 1.05, -16.7), 38)] },
    { t0: 41.9, t1: 43.75, keys: () => { pakRtAt(42.5); s3People(42.5); const r = headOf(pakrt); return [K(41.9, r.clone().add(V3(-1.9, 0.15, -2.2)), r.clone().add(V3(0, -0.05, 0)), 30), K(43.75, r.clone().add(V3(-1.6, 0.12, -1.9)), r.clone().add(V3(0, -0.05, 0)), 27)]; } },
    { t0: 43.75, t1: 45.33, keys: () => { s3People(44.2); const r = headOf(rey); return [K(43.75, r.clone().add(V3(1.5, 0.12, -2.3)), r.clone().add(V3(0, 0, 0)), 30), K(45.33, r.clone().add(V3(1.25, 0.1, -1.9)), r.clone().add(V3(0, 0, 0)), 27)]; } },
    { t0: 45.33, t1: 47.88, keys: () => { s3People(46.2); const a = headOf(adit); return [K(45.33, a.clone().add(V3(1.1, 0.12, -2.7)), a.clone().add(V3(0, 0, 0)), 32), K(47.88, a.clone().add(V3(1.3, 0.15, -3.2)), a.clone().add(V3(0, 0, 0)), 38)]; } },
    { t0: 47.88, t1: 52.5, keys: [K(47.88, V3(-3.0, 3.0, -21.0), V3(1.5, 0.9, -16.7), 46), K(50.2, V3(2.0, 3.2, -21.2), V3(6.5, 0.9, -16.7), 46), K(52.5, V3(6.0, 3.3, -21.2), V3(11.0, 0.9, -16.7), 46)] },
  ],
  perform(t) {
    pakRtAt(t); const P = s3People(t); reactions(t);
    // after 47.9 everyone walks east along the road (meet -> east), group of four, Satria leading, Pak RT stays
    if (t >= 47.9) { const u = ss(47.9, 52.5, t), x = (a) => a + u * 12; const go = (C, a, who, spd) => { const p = V3(x(a.x), 0, a.z), moving = u > 0.02 && u < 0.98; place(C, p, Math.PI / 2 + (who - 1.5) * 0.03); if (moving) play(C, 'walk', (t - 47.9) * 1.2 + who); else play(C, 'standing_relax', t); };
      const M = S3.meet; go(sat, V3(0.35, 0, -16.65), 0); go(adit, M.adit.clone().add(V3(-0.5, 0, 0.1)), 1); go(rey, M.rey.clone().add(V3(0.6, 0, 0)), 2); go(budi, M.budi.clone().add(V3(-1.2, 0, 0)), 3);
      lookAtPoint(sat, V3(x(5), 1.0, -16.7), 0.6); }
    if (t < 47.9) { face(sat, t, { mouth: 'smile' }); }
    const tt = t; face(sat, tt, { mouth: t > 47.9 ? 'smile' : 'smile', brows: t > 39 && t < 47 ? 'up' : undefined });
  } });
