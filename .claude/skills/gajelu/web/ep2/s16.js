
// ================= SCENE 16 - THE ABSURD EXPLANATION (109.40 - 114.10) =================
// "LAH, KENAPA?!": Satria freezes with his hands still raised, disbelief, quick push-in. Cut to Budi: lowers his hands, relaxes, proudly points at the fish with the glass, chin up:
// "Kan di Kampung Gajelu harus pakai topi absurd!"  A short pause after the line makes the absurdity land.
scn({ id: 's16', t0: 109.4, t1: 114.1, indoor: false,
  sfx: [[109.4, 1.0, 'comedic incredulous gasp'], [111.6, 0.5, 'casual comedic pop'], [112.0, 0.6, 'light sparkle shimmer']],
  segs: [
    { t0: 109.4, t1: 111.4, dof: 0.003, keys: () => [camKey(109.4, SAT2().add(V3(0, 0.1, 0)).add(V3(0, -0.04, -0.05)), DLG.bud, 3.08, { ang: 0.45, fov: 34, ease: 'flow', dy: -0.02 }), camKey(111.4, SAT2().add(V3(0, 0.12, 0)).add(V3(0, -0.04, -0.05)), DLG.bud, 1.89, { ang: 0.45, fov: 26, ease: 'hold', dy: -0.02 })] },
    { t0: 111.4, t1: 114.1, dof: 0.003, keys: () => [camSide(111.4, BUD2().add(V3(0, 0.06, 0)), 1.9, { fov: 32, ease: 'flow', dx: 0.2, side: 1 }), camSide(114.1, BUD2().add(V3(0, 0.1, 0)), 1.6, { fov: 30, ease: 'hold', dx: 0.2, side: 1 })] }],
  perform(t) {
    HERO.budi.setDoor(1); HERO.budi.group.updateMatrixWorld(true); parkVario();
    const stop = DLG.bud.clone().add(V3(0.75, 0, 0.0)), bP = DLG.bud.clone().add(V3(-0.35, 0, 0)), bowlAt = (dz) => BUD2().add(V3(0, 0.55, dz));
    place(sat, stop, -Math.PI / 2); play(sat, 'standing_relax', t * 0.8); sat.root.updateMatrixWorld(true);
    const down = ss(111.4, 111.9, t);                                             // after the cut, Satria's hands finally sink (he is off-screen then)
    for (const [P, dz] of [['L_', 0.17], ['R_', -0.17]]) { const sh = wpos(sat, P + 'Upperarm'); const tgt = bowlAt(dz); armPalm(sat, P, sh.clone().add(tgt.sub(sh).setLength(sat.armL * 0.97)).lerp(at(sat, 'Hip', 0.1, S_(P) * 0.35, 0), down), 0, S_(P) * 0.3, -0.2); }
    look(sat, V3(-1, 0.1, 0).normalize(), 1); lean(sat, 0.15 * (1 - down), 0);
    satTalk(t, { expr: 'shocked', look: [0, 0.2], blink: blinkAt(t, 12) * 0 }); blobUnder(sat);
    // Budi: hands come down, relaxed, chin up, points at the fish with the glass hand
    budiBase(bP, Math.PI / 2, t, { lean: -0.2 }); const rel = ss(110.9, 111.5, t), prd = pulse(112.0, 113.9, t);
    TEA.visible = true; const palm = at(budi, 'Hip', 0.28, -0.12, 0.2), sh = wpos(budi, 'R_Upperarm'), fish = BUD2().add(V3(0, 0.6, 0)), pa = sh.clone().add(fish.sub(sh).setLength(budi.armL * 0.96));
    armPalm(budi, 'R_', palm.clone().lerp(pa, prd), 0.1, -0.4, -0.2);
    if (rel < 0.99) for (const P of ['L_']) { const sh2 = wpos(budi, P + 'Upperarm'), tgt = BUDH().add(V3(0, 0.55, 0.13)); armPalm(budi, P, sh2.clone().add(tgt.sub(sh2).setLength(budi.armL * 0.97)).lerp(at(budi, 'Hip', 0.05, 0.3, 0), rel), 0, 0.3, -0.2); }
    else armPalm(budi, 'L_', at(budi, 'Hip', 0.05, 0.3, 0), 0, 0.3, -0.2);
    tiltHead(budi, 0.06 * Math.sin(t * 1.4), -0.14 * prd, 0); budiFace(t, { brows: prd > 0.3 ? 'up' : undefined, look: [0, 0.1], mouth: prd > 0.2 ? 'grin' : undefined }); blobUnder(budi);
  } });
