
// ================= SCENE 06 - THE HULK BED (25.65 - 38.50) =================
// 25.65-29.7  close-up Satria at the open fridge: awkward beat, he shuts the door, frowns.
// 29.7-35.0   bedroom: low-angle, he grips the mattress with both hands and heaves it over his head (Hulk, comic), shows the empty frame, drops it with a thud;
//             picks up the bucket, POV from above: empty, zoom to the bottom, puts it down.   35.0-38.5  looks left/right, sighs, shoulders drop.
const S6 = { bf: V3(0.34, 0, 0.94), head: V3(), sh0: 1, bk: null, bkBase: V3(), bucketRim: V3() };
RESETS.push(() => { if (S6.bk) { S6.bk.position.copy(S6.bkBase); S6.bk.visible = true; } BD.mattress.position.set(-1.3, 0.4, -BD.size.D / 2 + 1.2); BD.mattress.rotation.set(0, 0, 0); });
const SC06 = scn({ id: 's06', t0: 25.65, t1: 38.5, indoor: true,
  sfx: [[25.65, 3.8, 'refrigerator hum, room tone'], [28.9, 0.7, 'refrigerator door closing thud'], [29.9, 0.6, 'footsteps running on wooden floor'], [30.7, 1.2, 'heavy lifting strain grunt cartoon, exaggerated'], [32.4, 0.8, 'huge mattress dropping impact thud, exaggerated'],
    [34.1, 1.2, 'empty plastic bucket echo, hollow'], [35.1, 0.8, 'comedic failure sound, sad trombone short'], [37.6, 0.9, 'long tired sigh cartoon']],
  setup() { place(sat, V3(0, 0, 0), 0); S6.sh0 = wpos(sat, 'L_Upperarm').y; S6.bk = BD.group.children.find((c) => c.isGroup && Math.abs(c.position.x - 0.2) < 0.02 && Math.abs(c.position.z + 0.55) < 0.02); S6.bkBase = S6.bk.position.clone(); },
  segs: [
    { t0: 25.65, t1: 27.35, dof: 0.003, keys: () => { const h = KFR().add(V3(0, 0.95, 0)), c = wp(KT, V3(1.55, 1.12, -0.5)); return [
      { t: 25.65, pos: c.toArray(), tgt: h.toArray(), fov: 40, ease: 'flow' }, { t: 27.35, pos: [c.x + 0.05, c.y, c.z + 0.05], tgt: h.toArray(), fov: 36, ease: 'hold' }]; } },
    { t0: 27.35, t1: 29.0, dof: 0.002, keys: () => { const i = wp(KT, V3(KT.anchors.fridge.x, 1.05, -1.15)); return [                          // "jangan-jangan ikan gue masuk ke kulkas": INSIDE the fridge, over his shoulder
      { t: 27.35, pos: wp(KT, V3(3.58, 1.5, 1.38)).toArray(), tgt: i.toArray(), fov: 42, ease: 'flow' }, { t: 29.0, pos: wp(KT, V3(3.48, 1.42, 1.2)).toArray(), tgt: i.toArray(), fov: 36, ease: 'hold' }]; } },
    { t0: 29.0, t1: 29.7, dof: 0.003, keys: () => { const h = KFR().add(V3(0, 0.95, 0)), c = wp(KT, V3(1.55, 1.12, -0.5)); return [
      { t: 29.0, pos: c.toArray(), tgt: h.toArray(), fov: 36, ease: 'flow' }, { t: 29.7, pos: [c.x + 0.05, c.y, c.z + 0.05], tgt: h.toArray(), fov: 34, ease: 'hold' }]; } },
    { t0: 29.7, t1: 32.5, shake: (t) => 0.014 * (pulse(30.9, 31.9, t) + 2 * pulse(32.35, 32.9, t)), keys: [
      { t: 29.7, pos: [OFF.B.x + 2.2, 0.6, 1.5], tgt: [OFF.B.x + 0.2, 0.9, -1.1], fov: 56, ease: 'flow' },
      { t: 31.4, pos: [OFF.B.x + 2.0, 0.45, 1.3], tgt: [OFF.B.x - 0.1, 1.3, -1.1], fov: 58, ease: 'flow' },
      { t: 32.5, pos: [OFF.B.x + 2.0, 0.5, 1.4], tgt: [OFF.B.x - 0.2, 1.1, -1.1], fov: 56, ease: 'hold' }] },
    { t0: 32.5, t1: 33.5, dof: 0.003, keys: [
      { t: 32.5, pos: [OFF.B.x + 1.0, 0.75, 0.9], tgt: [OFF.B.x - 0.6, 0.35, -1.1], fov: 52, ease: 'inout' },
      { t: 33.5, pos: [OFF.B.x + 0.9, 0.7, 0.8], tgt: [OFF.B.x - 0.7, 0.3, -1.1], fov: 50, ease: 'hold' }] },
    { t0: 33.5, t1: 34.2, keys: [
      { t: 33.5, pos: [OFF.B.x + 1.6, 1.0, 0.6], tgt: [OFF.B.x + 0.2, 0.75, -0.8], fov: 44, ease: 'flow' },
      { t: 34.2, pos: [OFF.B.x + 1.5, 1.0, 0.5], tgt: [OFF.B.x + 0.2, 0.8, -0.8], fov: 42, ease: 'hold' }] },
    { t0: 34.2, t1: 35.0, dof: 0.001, keys: () => (SC06.perform(34.5), [
      { t: 34.2, pos: [S6.bucketRim.x + S6.bf.x * 0.7, S6.bucketRim.y + 0.7, S6.bucketRim.z + S6.bf.z * 0.7], tgt: [S6.bucketRim.x, S6.bucketRim.y - 0.4, S6.bucketRim.z], fov: 55, ease: 'inout' },
      { t: 35.0, pos: [S6.bucketRim.x + S6.bf.x * 0.35, S6.bucketRim.y + 0.5, S6.bucketRim.z + S6.bf.z * 0.35], tgt: [S6.bucketRim.x, S6.bucketRim.y - 0.4, S6.bucketRim.z], fov: 50, ease: 'hold' }]) },
    { t0: 35.0, t1: 38.5, keys: [
      { t: 35.0, pos: [OFF.B.x + 1.9, 1.25, 2.4], tgt: [OFF.B.x + 0.3, 0.95, -0.9], fov: 40, ease: 'flow' },
      { t: 38.5, pos: [OFF.B.x + 1.5, 1.2, 1.9], tgt: [OFF.B.x + 0.2, 0.95, -0.9], fov: 34, ease: 'hold' }] }],
  perform(t) {
    if (t < 29.7) {                                                                         // ---------- fridge ----------
      const P = KFR(); place(sat, P, Math.PI); play(sat, 'standing_relax', t * 0.8); sat.root.updateMatrixWorld(true);
      KT.setFridge(1 - ss(29.05, 29.55, t)); const peekOut = 1 - ss(26.0, 26.5, t), peekIn = pulse(27.35, 29.0, t); lean(sat, 0.2 * peekOut + 0.32 * peekIn, 0);
      look(sat, V3(0.0, -0.05, -1), 1); tiltHead(sat, 0.05 * ss(29.3, 29.7, t), 0, 0);
      const sp = talking(t, 'SATRIA'); sat.setFace({ expr: t > 29.0 ? 'embarrassed' : t > 26.5 ? 'confused' : 'surprised', open: sp ? Math.min(0.9, talk(t, 1.2)) : 0, look: [0, 0], blink: blinkAt(t, 5) }); if (sp) speakHead(sat, t, 0.8, 5);
      blobUnder(sat); sat.root.updateMatrixWorld(true); return; }
    KT.setFridge(0);
    const bedStand = wp(BD, V3(0.0, 0, -1.1)), from = wp(BD, V3(1.7, 0, 0.5));
    const lift = ss(30.55, 31.3, t) * (1 - ss(31.8, 32.4, t));
    if (t < 30.5) walkTo(sat, from, bedStand, 29.7, 30.5, t, { yaw1: -Math.PI / 2 });
    else if (t < 33.0) { place(sat, bedStand, -Math.PI / 2); play(sat, 'standing_relax', t); sat.root.updateMatrixWorld(true); }
    else { const toB = Math.atan2(0.2, 0.55); place(sat, bedStand, lerpYaw(-Math.PI / 2, toB, ss(32.9, 33.4, t))); play(sat, 'standing_relax', t * 0.8); sat.root.updateMatrixWorld(true); }
    // ---- mattress ----
    const yUp = S6.sh0 + sat.armL * 0.88, matBase = 0.4, mat = BD.mattress;
    mat.position.x = -1.3 + 1.25 * lift; mat.position.y = matBase + (yUp - matBase) * lift + 0.015 * Math.sin(t * 17) * lift; mat.rotation.z = 0.12 * lift * Math.sin(t * 3.1); mat.rotation.y = 0.08 * lift * Math.sin(t * 2.3);
    BD.group.updateMatrixWorld(true);
    if (t >= 30.3 && t < 32.7) {
      const grab = ss(30.3, 30.7, t); sat.root.updateMatrixWorld(true);
      const l = V3(0, 0, 1);                                                                   // facing -x: character-left = +z
      for (const [P, sz] of [['L_', 0.32], ['R_', -0.32]]) { const under = mat.localToWorld(V3(1.05 - 1.25 * 0 - 0.0 + 0.0, 0.0, sz)).setX(mat.getWorldPosition(V3()).x + 0.55); under.y = mat.getWorldPosition(V3()).y + 0.02; armPalm(sat, P, wpos(sat, P + 'Hand').lerp(under, grab), 0, S_(P) * 0.3, -0.3); }
      lean(sat, -0.15 * lift + 0.2 * (1 - lift) * grab * (t < 31.3 ? 1 : 0), 0);
      look(sat, V3(-0.3, 0.4 * lift, 0), 1);
      if (lift > 0.5 || t < 30.6) sat.root.position.y += 0.0;
    }
    // look under the bed (32.5-33.2): crouch + head down toward the empty space
    const under = ss(32.5, 32.8, t) * (1 - ss(33.1, 33.4, t)); if (under > 0.01) { lean(sat, 0.8 * under, 0); sat.root.position.y -= 0.18 * under; sat.root.updateMatrixWorld(true); look(sat, V3(-0.6, -0.9, 0), under); }
    // ---- bucket ----
    const bk = S6.bk; bk.visible = t >= 33.2; const pick = ss(33.4, 34.0, t) * (1 - ss(34.9, 35.5, t)), bx = BD.group.localToWorld(S6.bkBase.clone());
    if (pick > 0.001) { sat.root.updateMatrixWorld(true); const hd = wpos(sat, 'Head'), fw = basis(sat).f, lf = basis(sat).l;
      S6.bf.copy(fw); const rim = hd.clone().addScaledVector(fw, 0.55).add(V3(0, -0.3 * ss(34.0, 34.4, t) - 0.12, 0)); const bkPos = rim.clone().sub(V3(0, 0.46, 0)).lerp(bx, 1 - pick);
      bk.visible = true; bk.position.copy(BD.group.worldToLocal(bkPos.clone())); S6.bucketRim = bkPos.clone().add(V3(0, 0.46, 0));
      for (const [P, sd] of [['L_', 1], ['R_', -1]]) armPalm(sat, P, bkPos.clone().add(V3(0, 0.43, 0)).addScaledVector(lf, sd * 0.3 * 0.95).lerp(wpos(sat, P + 'Hand'), 1 - pick), 0, S_(P) * 0.3, -0.3);
      look(sat, V3(0, -0.8, 0).addScaledVector(fw, 0.5 * ss(34.0, 34.3, t)), 1); }
    else S6.bucketRim = BD.group.localToWorld(S6.bkBase.clone().add(V3(0, 0.46, 0)));
    // end: look left / right, sigh
    if (t > 35.5) { const k = ss(35.6, 36.0, t); sat.root.updateMatrixWorld(true); look(sat, basis(sat).l.clone().multiplyScalar(0.7 * Math.sin((t - 35.6) * 2.6) * k).add(basis(sat).f.clone().multiplyScalar(0.8)), 1);
      play(sat, 'depressed', 1.0, { weight: 0.85 * ss(36.8, 37.6, t), loop: false }); }
    const hulk = t >= 30.5 && t < 32.4, tired = t > 35.5;
    const sp = talking(t, 'SATRIA'); sat.setFace({ expr: hulk ? 'angry' : t > 33.3 && t < 35 ? 'determined' : tired ? (t > 36.8 ? 'tired' : 'sad') : 'serious', open: sp ? Math.min(0.9, talk(t, 1.2)) : 0, look: [0, -0.1], blink: blinkAt(t, 6) }); if (sp) speakHead(sat, t, 0.8, 6);
    blobUnder(sat);
  } });
