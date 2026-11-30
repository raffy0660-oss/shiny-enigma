
// ================= SCENE 15 - THE ATTEMPTED RESCUE (105.40 - 109.40) =================
// Irav (30 Nov): "lebih real dan intens sekali, jangan tiba-tiba Satria hilang". A real tussle: Satria lunges, both hands land ON the fish bag and pull; Budi twists and leans away,
// shoves Satria's chest with his free hand, holds the iced tea out of reach (it sloshes). "EH! JANGANLAH!": Budi wrenches free, both hands over the bag; Satria's grip slips,
// he stumbles back a step, hands still up. Cameras keep BOTH in frame (two-shots / over-the-shoulder) with handheld shake.
const S15 = { off: null };
const BAGY = 0.55;
function bagW() { const h = budi.bones.Head; h.updateWorldMatrix(true, false); return S15.off.clone().applyMatrix4(h.matrixWorld); }   // the bag rides on Budi's head bone
scn({ id: 's15', t0: 105.4, t1: 109.4, indoor: false,
  sfx: [[105.5, 0.8, 'fast footsteps rushing on grass'], [105.9, 2.3, 'scuffle, two kids struggling, clothes rustling, grunts, plastic bag crinkling'], [106.4, 0.5, 'plastic bag squeak and water slosh'], [107.2, 0.5, 'shove thump on chest'],
    [108.2, 0.6, 'whoosh, body twisting away'], [108.3, 0.9, 'glass wobble clink ice, tea slosh'], [108.85, 0.4, 'glass caught thud'], [108.5, 0.5, 'sneakers skid on grass stumble']],
  setup() { place(budi, DLG.bud, Math.PI / 2); play(budi, 'standing_relax', 0); budi.root.updateMatrixWorld(true); const h = budi.bones.Head; h.updateWorldMatrix(true, false);
    S15.off = h.worldToLocal(wpos(budi, 'Head').add(V3(0, BAGY, 0))); },
  segs: [   // Irav: "buat kameranya jauh aja, biar keliatan gelutnya" -> wide two-shots, full bodies, handheld shake, never crossing the line (+z side)
    { t0: 105.4, t1: 106.55, shake: (t) => 0.008, keys: () => { const m = DLG.bud.clone().add(V3(0.9, 0.75, 0)); return [camSide(105.4, m, 2.7, { side: 1, fov: 44, dy: 0.65, dx: -0.2 }), camSide(106.55, m, 2.6, { side: 1, fov: 42, dy: 0.6, dx: -0.3, ease: 'hold' })]; } },
    { t0: 106.55, t1: 107.4, shake: (t) => 0.016, keys: () => { const m = DLG.bud.clone().add(V3(0.15, 0.75, 0)); return [camSide(106.55, m, 2.7, { side: 1, fov: 42, dy: 0.5, dx: 0.5 }), camSide(107.4, m, 2.55, { side: 1, fov: 42, dy: 0.5, dx: 0.3, ease: 'hold' })]; } },
    { t0: 107.4, t1: 108.15, shake: (t) => 0.018, keys: () => { const m = DLG.bud.clone().add(V3(0.1, 0.7, 0)); return [camSide(107.4, m, 2.6, { side: 1, fov: 42, dy: 0.0, dx: -0.4 }), camSide(108.15, m, 2.5, { side: 1, fov: 42, dy: 0.0, dx: -0.2, ease: 'hold' })]; } },     // low angle
    { t0: 108.15, t1: 109.4, shake: (t) => 0.022 * Math.exp(-Math.max(0, t - 108.2) * 3) + 0.007, keys: () => { const m = DLG.bud.clone().add(V3(0.3, 0.8, 0)); return [
      camSide(108.15, m, 2.8, { side: 1, fov: 42, ease: 'inout', dy: 0.55 }), camSide(108.45, m, 2.4, { side: 1, fov: 38, ease: 'inout', dy: 0.45 }), camSide(109.4, m, 2.45, { side: 1, fov: 38, ease: 'hold', dy: 0.45 })]; } }],
  perform(t) {
    HERO.budi.setDoor(1); HERO.budi.group.updateMatrixWorld(true); parkVario();
    const st = ss(105.85, 106.05, t) * (1 - ss(108.15, 108.35, t)), wr = ss(108.15, 108.45, t), ph = t - 105.9;
    // ---- Budi: backs off a little, twists and sways away from the grab, then wrenches free ----
    const sway = Math.sin(ph * 12.5) * 0.22 * st, twist = 0.3 * Math.sin(ph * 8.7) * st + 0.75 * wr;
    const bP = DLG.bud.clone().add(V3(-0.25 * ss(105.9, 108.1, t) - 0.08 * wr + 0.03 * Math.sin(ph * 9) * st, 0, 0.06 * Math.sin(ph * 7.3) * st));
    budiBase(bP, Math.PI / 2 - twist, t, { lean: -0.12 - 0.22 * st - 0.25 * wr }); lean(budi, -0.12 - 0.22 * st - 0.25 * wr, sway);
    budi.root.updateMatrixWorld(true);
    // ---- Satria: lunges in, stays glued to the bag while it moves, stumbles back when Budi wrenches free ----
    const near = bP.clone().add(V3(0.62, 0, 0)), far = bP.clone().add(V3(0.95, 0, 0)), from = DLG.sat.clone();
    let sP; if (t < 105.95) { const w = walkTo(sat, from, near, 105.45, 105.95, t, { yaw1: -Math.PI / 2, rate: 2.2 }); if (w.moving) play(sat, 'run', (t - 105.45) * 1.1); sP = w.P; }
    else { const back = ss(108.25, 108.6, t); sP = near.clone().lerp(far, back).add(V3(0.03 * Math.sin(ph * 15) * st, 0.06 * Math.sin(Math.PI * cl((t - 108.3) / 0.3)) * (t > 108.3 && t < 108.6 ? 1 : 0), 0));
      place(sat, sP, -Math.PI / 2 + 0.12 * Math.sin(ph * 6) * st); play(sat, 'standing_relax', t); }
    sat.root.updateMatrixWorld(true);
    const tug = Math.sin(ph * 15.5) * st;                                                  // ~2.5 Hz pull rhythm
    lean(sat, 0.38 * st + 0.05 * tug - 0.15 * wr, 0); sat.root.updateMatrixWorld(true);
    const bag = bagW(), grab = ss(105.75, 106.0, t);
    for (const [P, dz] of [['L_', 0.13], ['R_', -0.13]]) {
      const onBag = bag.clone().add(V3(0.08 + 0.04 * tug, 0.0, dz)), off = bag.clone().add(V3(0.32, 0.05, dz * 1.6));     // hands ON the bag, or just off it after the wrench
      const tgt = onBag.lerp(off, wr); reachWeighted(sat, P, tgt, { stretch: true }, grab); }
    look(sat, bag.clone().sub(wpos(sat, 'Head')).normalize(), 1); tiltHead(sat, 0.08 * tug, 0, 0);
    // Budi's hands: free (left) hand shoves Satria's chest during the tussle, glass held out to the side; on the wrench both hands clamp over the bag
    if (st > 0.01 && wr < 0.5) { const chest = wpos(sat, 'Spine02').add(V3(-0.12, 0, 0)); reachWeighted(budi, 'L_', chest, { stretch: true }, ss(106.3, 106.6, t) * st);
      armPalm(budi, 'R_', at(budi, 'Hip', 0.05 - 0.1 * st, -0.32, 0.38 + 0.04 * Math.sin(ph * 11)), 0, -0.6, -0.1); }
    if (wr > 0.01) for (const [P, dz] of [['L_', -0.14], ['R_', 0.14]]) { const g = bagW().add(V3(0, 0.08, dz)); reachWeighted(budi, P, g, { stretch: true }, wr); }
    if (st <= 0.01 && wr <= 0.01) holdGlass(1, 0);
    TEA.visible = true; { const j = Math.sin((t - 108.2) * 22) * Math.exp(-Math.max(0, t - 108.2) * 3.5) * (t > 108.2 ? 1 : 0) + 0.25 * Math.sin(ph * 14) * st;
      TEAJ.set(0.03 * j, 0.015 * Math.abs(j), 0.02 * j); }                                // the glass sloshes (position only), always upright
    tiltHead(budi, -0.18 * sway, -0.12 * st, 0.35 * Math.sin(ph * 8.7) * st + 0.4 * wr);
    const bud = talking(t, 'BUDI');
    budi.setFace({ brows: 'up', look: [-0.5, 0.4], mouth: (st > 0.3 || wr > 0.3) ? 'shout' : undefined, open: bud ? Math.max(0.45, talk(t, 1.3)) : (st > 0.3 ? 0.35 + 0.1 * Math.abs(tug) : 0), blink: 0 }); if (bud) speakHead(budi, t, 1.2, 11);
    satTalk(t, { expr: wr > 0.5 ? 'surprised' : st > 0.2 ? 'angry' : 'determined', look: [0, 0.4], blink: 0, open: st > 0.3 && !talking(t, 'SATRIA') ? 0.4 + 0.15 * Math.abs(tug) : undefined });
    blobUnder(sat); blobUnder(budi);
  } });

globalThis.bagW = bagW;
