
// ================= SCENE 17 - FINAL PUNCHLINE (114.10 - 117.30) =================
// Extreme close-up of Satria: "IYA, TAPI MASA TOPI LU IKAN PELIHARAAN GUE?!" - points at Budi, brows slam down, mouth wide, body trembling with rage. Rapid zoom-in on "IKAN PELIHARAAN GUE?!"
// with a strong short camera shake. Cut to Budi: just blinks and nudges the fish bowl. Freeze frame on Satria's furious face, comedic impact, hard cut to black.
const fz = (t) => Math.min(t, 115.95);
scn({ id: 's17', t0: 114.1, t1: 117.3, indoor: false,
  sfx: [[114.2, 1.5, 'comedic outraged shout sting'], [115.9, 0.9, 'loud comedic impact boom'], [116.0, 0.8, 'record scratch'], [116.35, 0.5, 'tiny cute blink pop'], [116.85, 0.7, 'final freeze frame impact sting, cymbal crash']],
  segs: [
    { t0: 114.1, t1: 116.25, dof: 0.002, shake: (t) => 0.006 + 0.03 * pulse(115.8, 116.25, t), keys: () => [camKey(114.1, SAT2().add(V3(0, 0.02, 0)).add(V3(0, -0.04, -0.05)), DLG.bud, 2.24, { ang: 0.25, fov: 26, ease: 'flow', dy: -0.02 }), camKey(115.7, SAT2().add(V3(0, 0.02, 0)).add(V3(0, -0.04, -0.05)), DLG.bud, 1.96, { ang: 0.25, fov: 24, ease: 'inout', dy: -0.02 }), camKey(116.2, SAT2().add(V3(0, 0.0, 0)).add(V3(0, -0.04, -0.05)), DLG.bud, 1.19, { ang: 0.25, fov: 18, ease: 'hold', dy: -0.02 })] },
    { t0: 116.25, t1: 116.8, dof: 0.003, keys: () => [camSide(116.25, BUD2().add(V3(0, 0.3, 0)), 1.8, { fov: 28, ease: 'flow', dx: 0.2, side: 1 }), camSide(116.8, BUD2().add(V3(0, 0.35, 0)), 1.7, { fov: 27, ease: 'hold', dx: 0.2, side: 1 })] },
    { t0: 116.8, t1: 117.3, dof: 0.002, keys: () => [camKey(116.8, SAT2().add(V3(0, 0.0, 0)).add(V3(0, -0.04, -0.05)), DLG.bud, 1.19, { ang: 0.25, fov: 18, ease: 'hold', dy: -0.02 })] }],
  perform(t) {
    HERO.budi.setDoor(1); HERO.budi.group.updateMatrixWorld(true); parkVario();
    const stop = DLG.bud.clone().add(V3(0.75, 0, 0.0)), bP = DLG.bud.clone().add(V3(-0.35, 0, 0)), tf = t >= 116.8 ? fz(115.95) : t;   // freeze frame: the last shot re-uses the angriest moment
    place(sat, stop, -Math.PI / 2); play(sat, 'standing_relax', tf * 0.8); sat.root.updateMatrixWorld(true);
    const sh = wpos(sat, 'R_Upperarm'), tgt = BUD2().add(V3(0.0, 0.1, 0.0)), pnt = ss(114.3, 114.7, tf); armPalm(sat, 'R_', wpos(sat, 'R_Hand').lerp(sh.clone().add(tgt.sub(sh).setLength(sat.armL * 0.97)), pnt), 0, -0.2, -0.3);
    armPalm(sat, 'L_', at(sat, 'Hip', 0.1, 0.35, 0.02), 0, 0.4, -0.3);
    const rage = ss(114.2, 114.6, tf), shake = 0.012 * Math.sin(tf * 21) * rage;                // trembling (< 6 Hz would be nicer; 21 rad/s = 3.3 Hz)
    lean(sat, 0.18 * rage + 0.2 * ss(115.5, 115.9, tf), 0); look(sat, V3(-1, 0.1, 0).normalize(), 1); tiltHead(sat, 0.1 * Math.sin(tf * 21) * rage, 0, shake * 3);
    const sp = talking(tf, 'SATRIA') && t < 116.8; sat.setFace({ expr: 'angry', open: sp ? Math.min(0.95, talk(tf, 1.4)) : (t >= 116.8 ? 0.8 : 0), look: [-0.2, 0.2], blink: 0 }); if (sp) speakHead(sat, tf, 1.2, 12); blobUnder(sat);
    // Budi: blinks, nudges the fish bowl
    budiBase(bP, Math.PI / 2, t, { lean: -0.12 }); holdGlass(1, 0); TEA.visible = true;
    const fix = pulse(116.4, 116.8, t); armPalm(budi, 'L_', wpos(budi, 'L_Hand').lerp(BUD2().add(V3(0, 0.5, 0.15)), 0), 0, 0.3, -0.2);
    if (fix > 0.01) { const sh2 = wpos(budi, 'L_Upperarm'), tg = BUD2().add(V3(0, 0.52, 0.17)); armPalm(budi, 'L_', sh2.clone().add(tg.sub(sh2).setLength(budi.armL * 0.97)).lerp(at(budi, 'Hip', 0.05, 0.3, 0), 1 - fix), 0, 0.3, -0.2); }
    budiFace(t, { look: [0, 0.2], mouth: 'grin', blink: pulse(116.32, 116.55, t) > 0.5 ? 1 : 0 }); blobUnder(budi);
    // impact flash + hard cut to black
    STATE.flash = 0.35 * Math.exp(-Math.max(0, t - 116.8) * 9) * (t >= 116.8 ? 1 : 0) + 0.2 * Math.exp(-Math.max(0, t - 115.95) * 12) * (t >= 115.95 && t < 116.25 ? 1 : 0);
    STATE.black = t > 117.18 ? 1 : 0;
  } });
