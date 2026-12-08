
// ================= SCENE 12 - THE REVELATION (87.00 - 94.20) =================
// Budi goes quiet, eyes drift up; he raises one finger and points UP. Camera tilts up with the finger but keeps the bowl hidden at the frame edge.
// 91.8 "Ohh... kayak yang gue pakai ini?": small smile, the tilt-up completes: the orange fish in its bowl, blinking, a tiny sparkle. Budi points at it proudly. Short comedic beat.
const S12 = {};
const bowlTop = () => BUDH().add(V3(0, 0.62, 0));
scn({ id: 's12', t0: 87.0, t1: 94.2, indoor: false,
  sfx: [[87.0, 4.4, 'quiet kampung ambience, soft wind'], [91.9, 0.8, 'magical reveal chime ascending'], [92.0, 0.5, 'tiny sparkle twinkle'], [92.9, 0.5, 'comedic ding']],
  segs: [{ t0: 87.0, t1: 94.2, dof: 0.003, keys: () => { const f = BUDH(); return [
    camKey(87.0, f.clone().add(V3(0, -0.2, 0)), DLG.sat, 1.9, { ang: -0.5, fov: 26, ease: 'flow' }),
    camKey(89.4, f.clone().add(V3(0, -0.2, 0)), DLG.sat, 1.9, { ang: -0.5, fov: 26, ease: 'inout' }),
    camKey(91.6, f.clone().add(V3(0, 0.05, 0)), DLG.sat, 1.9, { ang: -0.5, fov: 26, ease: 'inout' }),         // tilt-up with the finger, stops short of the bowl
    camKey(92.7, f.clone().add(V3(0, 0.45, 0)), DLG.sat, 1.7, { ang: -0.4, fov: 28, ease: 'inout' }),          // reveal: the bowl + fish
    camKey(94.2, f.clone().add(V3(0, 0.3, 0)), DLG.sat, 2.0, { ang: -0.4, fov: 32, ease: 'hold' })]; } }],
  perform(t) {
    HERO.budi.setDoor(1); HERO.budi.group.updateMatrixWorld(true); parkVario();
    budiBase(DLG.bud, Math.PI / 2, t); sat_stand(t);
    const up = ss(89.3, 89.8, t) * (1 - ss(93.6, 94.1, t)), eyes = ss(88.0, 88.6, t);
    holdGlass(1, 0); const sh = wpos(budi, 'L_Upperarm');
    if (up > 0.01) { armPalm(budi, 'L_', sh.clone().add(V3(0.05, budi.armL * 0.95, 0.03)).lerp(wpos(budi, 'L_Hand'), 1 - up), 0, 0.4, -0.2); }
    TEA.visible = true; const smile = ss(91.8, 92.3, t);
    budiFace(t, { brows: t > 87.4 ? 'up' : undefined, look: [0.0, 0.9 * eyes], mouth: smile > 0.5 ? 'grin' : undefined });
    tiltHead(budi, 0.08 * smile, -0.05 * eyes, 0); blobUnder(budi);
    // little sparkle at the reveal
    const o = bowlTop().add(V3(0, -0.05, 0)); for (let i = 0; i < 5; i++) { const u = t - (91.95 + 0.06 * i); if (u > 0 && u < 0.6) fxSprite(o.clone().add(V3(Math.cos(i * 2.4) * 0.28, Math.sin(i * 1.7) * 0.2, Math.sin(i * 2.4) * 0.12)), 0.18 * Math.sin(Math.PI * u / 0.6), 0.9, '#fff6c8'); }
  } });
function sat_stand(t) { place(sat, DLG.sat, -Math.PI / 2); play(sat, 'standing_relax', t * 0.8); sat.root.updateMatrixWorld(true); look(sat, V3(-1, 0.1, 0).normalize(), 1); armsDown(sat, 0.02 * Math.sin(t * 1.3), 0.12);
  const rise = ss(93.6, 94.2, t), thinking = t > 94.0; satTalk(t, { expr: rise > 0 ? 'confused' : 'neutral', look: [0, 0.3 * rise] }); blobUnder(sat); }
