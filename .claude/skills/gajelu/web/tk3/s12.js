// ================= EP3 S36-S40 (128.79 - 143.48 s): "kita bikin video bareng ya" -> "Boleh. Tapi aku bosnya" -> "Heh! Gw kakak lu!" -> "Kak, yang punya channel siapa?" -> "Gw belum terkenal. Tapi gw punya penonton pertama." =================
scn({ id: 'tk3_s12', t0: 128.79, t1: 143.48, indoor: true, bounds: RBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    CU(sat, 128.79, 132.2, { hf: 0.9, fov: 30, ang: 0.8, fy: 0.5 }),
    CUU(132.2, 134.45, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.5 }),
    CU(sat, 134.45, 136.02, { hf: 0.9, fov: 28, ang: 0.8, fy: 0.5 }),
    CUU(136.02, 137.94, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.5 }),
    WIDE(137.94, 143.48, RSW(0.9, 1.45, 1.95), RSW(-0.5, 0.95, -0.7), 46, RSW(0.5, 1.4, 1.7), RSW(-0.55, 0.95, -0.7), 40),
  ],
  perform(t) { hosp(t, { noPhone: true, budi: RSW(1.5, 0, 0.5), budiYaw: -1.6, ucup: t < 132.2 ? 'senang' : t < 134.45 ? 'senang' : t < 137.9 ? 'ktawa' : 'senang', sat: t < 132.2 ? 'happy' : t < 134.45 ? 'surprised' : t < 136.02 ? 'angry' : t < 137.94 ? 'annoyed' : 'happy' }); RS.setDoor(0); } });
