
// ================= SCENE 05 - BATHROOM, KITCHEN & FRIDGE (21.00 - 25.65) =================
// Camera INSIDE the kitchen, standing beside the fridge (Irav, 30 Nov). Satria runs into the bathroom (door on the side wall, it swings in), searches, comes out
// disappointed, TELEPORTS (blur + white spiral wind) to the cupboard under the stove (the camera whip-pans with him), peeks in, teleports to the fridge, yanks it open:
// POV from INSIDE the fridge (bottles, vegetables, leftovers), his head pops in.
const S5 = { p: {} };
const kw = (x, y, z) => wp(KT, V3(x, y, z));
scn({ id: 's05', t0: 21.0, t1: 25.65, indoor: true,
  sfx: [[21.0, 4.6, 'kitchen room tone, faint tap drip'], [21.05, 0.6, 'fast footsteps running on tile'], [21.3, 0.5, 'bathroom door creak open'], [21.9, 0.5, 'searching rustle, bucket knock in bathroom'], [22.7, 0.5, 'whoosh wind sweep short'], [23.2, 0.5, 'wooden cabinet door opening'], [24.3, 0.5, 'whoosh wind sweep short'], [24.8, 0.7, 'refrigerator door opening suction and hum']],
  setup() { const A = KT.anchors; S5.p = { run0: kw(1.0, 0, 0.95), door: kw(A.bathDoor.x, 0, A.bathDoor.z), inside: kw(A.bathIn.x, 0, A.bathIn.z), out: kw(A.bathDoor.x + 0.15, 0, A.bathDoor.z + 0.1), stove: kw(A.stove.x + 0.15, 0, A.stove.z + 0.45), fridge: KFR() }; },
  segs: [
    { t0: 21.0, t1: 24.3, keys: () => { const c = kw(2.3, 1.45, -0.55); return [
      { t: 21.0, pos: [c.x, c.y, c.z], tgt: kw(-1.2, 1.0, 0.5).toArray(), fov: 46, ease: 'flow' },
      { t: 22.6, pos: [c.x - 0.05, c.y, c.z + 0.05], tgt: kw(-1.3, 1.0, 0.45).toArray(), fov: 44, ease: 'inout' },
      { t: 22.95, pos: [c.x - 0.1, c.y - 0.05, c.z + 0.1], tgt: kw(-0.2, 0.75, -0.05).toArray(), fov: 44, ease: 'flow' },          // whip-pan with the teleport to the stove
      { t: 24.3, pos: [c.x - 0.3, c.y - 0.1, c.z + 0.25], tgt: kw(-0.2, 0.7, -0.05).toArray(), fov: 40, ease: 'hold' }]; } },
    { t0: 24.3, t1: 25.2, keys: () => [
      { t: 24.3, pos: kw(1.25, 1.45, 1.25).toArray(), tgt: kw(2.85, 1.0, 0.25).toArray(), fov: 48, ease: 'flow' },
      { t: 25.2, pos: kw(1.55, 1.4, 1.2).toArray(), tgt: kw(2.9, 1.0, 0.1).toArray(), fov: 46, ease: 'hold' }] },
    { t0: 25.2, t1: 25.65, dof: 0.002, keys: () => { const i = kw(KT.anchors.fridge.x, 1.05, -1.15); return [                    // over his shoulder INTO the open fridge
      { t: 25.2, pos: kw(3.58, 1.55, 1.38).toArray(), tgt: i.toArray(), fov: 44, ease: 'flow' }, { t: 25.65, pos: kw(3.56, 1.52, 1.34).toArray(), tgt: i.toArray(), fov: 43, ease: 'hold' }]; } }],
  perform(t) {
    const p = S5.p; KT.setBathDoor(0); KT.setCabinet(0); KT.setFridge(0);
    KT.setBathDoor(ss(21.25, 21.55, t) * (1 - ss(22.55, 22.85, t)));
    let vis = true;
    if (t < 22.7) {
      if (t < 21.55) { walkTo(sat, p.run0, p.door, 21.0, 21.55, t, { rate: 2.2 }); play(sat, 'run', (t - 21.0) * 1.0); }
      else if (t < 21.85) { walkTo(sat, p.door, p.inside, 21.55, 21.85, t, { rate: 2.0 }); }
      else if (t < 22.3) { const w = Math.sin((t - 21.85) * 6); place(sat, p.inside.clone().add(V3(0, 0, 0.25 * w)), -Math.PI / 2 + 1.2 * w); play(sat, 'look_around', (t - 21.85) * 1.6); lean(sat, 0.3, 0); }
      else { walkTo(sat, p.inside, p.out, 22.3, 22.68, t, { yaw1: 0.6 }); }
    } else if (t < 22.95) vis = false;                                                               // teleport: the body vanishes into the blur
    else if (t < 24.3) { place(sat, p.stove, Math.PI); play(sat, 'standing_relax', t); KT.setCabinet(ss(23.2, 23.55, t)); const crouch = ss(23.4, 23.85, t);
      sat.root.position.y -= 0.12 * crouch; sat.root.updateMatrixWorld(true); lean(sat, 0.2 + 0.6 * crouch, 0); look(sat, V3(0, -0.8, -0.5), 1);
      if (t > 23.15) armPalm(sat, 'L_', kw(KT.anchors.cabinet.x - 0.05, 0.55, -0.85).lerp(wpos(sat, 'L_Hand'), 1 - pulse(23.1, 23.7, t)), 0.2, 0.4, -0.3); }
    else if (t < 24.55) vis = false;                                                                 // second teleport
    else { place(sat, p.fridge, Math.PI); play(sat, 'standing_relax', t); KT.setFridge(ss(24.8, 25.05, t)); const peek = ss(25.1, 25.55, t); lean(sat, 0.2 + 0.3 * peek, 0); look(sat, V3(0, -0.2, -1), 1);
      if (t < 25.1) armPalm(sat, 'R_', kw(KT.anchors.fridge.x - 0.42, 1.1, -0.68).lerp(wpos(sat, 'R_Hand'), 1 - pulse(24.6, 25.1, t)), 0.2, -0.4, -0.3); }
    sat.root.visible = sat.blob.visible = vis;
    if (vis) { const sp = talking(t, 'SATRIA'); sat.setFace({ expr: t > 22.9 ? 'determined' : t > 22.3 ? 'sad' : 'excited', open: sp ? Math.min(0.9, talk(t, 1.2)) : 0, look: [0, -0.2], blink: blinkAt(t, 4) }); if (sp) speakHead(sat, t, 0.7, 4); blobUnder(sat); }
    windTrail(t, 22.7, 23.0, p.out.clone().add(V3(0, 0.9, 0)), p.stove.clone().add(V3(0, 0.9, 0)), { r: 0.28, size: 0.22 });
    windTrail(t, 24.3, 24.6, p.stove.clone().add(V3(0, 0.9, 0)), p.fridge.clone().add(V3(0, 0.9, 0)), { r: 0.28, size: 0.22 });
    STATE.whip = 0.03 * (pulse(22.68, 22.98, t) + pulse(24.28, 24.58, t));
  } });
