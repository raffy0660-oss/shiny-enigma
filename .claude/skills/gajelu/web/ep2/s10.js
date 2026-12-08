
// ================= SCENE 10 - ARRIVING AT BUDI'S HOUSE (68.00 - 75.60) =================
// 68.0 wide shot of Budi's house, Satria (just behind the camera's near edge) cups his hands: "BUUUD! BUDIIII!" (sound-wave text). 69.9 cut: the door slowly opens,
// Budi strolls out leaning back with a glass of iced tea (the fish bowl stays above the frame). Medium shot, he sips. 72.5 close-up: eyebrow up, tilts his head,
// points at Satria with the glass: "Kenapa, Sat? Pagi-pagi teriak kayak dikejar utang." then sips again.  SFX: door, glass, sipping.
scn({ id: 's10', t0: 68.0, t1: 75.6, indoor: false,
  sfx: [[68.0, 7.6, 'kampung afternoon ambience, distant birds, light breeze'], [68.2, 1.2, 'boy shouting calling a friend outdoors "bud budi"'], [69.9, 1.0, 'wooden door creaking open slowly'], [70.7, 1.2, 'relaxed flip flop sandal footsteps'], [71.9, 0.8, 'glass tinkle ice cubes in iced tea'], [72.3, 0.8, 'sipping through a straw'], [74.9, 0.8, 'sipping through a straw']],
  setup() {},
  segs: [
    { t0: 68.0, t1: 69.7, keys: [
      { t: 68.0, pos: [-1.6, 1.6, -27.6], tgt: [-6.0, 1.15, -26.3], fov: 56, ease: 'flow' },
      { t: 69.7, pos: [-1.8, 1.6, -27.7], tgt: [-6.4, 1.15, -26.6], fov: 54, ease: 'hold' }] },
    { t0: 69.7, t1: 71.0, keys: [
      { t: 69.7, pos: [-6.2, 1.45, -27.9], tgt: [-9.45, 1.1, -28.35], fov: 40, ease: 'flow' },
      { t: 71.0, pos: [-6.1, 1.45, -27.8], tgt: [-8.9, 1.05, -28.1], fov: 40, ease: 'hold' }] },
    { t0: 71.0, t1: 72.55, keys: [
      { t: 71.0, pos: [-4.3, 1.3, -28.6], tgt: [-8.0, 1.05, -27.8], fov: 38, ease: 'flow' },
      { t: 72.55, pos: [-4.0, 1.3, -28.5], tgt: [-5.9, 0.95, -26.6], fov: 36, ease: 'hold' }] },
    { t0: 72.55, t1: 75.6, dof: 0.003, keys: () => [camKey(72.55, BUDH().add(V3(0, -0.2, 0)), DLG.sat, 1.9, { ang: -0.6, fov: 28, ease: 'flow' }), camKey(75.6, BUDH().add(V3(0, -0.2, 0)), DLG.sat, 1.7, { ang: -0.55, fov: 26, ease: 'hold' })] }],
  perform(t) {
    HERO.budi.setDoor(ss(69.9, 70.8, t)); HERO.budi.group.updateMatrixWorld(true); parkVario();
    // Satria at the gate calls out
    place(sat, DLG.sat, -Math.PI / 2); play(sat, 'standing_relax', t * 0.8); sat.root.updateMatrixWorld(true);
    const call = pulse(68.15, 69.5, t); if (call > 0.01) { lean(sat, 0.3 * call, 0); const mouth = wpos(sat, 'Head').add(basis(sat).f.clone().multiplyScalar(0.1)).add(V3(0, -0.08, 0)); for (const [P, sd] of [['L_', 1], ['R_', -1]]) armPalm(sat, P, mouth.clone().addScaledVector(basis(sat).l, sd * 0.07).lerp(wpos(sat, P + 'Hand'), 1 - call), 0.1, S_(P) * 0.4, -0.2); }
    look(sat, V3(-1, 0.1, 0).normalize(), 1);
    satTalk(t, { expr: t > 69.6 ? 'neutral' : 'excited', look: [0, 0] }); blobUnder(sat);
    // Budi: door -> porch spot, glass in hand; sips at 72.0 and 74.8; points at Satria with the glass at 73.3
    // Budi: from INSIDE the house, through the opened door, across the porch, out through the gap in the picket fence, onto the grass (no walking through walls)
    HERO.budi.setDoor(ss(69.75, 70.45, t)); HERO.budi.group.updateMatrixWorld(true);
    const route = [V3(-10.3, 0, -28.35), V3(-9.45, 0, -28.35), V3(-8.4, 0, -28.0), V3(-7.05, 0, -26.75), V3(-6.45, 0, -26.45), DLG.bud.clone()];
    if (t >= 69.9) { pathWalk(budi, route, 70.1, 73.0, t, { yaw1: Math.PI / 2, rate: 1.25 }); budi.root.updateMatrixWorld(true); lean(budi, -0.1, 0);
      const sip = pulse(74.7, 75.5, t), pnt = pulse(73.6, 74.6, t), palm = at(budi, 'Hip', 0.28, -0.12, 0.2 + 0.32 * sip), sh = wpos(budi, 'R_Upperarm'), tgt = DLG.sat.clone().add(V3(0, 0.8, 0)), pa = sh.clone().add(tgt.sub(sh).setLength(budi.armL * 0.7));
      armPalm(budi, 'R_', palm.lerp(pa, pnt), 0.1, -0.4, -0.2); TEA.visible = true;
      budiFace(t, { brows: (t > 72.7 && t < 74.0) ? 'up' : undefined, look: [0.3, 0] }); tiltHead(budi, 0.14 * pulse(72.8, 74.4, t), 0, 0); blobUnder(budi, budi.root.position.y + 0.006); }
  } });
