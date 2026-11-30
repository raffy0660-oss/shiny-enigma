
// ================= SCENE 07 - THE SUSPICIOUS CAT (38.50 - 56.30) =================
// 38.5-43.96  Satria walks toward the front door, one hand on his chin, side tracking shot; suspicion; hand stops on the handle (door creak).
// 43.96       door opens -> cut to the neighbour cat sitting on the terrace (close-up).   45.0 "MING!"  46.35 "MIAAAW!" (Satria in the doorway, hands cupped round the mouth)
// 47.64       cat turns its head, gives a weird look, walks (hops) away; short tracking.   49.4-52.7 Satria watches it go.   52.7-56.3 "dicuekin": shoulders drop, slow push-in.
const S7 = { catP: null, catHead: V3() };
const catPose = (t, o = {}) => { const P = SH.terraceCat; CAT.root.visible = true; CAT.root.position.copy(P); CAT.root.position.y = gYs(P.x, P.z); CAT.root.rotation.set(0, o.yaw ?? yawFrom(P, SH.door), 0); poseCat(CAT, { t, ...o }); CAT.root.updateMatrixWorld(true); };
scn({ id: 's07', t0: 38.5, t1: 56.3, indoor: false,
  sfx: [[38.5, 5.4, 'soft footsteps on wooden floor walking slowly'], [43.96, 1.2, 'wooden door creak opening slowly'], [45.0, 1.0, 'boy calling cat "ming ming" playful'], [46.35, 1.2, 'authentic cat meow, high pitched, one meow'],
    [47.7, 0.6, 'cat looks away, tiny paws step'], [51.2, 1.4, 'cat paws hopping away on concrete'], [54.3, 1.0, 'comedic disappointment sigh wobble']],
  setup() { S7.catP = SH.terraceCat.clone(); },
  segs: [
    { t0: 38.5, t1: 43.96, keys: () => { const ks = [], a = wp(LV, V3(-1.8, 0, 1.75)), b = wp(LV, LV.anchors.frontDoor);
      for (let k = 0; k <= 7; k++) { const t = 38.5 + (43.96 - 38.5) * k / 7, lin = cl((t - 38.5) / 4.7), u = lin * lin * (3 - 2 * lin) * 0.3 + lin * 0.7, P = a.clone().lerp(b, u);
        ks.push({ t, pos: [P.x - 0.3, 1.05, P.z + 2.7], tgt: [P.x + 0.45, 0.9, P.z], fov: 44, ease: k === 7 ? 'hold' : 'flow' }); } return ks; } },
    { t0: 43.96, t1: 46.3, dof: 0.003, keys: [
      { t: 43.96, pos: [-7.3, 0.42, -14.15], tgt: [SH.terraceCat.x, 0.3, SH.terraceCat.z], fov: 46, ease: 'flow' },
      { t: 46.3, pos: [-7.25, 0.4, -14.2], tgt: [SH.terraceCat.x, 0.3, SH.terraceCat.z], fov: 42, ease: 'hold' }] },
    { t0: 46.3, t1: 47.55, dof: 0.003, keys: [
      { t: 46.3, pos: [SH.door.x + 1.1, 1.0, SH.door.z - 1.6], tgt: [SH.door.x - 0.1, 0.75, SH.door.z + 0.1], fov: 40, ease: 'flow' },
      { t: 47.55, pos: [SH.door.x + 1.05, 1.0, SH.door.z - 1.55], tgt: [SH.door.x - 0.1, 0.75, SH.door.z + 0.1], fov: 38, ease: 'hold' }] },
    { t0: 47.55, t1: 51.2, dof: 0.003, keys: [
      { t: 47.55, pos: [-7.25, 0.42, -14.2], tgt: [SH.terraceCat.x, 0.3, SH.terraceCat.z], fov: 42, ease: 'flow' },
      { t: 51.2, pos: [-7.3, 0.44, -14.15], tgt: [SH.terraceCat.x, 0.3, SH.terraceCat.z], fov: 44, ease: 'hold' }] },
    { t0: 51.2, t1: 52.7, keys: [
      { t: 51.2, pos: [-5.2, 0.8, -15.2], tgt: [-6.7, 0.3, -14.7], fov: 40, ease: 'flow' },
      { t: 52.7, pos: [-4.0, 0.8, -15.6], tgt: [-4.6, 0.3, -15.0], fov: 40, ease: 'hold' }] },
    { t0: 52.7, t1: 56.3, dof: 0.003, keys: () => { const h = SH.door.clone().add(V3(0, 1.0, -0.0)); return [
      { t: 52.7, pos: [h.x + 0.5, h.y + 0.05, h.z - 1.5], tgt: [h.x, h.y - 0.05, h.z], fov: 38, ease: 'flow' },
      { t: 56.3, pos: [h.x + 0.3, h.y + 0.02, h.z - 1.0], tgt: [h.x, h.y - 0.05, h.z], fov: 32, ease: 'hold' }]; } }],
  perform(t) {
    const catT = t * 1.0;
    LV.setFrontDoor(0);
    if (t < 43.96) {                                                                          // -------- walking to the FRONT DOOR (TV room, right wall), hand on chin --------
      const a = wp(LV, V3(-1.8, 0, 1.75)), b = wp(LV, LV.anchors.frontDoor); walkTo(sat, a, b, 38.5, 43.2, t, { yaw0: Math.PI / 2, yaw1: Math.PI / 2 });
      sat.root.updateMatrixWorld(true); const chin = 1 - ss(42.9, 43.2, t);
      if (chin > 0.01) armPalm(sat, 'R_', at(sat, 'Head', 0.09, -0.04, -0.1).lerp(wpos(sat, 'R_Hand'), 1 - chin), 0.2, -0.5, -0.1);
      const knob = pulse(43.1, 44.2, t); LV.setFrontDoor(ss(43.55, 44.3, t)); LV.group.updateMatrixWorld(true);
      if (knob > 0.01) armPalm(sat, 'L_', LV.anchors.frontKnob().lerp(wpos(sat, 'L_Hand'), 1 - knob), 0.2, 0.5, -0.2);
      tiltHead(sat, 0.1 * Math.sin((t - 38.5) * 1.1) * chin + 0.12 * ss(40.0, 41.0, t) * chin, 0, 0);
      sat.setFace({ expr: t < 40 ? 'annoyed' : 'thinking', open: talking(t, 'SATRIA') ? Math.min(0.9, talk(t, 1.2)) : 0, look: [0.3, 0.2], blink: blinkAt(t, 7) }); if (talking(t, 'SATRIA')) speakHead(sat, t, 0.7, 7); blobUnder(sat); return; }
    parkHome(); HERO.satria.setGate(0);
    // -------- outside the front door --------
    const door = HERO.satria; door.setDoor(ss(43.9, 44.6, t) * (1 - ss(54.0, 54.6, t)) * 0 + ss(43.9, 44.6, t)); door.group.updateMatrixWorld(true);
    const inDoor = SH.door.clone().add(V3(0, 0, -0.2));
    const cat = { yaw: yawFrom(SH.terraceCat, SH.door) };
    // cat states
    const seated = t < 47.64, turn = ss(47.64, 48.4, t), away = ss(51.2, 51.5, t);
    if (t < 51.2) { const meow = pulse(46.35, 47.4, t); catPose(catT, { crouch: 0.2, tail: 0.5 + 0.5 * meow, headYaw: 0.0 + 0.9 * turn * 0 + -0.5 * turn, headPitch: 0.35 * meow, meow, ears: pulse(47.0, 47.6, t) + pulse(48.4, 48.8, t), yaw: yawFrom(SH.terraceCat, SH.door) + 0.4 * (1 - turn) * 0 }); }
    else if (t < 52.75) { const k = (t - 51.2) * 1.7, hopi = (t - 51.2) * 2.6, hop = hopi % 1, P = SH.terraceCat.clone().add(V3(0.55 * (t - 51.2), 0, -0.08 * (t - 51.2)));
      CAT.root.visible = true; CAT.root.position.copy(P); CAT.root.position.y = gYs(P.x, P.z); CAT.root.rotation.set(0, Math.atan2(0.65, -0.1) , 0); poseCat(CAT, { t, hop, tail: 1, headYaw: -0.2 * (1 - ss(51.2, 51.9, t)) }); CAT.root.updateMatrixWorld(true); }
    // Satria in the doorway
    const sP = inDoor; place(sat, sP, Math.PI); sat.root.updateMatrixWorld(true);
    play(sat, 'standing_relax', t * 0.8, { weight: 1 });
    const call1 = pulse(45.0, 46.1, t), call2 = pulse(46.35, 47.4, t), cups = Math.max(call1, call2);
    sat.root.updateMatrixWorld(true);
    if (cups > 0.01) { lean(sat, 0.35 * cups, 0); const mouth = wpos(sat, 'Head').add(basis(sat).f.clone().multiplyScalar(0.1)).add(V3(0, -0.08, 0)); for (const [P, sd] of [['L_', 1], ['R_', -1]]) armPalm(sat, P, mouth.clone().addScaledVector(basis(sat).l, sd * 0.07).lerp(wpos(sat, P + 'Hand'), 1 - cups), 0.1, S_(P) * 0.4, -0.2); }
    const shrugK = pulse(54.2, 55.8, t), headTurn = ss(47.5, 48.1, t) * (1 - ss(51.3, 52.2, t));
    look(sat, SH.terraceCat.clone().sub(wpos(sat, 'Head')).setY(-0.1).normalize().multiplyScalar(0.8 * ss(44.2, 44.8, t) * (1 - ss(52.0, 52.6, t))).add(V3(0, 0, -0.2)), 1);
    if (t > 52.6) { lean(sat, -0.08 * ss(52.7, 53.3, t), 0); tiltHead(sat, 0.0, 0, 0.35 * Math.sin((t - 52.8) * 2.2) * ss(53.5, 54.0, t)); }
    sat.root.updateMatrixWorld(true);
    const sp = talking(t, 'SATRIA'); sat.setFace({ expr: t > 52.4 ? 'annoyed' : t > 48 ? 'confused' : t > 45 ? 'sly' : 'suspicious', open: sp ? Math.min(0.95, talk(t, 1.3)) : 0, look: [0, -0.2], blink: blinkAt(t, 8) });
    if (sp) speakHead(sat, t, 0.8, 8); blobUnder(sat); S7.catHead = CAT.root.position.clone();
  } });
