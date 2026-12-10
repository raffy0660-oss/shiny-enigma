// ================= EP3 S16-S19 (47.01 - 63.09 s): "Orang sakit biasanya ditelepon keluarga..." -> Satria curiga -> Ucup gugup "duduk dulu, tarik napas" -> "lu sakit apa lagi?!" -> "bukan, ini lebih parah" -> "gw duduk" =================
scn({ id: 'tk3_s07', t0: 47.01, t1: 63.09, indoor: true, bounds: RBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    CU(sat, 47.01, 51.9, { hf: 0.9, fov: 32, ang: 0.8, fy: 0.5 }),
    CUU(51.9, 55.03, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.5 }),
    CU(sat, 55.03, 56.73, { hf: 0.9, fov: 30, ang: 0.8, fy: 0.5 }),
    CUU(56.73, 60.04, { hf: 0.9, fov: 30, ang: 0.3, fy: 0.5 }),
    CU(sat, 60.04, 63.09, { hf: 0.9, fov: 32, ang: 0.8, fy: 0.32, push: true }),
  ],
  perform(t) { hosp(t, { noPhone: true, ucup: t < 51.9 ? 'ksal' : t < 55 ? 'malu' : t < 58 ? 'malu' : 'senang', sat: t < 51.9 ? 'thinking' : t < 55 ? 'confused' : t < 56.7 ? 'shocked' : t < 60 ? 'confused' : 'determined' }); } });
