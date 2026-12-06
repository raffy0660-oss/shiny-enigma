// ================= TK S39 (152.79 - 155.94 s): pagi, HP bergetar tanpa henti -> wajah Satria terbangun; potong hitam di akhir (frame 3743) =================
function pagiFrame(t) {
  kamarLight({ morning: 1, lamp: 0, phone: 0.0, k: 1.0 }); PH.setCfg({ ...CFG_B, t0: 18.65 + (t - 152.79) * 0 }); PH.setMode('feed');
  const L = lieSide(sat, t, { knees: 0.3, curl: 0.5 }); lieHold(sat, t, L, { phone: false, rest: true }); const wake = E3(154.4, 155.2, t);
  sat.setFace({ expr: wake > 0.5 ? 'surprised' : 'tired', blink: wake > 0.5 ? 0 : (t < 153.6 ? 0 : 0.0) }); if (wake > 0.01) tiltHead(sat, 0.1 * wake, -0.25 * wake, 0.2 * wake);
  const vib = Math.sin(t * 2 * Math.PI * 4.3) * 0.0035 * (t < 155.9 ? 1 : 0);                      // getar 4,3 Hz (di bawah batas Nyquist)
  PH.group.visible = true; PH.group.scale.setScalar(1.7); PH.group.position.copy(KW(-0.98 + vib, 0.665, -1.12 + vib * 0.6)); PH.group.rotation.set(-Math.PI / 2, 0, 0.35); PH.group.updateMatrixWorld(true); PH.setCfg({ ...CFG_B, swipes: [] }); PH.update(t + 100); PH.light.intensity = 0; }
scn({ id: 'tk_s11', t0: 152.79, t1: 156, indoor: true, light: { inSun: 0.0, inHemi: 0.55, env: 0.6, ex: 0.88, sat: 0.3 },
  segs: [{ kind: 'ins', t0: 152.79, t1: 156, dof: 0.003, keys: [K(152.79, KW(-0.55, 1.05, -0.5), KW(-1.0, 0.68, -1.14), 30, 'hold'), K(154.2, KW(-0.55, 1.05, -0.5), KW(-1.0, 0.68, -1.14), 30, 'inout'), K(155.3, KW(0.25, 1.1, -0.6), KW(-1.36, 0.86, -1.5), 36, 'inout'), K(156, KW(0.25, 1.1, -0.6), KW(-1.36, 0.86, -1.5), 36, 'hold')] }],
  perform(t, c) { pagiFrame(t); if (t > 155.94) STATE.black = 1; } });
