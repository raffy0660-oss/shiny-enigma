// ================= EP3 S10 (24.02 - 25.02 s): tiba di depan rumah sakit (pintu kaca otomatis terbuka) =================
scn({ id: 'tk3_s04', t0: 24.02, t1: 25.02, indoor: false, light: { ...LIGHT_DAY },
  segs: [WIDE(24.02, 25.02, FAW(1.6, 1.2, 9.0), FAW(0.6, 1.5, 7.0), 46, FAW(0.2, 1.3, 4.4), FAW(0, 1.2, 0), 46)],
  perform(t) { skyOn(0); rsOn('FA'); FA.setState({ siren: 0, doors: E3(24.4, 25.0, t) }); FA.update(t); const u = E3(24.02, 24.95, t), P = FAW(0, 0, 9.5).lerp(FAW(0, 0, 1.4), u); place(sat, P, Math.PI); play(sat, 'run', (t - 24.02) * 1.1); upright(sat); face(sat, t, { expr: 'sad' }); wetSat(t, { t0: 0.35, puddleAt: V3(0, -50, 0) }); } });
