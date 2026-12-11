// ================= EP3 S11-S13 (25.02 - 37.12 s): kamar rawat. "Ucup duduk di kasur... kondisinya stabil" -> Ucup "Kak. Tenang." -> Satria "Nggak apa-apa gimana!" =================
const DRP = RSW(0.05, 0, -0.9), NUP = RSW(-1.45, 0, 0.0);
scn({ id: 'tk3_s05', t0: 25.02, t1: 37.12, indoor: true, bounds: RBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    WIDE(25.02, 28.36, RSW(0.3, 1.8, 2.05), RSW(-0.55, 0.85, -0.8), 62, RSW(0.2, 1.7, 1.95), RSW(-0.55, 0.9, -0.85), 54),
    CUU(28.36, 30.34, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.5 }),
    CUU(30.34, 32.66, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.5 }),
    CU(sat, 32.66, 37.12, { hf: 0.9, fov: 32, ang: 0.8, fy: 0.32, push: true }),
  ],
  perform(t) { hosp(t, { ucup: t < 28.3 ? 'senang' : t < 30.3 ? 'senang' : 'senang', sat: t < 32.6 ? 'sad' : t < 34.5 ? 'angry' : 'sad', dr: DRP, drYaw: -1.6, nurse: NUP, nurseYaw: 1.6 });
    if (t > 28.3 && t < 30.2) { /* dokter menulis di papan */ }
    face(dr, t, { expr: 'normal' }); face(nurse, t, { expr: 'normal' }); } });
