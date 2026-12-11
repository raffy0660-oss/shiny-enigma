// ================= EP3 S32-S35 (115.23 - 128.79 s): "Kurang berapa lagi kita bisa nyalip Tuan Buas?" -> Budi nongol bawa jeruk -> "bagi hasilnya gimana?" -> Ucup ketawa "infusnya goyang" =================
scn({ id: 'tk3_s11', t0: 115.23, t1: 128.79, indoor: true, bounds: RBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    CU(sat, 115.23, 117.9, { hf: 0.9, fov: 30, ang: 0.8, fy: 0.5 }),
    WIDE(117.9, 120.5, RSW(0.4, 1.5, 1.95), RSW(-1.2, 1.0, 0.8), 52, RSW(0.3, 1.45, 1.9), RSW(-1.4, 1.0, 0.9), 48),
    CUS(budi, 120.5, 123.6, { dx: 0.3, dz: 1.7, fov: 32, fy: -0.2 }),
    CUU(123.6, 128.79, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.5 }),
  ],
  perform(t) { const bx = t < 118.0 ? RSW(-2.6, 0, 1.2) : RSW(-2.6, 0, 1.2).lerp(RSW(-1.55, 0, 1.15), E3(118.0, 119.4, t)); hosp(t, { noPhone: true, ucup: t < 123.6 ? 'senang' : 'ktawa', sat: t < 118 ? 'excited' : t < 123.6 ? 'bored' : 'happy', budi: t > 117.9 ? bx : undefined, budiYaw: 1.3, budiExpr: 'bored' });
    if (t > 117.9) RS.setDoor(0.35 * E3(117.5, 118.4, t) * (1 - E3(120.5, 121.5, t))); } });
