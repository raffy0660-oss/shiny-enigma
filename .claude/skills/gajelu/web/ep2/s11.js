
// ================= SCENE 11 - DESCRIBING THE FISH (75.60 - 87.00) =================
// Satria walks closer, talking with his hands, MCU. Budi lowers the glass, one brow up, push-in. Then the "imagination fish" (orange, BIG eyes, round, swims in circles) pops up beside
// Satria following each clue: orange -> big eyes (camera zooms into the eye) -> round body (turns to show it) -> swims in circles -> pops away.
const S11 = { fishP: V3() };
function fishIllustration(t) {
  const u = t - 82.2; if (u < 0 || u > 5.0) return; const pop = outBounce(u / 0.4) * (1 - ss(4.6, 5.0, t - 82.2));
  FISH.root.visible = true; FISH.root.scale.setScalar(0.22 * pop);
  const eyeZoom = pulse(83.3, 84.15, t), spin = ss(84.2, 85.1, t) * Math.PI * 2 * 0.9 * (1 - ss(85.2, 85.5, t)), circ = ss(85.5, 85.8, t);
  FISH.swim(t, { circle: 0, wiggle: 1, spin: spin });
  camPlace(FISH.root, 0.1 + 0.1 * Math.sin((t - 85.6) * 3) * circ, 0.1 + 0.02 * Math.sin(t * 2.3) + 0.05 * Math.cos((t - 85.6) * 3) * circ, 1.25 - 0.3 * eyeZoom);
  FISH.root.rotation.y = Math.PI + 0.35 + 1.5 * circ * Math.sin((t - 85.6) * 3 + 1.2) + 0.0;      // face the camera-ish, turning with the circle
  FISH.root.rotation.x = 0.1; S11.fishP.copy(FISH.root.position);
  const glow = fxSprite(FISH.root.position.clone(), 0.55 * pop, 0.55 * pop, '#ffe2b0'); FXS[(fxN - 1 + FXS.length) % FXS.length].renderOrder = -1; }
scn({ id: 's11', t0: 75.6, t1: 87.0, indoor: false,
  sfx: [[75.6, 3.0, 'quick footsteps stepping closer on grass'], [78.5, 1.0, 'soft thinking hum'], [82.2, 0.5, 'cartoon pop'], [82.4, 4.2, 'underwater bubbles gentle'], [84.2, 1.0, 'light spinning swoosh'], [85.6, 1.1, 'water swirl bubbles light'], [86.9, 0.5, 'cartoon pop disappear']],
  segs: [
    { t0: 75.6, t1: 78.45, dof: 0.003, keys: () => [camKey(75.6, SATH().add(V3(0, -0.1, 0)), DLG.bud, 2.2, { ang: -0.55, fov: 34, ease: 'flow' }), camKey(78.45, SATH().add(V3(0, -0.1, 0)), DLG.bud, 1.7, { ang: -0.5, fov: 30, ease: 'hold' })] },
    { t0: 78.45, t1: 82.2, dof: 0.003, keys: () => [camKey(78.45, BUDH().add(V3(0, -0.2, 0)), DLG.sat, 1.9, { ang: -0.6, fov: 26, ease: 'flow' }), camKey(82.2, BUDH().add(V3(0, -0.2, 0)), DLG.sat, 1.6, { ang: -0.55, fov: 24, ease: 'hold' })] },
    { t0: 82.2, t1: 87.0, dof: 0.002, keys: () => [camKey(82.2, SATH().add(V3(0, -0.1, 0)), DLG.bud, 2.0, { ang: -0.5, fov: 36, ease: 'flow' }),
      camKey(83.3, SATH().add(V3(0, -0.1, 0)), DLG.bud, 2.0, { ang: -0.5, fov: 36, ease: 'inout' }), camKey(83.95, SATH().add(V3(0.0, 0.0, 0)), DLG.bud, 1.6, { ang: -0.5, fov: 26, ease: 'inout' }),
      camKey(84.3, SATH().add(V3(0, -0.1, 0)), DLG.bud, 2.0, { ang: -0.5, fov: 36, ease: 'flow' }), camKey(87.0, SATH().add(V3(0, -0.1, 0)), DLG.bud, 1.9, { ang: -0.5, fov: 34, ease: 'hold' })] }],
  perform(t) {
    HERO.budi.setDoor(1); HERO.budi.group.updateMatrixWorld(true); parkVario();
    // Satria: steps toward Budi 75.6-77.3, busy hands
    const a = DLG.sat.clone().add(V3(0.5, 0, 0.1)), b = DLG.sat.clone(); const w = walkTo(sat, a, b, 75.6, 77.2, t, { yaw1: -Math.PI / 2, rate: 1.0 });
    sat.root.updateMatrixWorld(true);
    const g1 = pulse(75.9, 78.0, t), g2 = t > 82 ? 1 : 0; const wob = Math.sin(t * 5.1), wob2 = Math.sin(t * 4.3 + 1);
    if (g1 > 0.01) for (const [P, ph] of [['L_', wob], ['R_', wob2]]) armPalm(sat, P, at(sat, 'Spine02', 0.2 + 0.05 * ph, S_(P) * 0.3, 0.0 + 0.1 * ph * g1), 0.1, S_(P) * 0.5, -0.3);
    else if (t > 82.0 && t < 87.0) { const eg = pulse(82.4, 86.8, t); for (const [P, ph] of [['L_', wob], ['R_', wob2]]) armPalm(sat, P, at(sat, 'Spine02', 0.3 + 0.07 * ph * eg, S_(P) * (0.2 + 0.12 * eg), 0.05 + 0.12 * Math.max(0, ph) * eg), 0.1, S_(P) * 0.5, -0.3); }
    look(sat, V3(-1, 0.05, 0).normalize(), 1);
    satTalk(t, { expr: (t > 75.6 && t < 78.4) ? 'surprised' : (t > 82 && t < 87) ? 'excited' : 'confused', look: [0, 0.1] }); blobUnder(sat);
    // Budi (glass held low, then lowered), eyebrow up
    budiBase(DLG.bud, Math.PI / 2, t); holdGlass(1, 0.7 * pulse(75.9, 76.6, t));
    const lower = ss(79.4, 79.9, t); TEA.visible = true; budiFace(t, { brows: t > 80.0 ? 'up' : undefined, look: [0.3, 0.1] }); tiltHead(budi, 0.1 * ss(79.9, 80.6, t), 0, 0); blobUnder(budi);
    fishIllustration(t);
  } });
