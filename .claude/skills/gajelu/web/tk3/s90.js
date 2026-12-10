// ================= EP3 uji model dokter + perawat di kamar rawat (hanya uji: bash scripts/build_tk3.sh 90) =================
scn({ id: 'tk3_cast', t0: 0, t1: 9, indoor: true, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [
    { kind: 'wide', t0: 0, t1: 3, dof: 0.0, keys: [K(0, RSW(0.2, 1.6, 6.2), RSW(-0.3, 0.95, -0.6), 44, 'hold'), K(3, RSW(0.2, 1.6, 6.2), RSW(-0.3, 0.95, -0.6), 44, 'hold')] },
    { kind: 'cu', t0: 3, t1: 6, dof: 0.0, keys: [K(3, RSW(1.6, 1.45, 3.2), RSW(1.5, 1.1, 0.2), 36, 'hold'), K(6, RSW(1.6, 1.45, 3.2), RSW(1.5, 1.1, 0.2), 36, 'hold')] },
    { kind: 'cu', t0: 6, t1: 9, dof: 0.0, keys: [K(6, RSW(-0.4, 1.35, 3.2), RSW(-0.5, 1.1, 0.4), 36, 'hold'), K(9, RSW(-0.4, 1.35, 3.2), RSW(-0.5, 1.1, 0.4), 36, 'hold')] },
  ],
  perform(t, c) { rsOn('RS'); RS.setState({ lamp: 1 }); RS.update(t);
    standAt('dr', RSW(1.5, 0, 0.2), -0.35, t, { fixYaw: -0.35, expr: 'normal' }); standAt('nurse', RSW(-0.5, 0, 0.5), 0.3, t, { fixYaw: 0.3, expr: 'normal' });
    sitOn(ucup, RSW(-0.75, 0.62, -1.35), Math.PI, t); standAt('sat', RSW(0.5, 0, 0.1), -1.2, t, { fixYaw: -1.2, expr: 'worried' }); } });
