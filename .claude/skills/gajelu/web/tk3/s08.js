// ================= EP3 S20-S22 (63.09 - 75.30 s): "Kak. Aku punya channel. Seratus ribu subscriber" -> Satria membeku -> "Channel apa?" -> "Channel kita, Kak" =================
scn({ id: 'tk3_s08', t0: 63.09, t1: 75.3, indoor: true, bounds: RBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    CUU(63.09, 67.34, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.32, push: true }),
    CU(sat, 67.34, 71.8, { hf: 0.9, fov: 30, ang: 0.8, fy: 0.32, push: true }),
    CU(sat, 71.8, 72.68, { hf: 0.9, fov: 28, ang: 0.8, fy: 0.5 }),
    CUU(72.68, 75.3, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.5 }),
  ],
  perform(t) { hosp(t, { noPhone: true, ucup: t < 67.3 ? 'senang' : 'senang', sat: t < 67.3 ? 'determined' : t < 71.8 ? 'shocked' : t < 72.7 ? 'confused' : 'surprised' });
    holdPhone(ucup, fcp(sat), t, { k: E3(63.1, 63.8, t) * (1 - E3(74.8, 75.2, t)) }); } });
