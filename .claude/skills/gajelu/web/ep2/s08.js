
// ================= SCENE 08 - REMEMBERING BUDI (56.30 - 61.35) =================
// MCU from the front: Satria stops shaking his head, eyes drift up, imagination BUBBLE pops over his head. Inside: flashback - Budi (no fish on his head) at the aquarium, the orange fish
// swimming happily. Slow zoom INTO the bubble until it fills the frame (second camera render clipped in a circle).  SFX: memory sparkle, soft magical pop, transition whoosh.
const FLB = { tank: V3(), bud: V3() };
function flashbackView(t) {                                                      // the world inside the bubble: bedroom, Budi at the tank, fish alive
  hideAll(); const Pt = wp(BD, V3(BD.anchors.tankFront.x - 0.4, 0, -0.9)); place(budi2, Pt, Math.PI * 0.95); play(budi2, 'standing_relax', t * 0.9); budi2.root.updateMatrixWorld(true);
  lean(budi2, 0.3, 0); look(budi2, V3(0.4, -0.1, -1), 1); tiltHead(budi2, 0.12 * Math.sin(t * 1.3), 0, 0); blobUnder(budi2);
  const tk = wp(BD, V3(BD.anchors.tank.x, BD.tankInfo.ty + 0.34, BD.anchors.tank.z)); FISH.root.visible = true; FISH.root.scale.setScalar(0.2); FISH.swim(t, { circle: 0.0, wiggle: 1 });
  FISH.root.position.copy(tk).add(V3(Math.sin(t * 1.5) * 0.45, Math.sin(t * 2.3) * 0.05, Math.cos(t * 1.5) * 0.05)); FISH.root.rotation.y = Math.cos(t * 1.5) > 0 ? 0 : Math.PI; FISH.root.rotation.y += 0.0;
  BD.fish.visible = false; BD.group.updateMatrixWorld(true);
  cam.position.set(OFF.B.x + 1.75, 1.2, 0.75); cam.lookAt(OFF.B.x + 1.5, 1.0, -1.6); cam.fov = 70; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
globalThis.flashbackView = flashbackView;
scn({ id: 's08', t0: 56.3, t1: 61.35, indoor: false,
  sfx: [[57.3, 0.8, 'memory sparkle chime, magical'], [57.5, 0.5, 'soft magical bubble pop'], [59.5, 1.0, 'smooth zoom whoosh, magical transition'], [60.3, 0.8, 'dreamy shimmer']],
  segs: [{ t0: 56.3, t1: 61.35, dof: 0.003, keys: () => { const h = SH.door.clone().add(V3(0, 1.0, -0.2)); return [
    { t: 56.3, pos: [h.x + 0.35, h.y + 0.05, h.z - 1.15], tgt: [h.x, h.y - 0.02, h.z], fov: 38, ease: 'flow' },
    { t: 61.35, pos: [h.x + 0.3, h.y + 0.05, h.z - 1.0], tgt: [h.x, h.y - 0.02, h.z], fov: 36, ease: 'hold' }]; } }],
  perform(t) {
    HERO.satria.setDoor(1); HERO.satria.setGate(0); parkHome(); HERO.satria.group.updateMatrixWorld(true);
    place(sat, SH.door.clone().add(V3(0, 0, -0.2)), Math.PI); play(sat, 'standing_relax', t * 0.8); sat.root.updateMatrixWorld(true);
    const stopShake = ss(56.9, 57.1, t);                                         // the head-shake stops
    tiltHead(sat, 0.0, 0.0, 0.3 * Math.sin((t - 56.3) * 4.4) * (1 - stopShake) * ss(56.3, 56.45, t));
    const up = ss(57.1, 57.6, t), dir = V3(0.35, 0.8, -0.6).multiplyScalar(up).add(V3(0, 0, -1).multiplyScalar(1 - up));
    look(sat, dir.normalize(), 1); tiltHead(sat, 0.08 * up, -0.1 * up, 0);
    const sp = talking(t, 'SATRIA'); sat.setFace({ expr: t < 57.0 ? 'annoyed' : 'surprised', open: sp ? Math.min(0.9, talk(t, 1.2)) : 0, look: [0.3 * up, -0.7 * up], blink: blinkAt(t, 9) }); if (sp) speakHead(sat, t, 0.8, 9);
    blobUnder(sat);
    // bubble: pops at 57.6 over his head, grows a little, then zooms to cover the frame (59.6-60.5), then it IS the picture
    overlay(() => {
      if (t < 57.5) return; const u = t - 57.5, pop = outBounce(u / 0.35), zoom = ss(59.6, 60.5, t);
      const r0 = 0.3 * W * pop * (1 + 0.02 * Math.sin(t * 3)), r = lerp(r0, 1.35 * H, zoom * zoom), cx = lerp(0.66 * W, W / 2, zoom), cy = lerp(0.33 * H, H / 2, zoom);
      bubbleView(() => flashbackView(t), cx, cy, r, { tail: zoom < 0.5 ? [0.45 * W, 0.5 * H] : null, full: ss(0.55, 1.0, zoom) });
      if (zoom > 0.9) STATE.flash = 0; });
    STATE.flash = 0.25 * pulse(59.55, 60.0, t);
  } });
