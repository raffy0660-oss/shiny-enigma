
// ================= SCENE 15 - THE ATTEMPTED RESCUE (105.40 - 109.40) =================
// Satria strides at Budi (side tracking shot), both hands reaching for the fish. Budi leans his head back; "EH! JANGANLAH!": both hands up to guard it, body backs off, the iced tea
// glass wobbles but he catches it. Quick zoom to Budi's face.
const S15 = { P: V3() };
scn({ id: 's15', t0: 105.4, t1: 109.4, indoor: false,
  sfx: [[105.5, 1.2, 'fast footsteps rushing on grass'], [106.2, 0.5, 'fast whoosh'], [108.3, 0.9, 'cartoon alarm squeak, glass wobble clink ice'], [108.9, 0.4, 'glass caught thud']],
  segs: [
    { t0: 105.4, t1: 108.2, keys: () => { const ks = []; for (let k = 0; k <= 5; k++) { const t = 105.4 + 2.8 * k / 5, u = ss(105.5, 106.8, t), x = lerp(DLG.sat.x, DLG.bud.x + 0.65, u); ks.push({ t, pos: [x + 0.2, 1.3, DLG.sat.z - 3.1], tgt: [x - 0.9, 1.0, DLG.sat.z - 0.5], fov: 40, ease: k === 5 ? 'hold' : 'flow' }); } return ks; } },
    { t0: 108.2, t1: 109.4, shake: (t) => 0.012 * pulse(108.2, 109.0, t), dof: 0.003, keys: () => { const m = BUDH().add(V3(0.2, 0.1, 0)); return [camSide(108.2, m, 2.4, { fov: 34, ease: 'inout' }), camSide(108.55, m, 1.5, { fov: 26, ease: 'inout' }), camSide(109.4, m, 1.55, { fov: 26, ease: 'hold' })]; } }],
  perform(t) {
    HERO.budi.setDoor(1); HERO.budi.group.updateMatrixWorld(true); parkVario();
    const stop = DLG.bud.clone().add(V3(0.75, 0, 0.0));
    const w = walkTo(sat, DLG.sat, stop, 105.5, 106.8, t, { yaw1: -Math.PI / 2, rate: 1.9 }); if (w.moving) play(sat, 'run', (t - 105.5) * 1.0);
    sat.root.updateMatrixWorld(true);
    const reach = ss(106.2, 106.9, t) * (1 - ss(108.4, 108.8, t) * 0.0);
    const back = ss(106.9, 107.4, t) * (1 - ss(108.2, 108.6, t)), back2 = ss(108.2, 108.7, t);
    // Budi pulls back
    budiBase(DLG.bud.clone().add(V3(0.0 + 0.0, 0, 0)).add(V3(-0.1 * back - 0.25 * back2, 0, 0)), Math.PI / 2, t, { lean: -0.12 - 0.25 * back - 0.2 * back2 });
    const bowl = (dz) => BUDH().add(V3(0, 0.55, dz));
    for (const [P, dz] of [['L_', 0.17], ['R_', -0.17]]) { const sh = wpos(sat, P + 'Upperarm'); const tgt = bowl(dz * 1.0).add(V3(0.0, 0.0, 0)); armPalm(sat, P, wpos(sat, P + 'Hand').lerp(sh.clone().add(tgt.sub(sh).setLength(sat.armL * 0.97)), reach), 0, S_(P) * 0.3, -0.2); }
    lean(sat, 0.25 * reach, 0); look(sat, V3(-1, 0.55, 0).normalize(), 1);
    // Budi: hands up to guard the fish (108.2), glass wobble
    const guard = ss(108.15, 108.5, t); const wob = pulse(108.2, 109.2, t);
    TEA.visible = true; const handsUp = guard;
    if (handsUp > 0.01) for (const P of ['L_', 'R_']) { const sh = wpos(budi, P + 'Upperarm'), tgt = BUDH().add(V3(0, 0.55, -0.13 * (P === 'L_' ? -1 : 1) * -1)); armPalm(budi, P, wpos(budi, P + 'Hand').lerp(sh.clone().add(tgt.sub(sh).setLength(budi.armL * 0.97)), handsUp), 0, S_(P) * 0.3, -0.2); }
    else holdGlass(1, 0);
    { const j = Math.sin((t - 108.2) * 22) * Math.exp(-(t - 108.2) * 3.5) * (t > 108.2 ? 1 : 0); TEAJ.set(0.03 * j, 0.015 * Math.abs(j), 0.02 * j); }   // the glass jiggles (position only), stays upright
    budiFace(t, { brows: 'up', look: [-0.4, 0.5], mouth: guard > 0.4 ? 'shout' : undefined, open: guard > 0.4 ? Math.max(0.4, talk(t, 1.2)) : 0 }); tiltHead(budi, 0.1 * guard, 0.1 * back, 0); blobUnder(budi);
    satTalk(t, { expr: t > 109.2 ? 'confused' : 'determined', look: [0, 0.3], blink: 0 }); blobUnder(sat);
  } });
