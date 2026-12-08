// ================= EP2 S05-S06 (19.60 - 26.70 s): "Ucup langsung berubah. Kacamata hitam. Di dalam rumah." -> "Aku siap, Kak. Aduh!" -> nabrak pintu (ruang TV rumah Satria) =================
function act05(t) {
  LV.update(t); LV.setFrontDoor(0.045 * Math.max(0, Math.sin(Math.PI * Math.min(1, (t - 25.06) / 0.28))) * (t > 25.06 && t < 25.34 ? 1 : 0));
  const sh = t > 21.7;                                                                         // kacamata terpasang
  // Satria bersedekap, datar (narasi)
  st('sat', LVW(-2.4, 0, 1.5), 0.3, t, { expr: t < 25.7 ? 'bored' : 'annoyed' }); armsCrossed(sat); lookAtPoint(sat, ucup.root.position.clone().add(V3(0, 1.3, 0)), 0.8);
  // Ucup: berdiri gaya, memasang kacamata (tangan ke wajah 21.2-21.8), berbalik ke pintu 22.7-23.3, jalan ke pintu, nabrak 25.06
  const yawF = 0.0, yawD = Math.PI / 2, turn = ss(22.7, 23.4, t), yaw = lerpYaw(yawF, yawD, turn), x0 = 0.4, x1 = 3.02, wk = ss(23.35, 25.06, t);
  const P = LVW(x0 + (x1 - x0) * (wk * 0.3 + (wk * wk * (3 - 2 * wk)) * 0.7), 0, 1.7);
  if (t < 23.35) { st('ucup', LVW(x0, 0, 1.7), yaw, t, { expr: t < 21.2 ? 'normal' : 'sokkeren' }); }
  else if (t < 25.06) { place(ucup, P, yaw); play(ucup, 'walk', walkPhase(ucup, (P.x - LVW(x0).x) + 0.4)); upright(ucup); face(ucup, t, { expr: 'sokkeren' }); }
  else { const bk = ss(25.06, 25.4, t) * 0.32, rec = ss(25.4, 26.5, t); place(ucup, LVW(x1 - bk + 0.0 * rec, 0, 1.7), yaw); play(ucup, 'idle', t); upright(ucup); leanSpine(ucup, V3(-1, 0, 0), 0.0); rotWorld(B(ucup, 'Spine01'), basis(ucup).l, -0.35 * (1 - rec * 0.5)); face(ucup, t, { expr: t < 26.2 ? 'shock' : 'lelah' }); }
  const hand1 = E3(21.15, 21.55, t) * (1 - E3(21.85, 22.2, t)); if (hand1 > 0.01) { const fc = fcp(ucup); handBlend(ucup, 'R_', fc.clone().add(V3(0.0, 0.02, 0.06)).addScaledVector(basis(ucup).l, -0.02), hand1, {}); }
  if (t > 25.06 && t < 26.8) { const fc = fcp(ucup), k = E3(25.1, 25.4, t); handBlend(ucup, 'R_', fc.clone().add(V3(0.0, -0.05, 0.12)), k, {}); handBlend(ucup, 'L_', fc.clone().add(V3(0.0, -0.05, 0.12)), k, {}); }
  sunglassesOn(ucup, sh ? 1 : 0); if (t > 25.06) SGL.rotateZ(0.32 * E3(25.06, 25.5, t));      // miring setelah nabrak
  warungLight(0);
}
scn({ id: 'tk2_s05', t0: 19.60, t1: 26.70, indoor: true, light: { inSun: 1.1, inHemi: 0.95, ex: 0.82, env: 0.35 },
  segs: [
    CU(ucup, 19.60, 21.29, { hf: 0.78, hf1: 0.6, fov: 30, ang: 0.15, push: true, dof: 0.003, tm: 20.4 }),
    CU(ucup, 21.29, 22.39, { hf: 0.5, hf1: 0.42, fov: 28, ang: 0.2, push: true, dof: 0.003, tm: 21.8 }),
    WIDE(22.39, 23.77, LVW(-0.2, 1.55, 6.3), LVW(0.4, 1.0, 1.7), 44, LVW(0.0, 1.5, 5.8), LVW(0.4, 1.0, 1.7), 41),
    { kind: 'track', t0: 23.77, t1: 25.06, dof: 0.003, maxblur: 0.008, keys: [K(23.77, LVW(0.2, 1.25, 5.2), LVW(0.9, 1.05, 1.7), 38, 'flow'), K(25.06, LVW(2.1, 1.25, 4.3), LVW(3.0, 1.1, 1.7), 33, 'flow')] },
    { kind: 'cu', t0: 25.06, t1: 25.72, dof: 0.003, maxblur: 0.009, keys: [K(25.06, LVW(2.6, 1.3, 3.25), LVW(3.0, 1.25, 1.7), 30, 'hold'), K(25.72, LVW(2.5, 1.3, 3.2), LVW(3.0, 1.25, 1.7), 28, 'flow')] },
    WIDE(25.72, 26.70, LVW(0.4, 1.45, 5.7), LVW(0.7, 1.0, 1.6), 46, LVW(0.7, 1.4, 5.2), LVW(0.9, 1.0, 1.6), 43),
  ],
  perform(t) { act05(t); } });
