// ================= EP3 S23-S27 (75.30 - 92.42 s): Satria menggulir channel Ucup (layar HP): puisi Reyhan, mi gosong, teori kerupuk, Mawar joget, ember; "Gagal Terus, Tetep Kompak"; komentar -> kembali ke wajah Satria "Pantesan dia selalu pegang HP" =================
const scroll9 = (t) => { const u = Math.max(0, Math.min(1, (t - 75.6) / (89.8 - 75.6))); return 1500 * (u * u * (3 - 2 * u)) + 40 * Math.sin(t * 2.2); };
scn({ id: 'tk3_s09', t0: 75.3, t1: 92.42, indoor: true, bounds: RBND, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    { kind: 'cu', t0: 75.3, t1: 90.34, dof: 0.0, maxblur: 0.002, keys: [K(75.3, V3(0, 0, 5), V3(0, 0, 0), 40, 'hold'), K(90.34, V3(0, 0, 5), V3(0, 0, 0), 40, 'hold')] },
    CU(sat, 90.34, 92.42, { hf: 0.9, fov: 32, ang: 0.8, fy: 0.32, push: true }),
  ],
  perform(t) { hosp(t, { noPhone: true, ucup: 'senang', sat: t < 90.3 ? 'surprised' : 'thinking' });
    if (t < 90.34) ytInsert(t, { page: 'channel', scroll: scroll9(t), subs: 100000, comments: E3(86.2, 87.2, t) * (1 - E3(90.0, 90.3, t)), cmSet: 'a' }); } });
