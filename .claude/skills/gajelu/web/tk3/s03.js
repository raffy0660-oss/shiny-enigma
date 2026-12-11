// ================= EP3 S09 (20.40 - 25.02 s): "Gw lari. Satu sandal doang. Yang satunya mungkin masih sama Tuan Buas." -> berlari lewat kampung ke rumah sakit =================
const R_BEG = 20.44, R_END = 23.9, RUN0 = LW(-9.0, 0, 5.0), RUN1 = LW(-2.0, 0, 21.0);
const runCam = (t0, t1) => ({ kind: 'track', t0, t1, dof: 0.0022, maxblur: 0.006, keys: () => { const ks = []; for (let t = t0; t <= t1 + 1e-6; t += 0.4) { const u = Math.max(0, Math.min(1, (t - R_BEG) / (R_END - R_BEG))), P = RUN0.clone().lerp(RUN1, u), f = RUN1.clone().sub(RUN0).normalize(), l = V3(-f.z, 0, f.x); ks.push(K(t, P.clone().addScaledVector(f, 2.8).addScaledVector(l, 2.0).add(V3(0, 1.25, 0)), P.clone().add(V3(0, 0.9, 0)), 48, 'flow')); } return ks; } });
scn({ id: 'tk3_s03', t0: 20.4, t1: 24.02, indoor: false, light: { ...LIGHT_DAY },
  segs: [runCam(20.4, 24.02)],
  perform(t) { skyOn(0); extras(t, { focus: RUN1 }); const u = Math.max(0, Math.min(1, (t - R_BEG) / (R_END - R_BEG))), P = RUN0.clone().lerp(RUN1, u), yw = yawFrom(RUN0, RUN1);
    place(sat, P, yw); play(sat, 'run', Math.max(0, t - R_BEG) * 1.05); upright(sat); face(sat, t, { expr: t > 23 ? 'sad' : 'shocked' }); wetSat(t, { t0: 0.35, puddleAt: V3(0, -50, 0) }); } });
