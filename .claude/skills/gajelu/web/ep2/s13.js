
// ================= SCENE 13 - SATRIA REALIZES THE TRUTH (94.20 - 103.00) =================
// Cut to Satria's face, then his POV: the fish bowl on Budi's head, shallow depth of field so it is a blur at first. Slow zoom, focus racks onto the fish's face and eyes; Satria squints,
// tilts his head left then right, eyes grow wide; extreme close-up as curiosity turns into shock.   SFX: suspense build-up, subtle heartbeat, rising tension.
scn({ id: 's13', t0: 94.2, t1: 103.0, indoor: false,
  sfx: [[94.2, 8.8, 'suspense drone building slowly, low tension riser'], [96.0, 7.0, 'subtle heartbeat thump slow getting faster'], [102.3, 0.7, 'sharp tension sting violin']],
  segs: [
    { t0: 94.2, t1: 96.2, dof: 0.003, keys: () => [camKey(94.2, SATH().add(V3(0, -0.05, 0)), DLG.bud, 1.9, { ang: -0.5, fov: 34, ease: 'flow' }), camKey(96.2, SATH().add(V3(0, -0.05, 0)), DLG.bud, 1.7, { ang: -0.5, fov: 32, ease: 'hold' })] },
    { t0: 96.2, t1: 100.9, dof: (t) => 0.02 * (1 - ss(99.0, 100.6, t)) + 0.0006, focus: (t, d) => lerp(d * 0.45, d, ss(98.6, 100.4, t)), keys: () => { const f = BUDH().add(V3(0, 0.5, 0)); return [
      camKey(96.2, f, DLG.sat, 1.9, { ang: 0.45, fov: 30, ease: 'flow', dy: 0.1 }), camKey(99.0, f, DLG.sat, 1.6, { ang: 0.4, fov: 26, ease: 'flow', dy: 0.1 }), camKey(100.9, f, DLG.sat, 1.25, { ang: 0.35, fov: 22, ease: 'hold', dy: 0.05 })]; } },
    { t0: 100.9, t1: 103.0, dof: 0.002, keys: () => [camKey(100.9, SATH().add(V3(0, -0.04, -0.05)), DLG.bud, 2.24, { ang: 0.25, fov: 26, dy: -0.02 }), camKey(103.0, SATH().add(V3(0, -0.04, -0.05)), DLG.bud, 1.75, { ang: 0.25, fov: 24, ease: 'hold', dy: -0.02 })] }],
  perform(t) {
    HERO.budi.setDoor(1); HERO.budi.group.updateMatrixWorld(true); parkVario();
    budiBase(DLG.bud, Math.PI / 2, t); holdGlass(1, 0); TEA.visible = true; budiFace(t, { look: [0.0, 0.2], mouth: 'grin' }); tiltHead(budi, 0.05 * Math.sin(t * 1.4), 0, 0); blobUnder(budi);
    place(sat, DLG.sat, -Math.PI / 2); play(sat, 'standing_relax', t * 0.8); sat.root.updateMatrixWorld(true); armsDown(sat, 0.02, 0.12);
    const squint = ss(97.5, 98.4, t), tilt = Math.sin((t - 99.8) * 3.2) * pulse(99.7, 101.6, t), wide = ss(101.6, 102.5, t);
    look(sat, V3(-1, 0.45, 0).normalize(), 1); tiltHead(sat, 0.28 * tilt, 0, 0); sat.root.updateMatrixWorld(true); lean(sat, 0.1 * ss(100.5, 102.4, t), 0);
    satTalk(t, { expr: t < 97.5 ? 'thinking' : wide > 0.3 ? 'shocked' : 'confused', look: [0, 0.35], blink: wide > 0 ? 0 : blinkAt(t, 12) }); blobUnder(sat);
  } });
