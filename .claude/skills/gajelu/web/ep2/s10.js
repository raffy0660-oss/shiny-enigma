
// ================= SCENE 10 - ARRIVING AT BUDI'S HOUSE (68.00 - 75.60) =================
// 68.0 wide shot of Budi's house, Satria (just behind the camera's near edge) cups his hands: "BUUUD! BUDIIII!" (sound-wave text). 69.9 cut: the door slowly opens,
// Budi strolls out leaning back with a glass of iced tea (the fish bowl stays above the frame). Medium shot, he sips. 72.5 close-up: eyebrow up, tilts his head,
// points at Satria with the glass: "Kenapa, Sat? Pagi-pagi teriak kayak dikejar utang." then sips again.  SFX: door, glass, sipping.
const parkVario = () => { const P = PATH.getPointAt(1), tn = PATH.getTangentAt(0.999); bikeAt(P, tn); };
scn({ id: 's10', t0: 68.0, t1: 75.6, indoor: false,
  sfx: [[68.0, 7.6, 'kampung afternoon ambience, distant birds, light breeze'], [68.2, 1.2, 'boy shouting calling a friend outdoors "bud budi"'], [69.9, 1.0, 'wooden door creaking open slowly'], [70.7, 1.2, 'relaxed flip flop sandal footsteps'], [71.9, 0.8, 'glass tinkle ice cubes in iced tea'], [72.3, 0.8, 'sipping through a straw'], [74.9, 0.8, 'sipping through a straw']],
  setup() {},
  segs: [
    { t0: 68.0, t1: 69.9, keys: [
      { t: 68.0, pos: [-3.3, 1.45, -30.0], tgt: [-8.2, 1.3, -28.6], fov: 44, ease: 'flow' },
      { t: 69.9, pos: [-3.6, 1.45, -30.2], tgt: [-8.2, 1.3, -28.6], fov: 42, ease: 'hold' }] },
    { t0: 69.9, t1: 71.9, keys: [
      { t: 69.9, pos: [-6.9, 1.2, -28.0], tgt: [-9.3, 1.0, -28.7], fov: 32, ease: 'flow' },
      { t: 71.9, pos: [-5.6, 1.15, -27.7], tgt: [-7.9, 0.9, -28.8], fov: 28, ease: 'hold' }] },
    { t0: 71.9, t1: 72.55, keys: [
      { t: 71.9, pos: [-5.5, 1.05, -27.8], tgt: [-7.35, 0.85, -28.9], fov: 28, ease: 'flow' },
      { t: 72.55, pos: [-5.55, 1.05, -27.8], tgt: [-7.35, 0.85, -28.9], fov: 26, ease: 'hold' }] },
    { t0: 72.55, t1: 75.6, dof: 0.003, keys: () => [camKey(72.55, BUDH().add(V3(0, -0.2, 0)), DLG.sat, 1.9, { ang: 0.95, fov: 26, ease: 'flow' }), camKey(75.6, BUDH().add(V3(0, -0.2, 0)), DLG.sat, 1.6, { ang: 0.9, fov: 24, ease: 'hold' })] }],
  perform(t) {
    HERO.budi.setDoor(ss(69.9, 70.8, t)); HERO.budi.group.updateMatrixWorld(true); parkVario();
    // Satria at the gate calls out
    place(sat, DLG.sat, -Math.PI / 2); play(sat, 'standing_relax', t * 0.8); sat.root.updateMatrixWorld(true);
    const call = pulse(68.15, 69.5, t); if (call > 0.01) { lean(sat, 0.3 * call, 0); const mouth = wpos(sat, 'Head').add(basis(sat).f.clone().multiplyScalar(0.1)).add(V3(0, -0.08, 0)); for (const [P, sd] of [['L_', 1], ['R_', -1]]) armPalm(sat, P, mouth.clone().addScaledVector(basis(sat).l, sd * 0.07).lerp(wpos(sat, P + 'Hand'), 1 - call), 0.1, S_(P) * 0.4, -0.2); }
    look(sat, V3(-1, 0.1, 0).normalize(), 1);
    satTalk(t, { expr: t > 69.6 ? 'neutral' : 'excited', look: [0, 0] }); blobUnder(sat);
    // Budi: door -> porch spot, glass in hand; sips at 72.0 and 74.8; points at Satria with the glass at 73.3
    const door = BH.door.clone().add(V3(0.55, 0, 0)), stand = DLG.bud.clone();
    if (t >= 70.2) { const w = walkTo(budi, door, stand, 70.4, 72.0, t, { yaw1: Math.PI / 2, rate: 0.9 }); holdGlass(1, 0); }
    if (t >= 70.2) { const sip = pulse(72.0, 72.5, t) + pulse(74.7, 75.5, t); budi.root.updateMatrixWorld(true); lean(budi, -0.1, 0);
      const pnt = pulse(73.2, 74.5, t); const palm = at(budi, 'Hip', 0.28, -0.12, 0.2 + 0.32 * sip); const sh = wpos(budi, 'R_Upperarm'); const tgt = DLG.sat.clone().add(V3(0, 0.8, 0)); const pa = sh.clone().add(tgt.sub(sh).setLength(budi.armL * 0.7));
      armPalm(budi, 'R_', palm.lerp(pa, pnt), 0.1, -0.4, -0.2);
      budi.updateMatrixWorld?.(); TEA.visible = true; TEA.rotation.set(0.0, 0, 0.9 * sip);
      budiFace(t, { brows: (t > 72.7 && t < 74.0) ? 'up' : undefined, look: [0.3, 0] }); tiltHead(budi, 0.14 * pulse(72.8, 74.4, t), 0, 0); blobUnder(budi); }
  } });
