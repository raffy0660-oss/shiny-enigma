// ================= EP3 S14-S15 (37.12 - 47.01 s): HP berbunyi ting ting ting -> Satria heran -> Ucup panik membalik HP =================
const lockInsert = (t, n) => { STATE.full = (og2) => { const W2 = og2.canvas.width, H2 = og2.canvas.height; og2.fillStyle = '#000'; og2.fillRect(0, 0, W2, H2); drawYT(og2, W2, H2, t, { page: 'lock', notif: n }); og2.fillStyle = 'rgba(0,0,0,0.0)'; }; };
scn({ id: 'tk3_s06', t0: 37.12, t1: 47.01, indoor: true, bounds: RBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    CUU(37.12, 40.25, { push: true }),
    { kind: 'cu', t0: 40.25, t1: 42.72, dof: 0.0, maxblur: 0.002, keys: [K(40.25, V3(0, 0, 5), V3(0, 0, 0), 40, 'hold'), K(42.72, V3(0, 0, 5), V3(0, 0, 0), 40, 'hold')] },
    CU(sat, 42.72, 45.4, { hf: 0.9, fov: 32, ang: 0.8, fy: 0.5 }),
    CUU(45.4, 47.01, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.5 }),
  ],
  perform(t) { const ping = t > 37.2 && t < 45.4; hosp(t, { phone: ping ? 1 : 0, noPhone: t > 46.0, ucup: t < 45.4 ? 'normal' : 'kaget', sat: t < 42.7 ? 'bored' : 'confused' });
    if (t >= 40.25 && t < 42.72) lockInsert(t, Math.min(5, (t - 40.25) * 2.6)); if (t > 45.9) { /* HP dibalik di tangan Ucup */ } } });
