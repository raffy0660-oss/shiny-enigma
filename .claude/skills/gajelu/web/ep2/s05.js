
// ================= SCENE 05 - BATHROOM, KITCHEN & FRIDGE (21.00 - 25.65) =================
// Wide frames of the bathroom + kitchen. Satria runs into the bathroom (door), comes out disappointed, TELEPORTS (blur + white spiral wind) to the cupboard under the stove,
// peeks inside, teleports again to the fridge, yanks the door open - POV from INSIDE the fridge (bottles, food, vegetables), his head pops in.
const S5 = { A: null, p: {} };
scn({ id: 's05', t0: 21.0, t1: 25.65, indoor: true,
  sfx: [[21.0, 4.6, 'kitchen room tone, faint tap drip'], [21.2, 0.5, 'fast footsteps running on tile'], [22.2, 0.5, 'bathroom door creak open'], [22.7, 0.5, 'whoosh wind sweep short'], [23.3, 0.5, 'wooden cabinet door opening'], [24.3, 0.5, 'whoosh wind sweep short'], [24.85, 0.7, 'refrigerator door opening suction and hum']],
  setup() { const A = KT.anchors; S5.p = { run0: wp(KT, V3(-0.9, 0, 1.0)), bath: wp(KT, V3(-3.1, 0, 1.0)), inside: wp(KT, V3(-3.6, 0, 0.5)), out: wp(KT, V3(-2.6, 0, 0.9)), stove: wp(KT, V3(A.stove.x + 0.15, 0, A.stove.z + 0.45)), fridge: wp(KT, V3(A.fridge.x - 0.05, 0, A.fridge.z + 0.95)) }; },
  segs: [
    { t0: 21.0, t1: 22.6, keys: [
      { t: 21.0, pos: [OFF.K.x - 0.4, 1.5, 7.4], tgt: [OFF.K.x - 2.3, 1.0, 0.4], fov: 56, ease: 'flow' },
      { t: 22.6, pos: [OFF.K.x - 0.9, 1.5, 7.2], tgt: [OFF.K.x - 2.1, 1.0, 0.4], fov: 55, ease: 'hold' }] },
    { t0: 22.6, t1: 24.35, keys: [
      { t: 22.6, pos: [OFF.K.x - 0.6, 1.4, 5.4], tgt: [OFF.K.x - 1.4, 1.0, 0.0], fov: 48, ease: 'flow' },
      { t: 24.35, pos: [OFF.K.x + 0.2, 1.3, 4.0], tgt: [OFF.K.x - 0.3, 0.8, -0.3], fov: 42, ease: 'hold' }] },
    { t0: 24.35, t1: 25.15, keys: [
      { t: 24.35, pos: [OFF.K.x + 2.5, 1.4, 5.2], tgt: [OFF.K.x + 3.0, 1.1, 0.0], fov: 46, ease: 'flow' },
      { t: 25.15, pos: [OFF.K.x + 2.9, 1.4, 4.0], tgt: [OFF.K.x + 3.1, 1.15, -0.4], fov: 40, ease: 'hold' }] },
    { t0: 25.15, t1: 25.65, dof: 0.003, keys: () => { const f = wp(KT, V3(KT.anchors.fridge.x, 1.15, KT.anchors.fridge.z - 0.55)); return [
      { t: 25.15, pos: [f.x, f.y, f.z], tgt: [f.x - 0.02, f.y + 0.05, f.z + 3], fov: 70, ease: 'inout' },
      { t: 25.65, pos: [f.x, f.y, f.z + 0.1], tgt: [f.x - 0.02, f.y + 0.1, f.z + 3], fov: 62, ease: 'hold' }]; } }],
  perform(t) {
    const p = S5.p; KT.setBathDoor(0); KT.setCabinet(0); KT.setFridge(0);
    // 1) bathroom: run in (21.0-21.6), search inside (hidden behind the partition: only the head/hands show), out at 22.35
    KT.setBathDoor(ss(21.25, 21.55, t) * (1 - ss(22.1, 22.4, t)) * 0.9);
    let vis = true, P, yaw, poseT = 'idle';
    if (t < 22.7) {
      if (t < 21.65) { walkTo(sat, p.run0, p.bath, 21.0, 21.65, t, { yaw0: yawFrom(p.run0, p.bath), rate: 2.2 }); play(sat, 'run', (t - 21.0) * 1.0, { weight: 1 }); }
      else if (t < 22.35) { P = p.inside.clone().lerp(wp(KT, V3(-3.95, 0, 0.1)), 0.5 + 0.5 * Math.sin((t - 21.65) * 4)); place(sat, P, Math.PI * 0.8 + 0.5 * Math.sin((t - 21.65) * 3)); play(sat, 'look_around', (t - 21.65) * 1.4); lean(sat, 0.3 + 0.2 * Math.sin((t - 21.65) * 5), 0); }
      else { walkTo(sat, p.inside, p.out, 22.35, 22.7, t, { yaw1: 0.1 }); }
    } else if (t < 22.95) { vis = false; }                                                    // teleport: body vanishes in a blur
    else if (t < 24.3) { place(sat, p.stove, Math.PI); play(sat, 'standing_relax', t); const ck = ss(23.2, 23.55, t); KT.setCabinet(ck); const crouch = ss(23.4, 23.85, t); lean(sat, 0.2 + 0.7 * crouch, 0);
      sat.root.position.y -= 0.12 * crouch; sat.root.updateMatrixWorld(true); look(sat, V3(0, -0.8, -0.4), 1); }
    else if (t < 24.55) { vis = false; }                                                      // second teleport
    else { place(sat, p.fridge, Math.PI); play(sat, 'standing_relax', t); const fk = ss(24.8, 25.05, t); KT.setFridge(fk); const peek = ss(25.1, 25.55, t); lean(sat, 0.2 + 0.3 * peek, 0); look(sat, V3(0, -0.2, -1), 1); }
    if (t >= 22.95 && t < 24.3) { /* cabinet peek set above */ }
    sat.root.visible = sat.blob.visible = vis;
    if (vis) { const sp = talking(t, 'SATRIA'); sat.setFace({ expr: t > 22.9 ? 'determined' : t > 22.3 ? 'sad' : 'excited', open: sp ? Math.min(0.9, talk(t, 1.2)) : 0, look: [0, -0.2], blink: blinkAt(t, 4) }); if (sp) speakHead(sat, t, 0.7, 4); blobUnder(sat); }
    // teleport FX: white spiral wind between the two spots, plus a short horizontal blur on the frame
    windTrail(t, 22.7, 23.0, p.out.clone().add(V3(0, 0.9, 0)), p.stove.clone().add(V3(0, 0.9, 0)), { r: 0.28, size: 0.22 });
    windTrail(t, 24.3, 24.6, p.stove.clone().add(V3(0, 0.9, 0)), p.fridge.clone().add(V3(0, 0.9, 0)), { r: 0.28, size: 0.22 });
    STATE.whip = 0.035 * (pulse(22.68, 22.98, t) + pulse(24.28, 24.58, t));
  } });
