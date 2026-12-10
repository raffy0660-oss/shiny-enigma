// ================= EP3 uji efek BASAH (Satria disiram ember oleh Bu Wati): kamar Satria pagi. Hanya untuk uji, tidak masuk render Ep2 (build: bash scripts/build_tk2.sh 96) =================
const { installWet } = await import('./gjtk_wet.js');
const WET = installWet(sat, { scene, floorY: 0.0 }); globalThis.WET = WET;
const SEAT96 = KW(-1.16, 0.52, -0.62), SYAW96 = Math.PI / 2, T_HIT = 1.0;
scn({ id: 'tk2_wet', t0: 0, t1: 9, indoor: true, light: { inSun: 0.0, inHemi: 0.35, ex: 0.9, env: 0.2, bloom: 0.08, rim: 1.0 },
  segs: [
    { kind: 'mcu', t0: 0, t1: 2.6, dof: 0.0, maxblur: 0.002, keys: () => [K(0, KW(-0.15, 1.3, 3.4), KW(-0.7, 0.95, -0.62), 44, 'hold'), K(2.6, KW(-0.3, 1.25, 3.0), KW(-0.8, 0.95, -0.62), 40, 'inout')] },
    { kind: 'cu', t0: 2.6, t1: 9, dof: 0.0, maxblur: 0.002, keys: () => { POSEAT(5.0); const fc = faceFrame(sat).c.clone(), s = (d, a, b) => fc.clone().add(V3(d, a, b)); return [K(2.6, s(1.15, 0.05, 1.9), s(0.0, -0.3, 0.0), 40, 'inout'), K(6.0, s(0.95, 0.0, 1.6), s(0.0, -0.3, 0.0), 36, 'inout'), K(9, s(0.9, 0.0, 1.5), s(0.0, -0.3, 0.0), 34, 'inout')]; } },
  ],
  perform(t, c) {
    kamarLight({ morning: 1, lamp: 0, k: 0.5 }); const hit = t >= T_HIT, k = E3(T_HIT, T_HIT + 0.35, t);
    sitOn(sat, SEAT96, SYAW96, t); leanSpine(sat, V3(1, 0, 0), hit ? -0.05 - 0.04 * E3(T_HIT, T_HIT + 0.3, t) : 0.12); sat.root.updateMatrixWorld(true);
    sat.setFace({ expr: !hit ? 'sleep' : t < T_HIT + 1.6 ? 'shocked' : 'annoyed', blink: hit && t > T_HIT + 0.7 ? blinkAt(t, 0.5) : 0 }); if (hit) tiltHead(sat, 0.05 * Math.sin(t * 5) * Math.exp(-(t - T_HIT) * 0.7), -0.12 * E3(T_HIT, T_HIT + 0.3, t), 0);
    const hd = wpos(sat, 'Head'); const up = E3(0.2, 0.9, t) * (1 - E3(T_HIT + 0.55, T_HIT + 1.1, t)), out = E3(T_HIT + 0.55, T_HIT + 1.2, t);
    const bpos = hd.clone().add(V3(0.5 + 0.35 * out, 0.62 * up - 0.3 * out + 0.0, 0)); const WP = KW(-0.2, 0, -0.62); st('wati', WP, -Math.PI / 2, t, { expr: 'angry' });
    armPalm(wati, 'R_', bpos.clone().add(V3(0.0, -0.18, 0.12)), 0, 0, 0); armPalm(wati, 'L_', bpos.clone().add(V3(0.0, -0.18, -0.12)), 0, 0, 0);
    const tilt = E3(0.5, T_HIT, t) * (1 - 0.9 * out); EMBU.visible = true; EMBU.scale.setScalar(0.9); EMBU.position.copy(bpos); EMBU.rotation.set(0, 0, 1.25 * tilt);
    { WET.splash(T_HIT, hd.clone().add(V3(0.2, 0.62, 0)), hd.clone().add(V3(0.0, 0.34, 0)), 0.75); }
    WET.set(k); WET.update(t, { t0: T_HIT, puddleAt: KW(-1.3, 0, -0.62) });
  } });
