
// ================= SCENE 06 - DI DALAM RUMAH PAK AMBA (87.86 - 96.60): shot 18 masuk lorong, shot 19 reveal pelan =================
// Lorong redup dan dingin (diorama x = 300). Kamera pelan dari belakang keempatnya, dinding dan daun pintu sebagai foreground. Sosok di ambang pintu kamar hanya terlihat dari belakang,
// jauh, sebagian tertutup daun pintu, tanpa wajah dan detail apa pun. Narasi = mulut diam. Setelah "bernyawa" hard cut ke hitam.
const IX = 300, DOORZ = -3.0;
function walkers(t) {
  const lin = cl((t - 87.95) / 3.9), u = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7;
  const slots = [[sat, -0.8, 0], [adit, 0.75, 1], [rey, -0.35, 2], [budi, 0.4, 3]];
  for (const [C, dx, who] of slots) { const z0 = 3.6 + who * 0.45 + (who === 3 ? 0.3 : 0), z1 = 1.75 + (who === 0 ? 0 : who * 0.45) + (who === 1 ? 0.05 : 0), P = V3(IX + dx, 0, lerp(z0, z1, u)), moving = t > 87.95 && t < 91.85;
    place(C, P, Math.PI); C.root.position.y = 0; if (moving) play(C, 'walk', (t - 87.95) * 0.85 + 0.3 + who * 0.4); else play(C, 'standing_relax', t * 0.7 + who * 1.3); C.root.updateMatrixWorld(true);
    // wary: heads turn to the door; at the reveal they freeze, the first step back (Satria) is tiny
    if (!moving) lookAtPoint(C, V3(IX, 1.0, DOORZ), 0.55);
    face(C, t, { mouth: 'flat', brows: 'sad', look: [0, 0.1] }); }
  const frz = ss(92.4, 93.4, t); if (frz > 0.01) { shrug(budi, 0.0); leanSpine(sat, basis(sat).f, -0.08 * frz); }
}
function figure(t) {
  const p = V3(IX, 0.24 + 0.012 * Math.sin(t * 0.9), DOORZ + 0.02);
  place(amba, p, Math.PI); amba.root.position.copy(p); amba.root.updateMatrixWorld(true); amba.blob.visible = false; play(amba, 'depressed', 1.0, { loop: false }); tiltHead(amba, 0, 0.32, 0);
  amba.root.rotation.z = 0.012 * Math.sin(t * 0.7); amba.root.rotation.x = 0.02; amba.root.updateMatrixWorld(true);
}
const IK = (t, p, tg, fov, ease = 'flow') => K(t, V3(IX + p[0], p[1], p[2]), V3(IX + tg[0], tg[1], tg[2]), fov, ease);
scn({ id: 's06', t0: 87.86, t1: 96.7, indoor: true,
  segs: [
    // 18: slow tracking from behind and outside the open end of the hall; the left wall is the foreground
    { t0: 87.86, t1: 91.2, keys: [IK(87.86, [-0.4, 2.4, 9.8], [0.0, 1.2, 1.0], 44), IK(91.2, [-0.2, 2.5, 8.8], [0.0, 1.2, -1.0], 40)] },
    // 19: slow reveal; the door leaf stays between the camera and the left half of the doorway, the figure is small and far
    { t0: 91.2, t1: 96.7, keys: [IK(91.2, [-0.2, 2.5, 8.8], [0.0, 1.2, -1.0], 40), IK(94.0, [-0.1, 2.5, 8.4], [0.0, 1.15, -2.6], 34), IK(96.7, [0.0, 2.5, 8.1], [0.0, 1.1, -2.9], 30)] },
  ],
  perform(t) {
    INT.group.visible = true; INT.ceiling.visible = true; INT.setDoor(0.62); walkers(t); if (t > 91.9) figure(t); else figure(t), amba.root.visible = t > 91.0;
    // ambience: very slow lamp flicker and a cold shaft from the window
    INT.lights[0].intensity = 3.2 * (0.97 + 0.03 * Math.sin(t * 7.1) * Math.sin(t * 1.3));
    if (t >= 96.5) STATE.black = 1;                           // hard cut to black (no fade, no extra line)
  } });
